// Accounts and progress. No dependencies: Node's own http, crypto and sqlite.
import { createHash, randomBytes, randomUUID, timingSafeEqual } from "node:crypto";
import { createServer } from "node:http";

const DAY = 86400;
const SESSION_DAYS = 180;
const MAX_BODY = 4 * 1024 * 1024;
const google = {
  authorize: "https://accounts.google.com/o/oauth2/v2/auth",
  token: "https://oauth2.googleapis.com/token",
  issuers: ["https://accounts.google.com", "accounts.google.com"],
};
const hash = (text) => createHash("sha256").update(text).digest("base64url");
const secret = () => randomBytes(32).toString("base64url");
const same = (a, b) => {
  const x = Buffer.from(String(a)),
    y = Buffer.from(String(b));
  return x.length === y.length && timingSafeEqual(x, y);
};
class Refusal extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

export function createSchema(db) {
  db.exec(`
    PRAGMA foreign_keys = ON;
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY, google_sub TEXT NOT NULL UNIQUE, name TEXT NOT NULL, email TEXT NOT NULL,
      created_at INTEGER NOT NULL);
    CREATE TABLE IF NOT EXISTS sessions (
      token_hash TEXT PRIMARY KEY, user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      expires_at INTEGER NOT NULL);
    CREATE TABLE IF NOT EXISTS progress (
      user_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
      rev INTEGER NOT NULL, data TEXT NOT NULL, updated_at INTEGER NOT NULL);
  `);
}

/**
 * `config`: publicUrl, clientId and clientSecret. Without the three, the app works only as a guest.
 * `provider` and `now` are replaced by the tests.
 */
export function createApp({ db, config, provider = google, now = () => Math.floor(Date.now() / 1000) }) {
  createSchema(db);
  db.prepare("DELETE FROM sessions WHERE expires_at <= ?").run(now());
  const base = config.publicUrl ? new URL(config.publicUrl) : null;
  const enabled = !!(base && config.clientId && config.clientSecret);
  const secure = base?.protocol === "https:";
  const cookieName = secure ? "__Host-fretlab" : "fretlab_session";
  const callback = base && new URL("/api/auth/callback", base).href;
  const cookie = (name, value, path, age) =>
    `${name}=${value}; Path=${path}; Max-Age=${age}; HttpOnly; SameSite=Lax${secure ? "; Secure" : ""}`;
  const sql = {
    user: db.prepare(
      `SELECT u.id, u.name, u.email FROM sessions s JOIN users u ON u.id = s.user_id
       WHERE s.token_hash = ? AND s.expires_at > ?`,
    ),
    saveUser: db.prepare(
      `INSERT INTO users (id, google_sub, name, email, created_at) VALUES (?, ?, ?, ?, ?)
       ON CONFLICT(google_sub) DO UPDATE SET name = excluded.name, email = excluded.email RETURNING id`,
    ),
    open: db.prepare("INSERT INTO sessions (token_hash, user_id, expires_at) VALUES (?, ?, ?)"),
    close: db.prepare("DELETE FROM sessions WHERE token_hash = ?"),
    read: db.prepare("SELECT rev, data FROM progress WHERE user_id = ?"),
    write: db.prepare(
      `INSERT INTO progress (user_id, rev, data, updated_at) VALUES (?, ?, ?, ?)
       ON CONFLICT(user_id) DO UPDATE SET rev = excluded.rev, data = excluded.data,
       updated_at = excluded.updated_at`,
    ),
    forget: db.prepare("DELETE FROM users WHERE id = ?"),
  };

  const cookies = (req) =>
    Object.fromEntries(
      (req.headers.cookie ?? "")
        .split(";")
        .map((c) => c.trim().split("="))
        .filter((c) => c.length === 2),
    );
  const token = (req) => cookies(req)[cookieName] ?? "";
  const userOf = (req) => (enabled && token(req) && sql.user.get(hash(token(req)), now())) || null;
  const requireUser = (req) => {
    const user = userOf(req);
    if (!user) throw new Refusal(401, "La sesión no está abierta");
    return user;
  };
  /** Only FretLab's own pages may change something. */
  const requireOrigin = (req) => {
    if (!base || req.headers.origin !== base.origin) throw new Refusal(403, "Origen no permitido");
  };
  const json = (res, status, body, headers = {}) => {
    res.writeHead(status, {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
      ...headers,
    });
    res.end(JSON.stringify(body));
  };
  const redirect = (res, location, setCookie) => {
    res.writeHead(302, {
      Location: location,
      "Cache-Control": "no-store",
      ...(setCookie ? { "Set-Cookie": setCookie } : {}),
    });
    res.end();
  };
  const progressOf = (id) => {
    const row = sql.read.get(id);
    return row ? { rev: row.rev, data: JSON.parse(row.data) } : { rev: 0, data: {} };
  };

  function startLogin(req, res) {
    if (!enabled) throw new Refusal(404, "El inicio de sesión no está configurado");
    // Cookies belong to one address: the whole flow happens in the public one.
    if (req.headers.host !== base.host) return redirect(res, new URL("/api/auth/google", base).href);
    const state = secret(),
      nonce = secret(),
      verifier = secret();
    const url = new URL(provider.authorize);
    url.search = new URLSearchParams({
      client_id: config.clientId,
      redirect_uri: callback,
      response_type: "code",
      scope: "openid email profile",
      state,
      nonce,
      code_challenge: hash(verifier),
      code_challenge_method: "S256",
      prompt: "select_account",
    }).toString();
    redirect(res, url.href, cookie("fretlab_login", [state, nonce, verifier].join("."), "/api/auth", 600));
  }

  async function finishLogin(req, res, url) {
    if (!enabled) throw new Refusal(404, "El inicio de sesión no está configurado");
    const clear = cookie("fretlab_login", "", "/api/auth", 0);
    const back = (result) => redirect(res, new URL("/?login=" + result, base).href, clear);
    const [state, nonce, verifier] = (cookies(req).fretlab_login ?? "").split(".");
    if (!state || !verifier || !same(url.searchParams.get("state") ?? "", state)) return back("error");
    if (url.searchParams.get("error")) return back("cancelled");
    const code = url.searchParams.get("code");
    if (!code) return back("error");
    let claims;
    try {
      const answer = await fetch(provider.token, {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams({
          code,
          client_id: config.clientId,
          client_secret: config.clientSecret,
          redirect_uri: callback,
          grant_type: "authorization_code",
          code_verifier: verifier,
        }),
        signal: AbortSignal.timeout(10000),
      });
      if (!answer.ok) throw new Error("token " + answer.status);
      // The token comes straight from Google over TLS, which OpenID Connect accepts in place of the signature.
      const { id_token: idToken } = await answer.json();
      claims = JSON.parse(Buffer.from(idToken.split(".")[1], "base64url").toString());
    } catch (e) {
      console.error("No se completó el inicio de sesión:", e.message);
      return back("error");
    }
    const valid =
      provider.issuers.includes(claims.iss) &&
      claims.aud === config.clientId &&
      claims.exp > now() &&
      typeof claims.sub === "string" &&
      claims.sub &&
      same(claims.nonce, nonce);
    if (!valid) return back("error");
    const email = claims.email ?? "";
    const { id } = sql.saveUser.get(
      randomUUID(),
      claims.sub,
      claims.name || email || "Guitarra",
      email,
      now(),
    );
    const value = secret();
    sql.open.run(hash(value), id, now() + SESSION_DAYS * DAY);
    redirect(res, new URL("/", base).href, [clear, cookie(cookieName, value, "/", SESSION_DAYS * DAY)]);
  }

  async function body(req) {
    if (!(req.headers["content-type"] ?? "").startsWith("application/json"))
      throw new Refusal(415, "Se espera JSON");
    const parts = [];
    let size = 0;
    for await (const part of req) {
      size += part.length;
      if (size > MAX_BODY) throw new Refusal(413, "El avance ocupa demasiado");
      parts.push(part);
    }
    try {
      return JSON.parse(Buffer.concat(parts).toString());
    } catch {
      throw new Refusal(400, "JSON no válido");
    }
  }
  function validData(data) {
    if (!data || typeof data !== "object" || Array.isArray(data)) return false;
    const entries = Object.entries(data);
    return entries.length <= 300 && entries.every(([k, v]) => /^fretlab\./.test(k) && typeof v === "string");
  }
  async function saveProgress(req, res) {
    requireOrigin(req);
    requireUser(req);
    const { user: owner, rev, data } = (await body(req)) ?? {};
    if (!Number.isInteger(rev) || !validData(data)) throw new Refusal(400, "Avance no válido");
    const user = requireUser(req);
    // Another tab may have changed the account in the meantime.
    if (owner !== user.id) throw new Refusal(403, "El avance es de otra cuenta");
    const current = progressOf(user.id);
    if (current.rev !== rev) return json(res, 409, current);
    sql.write.run(user.id, rev + 1, JSON.stringify(data), now());
    json(res, 200, { rev: rev + 1 });
  }

  const routes = {
    "GET /api/session": (req, res) => json(res, 200, { login: enabled, user: userOf(req) }),
    "GET /api/auth/google": startLogin,
    "GET /api/auth/callback": finishLogin,
    "POST /api/logout": (req, res) => {
      requireOrigin(req);
      sql.close.run(hash(token(req)));
      json(res, 200, {}, { "Set-Cookie": cookie(cookieName, "", "/", 0) });
    },
    "GET /api/progress": (req, res) => json(res, 200, progressOf(requireUser(req).id)),
    "PUT /api/progress": saveProgress,
    "DELETE /api/account": (req, res) => {
      requireOrigin(req);
      sql.forget.run(requireUser(req).id);
      json(res, 200, {}, { "Set-Cookie": cookie(cookieName, "", "/", 0) });
    },
  };
  return createServer(async (req, res) => {
    try {
      const url = new URL(req.url, "http://fretlab");
      const route = routes[req.method + " " + url.pathname];
      if (!route) throw new Refusal(404, "No existe");
      await route(req, res, url);
    } catch (e) {
      if (!(e instanceof Refusal)) console.error(e);
      if (res.headersSent) return res.destroy();
      // What is left of a refused body is not read.
      json(res, e.status ?? 500, { error: e.status ? e.message : "Error interno" }, { Connection: "close" });
    }
  });
}

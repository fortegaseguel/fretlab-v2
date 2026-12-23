// Accounts and progress. No dependencies: Node's own http, crypto and sqlite.
import { createHash, randomBytes, randomInt, randomUUID, scrypt, timingSafeEqual } from "node:crypto";
import { createServer } from "node:http";
import { promisify } from "node:util";
import { sendMail } from "./mail.mjs";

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
const derive = promisify(scrypt);
const COST = { N: 2 ** 15, r: 8, p: 1, maxmem: 64 * 1024 * 1024 };
export async function hashPassword(password) {
  const salt = randomBytes(16);
  return salt.toString("base64url") + "." + (await derive(password, salt, 32, COST)).toString("base64url");
}
async function checkPassword(password, stored) {
  const [salt, key] = stored.split(".");
  return same((await derive(password, Buffer.from(salt, "base64url"), 32, COST)).toString("base64url"), key);
}
/** «Ana» and «ana» are the same person. */
export const usernameKey = (name) => name.normalize("NFC").toLocaleLowerCase("es");
const validUsername = (name) =>
  typeof name === "string" && /^[\p{L}\p{N}._-]{3,24}$/u.test(name.normalize("NFC"));
export const validPassword = (p) => typeof p === "string" && p.length >= 8 && p.length <= 200;

/** One home has a whole /64 of IPv6 addresses, so they count as one. */
export function networkOf(address) {
  if (!address.includes(":") || address.includes(".")) return address;
  const [head, tail] = address.toLowerCase().split("::");
  const groups = head ? head.split(":") : [];
  if (tail !== undefined) {
    const end = tail ? tail.split(":") : [];
    while (groups.length + end.length < 8) groups.push("0");
    groups.push(...end);
  }
  return (
    groups
      .slice(0, 4)
      .map((g) => g.replace(/^0+(?=.)/, ""))
      .join(":") + "::/64"
  );
}

const emailKey = (email) => (typeof email === "string" ? email.trim().toLowerCase() : "");
const validEmail = (email) =>
  email.length <= 200 && /^[^\s@<>,;:"()[\]\\]+@[a-z0-9-]+(\.[a-z0-9-]+)+$/.test(email);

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
      id TEXT PRIMARY KEY, name TEXT NOT NULL, email TEXT NOT NULL DEFAULT '',
      username TEXT UNIQUE, password_hash TEXT, google_sub TEXT UNIQUE, created_at INTEGER NOT NULL);
    CREATE TABLE IF NOT EXISTS sessions (
      token_hash TEXT PRIMARY KEY, user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      expires_at INTEGER NOT NULL);
    CREATE TABLE IF NOT EXISTS progress (
      user_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
      rev INTEGER NOT NULL, data TEXT NOT NULL, updated_at INTEGER NOT NULL);
    CREATE TABLE IF NOT EXISTS visits (
      day TEXT NOT NULL, visitor TEXT NOT NULL, user_id TEXT, count INTEGER NOT NULL,
      PRIMARY KEY (day, visitor));
    CREATE UNIQUE INDEX IF NOT EXISTS users_email ON users(email) WHERE username IS NOT NULL AND email <> '';
  `);
}

/**
 * People sign in with a user name and a password. Google is paused: it only appears when `config`
 * has publicUrl, clientId and clientSecret.
 * With `mail`, a new account needs a code sent to the person's address. Without it, `inviteCode`
 * limits who can create one.
 * Whoever confirmed `adminEmail` as their address sees the other accounts and can delete them.
 * `provider` and `now` are replaced by the tests.
 */
export function createApp({ db, config, provider = google, now = () => Math.floor(Date.now() / 1000) }) {
  createSchema(db);
  db.prepare("DELETE FROM sessions WHERE expires_at <= ?").run(now());
  const base = config.publicUrl ? new URL(config.publicUrl) : null;
  const googleOn = !!(base && config.clientId && config.clientSecret);
  /** The same server answers at home over http and on the public address over https; nginx says which. */
  const secureOf = (req) => (req.headers["x-forwarded-proto"] ?? base?.protocol.slice(0, -1)) === "https";
  const nameOf = (req) => (secureOf(req) ? "__Host-fretlab" : "fretlab_session");
  const callback = base && new URL("/api/auth/callback", base).href;
  const cookie = (req, name, value, path, age) =>
    `${name}=${value}; Path=${path}; Max-Age=${age}; HttpOnly; SameSite=Lax${secureOf(req) ? "; Secure" : ""}`;
  const sql = {
    user: db.prepare(
      `SELECT u.id, u.name, u.email, u.username FROM sessions s JOIN users u ON u.id = s.user_id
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
    byUsername: db.prepare("SELECT id, name, password_hash FROM users WHERE username = ?"),
    register: db.prepare(
      "INSERT INTO users (id, name, username, password_hash, email, created_at) VALUES (?, ?, ?, ?, ?, ?) ON CONFLICT DO NOTHING",
    ),
    byEmail: db.prepare("SELECT name FROM users WHERE email = ? AND username IS NOT NULL"),
    everybody: db.prepare(
      `SELECT u.id, u.name, u.email, u.created_at AS created, p.updated_at AS practised
       FROM users u LEFT JOIN progress p ON p.user_id = u.id ORDER BY u.created_at DESC`,
    ),
    forget: db.prepare("DELETE FROM users WHERE id = ?"),
    // A visit is a browser opening FretLab, once per sitting. Only a hashed device id is kept, no address.
    visit: db.prepare(
      `INSERT INTO visits (day, visitor, user_id, count) VALUES (?, ?, ?, 1)
       ON CONFLICT(day, visitor) DO UPDATE SET count = count + 1, user_id = COALESCE(excluded.user_id, user_id)`,
    ),
    visitDays: db.prepare(
      `SELECT day, SUM(count) AS visits, COUNT(*) AS visitors, COUNT(DISTINCT user_id) AS members
       FROM visits WHERE day >= ? GROUP BY day ORDER BY day`,
    ),
    visitSpan: db.prepare(
      `SELECT COALESCE(SUM(count), 0) AS visits, COUNT(DISTINCT visitor) AS visitors,
       COUNT(DISTINCT user_id) AS members FROM visits WHERE day >= ?`,
    ),
  };
  /** Days are counted in the time of the person who runs FretLab. */
  const dayOf = (seconds) =>
    new Intl.DateTimeFormat("en-CA", { timeZone: config.timeZone ?? "America/Santiago" }).format(
      new Date(seconds * 1000),
    );
  async function visit(req, res) {
    requireOrigin(req);
    const { visitor } = (await body(req)) ?? {};
    if (typeof visitor !== "string" || !/^[a-z0-9-]{8,64}$/.test(visitor))
      throw new Refusal(400, "Visita no válida");
    const from = "visit " + addressOf(req);
    requirePatience([[from, 60]]);
    count(from);
    const user = userOf(req);
    // Whoever manages FretLab does not count their own visits.
    if (!user?.admin) sql.visit.run(dayOf(now()), hash(visitor).slice(0, 32), user?.id ?? null);
    json(res, 200, {});
  }
  function visitReport() {
    const days = (n) => dayOf(now() - (n - 1) * 86400);
    const span = (n) => sql.visitSpan.get(n ? days(n) : "0000");
    const last = sql.visitDays.all(days(30));
    // Every one of the last thirty days, with zero where nobody came.
    const byDay = new Map(last.map((d) => [d.day, d]));
    const series = Array.from({ length: 30 }, (_, i) => {
      const day = days(30 - i);
      return byDay.get(day) ?? { day, visits: 0, visitors: 0, members: 0 };
    });
    return { today: span(1), week: span(7), month: span(30), total: span(0), days: series };
  }

  const cookies = (req) =>
    Object.fromEntries(
      (req.headers.cookie ?? "")
        .split(";")
        .map((c) => c.trim().split("="))
        .filter((c) => c.length === 2),
    );
  const token = (req) => cookies(req)[nameOf(req)] ?? "";
  const adminEmail = emailKey(config.adminEmail);
  const userOf = (req) => {
    const row = token(req) && sql.user.get(hash(token(req)), now());
    if (!row) return null;
    const { username, ...user } = row;
    // Addresses of accounts with a user name are only kept once confirmed with a code.
    return username && adminEmail && user.email === adminEmail ? { ...user, admin: true } : user;
  };
  const requireUser = (req) => {
    const user = userOf(req);
    if (!user) throw new Refusal(401, "La sesión no está abierta");
    return user;
  };
  const requireAdmin = (req) => {
    const user = requireUser(req);
    if (!user.admin) throw new Refusal(403, "Solo quien administra FretLab puede hacer esto");
    return user;
  };
  /** Only FretLab's own pages may change something. */
  const requireOrigin = (req) => {
    let host;
    try {
      host = new URL(req.headers.origin).host;
    } catch {}
    if (!host || host !== req.headers.host) throw new Refusal(403, "Origen no permitido");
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
    if (!googleOn) throw new Refusal(404, "El inicio de sesión no está configurado");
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
    redirect(
      res,
      url.href,
      cookie(req, "fretlab_login", [state, nonce, verifier].join("."), "/api/auth", 600),
    );
  }

  async function finishLogin(req, res, url) {
    if (!googleOn) throw new Refusal(404, "El inicio de sesión no está configurado");
    const clear = cookie(req, "fretlab_login", "", "/api/auth", 0);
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
    redirect(res, new URL("/", base).href, [clear, openSession(req, id)]);
  }
  /** The cookie of a new session. */
  function openSession(req, id) {
    const value = secret();
    sql.open.run(hash(value), id, now() + SESSION_DAYS * DAY);
    return cookie(req, nameOf(req), value, "/", SESSION_DAYS * DAY);
  }

  // ---- User name and password ----
  /** Attempts in the last quarter of an hour, by name and by address. */
  const attempts = new Map();
  const WINDOW = 15 * 60;
  const recent = (key) => {
    const list = (attempts.get(key) ?? []).filter((t) => t > now() - WINDOW);
    if (list.length) attempts.set(key, list);
    else attempts.delete(key);
    return list;
  };
  const count = (key) => attempts.set(key, [...recent(key), now()]);
  function requirePatience(limits) {
    if (attempts.size > 5000) for (const key of [...attempts.keys()]) recent(key);
    if (limits.some(([key, limit]) => recent(key).length >= limit))
      throw new Refusal(429, "Demasiados intentos. Espera un cuarto de hora y prueba otra vez.");
  }
  const addressOf = (req) => networkOf(req.headers["x-real-ip"] || req.socket.remoteAddress);
  let working = 0;
  /** Deriving a password takes memory on purpose, so only a few at a time. */
  async function guarded(work) {
    if (working >= 4) throw new Refusal(503, "Hay mucha gente entrando. Prueba en unos segundos.");
    working++;
    try {
      return await work();
    } finally {
      working--;
    }
  }
  // Compared when the name does not exist, so that the answer takes the same time.
  const nobody = hashPassword(secret());

  /** Codes waiting to be used, by address. They are lost if the service restarts: another is asked for. */
  const codes = new Map();
  const CODE_LIFE = 15 * 60,
    DAILY_MAIL = 200;
  let sent = [];
  function requireUsername(username) {
    if (!validUsername(username))
      throw new Refusal(
        400,
        "El usuario lleva entre 3 y 24 letras, números, puntos o guiones, sin espacios.",
      );
    if (sql.byUsername.get(usernameKey(username)))
      throw new Refusal(409, "Ese usuario ya existe. Elige otro.");
  }
  /** Sends the code that proves the address belongs to whoever is signing up. */
  async function sendCode(req, res) {
    requireOrigin(req);
    if (!config.mail) throw new Refusal(404, "El registro por correo no está configurado");
    const { username, email } = (await body(req)) ?? {};
    const to = emailKey(email);
    const from = "mail " + addressOf(req),
      box = "box " + to;
    requirePatience([[from, 10]]);
    requireUsername(username);
    if (!validEmail(to)) throw new Refusal(400, "Revisa el correo: no parece una dirección.");
    requirePatience([[box, 3]]);
    // The mailbox that sends has a daily limit, and nobody should be able to use it all up for long.
    sent = sent.filter((t) => t > now() - DAY);
    if (sent.length >= DAILY_MAIL)
      throw new Refusal(503, "Hoy ya no puedo enviar más correos. Prueba mañana.");
    count(from);
    count(box);
    sent.push(now());
    const known = sql.byEmail.get(to);
    const code = String(randomInt(1e6)).padStart(6, "0");
    // The page says the same in both cases: only the owner of the address learns that it has an account.
    const message = known
      ? {
          subject: "Ya tienes cuenta en FretLab",
          text: `Hola.\n\nAlguien, quizá tú, ha querido crear una cuenta de FretLab con este correo. Ya tienes una: tu usuario es ${known.name}. Entra con él y con tu contraseña.\n\nSi no has sido tú, no tienes que hacer nada.\n`,
        }
      : {
          subject: "Tu código de FretLab",
          text: `Hola, ${username.normalize("NFC")}.\n\nTu código para crear la cuenta de FretLab es:\n\n${code}\n\nEscríbelo en la página. Vale durante 15 minutos.\n\nSi no lo has pedido tú, no tienes que hacer nada.\n`,
        };
    try {
      await sendMail(config.mail, { to, ...message });
    } catch (e) {
      console.error("No se envió el correo:", e.message);
      throw new Refusal(503, "No he podido enviar el correo. Revisa la dirección o prueba más tarde.");
    }
    for (const [key, { until }] of codes) if (until <= now()) codes.delete(key);
    if (!known) codes.set(to, { code: hash(code), until: now() + CODE_LIFE, tries: 0 });
    json(res, 202, {});
  }
  function checkCode(email, code) {
    const waiting = codes.get(email);
    const usable = waiting && waiting.until > now() && waiting.tries < 5;
    if (waiting) waiting.tries++;
    if (!usable || !same(hash(String(code ?? "").replace(/\s/g, "")), waiting.code))
      throw new Refusal(403, "Ese código no vale o ha caducado. Revísalo o pide otro.");
  }

  async function register(req, res) {
    requireOrigin(req);
    const { username, password, invite, email, code } = (await body(req)) ?? {};
    requireUsername(username);
    if (!validPassword(password)) throw new Refusal(400, "La contraseña necesita al menos 8 caracteres.");
    const from = "new " + addressOf(req);
    requirePatience([[from, 10]]);
    count(from);
    const address = config.mail ? emailKey(email) : "";
    if (config.mail) checkCode(address, code);
    else if (config.inviteCode && !same(hash(String(invite ?? "").trim()), hash(config.inviteCode)))
      throw new Refusal(403, "Ese código de invitación no es válido.");
    const name = username.normalize("NFC"),
      id = randomUUID();
    const stored = await guarded(() => hashPassword(password));
    if (!sql.register.run(id, name, usernameKey(name), stored, address, now()).changes)
      throw new Refusal(409, "Ese usuario ya existe. Elige otro.");
    codes.delete(address);
    json(res, 201, {}, { "Set-Cookie": openSession(req, id) });
  }
  async function login(req, res) {
    requireOrigin(req);
    const { username, password } = (await body(req)) ?? {};
    if (typeof username !== "string" || typeof password !== "string" || password.length > 200)
      throw new Refusal(400, "Escribe tu usuario y tu contraseña.");
    // Few failures from one address, and more from all of them: a stranger does not shut a person out so easily.
    const name = "name " + usernameKey(username).slice(0, 60),
      from = "from " + addressOf(req),
      key = name + " " + from;
    requirePatience([
      [key, 8],
      [name, 40],
      [from, 30],
    ]);
    // Counted before checking: many attempts at once do not go past the limit.
    count(key);
    count(name);
    count(from);
    const user = sql.byUsername.get(usernameKey(username));
    const right = await guarded(async () => checkPassword(password, user?.password_hash ?? (await nobody)));
    if (!user?.password_hash || !right) throw new Refusal(401, "El usuario o la contraseña no coinciden.");
    attempts.delete(key);
    attempts.delete(name);
    json(res, 200, {}, { "Set-Cookie": openSession(req, user.id) });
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
    "GET /api/session": (req, res) =>
      json(res, 200, {
        login: true,
        google: googleOn,
        mail: !!config.mail,
        invite: !config.mail && !!config.inviteCode,
        user: userOf(req),
      }),
    "GET /api/auth/google": startLogin,
    "GET /api/auth/callback": finishLogin,
    "POST /api/register/code": sendCode,
    "POST /api/register": register,
    "POST /api/login": login,
    "POST /api/logout": (req, res) => {
      requireOrigin(req);
      sql.close.run(hash(token(req)));
      json(res, 200, {}, { "Set-Cookie": cookie(req, nameOf(req), "", "/", 0) });
    },
    "GET /api/progress": (req, res) => json(res, 200, progressOf(requireUser(req).id)),
    "PUT /api/progress": saveProgress,
    "POST /api/visit": visit,
    "GET /api/admin/visits": (req, res) => {
      requireAdmin(req);
      json(res, 200, visitReport());
    },
    "GET /api/admin/users": (req, res) => {
      requireAdmin(req);
      json(res, 200, { users: sql.everybody.all() });
    },
    "DELETE /api/admin/users": async (req, res) => {
      requireOrigin(req);
      const { id } = (requireAdmin(req), (await body(req)) ?? {});
      if (id === requireAdmin(req).id) throw new Refusal(400, "Tu cuenta se borra desde tu propio menú.");
      if (typeof id !== "string" || !sql.forget.run(id).changes)
        throw new Refusal(404, "Esa cuenta ya no existe.");
      json(res, 200, {});
    },
    "DELETE /api/account": (req, res) => {
      requireOrigin(req);
      sql.forget.run(requireUser(req).id);
      json(res, 200, {}, { "Set-Cookie": cookie(req, nameOf(req), "", "/", 0) });
    },
  };
  const server = createServer(async (req, res) => {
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
  // Node closes a database that nobody holds, even with its statements in use.
  server.database = db;
  return server;
}

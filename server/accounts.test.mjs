import assert from "node:assert/strict";
import { get } from "node:http";
import { after, before, test } from "node:test";
import { DatabaseSync } from "node:sqlite";
import { createApp, networkOf } from "./app.mjs";
import { fakeGoogle } from "./fake-google.mjs";
import { fakeMail } from "./fake-mail.mjs";
import { mailConfig } from "./mail.mjs";

const google = fakeGoogle();
let server, base, db;
let clock = Math.floor(Date.now() / 1000);
before(async () => {
  await google.listen();
  db = new DatabaseSync(":memory:");
  const config = { publicUrl: "http://127.0.0.1:18788", clientId: "test", clientSecret: "test-secret" };
  server = createApp({ db, config, provider: google.provider, now: () => clock });
  base = config.publicUrl;
  await new Promise((r) => server.listen(18788, "127.0.0.1", r));
});
after(() => {
  for (const s of [server, google.server]) {
    s.close();
    s.closeAllConnections();
  }
});
/** A browser with its own cookies. */
function browser() {
  const jar = new Map();
  const go = async (path, options = {}) => {
    const r = await fetch(new URL(path, base), {
      redirect: "manual",
      ...options,
      headers: { cookie: [...jar].map(([k, v]) => k + "=" + v).join("; "), ...options.headers },
    });
    for (const c of r.headers.getSetCookie()) {
      const [k, v] = c.split(";")[0].split("=");
      if (/Max-Age=0/.test(c)) jar.delete(k);
      else jar.set(k, v);
    }
    return r;
  };
  const send = (method, path, body, origin = base) =>
    go(path, {
      method,
      headers: { "Content-Type": "application/json", origin },
      ...(body === undefined ? {} : { body: JSON.stringify(body) }),
    });
  const login = async (person) => {
    if (person) google.person = person;
    const start = await go("/api/auth/google");
    const consent = await fetch(start.headers.get("location"), { redirect: "manual" });
    return go(consent.headers.get("location"));
  };
  const user = async () => (await (await go("/api/session")).json()).user;
  return { jar, go, send, login, user };
}
const ana = { sub: "a", name: "Ana", email: "ana@example.com" },
  leo = { sub: "l", name: "Leo", email: "leo@example.com" };

test("a guest has no account and no progress", async () => {
  const b = browser();
  assert.deepEqual(await (await b.go("/api/session")).json(), {
    login: true,
    google: true,
    mail: false,
    invite: false,
    user: null,
  });
  assert.equal((await b.go("/api/progress")).status, 401);
  assert.equal((await b.send("PUT", "/api/progress", { rev: 0, data: {} })).status, 401);
});
test("each person has their own progress", async () => {
  const a = browser(),
    l = browser();
  assert.equal((await a.login(ana)).headers.get("location"), base + "/");
  await l.login(leo);
  const [ua, ul] = [await a.user(), await l.user()];
  assert.equal(ua.name, "Ana");
  assert.notEqual(ua.id, ul.id);
  const data = { "fretlab.guided.done": '["layers:0"]' };
  assert.equal((await a.send("PUT", "/api/progress", { user: ua.id, rev: 0, data })).status, 200);
  assert.deepEqual(await (await a.go("/api/progress")).json(), { rev: 1, data });
  assert.deepEqual(await (await l.go("/api/progress")).json(), { rev: 0, data: {} });
  // Nobody can write in the name of another account.
  assert.equal((await l.send("PUT", "/api/progress", { user: ua.id, rev: 1, data: {} })).status, 403);
  // The same person from another device finds the same account.
  const again = browser();
  await again.login(ana);
  assert.equal((await again.user()).id, ua.id);
  assert.equal((await (await again.go("/api/progress")).json()).rev, 1);
});
test("an old revision is answered with the current one", async () => {
  const b = browser();
  await b.login({ sub: "rev", name: "R", email: "" });
  const { id } = await b.user();
  const put = (rev, value) => b.send("PUT", "/api/progress", { user: id, rev, data: { "fretlab.x": value } });
  assert.equal((await put(0, "1")).status, 200);
  const late = await put(0, "2");
  assert.equal(late.status, 409);
  assert.deepEqual(await late.json(), { rev: 1, data: { "fretlab.x": "1" } });
});
test("refuses other origins, formats and sizes", async () => {
  const b = browser();
  await b.login(ana);
  const { id } = await b.user();
  const put = (body, origin) => b.send("PUT", "/api/progress", body, origin);
  assert.equal((await put({ user: id, rev: 1, data: {} }, "https://otra.example")).status, 403);
  assert.equal((await b.send("POST", "/api/logout", {}, "https://otra.example")).status, 403);
  assert.equal((await b.send("DELETE", "/api/account", {}, "https://otra.example")).status, 403);
  for (const data of [null, [], { otra: "x" }, { "fretlab.x": 1 }])
    assert.equal((await put({ user: id, rev: 1, data })).status, 400);
  const big = await put({ user: id, rev: 1, data: { "fretlab.x": "x".repeat(5e6) } }).catch(() => null);
  assert.ok(!big || big.status === 413);
  assert.ok(await b.user());
});
test("does not open a session with an answer that is not for this login", async () => {
  for (const change of [
    { nonce: "otro" },
    { aud: "otra-app" },
    { iss: "https://otra.example" },
    { exp: 1 },
    { sub: "" },
  ]) {
    google.tamper = (c) => ({ ...c, ...change });
    const b = browser();
    assert.match((await b.login(ana)).headers.get("location"), /login=error/);
    assert.equal(await b.user(), null);
  }
  google.tamper = (c) => c;
  const b = browser();
  await b.go("/api/auth/google");
  assert.match((await b.go("/api/auth/callback?code=x&state=otro")).headers.get("location"), /login=error/);
  const state = b.jar.size;
  assert.equal(state, 0);
});
test("closes the session, expires it and deletes the account", async () => {
  const b = browser();
  await b.login(leo);
  const old = new Map(b.jar);
  await b.send("POST", "/api/logout", {});
  assert.equal(await b.user(), null);
  for (const [k, v] of old) b.jar.set(k, v);
  assert.equal(await b.user(), null, "a closed session cannot be used again");
  await b.login(leo);
  clock += 181 * 86400;
  assert.equal(await b.user(), null);
  clock -= 181 * 86400;
  const { id } = await b.user();
  await b.send("PUT", "/api/progress", { user: id, rev: 0, data: {} });
  assert.equal((await b.send("DELETE", "/api/account", {})).status, 200);
  for (const t of ["users", "sessions", "progress"]) {
    const column = t === "users" ? "id" : "user_id";
    assert.equal(db.prepare(`SELECT count(*) n FROM ${t} WHERE ${column} = ?`).get(id).n, 0, t);
  }
});
test("signs up and in with a user name and a password", async () => {
  const b = browser();
  const enter = (who, path, username, password) => who.send("POST", "/api/" + path, { username, password });
  assert.equal((await enter(b, "register", "Nico_7", "cuerda-de-mi")).status, 201);
  const me = await b.user();
  assert.equal(me.name, "Nico_7");
  await b.send("PUT", "/api/progress", { user: me.id, rev: 0, data: { "fretlab.x": "1" } });
  // Upper and lower case are the same person.
  assert.equal((await enter(browser(), "register", "nico_7", "otra-clave-9")).status, 409);
  const other = browser();
  assert.equal((await enter(other, "login", "NICO_7", "cuerda-de-mi")).status, 200);
  assert.equal((await other.user()).id, me.id);
  assert.equal((await (await other.go("/api/progress")).json()).rev, 1);
  const wrong = await enter(browser(), "login", "Nico_7", "cuerda-de-la");
  const nobody = await enter(browser(), "login", "no-existe", "cuerda-de-la");
  assert.equal(wrong.status, 401);
  assert.deepEqual(await wrong.json(), await nobody.json(), "does not say whether the name exists");
  for (const [name, password] of [
    ["ab", "12345678"],
    ["con espacio", "12345678"],
    ["vale", "corta"],
    [null, 1],
  ])
    assert.equal((await enter(b, "register", name, password)).status, 400);
  assert.equal((await b.send("POST", "/api/login", {}, "https://otra.example")).status, 403);
  const { password_hash: stored } = db.prepare("SELECT * FROM users WHERE username = 'nico_7'").get();
  assert.ok(!stored.includes("cuerda") && stored.length > 60);
});
test("stops after too many attempts, and lets in again later", async () => {
  const b = browser();
  const enter = (password) => b.send("POST", "/api/login", { username: "Nico_7", password });
  const answers = await Promise.all(Array.from({ length: 4 }, () => enter("mala-mala")));
  assert.ok(answers.every((r) => r.status === 401));
  let last;
  for (let i = 0; i < 8; i++) last = await enter("mala-mala");
  assert.equal(last.status, 429);
  assert.equal((await enter("cuerda-de-mi")).status, 429);
  clock += 16 * 60;
  assert.equal((await enter("cuerda-de-mi")).status, 200);
  clock -= 16 * 60;
});
test("works without Google and protects the cookie over https", async () => {
  const open = async (config) => {
    const s = createApp({ db: new DatabaseSync(":memory:"), config, provider: google.provider });
    await new Promise((r) => s.listen(0, "127.0.0.1", r));
    return { s, at: "http://127.0.0.1:" + s.address().port };
  };
  const off = await open({});
  assert.deepEqual(await (await fetch(off.at + "/api/session")).json(), {
    login: true,
    google: false,
    mail: false,
    invite: false,
    user: null,
  });
  assert.equal((await fetch(off.at + "/api/auth/google", { redirect: "manual" })).status, 404);
  const on = await open({
    publicUrl: "https://fretlab.example",
    clientId: "test",
    clientSecret: "test-secret",
  });
  // From another address the login moves to the public one.
  const moved = await fetch(on.at + "/api/auth/google", { redirect: "manual" });
  assert.equal(moved.headers.get("location"), "https://fretlab.example/api/auth/google");
  const login = await new Promise((done) =>
    get(on.at + "/api/auth/google", { headers: { host: "fretlab.example" } }, (r) => done(r.resume())),
  );
  assert.match(String(login.headers["set-cookie"]), /HttpOnly; SameSite=Lax; Secure/);
  for (const { s } of [off, on]) {
    s.close();
    s.closeAllConnections();
  }
});
test("counts attempts by visitor and by name", async () => {
  const b = browser();
  const enter = (ip, password) =>
    b.go("/api/login", {
      method: "POST",
      headers: { "Content-Type": "application/json", origin: base, "x-real-ip": ip },
      body: JSON.stringify({ username: "Nico_7", password }),
    });
  clock += 60 * 60;
  for (let i = 0; i < 8; i++) assert.equal((await enter("203.0.113.5", "mala-mala")).status, 401);
  assert.equal((await enter("203.0.113.5", "cuerda-de-mi")).status, 429);
  assert.equal((await enter("203.0.113.6", "cuerda-de-mi")).status, 200, "another visitor still enters");
  for (let i = 0; i < 40; i++) await enter("198.51.100." + i, "mala-mala");
  assert.equal((await enter("203.0.113.7", "cuerda-de-mi")).status, 429, "many addresses against one name");
  clock -= 60 * 60;
  assert.equal(networkOf("2001:db8:1:2:aaaa::1"), networkOf("2001:0db8:1:2:bbbb:0:0:9"));
  assert.notEqual(networkOf("2001:db8:1:2::1"), networkOf("2001:db8:1:3::1"));
  assert.equal(networkOf("2001:db8::1"), "2001:db8:0:0::/64");
  assert.equal(networkOf("203.0.113.5"), "203.0.113.5");
});
test("with an invitation code, only who knows it signs up, at home and on the public address", async () => {
  const s = createApp({ db: new DatabaseSync(":memory:"), config: { inviteCode: "seis-cuerdas" } });
  await new Promise((r) => s.listen(0, "127.0.0.1", r));
  const at = "http://127.0.0.1:" + s.address().port;
  const send = (path, body, proto) =>
    fetch(at + path, {
      method: "POST",
      headers: { "Content-Type": "application/json", origin: at, "x-forwarded-proto": proto },
      body: JSON.stringify(body),
    });
  const person = { username: "Nico", password: "cuerda-de-mi" };
  assert.equal((await (await fetch(at + "/api/session")).json()).invite, true);
  assert.equal((await send("/api/register", person, "https")).status, 403);
  assert.equal((await send("/api/register", { ...person, invite: "otro" }, "https")).status, 403);
  const made = await send("/api/register", { ...person, invite: " seis-cuerdas " }, "https");
  assert.equal(made.status, 201);
  assert.match(made.headers.get("set-cookie"), /^__Host-fretlab=.*; Secure$/);
  const home = await send("/api/login", person, "http");
  assert.equal(home.status, 200);
  assert.match(home.headers.get("set-cookie"), /^fretlab_session=.*SameSite=Lax$/);
  s.close();
  s.closeAllConnections();
});
test("signs up with a code sent by mail", async () => {
  const post = fakeMail();
  const mail = await post.listen();
  let time = clock;
  const store = new DatabaseSync(":memory:");
  const s = createApp({ db: store, config: { mail, inviteCode: "ya-no-cuenta" }, now: () => time });
  await new Promise((r) => s.listen(0, "127.0.0.1", r));
  const at = "http://127.0.0.1:" + s.address().port;
  const send = (path, body, ip = "203.0.113.1") =>
    fetch(at + path, {
      method: "POST",
      headers: { "Content-Type": "application/json", origin: at, "x-real-ip": ip },
      body: JSON.stringify(body),
    });
  const ask = (username, email, ip) => send("/api/register/code", { username, email }, ip);
  const session = await (await fetch(at + "/api/session")).json();
  assert.deepEqual([session.mail, session.invite], [true, false]);

  assert.equal((await ask("Nico", " Nico@Example.com ")).status, 202);
  const [first] = post.inbox;
  assert.equal(first.to, "nico@example.com");
  assert.match(first.text, /Hola, Nico/);
  assert.ok(!first.head.includes(first.code), "the subject does not show the code");
  const nico = { username: "Nico", password: "cuerda-de-mi", email: "nico@example.com" };
  assert.equal((await send("/api/register", nico)).status, 403);
  assert.equal(
    (await send("/api/register", { ...nico, email: "otra@example.com", code: first.code })).status,
    403,
  );
  const code = first.code.slice(0, 3) + " " + first.code.slice(3);
  assert.equal((await send("/api/register", { ...nico, code })).status, 201);
  assert.equal((await send("/api/register", { ...nico, username: "Nico2", code })).status, 403, "used once");
  assert.equal((await send("/api/login", nico)).status, 200);

  // The page does not say that an address has an account; its owner does learn it.
  assert.equal((await ask("Otro", "nico@example.com")).status, 202);
  assert.equal(post.inbox[1].code, undefined);
  assert.match(post.inbox[1].text, /tu usuario es Nico/);

  // Five tries, and fifteen minutes.
  const ana = { username: "Ana", password: "cuerda-de-la", email: "ana@example.com" };
  await ask("Ana", ana.email, "203.0.113.2");
  const wrong = String((Number(post.inbox.at(-1).code) + 1) % 1e6).padStart(6, "0");
  for (let i = 0; i < 5; i++)
    assert.equal((await send("/api/register", { ...ana, code: wrong }, "203.0.113.2")).status, 403);
  const spent = { ...ana, code: post.inbox.at(-1).code };
  assert.equal((await send("/api/register", spent, "203.0.113.2")).status, 403);
  await ask("Ana", ana.email, "203.0.113.3");
  time += 15 * 60;
  const late = { ...ana, code: post.inbox.at(-1).code };
  assert.equal((await send("/api/register", late, "203.0.113.3")).status, 403);

  for (const bad of ["", "sin-arroba", "a@b", "a@b.com>\r\nRCPT TO:<c@d.com", "a b@c.com", "a@b.com,c@d.com"])
    assert.equal((await ask("Leo", bad, "203.0.113.4")).status, 400, bad);
  assert.equal((await ask("nico", "leo@example.com", "203.0.113.4")).status, 409);
  const before = post.inbox.length;
  const same = [];
  for (let i = 0; i < 5; i++) same.push((await ask("Leo", "leo@example.com", "198.51.100." + i)).status);
  assert.deepEqual(same, [202, 202, 202, 429, 429], "one mailbox is not flooded");
  const many = [];
  for (let i = 0; i < 12; i++) many.push((await ask("Leo", `p${i}@example.com`, "203.0.113.9")).status);
  assert.deepEqual(many.slice(9), [202, 429, 429], "one visitor does not write to everybody");
  assert.equal(post.inbox.length, before + 13);
  post.refuse = true;
  const failed = await ask("Leo", "fallo@example.com", "203.0.113.10");
  assert.equal(failed.status, 503);
  assert.ok(!(await failed.text()).includes("535"));
  post.server.close();
  s.close();
  s.closeAllConnections();
});
test("mail is off until there is an account to send from", () => {
  assert.equal(mailConfig({ SMTP_USER: "a@gmail.com" }), null);
  const { password, host, port } = mailConfig({ SMTP_USER: "a@gmail.com", SMTP_PASSWORD: "abcd efgh" });
  assert.deepEqual([password, host, port], ["abcdefgh", "smtp.gmail.com", 465]);
});
test("only the confirmed address of the administrator sees and deletes other accounts", async () => {
  const post = fakeMail();
  const mail = await post.listen();
  const store = new DatabaseSync(":memory:");
  const s = createApp({ db: store, config: { mail, adminEmail: "Casa@example.com" } });
  await new Promise((r) => s.listen(0, "127.0.0.1", r));
  const at = "http://127.0.0.1:" + s.address().port;
  const go = (method, path, body, cookie = "", origin = at) =>
    fetch(at + path, {
      method,
      headers: { "Content-Type": "application/json", origin, cookie },
      body: body && JSON.stringify(body),
    });
  const join = async (username, email) => {
    await go("POST", "/api/register/code", { username, email });
    const person = { username, email, password: "cuerda-de-mi", code: post.inbox.at(-1).code };
    const made = await go("POST", "/api/register", person);
    assert.equal(made.status, 201);
    return made.headers.get("set-cookie").split(";")[0];
  };
  const who = async (cookie) => (await (await go("GET", "/api/session", undefined, cookie)).json()).user;
  const casa = await join("Casa", "casa@example.com"),
    leo = await join("Leo", "leo@example.com");
  const [admin, other] = [await who(casa), await who(leo)];
  assert.deepEqual([admin.admin, other.admin], [true, undefined]);
  assert.equal(other.username, undefined);
  const list = "/api/admin/users";
  assert.equal((await go("GET", list)).status, 401);
  assert.equal((await go("GET", list, undefined, leo)).status, 403);
  assert.equal((await go("DELETE", list, { id: admin.id }, leo)).status, 403);
  assert.equal((await go("DELETE", list, { id: other.id }, casa, "https://otra.example")).status, 403);
  const { users } = await (await go("GET", list, undefined, casa)).json();
  assert.deepEqual(users.map((u) => u.name).sort(), ["Casa", "Leo"]);
  assert.deepEqual(Object.keys(users[0]).sort(), ["created", "email", "id", "name", "practised"]);
  // Visits: anyone opening FretLab counts once per sitting; only the administrator reads them.
  const v = "/api/visit";
  assert.equal((await go("POST", v, { visitor: "x" })).status, 400);
  assert.equal((await go("POST", v, { visitor: "dispositivo-uno" }, "", "https://otra.example")).status, 403);
  assert.equal((await go("POST", v, { visitor: "dispositivo-uno" })).status, 200);
  assert.equal((await go("POST", v, { visitor: "dispositivo-uno" })).status, 200);
  assert.equal((await go("POST", v, { visitor: "dispositivo-dos" }, leo)).status, 200);
  assert.equal((await go("POST", v, { visitor: "dispositivo-casa" }, casa)).status, 200);
  assert.equal((await go("GET", "/api/admin/visits", undefined, leo)).status, 403);
  const seen = await (await go("GET", "/api/admin/visits", undefined, casa)).json();
  assert.deepEqual(seen.today, { visits: 3, visitors: 2, members: 1 });
  assert.deepEqual(seen.total, seen.today);
  assert.equal(seen.days.length, 30);
  assert.equal(seen.days.at(-1).visits, 3);
  // No device id is kept as it came, and no address at all.
  const rows = store.prepare("SELECT * FROM visits").all();
  assert.ok(rows.every((r) => !r.visitor.includes("dispositivo")));
  assert.deepEqual(Object.keys(rows[0]).sort(), ["count", "day", "user_id", "visitor"]);
  assert.equal((await go("DELETE", list, { id: admin.id }, casa)).status, 400);
  assert.equal((await go("DELETE", list, { id: other.id }, casa)).status, 200);
  assert.equal((await go("DELETE", list, { id: other.id }, casa)).status, 404);
  assert.equal(await who(leo), null);
  await join("Leo", "leo@example.com");
  // An account made without confirming an address never becomes the administrator's.
  store.prepare("UPDATE users SET email = '' WHERE username = 'casa'").run();
  assert.equal((await who(casa)).admin, undefined);
  post.server.close();
  s.close();
  s.closeAllConnections();
});

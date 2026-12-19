// Stands in for Google in the tests. Never used by main.mjs.
import { createServer } from "node:http";
import { createHash } from "node:crypto";

/** `person` is who signs in next. `tamper` changes the claims before they are sent. */
export function fakeGoogle() {
  const codes = new Map();
  const self = { person: { sub: "1", name: "Ana", email: "ana@example.com" }, tamper: (c) => c };
  self.server = createServer(async (req, res) => {
    const url = new URL(req.url, "http://x");
    if (url.pathname === "/authorize") {
      const q = Object.fromEntries(url.searchParams);
      const code = "code-" + codes.size;
      codes.set(code, { ...q, person: self.person });
      res.writeHead(302, { Location: q.redirect_uri + "?" + new URLSearchParams({ code, state: q.state }) });
      return res.end();
    }
    const parts = [];
    for await (const p of req) parts.push(p);
    const q = Object.fromEntries(new URLSearchParams(Buffer.concat(parts).toString()));
    const asked = codes.get(q.code);
    codes.delete(q.code);
    const challenge = createHash("sha256")
      .update(q.code_verifier ?? "")
      .digest("base64url");
    if (!asked || challenge !== asked.code_challenge || q.client_secret !== "test-secret") {
      res.writeHead(400);
      return res.end("{}");
    }
    const claims = self.tamper({
      iss: "https://accounts.google.com",
      aud: asked.client_id,
      exp: Math.floor(Date.now() / 1000) + 600,
      nonce: asked.nonce,
      ...asked.person,
    });
    res.writeHead(200, { "Content-Type": "application/json" });
    res.end(
      JSON.stringify({ id_token: "h." + Buffer.from(JSON.stringify(claims)).toString("base64url") + ".s" }),
    );
  });
  self.listen = () =>
    new Promise((done) =>
      self.server.listen(0, "127.0.0.1", () => {
        const at = "http://127.0.0.1:" + self.server.address().port;
        self.provider = {
          authorize: at + "/authorize",
          token: at + "/token",
          issuers: ["https://accounts.google.com"],
        };
        done(self.provider);
      }),
    );
  return self;
}

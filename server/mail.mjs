// Sends a plain text message through an SMTP server, such as Gmail's. No dependencies.
import { randomUUID } from "node:crypto";
import { connect as plain } from "node:net";
import { connect as secure } from "node:tls";

/** Null when no account has been set up: then the app does not ask for an address. */
export function mailConfig(env) {
  const user = env.SMTP_USER?.trim(),
    // Google shows its app passwords in groups of four letters.
    password = env.SMTP_PASSWORD?.replace(/\s/g, "");
  if (!user || !password) return null;
  return { user, password, host: env.SMTP_HOST || "smtp.gmail.com", port: Number(env.SMTP_PORT || 465) };
}

const encoded = (text) => "=?UTF-8?B?" + Buffer.from(text).toString("base64") + "?=";
const base64 = (text) => Buffer.from(text).toString("base64");

/** `config.plain` is only for the tests: anything else travels encrypted from the first byte. */
export async function sendMail(config, { to, subject, text }) {
  if (/[\s<>,;]/.test(to)) throw new Error("Dirección no válida");
  const { host, port, user, password } = config;
  const socket = config.plain ? plain({ host, port }) : secure({ host, port, servername: host });
  socket.setTimeout(15000, () => socket.destroy(new Error("El servidor de correo no contesta")));
  let rest = "";
  const lines = [];
  let wake = () => {},
    ended = null;
  socket.setEncoding("utf8");
  socket.on("data", (part) => {
    const all = (rest + part).split("\r\n");
    rest = all.pop();
    lines.push(...all);
    wake();
  });
  const end = (e) => {
    ended ??= e ?? new Error("El servidor de correo cerró la conexión");
    wake();
  };
  socket.on("error", end);
  socket.on("close", () => end());
  /** The last line of an answer has a space after its code. */
  async function expect(code) {
    for (;;) {
      const i = lines.findIndex((l) => /^\d{3}( |$)/.test(l));
      if (i >= 0) {
        const answer = lines.splice(0, i + 1);
        if (!answer[i].startsWith(String(code))) throw new Error("Correo: " + answer[i].slice(0, 200));
        return;
      }
      if (ended) throw ended;
      await new Promise((r) => (wake = r));
    }
  }
  const say = (line, code) => {
    socket.write(line + "\r\n");
    return expect(code);
  };
  try {
    await expect(220);
    await say("EHLO fretlab", 250);
    await say("AUTH PLAIN " + base64(`\0${user}\0${password}`), 235);
    await say(`MAIL FROM:<${user}>`, 250);
    await say(`RCPT TO:<${to}>`, 250);
    await say("DATA", 354);
    const message = [
      `From: FretLab <${user}>`,
      `To: <${to}>`,
      "Subject: " + encoded(subject),
      "Date: " + new Date().toUTCString().replace("GMT", "+0000"),
      `Message-ID: <${randomUUID()}@${user.split("@")[1] ?? "fretlab"}>`,
      "Auto-Submitted: auto-generated",
      "MIME-Version: 1.0",
      "Content-Type: text/plain; charset=utf-8",
      "Content-Transfer-Encoding: base64",
      "",
      base64(text).replace(/.{76}/g, "$&\r\n"),
    ];
    await say(message.join("\r\n") + "\r\n.", 250);
    socket.write("QUIT\r\n");
  } finally {
    socket.end();
    socket.setTimeout(2000, () => socket.destroy());
  }
}

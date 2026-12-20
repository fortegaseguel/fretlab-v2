// An SMTP server for the tests: it keeps what it receives and delivers nothing.
import { createServer } from "node:net";

export function fakeMail({ user = "casa@example.com", password = "clave" } = {}) {
  const inbox = [];
  const fake = { inbox, refuse: false };
  const server = createServer((socket) => {
    let rest = "",
      to = "",
      data = null;
    const say = (l) => socket.write(l + "\r\n");
    socket.on("error", () => {});
    say("220 prueba");
    socket.setEncoding("utf8").on("data", (part) => {
      const lines = (rest + part).split("\r\n");
      rest = lines.pop();
      for (const line of lines) {
        if (data) {
          if (line !== ".") data.push(line);
          else {
            const cut = data.indexOf("");
            const text = Buffer.from(data.slice(cut + 1).join(""), "base64").toString();
            inbox.push({ to, head: data.slice(0, cut).join("\n"), text, code: /\b\d{6}\b/.exec(text)?.[0] });
            data = null;
            say("250 recibido");
          }
        } else if (line.startsWith("EHLO")) socket.write("250-prueba\r\n250 AUTH PLAIN\r\n");
        else if (line.startsWith("AUTH PLAIN ")) {
          const right = Buffer.from(line.slice(11), "base64").toString() === `\0${user}\0${password}`;
          say(right && !fake.refuse ? "235 bien" : "535 no");
        } else if (line.startsWith("RCPT TO:")) {
          to = line.slice(9, -1);
          say("250 bien");
        } else if (line === "DATA") {
          data = [];
          say("354 adelante");
        } else if (line === "QUIT") socket.end("221 adiós\r\n");
        else say("250 bien");
      }
    });
  });
  fake.server = server;
  fake.listen = (port = 0, host = "127.0.0.1") =>
    new Promise((r) =>
      server.listen(port, host, () =>
        r({ host: "127.0.0.1", port: server.address().port, user, password, plain: true }),
      ),
    );
  return fake;
}

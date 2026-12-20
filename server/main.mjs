import { mkdirSync } from "node:fs";
import { join } from "node:path";
import { DatabaseSync } from "node:sqlite";
import { createApp } from "./app.mjs";
import { mailConfig } from "./mail.mjs";

const { DATA_DIR = "./data", PORT = "8788", HOST = "127.0.0.1" } = process.env;
mkdirSync(DATA_DIR, { recursive: true });
const db = new DatabaseSync(join(DATA_DIR, "fretlab.db"));
db.exec("PRAGMA journal_mode = WAL; PRAGMA busy_timeout = 3000;");
const config = {
  publicUrl: process.env.PUBLIC_URL,
  clientId: process.env.GOOGLE_CLIENT_ID,
  clientSecret: process.env.GOOGLE_CLIENT_SECRET,
  mail: mailConfig(process.env),
  adminEmail: process.env.ADMIN_EMAIL || process.env.SMTP_USER,
  inviteCode: process.env.INVITE_CODE?.trim(),
};
const server = createApp({ db, config });
server.listen(Number(PORT), HOST, () => {
  const ready = config.publicUrl && config.clientId && config.clientSecret;
  console.log(
    `Cuentas de FretLab en ${HOST}:${PORT} · usuario y contraseña${ready ? " y Google" : ""} · registro ${config.mail ? "con correo" : config.inviteCode ? "con invitación" : "abierto"}`,
  );
});
for (const signal of ["SIGTERM", "SIGINT"])
  process.on(signal, () => {
    server.close(() => {
      db.close();
      process.exit(0);
    });
    server.closeAllConnections();
  });

// Sets a new password for somebody who forgot it: node reset-password.mjs USUARIO
import { join } from "node:path";
import { createInterface } from "node:readline/promises";
import { DatabaseSync } from "node:sqlite";
import { createSchema, hashPassword, usernameKey, validPassword } from "./app.mjs";

const db = new DatabaseSync(join(process.env.DATA_DIR ?? "./data", "fretlab.db"));
db.exec("PRAGMA busy_timeout = 3000;");
createSchema(db);
const user = db
  .prepare("SELECT id, name FROM users WHERE username = ?")
  .get(usernameKey(process.argv[2] ?? ""));
if (!user) {
  console.error("No existe ese usuario. Uso: node reset-password.mjs USUARIO");
  process.exit(1);
}
const ask = createInterface({ input: process.stdin, output: process.stdout });
const password = await ask.question(`Contraseña nueva para ${user.name} (mínimo 8 caracteres): `);
ask.close();
if (!validPassword(password)) {
  console.error("La contraseña necesita al menos 8 caracteres. No se ha cambiado nada.");
  process.exit(1);
}
db.prepare("UPDATE users SET password_hash = ? WHERE id = ?").run(await hashPassword(password), user.id);
db.prepare("DELETE FROM sessions WHERE user_id = ?").run(user.id);
console.log("Hecho. Sus sesiones abiertas se han cerrado.");

// Writes a complete copy of the accounts to the standard output, without stopping the service.
import { createReadStream, rmSync } from "node:fs";
import { join } from "node:path";
import { pipeline } from "node:stream/promises";
import { DatabaseSync } from "node:sqlite";

const dir = process.env.DATA_DIR ?? "./data";
const copy = join(dir, `backup-${process.pid}.tmp`);
try {
  const db = new DatabaseSync(join(dir, "fretlab.db"), { readOnly: true });
  db.exec("PRAGMA busy_timeout = 10000;");
  db.prepare("VACUUM INTO ?").run(copy);
  db.close();
  await pipeline(createReadStream(copy), process.stdout);
} finally {
  rmSync(copy, { force: true });
}

#!/usr/bin/env bash
# Keeps a daily copy of accounts and progress on Jarvis, the last 30.
# Usage: ./deploy/backup.sh [carpeta]
set -Eeuo pipefail
umask 077
cd "$(dirname -- "${BASH_SOURCE[0]}")/.."
folder="${1:-/data/backups/fretlab-v2}"
mkdir -p "$folder"
target="$folder/fretlab-$(date +%F).db"
trap 'rm -f "$target.tmp"' EXIT
docker compose exec -T accounts node /srv/fretlab/backup.mjs > "$target.tmp"
# An incomplete copy never takes the place of a good one.
docker compose exec -T accounts node -e '
  const { writeFileSync, rmSync } = require("node:fs"), { DatabaseSync } = require("node:sqlite");
  const file = "/data/check-" + process.pid + ".tmp";
  try {
    writeFileSync(file, require("node:fs").readFileSync(0));
    const db = new DatabaseSync(file);
    const { integrity_check: state } = db.prepare("PRAGMA integrity_check").get();
    const { n } = db.prepare("SELECT count(*) n FROM users").get();
    db.close();
    if (state !== "ok") throw new Error(state);
    console.log("Copia correcta · cuentas: " + n);
  } finally { rmSync(file, { force: true }); }' < "$target.tmp"
mv "$target.tmp" "$target"
find "$folder" -maxdepth 1 -name 'fretlab-*.db' | sort | head -n -30 | xargs -r rm --
echo "$target"

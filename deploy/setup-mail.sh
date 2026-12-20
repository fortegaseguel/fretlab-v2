#!/usr/bin/env bash
# Sets up the Gmail account that sends the sign-up codes, and sends a test message to itself.
# The password stays in .env on Jarvis. From the notebook:
#   ssh -t jarvis /data/Projects/fretlab-v2/deploy/setup-mail.sh
set -Eeuo pipefail
umask 077
cd "$(dirname -- "${BASH_SOURCE[0]}")/.."
read -rp 'Cuenta de Gmail que enviará los códigos: ' user
read -rsp 'Contraseña de aplicación (16 letras, no se muestra): ' password
echo
password="${password//[[:space:]]/}"
[[ "$user" =~ ^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+$ ]] || { echo 'ERROR: ese correo no es válido. No se ha cambiado nada.' >&2; exit 1; }
[[ "$password" =~ ^[A-Za-z]{16}$ ]] || { echo 'ERROR: la contraseña de aplicación son 16 letras. No se ha cambiado nada.' >&2; exit 1; }

# It is tried before it is saved. It travels by the input, so it does not show in the list of processes.
printf '%s\n%s\n' "$user" "$password" | docker compose exec -T accounts node -e '
  const [SMTP_USER, SMTP_PASSWORD] = require("node:fs").readFileSync(0, "utf8").split("\n");
  import("/srv/fretlab/mail.mjs").then(({ mailConfig, sendMail }) =>
    sendMail(mailConfig({ SMTP_USER, SMTP_PASSWORD }), {
      to: SMTP_USER, subject: "FretLab ya puede enviar correos",
      text: "Desde ahora, quien cree una cuenta recibirá su código desde esta dirección.\n" })
  ).catch((e) => { console.error("ERROR: " + e.message + "\nNo se ha cambiado nada."); process.exit(1); });'

{ grep -vE '^FRETLAB_SMTP_(USER|PASSWORD)=' .env || true
  printf 'FRETLAB_SMTP_USER=%s\nFRETLAB_SMTP_PASSWORD=%s\n' "$user" "$password"; } > .env.new
mv .env.new .env
docker compose up -d --no-build --wait --wait-timeout 60 accounts
echo "==> Hecho. Mira en $user: ha llegado un correo de prueba. El registro ya pide correo."

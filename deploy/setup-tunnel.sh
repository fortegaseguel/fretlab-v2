#!/usr/bin/env bash
# Opens FretLab to the internet through a Cloudflare tunnel. It runs on Jarvis, once, after
# `cloudflared tunnel login`. No port of the router is opened.
# Usage: ./deploy/setup-tunnel.sh fretlab.online
set -Eeuo pipefail
domain="${1:?Uso: deploy/setup-tunnel.sh DOMINIO}"
[[ "$domain" =~ ^[a-z0-9-]+(\.[a-z0-9-]+)+$ ]] || { echo 'ERROR: dominio no válido' >&2; exit 1; }
name=fretlab
die() { echo "ERROR: $*" >&2; exit 1; }
cd "$(dirname -- "${BASH_SOURCE[0]}")/.."

[[ -f ~/.cloudflared/cert.pem ]] || die 'falta autorizar este equipo: cloudflared tunnel login'
[[ ! -e /etc/cloudflared/config.yml ]] || die 'ya hay un túnel configurado en /etc/cloudflared/config.yml'
address="$(docker compose port web 8081)"
port="${address##*:}"
curl -fsS --max-time 10 -o /dev/null "http://127.0.0.1:$port/version.json" || die 'FretLab no responde en el puerto del túnel'
curl -fsS --max-time 10 "http://127.0.0.1:$port/api/session" | grep -qE '"(mail|invite)":true' ||
  die 'el registro está abierto a cualquiera. Configura el correo con ./deploy/setup-mail.sh'

id_of() { cloudflared tunnel list --name "$name" --output json | python3 -c 'import json,sys; t=json.load(sys.stdin) or []; print(t[0]["id"] if t else "")'; }
id="$(id_of)"
[[ -n "$id" ]] || { cloudflared tunnel create "$name"; id="$(id_of)"; }
credentials=~/.cloudflared/"$id".json
[[ -f "$credentials" ]] || die "el túnel «$name» se creó en otro equipo: faltan sus credenciales"

# The tunnel has a user of its own, without a home or permissions, that only reads its credentials.
id -u fretlab-tunnel >/dev/null 2>&1 || sudo useradd --system --no-create-home --shell /usr/sbin/nologin fretlab-tunnel
sudo install -d -m 755 /etc/cloudflared
sudo install -m 400 -o fretlab-tunnel "$credentials" "/etc/cloudflared/$id.json"
# Only FretLab goes out: any other name is answered with a 404.
sudo tee /etc/cloudflared/config.yml >/dev/null <<YAML
tunnel: $id
credentials-file: /etc/cloudflared/$id.json
ingress:
  - hostname: $domain
    service: http://127.0.0.1:$port
  - hostname: www.$domain
    service: http://127.0.0.1:$port
  - service: http_status:404
YAML
sudo cloudflared --config /etc/cloudflared/config.yml tunnel ingress validate
sudo install -m 644 deploy/systemd/fretlab-tunnel*.{service,timer} /etc/systemd/system/
sudo systemctl daemon-reload
# Both start with the computer.
sudo systemctl enable --now fretlab-tunnel.service fretlab-tunnel-update.timer
for _ in $(seq 1 30); do
  ! curl -fsS --max-time 2 -o /dev/null http://127.0.0.1:20241/ready 2>/dev/null || break
  sleep 1
done
curl -fsS --max-time 5 -o /dev/null http://127.0.0.1:20241/ready || die 'el túnel no conecta: journalctl -u fretlab-tunnel'
# The names move last, when the tunnel is already up.
cloudflared tunnel route dns --overwrite-dns "$id" "$domain"
cloudflared tunnel route dns --overwrite-dns "$id" "www.$domain"
echo "==> https://$domain"

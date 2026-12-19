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
curl -fsS --max-time 10 "http://127.0.0.1:$port/api/session" | grep -qF '"invite":true' ||
  die 'el registro está abierto a cualquiera. Pon FRETLAB_INVITE_CODE en .env y publica de nuevo'

id_of() { cloudflared tunnel list --name "$name" --output json | python3 -c 'import json,sys; t=json.load(sys.stdin) or []; print(t[0]["id"] if t else "")'; }
id="$(id_of)"
[[ -n "$id" ]] || { cloudflared tunnel create "$name"; id="$(id_of)"; }
credentials=~/.cloudflared/"$id".json
[[ -f "$credentials" ]] || die "el túnel «$name» se creó en otro equipo: faltan sus credenciales"

sudo install -d -m 755 /etc/cloudflared
sudo install -m 600 "$credentials" "/etc/cloudflared/$id.json"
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
# The service starts with the computer.
sudo cloudflared --config /etc/cloudflared/config.yml service install
# The names move last, when the tunnel is already up.
cloudflared tunnel route dns --overwrite-dns "$id" "$domain"
cloudflared tunnel route dns --overwrite-dns "$id" "www.$domain"
echo "==> https://$domain"

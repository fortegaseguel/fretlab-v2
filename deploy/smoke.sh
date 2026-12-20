#!/usr/bin/env bash
# Checks an image in a temporary container, without publishing any port.
set -Eeuo pipefail
image="${1:?Uso: deploy/smoke.sh IMAGEN [REVISION]}"
revision="${2:-}"
name="fretlab-v2-smoke-$$"
trap 'docker rm -f "$name" "$name-accounts" >/dev/null 2>&1 || true' EXIT
fail() { echo "ERROR: $*" >&2; docker logs --tail 20 "$name" >&2 || true; exit 1; }
docker run -d --name "$name" --read-only --security-opt no-new-privileges:true \
  --tmpfs /var/cache/nginx --tmpfs /var/run --tmpfs /tmp "$image" >/dev/null
for _ in $(seq 1 60); do
  state="$(docker inspect --format '{{.State.Health.Status}}' "$name")"
  [[ "$state" == starting ]] || break
  sleep .5
done
[[ "$state" == healthy ]] || fail "el contenedor no está sano ($state)"
get() { docker exec "$name" wget -q -O - "http://127.0.0.1$1"; }
[[ "$(get /)" == *'id="root"'* ]] || fail 'la portada no es FretLab'
[[ -z "$revision" || "$(get /version.json)" == *"\"$revision\""* ]] || fail 'la revisión no coincide'
# Every built file must be served, including samples, music font and workers.
missing="$(docker exec "$name" sh -c 'cd /usr/share/nginx/html && find . -type f | while read -r f; do
  wget -q -O /dev/null "http://127.0.0.1/${f#./}" || echo "$f"; done')"
[[ -z "$missing" ]] || fail "archivos inaccesibles: $missing"
for path in /font/Bravura.woff2 /soundfont/sonivox.sf3; do
  get "$path" >/dev/null || fail "falta $path"
done
docker exec "$name" wget -q -O /dev/null http://127.0.0.1/package.json 2>/dev/null && fail 'se sirve un archivo ajeno a la aplicación'

# The accounts service starts without Google and without a previous database.
docker run -d --name "$name-accounts" --read-only --cap-drop ALL --security-opt no-new-privileges:true \
  --user nginx --tmpfs /data:uid=101,gid=101 -e DATA_DIR=/data --entrypoint node "$image" \
  /srv/fretlab/main.mjs >/dev/null
for _ in $(seq 1 40); do
  session="$(docker exec "$name-accounts" wget -q -O - http://127.0.0.1:8788/api/session 2>/dev/null || true)"
  [[ -z "$session" ]] || break
  sleep .25
done
[[ "$session" == '{"login":true,"google":false,"mail":false,"invite":false,"user":null}' ]] || { docker logs "$name-accounts" >&2; fail 'no responde el servicio de cuentas'; }
echo "OK: $image sirve la aplicación completa"

#!/usr/bin/env bash
# Installs on Jarvis what protects FretLab: its firewall, the nightly copy and the weekly patches.
# It can be repeated. It does not open anything to the internet.
set -Eeuo pipefail
cd "$(dirname -- "${BASH_SOURCE[0]}")/.."
sudo nft -c -f deploy/fretlab.nft
sudo install -D -m 644 deploy/fretlab.nft /etc/fretlab/fretlab.nft
sudo install -d -o "$(id -un)" -m 700 /data/backups/fretlab-v2
sudo install -m 644 deploy/systemd/fretlab-{firewall.service,backup.service,backup.timer,refresh.service,refresh.timer} /etc/systemd/system/
sudo systemctl daemon-reload
sudo systemctl enable fretlab-firewall.service
sudo systemctl restart fretlab-firewall.service
address="$(docker compose port web 80)"
if ! curl -fsS --max-time 10 -o /dev/null "http://127.0.0.1:${address##*:}/api/session"; then
  sudo systemctl disable --now fretlab-firewall.service
  echo 'ERROR: FretLab no responde con el cortafuegos. Se ha retirado.' >&2
  exit 1
fi
sudo systemctl enable --now fretlab-backup.timer fretlab-refresh.timer
echo '==> FretLab protegida'

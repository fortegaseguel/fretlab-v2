#!/usr/bin/env bash
# Publishes on Jarvis what is already on GitHub. Nothing is built on the notebook.
# Usage: ./deploy/deploy-to-jarvis.sh [rama]   (main by default)
set -Eeuo pipefail
branch="${1:-main}"
[[ "$branch" =~ ^[A-Za-z0-9][A-Za-z0-9._/-]*$ ]] || { echo 'ERROR: nombre de rama inválido' >&2; exit 1; }
ssh -o BatchMode=yes -o ConnectTimeout=10 "${FRETLAB_JARVIS_SSH:-jarvis}" "bash -s -- '$branch'" \
  < "$(dirname -- "${BASH_SOURCE[0]}")/update-from-github.sh"

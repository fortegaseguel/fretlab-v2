#!/usr/bin/env bash
# Publishes FretLab V2 on Jarvis: fetch from GitHub, build, test, switch and verify.
# With --same it rebuilds what is already published, with the latest patches of its base images.
# From the notebook use deploy/deploy-to-jarvis.sh. On Jarvis run this file directly.
set -Eeuo pipefail

main() {
  local branch="${1:-main}" target build=(--pull)
  local host="${FRETLAB_DEPLOY_HOSTNAME:-hermes-HP-ProDesk-400-G5-SFF}"
  local repository="${FRETLAB_DEPLOY_REPOSITORY:-https://github.com/fortegaseguel/fretlab-v2.git}"
  local dir="${FRETLAB_DEPLOY_DIR:-/data/Projects/fretlab-v2}"
  export GIT_TERMINAL_PROMPT=0
  die() { echo "ERROR: $*" >&2; exit 1; }

  [[ "$(hostname)" == "$host" ]] || die "este comando se ejecuta en $host. Desde el notebook usa ./deploy/deploy-to-jarvis.sh"
  [[ -d "$dir/.git" ]] || git clone --no-checkout "$repository" "$dir"
  cd "$dir"
  exec 9>.git/fretlab-deploy.lock
  flock -n 9 || die 'ya hay un despliegue en curso'
  [[ "$(git remote get-url origin)" == "$repository" ]] || die 'origin no es el repositorio de FretLab V2'
  # A fresh clone has no files yet, so it has nothing to protect.
  [[ ! -f package.json ]] || [[ -z "$(git status --porcelain --untracked-files=no)" ]] || die 'hay cambios locales; no se sobrescriben'
  local before
  before="$(git rev-parse HEAD)"
  git fetch --prune origin
  target="origin/$branch"
  if [[ "$branch" == --same ]]; then
    target="$before"
    build+=(--no-cache)
  fi
  git checkout --quiet --force --detach "$target"
  FRETLAB_REVISION="$(git rev-parse HEAD)"
  export FRETLAB_REVISION
  [[ -f .env ]] || printf 'FRETLAB_BIND_IP=0.0.0.0\nFRETLAB_PORT=80\n' > .env
  echo "==> $(hostname) · rama $branch · revisión $FRETLAB_REVISION"

  # The published version keeps running while the new one is built and tested.
  FRETLAB_IMAGE=fretlab-v2:candidate BUILDX_NO_DEFAULT_ATTESTATIONS=1 docker compose build "${build[@]}"
  bash deploy/smoke.sh fretlab-v2:candidate "$FRETLAB_REVISION"

  local previous='' discarded='' v1=()
  # fretlab-v2:local is always the last version that passed every check.
  previous="$(docker image inspect --format '{{.Id}}' fretlab-v2:local 2>/dev/null || true)"
  discarded="$(docker image inspect --format '{{.Id}}' fretlab-v2:previous 2>/dev/null || true)"
  # FretLab V1 holds port 80 until the first release of V2.
  local name
  for name in fretlab-fretlab-api-1 fretlab; do
    [[ "$(docker inspect --type container --format '{{.State.Running}}' "$name" 2>/dev/null || true)" != true ]] || v1+=("$name")
  done

  restore() {
    echo 'ERROR: la versión nueva no superó la comprobación. Se restaura la anterior.' >&2
    docker compose logs --tail 40 >&2 || true
    if [[ -n "$previous" ]]; then
      # The previous image returns with the configuration it was published with.
      docker image tag "$previous" fretlab-v2:local
      git checkout --quiet --force --detach "$before"
      docker compose up -d --no-build --force-recreate --wait --wait-timeout 60 ||
        echo 'ERROR: tampoco arrancó la versión anterior. Revisa docker compose logs.' >&2
    else
      docker compose down || true
      docker image rm fretlab-v2:local >/dev/null || true
    fi
    ((${#v1[@]} == 0)) || docker start "${v1[@]}"
    exit 1
  }
  [[ -z "$previous" ]] || docker image tag "$previous" fretlab-v2:previous
  docker image tag fretlab-v2:candidate fretlab-v2:local
  ((${#v1[@]} == 0)) || { echo "==> Se detiene FretLab V1: ${v1[*]}"; docker stop "${v1[@]}" >/dev/null; }
  docker compose up -d --no-build --wait --wait-timeout 60 || restore

  local address
  address="$(docker compose port web 80)"
  curl -fsS --max-time 10 "http://127.0.0.1:${address##*:}/version.json" | grep -qF "\"$FRETLAB_REVISION\"" || restore
  docker image rm fretlab-v2:candidate >/dev/null
  # Only the current image and the previous one are kept.
  [[ -z "$discarded" || "$discarded" == "$previous" ]] || docker image rm "$discarded" >/dev/null 2>&1 || true
  echo "==> FretLab V2 publicado en $address · $FRETLAB_REVISION"
}
main "$@" </dev/null

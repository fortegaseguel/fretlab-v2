#!/bin/sh
# The page, its script and the local samples must be readable, not only the server.
set -eu
base=http://127.0.0.1
script="$(wget -q -O - $base/ | sed -n 's/.*src="\(\/assets\/[^"]*\.js\)".*/\1/p' | head -n 1)"
[ -n "$script" ]
for path in "$script" /version.json /audio/manifest.json; do
  wget -q -O /dev/null "$base$path"
done

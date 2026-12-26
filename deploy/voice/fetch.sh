#!/bin/sh
# Downloads the voices listed in voices.txt from a fixed commit and checks every file.
set -eu
rev=6992629d6fdfcf57cbf19cae34e747a532a390f6
mkdir -p /voices
grep -v '^#' /tmp/voices.txt | while IFS='|' read -r id speaker label path onnx config; do
  for ext in onnx onnx.json; do
    sum=$onnx; [ "$ext" = onnx ] || sum=$config
    curl -fsSL --retry 3 -o "/voices/$id.$ext" "https://huggingface.co/rhasspy/piper-voices/resolve/$rev/$path/$id.$ext"
    echo "$sum  /voices/$id.$ext" | sha256sum -c -
  done
done
cp /tmp/voices.txt /voices/voices.txt

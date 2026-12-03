#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
mkdir -p png
for source in svg/*.svg; do
  name="$(basename "$source" .svg)"
  if [[ "$name" == icone-* ]]; then sizes=(16 32 48 96 192 512 1024); else sizes=(800 1600 3200); fi
  for size in "${sizes[@]}"; do
    inkscape "$source" --export-width="$size" --export-filename="png/$name-${size}px.png"
  done
done

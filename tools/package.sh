#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/../studio"
mkdir -p ../public/{films,kits}
for id in save round home; do
  cp "output/$id/story.mp4" "../public/films/$id.mp4"
  cp "output/$id/poster.png" "../public/films/$id.png"
  cp "output/$id/sheet.png" "../public/films/$id-sheet.png"
  cp "output/$id/story.json" "../public/films/$id.json"
  dir="output/$id/bundle"
  mkdir -p "$dir/music" "$dir/example"
  cp ../NOTICE ../LICENSE README.md package*.json art.mjs render.mjs "$id.mjs" "$dir"
  cp -R kit "$dir/"
  cp "music/$id.mp3" "$dir/music"
  cp "output/$id"/{story.json,poster.png,screening.json,sheet.png} "$dir/example"
  (cd "$dir" && zip -q -r -FS "../../../../public/kits/$id.zip" .)
done

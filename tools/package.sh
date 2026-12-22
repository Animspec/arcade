#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/../studio"
mkdir -p ../public/{films,kits}
node ../tools/browser-kit.mjs
if [ "$#" -eq 0 ]; then set -- save round home bloom relay metro sky midnight; fi
for id in "$@"; do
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
  if [[ "$id" =~ ^(bloom|relay|metro|sky|midnight)$ ]]; then
    mkdir -p "$dir/play/kit"
    player=play
    if [[ "$id" =~ ^(metro|sky|midnight)$ ]]; then player=live; fi
    if [[ "$id" = metro ]]; then
      cp cps.js "$dir"
      cp ../public/games/cps.js "$dir/play"
    elif [[ "$id" = midnight ]]; then
      cp effects.mjs ../public/NOTICE-animspec.txt "$dir"
      cp ../public/games/effects.mjs "$dir/play"
    fi
    cp "../public/games/$id.mjs" ../public/games/art.mjs "../public/games/$player.js" "$dir/play"
    cp ../public/games/kit/*.mjs "$dir/play/kit"
    sed "s/ID_HERE/$id/g" "../tools/$player.html" > "$dir/play/index.html"
  fi
  (cd "$dir" && zip -q -r -FS "../../../../public/kits/$id.zip" .)
done
node ../tools/version-site.mjs

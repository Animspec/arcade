#!/usr/bin/env bash
# Package both studies after rendering and screening the exports.
set -euo pipefail
cd "$(dirname "$0")/../studio/forge"
dest="../../public/films"
npm start
npm run night
node ../kit/check-flash.mjs pip-jump.mp4 >screening.json
for name in light even pair; do
  node ../kit/check-flash.mjs "night/output/$name.mp4" >"night/$name-screen.json"
done
cp night/output/report.json night/
cp pip-jump.mp4 "$dest"
cp night/output/light.mp4 "$dest/pip-light.mp4"
cp night/output/pair.mp4 "$dest/pip-pair.mp4"
for item in jump:1 light:5 pair:2;do
  file="$dest/pip-${item%:*}"
  ffmpeg -v error -y -ss "${item#*:}" -i "$file.mp4" -frames:v 1 "$file.png"
done
zip -q -FS -r ../../public/kits/pip-forge.zip *.txt LICENSE NOTICE README.md *.json *.mjs *.png pip-jump.mp4 frames pip night -x 'night/source/*' 'night/output/*'

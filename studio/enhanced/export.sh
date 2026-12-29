#!/usr/bin/env bash
set -eu
: "${FORGE:?Use an absolute path to Agent Sprite Forge}"
v="$FORGE/skills/video2dsprite/scripts"
node cast.mjs "$@"
while read -r id anchor; do
 case "$id" in pip-*) kind=code;; *) kind=host_image;; esac
 python3 "$v/engine_export.py" package --name "$id" --clean-dir "source/$id" --selection "source/$id.json" --source-anchor "$anchor" --art-source "$kind" --key none --formats png --pixel-art --output-dir "assets/$id"
 python3 "$v/validate_animation.py" "assets/$id"
done < source/list

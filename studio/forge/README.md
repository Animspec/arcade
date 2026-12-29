# Pip jumps from Agent Sprite Forge into AnimSpec

[Watch the studies](https://animspec.github.io/arcade/#forge) · [Try the 12-second harbor scene](#pip-and-the-last-light)


Run the starter to make pip-jump.mp4. It contains two 2-second loops at 24 fps. The character art comes from Skybound Courier. Forge packaged the poses and AnimSpec composited the animation. This is an independent experiment.

## Run locally

Use Node.js 22+, npm and FFmpeg with libx264 on Linux or macOS. In this folder, run

```sh
npm ci
npm start
```

The script writes scene.json and pip-jump.mp4. It checks all 96 raw frames before video compression. The reference uses Forge’s own clock and the 16 original transparent PNGs in frames/. AnimSpec uses the exported atlas and a separate sky layer. The script checks that the second loop matches the first. The included screening.json records an automated flash check of the original preview only.

## How the handoff works

The reusable function in bridge.mjs reads a trusted local animation.json and PNG atlas. It checks the atlas digest and maps the cell grid, uniform frame time, loop flag and encoded anchor to an AnimSpec image layer. The default example puts the feet at pixel (480, 468). Actor frames occupy 256 × 384 pixels. The anchor sits 16 pixels above the cell bottom. The base art was scaled 4× using nearest-neighbor sampling before packaging.

This study handles a single unpadded atlas of fixed-rate pixel art, integer rates up to 60 fps and simple cycle or one-shot playback. Only cycle playback was tested here. It rejects variable timings, events, pingpong and multiple pages. Always validate Forge packages separately. For variable durations use the Forge timeline to sample the source at output times, then build a new sheet or drive frameStart from the host. Averaging frame durations loses the timing of individual poses.

## Recreate the Forge package (optional)

The verified input is included in pip/. To reproduce it with the original tools, use Agent Sprite Forge at b04eff2879d7197150dc0cc62ced638d3f0ddeb8 with its Python dependencies, ffmpeg and ffprobe. Set S to the absolute path of its skills/video2dsprite/scripts directory and run from this example directory.

```sh
python3 "$S/engine_export.py" package --clean-dir frames --output-dir new-pip --name pip --fps 8 --art-source code --pixel-art --loop --source-anchor 128,368 --formats png,webm --crf-webm 8
python3 "$S/engine_export.py" verify --package new-pip
python3 "$S/validate_animation.py" new-pip --require-verify
```

The package passed both commands. No human approval was recorded in the Forge manifest. The PNG atlas is the AnimSpec input. The WebM is a separate Forge transport.

See NOTICE for source and licensing.

## Pip and the Last Light

After npm ci, run `npm run night`. The host renders three silent MP4s in night/output. The main film is light.mp4. The control, even.mp4, uses the same world, cues, art, camera, bird and trajectory with evenly spaced Pip poses. The close-ups in pair.mp4 remove the scenery and track Pip’s anchor. The left view uses even spacing and the right view uses the Forge timeline. Both use AnimSpec 1.1.1.

- The courier package contains 55 pose entries with individual hold times and six events. The wing package has six frames on a separate 450 ms loop.
- night/render.mjs reads the embedded Forge runtime, samples each manifest at the output clock and assigns a cell through AnimSpec's image layer. Both actors use their encoded anchors. Each of the 288 scene frames gets a validated spec. The host writes one example spec at five seconds with its generated backgrounds. The script supplies the full time sequence.
- night/harbor.mjs draws the moving set and transparent effects. The star changes hands, Pip jumps the pier and the beacon lights up at times taken from the courier manifest. Motion paths and staging are authored here. The first experiment proves the handoff. The second compares schedules. A hand-authored timeline in AnimSpec could reproduce these poses too.
- Change the light colors or beam speed in harbor.mjs and render again. The tests compare 42 out-of-order samples per cut with their first render. See output/report.json for the number of raw frames that differ between cuts. Screen edits separately before publishing. The included screening reports cover the original renders, and do not certify accessibility.

### Rebuild the optional Forge inputs

The included PNG atlases need only Node for playback with the bundled host. To edit the poses and generate new atlases, use the Forge checkout and S variable above. Run from this project root and use a fresh output directory for each package.

```sh
cd night
node poses.mjs
for id in courier wing; do
  ay=76
  if test "$id" = wing; then ay=68; fi
  python3 "$S/engine_export.py" package --name "$id" --clean-dir "source/$id" --selection "source/$id.json" --source-anchor "36,$ay" --art-source code --key none --formats png --pixel-art --output-dir "new-$id"
  python3 "$S/validate_animation.py" "new-$id"
done
```

The drawings have native alpha and no chroma key. The timing study uses PNG only. Its manifests passed validation and retain Forge’s visual-review flag. To use updated packages, point the two readActor calls at the new directories. Keep each manifest and its atlas together.

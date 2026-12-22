# Make your own arcade cut

Use Node.js 22 or later, npm and FFmpeg with ffprobe, libx264 and AAC on macOS or Linux. Run in the extracted folder that contains package.json.

```sh
npm ci
npm start
```

In a single-cabinet ZIP, the script finds your scene automatically. In the full repository run from studio and select a scene with `npm start -- save`, `npm start -- round` or `npm start -- home`.

Open output/<scene>/story.mp4. The same folder contains a poster, sheet.png, story.json, sound effects and a flash screening report. Keep the spec and its matching sheet together. Rerunning overwrites the current export. Copy it first to compare versions.

## Try a change

Open your scene module. The function frame(t) receives time in seconds and draws a 240 × 160 Stage. Keep dialogue in the kit font’s supported alphabet of capital letters, digits and simple punctuation.

- save.mjs — change Math.min(t, 9) to Math.min(t, 6). The stars freeze earlier.
- round.mjs — swap 8 + side for 9 - side. Watch who lowers a glove first.
- home.mjs — change the response at t > 12 to t > 10. The terminal gets a faster answer.

The scene draws 216 pictures, arranged left to right across 18 columns and 12 rows. The AnimSpec image layer reads them at 12 drawings per second. The host renders 432 frames at 24 fps and checks samples twice against the original drawing. An amplitude of 0.5 keeps the default image drive at its neutral scale. FFmpeg enlarges each pixel fourfold and mixes the scored soundtrack. Only a passing flash screen promotes draft.mp4 to story.mp4. Screening is not certification. Review your remix before sharing it.

See NOTICE for music attribution. Keep the correct credit when you share. The matching music excerpt is included so no paid service or API key is required.

## Run an interactive cabinet

Rune Bloom, Neon Relay, Metro Justice, Skybound Courier and After Midnight include playable browser examples. In any of those extracted ZIPs, run `python3 -m http.server 3000 --directory play` from the project root and open http://localhost:3000/. The browser version uses a portable subset of the same Pixel Sprite Stage kit as the film. The example starts with sound off.

In the full repository run `npm start -- bloom` or `npm start -- relay` inside studio. In the film, frame(t) supplies the moves. In the browser, play.js or live.js handles input. Edit the root scene module to change the film, then copy that module into play to give the browser the same changes.

- Rune Bloom — try a lighter even-turn hit in threat(). Guard blocks a blow and charges Spark. One herb can restore up to eight HP before a hit.
- Neon Relay — change the seven lanes in route. Choose -1, 0 or 1. A power cell reaches the car every two seconds. Keep the hit sound cues in render.mjs in sync with the film's route.

- Metro Justice (metro) — walk with A and D, use Space to strike and Shift to guard. Experiment with the 15-tick attack warning. cps.js applies the palette after the sprites are drawn.
- Skybound Courier (sky) — move with the arrows and jump with Space. Change the gravity in step() and test whether Pip can still reach every roof.
- After Midnight (midnight) — use keys 1–3 to change effects and Space to pause. Add your own six hex colors in colors. The Node version reads three drawing methods from AnimSpec. The browser copy of effects.mjs wraps them for the DOM. Keep these two adapter files separate. The film plays each effect for six seconds.

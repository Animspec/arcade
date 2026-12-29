import { timeline, paint, digest } from "./engine.mjs";
import { films } from "./src/state.mjs";
import { sfx, wav, RATE } from "./kit/chip.mjs";
import { checkFlash } from "./kit/check-flash.mjs";
import {
  writeFileSync as write,
  mkdirSync,
  readFileSync,
  copyFileSync,
} from "node:fs";
import { execFileSync } from "node:child_process";
import assert from "node:assert/strict";
const dest = "../../public/enhanced/";
mkdirSync(dest, { recursive: true });
mkdirSync("output", { recursive: true });
for (const [id, film] of Object.entries(films)) {
  if (process.argv[2] && process.argv[2] !== id) continue;
  const states = timeline(id),
    audio = new Float32Array(18 * RATE),
    parts = [];
  function frame(i) {
    const ctx = paint(states[i], i);
    if (i === { round: 36, metro: 80, sky: 89, bloom: 52 }[id])
      write(dest + id + ".png", ctx.canvas.toBuffer("image/png"));
    return Buffer.from(ctx.getImageData(0, 0, 384, 216).data);
  }
  for (let i = 0; i < 432; i++) parts.push(frame(i));
  for (let i = 431; i >= 0; i -= 13) assert(frame(i).equals(parts[i]));
  const events = states.at(-1).events;
  for (const { name, n } of events) {
    const offset = (RATE * n) / 30;
    sfx(name, { seed: n }).forEach((v, i) => {
      if (i + offset < audio.length) audio[i + offset] += v;
    });
  }
  write("output/" + id + ".wav", wav(audio));
  const path = "output/" + id + ".mp4";
  const credit =
    film.song +
    " by Kevin MacLeod (incompetech.com) https://incompetech.com/music/royalty-free/index.html?isrc=" +
    film.code +
    " CC BY 4.0 https://creativecommons.org/licenses/by/4.0/ Arcade excerpt edited, normalized, faded and mixed with effects.";
  execFileSync(
    "ffmpeg",
    [
      "-hide_banner",
      "-loglevel",
      "error",
      "-y",
      "-f",
      "rawvideo",
      "-pix_fmt",
      "rgba",
      "-s",
      "384x216",
      "-r",
      "24",
      "-i",
      "pipe:0",
      "-i",
      "../music/" + id + ".mp3",
      "-i",
      "output/" + id + ".wav",
      "-filter_complex",
      "[1:a]loudnorm=I=-18:TP=-2:LRA=9,aresample=48000[m];[2:a]volume=0.55[e];[m][e]amix=inputs=2:normalize=0,afade=t=in:d=0.22,afade=t=out:st=16.65:d=1.35,alimiter=limit=0.83:level=false:latency=1[mix]",
      "-map",
      "0:v",
      "-map",
      "[mix]",
      "-vf",
      "scale=1536:864:flags=neighbor",
      "-c:v",
      "libx264",
      "-threads",
      "3",
      "-preset",
      "veryfast",
      "-crf",
      "15",
      "-pix_fmt",
      "yuv420p",
      "-c:a",
      "aac",
      "-b:a",
      "192k",
      "-ar",
      "48000",
      "-t",
      "18",
      "-movflags",
      "+faststart",
      "-metadata",
      "title=" + film.name + " • Enhanced Edition",
      "-metadata",
      "comment=" + credit,
      path,
    ],
    { input: Buffer.concat(parts), timeout: 120000 },
  );
  const screen = await checkFlash(path);
  const info = {
    id,
    frames: 432,
    repeatChecks: 34,
    events,
    hash: digest(readFileSync(path)),
    screen,
  };
  console.log(id, "checked", info.hash, screen.pass, screen.hits.slice(0, 3));
  write("output/" + id + ".json", JSON.stringify(info, null, 2));
  assert(screen.pass && screen.frames === 432);
  copyFileSync(path, dest + id + ".mp4");
}

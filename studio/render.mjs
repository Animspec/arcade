import { createCanvas, loadImage, ImageData } from "@napi-rs/canvas";
import { drawSpec, validateAnimSpec } from "animspec";
import {
  writeFileSync as write,
  mkdirSync,
  readFileSync,
  renameSync,
  unlinkSync,
  existsSync,
} from "node:fs";
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import { checkFlash } from "./kit/check-flash.mjs";
import { sfx, RATE, wav } from "./kit/chip.mjs";
import { W as width, H as height } from "./art.mjs";

const projects = {
  sky: [
    "Inspired",
    "USUAN1600022",
    28,
    [
      [2, "turn"],
      [3.1, "coin"],
      [7.1, "coin"],
      [10.9, "coin"],
      [13.8, "match"],
    ],
  ],
  metro: [
    "Digital Lemonade",
    "USUAN1700010",
    20,
    [
      [1.5, "whoosh"],
      [3, "select"],
      [5, "coin"],
      [8, "select"],
      [12, "select"],
      [14, "match"],
    ],
  ],
  midnight: [
    "Fluidscape",
    "USUAN1100393",
    96,
    [
      [0.3, "blip"],
      [6, "turn"],
      [12, "whoosh"],
    ],
  ],
  bloom: [
    "Dream Culture",
    "USUAN1300046",
    30,
    [
      [2, "turn"],
      [5, "select"],
      [8, "turn"],
      [11, "select"],
      [14, "sparkle"],
    ],
  ],
  relay: [
    "Digital Lemonade",
    "USUAN1700010",
    20,
    [
      [2, "coin"],
      [4, "coin"],
      [8, "coin"],
      [10, "coin"],
      [12, "coin"],
      [14, "coin"],
      [16, "match"],
    ],
  ],
  save: [
    "Dream Culture",
    "USUAN1300046",
    35,
    [
      [4, "blip"],
      [9, "turn"],
      [11, "blip"],
      [16, "select"],
      [17, "sparkle"],
    ],
  ],
  round: [
    "Digital Lemonade",
    "USUAN1700010",
    19,
    [
      [1, "hit"],
      [3, "hit"],
      [5, "hit"],
      [6, "blip"],
      [10, "blip"],
      [14, "match"],
    ],
  ],
  home: [
    "Fluidscape",
    "USUAN1100393",
    92,
    [
      [2, "step"],
      [4, "step"],
      [6, "land"],
      [8, "blip"],
      [9, "select"],
      [12, "match"],
    ],
  ],
};
const id =
  process.argv[2] || Object.keys(projects).find((k) => existsSync(k + ".mjs"));
if (!Object.hasOwn(projects, id)) throw Error("Choose a valid scene ID");
const [music, isrc, poster, cues] = projects[id];
const { frame } = await import("./" + id + ".mjs");
const hash = (b) => createHash("sha256").update(b).digest("hex");
const dir = "output/" + id + "/";
mkdirSync(dir, { recursive: true });
const credit =
  music +
  " by Kevin MacLeod (incompetech.com), https://incompetech.com/music/royalty-free/index.html?isrc=" +
  isrc +
  " | CC BY 4.0 https://creativecommons.org/licenses/by/4.0/ | excerpt, fades and effects";
const seconds = 18,
  fps = 12,
  cols = 18,
  rows = 12;
const sheet = createCanvas(cols * width, rows * height);
const paint = sheet.getContext("2d");
for (let i = 0; i < seconds * fps; i++) {
  const art = frame(i / fps);
  paint.putImageData(
    new ImageData(art.d, width, height),
    (i % cols) * width,
    Math.floor(i / cols) * height,
  );
}
const png = sheet.toBuffer("image/png");
write(dir + "sheet.png", png);
const input = {
  background: "black",
  pixelMode: true,
  assets: {
    reel: { width: sheet.width, height: sheet.height, sha256: hash(png) },
  },
  layers: [
    {
      type: "image",
      asset: "reel",
      sheetCols: cols,
      sheetRows: rows,
      frames: seconds * fps,
      fps,
      loop: "once",
      smoothing: "nearest",
    },
  ],
};
const result = validateAnimSpec(input);
if (!result.valid || result.errors.length || result.dropped.length)
  throw Error(JSON.stringify(result));
write(dir + "story.json", JSON.stringify(input, null, 2));
const assets = { reel: await loadImage(png) },
  canvas = createCanvas(width, height),
  ctx = canvas.getContext("2d");
function draw(index) {
  const t = index / 24,
    values = Float64Array.of(0);
  drawSpec(
    ctx,
    { width, height },
    { index, t, values, spectrum: values, energy: 0, amplitude: 0.5 },
    result.spec,
    {
      seed: 83,
      creative: true,
      reducedFlicker: true,
      assets,
      onLayerError: (_, e) => {
        throw e;
      },
    },
  );
  return Buffer.from(ctx.getImageData(0, 0, width, height).data);
}
const bytes = [];
for (let i = 0; i < seconds * 24; i++) {
  const b = draw(i);
  if (i === poster * 2) write(dir + "poster.png", canvas.toBuffer("image/png"));
  if (
    i % 48 === 0 &&
    (!b.equals(draw(i)) || !b.equals(Buffer.from(frame(i / 24).d)))
  )
    throw Error("Sheet playback mismatch at " + i);
  bytes.push(b);
}
const effects = new Float32Array(RATE * seconds);
for (const [at, name] of cues)
  sfx(name).forEach((v, i) => {
    if (at * RATE + i < effects.length) effects[at * RATE + i] += v;
  });
write(dir + "fx.wav", wav(effects));
const out = dir + "draft.mp4";
const mix =
  "[1:a]loudnorm=I=-19:TP=-2:LRA=9,aresample=48000[m];[2:a]volume=0.45[e];[m][e]amix=inputs=2:normalize=0,afade=t=in:d=0.45,afade=t=out:st=16.6:d=1.4,alimiter=limit=0.91";
write(dir + "frames.rgba", Buffer.concat(bytes));
execFileSync(
  "ffmpeg",
  [
    "-y",
    "-v",
    "error",
    "-f",
    "rawvideo",
    "-pix_fmt",
    "rgba",
    "-s",
    width + "x" + height,
    "-r",
    "24",
    "-i",
    dir + "frames.rgba",
    "-i",
    "music/" + id + ".mp3",
    "-i",
    dir + "fx.wav",
    "-filter_complex",
    mix,
    "-vf",
    "scale=960:640:flags=neighbor",
    "-c:v",
    "libx264",
    "-crf",
    "16",
    "-pix_fmt",
    "yuv420p",
    "-c:a",
    "aac",
    "-ar",
    "48000",
    "-t",
    String(seconds),
    "-metadata",
    "comment=" + credit,
    "-movflags",
    "+faststart",
    out,
  ],
  { timeout: 90000 },
);
unlinkSync(dir + "frames.rgba");
const report = await checkFlash(out);
if (!report.pass) throw Error(JSON.stringify(report));
write(dir + "screening.json", JSON.stringify(report, null, 2));
renameSync(out, dir + "story.mp4");
console.log(
  id,
  report.frames,
  "frames passed screening. Sheet SHA-256",
  hash(png),
);

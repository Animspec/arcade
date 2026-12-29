import { readFileSync, writeFileSync } from "node:fs";
import { spawn } from "node:child_process";
import { once } from "node:events";
import { pipeline } from "node:stream/promises";
import { drawSpec, validateAnimSpec } from "animspec";
import { createCanvas, loadImage } from "@napi-rs/canvas";
import { importForge, hash } from "./bridge.mjs";
import assert from "node:assert/strict";
import { frameAt, normalizeAnimation } from "./forge-runtime.mjs";

const width = 960,
  height = 576,
  settings = { width, height, footX: 480, footY: 468 };
const { layer, asset, image } = await importForge("pip", settings);
const png = readFileSync("sky.png"),
  sky = await loadImage(png);
const spec = {
  background: "black",
  pixelMode: true,
  assets: {
    sky: { width: sky.width, height: sky.height, sha256: hash(png) },
    actor: asset,
  },
  layers: [
    {
      type: "image",
      asset: "sky",
      fit: "stretch",
      smoothing: "nearest",
      drive: "none",
    },
    layer,
  ],
};
const parsed = validateAnimSpec(spec);
assert.ok(
  parsed.valid && !parsed.errors.length && !parsed.dropped.length,
  JSON.stringify(parsed.errors),
);
writeFileSync("scene.json", JSON.stringify(spec, null, 2) + "\n");
const ctx = createCanvas(width, height).getContext("2d");
const reference = createCanvas(width, height).getContext("2d");
reference.imageSmoothingEnabled = false;
const forge = normalizeAnimation(
  JSON.parse(readFileSync("pip/animation.json", "utf8")),
);
const frames = await Promise.all(
  Array.from({ length: 16 }, (_, i) =>
    loadImage("frames/clean_" + String(i).padStart(3, "0") + ".png"),
  ),
);
const values = Float64Array.of(0);
const read = (c) => Buffer.from(c.getImageData(0, 0, width, height).data);
const digests = [];
const ffmpeg = spawn(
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
    "960x576",
    "-r",
    "24",
    "-i",
    "pipe:0",
    "-c:v",
    "libx264",
    "-pix_fmt",
    "yuv420p",
    "-crf",
    "15",
    "-movflags",
    "+faststart",
    "pip-jump.mp4",
  ],
  { stdio: ["pipe", "ignore", "inherit"] },
);
const exited = once(ffmpeg, "close");
await pipeline(render(), ffmpeg.stdin);
assert.equal((await exited)[0], 0);
function* render() {
  for (let index = 0; index < 96; index++) {
    const t = index / 24;
    drawSpec(
      ctx,
      { width, height },
      { index, t, values, spectrum: values, energy: 0, amplitude: 0.5 },
      parsed.spec,
      {
        seed: 83,
        creative: true,
        reducedFlicker: true,
        assets: { sky, actor: image },
        onLayerError: (_, e) => {
          throw e;
        },
      },
    );
    const data = read(ctx);
    // Independent oracle: Forge clock + original source PNGs at the known registration point.
    const pose = frameAt(forge, t * 1000).frame;
    reference.drawImage(sky, 0, 0, width, height);
    reference.drawImage(frames[pose], 352, 100);
    assert.ok(
      data.equals(read(reference)),
      "Frame mismatch at " + index + " expected pose " + pose,
    );
    digests.push(hash(data));
    if (index >= 48) assert.equal(digests[index], digests[index - 48]);
    yield data;
  }
  console.log(
    "PASS: 96/96 raw AnimSpec frames match Forge timing and source pixels. Both loops agree.",
  );
}

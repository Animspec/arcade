import { Stage, gradient, star } from "./art.mjs";
import { createCanvas, loadImage } from "@napi-rs/canvas";
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { spawn } from "node:child_process";
import { pipeline } from "node:stream/promises";
import { once } from "node:events";
import assert from "node:assert/strict";
import { drawSpec, validateAnimSpec } from "animspec";
import {
  normalizeAnimation,
  frameAt,
  eventsCrossed,
} from "../forge-runtime.mjs";
import { hash } from "../bridge.mjs";
import { W, H, paint, positions, canvas } from "./harbor.mjs";
const layer = (asset) => ({
  type: "image",
  asset,
  drive: "none",
  smoothing: "nearest",
  fit: "none",
});
async function readActor(id) {
  const m = JSON.parse(readFileSync(id + "/animation.json", "utf8")),
    clip = normalizeAnimation(m);
  const {
    pages,
    cellSize: [w, h],
  } = m.fallback;
  assert.equal(pages.length, 1);
  const [page] = pages;
  assert.ok(/^[\w-]+\.png$/.test(page.file));
  const png = readFileSync(id + "/" + page.file),
    image = await loadImage(png);
  assert.equal(hash(png), page.sha256);
  assert.equal(page.columns * w, image.width);
  assert.equal(Math.ceil(m.frameCount / page.columns) * h, image.height);
  return {
    image,
    clip,
    asset: { width: image.width, height: image.height, sha256: page.sha256 },
    pose(t, u, v, even) {
      const frame = frameAt(clip, t * 1000).frame;
      const [ax, ay] = m.encodedAnchor;
      // Position the cell center from the registration point, even on a held drawing.
      const x = (u - ax + w / 2) / W,
        y = (v - ay + h / 2) / H;
      if (x > 1 || x < 0 || y > 1 || y < 0) return [];
      return [
        {
          ...layer(id),
          fps: even ? (m.frameCount * 1000) / clip.totalMs : 0,
          loop: m.loop ? "repeat" : "once",
          frames: m.frameCount,
          sheetCols: page.columns,
          sheetRows: image.height / h,
          frameStart: even ? 0 : frame,
          x,
          y,
        },
      ];
    },
  };
}
const pip = await readActor("courier"),
  bird = await readActor("wing");
const cues = Object.fromEntries(
  eventsCrossed(pip.clip, 0, pip.clip.totalMs).map((e) => [
    e.name.split(":")[1],
    e.timeMs / 1000,
  ]),
);
assert.deepEqual(Object.keys(cues), [
  "release",
  "catch",
  "launch",
  "land",
  "deliver",
  "ignite",
]);
const seconds = pip.clip.totalMs / 1000,
  rate = 24,
  count = seconds * rate;
const ctx = canvas().getContext("2d"),
  sky = canvas(),
  effects = canvas();
const values = Float64Array.of(0);
const pixels = (c) => Buffer.from(c.getImageData(0, 0, W, H).data);
const outputs = { sky, wing: bird.image, courier: pip.image, effects };
const records = {
  sky: { width: W, height: H },
  effects: { width: W, height: H },
  courier: pip.asset,
  wing: bird.asset,
};
function shot(i, even = false) {
  const t = i / rate,
    p = positions(t, cues);
  paint(sky, effects, t, cues, p);
  const assets = { ...records };
  for (const k of ["sky", "effects"])
    assets[k] = {
      ...records[k],
      sha256: hash(outputs[k].toBuffer("image/png")),
    };
  const layers = [
    layer("sky"),
    ...bird.pose(t, p.bx, p.by, false),
    ...pip.pose(t, p.x, p.y, even),
    layer("effects"),
  ];
  const spec = { pixelMode: true, background: "black", assets, layers };
  const valid = validateAnimSpec(spec);
  assert.ok(
    valid.valid && !valid.errors.length && !valid.dropped.length,
    JSON.stringify(valid.errors),
  );
  drawSpec(
    ctx,
    { width: W, height: H },
    { index: i, t, values, spectrum: values, energy: 0, amplitude: 0.5 },
    valid.spec,
    {
      assets: outputs,
      seed: 37,
      creative: true,
      reducedFlicker: true,
      onLayerError: (_, e) => {
        throw e;
      },
    },
  );
  if (!even && i === 120) {
    writeFileSync("output/jump.json", JSON.stringify(spec, null, 2) + "\n");
    for (const name of ["sky", "effects"])
      writeFileSync(
        "output/" + name + ".png",
        outputs[name].toBuffer("image/png"),
      );
  }
  return pixels(ctx);
}
mkdirSync("output", { recursive: true });
if (process.argv[2] === "stills") {
  for (const i of [0, 34, 48, 78, 99, 120, 165, 192, 214, 246, 272]) {
    shot(i);
    let large = createCanvas(W * 2, H * 2),
      g = large.getContext("2d");
    g.imageSmoothingEnabled = false;
    g.drawImage(ctx.canvas, 0, 0, W * 2, H * 2);
    writeFileSync("output/" + i + ".png", large.toBuffer("image/png"));
  }
} else {
  const pixelsByMode = [];
  // Isolate the timing change. Both views share the same anchor, stage and prop.
  function compare(i) {
    const t = i / rate;
    const poses = [
      ...pip.pose(t, 72, 82, true),
      ...pip.pose(t, 216, 82, false),
    ];
    const spec = {
      background: "black",
      pixelMode: true,
      assets: { courier: pip.asset },
      layers: poses,
    };
    const valid = validateAnimSpec(spec);
    assert.ok(valid.valid && !valid.errors.length && !valid.dropped.length);
    drawSpec(
      ctx,
      { width: W, height: H },
      { index: i, t, values, spectrum: values, energy: 0, amplitude: 0.5 },
      valid.spec,
      {
        assets: outputs,
        seed: 37,
        creative: true,
        reducedFlicker: true,
        onLayerError: (_, e) => {
          throw e;
        },
      },
    );
    const s = new Stage(288, 100);
    gradient(s, "#181335", "#2f285b");
    const pos = positions(t, cues);
    for (const [offset, color, label] of [
      [0, "#ffbb85", "EVEN SPACING"],
      [144, "#6dfaea", "FORGE TIMING"],
    ]) {
      for (let j = 0; j < 144; j += 12)
        s.rect(offset + j, 0, 1, 100, "#302552");
      for (let j = 10; j < 100; j += 12) s.rect(offset, j, 144, 1, "#302552");
      s.rect(offset, 82, 144, 1, color);
      s.text(label, offset + 37, 6, color);
      s.rect(offset, 0, 2, 100, "#0d0922");
    }
    // Use the rendered actor, keeping black (the clear color) transparent.
    const d = ctx.getImageData(0, 0, 288, 100).data;
    for (let j = 0; j < d.length; j += 4)
      if (d[j] || d[j + 1] || d[j + 2]) s.d.set(d.subarray(j, j + 4), j);
    for (const offset of [0, 144]) {
      const dx = pos.sx - pos.x,
        dy = pos.sy - pos.y;
      if (Math.abs(dx) < 60 && dy > -59) {
        const u = offset + 72 + dx,
          v = 82 + dy;
        s.ellipse(u, v, 6, 6, "#ff9736");
        star(s, u, v, "#ffe455", 10);
        star(s, u, v, "#fffacf", 5);
      }
    }
    return Buffer.from(s.d);
  }
  if (process.argv[2] !== "compare") {
    for (const even of [false, true]) {
      const dest = even ? "even" : "light";
      const digests = [];
      const proc = spawn(
        "ffmpeg",
        [
          "-y",
          "-loglevel",
          "error",
          "-f",
          "rawvideo",
          "-pix_fmt",
          "rgba",
          "-s",
          W + "x" + H,
          "-r",
          String(rate),
          "-i",
          "pipe:0",
          "-vf",
          "scale=iw*3:ih*3:flags=neighbor",
          "-c:v",
          "libx264",
          "-pix_fmt",
          "yuv420p",
          "-crf",
          "15",
          "-movflags",
          "+faststart",
          "output/" + dest + ".mp4",
        ],
        { stdio: ["pipe", "ignore", "inherit"] },
      );
      const exited = once(proc, "close");
      await pipeline(
        (function* () {
          for (let i = 0; i < count; i++) {
            const bytes = shot(i, even);
            digests.push(hash(bytes));
            yield bytes;
          }
        })(),
        proc.stdin,
      );
      assert.equal((await exited)[0], 0);
      for (let i = count - 1; i >= 0; i -= 7)
        assert.equal(digests[i], hash(shot(i, even)));
      pixelsByMode.push(digests);
      console.log(dest, count, "frames");
    }
  }
  const pair = spawn(
    "ffmpeg",
    [
      "-y",
      "-loglevel",
      "error",
      "-f",
      "rawvideo",
      "-pix_fmt",
      "rgba",
      "-s",
      "288x100",
      "-r",
      String(rate),
      "-i",
      "pipe:0",
      "-vf",
      "scale=iw*4:ih*4:flags=neighbor",
      "-c:v",
      "libx264",
      "-pix_fmt",
      "yuv420p",
      "-crf",
      "14",
      "-movflags",
      "+faststart",
      "output/pair.mp4",
    ],
    { stdio: ["pipe", "ignore", "inherit"] },
  );
  const complete = once(pair, "close");
  await pipeline(
    (function* () {
      for (let i = 0; i < count; i++) yield compare(i);
    })(),
    pair.stdin,
  );
  assert.equal((await complete)[0], 0);
  if (!pixelsByMode.length) process.exit(0);
  const changed = pixelsByMode[0].filter(
    (h, i) => h !== pixelsByMode[1][i],
  ).length;
  const report = {
    seconds,
    rate,
    count,
    cues,
    changed,
    repeatSamplesPerCut: Math.ceil(count / 7),
  };
  console.log(report);
  writeFileSync("output/report.json", JSON.stringify(report, null, 2) + "\n");
}

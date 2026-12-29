// Minimal adapter for trusted, Forge-verified, fixed-rate pixel-art clips.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { createHash } from "node:crypto";
import { loadImage } from "@napi-rs/canvas";

const check = (ok, why) => {
  if (!ok) throw new Error(why);
};
export const hash = (bytes) => createHash("sha256").update(bytes).digest("hex");
export async function importForge(dir, { width, height, footX, footY }) {
  const m = JSON.parse(readFileSync(join(dir, "animation.json"), "utf8"));
  check(
    m.schemaVersion === "3.0" && m.pixelArt && m.sampling === "nearest",
    "Expected a Forge 3.0 nearest-neighbor pixel clip",
  );
  const { frameCount: n, fallback: f, durationsMs: ms } = m;
  check(
    f?.type === "png-atlas" && f.pages.length === 1,
    "Only one PNG atlas is supported",
  );
  const [p] = f.pages,
    [w, h] = f.cellSize;
  const cols = p.columns,
    rows = Math.ceil(n / cols);
  check(
    [cols, rows].every((k) => Number.isInteger(k) && k >= 1 && k <= 64) &&
      p.firstFrame === 0 &&
      p.frameCount === n,
    "Unsupported atlas layout",
  );
  check(
    m.contentSize[0] === w && m.contentSize[1] === h,
    "Padded cells need explicit cropping",
  );
  check(
    ms?.length === n &&
      ms.every((t) => Number.isInteger(t) && t === ms[0] && t > 0),
    "Variable durations require a separate timing adapter",
  );
  const fps = 1000 / ms[0];
  check(
    fps <= 60 && Number.isInteger(fps),
    "Example supports whole frame rates up to 60",
  );
  check(
    m.loopPolicy === (m.loop ? "cycle" : "oneshot") && !m.events?.length,
    "This example excludes pingpong and events",
  );
  check(/^[a-zA-Z0-9_-]+\.png$/.test(p.file), "Expected a local PNG basename");
  const bytes = readFileSync(join(dir, p.file));
  check(hash(bytes) === p.sha256, "Atlas digest mismatch");
  const image = await loadImage(bytes);
  check(
    image.width === cols * w && image.height === rows * h,
    "Atlas dimensions mismatch",
  );
  const [ax, ay] = m.encodedAnchor;
  const x = (footX - ax) / width,
    y = (footY - ay) / height;
  check(
    [x, y].every((k) => k >= 0 && k <= 1),
    "Sprite origin outside this example canvas",
  );
  return {
    image,
    asset: { width: image.width, height: image.height, sha256: p.sha256 },
    layer: {
      type: "image",
      asset: "actor",
      x,
      y,
      anchor: "top-left",
      fit: "none",
      drive: "none",
      smoothing: "nearest",
      sheetCols: cols,
      sheetRows: rows,
      frames: n,
      fps,
      loop: m.loop ? "repeat" : "once",
    },
  };
}

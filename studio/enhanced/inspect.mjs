import { timeline, paint } from "./engine.mjs";
import { createCanvas } from "@napi-rs/canvas";
import { writeFileSync, mkdirSync } from "node:fs";
mkdirSync("output", { recursive: true });
const c = createCanvas(768, 648).getContext("2d");
for (const [i, [id, t]] of [
  ["round", 1.5],
  ["round", 3.625],
  ["round", 5.75],
  ["round", 14],
  ["metro", 3.8],
  ["sky", 10],
].entries()) {
  const j = Math.round(t * 24);
  c.drawImage(
    paint(timeline(id)[j], j).canvas,
    (i % 2) * 384,
    Math.floor(i / 2) * 216,
  );
}
writeFileSync("output/match.png", c.canvas.toBuffer("image/png"));

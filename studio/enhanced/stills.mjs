import { timeline, paint } from "./engine.mjs";
import { createCanvas } from "@napi-rs/canvas";
import { writeFileSync, mkdirSync } from "node:fs";
mkdirSync("output", { recursive: true });
const c = createCanvas(1152, 864).getContext("2d");
let y = 0;
for (let [id, times] of Object.entries({
  round: [0.8, 1.54, 14.3],
  sky: [2.6, 6, 14],
  metro: [1.7, 5.2, 14],
  bloom: [2, 6.3, 15],
})) {
  let states = timeline(id);
  console.log(id, states.at(-1).finish);
  times.forEach((t, i) => {
    let j = Math.round(t * 24);
    c.drawImage(paint(states[j], j).canvas, i * 384, y);
  });
  y += 216;
}
writeFileSync("output/check.png", c.canvas.toBuffer("image/png"));

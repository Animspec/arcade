// Regenerate the sprite source and Forge v2 selections in an empty folder.
import { Stage, star } from "./art.mjs";
import { createCanvas, ImageData } from "@napi-rs/canvas";
import { writeFileSync, mkdirSync } from "node:fs";
import { hash } from "../bridge.mjs";
const ink = "#100e30",
  navy = "#2b2456",
  steel = "#36558e",
  aqua = "#22b9c4",
  mint = "#81fff0",
  white = "#fffee1",
  gold = "#ffb43e",
  red = "#f54a4c",
  wine = "#9d2750";
function pip({
  step = -1,
  lift = 0,
  blink = false,
  look = 0,
  reach = false,
  joy = false,
  tail = 0,
}) {
  const s = new Stage(72, 80),
    x = 36,
    y = 76;
  const running = step >= 0;
  const cycle = (step * Math.PI) / 4;
  const bob = running ? Math.round(-3 * Math.abs(Math.cos(cycle))) : lift;
  let top = y - 49 + bob;
  // Telescopic knees and separate toe caps. The far leg is in shadow.
  for (const d of [-1, 1]) {
    const dx = running ? Math.round(13 * d * Math.cos(cycle)) : 7 * d;
    const heel = running
      ? Math.round(9 * Math.max(0, d * Math.sin(cycle)))
      : lift < -5
        ? d > 0
          ? 7
          : 2
        : 0;
    const bx = x + dx,
      by = y - heel;
    for (let w = -3; w <= 3; w++)
      s.line(x + 4 * d + w, y - 14 + bob, bx + w, by - 5, ink);
    for (let w = -1; w <= 1; w++)
      s.line(x + 4 * d + w, y - 14 + bob, bx + w, by - 5, steel);
    s.rect(bx - 5, by - 7, 13, 7, ink)
      .rect(bx - 3, by - 6, 8, 4, d === 1 ? red : wine)
      .rect(bx + 1, by - 5, 5, 3, d === 1 ? gold : red);
  }
  // Scarf follows the run a beat late.
  for (let i = 0; i < 26; i++) {
    const h =
      top +
      24 +
      Math.round(3 * Math.sin(i / 5 - tail) + i * (running ? -0.12 : 0.22));
    s.rect(x - 6 - i, h, 2, 7, ink)
      .rect(x - 6 - i, h + 1, 2, 5, red)
      .rect(x - 6 - i, h + 2, 2, 1, "#ff9b63");
  }
  const armY = reach ? y - 21 : y - 16 + bob;
  s.rect(x + 7, top + 28, 16, 7, ink).rect(x + 9, top + 29, 12, 3, steel);
  s.rect(x + 17, armY - 3, 11, 9, ink)
    .rect(x + 18, armY - 1, 9, 5, aqua)
    .rect(x + 20, armY - 1, 7, 2, mint);
  s.rect(x - 12, top + 23, 25, 17, ink)
    .rect(x - 10, top + 25, 21, 13, steel)
    .rect(x - 6, top + 26, 16, 10, aqua);
  s.rect(x - 4, top + 28, 12, 7, ink)
    .rect(x - 2, top + 29, 9, 4, gold)
    .rect(x - 2, top + 29, 5, 2, white);
  s.rect(x - 16, top + 26, 9, 11, ink)
    .rect(x - 14, top + 28, 6, 7, aqua)
    .rect(x - 14, top + 28, 6, 2, mint);
  s.rect(x - 12, top + 21, 25, 6, wine)
    .rect(x - 12, top + 22, 25, 3, red)
    .rect(x + 3, top + 22, 7, 1, gold);
  // Antenna, stepped shell and inset visor.
  s.rect(x - 2, top - 7, 4, 9, ink).rect(x, top - 7, 1, 5, mint);
  s.rect(x - 4, top - 11, 8, 6, ink)
    .rect(x - 3, top - 10, 6, 4, red)
    .rect(x - 1, top - 10, 4, 2, gold);
  s.rect(x - 14, top, 30, 23, ink).rect(x - 17, top + 4, 36, 15, ink);
  s.rect(x - 13, top + 2, 28, 19, aqua).rect(x - 15, top + 5, 32, 13, aqua);
  s.rect(x - 11, top + 2, 25, 3, mint)
    .rect(x - 6, top + 2, 12, 1, white)
    .rect(x - 13, top + 18, 27, 3, steel);
  s.rect(x - 11, top + 5, 28, 13, ink).rect(x - 9, top + 6, 24, 2, navy);
  s.rect(x - 19, top + 7, 7, 10, ink)
    .rect(x - 18, top + 8, 5, 7, red)
    .rect(x - 18, top + 8, 5, 2, gold);
  for (const i of [-1, 1]) {
    const ex = x + 4 + i * 6,
      ey = top + 9 + look;
    if (joy)
      s.line(ex - 3, ey + 2, ex, ey - 1, white).line(
        ex,
        ey - 1,
        ex + 3,
        ey + 2,
        white,
      );
    else
      s.rect(
        ex - 1,
        ey + (blink ? 3 : 0),
        3,
        blink ? 1 : 6,
        reach ? gold : mint,
      ).rect(ex - 1, ey + (blink ? 3 : 0), 3, blink ? 1 : 2, white);
    s.rect(x + 4 + i * 9, top + 15, 3, 1, "#ff7377");
  }
  return s;
}
function bird(beat) {
  const s = new Stage(72, 80);
  for (const d of [-1, 1]) {
    const offset = [-18, -12, 0, 9, 4, -7][beat];
    for (let j = 0; j < 3; j++) {
      const ex = 36 + d * (31 - j * 4),
        ey = 47 + offset + j * 5;
      for (let m = 0; m < 7; m++)
        s.line(36 + d * 6, 46 + j * 3 + m, ex, ey + m, ink);
      for (let m = 1; m < 6; m++)
        s.line(
          36 + d * 6,
          46 + j * 3 + m,
          ex - d * 2,
          ey + m,
          m < 3 ? white : j === 0 ? gold : "#f77d51",
        );
    }
  }
  s.ellipse(36, 51, 13, 11, ink)
    .ellipse(36, 51, 11, 9, gold)
    .ellipse(36, 51, 8, 6, ink);
  s.rect(30, 49, 3, 4, mint)
    .rect(38, 49, 3, 4, mint)
    .rect(31, 42, 10, 2, white);
  s.rect(34, 61, 4, 6, ink).rect(35, 62, 2, 4, red).rect(32, 65, 8, 3, gold);
  return s;
}
function make(id, list, events, loopPolicy) {
  const dir = "source/" + id;
  mkdirSync(dir, { recursive: true });
  const sourceHashes = list.map(([ms, s], i) => {
    const canvas = createCanvas(s.w, s.h);
    canvas.getContext("2d").putImageData(new ImageData(s.d, s.w, s.h), 0, 0);
    const png = canvas.toBuffer("image/png");
    writeFileSync(dir + "/clean_" + String(i).padStart(3, "0") + ".png", png);
    return hash(png);
  });
  const selection = {
    schema: "forge-frame-selection/v2",
    start: 0,
    endExclusive: list.length,
    sourceIndices: list.map((_, i) => i),
    sourceHashes,
    durations_ms: list.map(([ms]) => ms),
    loopPolicy,
    events: events.map(([name, atMs]) => ({ name: "custom:" + name, atMs })),
  };
  writeFileSync(
    "source/" + id + ".json",
    JSON.stringify(selection, null, 2) + "\n",
  );
  console.log(
    id,
    list.length,
    selection.durations_ms.reduce((a, b) => a + b),
  );
}
const track = [];
function pose(ms, opts) {
  track.push([ms, pip({ ...opts, tail: track.length * 0.93 })]);
}
pose(350, {});
pose(100, { blink: true });
pose(550, { look: -2 });
pose(500, { look: -2, lift: -1 });
pose(500, { look: -2, reach: true });
pose(150, { reach: true, lift: 4 });
pose(350, { reach: true });
pose(250, { reach: true, lift: 3 });
function run() {
  for (let i = 0; i < 15; i++) pose(100, { reach: true, step: i % 8 });
}
run();
for (const [ms, step] of [
  [150, 0],
  [200, 1],
  [400, 2],
  [350, 3],
  [250, 4],
  [150, 5],
])
  pose(ms, { step, reach: true, look: -1 });
run();
pose(150, { lift: 4, reach: true });
pose(350, { reach: true });
pose(500, { reach: true, look: -2 });
pose(250, { lift: -2, look: -2 });
pose(1000, { look: -2 });
pose(250, { blink: true });
pose(500, { joy: true, lift: -2 });
pose(300, { joy: true });
pose(100, { blink: true });
pose(650, { joy: true, tail: 3 });
pose(700, { joy: true, lift: -1 });
make(
  "courier",
  track,
  [
    ["release", 1500],
    ["catch", 2000],
    ["launch", 4250],
    ["land", 5750],
    ["deliver", 8250],
    ["ignite", 9500],
  ],
  "oneshot",
);
make(
  "wing",
  [90, 65, 55, 100, 70, 70].map((ms, i) => [ms, bird(i)]),
  [],
  "cycle",
);

import {
  Stage,
  screen,
  gradient,
  rng,
  stamp,
  star,
  wave,
  clamp,
} from "./art.mjs";
import { mode7 } from "./kit/tiles-lib.mjs";
const ink = "#100d31",
  coral = "#ff345b",
  gold = "#ffcc51",
  cyan = "#56faff",
  white = "#fff6cf";
function dusk() {
  const s = screen(),
    r = rng(222);
  gradient(s, "#381676", "#ee4097", 0, 37);
  gradient(s, "#ee4097", "#ff955c", 37, 65);
  for (let i = 0; i < 80; i++) s.set(r() * 240, r() * 34, "#ffade5");
  for (let i = 0; i < 30; i++)
    s.rect(r() * 240, 22 + r() * 33, 3 + r() * 39, 1, "#f373ae");
  for (let i = 3; i >= 0; i--)
    s.ellipse(
      120,
      42,
      24 + i * 2,
      24 + i * 2,
      [gold, "#ff9c42", "#ff7555", "#ed566b"][i],
    );
  s.ellipse(120, 42, 23, 23, white);
  for (let j = 0; j < 6; j++)
    s.rect(92, 40 + j * 4, 57, 1 + j * 0.4, j < 3 ? "#ff9c46" : "#f95b64");
  for (let j = 0; j < 2; j++)
    for (let x = 0; x < 240;) {
      const w = Math.round(3 + r() * 11),
        y = Math.floor(
          57 + j * 5 - (Math.abs(x - 120) * 0.35 + 0.8) * (0.4 + r() * 0.65),
        );
      const c = j ? "#25184f" : "#853587";
      s.rect(x, y, w, 65 - y, c).rect(x + 2, y - 3, 2, 5, c);
      for (let a = x + 1; a < x + w - 1; a += 3)
        for (let v = y + 3; v < 63; v += 4)
          if (r() < 0.55) s.rect(a, v, 1, 2, r() < 0.65 ? "#eb517e" : cyan);
      x += w;
    }
  for (const [x, y, q] of [
    [18, 29, 1],
    [46, 39, -1],
    [216, 24, -1],
    [193, 38, 1],
  ]) {
    for (let i = 0; i < 42; i++)
      s.rect(x + q * i * 0.12, y + i, 2 + i * 0.05, 1, ink);
    for (let k = -3; k < 4; k++)
      for (let j = 0; j < 22; j++) {
        const a = k * 0.45;
        s.rect(
          x + j * Math.sin(a),
          y - j * Math.cos(a) * 0.9 + j * j * 0.042,
          1 + 3 * (1 - j / 22),
          1 + (22 - j) / 7,
          ink,
        );
      }
  }
  return s;
}
const sky = dusk();
const center = (y) => 128 + 23 * wave(y, 512) + 8 * wave(y, 256);
const road = new Stage(256, 1024);
for (let y = 0; y < road.h; y++) {
  const c = Math.round(center(y));
  road
    .rect(0, y, 256, 1, y % 32 < 16 ? "#341950" : "#30184e")
    .rect(c - 42, y, 84, 1, "#356e99")
    .rect(c - 39, y, 78, 1, "#27265a");
  for (let side of [-1, 1]) {
    road.rect(c + side * 40 - 1, y, 3, 1, y % 36 < 18 ? "#48b9ce" : "#7a5ec3");
    if (y % 48 < 21) road.rect(c + side * 13, y, 1, 1, "#9082bb");
    road.rect(c + side * 36, y, 1, 1, "#ba4c9d");
  }
}
const car =
  ".......11111111111......./......1444444444441....../.....142222222222241...../....14255888888555241..../...1425522222222222241.../.11422222222222222222411./.15111111111111111111151./.14444444444444444444441./..133333333333333333331../.13666666111111166666631./.13777777155555177777731./.13333333111111133333331./.11222222222222222222211./.11229892222222229892211./.11111.............11111.";
const paint = {
  1: ink,
  2: "#402756",
  3: "#ed204f",
  4: "#ff5264",
  5: "#41cee5",
  6: "#fff5b2",
  7: "#ff7b2a",
  8: "#a9eaff",
  9: "#a154fe",
};
export const route = [-1, 1, 0, -1, 1, 0, 1],
  target = 5;
export const deadline = (i) => 2 + i * 2;
export const finish = 16;
export function start() {
  return { lane: 0, passed: 0, score: 0, hit: false };
}
export function steer(a, d) {
  return { ...a, lane: Math.max(-1, Math.min(1, a.lane + d)) };
}
export function advance(a, t) {
  let { score, passed, hit } = a;
  while (passed < route.length && t >= deadline(passed)) {
    hit = a.lane === route[passed++];
    if (hit) score++;
  }
  return { ...a, score, passed, hit };
}
const horizon = 60,
  height = 32,
  fov = 1.45,
  near = 40,
  pace = 92;
export function draw(t, a) {
  const s = sky.clone(),
    y = -t * pace,
    x = center(y - near);
  mode7(s, road, {
    x,
    y,
    height,
    horizon,
    fov,
    far: { depth: 310, colour: "#673571" },
  });
  // The same perspective as the road. At the crossing depth each lane is 54 pixels apart.
  const project = (depth, lane) => [
    120 + (120 * (center(y - depth) - x + lane * 26)) / (depth * fov),
    horizon + (height * 80) / depth,
  ];
  for (let j = 5; j >= 0; j--) {
    const depth = 24 + ((60 - ((t * pace) % 60)) % 60) + j * 60,
      k = 44 / depth;
    for (let lane of [-1.84, 1.84]) {
      const [px, py] = project(depth, lane);
      s.rect(px - 2 * k, py - 27 * k, 4 * k, 27 * k, ink)
        .rect(px - k, py - 26 * k, 2 * k, 17 * k, "#9861cf")
        .rect(px - 2 * k, py - 26 * k, 4 * k, 4 * k, cyan);
    }
  }
  if (a.passed < route.length) {
    const lane = route[a.passed],
      depth = near + (deadline(a.passed) - t) * pace;
    const [px, py] = project(depth, lane),
      k = Math.max(0.5, near / depth);
    s.ellipse(px, py, 11 * k, 2 * k, "#b06742");
    s.ellipse(px, py - 13 * k, 10 * k, 10 * k, ink)
      .ellipse(px, py - 13 * k, 8 * k, 8 * k, "#ff7a2a")
      .ellipse(px, py - 13 * k, 6 * k, 6 * k, gold);
    star(s, px, py - 13 * k, white, Math.round(6 * k));
    const hint = ["LEFT", "CENTER", "RIGHT"][lane + 1];
    s.text(hint, 120 - hint.length * 3, 9, gold, { shadow: ink });
  }
  const carX = 120 + 54 * a.lane,
    glide = a.passed && a.hit && t - deadline(a.passed - 1) < 0.7;
  s.ellipse(carX, 139, 29, 5, ink);
  stamp(s, carX - 25, 111 + Math.round(wave(t, 1.1) * 0.6), car, paint, 2);
  for (let d of [-1, 1]) {
    const u = carX + d * 13;
    const h = glide ? 15 : 5;
    s.ellipse(u, 140, 3, h * 0.5, "#994aff").rect(u - 1, 138, 3, h * 0.6, cyan);
    if (glide) star(s, u, 139, white, 3);
  }
  s.text("POWER " + Math.min(a.score, target) + "/" + target, 7, 9, cyan, {
    shadow: ink,
  });
  s.text(
    "TIME " + String(Math.ceil(Math.max(0, finish - t))).padStart(2, "0"),
    190,
    9,
    white,
    { shadow: ink },
  );
  if (t >= finish) {
    const won = a.score >= target;
    if (won)
      for (let i = 0; i < 12; i++)
        star(s, (i * 67) % 240, 22 + ((i * 13) % 37), gold, 2);
    s.panel(43, 65, 154, 31, { ink, frame: gold, fill: "#241341" });
    s.text(won ? "CITY ONLINE" : "OUT OF POWER", 86, 72, white);
    s.text(
      won ? "THE LIGHTS ARE BACK" : "RETRY THE RUN",
      won ? 68 : 84,
      84,
      cyan,
    );
  } else if (a.passed && t - deadline(a.passed - 1) < 0.7)
    s.text(a.hit ? "+1 POWER" : "MISSED", 100, 37, a.hit ? cyan : white, {
      shadow: ink,
    });
  return s;
}
export function frame(t) {
  let a = start();
  for (let i = 0; i < route.length && t >= deadline(i) - 0.92; i++) {
    a.lane = i === 2 ? 1 : route[i];
    a = advance(a, Math.min(t, deadline(i)));
  }
  return draw(t, a);
}

import { createCanvas } from "@napi-rs/canvas";
import { rng } from "./art.mjs";
export const W = 384,
  H = 216;
const tau = Math.PI * 2,
  round = Math.round,
  { sin, cos } = Math;
const navy = "#0e0d2a",
  indigo = "#251842",
  purple = "#503069",
  pink = "#ff7093",
  cream = "#fff7c6",
  gold = "#ffc05a",
  mint = "#57f4eb";
export const progress = (a, b, t) =>
  Math.max(0, Math.min(1, (t - a) / (b - a)));
const ease = (a, b, t) => {
  const k = progress(a, b, t);
  return k * k * (3 - 2 * k);
};
const mix = (a, b, k) => a + (b - a) * k;
export function positions(t, c) {
  const hop = progress(c.launch, c.land, t),
    arc = 4 * hop * (1 - hop);
  const world =
    86 +
    124 *
      (Math.min(1.5, Math.max(0, t - c.launch + 1.5)) +
        1.5 * hop +
        Math.min(1.5, Math.max(0, t - c.land)));
  const cam = Math.max(0, Math.min(470, world - 141));
  const x = round(world - cam),
    y = round(174 - 75 * arc);
  const lens = [728 - round(cam), 59];
  const dock = progress(0, c.release, t);
  const fly = ease(c.release + 0.16, c.release + 1.5, t);
  const bx = round(mix(319, 108, ease(0, c.release, t)) + fly * 288);
  const by = round(
    mix(77, 93, dock) - sin(dock * Math.PI) * 22 + sin(t * 9) * 2 - fly * 107,
  );
  const fall = progress(c.release, c.catch, t),
    fire = ease(c.deliver, c.ignite, t);
  const sx = round(t < c.release ? bx : mix(x + 22, lens[0], fire));
  const sy = round(
    t < c.release
      ? by + 9
      : t < c.catch
        ? mix(103, 143, fall * fall)
        : mix(y - 31, lens[1], fire) - sin(fire * Math.PI) * 18,
  );
  return { x, y, bx, by, sx, sy, lens, cam, arc };
}
export function canvas() {
  return createCanvas(W, H);
}
export function paint(back, front, t, c, p) {
  const {
    x,
    y,
    cam,
    arc,
    sx,
    sy,
    lens: [lx, ly],
  } = p;
  let g = back.getContext("2d");
  function box(x, y, w, h, color) {
    g.fillStyle = color;
    g.fillRect(round(x), round(y), round(w), round(h));
  }
  function line(x, y, u, v, color, w = 1) {
    const steps = Math.max(
      1,
      Math.ceil(Math.max(Math.abs(u - x), Math.abs(v - y))),
    );
    for (let i = 0; i <= steps; i++)
      box(mix(x, u, i / steps), mix(y, v, i / steps), w, w, color);
  }
  function disc(x, y, rx, ry, color) {
    for (let j = -ry; j <= ry; j++) {
      const half = round(Math.sqrt(1 - (j / ry) ** 2) * rx);
      box(x - half, y + j, half * 2 + 1, 1, color);
    }
  }
  function plus(x, y, k, color) {
    box(x - k, y, 2 * k + 1, 1, color);
    box(x, y - k, 1, 2 * k + 1, color);
  }
  function glow(x, y, r, col) {
    const fill = g.createRadialGradient(x, y, 0, x, y, r);
    fill.addColorStop(0, col);
    fill.addColorStop(1, col.slice(0, 7) + "00");
    g.fillStyle = fill;
    g.fillRect(x - r, y - r, r * 2, r * 2);
  }
  function band(y, h, colors) {
    const f = g.createLinearGradient(0, y, 0, y + h);
    colors.forEach((v, i) => f.addColorStop(i / (colors.length - 1), v));
    g.fillStyle = f;
    g.fillRect(0, y, W, h);
  }
  const after = t - c.ignite,
    lit = ease(0, 0.38, after),
    mx = 272 - cam * 0.29;
  band(0, 150, ["#100d39", "#352379", "#9b438c", "#ff7b88", "#ffcc7a"]);
  const r = rng(128);
  for (let i = 0; i < 148; i++) {
    const tx = (r() * W + W - cam * 0.04) % W,
      ty = r() * 102;
    plus(
      tx,
      ty,
      i % 11 === 0 && sin(i + t * 3) > 0.1 ? 2 : 0,
      i % 3 ? cream : "#c092ef",
    );
  }
  glow(mx, 78, 78, "#ff9b6690");
  disc(mx, 78, 40, 40, "#ff9e73");
  disc(mx, 78, 38, 38, "#ffda94");
  disc(mx, 78, 36, 36, "#fff4bf");
  for (const [dx, dy, n] of [
    [-22, -12, 7],
    [1, -28, 4],
    [-6, 22, 9],
    [17, 19, 4],
    [-26, 2, 3],
  ])
    disc(mx + dx, 78 + dy, n, n, "#ffe4a0");
  // Long scalloped clouds drift behind the towers.
  for (let i = 0; i < 19; i++) {
    const u = ((r() * 530 + 530 - cam * 0.12 - t * 2) % 530) - 73,
      v = 36 + r() * 78;
    const color = i % 2 ? "#a85291" : "#753f8b";
    for (let j = 0; j < 5; j++) {
      const h = 2 + Math.floor(r() * 6);
      disc(u + j * 11, v - h, 12, h, color);
    }
    box(u - 23, v - 4, 85, 5, color);
    box(u - 16, v + 1, 72, 1, "#ffa18b");
    box(u - 6, v + 5, 32, 1, "#ff9d98");
  }
  for (let j = 0; j < 2; j++) {
    const rand = rng(88 + j);
    for (let u = -15; u < 780; u += 13 + j * 5) {
      const ax = u - cam * (0.38 + 0.26 * j),
        h = round(9 + rand() * (j ? 51 : 42)),
        ay = 141 - h;
      const color = j ? "#32215d" : "#834280";
      box(ax, ay, 18, h, color);
      box(ax + 2, ay - 6, 7, 8, color);
      if (h > 40) {
        box(ax + 5, ay - 19, 1, 17, color);
        plus(ax + 5, ay - 20, 1, pink);
      }
      box(ax, ay, 2, h, j ? "#5d3477" : "#ad507f");
      for (let k = 4; k < h - 3; k += 5)
        for (let q = 0; q < 3; q++) {
          const value = rand();
          if (value > 0.52 || (lit && value > 0.14))
            box(
              ax + 4 + 4 * q,
              ay + k,
              2,
              2,
              j ? (value > 0.89 || lit > 0.5 ? gold : "#9955a5") : "#dc798e",
            );
        }
    }
  }
  band(140, 76, ["#d55d8c", "#4b327d", "#272266", "#0c163e"]);
  for (let i = 0; i < 500; i++) {
    const u = r() * W,
      v = 140 + r() * 76,
      w = r() * 18 + 1;
    box(
      u + sin(t * 3 + i) * 4,
      v,
      w,
      1,
      Math.abs(u - mx) < 18 + sin(i) * 12
        ? "#ffbf76"
        : i % 4
          ? "#281f5b88"
          : "#d586b866",
    );
  }
  // Bridge cables in the harbor.
  for (let i = 0; i < 7; i++) {
    const u = i * 110 - 80 - cam * 0.71;
    box(u, 98, 6, 60, indigo);
    box(u + 1, 97, 1, 55, "#87619a");
    for (let j = 0; j < 110; j++) {
      const h = 100 + sin((j / 110) * Math.PI) * 26;
      box(u + j, h, 1, 2, indigo);
      if (j % 10 === 0) {
        box(u + j, h, 1, 132 - h, indigo);
        box(u + j, 132, 2, 1, lit ? cream : pink);
      }
    }
  }
  box(0, 134, W, 5, indigo);
  // A little moving cabin train.
  const train = ((t * 47 + cam * 0.5) % 555) - 90;
  for (let j = 0; j < 4; j++) {
    const u = train - j * 33;
    box(u, 123, 32, 11, navy);
    box(u, 123, 32, 1, pink);
    for (let k = 0; k < 5; k++) box(u + 2 + 6 * k, 126, 4, 4, cream);
  }
  // Beacon housing, copper roof and lens.
  if (lx < 440) {
    for (let j = 0; j < 97; j++) {
      const half = 14 + Math.floor(j * 0.14);
      box(lx - half, 78 + j, half * 2, 1, navy);
      box(
        lx - half + 2,
        78 + j,
        half * 2 - 4,
        1,
        j % 36 < 16 ? "#bd375b" : "#c98792",
      );
      box(lx - half + 3, 78 + j, 7, 1, j % 36 < 16 ? "#ff745e" : "#ffdea7");
      box(lx + 6, 78 + j, half - 8, 1, j % 36 < 16 ? "#6b254e" : "#774270");
    }
    for (const v of [95, 122, 148]) {
      box(lx - 5, v, 10, 15, navy);
      box(lx - 3, v + 2, 6, 10, lit ? cream : purple);
      box(lx - 4, v + 7, 8, 1, navy);
    }
    box(lx - 28, 75, 56, 6, navy);
    box(lx - 26, 75, 52, 2, gold);
    box(lx - 19, 39, 38, 36, navy);
    box(lx - 16, 43, 32, 29, "#413676");
    for (let j = 0; j < 17; j++) {
      box(lx - j - 4, 25 + j, 2 * j + 9, 1, navy);
      box(lx - j - 1, 25 + j, j + 4, 1, redColor(j));
    }
    function redColor(j) {
      return j % 5 ? "#ee5357" : "#ff9566";
    }
    box(lx, 10, 1, 17, navy);
    box(lx + 1, 11, 11, 6, pink);
    plus(lx, 9, 1, cream);
    disc(lx, ly, 13, 13, navy);
    disc(lx, ly, 11, 11, lit ? cream : "#6f5891");
    disc(lx, ly, 9, 9, lit ? gold : indigo);
    for (let j = -25; j <= 25; j += 10) box(lx + j, 65, 1, 10, navy);
    box(lx - 26, 65, 52, 1, navy);
    if (lit) {
      g.save();
      g.globalAlpha = lit;
      for (const dir of [-1, 1])
        for (let k = 0; k < 300; k++) {
          const slope = sin(after * 2.3) * 0.15,
            h = k * 0.16;
          box(
            lx + dir * k,
            ly + k * dir * slope - h,
            1,
            h * 2 + 1,
            "#fff68d55",
          );
        }
      glow(lx, ly, 73, "#ffba4388");
      g.restore();
    }
  }
  // Modular piers. Position and shadow share the same camera.
  for (let u = -120; u < 950; u += 14) {
    if (u >= 286 && u < 444) continue;
    const a = u - cam;
    if (a < -16 || a > 385) continue;
    if (((u + 120) / 14) % 3 === 0) {
      box(a, 145, 4, 30, navy);
      box(a, 144, 4, 2, gold);
      box(a, 145, 41, 2, indigo);
      box(a, 154, 41, 1, indigo);
    }
    box(a, 174, 14, 42, navy);
    box(a, 174, 14, 2, "#ffda9c");
    box(a, 176, 13, 4, "#e1725d");
    box(a, 180, 14, 3, "#863955");
    box(a + 1, 187, 12, 22, indigo);
    box(a + 2, 188, 10, 19, "#171434");
    box(a + 4, 193, 6, 3, lit ? gold : "#63437b");
    box(a, 211, 14, 1, "#643575");
  }
  if (arc < 0.8) disc(x, 175, round(22 - arc * 14), 2, "#190e3d");
  g = front.getContext("2d");
  g.clearRect(0, 0, W, H);
  // Light trails, dust plumes and the little star parcel.
  for (let i = 0; i < 35; i++) {
    const u = (r() * W + 5000 - cam * 1.2 - 19 * t) % W,
      v = (r() * H + 3000 - t * 7) % H;
    plus(u, v, i % 12 ? 0 : 1, i % 3 ? "#ffce74" : "#fdf7c9");
  }
  for (const when of [c.catch, c.launch, c.land, c.ignite]) {
    const q = (t - when) / 0.56;
    if (q < 0 || q >= 1) continue;
    for (let j = 0; j < 18; j++) {
      const a = (j * tau) / 18;
      const base =
        when === c.catch
          ? [108, 143]
          : when === c.ignite
            ? [lx, ly]
            : [when === c.launch ? 272 - cam : 458 - cam, 171];
      const splash = when === c.land || when === c.launch;
      const len = (12 + (j % 5) * 7) * q;
      plus(
        base[0] + cos(a) * len,
        base[1] +
          (splash ? -Math.abs(sin(a)) * len + q * q * 10 : sin(a) * len),
        q < 0.6 ? 1 : 0,
        j % 2 ? cream : mint,
      );
    }
  }
  if (arc > 0 || (t > c.deliver && t < c.ignite)) {
    for (let k = 1; k < 20; k++) {
      const a = positions(t - 0.016 * k, c);
      plus(
        a.sx - (arc ? 38 : 0),
        a.sy + 5 * sin(k) + (arc ? 6 : 0),
        k < 7 ? 1 : 0,
        k % 3 ? gold : cream,
      );
    }
  }
  glow(sx, sy, 26, "#ffa923d0");
  for (let j = -10; j <= 10; j++) {
    const half = round(1 + 8 * (1 - Math.abs(j) / 10) ** 2);
    box(sx - half - 1, sy + j, half * 2 + 3, 1, "#f08733");
    box(sx - half, sy + j, half * 2 + 1, 1, "#ffdf54");
    if (Math.abs(j) < 7) box(sx - half / 2, sy + j, half + 1, 1, cream);
  }
  if (after > 0) {
    for (const [at, u, v, color] of [
      [0.12, 66, 57, mint],
      [0.64, 334, 82, pink],
      [1.08, 126, 39, gold],
      [1.51, 35, 98, pink],
      [1.72, 306, 43, mint],
    ]) {
      const age = after - at;
      if (age < -0.32 || age > 1.28) continue;
      if (age < 0) {
        line(u, v - age * 250, u, v - age * 250 + 12, cream);
        continue;
      }
      for (let i = 0; i < 28; i++) {
        const a = (i * tau) / 28,
          speed = i % 2 ? 41 : 24;
        for (let j = 0; j < 5; j++) {
          const q = age - j * 0.024;
          if (q < 0 || q > 0.94 + r() * 0.32) continue;
          const len = speed * (1 - Math.exp(-3 * q));
          box(
            u + cos(a) * len,
            v + sin(a) * len + q * q * 23,
            2,
            1,
            j === 0 ? cream : color,
          );
        }
      }
    }
  }
  // Foreground lamp posts travel fastest.
  for (let j = 0; j < 3; j++) {
    const a = 21 + j * 340 - cam * 1.25;
    if (a < -36 || a > 420) continue;
    box(a - 3, 86, 6, 135, navy);
    box(a - 12, 74, 24, 14, navy);
    box(a - 9, 61, 18, 22, navy);
    box(a - 7, 63, 14, 17, gold);
    box(a - 5, 65, 10, 12, cream);
    box(a, 63, 1, 17, navy);
    box(a - 12, 59, 24, 4, navy);
    box(a - 5, 54, 10, 5, navy);
    box(a - 2, 49, 4, 5, navy);
    glow(a, 71, 25, "#ffa95350");
  }
}

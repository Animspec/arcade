// Pip's delivery route. State advances in fixed 1/30 second steps.
import { screen, rng, stamp, gradient, star, wave } from "./art.mjs";
export const type = "platform",
  title = "Skybound Courier";
export const instructions =
  "Move with ← → or A and D. Jump with Space or ↑. Collect the three letters and reach the red postbox. A fall costs a heart and returns Pip to the last roof.";
export const platforms = [
  [0, 132, 110],
  [146, 110, 90],
  [276, 91, 90],
  [406, 118, 90],
  [536, 96, 90],
  [666, 77, 90],
  [796, 108, 156],
];
const letters = [1, 3, 5],
  ink = "#182451",
  cream = "#fff8cf",
  orange = "#ff7141",
  mint = "#4af3c7";
export function start() {
  return {
    x: 34,
    y: 132,
    tick: 0,
    vy: 0,
    face: 1,
    ground: true,
    coyote: 4,
    checkpoint: 0,
    hearts: 3,
    mail: 0,
    end: "",
    walk: false,
  };
}
export function step(a, k) {
  if (a.end) return;
  a.tick++;
  const dx = Number(!!k.right) - Number(!!k.left);
  a.walk = dx !== 0;
  if (dx) a.face = dx;
  if (k.jump && a.coyote > 0) {
    a.vy = -6.5;
    a.coyote = 0;
    a.ground = false;
  }
  a.x = Math.max(8, Math.min(938, a.x + dx * 2.6));
  const last = a.y;
  a.vy += 0.39;
  a.y += a.vy;
  a.ground = false;
  a.coyote = Math.max(0, a.coyote - 1);
  for (const [i, [x, y, w]] of platforms.entries()) {
    if (
      a.vy >= 0 &&
      last <= y &&
      a.y >= y &&
      a.x >= x - 4 &&
      a.x <= x + w + 4
    ) {
      a.y = y;
      a.vy = 0;
      a.ground = true;
      a.checkpoint = i;
      a.coyote = 4;
      break;
    }
  }
  letters.forEach((p, i) => {
    const [x, y] = platforms[p];
    if (Math.abs(a.x - x - 46) < 14 && Math.abs(a.y - y + 12) < 29)
      a.mail |= 1 << i;
  });
  if (a.y > 186) {
    a.hearts--;
    if (a.hearts === 0)
      a.end = "Out of hearts. Try jumping closer to the edge.";
    const [x, y] = platforms[a.checkpoint];
    a.x = x + 20;
    a.y = y;
    a.vy = 0;
    a.ground = true;
    a.coyote = 4;
  }
  if (a.ground && a.x >= 882 && a.mail === 7)
    a.end = "Delivered! All three letters made the morning flight.";
}
export const count = (a) =>
  Number(!!(a.mail & 1)) + Number(!!(a.mail & 2)) + Number(!!(a.mail & 4));
export const status = (a) =>
  a.end ||
  (a.x > 854 && a.mail !== 7
    ? "Missing mail. Go back for the glowing letters."
    : count(a) +
      " / 3 letters  ·  " +
      a.hearts +
      " hearts  ·  Roof " +
      (a.checkpoint + 1) +
      " / 7");
const noon = screen();
gradient(noon, "#1660b7", "#68def4", 0, 96);
gradient(noon, "#68def4", "#fee1bc", 96, 160);
noon.ellipse(178, 42, 21, 21, "#97e7e6").ellipse(178, 42, 18, 18, "#fff6af");
const bot =
  "......22......./......11......./...122222221.../..12333333321../.1211111111121./.1611411141161./.1611411141161./.1211111111121./..12233333221../...111111111.../..13333333331../.1364444444631./.1364222224631./.1364422244631./.1756666666571./.1111111111111.";
const paint = {
  1: ink,
  2: orange,
  3: "#29ccc3",
  4: cream,
  5: "#f5a548",
  6: "#127594",
  7: "#ffda52",
};
function cloud(s, x, y) {
  for (const [dx, r] of [
    [0, 6],
    [9, 10],
    [20, 14],
    [34, 9],
    [45, 5],
  ]) {
    s.ellipse(x + dx, y, r, r * 0.75, "#a9ddff").ellipse(
      x + dx,
      y - 2,
      r,
      r * 0.71,
      "#fff9e9",
    );
  }
  s.rect(x - 4, y, 55, 3, "#e7f7ff").rect(x - 11, y + 4, 44, 1, "#fff9e9");
}
export function draw(a) {
  const s = noon.clone(),
    t = a.tick / 30,
    cam = Math.max(0, Math.min(712, Math.round(a.x) - 82));
  for (let i = 0; i < 6; i++)
    cloud(
      s,
      ((i * 93 + 500 - cam * 0.17 - t * 2) % 500) - 60,
      26 + 19 * (i % 3),
    );
  const r = rng(11);
  for (let j = 0; j < 2; j++)
    for (let i = 0; i < 38; i++) {
      const x = i * 19 - Math.round(cam * (j ? 0.48 : 0.26)),
        y = 96 + r() * 38 + j * 15;
      if (x < -25 || x > 240) continue;
      const c = j ? "#538dc2" : "#7ec3db";
      s.rect(x, y, 17, 65, c)
        .rect(x + 4, y - 5, 5, 6, c)
        .rect(x + 7, y - 12, 1, 10, c);
      for (let v = 4; v < 54; v += 6)
        s.rect(x + 2, y + v, 10, 2, j ? "#82bfdf" : "#b2e6e6");
    }
  for (const [i, [left, y, w]] of platforms.entries()) {
    const x = left - cam;
    if (x > 240 || x + w < 0) continue;
    s.rect(x, y, w, 160 - y, ink).rect(x + 3, y + 5, w - 6, 160 - y, "#774467");
    for (let j = 6; j < w - 10; j += 16) {
      s.rect(x + j, y + 12, 12, 42, ink).rect(
        x + j + 2,
        y + 13,
        8,
        39,
        "#205482",
      );
      for (let k = 0; k < 3; k++)
        s.rect(
          x + j + 2,
          y + 15 + k * 12,
          8,
          4,
          (j + k) % 3 ? "#3389ad" : "#ffcd72",
        );
    }
    s.rect(x, y, w, 5, orange)
      .rect(x, y, w, 2, cream)
      .rect(x, y + 5, w, 3, "#ae3351");
    for (let j = 0; j < w - 6; j += 9) s.rect(x + j, y + 2, 4, 3, "#ffb05e");
    if (i % 2 === 0 && i !== 6) {
      s.rect(x + 18, y - 16, 2, 16, ink)
        .rect(x + 20, y - 16, 11, 5, "#ec345a")
        .rect(x + 31, y - 14, 4, 4, orange);
    }
  }
  letters.forEach((p, i) => {
    if (a.mail & (1 << i)) return;
    const [x, y] = platforms[p],
      cx = x + 46 - cam,
      cy = y - 29 + 3 * wave(t + i, 1.8);
    s.rect(cx - 10, cy - 7, 20, 14, "#ba452d").rect(
      cx - 9,
      cy - 6,
      18,
      12,
      cream,
    );
    s.line(cx - 9, cy - 5, cx, cy + 1, orange).line(
      cx,
      cy + 1,
      cx + 8,
      cy - 5,
      orange,
    );
    star(s, cx + 12, cy - 9, cream, 3);
  });
  const box = 888 - cam;
  s.rect(box, 78, 24, 30, ink)
    .rect(box + 2, 80, 20, 26, "#ed3850")
    .rect(box + 4, 84, 16, 4, ink)
    .rect(box + 4, 91, 16, 2, orange);
  s.text("POST", box + 1, 67, cream, { shadow: ink });
  const x = Math.round(a.x),
    y = Math.round(a.y),
    run = a.walk && a.ground ? Math.round(wave(t, 0.34) * 3) : 0;
  if (a.ground) s.ellipse(x - cam, y - 1, 15, 2, ink);
  for (const d of [-1, 1])
    s.rect(x - cam - 4 + (6 + run) * d, y - 7, 9, 7, ink).rect(
      x - cam - 3 + (6 + run) * d,
      y - 6,
      7,
      4,
      orange,
    );
  stamp(s, x - cam - 15, y - 37 + (run > 0 ? 1 : 0), bot, paint, 2, a.face < 0);
  s.panel(5, 5, 80, 16, { ink, frame: mint, fill: ink });
  s.text("MAIL " + count(a) + "/3", 12, 10, cream);
  for (let i = 0; i < a.hearts; i++)
    stamp(
      s,
      222 - i * 18,
      8,
      ".11.11./1221221/1222221/.12221./..121../...1...",
      { 1: ink, 2: "#ff4b67" },
      2,
    );
  if (a.end) {
    s.panel(54, 41, 132, 23, { ink, frame: cream, fill: ink });
    s.text(a.hearts ? "MAIL DELIVERED" : "OUT OF HEARTS", 80, 49, cream);
  }
  return s;
}
export function frame(t) {
  const a = start();
  for (let i = 0; i < Math.round(t * 30); i++) {
    const [x, , w] = platforms[a.checkpoint];
    step(a, {
      right: (i > 29 && i % 4 !== 0) || !a.ground,
      jump: a.ground && a.checkpoint < 6 && a.x > x + w - 15,
    });
  }
  return draw(a);
}

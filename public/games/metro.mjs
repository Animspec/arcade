import { screen, stamp, star, wave, gradient, rng } from "./art.mjs";
import { cpsPalette } from "./cps.js";
export const type = "brawler",
  title = "Metro Justice";
export const instructions =
  "Clear two blocks of rogue ticket bots. Use ← → or A and D to walk. Hold Space to strike nearby bots. Hold Shift to guard when a warning appears. Follow GO to the second block.";
const ink = "#110e33",
  cyan = "#64fafd",
  pink = "#ff427d",
  gold = "#ffd87a",
  silver = "#f6fcff";
const team = (x, n) =>
  Array.from({ length: n }, (_, i) => ({
    x: x + i * 58,
    hp: i === 2 ? 4 : 3,
    stun: 0,
    wind: 0,
    cool: 0,
    id: i,
    hit: 0,
  }));
export function start() {
  return {
    x: 45,
    face: 1,
    tick: 0,
    hp: 8,
    bots: team(163, 2),
    zone: 1,
    combo: 0,
    cool: 0,
    hit: 0,
    inv: 0,
    guard: false,
    end: "",
    score: 0,
  };
}
export const status = (a) =>
  a.end ||
  (!a.bots.length
    ? "Block clear. Move right to the station."
    : "Block " +
      a.zone +
      " / 2 · " +
      a.hp +
      " HP · " +
      a.bots.length +
      " bots · " +
      (a.guard
        ? "Guarding"
        : a.bots.some((b) => b.wind)
          ? "Incoming hit!"
          : "Score " + a.score));
export function step(a, k) {
  if (a.end) return;
  a.tick++;
  a.guard = !!k.guard;
  a.cool = Math.max(0, a.cool - 1);
  a.hit = Math.max(0, a.hit - 1);
  a.inv = Math.max(0, a.inv - 1);
  const dir = Number(!!k.right) - Number(!!k.left);
  a.walk = !!dir && !a.guard;
  if (dir) a.face = dir;
  a.x = Math.max(
    a.zone === 1 ? 16 : 218,
    Math.min(a.zone === 1 ? 238 : 445, a.x + dir * (a.guard ? 0.65 : 2.35)),
  );
  if (a.zone === 1 && !a.bots.length && a.x >= 215) {
    a.zone = 2;
    a.bots = team(317, 3);
  }
  if (!a.guard && k.strike && !a.cool) {
    const nearest = a.bots
      .slice()
      .sort((b, c) => Math.abs(a.x - b.x) - Math.abs(a.x - c.x))[0];
    if (nearest && Math.abs(nearest.x - a.x) < 55)
      a.face = Math.sign(nearest.x - a.x) || 1;
    a.hit = 7;
    a.cool = 14;
    const targets = a.bots.filter(
      (b) => Math.abs(b.x - a.x) < 47 && (b.x - a.x) * a.face >= -7,
    );
    a.combo = targets.length ? a.combo + 1 : 0;
    for (const b of targets) {
      b.hp--;
      b.wind = 0;
      b.stun = 10;
      b.x += a.face * 13;
      a.score += 100;
    }
    a.bots = a.bots.filter((b) => b.hp > 0);
    if (!a.bots.length && a.zone === 2)
      a.end = "Line open! The last train can go home.";
  }
  for (const b of a.bots) {
    if (b.stun) {
      b.stun--;
      continue;
    }
    if (b.hit) b.hit--;
    const gap = a.x - b.x;
    if (b.cool) {
      b.cool--;
      continue;
    }
    if (b.wind) {
      if (--b.wind === 0) {
        b.hit = 7;
        b.cool = 24;
        if (Math.abs(gap) < 42 && !a.guard && !a.inv) {
          a.hp--;
          a.inv = 25;
          a.combo = 0;
        }
      }
    } else if (Math.abs(gap) > 29) b.x += Math.sign(gap) * (1.08 + 0.05 * b.id);
    else b.wind = 15;
  }
  if (a.hp === 0) a.end = "Line blocked. Guard the warning, then strike back.";
}
const r = rng(74),
  back = screen();
gradient(back, "#14144f", "#dd3982", 0, 95);
back.rect(0, 95, 240, 65, ink);
back.ellipse(145, 50, 19, 19, "#ff92ae").ellipse(145, 50, 16, 16, "#ffca9a");
for (let x = -5; x < 245; x += 12) {
  const y = 51 + r() * 33;
  back.rect(x, y, 12, 98 - y, ink).rect(x + 3, y - 6, 4, 7, ink);
  for (let j = 0; j < 8; j++)
    for (let k = 0; k < 2; k++)
      back.rect(
        x + 2 + k * 5,
        y + 3 + j * 5,
        3,
        2,
        r() < 0.55 ? "#743877" : "#ef6387",
      );
}
const hero =
  "....11.111...../..11221222111../.122232222221../..1121221111.../.11115555551.../..1123331321.../...124333331.../...113333311.../..1881222211.../.18889891881.../.18769981781.../1177699817811../1666799817671../1667799817661../.11771111711.../..177877771..../..127721781..../..122721271..../..122711271..../.15551115551.../.11111.11111...";
const suit = {
  1: ink,
  2: "#4f3963",
  3: "#ff9862",
  4: "#ad464c",
  5: gold,
  6: "#f83f5c",
  7: "#17518c",
  8: cyan,
  9: silver,
};
const bot =
  "...11111111.../..1444444431../.144555553331./.131111111131./.131222222131./.131166661131./..1211111121../.111233332111./13441366314431/13431322313431/12221233212221/16611222211661/.111333333111./..1211111121../.1431....1341./.1111....1111.";
function street(s, camera, t) {
  for (let j = 0; j < 5; j++) {
    const x = j * 120 - camera - 25;
    s.rect(x, 0, 10, 96, "#131438").rect(x, 0, 2, 96, "#424583");
    s.rect(x - 3, 26, 16, 2, pink).rect(x + 3, 36, 3, 33, cyan);
    if (j % 2 === 1) {
      s.panel(x - 63, 32, 62, 22, { ink, frame: pink, fill: "#391649" });
      s.text("METRO", x - 48, 40, cyan, { shadow: ink });
    }
  }
  s.rect(0, 95, 240, 5, "#963463").rect(0, 100, 240, 60, "#271945");
  for (let j = 0; j < 9; j++)
    s.rect(0, 99 + j * j, 240, 1, j % 2 ? "#552461" : "#150e35");
  for (let j = 0; j < 28; j++) {
    const x = j * 21 - camera;
    s.line(x, 100, x + (x - 120) * 0.35, 160, "#170f38");
    s.rect(x, 86, 2, 11, ink).rect(x, 95, 8, 2, gold);
  }
  s.rect(0, 84, 240, 3, ink).rect(0, 84, 240, 1, pink);
  for (let j = 0; j < 67; j++)
    s.rect(
      (j * 37 + 480 - camera) % 240,
      103 + ((j * 13) % 57),
      7 + (j % 7),
      1,
      j % 2 ? "#673162" : "#235179",
    );
  for (let i = 0; i < 32; i++)
    s.line(
      (i * 17) % 240,
      (i * 23 + t * 67) % 156,
      ((i * 17) % 240) - 2,
      ((i * 23 + t * 67) % 156) + 4,
      "#6178af",
    );
}
export function draw(a) {
  const s = back.clone(),
    t = a.tick / 30,
    cam = Math.max(0, Math.min(220, Math.round(a.x) - 91)),
    x = Math.round(a.x) - cam,
    d = a.face;
  street(s, cam, t);
  for (const b of a.bots) {
    const u = Math.round(b.x) - cam,
      y = 82 + Math.round(wave(t + b.id, 1.4) * 2) + b.id * 7;
    const face = b.x > a.x ? -1 : 1;
    s.ellipse(u, y + 47, 24, 4, ink);
    stamp(
      s,
      u - 21,
      y,
      bot,
      {
        1: ink,
        2: "#54225c",
        3: "#974678",
        4: "#b36edd",
        5: "#e59cff",
        6: b.wind ? gold : pink,
      },
      3,
      face < 0,
    );
    if (b.wind) s.text("!", u, y - 13, gold, { shadow: ink });
    if (b.hit) s.rect(u + face * 24 - 9, y + 21, 18, 9, pink);
    if (b.stun > 4) star(s, u - 8, y + 12, gold, 9);
    s.rect(u - 10, y - 5, 20, 3, ink).rect(u - 9, y - 4, 5 * b.hp, 1, pink);
  }
  const y = 70 + (a.walk ? Math.round(2 * wave(t, 0.32)) : 0);
  s.ellipse(x, 131, 23, 4, ink);
  stamp(s, x - 22, y, hero, suit, 3, d < 0);
  if (a.guard) {
    s.ellipse(x + d * 20, 99, 5, 17, cyan).ellipse(
      x + d * 20,
      99,
      3,
      14,
      "#3589cc",
    );
  } else if (a.hit) {
    s.rect(x + (d === 1 ? 9 : -43), y + 26, 34, 10, ink)
      .rect(x + (d === 1 ? 9 : -41), y + 28, 32, 6, cyan)
      .rect(x + d * 40 - 6, y + 24, 12, 12, pink);
  } else s.rect(x + d * 14 - 5, y + 23, 10, 10, pink);
  if (a.inv > 16) star(s, x, 96, pink, 10);
  s.panel(5, 5, 230, 18, { ink, frame: "#76518d", fill: ink });
  s.text("NOVA", 10, 11, cyan);
  s.text("B" + a.zone, 139, 11, gold);
  s.text(String(a.score).padStart(5, "0"), 196, 11, silver);
  for (let i = 0; i < a.hp; i++) s.rect(43 + 10 * i, 11, 8, 7, cyan);
  if (a.end)
    s.rect(41, 33, 158, 20, ink).text(
      a.hp ? "LAST TRAIN / LINE OPEN" : "RETRY THE BLOCK",
      a.hp ? 55 : 75,
      40,
      gold,
      { shadow: ink },
    );
  else if (!a.bots.length) s.text("GO RIGHT", 179, 62, gold, { shadow: ink });
  else if (a.combo > 1) s.text(a.combo + " HIT", 10, 31, gold, { shadow: ink });
  cpsPalette(s.d, 15);
  return s;
}
export function frame(t) {
  const a = start();
  for (let i = 0; i < Math.round(t * 30); i++) {
    const close = a.bots.some((b) => Math.abs(b.x - a.x) < 41);
    step(a, {
      right: i > 22 && !close,
      guard: i >= 44 && i < 76,
      strike: close && i > 78 && i % 30 < 2,
    });
  }
  return draw(a);
}

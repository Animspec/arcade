import {
  screen,
  gradient,
  rng,
  stamp,
  slide,
  wave,
  star,
  say,
} from "./art.mjs";
const ink = "#160e2a",
  peach = "#ffb065";
function skyline() {
  const s = screen(),
    r = rng(32);
  gradient(s, "#5c144c", "#ff4952", 0, 56);
  gradient(s, "#ff4952", "#ffcb51", 56, 105);
  for (let i = 0; i < 45; i++)
    s.rect(240 * r() - 30, 25 + r() * 56, 6 + r() * 60, r() * 3, "#f95142");
  for (let j = 0; j < 3; j++)
    s.ellipse(
      120,
      72,
      42 - j * 5,
      42 - j * 5,
      ["#ff8942", "#ffd757", "#fff6ad"][j],
    );
  for (let i = 0; i < 7; i++)
    s.rect(65, 70 + i * 5, 110, 1 + i * 0.4, i < 3 ? "#ffb954" : "#ff7e47");
  for (let j = 0; j < 3; j++)
    for (let x = -5; x < 240;) {
      const w = 4 + Math.round(r() * 13),
        y = Math.floor(86 + j * 9 - r() * Math.abs(x - 120) * 0.42);
      const c = ["#cb3852", "#6a2453", "#2a1641"][j];
      s.rect(x, y, w, 120 - y, c)
        .rect(x + 3, y - 4, 3, 5, c)
        .rect(x + 4, y - 14 * r(), 1, 16, c);
      for (let a = x + 2; a < x + w - 1; a += 4)
        for (let b = y + 3; b < 110; b += 5)
          if (r() < 0.4) s.rect(a, b, 2, 2, r() < 0.5 ? "#ff7960" : "#f84248");
      x += w;
    }
  for (let i = 0; i < 240; i += 16) s.rect(i, 97, 3, 24, ink);
  s.rect(0, 98, 240, 2, ink).rect(0, 106, 240, 2, ink);
  gradient(s, "#d04d60", "#4a1c47", 117, 160);
  for (let i = -6; i <= 6; i++)
    s.line(120 + i * 17, 117, 120 + i * 44, 160, "#54183d");
  for (let j = 0; j < 5; j++) s.rect(0, 117 + j * j * 2, 240, 1, "#591738");
  for (let i = 0; i < 70; i++)
    s.rect(120 + (r() - 0.5) * 44, 119 + r() * 40, r() * 20, 1, "#ff9160");
  return s;
}
const city = skyline();
const hair =
  "..1..11...11...../..11132111211..1./.1123222322221121/1112222222222221./.11211122211121../..111114441441.../..111144441451.../...114345441151.../...13334455551..../....113345541..../....13633111.....";
const suit =
  "...1111111..../..1889664611../.188996646691./.189779667791./.179789679971./..1778968971../..1779868971../...17789871.../...11111111.../...1aaaaaa1...";
const fist = ".1111./144441/154341/144431/.1aa1./.1111.";
function actor(s, x, y, other, t, mode) {
  const p = {
    1: ink,
    2: "#382044",
    3: "#ac4840",
    4: "#fb9153",
    5: "#ffde91",
    6: "#ffb962",
    7: "#83203d",
    8: "#ef3041",
    9: "#ff7550",
    a: "#ffcf4d",
  };
  if (other)
    Object.assign(p, {
      2: "#584779",
      7: "#1f338d",
      8: "#1182dc",
      9: "#6cf8ff",
      a: "#6ef9fe",
    });
  const q = other ? -1 : 1;
  const block = (dx, dy, w, h, c) =>
    s.rect(x + q * dx - (other ? w : 0), y + dy, w, h, p[c]);
  const draw = (dx, dy, art) =>
    stamp(
      s,
      x + q * dx - (other ? art.split("/")[0].length * 2 : 0),
      y + dy,
      art,
      p,
      2,
      other,
    );
  const limb = (a, b, c, d, width, color) => {
    for (let i = 0; i <= 24; i++)
      block(
        Math.round(a + ((c - a) * i) / 24) - width / 2,
        Math.round(b + ((d - b) * i) / 24) - width / 2,
        width,
        width,
        color,
      );
  };
  s.ellipse(x, 136, 34, 4, ink);
  for (const [a, b, c, d] of [
    [-4, 52, -21, 78],
    [4, 52, 19, 78],
  ]) {
    const knee = c + (c > 0 ? 2 : 9);
    for (const [w, col] of [
      [16, 1],
      [12, 7],
      [8, 8],
    ]) {
      limb(a, b, knee, 61, w, col);
      limb(knee, 61, c, d, w, col);
    }
    block(knee - 5, 57, 9, 3, 9);
    block(c - 6, d - 3, 15, 9, 1);
    block(c - 4, d - 3, 10, 4, 8);
    block(c - 4, d + 2, 14, 2, "a");
  }
  const dy = mode === "down" ? 4 : Math.round(wave(t, 1.2) * 2);
  y += dy;
  draw(-14, 29, suit);
  draw(-15, 6, hair);
  block(-10, 15, 24, 3, 8);
  for (let i = 0; i < 18; i++)
    block(-11 - i, 15 + Math.round(wave(t + i * 0.052) * i * 0.25), 1, 3, 8);
  for (const [a, b, c, d, e, f] of [
    [-8, 34, -17, 42, -4, mode === "down" ? 51 : 32],
    [
      10,
      34,
      21,
      38,
      mode === "strike" ? 46 : mode === "touch" ? 32 : 24,
      mode === "down" ? 49 : mode === "guard" ? 21 : 32,
    ],
  ]) {
    for (const [w, col] of [
      [12, 1],
      [8, 3],
      [6, 4],
    ]) {
      limb(a, b, c, d, w, col);
      limb(c, d, e, f, w, col);
    }
    block(a - 5, b - 4, 10, 6, 8);
    draw(e - 6, f - 6, fist);
  }
}
export function frame(t) {
  const s = city.clone();
  const attack = t < 6 ? Math.max(0, 1 - Math.abs((t % 2) - 1) * 3) : 0;
  const pos = slide(51, 70, 0, 3, t) + attack * 10 + slide(0, 16, 11, 14, t);
  const move = (side) =>
    t > 14
      ? "touch"
      : t > 8 + side
        ? "down"
        : attack > 0.55 && Math.floor(t / 2) % 2 === side
          ? "strike"
          : "guard";
  actor(s, pos, 52, false, t, move(0));
  actor(s, 240 - pos, 52, true, t + 0.23, move(1));
  if (attack > 0.7)
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4;
      s.line(
        120 + Math.cos(a) * 4,
        83 + Math.sin(a) * 4,
        120 + Math.cos(a) * 18,
        83 + Math.sin(a) * 18,
        "#fffca9",
      );
    }
  for (let i = 0; i < 16; i++)
    s.rect(
      (t * 23 + i * 47) % 240,
      116 - ((t * 9 + i * 17) % 84),
      2,
      2,
      "#ffe582",
    );
  const left = t < 3 ? 80 : 33,
    right = t < 1 ? 80 : t < 5 ? 52 : 27;
  s.rect(9, 15, 94, 9, ink)
    .rect(137, 15, 94, 9, ink)
    .rect(11, 17, left, 5, "#ffe763")
    .rect(229 - right, 17, right, 5, "#68faff");
  s.text("KAI", 10, 5, "#fff9d4", { shadow: ink });
  s.text("REN", 212, 5, "#fff9d4", { shadow: ink });
  s.text(
    String(Math.max(0, 14 - Math.floor(t))).padStart(2, "0"),
    114,
    12,
    "#fffedf",
    { shadow: ink },
  );
  if (t >= 6 && t < 10) say(s, "KAI", "REMEMBER OUR FIRST RULE?", 114);
  if (t >= 10 && t < 14) say(s, "REN", "WE WALK HOME TOGETHER.", 114);
  if (t >= 14) {
    star(s, 120, 88, "#ffffff", 5);
    s.panel(96, 28, 48, 18, { ink, frame: peach, fill: ink });
    s.text("DRAW", 109, 34, "#ffe477");
  }
  return s;
}

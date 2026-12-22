import { screen, rng, stamp, wave, slide, star } from "./art.mjs";
const dark = "#0c322c",
  mid = "#286249",
  pale = "#88af57",
  glow = "#d7ed87";
const p = { 1: dark, 2: mid, 3: pale, 4: glow };
function ruins() {
  const s = screen(),
    r = rng(278);
  s.rect(0, 0, 240, 160, pale).ellipse(145, 47, 41, 41, glow);
  for (let i = 0; i < 65; i++)
    s.rect(240 * r(), r() * 48, 2 + r() * 23, 2, r() < 0.4 ? glow : pale);
  for (let x = 0; x < 240; x += 13) {
    const y = 64 + r() * 18;
    s.rect(x, y, 14, 60, mid).rect(x + 4, y - 7, 5, 9, mid);
    for (let j = 0; j < 6; j++)
      s.rect(x + 2 + (j % 2) * 5, y + 4 + Math.floor(j / 2) * 5, 2, 2, pale);
  }
  for (let x of [23, 186, 204, 50]) {
    const y = x === 186 ? 24 : 42;
    s.rect(x, y, 12, 60, mid)
      .rect(x - 1, y, 14, 5, mid)
      .rect(x + 2, y + 6, 2, 14, pale);
    for (let j = 0; j < 4; j++)
      s.rect(x - 1, y + 12 + j * 9, 14, 2, mid).rect(
        x,
        y + 11 + j * 9,
        12,
        1,
        pale,
      );
  }
  // Utility lines and suspended rails
  for (let j = 0; j < 3; j++)
    for (let i = 0; i < 240; i++)
      s.set(i, 5 + j * 5 + 23 * wave(i - 15, 400), mid);
  for (let i = 0; i < 160; i++)
    s.ellipse(
      r() * 240,
      90 + r() * 20,
      3 + r() * 10,
      2 + r() * 12,
      r() < 0.6 ? mid : dark,
    );
  for (let [x, w, h] of [
    [0, 35, 100],
    [216, 27, 120],
    [0, 17, 133],
    [194, 52, 56],
  ]) {
    const y = 120 - h;
    s.rect(x, y, w, h, dark).rect(x + 4, y + 3, w - 9, h - 3, mid);
    for (let j = 6; j < h; j += 11)
      for (let i = 3; i < w - 4; i += 9)
        s.rect(x + i, y + j, 6, 7, dark).rect(
          x + i,
          y + j,
          6,
          2,
          r() < 0.4 ? pale : mid,
        );
    s.rect(x - 3, y, w + 5, 3, dark);
  }
  for (let x of [9, 48, 206, 221]) {
    s.rect(x, 0, 5, 120, dark).rect(x + 1, 0, 1, 114, pale);
    for (let j = 13; j < 110; j += 29)
      s.rect(x - 1, j, 7, 7, dark).rect(x - 1, j + 1, 7, 2, mid);
  }
  for (let i = 0; i < 300; i++) {
    const x = 240 * r(),
      y = r() * 19 + 23 * Math.pow(Math.abs(x - 120) / 120, 3);
    s.ellipse(x, y - 12, 3 + r() * 4, 2 + r() * 4, [mid, dark, dark][i % 3]);
    if (i % 7 === 0) {
      s.rect(x, y, 1, 8 + r() * 16, mid);
      s.rect(x - 1, y + 5, 4, 3, dark);
    }
  }
  s.rect(0, 114, 240, 46, mid).rect(0, 114, 240, 6, pale);
  for (let i = 0; i < 135; i++)
    s.rect(r() * 240, 120 + r() * 40, r() * 17, 1, i % 3 ? pale : dark);
  for (let i = 0; i < 500; i++) {
    let x = r() * 240,
      y = 110 + r() * 55;
    if (Math.abs(x - 120) > 66 || y > 148)
      s.rect(
        x,
        y,
        2 + r() * 5,
        3 + r() * 5,
        [glow, pale, mid, dark, dark][i % 5],
      );
  }
  return s;
}
const base = ruins();
const shell =
  "...111111111111111.../..14444444444444431../.1433333333333333331./.1434444444444444331./.1431111111111111331./113122222222222221311/131211111111111112131/131111111111111111131/121111111111111111121/121111111111111111121/111111111111111111111/.1211111111111111121./.1221111111111111221./..12233333333333221../...111111111111111...";
const body =
  "...111111111.../..13333333331../.1344444444431./.1433333333321./.1433111113321./.1433122213321./.1233111113321./..12233333221../...111111111...";
function heart(s, x, y, k) {
  stamp(
    s,
    x,
    y,
    ".11.11./1441441/1444441/1444441/.14441./..141../...1...",
    p,
    k,
  );
}
export function frame(t) {
  const s = base.clone();
  const x = slide(28, 99, 0, 6, t),
    walk = t < 6,
    bob = walk ? Math.round(wave(t, 0.6) * 2) : Math.round(wave(t, 2)),
    blink = t % 3.5 < 0.24;
  for (let i = 0; i < 16; i++)
    s.rect(
      (80 + i * 23 + t * 5) % 240,
      35 + ((t * 9 + i * 17) % 65),
      2,
      2,
      glow,
    );
  s.ellipse(x, 130, 29, 5, dark);
  for (let d of [-1, 1]) {
    const foot = x + d * (12 + (walk ? 6 * wave(t, 1.2) : 0));
    const y = 119 + (walk ? Math.min(0, d * wave(t, 1.2) * 6) : 0);
    s.rect(foot - 6, y - 6, 12, 16, dark)
      .rect(foot - 4, y - 2, 8, 6, mid)
      .rect(foot - 7, y + 4, 17, 7, dark)
      .rect(foot - 4, y + 5, 12, 3, pale);
    s.rect(x + d * 24 - 5, 95 + bob, 10, 18, dark).rect(
      x + d * 24 - 3,
      97 + bob,
      5,
      10,
      pale,
    );
  }
  stamp(s, x - 22, 91 + bob, body, p, 3);
  s.line(x - 6, 50 + bob, x - 10, 34 + bob, dark).line(
    x - 5,
    50 + bob,
    x - 9,
    34 + bob,
    dark,
  );
  s.ellipse(x - 10, 34 + bob, 5, 5, dark).ellipse(x - 10, 34 + bob, 3, 3, glow);
  stamp(s, x - 31, 47 + bob, shell, p, 3);
  for (let i of [-9, 14])
    s.rect(x + i, 69 + bob + 4 * blink, 5, blink ? 2 : 10, glow);
  // A second signal answers
  s.rect(159, 99, 25, 28, dark)
    .rect(161, 101, 21, 18, pale)
    .rect(163, 103, 17, 14, mid)
    .rect(166, 121, 12, 3, pale);
  s.rect(170, 91, 3, 9, dark);
  const on = t > 8 && t % 2 < 1.4;
  star(s, 171, 90, on ? glow : mid, on ? 7 : 3);
  if (t > 9) heart(s, 165, 103, 2);
  if (t > 12) {
    heart(s, x - 5, 101 + bob, 2);
    heart(s, 128, 31 + wave(t, 2) * 3, 3);
    for (let i = 0; i < 8; i++)
      star(
        s,
        72 + i * 18,
        32 + ((i * 13) % 33),
        glow,
        1 + Math.round(wave(t + i, 2)),
      );
  }
  return s;
}

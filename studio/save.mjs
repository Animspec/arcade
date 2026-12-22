import {
  screen,
  gradient,
  pine,
  rng,
  stamp,
  slide,
  wave,
  star,
  say,
  clamp,
} from "./art.mjs";
const night = "#100e32",
  light = "#fffdb8";
function valley() {
  const s = screen(),
    r = rng(67);
  gradient(s, "#171144", "#6349d0", 0, 49);
  gradient(s, "#6349d0", "#ff9287", 49, 92);
  gradient(s, "#ff9287", "#581b80", 92, 160);
  for (let i = 0; i < 120; i++) s.set(r() * 240, r() * 63, "#c2bcff");
  for (let i = 0; i < 40; i++)
    s.rect(
      240 * r() - 18,
      40 + r() * 48,
      3 + r() * 37,
      1 + r() * 2,
      i % 3 ? "#b365c6" : "#ff9ba9",
    );
  for (let i = 4; i >= 0; i--)
    s.ellipse(
      77,
      43,
      22 + i * 2,
      22 + i * 2,
      ["#fff9c8", "#fcd5de", "#ee9be3", "#b681ec", "#8b64e3"][i],
    );
  s.ellipse(70, 36, 11, 10, "#fffde5")
    .rect(45, 53, 36, 2, "#ffc5dd")
    .rect(58, 57, 14, 1, "#ffc5dd");
  for (let i = 0; i < 3; i++) {
    const c = ["#814bb3", "#543794", "#33296b"][i];
    for (let x = 0; x < 240; x++) {
      const y =
        72 + i * 13 - 16 * wave(x + i * 15, 90) - 6 * wave(x, 27) - r() * 4;
      s.rect(x, y, 1, 117 - y, c);
      if (i === 2 && x % 3 === 0) pine(s, x, y, 4 + r() * 12, c);
    }
  }
  // The keep on the ridge
  for (let i = 0; i < 13; i++) {
    let x = 110 + i * 9,
      y = 72 + Math.abs(i - 6) * 2 + r() * 7;
    s.rect(x, y, 13, 116 - y, "#21194d").rect(x, y, 3, 26, "#503279");
  }
  for (const [x, y, w] of [
    [137, 53, 13],
    [153, 39, 15],
    [173, 48, 12],
    [146, 62, 28],
    [122, 70, 13],
    [187, 66, 11],
    [162, 57, 11],
  ]) {
    s.rect(x, y, w, 84 - y, "#161744")
      .rect(x, y, 3, 84 - y, "#493284")
      .rect(x - 1, y, w + 2, 3, "#9462c4")
      .rect(x, y + 4, w, 1, "#34276d");
    const m = Math.floor(x + w / 2);
    if (w < 20) {
      for (let j = 0; j < 20; j++) {
        const a = Math.ceil((j * w) / 33);
        s.rect(m - a, y - 20 + j, a * 2 + 1, 1, "#1b1546").rect(
          m - a,
          y - 20 + j,
          2,
          1,
          "#d15a9c",
        );
      }
      s.rect(m, y - 27, 1, 10, night)
        .rect(m + 1, y - 27, 7, 4, "#ff6360")
        .rect(m + 7, y - 26, 4, 3, "#b72c66");
    }
    for (let i = x + 3; i < x + w - 1; i += 5)
      for (let j = y + 7; j < 82; j += 8)
        s.rect(i, j, 2, 4, r() > 0.25 ? "#ffe788" : "#8f4885");
  }
  // Lake, reflection and pines
  for (let i = 0; i < 200; i++)
    s.rect(
      r() * 105,
      104 + r() * 17,
      2 + r() * 11,
      1,
      i % 3 ? "#4f8ab3" : "#ec90cd",
    );
  for (let j = 0; j < 15; j++)
    s.rect(70 + r() * 10, 104 + j, 3 + r() * 13, 1, "#ffda90");
  for (let i = 0; i < 40; i++)
    pine(s, r() * 240, 125, 8 + r() * 19, "#142148", "#145571");
  for (let i = 0; i < 9; i++)
    for (const d of [0, 1])
      pine(
        s,
        d ? 240 - i * 6 : i * 5,
        124,
        90 - i * 8 + r() * 17,
        night,
        "#283b66",
      );
  for (const [x, y] of [
    [16, 103],
    [174, 101],
    [203, 111],
  ]) {
    s.rect(x, y, 26, 22, "#361e49")
      .rect(x + 2, y, 2, 21, "#81416b")
      .rect(x + 7, y + 4, 9, 10, "#ff893e")
      .rect(x + 8, y + 5, 7, 8, light)
      .rect(x + 11, y + 4, 1, 10, "#682040")
      .rect(x + 7, y + 8, 9, 1, "#682040");
    for (let j = 0; j < 14; j++)
      s.rect(
        x + 11 - j,
        y - 14 + j,
        6 + j * 2,
        1,
        j % 3 ? "#651e56" : "#a03761",
      ).rect(x + 10 - j, y - 14 + j, 3, 1, "#ff8877");
  }
  for (let j = 0; j < 8; j++)
    for (let x = 0; x < 255; x += 15) {
      const a = x - (j % 2) * 7,
        y = 122 + j * 6;
      s.rect(a, y, 15, 6, night)
        .rect(a + 1, y, 14, 5, r() > 0.5 ? "#453370" : "#342657")
        .rect(a + 2, y, 9, 1, "#7753a1");
    }
  for (let i = 0; i < 400; i++) {
    const x = r() * 240,
      y = 117 + r() * 43;
    if (Math.abs(x - 115) > 20 + (y - 114) * 1.5)
      s.rect(
        x,
        y,
        2,
        1 + r() * 4,
        ["#0d1836", "#006b73", "#119485", "#44c58d", "#e4bf56"][i % 5],
      );
  }
  return s;
}
const world = valley();
const traveler =
  "......11111...../....113333311.../...13333344431../...13334454431../..133444444331../..133311111131../..131111121111../..111161116111../...1116111611.../..133111111331../...1344444431.../..13333333311.../..13773337171.../.133773377171.../.133337337711.../1333317117711.../1133117111711.../..1111111111....";
const pal = {
  1: night,
  2: "#765680",
  3: "#c72e4c",
  4: "#ff5641",
  5: "#ffb14b",
  6: light,
  7: "#462355",
};
export function frame(t) {
  const s = world.clone(),
    clock = Math.min(t, 9);
  for (let i = 0; i < 8; i++)
    star(
      s,
      (i * 67 + 23) % 234,
      7 + ((i * 19) % 43),
      "#fffde4",
      Math.round(1 + wave(clock + i * 0.35, 3)),
    );
  for (let i = 0; i < 24; i++)
    s.rect(
      (i * 47 + clock * 8) % 240,
      78 + ((i * 11) % 59) + wave(clock + i * 0.25, 3) * 4,
      2,
      2,
      i % 3 ? "#ffcd60" : "#ffffbf",
    );
  const x = slide(15, 122, 0, 4, t),
    step = t < 4 ? Math.floor(t * 6) % 2 : 0;
  s.ellipse(x, 141, 17, 3, night);
  s.rect(x - 9 - step * 3, 136, 7, 5, night).rect(
    x + 2 + step * 2,
    136 - step,
    7,
    5,
    night,
  );
  stamp(s, x - 16, 101 + step, traveler, pal, 2);
  s.rect(x + 13, 104, 2, 36, "#7f422e");
  const spark = 4 + wave(t, 1.5);
  s.ellipse(x + 14, 103, spark + 2, spark + 2, "#ff8a48").ellipse(
    x + 14,
    103,
    spark,
    spark,
    light,
  );
  star(s, x + 14, 103, "#ffffee", 7);
  if (t >= 4 && t < 8.7) say(s, "ELDER", "WHAT HAPPENS WHEN YOU LOG OFF?", 65);
  if (t >= 9) {
    const mix = clamp((t - 9) / 2);
    for (let i = 0; i < s.d.length; i += 4) {
      let m = (s.d[i] + s.d[i + 1] + s.d[i + 2]) / 3;
      if (
        s.d[i] > 210 &&
        s.d[i + 1] > 120 &&
        Math.abs(((i / 4) % 240) - 138) < 9 &&
        Math.abs(Math.floor(i / 960) - 103) < 10
      )
        continue;
      for (let j = 0; j < 3; j++) s.d[i + j] += (m - s.d[i + j]) * mix;
    }
  }
  if (t >= 11 && t < 15)
    say(s, "THE LAST LANTERN", "I STAY AWAKE FOR YOU.", 65);
  if (t >= 15)
    say(
      s,
      "BEFORE YOU GO",
      t < 16 ? "  SAVE      LEAVE THE LIGHT ON" : "+ LEAVE THE LIGHT ON",
      65,
    );
  if (t >= 17)
    for (let i = 0; i < 3; i++)
      s.rect([24, 182, 211][i], [108, 106, 116][i], 7, 8, light);
  return s;
}

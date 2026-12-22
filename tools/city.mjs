import { Stage, gradient, rng, star } from "../studio/art.mjs";
import { writeFileSync } from "node:fs";
const W = 800,
  H = 420,
  b = 344,
  s = new Stage(W, H),
  r = rng(45);
gradient(s, "#080721", "#1c1045", 0, 119);
gradient(s, "#1c1045", "#612078", 119, 261);
gradient(s, "#612078", "#eb447c", 261, b);
gradient(s, "#271249", "#080719", b, H);
for (let i = 0; i < 410; i++) {
  const x = r() * W,
    y = r() * 288;
  const c = ["#6e4ea1", "#dfbbee", "#9952c5", "#b683d4", "#64549f"][i % 5];
  if (i % 21 === 0) star(s, x, y, i % 2 ? "#fc88f0" : "#8a8bff", 1 + r() * 1.5);
  else s.set(x, y, c);
}
for (let i = 0; i < 4; i++) {
  const x = [122, 675, 60, 578][i],
    y = [72, 51, 164, 113][i];
  for (let j = 0; j < 22; j++)
    s.set(x + j, y - Math.floor(j * 0.5), j < 5 ? "#ba91f3" : "#4c287f");
}
for (let i = 0; i < 72; i++) {
  const x = r() * W,
    y = r() * 99 + 158;
  for (let k = 0; k < 6; k++)
    s.rect(
      x + Math.floor(r() * 18),
      y + k * 2,
      r() * 48,
      2,
      k < 4 ? "#522076" : "#702784",
    );
}
for (let j = 0; j < 4; j++)
  for (let x = -10; x < W;) {
    const w = 7 + Math.round(r() * (15 + 6 * j)),
      y = Math.floor(
        222 +
          35 * j -
          r() * 54 -
          85 * Math.pow(Math.abs(x - 400) / 400, 3) * r(),
      );
    const c = ["#4b1c70", "#321555", "#211043", "#100c2e"][j];
    s.rect(x, y, w, b - y, c)
      .rect(x + 2, y - 5, 7, 6, c)
      .rect(x + 1, y, 1, b - y, "#462061");
    if (r() > 0.5) {
      s.rect(x + 4, y - 20, 1, 18, c).rect(x + 4, y - 21, 1, 2, "#ff5791");
    }
    if (j > 0 && r() < 0.55)
      s.rect(x + 2, y, w - 4, 1, j % 2 ? "#972881" : "#44419a");
    for (let a = x + 3; a < x + w - 2; a += 4)
      for (let v = y + 4; v < b - 4; v += 5)
        if (r() < 0.55)
          s.rect(
            a,
            v,
            2,
            2,
            ["#46328d", "#32317b", "#713490", "#62247f", "#dc418c", "#3183aa"][
              Math.floor(r() * 6)
            ],
          );
    if (j === 2 && r() < 0.6) {
      s.rect(x + w - 5, y + 8, 3, 37, "#352968");
      for (let v = 0; v < 37; v += 4)
        s.rect(x + w - 5, y + 8 + v, 3, 3, r() < 0.6 ? "#ea408a" : "#50c3ee");
    }
    x += w - 1;
  }
s.rect(0, b, W, 2, "#a03ea0");
for (let i = -17; i <= 17; i++)
  s.line(400 + i * 27, b + 2, 400 + i * 64, H, "#482064");
for (let y of [349, 355, 363, 375, 393, 417]) s.rect(0, y, W, 1, "#482263");
writeFileSync("public/city.png", s.toCanvas().toBuffer("image/png"));

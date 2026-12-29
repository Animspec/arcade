import { Stage, rng } from "./kit/tiles-lib.mjs";
export { Stage, rng };
export const W = 240,
  H = 160,
  screen = () => new Stage(W, H);
export const clamp = (x) => Math.min(1, Math.max(0, x));
export const wave = (t, period = 1) => Math.sin((t * Math.PI * 2) / period);
export const slide = (x, y, a, b, t) =>
  Math.round(x + (y - x) * clamp((t - a) / (b - a)));
export function gradient(s, top, bottom, y0 = 0, y1 = s.h) {
  const rgb = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
  const a = rgb(top),
    b = rgb(bottom);
  for (let y = y0; y < y1; y++)
    s.rect(
      0,
      y,
      s.w,
      1,
      "#" +
        a
          .map((c, i) =>
            Math.round(c + ((b[i] - c) * (y - y0)) / (y1 - y0))
              .toString(16)
              .padStart(2, "0"),
          )
          .join(""),
    );
}
export function star(s, x, y, c, r = 2) {
  s.rect(x - r, y, 2 * r + 1, 1, c).rect(x, y - r, 1, 2 * r + 1, c);
}
export function stamp(s, x, y, rows, pal, k = 1, flip = false) {
  rows
    .trim()
    .split("/")
    .forEach((row, j) =>
      [...row].forEach((c, i) => {
        if (pal[c])
          s.rect(
            x + (flip ? row.length - i - 1 : i) * k,
            y + j * k,
            k,
            k,
            pal[c],
          );
      }),
    );
}
export function say(s, top, bottom = "", y = 120) {
  s.panel(9, y, 222, 33, {
    ink: "#080a24",
    frame: "#a3a7d0",
    lit: "#ffffff",
    fill: "#181636",
  });
  s.text(top, 18, y + 7, "#ffde78");
  s.text(bottom, 18, y + 19, "#fffcef");
}
export function pine(s, x, y, h, c, lit) {
  s.rect(x - 1, y - h, 3, h, c);
  for (let j = 1; j <= h; j++) {
    const w = Math.floor((j * (0.64 + (j % 8) * 0.055)) / 4);
    s.rect(x - w, y - h + j, w * 2 + 1, 1, c);
    if (lit && j % 8 > 3) s.rect(x + w - 1, y - h + j, 2, 1, lit);
  }
}

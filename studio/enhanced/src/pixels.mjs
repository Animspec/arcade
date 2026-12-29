import { GLYPHS } from "../kit/font.mjs";
export const W = 384,
  H = 216,
  R = Math.round,
  S = Math.sin,
  C = Math.cos,
  T = 2 * Math.PI,
  sat = (x) => Math.min(1, Math.max(0, x)),
  ease = (x) => sat(x) ** 2 * (3 - 2 * sat(x)),
  lerp = (a, b, k) => a + (b - a) * k,
  rand = (i) => {
    let v = S(i * 43.757 + 7) * 38721;
    return v - Math.floor(v);
  },
  N = "#110f27",
  K = "#080c1b",
  I = "#fff6d8",
  F = "#ffbf48",
  A = "#64fff2",
  M = "#ff5067",
  V = "#735db1";
export function pen(g) {
  g.imageSmoothingEnabled = false;
  function box(x, y, w, h, c) {
    g.fillStyle = c;
    g.fillRect(R(x), R(y), R(w), R(h));
  }
  function oval(x, y, r, h, c) {
    x = R(x);
    y = R(y);
    r = R(r);
    h = R(h);
    g.fillStyle = c;
    for (let j = -h; j <= h; j++) {
      let w = R(r * Math.sqrt(1 - (j / (h + 0.25)) ** 2));
      g.fillRect(x - w, y + j, w * 2 + 1, 1);
    }
  }
  function line(x, y, X, Y, c, w = 1) {
    const n = Math.ceil(Math.max(1, Math.abs(X - x), Math.abs(Y - y)));
    g.fillStyle = c;
    for (let i = 0; i <= n; i++)
      g.fillRect(
        R(x + ((X - x) * i) / n) - Math.floor(w / 2),
        R(y + ((Y - y) * i) / n) - Math.floor(w / 2),
        w,
        w,
      );
  }
  function poly(c, ...p) {
    let ys = p.filter((v, i) => i % 2);
    g.fillStyle = c;
    for (
      let y = Math.floor(Math.min(...ys));
      y <= Math.ceil(Math.max(...ys));
      y++
    ) {
      let xs = [];
      for (let i = 0; i < p.length; i += 2) {
        const j = (i + 2) % p.length;
        if (p[i + 1] > y !== p[j + 1] > y)
          xs.push(
            R(p[i] + ((y - p[i + 1]) * (p[j] - p[i])) / (p[j + 1] - p[i + 1])),
          );
      }
      xs.sort((a, b) => a - b);
      for (let i = 1; i < xs.length; i += 2)
        g.fillRect(xs[i - 1], y, xs[i] - xs[i - 1] + 1, 1);
    }
  }
  function star(x, y, r, c = I) {
    r = R(r);
    box(x - r, y, 2 * r + 1, 1, c);
    box(x, y - r, 1, 2 * r + 1, c);
    if (r > 3) box(x - 1, y - 1, 3, 3, c);
  }
  function grad(a, b, y = 0, h = H) {
    let q = g.createLinearGradient(0, y, 0, y + h);
    q.addColorStop(0, a);
    q.addColorStop(1, b);
    box(0, y, W, h, q);
  }
  function glow(x, y, r, c, strength = 0.55) {
    let q = g.createRadialGradient(x, y, 0, x, y, r);
    q.addColorStop(0, c);
    q.addColorStop(1, c + "00");
    g.save();
    g.globalAlpha *= strength;
    box(x - r, y - r, 2 * r, 2 * r, q);
    g.restore();
  }
  function panel(x, y, w, h, c = A, b = N) {
    box(x, y + 2, w, h - 4, K);
    box(x + 2, y, w - 4, h, K);
    box(x + 1, y + 2, w - 2, h - 4, c);
    box(x + 2, y + 1, w - 4, h - 2, c);
    box(x + 2, y + 3, w - 4, h - 6, b);
    box(x + 3, y + 2, w - 6, h - 4, b);
  }
  function txt(str, x, y, c = I, k = 1, align = 0) {
    str = String(str).toUpperCase();
    x = R(x - (str.length * 6 - 1) * align * k);
    y = R(y);
    for (let a of str) {
      const bits =
        GLYPHS[a] ||
        {
          ".": "0000606000",
          "!": "00005f0000",
          ":": "0000240000",
          ",": "0000a06000",
          " ": "0000000000",
        }[a];
      if (!bits) throw Error(a);
      for (let i = 0; i < 5; i++) {
        let n = parseInt(bits.slice(i * 2, i * 2 + 2), 16);
        for (let j = 0; j < 7; j++)
          if ((n >> j) & 1) box(x + i * k, y + j * k, k, k, c);
      }
      x += 6 * k;
    }
  }
  return { box, oval, line, poly, star, grad, glow, panel, txt };
}

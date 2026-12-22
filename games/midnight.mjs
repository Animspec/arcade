import { effects, createCanvas } from "./effects.mjs";
import { screen, star, rng, wave } from "./art.mjs";
export const type = "demo",
  title = "After Midnight";
export const instructions =
  "Mix a late-night transmission. Switch effects with 1, 2 and 3. Change the palette or drift speed. Press Space to freeze the picture and try another color on the same frame.";
export const modes = ["plasma", "gridhorizon", "tunnel"];
export const names = ["Plasma", "Horizon", "Tunnel"];
const lines = ["THE CITY SLEEPS", "A SIGNAL RISES", "WE ARE NOT ALONE"];
export const colors = {
  Sunset: ["#090623", "#26125e", "#753ac8", "#ff468a", "#ffda78", "#fffadc"],
  Glacier: ["#030b27", "#18266f", "#006abb", "#10dbde", "#bdfff7", "#ffffff"],
  Jungle: ["#090d1e", "#142d4f", "#0c796e", "#7be461", "#ffe949", "#fffbe1"],
};
function ramp(stops) {
  const rgb = stops.map((c) =>
    [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)),
  );
  return Array.from({ length: 256 }, (_, i) => {
    const u = (i * 5) / 255,
      k = Math.min(4, Math.floor(u));
    return [...rgb[k].map((a, j) => a + (rgb[k + 1][j] - a) * (u - k)), 255];
  });
}
const ramps = Object.fromEntries(
  Object.entries(colors).map(([name, v]) => [name, ramp(v)]),
);
const surfaces = [2, 1, 1].map((n) => createCanvas(240 * n, 160 * n));
function signal(s, t, c) {
  const corners = [];
  for (let i = 0; i < 4; i++) {
    const angle = (i * Math.PI) / 2 + t;
    corners.push([120 + 34 * Math.cos(angle), 78 + 12 * Math.sin(angle)]);
  }
  for (let i = 0; i < 4; i++) {
    const [x, y] = corners[i];
    const col = y > 78 ? c[5] : c[3];
    s.line(x, y, ...corners[(i + 1) % 4], c[4])
      .line(x, y, 120, 39, col)
      .line(x, y, 120, 117, col);
    star(s, x, y, c[5], 2);
  }
  star(s, 120, 78, c[5], 4);
}
export function draw(t, { mode = 0, palette = "Sunset" } = {}) {
  const surface = surfaces[mode],
    ctx = surface.getContext("2d", { willReadFrequently: true });
  const { width, height } = surface;
  ctx.fillStyle = "black";
  ctx.fillRect(0, 0, width, height);
  const layer = {
    type: modes[mode],
    speed: mode === 2 ? 0.32 : 1,
    scale: 12,
    rings: 14,
  };
  effects[layer.type].draw(
    ctx,
    { width, height },
    { t, amplitude: 0.6 },
    layer,
    { bg: "black", fg: "white", accent: "white" },
  );
  const data = ctx.getImageData(0, 0, width, height).data,
    factor = width / 240;
  const c = colors[palette],
    r = ramps[palette],
    s = screen();
  for (let y = 0; y < 160; y++)
    for (let x = 0; x < 240; x++) {
      const grey = data[(y * width + x) * 4 * factor];
      let val = grey;
      if (mode === 1) val = y < 90 ? y * 1.36 + grey * 0.5 : 12 + grey * 0.76;
      if (mode === 2)
        val = 16 + grey * 0.84 + Math.max(0, 65 - Math.hypot(x - 120, y - 80));
      s.d.set(r[Math.min(255, Math.floor(val))], (y * 240 + x) * 4);
    }
  const random = rng(47);
  for (let i = 0; i < 62; i++) {
    const x = (240 + random() * 240 - ((t * (4 + (i % 9))) % 240)) % 240,
      y = 20 + random() * (mode === 1 ? 65 : 118);
    if (mode !== 1 || Math.abs(x - 120) > 30)
      star(s, x, y, c[(i % 3) + 3], i % 11 === 0 ? 1 : 0);
  }
  if (mode === 1) {
    for (let i = 0; i < 30; i++) {
      const x = i * 8,
        h = 4 + random() * Math.max(0, Math.abs(x - 120) - 20) * 0.35;
      s.rect(x, 90 - h, 8, h, c[0]);
      for (let j = 3; j < h - 3; j += 4)
        s.rect(x + 2, 89 - j, 3, 1, c[1 + (i % 3)]);
    }
  } else signal(s, t, c);
  s.rect(0, 0, 240, 17, c[0]).rect(0, 143, 240, 17, c[0]);
  s.text("00:00 / AFTER MIDNIGHT", 7, 5, c[5]);
  s.text("0" + (mode + 1) + " / " + names[mode], 162, 5, c[4]);
  s.text(lines[mode], 7, 148, c[4]);
  for (let i = 0; i < 32; i++) {
    const h =
      2 +
      Math.round(5 * (1 + wave(t + i * 0.08, 1.7) * wave(t + i * 0.14, 1.24)));
    s.rect(138 + i * 3, 157 - h, 2, h, c[2 + (i % 3)]);
  }
  return s;
}
export const frame = (t) => draw(t, { mode: Math.min(2, Math.floor(t / 6)) });

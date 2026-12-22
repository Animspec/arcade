// Console tables and applyPalette extracted from AnimSpec Skills trailer.mjs, Apache-2.0. See NOTICE.
const EGA = ["#000000", "#0000aa", "#00aa00", "#00aaaa", "#aa0000", "#aa00aa", "#aa5500", "#aaaaaa", "#555555", "#5555ff", "#55ff55", "#55ffff", "#ff5555", "#ff55ff", "#ffff55", "#ffffff"].map((h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)));
const DMG = [[0x0f, 0x38, 0x0f], [0x30, 0x62, 0x30], [0x8b, 0xac, 0x0f], [0x9b, 0xbc, 0x0f]];
/** Consoles: picture size, pixel shape (W:H of one pixel), palette rule, and the trailer's own UI colours. */
export const CONSOLES = {
  gameboy: { w: 160, h: 144, par: "1:1", palette: "dmg", ui: { bg: "#0f380f", ink: "#9bbc0f", accent: "#8bac0f", dim: "#306230" } },
  genesis: { w: 320, h: 224, par: "1:1", palette: "rgb9", ui: { bg: "#000024", ink: "#ffffff", accent: "#ffdb00", dim: "#4848b6" } },
  snes: { w: 256, h: 224, par: "8:7", palette: "rgb15", ui: { bg: "#100828", ink: "#f8f8f8", accent: "#f8c018", dim: "#6050a8" } },
  dos: { w: 320, h: 200, par: "5:6", palette: "ega", ui: { bg: "#0000aa", ink: "#ffffff", accent: "#ffff55", dim: "#55ffff" } },
};
/** The console's palette rule, in place: Game Boy maps brightness to 4 greens; Genesis keeps 3 bits a channel; SNES 5
 *  bits a channel; DOS the nearest of the 16 EGA colours. */
export function applyPalette(st, rule) {
  const d = st.d, q = (v, n) => Math.round((Math.round((v / 255) * n) * 255) / n);
  for (let o = 0; o < d.length; o += 4) { if (d[o + 3] === 0) continue; const r = d[o], g = d[o + 1], b = d[o + 2];
    if (rule === "dmg") { const t = DMG[Math.min(3, Math.floor((0.299 * r + 0.587 * g + 0.114 * b) / 64))]; d[o] = t[0]; d[o + 1] = t[1]; d[o + 2] = t[2]; }
    else if (rule === "rgb9") { d[o] = q(r, 7); d[o + 1] = q(g, 7); d[o + 2] = q(b, 7); }
    else if (rule === "rgb15") { d[o] = q(r, 31); d[o + 1] = q(g, 31); d[o + 2] = q(b, 31); }
    else if (rule === "ega") { let best = EGA[0], bd = Infinity; for (const c of EGA) { const e = (c[0] - r) ** 2 * 0.3 + (c[1] - g) ** 2 * 0.59 + (c[2] - b) ** 2 * 0.11; if (e < bd) { bd = e; best = c; } } d[o] = best[0]; d[o + 1] = best[1]; d[o + 2] = best[2]; } }
  return st;
}

// Extract the largest connected opaque sprite in each atlas cell. A grid
// identifies the character, but never slices across a planted foot or ponytail.
import { createCanvas, loadImage } from "@napi-rs/canvas";
export async function sheets(id, cols = 4, rows = cols) {
  const image = await loadImage("masters/" + id + ".png");
  const w = image.width,
    h = image.height,
    ctx = createCanvas(w, h).getContext("2d");
  ctx.drawImage(image, 0, 0);
  const raw = ctx.getImageData(0, 0, w, h);
  const visited = new Uint8Array(w * h),
    stack = new Int32Array(w * h),
    cells = [];
  for (let i = 0; i < w * h; i++) {
    if (visited[i] || raw.data[4 * i + 3] < 104) continue;
    let tail = 1,
      left = w,
      top = h,
      right = 0,
      bottom = 0;
    stack[0] = i;
    visited[i] = 1;
    for (let j = 0; j < tail; j++) {
      const n = stack[j],
        x = n % w,
        y = Math.floor(n / w);
      left = Math.min(x, left);
      right = Math.max(x, right);
      top = Math.min(y, top);
      bottom = Math.max(y, bottom);
      for (const m of [
        n - 1,
        n + 1,
        n + w,
        n - w,
        n + w + 1,
        n - w - 1,
        n - w + 1,
        n + w - 1,
      ]) {
        if (!visited[m] && raw.data[m * 4 + 3] >= 104) {
          visited[m] = 1;
          stack[tail++] = m;
        }
      }
    }
    if (tail < 500) continue;
    const ix =
      Math.floor(((left + right) * cols) / (2 * w)) +
      cols * Math.floor(((top + bottom) * rows) / (2 * h));
    if ((cells[ix]?.size || 0) > tail) continue;
    const cw = right - left + 1,
      ch = bottom - top + 1;
    const g = createCanvas(cw, ch).getContext("2d"),
      a = g.createImageData(cw, ch);
    const soles = [];
    for (const n of stack.subarray(0, tail)) {
      const x = (n % w) - left,
        y = Math.floor(n / w) - top,
        j = (x + y * cw) * 4;
      for (let k = 0; k < 3; k++) a.data[j + k] = raw.data[n * 4 + k];
      a.data[j + 3] = 255;
      if (y > ch * 0.94) soles.push(x);
    }
    g.putImageData(a, 0, 0);
    cells[ix] = {
      image: g.canvas,
      w: cw,
      h: ch,
      foot: (Math.min(...soles) + Math.max(...soles)) / 2,
      size: tail,
    };
  }
  console.log(
    id,
    w,
    h,
    cells.map(({ w, h, foot }) => [w, h, Math.round(foot)].join("/")).join(" "),
  );
  if (cells.filter(Boolean).length !== cols * rows)
    throw Error("Check " + id + " layout");
  return cells;
}
if (process.argv[1].endsWith("/register.mjs"))
  for (const key of process.argv.slice(2))
    await sheets(key, ["owl", "bot"].includes(key) ? 3 : 4);

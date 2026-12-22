// Generated from AnimSpec 1.1.1 (Apache-2.0) by tools/browser-kit.mjs.
// See NOTICE-animspec.txt. The host supplies a monochrome palette.
export function createCanvas(width,height){
  const el=document.createElement('canvas')
  el.width=width
  el.height=height
  return el
}
const num=(l,k,d)=>l[k]??d, TAU=2*Math.PI
const rgbOfColour=c=>c==='black'?[0,0,0]:[255,255,255]
export const effects={
plasma:{draw(ctx, d, f, l, p) {
            // One grey value per 8×8 block, computed into a small off-screen image and
            // scaled up with a single nearest-neighbour draw. Pixel-identical to filling
            // each block separately, at one drawing operation instead of tens of thousands.
            const sc = num(l, "scale", 11), sp = num(l, "speed", 1.2), t = f.t * sp, bs = 8;
            const cols = Math.ceil(d.width / bs), rows = Math.ceil(d.height / bs);
            const off = createCanvas(cols, rows), octx = off.getContext("2d");
            const img = octx.createImageData(cols, rows);
            // Spec 028: under a profile the greys run from the background to the ink.
            const named = p.bg === "black" || p.bg === "white", lo = rgbOfColour(p.bg), hi = rgbOfColour(p.fg);
            for (let j = 0; j < rows; j++) {
                const y = (j * bs) / d.height;
                for (let i = 0; i < cols; i++) {
                    const x = (i * bs) / d.width;
                    const v = Math.sin(x * sc + t) + Math.sin(y * sc * 0.9 - t) + Math.sin((x + y) * sc * 0.7 + t) + Math.sin(Math.hypot(x - 0.5, y - 0.5) * sc * 1.4 - t * 1.6);
                    const b = Math.min(1, ((v + 4) / 8) * (0.7 + 0.5 * f.amplitude));
                    const g = Math.round(b * 255), o = (j * cols + i) * 4;
                    if (named) {
                        img.data[o] = g;
                        img.data[o + 1] = g;
                        img.data[o + 2] = g;
                    }
                    else
                        for (let c = 0; c < 3; c++)
                            img.data[o + c] = Math.round(lo[c] + (hi[c] - lo[c]) * b);
                    img.data[o + 3] = 255;
                }
            }
            octx.putImageData(img, 0, 0);
            const smoothing = ctx.imageSmoothingEnabled;
            ctx.imageSmoothingEnabled = false;
            ctx.drawImage(off, 0, 0, cols * bs, rows * bs);
            ctx.imageSmoothingEnabled = smoothing;
        }},
gridhorizon:{draw(ctx, d, f, l, p) {
            const sp = num(l, "speed", 1);
            const hy = d.height * 0.56, vpx = d.width / 2;
            // The sun pulses with loudness; the grid and horizon follow the clock only.
            const sr = Math.min(d.width, d.height) * 0.16 * (0.85 + 0.3 * f.amplitude), scy = hy - sr * 0.9;
            ctx.save();
            ctx.beginPath();
            ctx.arc(vpx, scy, sr, 0, TAU);
            ctx.clip();
            ctx.fillStyle = p.accent;
            ctx.fillRect(vpx - sr, scy - sr, sr * 2, sr * 2);
            ctx.fillStyle = p.bg;
            for (let i = 1; i < 6; i++) {
                const yy = scy + sr * (i / 5);
                ctx.fillRect(vpx - sr, yy, sr * 2, Math.max(1, sr * 0.04 * i));
            }
            ctx.restore();
            ctx.strokeStyle = p.accent;
            ctx.lineWidth = 1;
            const N = 14;
            for (let i = 1; i <= N; i++) {
                const k = ((i / N) + f.t * 0.15 * sp) % 1;
                const yy = hy + (d.height - hy) * (k * k);
                ctx.globalAlpha = 0.25 + 0.55 * k;
                ctx.beginPath();
                ctx.moveTo(0, yy);
                ctx.lineTo(d.width, yy);
                ctx.stroke();
            }
            ctx.globalAlpha = 1;
            for (let i = -8; i <= 8; i++) {
                const bx = vpx + (i / 8) * d.width * 0.9;
                ctx.beginPath();
                ctx.moveTo(vpx, hy);
                ctx.lineTo(bx, d.height);
                ctx.stroke();
            }
            ctx.beginPath();
            ctx.moveTo(0, hy);
            ctx.lineTo(d.width, hy);
            ctx.stroke();
        }},
tunnel:{draw(ctx, d, f, l, p) {
            const N = Math.round(num(l, "rings", 20)), sp = num(l, "speed", 1);
            const cx = d.width / 2, cy = d.height / 2, maxR = Math.hypot(cx, cy);
            ctx.strokeStyle = p.accent;
            ctx.lineWidth = 2;
            for (let i = 0; i < N; i++) {
                const k = ((i / N) + f.t * 0.25 * sp * (0.6 + 0.6 * f.amplitude)) % 1;
                const r = k * k * maxR;
                ctx.globalAlpha = 0.15 + 0.7 * (1 - k);
                ctx.beginPath();
                ctx.arc(cx, cy, r, 0, TAU);
                ctx.stroke();
            }
            ctx.lineWidth = 1;
            for (let s = 0; s < 12; s++) {
                const a = (s / 12) * TAU + f.t * 0.4 * sp;
                ctx.globalAlpha = 0.2;
                ctx.beginPath();
                ctx.moveTo(cx, cy);
                ctx.lineTo(cx + Math.cos(a) * maxR, cy + Math.sin(a) * maxR);
                ctx.stroke();
            }
            ctx.globalAlpha = 1;
        }}
}

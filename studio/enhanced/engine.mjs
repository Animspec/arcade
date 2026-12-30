import { createCanvas, loadImage } from "@napi-rs/canvas";
import { drawSpec, validateAnimSpec, registerPlugin } from "animspec";
import forge, { plugins, eventsCrossed } from "@animspec/forge";
import { loadSprite } from "@animspec/forge/node";
import { readdirSync } from "node:fs";
import { createHash } from "node:crypto";
import assert from "node:assert/strict";
import { W, H } from "./src/pixels.mjs";
import { scene } from "./src/stage.mjs";
import { step, start, auto } from "./src/state.mjs";
registerPlugin(forge);
const assets = {},
  defs = {},
  layers = {},
  values = Float64Array.of(0);
export const packs = {},
  digest = (b) => createHash("sha256").update(b).digest("hex");
for (let id of readdirSync("assets")) {
  const pack = loadSprite("assets/" + id, id);
  packs[id] = pack;
  Object.assign(defs, pack.assets);
  assets[id] = await loadImage(pack.images[id]);
  layers[id] = pack.layer;
}
const cue = (id, event) =>
  eventsCrossed(packs[id].clip, 0, 2000).find(
    (e) => e.name === "custom:" + event,
  ).timeMs / 1000;
export const cues = {
  launch: cue("mira-cast", "launch"),
  shield: cue("mira-guard", "shield"),
  touch: cue("kai-peace", "touch"),
  hit: cue("kai-jab", "hit"),
  deliver: cue("pip-post", "deliver"),
};
assert.equal(cues.hit, cue("ren-block", "brace"));
assert.equal(cues.hit, cue("ren-jab", "hit"));
assert.equal(cues.touch, cue("ren-peace", "touch"));
const surface = () => createCanvas(W, H).getContext("2d"),
  bg = surface(),
  fg = surface(),
  out = surface();
const plate = await loadImage("masters/places.png");
export function timeline(id) {
  const a = start(id),
    states = [];
  for (let i = 0; i < 432; i++) {
    while (a.n < Math.floor((i * 30) / 24)) step(a, auto(a), cues);
    states.push(structuredClone(a));
  }
  assert(a.win, id + " demo failed");
  return states;
}
export function paint(a, index, { hud = true } = {}) {
  const t = index / 24;
  const actors = scene(bg, fg, plate, a, t, cues, false, hud).map(
    ({ id, x, y, flip, scale, opacity, startMs }) => ({
      ...layers[id],
      x: x / W,
      y: y / H,
      flip: flip ? "x" : "none",
      scale,
      opacity,
      startMs,
    }),
  );
  function img(name, c) {
    assets[name] = c.canvas;
    defs[name] = {
      width: W,
      height: H,
      sha256: digest(c.getImageData(0, 0, W, H).data),
    };
    return {
      type: "image",
      asset: name,
      drive: "none",
      fit: "none",
      smoothing: "nearest",
    };
  }
  const list = [img("place", bg), ...actors, img("lights", fg)];
  const spec = {
    plugins,
    pixelMode: true,
    background: "black",
    layers: list,
    assets: Object.fromEntries(list.map((l) => [l.asset, defs[l.asset]])),
  };
  const v = validateAnimSpec(spec);
  if (!v.valid || v.errors.length || v.dropped.length)
    throw Error(JSON.stringify([v.errors, v.dropped]));
  drawSpec(
    out,
    { width: W, height: H },
    { index, t, values, spectrum: values, amplitude: 0.5, energy: 0 },
    v.spec,
    {
      assets,
      creative: true,
      reducedFlicker: true,
      seed: 92,
      onLayerError: (_, e) => {
        throw e;
      },
    },
  );
  return out;
}

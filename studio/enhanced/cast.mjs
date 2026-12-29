import { createCanvas, loadImage } from "@napi-rs/canvas";
import { createHash } from "node:crypto";
import { writeFileSync, mkdirSync } from "node:fs";
import { pen, S, C, T, R, N, K, I, A, F, V, M } from "./src/pixels.mjs";
function build(id, poses, events = [], loop = true) {
  let dir = "source/" + id;
  mkdirSync(dir, { recursive: true });
  const sourceHashes = poses.map(([, g], i) => {
    let png = g.canvas.toBuffer("image/png");
    writeFileSync(dir + "/clean_" + String(i).padStart(3, "0") + ".png", png);
    return createHash("sha256").update(png).digest("hex");
  });
  const spec = {
    schema: "forge-frame-selection/v2",
    start: 0,
    endExclusive: poses.length,
    sourceIndices: poses.map((_, i) => i),
    sourceHashes,
    durations_ms: poses.map(([n]) => n),
    loopPolicy: loop ? "cycle" : "oneshot",
    events: events.map(([name, atMs]) => ({ name: "custom:" + name, atMs })),
  };
  writeFileSync(dir + ".json", JSON.stringify(spec, null, 2));
}

const clips = {};
function clip(id, w, h, draw, steps, events = [], loop = true) {
  if (
    process.argv.length > 2 &&
    !process.argv.slice(2).some((n) => id.startsWith(n))
  )
    return;
  const terms =
    typeof steps === "number" ? Array.from({ length: steps }, () => 85) : steps;
  const frames = terms.map((ms, i) => {
    const c = createCanvas(w, h).getContext("2d");
    c.translate(w / 2, h - 4);
    draw({ ...pen(c), g: c }, (T * i) / terms.length, i);
    const d = c.getImageData(0, 0, w, h).data;
    for (let j = 3; j < d.length; j += 4)
      if (d[j] && [0, w - 1].includes(((j - 3) / 4) % w))
        throw Error(id + " cropped");
    return [ms, c];
  });
  build(id, frames, events, loop);
  clips[id] = [w / 2, h - 4];
}
function pip(p, t, mode, i) {
  const { box: b, oval: o, line: l, poly: q } = p;
  const run = mode === "run",
    jump = mode === "rise" || mode === "fall",
    land = mode === "land",
    yes = mode === "post";
  const foot = run ? S(t) : 0,
    lift = run
      ? -R(3 * Math.abs(C(t)))
      : jump
        ? -4
        : land
          ? [5, 3, 0, -2, 0][i]
          : R(S(t)),
    y = -29 + lift;
  const dark = "#184276",
    blue = "#218fe4",
    teal = "#52eef2",
    red = "#f34443";
  for (let k of [-1, 1]) {
    let x = R(k * (5 + foot * 7)),
      v = run ? -Math.max(0, R(k * C(t) * 7)) : jump ? (k > 0 ? -5 : -1) : 0;
    if (jump) x = k * 11;
    l(k * 4, y + 13, x, v - 4, N, 6);
    l(k * 4, y + 13, x, v - 4, dark, 3);
    b(x - 5, v - 7, 11, 7, N);
    b(x - 3, v - 5, 8, 4, F);
    b(x - 4, v - 2, 9, 1, red);
  }
  // Canvas mail satchel, windswept scarf and a little brass aerial
  b(-16, y + 2, 10, 14, N);
  b(-14, y + 3, 8, 11, "#ac4a33");
  b(-14, y + 4, 7, 3, F);
  for (let j = 0; j < 19; j++) {
    let h = y + 4 + S(t + j * 0.39) * 2 + (run ? 0 : j * 0.28);
    b(-10 - j, h, 2, 5, N);
    b(-10 - j, h + 1, 2, 3, j % 7 ? red : F);
  }
  b(-10, y, 21, 17, N);
  b(-8, y + 1, 17, 14, blue);
  b(-6, y + 4, 13, 9, dark);
  b(-4, y + 5, 9, 6, I);
  l(-4, y + 5, 0, y + 8, red);
  l(0, y + 8, 4, y + 5, red);
  let tip = yes || jump ? -6 : run ? S(t) * 4 : 2;
  for (let k of [-1, 1]) {
    let u = k === -1 ? -11 - R(foot * 5) : 13 + R(foot * 5),
      v = y + 10 + tip * k;
    if (yes && k === 1) {
      u = 19;
      v = y - 9 + R(3 * S(t));
    }
    if (jump) {
      u = k * 18;
      v = y + 1;
    }
    l(9 * k, y + 6, u, v, N, 7);
    l(9 * k, y + 6, u, v, teal, 4);
    o(u, v, 4, 4, N);
    o(u, v, 3, 3, F);
  }
  b(-10, y + 1, 21, 4, red);
  b(-6, y + 1, 12, 1, F);
  l(-4, y - 16, -6 + R(S(t)), y - 23, N, 2);
  o(-6 + R(S(t)), y - 23, 3, 3, N);
  o(-6 + R(S(t)), y - 23, 2, 2, F);
  p.panel(-15, y - 20, 31, 23, teal, dark);
  b(-12, y - 19, 24, 4, blue);
  b(-9, y - 19, 12, 2, I);
  b(-10, y - 16, 24, 16, K);
  b(-8, y - 15, 20, 2, "#23335a");
  for (let x of [-4, 7]) {
    if (yes) {
      l(x - 1, y - 7, x + 1, y - 10, A, 2);
      l(x + 1, y - 10, x + 3, y - 7, A, 2);
    } else b(x, y - 11, 3, mode === "idle" && i === 6 ? 1 : 6, A);
  }
  b(-17, y - 13, 5, 9, N);
  b(-16, y - 12, 4, 6, F);
  b(13, y - 15, 5, 4, red);
}
for (const [name, n, dur, ev, loop] of [
  ["idle", 10, 130, [], true],
  [
    "run",
    10,
    52,
    [
      ["foot", 0],
      ["foot", 260],
    ],
    true,
  ],
  ["rise", 6, 75],
  ["fall", 6, 75],
  ["land", 5, 46, [["puff", 0]]],
  ["post", 10, 94, [["deliver", 376]]],
]) {
  clip(
    "pip-" + name,
    72,
    68,
    (p, t, i) => pip(p, t, name, i),
    Array(n).fill(dur),
    ev,
    !!loop,
  );
}

import { sheets } from "./src/register.mjs";
for (const name of ["kai", "ren", "mira", "owl", "bot", "nova"]) {
  if (process.argv.length > 2 && !process.argv.slice(2).includes(name))
    continue;
  const owl = name === "owl";
  const frames = await sheets(name, owl || name === "bot" ? 3 : 4);
  const scale =
    { kai: 132, ren: 132, nova: 89, bot: 62, mira: 96 }[name] / frames[0].h;
  const seq = (move, indices, times, events = [], cycle = false) => {
    const id = name + "-" + move,
      w = 200,
      h = 160;
    const list = indices.map((j, i) => {
      let { image, w: sw, h: sh, foot } = frames[j];
      const c = createCanvas(w, h).getContext("2d");
      const z = owl ? 0.335 : scale;
      let x = R(w / 2 - z * (owl ? sw / 2 : foot)),
        y = h - 4 - R(sh * z);
      if (owl) y += R([0, 0, 0, 0, 0, 23, 57, 34, 0][j] * z);
      if (name === "bot" || (name === "nova" && move === "run"))
        x = R(w / 2 - (sw * z) / 2);
      if (owl) y -= 20;
      c.imageSmoothingQuality = "high";
      c.drawImage(image, x, y, R(sw * z), R(sh * z));
      return [typeof times === "number" ? times : times[i], c];
    });
    build(id, list, events, cycle);
    clips[id] = [100, 156];
  };
  if (name === "kai" || name === "ren") {
    seq("idle", [0, 1, 0, 2], [240, 160, 210, 140], [], true);
    seq(
      "jab",
      [2, 3, 4, 5, 6, 7, 11, 2, 0],
      [120, 150, 150, 80, 145, 90, 120, 140, 100],
      [["hit", 500]],
    );
    seq(
      "block",
      [0, 2, 9, 8, 10, 11, 2, 0],
      [200, 150, 150, 145, 135, 175, 150, 100],
      [["brace", 500]],
    );
    seq("lower", [0, 2, 12, 13], [230, 125, 350, 900]);
    seq("peace", [13, 12, 14, 15], [230, 295, 475, 800], [["touch", 1000]]);
  } else if (name === "mira") {
    seq("idle", [0, 1, 2, 3, 2, 1], 158, [], true);
    seq(
      "cast",
      [4, 5, 6, 7, 6, 5, 0],
      [200, 130, 160, 190, 125, 130, 180],
      [["launch", 330]],
    );
    seq("guard", [8, 9, 10, 11, 10, 9, 8], 173, [["shield", 346]]);
    seq("heal", [12, 13, 14, 15, 12], 210, [["heal", 420]]);
    seq("free", [12, 13, 14, 13, 14], 330);
  } else if (owl) {
    seq(
      "fly",
      [0, 1, 2, 3, 4, 5, 6, 7, 8, 1],
      [120, 90, 80, 75, 80, 100, 140, 110, 90, 90],
      [["down", 545]],
      true,
    );
  } else if (name === "bot") {
    seq("patrol", [0, 1, 2, 1], 125, [], true);
    seq("warn", [3, 4, 3], [190, 160, 150], [["alarm", 0]]);
    seq("attack", [5, 4, 1], [175, 130, 250]);
    seq("stun", [6, 7, 6], 120);
    seq("fall", [6, 7, 8], [80, 140, 340]);
  } else {
    seq("idle", [0, 1, 0, 2], 190, [], true);
    seq(
      "run",
      [4, 5, 6, 7, 8, 9, 10, 11],
      73,
      [
        ["foot", 0],
        ["foot", 292],
      ],
      true,
    );
    seq("guard", [1, 2], [115, 300]);
    seq("punch", [13, 13, 12, 0], [80, 90, 115, 100], [["hit", 0]]);
    seq("cross", [14, 14, 1, 0], [65, 90, 130, 90], [["hit", 0]]);
    seq("hurt", [3, 2, 1], 99);
    seq("win", [1, 0, 15], [115, 115, 930], [["win", 230]]);
  }
}

writeFileSync(
  "source/list",
  Object.entries(clips)
    .map(([id, anchor]) => id + " " + anchor)
    .join("\n") + "\n",
);

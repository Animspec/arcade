import {
  pen,
  W,
  H,
  N,
  K,
  I,
  A,
  F,
  V,
  M,
  rand,
  R,
  S,
  C,
  T,
  sat,
  ease,
  lerp,
} from "./pixels.mjs";
import { roofs, mail, threat, duel } from "./state.mjs";
export function scene(bg, fg, plate, a, t, cues, live = false, hud = true) {
  const b = pen(bg),
    g = pen(fg),
    cast = [],
    n = a.n;
  const actor = (id, x, y, start = 0, flip = false, scale = 1, opacity = 1) => {
    if (x < 0 || x > W || y < 0 || y > H || opacity <= 0) return;
    cast.push({
      id,
      x: R(x),
      y: R(y),
      flip,
      scale,
      startMs: Math.max(0, Math.min(Math.floor(t * 1000), R(start * 1000))),
      opacity,
    });
  };
  const since = t - (a.finish ?? 1e5) / 30;
  const id = a.id;
  const cam =
    id === "sky"
      ? Math.min(910, Math.max(0, R(a.x * 1.36 - 110)))
      : id === "metro"
        ? Math.max(0, R(a.x * 1.66 - 115))
        : 0;
  bg.clearRect(0, 0, W, H);
  fg.clearRect(0, 0, W, H);
  const i = ["round", "sky", "metro", "bloom"].indexOf(id);
  const dx = i === 1 ? cam / 5 : i === 2 ? cam / 4 : 0;
  const sw = plate.width / 2,
    sh = plate.height / 2;
  bg.imageSmoothingEnabled = true;
  bg.drawImage(
    plate,
    Math.floor((i % 2) * sw) + 2,
    Math.floor(i / 2) * Math.floor(sh) + 3,
    Math.floor(sw) - 4,
    Math.floor(sh) - 6,
    -R(dx),
    0,
    W + (i === 1 ? 184 : i === 2 ? 164 : 0),
    H,
  );
  bg.imageSmoothingEnabled = false;
  function tag(txt, y, c = F) {
    const w = txt.length * 6 + 22;
    g.panel(192 - w / 2, y, w, 21, c);
    g.txt(txt, 192, y + 7, I, 1, 0.5);
  }
  function bar(x, y, w, value, c) {
    g.box(x - 1, y - 1, w + 2, 9, K);
    g.box(x, y, w, 7, "#512653");
    g.box(x, y, w * sat(value), 7, c);
    g.box(x, y, w * sat(value), 2, I);
  }
  function blast(x, y, dt, c, r = 29) {
    if (dt < 0 || dt > 0.4) return;
    const h = dt / 0.4;
    g.glow(x, y, r * (1 - h) + 10, c, 0.73 * (1 - h));
    for (let j = 0; j < 13; j++) {
      let k = (T * j) / 13,
        d = (j % 2 ? 0.68 : 1) * r * (0.5 + h),
        u = C(k) * d,
        v = S(k) * d;
      g.line(
        x + u * h,
        y + v * h + 13 * h * h,
        x + u,
        y + v + 13 * h * h,
        j % 2 ? I : c,
        h < 0.25 ? 2 : 1,
      );
    }
  }
  function wheel(x, y, r, t, c) {
    for (let j = 0; j < 48; j++) {
      const k = (T * j) / 48 + t,
        u = x + r * C(k),
        v = y + r * S(k);
      if (j % 6 === 0) g.star(u, v, 3, c);
      else g.box(u, v, 1, 1, I);
    }
  }
  if (id === "round") {
    // Mountain terrace and polished planks
    b.grad("#3d1c44", "#170f31", 157, 59);
    for (let x = -24; x < 420; x += 24) {
      b.box(x, 141, 3, 21, N);
      b.line(x, 157, x + (x - 192) * 0.9, 216, K, 2);
    }
    b.box(0, 140, W, 3, N);
    b.box(0, 157, W, 2, F);
    for (let y = 166; y < 216; y += 13) {
      b.box(0, y, W, 2, K);
      b.box(0, y + 2, W, 1, "#794057");
    }
    for (let j = 0; j < 128; j++)
      b.box(
        192 + S(j * 22) * rand(j) * 115,
        158 + rand(j + 12) * 56,
        4 + rand(j + 7) * 15,
        1,
        "#ffa05750",
      );
    for (let x of [28, 356]) {
      b.box(x, 0, 2, 55, N);
      b.glow(x, 62, 38, M);
      b.oval(x, 62, 11, 16, N);
      b.oval(x, 62, 9, 14, M);
      b.box(x - 6, 50, 7, 25, "#ff873c");
      b.box(x - 5, 45, 11, 4, N);
      b.box(x - 5, 75, 11, 4, N);
      b.star(x, 62, 4, I);
      b.line(x, 78, x + S(t * 5) * 3, 90, F, 2);
    }
    for (let j = 0; j < 43; j++) {
      let x = (j * 67 + 23 * t) % 390,
        y = (j * 53 + 13 * t + 8 * S(j + t * 2)) % 216;
      b.line(x, y, x + R(3 * C(t * 5 + j)), y + 1, j % 3 ? "#ed484b" : F, 2);
    }
    const k = duel.findIndex((s) => t < s + 0.71 && t >= s - 0.5);
    const h = t - (duel[k] ?? -9);
    const reach = ease((h + 0.4) / 0.4) - ease((h - 0.14) / 0.5);
    const left =
      113 + (k === 1 ? 15 : 40) * reach + 23 * ease((t - 10.5) / 2.6);
    const right =
      271 - (k === 1 ? 46 : 15) * reach - 23 * ease((t - 10.5) / 2.6);
    for (const j of [0, 1]) {
      const name = j ? "ren" : "kai",
        x = j ? right : left;
      b.oval(x, 181, 47, 6, "#0d0925bc");
      let move = "idle",
        start = 0;
      if (k >= 0) {
        move = k % 2 === j ? "jab" : "block";
        start = duel[k] - cues.hit;
      } else if (a.truce && t >= 13) {
        move = "peace";
        start = 13;
      } else if (t >= 8 + j) {
        move = "lower";
        start = 8 + j;
      }
      actor(name + "-" + move, x, 182, start, !!j);
    }
    if (k >= 0) blast(k === 1 ? 156 : 229, 83, h, k === 1 ? A : F, 37);
    if (a.truce && t >= 13 + cues.touch) {
      g.glow(194, 79, 22, F);
      g.star(194, 79, 6 + S(t * 5) * 2, I);
      wheel(194, 79, 18 + 4 * S(t * 6), t, F);
    }
    if (!hud) return cast;
    g.panel(9, 7, 151, 26, M);
    g.panel(224, 7, 151, 26, A);
    g.txt("KAI", 16, 12, I);
    g.txt("REN", 368, 12, I, 1, 1);
    bar(16, 22, 137, t < duel[1] ? 1 : 0.41, M);
    bar(231, 22, 137, t < duel[0] ? 1 : t < duel[2] ? 0.65 : 0.34, A);
    g.panel(165, 5, 54, 31, F);
    g.txt(
      String(Math.max(0, 14 - Math.floor(t))).padStart(2, "0"),
      192,
      14,
      I,
      2,
      0.5,
    );
    if (live && k >= 0 && h >= 0 && h < 0.56) {
      tag(a.choices[k] ? "ON TIME" : "MISSED", 189, a.choices[k] ? A : M);
    } else if (live && t < 5.7) {
      const j = a.choices.length;
      const opt = ["JAB", "BLOCK", "JAB"][j] || "BOW";
      tag(
        a.pending
          ? "LOCKED  " + ["", "JAB", "BLOCK", "BOW"][a.pending]
          : "PRESS  " + opt,
        189,
        j === 1 ? A : F,
      );
      g.box(
        135,
        210,
        114 * sat((duel[j] - t) / (j ? 2.1 : 1.5)),
        2,
        j === 1 ? A : F,
      );
    } else if (t >= 6 && t < 10)
      tag("KAI   /   REMEMBER OUR FIRST RULE?", 189, M);
    else if (t >= 10 && t < 13)
      tag(
        live
          ? a.pending
            ? "LOCKED  " + ["", "JAB", "BLOCK", "BOW"][a.pending]
            : "YOUR CHOICE   /   JAB   BLOCK   BOW"
          : "REN   /   WE WALK HOME TOGETHER.",
        189,
        A,
      );
    if (a.end) tag(a.end, 189);
  } else if (id === "sky") {
    const X = (x) => R(x * 1.36) - cam,
      Y = (y) => R(y + 47);
    for (let j = 0; j < 6; j++) {
      const x = ((j * 67 + 18 * t) % 480) - 46,
        y = 36 + 9 * S(j + t * 2) + j * 4;
      b.line(x - 4, y, x, y + R(S(t * 6 + j) * 3), N);
      b.line(x, y + R(S(t * 6 + j) * 3), x + 4, y, N);
    }
    for (let j = 0; j < 11; j++) {
      let x = j * 86 - R(cam * 0.26),
        y = 157 + 25 * S(j * 8);
      b.box(x, y, 54, 90, "#dda784");
      b.poly("#b75c45", x - 7, y + 1, x + 27, y - 18, x + 61, y + 1);
      for (let k = 0; k < 3; k++)
        b.box(x + 6 + k * 15, y + 7, 8, 12, "#a8827c");
    }
    roofs.forEach(([u, v, w], j) => {
      const x = X(u),
        y = Y(v),
        len = R(w * 1.36);
      b.box(x, y, len, 90, N);
      b.box(x + 3, y + 3, len - 6, 90, "#c18575");
      b.box(x + 3, y + 3, len - 6, 16, "#a14844");
      for (let k = 0; k < 35; k++)
        b.box(
          x + 5 + rand(k + j * 17) * (len - 16),
          y + 20 + rand(k * 126) * 60,
          8,
          3,
          "#d39371",
        );
      for (let k = 0; k < 3; k++) {
        b.box(x + 3, y + 7 + k * 3, len - 6, 1, "#ed6341");
        for (let l = 4; l < len - 6; l += 8)
          b.box(x + l + (k % 2) * 2, y + 7 + k * 3, 2, 3, "#732e38");
      }
      b.box(x - 3, y - 1, len + 6, 7, N);
      b.box(x - 1, y, len + 2, 4, "#ff682d");
      b.box(x, y, len, 1, I);
      for (let k = 2; k < len - 5; k += 9) b.box(x + k, y + 3, 5, 2, F);
      for (let k = 12; k < len - 19; k += 48) {
        b.box(x + k - 2, y + 24, 18, 32, "#bb715a");
        b.box(x + k, y + 26, 14, 26, "#775f79");
        b.box(x + k + 6, y + 27, 2, 25, "#ad9091");
        b.box(x + k, y + 35, 14, 2, "#ad9091");
        b.box(x + k - 3, y + 50, 20, 4, "#ea6436");
        b.box(x + k - 4, y + 24, 22, 2, "#b64638");
        for (let a of [-4, 15]) b.box(x + k + a, y + 29, 3, 18, "#806571");
        for (let l = 0; l < 8; l++)
          b.oval(
            x + k + l * 2,
            y + 49 + S(l * 7) * 2,
            2,
            2,
            l % 2 ? "#517a39" : "#83a841",
          );
      }
      if (j < 6) {
        b.box(x + len - 10, y - 32, 2, 32, N);
        for (let l = 0; l < 15; l++)
          b.box(
            x + len - 8 + l,
            y - 31 + S(t * 6 + l * 0.45) * 1.5,
            1,
            10 - l * 0.3,
            l % 5 ? M : F,
          );
      }
    });
    mail.forEach((j, k) => {
      if ((a.bag >> k) & 1) return;
      let [u, v] = roofs[j],
        x = X(u + 46),
        y = Y(v - 32) + S(t * 4 + j) * 3;
      b.glow(x, y, 28, F);
      b.panel(x - 13, y - 9, 26, 18, F, I);
      for (let d of [-1, 1]) b.line(x + d * 11, y - 7, x, y + 1, M, 2);
      b.star(x + 15, y - 10, 4, F);
    });
    let px = X(897),
      py = Y(108);
    b.panel(px - 13, py - 41, 30, 41, F, "#c21d47");
    b.box(px - 9, py - 36, 21, 5, N);
    b.txt("POST", px + 2, py - 24, I, 1, 0.5);
    let x = X(a.x),
      y = Y(a.y);
    if (a.ground) b.oval(x, y, 18, 3, "#29193499");
    const landed = n - a.land < 6,
      mode = a.win
        ? "post"
        : a.ground
          ? landed
            ? "land"
            : a.walk
              ? "run"
              : "idle"
          : a.vy < 0
            ? "rise"
            : "fall";
    const start =
      ({ post: a.finish, land: a.land, rise: a.take, fall: a.fall }[mode] ||
        0) / 30;
    actor("pip-" + mode, x, Math.min(y, H), start, a.face < 0);
    for (const e of a.events.slice(-4)) {
      const dt = t - e.n / 30;
      if (e.name === "coin") blast(X(e.x), Y(e.y), dt, F);
      if (e.name === "land" && dt < 0.27)
        for (let d of [-1, 1])
          b.oval(X(e.x) + d * (11 + dt * 51), Y(e.y) - 4, 6 - dt * 18, 2, I);
    }
    if (!hud) return cast;
    g.panel(9, 9, 93, 23, A);
    g.txt(
      "MAIL  " + mail.filter((_, i) => (a.bag >> i) & 1).length + " / 3",
      20,
      17,
    );
    g.panel(301, 9, 74, 23, F);
    g.txt("LIFE " + a.hp, 338, 17, I, 1, 0.5);
    if (a.win && since >= cues.deliver) {
      const v = since - cues.deliver;
      for (let k = 0; k < 3; k++) {
        let u = px + v * (k - 1) * 28 - 14 * v,
          z = py - 45 - 38 * v - 10 * S(v * 4 + k);
        g.panel(u - 8, z, 17, 11, M, I);
        g.line(u - 6, z + 2, u, z + 6, M);
        g.line(u, z + 6, u + 6, z + 2, M);
      }
    }
    if (a.end && since > 0.4) tag(a.end, 51);
    else if (a.x >= 877 && a.bag !== 7) tag("MISSING MAIL  /  GO BACK", 47);
  } else if (id === "metro") {
    const X = (x) => R(x * 1.66) - cam;
    // Elevated platform, passing train and harbor rain
    b.grad("#302554", "#16142d", 148, 68);
    for (let j = -3; j < 18; j++) {
      const x = j * 58 - (cam % 58);
      b.line(x, 149, x - 34, 216, K, 2);
      b.box(x, 143, 3, 8, N);
      b.box(x, 154, 39, 3, F);
    }
    for (let y = 162; y < 216; y += 15) {
      b.box(0, y, W, 1, "#73457b");
      b.box(0, y + 1, W, 2, N);
    }
    for (let k = 0; k < 92; k++) {
      let x = rand(k + 6) * 384,
        y = rand(k) * 58 + 156;
      b.box(x, y, rand(k + 65) * 22, 1, k % 3 ? "#267bab" : "#a02169");
    }
    for (let j = 0; j < 6; j++) {
      let x = 40 + 180 * j - cam;
      b.box(x, 41, 6, 114, K);
      b.box(x, 42, 2, 108, V);
      b.panel(x - 27, 35, 61, 20, A);
      b.txt("LINE 0" + ((j % 2) + 1), x + 3, 42, A, 1, 0.5);
      b.glow(x + 2, 49, 22, A, 0.22);
    }
    if (a.win && since > 0.36) {
      let u = R(405 - (since - 0.36) * 137);
      for (let j = 0; j < 5; j++) {
        let x = u + j * 170;
        b.panel(x, 79, 169, 71, "#cc81de", "#464679");
        b.box(x + 6, 89, 157, 4, "#151b38");
        b.box(x + 6, 137, 157, 6, N);
        b.box(x + 9, 125, 150, 2, F);
        for (const w of [33, 100, 136]) b.oval(x + w, 147, 9, 5, K);
        b.box(x + 3, 84, 162, 4, M);
        for (let l = 0; l < 5; l++) {
          b.panel(x + 6 + 32 * l, 96, 25, 23, "#302859", "#547ba0");
          b.box(x + 10 + 32 * l, 100, 17, 3, "#82aacc");
          b.box(x + 19 + 32 * l, 98, 2, 20, "#3b4f7d");
        }
        b.box(x + 4, 128, 161, 6, A);
      }
    }
    for (let j = 0; j < 55; j++) {
      let x = (23 * j + 1400 - ((60 * t) % 500)) % 430,
        y = (52 * j + t * 182) % 216;
      b.line(x, y, x - 2, y + 5, "#c7e4ff75");
    }
    for (const f of a.fallen) {
      const dt = t - f.n / 30;
      if (dt < 0.65) {
        actor(
          "bot-fall",
          X(f.x) + f.face * dt * 38,
          172 + f.i * 9 - 12 * S(dt * 6),
          f.n / 30,
          f.face > 0,
          1,
          sat((0.65 - dt) * 4),
        );
        blast(X(f.x), 139, dt, F);
      }
    }
    for (const u of a.bots) {
      const x = X(u.x),
        y = 171 + 9 * u.i;
      if (x > W + 40 || x < -40) continue;
      let isHit = n - u.attack < 9;
      const id = u.stun
        ? "stun"
        : u.wind
          ? "warn"
          : isHit
            ? "attack"
            : "patrol";
      const anchor = u.stun
        ? n - (9 - u.stun)
        : u.wind
          ? n - (15 - u.wind)
          : isHit
            ? u.attack
            : 0;
      b.oval(x, y, 25, 5, "#0b081fba");
      actor("bot-" + id, x, y, anchor / 30, u.x > a.x);
      if (hud && x < W) {
        bar(x - 12, y - 74, 24, u.hp / (u.i === 2 ? 4 : 3), u.wind ? F : M);
        if (u.wind) {
          g.glow(x, y - 86, 14, M);
          g.txt("!", x, y - 96, F, 2, 0.5);
        }
      }
    }
    let x = X(a.x);
    b.oval(x, 180, 34, 6, "#0a081ccb");
    const mode = a.win
      ? "win"
      : n - a.hurt < 8
        ? "hurt"
        : a.guard
          ? "guard"
          : n - a.punch < 12
            ? a.combo % 3 === 0
              ? "cross"
              : "punch"
            : a.walk
              ? "run"
              : "idle";
    const start =
      ({ punch: a.punch, cross: a.punch, win: a.finish, hurt: a.hurt }[mode] ||
        0) / 30;
    actor("nova-" + mode, x, 180, start, a.face < 0);
    if (a.guard) {
      g.glow(x + a.face * 20, 132, 38, A, 0.28);
      wheel(x, 132, 46, t * 1.8, A);
    }
    for (const e of a.events.slice(-3))
      if (e.name === "hit") blast(X(e.x), 136, t - e.n / 30, F, 29);
    if (!hud) return cast;
    g.panel(9, 7, 132, 25, M);
    g.txt("NOVA", 17, 12, F);
    bar(16, 21, 118, a.hp / 8, M);
    g.panel(250, 7, 125, 25, A);
    g.txt(
      "B" + a.zone + "   " + String(a.score).padStart(5, "0") + " PTS",
      312,
      16,
      I,
      1,
      0.5,
    );
    if (a.end) tag(a.end, 190);
    else if (!a.bots.length) tag("NEXT PLATFORM   /   GO RIGHT", 190);
    else if (a.combo > 1) tag(a.combo + " HITS", 190);
  } else {
    // Spirit pool
    const x = 272 + R(6 * S(t * 2)),
      y = 155 + R(6 * S(t * 4)) - (a.win ? R(ease(since / 3) * 29) : 0);
    for (let j = 0; j < 72; j++) {
      const u = (j * 57 + t * 7) % 384,
        v = (j * 43 + 340 - ((t * 8) % 196)) % 190;
      b.star(u, v, j % 4 === 0 ? 1 : 0, j % 3 ? F : I);
    }
    for (let j = 0; j < 35; j++)
      b.box(
        (j * 97 + 6 * S(t * 3 + j)) % 384,
        155 + rand(j) * 43,
        rand(j + 9) * 18,
        1,
        "#94f7ff80",
      );
    b.oval(80, 155, 68, 11, N);
    b.oval(80, 152, 68, 9, "#327478");
    b.oval(80, 151, 62, 8, "#408787");
    b.oval(80, 151, 35, 5, "#14314f");
    b.glow(x, y - 60, 98, a.win ? F : "#a044fb", 0.55);
    let age = t - (a.begin ?? -999) / 30;
    let act = ["idle", "cast", "guard", "heal"][a.action];
    const mira = a.win && since > 0.45 ? "free" : age < 1.32 ? act : "idle";
    actor(
      "mira-" + mira,
      79,
      155,
      mira === "free"
        ? a.finish / 30 + 0.45
        : mira === "idle"
          ? 0
          : a.begin / 30,
    );
    actor("owl-fly", x, y + 24);
    if (!a.win) {
      for (let i = 0; i < 8; i++) {
        let ang = (T * i) / 8 + t;
        b.star(x + C(ang) * 78, y - 65 + S(ang) * 40, 3, "#ff95fb");
      }
    }
    if (a.action === 1 && age > cues.launch) {
      let v = (age - cues.launch) / 0.55;
      if (v <= 1)
        for (let i = 10; i >= 0; i--) {
          let u = sat(v - i * 0.025),
            X = 127 + (x - 127) * u,
            Y = 96 - 30 * S(u * 3.14) - u * 9;
          if (!i) g.glow(X, Y, 34, a.charged ? A : F);
          g.oval(X, Y, (11 - i) * 0.78, (11 - i) * 0.78, i % 2 ? F : I);
        }
      blast(x, y - 64, age - cues.launch - 0.55, a.charged ? A : F, 54);
    }
    if (a.action === 2 && age > cues.shield) {
      wheel(78, 107, 49, t * 2, A);
      wheel(78, 107, 54, -t * 1.5, F);
      g.glow(85, 112, 52, A, 0.25);
    }
    if (a.action === 3 && age > 0.42 && age < 1.7) {
      g.txt("+8", 86, 65 - age * 18, A, 2, 0.5);
      wheel(80, 100, 43, t * 3, A);
    }
    if (!a.win && age >= 1.2 && age < 1.7) {
      let u = (age - 1.2) * 2;
      for (let j = 0; j < 8; j++)
        g.oval(
          lerp(x, a.action === 2 ? 124 : 79, u) + j * 4,
          94 + S(u * 8 + j) * 4,
          8 - j,
          8 - j,
          j % 2 ? M : "#f5beff",
        );
    }
    if (!a.win && a.begin)
      blast(a.action === 2 ? 124 : 80, 104, age - 1.7, a.action === 2 ? A : M);
    if (a.win) {
      for (let j = 0; j < 20; j++) {
        let u = j * 2.4 + t,
          r = 22 + rand(j) * (45 + since * 8);
        g.star(x + r * C(u), y - 37 + r * S(u), (j % 3) + 1, F);
      }
      g.glow(x, y - 57, 66, "#ffe16c", 0.22);
    }
    if (!hud) return cast;
    g.panel(10, 7, 127, 25, A);
    g.txt("MIRA   " + a.hp + "/12", 17, 12, A);
    bar(17, 21, 112, a.hp / 12, A);
    g.panel(238, 7, 136, 25, F);
    g.txt("CURSE   " + a.curse + "/20", 245, 12, F);
    bar(245, 21, 122, a.curse / 20, M);
    g.panel(10, 166, 364, 42, A);
    if (a.end) {
      g.txt(a.end, 192, 180, F, 2, 0.5);
    } else {
      g.txt("TURN " + (a.turn + 1), 20, 174, F);
      g.txt(
        a.action
          ? ["", "CASTING SPARK", "GUARDING", "HEALING"][a.action]
          : "NEXT HIT  " + threat(a),
        358,
        174,
        I,
        1,
        1,
      );
      for (let i = 0; i < 3; i++) {
        const u = 20 + i * 115;
        if (a.action === i + 1) g.box(u - 3, 187, 108, 15, "#6d3973");
        g.txt(
          [
            "1  SPARK  " + (a.power ? 8 : 4),
            "2  GUARD",
            "3  HERB  " + (a.herb ? "+8" : "0"),
          ][i],
          u,
          191,
          a.action === i + 1 ? F : i === 2 && !a.herb ? V : A,
        );
      }
    }
  }
  return cast;
}

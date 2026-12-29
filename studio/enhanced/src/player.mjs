import { scene } from "./stage.mjs";
import { films, start, step } from "./state.mjs";
import { frameAt } from "../kit/forge-runtime.mjs";
const { packs, cues, places, offline } = window.edition;
const $ = (q) => document.querySelector(q);
const img = (src) => {
  const image = new Image();
  image.src = src;
  return image;
};
const plate = img(places),
  loaded = {},
  ids = Object.keys(films);
const beats = {
  round: [
    [0, "Read the stance"],
    [1.25, "Check glove contact"],
    [6, "Break the rhythm"],
    [12.6, "Keep the promise"],
  ],
  sky: [
    [0, "Leave the first roof"],
    [1.8, "Watch the jump arc"],
    [7, "Take the second letter"],
    [12.4, "Deliver the mail"],
  ],
  metro: [
    [0, "Meet the ticket bots"],
    [1.4, "Guard the warning"],
    [3, "Interrupt the punch"],
    [11.6, "Open the line"],
  ],
  bloom: [
    [0, "Read the next hit"],
    [1.5, "Follow the spell"],
    [4.5, "Guard and charge"],
    [13.5, "Free the owl"],
  ],
};
// Use a single in-memory caption track so captions also work from a saved HTML file.
const sounds = {
  round: [
    [0, "Electronic music starts"],
    [1.5, "Three punch impacts in rhythm"],
    [7.2, "Music continues as both fighters lower their hands"],
    [14, "Victory chime as the gloves touch"],
  ],
  sky: [
    [0, "Bright instrumental music"],
    [2.1, "Jump, landing thud and a pickup ping"],
    [3.9, "Two quick jumps"],
    [6.9, "Second letter chimes"],
    [7.6, "Jump and landing sounds"],
    [10.7, "Third letter chimes"],
    [11.5, "One last jump"],
    [13.5, "Delivery fanfare"],
  ],
  metro: [
    [0, "Electronic music starts"],
    [2, "Guard blip"],
    [3.1, "Three quick impacts"],
    [6.4, "Platform change cue"],
    [7.7, "Successive punches over the music"],
    [13.1, "Last hit and victory chime"],
  ],
  bloom: [
    [0, "Dreamy instrumental music"],
    [1.5, "Spell chimes, then an impact"],
    [4.5, "Selection tone and shield blip"],
    [7.5, "Spell chimes, then an impact"],
    [10.5, "Selection tone and shield blip"],
    [13.5, "Final spell rises into a victory chime"],
  ],
};
const controls = {
  round: ["1", "2", "3"],
  bloom: ["1", "2", "3"],
  sky: ["←", "→", "Space"],
  metro: ["←", "→", "Space", "Shift"],
};
const movies = offline?.movies || {},
  poster = offline?.poster || {};
$("nav").innerHTML = ids
  .map(
    (id, i) =>
      `<a href="#${id}" id="link-${id}"><img alt="" src="${poster[id] || id + ".png"}"><div><small>0${i + 1} / ${films[id].genre}</small><b>${films[id].name}</b></div></a>`,
  )
  .join("");
let cur,
  a,
  play = false,
  running = false,
  ready = false,
  epoch = 0,
  time = 0,
  last = 0,
  ac,
  sound = false;
const pointer = new Map(),
  taps = new Set(),
  video = $("video"),
  game = $("#game");
const captions = video.addTextTrack("captions", "Sound cues", "en");
captions.mode = "hidden";
function setCaptions(id) {
  for (const cue of [...captions.cues]) captions.removeCue(cue);
  const list = sounds[id];
  list.forEach(([start, desc], i) => {
    const cue = new VTTCue(
      start,
      Math.min(start + 3, list[i + 1]?.[0] ?? 18),
      "[" + desc + "]",
    );
    cue.line = 2;
    captions.addCue(cue);
  });
}
const surface = () => {
  const c = document.createElement("canvas");
  c.width = 384;
  c.height = 216;
  return c.getContext("2d");
};
const bg = surface(),
  fg = surface(),
  out = $("canvas").getContext("2d");
out.imageSmoothingEnabled = false;
function paint() {
  const t = a.n / 30;
  const actors = scene(bg, fg, plate, a, t, cues, true);
  out.drawImage(bg.canvas, 0, 0);
  for (const { id, x, y, startMs, scale, flip, opacity } of actors) {
    const {
        sheetCols: cols,
        sheetRows: rows,
        pivotX,
        pivotY,
        holds,
        play,
      } = packs[id].layer,
      tex = loaded[id];
    const cell = frameAt(holds, t * 1000 - startMs, play).frame;
    const w = tex.width / cols,
      h = tex.height / rows;
    out.save();
    out.translate(x, y);
    out.scale(flip ? -1 : 1, 1);
    out.globalAlpha = opacity;
    out.drawImage(
      tex,
      (cell % cols) * w,
      Math.floor(cell / cols) * h,
      w,
      h,
      -pivotX * w * scale,
      -pivotY * h * scale,
      w * scale,
      h * scale,
    );
    out.restore();
  }
  out.drawImage(fg.canvas, 0, 0);
}
function clearKeys() {
  pointer.clear();
  taps.clear();
  document
    .querySelectorAll("#pad button")
    .forEach((b) => b.classList.remove("down"));
}
function pause() {
  running = false;
  clearKeys();
  $("#pause").textContent = a?.n ? "Resume" : "Start";
}
function clipNames() {
  const prefix = {
    sky: ["pip"],
    metro: ["nova", "bot"],
    bloom: ["mira", "owl"],
    round: ["kai", "ren"],
  }[cur];
  return Object.keys(packs).filter((k) => prefix.includes(k.split("-")[0]));
}
const study = $("#study"),
  select = $("#clip"),
  strip = $("#strip");
async function showStrip() {
  if (!study.open) return;
  const key = select.value,
    p = packs[key];
  const sheet = (loaded[key] ??= img(p.url));
  await sheet.decode();
  if (select.value !== key || !study.open) return;
  const { holds, sheetCols: cols, sheetRows: rows } = p.layer;
  const w = sheet.width / cols,
    h = sheet.height / rows;
  $("#duration").textContent =
    holds.length + " poses · " + holds.reduce((a, b) => a + b, 0) + " ms";
  strip.replaceChildren(
    ...holds.map((ms, i) => {
      const c = document.createElement("canvas"),
        fig = document.createElement("figure"),
        caption = document.createElement("figcaption");
      c.width = w;
      c.height = h;
      c.getContext("2d").drawImage(
        sheet,
        (i % cols) * w,
        Math.floor(i / cols) * h,
        w,
        h,
        0,
        0,
        w,
        h,
      );
      caption.textContent = i + 1 + " / " + holds.length + " · " + ms + " ms";
      fig.append(c, caption);
      return fig;
    }),
  );
}
study.ontoggle = select.onchange = showStrip;
function prepareStrip() {
  study.hidden = play;
  strip.replaceChildren();
  if (play) return;
  select.replaceChildren(
    ...clipNames().map(
      (k) =>
        new Option(
          k.replace("-", " · ").replace(/\b\w/g, (m) => m.toUpperCase()),
          k,
        ),
    ),
  );
  select.value = {
    round: "kai-jab",
    metro: "nova-run",
    bloom: "mira-cast",
    sky: "pip-run",
  }[cur];
  showStrip();
}
async function begin() {
  const me = ++epoch;
  pause();
  ready = false;
  a = start(cur);
  time = 0;
  $("#pause").textContent = "Start";
  $("#pause").disabled = true;
  $("output").textContent = "Loading sprites…";
  out.clearRect(0, 0, 384, 216);
  await Promise.all([
    plate.decode(),
    ...clipNames().map((k) => (loaded[k] ??= img(packs[k].url)).decode()),
  ]);
  if (me !== epoch) return;
  ready = true;
  paint();
  $("#pause").disabled = false;
  $("output").textContent = "Press Start or use a control to begin.";
}
function resume() {
  if (!ready || a.end || running) return;
  running = true;
  last = performance.now();
  $("#pause").textContent = "Pause";
  $("output").textContent = "";
}
function soundCue(event) {
  if (!ac || !sound) return;
  const o = ac.createOscillator(),
    g = ac.createGain(),
    t = ac.currentTime;
  const base =
    { wrong: 120, coin: 780, hit: 160, turn: 330, match: 610, land: 75 }[
      event.name
    ] || 460;
  o.type = event.name === "hit" ? "sawtooth" : "triangle";
  o.frequency.value = base;
  o.frequency.exponentialRampToValueAtTime(
    base * (base < 300 ? 0.44 : 1.7),
    t + 0.11,
  );
  g.gain.value = 0.09;
  g.gain.exponentialRampToValueAtTime(0.001, t + 0.18);
  o.connect(g);
  g.connect(ac.destination);
  o.start();
  o.stop(t + 0.2);
}
function press(code, key) {
  if (!ready || !play || a.end || !key) return;
  resume();
  pointer.set(code, key);
  taps.add(key);
  $('#pad [data-key="' + key + '"]').classList.add("down");
}
function up(code) {
  const k = pointer.get(code);
  pointer.delete(code);
  if (![...pointer.values()].includes(k))
    $('#pad [data-key="' + k + '"]')?.classList.remove("down");
}
function tick(now) {
  if (play && running) {
    time += Math.min(0.12, (now - last) / 1000);
    last = now;
    let paintIt = false;
    while (time >= 1 / 30) {
      time -= 1 / 30;
      const keys = [...pointer.values(), ...taps],
        was = a.events.length;
      const move = films[cur].keys.findIndex((key) => taps.has(key)) + 1;
      step(
        a,
        {
          left: keys.includes("Left"),
          right: keys.includes("Right"),
          strike: keys.includes("Strike"),
          guard: keys.includes("Guard"),
          jump: taps.has("Jump"),
          move,
        },
        cues,
      );
      taps.clear();
      for (const evt of a.events.slice(was)) soundCue(evt);
      if (a.end) {
        $("output").textContent = a.end;
        $("#pause").disabled = true;
        $("#pause").textContent = "Finished";
        if (a.n >= a.finish + 60) {
          running = false;
          clearKeys();
        }
      }
      paintIt = true;
    }
    if (paintIt) paint();
  }
  requestAnimationFrame(tick);
}
function route() {
  video.pause();
  pause();
  epoch++;
  const [name, mode] = location.hash.slice(1).split("/");
  cur = ids.includes(name) ? name : "round";
  play = mode === "play";
  const f = films[cur];
  document.title = f.name + " · Arcade Enhanced";
  $("#genre").textContent =
    "0" + (ids.indexOf(cur) + 1) + " / " + f.genre + " / Enhanced";
  $("h1").textContent = f.name;
  $("h2").textContent = f.tag;
  $("#eyebrow").textContent = play ? "How to play" : "Director notes";
  $("#details").textContent = play ? f.help : f.lesson;
  $("#meta").textContent = play
    ? "30 Hz game clock  /  Keyboard + touch"
    : "00:18  /  24 FPS  /  Stereo";
  $("#classic").href =
    (offline ? "https://animspec.github.io/arcade/" : "../") + "#" + cur;
  $("#credit").innerHTML =
    `Film music · <a href="https://incompetech.com/music/royalty-free/index.html?isrc=${f.code}">${f.song}</a> by Kevin MacLeod · <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a> · Edited, faded and mixed with sound effects.`;
  for (const id of ids) {
    const link = $("#link-" + id);
    if (cur === id) link.setAttribute("aria-current", "page");
    else link.removeAttribute("aria-current");
  }
  for (const id of ["watch", "play"])
    $("#" + id).setAttribute("aria-pressed", String((id === "play") === play));
  $("output").textContent = "";
  prepareStrip();
  video.hidden = play;
  game.hidden = !play;
  $("#beats").replaceChildren();
  $("#pad").replaceChildren();
  if (!play) {
    video.src = movies[cur] || cur + ".mp4";
    video.poster = poster[cur] || cur + ".png";
    setCaptions(cur);
    for (const [s, desc] of beats[cur]) {
      const b = document.createElement("button");
      b.className = "beat";
      b.innerHTML =
        "<small>00:" +
        String(Math.floor(s)).padStart(2, "0") +
        "</small>" +
        desc;
      b.onclick = () => {
        video.currentTime = s;
        video.play().catch(() => video.focus());
      };
      $("#beats").append(b);
    }
  } else {
    $("#beats").textContent = controls[cur]
      .map((key, i) => key + "  " + f.keys[i])
      .join("   ·   ");
    for (const key of f.keys) {
      const b = document.createElement("button");
      b.textContent = key;
      b.dataset.key = key;
      b.onpointerdown = (e) => {
        e.preventDefault();
        b.setPointerCapture(e.pointerId);
        press(e.pointerId, key);
      };
      b.onpointercancel =
        b.onlostpointercapture =
        b.onpointerup =
          (e) => up(e.pointerId);
      b.onclick = (e) => {
        if (e.detail === 0) {
          press("assist", key);
          up("assist");
        }
      };
      $("#pad").append(b);
    }
    begin().catch((e) => {
      $("output").textContent = "Unable to decode sprites. Reload to retry.";
      console.error(e);
    });
  }
}
$("#play").onclick = () => (location.hash = cur + "/play");
$("#watch").onclick = () => (location.hash = cur);
$("#pause").onclick = () => {
  running ? pause() : resume();
  $("#pause").blur();
};
$("#restart").onclick = () => {
  begin();
  $("#restart").blur();
};
$("#sound").onclick = () => {
  ac ??= new AudioContext();
  ac.resume();
  sound = !sound;
  $("#sound").textContent = sound ? "Sound on" : "Sound off";
  soundCue({ name: "coin" });
  $("#sound").blur();
};
window.addEventListener("keydown", (e) => {
  if (!play || e.metaKey || e.altKey || e.ctrlKey) return;
  if (e.code === "Escape") {
    pause();
    return;
  }
  const key =
    {
      ArrowLeft: "←",
      ArrowRight: "→",
      KeyA: "←",
      KeyD: "→",
      ArrowUp: "Space",
      Space: "Space",
      ShiftLeft: "Shift",
      ShiftRight: "Shift",
    }[e.code] || e.key;
  const action = films[cur].keys[controls[cur].indexOf(key)];
  if (!action) return;
  e.preventDefault();
  if (!e.repeat) press(e.code, action);
});
window.addEventListener("keyup", (e) => up(e.code));
window.addEventListener("blur", () => {
  if (play && !a?.end) pause();
});
window.addEventListener("hashchange", route);
route();
requestAnimationFrame(tick);

import { studioStudy, shorts, shortLinks, showShort } from "./forge.js";
import { mountLive } from "./games/live.js";
import { mount } from "./games/play.js";
import { cpsPalette } from "./games/cps.js";
let unmount;
import { stories, vocab } from "./stories.js";
import { cabinet, logo } from "./machines.js";
import { CONSOLES, applyPalette } from "./consoles.js";
const $ = (s) => document.querySelector(s),
  all = (s) => [...document.querySelectorAll(s)];
const played = new Set();
const app = $("#app"),
  back = '<a class="back" href="#floor">← Arcade floor</a>';
const repo = "https://github.com/Animspec/arcade";
const skill = (name) =>
  '<a href="https://github.com/Animspec/animspec-skills/tree/main/skills/animspec-' +
  name +
  '">animspec-' +
  name +
  " ↗</a>";
const cc =
  '<a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>';
const music = (f) =>
  `<a href="https://incompetech.com/music/royalty-free/index.html?isrc=${f.isrc}">${f.track}</a> by Kevin MacLeod · ${cc}`;
const mutedMotion = matchMedia("(prefers-reduced-motion: reduce)");
let audio = false,
  soundContext,
  recent,
  selected = 0;
function updateAudio(v) {
  audio = v;
  $("#sound").ariaPressed = String(audio);
  $("#sound").innerHTML =
    `<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M3 9H7L12 5V19L7 15H3Z"/>${audio ? '<path d="M15 8q4 4 0 8M18 5q7 7 0 14"/>' : '<path d="M16 9l6 6M22 9l-6 6"/>'}</svg> Sound ${audio ? "on" : "off"}`;
}
function ping() {
  if (!audio || !window.AudioContext) return;
  const c = (soundContext ??= new AudioContext());
  for (const [t, hz] of [
    [0, 659],
    [0.085, 988],
  ]) {
    const o = c.createOscillator(),
      g = c.createGain(),
      a = c.currentTime + t;
    o.type = "square";
    o.frequency.value = hz;
    g.gain.setValueAtTime(0.032, a);
    g.gain.exponentialRampToValueAtTime(0.0001, a + 0.16);
    o.connect(g);
    g.connect(c.destination);
    o.start(a);
    o.stop(a + 0.17);
  }
}
$("#sound").onclick = () => {
  updateAudio(!audio);
  if ($("#movie")) $("#movie").muted = !audio;
  else ping();
};
updateAudio(false);
const title = (tag, text, sub) =>
  `<div class="intro"><span class="pixel">${tag}</span><h1>${text}</h1><p>${sub}</p></div>`;
const featuredCount = 3;
let archiveOpen = false;
function floor() {
  const archiveStories = stories.slice(featuredCount);
  app.innerHTML = `<section class="floor featured"><h1 class="logo" aria-label="Arcade floor"><i></i>${logo()}<i></i></h1>
 <p class="tag">Play a game. Watch a story. Remix the source.</p>
 <div class="row">${stories.slice(0, featuredCount).map(cabinet).join("")}</div>
 <div class="hint"><kbd>←</kbd><kbd>→</kbd> Select cabinet <span></span><kbd>Enter</kbd> Open cabinet</div>
 <button class="more" aria-controls="archive"></button></section>
 <section class="archive" id="archive" aria-labelledby="archive-title"><h2 id="archive-title">The original five</h2><div class="row">${archiveStories.map(cabinet).join("")}</div></section>`;
  const more = $(".more"),
    archive = $(".archive");
  function showArchive(open) {
    archiveOpen = open;
    archive.hidden = !open;
    more.setAttribute("aria-expanded", String(open));
    more.textContent = open
      ? "Hide extra cabinets ↑"
      : archiveStories.length + " more cabinets ↓";
    if (!open && selected >= featuredCount) selected = 0;
  }
  showArchive(archiveOpen);
  more.onclick = () => {
    showArchive(!archiveOpen);
    if (archiveOpen) more.scrollIntoView({ block: "start" });
    else more.scrollIntoView({ block: "end" });
  };
  app.insertAdjacentHTML(
    "beforeend",
    `<div class="forge-link"><a href="enhanced/#round">Enhanced edition · Watch and play four new cuts →</a></div>
     <div class="forge-link">Forge shorts · ${shortLinks} · <a href="#forge">Pip and the Last Light</a></div>`,
  );
  if (played.size >= 3)
    app.insertAdjacentHTML(
      "beforeend",
      '<a class="bonus" href="https://animspec.github.io/Stem/"><img width="55" src="pip.svg" alt=""><span><b>Achievement unlocked · Full house</b>Pip has a delivery for you. Make a robot wave in STEM Lab →</span></a>',
    );
  const cards = all(".cab");
  cards.forEach((el, i) => {
    const video = el.querySelector("video");
    function run() {
      selected = i;
      if (!mutedMotion.matches && matchMedia("(hover:hover)").matches) {
        video.muted = true;
        video
          .play()
          .then(() => {
            if (!el.matches(":hover,:focus-visible")) {
              stop();
              return;
            }
            el.classList.add("moving");
          })
          .catch(() => {});
      }
    }
    function stop() {
      el.classList.remove("moving");
      video.pause();
      if (video.readyState) video.currentTime = 0;
    }
    el.onmouseenter = el.onfocus = run;
    el.onmouseleave = el.onblur = stop;
    el.onclick = () => {
      recent = el.hash;
      selected = i;
    };
  });
  if (recent) {
    const returning = cards.find((card) => card.hash === recent);
    returning?.focus();
    recent = null;
  }
}
document.addEventListener("keydown", (e) => {
  if (
    e.metaKey ||
    e.ctrlKey ||
    e.altKey ||
    e.target.matches("textarea,select,input,video")
  )
    return;
  if (e.key === "Escape" && location.hash && !document.fullscreenElement)
    location.hash = "floor";
  const cards = all(".cab");
  if (!cards.length) return;
  if (["ArrowLeft", "ArrowRight"].includes(e.key)) {
    e.preventDefault();
    const idx = cards.indexOf(document.activeElement);
    selected =
      idx < 0
        ? selected
        : (idx + (e.key === "ArrowRight" ? 1 : -1) + cards.length) %
          cards.length;
    if (selected >= featuredCount && $(".archive").hidden) $(".more").click();
    cards[selected].focus();
  }
  if (e.key === "Enter" && [document.body, app].includes(e.target))
    cards[selected].click();
});
const enhanced = (f, play = false) =>
  ["round", "sky", "metro", "bloom"].includes(f.id)
    ? `<a class="cta" href="enhanced/#${f.id}${play ? "/play" : ""}">Enhanced edition →</a><br>`
    : "";
const download = (f) =>
  `<a class="cta" href="kits/${f.id}.zip" download>↓ Download project</a>`;
function playable(f) {
  const race = f.id === "relay";
  app.innerHTML = `<section class="page ${f.id}">${back}
 <div class="screening playroom"><div class="board">
 <div class="player"><canvas width="240" height="160" role="img" aria-label="${f.title} game"></canvas></div>
 <div class="controls"></div>
 <output aria-live="polite"></output>
 <button class="reset">↻ Restart</button></div>
 <div><span class="pixel">${f.genre} · Playable</span><h1>${f.title}</h1>
 <p class="lead">${f.hook}</p>
 ${
   f.live
     ? '<p id="instructions"></p>'
     : race
       ? `<p>Press Start, then use <b>← →</b> or tap the steering buttons to move one lane. Follow the lane cue at the top. Each cell reaches your car two seconds after the previous one.</p>
 <p>Collect five before the 16-second timer expires. A perfect run collects all seven.</p>`
       : `<p>Clear the owl’s curse before Mira runs out of HP. Pick a move or press its number. The owl replies after each move.</p>
 <p><b>1 · Spark</b> removes 4 curse points.<br><b>2 · Guard</b> blocks one hit and charges your next Spark to 8.<br><b>3 · Herb</b> restores up to 8 HP once.</p>`
 }
 ${enhanced(f, true)}<a class="cta" href="${f.filmHref}">Watch the short & learn →</a> ${download(f)}
 ${f.id === "sky" ? '<p><a href="#forge">See Pip in the Sprite Forge study →</a></p>' : ""}
 <p class="credit">Try <a href="#cps-${f.id}">CPS-1 colors in the lab →</a></p></div>
 </div></section>`;
  const board = $(".board");
  import("./games/" + f.id + ".mjs")
    .then((game) => {
      if (!board.isConnected) return;
      if (f.live) {
        $("#instructions").textContent = game.instructions;
        unmount = mountLive(board, game, ping);
      } else unmount = mount(board, game, race, ping);
    })
    .catch(() => {
      if (board.isConnected)
        board.querySelector("output").textContent =
          "Game unavailable. Reload to retry or watch the short.";
    });
}
function story(f) {
  const { title: name, id } = f;
  app.innerHTML = `<section class="page ${id}">${back}
 <div class="screening"><div><div class="player"><video id="movie" playsinline controls preload="auto" poster="films/${id}.png" src="films/${id}.mp4" aria-label="${name} animated short" aria-describedby="transcript"></video></div>
 <div class="meta"><span>00:18 &nbsp; / &nbsp; 24 FPS</span><a href="films/${id}.mp4" download>Save MP4 ↓</a></div>
 <details class="frames"><summary>Inspect the drawings</summary>
 <p>Drag the timeline or use the arrow keys. Each drawing fills two video frames.</p>
 <canvas width="240" height="160" aria-label="Selected drawing from the original sprite sheet"></canvas>
 <input disabled type="range" min="0" max="215" value="0" step="1" aria-label="Drawing">
 <output></output><button id="inspect">Play from here</button>
 </details></div>
 <div><span class="pixel">${f.genre}</span><h1>${name}</h1><p class="lead">${f.hook}</p>
 ${enhanced(f)}${f.game ? `<a class="cta" href="${f.href}">${f.id === "midnight" ? "Mix demo" : "Play game"} →</a><br>` : ""}<button class="cta" id="restart">↻ Replay</button> ${download(f)}
 <p class="credit">Music · ${music(f)}<br>Excerpt mixed with AnimSpec chip effects.</p></div></div>
 <div class="columns"><article id="transcript"><h2>Story</h2><p>Select a moment to play from there.</p>
 ${f.beats.map(([t, h, p]) => `<button class="beat" data-t="${t}"><time>00:${String(t).padStart(2, "0")}</time><span><b>${h}</b>${p}</span></button>`).join("")}</article>
 <article><h2>Under the hood</h2><h3>${f.lesson}</h3><pre>${f.code}</pre><p>${f.explain}</p>
 <p>The ${skill("pixel-sprite")} kit draws 216 poses and backgrounds in <code>${id}.mjs</code>. AnimSpec’s <a href="#v-image">image layer</a> plays the sheet at 12 drawings per second. Each drawing lasts two video frames.</p>
 <a href="films/${id}.json">View AnimSpec JSON ↗</a> · <a href="films/${id}-sheet.png" download>Sprite sheet ↓</a>
 <h2>Remix challenge</h2><p>${f.challenge}</p>
 <a href="#prompt-${id}">Make a remix prompt →</a> · <a href="#guide">Render guide</a></article></div></section>`;
  const v = $("#movie");
  v.muted = !audio;
  v.onvolumechange = () => updateAudio(!v.muted && v.volume > 0);
  const frames = $(".frames"),
    slider = $(".frames input"),
    sheet = new Image();
  function scrub() {
    const n = Number(slider.value);
    $(".frames output").textContent =
      `Drawing ${n + 1} / 216 · Frames ${2 * n + 1}–${2 * n + 2} · ${(n / 12).toFixed(2)} s`;
    if (sheet.naturalWidth)
      $(".frames canvas")
        .getContext("2d")
        .drawImage(
          sheet,
          (n % 18) * 240,
          Math.floor(n / 18) * 160,
          240,
          160,
          0,
          0,
          240,
          160,
        );
  }
  sheet.onload = () => {
    if (frames.isConnected) scrub();
  };
  frames.ontoggle = () => {
    slider.disabled = !frames.open;
    if (!frames.open || !frames.isConnected) return;
    v.pause();
    slider.value = Math.min(215, Math.floor(v.currentTime * 12));
    if (!sheet.src) sheet.src = "films/" + id + "-sheet.png";
    scrub();
  };
  slider.oninput = scrub;
  $("#inspect").onclick = () => {
    play(slider.value / 12);
    v.scrollIntoView({ block: "center" });
  };
  const restart = $("#restart");
  v.onplaying = () => {
    restart.textContent = "↻ Replay";
  };
  v.onerror = () => {
    if (v.isConnected) {
      frames.open = true;
      restart.textContent = "Retry video";
    }
  };
  function play(t) {
    frames.open = false;
    v.currentTime = t;
    v.play().catch(() => {
      if (v.isConnected && v.paused) restart.textContent = "▷ Play story";
    });
  }
  $("#restart").onclick = () => play(0);
  all(".beat").forEach(
    (b) =>
      (b.onclick = () => {
        play(Number(b.dataset.t));
        if (v.getBoundingClientRect().top < 0)
          v.scrollIntoView({ block: "center" });
      }),
  );
  v.ontimeupdate = () => {
    const a = all(".beat");
    const i = a.findLastIndex((b) => Number(b.dataset.t) <= v.currentTime);
    a.forEach((b, j) => b.classList.toggle("active", j === i));
  };
  play(0);
}
const opt = (labels) => labels.map((v) => `<option>${v}</option>`).join("");
const tools = [
  ["workshop", "Console lab"],
  ["vocab", "Vocabulary"],
  ["prompt", "Story studio"],
  ["forge", "Pip × Sprite Forge"],
  ...shorts.map((f) => [f.id, f.title]),
];
function workshop(key, param) {
  app.innerHTML = `<section class="page">${title("Creator tools", "Workshop", "Try a palette, inspect a layer, or plan your own short.")}
 <div class="tabs">${tools.map(([k, n]) => `<a class="${key === k ? "chosen" : ""}" href="#${k}">${n}</a>`).join("")}</div><article id="tool"></article></section>`;
  const box = $("#tool");
  if (key === "workshop") {
    box.innerHTML = `<div class="meta"><h2>One scene, five palettes</h2><label>Scene <select id="scene">${opt(stories.map((f) => f.title))}</select></label></div>
 <p>Compare color limits on the same 240 × 160 artwork. The labels show each machine’s native picture size. Only the palette changes here.</p>
 <div class="cps"><canvas width="240" height="160" id="cps" aria-label="CPS-1 palette sample"></canvas><div><span class="pixel">Arcade study</span>
 <h2>Capcom Play System</h2><p>This CPS-1 experiment gives red, green and blue 16 levels each. The original hardware also used four bits of brightness per palette entry. Here one slider changes all entries together.</p>
 <label>Brightness <output id="level">15 / 15</output><input id="brightness" type="range" min="0" max="15" value="15"></label>
 <small>Arcade’s own palette study · <a href="https://github.com/mamedev/mame/blob/master/src/mame/capcom/cps1_v.cpp#L2608-L2635">Hardware notes ↗</a></small></div></div>
 <div class="compare">${Object.entries(CONSOLES)
   .map(
     ([k, c], i) =>
       `<figure><canvas width="240" height="160" data-console="${k}"></canvas><figcaption><b>${["Game Boy", "Genesis", "SNES", "DOS"][i]}</b> ${c.w} × ${c.h} · ${["4 greens", "512 colors", "32,768 colors", "16 EGA colors"][i]}</figcaption></figure>`,
   )
   .join("")}</div>
 <p>Find two objects that merge on the handheld. Increase their difference in brightness before adding detail. The palette rules come from ${skill("game-trailer")}.</p>`;
    const img = new Image();
    function preview() {
      const ctx = $("#cps").getContext("2d");
      const level = Number($("#brightness").value);
      $("#level").textContent = level + " / 15";
      if (!img.naturalWidth) return;
      ctx.drawImage(img, 0, 0);
      const source = ctx.getImageData(0, 0, 240, 160);
      cpsPalette(source.data, level);
      ctx.putImageData(source, 0, 0);
    }
    $("#brightness").oninput = preview;
    const sceneSelect = $("#scene");
    sceneSelect.selectedIndex = Math.max(
      0,
      stories.findIndex((f) => f.id === param),
    );
    img.onload = () => {
      if (!sceneSelect.isConnected) return;
      preview();
      all("canvas[data-console]").forEach((c) => {
        const ctx = c.getContext("2d");
        ctx.drawImage(img, 0, 0);
        const a = ctx.getImageData(0, 0, c.width, c.height);
        applyPalette({ d: a.data }, CONSOLES[c.dataset.console].palette);
        ctx.putImageData(a, 0, 0);
      });
    };
    $("#scene").onchange = () =>
      (img.src = "films/" + stories[$("#scene").selectedIndex].id + ".png");
    $("#scene").onchange();
  } else if (key === "vocab") {
    const [type, heading, desc, json] =
      vocab.find((v) => v[0] === param) || vocab[0];
    box.innerHTML = `<div class="pick">${vocab.map(([k]) => `<a class="${type === k ? "chosen" : ""}" href="#v-${k}">${k}</a>`).join("")}</div>
 <div class="columns"><div><img class="loop" alt="${type} primitive example" src="vocab/${type}.png"><button id="animate">▷ Play example</button></div>
 <div><h2>${heading}</h2><p>${desc}</p><h3>Starter layer</h3><pre>${JSON.stringify(JSON.parse(json), null, 2)}</pre><button id="copy">Copy JSON</button></div></div>
 <p>The gallery loop shows the primitive in action. The starter is a minimal layer to change in your own spec. <a href="https://github.com/Animspec/animspec/blob/main/VOCABULARY.md#${type}">Full parameters ↗</a></p>`;
    let moving = false;
    $("#animate").onclick = () => {
      moving = !moving;
      $(".loop").src = "vocab/" + type + (moving ? ".gif" : ".png");
      $("#animate").textContent = moving ? "■ Stop example" : "▷ Play example";
    };
    copier(() => $("pre").textContent);
  } else studio(stories.find((f) => f.id === param));
}
function copier(get) {
  const btn = $("#copy"),
    label = btn.textContent;
  btn.onclick = async () => {
    try {
      await navigator.clipboard.writeText(get());
      btn.textContent = "Copied ✓";
    } catch {
      const el = $("#result") || $("pre");
      if (el.select) el.select();
      else {
        const r = document.createRange();
        r.selectNodeContents(el);
        getSelection().removeAllRanges();
        getSelection().addRange(r);
      }
      btn.textContent = "Selected · copy manually";
    }
    setTimeout(() => (btn.textContent = label), 2400);
  };
}
function studio(f) {
  $("#tool").innerHTML =
    `<h2>Direct a pixel story</h2><p>Write a brief for your AI assistant. Your ideas stay in this tab until you share them.</p><div class="columns"><form>
 <label>Your premise<textarea name="idea" rows="4" maxlength="800" placeholder="A courier must deliver one last memory before sunrise."></textarea></label>
 ${Object.entries({
   Era: ["SNES", "CPS-1 study", "Genesis", "Game Boy", "DOS"],
   Genre: [
     "Fantasy RPG",
     "Turn-based RPG",
     "Beat ’em up",
     "Platformer",
     "Demoscene",
     "Fighting",
     "Adventure",
     "Racing",
     "Space shooter",
     "Puzzle",
     "Rhythm",
   ],
   Mood: ["Mysterious", "Nostalgic", "Funny", "Heroic", "Bittersweet"],
   Seconds: [18, 30, 60],
   Audio: [
     "Ask me first",
     "Silent",
     "Original chip synth",
     "CC music with credits",
   ],
 })
   .map(
     ([k, list]) =>
       `<label>${k}<select name="${k}">${opt(list)}</select></label>`,
   )
   .join("")}
 </form><div><label>Your prompt<textarea id="result" rows="18" readonly></textarea></label><button id="copy">Copy prompt</button> <button id="save">Save .txt ↓</button></div></div>`;
  const form = $("form"),
    result = $("#result");
  if (f) {
    form.idea.value = f.hook + " " + f.challenge;
    form.Genre.value = f.genre;
    form.Era.value = {
      save: "SNES",
      round: "Genesis",
      home: "Game Boy",
      metro: "CPS-1 study",
      sky: "SNES",
      midnight: "DOS",
      bloom: "CPS-1 study",
      relay: "SNES",
    }[f.id];
  }
  form.oninput = () => {
    const { idea, Era, Genre, Mood, Seconds, Audio } = Object.fromEntries(
      new FormData(form),
    );
    const hint = {
      "Beat ’em up": "an attack warning, a short guard pose and visible recoil",
      Platformer: "a rooftop route, a readable jump arc and a delivery",
      Demoscene:
        "a sequence of plasma, gridhorizon and tunnel with one repeating motif",
      "Turn-based RPG":
        "a readable action menu, a visible enemy intent and a turn order",
      Fighting: "alternate poses and a health display",
      "Fantasy RPG": "a tile map and a dialogue panel",
      Adventure: "a repeating visual motif",
      Racing: "a Mode 7 road and lap timer",
      "Space shooter": "parallax stars and a score",
      Puzzle: "a grid and a move counter",
      Rhythm: "a beat grid and combo counter",
    }[Genre];
    result.value = `Help me direct an original ${Seconds}-second ${Genre} animated short in a ${Mood.toLowerCase()} ${Era} style. Audio preference — ${Audio}. Confirm audio and rights before rendering.

${idea.trim() || "Ask me who the hero is and what changes."}

Use animspec-director to offer three distinct directions. Wait for my choice. Use animspec-pixel-sprite to sketch silhouettes and stage ${hint}. ${Era === "CPS-1 study" ? "Use the Arcade CPS-1 palette study (4 bits each for RGB and brightness). This is a custom color pass, not a built-in trailer console." : "Use animspec-game-trailer for the era palette and shot timing."} Keep a clear silhouette at native size.

Storyboard
0–${Math.floor(Seconds / 3)}s — establish a rule
${Math.floor(Seconds / 3)}–${Math.floor((Seconds * 2) / 3)}s — break it
${Math.floor((Seconds * 2) / 3)}–${Seconds}s — show the consequence

Show me the character bible, storyboard and draft for approval. Use original art and cleared audio. Validate the spec, check repeat frames and run flash screening. Deliver MP4, source, sprite sheet, timing, credits and reproducible commands. Report any checks you could not run.`;
  };
  form.oninput();
  copier(() => result.value);
  $("#save").onclick = () => saveText(result.value);
}
function saveText(text) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([text], { type: "text/plain" }));
  a.download = "arcade-brief.txt";
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 3000);
}
function guide() {
  app.innerHTML = `<section class="page">${title("Field guide", "From pixels to film", "Choose a lesson, change one detail, then render your own cut.")}
 <a class="forge-link" href="#forge">Compare two cuts of Pip and the Last Light →</a>
 <div class="forge-link">One-minute films · ${shortLinks}</div>
 ${stories.map((f) => `<article class="lesson ${f.id}"><a href="${f.filmHref}"><img src="films/${f.id}.png" alt="${f.title}"></a><div><span class="pixel">${f.tech}</span><h2>${f.title}</h2><p>${f.challenge}</p><a href="${f.filmHref}">Watch & learn →</a>${f.game ? ` · <a href="${f.href}">${f.id === "midnight" ? "Mix demo" : "Play game"} →</a>` : ""}</div>${download(f)}</article>`).join("")}
 <article><h2>Render your remix</h2>
 <p>On macOS or Linux, install <a href="https://nodejs.org/">Node.js 22+</a> with npm and <a href="https://ffmpeg.org/download.html">FFmpeg with ffprobe</a>. Extract one project ZIP and open a terminal in the folder containing package.json.</p><pre>node -v
ffmpeg -version
ffprobe -version
npm ci
npm start</pre>
 <p>Open <code>output/&lt;story&gt;/story.mp4</code>. Edit the scene’s <code>frame(t)</code> in the matching scene module, then run <code>npm start</code> again. Save a copy first if you want to keep your previous cut.</p>
 <h3>Why 432 frames?</h3>
 <p>Each short lasts <strong>18 seconds</strong>. At 24 frames per second, the finished video contains <strong>18 × 24 = 432 video frames</strong>.</p>
 <p>The scene generates 12 drawings per second. <strong>18 × 12 = 216 drawings</strong> fit on a sprite sheet with 18 columns and 12 rows. AnimSpec holds each drawing for two frames, so 216 × 2 = 432.</p>
 <figure class="filmstrip">
 ${[27, 28].map((n) => `<div><b>Drawing ${n}</b>${[2 * n - 1, 2 * n].map((frame) => `<span><i style="--col:${(n - 1) % 18}"></i>Frame ${frame}</span>`).join("")}</div>`).join("")}
 <figcaption>Watch Pip jump in <a href="#sky">Skybound Courier</a>. Open “Inspect the drawings” and move the slider one step. The frame numbers advance by two.</figcaption>
 </figure>
 <p>FFmpeg scales the frames, mixes the sound and encodes the MP4. The script checks repeated frames against the artwork and screens the video for flashes. Rendering time depends on your computer.</p>
 <h3>Choose the right tool</h3><p>Plan a story with ${skill("director")}. Draw tiles and characters with ${skill("pixel-sprite")}. Use ${skill("game-trailer")} for console palettes and beat-timed title cards. These shorts use custom scenes, the shared kit and AnimSpec’s image layer.</p>
 <p>In the <a href="#vocab">vocabulary explorer</a>, choose <code>arcade</code> for sprite actors or <code>retro</code> for tunnels and plasma. Ask for contributed layers such as <code>image</code> and <code>hud-score</code> by name.</p>
 <a href="#prompt">Build a story prompt →</a> · <a href="https://animspec.github.io/Stem/">STEM Lab</a> · <a href="https://animspec.github.io/character-guide/">Character Guide</a> · <a href="https://animspec.github.io/video-director/">Video Director</a></article></section>`;
}
function homebrew() {
  const list = [
    "Original characters and artwork",
    "Playable preview and a text description",
    "Scene code, assets, AnimSpec JSON and render steps",
    "Repeat frame checks and flash screening report",
    "Creator credit, licenses and remix permissions",
  ];
  app.innerHTML = `<section class="page">${title("Community", "Homebrew arcade", "Your cabinet starts with one original scene.")}
 <div class="columns"><article><h2>Pitch a cabinet</h2><p>What does your hero want? Show us the moment something changes. A one-sentence idea is enough to start.</p>
 <label>Your pitch<textarea id="idea" rows="3" placeholder="A tiny lighthouse guides a lost spaceship home."></textarea></label>
 <h3>Ready to share?</h3>
 ${list.map((l) => `<label class="check"><input type="checkbox">${l}</label>`).join("")}
 <p><a href="${repo}/blob/main/CONTRIBUTING.md">Submission guide ↗</a></p><p>Want a smaller first project? <a href="https://github.com/Animspec/arcade/issues?q=is%3Aissue%20is%3Aopen%20label%3A%22good%20first%20issue%22">Browse good first issues ↗</a></p>
 <a class="cta" href="${repo}/issues/new?title=Cabinet%20proposal%20-%20">Open a GitHub proposal ↗</a>
 <p>GitHub proposals are public. Leave out personal information. You can share privately with your teacher instead.</p></article>
 <article><h2>Optional AI help</h2><p>The prompt uses your checklist. No files or details are sent automatically.</p><label class="check"><input type="checkbox" id="include">Include my pitch</label>
 <textarea id="result" aria-label="Contribution prompt" readonly rows="15"></textarea><button id="copy">Copy AI prompt</button> <button id="save">Save .txt ↓</button></article></div></section>`;
  const out = $("#result");
  function update() {
    out.value = `Help me propose a new AnimSpec Arcade cabinet. ${$("#include").checked ? $("#idea").value : ""}
If I have no idea yet, ask one question about my hero. Otherwise draft a short pitch, three story beats and a remix challenge in my voice. Suggest a genre, a skill and one AnimSpec primitive.

${list.map((v, i) => "- [" + (all("input")[i].checked ? "x" : " ") + "] " + v).join("\n")}

My checks are self-reported. If I have a project, suggest one action per gap. Never invent tests, rights or credits. Keep private details out. Do not upload or post anything.`;
  }
  all("input,#idea").forEach((el) => (el.oninput = update));
  update();
  copier(() => out.value);
  $("#save").onclick = () => saveText(out.value);
}
function credits() {
  app.innerHTML = `<section class="page">${back}${title("Arcade", "Credits & licenses", "Eight original animated shorts by AnimSpec Arcade.")}
 <article><h2>Sound</h2>${stories.map((f) => "<p>" + f.title + " · " + music(f) + "</p>").join("")}<p>Tracks from incompetech.com were excerpted, faded, normalized and mixed with effects from the AnimSpec chip synthesizer.</p>
 <h2>Art & code</h2><p>The <a href="#forge">Pip timing study</a> includes the MIT-licensed runtime from Agent Sprite Forge by 0x0funky. <a href="${repo}/blob/main/studio/forge/FORGE-LICENSE.txt">Read the license ↗</a></p><p>Original pixel scenes, cabinet designs and source under <a href="${repo}/blob/main/LICENSE">Apache 2.0</a>. Animation kit and console rules from <a href="https://github.com/Animspec/animspec-skills">AnimSpec Skills</a>. Primitive examples from <a href="https://github.com/Animspec/animspec">AnimSpec</a>. Console names identify artistic references.</p>
 <p>Fonts under the SIL Open Font License · <a href="fonts/space-license.txt">Space Grotesk</a>, <a href="fonts/press-start-2p-license.txt">Press Start 2P</a> and <a href="fonts/silkscreen-license.txt">Silkscreen</a>.</p></article></section>`;
}
function route() {
  unmount?.();
  unmount = null;
  const game = stories.find((f) => f.game && location.hash === f.href);
  const hash = location.hash.slice(1),
    film = stories.find((f) => f.filmHref === location.hash);
  const short = shorts.find((f) => f.id === hash);
  let section = film ? "floor" : hash || "floor";
  all("video").forEach((v) => {
    v.onvolumechange = v.onplaying = v.onerror = v.ontimeupdate = null;
    v.pause();
  });
  if (game) {
    played.add(game.id);
    section = "floor";
    playable(game);
  } else if (film) {
    played.add(hash);
    story(film);
  } else if (short) {
    section = "workshop";
    showShort(app, short, !audio, updateAudio);
  } else if (hash === "forge") {
    section = "workshop";
    studioStudy(app, repo);
  } else if (hash === "guide") guide();
  else if (hash === "homebrew") homebrew();
  else if (hash === "credits") credits();
  else if (hash.startsWith("cps")) {
    workshop("workshop", hash.slice(4) || "round");
    section = "workshop";
  } else if (/^(workshop|vocab|prompt|v-)/.test(hash)) {
    const key = hash.startsWith("v") ? "vocab" : hash.split("-")[0];
    workshop(key, hash.includes("-") ? hash.slice(hash.indexOf("-") + 1) : "");
    section = "workshop";
  } else {
    section = "floor";
    floor();
  }
  all("nav a").forEach((a) => {
    if (a.hash === "#" + section) a.setAttribute("aria-current", "page");
    else a.removeAttribute("aria-current");
  });
  document.title =
    (game?.title ||
      film?.title ||
      (section === "floor"
        ? "Arcade floor"
        : $("main h1").textContent.trim())) + " · AnimSpec Arcade";
  if (!document.activeElement?.matches(".cab")) window.scrollTo(0, 0);
  if (!$(".floor")) app.focus({ preventScroll: true });
}
window.addEventListener("hashchange", route);
route();

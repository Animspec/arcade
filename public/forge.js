const moments = [
  [
    1.5,
    "Release",
    "The winged courier lets go. Watch Pip look up before the catch.",
  ],
  [
    2,
    "Catch",
    "On the left, Pip has already started running. On the right, both feet are planted as the star arrives.",
  ],
  [
    4.25,
    "Takeoff",
    "The jump starts at the lip of the pier. Watch the two leg poses.",
  ],
  [
    5.75,
    "Landing",
    "The timed cut switches back to a running stride as Pip touches down.",
  ],
  [
    8.25,
    "Delivery",
    "Even spacing leaves Pip running in place. The timed pose releases the star.",
  ],
  [
    10.25,
    "Reaction",
    "The beacon is lit. Look for the change in Pip’s eyes on the right.",
  ],
];
function movie(name, description) {
  return `<video controls muted playsinline preload="${name === "pair" ? "metadata" : "none"}" aria-label="${description}" class="player" poster="films/pip-${name}.png" src="films/pip-${name}.mp4"></video>`;
}
export function studioStudy(app, repo) {
  app.innerHTML = `<section class="page forge">
 <a class="back" href="#workshop">← Workshop</a>
 <div class="forge-cover">
 <div>${movie("light", "Pip catches a falling star, jumps across the harbor and lights a lighthouse.")}
 <div class="meta"><span>00:12 · 24 FPS · SILENT</span><a download href="films/pip-light.mp4">Save MP4 ↓</a></div></div>
 <div><span class="pixel">AnimSpec × Agent Sprite Forge</span>
 <h1>Pip and the Last Light</h1>
 <p class="lead">One star. A gap in the pier. Can Pip bring the harbor back to life?</p>
 <p>A winged courier drops a star into Pip’s hands. Follow the delivery from the first catch to the fireworks.</p>
 <a class="cta" download href="kits/pip-forge.zip">↓ Get both projects</a>
 <a class="code-link" href="${repo}/tree/main/studio/forge">View source ↗</a></div></div>
 <div class="forge-link">Watch the one-minute films · ${shortLinks}</div>
 <article class="timing">
 <span class="pixel">Timing experiment</span><h2>Same drawings, two clocks</h2>
 <p>Both sides use AnimSpec. The left plays 55 poses at a steady rate. The right uses the hold times in Forge’s <code>animation.json</code>. We’ve fixed the camera on Pip’s feet so you can compare the poses.</p>
 ${movie("pair", "Left side with even spacing. Right side using Forge’s individual pose durations.")}
 <div class="moments" role="group" aria-label="Pause at a pose">${moments.map(([t, label]) => `<button data-sec="${t}">${label}</button>`).join("")}</div>
 <p class="annotation" aria-live="polite"></p>
 <div class="meta"><span>288 FRAMES · 12 SECONDS</span><a href="films/pip-pair.mp4" download>Save comparison ↓</a></div>
 </article>
 <div class="columns">
 <article><span class="pixel">First test</span><h2>One jump, two loops</h2>
 ${movie("jump", "Pip jumps twice on a rooftop.")}
 <p>The first test checked whether a sprite survives the handoff. Every one of the 96 raw frames matched the source drawings at the time selected by Forge.</p>
 <a href="films/pip-jump.mp4" download>Save the original jump ↓</a> · <a href="#play-sky">Play Skybound Courier →</a></article>
 <article><span class="pixel">Under the hood</span><h2>What does Forge add?</h2>
 <p>Forge packages the drawings, their anchor points, individual hold times and six cues. Pip’s delivery takes 12 seconds. The courier’s wings loop independently every 450 milliseconds.</p>
 <p>Our scene code reads those cues, moves the camera, draws the harbor and passes the layers to AnimSpec. AnimSpec composites the scene at 24 fps.</p>
 <p>You could author the same timings directly. The benefit is that the timing travels with the character when you reuse it elsewhere.</p>
 <h3>Try it yourself</h3><p>Extract the ZIP. With Node.js 22+ and FFmpeg installed, run these commands in the project folder.</p>
 <pre>npm ci
npm start
npm run night</pre>
 <p>Open <code>night/output/light.mp4</code>. Change the beam color in <code>night/harbor.mjs</code> and render again.</p>
 <a href="https://github.com/0x0funky/agent-sprite-forge">Agent Sprite Forge ↗</a> · <a href="${repo}/blob/main/studio/forge/NOTICE">Credits & licenses ↗</a></article></div></section>`;
  const pair = app.querySelector(".timing video"),
    note = app.querySelector(".annotation");
  const buttons = [...app.querySelectorAll(".moments button")];
  const videos = app.querySelectorAll("video");
  videos.forEach(
    (v) =>
      (v.onplay = () =>
        videos.forEach((other) => {
          if (other !== v) other.pause();
        })),
  );
  const initial =
    "Choose a moment to pause both clocks. Start with Catch, then try Reaction.";
  note.textContent = initial;
  function select(idx) {
    buttons.forEach((el, i) =>
      el.setAttribute("aria-pressed", String(i === idx)),
    );
    const [t, , desc] = moments[idx];
    pair.pause();
    pair.preload = "auto";
    if (pair.readyState) pair.currentTime = t;
    else
      pair.onloadedmetadata = () => {
        pair.currentTime = t;
      };
    note.textContent = t.toFixed(2) + " s · " + desc;
  }
  buttons.forEach((el, i) => (el.onclick = () => select(i)));
  pair.ontimeupdate = () => {
    const idx = buttons.findIndex(
      (el) => el.getAttribute("aria-pressed") === "true",
    );
    if (idx >= 0 && Math.abs(pair.currentTime - moments[idx][0]) > 0.05) {
      buttons[idx].setAttribute("aria-pressed", "false");
      note.textContent = initial;
    }
  };
}

export const shorts = [
  {
    id: "sunwake",
    title: "Sunwake",
    format: "16/9",
    genre: "Fantasy RPG",
    hook: "A dragon took the sun. Pip sets out to steal it back, until a battle menu offers a second way forward.",
    beats: [
      [0, "The missing sun", "What does the village want Pip to do?"],
      [
        10,
        "The lake road",
        "Follow Pip’s feet through the bends. The camera follows the same route.",
      ],
      [
        17,
        "The broken span",
        "Watch the distant sky slide more slowly than the bridge.",
      ],
      [
        29,
        "Strike or listen?",
        "The cursor moves before we learn the guardian’s side of the story.",
      ],
      [
        40,
        "A gift of heat",
        "Follow the spark from Pip’s hand to the egg. Which drawing starts the glow?",
      ],
    ],
    technique:
      "The original film reads Agent Sprite Forge’s runtime directly. The lake road gives Pip a route through the map. Three cues in the offering clip tell the scene when to draw, give and warm. AnimSpec layers the result.",
    challenge:
      "Sketch a different journey home. Reuse a landmark from the opening and change one thing that tells us the trip mattered.",
  },
  {
    id: "the-tide-machine",
    title: "The Tide Machine",
    format: "4/3",
    genre: "Pinball fable",
    hook: "Clack is one night away from a pinball record. Then the silver ball asks him to lose.",
    beats: [
      [
        0,
        "Night shift",
        "Look for the light on the pier. We’ll come back to it.",
      ],
      [
        13,
        "A wrench and a spring",
        "Listen for the strike. The gate opens before the ball shoots up.",
      ],
      [
        16,
        "Keep it in play",
        "Match the bumper lights to the impacts and the score.",
      ],
      [
        26,
        "The ball speaks",
        "Watch for a tiny change that turns a prop into a character.",
      ],
      [
        37,
        "One more night?",
        "How long does Clack hesitate before the cursor moves?",
      ],
      [
        48,
        "Back to the pier",
        "Watch the waterline and the distance between the whales.",
      ],
    ],
    technique:
      "Nine clips play through the optional @animspec/forge plugin. Clack’s strike and release cues drive the gate and its sounds. The scene uses a scripted ball path to time every bumper, flash and point.",
    challenge:
      "Pick a game you know. What would make a player want to lose? Draw the moment a familiar rule changes meaning.",
  },
];

export const shortLinks = shorts
  .map((f) => `<a href="#${f.id}">${f.title}</a>`)
  .join(" · ");

export function showShort(app, film, muted, volumeChanged) {
  const other = shorts.find((f) => f !== film);
  const src = "films/" + film.id;
  app.innerHTML = `<section class="page forge">
  <a class="back" href="#workshop">← Workshop</a>
  <div class="forge-cover">
    <div><video id="movie" controls playsinline preload="metadata" class="player" style="aspect-ratio:${film.format}" aria-label="${film.title}" src="${src}.mp4" poster="${src}.webp">
    <track kind="captions" label="English" srclang="en" src="${src}.vtt">
    </video>
    <div class="meta"><span>01:00 · 24 FPS · STEREO</span><a download href="${src}.mp4">Save MP4 ↓</a></div></div>
    <div><span class="pixel">Forge shorts · ${film.genre}</span>
    <h1>${film.title}</h1><p class="lead">${film.hook}</p>
    <p>A scripted short with an original score. Turn on sound to listen.</p>
    <a href="#${other.id}">Next film · ${other.title} →</a></div>
  </div>
  <div class="columns"><article><h2>Jump to a moment</h2>
   ${film.beats.map(([sec, label, note]) => `<button class="beat" data-t="${sec}"><time>00:${String(sec).padStart(2, "0")}</time><span><b>${label}</b>${note}</span></button>`).join("")}</article>
   <article><h2>How the shot works</h2><p>${film.technique}</p>
   <p><a href="https://github.com/Animspec/forge#watch-the-films">Forge examples</a> · <a href="https://github.com/Animspec/animspec-skills/tree/main/skills/animspec-world">World skill</a></p>
   <h2>Try a new ending</h2><p>${film.challenge}</p>
   <a href="https://animspec.github.io/video-director/#watch-${film.id}">Get the Director exercise</a>
   <p>Original score generated with OpenAI Sound. <a href="NOTICE.txt">Credits &amp; reuse</a></p>
   </article></div></section>`;
  const video = app.querySelector("video"),
    beats = [...app.querySelectorAll(".beat")];
  video.muted = muted;
  video.onvolumechange = () => volumeChanged(!video.muted && video.volume > 0);
  beats.forEach(
    (b) =>
      (b.onclick = () => {
        video.currentTime = Number(b.dataset.t);
        video.play().catch(() => video.focus());
        if (video.getBoundingClientRect().top < 0)
          video.scrollIntoView({ block: "center" });
      }),
  );
  video.ontimeupdate = () => {
    const idx = film.beats.findLastIndex(([t]) => video.currentTime >= t);
    beats.forEach((b, i) => b.classList.toggle("active", i === idx));
  };
}

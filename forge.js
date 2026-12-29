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

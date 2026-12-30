import { stories } from "./stories.js";
import { logo, cabinet } from "./machines.js";
import { shorts } from "./forge.js";
import { shots, jab } from "./floor/timings.js";
export const featured = shots;
const cast = shots.map((id) => stories.find((f) => f.id === id));
const icons = {
  play: "M5 3v18l15-9Z",
  pause: "M5 3h5v18H5zm9 0h5v18h-5z",
  book: "M2 4h7l3 2 3-2h7v15h-7l-3 2-3-2H2zm2 2v11h5l2 1V8L9 6zm16 0h-5l-2 2v10l2-1h5z",
  star: "M10 1h4v4h2v3h7v4h-3v3h-3v3h2v5h-4v-2h-2v-2h-2v2H9v2H5v-5h2v-3H4v-3H1V8h7V5h2z",
  film: "M2 3h20v18H2zm2 2v3h3V5zm0 6v2h3v-2zm0 5v3h3v-3zM9 6v5h6V6zm0 7v5h6v-5zm8-8v3h3V5zm0 6v2h3v-2zm0 5v3h3v-3z",
  chip: "M5 5h14v14H5zm2 2v10h10V7zm2 2h6v6H9zM7 1h3v3H7zm7 0h3v3h-3zM7 20h3v3H7zm7 0h3v3h-3zM1 7h3v3H1zm0 7h3v3H1zM20 7h3v3h-3zm0 7h3v3h-3z",
};
const icon = (name) =>
  `<svg class="glyph" aria-hidden="true" viewBox="0 0 24 24" fill="currentColor"><path fill-rule="evenodd" d="${icons[name]}"/></svg>`;
function heading(symbol, title, extra = "") {
  return `<div class="floor-heading">${icon(symbol)}<h2>${title}</h2><span></span>${extra}</div>`;
}
function poster(f) {
  return `<a href="#${f.id}" class="cinema-poster">
 <div><img src="films/${f.id}.webp" alt="" loading="lazy"><span>${icon("play")}</span><small>01:00</small></div>
 <h3>${f.title}</h3><p>${f.hook}</p></a>`;
}
function feature(f) {
  return `<div class="game-slot">${cabinet(f, { featured: true })}
 <div class="doors"><a href="enhanced/#${f.id}" aria-label="Watch ${f.title}">${icon("play")}Watch</a>
 <a href="${f.filmHref}" aria-label="Learn how ${f.title} works">${icon("book")}Learn</a></div></div>`;
}
export function landing() {
  return `<div class="landing">
 <section class="hero" aria-label="Arcade showcase">
 <div class="backdrop"><video id="reel" playsinline muted loop preload="none" aria-hidden="true" poster="floor/round.png" src="floor/reel.mp4"></video></div>
 <div class="hero-inner">
 <div class="billing"><h1 aria-label="AnimSpec Arcade"><span><i></i>AnimSpec<i></i></span>${logo()}</h1>
 <p>Watch it. Play it. Build it.</p>
 <div class="hero-links"><button data-scroll="featured">${icon("play")}Enter arcade</button><button data-scroll="pixels">${icon("book")}How it works</button></div></div>
 <div class="reel-controls">
 <a class="playing" href="enhanced/#round">Final Round</a>
 <div class="shots">${cast.map((f, i) => `<button aria-label="Preview ${f.title}" aria-pressed="${i === 0}"></button>`).join("")}</div>
 <button id="motion" aria-label="Play showcase">${icon("play")}</button>
 </div></div>
 </section>
 <div class="shelves">
 <section id="featured" tabindex="-1">
 ${heading("star", "Featured cabinets", '<span class="edition">Enhanced editions</span>')}
 <div class="slots">${cast.map(feature).join("")}</div>
 <div class="hint"><kbd>←</kbd><kbd>→</kbd> Select cabinet <span></span><kbd>Enter</kbd> Play</div>
 </section>
 <section class="originals"><div><h2>The original arcade</h2><p>Eight classic cabinets, from Neon Relay to The Last Save.</p></div>
 <button class="more" aria-controls="archive"></button></section>
 <div id="archive" class="archive slots" hidden>${stories.map((f) => cabinet(f)).join("")}</div>
 <section class="cinema">${heading("film", "Arcade cinema")}
 <div class="film-pair">${shorts.map(poster).join("")}</div></section>
 <section id="pixels" class="study" tabindex="-1">
 ${heading("chip", "Behind the pixels", '<a href="#workshop">Workshop →</a>')}
 <h3>How does a punch land?</h3>
 <p>Step through Kai’s first jab in Final Round. Forge stores each pose and its timing. AnimSpec moves the fighters into reach and draws the spark when the gloves meet.</p>
 <div class="versions">${["classic", "enhanced"].map((file, i) => `<div><div class="frame ${file}" role="img" aria-label="${i ? "Enhanced" : "Original"} Final Round"></div><a href="${i ? "enhanced/" : ""}#round">${icon("play")}${i ? "Enhanced edition" : "Original film"}</a></div>`).join("")}</div>
 <div class="pose-bar"><strong>Choose a pose</strong><output aria-live="polite"></output></div>
 <div class="pose-strip">${jab.map((v, i) => `<button aria-label="Pose ${i + 1}, ${v.hold} milliseconds" style="--cell:${(100 * i) / (jab.length - 1)}%"><span></span>${i + 1}</button>`).join("")}</div>
 <div class="study-links"><a href="#forge">Explore Pip’s timing study →</a><a href="https://github.com/Animspec/arcade/tree/main/studio/enhanced">Get the source →</a></div>
 </section></div></div>`;
}
export function activateFloor(root, motion, ping) {
  const reel = root.querySelector("#reel"),
    toggle = root.querySelector("#motion"),
    name = root.querySelector(".playing");
  const shotsButtons = [...root.querySelectorAll(".shots button")];
  let wanted = !motion.matches && !navigator.connection?.saveData;
  let visible = false;
  function update(index) {
    const f = cast[index];
    name.textContent = f.title;
    name.href = "enhanced/#" + f.id;
    reel.poster = "floor/" + f.id + ".png";
    shotsButtons.forEach((btn, i) =>
      btn.setAttribute("aria-pressed", String(i === index)),
    );
  }
  let current = 0;
  reel.ontimeupdate = () => {
    const index = Math.min(cast.length - 1, Math.floor(reel.currentTime / 6));
    if (index !== current) update((current = index));
  };
  shotsButtons.forEach(
    (b, i) =>
      (b.onclick = () => {
        update((current = i));
        if (!reel.readyState) reel.preload = "auto";
        reel.currentTime = i * 6;
      }),
  );
  function paintButton() {
    toggle.setAttribute(
      "aria-label",
      reel.paused ? "Play showcase" : "Pause showcase",
    );
    toggle.innerHTML = icon(reel.paused ? "play" : "pause");
  }
  reel.onplay = reel.onpause = paintButton;
  function sync() {
    if (wanted && visible && !document.hidden)
      reel.play().catch(() => {
        if (reel.paused) paintButton();
      });
    else reel.pause();
  }
  toggle.onclick = () => {
    wanted = reel.paused;
    sync();
  };
  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    sync();
  });
  observer.observe(reel);
  document.addEventListener("visibilitychange", sync);
  function preference() {
    wanted = !motion.matches;
    sync();
  }
  motion.addEventListener("change", preference);
  root.querySelectorAll("[data-scroll]").forEach(
    (b) =>
      (b.onclick = () => {
        ping();
        const target = root.querySelector("#" + b.dataset.scroll);
        target.scrollIntoView({
          behavior: motion.matches ? "instant" : "smooth",
        });
        target.focus({ preventScroll: true });
      }),
  );
  const study = root.querySelector(".study"),
    poses = [...study.querySelectorAll(".pose-strip button")];
  function pose(i) {
    const { hold, offset } = jab[i];
    study.style.setProperty("--cell", (100 * i) / (jab.length - 1) + "%");
    study.querySelector("output").textContent =
      (offset < 0 ? "Windup" : offset === 0 ? "Contact" : "Recovery") +
      " · " +
      hold +
      " ms";
    poses.forEach((b, j) => b.setAttribute("aria-pressed", String(i === j)));
  }
  poses.forEach((b, i) => {
    b.onclick = () => pose(i);
    b.onkeydown = (e) => {
      if (!["ArrowLeft", "ArrowRight"].includes(e.key)) return;
      e.preventDefault();
      const next =
        (i + (e.key === "ArrowRight" ? 1 : -1) + poses.length) % poses.length;
      pose(next);
      poses[next].focus();
    };
  });
  pose(jab.findIndex((v) => v.offset === 0));
  return () => {
    wanted = false;
    observer.disconnect();
    document.removeEventListener("visibilitychange", sync);
    motion.removeEventListener("change", preference);
  };
}

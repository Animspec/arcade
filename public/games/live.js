// Fixed-step controller shared by the floor and standalone projects.
export function mountLive(board, game, ping = () => {}) {
  const find = (q) => board.querySelector(q),
    ctx = find("canvas").getContext("2d");
  const controls = find(".controls"),
    out = find("output"),
    reset = find(".reset");
  const demo = game.type === "demo",
    platform = game.type === "platform";
  const controller = new AbortController();
  const on = (el, event, fn) =>
    el.addEventListener(event, fn, { signal: controller.signal });
  const held = new Map(),
    taps = new Set();
  const actions = platform
    ? { left: "← Left", right: "Right →", jump: "Jump" }
    : { left: "← Left", right: "Right →", strike: "Strike", guard: "Guard" };
  const keys = {
    ArrowLeft: "left",
    ArrowRight: "right",
    KeyA: "left",
    KeyD: "right",
    ...(platform
      ? { ArrowUp: "jump", Space: "jump" }
      : { Space: "strike", ShiftLeft: "guard", ShiftRight: "guard" }),
  };
  const toggle = document.createElement("button");
  toggle.className = "pause";
  reset.before(toggle);
  let state, running, frame, last, lag, time, mode, palette, speed;
  const modes = [];
  const options = (values) =>
    values.map((v) => "<option>" + v + "</option>").join("");
  function paint() {
    const s = demo ? game.draw(time, { palette, mode }) : game.draw(state);
    ctx.putImageData(new ImageData(s.d, s.w, s.h), 0, 0);
    const status = demo
      ? game.modes[mode] + " · " + palette + " · " + speed + "×"
      : game.status(state);
    const msg = (!running && time && !state?.end ? "Paused · " : "") + status;
    if (msg !== out.textContent) out.textContent = msg;
    toggle.disabled = !!state?.end;
    toggle.textContent = running ? "Pause" : time ? "Resume" : "Start";
    modes.forEach((b, i) => b.setAttribute("aria-pressed", String(i === mode)));
  }
  function pause() {
    held.clear();
    taps.clear();
    running = false;
    paint();
  }
  function play() {
    if (state?.end || running) return;
    running = true;
    last = performance.now();
    paint();
  }
  on(toggle, "click", () => {
    running ? pause() : play();
    toggle.blur();
  });
  function press(id, key) {
    if (state?.end || held.has(id)) return;
    play();
    held.set(id, key);
    taps.add(key);
  }
  function switchMode(i) {
    mode = i;
    ping();
    paint();
  }
  if (demo) {
    controls.innerHTML =
      game.names
        .map((n, i) => "<button>" + (i + 1) + " " + n + "</button>")
        .join("") +
      '<div class="mix"><label>Palette <select id="palette">' +
      options(Object.keys(game.colors)) +
      '</select></label><label>Speed <select id="speed">' +
      options(["0.25×", "0.5×", "1×", "1.25×"]) +
      "</select></label></div>";
    controls.querySelectorAll("button").forEach((b, i) => {
      modes.push(b);
      on(b, "click", () => {
        switchMode(i);
        b.blur();
      });
    });
    on(find("#palette"), "change", (e) => {
      palette = e.target.value;
      paint();
    });
    on(find("#speed"), "change", (e) => {
      speed = parseFloat(e.target.value);
      paint();
    });
  } else {
    controls.classList.add("pad");
    for (const [key, label] of Object.entries(actions)) {
      const button = document.createElement("button");
      button.textContent = label;
      button.dataset.action = key;
      controls.append(button);
      on(button, "pointerdown", (e) => {
        if (e.button !== 0) return;
        e.preventDefault();
        button.setPointerCapture(e.pointerId);
        press(e.pointerId, key);
      });
      for (const event of ["pointerup", "pointercancel", "lostpointercapture"])
        on(button, event, (e) => held.delete(e.pointerId));
      on(button, "click", (e) => {
        if (!e.detail) {
          play();
          taps.add(key);
        }
        button.blur();
      });
      on(button, "contextmenu", (e) => e.preventDefault());
    }
  }
  on(window, "keydown", (e) => {
    if (
      e.ctrlKey ||
      e.altKey ||
      e.metaKey ||
      e.target.matches("input,select,textarea,video") ||
      (e.code === "Space" && e.target.matches("button"))
    )
      return;
    if (demo) {
      if (e.code === "Space") {
        e.preventDefault();
        if (!e.repeat) running ? pause() : play();
      }
      if (/^[123]$/.test(e.key) && !e.repeat) switchMode(Number(e.key) - 1);
    } else if (keys[e.code]) {
      e.preventDefault();
      if (!e.repeat) press(e.code, keys[e.code]);
    }
  });
  on(window, "keyup", (e) => held.delete(e.code));
  on(window, "blur", pause);
  on(document, "visibilitychange", () => {
    if (document.hidden) pause();
  });
  function start() {
    held.clear();
    taps.clear();
    state = demo ? null : game.start();
    lag = time = mode = 0;
    speed = 1;
    running = demo && !matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (demo) {
      palette = find("#palette").value = "Sunset";
      find("#speed").value = "1×";
    }
    last = performance.now();
    reset.blur();
    paint();
  }
  on(reset, "click", start);
  function update(now) {
    if (running) {
      lag += Math.max(0, Math.min(0.15, (now - last) / 1000));
      last = now;
      let changed = false;
      while (lag >= 1 / 30 && running) {
        changed = true;
        lag -= 1 / 30;
        time += speed / 30;
        if (!demo) {
          const input = Object.fromEntries(
            [...held.values(), ...taps].map((k) => [k, true]),
          );
          input.jump = taps.has("jump");
          taps.clear();
          const old = state.score ?? state.mail;
          game.step(state, input);
          if (old !== (state.score ?? state.mail) || state.end) ping();
          if (state.end) running = false;
        }
      }
      if (changed) paint();
    }
    frame = requestAnimationFrame(update);
  }
  start();
  frame = requestAnimationFrame(update);
  return () => {
    controller.abort();
    cancelAnimationFrame(frame);
  };
}

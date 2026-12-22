// Same scene functions as the two MP4s. Inputs replace the film's scripted timeline.
export function mount(board, game, race, ping = () => {}) {
  const c = board.querySelector("canvas"),
    ctx = c.getContext("2d");
  const text = board.querySelector("output"),
    buttons = board.querySelector(".controls");
  const actions = race
    ? ["Left", "Start", "Right"]
    : ["Spark", "Guard", "Herb"];
  const choices = actions.map((name, i) => {
    const b = document.createElement("button");
    b.textContent = race
      ? ["← Left", "Start", "Right →"][i]
      : i + 1 + " · " + name;
    b.onclick = () => input(i);
    buttons.append(b);
    return b;
  });
  const reset = board.querySelector(".reset");
  const events = new AbortController(),
    opts = { signal: events.signal };
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let a = game.start(),
    started = false,
    running = false,
    time = 0,
    lastMove = -10,
    lastDraw = -1,
    base = 0,
    raf = 0;
  function render() {
    const scene = game.draw(time, a, time - lastMove);
    ctx.putImageData(new ImageData(scene.d, 240, 160), 0, 0);
    lastDraw = Math.floor(time * 24);
  }
  function update() {
    if (race) {
      const ended = time >= game.finish;
      choices[0].disabled = !running || a.lane === -1;
      choices[2].disabled = !running || a.lane === 1;
      choices[1].textContent = ended
        ? "Race again"
        : running
          ? "Pause"
          : started
            ? "Resume"
            : "Start";
      const lane = ["Left", "Center", "Right"];
      text.textContent = ended
        ? (a.score >= game.target ? "City online!" : "Power shortfall.") +
          " You caught " +
          a.score +
          " of 7 cells."
        : !running
          ? started
            ? "Paused. Resume when ready."
            : "Catch 5 of 7 power cells before the city goes dark."
          : "Lane · " +
            lane[a.lane + 1] +
            "   /   " +
            a.score +
            " collected   /   " +
            (a.passed < game.route.length
              ? "Next · " + lane[game.route[a.passed] + 1]
              : "Finish straight");
    } else {
      choices.forEach(
        (b, i) => (b.disabled = !!a.outcome || (i === 2 && !a.herb)),
      );
      text.textContent = a.outcome
        ? a.hp
          ? "You broke the curse in " + (a.turn - 1) + " turns!"
          : "Mira fell. Try guarding the heavy hit."
        : "Turn " +
          a.turn +
          " · Mira " +
          a.hp +
          "/12 HP · Curse " +
          a.curse +
          "/20 · Incoming " +
          game.threat(a) +
          (a.charged ? " · Spark charged" : "");
    }
    render();
  }
  function tick(now) {
    if (race) {
      if (!running) return;
      time = Math.min(game.finish, (now - base) / 1000);
      const prev = a.passed;
      a = game.advance(a, time);
      if (prev !== a.passed && a.hit) ping();
      if (time >= game.finish) running = false;
      if (a.passed !== prev || !running) update();
    } else time = (now - base) / 1000;
    if (Math.floor(time * 24) !== lastDraw) render();
    if (!race || running) raf = requestAnimationFrame(tick);
  }
  function pause() {
    cancelAnimationFrame(raf);
    running = false;
    update();
  }
  function clear() {
    cancelAnimationFrame(raf);
    running = started = false;
    time = 0;
    lastMove = -10;
    a = game.start();
    base = performance.now();
    update();
    if (!race && !still) raf = requestAnimationFrame(tick);
  }
  function input(i) {
    if (choices[i].disabled) return;
    if (!race) {
      a = game.choose(a, actions[i]);
      lastMove = still ? -10 : time;
      ping();
    } else if (i === 1) {
      if (running) {
        pause();
        return;
      }
      if (time >= game.finish) clear();
      running = started = true;
      base = performance.now() - time * 1000;
      ping();
      raf = requestAnimationFrame(tick);
    } else a = game.steer(a, i - 1);
    update();
  }
  reset.onclick = clear;
  document.addEventListener(
    "keydown",
    (e) => {
      if (
        e.metaKey ||
        e.altKey ||
        e.ctrlKey ||
        e.target.matches("input,textarea,select")
      )
        return;
      const i = (
        race ? ["ArrowLeft", " ", "ArrowRight"] : ["1", "2", "3"]
      ).indexOf(e.key);
      if (i < 0 || (e.key === " " && e.target.matches("button,a"))) return;
      e.preventDefault();
      if (!e.repeat) input(i);
    },
    opts,
  );
  document.addEventListener(
    "visibilitychange",
    () => {
      if (running && document.hidden) pause();
    },
    opts,
  );
  clear();
  return () => {
    cancelAnimationFrame(raf);
    events.abort();
  };
}

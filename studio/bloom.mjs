import { screen, gradient, rng, stamp, star, wave, clamp } from "./art.mjs";
const ink = "#160e34",
  sun = "#ffdc83",
  pink = "#fe78bb",
  ice = "#8effe7",
  white = "#fff9de";
const border = { ink, frame: "#9ea3ff", lit: white, fill: "#211845" };
const garden = () => {
  const s = screen(),
    r = rng(256);
  s.rect(0, 0, 240, 160, ink);
  gradient(s, "#08193d", "#428fa4", 0, 66);
  gradient(s, "#68dbc1", "#116585", 66, 110);
  for (let k = 4; k >= 0; k--)
    s.ellipse(
      104,
      46,
      24 + k * 4,
      24 + k * 4,
      [white, "#b3ffdc", "#7be3d7", "#5bb1bf", "#4a90a7"][k],
    );
  for (let i = 0; i < 70; i++)
    s.rect(85 + 35 * r(), 67 + 37 * r(), r() * 11, 1, ice);
  for (let i = 0; i < 2; i++)
    for (let x = 0; x < 240; x += 5) {
      const y = 48 + 10 * i + r() * 14 - 14 * Math.abs(wave(x + 54, 210));
      s.rect(x, y, 5, 69 - y, ["#438799", "#336588"][i]);
    }
  for (let n = 0; n < 11; n++) {
    const x = n * 26 - 14 + r() * 13,
      c = n % 2 ? "#0b2544" : "#134665";
    if (x > 68 && x < 125) continue;
    s.rect(x, 0, 7, 73, c).rect(x, 0, 2, 64, "#1b5f72");
    for (let j = 0; j < 10; j++)
      s.line(x + 3, 42 - j, x + (n % 2 ? -21 : 24), 13 - j, c);
    for (let k = 0; k < 5; k++) s.rect(x + r() * 29, 4, 1, 18 + r() * 20, c);
  }
  for (let j = 0; j < 260; j++) {
    const x = r() * 240,
      y = r() * 22 + 9 * Math.cos(x / 25);
    s.ellipse(
      x,
      y - 6,
      4 + 7 * r(),
      5,
      ["#0d2447", "#123d58", "#186461"][j % 3],
    );
  }
  for (let i = 0; i < 420; i++) {
    const x = r() * 240,
      y = 66 + r() * 47;
    if (Math.abs(108 - x) < 25 && y < 97) continue;
    s.ellipse(
      x,
      y,
      2 + 6 * r(),
      1 + 3 * r(),
      ["#0f2146", "#134461", "#1d6873", "#249a87"][i % 4],
    );
    if (i % 7 === 0) s.rect(x, y - 4, 2, 3, i % 3 ? pink : sun);
  }
  for (let x of [49, 174]) {
    s.ellipse(x, 100, 43, 8, ink)
      .ellipse(x, 97, 41, 8, "#38778d")
      .ellipse(x, 95, 39, 7, "#69b296")
      .ellipse(x, 94, 36, 6, "#369189");
    for (let j = 0; j < 53; j++)
      s.rect(x + r() * 66 - 34, 90 + 9 * r(), r() * 5, 1, "#66bda6");
  }
  return s;
};
const bg = garden();
const guardian =
  "1......11111......1/11...114444411...11/121.14554445541.121/1231122433342211321/.13322245554222331./.14221124542112241./.12411112421111421./.12116611211661121./..211661181166112../..121111787111121../..133113383311331../...1333228223331.../....14423232441..../....12443334421..../.....124444421...../......1122211......";
const moth = {
  1: ink,
  2: "#482966",
  3: "#9540a0",
  4: "#e267c0",
  5: "#ffc0de",
  6: sun,
  7: "#ff813b",
  8: white,
};
const mage =
  "......11......./.....1331....../....13431....../...1334431...../..133333331..../.15555555551.../1555555555551../..111111111..../..112161611..../...1122221...../..133444331..../..133233431..../.13332233111.../.13332233331.../1333322333331../1111111111111..";
const sorcerer = {
  1: ink,
  2: "#296a88",
  3: "#227ca6",
  4: "#62e3d6",
  5: sun,
  6: white,
};
export function start() {
  return {
    hp: 12,
    curse: 20,
    turn: 1,
    charged: false,
    herb: true,
    move: "",
    outcome: "",
    note: "FREE THE FOREST OWL",
  };
}
export const threat = (a) => (a.turn % 2 ? 3 : 10);
export function choose(a, move) {
  if (
    a.outcome ||
    !["Spark", "Guard", "Herb"].includes(move) ||
    (move === "Herb" && !a.herb)
  )
    return a;
  const damage = move === "Spark" ? (a.charged ? 8 : 4) : 0;
  const curse = Math.max(0, a.curse - damage);
  const hit = move === "Guard" || !curse ? 0 : threat(a);
  const hp = Math.max(0, Math.min(12, a.hp + (move === "Herb" ? 8 : 0)) - hit);
  const outcome = !curse ? "THE OWL IS FREE" : !hp ? "THE CURSE HOLDS" : "";
  const note =
    outcome ||
    (move === "Guard"
      ? "BLOCKED / SPARK READY"
      : move === "Herb"
        ? "HEAL 8 / HIT " + hit
        : "SPARK " + damage + " / HIT " + hit);
  return {
    hp,
    curse,
    turn: a.turn + 1,
    charged: move === "Guard" || (a.charged && move === "Herb"),
    herb: a.herb && move !== "Herb",
    move,
    outcome,
    note,
  };
}
export function draw(t, a, elapsed = 10) {
  const s = bg.clone(),
    won = !a.curse;
  const pulse = clamp(elapsed / 0.6);
  const x = 175,
    y = 27 + Math.round(3 * wave(t, 2));
  for (let j = 0; j < 20; j++)
    star(
      s,
      (j * 57 + 6 * t) % 240,
      17 + ((j * 29) % 83) + wave(t + j, 2) * 3,
      j % 2 ? ice : sun,
      j % 4 === 0 ? 1 : 0,
    );
  s.ellipse(174, 94, 24, 3, "#195474");
  for (const side of [-1, 1]) {
    for (let outline of [true, false])
      for (let j = 24; j >= 0; j--) {
        const w = 3 + Math.round(7 * (1 - j / 25));
        if (outline)
          s.rect(
            x + side * (22 + j) - 3,
            y + 28 - j * 0.9 + wave(t, 1.6) * j * 0.4,
            6,
            w * 2,
            ink,
          );
        else
          s.rect(
            x + side * (22 + j) - 2,
            y + 29 - j * 0.9 + wave(t, 1.6) * j * 0.4,
            4,
            w * 2 - 3,
            won ? ice : j % 6 < 3 ? "#a0409f" : pink,
          );
      }
  }
  stamp(
    s,
    x - 28,
    y,
    guardian,
    won
      ? { ...moth, 2: "#175380", 3: "#2aa795", 4: "#72f7d6", 5: white, 6: ice }
      : moth,
    3,
  );
  stamp(s, 26, 62 + Math.round(wave(t, 1.75)), mage, sorcerer, 2);
  s.rect(58, 66, 3, 29, ink).rect(59, 66, 1, 25, sun);
  if (a.charged || (a.move === "Guard" && pulse < 1))
    for (let j = 0; j < 12; j++)
      star(
        s,
        54 + 17 * wave(j / 24 + t * 0.01),
        76 + 22 * wave(j / 24 + 0.25),
        ice,
        2,
      );
  star(s, 59, 64, sun, 5);
  star(s, 59, 64, white, 2);
  if (a.move === "Spark" && pulse < 1) {
    const u = 60 + 110 * pulse,
      v = 64 - 19 * wave(pulse, 2);
    s.ellipse(u, v, 7, 7, pink).ellipse(u, v, 4, 4, sun);
    star(s, u, v, white, 10);
  }
  if (a.move === "Herb" && pulse < 1) star(s, 38, 66 - pulse * 22, ice, 6);
  if (won)
    for (let i = 0; i < 9; i++)
      star(
        s,
        x + 37 * wave(t + i, 9),
        y + 26 + 31 * wave(t + i + 2.25, 9),
        white,
        2,
      );
  s.panel(5, 5, 108, 17, border);
  s.text(won ? "OWL RESTORED" : "CURSE " + a.curse + "/20", 11, 10, white);
  s.panel(127, 5, 108, 17, border);
  s.text(
    a.outcome ? "BATTLE END" : "T" + a.turn + "  NEXT HIT " + threat(a),
    137,
    10,
    sun,
  );
  s.panel(3, 108, 234, 49, border);
  s.text("MIRA " + a.hp + "/12", 10, 116, ice);
  s.text(a.note, 89, 116, white);
  s.rect(10, 127, 217, 1, "#655e97");
  const opts = ["Spark", "Guard", "Herb"];
  if (a.outcome)
    s.text(
      won ? "DAWN RETURNS TO THE GROVE" : "TRY AGAIN AT MOONRISE",
      46,
      137,
      won ? ice : pink,
    );
  else
    opts.forEach((m, i) => {
      const dx = 16 + 76 * i;
      if (a.move === m) s.text("+", dx - 8, 137, sun);
      s.text(
        m +
          (m === "Spark"
            ? a.charged
              ? " 8"
              : " 4"
            : m === "Herb"
              ? a.herb
                ? " +8"
                : " 0"
              : ""),
        dx,
        137,
        m === "Herb" && !a.herb ? "#9485ad" : m === a.move ? sun : white,
      );
    });
  return s;
}
export function frame(t) {
  let a = start(),
    since = 12;
  for (const [time, move] of [
    [2, "Spark"],
    [5, "Guard"],
    [8, "Spark"],
    [11, "Guard"],
    [14, "Spark"],
  ]) {
    if (t >= time) {
      a = choose(a, move);
      since = t - time;
    }
  }
  return draw(t, a, since);
}

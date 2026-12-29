// Shared 30 Hz simulation. The director supplies inputs for the 24 fps films.
export const roofs = [
  [0, 132, 110],
  [146, 110, 90],
  [276, 91, 90],
  [406, 118, 90],
  [536, 96, 90],
  [666, 77, 90],
  [796, 108, 156],
];
export const mail = [1, 3, 5];
const team = (z) =>
  Array.from({ length: z + 1 }, (_, i) => ({
    i,
    x: (z === 1 ? 160 : 340) + i * 62,
    hp: i === 2 ? 4 : 3,
    wind: 0,
    cool: 0,
    stun: 0,
  }));
export const films = {
  round: {
    name: "Final Round",
    genre: "Duel",
    tag: "A promise at sunset",
    keys: ["Jab", "Block", "Bow"],
    help: "Follow the signal before each countdown expires. Jab on gold, block on blue, then decide how the match ends.",
    lesson:
      "Watch the gloves. The same contact cue drives the spark and the health bars. The last reach is twice as slow.",
    song: "Digital Lemonade",
    code: "USUAN1700010",
  },
  sky: {
    name: "Skybound Courier",
    genre: "Platformer",
    tag: "The morning mail",
    keys: ["Left", "Right", "Jump"],
    help: "Move with the arrows and jump with Space. Take all three letters to the red mailbox. Jump near the edge of each roof.",
    lesson:
      "Pip changes pose at takeoff, at the top of the arc and on landing. The feet stay at the point the game uses for contact.",
    song: "Inspired",
    code: "USUAN1600022",
  },
  metro: {
    name: "Metro Justice",
    genre: "Brawler",
    tag: "Last train out",
    keys: ["Left", "Right", "Strike", "Guard"],
    help: "Move with the arrows. Hold Space to strike nearby bots. Hold Shift to block a warning. Move right to clear both platforms.",
    lesson:
      "Watch the ticket bots wind up. The eye and warning give you half a second to guard. The defeated bot gets one last pose after it leaves play.",
    song: "Digital Lemonade",
    code: "USUAN1700010",
  },
  bloom: {
    name: "Rune Bloom",
    genre: "Turn-based RPG",
    tag: "The owl of moonwell",
    keys: ["Spark", "Guard", "Herb"],
    help: "Spark removes 4 curse points. Guard blocks a blow and charges Spark to 8. Herb heals 8 HP once. Watch the next hit and protect Mira from the heavy attack.",
    lesson:
      "Follow the staff. The release pose launches a spell, the curse meter changes at contact, then the owl takes its turn.",
    song: "Dream Culture",
    code: "USUAN1300046",
  },
};
export const duel = [1.5, 3.6, 5.7];
export function start(id) {
  const common = { id, n: 0, face: 1, events: [], end: "", win: false };
  return Object.assign(
    common,
    {
      round: { choices: [], pending: 0 },
      sky: {
        x: 34,
        y: 132,
        vy: 0,
        floor: 0,
        ground: true,
        grace: 4,
        bag: 0,
        hp: 3,
      },
      metro: {
        x: 50,
        zone: 1,
        bots: team(1),
        hp: 8,
        cool: 0,
        immune: 0,
        score: 0,
        fallen: [],
        combo: 0,
      },
      bloom: {
        hp: 12,
        curse: 20,
        power: false,
        herb: true,
        turn: 0,
        wait: 0,
        action: 0,
      },
    }[id],
  );
}
export const threat = (a) => (a.turn % 2 ? 10 : 3);
export function auto(a) {
  const t = (a.n + 1) / 30;
  if (a.id === "round")
    return { move: t >= 11 ? 3 : t < 2.2 ? 1 : t < 4.4 ? 2 : 1 };
  if (a.id === "bloom")
    return { move: t >= 1.5 + a.turn * 3 ? [1, 2, 1, 2, 1][a.turn] : 0 };
  if (a.id === "sky") {
    const [x, , w] = roofs[a.floor];
    return {
      right: (t > 1 && a.n % 4 !== 0) || !a.ground,
      jump: a.ground && a.floor < 6 && a.x > x + w - 15,
    };
  }
  const close = a.bots.some((b) => Math.abs(b.x - a.x) < 40);
  return {
    right: t > 0.65 && !close,
    guard: t > 1.5 && t < 2.6,
    strike: close && t > 2.6 && a.n % 23 === 0,
  };
}
export function step(a, k = {}, cues = {}) {
  a.n++;
  const n = a.n,
    t = n / 30,
    emit = (name, x = a.x, y = a.y) => a.events.push({ name, x, y, n });
  const finish = (win, msg) => {
    a.end = msg;
    a.win = win;
    a.finish = n;
    emit(win ? "match" : "wrong");
  };
  if (a.end) return;
  const dir = Number(!!k.right) - Number(!!k.left);
  if (dir) a.face = dir;
  if (a.id === "round") {
    const i = a.choices.length,
      stamp = duel[i] ?? 13;
    if ((i < 3 || t >= 10) && k.move && k.move <= 3 && t < stamp)
      a.pending = k.move;
    if (i < 4 && t >= stamp) {
      const correct = a.pending === [1, 2, 1, 3][i];
      a.choices.push(correct);
      a.pending = 0;
      if (i < 3) emit(correct ? "hit" : "wrong");
      else if (a.choices.slice(0, 3).filter(Boolean).length < 2)
        finish(false, "TRY AGAIN  /  MATCH TWO CUES");
      else if (!correct) finish(false, "THE PROMISE WAS BROKEN");
      else a.truce = true;
    }
    if (a.truce && t >= 14) finish(true, "DRAW  /  HONOR KEPT");
    return;
  }
  if (a.id === "sky") {
    const was = a.ground;
    a.walk = !!dir;
    if (k.jump && a.grace > 0) {
      a.vy = -6.5;
      a.grace = 0;
      a.take = n;
      emit("turn");
    }
    a.x = Math.min(938, Math.max(8, a.x + dir * 2.6));
    const last = a.y;
    a.vy += 0.39;
    a.y += a.vy;
    a.ground = false;
    a.grace = Math.max(0, a.grace - 1);
    for (const [i, [x, y, w]] of roofs.entries())
      if (
        a.vy >= 0 &&
        last <= y &&
        a.y >= y &&
        a.x >= x - 4 &&
        a.x <= x + w + 4
      ) {
        a.y = y;
        a.vy = 0;
        a.floor = i;
        a.ground = true;
        a.grace = 4;
        if (!was) {
          a.land = n;
          emit("land");
        }
        break;
      }
    if (a.vy >= 0 && a.vy < 0.39) a.fall = n;
    mail.forEach((p, i) => {
      const [x, y] = roofs[p];
      if (
        !((a.bag >> i) & 1) &&
        Math.abs(x + 46 - a.x) < 14 &&
        Math.abs(a.y - y + 12) < 29
      ) {
        a.bag |= 1 << i;
        emit("coin", x + 46, y - 32);
      }
    });
    if (a.y > 184) {
      a.hp--;
      emit("wrong");
      [a.x, a.y] = roofs[a.floor];
      a.x += 20;
      a.vy = 0;
      a.grace = 4;
      a.ground = true;
      a.land = n;
      if (!a.hp) finish(false, "OUT OF HEARTS");
    }
    if (a.ground && a.x >= 882 && a.bag === 7) finish(true, "MAIL DELIVERED");
    return;
  }
  if (a.id === "bloom") {
    if (!a.wait && k.move && k.move < 4 && (k.move !== 3 || a.herb)) {
      a.wait = 1;
      a.begin = n;
      a.action = k.move;
      a.charged = a.power;
      a.incoming = threat(a);
      emit(k.move === 1 ? "turn" : "select");
    }
    if (!a.wait) return;
    const age = n - a.begin;
    if (age === Math.ceil(30 * ((cues.launch ?? 0.33) + 0.55))) {
      if (a.action === 1) {
        a.curse = Math.max(0, a.curse - (a.power ? 8 : 4));
        a.power = false;
        emit("sparkle");
      }
      if (a.action === 2) a.power = true;
      if (a.action === 3) {
        a.herb = false;
        a.hp = Math.min(12, a.hp + 8);
        emit("coin");
      }
      if (!a.curse) finish(true, "THE OWL IS FREE");
    }
    if (age === 51) {
      if (a.action !== 2) {
        a.hp = Math.max(0, a.hp - a.incoming);
        emit("hit");
        if (!a.hp) finish(false, "THE CURSE HOLDS");
      } else emit("blip");
    }
    if (age >= 65) {
      a.wait = 0;
      a.action = 0;
      a.turn++;
    }
    return;
  }
  a.guard = !!k.guard;
  a.walk = !!dir && !a.guard;
  a.cool = Math.max(0, a.cool - 1);
  a.immune = Math.max(0, a.immune - 1);
  a.x = Math.max(
    a.zone === 1 ? 18 : 218,
    Math.min(a.zone === 1 ? 238 : 450, a.x + dir * (a.guard ? 0.65 : 2.35)),
  );
  if (a.zone === 1 && !a.bots.length && a.x >= 215) {
    a.zone = 2;
    a.bots = team(2);
    emit("turn");
  }
  if (!a.guard && k.strike && !a.cool) {
    const nearest = a.bots
      .slice()
      .sort((b, c) => Math.abs(b.x - a.x) - Math.abs(c.x - a.x))[0];
    if (nearest && Math.abs(nearest.x - a.x) < 55)
      a.face = Math.sign(nearest.x - a.x) || 1;
    a.punch = n;
    a.cool = 14;
    const targets = a.bots.filter(
      (b) => Math.abs(b.x - a.x) < 47 && (b.x - a.x) * a.face >= -7,
    );
    a.combo = targets.length ? a.combo + 1 : 0;
    emit(targets.length ? "hit" : "whoosh", targets[0]?.x);
    for (const b of targets) {
      b.hp--;
      b.wind = 0;
      b.stun = 10;
      b.x += 13 * a.face;
      a.score += 100;
      if (!b.hp) a.fallen.push({ ...b, n, face: a.face });
    }
    a.bots = a.bots.filter((b) => b.hp);
    if (!a.bots.length && a.zone === 2) finish(true, "LAST TRAIN CLEARED");
  }
  for (const b of a.bots) {
    if (b.stun) {
      b.stun--;
      continue;
    }
    if (b.cool) {
      b.cool--;
      continue;
    }
    const gap = a.x - b.x;
    if (b.wind) {
      if (!--b.wind) {
        b.cool = 24;
        b.attack = n;
        if (Math.abs(gap) < 42 && !a.guard && !a.immune) {
          a.hp--;
          a.immune = 25;
          a.combo = 0;
          a.hurt = n;
          emit("wrong");
          if (!a.hp) {
            finish(false, "PLATFORM CLOSED");
            break;
          }
        } else if (a.guard) emit("blip");
      }
    } else if (Math.abs(gap) > 29) b.x += Math.sign(gap) * (1.08 + 0.05 * b.i);
    else b.wind = 15;
  }
}

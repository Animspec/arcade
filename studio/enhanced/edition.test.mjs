import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { cues, digest, timeline, packs, paint } from "./engine.mjs";
import { films, step, start } from "./src/state.mjs";

test("All 34 Forge clips load with aligned cues", () => {
  assert.equal(Object.keys(packs).length, 34);
  assert.equal(cues.hit, 0.5);
  assert.equal(cues.touch, 1);
  assert.equal(cues.launch, 0.33);
});

for (const id of Object.keys(films)) {
  test(id + " has a reproducible winning route and a checked movie", () => {
    const frames = timeline(id);
    assert.equal(frames.length, 432);
    assert.deepEqual(frames, timeline(id));
    const stamp = JSON.parse(readFileSync("checks/" + id + ".json"));
    assert.deepEqual(
      JSON.parse(JSON.stringify(frames.at(-1).events)),
      stamp.events,
    );
    assert.equal(
      stamp.hash,
      digest(readFileSync("../../public/enhanced/" + id + ".mp4")),
    );
    assert(stamp.screen.pass && stamp.screen.frames === 432);
    const snap = (i) =>
      digest(paint(frames[i], i).getImageData(0, 0, 384, 216).data);
    const late = snap(333);
    assert.notEqual(late, snap(90));
    assert.equal(late, snap(333));
  });
}
function advance(a, n, input = {}) {
  for (let i = 0; i < n; i++) step(a, input, cues);
}
test("A missed duel has no truce", () => {
  const a = start("round");
  advance(a, 430);
  assert(a.end && !a.win && !a.truce);
});
test("Missing the first roof costs one heart and respawns Pip", () => {
  const a = start("sky");
  advance(a, 32, { right: true });
  while (a.n < 100 && a.hp === 3) step(a);
  assert.equal(a.hp, 2);
  assert.equal(a.floor, 0);
  assert.equal(a.y, 132);
  assert(a.ground);
});
test("Guard stops a ticket bot just before contact", () => {
  const a = start("metro");
  a.bots[0].x = a.x + 10;
  advance(a, 15);
  assert.equal(a.bots[0].wind, 1);
  const unguarded = structuredClone(a);
  step(unguarded);
  step(a, { guard: true });
  assert.equal(unguarded.hp, a.hp - 1);
});
test("Rapid inputs cannot steal a turn or reuse a herb", () => {
  const a = start("bloom");
  advance(a, 27, { move: 1 });
  assert.equal(a.curse, 20);
  step(a, { move: 3 }, cues);
  assert.equal(a.curse, 16);
  advance(a, 38, { move: 3 });
  assert(a.herb && a.turn === 1);
  advance(a, 66, { move: 3 });
  assert(!a.herb && a.turn === 2);
  step(a, { move: 3 }, cues);
  assert.equal(a.wait, 0);
});

import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { validateAnimSpec } from "animspec";
import { execFileSync } from "node:child_process";
import { vocab, stories } from "../public/stories.js";
import { checkFlash } from "./kit/check-flash.mjs";
const path = (file) => new URL("../public/" + file, import.meta.url).pathname;
const digest = (bytes) => createHash("sha256").update(bytes).digest("hex");
function valid(spec) {
  const result = validateAnimSpec(spec);
  assert.deepEqual(result.errors, []);
  assert.deepEqual(result.dropped, []);
  assert.ok(result.valid);
}
test("Each starter layer is valid and has a gallery example", () => {
  for (const [name, , , json] of vocab) {
    const assets =
      name === "image"
        ? JSON.parse(readFileSync(path("films/round.json"))).assets
        : {};
    valid({ background: "black", assets, layers: [JSON.parse(json)] });
    for (const ext of ["gif", "png"])
      assert.ok(readFileSync(path("vocab/" + name + "." + ext)).length > 0);
  }
});
for (const { id, beats, isrc } of stories)
  test(id + " — matching reel, timing, credits and playable MP4", async () => {
    const spec = JSON.parse(readFileSync(path("films/" + id + ".json")));
    valid(spec);
    assert.equal(
      digest(readFileSync(path("films/" + id + "-sheet.png"))),
      spec.assets.reel.sha256,
    );
    const layer = spec.layers[0];
    assert.equal(layer.frames / layer.fps, 18);
    assert.ok(
      beats.every(([t], i) => t >= 0 && t < 18 && (!i || beats[i - 1][0] < t)),
    );
    const { frame } = await import("./" + id + ".mjs");
    assert.equal(digest(frame(2).d), digest(frame(2).d));
    assert.notEqual(digest(frame(2).d), digest(frame(16).d));
    const film = path("films/" + id + ".mp4");
    const info = JSON.parse(
      execFileSync("ffprobe", [
        "-v",
        "error",
        "-show_format",
        "-show_streams",
        "-of",
        "json",
        film,
      ]),
    );
    assert.ok(info.format.tags.comment.includes(isrc));
    assert.ok(info.streams.some((s) => s.codec_name === "aac"));
    assert.ok(
      info.streams.some(
        (s) => s.codec_name === "h264" && Number(s.nb_frames) === 432,
      ),
    );
    assert.ok((await checkFlash(film)).pass);
    const packed = execFileSync("unzip", [
      "-p",
      path("kits/" + id + ".zip"),
      "example/story.json",
    ]);
    assert.deepEqual(JSON.parse(packed), spec);
  });
import * as rpg from "./bloom.mjs";
import * as race from "./relay.mjs";
import { cpsPalette } from "../public/games/cps.js";
test("Battle choices change the outcome and the herb is single use", () => {
  const play = (moves) => moves.reduce(rpg.choose, rpg.start());
  assert.equal(play(["Spark", "Spark"]).hp, 0);
  const win = play(["Spark", "Guard", "Spark", "Guard", "Spark"]);
  assert.equal(win.curse, 0);
  assert.equal(win.hp, 6);
  assert.equal(rpg.choose(win, "Spark"), win);
  const healed = play(["Spark", "Guard", "Herb"]);
  assert.equal(healed.hp, 9);
  assert.equal(rpg.choose(healed, "Herb"), healed);
});
test("Race checks each crossing once, including a late frame", () => {
  let state = race.start();
  race.route.forEach((lane, i) => {
    state = race.steer(state, lane - state.lane);
    state = race.advance(state, race.deadline(i));
    assert.equal(state.score, i + 1);
    assert.deepEqual(race.advance(state, race.deadline(i)), state);
  });
  assert.equal(state.score, 7);
  assert.ok(race.advance(race.start(), race.finish).score < race.target);
  assert.equal(race.steer(race.start(), 9).lane, 1);
});
test("CPS-1 study quantizes RGB and preserves alpha", () => {
  const sample = () => new Uint8ClampedArray([255, 31, 0, 129]);
  assert.deepEqual([...cpsPalette(sample(), 15)], [255, 34, 0, 129]);
  assert.deepEqual([...cpsPalette(sample(), 0)], [85, 11, 0, 129]);
});
test("Browser kit draws the same artwork as the Node scenes", async () => {
  for (const game of ["bloom", "relay"]) {
    const browser = await import("../public/games/" + game + ".mjs");
    const node = await import("./" + game + ".mjs");
    for (const t of [0, 2.25, 8, 16.75])
      assert.equal(digest(browser.frame(t).d), digest(node.frame(t).d));
  }
});

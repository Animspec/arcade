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
    assert.equal(layer.frames, 216);
    assert.equal(layer.fps, 12);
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
        (s) =>
          s.codec_name === "h264" &&
          s.avg_frame_rate === "24/1" &&
          Number(s.nb_frames) === layer.frames * 2,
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
  for (const game of ["bloom", "relay", "sky", "metro"]) {
    const browser = await import("../public/games/" + game + ".mjs");
    const node = await import("./" + game + ".mjs");
    for (const t of [0, 2.25, 8, 16.75])
      assert.equal(digest(browser.frame(t).d), digest(node.frame(t).d));
  }
});

import * as metro from "./metro.mjs";
import * as sky from "./sky.mjs";
import * as midnight from "./midnight.mjs";

test("Ticket bots can be guarded, defeat Nova, or be cleared across both blocks", () => {
  const nova = metro.start(),
    defended = metro.start(),
    idle = metro.start();
  for (let i = 0; i < 520; i++) {
    metro.step(nova, { right: true, strike: true });
    metro.step(defended, { guard: true });
    metro.step(idle, {});
  }
  assert.equal(defended.hp, 8);
  assert.equal(idle.hp, 0);
  assert.match(nova.end, /Line open/);
  assert.equal(nova.zone, 2);
  assert.equal(nova.score, 1600);
  assert.equal(metro.start().score, 0);
});
test("Pip can deliver every letter or fall and return to a checkpoint", () => {
  const a = sky.start();
  for (let i = 0; i < 360; i++)
    sky.step(a, { right: true, jump: i >= 24 && (i - 24) % 50 === 0 });
  assert.match(a.end, /Delivered/);
  assert.equal(a.hearts, 3);
  assert.equal(sky.count(a), 3);
  const b = sky.start();
  while (b.hearts === 3 && b.tick < 100) sky.step(b, { right: true });
  assert.equal(b.hearts, 2);
  assert.equal(b.checkpoint, 0);
  assert.equal(b.x, 20);
  for (let i = 0; i < 300; i++) sky.step(b, { right: true });
  assert.equal(b.hearts, 0);
});
test("Three effects and three palettes give nine distinct, repeatable frames", () => {
  const seen = new Set();
  for (const mode of midnight.modes.keys())
    for (const palette of Object.keys(midnight.colors)) {
      const snapshot = (t) => digest(midnight.draw(t, { mode, palette }).d);
      const a = snapshot(1);
      assert.notEqual(a, snapshot(2));
      assert.equal(a, snapshot(1));
      seen.add(a);
    }
  assert.equal(seen.size, 9);
});

import { cabinet } from "../public/machines.js";

test("The floor has unique names, valid destinations and matching marquees", async () => {
  const routes = new Set(),
    names = new Set();
  for (const f of stories) {
    assert.match(f.id, /^[a-z]+(?:-[a-z]+)*$/);
    assert.ok(!names.has(f.title), f.title);
    names.add(f.title);
    assert.equal(f.filmHref, "#" + f.id);
    assert.equal(f.href, f.game ? "#play-" + f.id : f.filmHref);
    for (const href of new Set([f.filmHref, f.href])) {
      assert.ok(!routes.has(href), href);
      routes.add(href);
    }
    const html = cabinet(f);
    assert.ok(html.includes('href="' + f.href + '"'));
    assert.ok(html.includes("<strong>" + f.title + "</strong>"));
    assert.ok(html.includes('src="films/' + f.id + '.png"'));
    assert.ok(readFileSync(path("films/" + f.id + ".png")).length);
    if (f.game) {
      const game = await import("./" + f.id + ".mjs");
      if (game.title) assert.equal(game.title, f.title);
      assert.ok(readFileSync(path("games/" + f.id + ".mjs")).length);
    }
  }
});
test("The site import map and cache keys match the deployed code", () => {
  execFileSync(process.execPath, [
    path("../tools/version-site.mjs"),
    "--check",
  ]);
});

test("Pip workshop kit matches the published cue sheet and source", () => {
  function unpack(file) {
    const bytes = execFileSync("unzip", [
      "-p",
      path("kits/pip-forge.zip"),
      file,
    ]);
    assert.deepEqual(
      bytes,
      readFileSync(new URL("./forge/" + file, import.meta.url)),
    );
    return bytes;
  }
  const actor = JSON.parse(unpack("night/courier/animation.json"));
  const { cues, count, rate } = JSON.parse(unpack("night/report.json"));
  assert.equal(actor.frameCount, 55);
  assert.equal(actor.durationSeconds * rate, count);
  assert.equal(actor.events.length, 6);
  for (const event of actor.events)
    assert.equal(cues[event.name.slice("custom:".length)], event.atMs / 1000);
  for (const name of [
    "night/render.mjs",
    "night/harbor.mjs",
    "night/wing/animation.json",
    "forge-runtime.mjs",
    "FORGE-LICENSE.txt",
  ])
    unpack(name);
});
for (const [name, frames, width, height] of [
  ["jump", 96, 960, 576],
  ["light", 288, 1152, 648],
  ["pair", 288, 1152, 400],
])
  test("Pip " + name + " has a poster and a silent 24 fps film", async () => {
    const stem = path("films/pip-" + name);
    const poster = readFileSync(stem + ".png");
    assert.equal(poster.readUInt32BE(16), width);
    assert.equal(poster.readUInt32BE(20), height);
    const film = stem + ".mp4";
    const { streams } = JSON.parse(
      execFileSync("ffprobe", [
        "-v",
        "error",
        "-show_streams",
        "-of",
        "json",
        film,
      ]),
    );
    assert.equal(streams.length, 1);
    const [video] = streams;
    assert.equal(video.codec_name, "h264");
    assert.equal(video.avg_frame_rate, "24/1");
    assert.equal(Number(video.nb_frames), frames);
    assert.equal(video.width, width);
    assert.equal(video.height, height);
    assert.ok((await checkFlash(film)).pass);
  });

import { shorts } from "../public/forge.js";

test("Forge shorts have distinct routes, working media and timed scene links", () => {
  const routes = new Set(stories.flatMap(f => [f.href, f.filmHref]));
  for (const {id,format,beats} of shorts) {
    assert(!routes.has("#"+id));
    routes.add("#"+id);
    const base = path("films/"+id);
    const info = JSON.parse(execFileSync("ffprobe", [
      "-v","error","-show_streams","-of","json",base+".mp4"
    ]));
    const video = info.streams.find(s => s.codec_type === "video");
    assert.equal(video.nb_frames,"1440");
    assert.equal(video.avg_frame_rate,"24/1");
    const [w,h] = format.split("/").map(Number);
    assert.equal(video.width*h,video.height*w);
    assert(info.streams.some(s => s.codec_type === "audio" && s.channels === 2));
    assert.equal(readFileSync(base+".webp").toString("ascii",8,12),"WEBP");
    assert(readFileSync(base+".vtt","utf8").startsWith("WEBVTT"));
    assert.equal(beats[0][0],0);
    beats.forEach(([time],i) => assert(time < 60 && (!i || time > beats[i-1][0])));
  }
});

import { featured, landing } from "../public/floor.js";
import { jab } from "../public/floor/timings.js";

test("Landing links match the enhanced player, classic archive and cinema", () => {
  const markup = landing();
  const ids = [...markup.matchAll(/ id="([^"]+)"/g)].map((m) => m[1]);
  assert.equal(ids.length, new Set(ids).size);
  assert.equal(new Set(featured).size, 4);
  const player = readFileSync(path("enhanced/edition.js"), "utf8");
  for (const id of featured) {
    const f = stories.find((s) => s.id === id);
    assert.ok(player.includes(f.title));
    assert.ok(markup.includes(cabinet(f, { featured: true })));
    assert.ok(markup.includes(`href="enhanced/#${id}" aria-label="Watch ${f.title}"`));
    assert.ok(markup.includes(`href="${f.filmHref}" aria-label="Learn how ${f.title} works"`));
    assert.ok(readFileSync(path("floor/" + id + ".png")).length);
    assert.ok(readFileSync(path("enhanced/" + id + ".mp4")).length);
  }
  const archive = markup.split('id="archive"')[1];
  for (const f of stories) assert.ok(archive.includes(cabinet(f)));
  for (const f of shorts) assert.ok(markup.includes(`href="#${f.id}"`));
});

test("Marquee has four silent six-second cuts and the comparison matches Kai’s clip", async () => {
  const file = path("floor/reel.mp4");
  const { streams } = JSON.parse(execFileSync("ffprobe", [
    "-v", "error", "-show_streams", "-of", "json", file,
  ]));
  assert.equal(streams.length, 1);
  assert.equal(streams[0].codec_name, "h264");
  assert.equal(streams[0].r_frame_rate, "24/1");
  assert.equal(+streams[0].nb_frames, 24 * 6 * featured.length);
  const report = await checkFlash(file);
  assert.ok(report.pass);
  const clip = JSON.parse(readFileSync(path("../studio/enhanced/assets/kai-jab/animation.json")));
  assert.equal(jab.length, clip.frameCount);
  assert.equal(jab.reduce((sum, p) => sum + p.hold, 0), clip.durationSeconds * 1000);
  assert.equal(jab.filter((p) => p.offset === 0).length, 1);
  for (const [name, width] of [["classic", 240], ["enhanced", 384], ["poses", 200]]) {
    const png = readFileSync(path("floor/" + name + ".png"));
    assert.equal(png.readUInt32BE(16), width * jab.length);
  }
});

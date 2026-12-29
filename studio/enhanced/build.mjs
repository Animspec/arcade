import { rolldown } from "rolldown";
import {
  mkdirSync,
  writeFileSync as write,
  readFileSync as read,
} from "node:fs";
import { createCanvas, loadImage } from "@napi-rs/canvas";
import { packs, cues, digest } from "./engine.mjs";
import { films } from "./src/state.mjs";
const root = "../../public/enhanced/";
mkdirSync(root, { recursive: true });
const url = (bytes, type = "image/png") =>
  "data:" + type + ";base64," + bytes.toString("base64");
const bundle = await rolldown({ input: "src/player.mjs" });
const { output } = await bundle.generate({ format: "iife" });
const pack = {};
for (const [id, p] of Object.entries(packs)) {
  pack[id] = {
    layer: { ...p.layer, holds: p.layer.holds.split(",").map(Number) },
    url: url(p.images[id]),
  };
}
const plate = await loadImage("masters/places.png");
const ctx = createCanvas(1152, 648).getContext("2d");
ctx.imageSmoothingQuality = "high";
ctx.drawImage(plate, 0, 0, 1152, 648);
const places = url(ctx.canvas.toBuffer("image/png"));
const script = (offline) =>
  "window.edition=" +
  JSON.stringify({ packs: pack, cues, places, offline }) +
  ";\n" +
  output[0].code;
const template = read("src/index.html", "utf8");
const web = script();
write(root + "edition.js", web);
write(
  root + "index.html",
  template.replace("edition.js", "edition.js?v=" + digest(web).slice(0, 10)),
);
if (process.argv.includes("--offline")) {
  mkdirSync("output", { recursive: true });
  const offline = { movies: {}, poster: {} };
  for (const id of Object.keys(films)) {
    offline.movies[id] = url(read(root + id + ".mp4"), "video/mp4");
    offline.poster[id] = url(read(root + id + ".png"));
  }
  const local = template
    .replaceAll('href="../', 'href="https://animspec.github.io/arcade/')
    .replace(
      /url\(\.\.\/fonts\/([^.]+).woff2\)/g,
      (_, name) =>
        "url(" +
        url(read("../../public/fonts/" + name + ".woff2"), "font/woff2") +
        ")",
    )
    .replace(
      '<script src="edition.js"></script>',
      () =>
        "<script>" +
        script(offline).replaceAll("</script", "<\\/script") +
        "</script>",
    )
    .replace(
      "</body>",
      () =>
        '<details style="padding:1rem 4%"><summary>Third-party licenses</summary><pre style="white-space:pre-wrap">' +
        [
          "FORGE-LICENSE.txt",
          "../../public/fonts/space-license.txt",
          "../../public/fonts/silkscreen-license.txt",
          "../../LICENSE",
          "../../public/NOTICE.txt",
        ]
          .map((f) =>
            read(f, "utf8").replaceAll("&", "&amp;").replaceAll("<", "&lt;"),
          )
          .join("\n") +
        "</pre></details></body>",
    );
  write("output/Arcade-Enhanced.html", local);
}
await bundle.close();

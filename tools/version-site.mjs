// Give all site modules (including dynamic game imports) one cache key.
// The import map leaves standalone downloads and Node imports untouched.
import { createHash } from "node:crypto";
import { readFileSync, readdirSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../public/", import.meta.url));
const modules = readdirSync(root, { recursive: true })
  .map((name) => name.replaceAll("\\", "/"))
  .filter((name) => /\.m?js$/.test(name))
  .sort();
const hash = createHash("sha256");
for (const name of ["style.css", ...modules])
  hash.update(name).update(readFileSync(root + name));
const version = hash.digest("hex").slice(0, 12);
const imports = Object.fromEntries(
  modules
    .filter((name) => name !== "app.js")
    .map((name) => ["./" + name, "./" + name + "?v=" + version]),
);
const map = JSON.stringify({ imports }, null, 2).replaceAll("\n", "\n      ");
const file = root + "index.html";
const html = readFileSync(file, "utf8");
const next = html
  .replace(/(style\.css|app\.js)\?v=[a-f0-9]+/g, "$1?v=" + version)
  .replace(
    /<script type="importmap">[\s\S]*?<\/script>/,
    '<script type="importmap">\n      ' + map + "\n    </script>",
  );
if (
  !next.includes("app.js?v=" + version) ||
  !next.includes("style.css?v=" + version) ||
  !next.includes(map)
)
  throw Error("Missing cache keys or import map in index.html");
if (process.argv.includes("--check")) {
  if (html !== next)
    throw Error("Refresh the cache keys with node tools/version-site.mjs");
} else if (html !== next) writeFileSync(file, next);

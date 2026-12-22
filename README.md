# AnimSpec Arcade

[Enter the arcade](https://animspec.github.io/arcade/) · [Workshop](https://animspec.github.io/arcade/#workshop) · [Render guide](https://animspec.github.io/arcade/#guide) · [Contribute](CONTRIBUTING.md)

Five original animated shorts teach retro storytelling. Pick a cabinet with the arrow keys and Enter, or tap a screen. Rune Bloom and Neon Relay also let you play. Every cabinet includes a film and an animation lesson. Sound starts muted. Escape returns to the floor.

| Film | Try it | Project |
| --- | --- | --- |
| [Play Rune Bloom](https://animspec.github.io/arcade/#play-bloom) | Time a guard and charge a spell in a turn-based RPG | [ZIP](public/kits/bloom.zip) |
| [Play Neon Relay](https://animspec.github.io/arcade/#play-relay) | Race the blackout and collect five power cells | [ZIP](public/kits/relay.zip) |
| [The Last Save](https://animspec.github.io/arcade/#save) | Freeze the village while a lantern keeps breathing | [ZIP](public/kits/save.zip) |
| [Final Round](https://animspec.github.io/arcade/#round) | Let a second fighter answer the first with a gesture | [ZIP](public/kits/round.zip) |
| [Four Shades of Home](https://animspec.github.io/arcade/#home) | Echo a single symbol in four shades of green | [ZIP](public/kits/home.zip) |

The player lets you jump to a story beat or inspect an individual drawing. The console lab applies five palette rules to the same artwork at its original resolution. It does not emulate hardware. The vocabulary examples demonstrate individual layers and offer copyable starter JSON. Story Studio and Homebrew only assemble text locally. No model, account or API key is required.

## Run locally

Serve the public folder with any static HTTP server, for example:

```sh
python3 -m http.server 3000 --directory public
```

Open http://localhost:3000/. Browser modules and asset links are relative so this also works at the GitHub Pages project path.

## Rebuild and test

Install Node 22+, FFmpeg with libx264, ffprobe, zip and unzip. See [the rendering notes](studio/README.md). The engine runs during production. The website plays pre-rendered MP4s and reads the original sprite sheets on demand.

```sh
cd studio
npm ci
npm start -- save
npm start -- round
npm start -- home
npm start -- bloom
npm start -- relay
cd ..
node tools/city.mjs
bash tools/package.sh
node --test studio/test.mjs
```

The scene modules use the AnimSpec Pixel Sprite kit. The renderer pins the sheet digest, validates the AnimSpec 1.1.1 image layer, renders at 24 fps, checks sampled frames twice and runs a flash screen. A pass is not a certification. Tests also check packaged specs, vocabulary examples, media tracks and attribution.

The gh-pages branch serves the public tree. When publishing a new version, verify the site locally and publish that tree only. Keep the main branch for source, tests and licenses.

## Credits

See [NOTICE](NOTICE) for the adapted and vendored AnimSpec code, fonts, gallery examples, sound effects and music. Three tracks by Kevin MacLeod (incompetech.com) were edited and mixed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Retain the applicable credits when sharing a remix. The original code and artwork use [Apache 2.0](LICENSE).

## Interactive studies

The [CPS-1 color study](https://animspec.github.io/arcade/#cps) demonstrates 4-bit RGB channels and a shared brightness slider. It is a local teaching example. The four original console mappings come from the trailer kit.

The playable RPG and race use a portable subset of the AnimSpec Pixel Sprite kit and the same scene functions as the scripted film. After editing studio/bloom.mjs or studio/relay.mjs, run `node tools/browser-kit.mjs` to refresh the browser copies. The packaging script does this automatically. The new ZIPs include standalone playable versions in play/.

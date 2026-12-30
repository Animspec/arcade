# AnimSpec Arcade

[Enter the arcade](https://animspec.github.io/arcade/) · [Workshop](https://animspec.github.io/arcade/#workshop) · [Render guide](https://animspec.github.io/arcade/#guide) · [Contribute](CONTRIBUTING.md)

The landing page opens with a silent reel of four enhanced games. Use the preview controls to pick a scene or pause it. The reel starts paused for reduced motion and data saving. Pick a cabinet with the arrow keys and Enter, or tap a screen. Watch opens the enhanced film and its pose inspector. Learn opens the original lesson.

Select **Show all 8 originals** to explore the classic cabinets, including four games and the After Midnight live mixer. Arcade cinema features Sunwake and The Tide Machine. **How it works** takes you to Behind the pixels, where you can compare the first jab in both versions of Final Round, pose by pose.

**Enhanced editions** · [Watch and play four new cuts](https://animspec.github.io/arcade/enhanced/) or [rebuild them](studio/enhanced/). Final Round adds a timing challenge. Skybound Courier, Metro Justice and Rune Bloom put the same character poses in the films and the games. To try them locally, run `python3 -m http.server 8000 --directory public` from the repository root and open [the enhanced player](http://localhost:8000/enhanced/). The original eight lessons and project downloads remain available below.

[Pip and the Last Light](https://animspec.github.io/arcade/#forge) is a separate workshop study. Compare the same drawings with even spacing and Agent Sprite Forge timing, then [rebuild both cuts](studio/forge/).

| Film | Try it | Project |
| --- | --- | --- |
| [Play Metro Justice](https://animspec.github.io/arcade/#play-metro) | Read a warning and guard against ticket bots on a CPS-inspired street | [ZIP](public/kits/metro.zip) |
| [Play Skybound Courier](https://animspec.github.io/arcade/#play-sky) | Jump across seven roofs with Pip and collect the mail | [ZIP](public/kits/sky.zip) |
| [Mix After Midnight](https://animspec.github.io/arcade/#play-midnight) | Change the effect, palette and speed of a live demoscene | [ZIP](public/kits/midnight.zip) |
| [Play Rune Bloom](https://animspec.github.io/arcade/#play-bloom) | Time a guard and charge a spell in a turn-based RPG | [ZIP](public/kits/bloom.zip) |
| [Play Neon Relay](https://animspec.github.io/arcade/#play-relay) | Race the blackout and collect five power cells | [ZIP](public/kits/relay.zip) |
| [The Last Save](https://animspec.github.io/arcade/#save) | Freeze the village while a lantern keeps breathing | [ZIP](public/kits/save.zip) |
| [Final Round](https://animspec.github.io/arcade/#round) | Let a second fighter answer the first with a gesture | [ZIP](public/kits/round.zip) |
| [Four Shades of Home](https://animspec.github.io/arcade/#home) | Echo a single symbol in four shades of green | [ZIP](public/kits/home.zip) |

The player lets you jump to a story beat or inspect an individual drawing. The console lab applies five palette rules to the same artwork at its original resolution. It does not emulate hardware. The vocabulary examples demonstrate individual layers and offer copyable starter JSON. Story Studio and Homebrew only assemble text locally. No model, account or API key is required.

## One-minute Forge films

- [Sunwake](https://animspec.github.io/arcade/#sunwake) follows Pip from a moonlit village to a dragon’s shrine. Study the camera path at 00:10 and the handoff at 00:40.
- [The Tide Machine](https://animspec.github.io/arcade/#the-tide-machine) turns a pinball record into a choice. Follow the wrench at 00:13 and the cursor at 00:37.

These scripted films have separate Workshop players, English sound captions and original instrumental scores. See the [Director exercises](https://animspec.github.io/video-director/#watch-sunwake) and [animspec-world](https://github.com/Animspec/animspec-skills/tree/main/skills/animspec-world). The software licenses do not grant separate rights to the scores.

## Run locally

Choose a static server with HTTP range support so the story buttons can seek inside a movie. From the project root with Node.js 22.12 or newer, run the following command.

```sh
npx vite@7 preview --outDir public --host 127.0.0.1 --port 3000
```

Open http://127.0.0.1:3000/. Browser modules and asset links are relative so this also works at the GitHub Pages project path.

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
npm start -- metro
npm start -- sky
npm start -- midnight
cd ..
node tools/city.mjs
bash tools/package.sh
node --test studio/test.mjs
```

The scene modules use the AnimSpec Pixel Sprite kit. The renderer pins the sheet digest, validates the AnimSpec 1.1.1 image layer, renders at 24 fps, checks sampled frames twice and runs a flash screen. A pass is not a certification. Tests also check packaged specs, vocabulary examples, media tracks and attribution.

To regenerate the landing page assets, run `npm ci` and `node marquee.mjs` in `studio/enhanced`. This renders the 24-second reel without scoreboards, checks all 576 frames, and extracts the comparison strips from the two cuts at matching offsets from the first strike.

After editing any site module or CSS, run `node tools/version-site.mjs` before testing. The packaging command runs it automatically. The import map gives the floor, routes and game modules a common content-based cache key.

The gh-pages branch serves the public tree. When publishing a new version, verify the site locally and publish that tree only. Keep the main branch for source, tests and licenses.

## Credits

See [NOTICE](NOTICE) for the adapted and vendored AnimSpec code, fonts, gallery examples, sound effects and music. Four tracks by Kevin MacLeod (incompetech.com) were edited and mixed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Retain the applicable credits when sharing a remix. The original code and artwork use [Apache 2.0](LICENSE).

## Interactive studies

The [CPS-1 color study](https://animspec.github.io/arcade/#cps) demonstrates 4-bit RGB channels and a shared brightness slider. It is a local teaching example. The four original console mappings come from the trailer kit.

The four games use a portable subset of the AnimSpec Pixel Sprite kit and the same scene functions as the scripted film. After Midnight uses the three AnimSpec primitive drawing methods with a browser canvas adapter. After editing a studio scene, run `node tools/browser-kit.mjs` to refresh the browser copies. The packaging script does this automatically. All five interactive ZIPs include standalone versions in play/.

[Browse good first issues](https://github.com/Animspec/arcade/issues?q=is%3Aissue%20is%3Aopen%20label%3A%22good%20first%20issue%22) to help build a game mechanic. A focused contribution can start with a function and tests. See [CONTRIBUTING.md](CONTRIBUTING.md).

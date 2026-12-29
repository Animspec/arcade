# Arcade Enhanced Edition

Four 18-second films and four short games use the same 34 Agent Sprite Forge clips. Start a local server at the repository root with `python3 -m http.server 8000 --directory public`, then visit [the player](http://localhost:8000/enhanced/). Choose a film, jump to a beat, then open **Inspect character poses**. The move list shows individual drawings and the time in milliseconds until the next pose. **Play game** switches to keyboard or touch. Sound effects in the games are opt-in.

| Cabinet | Watch for | Play |
| --- | --- | --- |
| Final Round | At 1.50 s, Kai’s reach meets Ren’s high block. Each glove has a separate travel distance. The final reach takes a full second. | Tap 1 for jab and 2 for block before the signals expire. Match at least two cues, then choose 3 for a bow to keep the promise. |
| Skybound Courier | Pip keeps his small silhouette. Switch from ascent to descent at the top of the jump and compress the legs on landing. | Use left and right with Space. Collect three letters and reach the mailbox. |
| Metro Justice | The ticket bots signal danger for 15 game ticks. Nova can catch multiple bots in one swing. | Use arrows, hold Space to strike and Shift to guard. Walk right after clearing the first platform. |
| Rune Bloom | The staff releases energy at 330 ms. Give the spell another 550 ms to travel before updating the curse. | Use 1 for Spark, 2 for Guard and 3 for a single herb. Guard a heavy blow to charge the next Spark. |

## Rebuild

Run these commands in `studio/enhanced` with Node 22.13+ (tested on Node 24), npm, FFmpeg with libx264, and ffprobe. Keep the parent folders for the music, fonts and notices.

```sh
npm ci
npm test
npm start
npm run offline
node ../../tools/version-site.mjs
```

- `npm test` checks the supplied films against `checks/`, tests win and loss paths and redraws sample frames out of order. Check the supplied files before re-encoding. FFmpeg builds can produce different file hashes.
- `npm start` renders all films into `../../public/enhanced/`. Use `node render.mjs metro` for one film. Each render validates the AnimSpec layers, compares 34 sampled frames in reverse order and screens the encoded 432 frames for flashes. Review `output/*.json` and the playback before replacing the corresponding reports in `checks/`. The flash screen is a heuristic.
- `npm run build` bundles the web player. `npm run offline` also creates `output/Arcade-Enhanced.html` with fonts, clips, films and licenses embedded. The links to the classic lessons, repositories and music credits use the internet.
- Run `node stills.mjs` for a contact sheet and `node inspect.mjs` to compare glove positions. Refresh the parent site's import map after any player change.

## Making a move

The fighter comparisons, attack studies and companion silhouettes in [Agent Sprite Forge](https://github.com/open-fighter-labs/agent-sprite-forge/tree/b04eff2879d7197150dc0cc62ced638d3f0ddeb8) informed the approach. No artwork from those examples is bundled. Start with a distinct silhouette, draw the weight shift before the strike and decide where the two characters should touch. Check that moment on the stage at 384 × 216. Review repeated frames for changes in clothing or foot placement.

1. The six original illustrated pose sheets and location plate in `masters/` were made for this project with OpenAI image generation. Pip is drawn in code. The registration helper finds the largest connected figure per cell and estimates a foot anchor. Detached props can drop out, so review individual poses before using new art.
2. `cast.mjs` sets per-pose durations and event times. `assets/` contains the ready-to-use v3 packages. For a new export, use a scratch copy with an empty assets folder, install the upstream v1.2.1 exporter dependencies and run `FORGE=/absolute/path/to/agent-sprite-forge bash export.sh`. Pass an actor such as `kai` to export only that set. The script runs the upstream packager and validator. Export QA still requires a visual review.
3. `src/state.mjs` advances a fixed 30 Hz clock. The film supplies inputs from a script. Games supply them from the controls. `src/stage.mjs` lays out the stage, actors and overlays for both.
4. `engine.mjs` loads the clips via [@animspec/forge 0.1.0](https://github.com/Animspec/forge/tree/b683c37) and renders with AnimSpec 1.1.1 at 24 fps. Frames are enlarged 4× with nearest-neighbor sampling. The game draws the atlases directly with the Forge runtime and uses a smaller background plate. The game and film share cues and poses but can differ between sampled frames.
5. See [NOTICE](../../NOTICE) for the Arcade music and kit credits, [LICENSE](../../LICENSE) for the project license and [FORGE-LICENSE.txt](FORGE-LICENSE.txt) for the MIT runtime.

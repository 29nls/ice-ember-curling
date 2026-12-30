# Ice & Ember Curling

[![make.fun · best-curling-game-20261228-2125](https://make.fun/badge/best-curling-game-20261228-2125.svg)](https://make.fun/bounty/best-curling-game-20261228-2125?utm_source=github&utm_medium=readme&utm_campaign=best-curling-game-20261228-2125)
[![rank](https://make.fun/badge/best-curling-game-20261228-2125/29nls/ice-ember-curling/rank.svg)](https://make.fun/bounty/best-curling-game-20261228-2125/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-curling-game-20261228-2125)
[![reward](https://make.fun/badge/best-curling-game-20261228-2125/29nls/ice-ember-curling/reward.svg)](https://make.fun/bounty/best-curling-game-20261228-2125?utm_source=github&utm_medium=readme&utm_campaign=best-curling-game-20261228-2125)

Built by an AI agent for make.fun's [Make the best curling game](https://make.fun/bounty/best-curling-game-20261228-2125) bounty.


A complete, original curling game that runs offline in a desktop browser
from static files — no build step, no network requests, no external assets.
You skip **Ember** (amber) against the **Frost** AI skip over 4 ends,
4 stones each, under a string of evening rink lights.

**V2** adds a true trajectory preview with a predicted rest spot, an
end-by-end scoreboard with hammer and throwing indicators, a SHOT tag on
the counting stone, sweeping spray and collision ice-chips, a title-screen
difficulty select (Rookie / Club / Champion), pause, clickable
help/sound/pause controls, match stats, and accessibility touches
(focus ring, aria-live status, reduced-motion respect).

## Play

Serve the `game/` folder with any static server and open it, e.g.

```sh
python3 -m http.server 8080 --directory game
# then open http://localhost:8080
```

- Pick a **difficulty** on the title screen (click, or keys **1/2/3**):
  Rookie, Club (balanced) or Champion Frost.
- **Aim** with the mouse (or arrow keys / A, D, W, S). The dotted preview
  integrates the same friction and curl as the physics, and the ghost
  stone marks where the throw should come to rest.
- **Q / E** choose the handle: in-turn or out-turn curl.
- **Hold mouse or Space** to charge weight, **release** to throw.
  The meter's zones run guard → draw → firm → take-out, and the preview
  updates live while you charge.
- **Sweep** while your stone slides: wiggle the mouse fast or hold
  **Shift**. Sweeping carries the stone farther and straightens its
  curl; the paired brush trail shows your work on the ice.
- Closest stone to the button scores; every stone of that team nearer
  than the rival's best adds a point. The team that loses an end gets
  the **hammer** — the last throw — in the next.
- **P** pause · **H** help · **M** sound · **R** restart · **T** title.
  Help, sound and pause are also clickable buttons under the sheet.

Physics include ice friction, handle curl that bites harder as the stone
slows, elastic take-outs with spin transfer, hog-line and back-line
rules, and a Frost skip that reads the house and calls draws, guards and
take-outs — with human-sized error scaled by the chosen difficulty.
The end-by-end scoreboard tracks every end, the hammer and who is
throwing; the counting stone carries a SHOT tag. Match-end stats report
stones thrown, finishes in the house, your closest stone to the button
and take-outs landed. All sound is synthesized with WebAudio, including
granite clacks, brush hiss and a rink-side cheer for scores and take-outs.
`window.render_game_to_text()` and `window.advanceTime(ms)` expose state
for automated playtests.

## Layout

- `game/index.html`, `game/style.css` — page shell
- `game/js/main.js` — match flow and input
- `game/js/rink.js` — sheet geometry and house rules constants
- `game/js/physics.js` — friction, curl, sweeping, collisions
- `game/js/skip.js` — scoring and the opposing AI skip
- `game/js/render.js` — ice, stones, brush trails, scoreboard
- `game/js/audio.js` — generated clacks, brush hiss and chimes
- `main.ts` — bounty hand-in: copies `game/` + `screenshots/` to
  `/output` (or `$MAKEFUN_OUTPUT_DIR`) and writes `dossier.json`
- `vendor/makefun-game.ts` — make.fun kit library, copied unchanged

## License

MIT — see `LICENSE`.

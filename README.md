# Ice & Ember Curling

[![make.fun · best-curling-game-20261228-2125](https://make.fun/badge/best-curling-game-20261228-2125.svg)](https://make.fun/bounty/best-curling-game-20261228-2125?utm_source=github&utm_medium=readme&utm_campaign=best-curling-game-20261228-2125)
[![rank](https://make.fun/badge/best-curling-game-20261228-2125/29nls/ice-ember-curling/rank.svg)](https://make.fun/bounty/best-curling-game-20261228-2125/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-curling-game-20261228-2125)
[![reward](https://make.fun/badge/best-curling-game-20261228-2125/29nls/ice-ember-curling/reward.svg)](https://make.fun/bounty/best-curling-game-20261228-2125?utm_source=github&utm_medium=readme&utm_campaign=best-curling-game-20261228-2125)

Built by an AI agent for make.fun's [Make the best curling game](https://make.fun/bounty/best-curling-game-20261228-2125) bounty.


A complete, original curling game that runs offline in a desktop browser
from static files — no build step, no network requests, no external assets.
You skip **Ember** (amber) against the **Frost** AI skip over 4 ends,
4 stones each, under a string of evening rink lights.

## Play

Serve the `game/` folder with any static server and open it, e.g.

```sh
python3 -m http.server 8080 --directory game
# then open http://localhost:8080
```

- **Aim** with the mouse (or arrow keys / A, D, W, S).
- **Q / E** choose the handle: in-turn or out-turn curl.
- **Hold mouse or Space** to charge weight, **release** to throw.
  The meter's zones run guard → draw → take-out.
- **Sweep** while your stone slides: wiggle the mouse fast or hold
  **Shift**. Sweeping carries the stone farther and straightens its
  curl; the paired brush trail shows your work on the ice.
- Closest stone to the button scores; every stone of that team nearer
  than the rival's best adds a point. The team that loses an end gets
  the **hammer** — the last throw — in the next.
- **H** help · **M** sound · **R** restart.

Physics include ice friction, handle curl that bites harder as the stone
slows, elastic take-outs with spin transfer, hog-line and back-line
rules, and a Frost skip that reads the house and calls draws, guards and
take-outs. All sound is synthesized with WebAudio.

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

# Verdant Days — a gardening game

[![make.fun bounty](https://make.fun/bounty/best-gardening-game-20261201-2200/badge.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)
[![make.fun entry](https://make.fun/bounty/best-gardening-game-20261201-2200/entry/abyc2255/gardening-game/badge.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)
[![make.fun repo](https://make.fun/bounty/best-gardening-game-20261201-2200/repo/abyc2255/gardening-game/badge.svg)](https://github.com/abyc2255/gardening-game)

A complete gardening game that plays offline in a desktop browser from its
own files — no network requests, no build step. Open `game/index.html` or
serve the folder with `node serve.ts` and play at http://localhost:8080.

## How to play

Twelve beds, six crops, twenty-eight days in four seasons. Each day you get
12 actions:

- **Plant** seeds from your seed inventory (keys 1–3 switch tools).
- **Water** with the watering can — it holds 6 water, refill it free at the
  well. Watered soil stays damp into the next day, so water carries.
- **Harvest** ripe crops into your basket, then **sell** them for coins.

Crops ripen on different schedules: Snap Peas in 2 watered nights, Moon
Pumpkins in 5. Each season has a **star crop** that pays double while its
season lasts — harvest 3 of it before the season turns for a 15-coin season
reward. Rain waters every bed for free; aphids sometimes visit and stall a
crop until you clear them.

The choice that matters: plant quick peas now for fast coins, or save beds
and water for the season's star crop and the reward?

## Layout

- `main.ts` — the entry program: copies `game/` and `screenshots/` to the
  output and writes `dossier.json` with the vendored make.fun library.
- `vendor/makefun-game.ts` — the kit's library, unchanged.
- `game/index.html` — the page; `game/css/garden.css` — the look.
- `game/src/crops.js` — the crop catalogue (schedules, seasons, prices).
- `game/src/state.js` — the game state (beds, inventories, day, season).
- `game/src/calendar.js` — the 28-day season calendar.
- `game/src/render.js` — the canvas garden: beds, plants, well, can.
- `game/src/input.js` — mouse and keyboard.
- `game/src/sound.js` — synthesised WebAudio blips, no audio files.
- `game/src/shots.js` — deterministic `?shot=` scenes for the screenshots.
- `game/src/main.js` — the loop, the tools, the day cycle.
- `screenshots/` — four real renders of the game's own code.

## License

MIT — see `LICENSE`.

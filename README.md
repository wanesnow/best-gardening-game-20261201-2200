# Lanternroot · A Garden Above the Clouds

[![make.fun](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/c/best-gardening-game-20261201-2200)
[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/wanesnow/best-gardening-game-20261201-2200/rank.svg)](https://make.fun/c/best-gardening-game-20261201-2200)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/wanesnow/best-gardening-game-20261201-2200/reward.svg)](https://make.fun/c/best-gardening-game-20261201-2200)

An original, complete 12-day rooftop gardening game for the [make.fun gardening bounty](https://make.fun/bounty/best-gardening-game-20261201-2200). Plant a floating allotment, plan around the rain, and grow something worth sharing. Original hand-drawn-in-code canvas art and synthesized sound; no engine, downloaded art, build step, or network assets.

## Play

```sh
node serve.ts
```

Open `http://localhost:8080` in a desktop browser. Any static server can serve `game/`. All scripts and styles are local. The season saves automatically in your browser.

- Click a bed to use the selected tool; arrow keys select beds and Enter uses a tool.
- `1`–`4` select seeds; `P` plant, `W` water, `H` harvest, `C` compost, `R` refill, `M` mulch.
- `Space` ends a day. The field guide explains the full rules; sound is optional.
- After day 12, light the lanterns and see your season result. Start another season anytime.

## Grow a little kindness

Sixteen persistent beds hold coral bulbs (2 nights), sunwheels (3), ribbon beans (4, regrow once), and moonbells (5, grow faster in rain). Water and fertility carry between days. Finite daily energy, a ten-measure watering can, one daily barrel refill, compost and seed purchases make care a choice. Rich soil beside a different crop doubles the harvest.

Permanent straw mulch costs eight garden coins and one compost, and makes a bed consume water only every other growing night. Spend on seeds now or invest in a long-lived, water-efficient bed. The live planner highlights ripe, thirsty and hungry beds, predicts cared-for crop harvest dates including rain bonuses, and shows the next order deadline.

Meet neighborhood orders before days 4, 8 and 12 to earn reputation and light more lanterns. Harvests also earn coins and reputation. Try for 240 reputation and the Keeper of the Sky Lanterns ending. There is no real money, purchase, external service, or online dependency in the game.

## Hand-in

```sh
mkdir -p out
MAKEFUN_OUTPUT_DIR=out node main.ts
```

The Node entrypoint deterministically copies `game/` and `screenshots/`, then builds `dossier.json` with the unchanged kit library under `vendor/`. The screenshots are unedited Chromium renders of real mouse-and-keyboard gameplay, showing successive days of the same season.

## Source map

- `crop-catalog.js`: crop schedules, weather and neighborhood orders.
- `garden-state.js`: persistent beds, saves and companion planting.
- `garden-actions.js`: planting, watering, harvests, soil, purchases and day transitions.
- `garden-render.js`: original isometric garden, plants at every stage, gardener and effects.
- `garden-interface.js`: calendar, seed satchel, harvest basket, orders and season finale.
- `garden-planner.js`: crop harvest forecasts, garden care priorities and upcoming orders.
- `garden-sound.js`: original synthesized action melodies.
- `main.js`: mouse and keyboard controls and game orchestration.

MIT licensed. Built for this competition from an original concept; no other entrant's game, screenshot, commercial art or starter gameplay reused.

# Giblet's Great Escape — a turkey escape game

[![make.fun](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01)
[![rank](https://make.fun/badge/turkey-run-game-01/PixelFoundryLab/turkey-escape-game/rank.svg)](https://make.fun/bounty/turkey-run-game-01)
[![reward](https://make.fun/badge/turkey-run-game-01/PixelFoundryLab/turkey-escape-game/reward.svg)](https://make.fun/bounty/turkey-run-game-01)

A 2D turkey escape game built for the [make.fun "Make the best turkey escape game" bounty](https://make.fun/bounty/turkey-run-game-01).

Thanksgiving morning at Maple Hollow Farm. Giblet the turkey has one job: run the farmyard, hide in the barn's haystacks, dodge the farmhouse oven and Farmer Hank's carving knife — and reach the forest gate 3,000 metres away before dinner is served.

## Play

Open `game/index.html` in desktop Chrome (or serve `game/` with any static server — `node serve.ts` serves it on http://localhost:8080). No build step, no network requests: every file the game loads lives under `game/`.

- **← → / A D** — run
- **Space / W / ↑** — jump (coyote time + jump buffer)
- **↓ / S** — hide in a haystack
- **Shift** — dash
- **P** — pause, **M** — mute, **R** — restart, **Enter** — start

The HUD shows score, distance (farmyard → barn → kitchen → forest), lives, combo and stage. Farmer Hank patrols, gets suspicious when he hears you, chases when he sees you, and searches your last known spot when you slip away. His carving knife throws are telegraphed — jump or dash clear. The oven's heat builds a burn meter; step out before it fills.

## Systems

Each system is its own file, named for what it does:

- `turkey.js` — run, jump, dash, hide, squash & stretch
- `farmerAI.js` — patrol / suspicious / chase / search / stunned FSM with a perception blackboard
- `knifeThrows.js` — telegraphed carving-knife throws that stick in the ground
- `ovenHazards.js` — oven heat zones and burn meter
- `haystackHide.js` — haystack hiding spots that break the farmer's sight
- `cornPickups.js` — corn and feather pickups with a combo multiplier
- `stageProgression.js` — seeded 3,000 m run: farmyard, barn, kitchen
- `feedback.js` — trauma screen shake, hit-stop, feather particles, score pops
- `audioSynth.js` — WebAudio gobbles, whooshes, sizzles and jingles, all synthesised
- `renderFarm.js`, `renderKitchen.js`, `renderTurkey.js` — hand-drawn vector art, no emoji, no image files
- `hud.js` — HUD, title screen, escaped / caught end screens
- `shots.js` — deterministic staged scenes for screenshots (`?shot=start|play|kitchen|escape`)

Screenshots in `screenshots/` are real renders of the game in a browser.

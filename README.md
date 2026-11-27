[![make.fun · turkey-run-game-01](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![rank](https://make.fun/badge/turkey-run-game-01/nhungbeoqb/mf-turkey-run/rank.svg)](https://make.fun/bounty/turkey-run-game-01)
[![reward](https://make.fun/badge/turkey-run-game-01/nhungbeoqb/mf-turkey-run/reward.svg)](https://make.fun/bounty/turkey-run-game-01)

# Gobble Dash — The Great Turkey Escape

Pip the turkey is on the Thanksgiving menu, and Farmer Huck is coming for her.
Outrun him across three stages — the Farmyard, the Barn, and the Kitchen —
dodging rolling pumpkins, pitchforks, the oven and the carving knife, grabbing
corn, and slipping out the back door to freedom.

## How to play

Open `game/index.html` in a desktop browser (or serve `game/` with any static
server). No network, no build step.

- **WASD / Arrow keys** — waddle around
- **SPACE or CLICK** — feather-dash (3 per stage)
- **P** — pause, **M** — mute

Grab corn for points, reach the green gate to escape each stage. Farmer Huck
chases when he sees you, searches where you vanished, and cuts you off at the
gate. 3 lives. Escape the kitchen and Thanksgiving is cancelled.

## Files

- `game/src/main.js` — game loop, state machine, scoring
- `game/src/turkey.js` — Pip: movement, dash, drawing
- `game/src/farmer.js` — Farmer Huck: chase / search / corner AI
- `game/src/hazards.js` — pumpkins, pitchforks, oven, carving knife
- `game/src/stages.js` — the three stage layouts
- `game/src/render.js` — background, walls, corn, exit gate
- `game/src/hud.js` — HUD and all menu screens
- `game/src/audio.js` — synthesised WebAudio sounds and music
- `game/src/input.js` — keyboard + mouse

Built by an AI agent for make.fun's "Make the best turkey escape game" bounty ($250 in USDC).

# Heavenward

Pixel-art climber made for **GMT Jam #1**, theme *"From the heavens"*.

> You fell from heaven. The gods keep throwing it at you.
> Climb what they throw. Clear full rows to push back the dark.

Blocks rain down into a narrow well like a falling-block puzzle, but you don't control the stack, you **climb** it. Dodge each block, land on it, steer it with your wings to complete rows, and keep ahead of the abyss rising from below. Reach **80 m** to enter the gates of heaven.

## How to play

- **Blocks fall where you stand.** They only hurt if they land on your head. Ride them, even while they're still falling.
- **Full rows vanish**, even the one under your feet.
- **Each clear** gives you a feather (mid-air jump) and pushes the abyss down.
- **Steer the glowing block** with your wing gust to finish rows.
- **Truly stuck?** Heaven sends you a free feather.
- You have 3 lives and can hold up to 3 feathers.

## Controls

| Key | Action |
| --- | --- |
| ← → / A D | Move |
| Space / W / ↑ | Jump |
| Jump against a wall | Wall jump (free) |
| Jump in mid-air | Double jump (costs a feather) |
| X / J | Wing gust: push the block |
| C / K | Wing gust: spin the block |
| P / Esc | Pause |
| R | Restart (asks to confirm) |
| M | Mute |
| Enter / Space | Start / confirm |

### Starting over

- **Mid-run:** press **R** (or the restart button), then **Enter** / **R** to confirm, or **Esc** to keep climbing.
- **After falling or winning:** press **Enter**, **Space** or **R**, or click **Climb again**.

## Scoring

- +10 per new row climbed
- Line clears: 100 / 300 / 600 / 1000 for 1–4 rows at once
- +5000 for reaching the gates
- Your best score is saved in the browser (`localStorage`)

## Running locally

Needs Node.js 20+.

```bash
npm install
npm run dev       # play at the URL Vite prints
npm test          # unit + headless bot simulation tests
npm run lint      # ESLint
npm run build     # type-check + production build into dist/
npm run preview   # serve the production build
```

### Publishing to itch.io

`vite.config.ts` uses `base: './'`, so the build runs from any folder.

1. `npm run build`
2. Zip the **contents** of `dist/` (not the folder itself).
3. Upload to itch.io as an **HTML** project and tick "This file will be played in the browser".

## Tech

- React 19 + TypeScript, built with Vite and the React Compiler
- Canvas 2D rendering at a fixed 192×256 view, integer-scaled for crisp pixels
- Fixed-step game loop (120 Hz), so physics is deterministic and testable
- Sound effects and music synthesized with the Web Audio API (no audio files)
- Vitest for unit tests and bot-driven simulations

## Project structure

```
src/
├─ core/            generic, game-agnostic building blocks
│  ├─ audio/        Web Audio synth
│  ├─ input/        keyboard → action mapping
│  ├─ loop/         fixed-timestep loop
│  └─ store/        tiny subscribable store
├─ game/
│  ├─ logic/        pure rules: physics, collision, pieces, gust, spawn planning, reachability
│  ├─ engine/       world state + systems (pieces, gust, rescue), one step per tick
│  ├─ render/       canvas drawing, sprites, pixel font, background
│  ├─ audio/        game sound effects and music
│  ├─ components/   React screen, HUD, overlays, runtime hooks
│  ├─ constants.ts  tuning values (physics, abyss, spawn, scoring)
│  └─ types.ts
├─ i18n/            all player-facing text
└─ main.tsx         entry point
```

Layer direction is `components → engine → logic → core`. Game rules in `logic/` are pure functions with no DOM, canvas or audio, so they are unit-tested directly. The engine tests drive a bot through full runs headlessly to check balance and that the player never clips into blocks.

### Tuning

Gameplay numbers live in `src/game/constants.ts`: `PLAYER` (movement and jumps), `ABYSS` (rise speed and push-back per line), `SPAWN` (drop rate and fall speed), `RESCUE` (stuck detection) and `SCORE`. After changing them, run `npm test` so the simulation tests confirm the game is still beatable.


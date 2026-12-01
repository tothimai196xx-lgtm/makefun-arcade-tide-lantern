# TIDE LANTERN — Keeper of the Night Market: 12 tides, 3 lives, 1 Lantern Chain

[![make.fun · best-arcade-game-20261201-2000](https://make.fun/badge/best-arcade-game-20261201-2000.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000?utm_source=github&utm_medium=readme&utm_campaign=best-arcade-game-20261201-2000)
[![rank](https://make.fun/badge/best-arcade-game-20261201-2000/tothimai196xx-lgtm/best-arcade-game-20261201-2000/rank.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-arcade-game-20261201-2000)
[![reward](https://make.fun/badge/best-arcade-game-20261201-2000/tothimai196xx-lgtm/best-arcade-game-20261201-2000/reward.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000?utm_source=github&utm_medium=readme&utm_campaign=best-arcade-game-20261201-2000)

A lantern-keeper arcade game, built for the
[make.fun best arcade game bounty](https://make.fun/bounty/best-arcade-game-20261201-2000).
You are the keeper of a floating night market. For twelve tides the storm
sends its wisps down on the lanterns — catch the lanterns, banish the wisps,
and keep the market lit until dawn.

## The market

The **LANTERN CHAIN** is the whole game: every lantern you catch in a row
grows the chain, and the chain multiplies the next lantern's points, up to
x5. A lantern that drowns in the dark water breaks the chain. A storm-wisp
that touches you snuffs a life — unless your Lantern Pulse banishes it first.

- **12 tides** — each tide lasts 26 seconds, falls faster, and throws more
  wisps than the last. Survive tide 12 and the market shines.
- **3 lives** — shown as little lanterns in the top-left corner.
- **Lantern Chain** — catch lanterns in a row to multiply points up to x5;
  a drowned lantern breaks it.
- **Lantern Pulse** — Space or click sends a ring of light that banishes
  every wisp near the keeper (+25 each). Short cooldown, so timing matters.
- **Tide bonus** — clearing a tide pays 50 × the tide number.
- **Failure feedback** — when you lose a life the game tells you exactly
  why ("A storm-wisp snuffed your lantern!") and what to do next time.
- **Sound** — a soft pentatonic music loop and catch plucks that climb the
  scale with your chain, all synthesised in code with WebAudio. No audio files.

## How to play

| Key / mouse | Action |
|---|---|
| ← → or A / D | Move the keeper |
| Mouse | Steer the keeper toward the pointer |
| Space or click | Lantern Pulse — banish nearby wisps |
| Enter | Start / play again |

Score sits at the top of the screen, lives in the top-left corner, the tide
number in the top-right, and game over always shows the final score, the
tide reached, and the counts behind it.

## Play it

Serve `game/` with any static server and open `game/index.html` in desktop
Chrome — no build step, no network requests, everything is drawn on canvas:

```
node serve.ts   # then open http://localhost:8080
```

Screenshot scenes: `?shot=start` (title), `?shot=play` (tide 1),
`?shot=wave` (tide 6), `?shot=end` (game over).

## Structure

- `game/src/config.js` — tuning: tides, palette, scoring
- `game/src/rng.js` — seeded random for deterministic scenes
- `game/src/world.js` — state, tides, chain, collisions, lives
- `game/src/render.js` — all canvas drawing: sky, water, keeper, HUD
- `game/src/input.js` — keyboard + mouse
- `game/src/audio.js` — WebAudio music and effects, synthesised in code
- `game/src/shots.js` — staged screenshot scenes (real rules, autopilot)
- `game/src/main.js` — boot and frame loop
- `main.ts` — hands the game in: copies `game/` + `screenshots/` to
  `/output` and writes `dossier.json`

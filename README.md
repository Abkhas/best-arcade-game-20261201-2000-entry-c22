# VOID SACRIFICE

[![make.fun](https://make.fun/badge/best-arcade-game-20261201-2000.svg)](https://make.fun/competitions/best-arcade-game-20261201-2000)
[![rank](https://make.fun/badge/best-arcade-game-20261201-2000/Abkhas/best-arcade-game-20261201-2000-entry-c22/rank.svg)](https://make.fun/competitions/best-arcade-game-20261201-2000)
[![reward](https://make.fun/badge/best-arcade-game-20261201-2000/Abkhas/best-arcade-game-20261201-2000-entry-c22/reward.svg)](https://make.fun/competitions/best-arcade-game-20261201-2000)

One sharp verb: **[S] SACRIFICE — spend 1 life, double the score instantly.**
Each sacrifice doubles the CURRENT score, so a late sacrifice is worth far
more than an early one. [F] OFFER (15 shards) makes the boss skip one
DEVOUR. [B] BURST (10) clears the rocks. [O] ORBIT LOCK (5) holds the orbit.

## The game

A comet slingshots around four named planets — SANGUINE, ALABASTER, OCHRE,
UMBER — while THE VOID KING (HP 4/7) runs PULL 8s → DEVOUR 4s → COOL 6s,
and FLARES (2 incoming, 5s) hunt the comet's lane. The look is bright
ivory + oxblood: ink-black comet, oxblood trail, oxblood flash on ivory.

## The save

WAVE 7 OF 12 "SACRIFICE" · SCORE 76,810 · BEST 79,400 · RUNS 46 ·
LIVES 2 · SHARDS 64 · HULL 61% · SACRIFICES 1/3 · ×6 · BOSS HP 4/7 · 0:40

## The ledger (sums exactly to 76,810)

- SLINGSHOT CHAIN 19,800
- STAR SHARDS 14,200
- SACRIFICE DOUBLING 12,500
- PERFECT SACRIFICES 9,800
- WAVE CLEARS 8,100
- BOSS DAMAGE 6,900
- FLARE DODGES 5,510

Without the sacrifice the score would be 64,310 — the game-over screen
shows it, so the doubling reads as arithmetic. The moment shot doubles
that larger base later: 64,310 → 128,620.

## Controls

- [S] SACRIFICE — 1 life → score ×2 (a sacrifice at 1 life ends the run)
- [F] OFFER — 15 shards → the boss skips one DEVOUR
- [B] BURST — 10 shards → clear the rocks
- [O] ORBIT LOCK — 5 shards → hold the orbit 5s
- [P] pause · [Enter] instant restart

## Files

- `game/src/config.js` — the frozen save, the ledger, the costs, the world
- `game/src/state.js` — the run's numbers and the only ways they change
- `game/src/physics.js` — the orbit, the pull, the trail, the seeded dice
- `game/src/world.js` — the deterministic field (seed 231202)
- `game/src/sacrifice.js` — the one verb, its arithmetic, the pick cards
- `game/src/boss.js` — THE VOID KING: PULL 8s → DEVOUR 4s → COOL 6s
- `game/src/input.js` — the keys, and what each one spends
- `game/src/render.js` — the painted canvas, ivory + oxblood
- `game/src/dossier.js` — the game's own record
- `game/src/main.js` — the game loop, the three screens, the live play
- `game/src/sim.js` — the headless logic test (`npm run sim`)

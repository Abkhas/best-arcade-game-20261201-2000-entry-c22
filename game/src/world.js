// VOID SACRIFICE — world: the deterministic field the comet flies in.
// Seed 231202 builds the same field on every machine: the same planets on
// the same orbits, the same rocks in the same places, the same flares on
// the same timer. A run is a record of what the player did in this field,
// never of a field that changed under them.

import { PLANETS, THREATS, WORLD_SEED } from './config.js';
import { rng } from './physics.js';

/** The field: planets (fixed, from config), rocks and shards (seeded). */
export function createWorld(seed = WORLD_SEED) {
  const next = rng(seed);
  const rocks = [];
  for (let i = 0; i < 14; i++) {
    rocks.push({
      x: 0.08 + next() * 0.84,
      y: 0.16 + next() * 0.68,
      r: 0.012 + next() * 0.014,
      vx: (next() - 0.5) * 0.02,
      vy: (next() - 0.5) * 0.02,
    });
  }
  const shards = [];
  for (let i = 0; i < 18; i++) {
    shards.push({
      x: 0.08 + next() * 0.84,
      y: 0.16 + next() * 0.68,
      taken: false,
    });
  }
  return {
    seed,
    planets: PLANETS.map((p) => ({ ...p })),
    rocks,
    shards,
    boss: { x: 0.56, y: 0.30, r: 0.075 },
    cometStart: { x: 0.16, y: 0.55 },
  };
}

/** One step of the world: the rocks drift, the flares count down. */
export function stepWorld(world, dt, state) {
  for (const rock of world.rocks) {
    rock.x += rock.vx * dt;
    rock.y += rock.vy * dt;
    if (rock.x < 0.05 || rock.x > 0.95) rock.vx *= -1;
    if (rock.y < 0.14 || rock.y > 0.92) rock.vy *= -1;
  }
  if (state.flaresSeconds > 0) state.flaresSeconds -= dt;
}

/** Whether the comet touches a rock. */
export function rockTouching(world, comet) {
  for (const rock of world.rocks) {
    const dx = comet.x - rock.x;
    const dy = comet.y - rock.y;
    if (Math.sqrt(dx * dx + dy * dy) < rock.r + 0.012) return rock;
  }
  return null;
}

/** Whether the comet touches a shard — and take it if so. */
export function shardTouching(world, comet) {
  for (const shard of world.shards) {
    if (shard.taken) continue;
    const dx = comet.x - shard.x;
    const dy = comet.y - shard.y;
    if (Math.sqrt(dx * dx + dy * dy) < 0.022) {
      shard.taken = true;
      return shard;
    }
  }
  return null;
}

/** How many shards are still on the field. */
export function shardsLeft(world) {
  return world.shards.filter((s) => !s.taken).length;
}

/** The two flares, on their 5s timer, aimed at the comet's lane. */
export function flarePositions(world, comet) {
  return [
    { x: comet.x + 0.10, y: 0.22, seconds: Math.max(0, THREATS.flaresSeconds) },
    { x: comet.x - 0.12, y: 0.78, seconds: Math.max(0, THREATS.flaresSeconds) },
  ];
}

// VOID SACRIFICE — state: the run's numbers and the only ways they change.
// Every mutation goes through one of these functions, so the sim can test
// each rule in isolation and the game can never drift from its own ledger.

import { BOSS, COSTS, PERFECT_HULL_MIN, PERFECT_MULTIPLIER_MIN, SAVE, THREATS } from './config.js';

/** A fresh run, starting from the frozen save's numbers. */
export function createState() {
  return {
    wave: SAVE.wave,
    waveTotal: SAVE.waveTotal,
    waveName: SAVE.waveName,
    score: SAVE.score,
    best: SAVE.best,
    runs: SAVE.runs,
    lives: SAVE.lives,
    shards: SAVE.shards,
    hull: SAVE.hull,
    sacrificesUsed: SAVE.sacrificesUsed,
    sacrificesMax: SAVE.sacrificesMax,
    multiplier: SAVE.multiplier,
    bossHp: BOSS.hp,
    bossHpMax: BOSS.hpMax,
    bossPhase: 'PULL',
    bossPhaseSeconds: BOSS.pullSeconds,
    bossSkipDevour: false,
    flaresIncoming: THREATS.flaresIncoming,
    flaresSeconds: THREATS.flaresSeconds,
    timerSeconds: SAVE.timerSeconds,
    over: false,
    overReason: '',
    // Pick-card flags. cheaperSacrifice refunds the spent life at the next
    // wave clear; freeSacrifice (the two-card set bonus) waives one cost.
    cheaperSacrifice: false,
    lifeRefundPending: false,
    freeSacrifice: false,
    offerCheap: false,
    perfectSacrifices: 1, // the frozen save's one sacrifice was perfect
    sacrificeLog: [],
  };
}

/** A sacrifice is perfect when the hull and the multiplier are both high. */
export function isPerfectSacrifice(state) {
  return state.hull >= PERFECT_HULL_MIN && state.multiplier >= PERFECT_MULTIPLIER_MIN;
}

/**
 * [S] SACRIFICE: spend 1 life, double the score on the spot. The doubling
 * is permanent — the doubled total is the score from here on. A sacrifice
 * at 1 life ends the run with the doubled score as the final: the last life
 * is spent, and the game-over screen says so ("GAME OVER — LIFE SPENT").
 * Refuses when the sacrifice budget is spent or no life is left to spend.
 */
export function trySacrifice(state) {
  if (state.over) return { ok: false, reason: 'RUN OVER' };
  if (state.sacrificesUsed >= state.sacrificesMax) return { ok: false, reason: 'NO SACRIFICES LEFT' };
  if (state.lives <= 0) return { ok: false, reason: 'NO LIVES LEFT' };
  const free = state.freeSacrifice;
  const perfect = isPerfectSacrifice(state);
  const before = state.score;
  state.score = before * 2;
  if (!free) {
    state.lives -= 1;
    if (state.cheaperSacrifice) state.lifeRefundPending = true;
  }
  state.freeSacrifice = false;
  state.sacrificesUsed += 1;
  if (perfect) state.perfectSacrifices += 1;
  const entry = { before, after: state.score, lives: state.lives, perfect, free };
  state.sacrificeLog.push(entry);
  if (state.lives <= 0) {
    state.over = true;
    state.overReason = 'LIFE SPENT';
  }
  return { ok: true, ...entry };
}

/** A wave clear pays the refund a CHEAPER SACRIFICE promised: the life comes back. */
export function clearWave(state) {
  if (state.lifeRefundPending) {
    state.lifeRefundPending = false;
    state.lives += 1;
  }
  state.wave += 1;
}

/** [F] OFFER: spend 15 shards (5 when CHEAPER OFFER was picked) — the boss skips one DEVOUR. */
export function tryOffer(state) {
  if (state.over) return { ok: false, reason: 'RUN OVER' };
  const cost = state.offerCheap ? COSTS.offerCheapShards : COSTS.offerShards;
  if (state.shards < cost) return { ok: false, reason: 'NOT ENOUGH SHARDS' };
  state.shards -= cost;
  state.bossSkipDevour = true;
  return { ok: true, cost };
}

/** [B] BURST: spend 10 shards, clear the rocks around the comet. */
export function tryBurst(state) {
  if (state.over) return { ok: false, reason: 'RUN OVER' };
  if (state.shards < COSTS.burstShards) return { ok: false, reason: 'NOT ENOUGH SHARDS' };
  state.shards -= COSTS.burstShards;
  return { ok: true, cost: COSTS.burstShards };
}

/** [O] ORBIT LOCK: spend 5 shards, hold the orbit for 5s. */
export function tryLock(state) {
  if (state.over) return { ok: false, reason: 'RUN OVER' };
  if (state.shards < COSTS.lockShards) return { ok: false, reason: 'NOT ENOUGH SHARDS' };
  state.shards -= COSTS.lockShards;
  return { ok: true, cost: COSTS.lockShards };
}

/** A shard pays 100 x the multiplier. */
export function collectShard(state) {
  state.score += THREATS.shardValue * state.multiplier;
  state.shards += 1;
}

/** A slingshot pass close to a planet raises the multiplier, capped at x21. */
export function slingshotPass(state) {
  if (state.multiplier < THREATS.multiplierCap) state.multiplier += 1;
}

/** A rock hit: -15 hull, multiplier reset to x1. Hull at 0 costs a life. */
export function rockHit(state) {
  if (state.over) return;
  state.hull -= THREATS.rockHullDamage;
  state.multiplier = 1;
  if (state.hull <= 0) loseLife(state, 'ROCK HIT');
}

/** A flare hit: -10 hull, multiplier untouched. Hull at 0 costs a life. */
export function flareHit(state) {
  if (state.over) return;
  state.hull -= THREATS.flareHullDamage;
  if (state.hull <= 0) loseLife(state, 'FLARE HIT');
}

/** Losing a life refills the hull; losing the last life ends the run. */
export function loseLife(state, reason) {
  state.lives -= 1;
  state.hull = 100;
  if (state.lives <= 0) {
    state.over = true;
    state.overReason = reason;
  }
}

/** A slingshot pass close enough to hurt the boss: 1 HP of damage. */
export function damageBoss(state) {
  if (state.bossHp > 0) state.bossHp -= 1;
}

/** The frozen save, as a plain record — the dossier and the HUD read this, never a copy. */
export function frozenSave() {
  return { ...SAVE };
}

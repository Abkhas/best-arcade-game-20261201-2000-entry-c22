// VOID SACRIFICE — boss: THE VOID KING, PULL 8s -> DEVOUR 4s -> COOL 6s.
// DEVOUR is the telegraphed danger: the boss pulls everything toward it and
// eats what reaches it. OFFER makes it skip one DEVOUR entirely. The boss
// has 4 of 7 HP left — three slingshot passes have already hurt it.

import { BOSS } from './config.js';

/** The boss, at the frozen save: 4/7 HP, mid-PULL. */
export function createBoss() {
  return {
    name: BOSS.name,
    hp: BOSS.hp,
    hpMax: BOSS.hpMax,
    phase: 'PULL',
    seconds: BOSS.pullSeconds,
    telegraph: 'PULLING — STAY WIDE',
  };
}

/** One second of the boss clock. Returns the phase it is in now. */
export function stepBoss(boss, state, dt) {
  boss.seconds -= dt;
  if (boss.seconds > 0) return boss.phase;
  if (boss.phase === 'PULL') {
    if (state.bossSkipDevour) {
      // OFFER paid: the DEVOUR never happens, straight to COOL.
      state.bossSkipDevour = false;
      boss.phase = 'COOL';
      boss.seconds = BOSS.coolSeconds;
      boss.telegraph = 'DEVOUR SKIPPED — OFFER PAID';
    } else {
      boss.phase = 'DEVOUR';
      boss.seconds = BOSS.devourSeconds;
      boss.telegraph = 'DEVOUR — 4S — GET CLEAR';
    }
  } else if (boss.phase === 'DEVOUR') {
    boss.phase = 'COOL';
    boss.seconds = BOSS.coolSeconds;
    boss.telegraph = 'COOLING — HIT IT NOW';
  } else {
    boss.phase = 'PULL';
    boss.seconds = BOSS.pullSeconds;
    boss.telegraph = 'PULLING — STAY WIDE';
  }
  return boss.phase;
}

/** The pull while DEVOUR is running: everything drifts toward the boss. */
export function devourPull(boss) {
  return boss.phase === 'DEVOUR' ? 1.6 : boss.phase === 'PULL' ? 0.7 : 0.1;
}

/** Whether the boss is eating right now. */
export function isDevouring(boss) {
  return boss.phase === 'DEVOUR';
}

/** The boss's next phase, for the telegraph line. */
export function nextPhase(boss) {
  if (boss.phase === 'PULL') return 'DEVOUR';
  if (boss.phase === 'DEVOUR') return 'COOL';
  return 'PULL';
}

/** The boss's HP as a fraction, for the HP arc. */
export function hpFraction(boss) {
  return boss.hp / boss.hpMax;
}

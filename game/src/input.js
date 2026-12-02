// VOID SACRIFICE — input: the keys, and what each one spends.
// [S] SACRIFICE 1 life -> the score doubles. [F] OFFER 15 shards -> the
// boss skips a DEVOUR. [B] BURST 10 shards. [O] ORBIT LOCK 5 shards.
// Enter restarts instantly; P pauses. Every key answers on the same frame.

import { KEYS } from './config.js';
import { tryBurst, tryLock, tryOffer } from './state.js';
import { doSacrifice } from './sacrifice.js';

/** The key map, as the help line prints it. */
export const KEY_HELP = {
  [KEYS.sacrifice]: 'SACRIFICE 1 LIFE → SCORE ×2',
  [KEYS.offer]: 'OFFER 15 — BOSS SKIPS A DEVOUR',
  [KEYS.burst]: 'BURST 10 — CLEAR THE ROCKS',
  [KEYS.lock]: 'LOCK 5 — HOLD THE ORBIT',
  [KEYS.restart]: 'RESTART',
  [KEYS.pause]: 'PAUSE',
};

/**
 * One key press on a live state. Returns what happened, in words the HUD
 * can print — the cost paid, the refusal, or the restart. Keys 1/2/3 pick
 * a card on the decision screen; the caller applies the picked card.
 */
export function handleKey(state, key) {
  const k = key.length === 1 ? key.toUpperCase() : key;
  if (k === '1' || k === '2' || k === '3') {
    return { action: 'PICK', index: Number(k) - 1, text: `PICK ${k}` };
  }
  if (k === KEYS.sacrifice) {
    const r = doSacrifice(state);
    return r.ok
      ? { action: 'SACRIFICE', text: `SACRIFICE ×2 — ${r.before.toLocaleString('en-US')} → ${r.after.toLocaleString('en-US')}` }
      : { action: 'SACRIFICE', text: `SACRIFICE REFUSED — ${r.reason}` };
  }
  if (k === KEYS.offer) {
    const r = tryOffer(state);
    return r.ok
      ? { action: 'OFFER', text: `OFFER PAID — ${r.cost} SHARDS — DEVOUR SKIPPED` }
      : { action: 'OFFER', text: `OFFER REFUSED — ${r.reason}` };
  }
  if (k === KEYS.burst) {
    const r = tryBurst(state);
    return r.ok
      ? { action: 'BURST', text: `BURST — ${r.cost} SHARDS — ROCKS CLEARED` }
      : { action: 'BURST', text: `BURST REFUSED — ${r.reason}` };
  }
  if (k === KEYS.lock) {
    const r = tryLock(state);
    return r.ok
      ? { action: 'LOCK', text: `ORBIT LOCKED — ${r.cost} SHARDS — 5S` }
      : { action: 'LOCK', text: `LOCK REFUSED — ${r.reason}` };
  }
  if (k === KEYS.restart) return { action: 'RESTART', text: 'RESTART — INSTANT' };
  if (k === KEYS.pause) return { action: 'PAUSE', text: 'PAUSED' };
  return { action: 'NONE', text: '' };
}

/** Whether a key is one of the game's keys at all. */
export function isGameKey(key) {
  const k = key.length === 1 ? key.toUpperCase() : key;
  if (k === '1' || k === '2' || k === '3') return true;
  return Object.values(KEYS).includes(k);
}

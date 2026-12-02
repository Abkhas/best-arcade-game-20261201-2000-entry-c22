// VOID SACRIFICE — sacrifice: the one mastered verb, and its arithmetic.
// Spend 1 life, double the score. The doubling compounds: each sacrifice
// doubles the CURRENT score, so a late sacrifice is worth far more than an
// early one. The game-over screen shows the score WITH and WITHOUT the
// sacrifice, so the payoff reads as arithmetic on the sheet, not as a claim.
//
// The frozen save's one sacrifice added exactly 12,500: the score without
// it would be 76,810 - 12,500 = 64,310. The moment shot doubles that larger
// base later: 64,310 -> 128,620.

import { COSTS, MOMENT_DOUBLED_SCORE, SAVE, SCORE_WITHOUT_SACRIFICE } from './config.js';
import { isPerfectSacrifice, trySacrifice } from './state.js';

/** What one sacrifice is worth at a given score: the score itself, doubled. */
export function sacrificePreview(score) {
  return { before: score, after: score * 2, gained: score };
}

/** The frozen save's sacrifice, as the ledger records it. */
export function frozenSacrificeValue() {
  return { added: 12500, without: SCORE_WITHOUT_SACRIFICE, with: SAVE.score };
}

/** The moment shot's later sacrifice: the without-sacrifice base, doubled. */
export function momentSacrificeValue() {
  return { before: SCORE_WITHOUT_SACRIFICE, after: MOMENT_DOUBLED_SCORE };
}

/** The sacrifice the frozen save already used — and whether it was perfect. */
export function frozenSacrificeWasPerfect() {
  return isPerfectSacrifice({
    hull: SAVE.hull,
    multiplier: SAVE.multiplier,
  });
}

/**
 * Perform the sacrifice on a live state (the same rule the HUD button and
 * the [S] key both call). Returns the doubling, or why it refused.
 */
export function doSacrifice(state) {
  return trySacrifice(state);
}

/** How many sacrifices are left in this run. */
export function sacrificesLeft(state) {
  return Math.max(0, state.sacrificesMax - state.sacrificesUsed);
}

/**
 * The pick cards, priced. CHEAPER SACRIFICE refunds the spent life at the
 * next wave clear; +1 SACRIFICE adds a slot; CHEAPER OFFER cuts OFFER from
 * 15 shards to 5. Holding both sacrifice cards is the set bonus: one
 * SACRIFICE costs 0 lives.
 */
export const PICKS = Object.freeze([
  Object.freeze({
    name: 'CHEAPER SACRIFICE',
    cost: COSTS.pickCheaperSacrificeShards,
    unit: 'SHARDS',
    text: 'NEXT SACRIFICE: 1 LIFE, REFUNDED ON WAVE CLEAR',
  }),
  Object.freeze({
    name: '+1 SACRIFICE',
    cost: COSTS.pickPlusOneSacrificeShards,
    unit: 'SHARDS',
    text: '+1 SACRIFICE SLOT — SPEND A LIFE, DOUBLE THE SCORE',
  }),
  Object.freeze({
    name: 'CHEAPER OFFER',
    cost: COSTS.pickCheaperOfferShards,
    unit: 'SHARDS',
    text: 'OFFER COSTS 15 → 5 SHARDS — SKIP A DEVOUR CHEAPER',
  }),
]);

export const SET_BONUS = 'TWO SACRIFICE CARDS — SACRIFICE COSTS 0 LIVES ONCE';

/** Apply a picked card to the state. Holding both sacrifice cards arms the
 * set bonus: the next SACRIFICE costs 0 lives, once. */
export function applyPick(state, pickName) {
  let applied = false;
  if (pickName === 'CHEAPER SACRIFICE') {
    if (state.shards < COSTS.pickCheaperSacrificeShards) return false;
    state.shards -= COSTS.pickCheaperSacrificeShards;
    state.cheaperSacrifice = true;
    applied = true;
  } else if (pickName === '+1 SACRIFICE') {
    if (state.shards < COSTS.pickPlusOneSacrificeShards) return false;
    state.shards -= COSTS.pickPlusOneSacrificeShards;
    state.sacrificesMax += 1;
    applied = true;
  } else if (pickName === 'CHEAPER OFFER') {
    if (state.shards < COSTS.pickCheaperOfferShards) return false;
    state.shards -= COSTS.pickCheaperOfferShards;
    state.offerCheap = true;
    applied = true;
  }
  if (applied && hasSetBonus(state)) state.freeSacrifice = true;
  return applied;
}

/** Whether the two sacrifice cards are both held — the set bonus is live. */
export function hasSetBonus(state) {
  return state.cheaperSacrifice && state.sacrificesMax > COSTS.sacrificesMax;
}

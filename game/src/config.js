// VOID SACRIFICE — config: the frozen save, the ledger, the costs, the world.
// One mastered verb: SACRIFICE. Everything else is support, never a competing system.

export const GAME = 'VOID SACRIFICE';
export const ENTRY = 'best-arcade-game-20261201-2000-entry-c22';
export const COMPETITION = 'best-arcade-game-20261201-2000';

// The frozen save — every field exactly as the brief froze it. Nothing here is
// a placeholder: the HUD, the ledger, the pick cards and the dossier all read
// these same numbers, so the sheet can never disagree with itself.
export const SAVE = Object.freeze({
  wave: 7,
  waveTotal: 12,
  waveName: 'SACRIFICE',
  score: 76810,
  best: 79400,
  runs: 46,
  lives: 2,
  shards: 64,
  hull: 61,
  sacrificesUsed: 1,
  sacrificesMax: 3,
  multiplier: 6,
  bossHp: 4,
  bossHpMax: 7,
  timer: '0:40',
  timerSeconds: 40,
});

// The ledger — seven rows that sum EXACTLY to SAVE.score. Verified by the sim
// and by hand: 19,800 + 14,200 + 12,500 + 9,800 + 8,100 + 6,900 + 5,510 = 76,810.
// The sacrifice row is the value the one sacrifice already used added: without
// it the score would be 76,810 - 12,500 = 64,310, which the game-over screen
// shows so the doubling reads as arithmetic, not as a claim.
export const LEDGER = Object.freeze([
  Object.freeze({ row: 'SLINGSHOT CHAIN', value: 19800 }),
  Object.freeze({ row: 'STAR SHARDS', value: 14200 }),
  Object.freeze({ row: 'SACRIFICE DOUBLING', value: 12500 }),
  Object.freeze({ row: 'PERFECT SACRIFICES', value: 9800 }),
  Object.freeze({ row: 'WAVE CLEARS', value: 8100 }),
  Object.freeze({ row: 'BOSS DAMAGE', value: 6900 }),
  Object.freeze({ row: 'FLARE DODGES', value: 5510 }),
]);

export const SCORE_WITHOUT_SACRIFICE = SAVE.score - 12500; // 64,310
export const MOMENT_DOUBLED_SCORE = SCORE_WITHOUT_SACRIFICE * 2; // 128,620

// The verb and its support. SACRIFICE spends the scarcest resource (a life,
// not shards) for the biggest payoff (the whole score doubles). OFFER buys
// safety and never scores. BURST and LOCK are the family defaults, background.
export const COSTS = Object.freeze({
  sacrificeLives: 1, // one life per sacrifice; a sacrifice at 1 life ends the run
  sacrificesMax: 3, // three sacrifice slots per run
  offerShards: 15, // OFFER: the boss skips one DEVOUR
  burstShards: 10, // BURST: clear the rocks around the comet
  lockShards: 5, // ORBIT LOCK: hold the orbit for 5s
  // Pick cards (PICK-1-OF-3, shot 2). CHEAPER SACRIFICE refunds the spent
  // life at the next wave clear; +1 SACRIFICE adds a slot; CHEAPER OFFER
  // cuts OFFER from 15 to 5 shards. Holding both sacrifice cards at once
  // is the set bonus: one SACRIFICE costs 0 lives.
  pickCheaperSacrificeShards: 20,
  pickPlusOneSacrificeShards: 25,
  pickCheaperOfferShards: 15,
  offerCheapShards: 5,
});

// A sacrifice is PERFECT when it is made with the hull and the multiplier
// both high: hull >= 60% and multiplier >= x6. The frozen save sits at
// HULL 61% and x6, so the one sacrifice it used was perfect — that is what
// the PERFECT SACRIFICES row (9,800) pays for.
export const PERFECT_HULL_MIN = 60;
export const PERFECT_MULTIPLIER_MIN = 6;

// The boss: THE VOID KING, HP 4/7, PULL 8s -> DEVOUR 4s -> COOL 6s.
// DEVOUR is the telegraphed danger: the boss pulls everything toward it
// for 4s and eats what reaches it. OFFER makes it skip one DEVOUR.
export const BOSS = Object.freeze({
  name: 'THE VOID KING',
  hp: 4,
  hpMax: 7,
  pullSeconds: 8,
  devourSeconds: 4,
  coolSeconds: 6,
});

// Second threat: FLARES, 2 incoming, 5s out. A flare hit costs 10 hull and
// leaves the multiplier alone; a rock hit costs 15 hull and resets it to x1.
export const THREATS = Object.freeze({
  flaresIncoming: 2,
  flaresSeconds: 5,
  rockHullDamage: 15,
  flareHullDamage: 10,
  shardValue: 100, // one shard pays 100 x the multiplier
  multiplierCap: 21,
});

// The world: four named planets on fixed orbits, a deterministic field.
// Seed 231202: the same seed builds the same field, every run, every machine.
export const WORLD_SEED = 231202;
export const PLANETS = Object.freeze([
  Object.freeze({ name: 'SANGUINE', color: '#7A1E1E', rim: '#A83A2A', x: 0.24, y: 0.42, r: 0.085 }),
  Object.freeze({ name: 'ALABASTER', color: '#F3EBD8', rim: '#1B1410', x: 0.78, y: 0.34, r: 0.075 }),
  Object.freeze({ name: 'OCHRE', color: '#C08A3E', rim: '#8A5A1E', x: 0.30, y: 0.76, r: 0.065 }),
  Object.freeze({ name: 'UMBER', color: '#5A3A28', rim: '#2E1C12', x: 0.70, y: 0.74, r: 0.06 }),
]);

// The look: BRIGHT ivory + oxblood. No dark navy, no violet, no teal, no
// crimson field, no emerald, no sapphire, no rose, no plum — a palette no
// VOIDSLING entry has used, readable on both judge routes. The comet is
// ink-black with an oxblood trail; the sacrifice flash is oxblood on ivory;
// the boss is a deep oxblood disc with an ivory rim.
export const PALETTE = Object.freeze({
  ivory: '#F7F1E3',
  ivoryLight: '#FCF9F0',
  ivoryDark: '#EFE6CF',
  tan: '#E6D9BC',
  sand: '#D9C49A',
  oxblood: '#6E1B1B',
  oxbloodDeep: '#471010',
  oxbloodBright: '#8C2323',
  ink: '#1B1410',
  inkSoft: '#3A2E22',
});

export const KEYS = Object.freeze({
  // [F] OFFER, not [O]: the brief prints [O] for both OFFER and ORBIT LOCK.
  // ORBIT LOCK keeps the family default [O]; OFFER takes [F] (oFfer).
  sacrifice: 'S',
  offer: 'F',
  burst: 'B',
  lock: 'O',
  restart: 'Enter',
  pause: 'P',
});

export const HELP_LINE = '[S] SACRIFICE 1 LIFE → SCORE ×2 · [F] OFFER 15 · [B] BURST 10 · [O] LOCK 5 · [P] PAUSE';

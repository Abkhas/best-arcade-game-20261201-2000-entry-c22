// VOID SACRIFICE — sim: the headless logic test. Exit 0, or 1 with the
// failing assertion named. Run it: node src/sim.js (from game/).
// Every rule the sheet claims is asserted here: the ledger sum, the
// sacrifice doubling and its refusals, the perfect-sacrifice rule, the
// offer, burst and lock costs, the boss clock, the hits, the 600 frames.

import { BOSS, COSTS, LEDGER, MOMENT_DOUBLED_SCORE, SAVE, SCORE_WITHOUT_SACRIFICE, THREATS } from './config.js';
import { clearWave, collectShard, createState, damageBoss, flareHit, isPerfectSacrifice, loseLife, rockHit, slingshotPass, tryBurst, tryLock, tryOffer, trySacrifice } from './state.js';
import { applyPick, frozenSacrificeValue, frozenSacrificeWasPerfect, hasSetBonus, momentSacrificeValue, sacrificePreview, sacrificesLeft, PICKS } from './sacrifice.js';
import { createBoss, devourPull, hpFraction, isDevouring, nextPhase, stepBoss } from './boss.js';
import { createWorld, flarePositions, rockTouching, shardTouching, shardsLeft, stepWorld } from './world.js';
import { buildRecord } from './dossier.js';
import { createComet, distanceTo, isSlingshot, orbitPoint, rng, stepComet } from './physics.js';
import { handleKey, isGameKey } from './input.js';

let passed = 0;
let failed = 0;

/** Deep equality without JSON: numbers, strings, booleans, arrays, objects. */
function deepEq(a, b) {
  if (a === b) return true;
  if (typeof a !== typeof b) return false;
  if (a === null || b === null) return false;
  if (typeof a !== 'object') return false;
  if (Array.isArray(a) !== Array.isArray(b)) return false;
  if (Array.isArray(a)) {
    if (a.length !== b.length) return false;
    return a.every((v, i) => deepEq(v, b[i]));
  }
  const ka = Object.keys(a);
  const kb = Object.keys(b);
  if (ka.length !== kb.length) return false;
  return ka.every((k) => deepEq(a[k], b[k]));
}

/** A value as plain text for a failure line, without JSON. */
function show(v) {
  if (typeof v === 'string') return `'${v}'`;
  if (typeof v !== 'object' || v === null) return String(v);
  if (Array.isArray(v)) return `[${v.length} items]`;
  return `{${Object.keys(v).map((k) => `${k}: ${show(v[k])}`).join(', ')}}`;
}

function check(name, ok) {
  if (ok) {
    passed += 1;
  } else {
    failed += 1;
    console.error(`FAIL: ${name}`);
  }
}
function eq(name, a, b) {
  check(`${name} (got ${show(a)}, want ${show(b)})`, deepEq(a, b));
}

// --- the ledger and the frozen save ---------------------------------------
eq('ledger sums to 76,810', LEDGER.reduce((n, r) => n + r.value, 0), 76810);
eq('ledger sum equals SAVE.score', LEDGER.reduce((n, r) => n + r.value, 0), SAVE.score);
eq('ledger has 7 rows', LEDGER.length, 7);
eq('without sacrifice is 64,310', SCORE_WITHOUT_SACRIFICE, 64310);
eq('moment doubling is 64,310 -> 128,620', MOMENT_DOUBLED_SCORE, 128620);
eq('frozen sacrifice added 12,500', frozenSacrificeValue().added, 12500);
const mv = momentSacrificeValue();
check('moment sacrifice values', mv.before === 64310 && mv.after === 128620);
eq('frozen sacrifice was perfect (HULL 61%, x6)', frozenSacrificeWasPerfect(), true);
eq('dossier record ledger matches score', buildRecord().ledgerMatchesScore, true);
eq('dossier record proof line', buildRecord().proof, 'SCORE 76,810 = 19,800 + 14,200 + 12,500 + 9,800 + 8,100 + 6,900 + 5,510');
const frozen = createState();
eq('frozen state score', frozen.score, 76810);
eq('frozen state lives', frozen.lives, 2);
eq('frozen state sacrifices used', frozen.sacrificesUsed, 1);
eq('frozen state sacrifices left', sacrificesLeft(frozen), 2);
eq('frozen state multiplier', frozen.multiplier, 6);
eq('frozen state boss HP', frozen.bossHp, 4);
eq('frozen state wave name', frozen.waveName, 'SACRIFICE');

// --- the sacrifice: the one verb -------------------------------------------
{
  const s = createState();
  s.score = 64310;
  s.lives = 2;
  const r = trySacrifice(s);
  eq('sacrifice doubles 64,310 to 128,620', r.after, 128620);
  eq('sacrifice costs 1 life', s.lives, 1);
  eq('sacrifice uses one slot', s.sacrificesUsed, 2);
  const pv = sacrificePreview(64310);
  check('sacrifice preview matches', pv.before === 64310 && pv.after === 128620 && pv.gained === 64310);
  // The doubling is permanent: the doubled total is the score from here on.
  collectShard(s);
  eq('shard after doubling adds on top of the doubled score', s.score, 128620 + 100 * s.multiplier);
}
{
  // A sacrifice at 1 life ends the run with the doubled score as the final.
  const s = createState();
  s.score = 40000;
  s.lives = 1;
  const r = trySacrifice(s);
  eq('last-life sacrifice still doubles', r.after, 80000);
  eq('last-life sacrifice ends the run', s.over, true);
  eq('last-life sacrifice reason is LIFE SPENT', s.overReason, 'LIFE SPENT');
  eq('no further sacrifice after the run ends', trySacrifice(s).ok, false);
}
{
  // The budget: three slots per run, no more.
  const s = createState();
  s.lives = 9;
  s.score = 1000;
  trySacrifice(s);
  trySacrifice(s);
  eq('third sacrifice refused — budget spent', trySacrifice(s).ok, false);
  eq('sacrifices left is 0', sacrificesLeft(s), 0);
}
{
  // Perfect: hull >= 60% and multiplier >= x6. The frozen save qualifies.
  eq('frozen save is a perfect sacrifice', isPerfectSacrifice({ hull: 61, multiplier: 6 }), true);
  eq('low hull is not perfect', isPerfectSacrifice({ hull: 40, multiplier: 6 }), false);
  eq('low multiplier is not perfect', isPerfectSacrifice({ hull: 80, multiplier: 3 }), false);
  const s = createState();
  s.score = 10000;
  s.lives = 5;
  trySacrifice(s);
  eq('perfect sacrifice counted', s.perfectSacrifices, 2);
}
{
  // CHEAPER SACRIFICE refunds the spent life at the next wave clear.
  const s = createState();
  s.shards = 64;
  s.score = 10000;
  s.lives = 3;
  check('cheaper sacrifice pick applies', applyPick(s, 'CHEAPER SACRIFICE'));
  eq('cheaper sacrifice costs 20 shards', s.shards, 44);
  trySacrifice(s);
  eq('sacrifice with refund pending still costs the life now', s.lives, 2);
  clearWave(s);
  eq('wave clear refunds the life', s.lives, 3);
}
{
  // The set bonus: both sacrifice cards, one SACRIFICE costs 0 lives.
  const s = createState();
  s.shards = 64;
  s.score = 10000;
  s.lives = 2;
  applyPick(s, 'CHEAPER SACRIFICE');
  applyPick(s, '+1 SACRIFICE');
  check('set bonus is live with both sacrifice cards', hasSetBonus(s));
  eq('set bonus arms the free sacrifice', s.freeSacrifice, true);
  eq('+1 SACRIFICE adds a slot', s.sacrificesMax, 4);
  trySacrifice(s);
  eq('free sacrifice costs 0 lives', s.lives, 2);
  eq('free sacrifice is spent once', s.freeSacrifice, false);
}

// --- offer, burst, lock: the support ---------------------------------------
{
  const s = createState();
  s.shards = 64;
  const r = tryOffer(s);
  eq('offer costs 15 shards', r.cost, 15);
  eq('offer spends the shards', s.shards, 49);
  eq('offer arms the DEVOUR skip', s.bossSkipDevour, true);
  const broke = createState();
  broke.shards = 10;
  eq('offer refuses when broke', tryOffer(broke).ok, false);
  const cheap = createState();
  cheap.shards = 64;
  applyPick(cheap, 'CHEAPER OFFER');
  eq('cheaper offer costs 5 shards', tryOffer(cheap).cost, 5);
}
{
  const s = createState();
  s.shards = 64;
  eq('burst costs 10 shards', tryBurst(s).cost, 10);
  eq('lock costs 5 shards', tryLock(s).cost, 5);
  eq('burst + lock spent 15 shards', s.shards, 49);
  const broke = createState();
  broke.shards = 4;
  eq('burst refuses when broke', tryBurst(broke).ok, false);
  eq('lock refuses when broke', tryLock(broke).ok, false);
}
{
  // The keys answer: [S] doubles, [F] offers, [B] bursts, [O] locks.
  const s = createState();
  s.score = 10000;
  s.lives = 3;
  const r = handleKey(s, 's');
  check('S key sacrifices', r.action === 'SACRIFICE' && s.score === 20000);
  check('F key offers', handleKey(s, 'f').action === 'OFFER');
  check('B key bursts', handleKey(s, 'b').action === 'BURST');
  check('O key locks', handleKey(s, 'o').action === 'LOCK');
  check('Enter restarts', handleKey(s, 'Enter').action === 'RESTART');
  check('P pauses', handleKey(s, 'p').action === 'PAUSE');
  check('S is a game key', isGameKey('S'));
  check('Z is not a game key', !isGameKey('Z'));
  // Keys 1/2/3 pick a card; the caller applies the picked card by name.
  eq('key 1 picks the first card', handleKey(s, '1').index, 0);
  eq('key 2 picks the second card', handleKey(s, '2').index, 1);
  eq('key 3 picks the third card', handleKey(s, '3').index, 2);
  check('1 is a game key', isGameKey('1'));
  const pick = createState();
  pick.shards = 64;
  const chosen = PICKS[handleKey(pick, '1').index];
  eq('key 1 names CHEAPER SACRIFICE', chosen.name, 'CHEAPER SACRIFICE');
  check('pressing 1 applies the card', applyPick(pick, chosen.name));
  eq('the card cost 20 shards', pick.shards, 44);
  eq('three pick cards', PICKS.length, 3);
}

// --- the boss clock ---------------------------------------------------------
{
  const boss = createBoss();
  const s = createState();
  eq('boss starts in PULL', boss.phase, 'PULL');
  eq('boss telegraph is PULLING', boss.telegraph, 'PULLING — STAY WIDE');
  eq('boss HP fraction is 4/7', hpFraction(boss), 4 / 7);
  eq('next phase after PULL is DEVOUR', nextPhase(boss), 'DEVOUR');
  stepBoss(boss, s, 8);
  eq('after 8s the boss is in DEVOUR', boss.phase, 'DEVOUR');
  check('DEVOUR is devouring', isDevouring(boss));
  eq('DEVOUR pulls harder than PULL', devourPull(boss) > 0.7, true);
  stepBoss(boss, s, 4);
  eq('after DEVOUR the boss is in COOL', boss.phase, 'COOL');
  stepBoss(boss, s, 6);
  eq('after COOL the boss is in PULL again', boss.phase, 'PULL');
}
{
  // OFFER skips the DEVOUR entirely: PULL -> COOL, no DEVOUR in between.
  const boss = createBoss();
  const s = createState();
  s.bossSkipDevour = true;
  stepBoss(boss, s, 8);
  eq('offer skips DEVOUR', boss.phase, 'COOL');
  eq('offer flag is spent', s.bossSkipDevour, false);
}
{
  // Boss damage: slingshot passes hurt it.
  const s = createState();
  damageBoss(s);
  eq('boss damage drops HP to 3', s.bossHp, 3);
}

// --- the hits, the shards, the multiplier -----------------------------------
{
  const s = createState();
  s.hull = 61;
  s.multiplier = 6;
  rockHit(s);
  eq('rock hit costs 15 hull', s.hull, 46);
  eq('rock hit resets the multiplier', s.multiplier, 1);
  flareHit(s);
  eq('flare hit costs 10 hull', s.hull, 36);
  eq('flare hit leaves the multiplier alone', s.multiplier, 1);
  slingshotPass(s);
  slingshotPass(s);
  eq('two slingshot passes raise the multiplier to 3', s.multiplier, 3);
  for (let i = 0; i < 40; i++) slingshotPass(s);
  eq('multiplier caps at x21', s.multiplier, THREATS.multiplierCap);
  const before = s.score;
  collectShard(s);
  eq('a shard pays 100 x the multiplier', s.score, before + 100 * THREATS.multiplierCap);
}
{
  // Hull at 0 costs a life and refills; the last life ends the run.
  const s = createState();
  s.hull = 10;
  s.lives = 2;
  rockHit(s);
  eq('hull at 0 costs a life', s.lives, 1);
  eq('hull refills to 100', s.hull, 100);
  eq('run continues with a life left', s.over, false);
  loseLife(s, 'ROCK HIT');
  eq('last life ends the run', s.over, true);
}

// --- the world: deterministic, finite ---------------------------------------
{
  const a = createWorld(231202);
  const b = createWorld(231202);
  eq('same seed builds the same rocks', a.rocks, b.rocks);
  eq('same seed builds the same shards', a.shards, b.shards);
  eq('world holds 14 rocks', a.rocks.length, 14);
  eq('world holds 18 shards', a.shards.length, 18);
  eq('world holds 4 planets', a.planets.length, 4);
  eq('18 shards on the field', shardsLeft(a), 18);
  const other = createWorld(999);
  check('a different seed builds a different field', !deepEq(other.rocks, a.rocks));
  const r1 = rng(231202);
  const r2 = rng(231202);
  eq('the seeded dice repeat', r1(), r2());
}
{
  // 600 frames: the comet flies, the world steps, nothing explodes.
  const world = createWorld();
  const state = createState();
  const comet = createComet(world.cometStart.x, world.cometStart.y);
  const boss = createBoss();
  let frames = 0;
  for (let i = 0; i < 600; i++) {
    stepWorld(world, 1 / 60, state);
    stepBoss(boss, state, 1 / 60);
    stepComet(comet, world.planets, 0.35, 1 / 60);
    frames += 1;
  }
  eq('600 frames run finite', frames, 600);
  check('the comet moved', comet.x !== world.cometStart.x || comet.y !== world.cometStart.y);
  check('the trail is capped at 240', comet.trail.length <= 240);
  check('the comet stayed finite', Number.isFinite(comet.x) && Number.isFinite(comet.y));
  const p = orbitPoint(0.5, 0.5, 0.2, 0);
  check('orbit point at angle 0 is east', p.x === 0.7 && p.y === 0.5);
  check('distance is symmetric', distanceTo(comet, 0.5, 0.5) === distanceTo({ x: 0.5, y: 0.5 }, comet.x, comet.y));
  const planet = world.planets[0];
  check('slingshot band detects a close pass', isSlingshot({ x: planet.x + planet.r + 0.01, y: planet.y }, planet, 0.03));
  check('slingshot band ignores a far comet', !isSlingshot({ x: 0.9, y: 0.9 }, planet, 0.03));
  check('rockTouching finds nothing far away', rockTouching(world, { x: 0.01, y: 0.01 }) === null);
  check('shardTouching finds nothing far away', shardTouching(world, { x: 0.01, y: 0.01 }) === null);
  check('flare positions are two', flarePositions(world, comet).length === 2);
}

// --- the costs ---------------------------------------------------------------
eq('sacrifice costs 1 life', COSTS.sacrificeLives, 1);
eq('offer costs 15 shards', COSTS.offerShards, 15);
eq('burst costs 10 shards', COSTS.burstShards, 10);
eq('lock costs 5 shards', COSTS.lockShards, 5);
eq('boss PULL is 8s', BOSS.pullSeconds, 8);
eq('boss DEVOUR is 4s', BOSS.devourSeconds, 4);
eq('boss COOL is 6s', BOSS.coolSeconds, 6);

console.log(`sim: ${passed} passed, ${failed} failed`);
if (failed > 0) process.exit(1);

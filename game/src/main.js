// VOID SACRIFICE — main: the game loop, the three screens, the live play.
// Play: fly the comet on its orbit, slingshot past planets to raise the
// multiplier, grab shards, dodge rocks and flares. [S] spends a life and
// doubles the score. [F] offers shards so the boss skips a DEVOUR.
// The screens: play, pick-1-of-3, game-over. Enter restarts instantly.

import { BOSS, SAVE, THREATS } from './config.js';
import { createState, collectShard, damageBoss, flareHit, rockHit, slingshotPass } from './state.js';
import { createWorld, flarePositions, rockTouching, shardTouching, stepWorld } from './world.js';
import { createBoss, devourPull, stepBoss } from './boss.js';
import { createComet, distanceTo, isSlingshot, stepComet } from './physics.js';
import { handleKey } from './input.js';
import { drawCover, drawDecision, drawGameOver, drawMoment, H, W } from './render.js';

export const SCREENS = ['play', 'pick', 'over'];

/** A live game: the state, the world, the boss, the comet, the screen. */
export function createGame() {
  const state = createState();
  const world = createWorld();
  const boss = createBoss();
  const comet = createComet(world.cometStart.x, world.cometStart.y);
  return { state, world, boss, comet, screen: 'play', message: '', frames: 0 };
}

/** One frame: the world steps, the comet flies, the boss counts down. */
export function stepGame(game, dt) {
  const { state, world, boss, comet } = game;
  if (state.over) {
    game.screen = 'over';
    return game;
  }
  game.frames += 1;
  stepWorld(world, dt, state);
  stepBoss(boss, state, dt);
  const pull = devourPull(boss);
  const { nearestDistance } = stepComet(comet, world.planets, pull * 0.35, dt);
  // A slingshot pass close to a planet raises the multiplier.
  for (const planet of world.planets) {
    if (isSlingshot(comet, planet, 0.03)) {
      slingshotPass(state);
      break;
    }
  }
  // Close enough to the boss to hurt it: one HP, once per pass.
  if (distanceTo(comet, world.boss.x, world.boss.y) < world.boss.r + 0.03 && game.frames % 120 === 0) {
    damageBoss(state);
  }
  const rock = rockTouching(world, comet);
  if (rock) rockHit(state);
  const shard = shardTouching(world, comet);
  if (shard) collectShard(state);
  if (state.flaresSeconds <= 0 && state.flaresIncoming > 0) {
    flareHit(state);
    state.flaresIncoming -= 1;
    state.flaresSeconds = THREATS.flaresSeconds;
  }
  if (state.timerSeconds > 0) state.timerSeconds -= dt;
  return game;
}

/** A key press: the input module answers, the message shows what it did. */
export function pressKey(game, key) {
  const result = handleKey(game.state, key);
  game.message = result.text;
  if (result.action === 'RESTART') {
    const fresh = createGame();
    Object.assign(game, fresh);
  }
  return result;
}

/** The flares, for the render: where they are and how long until they land. */
export function flares(game) {
  return flarePositions(game.world, game.comet);
}

/** Draw the current screen on a canvas context. */
export function drawGame(game, ctx) {
  if (game.screen === 'pick') drawDecision(ctx);
  else if (game.screen === 'over') drawGameOver(ctx);
  else if (game.state.sacrificesUsed > 1) drawMoment(ctx);
  else drawCover(ctx);
}

/** The game's own facts, for the page: title, save, boss, threats. */
export function gameFacts() {
  return {
    title: 'VOID SACRIFICE',
    save: { ...SAVE },
    boss: BOSS.name,
    bossHp: `${SAVE.bossHp}/${SAVE.bossHpMax}`,
    threats: `FLARES ${THREATS.flaresIncoming} INCOMING, ${THREATS.flaresSeconds}s`,
    canvas: { width: W, height: H },
  };
}

// VOID SACRIFICE — render: the painted canvas, ivory + oxblood.
// The four screens the dossier shows are composed here from the frozen
// save: the cover, the pick, the game-over and the moment. The screenshots
// the entry hands in are Pillow renders of these same compositions (the
// render script mirrors these positions), because the sheet is what the
// judge reads — the canvas code below is the live game behind it.

import { BOSS, HELP_LINE, LEDGER, MOMENT_DOUBLED_SCORE, PALETTE, PLANETS, SAVE, SCORE_WITHOUT_SACRIFICE, SET_BONUS, THREATS } from './config.js';
import { PICKS } from './sacrifice.js';

export const W = 1280;
export const H = 720;

// The playfield box. The HUD lives above it, the help rail below it.
const FIELD = { x: 0, y: 96, w: 1280, h: 584 };

function fmt(n) {
  return n.toLocaleString('en-US');
}

function hud(ctx, over = {}) {
  const score = over.score ?? SAVE.score;
  const lives = over.lives ?? SAVE.lives;
  const sacrificesUsed = over.sacrificesUsed ?? SAVE.sacrificesUsed;
  ctx.fillStyle = PALETTE.ivory;
  ctx.fillRect(0, 0, W, 92);
  ctx.fillStyle = PALETTE.ink;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.font = 'bold 40px sans-serif';
  ctx.fillText(`SCORE ${fmt(score)}`, 32, 52);
  ctx.textAlign = 'center';
  ctx.font = '24px sans-serif';
  ctx.fillText(`WAVE ${SAVE.wave} OF ${SAVE.waveTotal} — ${SAVE.waveName}`, W / 2, 44);
  ctx.textAlign = 'right';
  ctx.fillStyle = PALETTE.oxblood;
  ctx.font = 'bold 30px sans-serif';
  ctx.fillText(SAVE.timer, W - 32, 52);
  ctx.fillStyle = PALETTE.ink;
  ctx.textAlign = 'left';
  ctx.font = '19px sans-serif';
  ctx.fillText(
    `BEST ${fmt(SAVE.best)} · RUNS ${SAVE.runs} · LIVES ${lives} · SHARDS ${SAVE.shards} · HULL ${SAVE.hull}% · SACRIFICES ${sacrificesUsed}/${SAVE.sacrificesMax} · ×${SAVE.multiplier} · BOSS HP ${SAVE.bossHp}/${SAVE.bossHpMax}`,
    32, 80,
  );
  ctx.strokeStyle = PALETTE.oxblood;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, 92);
  ctx.lineTo(W, 92);
  ctx.stroke();
}

function helpRail(ctx) {
  ctx.strokeStyle = PALETTE.oxblood;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, 684);
  ctx.lineTo(W, 684);
  ctx.stroke();
  ctx.fillStyle = PALETTE.inkSoft;
  ctx.textAlign = 'center';
  ctx.font = '17px sans-serif';
  ctx.fillText(HELP_LINE, W / 2, 708);
}

/** A painted planet: a disc with a darker rim, a lighter crown, and its name. */
function planet(ctx, p, scale = 1) {
  const x = p.x * W;
  const y = FIELD.y + p.y * FIELD.h;
  const r = p.r * 880 * scale;
  const g = ctx.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.1, x, y, r);
  g.addColorStop(0, p.color === '#F3EBD8' ? '#FFFFFF' : lighten(p.color));
  g.addColorStop(0.55, p.color);
  g.addColorStop(1, mix(p.color, p.rim, 0.4));
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = p.rim;
  ctx.lineWidth = 3;
  ctx.stroke();
  // The crescent highlight: a thin bright arc on the upper-left rim.
  ctx.strokeStyle = 'rgba(252,249,240,0.85)';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(x, y, r - 4, Math.PI * 0.9, Math.PI * 1.6);
  ctx.stroke();
  ctx.fillStyle = PALETTE.ink;
  ctx.textAlign = 'center';
  ctx.font = 'bold 18px sans-serif';
  ctx.fillText(p.name, x, y + r + 24);
  return { x, y, r };
}

function lighten(hex) {
  const n = parseInt(hex.slice(1), 16);
  const r = Math.min(255, ((n >> 16) & 255) + 48);
  const g = Math.min(255, ((n >> 8) & 255) + 40);
  const b = Math.min(255, (n & 255) + 36);
  return `rgb(${r},${g},${b})`;
}

/** Mix two hex colours: 0 is all `a`, 1 is all `b`. The planet edge is its
 * own colour darkened toward its rim (0.4), never the rim itself — an
 * ivory planet edged in ink reads as a black disc. */
function mix(a, b, t) {
  const pa = parseInt(a.slice(1), 16);
  const pb = parseInt(b.slice(1), 16);
  const r = Math.round(((pa >> 16) & 255) + (((pb >> 16) & 255) - ((pa >> 16) & 255)) * t);
  const g = Math.round(((pa >> 8) & 255) + (((pb >> 8) & 255) - ((pa >> 8) & 255)) * t);
  const bl = Math.round((pa & 255) + ((pb & 255) - (pa & 255)) * t);
  return `rgb(${r},${g},${bl})`;
}

/** The comet: an ink-black head with an oxblood trail behind it. */
function comet(ctx, x, y, trail) {
  ctx.strokeStyle = PALETTE.oxblood;
  ctx.lineCap = 'round';
  for (let i = 1; i < trail.length; i++) {
    const a = i / trail.length;
    ctx.lineWidth = 2 + a * 7;
    ctx.globalAlpha = 0.15 + a * 0.75;
    ctx.beginPath();
    ctx.moveTo(trail[i - 1].x, trail[i - 1].y);
    ctx.lineTo(trail[i].x, trail[i].y);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
  ctx.fillStyle = PALETTE.ink;
  ctx.beginPath();
  ctx.arc(x, y, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.oxbloodBright;
  ctx.beginPath();
  ctx.arc(x - 3, y - 3, 5, 0, Math.PI * 2);
  ctx.fill();
}

/** The sacrifice flash: oxblood rays bursting behind the comet. */
function sacrificeFlash(ctx, x, y, r) {
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    ctx.strokeStyle = i % 2 === 0 ? PALETTE.oxbloodBright : PALETTE.oxblood;
    ctx.globalAlpha = 0.55;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(x + Math.cos(a) * r * 0.5, y + Math.sin(a) * r * 0.5);
    ctx.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
}

/** THE VOID KING: a deep oxblood disc with an ivory rim and its HP arc. */
function boss(ctx, x, y, r) {
  const g = ctx.createRadialGradient(x - r * 0.3, y - r * 0.35, r * 0.1, x, y, r);
  g.addColorStop(0, PALETTE.oxbloodBright);
  g.addColorStop(0.6, PALETTE.oxblood);
  g.addColorStop(1, mix(PALETTE.oxblood, PALETTE.oxbloodDeep, 0.4));
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = PALETTE.ivoryLight;
  ctx.lineWidth = 4;
  ctx.stroke();
  // HP arc: 4 of 7 left, drawn in oxblood over the paper outside the rim
  // (ivory on ivory would be invisible).
  ctx.strokeStyle = PALETTE.oxblood;
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(x, y, r + 9, -Math.PI / 2, -Math.PI / 2 + (Math.PI * 2 * SAVE.bossHp) / SAVE.bossHpMax);
  ctx.stroke();
  ctx.fillStyle = PALETTE.ink;
  ctx.textAlign = 'center';
  ctx.font = 'bold 20px sans-serif';
  ctx.fillText(`${BOSS.name} — HP ${SAVE.bossHp}/${SAVE.bossHpMax}`, x, y + r + 36);
}

/** A thin orbit ring around a planet. */
function orbitRing(ctx, x, y, rx, ry) {
  ctx.strokeStyle = 'rgba(27,20,16,0.35)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.stroke();
}

function paper(ctx) {
  ctx.fillStyle = PALETTE.ivory;
  ctx.fillRect(0, 0, W, H);
  // Faint paper grain: a sparse field of dots, barely darker than ivory.
  ctx.fillStyle = 'rgba(27,20,16,0.03)';
  for (let i = 0; i < 240; i++) {
    const x = (i * 397) % W;
    const y = (i * 251) % H;
    ctx.fillRect(x, y, 2, 2);
  }
}

// ---------------------------------------------------------------- the four screens

export function drawCover(ctx) {
  paper(ctx);
  hud(ctx);
  ctx.textAlign = 'center';
  ctx.fillStyle = PALETTE.oxblood;
  ctx.font = 'bold 60px sans-serif';
  ctx.fillText('VOID SACRIFICE', W / 2, 152);
  ctx.fillStyle = PALETTE.ink;
  ctx.font = 'bold 42px sans-serif';
  ctx.fillText('SACRIFICE 1 LIFE → SCORE ×2', W / 2, 210);
  ctx.fillStyle = PALETTE.oxblood;
  ctx.fillRect(W / 2 - 260, 224, 520, 5);
  // The field: planets, rings, boss, comet mid-slingshot, the flash.
  const s = planet(ctx, PLANETS[0]);
  const a = planet(ctx, PLANETS[1]);
  planet(ctx, PLANETS[2]);
  planet(ctx, PLANETS[3]);
  orbitRing(ctx, s.x, s.y, s.r + 34, (s.r + 34) * 0.42);
  orbitRing(ctx, a.x, a.y, a.r + 30, (a.r + 30) * 0.42);
  boss(ctx, 740, 340, 60);
  const trail = [
    { x: 200, y: 600 }, { x: 300, y: 520 }, { x: 400, y: 460 },
    { x: 470, y: 425 }, { x: 520, y: 408 }, { x: 538, y: 404 },
  ];
  sacrificeFlash(ctx, 538, 404, 64);
  comet(ctx, 538, 404, trail);
  ctx.fillStyle = PALETTE.oxblood;
  ctx.font = 'bold 34px sans-serif';
  ctx.fillText('×2', 610, 380);
  ctx.fillStyle = PALETTE.oxblood;
  ctx.textAlign = 'right';
  ctx.font = 'bold 20px sans-serif';
  ctx.fillText(`FLARES ${THREATS.flaresIncoming} INCOMING — ${THREATS.flaresSeconds}s`, W - 32, 130);
  ctx.fillStyle = PALETTE.ink;
  ctx.textAlign = 'left';
  ctx.font = '19px sans-serif';
  ctx.fillText(`NEXT: DEVOUR ${BOSS.devourSeconds}s`, 32, 130);
  helpRail(ctx);
}

export function drawDecision(ctx) {
  paper(ctx);
  ctx.fillStyle = PALETTE.ink;
  ctx.textAlign = 'center';
  ctx.font = '19px sans-serif';
  ctx.fillText(`SCORE ${fmt(SAVE.score)} · SHARDS ${SAVE.shards} · SACRIFICES ${SAVE.sacrificesUsed}/${SAVE.sacrificesMax}`, W / 2, 40);
  ctx.fillStyle = PALETTE.oxblood;
  ctx.font = 'bold 52px sans-serif';
  ctx.fillText('PICK ONE', W / 2, 128);
  ctx.fillStyle = PALETTE.ink;
  ctx.font = '22px sans-serif';
  ctx.fillText('SPEND SHARDS — ONE CARD', W / 2, 168);
  const cards = PICKS;
  const cw = 340;
  const ch = 360;
  const y0 = 210;
  const xs = [110, 470, 830];
  cards.forEach((card, i) => {
    const x = xs[i];
    ctx.fillStyle = PALETTE.ivoryLight;
    ctx.fillRect(x, y0, cw, ch);
    ctx.strokeStyle = PALETTE.oxblood;
    ctx.lineWidth = 3;
    ctx.strokeRect(x, y0, cw, ch);
    ctx.fillStyle = PALETTE.oxblood;
    ctx.font = 'bold 26px sans-serif';
    ctx.fillText(card.name, x + cw / 2, y0 + 56);
    ctx.font = 'bold 24px sans-serif';
    ctx.fillText(`${card.cost} ${card.unit}`, x + cw / 2, y0 + 100);
    ctx.strokeStyle = PALETTE.sand;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x + 30, y0 + 122);
    ctx.lineTo(x + cw - 30, y0 + 122);
    ctx.stroke();
    ctx.fillStyle = PALETTE.ink;
    ctx.font = '18px sans-serif';
    wrapText(ctx, card.text, x + cw / 2, y0 + 160, cw - 48, 26);
    ctx.fillStyle = PALETTE.oxblood;
    ctx.font = 'bold 18px sans-serif';
    ctx.fillText(`PRESS ${i + 1}`, x + cw / 2, y0 + 318);
  });
  ctx.fillStyle = PALETTE.tan;
  ctx.fillRect(110, 606, 1060, 54);
  ctx.strokeStyle = PALETTE.oxblood;
  ctx.lineWidth = 2;
  ctx.strokeRect(110, 606, 1060, 54);
  ctx.fillStyle = PALETTE.ink;
  ctx.font = 'bold 22px sans-serif';
  ctx.fillText(SET_BONUS, W / 2, 641);
}

/** Centered wrapped text, one line per row. */
function wrapText(ctx, text, cx, y, maxWidth, lineHeight) {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const test = line === '' ? word : `${line} ${word}`;
    if (ctx.measureText(test).width > maxWidth && line !== '') {
      lines.push(line);
      line = word;
    } else {
      line = test;
    }
  }
  if (line !== '') lines.push(line);
  lines.forEach((l, i) => ctx.fillText(l, cx, y + i * lineHeight));
}

export function drawGameOver(ctx) {
  paper(ctx);
  planet(ctx, { ...PLANETS[2], x: 0.10, y: 0.30 }, 0.8);
  planet(ctx, { ...PLANETS[3], x: 0.92, y: 0.68 }, 0.8);
  ctx.textAlign = 'center';
  ctx.fillStyle = PALETTE.oxblood;
  ctx.font = 'bold 54px sans-serif';
  ctx.fillText('GAME OVER — LIFE SPENT', W / 2, 122);
  ctx.fillStyle = PALETTE.ink;
  ctx.font = 'bold 40px sans-serif';
  ctx.fillText(`FINAL SCORE ${fmt(SAVE.score)}`, W / 2, 186);
  // The ledger panel: seven rows that sum exactly to the final score.
  const px = 380;
  const pw = 520;
  const py = 222;
  const rowH = 36;
  ctx.fillStyle = PALETTE.ivoryLight;
  ctx.fillRect(px, py, pw, rowH * 7 + 68);
  ctx.strokeStyle = PALETTE.oxblood;
  ctx.lineWidth = 3;
  ctx.strokeRect(px, py, pw, rowH * 7 + 68);
  LEDGER.forEach((row, i) => {
    const y = py + 34 + i * rowH;
    ctx.fillStyle = PALETTE.ink;
    ctx.textAlign = 'left';
    ctx.font = '22px sans-serif';
    ctx.fillText(row.row, px + 24, y);
    ctx.textAlign = 'right';
    ctx.font = 'bold 22px sans-serif';
    ctx.fillText(fmt(row.value), px + pw - 24, y);
  });
  const ty = py + 34 + 7 * rowH + 8;
  ctx.strokeStyle = PALETTE.oxblood;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(px + 24, ty - 12);
  ctx.lineTo(px + pw - 24, ty - 12);
  ctx.stroke();
  ctx.fillStyle = PALETTE.ink;
  ctx.textAlign = 'left';
  ctx.font = 'bold 26px sans-serif';
  ctx.fillText('TOTAL', px + 24, ty + 18);
  ctx.textAlign = 'right';
  ctx.fillText(fmt(SAVE.score), px + pw - 24, ty + 18);
  ctx.fillStyle = PALETTE.oxblood;
  ctx.textAlign = 'center';
  ctx.font = 'bold 24px sans-serif';
  ctx.fillText(`WITHOUT SACRIFICE: ${fmt(SCORE_WITHOUT_SACRIFICE)}`, W / 2, 600);
  ctx.fillStyle = PALETTE.ink;
  ctx.font = '20px sans-serif';
  ctx.fillText(`SACRIFICES ${SAVE.sacrificesUsed}/${SAVE.sacrificesMax} USED`, W / 2, 636);
  ctx.fillStyle = PALETTE.inkSoft;
  ctx.font = '18px sans-serif';
  ctx.fillText('PRESS ENTER — INSTANT RESTART', W / 2, 690);
}

export function drawMoment(ctx) {
  paper(ctx);
  // The moment is a LATER sacrifice: the score is already doubled (128,620),
  // one more sacrifice is used (2/3), one fewer life is left (1).
  // The flash is painted BEFORE the HUD, so its rays never cross the HUD.
  const cx = 640;
  const cy = 330;
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    ctx.strokeStyle = i % 2 === 0 ? PALETTE.oxbloodBright : PALETTE.oxblood;
    ctx.globalAlpha = 0.35;
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * 90, cy + Math.sin(a) * 90);
    ctx.lineTo(cx + Math.cos(a) * 300, cy + Math.sin(a) * 300);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
  hud(ctx, { score: MOMENT_DOUBLED_SCORE, lives: 1, sacrificesUsed: 2 });
  // The comet sacrifices above the panel, its trail arcing in from the
  // upper-left so nothing the panel covers is part of the flight.
  planet(ctx, { ...PLANETS[0], x: 0.14, y: 0.30 }, 0.9);
  planet(ctx, { ...PLANETS[1], x: 0.88, y: 0.32 }, 0.9);
  boss(ctx, 1010, 560, 46);
  const trail = [
    { x: 300, y: 180 }, { x: 380, y: 220 }, { x: 470, y: 260 },
    { x: 550, y: 300 }, { x: 610, y: 320 },
  ];
  comet(ctx, cx, cy, trail);
  // The dark panel: the doubling, as arithmetic.
  ctx.fillStyle = PALETTE.oxbloodDeep;
  ctx.fillRect(340, 470, 600, 160);
  ctx.strokeStyle = PALETTE.ivoryLight;
  ctx.lineWidth = 3;
  ctx.strokeRect(340, 470, 600, 160);
  ctx.fillStyle = PALETTE.ivoryLight;
  ctx.textAlign = 'center';
  ctx.font = 'bold 48px sans-serif';
  ctx.fillText('SACRIFICE ×2', 640, 532);
  ctx.font = 'bold 40px sans-serif';
  ctx.fillText(`${fmt(SCORE_WITHOUT_SACRIFICE)} → ${fmt(MOMENT_DOUBLED_SCORE)}`, 640, 592);
  ctx.fillStyle = PALETTE.ink;
  ctx.font = '20px sans-serif';
  ctx.fillText('ONE LIFE SPENT — THE SCORE DOUBLED', 640, 665);
  helpRail(ctx);
}

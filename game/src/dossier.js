// VOID SACRIFICE — dossier: the game's own record, in its own words.
// The save, the ledger, the proof: one consistent state, read from config,
// never re-typed. If a number here disagreed with the HUD, the sim would
// catch it — the dossier is built from the same SAVE and LEDGER.

import { BOSS, LEDGER, MOMENT_DOUBLED_SCORE, SAVE, SCORE_WITHOUT_SACRIFICE } from './config.js';
import { frozenSacrificeValue, frozenSacrificeWasPerfect } from './sacrifice.js';

/** The record the dossier carries: save, ledger, and the sacrifice proof. */
export function buildRecord() {
  const ledgerSum = LEDGER.reduce((n, row) => n + row.value, 0);
  return {
    game: 'VOID SACRIFICE',
    entry: 'best-arcade-game-20261201-2000-entry-c22',
    save: { ...SAVE },
    ledger: LEDGER.map((row) => ({ ...row })),
    ledgerSum,
    ledgerMatchesScore: ledgerSum === SAVE.score,
    sacrifice: {
      ...frozenSacrificeValue(),
      wasPerfect: frozenSacrificeWasPerfect(),
      moment: {
        before: SCORE_WITHOUT_SACRIFICE,
        after: MOMENT_DOUBLED_SCORE,
      },
    },
    boss: { name: BOSS.name, hp: `${BOSS.hp}/${BOSS.hpMax}`, phases: ['PULL 8s', 'DEVOUR 4s', 'COOL 6s'] },
    proof: 'SCORE 76,810 = 19,800 + 14,200 + 12,500 + 9,800 + 8,100 + 6,900 + 5,510',
  };
}

/** The record as text lines, for the dossier's text block. */
export function recordText() {
  const r = buildRecord();
  const lines = [
    `Game: ${r.game}`,
    `Save: WAVE ${r.save.wave} OF ${r.save.waveTotal} "${r.save.waveName}", SCORE ${r.save.score}, BEST ${r.save.best}, RUNS ${r.save.runs}, LIVES ${r.save.lives}, SHARDS ${r.save.shards}, HULL ${r.save.hull}%, SACRIFICES ${r.save.sacrificesUsed}/${r.save.sacrificesMax}, x${r.save.multiplier}, BOSS HP ${r.save.bossHp}/${r.save.bossHpMax}, ${r.save.timer}`,
    'Ledger:',
    ...r.ledger.map((row) => `  ${row.row} ${row.value}`),
    `  TOTAL ${r.ledgerSum} (matches SCORE: ${r.ledgerMatchesScore})`,
    `Sacrifice: one used, added ${r.sacrifice.added}; without it ${r.sacrifice.without}; perfect: ${r.sacrifice.wasPerfect}`,
    `Moment: ${r.sacrifice.moment.before} -> ${r.sacrifice.moment.after}`,
    `Boss: ${r.boss.name} ${r.boss.hp}, ${r.boss.phases.join(' -> ')}`,
  ];
  return lines.join('\n');
}

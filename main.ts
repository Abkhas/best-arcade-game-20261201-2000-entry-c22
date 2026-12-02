// VOID SACRIFICE — the entry program (Node 22, standard library only).
// It hands this directory in: it copies game/ and screenshots/ beside this
// file to /output (or MAKEFUN_OUTPUT_DIR outside the grader) and writes
// /output/dossier.json with the vendored make.fun library, the summary the
// judge reads. The dossier must equal what buildDossier writes from the
// same files — the run-gate checks exactly that, twice.
//
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { chmodSync, cpSync, existsSync, lstatSync, mkdirSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The caps the scorer hands buildDossier (its gate.json): only text_max_bytes
// shapes the bytes; the rest refuse an entry the scorer would refuse.
const CAPS = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

try {
  const dossier = buildDossier(out, CAPS);
  const target = join(out, 'dossier.json');
  writeFileSync(target, dossier, { mode: 0o644 });
  chmodSync(target, 0o644);
  console.log(`dossier.json: ${dossier.length} bytes, ${countShots(join(out, 'screenshots'))} screenshots`);
} catch (err) {
  if (err instanceof DossierError) {
    console.error(`main.ts: no dossier.json written: ${err.message}`);
    for (const line of quickRefusals(out)) console.error(`  ${line}`);
    process.exitCode = 1;
  } else {
    throw err;
  }
}

/** How many images screenshots/ holds, for the success line. */
function countShots(dir) {
  try {
    return readdirSync(dir).filter((n) => !n.startsWith('.')).length;
  } catch {
    return 0;
  }
}

/**
 * A quick self-check when buildDossier refuses, in plain words: what is
 * missing or over a cap, so a local run names the problem before submit.
 * It only reads directory listings and file sizes.
 */
function quickRefusals(dir) {
  const found = [];
  const gameDir = join(dir, 'game');
  const shotsDir = join(dir, 'screenshots');
  const isDir = (p) => {
    try {
      return lstatSync(p).isDirectory();
    } catch {
      return false;
    }
  };
  if (!isDir(gameDir)) {
    found.push('game/ is missing or not a directory');
    return found;
  }
  if (!existsSync(join(gameDir, 'index.html'))) found.push('game/index.html is missing');
  let entries = 0;
  let bytes = 0;
  const walk = (rel) => {
    for (const e of readdirSync(rel === '' ? gameDir : join(gameDir, rel), { withFileTypes: true })) {
      const path = rel === '' ? e.name : `${rel}/${e.name}`;
      entries++;
      if (e.isDirectory()) walk(path);
      else if (e.isFile()) bytes += lstatSync(join(gameDir, path)).size;
      else found.push(`game/${path} is a link or special file`);
    }
  };
  walk('');
  if (entries > CAPS.game_max_files) found.push(`game/ holds ${entries} entries (max ${CAPS.game_max_files})`);
  if (bytes > CAPS.game_max_bytes) found.push(`game/ comes to ${bytes} bytes (max ${CAPS.game_max_bytes})`);
  if (!isDir(shotsDir)) {
    found.push('screenshots/ is missing or not a directory');
    return found;
  }
  const shots = readdirSync(shotsDir).filter((n) => !n.startsWith('.'));
  if (shots.length === 0) found.push('screenshots/ holds no image');
  if (shots.length > CAPS.screenshots.max) found.push(`screenshots/ holds ${shots.length} files (max ${CAPS.screenshots.max})`);
  for (const name of shots) {
    const size = lstatSync(join(shotsDir, name)).size;
    if (size > CAPS.screenshots.max_bytes) found.push(`screenshots/${name} is ${size} bytes (max ${CAPS.screenshots.max_bytes})`);
  }
  return found;
}

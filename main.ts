// Vowel Thief — the hand-in program (Node 22, standard library only).
// The game is plain static files under game/, and this program copies game/
// and screenshots/ beside it to /output and writes /output/dossier.json, the
// summary the judge reads, with the vendored make.fun library.
//
// Run it locally before submitting, so a refusal shows up here and not on
// the server:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The scorer's own caps, from the bounty's gate: 4 screenshots at most, each
// at most 256 KiB; game/ at most 993 files and 48 MiB, no path over 1000
// bytes. The dossier text is capped at 160 KiB inside buildDossier.
const caps: DossierCaps = {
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
  writeFileSync(join(out, 'dossier.json'), buildDossier(out, caps));
  console.log('dossier written to', join(out, 'dossier.json'));
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  // buildDossier stops at its first refusal; print it and fail loudly, so a
  // local run (above) is where it is read before anyone submits.
  console.error(`dossier refused: ${err.message}`);
  process.exitCode = 1;
}

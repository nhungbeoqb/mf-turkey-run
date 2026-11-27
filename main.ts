// main.ts — Gobble Dash entry program (Node 22, standard library only).
// Copies game/ and screenshots/ from this repository into /output (or
// MAKEFUN_OUTPUT_DIR outside the grader) and writes /output/dossier.json
// with buildDossier from vendor/makefun-game.ts. Runs twice, same bytes.
// NOTE: /output is never removed — in the grader it is a mount point and
// removing it fails (EBUSY), so only mkdirSync it and copy into it.
import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const repoRoot = dirname(fileURLToPath(import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(outDir, { recursive: true });
mkdirSync(join(outDir, 'game'), { recursive: true });
mkdirSync(join(outDir, 'screenshots'), { recursive: true });

const gameDir = join(repoRoot, 'game');
if (!existsSync(gameDir)) throw new Error('game/ is missing from the repository');
cpSync(gameDir, join(outDir, 'game'), { recursive: true });

const shotsDir = join(repoRoot, 'screenshots');
if (!existsSync(shotsDir)) throw new Error('screenshots/ is missing from the repository');
cpSync(shotsDir, join(outDir, 'screenshots'), { recursive: true });

const dossier = buildDossier(outDir, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
});
writeFileSync(join(outDir, 'dossier.json'), dossier);
console.log(`Gobble Dash dossier written: ${dossier.length} bytes -> ${join(outDir, 'dossier.json')}`);

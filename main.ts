// Giblet's Great Escape — entrypoint (Node 22, standard library only).
// Hands the game in: copies this directory's game/ and screenshots/ to
// /output and writes /output/dossier.json, the summary the judge reads,
// with the vendored make.fun library.
//
// Before copying it runs a preflight: the game entry point must exist, the
// screenshots must be 3 or 4 real renders inside the gate's size caps, and
// the vendored library must be present. A failed preflight exits non-zero
// with the fix, instead of handing in a broken entry. Outside the grader,
// MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join, extname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const GAME_DIR = join(here, 'game');
const SHOTS_DIR = join(here, 'screenshots');
const VENDOR_LIB = join(here, 'vendor', 'makefun-game.ts');

const MAX_SHOTS = 4;
const MAX_SHOT_BYTES = 262144;
const MAX_GAME_FILES = 993;
const MAX_GAME_BYTES = 50331648;

function fail(message) {
  console.error(`preflight failed: ${message}`);
  process.exit(1);
}

function countTree(dir) {
  let files = 0;
  let bytes = 0;
  for (const name of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, name.name);
    if (name.isDirectory()) {
      const sub = countTree(path);
      files += sub.files;
      bytes += sub.bytes;
    } else if (name.isFile()) {
      files += 1;
      bytes += statSync(path).size;
    } else {
      fail(`game/ holds a non-file entry: ${path}`);
    }
  }
  return { files, bytes };
}

function preflight() {
  if (!existsSync(join(GAME_DIR, 'index.html'))) fail('game/index.html is missing');
  if (!existsSync(VENDOR_LIB)) fail('vendor/makefun-game.ts is missing');
  if (statSync(join(GAME_DIR, 'index.html')).size > 1048576) fail('game/index.html is over 1 MiB');
  const game = countTree(GAME_DIR);
  if (game.files > MAX_GAME_FILES) fail(`game/ holds ${game.files} files, over the ${MAX_GAME_FILES} cap`);
  if (game.bytes > MAX_GAME_BYTES) fail(`game/ is ${game.bytes} bytes, over the 48 MiB cap`);

  if (!existsSync(SHOTS_DIR)) fail('screenshots/ is missing');
  const shots = readdirSync(SHOTS_DIR)
    .filter((name) => !name.startsWith('.'))
    .sort();
  if (shots.length < 3 || shots.length > MAX_SHOTS) {
    fail(`screenshots/ holds ${shots.length} images, need 3 or 4`);
  }
  const shotRows = [];
  for (const name of shots) {
    const path = join(SHOTS_DIR, name);
    const size = statSync(path).size;
    const ext = extname(name).toLowerCase();
    if (ext !== '.png' && ext !== '.jpg' && ext !== '.jpeg') fail(`screenshot ${name} is not a PNG or JPEG`);
    if (size > MAX_SHOT_BYTES) fail(`screenshot ${name} is ${size} bytes, over the 256 KiB cap`);
    shotRows.push({ name, size });
  }
  return { game, shots: shotRows };
}

const checked = preflight();

mkdirSync(out, { recursive: true });
cpSync(GAME_DIR, join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
cpSync(SHOTS_DIR, join(out, 'screenshots'), { recursive: true });

// The scorer's own caps (reference/gate.json): only text_max_bytes shapes the
// bytes; the others refuse an entry the scorer would refuse.
const dossier = buildDossier(out, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
});
writeFileSync(join(out, 'dossier.json'), dossier);

// Run summary: what was handed in, in one screen of text.
console.log('Giblet\'s Great Escape — hand-in summary');
console.log(`  game/: ${checked.game.files} files, ${checked.game.bytes} bytes`);
for (const shot of checked.shots) console.log(`  screenshot ${shot.name}: ${shot.size} bytes`);
console.log(`  dossier.json: ${Buffer.byteLength(dossier, 'utf8')} bytes`);
console.log(`  output: ${out}`);

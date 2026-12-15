// Twin Postcards — entry packager and bundle checker (Node 22, stdlib only).
//
// Run it from this directory:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// In the grader, MAKEFUN_OUTPUT_DIR is unset and output goes to /output.
//
// Before copying anything it verifies the game bundle: one offline HTML
// file, six postcard scenes, 51 labelled differences, the LEFT TO FIND
// counter, keyboard play, hints, magnifier, pause, help, sound, saved
// stars, the ?shot= demo states and the ?autotest=1 self-check. Any
// failed check exits non-zero with the reason on stderr. It then copies
// game/ and screenshots/ to the output directory and writes dossier.json
// with the vendored make.fun library under this bounty's caps.

import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

const problems: string[] = [];
const check = (name: string, ok: boolean) => {
  console.log((ok ? 'ok   ' : 'FAIL ') + name);
  if (!ok) problems.push(name);
};

const indexPath = join(here, 'game', 'index.html');
check('game/index.html exists', existsSync(indexPath));
const html = existsSync(indexPath) ? readFileSync(indexPath, 'utf8') : '';

check('title is Twin Postcards', html.includes('<title>Twin Postcards'));
check('single file under 200 KiB', Buffer.byteLength(html) > 20000 && Buffer.byteLength(html) < 204800);
check('no network URLs in the game', !/https?:\/\//.test(html));
check('no external scripts', !/<script[^>]+src=/.test(html));
check('no external stylesheets or images', !/<link\b/.test(html) && !/<img\b/.test(html));
check('no fetch or XHR', !/fetch\(|XMLHttpRequest|WebSocket/.test(html));
check('inline SVG artwork', html.includes('viewBox="0 0 400 300"'));

const sceneNames = ['Lantern Lane', 'Harbour Morning', 'Garden Tea Party',
  'Mountain Campsite', 'Market Square', 'Snowy Village'];
for (const name of sceneNames) check('scene present: ' + name, html.includes(name));
const drawFns = ['sceneLantern', 'sceneHarbour', 'sceneGarden', 'sceneCamp', 'sceneMarket', 'sceneSnow'];
for (const fn of drawFns) check('scene painter: ' + fn, html.includes('function ' + fn + '(a)'));

const labels = [...html.matchAll(/label: '([^']+)'/g)].map((m) => m[1]);
check('51 labelled differences', labels.length === 51);
check('difference labels are distinct', new Set(labels).size === labels.length);
const coords = [...html.matchAll(/\{ x: (\d+), y: (\d+), r: (\d+), label:/g)];
check('51 difference coordinates', coords.length === 51);
check('coordinates inside the 400x300 picture',
  coords.every((m) => +m[1] > 0 && +m[1] < 400 && +m[2] > 0 && +m[2] < 300 && +m[3] >= 14));

check('big LEFT TO FIND counter', html.includes('LEFT TO FIND') && html.includes('id="leftVal"'));
check('original vs altered pair', html.includes('ORIGINAL') && html.includes('ALTERED'));
check('found rings on both pictures', html.includes("ringEl(scene().diffs[i], n)"));
check('combo multiplier', html.includes('COMBO') && html.includes('mult()'));
check('wrong clicks cost points', html.includes('G.score - 50'));
check('three hints per card', html.includes('hintsLeft: 3') && html.includes('hintpulse'));
check('magnifier lens', html.includes('id="lens"') && html.includes('lensOn'));
check('timer and score', html.includes('id="timeVal"') && html.includes('id="scoreVal"'));
check('star rating and win screen', html.includes('starsFor') && html.includes('Postcard complete!'));
check('level select with saved progress',
  html.includes('renderLevels') && html.includes('localStorage') && html.includes('best '));
check('pause and help overlays', html.includes('togglePause') && html.includes('How to play'));
check('WebAudio bleeps with mute', html.includes('AudioContext') && html.includes('Sound: '));
check('keyboard aiming ring', html.includes('ArrowLeft') && html.includes("evt.key === 'Enter'"));
check('keyboard shortcuts H M P 1-6',
  html.includes("evt.key === 'h'") && html.includes("evt.key === 'm'") &&
  html.includes("evt.key === 'p'") && html.includes("evt.key >= '1'"));
check('shot demo states', html.includes('setupShot') && html.includes("params.get('shot')"));
check('autotest self-check', html.includes('runAutotest') && html.includes('AUTOTEST PASS'));
check('found-difference chips', html.includes('DIFFERENCES FOUND') && html.includes('class="chip"'));

const shotsDir = join(here, 'screenshots');
const shots = existsSync(shotsDir)
  ? readdirSync(shotsDir).filter((n) => n.endsWith('.jpg')).sort() : [];
check('four JPEG screenshots', shots.length === 4);
for (const name of shots) {
  const bytes = statSync(join(shotsDir, name)).size;
  const head = readFileSync(join(shotsDir, name)).subarray(0, 3);
  check('screenshot ' + name + ' is a JPEG under 256 KiB (' + bytes + ' bytes)',
    bytes > 10000 && bytes < 262144 && head[0] === 0xff && head[1] === 0xd8);
}

if (problems.length > 0) {
  console.error('main.ts: ' + problems.length + ' bundle check(s) failed: ' + problems.join('; '));
  process.exit(1);
}

mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
cpSync(shotsDir, join(out, 'screenshots'), { recursive: true });

// This bounty's caps: dossier text budget, at most 4 screenshots of at
// most 256 KiB, and generous game-tree limits (one small HTML file here).
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};
try {
  const dossier = buildDossier(out, caps);
  writeFileSync(join(out, 'dossier.json'), dossier);
  console.log('dossier.json written: ' + dossier.length + ' bytes (cap 1572864)');
  if (dossier.length > 1572864) {
    console.error('main.ts: dossier.json exceeds the 1572864 byte cap');
    process.exit(1);
  }
} catch (err) {
  if (err instanceof DossierError) {
    console.error('main.ts: dossier refused: ' + err.message);
    process.exit(1);
  }
  throw err;
}
console.log('Twin Postcards bundle OK: 6 scenes, ' + labels.length +
  ' differences, ' + shots.length + ' screenshots -> ' + out);

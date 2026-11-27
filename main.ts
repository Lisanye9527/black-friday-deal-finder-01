// Entry point for black-friday-deal-finder-01.
//
// The site itself is plain static files under app/ (open app/index.html in a
// browser and it runs, no build step). My job here is only to hand it in:
// copy app/ and screenshots/ into the output directory and write a
// dossier.json there with the vendored make.fun library.
//
// Before and after that copy I run my own checks, because buildDossier is
// the last thing that would notice a broken hand-in and its errors are not
// the friendliest way to learn that, say, a screenshot is a few KiB too
// large or that the copy quietly dropped a file. Failing early with a
// message that names the offending file is cheaper than a rejected entry.
//
// Outside the grader's container, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

// The scorer's caps, kept in one place so the pre-flight checks below and
// the dossier call can never drift apart.
const APP_MAX_FILES = 993;
const APP_MAX_BYTES = 16 * 1024 * 1024; // 16777216
const SHOT_MAX_COUNT = 4;
const SHOT_MIN_COUNT = 3;
const SHOT_MAX_BYTES = 256 * 1024; // 262144
const TEXT_MAX_BYTES = 163840;
const IMAGE_EXTENSIONS = new Set(['.png', '.jpg', '.jpeg']);

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

function fail(message) {
  console.error(`main.ts: ${message}`);
  process.exit(1);
}

function extensionOf(name) {
  const dot = name.lastIndexOf('.');
  return dot === -1 ? '' : name.slice(dot).toLowerCase();
}

// Every regular file under dir, as { path, bytes } in directory order.
// I walk by hand rather than trusting cpSync's silence: I need the same
// inventory for the cap checks, the screenshot checks and the post-copy
// comparison, and one walk shared by all three keeps them consistent.
function listFiles(dir) {
  const found = [];
  const walk = (current) => {
    for (const entry of readdirSync(current, { withFileTypes: true })) {
      const full = join(current, entry.name);
      if (entry.isDirectory()) walk(full);
      else if (entry.isFile()) found.push({ path: full, bytes: statSync(full).size });
    }
  };
  walk(dir);
  return found;
}

function totalBytes(files) {
  return files.reduce((sum, file) => sum + file.bytes, 0);
}

// --- Pre-flight: check the source tree before touching the output. ---

const appDir = join(here, 'app');
if (!existsSync(join(appDir, 'index.html'))) {
  fail('app/index.html is missing; the site has no entry page to hand in.');
}
if (statSync(join(appDir, 'index.html')).size === 0) {
  fail('app/index.html exists but is empty; the site would hand in a blank page.');
}

const appFiles = listFiles(appDir);
const appBytes = totalBytes(appFiles);
if (appFiles.length > APP_MAX_FILES) {
  fail(`app/ holds ${appFiles.length} files, over the ${APP_MAX_FILES}-file cap.`);
}
if (appBytes > APP_MAX_BYTES) {
  fail(`app/ totals ${appBytes} bytes, over the ${APP_MAX_BYTES}-byte cap.`);
}

const shotsDir = join(here, 'screenshots');
if (!existsSync(shotsDir)) fail('screenshots/ is missing; an entry needs 3 or 4 screenshots.');
const shotFiles = listFiles(shotsDir).filter((file) => IMAGE_EXTENSIONS.has(extensionOf(file.path)));
if (shotFiles.length < SHOT_MIN_COUNT || shotFiles.length > SHOT_MAX_COUNT) {
  fail(`screenshots/ holds ${shotFiles.length} images; expected between ${SHOT_MIN_COUNT} and ${SHOT_MAX_COUNT}.`);
}
for (const shot of shotFiles) {
  if (shot.bytes === 0) fail(`${relative(here, shot.path)} is empty; a zero-byte screenshot shows the judge nothing.`);
  if (shot.bytes > SHOT_MAX_BYTES) {
    fail(`${relative(here, shot.path)} is ${shot.bytes} bytes, over the ${SHOT_MAX_BYTES}-byte screenshot cap.`);
  }
}

// A source inventory as relative path -> bytes, for the post-copy check.
// Totals alone could hide a swapped file (one missing, one extra, same
// summed size); comparing names and sizes file by file cannot.
function inventoryOf(root, files) {
  const inventory = new Map();
  for (const file of files) inventory.set(relative(root, file.path), file.bytes);
  return inventory;
}

function assertSameInventory(label, sourceRoot, sourceFiles, copiedRoot, copiedFiles) {
  const source = inventoryOf(sourceRoot, sourceFiles);
  const copied = inventoryOf(copiedRoot, copiedFiles);
  for (const [name, bytes] of source) {
    if (!copied.has(name)) fail(`copy mismatch: ${label}/${name} is missing from the output.`);
    if (copied.get(name) !== bytes) fail(`copy mismatch: ${label}/${name} is ${bytes} bytes in the source but ${copied.get(name)} in the output.`);
  }
  for (const name of copied.keys()) {
    if (!source.has(name)) fail(`copy mismatch: output holds ${label}/${name}, which the source does not.`);
  }
}

// --- Hand-in: the original copy and dossier write, unchanged in effect. ---

mkdirSync(out, { recursive: true });
cpSync(appDir, join(out, 'app'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(shotsDir)) cpSync(shotsDir, join(out, 'screenshots'), { recursive: true });

writeFileSync(
  join(out, 'dossier.json'),
  buildDossier(out, {
    text_max_bytes: TEXT_MAX_BYTES,
    screenshots: { max: SHOT_MAX_COUNT, max_bytes: SHOT_MAX_BYTES },
    app_max_files: APP_MAX_FILES,
    app_max_bytes: APP_MAX_BYTES,
  }),
);

// --- Post-copy: prove the output matches the source I checked. ---

const copiedApp = listFiles(join(out, 'app'));
const copiedShots = listFiles(join(out, 'screenshots')).filter((file) => IMAGE_EXTENSIONS.has(extensionOf(file.path)));
assertSameInventory('app', appDir, appFiles, join(out, 'app'), copiedApp);
assertSameInventory('screenshots', shotsDir, shotFiles, join(out, 'screenshots'), copiedShots);

let dossier;
try {
  dossier = JSON.parse(readFileSync(join(out, 'dossier.json'), 'utf8'));
} catch (error) {
  fail(`dossier.json was written but does not parse as JSON: ${error.message}`);
}
if (typeof dossier !== 'object' || dossier === null) fail('dossier.json parsed, but it is not a JSON object.');
if (dossier.schema !== 'makefun/dossier/v1') fail(`dossier.json has schema ${JSON.stringify(dossier.schema)}, not makefun/dossier/v1.`);
if (!Array.isArray(dossier.images) || dossier.images.length !== copiedShots.length) {
  fail(`dossier.json lists ${Array.isArray(dossier.images) ? dossier.images.length : 'no'} images, but the output holds ${copiedShots.length} screenshots.`);
}

console.log(
  `Hand-in ready in ${out}: ${copiedApp.length} app files (${totalBytes(copiedApp)} bytes), ` +
    `${copiedShots.length} screenshots, dossier.json written and re-read OK.`,
);

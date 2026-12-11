#!/usr/bin/env node
/* ============================================================================
   OCHE LIGHT — Deterministic ?v=N Cache-Buster Bumper & HTML Sync Helper
   Usage:
     node .agents/skills/oche-release-qa/scripts/bump-version.mjs --next
     node .agents/skills/oche-release-qa/scripts/bump-version.mjs --to 71
     node .agents/skills/oche-release-qa/scripts/bump-version.mjs --next --dry-run
   ============================================================================ */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '../../../..');

const argv = process.argv.slice(2);
const DRY_RUN = argv.includes('--dry-run');
const USE_NEXT = argv.includes('--next');
const toIdx = argv.indexOf('--to');
const EXPLICIT_TO = toIdx !== -1 ? Number(argv[toIdx + 1]) : null;

const swPath = path.join(ROOT, 'sw.js');
const swRaw = fs.readFileSync(swPath, 'utf8');
const tagMatch = swRaw.match(/const CACHE_TAG = 'v=(\d+)';/);
if (!tagMatch) {
  console.error('ERROR: Could not parse CACHE_TAG from sw.js');
  process.exit(1);
}

const currentVer = Number(tagMatch[1]);
let targetVer = null;
if (Number.isInteger(EXPLICIT_TO) && EXPLICIT_TO > 0) {
  targetVer = EXPLICIT_TO;
} else if (USE_NEXT) {
  targetVer = currentVer + 1;
} else {
  console.error(`Current version is ?v=${currentVer}. Pass --next or --to <N> (optional --dry-run).`);
  process.exit(1);
}

if (targetVer === currentVer) {
  console.log(`Already at ?v=${currentVer}; syncing index.html -> oche_light.html only.`);
  if (!DRY_RUN) {
    fs.copyFileSync(path.join(ROOT, 'index.html'), path.join(ROOT, 'oche_light.html'));
  }
  process.exit(0);
}

function walkMjs(dir) {
  const out = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...walkMjs(full));
    else if (entry.name.endsWith('.mjs')) out.push(full);
  }
  return out.sort();
}

const assetUrlRe = new RegExp(`(\\.mjs|\\.mp3|\\.webp|\\.css)\\?v=${currentVer}\\b`, 'g');
const changed = [];

function patchFile(filePath, transform) {
  const before = fs.readFileSync(filePath, 'utf8');
  const after = transform(before);
  if (before !== after) {
    changed.push(path.relative(ROOT, filePath));
    if (!DRY_RUN) fs.writeFileSync(filePath, after, 'utf8');
  }
}

// 1. index.html
patchFile(path.join(ROOT, 'index.html'), (txt) => txt.replace(assetUrlRe, `$1?v=${targetVer}`));

// 2. sw.js
patchFile(swPath, (txt) =>
  txt
    .replace(new RegExp(`const CACHE_VERSION = 'v${currentVer}';`), `const CACHE_VERSION = 'v${targetVer}';`)
    .replace(new RegExp(`const CACHE_TAG = 'v=${currentVer}';`), `const CACHE_TAG = 'v=${targetVer}';`)
);

// 3. All src/**/*.mjs files
for (const filePath of walkMjs(path.join(ROOT, 'src'))) {
  patchFile(filePath, (txt) => txt.replace(assetUrlRe, `$1?v=${targetVer}`));
}

// 4. sim/smoke-check.mjs version assertions
patchFile(path.join(ROOT, 'sim', 'smoke-check.mjs'), (txt) =>
  txt
    .replace(
      new RegExp(`allAppSource\\.includes\\('\\?v=${currentVer}'\\), 'Audio/module cache-buster must be bumped to \\?v=${currentVer}'`),
      `allAppSource.includes('?v=${targetVer}'), 'Audio/module cache-buster must be bumped to ?v=${targetVer}'`
    )
    .replace(
      new RegExp(`swTxt\\.includes\\("CACHE_TAG = 'v=${currentVer}'"\\)`),
      `swTxt.includes("CACHE_TAG = 'v=${targetVer}'")`
    )
    .replace(
      new RegExp(`must match \\?v=${currentVer}'`),
      `must match ?v=${targetVer}'`
    )
);

// 5. Copy index.html -> oche_light.html
if (!DRY_RUN) {
  fs.copyFileSync(path.join(ROOT, 'index.html'), path.join(ROOT, 'oche_light.html'));
}
changed.push('oche_light.html (synced from index.html)');

console.log(`${DRY_RUN ? '[DRY RUN] ' : ''}Bumped Oche Light cache-buster: ?v=${currentVer} -> ?v=${targetVer}`);
for (const rel of changed) console.log(`  - ${rel}`);
console.log('Next: run verify-sync.mjs and node sim/smoke-check.mjs.');

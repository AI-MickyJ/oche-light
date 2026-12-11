#!/usr/bin/env node
/* ============================================================================
   OCHE LIGHT — Fast Static Sync, Brand-Purity & Hygiene Verifier
   Usage:
     node .agents/skills/oche-release-qa/scripts/verify-sync.mjs
     node .agents/skills/oche-release-qa/scripts/verify-sync.mjs --strict-branch
   ============================================================================ */

import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '../../../..');
const STRICT_BRANCH = process.argv.includes('--strict-branch');

const failures = [];
const warnings = [];

// 1. Git branch check
let branch = '(unknown)';
try {
  branch = execFileSync('git', ['-C', ROOT, 'rev-parse', '--abbrev-ref', 'HEAD'], { encoding: 'utf8' }).trim();
  if (branch === 'main') {
    const msg = 'Active git branch is "main" — switch to an exp/* feature branch before editing or committing.';
    if (STRICT_BRANCH) failures.push(msg);
    else warnings.push(msg);
  }
} catch (err) {
  warnings.push(`Could not determine git branch: ${err.message}`);
}

// 2. index.html === oche_light.html byte parity
const indexBuf = fs.readFileSync(path.join(ROOT, 'index.html'));
const ocheBuf = fs.readFileSync(path.join(ROOT, 'oche_light.html'));
if (Buffer.compare(indexBuf, ocheBuf) !== 0) {
  failures.push('index.html and oche_light.html differ! Run: cp index.html oche_light.html');
}

// 3. Unified ?v=N across index.html, sw.js, and src/**/*.mjs
function walkMjs(dir) {
  const out = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...walkMjs(full));
    else if (entry.name.endsWith('.mjs')) out.push(full);
  }
  return out.sort();
}

const versionsFound = new Map();
function recordVersion(ver, where) {
  if (!versionsFound.has(ver)) versionsFound.set(ver, []);
  versionsFound.get(ver).push(where);
}

const indexTxt = indexBuf.toString('utf8');
for (const m of indexTxt.matchAll(/(?:\.css|\.mjs)\?v=(\d+)/g)) {
  recordVersion(m[1], 'index.html');
}

const swTxt = fs.readFileSync(path.join(ROOT, 'sw.js'), 'utf8');
const swVerMatch = swTxt.match(/const CACHE_VERSION = 'v(\d+)';/);
const swTagMatch = swTxt.match(/const CACHE_TAG = 'v=(\d+)';/);
if (!swVerMatch || !swTagMatch) {
  failures.push('sw.js is missing CACHE_VERSION or CACHE_TAG constants.');
} else {
  recordVersion(swVerMatch[1], 'sw.js:CACHE_VERSION');
  recordVersion(swTagMatch[1], 'sw.js:CACHE_TAG');
}

const mjsFiles = walkMjs(path.join(ROOT, 'src'));
let allAppSource = indexTxt;
for (const filePath of mjsFiles) {
  const rel = path.relative(ROOT, filePath);
  const txt = fs.readFileSync(filePath, 'utf8');
  allAppSource += '\n' + txt;
  for (const m of txt.matchAll(/(?:\.mjs|\.mp3|\.webp)\?v=(\d+)/g)) {
    recordVersion(m[1], rel);
  }
  // Catch un-versioned relative .mjs imports
  for (const m of txt.matchAll(/from\s+['"](\.[^'"]+\.mjs)['"]/g)) {
    failures.push(`Un-versioned relative ES module import in ${rel}: ${m[1]}`);
  }
}

if (versionsFound.size !== 1) {
  const detail = [...versionsFound.entries()]
    .map(([v, places]) => `?v=${v} (${[...new Set(places)].slice(0, 4).join(', ')})`)
    .join(' vs ');
  failures.push(`Mixed ?v=N cache-buster tags detected: ${detail}`);
}

// 4. Player-facing Brand Purity check (matches sim/smoke-check.mjs + manifest subtitles)
const strippedAppSrc = allAppSource
  .replace(/\/\*[\s\S]*?\*\//g, '')
  .replace(/\/\/[^\n]*/g, '')
  .replace(/<!--[\s\S]*?-->/g, '')
  .replace(/\b(advanceLeitnerBox|LEITNER_INTERVAL_DAYS)\b/g, '');

const BANNED_BRANDS = [
  'Mardle',
  'STTP',
  'Straight to the Point',
  '@yourdarts',
  'yourdarts',
  'Golf Clash',
  'NBA 2K',
  'Daniel Poole',
  'Leitner',
  'Supercell',
  'Brawl Stars',
  'Clash Royale',
  'Duolingo',
];

for (const banned of BANNED_BRANDS) {
  if (new RegExp(banned, 'i').test(strippedAppSrc)) {
    failures.push(`Brand-purity violation: "${banned}" found in non-comment app source.`);
  }
}

// Also check voice manifest clip subtitles
const manifestPath = path.join(ROOT, 'assets', 'trev_voice', 'manifest.json');
if (fs.existsSync(manifestPath)) {
  const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
  for (const [cid, meta] of Object.entries(manifest.clips || {})) {
    const t = String(meta.text || '');
    if (/\btrebble\b/i.test(t)) {
      failures.push(`Subtitle spelling violation in manifest.json clip "${cid}": uses "trebble" instead of "treble".`);
    }
    for (const banned of [...BANNED_BRANDS, 'Qwen3-TTS', 'Kokoro-82M']) {
      if (new RegExp(banned, 'i').test(t)) {
        failures.push(`Brand-purity violation in manifest.json clip "${cid}": "${banned}".`);
      }
    }
  }
}

// 5. Junk / scratch file check in tracked or untracked git status
try {
  const st = execFileSync('git', ['-C', ROOT, 'status', '--porcelain'], { encoding: 'utf8' });
  for (const line of st.split('\n').filter(Boolean)) {
    const file = line.slice(3).trim();
    if (/(?:^|\/)(?:__pycache__|\.DS_Store|trev\.png|trev_3darts\.png|trev_cutout\.webp)/.test(file)) {
      failures.push(`Scratch or cache junk present in git status: ${file}`);
    }
  }
} catch (_) {
  // ignore if git unavailable
}

const activeVer = versionsFound.size === 1 ? `?v=${[...versionsFound.keys()][0]}` : 'MIXED';
console.log(`Oche Light Sync Audit | branch=${branch} | version=${activeVer} | srcModules=${mjsFiles.length}`);
for (const w of warnings) console.log(`  WARN: ${w}`);
for (const f of failures) console.error(`  FAIL: ${f}`);

if (failures.length > 0) {
  process.exit(1);
}
console.log('PASS: HTML parity, unified ?v=N, brand purity & workspace hygiene verified.');

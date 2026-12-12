#!/usr/bin/env node
/* OCHE LIGHT — Antigravity Stop Hook
   Non-looping pre-stop invariant check: only inspects when the agent finished
   normally (NO_TOOL_CALL), continuationActive is false, and tracked app files
   were modified in the working tree. */

import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '../..');

function allow() {
  process.stdout.write(JSON.stringify({ decision: 'allow' }));
  process.exit(0);
}

function cont(reason) {
  process.stdout.write(JSON.stringify({ decision: 'continue', reason }));
  process.exit(0);
}

try {
  const raw = fs.readFileSync(0, 'utf8').trim();
  const payload = raw ? JSON.parse(raw) : {};

  // Strict anti-loop guard per Antigravity Stop hook contract
  if (payload.continuationActive === true) allow();
  if (payload.terminationReason && payload.terminationReason !== 'NO_TOOL_CALL') allow();

  let statusLines = [];
  try {
    const st = execFileSync('git', ['-C', ROOT, 'status', '--porcelain'], { encoding: 'utf8' });
    statusLines = st.split('\n').filter(Boolean);
  } catch (_) {
    allow();
  }

  const modifiedFiles = statusLines.map((l) => l.slice(3).trim());
  const appTouched = modifiedFiles.some((f) =>
    f === 'index.html' ||
    f === 'oche_light.html' ||
    f === 'sw.js' ||
    f === 'assets/oche.css' ||
    f === 'assets/trev_voice/manifest.json' ||
    f.startsWith('src/')
  );

  // Skip silently on pure docs/config/research turns
  if (!appTouched) allow();

  const issues = [];

  // 1. index.html === oche_light.html byte parity
  const indexBuf = fs.readFileSync(path.join(ROOT, 'index.html'));
  const ocheBuf = fs.readFileSync(path.join(ROOT, 'oche_light.html'));
  if (Buffer.compare(indexBuf, ocheBuf) !== 0) {
    issues.push('index.html and oche_light.html are out of sync (run `cp index.html oche_light.html`).');
  }

  // 2. index.html ?v=N matches sw.js CACHE_TAG
  const indexTxt = indexBuf.toString('utf8');
  const swTxt = fs.readFileSync(path.join(ROOT, 'sw.js'), 'utf8');
  const swTag = swTxt.match(/const CACHE_TAG = 'v=(\d+)';/)?.[1];
  const idxTags = new Set([...indexTxt.matchAll(/(?:\.css|\.mjs)\?v=(\d+)/g)].map((m) => m[1]));
  if (swTag && (idxTags.size !== 1 || !idxTags.has(swTag))) {
    issues.push(`index.html (?v=${[...idxTags].join(',')}) does not match sw.js (CACHE_TAG=v=${swTag}).`);
  }

  // 3. Fast player-facing brand-purity guard on modified app code
  const BANNED = [
    'Mardle', 'STTP', 'Straight to the Point', '@yourdarts', 'yourdarts',
    'Golf Clash', 'NBA 2K', 'Daniel Poole', 'Leitner', 'Supercell',
    'Brawl Stars', 'Clash Royale', 'Duolingo',
  ];
  for (const rel of modifiedFiles) {
    if (!(rel === 'index.html' || rel.startsWith('src/'))) continue;
    const full = path.join(ROOT, rel);
    if (!fs.existsSync(full)) continue;
    const stripped = fs.readFileSync(full, 'utf8')
      .replace(/\/\*[\s\S]*?\*\//g, '')
      .replace(/\/\/[^\n]*/g, '')
      .replace(/<!--[\s\S]*?-->/g, '')
      .replace(/\b(advanceLeitnerBox|LEITNER_INTERVAL_DAYS)\b/g, '');
    for (const banned of BANNED) {
      if (new RegExp(banned, 'i').test(stripped)) {
        issues.push(`Player-facing brand-purity violation in ${rel}: "${banned}" must not appear in UI/non-comment code.`);
        break;
      }
    }
  }

  // 4. Fast 3-Layer Permanent QA Shield (< 0.5s total: Static Scope/Contract Lint, Exhaustive Darts Invariants, Curriculum Math Audit)
  for (const runner of ['sim/static-lint.mjs', 'sim/darts-invariants.mjs', 'sim/curriculum-audit.mjs']) {
    const absRunner = path.join(ROOT, runner);
    if (!fs.existsSync(absRunner)) continue;
    try {
      execFileSync(process.execPath, [absRunner], { cwd: ROOT, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], timeout: 8000 });
    } catch (err) {
      const detail = String(err.stderr || err.stdout || err.message || '').trim().split('\n').slice(0, 6).join(' | ');
      issues.push(`${runner} failed: ${detail}`);
    }
  }

  if (issues.length > 0) {
    cont(
      'Oche Light pre-stop integrity check caught issue(s) in modified app files:\n- ' +
      issues.join('\n- ') +
      '\nFix these and run `.agents/skills/oche-release-qa/scripts/verify-sync.mjs` + `node sim/smoke-check.mjs` before finishing.'
    );
  }

  allow();
} catch (_) {
  allow();
}

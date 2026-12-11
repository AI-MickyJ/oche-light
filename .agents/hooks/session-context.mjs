#!/usr/bin/env node
/* OCHE LIGHT — Antigravity SessionStart Hook
   Injects concise live repo state (branch, ?v=N cache tag, HTML parity, dirty count)
   once at conversation start so fresh sessions orient immediately. */

import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '../..');

function readStdin() {
  try {
    return fs.readFileSync(0, 'utf8');
  } catch (_) {
    return '';
  }
}

try {
  readStdin();
  let branch = 'unknown';
  let dirtyCount = 0;
  try {
    branch = execFileSync('git', ['-C', ROOT, 'rev-parse', '--abbrev-ref', 'HEAD'], { encoding: 'utf8' }).trim();
    const st = execFileSync('git', ['-C', ROOT, 'status', '--porcelain'], { encoding: 'utf8' });
    dirtyCount = st.split('\n').filter(Boolean).length;
  } catch (_) {
    // ignore git lookup errors
  }

  let cacheTag = '?v=?';
  try {
    const sw = fs.readFileSync(path.join(ROOT, 'sw.js'), 'utf8');
    const m = sw.match(/const CACHE_TAG = '(v=\d+)';/);
    if (m) cacheTag = `?${m[1]}`;
  } catch (_) {}

  let htmlSync = 'UNKNOWN';
  try {
    const a = fs.readFileSync(path.join(ROOT, 'index.html'));
    const b = fs.readFileSync(path.join(ROOT, 'oche_light.html'));
    htmlSync = Buffer.compare(a, b) === 0 ? 'OK' : 'OUT_OF_SYNC';
  } catch (_) {}

  const branchNote = branch === 'main'
    ? 'HEAD is on main — create an exp/<name> feature branch before editing or committing.'
    : `Working on feature branch "${branch}".`;

  const msg = [
    `[Oche Light Workspace] branch=${branch} | cache=${cacheTag} | index==oche_light:${htmlSync} | dirtyFiles=${dirtyCount}.`,
    branchNote,
    'Check STATUS.md for latest verified metrics; use .agents/skills/ runbooks for release QA, voice production, mobile UX, or aiming calibration.',
  ].join(' ');

  process.stdout.write(JSON.stringify({
    injectSteps: [
      {
        systemMessage: {
          systemMessage: msg,
        },
      },
    ],
  }));
} catch (_) {
  process.stdout.write('{}');
}

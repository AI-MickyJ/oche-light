#!/usr/bin/env node
/* ============================================================================
   OCHE LIGHT — Automated Audio Critic (tools/audiocheck.mjs)
   Measures integrated loudness (LUFS), true peak (dBTP), duration & clipping
   across all MP3 clips in assets/trev_voice/ using ffmpeg ebur128.
   Usage:
     node tools/audiocheck.mjs            # print summary & gate status
     node tools/audiocheck.mjs --strict   # exit 1 if any clip fails LUFS/peak gate
     node tools/audiocheck.mjs --json     # emit machine-readable JSON report
   ============================================================================ */

import fs from 'node:fs';
import path from 'node:path';
import { execFile } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const VOICE_DIR = path.join(ROOT, 'assets', 'trev_voice');

const args = new Set(process.argv.slice(2));
const STRICT = args.has('--strict');
const AS_JSON = args.has('--json');

const LUFS_MIN = -18.5;
const LUFS_MAX = -13.5;
const PEAK_MAX = -0.9; // dBTP ceiling (strictly below clipping)

function classifySpeaker(filename) {
  if (filename.startsWith('kev_')) return 'kev';
  if (filename.startsWith('bev_voice_') || filename === 'bev_reply_straw.mp3') return 'bev';
  return 'trev';
}

function measureClip(fullPath) {
  return new Promise((resolve) => {
    execFile(
      'ffmpeg',
      ['-hide_banner', '-nostats', '-i', fullPath, '-af', 'ebur128=peak=true', '-f', 'null', '-'],
      { maxBuffer: 4 * 1024 * 1024 },
      (_err, _stdout, stderr) => {
        const text = String(stderr || '');
        const durMatch = text.match(/Duration:\s*(\d+):(\d+):([\d.]+)/);
        const durSec = durMatch
          ? Number(durMatch[1]) * 3600 + Number(durMatch[2]) * 60 + Number(durMatch[3])
          : 0;
        // Parse final Summary block from ebur128
        const sumIdx = text.lastIndexOf('Summary:');
        const summary = sumIdx >= 0 ? text.slice(sumIdx) : text;
        const iMatch = summary.match(/I:\s*([-\d.]+)\s*LUFS/);
        const lraMatch = summary.match(/LRA:\s*([-\d.]+)\s*LU/);
        const tpMatch = summary.match(/Peak:\s*([-\d.]+)\s*dBFS/);
        const name = path.basename(fullPath);
        const lufs = iMatch ? Number(iMatch[1]) : null;
        const lra = lraMatch ? Number(lraMatch[1]) : null;
        const truePeak = tpMatch ? Number(tpMatch[1]) : null;
        const sizeBytes = fs.statSync(fullPath).size;
        const issues = [];
        if (lufs === null || !Number.isFinite(lufs)) issues.push('unreadable_lufs');
        else if (lufs < LUFS_MIN) issues.push(`quiet(${lufs.toFixed(1)}LUFS)`);
        else if (lufs > LUFS_MAX) issues.push(`hot(${lufs.toFixed(1)}LUFS)`);
        if (truePeak !== null && truePeak > PEAK_MAX) issues.push(`peak(${truePeak.toFixed(1)}dBTP)`);
        if (sizeBytes < 2000) issues.push(`tiny(${sizeBytes}B)`);
        resolve({
          file: name,
          speaker: classifySpeaker(name),
          durSec: Number(durSec.toFixed(2)),
          lufs,
          lra,
          truePeak,
          sizeBytes,
          ok: issues.length === 0,
          issues,
        });
      }
    );
  });
}

async function mapLimit(items, limit, fn) {
  const results = new Array(items.length);
  let next = 0;
  async function worker() {
    while (next < items.length) {
      const idx = next++;
      results[idx] = await fn(items[idx]);
    }
  }
  await Promise.all(Array.from({ length: Math.min(limit, items.length) }, worker));
  return results;
}

function summarize(rows) {
  const validLufs = rows.map(r => r.lufs).filter(v => v !== null && Number.isFinite(v));
  const validPeaks = rows.map(r => r.truePeak).filter(v => v !== null && Number.isFinite(v));
  const mean = arr => arr.length ? arr.reduce((a, b) => a + b, 0) / arr.length : 0;
  return {
    count: rows.length,
    passCount: rows.filter(r => r.ok).length,
    failCount: rows.filter(r => !r.ok).length,
    meanLufs: Number(mean(validLufs).toFixed(2)),
    minLufs: validLufs.length ? Number(Math.min(...validLufs).toFixed(2)) : null,
    maxLufs: validLufs.length ? Number(Math.max(...validLufs).toFixed(2)) : null,
    lufsSpread: validLufs.length ? Number((Math.max(...validLufs) - Math.min(...validLufs)).toFixed(2)) : null,
    maxTruePeak: validPeaks.length ? Number(Math.max(...validPeaks).toFixed(2)) : null,
    clippingCount: rows.filter(r => r.truePeak !== null && r.truePeak > PEAK_MAX).length,
  };
}

async function main() {
  const files = fs.readdirSync(VOICE_DIR)
    .filter(f => f.endsWith('.mp3'))
    .sort()
    .map(f => path.join(VOICE_DIR, f));

  const rows = await mapLimit(files, 8, measureClip);
  const overall = summarize(rows);
  const bySpeaker = {
    trev: summarize(rows.filter(r => r.speaker === 'trev')),
    kev: summarize(rows.filter(r => r.speaker === 'kev')),
    bev: summarize(rows.filter(r => r.speaker === 'bev')),
  };
  const failures = rows.filter(r => !r.ok);

  const report = {
    gate: { lufsMin: LUFS_MIN, lufsMax: LUFS_MAX, truePeakMax: PEAK_MAX },
    overall,
    bySpeaker,
    failures: failures.map(f => ({ file: f.file, speaker: f.speaker, lufs: f.lufs, truePeak: f.truePeak, issues: f.issues })),
  };

  if (AS_JSON) {
    console.log(JSON.stringify(report, null, 2));
  } else {
    console.log(`=== OCHE LIGHT Audio Critic (${overall.count} MP3 clips) ===`);
    console.log(`Gate: LUFS in [${LUFS_MIN}, ${LUFS_MAX}], True Peak <= ${PEAK_MAX} dBTP`);
    console.log(`Overall: ${overall.passCount}/${overall.count} PASS | mean ${overall.meanLufs} LUFS (range ${overall.minLufs}..${overall.maxLufs}, spread ${overall.lufsSpread} dB) | max peak ${overall.maxTruePeak} dBTP | peak violations ${overall.clippingCount}`);
    for (const [spk, s] of Object.entries(bySpeaker)) {
      console.log(`  ${spk.toUpperCase().padEnd(4)} (${String(s.count).padStart(3)}): ${s.passCount}/${s.count} pass | mean ${s.meanLufs} LUFS [${s.minLufs}..${s.maxLufs}] | max peak ${s.maxTruePeak} dBTP`);
    }
    if (failures.length > 0) {
      console.log(`Top failing clips (${failures.length} total):`);
      for (const f of failures.slice(0, 12)) {
        console.log(`  - ${f.file} [${f.speaker}]: ${f.issues.join(', ')}`);
      }
    }
  }

  if (STRICT && failures.length > 0) {
    process.exit(1);
  }
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});

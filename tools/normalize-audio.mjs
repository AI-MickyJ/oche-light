#!/usr/bin/env node
/* ============================================================================
   OCHE LIGHT — Broadcast Audio Normalizer (tools/normalize-audio.mjs)
   Normalizes all MP3 voice clips in assets/trev_voice/ to EBU R128 broadcast
   standard (-16 LUFS integrated / -1.5 dBTP true peak) using:
     1. 2-pass ffmpeg loudnorm (I=-16:TP=-1.5:LRA=9:linear=true)
     2. Single-pass loudnorm fallback if linear exceeds true-peak or gate
     3. Precision closed-loop gain + oversampled lookahead limiter refinement
        for short clips (<1.8s) or MP3 inter-sample peak outliers
   Every file is rendered from the original source into a temp file, verified
   via ffmpeg ebur128=peak=true, and swapped atomically (fs.renameSync).

   Usage:
     node tools/normalize-audio.mjs                 # normalize all 240 MP3s
     node tools/normalize-audio.mjs --only-failing  # only clips failing strict gate
     node tools/normalize-audio.mjs --dry-run       # analyze without writing
     node tools/normalize-audio.mjs --bitrate=64k   # default 64k (24kHz mono)
     node tools/normalize-audio.mjs --concurrency=6 # parallel workers (default 6)
   ============================================================================ */

import fs from 'node:fs';
import path from 'node:path';
import { execFile } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const VOICE_DIR = path.join(ROOT, 'assets', 'trev_voice');

const argv = process.argv.slice(2);
const DRY_RUN = argv.includes('--dry-run');
const ONLY_FAILING = argv.includes('--only-failing');
const VERBOSE = argv.includes('--verbose');

function getArgValue(prefix, fallback) {
  const hit = argv.find(a => a.startsWith(prefix));
  return hit ? hit.slice(prefix.length) : fallback;
}

const BITRATE = getArgValue('--bitrate=', '64k');
const SAMPLE_RATE = getArgValue('--ar=', '24000');
const CONCURRENCY = Math.max(1, Math.min(16, Number(getArgValue('--concurrency=', '6')) || 6));

// Broadcast targets
const TARGET_I = -16.0;
const TARGET_TP = -1.5;
const TARGET_LRA = 9.0;

// Audio Critic strict gate (mirrors tools/audiocheck.mjs)
const STRICT_LUFS_MIN = -18.5;
const STRICT_LUFS_MAX = -13.5;
const STRICT_PEAK_MAX = -0.9;
const MIN_SIZE_BYTES = 2000;

// Tight verification window to keep clip-to-clip loudness cohesive & safely below clipping
const TIGHT_LUFS_MIN = -17.5;
const TIGHT_LUFS_MAX = -14.5;
const TIGHT_PEAK_MAX = -1.1;

const activeTmpFiles = new Set();

function cleanupTmpFiles() {
  for (const tmp of activeTmpFiles) {
    try {
      if (fs.existsSync(tmp)) fs.unlinkSync(tmp);
    } catch (_) {}
  }
  activeTmpFiles.clear();
}

process.on('SIGINT', () => {
  cleanupTmpFiles();
  process.exit(130);
});
process.on('SIGTERM', () => {
  cleanupTmpFiles();
  process.exit(143);
});

function runFfmpeg(args) {
  return new Promise((resolve, reject) => {
    execFile(
      'ffmpeg',
      args,
      { maxBuffer: 8 * 1024 * 1024 },
      (err, stdout, stderr) => {
        if (err) {
          const msg = String(stderr || err.message).slice(-800);
          reject(new Error(`ffmpeg failed (${err.code ?? 'err'}): ${msg}`));
          return;
        }
        resolve({ stdout: String(stdout || ''), stderr: String(stderr || '') });
      }
    );
  });
}

function measureClip(fullPath) {
  return new Promise((resolve, reject) => {
    execFile(
      'ffmpeg',
      ['-hide_banner', '-nostats', '-i', fullPath, '-af', 'ebur128=peak=true', '-f', 'null', '-'],
      { maxBuffer: 4 * 1024 * 1024 },
      (err, _stdout, stderr) => {
        const text = String(stderr || '');
        if (err && !text.includes('Summary:')) {
          reject(new Error(`ebur128 failed on ${path.basename(fullPath)}: ${text.slice(-400)}`));
          return;
        }
        const durMatch = text.match(/Duration:\s*(\d+):(\d+):([\d.]+)/);
        const durSec = durMatch
          ? Number(durMatch[1]) * 3600 + Number(durMatch[2]) * 60 + Number(durMatch[3])
          : 0;
        const sumIdx = text.lastIndexOf('Summary:');
        const summary = sumIdx >= 0 ? text.slice(sumIdx) : text;
        const iMatch = summary.match(/I:\s*([-\d.]+)\s*LUFS/);
        const lraMatch = summary.match(/LRA:\s*([-\d.]+)\s*LU/);
        const tpMatch = summary.match(/Peak:\s*([-\d.]+)\s*dBFS/);
        const lufs = iMatch ? Number(iMatch[1]) : null;
        const lra = lraMatch ? Number(lraMatch[1]) : null;
        const truePeak = tpMatch ? Number(tpMatch[1]) : null;
        const sizeBytes = fs.existsSync(fullPath) ? fs.statSync(fullPath).size : 0;
        resolve({
          durSec: Number(durSec.toFixed(2)),
          lufs: Number.isFinite(lufs) ? lufs : null,
          lra: Number.isFinite(lra) ? lra : null,
          truePeak: Number.isFinite(truePeak) ? truePeak : null,
          sizeBytes,
        });
      }
    );
  });
}

function passesStrict(m) {
  return (
    m.lufs !== null &&
    m.lufs >= STRICT_LUFS_MIN &&
    m.lufs <= STRICT_LUFS_MAX &&
    m.truePeak !== null &&
    m.truePeak <= STRICT_PEAK_MAX &&
    m.sizeBytes >= MIN_SIZE_BYTES
  );
}

function passesTight(m) {
  return (
    m.lufs !== null &&
    m.lufs >= TIGHT_LUFS_MIN &&
    m.lufs <= TIGHT_LUFS_MAX &&
    m.truePeak !== null &&
    m.truePeak <= TIGHT_PEAK_MAX &&
    m.sizeBytes >= MIN_SIZE_BYTES
  );
}

function scoreCandidate(m) {
  if (m.lufs === null || m.truePeak === null || m.sizeBytes < MIN_SIZE_BYTES) return 1e9;
  const strictPenalty = passesStrict(m) ? 0 : 1000;
  const peakPenalty = m.truePeak > STRICT_PEAK_MAX
    ? 500 + (m.truePeak - STRICT_PEAK_MAX) * 200
    : m.truePeak > TIGHT_PEAK_MAX
      ? (m.truePeak - TIGHT_PEAK_MAX) * 25
      : 0;
  const lufsErr = Math.abs(m.lufs - TARGET_I);
  return strictPenalty + peakPenalty + lufsErr;
}

async function analyzeLoudnormPass1(fullPath, targetI = TARGET_I, targetTP = TARGET_TP, targetLRA = TARGET_LRA) {
  const { stderr } = await runFfmpeg([
    '-hide_banner',
    '-nostats',
    '-i', fullPath,
    '-af', `loudnorm=I=${targetI}:TP=${targetTP}:LRA=${targetLRA}:print_format=json`,
    '-f', 'null',
    '-',
  ]);
  const jsonMatch = stderr.match(/\{\s*"input_i"\s*:[\s\S]*?\}/);
  if (!jsonMatch) return null;
  let parsed;
  try {
    parsed = JSON.parse(jsonMatch[0]);
  } catch {
    return null;
  }
  const fields = ['input_i', 'input_tp', 'input_lra', 'input_thresh', 'target_offset'];
  const out = {};
  for (const k of fields) {
    const num = Number(parsed[k]);
    if (!Number.isFinite(num)) return null;
    out[k] = num;
  }
  out.normalization_type = parsed.normalization_type || '';
  return out;
}

async function encodeWithFilter(srcPath, dstPath, filterGraph) {
  await runFfmpeg([
    '-hide_banner',
    '-nostats',
    '-y',
    '-i', srcPath,
    '-af', filterGraph,
    '-c:a', 'libmp3lame',
    '-ar', String(SAMPLE_RATE),
    '-ac', '1',
    '-b:a', String(BITRATE),
    '-f', 'mp3',
    dstPath,
  ]);
}

function dbToLinear(db) {
  return Math.pow(10, db / 20);
}

async function normalizeOne(fullPath, idx) {
  const name = path.basename(fullPath);
  const before = await measureClip(fullPath);

  if (ONLY_FAILING && passesStrict(before)) {
    return {
      file: name,
      skipped: true,
      method: 'skip(already-pass)',
      before,
      after: before,
      ok: true,
    };
  }

  if (DRY_RUN) {
    const pass1 = await analyzeLoudnormPass1(fullPath);
    return {
      file: name,
      skipped: true,
      method: pass1 ? `dry-run(pass1:${pass1.normalization_type || 'ok'})` : 'dry-run(no-json)',
      before,
      after: before,
      ok: passesStrict(before),
    };
  }

  const tmpPath = path.join(VOICE_DIR, `.norm_${process.pid}_${idx}_${name}.tmp`);
  const bestPath = path.join(VOICE_DIR, `.best_${process.pid}_${idx}_${name}.tmp`);
  activeTmpFiles.add(tmpPath);
  activeTmpFiles.add(bestPath);

  let best = null;
  let bestMethod = null;

  async function tryCandidate(method, filterGraph) {
    await encodeWithFilter(fullPath, tmpPath, filterGraph);
    const m = await measureClip(tmpPath);
    const s = scoreCandidate(m);
    if (!best || s < scoreCandidate(best)) {
      fs.copyFileSync(tmpPath, bestPath);
      best = m;
      bestMethod = method;
    }
    return m;
  }

  try {
    // 1. Primary path: 2-pass EBU R128 loudnorm (linear=true)
    const p1 = await analyzeLoudnormPass1(fullPath, TARGET_I, TARGET_TP, TARGET_LRA);
    let m1 = null;
    if (p1) {
      const f2Pass =
        `loudnorm=I=${TARGET_I}:TP=${TARGET_TP}:LRA=${TARGET_LRA}` +
        `:measured_I=${p1.input_i}:measured_TP=${p1.input_tp}` +
        `:measured_LRA=${p1.input_lra}:measured_thresh=${p1.input_thresh}` +
        `:offset=${p1.target_offset}:linear=true:print_format=summary`;
      m1 = await tryCandidate('2pass-linear', f2Pass);
    }

    // 2. Fallback: single-pass dynamic loudnorm if 2-pass linear exceeded true-peak or missed tight gate
    if (!best || !passesTight(best)) {
      const tpFallback = (m1 && m1.truePeak !== null && m1.truePeak > TIGHT_PEAK_MAX) ? -1.8 : TARGET_TP;
      const fSingle = `loudnorm=I=${TARGET_I}:TP=${tpFallback}:LRA=${TARGET_LRA}`;
      await tryCandidate(`1pass-loudnorm(TP=${tpFallback})`, fSingle);
    }

    // 3. Precision refinement for short clips (<1.8s) or MP3 inter-sample true-peak outliers:
    //    Closed-loop linear gain + 96kHz oversampled lookahead limiter from ORIGINAL source.
    if (!best || !passesTight(best)) {
      const baseLufs = before.lufs ?? TARGET_I;
      let gainDb = Math.max(-18, Math.min(18, TARGET_I - baseLufs));
      let limDb = -1.8;

      for (let iter = 1; iter <= 3; iter++) {
        const limitLin = Math.max(0.0625, Math.min(0.95, dbToLinear(limDb))).toFixed(4);
        const fRefine =
          `aresample=96000,` +
          `volume=${gainDb.toFixed(2)}dB,` +
          `alimiter=level_in=1:level_out=1:limit=${limitLin}:attack=3:release=50:level=false:asc=true,` +
          `aresample=${SAMPLE_RATE}`;
        const mRef = await tryCandidate(`refine-iter${iter}(g=${gainDb.toFixed(1)}dB,lim=${limDb.toFixed(1)}dB)`, fRefine);
        if (passesTight(mRef)) break;

        // Adjust gain & limiter headroom for next iteration (still rendered from original input)
        if (mRef.lufs !== null) {
          const delta = TARGET_I - mRef.lufs;
          gainDb = Math.max(-18, Math.min(18, gainDb + delta * 0.9));
        }
        if (mRef.truePeak !== null && mRef.truePeak > TIGHT_PEAK_MAX) {
          const overshoot = mRef.truePeak - TARGET_TP;
          limDb = Math.max(-4.5, limDb - Math.max(0.4, overshoot));
        }
      }
    }

    if (!best || !passesStrict(best)) {
      throw new Error(
        `Could not satisfy strict gate for ${name}: best=${JSON.stringify(best)} (${bestMethod})`
      );
    }

    // Atomic replacement of target MP3
    fs.renameSync(bestPath, fullPath);
    activeTmpFiles.delete(bestPath);

    return {
      file: name,
      skipped: false,
      method: bestMethod,
      before,
      after: best,
      ok: passesStrict(best),
    };
  } finally {
    for (const p of [tmpPath, bestPath]) {
      if (activeTmpFiles.has(p)) {
        try {
          if (fs.existsSync(p)) fs.unlinkSync(p);
        } catch (_) {}
        activeTmpFiles.delete(p);
      }
    }
  }
}

async function mapLimit(items, limit, fn) {
  const results = new Array(items.length);
  let next = 0;
  let done = 0;
  async function worker() {
    while (next < items.length) {
      const idx = next++;
      results[idx] = await fn(items[idx], idx);
      done++;
      if (!VERBOSE && (done % 40 === 0 || done === items.length)) {
        process.stdout.write(`  Progress: ${done}/${items.length}\n`);
      }
    }
  }
  await Promise.all(Array.from({ length: Math.min(limit, items.length) }, worker));
  return results;
}

async function main() {
  const files = fs.readdirSync(VOICE_DIR)
    .filter(f => f.endsWith('.mp3') && !f.startsWith('.'))
    .sort()
    .map(f => path.join(VOICE_DIR, f));

  console.log(`=== OCHE LIGHT Audio Normalizer (${files.length} MP3 clips) ===`);
  console.log(`Target: ${TARGET_I} LUFS | ${TARGET_TP} dBTP | LRA ${TARGET_LRA} LU | ${SAMPLE_RATE}Hz mono ${BITRATE}${DRY_RUN ? ' [DRY RUN]' : ''}${ONLY_FAILING ? ' [ONLY FAILING]' : ''}`);

  const t0 = Date.now();
  const rows = await mapLimit(files, CONCURRENCY, async (file, idx) => {
    const res = await normalizeOne(file, idx);
    if (VERBOSE) {
      console.log(
        `  ${res.file}: ${res.before.lufs}→${res.after.lufs} LUFS, ` +
        `TP ${res.before.truePeak}→${res.after.truePeak} dBTP [${res.method}]`
      );
    }
    return res;
  });

  const elapsed = ((Date.now() - t0) / 1000).toFixed(1);
  const methodCounts = {};
  for (const r of rows) {
    const key = r.method.split('(')[0];
    methodCounts[key] = (methodCounts[key] || 0) + 1;
  }

  const afterLufs = rows.map(r => r.after.lufs).filter(v => v !== null);
  const afterPeaks = rows.map(r => r.after.truePeak).filter(v => v !== null);
  const mean = arr => arr.length ? arr.reduce((a, b) => a + b, 0) / arr.length : 0;
  const passCount = rows.filter(r => r.ok).length;

  console.log(`Done in ${elapsed}s | ${passCount}/${rows.length} PASS`);
  console.log(
    `After: mean ${mean(afterLufs).toFixed(2)} LUFS ` +
    `[${Math.min(...afterLufs).toFixed(1)}..${Math.max(...afterLufs).toFixed(1)}] | ` +
    `max peak ${Math.max(...afterPeaks).toFixed(2)} dBTP`
  );
  console.log(`Methods used: ${Object.entries(methodCounts).map(([k, v]) => `${k}=${v}`).join(', ')}`);

  if (passCount < rows.length) {
    process.exit(1);
  }
}

main().catch(err => {
  cleanupTmpFiles();
  console.error(err);
  process.exit(1);
});

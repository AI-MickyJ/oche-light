#!/usr/bin/env node
/* ============================================================================
   OCHE LIGHT — Layer 3 Curriculum Arithmetic, Puzzle & Voice-Script Auditor
   Verifies every inline equation (A op B = C), every Fill-the-Slate puzzle,
   every Coaster Flash deck, every Golden 44 / Below-60 / Ton-Plus / Bogey /
   Marking / Miss-Rule item, taxonomy counts, and manifest.json voice scripts.
   Run standalone: `node sim/curriculum-audit.mjs`
   ============================================================================ */

import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');

const LEAK_RE = /\b(undefined|NaN|null|\[object Object\]|S-\d+)\b/;

// Tracked Wave 2 spoken clips already queued for Audition-Board re-recording
// (any OTHER voice clip with bad arithmetic will fail immediately!)
const WAVE_2_VOICE_QUEUE = new Set([
  'trap_163',
  'kev_demo_bogey_2',
]);

// Parse and verify every explicit numeric equation `A op B = C` in a prose string
export function findBrokenEquations(text, ctx = '<text>') {
  const issues = [];
  if (typeof text !== 'string' || !text.includes('=')) return issues;

  // 1. Check chained equations `A × B = C + D = E`
  const chainRe = /(?<![A-Za-z0-9.\-−+×*])(\d{1,3})\s*([+\-−×*])\s*(\d{1,3})\s*=\s*(\d{1,3})\s*([+\-−])\s*(\d{1,3})\s*=\s*(\d{1,3})(?![A-Za-z0-9.])/g;
  const coveredSpans = [];
  for (const m of text.matchAll(chainRe)) {
    const a = Number(m[1]), op1 = m[2], b = Number(m[3]);
    const c = Number(m[4]), op2 = m[5], d = Number(m[6]), rhs = Number(m[7]);
    const lhsVal = op1 === '+' ? a + b : (op1 === '-' || op1 === '−') ? a - b : a * b;
    const midVal = op2 === '+' ? c + d : c - d;
    coveredSpans.push([m.index, m.index + m[0].length]);
    if (lhsVal !== midVal || midVal !== rhs) {
      issues.push(`Broken chained equation in ${ctx}: "${m[0]}" (${lhsVal} vs ${midVal} vs ${rhs})`);
    }
  }

  // 2. Check 3-term sums: `A + B + C = D` (when not immediately preceded/followed by bed letter like `T20`)
  const threeAddRe = /(?<![A-Za-z0-9.\-−+])(\d{1,3})\s*\+\s*(\d{1,3})\s*\+\s*(\d{1,3})\s*=\s*(\d{1,3})(?![A-Za-z0-9.])/g;
  for (const m of text.matchAll(threeAddRe)) {
    if (coveredSpans.some(([s, e]) => m.index >= s && m.index < e)) continue;
    const a = Number(m[1]), b = Number(m[2]), c = Number(m[3]), rhs = Number(m[4]);
    coveredSpans.push([m.index, m.index + m[0].length]);
    if (a + b + c !== rhs) {
      issues.push(`Broken equation in ${ctx}: "${m[0]}" (expected ${a + b + c})`);
    }
  }

  // 3. Check 2-term arithmetic equations: `A (+|-|−|×|*) B = C`
  const twoOpRe = /(?<![A-Za-z0-9.\-−+×*])(\d{1,3})\s*([+\-−×*])\s*(\d{1,3})\s*=\s*(-?\d{1,3})(?![A-Za-z0-9.])/g;
  for (const m of text.matchAll(twoOpRe)) {
    const start = m.index;
    const end = start + m[0].length;
    if (coveredSpans.some(([s, e]) => start >= s && start < e)) continue;
    // Skip if preceded by another arithmetic operator (e.g. `60 - 20 + 10 = 50` or `T20 (60) + stray 5 + 1 = 66`)
    const before = text.slice(Math.max(0, start - 18), start);
    if (/[+\-−×*\/]\s*(?:[A-Za-z]+\s+)?$/.test(before)) continue;
    // Skip if RHS continues into a chained expression (`= 30 + 12`)
    const after = text.slice(end, end + 8);
    if (/^\s*[+\-−×*]/.test(after)) continue;
    const a = Number(m[1]), op = m[2], b = Number(m[3]), rhs = Number(m[4]);
    let expected;
    if (op === '+') expected = a + b;
    else if (op === '-' || op === '−') expected = a - b;
    else expected = a * b;
    if (expected !== rhs) {
      issues.push(`Broken equation in ${ctx}: "${m[0]}" (expected ${expected})`);
    }
  }

  return issues;
}

// Recursively collect all player-facing string fields inside an object/array
function collectStrings(obj, prefix, out = []) {
  if (typeof obj === 'string') {
    out.push([prefix, obj]);
  } else if (Array.isArray(obj)) {
    obj.forEach((el, idx) => collectStrings(el, `${prefix}[${idx}]`, out));
  } else if (obj && typeof obj === 'object') {
    for (const [k, v] of Object.entries(obj)) {
      if (k === 'id' || k === 'clipId' || k === 'demoId' || k === 'icon' || k === 'file' || k === 'portrait') continue;
      collectStrings(v, `${prefix}.${k}`, out);
    }
  }
  return out;
}

// Parse a 1-to-3 bed finish string like "T16 D16", "S17 → D12", "25 D18", "T20 T20 BULL"
function parseRouteStringBeds(str, parseBedCode) {
  const cleaned = String(str || '').replace(/[→+·,]/g, ' ').trim();
  const parts = cleaned.split(/\s+/).filter(Boolean);
  if (parts.length < 1 || parts.length > 3) return null;
  const beds = [];
  for (const p of parts) {
    if (!/^(BULL|25|[SDT](?:[1-9]|1[0-9]|20))$/.test(p)) return null;
    beds.push(parseBedCode(p));
  }
  return beds;
}

export async function runCurriculumAudit({ silent = false, extraStrings = null } = {}) {
  const t0 = performance.now();
  const engine = await import(pathToFileURL(path.join(ROOT, 'src', 'engine.mjs')).href);
  const config = await import(pathToFileURL(path.join(ROOT, 'src', 'game', 'config.mjs')).href);
  const manifest = JSON.parse(fs.readFileSync(path.join(ROOT, 'assets', 'trev_voice', 'manifest.json'), 'utf8'));

  const errors = [];
  let stringsScanned = 0;
  let equationsChecked = 0;

  const scanStrings = (entries) => {
    for (const [ctx, str] of entries) {
      stringsScanned++;
      if (LEAK_RE.test(str)) {
        errors.push(`Text leak in ${ctx}: "${str}"`);
      }
      if (str.includes('=')) {
        equationsChecked++;
        errors.push(...findBrokenEquations(str, ctx));
      }
    }
  };

  // 1. Scan all structured curriculum objects in engine.mjs & config.mjs
  const stringSources = [
    ['GOLDEN_44', engine.GOLDEN_44],
    ['GOLDEN_44_STAMPS', engine.GOLDEN_44_STAMPS],
    ['GOLDEN_44_VISUAL_LINKS', engine.GOLDEN_44_VISUAL_LINKS],
    ['BELOW_60_ITEMS', engine.BELOW_60_ITEMS],
    ['SODS_LAW_ITEMS', engine.SODS_LAW_ITEMS],
    ['TON_PLUS_ITEMS', engine.TON_PLUS_ITEMS],
    ['BOARD_AUDIT_101_109', engine.BOARD_AUDIT_101_109],
    ['BOGEY_ITEMS', engine.BOGEY_ITEMS],
    ['MARKING_ITEMS', engine.MARKING_ITEMS],
    ['BOARD_BASICS_ITEMS', engine.BOARD_BASICS_ITEMS],
    ['MISS_RULE_ITEMS', engine.MISS_RULE_ITEMS],
    ['STAGE_STAMPS', engine.STAGE_STAMPS],
    ['KEV_BOARD_DEMOS', engine.KEV_BOARD_DEMOS],
    ['TREV_THEATER_LESSONS', engine.TREV_THEATER_LESSONS],
    ['TREV_TUTORIAL_STEPS', engine.TREV_TUTORIAL_STEPS],
    ['TREV_3BEAT_CLINIC_STEPS', engine.TREV_3BEAT_CLINIC_STEPS],
    ['STAGES', config.STAGES],
    ['STAGE_BRIEFS', config.STAGE_BRIEFS],
    ['STAGE_BRIEFING_CARDS', config.STAGE_BRIEFING_CARDS],
    ['CAREER_CHALKER_SHIFTS', config.CAREER_CHALKER_SHIFTS],
    ['EXTRA_CHALLENGES', config.EXTRA_CHALLENGES],
  ];
  for (const [name, obj] of stringSources) {
    scanStrings(collectStrings(obj, name));
  }

  // Scan manifest.json spoken voice scripts (flag any broken arithmetic outside tracked Wave 2 queue!)
  for (const [cid, entry] of Object.entries(manifest.clips || {})) {
    if (WAVE_2_VOICE_QUEUE.has(cid)) continue;
    if (entry && typeof entry.text === 'string') {
      scanStrings([[`manifest.clips.${cid}`, entry.text]]);
    }
  }
  if (extraStrings) scanStrings(extraStrings);

  // 2. Taxonomy, Claimed-Count & Item-Level Arithmetic Audits
  assert.equal(engine.GOLDEN_44.length, 44, 'GOLDEN_44 must have exactly 44 entries');
  assert.equal(engine.BOGEY_NUMBERS.size, 7, 'BOGEY_NUMBERS must have exactly 7 entries');
  assert.equal(engine.BOARD_AUDIT_101_109.length, 9, 'BOARD_AUDIT_101_109 must cover all 9 scores 101..109');
  for (let sc = 101; sc <= 109; sc++) {
    assert(engine.BOARD_AUDIT_101_109.some(x => x.score === sc), `BOARD_AUDIT_101_109 missing score ${sc}`);
  }
  assert(engine.TON_PLUS_ITEMS.some(x => x.score === 108), 'TON_PLUS_ITEMS must include 108');

  // GOLDEN_44_FAMILIES exact partition check
  const famScores = engine.GOLDEN_44_FAMILIES.flatMap(f => f.scores);
  const g44Scores = engine.GOLDEN_44.map(g => g.score);
  assert.equal(famScores.length, 44, `GOLDEN_44_FAMILIES union must have 44 items (got ${famScores.length})`);
  assert.deepEqual([...new Set(famScores)].sort((a, b) => a - b), [...g44Scores].sort((a, b) => a - b), 'GOLDEN_44_FAMILIES must partition GOLDEN_44 exactly');

  // Stamp 1 easy-out count parity (must be 17 easy outs / 27 remaining, never stale 15/29!)
  const s1Count = engine.GOLDEN_44_STAMPS[0].scores.length;
  assert.equal(s1Count, 17, `GOLDEN_44_STAMPS[0] must cover 17 easy outs (got ${s1Count})`);
  const s1Text = JSON.stringify([engine.GOLDEN_44_STAMPS[0], config.STAGE_BRIEFING_CARDS?.LEVEL_6]);
  if (/\b15 easy\b|\bto 29\b/i.test(s1Text)) {
    errors.push('Stale Stamp 1 easy-out count ("15 easy" / "to 29") found — actual Stamp 1 count is 17 (44 -> 27)');
  }

  // Every GOLDEN_44 item: exact route sum, ends on Double/Bull, and exact single-miss remainder!
  for (const g of engine.GOLDEN_44) {
    const sum = g.route.reduce((acc, c) => acc + engine.bedValue(c), 0);
    if (sum !== g.score) errors.push(`GOLDEN_44 ${g.score}: route ${g.route.join(' ')} sums to ${sum}`);
    const last = engine.parseBedCode(g.route[g.route.length - 1]);
    if (!(last.ring === 'D' || last.ring === 'BULL')) errors.push(`GOLDEN_44 ${g.score}: route does not finish on Double/Bull (${last.code})`);
    if (typeof g.miss === 'number' && g.route[0][0] === 'T') {
      const singleVal = engine.bedValue('S' + g.route[0].slice(1));
      if (g.score - singleVal !== g.miss) {
        errors.push(`GOLDEN_44 ${g.score}: miss=${g.miss} !== ${g.score} - ${singleVal} (${g.score - singleVal})`);
      }
    }
  }

  // Every BELOW_60_ITEMS entry: every setup bed leaves a valid even double (and matches targetD if specific)
  for (const b of engine.BELOW_60_ITEMS) {
    for (const sBed of b.setup) {
      const left = b.score - engine.bedValue(sBed);
      if (!(left >= 2 && left <= 40 && left % 2 === 0)) {
        errors.push(`BELOW_60_ITEMS ${b.id} (${b.score}): setup ${sBed} leaves invalid double ${left}`);
      }
      if (b.targetD && b.targetD !== 'ANY' && `D${left / 2}` !== b.targetD) {
        errors.push(`BELOW_60_ITEMS ${b.id} (${b.score}): setup ${sBed} leaves D${left / 2} != targetD ${b.targetD}`);
      }
    }
  }

  // Every BOGEY_ITEMS entry: rem is a genuine bogey-watch score and cover leaves exact targetLeave (non-bogey)
  for (const bg of engine.BOGEY_ITEMS) {
    if (!engine.isBogeyWatchScore(bg.rem)) {
      errors.push(`BOGEY_ITEMS ${bg.id}: rem=${bg.rem} is NOT a real bogey-watch score`);
    }
    const left = bg.rem - engine.bedValue(bg.cover);
    if (left !== bg.targetLeave || engine.BOGEY_NUMBERS.has(left)) {
      errors.push(`BOGEY_ITEMS ${bg.id}: ${bg.rem} - ${bg.cover} = ${left} (expected non-bogey ${bg.targetLeave})`);
    }
  }

  // Every MARKING_ITEMS entry: total equals exact sum of darts
  for (const mk of engine.MARKING_ITEMS) {
    const sum = mk.darts.reduce((acc, c) => acc + engine.bedValue(c), 0);
    if (sum !== mk.total) {
      errors.push(`MARKING_ITEMS ${mk.id}: darts ${mk.darts.join('+')} sum to ${sum} != total ${mk.total}`);
    }
  }

  // Every MISS_RULE_ITEMS entry: exact subtraction check
  for (const mr of engine.MISS_RULE_ITEMS) {
    if (typeof mr.score === 'number' && typeof mr.expected === 'number' && mr.single) {
      const sv = engine.bedValue(mr.single);
      if (mr.score - sv !== mr.expected) {
        errors.push(`MISS_RULE_ITEMS ${mr.id}: ${mr.score} - ${mr.single}(${sv}) != expected ${mr.expected}`);
      }
    }
  }

  // 3. Exhaustive Fill-the-Slate Puzzle Verifier (all Level 2, 5, 6, 7, 8 Slates!)
  let slateCount = 0;
  const g44StampIds = engine.GOLDEN_44_STAMPS.map(s => s.id);
  const extStampIds = [
    'l2_trebles',
    ...engine.LEVEL_5_STAMPS.map(s => s.id),
    ...engine.LEVEL_7_STAMPS.map(s => s.id),
    ...engine.LEVEL_8_STAMPS.map(s => s.id),
  ];
  const allPuzzles = [
    ...g44StampIds.map(id => [id, engine.buildFillSlatePuzzle(id)]),
    ...extStampIds.map(id => [id, engine.buildExtendedFillSlatePuzzle(id)]),
  ];
  for (const [sid, p] of allPuzzles) {
    if (!p) { errors.push(`Missing Fill-the-Slate puzzle for stamp "${sid}"`); continue; }
    slateCount++;
    scanStrings(collectStrings(p, `Slate.${sid}`));
    const blankScores = new Set();
    for (const bl of (p.blanks || [])) {
      if (blankScores.has(bl.score)) errors.push(`Slate.${sid}: duplicate blank score "${bl.score}"`);
      blankScores.add(bl.score);
      if (!Array.isArray(bl.choices) || !bl.choices.includes(bl.answer)) {
        errors.push(`Slate.${sid} (${bl.score}): choices does not include answer "${bl.answer}"`);
      }
      // Level 2 Treble Slate: answer must equal exact bedValue(T_n)
      if (sid === 'l2_trebles' && typeof bl.score === 'string' && bl.score.startsWith('T')) {
        if (String(engine.bedValue(bl.score)) !== String(bl.answer)) {
          errors.push(`Slate.l2_trebles (${bl.score}): answer "${bl.answer}" != ${engine.bedValue(bl.score)}`);
        }
      }
      // Checkout Slates (numeric score <= 110 where answer is a full 2-dart route like "S17 D12" or "T16 D16")
      if (typeof bl.score === 'number' && bl.score <= 110) {
        const beds = parseRouteStringBeds(bl.answer, engine.parseBedCode);
        if (beds && beds.length >= 2) {
          const sum = beds.reduce((acc, b) => acc + b.value, 0);
          const last = beds[beds.length - 1];
          if (sum !== bl.score || !(last.ring === 'D' || last.ring === 'BULL')) {
            errors.push(`Slate.${sid} (${bl.score}): answer "${bl.answer}" does not legally check out ${bl.score} (sum=${sum}, last=${last.code})`);
          }
          // Below-60 Slate should never teach splitting a live even double <= 40!
          if (sid.startsWith('l5_') && bl.score <= 40 && bl.score % 2 === 0 && beds.length > 1) {
            errors.push(`Slate.${sid} (${bl.score}): teaches splitting live double ${bl.score} ("${bl.answer}")`);
          }
        }
      }
    }
  }

  // 4. Exhaustive Coaster Flash Deck Verifier (all Level 5, 6, 7, 8 Flash Decks!)
  let flashCount = 0;
  const seeded = engine.createSeededRng(12345);
  const allDecks = [
    ...['s3_70s', 's4_80s', 's5_outlaws'].map(id => [id, engine.buildCoasterFlashDeck(id, seeded)]),
    ...['l5_s2_50', 'l7_s4_two19', 'l8_s3_bogey'].map(id => [id, engine.buildExtendedCoasterFlashDeck(id, seeded)]),
  ];
  for (const [sid, deck] of allDecks) {
    if (!deck) { errors.push(`Missing Coaster Flash deck for "${sid}"`); continue; }
    flashCount++;
    scanStrings(collectStrings(deck, `Flash.${sid}`));
    const bucketIds = new Set((deck.buckets || []).map(b => b.id));
    const seen = new Set();
    for (const card of (deck.cards || [])) {
      if (!bucketIds.has(card.bucket)) {
        errors.push(`Flash.${sid} (${card.score}): invalid bucket "${card.bucket}"`);
      }
      if (seen.has(card.score)) {
        errors.push(`Flash.${sid}: duplicate card score ${card.score}`);
      }
      seen.add(card.score);
      if (sid === 'l8_s3_bogey') {
        const isBog = engine.BOGEY_NUMBERS.has(card.score);
        if (isBog && card.bucket !== 'bogey') errors.push(`Flash.l8_s3_bogey (${card.score}): bogey tagged as "${card.bucket}"`);
        if (!isBog && (!engine.isPossible3DartCheckout(card.score) || card.bucket !== 'finish')) {
          errors.push(`Flash.l8_s3_bogey (${card.score}): finish card mismatch`);
        }
        if (!isBog) {
          const beds = parseRouteStringBeds(card.route, engine.parseBedCode);
          if (!beds || beds.reduce((s, b) => s + b.value, 0) !== card.score) {
            errors.push(`Flash.l8_s3_bogey (${card.score}): route "${card.route}" does not sum to ${card.score}`);
          }
        }
      }
      if (sid === 'l7_s4_two19') {
        const openerCode = card.bucket.toUpperCase(); // T20 | T19 | T18
        const remAfter = card.score - engine.bedValue(openerCode);
        const missRem = card.score - engine.bedValue('S' + openerCode.slice(1));
        if (!engine.isCheckoutable2Dart(remAfter)) {
          errors.push(`Flash.l7_s4_two19 (${card.score}): opener ${openerCode} leaves ${remAfter} (not 2-dart out!)`);
        }
        if (card.score <= 130 && !engine.isCheckoutable2Dart(missRem)) {
          errors.push(`Flash.l7_s4_two19 (${card.score}): opener ${openerCode} single-miss leaves ${missRem} (not 2-dart out!)`);
        }
        // Must agree with TON_PLUS_BY_SCORE primary opener if listed!
        const tp = engine.TON_PLUS_BY_SCORE[card.score];
        if (tp && !tp.open.includes(openerCode)) {
          errors.push(`Flash.l7_s4_two19 (${card.score}): bucket ${openerCode} contradicts TON_PLUS_ITEMS (${tp.open.join('/')})`);
        }
      }
      if (sid === 'l5_s2_50') {
        if (card.bucket === 'no25' && ![41, 45, 49].includes(card.score)) {
          errors.push(`Flash.l5_s2_50 (${card.score}): unexpected no25 score`);
        }
        if (card.bucket === 'high' && !(card.score >= 50 && card.score <= 60 && card.score % 2 === 0)) {
          errors.push(`Flash.l5_s2_50 (${card.score}): unexpected aim-high score`);
        }
      }
    }
  }

  const ms = Math.round(performance.now() - t0);
  if (errors.length > 0) {
    const err = new Error(`Curriculum audit found ${errors.length} issue(s):\n  - ${errors.join('\n  - ')}`);
    err.issues = errors;
    throw err;
  }
  if (!silent) {
    console.log(`PASS [Layer 3 Curriculum Audit]: ${stringsScanned} strings (${equationsChecked} equations), ${slateCount} Slates, ${flashCount} Coaster Flash decks, taxonomy & voice scripts verified in ${ms}ms`);
  }
  return { stringsScanned, equationsChecked, slateCount, flashCount, ms };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  runCurriculumAudit().catch(err => {
    console.error('CURRICULUM AUDIT FAILED:', err.message || err);
    process.exit(1);
  });
}

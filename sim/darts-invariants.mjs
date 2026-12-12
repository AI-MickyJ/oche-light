#!/usr/bin/env node
/* ============================================================================
   OCHE LIGHT — Layer 1 & Layer 4 Exhaustive Darts-Math Oracle & Reducer Suite
   Zero-dependency universal invariant checker covering the ENTIRE finite darts
   state space (scores 2..301 x 1..3 darts x all 63 beds), Bot AI replay,
   Real Oche pure reducers, 301 DI visit summaries, Extra Challenges & Free Roam.
   Run standalone: `node sim/darts-invariants.mjs`
   ============================================================================ */

import assert from 'node:assert/strict';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');

const CANONICAL_BEDS = (() => {
  const list = ['MISS', '25', 'BULL'];
  for (let s = 1; s <= 20; s++) {
    list.push(`S${s}`, `D${s}`, `T${s}`);
  }
  return list;
})();

const CANONICAL_BED_SET = new Set(CANONICAL_BEDS);
const LEAK_RE = /\b(undefined|NaN|null|\[object Object\]|S-\d+)\b/;

function assertNoLeak(str, ctx) {
  if (str == null) return;
  assert(!LEAK_RE.test(String(str)), `Forbidden text leak in ${ctx}: "${str}"`);
}

// Independent brute-force ground-truth darts mathematics (zero shared code with src/engine.mjs!)
function computeGroundTruthDartsMath() {
  const singleDartVals = new Set([0, 25, 50]);
  const finishingDartVals = new Set([50]);
  for (let s = 1; s <= 20; s++) {
    singleDartVals.add(s);
    singleDartVals.add(s * 2);
    singleDartVals.add(s * 3);
    finishingDartVals.add(s * 2);
  }
  const vals = [...singleDartVals];
  const fins = [...finishingDartVals];

  const possible3DartTotals = new Set();
  const checkout2Dart = new Set();
  const checkout3Dart = new Set();

  for (const f of fins) {
    checkout2Dart.add(f);
    checkout3Dart.add(f);
  }
  for (const a of vals) {
    for (const f of fins) {
      checkout2Dart.add(a + f);
      checkout3Dart.add(a + f);
    }
    for (const b of vals) {
      for (const f of fins) {
        checkout3Dart.add(a + b + f);
      }
      for (const c of vals) {
        possible3DartTotals.add(a + b + c);
      }
    }
  }

  const impossible3DartTotals = new Set();
  for (let t = 0; t <= 180; t++) {
    if (!possible3DartTotals.has(t)) impossible3DartTotals.add(t);
  }
  const bogeys3Dart = new Set();
  for (let s = 2; s <= 170; s++) {
    if (!checkout3Dart.has(s)) bogeys3Dart.add(s);
  }
  const bogeys2Dart = new Set();
  for (let s = 2; s <= 110; s++) {
    if (!checkout2Dart.has(s)) bogeys2Dart.add(s);
  }
  return { impossible3DartTotals, bogeys3Dart, bogeys2Dart, checkout2Dart, checkout3Dart };
}

export async function runDartsInvariants({ silent = false } = {}) {
  const t0 = performance.now();
  const engine = await import(pathToFileURL(path.join(ROOT, 'src', 'engine.mjs')).href);
  const bots = await import(pathToFileURL(path.join(ROOT, 'src', 'bots.mjs')).href);
  const realOche = await import(pathToFileURL(path.join(ROOT, 'src', 'ui', 'real-oche.mjs')).href);
  const { MasteryEngine } = await import(pathToFileURL(path.join(ROOT, 'src', 'game', 'mastery.mjs')).href);

  const gt = computeGroundTruthDartsMath();

  // 1. Independent Brute-Force Set Verification (Bogeys, 2-Dart Bogeys, Impossible 3-Dart Totals, Bust Threshold)
  assert.deepEqual([...engine.IMPOSSIBLE_3D_VISITS].sort((a, b) => a - b), [...gt.impossible3DartTotals].sort((a, b) => a - b), 'IMPOSSIBLE_3D_VISITS must match exact mathematical 3-dart sum gaps');
  assert.deepEqual([...engine.BOGEY_NUMBERS].sort((a, b) => a - b), [...gt.bogeys3Dart].sort((a, b) => a - b), 'BOGEY_NUMBERS must match exact 3-dart Double-Out impossibles in 2..170');
  assert.deepEqual([...engine.TWO_DART_BOGEYS].sort((a, b) => a - b), [...gt.bogeys2Dart].sort((a, b) => a - b), 'TWO_DART_BOGEYS must match exact 2-dart Double-Out impossibles in 2..110');
  for (let s = 0; s <= 200; s++) {
    assert.equal(engine.isPossible3DartVisit(s), s <= 180 && !gt.impossible3DartTotals.has(s), `isPossible3DartVisit(${s}) mismatch`);
  }
  for (let s = 1; s <= 501; s++) {
    assert.equal(engine.isPossible3DartCheckout(s), s >= 2 && s <= 170 && gt.checkout3Dart.has(s), `isPossible3DartCheckout(${s}) mismatch`);
    assert.equal(engine.canVisitBust(s), s <= 181, `canVisitBust(${s}) must be true iff score <= 181`);
  }

  // 2. Canonical Bed Parsing & 2D Geometry Round-Trip (All 63 Beds)
  const parsedBeds = CANONICAL_BEDS.map(code => {
    const b = engine.parseBedCode(code);
    assert(b && b.code === code, `parseBedCode(${code}) failed`);
    assert.equal(b.value, engine.bedValue(code), `bedValue(${code}) mismatch`);
    if (code !== 'MISS') {
      const xy = engine.bedToXY(code, { jitter: 0 });
      const back = engine.xyToBed(xy.x, xy.y);
      assert.equal(back.code, code, `bedToXY -> xyToBed round-trip failed for ${code} (got ${back.code})`);
    }
    return b;
  });

  // 3. Exhaustive Setup, Bogey-Watch & Real Oche Advice Sweep (1,692 combinations)
  for (const fav of engine.FAV_DOUBLES) {
    for (let sc = 3; sc <= 59; sc++) {
      if ((sc <= 40 && sc % 2 === 0) || sc === 50) continue;
      const p = engine.preferredDoubleSetup(sc, fav);
      assert(CANONICAL_BED_SET.has(p.single) && p.single.startsWith('S'), `preferredDoubleSetup(${sc}, ${fav}) emitted invalid single "${p.single}"`);
      const left = sc - engine.bedValue(p.single);
      assert(left >= 2 && left <= 40 && left % 2 === 0, `preferredDoubleSetup(${sc}, ${fav}) leaves non-double ${left}`);
      assert.equal(p.targetD, `D${left / 2}`, `preferredDoubleSetup(${sc}, ${fav}) double label mismatch`);
    }
  }
  for (let s = 62; s <= 70; s++) {
    const rec = engine.getOneDartSetup62to70(s);
    assert(CANONICAL_BED_SET.has(rec.bed), `getOneDartSetup62to70(${s}) invalid bed "${rec.bed}"`);
    const left = s - engine.bedValue(rec.bed);
    assert(left >= 8 && left <= 40 && left % 2 === 0 && rec.leave === left, `getOneDartSetup62to70(${s}) must leave clean even double, got ${left}`);
    assertNoLeak(rec.leaveLabel, `getOneDartSetup62to70(${s}).leaveLabel`);
    assertNoLeak(rec.why, `getOneDartSetup62to70(${s}).why`);
  }
  const expectedWatch = new Set([179, 182, 183, 185, 186, 188, 189]);
  for (let s = 171; s <= 200; s++) {
    assert.equal(engine.isBogeyWatchScore(s), expectedWatch.has(s), `isBogeyWatchScore(${s}) mismatch`);
    if (expectedWatch.has(s)) {
      const cov = engine.getBogeyCoverInfo(s);
      assert(CANONICAL_BED_SET.has(cov.single) && cov.single.startsWith('S'), `getBogeyCoverInfo(${s}) invalid single "${cov.single}"`);
      assert.equal(s - engine.bedValue(cov.single), cov.targetLeave, `getBogeyCoverInfo(${s}) math mismatch`);
      assert(!engine.BOGEY_NUMBERS.has(cov.targetLeave) && cov.targetLeave <= 170, `getBogeyCoverInfo(${s}) must leave non-bogey <= 170`);
    }
  }

  let realOcheCases = 0;
  for (const fav of engine.FAV_DOUBLES) {
    for (let dl = 1; dl <= 3; dl++) {
      for (let sc = 2; sc <= 189; sc++) {
        const adv = engine.getRealOcheAdvice(sc, dl, fav);
        realOcheCases++;
        assert(adv && adv.score === sc && adv.dartsLeft === dl && adv.favDouble === fav, `getRealOcheAdvice(${sc},${dl},${fav}) header mismatch`);
        assert(Array.isArray(adv.route) && adv.route.length >= 1, `getRealOcheAdvice(${sc},${dl},${fav}) missing route`);
        assertNoLeak(adv.badge, `RealOche(${sc},${dl},${fav}).badge`);
        assertNoLeak(adv.headline, `RealOche(${sc},${dl},${fav}).headline`);
        assertNoLeak(adv.cue, `RealOche(${sc},${dl},${fav}).cue`);
        assertNoLeak(adv.missRecovery, `RealOche(${sc},${dl},${fav}).missRecovery`);
        assertNoLeak(adv.trapWarning, `RealOche(${sc},${dl},${fav}).trapWarning`);
        for (const b of adv.route) {
          assert(CANONICAL_BED_SET.has(b) && b !== 'MISS', `getRealOcheAdvice(${sc},${dl},${fav}) invalid route bed "${b}"`);
        }
        for (const alt of (adv.alts || [])) {
          for (const b of alt) {
            assert(CANONICAL_BED_SET.has(b) && b !== 'MISS', `getRealOcheAdvice(${sc},${dl},${fav}) invalid alt bed "${b}"`);
          }
        }
        if (adv.category === 'checkout' || adv.category === 'bull') {
          assert(adv.route.length <= dl, `getRealOcheAdvice(${sc},${dl},${fav}) checkout exceeds ${dl} darts: ${adv.route.join(' ')}`);
          const sum = adv.route.reduce((acc, b) => acc + engine.bedValue(b), 0);
          assert.equal(sum, sc, `getRealOcheAdvice(${sc},${dl},${fav}) checkout sum ${sum} !== ${sc}`);
          const last = engine.parseBedCode(adv.route[adv.route.length - 1]);
          assert(last.ring === 'D' || last.ring === 'BULL', `getRealOcheAdvice(${sc},${dl},${fav}) checkout must end on Double/Bull, got ${last.code}`);
        }
        if (dl === 3 && engine.BOGEY_NUMBERS.has(sc)) {
          const sum = adv.route.reduce((acc, b) => acc + engine.bedValue(b), 0);
          assert.equal(sc - sum, 40, `Real Oche 3-dart bogey ${sc} route ${adv.route.join(' ')} must leave 40 (D20), got ${sc - sum}`);
        }
        if (dl === 2 && adv.category === 'setup') {
          assert(!/1 dart left/i.test(`${adv.headline} ${adv.cue}`), `Real Oche (${sc}, 2d) falsely says "1 dart left"`);
        }
        if (dl === 1 && !expectedWatch.has(sc)) {
          assert(!/BOGEY COVER/i.test(adv.badge), `Real Oche (${sc}, 1d) falsely claims BOGEY COVER`);
        }
      }
    }
  }

  // 4. Exhaustive resolveFinishMissStep Sweep (every double D1..D20 & BULL x every non-winning bed x dartsLeftAfter 0..1)
  let missRecoveryCases = 0;
  const finishTargets = [...Array.from({ length: 20 }, (_, i) => ({ rem: (i + 1) * 2, code: `D${i + 1}` })), { rem: 50, code: 'BULL' }];
  for (const ft of finishTargets) {
    const aimed = engine.parseBedCode(ft.code);
    for (const landed of parsedBeds) {
      for (const dla of [0, 1]) {
        const r = engine.resolveFinishMissStep(ft.rem, aimed, landed, dla);
        missRecoveryCases++;
        assert(r && typeof r.outcome === 'string', `resolveFinishMissStep(${ft.rem}, ${ft.code}, ${landed.code}, ${dla}) returned invalid object`);
        assertNoLeak(r.label, `resolveFinishMissStep(${ft.rem},${landed.code},${dla}).label`);
        if (r.outcome === 'odd_setup') {
          assert(dla >= 1 && r.remLeft >= 3 && r.remLeft <= 49, `odd_setup must leave 3..49 with >=1 dart left, got ${JSON.stringify(r)}`);
          const setup = engine.preferredDoubleSetup(r.remLeft, 'D16');
          const afterSetup = r.remLeft - engine.bedValue(setup.single);
          assert(afterSetup >= 2 && afterSetup <= 40 && afterSetup % 2 === 0, `odd_setup remLeft=${r.remLeft} has no clean setup`);
        } else if (r.outcome === 'live_halve') {
          assert(r.remLeft === 50 || (r.remLeft >= 2 && r.remLeft <= 40 && r.remLeft % 2 === 0), `live_halve must leave live double, got ${r.remLeft}`);
        }
      }
    }
  }

  // 5. Exhaustive audit501Decision Sweep (188 scores x 3 dartsLeft x 63 beds = 35,532 calls!)
  let auditCalls = 0;
  for (let rem = 2; rem <= 189; rem++) {
    for (let dl = 1; dl <= 3; dl++) {
      for (const bed of parsedBeds) {
        const res = engine.audit501Decision(rem, dl, bed, 220, 'Big Dave', 'D16');
        auditCalls++;
        if (!res) continue;
        assert(['great', 'alt', 'bad'].includes(res.grade), `audit501Decision(${rem},${dl},${bed.code}) invalid grade "${res.grade}"`);
        assert(typeof res.tag === 'string' && res.tag.length > 0, `audit501Decision(${rem},${dl},${bed.code}) missing tag`);
        assert(typeof res.msg === 'string' && res.msg.length > 0, `audit501Decision(${rem},${dl},${bed.code}) missing msg`);
        assertNoLeak(res.tag, `audit(${rem},${dl},${bed.code}).tag`);
        assertNoLeak(res.msg, `audit(${rem},${dl},${bed.code}).msg`);
        if (res.grade === 'bad') {
          assert(res.demoId && engine.KEV_BOARD_DEMOS[res.demoId], `audit501Decision(${rem},${dl},${bed.code}) bad grade missing valid KEV_BOARD_DEMOS demoId (got "${res.demoId}")`);
        }
      }

      // Live 1-dart finish blind-spot lock
      if (dl === 1 && (rem === 50 || (rem <= 40 && rem % 2 === 0))) {
        const winBed = engine.parseBedCode(rem === 50 ? 'BULL' : `D${rem / 2}`);
        const gWin = engine.audit501Decision(rem, 1, winBed, 220, 'Big Dave', 'D16');
        assert(gWin && gWin.grade === 'great', `1-dart live out ${rem} -> ${winBed.code} must grade great`);
        const bSkip = engine.audit501Decision(rem, 1, engine.parseBedCode('S1'), 220, 'Big Dave', 'D16');
        assert(bSkip && bSkip.grade === 'bad', `1-dart live out ${rem} skipping double via S1 must grade bad`);
      }

      // Exact-0 non-double bust lock on 2..40 even
      if (rem <= 20 && rem % 2 === 0) {
        const bustSingle = engine.audit501Decision(rem, dl, engine.parseBedCode(`S${rem}`), 220, 'Big Dave', 'D16');
        assert(bustSingle && bustSingle.grade === 'bad', `Exact-0 non-double bust ${rem} -> S${rem} (${dl}d) must grade bad`);
      }
    }

    // Score 60 & 50 critical locks
    if (rem === 60) {
      assert.equal(engine.audit501Decision(60, 1, engine.parseBedCode('T20'), 220).grade, 'bad', '60 -> T20 bust must grade bad');
      assert.equal(engine.audit501Decision(60, 1, engine.parseBedCode('S20'), 220).grade, 'great', '60 -> S20 must grade great');
    }
    if (rem === 50) {
      for (const bustT of ['T20', 'T19', 'T18', 'T17']) {
        assert.equal(engine.audit501Decision(50, 2, engine.parseBedCode(bustT), 220).grade, 'bad', `50 (2d) -> ${bustT} bust must grade bad`);
      }
    }
    if (rem === 41 || rem === 45 || rem === 49) {
      assert.equal(engine.audit501Decision(rem, 2, engine.parseBedCode('25'), 220).grade, 'bad', `${rem} -> 25 must grade bad (NO-25 TRAP)`);
    }
    if (rem >= 62 && rem <= 70) {
      const rec = engine.getOneDartSetup62to70(rem);
      assert.equal(engine.audit501Decision(rem, 1, engine.parseBedCode(rec.bed), 220).grade, 'great', `1-dart ${rem} primary ${rec.bed} must grade great`);
    }
    if (expectedWatch.has(rem)) {
      const cov = engine.getBogeyCoverInfo(rem);
      assert.equal(engine.audit501Decision(rem, 1, engine.parseBedCode(cov.single), 220).grade, 'great', `Bogey watch ${rem} cover ${cov.single} must grade great`);
      assert.equal(engine.audit501Decision(rem, 1, engine.parseBedCode('S20'), 220).grade, 'bad', `Bogey watch ${rem} S20 must grade bad`);
    }
    if ([180, 181, 184, 187].includes(rem)) {
      const aSafe = engine.audit501Decision(rem, 1, engine.parseBedCode('S20'), 220);
      assert(!aSafe || aSafe.grade !== 'bad', `Non-bogey-watch ${rem} -> S20 must NOT be flagged bad`);
    }
  }

  // Cross-Table Zero Self-Contradiction Check: GOLDEN_44, TON_PLUS_ITEMS & BOARD_AUDIT_101_109 vs audit501Decision
  for (const g of engine.GOLDEN_44) {
    const a2 = engine.audit501Decision(g.score, 2, engine.parseBedCode(g.route[0]), 220, 'Big Dave', 'D20');
    assert(!a2 || a2.grade !== 'bad', `SELF-CONTRADICTION: GOLDEN_44 ${g.score} teaches ${g.route[0]}, but audit501Decision(2d) graded bad: ${JSON.stringify(a2)}`);
  }
  for (const tp of engine.TON_PLUS_ITEMS) {
    const aOpen = engine.audit501Decision(tp.score, 3, engine.parseBedCode(tp.open[0]), 220, 'Big Dave', 'D20');
    assert(!aOpen || aOpen.grade !== 'bad', `SELF-CONTRADICTION: TON_PLUS ${tp.score} opens ${tp.open[0]}, but audit501Decision(3d) graded bad: ${JSON.stringify(aOpen)}`);
    for (const trapCode of Object.keys(tp.traps || {})) {
      const aTrap = engine.audit501Decision(tp.score, 3, engine.parseBedCode(trapCode), 220, 'Big Dave', 'D20');
      assert(aTrap && aTrap.grade === 'bad', `TON_PLUS ${tp.score} trap ${trapCode} was NOT flagged bad by audit501Decision(3d)`);
    }
  }
  for (const ba of engine.BOARD_AUDIT_101_109) {
    for (const w of ba.winners) {
      const aWin = engine.audit501Decision(ba.score, 3, engine.parseBedCode(w), 220, 'Big Dave', 'D20');
      assert(!aWin || aWin.grade !== 'bad', `SELF-CONTRADICTION: BOARD_AUDIT ${ba.score} winner ${w} graded bad: ${JSON.stringify(aWin)}`);
    }
    for (const trapCode of Object.keys(ba.traps || {})) {
      const aTrap = engine.audit501Decision(ba.score, 3, engine.parseBedCode(trapCode), 220, 'Big Dave', 'D20');
      assert(aTrap && aTrap.grade === 'bad', `BOARD_AUDIT ${ba.score} trap ${trapCode} was NOT flagged bad by audit501Decision(3d)`);
    }
  }

  // 6. Exhaustive Bot AI Target Sweep + Independent 3,000-Visit Scorer Replay
  const rng = engine.createSeededRng(2026077);
  for (const botId of bots.BOT_IDS) {
    const bot = bots.BOT_PROFILES[botId];
    for (let rem = 2; rem <= 301; rem++) {
      for (let dl = 1; dl <= 3; dl++) {
        const aim = bots.chooseBotAimBed(bot, { rem, dartsLeft: dl, rivalScore: 180, rng });
        assert(aim && CANONICAL_BED_SET.has(aim.code) && aim.code !== 'MISS', `Bot ${botId} (${rem}, ${dl}d) chose invalid bed ${JSON.stringify(aim)}`);
        if (rem === 60 || rem === 61) {
          assert(aim.code !== 'T20', `Bot ${botId} self-busted by aiming T20 on ${rem} (${dl}d)`);
        }
        if (botId === 'pub_shark' && dl === 1 && rem >= 62 && rem <= 70) {
          assert.equal(aim.code, engine.getOneDartSetup62to70(rem).bed, `Rita 1-dart ${rem} must use exact setup`);
        }
      }
    }
  }

  let replayedVisits = 0;
  for (const mode of [{ start: 501, di: false }, { start: 301, di: false }, { start: 301, di: true }]) {
    for (let v = 0; v < 1000; v++) {
      const bot = bots.BOT_PROFILES[bots.BOT_IDS[v % bots.BOT_IDS.length]];
      const startScore = v % 3 === 0 ? mode.start : (2 + (v * 37) % (mode.start - 1));
      const isInBefore = !mode.di || (v % 2 === 0);
      const visit = bots.simulateBotMatchVisit(bot, {
        startScore,
        rivalScore: 180,
        doubleIn: mode.di,
        isIn: isInBefore,
        botFlow: 50,
        rng,
      });
      // Independently recompute every dart in the visit!
      let rem = startScore;
      let isIn = isInBefore;
      let scored = 0;
      let busted = false;
      let won = false;
      for (const th of visit.throws) {
        const b = th.landed;
        assert(CANONICAL_BED_SET.has(b.code), `Bot throw emitted non-canonical bed "${b.code}"`);
        if (mode.di && !isIn) {
          if (b.ring === 'D' || b.ring === 'BULL') {
            isIn = true;
          } else {
            continue;
          }
        }
        const next = rem - b.value;
        if (next === 0 && (b.ring === 'D' || b.ring === 'BULL')) {
          scored += b.value;
          rem = 0;
          won = true;
          break;
        } else if (next < 0 || next === 1 || (next === 0 && b.ring !== 'D' && b.ring !== 'BULL')) {
          busted = true;
          scored = 0;
          rem = startScore;
          break;
        } else {
          rem = next;
          scored += b.value;
        }
      }
      assert.equal(visit.busted, busted, `Replay bust mismatch (start=${startScore}, di=${mode.di})`);
      assert.equal(visit.won, won, `Replay win mismatch (start=${startScore}, di=${mode.di})`);
      assert.equal(visit.endScore, rem, `Replay endScore mismatch (start=${startScore}, got ${visit.endScore} vs ${rem})`);
      assert.equal(visit.visitTotal, scored, `Replay visitTotal mismatch (start=${startScore}, got ${visit.visitTotal} vs ${scored})`);
      assert.equal(visit.isInAfter, isIn, `Replay isInAfter mismatch (start=${startScore}, di=${mode.di})`);
      replayedVisits++;
    }
  }

  // 7. Layer 4 — Pure State Reducers & Cross-Mode Parity Suite
  // 7a. Real Oche Companion Visit Total & Single-Dart Reducers
  for (const badTot of [163, 166, 169, 172, 173, 175, 176, 178, 179, -1, 181, 999]) {
    const st = realOche.createRealOcheState(501);
    const r = realOche.stepRealOcheVisit(st, badTot);
    assert(!r.accepted && st.score === 501 && st.dartsThrown === 0, `Real Oche must reject impossible visit ${badTot}`);
  }
  for (let okTot = 0; okTot <= 180; okTot++) {
    if (gt.impossible3DartTotals.has(okTot)) continue;
    const st = realOche.createRealOcheState(501);
    const r = realOche.stepRealOcheVisit(st, okTot);
    assert(r.accepted && !r.bust && st.score === 501 - okTot && st.totalScored === okTot, `Real Oche must accept valid visit ${okTot}`);
  }
  for (const badOut of [180, 177, 174, 171, 169, 168, 166, 165, 163, 162, 159]) {
    const st = realOche.createRealOcheState(badOut);
    const r = realOche.stepRealOcheVisit(st, badOut);
    assert(!r.accepted && !st.legWon && st.score === badOut, `Real Oche must reject impossible Double-Out checkout ${badOut}`);
  }
  {
    const stWin = realOche.createRealOcheState(170);
    const rWin = realOche.stepRealOcheVisit(stWin, 170);
    assert(rWin.accepted && rWin.won && stWin.legWon && stWin.score === 0, 'Real Oche must allow 170 Big Fish checkout');

    // Per-Dart Bust Rollback: totalScored must roll back prior darts in busted visit!
    const stBust = realOche.createRealOcheState(40);
    realOche.stepRealOcheSingleDart(stBust, 'S10');
    realOche.stepRealOcheSingleDart(stBust, 'S10');
    assert(stBust.score === 20 && stBust.totalScored === 20, 'Pre-bust darts should track running total');
    const rBust = realOche.stepRealOcheSingleDart(stBust, 'T20');
    assert(rBust.bust && stBust.score === 40 && stBust.totalScored === 0 && stBust.dartsThrown === 3 && stBust.visitDarts.length === 0, 'Per-Dart bust must roll back prior darts from totalScored and reset score');

    // Mid-visit mode switch flushes partial visit cleanly
    const stSw = realOche.createRealOcheState(501);
    stSw.inputMode = 'dart';
    realOche.stepRealOcheSingleDart(stSw, 'T20');
    realOche.stepRealOcheSingleDart(stSw, 'S20');
    realOche.switchRealOcheInputMode(stSw, 'visit');
    assert(stSw.inputMode === 'visit' && stSw.visitDarts.length === 0 && stSw.score === 421 && stSw.visitStartScore === 421 && stSw.visits.length === 1 && stSw.visits[0].scored === 80, 'Switching Real Oche inputMode mid-visit must flush partial darts cleanly');
  }

  // 7b. 301 Double-In Visit Summary Reducer
  {
    const allMiss = engine.summarizeDoubleInVisit([
      { code: 'S20', scored: 0, ignoredNotIn: true },
      { code: 'T20', scored: 0, ignoredNotIn: true },
      { code: 'S5', scored: 0, ignoredNotIn: true },
    ]);
    assert(allMiss.allIgnored && allMiss.visitTotal === 0 && allMiss.scoringDarts.length === 0, '3x missed DI must flag allIgnored with 0 total');

    const partial = engine.summarizeDoubleInVisit([
      { code: 'S20', scored: 0, ignoredNotIn: true },
      { code: 'D20', scored: 40, ignoredNotIn: false },
      { code: 'T20', scored: 60, ignoredNotIn: false },
    ]);
    assert(partial.hasIgnoredNotIn && !partial.allIgnored && partial.visitTotal === 100 && partial.scoringDarts.join(',') === 'D20,T20' && partial.breakdown.includes('S20(not in·0)'), 'Partial DI visit summary mismatch');
  }

  // 7c. Extra Challenges Final-Dart Bust & Win State Transitions (Bob's 27, Catch 40, 121 Climb)
  {
    let b27 = engine.createBobs27State();
    for (let i = 0; i < 3; i++) b27 = engine.stepBobs27Dart(b27, engine.parseBedCode('MISS'));
    assert(b27.score === 25 && b27.target === 'D2', 'Bobs 27 miss 3x on D1 drops 27 -> 25 and advances to D2');

    let c40 = engine.createCatch40State({ sprintCount: 2, scores: [64, 70] });
    for (let i = 0; i < 5; i++) c40 = engine.stepCatch40Dart(c40, engine.parseBedCode('MISS'));
    c40 = engine.stepCatch40Dart(c40, engine.parseBedCode('T20')); // 64 - 60 = 4? No, use S20 + T20 bust on dart 6!
    let c40Bust = engine.createCatch40State({ sprintCount: 2, scores: [64, 70] });
    for (let i = 0; i < 4; i++) c40Bust = engine.stepCatch40Dart(c40Bust, engine.parseBedCode('MISS'));
    c40Bust = engine.stepCatch40Dart(c40Bust, engine.parseBedCode('S20')); // rem=44, dartInTarget=5
    c40Bust = engine.stepCatch40Dart(c40Bust, engine.parseBedCode('T20')); // dart 6 bust!
    assert(c40Bust.bust === true && c40Bust.targetCompleted === true && c40Bust.targetScore === 70, 'Catch 40 dart-6 bust must set bust && targetCompleted and advance target');

    let c121 = engine.createClimb121State();
    c121 = engine.stepClimb121Dart(c121, engine.parseBedCode('T20'));
    c121 = engine.stepClimb121Dart(c121, engine.parseBedCode('T11'));
    c121 = engine.stepClimb121Dart(c121, engine.parseBedCode('D14'));
    assert(c121.outcome === 'cleared' && c121.target === 122 && c121.highestCleared === 121 && c121.bestTarget === 122, '121 Climb T20->T11->D14 must return outcome="cleared" and climb to 122');

    let c121Bust = engine.createClimb121State();
    c121Bust = engine.stepClimb121Dart(c121Bust, engine.parseBedCode('T20')); // 61
    c121Bust = engine.stepClimb121Dart(c121Bust, engine.parseBedCode('T20')); // 1 -> BUST (visit 1 done, 6 darts left)
    assert(c121Bust.bust === true && c121Bust.rem === 121 && c121Bust.dartsLeft === 6, '121 Climb mid-round bust resets rem to 121');
    for (let i = 0; i < 5; i++) c121Bust = engine.stepClimb121Dart(c121Bust, engine.parseBedCode('T20')); // burn down to dart 9
    // Recreate clean dart-9 bust scenario:
    let c121D9 = engine.createClimb121State();
    for (let i = 0; i < 6; i++) c121D9 = engine.stepClimb121Dart(c121D9, engine.parseBedCode('MISS')); // 3 darts left
    c121D9 = engine.stepClimb121Dart(c121D9, engine.parseBedCode('T20')); // rem 61, 2 left
    c121D9 = engine.stepClimb121Dart(c121D9, engine.parseBedCode('S1'));  // rem 60, 1 left
    c121D9 = engine.stepClimb121Dart(c121D9, engine.parseBedCode('T20')); // rem 0 non-double -> dart 9 bust!
    assert(c121D9.bust === true && c121D9.roundEnded === true && c121D9.target === 121, '121 Climb dart-9 bust must set bust && roundEnded');

    // Pro EV Masterclass drill reducer & audit501Decision Pro EV coaching check
    let pev = engine.createProEvDrillState({ tier: 'county' });
    assert(pev.totalCards >= 10 && pev.currentCard && pev.maxPoints === pev.totalCards * 3, 'Pro EV Masterclass must build valid county deck');
    const firstCard = pev.currentCard;
    pev = engine.stepProEvDrillDart(pev, engine.parseBedCode(firstCard.proBed));
    assert(pev.outcome === 'pro_ev' && pev.points === 3 && pev.proEvHits === 1, 'Pro EV Masterclass stat-optimal pick must score +3 pts');
    const secondCard = pev.currentCard;
    pev = engine.stepProEvDrillDart(pev, engine.parseBedCode(secondCard.shortcutBed));
    assert(pev.outcome === 'shortcut' && pev.points === 4 && pev.shortcutHits === 1, 'Pro EV Masterclass shortcut pick must score +1 pt');

    const aProEv65 = engine.audit501Decision(65, 3, engine.parseBedCode('BULL'), 200, 'Big Dave', 'D20', { routingMode: 'pro_ev', skillTier: 'county' });
    assert(aProEv65 && aProEv65.grade === 'great' && aProEv65.tag === 'PRO EV', `audit501Decision(65, 3d, BULL, pro_ev) must grade great/PRO EV, got ${JSON.stringify(aProEv65)}`);
    const aUpg65 = engine.audit501Decision(65, 3, engine.parseBedCode('T15'), 200, 'Big Dave', 'D20', { routingMode: 'pro_ev', skillTier: 'county' });
    assert(aUpg65 && aUpg65.grade === 'alt' && aUpg65.tag === 'PRO EV UPGRADE', `audit501Decision(65, 3d, T15, pro_ev) must gently suggest PRO EV UPGRADE, got ${JSON.stringify(aUpg65)}`);
  }

  // 7d. Universal Free-Roam Reflection Check across EVERY playable is*Unlocked() method on MasteryEngine
  {
    const store = {};
    const prevLS = globalThis.localStorage;
    globalThis.localStorage = {
      getItem: (k) => (k in store ? store[k] : null),
      setItem: (k, v) => { store[k] = String(v); },
      removeItem: (k) => { delete store[k]; },
    };
    try {
      const m = new MasteryEngine();
      const unlockMethods = Object.getOwnPropertyNames(MasteryEngine.prototype)
        .filter(name => /^is.+Unlocked$/.test(name) && name !== 'isDartSetUnlocked');
      const probeArgs = {
        isStageUnlocked: 'LEVEL_8',
        isChalkerShiftUnlocked: 'CHALKER_501',
        isMatchGameUnlocked: '501',
        isRivalUnlocked: 'pub_shark',
        isChallengeUnlocked: 'pro_ev',
        isProAnalyticsUnlocked: undefined,
      };
      for (const methodName of unlockMethods) {
        assert(methodName in probeArgs, `New unlock method MasteryEngine.${methodName}() must be registered in sim/darts-invariants.mjs Free-Roam parity check!`);
      }
      m.setCareerMode('free_roam');
      for (const [methodName, arg] of Object.entries(probeArgs)) {
        assert.equal(m[methodName](arg), true, `Free Roam failed to unlock MasteryEngine.${methodName}("${arg}")!`);
      }
      m.setCareerMode('progressive');
      for (const [methodName, arg] of Object.entries(probeArgs)) {
        assert.equal(m[methodName](arg), false, `Fresh Progressive save should lock MasteryEngine.${methodName}("${arg}")!`);
      }
    } finally {
      if (prevLS === undefined) delete globalThis.localStorage;
      else globalThis.localStorage = prevLS;
    }
  }

  const ms = Math.round(performance.now() - t0);
  if (!silent) {
    console.log(`PASS [Layer 1+4 Darts Invariants]: ${realOcheCases} Real Oche cases, ${missRecoveryCases} miss-recovery cases, ${auditCalls} audit501Decision calls, ${replayedVisits} replayed bot visits, Real Oche/301-DI/Extra-Challenge reducers & Free-Roam parity verified in ${ms}ms`);
  }
  return { realOcheCases, missRecoveryCases, auditCalls, replayedVisits, ms };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  runDartsInvariants().catch(err => {
    console.error('DARTS INVARIANTS FAILED:', err.message || err);
    process.exit(1);
  });
}

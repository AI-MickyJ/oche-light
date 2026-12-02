#!/usr/bin/env node
/* ============================================================================
   OCHE LIGHT — Progression, Flow & Audio Baseline Snapshot (sim/run-flow-baseline.mjs)
   Records repeatable quantitative Flow-curve & Practice/Match speed metrics
   so Stage 1 tuning has verified Before vs After numbers.
   ============================================================================ */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as engine from '../src/engine.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');

function simulateChargeCurve(ratio, opts = {}) {
  let fb = engine.createDefaultFlowBank();
  let shotToSharp = null;
  let shotToZone = null;
  let shotToBev1 = null;
  let shotToBev2 = null;
  const trace = [];
  for (let s = 1; s <= 12; s++) {
    fb = engine.updateFlowMeter(fb, { type: 'answer_ok', ratio, streak: s, ...opts });
    if (shotToSharp === null && fb.meter >= 55) shotToSharp = s;
    if (shotToZone === null && fb.meter >= 85) shotToZone = s;
    if (shotToBev1 === null && fb.bevTokens >= 1) shotToBev1 = s;
    if (shotToBev2 === null && fb.bevTokens >= 2) shotToBev2 = s;
    trace.push(fb.meter);
  }
  return { shotToSharp, shotToZone, shotToBev1, shotToBev2, trace };
}

function simulateDrainRecovery() {
  let fb = { ...engine.createDefaultFlowBank(), meter: 100, bevTokens: 1, bevBankArmed: false };
  const afterInner1 = engine.updateFlowMeter(fb, { type: 'wire_miss', severity: 'inner' });
  const afterOutside1 = engine.updateFlowMeter(fb, { type: 'wire_miss', severity: 'outside' });
  const afterOutside2 = engine.updateFlowMeter(afterOutside1, { type: 'wire_miss', severity: 'outside' });
  const afterWrong1 = engine.updateFlowMeter(fb, { type: 'answer_miss', timedOut: false });
  const afterBust = engine.updateFlowMeter(fb, { type: 'wire_miss', severity: 'bust' });
  const afterRecovery = engine.updateFlowMeter(afterOutside1, { type: 'throw_hit', quality: 'clutch' });

  // Verify 1-Dart Zone Grace (entering Zone arms zoneGrace, first inner miss at 86 stays >= 85)
  const enteredZone = engine.updateFlowMeter({ ...engine.createDefaultFlowBank(), meter: 72 }, { type: 'answer_ok', ratio: 0.45, streak: 4 }); // 72 + 14 = 86, zoneGrace=true
  const graceHit = engine.updateFlowMeter(enteredZone, { type: 'wire_miss', severity: 'inner' });
  const postGraceInner = engine.updateFlowMeter(graceHit, { type: 'wire_miss', severity: 'inner' });

  // Verify SAVED IT! Clutch Recovery (+14 boost after a slip)
  const slipped = engine.updateFlowMeter({ ...engine.createDefaultFlowBank(), meter: 70 }, { type: 'answer_miss', timedOut: false });
  const clutchOk = engine.updateFlowMeter(slipped, { type: 'answer_ok', ratio: 0.50, streak: 1 });

  return {
    inner1Meter: afterInner1.meter,
    outside1Meter: afterOutside1.meter,
    outside2Meter: afterOutside2.meter,
    wrong1Meter: afterWrong1.meter,
    bustMeter: afterBust.meter,
    clutchRecoveryMeter: afterRecovery.meter,
    zoneGraceArmed: enteredZone.zoneGrace,
    zoneGraceMeter: graceHit.meter,
    zoneGraceUsed: graceHit.zoneGraceUsed,
    postGraceInnerMeter: postGraceInner.meter,
    clutchSaved: clutchOk.clutchSaved,
    clutchDelta: clutchOk.delta,
    clutchResultMeter: clutchOk.meter,
  };
}

const out = {
  generatedAt: new Date().toISOString(),
  flowCharge: {
    fast_025: simulateChargeCurve(0.25),
    steady_055: simulateChargeCurve(0.55),
    slow_085: simulateChargeCurve(0.85),
    assisted_055: simulateChargeCurve(0.55, { usedAssist: true }),
    hinted_055: simulateChargeCurve(0.55, { usedHint: true }),
  },
  flowDrain: simulateDrainRecovery(),
  paceRatioPracticeVsMatch: Object.fromEntries(
    ['relaxed', 'league', 'pro'].map(d => {
      const p = engine.multiAxisConfigForDifficulty(d, 'practice');
      const m = engine.multiAxisConfigForDifficulty(d, 'match');
      return [d, {
        speedRatio: Number((p.horizSpeed / m.horizSpeed).toFixed(3)),
        sweetRatio: Number((p.horizSweet / m.horizSweet).toFixed(3)),
      }];
    })
  ),
};

const saveFlag = process.argv.indexOf('--save');
if (saveFlag >= 0 && process.argv[saveFlag + 1]) {
  const dest = path.resolve(ROOT, process.argv[saveFlag + 1]);
  fs.writeFileSync(dest, JSON.stringify(out, null, 2) + '\n');
  console.log('Saved Flow baseline to', dest);
}

console.log('=== OCHE LIGHT Flow & Pacing Metrics ===');
for (const [k, v] of Object.entries(out.flowCharge)) {
  console.log(`  ${k.padEnd(13)} -> Sharp@${v.shotToSharp} | Zone@${v.shotToZone} | Bev1@${v.shotToBev1} | Bev2@${v.shotToBev2}`);
}
console.log('  Drain from 100%:', out.flowDrain);

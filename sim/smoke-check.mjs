#!/usr/bin/env node
/* ============================================================================
   OCHE LIGHT — Static Server, Module Integrity & Smoke Check (sim/smoke-check.mjs)
   Verifies:
   1. index.html === oche_light.html sync
   2. Static HTTP serving of index.html, oche_light.html, src/engine.mjs, src/bots.mjs
   3. Inline ES module syntax & every imported symbol exists in src/*.mjs
   4. Darts geometry, 1.4x weighting, checkout tables, audit501Decision & computeAimDrop tests
   5. Optional headless Playwright browser console-error check if Playwright is installed
   ============================================================================ */

import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import vm from 'node:vm';
import { execFileSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';

import * as engine from '../src/engine.mjs';
import * as bots from '../src/bots.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');

function assert(cond, msg) {
  if (!cond) throw new Error('SMOKE CHECK FAILED: ' + msg);
}

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.png': 'image/png',
  '.webp': 'image/webp',
};

function startStaticServer() {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      const cleanUrl = (req.url || '/').split('?')[0];
      const rel = cleanUrl === '/' ? 'index.html' : cleanUrl.replace(/^\/+/, '');
      const full = path.resolve(ROOT, rel);
      if (!full.startsWith(ROOT) || !fs.existsSync(full) || fs.statSync(full).isDirectory()) {
        res.writeHead(404);
        res.end('Not Found');
        return;
      }
      const ext = path.extname(full);
      res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream' });
      fs.createReadStream(full).pipe(res);
    });
    server.listen(0, '127.0.0.1', () => {
      const addr = server.address();
      resolve({ server, port: addr.port, baseUrl: `http://127.0.0.1:${addr.port}` });
    });
  });
}

async function run() {
  // 1. File sync check + modular asset check
  const idxHtml = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  const ocheHtml = fs.readFileSync(path.join(ROOT, 'oche_light.html'), 'utf8');
  assert(idxHtml === ocheHtml, 'index.html and oche_light.html are out of sync!');
  const cssPath = path.join(ROOT, 'assets', 'oche.css');
  assert(fs.existsSync(cssPath), 'Missing assets/oche.css stylesheet');
  const ocheCss = fs.readFileSync(cssPath, 'utf8');
  assert(idxHtml.includes('./assets/oche.css') && idxHtml.includes('./src/main.mjs'), 'index.html must link ./assets/oche.css and ./src/main.mjs');
  console.log(`PASS: index.html === oche_light.html (${idxHtml.split('\n').length} lines) + assets/oche.css`);

  // 2. Discover & syntax-check EVERY ES module under src/ + verify all named local imports!
  function walkMjs(dir) {
    const out = [];
    for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, ent.name);
      if (ent.isDirectory()) out.push(...walkMjs(full));
      else if (ent.name.endsWith('.mjs')) out.push(full);
    }
    return out.sort();
  }
  const srcFiles = walkMjs(path.join(ROOT, 'src'));
  assert(srcFiles.length >= 10, `Expected >=10 ES modules under src/ (got ${srcFiles.length})`);
  const srcContents = new Map();
  const exportSets = new Map();
  for (const fp of srcFiles) {
    execFileSync(process.execPath, ['--check', fp], { stdio: 'pipe' });
    const txt = fs.readFileSync(fp, 'utf8');
    srcContents.set(fp, txt);
    const exps = new Set();
    for (const m of txt.matchAll(/export\s+(?:async\s+)?(?:function|class|const|let|var)\s+([A-Za-z0-9_$]+)/g)) exps.add(m[1]);
    for (const m of txt.matchAll(/export\s*\{([^}]+)\}/g)) {
      for (const part of m[1].split(',')) {
        const cleaned = part.trim();
        if (!cleaned) continue;
        const asParts = cleaned.split(/\s+as\s+/);
        exps.add((asParts[1] || asParts[0]).trim());
      }
    }
    exportSets.set(fp, exps);
  }
  let verifiedImportEdges = 0;
  const importVersions = new Set();
  for (const fp of srcFiles) {
    const txt = srcContents.get(fp);
    for (const m of txt.matchAll(/import\s*\{([\s\S]*?)\}\s*from\s*['"](\.\.?\/[^'"]+)['"]\s*;/g)) {
      const [cleanRel, query = ''] = m[2].split('?');
      importVersions.add(query || '(none)');
      const target = path.resolve(path.dirname(fp), cleanRel);
      assert(srcContents.has(target), `Broken local import "${m[2]}" in ${path.relative(ROOT, fp)}`);
      const targetExports = exportSets.get(target);
      const specs = m[1].split(',').map(s => s.trim()).filter(Boolean);
      for (const sp of specs) {
        const orig = sp.split(/\s+as\s+/)[0].trim();
        assert(targetExports.has(orig), `Export "${orig}" imported from ${m[2]} in ${path.relative(ROOT, fp)} does not exist!`);
        verifiedImportEdges++;
      }
    }
  }
  assert(importVersions.size === 1 && !importVersions.has('(none)'), `All relative src/*.mjs imports must share one cache-busting ?v=N query tag (found: ${[...importVersions].join(', ')})`);
  const rawScript = [...srcContents.values()].join('\n');
  const allAppSource = idxHtml + '\n' + ocheCss + '\n' + rawScript;
  console.log(`PASS: All ${srcFiles.length} ES modules under src/ passed V8 --check & ${verifiedImportEdges} named local import checks`);

  // 3. Engine curriculum, physics, and auditor unit assertions
  assert(engine.MARKING_ITEMS.length >= 70, `Expected >=70 MARKING_ITEMS (got ${engine.MARKING_ITEMS.length})`);
  for (const it of engine.MARKING_ITEMS) {
    const sum = it.darts.reduce((s, c) => s + engine.bedValue(c), 0);
    assert(sum === it.total, `MARKING_ITEM ${it.id} mismatch: ${sum} vs ${it.total}`);
    if (it.cat === 'anchor2' || it.cat === 'anchor2_cross') {
      assert(it.darts.length === 2, `2-Dart Anchor ${it.id} must have exactly 2 darts`);
    } else {
      assert(it.darts.length === 3, `3-Dart Visit ${it.id} (${it.cat}) must have exactly 3 darts`);
    }
    const snap = engine.buildCroupierSnap(it.darts);
    assert(snap && snap.total === it.total, `buildCroupierSnap(${it.id}) total mismatch`);
  }
  assert(engine.GOLDEN_44.length === 44, 'Expected 44 GOLDEN_44 items');
  for (const g of engine.GOLDEN_44) {
    const sum = g.route.reduce((s, c) => s + engine.bedValue(c), 0);
    assert(sum === g.score, `GOLDEN_44 ${g.score} mismatch`);
  }
  assert(engine.BOGEY_ITEMS.length === 14, 'Expected 14 BOGEY_ITEMS');
  assert(engine.BELOW_60_ITEMS.length === 26, 'Expected 26 BELOW_60_ITEMS');

  // Key board-management & aim physics checks
  assert(engine.audit501Decision(188, 1, engine.parseBedCode('25'), 240).grade === 'bad', '188->25 trap check');
  assert(engine.audit501Decision(188, 1, engine.parseBedCode('S18'), 240).grade === 'great', '188->S18 cover check');
  assert(engine.audit501Decision(129, 3, engine.parseBedCode('T20'), 240).grade === 'bad', '129->T20 splash trap');
  assert(engine.audit501Decision(129, 3, engine.parseBedCode('T19'), 240).grade === 'great', '129->T19 bridge');
  assert(engine.audit501Decision(68, 1, engine.parseBedCode('T18'), 240).grade === 'bad', '68 1d FDI habit');
  assert(engine.audit501Decision(68, 1, engine.parseBedCode('T16'), 240).grade === 'great', '68 1d T16 -> D10 switch');
  assert(engine.audit501Decision(66, 1, engine.parseBedCode('T10'), 240).grade === 'great', '66 1d T10 -> D18 switch');

  const cfg = engine.aimConfigForDifficulty('league');
  const t20 = engine.parseBedCode('T20');
  const t20xy = engine.bedToXY('T20');
  assert(engine.computeAimDrop(t20, t20xy, 0.0, 0.0, cfg, true).bed.code === 'T20', 'T20 green drop');
  assert(engine.computeAimDrop(t20, t20xy, 0.42, 0.4, cfg, true).bed.code === 'S20', 'T20 amber drop');
  assert(engine.computeAimDrop(t20, t20xy, -0.82, 0.4, cfg, true).bed.sector === 5, 'T20 left neighbor 5');
  assert(engine.computeAimDrop(t20, t20xy, 0.82, 0.4, cfg, true).bed.sector === 1, 'T20 right neighbor 1');
  const d16 = engine.parseBedCode('D16');
  assert(engine.computeAimDrop(d16, engine.bedToXY('D16'), 0.92, 0.5, cfg, true).bed.code === 'MISS', 'D16 outside wire miss');

  // Phase 3: 3-Beat Multi-Axis Oche Rhythm & Subtraction Method assertions
  const mCfg = engine.multiAxisConfigForDifficulty('league');
  const fGreen = engine.evaluateFocusBeat(0.05, mCfg);
  const fRed = engine.evaluateFocusBeat(0.85, mCfg);
  assert(fGreen.zone === 'green' && fGreen.speedMult < 1 && fGreen.zoneMult > 1, 'Focus green boost');
  assert(fRed.zone === 'red' && fRed.speedMult >= 1.20 && fRed.zoneMult <= 0.80, 'Focus red penalty');
  assert(engine.computeMultiAxisDrop(t20, t20xy, fGreen, 0.0, 0.0, mCfg, true).bed.code === 'T20', '3-beat T20 green hit');
  assert(engine.computeMultiAxisDrop(t20, t20xy, fGreen, -0.55, 0.0, mCfg, true).bed.sector === 5, '3-beat T20 horizontal wire pull left -> 5');
  assert(engine.computeMultiAxisDrop(t20, t20xy, fGreen, 0.55, 0.0, mCfg, true).bed.sector === 1, '3-beat T20 horizontal wire pull right -> 1');
  assert(engine.computeMultiAxisDrop(t20, t20xy, fGreen, 0.0, 0.36, mCfg, true).bed.code === 'S20', '3-beat T20 high vertical miss -> S20');
  assert(engine.computeMultiAxisDrop(t20, t20xy, fGreen, 0.0, -0.36, mCfg, true).bed.code === 'S20', '3-beat T20 low vertical miss -> S20');
  const d20 = engine.parseBedCode('D20');
  assert(engine.computeMultiAxisDrop(d20, engine.bedToXY('D20'), fGreen, 0.0, 0.65, mCfg, true).bed.code === 'MISS', '3-beat D20 high outside wire miss');
  assert(engine.computeMultiAxisDrop(d20, engine.bedToXY('D20'), fGreen, 0.0, -0.45, mCfg, true).bed.code === 'S20', '3-beat D20 low inside wire -> S20');
  assert(engine.computeMultiAxisDrop(d16, engine.bedToXY('D16'), fGreen, 0.0, -0.65, mCfg, true).bed.code === 'MISS', '3-beat D16 low outside bottom wire miss');
  assert(engine.computeMultiAxisDrop(d16, engine.bedToXY('D16'), fGreen, 0.0,  0.28, mCfg, true).bed.code === 'S16',  '3-beat D16 slight high inside wire -> S16');
  assert(engine.computeMultiAxisDrop(d16, engine.bedToXY('D16'), fGreen, 0.0,  0.65, mCfg, true).bed.sector === 8,   '3-beat D16 wide high -> neighbor 8 above D16');

  // True 360-degree side-of-board aiming geometry assertions (D11, D6, D8, D10, T6, T11, every T & D green+green)
  const d11 = engine.parseBedCode('D11'), d11xy = engine.bedToXY('D11');
  assert(engine.computeMultiAxisDrop(d11, d11xy, fGreen, -0.55, 0.0, mCfg, true).bed.code === 'MISS', 'D11 left -> outside left wire MISS');
  assert(engine.computeMultiAxisDrop(d11, d11xy, fGreen,  0.42, 0.0, mCfg, true).bed.code === 'S11',  'D11 right -> inside S11');
  assert(engine.computeMultiAxisDrop(d11, d11xy, fGreen,  0.0,  0.85, mCfg, true).bed.sector === 14, 'D11 up -> neighbor 14');
  assert(engine.computeMultiAxisDrop(d11, d11xy, fGreen,  0.0, -0.85, mCfg, true).bed.sector === 8,  'D11 down -> neighbor 8');
  const d6 = engine.parseBedCode('D6'), d6xy = engine.bedToXY('D6');
  assert(engine.computeMultiAxisDrop(d6, d6xy, fGreen,  0.55, 0.0, mCfg, true).bed.code === 'MISS', 'D6 right -> outside right wire MISS');
  assert(engine.computeMultiAxisDrop(d6, d6xy, fGreen, -0.42, 0.0, mCfg, true).bed.code === 'S6',   'D6 left -> inside S6');
  assert(engine.computeMultiAxisDrop(d6, d6xy, fGreen,  0.0,  0.85, mCfg, true).bed.sector === 13, 'D6 up -> neighbor 13');
  assert(engine.computeMultiAxisDrop(d6, d6xy, fGreen,  0.0, -0.85, mCfg, true).bed.sector === 10, 'D6 down -> neighbor 10');
  const t6 = engine.parseBedCode('T6'), t6xy = engine.bedToXY('T6');
  assert(engine.computeMultiAxisDrop(t6, t6xy, fGreen,  0.0,  0.85, mCfg, true).bed.sector === 13, 'T6 up -> neighbor 13');
  assert(engine.computeMultiAxisDrop(t6, t6xy, fGreen,  0.0, -0.85, mCfg, true).bed.sector === 10, 'T6 down -> neighbor 10');
  assert(engine.computeMultiAxisDrop(t6, t6xy, fGreen, -0.42, 0.0,  mCfg, true).bed.code === 'S6', 'T6 left -> inner S6');
  // Every sector 1..20 T & D must guarantee hit on exact Green+Green (even at diagonal sweet-spot corner!)
  for (const sec of engine.SECTORS) {
    for (const prefix of ['T', 'D']) {
      const code = prefix + sec;
      const b = engine.parseBedCode(code);
      const xy = engine.bedToXY(code);
      const dr = engine.computeMultiAxisDrop(b, xy, fGreen, mCfg.horizSweet * 0.9, mCfg.vertSweet * 0.9, mCfg, true);
      assert(dr.bed.code === code, `360-deg Green+Green corner guarantee failed on ${code} (got ${dr.bed.code})`);
    }
  }
  const d11Lbls = engine.getScreenAxisLabels(d11, d11xy);
  assert(d11Lbls.left === 'OUT' && d11Lbls.high === '14' && d11Lbls.low === '8', `D11 axis labels mismatch: ${JSON.stringify(d11Lbls)}`);
  const d6Lbls = engine.getScreenAxisLabels(d6, d6xy);
  assert(d6Lbls.right === 'OUT' && d6Lbls.high === '13' && d6Lbls.low === '10', `D6 axis labels mismatch: ${JSON.stringify(d6Lbls)}`);
  assert(engine.subtractionMethodInfo(301, 85).badge === '3-Step: 100−85=15 → −100 → +15', 'Bridge-to-100 subtraction method badge (85)');
  assert(engine.subtractionMethodInfo(301, 57).badge === '3-Step: 100−57=43 → −100 → +43', 'Bridge-to-100 subtraction method badge (57)');
  assert(engine.subtractionMethodInfo(301, 47).badge === 'Method: -50, +?', 'Round-up tens subtraction method badge (<50)');
  for (const domId of ['aim-row-focus', 'aim-row-horiz', 'aim-row-vert', 'aim-f-needle', 'aim-h-needle', 'aim-v-needle', 'aim-flow-pill', 'aim-flow-strip', 'aim-fs-fill', 'aim-bev-btn', 'flow-bar-fill', 'flow-pct', 'bev-bank-pill', 'aim-low-lbl', 'aim-high-lbl', 'aim-tac-row', 'aim-lie-pill', 'aim-bias-btn', 'aim-nerve-pill', 'aim-breath-btn', 'hand-darts', 'hand-darts-fan', 'trev-theater', 'theater-trev-img', 'theater-hero-badge', 'theater-banter', 'theater-banter-btn', 'theater-go', 'theater-demo', 'theater-skip', 'kev-demo-banner', 'kev-demo-step', 'kev-demo-headline', 'kev-demo-dots', 'kev-demo-fill', 'kev-demo-pills', 'kev-demo-replay', 'kev-demo-done', 'tut-banner', 'tut-tag', 'tut-headline', 'tut-foot', 'tut-skip', 'tut-pins', 'tut-pin-left-slate', 'tut-pin-right-slate', 'tut-pin-trev', 'tut-pin-hand', 'tut-pin-levels', 'tut-pin-tools', 'brand-plate', 'controls-row', 'menu-btn', 'drawer-rules-btn', 'drawer-next-btn', 'drawer-pace-btn', 'drawer-voice-btn', 'combo-exit-btn', 'trev-speaker-name', 'w-tour', 'chalk-assist', 'chalk-assist-btn', 'np-eq', 'np-val', 'np-autocall-btn', 'intro-skip-btn', 'briefing-demo']) {
    assert(idxHtml.includes(`id="${domId}"`), `Missing DOM element #${domId}`);
  }
  assert(!allAppSource.includes('dartRackGroup') && !allAppSource.includes('matRound') && !allAppSource.includes('matSquare') && !allAppSource.includes('brassCup') && !allAppSource.includes('pintGlass') && !allAppSource.includes('pintFoam'), 'Legacy cabinet dart rack, beer mats & stray bottom cups should remain removed');
  assert(allAppSource.includes('recordsPlaqueMesh') && allAppSource.includes('function renderHandDarts'), 'Missing 3D brass records plaque or Darts-in-Hand widget');
  assert(allAppSource.includes('playGolden44Chime') && allAppSource.includes('formatRichPubText') && allAppSource.includes('golden-44-glint'), 'Missing Golden 44 highlight & chime system');
  assert(fs.existsSync(path.join(ROOT, 'assets', 'hand_cradle.png')), 'Missing assets/hand_cradle.png anatomical 5-digit hand sprite');
  assert(fs.existsSync(path.join(ROOT, 'assets', 'bev_cutout.png')), 'Missing assets/bev_cutout.png Bev portrait');
  assert(fs.existsSync(path.join(ROOT, 'assets', 'kev_cutout.png')), 'Missing assets/kev_cutout.png Kev portrait');
  // Unified Chalk Chain (Croupier Snap, Chunk Hop) & Universal Slip Recovery assertions
  const snap1 = engine.buildCroupierSnap(['S20', 'T19', 'S19']);
  assert(snap1.total === 96 && snap1.pairSum === 76 && snap1.oddIdx === 0, 'Croupier Snap groups T19+S19=76 + S20');
  const snap2 = engine.buildCroupierSnap(['T20', 'T19', 'S5']);
  assert(snap2.total === 122 && snap2.pairSum === 117 && snap2.shapeTag.includes('Steal'), 'Croupier Snap Steal Last Digit T20+T19=117');
  const ch100 = engine.buildSubtractionChunk(501, 85);
  assert(ch100.canHop && ch100.hopMid === 401 && ch100.adjustVal === 15 && ch100.expected === 416, 'Chunk Hop 501-85 -> 401+15=416');
  const ch114 = engine.buildSubtractionChunk(301, 114);
  assert(ch114.canHop && ch114.hopMid === 201 && ch114.adjustVal === -14 && ch114.expected === 187, 'Chunk Hop Two-T19 301-114 -> 201-14=187');
  const chR43 = engine.buildSubtractionChunk(129, 57);
  assert(chR43.canHop && chR43.hopMid === 29 && chR43.adjustVal === 43 && chR43.expected === 72, 'Chunk Hop Rule of 43 129-57 -> 29+43=72');
  const slFdi = engine.slipRecoveryInfo(74, engine.parseBedCode('T14'), engine.parseBedCode('S14'), 1);
  assert(slFdi && slFdi.kind === 'fdi_single' && slFdi.newRem === 60, 'Slip Recovery 74 T14->S14 = 60 FDI single');
  const slBig = engine.slipRecoveryInfo(129, engine.parseBedCode('T19'), engine.parseBedCode('S19'), 2);
  assert(slBig && slBig.kind === 'big_single' && slBig.newRem === 110 && slBig.chunk.hopChunk === 20 && slBig.chunk.adjustVal === 1, 'Slip Recovery 129 T19->S19 (-20,+1=110)');
  const slNbS = engine.slipRecoveryInfo(104, engine.parseBedCode('T20'), engine.parseBedCode('S5'), 2);
  assert(slNbS && slNbS.kind === 'neighbor_single' && slNbS.newRem === 99 && slNbS.followUp.includes('Splash trap'), 'Slip Recovery 104 T20->S5 = 99 splash trap');
  const slNbT = engine.slipRecoveryInfo(129, engine.parseBedCode('T19'), engine.parseBedCode('T7'), 2);
  assert(slNbT && slNbT.kind === 'neighbor_treble' && slNbT.newRem === 108 && slNbT.chunk.hopChunk === 20 && slNbT.chunk.adjustVal === -1, 'Slip Recovery 129 T19->T7(21) -> -20,-1 = 108');
  const slBull = engine.slipRecoveryInfo(93, engine.parseBedCode('BULL'), engine.parseBedCode('25'), 2);
  assert(slBull && slBull.kind === 'outer_bull' && slBull.newRem === 68 && slBull.badge.includes('+5'), 'Slip Recovery 93 BULL->25 = 68 (+5 shortcut)');
  // Maths-Speed -> Oche Flow Aim Difficulty assertions
  const mfFast = engine.computeMathFlowModifier(0.22);
  const mfSlow = engine.computeMathFlowModifier(0.92);
  const mfExpired = engine.computeMathFlowModifier(0.40, { timedOut: true });
  assert(mfFast.tier === 'in_flow' && mfFast.speedMult < 0.85 && mfFast.zoneMult > 1.20, 'Fast maths triggers IN FLOW easier aim');
  assert(mfSlow.tier === 'rushed' && mfSlow.speedMult > 1.02 && mfSlow.zoneMult < 0.97, 'Slow maths gently tightens aim');
  assert(mfExpired.tier === 'cold' && mfExpired.speedMult > 1.05 && mfExpired.zoneMult < 0.95, 'Expired timer triggers mild cold aim without death spiral');
  const cfgFlow = engine.applyMathFlowToConfig(mCfg, mfFast);
  const cfgCold = engine.applyMathFlowToConfig(mCfg, mfExpired);
  assert(cfgFlow.horizSpeed < mCfg.horizSpeed && cfgFlow.horizSweet > mCfg.horizSweet, 'IN FLOW slows & widens horiz corridor');
  assert(cfgCold.horizSpeed > mCfg.horizSpeed && cfgCold.horizSweet < mCfg.horizSweet, 'RATTLED speeds up & narrows horiz corridor');

  // Outer-ring FDI number circle & pair invariant assertions
  assert(engine.FDI_SCORES.length === 20, 'Expected 20 FDI_SCORES');
  for (const s of engine.FDI_SCORES) {
    const fdi = engine.getFdiRule(s);
    assert(fdi && fdi.tNum + fdi.dNum === fdi.sum, `FDI ${s}: tNum+dNum === sum`);
    assert(fdi.tNum * 3 + fdi.dNum * 2 === s, `FDI ${s}: 3*tNum + 2*dNum === score`);
  }
  for (const sec of engine.SECTORS) {
    const p = engine.sectorNumberXY(sec);
    assert(engine.xyToSectorNumber(p.x, p.y) === sec, `Outer-ring number hit round-trip for sector ${sec}`);
  }

  // Phase 6: Preferred Double, Blocked Bed vs. Guide Dart, Wire-Bias Aiming, Oche Prep, 5-Treble Audit & 170 Down Gauntlet
  assert(engine.R_NUM_RING === 2.09, 'Blade-6 outer-rim R_NUM_RING === 2.09');
  const pd16 = engine.preferredDoubleSetup(49, 'D16');
  assert(pd16 && pd16.single === 'S17' && pd16.targetD === 'D16' && !pd16.isFallback, `Preferred D16 (-2): 49 -> S17 -> D16 (got ${JSON.stringify(pd16)})`);
  const pd16Cap = engine.preferredDoubleSetup(53, 'D16');
  assert(pd16Cap && pd16Cap.isFallback && pd16Cap.targetD === 'D20', `Preferred D16 cap on 53 -> D20 (got ${JSON.stringify(pd16Cap)})`);
  const pd18 = engine.preferredDoubleSetup(42, 'D18');
  assert(pd18 && pd18.single === 'S6' && pd18.targetD === 'D18', `Preferred D18 (+4): 42 -> S6 -> D18 (got ${JSON.stringify(pd18)})`);
  const pd20 = engine.preferredDoubleSetup(55, 'D20');
  assert(pd20 && pd20.single === 'S15' && pd20.targetD === 'D20', `Preferred D20 (off 40): 55 -> S15 -> D20 (got ${JSON.stringify(pd20)})`);

  // Blocked Bed vs. Guide Dart (actual 3D landing coordinates)
  const t20c = engine.bedToXY('T20');
  const lieBlocked = engine.evaluateBedLie([{ bed: 'T20', x: t20c.x, y: t20c.y - 0.045 }], 'T20', 441);
  assert(lieBlocked && lieBlocked.lie === 'blocked' && lieBlocked.vertMult < 0.90 && lieBlocked.coverBed === 'T19', `Blocked T20 lie check (got ${JSON.stringify(lieBlocked)})`);
  const lieGuide = engine.evaluateBedLie([{ bed: 'T20', x: t20c.x, y: t20c.y + 0.038 }], 'T20', 441);
  assert(lieGuide && lieGuide.lie === 'guide' && lieGuide.vertMult > 1.08, `Guide T20 lie check (got ${JSON.stringify(lieGuide)})`);
  const lieStay82 = engine.evaluateBedLie([{ bed: 'T20', x: t20c.x, y: t20c.y + 0.038 }], 'T20', 82);
  assert(lieStay82 && lieStay82.lie === 'guide' && lieStay82.stayDouble === 'D11', `Perfect Lie 82 -> D11 check (got ${JSON.stringify(lieStay82)})`);
  const lieOther = engine.evaluateBedLie([{ bed: 'S20', x: t20c.x, y: t20c.y + 0.04 }], 'D11', 22);
  assert(lieOther === null, 'Different target bed has no T20 blockage');

  // Asymmetric Wire-Bias Safe Aiming
  const wb106 = engine.getWireBiasInfo(106, 3, 'T20');
  assert(wb106 && wb106.shiftU < 0 && wb106.btnLabel.includes('20/5'), `Wire-bias 106 T20 shifts toward 5 wire (got ${JSON.stringify(wb106)})`);
  const wb76 = engine.getWireBiasInfo(76, 2, 'D18');
  assert(wb76 && wb76.shiftV < 0, `Wire-bias 76 D18 shifts to bottom wire (got ${JSON.stringify(wb76)})`);
  const wb52 = engine.getWireBiasInfo(52, 2, 'S20');
  assert(wb52 && wb52.shiftV > 0, `Wire-bias 52 S20 aims high (got ${JSON.stringify(wb52)})`);
  const wb50 = engine.getWireBiasInfo(50, 2, 'S18');
  assert(wb50 && wb50.shiftV > 0, `Wire-bias 50 S18 aims high (got ${JSON.stringify(wb50)})`);

  // Off-the-Oche Pre-Calc
  const op149 = engine.buildOchePrepPrompt(149);
  assert(op149 && op149.openBed === 'T20' && op149.answer === 89, `Oche prep 149 -> T20 = 89 (got ${JSON.stringify(op149)})`);
  const op126 = engine.buildOchePrepPrompt(126);
  assert(op126 && op126.openBed === 'T19' && op126.answer === 69, `Oche prep 126 -> T19 = 69 (got ${JSON.stringify(op126)})`);
  const op128 = engine.buildOchePrepPrompt(128);
  assert(op128 && op128.openBed === 'T18' && op128.answer === 74, `Oche prep 128 -> T18 = 74 (got ${JSON.stringify(op128)})`);
  const op169 = engine.buildOchePrepPrompt(169);
  assert(op169 === null, 'Oche prep skips bogey 169');

  // 5-Treble Board Audit (101..109) & 170 Down Gauntlet (170..130, 34 finishable scores skipping bogeys)
  assert(engine.BOARD_AUDIT_101_109.length === 9, `Expected 9 BOARD_AUDIT_101_109 items (got ${engine.BOARD_AUDIT_101_109.length})`);
  const ba107 = engine.BOARD_AUDIT_101_109.find(x => x.score === 107);
  assert(ba107 && ba107.best === 'T19' && ba107.traps.T20, 'Board Audit 107 best T19 & T20 trap');
  assert(engine.GAUNTLET_170_SCORES.length === 34 && engine.GAUNTLET_170_SCORES[0] === 170 && engine.GAUNTLET_170_SCORES[33] === 130, `Expected 34 GAUNTLET_170_SCORES 170..130 (got ${engine.GAUNTLET_170_SCORES.length})`);
  for (const gs of engine.GAUNTLET_170_SCORES) {
    assert(!engine.BOGEY_NUMBERS.has(gs), `GAUNTLET_170_SCORES must skip bogey ${gs}`);
    const stp = engine.build170GauntletStep(gs);
    assert(stp && stp.validOpeners.length >= 1, `build170GauntletStep(${gs}) valid`);
    const aft = stp.resolveAfterOpener(stp.primary);
    assert(aft && aft.rem1 === gs - engine.bedValue(stp.primary) && aft.route2.length === 2, `170 Down ${gs} resolveAfterOpener valid`);
    assert(aft.route2.reduce((s, c) => s + engine.bedValue(c), 0) === aft.rem1, `170 Down ${gs} 2-dart route sums to ${aft.rem1}`);
  }

  // Phase 7 & 10: Interactive Chalk-Talk Intros, 3-Act 8-Pip Staircase, 10-Level Curriculum, Complexity Par & Adaptive Auto Pace
  assert(engine.BOARD_BASICS_ITEMS.length === 19, `Expected 19 BOARD_BASICS_ITEMS (got ${engine.BOARD_BASICS_ITEMS.length})`);
  assert(engine.MISS_RULE_ITEMS.length === 12, `Expected 12 MISS_RULE_ITEMS (got ${engine.MISS_RULE_ITEMS.length})`);
  for (const mr of engine.MISS_RULE_ITEMS) {
    assert(mr.score - engine.bedValue(mr.landed) === mr.answer, `MISS_RULE_ITEM ${mr.id} arithmetic mismatch`);
  }
  assert(engine.RED_OUTLAW_SCORES.length === 5 && engine.RED_OUTLAW_SCORES.includes(73) && engine.RED_OUTLAW_SCORES.includes(93), 'Expected 5 RED_OUTLAW_SCORES');
  assert(Object.keys(engine.GOLDEN_44_VISUAL_LINKS).length >= 20, 'Expected >=20 GOLDEN_44_VISUAL_LINKS');
  for (const lvl of ['LEVEL_0', 'LEVEL_1', 'LEVEL_2', 'LEVEL_3', 'LEVEL_4', 'LEVEL_5', 'LEVEL_6', 'LEVEL_7', 'LEVEL_8']) {
    const demo = engine.getLevelIntroDemo(lvl);
    assert(demo && demo.challenge && demo.challenge.isIntroDemo && demo.coachLines.length >= 2, `getLevelIntroDemo(${lvl}) valid`);
    assert(engine.getPipBandForStage(lvl, 0).act === 1, `${lvl} pip 0 -> Act 1`);
    if (lvl === 'LEVEL_3') {
      assert(engine.getPipBandForStage(lvl, 3).act === 1 && engine.getPipBandForStage(lvl, 5).act === 2 && engine.getPipBandForStage(lvl, 7).act === 3, 'LEVEL_3 widened 2-dart bands (0-2:1A, 3-4:1B, 5-6:2, 7+:3)');
    } else {
      assert(engine.getPipBandForStage(lvl, 3).act === 2, `${lvl} pip 3 -> Act 2`);
      assert(engine.getPipBandForStage(lvl, 6).act === 3, `${lvl} pip 6 -> Act 3`);
    }
  }
  assert(engine.getLevelIntroDemo('LEVEL_9') === null, 'LEVEL_9 (Championship 501) has no 1-shot intro demo');
  const parEasySub = engine.computeComplexityParMs({ kind: 'countdown301', phase: 'chalk_rem', startScore: 301, visitTotal: 60, chalkSpeedMs: 13500 }, true);
  const parBorrowSub = engine.computeComplexityParMs({ kind: 'countdown301', phase: 'chalk_rem', startScore: 243, visitTotal: 87, chalkSpeedMs: 13500 }, true);
  assert(parBorrowSub > parEasySub + 4000, `Complex borrow subtraction (${parBorrowSub}ms) should get more fair par than round -60 (${parEasySub}ms)`);
  const parSame3 = engine.computeComplexityParMs({ kind: 'marking', item: { darts: ['S20', 'S20', 'S20'] }, speedMs: 8500 }, false);
  const parDistinct3 = engine.computeComplexityParMs({ kind: 'marking', item: { darts: ['T17', 'S13', '25'] }, speedMs: 8500 }, false);
  assert(parDistinct3 > parSame3 + 3000, `3-distinct-bed visit (${parDistinct3}ms) should get more fair par than triple S20 (${parSame3}ms)`);
  let ad = { ...engine.DEFAULT_ADAPTIVE_STAGE };
  for (let k = 0; k < 3; k++) ad = engine.updateAdaptiveStage(ad, { correct: true, ratio: 0.45, ms: 1600 });
  assert(ad.mult < engine.DEFAULT_ADAPTIVE_STAGE.mult && ad.pbMs === 1600, `Adaptive tightens after 3 fast clean calls (mult=${ad.mult})`);
  const tightMult = ad.mult;
  ad = engine.updateAdaptiveStage(ad, { correct: false, ratio: 1.0, ms: 4200, timedOut: true });
  ad = engine.updateAdaptiveStage(ad, { correct: false, ratio: 1.0, ms: 4200, timedOut: true });
  assert(ad.mult > tightMult, `Adaptive eases +15% after 2 misses (mult=${ad.mult} > ${tightMult})`);
  assert(engine.computeAdaptiveMultiplier({ mult: 0.1 }) === 0.72 && engine.computeAdaptiveMultiplier({ mult: 9.0 }) === 2.10, 'Adaptive mult clamps cleanly to [0.72, 2.10]');

  // Phase 8: Match-Dart Game Nerves & Full-Screen Coach Trev Lesson Theater assertions
  const nvIdle = engine.computeMatchDartNerves({});
  assert(!nvIdle.active && nvIdle.bpm === 72 && nvIdle.tremorAmp === 0, 'Non-match dart has zero nerves');
  const nvHot = engine.computeMatchDartNerves({ isMatchDart: true, rivalLow: true, missedPrevDouble: true, calmed: false });
  assert(nvHot.active && nvHot.bpm >= 112 && nvHot.tremorAmp > 0.08 && nvHot.speedMult > 1.1 && nvHot.zoneMult < 0.9, `Match-dart nerves scale cleanly (got ${JSON.stringify(nvHot)})`);
  const nvCalm = engine.computeMatchDartNerves({ isMatchDart: true, rivalLow: true, missedPrevDouble: true, calmed: true });
  assert(nvCalm.active && nvCalm.calmed && nvCalm.bpm === 74 && nvCalm.tremorAmp <= 0.015 && nvCalm.speedMult < 1.0 && nvCalm.zoneMult > 1.0, `Deep Breath calms nerves cleanly (got ${JSON.stringify(nvCalm)})`);
  for (const lid of ['MENU_TOUR', 'LEVEL_0', 'LEVEL_1', 'LEVEL_2', 'LEVEL_3', 'LEVEL_4', 'LEVEL_5', 'LEVEL_6', 'LEVEL_7', 'LEVEL_8', 'LEVEL_9']) {
    const les = engine.TREV_THEATER_LESSONS[lid];
    assert(les && les.title && les.quote && les.purpose && les.clipId && les.speaker && Array.isArray(les.cards) && les.cards.length >= 2, `TREV_THEATER_LESSONS[${lid}] complete`);
  }
  assert(/bounce/i.test(engine.TREV_THEATER_LESSONS.MENU_TOUR.quote + ' ' + engine.TREV_THEATER_LESSONS.MENU_TOUR.purpose), 'MENU_TOUR explains dart bounce-outs upfront');
  assert(engine.TREV_THEATER_LESSONS.LEVEL_0.speaker === 'trev' && engine.TREV_THEATER_LESSONS.LEVEL_5.speaker === 'kev' && engine.TREV_THEATER_LESSONS.LEVEL_6.speaker === 'kev' && engine.TREV_THEATER_LESSONS.LEVEL_7.speaker === 'kev' && engine.TREV_THEATER_LESSONS.LEVEL_8.speaker === 'kev', 'Kev hosts Levels 5-8 (@yourdarts methods) & Trev hosts Level 0');
  assert(allAppSource.includes('over seven quid a pop in London'), 'London pint inflation line updated to >£7');

  // Phase 11: Live Missed-Double Follow-Through (resolveFinishMissStep) & Staggered Family Cast assertions
  const fmPin = engine.resolveFinishMissStep(32, engine.parseBedCode('D16'), engine.parseBedCode('D16'), 1);
  assert(fmPin.outcome === 'pinned' && fmPin.remLeft === 0, 'Finish D16 -> D16 pinned');
  const fmOut = engine.resolveFinishMissStep(32, engine.parseBedCode('D16'), { code: 'MISS', ring: 'MISS', value: 0 }, 1);
  assert(fmOut.outcome === 'outside_retry' && fmOut.remLeft === 32 && fmOut.nextTarget === 'D16', 'Finish D16 outside miss with Dart 3 left -> retry D16');
  const fmHalve = engine.resolveFinishMissStep(32, engine.parseBedCode('D16'), engine.parseBedCode('S16'), 1);
  assert(fmHalve.outcome === 'live_halve' && fmHalve.remLeft === 16 && fmHalve.nextTarget === 'D8', 'Finish D16 inside S16 with Dart 3 left -> live halve D8');
  const fmOdd = engine.resolveFinishMissStep(14, engine.parseBedCode('D7'), engine.parseBedCode('S7'), 1);
  assert(fmOdd.outcome === 'odd_setup' && fmOdd.remLeft === 7 && fmOdd.needsAction, 'Finish D7 inside S7 with Dart 3 left -> odd setup leave');
  const fmBust = engine.resolveFinishMissStep(2, engine.parseBedCode('D1'), engine.parseBedCode('S1'), 1);
  assert(fmBust.outcome === 'bust' && fmBust.remLeft === 2, 'Finish D1 inside S1 (leaving 1) -> bust');
  const fmFinal = engine.resolveFinishMissStep(32, engine.parseBedCode('D16'), engine.parseBedCode('S16'), 0);
  assert(fmFinal.outcome === 'missed_final' && fmFinal.remLeft === 16 && !fmFinal.needsAction, 'Final dart inside S16 (0 darts left) -> honest missed_final');
  assert(!engine.TREV_THEATER_LESSONS.MENU_TOUR.banter && !engine.TREV_THEATER_LESSONS.LEVEL_0.banter, 'Staggered cast: MENU_TOUR & LEVEL_0 stay solo Trev');
  assert(engine.TREV_THEATER_LESSONS.LEVEL_5.banter?.clipId === 'bev_voice_marbella_gt', 'Bev grand entrance at Level 5 with Marbella G&T banter');
  assert(engine.TREV_THEATER_LESSONS.LEVEL_7.banter?.reply?.clipId === 'kev_reply_mum_regulars', 'Level 7 Bev->Kev mum banter chain wired');

  // Phase 11.2: Target-Sector Adding Combos (20-15 + ±1/±2 wild strays, Doubles, MISS=0, 25/BULL & wide You-Throw physics!)
  const map20 = engine.getSectorSpreadMap(20);
  assert(map20.center === 20 && map20.adj.includes(5) && map20.adj.includes(1) && map20.wild.includes(12) && map20.wild.includes(18), `Spread map for 20: ${JSON.stringify(map20)}`);
  const scRng = engine.createSeededRng(20261129);
  const seenRings = new Set();
  const seen20Wild = new Set();
  for (let i = 0; i < 400; i++) {
    const v = engine.generateSectorComboVisit(20, { rng: scRng });
    assert(v.darts.length === 3 && v.dartCoords.length === 3, 'Sector combo visit has 3 darts & coords');
    assert(v.darts.reduce((s, c) => s + engine.bedValue(c), 0) === v.total, `Sector combo total mismatch on ${v.darts.join('+')}`);
    for (const c of v.darts) {
      const p = engine.parseBedCode(c);
      seenRings.add(p.ring);
      if (p.sector === 12 || p.sector === 18) seen20Wild.add(p.sector);
    }
  }
  for (const r of ['T', 'S', 'D', 'MISS', '25', 'BULL']) {
    assert(seenRings.has(r), `Target-Sector Combo generator must produce ring "${r}"`);
  }
  assert(seen20Wild.has(12) && seen20Wild.has(18), 'Target 20 wild ±2 misses must reach 12 & 18');
  const t20Bed = engine.parseBedCode('T20');
  const t20Pt = engine.bedToXY('T20');
  assert(engine.computeSectorComboThrowDrop(t20Bed, t20Pt, fGreen, 0.0, 0.0, mCfg).bed.code === 'T20', 'Sector Combo throw green -> T20');
  assert(engine.computeSectorComboThrowDrop(t20Bed, t20Pt, fGreen, -0.98, 0.0, mCfg).bed.sector === 12, 'Sector Combo throw wide left -> 12 (±2)');
  assert(engine.computeSectorComboThrowDrop(t20Bed, t20Pt, fGreen, 0.98, 0.0, mCfg).bed.sector === 18, 'Sector Combo throw wide right -> 18 (±2)');
  assert(engine.computeSectorComboThrowDrop(t20Bed, t20Pt, fGreen, 0.0, 0.72, mCfg).bed.code === 'D20', 'Sector Combo throw high -> D20');
  assert(engine.computeSectorComboThrowDrop(t20Bed, t20Pt, fGreen, 0.0, 0.99, mCfg).bed.code === 'MISS', 'Sector Combo throw way high -> MISS (0)');
  assert(engine.computeSectorComboThrowDrop(t20Bed, t20Pt, fGreen, 0.0, -0.92, mCfg).bed.code === '25', 'Sector Combo throw low -> 25');
  assert(engine.computeSectorComboThrowDrop(t20Bed, t20Pt, fGreen, 0.0, -0.99, mCfg).bed.code === 'BULL', 'Sector Combo throw way low -> BULL');
  assert(allAppSource.includes('id="sector-combo-bar"') && allAppSource.includes('id="sc-throw-row"') && allAppSource.includes("v: 'switch'") && !idxHtml.includes('id="sector-combo-bar"'), 'Target-Sector & Cover-Shot Switch Combo controls should live cleanly inside Challenges drawer (not bolted to main HUD)');

  // Phase 12: Cover-Shot Switch Combos (20 -> 19 -> 18 / 17 High-to-Low Switching!)
  assert(engine.SWITCH_COMBO_ROUTES.length === 4 && engine.SWITCH_COMBO_ROUTES[0].route.join(',') === '20,19,18', 'Expected 4 SWITCH_COMBO_ROUTES led by 20->19->18');
  const swRng = engine.createSeededRng(20261201);
  const swSeenRoutes = new Set();
  const swSeenRings = new Set();
  for (let i = 0; i < 300; i++) {
    const sv = engine.generateSwitchComboVisit({ rng: swRng });
    assert(sv.isSwitch && sv.route.length === 3 && sv.darts.length === 3 && sv.dartCoords.length === 3, 'Switch combo visit shape');
    assert(sv.darts.reduce((s, c) => s + engine.bedValue(c), 0) === sv.total, `Switch combo total mismatch on ${sv.darts.join('+')}`);
    swSeenRoutes.add(sv.route.join('->'));
    for (const c of sv.darts) swSeenRings.add(engine.parseBedCode(c).ring);
  }
  assert(swSeenRoutes.has('20->19->18') && swSeenRoutes.has('20->19->17') && swSeenRoutes.has('19->18->17'), `Expected switch routes incl. 17 variants (got ${[...swSeenRoutes].join(', ')})`);
  for (const r of ['T', 'S', 'D', 'MISS', '25', 'BULL']) {
    assert(swSeenRings.has(r), `Switch Combo generator must produce ring "${r}"`);
  }

  // East London Pub Family Voice Pack verification (225 Qwen3-TTS clips: Trev, genuine Essex Bev & Kev!)
  const voiceDir = path.join(ROOT, 'assets', 'trev_voice');
  const manifestPath = path.join(voiceDir, 'manifest.json');
  assert(fs.existsSync(manifestPath), 'Missing assets/trev_voice/manifest.json');
  const voiceManifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
  const clipIds = Object.keys(voiceManifest.clips || {});
  assert(clipIds.length >= 225, `Expected >=225 Trev/Bev/Kev studio clips (got ${clipIds.length})`);
  const bevClips = clipIds.filter(id => id.startsWith('bev_'));
  const kevClips = clipIds.filter(id => id.startsWith('kev_'));
  assert(bevClips.length >= 38, `Expected >=38 Bev banter & voice clips (got ${bevClips.length})`);
  assert(kevClips.length >= 43, `Expected >=43 Kev boffin voice clips (got ${kevClips.length})`);
  const phase11Clips = ['intro_menu_tour', 'lesson_l0', 'lesson_l1', 'lesson_l2', 'kev_lesson_l3_croupier', 'kev_lesson_l4', 'kev_lesson_l5_below60', 'kev_lesson_l6_g44', 'kev_lesson_l7_bridges', 'kev_lesson_l8_tactics', 'lesson_l7', 'trev_handover_nervous', 'bev_voice_marbella_gt', 'trev_reply_sangria', 'bev_reply_straw', 'trev_call_bev_calm', 'bev_voice_tilt_seagull', 'trev_reply_back_bar', 'bev_voice_wire_dart3', 'bev_voice_inside_halve', 'bev_voice_odd_leave', 'bev_voice_miss_honest', 'bev_voice_breath_pin', 'bev_voice_kev_frosties', 'bev_voice_kev_jumper', 'kev_reply_mum_regulars', 'bev_voice_kev_t14', 'kev_sector_combos', 'trev_sector_combos', 'kev_switch_combos', 'trev_switch_champagne'];
  for (const p11 of phase11Clips) {
    assert(p11 in voiceManifest.clips, `Missing family clip "${p11}" in manifest.json`);
  }
  for (const cid of clipIds) {
    const fp = path.join(voiceDir, `${cid}.mp3`);
    assert(fs.existsSync(fp) && fs.statSync(fp).size > 2000, `Missing or tiny MP3 clip: ${cid}.mp3`);
  }
  const usedClipIds = [
    ...[...rawScript.matchAll(/clipId:\s*['"]([a-z0-9_]+)['"]/g)].map(m => m[1]),
    ...[...rawScript.matchAll(/cid:\s*['"]([a-z0-9_]+)['"]/g)].map(m => m[1]),
    ...Object.values(engine.TREV_THEATER_LESSONS).filter(l => l.clipId).map(l => l.clipId),
    ...Object.values(engine.TREV_THEATER_LESSONS).filter(l => l.banter?.clipId).map(l => l.banter.clipId),
    ...Object.values(engine.KEV_BOARD_DEMOS).map(d => d.clipId),
    ...Object.values(engine.KEV_BOARD_DEMOS).flatMap(d => (d.beats || []).filter(b => b.clipId).map(b => b.clipId)),
    ...engine.TREV_TUTORIAL_STEPS.map(s => s.clipId),
    ...engine.TREV_TUTORIAL_STEPS.filter(s => s.bounceClipId).map(s => s.bounceClipId),
  ];
  assert(usedClipIds.length >= 130, `Expected >=130 wired clipId/deck/theater references (got ${usedClipIds.length})`);
  for (const cid of usedClipIds) {
    assert(cid in voiceManifest.clips, `index.html/engine references missing clipId "${cid}"`);
  }
  // Phase 13 + Phase 16: Kev @yourdarts accuracy & Interactive Watch -> Try It! 3D Board Demos integrity checks
  const demoIds = Object.keys(engine.KEV_BOARD_DEMOS);
  assert(demoIds.length >= 19, `Expected >=19 KEV_BOARD_DEMOS (got ${demoIds.length})`);
  for (const did of demoIds) {
    const demo = engine.KEV_BOARD_DEMOS[did];
    assert(demo.clipId in voiceManifest.clips, `Demo ${did} clipId "${demo.clipId}" missing from manifest`);
    assert(Array.isArray(demo.beats) && demo.beats.length >= 2, `Demo ${did} must have >=2 beats`);
    let prevAt = -0.01;
    for (const b of demo.beats) {
      assert(typeof b.at === 'number' && b.at >= prevAt && b.at <= 1.0, `Demo ${did} non-monotonic beat at=${b.at}`);
      prevAt = b.at;
      for (const d of (b.darts || [])) {
        assert(engine.parseBedCode(d.bed), `Demo ${did} invalid dart bed "${d.bed}"`);
        const xy = engine.bedToXY(d.bed);
        assert(Number.isFinite(xy.x) && Number.isFinite(xy.y), `Demo ${did} non-finite bedToXY(${d.bed})`);
      }
      if (b.callout && b.callout.bed) {
        assert(engine.parseBedCode(b.callout.bed), `Demo ${did} invalid callout bed "${b.callout.bed}"`);
      }
    }
    // Phase 16: Every Kev demo must include a valid interactive hands-on practice step!
    const pr = demo.practice;
    assert(pr && (pr.mode === 'click_beds' || pr.mode === 'numpad'), `Demo ${did} missing valid practice block`);
    assert(typeof pr.prompt === 'string' && pr.prompt.length > 8, `Demo ${did} practice prompt missing`);
    for (const d of (pr.darts || [])) {
      assert(engine.parseBedCode(d.bed), `Demo ${did} practice invalid dart bed "${d.bed}"`);
      const xy = engine.bedToXY(d.bed);
      assert(Number.isFinite(xy.x) && Number.isFinite(xy.y), `Demo ${did} practice non-finite bedToXY(${d.bed})`);
    }
    if (pr.mode === 'click_beds') {
      assert(Array.isArray(pr.steps) && pr.steps.length >= 1, `Demo ${did} click_beds practice must have >=1 step`);
      for (const st of pr.steps) {
        assert(engine.parseBedCode(st.bed), `Demo ${did} practice invalid step bed "${st.bed}"`);
        const xy = engine.bedToXY(st.bed);
        assert(Number.isFinite(xy.x) && Number.isFinite(xy.y), `Demo ${did} practice non-finite step bedToXY(${st.bed})`);
        for (const alt of (st.anyOf || [])) {
          assert(engine.parseBedCode(alt), `Demo ${did} practice invalid anyOf bed "${alt}"`);
        }
      }
    } else if (pr.mode === 'numpad') {
      assert(Number.isFinite(pr.expected), `Demo ${did} numpad practice must have finite expected value`);
      assert(typeof pr.eqLabel === 'string' && pr.eqLabel.length > 0, `Demo ${did} numpad practice must have eqLabel`);
    }
  }
  for (const [stg, grp] of Object.entries(engine.KEV_DEMO_GROUPS)) {
    for (const item of grp) {
      assert(item.id in engine.KEV_BOARD_DEMOS, `KEV_DEMO_GROUPS[${stg}] references missing demo ${item.id}`);
    }
  }
  assert(engine.getKevDemoForContext({ kind: 'g44', item: { score: 68 } }, 'LEVEL_6') === 'kev_rule_25', '68 -> kev_rule_25 demo');
  assert(engine.getKevDemoForContext({ kind: 'g44', item: { score: 74 } }, 'LEVEL_6') === 'kev_rule_30', '74 -> kev_rule_30 demo');
  assert(engine.getKevDemoForContext({ kind: 'g44', item: { score: 90 } }, 'LEVEL_6') === 'kev_rule_35', '90 -> kev_rule_35 demo');
  assert(engine.getKevDemoForContext({ kind: 'g44', item: { score: 86 } }, 'LEVEL_6') === 'kev_tip_red5', '86 -> kev_tip_red5 demo');
  assert(engine.getKevDemoForContext({ kind: 'below60', item: { score: 49 } }, 'LEVEL_5') === 'kev_tip_below60', '49 -> kev_tip_below60 demo');
  assert(engine.getKevDemoForContext({ kind: 'below60', item: { score: 49 } }, 'LEVEL_5', 'D20') === 'kev_below60_d20', '49 (D20) -> kev_below60_d20 demo');
  assert(engine.getKevDemoForContext({ kind: 'below60', item: { score: 49 } }, 'LEVEL_5', 'D18') === 'kev_below60_d18', '49 (D18) -> kev_below60_d18 demo');
  assert(engine.getKevDemoForContext({ kind: 'below60', item: { score: 49 } }, 'LEVEL_5', 'D16') === 'kev_tip_below60', '49 (D16) -> kev_tip_below60 demo');
  assert(engine.getKevDemoForContext({ kind: 'below60', item: { score: 46 } }, 'LEVEL_5') === 'kev_tip_safe_wedge', '46 -> kev_tip_safe_wedge demo');
  assert(voiceManifest.clips.kev_demo_r25_3.text.includes('Zero-Ending Rule'), 'kev_demo_r25_3 must explain the Zero-Ending Rule for 70');
  assert(voiceManifest.clips.kev_demo_r35_3.text.includes('Zero-Ending Rule'), 'kev_demo_r35_3 must explain the Zero-Ending Rule for 90');
  assert(voiceManifest.clips.kev_demo_r30_0.text.includes('77'), 'kev_demo_r30_0 must flag 71/73/77 as non-FDIs');
  assert(voiceManifest.clips.kev_demo_b60_1.text.toLowerCase().includes('lower half') && voiceManifest.clips.kev_demo_b60_2.text.toLowerCase().includes('upper half'), 'kev_demo_b60_1/2 must explain lower/upper half');
  assert(voiceManifest.clips.kev_demo_treb_0.text.toLowerCase().includes('10 essential trebles'), 'kev_demo_treb_0 must highlight 10 essential trebles');
  for (const tryCid of ['kev_below60_d20', 'kev_below60_d18', 'kev_try_prompt_bed', 'kev_try_prompt_num', 'kev_try_ok', 'kev_try_nudge']) {
    assert(tryCid in voiceManifest.clips, `Phase 16 clip "${tryCid}" missing from manifest`);
  }
  // Phase 14: Zero auto-play default & Coach Trev's 6-Step Interactive Tutorial assertions
  assert(Array.isArray(engine.TREV_TUTORIAL_STEPS) && engine.TREV_TUTORIAL_STEPS.length === 6, `Expected 6 TREV_TUTORIAL_STEPS (got ${engine.TREV_TUTORIAL_STEPS?.length})`);
  assert(engine.TREV_TUTORIAL_STEPS[0].pins.includes('left-slate') && engine.TREV_TUTORIAL_STEPS[0].pins.includes('right-slate') && engine.TREV_TUTORIAL_STEPS[0].pins.includes('trev') && engine.TREV_TUTORIAL_STEPS[0].pins.includes('hand'), 'Tutorial Step 1 must highlight Left Slate, Right Slate, Trev & Darts-in-Hand');
  assert(engine.TREV_TUTORIAL_STEPS[1].pins.includes('levels') && engine.TREV_TUTORIAL_STEPS[1].pins.includes('tools'), 'Tutorial Step 2 must highlight Levels menu & Pub Tools (Rules/Cue)');
  assert(allAppSource.includes('ghostMode: false,') && allAppSource.includes('autoGhostEnabled: false,'), 'Auto-play Ghost mode must be OFF by default');
  assert(clipIds.length >= 240, `Expected >=240 studio clips including Phase 17 Bev Bank pack (got ${clipIds.length})`);
  // Phase 17: Oche Flow Power-Up Bar, Practice vs Match Pace, Proportional Drain & Bev in the Bank assertions
  const p17PracticeCfg = engine.multiAxisConfigForDifficulty('league', 'practice');
  const p17MatchCfg = engine.multiAxisConfigForDifficulty('league', 'match');
  assert(p17PracticeCfg.horizSpeed < p17MatchCfg.horizSpeed * 0.80 && p17PracticeCfg.horizSweet > p17MatchCfg.horizSweet * 1.20, 'Practice pace must be noticeably calmer & wider than Match pace');
  let fb = engine.createDefaultFlowBank();
  assert(fb.meter === engine.DEFAULT_FLOW_METER && fb.bevTokens === 0, 'Default flow bank starts at 30% with 0 banked Bevs');
  const r1 = engine.updateFlowMeter(fb, { type: 'answer_ok', ratio: 0.25, streak: 1 });
  const r2 = engine.updateFlowMeter(r1, { type: 'answer_ok', ratio: 0.25, streak: 2 });
  const r3 = engine.updateFlowMeter(r2, { type: 'answer_ok', ratio: 0.25, streak: 3 });
  const r4 = engine.updateFlowMeter(r3, { type: 'answer_ok', ratio: 0.25, streak: 4 });
  assert(r4.meter === 100 && r4.bevTokens === 1 && r4.flow.tier === 'in_flow', '4 fast right answers in a row reach 100% Zone & bank 1 Bev');
  const w1 = engine.updateFlowMeter(r4, { type: 'wire_miss', severity: 'outside' });
  const w2 = engine.updateFlowMeter(w1, { type: 'wire_miss', severity: 'outside' });
  assert(w1.meter === 93 && w2.meter === 82, `Proportional wire drain should step -7 then -11 (got ${w1.meter}, ${w2.meter})`);
  const worstCfg = engine.applyMathFlowToConfig(p17MatchCfg, engine.flowStateFromMeter(0), {
    nerves: engine.computeMatchDartNerves({ isMatchDart: true, rivalLow: true, missedPrevDouble: true }),
  });
  assert(worstCfg.horizSpeed <= p17MatchCfg.horizSpeed * 1.321, 'Worst-case stacked aim speed must stay capped at <=1.32x');
  const bevCfg = engine.applyMathFlowToConfig(p17MatchCfg, engine.flowStateFromMeter(100), { bevActive: true });
  assert(bevCfg.horizSpeed < p17MatchCfg.horizSpeed * 0.65 && bevCfg.horizSweet > p17MatchCfg.horizSweet * 1.45, 'Zone + Bev Steady Hand must dramatically calm & widen Match 501 bars');
  for (const bevCid of ['bev_voice_banked', 'bev_voice_match_call']) {
    assert(bevCid in voiceManifest.clips, `Phase 17 clip "${bevCid}" missing from manifest`);
  }
  console.log(`PASS: Phase 17 Oche Flow Bar, Practice vs Match Pace, Proportional Drain & Bev in the Bank verified`);
  // Phase 18: Kev "treble" phonics, East End Pub Landlady Bev & Live Touch vs. Desktop Onscreen Instructions
  for (const [cid, entry] of Object.entries(voiceManifest.clips)) {
    assert(!/\btrebble/i.test(entry.text || ''), `Manifest subtitle for ${cid} must keep clean "treble" spelling (not phonetic "trebble")`);
  }
  assert(allAppSource.includes('body.input-touch .kb-hint') && allAppSource.includes('body.input-desktop .touch-only'), 'Missing Touch vs Desktop CSS visibility rules');
  assert(allAppSource.includes('function setInputMode(') && allAppSource.includes('function adaptCopyForInput(') && allAppSource.includes('function kbHint('), 'Missing Touch vs Desktop adaptive copy helpers');
  assert(allAppSource.includes('?v=79'), 'Audio/module cache-buster must be bumped to ?v=79');
  // Touch Precision, Smart Non-Trap Routes & Match Night Pacing (?v=45) assertions
  {
    assert(engine.xyToBed(0, engine.R_DOUBLE_OUT + 0.015, 0, false) === null, 'Strict physical scoring outside R_DOUBLE_OUT must stay null');
    assert(engine.xyToBed(0, engine.R_DOUBLE_IN - 0.05, 0.12, true)?.code === 'D20', 'Touch ring magnet must catch inward D20 rim cleanly');
    assert(engine.xyToBed(0, engine.R_DOUBLE_OUT + 0.10, 0.12, true)?.code === 'D20', 'Touch ring magnet must catch outer D20 rim cleanly');
    assert(engine.xyToBed(0, engine.R_TREBLE_IN - 0.04, 0.12, true)?.code === 'T20', 'Touch ring magnet must widen T20 hit band');
    assert(engine.xyToBed(0, engine.R_INNER_BULL + 0.03, 0.12, true)?.code === 'BULL', 'Touch ring magnet must widen Bull hit band');
    const b50 = engine.BELOW_60_ITEMS.find(x => x.id === 'B60_50_2D');
    assert(b50 && b50.setup.includes('S10'), 'B60_50_2D must include S10 (D20) as a valid optimal setup');
    assert(idxHtml.includes('id="aim-beat-btn"'), '3-Beat <-> 2-Beat quick toggle button must exist in index.html');
    assert(allAppSource.includes('function skipRivalTurnWait(') && allAppSource.includes('function resolveTouchReleaseHit(') && allAppSource.includes('function computeTouchDragOffsetPx('), 'Touch lift-off lock & rival fast-forward helpers must be wired in src/main.mjs');
    assert(allAppSource.includes('isValidAlt') && allAppSource.includes('isValidAltOpen') && allAppSource.includes('instantTwoDartOut'), 'Smart non-trap route acceptance & 2-dart ton-plus finish must be wired in src/main.mjs');
    assert(allAppSource.includes('export const TREV_SUB_TRICK_LINE') && allAppSource.includes('export const TREV_PINT_LINE') && allAppSource.includes('TREV_PINT_LINE, TREV_SUB_TRICK_LINE'), 'TREV_PINT_LINE & TREV_SUB_TRICK_LINE must be exported from cast.mjs and imported in main.mjs');
    assert(allAppSource.includes('state.matchFinishThrow = !!mastery.data.matchFinishThrow;'), 'onReset hook must sync state.matchFinishThrow immediately');
    // Dialogue audit & context-aware Streak vs Throw-Flow (?v=45) assertions
    const castSrc = fs.readFileSync(path.join(ROOT, 'src/ui/cast.mjs'), 'utf8');
    for (const longDemoClip of ['kev_tip_croupier', 'kev_tip_roundhop', 'kev_rule_25', 'kev_rule_30', 'kev_rule_35', 'kev_bogey_stat', 'kev_rule40_43']) {
      assert(!castSrc.includes(`clipId: '${longDemoClip}'`) && !castSrc.includes(`cid: '${longDemoClip}'`), `Long 15-31s demo clip ${longDemoClip} must NOT fire as live bubble clipId in src/ui/cast.mjs`);
    }
    assert(castSrc.includes("clipId: 'streak_3b'") && !castSrc.includes("mood: 'tease',   clipId: 'kev_roast_dad_1'"), 'Streak 3 Kev roast must always follow Trev setup, never standalone');
    assert(castSrc.includes("clipId: 'trev_stick_bev_1'"), 'bev_voice_scold_1 ("Too right he will!") must pair with trev_stick_bev_1 setup');
    assert(idxHtml.includes('id="streak-mode-wrap"') && allAppSource.includes('function isThrowFlowActive('), 'Context-aware Streak vs Throw-Flow HUD slot must be wired');
    // "On the Chalks" (Pub Chalker Mode ?v=45) exhaustive assertions
    {
      const fmtIds = engine.CHALKER_FORMATS.map(f => f.id);
      assert(JSON.stringify(fmtIds) === JSON.stringify(['single', 'bo3', 'ft3', 'bo6', 'ft6']), 'All 5 Chalker match formats must exist');
      const sSingle = engine.createChalkerMatchState({ game: 301, formatId: 'single' });
      sSingle.legsA = 1;
      assert(engine.isChalkerMatchComplete(sSingle).done && engine.isChalkerMatchComplete(sSingle).winnerSide === 'A', 'Single leg completes at 1-0');
      const sBo3 = engine.createChalkerMatchState({ game: 301, formatId: 'bo3' });
      sBo3.legsA = 1; sBo3.legsB = 1;
      assert(!engine.isChalkerMatchComplete(sBo3).done, 'Bo3 must not end at 1-1');
      sBo3.legsB = 2;
      assert(engine.isChalkerMatchComplete(sBo3).winnerSide === 'B', 'Bo3 ends at 1-2');
      const sFt3 = engine.createChalkerMatchState({ game: 501, formatId: 'ft3' });
      sFt3.legsA = 2; sFt3.legsB = 2;
      assert(!engine.isChalkerMatchComplete(sFt3).done, 'First to 3 must not end at 2-2');
      sFt3.legsA = 3;
      assert(engine.isChalkerMatchComplete(sFt3).winnerSide === 'A', 'First to 3 ends at 3-2');
      const sBo6 = engine.createChalkerMatchState({ game: 501, formatId: 'bo6' });
      sBo6.legsA = 3; sBo6.legsB = 3;
      assert(engine.isChalkerMatchComplete(sBo6).done && engine.isChalkerMatchComplete(sBo6).winnerSide === 'DRAW', 'Bo6 supports 3-3 pub draw');
      const sFt6 = engine.createChalkerMatchState({ game: 501, formatId: 'ft6' });
      sFt6.legsA = 5; sFt6.legsB = 5;
      assert(!engine.isChalkerMatchComplete(sFt6).done, 'First to 6 must not end at 5-5');
      sFt6.legsB = 6;
      assert(engine.isChalkerMatchComplete(sFt6).winnerSide === 'B', 'First to 6 ends at 5-6');
      assert(engine.evalChalkerFinishCall(170, true).kind === 'ok_finish', '170 called finish -> ok_finish');
      assert(engine.evalChalkerFinishCall(142, false).kind === 'missed_finish' && !engine.evalChalkerFinishCall(142, false).ok, 'Forgetting to call 142 finish must fail');
      for (const bogey of [169, 168, 166, 165, 163, 162, 159]) {
        assert(engine.evalChalkerFinishCall(bogey, true).kind === 'false_bogey', `Calling bogey ${bogey} a finish -> false_bogey`);
        assert(engine.evalChalkerFinishCall(bogey, false).kind === 'ok_normal', `Plain CALL on bogey ${bogey} -> ok_normal`);
      }
      assert(engine.evalChalkerFinishCall(174, true).kind === 'false_high', 'Calling 174 (>170) a finish -> false_high');
      assert(engine.evalChalkerFinishCall(2, true).kind === 'ok_finish', '2 (D1) called finish -> ok_finish');
      assert(engine.getChalkerGrade({ booted: true, accuracyPct: 90 }).grade === 'F', 'Booted shift -> Grade F');
      assert(engine.getChalkerGrade({ accuracyPct: 98, avgMs: 2800, booted: false, finishesMissed: 0, totalCalls: 12 }).grade === 'S', 'Clean fast shift -> Grade S');
      for (const rid of ['big_dave', 'steady_eddie', 'nervy_nigel', 'treble_hunter', 'pub_shark']) {
        const b = engine.getRivalChalkerBanter(rid, 'forgot_finish', { rem: 142 });
        assert(b.includes('142') && !b.includes('{rem}'), `Rival ${rid} forgot_finish banter must interpolate {rem}`);
      }
      assert(idxHtml.includes('id="chalker-modal-backdrop"') && idxHtml.includes('id="chalker-hud-strip"') && idxHtml.includes('id="np-bust-btn"') && idxHtml.includes('id="np-finish-btn"'), 'Chalker DOM slots missing in index.html');
      assert(fs.readFileSync(path.join(ROOT, 'sw.js'), 'utf8').includes('./src/ui/chalker.mjs'), 'sw.js must precache ./src/ui/chalker.mjs');
      // Playtest regression checks: Mastery persistence, Dismiss lifecycle, Learning-rep exclusion, Streak & N/R guards
      const { MasteryEngine } = await import(pathToFileURL(path.join(ROOT, 'src/game/mastery.mjs')).href);
      const memStore = new Map();
      const prevLS = globalThis.localStorage;
      globalThis.localStorage = {
        getItem: (k) => (memStore.has(k) ? memStore.get(k) : null),
        setItem: (k, v) => { memStore.set(k, String(v)); },
        removeItem: (k) => { memStore.delete(k); },
      };
      try {
        const m1 = new MasteryEngine();
        const afterWin = m1.recordChalkerShift({ accuracyPct: 96, avgMs: 2900, booted: false, pintEarned: true, legsMarked: 2 });
        assert(afterWin.shiftsWon === 1 && afterWin.bestAcc === 96 && afterWin.pintsEarned === 1, 'recordChalkerShift must return updated win stats');
        assert(m1.getChalkerStats().shiftsWon === 1 && m1.getChalkerStats().bestAcc === 96, 'getChalkerStats must reflect recorded Chalker shift immediately (no stale ensureRecords alias!)');
        const m2 = new MasteryEngine();
        const reloaded = m2.getChalkerStats();
        assert(reloaded.shiftsWon === 1 && reloaded.bestAcc === 96 && reloaded.pintsEarned === 1, 'Chalker career stats must persist cleanly across localStorage reload');
        const afterBoot = m2.recordChalkerShift({ accuracyPct: 40, avgMs: 5000, booted: true, pintEarned: false, legsMarked: 0 });
        assert(afterBoot.shiftsWon === 1 && afterBoot.bootedCount === 1 && m2.getChalkerStats().shiftsWon === 1 && m2.getChalkerStats().bootedCount === 1, 'Booted shift must increment bootedCount without wiping shiftsWon/bestAcc');
      } finally {
        globalThis.localStorage = prevLS;
      }
      assert(allAppSource.includes("if (state.chalkerMatch || ch.kind === 'chalker' || state.extraChallenge) return false;"), 'Chalker Mode & Extra Challenges must never fall into untimed Learning Rep mode');
      assert(allAppSource.includes('userDismissed') && allAppSource.includes('state.chalkerMatch.sharpStreak'), 'Chalker modal dismiss & live HUD sharpStreak wiring must exist');
      assert(allAppSource.includes("No skipping on the chalks") && allAppSource.includes("Chalker Rules:"), 'N and R hotkeys must stay safely inside Chalker Mode');
      assert(allAppSource.includes('mergedWallWoodMesh') && fs.readFileSync(path.join(ROOT, 'src/render/lighting.mjs'), 'utf8').includes('normalBias'), 'Left-pan window flicker fix (wall wood castShadow=false & spotlight normalBias) must exist');
      assert(idxHtml.includes('id="chalkpad-canvas"') && fs.readFileSync(path.join(ROOT, 'sw.js'), 'utf8').includes('./src/ui/chalkpad.mjs'), 'Chalk Pad DOM & sw.js precache must be wired');
      // Bev 170 Big Fish ("Here fishy, fishy!") & Trev 26 Weymouth Bed & Breakfast Easter eggs
      assert(castSrc.includes('onBigFish170(') && castSrc.includes("clipId: 'bev_voice_big_fish'") && castSrc.includes('Here fishy, fishy!'), 'Bev 170 Big Fish voice hook must exist');
      assert(castSrc.includes('onBedAndBreakfast26(') && castSrc.includes("clipId: 'trev_weymouth_1'") && castSrc.includes("clipId: 'trev_weymouth_2'") && castSrc.includes('Way-muth'), 'Trev 26 Weymouth voice hooks & phonetic rule must exist');
      for (const cid of [
        'bev_voice_big_fish', 'trev_weymouth_1', 'trev_weymouth_2',
        'trev_alt_handover', 'kev_alt_odd_double', 'kev_alt_bull_risk', 'kev_alt_single_miss', 'kev_alt_fdi_speed', 'kev_alt_wedge_setup',
        'trev_wrong_bed', 'trev_180_bray', 'trev_cant_spake', 'trev_doubles_dough', 'trev_141_nine', 'bev_voice_141_taxi',
        'trev_snakebite', 'trev_kebab_finish', 'trev_shanghai', 'trev_madhouse_out', 'bev_voice_madhouse_kettle',
        'trev_downstairs_t19', 'kev_downstairs_roast', 'trev_tops_debate', 'kev_tops_stats',
        'trev_three_in_bed', 'trev_nelson_111', 'trev_champagne_9', 'bev_voice_chalker_defend', 'kev_g44_greens_demo',
      ]) {
        const mp3 = path.join(ROOT, 'assets', 'trev_voice', `${cid}.mp3`);
        assert(fs.existsSync(mp3) && fs.statSync(mp3).size > 5000, `Voice clip assets/trev_voice/${cid}.mp3 missing or empty`);
      }
      // Alt-route tradeoff analyzer & Trev->Kev handover verification across all 5 categories
      const tOdd = engine.explainAltRouteTradeoff({ score: 90, chosenBed: 'T20', proRoute: ['T18', 'D18'], mode: 'g44' });
      assert(tOdd.reasonKey === 'odd_double' && tOdd.clipId === 'kev_alt_odd_double' && tOdd.kevLine.includes('D15'), '90 via T20->D15 must classify as odd_double');
      const tBull = engine.explainAltRouteTradeoff({ score: 98, chosenBed: 'T16', proRoute: ['T20', 'D19'], mode: 'g44' });
      assert(tBull.reasonKey === 'bull_risk' && tBull.clipId === 'kev_alt_bull_risk' && tBull.kevLine.includes('BULL'), '98 via T16->BULL must classify as bull_risk');
      const tFdi = engine.explainAltRouteTradeoff({ score: 74, chosenBed: 'T18', proRoute: ['T14', 'D16'], mode: 'g44' });
      assert(tFdi.reasonKey === 'fdi_speed' && tFdi.clipId === 'kev_alt_fdi_speed' && tFdi.kevLine.includes('Rule of 30'), '74 via T18->D10 must classify as fdi_speed (Rule of 30)');
      const tWedge = engine.explainAltRouteTradeoff({ score: 48, chosenBed: 'S12', proRoute: ['S16', 'D16'], mode: 'below60' });
      assert(tWedge.reasonKey === 'wedge_setup' && tWedge.clipId === 'kev_alt_wedge_setup', '48 via S12->D18 must classify as wedge_setup');
      const tMiss = engine.explainAltRouteTradeoff({ score: 130, chosenBed: 'T18', proRoute: ['T20'], mode: 'tonplus' });
      assert(tMiss.reasonKey === 'single_miss' && tMiss.clipId === 'kev_alt_single_miss', '130 via T18 alt opener must classify as single_miss');
      const aAlt = engine.audit501Decision(84, 3, engine.parseBedCode('T18'), 140, 'Big Dave', 'D20');
      assert(aAlt && aAlt.grade === 'alt' && aAlt.tradeoff && aAlt.tradeoff.reasonKey === 'odd_double', 'Match Night 501 audit must grade legal non-pro 84->T18 (D15) as non-penalizing alt with odd_double tradeoff');
      const aAlt77 = engine.audit501Decision(77, 3, engine.parseBedCode('T17'), 140, 'Big Dave', 'D20');
      assert(aAlt77 && aAlt77.grade === 'alt' && aAlt77.tradeoff && aAlt77.tradeoff.reasonKey === 'odd_double', 'Match Night 501 audit must grade legal non-pro 77->T17 (D13) as non-penalizing alt with odd_double tradeoff');
      const aAlt76 = engine.audit501Decision(76, 3, engine.parseBedCode('T20'), 131, 'Big Dave', 'D20');
      assert(aAlt76 && aAlt76.grade === 'alt' && aAlt76.tradeoff && aAlt76.tradeoff.reasonKey === 'fdi_speed' && aAlt76.tradeoff.kevLine.includes('T16'), 'Match Night 76->T20 (D8) must grade as non-penalizing alt (fdi_speed explaining T16->D14 Rule of 30)');
      const aPro76 = engine.audit501Decision(76, 3, engine.parseBedCode('T16'), 131, 'Big Dave', 'D20');
      assert(aPro76 && aPro76.grade === 'great' && aPro76.tag === 'RULE OF 30', 'Match Night 76->T16 must grade as great RULE OF 30');
      const aAlt82 = engine.audit501Decision(82, 3, engine.parseBedCode('BULL'), 140, 'Big Dave', 'D20');
      assert(aAlt82 && aAlt82.grade === 'alt' && aAlt82.tradeoff && aAlt82.tradeoff.reasonKey === 'bull_risk', 'Match Night 82->BULL (D16) must grade as non-penalizing alt with bull_risk tradeoff');
      assert(castSrc.includes('onAltRouteHandover(') && castSrc.includes('isAltHandoverActive(') && castSrc.includes("clipId: 'trev_alt_handover'"), 'Trev->Kev alt-route handover & active-guard must be wired in cast.mjs');
      // Chalk Pad handwriting recognizer verification (digits 0-9 + multi-digit pub scores)
      const chalkpad = await import(pathToFileURL(path.join(ROOT, 'src/ui/chalkpad.mjs')).href);
      const mkStroke = (pts, ox = 0, oy = 0, sx = 52, sy = 74) => pts.map(([x, y]) => ({ x: ox + x * sx, y: oy + y * sy }));
      const testSamples = [
        ['1', [mkStroke([[0.5, 0.08], [0.5, 0.92]], 20, 10)]],
        ['2', [mkStroke([[0.20, 0.22], [0.50, 0.08], [0.80, 0.24], [0.52, 0.62], [0.16, 0.92], [0.86, 0.92]], 20, 10)]],
        ['4', [mkStroke([[0.26, 0.10], [0.22, 0.56], [0.86, 0.56]], 20, 10), mkStroke([[0.66, 0.10], [0.66, 0.92]], 20, 10)]],
        ['7', [mkStroke([[0.16, 0.10], [0.84, 0.10], [0.56, 0.52], [0.36, 0.92]], 20, 10)]],
        ['141', [
          mkStroke([[0.5, 0.08], [0.5, 0.92]], 10, 10),
          mkStroke([[0.26, 0.10], [0.22, 0.56], [0.86, 0.56]], 82, 10),
          mkStroke([[0.66, 0.10], [0.66, 0.92]], 82, 10),
          mkStroke([[0.5, 0.08], [0.5, 0.92]], 154, 10),
        ]],
      ];
      for (const [want, strokes] of testSamples) {
        const res = chalkpad.recognizeChalkNumber(strokes);
        assert(res.text === want, `Chalk Pad recognizer expected "${want}", got "${res.text}"`);
      }
      // Step 2: Finish-circle gesture detection on Chalk Pad (circles 141, NEVER false-triggers on normal 140!)
      const ovalLoop = (cx, cy, rx, ry, n = 24) => Array.from({ length: n + 1 }, (_, i) => {
        const a = (i / n) * Math.PI * 2;
        return { x: cx + Math.cos(a) * rx, y: cy + Math.sin(a) * ry };
      });
      const strokes140 = [
        mkStroke([[0.5, 0.08], [0.5, 0.92]], 10, 10),
        mkStroke([[0.26, 0.10], [0.22, 0.56], [0.86, 0.56]], 78, 10),
        mkStroke([[0.66, 0.10], [0.66, 0.92]], 78, 10),
        ovalLoop(172, 47, 22, 32),
      ];
      const res140 = chalkpad.recognizeChalkNumber(strokes140, { maxDigits: 3, detectCircle: true });
      assert(!res140.finishCircled && res140.text === '140', `Normal 140 must NOT false-trigger finish circle (got text=${res140.text}, circled=${res140.finishCircled})`);
      const strokes141Circled = [...testSamples[4][1], ovalLoop(108, 48, 104, 48)];
      const res141C = chalkpad.recognizeChalkNumber(strokes141Circled, { maxDigits: 3, detectCircle: true });
      assert(res141C.finishCircled && res141C.text === '141', `Circled 141 must detect finishCircled=true & text="141" (got text=${res141C.text}, circled=${res141C.finishCircled})`);
      // Step 1 & 2: Wing-Docked Mobile Landscape, Finish Circling & Golden 44 Wall Chart / Recall Exam assertions
      assert(idxHtml.includes('viewport-fit=cover') && idxHtml.includes('id="land-mini-slate"') && idxHtml.includes('id="g44-modal-backdrop"') && idxHtml.includes('id="g44-chart-pill"'), 'Mobile landscape viewport-fit, mini-slate & Golden 44 modal DOM missing');
      const cssTxt = fs.readFileSync(path.join(ROOT, 'assets/oche.css'), 'utf8');
      assert(cssTxt.includes('body.phone-landscape .hud-top') && cssTxt.includes('env(safe-area-inset-left)') && cssTxt.includes('.lms-rem.finish-circled'), 'Wing-Docked mobile landscape CSS Grid & circled mini-slate styles missing');
      assert(allAppSource.includes("querySelectorAll('.np-key[data-k]')"), 'Keypad click handler must scope strictly to .np-key[data-k] so Chalk Pad buttons never append undefined');
      assert(allAppSource.includes('isPhoneLandscapeViewport') && allAppSource.includes('drawChalkCircle') && allAppSource.includes('checkWrongBedNeighbour'), 'Main.mjs mobile landscape, 3D finish circle & wrong-bed helper missing');
      assert(engine.isLiveFinishScore(170) && engine.isLiveFinishScore(141) && engine.isLiveFinishScore(2), 'Live finish scores 170/141/2 must be true');
      for (const b of [171, 169, 168, 166, 165, 163, 162, 159, 1, 0]) {
        assert(!engine.isLiveFinishScore(b), `Non-finish / bogey ${b} must NOT be circled as live finish`);
      }
      const famScores = engine.GOLDEN_44_FAMILIES.flatMap(f => f.scores);
      assert(famScores.length === 44 && new Set(famScores).size === 44, `GOLDEN_44_FAMILIES must cover all 44 unique scores (got ${famScores.length})`);
      for (const it of engine.GOLDEN_44) {
        assert(famScores.includes(it.score), `GOLDEN_44 score ${it.score} missing from GOLDEN_44_FAMILIES`);
      }
      const exFull = engine.createGolden44ExamState({ mode: 'full44', rng: engine.createSeededRng(11) });
      const exQ15 = engine.createGolden44ExamState({ mode: 'quick15', rng: engine.createSeededRng(11) });
      const exRed = engine.createGolden44ExamState({ mode: 'family', familyId: 'red', rng: engine.createSeededRng(11) });
      assert(exFull.queue.length === 44 && new Set(exFull.queue).size === 44, 'Full 44 exam must queue 44 unique scores');
      assert(exQ15.queue.length === 15 && exRed.queue.length === 5, 'Quick 15 and Red 5 exam queue counts must match');
      const gRep = engine.gradeGolden44Exam(exFull.queue.map((s, idx) => ({ score: s, familyId: engine.getGolden44FamilyId(s), ok: true, alt: idx < 2, ms: 2100 })));
      assert(gRep.perfect44 && gRep.grade === 'S' && gRep.proCount === 42 && gRep.altCount === 2 && gRep.byFamily.length === 6, 'gradeGolden44Exam 44/44 report check failed');
      assert(engine.KEV_BOARD_DEMOS.kev_tip_g44_greens && engine.getKevDemoForContext({ kind: 'g44', item: engine.G44_BY_SCORE[77] }, 'LEVEL_6') === 'kev_tip_g44_greens', 'Kev Green Shortcuts & 71/77 demo routing check failed');
      // Step 4: Pro Darts Lore & "Wrong bed, don't tell 'em!" wiring checks
      for (const fn of ['onWrongBedNeighbour(', 'on180Bray(', 'onCantSpake(', 'onDoublesForDough(', 'onNineDarter141(', 'onSnakebiteSwitch(', 'onKebabFinish(', 'onShanghai(', 'onMadhouseEscape(', 'onDownstairsCoverT19(', 'onTopsDebate(', 'onThreeInABed(', 'onNelson111(', 'onChampagneBreakfast9(', 'onBevDefendChalker(']) {
        assert(castSrc.includes(fn), `Cast Pro Darts trigger ${fn} missing from cast.mjs`);
      }
      assert(castSrc.includes("Wrong bed, don't tell 'em!"), 'Trev "Wrong bed, don\'t tell \'em!" copy missing from cast.mjs');
    }
  }
  // Part 2: Deterministic Daily Pub Challenge + Shareable Scorecard + Offline PWA Service Worker (sw.js) assertions
  {
    const d1a = engine.buildDailyPubChallenge('2026-12-03');
    const d1b = engine.buildDailyPubChallenge('2026-12-03');
    const d2  = engine.buildDailyPubChallenge('2026-12-04');
    assert(d1a.shots.length === 8 && d1a.dayNumber === engine.getDailyChallengeNumber('2026-12-03'), 'Daily Pub Challenge must build 8 shots with valid dayNumber');
    assert(JSON.stringify(d1a) === JSON.stringify(d1b), 'Daily Pub Challenge must be 100% deterministic for identical dateKey');
    assert(JSON.stringify(d1a.shots) !== JSON.stringify(d2.shots), 'Different dates must produce different Daily Pub Challenge boards');
    const s1 = engine.updateDailyStreak(null, { dateKey: '2026-12-02', score: 7, total: 8, tiles: ['green','green','green','amber','green','green','red','green'], avgMs: 2400 });
    assert(s1.streak === 1 && s1.bestStreak === 1 && !s1.isPracticeReplay, 'First daily completion starts 1-day streak');
    const s2 = engine.updateDailyStreak(s1, { dateKey: '2026-12-03', score: 8, total: 8, tiles: Array(8).fill('green'), avgMs: 2100 });
    assert(s2.streak === 2 && s2.bestStreak === 2 && !s2.isPracticeReplay, 'Consecutive day increments streak to 2');
    const sReplay = engine.updateDailyStreak(s2, { dateKey: '2026-12-03', score: 3, total: 8, tiles: Array(8).fill('red'), avgMs: 5000 });
    assert(sReplay.isPracticeReplay && sReplay.streak === 2 && sReplay.history['2026-12-03'].score === 8, 'Same-day replay must not overwrite official Daily score or inflate streak');
    const share = engine.formatDailyShareText({ dateKey: '2026-12-03', dayNumber: d1a.dayNumber, tiles: ['green','amber','red','green','green','green','green','green'], score: 7, total: 8, avgMs: 2350, streak: 2 });
    assert(share.includes('OCHE LIGHT') && share.includes('🟩🟨🟥🟩🟩🟩🟩🟩') && share.includes('7/8') && share.includes('2-Day Streak'), 'Shareable scorecard text format check');
    const swPath = path.join(ROOT, 'sw.js');
    assert(fs.existsSync(swPath), 'Offline PWA Service Worker sw.js must exist in repo root');
    execFileSync(process.execPath, ['--check', swPath], { stdio: 'pipe' });
    const swTxt = fs.readFileSync(swPath, 'utf8');
    assert(swTxt.includes("CACHE_TAG = 'v=79'") && swTxt.includes('./src/ui/daily.mjs') && swTxt.includes('./src/ui/real-oche.mjs') && swTxt.includes('./src/ui/golden44.mjs'), 'sw.js cache version & core module precache list must match ?v=79');
    assert(idxHtml.includes('id="daily-result-backdrop"') && allAppSource.includes("navigator.serviceWorker.register('./sw.js'"), 'Daily scorecard modal & sw.js registration must be wired');
  }
  // Part 3: 5 Rival Pub-Coaster Portraits + Real-World Oche Companion ("At the Real Board") exhaustive assertions
  for (const rid of ['big_dave', 'steady_eddie', 'nervy_nigel', 'treble_hunter', 'pub_shark']) {
    const rp = path.join(ROOT, 'assets', 'rivals', `${rid}.webp`);
    assert(fs.existsSync(rp) && fs.statSync(rp).size > 10000, `Part 3A rival portrait assets/rivals/${rid}.webp missing or too small`);
    assert(bots.BOT_PROFILES[rid] && bots.BOT_PROFILES[rid].portrait && bots.BOT_PROFILES[rid].portrait.includes(`rivals/${rid}.webp`), `BOT_PROFILES[${rid}] must declare portrait path`);
  }
  assert(idxHtml.includes('id="real-oche-backdrop"') && idxHtml.includes('id="levelup-rival-img"') && allAppSource.includes('openRealOcheCompanion'), 'Part 3 Real-Board Oche Companion & rival coaster hooks missing');
  // Exhaustive 2..189 x 1..3 darts x D20/D16/D18 verification (1,692 combinations!)
  for (let sc = 2; sc <= 189; sc++) {
    for (const dl of [1, 2, 3]) {
      for (const fav of ['D20', 'D16', 'D18']) {
        const adv = engine.getRealOcheAdvice(sc, dl, fav);
        assert(adv && adv.score === sc && adv.dartsLeft === dl && adv.badge && adv.headline && adv.cue && Array.isArray(adv.route) && adv.route.length >= 1, `getRealOcheAdvice(${sc}, ${dl}, ${fav}) invalid`);
        for (const bedCode of adv.route) {
          assert(engine.parseBedCode(bedCode), `getRealOcheAdvice(${sc}, ${dl}, ${fav}) emitted invalid bed "${bedCode}"`);
        }
        if (adv.category === 'checkout_1d' || adv.category === 'checkout_2d' || adv.category === 'checkout_3d') {
          const sum = adv.route.reduce((s, c) => s + engine.bedValue(c), 0);
          assert(sum === sc, `getRealOcheAdvice(${sc}, ${dl}, ${fav}) checkout route ${adv.route.join('+')} sums to ${sum} != ${sc}`);
        }
      }
    }
  }
  assert(engine.getRealOcheAdvice(188, 1, 'D20').route[0] === 'S18' && /25/.test(engine.getRealOcheAdvice(188, 1, 'D20').trapWarning || ''), 'Real Oche 188 1d -> S18 + 25 trap');
  assert(engine.getRealOcheAdvice(129, 3, 'D20').route[0] === 'T19', 'Real Oche 129 3d -> T19');
  assert(engine.getRealOcheAdvice(107, 3, 'D20').route[0] === 'T19' && engine.getRealOcheAdvice(107, 3, 'D20').trapWarning, 'Real Oche 107 3d -> T19 + splash trap');
  assert(engine.getRealOcheAdvice(68, 1, 'D20').route[0] === 'T16' && engine.getRealOcheAdvice(66, 1, 'D20').route[0] === 'T10', 'Real Oche 68 1d -> T16 (D10) & 66 1d -> T10 (D18) FDI abandonment');
  assert(engine.getRealOcheAdvice(49, 2, 'D16').route.join(',') === 'S17,D16' && engine.getRealOcheAdvice(49, 2, 'D20').route.join(',') === 'S9,D20', 'Real Oche 49 adapts to favDouble');
  assert(engine.getRealOcheAdvice(50, 1, 'D20').route[0] === 'BULL', 'Real Oche 50 1d -> BULL');
  // Strict outer double-wire physics regression: HI on Tops (D20) MUST score MISS (0), never fake D20 checkout!
  assert(engine.xyToBed(0, engine.R_DOUBLE_OUT + 0.015) === null, 'xyToBed must score r > R_DOUBLE_OUT strictly as null (MISS)');
  assert(engine.xyToBed(0, engine.R_DOUBLE_OUT + 0.03, 0.05)?.code === 'D20', 'xyToBed clickPad=0.05 preserves generous click picking on D20');
  {
    const d20 = engine.parseBedCode('D20');
    const xy20 = engine.bedToXY('D20');
    const cfgRelaxed = engine.applyBedAimProfile(
      engine.applyMathFlowToConfig(engine.multiAxisConfigForDifficulty('relaxed'), engine.flowStateFromMeter(100), { bevActive: true }),
      d20, xy20
    );
    const fG = { zone: 'green', speedMult: 0.9, zoneMult: 1.2, jitter: 0.015 };
    const hiMiss = engine.computeMultiAxisDrop(d20, xy20, fG, 0, 0.34, cfgRelaxed, true, { x: 0, y: -0.04 });
    assert(hiMiss.bed.code === 'MISS' && hiMiss.bed.value === 0, `Amber-HI on Tops D20 must MISS (0) even with downward jitter (got ${hiMiss.bed.code} at y=${hiMiss.y.toFixed(3)})`);
  }
  // Aim consistency regression: 25 dead-center/corners NEVER false-BULL, Singles safe & calmer, 360-deg D/T fairness, unified allowMiss & corridor bounds
  {
    const b25 = engine.parseBedCode('25');
    const bBull = engine.parseBedCode('BULL');
    const t20 = engine.parseBedCode('T20');
    const s20 = engine.parseBedCode('S20');
    const baseLeague = engine.multiAxisConfigForDifficulty('league', 'match');
    const cfgS20 = engine.applyBedAimProfile(baseLeague, s20, { x: 0, y: 1.325 });
    const cfgT20 = engine.applyBedAimProfile(baseLeague, t20, engine.bedToXY('T20'));
    const cfg25  = engine.applyBedAimProfile(baseLeague, b25, { x: 0, y: 0.15 });
    const cfgBull = engine.applyBedAimProfile(baseLeague, bBull, { x: 0, y: 0 });
    assert(cfgS20.horizSpeed < cfgT20.horizSpeed && cfgS20.horizSweet > cfgT20.horizSweet * 1.25, 'Fat single must be calmer & visibly wider than T20');
    assert(cfg25.horizSpeed < cfgBull.horizSpeed && cfg25.horizSweet > cfgBull.horizSweet, 'Outer Bull 25 must be calmer & wider than Inner Bull 50');
    const fG = engine.evaluateFocusBeat(0.05, baseLeague);
    // 25 annulus: every angle 0..360 deg at center and all 4 Green+Green corners MUST score 25 (never accidental BULL!)
    for (let deg = 0; deg < 360; deg += 30) {
      const rad = (deg * Math.PI) / 180;
      const click25 = { x: Math.sin(rad) * 0.15, y: Math.cos(rad) * 0.15 };
      const cDrop = engine.computeMultiAxisDrop(b25, click25, fG, 0, 0, cfg25, true);
      assert(cDrop.bed.code === '25', `25 dead-center at ${deg}deg must score 25 (got ${cDrop.bed.code})`);
      for (const sx of [-0.92, 0.92]) {
        for (const sy of [-0.92, 0.92]) {
          const cr = engine.computeMultiAxisDrop(b25, click25, fG, sx * cfg25.horizSweet, sy * cfg25.vertSweet, cfg25, true);
          assert(cr.bed.code === '25', `25 Green+Green corner at ${deg}deg must score 25 (got ${cr.bed.code})`);
        }
      }
    }
    // BULL dead-center and diagonal Green+Green corner MUST score BULL
    assert(engine.computeMultiAxisDrop(bBull, { x: 0, y: 0 }, fG, 0, 0, cfgBull, true).bed.code === 'BULL', 'BULL center must score BULL');
    assert(engine.computeMultiAxisDrop(bBull, { x: 0, y: 0 }, fG, cfgBull.horizSweet * 0.92, cfgBull.vertSweet * 0.92, cfgBull, true).bed.code === 'BULL', 'BULL Green+Green corner must score BULL');
    // Singles: Outer (near treble wire r=1.14) and Inner (r=0.55) ALL 4 Green+Green corners MUST stay strictly in S{sec}
    for (const sec of engine.SECTORS) {
      const idx = engine.SECTOR_INDEX[sec];
      const th = idx * (Math.PI / 10);
      const bS = engine.parseBedCode('S' + sec);
      const osNear = { x: Math.sin(th) * 1.14, y: Math.cos(th) * 1.14 };
      const isMid  = { x: Math.sin(th) * 0.55, y: Math.cos(th) * 0.55 };
      const cOS = engine.applyBedAimProfile(baseLeague, { ...bS, sub: 'OS' }, osNear);
      const cIS = engine.applyBedAimProfile(baseLeague, { ...bS, sub: 'IS' }, isMid);
      for (const sx of [-0.9, 0.9]) {
        for (const sy of [-0.9, 0.9]) {
          const dOS = engine.computeMultiAxisDrop({ ...bS, sub: 'OS' }, osNear, fG, sx * cOS.horizSweet, sy * cOS.vertSweet, cOS, true);
          const dIS = engine.computeMultiAxisDrop({ ...bS, sub: 'IS' }, isMid,  fG, sx * cIS.horizSweet, sy * cIS.vertSweet, cIS, true);
          assert(dOS.bed.code === 'S' + sec, `Outer single near treble wire Green+Green (${sx},${sy}) failed on S${sec} (got ${dOS.bed.code})`);
          assert(dIS.bed.code === 'S' + sec, `Inner single Green+Green (${sx},${sy}) failed on S${sec} (got ${dIS.bed.code})`);
        }
      }
    }
    assert(allAppSource.includes('function aimModeAllowsOutsideMiss(') && allAppSource.includes('getEffectiveCorridorBounds('), 'UI must share aimModeAllowsOutsideMiss & getEffectiveCorridorBounds with engine');
  }
  assert(fs.existsSync(path.join(ROOT, 'manifest.webmanifest')) && fs.existsSync(path.join(ROOT, 'assets', 'favicon.svg')) && fs.existsSync(path.join(ROOT, 'assets', 'icon-192.png')), 'Stage 2.5 Launch Kit (manifest.webmanifest, favicon.svg, icon-192.png) must exist');
  assert(allAppSource.includes('mergeStaticGeometries') && allAppSource.includes('createPubLightingRig') && allAppSource.includes('VENUE_MOODS'), 'Stage 2 geometry merging, PubPMREM & 4 Venue Moods must be wired');
  assert(fs.existsSync(path.join(ROOT, 'main-ref', 'OCHE_HERO.png')), 'Stage 2 locked Master Art Anchor main-ref/OCHE_HERO.png must exist');
  for (const ch of ['trev', 'bev', 'kev']) {
    for (const ex of ['neutral', 'proud', 'tease', 'hype']) {
      const cp = path.join(ROOT, 'assets', 'cast', `${ch}_${ex}.webp`);
      assert(fs.existsSync(cp) && fs.statSync(cp).size > 10000, `Stage 2 cast cutout assets/cast/${ch}_${ex}.webp missing or too small`);
    }
  }
  for (const removedId of ['pace-btn', 'rules-btn', 'skip-btn', 'ledger-btn', 'help-btn', 'rank-pill', 'avg-ms', 'tier-badge', 'mfinish-pill', 'voice-pill', 'trev-voice-btn']) {
    assert(!idxHtml.includes(`id="${removedId}"`), `Stage 1.4 HUD Declutter: redundant chrome #${removedId} should stay off main viewport HTML`);
  }
  assert(allAppSource.includes('STAGE_STEPUP_CALLS') && allAppSource.includes('function announceSubStageStepUp('), 'Stage 1.3 unified Level 3-8 step-up announcements must be wired');
  assert(allAppSource.includes('function launchQuickMatch(') && allAppSource.includes('getPubPaceGrade') && allAppSource.includes('playZoneSurge') && allAppSource.includes('playStumperConquered'), 'Stage 1.3 mid-career 301 payoff, Pub Speedometer, Zone Surge & Stumper Conquered hooks must be wired');
  for (const stepCid of ['kev_l3_step_throw', 'kev_l4_step_throw', 'kev_l4_step_flow', 'kev_l5_step_playbook', 'kev_l5_step_all', 'kev_l6_step_reds', 'kev_l6_step_3035', 'kev_l6_step_full', 'kev_l7_step_bridges', 'kev_l7_step_two19', 'kev_l8_step_audit', 'kev_l8_step_bogey']) {
    assert(stepCid in voiceManifest.clips, `Stage 1.3 Kev step-up clip "${stepCid}" missing from manifest`);
  }
  assert(idxHtml.includes('id="visit-dart-pills"'), 'Missing #visit-dart-pills landed dart readability strip');
  const fanned2T19 = engine.layoutVisitDartCoords(['T19', 'T19', 'D19']);
  assert(fanned2T19.length === 3 && Math.hypot(fanned2T19[0].x - fanned2T19[1].x, fanned2T19[0].y - fanned2T19[1].y) >= 0.12, 'layoutVisitDartCoords must visibly separate 2x T19 darts (>=0.12 units apart)');
  assert(engine.xyToBed(fanned2T19[0].x, fanned2T19[0].y)?.code === 'T19' && engine.xyToBed(fanned2T19[1].x, fanned2T19[1].y)?.code === 'T19', 'Fanned 2x T19 darts must stay cleanly inside T19 wires');
  assert(fanned2T19[0].yawBias < 0 && fanned2T19[1].yawBias > 0, 'Fanned 2x T19 darts must carry opposing yawBias to separate flights');
  // Level 3 Part-by-Part Croupier & Level 4 3-Part Bridge-to-100 Chalkboard assertions
  const mk20 = engine.MARKING_ITEMS.find(m => m.id === 'MK_20_4X');
  const mk19 = engine.MARKING_ITEMS.find(m => m.id === 'MK_19_4X');
  const mk18 = engine.MARKING_ITEMS.find(m => m.id === 'MK_18_4X');
  assert(mk20 && mk20.total === 80 && mk20.darts.length === 2 && mk20.cat === 'anchor2', 'Level 3 Part 1 must include T20+S20=80 2-dart anchor');
  assert(mk19 && mk19.total === 76 && mk18 && mk18.total === 72, 'Level 3 Part 1 must include T19+S19=76 & T18+S18=72 2-dart anchors');
  const pairInfo = engine.getMarkingPairInfo(engine.MARKING_ITEMS.find(m => m.id === 'MK_A3_19_7'));
  assert(pairInfo && pairInfo.pairSum === 76 && pairInfo.thirdDart === 'S7' && pairInfo.total === 83, 'Level 3 Part 2 getMarkingPairInfo must split T19+S19 (76) + S7 = 83');
  const br217 = engine.buildSubtractionChunk(217, 63);
  assert(br217.canBridge100 && br217.carryOver === 37 && br217.hopMid === 117 && br217.expected === 154 && br217.bridgeSteps.length === 3, 'Level 4 3-Part Bridge-to-100 must solve 217-63 via 37 -> 117 -> 154');
  assert(engine.KEV_BOARD_DEMOS.kev_tip_roundhop && engine.KEV_BOARD_DEMOS.kev_tip_roundhop.practice.numSteps.length === 3, 'Kev Level 4 chalkboard demo kev_tip_roundhop must have 3 interactive numSteps');
  assert(engine.KEV_BOARD_DEMOS.kev_tip_croupier && engine.KEV_BOARD_DEMOS.kev_tip_croupier.practice.numSteps.length === 3, 'Kev Level 3 chalkboard demo kev_tip_croupier must have 3 interactive numSteps');
  assert(engine.getKevDemoForContext({ kind: 'countdown301' }, 'LEVEL_4') === 'kev_tip_roundhop', 'Level 4 Kev context demo must route to kev_tip_roundhop');
  assert(allAppSource.includes('window.__OCHE_PERF__'), 'Missing lightweight window.__OCHE_PERF__ 60fps & draw-call telemetry');
  // Stage 1: Golden Rule (player-facing only), 301/301 DI/501, Visible Bot Flow & Unlockable Classic Challenges
  assert(!idxHtml.includes('id="trev-hd-btn"'), 'Golden Rule: legacy #trev-hd-btn dev button must be removed from HTML');
  const mainTxt = fs.readFileSync(path.join(ROOT, 'src', 'main.mjs'), 'utf8');
  assert(!mainTxt.includes('Qwen3-TTS') && !mainTxt.includes('Kokoro-82M'), 'Golden Rule: zero AI/TTS plumbing strings allowed in player-facing drawer UI');
  const diMiss = engine.resolveMatchDart(301, engine.parseBedCode('T20'), { doubleIn: true, isIn: false });
  assert(diMiss.ignoredNotIn && diMiss.newScore === 301 && !diMiss.doubledIn, '301 Double In must ignore non-double opener');
  const diHit = engine.resolveMatchDart(301, engine.parseBedCode('D20'), { doubleIn: true, isIn: false });
  assert(diHit.doubledIn && diHit.newScore === 261, '301 Double In D20 opens & subtracts 40 -> 261');
  const b27 = engine.stepBobs27Dart(engine.createBobs27State(), engine.parseBedCode('D1'));
  assert(b27.score === 29 && b27.hitsInVisit === 1 && b27.hit === true, 'Bobs 27 D1 hit adds 2 -> 29');
  const c40 = engine.stepCatch40Dart(engine.createCatch40State({ sprintCount: 5, scores: [64] }), engine.parseBedCode('T16'));
  assert(c40.rem === 16, 'Catch 40 64 -> T16 leaves 16');
  const c121 = engine.stepClimb121Dart(engine.createClimb121State(), engine.parseBedCode('T20'));
  assert(c121.rem === 61 && c121.dartsLeft === 8, '121 Climb T20 leaves 61 (8 darts left)');
  const cfgTxt = fs.readFileSync(path.join(ROOT, 'src', 'game', 'config.mjs'), 'utf8');
  assert(cfgTxt.includes("title: \"Bob's 27\"") && cfgTxt.includes("title: 'Catch 40'") && cfgTxt.includes("title: '121 Climb'"), 'EXTRA_CHALLENGES entries must define explicit titles');
  const v301di = bots.simulateBotMatchVisit(bots.BOT_PROFILES.pub_shark, { startScore: 301, rivalScore: 301, doubleIn: true, isIn: false, botFlow: 50, rng: engine.createSeededRng(7) });
  assert(typeof v301di.botFlowAfter === 'number' && typeof v301di.isInAfter === 'boolean', 'Bot Match Visit must track visible Bot Flow & Double-In status');
  console.log(`PASS: Stage 1 Golden Rule, 301/301 DI/501, Visible Bot Flow, Bobs27/Catch40/121 & ?v=20 normalized audio verified`);
  console.log(`PASS: Phase 16 Kev Watch->Try It! (${demoIds.length} interactive 3D demos, D20/D16/D18 below-60 routing) & Phase 14 6-Step Trev Tutorial verified`);
  console.log(`PASS: East London Pub Family voice pack (${clipIds.length} MP3 clips: Trev, ${bevClips.length} Bev + ${kevClips.length} Kev clips, ${usedClipIds.length} wired refs)`);
  console.log('PASS: Curriculum, auditor, 3-beat physics, subtraction method, maths-flow, FDI outer-ring & Phase 6 mechanics assertions (all green)');

  // 4. Smoke test all 5 physics bots
  const rng = engine.createSeededRng(42);
  for (const id of bots.BOT_IDS) {
    const visit = bots.simulateBot501Visit(bots.BOT_PROFILES[id], { startScore: 501, rivalScore: 501, rng });
    assert(visit.throws.length >= 1 && visit.throws.length <= 3, `Bot ${id} visit dart count`);
  }
  console.log(`PASS: All ${bots.BOT_IDS.length} real-physics bots simulated cleanly`);

  // 5. Local static HTTP server check (gracefully degrades to direct static-asset verification in socket-restricted sandboxes)
  let server = null;
  try {
    const started = await startStaticServer();
    server = started.server;
    const baseUrl = started.baseUrl;
    for (const urlPath of ['/index.html', '/oche_light.html', '/src/engine.mjs', '/src/bots.mjs']) {
      const resp = await fetch(baseUrl + urlPath);
      assert(resp.status === 200, `HTTP ${resp.status} for ${urlPath}`);
      const txt = await resp.text();
      assert(txt.length > 500, `Empty body for ${urlPath}`);
    }
    console.log(`PASS: Static HTTP checks at ${baseUrl} (200 OK on all entry & module files)`);

    // 6. Optional Playwright headless check if available
    try {
      const pw = await import('playwright');
      const browser = await pw.chromium.launch({ headless: true });
      const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
      const errors = [];
      page.on('console', msg => { if (msg.type() === 'error') errors.push(msg.text()); });
      page.on('pageerror', err => errors.push(err.message));
      await page.goto(baseUrl + '/index.html', { waitUntil: 'domcontentloaded', timeout: 15000 });
      await page.waitForTimeout(1500);
      await browser.close();
      assert(errors.length === 0, `Playwright console/page errors: ${errors.join(' | ')}`);
      console.log('PASS: Playwright headless Chromium load check (0 console/page errors)');
    } catch (pwErr) {
      if (pwErr && /Cannot find package|ERR_MODULE_NOT_FOUND/.test(String(pwErr.message || pwErr))) {
        console.log('INFO: Playwright not installed locally — HTTP + ES module + DOM/script checks passed.');
      } else {
        throw pwErr;
      }
    }
  } catch (netErr) {
    const code = (netErr && (netErr.code || (netErr.cause && netErr.cause.code))) || '';
    if (code === 'EPERM' || code === 'EACCES') {
      for (const rel of ['index.html', 'oche_light.html', 'src/engine.mjs', 'src/bots.mjs']) {
        const full = path.join(ROOT, rel);
        assert(fs.existsSync(full) && fs.statSync(full).size > 500, `Missing static asset: ${rel}`);
      }
      console.log('PASS: Static asset & ES-module checks passed (loopback sockets restricted in sandbox).');
    } else {
      throw netErr;
    }
  } finally {
    if (server) server.close();
  }
  // Mobile WebGL Black-Texture Recovery & Sleep-Timer Guard (?v=50) assertions
  {
    const texSrc = fs.readFileSync(path.join(ROOT, 'src/render/textures.mjs'), 'utf8');
    const lightSrc = fs.readFileSync(path.join(ROOT, 'src/render/lighting.mjs'), 'utf8');
    const mainSrc = fs.readFileSync(path.join(ROOT, 'src/main.mjs'), 'utf8');
    assert(texSrc.includes('willReadFrequently: true') && texSrc.includes('export function recoverAllProceduralTextures') && texSrc.includes('export function verifyCanvasNonBlank'), 'textures.mjs must use CPU-backed willReadFrequently 2D canvases and export procedural texture recovery');
    assert(lightSrc.includes('function rebuildPMREM()') && lightSrc.includes('rebuildPMREM,'), 'lighting.mjs must expose rebuildPMREM() for WebGL context-restore recovery');
    assert(mainSrc.includes("addEventListener('webglcontextlost'") && mainSrc.includes("addEventListener('webglcontextrestored'"), 'main.mjs must handle webglcontextlost and webglcontextrestored');
    assert(mainSrc.includes("addEventListener('visibilitychange'") && mainSrc.includes("addEventListener('pageshow'") && mainSrc.includes('function rebaseTimersAfterSleep('), 'main.mjs must handle visibilitychange/pageshow recovery and rebase sleep timers');
    assert(mainSrc.includes('function supportsHalfFloatRenderTarget(') && mainSrc.includes('FRAMEBUFFER_COMPLETE') && mainSrc.includes('SLATE_TEX_H = 1024') && mainSrc.includes('PLAQUE_TEX_W'), 'main.mjs must feature-check HalfFloat FBOs, verify FBO completeness, and use pure Power-Of-Two textures');
    console.log('PASS: Mobile WebGL texture recovery, POT sizing, FBO fallback & sleep-timer guard (?v=50) verified');
  }
  // Adaptive Staircase Placement, Progressive Level Locking, Tiered Match Circuit & Multi-Beat Trial Nudging (?v=52)
  {
    // 1. Pure Beginner (misses L1 -> drops to L0 -> misses L0 -> exits in 2 shots at LEVEL_0!)
    const plBeg = engine.createAdaptivePlacementState();
    assert(plBeg.currentRung === 1, 'Adaptive placement must start at rung 1 (Level 1 Doubles)');
    engine.stepAdaptivePlacement(plBeg, { correct: false, ms: 4000, gateMs: 3200 });
    assert(!plBeg.done && plBeg.currentRung === 0, 'Missing rung 1 must step down gently to rung 0');
    engine.stepAdaptivePlacement(plBeg, { correct: false, ms: 5000, gateMs: 7000 });
    assert(plBeg.done && plBeg.placedStage === 'LEVEL_0' && plBeg.passedStages.length === 0 && plBeg.shotsTaken === 2, 'Pure beginner must exit cleanly in 2 shots at LEVEL_0');

    // 2. Knows Board Only (misses L1 -> passes L0 -> retries L1 -> misses -> LEVEL_1 with L0 credited!)
    const plL1 = engine.createAdaptivePlacementState();
    engine.stepAdaptivePlacement(plL1, { correct: false, ms: 3000, gateMs: 3200 });
    engine.stepAdaptivePlacement(plL1, { correct: true, ms: 2000, gateMs: 7000 });
    assert(!plL1.done && plL1.currentRung === 1, 'Passing L0 after L1 miss must offer 1 confirmation retry at L1');
    engine.stepAdaptivePlacement(plL1, { correct: false, ms: 3500, gateMs: 3200 });
    assert(plL1.done && plL1.placedStage === 'LEVEL_1' && plL1.passedStages.join(',') === 'LEVEL_0', 'Knows-board player must place at LEVEL_1 with LEVEL_0 credited');

    // 3. Pub Regular (fast L1 -> L3 -> L5 -> misses L7 -> backtracks L6 -> misses L6 twice -> LEVEL_6!)
    const plReg = engine.createAdaptivePlacementState();
    engine.stepAdaptivePlacement(plReg, { correct: true, ms: 1600, gateMs: 3200 }); // L1 fast -> L3
    assert(plReg.currentRung === 3, 'Fast L1 pass should leap to L3');
    engine.stepAdaptivePlacement(plReg, { correct: true, ms: 4200, gateMs: 9000 }); // L3 fast -> L5
    assert(plReg.currentRung === 5, 'Fast L3 pass should leap to L5');
    engine.stepAdaptivePlacement(plReg, { correct: true, ms: 2000, gateMs: 4200 }); // L5 fast -> L7
    assert(plReg.currentRung === 7, 'Fast L5 pass should leap to L7');
    engine.stepAdaptivePlacement(plReg, { correct: false, ms: 3800, gateMs: 5000 }); // miss L7 -> backtrack L6
    assert(!plReg.done && plReg.currentRung === 6, 'Missing jumped rung L7 must backtrack to L6');
    engine.stepAdaptivePlacement(plReg, { correct: false, ms: 4000, gateMs: 4400 }); // 1st miss L6 -> retry L6
    assert(!plReg.done && plReg.currentRung === 6, 'First L6 miss offers 1 fair retry');
    engine.stepAdaptivePlacement(plReg, { correct: false, ms: 4100, gateMs: 4400 }); // 2nd miss L6 -> lock LEVEL_6!
    assert(plReg.done && plReg.placedStage === 'LEVEL_6' && plReg.passedStages.length === 6, `Pub Regular should place at LEVEL_6 with 6 passed rungs, got ${plReg.placedStage}`);

    // 4. County Ace (passes L1 -> L3 -> L5 -> L7 -> L8 -> confirms L6 -> LEVEL_9!)
    const plAce = engine.createAdaptivePlacementState();
    let guard = 0;
    while (!plAce.done && guard++ < 12) {
      engine.stepAdaptivePlacement(plAce, { correct: true, ms: 1500, gateMs: 4000 });
    }
    assert(plAce.done && plAce.placedStage === 'LEVEL_9' && plAce.passedStages.length === 9 && plAce.shotsTaken <= 8, `County Ace must place at LEVEL_9 in <=8 shots, got ${plAce.placedStage} in ${plAce.shotsTaken}`);

    // 5. MasteryEngine Progressive Gating, 1★ Placed Credit, Tiered Match Circuit, Legacy Migration & Free Roam
    const store = {};
    const prevLS = globalThis.localStorage;
    globalThis.localStorage = {
      getItem: (k) => (k in store ? store[k] : null),
      setItem: (k, v) => { store[k] = String(v); },
      removeItem: (k) => { delete store[k]; },
    };
    try {
      const { MasteryEngine } = await import('../src/game/mastery.mjs');
      const m = new MasteryEngine();
      assert(m.isStageUnlocked('LEVEL_0') && !m.isStageUnlocked('LEVEL_1') && !m.isStageUnlocked('LEVEL_9'), 'Fresh progressive save must unlock only LEVEL_0');
      assert(!m.isMatchGameUnlocked('301') && !m.isRivalUnlocked('big_dave'), 'Match Night 301 & Big Dave must lock until Level 4 cleared');

      // Apply Placement at LEVEL_6 (L0..L5 get 1★ Placed credit!)
      m.applyPlacementResult({ placedStage: 'LEVEL_6', passedStages: ['LEVEL_0', 'LEVEL_1', 'LEVEL_2', 'LEVEL_3', 'LEVEL_4', 'LEVEL_5'] });
      assert(m.getStars('LEVEL_0') === 1 && m.getStars('LEVEL_5') === 1 && m.isStagePlaced('LEVEL_5'), 'Placed levels below edge must receive 1★ + Placed tag');
      assert(m.isStageUnlocked('LEVEL_6') && !m.isStageUnlocked('LEVEL_7'), 'LEVEL_6 must unlock while LEVEL_7 stays locked');
      assert(m.isStageUnlocked('LEVEL_9') && m.isMatchGameUnlocked('301') && m.isMatchGameUnlocked('301di') && !m.isMatchGameUnlocked('501'), 'Placement at L6 unlocks 301 & 301di (L4/L5) while keeping 501 locked behind L6 Trial');
      assert(m.isRivalUnlocked('big_dave') && m.isRivalUnlocked('steady_eddie') && !m.isRivalUnlocked('nervy_nigel'), 'Tiered Rival Wall unlocks Big Dave & Steady Eddie at L6 placement');
      assert(m.isChallengeUnlocked('bobs27') && !m.isChallengeUnlocked('catch40'), '1★ Placed on L1 unlocks Bob\'s 27 immediately while Catch 40 awaits L6 Trial');

      // Upgrading Placed level to 2★ via real Trial clears Placed flag & unlocks next level!
      m.awardStars('LEVEL_6', 2);
      assert(m.isStageUnlocked('LEVEL_7') && m.isMatchGameUnlocked('501') && m.isRivalUnlocked('nervy_nigel'), 'Passing LEVEL_6 Trial unlocks LEVEL_7, 501 Match Night & Nervy Nigel');
      m.awardStars('LEVEL_5', 2);
      assert(!m.isStagePlaced('LEVEL_5') && m.getStars('LEVEL_5') === 2, 'Upgrading a Placed level to 2★ clears Placed tag');

      // Free Roam Settings override opens everything
      m.setCareerMode('free_roam');
      assert(m.isStageUnlocked('LEVEL_8') && m.isRivalUnlocked('pub_shark') && m.isMatchGameUnlocked('501') && m.isChallengeUnlocked('climb121'), 'Free Roam must unlock all stages, formats, rivals & Extra Challenges');
      m.setCareerMode('progressive');
      assert(!m.isStageUnlocked('LEVEL_8') && !m.isRivalUnlocked('pub_shark') && !m.isChallengeUnlocked('climb121'), 'Switching back to Progressive restores lock gates');

      // Legacy save migration never locks returning players out of levels they already reached!
      store['oche_light_mastery_v1'] = JSON.stringify({ levelPips: { LEVEL_6: 8 }, levelStars: { LEVEL_5: 1 }, lastStage: 'LEVEL_6' });
      const mLegacy = new MasteryEngine();
      assert(mLegacy.isStageUnlocked('LEVEL_6') && mLegacy.data.migratedProgressiveV1, 'Legacy save migration must keep already-reached LEVEL_6 unlocked');
    } finally {
      if (prevLS === undefined) delete globalThis.localStorage;
      else globalThis.localStorage = prevLS;
    }

    // 6. UI / Nudge / Jump-Ahead / Bev Shield wiring checks
    const mainSrc = fs.readFileSync(path.join(ROOT, 'src/main.mjs'), 'utf8');
    const cssSrc = fs.readFileSync(path.join(ROOT, 'assets/oche.css'), 'utf8');
    assert(mainSrc.includes('function openLockedStageModal(') && mainSrc.includes('function openLockedMatchModal(') && mainSrc.includes('function promptTrialCallUp('), 'main.mjs must wire locked modals, Jump-Ahead test-out & Pip 8 Trial Call-Up');
    assert(mainSrc.includes('BEV SAVED THE TRIAL!') && mainSrc.includes('data-careermode') && mainSrc.includes('fb-inline-cta'), 'main.mjs must wire Bev Trial Shield, Free Roam Settings toggle & inline feedback Trial CTA');
    assert(cssSrc.includes('.trial-cta.urgent-nudge') && cssSrc.includes('.stage-card.locked') && cssSrc.includes('.rival-wall-card.locked') && cssSrc.includes('.fb-inline-cta'), 'oche.css must style pulsing Trial beacon, locked cards & inline Trial CTA');
    assert(mainSrc.includes('isNoHintAssessment') && mainSrc.includes("getDartSetSpec('bev_leopard')") && mainSrc.includes("state.stage !== 'CALIBRATION' && !(state.g44Exam && state.g44Exam.active)"), 'Placement Check must stay zero-hint/zero-FDI-demo and Armory unlock must use bev_leopard.starsNeeded (18★)');
    console.log('PASS: Adaptive staircase placement (4 archetypes), progressive locks, 1★ Placed, tiered Match Circuit, legacy migration & Trial nudges (?v=53) verified');
  }

  // Coach Trev's 3-Beat Aiming System Clinic (20 -> 19 -> 18 -> Bullseye) (?v=55)
  {
    const intro = engine.TREV_THEATER_LESSONS.AIM_3BEAT_INTRO;
    assert(intro && intro.speaker === 'trev' && intro.clipId === 'trev_3beat_intro', 'AIM_3BEAT_INTRO theater lesson must exist with trev_3beat_intro clip');
    assert(Array.isArray(intro.cards) && intro.cards.length === 3, 'AIM_3BEAT_INTRO must explain all 3 beats in 3 cards');
    assert(intro.ctaLabel && intro.skipLabel, 'AIM_3BEAT_INTRO must include CTA & Skip labels');

    const steps = engine.TREV_3BEAT_CLINIC_STEPS;
    assert(Array.isArray(steps) && steps.length === 4, 'TREV_3BEAT_CLINIC_STEPS must have 4 practice targets');
    assert(
      steps.map(s => s.code).join(',') === 'T20,T19,T18,BULL',
      `TREV_3BEAT_CLINIC_STEPS must target T20,T19,T18,BULL in order, got ${steps.map(s => s.code).join(',')}`
    );

    // Verify all 6 new Trev studio MP3s exist in manifest.json AND on disk
    const clinicClips = ['trev_3beat_intro', 'trev_3beat_t20', 'trev_3beat_t19', 'trev_3beat_t18', 'trev_3beat_bull', 'trev_3beat_done'];
    for (const cid of clinicClips) {
      assert(cid in voiceManifest.clips, `3-Beat Clinic clip "${cid}" missing from assets/trev_voice/manifest.json`);
      const mp3Path = path.join(ROOT, 'assets', 'trev_voice', `${cid}.mp3`);
      assert(fs.existsSync(mp3Path) && fs.statSync(mp3Path).size > 8000, `3-Beat Clinic MP3 missing or empty: ${cid}.mp3`);
    }

    // Verify throw grading across exact, outer bull close, same-sector line, drift & red-focus tip
    const gExactT20 = engine.grade3BeatClinicThrow(steps[0], { bed: { code: 'T20', sector: 20, ring: 'T' } }, 'green');
    assert(gExactT20.grade === 'exact' && gExactT20.landedCode === 'T20', 'Exact T20 clinic throw must grade as exact');
    const gLineS20 = engine.grade3BeatClinicThrow(steps[0], { bed: { code: 'S20', sector: 20, ring: 'S' } }, 'green');
    assert(gLineS20.grade === 'line' && gLineS20.landedCode === 'S20', 'Same-sector S20 on T20 target must grade as line');
    const gDriftRed = engine.grade3BeatClinicThrow(steps[1], { bed: { code: 'S7', sector: 7, ring: 'S' } }, 'red');
    assert(gDriftRed.grade === 'drift' && /red/i.test(gDriftRed.feedback), 'Snatched red-focus drift must explain Beat 1 red focus effect');
    const gOuterBull = engine.grade3BeatClinicThrow(steps[3], { bed: { code: 'OBULL', sector: 25, ring: 'OBULL' } }, 'green');
    assert(gOuterBull.grade === 'close' && gOuterBull.landedCode === '25', 'Outer Bull on Bullseye clinic throw must grade as close (25)');
    const gExactBull = engine.grade3BeatClinicThrow(steps[3], { bed: { code: 'BULL', sector: 25, ring: 'BULL' } }, 'green');
    assert(gExactBull.grade === 'exact' && gExactBull.landedCode === 'BULL', 'Inner Bull on Bullseye clinic throw must grade as exact');

    // Verify seen3BeatClinic persistence & reset in MasteryEngine
    const { MasteryEngine } = await import('../src/game/mastery.mjs');
    const prevLS = globalThis.localStorage;
    const store = {};
    globalThis.localStorage = {
      getItem: (k) => (k in store ? store[k] : null),
      setItem: (k, v) => { store[k] = String(v); },
      removeItem: (k) => { delete store[k]; },
    };
    try {
      const m = new MasteryEngine();
      assert(m.data.seen3BeatClinic === false, 'Fresh MasteryEngine must default seen3BeatClinic to false');
      m.data.seen3BeatClinic = true;
      m.save();
      const m2 = new MasteryEngine();
      assert(m2.data.seen3BeatClinic === true, 'seen3BeatClinic must persist across MasteryEngine reload');
      m2.reset();
      assert(m2.data.seen3BeatClinic === false, 'MasteryEngine.reset() must clear seen3BeatClinic back to false');
    } finally {
      if (prevLS === undefined) delete globalThis.localStorage;
      else globalThis.localStorage = prevLS;
    }

    // Verify first-encounter interception + replay entry points in src/main.mjs
    const mainSrc = fs.readFileSync(path.join(ROOT, 'src/main.mjs'), 'utf8');
    assert(mainSrc.includes('!mastery.data.seen3BeatClinic') && mainSrc.includes('open3BeatIntroTheater({ mode, bed, rawXY, finishCtx })'), 'startAimGauge must intercept first live throw with Coach Trev 3-Beat Intro Theater');
    assert(mainSrc.includes('function start3BeatClinic(') && mainSrc.includes('function finish3BeatClinic(') && mainSrc.includes('function stop3BeatClinic('), 'main.mjs must implement start/finish/stop 3-Beat Clinic lifecycle');
    assert(mainSrc.includes('data-arcade="clinic3beat"') && mainSrc.includes('id="ht-clinic3beat"'), '3-Beat Clinic replay must be wired in Challenges, Settings & How to Play');
    console.log('PASS: Coach Trev 3-Beat Aiming Clinic (Intro Theater, 20·19·18·Bull throws, 6 MP3s, grading & persistence ?v=55) verified');
  }

  // Phase B (?v=56): Cast Pacing, Staggered Unlocks, Zero Audio/Text Mismatches & Per-Beat Kev Demos
  {
    // 1. Only LEVEL_3 plays Trev's Proud-Dad introLead (never repeated 6 times!)
    const introLeads = Object.entries(engine.TREV_THEATER_LESSONS).filter(([, l]) => Boolean(l.introLead)).map(([k]) => k);
    assert(JSON.stringify(introLeads) === JSON.stringify(['LEVEL_3']), `Only LEVEL_3 should have Trev introLead (got ${introLeads.join(', ')})`);
    assert(!engine.TREV_THEATER_LESSONS.LEVEL_1.banter && !engine.TREV_THEATER_LESSONS.LEVEL_2.banter, 'Levels 1-2 Theater must stay solo Coach Trev with no premature Kev pile-up');
    assert(!engine.KEV_DEMO_GROUPS.LEVEL_4.some(d => d.id === 'kev_bogey_stat'), 'Bogey demo must live in LEVEL_8, not LEVEL_4');

    // 2. All 12 long Kev demos have per-beat short clips wired cleanly
    const splitIds = Object.keys(engine.KEV_DEMO_BEAT_CLIPS);
    assert(splitIds.length === 12, `Expected 12 per-beat Kev demos (got ${splitIds.length})`);
    for (const did of splitIds) {
      const demo = engine.KEV_BOARD_DEMOS[did];
      assert(demo && demo.perBeatAudio === true, `Demo ${did} must set perBeatAudio=true`);
      for (const beat of demo.beats) {
        assert(beat.clipId && beat.clipId in voiceManifest.clips, `Per-beat clip "${beat.clipId}" for ${did} missing in manifest.json`);
        assert(typeof beat.sayText === 'string' && beat.sayText.length > 8, `Per-beat sayText missing on ${did}/${beat.clipId}`);
      }
    }

    // 3. New Trev pace/slump clips & cast pacing / audio guards wired cleanly
    for (const cid of ['trev_suggest_slower', 'trev_suggest_faster', 'trev_slump_calm']) {
      assert(cid in voiceManifest.clips, `Missing Phase B Trev clip "${cid}" in manifest.json`);
    }
    const castSrc = fs.readFileSync(path.join(ROOT, 'src/ui/cast.mjs'), 'utf8');
    const mixSrc = fs.readFileSync(path.join(ROOT, 'src/audio/mix.mjs'), 'utf8');
    const mainSrc = fs.readFileSync(path.join(ROOT, 'src/main.mjs'), 'utf8');
    assert(castSrc.includes('canUseKev()') && castSrc.includes('canUseBev()') && castSrc.includes('_canFireRoutineChatter('), 'cast.mjs must implement staggered cast gates & routine chatter cooldown');
    assert(castSrc.includes("clipId: 'trev_suggest_slower'") && castSrc.includes("clipId: 'trev_suggest_faster'") && castSrc.includes("clipId: 'trev_slump_calm'"), 'cast.mjs must wire exact pace & L0-L4 slump clips (no bell_1/streak_3a mismatch)');
    assert(mixSrc.includes('this._voicePlaySeq'), 'mix.mjs playVoiceBuffer must guard against cold-unlock double playback');
    assert(mainSrc.includes('function playKevDemoBeatAudio(') && mainSrc.includes('demo.perBeatAudio'), 'main.mjs must implement per-beat Kev demo audio sequencing');
    console.log('PASS: Phase B Cast Pacing, Staggered Debuts, Per-Beat Kev Demos & Whisper-Verified Voice Pack (?v=56) verified');
  }

  // Phase C (?v=57): Learning Ladder, Main-Ladder Chalker Shifts I/II, Progressive Mini-Chalking, Leitner First Pint & Cold Retrieval
  {
    const { CAREER_CHALKER_SHIFTS, CAREER_CHALKER_IDS } = await import('../src/game/config.mjs');
    const { MasteryEngine } = await import('../src/game/mastery.mjs');

    // 1. Chalker Shift I (L1-L4: no bogey/finish penalties) vs Chalker Shift II (League 501: full finish & bogey rules)
    assert(CAREER_CHALKER_IDS.length === 2 && CAREER_CHALKER_SHIFTS.CHALKER_301 && CAREER_CHALKER_SHIFTS.CHALKER_501, 'CAREER_CHALKER_SHIFTS must define CHALKER_301 and CHALKER_501');
    assert(CAREER_CHALKER_SHIFTS.CHALKER_301.enforceFinishCalls === false && CAREER_CHALKER_SHIFTS.CHALKER_501.enforceFinishCalls === true, 'Shift I must disable bogey/finish penalties; Shift II must enforce them');
    const s1Fin = engine.evalChalkerFinishCall(84, false, { enforceFinishCalls: false });
    assert(s1Fin.ok === true && s1Fin.kind === 'preview_finish', 'Shift I must preview finishes without penalizing');
    const s1Bogey = engine.evalChalkerFinishCall(168, false, { enforceFinishCalls: false });
    assert(s1Bogey.ok === true && s1Bogey.kind === 'ok_normal', 'Shift I must not penalize on bogeys');
    const s2Miss = engine.evalChalkerFinishCall(84, false, { enforceFinishCalls: true });
    assert(s2Miss.ok === false && s2Miss.kind === 'missed_finish', 'Shift II must catch uncalled live finishes');
    const s2Bogey = engine.evalChalkerFinishCall(168, true, { enforceFinishCalls: true });
    assert(s2Bogey.ok === false && s2Bogey.kind === 'false_bogey', 'Shift II must catch false bogey calls');
    assert(engine.chalkerGradeToStars('S') === 3 && engine.chalkerGradeToStars('A') === 2 && engine.chalkerGradeToStars('B') === 1 && engine.chalkerGradeToStars('F') === 0, 'chalkerGradeToStars mapping check');

    // 2. Positive-only Leitner calendar spacing (1d -> 3d -> 7d -> 21d)
    const t0 = 1700000000000;
    const b1 = engine.advanceLeitnerBox(0, { correct: true }, t0);
    const b2 = engine.advanceLeitnerBox(b1.box, { correct: true }, t0);
    const b3 = engine.advanceLeitnerBox(b2.box, { correct: true }, t0);
    const b4 = engine.advanceLeitnerBox(b3.box, { correct: true }, t0);
    const bMiss = engine.advanceLeitnerBox(b4.box, { correct: false }, t0);
    assert(b1.intervalDays === 1 && b2.intervalDays === 3 && b3.intervalDays === 7 && b4.intervalDays === 21 && bMiss.box === 0, 'Leitner calendar intervals must be 1d -> 3d -> 7d -> 21d (miss -> box 0)');

    // 3. MasteryEngine career chalker unlock chain + zero star decay + First Pint Warm-Up
    const prevLS = globalThis.localStorage;
    const store = {};
    globalThis.localStorage = {
      getItem: (k) => (k in store ? store[k] : null),
      setItem: (k, v) => { store[k] = String(v); },
      removeItem: (k) => { delete store[k]; },
    };
    try {
      const m = new MasteryEngine();
      assert(m.maxCareerStars() === 36, `maxCareerStars() must be 36 (got ${m.maxCareerStars()})`);
      assert(!m.isChalkerShiftUnlocked('CHALKER_301'), 'CHALKER_301 should start locked in progressive mode');
      m.awardStars('LEVEL_0', 1); m.awardStars('LEVEL_1', 1); m.awardStars('LEVEL_2', 1); m.awardStars('LEVEL_3', 1); m.awardStars('LEVEL_4', 2);
      assert(m.isChalkerShiftUnlocked('CHALKER_301'), 'Clearing LEVEL_4 must unlock CHALKER_301');
      assert(m.isStageUnlocked('LEVEL_9'), 'Clearing LEVEL_4 must unlock Match Night 301');
      assert(!m.isStageUnlocked('LEVEL_5'), 'LEVEL_5 should wait for CHALKER_301 (or Test Out) in fresh progressive mode');
      m.awardStars('CHALKER_301', 3);
      assert(m.isStageUnlocked('LEVEL_5'), 'Clearing CHALKER_301 must unlock LEVEL_5');
      const starsBeforeMiss = m.totalStars();
      m.record('T14', false, 4500, false, 3000);
      assert(m.totalStars() === starsBeforeMiss, 'Missing a review item must NEVER decay earned Brass Stars');
      assert(m.getDueReviewCount() >= 1, 'Missed item must enter positive-only Leitner due queue');
      const fp1 = m.recordFirstPintWarmUp('2026-12-06', { bonusXp: 50 });
      const fp2 = m.recordFirstPintWarmUp('2026-12-06', { bonusXp: 50 });
      assert(fp1.firstToday === true && fp1.xpBonus === 50 && fp2.firstToday === false && fp2.xpBonus === 0, 'First Pint bonus must fire once per calendar day');
    } finally {
      if (prevLS === undefined) delete globalThis.localStorage;
      else globalThis.localStorage = prevLS;
    }

    // 4. Phase C studio voice clips & UK English manifest hygiene + main.mjs hooks
    for (const cid of ['trev_chalker_301_intro', 'trev_chalker_501_intro', 'kev_desirable_diff', 'kev_lesson_l5_below60', 'kev_lesson_l7_bridges']) {
      assert(cid in voiceManifest.clips, `Missing Phase C clip "${cid}" in manifest.json`);
      const txt = voiceManifest.clips[cid].text || '';
      assert(!/\btrebble\b|\bocky\b/i.test(txt), `Manifest subtitle for ${cid} must use UK English spelling (not phonetic): ${txt}`);
    }
    const mainSrc = fs.readFileSync(path.join(ROOT, 'src/main.mjs'), 'utf8');
    assert(mainSrc.includes('startCareerChalkerShift(') && mainSrc.includes('data-careerchalk='), 'Career Drawer must render and wire Chalker Shifts I & II');
    assert(mainSrc.includes('miniChalkRival') && mainSrc.includes('pickPubCurveballForStage('), 'main.mjs must wire progressive mini-chalking & 25% Pub Curveballs');
    assert(mainSrc.includes('isColdDiscrimination') && mainSrc.includes('delayedHintMs'), 'main.mjs must wire L6 unlabelled cold discrimination & 2.5s delayed retrieval');
    assert(mainSrc.includes('function finishWarmUpRun(') && mainSrc.includes('Attack Your Bottleneck'), 'main.mjs must wire First Pint Warm-Up & Post-Match/Trial Bottleneck CTA');
    assert(mainSrc.includes('const enforceChalkFinish = !state.chalkerMatch || state.chalkerMatch.enforceFinishCalls !== false;') && mainSrc.includes("'FIRST PINT WARM-UP'"), 'main.mjs must keep Auto-Call active below 179 in Shift I and render 5-pip First Pint slate');

    // 5. ?v=62 Voice QA (Trev stutter dedupe + younger Bev) & Chalkboard Input Hardening
    const voicesSrc = fs.readFileSync(path.join(ROOT, 'src/audio/voices.mjs'), 'utf8');
    assert(voicesSrc.includes('lastPlayedId') && voicesSrc.includes('forceReplay'), 'StudioClipEngine must guard rapid duplicate clipId re-triggers while supporting explicit forceReplay');
    const cpMod = await import('../src/ui/chalkpad.mjs');
    // Verify narrow oval '0' is recognized cleanly as 0 (not 1/4) both standalone and inside 10/60/180
    const narrowZero = [[
      { x: 50, y: 14 }, { x: 42, y: 26 }, { x: 40, y: 52 }, { x: 42, y: 78 },
      { x: 50, y: 88 }, { x: 58, y: 78 }, { x: 60, y: 52 }, { x: 58, y: 26 }, { x: 50, y: 14 },
    ]];
    const nzRes = cpMod.recognizeDigitCluster(narrowZero);
    assert(nzRes && nzRes.digit === 0, `Narrow oval 0 must recognize as 0 (got ${nzRes?.digit})`);
    // Verify tiny stray tap dot before '10' is ignored and does NOT false-trigger finish circle
    const speckAndTen = [
      [{ x: 4, y: 18 }, { x: 6, y: 20 }], // tiny accidental tap speck
      [{ x: 24, y: 14 }, { x: 24, y: 88 }], // '1'
      narrowZero[0].map(p => ({ x: p.x + 16, y: p.y })), // narrow '0'
    ];
    const tenRes = cpMod.recognizeChalkNumber(speckAndTen, { maxDigits: 3, detectCircle: true });
    assert(tenRes.text === '10' && !tenRes.finishCircled, `Stray speck + narrow 10 must read "10" with finishCircled=false (got ${tenRes.text}, circled=${tenRes.finishCircled})`);
    assert(mainSrc.includes('chalkPadDrillMode') && mainSrc.includes('if (chalkPad && chalkPad.hasStrokes()) chalkPad.clear({ silent: true });'), 'main.mjs must clear stale canvas strokes on keyboard typing and support optional Chalk Slate toggle across numeric inputs');

    // 6. ?v=62 Studio-Dry Cockney Bev Overhaul, Zero Sentence-Mixing & Clean Vocal Bus
    const mixSrc = fs.readFileSync(path.join(ROOT, 'src/audio/mix.mjs'), 'utf8');
    assert(!mixSrc.includes('slap.delayTime.value = 0.026'), 'ensureVoiceBus must NOT apply legacy 26ms comb-filter slapback delay to studio voices');
    const castSrc = fs.readFileSync(path.join(ROOT, 'src/ui/cast.mjs'), 'utf8');
    assert(castSrc.includes("clipId.startsWith('bev_reply_')"), 'inferSpeaker must recognize bev_reply_* clips as Bev');
    assert(mainSrc.includes("clipId: 'bev_voice_chalker_warn'") && mainSrc.includes("clipId: 'bev_voice_trial_shield'") && mainSrc.includes("bev_voice_banked_nudge"), 'main.mjs must wire dedicated Bev clips for Chalker patience warning, Trial Shield, and Banked Bev nudge (zero mismatched sentences)');

    // 7. ?v=62 Smooth Constant-Glide Aiming, Anisotropic Grouping, True Adaptive Aim & On-Board 3D Sight-Rail
    assert(Math.abs(engine.sampleAimWave(0)) < 1e-9 && Math.abs(engine.sampleAimWave(Math.PI / 2) - 1) < 1e-6, 'sampleAimWave must map 0->0 and pi/2->1');
    const centerSlope = (engine.sampleAimWave(0.01) - engine.sampleAimWave(-0.01)) / 0.02;
    assert(centerSlope > 0.55 && centerSlope < 0.70, `sampleAimWave must glide steadily across center sweet spot without sin() velocity spike (slope=${centerSlope.toFixed(3)})`);
    const adaptLow = engine.multiAxisConfigForDifficulty('adaptive', 'match', 0.0);
    const adaptMid = engine.multiAxisConfigForDifficulty('adaptive', 'match', 0.5);
    const adaptHi  = engine.multiAxisConfigForDifficulty('adaptive', 'match', 1.0);
    assert(adaptLow.horizSpeed < adaptMid.horizSpeed && adaptMid.horizSpeed < adaptHi.horizSpeed, 'Adaptive aiming must interpolate speeds continuously from Relaxed -> League -> Pro');
    assert(adaptLow.horizSweet > adaptMid.horizSweet && adaptMid.horizSweet > adaptHi.horizSweet, 'Adaptive aiming must interpolate sweet-spot width continuously across skill [0,1]');
    const upAim = engine.updateAdaptiveAim(engine.DEFAULT_ADAPTIVE_AIM, { aimedBed: engine.parseBedCode('T20'), landedBed: engine.parseBedCode('T20'), zone: 'green' });
    const dnAim = engine.updateAdaptiveAim(engine.DEFAULT_ADAPTIVE_AIM, { aimedBed: engine.parseBedCode('T20'), landedBed: engine.parseBedCode('S5'), zone: 'red' });
    assert(upAim.skill > engine.DEFAULT_ADAPTIVE_AIM.skill && dnAim.skill < engine.DEFAULT_ADAPTIVE_AIM.skill, 'updateAdaptiveAim must nudge skill up on treble hits and down on wide misses');
    const rngAim = engine.createSeededRng(42);
    const t20b = engine.parseBedCode('T20');
    let sumAbsX = 0, sumAbsY = 0;
    for (let i = 0; i < 400; i++) {
      const g = engine.sampleDartGrouping(t20b, { sigmaMult: 1.0 }, adaptMid, 0, 0, rngAim);
      sumAbsX += Math.abs(g.x); sumAbsY += Math.abs(g.y);
    }
    assert(sumAbsX < sumAbsY * 0.65, `Anisotropic grouping on T20 must hold horizontal line tighter than vertical release arc (|dx|=${(sumAbsX/400).toFixed(4)}, |dy|=${(sumAbsY/400).toFixed(4)})`);
    assert(mainSrc.includes('sampleAimWave(aimGauge.phase)') && mainSrc.includes('aimHorizGuide') && mainSrc.includes('mastery.recordAdaptiveThrow('), 'main.mjs must wire sampleAimWave, 3D on-board aimHorizGuide sight-rail & adaptive throw tracking');

    // 8. ?v=64 Sequential Mardle & STTP Oche Pullback & Release (Wide 5/1 Sway, 2-Pass Arc, Honest Dispersion, Diagnosis & Switch Friction)
    assert(Math.abs(engine.sampleOcheReleaseV(0) - 1) < 1e-6, 'Oche early release (arcT=0) must fly HIGH (+1)');
    assert(Math.abs(engine.sampleOcheReleaseV(0.5)) < 1e-6, 'Oche Pass-1 sweet release (arcT=0.5) must fly LEVEL (0)');
    assert(Math.abs(engine.sampleOcheReleaseV(1) + 1) < 1e-6, 'Oche late release (arcT=1) must drop LOW (-1)');
    assert(Math.abs(engine.sampleOcheReleaseV(1.5)) < 1e-6, 'Oche Pass-2 rebound sweet release (arcT=1.5) must also pass cleanly through LEVEL (0)');
    assert(engine.sampleOcheReleaseV(0.25) > engine.sampleOcheReleaseV(0.5) && engine.sampleOcheReleaseV(0.5) > engine.sampleOcheReleaseV(0.75), 'Oche Pass-1 release curve must decrease monotonically from HIGH to LOW');
    const ocheSlope = (engine.sampleOcheReleaseV(0.49) - engine.sampleOcheReleaseV(0.51)) / 0.02;
    assert(ocheSlope > 1.35 && ocheSlope < 1.55, `Oche release window must glide 28% calmer at center sweet spot (slope=${ocheSlope.toFixed(3)})`);
    const pClean = engine.evaluateOchePause(0.72, 0.50);
    const pPass2 = engine.evaluateOchePause(0.72, 1.50);
    const pRush  = engine.evaluateOchePause(0.40, 0.04);
    const pOver  = engine.evaluateOchePause(0.80, 2.15);
    assert(pClean.zone === 'green' && pPass2.zone === 'green' && pRush.zone === 'amber' && pOver.zone === 'red', 'STTP drawback pause must grade Pass1/Pass2=green, Rushed=amber, Over-held(>2.02)=red');
    const r1 = engine.evaluateOcheRhythm(0, 1000, 0);
    const r2 = engine.evaluateOcheRhythm(1000, 2400, 0);
    const r3 = engine.evaluateOcheRhythm(2400, 3850, r2.intervalMs);
    const rFast = engine.evaluateOcheRhythm(1000, 1350, 0);
    const rStop = engine.evaluateOcheRhythm(1000, 6200, 1400);
    assert(r1.streak === 0 && r2.streak === 1 && r2.label === 'IN RHYTHM' && r2.swayMult < 1 && r2.windowMult > 1, 'Dart 2 in natural tempo must grant IN RHYTHM bonus');
    assert(r3.streak === 2 && r3.label === 'LOCKED GROOVE' && r3.swayMult < r2.swayMult && r3.windowMult > r2.windowMult, 'Dart 3 matching cadence must upgrade to LOCKED GROOVE');
    assert(rFast.streak === 0 && rFast.label === 'RUSHED' && rStop.streak === 0, 'Frantic mash (<620ms) or stop-start pause (>3600ms) must not grant rhythm bonus');
    const ocLow = engine.ocheConfigForDifficulty(adaptLow);
    const ocHi  = engine.ocheConfigForDifficulty(adaptHi);
    assert(ocLow.swayAmp >= 0.72 && ocHi.swayAmp >= 0.85, `Wide horizontal sway must genuinely cross 5/1 wires at all tiers (low=${ocLow.swayAmp}, hi=${ocHi.swayAmp})`);
    assert(ocLow.swayAmp < ocHi.swayAmp && ocLow.releaseArcSec > ocHi.releaseArcSec, 'ocheConfigForDifficulty must scale sway up and arc duration faster from Relaxed -> Pro');
    // Verify wide sway actually crosses into 5 & 1 on T20!
    const wideLeftDrop  = engine.computeMultiAxisDrop(t20b, engine.bedToXY('T20'), pClean, -ocLow.swayAmp, 0, adaptLow, true);
    const wideRightDrop = engine.computeMultiAxisDrop(t20b, engine.bedToXY('T20'), pClean,  ocLow.swayAmp, 0, adaptLow, true);
    assert(wideLeftDrop.bed.sector === 5 && wideRightDrop.bed.sector === 1, `Uncorrected sway peaks on T20 must genuinely cross into sectors 5 and 1 (got L=${wideLeftDrop.bed.code}, R=${wideRightDrop.bed.code})`);
    // Verify strict ring-clamped honest dispersion
    const dispSpec = engine.computeOcheDispersionRadius(t20b, pClean, adaptMid, 0, 0);
    const rngDisp = engine.createSeededRng(777);
    for (let i = 0; i < 300; i++) {
      const g = engine.sampleDartGrouping(t20b, pClean, adaptMid, 0, 0, rngDisp);
      assert(Math.hypot(g.x, g.y) <= dispSpec.rMax + 1e-6, 'sampleDartGrouping must strictly stay inside visible dispersion ring rMax');
    }
    // Verify post-throw diagnosis & board-plane switch friction
    const dLeft = engine.diagnoseOcheThrow({ aimedBed: t20b, landedBed: engine.parseBedCode('S5'), horizU: -0.65, vertV: 0.02, cfg: adaptMid, focusRes: pClean, pullNorm: 0.8, arcT: 0.5, sides: { left: '5', right: '1' } });
    const dLow  = engine.diagnoseOcheThrow({ aimedBed: t20b, landedBed: engine.parseBedCode('S20'), horizU: 0.02, vertV: -0.55, cfg: adaptMid, focusRes: pClean, pullNorm: 0.8, arcT: 0.85, sides: { left: '5', right: '1' } });
    assert(dLeft.tag.includes('PULLED LEFT') && dLow.tag.includes('LATE RELEASE'), `Post-throw diagnosis must label wide/low misses accurately (got ${dLeft.tag} / ${dLow.tag})`);
    const swSame  = engine.evaluateBoardSwitchFriction(t20b, engine.parseBedCode('D20'));
    const swCross = engine.evaluateBoardSwitchFriction(t20b, engine.parseBedCode('D16'));
    assert(swSame.level === 'same' && swSame.settleSec === 0 && swCross.level === 'cross' && swCross.settleSec > 0.4, 'Board switch friction must keep same-spoke vertical switches clean and add settle on cross-board jumps');
    // Verify drawback-speed tempo coupling (brisk draw < neutral < deliberate draw, bounded [0.86, 1.16])
    const tFast = engine.computeOcheDrawTempoMult(140);
    const tMid  = engine.computeOcheDrawTempoMult(320);
    const tSlow = engine.computeOcheDrawTempoMult(650);
    assert(tFast >= 0.86 && tFast < tMid && tMid === 1.0 && tSlow > tMid && tSlow <= 1.16, `computeOcheDrawTempoMult must map brisk->snappy and calm->calmer within [0.86,1.16] (got ${tFast}/${tMid}/${tSlow})`);
    assert(idxHtml.includes('id="aim-oche-pad"') && idxHtml.includes('id="aim-oche-puck"') && idxHtml.includes('id="aim-oche-arc-rail"') && idxHtml.includes('id="aim-oche-rhythm-pill"'), 'index.html must include Oche Grip Pad, puck, vertical release rail & rhythm pill');
    assert(mainSrc.includes('aimOcheBracket') && mainSrc.includes('aimDispersionGroup') && mainSrc.includes('ocheHandDartGroup') && mainSrc.includes('diagnoseOcheThrow(') && mainSrc.includes('computeOcheDrawTempoMult(') && mainSrc.includes('consumeLaunchPos') && mainSrc.includes('data-pwarefresh') && mainSrc.includes('commitOcheRelease(') && mainSrc.includes('scheduleOcheAutoRelock('), 'main.mjs must wire 3D hand dart, launch hand-off, tempo coupling, honest dispersion ring, diagnosis, PWA cache refresh & sequential Oche flow');
    assert(idxHtml.includes('id="theater-deck"') && idxHtml.includes('id="theater-pager"') && idxHtml.includes('id="theater-m-foot"'), 'index.html must include mobile Story Deck elements (#theater-deck, #theater-pager, #theater-m-foot)');
    assert(mainSrc.includes('function buildTheaterMobileDeck(') && mainSrc.includes('function goToTheaterSlide(') && mainSrc.includes('function dartBedRingType(') && mainSrc.includes('totalSlots: 3'), 'main.mjs must wire mobile swipe Story Deck & progressive 3-slot ring-coded Dart Hit HUD');
    const cssSrcV66 = fs.readFileSync(path.join(ROOT, 'assets', 'oche.css'), 'utf8');
    assert(cssSrcV66.includes('.theater-mobile-deck') && cssSrcV66.includes('scroll-snap-type: x mandatory') && cssSrcV66.includes('.vdp-chip.ring-t') && cssSrcV66.includes('.vdp-chip.vdp-fresh'), 'oche.css must include mobile Story Deck scroll-snap & ring-coded Dart Hit pill rules');
    assert(idxHtml.includes('id="m-sound-btn"') && idxHtml.includes('id="drawer-m-nav"') && idxHtml.includes('id="drawer-m-title"') && idxHtml.includes('id="drawer-howto-btn"'), 'index.html must include Mobile-Native 1-Bar HUD & 5-Tab Bottom Pub Hub elements');
    assert(mainSrc.includes('function syncMobileDrawerNav(') && mainSrc.includes('state._pWin') && mainSrc.includes('oche-pulling') && mainSrc.includes('m-coach-peek'), 'main.mjs must wire dynamic 3D board window solver, 5-tab mobile Pub Hub, pull-focus dimming & Coach chip');
    assert(cssSrcV66.includes('.drawer-m-nav') && cssSrcV66.includes('.dm-tab') && cssSrcV66.includes('m-coach-peek') && cssSrcV66.includes('body.oche-pulling'), 'oche.css must style 1-Bar mobile HUD, 5-tab bottom Pub Hub, Coach chip & pull-focus dimming');
    console.log('PASS: Mobile-Native 1-Bar HUD, Dynamic 3D Board Window Solver, 5-Tab Pub Hub, Story Deck & Dart Hit HUD (?v=67) verified');
    // 9. ?v=70 Oche Throw Clinic, Thumb-Arc Deadzone, Honest Drawback Timer, Rim-Lit Hand Dart, STTP High Marker & Left-Handed Mode
    assert(engine.computeOcheThumbSteer(0, 0.74, 18) === 0 && engine.computeOcheThumbSteer(12, 0.74, 18) === 0 && engine.computeOcheThumbSteer(-18, 0.74, 18) === 0, 'computeOcheThumbSteer must return 0 inside ±18px thumb-arc deadzone');
    const stRight = engine.computeOcheThumbSteer(60, 0.74, 18);
    const stLeft  = engine.computeOcheThumbSteer(-60, 0.74, 18);
    assert(stRight > 0.25 && stRight < 0.45 && Math.abs(stLeft + stRight) < 1e-9 && engine.computeOcheThumbSteer(300, 0.74, 18) === 0.72, `computeOcheThumbSteer must steer smoothly, symmetrically & cap at 0.72 beyond deadzone (got R=${stRight}, L=${stLeft})`);
    const hmD16 = engine.getDoubleMarkerBias('D16', 2);
    const hmD16Last = engine.getDoubleMarkerBias('D16', 1);
    const hmT20 = engine.getDoubleMarkerBias('T20', 3);
    assert(hmD16 && hmD16.isDoubleMarker && hmD16.xyShift && hmD16.shiftV > 0, 'getDoubleMarkerBias(D16, 2) must return STTP High Marker outward bias');
    assert(hmD16Last === null && hmT20 === null, 'getDoubleMarkerBias must return null on Dart 3 (dartsLeft=1) or non-double beds');
    // Verify High Marker shifts radially OUTWARD on D16 (greater distance from bull than D16 center)
    const d16Pt = engine.bedToXY('D16');
    const d16R0 = Math.hypot(d16Pt.x, d16Pt.y);
    const d16R1 = Math.hypot(d16Pt.x + hmD16.xyShift.x, d16Pt.y + hmD16.xyShift.y);
    assert(d16R1 > d16R0 + 0.025, `High Marker bias on D16 must shift aim radially outward (r0=${d16R0.toFixed(3)} -> r1=${d16R1.toFixed(3)})`);
    // Verify Double evaluateBedLie: outside marker = OPEN MARKER (+10%), inner single = LOW FLIGHT BLOCK
    const d16OutMarker = engine.evaluateBedLie([{ bed: 'MISS', x: d16Pt.x * 1.045, y: d16Pt.y * 1.045 }], 'D16');
    const d16LowBlock  = engine.evaluateBedLie([{ bed: 'S16',  x: d16Pt.x * 0.945, y: d16Pt.y * 0.945 }], 'D16');
    assert(d16OutMarker && d16OutMarker.lie === 'guide' && d16OutMarker.tag.includes('OPEN MARKER') && d16OutMarker.vertMult > 1.05, `Outside wire marker on D16 must grant OPEN MARKER bonus (got ${JSON.stringify(d16OutMarker)})`);
    assert(d16LowBlock && d16LowBlock.lie === 'blocked' && d16LowBlock.tag.includes('LOW FLIGHT BLOCK') && d16LowBlock.vertMult < 1.0, `Inside blocking single on D16 must trigger LOW FLIGHT BLOCK (got ${JSON.stringify(d16LowBlock)})`);
    assert(engine.TREV_THEATER_LESSONS && engine.TREV_THEATER_LESSONS.AIM_OCHE_INTRO && engine.TREV_THEATER_LESSONS.AIM_OCHE_INTRO.cards.length >= 3, 'AIM_OCHE_INTRO lesson must exist in TREV_THEATER_LESSONS');
    const dartRigSrc = fs.readFileSync(path.join(ROOT, 'src', 'render', 'dart-rig.mjs'), 'utf8');
    assert(dartRigSrc.includes('foreground = false') && dartRigSrc.includes("'_fg'"), 'dart-rig.mjs must support foreground rim-lit brass material lift');
    assert(mainSrc.includes('computeOcheThumbSteer(') && mainSrc.includes('getDoubleMarkerBias(') && mainSrc.includes('pullMoveStartedAt') && mainSrc.includes('clinicUseOche') && mainSrc.includes('data-handed'), 'main.mjs must wire thumb deadzone, honest drawback motion timer, High Marker, Oche Clinic & Left-Handed toggle');
    assert(cssSrcV66.includes('body.left-handed .aim-oche-wrap') && cssSrcV66.includes('body.left-handed:not(.phone-landscape).aim-open .trev-dock'), 'oche.css must include Left-Handed Oche rail & mobile Coach Chip mirroring rules');
    // Golden Rule Brand-Purity Guard: zero external influence/creator/game names in player-facing strings!
    const strippedAppSrc = allAppSource
      .replace(/\/\*[\s\S]*?\*\//g, '')
      .replace(/\/\/[^\n]*/g, '')
      .replace(/<!--[\s\S]*?-->/g, '')
      .replace(/\b(advanceLeitnerBox|LEITNER_INTERVAL_DAYS)\b/g, '');
    for (const banned of ['Mardle', 'STTP', 'Straight to the Point', '@yourdarts', 'yourdarts', 'Golf Clash', 'NBA 2K', 'Daniel Poole', 'Leitner', 'Supercell', 'Brawl Stars', 'Clash Royale', 'Duolingo', 'WaniKani', 'Brilliant\\.org', 'Chess\\.com']) {
      assert(!new RegExp(banned, 'i').test(strippedAppSrc), `Player-facing code must never mention external influence "${banned}" — keep 100% Oche Light branded!`);
    }
    const ocheDrift = engine.grade3BeatClinicThrow(engine.TREV_3BEAT_CLINIC_STEPS[0], { bed: engine.parseBedCode('S5') }, 'amber', true);
    assert(ocheDrift.feedback.includes('PAUSE LINE') && !ocheDrift.feedback.includes('Beat 2'), `Oche Clinic grading must use Oche terminology (got: ${ocheDrift.feedback})`);
    for (const cid of ['trev_oche_intro', 'trev_oche_t20', 'trev_oche_t19', 'trev_oche_t18', 'trev_oche_bull', 'trev_oche_done', 'tut_step5_oche']) {
      const mp3 = path.join(ROOT, 'assets', 'trev_voice', `${cid}.mp3`);
      assert(cid in voiceManifest.clips && fs.existsSync(mp3) && fs.statSync(mp3).size > 5000, `Voiced Oche Clinic / Tutorial Step 5 clip ${cid}.mp3 missing or empty`);
    }
    assert(engine.TREV_THEATER_LESSONS.AIM_OCHE_INTRO.clipId === 'trev_oche_intro' && engine.TREV_3BEAT_CLINIC_STEPS.every(s => s.ocheClipId), 'AIM_OCHE_INTRO & all 4 Oche Clinic steps must wire voiced Trev clipIds');
    console.log('PASS: Oche Throw Clinic (Voiced 7 MP3s), Thumb Deadzone, Honest Tempo, Rim-Lit Hand Dart, High Marker, Left-Handed & Brand-Purity (?v=70) verified');
  }
  // 20. Golden 44 5-Stamp Journey, Fill-the-Slate, Pub Coaster Flash, Taxonomy Alignment & Retrieval-First (?v=71)
  {
    const famById = Object.fromEntries(engine.GOLDEN_44_FAMILIES.map(f => [f.id, f]));
    assert(famById.r25.scores.length === 10 && famById.r25.scores.every(s => engine.getFdiRule(s)?.sum === 25), 'r25 family must hold all 10 Rule-of-25 scores (61..70)');
    assert(famById.r30.scores.length === 6 && famById.r30.scores.every(s => engine.getFdiRule(s)?.sum === 30), 'r30 family must hold all 6 Rule-of-30 scores (72,74,75,76,78,79)');
    assert(famById.r35.scores.length === 4 && famById.r35.scores.every(s => engine.getFdiRule(s)?.sum === 35), 'r35 family must hold all 4 Rule-of-35 scores (85,87,89,90)');
    assert(famById.bull.scores.length === 5 && famById.bull.scores.every(s => engine.G44_BY_SCORE[s]?.route[1] === 'BULL'), 'bull family must hold all 5 two-dart Bull finishes (95,101,104,107,110)');
    assert(famById.red.scores.length === 5 && famById.red.scores.every(s => engine.RED_OUTLAW_SCORES.includes(s)), 'red family must hold all 5 Red Outlaws');
    assert(famById.green.scores.length === 14, `green family must hold 14 Quick Wins (got ${famById.green.scores.length})`);
    assert(engine.GOLDEN_44_STAMPS.length === 5, 'Expected 5 Level 6 Golden 44 Pub Stamps');
    for (const sp of engine.GOLDEN_44_STAMPS) {
      const puzzle = engine.buildFillSlatePuzzle(sp.id);
      assert(puzzle && puzzle.blanks.length >= 4 && puzzle.strip.length >= 5, `Fill-the-Slate puzzle invalid for ${sp.id}`);
      for (const b of puzzle.blanks) {
        const g44 = engine.G44_BY_SCORE[b.score];
        assert(g44 && g44.route.includes(b.answer), `Fill-the-Slate blank ${b.score} answer ${b.answer} must match G44_BY_SCORE route (${g44?.route?.join(' ')})`);
        assert(b.choices.includes(b.answer) && b.choices.length === 4, `Fill-the-Slate blank ${b.score} must offer 4 choices including ${b.answer}`);
      }
      if (sp.hasFlash) {
        const deck = engine.buildCoasterFlashDeck(sp.id, engine.createSeededRng(42));
        assert(deck && deck.cards.length === 6 && deck.buckets.length >= 3, `Coaster Flash deck invalid for ${sp.id}`);
        const validBuckets = new Set(deck.buckets.map(b => b.id));
        for (const c of deck.cards) {
          assert(validBuckets.has(c.bucket) && engine.G44_BY_SCORE[c.score], `Coaster Flash card ${c.score} has invalid bucket ${c.bucket}`);
        }
      }
    }
    // Verify Stamp 5 requires ALL 5 Red Outlaws cold & MasteryEngine test-out unlocks cleanly
    const cfgMod = await import(pathToFileURL(path.join(ROOT, 'src', 'game', 'config.mjs')).href);
    assert(cfgMod.LEVEL_TRIAL_TARGETS.LEVEL_6 === 10, `Expected 10-shot Level 6 Trial (got ${cfgMod.LEVEL_TRIAL_TARGETS.LEVEL_6})`);
    const { MasteryEngine } = await import(pathToFileURL(path.join(ROOT, 'src', 'game', 'mastery.mjs')).href);
    const store = {};
    const prevLS = globalThis.localStorage;
    globalThis.localStorage = {
      getItem: (k) => (k in store ? store[k] : null),
      setItem: (k, v) => { store[k] = String(v); },
      removeItem: (k) => { delete store[k]; },
    };
    try {
      const m = new MasteryEngine();
      assert(m.getLevel6StampProgress().stampsEarned === 0 && !m.getLevel6StampProgress().trialUnlocked, 'Fresh player starts at 0/5 Level 6 Stamps');
      // 6 hits on ONLY 73 must NOT stamp s5_red5 until all 5 Red Outlaws are hit!
      for (let i = 0; i < 6; i++) m.recordLevel6StampRep('s5_red5', 73);
      assert(!m.getLevel6StampProgress().stamps.find(s => s.id === 's5_red5').stamped, 'Stamp 5 must NOT complete from repeating only 1 Red Outlaw');
      for (const sc of [81, 83, 86, 93]) m.recordLevel6StampRep('s5_red5', sc);
      assert(m.getLevel6StampProgress().stamps.find(s => s.id === 's5_red5').stamped, 'Stamp 5 must complete once all 5 Red Outlaws are hit cold');
      m.unlockLevel6ViaTestOut();
      const afterTO = m.getLevel6StampProgress();
      assert(afterTO.stampsEarned === 5 && afterTO.trialUnlocked && m.getPips('LEVEL_6') === 8, 'Quick-15 Test Out must unlock all 5 Stamps and 10-shot Trial');
    } finally {
      if (prevLS === undefined) delete globalThis.localStorage;
      else globalThis.localStorage = prevLS;
    }
    const mainSrcV71 = fs.readFileSync(path.join(ROOT, 'src', 'main.mjs'), 'utf8');
    assert(idxHtml.includes('id="pub-mode-backdrop"') && mainSrcV71.includes('wasVisuallyAssisted') && mainSrcV71.includes('hideRuleSum'), 'index.html & main.mjs must wire #pub-mode-backdrop, retrieval-first pip gating & hidden-sum fdi_pair');
    console.log('PASS: Golden 44 5-Stamp Journey, Fill-the-Slate, Coaster Flash, Taxonomy Parity, 10-Shot Trial & Retrieval-First (?v=71) verified');
  }
  // 21. Full-Curriculum Pub Stamps (L5/L7/L8), L2 Treble Slate, Kev Live Routing Interjections & L1/L3/L4 Pacing (?v=72)
  {
    assert(engine.STAGE_STAMPS && engine.STAGE_STAMPS.LEVEL_5.length === 3 && engine.STAGE_STAMPS.LEVEL_6.length === 5 && engine.STAGE_STAMPS.LEVEL_7.length === 4 && engine.STAGE_STAMPS.LEVEL_8.length === 3, 'STAGE_STAMPS must define L5(3), L6(5), L7(4), L8(3) Pub Stamps');
    const extendedIds = [
      'l2_trebles',
      ...engine.STAGE_STAMPS.LEVEL_5.map(s => s.id),
      ...engine.STAGE_STAMPS.LEVEL_7.map(s => s.id),
      ...engine.STAGE_STAMPS.LEVEL_8.map(s => s.id),
    ];
    for (const sid of extendedIds) {
      const pz = engine.buildExtendedFillSlatePuzzle(sid);
      assert(pz && pz.blanks.length >= 4 && pz.strip.length >= 4, `Extended Fill-the-Slate invalid for ${sid}`);
      for (const b of pz.blanks) {
        assert(b.choices.length === 4 && b.choices.includes(b.answer), `Extended Slate ${sid} blank ${b.score} must offer 4 choices including ${b.answer}`);
      }
    }
    for (const fid of ['l5_s2_wedges', 'l7_s4_two19', 'l8_s3_bogey']) {
      const dk = engine.buildExtendedCoasterFlashDeck(fid, engine.createSeededRng(17));
      assert(dk && dk.cards.length >= 6 && dk.buckets.length >= 2, `Extended Coaster Flash deck invalid for ${fid}`);
      const bIds = new Set(dk.buckets.map(b => b.id));
      for (const c of dk.cards) assert(bIds.has(c.bucket), `Extended Flash ${fid} card ${c.score} has invalid bucket ${c.bucket}`);
      for (const b of dk.buckets) assert(!/\b169\b|\b168\b|\b166\b|1·4·7|\b80 · 82\b/.test(b.sub || ''), `Extended Flash ${fid} bucket "${b.label}" must stay spoiler-free`);
    }
    // Kev live audit501Decision checks: <=40 SKIPPED DOUBLE, ODD SETUP & demoId attachment
    const badSkipDbl = engine.audit501Decision(32, 2, engine.parseBedCode('S16'), 200, 'Big Dave', 'D16');
    assert(badSkipDbl && badSkipDbl.grade === 'bad' && badSkipDbl.tag === 'SKIPPED DOUBLE' && badSkipDbl.demoId, `audit501Decision(32, S16) must flag SKIPPED DOUBLE with demoId (got ${JSON.stringify(badSkipDbl)})`);
    const badOdd = engine.audit501Decision(19, 2, engine.parseBedCode('S4'), 200, 'Big Dave', 'D16');
    assert(badOdd && badOdd.grade === 'bad' && badOdd.tag === 'ODD SETUP' && badOdd.demoId, `audit501Decision(19, S4) must flag ODD SETUP with demoId (got ${JSON.stringify(badOdd)})`);
    const bad104 = engine.audit501Decision(104, 3, engine.parseBedCode('T18'), 200, 'Big Dave', 'D20');
    assert(bad104 && bad104.grade === 'bad' && bad104.demoId === 'kev_tip_board_audit', 'audit501Decision(104, 3d, T18) must attach kev_tip_board_audit demoId');
    const bad188 = engine.audit501Decision(188, 1, engine.parseBedCode('25'), 200, 'Big Dave', 'D20');
    assert(bad188 && bad188.grade === 'bad' && bad188.demoId === 'kev_bogey_stat', 'audit501Decision(188, 1d, 25) must attach kev_bogey_stat demoId');
    // L3 intro starts on clean 2-dart anchor & Trial targets match new Stamp levels
    const l3Intro = engine.getLevelIntroDemo('LEVEL_3');
    assert(l3Intro && l3Intro.challenge?.item?.darts?.length === 2, 'Level 3 Chalk-Talk intro must start on a 2-dart anchor pair');
    const cfgMod72 = await import(pathToFileURL(path.join(ROOT, 'src', 'game', 'config.mjs')).href);
    assert(cfgMod72.LEVEL_TRIAL_TARGETS.LEVEL_5 === 6 && cfgMod72.LEVEL_TRIAL_TARGETS.LEVEL_6 === 10 && cfgMod72.LEVEL_TRIAL_TARGETS.LEVEL_7 === 6 && cfgMod72.LEVEL_TRIAL_TARGETS.LEVEL_8 === 6, 'Trial targets must be L5=6, L6=10, L7=6, L8=6');
    // MasteryEngine generalized Stamp progression across L5/L7/L8 & L2 Treble Slate
    const { MasteryEngine: MasteryV72 } = await import(pathToFileURL(path.join(ROOT, 'src', 'game', 'mastery.mjs')).href);
    const store72 = {};
    const prevLS72 = globalThis.localStorage;
    globalThis.localStorage = {
      getItem: (k) => (k in store72 ? store72[k] : null),
      setItem: (k, v) => { store72[k] = String(v); },
      removeItem: (k) => { delete store72[k]; },
    };
    try {
      const m72 = new MasteryV72();
      m72.markStageSlateDone('LEVEL_2', 'l2_trebles');
      assert(m72.data.seenL2TrebleSlate === true, 'markStageSlateDone(LEVEL_2, l2_trebles) must mark seenL2TrebleSlate');
      for (const stId of ['LEVEL_5', 'LEVEL_7', 'LEVEL_8']) {
        const specs = engine.STAGE_STAMPS[stId];
        for (const sp of specs) {
          m72.markStageSlateDone(stId, sp.id);
          if (sp.hasFlash) m72.markStageFlashDone(stId, sp.id);
          for (let r = 0; r < sp.targetReps; r++) m72.recordStageStampRep(stId, sp.id, 100 + r);
        }
        const p = m72.getStageStampProgress(stId);
        assert(p.stampsEarned === specs.length && p.trialUnlocked && m72.getPips(stId) === 8, `${stId} Stamps must unlock Trial & sync 8 bridged pips`);
      }
    } finally {
      if (prevLS72 === undefined) delete globalThis.localStorage;
      else globalThis.localStorage = prevLS72;
    }
    const castSrcV72 = fs.readFileSync(path.join(ROOT, 'src', 'ui', 'cast.mjs'), 'utf8');
    const mainSrcV72 = fs.readFileSync(path.join(ROOT, 'src', 'main.mjs'), 'utf8');
    assert(castSrcV72.includes('onKevRoutingInterjection(') && mainSrcV72.includes('trev.onKevRoutingInterjection(audit)'), 'Kev live routing interjection must be wired in cast.mjs and main.mjs');
    assert(mainSrcV72.includes('function launchStageStampDiscovery(') && mainSrcV72.includes('seenL1HalvingIntro') && mainSrcV72.includes('l4Under50TipShown'), 'main.mjs must wire generalized Stage Stamps, L1 Halving intro & L4 <50 shortcut cue');
    console.log('PASS: Full-Curriculum Pub Stamps (L5/L7/L8), L2 Treble Slate, Kev Live Routing Interjections & L1/L3/L4 Pacing (?v=72) verified');
  }
  // 22. Permanent Pre-Done Self-Audit Gate: Audio-to-Subtitle 1-to-1 Parity, Full Live Audit Matrix, Cast Split & Stamp Hub (?v=73)
  {
    const normToks = (s) => String(s || '')
      .toLowerCase()
      .replace(/[’']/g, "'")
      .replace(/—|–|-/g, ' ')
      .replace(/[^a-z0-9'\s]/g, ' ')
      .split(/\s+/)
      .filter(Boolean);
    const tokenJaccard = (a, b) => {
      const sa = new Set(normToks(a));
      const sb = new Set(normToks(b));
      if (!sa.size && !sb.size) return 1;
      let inter = 0;
      for (const w of sa) if (sb.has(w)) inter++;
      return inter / Math.max(sa.size, sb.size);
    };
    // 22a. Every Theater lesson quote MUST stay synced 1-to-1 with its spoken manifest.json clip!
    for (const [lid, lesson] of Object.entries(engine.TREV_THEATER_LESSONS)) {
      if (lesson.clipId && lesson.quote) {
        const clip = voiceManifest.clips[lesson.clipId];
        assert(clip, `Theater lesson ${lid} clipId "${lesson.clipId}" missing in manifest.json`);
        const sim = tokenJaccard(lesson.quote, clip.text);
        assert(sim >= 0.85, `Audio-vs-Subtitle drift on TREV_THEATER_LESSONS.${lid} (${lesson.clipId}, overlap=${(sim * 100).toFixed(0)}%): quote="${lesson.quote}" vs mp3="${clip.text}"`);
      }
      if (lesson.banter && lesson.banter.clipId && lesson.banter.text) {
        const bClip = voiceManifest.clips[lesson.banter.clipId];
        assert(bClip, `Theater lesson ${lid} banter clipId "${lesson.banter.clipId}" missing`);
        const bSim = tokenJaccard(lesson.banter.text, bClip.text);
        assert(bSim >= 0.85, `Audio-vs-Subtitle drift on TREV_THEATER_LESSONS.${lid}.banter (${lesson.banter.clipId}, overlap=${(bSim * 100).toFixed(0)}%)`);
      }
    }
    // 22b. Cast Split Lock: Trev teaches L0-L2 basics & hosts L9; Kev teaches ALL L3-L8 shortcuts!
    for (const tid of ['LEVEL_0', 'LEVEL_1', 'LEVEL_2', 'LEVEL_9']) {
      assert(engine.TREV_THEATER_LESSONS[tid].speaker === 'trev', `Cast split: ${tid} Theater must be led by Trev`);
    }
    for (const kid of ['LEVEL_3', 'LEVEL_4', 'LEVEL_5', 'LEVEL_6', 'LEVEL_7', 'LEVEL_8']) {
      assert(engine.TREV_THEATER_LESSONS[kid].speaker === 'kev', `Cast split: ${kid} Theater shortcuts must be led by Kev`);
    }
    const mainSrcV73 = fs.readFileSync(path.join(ROOT, 'src', 'main.mjs'), 'utf8');
    assert(!mainSrcV73.includes("clipId: 'sub_trick_intro'"), 'Cast split: Level 4/501 subtraction hop shortcut must be taught by Kev (kev_lesson_l4), not Trev sub_trick_intro');
    // 22c. Exhaustive Live Match-Night audit501Decision() Matrix across all 10 score/dart bands (zero blind spots!)
    const auditCases = [
      { rem: 32,  dl: 2, bed: 'D16', rival: 200, grade: 'great', tag: 'DOUBLE OUT' },
      { rem: 32,  dl: 2, bed: 'D10', rival: 200, grade: 'bad',   tag: 'WRONG DOUBLE' },
      { rem: 32,  dl: 2, bed: 'S16', rival: 200, grade: 'bad',   tag: 'SKIPPED DOUBLE' },
      { rem: 19,  dl: 2, bed: 'S4',  rival: 200, grade: 'bad',   tag: 'ODD SETUP' },
      { rem: 41,  dl: 2, bed: '25',  rival: 200, grade: 'bad',   tag: 'NO-25 TRAP' },
      { rem: 45,  dl: 2, bed: '25',  rival: 200, grade: 'bad',   tag: 'NO-25 TRAP' },
      { rem: 49,  dl: 2, bed: '25',  rival: 200, grade: 'bad',   tag: 'NO-25 TRAP' },
      { rem: 47,  dl: 1, bed: 'S6',  rival: 200, grade: 'bad',   tag: 'ODD LEAVE' },
      { rem: 50,  dl: 2, bed: 'BULL',rival: 250, grade: 'bad',   tag: 'UNNEEDED RISK' },
      { rem: 68,  dl: 1, bed: 'T18', rival: 200, grade: 'bad',   tag: 'FDI HABIT' },
      { rem: 99,  dl: 3, bed: 'T19', rival: 200, grade: 'great', tag: '99 OPENER' },
      { rem: 99,  dl: 3, bed: 'S5',  rival: 200, grade: 'bad',   tag: '99 SETUP LEAK' },
      { rem: 107, dl: 2, bed: 'T19', rival: 200, grade: 'great', tag: 'BULL STAIRCASE' },
      { rem: 107, dl: 2, bed: 'S20', rival: 200, grade: 'bad',   tag: 'MISSED 2-DART OUT' },
      { rem: 104, dl: 3, bed: 'T18', rival: 200, grade: 'bad',   tag: 'SPLASH TRAP' },
      { rem: 188, dl: 1, bed: '25',  rival: 200, grade: 'bad',   tag: 'BOGEY TRAP' },
    ];
    for (const tc of auditCases) {
      const res = engine.audit501Decision(tc.rem, tc.dl, engine.parseBedCode(tc.bed), tc.rival, 'Big Dave', 'D16');
      assert(res && res.grade === tc.grade && res.tag === tc.tag, `audit501Decision(${tc.rem}, ${tc.dl}d, ${tc.bed}) expected ${tc.grade}/${tc.tag}, got ${JSON.stringify(res)}`);
      if (tc.grade === 'bad') {
        assert(res.demoId && engine.KEV_BOARD_DEMOS[res.demoId], `audit501Decision(${tc.rem}, ${tc.dl}d, ${tc.bed}) bad grade must attach a valid KEV_BOARD_DEMOS demoId (got ${res.demoId})`);
      }
    }
    // 22d. Stamp Hub Replayability Lock for Levels 5, 7 & 8
    const pubModesSrc = fs.readFileSync(path.join(ROOT, 'src', 'ui', 'pub-modes.mjs'), 'utf8');
    assert(pubModesSrc.includes('export function openStageStampsHubModal(') && pubModesSrc.includes('data-pm-hub-slate') && pubModesSrc.includes('data-pm-hub-flash') && mainSrcV73.includes('openStageStampsHubModal('), 'Levels 5/7/8 must expose Pub Stamps Hub modal with direct Slate, Flash & Board Drill replay per Stamp');
    // 22e. Full-Codebase Audio-to-Subtitle Parity (Tutorial, Clinics, All 21 Kev Demos & Inline trev.say/this.say Calls!)
    for (const [i, st] of engine.TREV_TUTORIAL_STEPS.entries()) {
      if (st.clipId && voiceManifest.clips[st.clipId]) {
        const sim = tokenJaccard(st.trevText, voiceManifest.clips[st.clipId].text);
        assert(sim >= 0.78, `Audio-vs-Subtitle drift on TREV_TUTORIAL_STEPS[${i}] (${st.clipId}, overlap=${(sim * 100).toFixed(0)}%)`);
      }
    }
    for (const [i, st] of engine.TREV_3BEAT_CLINIC_STEPS.entries()) {
      if (st.clipId && voiceManifest.clips[st.clipId]) {
        assert(tokenJaccard(st.trevLine, voiceManifest.clips[st.clipId].text) >= 0.80, `Audio-vs-Subtitle drift on 3-Beat Clinic[${i}] (${st.clipId})`);
      }
      if (st.ocheClipId && voiceManifest.clips[st.ocheClipId]) {
        assert(tokenJaccard(st.ocheLine, voiceManifest.clips[st.ocheClipId].text) >= 0.80, `Audio-vs-Subtitle drift on Oche Clinic[${i}] (${st.ocheClipId})`);
      }
    }
    for (const [did, d] of Object.entries(engine.KEV_BOARD_DEMOS)) {
      for (const [bi, b] of (d.beats || []).entries()) {
        if (b.clipId && voiceManifest.clips[b.clipId]) {
          assert(tokenJaccard(b.sayText, voiceManifest.clips[b.clipId].text) >= 0.80, `Audio-vs-Subtitle drift on KEV_BOARD_DEMOS.${did}.beats[${bi}] (${b.clipId})`);
        }
      }
    }
    const castSrcV74 = fs.readFileSync(path.join(ROOT, 'src', 'ui', 'cast.mjs'), 'utf8');
    const inlineSayRe = /(?:trev|this)\.say\(\s*(['"`])([\s\S]{10,320}?)\1\s*,\s*\{([^}]*clipId:\s*'([a-z0-9_]+)'[^}]*)\}/g;
    for (const [fname, fsrc] of [['src/main.mjs', mainSrcV73], ['src/ui/cast.mjs', castSrcV74]]) {
      let sm;
      while ((sm = inlineSayRe.exec(fsrc))) {
        const [, , uiTxt, optsTxt, cid] = sm;
        if (uiTxt.includes('${') || /speak:\s*false/.test(optsTxt) || !voiceManifest.clips[cid]) continue;
        const sim = tokenJaccard(uiTxt, voiceManifest.clips[cid].text);
        assert(sim >= 0.72, `Audio-vs-Subtitle drift in ${fname} (${cid}, overlap=${(sim * 100).toFixed(0)}%): ui="${uiTxt}" vs mp3="${voiceManifest.clips[cid].text}"`);
      }
    }
    // 22f. Earlier-Stage Consistency Locks: Level 3 Pip Bands, Stale Briefs & Kev Level-3 Staggered Debut on Placement
    assert(engine.getPipBandForStage('LEVEL_3', 2).act === 1 && engine.getPipBandForStage('LEVEL_3', 3).act === 1 && /1B/i.test(engine.getPipBandForStage('LEVEL_3', 3).tag), 'Level 3 Pips 3-4 must label Part 1B Two-Treble Pairs');
    assert(engine.getPipBandForStage('LEVEL_3', 6).act === 2 && engine.getPipBandForStage('LEVEL_3', 7).act === 3, 'Level 3 Pip 6 must label Part 2 Anchor+3rd & Pip 7 Part 3');
    const cfgMod74 = await import(pathToFileURL(path.join(ROOT, 'src', 'game', 'config.mjs')).href);
    assert(!/12 quick shots/i.test(cfgMod74.STAGE_BRIEFS.CALIBRATION + ' ' + cfgMod74.STAGE_BRIEFING_CARDS.CALIBRATION.goal), 'CALIBRATION brief must say 6-10 smart shots, not stale 12');
    assert(!/trev grades/i.test(cfgMod74.STAGE_BRIEFS.LEVEL_9 + ' ' + cfgMod74.STAGE_BRIEFING_CARDS.LEVEL_9.html), 'LEVEL_9 brief/card must credit Kev for live board-management grading');
    const { MasteryEngine: MasteryV74 } = await import(pathToFileURL(path.join(ROOT, 'src', 'game', 'mastery.mjs')).href);
    const st74 = {};
    const prevLS74 = globalThis.localStorage;
    globalThis.localStorage = { getItem: (k) => (k in st74 ? st74[k] : null), setItem: (k, v) => { st74[k] = String(v); }, removeItem: (k) => { delete st74[k]; } };
    try {
      const mL2 = new MasteryV74();
      mL2.applyPlacementResult({ placedStage: 'LEVEL_2', passedStages: ['LEVEL_0', 'LEVEL_1'] });
      assert(mL2.data.metKev === false, 'Placing at Level 2 must keep Kev locked until Level 3 debut');
      mL2.applyPlacementResult({ placedStage: 'LEVEL_3', passedStages: ['LEVEL_0', 'LEVEL_1', 'LEVEL_2'] });
      assert(mL2.data.metKev === true, 'Placing at Level 3 must unlock Kev');
    } finally {
      if (prevLS74 === undefined) delete globalThis.localStorage;
      else globalThis.localStorage = prevLS74;
    }
    console.log('PASS: Permanent Pre-Done Gate — Full-Codebase Audio/Subtitle Parity, 16-Case Live Audit Matrix, Cast Split, L3 Bands & L5/L7/L8 Stamp Hub (?v=74) verified');
  }
  // 23. Diegetic Corner Jukebox (6 Vinyls), 4-Venue Diffused Pub Ambience Loops, Worldized Cabinet DSP & Settings Mix Gate (?v=75)
  {
    const mixMod = await import(pathToFileURL(path.join(ROOT, 'src', 'audio', 'mix.mjs')).href);
    const swRaw75 = fs.readFileSync(path.join(ROOT, 'sw.js'), 'utf8');
    const swTag75 = (swRaw75.match(/const CACHE_TAG = '(v=\d+)';/) || [])[1];
    assert(swTag75, 'sw.js CACHE_TAG must be readable for Gate 23');
    assert(Array.isArray(mixMod.JUKEBOX_TRACKS) && mixMod.JUKEBOX_TRACKS.length === 6, 'JUKEBOX_TRACKS must contain all 6 approved vinyl tracks');
    for (const tr of mixMod.JUKEBOX_TRACKS) {
      assert(tr.id && tr.code && tr.title && tr.bpm > 60 && Array.isArray(tr.venues) && tr.venues.length >= 1, `Invalid JUKEBOX_TRACKS entry: ${JSON.stringify(tr)}`);
      assert(tr.file.endsWith(`?${swTag75}`), `Jukebox track ${tr.id} file "${tr.file}" must share unified ?${swTag75} cache-buster`);
      const rel = tr.file.split('?')[0].replace(/^\.\//, '');
      const fp = path.join(ROOT, rel);
      assert(fs.existsSync(fp) && fs.statSync(fp).size > 100000, `Jukebox track asset missing or too small: ${rel}`);
    }
    for (const moodId of ['boozer', 'sunday', 'league', 'ally_pally']) {
      const url = mixMod.VENUE_AMBIENCE_LOOPS[moodId];
      assert(url && url.endsWith(`?${swTag75}`), `Venue ambience loop "${moodId}" ("${url}") must share unified ?${swTag75} cache-buster`);
      const rel = url.split('?')[0].replace(/^\.\//, '');
      const fp = path.join(ROOT, rel);
      assert(fs.existsSync(fp) && fs.statSync(fp).size > 100000, `Venue ambience asset missing or too small: ${rel}`);
    }
    // Verify PubAudio persistence & API contract in headless Node
    const st75 = {};
    const prevLS75 = globalThis.localStorage;
    globalThis.localStorage = { getItem: (k) => (k in st75 ? st75[k] : null), setItem: (k, v) => { st75[k] = String(v); }, removeItem: (k) => { delete st75[k]; } };
    try {
      const pa = new mixMod.PubAudio();
      for (const fn of ['setVenueMood', 'setTensionHush', 'duckAmbience', 'setFocusMode', 'setAmbienceLevel', 'setJukeboxLevel', 'setJukeboxMode', 'selectJukeboxTrack', 'toggleJukeboxPlay', 'nextJukeboxTrack', 'playJukeboxCoinClack', 'getJukeboxState', 'onJukeboxChange']) {
        assert(typeof pa[fn] === 'function', `PubAudio.${fn} method missing`);
      }
      pa.setVenueMood('ally_pally');
      pa.setFocusMode(true);
      pa.setAmbienceLevel('quiet');
      pa.setJukeboxLevel('whisper');
      pa.setJukeboxMode('shuffle');
      const snap = pa.getJukeboxState();
      assert(snap.venueMood === 'ally_pally' && snap.ambienceLevel === 'quiet' && snap.jukeboxLevel === 'whisper' && snap.jukeboxMode === 'shuffle', 'PubAudio state setters must update live snapshot');
      assert(st75[mixMod.AUDIO_MIX_KEY] && JSON.parse(st75[mixMod.AUDIO_MIX_KEY]).jukeboxMode === 'shuffle', 'PubAudio mix must persist to localStorage under AUDIO_MIX_KEY');
      const paReload = new mixMod.PubAudio();
      assert(paReload.getJukeboxState().jukeboxLevel === 'whisper' && paReload.getJukeboxState().ambienceLevel === 'quiet', 'Reloaded PubAudio instance must restore persisted mix');
      // Manual Next from C2 in Ally Pally Auto mode must always advance to a different vinyl record
      const paNext = new mixMod.PubAudio();
      paNext.setVenueMood('ally_pally');
      paNext.setJukeboxMode('auto');
      paNext.currentTrackId = 'c2_ally_pally_walkon';
      paNext.nextJukeboxTrack({ playCoin: false });
      assert(paNext.currentTrackId !== 'c2_ally_pally_walkon', 'nextJukeboxTrack() from C2 in Ally Pally Auto mode must advance to next track');
    } finally {
      if (prevLS75 === undefined) delete globalThis.localStorage;
      else globalThis.localStorage = prevLS75;
    }
    const mixSrc75 = fs.readFileSync(path.join(ROOT, 'src', 'audio', 'mix.mjs'), 'utf8');
    assert(mixSrc75.includes('voicePocket.frequency.value = 2750') && mixSrc75.includes('voicePocket.gain.value = -4.5'), 'Worldized Corner Jukebox must preserve -4.5 dB @ 2750 Hz cast-voice clarity pocket');
    assert(mixSrc75.includes('pan.pan.value = -0.42') && mixSrc75.includes('createConvolver') && mixSrc75.includes('4500 + Math.random() * 2000'), 'Worldized Corner Jukebox must preserve left-corner pan, room ConvolverNode & 4.5-6.5s breathing gap');
    const mainSrc75 = fs.readFileSync(path.join(ROOT, 'src', 'main.mjs'), 'utf8');
    for (const token of ['audio.setVenueMood(', 'audio.setTensionHush(true)', 'audio.setTensionHush(false)', 'audio.onJukeboxChange(', 'id="corner-jukebox-panel"', 'data-focusmode=', 'data-amblevel=', 'data-jukelevel=', 'data-jukeplay=', 'data-jukenext=', 'data-jukemode=', 'data-juketrack=', 'loadChallenge(nextChallengeForStage(resumeStage));\n}\nsyncVenueMood();']) {
      assert(mainSrc75.includes(token), `src/main.mjs missing Jukebox/Ambience wiring token: ${token}`);
    }
    assert(!idxHtml.includes('id="corner-jukebox-panel"'), 'Corner Jukebox panel must stay inside Menu -> Settings (zero main-HUD clutter)');
    console.log('PASS: Diegetic Corner Jukebox (6 Vinyls), 4-Venue Diffused Pub Ambience Loops, Worldized Cabinet DSP & Settings Controls (?v=75) verified');
  }
  // 24. First-Time Mobile Portrait Sideways / Widescreen Discovery Hints Gate (?v=76)
  {
    assert(idxHtml.includes('id="landscape-tip-banner"') && idxHtml.includes('id="landscape-tip-close"'), 'index.html must include one-time #landscape-tip-banner inside .hud-top');
    const css76 = fs.readFileSync(path.join(ROOT, 'assets', 'oche.css'), 'utf8');
    assert(css76.includes('.ts-landscape-tip') && css76.includes('body.phone-landscape .ts-landscape-tip { display: none !important; }') && css76.includes('.landscape-tip-banner') && css76.includes('grid-column: 1 / -1;') && css76.includes('@media (min-width: 781px)'), 'oche.css must hide landscape discovery hints on desktop & active phone-landscape and span .hud-top cleanly');
    const mainSrc76 = fs.readFileSync(path.join(ROOT, 'src', 'main.mjs'), 'utf8');
    for (const token of ['id="ts-landscape-tip"', 'function isMobilePortraitViewport(', 'function showLandscapeTipOnce(', 'function hideLandscapeTip(', 'state.briefingOpen', 'seenLandscapeTip', 'Portrait &amp; Sideways Widescreen']) {
      assert(mainSrc76.includes(token), `src/main.mjs missing landscape discovery hook: ${token}`);
    }
    const { MasteryEngine: MasteryV76 } = await import(pathToFileURL(path.join(ROOT, 'src', 'game', 'mastery.mjs')).href);
    const st76 = {};
    const prevLS76 = globalThis.localStorage;
    globalThis.localStorage = { getItem: (k) => (k in st76 ? st76[k] : null), setItem: (k, v) => { st76[k] = String(v); }, removeItem: (k) => { delete st76[k]; } };
    try {
      const m76 = new MasteryV76();
      assert(m76.data.seenLandscapeTip === false, 'Fresh MasteryEngine must default seenLandscapeTip to false');
      m76.data.seenLandscapeTip = true;
      m76.save();
      const m76Reload = new MasteryV76();
      assert(m76Reload.data.seenLandscapeTip === true, 'MasteryEngine must persist seenLandscapeTip cleanly across reloads');
    } finally {
      if (prevLS76 === undefined) delete globalThis.localStorage;
      else globalThis.localStorage = prevLS76;
    }
    console.log('PASS: First-Time Mobile Portrait Sideways/Widescreen Discovery Hints & Persistence (?v=76) verified');
  }
  // 25. Darts Rules, Checkout Math, Bot AI & Gameplay Integrity Regression Lock (?v=77)
  {
    // 25a. preferredDoubleSetup(3) never returns negative beds (e.g. S-1) on ANY favourite double
    for (const fav of ['D20', 'D16', 'D18']) {
      for (let sc = 3; sc <= 59; sc++) {
        if (sc <= 40 && sc % 2 === 0) continue;
        if (sc === 50) continue;
        const p = engine.preferredDoubleSetup(sc, fav);
        const pb = engine.parseBedCode(p.single);
        assert(pb && pb.ring === 'S' && pb.sector >= 1 && pb.sector <= 20, `preferredDoubleSetup(${sc}, ${fav}) returned invalid bed "${p.single}"`);
        const remAfter = sc - pb.value;
        assert(remAfter >= 2 && remAfter <= 40 && remAfter % 2 === 0, `preferredDoubleSetup(${sc}, ${fav}) ${p.single} leaves invalid double ${remAfter}`);
      }
    }
    assert(engine.preferredDoubleSetup(3, 'D16').single === 'S1' && engine.preferredDoubleSetup(3, 'D18').single === 'S1', 'Score 3 on D16/D18 must return S1 -> D1');

    // 25b. Exact 1-dart setups for 62..70 leave clean even doubles (zero odd leaves!)
    for (let s = 62; s <= 70; s++) {
      const rec = engine.getOneDartSetup62to70(s);
      const b = engine.parseBedCode(rec.bed);
      const left = s - b.value;
      assert(b && left >= 8 && left <= 40 && left % 2 === 0 && rec.leave === left, `getOneDartSetup62to70(${s}) invalid: ${JSON.stringify(rec)}`);
    }
    for (const oddS of [63, 65, 67, 69]) {
      const badT10 = engine.audit501Decision(oddS, 1, engine.parseBedCode('T10'), 200, 'Big Dave', 'D20');
      assert(badT10 && badT10.grade === 'bad' && badT10.tag === 'ODD LEAVE', `audit501Decision(${oddS}, 1d, T10) must flag ODD LEAVE, got ${JSON.stringify(badT10)}`);
    }

    // 25c. Exact Bogey Watch scores (ONLY 179, 182, 183, 185, 186, 188, 189) & 179 -> S19 (160)
    const expectedWatch = [179, 182, 183, 185, 186, 188, 189];
    for (let s = 175; s <= 195; s++) {
      assert(engine.isBogeyWatchScore(s) === expectedWatch.includes(s), `isBogeyWatchScore(${s}) mismatch`);
    }
    assert(engine.getBogeyCoverInfo(179).single === 'S19' && engine.getBogeyCoverInfo(179).targetLeave === 160, '179 bogey cover must be S19 -> 160 (never S9 -> 170)');
    assert(engine.audit501Decision(188, 1, engine.parseBedCode('T20'), 200).grade === 'bad', '188 1d T20 must be flagged as bogey-risking trap');
    for (const safeS of [180, 181, 184, 187]) {
      const adv = engine.getRealOcheAdvice(safeS, 1, 'D20');
      assert(!/BOGEY COVER/i.test(adv.badge), `getRealOcheAdvice(${safeS}, 1d) must not falsely claim BOGEY COVER`);
    }

    // 25d. audit501Decision blind-spot closures: 60, 50, 2..40 non-double exact-0, 99, 101..109 (incl. 108)
    assert(engine.audit501Decision(60, 1, engine.parseBedCode('T20'), 200).grade === 'bad', '60 -> T20 must be flagged as bust aim');
    assert(engine.audit501Decision(60, 1, engine.parseBedCode('S20'), 200).grade === 'great', '60 -> S20 must be graded great');
    assert(engine.audit501Decision(50, 2, engine.parseBedCode('T20'), 200).grade === 'bad', '50 (2d) -> T20 bust must be flagged bad');
    assert(engine.audit501Decision(50, 1, engine.parseBedCode('S18'), 200).grade === 'bad', '50 (1d) -> S18 skipping Bull must be flagged bad');
    assert(engine.audit501Decision(2, 2, engine.parseBedCode('S2'), 200).grade === 'bad', '2 -> S2 exact-0 non-double bust must be flagged bad');
    assert(engine.audit501Decision(99, 3, engine.parseBedCode('T16'), 200).grade === 'alt', '99 (3d) -> T16 leaving 51 must be graded alt (not bad)');
    assert(engine.audit501Decision(108, 3, engine.parseBedCode('T20'), 200).grade === 'bad', '108 (3d) -> T20 splash trap must be flagged bad');
    assert(engine.audit501Decision(108, 3, engine.parseBedCode('T18'), 200).grade === 'great', '108 (3d) -> T18 must be graded great');
    assert(engine.audit501Decision(105, 3, engine.parseBedCode('T16'), 200).grade === 'great', '105 (3d) -> T16 must be graded great');
    assert(engine.audit501Decision(102, 3, engine.parseBedCode('T19'), 200).grade === 'bad', '102 (3d) -> T19 splash trap must be flagged bad');

    // 25e. getRealOcheAdvice bogey 3-dart routes all leave exact 40 (D20) & 2-dart 120 says "2 darts left"
    for (const bg of [169, 168, 166, 165, 163, 162, 159]) {
      const adv = engine.getRealOcheAdvice(bg, 3, 'D20');
      const total = adv.route.reduce((s, c) => s + engine.bedValue(c), 0);
      assert(bg - total === 40, `Real Oche 3-dart bogey ${bg} route ${adv.route.join(' ')} leaves ${bg - total} != 40 (D20)`);
    }
    const adv120_2d = engine.getRealOcheAdvice(120, 2, 'D20');
    assert(!/1 dart left/i.test(`${adv120_2d.headline} ${adv120_2d.cue}`) && /2 darts left/i.test(adv120_2d.cue), `Real Oche 120 (2d) must say "2 darts left" in cue, got "${adv120_2d.cue}"`);
    assert(engine.getRealOcheAdvice(108, 3, 'D20').route[0] === 'T18', 'Real Oche 108 (3d) must open T18');

    // 25f. Clinic Outer Bull '25' grading & resolveFinishMissStep on 50 -> S2/S4/S6/S8
    const g25Clinic = engine.grade3BeatClinicThrow(engine.TREV_3BEAT_CLINIC_STEPS[3], { bed: { code: '25', sector: 25, ring: 'OBULL' } }, 'green');
    assert(g25Clinic.grade === 'close' && g25Clinic.landedCode === '25', 'Clinic Outer Bull code "25" must grade as close');
    const miss50S4 = engine.resolveFinishMissStep(50, engine.parseBedCode('BULL'), engine.parseBedCode('S4'), 1);
    assert(miss50S4.outcome === 'odd_setup' && miss50S4.remLeft === 46, `50 -> S4 with 2 darts must offer Dart-3 setup recovery (got ${JSON.stringify(miss50S4)})`);

    // 25g. Bot AI checks: zero self-bust on 60/61; Rita avoids 3-dart 101/104 splash traps; 1-dart 60 aims S20
    const rita = bots.BOT_PROFILES.pub_shark;
    const dave = bots.BOT_PROFILES.big_dave;
    const rngBot = engine.createSeededRng(77);
    assert(bots.chooseBotAimBed(rita, { rem: 60, dartsLeft: 1, rivalScore: 200, rng: rngBot }).code === 'S20', 'Rita 1-dart 60 must aim S20 (not T20 bust)');
    for (let k = 0; k < 25; k++) {
      assert(bots.chooseBotAimBed(dave, { rem: 60, dartsLeft: 1, rivalScore: 200, rng: rngBot }).code !== 'T20', 'Big Dave 1-dart 60 must never self-bust on T20');
      assert(bots.chooseBotAimBed(dave, { rem: 61, dartsLeft: 1, rivalScore: 200, rng: rngBot }).code !== 'T20', 'Big Dave 1-dart 61 must never self-bust on T20');
    }
    assert(bots.chooseBotAimBed(rita, { rem: 101, dartsLeft: 3, rivalScore: 200, rng: () => 0 }).code === 'T20', 'Rita 3-dart 101 must open splash-safe T20 (not 2-dart T17)');
    assert(['T19', 'T16'].includes(bots.chooseBotAimBed(rita, { rem: 104, dartsLeft: 3, rivalScore: 200, rng: () => 0 }).code), 'Rita 3-dart 104 must open splash-safe T19/T16 (not T18)');

    // 25h. Source-level locks across main.mjs, real-oche.mjs & pub-modes.mjs
    const mainSrc77 = fs.readFileSync(path.join(ROOT, 'src', 'main.mjs'), 'utf8');
    const roSrc77 = fs.readFileSync(path.join(ROOT, 'src', 'ui', 'real-oche.mjs'), 'utf8');
    const pmSrc77 = fs.readFileSync(path.join(ROOT, 'src', 'ui', 'pub-modes.mjs'), 'utf8');
    for (const token of [
      'sp.scores[idx] === 170',
      'canVisitBust(ch.startScore)',
      "nextSt.outcome === 'cleared'",
      'nextSt.bust && nextSt.targetCompleted',
      'nextSt.bust && nextSt.roundEnded',
      '!ch.isG44Exam',
      '!state.dailyRun',
      'ch.scoringDarts',
      'const rivalWasInBefore = m.rivalIsIn !== false;',
      "if ((state.matchGame || '501') === '501') mastery.record501Win",
      "if (ch.recoveryMode === 'live_double')",
      "highlights.push({ code: '25'",
      '121 CLIMB · TARGET ${ec.st.target}',
    ]) {
      assert(mainSrc77.includes(token), `src/main.mjs missing Wave 1 integrity fix token: ${token}`);
    }
    assert(!mainSrc77.includes('sp.scores[turn]'), 'src/main.mjs must not reference undeclared sp.scores[turn]');
    assert(!mainSrc77.includes("code: 'OBULL'"), 'src/main.mjs must use canonical Outer Bull code "25", not "OBULL"');
    for (const token of ['IMPOSSIBLE_3D_VISITS', 'isPossible3DartCheckout(st.score)', 'priorVisitScored', 'export function stepRealOcheVisit(', 'export function stepRealOcheSingleDart(', 'export function switchRealOcheInputMode(']) {
      assert(roSrc77.includes(token), `src/ui/real-oche.mjs missing darts-rules validation token: ${token}`);
    }
    assert(pmSrc77.includes("cell.tag === 'OUTLAW' ? 'OUTLAW' : cell.tag === 'TWIN' ? 'TWIN' : 'Rule ?'"), 'src/ui/pub-modes.mjs must only mask OUTLAW/TWIN cells with those labels');
    console.log('PASS: Darts Rules, Checkout Math, Bot AI & Gameplay Integrity Regression Lock (?v=77) verified');
  }
  // 26. Permanent 6-Layer QA Shield (Exhaustive Invariants Oracle, Static Contract/Scope Lint, Curriculum Auditor & Self-Mutation Proof ?v=78)
  {
    const { runDartsInvariants } = await import(pathToFileURL(path.join(ROOT, 'sim', 'darts-invariants.mjs')).href);
    const { runStaticLint } = await import(pathToFileURL(path.join(ROOT, 'sim', 'static-lint.mjs')).href);
    const { runCurriculumAudit, findBrokenEquations } = await import(pathToFileURL(path.join(ROOT, 'sim', 'curriculum-audit.mjs')).href);

    await runDartsInvariants({ silent: false });
    await runStaticLint({ silent: false });
    await runCurriculumAudit({ silent: false });

    // Self-Mutation Verification (in-memory, zero file writes): prove our detectors catch real regressions!
    const mainRaw = fs.readFileSync(path.join(ROOT, 'src', 'main.mjs'), 'utf8');
    let caughtUndef = false;
    try {
      await runStaticLint({
        silent: true,
        overrideFiles: { 'src/main.mjs': mainRaw.replace('sp.scores[idx] === 170', 'sp.scores[undeclaredTurnVar] === 170') },
      });
    } catch (e) {
      caughtUndef = /undeclaredTurnVar/i.test(String(e.message));
    }
    assert(caughtUndef, 'Self-mutation failure: static-lint.mjs failed to catch injected undeclared identifier');

    let caughtContract = false;
    try {
      await runStaticLint({
        silent: true,
        overrideFiles: { 'src/main.mjs': mainRaw.replace('121 CLIMB · TARGET ${ec.st.target}', '121 CLIMB · TARGET ${ec.st.targetScore}') },
      });
    } catch (e) {
      caughtContract = /st\.targetScore/i.test(String(e.message));
    }
    assert(caughtContract, 'Self-mutation failure: static-lint.mjs failed to catch injected state-property contract mismatch');

    let caughtOutcome = false;
    try {
      await runStaticLint({
        silent: true,
        overrideFiles: { 'src/main.mjs': mainRaw.replace("if (nextSt.outcome === 'cleared')", "if (nextSt.outcome === 'checkout')") },
      });
    } catch (e) {
      caughtOutcome = /nextSt\.outcome === 'checkout'/i.test(String(e.message));
    }
    assert(caughtOutcome, 'Self-mutation failure: static-lint.mjs failed to catch injected dead outcome literal on 121 Climb');

    let caughtBed = false;
    try {
      await runStaticLint({
        silent: true,
        overrideFiles: { 'src/main.mjs': mainRaw.replace("highlights.push({ code: '25'", "highlights.push({ code: 'OBULL'") },
      });
    } catch (e) {
      caughtBed = /Non-canonical bed code "OBULL"/i.test(String(e.message));
    }
    assert(caughtBed, 'Self-mutation failure: static-lint.mjs failed to catch injected non-canonical OBULL bed code');

    assert(findBrokenEquations('54 - 12 = 40', 'mut1').length === 1, 'Self-mutation failure: curriculum-audit.mjs failed to catch broken equation 54 - 12 = 40');
    assert(findBrokenEquations('188 - 25 = 165', 'mut2').length === 1, 'Self-mutation failure: curriculum-audit.mjs failed to catch broken equation 188 - 25 = 165');

    // Verify Stop hook & GitHub Actions CI workflow wire all 3 permanent QA runners
    const hookSrc = fs.readFileSync(path.join(ROOT, '.agents', 'hooks', 'verify-before-stop.mjs'), 'utf8');
    const ciPath = path.join(ROOT, '.github', 'workflows', 'qa.yml');
    assert(fs.existsSync(ciPath), '.github/workflows/qa.yml must exist for automated CI enforcement');
    const ciSrc = fs.readFileSync(ciPath, 'utf8');
    for (const runner of ['sim/darts-invariants.mjs', 'sim/static-lint.mjs', 'sim/curriculum-audit.mjs']) {
      assert(hookSrc.includes(runner), `Stop hook verify-before-stop.mjs must invoke ${runner}`);
      assert(ciSrc.includes(runner), `GitHub Actions qa.yml must run ${runner}`);
    }
    console.log('PASS: Permanent 6-Layer QA Shield (Invariants Oracle, Static Lint, Curriculum Audit, Self-Mutation Proof, Stop Hook & CI ?v=78) verified');
  }
  // 27. Wave 2 Voice Accuracy Sync & Statistically Optimal Pro EV Routing Tier Gate (?v=79)
  {
    const proRoutes = await import(pathToFileURL(path.join(ROOT, 'src', 'pro-routes.mjs')).href);
    assert(proRoutes.PRO_EV_UPGRADES.length >= 16, `Expected >=16 verified Pro EV upgrade cards, got ${proRoutes.PRO_EV_UPGRADES.length}`);
    assert(proRoutes.SHORTCUT_EFFICIENCY_PCT.pub > 90 && proRoutes.SHORTCUT_EFFICIENCY_PCT.county > 95 && proRoutes.SHORTCUT_EFFICIENCY_PCT.pro > 97, 'Shortcut efficiency metrics must match Bellman MDP bounds');
    assert(proRoutes.DOUBLE_VALUE_RANKING[0].bed === 'D16', 'D16 (32) must rank #1 in computed Double Value Hierarchy');
    const ev65 = proRoutes.getProEvComparison(65, 3, 'county', 'T15');
    assert(ev65 && ev65.isUpgrade && ev65.optimalBed === 'BULL' && ev65.gainPp >= 3.5, `65 (3d) County Pro EV must recommend BULL (+3.5+ pp), got ${JSON.stringify(ev65)}`);
    const ev80 = proRoutes.getProEvComparison(80, 2, 'county', 'T20');
    assert(ev80 && ev80.isUpgrade && ev80.optimalBed === 'D20' && ev80.gainPp >= 1.0, `80 (2d) County Pro EV must recommend D20-D20 (+1.0+ pp), got ${JSON.stringify(ev80)}`);
    const ev132 = proRoutes.getProEvComparison(132, 3, 'pro', 'T20');
    assert(ev132 && ev132.isUpgrade && ev132.optimalBed === 'BULL' && ev132.gainPp >= 3.0, `132 (3d) Pro EV must recommend BULL (+3.0+ pp), got ${JSON.stringify(ev132)}`);

    // Wave 2 voice accuracy assertions in manifest.json (zero stale 12-shot / Miss-Rule-L5 / D20-in-60s / unlinked-163 scripts!)
    assert(/Six to ten/i.test(voiceManifest.clips.stage_cal.text) && !/Twelve/i.test(voiceManifest.clips.stage_cal.text), 'Wave 2 stage_cal must say Six to ten (not Twelve)');
    assert(!/drop-20/i.test(voiceManifest.clips.kev_lesson_l5_below60.text) && /50 Playbook/i.test(voiceManifest.clips.kev_lesson_l5_below60.text), 'Wave 2 kev_lesson_l5_below60 must match Level 5 scope');
    assert(/62, 66, or 70/i.test(voiceManifest.clips.kev_tip_sods.text), 'Wave 2 kev_tip_sods must specify exact 62, 66, or 70 T10 Hub');
    assert(/Single 20 on 52, 56, or 60/i.test(voiceManifest.clips.kev_below60_d20.text), 'Wave 2 kev_below60_d20 must tie Aim High explicitly to S20 on 52/56/60');
    assert(/188/.test(voiceManifest.clips.trap_163.text) && /188/.test(voiceManifest.clips.kev_demo_bogey_2.text), 'Wave 2 trap_163 & kev_demo_bogey_2 must explicitly link two 20s -> 188 -> 163');

    const mainSrc79 = fs.readFileSync(path.join(ROOT, 'src', 'main.mjs'), 'utf8');
    const roSrc79 = fs.readFileSync(path.join(ROOT, 'src', 'ui', 'real-oche.mjs'), 'utf8');
    assert(mainSrc79.includes('data-routingmode=') && mainSrc79.includes('data-protier=') && mainSrc79.includes("challengeId === 'pro_ev'"), 'main.mjs must wire Routing Coach settings, skill tier & Pro EV Masterclass challenge');
    assert(roSrc79.includes('data-rocrouting=') && roSrc79.includes('data-rocprotier=') && roSrc79.includes('getProEvComparison('), 'real-oche.mjs must wire Shortcuts vs Pro EV toggle, tier selector & comparison card');
    console.log('PASS: Wave 2 Voice Accuracy Sync (6 clips) & Statistically Optimal Pro EV Routing Tier (?v=79) verified');
  }
  console.log('ALL SMOKE CHECKS PASSED!');
}

run().catch(err => {
  console.error(err);
  process.exit(1);
});

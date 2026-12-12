/* ============================================================================
   OCHE LIGHT — "At the Real Board" Live Oche Companion (src/ui/real-oche.mjs)
   Physical dartboard scorer, live per-dart @yourdarts route & miss-rule coach,
   optional mental subtraction quiz, and instant 2..189 checkout lookup.
   ============================================================================ */

import {
  FAV_DOUBLES,
  BOGEY_NUMBERS,
  IMPOSSIBLE_3D_VISITS,
  isPossible3DartVisit,
  isPossible3DartCheckout,
  bedValue,
  parseBedCode,
  resolveMatchDart,
  getRealOcheAdvice,
} from '../engine.mjs?v=79';
import {
  SHORTCUT_EFFICIENCY_PCT,
  getProEvComparison,
} from '../pro-routes.mjs?v=79';

const QUICK_VISITS = [26, 41, 45, 60, 81, 85, 100, 140];
const QUICK_LOOKUPS = [170, 129, 107, 99, 84, 74, 68, 50, 49, 32];
const DART_NUMS = [20, 19, 18, 17, 16, 15, 14, 13, 12, 11, 10, 9, 8, 7, 6, 5, 4, 3, 2, 1];

const comp = {
  open: false,
  tab: 'live',          // 'live' | 'lookup'
  inputMode: 'visit',   // 'visit' | 'dart'
  startScore: 501,
  score: 501,
  visitStartScore: 501,
  visitDarts: [],       // [{ code, val }]
  dartsThrown: 0,
  totalScored: 0,
  visits: [],           // [{ before, scored, after, label, dartsCount, bust }]
  undoStack: [],        // full snapshots for clean 1-tap Undo
  ringMod: 'S',         // 'S' | 'T' | 'D'
  entryBuf: '',
  subQuizOn: false,
  pendingSub: null,     // { scored, before, expectedAfter, wrongTries }
  lookupScore: 129,
  lookupDarts: 3,
  lookupBuf: '',
  favDouble: 'D20',
  routingView: 'shortcuts', // 'shortcuts' | 'pro_ev'
  proTier: 'county',        // 'pub' | 'county' | 'pro'
  statusMsg: '',
  statusTone: 'cue',
  legWon: false,
  onFavDoubleChange: null,
  onClose: null,
};

let elBackdrop = null;
let elBody = null;
let elKeyBound = false;

function snapshotState() {
  return {
    score: comp.score,
    visitStartScore: comp.visitStartScore,
    visitDarts: comp.visitDarts.map(d => ({ ...d })),
    dartsThrown: comp.dartsThrown,
    totalScored: comp.totalScored,
    visits: comp.visits.map(v => ({ ...v })),
    pendingSub: comp.pendingSub ? { ...comp.pendingSub } : null,
    legWon: comp.legWon,
  };
}

function pushUndo() {
  comp.undoStack.push(snapshotState());
  if (comp.undoStack.length > 60) comp.undoStack.shift();
}

function resetLeg(startScore = comp.startScore) {
  const s = Math.max(2, Math.min(1001, Math.round(Number(startScore) || 501)));
  comp.startScore = s;
  comp.score = s;
  comp.visitStartScore = s;
  comp.visitDarts = [];
  comp.dartsThrown = 0;
  comp.totalScored = 0;
  comp.visits = [];
  comp.undoStack = [];
  comp.entryBuf = '';
  comp.pendingSub = null;
  comp.legWon = false;
  comp.statusMsg = `Fresh ${s} leg chalked — step up to your real board!`;
  comp.statusTone = 'cue';
  renderCompanion();
}

function setStatus(msg, tone = 'cue') {
  comp.statusMsg = msg;
  comp.statusTone = tone;
}

function undoLastAction() {
  if (!comp.undoStack.length) {
    setStatus('Nothing to undo yet.', 'cue');
    renderCompanion();
    return;
  }
  const prev = comp.undoStack.pop();
  comp.score = prev.score;
  comp.visitStartScore = prev.visitStartScore;
  comp.visitDarts = prev.visitDarts;
  comp.dartsThrown = prev.dartsThrown;
  comp.totalScored = prev.totalScored;
  comp.visits = prev.visits;
  comp.pendingSub = prev.pendingSub;
  comp.legWon = prev.legWon;
  comp.entryBuf = '';
  setStatus(`Undid last entry — back on ${comp.score}.`, 'ok');
  renderCompanion();
}

// Pure DOM-free Real Oche leg-state factory & reducers (tested directly in Node & used live by UI handlers!)
export function createRealOcheState(startScore = 501) {
  const s = Math.max(2, Math.min(1001, Math.round(Number(startScore) || 501)));
  return {
    startScore: s,
    score: s,
    visitStartScore: s,
    visitDarts: [],
    dartsThrown: 0,
    totalScored: 0,
    visits: [],
    inputMode: 'visit',
    entryBuf: '',
    subQuizOn: false,
    pendingSub: null,
    legWon: false,
    statusMsg: `Fresh ${s} leg chalked — step up to your real board!`,
    statusTone: 'cue',
  };
}

export function switchRealOcheInputMode(st, nextMode) {
  if (nextMode !== st.inputMode && st.visitDarts.length > 0) {
    const visitSum = st.visitDarts.reduce((s, d) => s + d.val, 0);
    st.visits.unshift({
      before: st.visitStartScore,
      scored: visitSum,
      after: st.score,
      label: st.visitDarts.map(d => d.code).join(' · '),
      dartsCount: st.visitDarts.length,
      bust: false,
    });
    st.visitStartScore = st.score;
    st.visitDarts = [];
  }
  st.inputMode = nextMode;
  st.pendingSub = null;
  st.entryBuf = '';
  return st;
}

export function stepRealOcheVisit(st, rawVal, { onBeforeMutate = null } = {}) {
  if (st.legWon) {
    st.statusMsg = 'Leg finished! Tap New Leg to start another.';
    st.statusTone = 'ok';
    return { accepted: false, reason: 'leg_won' };
  }
  const val = Math.round(Number(rawVal));
  if (!isPossible3DartVisit(val)) {
    st.statusMsg = IMPOSSIBLE_3D_VISITS.has(val)
      ? `${val} is not a possible 3-dart visit total in darts (try 0–180 excluding 163, 166, 169, 172, 173, 175, 176, 178, 179).`
      : 'Enter a valid 3-dart visit score between 0 and 180.';
    st.statusTone = 'warn';
    return { accepted: false, reason: IMPOSSIBLE_3D_VISITS.has(val) ? 'impossible_visit' : 'out_of_range' };
  }
  const remAfter = st.score - val;
  if (remAfter === 0 && !isPossible3DartCheckout(st.score)) {
    st.statusMsg = st.score > 170
      ? `Cannot check out ${st.score} on a Double Out — the maximum 3-dart checkout is 170!`
      : `Cannot check out ${st.score} in 3 darts — ${st.score} is a Bogey Number (no Double-Out finish)!`;
    st.statusTone = 'warn';
    st.entryBuf = '';
    return { accepted: false, reason: 'impossible_checkout' };
  }
  if (remAfter < 0 || remAfter === 1) {
    if (onBeforeMutate) onBeforeMutate();
    st.dartsThrown += 3;
    st.visits.unshift({ before: st.score, scored: 0, after: st.score, label: `BUST (${val})`, dartsCount: 3, bust: true });
    st.entryBuf = '';
    st.statusMsg = `BUST! ${val} from ${st.score} — stays on ${st.score}.`;
    st.statusTone = 'warn';
    return { accepted: true, bust: true, won: false };
  }
  if (st.subQuizOn && remAfter > 0) {
    st.pendingSub = { scored: val, before: st.score, expectedAfter: remAfter, wrongTries: 0 };
    st.entryBuf = '';
    st.statusMsg = `Mental Chalk: ${st.score} − ${val} = ? Type what's left!`;
    st.statusTone = 'cue';
    return { accepted: true, pendingQuiz: true, bust: false, won: false };
  }
  if (onBeforeMutate) onBeforeMutate();
  const before = st.score;
  st.score = remAfter;
  st.visitStartScore = remAfter;
  st.visitDarts = [];
  st.dartsThrown += 3;
  st.totalScored += val;
  st.visits.unshift({ before, scored: val, after: remAfter, label: `${val}`, dartsCount: 3, bust: false });
  st.entryBuf = '';
  st.pendingSub = null;
  if (remAfter === 0) {
    st.legWon = true;
    const avg = st.dartsThrown ? ((st.totalScored / st.dartsThrown) * 3).toFixed(1) : '0.0';
    st.statusMsg = `🎯 GAME SHOT! Checked out ${before} in ${st.dartsThrown} darts (${avg} avg)!`;
    st.statusTone = 'ok';
    return { accepted: true, bust: false, won: true };
  }
  st.statusMsg = `Chalked ${val} → ${remAfter} left.`;
  st.statusTone = 'ok';
  return { accepted: true, bust: false, won: false };
}

export function stepRealOcheSingleDart(st, code, { onBeforeMutate = null } = {}) {
  if (st.legWon) {
    st.statusMsg = 'Leg finished! Tap New Leg to start another.';
    st.statusTone = 'ok';
    return { accepted: false, reason: 'leg_won' };
  }
  if (onBeforeMutate) onBeforeMutate();
  const bed = parseBedCode(code) || { code: 'MISS', ring: 'MISS', sector: 0, value: 0 };
  if (st.visitDarts.length === 0) {
    st.visitStartScore = st.score;
  }
  const beforeVisit = st.visitStartScore;
  const res = resolveMatchDart(st.score, bed, { doubleIn: false, isIn: true, visitStartScore: beforeVisit });
  st.dartsThrown += 1;

  if (res.bust) {
    const dartsUsed = st.visitDarts.length + 1;
    const priorVisitScored = st.visitDarts.reduce((s, d) => s + d.val, 0);
    st.totalScored = Math.max(0, st.totalScored - priorVisitScored);
    st.score = beforeVisit;
    st.visits.unshift({
      before: beforeVisit,
      scored: 0,
      after: beforeVisit,
      label: `${[...st.visitDarts.map(d => d.code), bed.code].join(' ')} BUST`,
      dartsCount: dartsUsed,
      bust: true,
    });
    st.visitDarts = [];
    st.statusMsg = `BUST on ${bed.code}! Score returns to ${beforeVisit}.`;
    st.statusTone = 'warn';
    return { accepted: true, bust: true, won: false };
  }

  st.score = res.newScore;
  st.totalScored += bed.value;
  st.visitDarts.push({ code: bed.code, val: bed.value });

  if (res.doubledOut) {
    const visitSum = st.visitDarts.reduce((s, d) => s + d.val, 0);
    st.visits.unshift({
      before: beforeVisit,
      scored: visitSum,
      after: 0,
      label: st.visitDarts.map(d => d.code).join(' · '),
      dartsCount: st.visitDarts.length,
      bust: false,
    });
    st.visitDarts = [];
    st.legWon = true;
    const avg = st.dartsThrown ? ((st.totalScored / st.dartsThrown) * 3).toFixed(1) : '0.0';
    st.statusMsg = `🎯 GAME SHOT on ${bed.code}! Checked out in ${st.dartsThrown} darts (${avg} avg)!`;
    st.statusTone = 'ok';
    return { accepted: true, bust: false, won: true };
  }

  if (st.visitDarts.length >= 3) {
    const visitSum = st.visitDarts.reduce((s, d) => s + d.val, 0);
    st.visits.unshift({
      before: beforeVisit,
      scored: visitSum,
      after: st.score,
      label: `${st.visitDarts.map(d => d.code).join(' · ')} (${visitSum})`,
      dartsCount: 3,
      bust: false,
    });
    st.visitDarts = [];
    st.visitStartScore = st.score;
    st.statusMsg = `Visit complete: ${visitSum} → ${st.score} left!`;
    st.statusTone = 'ok';
  } else {
    const left = 3 - st.visitDarts.length;
    st.statusMsg = `${bed.code} (${bed.value}) → ${st.score} left · ${left} dart${left === 1 ? '' : 's'} in hand!`;
    st.statusTone = 'ok';
  }
  return { accepted: true, bust: false, won: false };
}

function applyVisitScore(rawVal) {
  stepRealOcheVisit(comp, rawVal, { onBeforeMutate: pushUndo });
  renderCompanion();
}

function commitVisitTotal(val, remAfter) {
  pushUndo();
  const before = comp.score;
  comp.score = remAfter;
  comp.visitStartScore = remAfter;
  comp.visitDarts = [];
  comp.dartsThrown += 3;
  comp.totalScored += val;
  comp.visits.unshift({ before, scored: val, after: remAfter, label: `${val}`, dartsCount: 3, bust: false });
  comp.entryBuf = '';
  comp.pendingSub = null;
  if (remAfter === 0) {
    comp.legWon = true;
    const avg = comp.dartsThrown ? ((comp.totalScored / comp.dartsThrown) * 3).toFixed(1) : '0.0';
    setStatus(`🎯 GAME SHOT! Checked out ${before} in ${comp.dartsThrown} darts (${avg} avg)!`, 'ok');
  } else {
    setStatus(`Chalked ${val} → ${remAfter} left.`, 'ok');
  }
  renderCompanion();
}

function submitSubQuizAnswer() {
  if (!comp.pendingSub) return;
  const guess = parseInt(comp.entryBuf, 10);
  if (!Number.isFinite(guess)) return;
  if (guess === comp.pendingSub.expectedAfter) {
    const { scored, expectedAfter } = comp.pendingSub;
    commitVisitTotal(scored, expectedAfter);
    setStatus(`Spot on! ${comp.visits[0].before} − ${scored} = ${expectedAfter}!`, 'ok');
    renderCompanion();
  } else {
    comp.pendingSub.wrongTries += 1;
    comp.entryBuf = '';
    if (comp.pendingSub.wrongTries >= 2) {
      setStatus(`Not ${guess} — hint: ${comp.pendingSub.before} − ${comp.pendingSub.scored} ends in ${comp.pendingSub.expectedAfter % 10}!`, 'warn');
    } else {
      setStatus(`Not ${guess} — try ${comp.pendingSub.before} − ${comp.pendingSub.scored} again!`, 'warn');
    }
    renderCompanion();
  }
}

function applySingleDart(code) {
  stepRealOcheSingleDart(comp, code, { onBeforeMutate: pushUndo });
  renderCompanion();
}

function renderAdviceCard(advice, { hideRoute = false } = {}) {
  if (hideRoute) {
    return `
      <div class="roc-advice-card quiz-masked">
        <div class="roc-adv-top">
          <span class="roc-badge">🧠 MENTAL SUBTRACTION QUIZ</span>
        </div>
        <div class="roc-adv-headline">${comp.pendingSub.before} − ${comp.pendingSub.scored} = ?</div>
        <div class="roc-adv-cue">Chalk the remaining score on the keypad below to reveal your Oche Light pro route!</div>
      </div>
    `;
  }
  const routePills = advice.route.length
    ? advice.route.map((b, i) => `${i > 0 ? '<span class="roc-arrow">→</span>' : ''}<span class="roc-bed-pill ${b.startsWith('D') || b === 'BULL' ? 'dbl' : b.startsWith('T') ? 'trp' : 'sng'}">${b}</span>`).join('')
    : `<span class="roc-adv-headline">${advice.headline}</span>`;
  const altsHtml = advice.alts && advice.alts.length
    ? `<div class="roc-alts"><strong>Alt:</strong> ${advice.alts.slice(0, 2).map(a => a.join(' → ')).join(' &nbsp;·&nbsp; ')}</div>`
    : '';
  const fdiHtml = advice.fdiRule
    ? `<div class="roc-fdi-strip">🟡 <strong>${advice.fdiRule.decade} Rule of ${advice.fdiRule.sum}:</strong> ${advice.fdiRule.tNum} (T${advice.fdiRule.tNum}) + ${advice.fdiRule.dNum} (D${advice.fdiRule.dNum}) = ${advice.fdiRule.sum}</div>`
    : '';
  const missHtml = advice.missRecovery
    ? `<div class="roc-miss-strip"><strong>Miss Rule:</strong> ${advice.missRecovery}</div>`
    : '';
  const trapHtml = advice.trapWarning
    ? `<div class="roc-trap-strip">⚠️ ${advice.trapWarning}</div>`
    : '';

  // Statistically proven Pro EV comparison strip (exact 2D Gaussian Bellman MDP checkout %!)
  const ev = getProEvComparison(advice.score, advice.dartsLeft, comp.proTier, advice.route[0]);
  let evHtml = '';
  if (ev) {
    const eff = SHORTCUT_EFFICIENCY_PCT[ev.tier] || 96.5;
    const metricLbl = ev.metric === 'nextVisitOut' ? 'Next-Visit Out' : 'This-Visit Out';
    if (ev.isUpgrade && ev.upgradeCard) {
      const u = ev.upgradeCard;
      const showProHero = comp.routingView === 'pro_ev';
      evHtml = `
        <div class="roc-ev-strip${showProHero ? ' pro-active' : ''}">
          <div class="roc-ev-head">
            <span>📊 <strong>PRO EV (${ev.tierLabel})</strong> · ${u.principle}</span>
            <span class="roc-ev-delta">+${ev.gainPp.toFixed(1)} pp</span>
          </div>
          <div class="roc-ev-bars">
            <div><span class="roc-ev-lbl">⚡ Shortcut (${u.shortcutRoute}):</span> <strong>${ev.shortcutPct.toFixed(1)}%</strong></div>
            <div><span class="roc-ev-lbl">📊 Stat-Optimal (${u.proRoute}):</span> <strong class="ev-win">${ev.optimalPct.toFixed(1)}%</strong> <span class="roc-ev-sub">(${metricLbl})</span></div>
          </div>
          <div class="roc-ev-why"><b>Why shortcut is easier:</b> ${u.whyShortcutEasier}</div>
          <div class="roc-ev-why"><b>Why Pro EV wins more legs:</b> ${u.whyProHigherEv}</div>
        </div>
      `;
    } else {
      evHtml = `
        <div class="roc-ev-strip parity">
          <div class="roc-ev-head">
            <span>📊 <strong>${ev.tierLabel} Stats</strong> · ${metricLbl}: <strong>${ev.optimalPct.toFixed(1)}%</strong> · Avg Visits: <strong>${ev.vTurns.toFixed(2)}</strong></span>
            <span class="roc-ev-tag">Shortcut ≈ Optimal (${eff}% avg)</span>
          </div>
        </div>
      `;
    }
  }

  return `
    <div class="roc-advice-card cat-${advice.category}">
      <div class="roc-adv-top">
        <span class="roc-badge">${advice.badge}</span>
        <span class="roc-darts-tag">${advice.dartsLeft} dart${advice.dartsLeft === 1 ? '' : 's'} · Fav ${advice.favDouble}</span>
      </div>
      <div class="roc-route-row">${routePills}</div>
      ${altsHtml}
      <div class="roc-adv-cue">${advice.cue}</div>
      ${fdiHtml}
      ${missHtml}
      ${trapHtml}
      ${evHtml}
    </div>
  `;
}

function renderCompanion() {
  if (!elBody) return;
  const dartsLeftInVisit = comp.inputMode === 'dart' ? Math.max(1, 3 - comp.visitDarts.length) : 3;
  const avg3 = comp.dartsThrown > 0 ? ((comp.totalScored / comp.dartsThrown) * 3).toFixed(1) : '—';

  const favBtns = FAV_DOUBLES.map(d =>
    `<button type="button" class="seg-btn ${comp.favDouble === d ? 'active' : ''}" data-rocfav="${d}">${d}</button>`
  ).join('');
  const tierBtns = ['pub', 'county', 'pro'].map(tid =>
    `<button type="button" class="seg-btn ${comp.proTier === tid ? 'active' : ''}" data-rocprotier="${tid}">${tid === 'pub' ? 'Pub' : tid === 'county' ? 'County' : 'Pro'}</button>`
  ).join('');
  const routingBtns = `
    <div class="roc-ev-bar">
      <div class="seg-group">
        <button type="button" class="seg-btn ${comp.routingView === 'shortcuts' ? 'active' : ''}" data-rocrouting="shortcuts">⚡ Shortcuts</button>
        <button type="button" class="seg-btn ${comp.routingView === 'pro_ev' ? 'active' : ''}" data-rocrouting="pro_ev">📊 Pro EV</button>
      </div>
      <div class="seg-group" title="Skill dispersion tier for exact checkout %">${tierBtns}</div>
    </div>
  `;

  if (comp.tab === 'lookup') {
    const advice = getRealOcheAdvice(comp.lookupScore, comp.lookupDarts, comp.favDouble);
    elBody.innerHTML = `
      <div class="roc-controls-bar">
        <div class="seg-group">
          ${[3, 2, 1].map(n => `<button type="button" class="seg-btn ${comp.lookupDarts === n ? 'active' : ''}" data-rocldarts="${n}">${n} Dart${n > 1 ? 's' : ''}</button>`).join('')}
        </div>
        <div class="seg-group">${favBtns}</div>
      </div>
      ${routingBtns}

      <div class="roc-lookup-score-bar">
        <div>
          <div class="roc-kicker">CHECKOUT LOOKUP (2–189)</div>
          <div class="roc-big-score">${comp.lookupBuf || comp.lookupScore}</div>
        </div>
        <div class="roc-quick-chips">
          ${QUICK_LOOKUPS.map(s => `<button type="button" class="roc-chip ${comp.lookupScore === s ? 'active' : ''}" data-rocljump="${s}">${s}</button>`).join('')}
        </div>
      </div>

      ${renderAdviceCard(advice)}

      <div class="roc-numpad">
        ${['1','2','3','4','5','6','7','8','9','CLR','0','⌫'].map(k =>
          `<button type="button" class="roc-np-key ${k === 'CLR' || k === '⌫' ? 'util' : ''}" data-roclkey="${k}">${k}</button>`
        ).join('')}
      </div>
    `;
  } else {
    const advice = getRealOcheAdvice(comp.score, dartsLeftInVisit, comp.favDouble);
    const recentHtml = comp.visits.slice(0, 4).map(v =>
      `<span class="roc-hist-pill ${v.bust ? 'bust' : ''}">${v.before} → ${v.after} <em>(${v.label})</em></span>`
    ).join('');

    const inputHtml = comp.inputMode === 'visit'
      ? `
        <div class="roc-entry-bar">
          <div class="roc-entry-val ${comp.pendingSub ? 'quiz' : ''}">
            <span class="roc-entry-lbl">${comp.pendingSub ? `WHAT'S LEFT (${comp.pendingSub.before} − ${comp.pendingSub.scored})?` : 'VISIT SCORE (0–180)'}</span>
            <strong id="roc-entry-num">${comp.entryBuf || '0'}</strong>
          </div>
          <button type="button" class="roc-submit-btn" data-rocsubmit="1">${comp.pendingSub ? 'Check ✓' : 'Chalk ✓'}</button>
        </div>
        ${!comp.pendingSub ? `
          <div class="roc-presets">
            ${QUICK_VISITS.map(v => `<button type="button" class="roc-chip" data-rocpreset="${v}">${v}</button>`).join('')}
          </div>
        ` : ''}
        <div class="roc-numpad">
          ${['1','2','3','4','5','6','7','8','9','CLR','0','⌫'].map(k =>
            `<button type="button" class="roc-np-key ${k === 'CLR' || k === '⌫' ? 'util' : ''}" data-rockey="${k}">${k}</button>`
          ).join('')}
        </div>
      `
      : `
        <div class="roc-dart-visit-bar">
          <div class="seg-group">
            <button type="button" class="seg-btn ${comp.ringMod === 'S' ? 'active' : ''}" data-rocring="S">Single (S)</button>
            <button type="button" class="seg-btn ${comp.ringMod === 'T' ? 'active' : ''}" data-rocring="T">Treble (T)</button>
            <button type="button" class="seg-btn ${comp.ringMod === 'D' ? 'active' : ''}" data-rocring="D">Double (D)</button>
          </div>
          <div class="roc-cur-darts">
            ${[0, 1, 2].map(i => {
              const d = comp.visitDarts[i];
              return `<span class="roc-dart-slot ${d ? 'filled' : ''}">${d ? `${d.code} (${d.val})` : `Dart ${i + 1}`}</span>`;
            }).join('')}
          </div>
        </div>
        <div class="roc-dart-grid">
          ${DART_NUMS.map(n => {
            const code = `${comp.ringMod}${n}`;
            return `<button type="button" class="roc-dart-btn mod-${comp.ringMod.toLowerCase()}" data-rocdart="${code}">${code}</button>`;
          }).join('')}
        </div>
        <div class="roc-bull-row">
          <button type="button" class="roc-dart-btn bull-25" data-rocdart="25">25 (Outer)</button>
          <button type="button" class="roc-dart-btn bull-50" data-rocdart="BULL">BULL (50)</button>
          <button type="button" class="roc-dart-btn miss-0" data-rocdart="MISS">MISS (0)</button>
        </div>
      `;

    elBody.innerHTML = `
      <div class="roc-controls-bar">
        <div class="seg-group">
          ${[501, 301, 170].map(s => `<button type="button" class="seg-btn ${comp.startScore === s ? 'active' : ''}" data-rocstart="${s}">${s}</button>`).join('')}
          <button type="button" class="seg-btn" data-roccustom="1">Custom</button>
        </div>
        <div class="seg-group">${favBtns}</div>
      </div>

      <div class="roc-slate-hero">
        <div class="roc-slate-left">
          <div class="roc-kicker">${comp.legWon ? 'GAME SHOT!' : `REMAINING · ${comp.startScore} DOUBLE OUT`}</div>
          <div class="roc-big-score" id="roc-live-score">${comp.pendingSub ? '???' : comp.score}</div>
        </div>
        <div class="roc-slate-stats">
          <div><span>Darts</span><strong>${comp.dartsThrown}</strong></div>
          <div><span>3-Dart Avg</span><strong>${avg3}</strong></div>
          <div class="roc-slate-btns">
            <button type="button" class="dqa-btn" data-rocundo="1" ${comp.undoStack.length ? '' : 'disabled'}>↶ Undo</button>
            <button type="button" class="dqa-btn" data-rocreset="1">↺ New</button>
          </div>
        </div>
      </div>

      ${renderAdviceCard(advice, { hideRoute: Boolean(comp.pendingSub) })}

      <div class="roc-mode-row">
        <div class="seg-group">
          <button type="button" class="seg-btn ${comp.inputMode === 'visit' ? 'active' : ''}" data-rocinput="visit">Visit Total</button>
          <button type="button" class="seg-btn ${comp.inputMode === 'dart' ? 'active' : ''}" data-rocinput="dart">Per-Dart Live</button>
        </div>
        ${comp.inputMode === 'visit' ? `
          <button type="button" class="dqa-btn ${comp.subQuizOn ? 'on' : ''}" data-rocsubquiz="1" title="Hide the new score until you subtract it mentally!">🧠 Sub Quiz: ${comp.subQuizOn ? 'On' : 'Off'}</button>
        ` : ''}
      </div>

      ${inputHtml}

      ${comp.statusMsg ? `<div class="roc-status tone-${comp.statusTone}">${comp.statusMsg}</div>` : ''}
      ${recentHtml ? `<div class="roc-history">${recentHtml}</div>` : ''}
    `;
  }

  // Sync top-level tab active state
  elBackdrop.querySelectorAll('[data-roctab]').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.roctab === comp.tab);
  });

  bindBodyHandlers();
}

function bindBodyHandlers() {
  if (!elBody) return;
  elBody.querySelectorAll('[data-rocfav]').forEach(b => b.addEventListener('click', () => {
    comp.favDouble = b.dataset.rocfav;
    if (typeof comp.onFavDoubleChange === 'function') comp.onFavDoubleChange(comp.favDouble);
    renderCompanion();
  }));
  elBody.querySelectorAll('[data-rocrouting]').forEach(b => b.addEventListener('click', () => {
    comp.routingView = b.dataset.rocrouting === 'pro_ev' ? 'pro_ev' : 'shortcuts';
    renderCompanion();
  }));
  elBody.querySelectorAll('[data-rocprotier]').forEach(b => b.addEventListener('click', () => {
    comp.proTier = ['pub', 'county', 'pro'].includes(b.dataset.rocprotier) ? b.dataset.rocprotier : 'county';
    renderCompanion();
  }));
  elBody.querySelectorAll('[data-rocstart]').forEach(b => b.addEventListener('click', () => {
    resetLeg(parseInt(b.dataset.rocstart, 10));
  }));
  const customBtn = elBody.querySelector('[data-roccustom]');
  if (customBtn) customBtn.addEventListener('click', () => {
    const raw = window.prompt('Start score (2 to 1001, e.g. 129 or 84):', String(comp.score));
    if (raw === null) return;
    const n = parseInt(raw, 10);
    if (Number.isFinite(n) && n >= 2 && n <= 1001) resetLeg(n);
  });
  const undoBtn = elBody.querySelector('[data-rocundo]');
  if (undoBtn) undoBtn.addEventListener('click', undoLastAction);
  const resetBtn = elBody.querySelector('[data-rocreset]');
  if (resetBtn) resetBtn.addEventListener('click', () => resetLeg(comp.startScore));

  elBody.querySelectorAll('[data-rocinput]').forEach(b => b.addEventListener('click', () => {
    switchRealOcheInputMode(comp, b.dataset.rocinput);
    renderCompanion();
  }));
  const sqBtn = elBody.querySelector('[data-rocsubquiz]');
  if (sqBtn) sqBtn.addEventListener('click', () => {
    comp.subQuizOn = !comp.subQuizOn;
    comp.pendingSub = null;
    setStatus(comp.subQuizOn ? 'Mental Subtraction Quiz ON — chalk what\'s left after each visit!' : 'Mental Subtraction Quiz OFF — auto-subtracting.', 'cue');
    renderCompanion();
  });
  elBody.querySelectorAll('[data-rocpreset]').forEach(b => b.addEventListener('click', () => {
    applyVisitScore(parseInt(b.dataset.rocpreset, 10));
  }));
  const subBtn = elBody.querySelector('[data-rocsubmit]');
  if (subBtn) subBtn.addEventListener('click', () => {
    if (comp.pendingSub) submitSubQuizAnswer();
    else applyVisitScore(comp.entryBuf === '' ? 0 : parseInt(comp.entryBuf, 10));
  });
  elBody.querySelectorAll('[data-rockey]').forEach(b => b.addEventListener('click', () => {
    const k = b.dataset.rockey;
    if (k === 'CLR') comp.entryBuf = '';
    else if (k === '⌫') comp.entryBuf = comp.entryBuf.slice(0, -1);
    else if (comp.entryBuf.length < 3) comp.entryBuf += k;
    const out = document.getElementById('roc-entry-num');
    if (out) out.textContent = comp.entryBuf || '0';
  }));
  elBody.querySelectorAll('[data-rocring]').forEach(b => b.addEventListener('click', () => {
    comp.ringMod = b.dataset.rocring;
    renderCompanion();
  }));
  elBody.querySelectorAll('[data-rocdart]').forEach(b => b.addEventListener('click', () => {
    applySingleDart(b.dataset.rocdart);
  }));

  // Lookup tab controls
  elBody.querySelectorAll('[data-rocldarts]').forEach(b => b.addEventListener('click', () => {
    comp.lookupDarts = parseInt(b.dataset.rocldarts, 10);
    renderCompanion();
  }));
  elBody.querySelectorAll('[data-rocljump]').forEach(b => b.addEventListener('click', () => {
    comp.lookupScore = parseInt(b.dataset.rocljump, 10);
    comp.lookupBuf = '';
    renderCompanion();
  }));
  elBody.querySelectorAll('[data-roclkey]').forEach(b => b.addEventListener('click', () => {
    const k = b.dataset.roclkey;
    if (k === 'CLR') { comp.lookupBuf = ''; }
    else if (k === '⌫') { comp.lookupBuf = comp.lookupBuf.slice(0, -1); }
    else if (comp.lookupBuf.length < 3) { comp.lookupBuf += k; }
    const val = parseInt(comp.lookupBuf, 10);
    if (Number.isFinite(val) && val >= 2 && val <= 501) comp.lookupScore = val;
    renderCompanion();
  }));
}

function handleCompanionKey(e) {
  if (!comp.open) return;
  if (e.key === 'Escape') {
    e.preventDefault();
    e.stopImmediatePropagation();
    closeRealOcheCompanion();
    return;
  }
  if (e.key >= '0' && e.key <= '9') {
    e.preventDefault();
    e.stopImmediatePropagation();
    if (comp.tab === 'lookup') {
      if (comp.lookupBuf.length < 3) comp.lookupBuf += e.key;
      const val = parseInt(comp.lookupBuf, 10);
      if (Number.isFinite(val) && val >= 2 && val <= 501) comp.lookupScore = val;
      renderCompanion();
    } else if (comp.inputMode === 'visit') {
      if (comp.entryBuf.length < 3) comp.entryBuf += e.key;
      const out = document.getElementById('roc-entry-num');
      if (out) out.textContent = comp.entryBuf || '0';
    }
    return;
  }
  if (e.key === 'Backspace') {
    e.preventDefault();
    e.stopImmediatePropagation();
    if (comp.tab === 'lookup') {
      comp.lookupBuf = comp.lookupBuf.slice(0, -1);
      const val = parseInt(comp.lookupBuf, 10);
      if (Number.isFinite(val) && val >= 2 && val <= 501) comp.lookupScore = val;
      renderCompanion();
    } else if (comp.inputMode === 'visit') {
      comp.entryBuf = comp.entryBuf.slice(0, -1);
      const out = document.getElementById('roc-entry-num');
      if (out) out.textContent = comp.entryBuf || '0';
    }
    return;
  }
  if (e.key === 'Enter' && comp.tab === 'live' && comp.inputMode === 'visit') {
    e.preventDefault();
    e.stopImmediatePropagation();
    if (comp.pendingSub) submitSubQuizAnswer();
    else applyVisitScore(comp.entryBuf === '' ? 0 : parseInt(comp.entryBuf, 10));
  }
}

function ensureDom() {
  if (elBackdrop) return true;
  elBackdrop = document.getElementById('real-oche-backdrop');
  elBody = document.getElementById('real-oche-body');
  if (!elBackdrop || !elBody) return false;
  const closeBtn = document.getElementById('real-oche-close');
  if (closeBtn) closeBtn.addEventListener('click', closeRealOcheCompanion);
  elBackdrop.addEventListener('click', (e) => {
    if (e.target === elBackdrop) closeRealOcheCompanion();
  });
  elBackdrop.querySelectorAll('[data-roctab]').forEach(btn => {
    btn.addEventListener('click', () => {
      comp.tab = btn.dataset.roctab;
      renderCompanion();
    });
  });
  if (!elKeyBound) {
    elKeyBound = true;
    window.addEventListener('keydown', handleCompanionKey, true);
  }
  return true;
}

export function isRealOcheOpen() {
  return Boolean(comp.open);
}

export function openRealOcheCompanion({ favDouble = 'D20', tab = 'live', onFavDoubleChange = null, onClose = null } = {}) {
  if (!ensureDom()) return false;
  comp.favDouble = FAV_DOUBLES.includes(favDouble) ? favDouble : 'D20';
  comp.tab = tab === 'lookup' ? 'lookup' : 'live';
  comp.onFavDoubleChange = onFavDoubleChange;
  comp.onClose = onClose;
  comp.open = true;
  elBackdrop.classList.add('open');
  renderCompanion();
  return true;
}

export function closeRealOcheCompanion() {
  if (!comp.open) return;
  comp.open = false;
  if (elBackdrop) elBackdrop.classList.remove('open');
  if (typeof comp.onClose === 'function') comp.onClose();
}

import {
  CHALKER_FORMATS, getChalkerFormat, getChalkerGrade,
} from '../engine.mjs?v=63';
import { BOT_PROFILES } from '../bots.mjs?v=63';

const CHALKER_RIVAL_ORDER = ['big_dave', 'steady_eddie', 'nervy_nigel', 'treble_hunter', 'pub_shark'];

let _elBackdrop = null;
let _elTitle = null;
let _elBody = null;
let _bound = false;
let _onDismiss = null;
let _lastConfig = {
  game: 301,
  formatId: 'bo3',
  rivalAId: 'big_dave',
  rivalBId: 'pub_shark',
};

function esc(s) {
  return String(s == null ? '' : s)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;')
    .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function ensureDom() {
  if (!_elBackdrop) {
    _elBackdrop = document.getElementById('chalker-modal-backdrop');
    _elTitle = document.getElementById('chalker-modal-title');
    _elBody = document.getElementById('chalker-modal-body');
  }
  if (_elBackdrop && !_bound) {
    _bound = true;
    const closeBtn = document.getElementById('chalker-modal-close');
    if (closeBtn) closeBtn.addEventListener('click', () => closeChalkerModal({ userDismissed: true }));
    _elBackdrop.addEventListener('click', (e) => {
      if (e.target === _elBackdrop) closeChalkerModal({ userDismissed: true });
    });
  }
  return Boolean(_elBackdrop && _elBody);
}

export function isChalkerModalOpen() {
  return Boolean(_elBackdrop && _elBackdrop.classList.contains('open'));
}

export function closeChalkerModal({ userDismissed = false } = {}) {
  if (_elBackdrop) _elBackdrop.classList.remove('open');
  const cb = _onDismiss;
  _onDismiss = null;
  if (userDismissed && typeof cb === 'function') cb();
}

export function openChalkerSetupModal({ stats = null, initialConfig = null, onStart = null, onDismiss = null } = {}) {
  if (!ensureDom()) return;
  _onDismiss = typeof onDismiss === 'function' ? onDismiss : null;
  if (initialConfig) _lastConfig = { ..._lastConfig, ...initialConfig };
  if (_elTitle) _elTitle.textContent = '📝 ON THE CHALKS · PUB MARKER DUTY';

  const render = () => {
    const cfg = _lastConfig;
    const fmt = getChalkerFormat(cfg.formatId);
    const rvA = BOT_PROFILES[cfg.rivalAId] || BOT_PROFILES.big_dave;
    const rvB = BOT_PROFILES[cfg.rivalBId] || BOT_PROFILES.pub_shark;

    const renderRivalGrid = (side, selectedId) => CHALKER_RIVAL_ORDER.map(rid => {
      const b = BOT_PROFILES[rid];
      const active = rid === selectedId;
      return `
        <button type="button" class="chk-rival-pick${active ? ' active' : ''}" data-side="${side}" data-rid="${rid}">
          <img class="rival-coaster chk-pick-coaster" src="${b.portrait}" alt="${esc(b.name)}" />
          <span class="chk-pick-name">${esc(b.short)}</span>
        </button>
      `;
    }).join('');

    const statsBar = stats && (stats.shiftsWon > 0 || stats.bootedCount > 0)
      ? `<div class="chk-prev-stats">
           <span>Shifts Completed: <strong>${stats.shiftsWon}</strong></span>
           <span>Best Accuracy: <strong>${stats.bestAcc}%</strong></span>
           <span>Pints Earned: <strong>🍺 ${stats.pintsEarned}</strong></span>
           ${stats.bootedCount > 0 ? `<span>Booted: <strong>🚫 ${stats.bootedCount}</strong></span>` : ''}
         </div>`
      : '';

    _elBody.innerHTML = `
      <div class="chk-intro-box">
        <strong>You're on the chalks, mate!</strong> Two pub regulars throw real 3D darts while <strong>you</strong> add each visit, subtract from their column, spot <strong>💥 BUSTS</strong>, and shout <strong>📣 CALL + FINISH!</strong> whenever a player lands on a checkout (2–170, bar the 7 bogeys). Mess up or forget to call a finish and the players will lose patience — Coach Trev's right beside you with quiet shortcut hints!
      </div>

      ${statsBar}

      <div class="chk-sec">
        <div class="chk-sec-lbl">1. Starting Score</div>
        <div class="seg-group">
          <button type="button" class="seg-btn${cfg.game === 301 ? ' active' : ''}" data-cgame="301">301 (Snappy Pub Shift)</button>
          <button type="button" class="seg-btn${cfg.game === 501 ? ' active' : ''}" data-cgame="501">501 (Full League Shift)</button>
        </div>
      </div>

      <div class="chk-sec">
        <div class="chk-sec-lbl">2. Match Length <span class="chk-sec-sub">— ${esc(fmt.desc)}</span></div>
        <div class="chk-fmt-grid">
          ${CHALKER_FORMATS.map(f => `
            <button type="button" class="seg-btn chk-fmt-btn${cfg.formatId === f.id ? ' active' : ''}" data-cfmt="${f.id}">
              ${esc(f.label)}
            </button>
          `).join('')}
        </div>
      </div>

      <div class="chk-sec">
        <div class="chk-sec-head">
          <span class="chk-sec-lbl">3. Tonight's Matchup: ${esc(rvA.short)} vs. ${esc(rvB.short)}</span>
          <button type="button" class="chip-btn ghost chk-rand-btn" id="chk-rand-btn">🎲 Random Regulars</button>
        </div>
        <div class="chk-matchup-cols">
          <div class="chk-pick-col">
            <div class="chk-pick-title">Left Column (Throws First)</div>
            <div class="chk-rival-grid">${renderRivalGrid('A', cfg.rivalAId)}</div>
          </div>
          <div class="chk-pick-col">
            <div class="chk-pick-title">Right Column</div>
            <div class="chk-rival-grid">${renderRivalGrid('B', cfg.rivalBId)}</div>
          </div>
        </div>
      </div>

      <div class="chk-rules-mini">
        <span>💥 <strong>Busts:</strong> Tap <em>BUST!</em> if a player goes below 2 or hits 0 without a double.</span>
        <span>📣 <strong>Finishes:</strong> Tap <em>CALL + FINISH!</em> on any real 3-dart checkout (2–170, never on bogeys 169/168/166/165/163/162/159!).</span>
        <span>🍺 <strong>Patience (5 pips):</strong> Slips &amp; missed finish calls make players fume — 3 sharp calls in a row win back +1 Patience!</span>
      </div>

      <div class="dsc-actions">
        <button type="button" id="chk-start-btn" class="chip-btn dsc-copy-btn">📝 Grab the Chalk — Start ${cfg.game} (${esc(fmt.label)}) →</button>
      </div>
    `;

    _elBody.querySelectorAll('[data-cgame]').forEach(btn => {
      btn.addEventListener('click', () => {
        _lastConfig.game = Number(btn.dataset.cgame) === 501 ? 501 : 301;
        render();
      });
    });
    _elBody.querySelectorAll('[data-cfmt]').forEach(btn => {
      btn.addEventListener('click', () => {
        _lastConfig.formatId = btn.dataset.cfmt;
        render();
      });
    });
    _elBody.querySelectorAll('[data-side]').forEach(btn => {
      btn.addEventListener('click', () => {
        const side = btn.dataset.side;
        const rid = btn.dataset.rid;
        if (side === 'A') {
          if (rid === _lastConfig.rivalBId) _lastConfig.rivalBId = _lastConfig.rivalAId;
          _lastConfig.rivalAId = rid;
        } else {
          if (rid === _lastConfig.rivalAId) _lastConfig.rivalAId = _lastConfig.rivalBId;
          _lastConfig.rivalBId = rid;
        }
        render();
      });
    });
    const randBtn = document.getElementById('chk-rand-btn');
    if (randBtn) {
      randBtn.addEventListener('click', () => {
        const pool = CHALKER_RIVAL_ORDER.slice().sort(() => Math.random() - 0.5);
        _lastConfig.rivalAId = pool[0];
        _lastConfig.rivalBId = pool[1];
        render();
      });
    }
    const startBtn = document.getElementById('chk-start-btn');
    if (startBtn) {
      startBtn.addEventListener('click', () => {
        const chosen = { ..._lastConfig };
        closeChalkerModal();
        if (onStart) onStart(chosen);
      });
    }
  };

  render();
  _elBackdrop.classList.add('open');
}

export function openChalkerReportModal({ matchState, savedStats = null, careerMeta = null, onRematch = null, onChangeSetup = null, onAttackBottleneck = null, onExit = null } = {}) {
  if (!ensureDom() || !matchState) return;
  _onDismiss = typeof onExit === 'function' ? onExit : null;
  const st = matchState;
  const rvA = BOT_PROFILES[st.rivalAId] || BOT_PROFILES.big_dave;
  const rvB = BOT_PROFILES[st.rivalBId] || BOT_PROFILES.pub_shark;
  const totalCalls = st.totalCalls || 0;
  const accPct = totalCalls > 0 ? Math.round((st.cleanCalls / totalCalls) * 100) : 0;
  const avgMs = st.timesMs && st.timesMs.length
    ? Math.round(st.timesMs.reduce((a, b) => a + b, 0) / st.timesMs.length)
    : 0;
  const grade = getChalkerGrade({
    accuracyPct: accPct,
    avgMs,
    booted: st.booted,
    finishesMissed: st.enforceFinishCalls === false ? 0 : st.finishesMissed,
    totalCalls,
  });

  if (_elTitle) {
    _elTitle.textContent = st.booted
      ? '🚫 BOOTED OFF THE CHALKS!'
      : (careerMeta && careerMeta.shiftTitle)
        ? `🏆 ${careerMeta.shiftTitle.toUpperCase()} — CERTIFIED!`
        : '📝 CHALKER SHIFT REPORT CARD';
  }

  const outcomeLine = st.booted
    ? `${esc(st.bootedByName || rvA.name)} snatched the chalk off you at ${rvA.short} ${st.legsA} – ${st.legsB} ${rvB.short}!`
    : st.legsA > st.legsB
      ? `Match Complete: ${esc(rvA.name)} beat ${esc(rvB.name)} ${st.legsA}–${st.legsB} (${st.game} · ${esc(st.format.label)})`
      : st.legsB > st.legsA
        ? `Match Complete: ${esc(rvB.name)} beat ${esc(rvA.name)} ${st.legsB}–${st.legsA} (${st.game} · ${esc(st.format.label)})`
        : `Match Complete: ${esc(rvA.name)} drew ${st.legsA}–${st.legsB} with ${esc(rvB.name)} (${st.game} · ${esc(st.format.label)})`;

  const slipsHtml = st.mistakeLogs && st.mistakeLogs.length
    ? `<div class="dsc-breakdown">
         <div class="chk-slip-head">Moments the Regulars Gave You Grief (${st.mistakeLogs.length})</div>
         ${st.mistakeLogs.slice(0, 5).map((m, i) => `
           <div class="dsc-shot-row">
             <span class="dsc-shot-idx">#${i + 1}</span>
             <span class="dsc-shot-tag">${esc(m.tag)}</span>
             <span class="dsc-shot-lbl">${esc(m.detail)}</span>
           </div>
         `).join('')}
       </div>`
    : `<div class="chk-clean-note">✨ Flawless shift! Not a single moan from either player — proper East End head marker!</div>`;

  const careerBadgeHtml = (careerMeta && !st.booted && careerMeta.starsEarned > 0)
    ? `<div class="chk-clean-note" style="margin-top:8px;border-color:rgba(243,204,125,0.55);color:#ffe7a8">
         <strong>${'★'.repeat(careerMeta.starsEarned)}${'☆'.repeat(Math.max(0, 3 - careerMeta.starsEarned))} CAREER MILESTONE CERTIFIED!</strong>
         ${careerMeta.unlockedLabel ? ` · 🔓 Unlocked: <strong>${esc(careerMeta.unlockedLabel)}</strong>` : ''}
       </div>`
    : '';
  const finishStatHtml = st.enforceFinishCalls === false
    ? `<div><span>Rules</span><strong>L1–L4 (No Bogeys)</strong></div>`
    : `<div><span>Finishes Called</span><strong>${st.finishesCalled}/${st.finishesCalled + st.finishesMissed}</strong></div>`;

  _elBody.innerHTML = `
    <div class="dsc-hero">
      <div class="chk-rep-matchup">
        <img class="rival-coaster chk-rep-coaster" src="${rvA.portrait}" alt="${esc(rvA.name)}" />
        <span class="chk-rep-score">${st.legsA} – ${st.legsB}</span>
        <img class="rival-coaster chk-rep-coaster" src="${rvB.portrait}" alt="${esc(rvB.name)}" />
      </div>
      <div class="dsc-kicker">${outcomeLine}</div>
      <div class="dsc-grade-row">
        <span class="dsc-grade-emoji">${grade.emoji}</span>
        <div>
          <div class="dsc-score-big">GRADE ${grade.grade}</div>
          <div class="dsc-grade-lbl">${esc(grade.label)}${grade.pintEarned ? ' · 🍺 FREE PINT EARNED!' : ''}</div>
        </div>
      </div>
      <div class="dsc-stats-strip">
        <div><span>Accuracy</span><strong>${accPct}%</strong></div>
        <div><span>Avg Chalk</span><strong>${avgMs > 0 ? (avgMs / 1000).toFixed(1) + 's' : '—'}</strong></div>
        ${finishStatHtml}
        <div><span>Busts Caught</span><strong>${st.bustsCaught}/${st.bustsCaught + st.bustsMissed}</strong></div>
        <div><span>Best Streak</span><strong>🔥 ${st.bestSharpStreak}</strong></div>
      </div>
    </div>

    ${careerBadgeHtml}
    ${slipsHtml}

    ${savedStats ? `<div class="chk-prev-stats"><span>Career Shifts: <strong>${savedStats.shiftsWon}</strong></span><span>Best Acc: <strong>${savedStats.bestAcc}%</strong></span><span>Pints Earned: <strong>🍺 ${savedStats.pintsEarned}</strong></span></div>` : ''}

    <div class="dsc-actions">
      ${(careerMeta && !st.booted && careerMeta.nextActionLabel)
        ? `<button type="button" id="chk-career-next-btn" class="chip-btn dsc-copy-btn">${esc(careerMeta.nextActionLabel)}</button>`
        : ''}
      ${(st.mistakeLogs && st.mistakeLogs.length > 0 && typeof onAttackBottleneck === 'function')
        ? `<button type="button" id="chk-drill-slips-btn" class="chip-btn ghost">🎯 Attack Weak Spots (5 Arrows)</button>`
        : ''}
      <button type="button" id="chk-rematch-btn" class="chip-btn ${careerMeta && !st.booted && careerMeta.nextActionLabel ? 'ghost' : 'dsc-copy-btn'}">📝 Take the Chalks Again (${st.game} · ${esc(st.format.short)})</button>
      ${!careerMeta ? `<button type="button" id="chk-change-btn" class="chip-btn ghost">⚙ Change Format / Rivals</button>` : ''}
      <button type="button" id="chk-exit-btn" class="chip-btn ghost">Back to Pub</button>
    </div>
  `;

  document.getElementById('chk-career-next-btn')?.addEventListener('click', () => {
    closeChalkerModal();
    if (careerMeta && typeof careerMeta.onNextAction === 'function') careerMeta.onNextAction();
  });
  document.getElementById('chk-drill-slips-btn')?.addEventListener('click', () => {
    closeChalkerModal();
    if (onAttackBottleneck) onAttackBottleneck();
  });
  document.getElementById('chk-rematch-btn')?.addEventListener('click', () => {
    closeChalkerModal();
    if (onRematch) {
      onRematch({
        game: st.game,
        formatId: st.formatId,
        rivalAId: st.rivalAId,
        rivalBId: st.rivalBId,
        careerShiftId: st.careerShiftId || null,
        enforceFinishCalls: st.enforceFinishCalls !== false,
      });
    }
  });
  document.getElementById('chk-change-btn')?.addEventListener('click', () => {
    closeChalkerModal();
    if (onChangeSetup) onChangeSetup({ game: st.game, formatId: st.formatId, rivalAId: st.rivalAId, rivalBId: st.rivalBId });
  });
  document.getElementById('chk-exit-btn')?.addEventListener('click', () => {
    closeChalkerModal();
    if (onExit) onExit();
  });

  _elBackdrop.classList.add('open');
}

/* ============================================================================
   OCHE LIGHT — Interactive Golden 44 Wall Chart & Recall Exam UI (src/ui/golden44.mjs)
   ============================================================================ */
import {
  GOLDEN_44, G44_BY_SCORE, GOLDEN_44_FAMILIES, GOLDEN_44_VISUAL_LINKS,
  getFdiRule, gradeGolden44Exam,
} from '../engine.mjs?v=76';

let _elBackdrop = null;
let _elTitle = null;
let _elBody = null;
let _elClose = null;
let _bound = false;
let _studyReveal = true;
let _selectedScore = 73;
let _lastCtx = null;

function esc(s) {
  return String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

function getTileState(score, mastery) {
  const st = mastery ? mastery.get('G44_' + score) : { ok: 0, miss: 0, bestMs: 99999 };
  const ok = st.ok || 0;
  const miss = st.miss || 0;
  const bestMs = st.bestMs || 99999;
  if (ok >= 2 && bestMs <= 3400 && ok >= miss) return { status: 'cold', label: 'Locked Cold', icon: '★' };
  if (ok >= 1 && miss === 0) return { status: 'seen', label: 'Hit Once', icon: '✓' };
  if (miss > 0) return { status: 'shaky', label: `Shaky (${ok}✓/${miss}✗)`, icon: '!' };
  return { status: 'unseen', label: 'Unseen', icon: '·' };
}

export function getGolden44Summary(mastery) {
  let cold = 0, seen = 0, shaky = 0, unseen = 0;
  const weakScores = [];
  for (const it of GOLDEN_44) {
    const ts = getTileState(it.score, mastery);
    if (ts.status === 'cold') cold++;
    else if (ts.status === 'seen') { seen++; weakScores.push(it.score); }
    else if (ts.status === 'shaky') { shaky++; weakScores.push(it.score); }
    else { unseen++; weakScores.push(it.score); }
  }
  return { total: GOLDEN_44.length, cold, seen, shaky, unseen, weakScores };
}

function ensureDom() {
  if (!_elBackdrop) {
    _elBackdrop = document.getElementById('g44-modal-backdrop');
    _elTitle = document.getElementById('g44-modal-title');
    _elBody = document.getElementById('g44-modal-body');
    _elClose = document.getElementById('g44-modal-close');
  }
  if (_elBackdrop && !_bound) {
    _bound = true;
    const close = () => closeGolden44Modal();
    if (_elClose) _elClose.addEventListener('click', close);
    _elBackdrop.addEventListener('click', (e) => {
      if (e.target === _elBackdrop) close();
    });
  }
}

export function isGolden44ModalOpen() {
  ensureDom();
  return Boolean(_elBackdrop && _elBackdrop.classList.contains('open'));
}

export function closeGolden44Modal({ silent = false } = {}) {
  ensureDom();
  if (_elBackdrop) _elBackdrop.classList.remove('open');
  if (!silent && _lastCtx && typeof _lastCtx.onClose === 'function') {
    const fn = _lastCtx.onClose;
    _lastCtx.onClose = null;
    fn();
  }
}

function renderTileDetail(score, mastery) {
  const it = G44_BY_SCORE[score] || GOLDEN_44[0];
  const fdi = getFdiRule(it.score);
  const visLink = GOLDEN_44_VISUAL_LINKS[it.score];
  const ts = getTileState(it.score, mastery);
  const altsTxt = it.alts && it.alts.length
    ? ` · Pub alt${it.alts.length > 1 ? 's' : ''}: ${it.alts.map(a => a.join(' → ')).join(', ')}`
    : '';
  const fdiBadge = fdi
    ? `<span class="g44-det-pill fdi">Rule of ${fdi.sum} (${fdi.tNum}+${fdi.dNum}=${fdi.sum})</span>`
    : (it.group === 'red' ? '<span class="g44-det-pill red">Red Outlaw · Memorise Cold</span>' : '<span class="g44-det-pill green">Green Quick Win</span>');
  return `
    <div class="g44-detail-card">
      <div class="g44-det-top">
        <div class="g44-det-score">${it.score}</div>
        <div class="g44-det-route-col">
          <div class="g44-det-route">${esc(it.route.join(' → '))} <span class="g44-det-miss">· Single miss → ${it.miss}</span></div>
          <div class="g44-det-badges">${fdiBadge} <span class="g44-det-pill st-${ts.status}">${ts.icon} ${esc(ts.label)}</span></div>
        </div>
      </div>
      <div class="g44-det-cue"><strong>Kev's Hook:</strong> ${esc(it.cue)}${esc(altsTxt)}</div>
      ${visLink ? `<div class="g44-det-link">👁️ <strong>Board Visual Link:</strong> ${esc(visLink)}</div>` : ''}
    </div>
  `;
}

export function openGolden44WallChart({
  mastery,
  activeStampId = null,
  onStartExam,
  onWatchGreensDemo,
  onSelectStamp = null,
  onOpenSlate = null,
  onOpenFlash = null,
  onClose = null,
} = {}) {
  ensureDom();
  if (!_elBackdrop || !_elBody) return;
  _lastCtx = { mastery, activeStampId, onStartExam, onWatchGreensDemo, onSelectStamp, onOpenSlate, onOpenFlash, onClose };

  const render = () => {
    const sum = getGolden44Summary(mastery);
    const examStats = mastery && typeof mastery.getG44ExamStats === 'function' ? mastery.getG44ExamStats() : { attempts: 0, bestFull44: 0, bestPct: 0, perfect44Count: 0 };
    const stampProg = mastery && typeof mastery.getLevel6StampProgress === 'function' ? mastery.getLevel6StampProgress() : null;
    if (_elTitle) _elTitle.textContent = '🗺️ THE GOLDEN 44 · WALL CHART & 5 PUB STAMPS';

    const pctCold = Math.round((sum.cold / sum.total) * 100);
    const curStampId = activeStampId || (stampProg ? stampProg.nextStampId : 's1_greens');
    const stampsBarHtml = stampProg ? `
      <div class="g44-stamps-panel">
        <div class="g44-stamps-head">
          <span>🍺 <strong>LEVEL 6 PUB STAMPS: ${stampProg.stampsEarned} / ${stampProg.totalStamps}</strong>${stampProg.trialUnlocked ? ' · 🏆 10-SHOT TRIAL UNLOCKED!' : ' · Collect all 5 (or ace Quick-15 Test Out ≥13/15)!'}</span>
        </div>
        <div class="g44-stamps-row">
          ${stampProg.stamps.map(sp => {
            const isCur = sp.id === curStampId;
            return `
              <div class="g44-stamp-card${sp.stamped ? ' stamped' : ''}${isCur ? ' current' : ''}">
                <button type="button" class="g44-stamp-main" data-g44-stamp="${sp.id}" title="${esc(sp.mantra)}">
                  <span class="g44-sp-top">${sp.stamped ? '✓' : sp.icon} ${esc(sp.short)}</span>
                  <span class="g44-sp-sub">${sp.stamped ? 'STAMPED' : `${sp.doneReps}/${sp.targetReps} cold`}</span>
                </button>
                <div class="g44-sp-tools">
                  <button type="button" class="g44-sp-mini" data-g44-slate="${sp.id}" title="Open Fill-the-Slate chalkboard discovery">✍️ Slate</button>
                  ${sp.hasFlash ? `<button type="button" class="g44-sp-mini" data-g44-flash="${sp.id}" title="Play 25s Pub Coaster Flash">🍺 Flash</button>` : ''}
                </div>
              </div>
            `;
          }).join('')}
        </div>
      </div>
    ` : '';
    const familyHtml = GOLDEN_44_FAMILIES.map(fam => {
      const famCold = fam.scores.filter(s => getTileState(s, mastery).status === 'cold').length;
      const tiles = fam.scores.map(sc => {
        const it = G44_BY_SCORE[sc];
        const ts = getTileState(sc, mastery);
        const sel = sc === _selectedScore ? ' selected' : '';
        const routeTxt = _studyReveal || ts.status === 'cold' ? it.route.join(' ') : '??';
        return `
          <button type="button" class="g44-tile st-${ts.status}${sel}" data-g44-score="${sc}" title="${sc}: ${esc(it.route.join(' -> '))} (${esc(ts.label)})">
            <span class="g44-t-num">${sc}</span>
            <span class="g44-t-rt">${esc(routeTxt)}</span>
          </button>
        `;
      }).join('');
      return `
        <div class="g44-fam-block">
          <div class="g44-fam-head">
            <div>
              <span class="g44-fam-badge" style="color:${fam.color}">${fam.badge}</span>
              <span class="g44-fam-title">${esc(fam.title)}</span>
            </div>
            <div class="g44-fam-right">
              <span class="g44-fam-cnt">${famCold}/${fam.scores.length} cold</span>
              <button type="button" class="g44-fam-drill-btn" data-g44-fam="${fam.id}">Drill ${fam.scores.length} →</button>
            </div>
          </div>
          <div class="g44-fam-rule">${esc(fam.rule)}</div>
          <div class="g44-tile-grid">${tiles}</div>
        </div>
      `;
    }).join('');

    _elBody.innerHTML = `
      <div class="g44-hero">
        <div class="g44-why-eq">
          <span class="g44-eq-chip">60–100 <small>(41)</small></span>
          <span class="g44-eq-op">−</span>
          <span class="g44-eq-chip bogey">99 <small>(3-darter)</small></span>
          <span class="g44-eq-op">+</span>
          <span class="g44-eq-chip bull">101·104·107·110 <small>(+4)</small></span>
          <span class="g44-eq-op">=</span>
          <span class="g44-eq-chip total">44 TWO-DART OUTS</span>
        </div>
        <div class="g44-prog-row">
          <div class="g44-prog-txt">
            <strong>${sum.cold} / 44 Locked Cold</strong>
            <span>· ${sum.seen} Hit Once · ${sum.shaky} Shaky · ${sum.unseen} Unseen</span>
            ${examStats.bestFull44 > 0 ? `<span class="g44-best-pill">🏆 Best 44-Exam: ${examStats.bestFull44}/44${examStats.perfect44Count > 0 ? ' · PERFECT 44!' : ''}</span>` : ''}
          </div>
          <div class="g44-prog-track"><div class="g44-prog-fill" style="width:${pctCold}%"></div></div>
        </div>
        <div class="g44-cta-row">
          <button type="button" id="g44-run-full" class="g44-cta primary">🎯 Full 44 Recall Exam (Zero Hints)</button>
          <button type="button" id="g44-run-q15" class="g44-cta">⚡ Quick 15${stampProg && !stampProg.trialUnlocked ? ' Test Out (13/15)' : ' Sprint'}</button>
          <button type="button" id="g44-run-weak" class="g44-cta">🔧 Drill Unmastered (${Math.min(sum.weakScores.length || 12, 44)})</button>
          <button type="button" id="g44-watch-greens" class="g44-cta ghost">🎬 Watch Kev: Greens &amp; 71/77</button>
          <button type="button" id="g44-toggle-fog" class="g44-cta ghost">${_studyReveal ? '🙈 Hide Unmastered Routes' : '👁️ Reveal All Routes'}</button>
        </div>
      </div>
      ${stampsBarHtml}
      ${renderTileDetail(_selectedScore, mastery)}
      <div class="g44-families-wrap">${familyHtml}</div>
    `;

    _elBody.querySelectorAll('[data-g44-stamp]').forEach(btn => {
      btn.addEventListener('click', () => {
        const sid = btn.dataset.g44Stamp;
        closeGolden44Modal({ silent: true });
        if (typeof onSelectStamp === 'function') onSelectStamp(sid);
      });
    });
    _elBody.querySelectorAll('[data-g44-slate]').forEach(btn => {
      btn.addEventListener('click', () => {
        const sid = btn.dataset.g44Slate;
        closeGolden44Modal({ silent: true });
        if (typeof onOpenSlate === 'function') onOpenSlate(sid);
      });
    });
    _elBody.querySelectorAll('[data-g44-flash]').forEach(btn => {
      btn.addEventListener('click', () => {
        const sid = btn.dataset.g44Flash;
        closeGolden44Modal({ silent: true });
        if (typeof onOpenFlash === 'function') onOpenFlash(sid);
      });
    });

    _elBody.querySelectorAll('.g44-tile').forEach(btn => {
      btn.addEventListener('click', () => {
        _selectedScore = Number(btn.dataset.g44Score);
        render();
      });
    });
    _elBody.querySelectorAll('.g44-fam-drill-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const famId = btn.dataset.g44Fam;
        closeGolden44Modal({ silent: true });
        if (typeof onStartExam === 'function') onStartExam({ mode: 'family', familyId: famId });
      });
    });
    const bFull = document.getElementById('g44-run-full');
    if (bFull) bFull.addEventListener('click', () => { closeGolden44Modal({ silent: true }); if (onStartExam) onStartExam({ mode: 'full44' }); });
    const bQ15 = document.getElementById('g44-run-q15');
    if (bQ15) bQ15.addEventListener('click', () => { closeGolden44Modal({ silent: true }); if (onStartExam) onStartExam({ mode: 'quick15' }); });
    const bWeak = document.getElementById('g44-run-weak');
    if (bWeak) bWeak.addEventListener('click', () => { closeGolden44Modal({ silent: true }); if (onStartExam) onStartExam({ mode: 'weak', weakScores: sum.weakScores }); });
    const bDemo = document.getElementById('g44-watch-greens');
    if (bDemo) bDemo.addEventListener('click', () => { closeGolden44Modal({ silent: true }); if (onWatchGreensDemo) onWatchGreensDemo(); });
    const bFog = document.getElementById('g44-toggle-fog');
    if (bFog) bFog.addEventListener('click', () => { _studyReveal = !_studyReveal; render(); });
  };

  render();
  _elBackdrop.classList.add('open');
}

export function openGolden44ExamReport({
  examState,
  mastery,
  onStartExam,
  onOpenChart,
  onClose = null,
} = {}) {
  ensureDom();
  if (!_elBackdrop || !_elBody) return;
  _lastCtx = { mastery, onStartExam, onClose };

  const rep = gradeGolden44Exam(examState ? examState.results : []);
  const avgSec = rep.avgMs ? (rep.avgMs / 1000).toFixed(2) + 's' : '—';
  if (_elTitle) {
    _elTitle.textContent = rep.perfect44
      ? '👑 GOLDEN 44 MASTERED · 44/44 PERFECT!'
      : `📋 ${(examState && examState.label ? examState.label.toUpperCase() : 'GOLDEN 44 EXAM')} · REPORT CARD`;
  }

  const famRows = rep.byFamily.map(f => {
    const pct = f.total ? Math.round((f.hit / f.total) * 100) : 0;
    const missHtml = f.miss.length
      ? `<span class="g44-rep-miss">Missed: ${f.miss.map(s => `${s} (${G44_BY_SCORE[s]?.route.join(' ')})`).join(' · ')}</span>`
      : '<span class="g44-rep-clean">Spotless ✓</span>';
    return `
      <div class="g44-rep-fam">
        <div class="g44-rep-fam-top">
          <span style="color:${f.color};font-weight:800">${f.badge}</span>
          <span><strong>${f.hit}/${f.total}</strong> (${pct}%${f.alt > 0 ? ` · ${f.alt} alt` : ''})</span>
        </div>
        <div class="g44-prog-track"><div class="g44-prog-fill" style="width:${pct}%;background:${f.color}"></div></div>
        <div class="g44-rep-fam-sub">${missHtml}</div>
      </div>
    `;
  }).join('');

  _elBody.innerHTML = `
    <div class="g44-rep-head">
      <div class="g44-grade-badge grade-${rep.grade.toLowerCase()}">${rep.grade}</div>
      <div class="g44-rep-stats">
        <div class="g44-rep-big">${rep.okCount} / ${rep.total} Checked Out (${rep.pct}%)</div>
        <div class="g44-rep-meta">
          <span>🎯 Oche Light Pro Exact: <strong>${rep.proCount}/${rep.total}</strong> (${rep.proPct}%)</span>
          <span>🤝 Valid Pub Alts: <strong>${rep.altCount}</strong></span>
          <span>⏱ Avg Speed: <strong>${avgSec}</strong></span>
        </div>
      </div>
    </div>
    <div class="g44-rep-fams">${famRows}</div>
    <div class="g44-cta-row" style="margin-top:10px">
      ${rep.missed.length ? `<button type="button" id="g44-rep-drill-missed" class="g44-cta primary">🔧 Drill My ${rep.missed.length} Missed Route${rep.missed.length > 1 ? 's' : ''} →</button>` : ''}
      <button type="button" id="g44-rep-retry" class="g44-cta ${rep.missed.length ? '' : 'primary'}">↻ Retake Exam</button>
      <button type="button" id="g44-rep-chart" class="g44-cta ghost">🗺️ Open Golden 44 Wall Chart</button>
    </div>
  `;

  const bMiss = document.getElementById('g44-rep-drill-missed');
  if (bMiss) bMiss.addEventListener('click', () => {
    closeGolden44Modal({ silent: true });
    if (onStartExam) onStartExam({ mode: 'weak', weakScores: rep.missed });
  });
  const bRetry = document.getElementById('g44-rep-retry');
  if (bRetry) bRetry.addEventListener('click', () => {
    closeGolden44Modal({ silent: true });
    if (onStartExam) onStartExam({ mode: examState?.mode || 'full44', familyId: examState?.familyId || null });
  });
  const bChart = document.getElementById('g44-rep-chart');
  if (bChart) bChart.addEventListener('click', () => {
    if (onOpenChart) onOpenChart();
  });

  _elBackdrop.classList.add('open');
}

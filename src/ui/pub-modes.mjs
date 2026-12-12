/* ============================================================================
   OCHE LIGHT — Interactive Pub Chalkboard Discovery ("Fill the Slate")
   & Pub Coaster Flash ("Spot the Rule!") Modal Controller (src/ui/pub-modes.mjs)
   ============================================================================ */
import {
  buildExtendedFillSlatePuzzle,
  buildExtendedCoasterFlashDeck,
  ALL_STAMP_BY_ID,
} from '../engine.mjs?v=78';
import { audio } from '../audio/mix.mjs?v=78';

let _elBackdrop = null;
let _elTitle = null;
let _elBody = null;
let _elClose = null;
let _bound = false;
let _activeMode = null; // 'slate' | 'flash' | null
let _ctx = null;
let _timerId = null;

function esc(s) {
  return String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

function clearPendingTimer() {
  if (_timerId) {
    clearTimeout(_timerId);
    _timerId = null;
  }
}

function ensureDom() {
  if (!_elBackdrop) {
    _elBackdrop = document.getElementById('pub-mode-backdrop');
    _elTitle = document.getElementById('pub-mode-title');
    _elBody = document.getElementById('pub-mode-body');
    _elClose = document.getElementById('pub-mode-close');
  }
  if (_elBackdrop && !_bound) {
    _bound = true;
    const close = () => closePubModeModal();
    if (_elClose) _elClose.addEventListener('click', close);
    _elBackdrop.addEventListener('click', (e) => {
      if (e.target === _elBackdrop) close();
    });
  }
}

export function isPubModeModalOpen() {
  ensureDom();
  return Boolean(_elBackdrop && _elBackdrop.classList.contains('open'));
}

export function closePubModeModal({ silent = false } = {}) {
  clearPendingTimer();
  ensureDom();
  if (_elBackdrop) _elBackdrop.classList.remove('open');
  const prevCtx = _ctx;
  _activeMode = null;
  _ctx = null;
  if (!silent && prevCtx && typeof prevCtx.onClose === 'function') {
    prevCtx.onClose();
  }
}

export function handlePubModeKeydown(e) {
  if (!isPubModeModalOpen() || !_ctx) return false;
  if (e.key === 'Escape') {
    e.preventDefault();
    closePubModeModal();
    return true;
  }
  if ((e.key === 'Enter' || e.key === ' ') && _ctx.finished) {
    e.preventDefault();
    const btn = _elBody && _elBody.querySelector('#pm-continue-btn');
    if (btn) btn.click();
    return true;
  }
  if (/^[1-4]$/.test(e.key) && !_ctx.locked && !_ctx.finished) {
    const idx = parseInt(e.key, 10) - 1;
    const btns = _elBody ? _elBody.querySelectorAll('.pm-choice-btn, .pm-coaster-btn') : [];
    if (btns[idx]) {
      e.preventDefault();
      btns[idx].click();
      return true;
    }
  }
  return false;
}

/* ----------------------------------------------------------------------------
   MODE 1: FILL THE SLATE (20–30s Interactive Welsh Chalkboard Rule Discovery)
   ---------------------------------------------------------------------------- */
export function openFillSlateModal({
  stampId = 's1_greens',
  onComplete = null,
  onSkip = null,
  onClose = null,
} = {}) {
  clearPendingTimer();
  ensureDom();
  if (!_elBackdrop || !_elBody) return;

  const puzzle = buildExtendedFillSlatePuzzle(stampId);
  const stamp = ALL_STAMP_BY_ID[stampId] || ALL_STAMP_BY_ID.s1_greens;
  const st = {
    mode: 'slate',
    stampId,
    puzzle,
    stamp,
    idx: 0,
    solved: [],
    wrongChoice: null,
    fbText: 'Tap the chalk chip that completes the blank!',
    fbKind: 'cue',
    locked: false,
    finished: false,
    onComplete,
    onSkip,
    onClose,
  };
  _activeMode = 'slate';
  _ctx = st;

  if (_elTitle) _elTitle.textContent = `✍️ FILL THE SLATE · ${stamp.short.toUpperCase()}`;

  const render = () => {
    const p = st.puzzle;
    const curBlank = p.blanks[st.idx] || null;

    const stripHtml = p.strip.map(cell => {
      const isActive = curBlank && curBlank.score === cell.score;
      const isSolved = st.solved.some(s => s.score === cell.score);
      const isFutureBlank = !isSolved && p.blanks.some(b => b.score === cell.score);
      const holeCls = cell.hole ? ' is-hole' : '';
      const actCls = isActive ? ' is-active' : (isSolved ? ' is-done' : '');
      const displayTag = (isFutureBlank && !(isActive && st.locked))
        ? (isActive ? '???' : (cell.hole ? (cell.tag === 'OUTLAW' ? 'OUTLAW' : cell.tag === 'TWIN' ? 'TWIN' : 'Rule ?') : 'Rule ?'))
        : cell.tag;
      return `
        <div class="pm-strip-cell cls-${cell.cls}${holeCls}${actCls}">
          <span class="pm-sc-num">${cell.score}</span>
          <span class="pm-sc-tag">${esc(displayTag)}</span>
        </div>
      `;
    }).join('');

    const solvedHtml = st.solved.length
      ? `<div class="pm-solved-row">${st.solved.map(s => `<span class="pm-solved-chip">✓ ${s.score}: ${esc(s.answer)}</span>`).join('')}</div>`
      : '';

    let mainHtml = '';
    if (st.finished) {
      const nextLabel = st.stamp.hasFlash
        ? '🍺 Next: 25s Pub Coaster Flash →'
        : '🎯 Hit the 3D Board Cold →';
      mainHtml = `
        <div class="pm-done-card">
          <div class="pm-done-badge">✓ SLATE RULE LOCKED! (+20 XP)</div>
          <div class="pm-done-copy">${esc(p.mantra)}</div>
          ${solvedHtml}
          <div class="pm-done-acts">
            <button type="button" id="pm-continue-btn" class="g44-cta primary">${nextLabel}</button>
          </div>
        </div>
      `;
    } else if (curBlank) {
      const blankDisplay = st.locked
        ? `<span class="pm-blank-slot filled">${esc(curBlank.answer)} ✓</span>`
        : `<span class="pm-blank-slot">?</span>`;
      const choicesHtml = curBlank.choices.map((ch, ci) => {
        const isRight = st.locked && ch === curBlank.answer;
        const isWrong = st.wrongChoice === ch;
        return `
          <button type="button" class="pm-choice-btn${isRight ? ' ok' : ''}${isWrong ? ' bad' : ''}" data-pm-choice="${esc(ch)}" ${st.locked ? 'disabled' : ''}>
            <span class="pm-k-num">${ci + 1}</span>
            <span class="pm-k-val">${esc(ch)}</span>
          </button>
        `;
      }).join('');
      mainHtml = `
        ${solvedHtml}
        <div class="pm-blank-card">
          <div class="pm-blank-meta">
            <span>CHALK BLANK ${st.idx + 1} OF ${p.blanks.length}</span>
            <span class="pm-blank-dots">${p.blanks.map((_, i) => `<span class="pm-dot ${i < st.idx ? 'done' : i === st.idx ? 'cur' : ''}"></span>`).join('')}</span>
          </div>
          <div class="pm-blank-eq">
            <span>${esc(curBlank.prefix)}</span>
            ${blankDisplay}
            ${curBlank.suffix ? `<span class="pm-eq-suf">${esc(curBlank.suffix)}</span>` : ''}
          </div>
          <div class="pm-choices-grid">${choicesHtml}</div>
          <div class="pm-fb kind-${st.fbKind}">${esc(st.fbText)}</div>
        </div>
      `;
    }

    _elBody.innerHTML = `
      <div class="pm-wrap pm-slate">
        <div class="pm-kicker">${esc(p.kicker)}</div>
        <h3 class="pm-title">${esc(p.title)}</h3>
        <div class="pm-mantra">${esc(p.mantra)}</div>
        <div class="pm-strip-label">${esc(p.stripLabel)}</div>
        <div class="pm-strip">${stripHtml}</div>
        ${mainHtml}
        ${st.finished ? '' : `
          <div class="pm-foot">
            <button type="button" id="pm-skip-btn" class="g44-cta ghost">Already Know This Rule — Skip →</button>
          </div>
        `}
      </div>
    `;

    _elBody.querySelectorAll('.pm-choice-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        if (st.locked || st.finished || !curBlank) return;
        const val = btn.dataset.pmChoice;
        if (val === curBlank.answer) {
          st.locked = true;
          st.wrongChoice = null;
          st.fbText = `✓ ${curBlank.tip}`;
          st.fbKind = 'ok';
          st.solved.push({ score: curBlank.score, answer: curBlank.answer });
          audio.playChalk();
          audio.playStreakChime(st.idx + 1);
          render();
          clearPendingTimer();
          _timerId = setTimeout(() => {
            st.locked = false;
            st.idx += 1;
            if (st.idx >= p.blanks.length) {
              st.finished = true;
              audio.playFlowTierUp('sharp');
            } else {
              st.fbText = 'Tap the chalk chip that completes the next blank!';
              st.fbKind = 'cue';
            }
            render();
          }, 680);
        } else {
          st.wrongChoice = val;
          st.fbText = `Not ${val} — hint: ${curBlank.tip}`;
          st.fbKind = 'warn';
          audio.playWireTink(false);
          render();
        }
      });
    });

    const bSkip = document.getElementById('pm-skip-btn');
    if (bSkip) {
      bSkip.addEventListener('click', () => {
        const fn = st.onSkip || st.onComplete;
        closePubModeModal({ silent: true });
        if (typeof fn === 'function') fn({ skipped: true, stampId });
      });
    }
    const bCont = document.getElementById('pm-continue-btn');
    if (bCont) {
      bCont.addEventListener('click', () => {
        const fn = st.onComplete;
        closePubModeModal({ silent: true });
        if (typeof fn === 'function') fn({ skipped: false, stampId });
      });
    }
  };

  render();
  _elBackdrop.classList.add('open');
}

/* ----------------------------------------------------------------------------
   MODE 2: PUB COASTER FLASH ("Spot the Rule!" — 25s Boundary Classifier)
   ---------------------------------------------------------------------------- */
export function openCoasterFlashModal({
  stampId = 's3_r30',
  onComplete = null,
  onSkip = null,
  onClose = null,
} = {}) {
  clearPendingTimer();
  ensureDom();
  if (!_elBackdrop || !_elBody) return;

  const deck = buildExtendedCoasterFlashDeck(stampId);
  const stamp = ALL_STAMP_BY_ID[stampId] || ALL_STAMP_BY_ID.s3_r30;
  const st = {
    mode: 'flash',
    stampId,
    deck,
    stamp,
    queue: deck.cards.map(c => ({ ...c, retried: false })),
    idx: 0,
    firstTryHits: 0,
    initialTotal: deck.cards.length,
    streak: 0,
    bestStreak: 0,
    missedScores: [],
    locked: false,
    chosenBucket: null,
    wasRight: null,
    fbText: deck.prompt,
    fbKind: 'cue',
    finished: false,
    onComplete,
    onSkip,
    onClose,
  };
  _activeMode = 'flash';
  _ctx = st;

  if (_elTitle) _elTitle.textContent = `🍺 COASTER FLASH · ${stamp.short.toUpperCase()}`;

  const render = () => {
    const cur = st.queue[st.idx] || null;
    const total = st.queue.length;
    const dotsHtml = st.queue.map((_, i) => {
      const cls = i < st.idx ? 'done' : (i === st.idx && !st.finished ? 'cur' : '');
      return `<span class="pm-dot ${cls}"></span>`;
    }).join('');

    let mainHtml = '';
    if (st.finished) {
      const spotless = st.missedScores.length === 0;
      const pct = Math.round((st.firstTryHits / Math.max(1, st.initialTotal)) * 100);
      mainHtml = `
        <div class="pm-done-card">
          <div class="pm-done-badge">${spotless ? '👑 SPOTLESS COASTER SORT! (+25 XP)' : `🍺 COASTERS SORTED (${pct}% First-Try · +25 XP)`}</div>
          <div class="pm-done-copy">
            ${spotless
              ? `Every boundary in ${esc(st.stamp.short)} sorted cleanly on the first tap — best streak 🔥 ${st.bestStreak}!`
              : `Sorted all ${st.initialTotal} finishes (and re-locked ${st.missedScores.join(', ')} ✓). Now prove it cold on the 3D dartboard!`}
          </div>
          <div class="pm-done-acts">
            <button type="button" id="pm-continue-btn" class="g44-cta primary">🎯 Take It to the 3D Board Cold →</button>
          </div>
        </div>
      `;
    } else if (cur) {
      const gridCls = st.deck.buckets.length === 4 ? ' cols-2' : ' cols-3';
      const coastersHtml = st.deck.buckets.map((b, bi) => {
        const isChosen = st.locked && st.chosenBucket === b.id;
        const isCorrectReveal = st.locked && !st.wasRight && cur.bucket === b.id;
        const stateCls = isChosen ? (st.wasRight ? ' ok' : ' bad') : (isCorrectReveal ? ' ok-reveal' : '');
        return `
          <button type="button" class="pm-coaster-btn b-${b.id}${stateCls}" data-pm-bucket="${b.id}" ${st.locked ? 'disabled' : ''}>
            <span class="pm-k-num">${bi + 1}</span>
            <span class="pm-c-icon">${b.icon}</span>
            <span class="pm-c-lbl">${esc(b.label)}</span>
            <span class="pm-c-sub">${esc(b.sub)}</span>
          </button>
        `;
      }).join('');
      mainHtml = `
        <div class="pm-flash-stage">
          <div class="pm-flash-meta">
            <span>CARD ${Math.min(st.idx + 1, total)} / ${total}${cur.retried ? ' · RE-LOCK' : ''}</span>
            <span class="pm-blank-dots">${dotsHtml}</span>
            <span class="pm-flash-streak">${st.streak >= 2 ? `🔥 ×${st.streak}` : `STREAK ${st.streak}`}</span>
          </div>
          <div class="pm-flash-score-box${st.locked ? (st.wasRight ? ' ok' : ' bad') : ''}">
            <div class="pm-flash-num">${cur.score}</div>
            <div class="pm-flash-route">${st.locked ? `${esc(cur.route)}` : 'Which rule owns this finish?'}</div>
          </div>
          <div class="pm-coaster-grid${gridCls}">${coastersHtml}</div>
          <div class="pm-fb kind-${st.fbKind}">${esc(st.fbText)}</div>
        </div>
      `;
    }

    _elBody.innerHTML = `
      <div class="pm-wrap pm-flash">
        <div class="pm-kicker">${esc(st.deck.kicker)}</div>
        <h3 class="pm-title">${esc(st.deck.title)}</h3>
        ${mainHtml}
        ${st.finished ? '' : `
          <div class="pm-foot">
            <button type="button" id="pm-skip-btn" class="g44-cta ghost">Skip Flash — Straight to 3D Board →</button>
          </div>
        `}
      </div>
    `;

    _elBody.querySelectorAll('.pm-coaster-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        if (st.locked || st.finished || !cur) return;
        const pick = btn.dataset.pmBucket;
        const ok = pick === cur.bucket;
        st.locked = true;
        st.chosenBucket = pick;
        st.wasRight = ok;
        if (ok) {
          if (!cur.retried) st.firstTryHits += 1;
          st.streak += 1;
          if (st.streak > st.bestStreak) st.bestStreak = st.streak;
          st.fbText = `✓ ${cur.explain}`;
          st.fbKind = 'ok';
          audio.playStreakChime(st.streak);
        } else {
          st.streak = 0;
          if (!cur.retried) {
            if (!st.missedScores.includes(cur.score)) st.missedScores.push(cur.score);
            st.queue.push({ ...cur, retried: true });
          }
          st.fbText = `✗ ${cur.explain}`;
          st.fbKind = 'warn';
          audio.playWireTink(false);
        }
        render();
        clearPendingTimer();
        _timerId = setTimeout(() => {
          st.locked = false;
          st.chosenBucket = null;
          st.wasRight = null;
          st.idx += 1;
          if (st.idx >= st.queue.length) {
            st.finished = true;
            audio.playFlowTierUp(st.missedScores.length === 0 ? 'in_flow' : 'sharp');
          } else {
            st.fbText = st.deck.prompt;
            st.fbKind = 'cue';
          }
          render();
        }, ok ? 720 : 1550);
      });
    });

    const bSkip = document.getElementById('pm-skip-btn');
    if (bSkip) {
      bSkip.addEventListener('click', () => {
        const fn = st.onSkip || st.onComplete;
        closePubModeModal({ silent: true });
        if (typeof fn === 'function') fn({ skipped: true, stampId, spotless: false });
      });
    }
    const bCont = document.getElementById('pm-continue-btn');
    if (bCont) {
      bCont.addEventListener('click', () => {
        const fn = st.onComplete;
        closePubModeModal({ silent: true });
        if (typeof fn === 'function') fn({ skipped: false, stampId, spotless: st.missedScores.length === 0, firstTryHits: st.firstTryHits });
      });
    }
  };

  render();
  _elBackdrop.classList.add('open');
}

/* ----------------------------------------------------------------------------
   MODE 3: PUB STAMPS HUB (Levels 5, 7 & 8 — Pick Any Stamp, Replay Slate/Flash!)
   ---------------------------------------------------------------------------- */
export function openStageStampsHubModal({
  stageId = 'LEVEL_5',
  stageTitle = 'Pub Stamps',
  progress = null,
  activeStampId = null,
  onSelectStamp = null,
  onLaunchSlate = null,
  onLaunchFlash = null,
  onClose = null,
} = {}) {
  clearPendingTimer();
  ensureDom();
  if (!_elBackdrop || !_elBody || !progress || !progress.stamps) return;

  _activeMode = 'hub';
  _ctx = { mode: 'hub', stageId, finished: false, locked: false, onClose };
  if (_elTitle) _elTitle.textContent = `🍺 ${stageTitle.toUpperCase()} · PUB STAMPS (${progress.stampsEarned}/${progress.totalStamps})`;

  const rowsHtml = progress.stamps.map((sp, i) => {
    const isCur = sp.id === activeStampId && !progress.trialUnlocked;
    const statusTxt = sp.stamped
      ? '✓ STAMPED'
      : `${sp.doneReps}/${sp.targetReps} COLD`;
    return `
      <div class="pm-hub-row ${sp.stamped ? 'stamped' : ''} ${isCur ? 'current' : ''}">
        <div class="pm-hub-top">
          <div class="pm-hub-title">${sp.icon || '🍺'} ${esc(sp.title)}</div>
          <span class="pm-hub-status">${statusTxt}</span>
        </div>
        <div class="pm-hub-mantra">${esc(sp.mantra)}</div>
        <div class="pm-hub-acts">
          <button type="button" class="pm-hub-btn" data-pm-hub-slate="${esc(sp.id)}">✍️ Fill Slate${sp.slateDone ? ' ✓' : ''}</button>
          ${sp.hasFlash ? `<button type="button" class="pm-hub-btn" data-pm-hub-flash="${esc(sp.id)}">🍺 Coaster Flash${sp.flashDone ? ' ✓' : ''}</button>` : ''}
          <button type="button" class="pm-hub-btn primary" data-pm-hub-drill="${esc(sp.id)}">🎯 Drill on Board →</button>
        </div>
      </div>
    `;
  }).join('');

  _elBody.innerHTML = `
    <div class="pm-wrap pm-hub">
      <div class="pm-kicker">${esc(stageId.replace('_', ' '))} · COLLECT ALL ${progress.totalStamps} STAMPS TO UNLOCK THE COLD TRIAL</div>
      <div class="pm-hub-list">${rowsHtml}</div>
    </div>
  `;

  _elBody.querySelectorAll('[data-pm-hub-slate]').forEach(btn => {
    btn.addEventListener('click', () => {
      const sid = btn.dataset.pmHubSlate;
      closePubModeModal({ silent: true });
      if (typeof onLaunchSlate === 'function') onLaunchSlate(sid);
    });
  });
  _elBody.querySelectorAll('[data-pm-hub-flash]').forEach(btn => {
    btn.addEventListener('click', () => {
      const sid = btn.dataset.pmHubFlash;
      closePubModeModal({ silent: true });
      if (typeof onLaunchFlash === 'function') onLaunchFlash(sid);
    });
  });
  _elBody.querySelectorAll('[data-pm-hub-drill]').forEach(btn => {
    btn.addEventListener('click', () => {
      const sid = btn.dataset.pmHubDrill;
      closePubModeModal({ silent: true });
      if (typeof onSelectStamp === 'function') onSelectStamp(sid);
    });
  });

  _elBackdrop.classList.add('open');
}

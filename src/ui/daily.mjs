/* ============================================================================
   OCHE LIGHT — Daily Pub Challenge Scorecard & 1-Tap Share Modal (src/ui/daily.mjs)
   Displays today's 8-shot Wordle-style grid, streak, breakdown & clipboard share.
   ============================================================================ */

import {
  getDailyGrade,
  formatDailyShareText,
} from '../engine.mjs?v=55';

let elBackdrop = null;
let elBody = null;
let isOpen = false;
let keyBound = false;
let lastCallbacks = { onReplay: null, onClose: null };

function copyToClipboard(text) {
  if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
    return navigator.clipboard.writeText(text).then(() => true).catch(() => fallbackCopy(text));
  }
  return Promise.resolve(fallbackCopy(text));
}

function fallbackCopy(text) {
  try {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    ta.style.left = '-9999px';
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(ta);
    return ok;
  } catch (_) {
    return false;
  }
}

function handleDailyKey(e) {
  if (!isOpen) return;
  if (e.key === 'Escape') {
    e.preventDefault();
    e.stopImmediatePropagation();
    closeDailyScorecard();
  }
}

function ensureDom() {
  if (elBackdrop) return true;
  elBackdrop = document.getElementById('daily-result-backdrop');
  elBody = document.getElementById('daily-result-body');
  if (!elBackdrop || !elBody) return false;
  const closeBtn = document.getElementById('daily-result-close');
  if (closeBtn) closeBtn.addEventListener('click', closeDailyScorecard);
  elBackdrop.addEventListener('click', (e) => {
    if (e.target === elBackdrop) closeDailyScorecard();
  });
  if (!keyBound) {
    keyBound = true;
    window.addEventListener('keydown', handleDailyKey, true);
  }
  return true;
}

export function isDailyScorecardOpen() {
  return isOpen;
}

export function openDailyScorecard(data, { onReplay = null, onClose = null } = {}) {
  if (!ensureDom() || !data) return false;
  lastCallbacks = { onReplay, onClose };
  const total = data.total || 8;
  const score = data.score || 0;
  const tiles = Array.isArray(data.tiles) ? data.tiles : [];
  const grade = getDailyGrade(score, total);
  const avgSec = data.avgMs > 0 ? `${(data.avgMs / 1000).toFixed(1)}s` : '—';
  const shareText = formatDailyShareText({
    dateKey: data.dateKey,
    dayNumber: data.dayNumber,
    tiles,
    score,
    total,
    avgMs: data.avgMs,
    streak: data.streak || 0,
    isPracticeReplay: Boolean(data.isPracticeReplay),
  });

  const tileHtml = tiles.map((t, i) => {
    const cls = t === 'green' ? 'green' : t === 'amber' ? 'amber' : 'red';
    const sym = t === 'green' ? '✓' : t === 'amber' ? '✦' : '✕';
    return `<div class="dsc-tile ${cls}" title="Shot ${i + 1}">${sym}</div>`;
  }).join('');

  const rowsHtml = (data.shotLogs || []).map((row, idx) => {
    const t = tiles[idx] || 'red';
    const sym = t === 'green' ? '🟩' : t === 'amber' ? '🟨' : '🟥';
    const msTxt = row.ms > 0 ? `${(row.ms / 1000).toFixed(1)}s` : '';
    return `
      <div class="dsc-shot-row">
        <span class="dsc-shot-idx">${idx + 1}.</span>
        <span class="dsc-shot-tag">${row.tag || 'Shot'}</span>
        <span class="dsc-shot-lbl">${row.label || ''}</span>
        <span class="dsc-shot-res">${msTxt} ${sym}</span>
      </div>
    `;
  }).join('');

  elBody.innerHTML = `
    <div class="dsc-hero">
      <div class="dsc-kicker">DAILY PUB CHALLENGE #${data.dayNumber} · ${data.dateKey}${data.isPracticeReplay ? ' · PRACTICE REPLAY' : ''}</div>
      <div class="dsc-grade-row">
        <span class="dsc-grade-emoji">${grade.emoji}</span>
        <div>
          <div class="dsc-score-big">${score}/${total}</div>
          <div class="dsc-grade-lbl">${grade.label}</div>
        </div>
      </div>
      <div class="dsc-tile-grid" aria-label="Daily 8-shot scorecard grid">${tileHtml}</div>
      <div class="dsc-stats-strip">
        <div><span>Avg Pace</span><strong>${avgSec}</strong></div>
        <div><span>Daily Streak</span><strong>🔥 ${data.streak || 0}d</strong></div>
        <div><span>Best Streak</span><strong>${data.bestStreak || data.streak || 0}d</strong></div>
        ${data.xpBonus > 0 ? `<div><span>Bonus</span><strong>+${data.xpBonus} XP</strong></div>` : ''}
      </div>
    </div>

    ${rowsHtml ? `<div class="dsc-breakdown">${rowsHtml}</div>` : ''}

    <pre class="dsc-share-preview" id="dsc-share-preview"></pre>

    <div class="dsc-actions">
      <button type="button" class="roc-submit-btn dsc-copy-btn" id="dsc-copy-btn">📋 Copy Scorecard</button>
      <button type="button" class="dqa-btn" id="dsc-replay-btn">↺ Replay Today's Board</button>
      <button type="button" class="dqa-btn" id="dsc-done-btn">Back to Pub</button>
    </div>
    <div class="dsc-legend">🟩 Clean &amp; Sharp &nbsp;·&nbsp; 🟨 Clean (Cue / Over Par) &nbsp;·&nbsp; 🟥 Missed · Same 8 shots worldwide!</div>
  `;

  const pre = document.getElementById('dsc-share-preview');
  if (pre) pre.textContent = shareText;

  const copyBtn = document.getElementById('dsc-copy-btn');
  if (copyBtn) {
    copyBtn.addEventListener('click', async () => {
      const ok = await copyToClipboard(shareText);
      copyBtn.textContent = ok ? '✓ Copied to Clipboard!' : '✓ Ready — Select & Copy Above';
      copyBtn.classList.add('copied');
      setTimeout(() => {
        if (copyBtn) {
          copyBtn.textContent = '📋 Copy Scorecard';
          copyBtn.classList.remove('copied');
        }
      }, 2200);
    });
  }
  const replayBtn = document.getElementById('dsc-replay-btn');
  if (replayBtn) {
    replayBtn.addEventListener('click', () => {
      closeDailyScorecard({ suppressClose: true });
      if (typeof lastCallbacks.onReplay === 'function') lastCallbacks.onReplay();
    });
  }
  const doneBtn = document.getElementById('dsc-done-btn');
  if (doneBtn) doneBtn.addEventListener('click', () => closeDailyScorecard());

  isOpen = true;
  elBackdrop.classList.add('open');
  return true;
}

export function closeDailyScorecard({ suppressClose = false } = {}) {
  if (!isOpen) return;
  isOpen = false;
  if (elBackdrop) elBackdrop.classList.remove('open');
  if (!suppressClose && typeof lastCallbacks.onClose === 'function') lastCallbacks.onClose();
}

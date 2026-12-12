/* ============================================================================
   OCHE LIGHT — Pure DOM-Free Darts Geometry, Physics, Checkouts & 501/301 Rules
   Zero browser/DOM dependencies: safe to import from index.html AND Node.js sims.
   ============================================================================ */

import {
  getProEvComparison,
  isProEvOptimalOpener,
  getProEvMasterclassDeck,
  SHORTCUT_EFFICIENCY_PCT,
} from './pro-routes.mjs?v=79';

export const SECTORS = [20, 1, 18, 4, 13, 6, 10, 15, 2, 17, 3, 19, 7, 16, 8, 11, 14, 9, 12, 5];
export const SECTOR_INDEX = Object.fromEntries(SECTORS.map((s, i) => [s, i]));

export const R_INNER_BULL = 0.09;
export const R_OUTER_BULL = 0.21;
export const R_TREBLE_IN  = 0.93;
export const R_TREBLE_OUT = 1.09;
export const R_DOUBLE_IN  = 1.56;
export const R_DOUBLE_OUT = 1.72;
export const R_NUM_RING   = 2.09;
export const R_BOARD_EDGE = 2.26;

export const ESSENTIAL_TREBLES = [10, 12, 13, 14, 15, 16, 17, 18, 19, 20];
export const BOGEY_NUMBERS = new Set([159, 162, 163, 165, 166, 168, 169]);
export const TWO_DART_BOGEYS = new Set([99, 102, 103, 105, 106, 108, 109]);
export const IMPOSSIBLE_3D_VISITS = new Set([163, 166, 169, 172, 173, 175, 176, 178, 179]);

// Single-source-of-truth darts scoring validity & bust predicates
export function isPossible3DartVisit(val) {
  return Number.isInteger(val) && val >= 0 && val <= 180 && !IMPOSSIBLE_3D_VISITS.has(val);
}

export function isPossible3DartCheckout(score) {
  return Number.isInteger(score) && score >= 2 && score <= 170 && !BOGEY_NUMBERS.has(score);
}

// Maximum 3-dart visit is 180, so any starting score <= 181 can bust (181 - 180 = 1 -> BUST!)
export function canVisitBust(startScore) {
  return Number.isFinite(Number(startScore)) && Number(startScore) <= 181;
}

// Pure summary for 301 Double-In (or 501) visit entries: [{ code, scored, ignoredNotIn }]
export function summarizeDoubleInVisit(entries = []) {
  const list = Array.isArray(entries) ? entries : [];
  const scoringDarts = list.filter(e => e && !e.ignoredNotIn).map(e => e.code);
  const visitTotal = list.reduce((s, e) => s + (e && !e.ignoredNotIn ? (Number(e.scored) || 0) : 0), 0);
  const hasIgnoredNotIn = list.some(e => Boolean(e && e.ignoredNotIn));
  const allIgnored = list.length > 0 && scoringDarts.length === 0;
  const formattedList = hasIgnoredNotIn
    ? list.map(e => e.ignoredNotIn ? `${e.code}[not in]` : e.code).join(' + ')
    : list.map(e => e.code).join(' + ');
  const breakdown = list
    .map(e => e.ignoredNotIn ? `${e.code}(not in·0)` : `${e.code}(${Number(e.scored) || 0})`)
    .join(' + ');
  return { scoringDarts, visitTotal, hasIgnoredNotIn, allIgnored, formattedList, breakdown };
}

// Core scoring beds (20-15) + their exact clockwise dartboard neighbors (5,1,4,10,2,3,7,8) appear 1.4x more often!
export const HOT_SECTORS = new Set([20, 19, 18, 17, 16, 15, 5, 1, 4, 10, 2, 3, 7, 8]);

export function createSeededRng(seed = 1337) {
  let a = (seed >>> 0) || 1;
  return function rng() {
    a |= 0;
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function sectorWeight(sec) {
  return HOT_SECTORS.has(sec) ? 1.4 : 1.0;
}

export function getNeighborSectors(sec) {
  const idx = SECTOR_INDEX[sec];
  if (idx === undefined) return [20, 1, 5];
  return [SECTORS[(idx + 19) % 20], SECTORS[(idx + 1) % 20]];
}

export function bedValue(code) {
  if (code === 'MISS' || !code) return 0;
  if (code === 'BULL') return 50;
  if (code === '25') return 25;
  const r = code[0], n = parseInt(code.slice(1), 10);
  if (r === 'T') return n * 3;
  if (r === 'D') return n * 2;
  return n;
}

export function parseBedCode(code) {
  if (!code || code === 'MISS') return { code: 'MISS', ring: 'MISS', sector: 0, value: 0, sub: 'MISS' };
  if (code === 'BULL') return { code: 'BULL', ring: 'BULL', sector: 25, value: 50, sub: 'BULL' };
  if (code === '25') return { code: '25', ring: '25', sector: 25, value: 25, sub: '25' };
  const ring = code[0];
  const sector = parseInt(code.slice(1), 10);
  return {
    code,
    ring,
    sector,
    value: bedValue(code),
    sub: ring === 'S' ? 'OS' : ring,
  };
}

export function bedPretty(code) {
  if (code === 'MISS' || !code) return 'Miss (0)';
  if (code === 'BULL') return 'Bull (50)';
  if (code === '25') return '25';
  return `${code} (${bedValue(code)})`;
}

export function bedToXY(code, opts = {}) {
  const rng = opts.rng || Math.random;
  const jitter = opts.jitter ?? 0;
  const jx = (rng() - 0.5) * jitter;
  const jy = (rng() - 0.5) * jitter;
  if (code === 'BULL') return { x: jx * 0.4, y: jy * 0.4 };
  if (code === '25') {
    const a = opts.angle ?? rng() * Math.PI * 2;
    const r = (R_INNER_BULL + R_OUTER_BULL) * 0.52;
    return { x: Math.sin(a) * r + jx * 0.4, y: Math.cos(a) * r + jy * 0.4 };
  }
  const ring = code[0];
  const sec = parseInt(code.slice(1), 10);
  const idx = SECTOR_INDEX[sec];
  let theta = idx * (Math.PI / 10);
  if (opts.wireShift) theta += opts.wireShift;
  let r;
  if (ring === 'D') r = opts.bottomWire ? (R_DOUBLE_IN + 0.03) : (R_DOUBLE_IN + R_DOUBLE_OUT) * 0.5;
  else if (ring === 'T') r = (R_TREBLE_IN + R_TREBLE_OUT) * 0.5;
  else r = opts.aimHigh ? 1.38 : (opts.inner ? 0.58 : 1.32);
  return { x: Math.sin(theta) * r + jx, y: Math.cos(theta) * r + jy };
}

// Deliberately fans 2 or 3 darts landing in the SAME bed across the arc with opposing yawBias
// so stacked trebles/doubles (e.g. 2x T19 + D19, 3x T20) NEVER visually merge into a single dart!
export function layoutVisitDartCoords(darts, opts = {}) {
  const rng = opts.rng || Math.random;
  const jitter = opts.jitter ?? 0.032;
  const list = Array.isArray(darts) ? darts : [];
  const counts = {};
  for (const code of list) {
    if (!code) continue;
    counts[code] = (counts[code] || 0) + 1;
  }
  const seen = {};
  return list.map((code, idx) => {
    const totalInBed = counts[code] || 1;
    const slot = seen[code] || 0;
    seen[code] = slot + 1;

    if (!code || code === 'MISS') {
      const ang = (slot * 0.42 + (idx * 0.25)) + (rng() - 0.5) * 0.15;
      const r = R_DOUBLE_OUT + 0.18 + slot * 0.04;
      return { code: 'MISS', x: Math.sin(ang) * r, y: Math.cos(ang) * r, yawBias: 0, clusterSize: totalInBed, clusterSlot: slot };
    }
    if (code === 'BULL') {
      if (totalInBed === 1) {
        const p = bedToXY('BULL', { jitter: 0.02, rng });
        return { code, x: p.x, y: p.y, yawBias: 0, clusterSize: 1, clusterSlot: 0 };
      }
      const angles = totalInBed === 2 ? [-1.15, 1.15] : [-1.2, 1.2, 3.14];
      const a = angles[slot % angles.length];
      const r = R_INNER_BULL * 0.56;
      const yawBias = Math.sin(a) * 0.16;
      return { code, x: Math.sin(a) * r, y: Math.cos(a) * r, yawBias, clusterSize: totalInBed, clusterSlot: slot };
    }
    if (code === '25') {
      if (totalInBed === 1) {
        const p = bedToXY('25', { jitter: 0.02, rng });
        return { code, x: p.x, y: p.y, yawBias: 0, clusterSize: 1, clusterSlot: 0 };
      }
      const angles = totalInBed === 2 ? [-1.1, 1.1] : [-1.15, 1.15, 3.14];
      const a = angles[slot % angles.length];
      const r = (R_INNER_BULL + R_OUTER_BULL) * 0.54;
      const yawBias = Math.sin(a) * 0.15;
      return { code, x: Math.sin(a) * r, y: Math.cos(a) * r, yawBias, clusterSize: totalInBed, clusterSlot: slot };
    }

    const ring = code[0];
    const sec = parseInt(code.slice(1), 10);
    const sIdx = SECTOR_INDEX[sec];
    if (sIdx === undefined) {
      const p = bedToXY(code, { jitter, rng });
      return { code, x: p.x, y: p.y, yawBias: 0, clusterSize: totalInBed, clusterSlot: slot };
    }
    const baseTheta = sIdx * (Math.PI / 10);

    if (ring === 'T' || ring === 'D') {
      const rMid = ring === 'D' ? (R_DOUBLE_IN + R_DOUBLE_OUT) * 0.5 : (R_TREBLE_IN + R_TREBLE_OUT) * 0.5;
      let wireShift = 0;
      let rOff = 0;
      let yawBias = 0;
      if (totalInBed === 2) {
        wireShift = slot === 0 ? -0.072 : 0.072;
        rOff = slot === 0 ? -0.014 : 0.014;
        yawBias = slot === 0 ? -0.15 : 0.15;
      } else if (totalInBed >= 3) {
        const shifts = [-0.088, 0.0, 0.088];
        const rOffs = [-0.015, 0.022, -0.015];
        const yaws = [-0.19, 0.0, 0.19];
        wireShift = shifts[slot % 3];
        rOff = rOffs[slot % 3];
        yawBias = yaws[slot % 3];
      } else {
        wireShift = (rng() - 0.5) * 0.04;
      }
      const theta = baseTheta + wireShift;
      const r = rMid + rOff;
      return { code, x: Math.sin(theta) * r, y: Math.cos(theta) * r, yawBias, clusterSize: totalInBed, clusterSlot: slot };
    }

    // Single bed ('S'): fan across outer-left, outer-right, and inner-single when multiple darts land in same single!
    let wireShift = (rng() - 0.5) * 0.05;
    let r = (idx === 2 && totalInBed === 1) ? 0.62 : 1.32;
    let yawBias = 0;
    if (totalInBed === 2) {
      wireShift = slot === 0 ? -0.066 : 0.066;
      r = slot === 0 ? 1.38 : 1.24;
      yawBias = slot === 0 ? -0.12 : 0.12;
    } else if (totalInBed >= 3) {
      const shifts = [-0.072, 0.072, 0.0];
      const rs = [1.39, 1.32, 0.64];
      const yaws = [-0.14, 0.14, 0.0];
      wireShift = shifts[slot % 3];
      r = rs[slot % 3];
      yawBias = yaws[slot % 3];
    }
    const theta = baseTheta + wireShift;
    return { code, x: Math.sin(theta) * r, y: Math.cos(theta) * r, yawBias, clusterSize: totalInBed, clusterSlot: slot };
  });
}

export function sectorNumberXY(sector) {
  const idx = SECTOR_INDEX[sector];
  if (idx === undefined) return { x: 0, y: 0 };
  const theta = idx * (Math.PI / 10);
  return { x: Math.sin(theta) * R_NUM_RING, y: Math.cos(theta) * R_NUM_RING };
}

export function xyToSectorNumber(x, y) {
  const r = Math.hypot(x, y);
  if (r <= R_OUTER_BULL || r > R_BOARD_EDGE + 0.04) return null;
  let cw = Math.atan2(x, y);
  if (cw < 0) cw += Math.PI * 2;
  const idx = Math.floor(((cw + Math.PI / 20) % (Math.PI * 2)) / (Math.PI / 10));
  return SECTORS[idx] || null;
}

export function xyToBed(x, y, clickPad = 0, touchAssist = false) {
  const r = Math.hypot(x, y);
  const outerPad = touchAssist ? Math.max(clickPad, 0.12) : (clickPad > 0 ? clickPad : 0);
  const outerLimit = R_DOUBLE_OUT + outerPad;
  if (r > outerLimit) return null;
  const innerBullLim = touchAssist ? (R_INNER_BULL + 0.045) : R_INNER_BULL;
  const outerBullLim = touchAssist ? (R_OUTER_BULL + 0.05)  : R_OUTER_BULL;
  if (r <= innerBullLim) return { code: 'BULL', ring: 'BULL', sector: 25, value: 50, sub: 'BULL' };
  if (r <= outerBullLim) return { code: '25', ring: '25', sector: 25, value: 25, sub: '25' };
  let cw = Math.atan2(x, y);
  if (cw < 0) cw += Math.PI * 2;
  const idx = Math.floor(((cw + Math.PI / 20) % (Math.PI * 2)) / (Math.PI / 10));
  const sector = SECTORS[idx];
  const dblIn  = touchAssist ? (R_DOUBLE_IN - 0.09) : R_DOUBLE_IN;
  const trpIn  = touchAssist ? (R_TREBLE_IN - 0.07) : R_TREBLE_IN;
  const trpOut = touchAssist ? (R_TREBLE_OUT + 0.07) : R_TREBLE_OUT;
  if (r >= dblIn && r <= outerLimit) {
    return { code: 'D' + sector, ring: 'D', sector, value: sector * 2, sub: 'D' };
  }
  if (r >= trpIn && r <= trpOut) {
    return { code: 'T' + sector, ring: 'T', sector, value: sector * 3, sub: 'T' };
  }
  return { code: 'S' + sector, ring: 'S', sector, value: sector, sub: r > trpOut ? 'OS' : 'IS' };
}

// Complete Golden 44 (60-100 excl. 99 + 101, 104, 107, 110) — Latest 2025-2026 @yourdarts routes
export const GOLDEN_44 = [
  // Green Quick Wins (Tens, Say-60, Bull Staircase, Treble+40/20)
  { score: 60, group: 'green', route: ['S20', 'D20'], alts: [], miss: 40, aimHigh: true, cue: 'Aim high above T20 -> S20 leaves D20 (40)' },
  { score: 70, group: 'green', route: ['T20', 'D5'], alts: [['T18','D8'],['T10','D20']], miss: 50, link: ['T20','D5'], cue: 'Zero-ending (T+D=25): T20 D5 (adjacent 20-5, miss 50)' },
  { score: 80, group: 'green', route: ['T20', 'D10'], alts: [['T16','D16']], miss: 60, cue: 'Multiple of 10 -> T20 (60) + D10 (20), miss 60' },
  { score: 90, group: 'green', route: ['T20', 'D15'], alts: [['T18','D18']], miss: 70, cue: 'Zero-ending (T+D=35): T20 (60) + D15 (30) [or T18 D18], miss 70' },
  { score: 100, group: 'green', route: ['T20', 'D20'], alts: [], miss: 80, cue: 'Multiple of 10 -> T20 (60) + D20 (40), miss 80' },
  { score: 84, group: 'green', route: ['T20', 'D12'], alts: [['T16','D18']], miss: 64, cue: 'Say "60" for T20 -> 24 left = D12 [or T16 D18]' },
  { score: 88, group: 'green', route: ['T20', 'D14'], alts: [['T16','D20']], miss: 68, cue: 'Say "60" for T20 -> 28 left = D14, miss 68 (<70!)' },
  { score: 92, group: 'green', route: ['T20', 'D16'], alts: [], miss: 72, cue: 'Say "60" for T20 -> 32 left = D16, miss 72' },
  { score: 96, group: 'green', route: ['T20', 'D18'], alts: [], miss: 76, cue: 'Say "60" for T20 -> 36 left = D18, miss 76' },
  { score: 98, group: 'green', route: ['T20', 'D19'], alts: [], miss: 78, link: ['T20','D19'], cue: 'Say "60" -> 38 left = D19 (20 down to 19)' },
  { score: 101, group: 'green', route: ['T17', 'BULL'], alts: [], miss: 84, cue: 'Bull Staircase: T17 (51) + Bull (50), miss 84' },
  { score: 104, group: 'green', route: ['T18', 'BULL'], alts: [], miss: 86, cue: 'Bull Staircase (2 darts!): T18 (54) + Bull, miss 86' },
  { score: 107, group: 'green', route: ['T19', 'BULL'], alts: [], miss: 88, cue: 'Bull Staircase: T19 (57) + Bull, miss 88' },
  { score: 110, group: 'green', route: ['T20', 'BULL'], alts: [], miss: 90, cue: 'Bull Staircase: T20 (60) + Bull, miss 90' },
  { score: 82, group: 'green', route: ['T14', 'D20'], alts: [['BULL','D16']], miss: 68, cue: 'Treble + 40: T14 (42) + D20 (40), miss 68' },
  { score: 91, group: 'green', route: ['T17', 'D20'], alts: [], miss: 74, cue: 'Treble + 40: T17 (51) + D20 (40), miss 74' },
  { score: 94, group: 'green', route: ['T18', 'D20'], alts: [], miss: 76, cue: 'Treble + 40: T18 (54) + D20 (40), miss 76' },
  { score: 97, group: 'green', route: ['T19', 'D20'], alts: [], miss: 78, cue: 'Treble + 40: T19 (57) + D20 (40), miss 78' },
  { score: 71, group: 'green', route: ['T13', 'D16'], alts: [['T17','D10']], miss: 58, cue: 'Not an FDI -> T13 (39) + D16 [or T17 (51) + D10]' },
  { score: 77, group: 'green', route: ['T19', 'D10'], alts: [['T15','D16']], miss: 58, cue: 'NOT an FDI! T19 (57) + D10 [or T15 (45) + D16]' },

  // Yellow FDIs — 60s (T + D = 25, miss always 50)
  { score: 61, group: 'yellow60', route: ['T11', 'D14'], alts: [['T15','D8']], miss: 50, link: ['T11','D14'], cue: '60s FDI (T+D=25): T11 D14 (adjacent beds!), miss 50' },
  { score: 62, group: 'yellow60', route: ['T12', 'D13'], alts: [['T10','D16']], miss: 50, link: ['T12','D13'], cue: '60s FDI (T+D=25): T12 D13 (12 up to 13), miss 50' },
  { score: 63, group: 'yellow60', route: ['T13', 'D12'], alts: [['T17','D6']], miss: 50, link: ['T13','D12'], cue: '60s FDI (T+D=25): T13 D12 (13 down to 12), miss 50' },
  { score: 64, group: 'yellow60', route: ['T14', 'D11'], alts: [['T16','D8']], miss: 50, link: ['T14','D11'], cue: '60s FDI (T+D=25): T14 D11 (adjacent beds!), miss 50' },
  { score: 65, group: 'yellow60', route: ['T15', 'D10'], alts: [['25','D20']], miss: 50, link: ['T15','D10'], cue: '60s FDI (T+D=25): T15 D10 (adjacent 15-10), miss 50' },
  { score: 66, group: 'yellow60', route: ['T16', 'D9'], alts: [['T10','D18']], miss: 50, link: ['T16','D9'], cue: '60s FDI (T+D=25): T16 D9 (flip 6 upside down -> 9), miss 50' },
  { score: 67, group: 'yellow60', route: ['T17', 'D8'], alts: [['T9','D20']], miss: 50, link: ['T17','D8'], cue: '60s FDI (T+D=25): T17 D8 (7 up to 8), miss 50' },
  { score: 68, group: 'yellow60', route: ['T18', 'D7'], alts: [['T20','D4'],['T16','D10']], miss: 50, link: ['T18','D7'], cue: '60s FDI (T+D=25): T18 D7 (opposite ends of wheel spoke!), miss 50' },
  { score: 69, group: 'yellow60', route: ['T19', 'D6'], alts: [['T15','D12']], miss: 50, link: ['T19','D6'], cue: '60s FDI (T+D=25): T19 D6 (quarter past = D6!), miss 50' },

  // Yellow FDIs — 70s (Rule of 30: T+D=30 & Complement to 10, miss always 60) — Latest Revised Routes!
  { score: 72, group: 'yellow70', route: ['T12', 'D18'], alts: [['T16','D12']], miss: 60, link: ['T12','D18'], cue: '70s FDI (T+D=30 / 10-2=8 -> D18): T12 D18 (11/1 o\'clock top mirror), miss 60' },
  { score: 74, group: 'yellow70', route: ['T14', 'D16'], alts: [['T18','D10']], miss: 60, link: ['T14','D16'], cue: '70s FDI (T+D=30 / 10-4=6 -> D16): T14 D16 (safer than T18!), miss 60' },
  { score: 75, group: 'yellow70', route: ['T15', 'D15'], alts: [['T17','D12']], miss: 60, link: ['T15','D15'], cue: '70s FDI (T+D=30 / 10-5=5 -> D15): "All the 15s" T15 D15, miss 60' },
  { score: 76, group: 'yellow70', route: ['T16', 'D14'], alts: [['T20','D8'],['D18','D20']], miss: 60, link: ['T16','D14'], cue: '70s FDI (T+D=30 / 10-6=4 -> D14): T16 D14 (16 down to 14), miss 60' },
  { score: 78, group: 'yellow70', route: ['T18', 'D12'], alts: [], miss: 60, link: ['T18','D12'], cue: '70s FDI (T+D=30 / 10-8=2 -> D12): T18 D12 (mirror of 72), miss 60' },
  { score: 79, group: 'yellow70', route: ['T19', 'D11'], alts: [['T13','D20']], miss: 60, link: ['T19','D11'], cue: '70s FDI (T+D=30 / 10-9=1 -> D11): T19 D11 (quarter to = D11!), miss 60' },

  // Yellow FDIs — 80s (T + D = 35, miss 70) + Promoted Bull Staircase 95 (T15 Bull)
  { score: 85, group: 'yellow80', route: ['T15', 'D20'], alts: [], miss: 70, link: ['T15','D20'], cue: '80s FDI (T+D=35): T15 (45) + D20 (40), miss 70' },
  { score: 87, group: 'yellow80', route: ['T17', 'D18'], alts: [], miss: 70, link: ['T17','D18'], cue: '80s FDI (T+D=35): T17 D18 (17 up to 18), miss 70' },
  { score: 89, group: 'yellow80', route: ['T19', 'D16'], alts: [], miss: 70, link: ['T19','D16'], cue: '80s FDI (T+D=35): T19 D16 (one bed 7 between 19 & 16), miss 70' },
  { score: 95, group: 'green', route: ['T15', 'BULL'], alts: [['T19','D19']], miss: 80, link: ['T15','BULL'], cue: 'Bull Staircase (2-dart Bull!): T15 (45) + Bull (50) [or T19 D19], miss 80' },

  // Red Outlaws (5 No-Pattern Numbers — drip-fed & interleaved!)
  { score: 73, group: 'red', route: ['T19', 'D8'], alts: [], miss: 54, cue: 'Red Outlaw: T19 (57) + D8 (16) · Miss S19 -> 54' },
  { score: 81, group: 'red', route: ['T19', 'D12'], alts: [['T15','D18']], miss: 62, cue: 'Red Outlaw: T19 (57) + D12 (24) · Miss S19 -> 62' },
  { score: 83, group: 'red', route: ['T17', 'D16'], alts: [], miss: 66, cue: 'Red Outlaw: T17 (51) + D16 (32) · Miss S17 -> 66' },
  { score: 86, group: 'red', route: ['T18', 'D16'], alts: [], miss: 68, cue: 'Red Outlaw: T18 (54) + D16 (32) · Miss S18 -> 68' },
  { score: 93, group: 'red', route: ['T19', 'D18'], alts: [], miss: 74, link: ['T19','D18'], cue: 'Red Outlaw: T19 (57) + D18 (36) (19 down to 18) · Miss 74' },
];
export const G44_BY_SCORE = Object.fromEntries(GOLDEN_44.map(x => [x.score, x]));

export const RED_OUTLAW_SCORES = [73, 81, 83, 86, 93];

export function isLiveFinishScore(rem) {
  return Number.isInteger(rem) && rem >= 2 && rem <= 170 && !BOGEY_NUMBERS.has(rem);
}

// Complete 6-Family Grouping of all 44 Golden 44 2-Dart Finishes (60–100 minus 99 = 40, plus 101/104/107/110 = 44!)
// Ordered in true shrink-the-mountain progression: Greens & Bulls first -> 60s (all 10) -> 70s (6) -> 80s (4) -> 5 Red Outlaws!
export const GOLDEN_44_FAMILIES = [
  {
    id: 'green',
    badge: '🟢 GREEN QUICK WINS',
    title: 'Tens, Say-60, Treble+40 & 71/77 Twins',
    color: '#8ee8ae',
    rule: 'Tens (60/80/100), Say-60s (drop 60 straight to a double), Treble+40 (leaves Tops), plus 71 & 77 Non-FDI Twins!',
    scores: [60, 71, 77, 80, 82, 84, 88, 91, 92, 94, 96, 97, 98, 100],
  },
  {
    id: 'bull',
    badge: '🎯 BULL STAIRCASE',
    title: '5 Two-Dart Bull Finishes (Treble + Bull)',
    color: '#b7c9ff',
    rule: '95 (T15), 101 (T17), 104 (T18), 107 (T19), 110 (T20) — every two-dart Bull finish climbs straight up the trebles!',
    scores: [95, 101, 104, 107, 110],
  },
  {
    id: 'r25',
    badge: '🟡 RULE OF 25',
    title: '60s FDIs + 70 (ALL 10 · T + D = 25 · Miss = 50)',
    color: '#f6d57a',
    rule: 'ALL of the 60s (61–69) plus zero-ending 70 work — zero exceptions! Put 1 in front of the last digit, then add to 25.',
    scores: [61, 62, 63, 64, 65, 66, 67, 68, 69, 70],
  },
  {
    id: 'r30',
    badge: '🟡 RULE OF 30',
    title: '70s FDIs (T + D = 30 · 20−d · Miss = 60)',
    color: '#f6d57a',
    rule: 'Put 1 in front, then add to 30 (or stick a 1 in front of 10−last digit for your Double)! Skips ONLY 3 odd holes: 71, 73 (Outlaw), and 77.',
    scores: [72, 74, 75, 76, 78, 79],
  },
  {
    id: 'r35',
    badge: '🟡 RULE OF 35',
    title: '80s High Odds + 90 (ONLY 4 · T + D = 35 · Miss = 70)',
    color: '#f6d57a',
    rule: 'In the 80s, ONLY the 3 high odds 85, 87, 89 (+ zero-ending 90) use Rule of 35! Evens 80/84/88 = Say-60; 81/83/86 = Outlaws.',
    scores: [85, 87, 89, 90],
  },
  {
    id: 'red',
    badge: '🔴 5 RED OUTLAWS',
    title: '5 Red Outlaws (Memorise Cold)',
    color: '#f28b82',
    rule: 'The ONLY 5 pattern-breakers in all 44 finishes (73, 81, 83, 86, 93) — lock these 5 cold!',
    scores: [73, 81, 83, 86, 93],
  },
];

// Level 6 Collectible 5-Stamp Pub Journey (shrink-the-mountain order + decade boundary mastery!)
export const GOLDEN_44_STAMPS = [
  {
    id: 's1_greens',
    index: 0,
    icon: '🟢',
    short: '1·Greens',
    title: 'Stamp 1 · Green Quick Wins & Bulls',
    color: '#8ee8ae',
    mantra: 'Shrink 44 down to 27 first! 17 quick wins: Tens (60/80/100), Say-60 (84–98), Treble+40 (82/91/94/97) & the 5 Bull finishes.',
    targetReps: 5,
    hasFlash: false,
    scores: [60, 80, 100, 84, 88, 92, 96, 98, 82, 91, 94, 97, 95, 101, 104, 107, 110],
    coreScores: [80, 84, 92, 96, 97, 95, 101, 104, 107, 110],
  },
  {
    id: 's2_r25',
    index: 1,
    icon: '🟡',
    short: '2·60s (25)',
    title: 'Stamp 2 · 60s Rule of 25 (All 10!)',
    color: '#f6d57a',
    mantra: 'ALL of the 60s (61–69) plus 70 obey Rule of 25 — zero exceptions! Put 1 in front → partner adds to 25 (miss = 50).',
    targetReps: 5,
    hasFlash: false,
    scores: [61, 62, 63, 64, 65, 66, 67, 68, 69, 70],
    coreScores: [61, 62, 63, 64, 65, 66, 67, 68, 69, 70],
  },
  {
    id: 's3_r30',
    index: 2,
    icon: '🟡',
    short: '3·70s (30)',
    title: 'Stamp 3 · 70s Rule of 30 (+ 3 Odd Holes)',
    color: '#f6d57a',
    mantra: '70s add to 30 (stick a 1 in front of 10 − last digit = Double!) — EXCEPT 3 odd holes: 71 & 77 (Twins) and 73 (Red Outlaw)!',
    targetReps: 6,
    hasFlash: true,
    scores: [72, 74, 75, 76, 78, 79, 71, 77, 73],
    coreScores: [72, 74, 75, 76, 78, 79],
    boundaryScores: [71, 77, 73],
  },
  {
    id: 's4_r35',
    index: 3,
    icon: '🟡',
    short: '4·80s (35)',
    title: 'Stamp 4 · 80s Rule of 35 (Only 3 High Odds!)',
    color: '#f6d57a',
    mantra: 'In the 80s, ONLY 85, 87, 89 (+90) use Rule of 35! Evens 80/84/88 = Say-60; 82 = T14 D20; 81/83/86 = Red Outlaws.',
    targetReps: 6,
    hasFlash: true,
    scores: [85, 87, 89, 90, 80, 82, 84, 88, 81, 83, 86],
    coreScores: [85, 87, 89, 90],
    boundaryScores: [84, 88, 82, 81, 83, 86],
  },
  {
    id: 's5_red5',
    index: 4,
    icon: '🔴',
    short: '5·Red 5',
    title: 'Stamp 5 · The 5 Red Outlaws Cold',
    color: '#f28b82',
    mantra: 'Only FIVE outlaws break every rule: 73, 81, 83, 86, and 93. Lock all five cold to unlock the 10-Shot Golden 44 Trial!',
    targetReps: 6,
    hasFlash: true,
    scores: [73, 81, 83, 86, 93],
    coreScores: [73, 81, 83, 86, 93],
    requireAllCore: true,
  },
];
export const G44_STAMP_BY_ID = Object.fromEntries(GOLDEN_44_STAMPS.map(s => [s.id, s]));

export function getLevel6StampProgress(rawStamps = null, { legacyCleared = false } = {}) {
  const src = (rawStamps && typeof rawStamps === 'object') ? rawStamps : {};
  const list = GOLDEN_44_STAMPS.map(spec => {
    const rec = (src[spec.id] && typeof src[spec.id] === 'object') ? src[spec.id] : {};
    const doneReps = Math.max(0, Number(rec.reps) || 0);
    const coreHit = Array.isArray(rec.coreHit) ? Array.from(new Set(rec.coreHit.map(Number))) : [];
    const slateDone = Boolean(rec.slateDone);
    const flashDone = !spec.hasFlash || Boolean(rec.flashDone);
    const allCoreDone = !spec.requireAllCore || spec.coreScores.every(sc => coreHit.includes(sc));
    const stamped = Boolean(rec.stamped) || (doneReps >= spec.targetReps && allCoreDone);
    return {
      ...spec,
      doneReps: Math.min(spec.targetReps, doneReps),
      rawReps: doneReps,
      coreHit,
      allCoreDone,
      slateDone,
      flashDone,
      stamped,
    };
  });
  const stampsEarned = list.filter(s => s.stamped).length;
  const firstUnstamped = list.find(s => !s.stamped) || list[list.length - 1];
  const trialUnlocked = stampsEarned >= GOLDEN_44_STAMPS.length || Boolean(legacyCleared);
  const bridgedPips = trialUnlocked
    ? 8
    : Math.min(7, Math.round((stampsEarned / GOLDEN_44_STAMPS.length) * 8));
  return {
    stamps: list,
    stampsEarned,
    totalStamps: GOLDEN_44_STAMPS.length,
    nextStampId: firstUnstamped.id,
    trialUnlocked,
    bridgedPips,
  };
}

// Interactive Welsh Chalkboard Rule Discovery puzzles ("Fill the Slate" — 20-30s active rule construction!)
export function buildFillSlatePuzzle(stampId) {
  if (stampId === 's1_greens') {
    return {
      stampId,
      kicker: 'CHALKBOARD DISCOVERY · STAMP 1/5',
      title: 'Shrink 44 Down to 27 (17 Green Quick Wins & Bulls)',
      mantra: 'Before memorising rules, knock out 17 easy outs: Tens (60/80/100), Say-60 (T20 + double), Treble+40 (leaves Tops) & the 5 Bull finishes!',
      stripLabel: '4 EASY SHORTCUT FAMILIES (17 OF THE 44 OUTS!)',
      strip: [
        { score: 60, tag: 'S20 D20', cls: 'green' },
        { score: 80, tag: 'T20 D10', cls: 'green' },
        { score: 84, tag: 'Say 60', cls: 'green' },
        { score: 92, tag: 'Say 60', cls: 'green' },
        { score: 96, tag: 'Say 60', cls: 'green' },
        { score: 97, tag: 'T19+40', cls: 'green' },
        { score: 95, tag: 'T15 Bull', cls: 'bull' },
        { score: 101, tag: 'T17 Bull', cls: 'bull' },
        { score: 104, tag: 'T18 Bull', cls: 'bull' },
        { score: 110, tag: 'T20 Bull', cls: 'bull' },
      ],
      blanks: [
        { score: 80, prefix: '80  =  T20 (60)  +', suffix: '', answer: 'D10', choices: ['D10', 'D20', 'D5', 'D15'], tip: '60 + 20 = 80 → T20 D10!' },
        { score: 92, prefix: '92  =  T20 (60)  +', suffix: '', answer: 'D16', choices: ['D16', 'D14', 'D18', 'D12'], tip: 'Say "60" for T20 → 32 left = D16!' },
        { score: 97, prefix: '97  =', suffix: '+  D20 (40)', answer: 'T19', choices: ['T19', 'T18', 'T17', 'T20'], tip: 'Treble + 40: 97 − 40 = 57 → T19 D20!' },
        { score: 104, prefix: '104  =', suffix: '+  Bull (50)', answer: 'T18', choices: ['T18', 'T17', 'T19', 'T16'], tip: 'Bull Staircase: 104 − 50 = 54 → T18 Bull!' },
      ],
    };
  }
  if (stampId === 's2_r25') {
    return {
      stampId,
      kicker: 'CHALKBOARD DISCOVERY · STAMP 2/5',
      title: '60s · Rule of 25 (ALL 10 Work — Zero Holes!)',
      mantra: 'Every single number from 61 to 69 (plus 70) obeys Rule of 25! Stick a 1 in front of the last digit for your Treble, then add to 25 for your Double.',
      stripLabel: '61–70 DECADE STRIP · 10 OUT OF 10 USE RULE OF 25 (MISS ALWAYS = 50!)',
      strip: [61, 62, 63, 64, 65, 66, 67, 68, 69, 70].map(sc => {
        const f = getFdiRule(sc);
        return { score: sc, tag: `${f.treble} ${f.dbl}`, cls: 'rule' };
      }),
      blanks: [
        { score: 61, prefix: '61  →  T11  +', suffix: '(11 + ? = 25)', answer: 'D14', choices: ['D14', 'D12', 'D16', 'D11'], tip: '11 + 14 = 25 → T11 D14 (adjacent beds on the board!)' },
        { score: 64, prefix: '64  →  T14  +', suffix: '(14 + ? = 25)', answer: 'D11', choices: ['D11', 'D14', 'D16', 'D9'], tip: '14 + 11 = 25 → T14 D11 (mirror of 61!)' },
        { score: 68, prefix: '68  →  T18  +', suffix: '(18 + ? = 25)', answer: 'D7', choices: ['D7', 'D8', 'D12', 'D9'], tip: '18 + 7 = 25 → T18 D7 (straight across the wheel spoke!)' },
        { score: 70, prefix: '70  →  T20  +', suffix: '(20 + ? = 25)', answer: 'D5', choices: ['D5', 'D10', 'D15', 'D4'], tip: 'Zero-ending 70: 20 + 5 = 25 → T20 D5 (miss leaves 50 Bull!)' },
      ],
    };
  }
  if (stampId === 's3_r30') {
    return {
      stampId,
      kicker: 'CHALKBOARD DISCOVERY · STAMP 3/5',
      title: '70s · Rule of 30 — Spot the ONLY 3 Holes!',
      mantra: '70s add to 30 (shortcut: stick a 1 in front of 10 − last digit for your Double!) — EXCEPT 3 odd holes: 71 & 77 (dodge odd doubles) and 73 (Red Outlaw)!',
      stripLabel: '70–79 DECADE STRIP · GOLD = RULE OF 30 · CIRCLED = ONLY 3 HOLES!',
      strip: [
        { score: 70, tag: 'R25', cls: 'muted' },
        { score: 71, tag: 'TWIN', cls: 'twin', hole: true },
        { score: 72, tag: 'T12 D18', cls: 'rule' },
        { score: 73, tag: 'OUTLAW', cls: 'red', hole: true },
        { score: 74, tag: 'T14 D16', cls: 'rule' },
        { score: 75, tag: 'T15 D15', cls: 'rule' },
        { score: 76, tag: 'T16 D14', cls: 'rule' },
        { score: 77, tag: 'TWIN', cls: 'twin', hole: true },
        { score: 78, tag: 'T18 D12', cls: 'rule' },
        { score: 79, tag: 'T19 D11', cls: 'rule' },
      ],
      blanks: [
        { score: 72, prefix: '72  →  T12  +', suffix: '(12 + ? = 30)', answer: 'D18', choices: ['D18', 'D16', 'D12', 'D14'], tip: '12 + 18 = 30 (or 10 − 2 = 8 → D18)!' },
        { score: 75, prefix: '75  →  T15  +', suffix: '(15 + ? = 30)', answer: 'D15', choices: ['D15', 'D10', 'D16', 'D12'], tip: '"All the 15s!" 15 + 15 = 30 → T15 D15!' },
        { score: 79, prefix: '79  →  T19  +', suffix: '(19 + ? = 30)', answer: 'D11', choices: ['D11', 'D12', 'D6', 'D16'], tip: '19 + 11 = 30 (10 − 9 = 1 → D11 Quarter To!)' },
        { score: 73, prefix: '73 breaks Rule 30 → Red Outlaw: T19 +', suffix: '', answer: 'D8', choices: ['D8', 'D17', 'D10', 'D12'], tip: '73 is a hole! T13 leaves ugly D17, so play Red Outlaw T19 (57) + D8 (16)!' },
      ],
    };
  }
  if (stampId === 's4_r35') {
    return {
      stampId,
      kicker: 'CHALKBOARD DISCOVERY · STAMP 4/5',
      title: '80s · ONLY the 3 High Odds (85, 87, 89) Use Rule 35!',
      mantra: 'Memorise the 80s in 3 clean buckets: ONLY 85, 87, 89 (+90) use Rule of 35 · Evens 80/84/88 = Say-60 (T20) · 81/83/86 = Red Outlaws!',
      stripLabel: '80–90 DECADE STRIP · GOLD = ONLY 4 RULE-35s · GREEN = SAY-60 · RED = OUTLAWS',
      strip: [
        { score: 80, tag: 'Say 60', cls: 'green' },
        { score: 81, tag: 'OUTLAW', cls: 'red', hole: true },
        { score: 82, tag: 'T14 D20', cls: 'green' },
        { score: 83, tag: 'OUTLAW', cls: 'red', hole: true },
        { score: 84, tag: 'Say 60', cls: 'green' },
        { score: 85, tag: 'T15 D20', cls: 'rule' },
        { score: 86, tag: 'OUTLAW', cls: 'red', hole: true },
        { score: 87, tag: 'T17 D18', cls: 'rule' },
        { score: 88, tag: 'Say 60', cls: 'green' },
        { score: 89, tag: 'T19 D16', cls: 'rule' },
        { score: 90, tag: 'T20 D15', cls: 'rule' },
      ],
      blanks: [
        { score: 85, prefix: '85  →  T15  +', suffix: '(15 + ? = 35)', answer: 'D20', choices: ['D20', 'D15', 'D16', 'D18'], tip: '15 + 20 = 35 → T15 (45) + D20 (40) = 85!' },
        { score: 87, prefix: '87  →  T17  +', suffix: '(17 + ? = 35)', answer: 'D18', choices: ['D18', 'D16', 'D14', 'D20'], tip: '17 + 18 = 35 → T17 (51) + D18 (36) = 87!' },
        { score: 89, prefix: '89  →  T19  +', suffix: '(19 + ? = 35)', answer: 'D16', choices: ['D16', 'D18', 'D14', 'D12'], tip: '19 + 16 = 35 → T19 (57) + D16 (32) = 89!' },
        { score: 84, prefix: '84 is NOT Rule 35 → Say "60": T20 +', suffix: '', answer: 'D12', choices: ['D12', 'D14', 'D16', 'D10'], tip: 'Evens 80/84/88 skip Rule 35 — just drop T20 (60) → 24 left = D12!' },
      ],
    };
  }
  return {
    stampId: 's5_red5',
    kicker: 'CHALKBOARD DISCOVERY · STAMP 5/5',
    title: 'Wanted: The ONLY 5 Red Outlaws in All 44!',
    mantra: 'Every other 2-dart finish follows a rule — only FIVE scores break the pattern: 73, 81, 83, 86, and 93. Notice 3 of them open on T19!',
    stripLabel: 'THE 5 RED OUTLAWS · MEMORISE THESE FIVE COLD',
    strip: [
      { score: 73, tag: 'T19 D8', cls: 'red' },
      { score: 81, tag: 'T19 D12', cls: 'red' },
      { score: 83, tag: 'T17 D16', cls: 'red' },
      { score: 86, tag: 'T18 D16', cls: 'red' },
      { score: 93, tag: 'T19 D18', cls: 'red' },
    ],
    blanks: [
      { score: 73, prefix: '73  →  T19 (57)  +', suffix: '', answer: 'D8', choices: ['D8', 'D12', 'D16', 'D6'], tip: '57 + 16 = 73 → T19 D8!' },
      { score: 81, prefix: '81  →  T19 (57)  +', suffix: '', answer: 'D12', choices: ['D12', 'D16', 'D8', 'D18'], tip: '57 + 24 = 81 → T19 D12!' },
      { score: 83, prefix: '83  →', suffix: '+  D16 (32)', answer: 'T17', choices: ['T17', 'T18', 'T19', 'T15'], tip: '51 + 32 = 83 → T17 D16!' },
      { score: 86, prefix: '86  →', suffix: '+  D16 (32)', answer: 'T18', choices: ['T18', 'T17', 'T19', 'T16'], tip: '54 + 32 = 86 → T18 D16!' },
      { score: 93, prefix: '93  →  T19 (57)  +', suffix: '', answer: 'D18', choices: ['D18', 'D16', 'D14', 'D20'], tip: '57 + 36 = 93 → T19 D18 (step down 19 → 18)!' },
    ],
  };
}

// Pub Coaster Flash ("Spot the Rule!") — 25s rapid classification blitz for decade boundaries!
export function buildCoasterFlashDeck(stampId, rng = Math.random) {
  const shuffle = (arr) => {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  };
  if (stampId === 's3_r30') {
    const buckets = [
      { id: 'r30', icon: '🟡', label: 'Rule of 30', sub: 'T + D = 30 (10−d)' },
      { id: 'twin', icon: '🟢', label: '70s Twin', sub: 'Dodges odd double' },
      { id: 'red', icon: '🔴', label: 'Red Outlaw', sub: 'Breaks rule (T19)' },
    ];
    const r30Pick = shuffle([72, 74, 75, 76, 78, 79]).slice(0, 3);
    const scores = shuffle([...r30Pick, 71, 77, 73]);
    const cards = scores.map(sc => {
      const it = G44_BY_SCORE[sc];
      const fdi = getFdiRule(sc);
      const bucket = sc === 73 ? 'red' : (sc === 71 || sc === 77) ? 'twin' : 'r30';
      const explain = bucket === 'r30'
        ? `${sc} obeys Rule of 30: ${fdi.treble} + ${fdi.dbl} (${fdi.tNum}+${fdi.dNum}=30)!`
        : bucket === 'twin'
          ? `${sc} skips Rule of 30 to avoid an odd double → ${it.route.join(' ')}!`
          : `73 is Red Outlaw #1 → ${it.route.join(' ')} (never T13 D17)!`;
      return { score: sc, bucket, route: it.route.join(' '), explain };
    });
    return {
      stampId,
      kicker: 'PUB COASTER FLASH · 70s BOUNDARY BLITZ',
      title: 'Spot the Rule in the 70s!',
      prompt: 'Slam the right beer coaster — does this 70s score follow Rule of 30, or is it one of the 3 odd holes?',
      buckets,
      cards,
    };
  }
  if (stampId === 's4_r35') {
    const buckets = [
      { id: 'r35', icon: '🟡', label: 'Rule of 35', sub: '3 high odds (+90)' },
      { id: 'green', icon: '🟢', label: 'Say-60 / Green', sub: 'T20 drop / T14 D20' },
      { id: 'red', icon: '🔴', label: 'Red Outlaw', sub: 'No shortcut rule' },
    ];
    const r35Pick = shuffle([85, 87, 89, 90]).slice(0, 2);
    const grnPick = shuffle([80, 82, 84, 88]).slice(0, 2);
    const redPick = shuffle([81, 83, 86]).slice(0, 2);
    const scores = shuffle([...r35Pick, ...grnPick, ...redPick]);
    const cards = scores.map(sc => {
      const it = G44_BY_SCORE[sc];
      const fdi = getFdiRule(sc);
      const bucket = fdi && fdi.sum === 35 ? 'r35' : it.group === 'red' ? 'red' : 'green';
      const explain = bucket === 'r35'
        ? `${sc} is one of the 4 Rule-of-35s: ${fdi.treble} + ${fdi.dbl} (${fdi.tNum}+${fdi.dNum}=35)!`
        : bucket === 'red'
          ? `${sc} is a Red Outlaw → ${it.route.join(' ')}!`
          : `${sc} is a Green shortcut → ${it.route.join(' ')} (not Rule of 35)!`;
      return { score: sc, bucket, route: it.route.join(' '), explain };
    });
    return {
      stampId,
      kicker: 'PUB COASTER FLASH · 80s BOUNDARY BLITZ',
      title: 'Spot the Rule in the 80s!',
      prompt: 'Which 80s bucket owns this finish? Slam the right coaster fast!',
      buckets,
      cards,
    };
  }
  const buckets = [
    { id: 'r25', icon: '🟡', label: 'Rule of 25', sub: '60s (+70)' },
    { id: 'r30', icon: '🟡', label: 'Rule of 30', sub: '70s (bar 3 holes)' },
    { id: 'r35', icon: '🟡', label: 'Rule of 35', sub: '80s high odds (+90)' },
    { id: 'red', icon: '🔴', label: 'Red Outlaw', sub: '1 of the 5 outlaws' },
  ];
  const r25Pick = shuffle([61, 63, 64, 67, 68, 69, 70]).slice(0, 1);
  const r30Pick = shuffle([72, 74, 75, 76, 78, 79]).slice(0, 1);
  const r35Pick = shuffle([85, 87, 89, 90]).slice(0, 1);
  const redPick = shuffle([73, 81, 83, 86, 93]).slice(0, 3);
  const scores = shuffle([...r25Pick, ...r30Pick, ...r35Pick, ...redPick]);
  const cards = scores.map(sc => {
    const it = G44_BY_SCORE[sc];
    const fdi = getFdiRule(sc);
    const bucket = it.group === 'red' ? 'red' : fdi.sum === 25 ? 'r25' : fdi.sum === 30 ? 'r30' : 'r35';
    const explain = bucket === 'red'
      ? `${sc} is a Red Outlaw → ${it.route.join(' ')}!`
      : `${sc} is Rule of ${fdi.sum} → ${fdi.treble} + ${fdi.dbl} (${fdi.tNum}+${fdi.dNum}=${fdi.sum})!`;
    return { score: sc, bucket, route: it.route.join(' '), explain };
  });
  return {
    stampId: 's5_red5',
    kicker: 'PUB COASTER FLASH · DECADES VS OUTLAWS',
    title: 'Which Rule Owns This Finish?',
    prompt: 'Mixed decades vs the 5 Red Outlaws — slam the right coaster before the pint settles!',
    buckets,
    cards,
  };
}

// ============================================================================
// GENERALIZED COLLECTIBLE PUB STAMPS FOR LEVELS 5, 6, 7 & 8 (+ L2 TREBLE SLATE)
// ============================================================================
export const LEVEL_5_STAMPS = [
  {
    id: 'l5_s1_fav',
    stageId: 'LEVEL_5',
    index: 0,
    icon: '🔧',
    short: '1·Core Dbls',
    title: 'Stamp 1 · Core Below-60 Formulas (D20 · D16 · D18)',
    color: '#8ee8ae',
    mantra: 'No heavy subtraction! D20 = read off 40 · D16 = last digit −2 (lower 33–41, upper 42–51 stick 1 in front, cap 52) · D18 = last digit +4!',
    targetReps: 4,
    hasFlash: false,
  },
  {
    id: 'l5_s2_wedges',
    stageId: 'LEVEL_5',
    index: 1,
    icon: '🍕',
    short: '2·50 & Wedges',
    title: 'Stamp 2 · 50 Playbook, 46/48 Safe Wedges & Traps',
    color: '#f6d57a',
    mantra: '50 (2–3 darts) → T10/S10 · 46 → 10/6 wire · 48 → 16/8 wire · Aim HIGH on 52/56/60 · NEVER throw 25 on 41/45/49 (Bull busts)!',
    targetReps: 4,
    hasFlash: true,
  },
  {
    id: 'l5_s3_all',
    stageId: 'LEVEL_5',
    index: 2,
    icon: '🎯',
    short: '3·All Dbls',
    title: 'Stamp 3 · All Pub Doubles Cold (D14/D4 +2 · D12 +6)',
    color: '#b7c9ff',
    mantra: 'All 4s (D14/D4) = +2 · All 8s (D18/D8) = +4 · D12 = +6! Lock every below-60 setup cold before the Level 5 Trial.',
    targetReps: 4,
    hasFlash: false,
  },
];

export const LEVEL_7_STAMPS = [
  {
    id: 'l7_s1_r40',
    stageId: 'LEVEL_7',
    index: 0,
    icon: '🌉',
    short: '1·Rule 40',
    title: 'Stamp 1 · Rule of 40 (T20 Openers: Drop 1, +40)',
    color: '#8ee8ae',
    mantra: 'Hit T20 (60) on 101–170? Drop the leading 1 and add +40 to land straight on a Golden 44 finish (124→64, 147→87)!',
    targetReps: 4,
    hasFlash: false,
  },
  {
    id: 'l7_s2_miss',
    stageId: 'LEVEL_7',
    index: 1,
    icon: '🛟',
    short: '2·Miss −20',
    title: 'Stamp 2 · Single-Miss (−20 Add-Back) & 90–95 Bull/25',
    color: '#f6d57a',
    mantra: 'Slipped into S19–S15? Drop 20, add back (S19=+1, S18=+2, S17=+3, S16=+4, S15=+5)! On 90–95: 25 adds +5, Bull keeps the last digit!',
    targetReps: 4,
    hasFlash: false,
  },
  {
    id: 'l7_s3_r43',
    stageId: 'LEVEL_7',
    index: 2,
    icon: '⚡',
    short: '3·Rule 43',
    title: 'Stamp 3 · Rule of 43 (T19 Openers: Drop 1, +40, +3)',
    color: '#f6d57a',
    mantra: 'Hit T19 (57) on 101–170? Drop the leading 1, add +40, then +3 (126→69, 129→72, 133→76) straight into your Golden 44!',
    targetReps: 4,
    hasFlash: false,
  },
  {
    id: 'l7_s4_two19',
    stageId: 'LEVEL_7',
    index: 3,
    icon: '🔥',
    short: '4·2×T19 & T18',
    title: 'Stamp 4 · Two-T19 (−14) & Key T18 Openers',
    color: '#f28b82',
    mantra: 'Two T19s = 114! Just subtract 14 from the last two digits for your double (146→32 D16, 154→40 D20), plus T18 openers 122/128/108!',
    targetReps: 4,
    hasFlash: true,
  },
];

export const LEVEL_8_STAMPS = [
  {
    id: 'l8_s1_sods',
    stageId: 'LEVEL_8',
    index: 0,
    icon: '✋',
    short: '1·1-Dart Hub',
    title: 'Stamp 1 · Darts in Hand (1-Dart T10 Hub & <70 Safety)',
    color: '#8ee8ae',
    mantra: 'Down to 1 dart on 62–70? Bin the 2-dart FDI and switch to T10 (62→D16, 66→D18, 70→D20)! Always check single-miss leaves first.',
    targetReps: 4,
    hasFlash: false,
  },
  {
    id: 'l8_s2_audit',
    stageId: 'LEVEL_8',
    index: 1,
    icon: '🛡️',
    short: '2·Wire Traps',
    title: 'Stamp 2 · 5-Treble Splash Audits (101–129)',
    color: '#f6d57a',
    mantra: 'Check BOTH neighbouring singles! On 104 (3d), T18 risks stray S1→103 (dead!) — switch to T19 (S3→101, S7→97) for zero traps!',
    targetReps: 4,
    hasFlash: false,
  },
  {
    id: 'l8_s3_bogey',
    stageId: 'LEVEL_8',
    index: 2,
    icon: '🚧',
    short: '3·7 Bogeys',
    title: 'Stamp 3 · The 7 Bogeys (147 Trick) & Teen Covers',
    color: '#f28b82',
    mantra: 'In the 160s, ONLY 160, 161, 164, 167, 170 finish! Dodge the 7 bogeys (159, 162, 163, 165, 166, 168, 169) with Teen Cover S(10+d)!',
    targetReps: 5,
    hasFlash: true,
  },
];

export const STAGE_STAMPS = {
  LEVEL_5: LEVEL_5_STAMPS,
  LEVEL_6: GOLDEN_44_STAMPS,
  LEVEL_7: LEVEL_7_STAMPS,
  LEVEL_8: LEVEL_8_STAMPS,
};

export const ALL_STAMP_BY_ID = Object.freeze({
  l2_trebles: {
    id: 'l2_trebles',
    stageId: 'LEVEL_2',
    index: 0,
    icon: '🎯',
    short: 'Treble Anchors',
    title: 'Treble Anchor Ladder (60 · 45 · 30 ± 3)',
    color: '#f6d57a',
    mantra: 'Never multiply 3×17 from scratch! Anchor on T20=60, T15=45, T10=30 and step ±3 from the nearest anchor!',
    targetReps: 0,
    hasFlash: false,
  },
  ...Object.fromEntries(LEVEL_5_STAMPS.map(s => [s.id, s])),
  ...G44_STAMP_BY_ID,
  ...Object.fromEntries(LEVEL_7_STAMPS.map(s => [s.id, s])),
  ...Object.fromEntries(LEVEL_8_STAMPS.map(s => [s.id, s])),
});

export function getStageStampProgress(stageId, rawStamps = null, { legacyCleared = false } = {}) {
  if (stageId === 'LEVEL_6') return getLevel6StampProgress(rawStamps, { legacyCleared });
  const specs = STAGE_STAMPS[stageId];
  if (!specs || !specs.length) return null;
  const src = (rawStamps && typeof rawStamps === 'object') ? rawStamps : {};
  const list = specs.map(spec => {
    const rec = (src[spec.id] && typeof src[spec.id] === 'object') ? src[spec.id] : {};
    const doneReps = Math.max(0, Number(rec.reps) || 0);
    const coreHit = Array.isArray(rec.coreHit) ? Array.from(new Set(rec.coreHit.map(Number))) : [];
    const slateDone = Boolean(rec.slateDone);
    const flashDone = !spec.hasFlash || Boolean(rec.flashDone);
    const stamped = Boolean(rec.stamped) || doneReps >= spec.targetReps;
    return {
      ...spec,
      doneReps: Math.min(spec.targetReps, doneReps),
      rawReps: doneReps,
      coreHit,
      allCoreDone: true,
      slateDone,
      flashDone,
      stamped,
    };
  });
  const stampsEarned = list.filter(s => s.stamped).length;
  const firstUnstamped = list.find(s => !s.stamped) || list[list.length - 1];
  const trialUnlocked = stampsEarned >= specs.length || Boolean(legacyCleared);
  const bridgedPips = trialUnlocked
    ? 8
    : Math.min(7, Math.round((stampsEarned / specs.length) * 8));
  return {
    stageId,
    stamps: list,
    stampsEarned,
    totalStamps: specs.length,
    nextStampId: firstUnstamped.id,
    trialUnlocked,
    bridgedPips,
  };
}

export function buildExtendedFillSlatePuzzle(stampId) {
  if (G44_STAMP_BY_ID[stampId]) return buildFillSlatePuzzle(stampId);
  if (stampId === 'l2_trebles') {
    return {
      stampId,
      kicker: 'CHALKBOARD DISCOVERY · LEVEL 2 TREBLES',
      title: 'The ±3 Treble Anchor Ladder (60 · 45 · 30)',
      mantra: 'Anchor on the 3 easy landmarks — T20 = 60, T15 = 45, T10 = 30 — then step ±3 to snap any treble in under 1 second!',
      stripLabel: '10 ESSENTIAL TREBLES · GOLD = ANCHORS (60 / 45 / 30) · STEP BY ±3',
      strip: [
        { score: 20, tag: 'T20=60', cls: 'rule' },
        { score: 19, tag: 'T19=57', cls: 'green' },
        { score: 18, tag: 'T18=54', cls: 'green' },
        { score: 17, tag: 'T17=51', cls: 'green' },
        { score: 16, tag: 'T16=48', cls: 'green' },
        { score: 15, tag: 'T15=45', cls: 'rule' },
        { score: 14, tag: 'T14=42', cls: 'red', hole: true },
        { score: 13, tag: 'T13=39', cls: 'green' },
        { score: 12, tag: 'T12=36', cls: 'green' },
        { score: 10, tag: 'T10=30', cls: 'rule' },
      ],
      blanks: [
        { score: 19, prefix: 'T19  =  60 − 3  =', suffix: '', answer: '57', choices: ['57', '54', '51', '58'], tip: 'One step down from T20 (60): 60 − 3 = 57!' },
        { score: 17, prefix: 'T17  =  45 + 6  =', suffix: '', answer: '51', choices: ['51', '48', '54', '53'], tip: 'Two steps above T15 (45): 45 + 6 = 51!' },
        { score: 14, prefix: 'T14  =  45 − 3  =', suffix: '(#1 tripwire!)', answer: '42', choices: ['42', '48', '39', '44'], tip: 'One step below T15 (45): 45 − 3 = 42! Never let T14 mug you off!' },
        { score: 13, prefix: 'T13  =  30 + 9  =', suffix: '', answer: '39', choices: ['39', '36', '42', '38'], tip: 'Three steps above T10 (30): 30 + 9 = 39 (or 42 − 3)!' },
      ],
    };
  }
  if (stampId === 'l5_s1_fav') {
    return {
      stampId,
      kicker: 'CHALKBOARD DISCOVERY · LEVEL 5 STAMP 1/3',
      title: 'Last-Digit Tricks (Zero Subtraction!)',
      mantra: 'D20 = read straight off 40 · D16 = last digit −2 (lower 33–41 → 1–9; upper 42–51 → stick 1 in front, cap 52) · D18 = last digit +4!',
      stripLabel: '3 CORE DOUBLE FORMULAS · LAST DIGIT ONLY',
      strip: [
        { score: 47, tag: 'D20: S7', cls: 'green' },
        { score: 57, tag: 'D20: S17', cls: 'green' },
        { score: 38, tag: 'D16: −2', cls: 'rule' },
        { score: 48, tag: 'D16: −2', cls: 'rule' },
        { score: 52, tag: 'D16 Cap', cls: 'rule' },
        { score: 45, tag: 'D18: +4', cls: 'bull' },
        { score: 51, tag: 'D18: +4', cls: 'bull' },
      ],
      blanks: [
        { score: 47, prefix: '47 → D20 (off 40): tap', suffix: '', answer: 'S7', choices: ['S7', 'S17', 'S9', 'S5'], tip: 'Straight off 40: 47 − 40 = 7 → Single 7 leaves D20!' },
        { score: 38, prefix: '38 → D16 (8 − 2): tap', suffix: '(lower half)', answer: 'S6', choices: ['S6', 'S16', 'S8', 'S10'], tip: 'D16 lower half (33–41): 8 − 2 = 6 → Single 6 leaves 32 (D16)!' },
        { score: 48, prefix: '48 → D16 (8 − 2 + 10): tap', suffix: '(upper half)', answer: 'S16', choices: ['S16', 'S6', 'S18', 'S12'], tip: 'D16 upper half (42–51): 8 − 2 = 6, stick a 1 in front → Single 16 leaves D16!' },
        { score: 45, prefix: '45 → D18 (5 + 4): tap', suffix: '', answer: 'S9', choices: ['S9', 'S19', 'S7', 'S13'], tip: 'All 8s (D18/D8) = +4: 5 + 4 = 9 → Single 9 leaves 36 (D18)!' },
      ],
    };
  }
  if (stampId === 'l5_s2_wedges') {
    return {
      stampId,
      kicker: 'CHALKBOARD DISCOVERY · LEVEL 5 STAMP 2/3',
      title: '50 Playbook, 46/48 Safe Wedges & Bust Traps',
      mantra: 'Aim the safe wire where BOTH singles leave a double (46 → 10/6, 48 → 16/8)! On 50 (2–3 darts): T10 D10. NEVER aim 25 on 41/45/49 — Bull busts!',
      stripLabel: 'BELOW-60 SAFE WEDGES & BUST TRAPS',
      strip: [
        { score: 41, tag: 'NO 25!', cls: 'red', hole: true },
        { score: 45, tag: 'NO 25!', cls: 'red', hole: true },
        { score: 46, tag: '10 / 6', cls: 'green' },
        { score: 48, tag: '16 / 8', cls: 'green' },
        { score: 49, tag: 'NO 25!', cls: 'red', hole: true },
        { score: 50, tag: 'T10 D10', cls: 'rule' },
        { score: 52, tag: 'Aim Hi', cls: 'bull' },
        { score: 56, tag: 'Aim Hi', cls: 'bull' },
      ],
      blanks: [
        { score: 46, prefix: '46 Safe Wedge: aim wire between S10 (D18) &', suffix: '(D20)', answer: 'S6', choices: ['S6', 'S14', 'S16', 'S8'], tip: '10 and 6 sit next to each other! S10 leaves D18 (36), S6 leaves D20 (40)!' },
        { score: 48, prefix: '48 Safe Wedge: aim wire between S16 (D16) &', suffix: '(D20)', answer: 'S8', choices: ['S8', 'S12', 'S10', 'S14'], tip: '16 and 8 are neighbours! S16 leaves D16 (32), S8 leaves D20 (40)!' },
        { score: 50, prefix: '50 (2–3 darts): safe pro start is', suffix: '→ D10 (or S10 → D20)', answer: 'T10', choices: ['T10', 'BULL', 'S14', 'T18'], tip: 'T10 leaves D10, and if you slip into S10 you STILL leave D20 (40)!' },
        { score: 49, prefix: '49 (No-25 Trap!): skip 25 (Bull busts!) — play', suffix: '→ D16', answer: 'S17', choices: ['S17', '25', 'S19', 'S11'], tip: 'Never throw 25 on 41/45/49 — hitting Bull (50) busts! S17 leaves D16 (32) cleanly!' },
      ],
    };
  }
  if (stampId === 'l5_s3_all') {
    return {
      stampId,
      kicker: 'CHALKBOARD DISCOVERY · LEVEL 5 STAMP 3/3',
      title: 'The Other Pub Doubles (All 4s +2 · D12 +6)',
      mantra: 'Every pub double has a 1-step last-digit rule: All 4s (D14=28, D4=8) = +2 · All 8s (D18=36, D8=16) = +4 · D12 (24) = +6!',
      stripLabel: 'COMPLETE LAST-DIGIT CHEAT SHEET',
      strip: [
        { score: 40, tag: 'D20: 0', cls: 'green' },
        { score: 32, tag: 'D16: −2', cls: 'rule' },
        { score: 36, tag: 'D18: +4', cls: 'bull' },
        { score: 28, tag: 'D14: +2', cls: 'green' },
        { score: 24, tag: 'D12: +6', cls: 'rule' },
        { score: 16, tag: 'D8: +4', cls: 'bull' },
      ],
      blanks: [
        { score: 34, prefix: '34 → D14 (All 4s: 4 + 2): tap', suffix: '', answer: 'S6', choices: ['S6', 'S4', 'S8', 'S10'], tip: 'All 4s = +2: 4 + 2 = 6 → S6 leaves 28 (D14)!' },
        { score: 41, prefix: '41 → D12 (D12 +6: 1 + 6 + 10): tap', suffix: '', answer: 'S17', choices: ['S17', 'S7', 'S9', 'S13'], tip: 'D12 = +6: 41 − 24 = 17 → S17 leaves 24 (D12)!' },
        { score: 31, prefix: '31 → D8 (All 8s: 1 + 4 + 10): tap', suffix: '', answer: 'S15', choices: ['S15', 'S5', 'S11', 'S7'], tip: '31 − 16 = 15 → S15 leaves D8 (16)!' },
        { score: 55, prefix: '55 → D20 (straight off 40): tap', suffix: '', answer: 'S15', choices: ['S15', 'S5', 'S19', 'S17'], tip: '55 − 40 = 15 → S15 leaves D20 (40)!' },
      ],
    };
  }
  if (stampId === 'l7_s1_r40') {
    return {
      stampId,
      kicker: 'CHALKBOARD DISCOVERY · LEVEL 7 STAMP 1/4',
      title: 'Rule of 40 (T20 Openers: Drop the 1, Add +40!)',
      mantra: 'On any 101–170 checkout opening on T20 (60), NEVER subtract 60 in your head! Drop the leading 1 and add +40 to land straight on a Golden 44 finish!',
      stripLabel: 'RULE OF 40 BRIDGES · DROP THE 1, ADD +40',
      strip: [
        { score: 121, tag: '→ 61', cls: 'rule' },
        { score: 124, tag: '→ 64', cls: 'rule' },
        { score: 131, tag: '→ 71', cls: 'green' },
        { score: 140, tag: '→ 80', cls: 'green' },
        { score: 147, tag: '→ 87', cls: 'rule' },
        { score: 160, tag: '→ 100', cls: 'green' },
        { score: 170, tag: '→ 110', cls: 'bull' },
      ],
      blanks: [
        { score: 124, prefix: '124 hit T20 → 24 + 40 =', suffix: '(60s FDI!)', answer: '64', choices: ['64', '60', '74', '54'], tip: 'Drop the 1 (24), add +40 = 64 → Rule of 25 (T14 D11)!' },
        { score: 147, prefix: '147 hit T20 → 47 + 40 =', suffix: '(80s FDI!)', answer: '87', choices: ['87', '83', '77', '97'], tip: 'Drop the 1 (47), add +40 = 87 → Rule of 35 (T17 D18)!' },
        { score: 131, prefix: '131 hit T20 → 31 + 40 =', suffix: '(70s Twin!)', answer: '71', choices: ['71', '73', '61', '81'], tip: 'Drop the 1 (31), add +40 = 71 → T13 D16!' },
        { score: 170, prefix: '170 Big Fish! Hit T20 → 70 + 40 =', suffix: '(T20 Bull!)', answer: '110', choices: ['110', '100', '107', '104'], tip: 'Drop the 1 (70), add +40 = 110 → second T20 + Bullseye!' },
      ],
    };
  }
  if (stampId === 'l7_s2_miss') {
    return {
      stampId,
      kicker: 'CHALKBOARD DISCOVERY · LEVEL 7 STAMP 2/4',
      title: 'Single-Miss (−20 Add-Back) & 90–95 Bull/25',
      mantra: 'Missed a checkout treble into S19–S15? Drop 20, then add back (S19=+1, S18=+2, S17=+3, S16=+4, S15=+5)! On 90–95: Outer 25 adds +5 to last digit; Bull keeps it!',
      stripLabel: '−20 ADD-BACK LADDER & 90–95 CENTER SHORTCUTS',
      strip: [
        { score: 19, tag: '−20 +1', cls: 'rule' },
        { score: 18, tag: '−20 +2', cls: 'rule' },
        { score: 17, tag: '−20 +3', cls: 'rule' },
        { score: 16, tag: '−20 +4', cls: 'rule' },
        { score: 15, tag: '−20 +5', cls: 'rule' },
        { score: 25, tag: '90s:+5', cls: 'green' },
        { score: 50, tag: '90s:40+d', cls: 'bull' },
      ],
      blanks: [
        { score: 19, prefix: '116 missed T19 into S19 → −20, +1 =', suffix: '', answer: '97', choices: ['97', '95', '99', '96'], tip: '116 − 20 = 96, add back +1 = 97 (T19 D20)!' },
        { score: 18, prefix: '104 missed T18 into S18 → −20, +2 =', suffix: '', answer: '86', choices: ['86', '84', '88', '82'], tip: '104 − 20 = 84, add back +2 = 86 (T18 D16)!' },
        { score: 25, prefix: '93 hit Outer 25 → drop to 60s +5 =', suffix: '(60s FDI!)', answer: '68', choices: ['68', '63', '65', '73'], tip: '90–95 hit 25: last digit +5 in the 60s → 3+5 = 8 → 68 (T18 D7)!' },
        { score: 50, prefix: '93 hit Inner Bull (50) → exact same last digit =', suffix: '', answer: '43', choices: ['43', '45', '48', '53'], tip: '90–95 hit Bull (50): leaves 40–45 with the EXACT same last digit → 43!' },
      ],
    };
  }
  if (stampId === 'l7_s3_r43') {
    return {
      stampId,
      kicker: 'CHALKBOARD DISCOVERY · LEVEL 7 STAMP 3/4',
      title: 'Rule of 43 (T19 Openers: Drop 1, +40, +3!)',
      mantra: 'Opening on T19 (57) is just 3 less than T20 — so drop the leading 1, add +40, then nudge +3 more to snap straight into your Golden 44!',
      stripLabel: 'RULE OF 43 BRIDGES · DROP THE 1, +40, +3',
      strip: [
        { score: 123, tag: '→ 66', cls: 'rule' },
        { score: 126, tag: '→ 69', cls: 'rule' },
        { score: 129, tag: '→ 72', cls: 'rule' },
        { score: 133, tag: '→ 76', cls: 'rule' },
        { score: 139, tag: '→ 82', cls: 'green' },
        { score: 149, tag: '→ 92', cls: 'green' },
      ],
      blanks: [
        { score: 126, prefix: '126 hit T19 → 26 + 40 + 3 =', suffix: '(T19 D6!)', answer: '69', choices: ['69', '66', '72', '63'], tip: '26 + 40 = 66, + 3 = 69 → Rule of 25 (T19 D6)!' },
        { score: 129, prefix: '129 hit T19 → 29 + 40 + 3 =', suffix: '(T12 D18!)', answer: '72', choices: ['72', '69', '74', '68'], tip: '29 + 40 = 69, + 3 = 72 → Rule of 30 (T12 D18)!' },
        { score: 133, prefix: '133 hit T19 → 33 + 40 + 3 =', suffix: '(T16 D14!)', answer: '76', choices: ['76', '73', '74', '78'], tip: '33 + 40 = 73, + 3 = 76 → Rule of 30 (T16 D14)!' },
        { score: 139, prefix: '139 hit T19 → 39 + 40 + 3 =', suffix: '(T14 D20!)', answer: '82', choices: ['82', '79', '84', '86'], tip: '39 + 40 = 79, + 3 = 82 → T14 D20 (or Bull D16)!' },
      ],
    };
  }
  if (stampId === 'l7_s4_two19') {
    return {
      stampId,
      kicker: 'CHALKBOARD DISCOVERY · LEVEL 7 STAMP 4/4',
      title: 'Two-T19 (−14 Trick) & Key T18 Openers',
      mantra: 'Two T19s = 114! Just subtract 14 from the last two digits to spot your double immediately! Plus know the 3 key T18 openers: 108, 122, 128.',
      stripLabel: 'TWO-T19 (114 → −14) & T18 OPENERS',
      strip: [
        { score: 142, tag: '42−14=D14', cls: 'rule' },
        { score: 146, tag: '46−14=D16', cls: 'rule' },
        { score: 150, tag: '50−14=D18', cls: 'rule' },
        { score: 154, tag: '54−14=D20', cls: 'rule' },
        { score: 108, tag: 'T18→54', cls: 'bull' },
        { score: 122, tag: 'T18→68', cls: 'bull' },
        { score: 128, tag: 'T18→74', cls: 'bull' },
      ],
      blanks: [
        { score: 146, prefix: '146 (Two T19s = 114): 46 − 14 = 32 →', suffix: '', answer: 'D16', choices: ['D16', 'D18', 'D14', 'D20'], tip: '46 − 14 = 32 → Double 16! Zero heavy subtraction!' },
        { score: 154, prefix: '154 (Two T19s = 114): 54 − 14 = 40 →', suffix: '', answer: 'D20', choices: ['D20', 'D18', 'D16', 'BULL'], tip: '54 − 14 = 40 → Tops (Double 20)!' },
        { score: 142, prefix: '142 (Two T19s = 114): 42 − 14 = 28 →', suffix: '', answer: 'D14', choices: ['D14', 'D16', 'D12', 'D18'], tip: '42 − 14 = 28 → Double 14!' },
        { score: 128, prefix: '128 opens on', suffix: '(54 → 74 = T14 D16!)', answer: 'T18', choices: ['T18', 'T20', 'T19', 'T17'], tip: '128 → T18 leaves 74 (Rule of 30: T14 D16), and S18 leaves 110 (T20 Bull)!' },
      ],
    };
  }
  if (stampId === 'l8_s1_sods') {
    return {
      stampId,
      kicker: 'CHALKBOARD DISCOVERY · LEVEL 8 STAMP 1/3',
      title: 'Darts in Hand: 1-Dart T10 Hub & <70 Safety',
      mantra: 'Down to 1 dart on 62–70? Abandon the 2-dart FDI and fire T10 (30) to leave a fat double! Always check what a single miss leaves before throwing.',
      stripLabel: '1-DART T10 HUB (62–70) & <70 SAFETY',
      strip: [
        { score: 62, tag: 'T10→D16', cls: 'rule' },
        { score: 66, tag: 'T10→D18', cls: 'rule' },
        { score: 70, tag: 'T10→D20', cls: 'rule' },
        { score: 64, tag: 'T16→D8', cls: 'green' },
        { score: 68, tag: 'T16→D10', cls: 'green' },
        { score: 88, tag: 'S20→68', cls: 'bull' },
      ],
      blanks: [
        { score: 62, prefix: '1 dart left on 62 → bin T12! Hit', suffix: 'to leave D16 (32)', answer: 'T10', choices: ['T10', 'T12', 'T16', 'T20'], tip: 'With 1 dart left on 62, T10 (30) leaves D16 (32), and S10 leaves 52 (S20→D16)!' },
        { score: 66, prefix: '1 dart left on 66 → bin T16! Hit', suffix: 'to leave D18 (36)', answer: 'T10', choices: ['T10', 'T16', 'T18', 'T14'], tip: 'T10 (30) on 66 leaves crisp D18 (36) — even S10 leaves 56!' },
        { score: 70, prefix: '1 dart left on 70 → T10 leaves', suffix: '(and S10 leaves 60!)', answer: 'D20', choices: ['D20', 'D16', 'D18', 'D5'], tip: 'T10 (30) leaves Tops (40), whereas T20 would leave tiny D5 (10)!' },
        { score: 64, prefix: '1 dart left on 64 → bin T14 (D11)! Go', suffix: '→ D8 (16)', answer: 'T16', choices: ['T16', 'T14', 'T20', 'T12'], tip: 'T16 (48) leaves D8 (16), and S16 leaves 48 (S16→D16)!' },
      ],
    };
  }
  if (stampId === 'l8_s2_audit') {
    return {
      stampId,
      kicker: 'CHALKBOARD DISCOVERY · LEVEL 8 STAMP 2/3',
      title: '5-Treble Splash Audits (Check Both Wire Neighbours!)',
      mantra: 'On 101–109 with 3 darts, check BOTH neighbouring singles! One stray wire into a 2-dart bogey (99/102/103/105/106/108/109) kills your shot at a double!',
      stripLabel: '101–109 SPLASH-SAFE OPENERS',
      strip: [
        { score: 101, tag: 'T20/T19', cls: 'green' },
        { score: 103, tag: 'T19', cls: 'rule' },
        { score: 104, tag: 'T19/T16', cls: 'red', hole: true },
        { score: 106, tag: 'T20', cls: 'rule' },
        { score: 107, tag: 'T19', cls: 'rule' },
        { score: 108, tag: 'T18/T16', cls: 'green' },
        { score: 109, tag: 'T20*', cls: 'rule' },
      ],
      blanks: [
        { score: 104, prefix: '104 (3 darts): T18 risks stray S1→103 (dead!). Switch to', suffix: '(zero traps!)', answer: 'T19', choices: ['T19', 'T18', 'T20', 'T17'], tip: 'T19 on 104: S19→85, stray S3→101 (2d out!), stray S7→97 (2d out!) — zero traps!' },
        { score: 106, prefix: '106 (3 darts): stay on', suffix: '(bias 20/5 wire: S20→86, S5→101!)', answer: 'T20', choices: ['T20', 'T18', 'T19', 'T17'], tip: 'Lean slightly left onto the 20/5 wire: S20→86 and S5→101 are BOTH 2-dart finishes!' },
        { score: 103, prefix: '103 (3 darts): open on', suffix: '(S19→84, S3→100, S7→96!)', answer: 'T19', choices: ['T19', 'T20', 'T18', 'T17'], tip: 'T20 on 103 risks S1→102 (dead!). T19 has zero neighbour traps!' },
        { score: 109, prefix: '109 (3 darts): open on', suffix: '(bias 20/5 wire: S5→104, dodge S1→108!)', answer: 'T20', choices: ['T20', 'T19', 'T18', 'T17'], tip: 'Every treble on 109 has a danger — T20 biased left onto the 20/5 wire wins (S20→89, S5→104; dodge S1→108)!' },
      ],
    };
  }
  // l8_s3_bogey
  return {
    stampId: 'l8_s3_bogey',
    kicker: 'CHALKBOARD DISCOVERY · LEVEL 8 STAMP 3/3',
    title: 'The 7 Bogeys (147 Snooker Trick) & Teen Covers',
    mantra: 'In the 160s, ONLY 160, 161, 164, 167, 170 finish (think 147 snooker break: 1·4·7!). The other six + 159 are impossible bogeys — cover 179–189 with S(10+d)!',
    stripLabel: '159–170 STRIP · GREEN = FINISH · RED = THE 7 IMPOSSIBLE BOGEYS!',
    strip: [
      { score: 159, tag: 'BOGEY', cls: 'red', hole: true },
      { score: 160, tag: 'FINISH ✓', cls: 'green' },
      { score: 161, tag: '1·4·7 ✓', cls: 'green' },
      { score: 162, tag: 'BOGEY', cls: 'red', hole: true },
      { score: 163, tag: 'BOGEY', cls: 'red', hole: true },
      { score: 164, tag: '1·4·7 ✓', cls: 'green' },
      { score: 165, tag: 'BOGEY', cls: 'red', hole: true },
      { score: 166, tag: 'BOGEY', cls: 'red', hole: true },
      { score: 167, tag: '1·4·7 ✓', cls: 'green' },
      { score: 168, tag: 'BOGEY', cls: 'red', hole: true },
      { score: 169, tag: 'BOGEY', cls: 'red', hole: true },
      { score: 170, tag: 'BIG FISH', cls: 'bull' },
    ],
    blanks: [
      { score: 189, prefix: '189 (1 dart left): Teen Cover', suffix: '→ leaves 170 (Big Fish!)', answer: 'S19', choices: ['S19', 'S20', 'S18', '25'], tip: '189 − 19 = 170! Whereas S20 would leave dead bogey 169!' },
      { score: 188, prefix: '188 (1 dart left): NEVER 25 (leaves 163!) — play', suffix: '→ 170', answer: 'S18', choices: ['S18', '25', 'S20', 'S19'], tip: '25 on 188 (or 228/268/308) leaves dead bogey 163! Teen Cover S18 leaves 170!' },
      { score: 179, prefix: '179 (1 dart left): Teen Cover', suffix: '→ leaves 160 (T20 T20 D20!)', answer: 'S19', choices: ['S19', 'S17', 'S16', 'S20'], tip: '179 − 19 = 160! Leaving 162/163/159 would waste your next visit!' },
      { score: 167, prefix: '147 Snooker Trick: in the 160s, 161, 164 and', suffix: 'are the 1·4·7 finishes!', answer: '167', choices: ['167', '165', '169', '163'], tip: 'Remember 1·4·7 (161, 164, 167) plus 160 & 170 — every other 160s score + 159 is a dead bogey!' },
    ],
  };
}

export function buildExtendedCoasterFlashDeck(stampId, rng = Math.random) {
  if (G44_STAMP_BY_ID[stampId]) return buildCoasterFlashDeck(stampId, rng);
  const shuffle = (arr) => {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  };
  if (stampId === 'l5_s2_wedges') {
    const buckets = [
      { id: 'wedge', icon: '🍕', label: 'Safe Wedge / 50', sub: 'Wire hits two doubles' },
      { id: 'high', icon: '⬆️', label: 'Aim High (S20/S18)', sub: 'Treble busts!' },
      { id: 'no25', icon: '🚫', label: 'No-25 Bust Trap', sub: 'Bull (50) busts!' },
    ];
    const items = shuffle([
      { score: 46, bucket: 'wedge', route: '10 / 6 Wire', explain: '46 is the 10/6 Safe Wedge (S10→D18, S6→D20)!' },
      { score: 48, bucket: 'wedge', route: '16 / 8 Wire', explain: '48 is the 16/8 Safe Wedge (S16→D16, S8→D20)!' },
      { score: 50, bucket: 'wedge', route: 'T10 → D10', explain: '50 Playbook (2–3 darts): T10→D10, and S10 still leaves D20!' },
      { score: 52, bucket: 'high', route: 'Aim High S20', explain: 'On 52, hitting T20 (60) BUSTS — aim high in fat S20 for D16!' },
      { score: 56, bucket: 'high', route: 'Aim High S20', explain: 'On 56, hitting T20 (60) BUSTS — aim high in fat S20 for D18!' },
      { score: 49, bucket: 'no25', route: 'S17 → D16', explain: 'NEVER aim 25 on 41/45/49 — hitting Bull (50) busts! Go S17→D16!' },
      { score: 45, bucket: 'no25', route: 'S13 → D16', explain: 'NEVER aim 25 on 45 — hitting Bull (50) busts! Go S13→D16 or S5→D20!' },
    ]).slice(0, 6);
    return {
      stampId,
      kicker: 'PUB COASTER FLASH · BELOW-60 SAFETY BLITZ',
      title: 'Spot the Below-60 Play!',
      prompt: 'Safe wedge, Aim-High bust risk, or No-25 trap? Slam the right coaster fast!',
      buckets,
      cards: items,
    };
  }
  if (stampId === 'l7_s4_two19') {
    const buckets = [
      { id: 't20', icon: '🌉', label: 'T20 (+40)', sub: 'Rule of 40 opener' },
      { id: 't19', icon: '⚡', label: 'T19 (+43 / 2×19)', sub: 'Rule of 43 / −14' },
      { id: 't18', icon: '🎯', label: 'T18 Opener', sub: 'Leaves clean 2d out' },
    ];
    const items = shuffle([
      { score: 124, bucket: 't20', route: 'T20 → 64', explain: '124 opens T20 (+40 → 64 = T14 D11)!' },
      { score: 145, bucket: 't20', route: 'T20 → 85', explain: '145 opens T20 (+40 → 85 = T15 D20)!' },
      { score: 126, bucket: 't19', route: 'T19 → 69', explain: '126 opens T19 (+43 → 69 = T19 D6; T20 risks S20→106)!' },
      { score: 129, bucket: 't19', route: 'T19 → 72', explain: '129 opens T19 (+43 → 72 = T12 D18; S19 leaves 110)!' },
      { score: 122, bucket: 't18', route: 'T18 → 68', explain: '122 opens T18 → 68 (T18 D7), S18 leaves 104 (T18 Bull)!' },
      { score: 128, bucket: 't18', route: 'T18 → 74', explain: '128 opens T18 → 74 (T14 D16), S18 leaves 110 (T20 Bull)!' },
    ]);
    return {
      stampId,
      kicker: 'PUB COASTER FLASH · 101–170 OPENER BLITZ',
      title: 'Which Opening Treble Starts This Finish?',
      prompt: 'T20 (+40), T19 (+43 / Two-T19), or T18? Slam the right coaster!',
      buckets,
      cards: items,
    };
  }
  // l8_s3_bogey: Finish vs. Dead Bogey Blitz (159..170)!
  const buckets = [
    { id: 'finish', icon: '🟢', label: 'REAL FINISH ✓', sub: 'Checkoutable in 3 darts' },
    { id: 'bogey', icon: '🔴', label: 'DEAD BOGEY ✗', sub: 'Impossible in 3 darts!' },
  ];
  const finPick = shuffle([160, 161, 164, 167, 170]).slice(0, 3);
  const bogPick = shuffle([159, 162, 163, 165, 166, 168, 169]).slice(0, 3);
  const cards = shuffle([...finPick, ...bogPick]).map(sc => {
    const isBog = BOGEY_NUMBERS.has(sc);
    const routes = { 160: 'T20 T20 D20', 161: 'T20 T17 BULL', 164: 'T20 T18 BULL', 167: 'T20 T19 BULL', 170: 'T20 T20 BULL' };
    return {
      score: sc,
      bucket: isBog ? 'bogey' : 'finish',
      route: isBog ? 'IMPOSSIBLE (BOGEY!)' : routes[sc],
      explain: isBog
        ? `${sc} is one of the 7 DEAD BOGEYS — impossible to check out in 3 darts!`
        : `${sc} IS a real 3-dart finish (${routes[sc]}) — remember 160, 1·4·7 (161/164/167), and 170!`,
    };
  });
  return {
    stampId: 'l8_s3_bogey',
    kicker: 'PUB COASTER FLASH · 159–170 BOGEY BLITZ',
    title: 'Real Finish or Dead Bogey?',
    prompt: 'Chalker & oche reflex test — is this 159–170 score a real 3-dart finish or one of the 7 impossible bogeys?',
    buckets,
    cards,
  };
}

export function getGolden44FamilyId(score) {
  const fam = GOLDEN_44_FAMILIES.find(f => f.scores.includes(score));
  return fam ? fam.id : 'green';
}

export function createGolden44ExamState({ mode = 'full44', familyId = null, weakScores = [], rng = Math.random } = {}) {
  let pool = GOLDEN_44.map(x => x.score);
  let label = 'Full Golden 44 Exam';
  if (mode === 'family' && familyId) {
    const fam = GOLDEN_44_FAMILIES.find(f => f.id === familyId);
    if (fam) {
      pool = fam.scores.slice();
      label = fam.title;
    }
  } else if (mode === 'weak') {
    const cleanWeak = (weakScores || []).filter(s => Boolean(G44_BY_SCORE[s]));
    pool = cleanWeak.length ? Array.from(new Set(cleanWeak)) : [73, 81, 83, 86, 93, 71, 77, 74, 76, 68, 89, 95];
    label = cleanWeak.length ? `Unmastered & Missed (${pool.length})` : 'Classic Stumpers Sprint';
  }
  const queue = pool.slice();
  for (let i = queue.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [queue[i], queue[j]] = [queue[j], queue[i]];
  }
  if (mode === 'quick15') {
    queue.length = Math.min(15, queue.length);
    label = 'Golden 44 · Quick 15';
  }
  return {
    active: true,
    mode,
    familyId: familyId || null,
    label,
    queue,
    total: queue.length,
    index: 0,
    results: [],
    startedAt: Date.now(),
  };
}

export function gradeGolden44Exam(results = []) {
  const list = Array.isArray(results) ? results : [];
  const total = list.length;
  const okCount = list.filter(r => r.ok).length;
  const altCount = list.filter(r => r.ok && r.alt).length;
  const proCount = okCount - altCount;
  const missed = list.filter(r => !r.ok).map(r => r.score);
  const pct = total ? Math.round((okCount / total) * 100) : 0;
  const proPct = total ? Math.round((proCount / total) * 100) : 0;
  const okTimes = list.filter(r => r.ok && Number.isFinite(r.ms)).map(r => r.ms);
  const avgMs = okTimes.length ? Math.round(okTimes.reduce((s, v) => s + v, 0) / okTimes.length) : 0;
  const byFamily = GOLDEN_44_FAMILIES.map(f => {
    const rows = list.filter(r => (r.familyId || getGolden44FamilyId(r.score)) === f.id);
    const hit = rows.filter(r => r.ok).length;
    const alt = rows.filter(r => r.ok && r.alt).length;
    const miss = rows.filter(r => !r.ok).map(r => r.score);
    return { id: f.id, badge: f.badge, title: f.title, color: f.color, total: rows.length, hit, pro: hit - alt, alt, miss };
  }).filter(f => f.total > 0);
  const grade = pct >= 95 && proPct >= 85 ? 'S'
    : pct >= 85 ? 'A'
    : pct >= 70 ? 'B'
    : 'C';
  return {
    grade,
    total,
    okCount,
    proCount,
    altCount,
    missCount: missed.length,
    missed,
    pct,
    proPct,
    avgMs,
    byFamily,
    perfect44: total === 44 && okCount === 44,
  };
}

// Creator's @yourdarts Visual Board "Links" — surfaced by Kev on cues & misses!
export const GOLDEN_44_VISUAL_LINKS = {
  61: 'Adjacent beds: 11 sits right next to 14 (T11 D14)',
  62: 'Consecutive step UP: 12 → 13 (T12 D13)',
  63: 'Consecutive step DOWN: 13 → 12 (T13 D12)',
  64: 'Adjacent beds: 14 sits right next to 11 (T14 D11)',
  65: 'Adjacent beds: 15 sits right next to 10 (T15 D10)',
  66: 'Flip 6 upside down → 9! (T16 D9)',
  67: 'Consecutive step UP: 17 → 8 (7 up to 8 · T17 D8)',
  68: 'Opposite ends of the SAME wheel spoke: T18 ↔ D7!',
  69: 'Quarter Past on the clock = 6! (T19 D6, or flip 9 → 6)',
  70: 'Zero-ending adjacent pair: 20 sits right next to 5 (T20 D5)',
  72: '11 o\'clock / 1 o\'clock mirror across the top: T12 ↔ D18 (10−2=8 → D18)',
  74: 'Even step UP (14 → 16): T14 D16 — safer than T18! (10−4=6 → D16)',
  75: '"All the 15s"! T15 + D15 (15 + 15 = 30)',
  76: 'Even step DOWN (16 → 14): T16 D14 (10−6=4 → D14)',
  78: '1 o\'clock / 11 o\'clock mirror across the top: T18 ↔ D12 (10−8=2 → D12)',
  79: 'Quarter To on the clock = 11! (T19 D11 · 10−9=1 → D11)',
  85: 'Big 15s into Tops: T15 (45) + D20 (40)',
  87: 'Consecutive step UP: 17 → 18 (T17 D18)',
  89: 'One slice (7) separates 19 and 16 on the board (T19 D16 · flip 9→6)',
  90: 'Zero-ending Rule of 35: T20 (60) + D15 (30)',
  93: 'Red Outlaw step DOWN: 19 → 18 (T19 D18)',
  95: 'Bull Staircase 95: T15 (45) + Bull (50) — single S15 leaves 80!',
  98: 'Step DOWN at the top: 20 → 19 (T20 D19)',
};

export const FDI_SCORES = [61, 62, 63, 64, 65, 66, 67, 68, 69, 70, 72, 74, 75, 76, 78, 79, 85, 87, 89, 90];

// Level 0 (Pure Beginner · Skippable): Meet the Board — Ring Anatomy, Clock Geography & Odd->Even Double-Out Basics!
export const BOARD_BASICS_ITEMS = [
  // Act 1: Ring Anatomy (0 mental maths — just reading the rings!)
  { id: 'BB_D20',  act: 1, mode: 'exact',  prompt: 'Click Double 20 (Tops)', target: 'D20', accept: ['D20'], cue: 'Double = thin OUTER ring! Double 20 sits right at 12 o\'clock (worth 2 × 20 = 40).' },
  { id: 'BB_T20',  act: 1, mode: 'exact',  prompt: 'Click Treble 20 (Lipstick)', target: 'T20', accept: ['T20'], cue: 'Treble = thin INNER ring! Treble 20 is the highest scoring bed on the board (60).' },
  { id: 'BB_BULL', act: 1, mode: 'exact',  prompt: 'Click the Inner Red Bullseye (50)', target: 'BULL', accept: ['BULL'], cue: 'Inner Red Bull = 50 points — counts as a Double so it can win any leg!' },
  { id: 'BB_25',   act: 1, mode: 'exact',  prompt: 'Click the Green Outer Bull (25)', target: '25', accept: ['25'], cue: 'Green Outer Bull = 25 points (Single — does NOT finish a Double-Out leg!).' },
  { id: 'BB_D16',  act: 1, mode: 'exact',  prompt: 'Click Double 16 (outer ring at 8 o\'clock)', target: 'D16', accept: ['D16'], cue: 'Double 16 (32) sits on the outer thin ring at 8 o\'clock — the pros\' favourite!' },
  { id: 'BB_T19',  act: 1, mode: 'exact',  prompt: 'Click Treble 19 (inner ring at 7 o\'clock)', target: 'T19', accept: ['T19'], cue: 'Treble 19 (57) is the thin inner ring down at 7 o\'clock — main cover bed for T20!' },
  { id: 'BB_S20',  act: 1, mode: 'exact',  prompt: 'Click Single 20 (fat black slice at 12 o\'clock)', target: 'S20', accept: ['S20'], cue: 'Fat black/cream wedges are Singles (1×). Great for safe setups without busting!' },
  { id: 'BB_D18',  act: 1, mode: 'exact',  prompt: 'Click Double 18 (outer ring at 1 o\'clock)', target: 'D18', accept: ['D18'], cue: 'Double 18 (36) sits on the outer thin ring at 1 o\'clock!' },

  // Act 2: Clock Geography & Wire Neighbors (why Kev's visual links & splash traps work!)
  { id: 'BB_GEO_16',  act: 2, mode: 'sector', prompt: 'Find the 16 slice (8 o\'clock — click anywhere in 16)', target: 'S16', acceptSectors: [16], cue: '16 sits at 8 o\'clock, flanked by 7 and 8!' },
  { id: 'BB_GEO_11',  act: 2, mode: 'sector', prompt: 'Find 11 ("Quarter To" · 9 o\'clock)', target: 'S11', acceptSectors: [11], cue: '11 sits dead-left at 9 o\'clock ("Quarter To") — right next to 14!' },
  { id: 'BB_GEO_6',   act: 2, mode: 'sector', prompt: 'Find 6 ("Quarter Past" · 3 o\'clock)', target: 'S6', acceptSectors: [6], cue: '6 sits dead-right at 3 o\'clock ("Quarter Past") — key for 69 = T19 D6!' },
  { id: 'BB_GEO_N20', act: 2, mode: 'sector', prompt: 'Click a wire neighbor next to 20 (5 or 1)', target: 'S5', acceptSectors: [5, 1], cue: '5 (left) and 1 (right) guard 20 — that\'s why stray darts make a 26 Breakfast!' },
  { id: 'BB_GEO_N19', act: 2, mode: 'sector', prompt: 'Click a wire neighbor next to 19 (7 or 3)', target: 'S7', acceptSectors: [7, 3], cue: '7 (left) and 3 (right) flank 19 at the bottom of the board!' },
  { id: 'BB_GEO_18',  act: 2, mode: 'sector', prompt: 'Find 18 (1 o\'clock — guarded by 1 & 4)', target: 'S18', acceptSectors: [18], cue: '18 sits at 1 o\'clock between 1 and 4 — opposite 7 on the wheel spoke!' },

  // Act 3: Double-Out & Odd -> Even Basics (bridges pure beginners into Level 1 Doubles!)
  { id: 'BB_OE_15',  act: 3, mode: 'odd_even', score: 15, prompt: '15 left! Odd scores can\'t finish in 1 dart — click an odd single (e.g. S7 → D4)!', target: 'S7', cue: 'Hit any odd single smaller than 15 (like S7 → leaves 8 = D4, or S3 → D6) to turn it EVEN!' },
  { id: 'BB_OE_19',  act: 3, mode: 'odd_even', score: 19, prompt: '19 left! Hit an odd single (e.g. S3 → D8) to leave an even Double!', target: 'S3', cue: 'S3 leaves 16 (D8)! Any odd single (S3, S7, S11, S15) leaves a clean even double.' },
  { id: 'BB_OE_25',  act: 3, mode: 'odd_even', score: 25, prompt: '25 left! Turn it even for a Double (e.g. S9 → D8 or S5 → D10)!', target: 'S9', cue: 'S9 leaves 16 (D8) and S5 leaves 20 (D10) — never bust by going over 25!' },
  { id: 'BB_OE_D1',  act: 3, mode: 'exact', score: 2, prompt: 'Leaving 1 is a BUST! Click the smallest Double on the board (D1 = 2)!', target: 'D1', accept: ['D1'], cue: 'Double 1 (2) is "The Madhouse" — the smallest possible finish, which is why leaving 1 busts!' },
  { id: 'BB_OE_D16', act: 3, mode: 'exact', score: 32, prompt: '32 left! Click the Double that wins the leg in 1 dart (D16)!', target: 'D16', accept: ['D16'], cue: '32 ÷ 2 = 16 → click Double 16 on the outer thin ring to check out!' },
];

// Level 7 Act 1 (@yourdarts Stage 3): Dedicated Miss-Rule (-20, +add-back) & 90-95 Bull/25 Shortcut Drills!
export const MISS_RULE_ITEMS = [
  { id: 'MR_116_S19', score: 116, aimed: 'T19', landed: 'S19', answer: 97, kind: 'minus20', cue: 'Drop 20, add 1: 116 − 20 = 96, + 1 = 97 (T19 D20)!' },
  { id: 'MR_104_S18', score: 104, aimed: 'T18', landed: 'S18', answer: 86, kind: 'minus20', cue: 'Drop 20, add 2: 104 − 20 = 84, + 2 = 86 (T18 D16)!' },
  { id: 'MR_91_S17',  score: 91,  aimed: 'T17', landed: 'S17', answer: 74, kind: 'minus20', cue: 'Drop 20, add 3: 91 − 20 = 71, + 3 = 74 (T14 D16)!' },
  { id: 'MR_84_S16',  score: 84,  aimed: 'T16', landed: 'S16', answer: 68, kind: 'minus20', cue: 'Drop 20, add 4: 84 − 20 = 64, + 4 = 68 (T18 D7)!' },
  { id: 'MR_77_S15',  score: 77,  aimed: 'T15', landed: 'S15', answer: 62, kind: 'minus20', cue: 'Drop 20, add 5: 77 − 20 = 57, + 5 = 62 (T12 D13)!' },
  { id: 'MR_126_S19', score: 126, aimed: 'T19', landed: 'S19', answer: 107, kind: 'minus20', cue: 'Drop 20, add 1: 126 − 20 = 106, + 1 = 107 (T19 Bull)!' },
  { id: 'MR_86_S18',  score: 86,  aimed: 'T18', landed: 'S18', answer: 68, kind: 'minus20', cue: 'Drop 20, add 2: 86 − 20 = 66, + 2 = 68 (60s FDI)!' },
  { id: 'MR_83_S17',  score: 83,  aimed: 'T17', landed: 'S17', answer: 66, kind: 'minus20', cue: 'Drop 20, add 3: 83 − 20 = 63, + 3 = 66 (T16 D9)!' },
  { id: 'MR_93_25',   score: 93,  aimed: 'BULL', landed: '25', answer: 68, kind: 'bull90', cue: '90–95 Outer Bull (25): add +5 to last digit → 68 (60s FDI)!' },
  { id: 'MR_94_25',   score: 94,  aimed: 'BULL', landed: '25', answer: 69, kind: 'bull90', cue: '90–95 Outer Bull (25): add +5 to last digit → 69 (T19 D6)!' },
  { id: 'MR_91_25',   score: 91,  aimed: 'BULL', landed: '25', answer: 66, kind: 'bull90', cue: '90–95 Outer Bull (25): add +5 to last digit → 66 (T16 D9)!' },
  { id: 'MR_93_BULL', score: 93,  aimed: 'BULL', landed: 'BULL', answer: 43, kind: 'bull90', cue: '90–95 Inner Bull (50): leaves 40–45 with the EXACT same last digit → 43!' },
];

export function getFdiRule(score) {
  if (score >= 61 && score <= 69) {
    const t = 10 + (score % 10), d = 25 - t;
    return { decade: '60s', sum: 25, cls: 'r25', treble: 'T' + t, dbl: 'D' + d, tNum: t, dNum: d, miss: 50 };
  }
  if (score === 70) {
    return { decade: '60s', sum: 25, cls: 'r25', treble: 'T20', dbl: 'D5', tNum: 20, dNum: 5, miss: 50 };
  }
  if ([72, 74, 75, 76, 78, 79].includes(score)) {
    const unit = score % 10, t = 10 + unit, d = 30 - t;
    return { decade: '70s', sum: 30, cls: 'r30', treble: 'T' + t, dbl: 'D' + d, tNum: t, dNum: d, comp10: 10 - unit, miss: 60 };
  }
  if ([85, 87, 89].includes(score)) {
    const t = 10 + (score % 10), d = 35 - t;
    return { decade: '80s', sum: 35, cls: 'r35', treble: 'T' + t, dbl: 'D' + d, tNum: t, dNum: d, miss: 70 };
  }
  if (score === 90) {
    return { decade: '80s', sum: 35, cls: 'r35', treble: 'T20', dbl: 'D15', tNum: 20, dNum: 15, miss: 70 };
  }
  return null;
}

// Stage 0A: Halving Chains
export const HALVING_CHAINS = [
  { id: 'H_D20_D10', start: 'D20', next: 'D10', cue: 'Miss D20 inside (S20) -> 20 left = D10' },
  { id: 'H_D10_D5',  start: 'D10', next: 'D5',  cue: 'Miss D10 inside (S10) -> 10 left = D5' },
  { id: 'H_D16_D8',  start: 'D16', next: 'D8',  cue: 'Miss D16 inside (S16) -> 16 left = D8' },
  { id: 'H_D8_D4',   start: 'D8',  next: 'D4',  cue: 'Miss D8 inside (S8) -> 8 left = D4' },
  { id: 'H_D4_D2',   start: 'D4',  next: 'D2',  cue: 'Miss D4 inside (S4) -> 4 left = D2' },
  { id: 'H_D2_D1',   start: 'D2',  next: 'D1',  cue: 'Miss D2 inside (S2) -> 2 left = D1 (Mad House)' },
  { id: 'H_D18_D9',  start: 'D18', next: 'D9',  cue: 'Miss D18 inside (S18) -> 18 left = D9' },
  { id: 'H_D12_D6',  start: 'D12', next: 'D6',  cue: 'Miss D12 inside (S12) -> 12 left = D6 (then awkward D3)' },
];

// Stage 1: Below-60 Double Smiths
export const BELOW_60_ITEMS = [
  { id: 'B60_38_D16', score: 38, targetD: 'D16', setup: ['S6'], tier: 'core', cue: 'D16 (-2): 8 - 2 = 6 (lower half) -> S6 D16' },
  { id: 'B60_41_D16', score: 41, targetD: 'D16', setup: ['S9'], tier: 'core', no25Trap: true, cue: 'D16 (-2): 1 - 2 wraps to 9 (lower half 33-41) -> S9 D16 (NEVER aim 25: Bull busts!)' },
  { id: 'B60_45_D16', score: 45, targetD: 'D16', setup: ['S13'], tier: 'core', no25Trap: true, cue: 'D16 (-2): 5 - 2 = 3 (upper half 42-51) -> S13 D16 (NEVER aim 25: Bull busts!)' },
  { id: 'B60_49_D16', score: 49, targetD: 'D16', setup: ['S17'], tier: 'core', no25Trap: true, cue: 'D16 (-2): 9 - 2 = 7 (upper half 42-51) -> S17 D16 (NEVER aim 25: Bull busts!)' },
  { id: 'B60_51_D16', score: 51, targetD: 'D16', setup: ['S19'], tier: 'core', cue: 'D16 (-2): 1 - 2 wraps to 9 (upper half) -> S19 D16' },
  { id: 'B60_52_D16', score: 52, targetD: 'D16', setup: ['S20'], tier: 'core', aimHigh: true, cue: 'D16 ceiling (52): Aim high S20 -> D16 (no single for 53+!)' },
  { id: 'B60_39_D18', score: 39, targetD: 'D18', setup: ['S3'], tier: 'core', cue: 'D18 (+4): 9 + 4 -> 3 (lower half 37-45) -> S3 D18' },
  { id: 'B60_42_D18', score: 42, targetD: 'D18', setup: ['S6'], tier: 'core', cue: 'D18 (+4): 2 + 4 = 6 (lower half! S6, NOT S16) -> S6 D18' },
  { id: 'B60_48_D18', score: 48, targetD: 'D18', setup: ['S12'], tier: 'core', cue: 'D18 (+4): 8 + 4 -> 2 (upper half 46-55) -> S12 D18' },
  { id: 'B60_54_D18', score: 54, targetD: 'D18', setup: ['S18'], tier: 'core', cue: 'D18 (+4): 4 + 4 = 8 (upper half: 3x18=54) -> S18 D18' },
  { id: 'B60_56_D18', score: 56, targetD: 'D18', setup: ['S20'], tier: 'core', aimHigh: true, cue: 'D18 ceiling (56): Aim high S20 -> D18' },
  { id: 'B60_25_D8',  score: 25, targetD: 'D8',  setup: ['S9'], tier: 'core', cue: 'All the 8s = +4! 5 + 4 = 9 (lower half 17-25) -> S9 D8' },
  { id: 'B60_31_D8',  score: 31, targetD: 'D8',  setup: ['S15'], tier: 'core', cue: 'All the 8s = +4! 1 + 4 = 5 (upper half 26-35) -> S15 D8' },
  { id: 'B60_35_D8',  score: 35, targetD: 'D8',  setup: ['S19'], tier: 'core', cue: 'All the 8s = +4! 5 + 4 = 9 (upper half) -> S19 D8' },
  { id: 'B60_57_D20', score: 57, targetD: 'D20', setup: ['S17'], tier: 'core', cue: 'Read off 40 -> S17 D20 (never throw 25: Bull leaves 7)' },
  { id: 'B60_53_D20', score: 53, targetD: 'D20', setup: ['S13'], tier: 'core', cue: 'Read off 40 -> S13 D20 (exceeds D16 cap 52!)' },
  { id: 'B60_31_D10', score: 31, targetD: 'D10', setup: ['S11'], tier: 'core', cue: 'Read off 20 -> S11 D10' },
  { id: 'B60_50_2D',  score: 50, targetD: 'ANY', setup: ['T10','S18','S14','S10'], darts: 2, aimHigh: true, tier: 'core',
    cue: '50 Playbook (2-3 darts): T10 D10 (miss S10->40!), S10 D20, S18 D16 (aim high!), or S14 D18' },
  { id: 'B60_46_WDG', score: 46, targetD: 'ANY', setup: ['S10','S6'], wedge: ['S10','S6'], tier: 'core',
    cue: '46 "10/6 Slice of Pizza": S10->D18, S6->D20, T10->D8, T6->D14!' },
  { id: 'B60_48_WDG', score: 48, targetD: 'ANY', setup: ['S8','S16'], wedge: ['S8','S16'], tier: 'core',
    cue: '48 "16/8 Real Estate": S8->D20, S16->D16, T8->D12 (only T16 busts!)' },
  { id: 'B60_37_D14', score: 37, targetD: 'D14', setup: ['S9'], tier: 'exp', cue: 'All the 4s = +2! 7 + 2 = 9 (lower half 29-37) -> S9 D14' },
  { id: 'B60_44_D14', score: 44, targetD: 'D14', setup: ['S16'], tier: 'exp', cue: 'All the 4s = +2! 4 + 2 = 6 (upper half 38-47) -> S16 D14' },
  { id: 'B60_17_D4',  score: 17, targetD: 'D4',  setup: ['S9'], tier: 'exp', cue: 'All the 4s = +2! 7 + 2 = 9 (lower half 9-17) -> S9 D4' },
  { id: 'B60_27_D4',  score: 27, targetD: 'D4',  setup: ['S19'], tier: 'exp', cue: 'All the 4s = +2! 7 + 2 = 9 (upper half 18-27) -> S19 D4' },
  { id: 'B60_31_D12', score: 31, targetD: 'D12', setup: ['S7'], tier: 'exp', cue: 'D12 (+6): 1 + 6 = 7 (lower half 25-33) -> S7 D12' },
  { id: 'B60_41_D12', score: 41, targetD: 'D12', setup: ['S17'], tier: 'exp', cue: 'D12 (+6): 1 + 6 = 7 (upper half 34-43) -> S17 D12' },
];

// Stage 3: Sod's Law — Live Miss Rule, 1-Dart Abandonment & Safety Plays
export const SODS_LAW_ITEMS = [
  { id: 'SL_62_1D', score: 62, darts: 1, valid: ['T10'], trap: { T12: { drift: 'S12', why: '1 dart left! Abandon the FDI — T10 leaves D16 instead of awkward D13!' } },
    cue: '1 dart on 62: Abandon T12 FDI -> T10 Hub leaves D16 (32)!' },
  { id: 'SL_66_1D', score: 66, darts: 1, valid: ['T10'], trap: { T16: { drift: 'S16', why: '1 dart left! T10 leaves D18 (36) instead of odd D9!' } },
    cue: '1 dart on 66: Abandon T16 FDI -> T10 Hub leaves D18 (36)!' },
  { id: 'SL_70_1D', score: 70, darts: 1, valid: ['T10','T18'], trap: { T20: { drift: 'S20', why: '1 dart left! T20 leaves ugly D5 — throw T10 for D20 (or T18 for D8)!' } },
    cue: '1 dart on 70: Abandon T20 -> T10 Hub leaves D20 (40)!' },
  { id: 'SL_64_1D', score: 64, darts: 1, valid: ['T16','T8'], trap: { T14: { drift: 'S14', why: '1 dart left! T14 leaves odd D11 — use T16 (D8) or T8 (D20)!' } },
    cue: '1 dart on 64: Abandon T14 -> T16 leaves D8 (or T8 leaves D20)!' },
  { id: 'SL_68_1D', score: 68, darts: 1, valid: ['T16','T20'], trap: { T18: { drift: 'S18', why: '1 dart left! T18 leaves odd D7 — use T16 (D10) or T20 (D4)!' } },
    cue: '1 dart on 68: Abandon T18 -> T16 leaves D10 (or T20 leaves D4)!' },
  { id: 'SL_88_1D', score: 88, darts: 1, valid: ['T20'], trap: { T16: { drift: 'S16', why: 'Single S16 leaves 72 (above 70 — no 2-dart single+Bull finish!). S20 leaves 68 (<70)!' } },
    cue: '1 dart on 88 (<70 rule): T20 (S20->68 < 70, T20->D14) beats T16 (S16->72)!' },
  { id: 'SL_129_1D', score: 129, darts: 1, valid: ['T20'], trap: { T19: { drift: 'S19', why: 'With 1 dart left, T19 leaves 72 (above 70), whereas T20 drops below 70 (69) for a cleaner next visit!' } },
    cue: '1 dart on 129 (<70 rule): Switch to T20 -> 69 (<70) beats T19 -> 72!' },
  { id: 'SL_74_SAFE', score: 74, darts: 2, valid: ['T14'], forceMiss: true, trap: { T18: { drift: 'S1', why: 'Stray S1 next to 18 leaves 73 (above 70!). T14 drops below 70 safely!' } },
    cue: 'Safer 74: T14 D16 avoids S1->73 trap (miss S14 -> 60)!' },
  { id: 'SL_76_DD', score: 76, darts: 2, valid: ['D18','T16'], bottomWire: true, forceMiss: true,
    cue: '76 Double-Double: Aim bottom wire of D18 for D20 (inside miss S18->58, stay on 18s!) or T16 D14' },
  { id: 'SL_64_DD', score: 64, darts: 2, valid: ['D16','T16','T14'], bottomWire: true,
    cue: '64 (2 darts): Bottom-wire D16→D16 (miss S16→48 wedge!), T16→D8, or Rule-25 T14→D11!' },
  { id: 'SL_86_MISS', score: 86, darts: 2, valid: ['T18'], forceMiss: true,
    cue: 'Sod\'s Law on 86: Open T18 — if S18 hits (-20+2 = 68), switch for 1-dart setup!' },
  { id: 'SL_91_MISS', score: 91, darts: 2, valid: ['T17'], forceMiss: true,
    cue: 'Sod\'s Law on 91: Open T17 — if S17 hits (-20+3 = 74), set up D16 via T14!' },
  { id: 'SL_83_MISS', score: 83, darts: 2, valid: ['T17'], forceMiss: true,
    cue: 'Sod\'s Law on 83: Open T17 — if S17 hits (-20+3 = 66), switch to T10 Hub (D18)!' },
  { id: 'SL_50_PRESS', score: 50, darts: 1, rivalClose: true, valid: ['BULL'], trap: { S18: { drift: 'S18', why: 'Rival is on D16 with 1 dart in your hand — you MUST fire at Bull!' } },
    cue: 'Rival on D16, 1 dart on 50: Fire straight at Bullseye!' },
];

// Stage 4: Ton-Plus Reductions (101-170), 25/30/35 FDI Bridges & Neighbor/Splash Traps
export const TON_PLUS_ITEMS = [
  { id: 'TP_170', score: 170, open: ['T20'], next: ['T20','BULL'], cue: 'Rule of 40: 70 + 40 = 110 (T20 Bull) — The Big Fish!' },
  { id: 'TP_161', score: 161, open: ['T20','T19'], next: ['T17','BULL'], cue: 'Rule of 40: 61 + 40 = 101 (T17 Bull)' },
  { id: 'TP_160', score: 160, open: ['T20'], next: ['T20','D20'], cue: 'Rule of 40: 60 + 40 = 100 (T20 D20)' },
  { id: 'TP_156', score: 156, open: ['T20'], next: ['T20','D18'], cue: 'Rule of 40: 56 + 40 = 96 ("Say 60" -> T20 D18)' },
  { id: 'TP_152', score: 152, open: ['T20'], next: ['T20','D16'], cue: 'Rule of 40: 52 + 40 = 92 ("Say 60" -> T20 D16)' },
  { id: 'TP_149', score: 149, fdiBridge: true, open: ['T20'], next: ['T19','D16'], cue: 'Rule of 40 -> 89 · 80s FDI (Rule of 35): T19 + D16 = 35!' },
  { id: 'TP_148', score: 148, open: ['T20'], next: ['T20','D14'], cue: 'Rule of 40 (140s double the 4!): 48 + 40 = 88 (T20 D14)' },
  { id: 'TP_147', score: 147, fdiBridge: true, open: ['T20','T19'], next: ['T17','D18'], cue: 'Rule of 40 -> 87 · 80s FDI (Rule of 35): T17 + D18 = 35!' },
  { id: 'TP_145', score: 145, fdiBridge: true, open: ['T20'], next: ['T15','D20'], cue: 'Rule of 40 -> 85 · 80s FDI (Rule of 35): T15 + D20 = 35!' },
  { id: 'TP_144', score: 144, fdiBridge: true, open: ['T20','T19'], next: ['T20','D12'], cue: 'T19 (+43) -> 87 (Rule of 35: T17+D18=35!) or T20 -> 84 (T20 D12)' },
  { id: 'TP_142', score: 142, fdiBridge: true, open: ['T20','T19'], next: ['T14','D20'], twoT19: 'D14', cue: 'T19 (+43) -> 85 (Rule of 35: T15+D20=35!) or Two-T19 (-14 -> D14) or T20 -> 82' },
  { id: 'TP_139', score: 139, fdiBridge: true, open: ['T20','T19'], next: ['T19','D11'], cue: 'Rule of 40 -> 79 · 70s FDI (Rule of 30): T19 + D11 = 30 (quarter to)!' },
  { id: 'TP_136', score: 136, fdiBridge: true, open: ['T20'], next: ['T16','D14'], cue: 'Rule of 40 -> 76 · 70s FDI (Rule of 30): T16 + D14 = 30 (or T20 T20 D8)' },
  { id: 'TP_135', score: 135, fdiBridge: true, open: ['T20','BULL'], next: ['T15','D15'], cue: 'Rule of 40 -> 75 · 70s FDI (Rule of 30): T15 + D15 = 30 ("All the 15s")!' },
  { id: 'TP_132', score: 132, fdiBridge: true, open: ['T20','BULL'], next: ['T12','D18'], cue: 'Rule of 40 -> 72 · 70s FDI (Rule of 30): T12 + D18 = 30!' },
  { id: 'TP_131', score: 131, open: ['T20'], next: ['T13','D16'], cue: 'Rule of 40: 31 + 40 = 71 (NOT an FDI -> T13 D16 or T17 D10)' },
  { id: 'TP_130', score: 130, fdiBridge: true, open: ['T20','T19'], next: ['T20','D5'], twoT19: 'D8', cue: 'Rule of 40 -> 70 (Rule of 25: T20+D5=25!) or Two-T19 (-14 -> D8)' },
  { id: 'TP_127', score: 127, fdiBridge: true, open: ['T20'], next: ['T17','D8'], cue: 'Rule of 40 -> 67 · 60s FDI (Rule of 25): T17 + D8 = 25!' },
  { id: 'TP_125', score: 125, fdiBridge: true, open: ['T20','25','BULL'], next: ['T15','D10'], cue: 'Rule of 40 -> 65 · 60s FDI (Rule of 25): T15 + D10 = 25! (or 25 -> 100)' },
  { id: 'TP_124', score: 124, fdiBridge: true, open: ['T20'], next: ['T14','D11'], cue: 'Rule of 40 -> 64 · 60s FDI (Rule of 25): T14 + D11 = 25 (adjacent beds)!' },
  { id: 'TP_121', score: 121, fdiBridge: true, open: ['T20'], next: ['T11','D14'], cue: 'Rule of 40 -> 61 · 60s FDI (Rule of 25): T11 + D14 = 25 (adjacent beds)!' },
  { id: 'TP_115', score: 115, open: ['T20','T19'], next: ['S15','D20'], cue: 'Rule of 40: 15+40=55 (S15 D20) · Or 10th T19 start (miss 96 vs 95!)' },
  { id: 'TP_164', score: 164, open: ['T20','T19'], next: ['T18','BULL'], twoT19: 'BULL', cue: 'Two-T19 (-14): 64 - 14 = 50 (Bull)! Or T20 -> 104 (T18 Bull)' },
  { id: 'TP_154', score: 154, open: ['T20','T19'], next: ['T18','D20'], twoT19: 'D20', cue: 'Two-T19 (-14): 54 - 14 = 40 (D20)! Or T20 -> 94 (T18 D20)' },
  { id: 'TP_150', score: 150, fdiBridge: true, open: ['T20','T19'], next: ['T20','D15'], twoT19: 'D18', cue: 'Rule of 40 -> 90 (Rule of 35: T20+D15=35!) or Two-T19 (-14 -> D18)' },
  { id: 'TP_146', score: 146, fdiBridge: true, open: ['T20','T19'], next: ['T18','D16'], twoT19: 'D16', cue: 'T19 (+43) -> 89 (Rule of 35: T19+D16=35!) or Two-T19 (-14 -> D16)' },
  { id: 'TP_138', score: 138, fdiBridge: true, open: ['T20','T19'], next: ['T18','D12'], twoT19: 'D12', cue: 'Rule of 40 -> 78 · 70s FDI (Rule of 30): T18 + D12 = 30! (or Two-T19 -> D12)' },
  { id: 'TP_134', score: 134, fdiBridge: true, open: ['T20','T19'], next: ['T14','D16'], twoT19: 'D10', cue: 'Rule of 40 -> 74 · 70s FDI (Rule of 30): T14 + D16 = 30! (or Two-T19 -> D10)' },
  { id: 'TP_129', score: 129, fdiBridge: true, open: ['T19'], next: ['T12','D18'],
    traps: { T20: { drift: 'S20', why: 'Trap! S20 leaves 109 (NO 2-dart out!). Open T19 -> S19 leaves 110, T19 leaves 72 (+43)!' } },
    cue: 'Rule of 43 (T19) -> 72 · 70s FDI (Rule of 30): T12 + D18 = 30! (S19 -> 110)' },
  { id: 'TP_128', score: 128, fdiBridge: true, open: ['T18'], next: ['T14','D16'],
    traps: {
      T20: { drift: 'S20', why: 'Trap! S20 leaves 108 (no 2-dart out!). Open T18 -> S18 leaves 110!' },
      T19: { drift: 'S19', why: 'Trap! S19 leaves 109 (no 2-dart out!). Open T18 -> leaves 74 (Rule of 30: T14 D16 or stay T18 D10)!' }
    },
    cue: 'Mandatory T18 -> 74 · 70s FDI (Rule of 30): T14 + D16 = 30 (or stay T18 D10)!' },
  { id: 'TP_126', score: 126, fdiBridge: true, open: ['T19'], next: ['T19','D6'],
    traps: { T20: { drift: 'S20', why: 'Trap! S20 leaves 106 (no 2-dart out!). Open T19 -> +43 = 69 (Rule of 25: T19+D6=25)!' } },
    cue: 'Rule of 43 (T19) -> 69 · 60s FDI (Rule of 25): T19 + D6 = 25! (S19 -> 107)' },
  { id: 'TP_123', score: 123, fdiBridge: true, open: ['T19'], next: ['T16','D9'],
    traps: { T20: { drift: 'S20', why: 'Trap! S20 leaves 103 (no 2-dart out!). Open T19 -> +43 = 66 (NOT 69!), S19->104!' } },
    cue: 'Rule of 43 (T19) -> 66 · 60s FDI (Rule of 25): T16 + D9 = 25! (S19 -> 104)' },
  { id: 'TP_122', score: 122, fdiBridge: true, open: ['T18'], next: ['T18','D7'],
    traps: {
      T20: { drift: 'S20', why: 'Trap! S20 leaves 102 (no 2-dart out!). Open T18 -> 68 (Rule of 25: T18+D7=25)!' },
      T19: { drift: 'S19', why: 'Trap! S19 leaves 103 (no 2-dart out!). Open T18 -> 68 (Rule of 25: T18+D7=25)!' }
    },
    cue: 'Mandatory T18 -> 68 · 60s FDI (Rule of 25): T18 + D7 = 25! (S18 -> 104)' },
  { id: 'TP_119', score: 119, fdiBridge: true, open: ['T19'], next: ['T12','D13'],
    traps: { T20: { drift: 'S20', why: 'Trap! S20 leaves 99 (the ONLY 2-digit 3-dart score!). Open T19 -> 62 (Rule of 25: T12+D13=25)!' } },
    cue: 'Rule of 43 (T19) -> 62 · 60s FDI (Rule of 25): T12 + D13 = 25! (S19 -> 100)' },
  { id: 'TP_108', score: 108, open: ['T18','T16'], next: ['S18','D18'],
    traps: {
      T20: { drift: 'S5', why: 'Splash Trap! Stray S5 next to 20 leaves 103 (no 2-dart out!). Open T18 (S1->107, S4->104) or T16!' },
      T19: { drift: 'S3', why: 'Splash Trap! Stray S3 next to 19 leaves 105 (no 2-dart out!). Open T18 or T16!' },
    },
    cue: '108 with 3 darts: T18 (54 -> S18 D18; S1->107, S4->104) or T16 (S8->100, S7->101) — zero traps!' },
  { id: 'TP_107', score: 107, open: ['T19'], next: ['T10','D10'],
    traps: { T20: { drift: 'S1', why: 'Splash Trap! Next to 20, S1 leaves 106 and S5 leaves 102! T19 is sole winner!' } },
    cue: 'Sole Winner T19 (both 2 & 3 darts): S7->100, S3->104 · T20 risks S1->106 / S5->102!' },
  { id: 'TP_104_3D', score: 104, open: ['T19','T16'], next: ['S15','D16'],
    traps: {
      T18: { drift: 'S1', why: 'Revised Rule! With 3 darts, T18 risks S1 -> 103 (no 2-dart out!). T19 & T16 win!' },
      T20: { drift: 'S5', why: 'Double Danger! T20 risks S1->103 AND S5->99! Open T19 (zero dangers) or T16!' }
    },
    cue: '104 with 3 darts: T19 (S3->101, S7->97) or T16 (stays on 16s) — T18 is 2-dart ONLY!' },
  { id: 'TP_103', score: 103, open: ['T19','T17','T16'], next: ['S10','D18'],
    traps: {
      T20: { drift: 'S1', why: 'Splash Trap! Stray S1 leaves 102! T19 leaves 46 (10/6 pizza wedge) + S3->100!' },
      T18: { drift: 'S4', why: 'Splash Trap! Stray S4 leaves 99! T19 wins (T17/T16 are also safe).' }
    },
    cue: '103 with 3 darts: T19 leaves 46 (10/6 safe wedge!) + S3->100, S7->96!' },
  { id: 'TP_101_3D', score: 101, open: ['T20'], next: ['S9','D16'],
    traps: { T17: { drift: 'S2', why: '3-Dart Trap! Stray S2 next to 17 leaves 99! Use T20 with 3 darts (T17 Bull is 2-dart only)!' } },
    cue: '101 with 3 darts: Open T20 (S1->100, S5->96) — avoid T17\'s S2->99 trap!' },
];
export const TON_PLUS_BY_SCORE = Object.fromEntries(TON_PLUS_ITEMS.map(x => [x.score, x]));

// Stage 5: Bogey Dodger (220s, 260s, 300s Teen Cover Shot + 228/268/308 center trap!)
export const BOGEY_ITEMS = [
  { id: 'BG_229', score: 229, prior: ['S20','S20'], rem: 189, cover: 'S19', targetLeave: 170, centerOk: true,  cue: '189 left (1 dart): Last digit 9 -> Teen Cover S19 leaves 170!' },
  { id: 'BG_228', score: 228, prior: ['S20','S20'], rem: 188, cover: 'S18', targetLeave: 170, centerOk: false, cue: '188 left: Cover S18 -> 170! NEVER throw 25 (leaves bogey 163!)' },
  { id: 'BG_226', score: 226, prior: ['S20','S20'], rem: 186, cover: 'S16', targetLeave: 170, centerOk: true,  cue: '186 left: Last digit 6 -> Teen Cover S16 leaves 170!' },
  { id: 'BG_225', score: 225, prior: ['S20','S20'], rem: 185, cover: 'S15', targetLeave: 170, centerOk: true,  cue: '185 left: Last digit 5 -> Teen Cover S15 leaves 170!' },
  { id: 'BG_223', score: 223, prior: ['S20','S20'], rem: 183, cover: 'S13', targetLeave: 170, centerOk: true,  cue: '183 left: Last digit 3 -> Teen Cover S13 leaves 170!' },
  { id: 'BG_222', score: 222, prior: ['S20','S20'], rem: 182, cover: 'S12', targetLeave: 170, centerOk: true,  cue: '182 left: Last digit 2 -> Teen Cover S12 leaves 170!' },
  { id: 'BG_219', score: 219, prior: ['S20','S20'], rem: 179, cover: 'S19', targetLeave: 160, centerOk: true,  cue: '179 left (S20 leaves bogey 159!): Cover S19 -> leaves 160!' },
  { id: 'BG_268', score: 268, prior: ['T20','S20'], rem: 188, cover: 'S18', targetLeave: 170, centerOk: false, cue: '268 -> after T20+S20 (188 left): S18 -> 170! NEVER 25 (-> 163 bogey!)' },
  { id: 'BG_266', score: 266, prior: ['T20','S20'], rem: 186, cover: 'S16', targetLeave: 170, centerOk: true,  cue: '266 -> 186 left: Teen Cover S16 leaves 170!' },
  { id: 'BG_265', score: 265, prior: ['T20','S20'], rem: 185, cover: 'S15', targetLeave: 170, centerOk: true,  cue: '265 -> 185 left: Teen Cover S15 leaves 170!' },
  { id: 'BG_259', score: 259, prior: ['T20','S20'], rem: 179, cover: 'S19', targetLeave: 160, centerOk: true,  cue: '259 -> 179 left: S20 leaves bogey 159 -> S19 leaves 160!' },
  { id: 'BG_308', score: 308, prior: ['T20','T20'], rem: 188, cover: 'S18', targetLeave: 170, centerOk: false, cue: '308 (after T20+T20): Resist the 180! S18 -> 170 (NEVER 25 -> 163!)' },
  { id: 'BG_305', score: 305, prior: ['T20','T20'], rem: 185, cover: 'S15', targetLeave: 170, centerOk: true,  cue: '305 (after T20+T20): S20 leaves bogey 165 -> Teen Cover S15 leaves 170!' },
  { id: 'BG_303', score: 303, prior: ['T20','T20'], rem: 183, cover: 'S13', targetLeave: 170, centerOk: true,  cue: '303 (after T20+T20): S20 leaves bogey 163 -> Teen Cover S13 leaves 170!' },
];

// Stage 6: Croupier's Chalk — Visual Marking (Structured: 2-Dart Anchor Pairs -> 3-Dart Anchor+Add -> Full 3-Dart Visits!)
export const MARKING_ITEMS = [
  // PART 1 (cat: 'anchor2'): Strictly 2-Dart Treble+Single (4×) & Double-Treble (6×) Anchor Pairs — learn these cold FIRST!
  { id: 'MK_20_4X', darts: ['T20','S20'], groupIdx: [0,1], total: 80, cat: 'anchor2', cue: 'T20 (60) + S20 (20) = 4×20 = 80 — ALWAYS 80!' },
  { id: 'MK_19_4X', darts: ['T19','S19'], groupIdx: [0,1], total: 76, cat: 'anchor2', cue: 'T19 (57) + S19 (19) = 4×19 = 76 — ALWAYS 76!' },
  { id: 'MK_18_4X', darts: ['T18','S18'], groupIdx: [0,1], total: 72, cat: 'anchor2', cue: 'T18 (54) + S18 (18) = 4×18 = 72 — ALWAYS 72!' },
  { id: 'MK_17_4X', darts: ['T17','S17'], groupIdx: [0,1], total: 68, cat: 'anchor2', cue: 'T17 (51) + S17 (17) = 4×17 = 68 — ALWAYS 68!' },
  { id: 'MK_16_4X', darts: ['T16','S16'], groupIdx: [0,1], total: 64, cat: 'anchor2', cue: 'T16 (48) + S16 (16) = 4×16 = 64 — ALWAYS 64!' },
  { id: 'MK_15_4X', darts: ['T15','S15'], groupIdx: [0,1], total: 60, cat: 'anchor2', cue: 'T15 (45) + S15 (15) = 4×15 = 60 — ALWAYS 60!' },
  { id: 'MK_20_6X', darts: ['T20','T20'], groupIdx: [0,1], total: 120, cat: 'anchor2', cue: 'Two Treble 20s = 6×20 = 120 — ALWAYS 120!' },
  { id: 'MK_19_6X', darts: ['T19','T19'], groupIdx: [0,1], total: 114, cat: 'anchor2', cue: 'Two Treble 19s = 6×19 = 114 — ALWAYS 114!' },
  { id: 'MK_18_6X', darts: ['T18','T18'], groupIdx: [0,1], total: 108, cat: 'anchor2', cue: 'Two Treble 18s = 6×18 = 108 — ALWAYS 108!' },
  { id: 'MK_17_6X', darts: ['T17','T17'], groupIdx: [0,1], total: 102, cat: 'anchor2', cue: 'Two Treble 17s = 6×17 = 102 — ALWAYS 102!' },
  { id: 'MK_117',   darts: ['T20','T19'], groupIdx: [0,1], total: 117, cat: 'anchor2_cross', cue: 'Steal Last Digit (60 + 57): T20 + T19 = 117!' },
  { id: 'MK_114',   darts: ['T20','T18'], groupIdx: [0,1], total: 114, cat: 'anchor2_cross', cue: 'Steal Last Digit (60 + 54): T20 + T18 = 114!' },
  { id: 'MK_111A',  darts: ['T20','T17'], groupIdx: [0,1], total: 111, cat: 'anchor2_cross', cue: 'Steal Last Digit (60 + 51): T20 + T17 = 111!' },
  { id: 'MK_111B',  darts: ['T19','T18'], groupIdx: [0,1], total: 111, cat: 'anchor2_cross', cue: 'Both 50s -> Add Units (7+4): T19 + T18 = 111!' },
  { id: 'MK_108',   darts: ['T19','T17'], groupIdx: [0,1], total: 108, cat: 'anchor2_cross', cue: 'Both 50s -> Add Units (7+1): T19 + T17 = 108!' },
  { id: 'MK_105',   darts: ['T18','T17'], groupIdx: [0,1], total: 105, cat: 'anchor2_cross', cue: 'Both 50s -> Add Units (4+1): T18 + T17 = 105!' },

  // PART 2 (cat: 'anchor3'): Strictly 3-Dart Visits built directly off a 2-Dart Anchor Pair + 3rd Dart (tested in 2 parts!)
  { id: 'MK_A3_20_5',  darts: ['T20','S20','S5'],  groupIdx: [0,1], oddIdx: 2, total: 85,  cat: 'anchor3', cue: 'Anchor T20+S20 = 80, then count on + S5 (5) = 85!' },
  { id: 'MK_A3_20_1',  darts: ['T20','S20','S1'],  groupIdx: [0,1], oddIdx: 2, total: 81,  cat: 'anchor3', cue: 'Anchor T20+S20 = 80, then count on + S1 (1) = 81!' },
  { id: 'MK_A3_20_14', darts: ['T20','S20','S14'], groupIdx: [0,1], oddIdx: 2, total: 94,  cat: 'anchor3', cue: 'Anchor T20+S20 = 80, then count on + S14 (14) = 94!' },
  { id: 'MK_A3_19_7',  darts: ['T19','S19','S7'],  groupIdx: [0,1], oddIdx: 2, total: 83,  cat: 'anchor3', cue: 'Anchor T19+S19 = 76, then count on + S7 (7) = 83!' },
  { id: 'MK_A3_19_3',  darts: ['T19','S19','S3'],  groupIdx: [0,1], oddIdx: 2, total: 79,  cat: 'anchor3', cue: 'Anchor T19+S19 = 76, then count on + S3 (3) = 79!' },
  { id: 'MK_BC1',      darts: ['S20','T19','S19'], groupIdx: [1,2], oddIdx: 0, total: 96,  cat: 'anchor3', cue: 'Anchor T19+S19 = 76, then + S20 (20) = 96!' },
  { id: 'MK_A3_18_4',  darts: ['T18','S18','S4'],  groupIdx: [0,1], oddIdx: 2, total: 76,  cat: 'anchor3', cue: 'Anchor T18+S18 = 72, then count on + S4 (4) = 76!' },
  { id: 'MK_BC3',      darts: ['S11','T18','S18'], groupIdx: [1,2], oddIdx: 0, total: 83,  cat: 'anchor3', cue: 'Anchor T18+S18 = 72, then + S11 (+10, +1) = 83!' },
  { id: 'MK_A3_17_3',  darts: ['T17','S17','S3'],  groupIdx: [0,1], oddIdx: 2, total: 71,  cat: 'anchor3', cue: 'Anchor T17+S17 = 68, then count on + S3 (3) = 71!' },
  { id: 'MK_BC6',      darts: ['T17','S17','S19'], groupIdx: [0,1], oddIdx: 2, total: 87,  cat: 'anchor3', cue: 'Anchor T17+S17 = 68, then + S19 (+20, -1) = 87!' },
  { id: 'MK_BC8',      darts: ['T20','S20','S19'], groupIdx: [0,1], oddIdx: 2, total: 99,  cat: 'anchor3', cue: 'Anchor T20+S20 = 80, then + S19 (19) = 99!' },
  { id: 'MK_BC4',      darts: ['T20','T19','S7'],  groupIdx: [0,1], oddIdx: 2, total: 124, cat: 'anchor3', cue: 'Anchor T20+T19 = 117, then + S7 (7) = 124!' },
  { id: 'MK_BC2',      darts: ['T5','T19','S19'],  groupIdx: [1,2], oddIdx: 0, total: 91,  cat: 'anchor3', cue: 'Anchor T19+S19 = 76, then + T5 (15) = 91!' },
  { id: 'MK_BC5',      darts: ['T20','T18','T1'],  groupIdx: [0,1], oddIdx: 2, total: 117, cat: 'anchor3', cue: 'Anchor T20+T18 = 114, then + T1 (3) = 117!' },
  { id: 'MK_BC7',      darts: ['T19','T19','S18'], groupIdx: [0,1], oddIdx: 2, total: 132, cat: 'anchor3', cue: 'Anchor 2×T19 = 114, then + S18 (+20, -2) = 132!' },
  { id: 'MK_19_5X',    darts: ['T19','S19','S19'], groupIdx: [0,1], oddIdx: 2, total: 95,  cat: 'anchor3', cue: 'Anchor T19+S19 = 76, + S19 (19) = 5×19 = 95!' },
  { id: 'MK_18_5X',    darts: ['T18','S18','S18'], groupIdx: [0,1], oddIdx: 2, total: 90,  cat: 'anchor3', cue: 'Anchor T18+S18 = 72, + S18 (18) = 5×18 = 90!' },
  { id: 'MK_17_5X',    darts: ['T17','S17','S17'], groupIdx: [0,1], oddIdx: 2, total: 85,  cat: 'anchor3', cue: 'Anchor T17+S17 = 68, + S17 (17) = 5×17 = 85!' },

  // PART 3 (cat: 'core' / 'cross' / 'miss' / 'bull'): Strictly 3-Dart Full Visits (Core 7×–9×, Cross-Segment, Strays & Bull/25)
  { id: 'MK_19_7X', darts: ['T19','T19','S19'], groupIdx: [0,1], oddIdx: 2, total: 133, cat: 'core', cue: '7x19 = 133 (Anchor 2×T19 = 114, + 19)' },
  { id: 'MK_18_7X', darts: ['T18','T18','S18'], groupIdx: [0,1], oddIdx: 2, total: 126, cat: 'core', cue: '7x18 = 126 (Anchor 2×T18 = 108, + 18)' },
  { id: 'MK_17_7X', darts: ['T17','T17','S17'], groupIdx: [0,1], oddIdx: 2, total: 119, cat: 'core', cue: '7x17 = 119 (Anchor 2×T17 = 102, + 17)' },
  { id: 'MK_19_8X', darts: ['T19','T19','D19'], groupIdx: [0,1], oddIdx: 2, total: 152, cat: 'core', cue: '8x19 = 152 (Anchor 114 + D19 = 38)' },
  { id: 'MK_18_8X', darts: ['T18','T18','D18'], groupIdx: [0,1], oddIdx: 2, total: 144, cat: 'core', cue: '8x18 = 144 (Anchor 108 + D18 = 36)' },
  { id: 'MK_17_8X', darts: ['T17','T17','D17'], groupIdx: [0,1], oddIdx: 2, total: 136, cat: 'core', cue: '8x17 = 136 (Anchor 102 + D17 = 34)' },
  { id: 'MK_19_9X', darts: ['T19','T19','T19'], groupIdx: [0,1], oddIdx: 2, total: 171, cat: 'core', cue: '9x19 = 171 (3 treble 19s)' },
  { id: 'MK_18_9X', darts: ['T18','T18','T18'], groupIdx: [0,1], oddIdx: 2, total: 162, cat: 'core', cue: '9x18 = 162 (3 treble 18s)' },
  { id: 'MK_17_9X', darts: ['T17','T17','T17'], groupIdx: [0,1], oddIdx: 2, total: 153, cat: 'core', cue: '9x17 = 153 (3 treble 17s)' },
  { id: 'MK_S57', darts: ['S20','S19','S18'], groupIdx: [0,1], oddIdx: 2, total: 57, cat: 'cross', cue: 'Three-Single Anchor: S20+S19+S18 = 57 (same as T19!)' },
  { id: 'MK_S56', darts: ['S17','S20','S19'], groupIdx: [1,2], oddIdx: 0, total: 56, cat: 'cross', cue: 'Pivot from 17: S17+S20+S19 = 56' },
  { id: 'MK_S55', darts: ['S17','S18','S20'], groupIdx: [1,2], oddIdx: 0, total: 55, cat: 'cross', cue: 'Pivot from 17: S17+S18+S20 = 55' },
  { id: 'MK_S54', darts: ['S17','S19','S18'], groupIdx: [1,2], oddIdx: 0, total: 54, cat: 'cross', cue: 'Pivot from 17: S17+S19+S18 = 54' },
  { id: 'MK_97',  darts: ['T20','S19','S18'], groupIdx: [0,1], oddIdx: 2, total: 97, cat: 'cross', cue: 'Top-3 Mixed (skip by 2): T20+S19+S18 = 97' },
  { id: 'MK_95M', darts: ['S20','T19','S18'], groupIdx: [0,1], oddIdx: 2, total: 95, cat: 'cross', cue: 'Top-3 Mixed (skip by 2): S20+T19+S18 = 95' },
  { id: 'MK_93',  darts: ['S20','S19','T18'], groupIdx: [0,1], oddIdx: 2, total: 93, cat: 'cross', cue: 'Top-3 Mixed (skip by 2): S20+S19+T18 = 93' },
  { id: 'MK_135', darts: ['T20','T19','S18'], groupIdx: [0,1], oddIdx: 2, total: 135, cat: 'cross', cue: '2 Trebles + 1 Single: Anchor T20+T19 (117) + 18 = 135' },
  { id: 'MK_133', darts: ['T20','T18','S19'], groupIdx: [0,1], oddIdx: 2, total: 133, cat: 'cross', cue: '2 Trebles + 1 Single: Anchor T20+T18 (114) + 19 = 133' },
  { id: 'MK_131', darts: ['T19','T18','S20'], groupIdx: [0,1], oddIdx: 2, total: 131, cat: 'cross', cue: '2 Trebles + 1 Single: Anchor T19+T18 (111) + 20 = 131' },
  { id: 'MK_PM1', darts: ['T20','S5','S1'],   groupIdx: [1,2], oddIdx: 0, total: 66, cat: 'miss', cue: 'Classic 20s visit: T20 (60) + stray 5 + 1 = 66!' },
  { id: 'MK_PM2', darts: ['S20','S20','S5'],  groupIdx: [0,1], oddIdx: 2, total: 45, cat: 'miss', cue: '2xS20 (40) + stray S5 = 45!' },
  { id: 'MK_PM3', darts: ['S20','S5','S1'],   groupIdx: [1,2], oddIdx: 0, total: 26, cat: 'miss', cue: 'The dreaded "Breakfast": 20 + 5 + 1 = 26!' },
  { id: 'MK_PM4', darts: ['T20','S20','S5'],  groupIdx: [0,1], oddIdx: 2, total: 85, cat: 'miss', cue: 'Snap T20+S20 (80) + stray S5 = 85!' },
  { id: 'MK_PM5', darts: ['T20','S20','S1'],  groupIdx: [0,1], oddIdx: 2, total: 81, cat: 'miss', cue: 'Snap T20+S20 (80) + stray S1 = 81!' },
  { id: 'MK_PM6', darts: ['S20','T5','S20'],  groupIdx: [0,2], oddIdx: 1, total: 55, cat: 'miss', cue: 'Snap 2xS20 (40) + stray T5 (15) = 55!' },
  { id: 'MK_PM7', darts: ['S20','T1','S20'],  groupIdx: [0,2], oddIdx: 1, total: 43, cat: 'miss', cue: 'Snap 2xS20 (40) + stray T1 (3) = 43!' },
  { id: 'MK_PM8', darts: ['T19','S7','S3'],   groupIdx: [1,2], oddIdx: 0, total: 67, cat: 'miss', cue: 'Stray 7+3 = 10! Snap 57 + 10 = 67!' },
  { id: 'MK_PM9', darts: ['S19','S19','S7'],  groupIdx: [0,1], oddIdx: 2, total: 45, cat: 'miss', cue: '2xS19 (38) + stray S7 = 45!' },
  { id: 'MK_PM10', darts: ['T18','S4','S18'], groupIdx: [0,2], oddIdx: 1, total: 76, cat: 'miss', cue: 'Snap T18+S18 (72) + stray S4 = 76!' },
  { id: 'MK_PM11', darts: ['T16','S8','S7'],  groupIdx: [1,2], oddIdx: 0, total: 63, cat: 'miss', cue: 'T16 (48) + stray 8+7 (15) = 63!' },
  { id: 'MK_PM12', darts: ['T15','S10','S2'], groupIdx: [0,1], oddIdx: 2, total: 57, cat: 'miss', cue: 'T15 (45) + 10 (55) + 2 = 57!' },
  { id: 'MK_BL1', darts: ['25','T20','S20'],  groupIdx: [1,2], oddIdx: 0, total: 105, cat: 'bull', cue: 'Snap T20+S20 (80) + Outer Bull (25) = 105!' },
  { id: 'MK_BL2', darts: ['BULL','S19','S19'], groupIdx: [1,2], oddIdx: 0, total: 88, cat: 'bull', cue: 'Bull (50) + 2xS19 (38) = 88!' },
  { id: 'MK_BL3', darts: ['25','25','BULL'],  groupIdx: [0,1], oddIdx: 2, total: 100, cat: 'bull', cue: '25 + 25 (50) + Bull (50) = 100!' },
  { id: 'MK_BL4', darts: ['BULL','T18','S4'], groupIdx: [0,1], oddIdx: 2, total: 108, cat: 'bull', cue: 'Bull (50) + T18 (54) = 104, + 4 = 108!' },
  { id: 'MK_BL5', darts: ['25','T19','S3'],   groupIdx: [1,2], oddIdx: 0, total: 85, cat: 'bull', cue: 'T19 (57) + S3 (3) = 60, + Outer Bull (25) = 85!' },
  { id: 'MK_BL6', darts: ['BULL','S20','S5'], groupIdx: [0,1], oddIdx: 2, total: 75, cat: 'bull', cue: 'Bull (50) + S20 (70) + S5 = 75!' },
  { id: 'MK_BL7', darts: ['25','S18','S18'],  groupIdx: [1,2], oddIdx: 0, total: 61, cat: 'bull', cue: '2xS18 (36) + Outer Bull (25) = 61!' },
  { id: 'MK_BL8', darts: ['BULL','25','S20'], groupIdx: [0,1], oddIdx: 2, total: 95, cat: 'bull', cue: 'Bull + 25 (75) + S20 = 95!' },
];

export function getMarkingPairInfo(item) {
  if (!item || !Array.isArray(item.darts) || item.darts.length !== 3) return null;
  const g = (Array.isArray(item.groupIdx) && item.groupIdx.length === 2)
    ? item.groupIdx
    : buildCroupierSnap(item.darts).groupIdx;
  const oddIdx = [0, 1, 2].find(i => !g.includes(i)) ?? 2;
  const dA = item.darts[g[0]];
  const dB = item.darts[g[1]];
  const dC = item.darts[oddIdx];
  const pairSum = bedValue(dA) + bedValue(dB);
  const thirdVal = bedValue(dC);
  return {
    groupIdx: g,
    oddIdx,
    pairDarts: [dA, dB],
    pairLabel: `${dA} + ${dB}`,
    pairSum,
    thirdDart: dC,
    thirdVal,
    total: pairSum + thirdVal,
  };
}

export function subtractionShortcut(start, visit) {
  const ch = buildSubtractionChunk(start, visit);
  return ch.fullTrick;
}

export function buildSubtractionChunk(start, subVal) {
  const expected = start - subVal;
  const reverseCheck = `${expected} + ${subVal} = ${start} ✓`;
  if (subVal <= 0) {
    return {
      canHop: false, tag: 'NO CHANGE', badge: 'Method: Subtract 0',
      hopChunk: 0, hopMid: start, adjustVal: 0, adjustText: '',
      hopLabel: '', hopPrompt: `${start} - 0 = ?`, expected, reverseCheck,
      fullTrick: `${start} - 0 = ${start}`,
    };
  }
  // Rule of 40 (T20 = 60) & Rule of 43 (T19 = 57) specifically for 101-199 ("drop the leading 1, add 40 / 43"!)
  if (subVal === 60 && start >= 101 && start <= 199) {
    const mid = start - 100;
    return {
      canHop: true, tag: 'RULE OF 40', badge: 'Method: -100, +40 (Rule of 40)',
      hopChunk: 100, hopMid: mid, adjustVal: 40, adjustText: '+40',
      hopLabel: 'Hop -100', hopPrompt: `${mid} + 40 = ?`, expected, reverseCheck,
      fullTrick: `Rule of 40: -60 = -100, +40 (${mid} + 40 = ${expected})`,
    };
  }
  if (subVal === 57 && start >= 101 && start <= 199) {
    const mid = start - 100;
    return {
      canHop: true, tag: 'RULE OF 43', badge: 'Method: -100, +43 (+40, +3)',
      hopChunk: 100, hopMid: mid, adjustVal: 43, adjustText: '+43',
      hopLabel: 'Hop -100', hopPrompt: `${mid} + 43 = ?`, expected, reverseCheck,
      fullTrick: `Rule of 43: -57 = -100, +43 (${mid} + 40 + 3 = ${expected})`,
    };
  }
  // 51..99 (non-tens) when start >= 100 -> Universal 3-Part Bridge-to-100 (-100, +carryOver)!
  // e.g. 217 - 63 -> Part 1: 100 - 63 = 37 (carry-over) -> Part 2: 217 - 100 = 117 -> Part 3: 117 + 37 = 154!
  if (subVal >= 51 && subVal < 100 && subVal % 10 !== 0 && start >= 100) {
    const adj = 100 - subVal;
    const mid = start - 100;
    return {
      canHop: true,
      canBridge100: true,
      carryOver: adj,
      tag: 'BRIDGE TO 100',
      badge: `3-Step: 100−${subVal}=${adj} → −100 → +${adj}`,
      hopChunk: 100, hopMid: mid, adjustVal: adj, adjustText: `+${adj}`,
      hopLabel: 'Hop -100', hopPrompt: `${mid} + ${adj} = ?`, expected, reverseCheck,
      bridgeSteps: [
        {
          part: 1,
          title: 'Carry-Over to 100',
          eq: `100 − ${subVal} =`,
          prompt: `You scored ${subVal}. How much is left to make 100?`,
          expected: adj,
          chalkDone: `① 100 − ${subVal} = ${adj}  (carry-over)`,
        },
        {
          part: 2,
          title: 'Drop 100 Off',
          eq: `${start} − 100 =`,
          prompt: `Now take 100 straight off ${start}!`,
          expected: mid,
          chalkDone: `② ${start} − 100 = ${mid}  (drop 100)`,
        },
        {
          part: 3,
          title: 'Add Carry-Over Back',
          eq: `${mid} + ${adj} =`,
          prompt: `Add your +${adj} carry-over onto ${mid}!`,
          expected,
          chalkDone: `③ ${mid} + ${adj} = ${expected} ✓`,
        },
      ],
      fullTrick: `Bridge to 100: 100 − ${subVal} = ${adj} · ${start} − 100 = ${mid} · ${mid} + ${adj} = ${expected}`,
    };
  }
  // 101..179 -> -100, -(subVal - 100) (includes Two-T19 114 -> -100, -14!)
  if (subVal >= 101 && start >= 100) {
    const adj = subVal - 100;
    const mid = start - 100;
    const tag = subVal === 114 ? 'TWO-T19 (-14)' : 'ROUND-100 (-)';
    return {
      canHop: true, tag, badge: 'Method: -100, -?',
      hopChunk: 100, hopMid: mid, adjustVal: -adj, adjustText: `-${adj}`,
      hopLabel: 'Hop -100', hopPrompt: `${mid} - ${adj} = ?`, expected, reverseCheck,
      fullTrick: `Trick: -${subVal} = -100, -${adj} (${mid} - ${adj} = ${expected})`,
    };
  }
  // Clean multiples of 10 (10, 20, 30, 40, 50, 70, 100)
  if (subVal % 10 === 0) {
    return {
      canHop: false, tag: 'CLEAN TENS', badge: 'Method: Clean Tens',
      hopChunk: subVal, hopMid: expected, adjustVal: 0, adjustText: '',
      hopLabel: '', hopPrompt: `${start} - ${subVal} = ?`, expected, reverseCheck,
      fullTrick: `Clean tens: ${start} - ${subVal} = ${expected}`,
    };
  }
  // @yourdarts "-20 + Add-Back" (15..19) and stray neighbor trebles 21..24 (-20, -1..-4)
  if (subVal >= 15 && subVal <= 19) {
    const adj = 20 - subVal;
    const mid = start - 20;
    return {
      canHop: true, tag: '-20 ADD-BACK', badge: `Method: -20, +${adj}`,
      hopChunk: 20, hopMid: mid, adjustVal: adj, adjustText: `+${adj}`,
      hopLabel: 'Hop -20', hopPrompt: `${mid} + ${adj} = ?`, expected, reverseCheck,
      fullTrick: `Trick: -${subVal} = -20, +${adj} (${mid} + ${adj} = ${expected})`,
    };
  }
  if (subVal >= 21 && subVal <= 24) {
    const adj = subVal - 20;
    const mid = start - 20;
    return {
      canHop: true, tag: '-20 SPLIT', badge: `Method: -20, -${adj}`,
      hopChunk: 20, hopMid: mid, adjustVal: -adj, adjustText: `-${adj}`,
      hopLabel: 'Hop -20', hopPrompt: `${mid} - ${adj} = ?`, expected, reverseCheck,
      fullTrick: `Trick: -${subVal} = -20, -${adj} (${mid} - ${adj} = ${expected})`,
    };
  }
  // 7..9 -> -10, +addBack (e.g. S7, S8, S9, T3=9)
  if (subVal >= 7 && subVal <= 9) {
    const adj = 10 - subVal;
    const mid = start - 10;
    return {
      canHop: true, tag: '-10 ADD-BACK', badge: `Method: -10, +${adj}`,
      hopChunk: 10, hopMid: mid, adjustVal: adj, adjustText: `+${adj}`,
      hopLabel: 'Hop -10', hopPrompt: `${mid} + ${adj} = ?`, expected, reverseCheck,
      fullTrick: `Trick: -${subVal} = -10, +${adj} (${mid} + ${adj} = ${expected})`,
    };
  }
  // 1..6 -> direct quick drop (or crossing ten if ones > start%10)
  if (subVal >= 1 && subVal <= 6) {
    return {
      canHop: false, tag: 'QUICK DROP', badge: `Quick Drop: -${subVal}`,
      hopChunk: subVal, hopMid: expected, adjustVal: 0, adjustText: '',
      hopLabel: '', hopPrompt: `${start} - ${subVal} = ?`, expected, reverseCheck,
      fullTrick: `Quick drop: ${start} - ${subVal} = ${expected}`,
    };
  }
  const ones = subVal % 10;
  if (ones >= 6) {
    const up = Math.ceil(subVal / 10) * 10;
    const adj = up - subVal;
    const mid = start - up;
    return {
      canHop: true, tag: 'ROUND-UP TENS', badge: `Method: -${up}, +?`,
      hopChunk: up, hopMid: mid, adjustVal: adj, adjustText: `+${adj}`,
      hopLabel: `Hop -${up}`, hopPrompt: `${mid} + ${adj} = ?`, expected, reverseCheck,
      fullTrick: `Trick: -${subVal} = -${up}, +${adj} (${mid} + ${adj} = ${expected})`,
    };
  }
  const dn = Math.floor(subVal / 10) * 10;
  const mid = start - dn;
  return {
    canHop: true, tag: 'SPLIT TENS', badge: `Method: -${dn}, -?`,
    hopChunk: dn, hopMid: mid, adjustVal: -ones, adjustText: `-${ones}`,
    hopLabel: `Hop -${dn}`, hopPrompt: `${mid} - ${ones} = ?`, expected, reverseCheck,
    fullTrick: `Trick: -${subVal} = -${dn}, -${ones} (${mid} - ${ones} = ${expected})`,
  };
}

export function subtractionMethodInfo(start, visit) {
  const ch = buildSubtractionChunk(start, visit);
  return { tag: ch.tag, badge: ch.badge, fullTrick: ch.fullTrick, chunk: ch };
}

export function buildCroupierSnap(darts) {
  const clean = Array.isArray(darts) ? darts.filter(Boolean) : [];
  const vals = clean.map(bedValue);
  const total = vals.reduce((s, v) => s + v, 0);
  if (clean.length < 3) {
    const a = clean[0] || 'MISS', b = clean[1];
    const prompt = b ? `${a} (${vals[0]}) + ${b} (${vals[1]})` : `${a} (${vals[0]})`;
    return {
      groupIdx: clean.length === 2 ? [0, 1] : [0],
      oddIdx: -1,
      pairSum: total,
      oddVal: 0,
      total,
      shapeTag: clean.length === 2 ? '2-Dart Anchor' : 'Single Dart',
      snapPrompt: prompt,
      cue: `${prompt} = ${total}!`,
    };
  }
  let g = [0, 1], odd = 2;
  const pairs = [[0, 1, 2], [0, 2, 1], [1, 2, 0]];
  let bestScore = -1;
  let bestTag = 'Known Pair';
  for (const [a, b, c] of pairs) {
    let sc = 0;
    let tag = 'Known Pair';
    const da = String(clean[a] || ''), db = String(clean[b] || '');
    const va = vals[a], vb = vals[b];
    if (da === 'MISS' || db === 'MISS') {
      sc -= 4;
      tag = '2 Live Darts (+ Miss)';
    } else if (da === db) { sc += 6; tag = da[0] === 'T' ? '6× Double Treble' : 'Matched Pair'; }
    else if ((da === 'BULL' || da === '25') && (db === 'BULL' || db === '25')) { sc += 6; tag = 'Bull/25 Anchor'; }
    else if (da.slice(1) === db.slice(1) && da !== '25' && da !== 'BULL' && db !== '25' && db !== 'BULL') {
      sc += 5;
      tag = (da[0] === 'T' || db[0] === 'T') ? '4× Core Shape' : 'Same-Bed Pair';
    } else if ((da === 'T20' && vb >= 51 && vb <= 57) || (db === 'T20' && va >= 51 && va <= 57)) {
      sc += 5; tag = 'Steal Last Digit (11_)';
    } else if (va >= 51 && va <= 57 && vb >= 51 && vb <= 57) {
      sc += 5; tag = 'Both 50s (+Units)';
    } else if ((va + vb) % 10 === 0 && (va + vb) > 0) {
      sc += 4; tag = 'Clean-10 Pair';
    } else if (va >= 17 && va <= 20 && vb >= 17 && vb <= 20 && va !== vb) {
      sc += 3; tag = 'High Singles Pair';
    }
    if (va + vb >= 50) sc += 1;
    if (sc > bestScore) { bestScore = sc; g = [a, b]; odd = c; bestTag = tag; }
  }
  const pairSum = vals[g[0]] + vals[g[1]];
  const oddVal = vals[odd];
  const oddCode = clean[odd];
  // Nearest-10/20 rounding nudge for awkward odd 3rd dart (Mark Pt 3!)
  let roundTip = '';
  if (oddVal >= 15 && oddVal <= 19) roundTip = ` (+20, -${20 - oddVal})`;
  else if (oddVal >= 7 && oddVal <= 9) roundTip = ` (+10, -${10 - oddVal})`;
  return {
    groupIdx: g,
    oddIdx: odd,
    pairSum,
    oddVal,
    total,
    shapeTag: bestTag,
    snapPrompt: oddCode === 'MISS'
      ? `${clean[g[0]]}+${clean[g[1]]} = ${pairSum}  (+ Miss 0)`
      : `${clean[g[0]]}+${clean[g[1]]} = ${pairSum}  +  ${oddCode} (${oddVal})${roundTip}`,
    cue: oddCode === 'MISS'
      ? `Snap ${clean[g[0]]}+${clean[g[1]]} = ${pairSum} (+ Miss 0 = ${total})!`
      : `Snap ${clean[g[0]]}+${clean[g[1]]} (${pairSum}) + ${oddCode} (${oddVal}) = ${total}!`,
  };
}

export function buildVisitCue(darts) {
  const s = buildCroupierSnap(darts);
  return { groupIdx: s.groupIdx, oddIdx: s.oddIdx, total: s.total, cue: s.cue };
}

// Universal Live Slip-Recovery Engine (<=170 Treble/Bull -> Big Single, Neighbor Single, Neighbor Treble, or 25!)
export function slipRecoveryInfo(remBefore, aimedBed, landedBed, dartsLeftAfter = 1) {
  if (!aimedBed || !landedBed || remBefore > 170 || remBefore <= 40 || dartsLeftAfter < 1) return null;
  if (aimedBed.ring !== 'T' && aimedBed.code !== 'BULL') return null;
  if (landedBed.code === aimedBed.code || landedBed.code === 'MISS' || landedBed.value <= 0) return null;
  const newRem = remBefore - landedBed.value;
  if (newRem <= 1) return null;

  let kind = null;
  let headline = '';
  let badge = '';
  let cue = '';
  const chunk = buildSubtractionChunk(remBefore, landedBed.value);

  const fdiBefore = getFdiRule(remBefore);
  if (aimedBed.ring === 'T' && landedBed.ring === 'S' && landedBed.sector === aimedBed.sector) {
    if (fdiBefore && aimedBed.code === fdiBefore.treble) {
      kind = 'fdi_single';
      headline = `${fdiBefore.decade} FDI MISS · ${landedBed.code} (${landedBed.value})`;
      badge = `${fdiBefore.decade} FDI Miss Rule: Constant 10s!`;
      cue = `${fdiBefore.decade} FDI single miss ALWAYS leaves ${fdiBefore.miss}! (${remBefore} - ${landedBed.value} = ${newRem})`;
    } else {
      kind = 'big_single';
      headline = `BIG SINGLE SLIP · ${landedBed.code} (${landedBed.value})`;
      badge = chunk.badge;
      cue = chunk.fullTrick;
    }
  } else if (aimedBed.ring === 'T' && landedBed.ring === 'T' && landedBed.sector !== aimedBed.sector) {
    kind = 'neighbor_treble';
    headline = `STRAY TREBLE! ${landedBed.code} (${landedBed.value})`;
    badge = `Stray ${landedBed.code} (${landedBed.value}): ${chunk.badge.replace(/^Method:\s*/, '')}`;
    cue = `Stray treble ${landedBed.code} = ${landedBed.value}! ${chunk.fullTrick}`;
  } else if (aimedBed.ring === 'T' && landedBed.ring === 'S' && landedBed.sector !== aimedBed.sector) {
    kind = 'neighbor_single';
    headline = `NEIGHBOR SLIP! ${landedBed.code} (${landedBed.value})`;
    badge = `Neighbor ${landedBed.code}: ${chunk.badge.replace(/^Method:\s*/, '')}`;
    cue = `Neighbor slip ${landedBed.code} (${landedBed.value}): ${chunk.fullTrick}`;
  } else if (aimedBed.code === 'BULL' && landedBed.code === '25') {
    kind = 'outer_bull';
    headline = 'OUTER BULL · 25';
    if (remBefore >= 90 && remBefore <= 95) {
      badge = '90–95 Bull Miss: +5 to last digit -> 60s FDI!';
      cue = `90–95 Bull Miss shortcut: add 5 to last digit -> ${newRem} (60s FDI)!`;
    } else {
      badge = 'Bull Miss (-25): -20, -5';
      cue = `Outer Bull (25): ${remBefore} - 20 - 5 = ${newRem}`;
    }
  } else {
    return null;
  }

  // Tactical recovery readout after solving!
  let followUp = `${newRem} left — adapt & set up cleanly!`;
  if (isCheckoutable1Dart(newRem)) {
    const out = newRem === 50 ? 'BULL' : 'D' + (newRem / 2);
    followUp = `1-dart finish left: ${out} (${newRem})!`;
  } else if (dartsLeftAfter === 2 && !isCheckoutable2Dart(newRem)) {
    followUp = `Splash trap (${newRem} has no 2-dart out) — set up a clean double!`;
  } else if (dartsLeftAfter === 2 && G44_BY_SCORE[newRem]) {
    followUp = `Still alive! ${newRem} -> ${G44_BY_SCORE[newRem].route.join(' ')}!`;
  } else if (dartsLeftAfter === 1 && newRem >= 62 && newRem <= 70) {
    const rec62 = getOneDartSetup62to70(newRem);
    followUp = `1 dart left on ${newRem} — bin FDI, play ${rec62.bed} -> ${rec62.leaveLabel}!`;
  } else if (newRem <= 70) {
    followUp = `Below 70 (${newRem}) — safe setup zone!`;
  }

  return {
    kind,
    remBefore,
    newRem,
    aimedCode: aimedBed.code,
    landedCode: landedBed.code,
    landedVal: landedBed.value,
    headline,
    badge,
    cue,
    chunk,
    followUp,
  };
}

export function generatePub3DartVisit({ maxTotal = 180, biasBull = false, rng = Math.random } = {}) {
  const primaries = [20, 19, 18, 17, 16, 15];
  for (let attempt = 0; attempt < 24; attempt++) {
    const darts = [];
    const roll = rng();
    if (biasBull || roll < 0.24) {
      darts.push(rng() < 0.45 ? 'BULL' : '25');
      const sec = primaries[Math.floor(rng() * primaries.length)];
      const nbs = getNeighborSectors(sec);
      for (let k = 0; k < 2; k++) {
        const r = rng();
        if (r < 0.20) darts.push(rng() < 0.4 ? 'BULL' : '25');
        else if (r < 0.44) darts.push('T' + sec);
        else if (r < 0.80) darts.push('S' + sec);
        else darts.push('S' + nbs[Math.floor(rng() * nbs.length)]);
      }
    } else if (roll < 0.78) {
      const sec = primaries[Math.floor(rng() * primaries.length)];
      const nbs = getNeighborSectors(sec);
      for (let k = 0; k < 3; k++) {
        const r = rng();
        if (r < 0.25) darts.push('T' + sec);
        else if (r < 0.70) darts.push('S' + sec);
        else if (r < 0.94) darts.push('S' + nbs[Math.floor(rng() * nbs.length)]);
        else darts.push('T' + nbs[Math.floor(rng() * nbs.length)]);
      }
    } else {
      const s1 = primaries[Math.floor(rng() * 3)];
      const s2 = primaries[1 + Math.floor(rng() * 5)];
      const n1 = getNeighborSectors(s1);
      darts.push(rng() < 0.42 ? 'T' + s1 : 'S' + s1);
      darts.push(rng() < 0.65 ? 'S' + s1 : 'S' + n1[Math.floor(rng() * n1.length)]);
      darts.push(rng() < 0.40 ? 'T' + s2 : 'S' + s2);
    }
    const info = buildVisitCue(darts);
    if (info.total <= maxTotal && info.total >= 15) {
      return { id: 'DYN_' + darts.join('_'), darts, ...info, cat: 'dyn' };
    }
  }
  const fallback = ['S20', 'S20', 'S5'];
  return { id: 'DYN_FB', darts: fallback, ...buildVisitCue(fallback), cat: 'dyn' };
}

// Curated realistic 3-dart visits (51..96, non-tens) for Level 4 Act 1 3-Part Bridge-to-100 Subtraction training!
const BRIDGE_100_VISIT_POOL = [
  ['T19', 'S5',  'S1'],  // 63 -> carry-over 37!
  ['T20', 'S5',  'S1'],  // 66 -> carry-over 34
  ['T19', 'S7',  'S3'],  // 67 -> carry-over 33
  ['T17', 'S17', 'S3'],  // 71 -> carry-over 29
  ['T18', 'S18', 'S4'],  // 76 -> carry-over 24
  ['T19', 'S19', 'S3'],  // 79 -> carry-over 21
  ['T20', 'S20', 'S1'],  // 81 -> carry-over 19
  ['T19', 'S19', 'S7'],  // 83 -> carry-over 17
  ['T20', 'S20', 'S5'],  // 85 -> carry-over 15
  ['T17', 'S17', 'S19'], // 87 -> carry-over 13
  ['T20', 'S20', 'S14'], // 94 -> carry-over 6
  ['T19', 'S19', 'S19'], // 95 -> carry-over 5
  ['T20', 'S19', 'S18'], // 97 -> carry-over 3
];

export function generateBridge100Visit({ maxTotal = 99, excludeTotal = null, rng = Math.random } = {}) {
  const valid = BRIDGE_100_VISIT_POOL.filter(darts => {
    const t = darts.reduce((s, d) => s + bedValue(d), 0);
    return t <= maxTotal && t >= 51 && t % 10 !== 0 && t !== excludeTotal;
  });
  const darts = valid.length
    ? valid[Math.floor(rng() * valid.length)]
    : ['T19', 'S5', 'S1'];
  return { id: 'BR100_' + darts.join('_'), darts: darts.slice(), ...buildVisitCue(darts), cat: 'bridge100' };
}

export function applyPubScatter(aimedBed, { maxVal = 180, tight = false, rng = Math.random } = {}) {
  if (tight) return { code: aimedBed.code, ring: aimedBed.ring, value: aimedBed.value, scattered: false };
  let code = aimedBed.code;
  const r = rng();
  if (aimedBed.ring === 'T') {
    const sec = aimedBed.sector;
    const nbs = getNeighborSectors(sec);
    if (r < 0.46) code = 'T' + sec;
    else if (r < 0.82) code = 'S' + sec;
    else if (r < 0.96) code = 'S' + nbs[Math.floor(rng() * nbs.length)];
    else code = 'T' + nbs[Math.floor(rng() * nbs.length)];
  } else if (aimedBed.ring === 'S') {
    const sec = aimedBed.sector;
    const nbs = getNeighborSectors(sec);
    if (r < 0.78) code = 'S' + sec;
    else if (r < 0.94) code = 'S' + nbs[Math.floor(rng() * nbs.length)];
    else code = 'T' + sec;
  } else if (aimedBed.ring === 'D') {
    const sec = aimedBed.sector;
    const nbs = getNeighborSectors(sec);
    if (r < 0.56) code = 'D' + sec;
    else if (r < 0.88) code = 'S' + sec;
    else code = 'S' + nbs[Math.floor(rng() * nbs.length)];
  } else if (aimedBed.ring === 'BULL' || aimedBed.ring === '25') {
    if (r < 0.42) code = 'BULL';
    else if (r < 0.86) code = '25';
    else code = 'S' + [20, 19, 18, 17, 16, 15][Math.floor(rng() * 6)];
  }
  let val = bedValue(code);
  if (val > maxVal) {
    const safeSec = Math.max(1, Math.min(20, Math.floor(maxVal)));
    code = (aimedBed.sector && aimedBed.sector <= maxVal) ? ('S' + aimedBed.sector) : ('S' + safeSec);
    val = bedValue(code);
  }
  const ring = code === 'BULL' ? 'BULL' : code === '25' ? '25' : code[0];
  return { code, ring, value: val, scattered: code !== aimedBed.code };
}

export function aimConfigForDifficulty(diff = 'league') {
  if (diff === 'relaxed') return { speed: 2.05, sweet: 0.28, amber: 0.62 };
  if (diff === 'pro')     return { speed: 3.75, sweet: 0.14, amber: 0.50 };
  return { speed: 2.85, sweet: 0.20, amber: 0.56 };
}

export function getScreenSideNeighbors(bed, xy) {
  const labels = getScreenAxisLabels(bed, xy);
  return { left: labels.left, right: labels.right, dirSign: (xy && xy.y < -0.01) ? -1 : 1 };
}

// Dynamic true-screen Left/Right and Low/High neighbor labels for any bed around the 360-degree dartboard!
export function getScreenAxisLabels(bed, xy) {
  if (!bed) return { left: 'L', right: 'R', low: 'LOW', high: 'HI' };
  const pt = xy || bedToXY(bed.code);
  if (bed.code === 'BULL' || bed.code === '25') {
    return { left: '11', right: '6', low: '3', high: '20' };
  }
  const probeLabel = (dx, dy, fallback) => {
    const px = pt.x + dx;
    const py = pt.y + dy;
    const r = Math.hypot(px, py);
    if (r > R_DOUBLE_OUT) return 'OUT';
    const b = xyToBed(px, py);
    if (!b) return 'OUT';
    if (b.code === 'BULL' || b.code === '25') return '25';
    if (b.sector !== bed.sector) return String(b.sector);
    return fallback;
  };
  const step = bed.ring === 'D' ? 0.36 : 0.30;
  return {
    left:  probeLabel(-step, 0, String(bed.sector)),
    right: probeLabel( step, 0, String(bed.sector)),
    low:   probeLabel(0, -step, 'LOW'),
    high:  probeLabel(0,  step, 'HI'),
  };
}

// Physically maps gauge needle u in [-1, 1] + subtle vertical breath v in [-1, 1] to exact 3D board coords & true bed!
export function computeAimDrop(aimBed, aimXY, u, v, cfg, allowOutsideMiss = false) {
  const au = Math.abs(u);
  const su = u < 0 ? -1 : 1;
  let zone = 'green';
  let x, y;

  if (aimBed.code === 'BULL' || aimBed.code === '25') {
    const baseAng = (aimXY && Math.hypot(aimXY.x, aimXY.y) > 0.02) ? Math.atan2(aimXY.x, aimXY.y) : 0;
    if (au <= cfg.sweet) {
      zone = 'green';
      const r = aimBed.code === 'BULL' ? (au / cfg.sweet) * (R_INNER_BULL * 0.62) : (R_INNER_BULL + R_OUTER_BULL) * 0.52;
      const a = aimBed.code === 'BULL' ? (u * 2.2) : (baseAng + u * 0.9);
      x = Math.sin(a) * r; y = Math.cos(a) * r;
    } else if (au <= cfg.amber) {
      zone = 'amber';
      const t = (au - cfg.sweet) / (cfg.amber - cfg.sweet);
      const r = aimBed.code === 'BULL' ? (R_INNER_BULL + 0.03 + t * 0.075) : (R_OUTER_BULL + 0.03 + t * 0.14);
      const a = (u < 0 ? -Math.PI / 2 : Math.PI / 2) + v * 0.55;
      x = Math.sin(a) * r; y = Math.cos(a) * r;
    } else {
      zone = 'red';
      const t = (au - cfg.amber) / (1 - cfg.amber);
      const r = 0.34 + t * 0.34;
      const a = (u < 0 ? -Math.PI / 2 : Math.PI / 2) + v * 0.72;
      x = Math.sin(a) * r; y = Math.cos(a) * r;
    }
  } else {
    const idx = SECTOR_INDEX[aimBed.sector];
    const secCenterAng = idx * (Math.PI / 10);
    const dirSign = (aimXY && aimXY.y < -0.01) ? -1 : 1;
    const rawR = aimXY ? Math.hypot(aimXY.x, aimXY.y) : 1.01;
    const baseR = aimBed.ring === 'T' ? (R_TREBLE_IN + R_TREBLE_OUT) * 0.5
      : aimBed.ring === 'D' ? (R_DOUBLE_IN + R_DOUBLE_OUT) * 0.5
      : Math.max(0.38, Math.min(1.42, rawR));
    let ang = secCenterAng;
    let r = baseR;

    if (au <= cfg.sweet) {
      zone = 'green';
      ang = secCenterAng + (u / cfg.sweet) * dirSign * 0.048;
      r = baseR + v * 0.024;
    } else if (au <= cfg.amber) {
      zone = 'amber';
      const t = (au - cfg.sweet) / (cfg.amber - cfg.sweet);
      ang = secCenterAng + su * dirSign * (0.048 + t * 0.082);
      if (aimBed.ring === 'T') {
        r = baseR + (v >= 0 ? 1 : -1) * (0.105 + t * 0.17);
      } else if (aimBed.ring === 'D') {
        if (allowOutsideMiss && t > 0.86 && v > 0.35) r = R_DOUBLE_OUT + 0.09;
        else r = R_DOUBLE_IN - (0.05 + t * 0.22);
      } else {
        r = Math.max(0.30, Math.min(1.48, baseR + v * 0.20));
      }
    } else {
      zone = 'red';
      const t = (au - cfg.amber) / (1 - cfg.amber);
      ang = secCenterAng + su * dirSign * (0.175 + t * 0.165);
      if (aimBed.ring === 'T') {
        r = baseR + (Math.abs(v) < 0.22 ? v * 0.08 : (v >= 0 ? 1 : -1) * (0.115 + t * 0.19));
      } else if (aimBed.ring === 'D') {
        if (allowOutsideMiss && t > 0.42 && v > 0.08) r = R_DOUBLE_OUT + 0.12;
        else r = Math.abs(v) < 0.22 ? baseR : (R_DOUBLE_IN - 0.12 - t * 0.18);
      } else {
        r = Math.max(0.34, Math.min(1.46, baseR + v * 0.16));
      }
    }
    if (!allowOutsideMiss) r = Math.min(r, R_DOUBLE_OUT - 0.02);
    x = Math.sin(ang) * r;
    y = Math.cos(ang) * r;
  }

  const landed = xyToBed(x, y) || { code: 'MISS', ring: 'MISS', sector: 0, value: 0, sub: 'MISS' };
  return { x, y, bed: landed, zone };
}

// Smooth Constant-Glide Aim Waveform:
// Eliminates raw Math.sin()'s 1.57x center-velocity acceleration spike across the green sweet spot,
// gliding at a steady readable pace (slope 0.636 at u=0) with zero-velocity C-infinity edge turnarounds!
export function sampleAimWave(phase) {
  return (Math.sin(phase) - 0.10 * Math.sin(3 * phase)) / 1.10;
}

// ============================================================================
// OCHE PULLBACK & RELEASE PHYSICS (Wayne Mardle + Straight to the Point Darts)
// Sequential 1-Gesture Throw (zero divided attention, real wide 5/1 misses!):
//  1. Pull down across PAUSE LINE -> locks horizontal alignment plane (5 <-> 20 <-> 1, full ±0.84 travel!)
//  2. Hold & lift on 2-Pass Mardle Release Arc -> Early = HIGH (+1), Sweet = LEVEL (0), Late = LOW (-1)
//  3. Honest visible dispersion ring + 1s Mardle/STTP diagnosis + board-plane switch friction + 3-dart rhythm!
// ============================================================================
export const OCHE_DRAW_PAUSE_THRESHOLD = 0.62;
export const OCHE_DRAW_CANCEL_THRESHOLD = 0.28;
export const OCHE_MAX_RESETS_PER_DART = 1;

// Derives tactile Oche Pullback & Release timing/sway parameters from any effective multi-axis cfg
// (automatically inherits Adaptive Auto, Practice Pace, Maths Flow, Nerves, Bev, Bed Lie & Bed Profile!)
export function ocheConfigForDifficulty(cfg = null) {
  const c = cfg || multiAxisConfigForDifficulty('adaptive', 'match', DEFAULT_ADAPTIVE_AIM.skill);
  const clamp = (v, lo, hi) => (v < lo ? lo : v > hi ? hi : v);
  const hSpd = Number.isFinite(c.horizSpeed) ? c.horizSpeed : 5.0;
  const vSpd = Number.isFinite(c.vertSpeed)  ? c.vertSpeed  : 4.8;
  return {
    // Wide enough (>=0.80) at ALL tiers to genuinely cross past the 5 & 1 wires on T20!
    swayAmp: +clamp(0.82 + (hSpd - 3.6) * 0.055, 0.78, 0.96).toFixed(4),
    // Smooth constant-glide alignment pace across 5 <-> 20 <-> 1 (calibrated to real pub/league/pro 5/1 miss rates!)
    swayFreq: +clamp(3.65 + (hSpd - 3.6) * 0.78, 3.15, 5.85).toFixed(4),
    // Single-pass vertical release duration (Pass 1 down + Pass 2 smooth rebound before Pass 3 fatigue!)
    releaseArcSec: +clamp(0.68 - (vSpd - 3.6) * 0.086, 0.44, 0.86).toFixed(4),
    pauseThreshold: OCHE_DRAW_PAUSE_THRESHOLD,
    cancelThreshold: OCHE_DRAW_CANCEL_THRESHOLD,
    steerGain: 0.74,
  };
}

// 2-Pass Mardle Release Window curve:
//  - Pass 1 (arcT 0..1): +1 (EARLY/HIGH) -> 0 (SWEET/LEVEL) -> -1 (LATE/LOW)
//  - Pass 2 (arcT 1..2): smooth rebound -1 -> 0 -> +1 (Golf Clash cadence before Pass 3 fatigue!)
// Glides 28% calmer right through the sweet release window ("feels like a big window").
export function sampleOcheReleaseV(arcT) {
  const a = Math.max(0, Number.isFinite(arcT) ? arcT : 0);
  const cycle = a % 2;
  const local = cycle <= 1 ? cycle : (2 - cycle);
  const s = 1 - 2 * local;
  return 0.72 * s + 0.28 * s * s * s;
}

// Wide smooth horizontal alignment glide across 5 <-> 20 <-> 1 (using constant-glide sampleAimWave!)
export function sampleOcheSway(elapsedSec, ocheCfg, rhythmMult = 1, seedPhase = 0) {
  const t = Math.max(0, Number.isFinite(elapsedSec) ? elapsedSec : 0);
  const f = (ocheCfg && Number.isFinite(ocheCfg.swayFreq)) ? ocheCfg.swayFreq : 2.65;
  // Rhythm calms frequency (giving a cleaner lock window) while keeping travel wide enough to cross 5/1 wires!
  const rm = Number.isFinite(rhythmMult) ? rhythmMult : 1.0;
  const amp = Math.max(0.68, Math.min(0.96, ((ocheCfg && Number.isFinite(ocheCfg.swayAmp)) ? ocheCfg.swayAmp : 0.82) * (0.90 + 0.10 * rm)));
  const phase = t * f * (0.78 + 0.22 * rm) + seedPhase;
  return amp * sampleAimWave(phase);
}

// STTP Drawback Pause quality at lift-off -> returns standard focusRes shape for grouping & corridor bounds
export function evaluateOchePause(pullNorm, arcT, rhythmBonus = null) {
  const p = Math.max(0, Math.min(1, Number.isFinite(pullNorm) ? pullNorm : 0));
  const a = Number.isFinite(arcT) ? arcT : 0;
  const rWin = (rhythmBonus && Number.isFinite(rhythmBonus.windowMult)) ? rhythmBonus.windowMult : 1.0;
  const rSig = (rhythmBonus && Number.isFinite(rhythmBonus.sigmaMult)) ? rhythmBonus.sigmaMult : 1.0;
  if (p >= OCHE_DRAW_PAUSE_THRESHOLD && a >= 0.05 && a <= 2.02) {
    const pass2Penalty = a > 1.02 ? 1.08 : 1.0;
    return {
      zone: 'green',
      label: rhythmBonus && rhythmBonus.streak >= 2
        ? 'LOCKED GROOVE'
        : rhythmBonus && rhythmBonus.streak === 1
          ? 'IN RHYTHM'
          : a > 1.02 ? 'SETTLED PAUSE' : 'CLEAN PAUSE',
      speedMult: 1.0,
      zoneMult: +(1.00 * rWin).toFixed(3),
      jitter: 0.050,
      sigmaMult: +(0.94 * rSig * pass2Penalty).toFixed(3),
    };
  }
  if (a > 2.02) {
    return {
      zone: 'red',
      label: 'OVER-HELD!',
      speedMult: 1.0,
      zoneMult: 0.78,
      jitter: 0.118,
      sigmaMult: 1.38,
    };
  }
  return {
    zone: 'amber',
    label: 'RUSHED DRAW',
    speedMult: 1.0,
    zoneMult: +(0.86 * rWin).toFixed(3),
    jitter: 0.086,
    sigmaMult: +(1.22 * rSig).toFixed(3),
  };
}

// Mardle & STTP 3-Dart Rhythm Groove evaluator:
// Rewards continuous comfortable tempo (620ms..3600ms between dart releases) without frantic mashing or stop-start pauses!
export function evaluateOcheRhythm(prevThrowAtMs = 0, nowMs = 0, prevIntervalMs = 0) {
  if (!prevThrowAtMs || !nowMs || nowMs <= prevThrowAtMs) {
    return { streak: 0, label: null, swayMult: 1.0, windowMult: 1.0, sigmaMult: 1.0, intervalMs: 0 };
  }
  const intervalMs = Math.round(nowMs - prevThrowAtMs);
  if (intervalMs < 620) {
    return { streak: 0, label: 'RUSHED', swayMult: 1.14, windowMult: 0.94, sigmaMult: 1.12, intervalMs };
  }
  if (intervalMs <= 3600) {
    if (prevIntervalMs >= 620 && prevIntervalMs <= 3600 && Math.abs(intervalMs - prevIntervalMs) <= 1250) {
      return { streak: 2, label: 'LOCKED GROOVE', swayMult: 0.80, windowMult: 1.10, sigmaMult: 0.90, intervalMs };
    }
    return { streak: 1, label: 'IN RHYTHM', swayMult: 0.88, windowMult: 1.06, sigmaMult: 0.94, intervalMs };
  }
  return { streak: 0, label: null, swayMult: 1.0, windowMult: 1.0, sigmaMult: 1.0, intervalMs };
}

// Thumb-arc deadzone steering helper (eliminates natural 12-18 deg one-handed phone thumb-curve drift!)
// First +-18px of horizontal drift during downward pull is ignored; beyond 18px allows deliberate micro-trim.
export function computeOcheThumbSteer(dxPx = 0, gain = 0.74, deadzonePx = 18) {
  if (!Number.isFinite(dxPx)) return 0;
  const dz = Math.max(0, Number.isFinite(deadzonePx) ? deadzonePx : 18);
  const absDx = Math.abs(dxPx);
  if (absDx <= dz) return 0;
  const g = Number.isFinite(gain) ? gain : 0.74;
  const eff = ((absDx - dz) / 88) * g;
  return Math.sign(dxPx) * +Math.min(0.72, eff).toFixed(4);
}

// Drawback-Speed Tempo Coupling (Wayne Mardle Rhythm + NBA 2K25):
// Your own pull-down pace into the STTP Pause Line gently sets your forward release cadence!
// Brisk pull (~150ms, Michael Smith) -> crisp 0.88x arc; calm deliberate pull (~580ms, Rob Cross) -> calmer 1.14x arc.
export function computeOcheDrawTempoMult(pullDurationMs = 320) {
  if (!Number.isFinite(pullDurationMs) || pullDurationMs <= 0) return 1.0;
  const clamped = Math.max(120, Math.min(720, pullDurationMs));
  // 120ms -> 0.87, 320ms -> 1.00, 720ms -> 1.15
  const mult = clamped <= 320
    ? 0.87 + ((clamped - 120) / 200) * 0.13
    : 1.00 + ((clamped - 320) / 400) * 0.15;
  return +Math.max(0.86, Math.min(1.16, mult)).toFixed(3);
}

// Board-Plane Switch Friction (unites @yourdarts checkout geometry with real STTP pre-shot alignment!):
// Same bed or same vertical spoke (e.g. T20->D20) preserves rhythm; big cross-board jumps need a brief settle.
export function evaluateBoardSwitchFriction(prevBed, nextBed) {
  if (!prevBed || !nextBed || prevBed.code === nextBed.code) {
    return { level: 'same', settleSec: 0, swayBoost: 0, label: null };
  }
  if (prevBed.sector && nextBed.sector && prevBed.sector === nextBed.sector) {
    return { level: 'same', settleSec: 0, swayBoost: 0, label: null };
  }
  const i1 = SECTOR_INDEX[prevBed.sector];
  const i2 = SECTOR_INDEX[nextBed.sector];
  if (i1 !== undefined && i2 !== undefined) {
    const rawDiff = Math.abs(i1 - i2);
    const stepDist = Math.min(rawDiff, 20 - rawDiff);
    if (stepDist <= 2) {
      return { level: 'near', settleSec: 0.24, swayBoost: 0.08, label: 'ADJACENT SWITCH' };
    }
    return { level: 'cross', settleSec: 0.65, swayBoost: 0.22, label: 'BOARD SWITCH · SETTLE' };
  }
  return { level: 'near', settleSec: 0.30, swayBoost: 0.10, label: 'BULL SWITCH' };
}

// Exact Honest Visible Dispersion Ring Radius (board units) — sampleDartGrouping strictly clamps inside rMax!
export function computeOcheDispersionRadius(aimBed, focusRes, cfg, horizU = 0, vertV = 0) {
  const { hSweet, vSweet } = getEffectiveCorridorBounds(cfg, focusRes);
  const centerFrac = Math.min(1.2, Math.hypot(horizU / Math.max(0.01, hSweet), vertV / Math.max(0.01, vSweet)) * 0.72);
  const centerBonus = 0.72 + 0.32 * Math.min(1, centerFrac);
  const bedMult = !aimBed ? 1.0
    : aimBed.ring === 'S' ? 0.52
    : aimBed.code === '25' ? 0.48
    : aimBed.code === 'BULL' ? 0.60
    : 1.0;
  const baseSig = (cfg.groupSigma || 0.104) * (focusRes?.sigmaMult ?? 1.0) * (cfg.jitterMult || 1.0) * centerBonus * bedMult;
  const rx = baseSig * 0.44 * 1.85;
  const ry = baseSig * 1.02 * 1.85;
  const rMax = Math.max(0.038, Math.min(0.32, ry));
  return { baseSig, rx, ry, rMax };
}

// 1-Second Mardle & STTP Post-Throw Biomechanical Diagnosis ("Why did my dart land there?")
export function diagnoseOcheThrow({ aimedBed, landedBed, horizU = 0, vertV = 0, cfg, focusRes = null, pullNorm = 1, arcT = 0.5, sides = null } = {}) {
  const bounds = getEffectiveCorridorBounds(cfg || multiAxisConfigForDifficulty('league'), focusRes);
  const hitTarget = Boolean(aimedBed && landedBed && aimedBed.code === landedBed.code);
  const leftLbl = (sides && sides.left) ? sides.left : 'LEFT';
  const rightLbl = (sides && sides.right) ? sides.right : 'RIGHT';
  if (arcT > 2.02) {
    return { tag: 'OVER-HELD · ARM TIGHT', kind: 'warn' };
  }
  if (pullNorm < OCHE_DRAW_PAUSE_THRESHOLD) {
    return { tag: 'RUSHED DRAW · EARLY HIGH', kind: 'warn' };
  }
  const hRatio = Math.abs(horizU) / Math.max(0.01, bounds.hSweet);
  const vRatio = Math.abs(vertV) / Math.max(0.01, bounds.vSweet);
  if (hitTarget && hRatio <= 1.05 && vRatio <= 1.05) {
    return { tag: focusRes && focusRes.label && focusRes.label !== 'CLEAN PAUSE' ? `${focusRes.label} · DEAD ON!` : 'CLEAN PAUSE · DEAD LEVEL', kind: 'ok' };
  }
  if (hRatio > 1.05 && hRatio >= vRatio) {
    return horizU < 0
      ? { tag: `PULLED LEFT (${leftLbl})`, kind: Math.abs(horizU) > bounds.hAmber ? 'warn' : 'cue' }
      : { tag: `DRIFTED RIGHT (${rightLbl})`, kind: Math.abs(horizU) > bounds.hAmber ? 'warn' : 'cue' };
  }
  if (vRatio > 1.05) {
    return vertV > 0
      ? { tag: 'EARLY RELEASE · HIGH', kind: 'cue' }
      : { tag: 'LATE RELEASE · LOW', kind: 'warn' };
  }
  return hitTarget
    ? { tag: 'CLEAN PAUSE · DEAD LEVEL', kind: 'ok' }
    : { tag: 'TIGHT ON THE WIRE', kind: 'cue' };
}

// True Adaptive Aiming Skill Tracker (0.0 = Relaxed Pub -> 0.5 = League -> 1.0 = Pro Stage)
export const DEFAULT_ADAPTIVE_AIM = Object.freeze({
  skill: 0.35,
  throws: 0,
  streak: 0,
});

export function getAdaptiveAimLabel(skill = DEFAULT_ADAPTIVE_AIM.skill) {
  const s = Math.max(0, Math.min(1, Number.isFinite(skill) ? skill : DEFAULT_ADAPTIVE_AIM.skill));
  if (s < 0.25) return 'AUTO · PUB';
  if (s < 0.72) return 'AUTO · LEAGUE';
  return 'AUTO · PRO';
}

export function updateAdaptiveAim(prev = null, { aimedBed = null, landedBed = null, zone = 'amber' } = {}) {
  const cur = { ...DEFAULT_ADAPTIVE_AIM, ...(prev || {}) };
  let skill = Math.max(0, Math.min(1, Number.isFinite(cur.skill) ? cur.skill : DEFAULT_ADAPTIVE_AIM.skill));
  let throws = Math.max(0, Math.round(cur.throws || 0));
  let streak = Math.max(0, Math.round(cur.streak || 0));
  // Calibrate primarily on precision rings (Trebles, Doubles & Bull) so fat-single setup darts don't inflate speed!
  if (aimedBed && (aimedBed.ring === 'T' || aimedBed.ring === 'D' || aimedBed.code === 'BULL')) {
    throws += 1;
    const hit = Boolean(landedBed && landedBed.code === aimedBed.code);
    const wide = Boolean(
      zone === 'red' ||
      !landedBed ||
      landedBed.code === 'MISS' ||
      (aimedBed.sector !== 25 && landedBed.sector !== aimedBed.sector)
    );
    if (hit) {
      streak += 1;
      skill = Math.min(1, skill + (streak >= 3 ? 0.028 : 0.024));
    } else if (wide) {
      streak = 0;
      skill = Math.max(0, skill - 0.022);
    } else {
      streak = 0;
      skill = Math.max(0, skill - 0.008);
    }
  }
  return { skill: +skill.toFixed(4), throws, streak };
}

const MULTI_AXIS_TIERS = Object.freeze({
  relaxed: Object.freeze({
    focusSpeed: 3.68, horizSpeed: 4.05, vertSpeed: 3.85,
    focusSweet: 0.144, focusAmber: 0.44,
    horizSweet: 0.116, horizAmber: 0.35,
    vertSweet:  0.124, vertAmber:  0.43,
    groupSigma: 0.106,
  }),
  league: Object.freeze({
    focusSpeed: 4.72, horizSpeed: 5.20, vertSpeed: 4.94,
    focusSweet: 0.120, focusAmber: 0.39,
    horizSweet: 0.096, horizAmber: 0.30,
    vertSweet:  0.104, vertAmber:  0.38,
    groupSigma: 0.104,
  }),
  pro: Object.freeze({
    focusSpeed: 5.75, horizSpeed: 6.32, vertSpeed: 6.02,
    focusSweet: 0.100, focusAmber: 0.34,
    horizSweet: 0.080, horizAmber: 0.25,
    vertSweet:  0.086, vertAmber:  0.32,
    groupSigma: 0.102,
  }),
});

// 2-Beat / 3-Beat Multi-Axis Aiming Configuration (calibrated against 7,200+ human-timing 501 legs)
// Practice/learning modes run calmer & wider; Match 501 & Adaptive (Auto) scale smoothly to the player's arm!
export function multiAxisConfigForDifficulty(diff = 'league', context = 'match', adaptiveSkill = DEFAULT_ADAPTIVE_AIM.skill) {
  let cfg;
  if (diff === 'adaptive') {
    const s = Math.max(0, Math.min(1, Number.isFinite(adaptiveSkill) ? adaptiveSkill : DEFAULT_ADAPTIVE_AIM.skill));
    const [a, b, t] = s <= 0.5
      ? [MULTI_AXIS_TIERS.relaxed, MULTI_AXIS_TIERS.league, s * 2]
      : [MULTI_AXIS_TIERS.league, MULTI_AXIS_TIERS.pro, (s - 0.5) * 2];
    cfg = {};
    for (const k of Object.keys(a)) {
      cfg[k] = +(a[k] + (b[k] - a[k]) * t).toFixed(4);
    }
  } else if (diff === 'relaxed') {
    cfg = { ...MULTI_AXIS_TIERS.relaxed };
  } else if (diff === 'pro') {
    cfg = { ...MULTI_AXIS_TIERS.pro };
  } else {
    cfg = { ...MULTI_AXIS_TIERS.league };
  }
  if (context === 'practice') {
    const sp = 0.78;
    const sw = 1.24;
    const am = 1.15;
    return {
      focusSpeed: +(cfg.focusSpeed * sp).toFixed(3),
      horizSpeed: +(cfg.horizSpeed * sp).toFixed(3),
      vertSpeed:  +(cfg.vertSpeed  * sp).toFixed(3),
      focusSweet: +Math.min(0.38, cfg.focusSweet * sw).toFixed(3),
      focusAmber: +Math.min(0.68, cfg.focusAmber * am).toFixed(3),
      horizSweet: +Math.min(0.34, cfg.horizSweet * sw).toFixed(3),
      horizAmber: +Math.min(0.62, cfg.horizAmber * am).toFixed(3),
      vertSweet:  +Math.min(0.36, cfg.vertSweet  * sw).toFixed(3),
      vertAmber:  +Math.min(0.66, cfg.vertAmber  * am).toFixed(3),
      groupSigma: +(cfg.groupSigma * 0.78).toFixed(4),
    };
  }
  return cfg;
}

// Beat 1 (3-Beat Mode): Overall Focus / Grip Steadiness — scales speed, corridor width & organic flight grouping!
export function evaluateFocusBeat(focusU, cfg) {
  const af = Math.abs(focusU);
  if (af <= cfg.focusSweet) {
    return { zone: 'green', label: 'LOCKED IN', speedMult: 0.90, zoneMult: 1.09, jitter: 0.042, sigmaMult: 0.85 };
  }
  if (af <= cfg.focusAmber) {
    return { zone: 'amber', label: 'LOOSE GRIP', speedMult: 1.07, zoneMult: 0.94, jitter: 0.072, sigmaMult: 1.08 };
  }
  return { zone: 'red', label: 'SNATCHED!', speedMult: 1.22, zoneMult: 0.80, jitter: 0.118, sigmaMult: 1.35 };
}

// Anisotropic Real-Dart Flight Grouping (tight horizontal line, natural vertical elevation arc):
// Strictly clamped inside computeOcheDispersionRadius().rMax so the 3D dispersion ring is 100% honest!
export function sampleDartGrouping(aimBed, focusRes, cfg, horizU = 0, vertV = 0, rng = Math.random) {
  const { baseSig, rMax } = computeOcheDispersionRadius(aimBed, focusRes, cfg, horizU, vertV);
  const gauss = () => {
    let u1 = 0;
    while (u1 <= 1e-7) u1 = rng();
    const g = Math.sqrt(-2.0 * Math.log(u1)) * Math.cos(2.0 * Math.PI * rng());
    return g < -1.85 ? -1.85 : g > 1.85 ? 1.85 : g;
  };
  let gx = gauss() * baseSig * 0.44;
  let gy = gauss() * baseSig * 1.02;
  const dist = Math.hypot(gx, gy);
  if (dist > rMax && dist > 1e-6) {
    const s = rMax / dist;
    gx *= s;
    gy *= s;
  }
  if (aimBed && (aimBed.ring === 'T' || aimBed.ring === 'D')) {
    const theta = (SECTOR_INDEX[aimBed.sector] ?? 0) * (Math.PI / 10);
    const rx = Math.sin(theta), ry = Math.cos(theta);
    const tx = Math.cos(theta), ty = -Math.sin(theta);
    return { x: rx * gy + tx * gx, y: ry * gy + ty * gx };
  }
  return { x: gx, y: gy };
}

// Cumulative Oche Flow Meter (0..100) + Bev in the Bank (0..3)
export const DEFAULT_FLOW_METER = 30;
export const MAX_BEV_BANK = 3;
export const BEV_STEADY_HAND_BUFF = Object.freeze({
  speedMult: 0.76,
  zoneMult: 1.30,
  jitterMult: 0.55,
  bpm: 70,
  label: "🍸 BEV'S STEADY HAND · 70 BPM",
});

export function createDefaultFlowBank() {
  return {
    meter: DEFAULT_FLOW_METER,
    bevTokens: 0,
    bevBankArmed: true,
    zoneHitsAtCap: 0,
    wireMissStreak: 0,
    answerMissStreak: 0,
    lastWasSlip: false,
    zoneGrace: false,
  };
}

export function flowStateFromMeter(rawMeter = DEFAULT_FLOW_METER) {
  const m = Math.max(0, Math.min(100, Math.round(Number.isFinite(rawMeter) ? rawMeter : DEFAULT_FLOW_METER)));
  if (m >= 85) {
    return {
      meter: m,
      tier: 'in_flow',
      label: 'IN THE ZONE',
      shortLabel: '⚡ ZONE',
      pill: `⚡ FLOW ${m}% · -24% SPD · +28% AIM`,
      callout: '⚡ IN THE ZONE! CALMER AIM',
      speedMult: 0.76,
      zoneMult: 1.28,
      jitterMult: 0.64,
      nerveDampen: 0.50,
      cls: 'flow-hot',
      ratio: 0.2,
    };
  }
  if (m >= 55) {
    const t = (m - 55) / 29; // 0..1 across 55..84
    const speedMult = +(0.90 - t * 0.09).toFixed(3); // 0.90 -> 0.81
    const zoneMult = +(1.12 + t * 0.10).toFixed(3);  // 1.12 -> 1.22
    const spdPct = Math.round((1 - speedMult) * 100);
    const aimPct = Math.round((zoneMult - 1) * 100);
    return {
      meter: m,
      tier: 'sharp',
      label: 'DIALLED IN',
      shortLabel: '✦ DIALLED IN',
      pill: `✦ FLOW ${m}% · -${spdPct}% SPD · +${aimPct}% AIM`,
      callout: '✦ DIALLED IN! SMOOTHER AIM',
      speedMult,
      zoneMult,
      jitterMult: +(0.86 - t * 0.10).toFixed(3),
      nerveDampen: 0.78,
      cls: 'flow-warm',
      ratio: 0.45,
    };
  }
  if (m >= 25) {
    return {
      meter: m,
      tier: 'steady',
      label: 'STEADY',
      shortLabel: 'STEADY',
      pill: `FLOW ${m}% · STEADY`,
      callout: '',
      speedMult: 1.0,
      zoneMult: 1.0,
      jitterMult: 1.0,
      nerveDampen: 1.0,
      cls: 'neutral',
      ratio: 0.65,
    };
  }
  const coldT = (25 - m) / 25; // 0..1 as meter drops 25 -> 0
  const speedMult = +(1.00 + coldT * 0.08).toFixed(3); // mild +0%..+8% (no death spiral!)
  const zoneMult = +(1.00 - coldT * 0.08).toFixed(3);  // mild -0%..-8%
  const spdPct = Math.round((speedMult - 1) * 100);
  return {
    meter: m,
    tier: 'cold',
    label: 'COLD HAND',
    shortLabel: 'COLD',
    pill: spdPct > 0 ? `❄ COLD ${m}% · +${spdPct}% SPD` : `❄ COLD ${m}%`,
    callout: '',
    speedMult,
    zoneMult,
    jitterMult: +(1.0 + coldT * 0.16).toFixed(3),
    nerveDampen: 1.06,
    cls: 'flow-cold',
    ratio: 1.05,
  };
}

export function updateFlowMeter(prevState, event = {}) {
  const prev = { ...createDefaultFlowBank(), ...(prevState || {}) };
  let meter = Math.max(0, Math.min(100, Math.round(Number.isFinite(prev.meter) ? prev.meter : DEFAULT_FLOW_METER)));
  let bevTokens = Math.max(0, Math.min(MAX_BEV_BANK, Math.round(prev.bevTokens || 0)));
  let bevBankArmed = prev.bevBankArmed !== false;
  let zoneHitsAtCap = Math.max(0, Math.round(prev.zoneHitsAtCap || 0));
  let wireMissStreak = Math.max(0, Math.round(prev.wireMissStreak || 0));
  let answerMissStreak = Math.max(0, Math.round(prev.answerMissStreak || 0));
  let lastWasSlip = !!prev.lastWasSlip;
  let zoneGrace = !!prev.zoneGrace;

  const prevTier = flowStateFromMeter(meter).tier;
  let delta = 0;
  let clutchSaved = false;
  let zoneGraceUsed = false;

  if (event.type === 'answer_ok') {
    wireMissStreak = 0;
    answerMissStreak = 0;
    const streak = Math.max(1, event.streak || 1);
    const ratio = Number.isFinite(event.ratio) ? event.ratio : 0.55;
    const wrongCount = Math.max(0, event.wrongCount || 0);
    if (event.usedHint) {
      delta = 3;
    } else if (event.usedAssist) {
      delta = 6 + Math.min(3, Math.floor(streak / 2)); // +6..+9
    } else if (wrongCount === 0 && ratio <= 0.35) {
      delta = 20 + Math.min(8, (streak - 1) * 2); // +20..+28 (Zone@3, 100%+Bev1@4)
    } else if (wrongCount === 0 && ratio <= 0.65) {
      delta = 11 + Math.min(5, streak - 1); // +11..+16 (Zone@5, Bev1@6)
    } else if (wrongCount === 0) {
      delta = 7 + Math.min(3, Math.floor(streak / 2)); // +7..+10 (Zone@7, Bev1@8)
    } else {
      delta = Math.max(4, (ratio <= 0.65 ? 10 : 7) - wrongCount * 3);
    }
    if (prev.lastWasSlip && !event.usedHint && wrongCount === 0) {
      delta += 14;
      clutchSaved = true;
    }
    lastWasSlip = false;
  } else if (event.type === 'answer_miss') {
    answerMissStreak += 1;
    lastWasSlip = true;
    if (event.timedOut) {
      delta = -(11 + Math.min(8, (answerMissStreak - 1) * 4)); // -11, -15, -19
    } else {
      delta = -(9 + Math.min(12, (answerMissStreak - 1) * 5)); // -9, -14, -19, -21
    }
  } else if (event.type === 'throw_hit') {
    wireMissStreak = 0;
    delta = event.quality === 'clutch' ? 12 : 4;
    if (prev.lastWasSlip) {
      delta += 14;
      clutchSaved = true;
    }
    lastWasSlip = false;
  } else if (event.type === 'wire_miss') {
    wireMissStreak += 1;
    lastWasSlip = true;
    if (event.severity === 'bust') {
      delta = -18;
    } else if (event.severity === 'outside') {
      delta = -(7 + Math.min(10, (wireMissStreak - 1) * 4)); // -7, -11, -15, -17
    } else if (zoneGrace && meter >= 85) {
      // 1-Dart Zone Grace shields a single minor inner wire miss while in Zone!
      zoneGrace = false;
      zoneGraceUsed = true;
      const clamped = Math.max(85, meter - 3);
      delta = clamped - meter;
    } else {
      delta = -(4 + Math.min(8, (wireMissStreak - 1) * 3));  // -4, -7, -10, -12
    }
  }

  meter = Math.max(0, Math.min(100, meter + delta));
  let bankedBevEarned = false;

  if (meter < 75) {
    bevBankArmed = true;
    zoneHitsAtCap = 0;
  } else if (meter >= 100 && (event.type === 'answer_ok' || event.type === 'throw_hit')) {
    if (bevBankArmed && bevTokens < MAX_BEV_BANK) {
      bevTokens += 1;
      bevBankArmed = false;
      zoneHitsAtCap = 0;
      bankedBevEarned = true;
    } else if (!bevBankArmed && bevTokens < MAX_BEV_BANK) {
      zoneHitsAtCap += 1;
      if (zoneHitsAtCap >= 4) {
        bevTokens += 1;
        zoneHitsAtCap = 0;
        bankedBevEarned = true;
      }
    }
  }

  const flow = flowStateFromMeter(meter);
  const crossedZone = prevTier !== 'in_flow' && flow.tier === 'in_flow';
  if (crossedZone) {
    zoneGrace = true;
  } else if (meter < 85) {
    zoneGrace = false;
  }

  return {
    meter,
    bevTokens,
    bevBankArmed,
    zoneHitsAtCap,
    wireMissStreak,
    answerMissStreak,
    lastWasSlip,
    zoneGrace,
    zoneGraceUsed,
    clutchSaved,
    delta,
    bankedBevEarned,
    crossedZone,
    flow,
  };
}

// Legacy per-turn helper preserved for sim/smoke compatibility
export const DEFAULT_MATH_FLOW = Object.freeze({
  ...flowStateFromMeter(DEFAULT_FLOW_METER),
  pill: '',
});

export function computeMathFlowModifier(ratio, { wrongCount = 0, usedHint = false, timedOut = false } = {}) {
  const baseRatio = Math.max(0, Number.isFinite(ratio) ? ratio : 0.5);
  const penalty = (wrongCount * 0.18) + (usedHint ? 0.16 : 0);
  const effRatio = timedOut ? Math.max(1.06, baseRatio + penalty) : (baseRatio + penalty);

  if (effRatio <= 0.30) {
    return {
      tier: 'in_flow',
      label: 'IN FLOW',
      pill: '⚡ FLOW · -24% SPD · +28% AIM',
      callout: '⚡ IN FLOW! EASIER AIM',
      speedMult: 0.76,
      zoneMult: 1.28,
      jitterMult: 0.64,
      nerveDampen: 0.50,
      cls: 'flow-hot',
      ratio: effRatio,
    };
  }
  if (effRatio <= 0.55) {
    return {
      tier: 'sharp',
      label: 'SHARP RHYTHM',
      pill: '✦ SHARP · -14% SPD · +16% AIM',
      callout: '✦ SHARP MATHS! SMOOTH AIM',
      speedMult: 0.86,
      zoneMult: 1.16,
      jitterMult: 0.82,
      nerveDampen: 0.78,
      cls: 'flow-warm',
      ratio: effRatio,
    };
  }
  if (effRatio <= 0.85) {
    return {
      tier: 'steady',
      label: 'STEADY',
      pill: 'STEADY PACE',
      callout: '',
      speedMult: 1.0,
      zoneMult: 1.0,
      jitterMult: 1.0,
      nerveDampen: 1.0,
      cls: 'neutral',
      ratio: effRatio,
    };
  }
  if (effRatio <= 1.00) {
    return {
      tier: 'rushed',
      label: 'OFF RHYTHM',
      pill: '⏱ SLOW · +5% SPD',
      callout: '⏱ OFF RHYTHM · SLIGHTLY TIGHTER',
      speedMult: 1.05,
      zoneMult: 0.94,
      jitterMult: 1.10,
      nerveDampen: 1.04,
      cls: 'flow-slow',
      ratio: effRatio,
    };
  }
  return {
    tier: 'cold',
    label: 'RATTLED!',
    pill: '🔔 RATTLED · +8% SPD',
    callout: '🔔 CLOCK EXCEEDED! STEADY UP',
    speedMult: 1.08,
    zoneMult: 0.92,
    jitterMult: 1.18,
    nerveDampen: 1.06,
    cls: 'flow-cold',
    ratio: effRatio,
  };
}

// Apply Flow + Match Nerves + Bev Steady Hand with hard caps so bars NEVER turn into an unhittable blur!
export function applyMathFlowToConfig(cfg, flow = DEFAULT_MATH_FLOW, { nerves = null, bevActive = false } = {}) {
  const f = flow || DEFAULT_MATH_FLOW;
  let sm = f.speedMult || 1.0;
  let zm = f.zoneMult || 1.0;
  let jm = f.jitterMult || 1.0;

  if (bevActive) {
    sm *= BEV_STEADY_HAND_BUFF.speedMult;
    zm *= BEV_STEADY_HAND_BUFF.zoneMult;
    jm *= BEV_STEADY_HAND_BUFF.jitterMult;
  } else if (nerves && nerves.active) {
    const damp = nerves.calmed ? 1.0 : (f.nerveDampen ?? 1.0);
    const nSm = nerves.calmed ? (nerves.speedMult || 0.94) : (1 + ((nerves.speedMult || 1.0) - 1) * damp);
    const nZm = nerves.calmed ? (nerves.zoneMult || 1.06) : (1 - (1 - (nerves.zoneMult || 1.0)) * damp);
    sm *= nSm;
    zm *= nZm;
  }

  // Hard anti-death-spiral bounds!
  sm = Math.max(0.56, Math.min(1.32, sm));
  zm = Math.max(0.74, Math.min(1.65, zm));
  jm = Math.max(0.35, Math.min(1.35, jm));

  const clampPair = (sw, am) => {
    const nSw = Math.max(0.065, Math.min(0.42, sw * zm));
    const nAm = Math.max(nSw + 0.11, Math.min(0.76, am * zm));
    return [+nSw.toFixed(4), +nAm.toFixed(4)];
  };
  const [focusSweet, focusAmber] = clampPair(cfg.focusSweet, cfg.focusAmber);
  const [horizSweet, horizAmber] = clampPair(cfg.horizSweet, cfg.horizAmber);
  const [vertSweet,  vertAmber]  = clampPair(cfg.vertSweet,  cfg.vertAmber);
  return {
    focusSpeed: +(cfg.focusSpeed * sm).toFixed(3),
    horizSpeed: +(cfg.horizSpeed * sm).toFixed(3),
    vertSpeed:  +(cfg.vertSpeed  * sm).toFixed(3),
    focusSweet, focusAmber,
    horizSweet, horizAmber,
    vertSweet,  vertAmber,
    jitterMult: +jm.toFixed(3),
    groupSigma: cfg.groupSigma ?? 0.104,
  };
}

// Shared single-source-of-truth corridor clamps for BOTH visual gauge bars and drop physics
export function getEffectiveCorridorBounds(cfg, focusRes = null) {
  const mult = (focusRes && Number.isFinite(focusRes.zoneMult)) ? focusRes.zoneMult : 1.0;
  return {
    hSweet: Math.min(0.45, cfg.horizSweet * mult),
    hAmber: Math.min(0.72, cfg.horizAmber * mult),
    vSweet: Math.min(0.45, cfg.vertSweet  * mult),
    vAmber: Math.min(0.72, cfg.vertAmber  * mult),
  };
}

// Bed-Aware Aiming Profile:
// - Fat Outer Singles feel genuinely wide & calm; Inner Singles feel safer than Trebles/Doubles
// - All 20 Doubles & all 20 Trebles share consistent 360-degree hit fairness (eliminating diagonal D16/D18/T18 penalties)
// - Outer Bull (25) & Inner Bull (BULL 50) scale cleanly to their true board geometry
export function applyBedAimProfile(cfg, aimBed, aimXY = null) {
  if (!cfg || !aimBed) return cfg;
  const out = { ...cfg };
  let sp = 1.0, fSw = 1.0, hSw = 1.0, vSw = 1.0, am = 1.0, jm = 1.0;

  if (aimBed.ring === 'S') {
    const r = aimXY ? Math.hypot(aimXY.x, aimXY.y) : 1.325;
    const isInner = aimBed.sub === 'IS' || r < R_TREBLE_IN;
    sp  = isInner ? 0.90 : 0.84;
    fSw = isInner ? 1.18 : 1.28;
    hSw = isInner ? 1.35 : 1.56;
    vSw = isInner ? 1.35 : 1.56;
    am  = isInner ? 1.18 : 1.26;
    jm  = 0.76;
  } else if (aimBed.code === 'BULL') {
    sp  = 1.01;
    fSw = 0.94;
    hSw = 0.98;
    vSw = 0.98;
    am  = 0.98;
    jm  = 0.82;
  } else if (aimBed.code === '25') {
    sp  = 0.96;
    fSw = 1.06;
    hSw = 1.10;
    vSw = 1.10;
    am  = 1.04;
    jm  = 0.84;
  } else if (aimBed.ring === 'T' || aimBed.ring === 'D') {
    const idx = SECTOR_INDEX[aimBed.sector] ?? 0;
    const theta = idx * (Math.PI / 10);
    const absSin = Math.abs(Math.sin(theta));
    const absCos = Math.abs(Math.cos(theta));
    const diag = Math.abs(Math.sin(2 * theta)); // 0 at cardinal, ~0.59 at 18/72 deg, ~0.95 at 36/54 deg
    const isDiagBand = diag > 0.75;
    const isNearCard = diag > 0.20 && diag <= 0.75;
    let diagBoost = 1.0;
    if (aimBed.ring === 'D') {
      diagBoost = isDiagBand ? 1.17 : isNearCard ? 1.12 : 1.0;
    } else {
      diagBoost = isDiagBand ? 1.20 : 1.0;
    }
    if (absCos >= absSin) {
      // Top/bottom bed: horizontal is wider arc, vertical is thin radial ring
      hSw = (1 + (1 - diag) * 0.14) * diagBoost;
      vSw = diagBoost;
    } else {
      // Side bed: vertical is wider arc, horizontal is thin radial ring
      hSw = diagBoost;
      vSw = (1 + (1 - diag) * 0.14) * diagBoost;
    }
    am = 1 + (isDiagBand ? 0.06 : (isNearCard && aimBed.ring === 'D') ? 0.06 : 0);
  }

  const clampPair = (sw, amb) => {
    const nSw = Math.max(0.065, Math.min(0.42, sw));
    const nAm = Math.max(nSw + 0.11, Math.min(0.72, amb));
    return [+nSw.toFixed(4), +nAm.toFixed(4)];
  };
  const [focusSweet, focusAmber] = clampPair(cfg.focusSweet * fSw, cfg.focusAmber * am);
  const [horizSweet, horizAmber] = clampPair(cfg.horizSweet * hSw, cfg.horizAmber * am);
  const [vertSweet,  vertAmber]  = clampPair(cfg.vertSweet  * vSw, cfg.vertAmber  * am);
  out.focusSpeed = +(cfg.focusSpeed * sp).toFixed(3);
  out.horizSpeed = +(cfg.horizSpeed * sp).toFixed(3);
  out.vertSpeed  = +(cfg.vertSpeed  * sp).toFixed(3);
  out.focusSweet = focusSweet;
  out.focusAmber = focusAmber;
  out.horizSweet = horizSweet;
  out.horizAmber = horizAmber;
  out.vertSweet  = vertSweet;
  out.vertAmber  = vertAmber;
  out.jitterMult = +((cfg.jitterMult ?? 1.0) * jm).toFixed(3);
  return out;
}

// Pure 2D True Screen-Space Multi-Axis Drop:
// Beat 2 (horizU in [-1, 1]) ALWAYS moves Screen Left (-X) <-> Right (+X),
// Beat 3 (vertV in [-1, 1]) ALWAYS moves Screen Down (-Y, LOW) <-> Up (+Y, HI) at EVERY sector 1..20 & Bull!
export function computeMultiAxisDrop(aimBed, aimXY, focusRes, horizU, vertV, cfg, allowOutsideMiss = false, jitterXY = null) {
  const f = focusRes || { zone: 'amber', speedMult: 1.0, zoneMult: 1.0, jitter: 0.04 };
  const { hSweet, hAmber, vSweet, vAmber } = getEffectiveCorridorBounds(cfg, f);

  const au = Math.abs(horizU);
  const av = Math.abs(vertV);
  let x, y;

  if (aimBed.code === 'BULL') {
    const mapBull = (u, sw, am) => {
      const a = Math.abs(u), s = u < 0 ? -1 : 1;
      // Diagonal Green+Green corner stays strictly inside R_INNER_BULL (0.054 * sqrt(2) = 0.0764 < 0.09)
      if (a <= sw) return (u / Math.max(0.01, sw)) * (R_INNER_BULL * 0.60);
      if (a <= am) {
        const t = (a - sw) / Math.max(0.01, am - sw);
        return s * (R_INNER_BULL + 0.015 + t * (R_OUTER_BULL - R_INNER_BULL - 0.025));
      }
      const t = (a - am) / Math.max(0.01, 1 - am);
      return s * (R_OUTER_BULL + 0.06 + t * 0.45);
    };
    x = mapBull(horizU, hSweet, hAmber);
    y = mapBull(vertV, vSweet, vAmber);
  } else if (aimBed.code === '25') {
    // Anchor strictly on the midpoint of the Outer Bull annulus (r = 0.15) along the aimed angle:
    // Green+Green corner offset <= 0.036*sqrt(2) = 0.0509 < 0.06 half-width -> 100% guaranteed 25 (never accidental BULL)!
    const ang = (aimXY && Math.hypot(aimXY.x, aimXY.y) > 0.01) ? Math.atan2(aimXY.x, aimXY.y) : 0;
    const rMid = (R_INNER_BULL + R_OUTER_BULL) * 0.5;
    const bx = Math.sin(ang) * rMid;
    const by = Math.cos(ang) * rMid;
    const map25 = (u, sw, am) => {
      const a = Math.abs(u), s = u < 0 ? -1 : 1;
      if (a <= sw) return (u / Math.max(0.01, sw)) * 0.036;
      if (a <= am) {
        const t = (a - sw) / Math.max(0.01, am - sw);
        return s * (0.056 + t * 0.115);
      }
      const t = (a - am) / Math.max(0.01, 1 - am);
      return s * (0.19 + t * 0.44);
    };
    x = bx + map25(horizU, hSweet, hAmber);
    y = by + map25(vertV, vSweet, vAmber);
  } else {
    const idx = SECTOR_INDEX[aimBed.sector];
    const theta = idx * (Math.PI / 10);
    const absSin = Math.abs(Math.sin(theta));
    const absCos = Math.abs(Math.cos(theta));
    let baseX, baseY, edgeX, edgeY;
    let hitsRingX = false, hitsRingY = false;
    let primaryRingX = false, primaryRingY = false;
    let diagAmt = 0;

    if (aimBed.ring === 'T' || aimBed.ring === 'D') {
      const baseR = aimBed.ring === 'T' ? (R_TREBLE_IN + R_TREBLE_OUT) * 0.5 : (R_DOUBLE_IN + R_DOUBLE_OUT) * 0.5;
      baseX = Math.sin(theta) * baseR;
      baseY = Math.cos(theta) * baseR;
      const hR = 0.078; // half thickness of T (0.16) and D (0.16) rings
      const hT = baseR * (Math.PI / 20); // half angular arc width to spider wire
      const dRingX = hR / Math.max(0.08, absSin);
      const dSecX  = hT / Math.max(0.08, absCos);
      const dRingY = hR / Math.max(0.08, absCos);
      const dSecY  = hT / Math.max(0.08, absSin);
      hitsRingX = dRingX <= dSecX;
      hitsRingY = dRingY <= dSecY;
      primaryRingX = absSin > absCos;
      primaryRingY = absCos >= absSin;
      diagAmt = Math.abs(Math.sin(2 * theta));
      edgeX = Math.min(dRingX, dSecX);
      edgeY = Math.min(dRingY, dSecY);
    } else {
      // Singles: compute real distance to nearest radial wire & spider wire so Green/Amber never falsely clip T/D or neighbor!
      const rawR = aimXY ? Math.hypot(aimXY.x, aimXY.y) : 1.325;
      const isInner = aimBed.sub === 'IS' || rawR < R_TREBLE_IN;
      const minR = isInner ? R_OUTER_BULL + 0.09 : R_TREBLE_OUT + 0.09;
      const maxR = isInner ? R_TREBLE_IN - 0.09  : R_DOUBLE_IN - 0.09;
      const safeR = Math.max(minR, Math.min(maxR, rawR));
      let finalAng = theta;
      if (aimXY) {
        const clickAng = Math.atan2(aimXY.x, aimXY.y);
        let da = clickAng - theta;
        while (da > Math.PI) da -= 2 * Math.PI;
        while (da < -Math.PI) da += 2 * Math.PI;
        finalAng = theta + Math.max(-Math.PI / 36, Math.min(Math.PI / 36, da));
      }
      baseX = Math.sin(finalAng) * safeR;
      baseY = Math.cos(finalAng) * safeR;
      const hR = isInner
        ? Math.min(safeR - R_OUTER_BULL, R_TREBLE_IN - safeR) * 0.84
        : Math.min(safeR - R_TREBLE_OUT, R_DOUBLE_IN - safeR) * 0.84;
      const wedgeR = Math.max(R_OUTER_BULL + 0.04, safeR - (isInner ? 0.12 : 0.06));
      const hT = wedgeR * (Math.PI / 20) * 0.76;
      const dRingX = hR / Math.max(0.08, absSin);
      const dSecX  = hT / Math.max(0.08, absCos);
      const dRingY = hR / Math.max(0.08, absCos);
      const dSecY  = hT / Math.max(0.08, absSin);
      edgeX = Math.min(dRingX, dSecX);
      edgeY = Math.min(dRingY, dSecY);
    }

    const mapScreenAxis = (val, sw, am, edge, hitsRing, isPrimaryRing) => {
      const a = Math.abs(val);
      const s = val < 0 ? -1 : 1;
      if (a <= sw) {
        // Safely inside bed even at diagonal 18-deg D1/D5 Green+Green corners!
        return (val / Math.max(0.01, sw)) * (edge * 0.58);
      }
      const secAmberTop = hitsRing ? (edge * (0.96 + diagAmt * 0.40) + diagAmt * 0.05) : (edge * 0.96);
      if (a <= am) {
        const t = (a - sw) / Math.max(0.01, am - sw);
        if (isPrimaryRing) {
          // Primary radial wire axis (Vertical on T20/D20, Horizontal on D6/D11/D16): kisses just past the wire then ramps cleanly into single/outside!
          return s * (edge * 1.05 + 0.042 + t * 0.16);
        }
        if (hitsRing) {
          // Diagonal secondary axis (e.g. Vertical on D16, Horizontal on D18): smooth ramp — early amber stays tight inside, late amber crosses wire!
          return s * (edge * 0.58 + t * (secAmberTop - edge * 0.58));
        }
        // Sector-wire or Single axis: smooth ramp hugging comfortably inside the wire
        return s * (edge * (0.58 + t * 0.38));
      }
      // Red zone: strictly monotonic continuation across spider wire into neighboring sector or outside wire!
      const amberEnd = isPrimaryRing ? (edge * 1.05 + 0.042 + 0.16) : secAmberTop;
      const t = (a - am) / Math.max(0.01, 1 - am);
      const redStart = Math.max(amberEnd + 0.02, edge * 1.14, 0.15);
      const redSpan = (!hitsRing && aimBed.ring === 'D') ? 0.20 : 0.32;
      return s * (redStart + t * redSpan);
    };

    const dx = mapScreenAxis(horizU, hSweet, hAmber, edgeX, hitsRingX, primaryRingX);
    const dy = mapScreenAxis(vertV, vSweet, vAmber, edgeY, hitsRingY, primaryRingY);
    x = baseX + dx;
    y = baseY + dy;

    if (!allowOutsideMiss) {
      const rr = Math.hypot(x, y);
      if (rr > R_DOUBLE_OUT - 0.02) {
        const sc = (R_DOUBLE_OUT - 0.02) / rr;
        x *= sc; y *= sc;
      }
    }
  }

  const preJitterOutsideWire = aimBed.ring === 'D' && allowOutsideMiss && Math.hypot(x, y) > R_DOUBLE_OUT;

  if (jitterXY) {
    x += jitterXY.x;
    y += jitterXY.y;
    if (!allowOutsideMiss) {
      const rr = Math.hypot(x, y);
      if (rr > R_DOUBLE_OUT - 0.02) {
        const sc = (R_DOUBLE_OUT - 0.02) / rr;
        x *= sc; y *= sc;
      }
    } else if (preJitterOutsideWire) {
      // Honest Double-Out physics: if the gauge release missed outside the outer wire (e.g. HI on Tops),
      // random grip jitter must NEVER pull a missed shot back inside the double to award a fake checkout!
      const rr = Math.hypot(x, y);
      if (rr <= R_DOUBLE_OUT + 0.012 && rr > 0.001) {
        const sc = (R_DOUBLE_OUT + 0.015) / rr;
        x *= sc; y *= sc;
      }
    }
  }

  const landed = xyToBed(x, y) || { code: 'MISS', ring: 'MISS', sector: 0, value: 0, sub: 'MISS' };
  const horizZone = au <= hSweet ? 'green' : au <= hAmber ? 'amber' : 'red';
  const vertZone = av <= vSweet ? 'green' : av <= vAmber ? 'amber' : 'red';
  const zone = landed.code === aimBed.code
    ? 'green'
    : (landed.code === 'MISS' || (aimBed.sector !== 25 && landed.sector !== aimBed.sector))
      ? 'red'
      : 'amber';

  return { x, y, bed: landed, zone, horizZone, vertZone, hSweet, hAmber, vSweet, vAmber };
}

/* ============================================================================
   TARGET-SECTOR ADDING COMBOS (20, 19, 18, 17, 16, 15 + ±1/±2 STRAYS, D, MISS, 25/BULL)
   ============================================================================ */
export const SECTOR_COMBO_TARGETS = [20, 19, 18, 17, 16, 15];

export function getSectorSpreadMap(sec) {
  const idx = SECTOR_INDEX[sec];
  if (idx === undefined) {
    return { center: 20, adj: [5, 1], wild: [12, 18] };
  }
  return {
    center: sec,
    adj: [SECTORS[(idx + 19) % 20], SECTORS[(idx + 1) % 20]],
    wild: [SECTORS[(idx + 18) % 20], SECTORS[(idx + 2) % 20]],
  };
}

export function generateSectorComboDart(targetSector = 20, rng = Math.random, opts = {}) {
  const map = getSectorSpreadMap(targetSector);
  const hr = rng();
  let landedSec = map.center;
  let spread = 'target';
  if (hr < 0.54) {
    landedSec = map.center;
    spread = 'target';
  } else if (hr < 0.88) {
    landedSec = rng() < 0.5 ? map.adj[0] : map.adj[1];
    spread = 'adj';
  } else {
    landedSec = rng() < 0.5 ? map.wild[0] : map.wild[1];
    spread = 'wild';
  }

  const vr = rng();
  const allowMiss = opts.allowMiss !== false;
  const idx = SECTOR_INDEX[landedSec] ?? 0;
  const theta = idx * (Math.PI / 10) + (rng() - 0.5) * 0.11;

  // 1. Way too high -> Off the board (MISS = 0, stuck cleanly in black surround!)
  if (allowMiss && vr < 0.048) {
    const r = R_DOUBLE_OUT + 0.15 + rng() * 0.13;
    return {
      code: 'MISS', ring: 'MISS', sector: 0, value: 0,
      x: Math.sin(theta) * r, y: Math.cos(theta) * r, spread: 'miss',
    };
  }
  // 2. Way too low -> Outer Bull (25) or Inner Bullseye (50)!
  if (vr < 0.105) {
    const isBull = vr >= 0.088;
    const code = isBull ? 'BULL' : '25';
    const r = isBull ? rng() * (R_INNER_BULL * 0.65) : (R_INNER_BULL + 0.025 + rng() * (R_OUTER_BULL - R_INNER_BULL - 0.045));
    const a = (SECTOR_INDEX[targetSector] ?? 0) * (Math.PI / 10) + (rng() - 0.5) * 0.9;
    return {
      code, ring: code, sector: 25, value: isBull ? 50 : 25,
      x: Math.sin(a) * r, y: Math.cos(a) * r, spread: 'bull',
    };
  }
  // 3. Too high -> Double ring (D20, D5, D1, D12, D18...)!
  if (vr < 0.175) {
    const code = 'D' + landedSec;
    const r = R_DOUBLE_IN + 0.03 + rng() * (R_DOUBLE_OUT - R_DOUBLE_IN - 0.06);
    return {
      code, ring: 'D', sector: landedSec, value: landedSec * 2,
      x: Math.sin(theta) * r, y: Math.cos(theta) * r, spread,
    };
  }
  // 4. Treble ring (weighted higher on center target, realistic strays on ±1 and ±2!)
  const trebleCut = spread === 'target' ? 0.52 : spread === 'adj' ? 0.40 : 0.33;
  if (vr < trebleCut) {
    const code = 'T' + landedSec;
    const r = R_TREBLE_IN + 0.025 + rng() * (R_TREBLE_OUT - R_TREBLE_IN - 0.05);
    return {
      code, ring: 'T', sector: landedSec, value: landedSec * 3,
      x: Math.sin(theta) * r, y: Math.cos(theta) * r, spread,
    };
  }
  // 5. Fat Single (Outer or Inner single bed!)
  const code = 'S' + landedSec;
  const isInner = rng() < 0.38;
  const r = isInner
    ? (R_OUTER_BULL + 0.14 + rng() * (R_TREBLE_IN - R_OUTER_BULL - 0.24))
    : (R_TREBLE_OUT + 0.09 + rng() * (R_DOUBLE_IN - R_TREBLE_OUT - 0.18));
  return {
    code, ring: 'S', sector: landedSec, value: landedSec,
    x: Math.sin(theta) * r, y: Math.cos(theta) * r, spread,
  };
}

export function generateSectorComboVisit(targetSector = 20, opts = {}) {
  const rng = opts.rng || Math.random;
  const sec = SECTOR_COMBO_TARGETS.includes(targetSector) ? targetSector : 20;
  const spreadMap = getSectorSpreadMap(sec);
  const picked = [];
  let missCount = 0;
  for (let i = 0; i < 3; i++) {
    const d = generateSectorComboDart(sec, rng, { allowMiss: missCount < 1 });
    if (d.code === 'MISS') missCount++;
    picked.push(d);
  }
  // Guarantee at least 1 dart hits target or ±1 neighbor so every combo genuinely trains that target!
  const coreSet = new Set([spreadMap.center, ...spreadMap.adj]);
  if (!picked.some(d => coreSet.has(d.sector))) {
    const anchor = generateSectorComboDart(sec, () => rng() * 0.52, { allowMiss: false });
    picked[0] = anchor;
  }
  const darts = picked.map(d => d.code);
  const fanned = layoutVisitDartCoords(darts, { rng });
  const dartCoords = picked.map((d, i) => (
    d.code === 'MISS' || fanned[i].clusterSize === 1
      ? { code: d.code, x: d.x, y: d.y, yawBias: 0, spread: d.spread }
      : { code: d.code, x: fanned[i].x, y: fanned[i].y, yawBias: fanned[i].yawBias, spread: d.spread }
  ));
  const snap = buildCroupierSnap(darts);
  return {
    id: `SC_${sec}_${darts.join('_')}`,
    targetSector: sec,
    spreadMap,
    darts,
    dartCoords,
    total: snap.total,
    oddIdx: snap.oddIdx,
    shapeTag: snap.shapeTag,
    cue: snap.cue,
  };
}

// High-to-Low Cover-Shot Switch Routes: 65% classic 20->19->18, 25% odd-17 variants, 10% lower 19->18->17
export const SWITCH_COMBO_ROUTES = [
  { id: 'SW_20_19_18', route: [20, 19, 18], weight: 0.65, label: '20 → 19 → 18' },
  { id: 'SW_20_19_17', route: [20, 19, 17], weight: 0.15, label: '20 → 19 → 17' },
  { id: 'SW_20_18_17', route: [20, 18, 17], weight: 0.10, label: '20 → 18 → 17' },
  { id: 'SW_19_18_17', route: [19, 18, 17], weight: 0.10, label: '19 → 18 → 17' },
];

export function pickSwitchComboRoute(rng = Math.random) {
  const r = rng();
  let acc = 0;
  for (const item of SWITCH_COMBO_ROUTES) {
    acc += item.weight;
    if (r <= acc) return { ...item, route: item.route.slice() };
  }
  const fallback = SWITCH_COMBO_ROUTES[0];
  return { ...fallback, route: fallback.route.slice() };
}

export function generateSwitchComboVisit(opts = {}) {
  const rng = opts.rng || Math.random;
  const spec = opts.route
    ? { id: `SW_${opts.route.join('_')}`, route: opts.route.slice(), label: opts.route.join(' → ') }
    : pickSwitchComboRoute(rng);
  const picked = [];
  let missCount = 0;
  for (let i = 0; i < 3; i++) {
    const targetSec = spec.route[i] ?? 20;
    const d = generateSectorComboDart(targetSec, rng, { allowMiss: missCount < 1 });
    if (d.code === 'MISS') missCount++;
    picked.push({ ...d, aimedSector: targetSec });
  }
  // Guarantee at least 1 dart lands cleanly on its aimed sector or ±1 wire neighbor
  if (!picked.some(d => {
    const m = getSectorSpreadMap(d.aimedSector);
    return d.sector === m.center || m.adj.includes(d.sector);
  })) {
    const anchor = generateSectorComboDart(spec.route[0], () => rng() * 0.50, { allowMiss: false });
    picked[0] = { ...anchor, aimedSector: spec.route[0] };
  }
  const darts = picked.map(d => d.code);
  const fanned = layoutVisitDartCoords(darts, { rng });
  const dartCoords = picked.map((d, i) => (
    d.code === 'MISS' || fanned[i].clusterSize === 1
      ? { code: d.code, x: d.x, y: d.y, yawBias: 0, spread: d.spread, aimedSector: d.aimedSector }
      : { code: d.code, x: fanned[i].x, y: fanned[i].y, yawBias: fanned[i].yawBias, spread: d.spread, aimedSector: d.aimedSector }
  ));
  const snap = buildCroupierSnap(darts);
  return {
    id: `SW_${spec.route.join('_')}_${darts.join('_')}`,
    isSwitch: true,
    route: spec.route,
    routeLabel: spec.label,
    targetSector: spec.route[0],
    spreadMap: getSectorSpreadMap(spec.route[0]),
    darts,
    dartCoords,
    total: snap.total,
    oddIdx: snap.oddIdx,
    shapeTag: snap.shapeTag,
    cue: snap.cue,
  };
}

// Wide-Dispersion Multi-Axis Drop for Target-Sector Combos "You Throw" Mode:
// Green hits aimed bed; Amber slips into Single/±1 wire; Red sweeps into ±1/±2 wild neighbors, high Double/MISS, and low 25/BULL!
export function computeSectorComboThrowDrop(aimBed, aimXY, focusRes, horizU, vertV, cfg, jitterXY = null) {
  const f = focusRes || { zone: 'amber', speedMult: 1.0, zoneMult: 1.0, jitter: 0.04 };
  const hSweet = Math.min(0.42, cfg.horizSweet * f.zoneMult);
  const hAmber = Math.min(0.68, cfg.horizAmber * f.zoneMult);
  const vSweet = Math.min(0.42, cfg.vertSweet * f.zoneMult);
  const vAmber = Math.min(0.68, cfg.vertAmber * f.zoneMult);

  const au = Math.abs(horizU);
  const av = Math.abs(vertV);

  if (aimBed.code === 'BULL' || aimBed.code === '25') {
    return computeMultiAxisDrop(aimBed, aimXY, f, horizU, vertV, cfg, true, jitterXY);
  }

  const idx = SECTOR_INDEX[aimBed.sector] ?? 0;
  const baseTheta = idx * (Math.PI / 10);
  const baseR = aimBed.ring === 'T' ? (R_TREBLE_IN + R_TREBLE_OUT) * 0.5
    : aimBed.ring === 'D' ? (R_DOUBLE_IN + R_DOUBLE_OUT) * 0.5
    : Math.max(0.45, Math.min(1.42, aimXY ? Math.hypot(aimXY.x, aimXY.y) : 1.01));

  // Project screen-space (horizU, vertV) onto local outward radial & clockwise tangential axes
  const sinT = Math.sin(baseTheta);
  const cosT = Math.cos(baseTheta);
  const rawRad = horizU * sinT + vertV * cosT;   // + = outward (high / Double / off-board MISS), - = inward (low / 25 / BULL)
  const rawTan = horizU * cosT - vertV * sinT;   // + = clockwise (+1, +2 sectors), - = counter-clockwise (-1, -2 sectors)

  const radSw = Math.max(0.18, Math.abs(sinT) * hSweet + Math.abs(cosT) * vSweet);
  const radAm = Math.max(radSw + 0.14, Math.min(0.72, Math.abs(sinT) * hAmber + Math.abs(cosT) * vAmber));
  const tanSw = Math.max(0.18, Math.abs(cosT) * hSweet + Math.abs(sinT) * vSweet);
  const tanAm = Math.max(tanSw + 0.14, Math.min(0.72, Math.abs(cosT) * hAmber + Math.abs(sinT) * vAmber));

  // 1. Radial mapping: Green = inside aimed ring; Amber = fat single; Red outward = Double -> MISS; Red inward = Inner Single -> 25 -> BULL!
  let finalR = baseR;
  const ar = Math.abs(rawRad);
  const sr = rawRad < 0 ? -1 : 1;
  if (ar <= radSw) {
    finalR = baseR + (rawRad / Math.max(0.01, radSw)) * 0.052;
  } else if (ar <= radAm) {
    const t = (ar - radSw) / Math.max(0.01, radAm - radSw);
    finalR = baseR + sr * (0.095 + t * 0.34);
  } else {
    const t = Math.min(1.0, (ar - radAm) / Math.max(0.01, 1.0 - radAm));
    if (sr > 0) {
      // First 62% of outer red sweeps cleanly through the Double ring; outer 38% flies off-board (MISS = 0)!
      finalR = t < 0.62
        ? (R_DOUBLE_IN + 0.01 + (t / 0.62) * (R_DOUBLE_OUT - R_DOUBLE_IN - 0.02))
        : (R_DOUBLE_OUT + 0.07 + ((t - 0.62) / 0.38) * 0.20);
    } else {
      const startIn = Math.min(baseR - 0.44, 0.56);
      finalR = Math.max(0.02, startIn - t * (startIn - 0.025));
    }
  }

  // 2. Tangential mapping: Green = center slice; Amber = ±1 wire edge; Red = ±1 wire neighbor -> ±2 wild neighbor!
  const halfSlice = Math.PI / 20;
  let dTheta = 0;
  const at = Math.abs(rawTan);
  const st = rawTan < 0 ? -1 : 1;
  if (at <= tanSw) {
    dTheta = (rawTan / Math.max(0.01, tanSw)) * (halfSlice * 0.52);
  } else if (at <= tanAm) {
    const t = (at - tanSw) / Math.max(0.01, tanAm - tanSw);
    dTheta = st * halfSlice * (0.52 + t * 0.43);
  } else {
    const t = Math.min(1.0, (at - tanAm) / Math.max(0.01, 1.0 - tanAm));
    dTheta = st * halfSlice * (1.12 + t * 3.45);
  }

  const finalTheta = baseTheta + dTheta;
  let x = Math.sin(finalTheta) * finalR;
  let y = Math.cos(finalTheta) * finalR;
  if (jitterXY) {
    x += jitterXY.x * 1.15;
    y += jitterXY.y * 1.15;
  }
  const landed = xyToBed(x, y) || { code: 'MISS', ring: 'MISS', sector: 0, value: 0, sub: 'MISS' };
  const horizZone = au <= hSweet ? 'green' : au <= hAmber ? 'amber' : 'red';
  const vertZone = av <= vSweet ? 'green' : av <= vAmber ? 'amber' : 'red';
  const zone = landed.code === aimBed.code
    ? 'green'
    : (landed.code === 'MISS' || (aimBed.sector !== 25 && landed.sector !== aimBed.sector))
      ? 'red'
      : 'amber';
  return { x, y, bed: landed, zone, horizZone, vertZone, hSweet, hAmber, vSweet, vAmber };
}

export function isCheckoutable1Dart(score) {
  return score === 50 || (score >= 2 && score <= 40 && score % 2 === 0);
}

export function isCheckoutable2Dart(score) {
  return score >= 2 && score <= 110 && !TWO_DART_BOGEYS.has(score);
}

export function isCheckoutable3Dart(score) {
  return score >= 2 && score <= 170 && !BOGEY_NUMBERS.has(score);
}

export function resolve501Dart(remBefore, visitStartScore, landedBed) {
  const newRem = remBefore - landedBed.value;
  const isWin = newRem === 0 && (landedBed.ring === 'D' || landedBed.ring === 'BULL');
  const isBust = newRem < 0 || newRem === 1 || (newRem === 0 && !isWin);
  return {
    newRem: isBust ? visitStartScore : newRem,
    rawRem: newRem,
    isWin,
    isBust,
  };
}

// Unified 301 / 301 Double In / 501 match dart resolver
export function resolveMatchDart(score, landedBed, { doubleIn = false, isIn = true, visitStartScore = score } = {}) {
  const bed = typeof landedBed === 'string' ? parseBedCode(landedBed) : (landedBed || parseBedCode('MISS'));
  const isDoubleBed = bed.ring === 'D' || bed.ring === 'BULL';

  if (doubleIn && !isIn) {
    if (!isDoubleBed) {
      return {
        newScore: score,
        doubledIn: false,
        doubledOut: false,
        bust: false,
        ignoredNotIn: true,
        scoredValue: 0,
        status: 'not_in',
      };
    }
    const res = resolve501Dart(score, visitStartScore, bed);
    return {
      newScore: res.newRem,
      doubledIn: true,
      doubledOut: res.isWin,
      bust: res.isBust,
      ignoredNotIn: false,
      scoredValue: res.isBust ? 0 : bed.value,
      status: res.isWin ? 'checkout' : res.isBust ? 'bust' : 'doubled_in',
    };
  }

  const res = resolve501Dart(score, visitStartScore, bed);
  return {
    newScore: res.newRem,
    doubledIn: false,
    doubledOut: res.isWin,
    bust: res.isBust,
    ignoredNotIn: false,
    scoredValue: res.isBust ? 0 : bed.value,
    status: res.isWin ? 'checkout' : res.isBust ? 'bust' : (bed.value > 0 ? 'scored' : 'miss'),
  };
}

export function clamp301Dart(startScore, visitTotalSoFar, landedBed, pt, rng = Math.random) {
  const maxAllowed = Math.max(1, startScore - visitTotalSoFar - 32);
  if (landedBed.value <= maxAllowed) return { landed: landedBed, pt };
  const safeSec = Math.max(1, Math.min(20, Math.floor(maxAllowed)));
  const safeCode = 'S' + safeSec;
  return {
    landed: { code: safeCode, ring: 'S', sector: safeSec, value: safeSec, sub: 'OS' },
    pt: bedToXY(safeCode, { jitter: 0.06, rng }),
  };
}

// Shared exact 1-dart setup table for 62..70 (never leaves odd numbers or awkward odd doubles!)
export function getOneDartSetup62to70(rem) {
  const map = {
    62: { bed: 'T10', leave: 32, leaveLabel: 'D16 (32)', alts: [['S20']], why: 'T10 (30) leaves fat D16 (32) and single S10 leaves 52!' },
    63: { bed: 'T9',  leave: 36, leaveLabel: 'D18 (36)', alts: [['T13'], ['S13']], why: 'T9 (27) leaves fat D18 (36) — or T13 leaves D12 (24)!' },
    64: { bed: 'T16', leave: 16, leaveLabel: 'D8 (16)',  alts: [['T8']],  why: 'T16 (48) leaves D8 (16) and S16 leaves 48 (or T8 leaves D20)!' },
    65: { bed: '25',  leave: 40, leaveLabel: 'D20 (40)', alts: [['T11'], ['T15']], why: 'Outer Bull (25) leaves Tops (40) cleanly — or T11 leaves D16 (32)!' },
    66: { bed: 'T10', leave: 36, leaveLabel: 'D18 (36)', alts: [['S20']], why: 'T10 (30) leaves crisp D18 (36) and single S10 leaves 56!' },
    67: { bed: 'T9',  leave: 40, leaveLabel: 'D20 (40)', alts: [['T17']], why: 'T9 (27) leaves Tops (40) cleanly — or T17 leaves D8 (16)!' },
    68: { bed: 'T16', leave: 20, leaveLabel: 'D10 (20)', alts: [['T20']], why: 'T16 (48) leaves D10 (20) — or T20 leaves D4 (8)!' },
    69: { bed: 'T11', leave: 36, leaveLabel: 'D18 (36)', alts: [['T15']], why: 'T11 (33) leaves fat D18 (36) — or T15 leaves D12 (24)!' },
    70: { bed: 'T10', leave: 40, leaveLabel: 'D20 (40)', alts: [['T18']], why: 'T10 (30) leaves Tops (40) — or T18 leaves D8 (16)!' },
  };
  return map[rem] || { bed: 'S20', leave: rem - 20, leaveLabel: String(rem - 20), alts: [], why: `S20 drops cleanly to ${rem - 20}!` };
}

export function isBogeyWatchScore(rem) {
  return rem >= 179 && rem <= 189 && BOGEY_NUMBERS.has(rem - 20);
}

export function getBogeyCoverInfo(rem) {
  const teenNum = rem === 179 ? 19 : (rem - 170);
  const targetLeave = rem === 179 ? 160 : 170;
  return { single: `S${teenNum}`, teenNum, targetLeave, bogeyIfS20: rem - 20 };
}

// Live Oche Light Board-Management & Pro EV Auditor for Match Night (501 / 301)
export function audit501Decision(rem, dartsLeft, aimedBed, rivalScore, rivalName = 'Big Dave', favDouble = 'D20', opts = {}) {
  const leaves = rem - aimedBed.value;
  const cleanDoubles = new Set([40, 36, 32, 28, 24, 20, 16, 12, 8]);
  const routingMode = (opts && opts.routingMode === 'pro_ev') ? 'pro_ev' : 'shortcuts';
  const skillTier = (opts && ['pub', 'county', 'pro'].includes(opts.skillTier)) ? opts.skillTier : 'county';

  // 0. Statistically Proven Pro EV Opener Recognition (Never punish a verified MDP-optimal play; praise in Pro EV mode!)
  const proEvHit = isProEvOptimalOpener(rem, dartsLeft, aimedBed.code, skillTier);
  if (proEvHit && proEvHit.card && proEvHit.stats && (proEvHit.stats.gainPp >= 0.8 || (proEvHit.card.stats.pro && proEvHit.card.stats.pro.gainPp >= 1.2))) {
    const isProOnlyEdge = proEvHit.stats.gainPp < 0.8;
    const shownStats = isProOnlyEdge ? proEvHit.card.stats.pro : proEvHit.stats;
    const tierNote = isProOnlyEdge ? 'Tour Pro' : (skillTier === 'pub' ? 'Pub' : skillTier === 'pro' ? 'Pro' : 'County');
    // In Pro EV mode (or when the Pro EV play would otherwise be flagged as an alt/miss), reward it directly!
    if (routingMode === 'pro_ev' || !isCheckoutable1Dart(leaves) || aimedBed.ring === 'D' || aimedBed.code === 'BULL' || aimedBed.code === '25' || rem > 170) {
      return {
        grade: 'great',
        tag: 'PRO EV',
        proEv: { card: proEvHit.card, stats: shownStats, tier: skillTier },
        msg: `Elite Pro EV (${tierNote})! ${aimedBed.code} on ${rem} (${dartsLeft}d) lifts checkout EV from ${shownStats.shortcutPct}% -> ${shownStats.proPct}% (+${shownStats.gainPp} pp) — ${proEvHit.card.principle}!`,
      };
    }
  }

  // 0b. In Advanced Pro Analytics Mode (`routingMode === 'pro_ev'`), gently coach high-leverage EV upgrades when the player uses the simpler Mental Shortcut!
  if (routingMode === 'pro_ev') {
    const evComp = getProEvComparison(rem, dartsLeft, skillTier, aimedBed.code);
    if (evComp && evComp.isUpgrade && evComp.upgradeCard && aimedBed.code === evComp.upgradeCard.shortcutBed && evComp.gainPp >= 1.2) {
      const u = evComp.upgradeCard;
      return {
        grade: 'alt',
        tag: 'PRO EV UPGRADE',
        proEv: evComp,
        msg: `Clean Mental Shortcut (${evComp.shortcutPct}%), mate — Pro EV upgrade: ${u.proRoute} lifts ${rem} (${dartsLeft}d) to ${evComp.optimalPct}% (+${evComp.gainPp} pp)!`,
      };
    }
  }

  // 1. Bogey Danger Band on Dart 3 (ONLY the 7 scores where S20 leaves a bogey: 179,182,183,185,186,188,189!)
  if (dartsLeft === 1 && isBogeyWatchScore(rem)) {
    const covInfo = getBogeyCoverInfo(rem);
    if (rem === 188 && (aimedBed.code === '25' || aimedBed.code === 'BULL')) {
      return { grade: 'bad', tag: 'BOGEY TRAP', trapDrift: '25', demoId: 'kev_bogey_stat',
        msg: 'Never throw 25 on 188 — leaves bogey 163! Throw Teen Cover S18 -> 170!' };
    }
    if (BOGEY_NUMBERS.has(leaves)) {
      return { grade: 'bad', tag: 'BOGEY LEFT', demoId: 'kev_bogey_stat',
        msg: `${aimedBed.code} on ${rem} leaves dead bogey ${leaves}! Throw Teen Cover ${covInfo.single} -> ${covInfo.targetLeave}!` };
    }
    // Check single-miss risk when aiming a Treble on a bogey-watch score (e.g. T20 on 188 risks S20 -> 168 bogey!)
    if (aimedBed.ring === 'T' && BOGEY_NUMBERS.has(rem - aimedBed.sector)) {
      const missBogey = rem - aimedBed.sector;
      return { grade: 'bad', tag: 'BOGEY TRAP', trapDrift: `S${aimedBed.sector}`, demoId: 'kev_bogey_stat',
        msg: `Risky ${aimedBed.code} on ${rem}! Missing into S${aimedBed.sector} leaves dead bogey ${missBogey} — play safe Teen Cover ${covInfo.single} -> ${covInfo.targetLeave}!` };
    }
    if (leaves <= 170 && leaves >= 100 && !BOGEY_NUMBERS.has(leaves)) {
      return { grade: 'great', tag: 'BOGEY COVER',
        msg: `Textbook Bogey Cover! ${aimedBed.code} on ${rem} leaves checkoutable ${leaves}!` };
    }
    return null;
  }

  // 2. Ton-Plus Opening Treble & Splash-Trap Audit (101..170 with 3 darts)
  if (dartsLeft === 3 && rem >= 101 && rem <= 170 && !BOGEY_NUMBERS.has(rem)) {
    const tp = TON_PLUS_BY_SCORE[rem];
    const ba = BOARD_AUDIT_101_109.find(x => x.score === rem) || null;
    if (tp && tp.traps && tp.traps[aimedBed.code]) {
      const tr = tp.traps[aimedBed.code];
      return { grade: 'bad', tag: 'SPLASH TRAP', trapDrift: tr.drift, demoId: 'kev_tip_board_audit', msg: tr.why };
    }
    if (ba && ba.traps && ba.traps[aimedBed.code]) {
      const tr = ba.traps[aimedBed.code];
      return { grade: 'bad', tag: 'SPLASH TRAP', trapDrift: tr.drift, demoId: 'kev_tip_board_audit', msg: tr.why };
    }
    if ((tp && tp.open.includes(aimedBed.code)) || (ba && ba.winners.includes(aimedBed.code))) {
      return { grade: 'great', tag: tp?.fdiBridge ? 'FDI BRIDGE' : 'SMART OPENER',
        msg: `Class opening treble! ${aimedBed.code} on ${rem}${tp?.fdiBridge ? ' sets up a 25/30/35 FDI!' : ' dodges splash traps!'}` };
    }
    const twoDartOk = leaves >= 2 && leaves <= 110 && !TWO_DART_BOGEYS.has(leaves);
    if (twoDartOk && (aimedBed.ring === 'T' || aimedBed.code === 'BULL')) {
      if (tp && tp.open && tp.open.length) {
        const tradeoff = explainAltRouteTradeoff({
          score: rem,
          chosenBed: aimedBed.code,
          proRoute: [tp.open[0]],
          proCue: tp.cue || '',
          favDouble,
          mode: 'tonplus',
        });
        return { grade: 'alt', tag: 'ALT OPENER', tradeoff, msg: tradeoff.kevLine };
      }
      return { grade: 'great', tag: 'SOLID ROUTE', msg: `Clean opener — ${aimedBed.code} leaves ${leaves} (2-dart out)!` };
    }
    if (tp) {
      return { grade: 'bad', tag: 'ROUTE LEAK', demoId: 'kev_rule40_43',
        msg: `${aimedBed.code} on ${rem} leaves ${leaves} — open with ${tp.open.join(' or ')} to bridge into a 2-dart finish!` };
    }
    if (!twoDartOk) {
      return { grade: 'bad', tag: 'ROUTE LEAK', demoId: 'kev_rule40_43',
        msg: `3 darts on ${rem}: ${aimedBed.code} leaves ${leaves} (not a 2-dart out!) — open on T20/T19/T18!` };
    }
    return null;
  }

  // 2b. 2-Dart Bull Finishes (101, 104, 107, 110 with 2 darts left)
  if (dartsLeft === 2 && rem >= 101 && rem <= 110) {
    const g = G44_BY_SCORE[rem];
    if (g) {
      if (aimedBed.code === g.route[0]) {
        return { grade: 'great', tag: 'BULL STAIRCASE',
          msg: `Spot on! 2 darts on ${rem}: ${g.route[0]} leaves Bull (50) for the checkout!` };
      }
      if (isCheckoutable1Dart(leaves)) {
        const tradeoff = explainAltRouteTradeoff({
          score: rem,
          chosenBed: aimedBed.code,
          proRoute: g.route,
          proCue: g.cue || '',
          favDouble,
          mode: 'g44',
        });
        return { grade: 'alt', tag: 'ALT FINISH', tradeoff, msg: tradeoff.kevLine };
      }
      return { grade: 'bad', tag: 'MISSED 2-DART OUT', demoId: 'kev_tip_g44_greens',
        msg: `2 darts left on ${rem}! ${aimedBed.code} leaves ${leaves} (no 1-dart out!) — open on ${g.route[0]} -> ${g.route[1]}!` };
    }
    return null;
  }

  // 3. 1-Dart FDI Abandonment (62..70 with ONLY 1 dart left)
  if (dartsLeft === 1 && rem >= 62 && rem <= 70) {
    const fdi = getFdiRule(rem);
    const rec = getOneDartSetup62to70(rem);
    if (cleanDoubles.has(leaves) && aimedBed.ring !== 'D') {
      return { grade: 'great', tag: '1-DART SWITCH',
        msg: `Sharp 1-dart switch! ${aimedBed.code} on ${rem} leaves clean D${leaves / 2} (${leaves}) when you return!` };
    }
    if (fdi && aimedBed.code === fdi.treble) {
      return { grade: 'bad', tag: 'FDI HABIT', demoId: 'kev_tip_sods',
        msg: `1 dart left on ${rem} — bin the 2-dart FDI (${fdi.treble})! Play ${rec.bed} -> ${rec.leaveLabel} for a fat double!` };
    }
    if (leaves >= 1 && leaves <= 40 && leaves % 2 === 1) {
      return { grade: 'bad', tag: 'ODD LEAVE', demoId: 'kev_tip_sods',
        msg: `1 dart left on ${rem}: ${aimedBed.code} leaves odd ${leaves} (not a double!) — play ${rec.bed} -> ${rec.leaveLabel}!` };
    }
    return null;
  }

  // 3b. 99 (The ONLY 2-digit 3-dart checkout!)
  if (dartsLeft === 3 && rem === 99) {
    if (['T19', 'T20'].includes(aimedBed.code)) {
      return { grade: 'great', tag: '99 OPENER',
        msg: `Class 3-dart opener on 99! ${aimedBed.code} leaves ${leaves} (clean single + double)!` };
    }
    if (leaves >= 39 && leaves <= 60 && aimedBed.ring === 'T') {
      return { grade: 'alt', tag: 'ALT 99',
        msg: `${aimedBed.code} works (leaves ${leaves}, single + double), though T20 (-> 39) or T19 (-> 42, S19 -> 80!) gives better cover!` };
    }
    if (aimedBed.code === 'BULL') {
      return { grade: 'alt', tag: 'ALT 99',
        msg: `Bull leaves 49 (S9 -> D20), though T20 (-> 39) or T19 (-> 42) is the pro 3-dart opener!` };
    }
    return { grade: 'bad', tag: '99 SETUP LEAK', demoId: 'kev_tip_board_audit',
      msg: `99 is the only two-digit 3-dart score! ${aimedBed.code} leaves ${leaves} (still needs a treble!) — open on T20 (-> 39) or T19 (-> 42)!` };
  }

  // 4. Golden 44 Checkout Check (61..100, excl. 99, with 2 or 3 darts in hand)
  if (dartsLeft >= 2 && rem >= 61 && rem <= 100 && rem !== 99) {
    const g = G44_BY_SCORE[rem];
    if (g) {
      if (aimedBed.code === g.route[0]) {
        const fdi = getFdiRule(rem);
        const isFdiMatch = !!(fdi && aimedBed.code === fdi.treble);
        return { grade: 'great', tag: isFdiMatch ? `RULE OF ${fdi.sum}` : 'GOLDEN 44',
          msg: isFdiMatch
            ? `Textbook ${fdi.decade} Rule of ${fdi.sum}! ${fdi.treble} -> ${fdi.dbl}!`
            : `Smart Golden 44 play (${aimedBed.code} -> ${g.route[1]} on ${rem})!` };
      }
      const oneDartOut = isCheckoutable1Dart(leaves);
      if (oneDartOut) {
        const tradeoff = explainAltRouteTradeoff({
          score: rem,
          chosenBed: aimedBed.code,
          proRoute: g.route,
          proCue: g.cue || '',
          favDouble,
          mode: 'g44',
        });
        return { grade: 'alt', tag: 'ALT FINISH', tradeoff, msg: tradeoff.kevLine };
      }
      if (!oneDartOut) {
        const fdi = getFdiRule(rem);
        return { grade: 'bad', tag: 'MISSED ROUTE', demoId: fdi ? `kev_rule_${fdi.sum}` : 'kev_tip_red5',
          msg: `${dartsLeft} darts on ${rem}: ${aimedBed.code} leaves ${leaves} (no 1-dart double!). Play ${g.route[0]} -> ${g.route[1]}!` };
      }
    }
    return null;
  }

  // 4b. Score 60 (S20 -> D20; NEVER aim T20 which busts!)
  if (rem === 60) {
    if (aimedBed.code === 'S20') {
      return { grade: 'great', tag: 'CLEAN SETUP',
        msg: 'Crisp S20 on 60 — leaves Tops (D20)!' };
    }
    if (leaves < 2 || (leaves === 0 && aimedBed.ring !== 'D' && aimedBed.ring !== 'BULL')) {
      return { grade: 'bad', tag: 'BUST AIM', demoId: 'kev_tip_g44_greens',
        msg: `Never aim ${aimedBed.code} on 60 — that's a bust! Aim high in fat S20 to leave Tops (D20)!` };
    }
    if (leaves % 2 === 1 || leaves > 40) {
      return { grade: 'bad', tag: 'MISSED ROUTE', demoId: 'kev_tip_g44_greens',
        msg: `${aimedBed.code} on 60 leaves ${leaves} (no 1-dart double!) — play fat S20 -> D20!` };
    }
    return { grade: 'alt', tag: 'ALT SETUP',
      msg: `${aimedBed.code} leaves D${leaves / 2} (${leaves}), though fat S20 -> D20 (Tops) is standard on 60!` };
  }

  // 5. Rival Pressure & Safety on 50 (2+ darts in hand)
  if (rem === 50 && dartsLeft >= 2) {
    if (leaves < 0 || leaves === 1 || (leaves === 0 && aimedBed.code !== 'BULL')) {
      return { grade: 'bad', tag: 'BUST AIM', demoId: 'kev_tip_safe_wedge',
        msg: `Aiming ${aimedBed.code} on 50 busts your visit! Play S18 -> D16, S10 -> D20, or T10 -> D10!` };
    }
    if (rivalScore <= 100 && aimedBed.code === 'BULL') {
      return { grade: 'great', tag: 'RIVAL PRESSURE',
        msg: `Ice cold! ${rivalName}'s sitting on ${rivalScore} — right call going straight at the Bull!` };
    }
    if (rivalScore > 170 && aimedBed.code === 'BULL') {
      return { grade: 'bad', tag: 'UNNEEDED RISK', demoId: 'kev_tip_safe_wedge',
        msg: `Easy tiger! ${rivalName}'s back on ${rivalScore} — play T10/S10 -> D10/D20 or S18 -> D16 instead of tiny Bull!` };
    }
    if (rivalScore > 170 && ['S18', 'S10', 'S14', 'S16', 'S12', 'T10'].includes(aimedBed.code)) {
      return { grade: 'great', tag: 'PUB SMART',
        msg: `Tidy match management! ${rivalName}'s back on ${rivalScore}, easy setup for a fat double!` };
    }
    if (leaves % 2 === 1 || leaves > 40) {
      return { grade: 'bad', tag: 'ODD LEAVE', demoId: 'kev_tip_safe_wedge',
        msg: `${aimedBed.code} on 50 leaves ${leaves} (no 1-dart double!) — play S18 -> D16 or S10 -> D20!` };
    }
    return null;
  }

  // 6. Below-60 Setup (41..59, excl. 50 — covers BOTH 2+ darts and Dart-3 setup!)
  if (rem >= 41 && rem <= 59 && rem !== 50) {
    if ([41, 45, 49].includes(rem) && (aimedBed.code === '25' || aimedBed.code === 'BULL')) {
      const pref = preferredDoubleSetup(rem, favDouble);
      const fixTip = pref ? `${pref.single} -> ${pref.targetD}` : (rem === 41 ? 'S9 -> D16' : rem === 45 ? 'S13 -> D16' : 'S17 -> D16');
      return { grade: 'bad', tag: 'NO-25 TRAP', trapDrift: 'BULL', demoId: 'kev_tip_safe_wedge',
        msg: `Never aim 25 on ${rem} — slipping into Bull (50) busts your visit! Play ${fixTip} safely instead!` };
    }
    if (aimedBed.ring === 'S' && cleanDoubles.has(leaves)) {
      return { grade: 'great', tag: 'CLEAN SETUP',
        msg: `Crisp Below-60 setup! ${aimedBed.code} leaves D${leaves / 2} (${leaves})!` };
    }
    if (leaves >= 2 && leaves <= 40 && leaves % 2 === 0 && (aimedBed.ring !== 'S' || !cleanDoubles.has(leaves))) {
      const pref = preferredDoubleSetup(rem, favDouble);
      const proRoute = pref ? [pref.single, pref.targetD] : ['S' + (rem - 32), 'D16'];
      const tradeoff = explainAltRouteTradeoff({
        score: rem,
        chosenBed: aimedBed.code,
        proRoute,
        proCue: pref ? pref.cue : '',
        favDouble,
        mode: 'below60',
      });
      return { grade: 'alt', tag: 'ALT SETUP', tradeoff, msg: tradeoff.kevLine };
    }
    if (leaves % 2 === 1 || leaves < 2 || leaves > 40) {
      const pref = preferredDoubleSetup(rem, favDouble);
      const prefTip = pref ? `${pref.single} -> ${pref.targetD} (${pref.formulaTag})` : 'D16 (-2) or D18 (+4)';
      return { grade: 'bad', tag: 'ODD LEAVE', demoId: 'kev_tip_below60',
        msg: `Suboptimal setup — ${aimedBed.code} on ${rem} leaves ${leaves < 2 ? 'a bust' : leaves > 40 ? `${leaves} (not a 1-dart double!)` : `odd ${leaves}`}! Try ${prefTip}!` };
    }
    return null;
  }

  // 7. Direct Double-Out (2..40 even or 50 with 1 dart left)
  if (isCheckoutable1Dart(rem)) {
    const outBed = rem === 50 ? 'BULL' : 'D' + (rem / 2);
    if (aimedBed.code === outBed) {
      return { grade: 'great', tag: 'DOUBLE OUT', msg: `Right at ${outBed} for the leg!` };
    }
    if (leaves < 0 || leaves === 1 || (leaves === 0 && aimedBed.code !== outBed) || leaves % 2 === 1) {
      return { grade: 'bad', tag: 'BUST / ODD', demoId: 'kev_memorise_doubles_heart',
        msg: `Missed a 1-dart finish! On ${rem}, ${aimedBed.code} leaves ${leaves < 2 ? 'a bust' : `odd ${leaves}`} — fire straight at ${outBed}!` };
    }
    if (rem <= 40 && aimedBed.ring === 'D' && aimedBed.code !== outBed) {
      return { grade: 'bad', tag: 'WRONG DOUBLE', demoId: 'kev_memorise_doubles_heart',
        msg: `Wrong double! You're on ${rem} (${outBed}), not ${aimedBed.value} — fire straight at ${outBed} for the leg!` };
    }
    if (rem === 50 && dartsLeft === 1) {
      return { grade: 'bad', tag: 'SKIPPED BULL', demoId: 'kev_tip_safe_wedge',
        msg: `Final dart on 50 — fire straight at Bullseye (50) for the checkout!` };
    }
    if (rem <= 40 && cleanDoubles.has(rem) && aimedBed.ring !== 'D') {
      return { grade: 'bad', tag: 'SKIPPED DOUBLE', demoId: 'kev_memorise_doubles_heart',
        msg: `Don't split a fat double! You're already sitting on ${outBed} (${rem}) — go straight at ${outBed} for the leg!` };
    }
  }

  // 8. Odd Scores 3..39 (must turn even without busting!)
  if (rem >= 3 && rem <= 39 && rem % 2 === 1) {
    if (leaves < 2 || leaves % 2 === 1) {
      const pref = preferredDoubleSetup(rem, favDouble);
      const fixTip = pref ? `${pref.single} -> ${pref.targetD}` : `S1 -> D${(rem - 1) / 2}`;
      return { grade: 'bad', tag: 'ODD SETUP', demoId: 'kev_tip_board0',
        msg: `${aimedBed.code} on odd ${rem} leaves ${leaves < 2 ? 'a bust' : `odd ${leaves}`}! Throw an odd single like ${fixTip} to leave a clean double!` };
    }
  }
  return null;
}

/* ============================================================================
   PHASE 6: @yourdarts PREFERRED DOUBLE, 3D BED LIE, WIRE BIAS, OCHE PREP,
   5-TREBLE BOARD AUDIT & 170-DOWN WALK-DOWN GAUNTLET
   ============================================================================ */

export const FAV_DOUBLES = ['D20', 'D16', 'D18'];

export function preferredDoubleSetup(score, favDouble = 'D20') {
  const fav = FAV_DOUBLES.includes(favDouble) ? favDouble : 'D20';
  if (score < 3 || score > 59 || score === 50 || isCheckoutable1Dart(score)) return null;

  // D16 player (-2 rule, valid 33..52)
  if (fav === 'D16') {
    if (score >= 33 && score <= 52) {
      const s = score - 32;
      const band = score <= 41 ? 'lower half (33-41)' : score <= 51 ? 'upper half (42-51)' : 'D16 ceiling (52)';
      return {
        score, favDouble: fav, targetD: 'D16', single: 'S' + s, singleVal: s,
        formulaTag: 'D16 (-2)', isFallback: false, aimHigh: s === 20,
        cue: `D16 (-2) · ${band}: ${score % 10} - 2 -> S${s} leaves D16 (32)!`,
      };
    }
    if (score > 52) {
      const s = score - 40;
      return {
        score, favDouble: fav, targetD: 'D20', single: 'S' + s, singleVal: s,
        formulaTag: 'D16 CAP -> D20', isFallback: true, aimHigh: false,
        cue: `${score} exceeds D16 ceiling (52)! Read off 40 -> S${s} leaves D20 (40)!`,
      };
    }
    // Below 33: All the 8s (+4) to D8 (17..31) or All the 4s (+2) to D4 (9..15)
    if (score >= 17) {
      const s = score - 16;
      return {
        score, favDouble: fav, targetD: 'D8', single: 'S' + s, singleVal: s,
        formulaTag: 'D8 (+4)', isFallback: false, aimHigh: false,
        cue: `All the 8s (+4): S${s} leaves D8 (16) on your 16s/8s side!`,
      };
    }
    if (score >= 9) {
      const s = score - 8;
      return {
        score, favDouble: fav, targetD: 'D4', single: 'S' + s, singleVal: s,
        formulaTag: 'D4 (+2)', isFallback: false, aimHigh: false,
        cue: `All the 4s (+2): S${s} leaves D4 (8)!`,
      };
    }
    const dVal = score > 4 ? 4 : 2;
    const s = score - dVal;
    return {
      score, favDouble: fav, targetD: 'D' + (dVal / 2), single: 'S' + s, singleVal: s,
      formulaTag: `CLEAN D${dVal / 2}`, isFallback: false, aimHigh: false,
      cue: `S${s} leaves D${dVal / 2} (${dVal})!`,
    };
  }

  // D18 player (+4 rule, valid 37..56)
  if (fav === 'D18') {
    if (score >= 37 && score <= 56) {
      const s = score - 36;
      const band = score <= 45 ? 'lower half (37-45)' : score <= 55 ? 'upper half (46-55)' : 'D18 ceiling (56)';
      const warn42 = score === 42 ? ' (S6, NOT S16!)' : '';
      return {
        score, favDouble: fav, targetD: 'D18', single: 'S' + s, singleVal: s,
        formulaTag: 'D18 (+4)', isFallback: false, aimHigh: s === 20,
        cue: `D18 (+4) · ${band}: ${score % 10} + 4 -> S${s}${warn42} leaves D18 (36)!`,
      };
    }
    if (score > 56) {
      const s = score - 40;
      return {
        score, favDouble: fav, targetD: 'D20', single: 'S' + s, singleVal: s,
        formulaTag: 'D18 CAP -> D20', isFallback: true, aimHigh: false,
        cue: `${score} exceeds D18 ceiling (56)! Read off 40 -> S${s} leaves D20 (40)!`,
      };
    }
    if (score >= 19) {
      const s = score - 18;
      return {
        score, favDouble: fav, targetD: 'D9', single: 'S' + s, singleVal: s,
        formulaTag: 'D18/D9', isFallback: false, aimHigh: false,
        cue: score >= 21 && score <= 35 && (score - 16) <= 19
          ? `S${score - 16} leaves fat D8 (16) [or S${s} -> D9]`
          : `S${s} leaves D9 (18)!`,
      };
    }
    const dVal = score > 8 ? 8 : score > 4 ? 4 : 2;
    const s = score - dVal;
    return {
      score, favDouble: fav, targetD: 'D' + (dVal / 2), single: 'S' + s, singleVal: s,
      formulaTag: `D${dVal / 2}`, isFallback: false, aimHigh: false,
      cue: `S${s} leaves D${dVal / 2} (${dVal})!`,
    };
  }

  // D20 player (Read straight off 40 for 41..59, Read off 20 for 21..39, D8/D4 below)
  if (score >= 41) {
    const s = score - 40;
    return {
      score, favDouble: fav, targetD: 'D20', single: 'S' + s, singleVal: s,
      formulaTag: 'READ OFF 40', isFallback: false, aimHigh: false,
      cue: score === 46
        ? 'D20 (10/6 Pizza Wedge!): S6 -> D20 (or S10 -> D18, T6 -> D14)!'
        : `Read off 40: S${s} leaves Tops D20 (40)!`,
    };
  }
  if (score >= 21) {
    const s = score - 20;
    return {
      score, favDouble: fav, targetD: 'D10', single: 'S' + s, singleVal: s,
      formulaTag: 'READ OFF 20', isFallback: false, aimHigh: false,
      cue: `Read off 20: S${s} leaves D10 (20) on your 20s/10s side!`,
    };
  }
  const dVal = score > 8 ? 8 : score > 4 ? 4 : 2;
  const s = score - dVal;
  return {
    score, favDouble: fav, targetD: 'D' + (dVal / 2), single: 'S' + s, singleVal: s,
    formulaTag: `D${dVal / 2}`, isFallback: false, aimHigh: false,
    cue: `S${s} leaves D${dVal / 2} (${dVal})!`,
  };
}

// Physical 3D Blocked Bed vs. Guide Dart ("Perfect Lie") evaluator for Trebles (T20..T16) & STTP Double Markers (D1..D20)
export function evaluateBedLie(dartsSoFar, targetBedCode, remScore = null) {
  if (!Array.isArray(dartsSoFar) || !dartsSoFar.length || !targetBedCode) return null;
  const p = parseBedCode(targetBedCode);
  if (!p) return null;

  // STTP Double Marker recognition: an outside-wire miss near the targeted double leaves an open marker (+10% window);
  // a dart stuck directly inside the inner double wire slightly obstructs the bed!
  if (p.ring === 'D' && p.sector >= 1 && p.sector <= 20) {
    const dCenter = bedToXY(targetBedCode, { jitter: 0 });
    const rC = Math.hypot(dCenter.x, dCenter.y) || 1;
    const urx = dCenter.x / rC, ury = dCenter.y / rC;
    for (let i = dartsSoFar.length - 1; i >= 0; i--) {
      const d = dartsSoFar[i];
      if (!d || typeof d.x !== 'number' || typeof d.y !== 'number') continue;
      const dist = Math.hypot(d.x - dCenter.x, d.y - dCenter.y);
      if (dist > 0.34) continue;
      const radialOff = (d.x - dCenter.x) * urx + (d.y - dCenter.y) * ury;
      const dCode = d.bed || d.code || '';
      if ((dCode === 'MISS' || dCode === targetBedCode) && radialOff >= 0.015) {
        return {
          lie: 'guide',
          targetBed: targetBedCode,
          focusMult: 1.10,
          vertMult: 1.10,
          horizMult: 1.06,
          tag: '🎯 OPEN MARKER (+10%)',
          cue: `Clean outside marker on ${targetBedCode} — bed is wide open! Follow your marker straight in (+10% window)!`,
        };
      }
      if (dCode === `S${p.sector}` && dist <= 0.20 && radialOff < -0.02) {
        return {
          lie: 'blocked',
          targetBed: targetBedCode,
          focusMult: 0.94,
          vertMult: 0.90,
          horizMult: 0.95,
          tag: '🧱 LOW FLIGHT BLOCK',
          cue: `Low dart sits in front of ${targetBedCode} — aim cleanly around the flight (or use High Marker next time)!`,
        };
      }
    }
    return null;
  }

  if (p.ring !== 'T' || p.sector < 15) return null;

  // Find latest dart landed in this exact treble bed with recorded (x, y)
  let hit = null;
  for (let i = dartsSoFar.length - 1; i >= 0; i--) {
    const d = dartsSoFar[i];
    if (d && (d.bed || d.code) === targetBedCode && typeof d.x === 'number' && typeof d.y === 'number') {
      hit = d;
      break;
    }
  }
  if (!hit) return null;

  const center = bedToXY(targetBedCode, { jitter: 0 });
  const rCenter = Math.hypot(center.x, center.y) || 1;
  const urx = center.x / rCenter, ury = center.y / rCenter; // outward radial unit vector
  const utx = ury, uty = -urx; // tangential unit vector along arc
  const dx = hit.x - center.x, dy = hit.y - center.y;
  const radialOff = dx * urx + dy * ury;    // negative = sitting low/inner blocking entry, positive = high/upper wire
  const tangentOff = Math.abs(dx * utx + dy * uty);

  const coverMap = { T20: 'T19', T19: 'T18', T18: 'T19', T17: 'T19', T16: 'T19' };
  const coverBed = coverMap[targetBedCode] || 'T19';

  // Even ton-plus "Perfect Lie" stay-on-T20 scores after opening T20 (142->82, 136->76, 134->74, 132->72, 130->70)
  const perfectStayMap = { 82: 'D11', 76: 'D8', 74: 'D7', 72: 'D6', 70: 'D5' };
  const stayDbl = targetBedCode === 'T20' && remScore !== null ? perfectStayMap[remScore] : null;

  // Blocked Bed: dart sitting right in center-to-lower-front of the treble bed
  if (tangentOff <= 0.056 && radialOff <= 0.020) {
    return {
      lie: 'blocked',
      targetBed: targetBedCode,
      coverBed,
      focusMult: 0.90,
      vertMult: 0.84,
      horizMult: 0.92,
      tag: '🧱 BLOCKED BED',
      cue: stayDbl
        ? `${targetBedCode} blocked! Drop to your standalone 2-dart route instead of forcing a 2nd ${targetBedCode}!`
        : `${targetBedCode} blocked by Dart ${dartsSoFar.indexOf(hit) + 1} — drop to ${coverBed} cover (or hold tight height)!`,
    };
  }

  // Guide Dart ("Perfect Lie"): dart sits cleanly on upper wire or side wing as a marker!
  return {
    lie: 'guide',
    targetBed: targetBedCode,
    coverBed,
    stayDouble: stayDbl || null,
    focusMult: 1.12,
    vertMult: 1.12,
    horizMult: 1.08,
    tag: stayDbl ? `🎯 PERFECT LIE -> ${stayDbl}` : '🎯 GUIDE DART (+12%)',
    cue: stayDbl
      ? `Perfect Lie on T20! Follow your guide dart straight back into T20 for ${stayDbl}!`
      : `Clean guide dart on ${targetBedCode} — +12% grouping stability if you follow it straight in!`,
  };
}

// STTP "High Marker" Double Bias (Daniel Poole — How to Hit a Double):
// With 2+ darts in hand at any Double (D1-D20), bias gently toward the outer wire so a miss leaves an open marker!
// With 1 dart left, returns null (aim dead center!).
export function getDoubleMarkerBias(targetBedCode, dartsLeft = 1) {
  if (!targetBedCode || (dartsLeft || 0) < 2) return null;
  const p = parseBedCode(targetBedCode);
  if (!p || p.ring !== 'D' || !p.sector || p.sector === 25) return null;
  const center = bedToXY(targetBedCode, { jitter: 0 });
  const r = Math.hypot(center.x, center.y) || 1;
  const urx = center.x / r, ury = center.y / r;
  return {
    id: `MARKER_HIGH_${targetBedCode}`,
    axis: 'radial',
    isDoubleMarker: true,
    shiftU: 0,
    shiftV: 0.10,
    xyShift: { x: +(urx * 0.034).toFixed(4), y: +(ury * 0.034).toFixed(4) },
    btnLabel: '🎯 High Marker [B]',
    tag: `HIGH MARKER ${targetBedCode}`,
    cue: `High Marker on ${targetBedCode}: aim the outer half so an outside miss leaves the bed wide open (+10% marker bonus on your next dart)!`,
  };
}

// Asymmetric Wire-Bias Safe Aiming ("Aim 20/5 Wire" on 106/109, "Give S20/S18 Respect", Bottom-Wire D18/D16)
export function getWireBiasInfo(score, dartsLeft, targetBedCode) {
  if (!score || !targetBedCode) return null;

  // 106 & 109 (3 darts on T20): S5 is a safe 2-dart out (101/104), S1 is dead (105/108)!
  if ((score === 106 || score === 109) && dartsLeft === 3 && targetBedCode === 'T20') {
    return {
      id: `BIAS_${score}_20_5`,
      axis: 'horiz',
      shiftU: -0.22,
      shiftV: 0,
      xyShift: { x: -0.075, y: 0 },
      safeSide: 'S5',
      safeLeave: score - 5,
      dangerSide: 'S1',
      dangerLeave: score - 1,
      btnLabel: 'Bias Left -> 20/5 Wire [B]',
      tag: '20/5 SAFE WIRE',
      cue: `Aim toward the 20/5 wire! Drift left (S5) leaves ${score - 5} (2-dart out); drift right (S1) leaves dead ${score - 1}!`,
    };
  }

  // 76 (2 darts on D18): bottom wire inside miss S18 leaves 58 instead of outside 0!
  if (score === 76 && dartsLeft <= 2 && targetBedCode === 'D18') {
    return {
      id: 'BIAS_76_D18',
      axis: 'vert',
      shiftU: 0,
      shiftV: -0.20,
      xyShift: { x: -0.04, y: -0.065 },
      safeSide: 'S18',
      safeLeave: 58,
      dangerSide: 'MISS',
      dangerLeave: 76,
      btnLabel: 'Bias Bottom Wire [B]',
      tag: 'BOTTOM WIRE D18',
      cue: 'Aim D18 bottom wire — inside miss S18 leaves 58 (stay on 18s) instead of wiring out for 0!',
    };
  }

  // 64 (2 darts on D16): inner wire inside miss S16 leaves 48 (16/8 wedge) instead of outside 0!
  if (score === 64 && dartsLeft <= 2 && targetBedCode === 'D16') {
    return {
      id: 'BIAS_64_D16',
      axis: 'horiz',
      shiftU: 0.20,
      shiftV: 0,
      xyShift: { x: 0.06, y: 0.03 },
      safeSide: 'S16',
      safeLeave: 48,
      dangerSide: 'MISS',
      dangerLeave: 64,
      btnLabel: 'Bias Inner Wire [B]',
      tag: 'INNER WIRE D16',
      cue: 'Aim D16 inner wire — inside miss S16 leaves 48 (16/8 safe wedge) instead of 0!',
    };
  }

  // 52 / 56 / 60 aiming S20: "Give S20 respect" — bias high into Outer S20 away from busting T20!
  if ((score === 52 || score === 56 || score === 60) && dartsLeft >= 2 && targetBedCode === 'S20') {
    return {
      id: `BIAS_${score}_OS20`,
      axis: 'vert',
      shiftU: 0,
      shiftV: 0.24,
      xyShift: { x: 0, y: 0.13 },
      safeSide: 'OS20',
      safeLeave: score - 20,
      dangerSide: 'T20',
      dangerLeave: score === 60 ? '0 (NO DBL)' : 'BUST',
      btnLabel: 'Aim High Above T20 [B]',
      tag: 'RESPECT S20',
      cue: `Give S20 respect! Bias high above T20 so scoring muscle-memory won't hit T20 and bust ${score}!`,
    };
  }

  // 50 (2-3 darts aiming S18): bias high into Outer S18 away from T18 (54) bust!
  if (score === 50 && dartsLeft >= 2 && targetBedCode === 'S18') {
    return {
      id: 'BIAS_50_OS18',
      axis: 'vert',
      shiftU: 0,
      shiftV: 0.22,
      xyShift: { x: 0.06, y: 0.11 },
      safeSide: 'OS18',
      safeLeave: 32,
      dangerSide: 'T18',
      dangerLeave: 'BUST',
      btnLabel: 'Aim High Above T18 [B]',
      tag: 'RESPECT S18',
      cue: 'Give S18 respect! Bias high above T18 (54) so you leave fat D16 (32) cleanly!',
    };
  }

  return null;
}

// Off-the-Oche "Pre-Calc While They Throw" prompt for finishable 101..170 scores
export function buildOchePrepPrompt(score) {
  if (!score || score < 101 || score > 170 || BOGEY_NUMBERS.has(score)) return null;
  const tp = TON_PLUS_BY_SCORE[score];
  let openBed = 'T20';
  if (tp && tp.open && tp.open.length) {
    openBed = tp.open[0];
  } else if ([129, 126, 123, 119, 107, 104, 103].includes(score)) {
    openBed = 'T19';
  } else if ([128, 122].includes(score)) {
    openBed = 'T18';
  }
  const addConst = openBed === 'T20' ? 40 : openBed === 'T19' ? 43 : openBed === 'T18' ? 46 : openBed === 'T17' ? 49 : 52;
  const answer = score - bedValue(openBed);
  const g = G44_BY_SCORE[answer];
  const followUp = g
    ? `${g.route[0]} -> ${g.route[1]}`
    : (answer <= 59 && !isCheckoutable1Dart(answer))
      ? (() => { const s = preferredDoubleSetup(answer, 'D20'); return s ? `${s.single} -> ${s.targetD}` : `${answer}`; })()
      : (isCheckoutable1Dart(answer) ? (answer === 50 ? 'BULL' : 'D' + (answer / 2)) : `${answer}`);
  const last2 = score % 100;
  const formulaName = openBed === 'T20' ? 'Rule of 40' : openBed === 'T19' ? 'Rule of 43' : openBed === 'T18' ? 'Rule of 46' : `Rule of ${addConst}`;
  return {
    score,
    openBed,
    addConst,
    answer,
    followUp,
    formulaName,
    formulaHint: `${formulaName}: ${String(last2).padStart(2, '0')} + ${addConst} = ${answer} (${followUp})`,
    cue: `Pre-calc while they throw! You're on ${score} — ${openBed} (${formulaName}) leaves what?`,
  };
}

// 5-Treble Board Management Danger Audit Matrix (101..109 with 3 darts, straight from @yourdarts #1-#9)
export const BOARD_AUDIT_101_109 = [
  {
    id: 'BA_101', score: 101, winners: ['T20', 'T19', 'T18', 'T16'], best: 'T20',
    traps: { T17: { drift: 'S2', why: '3-dart trap! Stray S2 next to 17 leaves 99 (needs 3 darts!). T20 (S1->100) wins!' } },
    cue: '5-Treble Audit (101 · 3 darts): Spot the danger treble (T17 -> S2=99) & tap a safe opener (T20 wins)!',
  },
  {
    id: 'BA_102', score: 102, winners: ['T20', 'T18', 'T16'], best: 'T20',
    traps: {
      T19: { drift: 'S3', why: 'Trap! Stray S3 next to 19 leaves 99 (no 2-dart out!). Top half T20/T18/T16 is safe!' },
      T17: { drift: 'S3', why: 'Trap! Stray S3 next to 17 leaves 99 (no 2-dart out!). Open T20, T18 or T16!' },
    },
    cue: '5-Treble Audit (102 · 3 darts): Avoid the S3->99 bottom trap (T19/T17) — tap T20, T18, or T16!',
  },
  {
    id: 'BA_103', score: 103, winners: ['T19', 'T17', 'T16'], best: 'T19',
    traps: {
      T20: { drift: 'S1', why: 'Splash Trap! Stray S1 leaves 102 (no 2-dart out!). Bottom of board (T19/T17/T16) wins!' },
      T18: { drift: 'S4', why: 'Double Trap! S1 leaves 102 AND S4 leaves 99! Bottom of board (T19/T17/T16) is danger-free!' },
    },
    cue: '5-Treble Audit (103 · 3 darts): Top of board (T20/T18) has S1->102/S4->99 traps — bottom wins (T19)!',
  },
  {
    id: 'BA_104', score: 104, winners: ['T19', 'T16'], best: 'T19',
    traps: {
      T20: { drift: 'S5', why: 'Double Danger! S1 leaves 103 AND S5 leaves 99! Co-winners are T19 (S3->101) & T16!' },
      T18: { drift: 'S1', why: 'Revised Rule! T18 is 2-dart only — with 3 darts, S1 leaves dead 103! Play T19 or T16!' },
      T17: { drift: 'S2', why: 'Trap! Stray S2 leaves 102! Play T19 or T16!' },
    },
    cue: '5-Treble Audit (104 · 3 darts): Only TWO trebles are danger-free (T19 & T16) — dodge T20/T18/T17!',
  },
  {
    id: 'BA_105', score: 105, winners: ['T20', 'T18', 'T16'], best: 'T20',
    traps: {
      T19: { drift: 'S3', why: 'Trap! Stray S3 leaves 102 (no 2-dart out!). T20, T18 & T16 are all trap-free!' },
      T17: { drift: 'S3', why: 'Double Trap! S2->103 and S3->102! Open T20, T18 or T16!' },
    },
    cue: '5-Treble Audit (105 · 3 darts): Dodge T19 (S3->102) & T17 (S2->103/S3->102) — T20, T18 & T16 are trap-free!',
  },
  {
    id: 'BA_106', score: 106, winners: ['T20'], best: 'T20',
    traps: {
      T19: { drift: 'S3', why: 'Double Danger! S3->103 & S7->99! T20 (biased left toward 20/5 wire: S5->101!) is sole winner!' },
      T18: { drift: 'S4', why: 'Double Danger! S4->102 & S1->105! T20 biased toward 20/5 wire wins!' },
      T17: { drift: 'S3', why: 'Trap! S3->103 & harder +49 math! T20 (20/5 wire -> S5 leaves 101) wins!' },
      T16: { drift: 'S7', why: 'Trap! S7 leaves 99! T20 biased left toward the 20/5 wire wins!' },
    },
    cue: '5-Treble Audit (106 · 3 darts): Every treble has a danger — pick sole winner T20 (bias 20/5 wire -> S5=101)!',
  },
  {
    id: 'BA_107', score: 107, winners: ['T19'], best: 'T19',
    traps: {
      T20: { drift: 'S1', why: 'Double Danger! S1->106 & S5->102! T19 (S7->100, S3->104) is the SOLE winner for 2 & 3 darts!' },
      T18: { drift: 'S4', why: 'Double Danger! S1->106 & S4->103! T19 is sole winner!' },
      T17: { drift: 'S2', why: 'Trap! S2 leaves 105! T19 is sole winner!' },
      T16: { drift: 'S8', why: 'Trap! S8 leaves 99! T19 is sole winner!' },
    },
    cue: '5-Treble Audit (107 · 3 darts): Only ONE treble is completely trap-free (S7->100, S3->104) — find it!',
  },
  {
    id: 'BA_108', score: 108, winners: ['T18', 'T16'], best: 'T18',
    traps: {
      T20: { drift: 'S5', why: 'Trap! Stray S5 next to 20 leaves 103 (no 2-dart out!). T18 (S1->107, S4->104) & T16 win!' },
      T19: { drift: 'S3', why: 'Trap! Stray S3 next to 19 leaves 105 (no 2-dart out!). Open T18 or T16!' },
      T17: { drift: 'S3', why: 'Trap! Stray S3 leaves 105 (no 2-dart out!). Open T18 or T16!' },
    },
    cue: '5-Treble Audit (108 · 3 darts): T18 (S1->107, S4->104) & T16 (S8->100, S7->101) dodge every splash trap!',
  },
  {
    id: 'BA_109', score: 109, winners: ['T20'], best: 'T20',
    traps: {
      T19: { drift: 'S7', why: 'Double Danger! S3->106 & S7->102! T20 biased left toward 20/5 wire (S5->104!) wins!' },
      T18: { drift: 'S1', why: 'Double Danger! S1->108 & S4->105! T20 (20/5 wire -> S5=104) wins!' },
      T17: { drift: 'S3', why: 'Trap! S3 leaves 106 + hard +49 math! T20 (20/5 wire) wins!' },
      T16: { drift: 'S7', why: 'Trap! S7 leaves 102! T20 biased left toward the 20/5 wire wins!' },
    },
    cue: '5-Treble Audit (109 · 3 darts): Sole winner T20 — bias aim toward 20/5 wire (S5->104, dodge S1->108)!',
  },
];

// "170 Down" Timed Walk-Down Gauntlet (all 34 finishable checkouts from 170 down to 130, skipping bogeys!)
export const GAUNTLET_170_SCORES = [
  170, 167, 164, 161, 160,
  158, 157, 156, 155, 154, 153, 152, 151, 150,
  149, 148, 147, 146, 145, 144, 143, 142, 141, 140,
  139, 138, 137, 136, 135, 134, 133, 132, 131, 130,
];

export function build170GauntletStep(score) {
  const tp = TON_PLUS_BY_SCORE[score];
  const validOpeners = (tp && tp.open && tp.open.length) ? tp.open.slice() : ['T20'];
  // Allow canonical T19 alternates across 167/164/161/157/155/154/153/151/150/147/146/144/143/142/139/138/137/134/133/130
  if ([167, 164, 161, 157, 155, 154, 153, 151, 150, 147, 146, 144, 143, 142, 139, 138, 137, 134, 133, 130].includes(score) && !validOpeners.includes('T19')) {
    validOpeners.push('T19');
  }
  if ((score === 135 || score === 132) && !validOpeners.includes('BULL')) {
    validOpeners.push('BULL');
  }
  const primary = validOpeners[0];

  const resolveAfterOpener = (openBed) => {
    const rem1 = score - bedValue(openBed);
    const g = G44_BY_SCORE[rem1];
    const route2 = g ? g.route.slice() : ['T20', 'D20'];
    const alts2 = g ? g.alts.map(a => a.slice()) : [];
    const d2Parsed = parseBedCode(route2[0]);
    const miss2Val = route2[0] === 'BULL' ? 25 : (d2Parsed.sector || 20);
    const miss2Rem = rem1 - miss2Val;
    const miss2Label = route2[0] === 'BULL' ? 'Outer 25' : 'S' + d2Parsed.sector;
    const fdi = getFdiRule(rem1);
    return {
      openBed,
      rem1,
      route2,
      alts2,
      fdi,
      miss2Label,
      miss2Val,
      miss2Rem,
      addConst: openBed === 'T20' ? 40 : openBed === 'T19' ? 43 : openBed === 'T18' ? 46 : null,
    };
  };

  return {
    score,
    index: GAUNTLET_170_SCORES.indexOf(score),
    total: GAUNTLET_170_SCORES.length,
    validOpeners,
    primary,
    traps: (tp && tp.traps) ? tp.traps : null,
    cue: tp ? tp.cue : `Rule of 40: ${score} -> T20 leaves ${score - 60}!`,
    resolveAfterOpener,
  };
}

const ALT_ODD_DOUBLES = new Set([19, 17, 15, 13, 11, 9, 7, 5, 3, 1]);
const ALT_FAT_DOUBLES = new Set([20, 16, 18, 12, 10, 8, 4]);

// Explains WHY the @yourdarts pro finish route beats a valid alternative route (powers Coach Trev -> Cousin Kev handovers!)
export function explainAltRouteTradeoff({
  score,
  chosenBed,
  proRoute = [],
  proCue = '',
  favDouble = 'D20',
  mode = 'g44',
} = {}) {
  const chosen = typeof chosenBed === 'string' ? parseBedCode(chosenBed) : chosenBed;
  const cCode = chosen && chosen.code ? chosen.code : String(chosenBed || '');
  const cVal = chosen ? chosen.value : bedValue(cCode);
  const remAfter = score - cVal;
  const chosenOut = remAfter === 50
    ? 'BULL'
    : (remAfter >= 2 && remAfter <= 40 && remAfter % 2 === 0 ? `D${remAfter / 2}` : null);
  const chosenDNum = chosenOut && chosenOut.startsWith('D') ? Number(chosenOut.slice(1)) : null;

  let route = Array.isArray(proRoute) && proRoute.length ? proRoute.slice() : [];
  if (!route.length) {
    if (score >= 41 && score <= 59 && score !== 50) {
      const pref = preferredDoubleSetup(score, favDouble);
      if (pref) route = [pref.single, pref.targetD];
    } else if (G44_BY_SCORE[score]) {
      route = G44_BY_SCORE[score].route.slice();
    } else if (TON_PLUS_BY_SCORE[score]) {
      const open0 = TON_PLUS_BY_SCORE[score].open[0];
      const r1 = score - bedValue(open0);
      const g1 = G44_BY_SCORE[r1];
      route = g1 ? [open0, ...g1.route] : [open0];
    }
  }
  const proOpener = route[0] || '';
  const proParsed = proOpener ? parseBedCode(proOpener) : null;
  const proDouble = route.length >= 2 ? route[route.length - 1] : null;
  const proDNum = proDouble && proDouble.startsWith('D') ? Number(proDouble.slice(1)) : null;
  const proLabel = route.length >= 2 ? route.join(' → ') : (proOpener || 'the pro route');
  const chosenLabel = chosenOut ? `${cCode} → ${chosenOut}` : cCode;

  const fdiScore = getFdiRule(score);
  const proRem1 = proOpener ? score - bedValue(proOpener) : null;
  const fdiProRem = proRem1 ? getFdiRule(proRem1) : null;
  const fdiChosenRem = remAfter > 0 ? getFdiRule(remAfter) : null;

  // 1. Unneeded BULL finish or BULL opener when pro leaves a larger outer double / treble target
  if ((chosenOut === 'BULL' && proDouble !== 'BULL') || (cCode === 'BULL' && proOpener !== 'BULL' && score <= 100)) {
    const bullKevLine = (chosenOut === 'BULL' && proDouble !== 'BULL')
      ? `On ${score}, ${chosenLabel} still goes out — but the outer double ring is way bigger than the 50, so pros prefer ${proLabel} for a full outer double!`
      : `On ${score}, opening on ${cCode} still goes out (${chosenLabel}) — pros prefer ${proLabel} for a bigger treble target than the tiny 50!`;
    return {
      reasonKey: 'bull_risk',
      clipId: 'kev_alt_bull_risk',
      shortTag: 'BIGGER TARGET',
      proLabel,
      chosenLabel,
      kevLine: bullKevLine,
    };
  }

  // 2. Odd / non-halving double left (e.g. D15, D13, D11, D9, D7, D5, D3) when pro leaves a clean even double
  if (chosenDNum && ALT_ODD_DOUBLES.has(chosenDNum) && (!proDNum || ALT_FAT_DOUBLES.has(proDNum))) {
    const halvingNote = proDNum && proDNum % 2 === 0
      ? ` (${proDouble} halves cleanly straight to D${proDNum / 2})`
      : '';
    return {
      reasonKey: 'odd_double',
      clipId: 'kev_alt_odd_double',
      shortTag: 'CLEAN HALVING',
      proLabel,
      chosenLabel,
      kevLine: chosenDNum === 1
        ? `${chosenLabel} works on ${score}, yeah — pros prefer ${proLabel} because D1 busts immediately if you hit S1 inside, whereas ${proDouble || 'an even double'}${halvingNote} keeps you alive!`
        : `${chosenLabel} works on ${score}, yeah — pros prefer ${proLabel} because ${chosenOut} breaks into odd ${chosenDNum} if you miss inside, whereas ${proDouble || 'an even double'}${halvingNote} keeps you on doubles!`,
    };
  }

  // 3. Skipped a First-Dart Indicator (Rule of 25/30/35) or +40/+43 Ton-Plus FDI Bridge
  if ((fdiScore && cCode !== fdiScore.treble && proOpener === fdiScore.treble) ||
      (mode === 'tonplus' && fdiProRem && !fdiChosenRem)) {
    const fdi = (fdiScore && proOpener === fdiScore.treble) ? fdiScore : fdiProRem;
    const ruleTxt = `Rule of ${fdi.sum} (${fdi.treble} + ${fdi.dbl} = ${fdi.sum})`;
    return {
      reasonKey: 'fdi_speed',
      clipId: 'kev_alt_fdi_speed',
      shortTag: `RULE OF ${fdi.sum}`,
      proLabel,
      chosenLabel,
      kevLine: `${chosenLabel} still checks out on ${score} — pros use ${proLabel} because it locks straight into ${ruleTxt}, zero dividing mid-visit!`,
    };
  }

  // 4. Below-60 wedge / fat-double progression
  if (mode === 'below60' || score <= 59) {
    const cleanCue = proCue ? ` (${proCue})` : '';
    return {
      reasonKey: 'wedge_setup',
      clipId: 'kev_alt_wedge_setup',
      shortTag: 'SAFER CHAIN',
      proLabel,
      chosenLabel,
      kevLine: `${chosenLabel} works fine on ${score}! Pros like ${proLabel} because it sits on a safer fat-double chain${cleanCue} so an inside miss never wastes a dart.`,
    };
  }

  // 5. Single-miss insurance (comparing S-slip leaves on 2-dart & 3-dart treble routes!)
  const cMissBed = chosen && chosen.ring === 'T' ? `S${chosen.sector}` : null;
  const pMissBed = proParsed && proParsed.ring === 'T' ? `S${proParsed.sector}` : null;
  const cMissRem = cMissBed ? score - chosen.sector : null;
  const pMissRem = pMissBed ? score - proParsed.sector : null;
  const missDetail = (pMissBed && cMissBed && pMissRem !== cMissRem)
    ? ` slipping into ${pMissBed} leaves ${pMissRem} instead of ${cMissRem} off ${cMissBed}!`
    : ` a single slip still leaves a cleaner setup for your next dart!`;

  return {
    reasonKey: 'single_miss',
    clipId: 'kev_alt_single_miss',
    shortTag: 'MISS INSURANCE',
    proLabel,
    chosenLabel,
    kevLine: `On ${score}, ${chosenLabel} still checks out — pros prefer ${proLabel} because${missDetail}`,
  };
}

// Part 3B: Real-World Physical Dartboard Companion ("At the Real Board" Mode)
// Returns live @yourdarts route, miss-rule recovery, FDI rule & trap warnings for ANY score (2..501) & dartsLeft (1..3)!
export function getRealOcheAdvice(rawScore, rawDartsLeft = 3, favDouble = 'D20') {
  const score = Math.max(0, Math.round(Number(rawScore) || 0));
  const dartsLeft = Math.max(1, Math.min(3, Math.round(Number(rawDartsLeft) || 3)));
  const fav = FAV_DOUBLES.includes(favDouble) ? favDouble : 'D20';

  if (score <= 1) {
    return {
      score, dartsLeft, favDouble: fav,
      category: 'done',
      badge: score === 0 ? 'GAME SHOT!' : 'INVALID SCORE',
      route: [], alts: [],
      headline: score === 0 ? 'LEG COMPLETE' : 'Cannot finish on 1',
      cue: score === 0 ? 'Chalk it up and step back to the oche for the next leg!' : 'Scores must end on a Double (minimum 2).',
      fdiRule: null, missRecovery: null, trapWarning: null,
    };
  }

  const bestOneDartSetup = (rem, dartCnt = 1) => {
    const dartPrefix = dartCnt === 1 ? '1 dart left' : `${dartCnt} darts left`;
    const prefOrder = fav === 'D16' ? [32, 40, 36, 16, 24, 20, 8]
      : fav === 'D18' ? [36, 32, 40, 16, 24, 20, 8]
      : [40, 32, 36, 16, 20, 24, 8];
    if (rem >= 62 && rem <= 70) {
      const rec = getOneDartSetup62to70(rem);
      const primary = rec.bed;
      return {
        route: [primary],
        alts: rec.alts,
        headline: `${primary} → leave ${rec.leaveLabel}`,
        cue: `${dartPrefix} on ${rem}: bin the 2-dart FDI habit — ${rec.why}`,
        missRecovery: primary.startsWith('T') ? `Single S${primary.slice(1)} leaves ${rem - Number(primary.slice(1))}` : primary === '25' ? `Bull (50) leaves 15 (S7 -> D4)` : null,
      };
    }
    for (const dbl of prefOrder) {
      const diff = rem - dbl;
      if (diff >= 1 && diff <= 20) {
        return {
          route: [`S${diff}`],
          alts: [],
          headline: `S${diff} → leave D${dbl / 2} (${dbl})`,
          cue: `${dartPrefix} on ${rem}: fat single S${diff} leaves D${dbl / 2} (${dbl}) when you return!`,
          missRecovery: null,
        };
      }
    }
    for (const dbl of prefOrder) {
      const diff = rem - dbl;
      if (diff >= 3 && diff <= 60 && diff % 3 === 0) {
        const sec = diff / 3;
        return {
          route: [`T${sec}`],
          alts: [['S20']],
          headline: `T${sec} → leave D${dbl / 2} (${dbl})`,
          cue: `${dartPrefix} on ${rem}: T${sec} leaves D${dbl / 2} (${dbl}) (single S${sec} leaves ${rem - sec}).`,
          missRecovery: `If S${sec} hits → ${rem - sec} left next visit`,
        };
      }
    }
    for (const tryBed of ['T20', 'T19', 'T18', 'S20', 'S19']) {
      const left = rem - bedValue(tryBed);
      if (left >= 2 && !BOGEY_NUMBERS.has(left)) {
        return {
          route: [tryBed],
          alts: [],
          headline: `${tryBed} → leave ${left}`,
          cue: `${dartPrefix} on ${rem}: ${tryBed} drops cleanly to ${left} (no bogey!).`,
          missRecovery: tryBed.startsWith('T') ? `Single S${tryBed.slice(1)} leaves ${rem - Number(tryBed.slice(1))}` : null,
        };
      }
    }
    return { route: ['S20'], alts: [], headline: `S20 → leave ${rem - 20}`, cue: `Score down safely to ${rem - 20}.`, missRecovery: null };
  };

  // 1. Direct 1-Dart Double-Out (2..40 even)
  if (score >= 2 && score <= 40 && score % 2 === 0) {
    const d = score / 2;
    const dbl = `D${d}`;
    const insideRem = score - d;
    let missRecovery;
    if (d === 1) {
      missRecovery = 'Inside S1 busts (leaves 1) — outside wire keeps D1 (2)!';
    } else if (insideRem % 2 === 0) {
      missRecovery = `Inside S${d} → halves cleanly to D${insideRem / 2} (${insideRem})!`;
    } else {
      const rec = preferredDoubleSetup(insideRem, fav);
      missRecovery = `Inside S${d} → leaves odd ${insideRem}${rec ? ` (${rec.single} → ${rec.targetD})` : ''}`;
    }
    return {
      score, dartsLeft, favDouble: fav,
      category: 'checkout_1d',
      badge: '1-DART DOUBLE OUT',
      route: [dbl], alts: [],
      headline: `${dbl} (${score})`,
      cue: `Pin ${dbl} for Game Shot! ${d % 2 === 0 ? `Halves cleanly to D${d / 2} if you drop inside.` : `Stay on/outside wire — inside S${d} leaves odd ${insideRem}.`}`,
      fdiRule: null,
      missRecovery,
      trapWarning: d === 1 ? 'Madhouse D1: inside S1 is an instant BUST!' : null,
    };
  }

  // 2. Bullseye 50
  if (score === 50) {
    if (dartsLeft === 1) {
      return {
        score, dartsLeft, favDouble: fav,
        category: 'checkout_1d',
        badge: '1-DART BULL OUT',
        route: ['BULL'], alts: [],
        headline: 'BULL (50)',
        cue: '1 dart in hand on 50 — fire straight at the Bullseye!',
        fdiRule: null,
        missRecovery: 'Outer 25 leaves 25 (S9 → D8 next visit).',
        trapWarning: null,
      };
    }
    const mainSetup = fav === 'D20' ? ['S10', 'D20'] : fav === 'D18' ? ['S14', 'D18'] : ['S18', 'D16'];
    return {
      score, dartsLeft, favDouble: fav,
      category: 'checkout_2d',
      badge: `50 SETUP · ${fav}`,
      route: mainSetup,
      alts: [['BULL'], fav === 'D16' ? ['S10', 'D20'] : ['S18', 'D16']],
      headline: `${mainSetup[0]} → ${mainSetup[1]} (or BULL)`,
      cue: `2+ darts on 50: safe single ${mainSetup[0]} leaves ${mainSetup[1]} — or go BULL if opponent sits on a double!`,
      fdiRule: null,
      missRecovery: mainSetup[0] === 'S18' ? 'Give S18 respect — aim HIGH above T18 (T18 busts!).' : 'Outer Bull (25) leaves 25 (S9 → D8).',
      trapWarning: mainSetup[0] === 'S18' ? 'Aim HIGH on S18 — hitting T18 (54) BUSTS 50!' : null,
    };
  }

  // 3. Odd 3..39 & Below-60 (41..60, excl. 50)
  if (score <= 60) {
    if (score === 60) {
      return {
        score, dartsLeft, favDouble: fav,
        category: dartsLeft >= 2 ? 'checkout_2d' : 'setup',
        badge: dartsLeft >= 2 ? '2-DART OUT · D20' : '1-DART SETUP',
        route: dartsLeft >= 2 ? ['S20', 'D20'] : ['S20'],
        alts: [],
        headline: dartsLeft >= 2 ? 'S20 → D20' : 'S20 → leave D20 (40)',
        cue: 'Fat Single 20 leaves Tops (D20) — aim HIGH in the fat bed above T20!',
        fdiRule: null,
        missRecovery: 'Stray S5 leaves 55 (S15 → D20); stray S1 leaves 59 (S19 → D20).',
        trapWarning: 'Give S20 respect — hitting T20 (60) is a BUST!',
      };
    }
    const pref = preferredDoubleSetup(score, fav);
    const b60 = BELOW_60_ITEMS.find(x => x.score === score) || null;
    if (dartsLeft === 1) {
      const sBed = pref ? pref.single : `S${Math.max(1, score - 32)}`;
      const tgtD = pref ? pref.targetD : 'D16';
      return {
        score, dartsLeft, favDouble: fav,
        category: 'setup',
        badge: `1-DART SETUP · ${tgtD}`,
        route: [sBed], alts: [],
        headline: `${sBed} → leave ${tgtD} (${score - bedValue(sBed)})`,
        cue: pref ? pref.cue : `1 dart left: ${sBed} leaves ${tgtD} for your return!`,
        fdiRule: null,
        missRecovery: null,
        trapWarning: b60?.no25Trap ? `NO-25 BUST TRAP! Never aim 25 on ${score} — hitting BULL (50) busts!` : (pref?.aimHigh ? `Aim HIGH in ${sBed} above the treble wire!` : null),
      };
    }
    const route = pref ? [pref.single, pref.targetD] : (b60 ? [b60.setup[0], `D${(score - bedValue(b60.setup[0])) / 2}`] : ['S1', `D${(score - 1) / 2}`]);
    const alts = [];
    if (b60) {
      for (const altS of b60.setup) {
        if (altS !== route[0]) {
          const left = score - bedValue(altS);
          if (left >= 2 && left <= 40 && left % 2 === 0) alts.push([altS, `D${left / 2}`]);
        }
      }
    }
    return {
      score, dartsLeft, favDouble: fav,
      category: 'checkout_2d',
      badge: pref ? `BELOW 60 · ${pref.formulaTag}` : 'BELOW 60 SETUP',
      route, alts,
      headline: `${route[0]} → ${route[1]}`,
      cue: pref ? pref.cue : (b60 ? b60.cue : `${route[0]} leaves ${route[1]}!`),
      fdiRule: null,
      missRecovery: b60?.wedge ? 'Safe wire wedge! Both sides of the wire leave clean doubles.' : `After ${route[0]}, pin ${route[1]} (${score - bedValue(route[0])}).`,
      trapWarning: b60?.no25Trap ? `NO-25 BUST TRAP! Never aim 25 on ${score} — hitting BULL (50) busts!` : (pref?.aimHigh || b60?.aimHigh ? `Aim HIGH in ${route[0]} — hitting the treble busts!` : null),
    };
  }

  // 4. Golden 44 & 61..100
  if (score >= 61 && score <= 100) {
    if (dartsLeft === 1) {
      const setup = bestOneDartSetup(score);
      return {
        score, dartsLeft, favDouble: fav,
        category: 'setup',
        badge: '1-DART SETUP',
        route: setup.route, alts: setup.alts,
        headline: setup.headline,
        cue: setup.cue,
        fdiRule: null,
        missRecovery: setup.missRecovery,
        trapWarning: (score >= 62 && score <= 70 && getFdiRule(score)) ? `Don't throw ${getFdiRule(score).treble} on 1 dart — bin the FDI and leave a clean double!` : null,
      };
    }
    if (score === 99) {
      return {
        score, dartsLeft, favDouble: fav,
        category: dartsLeft === 3 ? 'checkout_3d' : 'setup',
        badge: dartsLeft === 3 ? '99 · 3-DART OUT' : '2-DART BOGEY (99)',
        route: dartsLeft === 3 ? ['T19', 'S10', 'D16'] : ['T19', 'S10'],
        alts: dartsLeft === 3 ? [['T20', 'S7', 'D16'], ['T19', 'S6', 'D18']] : [['T20', 'S7']],
        headline: dartsLeft === 3 ? 'T19 → S10 → D16' : 'T19 → S10 (leave D16)',
        cue: '99 is the ONLY 2-digit 3-dart score (no 2-dart out!). Open T19 → 42 (S10 D16) or S19 → 80!',
        fdiRule: null,
        missRecovery: 'If S19 hits → 80 left (T20 → D10 or D20 → D20)!',
        trapWarning: dartsLeft === 2 ? 'No 2-dart checkout on 99 — set up D16/D20 cleanly!' : null,
      };
    }
    const g = G44_BY_SCORE[score];
    const fdi = getFdiRule(score);
    const vis = GOLDEN_44_VISUAL_LINKS[score] || null;
    const isRedOutlaw = RED_OUTLAW_SCORES.includes(score);
    const route = g ? g.route.slice() : ['T20', `D${(score - 60) / 2}`];
    const alts = g ? g.alts.map(a => a.slice()) : [];
    const openParsed = parseBedCode(route[0]);
    const missBed = route[0] === 'BULL' ? parseBedCode('25') : parseBedCode('S' + (openParsed.sector || 20));
    const missRem = score - missBed.value;
    const missInfo = slipRecoveryInfo(score, openParsed, missBed, Math.max(1, dartsLeft - 1));
    let missText = `If ${missBed.code} hits → ${missRem} left`;
    if (missInfo && missInfo.followUp) {
      missText = `If ${missBed.code} hits → ${missRem} left (${missInfo.followUp})`;
    } else if (isCheckoutable1Dart(missRem)) {
      missText = `If ${missBed.code} hits → ${missRem} left (${missRem === 50 ? 'BULL' : 'D' + (missRem / 2)})!`;
    } else if (missRem <= 60 && dartsLeft >= 3) {
      const rec = preferredDoubleSetup(missRem, fav);
      if (rec) missText = `If ${missBed.code} hits → ${missRem} left (${rec.single} → ${rec.targetD})`;
    }
    return {
      score, dartsLeft, favDouble: fav,
      category: 'checkout_2d',
      badge: fdi ? `${fdi.decade} · RULE OF ${fdi.sum}` : isRedOutlaw ? 'RED OUTLAW' : 'GOLDEN 44 · 2-DART',
      route, alts,
      headline: route.join(' → '),
      cue: `${g ? g.cue : `${route[0]} leaves ${route[1]}`}${vis ? ` · ${vis}` : ''}`,
      fdiRule: fdi || null,
      missRecovery: missText,
      trapWarning: null,
    };
  }

  // 5. Ton-Plus (101..170)
  if (score >= 101 && score <= 170) {
    if (BOGEY_NUMBERS.has(score)) {
      const bogeyToD20 = {
        169: ['T20', 'T19', 'S12'],
        168: ['T20', 'T20', 'S8'],
        166: ['T20', 'T18', 'S12'],
        165: ['T20', 'T19', 'S8'],
        163: ['T20', 'T17', 'S12'],
        162: ['T20', 'T18', 'S8'],
        159: ['T20', 'T19', 'S2'],
      };
      const fullBogeySetup = bogeyToD20[score] || ['T20', 'T19', 'S12'];
      return {
        score, dartsLeft, favDouble: fav,
        category: 'bogey',
        badge: 'BOGEY NUMBER · NO OUT',
        route: fullBogeySetup.slice(0, dartsLeft),
        alts: [['T19']],
        headline: dartsLeft === 3 ? `${fullBogeySetup.join(' → ')} (leaves D20)` : `Bogey ${score} — score down cleanly`,
        cue: `${score} is one of the 7 Bogey Numbers (no 3-dart finish). Hit ${fullBogeySetup.slice(0, dartsLeft).join(' → ')} to leave ${dartsLeft === 3 ? 'Tops (D20)' : 'a clean finish'}!`,
        fdiRule: null,
        missRecovery: `Single S20 leaves ${score - 20}; S19 leaves ${score - 19}.`,
        trapWarning: `Impossible to check out ${score} in 3 darts — focus on leaving ${fav} or a Golden 44!`,
      };
    }
    if (dartsLeft === 2 && isCheckoutable2Dart(score) && G44_BY_SCORE[score]) {
      const g = G44_BY_SCORE[score];
      const openSec = parseBedCode(g.route[0]).sector;
      return {
        score, dartsLeft, favDouble: fav,
        category: 'checkout_2d',
        badge: '2-DART TON+ OUT',
        route: g.route.slice(),
        alts: g.alts.map(a => a.slice()),
        headline: g.route.join(' → '),
        cue: `2 darts left on ${score}: ${g.cue}`,
        fdiRule: null,
        missRecovery: `If S${openSec} hits → ${score - openSec} left (set up ${fav} on final dart).`,
        trapWarning: null,
      };
    }
    if (dartsLeft < 3) {
      const setup = bestOneDartSetup(score, dartsLeft);
      return {
        score, dartsLeft, favDouble: fav,
        category: 'setup',
        badge: `${dartsLeft}-DART SETUP`,
        route: setup.route, alts: setup.alts,
        headline: `No ${dartsLeft}-dart out — ${setup.headline}`,
        cue: `Cannot finish ${score} in ${dartsLeft} dart${dartsLeft > 1 ? 's' : ''}. ${setup.cue}`,
        fdiRule: null,
        missRecovery: setup.missRecovery,
        trapWarning: null,
      };
    }
    const tp = TON_PLUS_BY_SCORE[score] || null;
    const audit = BOARD_AUDIT_101_109.find(x => x.score === score) || null;
    let openBed = tp ? tp.open[0] : audit ? audit.best : null;
    if (!openBed) {
      for (const cand of ['T20', 'T19', 'T18', 'T17', 'BULL']) {
        const rem1 = score - bedValue(cand);
        if (rem1 >= 2 && rem1 <= 110 && !TWO_DART_BOGEYS.has(rem1)) {
          openBed = cand;
          break;
        }
      }
      openBed = openBed || 'T20';
    }
    const rem1 = score - bedValue(openBed);
    let next2;
    if (tp && tp.open[0] === openBed && tp.next && tp.next.length === 2) {
      next2 = tp.next.slice();
    } else if (isCheckoutable1Dart(rem1)) {
      next2 = [rem1 === 50 ? 'BULL' : `D${rem1 / 2}`];
    } else if (G44_BY_SCORE[rem1]) {
      next2 = G44_BY_SCORE[rem1].route.slice();
    } else if (rem1 <= 60) {
      const p = preferredDoubleSetup(rem1, fav);
      next2 = p ? [p.single, p.targetD] : ['S' + (rem1 - 32), 'D16'];
    } else {
      next2 = ['T20', 'D20'];
    }
    const route = [openBed, ...next2];
    const fdi = getFdiRule(rem1);
    const alts = [];
    if (tp && tp.open.length > 1) {
      for (const altOp of tp.open.slice(1)) {
        const aRem = score - bedValue(altOp);
        const ag = G44_BY_SCORE[aRem];
        if (ag) alts.push([altOp, ...ag.route]);
        else if (aRem <= 60 && aRem > 40) {
          const ap = preferredDoubleSetup(aRem, fav);
          if (ap) alts.push([altOp, ap.single, ap.targetD]);
        }
      }
    }
    const openSec = openBed === 'BULL' ? 25 : parseBedCode(openBed).sector;
    const missRem = score - openSec;
    const missG = G44_BY_SCORE[missRem];
    let missRecovery = `If ${openBed === 'BULL' ? '25' : 'S' + openSec} hits → ${missRem} left`;
    if (missG) missRecovery += ` (still 2-dart out: ${missG.route.join(' → ')}!)`;
    else if (missRem <= 60) {
      const mp = preferredDoubleSetup(missRem, fav);
      if (mp) missRecovery += ` (${mp.single} → ${mp.targetD})`;
    }
    let trapWarning = null;
    if (tp && tp.traps) {
      const firstTrap = Object.values(tp.traps)[0];
      if (firstTrap) trapWarning = firstTrap.why;
    } else if (audit && audit.traps) {
      const firstTrap = Object.values(audit.traps)[0];
      if (firstTrap) trapWarning = firstTrap.why;
    }
    const addRule = openBed === 'T20' ? 'Rule of 40 (+40)' : openBed === 'T19' ? 'Rule of 43 (+43)' : openBed === 'T18' ? 'Rule of 46 (+46)' : 'Ton+ Finish';
    return {
      score, dartsLeft, favDouble: fav,
      category: 'checkout_3d',
      badge: fdi ? `${addRule} → RULE OF ${fdi.sum}` : `${addRule.toUpperCase()} · 3-DART`,
      route, alts,
      headline: route.join(' → '),
      cue: tp ? tp.cue : audit ? audit.cue : `${openBed} leaves ${rem1} (${next2.join(' → ')})${fdi ? ` · ${fdi.decade} Rule of ${fdi.sum}` : ''}!`,
      fdiRule: fdi || null,
      missRecovery,
      trapWarning,
    };
  }

  // 6. Bogey Danger Band (ONLY the 7 scores where S20 leaves a bogey: 179,182,183,185,186,188,189!)
  if (isBogeyWatchScore(score)) {
    const covInfo = getBogeyCoverInfo(score);
    const teenNum = covInfo.teenNum;
    const targetLeave = covInfo.targetLeave;
    if (dartsLeft === 1) {
      return {
        score, dartsLeft, favDouble: fav,
        category: 'bogey_watch',
        badge: 'BOGEY WATCH · TEEN COVER',
        route: [`S${teenNum}`], alts: [],
        headline: `Teen Cover S${teenNum} → leave ${targetLeave}`,
        cue: `1 dart left on ${score}: S20 leaves a bogey (${score - 20})! Throw S${teenNum} to leave checkoutable ${targetLeave}!`,
        fdiRule: null,
        missRecovery: `Hitting T${teenNum} leaves ${score - teenNum * 3} (clean finish!).`,
        trapWarning: score === 188 ? 'CENTER TRAP! NEVER throw 25 on 188 — leaves bogey 163!' : `Avoid S20 — leaves bogey ${score - 20}!`,
      };
    }
    return {
      score, dartsLeft, favDouble: fav,
      category: 'bogey_watch',
      badge: 'BOGEY WATCH ZONE',
      route: ['T20'], alts: [['T19']],
      headline: 'T20 / T19 — watch final-dart bogey leave',
      cue: `In Bogey Watch (${score}): score heavy on T20/T19, and if down to 1 dart on ${score} use Teen Cover S${teenNum}!`,
      fdiRule: null,
      missRecovery: `Single S20 leaves ${score - 20}; if 1 dart left on ${score}, switch to S${teenNum}.`,
      trapWarning: score === 188 ? 'On 188 with 1 dart: NEVER throw 25 (leaves bogey 163) — use S18!' : null,
    };
  }

  // 7. 171..178 Approach Band & >189 Scoring Phase
  if (score >= 171 && score <= 178) {
    return {
      score, dartsLeft, favDouble: fav,
      category: 'setup',
      badge: 'APPROACH 170',
      route: ['T20'], alts: [['T19'], ['S20']],
      headline: `T20 → ${score - 60} (or T19 → ${score - 57})`,
      cue: `Drop cleanly into checkout range! T20 leaves ${score - 60}; S20 leaves ${score - 20} (no bogey!).`,
      fdiRule: null,
      missRecovery: `S20 leaves ${score - 20}; S19 leaves ${score - 19}.`,
      trapWarning: null,
    };
  }

  return {
    score, dartsLeft, favDouble: fav,
    category: 'scoring',
    badge: 'SCORING PHASE',
    route: ['T20'], alts: [['T19']],
    headline: 'T20 Heavy Scoring (switch T19 if blocked)',
    cue: score <= 240 ? `Approaching finish zone (${score} left) — watch the 179–189 Bogey Watch band!` : 'Build rhythm on T20 — drop to T19 cover if Dart 1 blocks the top wire.',
    fdiRule: null,
    missRecovery: 'T20+S20 = 80 · T19+S19 = 76 · T18+S18 = 72',
    trapWarning: null,
  };
}

/* ============================================================================
   INTERACTIVE CHALK-TALK INTROS, 3-ACT 8-PIP STAIRCASE & ADAPTIVE PAR ENGINE
   ============================================================================ */

export function getLevelIntroDemo(stageId) {
  if (stageId === 'LEVEL_0') {
    return {
      stageId,
      title: 'Chalk-Talk · Meet the Board',
      hook: 'The thin outer ring is Double (2×), thin inner ring is Treble (3×), green center is 25, red bull is 50! Tap Double 20 (Tops) right at 12 o\'clock!',
      coachLines: [
        'Outer thin ring = Double (2×) · Inner = Treble (3×)',
        'Green center = 25 · Red Bullseye = 50',
        'Untimed warm-up: click Double 20 at 12 o\'clock!',
      ],
      challenge: {
        kind: 'board_basics',
        item: BOARD_BASICS_ITEMS[0],
        speedMs: 12000, isIntroDemo: true,
      },
    };
  }
  if (stageId === 'LEVEL_1') {
    return {
      stageId,
      title: 'Chalk-Talk · Doubles (2×)',
      hook: 'Every double is 2× the outer ring — tap glowing D16 (32), the king of halving doubles!',
      coachLines: [
        'Double = outer narrow ring (2×)',
        'D16 = 32 → halves cleanly: 16→8→4→2→1',
        'Untimed warm-up: click D16 on the board!',
      ],
      challenge: {
        kind: 'double_find', id: 'INTRO_L1', target: 'D16', val: 32, speedMs: 8000,
        cue: 'D16 = 2 × 16 = 32 — halves all the way to D1!', isIntroDemo: true,
      },
    };
  }
  if (stageId === 'LEVEL_2') {
    return {
      stageId,
      title: 'Chalk-Talk · Trebles (3×)',
      hook: 'Trebles sit on the inner thin ring — hit T19 (57), just 3 less than T20 (60)!',
      coachLines: [
        'Treble = inner narrow ring (3×)',
        'Anchor steps of 3: T20=60, T19=57, T18=54',
        'Untimed warm-up: click T19 on the board!',
      ],
      challenge: {
        kind: 'treble_find', id: 'INTRO_L2', target: 'T19', val: 57, speedMs: 8000,
        cue: 'T19 = 3 × 19 = 57 (one step below T20 = 60!)', isIntroDemo: true,
      },
    };
  }
  if (stageId === 'LEVEL_3') {
    return {
      stageId,
      title: 'Chalk-Talk · 2-Dart Anchor Pair First',
      hook: 'Start simple — ONLY 2 darts first! T19 (57) + S19 (19) is ALWAYS 76 (4×19). Lock this anchor cold before adding a 3rd dart!',
      coachLines: [
        'Part 1: Lock 2-dart anchors first (T+S = 4×)',
        'T20+S20=80 · T19+S19=76 · T18+S18=72 · T17+S17=68',
        'Untimed warm-up: call T19 + S19 = 76!',
      ],
      challenge: {
        kind: 'marking',
        l3SubStage: '1a_ts',
        item: {
          id: 'INTRO_L3', cat: 'anchor2', darts: ['T19', 'S19'], total: 76, groupIdx: [0, 1], oddIdx: -1,
          cue: '2-Dart Anchor: T19 (57) + S19 (19) = 76 (4 × 19)!',
        },
        speedMs: 10000, isIntroDemo: true,
      },
    };
  }
  if (stageId === 'LEVEL_4') {
    return {
      stageId,
      title: 'Chalk-Talk · 3-Part Bridge-to-100 Subtract',
      hook: 'Left on 217, scored 63: ① 100 − 63 = 37 (carry-over) → ② 217 − 100 = 117 → ③ 117 + 37 = 154!',
      coachLines: [
        'Part 1: Carry-over to 100 (100 − 63 = 37)',
        'Part 2: Drop 100 off 217 (217 − 100 = 117)',
        'Part 3: Add carry-over back (117 + 37 = 154!)',
      ],
      challenge: {
        kind: 'countdown301', id: 'INTRO_L4', startScore: 217, visitMode: 'chalker', guidedBridge3Part: true,
        visit: {
          darts: ['T19', 'S5', 'S1'], total: 63, groupIdx: [1, 2], oddIdx: 0,
          cue: 'T19 (57) + S5 + S1 (6) = 63!',
        },
        speedMs: 14000, chalkSpeedMs: 14000, isIntroDemo: true,
      },
    };
  }
  if (stageId === 'LEVEL_5') {
    return {
      stageId,
      title: 'Chalk-Talk · Below-60 Double Smiths',
      hook: 'No subtraction needed! For D16, subtract 2 from the last digit — on 38: 8 − 2 = 6 → tap Single 6 to leave D16!',
      coachLines: [
        'D16 formula: last digit − 2 (lower half = 1–9)',
        '38 → 8 − 2 = 6 → Single 6 leaves 32 (D16)!',
        'Untimed warm-up: click S6 on the board!',
      ],
      challenge: {
        kind: 'below60', item: BELOW_60_ITEMS[0], speedMs: 10000, isIntroDemo: true,
      },
    };
  }
  if (stageId === 'LEVEL_6') {
    return {
      stageId,
      title: 'Chalk-Talk · Rule of 25 (60s FDI)',
      hook: 'On any 60s finish, Step 1: last digit + 10 = Treble (69 → T19). Step 2: partner to 25 = Double (19 + 6 = 25 → D6)!',
      coachLines: [
        '1. Last digit + 10 → T19 (gold circle)',
        '2. 19 + ? = 25 → partner is 6 (D6)!',
        'Untimed warm-up: click outer number 6 now!',
      ],
      challenge: {
        kind: 'fdi_pair', id: 'INTRO_L6', score: 69, variant: 'partner',
        speedMs: 10000, isIntroDemo: true,
      },
    };
  }
  if (stageId === 'LEVEL_7') {
    const item124 = TON_PLUS_BY_SCORE[124] || TON_PLUS_ITEMS[0];
    return {
      stageId,
      title: 'Chalk-Talk · Rule of 40 Bridge',
      hook: 'Drop the leading 1 and add +40 for T20! On 124: 24 + 40 = 64 → Rule of 25 FDI (T14 D11)!',
      coachLines: [
        'Rule of 40 (T20): drop the 1, add +40',
        '124 → 24 + 40 = 64 → T14 (42) + D11 (22)!',
        'Untimed warm-up: tap T20 → T14 → D11!',
      ],
      challenge: {
        kind: 'tonplus', item: item124, speedMs: 10000, isIntroDemo: true,
      },
    };
  }
  if (stageId === 'LEVEL_8') {
    return {
      stageId,
      title: 'Chalk-Talk · 1-Dart Sod\'s Law Switch',
      hook: 'Down to 1 dart on 62? Abandon the 2-dart FDI (T12 D13) — switch to the T10 Hub to leave crisp D16 (32)!',
      coachLines: [
        '2 darts on 62 = T12 D13 (FDI)',
        '1 dart left on 62 → bin FDI, go T10 (30) → D16!',
        'Untimed warm-up: click T10 on the board!',
      ],
      challenge: {
        kind: 'sods', item: SODS_LAW_ITEMS[0], speedMs: 10000, isIntroDemo: true,
      },
    };
  }
  return null;
}

const PIP_ACT_META = {
  LEVEL_0: [
    { act: 1, tag: 'ACT 1/3 · BOARD RINGS', short: 'Doubles, Trebles & Bulls', focus: 'Learn outer Double, inner Treble, 25 & Bull' },
    { act: 2, tag: 'ACT 2/3 · CLOCK MAP', short: 'Numbers & Wire Neighbors', focus: 'Where 20/19/18/16/11/6 & neighbors live' },
    { act: 3, tag: 'ACT 3/3 · DOUBLE-OUT', short: 'Odd → Even & Bust Basics', focus: 'Turn odd scores even + why 1 left busts' },
  ],
  LEVEL_1: [
    { act: 1, tag: 'ACT 1/3 · FOUNDATION', short: 'Top Doubles (D20–D15)', focus: 'Core match doubles 20 down to 15 & Bull' },
    { act: 2, tag: 'ACT 2/3 · PUB TWIST', short: 'Halving Escapes & Neighbors', focus: 'Inside-miss halving + wire neighbors' },
    { act: 3, tag: 'ACT 3/3 · COLD MIX', short: 'Full Clock Cold Mix', focus: 'All doubles + trouble beds before Trial' },
  ],
  LEVEL_2: [
    { act: 1, tag: 'ACT 1/3 · FOUNDATION', short: '10 Essential Trebles', focus: 'T10 & T12–T20 cold (<2s both ways)' },
    { act: 2, tag: 'ACT 2/3 · PUB TWIST', short: 'Wire Neighbors & T14/T13', focus: 'Stray wire trebles (T5,T1,T7,T3,T14)' },
    { act: 3, tag: 'ACT 3/3 · COLD MIX', short: 'Full Clock Cold Mix', focus: 'All T1–T20 fast recall before Trial' },
  ],
  LEVEL_3: [
    { act: 1, tag: 'PART 1/3 · 2-DART ANCHORS', short: 'T+S & 2T Anchor Pairs First', focus: '2 darts only: T20+S20=80, T19+S19=76, T18+S18=72, T17+S17=68' },
    { act: 2, tag: 'PART 2/3 · ANCHOR + 3RD DART', short: '2-Step: Anchor → Add 3rd', focus: 'All 3 darts: call the 2-dart anchor first, then count on!' },
    { act: 3, tag: 'PART 3/3 · 3-DART & MINI-CHALK', short: 'Full Visits + Pub Mini-Chalk', focus: 'Single-call visits + live Big Dave/Eddie Mini-Chalk calls!' },
  ],
  LEVEL_4: [
    { act: 1, tag: 'PART 1/3 · 3-STEP BRIDGE TO 100', short: 'Carry-Over → −100 → Add Back', focus: 'Chalk each step: 100−scored, drop 100, then add carry-over!' },
    { act: 2, tag: 'PART 2/3 · THROW + FAST HOP', short: 'Your Throw + Single-Call Hop', focus: 'Throw 3 darts + 1-call Bridge-to-100 & Bogey Watch' },
    { act: 3, tag: 'PART 3/3 · RIVAL COLUMN PREP', short: 'Live Countdown & Column Chalk', focus: 'Full countdown + live Big Dave column prep for Chalker Shift I!' },
  ],
  LEVEL_5: [
    { act: 1, tag: 'PART 1/3 · CORE FORMULAS', short: 'D20, D16 (−2) & D18 (+4)', focus: 'Last-digit setups + lower/upper-half split' },
    { act: 2, tag: 'PART 2/3 · 50 PLAYBOOK & WEDGES', short: '50 Playbook, 46/48 & Aim High', focus: 'T10 D10, 10/6 & 16/8 wedges + Bull bust traps' },
    { act: 3, tag: 'PART 3/3 · ALL BELOW-60 COLD', short: 'All Doubles & Setups Cold', focus: 'D20, D16, D18, D14, D12 & D4 cold setups before Trial!' },
  ],
  LEVEL_6: [
    { act: 1, tag: 'STAMPS 1–2 · GREENS & 60s (25)', short: 'Shrink 44 + All 10 Rule of 25', focus: 'Green Quick Wins, Bull Staircase & all 61–70 Rule of 25' },
    { act: 2, tag: 'STAMPS 3–4 · 70s (30) & 80s (35)', short: 'Decade Rules + Boundary Holes', focus: '70s (bar 71/73/77) & 80s (only 85/87/89 + 90) with Coaster Flash' },
    { act: 3, tag: 'STAMP 5 · 5 RED OUTLAWS COLD', short: 'All 5 Outlaws + 10-Shot Trial', focus: '73, 81, 83, 86, 93 cold + unlabelled 10-shot Golden 44 Trial!' },
  ],
  LEVEL_7: [
    { act: 1, tag: 'PART 1/3 · RULE OF 40 & MISS −20', short: '+40 Bridge, 90–95 & −20 Miss', focus: 'Drop the 1, add +40 for T20, 90–95 Bull/25 & −20 single-miss add-back' },
    { act: 2, tag: 'PART 2/3 · +43 & TWO-T19 (−14)', short: 'Rule of 43 & 114 (−14) Bridge', focus: 'T19 (+40,+3) bridges + Two-T19 (−14) instant double finder' },
    { act: 3, tag: 'PART 3/3 · FULL 101–170 COLD', short: 'T18 Starts & Mixed 101–170', focus: '122/128/108 T18 starts + full 101–170 cold mix before Trial' },
  ],
  LEVEL_8: [
    { act: 1, tag: 'PART 1/3 · SOD\'S LAW', short: '1-Dart T10 Hub & <70 Safety', focus: '1-dart T10 hub, <70 rule & 76/64 bottom-wire' },
    { act: 2, tag: 'PART 2/3 · 5-TREBLE AUDITS', short: 'Splash Traps (101–129)', focus: 'Check both wire neighbors on 101–109 & 119–129' },
    { act: 3, tag: 'PART 3/3 · BOGEYS & CHALK SPOT', short: '7 Bogeys & Finish-or-Bogey Prep', focus: '147 snooker trick, Teen Covers & League 501 Chalker Shift prep!' },
  ],
};

export function getPipBandForStage(stageId, pips = 0) {
  if (stageId === 'LEVEL_3') {
    if (pips < 3) {
      return {
        act: 1,
        tag: 'PART 1A · T+S ANCHORS',
        short: 'Treble + Single Pairs (2 Darts)',
        focus: '2 darts only: T20+S20=80, T19+S19=76, T18+S18=72, T17+S17=68',
        guidedBoost: true,
      };
    }
    if (pips < 5) {
      return {
        act: 1,
        tag: 'PART 1B · TWO-TREBLE PAIRS',
        short: 'Two-Treble Combos (2 Darts)',
        focus: '2 trebles only: 2×T20=120, T20+T19=117, 2×T19=114, 2×T18=108',
        guidedBoost: false,
      };
    }
    if (pips < 7) {
      return {
        act: 2,
        tag: 'PART 2 · ANCHOR + 3RD DART',
        short: '2-Step: Anchor → Add 3rd',
        focus: 'All 3 darts: call the 2-dart anchor first, then count on!',
        guidedBoost: false,
      };
    }
    return {
      act: 3,
      tag: 'PART 3 · 3-DART & MINI-CHALK',
      short: 'Throw 3 & Full Visits',
      focus: 'Throw 3 darts + full single-call visits & Mini-Chalk!',
      guidedBoost: false,
    };
  }
  const list = PIP_ACT_META[stageId];
  const idx = pips < 3 ? 0 : pips < 6 ? 1 : 2;
  if (!list) {
    return {
      act: idx + 1,
      tag: idx === 0 ? 'ACT 1/3 · FOUNDATION' : idx === 1 ? 'ACT 2/3 · PUB TWIST' : 'ACT 3/3 · COLD MIX',
      short: idx === 0 ? 'Foundation' : idx === 1 ? 'Pub Twist' : 'Cold Mix',
      focus: '',
      guidedBoost: idx === 0,
    };
  }
  return { ...list[idx], guidedBoost: idx === 0 };
}

// Fair Complexity-Weighted Par Time (ms): harder carries, borrows, and 3-distinct-bed sums earn extra fair seconds!
export function computeComplexityParMs(ch, isMathPhase = false) {
  if (!ch) return 3600;
  let base = isMathPhase
    ? (ch.chalkSpeedMs || (ch.missPrompt ? 9500 : 14000))
    : (ch.speedMs || 3400);

  if (!isMathPhase && (ch.kind === 'double_find' || ch.kind === 'treble_find')) {
    const p = parseBedCode(ch.target || '');
    if (p && p.sector && [17, 14, 13, 11, 9, 7].includes(p.sector)) base += 650;
    else if (p && p.sector && [20, 10, 5, 16].includes(p.sector)) base -= 200;
  } else if (ch.kind === 'double_val' || ch.kind === 'treble_val') {
    const p = parseBedCode(ch.target || '');
    if (p && p.sector && [20, 10, 5, 15].includes(p.sector)) base -= 450;
    else if (p && p.sector && [19, 18, 17, 14, 13].includes(p.sector)) base += 950;
  } else if (ch.kind === 'marking' || (ch.kind === 'sector_combo' && ch.phase === 'call') || (isMathPhase && (ch.phase === 'chalk_visit' || ch.phase === 'mark_rival'))) {
    const darts = ch.kind === 'marking'
      ? (ch.item ? ch.item.darts : [])
      : ch.kind === 'sector_combo'
        ? (ch.darts || [])
        : (ch.phase === 'mark_rival' ? (ch.rivalVisitDarts || []) : (ch.darts || []));
    if (darts && darts.length === 3) {
      const uniq = new Set(darts).size;
      if (uniq === 1) base -= 1600; // e.g. S20+S20+S20 or T20+T20+T20
      else if (uniq === 3) base += 1800; // 3 distinct beds
      const hasOddTreble = darts.some(d => /^T(19|18|17|14|13|16|12|9|7)$/.test(d));
      const hasBullMix = darts.some(d => d === '25' || d === 'BULL') && darts.some(d => bedValue(d) % 5 !== 0);
      if (hasOddTreble) base += 950;
      if (hasBullMix) base += 900;
    }
  } else if (ch.kind === 'miss_rule' && ch.item) {
    const start = ch.item.score;
    const sub = bedValue(ch.item.landed);
    if (sub === 25 || sub === 50 || sub % 10 === 0) base -= 900;
    else if ((start % 10) < (sub % 10)) base += 800;
  } else if (isMathPhase && (ch.phase === 'chalk_rem' || ch.phase === 'miss_check' || ch.missPrompt)) {
    const start = ch.phase === 'chalk_rem' ? ch.startScore
      : ch.phase === 'miss_check' ? (ch.afterOpen ? ch.afterOpen.rem1 : ch.missPromptFrom)
      : (ch.item ? ch.item.score : 100);
    const sub = ch.phase === 'chalk_rem' ? ch.visitTotal
      : ch.phase === 'miss_check' ? (ch.afterOpen ? ch.afterOpen.miss2Val : bedValue(ch.missSingle || 'S20'))
      : (ch.item ? bedValue('S' + ch.item.route[0].slice(1)) : 20);
    if (Number.isFinite(start) && Number.isFinite(sub)) {
      if (sub % 10 === 0) {
        base -= 2100; // clean multiple of 10 (e.g. -60, -100, -40)
      } else {
        const onesBorrow = (start % 10) < (sub % 10);
        const crossesHundred = Math.floor(start / 100) !== Math.floor((start - sub) / 100) && sub < 100;
        if (onesBorrow) base += 2200;
        if (crossesHundred) base += 1200;
      }
    }
  } else if (ch.kind === 'board_audit') {
    base += 1400; // 5-treble danger matrix needs quick scan
  } else if ((ch.kind === 'tonplus' || ch.kind === 'gauntlet170') && !isMathPhase) {
    const open = ch.item && ch.item.open ? ch.item.open[0] : (ch.step ? ch.step.primary : 'T20');
    if (open && open !== 'T20') base += 1100; // +43 / +46 / Bull openers
  }

  return Math.max(isMathPhase ? 4600 : 2100, Math.round(base));
}

// Personalized Adaptive Pace: tightens ~6% after 3 fast clean calls, eases +15% after 2 misses/timeouts!
export const DEFAULT_ADAPTIVE_STAGE = Object.freeze({
  mult: 1.35,
  fastStreak: 0,
  missStreak: 0,
  pbMs: 99999,
  samples: 0,
});

export function updateAdaptiveStage(prev = null, { correct = true, ratio = 0.6, ms = 0, usedHint = false, timedOut = false } = {}) {
  const cur = { ...DEFAULT_ADAPTIVE_STAGE, ...(prev || {}) };
  cur.samples = (cur.samples || 0) + 1;
  if (correct && !usedHint && ms > 150 && ms < cur.pbMs) {
    cur.pbMs = Math.round(ms);
  }
  if (correct && !usedHint && !timedOut && ratio <= 0.74) {
    cur.fastStreak = (cur.fastStreak || 0) + 1;
    cur.missStreak = 0;
    if (cur.fastStreak >= 3) {
      cur.mult = Math.max(0.72, +(cur.mult * 0.94).toFixed(3));
      cur.fastStreak = 0;
    }
  } else if (!correct || timedOut) {
    cur.missStreak = (cur.missStreak || 0) + 1;
    cur.fastStreak = 0;
    if (cur.missStreak >= 2) {
      cur.mult = Math.min(2.10, +(cur.mult * 1.15).toFixed(3));
      cur.missStreak = 0;
    }
  } else {
    cur.fastStreak = 0;
    cur.missStreak = 0;
  }
  return cur;
}

export function computeAdaptiveMultiplier(stageStats = null) {
  if (!stageStats || !Number.isFinite(stageStats.mult)) return DEFAULT_ADAPTIVE_STAGE.mult;
  return Math.max(0.72, Math.min(2.10, stageStats.mult));
}

/* ============================================================================
   MATCH-DART GAME NERVES & DEEP-BREATH COMPOSURE MECHANIC
   ============================================================================ */

export function computeMatchDartNerves({
  isMatchDart = false,
  is180Dart = false,
  rivalLow = false,
  missedPrevDouble = false,
  calmed = false,
} = {}) {
  if (!isMatchDart && !is180Dart) {
    return { active: false, level: 0, bpm: 72, tremorAmp: 0, speedMult: 1.0, zoneMult: 1.0, label: '', calmed: false };
  }
  const level = Math.min(1.0, 0.55 + (rivalLow ? 0.25 : 0) + (missedPrevDouble ? 0.20 : 0));
  if (calmed) {
    return {
      active: true,
      level: 0.15,
      bpm: 74,
      tremorAmp: 0.010,
      speedMult: 0.94,
      zoneMult: 1.06,
      label: '💚 COMPOSED · 74 BPM',
      calmed: true,
    };
  }
  const bpm = Math.round(86 + level * 32);
  return {
    active: true,
    level,
    bpm,
    tremorAmp: +(0.052 + level * 0.056).toFixed(3),
    speedMult: +(1.0 + level * 0.14).toFixed(3),
    zoneMult: +(1.0 - level * 0.12).toFixed(3),
    label: is180Dart ? `❤️ ${bpm} BPM · 180 DART!` : rivalLow ? `❤️ ${bpm} BPM · RIVAL SITTING!` : `❤️ ${bpm} BPM · MATCH DART!`,
    calmed: false,
  };
}

export function resolveFinishMissStep(remBefore, aimedBed, landedBed, dartsLeftAfter = 0) {
  const landedCode = landedBed ? landedBed.code : 'MISS';
  const landedVal = landedBed ? (landedBed.value || 0) : 0;
  const landedRing = landedBed ? landedBed.ring : 'MISS';
  const newRem = remBefore - landedVal;

  if (newRem === 0 && (landedRing === 'D' || landedRing === 'BULL')) {
    return {
      outcome: 'pinned',
      remLeft: 0,
      landedCode,
      nextTarget: null,
      needsAction: false,
      label: `PINNED ${landedCode}!`,
    };
  }

  if (newRem < 0 || newRem === 1 || (newRem === 0 && landedRing !== 'D' && landedRing !== 'BULL')) {
    return {
      outcome: 'bust',
      remLeft: remBefore,
      landedCode,
      nextTarget: null,
      needsAction: false,
      label: `BUST! (${landedCode} on ${remBefore})`,
    };
  }

  if (dartsLeftAfter >= 1) {
    if (landedVal === 0) {
      return {
        outcome: 'outside_retry',
        remLeft: remBefore,
        landedCode,
        nextTarget: aimedBed ? aimedBed.code : (remBefore === 50 ? 'BULL' : 'D' + (remBefore / 2)),
        needsAction: true,
        label: `Wired ${aimedBed ? aimedBed.code : 'double'} — 1 dart left!`,
      };
    }
    if (newRem === 50 || (newRem >= 2 && newRem <= 40 && newRem % 2 === 0)) {
      const nextTarget = newRem === 50 ? 'BULL' : 'D' + (newRem / 2);
      return {
        outcome: 'live_halve',
        remLeft: newRem,
        landedCode,
        nextTarget,
        needsAction: true,
        label: `Dropped into ${landedCode} → ${newRem} left (${nextTarget})!`,
      };
    }
    if ((newRem >= 3 && newRem <= 49 && newRem % 2 === 1) || (newRem > 40 && newRem <= 59 && newRem !== 50)) {
      return {
        outcome: 'odd_setup',
        remLeft: newRem,
        landedCode,
        nextTarget: null,
        needsAction: true,
        label: newRem % 2 === 1
          ? `Dropped into ${landedCode} → ${newRem} (odd) — save a double!`
          : `Dropped into ${landedCode} → ${newRem} left — set up a double!`,
      };
    }
    return {
      outcome: 'missed_final',
      remLeft: newRem,
      landedCode,
      nextTarget: null,
      needsAction: false,
      label: `Missed (${landedCode}) — ${newRem} left`,
    };
  }

  return {
    outcome: 'missed_final',
    remLeft: newRem,
    landedCode,
    nextTarget: newRem === 50 ? 'BULL' : (newRem >= 2 && newRem <= 40 && newRem % 2 === 0) ? ('D' + (newRem / 2)) : null,
    needsAction: false,
    label: landedVal === 0 ? `Wired ${aimedBed ? aimedBed.code : 'double'} (${newRem} left)` : `Landed ${landedCode} (${newRem} left)`,
  };
}

// Structured Full-Screen Pub Family Chalk-Talk Theater Scripts (Trev, Bev & Kev — Menu Tour + 10-Level Career: Levels 0–9)
export const TREV_THEATER_LESSONS = {
  MENU_TOUR: {
    id: 'MENU_TOUR',
    speaker: 'trev',
    isWelcomeTour: true,
    tag: 'WELCOME TO THE OCHE · FIND YOUR LEVEL',
    title: 'Welcome to Oche Light (Meet Coach Trev)',
    clipId: 'intro_menu_tour',
    quote: "Alright mate, welcome to Oche Light! I'm Coach Trev — nothing flies on this board until YOU throw it! Take my quick sixty-second interactive tutorial and I'll show you the cabinet slates, your darts in hand, the controls, and your first throws — or jump straight in if you're ready!",
    purpose: 'Master board layout, pub counting, and checkout maths progressively (wrong beds bounce cleanly off the wire!) — earn 8 Pips or Pub Stamps, pass each Trial, and unlock higher levels & real Match Night rivals!',
    cards: [
      { icon: '⚡', title: '1. Adaptive 60s Skill Check', body: '6–10 smart shots that climb when you\'re sharp and stop early if you\'re new — places you straight at your ideal starting level with 1★ Placed credit below!' },
      { icon: '🏆', title: '2. 8 Pips → Pub Trial → Unlock', body: 'Fill 8 Brass Pips on your current level, then pass Trev\'s no-hint Pub Trial to earn Brass Stars and unlock the next level (or Jump Ahead anytime!).' },
      { icon: '🍺', title: '3. Tiered Match Night (301 → 501)', body: 'Clear Level 4 to unlock your first real 301 leg vs Big Dave, Level 5 for 301 Double In vs Steady Eddie, and climb all the way to Ally Pally vs "Razor" Rita!' },
    ],
    ctaLabel: '⚡ Take 60s Skill Check (Recommended) →',
    skipLabel: '🌱 Pure Beginner — Start at Level 0',
  },
  AIM_OCHE_INTRO: {
    id: 'AIM_OCHE_INTRO',
    speaker: 'trev',
    is3BeatIntro: true,
    isOcheIntro: true,
    tag: 'COACH TREV · OCHE THROW CLINIC',
    title: 'How the Oche Pullback & Release Works',
    clipId: 'trev_oche_intro',
    quote: "Hold on mate — before you throw your first live arrow, let me show you the Oche Pullback & Release! Watch the line glide across the board, pull down past the PAUSE LINE to lock your aim, then lift in the GREEN window! Let's take 4 quick practice arrows at 20, 19, 18, and the Bullseye!",
    purpose: 'Master the Oche Light Pullback & Release (Align on Pull → Pause Lock → Release Height) with 4 relaxed practice arrows before throwing for keeps.',
    cards: [
      { icon: '↔️', title: '1. Align Plane on Pull', body: 'Watch the line glide across the board (5 ↔ 20 ↔ 1). Pull straight down past PAUSE LINE as it crosses your target — pulling off-line sends darts wide into neighbours!' },
      { icon: '⏸️', title: '2. Brief Drawback Pause', body: 'Crossing PAUSE LINE locks your horizontal line and starts the smooth 2-pass release arc. Your pull pace sets your cadence — slide back up once if you want to step back.' },
      { icon: '↕️', title: '3. Lift in GREEN (Early = High, Late = Low)', body: 'Lift your thumb (or Spacebar) inside the GREEN window for a dead-level strike! Early floats high, late drops low — stay steady across 3 darts for ⚡ IN RHYTHM & 🔥 LOCKED GROOVE.' },
    ],
    ctaLabel: '🎯 Practice 4 Oche Throws with Trev (20 · 19 · 18 · Bull) →',
    skipLabel: 'Skip — I Know the Oche Throw',
  },
  AIM_3BEAT_INTRO: {
    id: 'AIM_3BEAT_INTRO',
    speaker: 'trev',
    is3BeatIntro: true,
    tag: 'COACH TREV · 3-BEAT AIMING CLINIC',
    title: 'How the 3-Beat Aiming System Works',
    clipId: 'trev_3beat_intro',
    quote: "Hold on mate — before you throw your first live arrow, let me show you the 3-Beat Aiming System! Beat 1 is Focus: tap green to slow the bars down. Beat 2 is Line: keep it straight off the neighbour wires. Beat 3 is Height: drop it right in! Let's take 4 quick practice arrows at 20, 19, 18, and the Bullseye!",
    purpose: 'Master the 3-Beat Oche Rhythm (Focus → Line → Height) with 4 relaxed practice darts at 20, 19, 18 & Bullseye before throwing for keeps.',
    cards: [
      { icon: '🎯', title: '1. Focus / Grip (Beat 1)', body: 'Tap in the GREEN sweet spot to lock a calm grip! Green slows down and widens your Line & Height bars — snatching in the red makes the needle rush and wobble.' },
      { icon: '↔️', title: '2. Horizontal Line (Beat 2)', body: 'Stop the needle dead-centre to fly straight down the wedge and dodge neighbour wires (like 5 & 1 flanking 20, or 7 & 3 flanking 19).' },
      { icon: '↕️', title: '3. Vertical Height (Beat 3)', body: 'Release at the right height to stick the Treble, Double, or Bullseye! Build Flow to widen green zones — or tap 3-Beat ⇄ 2-Beat / Instant anytime.' },
    ],
    ctaLabel: '🎯 Practice 4 Throws with Trev (20 · 19 · 18 · Bull) →',
    skipLabel: 'Skip — I Know the 3-Beat Bars',
  },
  LEVEL_0: {
    id: 'LEVEL_0',
    speaker: 'trev',
    boardDemoId: 'kev_tip_board0',
    tag: 'LEVEL 0 · PURE BEGINNER WARM-UP (SKIPPABLE)',
    title: 'Meet the Board: Rings, Clock Map & Double-Out',
    clipId: 'lesson_l0',
    quote: "Brand new to the oche, mate? Pull up a stool! Learn the 4 rings, where the numbers live, and odd-to-even double-out — or hit Skip for Level 1!",
    purpose: 'Learn dartboard ring anatomy, clock-face number geography, and basic Double-Out odd→even logic with zero mental maths pressure.',
    cards: [
      { icon: '⭕', title: 'Act 1 · Know the 4 Rings', body: 'Outer thin ring = Double (2×). Inner thin ring = Treble (3×). Fat wedges = Single (1×). Green center = Outer Bull (25). Red center = Inner Bull (50, counts as a Double!).' },
      { icon: '🧭', title: 'Act 2 · Clock Map & Wire Neighbors', body: '20 sits at 12 o\'clock (guarded by 5 & 1), 19 at 7 o\'clock (7 & 3), 16 at 8 o\'clock, 11 at 9 o\'clock ("Quarter To"), 6 at 3 o\'clock ("Quarter Past")!' },
      { icon: '⚖️', title: 'Act 3 · Odd → Even & Double-Out', body: 'You MUST finish on a Double (or Red Bull). Leaving 1 busts because D1 (2) is the smallest double! On an odd score like 15, hit an odd single (S7) first to leave an even double (D4)!' },
    ],
    ctaLabel: 'Start Level 0 (Meet the Board) →',
    skipLabel: 'I Know the Board — Skip to Level 1 →',
  },
  LEVEL_1: {
    id: 'LEVEL_1',
    speaker: 'trev',
    boardDemoId: 'kev_memorise_doubles_heart',
    tag: 'LEVEL 1 · DOUBLES BY HEART',
    title: 'Doubles Both Ways: Learn Every Double by Heart',
    clipId: 'lesson_l1',
    quote: "Level 1 — Doubles by Heart! I'll test ya both ways: tap the double for a score, or type what a glowing double's worth. Wrong beds bounce out!",
    purpose: 'Learn the value of every single double (D1–D20 & Bull = 50) off by heart, plus inside-miss Halving Escapes so you never stall on a finish.',
    cards: [
      { icon: '🎯', title: 'Test 1 · Find It on the Board', body: 'I call a total score (e.g. 32 or 36) → click the matching outer double ring (D16 or D18) straight on the 3D dartboard! Wrong beds bounce out cleanly.' },
      { icon: '🔢', title: 'Test 2 · Enter It in the Number Box', body: 'A double bed glows on the board (e.g. D14) → type its total (28) in the 3×4 Number Box on the right! Auto-Call snaps exact right answers in automatically.' },
      { icon: '🧠', title: 'Halving Chains (Inside Misses)', body: 'Memorise every double cold (D1=2 to D20=40). Inside miss on D16? Halve cleanly: D16 → D8 → D4 → D2 → D1 (D20 → D10 → D5)!' },
    ],
    ctaLabel: 'Step Up to Level 1 →',
    skipLabel: 'Skip Intro (I Know Doubles)',
  },
  LEVEL_2: {
    id: 'LEVEL_2',
    speaker: 'trev',
    boardDemoId: 'kev_memorise_trebles_heart',
    tag: 'LEVEL 2 · TREBLES BY HEART',
    title: 'Trebles Both Ways: The 10 Essential Trebles First',
    clipId: 'lesson_l2',
    quote: "Level 2 — Trebles by Heart! Start with the 10 big scoring trebles both ways, and don't let Treble 14 being 42 mug you off!",
    purpose: 'Master the 10 Essential Trebles (T10, T12–T20) BOTH ways in under 2 seconds first, then build out wire neighbors & the full clock.',
    cards: [
      { icon: '🎯', title: 'Test 1 · Find the Treble on the Board', body: 'I call a treble total (e.g. 57 or 51) → click the matching inner treble ring (T19 or T17) directly on the 3D board!' },
      { icon: '🔢', title: 'Test 2 · Enter the Total in the Number Box', body: 'A treble glows on the board (e.g. T14) → type its value (42) into the 3×4 Number Box (keyboard digits or click keys)!' },
      { icon: '🧠', title: 'The 10 Essential Trebles (<2s Both Ways!)', body: 'Start with just 10 trebles cold: T10=30, T12=36, T13=39, T14=42 (#1 tripwire!), T15=45, T16=48, T17=51, T18=54, T19=57, T20=60 — both T17→51 AND 51→T17!' },
    ],
    ctaLabel: 'Step Up to Level 2 →',
    skipLabel: 'Skip Intro (I Know Trebles)',
  },
  LEVEL_3: {
    id: 'LEVEL_3',
    speaker: 'kev',
    boardDemoId: 'kev_tip_croupier',
    introLead: {
      who: 'trev',
      clipId: 'trev_intro_kev_proud',
      text: "Right mate, meet our boy Kev! Eleven years old, proper darts boffin — and between you and me, I taught him everything he knows! Go on, son!",
    },
    tag: 'LEVEL 3 · MEET KEV · CROUPIER ADDING IN 3 PARTS',
    title: '3-Dart Adding: Lock the 2-Dart Anchor First, Then Count On',
    clipId: 'kev_lesson_l3_croupier',
    quote: "Cheers Dad — though Mum knows I learnt this myself! Never add three darts one by one: lock the 2-dart anchor pair first, then count on!",
    purpose: 'Build 3-dart speed in 3 clear stages: Part 1 (2-Dart Anchors only) → Part 2 (2-Step Anchor + 3rd Dart) → Part 3 (Full 3-Dart Visits).',
    cards: [
      { icon: '1️⃣', title: 'Part 1 · 2-Dart Anchor Pairs First (Only 2 Darts!)', body: 'Learn these cold first: T20+S20 = 80 · T19+S19 = 76 · T18+S18 = 72 · T17+S17 = 68 · T16+S16 = 64 · plus 2×T pairs (T20+T19 = 117, 2×T19 = 114).' },
      { icon: '2️⃣', title: 'Part 2 · Spot the Pair, Then Add the 3rd Dart', body: 'On a 3-dart visit like T19 + S19 + S7, never do 57 + 19 + 7! Call the gold anchor pair first (76), then count on +7 = 83!' },
    ],
    ctaLabel: 'Got It — Start Part 1 (2-Dart Anchors)! →',
    skipLabel: 'Skip Lesson (Already Learnt)',
  },
  LEVEL_4: {
    id: 'LEVEL_4',
    speaker: 'kev',
    boardDemoId: 'kev_tip_roundhop',
    tag: 'LEVEL 4 · KEV · 3-PART CHALKBOARD SUBTRACTION',
    title: '301 Countdown: Bridge-to-100 Subtraction in 3 Easy Parts',
    clipId: 'kev_lesson_l4',
    quote: "Never borrow digits in your head! For big subtractions, work out what's left to 100, drop 100 off your score, then add the carry-over back!",
    purpose: 'Master the 3-Part Bridge-to-100 subtraction method step by step on the chalkboard BEFORE full-speed 301 & 501 countdowns.',
    cards: [
      { icon: '✍️', title: 'The 3-Part Chalkboard Method (e.g. 217 − 63)', body: 'Part 1: What\'s left to 100? (100 − 63 = 37 carry-over) · Part 2: Drop 100 off 217 (217 → 117) · Part 3: Add +37 back onto 117 (117 + 37 = 154)!' },
      { icon: '⚡', title: 'Tested Step-by-Step First, Then Full Speed!', body: 'In Part 1, Kev tests each of the 3 parts live on the chalkboard. In Parts 2–3, you throw 3 darts and call the full countdown in one shot for ⚡ IN FLOW!' },
    ],
    banter: {
      who: 'trev',
      label: 'Coach Trev chimes in',
      clipId: 'trev_intro_kev_proud_2',
      text: "Drop a hundred, add the spare back on — easy! Even I can manage that after two pints, Kev!",
    },
    ctaLabel: 'Step Up to the 301 Chalkboard →',
    skipLabel: 'Skip Lesson (Already Learnt)',
  },
  LEVEL_5: {
    id: 'LEVEL_5',
    speaker: 'kev',
    boardDemoId: 'kev_tip_below60',
    tag: 'LEVEL 5 · KEV EXPLAINS BELOW-60 DOUBLE SMITHS (3 STAMPS)',
    title: 'Below-60 Double Setups, 50 Playbook & Safe Wedges',
    clipId: 'kev_below60_d20',
    quote: "Want Tops from below 60? Just read how far above 40 you are! 57 is 17 above 40, so Single 17 then Tops. And when you need Single 20 on 52, 56, or 60, aim high above the treble wire so you can't bust!",
    purpose: 'Master Below-60 setups in 3 bite-sized Pub Stamps: Core Double Formulas → 50 Playbook, 46/48 Safe Wedges & Traps → All Pub Doubles Cold.',
    cards: [
      { icon: '🔧', title: 'Stamp 1 · Core Last-Digit Tricks', body: 'D20: straight off 40 (47→S7) · D16: −2 (Lower 33–41 → 1–9; Upper 42–51 → stick 1 in front, cap 52!) · D18: +4.' },
      { icon: '🍕', title: 'Stamp 2 · 50 Playbook, 46/48 Safe Wedges & Traps', body: '46: aim 10/6 wire (S10→D18, S6→D20) · 48: aim 16/8 · 50 (2–3 darts): T10 D10 · Aim HIGH on 52/56/60 · NEVER throw 25 on 41/45/49!' },
      { icon: '🎯', title: 'Stamp 3 · All Pub Doubles Cold', body: 'Lock in All 4s (D14/D4: +2), All 8s (D18/D8: +4) and D12 (+6) before stepping up to the Level 5 Pub Trial!' },
    ],
    banter: {
      who: 'bev',
      label: '🍸 Meet Bev (Finishing & Composure Coach!)',
      clipId: 'bev_voice_marbella_gt',
      text: "Move over Trevor, you're giving them palpitations! Finishing's all about breathing out and keeping steady — just like my G&T in a straight glass, not that Marbella goldfish bowl!",
    },
    ctaLabel: 'Start Stamp 1 (Core Formulas Slate) →',
    skipLabel: 'Skip Lesson (Already Learnt)',
  },
  LEVEL_6: {
    id: 'LEVEL_6',
    speaker: 'kev',
    boardDemoId: 'kev_rule_25',
    tag: 'LEVEL 6 · KEV EXPLAINS THE GOLDEN 44 (5 PUB STAMPS)',
    title: 'The Golden 44: Shrink the List → Decade Rules → 5 Outlaws',
    clipId: 'kev_g44_greens_demo',
    quote: "Green Quick Wins are the easiest part of the Golden 44! Zero-endings open on treble 20, Say-60s drop straight to your double, and 71 and 77 skip Rule of 30 so you dodge ugly odd doubles!",
    purpose: 'Collect all 5 Golden 44 Pub Stamps using Fill-the-Slate discovery, Coaster Flash boundary sorting & cold 3D board recall.',
    cards: [
      { icon: '🟢', title: 'Stamp 1 · Shrink 44 Down to 27 (17 Greens & Bulls)', body: 'Knock out 17 easy outs first: Tens (60/80/100), Say-60 (84/88/92/96/98), Treble+40 (82/91/94/97) & all 5 two-dart Bulls (95/101/104/107/110)!' },
      { icon: '🟡', title: 'Stamps 2–4 · Rules 25, 30 & 35 (+ Exact Holes!)', body: '60s (+70) = ALL 10 obey Rule 25 · 70s = Rule 30 (stick 1 in front of 10−d) EXCEPT 71, 73, 77 · 80s = ONLY the 3 high odds 85, 87, 89 (+90) obey Rule 35!' },
      { icon: '🔴', title: 'Stamp 5 · The ONLY 5 Red Outlaws Cold', body: 'Only FIVE scores break every pattern: 73 (T19 D8) · 81 (T19 D12) · 83 (T17 D16) · 86 (T18 D16) · 93 (T19 D18). Lock all 5 to unlock the 10-Shot Trial!' },
    ],
    banter: {
      who: 'bev',
      label: '🍸 Bev (Proud Mum)',
      clipId: 'bev_voice_kev_frosties',
      text: "Listen to my little boffin, love — muttering Rule of 25 into his Frosties! Gets his brains from my side; Trevor takes his shoes off to count past ten!",
    },
    ctaLabel: 'Start Stamp 1 (Greens & Bulls Slate) →',
    skipLabel: 'Skip Lesson (Already Learnt)',
  },
  LEVEL_7: {
    id: 'LEVEL_7',
    speaker: 'kev',
    boardDemoId: 'kev_rule40_43',
    tag: 'LEVEL 7 · KEV EXPLAINS 101–170 BRIDGES & MISS −20 (4 STAMPS)',
    title: 'Ton-Plus Bridges (+40 / +43 / −14) & Single-Miss (−20)',
    clipId: 'kev_lesson_l7_bridges',
    quote: "Level 7 makes every three-digit checkout from 101 to 170 dead simple! Drop the leading 1, add 40 for Treble 20 or 43 for Treble 19, and land straight on a Golden 44 finish!",
    purpose: 'Master all 4 Ton-Plus & Miss-Rule shortcuts one Stamp at a time with Fill-the-Slate worked discovery before cold board recall.',
    cards: [
      { icon: '🌉', title: 'Stamps 1–2 · Rule of 40 (+40) & Single-Miss (−20)', body: 'Hit T20? Drop the 1, add +40 (124→64, 147→87)! Slipped into S19–S15? Drop 20, add back (S19=+1, S18=+2, S17=+3) + 90–95 Bull/25!' },
      { icon: '⚡', title: 'Stamp 3 · Rule of 43 (T19: Drop 1, +40, +3)', body: 'Hit T19 (57)? Drop the 1, add +40, then +3 more (126→69, 129→72, 133→76) straight into your Golden 44!' },
      { icon: '🔥', title: 'Stamp 4 · Two-T19 (−14) & T18 Openers', body: 'Two T19s = 114 → subtract 14 from the last two digits for your double (146→D16, 154→D20), plus T18 openers 108, 122 & 128!' },
    ],
    banter: {
      who: 'bev',
      label: '🍸 Bev fusses over Kev',
      clipId: 'bev_voice_kev_jumper',
      text: "Go on Kev, darling, show 'em the clever bridge — and zip your jumper up, it's brass monkeys by that dartboard!",
      reply: {
        who: 'kev',
        clipId: 'kev_reply_mum_regulars',
        text: "Muuuum, not in front of the regulars! I'm doing the maths demonstration! Right, back to the board!",
      },
    },
    ctaLabel: 'Start Stamp 1 (Rule of 40 Slate) →',
    skipLabel: 'Skip Lesson (Already Learnt)',
  },
  LEVEL_8: {
    id: 'LEVEL_8',
    speaker: 'kev',
    boardDemoId: 'kev_tip_board_audit',
    tag: 'LEVEL 8 · KEV EXPLAINS BOARD MANAGEMENT (3 STAMPS)',
    title: 'Board Management: Darts in Hand, Wire Traps & 7 Bogeys',
    clipId: 'kev_lesson_l8_tactics',
    quote: "Boss prep before 501! Three pro habits: count your darts left in hand, dodge stray-wire traps on 101 to 109, and steer clear of the 7 bogeys!",
    purpose: 'Collect all 3 Board Management Pub Stamps before Championship 501: 1-Dart T10 Hub → 5-Treble Splash Audits → 7 Bogeys & Teen Covers.',
    cards: [
      { icon: '✋', title: 'Stamp 1 · Count Darts in Hand (T10 Hub)', body: 'Down to 1 dart left on 62–70? Switch to T10 (62→D16, 66→D18, 70→D20) instead of chasing a 2-dart route! Drop below 70 on 88/129.' },
      { icon: '🛡️', title: 'Stamp 2 · Dodge Wire Traps on 101–109', body: 'Check BOTH neighboring singles! On 104 (3 darts), T18 risks stray S1→103 (dead!). Switch to T19 (S3→101, S7→97) — zero traps!' },
      { icon: '🚧', title: 'Stamp 3 · The 7 Bogeys (147 Snooker Trick)', body: 'In the 160s, ONLY 160, 161, 164, 167, 170 finish — the other six + 159 are impossible bogeys! Cover 189→S19=170 and 179→S19=160!' },
    ],
    banter: {
      who: 'bev',
      label: '🍸 Bev exposes Trevor',
      clipId: 'bev_voice_kev_t14',
      text: "Trevor tells half the pub he taught Kev everything he knows — truth is, Kev had to explain Treble 14 to his dad last Tuesday!",
    },
    ctaLabel: 'Start Stamp 1 (T10 Hub Slate) →',
    skipLabel: 'Skip Lesson (Already Learnt)',
  },
  LEVEL_9: {
    id: 'LEVEL_9',
    speaker: 'trev',
    tag: 'FINAL LEVEL 9 · CHAMPIONSHIP 501',
    title: 'Full 501 Match, Board IQ & Match-Dart Nerves',
    clipId: 'lesson_l7',
    quote: "Match night at the oche, mate! Chalk your throws, mark your rival, hit Deep Breath on winning doubles — me, Bev, and Kev are all watching!",
    purpose: 'Put every level (0–8) together under real 501 match pressure — memorised beds, fast Croupier counting, the Golden 44, and pro board management.',
    cards: [
      { icon: '📝', title: 'Chalk, Mark Rival & Pre-Calc', body: 'Add your visit, subtract with round hops, mark your rival\'s 3 darts for ⚡ MARKER FLOW, and pre-calc 101–170 checkouts off the oche!' },
      { icon: '🫁', title: 'Hold Your Nerve on Final Doubles', body: 'Going for a winning double or 180? Feel the heartbeat & tunnel vision kick in — tap 🫁 Deep Breath [S] once per visit to exhale, drop your BPM to 74, and pin the double!' },
    ],
    banter: {
      who: 'bev',
      label: 'Bev from the bar',
      clipId: 'bev_voice_nerves',
      text: "Deep breath, darling! Ignore the noisy lot at the bar — steady hand, pin that double, and the next gin's on Trevor!",
    },
    ctaLabel: 'Game On — Play 501! →',
    skipLabel: 'Skip Briefing — Throw Now',
  },
};

// Synchronized Live 3D Dartboard Walkthroughs ("Kev Shows It on the Board!")
// Each beat fires at normalized progress `at` (0..1) of Kev's spoken studio clip (or per-beat clips when present).
export const KEV_DEMO_GROUPS = {
  LEVEL_0: [{ id: 'kev_tip_board0', label: 'Board Rings' }],
  LEVEL_1: [{ id: 'kev_memorise_doubles_heart', label: 'Doubles & Halving' }],
  LEVEL_2: [{ id: 'kev_memorise_trebles_heart', label: '10 Essential Trebles' }],
  LEVEL_3: [
    { id: 'kev_tip_croupier', label: 'Anchor Pairs → Add 3rd' },
    { id: 'kev_switch_combos', label: '20→19→18 Switch' },
  ],
  LEVEL_4: [
    { id: 'kev_tip_roundhop', label: '3-Part Subtract (−100 + ?)' },
  ],
  LEVEL_5: [
    { id: 'kev_below60_d20', label: 'D20 (Off 40)' },
    { id: 'kev_tip_below60', label: 'D16 (−2)' },
    { id: 'kev_below60_d18', label: 'D18 (+4)' },
    { id: 'kev_tip_safe_wedge', label: '46 / 48 / 50' },
  ],
  LEVEL_6: [
    { id: 'kev_rule_25', label: 'Rule of 25' },
    { id: 'kev_rule_30', label: 'Rule of 30 / Comp-10' },
    { id: 'kev_rule_35', label: 'Rule of 35' },
    { id: 'kev_tip_red5', label: '5 Red Outlaws' },
    { id: 'kev_tip_g44_greens', label: 'Green Shortcuts & 71/77' },
  ],
  LEVEL_7: [
    { id: 'kev_tip_miss20', label: 'Miss Rule (−20)' },
    { id: 'kev_rule40_43', label: '+40 / +43 Bridges' },
    { id: 'kev_tip_two_t19', label: 'Two-T19 (−14)' },
  ],
  LEVEL_8: [
    { id: 'kev_tip_sods', label: "Sod's Law (T10)" },
    { id: 'kev_tip_board_audit', label: '5-Treble Traps' },
    { id: 'kev_bogey_stat', label: '7 Bogeys' },
  ],
};

export const KEV_BOARD_DEMOS = {
  kev_rule_25: {
    id: 'kev_rule_25',
    title: 'Rule of 25 (61–69 + Zero-Ending 70)',
    shortLabel: 'Rule of 25',
    clipId: 'kev_demo_r25_0',
    defaultDurSec: 23.25,
    captionText: "Two-second 60s trick (Rule of 25): On 61–69, stick a 1 in front of the last digit for your Treble (68 → T18), then partner to 25 for your Double (18+7=25 → D7)! On Zero-Ending 70, start straight on T20 → D5! Single miss ALWAYS leaves 50 (Bull)!",
    beats: [
      {
        at: 0.00, clear: true,
        stepLabel: 'RULE OF 25 · 61–69 + 70',
        headline: 'Digits 1–9: put a 1 in front · Zero-endings (70): start T20!',
        overlays: {
          numberRings: [11, 12, 13, 14, 15, 16, 17, 18, 19].map(s => ({ sector: s, color: 0xffd76a, opacity: 0.52, pulse: false })),
        },
        slate: {
          header: 'KEV SHOWS · RULE OF 25',
          big: 'T + D = 25',
          sub: '61–69 (put 1 in front) + 70 (Zero Rule)',
          lines: [
            '1. 61–69: stick a 1 in front of last digit -> T11–T19',
            '2. Partner to 25 -> your Double!',
            '3. Zero-Ending Rule (70): ALWAYS starts T20!',
          ],
          footer: 'Watch the 3D board!',
        },
      },
      {
        at: 0.14, clear: true,
        stepLabel: 'STEP 1/4 · 68 → T18',
        headline: '68: last digit is 8 → put a 1 in front → T18 (54)!',
        darts: [{ bed: 'T18', ringHex: 0xffd76a }],
        overlays: {
          numberRings: [{ sector: 18, color: 0xffd76a, opacity: 0.98, pulse: true }],
          highlights: [{ code: 'T18', color: 0xffd76a, opacity: 0.56, pulse: true }],
        },
        callout: { text: '68 → 8 → T18 (54)', bed: 'T18', style: 'gold' },
        slate: {
          header: 'RULE OF 25 · EXAMPLE 68',
          big: '68 → T18',
          sub: 'Step 1: put 1 in front of 8 = 18',
          lines: [
            '• Works for digits 1–9 (61 → T11 ... 69 → T19)',
            '• 68 ends in 8 -> open on T18 (54)',
            '• Now find the partner to 25...',
          ],
        },
      },
      {
        at: 0.36, clear: false,
        stepLabel: 'STEP 2/4 · 18 + 7 = 25',
        headline: '18 + 7 = 25 → Double 7 right across the wheel spoke!',
        darts: [{ bed: 'D7', ringHex: 0x7ae09f }],
        overlays: {
          numberRings: [
            { sector: 18, color: 0xffd76a, opacity: 0.96, pulse: false },
            { sector: 7, color: 0x7ae09f, opacity: 0.98, pulse: true },
          ],
          highlights: [
            { code: 'T18', color: 0xffd76a, opacity: 0.44 },
            { code: 'D7', color: 0x7ae09f, opacity: 0.58, pulse: true },
          ],
          link: ['T18', 'D7'],
          numberLink: { a: 18, b: 7, color: 0x9ed4f5 },
        },
        callout: { text: '18 + 7 = 25 → D7!', bed: 'D7', style: 'ok' },
        slate: {
          header: 'RULE OF 25 · 68 COMPLETE',
          big: 'T18 · D7',
          sub: '18 + 7 = 25 (54 + 14 = 68 ✓)',
          lines: [
            '• Visual link: T18 & D7 sit opposite on the SAME spoke!',
            '• Next up: why 70 opens on T20 (Zero-Ending Rule)...',
          ],
        },
      },
      {
        at: 0.60, clear: true,
        stepLabel: 'STEP 3/4 · ZERO-ENDING 70',
        headline: 'Ends in 0 (except 60) → ALWAYS starts T20! 20 + 5 = 25 → D5!',
        darts: [{ bed: 'T20', ringHex: 0xffd76a }, { bed: 'D5', ringHex: 0x7ae09f, delay: 0.35 }],
        overlays: {
          numberRings: [
            { sector: 20, color: 0xffd76a, opacity: 0.98, pulse: true },
            { sector: 5, color: 0x7ae09f, opacity: 0.98, pulse: true },
          ],
          highlights: [
            { code: 'T20', color: 0xffd76a, opacity: 0.52 },
            { code: 'D5', color: 0x7ae09f, opacity: 0.56 },
          ],
          link: ['T20', 'D5'],
          numberLink: { a: 20, b: 5, color: 0x9ed4f5 },
        },
        callout: { text: '70 (0-Rule) → T20 D5!', bed: 'T20', style: 'gold' },
        slate: {
          header: 'ZERO-ENDING RULE (70/80/90/100/110)',
          big: '70 → T20 D5',
          sub: 'NOT "1 in front of 0" — Zero Rule!',
          lines: [
            '• Any finish ending in 0 (except 60) opens on T20!',
            '• 70 -> T20 (60) + D5 (10) · 20 + 5 = 25 ✓',
            '• Adjacent visual pair: 20 sits right next to 5!',
          ],
        },
      },
      {
        at: 0.83, clear: true,
        stepLabel: 'STEP 4/4 · MISS RULE = 50',
        headline: 'Single slip (S18 or S20) ALWAYS leaves 50 (Bull) — zero peeking!',
        darts: [{ bed: 'S18', ringHex: 0xf3cc7d }],
        overlays: {
          numberRings: [{ sector: 18, color: 0xf3cc7d, opacity: 0.85 }],
          highlights: [
            { code: 'S18', color: 0xf3cc7d, opacity: 0.44 },
            { code: 'BULL', color: 0x7ae09f, opacity: 0.72, pulse: true },
          ],
          link: ['S18', 'BULL'],
        },
        callout: { text: '68 − S18 = 50 BULL!', bed: 'BULL', style: 'ok' },
        slate: {
          header: 'RULE OF 25 · SAFETY NET',
          big: 'MISS → 50',
          sub: '68 − 18 = 50 · 70 − 20 = 50',
          lines: [
            '• Every single slip on 61–70 leaves exact 50 (Bull)!',
            '• Never pause to subtract mid-visit!',
          ],
          footer: 'Now try one yourself!',
        },
      },
    ],
    practice: {
      mode: 'click_beds',
      prompt: 'Your turn on 64! Put a 1 in front of 4 (T14), then partner to 25 (D11)!',
      steps: [
        { bed: 'T14', hint: '64 ends in 4 — stick a 1 in front for Treble 14!', nextPrompt: 'Nice! Now what adds to 14 to make 25? Tap Double 11!' },
        { bed: 'D11', hint: '14 + 11 = 25 — tap Double 11 on the thin outer ring!' },
      ],
      overlays: { numberRings: [{ sector: 14, color: 0xffd76a, opacity: 0.72, pulse: true }] },
      slate: {
        header: 'YOUR TURN · RULE OF 25',
        big: '64',
        sub: 'Untimed check — tap the 2 darts!',
        lines: ['1. Last digit 4 -> stick 1 in front (T14)', '2. Partner to 25: 14 + ? = 25 (D11)'],
        footer: 'Tap the 3D board · Esc to play',
      },
      successCallout: '64 = T14 D11 ✓',
      successText: 'Nailed it! 64 = T14 (42) + D11 (22) — Rule of 25 locked in!',
    },
  },

  kev_rule_30: {
    id: 'kev_rule_30',
    title: 'Rule of 30 / Complement-to-10 (72–79)',
    shortLabel: 'Rule of 30',
    clipId: 'kev_demo_r30_0',
    defaultDurSec: 23.60,
    captionText: "Seventies shortcut (Rule of 30): Works on 72, 74, 75, 76, 78, 79 (skip 71, 73, 77!). Put 1 in front for Treble (74 → T14), then ask what the last digit needs to make 10 & stick 1 in front (4→6 → D16; 14+16=30)! 75 = T15 D15! Single miss ALWAYS leaves 60!",
    beats: [
      {
        at: 0.00, clear: true,
        stepLabel: 'RULE OF 30 · 72, 74, 75, 76, 78, 79',
        headline: 'Works on even 70s + 75 & 79 — NEVER 71, 73, or 77!',
        overlays: {
          numberRings: [12, 14, 15, 16, 18, 19].map(s => ({ sector: s, color: 0xffd76a, opacity: 0.70, pulse: true })),
        },
        slate: {
          header: 'KEV SHOWS · RULE OF 30',
          big: 'T + D = 30',
          sub: '72, 74, 75, 76, 78, 79 ONLY!',
          lines: [
            '• NOT FDIs: 71, 73, 77 (avoid odd D19/D17/D13!)',
            '• Shortcut: "Complement to 10" + stick a 1 in front!',
          ],
        },
      },
      {
        at: 0.25, clear: true,
        stepLabel: 'STEP 1/4 · 74 → T14',
        headline: '74: put a 1 in front of 4 → T14 (42)!',
        darts: [{ bed: 'T14', ringHex: 0xffd76a }],
        overlays: {
          numberRings: [{ sector: 14, color: 0xffd76a, opacity: 0.98, pulse: true }],
          highlights: [{ code: 'T14', color: 0xffd76a, opacity: 0.56, pulse: true }],
        },
        callout: { text: '74 → 4 → T14 (42)', bed: 'T14', style: 'gold' },
        slate: {
          header: 'RULE OF 30 · EXAMPLE 74',
          big: '74 → T14',
          sub: 'Step 1: put 1 in front of 4 = 14',
          lines: [
            '• Safer than T18 (S1→73)!',
            '• Now ask: what does 4 need to make 10?',
          ],
        },
      },
      {
        at: 0.45, clear: false,
        stepLabel: 'STEP 2/4 · COMPLEMENT TO 10',
        headline: '4 needs 6 to make 10 → stick a 1 in front → D16! (14 + 16 = 30)',
        darts: [{ bed: 'D16', ringHex: 0x7ae09f }],
        overlays: {
          numberRings: [
            { sector: 14, color: 0xffd76a, opacity: 0.95 },
            { sector: 16, color: 0x7ae09f, opacity: 0.98, pulse: true },
          ],
          highlights: [
            { code: 'T14', color: 0xffd76a, opacity: 0.42 },
            { code: 'D16', color: 0x7ae09f, opacity: 0.58, pulse: true },
          ],
          link: ['T14', 'D16'],
          numberLink: { a: 14, b: 16, color: 0x9ed4f5 },
        },
        callout: { text: '4→6 → D16 (14+16=30!)', bed: 'D16', style: 'ok' },
        slate: {
          header: 'COMPLEMENT TO 10 TRICK',
          big: 'T14 · D16',
          sub: '10 − 4 = 6 -> stick 1 in front = D16!',
          lines: [
            '• 72 (2→8): T12 D18 · 74 (4→6): T14 D16',
            '• 76 (6→4): T16 D14 · 78 (8→2): T18 D12',
          ],
        },
      },
      {
        at: 0.68, clear: true,
        stepLabel: 'STEP 3/4 · 75 "ALL THE 15s"',
        headline: '75: 5 needs 5 → T15 + D15 ("All the 15s" · 15 + 15 = 30)!',
        darts: [{ bed: 'T15', ringHex: 0xffd76a }, { bed: 'D15', ringHex: 0x7ae09f, delay: 0.3 }],
        overlays: {
          numberRings: [{ sector: 15, color: 0xffd76a, doubleRing: 0x7ae09f, opacity: 0.98, pulse: true }],
          highlights: [
            { code: 'T15', color: 0xffd76a, opacity: 0.54 },
            { code: 'D15', color: 0x7ae09f, opacity: 0.54 },
          ],
        },
        callout: { text: '75 = T15 + D15!', bed: 'T15', style: 'gold' },
        slate: {
          header: '75 · "ALL THE 15s"',
          big: 'T15 · D15',
          sub: '45 + 30 = 75 · 15 + 15 = 30 ✓',
          lines: [
            '• Stay right in the 15 bed for both darts!',
            '• Miss into S15 -> leaves clean 60!',
          ],
        },
      },
      {
        at: 0.84, clear: true,
        stepLabel: 'STEP 4/4 · MISS RULE = 60',
        headline: 'Single slip ALWAYS leaves 60 → Aim High S20, D20!',
        darts: [{ bed: 'S14', ringHex: 0xf3cc7d }],
        overlays: {
          aimHigh: 'S20',
          highlights: [
            { code: 'S14', color: 0xf3cc7d, opacity: 0.42 },
            { code: 'D20', color: 0x7ae09f, opacity: 0.58, pulse: true },
          ],
        },
        callout: { text: 'Miss → Leaves 60 (S20 D20)!', bed: 'D20', style: 'ok' },
        slate: {
          header: 'RULE OF 30 · SAFETY NET',
          big: 'MISS → 60',
          sub: '74−14=60 · 75−15=60 · 78−18=60',
          lines: [
            '• Aim high above T20 on 60 -> S20 leaves Tops!',
          ],
          footer: 'Now try one yourself!',
        },
      },
    ],
    practice: {
      mode: 'click_beds',
      prompt: 'Your turn on 78! Stick 1 in front of 8 (T18), then 8 needs 2 → D12!',
      steps: [
        { bed: 'T18', hint: '78 ends in 8 — put a 1 in front for Treble 18!', nextPrompt: 'Nice! 8 needs 2 to make 10 (18 + 12 = 30) — tap Double 12!' },
        { bed: 'D12', hint: '18 + 12 = 30 — tap Double 12 on the thin outer ring!' },
      ],
      overlays: { numberRings: [{ sector: 18, color: 0xffd76a, opacity: 0.72, pulse: true }] },
      slate: {
        header: 'YOUR TURN · RULE OF 30',
        big: '78',
        sub: 'Untimed check — tap the 2 darts!',
        lines: ['1. Last digit 8 -> stick 1 in front (T18)', '2. 8 needs 2 to make 10 -> stick 1 in front (D12)'],
        footer: 'Tap the 3D board · Esc to play',
      },
      successCallout: '78 = T18 D12 ✓',
      successText: 'Spot-on! 78 = T18 (54) + D12 (24) — 18 + 12 = 30!',
    },
  },

  kev_rule_35: {
    id: 'kev_rule_35',
    title: 'Rule of 35 (85, 87, 89 + Zero-Ending 90)',
    shortLabel: 'Rule of 35',
    clipId: 'kev_demo_r35_0',
    defaultDurSec: 22.32,
    captionText: "Eighties shortcut (Rule of 35 — 85, 87, 89 + Zero-Ending 90): Put 1 in front on 85/87/89 (87 → T17), then add to 35 for your Double (17+18=35 → D18)! On Zero-Ending 90, start on T20 → D15! Single miss ALWAYS leaves 70!",
    beats: [
      {
        at: 0.00, clear: true,
        stepLabel: 'RULE OF 35 · 85, 87, 89 + 90',
        headline: 'Odd mid-80s (85/87/89) + Zero-Ending 90 → T + D = 35!',
        overlays: {
          numberRings: [15, 17, 19, 20].map(s => ({ sector: s, color: 0xffd76a, opacity: 0.72, pulse: true })),
        },
        slate: {
          header: 'KEV SHOWS · RULE OF 35',
          big: 'T + D = 35',
          sub: '85, 87, 89 (put 1 in front) + 90 (Zero Rule)',
          lines: [
            '• 85 -> T15 D20 · 87 -> T17 D18 · 89 -> T19 D16',
            '• 90 (Zero-Ending Rule) -> T20 D15!',
          ],
        },
      },
      {
        at: 0.14, clear: true,
        stepLabel: 'STEP 1/4 · 87 → T17',
        headline: '87: put a 1 in front of 7 → T17 (51)!',
        darts: [{ bed: 'T17', ringHex: 0xffd76a }],
        overlays: {
          numberRings: [{ sector: 17, color: 0xffd76a, opacity: 0.98, pulse: true }],
          highlights: [{ code: 'T17', color: 0xffd76a, opacity: 0.56, pulse: true }],
        },
        callout: { text: '87 → 7 → T17 (51)', bed: 'T17', style: 'gold' },
        slate: {
          header: 'RULE OF 35 · EXAMPLE 87',
          big: '87 → T17',
          sub: 'Step 1: put 1 in front of 7 = 17',
          lines: [
            '• T17 = 51 (10 Essential Trebles!)',
            '• Now what adds to 35?',
          ],
        },
      },
      {
        at: 0.36, clear: false,
        stepLabel: 'STEP 2/4 · 17 + 18 = 35',
        headline: '17 + 18 = 35 → Double 18 (consecutive step UP: 17 → 18)!',
        darts: [{ bed: 'D18', ringHex: 0x7ae09f }],
        overlays: {
          numberRings: [
            { sector: 17, color: 0xffd76a, opacity: 0.95 },
            { sector: 18, color: 0x7ae09f, opacity: 0.98, pulse: true },
          ],
          highlights: [
            { code: 'T17', color: 0xffd76a, opacity: 0.42 },
            { code: 'D18', color: 0x7ae09f, opacity: 0.58, pulse: true },
          ],
          link: ['T17', 'D18'],
          numberLink: { a: 17, b: 18, color: 0x9ed4f5 },
        },
        callout: { text: '17 + 18 = 35 → D18!', bed: 'D18', style: 'ok' },
        slate: {
          header: 'RULE OF 35 · 87 COMPLETE',
          big: 'T17 · D18',
          sub: '51 + 36 = 87 · 17 + 18 = 35 ✓',
          lines: [
            '• Visual link: consecutive step UP (17 -> 18)!',
            '• Next: Zero-Ending 90...',
          ],
        },
      },
      {
        at: 0.60, clear: true,
        stepLabel: 'STEP 3/4 · ZERO-ENDING 90',
        headline: '90 ends in 0 → Zero-Ending Rule starts T20! 20 + 15 = 35 → D15!',
        darts: [{ bed: 'T20', ringHex: 0xffd76a }, { bed: 'D15', ringHex: 0x7ae09f, delay: 0.32 }],
        overlays: {
          numberRings: [
            { sector: 20, color: 0xffd76a, opacity: 0.98, pulse: true },
            { sector: 15, color: 0x7ae09f, opacity: 0.98, pulse: true },
          ],
          highlights: [
            { code: 'T20', color: 0xffd76a, opacity: 0.52 },
            { code: 'D15', color: 0x7ae09f, opacity: 0.56 },
          ],
          link: ['T20', 'D15'],
          numberLink: { a: 20, b: 15, color: 0x9ed4f5 },
        },
        callout: { text: '90 (0-Rule) → T20 D15!', bed: 'D15', style: 'gold' },
        slate: {
          header: 'ZERO-ENDING RULE · 90',
          big: '90 → T20 D15',
          sub: '60 + 30 = 90 · 20 + 15 = 35 ✓',
          lines: [
            '• 90 ends in 0 -> ALWAYS starts on T20!',
            '• 20 + 15 = 35 -> D15 (or alt T18 D18)!',
          ],
        },
      },
      {
        at: 0.83, clear: true,
        stepLabel: 'STEP 4/4 · MISS RULE = 70',
        headline: 'Single slip ALWAYS leaves 70 — still a live 2-dart finish!',
        darts: [{ bed: 'S17', ringHex: 0xf3cc7d }],
        overlays: {
          numberRings: [
            { sector: 20, color: 0x7ae09f, opacity: 0.85, pulse: true },
            { sector: 5, color: 0x7ae09f, opacity: 0.72 },
          ],
          highlights: [{ code: 'S17', color: 0xf3cc7d, opacity: 0.44 }],
        },
        callout: { text: '87 − S17 = 70 (T20 D5!)', bed: 'S17', style: 'ok' },
        slate: {
          header: 'RULE OF 35 · SAFETY NET',
          big: 'MISS → 70',
          sub: '85−15=70 · 87−17=70 · 89−19=70 · 90−20=70',
          lines: [
            '• Every single slip leaves exact 70 (live 2-dart out)!',
          ],
          footer: 'Now try one yourself!',
        },
      },
    ],
    practice: {
      mode: 'click_beds',
      prompt: 'Your turn on 85! Stick 1 in front of 5 (T15), then 15 + ? = 35 (D20)!',
      steps: [
        { bed: 'T15', hint: '85 ends in 5 — stick a 1 in front for Treble 15!', nextPrompt: 'Nice! 15 + 20 = 35 — tap Double 20 (Tops)!' },
        { bed: 'D20', hint: '15 + 20 = 35 — tap Double 20 right at 12 o\'clock!' },
      ],
      overlays: { numberRings: [{ sector: 15, color: 0xffd76a, opacity: 0.72, pulse: true }] },
      slate: {
        header: 'YOUR TURN · RULE OF 35',
        big: '85',
        sub: 'Untimed check — tap the 2 darts!',
        lines: ['1. Last digit 5 -> stick 1 in front (T15)', '2. 15 + 20 = 35 -> Double 20 (Tops!)'],
        footer: 'Tap the 3D board · Esc to play',
      },
      successCallout: '85 = T15 D20 ✓',
      successText: 'Class! 85 = T15 (45) + D20 (40) — 15 + 20 = 35!',
    },
  },

  kev_tip_red5: {
    id: 'kev_tip_red5',
    title: 'The 5 Red Outlaws (Final 5 Cold!)',
    shortLabel: '5 Red Outlaws',
    clipId: 'kev_demo_red5_0',
    defaultDurSec: 19.35,
    captionText: "The 5 Red Outlaws (no formula — lock these 5 cold!): 73 = T19 D8 · 81 = T19 D12 · 83 = T17 D16 · 86 = T18 D16 · 93 = T19 D18!",
    beats: [
      {
        at: 0.00, clear: true,
        stepLabel: 'RED OUTLAWS · 5 NO-PATTERN SCORES',
        headline: 'Only FIVE scores break every rule — lock these 5 cold to master all 44!',
        overlays: { numberRings: [19, 18, 17].map(s => ({ sector: s, color: 0xf0685e, opacity: 0.80, pulse: true })) },
        slate: {
          header: 'THE 5 RED OUTLAWS',
          big: '73·81·83·86·93',
          sub: 'No formula — learn these 5 parrot fashion!',
          lines: ['73=T19 D8 · 81=T19 D12 · 83=T17 D16', '86=T18 D16 · 93=T19 D18'],
        },
      },
      {
        at: 0.28, clear: true,
        stepLabel: '1/5 · 73 = T19 D8',
        headline: '73 = T19 (57) + D8 (16) · Miss S19 → 54',
        darts: [{ bed: 'T19', ringHex: 0xf0685e }, { bed: 'D8', ringHex: 0x7ae09f, delay: 0.25 }],
        overlays: {
          numberRings: [{ sector: 19, color: 0xf0685e, pulse: true }, { sector: 8, color: 0x7ae09f, pulse: true }],
          link: ['T19', 'D8'],
        },
        callout: { text: '73 → T19 D8', bed: 'T19', style: 'gold' },
      },
      {
        at: 0.44, clear: true,
        stepLabel: '2/5 · 81 = T19 D12',
        headline: '81 = T19 (57) + D12 (24) · Miss S19 → 62',
        darts: [{ bed: 'T19', ringHex: 0xf0685e }, { bed: 'D12', ringHex: 0x7ae09f, delay: 0.25 }],
        overlays: {
          numberRings: [{ sector: 19, color: 0xf0685e, pulse: true }, { sector: 12, color: 0x7ae09f, pulse: true }],
          link: ['T19', 'D12'],
        },
        callout: { text: '81 → T19 D12', bed: 'D12', style: 'gold' },
      },
      {
        at: 0.58, clear: true,
        stepLabel: '3/5 · 83 = T17 D16',
        headline: '83 = T17 (51) + D16 (32) · Miss S17 → 66',
        darts: [{ bed: 'T17', ringHex: 0xf0685e }, { bed: 'D16', ringHex: 0x7ae09f, delay: 0.25 }],
        overlays: {
          numberRings: [{ sector: 17, color: 0xf0685e, pulse: true }, { sector: 16, color: 0x7ae09f, pulse: true }],
          link: ['T17', 'D16'],
        },
        callout: { text: '83 → T17 D16', bed: 'T17', style: 'gold' },
      },
      {
        at: 0.72, clear: true,
        stepLabel: '4/5 · 86 = T18 D16',
        headline: '86 = T18 (54) + D16 (32) · Miss S18 → 68',
        darts: [{ bed: 'T18', ringHex: 0xf0685e }, { bed: 'D16', ringHex: 0x7ae09f, delay: 0.25 }],
        overlays: {
          numberRings: [{ sector: 18, color: 0xf0685e, pulse: true }, { sector: 16, color: 0x7ae09f, pulse: true }],
          link: ['T18', 'D16'],
        },
        callout: { text: '86 → T18 D16', bed: 'T18', style: 'gold' },
      },
      {
        at: 0.85, clear: true,
        stepLabel: '5/5 · 93 = T19 D18',
        headline: '93 = T19 (57) + D18 (36) · 19 down to 18 · Miss S19 → 74',
        darts: [{ bed: 'T19', ringHex: 0xf0685e }, { bed: 'D18', ringHex: 0x7ae09f, delay: 0.25 }],
        overlays: {
          numberRings: [{ sector: 19, color: 0xf0685e, pulse: true }, { sector: 18, color: 0x7ae09f, pulse: true }],
          link: ['T19', 'D18'],
        },
        callout: { text: '93 → T19 D18', bed: 'D18', style: 'ok' },
      },
    ],
    practice: {
      mode: 'click_beds',
      prompt: 'Quick memory check! Tap Red Outlaw 86 on the board (T18 then D16)!',
      steps: [
        { bed: 'T18', hint: 'Red Outlaw 86 starts on Treble 18 (54)!', nextPrompt: 'Lovely! 86 − 54 = 32 — tap Double 16!' },
        { bed: 'D16', hint: 'Finish 86 on Double 16 (32)!' },
      ],
      overlays: { numberRings: [{ sector: 18, color: 0xf0685e, opacity: 0.72, pulse: true }] },
      slate: {
        header: 'YOUR TURN · RED OUTLAW 86',
        big: '86',
        sub: 'Tap the 2-dart route by sight!',
        lines: ['• 86 = T18 (54) + D16 (32)', '• Memorise 73, 81, 83, 86, 93 first!'],
        footer: 'Tap the 3D board · Esc to play',
      },
      successCallout: '86 = T18 D16 ✓',
      successText: 'Locked in! 86 = T18 D16 — one Red Outlaw down!',
    },
  },

  kev_below60_d20: {
    id: 'kev_below60_d20',
    title: 'Below-60 for Tops (D20 — Read Off 40!)',
    shortLabel: 'D20 (Off 40)',
    clipId: 'kev_below60_d20',
    defaultDurSec: 16.96,
    captionText: "Want Tops from below 60? Just read how far above 40 you are! 57 is 17 above 40, so Single 17 then Tops. And when you need Single 20 on 52, 56, or 60, aim high above the treble wire so you can't bust!",
    beats: [
      {
        at: 0.00, clear: true,
        stepLabel: '1/3 · READ STRAIGHT OFF 40!',
        headline: 'For D20 (40): just read how far above 40 you are — zero maths!',
        overlays: { highlights: [{ code: 'D20', color: 0x7ae09f, opacity: 0.62, pulse: true }], numberRings: [{ sector: 20, color: 0x7ae09f, pulse: true }] },
        slate: {
          header: 'BELOW-60 · TOPS (D20)',
          big: 'OFF 40!',
          sub: 'Easiest double on the board',
          lines: ['• 41–59: just subtract 40 visually!', '• 57 is 17 above 40 -> S17, Tops!'],
        },
      },
      {
        at: 0.34, clear: true,
        stepLabel: '2/3 · EXAMPLE: 57 → S17 D20',
        headline: '57 is 17 above 40 → hit Single 17, then Double 20 (Tops)!',
        darts: [{ bed: 'S17', ringHex: 0xffd76a }, { bed: 'D20', ringHex: 0x7ae09f, delay: 0.35 }],
        overlays: { highlights: [{ code: 'S17', color: 0xffd76a, opacity: 0.48 }, { code: 'D20', color: 0x7ae09f, opacity: 0.58 }], link: ['S17', 'D20'] },
        callout: { text: '57 − 40 = S17 → D20!', bed: 'S17', style: 'gold' },
        slate: {
          header: 'D20 EXAMPLE · 57',
          big: '57 → S17 D20',
          sub: '17 above 40 = Single 17',
          lines: ['• 57 − 17 = 40 (Tops ✓)', '• Works all the way from 41 up to 60!'],
        },
      },
      {
        at: 0.66, clear: true,
        stepLabel: '3/3 · AIM HIGH ON S20 (52 / 56 / 60)!',
        headline: 'Aiming S20 on 52 (D16), 56 (D18) or 60 (D20)? Aim HIGH above T20 — hitting T20 (60) BUSTS!',
        darts: [{ bed: 'S20', ringHex: 0xffd76a }],
        overlays: { aimHigh: 'S20', highlights: [{ code: 'S20', color: 0xffd76a, opacity: 0.48 }, { code: 'D20', color: 0x7ae09f, opacity: 0.52 }] },
        callout: { text: 'Aim HIGH above T20!', bed: 'S20', style: 'ok' },
        slate: {
          header: 'ANTI-BUST TIP · AIM HIGH ON S20',
          big: 'AIM HIGH!',
          sub: 'S20 on 52 (D16) · 56 (D18) · 60 (D20)',
          lines: ['• Hitting T20 (60) busts 52, 56 & 60!', '• Aim in the fat outer single above T20!'],
        },
      },
    ],
    practice: {
      mode: 'click_beds',
      prompt: 'Your turn on 53 for Tops! Read off 40 → tap S13 then D20!',
      steps: [
        { bed: 'S13', hint: '53 is 13 above 40 — tap Single 13!', nextPrompt: 'Nice! 53 − 13 = 40 — tap Double 20 (Tops)!' },
        { bed: 'D20', hint: 'Tap Double 20 right at 12 o\'clock!' },
      ],
      overlays: { numberRings: [{ sector: 13, color: 0xffd76a, opacity: 0.72, pulse: true }] },
      slate: {
        header: 'YOUR TURN · TOPS (D20)',
        big: '53',
        sub: 'Read straight off 40!',
        lines: ['1. How far is 53 above 40? (S13)', '2. Finish on Tops (D20)!'],
        footer: 'Tap the 3D board · Esc to play',
      },
      successCallout: '53 = S13 D20 ✓',
      successText: 'Effortless! 53 − S13 = 40 (Tops)!',
    },
  },

  kev_below60_d18: {
    id: 'kev_below60_d18',
    title: 'Below-60 for D18 (+4 Last-Digit Trick!)',
    shortLabel: 'D18 (+4)',
    clipId: 'kev_below60_d18',
    defaultDurSec: 16.72,
    captionText: "Want Double 18 from below 60? Add 4 to the last digit! 51 → 1+4=5 → stick 1 in front → S15 D18! Just watch 42: Lower Half → S6 D18 (never S16)!",
    beats: [
      {
        at: 0.00, clear: true,
        stepLabel: '1/3 · D18 TRICK: ADD +4!',
        headline: 'For D18 (36): take the last digit and add +4!',
        overlays: { highlights: [{ code: 'D18', color: 0x7ae09f, opacity: 0.62, pulse: true }], numberRings: [{ sector: 18, color: 0x7ae09f, pulse: true }] },
        slate: {
          header: 'BELOW-60 · D18 (+4)',
          big: 'LAST DIGIT +4',
          sub: 'Works for D18 (36) AND D8 (16)!',
          lines: ['• Lower Half (37–45): single 1–9', '• Upper Half (46–55): stick 1 in front (10–19)'],
        },
      },
      {
        at: 0.30, clear: true,
        stepLabel: '2/3 · EXAMPLE: 51 → S15 D18',
        headline: '51 (Upper Half): 1 + 4 = 5 → stick 1 in front → S15, D18!',
        darts: [{ bed: 'S15', ringHex: 0xffd76a }, { bed: 'D18', ringHex: 0x7ae09f, delay: 0.35 }],
        overlays: { highlights: [{ code: 'S15', color: 0xffd76a, opacity: 0.48 }, { code: 'D18', color: 0x7ae09f, opacity: 0.58 }], link: ['S15', 'D18'] },
        callout: { text: '51: 1+4=5 → S15 D18!', bed: 'S15', style: 'gold' },
        slate: {
          header: 'D18 EXAMPLE · 51',
          big: '51 → S15 D18',
          sub: '1 + 4 = 5 -> stick 1 in front = S15',
          lines: ['• 51 − 15 = 36 (D18 ✓)', '• Now watch the famous 42 trap...'],
        },
      },
      {
        at: 0.64, clear: true,
        stepLabel: '3/3 · WATCH 42 (LOWER HALF!)',
        headline: '42 is Lower Half (37–45): 2 + 4 = 6 → S6 D18 (NEVER S16!)',
        darts: [{ bed: 'S6', ringHex: 0xffd76a }, { bed: 'D18', ringHex: 0x7ae09f, delay: 0.35 }],
        overlays: { highlights: [{ code: 'S6', color: 0xffd76a, opacity: 0.48 }, { code: 'D18', color: 0x7ae09f, opacity: 0.58 }], trapBeds: ['S16'], link: ['S6', 'D18'] },
        callout: { text: '42 → S6 D18 (NOT S16!)', bed: 'D18', style: 'ok' },
        slate: {
          header: 'D18 TRAP · WATCH 42!',
          big: '42 → S6 D18',
          sub: 'S16 would leave 26 (D13)!',
          lines: ['• 42 is under 46 -> Lower Half = S6!', '• Now try one yourself!'],
        },
      },
    ],
    practice: {
      mode: 'click_beds',
      prompt: 'Your turn on 48 for D18! 8 + 4 = 12 → tap S12 then D18!',
      steps: [
        { bed: 'S12', hint: '48 for D18: 8 + 4 = 12 — tap Single 12!', nextPrompt: 'Nice! 48 − 12 = 36 — tap Double 18!' },
        { bed: 'D18', hint: '36 = Double 18 — tap the thin outer ring on 18!' },
      ],
      overlays: { numberRings: [{ sector: 12, color: 0xffd76a, opacity: 0.72, pulse: true }] },
      slate: {
        header: 'YOUR TURN · D18 (+4)',
        big: '48',
        sub: 'Last digit 8 + 4 = 12!',
        lines: ['1. Tap Single 12 (48 − 12 = 36)', '2. Pin Double 18!'],
        footer: 'Tap the 3D board · Esc to play',
      },
      successCallout: '48 = S12 D18 ✓',
      successText: 'Tidy! 48 − S12 = 36 (D18) — +4 trick locked in!',
    },
  },

  kev_tip_below60: {
    id: 'kev_tip_below60',
    title: 'Below-60 for D16 (−2 Trick · Lower vs Upper Half)',
    shortLabel: 'D16 (−2)',
    clipId: 'kev_demo_b60_0',
    defaultDurSec: 22.46,
    captionText: "Want Double 16 from below 60? Take 2 off the last digit! Lower Half (33–41) throws single 1–9 (38 → S6 D16). Upper Half (42–51) sticks a 1 in front (49 → S17 D16). Max setup is 52!",
    beats: [
      {
        at: 0.00, clear: true,
        stepLabel: '1/3 · D16 TRICK: MINUS 2!',
        headline: 'For D16 (32): take 2 off the last digit! Lower = 1–9 · Upper = 10–19!',
        overlays: { highlights: [{ code: 'D16', color: 0x7ae09f, opacity: 0.62, pulse: true }], numberRings: [{ sector: 16, color: 0x7ae09f, pulse: true }] },
        slate: {
          header: 'BELOW-60 · D16 (−2)',
          big: 'LAST DIGIT −2',
          sub: 'Lower Half (33–41) vs Upper Half (42–51)',
          lines: [
            '• Lower Half -> throw single 1–9',
            '• Upper Half -> stick a 1 in front (10–19)',
            '• Hard ceiling = 52 (S20 D16)!',
          ],
        },
      },
      {
        at: 0.25, clear: true,
        stepLabel: '2/3 · LOWER HALF: 38 → S6 D16',
        headline: '38 (Lower Half 33–41): 8 − 2 = 6 → Single 6, Double 16!',
        darts: [{ bed: 'S6', ringHex: 0xffd76a }, { bed: 'D16', ringHex: 0x7ae09f, delay: 0.35 }],
        overlays: {
          highlights: [{ code: 'S6', color: 0xffd76a, opacity: 0.48 }, { code: 'D16', color: 0x7ae09f, opacity: 0.56 }],
          link: ['S6', 'D16'],
        },
        callout: { text: '38 (Lower) → S6 D16!', bed: 'S6', style: 'gold' },
        slate: {
          header: 'D16 (−2) · LOWER HALF (33–41)',
          big: '38 → S6 D16',
          sub: '8 − 2 = 6 (single 1–9)',
          lines: ['• 38 − 6 = 32 (D16 ✓)', '• Now compare Upper Half (42–51)...'],
        },
      },
      {
        at: 0.60, clear: true,
        stepLabel: '3/3 · UPPER HALF: 49 → S17 D16',
        headline: '49 (Upper Half 42–51): 9 − 2 = 7 → stick 1 in front → S17 D16! (Max 52!)',
        darts: [{ bed: 'S17', ringHex: 0xffd76a }, { bed: 'D16', ringHex: 0x7ae09f, delay: 0.35 }],
        overlays: {
          highlights: [{ code: 'S17', color: 0xffd76a, opacity: 0.48 }, { code: 'D16', color: 0x7ae09f, opacity: 0.56 }],
          link: ['S17', 'D16'],
        },
        callout: { text: '49 (Upper) → S17 D16!', bed: 'S17', style: 'ok' },
        slate: {
          header: 'D16 (−2) · UPPER HALF (42–51)',
          big: '49 → S17 D16',
          sub: '9 − 2 = 7 -> stick 1 in front = S17!',
          lines: ['• 49 − 17 = 32 (D16 ✓)', '• Max setup = 52 (S20 D16) · Now try one!'],
        },
      },
    ],
    practice: {
      mode: 'click_beds',
      prompt: 'Your turn on 47 for D16! Upper Half: 7 − 2 = 5 → stick 1 in front (S15), then D16!',
      steps: [
        { bed: 'S15', hint: '47 is Upper Half (42–51): 7 − 2 = 5, stick 1 in front → Single 15!', nextPrompt: 'Spot-on! 47 − 15 = 32 — tap Double 16!' },
        { bed: 'D16', hint: '32 = Double 16 — tap the thin outer ring on 16!' },
      ],
      overlays: { numberRings: [{ sector: 15, color: 0xffd76a, opacity: 0.72, pulse: true }] },
      slate: {
        header: 'YOUR TURN · D16 (−2)',
        big: '47',
        sub: 'Upper Half (42–51): last digit −2 + 1 in front',
        lines: ['1. 7 − 2 = 5 -> Single 15', '2. Finish on Double 16 (32)!'],
        footer: 'Tap the 3D board · Esc to play',
      },
      successCallout: '47 = S15 D16 ✓',
      successText: 'Nailed it! 47 − S15 = 32 (D16) — minus-2 trick locked in!',
    },
  },

  kev_tip_safe_wedge: {
    id: 'kev_tip_safe_wedge',
    title: '46 / 48 Safe Wedges & The 50 Playbook',
    shortLabel: '46 / 48 / 50',
    clipId: 'kev_tip_safe_wedge',
    defaultDurSec: 18.64,
    captionText: "Board-management gems: On 46 aim the 10/6 pizza slice (S10→D18, S6→D20); on 48 aim 16/8 (S16→D16, S8→D20); on 50 with 2–3 darts go T10 D10 (S10 leaves Tops!) or Aim High S18 above T18!",
    beats: [
      {
        at: 0.06, clear: true,
        stepLabel: '1/3 · 46 "10/6 PIZZA SLICE"',
        headline: '46: aim the 10/6 wire → S10 leaves D18 · S6 leaves D20!',
        darts: [{ bed: 'S10', ringHex: 0xffd76a }],
        overlays: {
          highlights: [
            { code: 'S10', color: 0xffd76a, opacity: 0.48 },
            { code: 'S6', color: 0xffd76a, opacity: 0.48 },
            { code: 'D18', color: 0x7ae09f, opacity: 0.52 },
            { code: 'D20', color: 0x7ae09f, opacity: 0.52 },
          ],
          numberRings: [{ sector: 10, color: 0xffd76a, pulse: true }, { sector: 6, color: 0xffd76a, pulse: true }],
        },
        callout: { text: '46 → 10/6 Safe Wedge!', bed: 'S10', style: 'gold' },
        slate: {
          header: '46 · "10/6 SLICE OF PIZZA"',
          big: '10 / 6 WIRE',
          sub: 'Double the target area — zero bust!',
          lines: ['• S10 -> 36 (D18) · S6 -> 40 (D20)', '• Even T10 -> D8 and T6 -> D14!'],
        },
      },
      {
        at: 0.36, clear: true,
        stepLabel: '2/3 · 48 "16/8 REAL ESTATE"',
        headline: '48: aim the 16/8 wire → S16 leaves D16 · S8 leaves D20!',
        darts: [{ bed: 'S8', ringHex: 0xffd76a }],
        overlays: {
          highlights: [
            { code: 'S16', color: 0xffd76a, opacity: 0.48 },
            { code: 'S8', color: 0xffd76a, opacity: 0.48 },
            { code: 'D16', color: 0x7ae09f, opacity: 0.52 },
            { code: 'D20', color: 0x7ae09f, opacity: 0.52 },
          ],
          numberRings: [{ sector: 16, color: 0xffd76a, pulse: true }, { sector: 8, color: 0xffd76a, pulse: true }],
        },
        callout: { text: '48 → 16/8 Safe Wedge!', bed: 'S8', style: 'gold' },
        slate: {
          header: '48 · "16/8 REAL ESTATE"',
          big: '16 / 8 WIRE',
          sub: 'S16 -> D16 · S8 -> D20 (T8 -> D12!)',
          lines: ['• Only T16 busts — huge double-bed safety margin!'],
        },
      },
      {
        at: 0.62, clear: true,
        stepLabel: '3/3 · THE 50 PLAYBOOK',
        headline: '50 (2–3 darts): T10 D10 (S10 leaves Tops!) OR Aim High S18 above T18!',
        darts: [{ bed: 'T10', ringHex: 0xffd76a }, { bed: 'D10', ringHex: 0x7ae09f, delay: 0.3 }],
        overlays: {
          aimHigh: 'S18',
          highlights: [
            { code: 'T10', color: 0xffd76a, opacity: 0.52 },
            { code: 'D10', color: 0x7ae09f, opacity: 0.52 },
            { code: 'D20', color: 0x7ae09f, opacity: 0.44 },
          ],
          link: ['T10', 'D10'],
        },
        callout: { text: '50 → T10 D10 (or Aim High S18!)', bed: 'T10', style: 'ok' },
        slate: {
          header: 'THE 50 PLAYBOOK',
          big: 'T10 · D10',
          sub: 'S10 miss still leaves 40 (Tops!)',
          lines: ['• Prefer D16? Aim HIGH in S18 above T18 (54 busts!)', '• Only throw Bull with 1 dart left & rival close!'],
        },
      },
    ],
    practice: {
      mode: 'click_beds',
      prompt: 'Your turn on 46! Tap EITHER slice of the 10/6 pizza (S10 or S6) to leave a favourite double!',
      steps: [
        { bed: 'S10', anyOf: ['S10', 'S6'], hint: 'On 46, tap Single 10 (leaves D18) OR Single 6 (leaves D20)!' },
      ],
      overlays: { numberRings: [{ sector: 10, color: 0xffd76a, opacity: 0.72, pulse: true }, { sector: 6, color: 0xffd76a, opacity: 0.72, pulse: true }] },
      slate: {
        header: 'YOUR TURN · 46 SAFE WEDGE',
        big: '46',
        sub: 'Tap S10 (→ D18) OR S6 (→ D20)!',
        lines: ['• Aim the wire between 10 & 6!', '• Both leave a fat favourite double!'],
        footer: 'Tap the 3D board · Esc to play',
      },
      successCallout: '46 SAFE WEDGE ✓',
      successText: 'Smart darts! Both S10 (D18) and S6 (D20) leave a clean double!',
    },
  },

  kev_tip_miss20: {
    id: 'kev_tip_miss20',
    title: 'Miss Rule (−20 Add-Back) & 90–95 Bull/25',
    shortLabel: 'Miss Rule (−20)',
    clipId: 'kev_demo_miss20_0',
    defaultDurSec: 16.5,
    captionText: "Miss Rule shortcut: Drop 20 & add back (−19 = −20,+1; −18 = −20,+2; −17 = −20,+3)! And on 90–95, Bull leaves 40–45 same last digit, while 25 adds +5 for an instant 60s FDI!",
    beats: [
      {
        at: 0.05, clear: true,
        stepLabel: '1/3 · DROP 20, ADD BACK',
        headline: '116 − S19: drop 20 (96), add +1 → 97 (T19 D20)!',
        darts: [{ bed: 'S19', ringHex: 0xf3cc7d }],
        overlays: {
          highlights: [{ code: 'S19', color: 0xf3cc7d, opacity: 0.50 }, { code: 'T19', color: 0xffd76a, opacity: 0.42 }, { code: 'D20', color: 0x7ae09f, opacity: 0.50 }],
          numberRings: [{ sector: 19, color: 0xf3cc7d, pulse: true }],
        },
        callout: { text: '116 − 20 + 1 = 97!', bed: 'S19', style: 'gold' },
        slate: {
          header: 'MISS RULE · DROP 20 + ADD BACK',
          big: '−19 = −20, +1',
          sub: '−18 = −20,+2 · −17 = −20,+3',
          lines: ['• 116 − S19 -> 96 + 1 = 97!', '• 104 − S18 -> 84 + 2 = 86!', '• Never borrow digits mid-visit!'],
        },
      },
      {
        at: 0.42, clear: true,
        stepLabel: '2/3 · 104 − S18 = 86',
        headline: '104 − S18: drop 20 (84), add +2 → 86 (T18 D16)!',
        darts: [{ bed: 'S18', ringHex: 0xf3cc7d }],
        overlays: {
          highlights: [{ code: 'S18', color: 0xf3cc7d, opacity: 0.50 }, { code: 'D16', color: 0x7ae09f, opacity: 0.48 }],
          numberRings: [{ sector: 18, color: 0xf3cc7d, pulse: true }],
        },
        callout: { text: '104 − 20 + 2 = 86!', bed: 'S18', style: 'gold' },
      },
      {
        at: 0.65, clear: true,
        stepLabel: '3/3 · 90–95 BULL & 25 SHORTCUT',
        headline: 'On 93: Bull (50) → 43 (same last digit!) · Outer 25 → 68 (+5 → 60s FDI!)',
        darts: [{ bed: 'BULL', ringHex: 0x7ae09f }, { bed: '25', ringHex: 0xffd76a, delay: 0.4 }],
        overlays: {
          highlights: [
            { code: 'BULL', color: 0x7ae09f, opacity: 0.65, pulse: true },
            { code: '25', color: 0xffd76a, opacity: 0.58, pulse: true },
          ],
          numberRings: [{ sector: 18, color: 0xffd76a, opacity: 0.85 }, { sector: 7, color: 0x7ae09f, opacity: 0.85 }],
        },
        callout: { text: '93 → Bull=43 · 25=68!', bed: 'BULL', style: 'ok' },
        slate: {
          header: '90–95 CENTER-BOARD SHORTCUT',
          big: 'BULL=43 · 25=68',
          sub: 'Bull keeps last digit · 25 adds +5!',
          lines: ['• 91→66 · 92→67 · 93→68 · 94→69 · 95→70', '• Stops at 95 (96→71 forces a treble!)'],
        },
      },
    ],
    practice: {
      mode: 'numpad',
      prompt: 'Your turn! You were on 84 and hit Single 18 — drop 20 (64), add +2 = ?',
      expected: 66,
      eqLabel: '84 − S18 =',
      hint: 'Drop 20 from 84 (= 64), then add +2 back → 66!',
      darts: [{ bed: 'S18', ringHex: 0xf3cc7d }],
      overlays: { numberRings: [{ sector: 18, color: 0xf3cc7d, pulse: true }] },
      slate: {
        header: 'YOUR TURN · MISS RULE (−20)',
        big: '84 − 18',
        sub: 'Drop 20, add +2 back!',
        lines: ['1. 84 − 20 = 64', '2. + 2 back = ? (Type on Pub Till!)'],
        footer: 'Untimed check · Esc to play',
      },
      successCallout: '84 − 18 = 66 ✓',
      successText: 'Instant! 84 − 20 = 64, +2 = 66 (T10 D18)!',
    },
  },

  kev_rule40_43: {
    id: 'kev_rule40_43',
    title: 'Rule of 40 (+40) & Rule of 43 (+40, +3)',
    shortLabel: '+40 / +43 Bridges',
    clipId: 'kev_demo_r4043_0',
    defaultDurSec: 21.60,
    captionText: "Drop the leading 1: after T20 add +40 (147 → 87 → T17 D18)! After T19 add +43 (split as +40 then +3: 126 → 69 → T19 D6) — straight into the Golden 44!",
    beats: [
      {
        at: 0.08, clear: true,
        stepLabel: '1/2 · RULE OF 40 (T20 → +40)',
        headline: '147: drop the 1 → 47 + 40 = 87 → T17 D18 (Rule of 35)!',
        darts: [
          { bed: 'T20', ringHex: 0xffd76a },
          { bed: 'T17', ringHex: 0xf3a85b, delay: 0.45 },
          { bed: 'D18', ringHex: 0x7ae09f, delay: 0.90 },
        ],
        overlays: {
          numberRings: [
            { sector: 20, color: 0xffd76a, pulse: true },
            { sector: 17, color: 0xf3a85b, pulse: true },
            { sector: 18, color: 0x7ae09f, pulse: true },
          ],
          highlights: [{ code: 'T20', color: 0xffd76a, opacity: 0.52 }, { code: 'T17', color: 0xf3a85b, opacity: 0.48 }, { code: 'D18', color: 0x7ae09f, opacity: 0.54 }],
          link: ['T17', 'D18'],
        },
        callout: { text: '147 → T20 (+40) → 87!', bed: 'T20', style: 'gold' },
        slate: {
          header: 'RULE OF 40 · T20 BRIDGE',
          big: '147 → 87',
          sub: 'Drop 1, add +40: 47 + 40 = 87!',
          lines: ['• 87 = T17 D18 (Rule of 35!)', '• Works across ALL 101–170 (115 → 55)!'],
        },
      },
      {
        at: 0.52, clear: true,
        stepLabel: '2/2 · RULE OF 43 (T19 → +40, +3)',
        headline: '126: drop the 1 → 26 + 40 (66) + 3 = 69 → T19 D6 (Rule of 25)!',
        darts: [
          { bed: 'T19', ringHex: 0xffd76a },
          { bed: 'T19', ringHex: 0xf3a85b, delay: 0.45, offsetX: 0.05 },
          { bed: 'D6', ringHex: 0x7ae09f, delay: 0.90 },
        ],
        overlays: {
          numberRings: [
            { sector: 19, color: 0xffd76a, pulse: true },
            { sector: 6, color: 0x7ae09f, pulse: true },
          ],
          highlights: [{ code: 'T19', color: 0xffd76a, opacity: 0.52 }, { code: 'D6', color: 0x7ae09f, opacity: 0.56 }],
          link: ['T19', 'D6'],
        },
        callout: { text: '126 → T19 (+43) → 69!', bed: 'T19', style: 'ok' },
        slate: {
          header: 'RULE OF 43 · T19 BRIDGE',
          big: '126 → 69',
          sub: 'Split +43 as +40, then +3!',
          lines: ['• 26 + 40 = 66, + 3 = 69 (T19 D6!)', '• Lands straight inside the Golden 44!'],
        },
      },
    ],
    practice: {
      mode: 'numpad',
      prompt: 'Your turn! On 145 you hit T20 — drop the 1 (45) and add +40 = ?',
      expected: 85,
      eqLabel: '145 − T20 =',
      hint: 'Drop the leading 1 from 145 (= 45), then 45 + 40 = 85!',
      darts: [{ bed: 'T20', ringHex: 0xffd76a }],
      overlays: { numberRings: [{ sector: 20, color: 0xffd76a, pulse: true }] },
      slate: {
        header: 'YOUR TURN · RULE OF 40 (+40)',
        big: '145 − T20',
        sub: 'Drop the leading 1, add +40!',
        lines: ['1. Drop 1 from 145 -> 45', '2. 45 + 40 = ? (Type on Pub Till!)'],
        footer: 'Untimed check · Esc to play',
      },
      successCallout: '145 → 85 (T15 D20) ✓',
      successText: 'Boom! 45 + 40 = 85 (Rule of 35: T15 D20)!',
    },
  },

  kev_tip_two_t19: {
    id: 'kev_tip_two_t19',
    title: 'Two-T19 (114) & Minus-14 Double Finder',
    shortLabel: 'Two-T19 (−14)',
    clipId: 'kev_tip_two_t19',
    defaultDurSec: 17.71,
    captionText: "Two treble 19s = 114! On 130, 134, 138, 142, 146, 150, 154 & 164, subtract 14 from the last two digits for your Double (46 − 14 = 32 → D16)!",
    beats: [
      {
        at: 0.04, clear: true,
        stepLabel: '1/2 · TWO T19s = 114',
        headline: 'Anchor: 2 × T19 = 114! Works on 130..154 (+4 steps) + 164!',
        darts: [
          { bed: 'T19', ringHex: 0xffd76a, offsetX: -0.04 },
          { bed: 'T19', ringHex: 0xffd76a, delay: 0.35, offsetX: 0.05 },
        ],
        overlays: {
          numberRings: [{ sector: 19, color: 0xffd76a, pulse: true }],
          highlights: [{ code: 'T19', color: 0xffd76a, opacity: 0.58, pulse: true }],
        },
        callout: { text: 'T19 + T19 = 114!', bed: 'T19', style: 'gold' },
        slate: {
          header: 'TWO-T19 SEQUENCE (+4 STEPS)',
          big: '2×T19 = 114',
          sub: '130·134·138·142·146·150·154·164',
          lines: ['• Drop the leading 1, then subtract 14!', '• Watch 146 right on the board...'],
        },
      },
      {
        at: 0.56, clear: false,
        stepLabel: '2/2 · 146 → 46 − 14 = 32 (D16)',
        headline: '146: drop 1 → 46 − 14 = 32 → Double 16!',
        darts: [{ bed: 'D16', ringHex: 0x7ae09f }],
        overlays: {
          numberRings: [{ sector: 19, color: 0xffd76a }, { sector: 16, color: 0x7ae09f, pulse: true }],
          highlights: [{ code: 'T19', color: 0xffd76a, opacity: 0.44 }, { code: 'D16', color: 0x7ae09f, opacity: 0.60, pulse: true }],
          link: ['T19', 'D16'],
        },
        callout: { text: '46 − 14 = 32 → D16!', bed: 'D16', style: 'ok' },
        slate: {
          header: 'MINUS-14 DOUBLE FINDER',
          big: '146 → D16',
          sub: 'T19 (57) + T19 (57) + D16 (32) = 146 ✓',
          lines: ['• 154 → 54−14=40 (D20) · 164 → 64−14=50 (Bull)!'],
        },
      },
    ],
    practice: {
      mode: 'click_beds',
      prompt: 'Your turn on 138! Two T19s hit (114) — 38 − 14 = 24 → tap Double 12!',
      steps: [
        { bed: 'D12', hint: '38 − 14 = 24 — tap Double 12 on the thin outer ring!' },
      ],
      darts: [{ bed: 'T19', ringHex: 0xffd76a, offsetX: -0.04 }, { bed: 'T19', ringHex: 0xffd76a, offsetX: 0.05 }],
      overlays: { numberRings: [{ sector: 12, color: 0x7ae09f, opacity: 0.72, pulse: true }] },
      slate: {
        header: 'YOUR TURN · TWO-T19 (−14)',
        big: '138 → ?',
        sub: 'Two T19s = 114 already in the board!',
        lines: ['1. Drop 1 -> 38 − 14 = 24', '2. Tap the winning Double (D12)!'],
        footer: 'Tap the 3D board · Esc to play',
      },
      successCallout: '138 = T19 T19 D12 ✓',
      successText: 'Class! 38 − 14 = 24 (Double 12)!',
    },
  },

  kev_tip_board_audit: {
    id: 'kev_tip_board_audit',
    title: '5-Treble Splash Trap Audit (104 Example)',
    shortLabel: '5-Treble Traps',
    clipId: 'kev_demo_audit_0',
    defaultDurSec: 17.84,
    captionText: "5-Treble Trap Check (104 with 3 darts): T18 is a trap because stray S1 leaves dead 103! Switch to T19 — S3 leaves 101 and S7 leaves 97, zero dead wires on either side!",
    beats: [
      {
        at: 0.08, clear: true,
        stepLabel: '1/2 · 104 TRAP: T18 → S1 = 103!',
        headline: 'On 104 (3 darts): T18 sits next to S1 → 104 − 1 = 103 (NO 2-DART OUT!)',
        darts: [{ bed: 'S1', ringHex: 0xf0685e }],
        overlays: {
          highlights: [{ code: 'T18', color: 0xf0685e, opacity: 0.48 }],
          trapBeds: ['S1', 'S5'],
          numberRings: [{ sector: 18, color: 0xf0685e, pulse: true }, { sector: 1, color: 0xf0685e, pulse: true }],
        },
        callout: { text: 'TRAP! S1 → 103 DEAD!', bed: 'S1', style: 'warn' },
        slate: {
          header: '5-TREBLE AUDIT · 104 (3 DARTS)',
          big: 'T18 = TRAP!',
          sub: 'Always check BOTH neighboring singles!',
          lines: ['• T20 has DOUBLE trap: S1→103 & S5→99!', '• T18 fails too: stray S1 -> 103 (dead!)'],
        },
      },
      {
        at: 0.50, clear: true,
        stepLabel: '2/2 · SAFE WINNER: T19!',
        headline: 'T19 on 104: S3 → 101 (T17 Bull) · S7 → 97 (T19 D20) — ZERO TRAPS!',
        darts: [{ bed: 'T19', ringHex: 0x7ae09f }],
        overlays: {
          highlights: [
            { code: 'T19', color: 0x7ae09f, opacity: 0.62, pulse: true },
            { code: 'S3', color: 0x7ae09f, opacity: 0.34 },
            { code: 'S7', color: 0x7ae09f, opacity: 0.34 },
          ],
          numberRings: [{ sector: 19, color: 0x7ae09f, pulse: true }, { sector: 3, color: 0x7ae09f, opacity: 0.65 }, { sector: 7, color: 0x7ae09f, opacity: 0.65 }],
        },
        callout: { text: 'SAFE! S3→101 · S7→97 ✓', bed: 'T19', style: 'ok' },
        slate: {
          header: '104 SAFE CORRIDOR · T19',
          big: 'T19 SAFE ✓',
          sub: 'S3 → 101 · S7 → 97 · S19 → 85!',
          lines: ['• T16 also stays safe on 16s (56/88/72)!', '• T18 Bull is ONLY for 2 darts in hand!'],
        },
      },
    ],
    practice: {
      mode: 'click_beds',
      prompt: 'Your turn on 104 (3 darts)! Tap a SAFE opening treble (T19 or T16) — dodge T18!',
      steps: [
        { bed: 'T19', anyOf: ['T19', 'T16'], hint: 'Avoid T18 (stray S1 leaves dead 103)! Tap T19 or T16 instead!' },
      ],
      overlays: { trapBeds: ['S1', 'S5'], numberRings: [{ sector: 19, color: 0x7ae09f, opacity: 0.72, pulse: true }] },
      slate: {
        header: 'YOUR TURN · 104 TRAP AUDIT',
        big: '104 (3d)',
        sub: 'Dodge T18 (S1→103) & T20 (S5→99)!',
        lines: ['• Tap T19 (S3→101, S7→97) or T16!', '• Zero dead neighboring wires!'],
        footer: 'Tap the 3D board · Esc to play',
      },
      successCallout: '104 TRAP DODGED ✓',
      successText: 'Pro matchcraft! Zero dead wires on either side of T19!',
    },
  },

  kev_bogey_stat: {
    id: 'kev_bogey_stat',
    title: '7 Bogeys (147 Trick) & Middle-Game Teen Cover',
    shortLabel: '7 Bogeys',
    clipId: 'kev_demo_bogey_0',
    defaultDurSec: 19.54,
    captionText: "7 Bogeys (147 Snooker Trick): In the 160s only 161, 164, 167 (+160/170) finish! On 189 hit S19 → 170; on 179 hit S19 → 160; NEVER throw 25 on 228/268/308 or it leaves bogey 163!",
    beats: [
      {
        at: 0.04, clear: true,
        stepLabel: '1/3 · 147 SNOOKER BREAK TRICK',
        headline: '160s Checkouts = 161, 164, 167 (+160, 170) · ALL others + 159 = BOGEYS!',
        overlays: {
          numberRings: [{ sector: 19, color: 0xffd76a, pulse: true }],
          highlights: [{ code: 'T20', color: 0xffd76a, opacity: 0.45 }, { code: 'BULL', color: 0x7ae09f, opacity: 0.55 }],
        },
        slate: {
          header: 'THE 7 BOGEY NUMBERS',
          big: '159·162·163·165',
          sub: 'plus 166 · 168 · 169 (147 Trick!)',
          lines: ['• Valid 160s: 160, 161, 164, 167, 170', '• Everything else + 159 is a dead bogey!'],
        },
      },
      {
        at: 0.48, clear: true,
        stepLabel: '2/3 · TEEN COVER S(10+d)',
        headline: '189 → S19 leaves 170 · 179 → S19 leaves 160 (dodges bogey 159!)',
        darts: [{ bed: 'S19', ringHex: 0x7ae09f }],
        overlays: {
          numberRings: [{ sector: 19, color: 0x7ae09f, pulse: true }],
          highlights: [{ code: 'S19', color: 0x7ae09f, opacity: 0.56, pulse: true }],
        },
        callout: { text: '189→170 · 179→160 ✓', bed: 'S19', style: 'ok' },
        slate: {
          header: 'UNIVERSAL TEEN COVER',
          big: 'S(10 + d)',
          sub: '189→S19=170 · 188→S18=170 · 179→S19=160',
          lines: ['• Same rule in 220s, 260s & 300s!'],
        },
      },
      {
        at: 0.76, clear: true,
        stepLabel: '3/3 · NEVER 25 ON 188 LEFT!',
        headline: 'CRITICAL EXCEPTION: On 188 left (after two 20s from 228 / 268 / 308), NEVER throw 25 → leaves bogey 163!',
        darts: [{ bed: '25', ringHex: 0xf0685e }],
        overlays: {
          trapBeds: ['25'],
          highlights: [{ code: 'S18', color: 0x7ae09f, opacity: 0.52 }],
        },
        callout: { text: '188−25 = 163 BOGEY!', bed: '25', style: 'warn' },
      },
    ],
    practice: {
      mode: 'click_beds',
      prompt: 'Your turn on 179 (1 dart left)! Tap S19 to leave 160 — dodge bogey 159!',
      steps: [
        { bed: 'S19', hint: 'S20 would leave bogey 159! Tap Single 19 to leave 160!' },
      ],
      overlays: { numberRings: [{ sector: 19, color: 0x7ae09f, opacity: 0.72, pulse: true }] },
      slate: {
        header: 'YOUR TURN · DODGE BOGEY 159',
        big: '179 (1d)',
        sub: 'S20 leaves dead 159!',
        lines: ['• Tap Single 19 -> leaves 160 (T20 T20 D20)!'],
        footer: 'Tap the 3D board · Esc to play',
      },
      successCallout: '179 − S19 = 160 ✓',
      successText: 'Nailed it! S19 leaves 160 instead of dead bogey 159!',
    },
  },

  kev_tip_sods: {
    id: 'kev_tip_sods',
    title: "Sod's Law: 1 Dart Left in the 60s → T10 Hub!",
    shortLabel: "Sod's Law (T10)",
    clipId: 'kev_tip_sods',
    defaultDurSec: 14.5,
    captionText: "Sod's Law check! Always count how many darts are left in your hand! Down to one dart on 62, 66, or 70? Bin the 2-dart route and throw Treble 10 to leave Double 16, Double 18, or Tops next visit!",
    beats: [
      {
        at: 0.05, clear: true,
        stepLabel: '1/2 · 1 DART LEFT ON 62–70',
        headline: 'Down to 1 dart left on 70 / 66 / 62? BIN the 2-dart FDI!',
        overlays: { trapBeds: ['T20'], highlights: [{ code: 'T10', color: 0xffd76a, opacity: 0.60, pulse: true }] },
        slate: {
          header: "SOD'S LAW · DARTS IN HAND",
          big: 'T10 HUB!',
          sub: '1 dart left on 62 / 66 / 70',
          lines: ['• T20 on 70 leaves ugly D5!', '• Switch to T10 Hub instead...'],
        },
      },
      {
        at: 0.45, clear: true,
        stepLabel: '2/2 · T10 LEAVES CLEAN DOUBLES',
        headline: 'T10 (30) turns 70 → D20 · 66 → D18 · 62 → D16 for when you return!',
        darts: [{ bed: 'T10', ringHex: 0x7ae09f }],
        overlays: {
          numberRings: [{ sector: 10, color: 0xffd76a, pulse: true }, { sector: 20, color: 0x7ae09f }, { sector: 18, color: 0x7ae09f }, { sector: 16, color: 0x7ae09f }],
          highlights: [{ code: 'T10', color: 0xffd76a, opacity: 0.56 }, { code: 'D20', color: 0x7ae09f, opacity: 0.48 }, { code: 'D16', color: 0x7ae09f, opacity: 0.48 }],
          link: ['T10', 'D20'],
        },
        callout: { text: 'T10 → D20 / D18 / D16!', bed: 'T10', style: 'ok' },
      },
    ],
    practice: {
      mode: 'click_beds',
      prompt: 'Your turn! 1 dart left on 66 — bin the FDI and tap T10 to leave D18!',
      steps: [
        { bed: 'T10', hint: 'With 1 dart left on 66, tap Treble 10 (30) to leave 36 (D18)!' },
      ],
      overlays: { numberRings: [{ sector: 10, color: 0xffd76a, opacity: 0.72, pulse: true }] },
      slate: {
        header: "YOUR TURN · SOD'S LAW",
        big: '66 (1d)',
        sub: '1 dart left -> T10 Hub!',
        lines: ['• Tap T10 (30) -> leaves D18 (36)!', '• S10 still leaves 56 (easy next visit)!'],
        footer: 'Tap the 3D board · Esc to play',
      },
      successCallout: '66 − T10 = D18 ✓',
      successText: 'Proper board management! T10 leaves D18 for your return!',
    },
  },

  kev_tip_croupier: {
    id: 'kev_tip_croupier',
    title: 'Croupier Adding in 2 Parts: Lock the Anchor, Then Add the 3rd',
    shortLabel: 'Anchor → +3rd',
    clipId: 'kev_demo_croupier_0',
    defaultDurSec: 30.7,
    captionText: "Don't add three darts one by one! Part 1: memorise the 2-dart Treble plus Single anchors — T20+S20 is always 80, T19+S19 is always 76, T18+S18 is always 72, T17+S17 is always 68! Part 2: start counting from that anchor and add the 3rd dart on top — like T19+S19 = 76, plus S7 = 83!",
    beats: [
      {
        at: 0.02, clear: true, playChalk: true,
        stepLabel: 'PART 1/4 · LOCK THE 2-DART ANCHORS FIRST',
        headline: 'Every Treble + Single in the same bed is ALWAYS 4× the number! Look at Kev\'s chalkboard!',
        darts: [
          { bed: 'T20', ringHex: 0xffd76a },
          { bed: 'S20', ringHex: 0xffd76a, delay: 0.22 },
        ],
        overlays: {
          highlights: [{ code: 'T20', color: 0xffd76a, opacity: 0.56 }, { code: 'S20', color: 0xffd76a, opacity: 0.42 }],
          numberRings: [{ sector: 20, color: 0xffd76a, pulse: true }],
        },
        callout: { text: 'T20 + S20 = ALWAYS 80!', bed: 'T20', style: 'gold' },
        slate: {
          header: "KEV'S CHALKBOARD · 2-DART ANCHORS",
          big: 'T + S = 4×',
          sub: 'Learn these 4 pairs cold — NEVER re-add them!',
          chalkSteps: [
            { badge: '20s', text: 'T20 + S20  =  80   (60 + 20)', state: 'active' },
            { badge: '19s', text: 'T19 + S19  =  76   (57 + 19)', state: 'next' },
            { badge: '18s', text: 'T18 + S18  =  72   (54 + 18)', state: 'next' },
            { badge: '17s', text: 'T17 + S17  =  68   (51 + 17)', state: 'next' },
          ],
          footer: 'Step 1 of 2: Know the pair instantly!',
        },
      },
      {
        at: 0.50, clear: true, playChalk: true,
        stepLabel: 'PART 2/4 · SPOT T19 + S19 = 76 FIRST',
        headline: 'See T19 + S19 stuck in 19s? Don\'t think 57 + 19 — your brain snaps straight to 76!',
        darts: [
          { bed: 'T19', ringHex: 0xffd76a },
          { bed: 'S19', ringHex: 0xffd76a, delay: 0.22 },
        ],
        overlays: {
          highlights: [{ code: 'T19', color: 0xffd76a, opacity: 0.56 }, { code: 'S19', color: 0xffd76a, opacity: 0.44 }],
          numberRings: [{ sector: 19, color: 0xffd76a, pulse: true }],
        },
        callout: { text: 'T19 + S19 = 76!', bed: 'T19', style: 'gold' },
        slate: {
          header: "KEV'S CHALKBOARD · PART 1: ANCHOR",
          big: 'T19 + S19 = 76',
          sub: 'Start counting FROM 76 — not from zero!',
          chalkSteps: [
            { badge: '①', text: 'Spot gold pair:  T19 + S19 = 76', state: 'active' },
            { badge: '②', text: 'Count on from 76 with dart 3…', state: 'next' },
          ],
          footer: 'Only 2 darts needed for your anchor!',
        },
      },
      {
        at: 0.68, clear: false, playChalk: true,
        stepLabel: 'PART 3/4 · COUNT ON WITH THE 3RD DART (+S7)',
        headline: '3rd dart hits S7 (blue ring) — just count on from 76: 76 + 7 = 83!',
        darts: [
          { bed: 'S7', ringHex: 0x8cc9f0, delay: 0.12 },
        ],
        overlays: {
          highlights: [
            { code: 'T19', color: 0xffd76a, opacity: 0.42 },
            { code: 'S19', color: 0xffd76a, opacity: 0.34 },
            { code: 'S7', color: 0x8cc9f0, opacity: 0.58, pulse: true },
          ],
          numberRings: [{ sector: 19, color: 0xffd76a }, { sector: 7, color: 0x8cc9f0, pulse: true }],
        },
        callout: { text: '76 + S7 = 83!', bed: 'S7', style: 'ok' },
        slate: {
          header: "KEV'S CHALKBOARD · PART 2: +3RD DART",
          big: '76 + 7 = 83',
          sub: 'Anchor (76) + 3rd dart (7) = 83 ✓',
          chalkSteps: [
            { badge: '✓', text: '① Gold pair:  T19 + S19 = 76', state: 'done' },
            { badge: '✓', text: '② Add 3rd dart:  76 + S7 (7) = 83', state: 'active' },
          ],
          footer: 'Way faster than 57 + 19 + 7!',
        },
      },
      {
        at: 0.85, clear: true, playChalk: true,
        stepLabel: 'PART 4/4 · SAME TRICK ON 18s (72 + 4 = 76)',
        headline: 'T18 + S18 is ALWAYS 72 — slap S4 on top and you\'ve got 76 in half a second!',
        darts: [
          { bed: 'T18', ringHex: 0xffd76a },
          { bed: 'S18', ringHex: 0xffd76a, delay: 0.18 },
          { bed: 'S4', ringHex: 0x8cc9f0, delay: 0.36 },
        ],
        overlays: {
          highlights: [
            { code: 'T18', color: 0xffd76a, opacity: 0.48 },
            { code: 'S18', color: 0xffd76a, opacity: 0.38 },
            { code: 'S4', color: 0x8cc9f0, opacity: 0.56, pulse: true },
          ],
          numberRings: [{ sector: 18, color: 0xffd76a }, { sector: 4, color: 0x8cc9f0, pulse: true }],
        },
        callout: { text: '72 + S4 = 76!', bed: 'S4', style: 'ok' },
        slate: {
          header: "KEV'S CHALKBOARD · 18s EXAMPLE",
          big: '72 + 4 = 76',
          sub: 'Anchor (T18+S18 = 72) + S4 = 76 ✓',
          chalkSteps: [
            { badge: '✓', text: '① Gold pair:  T18 + S18 = 72', state: 'done' },
            { badge: '✓', text: '② Add 3rd dart:  72 + S4 (4) = 76', state: 'done' },
          ],
          footer: 'Hit 🎯 Try It to test BOTH parts!',
        },
      },
    ],
    practice: {
      mode: 'numpad',
      prompt: 'Part 1/3 · Anchor Pair: Board shows 2 darts — T19 + S19. What is T19 + S19 ALWAYS worth?',
      expected: 76,
      eqLabel: 'T19 + S19 =',
      hint: 'T19 (57) + S19 (19) = 4 × 19 = 76! Type 76 on the Pub Till!',
      numSteps: [
        {
          stepBadge: 'PART 1/3 · TEST THE 2-DART ANCHOR',
          prompt: 'Part 1/3 · Anchor Pair: 2 darts in 19s (T19 + S19). What is T19 + S19 ALWAYS worth?',
          expected: 76,
          eqLabel: 'T19 + S19 =',
          hint: 'T19 (57) + S19 (19) = 4 × 19 = 76! Type 76 on the Pub Till!',
          clear: true,
          darts: [{ bed: 'T19', ringHex: 0xffd76a }, { bed: 'S19', ringHex: 0xffd76a }],
          overlays: {
            highlights: [{ code: 'T19', color: 0xffd76a, opacity: 0.52 }, { code: 'S19', color: 0xffd76a, opacity: 0.42 }],
            numberRings: [{ sector: 19, color: 0xffd76a, pulse: true }],
          },
          slate: {
            header: 'YOUR TURN · PART 1/3 (ANCHOR)',
            big: 'T19 + S19 = ?',
            sub: '2 darts only — lock the 4×19 anchor!',
            chalkSteps: [
              { badge: '①', text: 'T19 + S19  =  ?   (4 × 19)', state: 'active' },
              { badge: '②', text: 'Then we drop dart 3 on top…', state: 'next' },
            ],
            footer: 'Untimed check · Type on Pub Till',
          },
          okCallout: 'T19 + S19 = 76 ✓',
          okFeedback: 'Spot on! T19 + S19 is ALWAYS 76 — now watch Dart 3 fly in!',
        },
        {
          stepBadge: 'PART 2/3 · COUNT ON WITH DART 3',
          prompt: 'Part 2/3 · Count On: Dart 3 landed in S7! Start at 76 and add 7 (76 + 7 = ?)!',
          expected: 83,
          eqLabel: '76 + S7 (7) =',
          hint: 'You already locked T19 + S19 = 76 — just add 7: 76 + 7 = 83!',
          clear: false,
          darts: [{ bed: 'S7', ringHex: 0x8cc9f0 }],
          overlays: {
            highlights: [{ code: 'T19', color: 0xffd76a, opacity: 0.36 }, { code: 'S19', color: 0xffd76a, opacity: 0.28 }, { code: 'S7', color: 0x8cc9f0, opacity: 0.58, pulse: true }],
            numberRings: [{ sector: 19, color: 0xffd76a }, { sector: 7, color: 0x8cc9f0, pulse: true }],
          },
          slate: {
            header: 'YOUR TURN · PART 2/3 (+3RD DART)',
            big: '76 + 7 = ?',
            sub: 'Count straight on from your 76 anchor!',
            chalkSteps: [
              { badge: '✓', text: '① T19 + S19  =  76', state: 'done' },
              { badge: '②', text: '76 + S7 (7)  =  ?', state: 'active' },
            ],
            footer: 'Untimed check · Type on Pub Till',
          },
          okCallout: '76 + 7 = 83 ✓',
          okFeedback: 'Rapid! One last quick check on the 18s anchor…',
        },
        {
          stepBadge: 'PART 3/3 · 18s ANCHOR + 3RD DART',
          prompt: 'Part 3/3 · Board shows T18 + S18 + S5! Remember T18 + S18 = 72 — what is 72 + 5?',
          expected: 77,
          eqLabel: 'T18 + S18 (72) + S5 =',
          hint: 'T18 + S18 is ALWAYS 72! Add S5 (5): 72 + 5 = 77!',
          clear: true,
          darts: [{ bed: 'T18', ringHex: 0xffd76a }, { bed: 'S18', ringHex: 0xffd76a }, { bed: 'S5', ringHex: 0x8cc9f0 }],
          overlays: {
            highlights: [{ code: 'T18', color: 0xffd76a, opacity: 0.44 }, { code: 'S18', color: 0xffd76a, opacity: 0.36 }, { code: 'S5', color: 0x8cc9f0, opacity: 0.56, pulse: true }],
            numberRings: [{ sector: 18, color: 0xffd76a, pulse: true }, { sector: 5, color: 0x8cc9f0, pulse: true }],
          },
          slate: {
            header: 'YOUR TURN · PART 3/3 (18s)',
            big: '72 + 5 = ?',
            sub: 'Anchor T18 + S18 = 72, plus S5!',
            chalkSteps: [
              { badge: '✓', text: '① T18 + S18  =  72  (4 × 18)', state: 'done' },
              { badge: '②', text: '72 + S5 (5)  =  ?', state: 'active' },
            ],
            footer: 'Untimed check · Type on Pub Till',
          },
          okCallout: '72 + 5 = 77 ✓',
          okFeedback: 'Class! You locked the anchor AND counted on!',
        },
      ],
      successCallout: 'ANCHOR + ADD MASTERED ✓',
      successText: 'Proper Croupier counting! Lock the 2-dart anchor first, then count on!',
    },
  },

  kev_tip_roundhop: {
    id: 'kev_tip_roundhop',
    title: '3-Part Chalkboard Subtraction: Carry-Over → Drop 100 → Add Back',
    shortLabel: '3-Part Subtract',
    clipId: 'kev_demo_roundhop_0',
    defaultDurSec: 28.6,
    captionText: "Never borrow digits in your head! Say you're left on 217 and score 63. Part 1: work out what's left to make 100 — 63 leaves 37 as your carry-over! Part 2: drop 100 straight off 217 to get 117! Part 3: add that 37 carry-over onto 117 — 117 plus 37 equals 154!",
    beats: [
      {
        at: 0.02, clear: true, playChalk: true,
        stepLabel: 'PART 1/3 · WORK OUT THE CARRY-OVER TO 100',
        headline: 'Left on 217, scored 63 (T19 + S5 + S1). Part 1: how much is left to reach 100? 100 − 63 = 37!',
        darts: [
          { bed: 'T19', ringHex: 0xffd76a },
          { bed: 'S5',  ringHex: 0x8cc9f0, delay: 0.20 },
          { bed: 'S1',  ringHex: 0x8cc9f0, delay: 0.38 },
        ],
        overlays: {
          highlights: [{ code: 'T19', color: 0xffd76a, opacity: 0.50 }],
          numberRings: [{ sector: 19, color: 0xffd76a, pulse: true }],
        },
        callout: { text: '63 → 37 left to 100!', bed: 'T19', style: 'gold' },
        slate: {
          header: "KEV'S CHALKBOARD · PART 1/3",
          big: '217 − 63',
          sub: 'Scored 63 → find the carry-over to 100!',
          chalkSteps: [
            { badge: '①', text: '100 − 63  =  37   (carry-over!)', state: 'active' },
            { badge: '②', text: 'Drop 100 off 217  →  ...', state: 'next' },
            { badge: '③', text: 'Add +37 carry-over  →  ?', state: 'next' },
          ],
          footer: '63 + 37 = 100 — hold onto 37!',
        },
      },
      {
        at: 0.48, clear: false, playChalk: true,
        stepLabel: 'PART 2/3 · DROP 100 STRAIGHT OFF 217',
        headline: 'Part 2 is easy! Knock 100 straight off 217 → 117 (just drop the 2 to a 1!).',
        callout: { text: '217 − 100 = 117!', bed: 'S20', style: 'gold' },
        slate: {
          header: "KEV'S CHALKBOARD · PART 2/3",
          big: '217 → 117',
          sub: 'Drop 100 first · carry-over = +37',
          chalkSteps: [
            { badge: '✓', text: '① 100 − 63  =  37   (carry-over)', state: 'done' },
            { badge: '②', text: '217 − 100  =  117   (drop 100!)', state: 'active' },
            { badge: '③', text: 'Now add +37 onto 117…', state: 'next' },
          ],
          footer: 'Zero borrowing — clean hundreds drop!',
        },
      },
      {
        at: 0.73, clear: false, playChalk: true,
        stepLabel: 'PART 3/3 · ADD THE +37 CARRY-OVER ONTO 117',
        headline: 'Part 3: add your 37 carry-over onto 117! 117 + 30 = 147, + 7 = 154 ✓ (Check: 154 + 63 = 217!)',
        callout: { text: '117 + 37 = 154 ✓', bed: 'BULL', style: 'ok' },
        slate: {
          header: "KEV'S CHALKBOARD · PART 3/3",
          big: '117 + 37 = 154',
          sub: '217 − 63 = 154 ✓  (Reverse: 154 + 63 = 217)',
          chalkSteps: [
            { badge: '✓', text: '① 100 − 63  =  37   (carry-over)', state: 'done' },
            { badge: '✓', text: '② 217 − 100  =  117  (drop 100)', state: 'done' },
            { badge: '✓', text: '③ 117 + 37  =  154 ✓', state: 'active' },
          ],
          footer: 'Hit 🎯 Try It to test all 3 parts!',
        },
      },
    ],
    practice: {
      mode: 'numpad',
      prompt: 'Part 1/3 · You are on 224 and scored 63. What is left to make 100 (100 − 63 = ?)?',
      expected: 37,
      eqLabel: 'Part 1 · 100 − 63 =',
      hint: '63 + 7 = 70, plus 30 = 100 → the carry-over is 37! Type 37 on the Pub Till!',
      numSteps: [
        {
          stepBadge: 'PART 1/3 · FIND THE CARRY-OVER TO 100',
          prompt: 'Left on 224, scored 63! Part 1: how much is left from 63 to make 100 (100 − 63 = ?)?',
          expected: 37,
          eqLabel: 'Part 1 · 100 − 63 =',
          hint: '63 + 7 = 70, plus 30 = 100 → carry-over is 37! Type 37!',
          clear: true,
          darts: [{ bed: 'T19', ringHex: 0xffd76a }, { bed: 'S5', ringHex: 0x8cc9f0 }, { bed: 'S1', ringHex: 0x8cc9f0 }],
          overlays: { numberRings: [{ sector: 19, color: 0xffd76a, pulse: true }] },
          slate: {
            header: 'YOUR TURN · SUBTRACT 224 − 63',
            big: '100 − 63 = ?',
            sub: 'Part 1/3: Work out the carry-over to 100!',
            chalkSteps: [
              { badge: '①', text: '100 − 63  =  ?   (carry-over)', state: 'active' },
              { badge: '②', text: '224 − 100  =  ...', state: 'next' },
              { badge: '③', text: '... + carry-over  =  ?', state: 'next' },
            ],
            footer: 'Untimed check · Type 37 on Pub Till',
          },
          okCallout: 'CARRY-OVER = 37 ✓',
          okFeedback: 'Yes! 63 leaves 37 to make 100! Now Part 2: drop 100 off 224!',
        },
        {
          stepBadge: 'PART 2/3 · DROP 100 STRAIGHT OFF 224',
          prompt: 'Part 2/3: Knock 100 straight off 224 (224 − 100 = ?)!',
          expected: 124,
          eqLabel: 'Part 2 · 224 − 100 =',
          hint: 'Just drop the hundreds digit from 2 to 1: 224 − 100 = 124!',
          clear: false,
          slate: {
            header: 'YOUR TURN · SUBTRACT 224 − 63',
            big: '224 − 100 = ?',
            sub: 'Part 2/3: Drop 100 straight off!',
            chalkSteps: [
              { badge: '✓', text: '① 100 − 63  =  37   (carry-over)', state: 'done' },
              { badge: '②', text: '224 − 100  =  ?', state: 'active' },
              { badge: '③', text: 'Then add +37 carry-over!', state: 'next' },
            ],
            footer: 'Untimed check · Type 124 on Pub Till',
          },
          okCallout: '224 − 100 = 124 ✓',
          okFeedback: 'Clean! Now Part 3: add your +37 carry-over onto 124!',
        },
        {
          stepBadge: 'PART 3/3 · ADD THE +37 CARRY-OVER BACK',
          prompt: 'Part 3/3: Add your +37 carry-over onto 124 (124 + 37 = ?)!',
          expected: 161,
          eqLabel: 'Part 3 · 124 + 37 =',
          hint: '124 + 30 = 154, then + 7 = 161! Type 161 on the Pub Till!',
          clear: false,
          slate: {
            header: 'YOUR TURN · SUBTRACT 224 − 63',
            big: '124 + 37 = ?',
            sub: 'Part 3/3: Add the carry-over back on!',
            chalkSteps: [
              { badge: '✓', text: '① 100 − 63  =  37   (carry-over)', state: 'done' },
              { badge: '✓', text: '② 224 − 100  =  124  (drop 100)', state: 'done' },
              { badge: '③', text: '124 + 37  =  ?', state: 'active' },
            ],
            footer: 'Untimed check · Type 161 on Pub Till',
          },
          okCallout: '224 − 63 = 161 ✓',
          okFeedback: 'Boom! 100−63=37 → 224−100=124 → 124+37=161!',
        },
      ],
      successCallout: '3-PART SUBTRACT NAILED ✓',
      successText: 'Class chalking! Carry-over → drop 100 → add back works on every visit!',
    },
  },

  kev_switch_combos: {
    id: 'kev_switch_combos',
    title: 'Cover-Shot Switch Combos (20 → 19 → 18 / 17)',
    shortLabel: '20→19→18 Switch',
    clipId: 'kev_switch_combos',
    defaultDurSec: 16.5,
    captionText: "Cover-Shot Switches (20 → 19 → 18 / 17): Follow the gold circle around the clock — snap the 2 biggest darts first (T20 + T19 = 117), then use +20 minus 2 or 3 for 18s and 17s!",
    beats: [
      {
        at: 0.05, clear: true,
        stepLabel: '1/3 · HIGH → LOW ROUTE (20 → 19 → 18)',
        headline: 'Dart 1 on 20 → Dart 2 switches to 19 → Dart 3 switches to 18 (or 17)!',
        darts: [
          { bed: 'T20', ringHex: 0xffd76a },
          { bed: 'T19', ringHex: 0xf3a85b, delay: 0.35 },
          { bed: 'S18', ringHex: 0x8cc9f0, delay: 0.70 },
        ],
        overlays: {
          numberRings: [
            { sector: 20, color: 0xffd76a, pulse: true },
            { sector: 19, color: 0xf3a85b, pulse: true },
            { sector: 18, color: 0x8cc9f0, pulse: true },
          ],
        },
        callout: { text: '20 → 19 → 18 Switch!', bed: 'T20', style: 'gold' },
        slate: {
          header: 'COVER-SHOT SWITCH · 20→19→18',
          big: '117 + 18 = 135',
          sub: 'Steal last digit (117), then +20, −2!',
          lines: ['• T20 (60) + T19 (57) = 117!', '• + S18: 117 + 20 = 137, − 2 = 135!'],
        },
      },
      {
        at: 0.48, clear: false,
        stepLabel: '2/3 · SNAP BIGGEST PAIR (117)',
        headline: 'T20 (60) + T19 (57) = 117 ("Steal the Last Digit"!)!',
        overlays: {
          highlights: [{ code: 'T20', color: 0xffd76a, opacity: 0.56 }, { code: 'T19', color: 0xffd76a, opacity: 0.56 }],
          numberRings: [{ sector: 20, color: 0xffd76a, pulse: true }, { sector: 19, color: 0xffd76a, pulse: true }, { sector: 18, color: 0x8cc9f0 }],
          link: ['T20', 'T19'],
        },
        callout: { text: 'T20 + T19 = 117!', bed: 'T19', style: 'gold' },
      },
      {
        at: 0.74, clear: false,
        stepLabel: '3/3 · +20 MINUS 2 (OR 3)',
        headline: '117 + S18 → +20 (137), −2 = 135! (Or +S17: +20, −3 = 134!)',
        overlays: {
          highlights: [{ code: 'S18', color: 0x8cc9f0, opacity: 0.58, pulse: true }],
          numberRings: [{ sector: 20, color: 0xffd76a }, { sector: 19, color: 0xf3a85b }, { sector: 18, color: 0x8cc9f0, pulse: true }],
        },
        callout: { text: '+20, −2 → 135!', bed: 'S18', style: 'ok' },
      },
    ],
    practice: {
      mode: 'numpad',
      prompt: 'Your turn! Board shows T20 + T19 + S18 — snap 117, then +20 − 2 = ?',
      expected: 135,
      eqLabel: 'T20 + T19 + S18 =',
      hint: 'T20 (60) + T19 (57) = 117; +20 = 137, minus 2 = 135!',
      darts: [{ bed: 'T20', ringHex: 0xffd76a }, { bed: 'T19', ringHex: 0xf3a85b }, { bed: 'S18', ringHex: 0x8cc9f0 }],
      overlays: { numberRings: [{ sector: 20, color: 0xffd76a }, { sector: 19, color: 0xf3a85b }, { sector: 18, color: 0x8cc9f0, pulse: true }] },
      slate: {
        header: 'YOUR TURN · COVER SWITCH',
        big: '117 + 18',
        sub: 'Snap 117 first, then +20, −2!',
        lines: ['• T20 + T19 = 117', '• 117 + 20 = 137, − 2 = ?'],
        footer: 'Untimed check · Esc to play',
      },
      successCallout: '117 + 18 = 135 ✓',
      successText: 'Class counting! 117 + 20 − 2 = 135!',
    },
  },

  kev_memorise_trebles_heart: {
    id: 'kev_memorise_trebles_heart',
    title: 'The 10 Essential Trebles (<2s Both Ways!)',
    shortLabel: '10 Essential Trebles',
    clipId: 'kev_demo_treb_0',
    defaultDurSec: 19.42,
    captionText: "Start with the 10 Essential Trebles (T10, T12–T20) BOTH ways in under 2 seconds! T17 ↔ 51, and watch the #1 tripwire: T14 ↔ 42!",
    beats: [
      {
        at: 0.08, clear: true,
        stepLabel: '1/3 · THE 10 ESSENTIAL TREBLES',
        headline: 'Lock in T10 & T12–T20 cold FIRST (30, 36, 39, 42, 45, 48, 51, 54, 57, 60)!',
        overlays: {
          highlights: ['T10', 'T12', 'T13', 'T14', 'T15', 'T16', 'T17', 'T18', 'T19', 'T20'].map(c => ({ code: c, color: 0xffd76a, opacity: 0.52, pulse: true })),
          numberRings: [10, 12, 13, 14, 15, 16, 17, 18, 19, 20].map(s => ({ sector: s, color: 0xffd76a, opacity: 0.72 })),
        },
        slate: {
          header: 'LESSON #1 · 10 ESSENTIAL TREBLES',
          big: 'T10, T12–T20',
          sub: 'Both ways in <2 seconds!',
          lines: ['• T10=30 · T12=36 · T13=39 · T14=42 · T15=45', '• T16=48 · T17=51 · T18=54 · T19=57 · T20=60'],
        },
      },
      {
        at: 0.50, clear: true,
        stepLabel: '2/3 · BOTH WAYS: T17 ↔ 51',
        headline: 'Hear T17 → snap 51! Hear 51 → snap T17!',
        darts: [{ bed: 'T17', ringHex: 0xffd76a }],
        overlays: {
          highlights: [{ code: 'T17', color: 0xffd76a, opacity: 0.66, pulse: true }],
          numberRings: [{ sector: 17, color: 0xffd76a, pulse: true }],
        },
        callout: { text: 'T17 ↔ 51!', bed: 'T17', style: 'gold' },
      },
      {
        at: 0.74, clear: true,
        stepLabel: '3/3 · #1 TRIPWIRE: T14 ↔ 42',
        headline: 'Watch T14 = 42 (key for 74 = T14 D16 & 82 = T14 D20)!',
        darts: [{ bed: 'T14', ringHex: 0x7ae09f }],
        overlays: {
          highlights: [{ code: 'T14', color: 0x7ae09f, opacity: 0.66, pulse: true }],
          numberRings: [{ sector: 14, color: 0x7ae09f, pulse: true }],
        },
        callout: { text: 'T14 ↔ 42 (#1 Tripwire!)', bed: 'T14', style: 'ok' },
      },
    ],
    practice: {
      mode: 'numpad',
      prompt: 'Quick check on the #1 tripwire! What is Treble 14 (3 × 14) on the Pub Till?',
      expected: 42,
      eqLabel: 'T14 (3 × 14) =',
      hint: '3 × 14 = 30 + 12 = 42! Type 42 on the Pub Till!',
      darts: [{ bed: 'T14', ringHex: 0x7ae09f }],
      overlays: { highlights: [{ code: 'T14', color: 0x7ae09f, opacity: 0.65, pulse: true }], numberRings: [{ sector: 14, color: 0x7ae09f, pulse: true }] },
      slate: {
        header: 'YOUR TURN · #1 TRIPWIRE',
        big: 'T14 = ?',
        sub: 'Key for 74 (T14 D16) & 82 (T14 D20)!',
        lines: ['• Type T14\'s value on the Pub Till!'],
        footer: 'Untimed check · Esc to play',
      },
      successCallout: 'T14 = 42 ✓',
      successText: 'Locked in! T14 = 42 in half a second!',
    },
  },

  kev_memorise_doubles_heart: {
    id: 'kev_memorise_doubles_heart',
    title: 'Doubles by Heart & Inside-Miss Halving Chains',
    shortLabel: 'Doubles & Halving',
    clipId: 'kev_memorise_doubles_heart',
    defaultDurSec: 14.5,
    captionText: "Learn every double cold (D18 = 36, D14 = 28 in half a second) — and chain inside misses straight down: D16 → D8 → D4 → D2 → D1!",
    beats: [
      {
        at: 0.08, clear: true,
        stepLabel: '1/2 · INSTANT DOUBLE RECALL',
        headline: 'Memorise cold: D18 = 36 · D14 = 28 · D16 = 32 · D20 = 40!',
        darts: [{ bed: 'D18', ringHex: 0xffd76a }, { bed: 'D14', ringHex: 0x7ae09f, delay: 0.4 }],
        overlays: {
          highlights: [{ code: 'D18', color: 0xffd76a, opacity: 0.58 }, { code: 'D14', color: 0x7ae09f, opacity: 0.58 }],
          numberRings: [{ sector: 18, color: 0xffd76a, pulse: true }, { sector: 14, color: 0x7ae09f, pulse: true }],
        },
        callout: { text: 'D18 = 36 · D14 = 28!', bed: 'D18', style: 'gold' },
        slate: {
          header: 'DOUBLES BY HEART',
          big: 'D1 – D20',
          sub: 'No dividing at the oche!',
          lines: ['• D20=40 · D18=36 · D16=32 · D14=28', '• Inside miss? Halve immediately!'],
        },
      },
      {
        at: 0.56, clear: true,
        stepLabel: '2/2 · HALVING CHAIN: D16 → D8 → D4 → D2 → D1',
        headline: 'Miss D16 inside (S16) → halve straight down: D8 → D4 → D2 → D1!',
        darts: [{ bed: 'D16', ringHex: 0xffd76a }, { bed: 'D8', ringHex: 0x7ae09f, delay: 0.35 }],
        overlays: {
          highlights: ['D16', 'D8', 'D4', 'D2', 'D1'].map((c, i) => ({ code: c, color: i === 0 ? 0xffd76a : 0x7ae09f, opacity: 0.56 })),
          numberRings: [16, 8, 4, 2, 1].map((s, i) => ({ sector: s, color: i === 0 ? 0xffd76a : 0x7ae09f, pulse: i < 2 })),
          link: ['D16', 'D8'],
        },
        callout: { text: 'D16 → D8 → D4 → D2 → D1!', bed: 'D8', style: 'ok' },
      },
    ],
    practice: {
      mode: 'numpad',
      prompt: 'Quick check! What is Double 18 (2 × 18) on the Pub Till?',
      expected: 36,
      eqLabel: 'D18 (2 × 18) =',
      hint: '2 × 18 = 36 — type 36 on the Pub Till!',
      darts: [{ bed: 'D18', ringHex: 0xffd76a }],
      overlays: { highlights: [{ code: 'D18', color: 0xffd76a, opacity: 0.65, pulse: true }], numberRings: [{ sector: 18, color: 0xffd76a, pulse: true }] },
      slate: {
        header: 'YOUR TURN · DOUBLE BY HEART',
        big: 'D18 = ?',
        sub: 'No dividing at the oche!',
        lines: ['• Type D18\'s value (2 × 18) on the Pub Till!'],
        footer: 'Untimed check · Esc to play',
      },
      successCallout: 'D18 = 36 ✓',
      successText: 'Bang on! D18 = 36 cold!',
    },
  },

  kev_tip_board0: {
    id: 'kev_tip_board0',
    title: 'Meet the Board: Rings & Odd→Even Double-Out',
    shortLabel: 'Board Rings',
    clipId: 'kev_tip_board0',
    defaultDurSec: 13.0,
    captionText: "Outer thin ring = Double (×2), inner thin ring = Treble (×3), green center = 25, red Bull = 50! On an odd score, hit an odd single first to leave an even Double!",
    beats: [
      {
        at: 0.05, clear: true,
        stepLabel: '1/3 · OUTER DOUBLE & INNER TREBLE',
        headline: 'Outer thin ring = Double (×2) · Inner thin ring = Treble (×3)!',
        darts: [{ bed: 'D20', ringHex: 0x7ae09f }, { bed: 'T20', ringHex: 0xffd76a, delay: 0.4 }],
        overlays: {
          highlights: [{ code: 'D20', color: 0x7ae09f, opacity: 0.62 }, { code: 'T20', color: 0xffd76a, opacity: 0.62 }],
          numberRings: [{ sector: 20, color: 0xffd76a, pulse: true }],
        },
        callout: { text: 'Outer = D20 (40) · Inner = T20 (60)', bed: 'D20', style: 'gold' },
      },
      {
        at: 0.42, clear: true,
        stepLabel: '2/3 · GREEN 25 & RED BULL (50)',
        headline: 'Green Outer Bull = 25 (Single) · Red Inner Bull = 50 (Double!)',
        darts: [{ bed: '25', ringHex: 0xffd76a }, { bed: 'BULL', ringHex: 0x7ae09f, delay: 0.35 }],
        overlays: {
          highlights: [{ code: '25', color: 0xffd76a, opacity: 0.56 }, { code: 'BULL', color: 0x7ae09f, opacity: 0.72, pulse: true }],
        },
        callout: { text: 'Green 25 · Red Bull = 50!', bed: 'BULL', style: 'ok' },
      },
      {
        at: 0.72, clear: true,
        stepLabel: '3/3 · ODD SCORE → ODD SINGLE → EVEN DOUBLE',
        headline: 'On 15 (odd): hit S7 (odd!) → leaves 8 = Double 4!',
        darts: [{ bed: 'S7', ringHex: 0xffd76a }, { bed: 'D4', ringHex: 0x7ae09f, delay: 0.35 }],
        overlays: {
          highlights: [{ code: 'S7', color: 0xffd76a, opacity: 0.50 }, { code: 'D4', color: 0x7ae09f, opacity: 0.60, pulse: true }],
          link: ['S7', 'D4'],
        },
        callout: { text: '15 − S7 = 8 (D4!)', bed: 'D4', style: 'ok' },
      },
    ],
    practice: {
      mode: 'click_beds',
      prompt: 'Your turn! Tap Double 16 on the thin outer ring at 8 o\'clock!',
      steps: [
        { bed: 'D16', hint: 'Find 16 on the left side of the board and tap its thin OUTER ring (D16)!' },
      ],
      overlays: { numberRings: [{ sector: 16, color: 0x7ae09f, opacity: 0.72, pulse: true }] },
      slate: {
        header: 'YOUR TURN · FIND DOUBLE 16',
        big: 'D16 (32)',
        sub: 'Outer thin ring = Double (×2)',
        lines: ['• Find 16 on the left side -> tap thin outer ring!'],
        footer: 'Tap the 3D board · Esc to play',
      },
      successCallout: 'DOUBLE 16 = 32 ✓',
      successText: 'Lovely arrow! Thin outer ring = Double (D16 = 32)!',
    },
  },

  kev_tip_g44_greens: {
    id: 'kev_tip_g44_greens',
    title: 'Golden 44: Green Quick Wins & 71/77 Non-FDI Twins',
    shortLabel: 'Green Shortcuts',
    clipId: 'kev_g44_greens_demo',
    defaultDurSec: 12.5,
    captionText: "Green Quick Wins are the easiest part of the Golden 44! Zero-endings open on treble 20, Say-60s drop straight to your double, and 71 & 77 skip Rule of 30 so you dodge ugly odd doubles!",
    beats: [
      {
        at: 0.06, clear: true,
        stepLabel: '1/3 · ZERO-ENDINGS & SAY-60 (T20 = 60)',
        headline: '80/90/100 & 84/88/92/96/98: Say "60" for T20 → straight to the double!',
        darts: [{ bed: 'T20', ringHex: 0x7ae09f }, { bed: 'D16', ringHex: 0xffd76a, delay: 0.35 }],
        overlays: {
          highlights: [{ code: 'T20', color: 0x7ae09f, opacity: 0.62 }, { code: 'D16', color: 0xffd76a, opacity: 0.62, pulse: true }],
          link: ['T20', 'D16'],
        },
        callout: { text: '92: T20 (60) → D16 (32)!', bed: 'D16', style: 'ok' },
      },
      {
        at: 0.42, clear: true,
        stepLabel: '2/3 · BULL STAIRCASE (101 · 104 · 107 · 110)',
        headline: '101=T17, 104=T18, 107=T19, 110=T20 — all + Bull (50) = 4 extra 2-dart outs!',
        darts: [{ bed: 'T19', ringHex: 0xffd76a }, { bed: 'BULL', ringHex: 0x7ae09f, delay: 0.35 }],
        overlays: {
          highlights: [{ code: 'T19', color: 0xffd76a, opacity: 0.58 }, { code: 'BULL', color: 0x7ae09f, opacity: 0.72, pulse: true }],
          link: ['T19', 'BULL'],
        },
        callout: { text: '107: T19 (57) + BULL (50)!', bed: 'BULL', style: 'gold' },
      },
      {
        at: 0.74, clear: true,
        stepLabel: '3/3 · WHY 71 & 77 SKIP RULE OF 30',
        headline: '71 → T13 D16 & 77 → T19 D10 (dodging ugly odd D19 & D13!)',
        darts: [{ bed: 'T19', ringHex: 0xffd76a }, { bed: 'D10', ringHex: 0x7ae09f, delay: 0.35 }],
        overlays: {
          highlights: [{ code: 'T19', color: 0xffd76a, opacity: 0.58 }, { code: 'D10', color: 0x7ae09f, opacity: 0.64, pulse: true }],
          link: ['T19', 'D10'],
        },
        callout: { text: '77: T19 → D10 (NOT T17 D13!)', bed: 'D10', style: 'ok' },
      },
    ],
    practice: {
      mode: 'click_beds',
      prompt: 'Your turn! Check out 77 the Oche Light way: T19 → D10 (dodging odd D13)!',
      steps: [
        { bed: 'T19', hint: 'On 77, skip Rule of 30 and open on Treble 19 (57)!' },
        { bed: 'D10', hint: '77 − 57 = 20 → tap Double 10!' },
      ],
      overlays: { numberRings: [{ sector: 19, color: 0xffd76a, opacity: 0.72, pulse: true }] },
      slate: {
        header: 'YOUR TURN · 77 NON-FDI TWIN',
        big: '77',
        sub: 'T19 (57) → D10 (20)',
        lines: ['• Tap T19 first, then D10 (clean even double!)'],
        footer: 'Tap the 3D board · Esc to play',
      },
      successCallout: '77: T19 → D10 ✓',
      successText: 'Class! 77 → T19 D10 (and S19 single miss leaves 58, safely under 60)!',
    },
  },
};

// Phase B (?v=70): Bite-sized per-beat audio clips (3–7s each) for Kev's 12 longest 3D board demos
// so Kev speaks one crisp sentence per step with exact board sync & full Prev/Next beat audio!
export const KEV_DEMO_BEAT_CLIPS = {
  kev_tip_croupier: [
    { clipId: 'kev_demo_croupier_0', durSec: 6.8, sayText: "Never add three darts one by one! First lock the 2-dart anchors: T20+S20 is 80, T19+S19 is 76, T18+S18 is 72!" },
    { clipId: 'kev_demo_croupier_1', durSec: 5.0, sayText: "See Treble 19 and Single 19 stuck together? Don't think 57 plus 19 — snap straight to 76!" },
    { clipId: 'kev_demo_croupier_2', durSec: 4.0, sayText: "Now just count on with the third dart: 76 plus Single 7 equals 83!" },
    { clipId: 'kev_demo_croupier_3', durSec: 5.0, sayText: "Same trick on 18s: Treble 18 plus Single 18 is 72, slap Single 4 on top for 76!" },
  ],
  kev_tip_roundhop: [
    { clipId: 'kev_demo_roundhop_0', durSec: 5.6, sayText: "Left on 217 and scored 63? Step 1: how much is left to reach 100? 100 minus 63 is 37!" },
    { clipId: 'kev_demo_roundhop_1', durSec: 4.2, sayText: "Step 2 is dead easy: drop 100 straight off 217 to get 117!" },
    { clipId: 'kev_demo_roundhop_2', durSec: 5.2, sayText: "Step 3: add your 37 carry-over onto 117 — 117 plus 37 equals 154!" },
  ],
  kev_rule_25: [
    { clipId: 'kev_demo_r25_0', durSec: 6.0, sayText: "Rule of 25 makes the 60s take two seconds! Put a 1 in front of the last digit for your treble, then add to 25 for your double!" },
    { clipId: 'kev_demo_r25_1', durSec: 3.8, sayText: "Try 68: take the 8, stick a 1 in front for Treble 18!" },
    { clipId: 'kev_demo_r25_2', durSec: 4.6, sayText: "What adds to 18 to make 25? Seven! Double 7 sits right across the wheel spoke!" },
    { clipId: 'kev_demo_r25_3', durSec: 4.6, sayText: "On 70, the Zero-Ending Rule kicks in: always start on Treble 20, then Double 5!" },
    { clipId: 'kev_demo_r25_4', durSec: 4.6, sayText: "Best bit: miss into the single on 61 to 70 and you always leave 50 for the Bull!" },
  ],
  kev_rule_30: [
    { clipId: 'kev_demo_r30_0', durSec: 5.2, sayText: "Rule of 30 covers the even 70s plus 75 and 79 — just skip 71, 73, and 77!" },
    { clipId: 'kev_demo_r30_1', durSec: 3.6, sayText: "Need 74? Put a 1 in front of the 4 for Treble 14!" },
    { clipId: 'kev_demo_r30_2', durSec: 5.6, sayText: "Now ask what 4 needs to make 10: six! Stick a 1 in front for Double 16 — 14 plus 16 is 30!" },
    { clipId: 'kev_demo_r30_3', durSec: 4.8, sayText: "75 is all the fifteens: Treble 15, Double 15 — 15 plus 15 makes 30!" },
    { clipId: 'kev_demo_r30_4', durSec: 4.2, sayText: "And if you miss into the single, you always leave exact 60 — Single 20, Tops!" },
  ],
  kev_rule_35: [
    { clipId: 'kev_demo_r35_0', durSec: 5.0, sayText: "Rule of 35 handles 85, 87, 89, and 90 — treble plus double adds to 35!" },
    { clipId: 'kev_demo_r35_1', durSec: 3.6, sayText: "Need 87? Stick a 1 in front of the 7 for Treble 17!" },
    { clipId: 'kev_demo_r35_2', durSec: 4.2, sayText: "17 plus 18 equals 35 — just step straight up to Double 18!" },
    { clipId: 'kev_demo_r35_3', durSec: 4.2, sayText: "On 90, Zero-Ending Rule again: start on Treble 20, then Double 15!" },
    { clipId: 'kev_demo_r35_4', durSec: 4.5, sayText: "Miss into the single and you always leave 70 — still a clean finish!" },
  ],
  kev_tip_below60: [
    { clipId: 'kev_demo_b60_0', durSec: 4.0, sayText: "Want Double 16 from below 60? Easy — just take 2 off the last digit!" },
    { clipId: 'kev_demo_b60_1', durSec: 5.0, sayText: "Lower half, 33 to 41: on 38, 8 minus 2 is 6 — hit Single 6, Double 16!" },
    { clipId: 'kev_demo_b60_2', durSec: 5.6, sayText: "Upper half, 42 to 51: on 49, 9 minus 2 is 7 — stick a 1 in front for Single 17, Double 16!" },
  ],
  kev_tip_miss20: [
    { clipId: 'kev_demo_miss20_0', durSec: 6.2, sayText: "Miss Rule shortcut: to subtract a big single fast, drop 20 and add back! 116 minus 19: drop 20 to 96, add 1 for 97!" },
    { clipId: 'kev_demo_miss20_1', durSec: 5.0, sayText: "Same on 18: 104 minus 18 — drop 20 to 84, add 2 back for 86!" },
    { clipId: 'kev_demo_miss20_2', durSec: 6.2, sayText: "On 90 to 95: Bull keeps the last digit, so 93 leaves 43. Outer 25 adds 5 to drop into the 60s, leaving 68!" },
  ],
  kev_rule40_43: [
    { clipId: 'kev_demo_r4043_0', durSec: 6.6, sayText: "Rule of 40 for Treble 20: drop the leading 1 and add 40! On 147: 47 plus 40 is 87 — straight to T17, D18!" },
    { clipId: 'kev_demo_r4043_1', durSec: 6.6, sayText: "Rule of 43 for Treble 19: drop the 1, add 40, then add 3! On 126: 26 plus 43 is 69 — T19, D6!" },
  ],
  kev_bogey_stat: [
    { clipId: 'kev_demo_bogey_0', durSec: 7.4, sayText: "Remember the 147 snooker break! In the 160s, only 161, 164, 167, 160, and 170 finish — the other six plus 159 are impossible bogeys!" },
    { clipId: 'kev_demo_bogey_1', durSec: 6.6, sayText: "Dodge them with Teen Cover! On 189, Single 19 leaves 170. On 179, Single 19 leaves 160 instead of bogey 159!" },
    { clipId: 'kev_demo_bogey_2', durSec: 12.9, sayText: "Golden warning: when two 20s from 228, 268, or 308 leave you on 188, never throw 25 — 188 minus 25 leaves dead bogey 163!" },
  ],
  kev_tip_board_audit: [
    { clipId: 'kev_demo_audit_0', durSec: 5.4, sayText: "Look at 104 with three darts! Treble 18 is a trap because a stray Single 1 leaves dead 103!" },
    { clipId: 'kev_demo_audit_1', durSec: 6.0, sayText: "Switch to Treble 19 instead: Single 3 leaves 101 and Single 7 leaves 97 — zero dead wires on either side!" },
  ],
  kev_tip_red5: [
    { clipId: 'kev_demo_red5_0', durSec: 5.0, sayText: "Five Golden 44 scores break every rule — knock these 5 Red Outlaws out first and the rest feel dead easy!" },
    { clipId: 'kev_demo_red5_1', durSec: 3.2, sayText: "First outlaw: 73 is Treble 19, Double 8!" },
    { clipId: 'kev_demo_red5_2', durSec: 3.0, sayText: "Number 2: 81 is Treble 19, Double 12!" },
    { clipId: 'kev_demo_red5_3', durSec: 3.0, sayText: "Number 3: 83 is Treble 17, Double 16!" },
    { clipId: 'kev_demo_red5_4', durSec: 3.0, sayText: "Number 4: 86 is Treble 18, Double 16!" },
    { clipId: 'kev_demo_red5_5', durSec: 4.4, sayText: "Number 5: 93 is Treble 19, Double 18 — step right down from 19 to 18!" },
  ],
  kev_memorise_trebles_heart: [
    { clipId: 'kev_demo_treb_0', durSec: 6.2, sayText: "Don't panic about all 20 trebles on day one! Lock in the 10 essential trebles first: T10 and T12 right up to T20!" },
    { clipId: 'kev_demo_treb_1', durSec: 5.2, sayText: "Know them both ways in under two seconds: hear T17, snap 51 — hear 51, snap T17!" },
    { clipId: 'kev_demo_treb_2', durSec: 4.8, sayText: "Watch the number-one tripwire: Treble 14 equals 42 — crucial for 74 and 82!" },
  ],
};
for (const [did, beatSpecs] of Object.entries(KEV_DEMO_BEAT_CLIPS)) {
  const d = KEV_BOARD_DEMOS[did];
  if (!d || !Array.isArray(d.beats)) continue;
  d.perBeatAudio = true;
  d.clipId = beatSpecs[0].clipId;
  d.captionText = beatSpecs[0].sayText;
  d.defaultDurSec = beatSpecs.reduce((s, b) => s + (b.durSec || 4.5), 0);
  d.beats.forEach((beat, bi) => {
    const spec = beatSpecs[bi];
    if (spec) {
      beat.clipId = spec.clipId;
      beat.sayText = spec.sayText;
      beat.durSec = spec.durSec;
    }
  });
}
for (const [did, durSec] of Object.entries({
  kev_below60_d20: 9.2,
  kev_below60_d18: 9.8,
  kev_tip_safe_wedge: 10.2,
  kev_tip_two_t19: 9.6,
  kev_switch_combos: 10.2,
  kev_memorise_doubles_heart: 9.0,
})) {
  if (KEV_BOARD_DEMOS[did]) KEV_BOARD_DEMOS[did].defaultDurSec = durSec;
}

export function getKevDemoForContext(ch, stage = 'LEVEL_6', favDouble = null) {
  if (ch) {
    if (ch.kind === 'board_basics') return 'kev_tip_board0';
    if (ch.kind === 'double_find' || ch.kind === 'double_val' || ch.kind === 'halving') return 'kev_memorise_doubles_heart';
    if (ch.kind === 'treble_find' || ch.kind === 'treble_val') return 'kev_memorise_trebles_heart';
    if (ch.kind === 'sector_combo' && ch.isSwitch) return 'kev_switch_combos';
    if (ch.kind === 'marking' || ch.kind === 'sector_combo') return 'kev_tip_croupier';
    if (ch.kind === 'countdown301' || (ch.kind === 'match501' && ch.phase === 'chalk_rem')) return 'kev_tip_roundhop';
    if (ch.kind === 'below60') {
      const sc = ch.item && ch.item.score;
      if (sc === 46 || sc === 48 || sc === 50) return 'kev_tip_safe_wedge';
      if (favDouble === 'D20') return 'kev_below60_d20';
      if (favDouble === 'D18') return 'kev_below60_d18';
      return 'kev_tip_below60';
    }
    if (ch.kind === 'fdi_pair') {
      const fdi = ch.fdi || getFdiRule(ch.score);
      if (fdi && fdi.sum === 30) return 'kev_rule_30';
      if (fdi && fdi.sum === 35) return 'kev_rule_35';
      return 'kev_rule_25';
    }
    if (ch.kind === 'g44') {
      const sc = ch.item && ch.item.score;
      if (RED_OUTLAW_SCORES.includes(sc)) return 'kev_tip_red5';
      const fdi = getFdiRule(sc);
      if (fdi && fdi.sum === 30) return 'kev_rule_30';
      if (fdi && fdi.sum === 35) return 'kev_rule_35';
      if (fdi && fdi.sum === 25) return 'kev_rule_25';
      return 'kev_tip_g44_greens';
    }
    if (ch.kind === 'miss_rule') return 'kev_tip_miss20';
    if (ch.kind === 'tonplus' || ch.kind === 'gauntlet170') {
      return (ch.item && ch.item.twoT19) ? 'kev_tip_two_t19' : 'kev_rule40_43';
    }
    if (ch.kind === 'sods') return 'kev_tip_sods';
    if (ch.kind === 'board_audit') return 'kev_tip_board_audit';
    if (ch.kind === 'bogey') return 'kev_bogey_stat';
  }
  if (stage === 'LEVEL_5') {
    if (favDouble === 'D20') return 'kev_below60_d20';
    if (favDouble === 'D18') return 'kev_below60_d18';
    return 'kev_tip_below60';
  }
  const lesson = TREV_THEATER_LESSONS[stage];
  if (lesson && lesson.boardDemoId && KEV_BOARD_DEMOS[lesson.boardDemoId]) return lesson.boardDemoId;
  return 'kev_rule_25';
}

// Phase 14: Coach Trev's Optional 6-Step Interactive Guided Tutorial (live on the 3D board, untimed, zero random darts!)
export const TREV_TUTORIAL_STEPS = [
  {
    id: 'cabinet',
    stepNum: 1,
    totalSteps: 6,
    mode: 'next',
    tag: 'STEP 1/6 · CABINET, TREV & DARTS IN HAND',
    headline: 'Left Slate = Coaching Steps · Right Slate = Score & Pips · Bottom-Left = Trev · Bottom-Right = Darts in Hand!',
    clipId: 'tut_step1_cabinet',
    trevText: "Get your bearings round the cabinet, mate! Left slate shows the trick, right slate tracks your 8 brass pips, and your 3 darts sit bottom-right!",
    nextLabel: 'Next: Levels & Pub Tools →',
    spotlights: ['trev-dock', 'hand-darts'],
    pins: ['left-slate', 'right-slate', 'trev', 'hand'],
    leftSlate: {
      header: 'LEFT CABINET SLATE',
      big: 'COACHING',
      sub: 'Live steps, formulas & worked hints',
      lines: [
        '• Shows exact step-by-step rules for every shot',
        '• Updates live when you hit Cue [H] or watch Kev',
        '• Never covers the 3D dartboard!',
      ],
      footer: 'Look across to the Right Slate too →',
    },
    rightSlate: {
      header: 'RIGHT CABINET SLATE',
      big: 'SCOREBOARD',
      sub: '8 Brass Pips · Streak · 501 Chalkboard',
      lines: [
        '• Tracks your 8 practice pips & recent shots',
        '• Becomes a full 2-column SCORED | TO GO slate',
        '  in Level 4 (301) and Level 9 (501)!',
      ],
    },
  },
  {
    id: 'controls',
    stepNum: 2,
    totalSteps: 6,
    mode: 'next',
    tag: 'STEP 2/6 · LEVELS MENU & PUB TOOLS',
    headline: 'Top-Left = Change Levels (0–9 & 501) · Top-Right = 💡 Cue [H], ☰ Menu (Rules, Pace, Venue & Ledger) & FLOW!',
    clipId: 'tut_step2_controls',
    trevText: "Check the top bar! Left side is your level switcher. Right side has Cue for a live hint, Menu for Challenges and Settings, and your Flow bar!",
    nextLabel: 'Next: Throw Your First Dart! →',
    spotlights: ['brand-plate', 'controls-row'],
    pins: ['levels', 'tools'],
    leftSlate: {
      header: 'TOP-LEFT · LEVELS MENU',
      big: 'LEVELS 0–9',
      sub: 'Click the dropdown top-left anytime!',
      lines: [
        '• Career (0–9): step-by-step Oche Light ladder',
        '• Challenges: Bob\'s 27, Catch 40, 121 & Drills',
        '• 8 lit brass pips unlock each Pub Trial & Stars!',
      ],
      footer: 'Check the top-right Cue & Menu too!',
    },
    rightSlate: {
      header: 'TOP-RIGHT · CUE & MENU',
      big: 'CUE & MENU',
      sub: 'Press [H] for Cue · ☰ Menu for Tools',
      lines: [
        '• 💡 Cue [H]: instant visual hint on the 3D board',
        '• ☰ Menu: Rules [R], Pace, Venue Mood & Ledger [L]',
        '• FLOW · 🍸: fast clean chalking widens aim bars!',
      ],
    },
  },
  {
    id: 'board_pick',
    stepNum: 3,
    totalSteps: 6,
    mode: 'click_bed',
    targetBed: 'D20',
    tag: 'STEP 3/6 · CLICK A BED ON THE BOARD',
    headline: 'Click glowing Double 20 (Tops) at 12 o\'clock!',
    clipId: 'tut_step3_board',
    bounceClipId: 'tut_bounce_nudge',
    trevText: "Now it's your turn — no darts fly in this boozer until YOU throw 'em! Look up top for what's asked, then click glowing Double 20 (Tops) right on the thin outer ring at 12 o'clock!",
    bounceText: "Ping! Hear that wire bounce-out? Wrong beds ping right off the wire so you learn fast — aim for the thin outer ring right at 12 o'clock, Double 20!",
    spotlights: [],
    pins: [],
    leftSlate: {
      header: 'HANDS-ON · DIRECT BOARD PICK',
      big: 'CLICK D20',
      sub: 'Thin outer ring at 12 o\'clock (Tops = 40)',
      lines: [
        '• Click directly on the glowing D20 ring!',
        '• Wrong beds bounce off the wire (no penalty here!)',
        '• Watch your off-hand drop from 3 → 2 in hand!',
      ],
      footer: 'Click D20 on the 3D board now!',
    },
  },
  {
    id: 'pub_till',
    stepNum: 4,
    totalSteps: 6,
    mode: 'numpad',
    targetBed: 'T20',
    expected: 60,
    tag: 'STEP 4/6 · CALL A SCORE ON THE PUB TILL',
    headline: 'Treble 20 glows — type 60 on the Pub Till (or keyboard)!',
    clipId: 'tut_step4_till',
    trevText: "Lovely arrow, mate — notice your off-hand bottom-right dropped from 3 darts down to 2! Sometimes the board lights up a bed or 3 darts and asks what it's worth, like T20 here! Type 60 on the Pub Till or your keyboard — Auto-Call snaps exact right scores straight in!",
    spotlights: ['numpad-panel'],
    pins: [],
    leftSlate: {
      header: 'HANDS-ON · THE PUB TILL',
      big: 'T20 = 60',
      sub: '3 × 20 = 60 · Type 60 on the keypad!',
      lines: [
        '• Click keys on the 3×4 Pub Till OR use keyboard digits',
        '• Auto-Call snaps exact right scores in automatically!',
        '• Used for Doubles/Trebles values, 3-Dart Adding & Chalking',
      ],
      footer: 'Type 60 now to continue!',
    },
  },
  {
    id: 'aim_meter',
    stepNum: 5,
    totalSteps: 6,
    mode: 'aim_throw',
    targetBed: 'T20',
    tag: 'STEP 5/6 · THROW WITH 3-BEAT OCHE BARS',
    headline: 'Click T20, then tap or press [Space] 3× (Focus → Line → Height)!',
    clipId: 'tut_step5_meter',
    trevText: "Bang on! Now try a real live throw! In 301, 501, and finishing doubles, clicking a bed opens your 3-beat oche rhythm bars — click T20, then click or press Space 3 times to lock Focus, Line, and Height!",
    spotlights: [],
    pins: [],
    leftSlate: {
      header: 'HANDS-ON · 3-BEAT OCHE RHYTHM',
      big: 'THROW T20',
      sub: '1. Focus · 2. Horizontal Line · 3. Height',
      lines: [
        '• Click T20 on the board to open the aiming bezel',
        '• Click or press [Space] on GREEN for each of the 3 bars',
        '• Prefer simpler aiming? Switch to 2-Beat or Instant in Pub Ladder!',
      ],
      footer: 'Click T20 and throw your arrow!',
    },
  },
  {
    id: 'ready',
    stepNum: 6,
    totalSteps: 6,
    mode: 'choose_start',
    tag: 'STEP 6/6 · ALL SET — PICK YOUR STARTING OCHE!',
    headline: 'You know the cabinet, the controls, and the throw! Where would you like to start?',
    clipId: 'tut_step6_ready',
    trevText: "Proper darts player already, mate! Pick where to kick off: Level 0 Meet the Board, Level 1 Doubles, or the 60-second Skill Check!",
    spotlights: [],
    pins: [],
    leftSlate: {
      header: 'TUTORIAL COMPLETE ✓',
      big: 'GAME ON!',
      sub: 'Pick your starting level up top!',
      lines: [
        '• Brand new? Start at Level 0 (Meet the Board)',
        '• Know the board? Jump into Level 1 (Doubles)',
        '• Replay this tutorial anytime via Pub Ladder or ?',
      ],
      footer: 'Zero auto-play — you are always in control!',
    },
  },
];

/* ============================================================================
   UNLOCKABLE EXTRA CHALLENGE MODES (Pure & DOM-Free: Bob's 27, Catch 40, 121 Climb)
   ============================================================================ */

export const BOBS_27_TARGETS = [
  'D1', 'D2', 'D3', 'D4', 'D5', 'D6', 'D7', 'D8', 'D9', 'D10',
  'D11', 'D12', 'D13', 'D14', 'D15', 'D16', 'D17', 'D18', 'D19', 'D20',
  'BULL',
];

export function createBobs27State() {
  return {
    mode: 'bobs27',
    score: 27,
    targetIdx: 0,
    target: BOBS_27_TARGETS[0],
    dartInVisit: 0,
    hitsInVisit: 0,
    totalHits: 0,
    totalDarts: 0,
    highestScore: 27,
    history: [],
    status: 'playing',
    done: false,
  };
}

export function stepBobs27Dart(st, landedBed) {
  if (!st || st.done || st.status !== 'playing') {
    return { ...st, hit: false, delta: 0, targetCompleted: false };
  }
  const bed = typeof landedBed === 'string' ? parseBedCode(landedBed) : (landedBed || parseBedCode('MISS'));
  const target = BOBS_27_TARGETS[st.targetIdx] || 'BULL';
  const targetVal = bedValue(target);
  const hit = bed.code === target;

  let score = st.score;
  const hitsInVisit = st.hitsInVisit + (hit ? 1 : 0);
  const totalHits = st.totalHits + (hit ? 1 : 0);
  const totalDarts = st.totalDarts + 1;
  let dartInVisit = st.dartInVisit + 1;
  let delta = 0;

  if (hit) {
    delta = targetVal;
    score += targetVal;
  }

  let targetCompleted = false;
  let targetIdx = st.targetIdx;
  let status = 'playing';
  let done = false;
  const history = (st.history || []).slice();

  if (dartInVisit >= 3) {
    targetCompleted = true;
    if (hitsInVisit === 0) {
      delta = -targetVal;
      score -= targetVal;
    }
    history.push({
      target,
      hits: hitsInVisit,
      delta: hitsInVisit > 0 ? hitsInVisit * targetVal : -targetVal,
      scoreAfter: score,
    });
    dartInVisit = 0;
    if (score <= 0) {
      status = 'bust';
      done = true;
    } else if (targetIdx + 1 >= BOBS_27_TARGETS.length) {
      status = 'won';
      done = true;
    } else {
      targetIdx += 1;
    }
  }

  const highestScore = Math.max(st.highestScore || 27, score);
  return {
    ...st,
    score,
    targetIdx,
    target: BOBS_27_TARGETS[targetIdx] || 'BULL',
    dartInVisit,
    hitsInVisit: targetCompleted ? 0 : hitsInVisit,
    totalHits,
    totalDarts,
    highestScore,
    history,
    status,
    done,
    hit,
    delta,
    targetCompleted,
    previousTarget: target,
  };
}

export const CATCH_40_SCORES = Array.from({ length: 40 }, (_, i) => 61 + i);

export function createCatch40State({ sprintCount = 10, scores = null } = {}) {
  let targets;
  if (Array.isArray(scores) && scores.length) {
    targets = scores.slice();
  } else if (sprintCount >= CATCH_40_SCORES.length) {
    targets = CATCH_40_SCORES.slice();
  } else {
    const count = Math.max(1, Math.min(CATCH_40_SCORES.length, Math.round(sprintCount)));
    targets = [];
    for (let i = 0; i < count; i++) {
      const idx = count === 1 ? 0 : Math.round((i * (CATCH_40_SCORES.length - 1)) / (count - 1));
      targets.push(CATCH_40_SCORES[idx]);
    }
  }
  return {
    mode: 'catch40',
    targets,
    targetIdx: 0,
    targetScore: targets[0],
    rem: targets[0],
    visitStartRem: targets[0],
    dartInTarget: 0,
    dartInVisit: 0,
    points: 0,
    maxPoints: targets.length * 3,
    cleared: 0,
    history: [],
    status: 'playing',
    done: false,
  };
}

export function stepCatch40Dart(st, landedBed) {
  if (!st || st.done || st.status !== 'playing') {
    return { ...st, outcome: 'done', pointsEarned: 0, bust: false, targetCompleted: false };
  }
  const bed = typeof landedBed === 'string' ? parseBedCode(landedBed) : (landedBed || parseBedCode('MISS'));
  const res = resolve501Dart(st.rem, st.visitStartRem, bed);
  const dartInTarget = st.dartInTarget + 1;
  const dartInVisit = st.dartInVisit + 1;
  const history = (st.history || []).slice();

  const advanceTarget = (pointsEarned, cleared, dartsUsed, outcome, bust) => {
    history.push({
      targetScore: st.targetScore,
      dartsUsed,
      pointsEarned,
      cleared,
    });
    const nextIdx = st.targetIdx + 1;
    const done = nextIdx >= st.targets.length;
    const nextScore = done ? st.targetScore : st.targets[nextIdx];
    return {
      ...st,
      targetIdx: done ? st.targetIdx : nextIdx,
      targetScore: nextScore,
      rem: done ? 0 : nextScore,
      visitStartRem: done ? 0 : nextScore,
      dartInTarget: 0,
      dartInVisit: 0,
      points: st.points + pointsEarned,
      cleared: st.cleared + (cleared ? 1 : 0),
      history,
      status: done ? 'done' : 'playing',
      done,
      outcome,
      pointsEarned,
      bust,
      targetCompleted: true,
      previousTargetScore: st.targetScore,
      dartsUsedOnTarget: dartsUsed,
    };
  };

  if (res.isWin) {
    const isThreeDartOnly = !isCheckoutable2Dart(st.targetScore);
    let pointsEarned = 1;
    if (dartInTarget <= 2 || (isThreeDartOnly && dartInTarget === 3)) pointsEarned = 3;
    else if (dartInTarget === 3) pointsEarned = 2;
    return advanceTarget(pointsEarned, true, dartInTarget, 'checkout', false);
  }

  if (res.isBust) {
    // Bust restores start-of-visit score and ends the current 3-dart visit.
    if (dartInTarget <= 3) {
      return {
        ...st,
        rem: st.visitStartRem,
        visitStartRem: st.visitStartRem,
        dartInTarget: 3,
        dartInVisit: 0,
        outcome: 'bust',
        pointsEarned: 0,
        bust: true,
        targetCompleted: false,
      };
    }
    return advanceTarget(0, false, 6, 'failed', true);
  }

  const rem = res.newRem;
  if (dartInTarget >= 6) {
    return advanceTarget(0, false, 6, 'failed', false);
  }
  const visitEnded = dartInVisit >= 3;
  return {
    ...st,
    rem,
    visitStartRem: visitEnded ? rem : st.visitStartRem,
    dartInTarget,
    dartInVisit: visitEnded ? 0 : dartInVisit,
    outcome: 'scored',
    pointsEarned: 0,
    bust: false,
    targetCompleted: false,
  };
}

export function createClimb121State({ start = 121, dartsAllowed = 9 } = {}) {
  return {
    mode: 'climb121',
    floor: start,
    target: start,
    rem: start,
    visitStartRem: start,
    dartsAllowed,
    dartsLeft: dartsAllowed,
    dartInVisit: 0,
    attempts: 0,
    clears: 0,
    highestCleared: 0,
    bestTarget: start,
    history: [],
    status: 'playing',
  };
}

export function stepClimb121Dart(st, landedBed) {
  if (!st) return null;
  const bed = typeof landedBed === 'string' ? parseBedCode(landedBed) : (landedBed || parseBedCode('MISS'));
  const res = resolve501Dart(st.rem, st.visitStartRem, bed);
  const dartsLeftAfterDart = st.dartsLeft - 1;
  const dartInVisitAfterDart = st.dartInVisit + 1;
  const history = (st.history || []).slice();

  if (res.isWin) {
    const dartsUsed = st.dartsAllowed - dartsLeftAfterDart;
    const highestCleared = Math.max(st.highestCleared || 0, st.target);
    const nextTarget = st.target + 1;
    history.push({ target: st.target, cleared: true, dartsUsed });
    return {
      ...st,
      target: nextTarget,
      rem: nextTarget,
      visitStartRem: nextTarget,
      dartsLeft: st.dartsAllowed,
      dartInVisit: 0,
      attempts: st.attempts + 1,
      clears: st.clears + 1,
      highestCleared,
      bestTarget: Math.max(st.bestTarget || st.floor, nextTarget),
      history,
      outcome: 'cleared',
      clearedTarget: st.target,
      dartsUsed,
      bust: false,
      roundEnded: true,
    };
  }

  if (res.isBust) {
    const remainingInVisit = Math.max(1, 3 - st.dartInVisit);
    const dartsLeft = Math.max(0, st.dartsLeft - remainingInVisit);
    if (dartsLeft <= 0) {
      const nextTarget = Math.max(st.floor, st.target - 1);
      history.push({ target: st.target, cleared: false, dartsUsed: st.dartsAllowed });
      return {
        ...st,
        target: nextTarget,
        rem: nextTarget,
        visitStartRem: nextTarget,
        dartsLeft: st.dartsAllowed,
        dartInVisit: 0,
        attempts: st.attempts + 1,
        history,
        outcome: 'failed',
        failedTarget: st.target,
        bust: true,
        roundEnded: true,
      };
    }
    return {
      ...st,
      rem: st.visitStartRem,
      visitStartRem: st.visitStartRem,
      dartsLeft,
      dartInVisit: 0,
      outcome: 'bust',
      bust: true,
      roundEnded: false,
    };
  }

  const rem = res.newRem;
  if (dartsLeftAfterDart <= 0) {
    const nextTarget = Math.max(st.floor, st.target - 1);
    history.push({ target: st.target, cleared: false, dartsUsed: st.dartsAllowed });
    return {
      ...st,
      target: nextTarget,
      rem: nextTarget,
      visitStartRem: nextTarget,
      dartsLeft: st.dartsAllowed,
      dartInVisit: 0,
      attempts: st.attempts + 1,
      history,
      outcome: 'failed',
      failedTarget: st.target,
      bust: false,
      roundEnded: true,
    };
  }

  const visitEnded = dartInVisitAfterDart >= 3;
  return {
    ...st,
    rem,
    visitStartRem: visitEnded ? rem : st.visitStartRem,
    dartsLeft: dartsLeftAfterDart,
    dartInVisit: visitEnded ? 0 : dartInVisitAfterDart,
    outcome: 'scored',
    bust: false,
    roundEnded: false,
  };
}

// 4. PRO EV MASTERCLASS — Advanced Stat-Optimal Routing Drill (Mental Shortcut vs Bellman MDP Optimum)
export function createProEvDrillState({ tier = 'county' } = {}) {
  const tid = ['pub', 'county', 'pro'].includes(tier) ? tier : 'county';
  const cards = getProEvMasterclassDeck(tid);
  const first = cards[0] || null;
  return {
    mode: 'pro_ev',
    tier: tid,
    cards,
    idx: 0,
    totalCards: cards.length,
    currentCard: first,
    points: 0,
    maxPoints: cards.length * 3,
    proEvHits: 0,
    shortcutHits: 0,
    misses: 0,
    history: [],
    status: cards.length ? 'playing' : 'done',
    done: cards.length === 0,
    outcome: 'ready',
    pointsEarned: 0,
    lastBed: null,
    lastCard: null,
    shortcutEfficiencyPct: SHORTCUT_EFFICIENCY_PCT[tid] || 96.5,
  };
}

export function stepProEvDrillDart(st, aimedBed) {
  if (!st || st.done || st.status !== 'playing' || !st.currentCard) {
    return { ...st, outcome: 'done', pointsEarned: 0 };
  }
  const bed = typeof aimedBed === 'string' ? parseBedCode(aimedBed) : (aimedBed || parseBedCode('MISS'));
  const card = st.currentCard;
  const isProEv = Array.isArray(card.proAccept) && card.proAccept.includes(bed.code);
  const isShortcut = !isProEv && bed.code === card.shortcutBed;
  const pointsEarned = isProEv ? 3 : isShortcut ? 1 : 0;
  const outcome = isProEv ? 'pro_ev' : isShortcut ? 'shortcut' : 'miss';
  const history = (st.history || []).slice();
  history.push({ id: card.id, score: card.score, dartsLeft: card.dartsLeft, picked: bed.code, outcome, pointsEarned });
  const nextIdx = st.idx + 1;
  const done = nextIdx >= st.cards.length;
  return {
    ...st,
    idx: done ? st.idx : nextIdx,
    currentCard: done ? null : st.cards[nextIdx],
    points: st.points + pointsEarned,
    proEvHits: st.proEvHits + (isProEv ? 1 : 0),
    shortcutHits: st.shortcutHits + (isShortcut ? 1 : 0),
    misses: st.misses + (outcome === 'miss' ? 1 : 0),
    history,
    status: done ? 'done' : 'playing',
    done,
    outcome,
    pointsEarned,
    lastBed: bed.code,
    lastCard: card,
  };
}

/* ============================================================================
   PART 2: DETERMINISTIC DAILY PUB CHALLENGE & 1-TAP SHAREABLE SCORECARD
   Zero-backend date-seeded 8-shot escalating pub run — identical worldwide!
   ============================================================================ */

export function getDailyDateKey(date = new Date()) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getDailyChallengeNumber(dateKey = getDailyDateKey()) {
  const parts = String(dateKey || '').split('-').map(Number);
  if (parts.length !== 3 || parts.some(n => !Number.isFinite(n))) return 1;
  const epoch = Date.UTC(2026, 0, 1);
  const target = Date.UTC(parts[0], parts[1] - 1, parts[2]);
  const diffDays = Math.floor((target - epoch) / 86400000);
  return Math.max(1, diffDays + 1);
}

export function getPreviousDateKey(dateKey) {
  const parts = String(dateKey || '').split('-').map(Number);
  if (parts.length !== 3 || parts.some(n => !Number.isFinite(n))) return '';
  const dt = new Date(Date.UTC(parts[0], parts[1] - 1, parts[2] - 1));
  return `${dt.getUTCFullYear()}-${String(dt.getUTCMonth() + 1).padStart(2, '0')}-${String(dt.getUTCDate()).padStart(2, '0')}`;
}

function hashDailyDateKey(dateKey) {
  const str = 'OCHE_LIGHT_DAILY_' + String(dateKey || '2026-01-01');
  let h = 2166136261 >>> 0;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619) >>> 0;
  }
  return h || 20260101;
}

export function buildDailyPubChallenge(dateKey = getDailyDateKey()) {
  const key = String(dateKey || getDailyDateKey());
  const dayNumber = getDailyChallengeNumber(key);
  const rng = createSeededRng(hashDailyDateKey(key));
  const pick = (arr) => arr[Math.floor(rng() * arr.length)];

  // Shot 1: Warm-Up Double/Treble Snap
  const warmupDoubles = [20, 18, 16, 12, 10, 8, 14, 6];
  const warmupTrebles = ESSENTIAL_TREBLES;
  const useTreble = rng() < 0.5;
  const wSec = useTreble ? pick(warmupTrebles) : pick(warmupDoubles);
  const shot1 = useTreble
    ? {
        kind: 'treble_find', id: `T${wSec}`, target: `T${wSec}`, val: wSec * 3,
        speedMs: 3200, cue: `T${wSec} = 3 × ${wSec} = ${wSec * 3}`,
        dailySlot: 1, dailyTag: 'Warm-Up Snap', dailyLabel: `Find T${wSec} (${wSec * 3})`,
      }
    : {
        kind: 'double_find', id: `D${wSec}`, target: `D${wSec}`, val: wSec * 2,
        speedMs: 3200, cue: `D${wSec} = 2 × ${wSec} = ${wSec * 2}`,
        dailySlot: 1, dailyTag: 'Warm-Up Snap', dailyLabel: `Find D${wSec} (${wSec * 2})`,
      };

  // Shot 2: 3-Dart Croupier Chalk Count
  const markPool = MARKING_ITEMS.filter(m => m.darts.length === 3);
  const mkItem = pick(markPool);
  const shot2 = {
    kind: 'marking', item: mkItem, speedMs: 9500,
    dailySlot: 2, dailyTag: 'Croupier Chalk', dailyLabel: `Count ${mkItem.darts.join('+')}`,
  };

  // Shot 3: Below-60 Setup & Finish
  const b60Item = pick(BELOW_60_ITEMS);
  const shot3 = {
    kind: 'below60', item: b60Item, speedMs: 4200,
    dailySlot: 3, dailyTag: 'Below-60 Setup', dailyLabel: `Finish ${b60Item.score}`,
  };

  // Shot 4: Rule of 25 / 30 / 35 FDI Golden 44
  const fdiItems = GOLDEN_44.filter(g => FDI_SCORES.includes(g.score));
  const fdiItem = pick(fdiItems);
  const fdiRule = getFdiRule(fdiItem.score);
  const shot4 = {
    kind: 'g44', item: fdiItem, speedMs: 4400,
    dailySlot: 4, dailyTag: fdiRule ? `Rule of ${fdiRule.sum}` : 'Golden 44', dailyLabel: `Checkout ${fdiItem.score}`,
  };

  // Shot 5: Sod's Law Miss-Rule Subtraction
  const mrItem = pick(MISS_RULE_ITEMS);
  const shot5 = {
    kind: 'miss_rule', item: mrItem, speedMs: 7200,
    dailySlot: 5, dailyTag: 'Miss-Rule Calc', dailyLabel: `${mrItem.score} − ${mrItem.landed}`,
  };

  // Shot 6: High Golden 44 Clutch (81..100, distinct from Shot 4)
  const highG44Pool = GOLDEN_44.filter(g => g.score >= 81 && g.score !== fdiItem.score);
  const highG44 = pick(highG44Pool);
  const shot6 = {
    kind: 'g44', item: highG44, speedMs: 4600,
    dailySlot: 6, dailyTag: 'High Golden 44', dailyLabel: `Checkout ${highG44.score}`,
  };

  // Shot 7: Tactical Pub IQ (alternates 5-Treble Trap Audit & Bogey Dodger)
  const useAudit = rng() < 0.55;
  const shot7 = useAudit
    ? (() => {
        const ba = pick(BOARD_AUDIT_101_109);
        return {
          kind: 'board_audit', item: ba, speedMs: 5800,
          dailySlot: 7, dailyTag: '5-Treble Audit', dailyLabel: `Audit ${ba.score}`,
        };
      })()
    : (() => {
        const bg = pick(BOGEY_ITEMS);
        return {
          kind: 'bogey', item: bg, speedMs: 4400,
          dailySlot: 7, dailyTag: 'Bogey Dodger', dailyLabel: `Cover ${bg.rem}`,
        };
      })();

  // Shot 8: Championship Ton+ Checkout Finale
  const tpItem = pick(TON_PLUS_ITEMS);
  const shot8 = {
    kind: 'tonplus', item: tpItem, speedMs: 5200,
    dailySlot: 8, dailyTag: 'Ton+ Finale', dailyLabel: `Finish ${tpItem.score}`,
  };

  return {
    dateKey: key,
    dayNumber,
    total: 8,
    shots: [shot1, shot2, shot3, shot4, shot5, shot6, shot7, shot8],
  };
}

export function getDailyGrade(score, total = 8) {
  const ratio = total > 0 ? score / total : 0;
  if (score >= total && total > 0) return { label: 'PUB LEGEND', emoji: '🏆', tier: 'legend' };
  if (ratio >= 0.75) return { label: 'COUNTY SHARP', emoji: '⚡', tier: 'sharp' };
  if (ratio >= 0.50) return { label: 'LOCAL REGULAR', emoji: '🎯', tier: 'regular' };
  return { label: 'WARMING UP', emoji: '🍺', tier: 'warmup' };
}

export function updateDailyStreak(prevDaily, { dateKey, score, total = 8, tiles = [], avgMs = 0, shotLogs = [] }) {
  const base = prevDaily && typeof prevDaily === 'object' ? prevDaily : {};
  const history = { ...(base.history || {}) };
  const alreadyDoneToday = Boolean(history[dateKey]);

  let streak = Number.isFinite(base.streak) ? base.streak : 0;
  let bestStreak = Number.isFinite(base.bestStreak) ? base.bestStreak : 0;
  let lastCompletedDate = base.lastCompletedDate || null;

  if (!alreadyDoneToday) {
    const yesterday = getPreviousDateKey(dateKey);
    streak = (lastCompletedDate === yesterday) ? (streak + 1) : 1;
    bestStreak = Math.max(bestStreak, streak);
    lastCompletedDate = dateKey;
    history[dateKey] = {
      dateKey,
      dayNumber: getDailyChallengeNumber(dateKey),
      score,
      total,
      tiles: tiles.slice(),
      avgMs: Math.round(avgMs || 0),
      shotLogs: shotLogs.slice(),
      completedAt: Date.now(),
    };
    // Keep most recent 30 days so localStorage stays compact
    const keys = Object.keys(history).sort();
    while (keys.length > 30) {
      delete history[keys.shift()];
    }
  }

  return {
    streak,
    bestStreak,
    lastCompletedDate,
    history,
    isPracticeReplay: alreadyDoneToday,
  };
}

export function formatDailyShareText({ dateKey, dayNumber, tiles = [], score = 0, total = 8, avgMs = 0, streak = 1, isPracticeReplay = false }) {
  const num = dayNumber || getDailyChallengeNumber(dateKey);
  const grade = getDailyGrade(score, total);
  const emojiRow = tiles.map(t => (t === 'green' ? '🟩' : t === 'amber' ? '🟨' : '🟥')).join('');
  const avgSec = avgMs > 0 ? `${(avgMs / 1000).toFixed(1)}s` : '—';
  const streakPart = streak > 0 ? ` · 🔥 ${streak}-Day Streak` : '';
  const replayTag = isPracticeReplay ? ' (Replay)' : '';
  return [
    `🎯 OCHE LIGHT · Daily #${num} (${dateKey})${replayTag}`,
    `${emojiRow} · ${score}/${total} ${grade.emoji}`,
    `⚡ ${avgSec} avg${streakPart}`,
    `https://ai-mickyj.github.io/oche-light/`,
  ].join('\n');
}

/* ============================================================================
   19. "ON THE CHALKS" — PUB CHALKER / MARKER DUTY ENGINE
   ============================================================================ */
export const CHALKER_MAX_PATIENCE = 5;

export const CHALKER_FORMATS = Object.freeze([
  { id: 'single', label: 'Single Leg',  short: '1 Leg',  targetLegs: 1, maxLegs: 1,  allowDraw: false, desc: 'Snappy 1-leg pub shift' },
  { id: 'bo3',    label: 'Best of 3',   short: 'Bo3',    targetLegs: 2, maxLegs: 3,  allowDraw: false, desc: 'First to 2 legs (max 3)' },
  { id: 'ft3',    label: 'First to 3',  short: 'FT3',    targetLegs: 3, maxLegs: 5,  allowDraw: false, desc: 'First to 3 legs (best of 5)' },
  { id: 'bo6',    label: 'Best of 6',   short: 'Bo6',    targetLegs: 4, maxLegs: 6,  allowDraw: true,  desc: 'Up to 6 legs (4 wins, or 3–3 draw!)' },
  { id: 'ft6',    label: 'First to 6',  short: 'FT6',    targetLegs: 6, maxLegs: 11, allowDraw: false, desc: 'Full pub league marathon (first to 6)' },
]);

export function getChalkerFormat(formatId = 'bo3') {
  return CHALKER_FORMATS.find(f => f.id === formatId) || CHALKER_FORMATS[1];
}

export function createChalkerMatchState({ game = 301, formatId = 'bo3', rivalAId = 'big_dave', rivalBId = 'pub_shark', careerShiftId = null, enforceFinishCalls = true } = {}) {
  const startScore = game === 501 ? 501 : 301;
  const fmt = getChalkerFormat(formatId);
  const safeA = rivalAId || 'big_dave';
  const safeB = (rivalBId && rivalBId !== safeA) ? rivalBId : (safeA === 'pub_shark' ? 'big_dave' : 'pub_shark');
  return {
    game: startScore,
    formatId: fmt.id,
    format: fmt,
    careerShiftId: careerShiftId || null,
    enforceFinishCalls: enforceFinishCalls !== false,
    rivalAId: safeA,
    rivalBId: safeB,
    legsA: 0,
    legsB: 0,
    legNum: 1,
    starterSide: 'A',
    activeSide: 'A',
    scoreA: startScore,
    scoreB: startScore,
    rowsA: [{ scored: null, rem: startScore }],
    rowsB: [{ scored: null, rem: startScore }],
    flowA: 35,
    flowB: 35,
    d1DartsA: 0,
    d1DartsB: 0,
    patience: CHALKER_MAX_PATIENCE,
    maxPatience: CHALKER_MAX_PATIENCE,
    cleanRecoveryStreak: 0,
    sharpStreak: 0,
    bestSharpStreak: 0,
    totalCalls: 0,
    cleanCalls: 0,
    mistakes: 0,
    finishesCalled: 0,
    finishesMissed: 0,
    falseFinishCalls: 0,
    bustsCaught: 0,
    bustsMissed: 0,
    timesMs: [],
    mistakeLogs: [],
    booted: false,
    bootedByName: '',
  };
}

export function isChalkerMatchComplete(st) {
  if (!st) return { done: false, winnerSide: null };
  const fmt = st.format || getChalkerFormat(st.formatId);
  const played = (st.legsA || 0) + (st.legsB || 0);
  if (st.legsA >= fmt.targetLegs) return { done: true, winnerSide: 'A' };
  if (st.legsB >= fmt.targetLegs) return { done: true, winnerSide: 'B' };
  if (fmt.allowDraw && played >= fmt.maxLegs) {
    if (st.legsA > st.legsB) return { done: true, winnerSide: 'A' };
    if (st.legsB > st.legsA) return { done: true, winnerSide: 'B' };
    return { done: true, winnerSide: 'DRAW' };
  }
  return { done: false, winnerSide: null };
}

const CHALKER_BOGEY_SET = new Set([169, 168, 166, 165, 163, 162, 159]);

export function evalChalkerFinishCall(newRem, calledFinish = false, { enforceFinishCalls = true } = {}) {
  const onFinish = Number.isFinite(newRem) && newRem >= 2 && newRem <= 170 && isCheckoutable3Dart(newRem);
  if (!enforceFinishCalls) {
    // Chalker Shift I (L1–L4 Career Marker): zero bogey/finish-call penalties — Trev circles & previews finishes gently!
    return { ok: true, kind: onFinish ? 'preview_finish' : 'ok_normal', onFinish };
  }
  if (onFinish && calledFinish) return { ok: true, kind: 'ok_finish', onFinish: true };
  if (onFinish && !calledFinish) return { ok: false, kind: 'missed_finish', onFinish: true };
  if (!onFinish && calledFinish) {
    if (CHALKER_BOGEY_SET.has(newRem)) return { ok: false, kind: 'false_bogey', onFinish: false };
    return { ok: false, kind: 'false_high', onFinish: false };
  }
  return { ok: true, kind: 'ok_normal', onFinish: false };
}

export function chalkerGradeToStars(grade) {
  const g = typeof grade === 'string' ? grade : (grade && grade.grade);
  if (g === 'S') return 3;
  if (g === 'A') return 2;
  if (g === 'B' || g === 'C') return 1;
  return 0;
}

export const LEITNER_INTERVAL_DAYS = Object.freeze([0, 1, 3, 7, 21]);

// Positive-only Leitner calendar spacing: schedules overdue/due review arrows without EVER decaying earned Brass Stars!
export function advanceLeitnerBox(curBox = 0, { correct = true, usedHint = false, slow = false } = {}, nowMs = Date.now()) {
  const b = Number.isFinite(curBox) ? Math.max(0, Math.min(4, Math.floor(curBox))) : 0;
  let nextBox = b;
  if (!correct) {
    nextBox = 0;
  } else if (usedHint || slow) {
    nextBox = Math.max(1, b);
  } else {
    nextBox = Math.min(4, b + 1);
  }
  const intervalDays = LEITNER_INTERVAL_DAYS[nextBox] || 0;
  const nextReviewAt = intervalDays > 0 ? (nowMs + intervalDays * 86400000) : nowMs;
  return { box: nextBox, intervalDays, nextReviewAt };
}

export function getChalkerGrade({ accuracyPct = 0, avgMs = 0, booted = false, finishesMissed = 0, totalCalls = 0 } = {}) {
  if (booted) {
    return { grade: 'F', label: 'BANNED FROM THE CHALKS!', emoji: '🚫', tier: 'booted', pintEarned: false };
  }
  if (totalCalls >= 4 && accuracyPct >= 95 && finishesMissed === 0 && (avgMs <= 4200 || avgMs === 0)) {
    return { grade: 'S', label: 'MASTER PUB MARKER', emoji: '🏆', tier: 'master', pintEarned: true };
  }
  if (accuracyPct >= 88) {
    return { grade: 'A', label: 'HEAD CHALKER', emoji: '⚡', tier: 'head', pintEarned: true };
  }
  if (accuracyPct >= 75) {
    return { grade: 'B', label: 'TRUSTED REGULAR', emoji: '🍺', tier: 'regular', pintEarned: accuracyPct >= 82 };
  }
  return { grade: 'C', label: 'SHAKY CHALK', emoji: '😅', tier: 'shaky', pintEarned: false };
}

const RIVAL_CHALKER_VOICE = {
  big_dave: {
    praise:        ["Proper chalker, this one — pint's on me after the leg!", "Sharp as a razor on that slate, mate!"],
    called_finish: ["Cheers chalker! Big Dave's on a finish — watch this!", "Lovely shout, pal — now let me pin it!"],
    forgot_finish: ["Oi chalker! I'm on {rem} — circle it on the board and shout 'You require {rem}!' Don't leave me hanging!", "Hello?! I'm on a checkout ({rem}) here — circle the finish and call it next time, mate!"],
    false_bogey:   ["Oi! {rem} is a dead bogey, mate — I can't finish that with three darts! Don't wind me up!", "Haha, {rem} a finish?! Even I know that's a bogey, chalker!"],
    false_high:    ["Bit eager, chalker — {rem} isn't a finish yet! Let me get under 170 first!", "Hold your horses, mate — can't take {rem} out in three!"],
    mild_sum:      ["Oi chalker, {expected} not {got} — don't rob me!", "Hang on mate, check those darts again — that's {expected}, not {got}!"],
    mild_sub:      ["Hold up — take {visit} off {start} leaves {expected}, not {got}! Don't stitch me up!", "Steady on with the chalk — I should be on {expected}, not {got}!"],
    missed_bust:   ["Oi chalker, I busted! Don't wipe my score off the board — call BUST!", "No score, mate! That's a bust — put me back on {start}!"],
    false_bust:    ["Oi! I didn't bust, mate — don't rob me of {expected} points!", "Steady on, chalker — that visit's completely legal!"],
    angry:         ["Come on mate, I'm going cold at the oche here! Sort the sums out!", "Are you trying to stitch me up in front of the bar?!"],
    furious:       ["That's nearly the last straw, chalker! My pint's going flat waiting on your maths!", "One more blunder and I'm calling Bev over to hold the chalk!"],
    recovered:     ["Alright chalker, I take it back — nice and sharp now!", "That's more like it, pal! Back on form!"],
    booted:        ["Right, hand the chalk over! Get Bev on the board before last orders!", "Enough's enough, mate — you're banned from the chalks for the night!"],
    opp_laugh:     ["Haha, leave 'im alone — I quite like his maths when he's marking YOUR side!", "Chalker's rattling ya, mate — love to see it!"],
  },
  steady_eddie: {
    praise:        ["Tidy marking, mate — keeps a nice smooth rhythm.", "Spot-on chalking! Easy to throw when the board's right."],
    called_finish: ["Appreciate the call, chalker — {rem} in my sights.", "Good shout on {rem}, mate — nice and steady."],
    forgot_finish: ["Excuse me chalker — I'm on {rem}, that's a finish! Gotta call 'You require {rem}!'", "Oi mate, you forgot to call my finish on {rem}! Keeps a bloke guessing!"],
    false_bogey:   ["Easy now, chalker — {rem} is a bogey number, not a finish!", "No three-dart out on {rem}, pal — check the bogey list!"],
    false_high:    ["Steady on — {rem} is still above 170, mate, not a finish yet!", "Can't check out {rem} in three darts, chalker!"],
    mild_sum:      ["Hold on pal, those three add up to {expected}, not {got}.", "Quick recount, chalker — I've got {expected} in the board, not {got}."],
    mild_sub:      ["Careful on the subtraction, mate — {start} minus {visit} is {expected}, not {got}.", "Check my column again, pal — leaves {expected}, not {got}."],
    missed_bust:   ["That's a bust, chalker — no score! Hit BUST so my score stays on {start}.", "I busted that one, mate — don't take it off!"],
    false_bust:    ["Hang on, that wasn't a bust! I've got {expected} scored cleanly!", "No bust there, chalker — add those darts up properly!"],
    angry:         ["Look mate, you're breaking my rhythm up here — take a breath and count clean!", "Two slips on the trot, chalker — tighten it up, please!"],
    furious:       ["I'm losing patience up here, pal — I can't keep checking your arithmetic!", "Honestly, mate, I'll have to mark my own column in a minute!"],
    recovered:     ["Much better, chalker — smooth as silk again.", "That's the rhythm back — fair play, mate."],
    booted:        ["Sorry mate, we've gotta swap chalkers — can't play a league leg like this!", "Hand the sponge over, pal — take a breather at the bar!"],
    opp_laugh:     ["Don't let the chalker get in your head, mate!", "Haha, steady on — even the marker's making ya sweat!"],
  },
  nervy_nigel: {
    praise:        ["Oh brilliant, fast chalker! Keeps my nerves calm!", "Cheers mate, lovely quick call — don't stop!"],
    called_finish: ["Ooh, {rem} left — thanks for calling it, chalker! Deep breath…", "Cheers for the shout on {rem} — here goes nothing!"],
    forgot_finish: ["Oi! Wait — am I on a finish?! I'm on {rem} and you didn't call it! My heart can't take this!", "You forgot to shout 'You require {rem}'! Don't make my knees knock worse!"],
    false_bogey:   ["Wait — {rem} isn't even a finish! Don't panic me with a dead bogey!", "Blimey chalker, you nearly made me aim at a bogey ({rem})!"],
    false_high:    ["Hang on, {rem} isn't a checkout yet! Don't rush me!", "I'm still on {rem}, mate — can't finish that in three!"],
    mild_sum:      ["Wait, wait — isn't that {expected}, not {got}?! Don't confuse me!", "Ooh, check those arrows again — that's {expected}, not {got}!"],
    mild_sub:      ["Hold on, am I on {expected} or {got}?! Please don't mess up my leave!", "Wait — {start} minus {visit} is {expected}! My maths is panicking!"],
    missed_bust:   ["I busted, chalker! Call BUST — don't take points off when I already feel sick!", "No score, no score! Hit BUST, mate!"],
    false_bust:    ["I DIDN'T bust! Don't scare me like that — that's {expected}!", "Oi, that was completely safe! Don't call bust on me!"],
    angry:         ["Oh blimey, you're making me even more nervous up here — please count straight!", "Come on chalker, my palms are sweating waiting for the score!"],
    furious:       ["I can't throw like this! One more wrong number and I'm walking off!", "Please, someone get Bev on the chalks before I faint!"],
    recovered:     ["Phew, thank goodness — crisp and clean again!", "Lovely stuff, chalker — my pulse is finally dropping!"],
    booted:        ["Sorry mate, my nerves are shot — hand the chalk over before I throw into the brick wall!", "That's it, Bev's taking the board — I need a sit-down!"],
    opp_laugh:     ["Haha, the chalker's got Nigel shaking like a leaf!", "Steady on Nigel, blame your doubles, not the marker!"],
  },
  treble_hunter: {
    praise:        ["Proper pub marker — sharp eye, fast chalk!", "Now THAT'S how you run a chalkboard in East London!"],
    called_finish: ["Good call, chalker — {rem} left, time to shut the door!", "Loud and clear on {rem} — stand back!"],
    forgot_finish: ["Oi! The Guv'nor's on {rem} — you ALWAYS circle and call a finish in my pub! Wake up!", "Forgot to circle my checkout on {rem}?! Amateur hour on the slate!"],
    false_bogey:   ["{rem} is a bogey, son! Don't call a finish when there isn't one!", "Trying to stitch the Guv'nor up on bogey {rem}?! Check your chart!"],
    false_high:    ["{rem} isn't a finish, chalker — wait till I'm under 170!", "Not in checkout range on {rem} yet, pal!"],
    mild_sum:      ["Oi! Check the lipstick — that's {expected}, not {got}!", "Don't short-change the Guv'nor — {expected} in the board, not {got}!"],
    mild_sub:      ["Wrong column maths! {start} minus {visit} leaves {expected}, not {got}!", "Rub that out — I'm on {expected}, not {got}!"],
    missed_bust:   ["No score — that's a bust! Hit BUST before you ruin the slate!", "I busted, chalker — leave me on {start}!"],
    false_bust:    ["Bust?! Are you blind, mate?! That's a clean {expected}!", "Oi, don't you dare call bust on a clean visit!"],
    angry:         ["Who put this joker on the chalks?! I'm standing here with cold hands!", "Sort your head out, chalker — this is a pub match, not primary school!"],
    furious:       ["One more cock-up and you're barred from holding chalk in this boozer!", "I've seen better adding from Big Dave after six pints!"],
    recovered:     ["Fair play — sharpened right back up! Keep it there.", "Better! Now we've got a proper marker again."],
    booted:        ["Right — drop the chalk! You're off the board, get Bev over here!", "Binned! Nobody messes up the Guv'nor's column five times and keeps the chalk!"],
    opp_laugh:     ["Haha! Look at the Guv'nor steaming at the chalker!", "Careful chalker, he'll make you buy the next round!"],
  },
  pub_shark: {
    praise:        ["Finally, a chalker who can actually keep up with me!", "Crisp call — I like a marker who doesn't blink."],
    called_finish: ["Cheers, chalker — {rem} is mine. Watch the wire.", "Sharp call on {rem} — game's nearly over."],
    forgot_finish: ["Hello?! I'm on {rem} — call the finish! Don't try to throw me off my checkout!", "You forgot to call 'You require {rem}'! Trying to ice me at the oche?"],
    false_bogey:   ["{rem} is a dead bogey, darling — don't call a finish that doesn't exist!", "Really? Calling a finish on bogey {rem}? Brush up on your darts!"],
    false_high:    ["{rem} isn't a checkout yet, chalker — don't jump the gun!", "Not on a finish on {rem}, love — focus!"],
    mild_sum:      ["Excuse me? That's {expected}, not {got}. Don't short-change Razor Rita!", "Recount those arrows, chalker — {expected}, not {got}."],
    mild_sub:      ["Wrong maths — {start} minus {visit} is {expected}, not {got}. Fix my column!", "Don't touch my score unless you get it right — that's {expected}!"],
    missed_bust:   ["That's a bust — call BUST and put me back on {start}!", "No score, chalker! Hit BUST — don't butcher the slate!"],
    false_bust:    ["A bust?! Not a chance — that's {expected} on the board!", "Don't you dare wipe a clean {expected} off my column!"],
    angry:         ["Rub my score out one more time and I'm chalking this leg myself!", "Come on, chalker — I've got doubles to pin and you're holding up the pub!"],
    furious:       ["Are you on their payroll or what?! One more mistake and you're off that board!", "Honestly, I'm losing the will to throw here — sort it out!"],
    recovered:     ["Now THAT'S better — keep those numbers crisp.", "Alright, forgiven — sharp chalking."],
    booted:        ["Give me that chalk — you're fired! Bev, take over the slate!", "Off the board, darling — come back when you can count past twenty-six!"],
    opp_laugh:     ["Haha, never seen Razor Rita rattled by a chalker before!", "Careful mate, she's sharper with her tongue than her darts!"],
  },
};

export function getRivalChalkerBanter(rivalId, kind, ctx = {}) {
  const bank = RIVAL_CHALKER_VOICE[rivalId] || RIVAL_CHALKER_VOICE.big_dave;
  const list = bank[kind] || bank.angry;
  const raw = list[Math.floor(Math.random() * list.length)];
  return raw
    .replace(/\{rem\}/g, String(ctx.rem ?? ''))
    .replace(/\{expected\}/g, String(ctx.expected ?? ''))
    .replace(/\{got\}/g, String(ctx.got ?? ''))
    .replace(/\{start\}/g, String(ctx.start ?? ''))
    .replace(/\{visit\}/g, String(ctx.visit ?? ''));
}

/* ============================================================================
   ADAPTIVE STAIRCASE PLACEMENT CHECK & TIERED PUB CIRCUIT UNLOCKS (?v=52)
   ============================================================================ */
export const PLACEMENT_RUNG_ORDER = [
  'LEVEL_0', 'LEVEL_1', 'LEVEL_2', 'LEVEL_3', 'LEVEL_4', 'LEVEL_5', 'LEVEL_6', 'LEVEL_7', 'LEVEL_8',
];

export const MATCH_CIRCUIT_UNLOCKS = {
  games: {
    '301':   { unlockStage: 'LEVEL_4', unlockStars: 1, short: '301', label: 'Pass Level 4 (301 Countdown) Trial' },
    '301di': { unlockStage: 'LEVEL_5', unlockStars: 1, short: '301 Double In', label: 'Pass Level 5 (Below-60) Trial' },
    '501':   { unlockStage: 'LEVEL_6', unlockStars: 1, short: '501', label: 'Pass Level 6 (Golden 44) Trial' },
  },
  rivals: {
    big_dave:      { unlockStage: 'LEVEL_4', unlockStars: 1, name: 'Big Dave', label: 'Pass Level 4 Trial' },
    steady_eddie:  { unlockStage: 'LEVEL_5', unlockStars: 1, name: 'Steady Eddie', label: 'Pass Level 5 Trial' },
    nervy_nigel:   { unlockStage: 'LEVEL_6', unlockStars: 1, name: 'Nervy Nigel', label: 'Pass Level 6 Trial' },
    treble_hunter: { unlockStage: 'LEVEL_7', unlockStars: 1, name: "The Guv'nor", label: 'Pass Level 7 Trial' },
    pub_shark:     { unlockStage: 'LEVEL_8', unlockStars: 1, name: '"Razor" Rita', label: 'Pass Level 8 Trial' },
  },
};

export function getStageUnlockReward(stageId) {
  const map = {
    LEVEL_0: 'Level 1 · Doubles by Heart',
    LEVEL_1: "Level 2 · Trebles + Bob's 27 Challenge",
    LEVEL_2: 'Level 3 · Croupier 3-Dart Adding',
    LEVEL_3: 'Level 4 · 301 Countdown',
    LEVEL_4: 'Chalker Shift I (301 Marker) + Match Night 301 vs Big Dave',
    CHALKER_301: 'Level 5 · Below-60 Double Smiths + Match Night 301',
    LEVEL_5: 'Level 6 · Golden 44 + 301 Double In vs Steady Eddie',
    LEVEL_6: 'Level 7 · 101–170 Bridges + 501 vs Nervy Nigel + Catch 40',
    LEVEL_7: "Level 8 · Board Management + The Guv'nor + 121 Climb",
    LEVEL_8: 'Chalker Shift II (League 501) + Ally Pally Finals vs "Razor" Rita',
    CHALKER_501: 'League Head Marker Badge + Championship 501 Finals',
  };
  return map[stageId] || 'Next Pub Level';
}

export function createAdaptivePlacementState() {
  return {
    currentRung: 1, // Start at Level 1 (Doubles) — neutral entry check
    maxShots: 10,
    shotsTaken: 0,
    passed: {},
    failed: {},
    triedCount: {},
    history: [],
    weakStages: [],
    done: false,
    placedStage: null,
    passedStages: [],
  };
}

export function finalizeAdaptivePlacement(pl) {
  let placedIdx = null;
  for (let i = 0; i < PLACEMENT_RUNG_ORDER.length; i++) {
    if ((pl.failed[i] || 0) > 0 && !pl.passed[i]) {
      placedIdx = i;
      break;
    }
  }
  if (placedIdx === null) {
    if (pl.passed[8]) {
      placedIdx = 9; // All L0..L8 mastered -> Championship Match Night!
    } else {
      let highestPassed = -1;
      for (let i = 0; i < PLACEMENT_RUNG_ORDER.length; i++) {
        if (pl.passed[i]) highestPassed = i;
      }
      placedIdx = highestPassed < 0 ? 0 : Math.min(8, highestPassed + 1);
    }
  }
  const placedStage = placedIdx >= 9 ? 'LEVEL_9' : PLACEMENT_RUNG_ORDER[placedIdx];
  const passedStages = PLACEMENT_RUNG_ORDER.slice(0, Math.min(9, placedIdx));
  pl.done = true;
  pl.placedStage = placedStage;
  pl.passedStages = passedStages;
  return pl;
}

export function stepAdaptivePlacement(pl, { correct = false, ms = 2500, gateMs = 4000 } = {}) {
  if (!pl || pl.done) return pl;
  const r = Math.max(0, Math.min(8, pl.currentRung || 0));
  const stageId = PLACEMENT_RUNG_ORDER[r];
  const isClean = Boolean(correct) && ms <= gateMs * 1.75;
  const isFast = Boolean(correct) && ms <= gateMs * 1.10;

  pl.shotsTaken += 1;
  pl.triedCount[r] = (pl.triedCount[r] || 0) + 1;
  pl.history.push({ rung: r, stageId, correct: isClean, fast: isFast, ms: Math.round(ms) });

  if (isClean) {
    pl.passed[r] = true;
    // Clear prior single-miss fat-finger flag if confirmed clean on retry
    if (pl.failed[r]) pl.failed[r] = 0;

    // Look for any failed rung above r
    let lowestFailedAbove = -1;
    for (let i = r + 1; i <= 8; i++) {
      if ((pl.failed[i] || 0) > 0 && !pl.passed[i]) { lowestFailedAbove = i; break; }
    }

    if (pl.shotsTaken >= pl.maxShots) return finalizeAdaptivePlacement(pl);

    if (lowestFailedAbove >= 0) {
      // Check if there is still an untested rung between r and lowestFailedAbove
      if (r + 1 < lowestFailedAbove && !pl.passed[r + 1] && !(pl.failed[r + 1] > 0)) {
        pl.currentRung = r + 1;
      } else if (pl.failed[lowestFailedAbove] === 1 && (pl.triedCount[lowestFailedAbove] || 0) < 2) {
        // Give 1 fair confirmation retry on the failed rung (prevents fat-finger under-placement!)
        pl.currentRung = lowestFailedAbove;
      } else {
        return finalizeAdaptivePlacement(pl);
      }
    } else if (pl.passed[8]) {
      // Reached top rung (L8): quick verify L6 if skipped & under 6 shots, else done!
      if (pl.shotsTaken < 6 && !pl.triedCount[6] && !pl.passed[6]) {
        pl.currentRung = 6;
      } else {
        return finalizeAdaptivePlacement(pl);
      }
    } else if (isFast && r >= 1 && r + 2 <= 8 && !pl.passed[r + 2] && !(pl.failed[r + 2] > 0)) {
      pl.currentRung = r + 2;
    } else if (r + 1 <= 8) {
      pl.currentRung = r + 1;
    } else {
      return finalizeAdaptivePlacement(pl);
    }
  } else {
    pl.failed[r] = (pl.failed[r] || 0) + 1;
    if (!pl.weakStages.includes(stageId)) pl.weakStages.push(stageId);

    if (pl.shotsTaken >= pl.maxShots) return finalizeAdaptivePlacement(pl);

    if (r === 0) {
      // Pure beginner missed Level 0 -> exit immediately, zero frustration!
      return finalizeAdaptivePlacement(pl);
    } else if (r === 1 && !pl.triedCount[0]) {
      // Missed entry Level 1 -> drop gently to Level 0 check
      pl.currentRung = 0;
    } else if (r >= 2 && !pl.passed[r - 1] && !(pl.failed[r - 1] > 0)) {
      // We jumped over r - 1 -> backtrack to pinpoint exact gap
      pl.currentRung = r - 1;
    } else if (pl.failed[r] === 1 && (pl.triedCount[r] || 0) < 2) {
      // Single miss on a non-skipped rung -> 1 confirmation shot before locking ceiling
      pl.currentRung = r;
    } else {
      // Confirmed ceiling at rung r!
      return finalizeAdaptivePlacement(pl);
    }
  }
  return pl;
}

/* ============================================================================
   COACH TREV'S 3-BEAT OCHE RHYTHM CLINIC (20 -> 19 -> 18 -> BULLSEYE, ?v=54)
   ============================================================================ */
export const TREV_3BEAT_CLINIC_STEPS = [
  {
    idx: 0,
    code: 'T20',
    big: '20',
    label: 'Treble 20',
    short: '20 (T20)',
    clock: "12 o'clock",
    sector: 20,
    ring: 'T',
    acceptSectors: [20],
    neighbors: '5 & 1',
    clipId: 'trev_3beat_t20',
    ocheClipId: 'trev_oche_t20',
    trevLine: "First up, the big one — 12 o'clock, Treble 20! Tap that glowing 20 bed, lock Beat 1 Focus in the green, keep your Line clear of 5 and 1, and drop Beat 3 Height right into the treble!",
    ocheLine: "First up, the big one — 12 o'clock, Treble 20! Tap that glowing 20 bed, watch the line glide clear of 5 and 1, pull straight down past the PAUSE LINE to lock your aim, then lift inside GREEN!",
    leftSteps: [
      { badge: '①', text: 'Beat 1 Focus: tap GREEN to calm & widen the bars!', state: 'active' },
      { badge: '②', text: 'Beat 2 Line: centre between 5 & 1 wires!', state: 'next' },
      { badge: '③', text: 'Beat 3 Height: drop straight into Treble 20!', state: 'next' },
    ],
  },
  {
    idx: 1,
    code: 'T19',
    big: '19',
    label: 'Treble 19',
    short: '19 (T19)',
    clock: "7 o'clock",
    sector: 19,
    ring: 'T',
    acceptSectors: [19],
    neighbors: '7 & 3',
    clipId: 'trev_3beat_t19',
    ocheClipId: 'trev_oche_t19',
    trevLine: "Lovely stuff! Now drop downstairs to Treble 19 at 7 o'clock! Watch those neighbour markers swap to 7 and 3 on your Line bar — lock green Focus first, then let it fly!",
    ocheLine: "Lovely stuff! Now drop downstairs to Treble 19 at 7 o'clock! Notice the line swap to 7 and 3 — pull straight past PAUSE LINE when dead on 19, then lift smoothly in the GREEN window!",
    leftSteps: [
      { badge: '①', text: 'Beat 1 Focus: steady green grip first!', state: 'active' },
      { badge: '②', text: 'Beat 2 Line: stay cleanly between 7 & 3!', state: 'next' },
      { badge: '③', text: 'Beat 3 Height: nail downstairs Treble 19!', state: 'next' },
    ],
  },
  {
    idx: 2,
    code: 'T18',
    big: '18',
    label: 'Treble 18',
    short: '18 (T18)',
    clock: "1 o'clock",
    sector: 18,
    ring: 'T',
    acceptSectors: [18],
    neighbors: '1 & 4',
    clipId: 'trev_3beat_t18',
    ocheClipId: 'trev_oche_t18',
    trevLine: "Nice rhythm, sunshine! Target three is Treble 18 at 1 o'clock — your go-to cover treble! Keep your Line between 1 and 4, then release Beat 3 Height cleanly in!",
    ocheLine: "Nice rhythm, sunshine! Target three is Treble 18 at 1 o'clock — your go-to cover treble! Wait for the line to clear 1 and 4, pull cleanly to PAUSE LINE, and lift in GREEN!",
    leftSteps: [
      { badge: '①', text: 'Beat 1 Focus: calm green lock = wide corridor!', state: 'active' },
      { badge: '②', text: 'Beat 2 Line: dodge 1 & 4 either side of 18!', state: 'next' },
      { badge: '③', text: 'Beat 3 Height: drop right into cover Treble 18!', state: 'next' },
    ],
  },
  {
    idx: 3,
    code: 'BULL',
    big: 'BULL',
    label: 'Bullseye (50)',
    short: 'Bullseye',
    clock: 'dead centre',
    sector: 25,
    ring: 'BULL',
    acceptSectors: [25],
    neighbors: '25 Outer Bull',
    clipId: 'trev_3beat_bull',
    ocheClipId: 'trev_oche_bull',
    trevLine: "Last one — dead centre, the Red Bullseye! Smallest target on the board, mate: nail Beat 1 Focus in the green so both bars crawl nice and slow, then stick it right in the middle!",
    ocheLine: "Last one — dead centre, the Red Bullseye! Smallest target on the board, mate: steady calm pull past PAUSE LINE dead centre, then lift cleanly on the GREEN tick!",
    leftSteps: [
      { badge: '①', text: 'Beat 1 Focus: GREEN is vital on the tiny Bull!', state: 'active' },
      { badge: '②', text: 'Beat 2 Line: centre the needle dead straight!', state: 'next' },
      { badge: '③', text: 'Beat 3 Height: stick it straight in the Red 50!', state: 'next' },
    ],
  },
];

export function grade3BeatClinicThrow(step, drop, focusZone = 'amber', isOche = false) {
  const landedCode = (drop && drop.bed && drop.bed.code) ? drop.bed.code : 'MISS';
  const landedSec = (drop && drop.bed) ? drop.bed.sector : 0;
  const landedRing = (drop && drop.bed) ? drop.bed.ring : 'MISS';
  const isExact = landedCode === step.code;
  const isBullOuter = step.code === 'BULL' && (landedCode === '25' || landedCode === 'OBULL');
  const isSameSector = step.code !== 'BULL' && landedSec === step.sector;

  if (isExact) {
    return {
      grade: 'exact',
      landedCode,
      callout: `🎯 PINNED ${landedCode}!`,
      feedback: isOche
        ? `BOOM! Right into ${landedCode} — textbook Oche Pullback, Pause & GREEN release!`
        : `BOOM! Right into ${landedCode} — textbook Focus → Line → Height rhythm!`,
    };
  }
  if (isBullOuter) {
    return {
      grade: 'close',
      landedCode: '25',
      callout: '✓ OUTER BULL (25)!',
      feedback: isOche
        ? `Right on the green 25 ring! Just a hair steadier on the Pause & GREEN release and you're dead in the Red 50!`
        : `Right on the green 25 ring! Just a hair tighter on Line & Height and you're dead in the Red 50!`,
    };
  }
  if (isSameSector) {
    return {
      grade: 'line',
      landedCode,
      callout: `✓ STRAIGHT LINE (${landedCode})`,
      feedback: isOche
        ? `Dead straight in the ${step.sector} wedge (${landedCode})! Your plane lock was spot-on — lifting right on the GREEN tick drops it straight into ${step.code}!`
        : `Dead straight in the ${step.sector} wedge (${landedCode})! Beat 2 Line was spot-on — Beat 3 Height dials it right into ${step.code}!`,
    };
  }
  const beatTip = isOche
    ? (focusZone === 'red'
        ? 'Over-holding past the Pause Line brought hand tremor — lift cleanly in the GREEN window!'
        : `Drifted slightly into ${landedCode} (${landedRing === 'MISS' ? 'off the board' : 'neighbour wedge'}) — pull straight past PAUSE LINE as the line crosses ${step.big} to stay off ${step.neighbors}!`)
    : (focusZone === 'red'
        ? 'Snatching Beat 1 Focus in the red sped the bars up — aim for green on Beat 1 first!'
        : `Drifted slightly into ${landedCode} (${landedRing === 'MISS' ? 'off the board' : 'neighbour wedge'}) — Beat 2 Line keeps you inside ${step.neighbors}!`);
  return {
    grade: 'drift',
    landedCode,
    callout: `LANDED ${landedCode}`,
    feedback: beatTip,
  };
}






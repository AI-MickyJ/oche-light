/* ============================================================================
   OCHE LIGHT — Tactile Finger/Mouse Chalkboard Writing Pad (src/ui/chalkpad.mjs)
   Zero-dependency Welsh slate handwriting canvas + hybrid multi-feature digit
   recognizer (16x16 Gaussian raster + 4x4x4 orientation histogram + topology)
   designed for natural 1-stroke & 2-stroke darts numbers (0–9, 0–501).
   ============================================================================ */

const GRID = 16;
const HOG_CELLS = 4;
const HOG_BINS = 4;

// Canonical multi-variant handwritten digit stroke templates in normalized [0..1] x [0..1] space.
// Each variant is an array of strokes; each stroke is an array of [x, y] waypoints.
const RAW_DIGIT_TEMPLATES = {
  0: [
    // CCW oval starting top
    [[[0.50, 0.05], [0.24, 0.14], [0.12, 0.38], [0.12, 0.64], [0.24, 0.88], [0.50, 0.95], [0.76, 0.88], [0.88, 0.64], [0.88, 0.38], [0.76, 0.14], [0.50, 0.05]]],
    // Narrower upright oval
    [[[0.50, 0.06], [0.30, 0.18], [0.22, 0.50], [0.30, 0.84], [0.50, 0.94], [0.70, 0.84], [0.78, 0.50], [0.70, 0.18], [0.50, 0.06]]],
    // Slim tall oval zero (common quick hand-drawn 0)
    [[[0.50, 0.05], [0.35, 0.18], [0.30, 0.50], [0.35, 0.84], [0.50, 0.95], [0.65, 0.84], [0.70, 0.50], [0.65, 0.18], [0.50, 0.05]]],
    // Slightly tilted italic zero
    [[[0.56, 0.06], [0.28, 0.22], [0.16, 0.56], [0.26, 0.88], [0.52, 0.94], [0.78, 0.78], [0.86, 0.44], [0.76, 0.14], [0.56, 0.06]]],
  ],
  1: [
    // Simple straight vertical bar
    [[[0.50, 0.06], [0.50, 0.94]]],
    // Slight forward slant bar
    [[[0.56, 0.06], [0.46, 0.94]]],
    // Hook/serif top 1
    [[[0.34, 0.24], [0.52, 0.06], [0.52, 0.94]]],
    // Serif top + base 1
    [[[0.34, 0.24], [0.52, 0.06], [0.52, 0.94]], [[0.30, 0.94], [0.74, 0.94]]],
  ],
  2: [
    // Classic smooth 2
    [[[0.18, 0.28], [0.32, 0.10], [0.56, 0.06], [0.78, 0.16], [0.82, 0.34], [0.64, 0.56], [0.36, 0.76], [0.14, 0.92], [0.88, 0.92]]],
    // Sharp angular Z-like 2
    [[[0.20, 0.20], [0.50, 0.08], [0.80, 0.22], [0.72, 0.44], [0.44, 0.68], [0.16, 0.92], [0.86, 0.92]]],
    // Looped bottom 2
    [[[0.22, 0.24], [0.48, 0.06], [0.78, 0.18], [0.74, 0.42], [0.42, 0.74], [0.18, 0.90], [0.32, 0.82], [0.60, 0.92], [0.86, 0.90]]],
  ],
  3: [
    // Classic rounded double-bump 3
    [[[0.20, 0.16], [0.48, 0.06], [0.78, 0.16], [0.80, 0.34], [0.56, 0.47], [0.38, 0.48], [0.62, 0.50], [0.84, 0.64], [0.80, 0.84], [0.52, 0.94], [0.20, 0.86]]],
    // Flat-top 3
    [[[0.20, 0.10], [0.80, 0.10], [0.46, 0.44], [0.76, 0.54], [0.84, 0.74], [0.64, 0.92], [0.22, 0.88]]],
    // Open curved 3
    [[[0.24, 0.18], [0.56, 0.08], [0.76, 0.26], [0.52, 0.46], [0.78, 0.62], [0.74, 0.86], [0.44, 0.94], [0.20, 0.82]]],
  ],
  4: [
    // Classic 2-stroke open 4 (L-shape + vertical stem)
    [[[0.24, 0.08], [0.18, 0.56], [0.88, 0.56]], [[0.68, 0.08], [0.66, 0.94]]],
    // Classic 2-stroke closed/angled 4 (diagonal + bar, then stem)
    [[[0.64, 0.08], [0.14, 0.60], [0.88, 0.60]], [[0.66, 0.10], [0.66, 0.94]]],
    // 1-stroke closed triangle 4
    [[[0.68, 0.94], [0.68, 0.08], [0.14, 0.60], [0.88, 0.60]]],
    // 1-stroke angled open 4 (down, right, up, down)
    [[[0.22, 0.10], [0.16, 0.56], [0.84, 0.56], [0.66, 0.10], [0.66, 0.94]]],
  ],
  5: [
    // 1-stroke 5 starting top-right (left, down, belly)
    [[[0.82, 0.08], [0.24, 0.08], [0.20, 0.46], [0.54, 0.42], [0.80, 0.54], [0.82, 0.76], [0.60, 0.93], [0.24, 0.90], [0.16, 0.80]]],
    // 2-stroke 5 (down+belly, then top hat!)
    [[[0.26, 0.10], [0.22, 0.46], [0.56, 0.44], [0.82, 0.58], [0.78, 0.82], [0.52, 0.94], [0.20, 0.86]], [[0.24, 0.10], [0.84, 0.10]]],
    // Curvy 1-stroke 5
    [[[0.78, 0.10], [0.28, 0.12], [0.22, 0.44], [0.62, 0.46], [0.82, 0.66], [0.66, 0.90], [0.30, 0.92], [0.16, 0.78]]],
  ],
  6: [
    // Classic spiral 6
    [[[0.72, 0.08], [0.42, 0.16], [0.20, 0.42], [0.16, 0.72], [0.32, 0.92], [0.64, 0.92], [0.82, 0.74], [0.76, 0.52], [0.48, 0.46], [0.20, 0.58]]],
    // Straighter-backed 6
    [[[0.58, 0.06], [0.32, 0.34], [0.18, 0.68], [0.34, 0.92], [0.68, 0.90], [0.82, 0.70], [0.68, 0.50], [0.36, 0.50], [0.20, 0.66]]],
    // Wide belly 6
    [[[0.64, 0.08], [0.30, 0.26], [0.16, 0.58], [0.26, 0.88], [0.58, 0.94], [0.84, 0.78], [0.80, 0.54], [0.50, 0.44], [0.20, 0.56]]],
  ],
  7: [
    // Standard 1-stroke 7
    [[[0.14, 0.10], [0.86, 0.10], [0.64, 0.42], [0.44, 0.72], [0.32, 0.94]]],
    // Steeper 7
    [[[0.16, 0.10], [0.82, 0.10], [0.68, 0.50], [0.52, 0.94]]],
    // European crossed 2-stroke 7
    [[[0.14, 0.10], [0.86, 0.10], [0.56, 0.54], [0.34, 0.94]], [[0.32, 0.52], [0.76, 0.52]]],
    // Top-tick 7
    [[[0.16, 0.24], [0.18, 0.10], [0.86, 0.10], [0.56, 0.56], [0.36, 0.94]]],
  ],
  8: [
    // S-loop 8
    [[[0.50, 0.06], [0.24, 0.14], [0.20, 0.32], [0.46, 0.46], [0.78, 0.62], [0.82, 0.82], [0.54, 0.94], [0.22, 0.84], [0.20, 0.64], [0.50, 0.48], [0.78, 0.34], [0.76, 0.14], [0.50, 0.06]]],
    // Two-stroke snowman 8
    [
      [[0.50, 0.06], [0.26, 0.16], [0.24, 0.36], [0.50, 0.47], [0.76, 0.36], [0.74, 0.16], [0.50, 0.06]],
      [[0.50, 0.47], [0.22, 0.60], [0.20, 0.82], [0.50, 0.94], [0.80, 0.82], [0.78, 0.60], [0.50, 0.47]],
    ],
    // Narrower upright 8
    [[[0.50, 0.08], [0.74, 0.20], [0.68, 0.40], [0.32, 0.58], [0.24, 0.80], [0.50, 0.94], [0.78, 0.82], [0.72, 0.58], [0.34, 0.40], [0.28, 0.20], [0.50, 0.08]]],
  ],
  9: [
    // Straight-stem 9 (loop then straight down)
    [[[0.76, 0.28], [0.66, 0.10], [0.38, 0.08], [0.18, 0.24], [0.22, 0.46], [0.50, 0.52], [0.76, 0.36], [0.76, 0.66], [0.72, 0.94]]],
    // Curved-tail 9
    [[[0.78, 0.26], [0.62, 0.08], [0.32, 0.10], [0.18, 0.30], [0.30, 0.50], [0.64, 0.48], [0.80, 0.28], [0.74, 0.66], [0.54, 0.88], [0.28, 0.94]]],
    // 2-stroke 9 (top circle + right stem)
    [
      [[0.50, 0.08], [0.22, 0.18], [0.20, 0.40], [0.50, 0.50], [0.76, 0.38], [0.74, 0.16], [0.50, 0.08]],
      [[0.76, 0.20], [0.70, 0.94]],
    ],
  ],
};

function strokeLength(pts) {
  let len = 0;
  for (let i = 1; i < pts.length; i++) {
    len += Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y);
  }
  return len;
}

function resampleStroke(pts, n = 28) {
  if (!pts || pts.length === 0) return [];
  if (pts.length === 1) return Array.from({ length: n }, () => ({ x: pts[0].x, y: pts[0].y }));
  const total = strokeLength(pts);
  if (total < 1e-4) return Array.from({ length: n }, () => ({ x: pts[0].x, y: pts[0].y }));
  const step = total / (n - 1);
  const out = [{ x: pts[0].x, y: pts[0].y }];
  let acc = 0;
  let prev = pts[0];
  for (let i = 1; i < pts.length; i++) {
    const cur = pts[i];
    let seg = Math.hypot(cur.x - prev.x, cur.y - prev.y);
    while (acc + seg >= step && out.length < n) {
      const t = (step - acc) / (seg || 1);
      const nx = prev.x + (cur.x - prev.x) * t;
      const ny = prev.y + (cur.y - prev.y) * t;
      out.push({ x: nx, y: ny });
      prev = { x: nx, y: ny };
      seg = Math.hypot(cur.x - prev.x, cur.y - prev.y);
      acc = 0;
    }
    acc += seg;
    prev = cur;
  }
  while (out.length < n) out.push({ x: pts[pts.length - 1].x, y: pts[pts.length - 1].y });
  return out;
}

function computeBBox(strokes) {
  let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
  for (const s of strokes) {
    for (const p of s) {
      if (p.x < minX) minX = p.x;
      if (p.x > maxX) maxX = p.x;
      if (p.y < minY) minY = p.y;
      if (p.y > maxY) maxY = p.y;
    }
  }
  const w = Math.max(0, maxX - minX);
  const h = Math.max(0, maxY - minY);
  return { minX, maxX, minY, maxY, w, h, cx: (minX + maxX) * 0.5, cy: (minY + maxY) * 0.5 };
}

function extractDigitFeatures(rawStrokes) {
  const strokes = rawStrokes.filter(s => Array.isArray(s) && s.length >= 2);
  if (!strokes.length) return null;

  const box = computeBBox(strokes);
  const aspect = box.w / Math.max(box.h, 1e-3);

  // Distinguish a genuine thin vertical '1' (1 stroke, narrow aspect < 0.34, path/height < 1.48)
  // from narrow hand-drawn 0, 2, 3, 5, 6, 7, 8, 9 (which bend/loop so path/height >= 1.48)!
  const rawDiag = Math.max(Math.hypot(box.w, box.h), 1e-3);
  const singlePathRatio = strokes.length === 1 ? strokeLength(strokes[0]) / Math.max(box.h, 1e-3) : 0;
  const rawClosedRatio = strokes.length === 1
    ? Math.hypot(strokes[0][0].x - strokes[0][strokes[0].length - 1].x, strokes[0][0].y - strokes[0][strokes[0].length - 1].y) / rawDiag
    : 1.0;
  const isClosedLoop = strokes.length === 1 && singlePathRatio >= 1.72 && rawClosedRatio < 0.38;
  const isThinVerticalOne = strokes.length === 1 && aspect < 0.34 && singlePathRatio < 1.48;

  // Soft aspect normalization: keep genuine thin '1' clearly narrow, while expanding narrow non-1 digits
  // to their bounding width so narrow hand-drawn 0, 2, 3, 5, 6, 8, 9 never collapse into a vertical strip!
  const pad = 0.10;
  const span = 1 - pad * 2;
  const effW = isThinVerticalOne
    ? Math.max(box.h, 1e-3)
    : Math.max(box.w, box.h * 0.22, 1e-3);
  const effH = Math.max(box.h, box.w * 0.56, 1e-3);
  const scaleX = span / effW;
  const scaleY = span / effH;
  const offX = 0.5 - box.cx * scaleX;
  const offY = 0.5 - box.cy * scaleY;

  const normStrokes = strokes.map(s => resampleStroke(
    s.map(p => ({ x: p.x * scaleX + offX, y: p.y * scaleY + offY })),
    32
  ));

  // 1. 16x16 Gaussian-splatted raster bitmap, ZERO-MEAN L2-normalized (Pearson correlation!)
  // Zero-mean correlation penalizes BOTH missing ink AND extra ink equally (eliminating dense-'8' bias!).
  const rawRaster = new Float32Array(GRID * GRID);
  const sigma2 = 1.15 * 1.15;
  for (const s of normStrokes) {
    for (let i = 0; i < s.length; i++) {
      const gx = s[i].x * (GRID - 1);
      const gy = s[i].y * (GRID - 1);
      const ix0 = Math.max(0, Math.floor(gx - 2));
      const ix1 = Math.min(GRID - 1, Math.ceil(gx + 2));
      const iy0 = Math.max(0, Math.floor(gy - 2));
      const iy1 = Math.min(GRID - 1, Math.ceil(gy + 2));
      for (let yy = iy0; yy <= iy1; yy++) {
        for (let xx = ix0; xx <= ix1; xx++) {
          const d2 = (xx - gx) * (xx - gx) + (yy - gy) * (yy - gy);
          const v = Math.exp(-d2 / (2 * sigma2));
          const idx = yy * GRID + xx;
          if (v > rawRaster[idx]) rawRaster[idx] = v;
        }
      }
    }
  }
  let rMean = 0;
  for (let i = 0; i < rawRaster.length; i++) rMean += rawRaster[i];
  rMean /= rawRaster.length;
  const raster = new Float32Array(GRID * GRID);
  let rNorm = 0;
  for (let i = 0; i < rawRaster.length; i++) {
    const v = rawRaster[i] - rMean;
    raster[i] = v;
    rNorm += v * v;
  }
  rNorm = Math.sqrt(rNorm) || 1;
  for (let i = 0; i < raster.length; i++) raster[i] /= rNorm;

  // Regional empty-space vs ink-density probes on rawRaster (0..1)
  const avgRegion = (x0, x1, y0, y1) => {
    let sum = 0, cnt = 0;
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        sum += rawRaster[y * GRID + x];
        cnt++;
      }
    }
    return cnt ? sum / cnt : 0;
  };
  const regCenter = avgRegion(6, 9, 6, 9);
  const regLeftMid = avgRegion(1, 4, 4, 11);
  const regRightTop = avgRegion(10, 14, 2, 6);
  const regLeftBot = avgRegion(1, 5, 9, 13);
  const regTopMid = avgRegion(5, 10, 1, 3);
  const regBotMid = avgRegion(5, 10, 12, 14);

  // 2. 4x4 x 4-bin directional orientation histogram (64 dims)
  const hog = new Float32Array(HOG_CELLS * HOG_CELLS * HOG_BINS);
  let horizTopMass = 0, horizBotMass = 0, horizMidMass = 0, vertMass = 0, totalSeg = 0;
  let upperMass = 0, lowerMass = 0, centerMass = 0;

  for (const s of normStrokes) {
    for (let i = 1; i < s.length; i++) {
      const dx = s[i].x - s[i - 1].x;
      const dy = s[i].y - s[i - 1].y;
      const mag = Math.hypot(dx, dy);
      if (mag < 1e-4) continue;
      const mx = (s[i].x + s[i - 1].x) * 0.5;
      const my = (s[i].y + s[i - 1].y) * 0.5;
      // Unsigned angle in [0, PI)
      let ang = Math.atan2(dy, dx);
      if (ang < 0) ang += Math.PI;
      if (ang >= Math.PI) ang -= Math.PI;
      const binF = (ang / Math.PI) * HOG_BINS;
      const b0 = Math.floor(binF) % HOG_BINS;
      const b1 = (b0 + 1) % HOG_BINS;
      const bf = binF - Math.floor(binF);

      const cx = Math.max(0, Math.min(HOG_CELLS - 1, Math.floor(mx * HOG_CELLS)));
      const cy = Math.max(0, Math.min(HOG_CELLS - 1, Math.floor(my * HOG_CELLS)));
      const base = (cy * HOG_CELLS + cx) * HOG_BINS;
      hog[base + b0] += mag * (1 - bf);
      hog[base + b1] += mag * bf;

      totalSeg += mag;
      const absCos = Math.abs(dx) / mag;
      const absSin = Math.abs(dy) / mag;
      if (absCos > 0.78) {
        if (my < 0.28) horizTopMass += mag;
        else if (my > 0.72) horizBotMass += mag;
        else horizMidMass += mag;
      }
      if (absSin > 0.78) vertMass += mag;
      if (my < 0.48) upperMass += mag;
      else lowerMass += mag;
      if (mx > 0.34 && mx < 0.66 && my > 0.34 && my < 0.66) centerMass += mag;
    }
  }
  let hNorm = 0;
  for (let i = 0; i < hog.length; i++) hNorm += hog[i] * hog[i];
  hNorm = Math.sqrt(hNorm) || 1;
  for (let i = 0; i < hog.length; i++) hog[i] /= hNorm;

  // 3. Topology / geometry summary
  const normTotal = totalSeg || 1;
  const firstStroke = normStrokes[0];
  const lastStroke = normStrokes[normStrokes.length - 1];
  const startPt = firstStroke[0];
  const endPt = lastStroke[lastStroke.length - 1];
  const closedDist = normStrokes.length === 1
    ? Math.hypot(startPt.x - endPt.x, startPt.y - endPt.y)
    : 1.0;

  return {
    raster,
    hog,
    aspect,
    strokeCount: normStrokes.length,
    isClosedLoop,
    isThinVerticalOne,
    closedSingle: normStrokes.length === 1 && closedDist < 0.28 && (aspect >= 0.36 || isClosedLoop),
    emptyCenter: regCenter < 0.18 && (centerMass / normTotal) < 0.07,
    regCenter,
    regLeftMid,
    regRightTop,
    regLeftBot,
    regTopMid,
    regBotMid,
    horizTopRatio: horizTopMass / normTotal,
    horizBotRatio: horizBotMass / normTotal,
    horizMidRatio: horizMidMass / normTotal,
    vertRatio: vertMass / normTotal,
    upperRatio: upperMass / normTotal,
    lowerRatio: lowerMass / normTotal,
    startY: startPt.y,
    endY: endPt.y,
  };
}

function dotFloat(a, b) {
  let s = 0;
  for (let i = 0; i < a.length; i++) s += a[i] * b[i];
  return s;
}

// Precompute canonical template feature vectors once at module load
const COMPILED_TEMPLATES = [];
for (const [digitStr, variants] of Object.entries(RAW_DIGIT_TEMPLATES)) {
  const digit = Number(digitStr);
  for (const variant of variants) {
    const strokes = variant.map(s => s.map(([x, y]) => ({ x, y })));
    const feat = extractDigitFeatures(strokes);
    if (feat) COMPILED_TEMPLATES.push({ digit, feat });
  }
}

export function recognizeDigitCluster(strokes) {
  const feat = extractDigitFeatures(strokes);
  if (!feat) return null;

  const bestByDigit = new Array(10).fill(-Infinity);
  for (const tpl of COMPILED_TEMPLATES) {
    const rSim = dotFloat(feat.raster, tpl.feat.raster);
    const hSim = dotFloat(feat.hog, tpl.feat.hog);
    let score = rSim * 0.62 + hSim * 0.38;
    if (score > bestByDigit[tpl.digit]) bestByDigit[tpl.digit] = score;
  }

  // Crisp topological & empty-zone priors
  if (feat.isThinVerticalOne && feat.vertRatio > 0.65) {
    bestByDigit[1] += 0.36;
    bestByDigit[0] -= 0.16;
    bestByDigit[7] -= 0.14;
  } else if (feat.aspect > 0.56) {
    bestByDigit[1] -= 0.16;
  }

  // Empty center = strong 0 (1-stroke only, including tall narrow oval 0s!), penalizes 8 & 1
  if (feat.strokeCount === 1 && (feat.emptyCenter || feat.isClosedLoop) && feat.regCenter < 0.20 && feat.regTopMid > 0.20 && feat.regBotMid > 0.20) {
    bestByDigit[0] += feat.isClosedLoop ? 0.22 : 0.16;
    bestByDigit[8] -= 0.14;
    if (feat.isClosedLoop) bestByDigit[1] -= 0.14;
  } else if (feat.regCenter > 0.28) {
    bestByDigit[0] -= 0.18;
  }
  // Open left middle -> boosts 3, penalizes 8 & 0
  if (feat.regLeftMid < 0.14 && feat.regCenter > 0.22) {
    bestByDigit[3] += 0.12;
    bestByDigit[8] -= 0.12;
  }
  // Open upper-right + closed lower-left -> 6 / 5 vs 8 / 9
  if (feat.regRightTop < 0.14 && feat.regLeftBot > 0.22) {
    bestByDigit[6] += 0.08;
    bestByDigit[8] -= 0.08;
    bestByDigit[9] -= 0.10;
  }
  // Closed upper-right + open lower-left -> 9 vs 6 / 8
  if (feat.regLeftBot < 0.12 && feat.regRightTop > 0.22) {
    bestByDigit[9] += 0.10;
    bestByDigit[6] -= 0.12;
    bestByDigit[8] -= 0.08;
  }
  if (feat.horizTopRatio > 0.16 && feat.horizBotRatio < 0.06 && feat.lowerRatio < 0.48) {
    bestByDigit[7] += 0.08;
  }
  if (feat.horizBotRatio > 0.14 && feat.horizTopRatio < 0.12) {
    bestByDigit[2] += 0.07;
  }
  if (feat.strokeCount >= 2 && feat.horizMidRatio > 0.12) {
    bestByDigit[4] += 0.07;
    bestByDigit[7] += 0.04;
  }
  if (feat.strokeCount >= 2 && feat.horizTopRatio > 0.12 && feat.lowerRatio > 0.40) {
    bestByDigit[5] += 0.08;
  }

  const ranked = bestByDigit
    .map((score, digit) => ({ digit, score }))
    .sort((a, b) => b.score - a.score);

  const top = ranked[0];
  const second = ranked[1];
  const margin = Math.max(0, top.score - second.score);
  const confidence = Math.max(0.1, Math.min(0.99, top.score * 0.8 + margin * 1.4));

  return {
    digit: top.digit,
    confidence: Number(confidence.toFixed(2)),
    alternatives: [ranked[1].digit, ranked[2].digit],
    score: Number(top.score.toFixed(3)),
  };
}

// Group raw canvas strokes into left-to-right digit clusters (merges 2-stroke 4, 5, 7, 8, 9 cleanly while separating adjacent digits like 11, 141, 256)
export function clusterDigitStrokes(rawStrokes, { maxDigits = 3 } = {}) {
  const valid = [];
  for (const s of rawStrokes || []) {
    if (!Array.isArray(s) || s.length < 2) continue;
    const b = computeBBox([s]);
    if (b.w < 7 && b.h < 9 && strokeLength(s) < 16) continue;
    valid.push({ pts: s, box: b });
  }
  if (!valid.length) return [];

  const clusters = [];
  for (const item of valid) {
    const sb = item.box;
    const isHorizBar = sb.w > Math.max(sb.h, 1) * 1.25;
    let bestIdx = -1;
    let bestOverlap = 0;

    for (let i = 0; i < clusters.length; i++) {
      const cb = clusters[i].box;
      const overlapX = Math.min(sb.maxX, cb.maxX) - Math.max(sb.minX, cb.minX);
      const minW = Math.max(1, Math.min(sb.w, cb.w));
      const horizRatio = overlapX / minW;
      const centerInside = (sb.cx >= cb.minX - 2 && sb.cx <= cb.maxX + 2) || (cb.cx >= sb.minX - 2 && cb.cx <= sb.maxX + 2);
      const bothThinVert = (sb.w < sb.h * 0.28) && (cb.w < cb.h * 0.28);

      // Case 1: Genuine horizontal overlap or stroke center cleanly inside an existing cluster (2-stroke 4, crossed 7, snowman 8, 2-stroke 9, top-bar 5)
      if ((overlapX > 0 && horizRatio >= 0.22) || (centerInside && !bothThinVert)) {
        const weight = centerInside ? Math.max(0.85, horizRatio) : horizRatio;
        if (weight > bestOverlap) {
          bestOverlap = weight;
          bestIdx = i;
        }
        continue;
      }

      // Case 2: Horizontal top hat of '5' or crossbar of '7' drawn slightly right/left of stem
      const cIsTall = cb.h > Math.max(cb.w, 1) * 0.9;
      if (isHorizBar && cIsTall) {
        const gapX = Math.max(0, sb.minX - cb.maxX, cb.minX - sb.maxX);
        const nearTopOrMid = sb.cy >= cb.minY - cb.h * 0.22 && sb.cy <= cb.maxY - cb.h * 0.25;
        if (gapX <= Math.max(10, cb.h * 0.22) && nearTopOrMid) {
          bestIdx = i;
          bestOverlap = 0.5;
          break;
        }
      }

      // Case 3: Stem of '4' drawn just to the right of an open 'L' whose bottom bar touches near it
      const cIsHoriz = cb.w > Math.max(cb.h, 1) * 1.1;
      if (cIsHoriz && sb.h > sb.w * 1.2) {
        const gapX = Math.max(0, sb.minX - cb.maxX, cb.minX - sb.maxX);
        if (gapX <= Math.max(8, sb.h * 0.16)) {
          bestIdx = i;
          bestOverlap = 0.5;
          break;
        }
      }
    }

    if (bestIdx >= 0) {
      clusters[bestIdx].strokes.push(item.pts);
      clusters[bestIdx].box = computeBBox(clusters[bestIdx].strokes);
    } else {
      clusters.push({ strokes: [item.pts], box: sb });
    }
  }

  clusters.sort((a, b) => a.box.cx - b.box.cx);
  // If stray tap dots pushed cluster count over maxDigits, drop tiny outlier specks before slicing
  if (clusters.length > maxDigits) {
    const heights = clusters.map(c => c.box.h).sort((a, b) => a - b);
    const medH = heights[Math.floor(heights.length / 2)] || 24;
    const filtered = clusters.filter(c => c.box.h >= medH * 0.30 || c.box.w >= medH * 0.40);
    if (filtered.length >= 1) return filtered.slice(0, maxDigits);
  }
  return clusters.slice(0, maxDigits);
}

// Detect a pub-chalker enclosing finish circle drawn AROUND previously written digits (e.g. writing 141 then circling it!).
// Strictly guards against false positives on the digit '0' (which sits beside prior digits rather than wrapping them) and 2-stroke '8'/'9'.
export function detectEnclosingFinishCircle(rawStrokes) {
  if (!Array.isArray(rawStrokes) || rawStrokes.length < 2) return false;
  const last = rawStrokes[rawStrokes.length - 1];
  if (!Array.isArray(last) || last.length < 8) return false;
  const prior = rawStrokes.slice(0, -1).filter(s => Array.isArray(s) && s.length >= 2);
  if (!prior.length) return false;

  const priorBox = computeBBox(prior);
  const loopBox = computeBBox([last]);
  if (priorBox.h < 14 && priorBox.w < 14) return false;
  if (loopBox.w < Math.max(36, priorBox.w * 0.90) || loopBox.h < Math.max(32, priorBox.h * 0.85)) return false;

  const padX = Math.max(12, priorBox.w * 0.16);
  const padY = Math.max(12, priorBox.h * 0.18);
  const wrapsPrior = (
    loopBox.minX <= priorBox.minX + padX &&
    loopBox.maxX >= priorBox.maxX - padX &&
    loopBox.minY <= priorBox.minY + padY &&
    loopBox.maxY >= priorBox.maxY - padY &&
    loopBox.minX < priorBox.cx - priorBox.w * 0.12 &&
    loopBox.maxX > priorBox.cx + priorBox.w * 0.12
  );
  if (!wrapsPrior) return false;

  const len = strokeLength(last);
  const diag = Math.hypot(loopBox.w, loopBox.h);
  if (diag < 38 || len < diag * 1.85) return false;
  const endDist = Math.hypot(last[0].x - last[last.length - 1].x, last[0].y - last[last.length - 1].y);
  if (endDist > diag * 0.56) return false;

  // Verify the loop stays mostly around the perimeter (hollow interior around the enclosed digits)
  let outerPts = 0;
  const rx = Math.max(1, loopBox.w * 0.24);
  const ry = Math.max(1, loopBox.h * 0.24);
  for (const p of last) {
    if (Math.abs(p.x - loopBox.cx) > rx || Math.abs(p.y - loopBox.cy) > ry) outerPts++;
  }
  return (outerPts / last.length) >= 0.78;
}

export function recognizeChalkNumber(rawStrokes, { maxDigits = 3, detectCircle = false } = {}) {
  let strokesToRead = rawStrokes || [];
  let finishCircled = false;
  let circleStrokeIndex = -1;
  if (detectCircle && detectEnclosingFinishCircle(strokesToRead)) {
    finishCircled = true;
    circleStrokeIndex = strokesToRead.length - 1;
    strokesToRead = strokesToRead.slice(0, -1);
  }
  const clusters = clusterDigitStrokes(strokesToRead, { maxDigits });
  const digits = [];
  for (const cl of clusters) {
    const res = recognizeDigitCluster(cl.strokes);
    if (res) {
      digits.push({
        ...res,
        box: cl.box,
        strokeCount: cl.strokes.length,
      });
    }
  }
  return {
    text: digits.map(d => String(d.digit)).join(''),
    digits,
    clusters,
    finishCircled,
    circleStrokeIndex,
  };
}

/* ============================================================================
   INTERACTIVE DOM WELSH SLATE CANVAS CONTROLLER
   ============================================================================ */
export function createChalkPadController({
  canvas,
  chipsEl = null,
  hintEl = null,
  onChange = null,
  onStrokeStart = null,
  onFinishCircle = null,
  canDetectCircle = null,
} = {}) {
  if (!canvas) return null;
  const ctx = canvas.getContext('2d');
  let strokes = [];       // array of stroke point arrays [{ x, y, w }]
  let activeStroke = null;
  let drawing = false;
  let activePointerId = null;
  let dustParticles = [];
  let dustRaf = 0;
  let overrides = {};     // map clusterIdx -> manual digit override (if player taps chip to correct)
  let lastResult = { text: '', digits: [], clusters: [], finishCircled: false, circleStrokeIndex: -1 };

  function resizeCanvas() {
    const rect = canvas.getBoundingClientRect();
    const cssW = rect.width > 20 ? Math.round(rect.width) : 276;
    const cssH = rect.height > 20 ? Math.round(rect.height) : 110;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const targetW = Math.round(cssW * dpr);
    const targetH = Math.round(cssH * dpr);
    if (canvas.width !== targetW || canvas.height !== targetH) {
      canvas.width = targetW;
      canvas.height = targetH;
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    redraw();
  }

  function drawChalkStroke(pts, goldCircle = false) {
    if (!pts || pts.length < 2) return;
    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    // Soft chalk bloom halo
    ctx.strokeStyle = goldCircle ? 'rgba(255, 224, 122, 0.34)' : 'rgba(245, 238, 220, 0.24)';
    ctx.lineWidth = goldCircle ? 9.5 : 8.5;
    ctx.beginPath();
    ctx.moveTo(pts[0].x, pts[0].y);
    for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y);
    ctx.stroke();

    // Crisp hand-chalk core stroke
    ctx.strokeStyle = goldCircle ? 'rgba(255, 232, 146, 0.96)' : 'rgba(252, 247, 234, 0.94)';
    ctx.lineWidth = goldCircle ? 4.8 : 4.4;
    ctx.beginPath();
    ctx.moveTo(pts[0].x, pts[0].y);
    for (let i = 1; i < pts.length; i++) {
      const midX = (pts[i - 1].x + pts[i].x) * 0.5;
      const midY = (pts[i - 1].y + pts[i].y) * 0.5;
      ctx.quadraticCurveTo(pts[i - 1].x, pts[i - 1].y, midX, midY);
    }
    ctx.lineTo(pts[pts.length - 1].x, pts[pts.length - 1].y);
    ctx.stroke();

    // Subtle chalk-dust grain stipple along the path
    ctx.fillStyle = goldCircle ? 'rgba(255, 238, 170, 0.48)' : 'rgba(255, 250, 236, 0.38)';
    for (let i = 0; i < pts.length; i += 2) {
      const p = pts[i];
      ctx.fillRect(p.x - 1.5, p.y + 1.2, 1.4, 1.4);
      ctx.fillRect(p.x + 1.4, p.y - 1.5, 1.2, 1.2);
    }
    ctx.restore();
  }

  function redraw() {
    const rect = canvas.getBoundingClientRect();
    const w = rect.width || 276;
    const h = rect.height || 110;
    ctx.clearRect(0, 0, w, h);

    // Subtle slate writing baseline & soft 3-zone vertical guides
    ctx.save();
    ctx.strokeStyle = 'rgba(235, 224, 198, 0.12)';
    ctx.lineWidth = 1;
    ctx.setLineDash([4, 5]);
    ctx.beginPath();
    ctx.moveTo(12, h - 16);
    ctx.lineTo(w - 12, h - 16);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(235, 224, 198, 0.06)';
    for (const frac of [1 / 3, 2 / 3]) {
      ctx.beginPath();
      ctx.moveTo(Math.round(w * frac) + 0.5, 12);
      ctx.lineTo(Math.round(w * frac) + 0.5, h - 16);
      ctx.stroke();
    }
    ctx.restore();

    for (let i = 0; i < strokes.length; i++) {
      drawChalkStroke(strokes[i], lastResult.finishCircled && i === lastResult.circleStrokeIndex);
    }
    if (activeStroke) drawChalkStroke(activeStroke, false);

    // Floating chalk dust specks
    if (dustParticles.length) {
      ctx.save();
      for (const d of dustParticles) {
        ctx.fillStyle = `rgba(250, 244, 228, ${d.alpha.toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  }

  function tickDust() {
    dustRaf = 0;
    let alive = false;
    for (let i = dustParticles.length - 1; i >= 0; i--) {
      const p = dustParticles[i];
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.04;
      p.alpha -= 0.032;
      if (p.alpha <= 0) dustParticles.splice(i, 1);
      else alive = true;
    }
    redraw();
    if (alive) dustRaf = requestAnimationFrame(tickDust);
  }

  function spawnDust(x, y) {
    if (dustParticles.length > 26) return;
    dustParticles.push({
      x: x + (Math.random() - 0.5) * 6,
      y: y + (Math.random() - 0.5) * 6,
      vx: (Math.random() - 0.5) * 0.45,
      vy: 0.15 + Math.random() * 0.4,
      r: 0.9 + Math.random() * 1.1,
      alpha: 0.55,
    });
    if (!dustRaf) dustRaf = requestAnimationFrame(tickDust);
  }

  function renderChips() {
    if (hintEl) hintEl.classList.toggle('hidden', strokes.length > 0 || Boolean(activeStroke));
    if (!chipsEl) return;
    if (!lastResult.digits.length) {
      chipsEl.innerHTML = '';
      return;
    }
    chipsEl.innerHTML = lastResult.digits.map((d, idx) => {
      const val = overrides[idx] !== undefined ? overrides[idx] : d.digit;
      const alts = [d.digit, ...(d.alternatives || [])].filter((v, i, a) => a.indexOf(v) === i);
      const nextAlt = alts[(alts.indexOf(val) + 1) % alts.length];
      return `<button type="button" class="cp-digit-chip" data-cidx="${idx}" data-next="${nextAlt}" title="Tap to fix if misread (${alts.join(' / ')})">${val}</button>`;
    }).join('') + (lastResult.finishCircled ? '<span class="cp-circle-badge">⭕ FINISH</span>' : '');
    chipsEl.querySelectorAll('.cp-digit-chip').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const idx = Number(btn.dataset.cidx);
        const nxt = Number(btn.dataset.next);
        overrides[idx] = nxt;
        emitRecognized({ fromChipFix: true });
      });
    });
  }

  function emitRecognized({ fromChipFix = false } = {}) {
    const text = lastResult.digits
      .map((d, idx) => String(overrides[idx] !== undefined ? overrides[idx] : d.digit))
      .join('');
    renderChips();
    if (typeof onChange === 'function') {
      onChange(text, { ...lastResult, text, fromChipFix });
    }
  }

  function recognizeAndEmit() {
    const allowCircle = typeof canDetectCircle === 'function' ? Boolean(canDetectCircle()) : false;
    lastResult = recognizeChalkNumber(strokes, { maxDigits: 3, detectCircle: allowCircle });
    // Clear stale overrides beyond current cluster count
    for (const k of Object.keys(overrides)) {
      if (Number(k) >= lastResult.digits.length) delete overrides[k];
    }
    redraw();
    emitRecognized();
    if (lastResult.finishCircled && lastResult.digits.length > 0 && typeof onFinishCircle === 'function') {
      const text = lastResult.digits
        .map((d, idx) => String(overrides[idx] !== undefined ? overrides[idx] : d.digit))
        .join('');
      onFinishCircle(text, lastResult);
    }
  }

  function getPoint(e) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: Math.max(2, Math.min(rect.width - 2, e.clientX - rect.left)),
      y: Math.max(2, Math.min(rect.height - 2, e.clientY - rect.top)),
    };
  }

  function setDrawingClass(on) {
    if (canvas.parentElement) canvas.parentElement.classList.toggle('is-drawing', Boolean(on));
  }

  function onPointerDown(e) {
    if (e.button !== undefined && e.button !== 0) return;
    e.preventDefault();
    resizeCanvas();
    drawing = true;
    setDrawingClass(true);
    activePointerId = e.pointerId;
    try { canvas.setPointerCapture(e.pointerId); } catch (_) {}
    const pt = getPoint(e);
    activeStroke = [pt];
    if (hintEl) hintEl.classList.add('hidden');
    if (typeof onStrokeStart === 'function') onStrokeStart();
    redraw();
  }

  function onPointerMove(e) {
    if (!drawing || e.pointerId !== activePointerId || !activeStroke) return;
    e.preventDefault();
    const pt = getPoint(e);
    const prev = activeStroke[activeStroke.length - 1];
    if (Math.hypot(pt.x - prev.x, pt.y - prev.y) < 2.2) return;
    activeStroke.push(pt);
    if (activeStroke.length % 3 === 0) spawnDust(pt.x, pt.y);
    redraw();
  }

  function finishStroke(e) {
    if (!drawing || (activePointerId !== null && e.pointerId !== activePointerId)) return;
    drawing = false;
    setDrawingClass(false);
    activePointerId = null;
    if (activeStroke && activeStroke.length >= 2) {
      strokes.push(activeStroke);
    }
    activeStroke = null;
    redraw();
    recognizeAndEmit();
  }

  canvas.addEventListener('pointerdown', onPointerDown);
  canvas.addEventListener('pointermove', onPointerMove);
  canvas.addEventListener('pointerup', finishStroke);
  canvas.addEventListener('pointercancel', finishStroke);

  function clear({ silent = false } = {}) {
    strokes = [];
    activeStroke = null;
    drawing = false;
    activePointerId = null;
    overrides = {};
    lastResult = { text: '', digits: [], clusters: [], finishCircled: false, circleStrokeIndex: -1 };
    dustParticles = [];
    redraw();
    renderChips();
    if (!silent && typeof onChange === 'function') onChange('', lastResult);
  }

  function undoLastDigit() {
    if (!strokes.length) {
      clear();
      return;
    }
    if (lastResult.finishCircled && lastResult.circleStrokeIndex === strokes.length - 1) {
      strokes.pop();
      redraw();
      recognizeAndEmit();
      return;
    }
    // Remove all strokes belonging to the rightmost digit cluster (or last drawn stroke if single cluster)
    const clusters = clusterDigitStrokes(strokes, { maxDigits: 3 });
    if (clusters.length > 0) {
      const rightmost = clusters[clusters.length - 1];
      const toRemove = new Set(rightmost.strokes);
      strokes = strokes.filter(s => !toRemove.has(s));
    } else {
      strokes.pop();
    }
    overrides = {};
    redraw();
    recognizeAndEmit();
  }

  resizeCanvas();

  return {
    clear,
    undoLastDigit,
    resize: resizeCanvas,
    getText: () => lastResult.digits.map((d, i) => String(overrides[i] !== undefined ? overrides[i] : d.digit)).join(''),
    hasStrokes: () => strokes.length > 0,
  };
}

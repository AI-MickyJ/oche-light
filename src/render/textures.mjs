import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.min.js';
import {
  SECTORS,
  R_INNER_BULL, R_OUTER_BULL, R_TREBLE_IN, R_TREBLE_OUT, R_DOUBLE_IN, R_DOUBLE_OUT, R_NUM_RING, R_BOARD_EDGE,
} from '../engine.mjs?v=72';

// Mobile-safe CPU-backed 2D canvas context: avoids Android Chrome GPU Skia surface eviction
// (which silently wipes hardware-accelerated 2D canvases to transparent black on memory trim or resume!).
export function getSafe2DContext(canvas) {
  if (!canvas) return null;
  try {
    return canvas.getContext('2d', { willReadFrequently: true }) || canvas.getContext('2d');
  } catch (_) {
    return canvas.getContext('2d');
  }
}

const _proceduralTextures = [];

export function verifyCanvasNonBlank(canvas, probePts = null) {
  if (!canvas || !canvas.width || !canvas.height) return false;
  try {
    const ctx = getSafe2DContext(canvas);
    if (!ctx) return false;
    const w = canvas.width, h = canvas.height;
    const pts = probePts && probePts.length
      ? probePts
      : [
          [Math.floor(w * 0.5), Math.floor(h * 0.5)],
          [Math.floor(w * 0.25), Math.floor(h * 0.25)],
          [Math.floor(w * 0.75), Math.floor(h * 0.75)],
        ];
    for (const [px, py] of pts) {
      const x = Math.max(0, Math.min(w - 1, px));
      const y = Math.max(0, Math.min(h - 1, py));
      const d = ctx.getImageData(x, y, 1, 1).data;
      if (d[3] > 0 && (d[0] + d[1] + d[2]) > 6) return true;
    }
    return false;
  } catch (_) {
    return true;
  }
}

function registerProceduralTexture(tex, canvas, redraw, probePts = null) {
  const entry = { tex, canvas, redraw, probePts };
  _proceduralTextures.push(entry);
  if (canvas && typeof canvas.addEventListener === 'function') {
    canvas.addEventListener('contextlost', (e) => {
      if (e && typeof e.preventDefault === 'function') e.preventDefault();
    });
    canvas.addEventListener('contextrestored', () => {
      try { redraw(); } catch (_) {}
      tex.needsUpdate = true;
    });
  }
  return tex;
}

export function recoverAllProceduralTextures({ forceRedraw = false } = {}) {
  let redrawn = 0;
  for (const entry of _proceduralTextures) {
    const needsDraw = forceRedraw || !verifyCanvasNonBlank(entry.canvas, entry.probePts);
    if (needsDraw) {
      try {
        entry.redraw();
        redrawn += 1;
      } catch (_) {}
    }
    entry.tex.needsUpdate = true;
  }
  return { total: _proceduralTextures.length, redrawn };
}

export function makeSisalBoardTextures(maxAnisotropy = 8, preferredSize = 2048) {
  const size = preferredSize <= 1024 ? 1024 : 2048;
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const bc = document.createElement('canvas');
  bc.width = bc.height = 512;

  function drawSisalColor() {
    const ctx = getSafe2DContext(c);
    const half = size / 2;
    const scale = half / R_BOARD_EDGE;
    const k = size / 2048;

    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);

    // Outer matte pub surround
    ctx.fillStyle = '#14110f';
    ctx.fillRect(0, 0, size, size);

    const surGrad = ctx.createRadialGradient(half, half, R_DOUBLE_OUT * scale, half, half, R_BOARD_EDGE * scale);
    surGrad.addColorStop(0, '#161311');
    surGrad.addColorStop(0.7, '#1c1815');
    surGrad.addColorStop(1, '#110e0c');
    ctx.beginPath();
    ctx.arc(half, half, R_BOARD_EDGE * scale, 0, Math.PI * 2);
    ctx.fillStyle = surGrad;
    ctx.fill();

    // Delicate gilded pinstripe framing the matte surround
    ctx.save();
    ctx.beginPath();
    ctx.arc(half, half, (R_BOARD_EDGE - 0.055) * scale, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(218, 178, 102, 0.28)';
    ctx.lineWidth = Math.max(2, 4 * k);
    ctx.stroke();
    ctx.restore();

    const COL_DARK = '#181615';
    const COL_CREAM = '#efe2c3';
    const COL_RED = '#b0241e';
    const COL_GREEN = '#1a683b';

    function drawWedge(rIn, rOut, i, color) {
      // Canvas angle: 0 at +X, clockwise down (+Y). Sector 0 (20) is at -PI/2 (top).
      const a0 = -Math.PI / 2 + (i - 0.5) * (Math.PI / 10);
      const a1 = -Math.PI / 2 + (i + 0.5) * (Math.PI / 10);
      ctx.beginPath();
      ctx.arc(half, half, rOut * scale, a0, a1, false);
      ctx.arc(half, half, rIn * scale, a1, a0, true);
      ctx.closePath();
      ctx.fillStyle = color;
      ctx.fill();
    }

    for (let i = 0; i < 20; i++) {
      const even = i % 2 === 0;
      const singleCol = even ? COL_DARK : COL_CREAM;
      const ringCol = even ? COL_RED : COL_GREEN;
      drawWedge(R_OUTER_BULL, R_TREBLE_IN, i, singleCol);
      drawWedge(R_TREBLE_IN, R_TREBLE_OUT, i, ringCol);
      drawWedge(R_TREBLE_OUT, R_DOUBLE_IN, i, singleCol);
      drawWedge(R_DOUBLE_IN, R_DOUBLE_OUT, i, ringCol);
    }

    // Outer Bull (25) & Inner Bull (50)
    ctx.beginPath(); ctx.arc(half, half, R_OUTER_BULL * scale, 0, Math.PI * 2);
    ctx.fillStyle = COL_GREEN; ctx.fill();
    ctx.beginPath(); ctx.arc(half, half, R_INNER_BULL * scale, 0, Math.PI * 2);
    ctx.fillStyle = COL_RED; ctx.fill();

    // Organic sisal bristle pores & subtle pub-match wear patina around T20 (top) & T19 (bottom-left)
    const rTmid = (R_TREBLE_IN + R_TREBLE_OUT) * 0.5;
    const t20x = 0, t20y = -rTmid;
    const a19 = 11 * (Math.PI / 10);
    const t19x = Math.sin(a19) * rTmid, t19y = -Math.cos(a19) * rTmid;

    const img = ctx.getImageData(0, 0, size, size);
    const data = img.data;
    for (let y = 0; y < size; y++) {
      const dy = (y - half) / scale;
      for (let x = 0; x < size; x++) {
        const dx = (x - half) / scale;
        const r = Math.hypot(dx, dy);
        if (r > R_BOARD_EDGE) continue;
        const idx = (y * size + x) * 4;
        const n = ((Math.sin(x * 12.9898 + y * 78.233) * 43758.5453) % 1 + 1) % 1;
        const d20 = Math.hypot(dx - t20x, dy - t20y);
        const d19 = Math.hypot(dx - t19x, dy - t19y);
        const wear = Math.max(0, 1 - d20 / 0.28) * 0.85 + Math.max(0, 1 - d19 / 0.24) * 0.55;
        const fiber = (n - 0.5) * (r <= R_DOUBLE_OUT ? (24 + wear * 10) : 12);
        const pitThresh = 0.985 - wear * 0.022;
        const pit = n > pitThresh && r <= R_DOUBLE_OUT ? -28 : 0;
        const patina = wear * 5.5;
        data[idx]     = Math.max(0, Math.min(255, data[idx] + fiber + pit + patina));
        data[idx + 1] = Math.max(0, Math.min(255, data[idx + 1] + fiber + pit + patina * 0.85));
        data[idx + 2] = Math.max(0, Math.min(255, data[idx + 2] + fiber * 0.88 + pit + patina * 0.55));
      }
    }
    ctx.putImageData(img, 0, 0);

    // Draw surround lettering, corner badges & outer numbers in 2048-virtual coords scaled cleanly by k = size / 2048
    ctx.scale(k, k);
    const halfV = 1024;
    const scaleV = halfV / R_BOARD_EDGE;

    function drawArcText(text, radiusPx, centerAng, letterStepRad, { font, fill, stroke = null, strokeW = 0, bottomArc = false } = {}) {
      ctx.save();
      ctx.font = font;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      const chars = String(text).split('');
      const total = (chars.length - 1) * letterStepRad;
      for (let i = 0; i < chars.length; i++) {
        const off = -total / 2 + i * letterStepRad;
        const ang = bottomArc ? (centerAng - off) : (centerAng + off);
        const px = halfV + Math.sin(ang) * radiusPx;
        const py = halfV - Math.cos(ang) * radiusPx;
        ctx.save();
        ctx.translate(px, py);
        ctx.rotate(bottomArc ? (ang - Math.PI) : ang);
        if (stroke && strokeW > 0) {
          ctx.strokeStyle = stroke;
          ctx.lineWidth = strokeW;
          ctx.strokeText(chars[i], 0, 0);
        }
        ctx.fillStyle = fill;
        ctx.fillText(chars[i], 0, 0);
        ctx.restore();
      }
      ctx.restore();
    }

    drawArcText('OCHE LIGHT', 1.875 * scaleV, 0, 0.056, {
      font: '800 54px Georgia, "Times New Roman", serif',
      fill: '#f3e1b6',
      stroke: 'rgba(10, 7, 5, 0.92)',
      strokeW: 5,
      bottomArc: false,
    });

    drawArcText('LONDON SISAL', 1.855 * scaleV, Math.PI, 0.044, {
      font: '800 44px Georgia, "Times New Roman", serif',
      fill: '#f3e1b6',
      stroke: 'rgba(10, 7, 5, 0.92)',
      strokeW: 4.5,
      bottomArc: true,
    });
    drawArcText('EAST END PUB CHAMPIONSHIP', 1.945 * scaleV, Math.PI, 0.023, {
      font: '700 18px ui-monospace, monospace',
      fill: '#d9a452',
      bottomArc: true,
    });

    [
      { ang: -Math.PI * 0.255, label: 'EST. 1894', sub: 'PUB CLUB', color: '#d4453a', pill: true },
      { ang:  Math.PI * 0.255, label: 'EST. 1894', sub: 'PUB CLUB', color: '#d4453a', pill: true },
      { ang:  Math.PI * 0.745, label: 'DOUBLE OUT', sub: '501 EDITION', color: '#d4453a', pill: false },
      { ang: -Math.PI * 0.745, label: 'DOUBLE OUT', sub: '501 EDITION', color: '#d4453a', pill: false },
    ].forEach(b => {
      const r = 1.875 * scaleV;
      const bx = halfV + Math.sin(b.ang) * r;
      const by = halfV - Math.cos(b.ang) * r;
      const isBottom = Math.abs(b.ang) > Math.PI * 0.5;
      ctx.save();
      ctx.translate(bx, by);
      ctx.rotate(isBottom ? (b.ang - Math.PI) : b.ang);
      ctx.strokeStyle = b.color;
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.roundRect(-78, -24, 156, 48, 22);
      ctx.stroke();
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = '#f3e1b6';
      ctx.font = '800 19px ui-monospace, monospace';
      ctx.fillText(b.label, 0, -5);
      ctx.fillStyle = '#cf9e52';
      ctx.font = '700 12px ui-monospace, monospace';
      ctx.fillText(b.sub, 0, 13);
      ctx.restore();
    });

    ctx.save();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    for (let i = 0; i < 20; i++) {
      const theta = i * (Math.PI / 10);
      const nx = halfV + Math.sin(theta) * R_NUM_RING * scaleV;
      const ny = halfV - Math.cos(theta) * R_NUM_RING * scaleV;
      const isBottom = i >= 7 && i <= 13;
      const rot = isBottom ? (theta - Math.PI) : theta;
      ctx.save();
      ctx.translate(nx, ny);
      ctx.rotate(rot);
      ctx.font = '800 84px "Trebuchet MS", "Arial Black", Georgia, sans-serif';
      ctx.lineWidth = 7;
      ctx.strokeStyle = 'rgba(0,0,0,0.92)';
      ctx.strokeText(String(SECTORS[i]), 0, 0);
      ctx.fillStyle = '#dcd9d0';
      ctx.fillText(String(SECTORS[i]), 0, 0);
      ctx.restore();
    }
    ctx.restore();
    ctx.restore();
  }

  function drawSisalBump() {
    const bctx = getSafe2DContext(bc);
    const bimg = bctx.createImageData(512, 512);
    for (let i = 0; i < bimg.data.length; i += 4) {
      const p = i >> 2;
      const h = ((Math.sin(p * 12.9898 + 78.233) * 43758.5453) % 1 + 1) % 1;
      const v = 112 + Math.floor(h * 62);
      bimg.data[i] = bimg.data[i + 1] = bimg.data[i + 2] = v;
      bimg.data[i + 3] = 255;
    }
    bctx.putImageData(bimg, 0, 0);
  }

  drawSisalColor();
  drawSisalBump();

  const colorTex = new THREE.CanvasTexture(c);
  colorTex.colorSpace = THREE.SRGBColorSpace;
  colorTex.anisotropy = Math.max(1, maxAnisotropy);
  colorTex.needsUpdate = true;
  registerProceduralTexture(colorTex, c, drawSisalColor, [[size >> 1, size >> 1]]);

  const bumpTex = new THREE.CanvasTexture(bc);
  bumpTex.wrapS = bumpTex.wrapT = THREE.RepeatWrapping;
  bumpTex.repeat.set(3.4, 3.4);
  bumpTex.needsUpdate = true;
  registerProceduralTexture(bumpTex, bc, drawSisalBump);

  return { colorTex, bumpTex };
}

export function makeWoodTexture(baseHex = '#3c2115', grainHex = '#190c07') {
  const c = document.createElement('canvas');
  c.width = 512; c.height = 512;
  const draw = () => {
    const ctx = getSafe2DContext(c);
    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 190; i++) {
      const x = ((i * 37.3 + (i % 5) * 11) % 512);
      ctx.strokeStyle = i % 4 === 0 ? 'rgba(138, 84, 42, 0.19)' : i % 7 === 0 ? 'rgba(168, 108, 52, 0.11)' : grainHex;
      ctx.lineWidth = 1 + (i % 7) * 0.55;
      ctx.globalAlpha = 0.24 + (i % 5) * 0.08;
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.bezierCurveTo(x + Math.sin(i * 1.7) * 16, 170, x + Math.cos(i * 2.3) * 16, 340, x + Math.sin(i * 0.9) * 10, 512);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  };
  draw();
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.needsUpdate = true;
  return registerProceduralTexture(tex, c, draw);
}

export function makeWoodPBRMaps(baseHex = '#3d2013', grainHex = '#180b06') {
  const mapC = document.createElement('canvas');
  const bumpC = document.createElement('canvas');
  const roughC = document.createElement('canvas');
  mapC.width = mapC.height = bumpC.width = bumpC.height = roughC.width = roughC.height = 512;

  const drawAll = () => {
    const mCtx = getSafe2DContext(mapC);
    const bCtx = getSafe2DContext(bumpC);
    const rCtx = getSafe2DContext(roughC);

    mCtx.fillStyle = baseHex;
    mCtx.fillRect(0, 0, 512, 512);
    bCtx.fillStyle = '#888888';
    bCtx.fillRect(0, 0, 512, 512);
    // Warm waxed-satin pub mahogany base roughness (~0.72 so angled doors never blow out into white glare!)
    rCtx.fillStyle = '#b8b8b8';
    rCtx.fillRect(0, 0, 512, 512);

    for (let i = 0; i < 210; i++) {
      const x = ((i * 37.3 + (i % 5) * 11) % 512);
      const cp1 = x + Math.sin(i * 1.7) * 18;
      const cp2 = x + Math.cos(i * 2.3) * 18;
      const xEnd = x + Math.sin(i * 0.9) * 10;
      const lw = 1.0 + (i % 7) * 0.55;
      const isHighlight = i % 4 === 0;
      const isPore = i % 3 === 1;

      mCtx.strokeStyle = isHighlight ? 'rgba(156, 94, 46, 0.24)' : i % 7 === 0 ? 'rgba(182, 118, 58, 0.14)' : grainHex;
      mCtx.lineWidth = lw;
      mCtx.globalAlpha = 0.26 + (i % 5) * 0.08;
      mCtx.beginPath(); mCtx.moveTo(x, 0); mCtx.bezierCurveTo(cp1, 170, cp2, 340, xEnd, 512); mCtx.stroke();

      bCtx.strokeStyle = isPore ? 'rgba(42, 42, 42, 0.55)' : isHighlight ? 'rgba(218, 218, 218, 0.34)' : 'rgba(90, 90, 90, 0.30)';
      bCtx.lineWidth = lw;
      bCtx.beginPath(); bCtx.moveTo(x, 0); bCtx.bezierCurveTo(cp1, 170, cp2, 340, xEnd, 512); bCtx.stroke();

      // Open pores matte (0.88), waxed grain ridges subtle satin (0.62)
      rCtx.strokeStyle = isPore ? 'rgba(226, 226, 226, 0.45)' : 'rgba(158, 158, 158, 0.38)';
      rCtx.lineWidth = lw;
      rCtx.beginPath(); rCtx.moveTo(x, 0); rCtx.bezierCurveTo(cp1, 170, cp2, 340, xEnd, 512); rCtx.stroke();
    }
    mCtx.globalAlpha = 1;
  };
  drawAll();

  const map = new THREE.CanvasTexture(mapC);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.needsUpdate = true;
  const bumpMap = new THREE.CanvasTexture(bumpC);
  bumpMap.wrapS = bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.needsUpdate = true;
  const roughnessMap = new THREE.CanvasTexture(roughC);
  roughnessMap.wrapS = roughnessMap.wrapT = THREE.RepeatWrapping;
  roughnessMap.needsUpdate = true;

  registerProceduralTexture(map, mapC, drawAll);
  registerProceduralTexture(bumpMap, bumpC, drawAll);
  registerProceduralTexture(roughnessMap, roughC, drawAll);
  return { map, bumpMap, roughnessMap };
}

export function makeBrickTexture() {
  return makeBrickPBRMaps().map;
}

export function makeBrickPBRMaps() {
  const mapC = document.createElement('canvas');
  const bumpC = document.createElement('canvas');
  const roughC = document.createElement('canvas');
  mapC.width = mapC.height = bumpC.width = bumpC.height = roughC.width = roughC.height = 512;

  const drawAll = () => {
    const mCtx = getSafe2DContext(mapC);
    const bCtx = getSafe2DContext(bumpC);
    const rCtx = getSafe2DContext(roughC);

    // Deep recessed East End lime mortar (matte roughness ~0.96, dark bump recess)
    mCtx.fillStyle = '#15100d';
    mCtx.fillRect(0, 0, 512, 512);
    bCtx.fillStyle = '#202020';
    bCtx.fillRect(0, 0, 512, 512);
    rCtx.fillStyle = '#f2f2f2';
    rCtx.fillRect(0, 0, 512, 512);

    const rows = 12, cols = 6;
    const bh = 512 / rows, bw = 512 / cols;
    for (let r = 0; r < rows; r++) {
      const off = (r % 2) * (bw * 0.5);
      for (let col = -1; col <= cols; col++) {
        const seed = (r * 31 + (col + 2) * 17) & 255;
        const shade = 29 + (seed % 21);
        const warmBias = (seed * 3) % 15;
        const bx = col * bw + off + 3;
        const by = r * bh + 3;
        const w = bw - 6, h = bh - 6;

        mCtx.fillStyle = `rgb(${shade + 18 + warmBias}, ${shade + 5 + Math.floor(warmBias * 0.45)}, ${shade})`;
        mCtx.fillRect(bx, by, w, h);
        mCtx.fillStyle = 'rgba(12, 7, 5, 0.28)';
        mCtx.fillRect(bx, by, w, 4);
        mCtx.fillStyle = 'rgba(180, 126, 84, 0.08)';
        mCtx.fillRect(bx, by + h - 3, w, 3);

        // Raised brick face in bump map + subtle kiln sheen variance in roughness map
        const bVal = 178 + (seed % 42);
        bCtx.fillStyle = `rgb(${bVal}, ${bVal}, ${bVal})`;
        bCtx.fillRect(bx + 1, by + 1, w - 2, h - 2);
        const rVal = 188 + (seed % 46);
        rCtx.fillStyle = `rgb(${rVal}, ${rVal}, ${rVal})`;
        rCtx.fillRect(bx, by, w, h);
      }
    }
  };
  drawAll();

  const wrap = (c, isColor) => {
    const t = new THREE.CanvasTexture(c);
    if (isColor) t.colorSpace = THREE.SRGBColorSpace;
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(3.5, 2.2);
    t.needsUpdate = true;
    return registerProceduralTexture(t, c, drawAll);
  };
  return { map: wrap(mapC, true), bumpMap: wrap(bumpC, false), roughnessMap: wrap(roughC, false) };
}

export function makeBrushedBrassRoughnessMap() {
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const draw = () => {
    const ctx = getSafe2DContext(c);
    ctx.fillStyle = '#505050';
    ctx.fillRect(0, 0, 256, 256);
    for (let y = 0; y < 256; y++) {
      const v = 56 + ((y * 29) % 44);
      ctx.fillStyle = `rgb(${v},${v},${v})`;
      ctx.fillRect(0, y, 256, 1);
    }
  };
  draw();
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.needsUpdate = true;
  return registerProceduralTexture(tex, c, draw);
}

export function makeSlateBumpMap() {
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const draw = () => {
    const ctx = getSafe2DContext(c);
    ctx.fillStyle = '#808080';
    ctx.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 650; i++) {
      const x = (i * 53) % 256;
      const y = (i * 97) % 256;
      const v = i % 2 === 0 ? 114 : 146;
      ctx.fillStyle = `rgba(${v},${v},${v},0.35)`;
      ctx.fillRect(x, y, 3 + (i % 5), 1 + (i % 2));
    }
  };
  draw();
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 3);
  tex.needsUpdate = true;
  return registerProceduralTexture(tex, c, draw);
}

export const CHALK_FONT = '"Caveat", "Bradley Hand", Georgia, cursive';
export const SLATE_SERIF = '"Fraunces", Georgia, serif';
export const SLATE_MONO = '"JetBrains Mono", ui-monospace, monospace';

export function drawSlateBackdrop(ctx) {
  // Deep weathered Welsh pub slate with subtle bottle-charcoal warmth
  const bg = ctx.createLinearGradient(0, 0, 0, 768);
  bg.addColorStop(0, '#151c1d');
  bg.addColorStop(0.55, '#192122');
  bg.addColorStop(1, '#1c2322');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 512, 768);

  // Damp-sponge diagonal wipe marks (authentic pub chalk-rag patina)
  ctx.save();
  ctx.strokeStyle = 'rgba(236, 228, 206, 0.028)';
  ctx.lineCap = 'round';
  for (let i = 0; i < 9; i++) {
    ctx.lineWidth = 28 + (i % 3) * 14;
    ctx.beginPath();
    const y0 = 110 + i * 72;
    ctx.moveTo(36 + (i % 2) * 28, y0);
    ctx.quadraticCurveTo(256, y0 - 28 + (i % 3) * 16, 470 - (i % 2) * 24, y0 + 22);
    ctx.stroke();
  }
  // Dusty chalk powder accumulation along the bottom ledge edge
  const dustGrad = ctx.createLinearGradient(0, 680, 0, 768);
  dustGrad.addColorStop(0, 'rgba(238, 230, 210, 0)');
  dustGrad.addColorStop(1, 'rgba(238, 230, 210, 0.085)');
  ctx.fillStyle = dustGrad;
  ctx.fillRect(0, 680, 512, 88);
  ctx.restore();

  // Subtle chalk smudge clouds
  for (let i = 0; i < 18; i++) {
    const cx = 64 + ((i * 97) % 384);
    const cy = 76 + ((i * 151) % 620);
    const g = ctx.createRadialGradient(cx, cy, 8, cx, cy, 105);
    g.addColorStop(0, 'rgba(238, 230, 210, 0.032)');
    g.addColorStop(1, 'rgba(238, 230, 210, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 512, 768);
  }
}

export function drawChalkText(ctx, text, x, y, color, bloomAlpha = 0.24) {
  ctx.save();
  ctx.fillStyle = color;
  ctx.globalAlpha = bloomAlpha;
  ctx.fillText(text, x + 0.9, y + 0.8);
  ctx.fillText(text, x - 0.7, y - 0.5);
  ctx.globalAlpha = 0.96;
  ctx.fillText(text, x, y);
  ctx.restore();
}

export function wrapText(ctx, text, maxW) {
  const words = String(text || '').split(' ');
  const lines = [];
  let cur = '';
  for (const w of words) {
    const test = cur ? cur + ' ' + w : w;
    if (ctx.measureText(test).width > maxW && cur) { lines.push(cur); cur = w; }
    else cur = test;
  }
  if (cur) lines.push(cur);
  return lines;
}

export function makePubGlassTexture() {
  const c = document.createElement('canvas');
  c.width = 256; c.height = 512;
  const draw = () => {
    const ctx = getSafe2DContext(c);
    // Rich glowing Victorian amber etched leaded-glass pub window (reads warmly even through peripheral vignette!)
    ctx.fillStyle = '#24140a';
    ctx.fillRect(0, 0, 256, 512);
    const g = ctx.createRadialGradient(128, 236, 18, 128, 250, 265);
    g.addColorStop(0, 'rgba(255, 204, 114, 0.92)');
    g.addColorStop(0.42, 'rgba(222, 134, 48, 0.68)');
    g.addColorStop(0.78, 'rgba(126, 62, 22, 0.38)');
    g.addColorStop(1, 'rgba(44, 22, 10, 0.16)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 256, 512);
    // Subtle frosted glass pebble mottling
    for (let i = 0; i < 90; i++) {
      const px = (i * 73) % 256;
      const py = (i * 137) % 512;
      ctx.fillStyle = i % 2 === 0 ? 'rgba(255, 234, 174, 0.10)' : 'rgba(60, 28, 10, 0.10)';
      ctx.beginPath(); ctx.arc(px, py, 8 + (i % 14), 0, Math.PI * 2); ctx.fill();
    }
    // Victorian diamond leadwork mullions
    ctx.strokeStyle = 'rgba(24, 14, 8, 0.86)';
    ctx.lineWidth = 5;
    for (let y = -256; y < 768; y += 64) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(256, y + 256); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(256, y); ctx.lineTo(0, y + 256); ctx.stroke();
    }
    // Etched brass-frosted Victorian border arch
    ctx.strokeStyle = 'rgba(255, 222, 148, 0.42)';
    ctx.lineWidth = 4;
    ctx.strokeRect(18, 18, 220, 476);
  };
  draw();
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return registerProceduralTexture(tex, c, draw);
}

const flightTexCache = new Map();
export function getFlightPatternTexture(pattern, flightHex, trimHex = 0xe6c47a) {
  const mode = pattern || 'solid';
  const key = `${mode}_${flightHex}_${trimHex}`;
  if (flightTexCache.has(key)) return flightTexCache.get(key);
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const hexStr = (h) => '#' + Number(h).toString(16).padStart(6, '0');

  const draw = () => {
    const ctx = getSafe2DContext(c);
    ctx.fillStyle = hexStr(flightHex);
    ctx.fillRect(0, 0, 256, 256);

    if (mode === 'leopard') {
      const grad = ctx.createLinearGradient(0, 0, 256, 256);
      grad.addColorStop(0, '#e3ad4e');
      grad.addColorStop(0.55, '#cf8f34');
      grad.addColorStop(1, '#b67322');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 256, 256);
      const spots = [
        [42, 46, 24], [122, 34, 22], [204, 52, 25],
        [78, 108, 26], [166, 102, 23], [234, 128, 20],
        [34, 168, 23], [116, 174, 27], [198, 184, 24],
        [68, 228, 22], [158, 232, 23], [228, 234, 18],
      ];
      spots.forEach(([sx, sy, sr], idx) => {
        ctx.save();
        ctx.translate(sx, sy);
        ctx.rotate((idx * 1.1) % Math.PI);
        ctx.fillStyle = '#99571c';
        ctx.beginPath();
        ctx.ellipse(0, 0, sr * 0.56, sr * 0.44, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#2b160a';
        ctx.lineWidth = Math.max(4, sr * 0.25);
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.arc(0, 0, sr * 0.72, 0.25, 2.35);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(0, 0, sr * 0.72, 3.15, 5.45);
        ctx.stroke();
        ctx.restore();
      });
      ctx.strokeStyle = 'rgba(248, 214, 132, 0.75)';
      ctx.lineWidth = 8;
      ctx.strokeRect(4, 4, 248, 248);
    } else if (mode === 'stripe') {
      ctx.fillStyle = hexStr(trimHex);
      ctx.fillRect(0, 34, 256, 16);
      ctx.fillRect(0, 62, 256, 8);
      ctx.fillRect(0, 198, 256, 12);
      ctx.strokeStyle = 'rgba(255, 232, 162, 0.5)';
      ctx.lineWidth = 6;
      ctx.strokeRect(8, 8, 240, 240);
    } else if (mode === 'chevron') {
      ctx.strokeStyle = hexStr(trimHex);
      ctx.lineWidth = 14;
      for (let y = 32; y <= 232; y += 54) {
        ctx.beginPath();
        ctx.moveTo(0, y + 26);
        ctx.lineTo(128, y - 10);
        ctx.lineTo(256, y + 26);
        ctx.stroke();
      }
    } else {
      const sheen = ctx.createLinearGradient(0, 0, 256, 256);
      sheen.addColorStop(0, 'rgba(255, 255, 255, 0.08)');
      sheen.addColorStop(0.6, 'rgba(0, 0, 0, 0.0)');
      sheen.addColorStop(1, 'rgba(0, 0, 0, 0.16)');
      ctx.fillStyle = sheen;
      ctx.fillRect(0, 0, 256, 256);
    }
    ctx.fillStyle = hexStr(trimHex);
    ctx.fillRect(0, 39, 256, 14);
    ctx.fillStyle = 'rgba(18, 12, 8, 0.35)';
    ctx.fillRect(0, 37, 256, 2);
    ctx.fillRect(0, 53, 256, 2);
  };
  draw();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.needsUpdate = true;
  registerProceduralTexture(tex, c, draw);
  flightTexCache.set(key, tex);
  return tex;
}

// Realistic ribbed charcoal wool-felt chalkboard duster pad with powdery white chalk residue
// (Export name preserved as makeSpongeTexture for backward compatibility!)
export function makeSpongeTexture() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 128;
  const draw = () => {
    const ctx = getSafe2DContext(c);
    // Classic British pub charcoal-taupe wool felt heavily dusted with powdery white chalk
    const baseGrad = ctx.createLinearGradient(0, 0, 0, 128);
    baseGrad.addColorStop(0.0, '#464742');
    baseGrad.addColorStop(0.35, '#66665d');
    baseGrad.addColorStop(0.72, '#969386');
    baseGrad.addColorStop(1.0, '#bdb7a6'); // powdery chalk-loaded bottom wiping face
    ctx.fillStyle = baseGrad;
    ctx.fillRect(0, 0, 256, 128);

    // 7 thick stitched wool-felt pleats / lamellae running vertically
    const pleats = 7;
    for (let p = 0; p < pleats; p++) {
      const px = (p / pleats) * 256;
      const pw = 256 / pleats;
      // Subtle highlight along each felt strip crown
      const stripG = ctx.createLinearGradient(px, 0, px + pw, 0);
      stripG.addColorStop(0.0, 'rgba(10, 12, 10, 0.58)');
      stripG.addColorStop(0.14, 'rgba(255, 250, 240, 0.07)');
      stripG.addColorStop(0.55, 'rgba(255, 252, 245, 0.03)');
      stripG.addColorStop(0.88, 'rgba(12, 14, 12, 0.42)');
      stripG.addColorStop(1.0, 'rgba(6, 8, 6, 0.72)');
      ctx.fillStyle = stripG;
      ctx.fillRect(px, 0, pw, 128);
    }

    // Fine woven wool-felt fibre speckle (deterministic, zero flicker on recovery)
    for (let i = 0; i < 620; i++) {
      const fx = (i * 73 + 17) % 256;
      const fy = (i * 41 + 29) % 128;
      const fw = 1.2 + (i % 4) * 0.7;
      const fh = 0.9 + ((i * 3) % 3) * 0.5;
      ctx.fillStyle = i % 3 === 0
        ? 'rgba(18, 20, 18, 0.34)'
        : i % 5 === 0
          ? 'rgba(232, 226, 212, 0.16)'
          : 'rgba(110, 112, 104, 0.18)';
      ctx.fillRect(fx, fy, fw, fh);
    }

    // Organic powdery chalk-dust smears rubbed into the felt edge & lower corners
    [
      [54, 104, 58, 0.48],
      [136, 110, 74, 0.54],
      [212, 98, 52, 0.42],
      [96, 76, 44, 0.22],
      [178, 72, 46, 0.20],
    ].forEach(([cx, cy, r, a]) => {
      const g = ctx.createRadialGradient(cx, cy, 4, cx, cy, r);
      g.addColorStop(0, `rgba(242, 236, 222, ${a})`);
      g.addColorStop(0.55, `rgba(226, 220, 206, ${(a * 0.42).toFixed(3)})`);
      g.addColorStop(1, 'rgba(226, 220, 206, 0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, 256, 128);
    });

    // Subtle dark adhesive seam line where felt bonds to the mahogany handle above
    ctx.fillStyle = 'rgba(24, 14, 8, 0.62)';
    ctx.fillRect(0, 0, 256, 7);
    ctx.fillStyle = 'rgba(165, 118, 66, 0.24)';
    ctx.fillRect(0, 7, 256, 2);
  };
  draw();
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return registerProceduralTexture(tex, c, draw);
}

// Realistic matte pub hand-chalk stick texture (warm plaster grain + vintage oxblood/brass paper grip sleeve)
export function makeChalkStickTexture() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 128;
  const draw = () => {
    const ctx = getSafe2DContext(c);
    // Warm matte calcium-carbonate chalk body (never harsh pure white)
    const g = ctx.createLinearGradient(0, 0, 0, 128);
    g.addColorStop(0.0, '#e3ddd0'); // worn writing tip (brighter fresh chalk)
    g.addColorStop(0.35, '#d5cebe');
    g.addColorStop(0.72, '#c8c0af'); // slightly finger-smudged grip zone
    g.addColorStop(1.0, '#d2cbb9');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 256, 128);

    // Powdery matte plaster pores & longitudinal chalk wear streaks
    for (let i = 0; i < 420; i++) {
      const px = (i * 59 + 11) % 256;
      const py = (i * 37 + 19) % 128;
      const r = 0.8 + (i % 3) * 0.6;
      ctx.fillStyle = i % 2 === 0 ? 'rgba(92, 84, 70, 0.14)' : 'rgba(255, 252, 244, 0.22)';
      ctx.beginPath();
      ctx.arc(px, py, r, 0, Math.PI * 2);
      ctx.fill();
    }

    // Vintage British pub oxblood-and-gold paper wrapper sleeve around the back grip third
    ctx.fillStyle = '#5c1f1c';
    ctx.fillRect(0, 82, 256, 30);
    // Hairline antique brass ink stripes on the paper sleeve
    ctx.fillStyle = '#c9a050';
    ctx.fillRect(0, 85, 256, 2.5);
    ctx.fillRect(0, 107, 256, 2.5);
    // Soft chalk dust rubbed over the paper sleeve edge so it looks genuinely handled
    const dust = ctx.createLinearGradient(0, 78, 0, 96);
    dust.addColorStop(0, 'rgba(232, 226, 212, 0.45)');
    dust.addColorStop(1, 'rgba(232, 226, 212, 0)');
    ctx.fillStyle = dust;
    ctx.fillRect(0, 78, 256, 18);
  };
  draw();
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return registerProceduralTexture(tex, c, draw);
}

// Grounded chalk-dust smear & soft contact-AO shadow strip for the right mahogany chalk tray
export function makeChalkTrayDustTexture() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 64;
  const draw = () => {
    const ctx = getSafe2DContext(c);
    ctx.clearRect(0, 0, 256, 64);

    // Subtle wispy chalk-powder dust clouds settled in the wooden tray groove
    [
      [62, 32, 54, 0.22],
      [104, 38, 42, 0.16],
      [182, 34, 62, 0.26],
      [148, 30, 38, 0.14],
    ].forEach(([cx, cy, r, a]) => {
      const g = ctx.createRadialGradient(cx, cy, 4, cx, cy, r);
      g.addColorStop(0, `rgba(236, 230, 216, ${a})`);
      g.addColorStop(0.55, `rgba(224, 216, 198, ${(a * 0.45).toFixed(3)})`);
      g.addColorStop(1, 'rgba(224, 216, 198, 0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, 256, 64);
    });

    // Scattered fine chalk crumbs along the tray
    for (let i = 0; i < 65; i++) {
      const sx = 22 + ((i * 43 + 17) % 212);
      const sy = 14 + ((i * 29 + 7) % 36);
      const sr = 0.7 + (i % 3) * 0.45;
      ctx.fillStyle = `rgba(244, 238, 224, ${(0.22 + (i % 4) * 0.09).toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(sx, sy, sr, 0, Math.PI * 2);
      ctx.fill();
    }

    // Soft dark contact AO shadows right underneath the main chalk stick, stub, and mahogany duster
    const drawAO = (cx, cy, rx, ry, alpha) => {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.scale(1, ry / rx);
      const g = ctx.createRadialGradient(0, 0, 2, 0, 0, rx);
      g.addColorStop(0, `rgba(6, 4, 2, ${alpha})`);
      g.addColorStop(0.7, `rgba(6, 4, 2, ${(alpha * 0.42).toFixed(2)})`);
      g.addColorStop(1, 'rgba(6, 4, 2, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(0, 0, rx, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    };
    drawAO(72, 34, 34, 10, 0.56);   // main chalk stick shadow
    drawAO(114, 42, 18, 9, 0.48);   // broken chalk stub shadow
    drawAO(188, 35, 48, 20, 0.64);  // mahogany-and-felt wiper shadow
  };
  draw();
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return registerProceduralTexture(tex, c, draw);
}

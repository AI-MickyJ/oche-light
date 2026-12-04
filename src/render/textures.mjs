import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.min.js';
import {
  SECTORS,
  R_INNER_BULL, R_OUTER_BULL, R_TREBLE_IN, R_TREBLE_OUT, R_DOUBLE_IN, R_DOUBLE_OUT, R_NUM_RING, R_BOARD_EDGE,
} from '../engine.mjs?v=43';

export function makeSisalBoardTextures(maxAnisotropy = 8) {
  const size = 2048;
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const ctx = c.getContext('2d');
  const half = size / 2;
  const scale = half / R_BOARD_EDGE;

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
  ctx.lineWidth = 4;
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

  // Helper to draw true curved-arc dartboard surround lettering (Blade-6 / championship surround layout!)
  function drawArcText(text, radiusPx, centerAng, letterStepRad, { font, fill, stroke = null, strokeW = 0, bottomArc = false } = {}) {
    ctx.save();
    ctx.font = font;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const chars = String(text).split('');
    const total = (chars.length - 1) * letterStepRad;
    for (let i = 0; i < chars.length; i++) {
      const off = -total / 2 + i * letterStepRad;
      // Top arc runs left->right clockwise (+off); bottom arc runs left->right counter-clockwise (-off) so text reads upright!
      const ang = bottomArc ? (centerAng - off) : (centerAng + off);
      const px = half + Math.sin(ang) * radiusPx;
      const py = half - Math.cos(ang) * radiusPx;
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

  // Top inner-band arched brand logo (between D20 and outer "20", matching real championship dartboards!)
  drawArcText('OCHE LIGHT', 1.875 * scale, 0, 0.056, {
    font: '800 54px Georgia, "Times New Roman", serif',
    fill: '#f3e1b6',
    stroke: 'rgba(10, 7, 5, 0.92)',
    strokeW: 5,
    bottomArc: false,
  });

  // Bottom inner-band arched model title & sub-line (between D3 and outer "3", upright along bottom curve!)
  drawArcText('LONDON SISAL', 1.855 * scale, Math.PI, 0.044, {
    font: '800 44px Georgia, "Times New Roman", serif',
    fill: '#f3e1b6',
    stroke: 'rgba(10, 7, 5, 0.92)',
    strokeW: 4.5,
    bottomArc: true,
  });
  drawArcText('EAST END PUB CHAMPIONSHIP', 1.945 * scale, Math.PI, 0.023, {
    font: '700 18px ui-monospace, monospace',
    fill: '#d9a452',
    bottomArc: true,
  });

  // Four angled diagonal corner badges tucked cleanly inside the surround (matching Blade 6 10:30 / 1:30 / 4:30 / 7:30 crests!)
  [
    { ang: -Math.PI * 0.255, label: 'EST. 1894', sub: 'PUB CLUB', color: '#d4453a', pill: true },
    { ang:  Math.PI * 0.255, label: 'EST. 1894', sub: 'PUB CLUB', color: '#d4453a', pill: true },
    { ang:  Math.PI * 0.745, label: 'DOUBLE OUT', sub: '501 EDITION', color: '#d4453a', pill: false },
    { ang: -Math.PI * 0.745, label: 'DOUBLE OUT', sub: '501 EDITION', color: '#d4453a', pill: false },
  ].forEach(b => {
    const r = 1.875 * scale;
    const bx = half + Math.sin(b.ang) * r;
    const by = half - Math.cos(b.ang) * r;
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

  // Outer-rim tangentially angled numbers (right-side-up on BOTH top & bottom halves, just like a real Blade 6!)
  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  for (let i = 0; i < 20; i++) {
    const theta = i * (Math.PI / 10);
    const nx = half + Math.sin(theta) * R_NUM_RING * scale;
    const ny = half - Math.cos(theta) * R_NUM_RING * scale;
    // Sectors in lower half (15, 2, 17, 3, 19, 7, 16 -> indices 7..13) flip upright along bottom arc!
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

  const colorTex = new THREE.CanvasTexture(c);
  colorTex.colorSpace = THREE.SRGBColorSpace;
  colorTex.anisotropy = maxAnisotropy;

  // Matching sisal bump map
  const bc = document.createElement('canvas');
  bc.width = bc.height = 512;
  const bctx = bc.getContext('2d');
  const bimg = bctx.createImageData(512, 512);
  for (let i = 0; i < bimg.data.length; i += 4) {
    const v = 112 + Math.floor(Math.random() * 62);
    bimg.data[i] = bimg.data[i+1] = bimg.data[i+2] = v;
    bimg.data[i+3] = 255;
  }
  bctx.putImageData(bimg, 0, 0);
  const bumpTex = new THREE.CanvasTexture(bc);
  bumpTex.wrapS = bumpTex.wrapT = THREE.RepeatWrapping;
  bumpTex.repeat.set(3.4, 3.4);

  return { colorTex, bumpTex };
}

export function makeWoodTexture(baseHex = '#3c2115', grainHex = '#190c07') {
  const c = document.createElement('canvas');
  c.width = 512; c.height = 512;
  const ctx = c.getContext('2d');
  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 190; i++) {
    const x = Math.random() * 512;
    ctx.strokeStyle = i % 4 === 0 ? 'rgba(138, 84, 42, 0.19)' : i % 7 === 0 ? 'rgba(168, 108, 52, 0.11)' : grainHex;
    ctx.lineWidth = 1 + Math.random() * 3.8;
    ctx.globalAlpha = 0.24 + Math.random() * 0.38;
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.bezierCurveTo(x + (Math.random()-0.5)*20, 170, x + (Math.random()-0.5)*20, 340, x + (Math.random()-0.5)*12, 512);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

export function makeWoodPBRMaps(baseHex = '#3d2013', grainHex = '#180b06') {
  const mapC = document.createElement('canvas');
  const bumpC = document.createElement('canvas');
  const roughC = document.createElement('canvas');
  mapC.width = mapC.height = bumpC.width = bumpC.height = roughC.width = roughC.height = 512;
  const mCtx = mapC.getContext('2d');
  const bCtx = bumpC.getContext('2d');
  const rCtx = roughC.getContext('2d');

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

  const map = new THREE.CanvasTexture(mapC);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  const bumpMap = new THREE.CanvasTexture(bumpC);
  bumpMap.wrapS = bumpMap.wrapT = THREE.RepeatWrapping;
  const roughnessMap = new THREE.CanvasTexture(roughC);
  roughnessMap.wrapS = roughnessMap.wrapT = THREE.RepeatWrapping;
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
  const mCtx = mapC.getContext('2d');
  const bCtx = bumpC.getContext('2d');
  const rCtx = roughC.getContext('2d');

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

  const wrap = (c, isColor) => {
    const t = new THREE.CanvasTexture(c);
    if (isColor) t.colorSpace = THREE.SRGBColorSpace;
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(3.5, 2.2);
    return t;
  };
  return { map: wrap(mapC, true), bumpMap: wrap(bumpC, false), roughnessMap: wrap(roughC, false) };
}

export function makeBrushedBrassRoughnessMap() {
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#505050';
  ctx.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y++) {
    const v = 56 + ((y * 29) % 44);
    ctx.fillStyle = `rgb(${v},${v},${v})`;
    ctx.fillRect(0, y, 256, 1);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

export function makeSlateBumpMap() {
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#808080';
  ctx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 650; i++) {
    const x = (i * 53) % 256;
    const y = (i * 97) % 256;
    const v = i % 2 === 0 ? 114 : 146;
    ctx.fillStyle = `rgba(${v},${v},${v},0.35)`;
    ctx.fillRect(x, y, 3 + (i % 5), 1 + (i % 2));
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 3);
  return tex;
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
  const ctx = c.getContext('2d');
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
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

const flightTexCache = new Map();
export function getFlightPatternTexture(pattern, flightHex, trimHex = 0xe6c47a) {
  const mode = pattern || 'solid';
  const key = `${mode}_${flightHex}_${trimHex}`;
  if (flightTexCache.has(key)) return flightTexCache.get(key);
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const ctx = c.getContext('2d');
  const hexStr = (h) => '#' + Number(h).toString(16).padStart(6, '0');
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
    // Classic solid pub flight with baked metallic trailing-edge trim stripe (eliminates 4 trim draw calls per dart!)
    const sheen = ctx.createLinearGradient(0, 0, 256, 256);
    sheen.addColorStop(0, 'rgba(255, 255, 255, 0.08)');
    sheen.addColorStop(0.6, 'rgba(0, 0, 0, 0.0)');
    sheen.addColorStop(1, 'rgba(0, 0, 0, 0.16)');
    ctx.fillStyle = sheen;
    ctx.fillRect(0, 0, 256, 256);
  }
  // Baked precision trim band near trailing edge (UV v = 0.79..0.85 -> canvas y = 38..54)
  ctx.fillStyle = hexStr(trimHex);
  ctx.fillRect(0, 39, 256, 14);
  ctx.fillStyle = 'rgba(18, 12, 8, 0.35)';
  ctx.fillRect(0, 37, 256, 2);
  ctx.fillRect(0, 53, 256, 2);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.needsUpdate = true;
  flightTexCache.set(key, tex);
  return tex;
}

export function makeSpongeTexture() {
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#c89b38';
  ctx.fillRect(0, 0, 128, 128);
  for (let i = 0; i < 160; i++) {
    ctx.fillStyle = i % 3 === 0 ? 'rgba(92, 62, 16, 0.45)' : 'rgba(232, 200, 108, 0.32)';
    ctx.beginPath();
    ctx.arc(Math.random() * 128, Math.random() * 128, 1.5 + Math.random() * 4, 0, Math.PI * 2);
    ctx.fill();
  }
  // Dusty chalk smudge across one edge of the damp sponge
  const sm = ctx.createRadialGradient(34, 34, 4, 34, 34, 58);
  sm.addColorStop(0, 'rgba(244, 240, 228, 0.55)');
  sm.addColorStop(1, 'rgba(244, 240, 228, 0)');
  ctx.fillStyle = sm;
  ctx.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

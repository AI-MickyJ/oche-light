import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.min.js';
import { getDartSetSpec } from '../game/config.mjs?v=74';
import { getFlightPatternTexture } from './textures.mjs?v=74';
import { mergeStaticGeometries, makeTransformMatrix } from './geometry.mjs?v=74';
import { audio } from '../audio/mix.mjs?v=74';

// Shared static dart sub-geometries (built once, never re-allocated per throw!)
// Collapses each 3D dart from 15 draw calls -> JUST 3 draw calls (metal body, stem, 4 merged flight vanes)!
const _sharedStemGeo = (() => {
  const g = new THREE.CylinderGeometry(0.015, 0.018, 0.44, 8);
  g.rotateX(Math.PI / 2);
  g.translate(0, 0, 0.90);
  return g;
})();

const _sharedFlightsGeo = (() => {
  const fShape = new THREE.Shape();
  fShape.moveTo(0.004, 0);
  fShape.lineTo(0.115, 0.085);
  fShape.quadraticCurveTo(0.142, 0.22, 0.132, 0.35);
  fShape.lineTo(0.025, 0.43);
  fShape.lineTo(0.004, 0.43);
  fShape.closePath();
  const fGeo = new THREE.ShapeGeometry(fShape);
  const fPos = fGeo.attributes.position;
  const fUv = fGeo.attributes.uv;
  for (let i = 0; i < fPos.count; i++) {
    fUv.setXY(i, Math.min(1, Math.max(0, fPos.getX(i) / 0.145)), Math.min(1, Math.max(0, fPos.getY(i) / 0.43)));
  }
  fUv.needsUpdate = true;
  fGeo.rotateX(Math.PI / 2);

  const vanes = [];
  for (let k = 0; k < 4; k++) {
    vanes.push({
      geometry: fGeo,
      matrix: makeTransformMatrix([0, 0, 1.03], [0, 0, k * (Math.PI / 2)]),
    });
  }
  const merged = mergeStaticGeometries(vanes);
  fGeo.dispose();
  return merged;
})();

const _metalGeoCache = new Map();
function getSharedMetalGeo(barrelHex) {
  const key = String(barrelHex);
  if (_metalGeoCache.has(key)) return _metalGeoCache.get(key);
  const tipGeo = new THREE.CylinderGeometry(0.008, 0.002, 0.30, 8);
  const barrelGeo = new THREE.CylinderGeometry(0.032, 0.026, 0.48, 12);
  const ringGeo = new THREE.TorusGeometry(0.032, 0.005, 6, 14);
  const collarGeo = new THREE.CylinderGeometry(0.021, 0.017, 0.055, 10);

  const merged = mergeStaticGeometries([
    { geometry: tipGeo,    matrix: makeTransformMatrix([0, 0, 0.07], [Math.PI / 2, 0, 0]), color: 0xc8d0d8 },
    { geometry: barrelGeo, matrix: makeTransformMatrix([0, 0, 0.45], [Math.PI / 2, 0, 0]), color: barrelHex },
    { geometry: ringGeo,   matrix: makeTransformMatrix([0, 0, 0.36], [0, 0, 0]),           color: 0xe0b562 },
    { geometry: ringGeo,   matrix: makeTransformMatrix([0, 0, 0.46], [0, 0, 0]),           color: 0xe0b562 },
    { geometry: ringGeo,   matrix: makeTransformMatrix([0, 0, 0.56], [0, 0, 0]),           color: 0xe0b562 },
    { geometry: collarGeo, matrix: makeTransformMatrix([0, 0, 1.03], [Math.PI / 2, 0, 0]), color: 0xe0b562 },
  ], { vertexColors: true });

  tipGeo.dispose(); barrelGeo.dispose(); ringGeo.dispose(); collarGeo.dispose();
  _metalGeoCache.set(key, merged);
  return merged;
}

const _sharedMatCache = new Map();
function getCachedMaterial(key, factory) {
  if (_sharedMatCache.has(key)) return _sharedMatCache.get(key);
  const m = factory();
  _sharedMatCache.set(key, m);
  return m;
}

export function createDartRig({
  scene,
  brassMat,
  getDartSetId = () => 'pub_brass',
  spawnBurst = () => {},
  spawnShockwave = () => {},
  getCurTension = () => 0,
  onCameraKick = () => {},
  onClutchHitstop = () => {},
  consumeLaunchPos = null,
}) {
const activeDarts = [];
const dartPoolGroup = new THREE.Group();
scene.add(dartPoolGroup);

// Scratch vectors for zero-allocation parabolic flight & tangent updates
const _pos = new THREE.Vector3();
const _tangent = new THREE.Vector3();
const _lookTarget = new THREE.Vector3();

function buildDartMesh(accentHex = 0x8f231e, { foreground = false } = {}) {
  const g = new THREE.Group();
  g.castShadow = false;
  const isPlayerDart = accentHex === null || accentHex === undefined || accentHex === 0x8f231e;
  const spec = isPlayerDart ? getDartSetSpec(getDartSetId()) : null;
  const barrelHex = spec ? spec.barrelHex : 0x7b8088;
  const shaftHex = spec ? spec.stemHex : 0x1a1d22;
  const flightBaseHex = spec ? spec.flightHex : accentHex;
  const trimColor = spec ? spec.trimHex : 0xe6c47a;
  const pTex = getFlightPatternTexture(spec ? spec.pattern : 'solid', flightBaseHex, trimColor);

  const fgSuffix = foreground ? '_fg' : '';
  const metalRough = spec && spec.id === 'black_tungsten' ? 0.40 : spec && spec.id === 'oxblood_gold' ? 0.24 : 0.30;
  const metalMat = getCachedMaterial(`metal_${metalRough}${fgSuffix}`, () => new THREE.MeshStandardMaterial({
    color: 0xffffff,
    vertexColors: true,
    roughness: foreground ? Math.max(0.18, metalRough - 0.10) : metalRough,
    metalness: foreground ? 0.64 : 0.88,
    envMapIntensity: foreground ? 2.1 : 1.35,
    emissive: foreground ? 0xa67428 : 0x000000,
    emissiveIntensity: foreground ? 0.92 : 0,
  }));
  const shaftMat = getCachedMaterial(`shaft_${shaftHex}${fgSuffix}`, () => new THREE.MeshStandardMaterial({
    color: foreground ? 0x625444 : shaftHex,
    roughness: foreground ? 0.42 : 0.56,
    metalness: 0.22,
    envMapIntensity: foreground ? 1.55 : 0.85,
    emissive: foreground ? 0x705028 : 0x000000,
    emissiveIntensity: foreground ? 0.68 : 0,
  }));
  const flightMat = getCachedMaterial(`flight_${spec ? spec.pattern : 'solid'}_${flightBaseHex}_${trimColor}${fgSuffix}`, () => new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: pTex,
    roughness: foreground ? 0.45 : 0.62,
    metalness: 0.08,
    envMapIntensity: foreground ? 1.35 : 0.55,
    emissive: foreground ? 0xffe4b5 : 0x000000,
    emissiveMap: foreground ? pTex : null,
    emissiveIntensity: foreground ? 0.78 : 0,
    side: THREE.DoubleSide,
  }));

  // 1) Merged metallic steel tip + tungsten barrel + 3 brass grip rings + brass collar (1 draw call!)
  const metalMesh = new THREE.Mesh(getSharedMetalGeo(barrelHex), metalMat);
  metalMesh.castShadow = false;
  g.add(metalMesh);

  // 2) Stem (1 draw call!)
  const stemMesh = new THREE.Mesh(_sharedStemGeo, shaftMat);
  stemMesh.castShadow = false;
  g.add(stemMesh);

  // 3) Merged 4-vane sculpted pear flights with baked metallic trim band (1 draw call!)
  const flightMesh = new THREE.Mesh(_sharedFlightsGeo, flightMat);
  flightMesh.castShadow = false;
  g.add(flightMesh);

  return g;
}

function disposeDartMesh() {
  // All dart geometries & materials are shared/cached across the session (zero GC churn & zero leaked GPU buffers!)
}

function clearDarts() {
  for (const d of activeDarts) {
    dartPoolGroup.remove(d.mesh);
    disposeDartMesh(d.mesh);
  }
  activeDarts.length = 0;
  while (dartPoolGroup.children.length) {
    const orphan = dartPoolGroup.children.pop();
    disposeDartMesh(orphan);
  }
}

function throwDartTo(
  x,
  y,
  {
    kind = 'S',
    accent = 0x8f231e,
    delay = 0,
    onLand = null,
    wireTink = false,
    ephemeral = false,
    ringHex = null,
    ringScale = 2.4,
    stability = 0.75,
    clutch = false,
    yawBias = 0,
    startPos = null,
  } = {}
) {
  // Wrong/trap throws automatically pull back out shortly after impact so the board never fills past 3 real darts!
  const isEphemeral = ephemeral || wireTink;
  // Never keep more than 3 committed darts on the board at once
  if (!isEphemeral) {
    const committed = activeDarts.filter(d => !d.ephemeral);
    while (committed.length >= 3) {
      const oldest = committed.shift();
      const idx = activeDarts.indexOf(oldest);
      if (idx >= 0) activeDarts.splice(idx, 1);
      dartPoolGroup.remove(oldest.mesh);
      disposeDartMesh(oldest.mesh);
    }
  }

  const stab = Number.isFinite(stability) ? Math.min(1, Math.max(0, stability)) : 0.75;
  const instab = 1 - stab;
  const loft = 0.56 + instab * 0.14;

  const mesh = buildDartMesh(accent);
  const resolvedStart = startPos || (typeof consumeLaunchPos === 'function' ? consumeLaunchPos() : null);
  const start = (resolvedStart && Number.isFinite(resolvedStart.x) && Number.isFinite(resolvedStart.y) && Number.isFinite(resolvedStart.z))
    ? new THREE.Vector3(resolvedStart.x, resolvedStart.y, resolvedStart.z)
    : new THREE.Vector3(x * 0.35 + (Math.random() - 0.5) * 0.45, -1.55, 6.2);
  const end = new THREE.Vector3(x, y, 0.0);
  mesh.position.copy(start);
  mesh.visible = delay <= 0;
  dartPoolGroup.add(mesh);

  // Realistic tail-up entry angle; yawBias fans stacked same-bed darts cleanly apart like a real V-cluster!
  const entryPitch = -0.105 - Math.random() * (0.045 + instab * 0.045);
  const entryYaw = (Number.isFinite(yawBias) ? yawBias : 0) + (Math.random() - 0.5) * (0.038 + instab * 0.065);
  const entryRoll = Math.random() * Math.PI;

  // High-speed tip-pivot tail-whip amplitude scaled from Beat-1 stability & bed type (0.048..0.115)
  const bedWobbleBias =
    kind === 'MISS' ? 0.010 :
    (kind === 'T' || kind === 'D' || kind === 'BULL') ? 0.005 :
    0.0;
  const wobbleAmp = Math.min(0.115, Math.max(0.048, 0.048 + instab * 0.057 + bedWobbleBias));

  const dart = {
    mesh, start, end, t: -delay, duration: 0.26,
    landed: false, wobbleT: 0, wobbleSettled: false,
    wobbleAmp,
    wobbleYawRatio: (Math.random() < 0.5 ? 1 : -1) * (0.45 + instab * 0.30),
    wobbleRollRatio: (Math.random() < 0.5 ? 1 : -1) * (0.20 + instab * 0.18),
    entryPitch, entryYaw, entryRoll,
    stability: stab,
    clutch: Boolean(clutch),
    loft,
    flightPhase: Math.random() * Math.PI * 2,
    flightSpin: (Math.random() < 0.5 ? 1 : -1) * (0.45 + instab * 0.55),
    kind, wireTink, onLand, ringHex, ringScale,
    ephemeral: isEphemeral,
    pullAge: 0,
    // Snappy high-restitution steel-wire elastic bounce-out recoil parameters
    bVx: (Math.random() - 0.5) * 2.9 + (x >= 0 ? 0.55 : -0.55),
    bVy: 2.05 + Math.random() * 0.95,
    bVz: 3.9 + Math.random() * 1.3,
    bRx: 11.0 + Math.random() * 6.0,
    bRy: (Math.random() - 0.5) * 8.5,
    bRz: (Math.random() - 0.5) * 11.0,
  };
  activeDarts.push(dart);
  return dart;
}

function updateDarts(dt) {
  if (!(dt > 0)) return;
  for (let i = activeDarts.length - 1; i >= 0; i--) {
    const d = activeDarts[i];
    if (!d.landed) {
      d.t += dt;
      if (d.t < 0) continue;
      d.mesh.visible = true;
      const u = Math.min(1, d.t / d.duration);

      if (u < 1) {
        _pos.lerpVectors(d.start, d.end, u);
        _pos.y += Math.sin(u * Math.PI) * d.loft;
        d.mesh.position.copy(_pos);

        // Align dart cleanly along exact parabolic velocity tangent (+Z = tail, -Z = steel tip)
        _tangent.subVectors(d.end, d.start);
        _tangent.y += Math.PI * Math.cos(u * Math.PI) * d.loft;
        _lookTarget.copy(_pos).sub(_tangent);
        d.mesh.lookAt(_lookTarget);

        // Beat-1-coupled damped aerodynamic pitch/yaw fishtailing (dead-true on LOCKED IN, pronounced on SNATCHED)
        const aeroEnv = (1 - d.stability) * Math.exp(-u * 2.8);
        if (aeroEnv > 0.0005) {
          const aeroYaw = aeroEnv * Math.sin(u * 18 + d.flightPhase) * 0.48;
          const aeroPitch = aeroEnv * Math.sin(u * 18 + d.flightPhase + 1.25) * 0.32;
          d.mesh.rotateY(aeroYaw);
          d.mesh.rotateX(aeroPitch);
        }
        d.mesh.rotateZ(d.entryRoll - (1 - u) * d.flightSpin);
      } else {
        d.landed = true;
        d.wobbleT = 0;
        d.wobbleSettled = false;
        d.mesh.position.copy(d.end);
        d.mesh.rotation.set(d.entryPitch, d.entryYaw, d.entryRoll);
        if (d.wireTink) {
          // Real spider-wire elastic bounce-out: instant face recoil pop + sharp steel CLINK + sparks!
          d.mesh.position.z = 0.045;
          audio.playWireTink(true);
          spawnBurst(d.end.x, d.end.y, 'spark');
          onCameraKick(0.048);
        } else {
          audio.playThud(d.kind);
          // Sympathetic tungsten-flight clack & fresh tail-whip impulse when landing within 0.24 of an embedded dart
          let clacked = false;
          for (const other of activeDarts) {
            if (other === d || !other.landed || other.wireTink) continue;
            const dist = Math.hypot(d.end.x - other.end.x, d.end.y - other.end.y);
            if (dist < 0.24) {
              const prox = Math.max(0.35, 1 - dist / 0.24);
              const pushSign = (other.end.x - d.end.x) >= 0 ? 1 : -1;
              other.wobbleT = 0;
              other.wobbleSettled = false;
              other.wobbleAmp = Math.min(0.115, Math.max(other.wobbleAmp * 0.5, 0.048 + prox * 0.044));
              other.wobbleYawRatio = pushSign * (0.55 + prox * 0.30);
              other.wobbleRollRatio = -pushSign * (0.24 + prox * 0.14);
              d.wobbleAmp = Math.min(0.115, d.wobbleAmp + 0.012 * prox);
              if (!clacked) { audio.playFlightClack(); clacked = true; }
            }
          }
          spawnBurst(d.end.x, d.end.y, 'chalk');
          if (d.ringHex) {
            spawnShockwave(d.end.x, d.end.y, d.ringHex, d.ringScale || 2.6);
          } else if (d.kind === 'T' || d.kind === 'D' || d.kind === 'BULL') {
            const ringScale = d.kind === 'BULL' ? (d.clutch ? 3.5 : 3.2) : (d.clutch ? 2.7 : 2.3);
            spawnShockwave(d.end.x, d.end.y, d.kind === 'BULL' ? 0xffe494 : 0xf3cc7d, ringScale);
          }
          if (d.clutch) {
            if (typeof onClutchHitstop === 'function') onClutchHitstop(0.038);
            onCameraKick(0.074);
          } else {
            onCameraKick((getCurTension() > 0.35) ? 0.068 : (d.kind === 'T' || d.kind === 'BULL') ? 0.042 : 0.032);
          }
        }
        if (d.onLand) d.onLand();
      }
    } else if (d.wireTink) {
      // Snappy high-restitution steel-wire ricochet, brief upward pop & crisp tumble off-screen!
      d.pullAge += dt;
      const airDrag = Math.exp(-0.95 * dt);
      d.bVx *= airDrag;
      d.bVz *= airDrag;
      d.bVy -= 17.4 * dt;
      d.mesh.position.x += d.bVx * dt;
      d.mesh.position.y += d.bVy * dt;
      d.mesh.position.z += d.bVz * dt;
      d.mesh.rotation.x += d.bRx * dt;
      d.mesh.rotation.y += d.bRy * dt;
      d.mesh.rotation.z += d.bRz * dt;
      if (d.pullAge > 0.78 || d.mesh.position.y < -4.6 || d.mesh.position.z > 8.5) {
        dartPoolGroup.remove(d.mesh);
        disposeDartMesh(d.mesh);
        activeDarts.splice(i, 1);
      }
    } else {
      // High-speed slow-mo tip-pivot (z = 0) tail whip decaying cleanly over ~200ms with coupled yaw & roll settle
      if (!d.wobbleSettled) {
        d.wobbleT += dt;
        if (d.wobbleT >= 0.38) {
          d.wobbleSettled = true;
          d.mesh.rotation.set(d.entryPitch, d.entryYaw, d.entryRoll);
        } else {
          const env = Math.exp(-d.wobbleT * 13.5) * d.wobbleAmp;
          const pitchWhip = env * Math.sin(d.wobbleT * 68);
          const yawWhip = env * Math.sin(d.wobbleT * 61) * d.wobbleYawRatio;
          const rollSettle = env * Math.sin(d.wobbleT * 49) * d.wobbleRollRatio;
          d.mesh.rotation.x = d.entryPitch + pitchWhip;
          d.mesh.rotation.y = d.entryYaw + yawWhip;
          d.mesh.rotation.z = d.entryRoll + rollSettle;
        }
      }
      if (d.ephemeral) {
        d.pullAge += dt;
        if (d.pullAge > 0.65) {
          dartPoolGroup.remove(d.mesh);
          disposeDartMesh(d.mesh);
          activeDarts.splice(i, 1);
        }
      }
    }
  }
}

  return {
    activeDarts,
    dartPoolGroup,
    buildDartMesh,
    disposeDartMesh,
    clearDarts,
    throwDartTo,
    updateDarts,
  };
}

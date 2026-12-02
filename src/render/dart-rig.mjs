import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.min.js';
import { getDartSetSpec } from '../game/config.mjs?v=19';
import { getFlightPatternTexture } from './textures.mjs?v=19';
import { audio } from '../audio/mix.mjs?v=19';

export function createDartRig({
  scene,
  brassMat,
  getDartSetId = () => 'pub_brass',
  spawnBurst = () => {},
  spawnShockwave = () => {},
  getCurTension = () => 0,
  onCameraKick = () => {},
}) {
const activeDarts = [];
const dartPoolGroup = new THREE.Group();
scene.add(dartPoolGroup);

function buildDartMesh(accentHex = 0x8f231e) {
  const g = new THREE.Group();
  const isPlayerDart = accentHex === null || accentHex === undefined || accentHex === 0x8f231e;
  const spec = isPlayerDart ? getDartSetSpec(getDartSetId()) : null;
  const barrelHex = spec ? spec.barrelHex : 0x7b8088;
  const shaftHex = spec ? spec.stemHex : 0x1a1d22;
  const pTex = spec ? getFlightPatternTexture(spec.pattern, spec.flightHex, spec.trimHex) : null;
  const flightColor = pTex ? 0xffffff : (spec ? spec.flightHex : accentHex);
  const trimColor = spec ? spec.trimHex : 0xe6c47a;

  // Local +Z points back toward flight, tip is at z = 0 (so embedding at z=0 puts tip right into sisal!)
  const tipMat = new THREE.MeshStandardMaterial({ color: 0xbec5cc, roughness: 0.28, metalness: 0.88 });
  const barrelMat = new THREE.MeshStandardMaterial({
    color: barrelHex,
    roughness: spec && spec.id === 'black_tungsten' ? 0.44 : spec && spec.id === 'oxblood_gold' ? 0.26 : 0.36,
    metalness: 0.86,
  });
  const shaftMat = new THREE.MeshStandardMaterial({ color: shaftHex, roughness: 0.65, metalness: 0.15 });
  const flightMat = new THREE.MeshStandardMaterial({
    color: flightColor, map: pTex || null, roughness: 0.68, metalness: 0.06, side: THREE.DoubleSide,
  });

  // Steel point (-0.08 into sisal to +0.22) — zero cast shadows onto dartboard
  const tip = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.002, 0.30, 8), tipMat);
  tip.rotation.x = Math.PI / 2; tip.position.z = 0.07; tip.castShadow = false;
  g.add(tip);

  // Knurled tungsten barrel (+0.22 to +0.70)
  const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.026, 0.48, 12), barrelMat);
  barrel.rotation.x = Math.PI / 2; barrel.position.z = 0.45; barrel.castShadow = false;
  g.add(barrel);

  // Brass grip rings on barrel
  [0.36, 0.46, 0.56].forEach(z => {
    const r = new THREE.Mesh(new THREE.TorusGeometry(0.032, 0.005, 6, 14), brassMat);
    r.position.z = z;
    g.add(r);
  });

  // Stem (+0.69 to +1.12)
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.018, 0.44, 8), shaftMat);
  stem.rotation.x = Math.PI / 2; stem.position.z = 0.90; stem.castShadow = false;
  g.add(stem);

  // Brass shaft collar ring where flight seats into stem
  const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.021, 0.017, 0.055, 10), brassMat);
  collar.rotation.x = Math.PI / 2; collar.position.z = 1.03; collar.castShadow = false;
  g.add(collar);

  // 4-Vane Cross Flights (+1.03 to +1.46): pre-rotate fin geometry onto +Z axis BEFORE radial fan so all 4 vanes form a true 90° cross!
  const fShape = new THREE.Shape();
  fShape.moveTo(0.004, 0);
  fShape.lineTo(0.115, 0.085);
  fShape.quadraticCurveTo(0.142, 0.22, 0.132, 0.35);
  fShape.lineTo(0.025, 0.43);
  fShape.lineTo(0.004, 0.43);
  fShape.closePath();
  const fGeo = new THREE.ShapeGeometry(fShape);
  // Normalize UVs cleanly onto [0..1] so procedural leopard/stripe/chevron textures look crisp on every vane!
  const fPos = fGeo.attributes.position;
  const fUv = fGeo.attributes.uv;
  for (let i = 0; i < fPos.count; i++) {
    fUv.setXY(i, Math.min(1, Math.max(0, fPos.getX(i) / 0.145)), Math.min(1, Math.max(0, fPos.getY(i) / 0.43)));
  }
  fUv.needsUpdate = true;
  fGeo.rotateX(Math.PI / 2); // maps local Y -> +Z along dart shaft, local X -> radial fin width!

  const flightTrimMat = new THREE.MeshStandardMaterial({ color: trimColor, roughness: 0.46, metalness: 0.35, side: THREE.DoubleSide });
  const trimShape = new THREE.Shape();
  trimShape.moveTo(0.006, 0.34);
  trimShape.lineTo(0.130, 0.34);
  trimShape.lineTo(0.124, 0.365);
  trimShape.lineTo(0.006, 0.365);
  trimShape.closePath();
  const trimGeo = new THREE.ShapeGeometry(trimShape);
  trimGeo.rotateX(Math.PI / 2);

  for (let k = 0; k < 4; k++) {
    const ang = k * (Math.PI / 2);
    const vane = new THREE.Mesh(fGeo, flightMat);
    vane.rotation.z = ang;
    vane.position.z = 1.03;
    vane.castShadow = false;
    g.add(vane);

    const stripe = new THREE.Mesh(trimGeo, flightTrimMat);
    stripe.rotation.z = ang;
    stripe.position.z = 1.03;
    stripe.castShadow = false;
    g.add(stripe);
  }
  return g;
}

function disposeDartMesh(grp) {
  grp.traverse(obj => {
    if (obj.geometry) obj.geometry.dispose();
    if (obj.material && obj.material !== brassMat) obj.material.dispose();
  });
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

function throwDartTo(x, y, { kind = 'S', accent = 0x8f231e, delay = 0, onLand = null, wireTink = false, ephemeral = false, ringHex = null, ringScale = 2.4 } = {}) {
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

  const mesh = buildDartMesh(accent);
  const start = new THREE.Vector3(x * 0.35 + (Math.random() - 0.5) * 0.45, -1.55, 6.2);
  const end = new THREE.Vector3(x, y, 0.0);
  mesh.position.copy(start);
  mesh.visible = delay <= 0;
  dartPoolGroup.add(mesh);

  const entryPitch = -0.10 - Math.random() * 0.07; // slight realistic tail-up pub throw angle
  const entryYaw = (Math.random() - 0.5) * 0.07;

  const dart = {
    mesh, start, end, t: -delay, duration: 0.26,
    landed: false, wobbleT: 0, entryPitch, entryYaw,
    kind, wireTink, onLand, ringHex, ringScale,
    ephemeral: isEphemeral,
    pullAge: 0,
    bVx: (Math.random() - 0.5) * 2.6 + (x >= 0 ? 0.45 : -0.45),
    bVy: 1.55 + Math.random() * 0.85,
    bVz: 3.1 + Math.random() * 1.0,
    bRx: 7.5 + Math.random() * 4.5,
    bRy: (Math.random() - 0.5) * 6.5,
    bRz: (Math.random() - 0.5) * 8.0,
  };
  activeDarts.push(dart);
  return dart;
}

function updateDarts(dt) {
  for (let i = activeDarts.length - 1; i >= 0; i--) {
    const d = activeDarts[i];
    if (!d.landed) {
      d.t += dt;
      if (d.t < 0) continue;
      d.mesh.visible = true;
      const u = Math.min(1, d.t / d.duration);
      const pos = new THREE.Vector3().lerpVectors(d.start, d.end, u);
      pos.y += Math.sin(u * Math.PI) * 0.58; // realistic parabolic loft
      d.mesh.position.copy(pos);
      const uNext = Math.min(1, u + 0.04);
      const next = new THREE.Vector3().lerpVectors(d.start, d.end, uNext);
      next.y += Math.sin(uNext * Math.PI) * 0.58;
      d.mesh.lookAt(pos.clone().sub(next.clone().sub(pos)));

      if (u >= 1) {
        d.landed = true;
        d.mesh.position.copy(d.end);
        d.mesh.rotation.set(d.entryPitch, d.entryYaw, Math.random() * Math.PI);
        if (d.wireTink) {
          // Real spider-wire bounce-out: sharp steel CLINK + sparks + instant ricochet!
          audio.playWireTink(true);
          spawnBurst(d.end.x, d.end.y, 'spark');
          onCameraKick(0.042);
        } else {
          audio.playThud(d.kind);
          // Flight/barrel grouping clack + sympathetic wobble when landing close to an existing dart!
          let clacked = false;
          for (const other of activeDarts) {
            if (other === d || !other.landed || other.wireTink) continue;
            const dist = Math.hypot(d.end.x - other.end.x, d.end.y - other.end.y);
            if (dist < 0.23) {
              other.wobbleT = 0.04; // sympathetic tungsten-flight nudge!
              if (!clacked) { audio.playFlightClack(); clacked = true; }
            }
          }
          spawnBurst(d.end.x, d.end.y, 'chalk');
          if (d.ringHex) {
            spawnShockwave(d.end.x, d.end.y, d.ringHex, d.ringScale || 2.6);
          } else if (d.kind === 'T' || d.kind === 'D' || d.kind === 'BULL') {
            spawnShockwave(d.end.x, d.end.y, d.kind === 'BULL' ? 0xffe494 : 0xf3cc7d, d.kind === 'BULL' ? 3.2 : 2.3);
          }
          onCameraKick((getCurTension() > 0.35) ? 0.068 : (d.kind === 'T' || d.kind === 'BULL') ? 0.042 : 0.032);
        }
        if (d.onLand) d.onLand();
      }
    } else if (d.wireTink) {
      // Instant live spider-wire ricochet & tumble down to the pub floor!
      d.pullAge += dt;
      d.bVy -= 13.8 * dt;
      d.mesh.position.x += d.bVx * dt;
      d.mesh.position.y += d.bVy * dt;
      d.mesh.position.z += d.bVz * dt;
      d.mesh.rotation.x += d.bRx * dt;
      d.mesh.rotation.y += d.bRy * dt;
      d.mesh.rotation.z += d.bRz * dt;
      if (d.pullAge > 0.78 || d.mesh.position.y < -4.6) {
        dartPoolGroup.remove(d.mesh);
        disposeDartMesh(d.mesh);
        activeDarts.splice(i, 1);
      }
    } else {
      if (d.wobbleT < 0.56) {
        d.wobbleT += dt;
        const damp = Math.exp(-d.wobbleT * 9.5) * Math.sin(d.wobbleT * 54) * 0.072;
        d.mesh.rotation.x = d.entryPitch + damp;
        d.mesh.rotation.y = d.entryYaw + damp * 0.65;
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

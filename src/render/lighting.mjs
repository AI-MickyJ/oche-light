import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.min.js';

/**
 * Stage 2.5 Venue Mood definitions & Procedural Pub PMREM Lighting Controller.
 * Zero extra CDN dependencies — uses Three.js r160 built-in PMREMGenerator,
 * 4 purposeful real-time lights, and 1 lightweight animated stage-atmosphere shader
 * behind the cabinet so all 4 Venue Moods feel unmistakably distinct while keeping
 * the dartboard & both Welsh chalk slates razor-crisp and <=55 draw calls.
 */
export const VENUE_MOODS = {
  boozer: {
    id: 'boozer',
    name: 'East End Boozer',
    subtitle: 'Friday Night · 2700K Candlelit Snug',
    bgHex: 0x110c09,
    fogDensity: 0.034,
    exposure: 1.18,
    hemiSky: 0xd0a97c,
    hemiGround: 0x221610,
    hemiInt: 0.94,
    spotColor: 0xffe2b4,
    spotInt: 38.0,
    lowerColor: 0xffe4bc,
    lowerInt: 19.5,
    rimColor: 0x7c9eb2,
    rimInt: 0.95,
    rimPos: [-5.8, 2.2, 3.6],
    brickColor: 0xffffff,
    brickEmissive: 0x0b0502,
    lampShadeColor: 0x18522e,
    lampBulbColor: 0xffe6ad,
    lampConeColor: 0xffd07a,
    lampConeBase: 0.125,
    dustColor: 0xf7dfaf,
    glassTint: 0xffd291,
    glassOpacity: 0.90,
    backdropMode: 0, // 0 = off (classic cozy pub)
    backdropIntensity: 0.0,
    shadowTint: [0.95, 0.92, 0.90],
    warmTint: [1.04, 1.01, 0.95],
    haloColor: [0.048, 0.030, 0.007],
    pmrem: {
      roomBg: 0x160e09,
      topLamp: 0xffe0a4,
      windowL: 0xffa847,
      windowR: 0xff9f3d,
      barBack: 0x6b3a1b,
      coolAccent: 0x3b5368,
    },
  },
  sunday: {
    id: 'sunday',
    name: 'Sunday Local',
    subtitle: 'Golden Hour · Sunbeams & Honey Warmth',
    bgHex: 0x25190e,
    fogDensity: 0.022,
    exposure: 1.28,
    hemiSky: 0xffe0aa,
    hemiGround: 0x452b16,
    hemiInt: 1.32,
    spotColor: 0xffefc8,
    spotInt: 35.0,
    lowerColor: 0xffe6bd,
    lowerInt: 21.0,
    rimColor: 0xffc668,
    rimInt: 1.85,
    rimPos: [-6.6, 3.6, 3.2],
    brickColor: 0xffe8c6,
    brickEmissive: 0x2b1808,
    lampShadeColor: 0x21693d,
    lampBulbColor: 0xfff4d0,
    lampConeColor: 0xffe49e,
    lampConeBase: 0.115,
    dustColor: 0xfff0bc,
    glassTint: 0xfff2ba,
    glassOpacity: 1.0,
    backdropMode: 1, // 1 = bold diagonal afternoon sunbeams from left window!
    backdropIntensity: 0.36,
    shadowTint: [1.04, 0.96, 0.85],
    warmTint: [1.09, 1.03, 0.91],
    haloColor: [0.068, 0.044, 0.011],
    pmrem: {
      roomBg: 0x2c1d10,
      topLamp: 0xfff2c6,
      windowL: 0xffe084,
      windowR: 0xffc468,
      barBack: 0x9c5d2c,
      coolAccent: 0x8a6a42,
    },
  },
  league: {
    id: 'league',
    name: 'County League Night',
    subtitle: 'Emerald & Brass · Club Match Hall',
    bgHex: 0x071a13,
    fogDensity: 0.028,
    exposure: 1.22,
    hemiSky: 0x9ef0c8,
    hemiGround: 0x10281d,
    hemiInt: 1.08,
    spotColor: 0xfff6e4,
    spotInt: 42.0,
    lowerColor: 0xfff0da,
    lowerInt: 20.5,
    rimColor: 0x3de09a,
    rimInt: 1.65,
    rimPos: [-5.4, 2.6, 3.8],
    brickColor: 0x8cdbb4,
    brickEmissive: 0x08281a,
    lampShadeColor: 0x0d7a42,
    lampBulbColor: 0xfff8e6,
    lampConeColor: 0xdff7d4,
    lampConeBase: 0.135,
    dustColor: 0xc2f7dc,
    glassTint: 0xa6ffd4,
    glassOpacity: 0.96,
    backdropMode: 2, // 2 = crisp emerald & brass championship club uplights!
    backdropIntensity: 0.36,
    shadowTint: [0.85, 1.03, 0.94],
    warmTint: [1.00, 1.04, 0.97],
    haloColor: [0.020, 0.058, 0.036],
    pmrem: {
      roomBg: 0x0a2218,
      topLamp: 0xfff8e6,
      windowL: 0x45e096,
      windowR: 0xf4cd74,
      barBack: 0x1c543a,
      coolAccent: 0x2d8a62,
    },
  },
  ally_pally: {
    id: 'ally_pally',
    name: 'Ally Pally Finals',
    subtitle: 'PDC World Stage · Sweeping Arena Beams',
    bgHex: 0x060b1f,
    fogDensity: 0.026,
    exposure: 1.24,
    hemiSky: 0x8ab4ff,
    hemiGround: 0x101433,
    hemiInt: 1.08,
    spotColor: 0xfffaf0,
    spotInt: 45.0,
    lowerColor: 0xfff4e0,
    lowerInt: 20.5,
    rimColor: 0x4a8cff,
    rimInt: 2.15,
    rimPos: [-6.0, 2.8, 3.6],
    brickColor: 0x6b95f0,
    brickEmissive: 0x0c1b45,
    lampShadeColor: 0x124494,
    lampBulbColor: 0xfffbf2,
    lampConeColor: 0xffdf94,
    lampConeBase: 0.165,
    dustColor: 0xffdf80,
    glassTint: 0xaad4ff,
    glassOpacity: 0.98,
    backdropMode: 3, // 3 = sweeping electric royal-blue & championship-gold Ally Pally beams!
    backdropIntensity: 0.48,
    shadowTint: [0.82, 0.90, 1.15],
    warmTint: [1.04, 1.02, 0.99],
    haloColor: [0.036, 0.046, 0.088],
    pmrem: {
      roomBg: 0x081230,
      topLamp: 0xfff9ea,
      windowL: 0x4b8eff,
      windowR: 0xffc84d,
      barBack: 0x1f3670,
      coolAccent: 0x3b76f6,
    },
  },
};

export const VENUE_MOOD_ORDER = ['boozer', 'sunday', 'league', 'ally_pally'];

function buildPubPMREM(renderer, pmremSpec) {
  const pmremGen = new THREE.PMREMGenerator(renderer);
  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color(pmremSpec.roomBg);

  const addPanel = (colorHex, w, h, pos, rot) => {
    const geo = new THREE.PlaneGeometry(w, h);
    const mat = new THREE.MeshBasicMaterial({ color: colorHex, side: THREE.DoubleSide });
    const m = new THREE.Mesh(geo, mat);
    m.position.set(pos[0], pos[1], pos[2]);
    m.rotation.set(rot[0], rot[1], rot[2]);
    envScene.add(m);
    return { geo, mat };
  };

  const disposables = [
    addPanel(pmremSpec.topLamp, 9.0, 3.2, [0, 7.5, 4.0], [Math.PI / 2.6, 0, 0]),
    addPanel(pmremSpec.windowL, 4.5, 8.0, [-9.0, 1.5, 3.5], [0, Math.PI / 2.2, 0]),
    addPanel(pmremSpec.windowR, 4.5, 8.0, [9.0, 1.5, 3.5], [0, -Math.PI / 2.2, 0]),
    addPanel(pmremSpec.barBack, 14.0, 6.5, [0, -0.5, 10.0], [0, Math.PI, 0]),
    addPanel(pmremSpec.coolAccent, 8.0, 4.0, [-6.5, 5.5, -5.0], [Math.PI / 4, Math.PI / 4, 0]),
  ];

  const rt = pmremGen.fromScene(envScene, 0.038);
  for (const d of disposables) {
    d.geo.dispose();
    d.mat.dispose();
  }
  pmremGen.dispose();
  return rt;
}

export function createPubLightingRig({
  renderer,
  scene,
  postMat,
  brickWall,
  lampShade,
  lampBulb,
  lampConeMat,
  dustMat,
  pubGlassMat,
}) {
  // 4 Purposeful Real-Time Lights paired with baked PubPMREM IBL
  const hemiLight = new THREE.HemisphereLight(0xd0a97c, 0x221610, 0.94);
  scene.add(hemiLight);

  const mainSpot = new THREE.SpotLight(0xffe2b4, 38.0, 24, Math.PI / 1.82, 0.92, 0.85);
  mainSpot.position.set(0.0, 3.30, 3.65);
  mainSpot.target.position.set(0.0, -0.10, 0);
  mainSpot.castShadow = true;
  mainSpot.shadow.mapSize.set(1024, 1024);
  mainSpot.shadow.bias = -0.0012;
  mainSpot.shadow.normalBias = 0.042;
  mainSpot.shadow.camera.near = 1.5;
  mainSpot.shadow.camera.far = 11.5;
  scene.add(mainSpot);
  scene.add(mainSpot.target);

  const boardLowerFill = new THREE.PointLight(0xffe4bc, 19.5, 15.5, 1.08);
  boardLowerFill.position.set(0.0, -1.55, 4.15);
  scene.add(boardLowerFill);

  const moodRimLight = new THREE.DirectionalLight(0x7c9eb2, 0.95);
  moodRimLight.position.set(-5.8, 2.2, 3.6);
  scene.add(moodRimLight);

  // Single lightweight animated stage-atmosphere backdrop plane behind the cabinet (z = -1.04)
  // Mode 1: Sunday Golden Sunbeams | Mode 2: County League Emerald Uplights | Mode 3: Ally Pally Sweeping Arena Searchlights!
  const stageBackdropMat = new THREE.ShaderMaterial({
    uniforms: {
      uMode: { value: 0.0 },
      uIntensity: { value: 0.0 },
      uTime: { value: 0.0 },
      uFlow: { value: 0.0 },
    },
    vertexShader: `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      precision highp float;
      uniform float uMode;
      uniform float uIntensity;
      uniform float uTime;
      uniform float uFlow;
      varying vec2 vUv;

      float beamCone(vec2 uv, vec2 origin, float angle, float width) {
        vec2 d = uv - origin;
        float dist = length(d);
        vec2 dir = vec2(cos(angle), sin(angle));
        float proj = dot(d, dir);
        if (proj < 0.0) return 0.0;
        float perp = abs(d.x * (-dir.y) + d.y * dir.x);
        float cone = exp(-pow(perp / (width * (0.14 + proj * 0.62)), 2.0));
        float atten = smoothstep(1.35, 0.08, dist) * smoothstep(0.0, 0.09, proj);
        return cone * atten;
      }

      void main() {
        vec3 col = vec3(0.0);
        float alpha = 0.0;

        if (uMode > 0.5 && uMode < 1.5) {
          // SUNDAY LOCAL: Warm diagonal afternoon golden-hour sunbeams slicing from left leaded window!
          float drift = sin(uTime * 0.35) * 0.012;
          float b1 = beamCone(vUv, vec2(0.08, 0.94), -0.68 + drift, 0.19);
          float b2 = beamCone(vUv, vec2(0.14, 0.80), -0.64 - drift, 0.16) * 0.82;
          float b3 = beamCone(vUv, vec2(0.04, 0.66), -0.62 + drift * 0.6, 0.14) * 0.62;
          float warmWash = exp(-length((vUv - vec2(0.18, 0.58)) * vec2(1.4, 1.2)) * 2.2) * 0.45;
          float sum = (b1 + b2 + b3 + warmWash) * uIntensity * (1.0 + uFlow * 0.25);
          col = mix(vec3(1.0, 0.72, 0.30), vec3(1.0, 0.92, 0.66), clamp(b1 + b2, 0.0, 1.0));
          alpha = clamp(sum, 0.0, 0.62);
        } else if (uMode > 1.5 && uMode < 2.5) {
          // COUNTY LEAGUE NIGHT: Crisp emerald & brass tournament uplights flanking the cabinet!
          float sway = sin(uTime * 0.45) * 0.05;
          float uL = beamCone(vUv, vec2(0.17, 0.04), 1.38 + sway, 0.20);
          float uR = beamCone(vUv, vec2(0.83, 0.04), 1.76 - sway, 0.20);
          float halo = exp(-pow(length((vUv - vec2(0.5, 0.52)) * vec2(1.2, 1.6)), 2.0) * 4.5) * 0.35;
          col = vec3(0.18, 0.88, 0.54) * (uL + uR) + vec3(0.95, 0.78, 0.36) * halo;
          alpha = clamp((uL + uR + halo) * uIntensity * (1.0 + uFlow * 0.25), 0.0, 0.52);
        } else if (uMode > 2.5) {
          // ALLY PALLY FINALS: Sweeping electric royal-blue & championship-gold theatre searchlights!
          // Positioned cleanly across the visible upper truss & flanking arena wings so beams crisscross unmistakably above & beside the cabinet!
          float s1 = sin(uTime * 0.58) * 0.22;
          float s2 = cos(uTime * 0.44 + 0.9) * 0.19;
          // Crisscrossing upper-truss searchlights fanning across the visible top theatre wall & flanks
          float blueTopL = beamCone(vUv, vec2(0.06, 0.98), -0.34 + s1, 0.14);
          float blueTopR = beamCone(vUv, vec2(0.94, 0.98), -2.80 - s1, 0.14);
          float goldTopL = beamCone(vUv, vec2(0.24, 1.00), -0.58 - s2, 0.11) * 0.92;
          float goldTopR = beamCone(vUv, vec2(0.76, 1.00), -2.56 + s2, 0.11) * 0.92;
          // Lower arena uplight sweeps visible along far-left/right wings & under cabinet
          float blueBotL = beamCone(vUv, vec2(0.08, 0.04), 1.38 + s2 * 0.6, 0.15) * 0.78;
          float blueBotR = beamCone(vUv, vec2(0.92, 0.04), 1.76 - s2 * 0.6, 0.15) * 0.78;
          float goldFloor = (beamCone(vUv, vec2(0.26, 0.02), 1.50, 0.16) + beamCone(vUv, vec2(0.74, 0.02), 1.64, 0.16)) * 0.48;
          // Electric sapphire theatre crown wash behind upper wall (restrained so top stays rich royal-navy, never pale sky!)
          float topGlow = exp(-pow((vUv.y - 0.92) * 4.2, 2.0)) * 0.16;
          vec3 royalBlue = vec3(0.18, 0.46, 0.98);
          vec3 champGold = vec3(1.0, 0.76, 0.24);
          col = royalBlue * (blueTopL + blueTopR + blueBotL + blueBotR + topGlow) + champGold * (goldTopL + goldTopR + goldFloor);
          float energy = (blueTopL + blueTopR + goldTopL + goldTopR + blueBotL + blueBotR + goldFloor + topGlow * 0.5) * uIntensity * (1.0 + uFlow * 0.28);
          alpha = clamp(energy, 0.0, 0.68);
        }

        gl_FragColor = vec4(col, alpha);
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
  });
  const stageBackdropMesh = new THREE.Mesh(new THREE.PlaneGeometry(22.0, 12.6), stageBackdropMat);
  stageBackdropMesh.position.set(0.35, 0.15, -0.96);
  stageBackdropMesh.renderOrder = 1;
  stageBackdropMesh.visible = false;
  scene.add(stageBackdropMesh);

  const pmremCache = new Map();
  let activeMoodId = 'boozer';

  function applyMood(moodId = 'boozer') {
    const mood = VENUE_MOODS[moodId] || VENUE_MOODS.boozer;
    activeMoodId = mood.id;

    let envRT = pmremCache.get(mood.id);
    if (!envRT) {
      try {
        envRT = buildPubPMREM(renderer, mood.pmrem);
        pmremCache.set(mood.id, envRT);
      } catch (_) {
        envRT = null;
      }
    }
    scene.environment = envRT ? envRT.texture : null;
    scene.background.setHex(mood.bgHex);
    if (scene.fog) {
      scene.fog.color.setHex(mood.bgHex);
      scene.fog.density = mood.fogDensity;
    }
    renderer.toneMappingExposure = mood.exposure;

    hemiLight.color.setHex(mood.hemiSky);
    hemiLight.groundColor.setHex(mood.hemiGround);
    hemiLight.intensity = mood.hemiInt;

    mainSpot.color.setHex(mood.spotColor);
    boardLowerFill.color.setHex(mood.lowerColor);

    moodRimLight.color.setHex(mood.rimColor);
    moodRimLight.intensity = mood.rimInt;
    moodRimLight.position.set(mood.rimPos[0], mood.rimPos[1], mood.rimPos[2]);

    if (brickWall && brickWall.material) {
      brickWall.material.color.setHex(mood.brickColor);
      if (brickWall.material.emissive) brickWall.material.emissive.setHex(mood.brickEmissive);
    }
    if (lampShade && lampShade.material) lampShade.material.color.setHex(mood.lampShadeColor);
    if (lampBulb && lampBulb.material) lampBulb.material.color.setHex(mood.lampBulbColor);
    if (lampConeMat && lampConeMat.uniforms) lampConeMat.uniforms.uColor.value.setHex(mood.lampConeColor);
    if (dustMat) dustMat.color.setHex(mood.dustColor);
    if (pubGlassMat) {
      pubGlassMat.color.setHex(mood.glassTint);
      pubGlassMat.opacity = mood.glassOpacity;
    }

    stageBackdropMat.uniforms.uMode.value = mood.backdropMode;
    stageBackdropMat.uniforms.uIntensity.value = mood.backdropIntensity;
    stageBackdropMesh.visible = mood.backdropMode > 0;

    if (postMat && postMat.uniforms) {
      if (postMat.uniforms.uMoodShadowTint) postMat.uniforms.uMoodShadowTint.value.set(...mood.shadowTint);
      if (postMat.uniforms.uMoodWarmTint) postMat.uniforms.uMoodWarmTint.value.set(...mood.warmTint);
      if (postMat.uniforms.uMoodHaloColor) postMat.uniforms.uMoodHaloColor.value.set(...mood.haloColor);
    }
    return mood;
  }

  function updateDynamic({ flowBoost = 0, curTension = 0, zSurge = 0, flicker = 1, clockSec = 0 }) {
    const mood = VENUE_MOODS[activeMoodId] || VENUE_MOODS.boozer;
    mainSpot.intensity = (mood.spotInt + flowBoost * 8.5 + curTension * 10.5 + zSurge * 13.0) * flicker;
    boardLowerFill.intensity = mood.lowerInt + flowBoost * 3.5 + curTension * 2.2 + zSurge * 4.5;
    if (lampConeMat && lampConeMat.uniforms) {
      lampConeMat.uniforms.uIntensity.value = (mood.lampConeBase + flowBoost * 0.065 + curTension * 0.075 + zSurge * 0.11) * flicker;
    }
    if (dustMat) {
      dustMat.opacity = 0.36 + flowBoost * 0.28 + curTension * 0.16 + zSurge * 0.24;
      dustMat.size = 0.038 + flowBoost * 0.012 + zSurge * 0.014;
    }
    if (stageBackdropMesh.visible) {
      stageBackdropMat.uniforms.uTime.value = clockSec;
      stageBackdropMat.uniforms.uFlow.value = Math.min(1.5, flowBoost + curTension * 0.5 + zSurge * 0.8);
    }
  }

  function rebuildPMREM() {
    for (const rt of pmremCache.values()) {
      try { rt.dispose(); } catch (_) {}
    }
    pmremCache.clear();
    scene.environment = null;
    applyMood(activeMoodId);
  }

  applyMood('boozer');

  return {
    hemiLight,
    mainSpot,
    boardLowerFill,
    moodRimLight,
    applyMood,
    rebuildPMREM,
    updateDynamic,
    getActiveMoodId: () => activeMoodId,
  };
}

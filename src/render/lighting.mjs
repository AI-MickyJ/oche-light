import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.min.js';

/**
 * Stage 2 Venue Mood definitions & Procedural Pub PMREM Lighting Controller.
 * Zero extra CDN dependencies — uses Three.js r160 built-in PMREMGenerator
 * and consolidates 9 real-time lights into 4 purposeful lights + baked pub IBL.
 */
export const VENUE_MOODS = {
  boozer: {
    id: 'boozer',
    name: 'East End Boozer',
    subtitle: 'Friday Night · 2700K Tungsten',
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
    lampShadeColor: 0x18522e,
    lampBulbColor: 0xffe6ad,
    lampConeColor: 0xffd07a,
    lampConeBase: 0.125,
    dustColor: 0xf7dfaf,
    glassTint: 0xffd291,
    glassOpacity: 0.88,
    sunbeamOpacity: 0.0,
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
    subtitle: 'Golden Hour · Sunlit Leaded Glass',
    bgHex: 0x1a130d,
    fogDensity: 0.026,
    exposure: 1.24,
    hemiSky: 0xe6c79a,
    hemiGround: 0x2f1e13,
    hemiInt: 1.12,
    spotColor: 0xffebc6,
    spotInt: 35.0,
    lowerColor: 0xffe6be,
    lowerInt: 20.0,
    rimColor: 0xffbe63,
    rimInt: 1.45,
    rimPos: [-6.4, 3.4, 3.2],
    lampShadeColor: 0x1f5f37,
    lampBulbColor: 0xfff0c8,
    lampConeColor: 0xffdf99,
    lampConeBase: 0.105,
    dustColor: 0xffe9b5,
    glassTint: 0xffe6aa,
    glassOpacity: 0.98,
    sunbeamOpacity: 0.14,
    shadowTint: [0.99, 0.94, 0.88],
    warmTint: [1.06, 1.02, 0.93],
    haloColor: [0.056, 0.036, 0.009],
    pmrem: {
      roomBg: 0x24180f,
      topLamp: 0xfff0c2,
      windowL: 0xffd578,
      windowR: 0xffbe63,
      barBack: 0x875029,
      coolAccent: 0x70583c,
    },
  },
  league: {
    id: 'league',
    name: 'County League Night',
    subtitle: 'Crisp Match Oche · Emerald & Brass',
    bgHex: 0x0c1411,
    fogDensity: 0.030,
    exposure: 1.20,
    hemiSky: 0xb8d4c4,
    hemiGround: 0x161d19,
    hemiInt: 0.98,
    spotColor: 0xfff3de,
    spotInt: 41.0,
    lowerColor: 0xfff0d8,
    lowerInt: 20.0,
    rimColor: 0x4fb890,
    rimInt: 1.15,
    rimPos: [-5.4, 2.4, 3.8],
    lampShadeColor: 0x135c36,
    lampBulbColor: 0xfff6e2,
    lampConeColor: 0xf4e8c4,
    lampConeBase: 0.12,
    dustColor: 0xe6f2dc,
    glassTint: 0xb6e0c2,
    glassOpacity: 0.72,
    sunbeamOpacity: 0.0,
    shadowTint: [0.91, 0.97, 0.94],
    warmTint: [1.02, 1.03, 0.99],
    haloColor: [0.025, 0.045, 0.030],
    pmrem: {
      roomBg: 0x0f1a16,
      topLamp: 0xfff6e3,
      windowL: 0x67c496,
      windowR: 0xf0c975,
      barBack: 0x264839,
      coolAccent: 0x3b6e5c,
    },
  },
  ally_pally: {
    id: 'ally_pally',
    name: 'Ally Pally Finals',
    subtitle: 'Championship Stage · Sapphire & Gold',
    bgHex: 0x090d19,
    fogDensity: 0.032,
    exposure: 1.22,
    hemiSky: 0x9ab4de,
    hemiGround: 0x141322,
    hemiInt: 0.94,
    spotColor: 0xfff8ee,
    spotInt: 43.0,
    lowerColor: 0xfff2dc,
    lowerInt: 20.0,
    rimColor: 0x5c88e6,
    rimInt: 1.45,
    rimPos: [-6.0, 2.8, 3.6],
    lampShadeColor: 0x14335c,
    lampBulbColor: 0xfff9ec,
    lampConeColor: 0xffe4a8,
    lampConeBase: 0.145,
    dustColor: 0xffdf8c,
    glassTint: 0x7ba4f0,
    glassOpacity: 0.76,
    sunbeamOpacity: 0.0,
    shadowTint: [0.89, 0.93, 1.04],
    warmTint: [1.04, 1.02, 0.97],
    haloColor: [0.044, 0.034, 0.012],
    pmrem: {
      roomBg: 0x0c1224,
      topLamp: 0xfff8e6,
      windowL: 0x5d8df2,
      windowR: 0xf2c15a,
      barBack: 0x24345c,
      coolAccent: 0x4266b8,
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
    // Bright overhead tungsten oche lamp reflection bar (makes horizontal brass trims & dart barrels gleam!)
    addPanel(pmremSpec.topLamp, 9.0, 3.2, [0, 7.5, 4.0], [Math.PI / 2.6, 0, 0]),
    // Warm left & right leaded pub-window reflection strips (sculpts vertical edges of dart barrels, hinges & lamp shade!)
    addPanel(pmremSpec.windowL, 4.5, 8.0, [-9.0, 1.5, 3.5], [0, Math.PI / 2.2, 0]),
    addPanel(pmremSpec.windowR, 4.5, 8.0, [9.0, 1.5, 3.5], [0, -Math.PI / 2.2, 0]),
    // Warm back-bar mahogany & amber bottle bounce behind the viewer
    addPanel(pmremSpec.barBack, 14.0, 6.5, [0, -0.5, 10.0], [0, Math.PI, 0]),
    // Subtle contrasting top-side rim panel (cool London dusk or championship sapphire)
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
  lampShade,
  lampBulb,
  lampConeMat,
  dustMat,
  pubGlassMat,
}) {
  // 4 Purposeful Real-Time Lights (down from 9!) paired with baked PubPMREM IBL
  const hemiLight = new THREE.HemisphereLight(0xd0a97c, 0x221610, 0.92);
  scene.add(hemiLight);

  const mainSpot = new THREE.SpotLight(0xffe2b4, 38.0, 24, Math.PI / 1.82, 0.92, 0.85);
  mainSpot.position.set(0.0, 3.30, 3.65);
  mainSpot.target.position.set(0.0, -0.10, 0);
  mainSpot.castShadow = true;
  mainSpot.shadow.mapSize.set(1024, 1024);
  mainSpot.shadow.bias = -0.0005;
  mainSpot.shadow.camera.near = 1.0;
  mainSpot.shadow.camera.far = 14;
  scene.add(mainSpot);
  scene.add(mainSpot.target);

  const boardLowerFill = new THREE.PointLight(0xffe4bc, 24.0, 15.5, 1.08);
  boardLowerFill.position.set(0.0, -1.55, 4.15);
  scene.add(boardLowerFill);

  const moodRimLight = new THREE.DirectionalLight(0x7c9eb2, 0.95);
  moodRimLight.position.set(-5.8, 2.2, 3.6);
  scene.add(moodRimLight);

  // Golden-Hour Sunbeam Shaft (1 lightweight additive mesh, visible strictly on 'sunday' mood!)
  const sunbeamMat = new THREE.ShaderMaterial({
    uniforms: {
      uColor: { value: new THREE.Color(0xffd27a) },
      uOpacity: { value: 0.0 },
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
      uniform vec3 uColor;
      uniform float uOpacity;
      varying vec2 vUv;
      void main() {
        float beamA = exp(-pow((vUv.x - 0.36) * 4.4, 2.0));
        float beamB = exp(-pow((vUv.x - 0.64) * 5.2, 2.0)) * 0.72;
        float fadeY = smoothstep(0.0, 0.35, vUv.y) * smoothstep(1.0, 0.80, vUv.y);
        float alpha = (beamA + beamB) * fadeY * uOpacity;
        gl_FragColor = vec4(uColor, alpha);
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
  });
  const sunbeamMesh = new THREE.Mesh(new THREE.PlaneGeometry(5.8, 7.6), sunbeamMat);
  sunbeamMesh.position.set(-4.35, 1.05, 0.55);
  sunbeamMesh.rotation.z = -0.44;
  sunbeamMesh.renderOrder = 1;
  sunbeamMesh.visible = false;
  scene.add(sunbeamMesh);

  const pmremCache = new Map();
  let activeMoodId = 'boozer';

  function applyMood(moodId = 'boozer') {
    const mood = VENUE_MOODS[moodId] || VENUE_MOODS.boozer;
    activeMoodId = mood.id;

    // Cache prefiltered PMREM per mood (zero runtime rebuild on repeat visits!)
    let envRT = pmremCache.get(mood.id);
    if (!envRT) {
      envRT = buildPubPMREM(renderer, mood.pmrem);
      pmremCache.set(mood.id, envRT);
    }
    scene.environment = envRT.texture;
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

    if (lampShade && lampShade.material) lampShade.material.color.setHex(mood.lampShadeColor);
    if (lampBulb && lampBulb.material) lampBulb.material.color.setHex(mood.lampBulbColor);
    if (lampConeMat && lampConeMat.uniforms) lampConeMat.uniforms.uColor.value.setHex(mood.lampConeColor);
    if (dustMat) dustMat.color.setHex(mood.dustColor);
    if (pubGlassMat) {
      pubGlassMat.color.setHex(mood.glassTint);
      pubGlassMat.opacity = mood.glassOpacity;
    }

    sunbeamMat.uniforms.uOpacity.value = mood.sunbeamOpacity;
    sunbeamMesh.visible = mood.sunbeamOpacity > 0.001;

    if (postMat && postMat.uniforms) {
      if (postMat.uniforms.uMoodShadowTint) postMat.uniforms.uMoodShadowTint.value.set(...mood.shadowTint);
      if (postMat.uniforms.uMoodWarmTint) postMat.uniforms.uMoodWarmTint.value.set(...mood.warmTint);
      if (postMat.uniforms.uMoodHaloColor) postMat.uniforms.uMoodHaloColor.value.set(...mood.haloColor);
    }
    return mood;
  }

  function updateDynamic({ flowBoost = 0, curTension = 0, zSurge = 0, flicker = 1 }) {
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
    if (sunbeamMesh.visible) {
      sunbeamMat.uniforms.uOpacity.value = mood.sunbeamOpacity * (0.94 + flowBoost * 0.24 + zSurge * 0.30);
    }
  }

  applyMood('boozer');

  return {
    hemiLight,
    mainSpot,
    boardLowerFill,
    moodRimLight,
    applyMood,
    updateDynamic,
    getActiveMoodId: () => activeMoodId,
  };
}

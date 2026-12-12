import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.min.js';
import {
  SECTORS, SECTOR_INDEX,
  R_INNER_BULL, R_OUTER_BULL, R_TREBLE_IN, R_TREBLE_OUT, R_DOUBLE_IN, R_DOUBLE_OUT, R_NUM_RING, R_BOARD_EDGE,
  ESSENTIAL_TREBLES, BOGEY_NUMBERS, HOT_SECTORS, canVisitBust, summarizeDoubleInVisit,
  sectorWeight, getNeighborSectors, bedValue, parseBedCode, bedPretty, bedToXY, layoutVisitDartCoords, xyToBed,
  sectorNumberXY, xyToSectorNumber,
  GOLDEN_44, G44_BY_SCORE, FDI_SCORES, getFdiRule, isLiveFinishScore,
  GOLDEN_44_FAMILIES, GOLDEN_44_STAMPS, G44_STAMP_BY_ID, STAGE_STAMPS, ALL_STAMP_BY_ID, getGolden44FamilyId, createGolden44ExamState, gradeGolden44Exam,
  HALVING_CHAINS, BELOW_60_ITEMS, SODS_LAW_ITEMS, TON_PLUS_ITEMS, TON_PLUS_BY_SCORE, BOGEY_ITEMS, MARKING_ITEMS, getMarkingPairInfo,
  subtractionShortcut, subtractionMethodInfo, buildSubtractionChunk, buildCroupierSnap, buildVisitCue, slipRecoveryInfo, generatePub3DartVisit, generateBridge100Visit, applyPubScatter,
  aimConfigForDifficulty as engineAimConfigForDifficulty, getScreenSideNeighbors, getScreenAxisLabels, computeAimDrop,
  sampleAimWave, DEFAULT_ADAPTIVE_AIM, updateAdaptiveAim, getAdaptiveAimLabel, sampleDartGrouping,
  OCHE_DRAW_PAUSE_THRESHOLD, OCHE_DRAW_CANCEL_THRESHOLD, OCHE_MAX_RESETS_PER_DART,
  ocheConfigForDifficulty, sampleOcheReleaseV, sampleOcheSway, evaluateOchePause, evaluateOcheRhythm,
  computeOcheThumbSteer, computeOcheDrawTempoMult, evaluateBoardSwitchFriction, computeOcheDispersionRadius, diagnoseOcheThrow,
  multiAxisConfigForDifficulty, evaluateFocusBeat, getEffectiveCorridorBounds, applyBedAimProfile, computeMultiAxisDrop,
  DEFAULT_MATH_FLOW, computeMathFlowModifier, applyMathFlowToConfig,
  DEFAULT_FLOW_METER, MAX_BEV_BANK, BEV_STEADY_HAND_BUFF, createDefaultFlowBank, flowStateFromMeter, updateFlowMeter,
  resolve501Dart, resolveMatchDart, clamp301Dart, audit501Decision, isCheckoutable1Dart, isCheckoutable2Dart,
  BOBS_27_TARGETS, createBobs27State, stepBobs27Dart,
  CATCH_40_SCORES, createCatch40State, stepCatch40Dart,
  createClimb121State, stepClimb121Dart,
  createProEvDrillState, stepProEvDrillDart,
  FAV_DOUBLES, preferredDoubleSetup, getOneDartSetup62to70, isBogeyWatchScore, getBogeyCoverInfo, evaluateBedLie, getWireBiasInfo, getDoubleMarkerBias,
  buildOchePrepPrompt, BOARD_AUDIT_101_109, GAUNTLET_170_SCORES, build170GauntletStep,
  explainAltRouteTradeoff,
  getLevelIntroDemo, getPipBandForStage, computeComplexityParMs, DEFAULT_ADAPTIVE_STAGE, updateAdaptiveStage, computeAdaptiveMultiplier,
  computeMatchDartNerves, resolveFinishMissStep, TREV_THEATER_LESSONS,
  BOARD_BASICS_ITEMS, MISS_RULE_ITEMS, RED_OUTLAW_SCORES, GOLDEN_44_VISUAL_LINKS,
  SECTOR_COMBO_TARGETS, getSectorSpreadMap, generateSectorComboDart, generateSectorComboVisit, computeSectorComboThrowDrop,
  SWITCH_COMBO_ROUTES, pickSwitchComboRoute, generateSwitchComboVisit,
  KEV_BOARD_DEMOS, KEV_DEMO_GROUPS, getKevDemoForContext,
  TREV_TUTORIAL_STEPS,
  getDailyDateKey, getDailyChallengeNumber, buildDailyPubChallenge, getDailyGrade,
  CHALKER_MAX_PATIENCE, CHALKER_FORMATS, getChalkerFormat, createChalkerMatchState,
  isChalkerMatchComplete, evalChalkerFinishCall, getChalkerGrade, chalkerGradeToStars, getRivalChalkerBanter,
  PLACEMENT_RUNG_ORDER, MATCH_CIRCUIT_UNLOCKS, getStageUnlockReward,
  createAdaptivePlacementState, stepAdaptivePlacement, finalizeAdaptivePlacement,
  TREV_3BEAT_CLINIC_STEPS, grade3BeatClinicThrow,
} from './engine.mjs?v=79';
import { BOT_PROFILES, BOT_IDS, simulateBot501Visit, simulateBotMatchVisit, updateBotFlow } from './bots.mjs?v=79';
import {
  STAGES, LEVEL_FLOW_ORDER, CAREER_CHALKER_SHIFTS, CAREER_CHALKER_IDS, STORAGE_KEY, PRACTICE_PIPS_NEEDED, LEVEL_TRIAL_TARGETS,
  DIFFICULTY_PROFILES, DIFFICULTY_ORDER, DART_SETS, PUB_RANKS, STAGE_FLOW_ORDER, STAGE_BRIEFS, STAGE_BRIEFING_CARDS,
  EXTRA_CHALLENGES, getDartSetSpec as _getDartSetSpec,
} from './game/config.mjs?v=79';
import { MasteryEngine, mastery, bindMasteryHooks, getPubPaceGrade } from './game/mastery.mjs?v=79';
import { PubAudio, audio, JUKEBOX_TRACKS, GOLDEN_44_RE, formatRichPubText } from './audio/mix.mjs?v=79';
import { StudioClipEngine, trevClips, KOKORO_VOICES, KokoroVoiceEngine, kokoro } from './audio/voices.mjs?v=79';
import { TREV_IMG_URI } from './ui/trev-portrait.mjs?v=79';
import { TREV_DECKS, FAMILY_CAST, TREV_PINT_LINE, TREV_SUB_TRICK_LINE, CoachTrev, trev, bindCastDeps } from './ui/cast.mjs?v=79';
import { openRealOcheCompanion, closeRealOcheCompanion, isRealOcheOpen } from './ui/real-oche.mjs?v=79';
import { openDailyScorecard, closeDailyScorecard, isDailyScorecardOpen } from './ui/daily.mjs?v=79';
import { openChalkerSetupModal, openChalkerReportModal, closeChalkerModal, isChalkerModalOpen } from './ui/chalker.mjs?v=79';
import { createChalkPadController } from './ui/chalkpad.mjs?v=79';
import { openGolden44WallChart, openGolden44ExamReport, closeGolden44Modal, isGolden44ModalOpen, getGolden44Summary } from './ui/golden44.mjs?v=79';
import { openFillSlateModal, openCoasterFlashModal, openStageStampsHubModal, closePubModeModal, isPubModeModalOpen, handlePubModeKeydown } from './ui/pub-modes.mjs?v=79';
import {
  getSafe2DContext, verifyCanvasNonBlank, recoverAllProceduralTextures,
  makeSisalBoardTextures, makeWoodTexture, makeWoodPBRMaps, makeBrickTexture, makeBrickPBRMaps,
  makeBrushedBrassRoughnessMap, makeSlateBumpMap, makePubGlassTexture,
  getFlightPatternTexture, makeSpongeTexture, makeChalkStickTexture, makeChalkTrayDustTexture,
  CHALK_FONT, SLATE_SERIF, SLATE_MONO, drawSlateBackdrop, drawChalkText, wrapText,
} from './render/textures.mjs?v=79';
import { mergeStaticGeometries, makeTransformMatrix } from './render/geometry.mjs?v=79';
import { VENUE_MOODS, VENUE_MOOD_ORDER, createPubLightingRig } from './render/lighting.mjs?v=79';
import { createDartRig } from './render/dart-rig.mjs?v=79';

function getDartSetSpec(id = (typeof state !== 'undefined' ? state.dartSet : 'pub_brass')) {
  return _getDartSetSpec(id);
}

/* ============================================================================
   4. THREE.JS MOODY PUB DIORAMA + DEPTH TILT-SHIFT & LIGHT BAYER DITHER
   ============================================================================ */
const canvas = document.getElementById('stage-canvas');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.18;

// Mobile GPU capability & pure Power-Of-Two texture budget (prevents Android Chrome startup VRAM spikes & NPOT mipmap driver bugs!)
const isCompactMobileGpu = (typeof window !== 'undefined') && (
  Math.min(window.innerWidth || 1024, window.innerHeight || 768) <= 520 ||
  (window.matchMedia && window.matchMedia('(pointer: coarse)').matches && Math.max(window.innerWidth || 0, window.innerHeight || 0) <= 1024)
);
const maxTexSize = renderer.capabilities.maxTextureSize || 2048;
const safeMaxAniso = Math.min(isCompactMobileGpu ? 4 : 8, renderer.capabilities.getMaxAnisotropy() || 1);
const BOARD_TEX_SIZE = (isCompactMobileGpu || maxTexSize < 2048) ? 1024 : 2048;
const SLATE_TEX_W = (isCompactMobileGpu || maxTexSize < 2048) ? 512 : 1024;
const SLATE_TEX_H = 1024; // Pure POT! Logical 512×768 maps cleanly via beginSlateTransform()
const PLAQUE_TEX_W = (isCompactMobileGpu || maxTexSize < 2048) ? 1024 : 2048;
const PLAQUE_TEX_H = (isCompactMobileGpu || maxTexSize < 2048) ? 128 : 256; // Pure POT!
let webglContextLost = false;
let postProcessReady = true;
let postRTVerified = false;

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x110c09);
scene.fog = new THREE.FogExp2(0x110c09, 0.036);

const camera = new THREE.PerspectiveCamera(34, window.innerWidth / window.innerHeight, 0.4, 38);
const BASE_CAM = new THREE.Vector3(0.92, 0.44, 10.65);
const BASE_LOOK = new THREE.Vector3(0.86, 0.16, 0);
camera.position.copy(BASE_CAM);
camera.lookAt(BASE_LOOK);

// Post-processing RenderTarget at full DPR-aware crisp resolution + DepthTexture (feature-checked for mobile WebGL2/WebGL1!)
const RT_SCALE = 1.0;
function supportsHalfFloatRenderTarget() {
  if (!renderer.capabilities.isWebGL2) return false;
  return Boolean(
    renderer.extensions.has('EXT_color_buffer_float') ||
    renderer.extensions.has('EXT_color_buffer_half_float')
  );
}
function supportsDepthTexture() {
  return Boolean(renderer.capabilities.isWebGL2 || renderer.extensions.has('WEBGL_depth_texture'));
}
function createPostTarget(w, h) {
  if (!supportsDepthTexture()) {
    postProcessReady = false;
    return null;
  }
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const cap = Math.min(maxTexSize, isCompactMobileGpu ? 2048 : 4096);
  const rw = Math.min(cap, Math.max(256, Math.floor(Math.max(1, w) * dpr * RT_SCALE)));
  const rh = Math.min(cap, Math.max(256, Math.floor(Math.max(1, h) * dpr * RT_SCALE)));
  const depthTex = new THREE.DepthTexture(rw, rh);
  depthTex.type = renderer.capabilities.isWebGL2 ? THREE.UnsignedIntType : THREE.UnsignedShortType;
  const rtType = (!isCompactMobileGpu && supportsHalfFloatRenderTarget())
    ? THREE.HalfFloatType
    : THREE.UnsignedByteType;
  const rt = new THREE.WebGLRenderTarget(rw, rh, {
    minFilter: THREE.LinearFilter,
    magFilter: THREE.LinearFilter,
    format: THREE.RGBAFormat,
    type: rtType,
    depthBuffer: true,
    depthTexture: depthTex,
  });
  postProcessReady = true;
  postRTVerified = false;
  return rt;
}
let postRT = createPostTarget(window.innerWidth, window.innerHeight);

const postScene = new THREE.Scene();
const postCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
const postMat = new THREE.ShaderMaterial({
  uniforms: {
    tDiffuse: { value: postRT ? postRT.texture : null },
    tDepth: { value: postRT ? postRT.depthTexture : null },
    uResolution: { value: new THREE.Vector2(postRT ? postRT.width : window.innerWidth, postRT ? postRT.height : window.innerHeight) },
    uNear: { value: camera.near },
    uFar: { value: camera.far },
    uFocusDepth: { value: 8.75 },
    uTime: { value: 0 },
    uFlowBoost: { value: 0 },
    uTension: { value: 0 },
    uRattled: { value: 0 },
    uNervePulse: { value: 0 },
    uNerveCalm: { value: 0 },
    uMoodShadowTint: { value: new THREE.Vector3(0.95, 0.92, 0.90) },
    uMoodWarmTint: { value: new THREE.Vector3(1.04, 1.01, 0.95) },
    uMoodHaloColor: { value: new THREE.Vector3(0.048, 0.030, 0.007) },
  },
  vertexShader: `
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = vec4(position.xy, 0.0, 1.0);
    }
  `,
  fragmentShader: `
    precision highp float;
    uniform sampler2D tDiffuse;
    uniform sampler2D tDepth;
    uniform vec2 uResolution;
    uniform float uNear;
    uniform float uFar;
    uniform float uFocusDepth;
    uniform float uTime;
    uniform float uFlowBoost;
    uniform float uTension;
    uniform float uRattled;
    uniform float uNervePulse;
    uniform float uNerveCalm;
    uniform vec3 uMoodShadowTint;
    uniform vec3 uMoodWarmTint;
    uniform vec3 uMoodHaloColor;
    varying vec2 vUv;

    float linearizeDepth(float d) {
      float z = d * 2.0 - 1.0;
      return (2.0 * uNear * uFar) / (uFar + uNear - z * (uFar - uNear));
    }

    float bayer4(vec2 p) {
      vec2 m = mod(floor(p), 4.0);
      int idx = int(m.x) + int(m.y) * 4;
      float v = 0.0;
      if (idx == 0) v = 0.0; else if (idx == 1) v = 8.0; else if (idx == 2) v = 2.0; else if (idx == 3) v = 10.0;
      else if (idx == 4) v = 12.0; else if (idx == 5) v = 4.0; else if (idx == 6) v = 14.0; else if (idx == 7) v = 6.0;
      else if (idx == 8) v = 3.0; else if (idx == 9) v = 11.0; else if (idx == 10) v = 1.0; else if (idx == 11) v = 9.0;
      else if (idx == 12) v = 15.0; else if (idx == 13) v = 7.0; else if (idx == 14) v = 13.0; else v = 5.0;
      return (v + 0.5) / 16.0 - 0.5;
    }

    float hash12(vec2 p) {
      vec3 p3 = fract(vec3(p.xyx) * 0.1031);
      p3 += dot(p3, p3.yzx + 33.33);
      return fract((p3.x + p3.y) * p3.z);
    }

    void main() {
      vec2 texel = 1.0 / uResolution;
      float rawD = texture2D(tDepth, vUv).r;
      float linD = linearizeDepth(rawD);
      // Crisp focal plane across the entire dartboard, protruding 3D dart flights & slate chalkboard; subtle blur only on far background/extreme margins
      float depthDiff = abs(linD - uFocusDepth);
      float depthBlur = smoothstep(2.15, 5.4, depthDiff);
      float vertTilt = smoothstep(0.45, 0.53, abs(vUv.y - 0.50));
      float coc = clamp(depthBlur * 0.90 + vertTilt * 0.65, 0.0, 1.0) * 1.35;

      vec3 col;
      if (coc < 0.14) {
        // Gentle unsharp clarity pass on the sharp focal band (keeps sisal, wires, numerals & chalk razor-crisp!)
        vec3 c0 = texture2D(tDiffuse, vUv).rgb;
        vec3 avg = (
          texture2D(tDiffuse, vUv + vec2( texel.x, 0.0)).rgb +
          texture2D(tDiffuse, vUv + vec2(-texel.x, 0.0)).rgb +
          texture2D(tDiffuse, vUv + vec2(0.0,  texel.y)).rgb +
          texture2D(tDiffuse, vUv + vec2(0.0, -texel.y)).rgb
        ) * 0.25;
        col = clamp(c0 + (c0 - avg) * 0.28, 0.0, 1.0);
      } else {
        col = texture2D(tDiffuse, vUv).rgb * 0.24;
        float r1 = coc * 0.65;
        float r2 = coc * 1.25;
        col += texture2D(tDiffuse, vUv + vec2( r1,  0.0) * texel).rgb * 0.10;
        col += texture2D(tDiffuse, vUv + vec2(-r1,  0.0) * texel).rgb * 0.10;
        col += texture2D(tDiffuse, vUv + vec2( 0.0,  r1) * texel).rgb * 0.10;
        col += texture2D(tDiffuse, vUv + vec2( 0.0, -r1) * texel).rgb * 0.10;
        col += texture2D(tDiffuse, vUv + vec2( r2,  r2) * 0.707 * texel).rgb * 0.09;
        col += texture2D(tDiffuse, vUv + vec2(-r2,  r2) * 0.707 * texel).rgb * 0.09;
        col += texture2D(tDiffuse, vUv + vec2( r2, -r2) * 0.707 * texel).rgb * 0.09;
        col += texture2D(tDiffuse, vUv + vec2(-r2, -r2) * 0.707 * texel).rgb * 0.09;
      }

      // Mood-driven pub split-tone (shifts subtly cool slate-blue if Rattled!)
      float lum = dot(col, vec3(0.299, 0.587, 0.114));
      vec3 pubShadow = uMoodShadowTint;
      vec3 rattledShadow = vec3(0.84, 0.94, 1.15);
      vec3 shadowTint = mix(pubShadow, rattledShadow, uRattled);
      vec3 warmTint = uMoodWarmTint + vec3(
        uFlowBoost * 0.04 + uTension * 0.03,
        uFlowBoost * 0.015,
        -uFlowBoost * 0.02 - uTension * 0.015
      );
      col *= mix(shadowTint, warmTint, smoothstep(0.05, 0.52, lum));

      // Subtle mood-keyed Flow radiance halo around the board when hot!
      vec2 vc = vUv - 0.5;
      if (uFlowBoost > 0.01) {
        float halo = exp(-dot(vc * vec2(1.15, 1.05), vc * vec2(1.15, 1.05)) * 4.8);
        col += uMoodHaloColor * uFlowBoost * halo;
      }

      // Ultra-refined ordered Bayer dither ONLY in deep shadow falloff (zero grain/screen-door on lit board & chalk!)
      float ditherAmt = smoothstep(0.34, 0.03, lum) * 0.38;
      float levels = 38.0;
      float b = bayer4(gl_FragCoord.xy);
      vec3 quantized = floor(col * levels + b * 0.85 + 0.5) / levels;
      col = mix(col, quantized, ditherAmt);

      // Reactive cinema vignette + live heartbeat tunnel-vision pulse on Match Darts (eases open on Deep Breath [S]!)
      float r2 = dot(vc * vec2(1.08, 1.04), vc * vec2(1.08, 1.04));
      float vigAmt = 0.66 + uTension * 0.44 + uNervePulse * 0.52 - uFlowBoost * 0.07;
      float vig = 1.0 - r2 * vigAmt;
      col *= clamp(vig, 0.30, 1.03);
      if (uNervePulse > 0.01) {
        float edgeMask = smoothstep(0.14, 0.46, r2);
        col += vec3(0.14, 0.015, 0.01) * uNervePulse * edgeMask;
      }
      if (uNerveCalm > 0.01) {
        float calmHalo = smoothstep(0.18, 0.48, r2);
        col += vec3(0.015, 0.09, 0.045) * uNerveCalm * calmHalo;
      }

      // Whisper-subtle analog pub film grain
      float grain = (hash12(gl_FragCoord.xy + fract(uTime * 17.3) * 100.0) - 0.5) * 0.011;
      col = clamp(col + grain, 0.0, 1.0);

      gl_FragColor = vec4(col, 1.0);
    }
  `,
  depthWrite: false,
  depthTest: false,
});
postScene.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), postMat));


// Live Pure-POT CPU-Backed Hand-Chalked Welsh Slate Canvases on BOTH Cabinet Doors:
// Left Door = Instructions & Method Guide Slate · Right Door = Live Score & Progress Slate
const chalkCanvas = document.createElement('canvas');
chalkCanvas.width = SLATE_TEX_W; chalkCanvas.height = SLATE_TEX_H;
const chalkCtx = getSafe2DContext(chalkCanvas);
const chalkTex = new THREE.CanvasTexture(chalkCanvas);
chalkTex.colorSpace = THREE.SRGBColorSpace;
chalkTex.anisotropy = safeMaxAniso;

const leftChalkCanvas = document.createElement('canvas');
leftChalkCanvas.width = SLATE_TEX_W; leftChalkCanvas.height = SLATE_TEX_H;
const leftChalkCtx = getSafe2DContext(leftChalkCanvas);
const leftChalkTex = new THREE.CanvasTexture(leftChalkCanvas);
leftChalkTex.colorSpace = THREE.SRGBColorSpace;
leftChalkTex.anisotropy = safeMaxAniso;

function beginSlateTransform(ctx) {
  ctx.setTransform(SLATE_TEX_W / 512, 0, 0, SLATE_TEX_H / 768, 0, 0);
}

let lastChalkDraw = null;
let lastLeftSlateDraw = null;
let lastRightTutorialArgs = null;

// Left Cabinet Door: Plain-English Instructions, Strategy & Method Slate (kept cleanly in upper 70% above Coach Trev!)
function isTouchInputMode() {
  if (typeof state !== 'undefined' && typeof state.isTouch === 'boolean') return state.isTouch;
  return document.body.classList.contains('input-touch');
}

function kbHint(key) {
  return isTouchInputMode() ? '' : ` [${key}]`;
}

function adaptCopyForInput(raw) {
  if (typeof raw !== 'string' || !raw) return raw;
  let s = raw;
  if (isTouchInputMode()) {
    s = s.replace(/\b(Click|click|Tap|tap)\s+or\s+press\s+\[?Space\]?\b/g, (m, v) => (v[0] === v[0].toUpperCase() ? 'Tap' : 'tap'));
    s = s.replace(/\b(Press|press)\s+\[?Space\]?\s+or\s+(click|tap)\b/g, (m, v) => (v[0] === v[0].toUpperCase() ? 'Tap' : 'tap'));
    s = s.replace(/\bPress\s+\[?Space\]?\s+after\s+each\s+dart\b/gi, 'Tap the re-aim pill after each dart');
    s = s.replace(/\bPress\s+\[?Space\]?\s+between\s+darts\b/gi, 'Tap the re-aim pill between darts');
    s = s.replace(/\bPress\s+\[?Space\]?\s+to\s+lock\b/gi, 'Tap the re-aim pill to lock');
    s = s.replace(/\bPress\s+\[?Tab\]?\s*\(Snap Pair\)\s*to\b/gi, 'Tap Snap Pair to');
    s = s.replace(/\b(Press|press)\s+\[?Tab\]?(\s+anytime)?\s+to\b/g, (m, v) => (v[0] === v[0].toUpperCase() ? 'Tap assist to' : 'tap assist to'));
    s = s.replace(/\(\s*(?:or\s+)?press\s+\[?Tab\]?\s+to\s+([^)]+)\)/gi, '(or tap assist to $1)');
    s = s.replace(/\(\s*\[?Tab\]?\s+to\s+([^)]+)\)/gi, '(tap assist to $1)');
    s = s.replace(/\s*\(\[?Tab\]?\)/gi, '');
    s = s.replace(/\bpress\s+Cue\s+\[H\]/gi, 'tap Cue');
    s = s.replace(/\btap\s+Rules\s+\[R\]/gi, 'tap Rules');
    s = s.replace(/\s*·\s*Esc\s+to\s+play\b/gi, ' · Tap Play when done');
    s = s.replace(/\bor\s+Play\s+\[Esc\]/gi, 'or tap Play');
    s = s.replace(/\bClick\s+keys\s+on\s+the\s+3×4\s+Pub\s+Till\s+OR\s+use\s+keyboard\s+digits\b/gi, 'Tap digits on the 3×4 Pub Till below');
    s = s.replace(/\bpress\s+CALL\s+or\s+Enter\b/gi, 'tap CALL');
    s = s.replace(/\bpress\s+CALL\b/gi, 'tap CALL');
    s = s.replace(/\bType\s+score…/g, 'Tap digits…');
    s = s.replace(/\bType\s+(total|value|remaining|your|the|\d+|D\d+|T\d+)/g, 'Tap $1');
    s = s.replace(/\bEnter\s+the\s+value\s+of\b/g, 'Tap the value of');
    s = s.replace(/\bTap\s+Bias\s+\[B\]/g, 'Tap Bias');
    s = s.replace(/\bHit\s+Deep\s+Breath\s+\[S\]/g, 'Tap Deep Breath');
    s = s.replace(/\bHit\s+Call\s+Bev\s+\[V\]/g, 'Tap Call Bev');
    s = s.replace(/\s*\[(?:Esc|Space|Tab|S|V|B|H|R|N|L)\]/g, '');
    s = s.replace(/\bClick\b/g, 'Tap').replace(/\bclick\b/g, 'tap');
    s = s.replace(/\s{2,}/g, ' ').trim();
  } else {
    s = s.replace(/\bTap\s+the\s+3D\s+board\b/g, 'Click the 3D board');
    s = s.replace(/\bTap\s+(Double|Treble|Single|D\d+|T\d+|S\d+|BULL|25)\b/g, 'Click $1');
    s = s.replace(/\btap\s+(Double|Treble|Single|D\d+|T\d+|S\d+|BULL|25)\b/g, 'click $1');
  }
  return s;
}

function renderLeftSlate({ header = "COACH'S GUIDE", big = '', sub = '', lines = [], chalkSteps = null, footer = '' }) {
  lastLeftSlateDraw = { header, big, sub, lines, chalkSteps, footer };
  sub = adaptCopyForInput(sub);
  footer = adaptCopyForInput(footer);
  lines = (lines || []).map(entry => typeof entry === 'string'
    ? adaptCopyForInput(entry)
    : { ...entry, text: adaptCopyForInput(entry.text) }
  );
  const steps = Array.isArray(chalkSteps) && chalkSteps.length
    ? chalkSteps.map(s => ({ ...s, text: adaptCopyForInput(s.text || '') }))
    : null;
  const ctx = leftChalkCtx;
  ctx.save();
  beginSlateTransform(ctx);
  drawSlateBackdrop(ctx);

  // Double-ruled brass/chalk frame
  ctx.strokeStyle = 'rgba(236, 224, 196, 0.34)';
  ctx.lineWidth = 2.6;
  ctx.strokeRect(18, 18, 476, 732);
  ctx.strokeStyle = 'rgba(218, 178, 102, 0.22)';
  ctx.lineWidth = 1.2;
  ctx.strokeRect(25, 25, 462, 718);

  // Header (auto-shrink slightly if long so zero characters ever clip the brass border)
  const hdrStr = String(header).toUpperCase();
  ctx.font = hdrStr.length > 30 ? `700 16px ${SLATE_SERIF}` : hdrStr.length > 24 ? `700 18.5px ${SLATE_SERIF}` : `700 22px ${SLATE_SERIF}`;
  ctx.textAlign = 'center';
  drawChalkText(ctx, hdrStr, 256, 64, '#f3d28b', 0.2);

  ctx.strokeStyle = 'rgba(236, 226, 204, 0.28)';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(42, 82); ctx.lineTo(470, 82); ctx.stroke();

  let y = 132;
  if (big) {
    const bigStr = String(big);
    ctx.font = bigStr.length > 10 ? `700 48px ${CHALK_FONT}` : bigStr.length > 7 ? `700 56px ${CHALK_FONT}` : `700 80px ${CHALK_FONT}`;
    drawChalkText(ctx, bigStr, 256, y + 16, '#faf3e2', 0.26);
    y += 48;
  }

  if (sub) {
    ctx.font = `700 26px ${CHALK_FONT}`;
    const subLines = wrapText(ctx, sub, 434);
    subLines.slice(0, 2).forEach((ln) => {
      drawChalkText(ctx, ln, 256, y + 8, '#ebd093', 0.22);
      y += 30;
    });
  }

  ctx.strokeStyle = 'rgba(236, 226, 204, 0.22)';
  ctx.beginPath(); ctx.moveTo(42, y + 4); ctx.lineTo(470, y + 4); ctx.stroke();
  y += 26;

  // Structured visual chalk step cards (Kev's step-by-step chalkboard drawings!)
  if (steps) {
    const cardH = steps.length >= 4 ? 58 : 66;
    const gap = steps.length >= 4 ? 10 : 14;
    for (const st of steps.slice(0, 4)) {
      if (y + cardH > 522) break;
      const isDone = st.state === 'done';
      const isActive = st.state === 'active';
      ctx.fillStyle = isDone
        ? 'rgba(118, 218, 152, 0.14)'
        : isActive
          ? 'rgba(246, 208, 122, 0.20)'
          : 'rgba(236, 226, 204, 0.05)';
      ctx.strokeStyle = isDone
        ? 'rgba(130, 232, 166, 0.65)'
        : isActive
          ? 'rgba(255, 218, 118, 0.88)'
          : 'rgba(236, 226, 204, 0.24)';
      ctx.lineWidth = isActive ? 2.6 : 1.6;
      ctx.beginPath();
      ctx.roundRect(38, y, 436, cardH, 10);
      ctx.fill();
      ctx.stroke();

      // Badge pill on left
      const badgeStr = String(st.badge || (isDone ? '✓' : '•')).slice(0, 4);
      ctx.textAlign = 'center';
      ctx.font = `700 20px ${SLATE_MONO}`;
      const badgeCol = isDone ? '#8cf0ae' : isActive ? '#ffe28a' : 'rgba(236, 226, 204, 0.48)';
      drawChalkText(ctx, badgeStr, 66, y + cardH * 0.62, badgeCol, 0.18);

      // Hand-chalked step equation/instruction (auto-fit single line or clean 2-line wrap so zero text ever clips!)
      ctx.textAlign = 'left';
      const textCol = isDone ? '#c6f6d6' : isActive ? '#fff9e6' : 'rgba(236, 226, 204, 0.56)';
      const maxCardW = 366;
      const baseSz = steps.length >= 4 ? 25 : 28;
      ctx.font = `700 ${baseSz}px ${CHALK_FONT}`;
      const rawStep = String(st.text || '');
      if (ctx.measureText(rawStep).width <= maxCardW) {
        drawChalkText(ctx, rawStep, 94, y + cardH * 0.64, textCol, isActive ? 0.24 : 0.16);
      } else {
        ctx.font = `700 ${baseSz - 4}px ${CHALK_FONT}`;
        if (ctx.measureText(rawStep).width <= maxCardW) {
          drawChalkText(ctx, rawStep, 94, y + cardH * 0.63, textCol, isActive ? 0.22 : 0.16);
        } else {
          ctx.font = `700 20px ${CHALK_FONT}`;
          const wrapped = wrapText(ctx, rawStep, maxCardW).slice(0, 2);
          if (wrapped.length === 1) {
            drawChalkText(ctx, wrapped[0], 94, y + cardH * 0.62, textCol, isActive ? 0.2 : 0.15);
          } else {
            drawChalkText(ctx, wrapped[0], 94, y + cardH * 0.43, textCol, isActive ? 0.2 : 0.15);
            drawChalkText(ctx, wrapped[1], 94, y + cardH * 0.80, textCol, isActive ? 0.2 : 0.15);
          }
        }
      }
      y += cardH + gap;
    }
    y += 4;
  }

  // Plain-English bullet steps & coaching tips (stop cleanly above y=525 so Coach Trev never overlaps a word!)
  ctx.textAlign = 'left';
  for (const entry of lines.slice(0, 6)) {
    const isWarn = typeof entry === 'object' && entry.kind === 'warn';
    const isGood = typeof entry === 'object' && entry.kind === 'ok';
    const txt = typeof entry === 'string' ? entry : entry.text;
    const col = isWarn ? '#f6bbb4' : isGood ? '#c5f4d4' : '#f4eee0';
    ctx.font = `600 28px ${CHALK_FONT}`;
    const wrapped = wrapText(ctx, txt, 426);
    for (const wln of wrapped) {
      if (y > 516) break;
      drawChalkText(ctx, wln, 42, y, col, 0.2);
      y += 33;
    }
    y += 8;
  }

  if (footer && y <= 468) {
    ctx.textAlign = 'center';
    ctx.font = `600 16.5px ${SLATE_MONO}`;
    drawChalkText(ctx, footer.slice(0, 40), 256, Math.min(486, y + 14), 'rgba(196, 222, 242, 0.88)', 0.16);
  }
  ctx.restore();
  leftChalkTex.needsUpdate = true;
}

function renderRightTutorialSlate({ header = 'RIGHT CABINET SLATE', big = 'SCOREBOARD', sub = '', lines = [] } = {}) {
  lastRightTutorialArgs = { header, big, sub, lines };
  lastChalkDraw = { fn: 'tutorial', args: lastRightTutorialArgs };
  const ctx = chalkCtx;
  ctx.save();
  beginSlateTransform(ctx);
  drawSlateBackdrop(ctx);
  ctx.strokeStyle = 'rgba(248, 212, 128, 0.56)';
  ctx.lineWidth = 2.5;
  ctx.strokeRect(18, 18, 476, 732);
  ctx.strokeStyle = 'rgba(236, 224, 196, 0.22)';
  ctx.lineWidth = 1;
  ctx.strokeRect(25, 25, 462, 718);
  ctx.font = `700 22px ${SLATE_SERIF}`;
  ctx.textAlign = 'center';
  drawChalkText(ctx, header, 256, 66, '#f6d992', 0.2);
  ctx.strokeStyle = 'rgba(236, 226, 204, 0.28)';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(40, 84); ctx.lineTo(472, 84); ctx.stroke();
  ctx.font = `700 54px ${CHALK_FONT}`;
  drawChalkText(ctx, String(big), 256, 168, '#faf3e2', 0.24);
  if (sub) {
    ctx.font = `600 22px ${CHALK_FONT}`;
    drawChalkText(ctx, sub, 256, 214, '#e5cf99', 0.16);
  }
  ctx.textAlign = 'left';
  ctx.font = `600 25px ${CHALK_FONT}`;
  let y = 278;
  for (const ln of lines) {
    drawChalkText(ctx, ln, 42, y, '#efe7d2', 0.16);
    y += 42;
  }
  ctx.restore();
  chalkTex.needsUpdate = true;
}

// Right Cabinet Door (Drill & Progress Mode): Live Scoreboard, 8 Hand-Chalked Brass Pips, Streak & Recent Shots!
function renderProgressSlate() {
  lastChalkDraw = { fn: 'progress', args: {} };
  const ctx = chalkCtx;
  ctx.save();
  beginSlateTransform(ctx);
  drawSlateBackdrop(ctx);

  // Double-ruled brass/chalk frame
  ctx.strokeStyle = 'rgba(236, 224, 196, 0.36)';
  ctx.lineWidth = 2.6;
  ctx.strokeRect(18, 18, 476, 732);
  ctx.strokeStyle = 'rgba(218, 178, 102, 0.22)';
  ctx.lineWidth = 1.2;
  ctx.strokeRect(25, 25, 462, 718);

  const st = (typeof STAGES !== 'undefined' && typeof state !== 'undefined')
    ? STAGES.find(s => s.id === state.stage)
    : null;
  const isTrial = typeof state !== 'undefined' && state.inTrial;
  const isDaily = typeof state !== 'undefined' && Boolean(state.dailyRun);
  const isCal = typeof state !== 'undefined' && state.stage === 'CALIBRATION';
  const isG170 = typeof state !== 'undefined' && state.stage === 'LEVEL_7' && state.gauntlet170Mode;
  const isWarmUp = typeof state !== 'undefined' && Boolean(state.warmUpRun);
  const hdr = isDaily ? `DAILY #${state.dailyRun.dayNumber}`
    : isWarmUp ? (state.warmUpRun.mode === 'first_pint' ? 'FIRST PINT WARM-UP' : 'BOTTLENECK DRILL')
    : isTrial ? 'PUB TRIAL SCORE'
    : isCal ? 'PLACEMENT CHECK'
    : isG170 ? '170 DOWN GAUNTLET'
    : (st ? st.short.toUpperCase() : 'YOUR SCOREBOARD');

  ctx.font = `700 22px ${SLATE_SERIF}`;
  ctx.textAlign = 'center';
  drawChalkText(ctx, hdr, 256, 64, '#f3d28b', 0.2);

  ctx.strokeStyle = 'rgba(236, 226, 204, 0.28)';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(40, 82); ctx.lineTo(472, 82); ctx.stroke();

  const hasData = typeof mastery !== 'undefined' && typeof state !== 'undefined';
  const pips = hasData ? mastery.getPips(state.stage) : 0;
  const stars = hasData ? mastery.getStars(state.stage) : 0;
  const streak = hasData ? (mastery.data.streak || 0) : 0;
  const mult = hasData ? mastery.flowMultiplier() : 1;
  const avgMs = hasData ? mastery.avgMs() : 0;
  const rk = hasData ? mastery.getRank() : { cur: { title: 'Pub Regular' } };

  // Hand-Chalked Progress Bar (5-Arrow Warm-Up OR 8 Brass Pips OR Trial Shots OR Adaptive Placement OR 170-Down Progress)
  if (isWarmUp) {
    const wr = state.warmUpRun;
    const totalPips = Math.max(1, wr.total || 5);
    const donePips = Math.min(totalPips, wr.done || 0);
    const startX = 256 - ((totalPips - 1) * 56) / 2;
    for (let i = 0; i < totalPips; i++) {
      const cx = startX + i * 56;
      const cy = 132;
      ctx.beginPath();
      ctx.arc(cx, cy, 15, 0, Math.PI * 2);
      if (i < donePips) {
        ctx.fillStyle = '#f2cf7e';
        ctx.fill();
        ctx.strokeStyle = '#fff5d4';
        ctx.lineWidth = 2.4;
        ctx.stroke();
      } else {
        ctx.strokeStyle = 'rgba(236, 224, 196, 0.44)';
        ctx.lineWidth = 2.2;
        ctx.stroke();
      }
    }
    ctx.font = `700 15px ${SLATE_MONO}`;
    drawChalkText(
      ctx,
      wr.mode === 'first_pint' ? `${donePips}/${totalPips} ARROWS · 2× XP + 55% FLOW` : `${donePips}/${totalPips} BOTTLENECK ARROWS`,
      256, 174, '#ffe48f', 0.22
    );
    ctx.font = `600 12.5px ${SLATE_MONO}`;
    drawChalkText(ctx, `${wr.ok || 0} CLEAN SO FAR · ZERO STAR DECAY`, 256, 195, 'rgba(236, 224, 196, 0.72)', 0.14);
  } else if (isTrial) {
    ctx.font = `700 58px ${CHALK_FONT}`;
    drawChalkText(ctx, `${state.trialStep} / ${state.trialTotal}`, 256, 146, '#a5f0be', 0.26);
    ctx.font = `600 14.5px ${SLATE_MONO}`;
    const hasBevShield = Boolean(!state.trialBevUsed && state.flowBank && (state.flowBank.bevTokens || 0) > 0);
    drawChalkText(ctx, `HINTS OFF · ${Math.max(0, 2 - state.trialFails)} SLIP LEFT${hasBevShield ? ' · 🍸 SHIELD' : ''}`, 256, 184, hasBevShield ? '#9df5bd' : '#ebd093', 0.16);
  } else if (isCal) {
    const pl = state.placement;
    const rungIdx = pl ? pl.currentRung : 1;
    const shotNum = pl ? (pl.shotsTaken + 1) : 1;
    ctx.font = `700 48px ${CHALK_FONT}`;
    drawChalkText(ctx, `SHOT ${shotNum} · LVL ${rungIdx}`, 256, 142, '#faf3e2', 0.26);
    // Draw live L0..L8 staircase badges across the slate!
    const startX = 256 - (8 * 44) / 2;
    for (let i = 0; i <= 8; i++) {
      const cx = startX + i * 44;
      const cy = 180;
      const isPass = pl && pl.passed[i];
      const isFail = pl && (pl.failed[i] || 0) > 0 && !isPass;
      const isCur = i === rungIdx;
      ctx.beginPath();
      ctx.arc(cx, cy, isCur ? 14 : 11, 0, Math.PI * 2);
      ctx.fillStyle = isPass ? '#44b870' : isFail ? '#c94c42' : isCur ? '#f2cf7e' : 'rgba(236, 224, 196, 0.10)';
      ctx.fill();
      ctx.strokeStyle = isCur ? '#fff7da' : 'rgba(236, 224, 196, 0.38)';
      ctx.lineWidth = isCur ? 2.4 : 1.5;
      ctx.stroke();
      ctx.font = `700 11.5px ${SLATE_MONO}`;
      ctx.fillStyle = (isPass || isCur) ? '#14100a' : '#f4ecd8';
      ctx.fillText(String(i), cx, cy + 4);
    }
  } else if (isG170) {
    const curScore = GAUNTLET_170_SCORES[state.gauntlet170Idx % GAUNTLET_170_SCORES.length];
    ctx.font = `700 62px ${CHALK_FONT}`;
    drawChalkText(ctx, `${curScore}  (#${state.gauntlet170Idx + 1}/34)`, 256, 152, '#ffe49e', 0.26);
    ctx.font = `600 15px ${SLATE_MONO}`;
    const best = mastery.data.gauntlet170Best || 0;
    drawChalkText(ctx, `STREAK ${state.gauntlet170Streak} · BEST ${best}/34`, 256, 186, '#a5f0be', 0.16);
  } else if (hasData && STAGE_STAMPS[state.stage] && !state.weakSpotMode && !state.inIntroDemo && !(state.stage === 'LEVEL_6' && (state.fdiPairsOnly || (state.g44Exam && state.g44Exam.active))) && !(state.stage === 'LEVEL_7' && state.gauntlet170Mode) && !(state.stage === 'LEVEL_8' && state.auditOnly)) {
    // Draw collectible Pub Coaster Stamps right on the Welsh slate for Levels 5, 6, 7 & 8!
    const stProg = mastery.getStageStampProgress(state.stage);
    const isL6 = state.stage === 'LEVEL_6';
    const g44Sum = isL6 ? getGolden44Summary(mastery) : null;
    const curSp = getCurrentStageStamp(state.stage);
    const spacing = stProg.totalStamps <= 3 ? 104 : stProg.totalStamps === 4 ? 88 : 76;
    const startX = 256 - ((stProg.totalStamps - 1) * spacing) / 2;
    for (let i = 0; i < stProg.totalStamps; i++) {
      const sp = stProg.stamps[i];
      const cx = startX + i * spacing;
      const cy = 132;
      const isCur = curSp && sp.id === curSp.id && !stProg.trialUnlocked;
      ctx.beginPath();
      ctx.arc(cx, cy, isCur ? 19 : 16, 0, Math.PI * 2);
      if (sp.stamped) {
        ctx.fillStyle = '#f2cf7e';
        ctx.fill();
        ctx.strokeStyle = '#fff5d4';
        ctx.lineWidth = 2.6;
        ctx.stroke();
      } else if (isCur) {
        ctx.fillStyle = 'rgba(242, 207, 126, 0.22)';
        ctx.fill();
        ctx.strokeStyle = '#ffe49e';
        ctx.lineWidth = 2.6;
        ctx.stroke();
      } else {
        ctx.strokeStyle = 'rgba(236, 224, 196, 0.40)';
        ctx.lineWidth = 2.0;
        ctx.stroke();
      }
      ctx.font = `700 13px ${SLATE_MONO}`;
      ctx.fillStyle = sp.stamped ? '#14100a' : (isCur ? '#ffe49e' : '#f4ecd8');
      ctx.fillText(sp.stamped ? '✓' : String(i + 1), cx, cy + 5);
    }
    ctx.font = `700 14px ${SLATE_MONO}`;
    const trialShotN = LEVEL_TRIAL_TARGETS[state.stage] || 6;
    const stLbl = stars > 0
      ? (isL6
          ? `${formatStars(stars)}  ·  ${stProg.stampsEarned}/${stProg.totalStamps} STAMPS  ·  ${g44Sum.cold}/44 COLD`
          : `${formatStars(stars)}  ·  ${stProg.stampsEarned}/${stProg.totalStamps} PUB STAMPS`)
      : stProg.trialUnlocked
        ? `🏆 ${stProg.totalStamps}/${stProg.totalStamps} STAMPS — ${trialShotN}-SHOT TRIAL READY!`
        : (isL6
            ? `${curSp.short.toUpperCase()} (${curSp.doneReps}/${curSp.targetReps} COLD) · ${g44Sum.cold}/44 WALL`
            : `${curSp.short.toUpperCase()} (${curSp.doneReps}/${curSp.targetReps} COLD)`);
    drawChalkText(ctx, stLbl, 256, 174, stProg.trialUnlocked || stars > 0 ? '#ffe48f' : '#f3d28b', 0.22);
    ctx.font = `600 12px ${SLATE_MONO}`;
    const subLine = isL6
      ? (stProg.trialUnlocked
          ? `WALL CHART: ${g44Sum.cold}/44 LOCKED COLD · TAP 🗺️ 44 CHART`
          : `TAP 🗺️ 44 CHART FOR SLATE, FLASH OR QUICK-15`)
      : (stProg.trialUnlocked
          ? `ALL ${stProg.totalStamps} STAMPS EARNED · TAP 🏆 TAKE TRIAL!`
          : `STAMP ${curSp.index + 1}/${stProg.totalStamps} · TAP 🍺 STAMPS FOR SLATE/FLASH`);
    drawChalkText(ctx, subLine, 256, 195, stProg.trialUnlocked ? '#a5f0be' : 'rgba(236, 224, 196, 0.72)', 0.14);
  } else {
    // Draw 8 tactile brass progress pips right on the Welsh slate!
    const totalPips = typeof PRACTICE_PIPS_NEEDED !== 'undefined' ? PRACTICE_PIPS_NEEDED : 8;
    const startX = 256 - ((totalPips - 1) * 44) / 2;
    for (let i = 0; i < totalPips; i++) {
      const cx = startX + i * 44;
      const cy = 132;
      ctx.beginPath();
      ctx.arc(cx, cy, 13, 0, Math.PI * 2);
      if (i < pips) {
        ctx.fillStyle = '#f2cf7e';
        ctx.fill();
        ctx.strokeStyle = '#fff5d4';
        ctx.lineWidth = 2.4;
        ctx.stroke();
      } else {
        ctx.strokeStyle = 'rgba(236, 224, 196, 0.44)';
        ctx.lineWidth = 2.2;
        ctx.stroke();
      }
    }
    ctx.font = `700 15px ${SLATE_MONO}`;
    const isWeak = hasData && state.weakSpotMode;
    const isIntro = hasData && state.inIntroDemo;
    const band = (hasData && !isWeak && !isIntro) ? getPipBandForStage(state.stage, pips) : null;
    const isPlaced = hasData && mastery.isStagePlaced(state.stage);
    const pipLbl = isIntro
      ? 'CHALK-TALK · UNTIMED DEMO'
      : isWeak
        ? 'WEAK-SPOT WARM-UP DRILL'
        : stars > 0
          ? `${formatStars(stars)}${isPlaced ? ' PLACED' : ''}  ·  ${pips}/${totalPips} PIPS`
          : pips >= totalPips
            ? '🏆 8/8 READY — TAKE PUB TRIAL!'
            : `${band ? band.tag : `${pips}/${totalPips} PIPS`}`;
    drawChalkText(ctx, pipLbl, 256, 174, isIntro || isWeak || pips >= totalPips || stars > 0 ? '#ffe48f' : '#f3d28b', 0.22);
    if (pips >= totalPips && stars === 0 && !isIntro && !isWeak) {
      ctx.font = `700 12px ${SLATE_MONO}`;
      drawChalkText(ctx, `UNLOCKS: ${getStageUnlockReward(state.stage).toUpperCase().slice(0, 32)}`, 256, 195, '#a5f0be', 0.16);
    } else if (band && pips < totalPips && !isIntro && !isWeak) {
      ctx.font = `600 12.5px ${SLATE_MONO}`;
      drawChalkText(ctx, band.short.toUpperCase().slice(0, 34), 256, 195, 'rgba(236, 224, 196, 0.72)', 0.14);
    }
  }

  ctx.strokeStyle = 'rgba(236, 226, 204, 0.24)';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(40, 204); ctx.lineTo(472, 204); ctx.stroke();

  // Live Score & Speed Stats Box
  const pace = getPubPaceGrade(avgMs);
  ctx.font = `600 13px ${SLATE_MONO}`;
  ctx.fillStyle = 'rgba(236, 226, 204, 0.56)';
  ctx.fillText('STREAK', 112, 230);
  ctx.fillText('AVG SPEED', 256, 230);
  ctx.fillText('SESSION', 400, 230);

  ctx.font = `700 40px ${CHALK_FONT}`;
  drawChalkText(ctx, mult >= 2 ? `${streak} (×${mult})` : String(streak), 112, 272, mult >= 2 ? '#ffe394' : '#faf3e2', 0.24);
  drawChalkText(ctx, avgMs ? `${(avgMs / 1000).toFixed(1)}s` : '—', 256, 272, pace ? pace.color : '#faf3e2', 0.24);
  const sOk = hasData ? (state.sessionOk || 0) : 0;
  const sTot = hasData ? (state.sessionTotal || 0) : 0;
  drawChalkText(ctx, sTot ? `${sOk}/${sTot}` : '0/0', 400, 272, '#a5f0be', 0.24);
  if (pace) {
    ctx.font = `700 12px ${SLATE_MONO}`;
    drawChalkText(ctx, `${pace.icon} ${pace.grade}`, 256, 294, pace.color, 0.14);
  }

  ctx.strokeStyle = 'rgba(236, 226, 204, 0.24)';
  ctx.beginPath(); ctx.moveTo(40, 306); ctx.lineTo(472, 306); ctx.stroke();

  // Recent Chalked Shots Tally Log
  ctx.textAlign = 'center';
  ctx.font = `700 14px ${SLATE_MONO}`;
  drawChalkText(ctx, 'RECENT SHOTS', 256, 334, '#ebd093', 0.16);

  const log = (hasData && Array.isArray(state.sessionLog)) ? state.sessionLog : [];
  ctx.textAlign = 'left';
  let y = 378;
  if (!log.length) {
    ctx.textAlign = 'center';
    ctx.font = `600 28px ${CHALK_FONT}`;
    drawChalkText(ctx, 'Step up & chalk yer first shot!', 256, 430, 'rgba(236, 226, 204, 0.52)', 0.16);
  } else {
    for (const item of log.slice(-6).reverse()) {
      if (y > 642) break;
      const col = item.ok ? '#b5f4ca' : '#f6aba4';
      const mark = item.ok ? '✓' : '✗';
      ctx.font = `700 28px ${CHALK_FONT}`;
      const rawLine = `${mark} ${item.label}`;
      let dispLine = rawLine;
      if (rawLine.length > 29) {
        const eqIdx = rawLine.lastIndexOf(' = ');
        if (eqIdx > 0) {
          const suffix = rawLine.slice(eqIdx);
          dispLine = rawLine.slice(0, Math.max(10, 28 - suffix.length)) + '…' + suffix;
        } else {
          dispLine = rawLine.slice(0, 28) + '…';
        }
      }
      drawChalkText(ctx, dispLine, 44, y, col, 0.2);
      y += 46;
    }
  }

  // Footer rank line
  ctx.strokeStyle = 'rgba(236, 226, 204, 0.24)';
  ctx.beginPath(); ctx.moveTo(40, 666); ctx.lineTo(472, 666); ctx.stroke();
  ctx.textAlign = 'center';
  ctx.font = `700 17px ${SLATE_MONO}`;
  const conqueredTot = (mastery.data && mastery.data.records && mastery.data.records.conqueredStumpers) || 0;
  drawChalkText(ctx, rk.cur.title.toUpperCase(), 256, 700, '#f3d28b', 0.16);
  ctx.font = `600 24px ${CHALK_FONT}`;
  drawChalkText(ctx, conqueredTot > 0
    ? `Fav: ${hasData ? state.favDouble : 'D20'}  ·  🏆 ${conqueredTot} Conquered`
    : `Fav Double: ${hasData ? state.favDouble : 'D20'}  ·  Flow ${streak}`, 256, 732, 'rgba(236, 226, 204, 0.78)', 0.16);

  ctx.restore();
  chalkTex.needsUpdate = true;
}

// Right Cabinet Door (Post-Trial Debrief): Pub Speedometer, fastest beds & stumpers!
function renderTrialDebriefSlate({ stageShort = 'LEVEL', stars = 2, fastest = [], needsWork = [], avgCallMs = null, paceGrade = null, conqueredCount = 0 }) {
  lastChalkDraw = { fn: 'debrief', args: { stageShort, stars, fastest, needsWork, avgCallMs, paceGrade, conqueredCount } };
  const ctx = chalkCtx;
  ctx.save();
  beginSlateTransform(ctx);
  drawSlateBackdrop(ctx);

  ctx.strokeStyle = 'rgba(236, 224, 196, 0.36)';
  ctx.lineWidth = 2.6;
  ctx.strokeRect(18, 18, 476, 732);
  ctx.strokeStyle = 'rgba(218, 178, 102, 0.22)';
  ctx.lineWidth = 1.2;
  ctx.strokeRect(25, 25, 462, 718);

  ctx.font = `700 22px ${SLATE_SERIF}`;
  ctx.textAlign = 'center';
  drawChalkText(ctx, 'TRIAL DEBRIEF', 256, 62, '#f3d28b', 0.2);

  ctx.strokeStyle = 'rgba(236, 226, 204, 0.28)';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(40, 78); ctx.lineTo(472, 78); ctx.stroke();

  ctx.font = `700 50px ${CHALK_FONT}`;
  drawChalkText(ctx, `${formatStars(stars)} PASSED!`, 256, 138, '#a5f0be', 0.26);
  ctx.font = `600 15px ${SLATE_MONO}`;
  drawChalkText(ctx, stageShort.toUpperCase(), 256, 170, '#ebd093', 0.16);
  if (avgCallMs && paceGrade) {
    ctx.font = `700 14px ${SLATE_MONO}`;
    drawChalkText(ctx, `${paceGrade.icon} AVG ${(avgCallMs / 1000).toFixed(1)}s · ${paceGrade.grade}`, 256, 198, paceGrade.color, 0.16);
  }

  ctx.strokeStyle = 'rgba(236, 226, 204, 0.24)';
  ctx.beginPath(); ctx.moveTo(40, 216); ctx.lineTo(472, 216); ctx.stroke();

  ctx.textAlign = 'left';
  ctx.font = `700 15px ${SLATE_MONO}`;
  drawChalkText(ctx, '⚡ SHARPEST BEDS', 44, 254, '#a5f0be', 0.16);
  let y = 300;
  const fastList = fastest.length ? fastest : [{ label: 'Clean across the board!', detail: '' }];
  for (const f of fastList.slice(0, 3)) {
    ctx.font = `700 32px ${CHALK_FONT}`;
    drawChalkText(ctx, `✓ ${f.label}${f.detail ? ` (${f.detail})` : ''}`.slice(0, 28), 48, y, '#d4fae0', 0.2);
    y += 48;
  }

  y = Math.max(y + 18, 458);
  ctx.strokeStyle = 'rgba(236, 226, 204, 0.24)';
  ctx.beginPath(); ctx.moveTo(40, y - 28); ctx.lineTo(472, y - 28); ctx.stroke();

  ctx.font = `700 15px ${SLATE_MONO}`;
  drawChalkText(ctx, '🎯 DRILL NEXT (WEAK SPOTS)', 44, y + 4, '#ffd37d', 0.16);
  y += 50;
  const weakList = needsWork.length ? needsWork : [{ label: 'Zero weak spots spotted!', detail: '' }];
  for (const w of weakList.slice(0, 3)) {
    ctx.font = `700 30px ${CHALK_FONT}`;
    drawChalkText(ctx, `• ${w.label}${w.detail ? ` (${w.detail})` : ''}`.slice(0, 28), 48, y, '#fce2a8', 0.2);
    y += 46;
  }

  ctx.strokeStyle = 'rgba(236, 226, 204, 0.24)';
  ctx.beginPath(); ctx.moveTo(40, 668); ctx.lineTo(472, 668); ctx.stroke();
  ctx.textAlign = 'center';
  ctx.font = `700 15px ${SLATE_MONO}`;
  drawChalkText(ctx, conqueredCount > 0
    ? `🏆 ${conqueredCount} STUMPER${conqueredCount > 1 ? 'S' : ''} CONQUERED THIS LEVEL!`
    : 'TRY WEAK-SPOT WARM-UP IN CHALLENGES!', 256, 712, conqueredCount > 0 ? '#ffe394' : '#ebd093', 0.16);
  ctx.restore();
  chalkTex.needsUpdate = true;
  if (typeof syncLandMiniSlate === 'function') syncLandMiniSlate({ visible: false });
}

// Smart router for non-x01 drill levels: Instructions & Method -> Left Door, Live Score & Pips -> Right Door!
function renderChalkboard({ header = 'OCHE SLATE', big = '148', sub = '', lines = [], chalkSteps = null, footer = '' }) {
  renderLeftSlate({ header, big, sub, lines, chalkSteps, footer });
  renderProgressSlate();
}

// Authentic British Pub Match Chalkboard (Hand-Chalked Scored | To Go with curved chalk strike-throughs & live Finish Circles!)
function renderMatchChalkboard({
  title = 'CHAMPIONSHIP 501',
  leftName = 'YOU',
  rightName = 'RIVAL',
  leftRows = [{ scored: null, rem: 501 }],
  rightRows = null,
  pendingLeft = null,   // { scored: '?' | 85, rem: '?' | '…', note?: string }
  pendingRight = null,
  footer = '',
  footer2 = '',
  circleMode = 'auto',  // 'auto' (circle any live 2..170 non-bogey rem) | 'explicit' (Chalker: only circle rows marked r.circled)
  activeSide = null,    // 'A' | 'B' | null
}) {
  lastChalkDraw = { fn: 'match', args: { title, leftName, rightName, leftRows, rightRows, pendingLeft, pendingRight, footer, footer2, circleMode, activeSide } };
  footer = adaptCopyForInput(footer);
  footer2 = adaptCopyForInput(footer2);
  const ctx = chalkCtx;
  ctx.save();
  beginSlateTransform(ctx); // crisp logical 512x768 -> pure POT slate texture!
  drawSlateBackdrop(ctx);

  // Double-ruled pub slate border
  ctx.strokeStyle = 'rgba(236, 224, 196, 0.36)';
  ctx.lineWidth = 2.6;
  ctx.strokeRect(18, 18, 476, 732);
  ctx.strokeStyle = 'rgba(218, 178, 102, 0.22)';
  ctx.lineWidth = 1.2;
  ctx.strokeRect(25, 25, 462, 718);

  // Title bar
  ctx.font = `700 23px ${SLATE_SERIF}`;
  ctx.textAlign = 'center';
  drawChalkText(ctx, title.toUpperCase(), 256, 58, '#f3d28b', 0.2);

  ctx.strokeStyle = 'rgba(236, 226, 204, 0.30)';
  ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.moveTo(34, 74); ctx.lineTo(478, 74); ctx.stroke();

  // Organic hand-drawn curved chalk strike-through!
  const drawStrike = (cx, cy, w) => {
    ctx.save();
    ctx.lineCap = 'round';
    ctx.strokeStyle = 'rgba(242, 234, 214, 0.32)';
    ctx.lineWidth = 5.5;
    ctx.beginPath();
    ctx.moveTo(cx - w * 0.56, cy + 7);
    ctx.quadraticCurveTo(cx - 2, cy - 6, cx + w * 0.56, cy - 17);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(244, 236, 218, 0.80)';
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.moveTo(cx - w * 0.54, cy + 8);
    ctx.quadraticCurveTo(cx + 1, cy - 5, cx + w * 0.55, cy - 16);
    ctx.stroke();
    ctx.restore();
  };

  // Authentic hand-chalked Finish Circle drawn around live checkoutable totals (2–170, NEVER the 7 bogeys!)
  const drawChalkCircle = (cx, cy, rx, ry) => {
    ctx.save();
    ctx.translate(cx, cy - 10);
    ctx.rotate(-0.045);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    const traceLoop = (scaleX, scaleY, startA, endA) => {
      ctx.beginPath();
      const steps = 28;
      for (let i = 0; i <= steps; i++) {
        const t = i / steps;
        const a = startA + (endA - startA) * t;
        const wob = 1 + Math.sin(a * 3 + 0.7) * 0.045 + Math.cos(a * 2 - 0.4) * 0.03;
        const px = Math.cos(a) * rx * scaleX * wob;
        const py = Math.sin(a) * ry * scaleY * wob;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();
    };

    ctx.strokeStyle = 'rgba(255, 224, 128, 0.30)';
    ctx.lineWidth = 6.2;
    traceLoop(1.02, 1.03, -Math.PI * 0.55, Math.PI * 1.56);

    ctx.strokeStyle = 'rgba(255, 234, 154, 0.90)';
    ctx.lineWidth = 2.9;
    traceLoop(1.0, 1.0, -Math.PI * 0.58, Math.PI * 1.58);
    ctx.restore();
  };

  const drawColumn = (name, rows, pending, x0, colW, bigScale = false) => {
    const midX = x0 + colW * 0.5;
    const scoreX = x0 + colW * 0.25;
    const remX = x0 + colW * 0.72;

    // Player Name header
    ctx.textAlign = 'center';
    ctx.font = bigScale ? `700 28px ${SLATE_SERIF}` : `700 23px ${SLATE_SERIF}`;
    drawChalkText(ctx, name.toUpperCase(), midX, 108, '#f5d287', 0.2);

    // Sub-headers: SCORED | TO GO
    ctx.fillStyle = 'rgba(236, 226, 204, 0.55)';
    ctx.font = `700 12px ${SLATE_MONO}`;
    ctx.fillText('SCORED', scoreX, 132);
    ctx.fillText('TO GO', remX, 132);

    // Build visible rows (auto-scroll to last 8 entries if leg gets long!)
    const all = rows.slice();
    if (pending) all.push({ ...pending, isPending: true });
    const maxVisible = 8;
    const visible = all.length > maxVisible ? all.slice(all.length - maxVisible) : all;

    const rowH = 58;
    let y = 186;
    for (let i = 0; i < visible.length; i++) {
      const r = visible[i];
      const isLast = i === visible.length - 1;
      const isActiveRem = isLast && !r.isPending;
      const hasNextValid = !isLast && !(visible[i + 1].isPending && visible[i + 1].rem === '…');

      // Scored column (left half) — hand-chalked Caveat numerals
      if (r.scored !== null && r.scored !== undefined && r.scored !== '') {
        ctx.textAlign = 'center';
        if (r.scored === '?') {
          ctx.font = bigScale ? `700 40px ${CHALK_FONT}` : `700 35px ${CHALK_FONT}`;
          drawChalkText(ctx, '?', scoreX, y + 2, '#ffe08a', 0.26);
        } else if (r.scored === 'BUST') {
          ctx.font = `700 23px ${CHALK_FONT}`;
          drawChalkText(ctx, 'BUST', scoreX, y, '#f6a29a', 0.22);
        } else {
          const bigHit = typeof r.scored === 'number' && r.scored >= 100;
          const col = r.isPending ? '#a5f0be' : bigHit ? '#ffe79e' : 'rgba(240, 232, 212, 0.84)';
          ctx.font = bigScale ? `700 38px ${CHALK_FONT}` : `700 33px ${CHALK_FONT}`;
          drawChalkText(ctx, String(r.scored), scoreX, y + 2, col, 0.22);
        }
      }

      // Remaining ("TO GO") column (right half) — bold hand-chalked Caveat score!
      if (r.rem !== null && r.rem !== undefined && r.rem !== '') {
        ctx.textAlign = 'center';
        if (r.rem === '?') {
          ctx.font = bigScale ? `700 54px ${CHALK_FONT}` : `700 48px ${CHALK_FONT}`;
          drawChalkText(ctx, '?', remX, y + 4, '#ffe08a', 0.28);
        } else if (r.rem === '…') {
          ctx.fillStyle = 'rgba(236, 226, 204, 0.36)';
          ctx.font = `700 34px ${CHALK_FONT}`;
          ctx.fillText('…', remX, y);
        } else {
          const isZero = r.rem === 0 || r.rem === 'OUT';
          const numRem = typeof r.rem === 'number' ? r.rem : parseInt(r.rem, 10);
          const shouldCircle = isActiveRem && !isZero && isLiveFinishScore(numRem)
            && (circleMode === 'explicit' ? Boolean(r.circled) : true);
          const col = isZero ? '#92eda8' : shouldCircle ? '#ffe89e' : isActiveRem ? '#fff9e8' : 'rgba(236, 226, 204, 0.58)';
          ctx.font = isActiveRem || isZero
            ? (bigScale ? `700 54px ${CHALK_FONT}` : `700 48px ${CHALK_FONT}`)
            : (bigScale ? `700 42px ${CHALK_FONT}` : `700 37px ${CHALK_FONT}`);
          const txt = isZero ? '0 ✓' : String(r.rem);
          drawChalkText(ctx, txt, remX, y + 4, col, isActiveRem || isZero ? 0.28 : 0.16);
          if (shouldCircle) {
            const tw = ctx.measureText(txt).width;
            drawChalkCircle(remX, y + 2, Math.max(bigScale ? 34 : 30, tw * 0.62 + 12), bigScale ? 25 : 22);
          }
          if (hasNextValid && !isZero) {
            drawStrike(remX, y, Math.max(46, ctx.measureText(txt).width + 10));
          }
        }
      }
      y += rowH;
    }
  };

  if (rightRows) {
    // Classic 2-Column Pub 501 Chalkboard (YOU | RIVAL)
    ctx.strokeStyle = 'rgba(236, 226, 204, 0.36)';
    ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.moveTo(256, 76); ctx.lineTo(256, 658); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(34, 142); ctx.lineTo(478, 142); ctx.stroke();

    // Subtle thin sub-dividers between SCORED and TO GO inside each half
    ctx.strokeStyle = 'rgba(236, 226, 204, 0.16)';
    ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(132, 142); ctx.lineTo(132, 656); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(366, 142); ctx.lineTo(366, 656); ctx.stroke();

    drawColumn(leftName, leftRows, pendingLeft, 28, 222, false);
    drawColumn(rightName, rightRows, pendingRight, 262, 222, false);
  } else {
    // Single-Player 301/260 Pub Countdown Slate (SCORED | TO GO)
    ctx.strokeStyle = 'rgba(236, 226, 204, 0.32)';
    ctx.lineWidth = 2.2;
    ctx.beginPath(); ctx.moveTo(34, 142); ctx.lineTo(478, 142); ctx.stroke();
    ctx.strokeStyle = 'rgba(236, 226, 204, 0.22)';
    ctx.beginPath(); ctx.moveTo(222, 142); ctx.lineTo(222, 656); ctx.stroke();

    drawColumn(leftName, leftRows, pendingLeft, 44, 424, true);
  }

  // Bottom chalk tray note area
  ctx.strokeStyle = 'rgba(236, 226, 204, 0.28)';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(34, 662); ctx.lineTo(478, 662); ctx.stroke();
  ctx.textAlign = 'center';
  if (footer) {
    ctx.font = `700 18.5px ${SLATE_MONO}`;
    drawChalkText(ctx, footer.slice(0, 38), 256, 695, '#f6eedc', 0.16);
  }
  if (footer2) {
    ctx.font = `700 26px ${CHALK_FONT}`;
    drawChalkText(ctx, footer2.slice(0, 44), 256, 731, '#ebd093', 0.2);
  }

  ctx.restore();
  chalkTex.needsUpdate = true;
  if (typeof syncLandMiniSlate === 'function') {
    syncLandMiniSlate({ visible: true, title, leftName, rightName, leftRows, rightRows, circleMode, activeSide });
  }
}

function redrawDynamicSlatesAndPlaque() {
  if (lastLeftSlateDraw) renderLeftSlate(lastLeftSlateDraw);
  if (lastChalkDraw) {
    if (lastChalkDraw.fn === 'match') renderMatchChalkboard(lastChalkDraw.args);
    else if (lastChalkDraw.fn === 'progress') renderProgressSlate();
    else if (lastChalkDraw.fn === 'debrief') renderTrialDebriefSlate(lastChalkDraw.args);
    else if (lastChalkDraw.fn === 'tutorial' && lastRightTutorialArgs) renderRightTutorialSlate(lastRightTutorialArgs);
    else if (lastChalkDraw.args) renderChalkboard(lastChalkDraw.args);
  }
  if (typeof renderRecordsPlaque === 'function') renderRecordsPlaque();
  chalkTex.needsUpdate = true;
  leftChalkTex.needsUpdate = true;
}

// Re-render BOTH live 3D Welsh slates once Caveat & Fraunces finish loading so hand-chalked glyphs snap in cleanly!
if (document.fonts && document.fonts.ready) {
  document.fonts.ready.then(() => {
    redrawDynamicSlatesAndPlaque();
  });
}

/* ============================================================================
   6. BUILD THE 3D PUB SCENE, CABINET, BOARD, LAMPS & PROPS (STAGE 2 MERGED PBR)
   ============================================================================ */
const woodPBR = makeWoodPBRMaps('#452315', '#1b0c06');
const brickPBR = makeBrickPBRMaps();
const brassRoughMap = makeBrushedBrassRoughnessMap();
const slateBumpMap = makeSlateBumpMap();

const darkWoodMat = new THREE.MeshStandardMaterial({
  map: woodPBR.map,
  bumpMap: woodPBR.bumpMap,
  bumpScale: 0.012,
  roughnessMap: woodPBR.roughnessMap,
  roughness: 0.84,
  metalness: 0.03,
  envMapIntensity: 0.52,
});
const brassMat = new THREE.MeshStandardMaterial({
  color: 0xe0b562,
  roughnessMap: brassRoughMap,
  roughness: 0.30,
  metalness: 0.88,
  envMapIntensity: 1.35,
});
const wireMat = new THREE.MeshStandardMaterial({
  color: 0xd8cbb0,
  roughness: 0.34,
  metalness: 0.84,
  envMapIntensity: 1.15,
});
const clipMat = new THREE.MeshStandardMaterial({
  color: 0xbeb9ad,
  roughness: 0.32,
  metalness: 0.80,
  envMapIntensity: 1.15,
});

// Static geometry buckets — merged into single draw calls at the end of Section 6!
const woodStaticParts = [];
const brassStaticParts = [];
const wireStaticParts = [];
const clipStaticParts = [];
const glassStaticParts = [];
function pushStatic(bucket, geometry, pos = [0, 0, 0], rot = [0, 0, 0], parentMatrix = null) {
  const local = makeTransformMatrix(pos, rot);
  const matrix = parentMatrix ? parentMatrix.clone().multiply(local) : local;
  bucket.push({ geometry, matrix });
}

// Back Pub Victorian Brick Wall + Peripheral Warm Leaded Pub-Glass Mullion Glow
const brickWall = new THREE.Mesh(
  new THREE.PlaneGeometry(24, 14),
  new THREE.MeshStandardMaterial({
    map: brickPBR.map,
    bumpMap: brickPBR.bumpMap,
    bumpScale: 0.022,
    roughnessMap: brickPBR.roughnessMap,
    roughness: 0.90,
    metalness: 0.02,
    envMapIntensity: 0.45,
  })
);
brickWall.position.set(0.4, 0, -1.28);
brickWall.receiveShadow = true;
scene.add(brickWall);

const pubGlassMat = new THREE.MeshBasicMaterial({ map: makePubGlassTexture(), color: 0xffd291, transparent: true, opacity: 0.88, depthWrite: false });
const _winPaneGeo = new THREE.PlaneGeometry(2.58, 5.08);
const _winTopGeo = new THREE.BoxGeometry(2.86, 0.16, 0.14);
const _winBotGeo = new THREE.BoxGeometry(2.90, 0.18, 0.18);
const _winStileGeo = new THREE.BoxGeometry(0.16, 5.08, 0.12);
const wallWoodStaticParts = [];
[-6.05, 6.45].forEach(wx => {
  const wm = makeTransformMatrix([wx, 0.45, -1.14]);
  pushStatic(glassStaticParts, _winPaneGeo, [0, 0, -0.02], [0, 0, 0], wm);
  pushStatic(wallWoodStaticParts, _winTopGeo, [0, 2.62, 0.01], [0, 0, 0], wm);
  pushStatic(wallWoodStaticParts, _winBotGeo, [0, -2.63, 0.03], [0, 0, 0], wm);
  pushStatic(wallWoodStaticParts, _winStileGeo, [-1.35, 0, 0], [0, 0, 0], wm);
  pushStatic(wallWoodStaticParts, _winStileGeo, [1.35, 0, 0], [0, 0, 0], wm);
});
_winPaneGeo.dispose(); _winTopGeo.dispose(); _winBotGeo.dispose(); _winStileGeo.dispose();

// Warm mahogany dado wainscoting rail running behind the cabinet for authentic pub-room depth
const _dadoGeo = new THREE.BoxGeometry(20, 0.22, 0.14);
pushStatic(wallWoodStaticParts, _dadoGeo, [0.2, -2.92, -1.16]);
_dadoGeo.dispose();

// Open Mahogany Dartboard Cabinet
const cabinetGroup = new THREE.Group();
scene.add(cabinetGroup);

const _backGeo = new THREE.BoxGeometry(5.3, 5.4, 0.25);
const _topRailGeo = new THREE.BoxGeometry(5.55, 0.34, 0.68);
const _botRailGeo = new THREE.BoxGeometry(5.55, 0.44, 0.72);
const _sideGeo = new THREE.BoxGeometry(0.26, 5.06, 0.62);
const _brassTrimGeo = new THREE.BoxGeometry(5.26, 0.04, 0.036);
pushStatic(woodStaticParts, _backGeo, [0, 0, -0.52]);
pushStatic(woodStaticParts, _topRailGeo, [0, 2.7, -0.3]);
pushStatic(woodStaticParts, _botRailGeo, [0, -2.77, -0.26]);
pushStatic(woodStaticParts, _sideGeo, [-2.62, -0.01, -0.3]);
pushStatic(woodStaticParts, _sideGeo, [2.62, -0.01, -0.3]);
pushStatic(brassStaticParts, _brassTrimGeo, [0, 2.505, 0.022]);
pushStatic(brassStaticParts, _brassTrimGeo, [0, -2.525, 0.062]);
_backGeo.dispose(); _topRailGeo.dispose(); _botRailGeo.dispose(); _sideGeo.dispose(); _brassTrimGeo.dispose();

// Open Left Door (Symmetrical Welsh Coaching & Instructions Slate)
const leftDoorPivot = new THREE.Group();
leftDoorPivot.position.set(-2.72, 0, 0.02);
leftDoorPivot.rotation.y = 0.36;
cabinetGroup.add(leftDoorPivot);
const leftDoorMat4 = makeTransformMatrix([-2.72, 0, 0.02], [0, 0.36, 0]);
const _doorGeo = new THREE.BoxGeometry(2.65, 5.15, 0.16);
const _ledgeGeo = new THREE.BoxGeometry(2.14, 0.12, 0.26);
const _ledgeLipGeo = new THREE.BoxGeometry(2.14, 0.044, 0.032);
const _ledgeBeadGeo = new THREE.BoxGeometry(2.12, 0.015, 0.014);
pushStatic(woodStaticParts, _doorGeo, [-1.32, 0, 0], [0, 0, 0], leftDoorMat4);
pushStatic(woodStaticParts, _ledgeGeo, [-1.32, -2.26, 0.16], [0, 0, 0], leftDoorMat4);
pushStatic(woodStaticParts, _ledgeLipGeo, [-1.32, -2.182, 0.274], [0, 0, 0], leftDoorMat4);
pushStatic(brassStaticParts, _ledgeBeadGeo, [-1.32, -2.202, 0.292], [0, 0, 0], leftDoorMat4);

const leftSlateMesh = new THREE.Mesh(
  new THREE.PlaneGeometry(2.26, 4.32),
  new THREE.MeshStandardMaterial({
    map: leftChalkTex,
    bumpMap: slateBumpMap,
    bumpScale: 0.004,
    roughness: 0.90,
    metalness: 0.02,
    envMapIntensity: 0.40,
  })
);
leftSlateMesh.position.set(-1.32, 0.04, 0.095);
leftSlateMesh.receiveShadow = true;
leftDoorPivot.add(leftSlateMesh);

// 3D Victorian Cast-Bronze & Antique-Brass "PUB RECORDS" Honour Plaque mounted flush on the lower cabinet rail (pure POT texture, exact 11.5:1 logical aspect, 1 draw call!)
const PLAQUE_W = 1840, PLAQUE_H = 160;
const plaqueCanvas = document.createElement('canvas');
plaqueCanvas.width = PLAQUE_TEX_W; plaqueCanvas.height = PLAQUE_TEX_H;
const plaqueCtx = getSafe2DContext(plaqueCanvas);
const plaqueTex = new THREE.CanvasTexture(plaqueCanvas);
plaqueTex.colorSpace = THREE.SRGBColorSpace;
plaqueTex.anisotropy = safeMaxAniso;
plaqueTex.minFilter = THREE.LinearMipmapLinearFilter;
plaqueTex.magFilter = THREE.LinearFilter;

const plaqueBumpCanvas = document.createElement('canvas');
plaqueBumpCanvas.width = PLAQUE_TEX_W; plaqueBumpCanvas.height = PLAQUE_TEX_H;
const plaqueBumpCtx = getSafe2DContext(plaqueBumpCanvas);
const plaqueBumpTex = new THREE.CanvasTexture(plaqueBumpCanvas);
plaqueBumpTex.anisotropy = safeMaxAniso;

function drawPlaqueNotchedPath(ctx, x, y, w, h, cut) {
  ctx.beginPath();
  ctx.moveTo(x + cut, y);
  ctx.lineTo(x + w - cut, y);
  ctx.lineTo(x + w, y + cut);
  ctx.lineTo(x + w, y + h - cut);
  ctx.lineTo(x + w - cut, y + h);
  ctx.lineTo(x + cut, y + h);
  ctx.lineTo(x, y + h - cut);
  ctx.lineTo(x, y + cut);
  ctx.closePath();
}

function renderRecordsPlaque() {
  const ctx = plaqueCtx;
  const bctx = plaqueBumpCtx;
  const W = PLAQUE_W, H = PLAQUE_H;
  ctx.save();
  bctx.save();
  ctx.setTransform(PLAQUE_TEX_W / W, 0, 0, PLAQUE_TEX_H / H, 0, 0);
  bctx.setTransform(PLAQUE_TEX_W / W, 0, 0, PLAQUE_TEX_H / H, 0, 0);

  // 1. Muted Satin Antique-Brass Outer Stepped Bevel Frame (no neon orange glare!)
  const rimGrad = ctx.createLinearGradient(0, 0, 0, H);
  rimGrad.addColorStop(0.00, '#c8a55c');
  rimGrad.addColorStop(0.16, '#967130');
  rimGrad.addColorStop(0.50, '#745420');
  rimGrad.addColorStop(0.84, '#9d7936');
  rimGrad.addColorStop(1.00, '#5a3f16');
  ctx.fillStyle = rimGrad;
  ctx.fillRect(0, 0, W, H);

  // Subtle top bevel catch-light & bottom edge shadow
  ctx.fillStyle = 'rgba(255, 238, 190, 0.34)';
  ctx.fillRect(0, 0, W, 4);
  ctx.fillStyle = 'rgba(18, 10, 4, 0.58)';
  ctx.fillRect(0, H - 5, W, 5);

  // 2. Deep Recessed Blackened-Bronze / Victorian Enamel Inner Field
  const padX = 14, padY = 12;
  const innerW = W - padX * 2, innerH = H - padY * 2;
  const fieldGrad = ctx.createRadialGradient(W * 0.5, H * 0.42, 40, W * 0.5, H * 0.5, W * 0.56);
  fieldGrad.addColorStop(0.00, '#271c12');
  fieldGrad.addColorStop(0.55, '#19120b');
  fieldGrad.addColorStop(1.00, '#100b06');
  ctx.save();
  drawPlaqueNotchedPath(ctx, padX, padY, innerW, innerH, 14);
  ctx.fillStyle = fieldGrad;
  ctx.fill();
  ctx.clip();

  // Fine horizontal brushed-bronze metal grain across recessed field
  for (let y = padY; y < padY + innerH; y += 3) {
    ctx.fillStyle = (y % 6 === 0) ? 'rgba(245, 214, 145, 0.028)' : 'rgba(0, 0, 0, 0.06)';
    ctx.fillRect(padX, y, innerW, 1.5);
  }
  // Recessed inner-bevel shadow along top & sides
  const topShad = ctx.createLinearGradient(0, padY, 0, padY + 18);
  topShad.addColorStop(0, 'rgba(0, 0, 0, 0.68)');
  topShad.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = topShad;
  ctx.fillRect(padX, padY, innerW, 18);
  ctx.restore();

  // Outer brass lip outline + notched antique-gold filigree inner rule
  drawPlaqueNotchedPath(ctx, padX, padY, innerW, innerH, 14);
  ctx.strokeStyle = '#3a260d';
  ctx.lineWidth = 4;
  ctx.stroke();

  drawPlaqueNotchedPath(ctx, padX + 9, padY + 8, innerW - 18, innerH - 16, 10);
  ctx.strokeStyle = 'rgba(218, 178, 98, 0.68)';
  ctx.lineWidth = 2.6;
  ctx.stroke();

  // 3. Matching Sculpted Bump Map (raised brass rim, recessed field, raised corner rosettes & lettering)
  bctx.fillStyle = '#d8d8d8';
  bctx.fillRect(0, 0, W, H);
  drawPlaqueNotchedPath(bctx, padX, padY, innerW, innerH, 14);
  bctx.fillStyle = '#383838';
  bctx.fill();
  drawPlaqueNotchedPath(bctx, padX + 9, padY + 8, innerW - 18, innerH - 16, 10);
  bctx.strokeStyle = '#c4c4c4';
  bctx.lineWidth = 3;
  bctx.stroke();

  // 4. Two Authentic Slotted Domed Antique-Brass Mounting Screws (centered left & right, 1:1 true circles!)
  [58, W - 58].forEach((sx, idx) => {
    const sy = H * 0.5;
    // Recessed brass grommet shadow
    ctx.beginPath(); ctx.arc(sx, sy + 2, 18, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(0, 0, 0, 0.65)'; ctx.fill();
    // Domed brushed-brass screw head
    const sg = ctx.createRadialGradient(sx - 5, sy - 6, 2, sx, sy, 16);
    sg.addColorStop(0, '#f4dca0');
    sg.addColorStop(0.55, '#b68c40');
    sg.addColorStop(1, '#4c3210');
    ctx.beginPath(); ctx.arc(sx, sy, 15.5, 0, Math.PI * 2);
    ctx.fillStyle = sg; ctx.fill();
    ctx.strokeStyle = '#2d1c08'; ctx.lineWidth = 2; ctx.stroke();
    // Angled screwdriver slot (slightly different natural torque angle per screw!)
    const ang = idx === 0 ? -0.42 : 0.36;
    ctx.save();
    ctx.translate(sx, sy); ctx.rotate(ang);
    ctx.fillStyle = '#241506'; ctx.fillRect(-11, -2.1, 22, 4.2);
    ctx.fillStyle = 'rgba(255, 240, 198, 0.42)'; ctx.fillRect(-10, 2.0, 20, 1.3);
    ctx.restore();
    // Bump dome
    const bg = bctx.createRadialGradient(sx - 3, sy - 3, 2, sx, sy, 16);
    bg.addColorStop(0, '#ffffff'); bg.addColorStop(1, '#555555');
    bctx.beginPath(); bctx.arc(sx, sy, 15.5, 0, Math.PI * 2);
    bctx.fillStyle = bg; bctx.fill();
  });

  // 5. Crisp Single-Row Embossed Champagne-Gold Serif Engraving (high-legibility even on phones!)
  const rec = (typeof mastery !== 'undefined' && mastery.data && mastery.data.records) ? mastery.data.records : { bestVisit: 0, count180: 0, legsWon501: 0 };
  const stars = (typeof mastery !== 'undefined' && typeof mastery.totalStars === 'function') ? mastery.totalStars() : 0;
  const maxStars = (typeof mastery !== 'undefined' && typeof mastery.maxCareerStars === 'function') ? mastery.maxCareerStars() : 36;
  const segments = [
    { txt: 'PUB RECORDS', font: '700 50px Georgia, "Times New Roman", serif', color: '#ebd08a' },
    { txt: '   ◆   ', font: '700 34px Georgia, serif', color: '#ba944c' },
    { txt: 'BEST ', font: '700 46px Georgia, "Times New Roman", serif', color: '#dfc07c' },
    { txt: `${rec.bestVisit || '—'}`, font: '700 60px Georgia, "Times New Roman", serif', color: '#fff1c8' },
    { txt: '   ·   ', font: '700 42px Georgia, serif', color: '#ba944c' },
    { txt: '180s ', font: '700 46px Georgia, "Times New Roman", serif', color: '#dfc07c' },
    { txt: `${rec.count180 || 0}`, font: '700 60px Georgia, "Times New Roman", serif', color: '#fff1c8' },
    { txt: '   ·   ', font: '700 42px Georgia, serif', color: '#ba944c' },
    { txt: 'STARS ', font: '700 46px Georgia, "Times New Roman", serif', color: '#dfc07c' },
    { txt: `${stars}/${maxStars} ★`, font: '700 58px Georgia, "Times New Roman", serif', color: '#fff1c8' },
  ];

  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';
  bctx.textBaseline = 'middle';
  bctx.textAlign = 'left';

  let totalW = 0;
  const widths = segments.map(s => {
    ctx.font = s.font;
    const w = ctx.measureText(s.txt).width;
    totalW += w;
    return w;
  });

  let cx = (W - totalW) * 0.5;
  const cy = H * 0.52;
  segments.forEach((s, i) => {
    ctx.font = s.font;
    // Recessed dark chiseled drop shadow beneath each letter
    ctx.fillStyle = 'rgba(0, 0, 0, 0.88)';
    ctx.fillText(s.txt, cx + 1.5, cy + 3.2);
    // Warm embossed gold fill
    ctx.fillStyle = s.color;
    ctx.fillText(s.txt, cx, cy);
    // Matching raised bump lettering
    bctx.font = s.font;
    bctx.fillStyle = '#c8c8c8';
    bctx.fillText(s.txt, cx, cy);
    cx += widths[i];
  });

  ctx.restore();
  bctx.restore();
  plaqueTex.needsUpdate = true;
  plaqueBumpTex.needsUpdate = true;
}
renderRecordsPlaque();
const _plaqueBackGeo = new THREE.BoxGeometry(3.76, 0.36, 0.036);
pushStatic(brassStaticParts, _plaqueBackGeo, [0, -2.77, 0.118]);
_plaqueBackGeo.dispose();
const recordsPlaqueMesh = new THREE.Mesh(
  new THREE.PlaneGeometry(3.68, 0.32),
  new THREE.MeshStandardMaterial({
    map: plaqueTex,
    bumpMap: plaqueBumpTex,
    bumpScale: 0.012,
    roughnessMap: brassRoughMap,
    roughness: 0.56,
    metalness: 0.34,
    envMapIntensity: 0.72,
  })
);
recordsPlaqueMesh.position.set(0, -2.77, 0.138);
cabinetGroup.add(recordsPlaqueMesh);


// Render Anatomically Accurate 5-Digit Pub Off-Hand (assets/hand_cradle.png) Cradling Your Dynamic Equipped 3D Dart Set!
function buildHandWithDartsSvg(spec, leftCount) {
  const hex = (n) => '#' + Number(n).toString(16).padStart(6, '0');
  const fCol = hex(spec.flightHex), tCol = hex(spec.trimHex), bCol = hex(spec.barrelHex), sCol = hex(spec.stemHex);
  const flightPattern = () => spec.pattern === 'leopard'
    ? `<circle cx="105" cy="-3.2" r="2.1" fill="#2a1509"/><circle cx="112" cy="1.8" r="1.9" fill="#2a1509"/><circle cx="101" cy="3.4" r="1.8" fill="#2a1509"/><circle cx="115" cy="-3.0" r="1.6" fill="#9a571c"/>`
    : spec.pattern === 'stripe'
      ? `<rect x="99" y="-8" width="3.0" height="16" fill="${tCol}" opacity="0.92"/><rect x="106" y="-6.8" width="2.0" height="13.6" fill="${tCol}" opacity="0.88"/>`
      : spec.pattern === 'chevron'
        ? `<path d="M99 -6.5 L107 0 L99 6.5" stroke="${tCol}" stroke-width="2.2" fill="none" stroke-linecap="round"/>`
        : `<rect x="102" y="-7.5" width="3.0" height="15" fill="${tCol}" opacity="0.86"/>`;

  // Sculpted dart resting across the open palm cradle (with soft contact shadow on palm!)
  const renderDart = (idx, tx, ty, rotDeg) => {
    const spent = idx >= leftCount ? ' spent' : '';
    return `<g class="hd-dart${spent}" transform="translate(${tx},${ty}) rotate(${rotDeg})">
      <!-- Soft cast shadow onto the palm & fingers -->
      <ellipse cx="64" cy="4.8" rx="46" ry="3.2" fill="rgba(34,14,6,0.34)"/>
      <!-- Metallic steel needle point -->
      <path d="M0 0 L22 -1.4 L22 1.4 Z" fill="url(#hdSteel)" stroke="#1b120d" stroke-width="0.65"/>
      <!-- Knurled tungsten/brass barrel with gold grip rings -->
      <rect x="21" y="-3.1" width="35" height="6.2" rx="2.2" fill="${bCol}" stroke="#1a100a" stroke-width="1.0"/>
      <line x1="29" y1="-2.9" x2="29" y2="2.9" stroke="#efd089" stroke-width="1.2"/>
      <line x1="35" y1="-2.9" x2="35" y2="2.9" stroke="#efd089" stroke-width="1.2"/>
      <line x1="41" y1="-2.9" x2="41" y2="2.9" stroke="#efd089" stroke-width="1.2"/>
      <line x1="47" y1="-2.9" x2="47" y2="2.9" stroke="#efd089" stroke-width="1.2"/>
      <line x1="23" y1="-1.4" x2="54" y2="-1.4" stroke="rgba(255,248,225,0.45)" stroke-width="0.95"/>
      <!-- Shaft / Stem + brass flight collar -->
      <rect x="56" y="-1.6" width="31" height="3.2" rx="1" fill="${sCol}" stroke="#1b110b" stroke-width="0.75"/>
      <rect x="83" y="-2.4" width="4.5" height="4.8" rx="0.8" fill="#dfb35c" stroke="#1b110b" stroke-width="0.7"/>
      <!-- Sculpted pear flight -->
      <path d="M87 0 L96 -9.0 L114 -8.5 L121 0 L114 8.5 L96 9.0 Z" fill="${fCol}" stroke="#20110a" stroke-width="1.2" stroke-linejoin="round"/>
      ${flightPattern()}
      <line x1="87" y1="0" x2="120" y2="0" stroke="rgba(255,244,214,0.52)" stroke-width="1.1"/>
    </g>`;
  };

  return `<img class="hand-darts-img" src="./assets/hand_cradle.png" alt="Off-hand holding darts" />
  <svg viewBox="0 0 210 120" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="hdSteel" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stop-color="#eef3f7"/>
        <stop offset="100%" stop-color="#7c8791"/>
      </linearGradient>
    </defs>
    <!-- 3 Angled Darts Nestled Naturally Across the Open Cupped Palm & Curled Fingers -->
    ${renderDart(2, 26, 67, -3)}
    ${renderDart(1, 20, 58, -7)}
    ${renderDart(0, 18, 49, -11)}
  </svg>`;
}

function renderHandDarts() {
  const wrap = document.getElementById('hand-darts');
  const fan = document.getElementById('hand-darts-fan');
  const lbl = document.getElementById('hand-darts-lbl');
  if (!wrap || !fan || !lbl) return;
  const spec = getDartSetSpec(typeof state !== 'undefined' ? state.dartSet : 'pub_brass');
  const left = typeof state !== 'undefined' ? Math.max(0, Math.min(3, state.dartsLeft || 0)) : 3;
  const hideForSpec = typeof state !== 'undefined' && (state.spectator && state.spectator.active);
  const isMarkingDone = typeof state !== 'undefined' && left === 0 && state.challenge && state.challenge.kind === 'marking';
  wrap.classList.toggle('hidden', !!hideForSpec || !!isMarkingDone);
  fan.innerHTML = buildHandWithDartsSvg(spec, left);
  lbl.textContent = left > 0 ? `${left} IN HAND` : 'EMPTY HAND';
}

function applyDartSetToRack(setId) {
  renderHandDarts();
}

// Open Right Door with Live 3D Hand-Chalked Welsh Slate
const rightDoorPivot = new THREE.Group();
rightDoorPivot.position.set(2.72, 0, 0.02);
rightDoorPivot.rotation.y = -0.36;
cabinetGroup.add(rightDoorPivot);
const rightDoorMat4 = makeTransformMatrix([2.72, 0, 0.02], [0, -0.36, 0]);
pushStatic(woodStaticParts, _doorGeo, [1.32, 0, 0], [0, 0, 0], rightDoorMat4);
pushStatic(woodStaticParts, _ledgeGeo, [1.32, -2.26, 0.16], [0, 0, 0], rightDoorMat4);
pushStatic(woodStaticParts, _ledgeLipGeo, [1.32, -2.182, 0.274], [0, 0, 0], rightDoorMat4);
pushStatic(brassStaticParts, _ledgeBeadGeo, [1.32, -2.202, 0.292], [0, 0, 0], rightDoorMat4);
_doorGeo.dispose(); _ledgeGeo.dispose(); _ledgeLipGeo.dispose(); _ledgeBeadGeo.dispose();

const slateMesh = new THREE.Mesh(
  new THREE.PlaneGeometry(2.26, 4.32),
  new THREE.MeshStandardMaterial({
    map: chalkTex,
    bumpMap: slateBumpMap,
    bumpScale: 0.004,
    roughness: 0.90,
    metalness: 0.02,
    envMapIntensity: 0.40,
  })
);
slateMesh.position.set(1.32, 0.04, 0.095);
slateMesh.receiveShadow = true;
rightDoorPivot.add(slateMesh);

// Realistic Pub Chalk Sticks (tapered wrapped stick + worn broken stub merged into 1 draw call!)
const chalkParts = [];
const _mainChalkGeo = new THREE.CylinderGeometry(0.023, 0.030, 0.34, 16);
const _mainChalkTip = new THREE.SphereGeometry(0.023, 12, 8);
const _stubChalkGeo = new THREE.CylinderGeometry(0.022, 0.026, 0.15, 14);
const _mainChalkMat = makeTransformMatrix([0.88, -2.172, 0.188], [0, 0.08, Math.PI / 2]);
pushStatic(chalkParts, _mainChalkGeo, [0, 0, 0], [0, 0, 0], _mainChalkMat);
pushStatic(chalkParts, _mainChalkTip, [0, 0.17, 0], [0, 0, 0], _mainChalkMat);
pushStatic(chalkParts, _stubChalkGeo, [1.24, -2.174, 0.214], [0, -0.32, Math.PI / 2]);
const chalkStick = new THREE.Mesh(
  mergeStaticGeometries(chalkParts),
  new THREE.MeshStandardMaterial({
    map: makeChalkStickTexture(),
    bumpMap: slateBumpMap,
    bumpScale: 0.003,
    roughness: 0.97,
    metalness: 0.0,
    envMapIntensity: 0.26,
  })
);
rightDoorPivot.add(chalkStick);
_mainChalkGeo.dispose(); _mainChalkTip.dispose(); _stubChalkGeo.dispose();

// Heirloom Mahogany & Ribbed Wool-Felt Chalkboard Wiper/Duster (seated squarely inside tray lip; handle + brass inlay merged at 0 extra draw calls!)
const wiperLocalPos = [1.74, -2.20, 0.172];
const wiperLocalRot = [0, -0.05, 0];
const wiperWorldMat4 = rightDoorMat4.clone().multiply(makeTransformMatrix(wiperLocalPos, wiperLocalRot));

// 1. Ribbed chalk-dusted wool-felt wiping pad (1 draw call)
const chalkSponge = new THREE.Mesh(
  new THREE.BoxGeometry(0.44, 0.082, 0.146),
  new THREE.MeshStandardMaterial({
    map: makeSpongeTexture(),
    bumpMap: slateBumpMap,
    bumpScale: 0.005,
    roughness: 0.97,
    metalness: 0.0,
    envMapIntensity: 0.28,
  })
);
chalkSponge.position.set(wiperLocalPos[0], wiperLocalPos[1] + 0.041, wiperLocalPos[2]);
chalkSponge.rotation.y = wiperLocalRot[1];
rightDoorPivot.add(chalkSponge);

// 2. Carved 3-tier waxed-mahogany finger-grip handle (merged into woodStaticParts -> 0 extra draw calls!)
const _wBaseGeo = new THREE.BoxGeometry(0.452, 0.032, 0.152);
const _wWaistGeo = new THREE.BoxGeometry(0.430, 0.026, 0.118);
const _wCrownGeo = new THREE.BoxGeometry(0.448, 0.034, 0.146);
pushStatic(woodStaticParts, _wBaseGeo, [0, 0.098, 0], [0, 0, 0], wiperWorldMat4);
pushStatic(woodStaticParts, _wWaistGeo, [0, 0.127, 0], [0, 0, 0], wiperWorldMat4);
pushStatic(woodStaticParts, _wCrownGeo, [0, 0.156, 0], [0, 0, 0], wiperWorldMat4);
_wBaseGeo.dispose(); _wWaistGeo.dispose(); _wCrownGeo.dispose();

// 3. Inlaid brushed-brass spine bar & twin rivets on top of handle (merged into brassStaticParts -> 0 extra draw calls!)
const _wBrassSpine = new THREE.BoxGeometry(0.24, 0.009, 0.042);
const _wBrassRivet = new THREE.CylinderGeometry(0.011, 0.011, 0.010, 10);
pushStatic(brassStaticParts, _wBrassSpine, [0, 0.176, 0], [0, 0, 0], wiperWorldMat4);
pushStatic(brassStaticParts, _wBrassRivet, [-0.172, 0.176, 0], [0, 0, 0], wiperWorldMat4);
pushStatic(brassStaticParts, _wBrassRivet, [0.172, 0.176, 0], [0, 0, 0], wiperWorldMat4);
_wBrassSpine.dispose(); _wBrassRivet.dispose();

// 4. Grounded chalk-dust smear & soft contact AO shadow on the right mahogany tray (1 draw call)
const trayDustMesh = new THREE.Mesh(
  new THREE.PlaneGeometry(1.78, 0.18),
  new THREE.MeshBasicMaterial({
    map: makeChalkTrayDustTexture(),
    transparent: true,
    depthWrite: false,
    opacity: 0.92,
  })
);
trayDustMesh.rotation.x = -Math.PI / 2;
trayDustMesh.position.set(1.36, -2.196, 0.184);
rightDoorPivot.add(trayDustMesh);

// Brass Cabinet Hinges (pushed into single merged brass hardware mesh!)
const _hingeGeo = new THREE.CylinderGeometry(0.048, 0.048, 0.38, 12);
[-1.7, 1.7].forEach(hy => {
  [-2.74, 2.74].forEach(hx => {
    pushStatic(brassStaticParts, _hingeGeo, [hx, hy, 0.05]);
  });
});
_hingeGeo.dispose();

// Overhead Victorian Green-Enamel & Brass Gooseneck Oche Lamp (positioned cleanly below Desktop top HUD!)
const lampGroup = new THREE.Group();
lampGroup.position.set(0, 2.74, 1.32);
scene.add(lampGroup);
const lampMat4 = makeTransformMatrix([0, 2.74, 1.32]);

// Curved brass gooseneck bracket rising from top rail into the green enamel shade
const gooseCurve = new THREE.CatmullRomCurve3([
  new THREE.Vector3(0, -0.18, -1.68),
  new THREE.Vector3(0, 0.42, -1.48),
  new THREE.Vector3(0, 0.50, -0.72),
  new THREE.Vector3(0, 0.22, -0.04),
]);
const _lampArmGeo = new THREE.TubeGeometry(gooseCurve, 24, 0.046, 10, false);
const _lampMountGeo = new THREE.CylinderGeometry(0.11, 0.13, 0.08, 16);
const _lampNeckGeo = new THREE.CylinderGeometry(0.095, 0.115, 0.16, 14);
const _lampRimGeo = new THREE.TorusGeometry(0.68, 0.028, 8, 32);
pushStatic(brassStaticParts, _lampArmGeo, [0, 0, 0], [0, 0, 0], lampMat4);
pushStatic(brassStaticParts, _lampMountGeo, [0, -0.18, -1.66], [0, 0, 0], lampMat4);
pushStatic(brassStaticParts, _lampNeckGeo, [0, 0.20, -0.03], [0.28, 0, 0], lampMat4);
pushStatic(brassStaticParts, _lampRimGeo, [0, -0.20, 0.072], [Math.PI / 2 + 0.34, 0, 0], lampMat4);
_lampArmGeo.dispose(); _lampMountGeo.dispose(); _lampNeckGeo.dispose(); _lampRimGeo.dispose();

const lampShade = new THREE.Mesh(
  new THREE.ConeGeometry(0.68, 0.44, 28, 1, true),
  new THREE.MeshStandardMaterial({
    color: 0x18522e,
    roughness: 0.20,
    metalness: 0.25,
    envMapIntensity: 1.25,
    side: THREE.DoubleSide,
  })
);
lampShade.rotation.x = 0.34;
lampGroup.add(lampShade);
const lampBulb = new THREE.Mesh(
  new THREE.SphereGeometry(0.15, 14, 14),
  new THREE.MeshBasicMaterial({ color: 0xffe6ad })
);
lampBulb.position.set(0, -0.09, 0.03);
lampGroup.add(lampBulb);

// Silky Volumetric Amber Oche Lamp Cone (soft view-normal Fresnel edge & vertical dissipation!)
const lampConeMat = new THREE.ShaderMaterial({
  uniforms: {
    uColor: { value: new THREE.Color(0xffd07a) },
    uIntensity: { value: 0.13 },
  },
  vertexShader: `
    varying vec2 vUv;
    varying vec3 vNormalV;
    varying vec3 vViewDir;
    void main() {
      vUv = uv;
      vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
      vNormalV = normalize(normalMatrix * normal);
      vViewDir = normalize(-mvPos.xyz);
      gl_Position = projectionMatrix * mvPos;
    }
  `,
  fragmentShader: `
    precision highp float;
    uniform vec3 uColor;
    uniform float uIntensity;
    varying vec2 vUv;
    varying vec3 vNormalV;
    varying vec3 vViewDir;
    void main() {
      // Smooth vertical falloff from bright bulb mouth (vUv.y = 1) down to invisible floor (vUv.y = 0)
      float vert = smoothstep(0.0, 0.82, vUv.y) * smoothstep(1.0, 0.88, vUv.y);
      // Soft edge fade so cone edges never look hard-edged
      float fresnel = pow(abs(dot(normalize(vNormalV), normalize(vViewDir))), 1.75);
      float alpha = vert * fresnel * uIntensity;
      gl_FragColor = vec4(uColor, alpha);
    }
  `,
  transparent: true,
  depthWrite: false,
  blending: THREE.AdditiveBlending,
  side: THREE.DoubleSide,
});
const lampCone = new THREE.Mesh(new THREE.ConeGeometry(2.75, 5.1, 32, 1, true), lampConeMat);
lampCone.position.set(0, -2.55, -0.78);
lampCone.rotation.x = 0.24;
lampCone.renderOrder = 2;
lampGroup.add(lampCone);

// The 3D Sisal Dartboard!
const boardGroup = new THREE.Group();
scene.add(boardGroup);

const { colorTex: boardTex, bumpTex: sisalBump } = makeSisalBoardTextures(safeMaxAniso, BOARD_TEX_SIZE);

// Board cylinder backing
const boardBody = new THREE.Mesh(
  new THREE.CylinderGeometry(R_BOARD_EDGE, R_BOARD_EDGE + 0.03, 0.36, 72),
  new THREE.MeshStandardMaterial({ color: 0x15171a, roughness: 0.92 })
);
boardBody.rotation.x = Math.PI / 2;
boardBody.position.z = -0.185;
boardBody.castShadow = true;
boardBody.receiveShadow = true;
boardGroup.add(boardBody);

// Matte brass outer rim ring (merged into static brass hardware!)
const _outerBandGeo = new THREE.TorusGeometry(R_BOARD_EDGE + 0.01, 0.042, 12, 72);
pushStatic(brassStaticParts, _outerBandGeo, [0, 0, -0.02]);
_outerBandGeo.dispose();

// Front Sisal Face (z = 0) — crisp raycast target with zero dart/wire shadow artifacts
const boardFace = new THREE.Mesh(
  new THREE.CircleGeometry(R_BOARD_EDGE, 96),
  new THREE.MeshStandardMaterial({
    map: boardTex,
    bumpMap: sisalBump,
    bumpScale: 0.009,
    roughness: 0.94,
    metalness: 0.02,
    envMapIntensity: 0.35,
  })
);
boardFace.position.z = 0;
boardFace.receiveShadow = false;
boardGroup.add(boardFace);

// Raised Matte Spider Wires (6 rings + number wire + 20 radial wires -> merged into ONE draw call!)
const wireZ = 0.012;
[R_INNER_BULL, R_OUTER_BULL, R_TREBLE_IN, R_TREBLE_OUT, R_DOUBLE_IN, R_DOUBLE_OUT].forEach(r => {
  const rg = new THREE.TorusGeometry(r, 0.009, 8, 96);
  pushStatic(wireStaticParts, rg, [0, 0, wireZ]);
  rg.dispose();
});
const _numWireGeo = new THREE.TorusGeometry(R_NUM_RING + 0.13, 0.013, 8, 96);
pushStatic(wireStaticParts, _numWireGeo, [0, 0, 0.02]);
_numWireGeo.dispose();

// 4 Iconic Brushed-Metal Number-Ring Mounting Clips (merged into 1 clip mesh + 4 rivets into brass mesh!)
const _clipTabGeo = new THREE.BoxGeometry(0.11, 0.085, 0.025);
const _clipRivetGeo = new THREE.CylinderGeometry(0.018, 0.018, 0.032, 10);
[-Math.PI * 0.255, Math.PI * 0.255, Math.PI * 0.745, -Math.PI * 0.745].forEach(ang => {
  const rClip = R_NUM_RING + 0.095;
  const cm = makeTransformMatrix([Math.sin(ang) * rClip, Math.cos(ang) * rClip, 0.024], [0, 0, -ang]);
  pushStatic(clipStaticParts, _clipTabGeo, [0, 0, 0], [0, 0, 0], cm);
  pushStatic(brassStaticParts, _clipRivetGeo, [0, 0, 0], [Math.PI / 2, 0, 0], cm);
});
_clipTabGeo.dispose(); _clipRivetGeo.dispose();

const _radLen = R_DOUBLE_OUT - R_OUTER_BULL;
const _radMid = (R_DOUBLE_OUT + R_OUTER_BULL) * 0.5;
const _radWireGeo = new THREE.CylinderGeometry(0.0075, 0.0075, _radLen, 6);
for (let i = 0; i < 20; i++) {
  const theta = (i + 0.5) * (Math.PI / 10);
  pushStatic(wireStaticParts, _radWireGeo, [Math.sin(theta) * _radMid, Math.cos(theta) * _radMid, wireZ], [0, 0, -theta]);
}
_radWireGeo.dispose();

// Flush static geometry buckets into merged single-draw-call meshes!
// Wall trim (pub window frames & dado rail) stays castShadow=false so grazing spotlight angles never produce shadow-acne flicker!
const mergedWoodMesh = new THREE.Mesh(mergeStaticGeometries(woodStaticParts), darkWoodMat);
mergedWoodMesh.castShadow = true;
mergedWoodMesh.receiveShadow = true;
scene.add(mergedWoodMesh);

const mergedWallWoodMesh = new THREE.Mesh(mergeStaticGeometries(wallWoodStaticParts), darkWoodMat);
mergedWallWoodMesh.castShadow = false;
mergedWallWoodMesh.receiveShadow = true;
scene.add(mergedWallWoodMesh);

const mergedBrassMesh = new THREE.Mesh(mergeStaticGeometries(brassStaticParts), brassMat);
mergedBrassMesh.castShadow = false;
scene.add(mergedBrassMesh);

const mergedWireMesh = new THREE.Mesh(mergeStaticGeometries(wireStaticParts), wireMat);
mergedWireMesh.castShadow = false;
boardGroup.add(mergedWireMesh);

const mergedClipMesh = new THREE.Mesh(mergeStaticGeometries(clipStaticParts), clipMat);
mergedClipMesh.castShadow = false;
boardGroup.add(mergedClipMesh);

const mergedGlassMesh = new THREE.Mesh(mergeStaticGeometries(glassStaticParts), pubGlassMat);
scene.add(mergedGlassMesh);

/* ============================================================================
   7. STAGE 2 PUB PMREM IBL & 4-LIGHT VENUE MOOD RIG
   ============================================================================ */
const dustGeo = new THREE.BufferGeometry();
const DUST_COUNT = 110;
const dustPos = new Float32Array(DUST_COUNT * 3);
const dustVel = [];
for (let i = 0; i < DUST_COUNT; i++) {
  dustPos[i * 3]     = (Math.random() - 0.5) * 6.5;
  dustPos[i * 3 + 1] = (Math.random() - 0.5) * 5.2;
  dustPos[i * 3 + 2] = 0.25 + Math.random() * 2.8;
  dustVel.push({
    vx: (Math.random() - 0.5) * 0.06,
    vy: 0.02 + Math.random() * 0.055,
    ph: Math.random() * Math.PI * 2,
  });
}
dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPos, 3));
const dustMat = new THREE.PointsMaterial({
  color: 0xf7dfaf, size: 0.038, transparent: true, opacity: 0.42,
  depthWrite: false, blending: THREE.AdditiveBlending,
});
const dustPoints = new THREE.Points(dustGeo, dustMat);
scene.add(dustPoints);

const lightingRig = createPubLightingRig({
  renderer,
  scene,
  postMat,
  brickWall,
  lampShade,
  lampBulb,
  lampConeMat,
  dustMat,
  pubGlassMat,
});
const mainSpot = lightingRig.mainSpot;
const boardLowerFill = lightingRig.boardLowerFill;

// Impact Chalk-Puff, Brass Sparks, Golden Confetti & 3D Expanding Shockwave Rings
const bursts = [];
const shockwaves = [];
function spawnBurst(x, y, kind = 'chalk') {
  const count = kind === 'gold' ? 42 : kind === 'spark' ? 14 : 16;
  const g = new THREE.BufferGeometry();
  const pos = new Float32Array(count * 3);
  const vels = [];
  for (let i = 0; i < count; i++) {
    pos[i * 3] = x; pos[i * 3 + 1] = y; pos[i * 3 + 2] = 0.05;
    const ang = Math.random() * Math.PI * 2;
    const spd = (kind === 'gold' ? 2.4 : kind === 'spark' ? 1.4 : 0.45) * (0.35 + Math.random() * 0.9);
    vels.push({ vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd + (kind === 'gold' ? 0.65 : 0.15), vz: 0.4 + Math.random() * 0.6 });
  }
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const m = new THREE.PointsMaterial({
    color: kind === 'gold' ? 0xffe494 : kind === 'spark' ? 0xffd27d : 0xefe7d1,
    size: kind === 'gold' ? 0.085 : kind === 'spark' ? 0.055 : 0.07,
    transparent: true, opacity: 0.92, depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const pts = new THREE.Points(g, m);
  scene.add(pts);
  bursts.push({ pts, vels, age: 0, life: kind === 'gold' ? 1.05 : kind === 'spark' ? 0.42 : 0.55 });
}

function spawnShockwave(x, y, colorHex = 0x7ae09f, maxScale = 3.2) {
  const mesh = new THREE.Mesh(
    new THREE.RingGeometry(0.08, 0.115, 32),
    new THREE.MeshBasicMaterial({ color: colorHex, transparent: true, opacity: 0.88, side: THREE.DoubleSide, depthWrite: false })
  );
  mesh.position.set(x, y, 0.036);
  scene.add(mesh);
  shockwaves.push({ mesh, age: 0, life: 0.48, maxScale });
}

function projectBoardToScreen(x = 0, y = 0) {
  const v = new THREE.Vector3(x, y, 0.05).project(camera);
  return {
    sx: Math.max(84, Math.min(window.innerWidth - 84, (v.x * 0.5 + 0.5) * window.innerWidth)),
    sy: Math.max(120, Math.min(window.innerHeight - 110, (-v.y * 0.5 + 0.5) * window.innerHeight)),
  };
}

function spawnCallout(text, { x = 0, y = 0.25, style = 'ok', center = false } = {}) {
  const layer = document.getElementById('callout-layer');
  if (!layer) return;
  const el = document.createElement('div');
  el.className = 'callout-pop ' + style;
  el.textContent = text;
  if (center) {
    el.style.left = '50%';
    el.style.top = '44%';
  } else {
    const p = projectBoardToScreen(x, y);
    const padX = Math.min(110, Math.max(76, window.innerWidth * 0.22));
    const padTop = window.innerWidth <= 780 ? 118 : 88;
    const padBot = window.innerWidth <= 780 ? 170 : 120;
    const sx = Math.max(padX, Math.min(window.innerWidth - padX, p.sx));
    const sy = Math.max(padTop, Math.min(window.innerHeight - padBot, p.sy));
    el.style.left = sx + 'px';
    el.style.top = sy + 'px';
  }
  layer.appendChild(el);
  setTimeout(() => { if (el.parentNode) el.parentNode.removeChild(el); }, style === 'big' ? 1700 : 1250);
}

/* ============================================================================
   8. 3D BOARD-PROJECTED CHALK OVERLAYS (Hover, Links, Aim High, Traps, Groups)
   ============================================================================ */
const overlayGroup = new THREE.Group();
overlayGroup.position.z = 0.018;
scene.add(overlayGroup);

// Persistent 3D cluster badges (e.g. "2× T19", "3× T20") next to stacked same-bed darts — independent of hint overlays!
const dartBadgeGroup = new THREE.Group();
dartBadgeGroup.position.z = 0.095;
scene.add(dartBadgeGroup);

function dartBedRingType(code) {
  if (!code || code === 'MISS') return 'miss';
  if (code === 'BULL' || code === '25') return 'bull';
  if (code[0] === 'T') return 't';
  if (code[0] === 'D') return 'd';
  return 's';
}

function makeClusterBadgeSprite(label, ringType = 't') {
  const c = document.createElement('canvas');
  c.width = 256; c.height = 128; // Pure POT!
  const ctx = getSafe2DContext(c);
  const palettes = {
    t:    { bg: 'rgba(54, 16, 14, 0.96)', stroke: '#ffd76a', txt: '#fff6dc' },
    d:    { bg: 'rgba(14, 46, 28, 0.96)', stroke: '#7ae09f', txt: '#eafff2' },
    bull: { bg: 'rgba(62, 42, 10, 0.96)', stroke: '#ffe48e', txt: '#fff9e0' },
    s:    { bg: 'rgba(20, 15, 11, 0.95)', stroke: '#ebd7b0', txt: '#fff8ea' },
    miss: { bg: 'rgba(58, 16, 14, 0.95)', stroke: '#f0786e', txt: '#ffd4cf' },
  };
  const pal = palettes[ringType] || palettes.s;
  ctx.save();
  ctx.scale(1, 128 / 96);
  ctx.fillStyle = pal.bg;
  ctx.strokeStyle = pal.stroke;
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.roundRect(10, 10, 236, 76, 24);
  ctx.fill();
  ctx.stroke();
  ctx.font = '800 52px "JetBrains Mono", ui-monospace, monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = pal.txt;
  ctx.fillText(label, 128, 49);
  ctx.restore();
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.generateMipmaps = false;
  tex.minFilter = THREE.LinearFilter;
  tex.needsUpdate = true;
  const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false, depthWrite: false });
  const sp = new THREE.Sprite(mat);
  sp.scale.set(0.84, 0.33, 1);
  sp.renderOrder = 25;
  return sp;
}

const hoverGroup = new THREE.Group();
hoverGroup.position.z = 0.022;
scene.add(hoverGroup);

// 3D Skill Aiming Reticle (Stationary target ring + live swaying crosshair on dartboard!)
const aimGroup = new THREE.Group();
aimGroup.position.z = 0.032;
aimGroup.visible = false;
scene.add(aimGroup);

const aimAnchorMat = new THREE.MeshBasicMaterial({ color: 0xf3cc7d, transparent: true, opacity: 0.62, side: THREE.DoubleSide, depthWrite: false });
const aimAnchorRing = new THREE.Mesh(
  new THREE.RingGeometry(0.115, 0.138, 32),
  aimAnchorMat
);
aimGroup.add(aimAnchorRing);

// 3D horizontal sight-rail across the aimed bed while locking Horizontal Line (keeps eyes on the 3D sisal!)
const aimHorizGeo = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(-0.65, 0, 0), new THREE.Vector3(0.65, 0, 0)]);
const aimHorizMat = new THREE.LineBasicMaterial({ color: 0xf3cc7d, transparent: true, opacity: 0.48 });
const aimHorizGuide = new THREE.Line(aimHorizGeo, aimHorizMat);
aimHorizGuide.visible = false;
aimGroup.add(aimHorizGuide);

// 3D vertical plumb guide line showing locked horizontal X while timing vertical release height!
const aimLineGeo = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(0, 0, 0), new THREE.Vector3(0, 1.75, 0)]);
const aimLineMat = new THREE.LineBasicMaterial({ color: 0xf3cc7d, transparent: true, opacity: 0.56 });
const aimLineGuide = new THREE.Line(aimLineGeo, aimLineMat);
aimLineGuide.visible = false;
aimGroup.add(aimLineGuide);

// 3D Oche Sweet-Window Bracket ticks framing Mardle's exact Early(High) <-> Late(Low) green release zone on-board!
const aimOcheBracketGeo = new THREE.BufferGeometry().setFromPoints([
  new THREE.Vector3(-0.14, 0.12, 0), new THREE.Vector3(0.14, 0.12, 0),
  new THREE.Vector3(-0.14, -0.12, 0), new THREE.Vector3(0.14, -0.12, 0),
]);
const aimOcheBracketMat = new THREE.LineBasicMaterial({ color: 0x7ae09f, transparent: true, opacity: 0.84 });
const aimOcheBracket = new THREE.LineSegments(aimOcheBracketGeo, aimOcheBracketMat);
aimOcheBracket.visible = false;
aimGroup.add(aimOcheBracket);

const aimCrosshair = new THREE.Group();
const aimCrossMat = new THREE.MeshBasicMaterial({ color: 0x7ae09f, transparent: true, opacity: 0.94, side: THREE.DoubleSide, depthWrite: false });
const _aimCrossParts = [
  { geometry: new THREE.RingGeometry(0.068, 0.088, 28) },
  { geometry: new THREE.CircleGeometry(0.022, 16) },
];
[
  [0, 0.118, 0.014, 0.064], [0, -0.118, 0.014, 0.064],
  [0.118, 0, 0.064, 0.014], [-0.118, 0, 0.064, 0.014],
].forEach(([tx, ty, tw, th]) => {
  _aimCrossParts.push({ geometry: new THREE.PlaneGeometry(tw, th), matrix: makeTransformMatrix([tx, ty, 0]) });
});
const aimCrossMesh = new THREE.Mesh(mergeStaticGeometries(_aimCrossParts), aimCrossMat);
_aimCrossParts.forEach(p => p.geometry.dispose());
aimCrosshair.add(aimCrossMesh);
aimGroup.add(aimCrosshair);

// Honest Visible 3D Dispersion Ring (exact landing footprint — sampleDartGrouping strictly clamps inside rMax!)
const aimDispersionGroup = new THREE.Group();
const aimDispRingMat = new THREE.MeshBasicMaterial({ color: 0x7ae09f, transparent: true, opacity: 0.62, side: THREE.DoubleSide, depthWrite: false });
const aimDispRingMesh = new THREE.Mesh(new THREE.RingGeometry(0.91, 1.0, 40), aimDispRingMat);
const aimDispFillMat = new THREE.MeshBasicMaterial({ color: 0x7ae09f, transparent: true, opacity: 0.11, side: THREE.DoubleSide, depthWrite: false });
const aimDispFillMesh = new THREE.Mesh(new THREE.CircleGeometry(0.91, 32), aimDispFillMat);
aimDispersionGroup.add(aimDispFillMesh);
aimDispersionGroup.add(aimDispRingMesh);
aimDispersionGroup.visible = false;
aimGroup.add(aimDispersionGroup);

// Live 3D Foreground Hand Dart (draws back with thumb pull & tracks horizontal alignment plane — zero board occlusion!)
const ocheHandDartGroup = new THREE.Group();
ocheHandDartGroup.visible = false;
scene.add(ocheHandDartGroup);
let ocheHandDartSetId = null;
let ocheHandDartMesh = null;

function makeBedShapeMesh(code, colorHex, opacity = 0.44, extra = {}) {
  let geo;
  if (code === 'BULL') {
    geo = new THREE.CircleGeometry(R_INNER_BULL, 32);
  } else if (code === '25') {
    geo = new THREE.RingGeometry(R_INNER_BULL, R_OUTER_BULL, 36);
  } else {
    const ring = code[0];
    const sec = parseInt(code.slice(1), 10);
    const idx = SECTOR_INDEX[sec];
    // Three.js RingGeometry theta starts at +X counterclockwise!
    // Sector center clockwise from +Y is idx*PI/10 -> CCW from +X is PI/2 - idx*PI/10
    const centerCCW = Math.PI / 2 - idx * (Math.PI / 10);
    const thetaStart = centerCCW - Math.PI / 20;
    let rIn, rOut;
    if (ring === 'D') { rIn = R_DOUBLE_IN; rOut = R_DOUBLE_OUT; }
    else if (ring === 'T') { rIn = R_TREBLE_IN; rOut = R_TREBLE_OUT; }
    else if (extra.aimHigh) { rIn = R_TREBLE_OUT + 0.02; rOut = R_DOUBLE_IN - 0.02; }
    else if (extra.innerOnly) { rIn = R_OUTER_BULL + 0.01; rOut = R_TREBLE_IN - 0.01; }
    else { rIn = R_OUTER_BULL; rOut = R_DOUBLE_IN; }
    geo = new THREE.RingGeometry(rIn, rOut, 18, 1, thetaStart, Math.PI / 10);
  }
  const mat = new THREE.MeshBasicMaterial({
    color: colorHex, transparent: true, opacity, depthWrite: false, side: THREE.DoubleSide,
  });
  return new THREE.Mesh(geo, mat);
}

function clearGroup(grp) {
  while (grp.children.length) {
    const ch = grp.children.pop();
    if (ch.geometry) ch.geometry.dispose();
    if (ch.material) {
      if (ch.material.map) ch.material.map.dispose();
      ch.material.dispose();
    }
  }
}

function buildFdiNumberOverlays(fdi, { showT = true, showD = true, link = true, pulseT = true, pulseD = true, dim = false } = {}) {
  if (!fdi) return { numberRings: [], numberLink: null };
  const rings = [];
  const goldHex = 0xffe082;
  const emHex = 0x7ae09f;
  const arcHex = fdi.sum === 25 ? 0x8cc9f5 : fdi.sum === 30 ? 0xf3cc7d : 0xffb37a;
  const op = dim ? 0.52 : 0.94;
  if (showT && showD && fdi.tNum === fdi.dNum) {
    // 75 ("All the 15s"): concentric gold + emerald rings around 15!
    rings.push({ sector: fdi.tNum, color: goldHex, opacity: op, pulse: pulseT, doubleRing: emHex });
  } else {
    if (showT) rings.push({ sector: fdi.tNum, color: goldHex, opacity: op, pulse: pulseT });
    if (showD) rings.push({ sector: fdi.dNum, color: emHex, opacity: op, pulse: pulseD });
  }
  const numberLink = (link && showT && showD && fdi.tNum !== fdi.dNum)
    ? { a: fdi.tNum, b: fdi.dNum, color: arcHex, opacity: dim ? 0.42 : 0.78 }
    : null;
  return { numberRings: rings, numberLink };
}

function showBoardOverlays({ highlights = [], link = null, aimHigh = null, trapBeds = [], groupRings = [], numberRings = [], numberLink = null }) {
  clearGroup(overlayGroup);
  for (const h of highlights) {
    const m = makeBedShapeMesh(h.code, h.color ?? 0xffe08a, Math.min(0.75, (h.opacity ?? 0.52) + 0.14), h);
    m.userData.pulse = true;
    m.userData.baseOp = m.material.opacity;
    overlayGroup.add(m);
  }
  if (aimHigh) {
    const m = makeBedShapeMesh(aimHigh, 0xf2ba5c, 0.34, { aimHigh: true });
    overlayGroup.add(m);
    const pb = parseBedCode(aimHigh);
    if (pb && pb.sector && SECTOR_INDEX[pb.sector] !== undefined) {
      const ca = SECTOR_INDEX[pb.sector] * (Math.PI / 10);
      const halfArc = (Math.PI / 10) * 0.78;
      const rArc = R_TREBLE_OUT + (R_DOUBLE_IN - R_TREBLE_OUT) * 0.62;
      const arcPts = [];
      for (let i = 0; i <= 14; i++) {
        const a = ca - halfArc + (i / 14) * halfArc * 2;
        arcPts.push(new THREE.Vector3(Math.sin(a) * rArc, Math.cos(a) * rArc, 0.032));
      }
      const arcCurve = new THREE.CatmullRomCurve3(arcPts);
      const aimArc = new THREE.Mesh(
        new THREE.TubeGeometry(arcCurve, 18, 0.022, 8, false),
        new THREE.MeshBasicMaterial({ color: 0xffd36e, transparent: true, opacity: 0.92 })
      );
      aimArc.userData.pulse = true;
      aimArc.userData.baseOp = 0.92;
      overlayGroup.add(aimArc);
    }
  }
  for (const tb of trapBeds) {
    const m = makeBedShapeMesh(tb, 0xd94338, 0.38);
    overlayGroup.add(m);
  }
  if (link && link.length === 2) {
    const p1 = bedToXY(link[0]);
    const p2 = bedToXY(link[1]);
    const mid = new THREE.Vector3((p1.x + p2.x) * 0.5, (p1.y + p2.y) * 0.5, 0.24);
    const curve = new THREE.QuadraticBezierCurve3(
      new THREE.Vector3(p1.x, p1.y, 0.026), mid, new THREE.Vector3(p2.x, p2.y, 0.026)
    );
    const tube = new THREE.Mesh(
      new THREE.TubeGeometry(curve, 28, 0.019, 8, false),
      new THREE.MeshBasicMaterial({ color: 0x9ed4f5, transparent: true, opacity: 0.84 })
    );
    tube.userData.pulse = true;
    tube.userData.baseOp = 0.84;
    overlayGroup.add(tube);
    for (const ep of [p1, p2]) {
      const dot = new THREE.Mesh(
        new THREE.SphereGeometry(0.044, 12, 12),
        new THREE.MeshBasicMaterial({ color: 0xffe494, transparent: true, opacity: 0.92 })
      );
      dot.position.set(ep.x, ep.y, 0.032);
      overlayGroup.add(dot);
    }
  }
  for (const gr of groupRings) {
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(0.17, 0.018, 8, 28),
      new THREE.MeshBasicMaterial({ color: gr.color, transparent: true, opacity: 0.85 })
    );
    ring.position.set(gr.x, gr.y, 0.03);
    overlayGroup.add(ring);
  }
  // Glowing 3D circles around outer-ring dartboard numbers (for 25 / 30 / 35 FDI visual memory & Pair Hunter!)
  for (const nr of numberRings) {
    const np = sectorNumberXY(nr.sector);
    const col = nr.color ?? 0xffe082;
    const baseOp = nr.opacity ?? 0.94;
    // Soft luminous halo behind the number so the white numeral lights up on the dark surround
    const halo = new THREE.Mesh(
      new THREE.CircleGeometry(0.184, 28),
      new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: baseOp * 0.22, depthWrite: false, side: THREE.DoubleSide })
    );
    halo.position.set(np.x, np.y, 0.028);
    if (nr.pulse) { halo.userData.pulse = true; halo.userData.baseOp = baseOp * 0.22; }
    overlayGroup.add(halo);

    // Crisp luminous chalk-glow circle framing the outer-ring number
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(0.188, 0.023, 10, 36),
      new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: baseOp })
    );
    ring.position.set(np.x, np.y, 0.036);
    if (nr.pulse) { ring.userData.pulse = true; ring.userData.baseOp = baseOp; }
    overlayGroup.add(ring);

    if (nr.doubleRing) {
      const outer = new THREE.Mesh(
        new THREE.TorusGeometry(0.236, 0.019, 10, 36),
        new THREE.MeshBasicMaterial({ color: nr.doubleRing, transparent: true, opacity: baseOp })
      );
      outer.position.set(np.x, np.y, 0.038);
      if (nr.pulse) { outer.userData.pulse = true; outer.userData.baseOp = baseOp; }
      overlayGroup.add(outer);
    }
  }
  if (numberLink && numberLink.a && numberLink.b && numberLink.a !== numberLink.b) {
    const p1 = sectorNumberXY(numberLink.a);
    const p2 = sectorNumberXY(numberLink.b);
    const midX = (p1.x + p2.x) * 0.5;
    const midY = (p1.y + p2.y) * 0.5;
    const mid = new THREE.Vector3(midX * 0.94, midY * 0.94, 0.24);
    const curve = new THREE.QuadraticBezierCurve3(
      new THREE.Vector3(p1.x, p1.y, 0.036), mid, new THREE.Vector3(p2.x, p2.y, 0.036)
    );
    const arc = new THREE.Mesh(
      new THREE.TubeGeometry(curve, 28, 0.014, 8, false),
      new THREE.MeshBasicMaterial({ color: numberLink.color ?? 0xf3cc7d, transparent: true, opacity: numberLink.opacity ?? 0.76 })
    );
    overlayGroup.add(arc);
  }
}

let hoveredBedCode = null;
function updateHoverBed(bed) {
  const key = bed ? `${bed.code}_${bed.sub}` : null;
  if (key === hoveredBedCode) return;
  hoveredBedCode = key;
  clearGroup(hoverGroup);
  const el = document.getElementById('hover-bed-val');
  if (!bed) { el.textContent = '—'; return; }
  if (bed.ring === 'NUM') {
    el.textContent = `Number ${bed.sector}`;
    const np = sectorNumberXY(bed.sector);
    const hRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.192, 0.018, 8, 32),
      new THREE.MeshBasicMaterial({ color: 0xf8dc94, transparent: true, opacity: 0.75 })
    );
    hRing.position.set(np.x, np.y, 0.04);
    const hDisc = new THREE.Mesh(
      new THREE.CircleGeometry(0.185, 24),
      new THREE.MeshBasicMaterial({ color: 0xf8dc94, transparent: true, opacity: 0.14, depthWrite: false, side: THREE.DoubleSide })
    );
    hDisc.position.set(np.x, np.y, 0.032);
    hoverGroup.add(hDisc, hRing);
    return;
  }
  el.textContent = bedPretty(bed.code);
  const m = makeBedShapeMesh(bed.code, 0xf8dc94, 0.34, { aimHigh: bed.sub === 'OS', innerOnly: bed.sub === 'IS' });
  hoverGroup.add(m);
}



/* ============================================================================
   9. 3D SCULPTED TUNGSTEN DARTS & PARABOLIC FLIGHT ENGINE (src/render/dart-rig.mjs)
   ============================================================================ */
let hitstopTimer = 0;
const {
  activeDarts,
  dartPoolGroup,
  buildDartMesh,
  disposeDartMesh,
  clearDarts,
  throwDartTo,
  updateDarts,
} = createDartRig({
  scene,
  brassMat,
  getDartSetId: () => (typeof state !== 'undefined' ? state.dartSet : 'pub_brass'),
  spawnBurst: (...a) => spawnBurst(...a),
  spawnShockwave: (...a) => spawnShockwave(...a),
  getCurTension: () => curTension,
  onCameraKick: (k) => { cameraKick = Math.max(cameraKick, k); },
  onClutchHitstop: (sec) => { hitstopTimer = Math.max(hitstopTimer, sec || 0.038); },
  consumeLaunchPos: () => {
    const p = (typeof state !== 'undefined' && state.pendingLaunchPos) ? state.pendingLaunchPos : null;
    if (typeof state !== 'undefined') state.pendingLaunchPos = null;
    return p;
  },
});

/* ============================================================================
   10. GAME CONTROLLER, SELF-PLAYING "OCHE GHOST" & 7-LEVEL PUB CAREER
   ============================================================================ */
const state = {
  stage: 'LEVEL_1',
  ghostMode: false,
  autoGhostEnabled: false,
  hintMode: 'auto', // 'auto' | 'always' | 'blind'
  difficulty: mastery.data.difficulty || 'adaptive',
  fdiPairsOnly: false,
  fdiBridgesOnly: false,
  weakSpotMode: false,
  warmUpRun: null, // { mode: 'first_pint' | 'bottleneck', total: 5, done: 0, ok: 0, focusIds: [], returnStage: 'LEVEL_1' }
  auditOnly: false,
  sectorComboTarget: 'off', // 'off' | 'random' | 'switch' | 20 | 19 | 18 | 17 | 16 | 15
  sectorComboThrowMode: 'machine', // 'machine' | 'throw'
  seenSectorComboTip: false,
  seenSwitchComboTip: false,
  inIntroDemo: false,
  introDemo: null,
  drawerSubTab: 'career', // 'career' | 'arcade' | 'match'
  matchFinishThrow: !!mastery.data.matchFinishThrow,
  dartSet: mastery.data.dartSet || 'pub_brass',
  venueMood: mastery.data.venueMood || 'auto', // 'auto' | 'boozer' | 'sunday' | 'league' | 'ally_pally'
  liveSlipChecks: true,
  markRival: true,
  favDouble: mastery.data.favDouble || 'D20', // 'D20' | 'D16' | 'D18'
  weakSideMode: false,
  gauntlet170Mode: false,
  gauntlet170Idx: 0,
  gauntlet170Streak: 0,
  dailyRun: null,
  chalkerMatch: null,
  g44Exam: null,
  l6ActiveStampId: null,
  activeStampByStage: {},
  chalkPadMode: true, // Default Chalk Slate ON inside On the Chalks Shifts I & II
  chalkPadDrillMode: false, // Default Pub Till ON in fast L1-L9 drills (1-click toggle to Chalk Slate!)
  rivalSkipFn: null,
  pwaInstallPrompt: null,
  pwaSwReady: false,
  sessionOk: 0,
  sessionTotal: 0,
  sessionLog: [],
  rivalPressure: false,
  aimMode: mastery.data.aimMode || 'oche', // 'oche' (Pullback & Release) | '2beat' | '3beat' | 'scatter'
  useAimGauge: (mastery.data.aimMode || 'oche') !== 'scatter',
  leftHanded: !!mastery.data.leftHanded,
  clinicUseOche: false,
  visitRhythm: { lastThrowAt: 0, lastIntervalMs: 0, streak: 0, label: null },
  lastThrownBed: null,
  lastOcheDiag: null,
  pendingLaunchPos: null,
  ocheRelockTimerId: null,
  flowBank: { ...createDefaultFlowBank(), ...(mastery.data.flowBank || {}) },
  mathFlow: flowStateFromMeter((mastery.data.flowBank && Number.isFinite(mastery.data.flowBank.meter)) ? mastery.data.flowBank.meter : DEFAULT_FLOW_METER),
  bevMatchVisitActive: false,
  isTouch: Boolean(window.matchMedia && window.matchMedia('(pointer: coarse)').matches && !window.matchMedia('(pointer: fine)').matches),
  inputMode: (window.matchMedia && window.matchMedia('(pointer: coarse)').matches && !window.matchMedia('(pointer: fine)').matches) ? 'touch' : 'desktop',
  lastPlayerInputAt: 0,
  ghostTimer: 0,
  briefingOpen: false,
  theaterOpen: false,
  theaterCtx: null,
  theaterClosing: false,
  theaterVoiceSeq: 0,
  theaterCloseSeq: 0,
  kevDemoActive: false,
  kevDemo: null,
  tutorialActive: false,
  tutorialIdx: 0,
  tutorialStep: null,
  tutorialTimer: null,
  tutorialReturnStage: 'LEVEL_0',
  clinicActive: false,
  clinicIdx: 0,
  clinicResults: [],
  clinicTimer: null,
  clinicPendingThrow: null,
  missedDoubleStreak: 0,
  nerveBeatAcc: 0,
  lastNerveVoiceAt: 0,
  zoneFlash: 0,
  lastSubStage: null,
  l3ThrowDone: false,
  seenBriefings: new Set(),
  seenFdiRules: { 25: false, 30: false, 35: false },
  introducedKevLive: false,
  challenge: null,
  challengeStartMs: 0,
  bellChimed: false,
  stepIndex: 0,
  remainingScore: 0,
  dartsLeft: 3,
  usedHint: false,
  hintShown: false,
  busy: false,
  advanceTimerId: null,
  numInput: '',
  autoCall: mastery.data.autoCall !== false,
  autoCallTimer: null,
  numDeltaText: '',
  numDeltaTimer: null,
  lastItemId: null,
  calibQueue: [],
  calibIndex: 0,
  calibStats: { ok: 0, total: 0, weakStages: new Set() },
  placement: null,
  // Pub Trial state (unlocked at 8/8 pips per level, or replayable anytime for higher Brass Stars!)
  inTrial: false,
  trialStep: 0,
  trialTotal: 5,
  trialFails: 0,
  trialQueue: [],
  trialJumpTarget: null,
  trialBevUsed: false,
  trialReadyNotified: {},
  postReadyReps: {},
  postTrialSlipReps: {},
  // Level 4: 301 / Under-260 Chalk & Countdown running leg
  leg301: { score: 301, startMode: 301, visitsDone: 0, nextMode: 'throw', rows: [{ scored: null, rem: 301 }] },
  // Level 9: Match Night (301 / 301 Double In / 501) vs. 5 Real-Physics Pub Bots + Visible Bot Flow
  rivalId: 'big_dave',
  matchGame: '501', // '301' | '301di' | '501'
  matchFormat: 'single', // 'single' | 'bo3'
  extraChallenge: null, // null | { id: 'bobs27'|'catch40'|'climb121', st: {...} }
  lastAimBed: null,
  lastAimXY: null,
  match501: {
    startScore: 501, doubleIn: false, playerIsIn: true, rivalIsIn: true,
    rivalFlow: 32, rivalFlowTier: 'steady', rivalFlowLabel: 'STEADY',
    playerScore: 501, rivalScore: 501, dartsThrown: 0, totalScored: 0,
    chalkOk: 0, chalkAttempts: 0, auditGood: 0, auditTotal: 0, auditNotes: [],
    visitNum: 1, lastDaveNote: '', finished: false,
    legsYou: 0, legsRival: 0, legNum: 1, rivalD1Darts: 0,
    playerRows: [{ scored: null, rem: 501 }],
    rivalRows: [{ scored: null, rem: 501 }],
  },
  spectator: {
    active: false,
    botA: 'nervy_nigel',
    botB: 'pub_shark',
    scores: [501, 501],
    d1Darts: [0, 0],
    rowsA: [{ scored: null, rem: 501 }],
    rowsB: [{ scored: null, rem: 501 }],
    turn: 0,
    visitNum: 1,
    timerId: null,
  },
};
document.body.classList.toggle('left-handed', !!state.leftHanded);

const RIVAL_ALIASES = { dave: 'big_dave', rita: 'pub_shark', guvnor: 'treble_hunter' };
const RIVAL_LADDER = ['big_dave', 'steady_eddie', 'nervy_nigel', 'treble_hunter', 'pub_shark'];
function resolveRivalId(id) {
  const mapped = RIVAL_ALIASES[id] || id;
  return BOT_PROFILES[mapped] ? mapped : 'big_dave';
}
function currentRival() {
  const id = resolveRivalId(state.rivalId);
  state.rivalId = id;
  return BOT_PROFILES[id];
}

function currentProfile() {
  return DIFFICULTY_PROFILES[state.difficulty] || DIFFICULTY_PROFILES.adaptive;
}
function effectiveTimerMult(stageId = state.stage) {
  if (state.difficulty === 'adaptive') {
    return computeAdaptiveMultiplier(mastery.getAdaptive(stageId));
  }
  return currentProfile().timerMult;
}
function isLearningRep(ch = state.challenge) {
  if (!ch) return false;
  if (state.chalkerMatch || ch.kind === 'chalker' || state.extraChallenge) return false;
  if (ch.isIntroDemo) return true;
  if (state.ghostMode || state.inTrial || state.dailyRun || state.stage === 'LEVEL_9' || state.stage === 'CALIBRATION' || state.weakSpotMode) return false;
  const st = mastery.get(challengeItemId(ch));
  if (st.ok === 0 && state.hintMode !== 'blind') return true;
  if (mastery.getPips(state.stage) < 2 && state.hintMode !== 'blind') return true;
  return false;
}
function actionVerb() {
  return state.isTouch ? 'Tap' : 'Click';
}
function starsForDifficulty(diff = state.difficulty) {
  if (diff === 'pro') return 3;
  if (diff === 'league') return 2;
  if (diff === 'adaptive') {
    const m = effectiveTimerMult(state.stage);
    return m <= 0.82 ? 3 : m <= 1.20 ? 2 : 1;
  }
  return 1;
}
function formatStars(n) {
  return '★'.repeat(Math.max(0, Math.min(3, n))) + '☆'.repeat(Math.max(0, 3 - Math.min(3, n)));
}

function resetLeg301(startScore = null) {
  const nextStart = startScore !== null
    ? startScore
    : (state.leg301.startMode === 301 ? (226 + Math.floor(Math.random() * 42)) : 301);
  state.leg301 = { score: nextStart, startMode: nextStart, visitsDone: 0, nextMode: 'throw', rows: [{ scored: null, rem: nextStart }] };
}

  const elAimThrowWord = () => (state.isTouch ? 'Tap' : 'Click');
  function triggerHaptic(pattern) {
    try { if (state.isTouch && navigator && typeof navigator.vibrate === 'function') navigator.vibrate(pattern); } catch (_) {}
  }

  function matchGameMeta(game = state.matchGame) {
    if (game === '301') return { code: '301', label: '301', fullLabel: '301 Straight In', startScore: 301, doubleIn: false };
    if (game === '301di') return { code: '301di', label: '301 DI', fullLabel: '301 Double In', startScore: 301, doubleIn: true };
    return { code: '501', label: '501', fullLabel: 'Championship 501', startScore: 501, doubleIn: false };
  }

  function renderRivalTagUI() {
    if (!elRivalTag) return;
    const m = state.match501;
    const rv = currentRival();
    if (!m || !rv) return;
    const f = Math.round(m.rivalFlow ?? rv.flowStart ?? 30);
    const tier = m.rivalFlowTier || (f >= 85 ? 'in_flow' : f >= 55 ? 'sharp' : 'steady');
    const icon = tier === 'in_flow' ? '⚡ ZONE' : tier === 'sharp' ? '✦ SHARP' : 'FLOW';
    const inTag = (m.doubleIn && !m.rivalIsIn) ? ' · NEED DBL IN' : '';
    elRivalTag.style.display = 'inline-flex';
    const imgHtml = rv.portrait ? `<img class="rival-mini-avatar" src="${rv.portrait}" alt="${rv.name}" />` : '';
    elRivalTag.innerHTML = `${imgHtml}<span>${rv.short}: ${m.rivalScore}${inTag} · ${icon} ${f}%</span>`;
    elRivalTag.className = 'rival-tag' + (tier === 'in_flow' ? ' flow-zone' : tier === 'sharp' ? ' flow-sharp' : '');
  }

  function resetMatch501(keepSeries = false) {
  const rv = currentRival();
  const gm = matchGameMeta();
  const prev = state.match501 || {};
  const legsYou = keepSeries ? (prev.legsYou || 0) : 0;
  const legsRival = keepSeries ? (prev.legsRival || 0) : 0;
  const legNum = keepSeries ? ((prev.legNum || 1) + 1) : 1;
  const startFlow = Number.isFinite(rv.flowStart) ? rv.flowStart : 30;
  const startFlowTier = startFlow >= 85 ? 'in_flow' : startFlow >= 55 ? 'sharp' : 'steady';
  state.match501 = {
    startScore: gm.startScore,
    doubleIn: gm.doubleIn,
    playerIsIn: !gm.doubleIn,
    rivalIsIn: !gm.doubleIn,
    rivalFlow: startFlow,
    rivalFlowTier: startFlowTier,
    rivalFlowLabel: startFlowTier === 'in_flow' ? 'ZONE' : startFlowTier === 'sharp' ? 'SHARP' : 'STEADY',
    playerScore: gm.startScore, rivalScore: gm.startScore, dartsThrown: 0, totalScored: 0,
    doubleAttempts: 0, doubleHits: 0, worstSlip: null, lastAltTradeoff: null, rivalMissedDoubleLastVisit: false,
    chalkOk: 0, chalkAttempts: 0, auditGood: 0, auditTotal: 0, auditNotes: [],
    visitNum: 1, lastDaveNote: `${rv.name} (${rv.avgLabel}): ${gm.startScore}`, finished: false,
    legsYou, legsRival, legNum, rivalD1Darts: 0,
    playerRows: [{ scored: null, rem: gm.startScore }],
    rivalRows: [{ scored: null, rem: gm.startScore }],
  };
  state.bevMatchVisitActive = false;
  state.missedDoubleStreak = 0;
}

// Pure darts shortcuts, pub scatter & audit501Decision imported from ./src/engine.mjs

// DOM References
const elGhostPill   = document.getElementById('ghost-pill');
const elStageLabel  = document.getElementById('stage-label');
const elPipRow      = document.getElementById('pip-row');
const elPipDots     = document.getElementById('pip-dots');
const elPipLabel    = document.getElementById('pip-label');
const elTrialBtn    = document.getElementById('trial-btn');
const elPromptSub   = document.getElementById('prompt-sub');
const elScoreBig    = document.getElementById('score-big');
const elPromptTask  = document.getElementById('prompt-task');
const elDartIcons   = document.getElementById('dart-icons');
const elBridgeTag   = document.getElementById('bridge-tag');
const elRivalTag    = document.getElementById('rival-tag');
const elComboExitBtn = document.getElementById('combo-exit-btn');
const elG44ChartPill = document.getElementById('g44-chart-pill');
const elLandMiniSlate = document.getElementById('land-mini-slate');

function syncLandMiniSlate({ visible = false, title = '', leftName = 'YOU', rightName = 'RIVAL', leftRows = null, rightRows = null, circleMode = 'auto', activeSide = null } = {}) {
  if (!elLandMiniSlate) return;
  if (!visible || !leftRows || !leftRows.length) {
    elLandMiniSlate.classList.remove('visible');
    return;
  }
  const fmtCol = (name, rows, isActive) => {
    const last = rows[rows.length - 1] || { scored: null, rem: 0 };
    const numRem = typeof last.rem === 'number' ? last.rem : parseInt(last.rem, 10);
    const circled = isLiveFinishScore(numRem) && (circleMode === 'explicit' ? Boolean(last.circled) : true);
    const remTxt = last.rem === 0 ? '0 ✓' : String(last.rem ?? '—');
    const lastTxt = last.scored !== null && last.scored !== undefined ? `Last: ${last.scored}` : 'Ready';
    return `
      <div class="lms-col${isActive ? ' active' : ''}">
        <span class="lms-name">${name}</span>
        <span class="lms-rem${circled ? ' finish-circled' : ''}">${remTxt}</span>
        <span class="lms-last">${lastTxt}</span>
      </div>
    `;
  };
  const shortTitle = String(title || 'SLATE').replace(/^ON THE CHALKS · /, '').slice(0, 22);
  elLandMiniSlate.innerHTML = `
    <div class="lms-head"><span>${shortTitle}</span><span>${circleMode === 'explicit' ? '⭕ = CALLED OUT' : '⭕ = LIVE OUT'}</span></div>
    <div class="lms-cols${rightRows ? '' : ' single'}">
      ${fmtCol(leftName, leftRows, activeSide === 'A' || (!activeSide && !rightRows))}
      ${rightRows ? fmtCol(rightName, rightRows, activeSide === 'B') : ''}
    </div>
  `;
  elLandMiniSlate.classList.add('visible');
}
const elIntroSkipBtn = document.getElementById('intro-skip-btn');
const elTimerFill   = document.getElementById('timer-fill');
const elTimerSec    = document.getElementById('timer-sec');
const elFeedback    = document.getElementById('feedback-strip');
const elFlowPlate   = document.getElementById('flow-plate');
const elFlowBarFill = document.getElementById('flow-bar-fill');
const elFlowPct     = document.getElementById('flow-pct');
const elFlowVal     = document.getElementById('flow-val');
const elStreakWrap  = document.getElementById('streak-mode-wrap');
const elStreakNum   = document.getElementById('streak-num');
const elBevBankPill = document.getElementById('bev-bank-pill');
const elMultPill    = document.getElementById('mult-pill');
const elAvgMs       = document.getElementById('avg-ms');
const elRankPill    = document.getElementById('rank-pill');
const elPaceBtn     = document.getElementById('pace-btn');
const elTierBadge   = document.getElementById('tier-badge');
const elPromptPlate = document.querySelector('.prompt-plate');
const elVisitDartPills = document.getElementById('visit-dart-pills');
const elChalkerHudStrip = document.getElementById('chalker-hud-strip');
const elChkSideA    = document.getElementById('chk-side-a');
const elChkSideB    = document.getElementById('chk-side-b');
const elChkImgA     = document.getElementById('chk-img-a');
const elChkImgB     = document.getElementById('chk-img-b');
const elChkNameA    = document.getElementById('chk-name-a');
const elChkNameB    = document.getElementById('chk-name-b');
const elChkLegsA    = document.getElementById('chk-legs-a');
const elChkLegsB    = document.getElementById('chk-legs-b');
const elChkFmtTag   = document.getElementById('chk-fmt-tag');
const elChkPatience = document.getElementById('chk-patience');
const elNpChalkerRow = document.getElementById('np-chalker-row');
const elNpBustBtn   = document.getElementById('np-bust-btn');
const elNpFinishBtn = document.getElementById('np-finish-btn');
const elNpTitleLbl  = document.getElementById('np-title-lbl');
const elNpChalkPadBtn = document.getElementById('np-chalkpad-btn');
const elChalkPadCanvas = document.getElementById('chalkpad-canvas');
const elChalkPadHint = document.getElementById('chalkpad-hint');
const elChalkPadChips = document.getElementById('chalkpad-chips');
const elCpClearBtn  = document.getElementById('cp-clear-btn');
const elCpUndoBtn   = document.getElementById('cp-undo-btn');
const elCpCallBtn   = document.getElementById('cp-call-btn');
let chalkPad = null;
const elRelockPill  = document.getElementById('relock-pill');

function clearVisitDartReadout() {
  clearGroup(dartBadgeGroup);
  if (elVisitDartPills) {
    elVisitDartPills.innerHTML = '';
    elVisitDartPills.classList.remove('visible');
  }
}

// Displays exact landed bed codes (ZERO point values!) in the top bar + luminous 3D landed-bed outlines & crisp dart hit pin tags!
function setVisitDartReadout(darts = [], coords = [], { anchorIdx = null, oddIdx = -1, labelPrefix = null, totalSlots = 0, highlightLast = false, showBoardPins = true } = {}) {
  clearGroup(dartBadgeGroup);
  const list = Array.isArray(darts) ? darts.filter(Boolean) : [];
  if (!list.length) {
    if (elVisitDartPills) { elVisitDartPills.innerHTML = ''; elVisitDartPills.classList.remove('visible'); }
    return;
  }
  const nums = ['①', '②', '③'];
  const counts = {};
  const byBedCoords = {};
  list.forEach((code, i) => {
    counts[code] = (counts[code] || 0) + 1;
    if (coords && coords[i]) {
      byBedCoords[code] = byBedCoords[code] || [];
      byBedCoords[code].push({ ...coords[i], idx: i });
    }
  });

  // 1. Paint subtle luminous landed-bed highlights + crisp anti-overlapping 3D hit pins (zero point spoilers!)
  const multBadges = [];
  for (const [code, cnt] of Object.entries(counts)) {
    if (cnt >= 2 && code !== 'MISS') multBadges.push(`${cnt}× ${code}`);
  }
  if (showBoardPins) {
    const paintedBeds = new Set();
    const pinSpecs = [];
    for (const [code, cnt] of Object.entries(counts)) {
      const rType = dartBedRingType(code);
      if (code !== 'MISS' && !paintedBeds.has(code)) {
        paintedBeds.add(code);
        const hiColor = rType === 't' ? 0xffd76a : rType === 'd' ? 0x7ae09f : rType === 'bull' ? 0xffe48e : 0xf6e6be;
        const hiAlpha = rType === 's' ? 0.16 : 0.27;
        const mesh = makeBedShapeMesh(code, hiColor, hiAlpha);
        // Sit flat on the sisal at z=0.020 (dartBadgeGroup is at z=0.095)
        mesh.position.z = -0.075;
        dartBadgeGroup.add(mesh);
      }
      const pts = byBedCoords[code] || [];
      if (!pts.length) continue;
      if (cnt >= 2 && code !== 'MISS') {
        const mx = pts.reduce((s, p) => s + p.x, 0) / pts.length;
        const my = pts.reduce((s, p) => s + p.y, 0) / pts.length;
        pinSpecs.push({ x: mx, y: my, label: `${cnt}× ${code}`, rType });
      } else {
        pts.forEach(pt => {
          const disp = code === 'MISS' ? 'MISS' : code;
          pinSpecs.push({ x: pt.x, y: pt.y, label: `${nums[pt.idx] || (pt.idx + 1)} ${disp}`, rType });
        });
      }
    }
    // Offset each pin gently clear of the 3D dart flights & de-collide adjacent pins
    const placed = pinSpecs.map(ps => {
      const r = Math.hypot(ps.x, ps.y);
      let bx = ps.x, by = ps.y;
      if (r < 0.26) {
        bx = ps.x + 0.36; by = ps.y + 0.26;
      } else {
        const out = r > 1.46 ? -0.30 : 0.33;
        bx = ps.x + (ps.x / r) * out;
        by = ps.y + (ps.y / r) * out;
      }
      return { ...ps, bx, by };
    });
    for (let pass = 0; pass < 4; pass++) {
      for (let i = 0; i < placed.length; i++) {
        for (let j = i + 1; j < placed.length; j++) {
          const dx = placed[j].bx - placed[i].bx;
          const dy = placed[j].by - placed[i].by;
          const ox = 0.88 - Math.abs(dx);
          const oy = 0.37 - Math.abs(dy);
          if (ox > 0 && oy > 0) {
            if (oy <= ox) {
              const s = dy >= 0 ? 1 : -1;
              const push = oy * 0.55;
              placed[i].by -= s * push;
              placed[j].by += s * push;
            } else {
              const s = dx >= 0 ? 1 : -1;
              const push = ox * 0.55;
              placed[i].bx -= s * push;
              placed[j].bx += s * push;
            }
          }
        }
      }
    }
    placed.forEach(p => {
      const sp = makeClusterBadgeSprite(p.label, p.rType);
      sp.position.set(p.bx, p.by, 0.02);
      dartBadgeGroup.add(sp);
    });
  }

  // 2. Render crisp, ring-color-coded bed-code pills in the top prompt bar (never reveals point totals!)
  if (elVisitDartPills) {
    const anchorSet = new Set(Array.isArray(anchorIdx) ? anchorIdx : []);
    const lbl = labelPrefix || (list.length === 2 ? '2 DARTS:' : list.length === 1 ? 'HIT:' : '3 DARTS:');
    const chipsHtml = list.map((code, i) => {
      const rType = dartBedRingType(code);
      const isMiss = rType === 'miss';
      const isTwin = !isMiss && counts[code] >= 2;
      const freshCls = highlightLast && i === list.length - 1 ? ' vdp-fresh' : '';
      const cls = isMiss
        ? `vdp-chip miss${freshCls}`
        : anchorSet.has(i)
          ? `vdp-chip ring-${rType} anchor${isTwin ? ' twin' : ''}${freshCls}`
          : (i === oddIdx && anchorSet.size > 0)
            ? `vdp-chip ring-${rType} odd${freshCls}`
            : `vdp-chip ring-${rType}${isTwin ? ' twin' : ''}${freshCls}`;
      const disp = isMiss ? 'MISS' : code;
      return `<span class="${cls}"><span class="vdp-num">${nums[i] || (i + 1)}</span>${disp}</span>`;
    }).join('');
    let pendingHtml = '';
    if (totalSlots > list.length) {
      for (let i = list.length; i < totalSlots; i++) {
        pendingHtml += `<span class="vdp-chip pending"><span class="vdp-num">${nums[i] || (i + 1)}</span>·</span>`;
      }
    }
    const multHtml = multBadges.map(t => `<span class="vdp-mult">${t}</span>`).join('');
    elVisitDartPills.innerHTML = `<span class="vdp-lbl">${lbl}</span>${chipsHtml}${pendingHtml}${multHtml}`;
    elVisitDartPills.classList.add('visible');
  }
}
const elNumpad        = document.getElementById('numpad-panel');
const elNumDisp       = document.getElementById('numpad-display');
const elNumEq         = document.getElementById('np-eq');
const elNumVal        = document.getElementById('np-val');
const elAutoCallBtn   = document.getElementById('np-autocall-btn');
const elChalkAssist   = document.getElementById('chalk-assist');
const elChalkAssistBtn = document.getElementById('chalk-assist-btn');
const elChalkAssistOut = document.getElementById('chalk-assist-readout');
const elSoundPill   = document.getElementById('sound-pill');
const elMSoundBtn   = document.getElementById('m-sound-btn');
const elHudTop      = document.querySelector('.hud-top');
const elDrawerBg    = document.getElementById('drawer-backdrop');
const elDrawerMTitle = document.getElementById('drawer-m-title');
const elDrawerHowtoBtn = document.getElementById('drawer-howto-btn');
const elDrawerMNav  = document.getElementById('drawer-m-nav');
const elDrawerPaceBtn = document.getElementById('drawer-pace-btn');
const elDrawerVoiceBtn = document.getElementById('drawer-voice-btn');

function syncSoundPillUI() {
  const on = Boolean(audio && audio.ctx && audio.enabled);
  const verb = (typeof state !== 'undefined' && state.isTouch) ? 'Tap' : 'Click';
  const titleTxt = on
    ? 'Pub sound ON — click to mute (granular audio & voice options in Menu → Settings)'
    : `${verb} to turn pub sound ON (granular audio & voice options in Menu → Settings)`;
  if (elSoundPill) {
    elSoundPill.textContent = on ? '🔊' : '🔇';
    elSoundPill.classList.toggle('on', on);
    elSoundPill.title = titleTxt;
    elSoundPill.setAttribute('aria-label', on ? 'Mute pub sound' : 'Enable pub sound');
  }
  if (elMSoundBtn) {
    elMSoundBtn.textContent = on ? '🔊' : '🔇';
    elMSoundBtn.classList.toggle('active', on);
    elMSoundBtn.title = titleTxt;
    elMSoundBtn.setAttribute('aria-label', on ? 'Mute pub sound' : 'Enable pub sound');
  }
}
if (audio && typeof audio.onJukeboxChange === 'function') {
  audio.onJukeboxChange(() => {
    if (elDrawerBg && elDrawerBg.classList.contains('open') && drawerTab === 'stages' && state.drawerSubTab === 'settings') {
      renderDrawer();
    }
  });
}

bindMasteryHooks({
  onReset: () => {
    if (typeof state !== 'undefined') {
      state.matchFinishThrow = !!mastery.data.matchFinishThrow;
      state.autoCall = mastery.data.autoCall !== false;
      state.dartSet = mastery.data.dartSet || 'pub_brass';
      state.aimMode = mastery.data.aimMode || 'oche';
      state.useAimGauge = state.aimMode !== 'scatter';
      state.leftHanded = !!mastery.data.leftHanded;
      document.body.classList.toggle('left-handed', state.leftHanded);
      state.visitRhythm = { lastThrowAt: 0, lastIntervalMs: 0, streak: 0, label: null };
      if (state.ocheRelockTimerId) { clearTimeout(state.ocheRelockTimerId); state.ocheRelockTimerId = null; }
      state.placement = null;
      state.trialReadyNotified = {};
      state.postReadyReps = {};
      state.postTrialSlipReps = {};
      state.trialJumpTarget = null;
      state.trialBevUsed = false;
      state.matchGame = '301';
      state.rivalId = 'big_dave';
      if (state.clinicTimer) { clearTimeout(state.clinicTimer); state.clinicTimer = null; }
      state.clinicActive = false;
      state.clinicIdx = 0;
      state.clinicResults = [];
      state.clinicPendingThrow = null;
      if (typeof hideLandscapeTip === 'function') hideLandscapeTip();
    }
    if (trev && typeof trev.syncCastDock === 'function') {
      trev.setSpeaker('trev');
      trev.syncCastDock();
    }
  },
});
bindCastDeps({
  getState: () => state,
  getElSoundPill: () => elSoundPill,
  syncSoundPillUI: () => syncSoundPillUI(),
  getElDrawerBg: () => elDrawerBg,
  renderDrawer: () => renderDrawer(),
  setFeedback: (...a) => setFeedback(...a),
  setDifficulty: (...a) => setDifficulty(...a),
  currentProfile: () => currentProfile(),
  claimPlayerControl: () => claimPlayerControl(),
  startKevBoardDemo: (...a) => startKevBoardDemo(...a),
  isAimActive: () => Boolean(aimGauge && aimGauge.active),
});

// Lightweight 60fps & WebGL draw-call telemetry for tools/perfcheck.mjs
const _perfSamples = [];
window.__OCHE_PERF__ = {
  frames: 0,
  lastFrameMs: 0,
  fps: 60,
  p50Ms: 16.7,
  p95Ms: 16.7,
  drawCalls: 0,
  triangles: 0,
  textures: 0,
  geometries: 0,
  pixelRatio: renderer.getPixelRatio(),
  boardTexSize: BOARD_TEX_SIZE,
  webglRecoveries: 0,
  lastRecoveryReason: null,
  reset() { _perfSamples.length = 0; this.frames = 0; },
};

const elDrawerBody  = document.getElementById('drawer-body');
const elTouchAim    = document.getElementById('touch-aim-pill');
const elWelcome     = document.getElementById('welcome-banner');
const elLandscapeTip = document.getElementById('landscape-tip-banner');
const elLandscapeTipClose = document.getElementById('landscape-tip-close');
const elLevelUp     = document.getElementById('levelup-banner');
const elLevelUpRivalImg = document.getElementById('levelup-rival-img');
const elLevelUpTitle = document.getElementById('levelup-title');
const elLevelUpMsg   = document.getElementById('levelup-msg');
const elLevelUpActs  = document.getElementById('levelup-actions');
const elBriefBg      = document.getElementById('briefing-backdrop');
const elBriefTag     = document.getElementById('briefing-tag');
const elBriefTitle   = document.getElementById('briefing-title');
const elBriefGoal    = document.getElementById('briefing-goal');
const elBriefBody    = document.getElementById('briefing-body');
const elBriefDemoBtn = document.getElementById('briefing-demo');
const elAimPanel     = document.getElementById('aim-gauge-panel');
const elAimTarget    = document.getElementById('aim-target-lbl');
const elAimFlowPill  = document.getElementById('aim-flow-pill');
const elAimFlowStrip = document.getElementById('aim-flow-strip');
const elAimFsLbl     = document.getElementById('aim-fs-lbl');
const elAimFsFill    = document.getElementById('aim-fs-fill');
const elAimFsMod     = document.getElementById('aim-fs-mod');
const elAimLive      = document.getElementById('aim-live-bed');
const elAimLeft      = document.getElementById('aim-left-lbl');
const elAimRight     = document.getElementById('aim-right-lbl');
const elAimLow       = document.getElementById('aim-low-lbl');
const elAimHigh      = document.getElementById('aim-high-lbl');
const elAimRowFocus  = document.getElementById('aim-row-focus');
const elAimRowHoriz  = document.getElementById('aim-row-horiz');
const elAimRowVert   = document.getElementById('aim-row-vert');
const elAimFAmber    = document.getElementById('aim-f-amber');
const elAimFGreen    = document.getElementById('aim-f-green');
const elAimFNeedle   = document.getElementById('aim-f-needle');
const elAimFStat     = document.getElementById('aim-f-stat');
const elAimHAmber    = document.getElementById('aim-h-amber');
const elAimHGreen    = document.getElementById('aim-h-green');
const elAimHNeedle   = document.getElementById('aim-h-needle');
const elAimVAmber    = document.getElementById('aim-v-amber');
const elAimVGreen    = document.getElementById('aim-v-green');
const elAimVNeedle   = document.getElementById('aim-v-needle');
const elAimThrowBtn  = document.getElementById('aim-throw-btn');
const elAimBeatBtn   = document.getElementById('aim-beat-btn');
const elAimTacRow    = document.getElementById('aim-tac-row');
const elAimLiePill   = document.getElementById('aim-lie-pill');
const elAimBiasBtn   = document.getElementById('aim-bias-btn');
const elAimNervePill = document.getElementById('aim-nerve-pill');
const elAimBreathBtn = document.getElementById('aim-breath-btn');
const elAimBevBtn    = document.getElementById('aim-bev-btn');
const elAimOcheWrap       = document.getElementById('aim-oche-wrap');
const elAimOchePad        = document.getElementById('aim-oche-pad');
const elAimOcheLeft       = document.getElementById('aim-oche-left');
const elAimOcheRight      = document.getElementById('aim-oche-right');
const elAimOcheHint       = document.getElementById('aim-oche-hint');
const elAimOchePauseLine  = document.getElementById('aim-oche-pause-line');
const elAimOchePuck       = document.getElementById('aim-oche-puck');
const elAimOcheArcRail    = document.getElementById('aim-oche-arc-rail');
const elAimOcheArcAmber   = document.getElementById('aim-oche-arc-amber');
const elAimOcheArcGreen   = document.getElementById('aim-oche-arc-green');
const elAimOcheArcMarker  = document.getElementById('aim-oche-arc-marker');
const elAimOcheRhythmPill = document.getElementById('aim-oche-rhythm-pill');
const elMFinishPill  = document.getElementById('mfinish-pill');
const elTheater       = document.getElementById('trev-theater');
const elTheaterBadge  = document.getElementById('theater-hero-badge');
const elTheaterTag    = document.getElementById('theater-tag');
const elTheaterTitle  = document.getElementById('theater-title');
const elTheaterQuote  = document.getElementById('theater-quote');
const elTheaterPurp   = document.getElementById('theater-purpose');
const elTheaterCards  = document.getElementById('theater-cards');
const elTheaterBanter = document.getElementById('theater-banter');
const elTheaterBanterImg = document.getElementById('theater-banter-avatar');
const elTheaterBanterLbl = document.getElementById('theater-banter-lbl');
const elTheaterBanterTxt = document.getElementById('theater-banter-txt');
const elTheaterBanterBtn = document.getElementById('theater-banter-btn');
const elTheaterSkip   = document.getElementById('theater-skip');
const elTheaterDemo   = document.getElementById('theater-demo');
const elTheaterGo     = document.getElementById('theater-go');
const elTheaterReplay = document.getElementById('theater-replay');
const elTheaterX      = document.getElementById('theater-x');
const elTheaterDeck   = document.getElementById('theater-deck');
const elTheaterPager  = document.getElementById('theater-pager');
const elTheaterMFoot  = document.getElementById('theater-m-foot');
const elKevDemoBanner   = document.getElementById('kev-demo-banner');
const elKevDemoBadge    = document.getElementById('kev-demo-badge');
const elKevDemoStep     = document.getElementById('kev-demo-step');
const elKevDemoHeadline = document.getElementById('kev-demo-headline');
const elKevDemoDots     = document.getElementById('kev-demo-dots');
const elKevDemoFill     = document.getElementById('kev-demo-fill');
const elKevDemoPills    = document.getElementById('kev-demo-pills');
const elKevDemoPrev     = document.getElementById('kev-demo-prev');
const elKevDemoNext     = document.getElementById('kev-demo-next');
const elKevDemoTry      = document.getElementById('kev-demo-try');
const elKevDemoReplay   = document.getElementById('kev-demo-replay');
const elKevDemoDone     = document.getElementById('kev-demo-done');
const elTutBanner       = document.getElementById('tut-banner');
const elTutTag          = document.getElementById('tut-tag');
const elTutHeadline     = document.getElementById('tut-headline');
const elTutFoot         = document.getElementById('tut-foot');
const elTutSkip         = document.getElementById('tut-skip');

/* ---------- Oche Pullback & Release + 2-Beat / 3-Beat Multi-Axis Aiming Engine ---------- */
const aimGauge = {
  active: false,
  mode: null, // '301' | '501' | 'finish' | 'sector_combo' | 'extra_challenge' | 'tutorial' | 'clinic'
  aimedBed: null,
  aimXY: null,
  baseAimXY: null,
  baseCfg: null,
  cfg: null,
  step: 'focus', // 'oche' | 'focus' | 'horiz' | 'vert'
  isOche: false,
  is2Beat: false,
  startedAt: 0,
  lastLockAt: 0,
  phase: 0,
  focusU: 0,
  focusRes: null,
  horizU: 0,
  vertV: 0,
  curDrop: null,
  bedLie: null,
  wireBias: null,
  biasActive: false,
  cleanCoverSwitch: false,
  nerves: null,
  nerveParams: null,
  breathUsed: false,
  oche: {
    state: 'armed', // 'armed' | 'pulling' | 'paused'
    pointerId: null,
    viaSpace: false,
    spaceDownAt: 0,
    keySteerDir: 0,
    startX: 0,
    startY: 0,
    pullNorm: 0,
    maxPullNorm: 0,
    steerU: 0,
    swayElapsed: 0,
    swaySeed: 0,
    arcT: 0,
    overheldSec: 0,
    pauseChimed: false,
    ocheCfg: null,
    rhythmPreview: null,
  },
};

function isThrowFlowActive() {
  if (aimGauge.active) return true;
  if (state.dailyRun || state.chalkerMatch) return false;
  if (state.stage === 'LEVEL_9' || state.extraChallenge || state.inTrial) return true;
  const ch = state.challenge;
  if (!ch) return false;
  if (ch.kind === 'countdown301' || ch.kind === 'match501') return true;
  if (ch.kind === 'sector_combo' && ch.subMode === 'throw') return true;
  if (state.matchFinishThrow && (ch.kind === 'below60' || ch.kind === 'g44' || ch.kind === 'tonplus')) return true;
  return false;
}

function renderFlowBarUI(delta = 0, bankedBevEarned = false) {
  const fb = state.flowBank || createDefaultFlowBank();
  const mf = flowStateFromMeter(fb.meter);
  state.mathFlow = mf;
  const tierKey = mf.tier === 'in_flow' ? 'zone' : mf.tier;
  const throwFlow = isThrowFlowActive();
  const curStreak = state.chalkerMatch
    ? (state.chalkerMatch.sharpStreak || 0)
    : ((mastery && mastery.data && mastery.data.streak) || 0);

  if (elFlowBarFill) {
    elFlowBarFill.style.width = `${mf.meter}%`;
    elFlowBarFill.className = 'flow-bar-fill ' + tierKey;
  }
  if (elFlowPct) {
    elFlowPct.textContent = `${mf.meter}%`;
    elFlowPct.className = 'flow-pct' + (tierKey === 'zone' ? ' zone' : '');
  }
  if (elStreakNum) {
    elStreakNum.textContent = curStreak >= 3 ? `🔥 ${curStreak}` : String(curStreak);
  }
  if (elFlowPlate) {
    elFlowPlate.classList.toggle('mode-streak', !throwFlow);
    elFlowPlate.classList.toggle('zone', throwFlow && tierKey === 'zone');
  }
  if (typeof document !== 'undefined' && document.body) {
    document.body.classList.toggle('in-zone', throwFlow && tierKey === 'zone' && !state.ghostMode);
  }
  if (elBevBankPill) {
    const n = fb.bevTokens || 0;
    const trialShieldActive = Boolean(state.inTrial && n > 0 && !state.trialBevUsed);
    elBevBankPill.textContent = trialShieldActive ? `🍸 ×${n} SHIELD` : (n > 0 ? `🍸 ×${n}` : '🍸 0');
    elBevBankPill.classList.toggle('ready', n > 0);
    elBevBankPill.classList.toggle('trial-shield', trialShieldActive);
    if (bankedBevEarned) {
      elBevBankPill.classList.remove('pop');
      void elBevBankPill.offsetWidth;
      elBevBankPill.classList.add('pop');
    }
  }
  if (elAimFlowStrip && elAimFsFill && elAimFsLbl && elAimFsMod) {
    elAimFlowStrip.classList.toggle('zone', tierKey === 'zone' || !!state.bevMatchVisitActive);
    elAimFsFill.style.width = `${mf.meter}%`;
    elAimFsFill.className = 'flow-bar-fill ' + tierKey;
    elAimFsLbl.textContent = `FLOW ${mf.meter}%`;
    if (aimGauge.active && (aimGauge.mode === '501' || state.inTrial) && state.bevMatchVisitActive) {
      elAimFsMod.textContent = '🍸 BEV STEADY · -24% SPD · +30% AIM';
    } else if (mf.tier === 'in_flow') {
      elAimFsMod.textContent = '⚡ ZONE · -24% SPD · +28% AIM';
    } else if (mf.tier === 'sharp') {
      const sp = Math.round((1 - mf.speedMult) * 100);
      const zm = Math.round((mf.zoneMult - 1) * 100);
      elAimFsMod.textContent = `✦ DIALLED IN · -${sp}% SPD · +${zm}% AIM`;
    } else if (mf.tier === 'cold') {
      const sp = Math.round((mf.speedMult - 1) * 100);
      elAimFsMod.textContent = sp > 0 ? `❄ COLD · +${sp}% SPD` : '❄ COLD HAND';
    } else {
      elAimFsMod.textContent = 'STEADY';
    }
  }
}

function applyFlowEvent(event, { silent = false } = {}) {
  if (state.ghostMode) return state.mathFlow;
  const prevTier = flowStateFromMeter((state.flowBank && Number.isFinite(state.flowBank.meter)) ? state.flowBank.meter : DEFAULT_FLOW_METER).tier;
  const res = updateFlowMeter(state.flowBank, event);
  state.flowBank = {
    meter: res.meter,
    bevTokens: res.bevTokens,
    bevBankArmed: res.bevBankArmed,
    zoneHitsAtCap: res.zoneHitsAtCap,
    wireMissStreak: res.wireMissStreak,
    answerMissStreak: res.answerMissStreak,
    lastWasSlip: Boolean(res.lastWasSlip),
    zoneGrace: Boolean(res.zoneGrace),
  };
  mastery.data.flowBank = { ...state.flowBank };
  mastery.save();
  state.mathFlow = res.flow;
  renderFlowBarUI(res.delta, res.bankedBevEarned);

  if (res.bankedBevEarned) {
    audio.playFlowTierUp('in_flow');
    audio.playZoneSurge();
    audio.playBell('ok');
    state.zoneFlash = 1.0;
    spawnBurst(0, 0.28, 'gold');
    triggerHaptic([18, 30, 30]);
    spawnCallout(`🍸 BEV BANKED! (${res.bevTokens}/${MAX_BEV_BANK})`, { x: 0, y: 0.56, style: 'gold' });
    if (!silent && !state.theaterOpen && !state.kevDemoActive && !state.tutorialActive) {
      if (trev.canUseBev()) {
        trev.unlockCast('bev');
        trev.say("Ooh, full flow, darling! You've banked a Bev — call me over in Match Night or a Pub Trial whenever you want a steady hand on a big double!", {
          speaker: 'bev', mood: 'cheer', holdMs: 4200, forceOpen: true, speak: true, clipId: 'bev_voice_banked',
        });
      } else {
        trev.say("Full Flow, mate! Bev's put one behind the bar for your Pub Trial — keeps your arm steady when the pressure's on!", {
          speaker: 'trev', mood: 'toast', holdMs: 3600, forceOpen: true, speak: false,
        });
      }
    }
  } else if (!silent && res.crossedZone) {
    audio.playFlowTierUp('in_flow');
    audio.playZoneSurge();
    state.zoneFlash = 1.0;
    spawnBurst(0, 0.25, 'gold');
    spawnCallout('⚡ IN THE ZONE! PUB LOCKED IN', { x: 0, y: 0.56, style: 'gold' });
  } else if (!silent && prevTier !== 'sharp' && prevTier !== 'in_flow' && res.flow.tier === 'sharp') {
    audio.playFlowTierUp('sharp');
    state.zoneFlash = Math.max(state.zoneFlash || 0, 0.45);
    spawnCallout('✦ DIALLED IN!', { x: 0, y: 0.54, style: 'ok' });
  }
  if (!silent && res.clutchSaved) {
    audio.playClutchSave();
    spawnCallout('🔥 SAVED IT! +14% FLOW', { x: 0, y: 0.42, style: 'gold' });
  } else if (!silent && res.zoneGraceUsed) {
    spawnCallout('🛡️ ZONE GRACE!', { x: 0, y: 0.42, style: 'ok' });
  }
  return res.flow;
}

function aimModeAllowsOutsideMiss(mode) {
  return mode !== 'tutorial';
}

function computeEffectiveAimCfg(rawBaseCfg, bedLie, flow, { nerves = null, bevActive = false, aimBed = null, aimXY = null } = {}) {
  let cfg = applyMathFlowToConfig(rawBaseCfg, flow, { nerves, bevActive });
  if (aimBed) {
    cfg = applyBedAimProfile(cfg, aimBed, aimXY);
  }
  if (bedLie) {
    cfg.focusSweet = Math.min(0.44, cfg.focusSweet * bedLie.focusMult);
    cfg.horizSweet = Math.min(0.42, cfg.horizSweet * bedLie.horizMult);
    cfg.vertSweet  = Math.min(0.40, cfg.vertSweet  * bedLie.vertMult);
    cfg.vertAmber  = Math.min(0.72, cfg.vertAmber  * bedLie.vertMult);
  }
  return cfg;
}

function syncAimTacUI() {
  if (!elAimTacRow) return;
  const hasLie = !!aimGauge.bedLie;
  const hasBias = !!aimGauge.wireBias;
  const hasNerves = Boolean(aimGauge.nerves && aimGauge.nerves.active);
  const isMatch501 = aimGauge.mode === '501' || Boolean(state.inTrial);
  const bankedBevs = (state.flowBank && state.flowBank.bevTokens) || 0;
  const showBevBtn = isMatch501 && (state.bevMatchVisitActive || bankedBevs > 0);
  elAimTacRow.classList.toggle('visible', hasLie || hasBias || hasNerves || showBevBtn);
  elAimPanel.classList.toggle('nervous', Boolean(hasNerves && !aimGauge.nerves.calmed && !state.bevMatchVisitActive));
  if (hasLie) {
    elAimLiePill.textContent = aimGauge.bedLie.tag;
    elAimLiePill.className = 'aim-flow-pill visible ' + (aimGauge.bedLie.lie === 'guide' ? 'flow-hot' : 'flow-cold');
  } else {
    elAimLiePill.textContent = '';
    elAimLiePill.className = 'aim-flow-pill';
  }
  if (hasBias) {
    elAimBiasBtn.classList.add('visible');
    elAimBiasBtn.classList.toggle('active', !!aimGauge.biasActive);
    elAimBiasBtn.textContent = aimGauge.biasActive
      ? `✓ ${aimGauge.wireBias.tag} ACTIVE${kbHint('B')}`
      : adaptCopyForInput(aimGauge.wireBias.btnLabel);
  } else {
    elAimBiasBtn.classList.remove('visible', 'active');
  }
  if (elAimNervePill) {
    if (isMatch501 && state.bevMatchVisitActive) {
      elAimNervePill.textContent = `${BEV_STEADY_HAND_BUFF.label} · THIS VISIT`;
      elAimNervePill.className = 'aim-nerve-pill visible calmed';
    } else if (hasNerves) {
      elAimNervePill.textContent = aimGauge.nerves.label;
      elAimNervePill.className = 'aim-nerve-pill visible' + (aimGauge.nerves.calmed ? ' calmed' : '');
    } else {
      elAimNervePill.textContent = '';
      elAimNervePill.className = 'aim-nerve-pill';
    }
  }
  if (elAimBreathBtn) {
    if (hasNerves && !state.bevMatchVisitActive) {
      elAimBreathBtn.className = 'aim-breath-btn visible' + (aimGauge.breathUsed ? ' used' : '');
      elAimBreathBtn.textContent = aimGauge.breathUsed ? '✓ Composed (74 BPM)' : `🫁 Deep Breath${kbHint('S')}`;
      elAimBreathBtn.disabled = !!aimGauge.breathUsed;
    } else {
      elAimBreathBtn.className = 'aim-breath-btn';
      elAimBreathBtn.disabled = false;
    }
  }
  if (elAimBevBtn) {
    if (isMatch501 && bankedBevs > 0 && !state.bevMatchVisitActive) {
      const urgent = hasNerves || (state.missedDoubleStreak || 0) >= 3;
      elAimBevBtn.className = 'aim-bev-btn visible' + (urgent ? ' pulse-urgent' : '');
      elAimBevBtn.textContent = `🍸 Call Bev (×${bankedBevs})${kbHint('V')}`;
      elAimBevBtn.disabled = false;
    } else {
      elAimBevBtn.className = 'aim-bev-btn';
      elAimBevBtn.disabled = false;
    }
  }
}

function takeDeepBreath() {
  if (!aimGauge.active || !aimGauge.nerves || !aimGauge.nerves.active || aimGauge.breathUsed || state.bevMatchVisitActive) return false;
  aimGauge.breathUsed = true;
  aimGauge.nerves = computeMatchDartNerves({ ...(aimGauge.nerveParams || {}), calmed: true });
  if (aimGauge.rawBaseCfg) {
    aimGauge.cfg = computeEffectiveAimCfg(aimGauge.rawBaseCfg, aimGauge.bedLie, state.mathFlow, { nerves: aimGauge.nerves, bevActive: false, aimBed: aimGauge.aimedBed, aimXY: aimGauge.aimXY });
  }
  audio.playDeepBreath();
  if (audio && audio.setTensionHush) audio.setTensionHush(false);
  state.calmFlash = 1.0;
  applyAimCorridorBars();
  syncAimTacUI();
  updateAimGauge(0);
  const pt = aimGauge.aimXY || { x: 0, y: 0.25 };
  spawnCallout('🫁 STEADY BREATH · 74 BPM', { x: pt.x, y: pt.y + 0.28, style: 'ok' });
  setFeedback('Deep breath exhaled — heart rate dropped to 74 BPM! Tremor stilled & sweet spot widened (+6%).', 'ok');
  return true;
}
if (elAimBreathBtn) elAimBreathBtn.addEventListener('click', (e) => { e.stopPropagation(); elAimBreathBtn.blur(); takeDeepBreath(); });

function callBevInMatch() {
  const canCallBev = aimGauge.active && (aimGauge.mode === '501' || state.inTrial);
  if (!canCallBev || state.bevMatchVisitActive) return false;
  const tokens = (state.flowBank && state.flowBank.bevTokens) || 0;
  if (tokens <= 0) return false;
  state.flowBank.bevTokens = Math.max(0, tokens - 1);
  mastery.data.flowBank = { ...state.flowBank };
  mastery.save();
  state.bevMatchVisitActive = true;
  aimGauge.breathUsed = true;
  aimGauge.nerves = {
    active: true, level: 0, bpm: BEV_STEADY_HAND_BUFF.bpm, tremorAmp: 0,
    speedMult: 1.0, zoneMult: 1.0, label: BEV_STEADY_HAND_BUFF.label, calmed: true,
  };
  if (aimGauge.rawBaseCfg) {
    aimGauge.cfg = computeEffectiveAimCfg(aimGauge.rawBaseCfg, aimGauge.bedLie, state.mathFlow, { nerves: null, bevActive: true, aimBed: aimGauge.aimedBed, aimXY: aimGauge.aimXY });
  }
  audio.playDeepBreath();
  audio.playSweetSpot();
  if (audio && audio.setTensionHush) audio.setTensionHush(false);
  triggerHaptic([16, 28, 22]);
  state.calmFlash = 1.0;
  applyAimCorridorBars();
  renderFlowBarUI();
  syncAimTacUI();
  updateAimGauge(0);
  const pt = aimGauge.aimXY || { x: 0, y: 0.25 };
  spawnCallout("🍸 BEV'S STEADY HAND!", { x: pt.x, y: pt.y + 0.28, style: 'gold' });
  setFeedback("Bev stepped up! Game nerves cleared & bars calmed (-24% speed, +30% green zone) for this entire 501 visit!", 'ok');
  trev.unlockCast('bev');
  trev.say("Right, move aside Trevor, I've got this! Quiet at the bar, everybody — drop your shoulders, steady arm, and stick this double straight in!", {
    speaker: 'bev', mood: 'cheer', holdMs: 4200, forceOpen: true, speak: true, clipId: 'bev_voice_match_call',
  });
  return true;
}
if (elAimBevBtn) elAimBevBtn.addEventListener('click', (e) => { e.stopPropagation(); elAimBevBtn.blur(); callBevInMatch(); });

function toggleWireBias() {
  if (!aimGauge.active || !aimGauge.wireBias) return;
  aimGauge.biasActive = !aimGauge.biasActive;
  const base = aimGauge.baseAimXY || aimGauge.aimXY;
  if (aimGauge.biasActive) {
    aimGauge.aimXY = {
      x: base.x + (aimGauge.wireBias.xyShift?.x || 0),
      y: base.y + (aimGauge.wireBias.xyShift?.y || 0),
    };
    audio.playBeatLock('green');
    setFeedback(`[${aimGauge.wireBias.tag}] ${aimGauge.wireBias.cue}`, 'ok');
  } else {
    aimGauge.aimXY = { x: base.x, y: base.y };
    audio.playBeatLock('amber');
    setFeedback(`Wire bias cleared — centered on ${aimGauge.aimedBed.code}.`, 'cue');
  }
  aimAnchorRing.position.set(aimGauge.aimXY.x, aimGauge.aimXY.y, 0);
  syncAimTacUI();
  updateAimGauge(0);
}
if (elAimBiasBtn) elAimBiasBtn.addEventListener('click', (e) => { e.stopPropagation(); elAimBiasBtn.blur(); toggleWireBias(); });

function aimConfigForDifficulty(diff = state.difficulty) { return engineAimConfigForDifficulty(diff); }

function recordMathFlowStep(ch, { isFinal = true, silent = false } = {}) {
  if (!ch || state.ghostMode) return state.mathFlow;
  const isMathPhase = ch.missPrompt || ((ch.kind === 'countdown301' || ch.kind === 'match501') && ch.phase !== 'throw');
  const baseMs = computeComplexityParMs(ch, isMathPhase);
  const bonusMs = (ch.phase === 'chalk_rem' && ch.chalkChainBonusMs) ? ch.chalkChainBonusMs : 0;
  const targetMs = Math.max(1200, baseMs * effectiveTimerMult(state.stage) + bonusMs);
  const learning = isLearningRep(ch);
  const stepRatio = learning ? Math.min(0.55, (performance.now() - state.challengeStartMs) / targetMs) : Math.max(0, (performance.now() - state.challengeStartMs) / targetMs);
  ch.mathRatios = ch.mathRatios || [];
  ch.mathRatios.push(stepRatio);
  if (!learning && (state.bellChimed || stepRatio > 1.0)) ch.mathTimedOut = true;
  if (!isFinal) return { ...state.mathFlow, lastStepRatio: stepRatio };

  // Single-prompt drills (doubles/trebles/marking/sector_combo/miss_rule) report directly through completeChallenge to avoid double-counting!
  if (ch.kind !== 'countdown301' && ch.kind !== 'match501') return state.mathFlow;

  const avgRatio = ch.mathRatios.reduce((a, b) => a + b, 0) / ch.mathRatios.length;
  const mf = (!learning && ch.mathTimedOut)
    ? applyFlowEvent({ type: 'answer_miss', timedOut: true }, { silent })
    : applyFlowEvent({
        type: 'answer_ok',
        ratio: avgRatio,
        streak: Math.max(1, (mastery.data.streak || 0) + 1),
        usedHint: learning ? false : state.usedHint,
        usedAssist: !!ch.usedMethodAssist,
        wrongCount: learning ? 0 : (ch.mathWrongCount || 0),
      }, { silent });
  if (!silent && mf.tier === 'in_flow' && Math.random() < 0.4) {
    trev.sayDeck('flow_hot', { mood: 'cheer', holdMs: 2200, speak: true });
  }
  return mf;
}

function setAimHorizGuide3D(pt, zone = 'amber') {
  if (!pt || !aimGauge.aimedBed) {
    aimHorizGuide.visible = false;
    return;
  }
  const cy = Math.max(-R_DOUBLE_OUT, Math.min(R_DOUBLE_OUT, pt.y));
  const halfSpan = Math.max(0.45, Math.sqrt(Math.max(0.04, R_DOUBLE_OUT * R_DOUBLE_OUT - cy * cy)));
  const xMin = Math.max(-halfSpan, pt.x - 0.78);
  const xMax = Math.min( halfSpan, pt.x + 0.78);
  const pos = aimHorizGuide.geometry.attributes.position;
  pos.setXYZ(0, xMin, pt.y, 0);
  pos.setXYZ(1, xMax, pt.y, 0);
  pos.needsUpdate = true;
  aimHorizMat.color.setHex(zone === 'green' ? 0x7ae09f : zone === 'amber' ? 0xf3cc7d : 0xf0685e);
  aimHorizGuide.visible = true;
}

function setAimAnchorRing3D(zone = 'amber', activeSweet = false) {
  aimAnchorMat.color.setHex(zone === 'green' ? 0x7ae09f : zone === 'amber' ? 0xf3cc7d : 0xf0685e);
  aimAnchorMat.opacity = activeSweet ? 0.88 : 0.52;
  aimAnchorRing.scale.setScalar(activeSweet ? 0.86 : zone === 'amber' ? 1.0 : 1.14);
}

function setAimLineGuide3D(drop) {
  if (!drop || !aimGauge.aimedBed) {
    aimLineGuide.visible = false;
    return;
  }
  // True screen-space vertical plumb line through locked Horizontal X!
  // Beat 3 (3·Height) & Oche Release Arc slide straight up & down this exact vertical line everywhere on the 360-degree board!
  const pos = aimLineGuide.geometry.attributes.position;
  const cx = Math.max(-R_DOUBLE_OUT, Math.min(R_DOUBLE_OUT, drop.x));
  const halfSpan = Math.max(0.45, Math.sqrt(Math.max(0.04, R_DOUBLE_OUT * R_DOUBLE_OUT - cx * cx)));
  const yMin = Math.max(-halfSpan, drop.y - 0.92);
  const yMax = Math.min( halfSpan, drop.y + 0.92);
  pos.setXYZ(0, drop.x, yMin, 0);
  pos.setXYZ(1, drop.x, yMax, 0);
  pos.needsUpdate = true;
  aimLineMat.color.setHex(drop.horizZone === 'green' ? 0x7ae09f : drop.horizZone === 'amber' ? 0xf3cc7d : 0xf0685e);
  aimLineGuide.visible = true;
}

function setAimOcheBracket3D(x, yTop, yBot, inSweet = false, isSweeping = false) {
  const pos = aimOcheBracket.geometry.attributes.position;
  const halfW = inSweet ? 0.165 : 0.135;
  pos.setXYZ(0, x - halfW, yTop, 0);
  pos.setXYZ(1, x + halfW, yTop, 0);
  pos.setXYZ(2, x - halfW, yBot, 0);
  pos.setXYZ(3, x + halfW, yBot, 0);
  pos.needsUpdate = true;
  aimOcheBracketMat.color.setHex(inSweet ? 0x8ef5b4 : isSweeping ? 0x7ae09f : 0xf3cc7d);
  aimOcheBracketMat.opacity = inSweet ? 0.98 : isSweeping ? 0.82 : 0.56;
  aimOcheBracket.visible = true;
}

function setAimDispersionRing3D(x, y, rMax, zone = 'green', isSweeping = false) {
  const r = Math.max(0.042, Math.min(0.32, Number.isFinite(rMax) ? rMax : 0.11));
  const hex = zone === 'green' ? 0x7ae09f : zone === 'amber' ? 0xf3cc7d : 0xf0685e;
  aimDispersionGroup.position.set(x, y, 0.002);
  aimDispersionGroup.scale.setScalar(r);
  aimDispRingMat.color.setHex(hex);
  aimDispRingMat.opacity = isSweeping ? 0.78 : 0.44;
  aimDispFillMat.color.setHex(hex);
  aimDispFillMat.opacity = isSweeping ? 0.14 : 0.07;
  aimDispersionGroup.visible = true;
}

function ensureOcheHandDartMesh() {
  const setId = state.dartSet || 'pub_brass';
  if (ocheHandDartMesh && ocheHandDartSetId === setId) return;
  if (ocheHandDartMesh) {
    ocheHandDartGroup.remove(ocheHandDartMesh);
    disposeDartMesh(ocheHandDartMesh);
  }
  ocheHandDartMesh = buildDartMesh(0x8f231e, { foreground: true });
  ocheHandDartMesh.rotation.y = Math.PI; // local -Z (steel tip) -> group +Z for lookAt(target)
  ocheHandDartGroup.add(ocheHandDartMesh);
  ocheHandDartSetId = setId;
}

const _ocheHandRay = new THREE.Vector3();
function syncOcheHandDart3D(drop, pullNorm = 0, vertV = 0, tremor = 0, isOverheld = false) {
  if (!drop || !aimGauge.active || !aimGauge.isOche) {
    ocheHandDartGroup.visible = false;
    return;
  }
  ensureOcheHandDartMesh();
  const aspect = window.innerWidth / Math.max(1, window.innerHeight);
  const isPortrait = aspect < 0.85;
  const handSign = state.leftHanded ? -1 : 1;
  const dz = (isPortrait ? 5.15 : 4.15) - pullNorm * 0.72;
  // Exact camera-unprojected screen placement: anchor the dart TIP ~72px above #aim-gauge-panel so the full barrel + flight clear the panel cleanly!
  let basePortraitNdcY = -0.14;
  if (isPortrait && elAimPanel && elAimPanel.classList.contains('visible')) {
    const pTop = elAimPanel.getBoundingClientRect().top;
    if (pTop > 100) {
      const dartTipScreenY = Math.max(120, pTop - 76);
      basePortraitNdcY = Math.max(-0.34, Math.min(0.36, 1 - (dartTipScreenY / Math.max(1, window.innerHeight)) * 2));
    }
  }
  const ndcX = isPortrait
    ? (handSign * 0.72 + Math.max(-0.14, Math.min(0.14, drop.x * 0.07)))
    : (handSign * 0.16 + Math.max(-0.28, Math.min(0.28, drop.x * 0.14)));
  const ndcY = isPortrait
    ? (basePortraitNdcY - pullNorm * 0.025 + vertV * 0.022)
    : (-0.58 - pullNorm * 0.06 + vertV * 0.04);
  camera.updateMatrixWorld();
  _ocheHandRay.set(ndcX, ndcY, 0.5).unproject(camera).sub(camera.position).normalize();
  ocheHandDartGroup.position.copy(camera.position).addScaledVector(_ocheHandRay, dz);
  ocheHandDartGroup.position.x += tremor * 0.10;
  if (isOverheld) ocheHandDartGroup.position.y += Math.sin(clockSec * 36) * 0.018;
  ocheHandDartGroup.lookAt(drop.x, drop.y + vertV * 0.22, 0);
  ocheHandDartGroup.scale.setScalar(isPortrait ? 0.84 : 1.04);
  ocheHandDartGroup.visible = true;
}

function resetVisitRhythm() {
  state.visitRhythm = { lastThrowAt: 0, lastIntervalMs: 0, streak: 0, label: null };
  state.lastThrownBed = null;
  state.lastOcheDiag = null;
}

function clearOcheAutoRelock() {
  if (state.ocheRelockTimerId) {
    clearTimeout(state.ocheRelockTimerId);
    state.ocheRelockTimerId = null;
  }
}

function scheduleOcheAutoRelock(delayMs = 390) {
  clearOcheAutoRelock();
  if (state.aimMode !== 'oche' || state.ghostMode) return;
  state.ocheRelockTimerId = setTimeout(() => {
    state.ocheRelockTimerId = null;
    if (state.aimMode !== 'oche' || state.ghostMode || aimGauge.active || state.busy) return;
    const ch = state.challenge;
    if (!ch || ch.phase !== 'throw' || !ch.darts || ch.darts.length <= 0 || ch.darts.length >= 3) return;
    if (ch.kind !== 'countdown301' && ch.kind !== 'match501' && ch.kind !== 'sector_combo') return;
    if (ch.noPeekFdi) return;
    const blocked = state.briefingOpen || state.theaterOpen || state.kevDemoActive || state.tutorialActive || isRealOcheOpen() || isDailyScorecardOpen() || elDrawerBg.classList.contains('open') || elLevelUp.classList.contains('show') || elNumpad.classList.contains('visible');
    if (blocked) return;
    relockLastAim();
  }, delayMs);
}

function syncOcheRhythmUI(now = performance.now()) {
  if (!elAimOcheRhythmPill) return;
  const vr = state.visitRhythm || {};
  const withinWindow = Boolean(vr.lastThrowAt && (now - vr.lastThrowAt) <= 3600);
  const preview = withinWindow ? evaluateOcheRhythm(vr.lastThrowAt, now, vr.lastIntervalMs) : { streak: 0, label: null };
  elAimOcheRhythmPill.classList.remove('in-rhythm', 'locked-groove');
  if (preview.streak >= 2) {
    elAimOcheRhythmPill.textContent = '🔥 LOCKED GROOVE · +10% WINDOW';
    elAimOcheRhythmPill.classList.add('locked-groove');
  } else if (preview.streak === 1) {
    elAimOcheRhythmPill.textContent = '⚡ IN RHYTHM · CALMER SWAY';
    elAimOcheRhythmPill.classList.add('in-rhythm');
  } else {
    elAimOcheRhythmPill.textContent = state.isTouch
      ? 'Pull Pad · Tap Board to Switch'
      : 'Pull Pad or Hold [Space]';
  }
}

function applyAimCorridorBars() {
  const cfg = aimGauge.cfg || multiAxisConfigForDifficulty(state.difficulty, 'match', mastery.getAdaptiveAim().skill);
  const { hSweet, hAmber, vSweet, vAmber } = getEffectiveCorridorBounds(cfg, aimGauge.focusRes);

  elAimFAmber.style.left = `${50 - cfg.focusAmber * 50}%`;
  elAimFAmber.style.width = `${cfg.focusAmber * 100}%`;
  elAimFGreen.style.left = `${50 - cfg.focusSweet * 50}%`;
  elAimFGreen.style.width = `${cfg.focusSweet * 100}%`;

  elAimHAmber.style.left = `${50 - hAmber * 50}%`;
  elAimHAmber.style.width = `${hAmber * 100}%`;
  elAimHGreen.style.left = `${50 - hSweet * 50}%`;
  elAimHGreen.style.width = `${hSweet * 100}%`;

  elAimVAmber.style.left = `${50 - vAmber * 50}%`;
  elAimVAmber.style.width = `${vAmber * 100}%`;
  elAimVGreen.style.left = `${50 - vSweet * 50}%`;
  elAimVGreen.style.width = `${vSweet * 100}%`;

  if (aimGauge.isOche) {
    aimGauge.oche.ocheCfg = ocheConfigForDifficulty(cfg);
    if (elAimOcheArcAmber) {
      elAimOcheArcAmber.style.top = `${50 - vAmber * 50}%`;
      elAimOcheArcAmber.style.height = `${vAmber * 100}%`;
    }
    if (elAimOcheArcGreen) {
      elAimOcheArcGreen.style.top = `${50 - vSweet * 50}%`;
      elAimOcheArcGreen.style.height = `${vSweet * 100}%`;
    }
  }
}

function syncAimRowClasses() {
  const act = state.isTouch ? 'Tap' : 'Click / Space';
  elAimPanel.classList.toggle('oche-mode', Boolean(aimGauge.isOche));
  if (elAimBeatBtn) {
    elAimBeatBtn.style.display = aimGauge.mode === 'clinic' ? 'none' : '';
    elAimBeatBtn.textContent = aimGauge.isOche ? 'Oche ⇄' : aimGauge.is2Beat ? '2-Beat ⇄' : '3-Beat ⇄';
    elAimBeatBtn.classList.toggle('is-oche', Boolean(aimGauge.isOche));
    elAimBeatBtn.classList.toggle('is-2beat', Boolean(aimGauge.is2Beat));
  }
  if (aimGauge.isOche) {
    syncOcheRhythmUI();
    return;
  }
  const hTag = elAimRowHoriz.querySelector('.aim-row-tag');
  const vTag = elAimRowVert.querySelector('.aim-row-tag');
  if (hTag) hTag.textContent = aimGauge.is2Beat ? '1·Line' : '2·Line';
  if (vTag) vTag.textContent = aimGauge.is2Beat ? '2·Height' : '3·Height';
  if (aimGauge.is2Beat) {
    elAimRowFocus.className = 'aim-row hidden-row';
    if (aimGauge.step === 'horiz') {
      elAimRowHoriz.className = 'aim-row active-row';
      elAimRowVert.className = 'aim-row waiting-row';
      elAimThrowBtn.textContent = `1/2 Lock Line [${act}]`;
    } else {
      elAimRowHoriz.className = 'aim-row locked-row';
      elAimRowVert.className = 'aim-row active-row';
      elAimThrowBtn.textContent = `2/2 Release Height! [${act}]`;
    }
    return;
  }
  if (aimGauge.step === 'focus') {
    elAimRowFocus.className = 'aim-row active-row';
    elAimRowHoriz.className = 'aim-row waiting-row';
    elAimRowVert.className = 'aim-row waiting-row';
    elAimThrowBtn.textContent = `1/3 Lock Focus [${act}]`;
  } else if (aimGauge.step === 'horiz') {
    elAimRowFocus.className = 'aim-row locked-row';
    elAimRowHoriz.className = 'aim-row active-row';
    elAimRowVert.className = 'aim-row waiting-row';
    elAimThrowBtn.textContent = `2/3 Lock Line [${act}]`;
  } else {
    elAimRowFocus.className = 'aim-row locked-row';
    elAimRowHoriz.className = 'aim-row locked-row';
    elAimRowVert.className = 'aim-row active-row';
    elAimThrowBtn.textContent = `3/3 Release Height! [${act}]`;
  }
}

function updateRelockPill() {
  const ch = state.challenge;
  const blocked = state.briefingOpen || state.theaterOpen || state.kevDemoActive || state.tutorialActive || isRealOcheOpen() || isDailyScorecardOpen() || elDrawerBg.classList.contains('open') || elLevelUp.classList.contains('show') || elNumpad.classList.contains('visible');
  const canRepeat = !state.ghostMode && state.useAimGauge && !aimGauge.active && !state.busy && !blocked
    && ch && (ch.kind === 'countdown301' || ch.kind === 'match501' || ch.kind === 'sector_combo') && ch.phase === 'throw'
    && ch.darts && ch.darts.length > 0 && ch.darts.length < 3 && (state.lastAimBed || (ch.isSwitch && ch.route));
  if (canRepeat) {
    const nextSwitchSec = (ch.kind === 'sector_combo' && ch.isSwitch && ch.route) ? ch.route[ch.darts.length] : null;
    const lblCode = nextSwitchSec ? `T${nextSwitchSec}` : state.lastAimBed.code;
    const actionWord = nextSwitchSec ? `Aim ${lblCode} Next` : `Aim ${lblCode} Again`;
    elRelockPill.textContent = `${actionWord}${kbHint('Space')}`;
    elRelockPill.classList.add('visible');
  } else {
    elRelockPill.classList.remove('visible');
  }
}

function relockLastAim() {
  if (aimGauge.active || state.busy) return false;
  const ch = state.challenge;
  if (!ch || (ch.kind !== 'countdown301' && ch.kind !== 'match501' && ch.kind !== 'sector_combo') || ch.phase !== 'throw') return false;
  let targetBed = state.lastAimBed;
  let targetXY = state.lastAimXY;
  if (ch.kind === 'sector_combo' && ch.isSwitch && ch.route && ch.darts.length < 3) {
    const nextSec = ch.route[ch.darts.length];
    targetBed = parseBedCode('T' + nextSec);
    targetXY = bedToXY('T' + nextSec);
  }
  if (!targetBed) return false;
  elRelockPill.classList.remove('visible');
  startAimGauge(ch.kind === 'match501' ? '501' : ch.kind === 'sector_combo' ? 'sector_combo' : '301', targetBed, targetXY);
  return true;
}

function startAimGauge(mode, bed, rawXY, finishCtx = null) {
  clearOcheAutoRelock();
  // First-encounter onboarding: walk brand-new players through Trev's 4-Throw Aiming Clinic (adapts to Oche Throw OR 3-Beat!)
  const needsClinic = state.aimMode === 'oche'
    ? (!mastery.data.seenOcheClinic && !mastery.data.seen3BeatClinic)
    : !mastery.data.seen3BeatClinic;
  if (
    needsClinic &&
    state.aimMode !== 'scatter' &&
    !state.ghostMode &&
    !state.tutorialActive &&
    !state.clinicActive &&
    mode !== 'tutorial' &&
    mode !== 'clinic'
  ) {
    open3BeatIntroTheater({ mode, bed, rawXY, finishCtx });
    return;
  }
  const pt = rawXY ? { x: rawXY.x, y: rawXY.y } : bedToXY(bed.code);
  const isPracticePace = mode !== '501';
  const aimContext = isPracticePace ? 'practice' : 'match';
  const diffForAim = (mode === 'tutorial' || mode === 'clinic') ? 'relaxed' : state.difficulty;
  const adaptSkill = mastery.getAdaptiveAim().skill;
  const rawBaseCfg = multiAxisConfigForDifficulty(diffForAim, aimContext, adaptSkill);
  const mf = (mode === 'tutorial' || mode === 'clinic')
    ? flowStateFromMeter(DEFAULT_FLOW_METER)
    : flowStateFromMeter((state.flowBank && Number.isFinite(state.flowBank.meter)) ? state.flowBank.meter : DEFAULT_FLOW_METER);
  state.mathFlow = mf;

  const sides = getScreenAxisLabels(bed, pt);
  const isOche = mode === 'clinic' ? Boolean(state.clinicUseOche) : state.aimMode === 'oche';
  const is2Beat = !isOche && mode !== 'clinic' && state.aimMode === '2beat';
  const now = performance.now();
  const ch = state.challenge;
  const remScore = mode === '501' && ch ? ch.liveRem : (ch ? ch.startScore : null);
  const dartNum = (ch && ch.darts ? ch.darts.length : 0) + 1;
  if (dartNum === 1) resetVisitRhythm();

  // MECHANIC #3: Physical 3D Blocked Bed vs. Guide Dart ("Perfect Lie") evaluation!
  const priorDarts = (ch && ch.dartCoords) ? ch.dartCoords.map(d => ({ bed: d.code, x: d.x, y: d.y })) : [];
  const bedLie = evaluateBedLie(priorDarts, bed.code, remScore);
  const blockedT20 = bed.code === 'T19' ? evaluateBedLie(priorDarts, 'T20', remScore) : null;
  const cleanCoverSwitch = Boolean(blockedT20 && blockedT20.lie === 'blocked');

  // MECHANIC #5: Asymmetric Wire-Bias Safe Aiming (501 routes) + STTP "High Marker" on Doubles (2+ darts in hand!)
  const wireBias = (mode === '501' ? getWireBiasInfo(remScore, state.dartsLeft, bed.code) : null)
    || ((mode !== 'tutorial' && mode !== 'clinic') ? getDoubleMarkerBias(bed.code, state.dartsLeft) : null);

  state.lastAimBed = bed;
  state.lastAimXY = pt;
  elRelockPill.classList.remove('visible');
  aimGauge.active = true;
  aimGauge.mode = mode;
  aimGauge.isPracticePace = isPracticePace;
  aimGauge.finishCtx = finishCtx;
  aimGauge.aimedBed = bed;
  aimGauge.baseAimXY = { x: pt.x, y: pt.y };
  aimGauge.aimXY = { x: pt.x, y: pt.y };
  aimGauge.rawBaseCfg = { ...rawBaseCfg };
  aimGauge.bedLie = bedLie;

  // Match-Dart Game Nerves ONLY fire in real Match 501 (not Practice Throw Finish!) and stay cleared if Bev's Steady Hand is active this visit!
  const on180Dart = mode === '501' && dartNum === 3 && ch && ch.darts && ch.darts[0] === 'T20' && ch.darts[1] === 'T20' && bed.code === 'T20';
  const onMatchDart = mode === '501' && ch && (ch.liveRem === bed.value) && (bed.ring === 'D' || bed.ring === 'BULL');
  const rivalLow = Boolean(mode === '501' && state.match501.rivalScore <= 100);
  const missedPrevDouble = (state.missedDoubleStreak || 0) > 0;
  const nerveParams = { isMatchDart: onMatchDart, is180Dart: on180Dart, rivalLow, missedPrevDouble };
  const bevActive = Boolean((mode === '501' || state.inTrial) && state.bevMatchVisitActive);
  const nerves = bevActive
    ? { active: true, level: 0, bpm: BEV_STEADY_HAND_BUFF.bpm, tremorAmp: 0, speedMult: 1.0, zoneMult: 1.0, label: BEV_STEADY_HAND_BUFF.label, calmed: true }
    : computeMatchDartNerves({ ...nerveParams, calmed: false });

  aimGauge.nerveParams = nerveParams;
  aimGauge.nerves = nerves;
  aimGauge.breathUsed = bevActive;
  state.nerveBeatAcc = 0;
  aimGauge.cfg = computeEffectiveAimCfg(rawBaseCfg, bedLie, mf, { nerves: bevActive ? null : nerves, bevActive, aimBed: bed, aimXY: pt });
  aimGauge.baseCfg = { ...aimGauge.cfg };
  aimGauge.wireBias = wireBias;
  aimGauge.biasActive = false;
  aimGauge.cleanCoverSwitch = cleanCoverSwitch;
  aimGauge.isOche = isOche;
  aimGauge.is2Beat = is2Beat;
  aimGauge.step = isOche ? 'oche' : is2Beat ? 'horiz' : 'focus';
  aimGauge.startedAt = now;
  aimGauge.lastLockAt = now;
  aimGauge.focusU = 0;
  aimGauge.focusRes = isOche
    ? evaluateOchePause(OCHE_DRAW_PAUSE_THRESHOLD, 0.5, evaluateOcheRhythm(state.visitRhythm.lastThrowAt, now, state.visitRhythm.lastIntervalMs))
    : is2Beat
      ? { zone: 'amber', label: '2-BEAT', speedMult: 1.0, zoneMult: 1.0, jitter: 0.056, sigmaMult: 1.0 }
      : null;
  aimGauge.horizU = 0;
  aimGauge.vertV = 0;
  aimGauge.curDrop = null;
  aimGauge.phase = (Math.random() < 0.5 ? -1 : 1) * (0.92 + Math.random() * 0.35);
  const boardSwitch = (dartNum > 1 && state.lastThrownBed)
    ? evaluateBoardSwitchFriction(state.lastThrownBed, bed)
    : { level: 'same', settleSec: 0, swayBoost: 0, label: null };
  aimGauge.oche = {
    state: 'armed',
    pointerId: null,
    viaSpace: false,
    spaceDownAt: 0,
    keySteerDir: 0,
    startX: 0,
    startY: 0,
    pullNorm: 0,
    maxPullNorm: 0,
    steerU: 0,
    lockedHorizU: null,
    pullStartedAt: 0,
    pullMoveStartedAt: 0,
    drawTempoMult: 1.0,
    resetsUsed: 0,
    resetConsumedThisPull: false,
    lastTickIdx: -1,
    swayElapsed: 0,
    swaySeed: (Math.random() < 0.5 ? -1 : 1) * (0.78 + Math.random() * 0.45),
    arcT: 0,
    overheldSec: 0,
    pauseChimed: false,
    boardSwitch,
    ocheCfg: ocheConfigForDifficulty(aimGauge.cfg),
    rhythmPreview: evaluateOcheRhythm(state.visitRhythm.lastThrowAt, now, state.visitRhythm.lastIntervalMs),
  };
  if (elAimOcheLeft) elAimOcheLeft.textContent = sides.left;
  if (elAimOcheRight) elAimOcheRight.textContent = sides.right;
  if (elAimOchePad) elAimOchePad.classList.remove('pulling', 'paused', 'overheld');
  if (elAimOcheArcRail) elAimOcheArcRail.classList.remove('sweeping');
  if (elAimOchePuck) {
    elAimOchePuck.style.left = '50%';
    elAimOchePuck.style.top = '26%';
    const g = elAimOchePuck.querySelector('.puck-grip');
    if (g) g.textContent = '⬇';
  }
  if (elAimOcheHint) {
    const isLand = document.body.classList.contains('phone-landscape');
    const isNarrow = window.innerWidth <= 780;
    elAimOcheHint.textContent = isLand
      ? 'Pull → PAUSE · Lift GREEN'
      : isNarrow
        ? `Pull to PAUSE (${bed.sector || 'BULL'}) · Lift GREEN`
        : state.isTouch
          ? `Pull to PAUSE on ${bed.sector || 'BULL'} · Lift on GREEN`
          : `Pull to PAUSE on ${bed.sector || 'BULL'} · Lift on GREEN (or Hold Space)`;
  }

  const bankedBevs = (state.flowBank && state.flowBank.bevTokens) || 0;
  if (nerves.active && !bevActive) {
    audio.playHeartbeat();
    if (audio && audio.setTensionHush) audio.setTensionHush(true);
    spawnCallout(
      on180Dart ? '❤️ 180 DART! BREATHE!' : rivalLow ? '❤️ MATCH DART · RIVAL SITTING!' : '❤️ MATCH DART! BREATHE!',
      { x: pt.x, y: pt.y + 0.25, style: 'gold' }
    );
    const strugglingDoubles = (state.missedDoubleStreak || 0) >= 3;
    if (!state.ghostMode && onMatchDart && strugglingDoubles && !mastery.data.bevFinishingIntroDone) {
      state.lastNerveVoiceAt = now;
      trev.triggerBevFinishingHandover();
    } else if (!state.ghostMode && now - (state.lastNerveVoiceAt || 0) > 14000) {
      state.lastNerveVoiceAt = now;
      if (onMatchDart && strugglingDoubles) {
        trev.unlockCast('bev');
        const hasBankedBev = bankedBevs > 0;
        const bevTxt = hasBankedBev
          ? "Right on the wire, darling — you've got Bev in the Bank! Hit Call Bev [V] and I'll steady your arm right now!"
          : "Deep breath, darling! Ignore the noisy lot at the bar — steady hand, pin that double, and the next gin's on Trevor!";
        trev.say(bevTxt, {
          speaker: 'bev', mood: 'cheer', holdMs: 3200, speak: true,
          clipId: hasBankedBev ? 'bev_voice_banked_nudge' : 'bev_voice_nerves',
        });
      } else {
        trev.say("Shhh, whole boozer's gone quiet, mate — Match Dart! Hit Deep Breath [S] to steady those knees and pin that double!", {
          speaker: 'trev', mood: 'toast', holdMs: 2800, speak: true, clipId: 'nerve_breathe',
        });
      }
    }
  }

  elAimTarget.textContent = mode === 'finish'
    ? `FINISH · ${bed.code} (${state.dartsLeft > 1 ? `DART 2/3` : `FINAL DART`})`
    : mode === 'clinic'
      ? `${isOche ? 'OCHE CLINIC' : '3-BEAT CLINIC'} · TARGET ${bed.code}`
      : `AIMING ${bed.code} · DART ${dartNum}/3`;
  if (mode === 'clinic') {
    elAimFlowPill.textContent = isOche ? 'OCHE CLINIC' : '3-BEAT CLINIC';
    elAimFlowPill.className = 'aim-flow-pill visible practice';
  } else if (isPracticePace && mode !== 'tutorial') {
    elAimFlowPill.textContent = 'PRACTICE PACE';
    elAimFlowPill.className = 'aim-flow-pill visible practice';
  } else if (mode === '501') {
    elAimFlowPill.textContent = bevActive
      ? '🍸 BEV STEADY'
      : state.difficulty === 'adaptive'
        ? getAdaptiveAimLabel(adaptSkill)
        : 'MATCH 501';
    elAimFlowPill.className = 'aim-flow-pill visible ' + (bevActive ? 'flow-hot' : 'flow-warm');
  } else {
    elAimFlowPill.textContent = '';
    elAimFlowPill.className = 'aim-flow-pill';
  }
  elAimLeft.textContent = sides.left;
  elAimRight.textContent = sides.right;
  if (elAimLow)  elAimLow.textContent = sides.low;
  if (elAimHigh) elAimHigh.textContent = sides.high;
  elAimFStat.textContent = 'GRP';
  elAimFNeedle.style.left = '50%';
  elAimHNeedle.style.left = '50%';
  elAimVNeedle.style.left = '50%';
  applyAimCorridorBars();
  renderFlowBarUI();
  syncAimRowClasses();
  syncAimTacUI();
  elAimPanel.classList.add('visible');
  document.body.classList.add('aim-open');

  aimAnchorRing.position.set(pt.x, pt.y, 0);
  aimAnchorRing.scale.setScalar(1.0);
  aimCrosshair.scale.setScalar(1.0);
  aimHorizGuide.visible = false;
  aimLineGuide.visible = false;
  aimOcheBracket.visible = false;
  aimDispersionGroup.visible = false;
  ocheHandDartGroup.visible = false;
  aimGroup.visible = true;
  updateHoverBed(null);
  updateAimGauge(0);
  if (bevActive) {
    setFeedback(`🍸 Bev's Steady Hand active for this visit — calm sway & wider green window on ${bed.code}!`, 'ok');
  } else if (nerves.active) {
    const bevHint = bankedBevs > 0 ? ` or 🍸 Call Bev [V] (${bankedBevs} banked)!` : '!';
    setFeedback(`❤️ Game Nerves (${nerves.bpm} BPM) on ${bed.code}! Tap 🫁 Deep Breath [S]${bevHint}`, 'cue');
  } else if (wireBias) {
    setFeedback(`${wireBias.cue} (Tap Bias [B]!)`, 'cue');
  } else if (bedLie) {
    setFeedback(bedLie.cue, bedLie.lie === 'guide' ? 'ok' : 'warn');
  } else if (cleanCoverSwitch) {
    setFeedback('Smart switch to T19 cover around the blocked T20 bed!', 'ok');
  } else if (mode === 'clinic') {
    setFeedback(
      isOche
        ? `Oche Clinic (Relaxed Pace) — pull past PAUSE LINE as the line crosses ${bed.sector || 'BULL'}, then lift inside GREEN!`
        : `3-Beat Clinic (Relaxed Pace) — lock 1·Focus in GREEN to slow & widen Line and Height on ${bed.code}!`,
      'cue'
    );
  } else if (isOche) {
    const ryTag = aimGauge.oche.rhythmPreview && aimGauge.oche.rhythmPreview.streak >= 1 ? ` (${aimGauge.oche.rhythmPreview.label}!)` : '';
    const swTag = aimGauge.oche.boardSwitch && aimGauge.oche.boardSwitch.label ? ` · ${aimGauge.oche.boardSwitch.label}` : '';
    const recentDiag = (dartNum > 1 && state.lastOcheDiag && (now - state.lastOcheDiag.at) < 4200)
      ? `Last dart: ${state.lastOcheDiag.tag} (${state.lastOcheDiag.landedCode}) · `
      : '';
    setFeedback(
      state.isTouch
        ? `${recentDiag}Anchored on ${bed.code}${ryTag}${swTag}! Pull past PAUSE on ${bed.sector || 'BULL'}, then lift on GREEN.`
        : `${recentDiag}Anchored on ${bed.code}${ryTag}${swTag}! Pull to PAUSE (or Hold [Space]) on ${bed.sector || 'BULL'}, lift on GREEN!`,
      recentDiag && state.lastOcheDiag.kind === 'warn' ? 'warn' : 'cue'
    );
  } else if (isPracticePace && mode !== 'tutorial') {
    setFeedback(`Practice Pace (${mf.meter}% Flow) — calmer bars while learning checkouts! Lock ${is2Beat ? 'Line (1/2)' : 'Focus (1/3)'} on ${bed.code}.`, 'cue');
  } else {
    setFeedback(is2Beat
      ? `Locked on ${bed.code}! 1/2: Click or press Space to lock Horizontal Line (${sides.left} ← ${bed.sector || 'BULL'} → ${sides.right})!`
      : `Locked on ${bed.code}! 1/3: Lock Focus/Grip on GREEN to steady your Line & Height!`, 'cue');
  }
}

function cancelAimGauge() {
  clearOcheAutoRelock();
  elRelockPill.classList.remove('visible');
  document.body.classList.remove('oche-pulling');
  if (audio && audio.setTensionHush) audio.setTensionHush(false);
  if (!aimGauge.active) return;
  aimGauge.active = false;
  aimGauge.mode = null;
  aimGauge.finishCtx = null;
  aimGauge.aimedBed = null;
  aimGauge.aimXY = null;
  aimGauge.baseAimXY = null;
  aimGauge.baseCfg = null;
  aimGauge.cfg = null;
  aimGauge.focusRes = null;
  aimGauge.curDrop = null;
  aimGauge.bedLie = null;
  aimGauge.wireBias = null;
  aimGauge.biasActive = false;
  aimGauge.cleanCoverSwitch = false;
  aimGauge.nerves = null;
  aimGauge.nerveParams = null;
  aimGauge.breathUsed = false;
  aimGauge.isOche = false;
  aimGauge.oche.state = 'armed';
  aimGauge.oche.pointerId = null;
  aimGauge.oche.viaSpace = false;
  aimGauge.oche.keySteerDir = 0;
  aimGauge.oche.lockedHorizU = null;
  aimHorizGuide.visible = false;
  aimLineGuide.visible = false;
  aimOcheBracket.visible = false;
  aimDispersionGroup.visible = false;
  ocheHandDartGroup.visible = false;
  aimAnchorRing.scale.setScalar(1.0);
  aimCrosshair.scale.setScalar(1.0);
  aimGroup.visible = false;
  if (elAimOchePad) elAimOchePad.classList.remove('pulling', 'paused', 'overheld');
  if (elAimOcheArcRail) elAimOcheArcRail.classList.remove('sweeping');
  if (elAimTacRow) elAimTacRow.classList.remove('visible');
  elAimPanel.classList.remove('visible', 'nervous', 'oche-mode');
  document.body.classList.remove('aim-open');
}

function updateAimGauge(dt) {
  if (!aimGauge.active) return;
  const cfg = aimGauge.cfg || multiAxisConfigForDifficulty(state.difficulty, 'match', mastery.getAdaptiveAim().skill);
  const allowMiss = aimModeAllowsOutsideMiss(aimGauge.mode);
  const biasU = (aimGauge.biasActive && aimGauge.wireBias) ? (aimGauge.wireBias.shiftU || 0) : 0;
  const biasV = (aimGauge.biasActive && aimGauge.wireBias) ? (aimGauge.wireBias.shiftV || 0) : 0;

  // Match-Dart Game Nerves: subtle organic hand tremor + live accelerating BPM heartbeat!
  const nerves = aimGauge.nerves;
  let tremor = 0;
  if (nerves && nerves.active && !nerves.calmed) {
    tremor = Math.sin(clockSec * 21.3) * nerves.tremorAmp + Math.sin(clockSec * 33.7) * (nerves.tremorAmp * 0.42);
    if (dt > 0) {
      const beatPeriod = 60 / Math.max(60, nerves.bpm || 96);
      state.nerveBeatAcc = (state.nerveBeatAcc || 0) + dt;
      if (state.nerveBeatAcc >= beatPeriod) {
        state.nerveBeatAcc -= beatPeriod;
        audio.playHeartbeat();
      }
    }
  }

  if (aimGauge.isOche) {
    const oche = aimGauge.oche;
    const ocheCfg = oche.ocheCfg || ocheConfigForDifficulty(cfg);
    const now = performance.now();
    const ryPrev = (state.visitRhythm && state.visitRhythm.lastThrowAt && (now - state.visitRhythm.lastThrowAt) <= 3600)
      ? evaluateOcheRhythm(state.visitRhythm.lastThrowAt, now, state.visitRhythm.lastIntervalMs)
      : { streak: 0, label: null, swayMult: 1.0, windowMult: 1.0, sigmaMult: 1.0 };
    oche.rhythmPreview = ryPrev;
    oche.swayElapsed += dt;

    // Board-plane switch friction: cross-board jumps briefly widen initial alignment sway for settleSec!
    const bSw = oche.boardSwitch || { settleSec: 0, swayBoost: 0 };
    const settleFrac = bSw.settleSec > 0 ? Math.max(0, 1 - oche.swayElapsed / bSw.settleSec) : 0;
    const switchMult = 1 + (bSw.swayBoost || 0) * settleFrac;

    // Keyboard [Space] smooth drawback animation (preserves exact horizontal lock captured on Space keydown!)
    if (oche.viaSpace && oche.state === 'pulling') {
      oche.pullNorm = Math.min(0.78, oche.pullNorm + dt / 0.16);
      oche.maxPullNorm = Math.max(oche.maxPullNorm, oche.pullNorm);
      if (oche.pullNorm >= OCHE_DRAW_PAUSE_THRESHOLD) {
        oche.state = 'paused';
        oche.arcT = 0;
        oche.overheldSec = 0;
        oche.lastTickIdx = -1;
        if (!oche.pauseChimed) {
          oche.pauseChimed = true;
          audio.playOchePause(ryPrev.streak);
        }
      }
    }

    // Sequential 1-Gesture Horizontal Plane (5 <-> 20 <-> 1):
    // - Before Pause: wide constant-glide sway (±0.72..0.94, genuinely crossing 5 & 1 wires!) + thumb X micro-steering
    // - After Pause: LOCKED cleanly onto oche.lockedHorizU (plus Pass-3 fatigue or uncalmed Match-Dart tremor)
    let u;
    if (oche.state === 'paused' && Number.isFinite(oche.lockedHorizU)) {
      const overholdTremor = oche.arcT > 2.02
        ? Math.sin(clockSec * 24.5) * Math.min(0.24, 0.08 + oche.overheldSec * 0.16)
        : 0;
      u = Math.max(-1, Math.min(1, oche.lockedHorizU + tremor + overholdTremor));
    } else if (oche.viaSpace && Number.isFinite(oche.lockedHorizU)) {
      u = Math.max(-1, Math.min(1, oche.lockedHorizU + tremor));
    } else {
      const rawSway = sampleOcheSway(oche.swayElapsed, ocheCfg, ryPrev.swayMult * switchMult, oche.swaySeed);
      u = Math.max(-1, Math.min(1, rawSway + oche.steerU + tremor));
    }
    aimGauge.horizU = u;

    // Sequential Vertical Release (2-Pass Golf-Clash Cadence + Mardle Early=High / Late=Low + Drawback Tempo Coupling!)
    let v = 0;
    if (oche.state === 'paused') {
      const tempoMult = Number.isFinite(oche.drawTempoMult) ? oche.drawTempoMult : 1.0;
      const arcDur = Math.max(0.42, ocheCfg.releaseArcSec * ryPrev.windowMult * tempoMult);
      oche.arcT += dt / arcDur;
      if (oche.arcT > 2.02) oche.overheldSec += dt;
      v = sampleOcheReleaseV(oche.arcT);
      // Soft auditory metronome ticks at Pass 1 Sweet (0.5), Turnaround (1.0), Pass 2 Sweet (1.5), Fatigue (2.02)!
      const tickStep = oche.arcT >= 2.02 ? 3 : oche.arcT >= 1.50 ? 2 : oche.arcT >= 1.00 ? 1 : oche.arcT >= 0.48 ? 0 : -1;
      if (tickStep > oche.lastTickIdx) {
        oche.lastTickIdx = tickStep;
        audio.playOcheTick(tickStep === 0 || tickStep === 2, tickStep === 3);
      }
    } else if (oche.state === 'pulling') {
      v = Math.min(0.92, (oche.pullNorm / OCHE_DRAW_PAUSE_THRESHOLD) * 0.92);
    }
    aimGauge.vertV = v;

    const pausePreview = evaluateOchePause(
      OCHE_DRAW_PAUSE_THRESHOLD,
      oche.state === 'paused' ? oche.arcT : 0.5,
      ryPrev
    );
    aimGauge.focusRes = pausePreview;
    const calcOche = (uu, vv) => aimGauge.mode === 'sector_combo'
      ? computeSectorComboThrowDrop(aimGauge.aimedBed, aimGauge.aimXY, pausePreview, uu, vv, cfg)
      : computeMultiAxisDrop(aimGauge.aimedBed, aimGauge.aimXY, pausePreview, uu, vv, cfg, allowMiss);
    const effU = Math.max(-1, Math.min(1, u + biasU));
    const effV = Math.max(-1, Math.min(1, v + biasV));
    const drop = calcOche(effU, effV);
    const bounds = getEffectiveCorridorBounds(cfg, pausePreview);
    const topSweetDrop = calcOche(effU, Math.min(1, bounds.vSweet + biasV));
    const botSweetDrop = calcOche(effU, Math.max(-1, -bounds.vSweet + biasV));
    const disp = computeOcheDispersionRadius(aimGauge.aimedBed, pausePreview, cfg, effU, effV);
    aimGauge.curDrop = drop;

    const isSweeping = oche.state === 'paused';
    const isOverheld = isSweeping && oche.arcT > 2.02;
    const inSweetV = isSweeping && !isOverheld && Math.abs(effV) <= bounds.vSweet;
    const activeZone = isOverheld ? 'red' : isSweeping ? drop.zone : drop.horizZone;

    // Visual focus clarity: BEFORE Pause show horizontal alignment rail across 5<->20<->1; AFTER Pause lock plumb line + green bracket!
    if (isSweeping) {
      aimHorizGuide.visible = false;
      setAimLineGuide3D(drop);
      setAimOcheBracket3D(drop.x, topSweetDrop.y, botSweetDrop.y, inSweetV && drop.horizZone === 'green', true);
    } else {
      setAimHorizGuide3D(aimGauge.aimXY, drop.horizZone);
      setAimLineGuide3D(drop);
      aimOcheBracket.visible = false;
    }
    setAimAnchorRing3D(activeZone, isSweeping ? drop.zone === 'green' : drop.horizZone === 'green');
    setAimDispersionRing3D(drop.x, drop.y, disp.rMax, activeZone, isSweeping);
    aimCrosshair.position.set(drop.x, drop.y, 0);
    aimCrosshair.scale.setScalar(inSweetV && drop.horizZone === 'green' ? 0.84 : isSweeping ? 0.96 : 1.02);
    aimCrossMat.color.setHex(activeZone === 'green' ? 0x7ae09f : activeZone === 'amber' ? 0xf3cc7d : 0xf0685e);
    syncOcheHandDart3D(drop, oche.pullNorm, isSweeping ? effV : 0, tremor, isOverheld);

    // Sync Oche Grip Pad + Vertical Release Rail
    if (elAimOchePad) {
      elAimOchePad.classList.toggle('pulling', oche.state === 'pulling');
      elAimOchePad.classList.toggle('paused', isSweeping && !isOverheld);
      elAimOchePad.classList.toggle('overheld', isOverheld);
    }
    if (elAimOchePuck) {
      const puckLeftPct = 50 + Math.max(-36, Math.min(36, u * 40));
      const puckTopPct = 24 + Math.max(0, Math.min(1, oche.pullNorm)) * 58;
      elAimOchePuck.style.left = `${puckLeftPct}%`;
      elAimOchePuck.style.top = `${puckTopPct}%`;
      const gripEl = elAimOchePuck.querySelector('.puck-grip');
      if (gripEl) {
        gripEl.textContent = isOverheld ? '!' : isSweeping ? (inSweetV ? '✓' : '↑') : oche.state === 'pulling' ? '↓' : '⬇';
      }
    }
    if (elAimOcheArcRail && elAimOcheArcMarker) {
      elAimOcheArcRail.classList.toggle('sweeping', isSweeping);
      const markerTopPct = Math.max(2, Math.min(98, ((1 - effV) * 0.5) * 100));
      elAimOcheArcMarker.style.top = `${markerTopPct}%`;
    }
    if (elAimOcheArcAmber && elAimOcheArcGreen) {
      elAimOcheArcAmber.style.top = `${50 - bounds.vAmber * 50}%`;
      elAimOcheArcAmber.style.height = `${bounds.vAmber * 100}%`;
      elAimOcheArcGreen.style.top = `${50 - bounds.vSweet * 50}%`;
      elAimOcheArcGreen.style.height = `${bounds.vSweet * 100}%`;
    }
    if (elAimOcheHint) {
      const isLand = document.body.classList.contains('phone-landscape');
      const compactPad = isLand || window.innerWidth <= 780;
      const resetNote = !compactPad && oche.resetsUsed < OCHE_MAX_RESETS_PER_DART ? ' · slide up to reset' : '';
      if (isOverheld) {
        elAimOcheHint.textContent = `TREMOR! Lift now${resetNote}`;
      } else if (isSweeping) {
        const lineTag = drop.horizZone === 'green' ? 'DEAD ON' : drop.horizZone === 'amber' ? 'ON WIRE' : `WIDE (${drop.bed.sector || 'OUT'})`;
        const passTag = oche.arcT > 1.0 ? 'P2' : 'P1';
        elAimOcheHint.textContent = inSweetV
          ? `${lineTag} · GREEN — LIFT!`
          : `${lineTag} (${passTag}) · ${effV > 0 ? 'HIGH' : 'LOW'}`;
      } else if (oche.state === 'pulling') {
        elAimOcheHint.textContent = oche.pullNorm < OCHE_DRAW_CANCEL_THRESHOLD
          ? (isLand ? `Pull to PAUSE (${aimGauge.aimedBed.sector || 'BULL'})…` : `Pull down to PAUSE on ${aimGauge.aimedBed.sector || 'BULL'}…`)
          : `Cross PAUSE to lock ${drop.bed.sector || drop.bed.code}!`;
      } else {
        elAimOcheHint.textContent = isLand
          ? 'Pull → PAUSE · Lift GREEN'
          : compactPad
            ? `Pull to PAUSE (${aimGauge.aimedBed.sector || 'BULL'}) · Lift GREEN`
            : state.isTouch
              ? `Pull to PAUSE on ${aimGauge.aimedBed.sector || 'BULL'} · Lift on GREEN`
              : `Pull to PAUSE on ${aimGauge.aimedBed.sector || 'BULL'} · Lift on GREEN (or Hold Space)`;
      }
    }
    if (isOverheld) {
      elAimLive.textContent = 'ARM TIGHT!';
      elAimLive.className = 'aim-live-bed zone-red';
    } else if (isSweeping) {
      elAimLive.textContent = bedPretty(drop.bed.code);
      elAimLive.className = 'aim-live-bed zone-' + drop.zone;
    } else {
      elAimLive.textContent = `LINE · ${drop.bed.code}`;
      elAimLive.className = 'aim-live-bed zone-' + drop.horizZone;
    }
    syncOcheRhythmUI(now);
    return;
  }

  if (aimGauge.step === 'focus') {
    aimGauge.phase += dt * cfg.focusSpeed;
    const u = Math.max(-1, Math.min(1, sampleAimWave(aimGauge.phase) + tremor));
    aimGauge.focusU = u;
    elAimFNeedle.style.left = `${(u + 1) * 50}%`;
    const fPrev = evaluateFocusBeat(u, cfg);
    elAimFStat.textContent = fPrev.zone === 'green' ? 'LOCK' : fPrev.zone === 'amber' ? 'LOSE' : 'SNCH';
    elAimLive.textContent = `1/3 ${fPrev.label}`;
    elAimLive.className = 'aim-live-bed zone-' + fPrev.zone;
    aimCrosshair.position.set(aimGauge.aimXY.x + tremor * 0.14, aimGauge.aimXY.y - tremor * 0.10, 0);
    aimCrosshair.scale.setScalar(fPrev.zone === 'green' ? 0.84 : fPrev.zone === 'amber' ? 1.18 : 1.56);
    aimCrossMat.color.setHex(fPrev.zone === 'green' ? 0x7ae09f : fPrev.zone === 'amber' ? 0xf3cc7d : 0xf0685e);
    setAimAnchorRing3D(fPrev.zone, fPrev.zone === 'green');
    aimHorizGuide.visible = false;
    aimLineGuide.visible = false;
    return;
  }

  const f = aimGauge.focusRes || { zone: 'amber', speedMult: 1.0, zoneMult: 1.0, jitter: 0.056, sigmaMult: 1.0 };
  const calcDrop = (u, v, jit = null) => aimGauge.mode === 'sector_combo'
    ? computeSectorComboThrowDrop(aimGauge.aimedBed, aimGauge.aimXY, f, u, v, cfg, jit)
    : computeMultiAxisDrop(aimGauge.aimedBed, aimGauge.aimXY, f, u, v, cfg, allowMiss, jit);
  if (aimGauge.step === 'horiz') {
    aimGauge.phase += dt * cfg.horizSpeed * f.speedMult;
    const u = Math.max(-1, Math.min(1, sampleAimWave(aimGauge.phase) + tremor));
    aimGauge.horizU = u;
    elAimHNeedle.style.left = `${(u + 1) * 50}%`;
    const effU = Math.max(-1, Math.min(1, u + biasU));
    const drop = calcDrop(effU, biasV);
    aimGauge.curDrop = drop;
    aimCrosshair.scale.setScalar(drop.horizZone === 'green' ? 0.92 : 1.06);
    aimCrosshair.position.set(drop.x, drop.y, 0);
    aimCrossMat.color.setHex(drop.horizZone === 'green' ? 0x7ae09f : drop.horizZone === 'amber' ? 0xf3cc7d : 0xf0685e);
    setAimHorizGuide3D(aimGauge.aimXY, drop.horizZone);
    setAimAnchorRing3D(drop.horizZone, drop.horizZone === 'green');
    aimLineGuide.visible = false;
    elAimLive.textContent = `LINE · ${drop.bed.code}`;
    elAimLive.className = 'aim-live-bed zone-' + drop.horizZone;
    return;
  }

  // Step 3 (or 2/2 in 2-Beat): Vertical Height release along the locked horizontal plumb line!
  aimGauge.phase += dt * cfg.vertSpeed * f.speedMult;
  const v = Math.max(-1, Math.min(1, sampleAimWave(aimGauge.phase) + tremor));
  aimGauge.vertV = v;
  elAimVNeedle.style.left = `${(v + 1) * 50}%`;
  const effU = Math.max(-1, Math.min(1, aimGauge.horizU + biasU));
  const effV = Math.max(-1, Math.min(1, v + biasV));
  const drop = calcDrop(effU, effV);
  aimGauge.curDrop = drop;
  aimHorizGuide.visible = false;
  aimCrosshair.scale.setScalar(drop.zone === 'green' ? 0.90 : 1.04);
  aimCrosshair.position.set(drop.x, drop.y, 0);
  aimCrossMat.color.setHex(drop.zone === 'green' ? 0x7ae09f : drop.zone === 'amber' ? 0xf3cc7d : 0xf0685e);
  setAimAnchorRing3D(drop.zone, drop.zone === 'green');
  elAimLive.textContent = bedPretty(drop.bed.code);
  elAimLive.className = 'aim-live-bed zone-' + drop.zone;
}

function finalizeSkillThrowDrop({ effU, effV, focusRes, rhythmBonus = null, isOche = false, ocheDiagCtx = null }) {
  const now = performance.now();
  const cfg = aimGauge.cfg || multiAxisConfigForDifficulty(state.difficulty, 'match', mastery.getAdaptiveAim().skill);
  const allowMiss = aimModeAllowsOutsideMiss(aimGauge.mode);
  const mode = aimGauge.mode;
  const finishCtx = aimGauge.finishCtx;
  const aimedBed = aimGauge.aimedBed;
  const aimedXY = aimGauge.aimXY;
  const usedBreath = Boolean(aimGauge.breathUsed);
  const biasUsed = Boolean(aimGauge.biasActive && aimGauge.wireBias);
  const biasTag = aimGauge.wireBias ? aimGauge.wireBias.tag : null;
  const cleanCover = Boolean(aimGauge.cleanCoverSwitch);
  const lieSnap = aimGauge.bedLie;
  const f = focusRes || aimGauge.focusRes || { zone: 'amber', label: '2-BEAT', speedMult: 1.0, zoneMult: 1.0, jitter: 0.056, sigmaMult: 1.0 };
  const stability = f.zone === 'green' ? 0.98 : f.zone === 'amber' ? 0.72 : 0.25;
  const jitterXY = sampleDartGrouping(aimedBed, f, cfg, effU, effV);
  const drop = mode === 'sector_combo'
    ? computeSectorComboThrowDrop(aimedBed, aimedXY, f, effU, effV, cfg, jitterXY)
    : computeMultiAxisDrop(aimedBed, aimedXY, f, effU, effV, cfg, allowMiss, jitterXY);
  state.lastThrownBed = aimedBed;
  if (!state.ghostMode && mode !== 'tutorial' && mode !== 'clinic') {
    mastery.recordAdaptiveThrow({ aimedBed, landedBed: drop.bed, zone: drop.zone });
  }
  let diag = null;
  if (isOche) {
    audio.playOcheRelease(drop.zone, rhythmBonus ? rhythmBonus.streak : 0);
    const sides = getScreenAxisLabels(aimedBed, aimedXY);
    diag = diagnoseOcheThrow({
      aimedBed,
      landedBed: drop.bed,
      horizU: effU,
      vertV: effV,
      cfg,
      focusRes: f,
      pullNorm: ocheDiagCtx ? ocheDiagCtx.pullNorm : 1,
      arcT: ocheDiagCtx ? ocheDiagCtx.arcT : 0.5,
      sides,
    });
    if (diag && diag.tag) {
      state.lastOcheDiag = { tag: diag.tag, kind: diag.kind, landedCode: drop.bed ? drop.bed.code : 'MISS', at: now };
      if (!state.ghostMode) {
        const style = diag.kind === 'ok' ? 'gold' : diag.kind === 'warn' ? 'warn' : 'ok';
        spawnCallout(diag.tag, { x: drop.x, y: drop.y + 0.34, style });
      }
    }
  } else {
    audio.playBeatLock(drop.zone, 3);
  }
  if (isOche && ocheHandDartGroup.visible) {
    state.pendingLaunchPos = {
      x: ocheHandDartGroup.position.x,
      y: ocheHandDartGroup.position.y,
      z: ocheHandDartGroup.position.z,
    };
  } else {
    state.pendingLaunchPos = null;
  }
  cancelAimGauge();
  state.lastPlayerInputAt = now;

  if (mode === '301') {
    commit301Dart(aimedBed, drop.bed, { x: drop.x, y: drop.y }, drop.zone);
  } else if (mode === '501') {
    commit501Dart(aimedBed, drop.bed, { x: drop.x, y: drop.y }, drop.zone, { biasUsed, biasTag, cleanCover, lieSnap, stability });
  } else if (mode === 'extra_challenge') {
    commitExtraChallengeDart(aimedBed, drop.bed, { x: drop.x, y: drop.y }, drop.zone, stability);
  } else if (mode === 'sector_combo') {
    commitSectorComboDart(drop.bed, { x: drop.x, y: drop.y }, drop.zone);
  } else if ((mode === 'tutorial' || mode === 'clinic') && finishCtx && typeof finishCtx.onDone === 'function') {
    state.dartsLeft = Math.max(0, state.dartsLeft - 1);
    const ringHex = drop.zone === 'green' ? 0x7ae09f : 0xf3cc7d;
    throwDartTo(drop.x, drop.y, {
      kind: drop.bed ? drop.bed.ring : 'S',
      wireTink: false,
      ringHex,
      ringScale: 3.2,
      stability,
    });
    updateHudStats();
    finishCtx.onDone(drop, f);
  } else if (mode === 'finish' && finishCtx && typeof finishCtx.onDone === 'function') {
    state.dartsLeft = Math.max(0, state.dartsLeft - 1);
    const res = resolveFinishMissStep(state.remainingScore, aimedBed, drop.bed, state.dartsLeft);
    const ringHex = res.outcome === 'pinned' ? 0x7ae09f : res.outcome === 'bust' ? 0xf0685e : 0xf0a152;
    throwDartTo(drop.x, drop.y, {
      kind: drop.bed ? drop.bed.ring : 'MISS',
      wireTink: res.outcome === 'bust',
      ringHex,
      ringScale: res.outcome === 'pinned' ? 3.8 : 2.3,
      stability,
      clutch: res.outcome === 'pinned' && Boolean(state.inTrial),
    });
    finishCtx.onDone(res, usedBreath, { x: drop.x, y: drop.y });
  }
}

function resetOchePullState(feedbackMsg = null, { consumedReset = false } = {}) {
  if (!aimGauge.active || !aimGauge.isOche) return;
  const oche = aimGauge.oche;
  oche.state = 'armed';
  document.body.classList.remove('oche-pulling');
  oche.pointerId = null;
  oche.viaSpace = false;
  oche.keySteerDir = 0;
  oche.pullNorm = 0;
  oche.maxPullNorm = 0;
  oche.steerU = 0;
  oche.lockedHorizU = null;
  oche.pullStartedAt = 0;
  oche.pullMoveStartedAt = 0;
  oche.drawTempoMult = 1.0;
  oche.resetConsumedThisPull = false;
  oche.arcT = 0;
  oche.overheldSec = 0;
  oche.lastTickIdx = -1;
  oche.pauseChimed = false;
  if (consumedReset) {
    oche.resetsUsed = (oche.resetsUsed || 0) + 1;
    state.visitRhythm = { lastThrowAt: 0, lastIntervalMs: 0, streak: 0, label: null };
  }
  updateAimGauge(0);
  if (feedbackMsg) setFeedback(feedbackMsg, 'cue');
}

function commitOcheRelease() {
  if (!aimGauge.active || !aimGauge.isOche) return;
  const oche = aimGauge.oche;
  if (oche.state === 'armed') return;
  const now = performance.now();
  // Safe step-back abort (max 1 per dart if already crossed Pause, unlimited on tiny accidental tap <28%!)
  const hadLocked = Number.isFinite(oche.lockedHorizU) || oche.maxPullNorm >= OCHE_DRAW_PAUSE_THRESHOLD;
  if (!oche.viaSpace && oche.pullNorm < OCHE_DRAW_CANCEL_THRESHOLD) {
    if (!hadLocked) {
      resetOchePullState('Pull down past the PAUSE line to lock your line, then lift on GREEN!');
      return;
    }
    if (oche.resetConsumedThisPull || oche.resetsUsed < OCHE_MAX_RESETS_PER_DART) {
      resetOchePullState('Stepped off the oche (Rhythm reset · next pull commits!)', { consumedReset: !oche.resetConsumedThisPull });
      return;
    }
  }
  const biasU = (aimGauge.biasActive && aimGauge.wireBias) ? (aimGauge.wireBias.shiftU || 0) : 0;
  const biasV = (aimGauge.biasActive && aimGauge.wireBias) ? (aimGauge.wireBias.shiftV || 0) : 0;
  const rRes = evaluateOcheRhythm(state.visitRhythm.lastThrowAt, now, state.visitRhythm.lastIntervalMs);
  const reachedPause = oche.state === 'paused';
  const pausePull = reachedPause ? Math.max(oche.pullNorm, OCHE_DRAW_PAUSE_THRESHOLD) : oche.pullNorm;
  const pauseArcT = reachedPause ? oche.arcT : 0.04;
  const pauseRes = evaluateOchePause(pausePull, pauseArcT, rRes);
  // Update visit rhythm state for Darts 2 & 3!
  state.visitRhythm = {
    lastThrowAt: now,
    lastIntervalMs: rRes.intervalMs,
    streak: rRes.streak,
    label: rRes.label,
  };
  const effU = Math.max(-1, Math.min(1, aimGauge.horizU + biasU));
  // Early snatch before hitting Drawback Pause lofts high (Mardle early release + STTP rushed draw)
  const rawV = reachedPause
    ? aimGauge.vertV
    : Math.min(0.95, 0.42 + (OCHE_DRAW_PAUSE_THRESHOLD - oche.pullNorm) * 0.85);
  const effV = Math.max(-1, Math.min(1, rawV + biasV));
  finalizeSkillThrowDrop({
    effU,
    effV,
    focusRes: pauseRes,
    rhythmBonus: rRes,
    isOche: true,
    ocheDiagCtx: { pullNorm: pausePull, arcT: pauseArcT },
  });
}

function releaseAimGauge() {
  if (!aimGauge.active || aimGauge.isOche) return;
  const now = performance.now();
  // Ignore accidental double-click within 115ms of locking or advancing a beat
  if (now - aimGauge.lastLockAt < 115) return;
  aimGauge.lastLockAt = now;
  const cfg = aimGauge.cfg || multiAxisConfigForDifficulty(state.difficulty, 'match', mastery.getAdaptiveAim().skill);
  const allowMiss = aimModeAllowsOutsideMiss(aimGauge.mode);
  const biasU = (aimGauge.biasActive && aimGauge.wireBias) ? (aimGauge.wireBias.shiftU || 0) : 0;
  const biasV = (aimGauge.biasActive && aimGauge.wireBias) ? (aimGauge.wireBias.shiftV || 0) : 0;

  // Beat 1: Lock Focus / Grip Steadiness
  if (aimGauge.step === 'focus') {
    const fRes = evaluateFocusBeat(aimGauge.focusU, cfg);
    aimGauge.focusRes = fRes;
    audio.playBeatLock(fRes.zone, 1);
    elAimFStat.textContent = fRes.zone === 'green' ? 'OK' : fRes.zone === 'amber' ? 'LOSE' : 'SNCH';
    applyAimCorridorBars();
    aimGauge.step = 'horiz';
    aimGauge.phase = (Math.random() < 0.5 ? -1 : 1) * (0.90 + Math.random() * 0.35);
    syncAimRowClasses();
    updateAimGauge(0);
    setFeedback(`1/3 Focus: ${fRes.label}! Now lock Horizontal Line (2/3) — keep inside the wire!`, fRes.zone === 'green' ? 'ok' : fRes.zone === 'red' ? 'warn' : 'cue');
    if (aimGauge.mode === 'clinic') renderClinicLeftSlate(TREV_3BEAT_CLINIC_STEPS[state.clinicIdx], 1);
    return;
  }

  // Beat 2 (or 1/2 in 2-Beat): Lock Horizontal Line (hands off cleanly to 3D vertical plumb line!)
  if (aimGauge.step === 'horiz') {
    const effU = Math.max(-1, Math.min(1, aimGauge.horizU + biasU));
    const dropH = aimGauge.mode === 'sector_combo'
      ? computeSectorComboThrowDrop(aimGauge.aimedBed, aimGauge.aimXY, aimGauge.focusRes, effU, biasV, cfg)
      : computeMultiAxisDrop(aimGauge.aimedBed, aimGauge.aimXY, aimGauge.focusRes, effU, biasV, cfg, allowMiss);
    audio.playBeatLock(dropH.horizZone, 2);
    aimHorizGuide.visible = false;
    setAimLineGuide3D(dropH);
    aimGauge.step = 'vert';
    aimGauge.phase = (Math.random() < 0.5 ? -1 : 1) * (0.90 + Math.random() * 0.35);
    syncAimRowClasses();
    updateAimGauge(0);
    const lineNote = dropH.horizZone === 'green' ? 'DEAD STRAIGHT' : dropH.horizZone === 'amber' ? 'TIGHT ON WIRE' : 'PULLED WIDE';
    setFeedback(`Line locked (${lineNote})! Now release Vertical Height (${aimGauge.is2Beat ? '2/2' : '3/3'})!`, dropH.horizZone === 'green' ? 'ok' : dropH.horizZone === 'red' ? 'warn' : 'cue');
    if (aimGauge.mode === 'clinic') renderClinicLeftSlate(TREV_3BEAT_CLINIC_STEPS[state.clinicIdx], 2);
    return;
  }

  // Final Beat: Vertical Height Release + Anisotropic Real-Dart Flight Grouping!
  const effU = Math.max(-1, Math.min(1, aimGauge.horizU + biasU));
  const effV = Math.max(-1, Math.min(1, aimGauge.vertV + biasV));
  finalizeSkillThrowDrop({ effU, effV, focusRes: aimGauge.focusRes, isOche: false });
}

function playTheaterBanter() {
  const ctx = state.theaterCtx;
  if (!ctx || !ctx.lesson || !ctx.lesson.banter) return;
  if (!audio.ctx) { audio.unlock(); syncSoundPillUI(); }
  const b = ctx.lesson.banter;
  if (GOLDEN_44_RE.test(b.text)) { GOLDEN_44_RE.lastIndex = 0; audio.playGolden44Chime(); }
  if (b.reply && b.reply.clipId) {
    trev.speakNow(b.text, b.clipId, () => {
      if (state.theaterOpen && state.theaterCtx === ctx) {
        trev.speakNow(b.reply.text, b.reply.clipId);
      }
    });
  } else {
    trev.speakNow(b.text, b.clipId);
  }
}

function goToTheaterSlide(idx, { smooth = true } = {}) {
  const ctx = state.theaterCtx;
  if (!elTheaterDeck || !ctx) return;
  const total = ctx.slideCount || 1;
  const clamped = Math.max(0, Math.min(total - 1, idx));
  ctx.slideIdx = clamped;
  const w = elTheaterDeck.clientWidth || 1;
  elTheaterDeck.scrollTo({ left: clamped * w, behavior: smooth ? 'smooth' : 'auto' });
  syncTheaterMobileDeckUI();
}

function syncTheaterMobileDeckUI() {
  const ctx = state.theaterCtx;
  if (!ctx || !elTheaterPager || !elTheaterMFoot) return;
  const idx = ctx.slideIdx || 0;
  const total = ctx.slideCount || 1;
  const isLast = idx >= total - 1;
  const lesson = ctx.lesson || {};
  const isReview = Boolean(ctx.isReview);
  const goLabel = isReview ? 'Back to the Board →' : (lesson.ctaLabel || 'Step Up to the Oche! →');
  const skipLabel = isReview ? 'Close' : (lesson.skipLabel || 'Skip');
  const shortSkip = isReview ? 'Close' : (lesson.isWelcomeTour ? 'Start L0' : 'Skip');
  const hasDemo = Boolean(lesson.isWelcomeTour || (lesson.boardDemoId && KEV_BOARD_DEMOS[lesson.boardDemoId]));
  const demoLabel = lesson.isWelcomeTour ? '🎯 60s Tutorial' : '🎬 Watch Kev';

  elTheaterPager.innerHTML = `
    <div class="tp-dots" role="tablist" aria-label="Briefing pages">
      ${Array.from({ length: total }, (_, i) => `
        <button class="tp-dot-btn${i === idx ? ' active' : i < idx ? ' done' : ''}" type="button" data-tslide="${i}" aria-label="Slide ${i + 1} of ${total}" aria-selected="${i === idx}">
          <span class="tp-dot"></span>
        </button>
      `).join('')}
    </div>
    <span class="tp-count">${idx + 1} / ${total}${idx === 0 && total > 1 ? ' · Swipe' : ''}</span>
  `;
  elTheaterPager.querySelectorAll('[data-tslide]').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      goToTheaterSlide(parseInt(btn.dataset.tslide, 10) || 0);
    });
  });

  if (isLast) {
    elTheaterMFoot.innerHTML = `
      <div class="tmf-primary-row">
        <button class="theater-go tmf-go" type="button" data-tmact="go">${goLabel}</button>
      </div>
      <div class="tmf-sub-row">
        ${total > 1 ? '<button class="theater-skip tmf-back" type="button" data-tmact="prev">← Back</button>' : ''}
        ${hasDemo ? `<button class="theater-demo-btn visible tmf-demo" type="button" data-tmact="demo">${demoLabel}</button>` : ''}
        <button class="theater-skip tmf-skip" type="button" data-tmact="skip">${shortSkip}</button>
      </div>
    `;
  } else {
    elTheaterMFoot.innerHTML = `
      <div class="tmf-primary-row">
        <button class="theater-skip tmf-back" type="button" data-tmact="${idx > 0 ? 'prev' : 'skip'}">${idx > 0 ? '← Back' : shortSkip}</button>
        <button class="theater-go tmf-next" type="button" data-tmact="next">Next (${idx + 1}/${total}) →</button>
      </div>
      <div class="tmf-sub-row">
        <button class="tmf-quick-btn" type="button" data-tmact="go">⚡ ${isReview ? 'Back to Board' : (lesson.isWelcomeTour ? '60s Skill Check' : 'Play Now →')}</button>
        ${hasDemo ? `<button class="tmf-quick-btn emerald" type="button" data-tmact="demo">${demoLabel}</button>` : ''}
      </div>
    `;
  }
  elTheaterMFoot.querySelectorAll('[data-tmact]').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const act = btn.dataset.tmact;
      if (act === 'next') goToTheaterSlide(idx + 1);
      else if (act === 'prev') goToTheaterSlide(idx - 1);
      else if (act === 'go') closeTrevTheater('go');
      else if (act === 'demo') closeTrevTheater('demo');
      else if (act === 'skip') closeTrevTheater('skip');
    });
  });
}

function buildTheaterMobileDeck(lesson, hostSpec) {
  if (!elTheaterDeck || !state.theaterCtx) return;
  const slides = [];
  const titleHtml = formatRichPubText(lesson.title, { playChime: false });
  const quoteHtml = `“${formatRichPubText(lesson.quote, { playChime: false })}”`;
  const purposeHtml = formatRichPubText(adaptCopyForInput(lesson.purpose || ''), { playChime: false });

  // Slide 0: Host Portrait + Title + Spoken Quote + Purpose
  slides.push(`
    <section class="theater-slide theater-slide-intro">
      <div class="ts-hero-row">
        <div class="ts-portrait-wrap">
          <img class="theater-slide-img" data-mhero-img src="${hostSpec.img()}" alt="${hostSpec.alt}" />
        </div>
        <div class="ts-hero-meta">
          <span class="ts-hero-badge" data-mhero-badge>${hostSpec.badge}</span>
          <h2 class="ts-title">${titleHtml}</h2>
        </div>
      </div>
      ${lesson.isWelcomeTour ? `<div class="ts-landscape-tip" id="ts-landscape-tip" aria-label="Sideways widescreen tip"><span class="ts-rotate-ico" aria-hidden="true">📱</span><span><strong>Tip:</strong> Flip sideways anytime for <strong>Widescreen Pub View</strong> (bigger 3D board + side keypad).</span></div>` : ''}
      <div class="ts-quote" data-mhero-quote>${quoteHtml}</div>
      ${purposeHtml ? `<div class="ts-purpose"><strong>Goal:</strong> ${purposeHtml}</div>` : ''}
    </section>
  `);

  // Slides 1..N: 1 crisp readable Rule Card per swipe (zero internal scrolling!)
  const cards = lesson.cards || [];
  cards.forEach((c, ci) => {
    slides.push(`
      <section class="theater-slide theater-slide-card">
        <div class="ts-card-kicker">KEY RULE ${ci + 1} OF ${cards.length}</div>
        <div class="ts-card-icon" aria-hidden="true">${c.icon || '🎯'}</div>
        <h3 class="ts-card-title">${formatRichPubText(adaptCopyForInput(c.title), { playChime: false })}</h3>
        <p class="ts-card-body">${formatRichPubText(adaptCopyForInput(c.body), { playChime: false })}</p>
      </section>
    `);
  });

  // Optional Banter Cameo Slide (so L4–L9 Bev/Kev banter NEVER clips at the fold!)
  if (lesson.banter) {
    const bSpec = FAMILY_CAST[lesson.banter.who] || FAMILY_CAST.kev;
    const hearLbl = lesson.banter.reply
      ? `🔊 Hear ${bSpec.id === 'bev' ? 'Bev & Kev' : 'Banter'}`
      : `🔊 Hear ${bSpec.id === 'kev' ? 'Kev' : bSpec.id === 'bev' ? 'Bev' : 'Trev'}`;
    slides.push(`
      <section class="theater-slide theater-slide-banter">
        <div class="ts-card-kicker">PUB BAR CHATTER</div>
        <div class="ts-banter-head">
          <img class="ts-banter-img" src="${bSpec.img()}" alt="${bSpec.alt}" />
          <span class="ts-banter-lbl">${lesson.banter.label || bSpec.name}</span>
        </div>
        <div class="ts-banter-quote">“${formatRichPubText(lesson.banter.text, { playChime: false })}”</div>
        <button class="ts-banter-btn" type="button" data-mbanter-play>${hearLbl}</button>
      </section>
    `);
  }

  elTheaterDeck.innerHTML = slides.join('');
  elTheaterDeck.scrollLeft = 0;
  state.theaterCtx.slideCount = slides.length;
  state.theaterCtx.slideIdx = 0;
  const mbBtn = elTheaterDeck.querySelector('[data-mbanter-play]');
  if (mbBtn) mbBtn.addEventListener('click', (e) => { e.stopPropagation(); playTheaterBanter(); });
  syncTheaterMobileDeckUI();
}

if (elTheaterDeck) {
  let _tDeckRaf = 0;
  elTheaterDeck.addEventListener('scroll', () => {
    if (_tDeckRaf) return;
    _tDeckRaf = requestAnimationFrame(() => {
      _tDeckRaf = 0;
      const ctx = state.theaterCtx;
      if (!state.theaterOpen || !ctx) return;
      const w = elTheaterDeck.clientWidth;
      if (!w) return;
      const nextIdx = Math.max(0, Math.min((ctx.slideCount || 1) - 1, Math.round(elTheaterDeck.scrollLeft / w)));
      if (nextIdx !== ctx.slideIdx) {
        ctx.slideIdx = nextIdx;
        syncTheaterMobileDeckUI();
      }
    });
  }, { passive: true });
}

/* ---------- Full-Screen Pub Family Chalk-Talk Theater (Trev, Kev & Bev!) ---------- */
function openTrevTheater(lessonId, { onGo = null, onSkip = null, isReview = false } = {}) {
  const lesson = TREV_THEATER_LESSONS[lessonId];
  if (!lesson || !elTheater) {
    if (typeof onGo === 'function') onGo();
    return false;
  }
  cancelAimGauge();
  dismissWelcome();
  trev.cancelExchange();
  state.theaterOpen = true;
  state.theaterClosing = false;
  state.theaterCtx = { lessonId, onGo, onSkip, isReview, lesson, slideIdx: 0, slideCount: 1 };

  // Progressive Family Cast Unlocks: Trev solo on L0–L2, Kev joins at L3+, Bev joins at L5+!
  if (['LEVEL_3', 'LEVEL_4', 'LEVEL_5', 'LEVEL_6', 'LEVEL_7', 'LEVEL_8', 'LEVEL_9'].includes(lessonId)) {
    trev.unlockCast('kev');
  }
  if (['LEVEL_5', 'LEVEL_6', 'LEVEL_7', 'LEVEL_8', 'LEVEL_9'].includes(lessonId)) {
    trev.unlockCast('bev');
  }

  const hostSpec = FAMILY_CAST[lesson.speaker] || FAMILY_CAST.trev;
  buildTheaterMobileDeck(lesson, hostSpec);
  const applyTheaterSpeaker = (spec, quoteTxt, customBadge = null) => {
    elTheater.classList.remove('char-trev', 'char-bev', 'char-kev');
    elTheater.classList.add(spec.cls);
    const badgeTxt = customBadge || spec.badge;
    const formattedQuote = `“${formatRichPubText(quoteTxt, { playChime: false })}”`;
    if (trev.elTheaterImg) {
      trev.elTheaterImg.src = spec.img();
      trev.elTheaterImg.alt = spec.alt;
    }
    if (elTheaterBadge) elTheaterBadge.textContent = badgeTxt;
    if (elTheaterQuote) elTheaterQuote.innerHTML = formattedQuote;
    if (elTheaterDeck) {
      const mImg = elTheaterDeck.querySelector('[data-mhero-img]');
      const mBadge = elTheaterDeck.querySelector('[data-mhero-badge]');
      const mQuote = elTheaterDeck.querySelector('[data-mhero-quote]');
      if (mImg) { mImg.src = spec.img(); mImg.alt = spec.alt; }
      if (mBadge) mBadge.textContent = badgeTxt;
      if (mQuote) mQuote.innerHTML = formattedQuote;
    }
  };
  applyTheaterSpeaker(hostSpec, lesson.quote);
  if (elTheaterTag)   elTheaterTag.textContent = lesson.tag;
  if (elTheaterTitle) elTheaterTitle.innerHTML = formatRichPubText(lesson.title, { playChime: false });
  if (elTheaterPurp)  elTheaterPurp.innerHTML = `<strong>Purpose:</strong> ${formatRichPubText(adaptCopyForInput(lesson.purpose), { playChime: false })}`;
  if (elTheaterCards) {
    elTheaterCards.innerHTML = (lesson.cards || []).map(c => `
      <div class="t-card">
        <div class="t-card-head"><span>${c.icon || '🎯'}</span><span>${formatRichPubText(adaptCopyForInput(c.title), { playChime: false })}</span></div>
        <div class="t-card-body">${formatRichPubText(adaptCopyForInput(c.body), { playChime: false })}</div>
      </div>
    `).join('');
  }
  if (elTheaterBanter) {
    if (lesson.banter) {
      const bSpec = FAMILY_CAST[lesson.banter.who] || FAMILY_CAST.kev;
      if (elTheaterBanterImg) { elTheaterBanterImg.src = bSpec.img(); elTheaterBanterImg.alt = bSpec.alt; }
      if (elTheaterBanterLbl) elTheaterBanterLbl.textContent = lesson.banter.label || bSpec.name;
      if (elTheaterBanterTxt) elTheaterBanterTxt.innerHTML = formatRichPubText(lesson.banter.text, { playChime: false });
      if (elTheaterBanterBtn) elTheaterBanterBtn.textContent = lesson.banter.reply
        ? `🔊 Hear ${bSpec.id === 'bev' ? 'Bev & Kev' : 'Banter'}`
        : `🔊 Hear ${bSpec.id === 'kev' ? 'Kev' : bSpec.id === 'bev' ? 'Bev' : 'Trev'}`;
      elTheaterBanter.classList.add('visible');
    } else {
      elTheaterBanter.classList.remove('visible');
    }
  }
  if (elTheaterGo)   elTheaterGo.textContent = isReview ? 'Back to the Board →' : (lesson.ctaLabel || 'Step Up to the Oche! →');
  if (elTheaterSkip) elTheaterSkip.textContent = isReview ? 'Close' : (lesson.skipLabel || 'Skip Lesson');
  if (elTheaterDemo) {
    if (lesson.isWelcomeTour) {
      elTheaterDemo.classList.add('visible');
      elTheaterDemo.textContent = '🎯 Take Trev\'s 60s Interactive Tutorial';
    } else {
      const hasDemo = Boolean(lesson.boardDemoId && KEV_BOARD_DEMOS[lesson.boardDemoId]);
      elTheaterDemo.classList.toggle('visible', hasDemo);
      elTheaterDemo.textContent = '🎬 Watch & Try With Kev';
    }
  }
  elTheater.classList.remove('leaving');
  elTheater.classList.add('open');

  // Speak lesson in host's authentic London voice — when Kev hosts (L3–L6), Proud Dad Trev introduces Kev FIRST ("taught 'im everything he knows!") then hands straight over to Kev!
  if (!audio.ctx) { try { audio.unlock(); syncSoundPillUI(); } catch (_) {} }
  const theaterSeq = ++state.theaterVoiceSeq;
  const speakMainHost = () => {
    if (!state.theaterOpen || state.theaterVoiceSeq !== theaterSeq) return;
    applyTheaterSpeaker(hostSpec, lesson.quote);
    if (GOLDEN_44_RE.test(lesson.title + ' ' + lesson.quote)) {
      GOLDEN_44_RE.lastIndex = 0;
      audio.playGolden44Chime();
    }
    trev.speakNow(lesson.quote, lesson.clipId);
  };
  if (lesson.introLead && !isReview) {
    state.introducedKevLive = true;
    const leadSpec = FAMILY_CAST[lesson.introLead.who] || FAMILY_CAST.trev;
    applyTheaterSpeaker(leadSpec, lesson.introLead.text, 'Coach Trev · Proud Dad Introducing Kev!');
    if (trev.voiceOn && audio.enabled && trev.voiceMode === 'cockney') {
      trev.speakNow(lesson.introLead.text, lesson.introLead.clipId, () => {
        setTimeout(speakMainHost, 280);
      });
    } else {
      setTimeout(speakMainHost, 2200);
    }
  } else {
    speakMainHost();
  }
  updateRelockPill();
  return true;
}

function closeTrevTheater(action = 'go') {
  if (!state.theaterOpen || state.theaterClosing || !elTheater) return;
  state.theaterClosing = true;
  state.theaterVoiceSeq++;
  const closeSeq = ++state.theaterCloseSeq;
  const ctx = state.theaterCtx;
  trevClips.cancelPending();
  kokoro.cancelPending();
  if ('speechSynthesis' in window) { try { window.speechSynthesis.cancel(); } catch (_) {} }
  trev._setTalking(false);
  elTheater.classList.add('leaving');
  setTimeout(() => {
    if (state.theaterCloseSeq !== closeSeq) return;
    elTheater.classList.remove('open', 'leaving');
    state.theaterOpen = false;
    state.theaterClosing = false;
    state.theaterCtx = null;
    state.lastPlayerInputAt = performance.now();
    updateRelockPill();
    if (ctx) {
      if (action === 'demo' && ctx.lesson && ctx.lesson.isWelcomeTour) {
        mastery.data.seenMenuTour = true;
        mastery.data.welcomed = true;
        mastery.save();
        startTrevTutorial(0);
        return;
      }
      if (action === 'demo' && ctx.lesson && ctx.lesson.boardDemoId && KEV_BOARD_DEMOS[ctx.lesson.boardDemoId]) {
        const demoId = (ctx.lesson.id === 'LEVEL_5')
          ? getKevDemoForContext(null, 'LEVEL_5', state.favDouble)
          : ctx.lesson.boardDemoId;
        if (typeof ctx.onGo === 'function') ctx.onGo();
        startKevBoardDemo(demoId);
        return;
      }
      if (action === 'skip' && typeof ctx.onSkip === 'function') ctx.onSkip();
      else if (action === 'go' && typeof ctx.onGo === 'function') ctx.onGo();
    }
    if (!state.theaterOpen && !state.tutorialActive && mastery.data.seenMenuTour && !mastery.data.seenLandscapeTip) {
      setTimeout(() => showLandscapeTipOnce(), 650);
    }
  }, 320);
}

/* ---------- Kev's Live Synchronized 3D Dartboard Watch → Try It! Engine ---------- */
function syncKevDemoNavButtons() {
  const kd = state.kevDemo;
  if (!state.kevDemoActive || !kd || !kd.demo) return;
  const beats = kd.demo.beats || [];
  const hasPractice = Boolean(kd.demo.practice);
  if (elKevDemoTry) {
    elKevDemoTry.style.display = (hasPractice && !kd.inPractice) ? '' : 'none';
    elKevDemoTry.classList.toggle('pulse', hasPractice && !kd.inPractice && Boolean(kd.finishedAt));
  }
  if (elKevDemoPrev) {
    elKevDemoPrev.disabled = kd.inPractice ? false : (kd.lastBeatIdx <= 0);
  }
  if (elKevDemoNext) {
    elKevDemoNext.disabled = kd.inPractice ? true : (!hasPractice && kd.lastBeatIdx >= beats.length - 1);
  }
}

function renderKevDemoControls(demoId, activeIdx = 0) {
  const demo = KEV_BOARD_DEMOS[demoId];
  if (!demo) return;
  if (elKevDemoDots) {
    elKevDemoDots.innerHTML = demo.beats.map((b, i) => `
      <button class="kev-demo-dot ${i < activeIdx ? 'done' : i === activeIdx ? 'active' : ''}" data-kdb="${i}" type="button" title="${b.stepLabel || ('Step ' + (i + 1))}"></button>
    `).join('');
    elKevDemoDots.querySelectorAll('.kev-demo-dot').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        jumpKevDemoBeat(Number(btn.dataset.kdb), { manual: true });
      });
    });
  }
  if (elKevDemoPills) {
    let grp = KEV_DEMO_GROUPS[state.stage] || [];
    if (!grp.some(item => item.id === demoId)) {
      const found = Object.values(KEV_DEMO_GROUPS).find(g => g.some(item => item.id === demoId));
      if (found) grp = found;
    }
    const showPills = grp.length > 1;
    elKevDemoPills.classList.toggle('visible', showPills);
    if (showPills) {
      elKevDemoPills.innerHTML = grp.map(item => `
        <button class="kev-demo-pill ${item.id === demoId ? 'active' : ''}" data-kdp="${item.id}" type="button">${item.label}</button>
      `).join('');
      elKevDemoPills.querySelectorAll('.kev-demo-pill').forEach(btn => {
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          startKevBoardDemo(btn.dataset.kdp, { onDone: state.kevDemo ? state.kevDemo.onDone : null });
        });
      });
    } else {
      elKevDemoPills.innerHTML = '';
    }
  }
  syncKevDemoNavButtons();
}

function applyKevDemoBeat(demo, idx) {
  if (!demo || !demo.beats || !demo.beats[idx]) return;
  const beat = demo.beats[idx];
  if (beat.clear) {
    clearDarts();
    clearGroup(overlayGroup);
  }
  if (beat.overlays) {
    showBoardOverlays(beat.overlays);
  }
  if (Array.isArray(beat.darts)) {
    beat.darts.forEach((d, di) => {
      const pt = bedToXY(d.bed);
      const px = pt.x + (d.offsetX || 0);
      const py = pt.y + (d.offsetY || 0);
      const parsed = parseBedCode(d.bed);
      const kind = parsed ? parsed.ring : 'S';
      throwDartTo(px, py, {
        kind,
        delay: d.delay || (di * 0.14),
        ringHex: d.ringHex ?? 0xffd76a,
        accent: di === 1 ? 0x2b6b45 : 0x8f231e,
      });
    });
  }
  if (beat.callout && beat.callout.text) {
    const cp = beat.callout.bed ? bedToXY(beat.callout.bed) : { x: 0, y: 0.35 };
    spawnCallout(beat.callout.text, { x: cp.x, y: cp.y + 0.20, style: beat.callout.style || 'gold' });
  }
  if (beat.slate) {
    if (beat.playChalk) audio.playChalk();
    renderChalkboard(beat.slate);
  }
  if (elKevDemoStep) elKevDemoStep.textContent = beat.stepLabel || `STEP ${idx + 1}/${demo.beats.length}`;
  if (elKevDemoHeadline) elKevDemoHeadline.innerHTML = formatRichPubText(adaptCopyForInput(beat.headline || demo.title), { playChime: false });
  if (elKevDemoDots) {
    elKevDemoDots.querySelectorAll('.kev-demo-dot').forEach((dot, i) => {
      dot.classList.toggle('done', i < idx);
      dot.classList.toggle('active', i === idx);
    });
  }
  syncKevDemoNavButtons();
}

function playKevDemoBeatAudio(kd, idx, { autoAdvance = true } = {}) {
  if (!state.kevDemoActive || !kd || !kd.demo || kd.inPractice) return;
  const beats = kd.demo.beats || [];
  const beat = beats[idx];
  if (!beat || !beat.clipId) return;
  if (kd.beatTimer) { clearTimeout(kd.beatTimer); kd.beatTimer = null; }
  const seq = kd.seq;
  const beatDur = beat.durSec || 4.8;
  const willSpeak = Boolean(trev.voiceOn && audio.enabled && trev.voiceMode === 'cockney');
  kd.beatStartedAt = performance.now();
  kd.beatDurMs = beatDur * 1000;
  kd.audioPlaying = willSpeak;
  kd.audioEnded = !willSpeak;

  const advanceNext = () => {
    if (!state.kevDemoActive || !state.kevDemo || state.kevDemo.seq !== seq || state.kevDemo.inPractice) return;
    if (state.kevDemo.manualPaused || !autoAdvance) return;
    const nextIdx = idx + 1;
    if (nextIdx < beats.length) {
      state.kevDemo.beatTimer = setTimeout(() => {
        if (!state.kevDemoActive || !state.kevDemo || state.kevDemo.seq !== seq || state.kevDemo.inPractice || state.kevDemo.manualPaused) return;
        state.kevDemo.beatTimer = null;
        state.kevDemo.lastBeatIdx = nextIdx;
        applyKevDemoBeat(state.kevDemo.demo, nextIdx);
        playKevDemoBeatAudio(state.kevDemo, nextIdx, { autoAdvance: true });
      }, 360);
    } else {
      state.kevDemo.audioEnded = true;
      state.kevDemo.finishedAt = performance.now();
      if (elKevDemoFill) elKevDemoFill.style.transform = 'scaleX(1)';
      syncKevDemoNavButtons();
      if (state.kevDemo.demo.practice) {
        state.kevDemo.beatTimer = setTimeout(() => {
          if (state.kevDemoActive && state.kevDemo && state.kevDemo.seq === seq && !state.kevDemo.inPractice && !state.kevDemo.manualPaused) {
            enterKevDemoPractice();
          }
        }, 780);
      } else if (elKevDemoDone) {
        elKevDemoDone.classList.add('pulse');
      }
    }
  };

  trev.say(beat.sayText || beat.headline || kd.demo.title, {
    speaker: 'kev',
    mood: idx === beats.length - 1 ? 'proud' : 'cheer',
    holdMs: Math.ceil(beatDur * 1000) + 1800,
    forceOpen: true,
    speak: true,
    allowInGhost: true,
    clipId: beat.clipId,
    onAudioMeta: (durSec) => {
      if (!state.kevDemoActive || !state.kevDemo || state.kevDemo.seq !== seq) return;
      if (Number.isFinite(durSec) && durSec > 0.8) state.kevDemo.beatDurMs = durSec * 1000;
    },
    onClipEnded: willSpeak ? advanceNext : null,
  });

  if (!willSpeak && autoAdvance && !kd.manualPaused) {
    kd.beatTimer = setTimeout(advanceNext, Math.max(2600, Math.round(beatDur * 900)));
  }
}

function jumpKevDemoBeat(idx, { manual = true } = {}) {
  const kd = state.kevDemo;
  if (!state.kevDemoActive || !kd || !kd.demo) return;
  const beats = kd.demo.beats || [];
  if (kd.beatTimer) { clearTimeout(kd.beatTimer); kd.beatTimer = null; }
  if (kd.inPractice) {
    if (kd.practiceTimer) { clearTimeout(kd.practiceTimer); kd.practiceTimer = null; }
    kd.inPractice = false;
    kd.practiceDone = false;
    document.body.classList.remove('kev-demo-practice');
    if (elKevDemoBanner) elKevDemoBanner.classList.remove('in-practice');
    if (elKevDemoBadge) {
      elKevDemoBadge.textContent = '🎬 Kev Live Demo';
      elKevDemoBadge.classList.remove('practice');
    }
    if (elKevDemoDone) elKevDemoDone.classList.remove('pulse');
    showNumpad(false);
    trevClips.cancelPending();
    kokoro.cancelPending();
    audio.stopVoice();
  }
  if (manual) {
    kd.manualPaused = true;
    kd.finishedAt = 0;
  }
  const clamped = Math.max(0, Math.min(beats.length - 1, idx));
  kd.lastBeatIdx = clamped;
  const targetAt = beats[clamped].at || 0;
  kd.startedAt = performance.now() - targetAt * kd.durationSec * 1000;
  if (elKevDemoFill) {
    const frac = beats.length > 1 ? Math.max(targetAt, (clamped + 1) / beats.length) : 1;
    elKevDemoFill.style.transform = `scaleX(${Math.min(1, frac).toFixed(4)})`;
  }
  // Replay darts from the most recent `clear: true` beat up to `clamped` so out-of-order jumps show every cumulative dart!
  let startIdx = clamped;
  while (startIdx > 0 && !beats[startIdx].clear) startIdx--;
  clearDarts();
  clearGroup(overlayGroup);
  for (let i = startIdx; i < clamped; i++) {
    const prevDarts = beats[i].darts || [];
    prevDarts.forEach((d, di) => {
      const pt = bedToXY(d.bed);
      const parsed = parseBedCode(d.bed);
      throwDartTo(pt.x + (d.offsetX || 0), pt.y + (d.offsetY || 0), {
        kind: parsed ? parsed.ring : 'S',
        delay: 0,
        ringHex: d.ringHex ?? 0xffd76a,
        accent: di === 1 ? 0x2b6b45 : 0x8f231e,
      });
    });
  }
  applyKevDemoBeat(kd.demo, clamped);
  if (kd.demo.perBeatAudio && beats[clamped] && beats[clamped].clipId) {
    playKevDemoBeatAudio(kd, clamped, { autoAdvance: false });
  }
}

function getActiveKevNumStep(kd = state.kevDemo) {
  const p = kd && kd.demo && kd.demo.practice;
  if (!p || p.mode !== 'numpad') return null;
  if (Array.isArray(p.numSteps) && p.numSteps.length) {
    return p.numSteps[Math.min(kd.practiceStepIdx || 0, p.numSteps.length - 1)];
  }
  return p;
}

function applyKevNumPracticeStep(kd, step, { speakPrompt = true } = {}) {
  if (!kd || !step) return;
  const p = kd.demo && kd.demo.practice;
  const total = Array.isArray(p?.numSteps) ? p.numSteps.length : 1;
  const idx = kd.practiceStepIdx || 0;
  if (elKevDemoStep) {
    elKevDemoStep.textContent = step.stepBadge
      || (total > 1 ? `PART ${idx + 1}/${total} · HANDS-ON CHECK (UNTIMED)` : 'HANDS-ON CHECK (UNTIMED)');
  }
  if (elKevDemoHeadline) {
    elKevDemoHeadline.innerHTML = formatRichPubText(adaptCopyForInput(step.prompt || p.prompt || 'Give it a go!'), { playChime: false });
  }
  if (step.clear !== false) {
    clearDarts();
    clearGroup(overlayGroup);
  }
  if (Array.isArray(step.darts)) {
    step.darts.forEach((d, di) => {
      const pt = bedToXY(d.bed);
      const parsed = parseBedCode(d.bed);
      throwDartTo(pt.x + (d.offsetX || 0), pt.y + (d.offsetY || 0), {
        kind: parsed ? parsed.ring : 'S',
        delay: d.delay || (di * 0.10),
        ringHex: d.ringHex ?? 0xffd76a,
        accent: di === 1 ? 0x2b6b45 : 0x8f231e,
      });
    });
  }
  if (step.overlays) showBoardOverlays(step.overlays);
  if (step.slate) {
    audio.playChalk();
    renderChalkboard(step.slate);
  }
  state.dartsLeft = 0;
  if (typeof renderHandDarts === 'function') renderHandDarts();
  state.numInput = '';
  showNumpad(true);
  renderNumpadDisplay();
  updateHudStats();
  setFeedback(`Kev's Hands-On Check (untimed): ${step.prompt || p.prompt}`, 'cue');
  if (speakPrompt) {
    trev.say(step.prompt || p.prompt, {
      speaker: 'kev',
      mood: 'cheer',
      holdMs: 5200,
      forceOpen: true,
      speak: true,
      allowInGhost: true,
      clipId: idx === 0 ? 'kev_try_prompt_num' : null,
    });
  }
}

function enterKevDemoPractice() {
  const kd = state.kevDemo;
  if (!state.kevDemoActive || !kd || !kd.demo || !kd.demo.practice) return false;
  const p = kd.demo.practice;
  if (kd.practiceTimer) { clearTimeout(kd.practiceTimer); kd.practiceTimer = null; }
  if (kd.beatTimer) { clearTimeout(kd.beatTimer); kd.beatTimer = null; }
  trevClips.cancelPending();
  kokoro.cancelPending();
  if ('speechSynthesis' in window) { try { window.speechSynthesis.cancel(); } catch (_) {} }
  audio.stopVoice();

  kd.inPractice = true;
  kd.practiceStepIdx = 0;
  kd.practiceMisses = 0;
  kd.practiceDone = false;
  kd.manualPaused = true;

  document.body.classList.add('kev-demo-practice');
  if (elKevDemoBanner) elKevDemoBanner.classList.add('in-practice');
  if (elKevDemoBadge) {
    elKevDemoBadge.textContent = '🎯 YOUR TURN · TRY IT!';
    elKevDemoBadge.classList.add('practice');
  }
  if (elKevDemoFill) elKevDemoFill.style.transform = 'scaleX(1)';
  if (elKevDemoDone) elKevDemoDone.classList.remove('pulse');
  if (elKevDemoDots) {
    elKevDemoDots.querySelectorAll('.kev-demo-dot').forEach(dot => {
      dot.classList.add('done');
      dot.classList.remove('active');
    });
  }
  syncKevDemoNavButtons();

  if (p.mode === 'numpad') {
    const firstStep = getActiveKevNumStep(kd);
    applyKevNumPracticeStep(kd, firstStep, { speakPrompt: true });
    return true;
  }

  if (elKevDemoStep) {
    elKevDemoStep.textContent = (p.mode === 'click_beds' && p.steps && p.steps.length > 1)
      ? `DART 1/${p.steps.length} · HANDS-ON CHECK (UNTIMED)`
      : 'HANDS-ON CHECK (UNTIMED)';
  }
  if (elKevDemoHeadline) elKevDemoHeadline.innerHTML = formatRichPubText(adaptCopyForInput(p.prompt || 'Give it a go right on the board!'), { playChime: false });

  clearDarts();
  clearGroup(overlayGroup);
  if (Array.isArray(p.darts)) {
    p.darts.forEach((d, di) => {
      const pt = bedToXY(d.bed);
      const parsed = parseBedCode(d.bed);
      throwDartTo(pt.x + (d.offsetX || 0), pt.y + (d.offsetY || 0), {
        kind: parsed ? parsed.ring : 'S',
        delay: d.delay || (di * 0.10),
        ringHex: d.ringHex ?? 0xffd76a,
        accent: di === 1 ? 0x2b6b45 : 0x8f231e,
      });
    });
  }
  if (p.overlays) showBoardOverlays(p.overlays);
  if (p.slate) renderChalkboard(p.slate);

  state.dartsLeft = (p.mode === 'click_beds') ? ((p.steps && p.steps.length) || 1) : 0;
  if (typeof renderHandDarts === 'function') renderHandDarts();
  updateHudStats();
  setFeedback(`Kev's Hands-On Check (untimed): ${p.prompt}`, 'cue');
  showNumpad(false);
  trev.say(p.prompt, {
    speaker: 'kev',
    mood: 'cheer',
    holdMs: 5200,
    forceOpen: true,
    speak: true,
    allowInGhost: true,
    clipId: 'kev_try_prompt_bed',
  });
  return true;
}

function completeKevDemoPractice() {
  const kd = state.kevDemo;
  if (!state.kevDemoActive || !kd || !kd.demo || !kd.demo.practice || kd.practiceDone) return;
  const p = kd.demo.practice;
  kd.practiceDone = true;
  audio.playCrowdRoar(0.85);
  triggerHaptic([20, 40, 35]);
  spawnBurst(0, 0.25, 'gold');
  spawnCallout(p.successCallout || 'NAILED IT ✓', { center: true, style: 'gold' });
  if (elKevDemoBadge) elKevDemoBadge.textContent = '✓ NAILED IT!';
  if (elKevDemoStep) elKevDemoStep.textContent = 'READY FOR THE OCHE!';
  if (elKevDemoHeadline) elKevDemoHeadline.innerHTML = formatRichPubText(p.successText || 'Spot-on! You nailed it!', { playChime: false });
  if (elKevDemoDone) elKevDemoDone.classList.add('pulse');
  setFeedback(p.successText || 'Spot-on! Returning to the board…', 'ok');
  trev.say(p.successText || 'Bang on! You nailed it — back to the oche!', {
    speaker: 'kev',
    mood: 'cheer',
    holdMs: 4200,
    forceOpen: true,
    speak: true,
    allowInGhost: true,
    clipId: 'kev_try_ok',
  });
  const finishSeq = kd.seq;
  kd.practiceTimer = setTimeout(() => {
    if (state.kevDemoActive && state.kevDemo && state.kevDemo.seq === finishSeq && state.kevDemo.practiceDone) {
      stopKevBoardDemo({ restoreChallenge: true });
    }
  }, 4200);
}

function handleKevDemoBoardClick(bed, rawXY) {
  const kd = state.kevDemo;
  if (!state.kevDemoActive || !kd || !kd.inPractice || kd.practiceDone || !bed) return;
  const p = kd.demo && kd.demo.practice;
  if (!p || p.mode !== 'click_beds') return;
  const steps = p.steps || [];
  const step = steps[kd.practiceStepIdx];
  if (!step) return;

  const targetCodes = Array.isArray(step.anyOf) && step.anyOf.length ? step.anyOf : [step.bed];
  const matched = targetCodes.includes(bed.code);
  const pt = rawXY || bedToXY(bed.code);

  if (matched) {
    state.dartsLeft = Math.max(0, state.dartsLeft - 1);
    throwDartTo(pt.x, pt.y, {
      kind: bed.ring,
      ringHex: 0x7ae09f,
      ringScale: 3.3,
      accent: kd.practiceStepIdx === 1 ? 0x2b6b45 : 0x8f231e,
    });
    audio.playBell('ok');
    triggerHaptic(18);
    spawnBurst(pt.x, pt.y, 'gold');
    if (typeof renderHandDarts === 'function') renderHandDarts();
    updateHudStats();
    kd.practiceStepIdx++;
    kd.practiceMisses = 0;

    if (kd.practiceStepIdx < steps.length) {
      const nextStep = steps[kd.practiceStepIdx];
      const nextPrompt = step.nextPrompt || `Nice ${bed.code}! Now tap the next bed!`;
      spawnCallout(`${bed.code} ✓`, { x: pt.x, y: pt.y + 0.22, style: 'gold' });
      if (elKevDemoStep) elKevDemoStep.textContent = `DART ${kd.practiceStepIdx + 1}/${steps.length} · TAP NEXT BED`;
      if (elKevDemoHeadline) elKevDemoHeadline.innerHTML = formatRichPubText(nextPrompt, { playChime: false });
      setFeedback(nextPrompt, 'ok');
      const nextTargets = Array.isArray(nextStep.anyOf) && nextStep.anyOf.length ? nextStep.anyOf : [nextStep.bed];
      const nextRings = nextTargets.map(c => {
        const ps = parseBedCode(c);
        return ps && ps.sector ? { sector: ps.sector, color: 0xffd76a, opacity: 0.78, pulse: true } : null;
      }).filter(Boolean);
      showBoardOverlays(nextRings.length ? { numberRings: nextRings } : {});
    } else {
      completeKevDemoPractice();
    }
  } else {
    throwDartTo(pt.x, pt.y, { kind: bed.ring, wireTink: true, bounceOut: true });
    audio.playWireTink(true);
    triggerHaptic([18, 28, 12]);
    kd.practiceMisses = (kd.practiceMisses || 0) + 1;
    const label = targetCodes.join(' or ');
    spawnCallout(`TRY ${label}`, { x: pt.x, y: pt.y + 0.22, style: 'warn' });
    // Gently highlight the target bed(s) on the 3D board so the player never gets stuck!
    const numRings = targetCodes.map(c => {
      const ps = parseBedCode(c);
      return ps && ps.sector ? { sector: ps.sector, color: 0xffd76a, opacity: 0.92, pulse: true } : null;
    }).filter(Boolean);
    showBoardOverlays({
      highlights: targetCodes.map(c => ({ code: c, color: 0x7ae09f, opacity: 0.62, pulse: true })),
      numberRings: numRings,
    });
    const hintText = step.hint || `Have another go — tap ${label} glowing on the board!`;
    if (elKevDemoHeadline) elKevDemoHeadline.innerHTML = formatRichPubText(hintText, { playChime: false });
    setFeedback(`That was ${bed.code} — ${hintText}`, 'warn');
    if (kd.practiceMisses === 1 || kd.practiceMisses % 2 === 1) {
      trev.say(hintText, {
        speaker: 'kev',
        mood: 'cheer',
        holdMs: 3800,
        forceOpen: true,
        speak: true,
        allowInGhost: true,
        clipId: 'kev_try_nudge',
      });
    }
  }
}

function handleKevDemoNumSubmit(rawStr) {
  const kd = state.kevDemo;
  if (!state.kevDemoActive || !kd || !kd.inPractice || kd.practiceDone) return false;
  const p = kd.demo && kd.demo.practice;
  if (!p || p.mode !== 'numpad') return false;
  const step = getActiveKevNumStep(kd);
  if (!step) return false;
  const val = parseInt(rawStr, 10);
  if (Number.isNaN(val)) return true;
  if (val === step.expected) {
    audio.playBell('ok');
    triggerHaptic(18);
    if (Array.isArray(p.numSteps) && (kd.practiceStepIdx || 0) + 1 < p.numSteps.length) {
      spawnCallout(step.okCallout || `${val} ✓`, { center: true, style: 'gold' });
      kd.practiceStepIdx = (kd.practiceStepIdx || 0) + 1;
      kd.practiceMisses = 0;
      const nextStep = p.numSteps[kd.practiceStepIdx];
      applyKevNumPracticeStep(kd, nextStep, { speakPrompt: true });
      if (step.okFeedback) setFeedback(step.okFeedback, 'ok');
      return true;
    }
    showNumpad(false);
    completeKevDemoPractice();
    return true;
  }
  kd.practiceMisses = (kd.practiceMisses || 0) + 1;
  audio.playWireTink(false);
  triggerHaptic([18, 28, 12]);
  flashNumpadDelta(val, step.expected);
  const hintText = step.hint || p.hint || `Close! Give it another go on the Pub Till!`;
  if (elKevDemoHeadline) elKevDemoHeadline.innerHTML = formatRichPubText(hintText, { playChime: false });
  setFeedback(`${val} isn't quite right — ${hintText}`, 'warn');
  if (kd.practiceMisses === 1 || kd.practiceMisses % 2 === 1) {
    trev.say(hintText, {
      speaker: 'kev',
      mood: 'cheer',
      holdMs: 3800,
      forceOpen: true,
      speak: true,
      allowInGhost: true,
      clipId: 'kev_try_nudge',
    });
  }
  return true;
}

function startKevBoardDemo(demoId, { onDone = null, startInPractice = false } = {}) {
  const demo = KEV_BOARD_DEMOS[demoId];
  if (!demo) return false;
  if (state.advanceTimerId) { clearTimeout(state.advanceTimerId); state.advanceTimerId = null; }
  state.busy = false;
  if (state.kevDemo && state.kevDemo.practiceTimer) {
    clearTimeout(state.kevDemo.practiceTimer);
    state.kevDemo.practiceTimer = null;
  }
  if (state.kevDemo && state.kevDemo.beatTimer) {
    clearTimeout(state.kevDemo.beatTimer);
    state.kevDemo.beatTimer = null;
  }
  cancelAimGauge();
  clearVisitDartReadout();
  dismissWelcome();
  trev.cancelExchange();
  trevClips.cancelPending();
  kokoro.cancelPending();
  if ('speechSynthesis' in window) { try { window.speechSynthesis.cancel(); } catch (_) {} }
  showNumpad(false);
  if (elRelockPill) elRelockPill.classList.remove('visible');
  if (elIntroSkipBtn) elIntroSkipBtn.classList.remove('visible');

  state.kevDemoActive = true;
  const seq = ((state.kevDemo && state.kevDemo.seq) || 0) + 1;
  state.kevDemo = {
    seq,
    id: demoId,
    demo,
    startedAt: performance.now(),
    durationSec: demo.defaultDurSec || 18.0,
    lastBeatIdx: -1,
    audioPlaying: false,
    audioEnded: false,
    finishedAt: 0,
    manualPaused: false,
    inPractice: false,
    practiceStepIdx: 0,
    practiceMisses: 0,
    practiceDone: false,
    practiceTimer: null,
    onDone,
  };
  document.body.classList.add('kev-demo-active');
  document.body.classList.remove('kev-demo-practice');
  if (elKevDemoBanner) elKevDemoBanner.classList.remove('in-practice');
  if (elKevDemoBadge) {
    elKevDemoBadge.textContent = '🎬 Kev Live Demo';
    elKevDemoBadge.classList.remove('practice');
  }
  if (elKevDemoDone) elKevDemoDone.classList.remove('pulse');
  if (elKevDemoFill) elKevDemoFill.style.transform = 'scaleX(0)';
  trev.unlockCast('kev');
  renderKevDemoControls(demoId, 0);

  if (!audio.ctx) {
    try { audio.unlock(); syncSoundPillUI(); } catch (_) {}
  }

  if (startInPractice && demo.practice) {
    state.kevDemo.lastBeatIdx = Math.max(0, (demo.beats ? demo.beats.length : 1) - 1);
    enterKevDemoPractice();
    updateRelockPill();
    return true;
  }

  // Immediately fire Beat 0 so the 3D board lights up on frame 1!
  state.kevDemo.lastBeatIdx = 0;
  applyKevDemoBeat(demo, 0);
  setFeedback(`Kev is showing ${demo.title} live — tap ◀/▶ to step, 🎯 Try It anytime, or Play [Esc]!`, 'cue');

  if (demo.perBeatAudio && demo.beats && demo.beats[0] && demo.beats[0].clipId) {
    playKevDemoBeatAudio(state.kevDemo, 0, { autoAdvance: true });
    updateRelockPill();
    return true;
  }

  const willUseClip = Boolean(trev.voiceOn && audio.enabled && trev.voiceMode === 'cockney' && demo.clipId);
  state.kevDemo.audioPlaying = willUseClip;
  trev.say(demo.captionText || demo.title, {
    speaker: 'kev',
    mood: 'cheer',
    holdMs: Math.ceil((demo.defaultDurSec || 18) * 1000) + 1800,
    forceOpen: true,
    speak: true,
    allowInGhost: true,
    clipId: demo.clipId,
    onAudioMeta: (durSec) => {
      if (!state.kevDemoActive || !state.kevDemo || state.kevDemo.seq !== seq || state.kevDemo.inPractice) return;
      if (Number.isFinite(durSec) && durSec > 1.5) {
        state.kevDemo.durationSec = durSec;
        if (!state.kevDemo.manualPaused) state.kevDemo.startedAt = performance.now();
      }
    },
    onClipEnded: () => {
      if (!state.kevDemoActive || !state.kevDemo || state.kevDemo.seq !== seq || state.kevDemo.inPractice) return;
      state.kevDemo.audioEnded = true;
      if (state.kevDemo.manualPaused) return;
      // Ensure every remaining beat has fired even if audio ended slightly early
      const beats = demo.beats || [];
      while (state.kevDemo.lastBeatIdx + 1 < beats.length) {
        state.kevDemo.lastBeatIdx++;
        applyKevDemoBeat(demo, state.kevDemo.lastBeatIdx);
      }
      state.kevDemo.finishedAt = performance.now();
      syncKevDemoNavButtons();
      if (!demo.practice && elKevDemoDone) elKevDemoDone.classList.add('pulse');
    },
  });
  updateRelockPill();
  return true;
}

function tickKevBoardDemo(now) {
  const kd = state.kevDemo;
  if (!state.kevDemoActive || !kd || !kd.demo) return;
  if (kd.inPractice || kd.manualPaused) return;
  const beats = kd.demo.beats || [];
  if (kd.demo.perBeatAudio) {
    const total = Math.max(1, beats.length);
    const beatElapsed = Math.max(0, now - (kd.beatStartedAt || kd.startedAt));
    const beatFrac = Math.min(1, beatElapsed / Math.max(1500, kd.beatDurMs || 4500));
    const overall = kd.finishedAt ? 1 : Math.min(1, ((kd.lastBeatIdx || 0) + beatFrac) / total);
    if (elKevDemoFill) elKevDemoFill.style.transform = `scaleX(${overall.toFixed(4)})`;
    return;
  }
  const durMs = Math.max(3000, (kd.durationSec || 16) * 1000);
  const elapsed = Math.max(0, now - kd.startedAt);
  const progress = Math.min(1, elapsed / durMs);
  if (elKevDemoFill) elKevDemoFill.style.transform = `scaleX(${progress.toFixed(4)})`;

  while (kd.lastBeatIdx + 1 < beats.length && progress >= (beats[kd.lastBeatIdx + 1].at ?? 1)) {
    kd.lastBeatIdx++;
    applyKevDemoBeat(kd.demo, kd.lastBeatIdx);
  }
  const doneSpeaking = kd.audioEnded || !kd.audioPlaying || !trev.voiceOn || !audio.enabled;
  if (progress >= 1 && doneSpeaking) {
    if (!kd.finishedAt) {
      kd.finishedAt = now;
      syncKevDemoNavButtons();
      if (!kd.demo.practice && elKevDemoDone) elKevDemoDone.classList.add('pulse');
    } else if (kd.demo.practice && now - kd.finishedAt >= 850) {
      enterKevDemoPractice();
    }
  }
}

function stopKevBoardDemo({ restoreChallenge = true } = {}) {
  if (!state.kevDemoActive) return;
  const kd = state.kevDemo;
  if (kd && kd.practiceTimer) { clearTimeout(kd.practiceTimer); kd.practiceTimer = null; }
  if (kd && kd.beatTimer) { clearTimeout(kd.beatTimer); kd.beatTimer = null; }
  state.kevDemoActive = false;
  state.kevDemo = null;
  document.body.classList.remove('kev-demo-active', 'kev-demo-practice');
  if (elKevDemoBanner) elKevDemoBanner.classList.remove('in-practice');
  if (elKevDemoBadge) {
    elKevDemoBadge.textContent = '🎬 Kev Live Demo';
    elKevDemoBadge.classList.remove('practice');
  }
  if (elKevDemoDone) elKevDemoDone.classList.remove('pulse');
  showNumpad(false);
  trevClips.cancelPending();
  kokoro.cancelPending();
  if ('speechSynthesis' in window) { try { window.speechSynthesis.cancel(); } catch (_) {} }
  audio.stopVoice();
  trev._setTalking(false);
  clearDarts();
  clearGroup(overlayGroup);
  state.lastPlayerInputAt = performance.now();
  state.challengeStartMs = performance.now();
  if (kd && typeof kd.onDone === 'function') {
    kd.onDone();
    return;
  }
  if (restoreChallenge && state.challenge) {
    loadChallenge(state.challenge);
  } else {
    updateRelockPill();
  }
}

/* ---------- Coach Trev's Optional 6-Step Interactive Guided Tutorial ---------- */
const TUT_SPOTLIGHT_IDS = ['trev-dock', 'hand-darts', 'brand-plate', 'controls-row', 'numpad-panel'];
const TUT_PIN_KEYS = ['left-slate', 'right-slate', 'trev', 'hand', 'levels', 'tools'];

function clearTutorialSpotlights() {
  for (const id of TUT_SPOTLIGHT_IDS) {
    const el = document.getElementById(id);
    if (el) el.classList.remove('tut-spotlight');
  }
  for (const key of TUT_PIN_KEYS) {
    const pin = document.getElementById(`tut-pin-${key}`);
    if (pin) pin.classList.remove('visible');
  }
}

function positionTrevTutorialPin() {
  const trevPin = document.getElementById('tut-pin-trev');
  const trevDockEl = document.getElementById('trev-dock');
  if (!trevPin || !trevDockEl || !trevPin.classList.contains('visible')) return;
  const r = trevDockEl.getBoundingClientRect();
  if (r.top > 84) {
    trevPin.style.bottom = `${Math.round(window.innerHeight - r.top + 14)}px`;
  }
}

function applyTutorialSpotlights(step) {
  clearTutorialSpotlights();
  if (!step) return;
  for (const id of (step.spotlights || [])) {
    const el = document.getElementById(id);
    if (el) el.classList.add('tut-spotlight');
  }
  for (const key of (step.pins || [])) {
    const pin = document.getElementById(`tut-pin-${key}`);
    if (pin) pin.classList.add('visible');
  }
  requestAnimationFrame(positionTrevTutorialPin);
}

function startTrevTutorial(startIdx = 0) {
  state.theaterCloseSeq++;
  if (state.clinicActive) stop3BeatClinic({ markSeen: false, restore: false });
  if (state.kevDemoActive) stopKevBoardDemo({ restoreChallenge: false });
  stopSpectatorMode();
  cancelAimGauge();
  clearVisitDartReadout();
  dismissWelcome();
  elLevelUp.classList.remove('show');
  trev.cancelExchange();
  trevClips.cancelPending();
  kokoro.cancelPending();
  if ('speechSynthesis' in window) { try { window.speechSynthesis.cancel(); } catch (_) {} }
  if (state.tutorialTimer) { clearTimeout(state.tutorialTimer); state.tutorialTimer = null; }

  state.tutorialReturnStage = (state.challenge && state.stage && state.stage !== 'CALIBRATION') ? state.stage : 'LEVEL_0';
  state.ghostMode = false;
  state.inTrial = false;
  state.inIntroDemo = false;
  state.tutorialActive = true;
  closeDrawer(true);
  state.tutorialIdx = Math.max(0, Math.min(TREV_TUTORIAL_STEPS.length - 1, startIdx));
  state.dartsLeft = 3;
  clearDarts();
  clearGroup(overlayGroup);
  document.body.classList.add('tut-active');
  if (elRelockPill) elRelockPill.classList.remove('visible');
  if (elIntroSkipBtn) elIntroSkipBtn.classList.remove('visible');
  if (elGhostPill) {
    elGhostPill.textContent = 'Tutorial';
    elGhostPill.classList.add('active-player');
  }
  if (!audio.ctx) {
    try { audio.unlock(); syncSoundPillUI(); } catch (_) {}
  }
  renderTutorialStep(state.tutorialIdx);
}

function renderTutorialStep(idx) {
  const step = TREV_TUTORIAL_STEPS[idx];
  if (!step) { stopTrevTutorial('LEVEL_0'); return; }
  if (state.tutorialTimer) { clearTimeout(state.tutorialTimer); state.tutorialTimer = null; }
  state.tutorialIdx = idx;
  state.tutorialStep = step;
  document.body.classList.toggle('tut-step-controls', step.id === 'controls');
  document.body.classList.toggle('tut-step-board', step.mode === 'click_bed' || step.mode === 'numpad' || step.mode === 'aim_throw');
  cancelAimGauge();
  showNumpad(false);
  applyTutorialSpotlights(step);

  const isMobilePortrait = window.innerWidth <= 780 && !document.body.classList.contains('phone-landscape');
  const mobileStepCopy = isMobilePortrait ? ({
    cabinet: {
      tag: 'STEP 1/6 · AROUND THE OCHE',
      headline: 'Targets & dart hits sit up top · 3D board in middle · Coach Trev below!',
      trevText: "Get your bearings, mate! Your target and landed darts show right up top, the 3D board fills the middle, and I'm down here whenever you want a tip!",
    },
    controls: {
      tag: 'STEP 2/6 · LEVELS & PUB TOOLS',
      headline: 'Top-Left = Levels & 8 Brass Pips · Top-Right = 💡 Cue & ☰ Menu!',
      trevText: "Check up top! Left switches levels and tracks your 8 brass pips. Right has Cue for a live board hint, Menu for Challenges & Settings, plus your Flow bar!",
    },
  })[step.id] : null;
  const isOcheStep5 = step.id === 'aim_meter' && state.aimMode === 'oche';
  const ocheStep5Copy = isOcheStep5 ? {
    tag: 'STEP 5/6 · OCHE PULLBACK & RELEASE',
    headline: 'Tap T20, pull down past PAUSE LINE on 20, then lift on GREEN!',
    trevText: "Bang on! Now try a real live Oche Throw! Tap T20, watch the line glide across 20, pull straight down past the PAUSE LINE to lock your aim, then lift inside the GREEN window!",
    leftSlate: {
      header: 'HANDS-ON · OCHE THROW',
      big: 'THROW T20',
      sub: '1. Align Plane · 2. Pause Lock · 3. Lift GREEN',
      lines: [
        '• Tap T20 on the board to open the Oche Grip Pad',
        '• Pull down past PAUSE LINE as the line crosses 20',
        '• Lift in GREEN (early floats high, late drops low!)',
      ],
      footer: 'Tap T20 and pull back to throw!',
    },
  } : null;
  const effTag = (ocheStep5Copy && ocheStep5Copy.tag) || (mobileStepCopy && mobileStepCopy.tag) || step.tag;
  const effHeadline = (ocheStep5Copy && ocheStep5Copy.headline) || (mobileStepCopy && mobileStepCopy.headline) || step.headline;
  const effTrevText = (ocheStep5Copy && ocheStep5Copy.trevText) || (mobileStepCopy && mobileStepCopy.trevText) || step.trevText;
  const effLeftSlate = (ocheStep5Copy && ocheStep5Copy.leftSlate) || step.leftSlate;

  if (elTutTag) elTutTag.textContent = effTag;
  if (elTutHeadline) elTutHeadline.innerHTML = formatRichPubText(adaptCopyForInput(effHeadline), { playChime: false });

  // Build bottom progress dots + step action buttons
  if (elTutFoot) {
    const dotsHtml = `<span class="tut-dots">${TREV_TUTORIAL_STEPS.map((_, i) =>
      `<span class="tut-dot ${i < idx ? 'done' : i === idx ? 'active' : ''}"></span>`
    ).join('')}</span>`;
    let btnsHtml = '';
    if (step.mode === 'next') {
      if (idx > 0) btnsHtml += `<button class="tut-btn ghost" data-tact="prev" type="button">← Back</button>`;
      btnsHtml += `<button class="tut-btn" data-tact="next" type="button">${step.nextLabel || 'Next →'}</button>`;
    } else if (step.mode === 'click_bed' || step.mode === 'numpad' || step.mode === 'aim_throw') {
      btnsHtml += `<button class="tut-btn ghost" data-tact="prev" type="button">← Back</button>`;
      btnsHtml += `<button class="tut-btn ghost" data-tact="next" type="button">Skip Step →</button>`;
    } else if (step.mode === 'choose_start') {
      btnsHtml += `<button class="tut-btn emerald" data-tact="start_l0" type="button">Level 0 · Meet the Board</button>`;
      btnsHtml += `<button class="tut-btn" data-tact="start_l1" type="button">Level 1 · Doubles by Heart</button>`;
      btnsHtml += `<button class="tut-btn ghost" data-tact="start_cal" type="button">⚡ 60s Placement Check</button>`;
    }
    elTutFoot.innerHTML = dotsHtml + btnsHtml;
    elTutFoot.querySelectorAll('[data-tact]').forEach(b => {
      b.addEventListener('click', (e) => {
        e.stopPropagation();
        const act = b.dataset.tact;
        if (act === 'next') renderTutorialStep(idx + 1);
        else if (act === 'prev') renderTutorialStep(Math.max(0, idx - 1));
        else if (act === 'start_l0') stopTrevTutorial('LEVEL_0');
        else if (act === 'start_l1') stopTrevTutorial('LEVEL_1');
        else if (act === 'start_cal') stopTrevTutorial('CALIBRATION');
      });
    });
  }

  if (effLeftSlate) renderChalkboard(effLeftSlate);
  if (step.rightSlate) renderRightTutorialSlate(step.rightSlate);
  else renderProgressSlate();

  clearGroup(overlayGroup);
  if (step.mode === 'cabinet' || step.id === 'cabinet') {
    state.dartsLeft = 3;
    clearDarts();
  } else if (step.mode === 'click_bed') {
    state.dartsLeft = 3;
    clearDarts();
    showBoardOverlays({
      highlights: [{ code: 'D20', color: 0x7ae09f, opacity: 0.68, pulse: true }],
      numberRings: [{ sector: 20, color: 0xffd76a, opacity: 0.96, pulse: true }],
    });
  } else if (step.mode === 'numpad') {
    showBoardOverlays({
      highlights: [{ code: 'T20', color: 0xffd76a, opacity: 0.68, pulse: true }],
      numberRings: [{ sector: 20, color: 0xffd76a, opacity: 0.96, pulse: true }],
    });
    showNumpad(true);
    applyTutorialSpotlights(step);
  } else if (step.mode === 'aim_throw') {
    showBoardOverlays({
      highlights: [{ code: 'T20', color: 0xffd76a, opacity: 0.68, pulse: true }],
      numberRings: [{ sector: 20, color: 0xffd76a, opacity: 0.96, pulse: true }],
    });
  } else if (step.mode === 'choose_start') {
    showBoardOverlays({});
  }

  updateHudStats();
  if (typeof renderHandDarts === 'function') renderHandDarts();
  setFeedback(`Trev's Guided Tutorial (${step.stepNum}/${step.totalSteps}): ${effHeadline}`, 'cue');

  trev.say(effTrevText, {
    speaker: 'trev',
    mood: step.mode === 'choose_start' ? 'toast' : 'cheer',
    holdMs: 4200,
    forceOpen: true,
    speak: true,
    allowInGhost: true,
    clipId: isOcheStep5 ? 'tut_step5_oche' : step.clipId,
  });
  // Reposition Trev's callout pin AFTER his updated quote text renders & expands the speech bubble!
  requestAnimationFrame(() => requestAnimationFrame(positionTrevTutorialPin));
  setTimeout(positionTrevTutorialPin, 90);
}

function handleTutorialBoardClick(bed, rawXY) {
  const step = state.tutorialStep;
  if (!state.tutorialActive || !step || !bed) return;
  if (step.mode === 'click_bed') {
    if (bed.code === step.targetBed) {
      const pt = rawXY || bedToXY(bed.code);
      state.dartsLeft = Math.max(0, state.dartsLeft - 1);
      throwDartTo(pt.x, pt.y, { kind: 'D', ringHex: 0x7ae09f, ringScale: 3.4 });
      audio.playBell('ok');
      spawnBurst(pt.x, pt.y, 'gold');
      spawnCallout('🎯 TOPS! (2 IN HAND)', { x: pt.x, y: pt.y + 0.24, style: 'gold' });
      if (typeof renderHandDarts === 'function') renderHandDarts();
      updateHudStats();
      setFeedback('Cracking arrow into D20! Look bottom-right — down from 3 to 2 darts in hand!', 'ok');
      state.tutorialTimer = setTimeout(() => renderTutorialStep(state.tutorialIdx + 1), 950);
    } else {
      const pt = rawXY || bedToXY(bed.code);
      throwDartTo(pt.x, pt.y, { kind: bed.ring, wireTink: true, bounceOut: true });
      audio.playWireTink(true);
      spawnCallout('PING! TRY D20 (12 O\'CLOCK)', { x: pt.x, y: pt.y + 0.22, style: 'warn' });
      setFeedback(`That was ${bed.code} — wrong beds bounce off the wire! Click the thin outer D20 ring right at 12 o'clock.`, 'warn');
      trev.say(step.bounceText || "Ping! Wrong beds bounce off the wire — click glowing Double 20 right at 12 o'clock!", {
        speaker: 'trev', mood: 'cheer', holdMs: 3200, forceOpen: true, speak: true, allowInGhost: true, clipId: step.bounceClipId || 'tut_bounce_nudge',
      });
    }
    return;
  }
  if (step.mode === 'aim_throw') {
    const t20Bed = { code: 'T20', ring: 'T', sector: 20, value: 60 };
    const t20XY = bedToXY('T20');
    startAimGauge('tutorial', t20Bed, t20XY, {
      onDone: (drop) => {
        audio.playCrowdRoar(0.85);
        spawnBurst(drop.x, drop.y, 'gold');
        spawnCallout(`🎯 THREW ${drop.bed ? drop.bed.code : 'DART'}!`, { x: drop.x, y: drop.y + 0.24, style: 'gold' });
        if (typeof renderHandDarts === 'function') renderHandDarts();
        setFeedback(`Nice live throw into ${drop.bed ? drop.bed.code : 'the board'}! You've mastered ${state.aimMode === 'oche' ? 'the Oche Pullback throw!' : 'the oche aim bars!'}`, 'ok');
        state.tutorialTimer = setTimeout(() => renderTutorialStep(state.tutorialIdx + 1), 1100);
      },
    });
  }
}

function handleTutorialNumSubmit(rawStr) {
  const step = state.tutorialStep;
  if (!state.tutorialActive || !step || step.mode !== 'numpad') return false;
  const val = parseInt(rawStr, 10);
  if (Number.isNaN(val)) return true;
  if (val === step.expected) {
    audio.playBell('ok');
    showNumpad(false);
    spawnCallout(`✓ ${step.expected} (T20)!`, { x: 0, y: 0.35, style: 'gold' });
    setFeedback(`Spot-on! T20 = ${step.expected} — Auto-Call snaps exact scores right in!`, 'ok');
    state.tutorialTimer = setTimeout(() => renderTutorialStep(state.tutorialIdx + 1), 850);
  } else {
    audio.playWireTink(false);
    flashNumpadDelta(val, step.expected);
    setFeedback(`Close! Treble 20 is 3 × 20 = ${step.expected} — type ${step.expected} on the Pub Till!`, 'warn');
  }
  return true;
}

function stopTrevTutorial(targetStage = null, { skipReload = false } = {}) {
  if (!state.tutorialActive) return;
  if (state.tutorialTimer) { clearTimeout(state.tutorialTimer); state.tutorialTimer = null; }
  state.tutorialActive = false;
  state.tutorialStep = null;
  document.body.classList.remove('tut-active', 'tut-step-controls', 'tut-step-board');
  clearTutorialSpotlights();
  cancelAimGauge();
  showNumpad(false);
  trevClips.cancelPending();
  kokoro.cancelPending();
  if ('speechSynthesis' in window) { try { window.speechSynthesis.cancel(); } catch (_) {} }
  audio.stopVoice();
  trev._setTalking(false);
  if (trev.elBubble) trev.elBubble.classList.add('hidden');
  clearDarts();
  clearGroup(overlayGroup);
  mastery.data.seenMenuTour = true;
  mastery.data.welcomed = true;
  mastery.save();
  state.ghostMode = false;
  state.dartsLeft = 3;
  if (typeof renderHandDarts === 'function') renderHandDarts();
  state.lastPlayerInputAt = performance.now();
  state.challengeStartMs = performance.now();
  if (skipReload) return;
  const destStage = targetStage || state.tutorialReturnStage || 'LEVEL_0';
  if (destStage && (!state.challenge || destStage !== state.stage || targetStage)) {
    selectStage(destStage, true, false);
  } else if (state.challenge) {
    loadChallenge(state.challenge);
  } else {
    selectStage('LEVEL_0', true, false);
  }
  if (!state.theaterOpen && !mastery.data.seenLandscapeTip) {
    setTimeout(() => showLandscapeTipOnce(), 650);
  }
}

/* ---------- Coach Trev's Interactive Aiming Clinic (adapts seamlessly to Oche Throw OR 3-Beat: 20 -> 19 -> 18 -> Bull!) ---------- */
function open3BeatIntroTheater(pendingThrow = null) {
  state.clinicPendingThrow = pendingThrow || null;
  const useOche = state.aimMode === 'oche';
  state.clinicUseOche = useOche;
  openTrevTheater(useOche ? 'AIM_OCHE_INTRO' : 'AIM_3BEAT_INTRO', {
    isReview: false,
    onGo: () => {
      start3BeatClinic({ pendingThrow, useOche });
    },
    onSkip: () => {
      mastery.data.seen3BeatClinic = true;
      if (useOche) mastery.data.seenOcheClinic = true;
      mastery.save();
      const pt = state.clinicPendingThrow;
      state.clinicPendingThrow = null;
      if (pt && pt.bed) {
        startAimGauge(pt.mode, pt.bed, pt.rawXY, pt.finishCtx);
      } else {
        setFeedback(`Skipped ${useOche ? 'Oche Throw' : '3-Beat'} Clinic — replay anytime in Menu → Challenges or Settings!`, 'cue');
      }
    },
  });
}

function render3BeatClinicRightSlate() {
  const results = state.clinicResults || [];
  const curIdx = state.clinicIdx || 0;
  const rows = TREV_3BEAT_CLINIC_STEPS.map((st, idx) => {
    const res = results[idx];
    if (res) {
      return `${res.grade === 'exact' ? '🎯' : '✓'} ${st.big.padEnd(4, ' ')} → ${res.landedCode}`;
    }
    if (idx === curIdx && state.clinicActive) {
      return `► ${st.big.padEnd(4, ' ')} · UP NEXT`;
    }
    return `• ${st.big.padEnd(4, ' ')} · Waiting`;
  });
  renderRightTutorialSlate({
    header: state.clinicUseOche ? 'OCHE CLINIC SCORECARD' : '3-BEAT CLINIC SCORECARD',
    big: `${Math.min(results.length, 4)} / 4`,
    sub: '20 · 19 · 18 · BULLSEYE',
    lines: rows,
  });
}

function renderClinicLeftSlate(step, beatIdx = 0) {
  if (!step) return;
  const V = actionVerb();
  const isOcheClinic = Boolean(state.clinicUseOche);
  const rawSteps = isOcheClinic
    ? [
        { badge: '①', text: `Watch line glide across ${step.big} (${step.neighbors})` },
        { badge: '②', text: 'Pull straight down past PAUSE LINE to lock plane' },
        { badge: '③', text: 'Lift inside GREEN window (Early=High, Late=Low)' },
      ]
    : (step.leftSteps || []);
  const chalkSteps = rawSteps.map((st, i) => ({
    ...st,
    state: i < beatIdx ? 'done' : i === beatIdx ? 'active' : 'next',
  }));
  const foot = isOcheClinic
    ? (beatIdx >= 3 ? 'Arrow stuck! Next target coming up...' : `Pull past PAUSE on ${step.big} → Lift on GREEN!`)
    : beatIdx === 0
      ? `${V} ${step.label} — lock Beat 1 Focus in GREEN!`
      : beatIdx === 1
        ? `Beat 2 Line: stop dead-centre (${step.neighbors})!`
        : beatIdx === 2
          ? `Beat 3 Height: release right into ${step.label}!`
          : `Arrow stuck! Next target coming up...`;
  renderLeftSlate({
    header: `${isOcheClinic ? 'OCHE CLINIC' : '3-BEAT CLINIC'} · ${step.idx + 1}/4`,
    big: step.big,
    sub: `${step.label} (${step.clock})`,
    chalkSteps,
    footer: foot,
  });
}

function anchorClinicStepGauge(step) {
  if (!state.clinicActive || !step) return;
  const targetBed = parseBedCode(step.code) || { code: step.code, ring: step.ring, sector: step.sector, value: bedValue(step.code) };
  const targetXY = bedToXY(step.code);
  renderClinicLeftSlate(step, 0);
  startAimGauge('clinic', targetBed, targetXY, {
    onDone: (drop, focusRes) => {
      const graded = grade3BeatClinicThrow(step, drop, focusRes ? focusRes.zone : 'amber', Boolean(state.clinicUseOche));
      state.clinicResults[step.idx] = { target: step.code, big: step.big, ...graded };
      audio.playBell('ok');
      if (graded.grade === 'exact') {
        audio.playCrowdRoar(0.85);
        spawnBurst(drop.x, drop.y, 'gold');
      }
      spawnCallout(graded.callout, { x: drop.x, y: drop.y + 0.24, style: graded.grade === 'exact' ? 'gold' : graded.grade === 'drift' ? 'warn' : 'ok' });
      renderClinicLeftSlate(step, 3);
      render3BeatClinicRightSlate();
      if (typeof renderHandDarts === 'function') renderHandDarts();
      setFeedback(graded.feedback, graded.grade === 'drift' ? 'warn' : 'ok');
      trev.say(graded.feedback, {
        speaker: 'trev',
        mood: graded.grade === 'exact' ? 'toast' : graded.grade === 'drift' ? 'wince' : 'cheer',
        holdMs: 2800,
        forceOpen: true,
        speak: false,
      });
      updateHudStats();
      state.clinicTimer = setTimeout(() => {
        state.clinicTimer = null;
        if (!state.clinicActive) return;
        if (step.idx + 1 < TREV_3BEAT_CLINIC_STEPS.length) {
          render3BeatClinicStep(step.idx + 1);
        } else {
          finish3BeatClinic();
        }
      }, 1450);
    },
  });
}

function render3BeatClinicStep(idx) {
  if (!state.clinicActive) return;
  if (state.clinicTimer) { clearTimeout(state.clinicTimer); state.clinicTimer = null; }
  const step = TREV_3BEAT_CLINIC_STEPS[idx];
  if (!step) { finish3BeatClinic(); return; }
  state.clinicIdx = idx;
  state.dartsLeft = Math.max(1, 4 - idx);
  cancelAimGauge();
  clearGroup(overlayGroup);
  showNumpad(false);
  if (elRivalTag) elRivalTag.style.display = 'none';

  const highlights = [{ code: step.code, color: 0xf7d678, opacity: 0.72, pulse: true }];
  if (step.code === 'BULL') {
    highlights.push({ code: '25', color: 0x6ce098, opacity: 0.34, pulse: true });
  }
  showBoardOverlays({ highlights });

  const V = actionVerb();
  const isOcheClinic = Boolean(state.clinicUseOche);
  elPromptSub.textContent = `COACH TREV · ${isOcheClinic ? 'OCHE CLINIC' : '3-BEAT CLINIC'} (${idx + 1}/4)`;
  elScoreBig.textContent = step.big;
  elPromptTask.textContent = isOcheClinic
    ? `${V} glowing ${step.label} (${step.clock}) → Pull to PAUSE → Lift GREEN!`
    : `${V} glowing ${step.label} (${step.clock}) to launch the 3-Beat bars!`;
  setMethodBadge(isOcheClinic ? 'ALIGN ON PULL → PAUSE LOCK → LIFT GREEN' : 'BEAT 1 FOCUS → BEAT 2 LINE → BEAT 3 HEIGHT', 'fdi-60');
  if (elTimerFill) {
    elTimerFill.style.transform = 'scaleX(1)';
    elTimerFill.className = 'timer-fill learn';
  }
  if (elTimerSec) {
    elTimerSec.textContent = `CLINIC ${idx + 1}/4`;
    elTimerSec.className = 'timer-sec learn';
  }

  renderClinicLeftSlate(step, 0);
  render3BeatClinicRightSlate();
  if (typeof renderHandDarts === 'function') renderHandDarts();
  updateHudStats();

  trev.say(isOcheClinic ? (step.ocheLine || step.trevLine) : step.trevLine, {
    speaker: 'trev',
    mood: idx === 3 ? 'toast' : 'cheer',
    holdMs: 6500,
    forceOpen: true,
    speak: true,
    clipId: isOcheClinic ? (step.ocheClipId || null) : step.clipId,
  });
  setFeedback(
    `Target ${idx + 1}/4: ${V} glowing ${step.label} (${step.clock}) — or tap Aim ${step.big} Now!`,
    'cue',
    { sticky: true, actionLabel: `🎯 Aim ${step.big} Now →`, onAction: () => anchorClinicStepGauge(step) }
  );
}

function handle3BeatClinicBoardClick(bed) {
  if (!state.clinicActive || !bed) return;
  const step = TREV_3BEAT_CLINIC_STEPS[state.clinicIdx];
  if (!step) return;
  const matchesTarget = step.code === 'BULL'
    ? (bed.ring === 'BULL' || bed.ring === 'OBULL' || bed.sector === 25)
    : step.acceptSectors.includes(bed.sector);
  if (matchesTarget) {
    anchorClinicStepGauge(step);
  } else {
    const pt = bedToXY(bed.code);
    throwDartTo(pt.x, pt.y, { kind: bed.ring, wireTink: true, ephemeral: true });
    spawnCallout(`AIM ${step.big} (${step.clock.toUpperCase()})!`, { x: pt.x, y: pt.y + 0.22, style: 'warn' });
    setFeedback(
      `That's ${bed.code} — aim for glowing ${step.label} at ${step.clock}!`,
      'warn',
      { sticky: true, actionLabel: `🎯 Aim ${step.big} Now →`, onAction: () => anchorClinicStepGauge(step) }
    );
  }
}

function start3BeatClinic({ pendingThrow = null, useOche = null } = {}) {
  if (state.advanceTimerId) { clearTimeout(state.advanceTimerId); state.advanceTimerId = null; }
  if (state.tutorialActive) stopTrevTutorial(null, { skipReload: true });
  if (state.kevDemoActive) stopKevBoardDemo({ restoreChallenge: false });
  stopSpectatorMode();
  cancelAimGauge();
  closeDrawer();
  dismissWelcome();
  elLevelUp.classList.remove('show');
  if (pendingThrow) state.clinicPendingThrow = pendingThrow;
  state.clinicUseOche = useOche !== null ? Boolean(useOche) : (state.aimMode === 'oche');
  state.clinicActive = true;
  state.clinicIdx = 0;
  state.clinicResults = [];
  state.dartsLeft = 3;
  clearDarts();
  clearGroup(overlayGroup);
  trev.setSpeaker('trev');
  render3BeatClinicStep(0);
}

function finish3BeatClinic() {
  if (state.clinicTimer) { clearTimeout(state.clinicTimer); state.clinicTimer = null; }
  const isOcheClinic = Boolean(state.clinicUseOche);
  mastery.data.seen3BeatClinic = true;
  if (isOcheClinic) mastery.data.seenOcheClinic = true;
  mastery.save();
  const summaryRows = TREV_3BEAT_CLINIC_STEPS.map((st, i) => {
    const r = state.clinicResults[i];
    return `${st.big}: ${r ? r.landedCode : '—'}`;
  }).join(' · ');
  const exactHits = state.clinicResults.filter(r => r && r.grade === 'exact').length;
  state.clinicActive = false;
  clearGroup(overlayGroup);
  audio.playCrowdRoar(1.0);
  spawnBurst(0, 0.25, 'gold');
  spawnCallout(isOcheClinic ? '🏆 OCHE THROW DIALLED IN!' : '🏆 3-BEAT RHYTHM DIALLED IN!', { center: true, style: 'big' });
  render3BeatClinicRightSlate();
  trev.say(
    isOcheClinic
      ? "Cracking work at the oche, mate! Pull to the pause line, lock your plane, lift in the green — proper darts!"
      : "Cracking work at the oche, mate! You've got the 3-beat rhythm now: Focus, Line, Height! Let's play proper darts!",
    { speaker: 'trev', mood: 'toast', holdMs: 7500, forceOpen: true, speak: true, clipId: isOcheClinic ? 'trev_oche_done' : 'trev_3beat_done' }
  );
  const pending = state.clinicPendingThrow;
  state.clinicPendingThrow = null;
  updateHudStats();
  showLevelUpBanner(
    `🎯 ${isOcheClinic ? 'Oche Throw Clinic' : '3-Beat Aiming Clinic'} Complete!${exactHits > 0 ? ` (${exactHits}/4 Pinpoint!)` : ''}`,
    `Your 4 practice arrows — ${summaryRows}. Ready to throw for real!`,
    [
      {
        label: '🎯 Back to Your Game →',
        onClick: () => {
          clearDarts();
          state.dartsLeft = 3;
          if (state.challenge) loadChallenge(state.challenge);
          else selectStage(state.stage || 'LEVEL_0', true, false);
          if (pending && pending.bed && state.challenge) {
            setFeedback(`Now you've got the 3-Beat feel — click any bed on the board to throw!`, 'ok');
          }
        },
      },
      {
        label: '↻ Practice 4 More Arrows',
        ghost: true,
        onClick: () => start3BeatClinic({ pendingThrow: pending }),
      },
    ]
  );
}

function stop3BeatClinic({ markSeen = true, restore = true, feedback = null } = {}) {
  if (!state.clinicActive) return;
  if (state.clinicTimer) { clearTimeout(state.clinicTimer); state.clinicTimer = null; }
  state.clinicActive = false;
  state.clinicPendingThrow = null;
  cancelAimGauge();
  trevClips.cancelPending();
  kokoro.cancelPending();
  if ('speechSynthesis' in window) { try { window.speechSynthesis.cancel(); } catch (_) {} }
  audio.stopVoice();
  trev._setTalking(false);
  if (trev.elBubble) trev.elBubble.classList.add('hidden');
  clearDarts();
  clearGroup(overlayGroup);
  state.dartsLeft = 3;
  if (typeof renderHandDarts === 'function') renderHandDarts();
  if (markSeen) {
    mastery.data.seen3BeatClinic = true;
    mastery.save();
  }
  updateHudStats();
  if (restore) {
    if (state.challenge) loadChallenge(state.challenge);
    else selectStage(state.stage || 'LEVEL_0', true, false);
  }
  if (feedback) setFeedback(feedback, 'cue');
}

function openStageBriefing(stageId) {
  if (TREV_THEATER_LESSONS[stageId]) {
    openTrevTheater(stageId, { isReview: true });
    return;
  }
  const card = STAGE_BRIEFING_CARDS[stageId];
  if (!card) return;
  cancelAimGauge();
  state.briefingOpen = true;
  state.seenBriefings.add(stageId);
  elBriefTag.textContent = card.tag;
  elBriefTitle.textContent = card.title;
  elBriefGoal.textContent = stageId === 'LEVEL_9' ? card.goal.replace('"Big Dave"', currentRival().name) : card.goal;
  elBriefBody.innerHTML = card.html;
  if (elBriefDemoBtn) {
    const hasDemo = Boolean(getLevelIntroDemo(stageId));
    elBriefDemoBtn.style.display = hasDemo ? 'inline-block' : 'none';
    elBriefDemoBtn.dataset.stageId = stageId;
  }
  trev.onStageBriefing(stageId);
  elBriefBg.classList.add('open');
}

function startLevelIntro(stageId, { silentIntro = false } = {}) {
  const demo = getLevelIntroDemo(stageId);
  if (!demo) {
    state.inIntroDemo = false;
    state.introDemo = null;
    loadChallenge(nextChallengeForStage(stageId));
    return;
  }
  state.inIntroDemo = true;
  state.introDemo = demo;
  state.stage = stageId;
  syncVenueMood();
  state.inTrial = false;
  state.weakSpotMode = false;
  const chCopy = JSON.parse(JSON.stringify(demo.challenge));
  loadChallenge(chCopy);
  if (silentIntro) {
    trev.say(`Untimed warm-up shot, mate — ${demo.hook}`, { mood: 'cheer', holdMs: 2000, speak: false });
  } else {
    trev.onStageBriefing(stageId);
  }
  setFeedback(`Chalk-Talk Warm-Up (untimed): ${demo.hook}`, 'cue');
}

function skipLevelIntro() {
  if (!state.inIntroDemo) return;
  const stageId = state.stage;
  state.inIntroDemo = false;
  state.introDemo = null;
  state.lastL3SubStage = null;
  state.lastSubStage = null;
  mastery.data.seenIntros = mastery.data.seenIntros || {};
  mastery.data.seenIntros[stageId] = true;
  mastery.save();
  if (elIntroSkipBtn) elIntroSkipBtn.classList.remove('visible');
  setFeedback('Intro skipped — jumping straight into Pip 1!', 'cue');
  loadChallenge(nextChallengeForStage(stageId));
}

function buildLevelDebrief(lvlId) {
  let pool = [];
  if (lvlId === 'LEVEL_0') {
    pool = BOARD_BASICS_ITEMS.map(b => ({ id: b.id, label: b.score ? `${b.score} (${b.target})` : b.target }));
  } else if (lvlId === 'LEVEL_1') {
    pool = [...SECTORS.map(s => ({ id: 'D' + s, label: 'D' + s })), { id: 'BULL', label: 'BULL' }];
  } else if (lvlId === 'LEVEL_2') {
    pool = SECTORS.map(s => ({ id: 'T' + s, label: 'T' + s }));
  } else if (lvlId === 'LEVEL_3') {
    pool = MARKING_ITEMS.map(m => ({ id: m.id, label: `${m.total} (${m.darts[0]})` }));
  } else if (lvlId === 'LEVEL_5') {
    pool = BELOW_60_ITEMS.map(b => ({ id: b.id, label: `${b.score}→${b.targetD}` }));
  } else if (lvlId === 'LEVEL_6') {
    pool = GOLDEN_44.map(g => ({ id: 'G44_' + g.score, label: `${g.score} (${g.route[0]})` }));
  } else if (lvlId === 'LEVEL_7') {
    pool = [
      ...MISS_RULE_ITEMS.map(m => ({ id: m.id, label: `${m.score}−${m.landed}` })),
      ...TON_PLUS_ITEMS.map(t => ({ id: t.id, label: `${t.score} (${t.open[0]})` })),
    ];
  } else if (lvlId === 'LEVEL_8') {
    pool = [
      ...SODS_LAW_ITEMS.map(s => ({ id: s.id, label: `Sod ${s.score}` })),
      ...BOARD_AUDIT_101_109.map(a => ({ id: a.id, label: `Audit ${a.score}` })),
      ...BOGEY_ITEMS.map(b => ({ id: b.id, label: `Bogey ${b.rem}` })),
    ];
  }
  const seen = pool.map(p => ({ ...p, st: mastery.get(p.id) })).filter(x => x.st.ok > 0 || x.st.miss > 0);
  const timedOk = seen.filter(x => x.st.ok > 0 && x.st.bestMs < 90000);
  const avgCallMs = timedOk.length
    ? Math.round(timedOk.reduce((acc, x) => acc + x.st.bestMs, 0) / timedOk.length)
    : mastery.avgMs();
  const paceGrade = getPubPaceGrade(avgCallMs);
  const conqueredCount = seen.filter(x => x.st.conquered).length;
  const fastest = timedOk
    .sort((a, b) => a.st.bestMs - b.st.bestMs)
    .slice(0, 3)
    .map(x => ({ label: x.label, detail: `${(x.st.bestMs / 1000).toFixed(1)}s` }));
  const needsWork = seen
    .filter(x => x.st.miss > 0 || (x.st.bestMs >= 3200 && x.st.bestMs < 90000))
    .sort((a, b) => (b.st.miss * 4000 + (b.st.lastMs || b.st.bestMs || 0)) - (a.st.miss * 4000 + (a.st.lastMs || a.st.bestMs || 0)))
    .slice(0, 3)
    .map(x => ({
      id: x.id,
      label: x.label,
      detail: x.st.miss > 0 ? `${x.st.miss} slip${x.st.miss > 1 ? 's' : ''}` : `${(x.st.bestMs / 1000).toFixed(1)}s`,
    }));
  return { fastest, needsWork, avgCallMs, paceGrade, conqueredCount };
}

function closeStageBriefing() {
  if (!state.briefingOpen) return;
  state.briefingOpen = false;
  elBriefBg.classList.remove('open');
  state.lastPlayerInputAt = performance.now();
  updateRelockPill();
  if (!state.theaterOpen && !state.tutorialActive && mastery.data.seenMenuTour && !mastery.data.seenLandscapeTip) {
    setTimeout(() => showLandscapeTipOnce(), 450);
  }
}

function setBridgeBadge(fdi, suffix = '') {
  if (!fdi) {
    elBridgeTag.style.display = 'none';
    return;
  }
  elBridgeTag.style.display = 'inline-block';
  elBridgeTag.className = 'bridge-tag ' + fdi.cls;
  elBridgeTag.textContent = `${fdi.decade} FDI · Rule of ${fdi.sum}${suffix ? ' · ' + suffix : ''}`;
}

function setMethodBadge(text, cls = 'fdi-70') {
  if (!text) {
    elBridgeTag.style.display = 'none';
    return;
  }
  elBridgeTag.style.display = 'inline-block';
  elBridgeTag.className = 'bridge-tag ' + cls;
  elBridgeTag.textContent = text;
}

function syncX01LeftSlate(mode = '501') {
  const ch = state.challenge;
  if (state.spectator && state.spectator.active) {
    const bA = BOT_PROFILES[state.spectator.botA];
    const bB = BOT_PROFILES[state.spectator.botB];
    renderLeftSlate({
      header: 'BOT EXHIBITION',
      big: 'LIVE 501',
      sub: `${bA.short} vs ${bB.short}`,
      lines: [
        'Watch real-physics bots trade visits!',
        'Click anywhere on the board to step up and take over.',
      ],
    });
    return;
  }
  if (mode === '301') {
    const phase = ch ? ch.phase : 'throw';
    if (phase === 'chalk_visit') {
      renderLeftSlate({
        header: '301 · STEP 1: ADD',
        big: 'CALL VISIT',
        sub: 'Add the 3 darts in the board',
        lines: [
          '1. Spot 2 easy darts first (e.g. T20+S20=80).',
          '2. Add the 3rd dart onto that pair.',
          '3. Press [Tab] to circle a known pair!',
        ],
      });
    } else if (phase === 'chalk_rem') {
      const c = ch ? buildSubtractionChunk(ch.startScore, ch.visitTotal) : null;
      const blind = state.inTrial || state.hintMode === 'blind';
      // 3-Part Guided Chalkboard Subtraction (Level 4 Intro Demo + Act 1)!
      if (ch && ch.bridgeSteps && ch.bridgeSteps.length === 3 && !blind) {
        const sp = ch.subPart || 0;
        const b = ch.bridgeSteps;
        const chalkSteps = [
          {
            badge: sp > 0 ? '✓' : '①',
            text: sp > 0 ? `100 − ${ch.visitTotal}  =  ${b[0].expected}  (carry-over)` : `100 − ${ch.visitTotal}  =  ?  (carry-over)`,
            state: sp > 0 ? 'done' : 'active',
          },
          {
            badge: sp > 1 ? '✓' : '②',
            text: sp > 1 ? `${ch.startScore} − 100  =  ${b[1].expected}  (drop 100)` : (sp === 1 ? `${ch.startScore} − 100  =  ?  (drop 100)` : `${ch.startScore} − 100  =  ...`),
            state: sp > 1 ? 'done' : sp === 1 ? 'active' : 'next',
          },
          {
            badge: '③',
            text: sp === 2 ? `${b[1].expected} + ${b[0].expected}  =  ?` : `Add carry-over back  →  ?`,
            state: sp === 2 ? 'active' : 'next',
          },
        ];
        renderLeftSlate({
          header: `3-PART SUBTRACT · PART ${sp + 1}/3`,
          big: sp === 0 ? `100 − ${ch.visitTotal}` : sp === 1 ? `${ch.startScore} − 100` : `${b[1].expected} + ${b[0].expected}`,
          sub: `Left on ${ch.startScore} · Scored ${ch.visitTotal}`,
          chalkSteps,
          footer: b[sp].title,
        });
        return;
      }
      let subLine = 'Subtract visit in clean round hops';
      let lines = [
        '1. Take off a clean round chunk (-100, -60, -20, -10).',
        '2. Adjust the small remainder (press [Tab] to hop!).',
        '3. Fast clean math builds ⚡ IN FLOW!',
      ];
      let chalkSteps = null;
      if (c && c.canBridge100 && !blind) {
        subLine = `Carry-over (${c.carryOver}) → Drop 100 → Add Back!`;
        chalkSteps = [
          { badge: '①', text: `100 − ${ch.visitTotal}  =  ${c.carryOver}  (carry-over)`, state: 'done' },
          { badge: '②', text: `${ch.startScore} − 100  =  ${c.hopMid}`, state: ch.hopped ? 'done' : 'active' },
          { badge: '③', text: `${c.hopMid} + ${c.carryOver}  =  ?`, state: ch.hopped ? 'active' : 'next' },
        ];
        lines = [];
      } else if (c && c.canHop && c.adjustVal > 0) {
        subLine = `Take ${c.hopChunk} off first, then add ${c.adjustVal} back!`;
        lines = blind
          ? [`1. Hop off a clean ${c.hopChunk} first.`, `2. You over-subtracted — add the spare back on!`, '3. Fast chalk widens your next aim bars!']
          : [
              `1. Subtract ${c.hopChunk} first: ${ch.startScore} - ${c.hopChunk} = ${c.hopMid}`,
              `2. You took ${c.adjustVal} too much (${c.hopChunk} - ${ch.visitTotal} = ${c.adjustVal}).`,
              `3. Add ${c.adjustVal} back to ${c.hopMid} (or press [Tab] to hop!).`,
            ];
      } else if (c && c.canHop && c.adjustVal < 0) {
        const extra = Math.abs(c.adjustVal);
        subLine = `Take ${c.hopChunk} off first, then take ${extra} more!`;
        lines = blind
          ? [`1. Hop off a clean ${c.hopChunk} first.`, `2. Take off the remaining ${extra}.`, '3. Fast chalk widens your next aim bars!']
          : [
              `1. Subtract ${c.hopChunk} first: ${ch.startScore} - ${c.hopChunk} = ${c.hopMid}`,
              `2. Now take the extra ${extra} off ${c.hopMid}.`,
              `3. Press [Tab] to hop the slate to ${c.hopMid}!`,
            ];
      }
      renderLeftSlate({
        header: '301 · HOW TO SUBTRACT',
        big: ch ? `${ch.startScore} - ${ch.visitTotal}` : 'TAKE IT OFF',
        sub: subLine,
        chalkSteps,
        lines,
      });
    } else {
      const verb = state.isTouch ? 'Tap' : 'Click';
      const aimHint301 = state.aimMode === 'scatter'
        ? `1. ${verb} any bed for an instant pub throw.`
        : state.aimMode === 'oche'
          ? `1. ${verb} a bed, then pull back & lift on GREEN.`
          : state.aimMode === '2beat'
            ? `1. ${verb} any bed to open the 2-Beat aim bezel.`
            : `1. ${verb} any bed to open the 3-Beat aim bezel.`;
      renderLeftSlate({
        header: 'LEVEL 4 · 301 GUIDE',
        big: 'THROW & CHALK',
        sub: 'Score down & dodge Bogeys (159-169)',
        lines: [
          aimHint301,
          '2. After 3 darts, add your visit & subtract it.',
          '3. On 179-189, cover teens to dodge bogeys!',
        ],
      });
    }
    return;
  }
  // Championship 501 Left Door Coaching Guide
  const m = state.match501;
  const rv = currentRival();
  const phase = ch ? ch.phase : 'throw';
  const rem = ch && typeof ch.liveRem === 'number' ? ch.liveRem : m.playerScore;
  if (phase === 'mark_rival') {
    renderLeftSlate({
      header: "YOU'RE ON THE SLATE!",
      big: `MARK ${rv.short}`,
      sub: 'Live Pub Marker Challenge',
      lines: [
        `1. Add ${rv.short}'s 3 darts on the board.`,
        '2. Press [Tab] to Snap 2 known darts first.',
        '3. Call it fast to carry ⚡ IN FLOW into YOUR throw!',
      ],
    });
  } else if (phase === 'oche_prep' && ch.ochePrep) {
    const p = ch.ochePrep;
    renderLeftSlate({
      header: 'PRE-CALC OFF OCHE',
      big: `${p.score} -> ${p.openBed}`,
      sub: `${p.formulaName} while rival throws!`,
      lines: [
        `1. Add +${p.addConst} onto the last 2 digits (${String(p.score % 100).padStart(2, '0')}).`,
        `2. That reveals your 2-dart finish right away.`,
        '3. Nail it to step up ⚡ LOCKED IN!',
      ],
    });
  } else if (phase === 'miss_check') {
    renderLeftSlate({
      header: 'SLIP RECOVERY',
      big: 'ADAPT FAST',
      sub: 'Call what is left for your next dart!',
      lines: [
        ch.slipInfo ? ch.slipInfo.badge : 'Subtract the single using -20 or -10 hops.',
        'Fast call grants ⚡ IN FLOW on your recovery dart!',
        'Press [Tab] to Hop a round chunk.',
      ],
    });
  } else if (phase === 'chalk_visit') {
    renderLeftSlate({
      header: '501 · STEP 1: ADD',
      big: 'ADD 3 DARTS',
      sub: 'Croupier grouping beats counting 1-by-1',
      lines: [
        '1. Group 2 familiar darts first (press [Tab] to Snap).',
        '2. Add the 3rd dart & press CALL.',
        '3. Fast Step 1 earns ⚡ SMALL CALC (+2.5s)!',
      ],
    });
  } else if (phase === 'chalk_rem') {
    const c = ch ? buildSubtractionChunk(ch.startScore, ch.visitTotal) : null;
    const blind = state.inTrial || state.hintMode === 'blind';
    let subLine = 'Fast chalk widens your next aim bars!';
    let lines = [
      '1. Take off a clean round chunk ([Tab] to hop!).',
      '2. Keep the last digit steady where you can.',
      '3. Reverse-Add check flashes after you CALL.',
    ];
    if (c && c.canHop && c.adjustVal > 0) {
      subLine = `Take ${c.hopChunk} off first, then add ${c.adjustVal} back!`;
      lines = blind
        ? [`1. Hop off a clean ${c.hopChunk} first.`, `2. Add back the extra you over-subtracted!`, '3. Fast clean math puts you ⚡ IN FLOW!']
        : [
            `1. Subtract ${c.hopChunk} first: ${ch.startScore} - ${c.hopChunk} = ${c.hopMid}`,
            `2. You took ${c.adjustVal} too much (${c.hopChunk} - ${ch.visitTotal} = ${c.adjustVal}).`,
            `3. Add ${c.adjustVal} back to ${c.hopMid} (press [Tab] to hop!).`,
          ];
    } else if (c && c.canHop && c.adjustVal < 0) {
      const extra = Math.abs(c.adjustVal);
      subLine = `Take ${c.hopChunk} off first, then take ${extra} more!`;
      lines = blind
        ? [`1. Hop off a clean ${c.hopChunk} first.`, `2. Take off the remaining ${extra}.`, '3. Fast clean math puts you ⚡ IN FLOW!']
        : [
            `1. Subtract ${c.hopChunk} first: ${ch.startScore} - ${c.hopChunk} = ${c.hopMid}`,
            `2. Now take the extra ${extra} off ${c.hopMid}.`,
            `3. Press [Tab] to hop the slate to ${c.hopMid}!`,
          ];
    }
    renderLeftSlate({
      header: '501 · HOW TO SUBTRACT',
      big: ch ? `${ch.startScore} - ${ch.visitTotal}` : 'SUBTRACT',
      sub: subLine,
      lines,
    });
  } else if (rem <= 59 && rem > 1 && !isCheckoutable1Dart(rem)) {
    const pref = preferredDoubleSetup(rem, state.favDouble);
    renderLeftSlate({
      header: `FAV DOUBLE: ${state.favDouble}`,
      big: String(rem),
      sub: pref ? pref.formulaTag : 'Set up your double!',
      lines: [
        pref ? pref.cue : 'Leave an even double (D20, D16, or D18).',
        'Watch for [B] Wire-Bias on S20/S18 so you never bust!',
      ],
    });
  } else if (rem >= 61 && rem <= 100 && rem !== 99) {
    const fdi = getFdiRule(rem);
    renderLeftSlate({
      header: '2-DART FINISH ZONE',
      big: String(rem),
      sub: fdi ? `${fdi.decade} FDI · Rule of ${fdi.sum}` : 'Golden 44 Checkout',
      lines: fdi
        ? [
          `Open ${fdi.treble} — hit it for Live No-Peek!`,
          `Rule of ${fdi.sum}: ${fdi.tNum} + D(?) = ${fdi.sum}.`,
          `Single miss leaves ${fdi.miss} (Bull / 60 / 70)!`,
        ]
        : [
          'Hit your opening treble to leave a clean double.',
          'With 1 dart left on 62-70, bin odd FDIs for T10!',
        ],
    });
  } else if (rem >= 101 && rem <= 170 && !BOGEY_NUMBERS.has(rem)) {
    renderLeftSlate({
      header: 'TON-PLUS ZONE',
      big: String(rem),
      sub: 'Rule of 40 (T20) · Rule of 43 (T19)',
      lines: [
        'Dodge neighbor splash traps (S1->102, S2/S3->99).',
        'On 106 & 109, tap [B] to bias left toward 20/5 wire!',
        'Hit T20 -> 2-dart finish + 25/30/35 FDI bridge.',
      ],
    });
  } else {
    const verb = state.isTouch ? 'Tap' : 'Click';
    const gm = matchGameMeta();
    const m = state.match501;
    const needDblIn = Boolean(m && m.doubleIn && !m.playerIsIn);
    const aimHint501 = state.aimMode === 'scatter'
      ? `1. ${verb} any bed for an instant pub throw.`
      : state.aimMode === 'oche'
        ? `1. ${verb} a bed, pull back to PAUSE & lift on GREEN.`
        : state.aimMode === '2beat'
          ? `1. ${verb} a bed to open the 2-Beat aim bezel.`
          : `1. ${verb} a bed to open the 3-Beat aim bezel.`;
    renderLeftSlate({
      header: `${gm.label} vs ${rv.short.toUpperCase()}`,
      big: needDblIn ? 'DOUBLE IN' : 'DOUBLE OUT',
      sub: needDblIn
        ? 'Hit ANY Double (or Bull) to open!'
        : `Fav Double: ${state.favDouble} · Board IQ Live`,
      lines: needDblIn
        ? [
            '1. Non-double darts do not score until you double in.',
            `2. ${state.favDouble} or D16 is your fastest opener!`,
            '3. Once in, subtract straight off 301 & build Flow!',
          ]
        : [
            aimHint501,
            '2. Watch for Blocked Bed -> T19 Cover or Guide Dart!',
            '3. Fast chalking builds ⚡ IN FLOW (+28% sweet spot).',
          ],
    });
  }
}

function draw301Slate({ pending = null, footer = '', footer2 = '', startOverride = null } = {}) {
  const isCal = state.stage === 'CALIBRATION';
  const isIntro = Boolean(state.challenge && state.challenge.isIntroDemo);
  const rows = (isCal || isIntro)
    ? [{ scored: null, rem: startOverride ?? state.challenge?.startScore ?? 217 }]
    : (state.leg301.rows && state.leg301.rows.length ? state.leg301.rows : [{ scored: null, rem: state.leg301.score }]);
  renderMatchChalkboard({
    title: isCal ? 'PLACEMENT · 301' : isIntro ? 'CHALK-TALK · 3-PART' : (state.inTrial ? 'PUB TRIAL · 260' : '301 COUNTDOWN'),
    leftName: 'YOU',
    leftRows: rows,
    rightRows: null,
    pendingLeft: pending,
    footer,
    footer2,
  });
  syncX01LeftSlate('301');
}

function draw501Slate({ pendingLeft = null, pendingRight = null, footer = '', footer2 = '' } = {}) {
  const m = state.match501;
  const rv = currentRival();
  const gm = matchGameMeta();
  const title = state.matchFormat === 'bo3'
    ? `${gm.label} PUB NIGHT (L${m.legsYou}-${m.legsRival})`
    : gm.fullLabel.toUpperCase();
  renderMatchChalkboard({
    title,
    leftName: m.doubleIn && !m.playerIsIn ? 'YOU (DBL IN)' : 'YOU',
    rightName: m.doubleIn && !m.rivalIsIn ? `${rv.short} (DI)` : rv.short,
    leftRows: m.playerRows && m.playerRows.length ? m.playerRows : [{ scored: null, rem: m.playerScore }],
    rightRows: m.rivalRows && m.rivalRows.length ? m.rivalRows : [{ scored: null, rem: m.rivalScore }],
    pendingLeft,
    pendingRight,
    footer,
    footer2,
  });
  syncX01LeftSlate('501');
}

let feedbackFadeTimer = null;
function setFeedback(text, cls = 'cue', { sticky = false, actionLabel = null, onAction = null } = {}) {
  if (!elFeedback) return;
  const raw = String(text || '');
  elFeedback.dataset.rawText = raw;
  elFeedback.dataset.rawCls = cls;
  if (feedbackFadeTimer) { clearTimeout(feedbackFadeTimer); feedbackFadeTimer = null; }
  if (!raw.trim()) {
    elFeedback.className = 'plate feedback-strip ' + cls;
    return;
  }
  elFeedback.innerHTML = formatRichPubText(adaptCopyForInput(raw), { playChime: !state.ghostMode });
  if (actionLabel && typeof onAction === 'function') {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'fb-inline-cta';
    btn.textContent = actionLabel;
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      onAction();
    });
    elFeedback.appendChild(btn);
  }
  elFeedback.className = 'plate feedback-strip ' + cls + ' show';
  if (!sticky && !state.tutorialActive && !state.kevDemoActive) {
    const holdMs = actionLabel ? 6500 : (cls === 'warn' ? 4400 : cls === 'cue' ? 3800 : 3000);
    feedbackFadeTimer = setTimeout(() => {
      elFeedback.classList.remove('show');
      feedbackFadeTimer = null;
    }, holdMs);
  }
}

let promptTaskObserver = null;
function syncPromptTaskCopy(forceRaw = null) {
  if (!elPromptTask) return;
  const raw = forceRaw !== null ? forceRaw : (elPromptTask.dataset.rawText || elPromptTask.textContent || '');
  elPromptTask.dataset.rawText = raw;
  const adapted = adaptCopyForInput(raw);
  elPromptTask.dataset.lastAdapted = adapted;
  if (elPromptTask.textContent !== adapted) {
    elPromptTask.textContent = adapted;
    if (promptTaskObserver) promptTaskObserver.takeRecords();
  }
}
if (elPromptTask && typeof MutationObserver !== 'undefined') {
  promptTaskObserver = new MutationObserver(() => {
    const cur = elPromptTask.textContent || '';
    if (cur === elPromptTask.dataset.lastAdapted) return;
    elPromptTask.dataset.rawText = cur;
    const adapted = adaptCopyForInput(cur);
    elPromptTask.dataset.lastAdapted = adapted;
    if (adapted !== cur) {
      elPromptTask.textContent = adapted;
      promptTaskObserver.takeRecords();
    }
  });
  promptTaskObserver.observe(elPromptTask, { childList: true, characterData: true, subtree: true });
}

function setInputMode(mode, { force = false } = {}) {
  const nextTouch = mode === 'touch';
  if (!force && state.inputMode === mode && state.isTouch === nextTouch && document.body.classList.contains(nextTouch ? 'input-touch' : 'input-desktop')) {
    return;
  }
  state.inputMode = nextTouch ? 'touch' : 'desktop';
  state.isTouch = nextTouch;
  document.body.classList.toggle('input-touch', nextTouch);
  document.body.classList.toggle('input-desktop', !nextTouch);
  syncSoundPillUI();
  syncPromptTaskCopy();
  if (elFeedback && elFeedback.dataset.rawText) {
    elFeedback.innerHTML = formatRichPubText(adaptCopyForInput(elFeedback.dataset.rawText), { playChime: false });
  }
  if (aimGauge.active) {
    syncAimRowClasses();
    syncAimTacUI();
  }
  updateRelockPill();
  syncChalkAssistUI();
  renderNumpadDisplay();
  if (lastLeftSlateDraw) renderLeftSlate(lastLeftSlateDraw);
  if (lastChalkDraw && lastChalkDraw.fn === 'match' && lastChalkDraw.args) {
    renderMatchChalkboard(lastChalkDraw.args);
  }
}
// Apply accurate initial Touch vs Desktop mode immediately & switch live on actual touch/mouse/keyboard input!
setInputMode(state.inputMode, { force: true });
window.addEventListener('pointerdown', (e) => {
  if (e.pointerType === 'touch') setInputMode('touch');
  else if (e.pointerType === 'mouse' || e.pointerType === 'pen') setInputMode('desktop');
}, { capture: true, passive: true });
window.addEventListener('keydown', (e) => {
  if (!['Shift', 'Control', 'Alt', 'Meta'].includes(e.key)) setInputMode('desktop');
}, { capture: true, passive: true });

function dismissWelcome() {
  elWelcome.classList.remove('show');
  if (!mastery.data.welcomed) { mastery.data.welcomed = true; mastery.save(); }
}

function showLevelUpBanner(title, msg, actions = [], opts = {}) {
  elLevelUpTitle.textContent = title;
  elLevelUpMsg.textContent = msg;
  if (elLevelUpRivalImg) {
    const rv = opts && opts.rival;
    if (rv && rv.portrait) {
      elLevelUpRivalImg.src = rv.portrait;
      elLevelUpRivalImg.alt = rv.name || '';
      elLevelUpRivalImg.className = 'rival-coaster lu-coaster' + (opts.won ? ' won' : '');
      elLevelUpRivalImg.style.display = 'block';
    } else {
      elLevelUpRivalImg.style.display = 'none';
    }
  }
  elLevelUpActs.innerHTML = '';
  for (const act of actions) {
    const b = document.createElement('button');
    b.className = 'chip-btn' + (act.ghost ? ' ghost' : '');
    b.textContent = act.label;
    b.addEventListener('click', () => {
      elLevelUp.classList.remove('show');
      if (act.onClick) act.onClick();
    });
    elLevelUpActs.appendChild(b);
  }
  elLevelUp.classList.add('show');
}

function setDifficulty(diffId, announce = true) {
  if (!DIFFICULTY_PROFILES[diffId]) return;
  state.difficulty = diffId;
  mastery.data.difficulty = diffId;
  mastery.save();
  state.challengeStartMs = performance.now();
  state.bellChimed = false;
  updateHudStats();
  if (announce) {
    const p = currentProfile();
    setFeedback(`Countdown Pace: ${p.label} — ${p.desc}`, 'cue');
  }
}

function buildTrialQueue(levelId) {
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
  if (levelId === 'LEVEL_0') {
    const a1 = BOARD_BASICS_ITEMS.filter(x => x.act === 1);
    const a2 = BOARD_BASICS_ITEMS.filter(x => x.act === 2);
    const a3 = BOARD_BASICS_ITEMS.filter(x => x.act === 3);
    return [
      { kind: 'board_basics', item: pick(a1), speedMs: 7000 },
      { kind: 'board_basics', item: pick(a1), speedMs: 7000 },
      { kind: 'board_basics', item: pick(a2), speedMs: 7000 },
      { kind: 'board_basics', item: pick(a3), speedMs: 8000 },
      { kind: 'board_basics', item: a3[a3.length - 1], speedMs: 7000 },
    ];
  }
  if (levelId === 'LEVEL_1') {
    const dPool = [...SECTORS.map(s => ({ code: 'D' + s, val: s * 2, sec: s })), { code: 'BULL', val: 50, sec: 20 }];
    const pickD = (avoid) => mastery.pickNext(dPool, x => x.code, avoid, x => sectorWeight(x.sec));
    const a = pickD(null), b = pickD(a.code), c = pickD(b.code), d = pickD(c.code);
    const h = HALVING_CHAINS[Math.floor(Math.random() * HALVING_CHAINS.length)];
    return [
      { kind: 'double_find', id: a.code, target: a.code, val: a.val, speedMs: 2600, cue: `${a.code} = ${a.val}` },
      { kind: 'double_val',  id: b.code, target: b.code, val: b.val, speedMs: 5200, cue: `${b.code} = ${b.val}` },
      { kind: 'double_find', id: c.code, target: c.code, val: c.val, speedMs: 2600, cue: `${c.code} = ${c.val}` },
      { kind: 'double_val',  id: d.code, target: d.code, val: d.val, speedMs: 5200, cue: `${d.code} = ${d.val}` },
      { kind: 'halving',     id: h.id,   start: h.start, target: h.next, speedMs: 2800, cue: h.cue },
    ];
  }
  if (levelId === 'LEVEL_2') {
    const tPool = SECTORS.map(n => ({ code: 'T' + n, val: n * 3, sec: n }));
    const out = []; let prev = null;
    for (let i = 0; i < 5; i++) {
      const p = mastery.pickNext(tPool, x => x.code, prev, x => sectorWeight(x.sec));
      prev = p.code;
      out.push({ kind: i % 2 === 0 ? 'treble_find' : 'treble_val', id: p.code, target: p.code, val: p.val, speedMs: i % 2 === 0 ? 2500 : 5200, cue: `${p.code} = 3 × ${p.sec} = ${p.val}` });
    }
    return out;
  }
  if (levelId === 'LEVEL_3') {
    const missOrBull = MARKING_ITEMS.filter(m => m.darts.length === 3 && (m.cat === 'miss' || m.cat === 'bull'));
    const core3 = MARKING_ITEMS.filter(m => m.darts.length === 3 && (m.cat === 'anchor3' || m.cat === 'core' || m.cat === 'cross'));
    return [
      { kind: 'marking', item: pick(core3), speedMs: 8500 },
      { kind: 'marking', item: pick(missOrBull), speedMs: 8500 },
      { kind: 'marking', item: generatePub3DartVisit({ biasBull: true }), speedMs: 8800 },
      { kind: 'marking', item: pick(missOrBull), speedMs: 8500 },
      { kind: 'marking', item: generatePub3DartVisit({ biasBull: false }), speedMs: 8800 },
    ];
  }
  if (levelId === 'LEVEL_4') {
    resetLeg301(260);
    return [];
  }
  if (levelId === 'LEVEL_5') {
    const coreFav = BELOW_60_ITEMS.filter(x => x.tier === 'core' && x.targetD !== 'ANY');
    const wedges = BELOW_60_ITEMS.filter(x => x.targetD === 'ANY' || x.aimHigh || x.no25Trap);
    const expPub = BELOW_60_ITEMS.filter(x => x.tier === 'exp' || x.targetD === 'D8');
    return [
      { kind: 'below60', item: pick(coreFav), speedMs: 3600 },
      { kind: 'below60', item: pick(coreFav), speedMs: 3600 },
      { kind: 'below60', item: pick(wedges), speedMs: 3800 },
      { kind: 'below60', item: pick(wedges), speedMs: 3800 },
      { kind: 'below60', item: pick(expPub.length ? expPub : BELOW_60_ITEMS), speedMs: 3600 },
      { kind: 'below60', item: pick(BELOW_60_ITEMS), speedMs: 3600 },
    ];
  }
  if (levelId === 'LEVEL_6') {
    const pickDistinct = (arr, n = 1) => {
      const a = arr.slice();
      for (let i = a.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [a[i], a[j]] = [a[j], a[i]];
      }
      return a.slice(0, n);
    };
    const greensPure = [60, 80, 100, 84, 88, 92, 96, 98, 82, 91, 94, 97].map(s => G44_BY_SCORE[s]);
    const bulls = [95, 101, 104, 107, 110].map(s => G44_BY_SCORE[s]);
    const r25Scores = [61, 62, 63, 64, 65, 66, 67, 68, 69, 70];
    const [r25A, r25B] = pickDistinct(r25Scores, 2);
    const r30Item = pick([72, 74, 75, 76, 78, 79].map(s => G44_BY_SCORE[s]));
    const twin70 = pick([71, 77].map(s => G44_BY_SCORE[s]));
    const r35Item = pick([85, 87, 89, 90].map(s => G44_BY_SCORE[s]));
    const contrast80 = pick([80, 82, 84, 88].map(s => G44_BY_SCORE[s]));
    const [redA, redB] = pickDistinct(RED_OUTLAW_SCORES.map(s => G44_BY_SCORE[s]), 2);
    return [
      { kind: 'g44',      item: pick(greensPure), speedMs: 3800 },
      { kind: 'g44',      item: pick(bulls), speedMs: 3800 },
      { kind: 'g44',      item: G44_BY_SCORE[r25A], speedMs: 3800 },
      { kind: 'fdi_pair', id: 'FDIP_' + r25B, score: r25B, variant: 'both', hideRuleSum: true, speedMs: 7800 },
      { kind: 'g44',      item: r30Item, speedMs: 3800 },
      { kind: 'g44',      item: twin70, speedMs: 3900 },
      { kind: 'g44',      item: r35Item, speedMs: 3800 },
      { kind: 'g44',      item: contrast80, speedMs: 3800 },
      { kind: 'g44',      item: redA, speedMs: 4000 },
      { kind: 'g44',      item: redB, speedMs: 4000 },
    ];
  }
  if (levelId === 'LEVEL_7') {
    const r40 = TON_PLUS_ITEMS.filter(x => (!x.traps || x.score >= 124) && x.open && x.open[0] === 'T20' && !x.twoT19);
    const r43 = TON_PLUS_ITEMS.filter(x => !x.twoT19 && x.open && x.open.includes('T19') && x.score >= 115 && x.score <= 149);
    const two19s = TON_PLUS_ITEMS.filter(x => x.twoT19);
    const t18Starts = TON_PLUS_ITEMS.filter(x => x.open && x.open[0] === 'T18');
    const singleMiss = MISS_RULE_ITEMS.filter(x => x.kind !== 'bull90');
    const bull90 = MISS_RULE_ITEMS.filter(x => x.kind === 'bull90');
    return [
      { kind: 'tonplus',   item: pick(r40.length ? r40 : TON_PLUS_ITEMS), speedMs: 4400 },
      { kind: 'miss_rule', item: pick(singleMiss.length ? singleMiss : MISS_RULE_ITEMS), speedMs: 6500 },
      { kind: 'miss_rule', item: pick(bull90.length ? bull90 : MISS_RULE_ITEMS), speedMs: 6500 },
      { kind: 'tonplus',   item: pick(r43.length ? r43 : TON_PLUS_ITEMS), speedMs: 4400 },
      { kind: 'tonplus',   item: pick(two19s.length ? two19s : TON_PLUS_ITEMS), speedMs: 4400 },
      { kind: 'tonplus',   item: pick(t18Starts.length ? t18Starts : TON_PLUS_ITEMS), speedMs: 4400 },
    ];
  }
  if (levelId === 'LEVEL_8') {
    const traps = TON_PLUS_ITEMS.filter(x => x.traps && Object.keys(x.traps).length > 0);
    return [
      { kind: 'sods',        item: pick(SODS_LAW_ITEMS), speedMs: 3800 },
      { kind: 'sods',        item: pick(SODS_LAW_ITEMS), speedMs: 3800 },
      { kind: 'board_audit', item: pick(BOARD_AUDIT_101_109), speedMs: 5200 },
      { kind: 'tonplus',     item: pick(traps.length ? traps : TON_PLUS_ITEMS), speedMs: 4400 },
      { kind: 'bogey',       item: pick(BOGEY_ITEMS), speedMs: 3600 },
      { kind: 'bogey',       item: pick(BOGEY_ITEMS), speedMs: 3600 },
    ];
  }
  return [];
}

function clearArcadeSubmodes() {
  if (state.advanceTimerId) { clearTimeout(state.advanceTimerId); state.advanceTimerId = null; }
  if (state.clinicActive) stop3BeatClinic({ markSeen: true, restore: false });
  state.rivalSkipFn = null;
  state.weakSpotMode = false;
  state.warmUpRun = null;
  state.auditOnly = false;
  state.fdiPairsOnly = false;
  state.fdiBridgesOnly = false;
  state.gauntlet170Mode = false;
  state.sectorComboTarget = 'off';
  state.extraChallenge = null;
  state.dailyRun = null;
  state.chalkerMatch = null;
  state.g44Exam = null;
  if (elChalkerHudStrip) elChalkerHudStrip.classList.remove('visible');
  if (elNpChalkerRow) elNpChalkerRow.classList.remove('visible');
  if (elIntroSkipBtn) elIntroSkipBtn.classList.remove('visible');
  closeChalkerModal();
  closeGolden44Modal({ silent: true });
}

function ensureUnlockedMatchSelection() {
  if (mastery.isFreeRoam()) return;
  const best = mastery.getHighestUnlockedMatchSetup();
  if (!mastery.isMatchGameUnlocked(state.matchGame)) state.matchGame = best.gameMode;
  if (!mastery.isRivalUnlocked(state.rivalId)) state.rivalId = best.rivalId;
}

function openLockedStageModal(stageId) {
  const lock = mastery.getStageLockInfo(stageId);
  if (!lock.locked) return;
  const targetSt = STAGES.find(s => s.id === stageId) || CAREER_CHALKER_SHIFTS[stageId];
  const prereqId = lock.prereqStageId || 'LEVEL_0';
  const prereqSt = STAGES.find(s => s.id === prereqId) || CAREER_CHALKER_SHIFTS[prereqId];
  const targetLabel = targetSt ? targetSt.short : stageId;
  const prereqLabel = prereqSt ? prereqSt.short : prereqId;
  const acts = [];
  if (CAREER_CHALKER_SHIFTS[prereqId]) {
    acts.push({ label: `📝 Start ${prereqLabel} (1 Leg) →`, onClick: () => startCareerChalkerShift(prereqId) });
    acts.push({ label: `⚡ Test Out Now (Jump to ${targetLabel})`, onClick: () => startLevelTrial('LEVEL_4', { jumpTarget: stageId }) });
  } else {
    const prereqStProg = STAGE_STAMPS[prereqId] ? mastery.getStageStampProgress(prereqId) : null;
    const prereqPips = mastery.getPips(prereqId);
    const readyForTrial = prereqStProg ? prereqStProg.trialUnlocked : prereqPips >= PRACTICE_PIPS_NEEDED;
    if (readyForTrial) {
      acts.push({ label: `🏆 Take ${prereqLabel} Trial Now →`, onClick: () => startLevelTrial(prereqId, { jumpTarget: CAREER_CHALKER_SHIFTS[stageId] ? null : stageId }) });
    } else {
      const progTag = prereqStProg ? `${prereqStProg.stampsEarned}/${prereqStProg.totalStamps} Stamps` : `${prereqPips}/${PRACTICE_PIPS_NEEDED}`;
      acts.push({ label: `Go to ${prereqLabel} (${progTag}) →`, onClick: () => selectStage(prereqId, true, false) });
      acts.push({ label: `⚡ Test Out Now (Jump Ahead)`, onClick: () => startLevelTrial(prereqId, { jumpTarget: CAREER_CHALKER_SHIFTS[stageId] ? null : stageId }) });
    }
  }
  acts.push({ label: '⚡ Take 60s Skill Check', ghost: true, onClick: () => selectStage('CALIBRATION', true, false) });
  acts.push({ label: 'Free Roam (Settings)', ghost: true, onClick: () => { state.drawerSubTab = 'settings'; openDrawer('stages'); } });
  const unlockBody = CAREER_CHALKER_SHIFTS[prereqId]
    ? `Complete ${prereqLabel} (1 snappy 301 leg · add, subtract & spot Busts!) to earn your Chalker Stars and unlock ${targetLabel} — or test out cold!`
    : `Pass ${prereqLabel}'s Pub Trial (1★) to unlock ${targetLabel} — or hit "Test Out Now" to prove you're ready cold and jump straight ahead!`;
  showLevelUpBanner(`🔒 ${targetLabel} Locked`, unlockBody, acts);
  trev.say(`Hold yer horses, sunshine! Clear ${prereqLabel} first to unlock ${targetLabel} — or take the cold Jump-Ahead test if you reckon you've already got it in the locker!`, {
    mood: 'tease', holdMs: 4200, forceOpen: true, speak: false,
  });
}

function openLockedMatchModal(kind, id) {
  const spec = kind === 'game' ? MATCH_CIRCUIT_UNLOCKS.games[id] : MATCH_CIRCUIT_UNLOCKS.rivals[id];
  if (!spec) return;
  const reqId = spec.unlockStage;
  const reqSt = STAGES.find(s => s.id === reqId);
  const reqLabel = reqSt ? reqSt.short : reqId;
  const itemName = kind === 'game' ? `${spec.short} Match Night` : spec.name;
  const reqPips = mastery.getPips(reqId);
  const acts = [];
  if (reqPips >= PRACTICE_PIPS_NEEDED) {
    acts.push({ label: `🏆 Take ${reqLabel} Trial →`, onClick: () => startLevelTrial(reqId) });
  } else {
    acts.push({ label: `Train ${reqLabel} →`, onClick: () => selectStage(reqId, true, false) });
    acts.push({ label: `⚡ Test Out (${reqLabel})`, onClick: () => startLevelTrial(reqId) });
  }
  acts.push({ label: 'Free Roam (Settings)', ghost: true, onClick: () => { state.drawerSubTab = 'settings'; openDrawer('stages'); } });
  showLevelUpBanner(
    `🔒 ${itemName} Locked`,
    `${spec.label} (1★) to unlock ${itemName} on the East End Pub Circuit!`,
    acts
  );
}

function promptTrialCallUp(lvlId) {
  const curSt = STAGES.find(s => s.id === lvlId);
  const rewardTxt = getStageUnlockReward(lvlId);
  const totalShots = LEVEL_TRIAL_TARGETS[lvlId] || 5;
  const hasBev = Boolean(state.flowBank && (state.flowBank.bevTokens || 0) > 0);
  const stProg = STAGE_STAMPS[lvlId] ? mastery.getStageStampProgress(lvlId) : null;
  const leadTxt = stProg
    ? `All ${stProg.totalStamps}/${stProg.totalStamps} Pub Stamps nailed!`
    : '8/8 Practice Pips nailed!';
  showLevelUpBanner(
    `🏆 ${curSt ? curSt.short : lvlId} — Pub Trial Ready!`,
    `${leadTxt} Step up for Trev's ${totalShots}-shot Pub Trial (hints off${hasBev ? ' · 🍸 Bev Shield active!' : ''}) to earn Brass Stars and unlock: ${rewardTxt}!`,
    [
      { label: `🏆 Take Pub Trial Now →`, onClick: () => startLevelTrial(lvlId) },
      { label: 'Keep Warming Up Here', ghost: true, onClick: () => {
        state.busy = false;
        setFeedback(`Warming up — hit 🏆 Take Trial anytime to unlock ${rewardTxt}!`, 'cue', {
          actionLabel: '🏆 Take Trial →',
          onAction: () => startLevelTrial(lvlId),
        });
        loadChallenge(nextChallengeForStage(lvlId));
      } },
    ]
  );
}

function startLevelTrial(levelId = state.stage, { jumpTarget = null } = {}) {
  if (levelId === 'CALIBRATION' || levelId === 'LEVEL_9') return;
  if (state.tutorialActive) stopTrevTutorial(null, { skipReload: true });
  if (state.clinicActive) stop3BeatClinic({ markSeen: true, restore: false });
  if (state.kevDemoActive) stopKevBoardDemo({ restoreChallenge: false });
  stopSpectatorMode();
  clearArcadeSubmodes();
  claimPlayerControl();
  elLevelUp.classList.remove('show');
  state.stage = levelId;
  state.inTrial = true;
  state.trialStep = 0;
  state.trialFails = 0;
  state.trialBevUsed = false;
  state.trialJumpTarget = jumpTarget || null;
  state.trialTotal = LEVEL_TRIAL_TARGETS[levelId] || 5;
  state.trialQueue = buildTrialQueue(levelId);
  const st = STAGES.find(s => s.id === levelId);
  const stStars = starsForDifficulty();
  const hasBevShield = Boolean(state.flowBank && (state.flowBank.bevTokens || 0) > 0);
  const jumpNote = jumpTarget ? ' (Jump-Ahead Test-Out!)' : '';
  trev.say(
    `Right then, sunshine — ${st.short} Pub Trial${jumpNote}! Hints are locked off, ${state.trialTotal} clean shots on ${currentProfile().label} earns ${stStars} Brass Star${stStars > 1 ? 's' : ''}! Let's av' it!`,
    { mood: 'toast', holdMs: 2800, forceOpen: true, speak: true, clipId: 'trev_trial_start' }
  );
  setFeedback(`PUB TRIAL LIVE (${state.trialTotal} shots · Hints OFF · Max 1 slip${hasBevShield ? ' · 🍸 Bev Shield Ready' : ''}) — Win ${formatStars(stStars)}!`, 'cue');
  loadChallenge(nextChallengeForStage(levelId));
}

function launchQuickMatch(gameMode = '301', rivalId = 'big_dave', format = 'single') {
  state.matchGame = gameMode;
  state.rivalId = resolveRivalId(rivalId);
  state.matchFormat = format === 'bo3' ? 'bo3' : 'single';
  ensureUnlockedMatchSelection();
  resetMatch501();
  selectStage('LEVEL_9', true, false);
}

function finishLevelTrial(passed) {
  const lvlId = state.stage;
  const jumpTarget = state.trialJumpTarget;
  state.inTrial = false;
  state.trialQueue = [];
  state.trialJumpTarget = null;
  state.trialBevUsed = false;
  const curSt = STAGES.find(s => s.id === lvlId);
  const idx = LEVEL_FLOW_ORDER.indexOf(lvlId);
  const nextId = jumpTarget || (idx >= 0 && idx < LEVEL_FLOW_ORDER.length - 1 ? LEVEL_FLOW_ORDER[idx + 1] : null);
  const nextSt = nextId ? STAGES.find(s => s.id === nextId) : null;

  if (passed) {
    const prevTotalStars = mastery.totalStars();
    const earned = starsForDifficulty();
    mastery.awardStars(lvlId, earned);
    if (jumpTarget) mastery.unlockStage(jumpTarget);
    state.postReadyReps[lvlId] = 0;
    state.postTrialSlipReps[lvlId] = -1;
    const newTotalStars = mastery.totalStars();
    mastery.data.promotedStages = mastery.data.promotedStages || {};
    mastery.data.promotedStages[lvlId] = true;
    mastery.data.xp = (mastery.data.xp || 0) + 60;
    mastery.save();
    audio.playCrowdRoar(1.2);
    state.zoneFlash = 1.0;
    spawnBurst(0, 0.25, 'gold');
    spawnCallout(jumpTarget ? `⚡ JUMPED AHEAD! ${formatStars(earned)}` : `TRIAL PASSED! ${formatStars(earned)}`, { center: true, style: 'big' });
    const debrief = buildLevelDebrief(lvlId);
    renderTrialDebriefSlate({ stageShort: curSt ? curSt.short : lvlId, stars: earned, ...debrief });
    const bevSpec = getDartSetSpec('bev_leopard');
    const bevReq = (bevSpec && bevSpec.starsNeeded) || 18;
    const unlockedBevDarts = prevTotalStars < bevReq && newTotalStars >= bevReq;
    const newlyUnlockedDarts = DART_SETS.filter(ds => !ds.unlockRivalId && ds.starsNeeded > 0 && prevTotalStars < ds.starsNeeded && newTotalStars >= ds.starsNeeded && ds.id !== 'bev_leopard');
    if (unlockedBevDarts) {
      trev.triggerBevCardiganUnlock();
    } else if (!trev.isAltHandoverActive()) {
      trev.sayDeck('pint', { mood: 'pint', holdMs: 9500, forceOpen: true, speak: true });
    }
    const acts = [];
    if (lvlId === 'LEVEL_4' && !jumpTarget) {
      acts.push({ label: '📝 Next: Chalker Shift I (301 Marker) →', onClick: () => startCareerChalkerShift('CHALKER_301') });
      acts.push({ label: '🎯 Play Unlocked 301 vs Big Dave!', ghost: true, onClick: () => launchQuickMatch('301', 'big_dave', 'single') });
    } else if (lvlId === 'LEVEL_8' && !jumpTarget) {
      acts.push({ label: '📝 Next: Chalker Shift II (League 501) →', onClick: () => startCareerChalkerShift('CHALKER_501') });
      acts.push({ label: '🏆 Ally Pally Finals vs "Razor" Rita!', onClick: () => launchQuickMatch('501', 'pub_shark', 'single') });
    } else {
      if (nextSt) acts.push({ label: jumpTarget ? `⚡ Jump to ${nextSt.short} →` : `Advance to ${nextSt.short} →`, onClick: () => selectStage(nextId, true) });
      // Mid-Career Real-Match Payoffs: use the skills you just learned in real pub legs right away!
      if (lvlId === 'LEVEL_5') {
        acts.push({ label: '🎯 Play Unlocked 301 DI vs Steady Eddie!', onClick: () => launchQuickMatch('301di', 'steady_eddie', 'single') });
      } else if (lvlId === 'LEVEL_6') {
        acts.push({ label: '🎯 Play Unlocked 501 vs Nervy Nigel!', onClick: () => launchQuickMatch('501', 'nervy_nigel', 'single') });
      } else if (lvlId === 'LEVEL_7') {
        acts.push({ label: "🎯 Challenge The Guv'nor (501)!", onClick: () => launchQuickMatch('501', 'treble_hunter', 'single') });
      }
    }
    if (debrief.needsWork && debrief.needsWork.length) {
      const bottleneckIds = debrief.needsWork.map(x => x.id).filter(Boolean);
      acts.push({
        label: `🎯 Attack Your Bottleneck (5 Arrows · 60s)`,
        ghost: true,
        onClick: () => startWeakSpotWarmUp({ mode: 'bottleneck', focusIds: bottleneckIds, returnStage: nextId || lvlId }),
      });
    }
    if (earned < 3) {
      const faster = (state.difficulty === 'relaxed' || state.difficulty === 'adaptive') ? 'league' : 'pro';
      acts.push({ label: `Try ${DIFFICULTY_PROFILES[faster].label} for ${starsForDifficulty(faster)}★`, ghost: true, onClick: () => { setDifficulty(faster, false); startLevelTrial(lvlId); } });
    }
    acts.push({ label: 'Keep Practicing Here', ghost: true, onClick: () => loadChallenge(nextChallengeForStage(lvlId)) });
    const paceSummary = (debrief.avgCallMs && debrief.paceGrade)
      ? ` · Pace: ${debrief.paceGrade.icon} ${(debrief.avgCallMs / 1000).toFixed(1)}s (${debrief.paceGrade.short})`
      : '';
    const fastSummary = debrief.fastest.length ? ` · Sharpest: ${debrief.fastest.slice(0, 2).map(x => `${x.label} (${x.detail})`).join(', ')}` : '';
    const stumperSummary = debrief.conqueredCount > 0 ? ` · 🏆 ${debrief.conqueredCount} stumper${debrief.conqueredCount > 1 ? 's' : ''} conquered!` : '';
    const weakSummary = debrief.needsWork.length ? ` · Drill next: ${debrief.needsWork.slice(0, 2).map(x => x.label).join(', ')}` : '';
    const unlockRewardNote = ` · 🔓 UNLOCKED: ${getStageUnlockReward(lvlId)}!`;
    const dartUnlockNote = unlockedBevDarts
      ? " · 🐆 UNLOCKED: Bev's Leopard-Print Flights (Armory)!"
      : newlyUnlockedDarts.length
        ? ` · 🎯 UNLOCKED DART SET: ${newlyUnlockedDarts.map(d => d.name).join(', ')} (Armory)!`
        : '';
    showLevelUpBanner(
      `${curSt.short} Trial Passed! ${formatStars(earned)}`,
      `Smashing darts! You earned ${formatStars(earned)} on ${currentProfile().label} (+60 XP)${unlockRewardNote}${paceSummary}${fastSummary}${stumperSummary}${weakSummary}${dartUnlockNote}`,
      acts
    );
  } else {
    state.postTrialSlipReps[lvlId] = 0;
    audio.playPubGroan();
    spawnCallout('TRIAL SLIP!', { center: true, style: 'warn' });
    trev.say("Unlucky off the wire, mate — two slips in the Trial. Warm up a couple more arrows and smash it next go!", {
      mood: 'wince', holdMs: 2600, forceOpen: true, speak: true, clipId: 'trial_fail',
    });
    setFeedback(`Trial ended (2 slips) — pips stay at 8/8! Hit 🏆 Retry Trial anytime for another crack.`, 'warn', {
      actionLabel: '🏆 Retry Trial →',
      onAction: () => startLevelTrial(lvlId),
    });
  }
  updateHudStats();
}

function resolveVenueMood() {
  const pref = state.venueMood || 'auto';
  if (pref !== 'auto' && VENUE_MOODS[pref]) return pref;
  if (state.stage === 'LEVEL_9') {
    const rid = resolveRivalId(state.rivalId);
    if (rid === 'pub_shark') return 'ally_pally';
    if (rid === 'treble_hunter' || rid === 'nervy_nigel' || state.matchGame === '301di') return 'league';
    return 'boozer';
  }
  if (state.stage === 'LEVEL_0' || state.stage === 'LEVEL_1' || state.stage === 'LEVEL_2') return 'sunday';
  if (state.inTrial) return 'league';
  return 'boozer';
}
function syncVenueMood() {
  if (typeof lightingRig !== 'undefined' && lightingRig && lightingRig.applyMood) {
    const mood = lightingRig.applyMood(resolveVenueMood());
    if (typeof document !== 'undefined' && document.body && mood) {
      document.body.dataset.venueMood = mood.id;
    }
    if (audio && audio.setVenueMood && mood) {
      audio.setVenueMood(mood.id);
    }
  }
}

function getCurrentStageStamp(stageId = state.stage) {
  if (!STAGE_STAMPS[stageId]) return null;
  const prog = mastery.getStageStampProgress(stageId);
  if (!prog || !prog.stamps.length) return null;
  const pinnedId = stageId === 'LEVEL_6' ? state.l6ActiveStampId : state.activeStampByStage[stageId];
  if (pinnedId) {
    const found = prog.stamps.find(s => s.id === pinnedId);
    if (found) return found;
  }
  return prog.stamps.find(s => s.id === prog.nextStampId) || prog.stamps[0];
}

function getCurrentL6Stamp() {
  return getCurrentStageStamp('LEVEL_6');
}

function launchStageStampDiscovery(stageId, stampId, { forceSlate = false, forceFlash = false } = {}) {
  // Optional 20s Treble Anchor Slate for Level 2 (T20=60 / T15=45 / T10=30 ± 3)
  if (stageId === 'LEVEL_2' || stampId === 'l2_trebles') {
    openFillSlateModal({
      stampId: 'l2_trebles',
      onComplete: () => {
        mastery.markStageSlateDone('LEVEL_2', 'l2_trebles');
        updateHudStats();
        renderProgressSlate();
        loadChallenge(nextChallengeForStage('LEVEL_2'));
      },
      onSkip: () => {
        mastery.markStageSlateDone('LEVEL_2', 'l2_trebles');
        updateHudStats();
        renderProgressSlate();
        loadChallenge(nextChallengeForStage('LEVEL_2'));
      },
      onClose: () => {
        mastery.markStageSlateDone('LEVEL_2', 'l2_trebles');
        updateHudStats();
        renderProgressSlate();
      },
    });
    return;
  }
  if (!STAGE_STAMPS[stageId]) return;
  const prog = mastery.getStageStampProgress(stageId);
  const sp = prog.stamps.find(s => s.id === stampId) || getCurrentStageStamp(stageId);
  if (!sp) return;
  if (stageId === 'LEVEL_6') state.l6ActiveStampId = sp.id;
  else state.activeStampByStage[stageId] = sp.id;
  if (!forceFlash && (forceSlate || !sp.slateDone)) {
    openFillSlateModal({
      stampId: sp.id,
      onComplete: ({ skipped } = {}) => {
        mastery.markStageSlateDone(stageId, sp.id);
        updateHudStats();
        renderProgressSlate();
        if (sp.hasFlash && !sp.flashDone && !skipped) {
          launchStageStampDiscovery(stageId, sp.id, { forceFlash: true });
        } else {
          loadChallenge(nextChallengeForStage(stageId));
        }
      },
      onSkip: () => {
        mastery.markStageSlateDone(stageId, sp.id);
        if (sp.hasFlash) mastery.markStageFlashDone(stageId, sp.id);
        updateHudStats();
        renderProgressSlate();
        loadChallenge(nextChallengeForStage(stageId));
      },
      onClose: () => {
        updateHudStats();
        renderProgressSlate();
      },
    });
    return;
  }
  if (forceFlash || (sp.hasFlash && !sp.flashDone)) {
    openCoasterFlashModal({
      stampId: sp.id,
      onComplete: () => {
        mastery.markStageFlashDone(stageId, sp.id);
        updateHudStats();
        renderProgressSlate();
        loadChallenge(nextChallengeForStage(stageId));
      },
      onSkip: () => {
        mastery.markStageFlashDone(stageId, sp.id);
        updateHudStats();
        renderProgressSlate();
        loadChallenge(nextChallengeForStage(stageId));
      },
      onClose: () => {
        updateHudStats();
        renderProgressSlate();
      },
    });
    return;
  }
  loadChallenge(nextChallengeForStage(stageId));
}

function launchLevel6StampDiscovery(stampId, opts = {}) {
  return launchStageStampDiscovery('LEVEL_6', stampId, opts);
}

function selectStageStamp(stageId, stampId, { autoLaunchDiscovery = true } = {}) {
  if (!STAGE_STAMPS[stageId] || !ALL_STAMP_BY_ID[stampId]) return;
  claimPlayerControl();
  clearArcadeSubmodes();
  state.inTrial = false;
  state.g44Exam = null;
  state.stage = stageId;
  if (stageId === 'LEVEL_6') state.l6ActiveStampId = stampId;
  else state.activeStampByStage[stageId] = stampId;
  updateHudStats();
  renderProgressSlate();
  const sp = getCurrentStageStamp(stageId);
  if (autoLaunchDiscovery && sp && (!sp.slateDone || (sp.hasFlash && !sp.flashDone))) {
    launchStageStampDiscovery(stageId, stampId);
  } else {
    loadChallenge(nextChallengeForStage(stageId));
    if (sp) setFeedback(`🍺 Working on ${sp.title} — ${sp.mantra}`, 'cue');
  }
}

function selectLevel6Stamp(stampId, opts = {}) {
  return selectStageStamp('LEVEL_6', stampId, opts);
}

function selectStage(stageId, startAsPlayer = true, forceBriefing = false, { keepArcade = false, forceUnlock = false } = {}) {
  if (startAsPlayer && !keepArcade && !forceUnlock && stageId !== 'CALIBRATION' && !mastery.isStageUnlocked(stageId)) {
    openLockedStageModal(stageId);
    return;
  }
  state.theaterCloseSeq++;
  if (state.tutorialActive) stopTrevTutorial(null, { skipReload: true });
  if (state.clinicActive) stop3BeatClinic({ markSeen: true, restore: false });
  if (state.kevDemoActive) stopKevBoardDemo({ restoreChallenge: false });
  stopSpectatorMode();
  cancelAimGauge();
  if (startAsPlayer) claimPlayerControl();
  dismissWelcome();
  trev.dismissBubble();
  elLevelUp.classList.remove('show');
  state.inIntroDemo = false;
  state.introDemo = null;
  if (elIntroSkipBtn) elIntroSkipBtn.classList.remove('visible');
  state.inTrial = false;
  state.trialQueue = [];
  state.trialJumpTarget = null;
  state.trialBevUsed = false;
  state.lastL3SubStage = null;
  state.lastSubStage = null;
  state.l3ThrowDone = false;
  if (!keepArcade) {
    clearArcadeSubmodes();
  } else {
    state.weakSpotMode = false;
    state.auditOnly = false;
  }
  state.stage = stageId;
  syncVenueMood();
  if (startAsPlayer && !keepArcade && LEVEL_FLOW_ORDER.includes(stageId)) {
    mastery.data.lastStage = stageId;
    mastery.save();
  }
  if (['LEVEL_3', 'LEVEL_4', 'LEVEL_5', 'LEVEL_6', 'LEVEL_7', 'LEVEL_8', 'LEVEL_9'].includes(stageId)) {
    trev.unlockCast('kev');
  }
  if (['LEVEL_5', 'LEVEL_6', 'LEVEL_7', 'LEVEL_8', 'LEVEL_9'].includes(stageId)) {
    trev.unlockCast('bev');
  }
  if (stageId === 'CALIBRATION') {
    state.calibQueue = [];
    state.calibIndex = 0;
    state.placement = createAdaptivePlacementState();
    state.calibStats = { ok: 0, total: 0, weakStages: new Set() };
  }
  if (stageId === 'LEVEL_4') resetLeg301(301);
  if (stageId === 'LEVEL_9') {
    ensureUnlockedMatchSelection();
    resetMatch501(false);
  }

  const seenIntro = Boolean(mastery.data.seenIntros && mastery.data.seenIntros[stageId]);
  const seenLesson = Boolean(mastery.data.seenLessons && mastery.data.seenLessons[stageId]);
  const hasIntroDemo = Boolean(getLevelIntroDemo(stageId));
  const hasTheaterLesson = Boolean(TREV_THEATER_LESSONS[stageId]);
  const isSpecialArcade = Boolean(state.fdiPairsOnly || state.fdiBridgesOnly || state.gauntlet170Mode || state.sectorComboTarget !== 'off');

  // Full-Screen Pub Family Level Explainer & Lesson Reminder on first visit to Levels 0–9 (1-click skippable!)
  if (startAsPlayer && hasTheaterLesson && !isSpecialArcade && (forceBriefing || !seenLesson)) {
    loadChallenge(nextChallengeForStage(stageId));
    openTrevTheater(stageId, {
      isReview: false,
      onGo: () => {
        mastery.data.seenLessons = mastery.data.seenLessons || {};
        mastery.data.seenLessons[stageId] = true;
        mastery.save();
        if (stageId === 'LEVEL_2' && !mastery.data.seenL2TrebleSlate) {
          launchStageStampDiscovery('LEVEL_2', 'l2_trebles');
          return;
        }
        if (STAGE_STAMPS[stageId]) {
          const curSp = getCurrentStageStamp(stageId);
          if (curSp && (!curSp.slateDone || (curSp.hasFlash && !curSp.flashDone))) {
            launchStageStampDiscovery(stageId, curSp.id);
            return;
          }
        }
        if (hasIntroDemo && !seenIntro) {
          startLevelIntro(stageId, { silentIntro: true });
        } else if (STAGE_BRIEFS[stageId]) {
          const briefTxt = stageId === 'LEVEL_9' ? STAGE_BRIEFS[stageId].replace('Big Dave', currentRival().name) : STAGE_BRIEFS[stageId];
          setFeedback(briefTxt, 'cue');
        }
      },
      onSkip: () => {
        mastery.data.seenLessons = mastery.data.seenLessons || {};
        mastery.data.seenLessons[stageId] = true;
        mastery.data.seenIntros = mastery.data.seenIntros || {};
        mastery.data.seenIntros[stageId] = true;
        mastery.save();
        state.inIntroDemo = false;
        state.introDemo = null;
        if (stageId === 'LEVEL_0') {
          mastery.unlockStage('LEVEL_1');
          selectStage('LEVEL_1', true, false);
          return;
        }
        if (STAGE_BRIEFS[stageId]) {
          const briefTxt = stageId === 'LEVEL_9' ? STAGE_BRIEFS[stageId].replace('Big Dave', currentRival().name) : STAGE_BRIEFS[stageId];
          setFeedback(`Lesson skipped — ${briefTxt}`, 'cue');
        }
      },
    });
    return;
  }

  const useInteractiveIntro = startAsPlayer && !forceBriefing && hasIntroDemo && !seenIntro && !isSpecialArcade && !STAGE_STAMPS[stageId];
  if (useInteractiveIntro) {
    startLevelIntro(stageId);
    return;
  }

  loadChallenge(nextChallengeForStage(stageId));
  if (startAsPlayer && stageId === 'LEVEL_2' && !isSpecialArcade && !state.inTrial && !mastery.data.seenL2TrebleSlate && mastery.getPips('LEVEL_2') === 0 && mastery.getStars('LEVEL_2') === 0) {
    launchStageStampDiscovery('LEVEL_2', 'l2_trebles');
    return;
  }
  if (startAsPlayer && STAGE_STAMPS[stageId] && !isSpecialArcade && !state.inTrial && !(state.g44Exam && state.g44Exam.active) && !state.auditOnly) {
    const curSp = getCurrentStageStamp(stageId);
    if (curSp && !curSp.stamped && (!curSp.slateDone || (curSp.hasFlash && !curSp.flashDone))) {
      launchStageStampDiscovery(stageId, curSp.id);
      return;
    }
  }
  if (STAGE_BRIEFS[stageId]) {
    const briefTxt = stageId === 'LEVEL_9' ? STAGE_BRIEFS[stageId].replace('Big Dave', currentRival().name) : STAGE_BRIEFS[stageId];
    setFeedback(briefTxt, 'cue');
  }
  if (startAsPlayer && (forceBriefing || (!hasIntroDemo && !hasTheaterLesson && !state.seenBriefings.has(stageId)))) {
    openStageBriefing(stageId);
  }
}

function updateHudStats() {
  const streak = state.chalkerMatch ? (state.chalkerMatch.sharpStreak || 0) : (mastery.data.streak || 0);
  const fMult = state.chalkerMatch
    ? (streak >= 8 ? 4 : streak >= 5 ? 3 : streak >= 3 ? 2 : 1)
    : mastery.flowMultiplier();
  elFlowVal.textContent = String(streak);
  elFlowPlate.classList.toggle('hot', fMult >= 2);
  renderFlowBarUI();
  if (elPromptPlate) elPromptPlate.classList.toggle('on-fire', fMult >= 3);
  if (fMult >= 2) {
    elMultPill.textContent = fMult >= 4 ? '×4 🔥' : fMult === 3 ? '×3 🔥' : '×2';
    elMultPill.className = 'mult-pill show' + (fMult >= 3 ? ' fire' : '');
  } else {
    elMultPill.className = 'mult-pill';
  }
  const avg = mastery.avgMs();
  if (elAvgMs) elAvgMs.textContent = avg ? (avg / 1000).toFixed(2) + 's' : '—';
  const rk = mastery.getRank();
  if (elRankPill) elRankPill.textContent = rk.cur.title;
  const prof = currentProfile();
  const paceLabel = state.difficulty === 'adaptive'
    ? `Pace: Auto ${effectiveTimerMult(state.stage).toFixed(1)}×`
    : `Pace: ${prof.short}`;
  if (elPaceBtn) elPaceBtn.textContent = paceLabel;
  if (elDrawerPaceBtn) elDrawerPaceBtn.textContent = `⏱ ${paceLabel}`;
  const st = STAGES.find(s => s.id === state.stage);
  const stars = mastery.getStars(state.stage);
  const starTxt = stars > 0 ? ` ${formatStars(stars)}` : '';
  document.body.classList.toggle('stage-basics-0', state.stage === 'LEVEL_0' && !state.extraChallenge);
  const gm = matchGameMeta();
  const extraLbl = state.clinicActive
    ? `🎯 ${state.clinicUseOche ? 'Oche Clinic' : '3-Beat Clinic'} (${Math.min(4, state.clinicIdx + 1)}/4)`
    : state.chalkerMatch
    ? (state.chalkerMatch.careerShiftId === 'CHALKER_301'
        ? '📝 Chalker Shift I (301)'
        : state.chalkerMatch.careerShiftId === 'CHALKER_501'
          ? '📝 Chalker Shift II (501)'
          : `📝 On the Chalks (${state.chalkerMatch.game})`)
    : state.dailyRun
    ? `🗓️ Daily #${state.dailyRun.dayNumber}`
    : state.extraChallenge
      ? (state.extraChallenge.id === 'bobs27' ? "🎯 Bob's 27" : state.extraChallenge.id === 'catch40' ? '🎯 Catch 40' : state.extraChallenge.id === 'pro_ev' ? '📊 Pro EV Masterclass' : '🔥 121 Climb')
      : null;
  elStageLabel.textContent = extraLbl
    ? extraLbl
    : state.weakSpotMode
      ? (state.warmUpRun
          ? `${state.warmUpRun.mode === 'first_pint' ? '🍺 First Pint' : '🎯 Bottleneck'} (${Math.min(state.warmUpRun.total, state.warmUpRun.done + 1)}/${state.warmUpRun.total})`
          : '🎯 Weak-Spot Warm-Up')
      : state.auditOnly
        ? '🛡️ 5-Treble Trap Audit'
        : state.stage === 'LEVEL_9'
          ? `Match Night · ${gm.label}${starTxt}`
          : st ? `${st.short}${starTxt}` : state.stage;
  if (elGhostPill) {
    const showGhostTag = Boolean(state.spectator.active || state.ghostMode || state.tutorialActive);
    elGhostPill.classList.toggle('visible', showGhostTag);
    elGhostPill.textContent = state.spectator.active ? 'Bot vs Bot' : state.tutorialActive ? 'Tutorial' : 'Demo · Play';
    elGhostPill.classList.toggle('active-player', !state.ghostMode);
  }
  const dartPips = elDartIcons.querySelectorAll('.dart-pip');
  dartPips.forEach((p, idx) => p.classList.toggle('spent', idx >= state.dartsLeft));
  if (typeof renderHandDarts === 'function') renderHandDarts();
  if (typeof renderRecordsPlaque === 'function') renderRecordsPlaque();
  if (elMFinishPill) {
    const showMFinish = !state.clinicActive && !state.ghostMode && !state.inTrial && (state.stage === 'LEVEL_5' || state.stage === 'LEVEL_6' || state.stage === 'LEVEL_7' || state.stage === 'LEVEL_8');
    elMFinishPill.classList.toggle('visible', showMFinish);
    elMFinishPill.classList.toggle('on', !!state.matchFinishThrow);
    elMFinishPill.textContent = state.matchFinishThrow ? '🎯 Throw Finish: ON' : '🎯 Throw Finish: Off';
  }
  if (elG44ChartPill) {
    const canShowModePill = !state.clinicActive && !state.inTrial && !state.ghostMode && !state.spectator.active && !state.dailyRun && !state.chalkerMatch && !state.weakSpotMode && !state.gauntlet170Mode && !state.auditOnly;
    const isL6Pill = canShowModePill && state.stage === 'LEVEL_6';
    const isStampPill = canShowModePill && Boolean(STAGE_STAMPS[state.stage]) && state.stage !== 'LEVEL_6';
    const isL2Pill = canShowModePill && state.stage === 'LEVEL_2';
    const showPill = isL6Pill || isStampPill || isL2Pill;
    elG44ChartPill.classList.toggle('visible', showPill);
    if (isL6Pill) {
      const sum = getGolden44Summary(mastery);
      elG44ChartPill.textContent = `🗺️ ${sum.cold}/44 Chart`;
      elG44ChartPill.title = 'Open the interactive Golden 44 Wall Chart, Slate, Coaster Flash & Full-44 Exam';
    } else if (isStampPill) {
      const stProg = mastery.getStageStampProgress(state.stage);
      elG44ChartPill.textContent = `🍺 ${stProg.stampsEarned}/${stProg.totalStamps} Stamps`;
      elG44ChartPill.title = 'Open Pub Stamps Hub — replay any Stamp’s Fill-the-Slate, Coaster Flash, or switch Stamp';
    } else if (isL2Pill) {
      elG44ChartPill.textContent = '✍️ Treble Anchors';
      elG44ChartPill.title = 'Open the 20s Treble Anchor Ladder (60 · 45 · 30 ± 3)';
    }
  }
  if (elComboExitBtn) {
    const showComboExit = Boolean(state.clinicActive)
      || (state.stage === 'LEVEL_3' && state.sectorComboTarget !== 'off' && !state.inTrial && !state.ghostMode && !state.spectator.active)
      || Boolean(state.g44Exam && state.g44Exam.active);
    elComboExitBtn.classList.toggle('visible', showComboExit);
    if (showComboExit) {
      if (state.clinicActive) {
        elComboExitBtn.textContent = `Exit ${state.clinicUseOche ? 'Oche Clinic' : '3-Beat Clinic'} (${Math.min(4, state.clinicIdx + 1)}/4) ×`;
      } else if (state.g44Exam && state.g44Exam.active) {
        elComboExitBtn.textContent = `Exit 44 Exam (${state.g44Exam.index}/${state.g44Exam.total}) ×`;
      } else {
        const cName = state.sectorComboTarget === 'switch' ? '20→18' : state.sectorComboTarget === 'random' ? 'Rnd' : `T${state.sectorComboTarget}`;
        elComboExitBtn.textContent = `Exit ${cName} Drill ×`;
      }
    }
  }

  // Render Practice Pips / Pub Trial / 501 Scoreboard Bar (responsive deduplication: hidden on desktop during normal practice because Right Slate shows 8 pips diegetically!)
  if (elPipRow) {
    elPipRow.classList.remove('trial-ready', 'force-show', 'mobile-dup');
  }
  if (state.clinicActive) {
    elPipRow.style.display = 'flex';
    elPipRow.classList.add('force-show');
    elTrialBtn.style.display = 'none';
    const doneCount = (state.clinicResults || []).filter(Boolean).length;
    elPipDots.innerHTML = Array.from({ length: 4 }, (_, i) =>
      `<span class="pip-dot ${i < doneCount ? 'trial' : i === state.clinicIdx ? 'filled' : ''}"></span>`
    ).join('');
    elPipLabel.textContent = `3-BEAT CLINIC ${Math.min(4, state.clinicIdx + 1)}/4`;
  } else if (state.spectator.active) {
    elPipRow.style.display = 'flex';
    elPipRow.classList.add('force-show');
    elTrialBtn.style.display = 'none';
    const bA = BOT_PROFILES[state.spectator.botA];
    const bB = BOT_PROFILES[state.spectator.botB];
    elPipDots.innerHTML = '';
    elPipLabel.textContent = `${bA.short} ${state.spectator.scores[0]} vs ${bB.short} ${state.spectator.scores[1]}`;
  } else if (state.dailyRun) {
    elPipRow.style.display = 'flex';
    elPipRow.classList.add('force-show');
    elTrialBtn.style.display = 'none';
    const dr = state.dailyRun;
    elPipDots.innerHTML = Array.from({ length: dr.total }, (_, i) => {
      const t = dr.tiles[i];
      const cls = t ? `daily-${t}` : '';
      return `<span class="pip-dot ${cls}"></span>`;
    }).join('');
    elPipLabel.textContent = `DAILY #${dr.dayNumber} · ${Math.min(dr.total, dr.index + 1)}/${dr.total}`;
  } else if (state.extraChallenge) {
    elPipRow.style.display = 'flex';
    elPipRow.classList.add('force-show');
    elTrialBtn.style.display = 'none';
    elPipDots.innerHTML = '';
    const ec = state.extraChallenge;
    elPipLabel.textContent = ec.id === 'bobs27'
      ? `BOB'S 27 · ${ec.st.score}pt`
      : ec.id === 'catch40'
        ? `CATCH 40 · ${ec.st.points}pt`
        : ec.id === 'pro_ev'
          ? `PRO EV · ${ec.st.points}/${ec.st.maxPoints}pt`
          : `121 CLIMB · TARGET ${ec.st.target}`;
  } else if (state.stage === 'CALIBRATION') {
    elPipRow.style.display = 'flex';
    elPipRow.classList.add('force-show');
    elTrialBtn.style.display = 'none';
    const pl = state.placement || createAdaptivePlacementState();
    elPipDots.innerHTML = Array.from({ length: 9 }, (_, i) => {
      const cls = pl.passed[i] ? 'trial' : (pl.failed[i] > 0) ? 'daily-red' : (i === pl.currentRung ? 'filled' : '');
      return `<span class="pip-dot ${cls}"></span>`;
    }).join('');
    elPipLabel.textContent = `CHECK · LVL ${pl.currentRung} (#${pl.shotsTaken + 1})`;
  } else if (state.chalkerMatch) {
    elPipRow.style.display = 'flex';
    elPipRow.classList.add('force-show', 'mobile-dup');
    elTrialBtn.style.display = 'none';
    const cm = state.chalkerMatch;
    const rvA = BOT_PROFILES[cm.rivalAId] || BOT_PROFILES.big_dave;
    const rvB = BOT_PROFILES[cm.rivalBId] || BOT_PROFILES.pub_shark;
    elPipDots.innerHTML = '';
    elPipLabel.textContent = `${rvA.short.toUpperCase()} ${cm.scoreA} · ${rvB.short.toUpperCase()} ${cm.scoreB} · PAT ${cm.patience}/${cm.maxPatience}`;
  } else if (state.stage === 'LEVEL_9') {
    elPipRow.style.display = 'flex';
    elPipRow.classList.add('force-show', 'mobile-dup');
    elTrialBtn.style.display = 'none';
    const m = state.match501;
    const rv = currentRival();
    const iqPct = m.auditTotal ? Math.round((m.auditGood / m.auditTotal) * 100) : 100;
    const iqGrade = iqPct >= 90 ? 'S' : iqPct >= 75 ? 'A' : iqPct >= 55 ? 'B' : 'C';
    const bo3Tag = state.matchFormat === 'bo3' ? `L${m.legsYou}-${m.legsRival} · ` : '';
    elPipDots.innerHTML = '';
    elPipLabel.textContent = `${bo3Tag}YOU ${m.playerScore} · ${rv.short} ${m.rivalScore} · IQ ${m.auditTotal ? iqGrade : '—'}`;
  } else if (state.inTrial) {
    elPipRow.style.display = 'flex';
    elPipRow.classList.add('force-show');
    elTrialBtn.style.display = 'none';
    elPipDots.innerHTML = Array.from({ length: state.trialTotal }, (_, i) =>
      `<span class="pip-dot ${i < state.trialStep ? 'trial' : ''}"></span>`
    ).join('');
    elPipLabel.textContent = `TRIAL ${state.trialStep}/${state.trialTotal}`;
  } else if (STAGE_STAMPS[state.stage] && !state.weakSpotMode && !(state.stage === 'LEVEL_6' && (state.fdiPairsOnly || (state.g44Exam && state.g44Exam.active))) && !(state.stage === 'LEVEL_7' && state.gauntlet170Mode) && !(state.stage === 'LEVEL_8' && state.auditOnly)) {
    elPipRow.style.display = 'flex';
    const stProg = mastery.getStageStampProgress(state.stage);
    const curSp = getCurrentStageStamp(state.stage);
    elPipDots.innerHTML = stProg.stamps.map(sp => {
      const cls = sp.stamped ? 'filled' : (curSp && sp.id === curSp.id && !stProg.trialUnlocked ? 'stamp-cur' : '');
      return `<span class="pip-dot stamp-dot ${cls}" title="${sp.short}: ${sp.stamped ? 'Stamped ✓' : `${sp.doneReps}/${sp.targetReps} cold`}"></span>`;
    }).join('');
    const ready = stProg.trialUnlocked;
    const needsFirstClear = ready && stars === 0;
    const trialShotN = LEVEL_TRIAL_TARGETS[state.stage] || 6;
    const curIdx = LEVEL_FLOW_ORDER.indexOf(state.stage);
    const nextNum = (curIdx >= 0 && curIdx < 9) ? (curIdx + 1) : null;
    elPipRow.classList.toggle('trial-ready', ready);
    elPipLabel.textContent = ready
      ? (stars > 0 ? (mastery.isStagePlaced(state.stage) ? 'Placed · Retry' : `${trialShotN}-Shot Ready`) : `${stProg.totalStamps}/${stProg.totalStamps} Stamps!`)
      : `${stProg.stampsEarned}/${stProg.totalStamps} · ${curSp.short} (${curSp.doneReps}/${curSp.targetReps})`;
    elTrialBtn.style.display = ready ? 'inline-block' : 'none';
    elTrialBtn.classList.toggle('urgent-nudge', needsFirstClear);
    elTrialBtn.textContent = stars > 0
      ? `Retry ${trialShotN}-Shot →`
      : (window.innerWidth > 900 && nextNum !== null ? `🏆 ${trialShotN}-Shot Trial → L${nextNum}` : `🏆 ${trialShotN}-Shot Trial →`);
  } else {
    elPipRow.style.display = 'flex';
    const pips = mastery.getPips(state.stage);
    elPipDots.innerHTML = Array.from({ length: PRACTICE_PIPS_NEEDED }, (_, i) =>
      `<span class="pip-dot ${i < pips ? 'filled' : ''}"></span>`
    ).join('');
    const ready = pips >= PRACTICE_PIPS_NEEDED;
    const needsFirstClear = ready && stars === 0;
    const curIdx = LEVEL_FLOW_ORDER.indexOf(state.stage);
    const nextNum = (curIdx >= 0 && curIdx < 9) ? (curIdx + 1) : null;
    elPipRow.classList.toggle('trial-ready', ready);
    elPipLabel.textContent = ready ? (stars > 0 ? (mastery.isStagePlaced(state.stage) ? 'Placed · Retry' : 'Trial Ready') : '8/8 Ready!') : `${pips}/${PRACTICE_PIPS_NEEDED} Pips`;
    elTrialBtn.style.display = ready ? 'inline-block' : 'none';
    elTrialBtn.classList.toggle('urgent-nudge', needsFirstClear);
    elTrialBtn.textContent = stars > 0
      ? 'Retry Trial →'
      : (window.innerWidth > 900 && nextNum !== null ? `🏆 Trial → L${nextNum}` : '🏆 Take Trial →');
  }
  updateRelockPill();
  syncSectorComboUI();
}

const elSectorComboBar = document.getElementById('sector-combo-bar');
const elScThrowRow = document.getElementById('sc-throw-row');
function syncSectorComboUI() {
  if (!elSectorComboBar) return;
  const show = state.stage === 'LEVEL_3' && !state.ghostMode && !state.inTrial && !state.weakSpotMode && !state.spectator.active;
  elSectorComboBar.classList.toggle('visible', show);
  if (!show) return;
  elSectorComboBar.querySelectorAll('.sc-pill').forEach(b => {
    b.classList.toggle('active', String(state.sectorComboTarget) === String(b.dataset.sct));
  });
  const activeCombo = state.sectorComboTarget !== 'off';
  if (elScThrowRow) {
    elScThrowRow.classList.toggle('visible', activeCombo);
    elScThrowRow.querySelectorAll('.sc-mode-btn').forEach(b => {
      b.classList.toggle('active', state.sectorComboThrowMode === b.dataset.scm);
    });
  }
}
if (elSectorComboBar) {
  elSectorComboBar.querySelectorAll('.sc-pill').forEach(btn => {
    btn.addEventListener('click', () => {
      btn.blur();
      claimPlayerControl();
      const v = btn.dataset.sct;
      state.sectorComboTarget = (v === 'off' || v === 'random' || v === 'switch') ? v : parseInt(v, 10);
      state.inIntroDemo = false;
      state.introDemo = null;
      if (elIntroSkipBtn) elIntroSkipBtn.classList.remove('visible');
      syncSectorComboUI();
      loadChallenge(nextChallengeForStage('LEVEL_3'));
    });
  });
}
if (elScThrowRow) {
  elScThrowRow.querySelectorAll('.sc-mode-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      btn.blur();
      claimPlayerControl();
      state.sectorComboThrowMode = btn.dataset.scm === 'throw' ? 'throw' : 'machine';
      syncSectorComboUI();
      loadChallenge(nextChallengeForStage('LEVEL_3'));
    });
  });
}

function getChalkAssistSpec() {
  if (state.kevDemoActive || state.tutorialActive) return null;
  const ch = state.challenge;
  if (!ch || state.inTrial || state.hintMode === 'blind') return null;
  if (ch.kind === 'marking' || (ch.kind === 'sector_combo' && ch.phase === 'call') || ((ch.kind === 'countdown301' || ch.kind === 'match501' || ch.kind === 'chalker') && (ch.phase === 'chalk_visit' || ch.phase === 'mark_rival'))) {
    if (ch.kind === 'marking' && ch.twoStep) return null;
    const darts = ch.kind === 'marking' ? ch.item?.darts
      : ch.kind === 'sector_combo' ? ch.darts
      : (ch.phase === 'mark_rival' ? ch.rivalVisitDarts : (ch.scoringDarts || ch.darts));
    if (!darts || darts.length !== 3) return null;
    const snap = buildCroupierSnap(darts);
    return {
      mode: 'snap',
      btnLabel: ch.snappedPair ? `✓ ${snap.shapeTag}` : 'Snap Known Pair [Tab]',
      used: !!ch.snappedPair,
      readout: ch.snappedPair ? snap.snapPrompt : '',
      snap,
    };
  }
  if (ch.kind === 'match501' && ch.phase === 'oche_prep' && ch.ochePrep) {
    const p = ch.ochePrep;
    const last2 = String(p.score % 100).padStart(2, '0');
    return {
      mode: 'prep_cue',
      btnLabel: ch.hopped ? `✓ ${p.formulaName}` : `Show ${p.formulaName} [Tab]`,
      used: !!ch.hopped,
      readout: ch.hopped ? `${last2} + ${p.addConst} = ?` : `Add +${p.addConst} to ${last2}!`,
      prep: p,
    };
  }
  if ((ch.kind === 'countdown301' || ch.kind === 'match501' || ch.kind === 'chalker') && ch.phase === 'chalk_rem') {
    if (ch.bridgeSteps && ch.bridgeSteps.length === 3) return null;
    const chunk = buildSubtractionChunk(ch.startScore, ch.visitTotal);
    if (!chunk.canHop) return null;
    return {
      mode: 'hop',
      btnLabel: ch.hopped ? `✓ Hopped -${chunk.hopChunk}` : `${chunk.hopLabel} [Tab]`,
      used: !!ch.hopped,
      readout: ch.hopped ? chunk.hopPrompt : `${chunk.tag} · tap to hop!`,
      chunk,
    };
  }
  if (ch.kind === 'match501' && ch.phase === 'miss_check') {
    const sv = bedValue(ch.missSingle);
    const chunk = buildSubtractionChunk(ch.missPromptFrom, sv);
    if (!chunk.canHop) return null;
    return {
      mode: 'hop_miss',
      btnLabel: ch.hopped ? `✓ Hopped -${chunk.hopChunk}` : `${chunk.hopLabel} [Tab]`,
      used: !!ch.hopped,
      readout: ch.hopped ? chunk.hopPrompt : `${chunk.tag} · tap to hop!`,
      chunk,
    };
  }
  if (ch.kind === 'gauntlet170' && ch.phase === 'miss_check' && ch.afterOpen) {
    const a = ch.afterOpen;
    const chunk = buildSubtractionChunk(a.rem1, a.miss2Val);
    if (!chunk.canHop) return null;
    return {
      mode: 'hop_g170',
      btnLabel: ch.hopped ? `✓ Hopped -${chunk.hopChunk}` : `${chunk.hopLabel} [Tab]`,
      used: !!ch.hopped,
      readout: ch.hopped ? chunk.hopPrompt : `${chunk.tag} · tap to hop!`,
      chunk,
    };
  }
  if (ch.kind === 'miss_rule' && ch.item) {
    const sv = bedValue(ch.item.landed);
    const chunk = buildSubtractionChunk(ch.item.score, sv);
    if (!chunk.canHop) return null;
    return {
      mode: 'hop_mr',
      btnLabel: ch.hopped ? `✓ Hopped -${chunk.hopChunk}` : `${chunk.hopLabel} [Tab]`,
      used: !!ch.hopped,
      readout: ch.hopped ? chunk.hopPrompt : `${chunk.tag} · tap to hop!`,
      chunk,
    };
  }
  if (ch.missPrompt && ch.item) {
    const sv = bedValue('S' + ch.item.route[0].slice(1));
    const chunk = buildSubtractionChunk(ch.item.score, sv);
    if (!chunk.canHop) return null;
    return {
      mode: 'hop_g44',
      btnLabel: ch.hopped ? `✓ Hopped -${chunk.hopChunk}` : `${chunk.hopLabel} [Tab]`,
      used: !!ch.hopped,
      readout: ch.hopped ? chunk.hopPrompt : `${chunk.tag} · tap to hop!`,
      chunk,
    };
  }
  return null;
}

function syncChalkAssistUI() {
  if (!elChalkAssist) return;
  const spec = elNumpad.classList.contains('visible') ? getChalkAssistSpec() : null;
  if (!spec) {
    elChalkAssist.classList.remove('visible');
    return;
  }
  elChalkAssist.classList.add('visible');
  const adjLabel = adaptCopyForInput(spec.btnLabel);
  if (elChalkAssistBtn.textContent !== adjLabel && document.activeElement === elChalkAssistBtn) {
    elChalkAssistBtn.blur();
  }
  elChalkAssistBtn.textContent = adjLabel;
  elChalkAssistBtn.classList.toggle('used', !!spec.used);
  if (spec.readout) {
    elChalkAssistOut.textContent = adaptCopyForInput(spec.readout);
    elChalkAssistOut.classList.add('visible');
  } else {
    elChalkAssistOut.textContent = '';
    elChalkAssistOut.classList.remove('visible');
  }
}

function triggerChalkAssist() {
  const ch = state.challenge;
  const spec = getChalkAssistSpec();
  if (!ch || !spec) return;
  claimPlayerControl();
  if (!audio.ctx) { audio.unlock(); syncSoundPillUI(); }
  ch.usedMethodAssist = true;

  if (spec.mode === 'snap') {
    ch.snappedPair = true;
    const snap = spec.snap;
    audio.playBeatLock('green');
    const coords = ch.phase === 'mark_rival' ? ch.rivalDartCoords : ch.dartCoords;
    if (coords && coords.length === 3) {
      const rings = coords.map((dc, idx) => ({
        x: dc.x, y: dc.y, color: idx === snap.oddIdx ? 0x7ba3c4 : 0xffe082,
      }));
      const numRings = ch.kind === 'sector_combo'
        ? (ch.isSwitch && ch.route
            ? ch.route.map((s, i) => ({ sector: s, color: i === 0 ? 0xffd76a : i === 1 ? 0xf3a85b : 0x8cc9f0, opacity: 0.90, pulse: i === 0 }))
            : [{ sector: ch.targetSector, color: 0xffd76a, opacity: 0.96, pulse: true }])
        : [];
      showBoardOverlays({ groupRings: rings, numberRings: numRings });
    }
    const snapDarts = ch.kind === 'marking' ? ch.item?.darts : ch.kind === 'sector_combo' ? ch.darts : (ch.phase === 'mark_rival' ? ch.rivalVisitDarts : ch.darts);
    setVisitDartReadout(snapDarts || [], coords || [], { anchorIdx: snap.groupIdx, oddIdx: snap.oddIdx });
    setFeedback(`Croupier Snap (${snap.shapeTag}): ${snap.snapPrompt} = ?`, 'cue');
    if (ch.kind === 'countdown301') {
      draw301Slate({ startOverride: ch.startScore, pending: { scored: '?', rem: '…' }, footer: snap.snapPrompt, footer2: `${snap.shapeTag} — add the 3rd dart!` });
    } else if (ch.kind === 'match501' && ch.phase === 'mark_rival') {
      draw501Slate({ pendingRight: { scored: '?', rem: '…' }, footer: snap.snapPrompt, footer2: `${snap.shapeTag} — call ${currentRival().short}'s visit!` });
    } else if (ch.kind === 'match501') {
      draw501Slate({ pendingLeft: { scored: '?', rem: '…' }, footer: snap.snapPrompt, footer2: `${snap.shapeTag} — add the 3rd dart!` });
    } else if (ch.kind === 'chalker') {
      drawChalkerSlate({ pending: { scored: '?', rem: '…' }, footer: snap.snapPrompt, footer2: `${snap.shapeTag} — add ${ch.rivalShort}'s 3rd dart!` });
    }
    syncChalkAssistUI();
    renderNumpadDisplay();
    return;
  }

  if (spec.mode === 'prep_cue') {
    ch.hopped = true;
    const p = spec.prep;
    const last2 = String(p.score % 100).padStart(2, '0');
    audio.playChalk();
    elScoreBig.textContent = `${last2} + ${p.addConst}`;
    setFeedback(`Oche Prep (${p.formulaName}): add +${p.addConst} onto ${last2} to reveal your 2-dart finish!`, 'cue');
    draw501Slate({ footer: `OCHE PREP: ${p.score} -> ${p.openBed}`, footer2: `${p.formulaName}: ${last2} + ${p.addConst} = ?` });
    syncChalkAssistUI();
    renderNumpadDisplay();
    return;
  }

  // Tactile Chunk Hop (-100, -60, -20, -10) -> slides the score cleanly on screen!
  ch.hopped = true;
  const c = spec.chunk;
  audio.playChalk();
  elScoreBig.textContent = `${c.hopMid} ${c.adjustText}`;
  elPromptTask.textContent = `Hopped -${c.hopChunk} to ${c.hopMid}! Now ${c.hopPrompt} & press CALL!`;
  setFeedback(`Chunk Hop (${c.tag}): -${c.hopChunk} -> ${c.hopMid}, now ${c.adjustText}!`, 'cue');
  if (spec.mode === 'hop' && ch.kind === 'countdown301') {
    draw301Slate({ startOverride: ch.startScore, pending: { scored: ch.visitTotal, rem: '?' }, footer: `${ch.startScore} -> ${c.hopMid} (${c.adjustText})`, footer2: c.hopPrompt });
  } else if (spec.mode === 'hop' && ch.kind === 'match501') {
    draw501Slate({ pendingLeft: { scored: ch.visitTotal, rem: '?' }, footer: `${ch.startScore} -> ${c.hopMid} (${c.adjustText})`, footer2: c.hopPrompt });
  } else if (spec.mode === 'hop' && ch.kind === 'chalker') {
    drawChalkerSlate({ pending: { scored: ch.visitTotal, rem: '?' }, footer: `${ch.startScore} -> ${c.hopMid} (${c.adjustText})`, footer2: c.hopPrompt });
  } else if (spec.mode === 'hop_miss' && ch.kind === 'match501') {
    draw501Slate({ pendingLeft: { scored: bedValue(ch.missSingle), rem: '?' }, footer: `${ch.missPromptFrom} -> ${c.hopMid} (${c.adjustText})`, footer2: c.hopPrompt });
  } else if (spec.mode === 'hop_g170' && ch.kind === 'gauntlet170') {
    renderChalkboard({ header: '170 DOWN · MISS RULE', big: `${c.hopMid} ${c.adjustText}`, sub: `Hopped -${c.hopChunk} from ${ch.afterOpen.rem1}`, lines: [c.hopPrompt] });
  } else if (spec.mode === 'hop_mr' && ch.kind === 'miss_rule') {
    renderChalkboard({ header: 'MISS RULE · HOPPED', big: `${c.hopMid} ${c.adjustText}`, sub: `Hopped -${c.hopChunk} from ${ch.item.score}`, lines: [c.hopPrompt] });
  } else if (spec.mode === 'hop_g44') {
    renderChalkboard({ header: 'MISS RULE · HOPPED', big: `${c.hopMid} ${c.adjustText}`, sub: `Hopped -${c.hopChunk} from ${ch.item.score}`, lines: [c.hopPrompt] });
  }
  syncChalkAssistUI();
  renderNumpadDisplay();
}

function getExpectedNumericAnswer(ch = state.challenge) {
  if (state.kevDemoActive && state.kevDemo && state.kevDemo.inPractice && state.kevDemo.demo?.practice?.mode === 'numpad') {
    const step = getActiveKevNumStep(state.kevDemo);
    return step ? step.expected : state.kevDemo.demo.practice.expected;
  }
  if (state.tutorialActive && state.tutorialStep && state.tutorialStep.mode === 'numpad') {
    return state.tutorialStep.expected;
  }
  if (!ch) return null;
  if (ch.kind === 'double_val' || ch.kind === 'treble_val') return ch.val;
  if (ch.kind === 'miss_rule' && ch.item) return ch.item.answer;
  if (ch.missPrompt) return ch.missAns;
  if (ch.kind === 'gauntlet170' && ch.phase === 'miss_check' && ch.afterOpen) return ch.afterOpen.miss2Rem;
  if (ch.kind === 'marking' && ch.item) {
    if (ch.twoStep && ch.markingStep === 'pair' && ch.pairInfo) return ch.pairInfo.pairSum;
    return ch.item.total;
  }
  if (ch.kind === 'sector_combo' && ch.phase === 'call') return ch.total;
  if (ch.kind === 'countdown301') {
    if (ch.phase === 'chalk_visit') return ch.visitTotal;
    if (ch.phase === 'chalk_rem') {
      if (ch.bridgeSteps && ch.bridgeSteps[ch.subPart || 0]) return ch.bridgeSteps[ch.subPart || 0].expected;
      return ch.expectedRem;
    }
  }
  if (ch.kind === 'match501') {
    if (ch.phase === 'mark_rival') return ch.rivalExpected;
    if (ch.phase === 'oche_prep' && ch.ochePrep) return ch.ochePrep.answer;
    if (ch.phase === 'miss_check') return ch.missExpected;
    if (ch.phase === 'chalk_visit') return ch.visitTotal;
    if (ch.phase === 'chalk_rem') return ch.expectedRem;
  }
  if (ch.kind === 'chalker') {
    if (ch.phase === 'chalk_visit') return ch.busted ? null : ch.visitTotal;
    if (ch.phase === 'chalk_rem') return ch.expectedRem;
  }
  return null;
}

function getNumpadEquationPrefix(ch = state.challenge) {
  if (state.kevDemoActive && state.kevDemo && state.kevDemo.inPractice && state.kevDemo.demo?.practice?.mode === 'numpad') {
    const step = getActiveKevNumStep(state.kevDemo);
    return (step && step.eqLabel) || state.kevDemo.demo.practice.eqLabel || '';
  }
  if (state.tutorialActive && state.tutorialStep && state.tutorialStep.mode === 'numpad') {
    return `${state.tutorialStep.targetBed} (3 × 20) =`;
  }
  if (!ch) return '';
  if (ch.kind === 'double_val' || ch.kind === 'treble_val') return `${ch.target} =`;
  if (ch.kind === 'miss_rule' && ch.item) {
    const sv = bedValue(ch.item.landed);
    if (ch.hopped) {
      const c = buildSubtractionChunk(ch.item.score, sv);
      if (c.canHop) return `${c.hopMid} ${c.adjustText} =`;
    }
    return `${ch.item.score} − ${sv} =`;
  }
  if (ch.missPrompt && ch.item) {
    const sv = bedValue('S' + ch.item.route[0].slice(1));
    if (ch.hopped) {
      const c = buildSubtractionChunk(ch.item.score, sv);
      if (c.canHop) return `${c.hopMid} ${c.adjustText} =`;
    }
    return `${ch.item.score} − ${sv} =`;
  }
  if (ch.kind === 'gauntlet170' && ch.phase === 'miss_check' && ch.afterOpen) {
    const a = ch.afterOpen;
    if (ch.hopped) {
      const c = buildSubtractionChunk(a.rem1, a.miss2Val);
      if (c.canHop) return `${c.hopMid} ${c.adjustText} =`;
    }
    return `${a.rem1} − ${a.miss2Val} =`;
  }
  if (ch.kind === 'marking' && ch.item) {
    if (ch.item.darts.length === 2) return `${ch.item.darts[0]} + ${ch.item.darts[1]} =`;
    if (ch.twoStep && ch.pairInfo) {
      return ch.markingStep === 'pair'
        ? `Anchor ${ch.pairInfo.pairLabel} =`
        : `${ch.pairInfo.pairSum} + ${ch.pairInfo.thirdDart} (${ch.pairInfo.thirdVal}) =`;
    }
    if (ch.snappedPair) {
      const snap = buildCroupierSnap(ch.item.darts);
      if (snap && snap.snapPrompt) return `${snap.snapPrompt} =`;
    }
  }
  if (ch.kind === 'sector_combo' && ch.phase === 'call' && ch.snappedPair && ch.darts) {
    const snap = buildCroupierSnap(ch.darts);
    if (snap && snap.snapPrompt) return `${snap.snapPrompt} =`;
  }
  if (ch.kind === 'countdown301' || ch.kind === 'match501' || ch.kind === 'chalker') {
    if (ch.phase === 'chalk_visit' && ch.snappedPair && ch.darts) {
      const snap = buildCroupierSnap(ch.darts);
      if (snap && snap.snapPrompt) return `${snap.snapPrompt} =`;
    }
    if (ch.phase === 'mark_rival' && ch.snappedPair && ch.rivalVisitDarts) {
      const snap = buildCroupierSnap(ch.rivalVisitDarts);
      if (snap && snap.snapPrompt) return `${snap.snapPrompt} =`;
    }
    if (ch.phase === 'oche_prep' && ch.ochePrep) {
      const last2 = String(ch.ochePrep.score % 100).padStart(2, '0');
      return ch.hopped ? `${last2} + ${ch.ochePrep.addConst} =` : `${ch.ochePrep.score} − ${ch.ochePrep.openBed} =`;
    }
    if (ch.phase === 'chalk_rem') {
      if (ch.bridgeSteps && ch.bridgeSteps[ch.subPart || 0]) {
        const st = ch.bridgeSteps[ch.subPart || 0];
        return `Part ${st.part}/3 · ${st.eq}`;
      }
      if (ch.hopped) {
        const c = buildSubtractionChunk(ch.startScore, ch.visitTotal);
        if (c.canHop) return `${c.hopMid} ${c.adjustText} =`;
      }
      return `${ch.startScore} − ${ch.visitTotal} =`;
    }
    if (ch.phase === 'miss_check' && ch.missSingle) {
      const sv = bedValue(ch.missSingle);
      if (ch.hopped) {
        const c = buildSubtractionChunk(ch.missPromptFrom, sv);
        if (c.canHop) return `${c.hopMid} ${c.adjustText} =`;
      }
      return `${ch.missPromptFrom} − ${sv} =`;
    }
  }
  return '';
}

function clearNumpadTimers() {
  if (state.autoCallTimer) { clearTimeout(state.autoCallTimer); state.autoCallTimer = null; }
  if (state.numDeltaTimer) { clearTimeout(state.numDeltaTimer); state.numDeltaTimer = null; }
  state.numDeltaText = '';
  if (elNumDisp) elNumDisp.classList.remove('delta', 'snap-ok');
}

function syncAutoCallUI() {
  if (!elAutoCallBtn) return;
  elAutoCallBtn.classList.toggle('on', !!state.autoCall);
  elAutoCallBtn.textContent = state.autoCall ? 'Auto-Call ✓' : 'Manual Call';
}

function toggleAutoCall(forceVal = null) {
  state.autoCall = forceVal === null ? !state.autoCall : !!forceVal;
  mastery.data.autoCall = state.autoCall;
  mastery.save();
  syncAutoCallUI();
  setFeedback(state.autoCall
    ? 'Smart Auto-Call ON — right scores snap in automatically (typos still wait for CALL or ⌫)!'
    : 'Manual Call ON — press CALL or Enter to submit every score.', 'cue');
}

function flashNumpadDelta(entered, expected) {
  clearNumpadTimers();
  state.numInput = '';
  if (chalkPad) chalkPad.clear({ silent: true });
  if (typeof expected === 'number' && !Number.isNaN(entered)) {
    const absDiff = Math.abs(entered - expected);
    const dir = entered > expected ? 'high' : 'low';
    state.numDeltaText = `${entered}? Off by ${absDiff} (${dir})!`;
    renderNumpadDisplay();
    state.numDeltaTimer = setTimeout(() => {
      state.numDeltaTimer = null;
      state.numDeltaText = '';
      renderNumpadDisplay();
    }, 1150);
  } else {
    renderNumpadDisplay();
  }
}

function appendNumpadDigit(digit) {
  if (!elNumpad.classList.contains('visible') || state.busy) return;
  if (state.numDeltaTimer) { clearTimeout(state.numDeltaTimer); state.numDeltaTimer = null; state.numDeltaText = ''; }
  if (state.autoCallTimer) { clearTimeout(state.autoCallTimer); state.autoCallTimer = null; }
  // If switching from slate handwriting to physical keyboard typing, clear stale canvas strokes
  // so Backspace trims state.numInput cleanly instead of restoring an older canvas cluster!
  if (chalkPad && chalkPad.hasStrokes()) chalkPad.clear({ silent: true });
  if (state.numInput.length >= 3) return;
  state.numInput += String(digit);
  renderNumpadDisplay();
  // Smart Auto-Call: snap-accept exact right numeric answer in 135ms (wrong digits NEVER auto-fail!)
  // In Chalker Mode, pause Auto-Call when rival busted OR when remaining score <= 179 so player deliberately chooses CALL vs CALL + FINISH / BUST!
  const chNow = state.challenge;
  const enforceChalkFinish = !state.chalkerMatch || state.chalkerMatch.enforceFinishCalls !== false;
  const pauseAutoCallForChalker = Boolean(
    chNow && chNow.kind === 'chalker' && (
      (chNow.phase === 'chalk_visit' && chNow.busted) ||
      (chNow.phase === 'chalk_rem' && enforceChalkFinish && chNow.expectedRem <= 179)
    )
  );
  if (state.autoCall && !state.ghostMode && !pauseAutoCallForChalker) {
    const exp = getExpectedNumericAnswer(state.challenge);
    if (exp !== null && state.numInput === String(exp)) {
      elNumDisp.classList.add('snap-ok');
      const snapStr = state.numInput;
      state.autoCallTimer = setTimeout(() => {
        state.autoCallTimer = null;
        if (elNumpad.classList.contains('visible') && !state.busy && state.numInput === snapStr) {
          submitNumericAnswer(snapStr);
        }
      }, 135);
    }
  }
}

function backspaceNumpad() {
  if (state.autoCallTimer) { clearTimeout(state.autoCallTimer); state.autoCallTimer = null; }
  if (state.numDeltaTimer) { clearTimeout(state.numDeltaTimer); state.numDeltaTimer = null; state.numDeltaText = ''; }
  elNumDisp.classList.remove('delta', 'snap-ok');
  if (elNumpad && elNumpad.classList.contains('chalkpad-active') && chalkPad && chalkPad.hasStrokes()) {
    chalkPad.undoLastDigit();
    return;
  }
  state.numInput = state.numInput.slice(0, -1);
  renderNumpadDisplay();
}

function showNumpad(show) {
  clearNumpadTimers();
  elNumpad.classList.toggle('visible', show);
  document.body.classList.toggle('numpad-open', show);
  state.numInput = '';
  if (chalkPad) chalkPad.clear({ silent: true });
  syncAutoCallUI();
  if (typeof syncChalkerNumpadButtons === 'function') syncChalkerNumpadButtons();
  renderNumpadDisplay();
  syncChalkAssistUI();
}

function renderNumpadDisplay() {
  const eq = getNumpadEquationPrefix(state.challenge);
  if (elNumEq) elNumEq.textContent = eq;
  elNumDisp.classList.remove('delta', 'snap-ok', 'placeholder');
  if (state.numDeltaText) {
    elNumDisp.classList.add('delta');
    if (elNumVal) elNumVal.textContent = state.numDeltaText;
    return;
  }
  if (!state.numInput) {
    elNumDisp.classList.add('placeholder');
    const padActive = elNumpad && elNumpad.classList.contains('chalkpad-active');
    if (elNumVal) elNumVal.textContent = eq ? '?' : (padActive ? 'Write score…' : state.isTouch ? 'Tap digits…' : 'Type score…');
  } else {
    if (elNumVal) elNumVal.textContent = state.numInput;
  }
}

function updateTierBadge(tier) {
  if (!elTierBadge) return;
  elTierBadge.className = 'tier-badge t' + tier;
  elTierBadge.textContent = state.inTrial ? 'Pub Trial' : tier === 1 ? 'Guided' : tier === 2 ? 'Hint on Pause' : 'Match Speed';
}

/* ---------- Challenge Generators for All 10 Levels + Adaptive Placement Check ---------- */
function buildPlacementShotForRung(rungIdx = 1, attemptIdx = 0) {
  const bank = [
    // Rung 0: LEVEL_0 (Board Basics)
    [
      () => ({ kind: 'board_basics', item: BOARD_BASICS_ITEMS[0], speedMs: 7000, stageTag: 'LEVEL_0' }),
      () => ({ kind: 'board_basics', item: BOARD_BASICS_ITEMS[Math.min(4, BOARD_BASICS_ITEMS.length - 1)], speedMs: 7000, stageTag: 'LEVEL_0' }),
    ],
    // Rung 1: LEVEL_1 (Doubles)
    [
      () => ({ kind: 'double_find', id: 'D18', target: 'D18', val: 36, speedMs: 3200, stageTag: 'LEVEL_1', cue: 'D18 = 2 × 18 = 36' }),
      () => ({ kind: 'double_val',  id: 'D16', target: 'D16', val: 32, speedMs: 5500, stageTag: 'LEVEL_1', cue: 'D16 = 2 × 16 = 32' }),
    ],
    // Rung 2: LEVEL_2 (Trebles)
    [
      () => ({ kind: 'treble_find', id: 'T19', target: 'T19', val: 57, speedMs: 3000, stageTag: 'LEVEL_2', cue: 'T19 = 3 × 19 = 57' }),
      () => ({ kind: 'treble_val',  id: 'T17', target: 'T17', val: 51, speedMs: 5500, stageTag: 'LEVEL_2', cue: 'T17 = 3 × 17 = 51' }),
    ],
    // Rung 3: LEVEL_3 (Croupier 3-Dart Adding)
    [
      () => ({ kind: 'marking', item: MARKING_ITEMS.find(x => x.id === 'MK_PM4') || MARKING_ITEMS[0], speedMs: 9000, stageTag: 'LEVEL_3' }),
      () => ({ kind: 'marking', item: MARKING_ITEMS.find(x => x.cat === 'anchor3' && x.darts.length === 3) || MARKING_ITEMS[1] || MARKING_ITEMS[0], speedMs: 9000, stageTag: 'LEVEL_3' }),
    ],
    // Rung 4: LEVEL_4 (301 Chalk & Subtract)
    [
      () => ({ kind: 'countdown301', id: 'CAL_301_A', startScore: 241, visitMode: 'chalker', visit: { darts: ['T20', 'S20', 'S5'], ...buildVisitCue(['T20', 'S20', 'S5']) }, speedMs: 14000, chalkSpeedMs: 14000, stageTag: 'LEVEL_4' }),
      () => ({ kind: 'countdown301', id: 'CAL_301_B', startScore: 263, visitMode: 'chalker', visit: { darts: ['T19', 'S19', 'S7'], ...buildVisitCue(['T19', 'S19', 'S7']) }, speedMs: 14000, chalkSpeedMs: 14000, stageTag: 'LEVEL_4' }),
    ],
    // Rung 5: LEVEL_5 (Below-60 Setups)
    [
      () => ({ kind: 'below60', item: BELOW_60_ITEMS.find(x => x.id === 'B60_49_D16') || BELOW_60_ITEMS[0], speedMs: 4200, stageTag: 'LEVEL_5' }),
      () => ({ kind: 'below60', item: BELOW_60_ITEMS.find(x => x.id === 'B60_50_2D') || BELOW_60_ITEMS[1] || BELOW_60_ITEMS[0], speedMs: 4200, stageTag: 'LEVEL_5' }),
    ],
    // Rung 6: LEVEL_6 (Golden 44 & FDIs)
    [
      () => ({ kind: 'g44', item: G44_BY_SCORE[75] || GOLDEN_44[0], speedMs: 4400, stageTag: 'LEVEL_6' }),
      () => ({ kind: 'g44', item: G44_BY_SCORE[68] || GOLDEN_44[1] || GOLDEN_44[0], speedMs: 4400, stageTag: 'LEVEL_6' }),
    ],
    // Rung 7: LEVEL_7 (Miss Rule & 101-170 Bridges)
    [
      () => ({ kind: 'tonplus',   item: TON_PLUS_ITEMS.find(x => x.id === 'TP_148') || TON_PLUS_ITEMS[0], speedMs: 5000, stageTag: 'LEVEL_7' }),
      () => ({ kind: 'miss_rule', item: MISS_RULE_ITEMS[0], speedMs: 7000, stageTag: 'LEVEL_7' }),
    ],
    // Rung 8: LEVEL_8 (Board Management & Bogeys)
    [
      () => ({ kind: 'sods',        item: SODS_LAW_ITEMS.find(x => x.id === 'SL_62_1D') || SODS_LAW_ITEMS[0], speedMs: 4400, stageTag: 'LEVEL_8' }),
      () => ({ kind: 'board_audit', item: BOARD_AUDIT_101_109[0], speedMs: 5600, stageTag: 'LEVEL_8' }),
    ],
  ];
  const r = Math.max(0, Math.min(bank.length - 1, rungIdx));
  const pair = bank[r];
  const fn = pair[attemptIdx % pair.length];
  return { ...fn(), placementRung: r, isPlacementShot: true };
}

function buildCalibrationQueue() {
  return PLACEMENT_RUNG_ORDER.map((_, idx) => buildPlacementShotForRung(idx, 0));
}

function pickWeakSpotChallenge() {
  // 1. Targeted Bottleneck micro-drill focus IDs first (if launched from Post-Match / Post-Trial / Post-Chalker CTA)
  if (state.warmUpRun && Array.isArray(state.warmUpRun.focusIds) && state.warmUpRun.focusIds.length) {
    const focusPool = state.warmUpRun.focusIds.filter(id => id !== state.lastItemId);
    const list = focusPool.length ? focusPool : state.warmUpRun.focusIds;
    const pickId = list[state.warmUpRun.done % list.length];
    const built = buildChallengeFromItemId(pickId);
    if (built) return { ...built, isWeakSpot: true };
  }
  // 2. Positive-only Leitner spaced review queue (overdue calendar-day items + Box 0 misses + slow beds — zero star decay!)
  const dueItems = mastery.getDueReviewItems();
  const filteredDue = dueItems.filter(d => d.id !== state.lastItemId);
  const duePool = filteredDue.length ? filteredDue : dueItems;
  for (const cand of duePool.slice(0, Math.min(8, duePool.length))) {
    const pick = duePool.slice(0, Math.min(8, duePool.length))[Math.floor(Math.random() * Math.min(8, duePool.length))];
    const built = buildChallengeFromItemId((pick && pick.id) || cand.id);
    if (built) return { ...built, isWeakSpot: true };
  }
  // 3. Brand-new player fallback: notorious classic pub beds (T14, D14, T17, 75 FDI, 104 trap!)
  const starterTricky = [
    () => ({ kind: 'treble_val', id: 'T14', target: 'T14', val: 42, speedMs: 5200, cue: 'T14 = 3 × 14 = 42 (classic pub stumper!)' }),
    () => ({ kind: 'double_find', id: 'D14', target: 'D14', val: 28, speedMs: 2800, cue: 'D14 = 2 × 14 = 28' }),
    () => ({ kind: 'treble_find', id: 'T17', target: 'T17', val: 51, speedMs: 2800, cue: 'T17 = 3 × 17 = 51' }),
    () => ({ kind: 'g44', item: G44_BY_SCORE[75] || GOLDEN_44[0], speedMs: 4200 }),
    () => ({ kind: 'board_audit', item: BOARD_AUDIT_101_109.find(x => x.score === 104) || BOARD_AUDIT_101_109[0], speedMs: 5400 }),
  ];
  return { ...starterTricky[Math.floor(Math.random() * starterTricky.length)](), isWeakSpot: true };
}

function buildChallengeFromItemId(id) {
  if (!id) return null;
  if (id === 'BULL') return { kind: 'double_find', id: 'BULL', target: 'BULL', val: 50, speedMs: 2800, cue: 'Inner Bull = 50' };
  if (/^D(\d+)$/.test(id)) {
    const s = Number(id.slice(1));
    return { kind: Math.random() < 0.5 ? 'double_find' : 'double_val', id, target: id, val: s * 2, speedMs: 3000, cue: `${id} = 2 × ${s} = ${s * 2}` };
  }
  if (/^T(\d+)$/.test(id)) {
    const s = Number(id.slice(1));
    return { kind: Math.random() < 0.5 ? 'treble_find' : 'treble_val', id, target: id, val: s * 3, speedMs: 3000, cue: `${id} = 3 × ${s} = ${s * 3}` };
  }
  const mk = MARKING_ITEMS.find(m => m.id === id);
  if (mk) return { kind: 'marking', item: mk, speedMs: 8500 };
  if (id.startsWith('G44_')) {
    const sc = Number(id.slice(4));
    const g = G44_BY_SCORE[sc];
    if (g) return { kind: 'g44', item: g, speedMs: 4000 };
  }
  const b60 = BELOW_60_ITEMS.find(b => b.id === id);
  if (b60) return { kind: 'below60', item: b60, speedMs: 3800 };
  const mr = MISS_RULE_ITEMS.find(m => m.id === id);
  if (mr) return { kind: 'miss_rule', item: mr, speedMs: 6500 };
  const sl = SODS_LAW_ITEMS.find(s => s.id === id);
  if (sl) return { kind: 'sods', item: sl, speedMs: 3800 };
  const tp = TON_PLUS_ITEMS.find(t => t.id === id);
  if (tp) return { kind: 'tonplus', item: tp, speedMs: 4600 };
  const ba = BOARD_AUDIT_101_109.find(a => a.id === id);
  if (ba) return { kind: 'board_audit', item: ba, speedMs: 5400 };
  const bg = BOGEY_ITEMS.find(b => b.id === id);
  if (bg) return { kind: 'bogey', item: bg, speedMs: 3800 };
  return null;
}

function itemStageIndexForId(id) {
  if (!id) return 99;
  if (id === 'BULL' || /^D\d+$/.test(id)) return 1;
  if (/^T\d+$/.test(id)) return 2;
  if (id.startsWith('MK_')) return 3;
  if (id.startsWith('B60_') || (id.startsWith('MR_') && !id.includes('BULL') && !id.includes('25'))) return 5;
  if (id.startsWith('G44_')) return 6;
  if (id.startsWith('TP_') || id.startsWith('MR_')) return 7;
  if (id.startsWith('SL_') || id.startsWith('BA_') || id.startsWith('BG_')) return 8;
  return 99;
}

// "Mix Fast" Spaced Interleaving: on Pips 4–7 of Levels 2–8, 25% of reps pull an earlier-level spaced Pub Curveball!
function pickPubCurveballForStage(stageId) {
  const curIdx = LEVEL_FLOW_ORDER.indexOf(stageId);
  if (curIdx < 2 || curIdx > 8) return null;
  const due = mastery.getDueReviewItems().filter(d => {
    const idx = itemStageIndexForId(d.id);
    return idx >= 1 && idx < curIdx && d.id !== state.lastItemId;
  });
  if (due.length) {
    const top = due.slice(0, Math.min(6, due.length));
    const picked = top[Math.floor(Math.random() * top.length)];
    const built = buildChallengeFromItemId(picked.id);
    if (built) return { ...built, isPubCurveball: true };
  }
  const fallbackPool = [];
  if (curIdx >= 2) fallbackPool.push('D16', 'D18', 'D14', 'D12', 'BULL');
  if (curIdx >= 3) fallbackPool.push('T14', 'T17', 'T19', 'T18', 'T13');
  if (curIdx >= 4) fallbackPool.push('MK_19_4X', 'MK_18_4X', 'MK_A3_19_7');
  if (curIdx >= 6) fallbackPool.push('B60_49_D16', 'B60_50_2D', 'MR_81_S19', 'MR_74_S18');
  if (curIdx >= 7) fallbackPool.push('G44_73', 'G44_68', 'G44_75', 'G44_86');
  if (curIdx >= 8) fallbackPool.push('TP_124', 'TP_126', 'TP_146');
  const usable = fallbackPool.filter(id => id !== state.lastItemId);
  const pickId = usable.length ? usable[Math.floor(Math.random() * usable.length)] : null;
  const built = buildChallengeFromItemId(pickId);
  return built ? { ...built, isPubCurveball: true } : null;
}

function nextChallengeForStage(stageId) {
  if (state.weakSpotMode && !state.inTrial && !state.ghostMode) {
    return pickWeakSpotChallenge();
  }

  if (stageId === 'CALIBRATION') {
    if (!state.placement || state.placement.done) {
      state.placement = createAdaptivePlacementState();
      state.calibStats = { ok: 0, total: 0, weakStages: new Set() };
    }
    const r = state.placement.currentRung;
    const attempt = state.placement.triedCount[r] || 0;
    return buildPlacementShotForRung(r, attempt);
  }

  // Active Golden 44 Recall Exam (zero-hint shuffled sweep across all 44 / Quick 15 / Family / Weak-Spots!)
  if (state.g44Exam && state.g44Exam.active) {
    const ex = state.g44Exam;
    if (ex.index < ex.queue.length) {
      const sc = ex.queue[ex.index];
      const item = G44_BY_SCORE[sc] || GOLDEN_44[0];
      return { kind: 'g44', item, isG44Exam: true, speedMs: 4200 };
    }
  }

  // Pull scripted Trial shot when inside a Pub Trial (Levels 1-3, 5-6)
  if (state.inTrial && state.trialQueue.length && state.trialStep < state.trialQueue.length) {
    return state.trialQueue[state.trialStep];
  }

  // 3-Act 8-Pip Curriculum Staircase (Pips 0-2 Foundation -> Pips 3-5 Pub Twist -> Pips 6-7+ Cold Match-Prep!)
  const pips = mastery.getPips(stageId);
  const act = (state.ghostMode || state.inTrial) ? 3 : getPipBandForStage(stageId, pips).act;

  // "Learn Clean -> Mix Fast -> Test Cold": Pips 0-3 stay 100% pure to current level; Pips 4-7 inject 25% earlier-level Pub Curveballs!
  const allowCurveball = !state.inTrial && !state.ghostMode && !state.weakSpotMode && !state.dailyRun
    && !state.auditOnly && !state.fdiPairsOnly && !state.gauntlet170Mode && state.sectorComboTarget === 'off'
    && pips >= 4 && !state.lastWasCurveball && ['LEVEL_2', 'LEVEL_3', 'LEVEL_4', 'LEVEL_5', 'LEVEL_6', 'LEVEL_7', 'LEVEL_8'].includes(stageId);
  if (allowCurveball && Math.random() < 0.25) {
    const cb = pickPubCurveballForStage(stageId);
    if (cb) {
      state.lastWasCurveball = true;
      return cb;
    }
  }
  state.lastWasCurveball = false;

  // LEVEL 0: Meet the Board (Pure Beginner · Act 1: 4 Rings -> Act 2: Clock & Wire Neighbors -> Act 3: Odd->Even & Double-Out!)
  if (stageId === 'LEVEL_0') {
    const pool = BOARD_BASICS_ITEMS.filter(x => x.act === act);
    const item = mastery.pickNext(pool.length ? pool : BOARD_BASICS_ITEMS, x => x.id, state.lastItemId);
    return { kind: 'board_basics', item, speedMs: 8500 };
  }

  // LEVEL 1: Doubles Mastery (Act 1: D20-D15+Bull -> Act 2: Halving Escapes + Wire Neighbors -> Act 3: Full Clock Cold Mix)
  if (stageId === 'LEVEL_1') {
    const roll = Math.random();
    if ((act === 2 && roll < 0.35) || (act === 3 && roll < 0.22)) {
      const h = mastery.pickNext(HALVING_CHAINS, x => x.id, state.lastItemId);
      return { kind: 'halving', id: h.id, start: h.start, target: h.next, speedMs: 2600, cue: h.cue };
    }
    const allDoubles = [...SECTORS.map(s => ({ code: 'D' + s, val: s * 2, sec: s })), { code: 'BULL', val: 50, sec: 20 }];
    const act1Sectors = new Set([20, 19, 18, 17, 16, 15]);
    const act2Sectors = new Set([20, 19, 18, 17, 16, 15, 14, 12, 10, 8, 7, 5, 4, 3, 2, 1]);
    const pool = act === 1
      ? allDoubles.filter(x => x.code === 'BULL' || act1Sectors.has(x.sec))
      : act === 2
        ? allDoubles.filter(x => act2Sectors.has(x.sec))
        : allDoubles;
    const picked = mastery.pickNext(pool, x => x.code, state.lastItemId, x => sectorWeight(x.sec));
    const askVal = act === 1 ? roll > 0.55 : roll > 0.58;
    return {
      kind: askVal ? 'double_val' : 'double_find',
      id: picked.code, target: picked.code, val: picked.val, speedMs: askVal ? 5200 : 2500,
      cue: picked.code === 'BULL' ? 'Inner Bull = 50' : `${picked.code} = 2 × ${picked.val / 2} = ${picked.val}`,
    };
  }

  // LEVEL 2: Trebles by Heart (Act 1: 10 Essential Trebles T10, T12-T20 -> Act 2: Wire Neighbors -> Act 3: Full Clock Cold Mix)
  if (stageId === 'LEVEL_2') {
    const allTrebles = SECTORS.map(n => ({ code: 'T' + n, val: n * 3, sec: n }));
    const act1Sec = new Set(ESSENTIAL_TREBLES);
    const act2Sec = new Set([20, 19, 18, 17, 16, 15, 14, 13, 12, 10, 8, 7, 5, 4, 3, 1]);
    const pool = act === 1
      ? allTrebles.filter(x => act1Sec.has(x.sec))
      : act === 2
        ? allTrebles.filter(x => act2Sec.has(x.sec))
        : allTrebles;
    const picked = mastery.pickNext(pool, x => x.code, state.lastItemId, x => sectorWeight(x.sec));
    const askVal = Math.random() < 0.50;
    return {
      kind: askVal ? 'treble_val' : 'treble_find',
      id: picked.code, target: picked.code, val: picked.val, speedMs: askVal ? 5200 : 2400,
      cue: `${picked.code} = 3 × ${picked.sec} = ${picked.val}`,
    };
  }

  // LEVEL 3: Croupier 3-Dart Adding + Target-Sector Combos (20–15 + ±1/±2 Strays, Doubles, Miss=0 & 25/Bull!)
  if (stageId === 'LEVEL_3') {
    const buildSectorComboChallenge = (sec, throwMode = 'machine') => {
      const spreadMap = getSectorSpreadMap(sec);
      if (throwMode === 'throw') {
        return {
          kind: 'sector_combo',
          id: `SC_${sec}_THROW`,
          targetSector: sec,
          spreadMap,
          throwMode: 'throw',
          phase: 'throw',
          darts: [],
          dartCoords: [],
          total: 0,
          oddIdx: 2,
          shapeTag: '',
          cue: '',
          speedMs: 9200,
          chalkSpeedMs: 9200,
        };
      }
      const vis = generateSectorComboVisit(sec);
      return {
        kind: 'sector_combo',
        id: vis.id,
        targetSector: sec,
        spreadMap: vis.spreadMap,
        throwMode: 'machine',
        phase: 'call',
        darts: vis.darts,
        dartCoords: vis.dartCoords,
        total: vis.total,
        oddIdx: vis.oddIdx,
        shapeTag: vis.shapeTag,
        cue: vis.cue,
        speedMs: 9200,
        chalkSpeedMs: 9200,
      };
    };

    const buildSwitchComboChallenge = (throwMode = 'machine') => {
      if (throwMode === 'throw') {
        const spec = pickSwitchComboRoute();
        return {
          kind: 'sector_combo',
          id: `${spec.id}_THROW`,
          isSwitch: true,
          route: spec.route,
          routeLabel: spec.label,
          targetSector: spec.route[0],
          spreadMap: getSectorSpreadMap(spec.route[0]),
          throwMode: 'throw',
          phase: 'throw',
          darts: [],
          dartCoords: [],
          total: 0,
          oddIdx: 2,
          shapeTag: '',
          cue: '',
          speedMs: 9600,
          chalkSpeedMs: 9600,
        };
      }
      const vis = generateSwitchComboVisit();
      return {
        kind: 'sector_combo',
        id: vis.id,
        isSwitch: true,
        route: vis.route,
        routeLabel: vis.routeLabel,
        targetSector: vis.route[0],
        spreadMap: vis.spreadMap,
        throwMode: 'machine',
        phase: 'call',
        darts: vis.darts,
        dartCoords: vis.dartCoords,
        total: vis.total,
        oddIdx: vis.oddIdx,
        shapeTag: vis.shapeTag,
        cue: vis.cue,
        speedMs: 9600,
        chalkSpeedMs: 9600,
      };
    };

    if (!state.inTrial && state.sectorComboTarget === 'switch') {
      return buildSwitchComboChallenge(state.sectorComboThrowMode);
    }
    if (!state.inTrial && state.sectorComboTarget !== 'off') {
      const sec = state.sectorComboTarget === 'random'
        ? SECTOR_COMBO_TARGETS[Math.floor(Math.random() * SECTOR_COMBO_TARGETS.length)]
        : state.sectorComboTarget;
      return buildSectorComboChallenge(sec, state.sectorComboThrowMode);
    }
    if (!state.inTrial) {
      const pipsL3Now = mastery.getPips('LEVEL_3');
      // PART 1A (Pips 0-2): STRICTLY Treble + Single 2-Dart Anchor Pairs FIRST (3 full shots so T+S locks cold)!
      if (pipsL3Now < 3) {
        const tsPairs = MARKING_ITEMS.filter(m => m.cat === 'anchor2' && m.darts.length === 2 && m.darts[0][0] === 'T' && m.darts[1][0] === 'S');
        const item = mastery.pickNext(tsPairs, x => x.id, state.lastItemId, m =>
          ['MK_20_4X', 'MK_19_4X', 'MK_18_4X', 'MK_17_4X'].includes(m.id) ? 2.2 : 1.0
        );
        return { kind: 'marking', item, l3SubStage: '1a_ts', stageSubStage: '3_1a_ts', speedMs: 7800 };
      }
      // PART 1B (Pips 3-4): Step up explicitly to Two-Treble 2-Dart Combos (2 full shots before 3-dart visits)!
      if (pipsL3Now < 5) {
        const twoTreblePairs = MARKING_ITEMS.filter(m =>
          (m.cat === 'anchor2' || m.cat === 'anchor2_cross') && m.darts.length === 2 && m.darts[0][0] === 'T' && m.darts[1][0] === 'T'
        );
        const item = mastery.pickNext(twoTreblePairs, x => x.id, state.lastItemId, m =>
          ['MK_20_6X', 'MK_19_6X', 'MK_18_6X', 'MK_117', 'MK_114'].includes(m.id) ? 1.8 : 1.0
        );
        return { kind: 'marking', item, l3SubStage: '1b_2t', stageSubStage: '3_1b_2t', speedMs: 8200 };
      }
      // PART 2 (Pips 5-6): STRICTLY 3-Dart Anchor+Add Visits — tested in 2 steps (Anchor Pair first -> Add 3rd dart)!
      if (pipsL3Now < 7) {
        const anchors3 = MARKING_ITEMS.filter(m => m.cat === 'anchor3' && m.darts.length === 3);
        const item = mastery.pickNext(anchors3, x => x.id, state.lastItemId, m =>
          ['MK_A3_19_7', 'MK_A3_20_5', 'MK_A3_18_4', 'MK_A3_17_3', 'MK_A3_20_14'].includes(m.id) ? 1.6 : 1.0
        );
        return { kind: 'marking', item, l3SubStage: '2_anchor3', stageSubStage: '3_2_anchor3', twoStep: true, markingStep: 'pair', speedMs: 11000 };
      }
      // Active Throw <-> Count beat on Pip 7: throw 3 live darts at 20 and count your OWN visit!
      if (!state.ghostMode && pipsL3Now === 7 && !state.l3ThrowDone) {
        const throwCh = buildSectorComboChallenge(20, 'throw');
        throwCh.l3SubStage = '3_throw';
        throwCh.stageSubStage = '3_3_throw';
        return throwCh;
      }
      const rMix = Math.random();
      if (rMix < 0.20) {
        const sw = buildSwitchComboChallenge('machine');
        sw.l3SubStage = '3_full';
        sw.stageSubStage = '3_3_full';
        return sw;
      }
      if (rMix < 0.40) {
        const sec = SECTOR_COMBO_TARGETS[Math.floor(Math.random() * SECTOR_COMBO_TARGETS.length)];
        const sc = buildSectorComboChallenge(sec, 'machine');
        sc.l3SubStage = '3_full';
        sc.stageSubStage = '3_3_full';
        return sc;
      }
    }
    // PART 3 (Pip 7+ after Throw-3) & Trial: STRICTLY 3-Dart Visits at full speed (strays, Bull/25, cross-segment & core)!
    // Progressive Chalker Ramp: ~35% of Act 3 visits frame Big Dave or Steady Eddie throwing so you practise pub marking before Shift I!
    const all3Dart = MARKING_ITEMS.filter(m => m.darts.length === 3);
    const item = mastery.pickNext(all3Dart, x => x.id, state.lastItemId, m =>
      (m.cat === 'miss' || m.cat === 'bull') ? 1.45 : (m.cat === 'cross' ? 1.3 : 1.0)
    );
    const miniChalkRival = (!state.inTrial && !state.ghostMode && act === 3 && Math.random() < 0.38)
      ? (Math.random() < 0.5 ? 'big_dave' : 'steady_eddie')
      : null;
    return {
      kind: 'marking',
      item,
      miniChalkRival,
      l3SubStage: state.inTrial ? 'trial' : '3_full',
      stageSubStage: state.inTrial ? null : '3_3_full',
      speedMs: 8500,
    };
  }

  // LEVEL 4: 301 / Under-260 Chalk & Countdown (Part 1: 3-Part Bridge-to-100 Chalkboard -> Part 2: Your Throw + Fast Hop -> Part 3: Rival Column Prep!)
  if (stageId === 'LEVEL_4') {
    const isAct1Bridge = act === 1 && !state.inTrial && !state.ghostMode;
    if (isAct1Bridge && state.leg301.score <= 155) {
      // Keep Act 1 starts cleanly in 205..295 so every round teaches the exact 2xx - xx Bridge-to-100 method!
      const freshStart = 212 + Math.floor(Math.random() * 78);
      resetLeg301(freshStart);
    } else if (state.leg301.score <= 120) {
      resetLeg301();
    }
    const visitMode = state.ghostMode ? 'chalker'
      : act === 1 ? 'chalker'
      : state.leg301.nextMode;
    if (act >= 2) state.leg301.nextMode = visitMode === 'throw' ? 'chalker' : 'throw';
    const maxV = Math.max(40, Math.min(140, state.leg301.score - 32));
    const visit = visitMode === 'chalker'
      ? (isAct1Bridge
          ? generateBridge100Visit({ maxTotal: Math.min(98, maxV), excludeTotal: state.lastBridgeVisit })
          : generatePub3DartVisit({ maxTotal: maxV, biasBull: act >= 2 && Math.random() < 0.25 }))
      : null;
    if (isAct1Bridge && visit) state.lastBridgeVisit = visit.total;
    const miniChalkRival = (visitMode === 'chalker' && act === 3 && !state.inTrial && !state.ghostMode)
      ? (Math.random() < 0.5 ? 'big_dave' : 'steady_eddie')
      : null;
    return {
      kind: 'countdown301',
      id: 'L4_' + state.leg301.score + '_' + state.leg301.visitsDone,
      startScore: state.leg301.score,
      visitMode,
      visit,
      miniChalkRival,
      guidedBridge3Part: isAct1Bridge,
      stageSubStage: state.inTrial ? null : (act === 1 ? '4_1_bridge' : act === 2 ? '4_2_throw' : '4_3_flow'),
      speedMs: visitMode === 'throw' ? 16000 : 13500,
      chalkSpeedMs: 13500,
    };
  }

  // LEVEL 5: Pure Below-60 Double Smiths · 3 Collectible Pub Stamps (Fav Double -> 50 Playbook & Safe Wedges -> Full Pub Mix!)
  if (stageId === 'LEVEL_5') {
    const sideFor = (d) => d === 'D16' ? ['D16', 'D8', 'D4'] : d === 'D18' ? ['D18', 'D9'] : ['D20', 'D10'];
    const preferredSet = new Set(sideFor(state.favDouble));
    let pool = BELOW_60_ITEMS;
    let stampId = null;
    if (!state.inTrial && !state.ghostMode) {
      const stProg = mastery.getStageStampProgress('LEVEL_5');
      const curSp = getCurrentStageStamp('LEVEL_5');
      if (curSp && (!stProg.trialUnlocked || state.activeStampByStage.LEVEL_5)) {
        stampId = curSp.id;
        if (curSp.id === 'l5_s1_fav') {
          pool = BELOW_60_ITEMS.filter(x => x.tier === 'core' && x.targetD !== 'ANY');
        } else if (curSp.id === 'l5_s2_wedges') {
          const playbook = BELOW_60_ITEMS.filter(x => x.targetD === 'ANY' || x.aimHigh || x.no25Trap);
          pool = playbook.length ? playbook : BELOW_60_ITEMS.filter(x => x.tier === 'core');
        } else {
          // Stamp 3: Full Below-60 Mix weighting D14/D12/D8/D4 higher so all pub doubles stick cold!
          pool = BELOW_60_ITEMS;
        }
      }
    }
    const item = mastery.pickNext(pool.length ? pool : BELOW_60_ITEMS, x => x.id, state.lastItemId, x => {
      if (stampId === 'l5_s3_all') {
        return (x.tier === 'exp' || x.targetD === 'D8') ? 2.4 : 1.0;
      }
      if (x.targetD === 'ANY') return 1.5;
      const onMySide = preferredSet.has(x.targetD);
      return state.weakSideMode ? (onMySide ? 0.45 : 2.6) : (onMySide ? 2.4 : 0.85);
    });
    return {
      kind: 'below60', item, stampId,
      stageSubStage: state.inTrial ? null : (stampId || '5_3_all'),
      speedMs: 3600,
    };
  }

  // LEVEL 6: Golden 44 · 5 Collectible Pub Stamps (Greens & Bulls -> 60s Rule 25 -> 70s Rule 30+Holes -> 80s Only 85/87/89 -> 5 Red Outlaws -> Cold Mix!)
  if (stageId === 'LEVEL_6') {
    const roll = Math.random();
    if (state.fdiPairsOnly) {
      const score = mastery.pickNext(FDI_SCORES, s => 'FDIP_' + s, state.lastItemId);
      const st = mastery.get('FDIP_' + score);
      const variant = (st.ok < 1 && Math.random() < 0.72) ? 'partner' : (Math.random() < 0.45 ? 'partner' : 'both');
      return { kind: 'fdi_pair', id: 'FDIP_' + score, score, variant, hideRuleSum: st.ok >= 1, speedMs: variant === 'both' ? 8500 : 6500 };
    }
    if (!state.inTrial && !state.ghostMode) {
      const stProg = mastery.getLevel6StampProgress();
      const curSp = getCurrentL6Stamp();
      if (!stProg.trialUnlocked || state.l6ActiveStampId) {
        const sp = curSp;
        if (sp.id === 's1_greens') {
          const pool = sp.scores.map(s => G44_BY_SCORE[s]).filter(Boolean);
          const item = mastery.pickNext(pool, x => 'G44_' + x.score, state.lastItemId);
          return { kind: 'g44', item, stampId: sp.id, stageSubStage: '6_s1_greens', speedMs: 3800 };
        }
        if (sp.id === 's2_r25') {
          if (roll < 0.36) {
            const score = mastery.pickNext(sp.scores, s => 'FDIP_' + s, state.lastItemId);
            const hideRuleSum = sp.doneReps >= 3;
            return { kind: 'fdi_pair', id: 'FDIP_' + score, score, variant: sp.doneReps < 2 ? 'partner' : 'both', hideRuleSum, stampId: sp.id, stageSubStage: '6_s2_r25', speedMs: 7200 };
          }
          const pool = sp.scores.map(s => G44_BY_SCORE[s]).filter(Boolean);
          const item = mastery.pickNext(pool, x => 'G44_' + x.score, state.lastItemId);
          return { kind: 'g44', item, stampId: sp.id, stageSubStage: '6_s2_r25', speedMs: 3800 };
        }
        if (sp.id === 's3_r30') {
          if (roll < 0.24) {
            const score = mastery.pickNext(sp.coreScores, s => 'FDIP_' + s, state.lastItemId);
            return { kind: 'fdi_pair', id: 'FDIP_' + score, score, variant: 'both', hideRuleSum: sp.doneReps >= 2, stampId: sp.id, stageSubStage: '6_s3_r30', speedMs: 7600 };
          }
          // Guarantee exposure to both Rule-of-30 scores AND the 3 odd boundary holes (71, 77, 73)!
          const pool = sp.scores.map(s => G44_BY_SCORE[s]).filter(Boolean);
          const item = mastery.pickNext(pool, x => 'G44_' + x.score, state.lastItemId, x =>
            (sp.boundaryScores && sp.boundaryScores.includes(x.score)) ? 1.45 : 1.15
          );
          return { kind: 'g44', item, stampId: sp.id, stageSubStage: '6_s3_r30', coldBoundary: sp.doneReps >= 2, speedMs: 3800 };
        }
        if (sp.id === 's4_r35') {
          if (roll < 0.22) {
            const score = mastery.pickNext(sp.coreScores, s => 'FDIP_' + s, state.lastItemId);
            return { kind: 'fdi_pair', id: 'FDIP_' + score, score, variant: 'both', hideRuleSum: sp.doneReps >= 2, stampId: sp.id, stageSubStage: '6_s4_r35', speedMs: 7600 };
          }
          const useCore = roll < 0.68;
          const rawPool = useCore ? sp.coreScores : (sp.boundaryScores || sp.scores);
          const pool = rawPool.map(s => G44_BY_SCORE[s]).filter(Boolean);
          const item = mastery.pickNext(pool, x => 'G44_' + x.score, state.lastItemId);
          return { kind: 'g44', item, stampId: sp.id, stageSubStage: '6_s4_r35', coldBoundary: sp.doneReps >= 2, speedMs: 3800 };
        }
        if (sp.id === 's5_red5') {
          // Prioritize every un-hit Red Outlaw first so ALL 5 (73, 81, 83, 86, 93) are genuinely locked cold!
          const missingReds = sp.coreScores.filter(sc => !sp.coreHit.includes(sc));
          if (missingReds.length > 0 && (sp.doneReps < 5 || roll < 0.78)) {
            const pool = missingReds.map(s => G44_BY_SCORE[s]).filter(Boolean);
            const item = mastery.pickNext(pool, x => 'G44_' + x.score, state.lastItemId);
            return { kind: 'g44', item, stampId: sp.id, stageSubStage: '6_s5_red5', coldBoundary: true, speedMs: 4000 };
          }
          const mixPool = roll < 0.62
            ? RED_OUTLAW_SCORES.map(s => G44_BY_SCORE[s])
            : FDI_SCORES.map(s => G44_BY_SCORE[s]);
          const item = mastery.pickNext(mixPool, x => 'G44_' + x.score, state.lastItemId);
          return { kind: 'g44', item, stampId: sp.id, stageSubStage: '6_s5_red5', coldBoundary: true, speedMs: 3900 };
        }
      }
    }
    // Cold Mix (all 5 Stamps earned, or Ghost Mode): unlabelled full Golden 44 + hidden-sum Pair Hunter!
    if (roll < 0.22) {
      const score = mastery.pickNext(FDI_SCORES, s => 'FDIP_' + s, state.lastItemId);
      return { kind: 'fdi_pair', id: 'FDIP_' + score, score, variant: 'both', hideRuleSum: !state.ghostMode, stageSubStage: state.inTrial ? null : '6_3_full', speedMs: 8000 };
    }
    const item = mastery.pickNext(GOLDEN_44, x => 'G44_' + x.score, state.lastItemId);
    return { kind: 'g44', item, stageSubStage: state.inTrial ? null : '6_3_full', speedMs: 3800 };
  }

  // LEVEL 7: Pure 101–170 Ton-Plus Bridges & Miss Rule · 4 Collectible Pub Stamps (Rule 40 -> Miss -20 & 90-95 -> Rule 43 -> Two-T19 & T18!)
  if (stageId === 'LEVEL_7') {
    if (state.gauntlet170Mode && !state.inTrial) {
      const idx = state.gauntlet170Idx % GAUNTLET_170_SCORES.length;
      const score = GAUNTLET_170_SCORES[idx];
      return {
        kind: 'gauntlet170',
        id: 'G170_' + score,
        score,
        step: build170GauntletStep(score),
        phase: 'open',
        speedMs: 10000,
        chalkSpeedMs: 10000,
      };
    }
    const r40Pool = TON_PLUS_ITEMS.filter(x => (!x.traps || x.score >= 124) && x.open && x.open[0] === 'T20' && !x.twoT19);
    const r43Pool = TON_PLUS_ITEMS.filter(x => !x.twoT19 && x.open && x.open.includes('T19') && x.score >= 115 && x.score <= 149);
    const two19AndT18Pool = TON_PLUS_ITEMS.filter(x => x.twoT19 || (x.open && x.open[0] === 'T18'));
    if (!state.inTrial && !state.ghostMode) {
      const stProg = mastery.getStageStampProgress('LEVEL_7');
      const curSp = getCurrentStageStamp('LEVEL_7');
      if (curSp && (!stProg.trialUnlocked || state.activeStampByStage.LEVEL_7)) {
        if (curSp.id === 'l7_s1_r40') {
          const item = mastery.pickNext(r40Pool.length ? r40Pool : TON_PLUS_ITEMS, x => x.id, state.lastItemId, x => x.fdiBridge ? 1.6 : 1.0);
          return { kind: 'tonplus', item, stampId: curSp.id, stageSubStage: 'l7_s1_r40', speedMs: 4400 };
        }
        if (curSp.id === 'l7_s2_miss') {
          const item = mastery.pickNext(MISS_RULE_ITEMS, x => x.id, state.lastItemId, x => x.kind === 'bull90' ? 1.25 : 1.0);
          return { kind: 'miss_rule', item, stampId: curSp.id, stageSubStage: 'l7_s2_miss', speedMs: 6500 };
        }
        if (curSp.id === 'l7_s3_r43') {
          const item = mastery.pickNext(r43Pool.length ? r43Pool : TON_PLUS_ITEMS, x => x.id, state.lastItemId, x => (x.open[0] === 'T19' ? 2.2 : 1.0));
          return { kind: 'tonplus', item, stampId: curSp.id, stageSubStage: 'l7_s3_r43', speedMs: 4400 };
        }
        if (curSp.id === 'l7_s4_two19') {
          const item = mastery.pickNext(two19AndT18Pool.length ? two19AndT18Pool : TON_PLUS_ITEMS, x => x.id, state.lastItemId, x => (x.open[0] === 'T18' ? 1.8 : 1.2));
          return { kind: 'tonplus', item, stampId: curSp.id, stageSubStage: 'l7_s4_two19', speedMs: 4400 };
        }
      }
    }
    // Cold Mix (all 4 Stamps earned, or Ghost Mode): full 101–170 + live Single-Miss (−20) & Bull/25 checks!
    const r7 = Math.random();
    if (r7 < 0.24 && MISS_RULE_ITEMS.length) {
      const item = mastery.pickNext(MISS_RULE_ITEMS, x => x.id, state.lastItemId);
      return { kind: 'miss_rule', item, stageSubStage: state.inTrial ? null : '7_3_two19', speedMs: 6200 };
    }
    const item = mastery.pickNext(TON_PLUS_ITEMS, x => x.id, state.lastItemId);
    return { kind: 'tonplus', item, stageSubStage: state.inTrial ? null : '7_3_two19', speedMs: 4400 };
  }

  // LEVEL 8: Board Management & Bogey Warfare · 3 Collectible Pub Stamps (Sod's Law -> 5-Treble Splash Audits -> 7 Bogeys & Teen Covers!)
  if (stageId === 'LEVEL_8') {
    if (state.auditOnly && !state.inTrial) {
      const item = mastery.pickNext(BOARD_AUDIT_101_109, x => x.id, state.lastItemId);
      return { kind: 'board_audit', item, speedMs: 5200 };
    }
    const trapTon = TON_PLUS_ITEMS.filter(x => x.traps && Object.keys(x.traps).length > 0);
    if (!state.inTrial && !state.ghostMode) {
      const stProg = mastery.getStageStampProgress('LEVEL_8');
      const curSp = getCurrentStageStamp('LEVEL_8');
      if (curSp && (!stProg.trialUnlocked || state.activeStampByStage.LEVEL_8)) {
        if (curSp.id === 'l8_s1_sods') {
          const item = mastery.pickNext(SODS_LAW_ITEMS, x => x.id, state.lastItemId);
          return { kind: 'sods', item, stampId: curSp.id, stageSubStage: 'l8_s1_sods', speedMs: 3800 };
        }
        if (curSp.id === 'l8_s2_audit') {
          if (Math.random() < 0.65) {
            const item = mastery.pickNext(BOARD_AUDIT_101_109, x => x.id, state.lastItemId);
            return { kind: 'board_audit', item, stampId: curSp.id, stageSubStage: 'l8_s2_audit', speedMs: 5200 };
          }
          const item = mastery.pickNext(trapTon.length ? trapTon : TON_PLUS_ITEMS, x => x.id, state.lastItemId);
          return { kind: 'tonplus', item, stampId: curSp.id, stageSubStage: 'l8_s2_audit', speedMs: 4400 };
        }
        if (curSp.id === 'l8_s3_bogey') {
          const item = mastery.pickNext(BOGEY_ITEMS, x => x.id, state.lastItemId);
          return { kind: 'bogey', item, stampId: curSp.id, stageSubStage: 'l8_s3_bogey', speedMs: 3600 };
        }
      }
    }
    const r8 = Math.random();
    if (r8 < 0.45) {
      const item = mastery.pickNext(BOGEY_ITEMS, x => x.id, state.lastItemId);
      return { kind: 'bogey', item, stageSubStage: state.inTrial ? null : '8_3_bogey', speedMs: 3600 };
    }
    if (r8 < 0.78) {
      const item = mastery.pickNext(BOARD_AUDIT_101_109, x => x.id, state.lastItemId);
      return { kind: 'board_audit', item, stageSubStage: state.inTrial ? null : '8_3_bogey', speedMs: 5200 };
    }
    const item = mastery.pickNext(SODS_LAW_ITEMS, x => x.id, state.lastItemId);
    return { kind: 'sods', item, stageSubStage: state.inTrial ? null : '8_3_bogey', speedMs: 3800 };
  }

  // LEVEL 9: Championship 501 vs. 5 Physics Bots + Live Board-Management Auditor
  if (stageId === 'LEVEL_9') {
    if (state.match501.finished) resetMatch501();
    return {
      kind: 'match501',
      id: 'L9_V' + state.match501.visitNum,
      startScore: state.match501.playerScore,
      rivalScore: state.match501.rivalScore,
      speedMs: 18000,
      chalkSpeedMs: 14500,
    };
  }

  return nextChallengeForStage('LEVEL_0');
}

function challengeItemId(ch) {
  if (!ch) return 'NONE';
  if (ch.kind === 'g44') return 'G44_' + ch.item.score;
  if (ch.item) return ch.item.id;
  return ch.id;
}

const STAGE_STEPUP_CALLS = {
  // Level 3: Treble+Single -> Two-Treble -> 3-Dart Anchor+3rd -> Throw Your Own 3 -> Full 3-Dart Flow
  '3_1b_2t': {
    alwaysAnnounce: true,
    callout: '⬆️ NOW TRY TWO-TREBLE COMBOS!',
    clipId: 'kev_l3_step_2t',
    line: "Nice one on Treble + Single pairs! Now let's try Two-Treble combos — like 2× T20 = 120, T20 + T19 = 117, and 2× T19 = 114!",
  },
  '3_2_anchor3': {
    callout: '⬆️ STEP UP · 3 DARTS (ANCHOR + 3RD)!',
    clipId: 'kev_l3_step_3d',
    line: "Anchors locked! Now let's step up to all 3 darts — call the 2-dart gold anchor pair first, then count on with the 3rd dart!",
  },
  '3_3_throw': {
    alwaysAnnounce: true,
    callout: '🎯 YOUR DARTS · THROW 3 & CALL IT!',
    clipId: 'kev_l3_step_throw',
    line: "Anchors nailed! Now grab your darts — throw three yourself at twenty and add up your own visit!",
  },
  '3_3_full': {
    callout: '⬆️ STEP UP · FULL 3-DART VISITS!',
    clipId: 'kev_l3_step_full',
    line: "Proper Croupier now! Time for full 3-dart pub visits in one clean call — keep an eye on the dart strip and 2× badges!",
  },
  // Level 4: 3-Part Bridge -> Your Throw + Fast Hop -> Full 260 Countdown
  '4_2_throw': {
    callout: '⬆️ STEP UP · THROW 3 & CHALK IT!',
    clipId: 'kev_l4_step_throw',
    line: "You've cracked the three-part hundred hop! Now grab your darts — throw three yourself and chalk your own score off 301!",
  },
  '4_3_flow': {
    callout: '⬆️ STEP UP · FULL 260 MATCH RHYTHM!',
    clipId: 'kev_l4_step_flow',
    line: "Proper pub rhythm now! Full 260 countdown at match pace — nail these last two visits and you're ready for your Trial!",
  },
  // Level 5: Core Fav Double -> 50 Playbook & Safe Wedges -> All Doubles Mix
  '5_2_playbook': {
    callout: '⬆️ STEP UP · 50 PLAYBOOK & SAFE WEDGES!',
    clipId: 'kev_l5_step_playbook',
    line: "Spot on with your favourite double! Now let's step up to the 50 Playbook and the 46 and 48 safe wedges — aim high on the wire so both singles leave a clean double!",
  },
  '5_3_all': {
    callout: '⬆️ STEP UP · ALL BELOW-60 SETUPS!',
    clipId: 'kev_l5_step_all',
    line: "Proper double smith now! Full Below-60 mix — including D14, D12, and D4 setups cold!",
  },
  // Level 6: Rule of 25 (60s) -> 5 Red Outlaws -> Rules 30 & 35 -> Full Golden 44
  '6_1b_reds': {
    alwaysAnnounce: true,
    callout: '⬆️ MEET THE 5 RED OUTLAWS!',
    clipId: 'kev_l6_step_reds',
    line: "Rule of 25 locked in! Now meet the five Red Outlaws — 73, 81, 83, 86, and 93 — the only five pattern-breakers in the Golden 44!",
  },
  '6_2_r3035': {
    callout: '⬆️ STEP UP · RULES OF 30 & 35!',
    clipId: 'kev_l6_step_3035',
    line: "Red Outlaws sorted! Now let's climb into the 70s and 80s — same trick, just add up to 30 for the 70s, and 35 for the 80s!",
  },
  '6_3_full': {
    callout: '⬆️ STEP UP · FULL GOLDEN 44 MIX!',
    clipId: 'kev_l6_step_full',
    line: "Proper Golden 44 caller now! Time for the full mix — Green quick wins, Red Outlaws, and every finish from 61 to 100!",
  },
  // Level 7: Rule of 40 -> Single-Miss (-20) -> Rule of 43 -> Two-T19 (-14) & Full 101-170
  '7_2_bridges': {
    callout: '⬆️ STEP UP · RULE OF 43 (+43 T19)!',
    clipId: null,
    line: "Rule of 40 and the Miss Rule sorted! Now let's step up to Rule of 43 on Treble 19 — drop the one and add 43 straight into your Golden 44!",
  },
  '7_3_two19': {
    callout: '⬆️ STEP UP · TWO-T19 (−14) & BIG FISH!',
    clipId: 'kev_l7_step_two19',
    line: "Now for the heavy artillery — Two Treble 19s minus 14, Treble 18 starts, and full Ton-Plus finishes up to the Big Fish!",
  },
  // Level 8: Sod's Law -> 5-Treble Splash Audits -> 7 Bogeys & Teen Covers
  '8_2_audit': {
    callout: '⬆️ STEP UP · 5-TREBLE SPLASH AUDITS!',
    clipId: 'kev_l8_step_audit',
    line: "Nice work on Sod's Law! Now let's try Five-Treble Splash Audits — inspect the neighbouring singles on 101 to 109 so a wire slip never traps you on a bogey!",
  },
  '8_3_bogey': {
    callout: '⬆️ FINAL STEP · BOGEY WARFARE!',
    clipId: 'kev_l8_step_bogey',
    line: "Final pub masterclass — Bogey Warfare! Spot 179 to 308 and hit the Teen Cover so you always step up on 170 or 160!",
  },
};

function announceSubStageStepUp(ch) {
  if (!ch || state.ghostMode || state.inTrial || ch.isIntroDemo || state.theaterOpen) return;
  const subKey = ch.stageSubStage || (ch.l3SubStage ? `3_${ch.l3SubStage}` : null);
  if (!subKey) return;
  const prevSub = state.lastSubStage;
  if (subKey === prevSub) return;
  state.lastSubStage = subKey;
  if (ch.l3SubStage) state.lastL3SubStage = ch.l3SubStage;
  const spec = STAGE_STEPUP_CALLS[subKey];
  if (!spec) return;
  if (!prevSub && !spec.alwaysAnnounce) return;
  trev.unlockCast('kev');
  spawnCallout(spec.callout, { center: true, style: 'gold' });
  trev.say(spec.line, {
    speaker: 'kev', mood: 'cheer', holdMs: 4600, forceOpen: true, speak: true, clipId: spec.clipId,
  });
}

function loadChallenge(ch) {
  if (state.advanceTimerId) { clearTimeout(state.advanceTimerId); state.advanceTimerId = null; }
  state.rivalSkipFn = null;
  state.bevMatchVisitActive = false;
  cancelAimGauge();
  clearDarts();
  clearGroup(overlayGroup);
  clearVisitDartReadout();
  state.challenge = ch;
  state.lastItemId = challengeItemId(ch);
  state.stepIndex = 0;
  state.usedHint = false;
  state.hintShown = false;
  state.busy = false;
  state.bellChimed = false;
  state.challengeStartMs = performance.now();
  state.ghostTimer = 0;

  const id = state.lastItemId;
  const isNoHintAssessment = Boolean(state.inTrial || state.dailyRun || state.stage === 'CALIBRATION' || (ch && ch.isG44Exam));
  const rawTier = isNoHintAssessment ? 3 : state.hintMode === 'always' ? 1 : state.hintMode === 'blind' ? 3 : mastery.tier(id, ch.speedMs || 3000);
  // Global Retrieval-First Rule: on Auto-Fade across Levels 1–8, NEVER flash the glowing answer bed immediately!
  // Show the verbal rule cue on the Left Slate, give 4.5s to recall cold, and only glow the bed on hesitation or Cue [H].
  const allowInstantL0Guide = state.stage === 'LEVEL_0' && mastery.getPips('LEVEL_0') < 3;
  const useDelayedRetrieval = Boolean(
    !isNoHintAssessment && !ch.isIntroDemo && !state.ghostMode && state.hintMode === 'auto'
    && rawTier === 1 && !allowInstantL0Guide
  );
  const tier = useDelayedRetrieval ? 2 : rawTier;
  ch.delayedHintMs = useDelayedRetrieval ? 4500 : null;
  ch.visualHintShown = false;
  if (useDelayedRetrieval && !mastery.data.seenDesirableDiffTip && !state.theaterOpen && !state.tutorialActive && !state.clinicActive && !isPubModeModalOpen()) {
    mastery.data.seenDesirableDiffTip = true;
    mastery.save();
    trev.say(
      "Quick tip — no instant glow now! Pulling the bed out of your own head first is what earns your brass pips and actually makes it stick at the real oche!",
      { speaker: trev.canUseKev() ? 'kev' : 'trev', mood: 'cheer', holdMs: 4200, forceOpen: true, speak: true, clipId: 'kev_desirable_diff' }
    );
  }
  updateTierBadge(tier);
  elRivalTag.style.display = 'none';
  setBridgeBadge(null);
  const V = actionVerb();
  const modeTag = state.dailyRun
    ? `Daily #${state.dailyRun.dayNumber} · ${state.dailyRun.index + 1}/${state.dailyRun.total}`
    : state.warmUpRun
      ? `${state.warmUpRun.mode === 'first_pint' ? '🍺 First Pint' : '🎯 Bottleneck'} ${Math.min(state.warmUpRun.total, state.warmUpRun.done + 1)}/${state.warmUpRun.total}`
      : ch.isPubCurveball
        ? '⚡ Pub Curveball · Spaced Mix'
        : state.stage === 'CALIBRATION' ? 'Placement' : state.inTrial ? 'Pub Trial' : null;
  announceSubStageStepUp(ch);

  // Configure per challenge type
  if (ch.kind === 'board_basics') {
    const it = ch.item;
    state.dartsLeft = 3;
    if (typeof renderHandDarts === 'function') renderHandDarts();
    elPromptSub.textContent = `${modeTag || 'Level 0'} · Meet the Board (Act ${it.act || 1}/3)`;
    elScoreBig.textContent = it.score ? String(it.score) : it.target;
    elPromptTask.textContent = it.prompt;
    showNumpad(false);
    renderChalkboard({
      header: 'LEVEL 0 · BOARD ANATOMY',
      big: it.score ? it.score : it.target,
      sub: it.mode === 'odd_even' ? 'Odd → Even Double-Out Setup' : it.mode === 'sector' ? 'Clock-Face Geography' : 'Read the 4 Rings',
      lines: [
        tier === 1 ? it.cue : 'Outer thin = Double · Inner thin = Treble · Green = 25 · Red = 50',
        it.mode === 'odd_even' ? 'Odd scores need an odd single to leave an EVEN double!' : 'Hover any bed on the 3D board to preview its name!',
      ],
    });
    if (tier === 1) applyChallengeHint(true);
  } else if (ch.kind === 'miss_rule') {
    const it = ch.item;
    state.dartsLeft = 0;
    state.remainingScore = it.score;
    const sv = bedValue(it.landed);
    const addBack = 20 - sv;
    const isBull90 = it.kind === 'bull90';
    const missStageLbl = isBull90 ? 'Level 7 · 90–95 Center' : 'Level 5 · Miss Rule';
    elPromptSub.textContent = `${modeTag || missStageLbl} (${isBull90 ? '90–95 Bull/25' : '−20 Add-Back'})`;
    elScoreBig.textContent = `${it.score} − ${it.landed}`;
    elPromptTask.textContent = `Aimed ${it.aimed}, slipped into ${it.landed} (${sv}) — CALL what's left!`;
    showNumpad(true);
    const p = bedToXY(it.landed, { jitter: 0.04 });
    throwDartTo(p.x, p.y, { kind: it.landed === 'BULL' ? 'BULL' : it.landed === '25' ? '25' : 'S', accent: 0x2b4a69 });
    setMethodBadge(isBull90 ? '90–95 BULL/25' : `MISS RESCUE · DROP 20, +${addBack}`, 'fdi-70');
    const missSteps = isBull90
      ? [
          { badge: '①', text: sv === 50 ? 'Bull (50) off 90–95 -> same last digit!' : 'Outer 25 off 90–95 -> +5 to last digit!', state: 'active' },
          { badge: '②', text: `${it.score} − ${sv}  =  ?`, state: 'next' },
        ]
      : [
          { badge: '①', text: `Drop 20: ${it.score} − 20  =  ${it.score - 20}`, state: tier === 1 ? 'done' : 'active' },
          { badge: '②', text: `Add back +${addBack}: ${tier === 1 ? `${it.score - 20} + ${addBack} = ?` : '(press [Tab] to Hop −20!)'}`, state: tier === 1 ? 'active' : 'next' },
        ];
    renderChalkboard({
      header: isBull90 ? 'LEVEL 7 · 90–95 CENTER' : 'LEVEL 5 · MISS RESCUE (−20)',
      big: `${it.score} − ${sv}`,
      sub: `Aimed ${it.aimed} → slipped ${it.landed} (${sv})`,
      chalkSteps: missSteps,
      footer: 'Type remaining score & press CALL!',
    });
    if (tier === 1) applyChallengeHint(true);
  } else if (ch.kind === 'double_find') {
    state.dartsLeft = 1;
    elPromptSub.textContent = `${modeTag || 'Level 1'} · Find Double`;
    elScoreBig.textContent = String(ch.val);
    elPromptTask.textContent = `${V} the double worth ${ch.val}`;
    showNumpad(false);
    renderChalkboard({ header: 'LEVEL 1 · DOUBLES', big: ch.val, sub: 'Find the double bed', lines: tier === 1 ? [ch.cue] : ['Locate on the 3D board (<2s)'] });
    if (tier === 1) applyChallengeHint(true);
  } else if (ch.kind === 'double_val') {
    state.dartsLeft = 1;
    elPromptSub.textContent = `${modeTag || 'Level 1'} · Double Value`;
    elScoreBig.textContent = ch.target;
    elPromptTask.textContent = `Enter the value of ${ch.target} & press CALL`;
    showNumpad(true);
    showBoardOverlays({ highlights: [{ code: ch.target, color: 0xf3cc7d, opacity: 0.56 }] });
    renderChalkboard({ header: 'LEVEL 1 · DOUBLES', big: ch.target, sub: 'Type total & press CALL', lines: ['2 × sector number (press Cue [H] if stuck)'] });
  } else if (ch.kind === 'halving') {
    state.dartsLeft = 2;
    elPromptSub.textContent = `${modeTag || 'Level 1'} · Halving Escape`;
    elScoreBig.textContent = ch.start;
    elPromptTask.textContent = `Missed ${ch.start} inside -> ${V.toLowerCase()} next double!`;
    showNumpad(false);
    const p = bedToXY('S' + ch.start.slice(1), { inner: false });
    throwDartTo(p.x, p.y, { kind: 'S' });
    renderChalkboard({ header: 'HALVING ESCAPE', big: ch.start, sub: `Inside single hit!`, lines: [tier === 1 ? ch.cue : 'Halve the double cleanly'] });
    if (tier === 1) applyChallengeHint(true);
    if (!state.ghostMode && !state.inTrial && !mastery.data.seenL1HalvingIntro) {
      mastery.data.seenL1HalvingIntro = true;
      mastery.save();
      trev.say("Inside miss, mate! Don't panic — when you hit the single inside a fat double, halve straight down the even chain: D16 → D8 → D4 → D2 → D1!", {
        speaker: 'trev', mood: 'cheer', holdMs: 4800, forceOpen: true, speak: false,
      });
    }
  } else if (ch.kind === 'treble_find') {
    state.dartsLeft = 1;
    elPromptSub.textContent = `${modeTag || 'Level 2'} · Find Treble`;
    elScoreBig.textContent = String(ch.val);
    elPromptTask.textContent = `${V} the treble worth ${ch.val}`;
    showNumpad(false);
    renderChalkboard({ header: 'LEVEL 2 · TREBLES', big: ch.val, sub: '1.4× weighted (20–15 + neighbors)', lines: [tier === 1 ? ch.cue : 'Instant recall (<2s)'] });
    if (tier === 1) applyChallengeHint(true);
  } else if (ch.kind === 'treble_val') {
    state.dartsLeft = 1;
    elPromptSub.textContent = `${modeTag || 'Level 2'} · Treble Value`;
    elScoreBig.textContent = ch.target;
    elPromptTask.textContent = `Enter the value of ${ch.target} & press CALL`;
    showNumpad(true);
    showBoardOverlays({ highlights: [{ code: ch.target, color: 0xf3cc7d, opacity: 0.62 }] });
    renderChalkboard({ header: 'LEVEL 2 · TREBLES', big: ch.target, sub: 'Type value (<2s)', lines: ['3 × sector number (press Cue [H] if stuck)'] });
  } else if (ch.kind === 'marking') {
    const it = ch.item;
    const nDarts = it.darts.length;
    state.dartsLeft = 0;
    const laidOut = layoutVisitDartCoords(it.darts);
    ch.dartCoords = laidOut.map(d => ({ code: d.code, x: d.x, y: d.y, yawBias: d.yawBias }));

    if (nDarts === 2) {
      // PART 1A (Treble + Single) or PART 1B (Two-Treble Combos) — STRICTLY 2 DARTS!
      const isTwoT = it.darts[0][0] === 'T' && it.darts[1][0] === 'T';
      const partTag = isTwoT ? 'PART 1B · TWO-TREBLE COMBO' : 'PART 1A · TREBLE + SINGLE PAIR';
      setMethodBadge(partTag, isTwoT ? 'fdi-70' : 'fdi-60');
      elPromptSub.textContent = `${modeTag || (isTwoT ? 'Level 3 · Part 1B' : 'Level 3 · Part 1A')} · ${isTwoT ? 'Two-Treble Combo' : 'Treble + Single Pair'}`;
      elScoreBig.textContent = `${it.darts[0]} + ${it.darts[1]}`;
      elPromptTask.textContent = isTwoT
        ? `2 TREBLES ONLY — lock in this Two-Treble combo (${it.darts[0]} + ${it.darts[1]} = ?) & press CALL!`
        : `2 DARTS ONLY — lock in this Treble + Single anchor (${it.darts[0]} + ${it.darts[1]} = ?) & press CALL!`;
      showNumpad(true);
      laidOut.forEach((p, idx) => {
        const code = p.code;
        throwDartTo(p.x, p.y, { kind: code === 'BULL' ? 'BULL' : code[0], delay: idx * 0.14, ringHex: 0xffd76a, accent: 0x8f231e, yawBias: p.yawBias });
      });
      const rings = ch.dartCoords.map(dc => ({ x: dc.x, y: dc.y, color: 0xffd76a }));
      showBoardOverlays({ groupRings: rings });
      setVisitDartReadout(it.darts, ch.dartCoords, { anchorIdx: [0, 1], labelPrefix: isTwoT ? '2 TREBLES:' : '2 DARTS:' });
      renderChalkboard({
        header: partTag,
        big: `${it.darts[0]} + ${it.darts[1]}`,
        sub: isTwoT ? 'Step-up: Two-Treble combo (2 darts only)!' : 'Only 2 darts on the board — lock this T+S anchor cold!',
        chalkSteps: [
          { badge: '①', text: `${it.darts[0]} (${bedValue(it.darts[0])}) + ${it.darts[1]} (${bedValue(it.darts[1])})  =  ?`, state: 'active' },
          { badge: '★', text: isTwoT ? 'Next step: add a 3rd dart onto it!' : 'Next step: Two-Treble combos!', state: 'next' },
        ],
        footer: isTwoT ? 'Two-Treble anchor · Type total & CALL' : '2-dart T+S combo · Type total & CALL',
      });
    } else if (ch.twoStep && nDarts === 3) {
      // PART 2: 3 Darts tested in 2 steps — Step 1/2 Anchor Pair -> Step 2/2 Count On + 3rd Dart!
      const pair = getMarkingPairInfo(it);
      ch.pairInfo = pair;
      ch.markingStep = 'pair';
      setMethodBadge(`PART 2 · STEP 1/2: ANCHOR (${pair.pairLabel})`, 'fdi-70');
      elPromptSub.textContent = `${modeTag || 'Level 3 · Part 2'} · 3 Darts (Step 1/2: Anchor Pair)`;
      elScoreBig.textContent = pair.pairLabel;
      elPromptTask.textContent = `Step 1/2: Call the 2 gold anchor darts FIRST (${pair.pairLabel} = ?)!`;
      showNumpad(true);
      laidOut.forEach((p, idx) => {
        const code = p.code;
        const isOdd = idx === pair.oddIdx;
        throwDartTo(p.x, p.y, {
          kind: code === 'BULL' ? 'BULL' : code[0],
          delay: idx * 0.13,
          ringHex: isOdd ? 0x7ba3c4 : 0xffd76a,
          accent: isOdd ? 0x2b4a69 : 0x8f231e,
          yawBias: p.yawBias,
        });
      });
      const rings = ch.dartCoords.map((dc, idx) => ({
        x: dc.x, y: dc.y, color: idx === pair.oddIdx ? 0x5c7f9e : 0xffd76a,
      }));
      showBoardOverlays({ groupRings: rings });
      setVisitDartReadout(it.darts, ch.dartCoords, { anchorIdx: pair.groupIdx, oddIdx: pair.oddIdx, labelPrefix: '3 DARTS:' });
      renderChalkboard({
        header: 'PART 2 · ANCHOR + 3RD DART',
        big: 'STEP 1 OF 2',
        sub: `3 darts stuck · Spot the gold pair first!`,
        chalkSteps: [
          { badge: '①', text: `Gold pair:  ${pair.pairLabel}  =  ?`, state: 'active' },
          { badge: '②', text: `Then add 3rd:  + ${pair.thirdDart} (${pair.thirdVal})`, state: 'next' },
        ],
        footer: 'Step 1: Call the 2-dart anchor first!',
      });
    } else {
      // PART 3 & Trial: Full 3-Dart Visit in 1 call (with optional Act 3 Pub Mini-Chalker framing!)
      const mcRv = ch.miniChalkRival ? (BOT_PROFILES[ch.miniChalkRival] || BOT_PROFILES.big_dave) : null;
      setMethodBadge(state.inTrial ? null : (mcRv ? `📝 MINI-CHALK · ${mcRv.short.toUpperCase()}` : 'PART 3 · 3-DART VISIT'), mcRv ? 'fdi-70' : 'fdi-80');
      elPromptSub.textContent = mcRv
        ? `Level 3 · Mini-Chalk (${mcRv.short}'s Visit)`
        : `${modeTag || 'Level 3'} · 3-Dart Adding`;
      elScoreBig.textContent = mcRv ? `${mcRv.short} ?` : '???';
      elPromptTask.textContent = mcRv
        ? `${mcRv.name} just threw — call their 3-dart visit for the pub slate!`
        : 'All 3 darts in the board — snap the pair, count on & CALL!';
      showNumpad(true);
      laidOut.forEach((p, idx) => {
        const code = p.code;
        throwDartTo(p.x, p.y, {
          kind: code === 'BULL' ? 'BULL' : code[0],
          delay: idx * 0.13,
          accent: mcRv ? mcRv.flightHex : (idx === it.oddIdx ? 0x2b4a69 : 0x8f231e),
          yawBias: p.yawBias,
        });
      });
      setVisitDartReadout(it.darts, ch.dartCoords, { labelPrefix: mcRv ? `${mcRv.short.toUpperCase()}:` : '3 DARTS:' });
      const snap = buildCroupierSnap(it.darts);
      const dartLabels = it.darts.map(d => d === 'MISS' ? 'MISS (0)' : d).join(' · ');
      renderChalkboard({
        header: mcRv ? `📝 MINI-CHALK · ${mcRv.short.toUpperCase()}` : 'LEVEL 3 · 3-DART VISIT',
        big: 'ADD 3 DARTS',
        sub: mcRv ? `${mcRv.short}'s darts: ${dartLabels}` : `Darts: ${dartLabels}`,
        lines: [
          mcRv ? `Practice chalking ${mcRv.short}'s visit before Chalker Shift I!` : '1. Spot your 2-dart anchor pair first.',
          tier === 1
            ? `2. Pair first: ${snap.snapPrompt} = ?`
            : '2. Count on with the 3rd dart.',
          '3. Press [Tab] (Snap Pair) to circle the anchor!',
        ],
        footer: mcRv ? `Call ${mcRv.short}'s visit total & press CALL` : 'Type 3-dart total below & press CALL',
      });
      if (tier === 1) applyChallengeHint(true);
    }
  } else if (ch.kind === 'sector_combo') {
    const sec = ch.targetSector;
    const m = ch.spreadMap || getSectorSpreadMap(sec);
    const isSw = Boolean(ch.isSwitch && ch.route);
    const swRingsThrow = isSw
      ? ch.route.map((s, i) => ({ sector: s, color: i === 0 ? 0xffd76a : 0xcfa95c, opacity: i === 0 ? 0.96 : 0.36, pulse: i === 0 }))
      : [{ sector: sec, color: 0xffd76a, opacity: 0.96, pulse: true }];
    const swRingsCall = isSw
      ? ch.route.map((s, i) => ({ sector: s, color: i === 0 ? 0xffd76a : i === 1 ? 0xf3a85b : 0x8cc9f0, opacity: 0.92, pulse: i === 0 }))
      : [{ sector: sec, color: 0xffd76a, opacity: 0.96, pulse: true }];
    setMethodBadge(isSw ? `SWITCH · ${ch.routeLabel}` : `TARGET ${sec} · ±1:${m.adj.join('/')}`, 'fdi-70');
    if (ch.throwMode === 'throw') {
      ch.phase = 'throw';
      ch.darts = [];
      ch.dartCoords = [];
      if (isSw) {
        ch.targetSector = ch.route[0];
        ch.spreadMap = getSectorSpreadMap(ch.route[0]);
      }
      state.dartsLeft = 3;
      elPromptSub.textContent = isSw
        ? `${modeTag || 'Level 3'} · Cover Switch ${ch.routeLabel} (You Throw)`
        : `${modeTag || 'Level 3'} · Target ${sec} Combos (You Throw)`;
      elScoreBig.textContent = `T${ch.targetSector}`;
      elPromptTask.textContent = isSw
        ? `Dart 1/3: Throw at Target ${ch.route[0]} (gold ring) — then switch ${ch.route[1]} → ${ch.route[2]}!`
        : `Throw 3 darts at Target ${sec} (gold ring) — then add your combo!`;
      showNumpad(false);
      showBoardOverlays({
        numberRings: swRingsThrow,
        highlights: [{ code: 'T' + ch.targetSector, color: 0xf3cc7d, opacity: 0.38, pulse: true }],
      });
      renderChalkboard({
        header: isSw ? `SWITCH · ${ch.routeLabel}` : `TARGET ${sec} · YOUR THROW`,
        big: `T${ch.targetSector}`,
        sub: isSw ? `High → Low Cover Route (3 darts)` : `±1: ${m.adj.join('/')} · Wild ±2: ${m.wild.join('/')}`,
        lines: isSw
          ? [
              `1. Dart 1 -> Target ${ch.route[0]} (12 o'clock / high).`,
              `2. Dart 2 -> Switch to ${ch.route[1]} · Dart 3 -> ${ch.route[2]}!`,
              '3. Watch all 3 land — then call the total!',
            ]
          : [
              `1. Aim T${sec} & throw 3 darts (wide scatter live!).`,
              '2. High = Double/Miss(0) · Low = 25/Bull!',
              '3. Watch all 3 land — then call the total!',
            ],
        footer: isSw ? 'Press [Space] after each dart to jump to next target!' : 'Press [Space] between darts to re-lock!',
      });
    } else {
      ch.phase = 'call';
      state.dartsLeft = 0;
      elPromptSub.textContent = isSw
        ? `${modeTag || 'Level 3'} · Cover Switch ${ch.routeLabel} (Machine)`
        : `${modeTag || 'Level 3'} · Target ${sec} Combos (Machine)`;
      elScoreBig.textContent = '???';
      elPromptTask.textContent = isSw
        ? `High→Low Switch (${ch.routeLabel}) — add all 3 darts & CALL!`
        : `Target ${sec} (±1: ${m.adj.join('/')}, ±2: ${m.wild.join('/')}) — add all 3 darts & CALL!`;
      showNumpad(true);
      showBoardOverlays({ numberRings: swRingsCall });
      ch.dartCoords.forEach((dc, idx) => {
        const k = dc.code === 'BULL' ? 'BULL' : dc.code === 'MISS' ? 'MISS' : dc.code[0];
        throwDartTo(dc.x, dc.y, { kind: k, delay: idx * (isSw ? 0.18 : 0.13), accent: idx === ch.oddIdx ? 0x2b4a69 : 0x8f231e, yawBias: dc.yawBias || 0 });
      });
      setVisitDartReadout(ch.darts, ch.dartCoords, { labelPrefix: '3 DARTS:' });
      const snap = buildCroupierSnap(ch.darts);
      const hasMiss = ch.darts.includes('MISS');
      const dartListTxt = ch.darts.map(d => d === 'MISS' ? 'MISS (0)' : d).join(' · ');
      renderChalkboard({
        header: isSw ? `SWITCH · ${ch.routeLabel}` : `TARGET ${sec} · COMBOS`,
        big: 'ADD 3 DARTS',
        sub: hasMiss ? `Darts: ${dartListTxt} (miss = 0!)` : (isSw ? `Darts: ${dartListTxt}` : `±1: ${m.adj.join('/')} · Wild ±2: ${m.wild.join('/')} · Bull/Miss`),
        lines: [
          hasMiss ? `1. Watch: ${ch.darts.filter(d => d === 'MISS').length} dart missed outside (= 0 pts)!` : '1. Read all 3 arrows (watch D, 25/Bull & Miss 0!).',
          tier === 1 ? `2. ${snap.snapPrompt} = ?` : '2. Snap the 2 biggest darts first (Croupier Snap).',
          '3. Press [Tab] to circle 2 easy darts, then CALL!',
        ],
        footer: 'Type total below & press CALL',
      });
      if (tier === 1) applyChallengeHint(true);
    }
    if (isSw && !state.ghostMode && !state.theaterOpen && !state.seenSwitchComboTip) {
      state.seenSwitchComboTip = true;
      trev.unlockCast('kev');
      trev.say(`Cover-Shot Switch (${ch.routeLabel})! Snap the 2 biggest darts together first, then add the 3rd.`, {
        speaker: 'kev', mood: 'cheer', holdMs: 3200, forceOpen: true, speak: true, clipId: 'kev_l3_step_full', demoId: 'kev_switch_combos',
      });
    } else if (!isSw && !state.ghostMode && !state.theaterOpen && !state.seenSectorComboTip && ch.stageSubStage !== '3_3_throw') {
      state.seenSectorComboTip = true;
      trev.unlockCast('kev');
      trev.say(`Target ${sec}s Combo! Group 2 familiar darts first, then add the 3rd — watch for doubles, 25/Bull & misses (0)!`, {
        speaker: 'kev', mood: 'cheer', holdMs: 3200, forceOpen: true, speak: true, clipId: 'kev_l3_step_full', demoId: 'kev_sector_combos',
      });
    }
  } else if (ch.kind === 'countdown301') {
    ch.darts = [];
    ch.dartCoords = [];
    ch.visitTotal = 0;
    ch.expectedRem = ch.startScore;
    ch.bogeyWatchRem = null;
    ch.subMethod = null;
    if (ch.visitMode === 'throw') {
      ch.phase = 'throw';
      state.dartsLeft = 3;
      state.remainingScore = ch.startScore;
      elPromptSub.textContent = `${modeTag || 'Level 4'} · 301 (Your Throw)`;
      elScoreBig.textContent = String(ch.startScore);
      elPromptTask.textContent = `${V} 3 darts on the board — then chalk & subtract!`;
      showNumpad(false);
      draw301Slate({
        startOverride: ch.startScore,
        footer: 'YOUR THROW · 3 DARTS',
        footer2: state.aimMode === 'oche' ? 'Pull to PAUSE · Lift on GREEN' : state.aimMode === '3beat' ? '1·Focus → 2·Line → 3·Height' : state.aimMode === '2beat' ? '1·Line → 2·Height' : 'Throw 3 darts, then chalk!',
      });
    } else {
      ch.phase = 'chalk_visit';
      state.dartsLeft = 0;
      const v = ch.visit;
      ch.darts = v.darts.slice();
      ch.visitTotal = v.total;
      ch.expectedRem = ch.startScore - v.total;
      const mcRv4 = ch.miniChalkRival ? (BOT_PROFILES[ch.miniChalkRival] || BOT_PROFILES.big_dave) : null;
      if (mcRv4) setMethodBadge(`📝 SHIFT PREVIEW · ${mcRv4.short.toUpperCase()}`, 'fdi-70');
      elPromptSub.textContent = mcRv4
        ? `Level 4 · Chalk ${mcRv4.short}'s Column (Step 1/2)`
        : `${modeTag || 'Level 4'} · Pub Chalker (Step 1/2)`;
      elScoreBig.textContent = String(ch.startScore);
      elPromptTask.textContent = mcRv4
        ? `Step 1: Add ${mcRv4.short}'s 3 darts, then chalk their column!`
        : 'Step 1: Add the 3 darts & CALL the visit total!';
      showNumpad(true);
      const laidOut301 = layoutVisitDartCoords(v.darts);
      laidOut301.forEach((p, idx) => {
        const code = p.code;
        ch.dartCoords.push({ code, x: p.x, y: p.y, yawBias: p.yawBias });
        throwDartTo(p.x, p.y, { kind: code === 'BULL' ? 'BULL' : code[0], delay: idx * 0.13, accent: mcRv4 ? mcRv4.flightHex : (idx === v.oddIdx ? 0x2b4a69 : 0x8f231e), yawBias: p.yawBias });
      });
      setVisitDartReadout(v.darts, ch.dartCoords, { labelPrefix: mcRv4 ? `${mcRv4.short.toUpperCase()}:` : '3 DARTS:' });
      draw301Slate({
        startOverride: ch.startScore,
        pending: { scored: '?', rem: '…' },
        footer: mcRv4 ? `${mcRv4.short.toUpperCase()} ON ${ch.startScore}: ${v.darts.join(' + ')}` : `DARTS: ${v.darts.join(' + ')}`,
        footer2: tier === 1 ? v.cue : (mcRv4 ? `Chalker Shift I preview — call ${mcRv4.short}'s visit!` : 'Step 1: Call the 3-dart visit total!'),
      });
      if (tier === 1) applyChallengeHint(true);
    }
  } else if (ch.kind === 'fdi_pair') {
    const fdi = getFdiRule(ch.score);
    ch.fdi = fdi;
    ch.foundT = ch.variant === 'partner';
    ch.foundD = false;
    state.remainingScore = ch.score;
    state.dartsLeft = ch.foundT ? 1 : 2;
    const hideSum = Boolean(ch.hideRuleSum || state.inTrial) && state.hintMode !== 'always';
    if (hideSum) setMethodBadge(`${fdi.decade} PAIR HUNT · RECALL 25/30/35`, 'fdi-80');
    else setBridgeBadge(fdi, 'PAIR HUNTER');
    elPromptSub.textContent = hideSum
      ? `${modeTag || 'Level 6'} · FDI Pair Hunter (${fdi.decade} — Cold Sum)`
      : `${modeTag || 'Level 6'} · FDI Pair Hunter (Rule of ${fdi.sum})`;
    elScoreBig.textContent = String(ch.score);
    elPromptTask.textContent = ch.foundT
      ? (hideSum
          ? `${fdi.tNum} is circled! Recall the ${fdi.decade} rule (25/30/35) & ${V.toLowerCase()} its partner!`
          : `${fdi.tNum} is circled! ${V} its partner on the outer ring (${fdi.tNum} + ? = ${fdi.sum})`)
      : (hideSum
          ? `${V} BOTH outer-ring numbers using the ${fdi.decade} rule (25 / 30 / 35)!`
          : `${V} BOTH outer-ring numbers adding to ${fdi.sum} (T + D = ${fdi.sum})!`);
    showNumpad(false);
    const isZeroPair = (ch.score % 10 === 0);
    renderChalkboard({
      header: hideSum ? `${fdi.decade.toUpperCase()} FDI · COLD RING HUNT` : `RULE OF ${fdi.sum} · RING HUNT`, big: ch.score,
      sub: hideSum
        ? `Recall which magic sum fits ${ch.score} (25 / 30 / 35)!`
        : (isZeroPair ? `${fdi.decade} Zero-Ending Rule -> T20 + ? = ${fdi.sum}` : `${fdi.decade} FDI · Put 1 in front -> Add to ${fdi.sum}`),
      chalkSteps: [
        {
          badge: ch.foundT ? '✓' : '①',
          text: isZeroPair
            ? `Zero-Ending (${ch.score}) -> always T20`
            : `Put 1 in front of ${ch.score % 10} -> T${fdi.tNum}`,
          state: ch.foundT ? 'done' : 'active',
        },
        {
          badge: '②',
          text: hideSum
            ? `Double: ${fdi.tNum} + ? = (25, 30, or 35?)`
            : `Double: ${fdi.tNum} + ? = ${fdi.sum} (Rule of ${fdi.sum})`,
          state: ch.foundT ? 'active' : 'next',
        },
        {
          badge: '★',
          text: `Safety net: single S${fdi.tNum} leaves ${fdi.miss}!`,
          state: 'next',
        },
      ],
      footer: ch.foundT ? `Click partner number on outer ring!` : `Click BOTH outer-ring numbers!`,
    });
    if (!state.ghostMode && !state.theaterOpen && !ch.isIntroDemo && !state.dailyRun && !state.inTrial && state.stage !== 'CALIBRATION' && !(state.g44Exam && state.g44Exam.active) && fdi && !state.seenFdiRules[fdi.sum]) {
      state.seenFdiRules[fdi.sum] = true;
      trev.explainFdiRule(fdi, { withProudDad: !state.introducedKevLive });
      state.introducedKevLive = true;
    }
    if (tier === 1) {
      applyChallengeHint(true);
    } else if (ch.foundT) {
      // Anchor T number glows brightly in gold; player hunts its D partner cold!
      showBoardOverlays(buildFdiNumberOverlays(fdi, { showT: true, showD: false, link: false }));
    }
  } else if (ch.kind === 'below60') {
    const it = ch.item;
    ch.recoveryMode = null;
    state.remainingScore = it.score;
    const use3Darts = state.matchFinishThrow && !state.ghostMode && !state.inTrial && !state.dailyRun && !ch.isIntroDemo;
    state.dartsLeft = use3Darts ? 3 : (it.darts || 2);
    const modeLbl = state.weakSideMode ? `Weak-Side (Off ${state.favDouble})` : `Fav: ${state.favDouble}`;
    const b60PartLbl = ch.stageSubStage === '5_1_core' ? 'Level 5 · Part 1'
      : ch.stageSubStage === '5_2_playbook' ? 'Level 5 · Part 2'
      : ch.stageSubStage === '5_3_all' ? 'Level 5 · Part 3' : 'Level 5';
    elPromptSub.textContent = `${modeTag || b60PartLbl} · Below-60 (${modeLbl})`;
    elScoreBig.textContent = String(it.score);
    elPromptTask.textContent = it.targetD === 'ANY'
      ? `${V} smart setup on ${it.score}`
      : `${V} single setup to leave ${it.targetD}`;
    showNumpad(false);
    const ruleLine = it.targetD === 'ANY'
      ? (it.score === 50 ? '50 Playbook: 2-3 darts -> T10/S10 (D20/D10)!' : 'Safe wedge: aim the wire where both singles leave a double!')
      : it.targetD === 'D20' ? 'D20 (40): Read straight off 40!'
      : it.targetD === 'D16' ? 'D16 (32): Take 2 off last digit (cap 52)!'
      : (it.targetD === 'D18' || it.targetD === 'D8') ? 'All 8s (D18 / D8): Add +4 to last digit!'
      : (it.targetD === 'D14' || it.targetD === 'D4') ? 'All 4s (D14 / D4): Add +2 to last digit!'
      : it.targetD === 'D12' ? 'D12 (24): Add +6 to last digit!'
      : 'D20: off 40 · D16: −2 · D18/D8: +4 · D14/D4: +2';
    renderChalkboard({
      header: state.weakSideMode ? 'WEAK-SIDE DRILL' : `BELOW 60 · ${it.targetD === 'ANY' ? 'PLAYBOOK' : it.targetD}`,
      big: it.score,
      sub: it.targetD === 'ANY' ? '50 Playbook / Safe Wedge' : `Target Double: ${it.targetD} (${bedValue(it.targetD)})`,
      chalkSteps: [
        { badge: '①', text: ruleLine, state: 'active' },
        { badge: '②', text: tier === 1 && !state.inTrial ? it.cue : `Single setup -> leaves ${it.targetD === 'ANY' ? 'clean double' : it.targetD}`, state: 'next' },
        { badge: '★', text: use3Darts ? '3 darts: Dart 2 double + Dart 3 recovery!' : 'Nail the setup clean!', state: 'next' },
      ],
      footer: `${V} the setup bed on the 3D board!`,
    });
    if (tier === 1) applyChallengeHint(true);
  } else if (ch.kind === 'g44') {
    const it = ch.item;
    const isExam = Boolean(ch.isG44Exam && state.g44Exam && state.g44Exam.active);
    const examTag = isExam ? `Golden 44 Exam ${state.g44Exam.index + 1}/${state.g44Exam.total}` : null;
    ch.recoveryMode = null;
    state.remainingScore = it.score;
    const use3Darts = state.matchFinishThrow && !isExam && !state.ghostMode && !state.inTrial && !state.dailyRun && !ch.isIntroDemo;
    state.dartsLeft = use3Darts ? 3 : 2;
    const fdi = getFdiRule(it.score);
    // Cold Discrimination: on Boundary-Contrast stamps, Cold Mix, Trials, Exam, Daily, Placement & Curveballs, hide family/rule labels so the player spots the pattern cold!
    const isColdDiscrimination = Boolean(
      isExam || state.inTrial || ch.coldBoundary || ch.stageSubStage === '6_3_full' || ch.isPubCurveball || state.dailyRun || state.stage === 'CALIBRATION'
    ) && state.hintMode !== 'always';
    if (isExam) setMethodBadge(`ZERO HINTS · ${state.g44Exam.index + 1}/${state.g44Exam.total}`, 'fdi-80');
    else if (isColdDiscrimination) setMethodBadge(state.inTrial ? 'PUB TRIAL · NO RULE LABELS' : ch.isPubCurveball ? '⚡ CURVEBALL · COLD RECALL' : 'SPOT THE RULE COLD', 'fdi-80');
    else if (fdi) setBridgeBadge(fdi);
    else if (it.group === 'red') setMethodBadge('STAMP 5 · RED OUTLAW (5 ONLY)', 'fdi-80');
    else setMethodBadge('STAMP 1 · GREEN QUICK WIN', 'fdi-60');
    const grpName = it.group === 'green' ? 'Green Quick Win' : it.group === 'red' ? 'Red Outlaw' : 'Yellow FDI';
    const visLink = GOLDEN_44_VISUAL_LINKS[it.score] || '';
    const spMeta = ch.stampId ? G44_STAMP_BY_ID[ch.stampId] : null;
    const g44PartLbl = spMeta
      ? `Stamp ${spMeta.index + 1}/5 · ${spMeta.short}`
      : ch.stageSubStage === '6_3_full' ? 'Level 6 · Cold Mix' : 'Level 6';
    elPromptSub.innerHTML = formatRichPubText(examTag || `${modeTag || g44PartLbl} · Golden 44`, { playChime: !state.ghostMode });
    elScoreBig.textContent = String(it.score);
    elPromptTask.textContent = isExam || isColdDiscrimination
      ? `Recall 2-dart checkout on ${it.score} cold — ${V.toLowerCase()} Dart 1!`
      : `2-dart checkout on ${it.score} — ${V.toLowerCase()} Dart 1`;
    showNumpad(false);
    const isZeroFdi = Boolean(fdi && it.score % 10 === 0);
    const g44Steps = isExam
      ? [
          { badge: '🎯', text: `Recall Exam ${state.g44Exam.index + 1}/${state.g44Exam.total} — zero hints!`, state: 'active' },
          { badge: '②', text: 'Tap Dart 1 & Dart 2 from memory (valid alts accepted!)', state: 'next' },
          { badge: '★', text: 'Family Report Card & missed-route drill at the end!', state: 'next' },
        ]
      : isColdDiscrimination
      ? [
          { badge: '🎯', text: 'No rule label — spot whether this is FDI, Red 5, or Green!', state: 'active' },
          { badge: '②', text: 'Recall Dart 1 & Dart 2 cold (press Cue [H] if stuck!)', state: 'next' },
          { badge: '★', text: 'Real-oche discrimination locks the route in long-term!', state: 'next' },
        ]
      : fdi
      ? [
          {
            badge: '①',
            text: isZeroFdi
              ? `Zero-Ending (${it.score}) -> always T20!`
              : (tier === 1 && !state.inTrial ? `Put 1 in front of ${it.score % 10} -> ${fdi.treble}` : `Put 1 in front of last digit -> Treble`),
            state: 'active',
          },
          {
            badge: '②',
            text: tier === 1 && !state.inTrial
              ? `Partner adds to ${fdi.sum}: ${fdi.tNum} + ? -> ${fdi.dbl}`
              : `Double partner adds to ${fdi.sum} (Rule of ${fdi.sum})`,
            state: 'next',
          },
          {
            badge: '★',
            text: visLink && tier === 1 && !state.inTrial ? `Link: ${visLink}` : `Safety net: single miss leaves ${fdi.miss}!`,
            state: 'next',
          },
        ]
      : it.group === 'red'
        ? [
            { badge: '!', text: '1 of only 5 Red Outlaws (73, 81, 83, 86, 93)!', state: 'active' },
            { badge: '②', text: tier === 1 && !state.inTrial ? it.cue : 'No FDI rule — recall this outlaw pair cold!', state: 'next' },
            { badge: '★', text: `Single miss leaves ${it.miss} — stay sharp!`, state: 'next' },
          ]
        : [
            { badge: '①', text: tier === 1 && !state.inTrial ? it.cue : 'Green Quick Win: clean natural treble -> double!', state: 'active' },
            { badge: '★', text: visLink && tier === 1 && !state.inTrial ? `Link: ${visLink}` : `Single miss leaves ${it.miss}!`, state: 'next' },
          ];
    renderChalkboard({
      header: isColdDiscrimination ? 'GOLDEN 44 · COLD MIX' : (fdi ? `GOLDEN 44 · RULE OF ${fdi.sum}` : `GOLDEN 44 · ${grpName.toUpperCase()}`),
      big: it.score,
      sub: isColdDiscrimination ? 'Identify rule yourself — FDI, Red 5, or Green!' : (fdi ? `${fdi.decade} FDI · Rule of ${fdi.sum}` : grpName),
      chalkSteps: g44Steps,
      footer: `${V} Dart 1 to start the checkout!`,
    });
    if (!state.ghostMode && !state.theaterOpen && !ch.isIntroDemo && !state.dailyRun && !state.inTrial && state.stage !== 'CALIBRATION' && !(state.g44Exam && state.g44Exam.active) && fdi && !state.seenFdiRules[fdi.sum]) {
      state.seenFdiRules[fdi.sum] = true;
      trev.explainFdiRule(fdi, { withProudDad: !state.introducedKevLive });
      state.introducedKevLive = true;
    }
    if (tier === 1) applyChallengeHint(true);
  } else if (ch.kind === 'sods') {
    const it = ch.item;
    state.remainingScore = it.score;
    state.dartsLeft = it.darts;
    const rival = it.rivalClose || state.rivalPressure;
    if (rival) {
      elRivalTag.style.display = 'inline-block';
      elRivalTag.textContent = 'Rival on D16!';
      elRivalTag.className = 'rival-tag';
    }
    setMethodBadge(it.darts === 1 ? 'PART 1 · 1-DART SWITCH' : 'PART 1 · <70 SAFETY', 'fdi-60');
    elPromptSub.textContent = `${modeTag || 'Level 8 · Part 1'} · Sod's Law (${it.darts} ${it.darts === 1 ? 'Dart' : 'Darts'})`;
    elScoreBig.textContent = String(it.score);
    elPromptTask.textContent = it.darts === 1
      ? `1 dart left on ${it.score} — ${V.toLowerCase()} best setup!`
      : `Play ${it.score} safely (watch for single-miss!)`;
    showNumpad(false);
    renderChalkboard({
      header: "LEVEL 8 · SOD'S LAW",
      big: it.score,
      sub: `${it.darts} dart${it.darts === 1 ? '' : 's'} in hand${rival ? ' · Rival on D16!' : ''}`,
      chalkSteps: [
        { badge: '①', text: it.darts === 1 ? '1 dart left on 62–70 -> bin FDI, check T10 hub!' : 'Assume single-miss first — avoid awkward leaves!', state: 'active' },
        { badge: '②', text: tier === 1 && !state.inTrial ? it.cue : 'Drop <70 safely or set a clean top double!', state: 'next' },
      ],
      footer: `${V} the smart tactical bed!`,
    });
    if (tier === 1) applyChallengeHint(true);
  } else if (ch.kind === 'board_audit') {
    const it = ch.item;
    state.remainingScore = it.score;
    state.dartsLeft = 3;
    setMethodBadge('PART 2 · 5-TREBLE SPLASH AUDIT', 'fdi-70');
    elPromptSub.textContent = `${modeTag || 'Level 8 · Part 2'} · 5-Treble Danger Audit`;
    elScoreBig.textContent = String(it.score);
    elPromptTask.textContent = `3 darts on ${it.score} — inspect T20–T16 & ${V.toLowerCase()} a trap-free opener!`;
    showNumpad(false);
    showBoardOverlays({
      highlights: ['T20', 'T19', 'T18', 'T17', 'T16'].map(code => ({
        code, color: 0xf3cc7d, opacity: 0.34, pulse: true,
      })),
    });
    renderChalkboard({
      header: '5-TREBLE BOARD AUDIT',
      big: it.score,
      sub: '3 darts · Inspect T20, T19, T18, T17 & T16',
      chalkSteps: [
        { badge: '①', text: 'Check BOTH neighbouring singles on each treble!', state: 'active' },
        { badge: '②', text: 'Dodge dead leaves: 99, 102, 103, 105, 106, 108!', state: 'next' },
        { badge: '★', text: tier === 1 && !state.inTrial ? it.cue : 'Pick the wire-safe opener!', state: 'next' },
      ],
      footer: `${V} a trap-free treble on the board!`,
    });
    if (tier === 1) applyChallengeHint(true);
  } else if (ch.kind === 'gauntlet170') {
    const stp = ch.step;
    ch.phase = 'open';
    ch.afterOpen = null;
    state.remainingScore = ch.score;
    state.dartsLeft = 3;
    setMethodBadge(`170 DOWN · #${stp.index + 1}/34`, 'fdi-70');
    elPromptSub.textContent = `170 Down Gauntlet · #${stp.index + 1}/${stp.total}`;
    elScoreBig.textContent = String(ch.score);
    elPromptTask.textContent = `Walk-Down ${ch.score}: ${V} your opening treble!`;
    showNumpad(false);
    renderChalkboard({
      header: `170 DOWN · #${stp.index + 1}/34`,
      big: ch.score,
      sub: '10s Walk-Down Blitz (Bogeys Skipped!)',
      lines: [
        '1. Tap opening treble (+40 T20 / +43 T19).',
        '2. Complete the 2-dart Golden 44 finish.',
        '3. Nail the 2nd-dart Big-Single Miss Rule!',
      ],
      footer: tier === 1 ? stp.cue : `Streak: ${state.gauntlet170Streak} · Best: ${mastery.data.gauntlet170Best || 0}/34`,
    });
    if (tier === 1) applyChallengeHint(true);
  } else if (ch.kind === 'tonplus') {
    const it = ch.item;
    state.remainingScore = it.score;
    state.dartsLeft = 3;
    const tpPart = ch.stageSubStage === '7_2_bridges' ? 'Level 7 · Part 2'
      : ch.stageSubStage === '7_3_two19' ? 'Level 7 · Part 3' : 'Level 7';
    const isTwo19 = Boolean(it.twoT19);
    const isT19Start = it.open && it.open[0] === 'T19';
    setMethodBadge(isTwo19 ? 'PART 3 · TWO-T19 (−14)' : isT19Start ? 'BRIDGE · RULE OF 43 (+43)' : 'BRIDGE · RULE OF 40 (+40)', isTwo19 ? 'fdi-80' : 'fdi-70');
    elPromptSub.textContent = `${modeTag || tpPart} · 3-Dart Finish (101–170)`;
    elScoreBig.textContent = String(it.score);
    elPromptTask.textContent = `3 darts on ${it.score} — ${V.toLowerCase()} opening treble`;
    showNumpad(false);
    const lastTwo = it.score - 100;
    const tpSteps = isTwo19
      ? [
          { badge: '①', text: `Two-T19 (114) shortcut: ${it.score} − 114 -> drop 100, −14!`, state: 'active' },
          { badge: '②', text: tier === 1 && !state.inTrial ? it.cue : 'Open on T19 -> second T19 -> Double!', state: 'next' },
        ]
      : [
          { badge: '①', text: `Drop the 1 (${lastTwo}): T20 = +40 (${lastTwo + 40}) · T19 = +43 (${lastTwo + 43})`, state: 'active' },
          { badge: '②', text: tier === 1 && !state.inTrial ? it.cue : 'Bridge straight into your Golden 44!', state: 'next' },
        ];
    renderChalkboard({
      header: isTwo19 ? 'TON-PLUS · TWO-T19 (−14)' : 'TON-PLUS · BRIDGE TO G44',
      big: it.score,
      sub: '3 darts in hand · Drop the leading 1',
      chalkSteps: tpSteps,
      footer: `${V} your opening treble!`,
    });
    if (tier === 1) applyChallengeHint(true);
  } else if (ch.kind === 'bogey') {
    const it = ch.item;
    state.remainingScore = it.rem;
    state.dartsLeft = 1;
    setMethodBadge('PART 3 · BOGEY WARFARE', 'fdi-80');
    elPromptSub.textContent = `${modeTag || 'Level 8 · Part 3'} · Bogey Dodger (Started ${it.score})`;
    elScoreBig.textContent = String(it.rem);
    elPromptTask.textContent = `Dart 3 after ${it.prior.join('+')} — avoid bogey!`;
    showNumpad(false);
    it.prior.forEach((b, i) => {
      const p = bedToXY(b, { jitter: 0.08 });
      throwDartTo(p.x, p.y, { kind: b[0], delay: i * 0.08 });
    });
    renderChalkboard({
      header: 'LEVEL 8 · BOGEY DODGER',
      big: it.rem,
      sub: `Started ${it.score} · 1 dart left`,
      chalkSteps: [
        { badge: '①', text: '7 Bogeys: 159, 162, 163, 165, 166, 168, 169!', state: 'active' },
        { badge: '②', text: tier === 1 && !state.inTrial ? it.cue : 'Teen Cover S(10+d) -> leaves 170 or 160!', state: 'next' },
        { badge: '📝', text: 'League Chalker Prep: NEVER shout FINISH on a bogey!', state: 'next' },
      ],
      footer: `${V} the safe Teen Cover bed!`,
    });
    if (tier === 1) applyChallengeHint(true);
  } else if (ch.kind === 'match501') {
    const m = state.match501;
    const rv = currentRival();
    ch.phase = 'throw';
    ch.darts = [];
    ch.scoringDarts = [];
    ch.dartEntries = [];
    ch.dartCoords = [];
    ch.visitTotal = 0;
    ch.liveRem = ch.startScore;
    ch.expectedRem = ch.startScore;
    ch.noPeekFdi = null;
    ch.missExpected = null;
    ch.missPromptFrom = null;
    ch.missSingle = null;
    ch.subMethod = null;
    state.remainingScore = ch.startScore;
    state.dartsLeft = 3;
    renderRivalTagUI();
    const gm = matchGameMeta();
    if (ch.startScore <= 90 && (!m.doubleIn || m.playerIsIn)) setBridgeBadge(getFdiRule(ch.startScore));
    elPromptSub.textContent = `Match Night · ${gm.label} Visit #${m.visitNum}`;
    elScoreBig.textContent = String(ch.startScore);
    let taskMsg = `Scoring phase (${ch.startScore}) — ${V.toLowerCase()} 3 darts, then chalk!`;
    if (m.doubleIn && !m.playerIsIn) {
      taskMsg = `DOUBLE IN (${ch.startScore}) — ${V.toLowerCase()} ANY Double (or Bull) to open your score!`;
    } else if (ch.startScore <= 40 || ch.startScore === 50) {
      taskMsg = `Double-Out zone (${ch.startScore}) — ${V.toLowerCase()} the winning double!`;
    } else if (ch.startScore <= 100 && !BOGEY_NUMBERS.has(ch.startScore)) {
      taskMsg = `2-dart checkout zone (${ch.startScore}) — No-Peek 25/30/35 FDIs & Board IQ live!`;
    } else if (ch.startScore <= 170 && !BOGEY_NUMBERS.has(ch.startScore)) {
      taskMsg = `Ton-Plus zone (${ch.startScore}) — dodge splash traps & bridge into FDIs!`;
    } else if (ch.startScore <= 219) {
      taskMsg = `Approaching checkout (${ch.startScore}) — watch out for Bogey leaves (159–169)!`;
    }
    elPromptTask.textContent = taskMsg;
    showNumpad(false);
    if (m.preppedBed) {
      showBoardOverlays({ highlights: [{ code: m.preppedBed, color: 0xf3cc7d, opacity: 0.36, pulse: true }] });
      m.preppedBed = null;
    }
    draw501Slate({
      footer: m.lastDaveNote || 'Double Out · Board IQ Live!',
      footer2: state.aimMode === 'oche' ? 'Pull to PAUSE · Lift on GREEN' : state.aimMode === '3beat' ? '1·Focus → 2·Line → 3·Height' : state.aimMode === '2beat' ? '1·Line → 2·Height' : 'Instant throw · Auditor active!',
    });
  }

  // Interactive 10s Chalk-Talk Intro override: show untimed warm-up badge, Skip Intro button, guided overlays & Left Slate!
  if (elIntroSkipBtn) elIntroSkipBtn.classList.toggle('visible', Boolean(ch.isIntroDemo));
  if (ch.isIntroDemo && state.introDemo) {
    const demo = state.introDemo;
    elPromptSub.textContent = `${demo.title} · Untimed Intro`;
    if (ch.kind !== 'countdown301') {
      renderLeftSlate({
        header: demo.title.toUpperCase(),
        big: ch.val || (ch.item && (ch.item.score || ch.item.total)) || ch.score || 'DEMO',
        sub: 'Untimed 1-shot warm-up',
        lines: demo.coachLines,
        footer: 'Complete this shot or click Skip Intro →',
      });
    }
    if (!state.hintShown) applyChallengeHint(true);
    state.usedHint = false; // intro warm-up never penalizes hint usage
  }

  audio.playChalk();
  updateHudStats();
  const fish170 = ch.kind === 'tonplus' ? ch.item?.score
    : ch.kind === 'gauntlet170' ? ch.step?.score
    : (ch.kind === 'countdown301' || ch.kind === 'match501') ? ch.startScore
    : null;
  if (fish170 === 170) {
    trev.onBigFish170(`load:${ch.kind}:${ch.id || ''}:${ch.startScore || ''}`);
  } else if (fish170 === 141) {
    trev.onNineDarter141(`load:${ch.kind}:${ch.id || ''}:${ch.startScore || ''}`);
  } else if (fish170 === 111) {
    trev.onNelson111(`load:${ch.kind}:${ch.id || ''}:${ch.startScore || ''}`);
  }
}

function applyChallengeHint(auto = false) {
  const ch = state.challenge;
  if (!ch) return;
  if (state.inTrial || state.stage === 'CALIBRATION' || (ch && ch.isG44Exam)) {
    if (!auto) {
      const modeName = (ch && ch.isG44Exam) ? 'Golden 44 Recall Exam' : state.stage === 'CALIBRATION' ? '60s Skill Check' : 'Pub Trial';
      setFeedback(`${modeName} active — hints are locked off! Trust yer loaf, sunshine!`, 'warn');
      trev.say("No peeking in a Pub Trial, pal! Put the crib sheet away — you've got this wired in!", { mood: 'toast', holdMs: 1800, speak: true, clipId: 'trial_nopeek' });
    }
    return;
  }
  if (!auto) state.usedHint = true;
  state.hintShown = true;
  if (!ch.isIntroDemo && !state.ghostMode && state.stage !== 'LEVEL_0') {
    ch.visualHintShown = true;
  }
  if (ch.kind === 'chalker') {
    if (ch.phase === 'chalk_visit') {
      if (ch.busted) {
        setFeedback(`Cue: ${ch.rivalShort} went below 2 (or hit 0 without a double) — press 💥 BUST!`, 'cue');
      } else {
        const snap = buildCroupierSnap(ch.darts);
        setFeedback(`Cue: ${snap ? snap.snapPrompt : ch.darts.join(' + ')} — enter total & press CALL!`, 'cue');
      }
    } else if (ch.phase === 'chalk_rem') {
      const m = subtractionMethodInfo(ch.startScore, ch.visitTotal);
      const finishNote = ch.expectedRem <= 170
        ? (evalChalkerFinishCall(ch.expectedRem, true).ok ? ' (Real finish — hit 📣 CALL + FINISH!)' : ' (Dead bogey — plain CALL only!)')
        : '';
      setFeedback(`Cue: ${m.badge} (${ch.startScore} − ${ch.visitTotal})${finishNote}`, 'cue');
    }
    return;
  }

  if (ch.kind === 'board_basics' && ch.item) {
    const it = ch.item;
    if (it.mode === 'sector' && it.acceptSectors) {
      showBoardOverlays({ highlights: it.acceptSectors.map(sec => ({ code: 'S' + sec, color: 0xf3cc7d, opacity: 0.50, pulse: true })) });
    } else {
      showBoardOverlays({ highlights: [{ code: it.target, color: 0xf3cc7d, opacity: 0.56, pulse: true }] });
    }
    setFeedback(`Cue: ${it.cue}`, 'cue');
  } else if (ch.kind === 'miss_rule' && ch.item) {
    setFeedback(`Cue: ${ch.item.cue}`, 'cue');
  } else if (ch.kind === 'double_find' || ch.kind === 'treble_find' || ch.kind === 'halving') {
    showBoardOverlays({ highlights: [{ code: ch.target, color: 0xf3cc7d, opacity: 0.55 }] });
    setFeedback(`Cue: ${ch.cue}`, 'cue');
  } else if (ch.kind === 'double_val' || ch.kind === 'treble_val') {
    setFeedback(`Cue: ${ch.cue}`, 'cue');
  } else if (ch.kind === 'countdown301') {
    if (ch.phase === 'throw') {
      showBoardOverlays({ highlights: [{ code: 'T20', color: 0xf3cc7d, opacity: 0.44 }, { code: 'T19', color: 0xf3cc7d, opacity: 0.34 }] });
      setFeedback(`Cue: Aim T20 or T19 to knock ${ch.startScore} down smoothly, then add & subtract!`, 'cue');
    } else if (ch.phase === 'chalk_visit') {
      const info = buildVisitCue(ch.darts);
      const rings = ch.dartCoords.map((dc, idx) => ({ x: dc.x, y: dc.y, color: idx === info.oddIdx ? 0x7ba3c4 : 0xf3cc7d }));
      showBoardOverlays({ groupRings: rings });
      setFeedback(`Cue: ${info.cue}`, 'cue');
    } else if (ch.phase === 'chalk_rem') {
      if (ch.bridgeSteps && ch.bridgeSteps[ch.subPart || 0]) {
        const st = ch.bridgeSteps[ch.subPart || 0];
        setFeedback(`Cue (Part ${st.part}/3): ${st.eq} ${st.expected} — ${st.chalkDone}`, 'cue');
      } else {
        setFeedback(`Cue: ${subtractionShortcut(ch.startScore, ch.visitTotal)} (${ch.startScore} - ${ch.visitTotal})`, 'cue');
      }
    }
  } else if (ch.kind === 'match501') {
    if (ch.phase === 'mark_rival') {
      const info = buildVisitCue(ch.rivalVisitDarts || []);
      const rings = (ch.rivalDartCoords || []).map((dc, idx) => ({ x: dc.x, y: dc.y, color: idx === info.oddIdx ? 0x7ba3c4 : 0xf3cc7d }));
      showBoardOverlays({ groupRings: rings });
      setFeedback(`Marker Cue: ${info.cue}`, 'cue');
    } else if (ch.phase === 'oche_prep' && ch.ochePrep) {
      setFeedback(`Oche Prep Cue: ${ch.ochePrep.formulaHint}`, 'cue');
    } else if (ch.phase === 'miss_check') {
      const sv = bedValue(ch.missSingle);
      setFeedback(ch.slipInfo ? `Recovery Cue: ${ch.slipInfo.cue}` : `Miss Rule Cue: ${ch.missPromptFrom} - ${sv} = ${ch.missExpected}`, 'cue');
    } else if (ch.phase === 'chalk_visit') {
      const scoring = (ch.scoringDarts && ch.scoringDarts.length) ? ch.scoringDarts : ch.darts;
      if (ch.dartEntries && scoring.length < ch.darts.length) {
        const rings = ch.dartCoords
          .filter((_, idx) => ch.dartEntries[idx] && !ch.dartEntries[idx].ignoredNotIn)
          .map(dc => ({ x: dc.x, y: dc.y, color: 0xf3cc7d }));
        showBoardOverlays({ groupRings: rings });
        const parts = ch.dartEntries
          .filter(e => !e.ignoredNotIn)
          .map(e => `${e.code}(${e.scored})`)
          .join(' + ');
        setFeedback(`Cue (Double In): Only darts from your opening Double count -> ${parts || '0'} = ${ch.visitTotal}!`, 'cue');
      } else {
        const info = buildVisitCue(ch.darts);
        const rings = ch.dartCoords.map((dc, idx) => ({ x: dc.x, y: dc.y, color: idx === info.oddIdx ? 0x7ba3c4 : 0xf3cc7d }));
        showBoardOverlays({ groupRings: rings });
        setFeedback(`Cue: ${info.cue}`, 'cue');
      }
    } else if (ch.phase === 'chalk_rem') {
      setFeedback(`Cue: ${subtractionShortcut(ch.startScore, ch.visitTotal)}`, 'cue');
    } else if (ch.noPeekFdi) {
      const nf = ch.noPeekFdi;
      const ringOv = buildFdiNumberOverlays(nf, { showT: true, showD: true, link: true });
      showBoardOverlays({ highlights: [{ code: nf.dbl, color: 0x79d499, opacity: 0.56 }], ...ringOv });
      setFeedback(`Cue (Rule of ${nf.sum}): ${nf.tNum} + ${nf.dNum} = ${nf.sum} -> finish on ${nf.dbl}!`, 'cue');
    } else {
      const rem = ch.liveRem;
      const tp = TON_PLUS_ITEMS.find(x => x.score === rem);
      const g = G44_BY_SCORE[rem];
      const fdi = getFdiRule(rem);
      if (state.match501 && state.match501.doubleIn && !state.match501.playerIsIn) {
        const openD = state.favDouble || 'D16';
        showBoardOverlays({ highlights: [{ code: openD, color: 0x79d499, opacity: 0.52 }, { code: 'D20', color: 0xf3cc7d, opacity: 0.36 }] });
        setFeedback(`Cue (Double In): Hit ANY Double (like ${openD} or D20) or Bull to start scoring!`, 'cue');
      } else if (rem === 50 || (rem >= 2 && rem <= 40 && rem % 2 === 0)) {
        const out = rem === 50 ? 'BULL' : 'D' + (rem / 2);
        showBoardOverlays({ highlights: [{ code: out, color: 0x79d499, opacity: 0.56 }] });
        setFeedback(`Cue: Finish the leg on ${out} (${rem})!`, 'cue');
      } else if (state.dartsLeft === 1 && isBogeyWatchScore(rem)) {
        const cov = getBogeyCoverInfo(rem);
        showBoardOverlays({ highlights: [{ code: cov.single, color: 0xf3cc7d, opacity: 0.5 }] });
        setFeedback(`Cue (Bogey Cover): Throw ${cov.single} on ${rem} to leave ${cov.targetLeave}!`, 'cue');
      } else if (state.dartsLeft === 1 && rem >= 62 && rem <= 70) {
        const setup = getOneDartSetup62to70(rem);
        showBoardOverlays({ highlights: [{ code: setup.bed, color: 0xf3cc7d, opacity: 0.5 }] });
        setFeedback(`Cue (1 Dart Left on ${rem}): Bin the FDI — throw ${setup.bed} to leave ${setup.leaveLabel}!`, 'cue');
      } else if (state.dartsLeft === 1 && rem === 60) {
        showBoardOverlays({ highlights: [{ code: 'S20', color: 0xf3cc7d, opacity: 0.5 }] });
        setFeedback(`Cue (1 Dart Left on 60): Aim HIGH on S20 to leave D20 (40) — don't bust on T20!`, 'cue');
      } else if (state.dartsLeft === 1 && rem === 61) {
        showBoardOverlays({ highlights: [{ code: '25', color: 0xf3cc7d, opacity: 0.5 }] });
        setFeedback(`Cue (1 Dart Left on 61): Throw 25 to leave D18 (36) — or S11/S13 for a clean double!`, 'cue');
      } else if (tp && state.dartsLeft === 3) {
        showBoardOverlays({ highlights: tp.open.map(c => ({ code: c, color: 0xf3cc7d, opacity: 0.5 })), trapBeds: tp.traps ? Object.keys(tp.traps) : [] });
        setFeedback(`Cue (${rem}): ${tp.cue}`, 'cue');
      } else if (g && state.dartsLeft >= 2) {
        const ringOv = fdi ? buildFdiNumberOverlays(fdi, { showT: true, showD: true, link: true }) : {};
        showBoardOverlays({ highlights: [{ code: g.route[0], color: 0xf3cc7d, opacity: 0.5 }], link: fdi ? [fdi.treble, fdi.dbl] : null, ...ringOv });
        setFeedback(`Cue (${rem}): ${g.cue}`, 'cue');
      } else if ((rem >= 41 && rem <= 59 && rem !== 50) || (rem >= 3 && rem <= 39 && rem % 2 === 1)) {
        const pref = preferredDoubleSetup(rem, state.favDouble);
        showBoardOverlays({ highlights: [{ code: pref.single, color: 0xf3cc7d, opacity: 0.5 }] });
        setFeedback(`Cue (${rem}): Throw ${pref.single} to leave ${pref.targetD} (${rem - bedValue(pref.single)})!`, 'cue');
      } else {
        showBoardOverlays({ highlights: [{ code: 'T20', color: 0xf3cc7d, opacity: 0.42 }, { code: 'T19', color: 0xf3cc7d, opacity: 0.34 }] });
        setFeedback(`Cue: Score heavy on T20/T19 and get below 170 cleanly!`, 'cue');
      }
    }
  } else if (ch.kind === 'fdi_pair') {
    const fdi = ch.fdi || getFdiRule(ch.score);
    const ringOv = buildFdiNumberOverlays(fdi, {
      showT: true, showD: true, link: true,
      dim: auto && (!ch.foundT || !ch.foundD),
    });
    showBoardOverlays(ringOv);
    setFeedback(`Cue (${fdi.decade} Rule of ${fdi.sum}): Circle ${fdi.tNum} (${fdi.treble}) + ${fdi.dNum} (${fdi.dbl}) -> ${fdi.tNum} + ${fdi.dNum} = ${fdi.sum}!`, 'cue');
  } else if (ch.kind === 'below60') {
    const it = ch.item;
    if (ch.recoveryMode === 'odd_setup') {
      const rem = state.remainingScore;
      const pref = preferredDoubleSetup(rem, state.favDouble);
      showBoardOverlays({ highlights: [{ code: pref.single, color: 0xf3cc7d, opacity: 0.55, pulse: true }] });
      setFeedback(`Dart 3 Recovery Cue: Click ${pref.single} on ${rem} to leave ${pref.targetD} (${rem - bedValue(pref.single)})!`, 'cue');
    } else if (ch.recoveryMode === 'live_double') {
      const liveD = state.remainingScore === 50 ? 'BULL' : 'D' + (state.remainingScore / 2);
      showBoardOverlays({ highlights: [{ code: liveD, color: 0x79d499, opacity: 0.56, pulse: true }] });
      setFeedback(`Dart 3 Recovery Cue: Pin ${liveD} (${state.remainingScore}) to save the checkout!`, 'cue');
    } else {
      const hl = state.stepIndex === 0
        ? it.setup.map(c => ({ code: c, color: 0xf3cc7d, opacity: 0.45 }))
        : [{ code: state.remainingScore === 50 ? 'BULL' : 'D' + (state.remainingScore / 2), color: 0x79d499, opacity: 0.52 }];
      const needAimHigh = (it.aimHigh || it.score === 56 || it.score === 52 || it.score === 50) && state.stepIndex === 0;
      showBoardOverlays({ highlights: hl, aimHigh: needAimHigh ? it.setup[0] : null });
      setFeedback(`Cue: ${it.cue}`, 'cue');
    }
  } else if (ch.kind === 'g44') {
    const it = ch.item;
    const fdi = getFdiRule(it.score);
    if (ch.missPrompt) {
      setFeedback(`Miss Rule: ${it.score} - ${bedValue('S' + it.route[0].slice(1))} = ${it.miss}`, 'cue');
    } else if (ch.recoveryMode === 'odd_setup') {
      const rem = state.remainingScore;
      const pref = preferredDoubleSetup(rem, state.favDouble);
      showBoardOverlays({ highlights: [{ code: pref.single, color: 0xf3cc7d, opacity: 0.55, pulse: true }] });
      setFeedback(`Dart 3 Recovery Cue: Click ${pref.single} on ${rem} to leave ${pref.targetD} (${rem - bedValue(pref.single)})!`, 'cue');
    } else if (ch.recoveryMode === 'live_double') {
      const liveD = state.remainingScore === 50 ? 'BULL' : 'D' + (state.remainingScore / 2);
      showBoardOverlays({ highlights: [{ code: liveD, color: 0x79d499, opacity: 0.56, pulse: true }] });
      setFeedback(`Dart 3 Recovery Cue: Pin ${liveD} (${state.remainingScore}) to save the checkout!`, 'cue');
    } else {
      const target = it.route[state.stepIndex] || it.route[0];
      const ringOv = fdi ? buildFdiNumberOverlays(fdi, { showT: true, showD: true, link: true }) : {};
      showBoardOverlays({
        highlights: [{ code: target, color: state.stepIndex === 1 ? 0x79d499 : 0xf3cc7d, opacity: 0.52 }],
        link: it.link || (fdi ? [fdi.treble, fdi.dbl] : null),
        aimHigh: (it.aimHigh || it.score === 60) && state.stepIndex === 0 ? 'S20' : null,
        ...ringOv,
      });
      const visLink = GOLDEN_44_VISUAL_LINKS[it.score];
      const linkSuffix = visLink ? ` · Link: ${visLink}` : '';
      setFeedback(fdi
        ? `Cue (${fdi.decade} Rule of ${fdi.sum}): ${fdi.tNum} + ${fdi.dNum} = ${fdi.sum} -> ${fdi.treble} ${fdi.dbl}${linkSuffix}`
        : `Cue: ${it.cue}${linkSuffix}`, 'cue');
    }
  } else if (ch.kind === 'sods') {
    const it = ch.item;
    const trapBeds = it.trap ? Object.keys(it.trap) : [];
    const hl = state.stepIndex === 0
      ? it.valid.map(c => ({ code: c, color: 0xf3cc7d, opacity: 0.48 }))
      : [];
    showBoardOverlays({ highlights: hl, trapBeds });
    setFeedback(`Cue: ${it.cue}`, 'cue');
  } else if (ch.kind === 'board_audit') {
    const it = ch.item;
    showBoardOverlays({
      highlights: [
        ...it.winners.map(code => ({ code, color: 0x7ae09f, opacity: 0.52, pulse: true })),
        ...Object.keys(it.traps || {}).map(code => ({ code, color: 0xf0685e, opacity: 0.34 })),
      ],
    });
    setFeedback(`Board Audit Cue: ${it.cue}`, 'cue');
  } else if (ch.kind === 'gauntlet170') {
    const stp = ch.step;
    if (ch.phase === 'open') {
      showBoardOverlays({ highlights: stp.validOpeners.map(c => ({ code: c, color: 0xf3cc7d, opacity: 0.52, pulse: true })) });
      setFeedback(`170 Down Cue: ${stp.cue}`, 'cue');
    } else if (ch.phase === 'dart2' && ch.afterOpen) {
      showBoardOverlays({ highlights: [{ code: ch.afterOpen.route2[0], color: 0xf3cc7d, opacity: 0.54, pulse: true }] });
      setFeedback(`2-Dart Finish on ${ch.afterOpen.rem1}: ${ch.afterOpen.route2.join(' -> ')}!`, 'cue');
    } else if (ch.phase === 'dart3' && ch.afterOpen) {
      showBoardOverlays({ highlights: [{ code: ch.afterOpen.route2[1], color: 0x7ae09f, opacity: 0.56, pulse: true }] });
      setFeedback(`Finish ${ch.score} on ${ch.afterOpen.route2[1]}!`, 'cue');
    } else if (ch.phase === 'miss_check' && ch.afterOpen) {
      const a = ch.afterOpen;
      setFeedback(`Miss Rule Cue: ${a.rem1} - ${a.miss2Val} (${a.miss2Label}) = ${a.miss2Rem}!`, 'cue');
    }
  } else if (ch.kind === 'tonplus') {
    const it = ch.item;
    const trapBeds = it.traps ? Object.keys(it.traps) : [];
    if (state.stepIndex === 0) {
      showBoardOverlays({ highlights: it.open.map(c => ({ code: c, color: 0xf3cc7d, opacity: 0.48 })), trapBeds });
      setFeedback(`Cue: ${it.cue}`, 'cue');
    } else if (state.stepIndex === 1) {
      if (ch.recoveryMode === 'odd_setup') {
        const rem = state.remainingScore;
        const pref = preferredDoubleSetup(rem, state.favDouble);
        showBoardOverlays({ highlights: [{ code: pref.single, color: 0xf3cc7d, opacity: 0.55, pulse: true }] });
        setFeedback(`Dart 3 Recovery Cue: Click ${pref.single} on ${rem} to leave ${pref.targetD} (${rem - bedValue(pref.single)})!`, 'cue');
      } else if (ch.recoveryMode === 'live_double') {
        const liveD = state.remainingScore === 50 ? 'BULL' : 'D' + (state.remainingScore / 2);
        showBoardOverlays({ highlights: [{ code: liveD, color: 0x79d499, opacity: 0.56, pulse: true }] });
        setFeedback(`Dart 3 Recovery Cue: Pin ${liveD} (${state.remainingScore}) to save the checkout!`, 'cue');
      } else {
        const fdi = getFdiRule(state.remainingScore);
        const g = G44_BY_SCORE[state.remainingScore];
        const nextT = fdi ? fdi.treble : (g ? g.route[0] : it.next[0]);
        const ringOv = fdi ? buildFdiNumberOverlays(fdi, { showT: true, showD: true, link: true }) : {};
        showBoardOverlays({
          highlights: [{ code: nextT, color: 0xf3cc7d, opacity: 0.52 }],
          link: fdi ? [fdi.treble, fdi.dbl] : null,
          ...ringOv,
        });
        setFeedback(fdi
          ? `Cue (${fdi.decade} FDI · Rule of ${fdi.sum}): ${fdi.tNum} + ${fdi.dNum} = ${fdi.sum} circled! Hit ${fdi.treble} -> ${fdi.dbl}!`
          : `Cue: On ${state.remainingScore}, throw ${nextT}!`, 'cue');
      }
    } else {
      const outBed = state.remainingScore === 50 ? 'BULL' : 'D' + (state.remainingScore / 2);
      const fdi = ch.activeFdi;
      const ringOv = (fdi && ch.usedFdiTreble) ? buildFdiNumberOverlays(fdi, { showT: true, showD: true, link: true }) : {};
      showBoardOverlays({ highlights: [{ code: outBed, color: 0x79d499, opacity: 0.56 }], ...ringOv });
      setFeedback(fdi && ch.usedFdiTreble
        ? `Cue: ${fdi.tNum} + ${fdi.dNum} = ${fdi.sum} -> finish on ${fdi.dbl}!`
        : `Cue: Finish on ${outBed} (${state.remainingScore})!`, 'cue');
    }
  } else if (ch.kind === 'extra_challenge' && state.extraChallenge && state.extraChallenge.id === 'pro_ev') {
    const card = state.extraChallenge.st && state.extraChallenge.st.currentCard;
    if (card) {
      const act = card.activeStats || card.stats[state.extraChallenge.st.tier] || card.stats.county;
      showBoardOverlays({
        highlights: [
          { code: card.proBed, color: 0x79d499, opacity: 0.62, pulse: true },
          { code: card.shortcutBed, color: 0xf3cc7d, opacity: 0.36 },
        ],
      });
      setFeedback(`Pro EV Cue (${card.score}, ${card.dartsLeft}d): Green = Stat-Optimal ${card.proBed} (${act.proPct}%, +${act.gainPp} pp) · Gold = Shortcut ${card.shortcutBed} (${act.shortcutPct}%)!`, 'cue');
    }
  } else if (ch.kind === 'bogey') {
    const it = ch.item;
    showBoardOverlays({
      highlights: [{ code: it.cover, color: 0xf3cc7d, opacity: 0.45 }],
      trapBeds: it.centerOk ? ['S20'] : ['S20', '25', 'BULL'],
    });
    setFeedback(`Cue: ${it.cue}`, 'cue');
  } else if (ch.kind === 'marking') {
    const it = ch.item;
    const rings = [];
    if (ch.dartCoords) {
      ch.dartCoords.forEach((dc, idx) => {
        const odd = ch.pairInfo ? ch.pairInfo.oddIdx : it.oddIdx;
        const isOdd = it.darts.length === 3 && idx === odd;
        rings.push({ x: dc.x, y: dc.y, color: isOdd ? 0x7ba3c4 : 0xf3cc7d });
      });
    }
    showBoardOverlays({ groupRings: rings });
    if (ch.twoStep && ch.markingStep === 'pair' && ch.pairInfo) {
      setFeedback(`Cue (Step 1/2 Anchor): ${ch.pairInfo.pairLabel} = ${ch.pairInfo.pairSum}!`, 'cue');
    } else if (ch.twoStep && ch.markingStep === 'total' && ch.pairInfo) {
      setFeedback(`Cue (Step 2/2 Count On): ${ch.pairInfo.pairSum} + ${ch.pairInfo.thirdDart} (${ch.pairInfo.thirdVal}) = ${it.total}!`, 'cue');
    } else {
      setFeedback(`Cue: ${it.cue}`, 'cue');
    }
  } else if (ch.kind === 'sector_combo') {
    const isSw = Boolean(ch.isSwitch && ch.route);
    if (ch.phase === 'throw') {
      const idx = ch.darts ? ch.darts.length : 0;
      const curSec = isSw ? (ch.route[idx] ?? ch.targetSector) : ch.targetSector;
      const numRings = isSw
        ? ch.route.map((s, i) => ({ sector: s, color: i === idx ? 0xffd76a : 0xcfa95c, opacity: i === idx ? 0.96 : (i > idx ? 0.36 : 0.22), pulse: i === idx }))
        : [{ sector: curSec, color: 0xffd76a, opacity: 0.96, pulse: true }];
      showBoardOverlays({
        numberRings: numRings,
        highlights: [{ code: 'T' + curSec, color: 0xf3cc7d, opacity: 0.48, pulse: true }],
      });
      setFeedback(`Cue: Aim at T${curSec} (gold ring) & throw Dart ${idx + 1}/3 — then call the total!`, 'cue');
    } else {
      const numRings = isSw
        ? ch.route.map((s, i) => ({ sector: s, color: i === 0 ? 0xffd76a : i === 1 ? 0xf3a85b : 0x8cc9f0, opacity: 0.92, pulse: i === 0 }))
        : [{ sector: ch.targetSector, color: 0xffd76a, opacity: 0.96, pulse: true }];
      const rings = (ch.dartCoords || []).map((dc, idx) => ({
        x: dc.x, y: dc.y, color: idx === ch.oddIdx ? 0x7ba3c4 : 0xf3cc7d,
      }));
      showBoardOverlays({ groupRings: rings, numberRings: numRings });
      setFeedback(`Cue: ${ch.cue}`, 'cue');
    }
  }
}

function advanceAfter(delayMs = 1150) {
  if (state.advanceTimerId) clearTimeout(state.advanceTimerId);
  state.busy = true;
  state.advanceTimerId = setTimeout(() => {
    state.advanceTimerId = null;
    if (state.dailyRun) {
      if (state.dailyRun.index >= state.dailyRun.shots.length) {
        finishDailyPubChallenge();
        return;
      }
      loadChallenge(state.dailyRun.shots[state.dailyRun.index]);
      updateHudStats();
      return;
    }
    if (state.stage === 'CALIBRATION') {
      if (state.placement && state.placement.done) {
        finishCalibration();
        return;
      }
      state.calibIndex++;
    }
    loadChallenge(nextChallengeForStage(state.stage));
  }, delayMs);
}

function startDailyPubChallenge({ replay = false } = {}) {
  if (state.advanceTimerId) { clearTimeout(state.advanceTimerId); state.advanceTimerId = null; }
  state.busy = false;
  if (state.tutorialActive) stopTrevTutorial(null, { skipReload: true });
  if (state.kevDemoActive) stopKevBoardDemo({ restoreChallenge: false });
  stopSpectatorMode();
  cancelAimGauge();
  closeStageBriefing();
  closeDailyScorecard({ suppressClose: true });
  closeRealOcheCompanion();
  claimPlayerControl();
  dismissWelcome();
  elLevelUp.classList.remove('show');
  state.inIntroDemo = false;
  state.introDemo = null;
  if (elIntroSkipBtn) elIntroSkipBtn.classList.remove('visible');
  state.inTrial = false;
  state.trialQueue = [];
  state.inIntroDemo = false;
  state.introDemo = null;
  clearArcadeSubmodes();
  closeDrawer();

  const dateKey = getDailyDateKey();
  const daily = buildDailyPubChallenge(dateKey);
  const existing = mastery.getDailyEntry(dateKey);
  const returnStage = (state.stage && state.stage !== 'CALIBRATION') ? state.stage : 'LEVEL_0';
  state.dailyRun = {
    dateKey: daily.dateKey,
    dayNumber: daily.dayNumber,
    total: daily.total,
    shots: daily.shots,
    index: 0,
    tiles: [],
    timesMs: [],
    shotLogs: [],
    score: 0,
    isPracticeReplay: Boolean(replay || existing),
    returnStage,
  };
  loadChallenge(state.dailyRun.shots[0]);
  updateHudStats();
  setFeedback(`🗓️ Daily Pub Challenge #${daily.dayNumber} live! Same 8 shots worldwide — Shot 1/8: ${daily.shots[0].dailyTag}!`, 'cue');
}

function finishDailyPubChallenge() {
  const dr = state.dailyRun;
  if (!dr) return;
  if (state.advanceTimerId) { clearTimeout(state.advanceTimerId); state.advanceTimerId = null; }
  state.busy = false;
  const avgMs = dr.timesMs.length
    ? Math.round(dr.timesMs.reduce((a, b) => a + b, 0) / dr.timesMs.length)
    : 0;
  const saved = mastery.recordDailyRun({
    dateKey: dr.dateKey,
    score: dr.score,
    total: dr.total,
    tiles: dr.tiles,
    avgMs,
    shotLogs: dr.shotLogs,
  });
  const returnStage = dr.returnStage || 'LEVEL_0';
  const modalPayload = {
    dateKey: dr.dateKey,
    dayNumber: dr.dayNumber,
    score: dr.score,
    total: dr.total,
    tiles: dr.tiles.slice(),
    avgMs,
    shotLogs: dr.shotLogs.slice(),
    streak: saved.streak,
    bestStreak: saved.bestStreak,
    xpBonus: saved.xpBonus,
    isPracticeReplay: dr.isPracticeReplay,
  };
  state.dailyRun = null;
  updateHudStats();
  if (dr.score >= 6) {
    audio.playCrowdRoar(dr.score === dr.total ? 1.3 : 0.95);
    spawnBurst(0, 0.22, 'gold');
  } else {
    audio.playBell('ok');
  }
  const grade = getDailyGrade(dr.score, dr.total);
  setFeedback(`🗓️ Daily #${dr.dayNumber} Complete: ${dr.score}/${dr.total} ${grade.emoji} (${grade.label})!`, 'ok');
  openDailyScorecard(modalPayload, {
    onReplay: () => startDailyPubChallenge({ replay: true }),
    onClose: () => {
      if (!state.dailyRun) loadChallenge(nextChallengeForStage(returnStage));
    },
  });
}

function finishCalibration() {
  if (state.advanceTimerId) { clearTimeout(state.advanceTimerId); state.advanceTimerId = null; }
  const pl = state.placement ? (state.placement.done ? state.placement : finalizeAdaptivePlacement(state.placement)) : finalizeAdaptivePlacement(createAdaptivePlacementState());
  const rec = pl.placedStage || 'LEVEL_0';
  const passedStages = pl.passedStages || [];
  mastery.applyPlacementResult({ placedStage: rec, passedStages });
  if (LEVEL_FLOW_ORDER.indexOf(rec) >= 3) trev.unlockCast('kev');
  if (LEVEL_FLOW_ORDER.indexOf(rec) >= 5) trev.unlockCast('bev');

  const recSt = STAGES.find(s => s.id === rec);
  const recTitle = recSt ? recSt.short : rec;
  const cleanCount = pl.history.filter(h => h.correct).length;
  const shotTotal = pl.history.length || 1;
  const creditTxt = passedStages.length > 0
    ? `Levels 0–${passedStages.length - 1} unlocked with 1★ Placed (replay anytime for 2–3★!)`
    : 'Starting right at Level 0 — zero pressure, let\'s learn the board!';
  const extras = [];
  if (mastery.isMatchGameUnlocked('501')) extras.push('501 Match Night');
  else if (mastery.isMatchGameUnlocked('301di')) extras.push('301 Double In vs Steady Eddie');
  else if (mastery.isMatchGameUnlocked('301')) extras.push('301 Match Night vs Big Dave');
  if (mastery.isChallengeUnlocked('bobs27')) extras.push("Bob's 27");
  if (mastery.isChallengeUnlocked('catch40')) extras.push('Catch 40');
  if (mastery.isChallengeUnlocked('climb121')) extras.push('121 Climb');
  const unlockSummary = extras.length ? ` · Unlocked: ${extras.join(', ')}` : '';

  setFeedback(`Skill Check Complete (${cleanCount}/${shotTotal} clean)! Placed at ${recTitle}`, 'ok');
  audio.playApplause();
  spawnBurst(0, 0.25, 'gold');
  spawnCallout(`PLACED: ${recTitle.toUpperCase()}`, { center: true, style: 'big' });
  renderChalkboard({
    header: 'SKILL CHECK COMPLETE',
    big: rec === 'LEVEL_9' ? 'MATCH PRO!' : `LEVEL ${LEVEL_FLOW_ORDER.indexOf(rec)}`,
    sub: recTitle,
    lines: [
      { text: `${cleanCount}/${shotTotal} clean adaptive shots`, kind: 'ok' },
      passedStages.length > 0 ? { text: `✓ ${passedStages.length} earlier level${passedStages.length > 1 ? 's' : ''} credited (1★ Placed)`, kind: 'ok' } : 'Brand-new oche — learn rings & clock!',
      extras.length ? `Unlocked: ${extras.join(' · ')}` : 'Fill 8 pips → Pub Trial to level up!',
    ],
    footer: 'Slow or missed beds queued for review!',
  });

  const acts = [
    { label: `🎯 Start ${recTitle} →`, onClick: () => selectStage(rec, true, false) },
  ];
  if (mastery.isMatchGameUnlocked('301') && rec !== 'LEVEL_9') {
    const bestMatch = mastery.getHighestUnlockedMatchSetup();
    const rv = BOT_PROFILES[bestMatch.rivalId] || BOT_PROFILES.big_dave;
    acts.push({
      label: `🍺 Play ${bestMatch.gameMode.toUpperCase()} vs ${rv.short}`,
      ghost: true,
      onClick: () => launchQuickMatch(bestMatch.gameMode, bestMatch.rivalId, 'single'),
    });
  }
  acts.push({ label: 'Retake Skill Check', ghost: true, onClick: () => selectStage('CALIBRATION', true, false) });

  trev.say(
    passedStages.length > 0
      ? `Tidy arrows, mate! You've placed straight into ${recTitle} with 1-Star Placed credit on Levels 0 to ${passedStages.length - 1}!`
      : `Welcome to the oche, mate! We'll start fresh at Level 0 — five minutes with me and you'll know this board inside out!`,
    { mood: 'toast', holdMs: 4200, forceOpen: true, speak: false }
  );
  state.stage = rec;
  state.busy = false;
  updateHudStats();
  showLevelUpBanner(
    `⚡ Placed at ${recTitle}!`,
    `${cleanCount}/${shotTotal} adaptive shots clean. ${creditTxt}${unlockSummary}`,
    acts
  );
}

function checkStagePromotion(rankUpTitle) {
  if (state.ghostMode || state.stage === 'CALIBRATION') return false;
  if (rankUpTitle) {
    audio.playApplause();
    showLevelUpBanner(
      `Rank Up — ${rankUpTitle}!`,
      `Your speed & accuracy promoted you to ${rankUpTitle} (${mastery.data.xp} XP).`,
      [
        { label: 'View Mastery Ledger', onClick: () => openDrawer('ledger') },
        { label: 'Keep Throwing', ghost: true },
      ]
    );
  }
  return false;
}

function stopSpectatorMode() {
  if (state.spectator.timerId) {
    clearTimeout(state.spectator.timerId);
    state.spectator.timerId = null;
  }
  state.spectator.active = false;
}

function startSpectatorMatch(botAId = null, botBId = null) {
  if (state.tutorialActive) stopTrevTutorial(null, { skipReload: true });
  if (state.kevDemoActive) stopKevBoardDemo({ restoreChallenge: false });
  stopSpectatorMode();
  if (state.advanceTimerId) { clearTimeout(state.advanceTimerId); state.advanceTimerId = null; }
  cancelAimGauge();
  closeDrawer();
  closeStageBriefing();
  dismissWelcome();
  elLevelUp.classList.remove('show');
  showNumpad(false);

  const chosenA = botAId && BOT_PROFILES[botAId] ? botAId : resolveRivalId(state.rivalId);
  const chosenB = botBId && BOT_PROFILES[botBId] && botBId !== chosenA
    ? botBId
    : (BOT_IDS.find(id => id !== chosenA && id !== 'big_dave') || 'pub_shark');

  state.stage = 'LEVEL_9';
  state.ghostMode = false;
  state.inTrial = false;
  state.busy = true;
  state.challenge = null;
  state.spectator = {
    active: true,
    botA: chosenA,
    botB: chosenB,
    scores: [501, 501],
    d1Darts: [0, 0],
    rowsA: [{ scored: null, rem: 501 }],
    rowsB: [{ scored: null, rem: 501 }],
    turn: 0,
    visitNum: 1,
    timerId: null,
  };

  const bA = BOT_PROFILES[chosenA];
  const bB = BOT_PROFILES[chosenB];
  elRivalTag.style.display = 'inline-flex';
  const imgA = bA.portrait ? `<img class="rival-mini-avatar" src="${bA.portrait}" alt="${bA.name}" />` : '';
  const imgB = bB.portrait ? `<img class="rival-mini-avatar" src="${bB.portrait}" alt="${bB.name}" />` : '';
  elRivalTag.innerHTML = `${imgA}<span>${bA.short} vs ${bB.short}</span>${imgB}`;
  elRivalTag.className = 'rival-tag';
  setBridgeBadge(null);
  elPromptSub.textContent = 'LIVE 3D PUB SPECTATOR · 501';
  elScoreBig.textContent = '501';
  elPromptTask.textContent = `${bA.name} vs ${bB.name} — click board anytime to grab the darts!`;
  renderMatchChalkboard({
    title: 'PUB NIGHT EXHIBITION',
    leftName: bA.short,
    rightName: bB.short,
    leftRows: state.spectator.rowsA,
    rightRows: state.spectator.rowsB,
    footer: `${bA.name} (${bA.avgLabel})`,
    footer2: `vs ${bB.name} (${bB.avgLabel})`,
  });
  trev.say(`Grab a pint, sunshine! Live pub exhibition: ${bA.name} taking on ${bB.name} — real board physics, watch every arrow!`, {
    mood: 'toast', holdMs: 3200, forceOpen: true, speak: true, allowInGhost: true, clipId: 'trev_spec_start',
  });
  updateHudStats();
  state.spectator.timerId = setTimeout(stepSpectatorTurn, 950);
}

function stepSpectatorTurn() {
  if (!state.spectator.active) return;
  const sp = state.spectator;
  const idx = sp.turn % 2;
  const opp = 1 - idx;
  const bot = BOT_PROFILES[idx === 0 ? sp.botA : sp.botB];
  const oppBot = BOT_PROFILES[opp === 0 ? sp.botA : sp.botB];
  const startScore = sp.scores[idx];

  clearDarts();
  clearGroup(overlayGroup);

  const visit = simulateBot501Visit(bot, {
    startScore,
    rivalScore: sp.scores[opp],
    rivalName: oppBot.name,
    priorD1Darts: sp.d1Darts[idx],
  });
  sp.scores[idx] = visit.endScore;
  sp.d1Darts[idx] += visit.d1Darts;
  const targetRows = idx === 0 ? sp.rowsA : sp.rowsB;
  targetRows.push({ scored: visit.busted ? 'BUST' : visit.visitTotal, rem: visit.endScore });

  const landedCodes = visit.throws.map(t => t.landed.code);
  const missedMatchDart = visit.throws.some(t => t.isMatchDart && !t.isWin);

  visit.throws.forEach((t, i) => {
    const isWireBounce = t.isBust || t.landed.code === 'MISS';
    const isHot = t.zone === 'green' && (t.landed.ring === 'T' || t.landed.ring === 'D' || t.landed.ring === 'BULL');
    throwDartTo(t.x, t.y, {
      kind: t.landed.ring === 'MISS' ? 'S' : t.landed.ring,
      accent: bot.flightHex,
      delay: i * 0.28,
      wireTink: isWireBounce,
      ringHex: t.isWin ? 0xffe494 : isHot ? 0x7ae09f : null,
      ringScale: t.isWin ? 4.4 : 2.8,
      onLand: () => {
        if (!state.spectator.active) return;
        if (t.isBust) spawnCallout('BUST!', { x: t.x, y: t.y + 0.16, style: 'warn' });
        else if (t.landed.code === 'MISS') spawnCallout('WIRE MISS!', { x: t.x, y: t.y + 0.16, style: 'warn' });
        else if (t.isWin) spawnCallout(`GAME SHOT! ${t.landed.code}`, { x: t.x, y: t.y + 0.2, style: 'gold' });
        else spawnCallout(`${t.landed.code} (+${t.landed.value})`, { x: t.x, y: t.y + 0.14, style: isHot ? 'gold' : 'ok' });
      },
    });
  });

  const note = visit.won
    ? `${bot.name} CHECKS OUT ${startScore} (${landedCodes.join('+')})!`
    : visit.busted
      ? `${bot.name} BUSTS on ${startScore}!`
      : `${bot.name}: ${landedCodes.join('+')} (${visit.visitTotal}) -> ${visit.endScore}`;

  audio.playChalk();
  elPromptSub.textContent = `BOT VS BOT · VISIT #${Math.floor(sp.turn / 2) + 1}`;
  elScoreBig.textContent = String(visit.endScore);
  elPromptTask.textContent = `${note} · Click board to take over`;
  renderMatchChalkboard({
    title: 'PUB NIGHT EXHIBITION',
    leftName: BOT_PROFILES[sp.botA].short,
    rightName: BOT_PROFILES[sp.botB].short,
    leftRows: sp.rowsA,
    rightRows: sp.rowsB,
    footer: note,
    footer2: visit.won ? `${bot.name} wins the leg!` : `${oppBot.name} stepping up on ${sp.scores[opp]}...`,
  });
  syncX01LeftSlate('501');
  setFeedback(`${note} — Tap/click the 3D board anytime to play 501 yourself!`, visit.won ? 'ok' : 'cue');
  updateHudStats();

  if (visit.visitTotal === 180) {
    audio.playCrowdRoar(1.3);
    spawnBurst(0, 0.9, 'gold');
    spawnCallout(`${bot.short}: ONE HUNDRED & EIGHTY!!`, { center: true, style: 'big' });
    trev.say(`ONE HUNDRED AND EIGHTY from ${bot.name}! Roof's comin' off the boozer!`, { mood: 'cheer', holdMs: 2800, speak: true, allowInGhost: true, clipId: 'trev_spec_180' });
  } else if (visit.visitTotal === 26) {
    audio.playPubGroan();
    spawnCallout(`${bot.short}: 26 BREAKFAST!`, { center: true, style: 'warn' });
    trev.onBedAndBreakfast26({ isRival: true, allowInGhost: true });
  } else if (sp.scores[idx] === 170) {
    trev.onBigFish170(`spec:${idx}:${sp.scores[0]}:${sp.scores[1]}`);
  } else if (missedMatchDart && !visit.won) {
    audio.playPubGroan();
    trev.say(bot.missQuip || `Ooh! ${bot.name} missed a match dart at double — drama at the oche!`, { mood: 'wince', holdMs: 2400, speak: true, allowInGhost: true, clipId: 'trev_spec_miss' });
  }

  if (visit.won) {
    audio.playCrowdRoar(1.25);
    spawnBurst(0, 0.25, 'gold');
    spawnCallout(`${bot.short} TAKES THE LEG!!`, { center: true, style: 'big' });
    trev.say(`Game shot and the leg to ${bot.name} on ${visit.finishingBed}! Proper pub exhibition, that!`, {
      mood: 'toast', holdMs: 3600, forceOpen: true, speak: true, allowInGhost: true, clipId: 'trev_spec_win',
    });
    sp.timerId = setTimeout(() => {
      if (!state.spectator.active) return;
      showLevelUpBanner(
        `${bot.name} Wins the Exhibition Leg!`,
        `Checked out ${startScore} (${landedCodes.join('+')}) while ${oppBot.name} sat on ${sp.scores[opp]}.`,
        [
          { label: 'Watch Rematch', onClick: () => startSpectatorMatch(sp.botB, sp.botA) },
          { label: 'New Bot Matchup', onClick: () => {
            const nextA = BOT_IDS[(BOT_IDS.indexOf(sp.botA) + 1) % BOT_IDS.length];
            const nextB = BOT_IDS[(BOT_IDS.indexOf(sp.botB) + 2) % BOT_IDS.length];
            startSpectatorMatch(nextA, nextB === nextA ? BOT_IDS[0] : nextB);
          } },
          { label: `Play 501 vs ${bot.name} →`, ghost: true, onClick: () => { state.rivalId = bot.id; selectStage('LEVEL_9', true, false); } },
        ]
      );
    }, 1350);
    return;
  }

  sp.turn++;
  sp.timerId = setTimeout(stepSpectatorTurn, 1650);
}

function skipRivalTurnWait() {
  if (!state.rivalSkipFn) return false;
  const fn = state.rivalSkipFn;
  state.rivalSkipFn = null;
  if (state.advanceTimerId) { clearTimeout(state.advanceTimerId); state.advanceTimerId = null; }
  for (let k = 0; k < 10; k++) updateDarts(0.25);
  fn();
  return true;
}

/* ============================================================================
   "ON THE CHALKS" — PUB CHALKER / MARKER DUTY MODE
   ============================================================================ */
function openChalkerSetup(initialConfig = null) {
  closeDrawer(true);
  cancelAimGauge();
  if (state.tutorialActive) stopTrevTutorial(null, { skipReload: true });
  if (state.kevDemoActive) stopKevBoardDemo({ restoreChallenge: false });
  stopSpectatorMode();
  dismissWelcome();
  openChalkerSetupModal({
    stats: mastery.getChalkerStats(),
    initialConfig,
    onStart: (cfg) => startChalkerMatch(cfg),
    onDismiss: () => {
      const cm = state.chalkerMatch;
      if (cm && (cm.booted || isChalkerMatchComplete(cm).done || !state.challenge)) {
        clearArcadeSubmodes();
        selectStage(state.stage || 'LEVEL_3', true, false);
      }
    },
  });
}

function syncChalkerHudStrip({ madSide = null } = {}) {
  const st = state.chalkerMatch;
  if (!elChalkerHudStrip) return;
  if (!st) {
    elChalkerHudStrip.classList.remove('visible');
    return;
  }
  const rvA = BOT_PROFILES[st.rivalAId] || BOT_PROFILES.big_dave;
  const rvB = BOT_PROFILES[st.rivalBId] || BOT_PROFILES.pub_shark;
  elChalkerHudStrip.classList.add('visible');
  if (elChkImgA && rvA.portrait) elChkImgA.src = rvA.portrait;
  if (elChkImgB && rvB.portrait) elChkImgB.src = rvB.portrait;
  if (elChkNameA) elChkNameA.textContent = rvA.short.toUpperCase();
  if (elChkNameB) elChkNameB.textContent = rvB.short.toUpperCase();
  if (elChkLegsA) elChkLegsA.textContent = String(st.legsA);
  if (elChkLegsB) elChkLegsB.textContent = String(st.legsB);
  if (elChkFmtTag) elChkFmtTag.textContent = `${st.game} · ${st.format.short} · L${st.legNum}`;
  if (elChkSideA) {
    elChkSideA.classList.toggle('active', st.activeSide === 'A');
    elChkSideA.classList.remove('mad');
    if (madSide === 'A') { void elChkSideA.offsetWidth; elChkSideA.classList.add('mad'); }
  }
  if (elChkSideB) {
    elChkSideB.classList.toggle('active', st.activeSide === 'B');
    elChkSideB.classList.remove('mad');
    if (madSide === 'B') { void elChkSideB.offsetWidth; elChkSideB.classList.add('mad'); }
  }
  if (elChkPatience) {
    const moodCls = st.patience >= 4 ? 'ok' : st.patience >= 2 ? 'warn' : 'mad';
    let html = '';
    for (let i = 0; i < st.maxPatience; i++) {
      html += `<span class="chk-pip${i < st.patience ? ' on ' + moodCls : ''}"></span>`;
    }
    elChkPatience.innerHTML = html;
  }
  if (elPipLabel) {
    elPipLabel.textContent = `${rvA.short.toUpperCase()} ${st.scoreA} · ${rvB.short.toUpperCase()} ${st.scoreB} · PAT ${st.patience}/${st.maxPatience}`;
  }
}

function syncChalkerNumpadButtons() {
  if (!elNpChalkerRow) return;
  const ch = state.challenge;
  const numVisible = Boolean(elNumpad && elNumpad.classList.contains('visible'));
  const isChalker = Boolean(ch && ch.kind === 'chalker' && numVisible);
  const canUsePadHere = Boolean(numVisible && chalkPad);
  const usePad = Boolean(canUsePadHere && (isChalker ? state.chalkPadMode : state.chalkPadDrillMode));

  if (elNpChalkPadBtn) {
    elNpChalkPadBtn.classList.toggle('show', canUsePadHere);
    elNpChalkPadBtn.classList.toggle('on', usePad);
    elNpChalkPadBtn.textContent = usePad ? '✍️ Chalk ✓' : '⌨️ Keys';
  }
  if (elNumpad) elNumpad.classList.toggle('chalkpad-active', usePad);
  if (elNpTitleLbl) elNpTitleLbl.textContent = usePad ? 'CHALK SLATE' : 'PUB TILL';
  if (usePad && chalkPad) requestAnimationFrame(() => chalkPad.resize());

  if (!isChalker) {
    elNpChalkerRow.classList.remove('visible');
    if (elNpBustBtn) elNpBustBtn.classList.remove('show');
    if (elNpFinishBtn) elNpFinishBtn.classList.remove('show');
    return;
  }

  const showBust = ch.phase === 'chalk_visit' && canVisitBust(ch.startScore);
  const enforceFinish = !state.chalkerMatch || state.chalkerMatch.enforceFinishCalls !== false;
  const showFinish = ch.phase === 'chalk_rem' && enforceFinish;
  elNpChalkerRow.classList.toggle('visible', showBust || showFinish);
  if (elNpBustBtn) elNpBustBtn.classList.toggle('show', showBust);
  if (elNpFinishBtn) elNpFinishBtn.classList.toggle('show', showFinish);
}

function drawChalkerSlate({ pending = null, footer = '', footer2 = '' } = {}) {
  const st = state.chalkerMatch;
  if (!st) return;
  const rvA = BOT_PROFILES[st.rivalAId] || BOT_PROFILES.big_dave;
  const rvB = BOT_PROFILES[st.rivalBId] || BOT_PROFILES.pub_shark;
  const enforceFinish = st.enforceFinishCalls !== false;
  const slateTitle = st.careerShiftId === 'CHALKER_301'
    ? 'CHALKER SHIFT I · 301 MARKER'
    : st.careerShiftId === 'CHALKER_501'
      ? 'CHALKER SHIFT II · LEAGUE 501'
      : `ON THE CHALKS · ${st.game} (${st.format.short})`;
  renderMatchChalkboard({
    title: slateTitle,
    leftName: `${rvA.short} (${st.legsA})`,
    rightName: `${rvB.short} (${st.legsB})`,
    leftRows: st.rowsA,
    rightRows: st.rowsB,
    pendingLeft: st.activeSide === 'A' ? pending : null,
    pendingRight: st.activeSide === 'B' ? pending : null,
    footer: footer || `Leg ${st.legNum} · Patience ${st.patience}/${st.maxPatience}`,
    footer2: footer2 || (enforceFinish ? 'Step 1: Add (or BUST) · Step 2: Subtract & Circle Finishes!' : 'Shift I (L1–L4): Add, Subtract & Spot Busts!'),
    circleMode: 'explicit',
    activeSide: st.activeSide,
  });
}

function renderChalkerLeftBrief(ch) {
  const st = state.chalkerMatch;
  if (!st || !ch) return;
  const enforceFinish = st.enforceFinishCalls !== false;
  const moodLabel = st.patience >= 4 ? 'HAPPY AT THE OCHE' : st.patience >= 2 ? 'GETTING IMPATIENT!' : 'ONE SLIP FROM BOOTED!';
  renderLeftSlate({
    header: st.careerShiftId === 'CHALKER_301' ? 'CHALKER SHIFT I · 301' : st.careerShiftId === 'CHALKER_501' ? 'CHALKER SHIFT II · 501' : `PUB CHALKER · LEG ${st.legNum}`,
    big: ch.phase === 'chalk_rem' ? `${ch.startScore} − ${ch.visitTotal}` : `${ch.rivalShort.toUpperCase()} ON ${ch.startScore}`,
    sub: `Patience: ${st.patience}/${st.maxPatience} (${moodLabel})`,
    chalkSteps: [
      { badge: '①', text: ch.phase === 'chalk_visit' ? `Add ${ch.rivalShort}'s darts — or tap 💥 BUST! if bust` : `Visit ${ch.visitTotal} locked ✓`, state: ch.phase === 'chalk_visit' ? 'active' : 'done' },
      { badge: '②', text: enforceFinish
        ? (ch.phase === 'chalk_rem' ? `Subtract from ${ch.startScore} — circle outs (tap 📣 CALL + FINISH! or draw a circle!)` : `Subtract from ${ch.startScore} & circle real finishes!`)
        : (ch.phase === 'chalk_rem' ? `Subtract ${ch.visitTotal} off ${ch.startScore} & CALL! (Shift I: no bogey traps!)` : `Subtract from ${ch.startScore} — clean L1–L4 maths!`),
        state: ch.phase === 'chalk_rem' ? 'active' : 'next' },
      { badge: enforceFinish ? '⭕' : '🍺', text: enforceFinish
        ? 'Real chalkers circle 2–170 (NEVER bogeys 169/168/166/165/163/162/159!)'
        : 'Trev circles live finishes automatically here — League 501 tests finishes & bogeys!',
        state: 'next' },
    ],
    footer: '3 fast clean calls in a row win back +1 Patience!',
  });
}

function startCareerChalkerShift(shiftId) {
  const spec = CAREER_CHALKER_SHIFTS[shiftId];
  if (!spec) return;
  if (!mastery.isChalkerShiftUnlocked(shiftId)) {
    closeDrawer();
    openLockedStageModal(shiftId);
    return;
  }
  closeDrawer();
  startChalkerMatch({
    game: spec.game,
    formatId: spec.formatId,
    rivalAId: spec.rivalAId,
    rivalBId: spec.rivalBId,
    careerShiftId: spec.id,
    enforceFinishCalls: spec.enforceFinishCalls,
  });
}

function startChalkerMatch(cfg) {
  if (state.advanceTimerId) { clearTimeout(state.advanceTimerId); state.advanceTimerId = null; }
  if (state.tutorialActive) stopTrevTutorial(null, { skipReload: true });
  if (state.kevDemoActive) stopKevBoardDemo({ restoreChallenge: false });
  stopSpectatorMode();
  clearArcadeSubmodes();
  claimPlayerControl();
  if (!audio.ctx) { audio.unlock(); syncSoundPillUI(); }
  elLevelUp.classList.remove('show');
  state.inIntroDemo = false;
  state.introDemo = null;
  if (elIntroSkipBtn) elIntroSkipBtn.classList.remove('visible');
  state.inTrial = false;
  state.ghostMode = false;
  state.rivalSkipFn = null;
  state.chalkerMatch = createChalkerMatchState(cfg);
  const st = state.chalkerMatch;
  const rvA = BOT_PROFILES[st.rivalAId] || BOT_PROFILES.big_dave;
  const rvB = BOT_PROFILES[st.rivalBId] || BOT_PROFILES.pub_shark;
  syncVenueMood();
  updateHudStats();
  if (st.careerShiftId === 'CHALKER_301') {
    trev.say(
      `Welcome to Chalker Shift One, mate! Big Dave versus Steady Eddie in a snappy 301 leg! Add their visits, subtract their columns, and spot any Busts — I'll circle the finishes for ya this time!`,
      { speaker: 'trev', mood: 'toast', holdMs: 4200, forceOpen: true, speak: true, clipId: 'trev_chalker_301_intro' }
    );
  } else if (st.careerShiftId === 'CHALKER_501') {
    trev.say(
      `League Head Marker Shift, sunshine! The Guv'nor versus Razor Rita in full 501! Add, subtract, catch Busts, and shout CALL PLUS FINISH from 170 down — but NEVER call a dead bogey!`,
      { speaker: 'trev', mood: 'toast', holdMs: 4400, forceOpen: true, speak: true, clipId: 'trev_chalker_501_intro' }
    );
  } else {
    trev.say(
      `Grab the chalk, mate! ${rvA.name} vs ${rvB.name} (${st.game} · ${st.format.label}) — keep both columns crisp, spot busts, and shout CALL + FINISH whenever someone lands on a checkout!`,
      { speaker: 'trev', mood: 'toast', holdMs: 3600, forceOpen: true, speak: true, clipId: 'stage_3' }
    );
  }
  startChalkerLeg();
}

function startChalkerLeg() {
  const st = state.chalkerMatch;
  if (!st || st.booted) return;
  st.scoreA = st.game;
  st.scoreB = st.game;
  st.rowsA = [{ scored: null, rem: st.game }];
  st.rowsB = [{ scored: null, rem: st.game }];
  st.activeSide = st.starterSide;
  st.d1DartsA = 0;
  st.d1DartsB = 0;
  syncChalkerHudStrip();
  runChalkerRivalVisit();
}

function runChalkerRivalVisit() {
  const st = state.chalkerMatch;
  if (!st || st.booted) return;
  if (state.advanceTimerId) { clearTimeout(state.advanceTimerId); state.advanceTimerId = null; }
  state.rivalSkipFn = null;
  state.busy = true;
  clearDarts();
  clearGroup(overlayGroup);
  clearVisitDartReadout();
  showNumpad(false);
  setMethodBadge(null);
  if (elRivalTag) elRivalTag.style.display = 'none';
  if (elDartIcons) elDartIcons.style.visibility = 'hidden';

  const isA = st.activeSide === 'A';
  const rv = BOT_PROFILES[isA ? st.rivalAId : st.rivalBId] || BOT_PROFILES.big_dave;
  const opp = BOT_PROFILES[isA ? st.rivalBId : st.rivalAId] || BOT_PROFILES.pub_shark;
  const startScore = isA ? st.scoreA : st.scoreB;
  const oppScore = isA ? st.scoreB : st.scoreA;
  const botFlow = isA ? st.flowA : st.flowB;
  const priorD1 = isA ? st.d1DartsA : st.d1DartsB;

  const visit = simulateBotMatchVisit(rv, {
    startScore,
    rivalScore: oppScore,
    doubleIn: false,
    isIn: true,
    botFlow,
    rivalName: opp.short,
    priorD1Darts: priorD1,
  });
  if (isA) {
    st.flowA = Number.isFinite(visit.botFlowAfter) ? visit.botFlowAfter : st.flowA;
    st.d1DartsA += visit.d1Darts || 0;
  } else {
    st.flowB = Number.isFinite(visit.botFlowAfter) ? visit.botFlowAfter : st.flowB;
    st.d1DartsB += visit.d1Darts || 0;
  }

  const landedCodes = visit.throws.map(t => t.landed.code);
  const dartCoords = visit.throws.map(t => ({ code: t.landed.code, x: t.x, y: t.y }));
  const ch = {
    kind: 'chalker',
    phase: 'flight',
    side: st.activeSide,
    rivalId: rv.id,
    rivalName: rv.name,
    rivalShort: rv.short,
    oppId: opp.id,
    oppShort: opp.short,
    startScore,
    visit,
    darts: landedCodes,
    dartCoords,
    visitTotal: visit.busted ? 0 : visit.visitTotal,
    busted: Boolean(visit.busted),
    won: Boolean(visit.won),
    expectedRem: visit.busted ? startScore : visit.endScore,
    snappedPair: false,
    hopped: false,
    usedMethodAssist: false,
    chalkSpeedMs: 11500,
    speedMs: 11500,
  };
  state.challenge = ch;
  syncChalkerHudStrip();
  updateHudStats();
  if (startScore === 170) trev.onBigFish170(`chk:${st.legNum}:${st.activeSide}:170`);

  // Fly active rival's colored darts into the 3D board
  visit.throws.forEach((t, idx) => {
    const isWireBounce = t.isBust || t.landed.code === 'MISS';
    const isHot = t.zone === 'green' && (t.landed.ring === 'T' || t.landed.ring === 'D' || t.landed.ring === 'BULL');
    throwDartTo(t.x, t.y, {
      kind: t.landed.ring === 'MISS' ? 'S' : t.landed.ring,
      accent: rv.flightHex,
      delay: idx * 0.22,
      wireTink: isWireBounce,
      ringHex: t.isWin ? 0xffe494 : isHot ? 0xf3cc7d : null,
      ringScale: t.isWin ? 4.0 : 2.5,
    });
  });

  elPromptSub.textContent = `On the Chalks · Leg ${st.legNum} (${st.format.short})`;
  elScoreBig.textContent = `${rv.short} ${startScore}`;
  elPromptTask.textContent = `${rv.name} is throwing… (tap board or Space to skip)`;
  drawChalkerSlate({
    pending: { scored: '?', rem: '…' },
    footer: `${rv.short.toUpperCase()} throwing on ${startScore}…`,
    footer2: 'Get your chalk ready!',
  });
  renderChalkerLeftBrief(ch);

  const enterChalkVisit = () => {
    state.advanceTimerId = null;
    state.rivalSkipFn = null;
    if (!state.chalkerMatch || state.challenge !== ch) return;
    state.busy = false;
    ch.phase = 'chalk_visit';
    state.challengeStartMs = performance.now();
    state.bellChimed = false;
    state.hintShown = false;
    elPromptSub.textContent = `On the Chalks · Step 1/2 (${rv.short})`;
    elScoreBig.textContent = `${rv.short} ?`;
    elPromptTask.textContent = canVisitBust(ch.startScore)
      ? `Add ${rv.short}'s darts (${landedCodes.join(' + ')}) — or hit 💥 BUST! if busted!`
      : `Add ${rv.short}'s 3 darts (${landedCodes.join(' + ')}) & CALL!`;
    setVisitDartReadout(ch.darts, ch.dartCoords, { labelPrefix: `${rv.short.toUpperCase()}:` });
    showNumpad(true);
    drawChalkerSlate({
      pending: { scored: '?', rem: '…' },
      footer: `${rv.short.toUpperCase()}: ${landedCodes.join(' + ')}`,
      footer2: canVisitBust(ch.startScore) ? 'Step 1: Call visit total (or 💥 BUST!)' : 'Step 1: Call visit total!',
    });
    renderChalkerLeftBrief(ch);
    setFeedback(`${rv.short} threw ${landedCodes.join(' + ')} on ${startScore} — call the visit total!`, 'cue');
  };

  state.rivalSkipFn = enterChalkVisit;
  state.advanceTimerId = setTimeout(enterChalkVisit, 820);
}

function handleChalkerCleanRecovery(ch) {
  const st = state.chalkerMatch;
  if (!st || !ch) return;
  st.sharpStreak += 1;
  if (st.sharpStreak > st.bestSharpStreak) st.bestSharpStreak = st.sharpStreak;
  updateHudStats();
  if (st.patience < st.maxPatience) {
    st.cleanRecoveryStreak += 1;
    if (st.cleanRecoveryStreak >= 3) {
      st.cleanRecoveryStreak = 0;
      st.patience = Math.min(st.maxPatience, st.patience + 1);
      syncChalkerHudStrip();
      const line = getRivalChalkerBanter(ch.rivalId, 'recovered');
      spawnCallout('🍺 +1 PATIENCE RECOVERED!', { x: 0, y: 0.44, style: 'gold' });
      setFeedback(`${ch.rivalShort}: "${line}" (+1 Patience!)`, 'ok');
    }
  }
}

function applyChalkerPatienceHit(ch, kind, { expected = null, got = null, start = null, visit = null, rem = null, trevHint = '', tag = 'Slip', detail = '' } = {}) {
  const st = state.chalkerMatch;
  if (!st || !ch) return true;
  st.patience = Math.max(0, st.patience - 1);
  st.cleanRecoveryStreak = 0;
  st.sharpStreak = 0;
  st.mistakeLogs.push({ tag, detail: detail || `${ch.rivalShort}: ${tag}` });
  syncChalkerHudStrip({ madSide: ch.side });
  updateHudStats();

  const banterKind = st.patience === 0 ? 'booted'
    : st.patience === 1 ? 'furious'
    : (st.patience === 2 && (kind === 'mild_sum' || kind === 'mild_sub')) ? 'angry'
    : kind;
  const rivalLine = getRivalChalkerBanter(ch.rivalId, banterKind, { expected, got, start, visit, rem });
  const oppLaugh = st.patience <= 3 && st.patience >= 1 && Math.random() < 0.45
    ? ` · ${ch.oppShort}: "${getRivalChalkerBanter(ch.oppId, 'opp_laugh')}"`
    : '';

  if (st.patience <= 2) audio.playPubGroan();
  else audio.playWireTink(false);

  spawnCallout(
    st.patience === 0 ? '🚫 BOOTED OFF THE CHALKS!' : `😠 ${ch.rivalShort.toUpperCase()} ANNOYED! (${st.patience}/${st.maxPatience})`,
    { x: 0, y: 0.42, style: 'warn' }
  );

  if (st.patience === 0) {
    st.booted = true;
    st.bootedByName = ch.rivalName;
    state.busy = true;
    showNumpad(false);
    setFeedback(`${ch.rivalName}: "${rivalLine}"`, 'warn');
    trev.say(
      `Oof — ${ch.rivalShort}'s snatched the chalk off ya, mate! Dust yourself off, grab a breather, and win the board back!`,
      { speaker: 'trev', mood: 'wince', holdMs: 3600, forceOpen: true, speak: true, clipId: 'miss_04' }
    );
    drawChalkerSlate({ footer: 'BOOTED OFF THE CHALKS!', footer2: `${ch.rivalName} snatched the chalk!` });
    state.advanceTimerId = setTimeout(() => { state.advanceTimerId = null; finishChalkerShift(); }, 1450);
    return true;
  }

  setFeedback(`${ch.rivalShort}: "${rivalLine}"${oppLaugh}`, 'warn');

  if (st.patience === 1) {
    if (trevHint) setFeedback(`${ch.rivalShort}: "${rivalLine}" · Tip: ${trevHint}`, 'warn');
    trev.unlockCast('bev');
    trev.say(
      "Oi! Leave the poor soul alone — one more slip and I'm taking the chalk myself! Deep breath, sweetheart, you've got this!",
      { speaker: 'bev', mood: 'tease', holdMs: 3600, forceOpen: true, speak: true, clipId: 'bev_voice_chalker_warn' }
    );
  } else if (st.patience === 2 && (ch.rivalId === 'big_dave' || Math.random() < 0.65)) {
    trev.onBevDefendChalker();
  } else if (trevHint) {
    trev.say(trevHint, { speaker: 'trev', mood: 'toast', holdMs: 3000, forceOpen: true, speak: true, clipId: 'marking_miss_2' });
  }
  renderChalkerLeftBrief(ch);
  return false;
}

function handleChalkerBustClick() {
  const st = state.chalkerMatch;
  const ch = state.challenge;
  if (!st || !ch || ch.kind !== 'chalker' || ch.phase !== 'chalk_visit' || state.busy) return;
  clearNumpadTimers();
  claimPlayerControl();
  if (!audio.ctx) { audio.unlock(); syncSoundPillUI(); }
  const ms = Math.max(250, Math.round(performance.now() - state.challengeStartMs));

  st.totalCalls += 1;
  if (ch.busted) {
    st.cleanCalls += 1;
    st.bustsCaught += 1;
    st.timesMs.push(ms);
    if (ch.side === 'A') st.rowsA.push({ scored: 'BUST', rem: ch.startScore });
    else st.rowsB.push({ scored: 'BUST', rem: ch.startScore });
    audio.playChalk();
    audio.playBell('ok');
    showNumpad(false);
    clearVisitDartReadout();
    spawnCallout('💥 BUST CALLED! NO SCORE!', { x: 0, y: 0.44, style: 'gold' });
    handleChalkerCleanRecovery(ch);
    drawChalkerSlate({ footer: `${ch.rivalShort.toUpperCase()} BUSTED · NO SCORE`, footer2: `Stays on ${ch.startScore} · next thrower!` });
    setFeedback(`Sharp eye! ${ch.rivalShort} busted (${ch.darts.join(' + ')}) — stays on ${ch.startScore}!`, 'ok');
    st.activeSide = ch.side === 'A' ? 'B' : 'A';
    state.busy = true;
    state.advanceTimerId = setTimeout(() => { state.advanceTimerId = null; runChalkerRivalVisit(); }, 860);
  } else {
    st.mistakes += 1;
    state.numInput = '';
    renderNumpadDisplay();
    const booted = applyChalkerPatienceHit(ch, 'false_bust', {
      expected: ch.visitTotal,
      trevHint: `No bust there, mate — ${ch.rivalShort} scored ${ch.visitTotal} legally (${ch.startScore} − ${ch.visitTotal} = ${ch.expectedRem}). Add the darts and press CALL!`,
      tag: 'False Bust',
      detail: `Called BUST on ${ch.rivalShort}'s legal ${ch.visitTotal}`,
    });
    if (!booted) drawChalkerSlate({ pending: { scored: '?', rem: '…' }, footer: 'NOT A BUST — CALL VISIT TOTAL!', footer2: `${ch.rivalShort}: ${ch.darts.join(' + ')}` });
  }
}

function handleChalkerNumericSubmit(val, { calledFinish = false } = {}) {
  const st = state.chalkerMatch;
  const ch = state.challenge;
  if (!st || !ch || ch.kind !== 'chalker' || state.busy) return;
  const ms = Math.max(250, Math.round(performance.now() - state.challengeStartMs));

  if (ch.phase === 'chalk_visit') {
    st.totalCalls += 1;
    if (ch.busted) {
      st.mistakes += 1;
      st.bustsMissed += 1;
      flashNumpadDelta(val, 0);
      applyChalkerPatienceHit(ch, 'missed_bust', {
        start: ch.startScore,
        got: val,
        trevHint: `Psst! Leaving 1 or below (or hitting 0 without a double) is a BUST — hit 💥 BUST! next time, mate!`,
        tag: 'Missed Bust',
        detail: `${ch.rivalShort} busted on ${ch.startScore} (${ch.darts.join('+')})`,
      });
      return;
    }

    if (val === ch.visitTotal) {
      st.cleanCalls += 1;
      st.timesMs.push(ms);
      audio.playChalk();
      audio.playBell('ok');
      if (ch.visitTotal === 180) {
        audio.playCrowdRoar(0.95);
        spawnBurst(0, 0.28, 'gold');
        spawnCallout('🔥 ONE HUNDRED AND EIGHTY!!', { x: 0, y: 0.44, style: 'big' });
      } else if (ch.visitTotal === 26) {
        audio.playPubGroan();
        spawnCallout('26 · BREAKFAST!', { x: 0, y: 0.44, style: 'warn' });
        trev.onBedAndBreakfast26({ isRival: true });
      }
      handleChalkerCleanRecovery(ch);

      // Winning checkout visit!
      if (ch.won) {
        if (ch.side === 'A') { st.scoreA = 0; st.rowsA.push({ scored: ch.visitTotal, rem: 0 }); st.legsA += 1; }
        else { st.scoreB = 0; st.rowsB.push({ scored: ch.visitTotal, rem: 0 }); st.legsB += 1; }
        showNumpad(false);
        clearVisitDartReadout();
        audio.playCrowdRoar(1.1);
        spawnBurst(0, 0.25, 'gold');
        spawnCallout(`🏆 GAME SHOT · ${ch.rivalShort.toUpperCase()}!`, { center: true, style: 'big' });
        syncChalkerHudStrip();
        drawChalkerSlate({
          footer: `GAME SHOT! ${ch.rivalName} checked out ${ch.startScore}!`,
          footer2: `Legs: ${BOT_PROFILES[st.rivalAId].short} ${st.legsA} – ${st.legsB} ${BOT_PROFILES[st.rivalBId].short}`,
        });
        handleChalkerLegWon(ch.side);
        return;
      }

      // Advance cleanly to Step 2: Subtract from rival's column (+ Finish call check!)
      ch.phase = 'chalk_rem';
      ch.hopped = false;
      state.numInput = '';
      if (chalkPad) chalkPad.clear({ silent: true });
      state.challengeStartMs = performance.now();
      state.bellChimed = false;
      clearVisitDartReadout();
      elPromptSub.textContent = `On the Chalks · Step 2/2 (${ch.rivalShort}'s Column)`;
      elScoreBig.textContent = `${ch.startScore} − ${ch.visitTotal}`;
      const enforceFin = st.enforceFinishCalls !== false;
      elPromptTask.textContent = (enforceFin && ch.startScore <= 350)
        ? `Take ${ch.visitTotal} off ${ch.startScore} — press 📣 CALL + FINISH! if on a checkout!`
        : `Take ${ch.visitTotal} off ${ch.startScore} & press CALL!`;
      syncChalkerNumpadButtons();
      syncChalkAssistUI();
      renderNumpadDisplay();
      drawChalkerSlate({
        pending: { scored: ch.visitTotal, rem: '?' },
        footer: `${ch.rivalShort.toUpperCase()}: ${ch.startScore} − ${ch.visitTotal} = ?`,
        footer2: (enforceFin && ch.startScore <= 350) ? 'On a real checkout? Hit 📣 CALL + FINISH!' : 'Chalk the remaining score!',
      });
      renderChalkerLeftBrief(ch);
      setFeedback(`Called ${ch.visitTotal} ✓! Now take ${ch.visitTotal} off ${ch.startScore} for ${ch.rivalShort}!`, 'ok');
    } else {
      st.mistakes += 1;
      flashNumpadDelta(val, ch.visitTotal);
      const snap = buildCroupierSnap(ch.darts);
      const trevHint = snap && snap.snapPrompt
        ? `Psst! Don't add one by one — snap ${snap.snapPrompt} (press Tab anytime)!`
        : `Recount ${ch.darts.join(' + ')} carefully, mate!`;
      applyChalkerPatienceHit(ch, 'mild_sum', {
        expected: ch.visitTotal,
        got: val,
        trevHint,
        tag: 'Visit Add',
        detail: `${ch.darts.join('+')} = ${ch.visitTotal} (called ${val})`,
      });
    }
    return;
  }

  if (ch.phase === 'chalk_rem') {
    st.totalCalls += 1;
    if (val !== ch.expectedRem) {
      st.mistakes += 1;
      flashNumpadDelta(val, ch.expectedRem);
      const v = ch.visitTotal, s = ch.startScore;
      const trevHint = (v >= 40 && v < 100 && s >= 100)
        ? `Psst! Drop 100 off ${s} (${s - 100}), then chuck +${100 - v} back on (or hit Tab to hop)!`
        : `Psst! Check ${s} − ${v} cleanly — tap the Hop button [Tab] if you need a hand!`;
      applyChalkerPatienceHit(ch, 'mild_sub', {
        start: s,
        visit: v,
        expected: ch.expectedRem,
        got: val,
        trevHint,
        tag: 'Subtract',
        detail: `${s} − ${v} = ${ch.expectedRem} (called ${val})`,
      });
      return;
    }

    // Subtraction is exact! Chalk the column and evaluate the Finish Call-Out (& hand-chalked finish circle!)
    const fEval = evalChalkerFinishCall(ch.expectedRem, calledFinish, { enforceFinishCalls: st.enforceFinishCalls !== false });
    const chalkRow = {
      scored: ch.visitTotal,
      rem: ch.expectedRem,
      circled: Boolean(fEval.ok && (fEval.kind === 'ok_finish' || fEval.kind === 'preview_finish')),
    };
    if (ch.side === 'A') { st.scoreA = ch.expectedRem; st.rowsA.push(chalkRow); }
    else { st.scoreB = ch.expectedRem; st.rowsB.push(chalkRow); }
    audio.playChalk();
    showNumpad(false);
    let nextDelay = 760;

    if (fEval.ok) {
      st.cleanCalls += 1;
      st.timesMs.push(ms);
      audio.playBell('ok');
      handleChalkerCleanRecovery(ch);
      if (fEval.kind === 'ok_finish') {
        st.finishesCalled += 1;
        spawnCallout(`⭕ "${ch.rivalShort.toUpperCase()}, YOU REQUIRE ${ch.expectedRem}!"`, { x: 0, y: 0.44, style: 'gold' });
        const cheer = getRivalChalkerBanter(ch.rivalId, 'called_finish', { rem: ch.expectedRem });
        setFeedback(`⭕ Circled & called: "${ch.rivalShort}, you require ${ch.expectedRem}!" — ${ch.rivalShort}: "${cheer}"`, 'ok');
        if (ch.expectedRem === 170) trev.onBigFish170(`chk:${st.legNum}:${ch.side}:170`);
        else if (ch.expectedRem === 141) trev.onNineDarter141(`chk:${st.legNum}:${ch.side}:141`);
        else if (ch.expectedRem === 111) trev.onNelson111(`chk:${st.legNum}:${ch.side}:111`);
        nextDelay = 1050;
      } else if (fEval.kind === 'preview_finish') {
        spawnCallout(`⭕ TREV CIRCLED ${ch.expectedRem} (FINISH!)`, { x: 0, y: 0.44, style: 'gold' });
        setFeedback(`Chalked ${ch.rivalShort} → ${ch.expectedRem} ✓ — Trev circled the finish for ya (you'll call these in League 501!)`, 'ok');
        nextDelay = 920;
      } else {
        const praise = (st.sharpStreak > 0 && st.sharpStreak % 4 === 0)
          ? ` — ${ch.rivalShort}: "${getRivalChalkerBanter(ch.rivalId, 'praise')}"`
          : '';
        setFeedback(`Chalked ${ch.rivalShort} → ${ch.expectedRem} ✓ (${(ms / 1000).toFixed(1)}s)${praise}`, 'ok');
      }
      drawChalkerSlate({
        footer: (fEval.kind === 'ok_finish' || fEval.kind === 'preview_finish')
          ? `⭕ ${ch.rivalShort.toUpperCase()} REQUIRES ${ch.expectedRem}!`
          : `${ch.rivalShort.toUpperCase()}: ${ch.visitTotal} → ${ch.expectedRem}`,
        footer2: `Next up: ${ch.oppShort}!`,
      });
    } else {
      st.mistakes += 1;
      if (fEval.kind === 'missed_finish') {
        st.finishesMissed += 1;
        // Trev circles the missed finish on the slate after the warning so the player sees why pub chalkers circle live outs!
        chalkRow.circled = true;
        const booted = applyChalkerPatienceHit(ch, 'forgot_finish', {
          rem: ch.expectedRem,
          trevHint: `Watch the finish, mate! ${ch.expectedRem} is a live checkout — circle it with 📣 CALL + FINISH! (or draw a circle around it!)`,
          tag: 'Missed Finish',
          detail: `Chalked ${ch.rivalShort} → ${ch.expectedRem} without circling/calling finish!`,
        });
        if (booted) return;
      } else if (fEval.kind === 'false_bogey') {
        st.falseFinishCalls += 1;
        const booted = applyChalkerPatienceHit(ch, 'false_bogey', {
          rem: ch.expectedRem,
          trevHint: `Careful, pal! 169, 168, 166, 165, 163, 162 & 159 are the 7 dead bogeys — NEVER call a bogey a finish!`,
          tag: 'Bogey Finish Call',
          detail: `Called dead bogey ${ch.expectedRem} a finish!`,
        });
        if (booted) return;
      } else {
        st.falseFinishCalls += 1;
        const booted = applyChalkerPatienceHit(ch, 'false_high', {
          rem: ch.expectedRem,
          trevHint: `Hold your horses, mate — only 170 down (bar the 7 bogeys) is a 3-dart finish!`,
          tag: 'Early Finish Call',
          detail: `Called ${ch.expectedRem} (>170) a finish!`,
        });
        if (booted) return;
      }
      drawChalkerSlate({
        footer: `${ch.rivalShort.toUpperCase()} → ${ch.expectedRem} (Patience ${st.patience}/${st.maxPatience})`,
        footer2: `Next up: ${ch.oppShort}!`,
      });
      nextDelay = 1450;
    }

    st.activeSide = ch.side === 'A' ? 'B' : 'A';
    state.busy = true;
    state.advanceTimerId = setTimeout(() => { state.advanceTimerId = null; runChalkerRivalVisit(); }, nextDelay);
  }
}

function handleChalkerTimeout() {
  const st = state.chalkerMatch;
  const ch = state.challenge;
  if (!st || !ch || ch.kind !== 'chalker' || state.busy) return;
  const hint = ch.phase === 'chalk_visit'
    ? `Come on, mate — tap Tab (Snap Pair) to group two easy darts fast!`
    : `Quick tip: drop 100 off ${ch.startScore} first, then add the spare back (or tap Tab)!`;
  applyChalkerPatienceHit(ch, 'angry', {
    trevHint: hint,
    tag: 'Slow Chalk',
    detail: `Timed out marking ${ch.rivalShort} on ${ch.startScore}`,
  });
}

function handleChalkerLegWon(winnerSide) {
  const st = state.chalkerMatch;
  if (!st) return;
  const check = isChalkerMatchComplete(st);
  state.busy = true;
  if (check.done) {
    state.advanceTimerId = setTimeout(() => { state.advanceTimerId = null; finishChalkerShift(); }, 1550);
    return;
  }
  // Multi-leg match continues: alternate starter, refresh +2 patience between legs!
  st.legNum += 1;
  st.starterSide = st.starterSide === 'A' ? 'B' : 'A';
  const prevPat = st.patience;
  st.patience = Math.min(st.maxPatience, st.patience + 2);
  const rvWin = BOT_PROFILES[winnerSide === 'A' ? st.rivalAId : st.rivalBId];
  const rvNext = BOT_PROFILES[st.starterSide === 'A' ? st.rivalAId : st.rivalBId];
  setFeedback(
    `Leg ${st.legNum - 1} to ${rvWin.name}!${st.patience > prevPat ? ` (+${st.patience - prevPat} fresh-pint Patience!)` : ''} ${rvNext.short} throws first in Leg ${st.legNum}…`,
    'ok'
  );
  state.advanceTimerId = setTimeout(() => { state.advanceTimerId = null; startChalkerLeg(); }, 1850);
}

function finishChalkerShift() {
  const st = state.chalkerMatch;
  if (!st) return;
  if (state.advanceTimerId) { clearTimeout(state.advanceTimerId); state.advanceTimerId = null; }
  state.rivalSkipFn = null;
  state.challenge = null;
  state.busy = false;
  showNumpad(false);
  clearVisitDartReadout();
  const totalCalls = st.totalCalls || 0;
  const accPct = totalCalls > 0 ? Math.round((st.cleanCalls / totalCalls) * 100) : 0;
  const avgMs = st.timesMs.length ? Math.round(st.timesMs.reduce((a, b) => a + b, 0) / st.timesMs.length) : 0;
  const grade = getChalkerGrade({
    accuracyPct: accPct,
    avgMs,
    booted: st.booted,
    finishesMissed: st.enforceFinishCalls === false ? 0 : st.finishesMissed,
    totalCalls,
  });
  const savedStats = mastery.recordChalkerShift({
    accuracyPct: accPct,
    avgMs,
    booted: st.booted,
    pintEarned: grade.pintEarned,
    legsMarked: st.legsA + st.legsB,
  });
  let careerMeta = null;
  if (st.careerShiftId && CAREER_CHALKER_SHIFTS[st.careerShiftId]) {
    const spec = CAREER_CHALKER_SHIFTS[st.careerShiftId];
    const starsEarned = st.booted ? 0 : chalkerGradeToStars(grade);
    if (!st.booted && starsEarned >= 1) {
      mastery.awardStars(spec.id, starsEarned);
      mastery.data.xp = (mastery.data.xp || 0) + 55;
      mastery.save();
      updateHudStats();
    }
    const nextStageId = spec.id === 'CHALKER_301' ? 'LEVEL_5' : 'LEVEL_9';
    careerMeta = {
      shiftTitle: spec.short,
      starsEarned,
      unlockedLabel: getStageUnlockReward(spec.id),
      nextActionLabel: spec.id === 'CHALKER_301' ? 'Advance to Level 5 (Below-60 & Miss Rule) →' : 'Step Up to Championship Match Night 501 →',
      onNextAction: () => {
        clearArcadeSubmodes();
        selectStage(nextStageId, true, false);
      },
    };
  }
  if (!st.booted) {
    mastery.data.xp = (mastery.data.xp || 0) + Math.round(25 + (st.legsA + st.legsB) * 15);
    mastery.save();
    audio.playCrowdRoar(1.1);
    if (grade.pintEarned || (careerMeta && careerMeta.starsEarned >= 2)) {
      trev.sayDeck('pint', { speaker: 'trev', mood: 'pint', holdMs: 7500, forceOpen: true, speak: true });
    }
  }
  const snapshot = { ...st };
  openChalkerReportModal({
    matchState: snapshot,
    savedStats,
    careerMeta,
    onRematch: (cfg) => startChalkerMatch(cfg),
    onChangeSetup: (cfg) => openChalkerSetup(cfg),
    onAttackBottleneck: () => startWeakSpotWarmUp({ mode: 'bottleneck', returnStage: state.stage || 'LEVEL_4' }),
    onExit: () => {
      clearArcadeSubmodes();
      selectStage(state.stage || 'LEVEL_3', true, false);
    },
  });
}

function runBigDaveTurn() {
  const m = state.match501;
  const rv = currentRival();
  state.busy = true;
  state.rivalSkipFn = null;
  elRelockPill.classList.remove('visible');
  clearDarts();
  clearGroup(overlayGroup);

  const startScore = m.rivalScore;
  const rivalWasInBefore = m.rivalIsIn !== false;
  const visit = simulateBotMatchVisit(rv, {
    startScore,
    rivalScore: m.playerScore,
    doubleIn: Boolean(m.doubleIn),
    isIn: rivalWasInBefore,
    botFlow: Number.isFinite(m.rivalFlow) ? m.rivalFlow : (rv.flowStart || 30),
    rivalName: 'You',
    priorD1Darts: m.rivalD1Darts || 0,
  });
  m.rivalIsIn = visit.isInAfter !== undefined ? visit.isInAfter : m.rivalIsIn;
  m.rivalFlow = Number.isFinite(visit.botFlowAfter) ? visit.botFlowAfter : (m.rivalFlow || 30);
  m.rivalFlowTier = visit.botFlowTier || 'steady';
  m.rivalFlowLabel = visit.botFlowLabel || 'STEADY';
  renderRivalTagUI();

  const daveScored = visit.visitTotal;
  const daveWon = visit.won;
  const landedCodes = visit.throws.map(t => t.landed.code);
  const missedMatchDart = visit.throws.some(t => t.isMatchDart && !t.isWin);

  const ochePrep = (!state.ghostMode && state.markRival && !daveWon && (!m.doubleIn || m.playerIsIn))
    ? buildOchePrepPrompt(m.playerScore)
    : null;
  const doMarkRival = Boolean(
    !state.ghostMode && state.markRival && !daveWon && !visit.busted &&
    !ochePrep && visit.throws.length === 3 && (!m.doubleIn || rivalWasInBefore) && daveScored > 0
  );

  const finalNote = daveWon
    ? `${rv.name} checked out ${startScore} (${landedCodes.join('+')})!`
    : visit.busted
      ? `${rv.name} BUSTED on ${startScore}!`
      : (m.doubleIn && !m.rivalIsIn)
        ? `${rv.name}: missed Double In (${landedCodes.join('+')}) — still ${startScore}`
        : `${rv.name}: ${landedCodes.join('+')} (${daveScored}) -> ${visit.endScore}${visit.doubledIn ? ' [DBL IN!]' : ''}`;

  // Physically fly your rival's colored darts to their EXACT computeAimDrop() coordinates!
  visit.throws.forEach((t, idx) => {
    const isWireBounce = t.isBust || t.landed.code === 'MISS';
    const isHot = t.zone === 'green' && (t.landed.ring === 'T' || t.landed.ring === 'D' || t.landed.ring === 'BULL');
    throwDartTo(t.x, t.y, {
      kind: t.landed.ring === 'MISS' ? 'S' : t.landed.ring,
      accent: rv.flightHex,
      delay: idx * 0.25,
      wireTink: isWireBounce,
      ringHex: t.isWin ? 0xffe494 : isHot ? 0xf3cc7d : null,
      ringScale: t.isWin ? 4.2 : 2.6,
      onLand: () => {
        if (t.isBust) spawnCallout(`${rv.short} BUST!`, { x: t.x, y: t.y + 0.16, style: 'warn' });
        else if (t.landed.code === 'MISS') spawnCallout('WIRE MISS!', { x: t.x, y: t.y + 0.16, style: 'warn' });
        else if (t.isWin) spawnCallout(`${rv.short} ${t.landed.code}!`, { x: t.x, y: t.y + 0.18, style: 'warn' });
      },
    });
  });

  // MECHANIC #1: "You're on the Slate!" — Hold rival's total & let the player call their 3 darts for Marker Flow!
  if (doMarkRival) {
    m.rivalD1Darts = (m.rivalD1Darts || 0) + visit.d1Darts;
    draw501Slate({
      pendingRight: { scored: '?', rem: '…' },
      footer: `${rv.short} throwing… get ready to chalk!`,
      footer2: "You're on the Slate! (Pause-Button Drill)",
    });
    setFeedback(`${rv.name} throws ${landedCodes.join(' + ')} — step up to the slate and call their total! (Tap board to skip)`, 'cue');
    const enterMarkRival = () => {
      state.advanceTimerId = null;
      state.rivalSkipFn = null;
      const ch = state.challenge;
      if (!ch || ch.kind !== 'match501') return;
      state.busy = false;
      ch.phase = 'mark_rival';
      ch.rivalVisitDarts = landedCodes;
      ch.rivalDartCoords = visit.throws.map(t => ({ code: t.landed.code, x: t.x, y: t.y }));
      ch.rivalExpected = daveScored;
      ch.rivalStartScore = startScore;
      ch.rivalEndScore = visit.endScore;
      ch.rivalNote = finalNote;
      ch.rivalMissedMatchDart = missedMatchDart;
      ch.snappedPair = false;
      ch.usedMethodAssist = false;
      ch.mathRatios = [];
      ch.mathWrongCount = 0;
      ch.mathTimedOut = false;
      ch.chalkSpeedMs = 7500;
      state.hintShown = false;
      state.challengeStartMs = performance.now();
      state.bellChimed = false;
      setMethodBadge("You're on the Slate!", 'fdi-60');
      elPromptSub.textContent = `Level 9 · Mark ${rv.name}'s Visit`;
      elScoreBig.textContent = `${rv.short} ?`;
      elPromptTask.textContent = `${rv.short}: ${landedCodes.join(' + ')} — call the total!`;
      setVisitDartReadout(landedCodes, ch.rivalDartCoords, { labelPrefix: `${rv.short.toUpperCase()}:` });
      showNumpad(true);
      draw501Slate({
        pendingRight: { scored: '?', rem: '…' },
        footer: `${rv.short.toUpperCase()}: ${landedCodes.join(' + ')}`,
        footer2: 'Call fast for ⚡ MARKER FLOW on your throw!',
      });
      setFeedback(`You're on the Slate! Call ${rv.name}'s 3 darts (${landedCodes.join(' + ')}) fast for ⚡ IN FLOW!`, 'cue');
    };
    state.rivalSkipFn = enterMarkRival;
    state.advanceTimerId = setTimeout(enterMarkRival, 960);
    return;
  }

  m.rivalScore = visit.endScore;
  m.rivalD1Darts = (m.rivalD1Darts || 0) + visit.d1Darts;
  m.rivalRows = m.rivalRows || [{ scored: null, rem: 501 }];
  m.rivalRows.push({ scored: visit.busted ? 'BUST' : daveScored, rem: m.rivalScore });
  m.lastDaveNote = finalNote;

  audio.playChalk();
  spawnCallout(
    daveWon ? `${rv.short} CHECKS OUT!` : visit.busted ? `${rv.short} BUSTS!` : daveScored === 180 ? `${rv.short}: 180!!` : daveScored === 26 ? `${rv.short}: 26 BREAKFAST!` : `${rv.short}: ${daveScored}!`,
    { x: 0, y: 0.4, style: daveWon || visit.busted || daveScored === 26 ? 'warn' : daveScored >= 100 ? 'gold' : 'ok', center: daveScored === 180 }
  );
  draw501Slate({
    footer: m.lastDaveNote,
    footer2: daveWon ? `${rv.name} takes the leg!` : (ochePrep ? `Oche Prep: ${ochePrep.score} -> ${ochePrep.openBed} = ?` : `Your throw on ${m.playerScore}!`),
  });
  updateHudStats();

  if (daveWon) {
    audio.playPubGroan();
    state.advanceTimerId = setTimeout(() => { state.advanceTimerId = null; finish501Leg(false); }, 1650);
    return;
  }

  // MECHANIC #2: "Pre-Calc While They Throw!" — Off-the-Oche Setup Flash for finishable 101..170 scores!
  if (ochePrep) {
    setFeedback(`${m.lastDaveNote} — Pre-calc ${ochePrep.score} off the oche! (Tap board to skip)`, 'cue');
    const enterOchePrep = () => {
      state.advanceTimerId = null;
      state.rivalSkipFn = null;
      const ch = state.challenge;
      if (!ch || ch.kind !== 'match501') return;
      state.busy = false;
      ch.phase = 'oche_prep';
      ch.ochePrep = ochePrep;
      ch.hopped = false;
      ch.usedMethodAssist = false;
      ch.mathRatios = [];
      ch.mathWrongCount = 0;
      ch.mathTimedOut = false;
      ch.chalkSpeedMs = 8000;
      state.hintShown = false;
      state.challengeStartMs = performance.now();
      state.bellChimed = false;
      setMethodBadge(`OCHE PREP · ${ochePrep.formulaName}`, 'fdi-70');
      elPromptSub.textContent = `Level 9 · Pre-Calc Off the Oche`;
      elScoreBig.textContent = `${ochePrep.score} -> ${ochePrep.openBed}`;
      elPromptTask.textContent = `You're on ${ochePrep.score}! ${ochePrep.openBed} (${ochePrep.formulaName}) leaves what?`;
      showBoardOverlays({ highlights: [{ code: ochePrep.openBed, color: 0xf3cc7d, opacity: 0.45, pulse: true }] });
      showNumpad(true);
      draw501Slate({
        footer: `OCHE PREP: ${ochePrep.score} - ${ochePrep.openBed} = ?`,
        footer2: `Nail ${ochePrep.formulaName} for ⚡ IN FLOW!`,
      });
      setFeedback(ochePrep.cue, 'cue');
    };
    state.rivalSkipFn = enterOchePrep;
    state.advanceTimerId = setTimeout(enterOchePrep, 1150);
    return;
  }

  m.rivalMissedDoubleLastVisit = Boolean(missedMatchDart && !visit.won);
  if (daveScored === 180) {
    audio.playCrowdRoar(1.1);
    trev.say(`Blimey, ${rv.name} just banged in a 180! Hold your nerve and hit straight back, mate!`, { mood: 'wince', holdMs: 2600, speak: true, clipId: 'rival_180' });
  } else if (daveScored === 26) {
    audio.playPubGroan();
    trev.onBedAndBreakfast26({ isRival: true });
  } else if (m.rivalScore === 170) {
    trev.onBigFish170(`m501_rv:${m.visitNum}:170`);
  } else if (m.rivalScore === 141) {
    trev.onNineDarter141(`m501_rv:${m.visitNum}:141`);
  } else if (m.rivalScore === 111) {
    trev.onNelson111(`m501_rv:${m.visitNum}:111`);
  } else if (visit.busted) {
    audio.playPubGroan();
    trev.sayDeck('rival_bust', { mood: 'cheer', holdMs: 2400, speak: true });
  } else if (missedMatchDart) {
    audio.playPubGroan();
    trev.sayDeck('rival_miss_dbl', { mood: 'toast', holdMs: 2400, speak: true });
  } else if (m.rivalScore <= 50) {
    trev.say(`Heads up, mate — ${rv.name}'s sitting on ${m.rivalScore}! Time to show a bit of bottle.`, { mood: 'wince', holdMs: 2200, speak: true, clipId: 'rival_low' });
  }
  setFeedback(`${m.lastDaveNote} — Back to you on ${m.playerScore}! (Tap board to throw now)`, 'cue');
  const finishRivalWait = () => {
    state.advanceTimerId = null;
    state.rivalSkipFn = null;
    loadChallenge(nextChallengeForStage('LEVEL_9'));
  };
  state.rivalSkipFn = finishRivalWait;
  state.advanceTimerId = setTimeout(finishRivalWait, 1650);
}

function pickPintReportDemoId(score, tag = '') {
  const t = String(tag || '').toUpperCase();
  if (t.includes('BOGEY') || (score >= 159 && score <= 189)) return 'kev_bogey_stat';
  if (t.includes('SPLASH') || (score >= 101 && score <= 129)) return 'kev_tip_board_audit';
  if (t.includes('1-DART') || t.includes('SOD')) return 'kev_tip_sods';
  if (score >= 101 && score <= 170) return 'kev_rule40_43';
  if (score >= 81 && score <= 90) return 'kev_rule_35';
  if (score >= 72 && score <= 79) return 'kev_rule_30';
  if (score >= 61 && score <= 70) return 'kev_rule_25';
  if (score >= 2 && score <= 59) return 'kev_tip_below60';
  return 'kev_rule_25';
}

function finish501Leg(playerWon) {
  const m = state.match501;
  const rv = currentRival();
  if (m.finished) return;
  m.finished = true;
  state.busy = true;
  elRelockPill.classList.remove('visible');
  const avg3 = m.dartsThrown ? ((m.totalScored / m.dartsThrown) * 3).toFixed(1) : '0.0';
  const chalkPct = m.chalkAttempts ? Math.round((m.chalkOk / m.chalkAttempts) * 100) : 100;
  const iqPct = m.auditTotal ? Math.round((m.auditGood / m.auditTotal) * 100) : 100;
  const iqGrade = iqPct >= 90 ? 'S' : iqPct >= 75 ? 'A' : iqPct >= 55 ? 'B' : 'C';
  const dblAtt = m.doubleAttempts || 0;
  const dblHits = m.doubleHits || 0;
  const dblTxt = dblAtt > 0 ? `${dblHits}/${dblAtt} (${Math.round((dblHits / dblAtt) * 100)}%)` : '—';
  const slip = m.worstSlip || null;
  const pintDemoId = slip && slip.demoId && KEV_BOARD_DEMOS[slip.demoId]
    ? slip.demoId
    : pickPintReportDemoId(m.playerScore > 0 ? m.playerScore : 68, '');
  const pintDemoMeta = KEV_BOARD_DEMOS[pintDemoId];
  const altNote = m.lastAltTradeoff || null;
  const pintTakeaway = slip
    ? `Kev's Pint Note (${slip.score}): ${slip.msg}`
    : altNote
      ? `Kev's Pint Note (${altNote.score} alt): ${altNote.kevLine}`
      : (m.auditTotal > 0 ? "Kev's Pint Note: Spotless board management all leg!" : "Kev's Pint Note: Clean scoring — keep drilling 25/30/35 FDIs!");
  const chWin = state.challenge;
  const keepAltHandover = !!(playerWon && chWin && chWin.altTradeoff && trev.isAltHandoverActive());

  // Best-of-3 Pub Night series handling
  if (state.matchFormat === 'bo3') {
    if (playerWon) m.legsYou = (m.legsYou || 0) + 1;
    else m.legsRival = (m.legsRival || 0) + 1;
    const matchOver = m.legsYou >= 2 || m.legsRival >= 2;
    if (!matchOver) {
      if (playerWon) {
        if ((state.matchGame || '501') === '501') mastery.record501Win(m.dartsThrown);
        audio.playCrowdRoar(1.15);
        triggerHaptic([20, 40, 35]);
        spawnBurst(0, 0.2, 'gold');
        spawnCallout(`LEG ${m.legNum} TO YOU! (${m.legsYou}-${m.legsRival})`, { center: true, style: 'big' });
        if (!keepAltHandover) {
          trev.say(`Lovely jubbly! That's Leg ${m.legNum} in the bag — ${m.legsYou} to ${m.legsRival} up in this Best-of-3! One more leg for the Pub Night Cup!`, {
            mood: 'toast', holdMs: 3600, forceOpen: true, speak: true, clipId: 'trev_match_leg_win',
          });
        }
      } else {
        audio.playPubGroan();
        spawnCallout(`${rv.short} TAKES LEG ${m.legNum} (${m.legsYou}-${m.legsRival})`, { center: true, style: 'warn' });
        trev.say(`${rv.name} nicked Leg ${m.legNum} — ${m.legsYou} to ${m.legsRival}! Dust yerself off an' grab the next leg, sunshine!`, {
          mood: 'wince', holdMs: 3200, forceOpen: true, speak: true, clipId: 'trev_match_leg_loss',
        });
      }
      const nextLegNum = (m.legNum || 1) + 1;
      const bo3Acts = [
        { label: `Start Leg ${nextLegNum} →`, onClick: () => {
          resetMatch501(true);
          loadChallenge(nextChallengeForStage('LEVEL_9'));
          if (nextLegNum === 2) runBigDaveTurn(); // alternate throw-first in Leg 2!
        } },
      ];
      if (pintDemoMeta) {
        bo3Acts.push({ label: `🎬 Watch Kev: ${pintDemoMeta.shortLabel || 'Route'}`, ghost: true, onClick: () => {
          elLevelUp.classList.remove('show');
          startKevBoardDemo(pintDemoId);
        } });
      }
      bo3Acts.push({ label: 'Pub Ladder', ghost: true, onClick: () => openDrawer('stages') });
      showLevelUpBanner(
        playerWon ? `Leg ${m.legNum} Won! (Best of 3: ${m.legsYou}–${m.legsRival})` : `${rv.name} Wins Leg ${m.legNum} (Best of 3: ${m.legsYou}–${m.legsRival})`,
        `Pint Report · Avg ${avg3} · Doubles ${dblTxt} · Board IQ ${iqGrade} (${iqPct}%) · Chalk ${chalkPct}%. ${pintTakeaway}`,
        bo3Acts,
        { rival: rv, won: playerWon }
      );
      updateHudStats();
      return;
    }
  }

  if (playerWon) {
    const prevStars = mastery.totalStars();
    const wasBeaten = mastery.hasBeatenRival(rv.id);
    const stars = starsForDifficulty();
    mastery.awardStars('LEVEL_9', stars);
    const unlockedBevDarts = prevStars < 18 && mastery.totalStars() >= 18;
    mastery.recordMatchResult(rv.id, true, m.dartsThrown, state.matchGame || '501');
    const newlyUnlockedRivalSet = (!wasBeaten && rv.unlockDartId) ? getDartSetSpec(rv.unlockDartId) : null;
    const bo3Bonus = state.matchFormat === 'bo3' ? 60 : 0;
    mastery.data.xp = (mastery.data.xp || 0) + 100 + bo3Bonus;
    mastery.save();
    audio.playCrowdRoar(1.35);
    triggerHaptic([25, 35, 25, 35, 50]);
    spawnBurst(0, 0.2, 'gold');
    const gm = matchGameMeta();
    const cupTxt = state.matchFormat === 'bo3' ? `${gm.label} PUB NIGHT CUP (${m.legsYou}-${m.legsRival})!!` : `${gm.label} GAME SHOT & THE LEG!!`;
    spawnCallout(cupTxt, { center: true, style: 'big' });
    const winDarts = (chWin && Array.isArray(chWin.darts)) ? chWin.darts : [];
    const lastWinBed = winDarts.length ? winDarts[winDarts.length - 1] : '';
    const winStartScore = chWin ? (chWin.startScore || 0) : 0;
    const isShanghaiWin = winStartScore === 120 && isShanghaiVisit(winDarts);
    if (unlockedBevDarts) {
      trev.triggerBevCardiganUnlock();
    } else if (!keepAltHandover) {
      if (lastWinBed === 'D1') {
        trev.onMadhouseEscape();
      } else if (winStartScore === 170 || m.rivalMissedDoubleLastVisit) {
        trev.onCantSpake();
      } else if (isShanghaiWin) {
        trev.onShanghai();
      } else if (winStartScore >= 101) {
        trev.onKebabFinish();
      } else if (lastWinBed === 'D20' && Math.random() < 0.55) {
        trev.onTopsDebate();
      } else if (dblAtt >= 2) {
        trev.onDoublesForDough();
      } else {
        trev.sayDeck('pint', { mood: 'pint', holdMs: 9500, forceOpen: true, speak: true });
      }
    }
    draw501Slate({
      footer: `GAME SHOT! ${m.dartsThrown}d · Avg ${avg3} · Dbl ${dblTxt}`,
      footer2: `Board IQ ${iqGrade} (${iqPct}%) · Chalk ${chalkPct}%`,
    });
    const rIdx = RIVAL_LADDER.indexOf(rv.id);
    const nextRivalId = rIdx >= 0 && rIdx < RIVAL_LADDER.length - 1 ? RIVAL_LADDER[rIdx + 1] : null;
    const acts = [{ label: `Play ${rv.name} Again`, onClick: () => selectStage('LEVEL_9', true, false) }];
    if (nextRivalId) {
      acts.push({ label: `Challenge ${BOT_PROFILES[nextRivalId].name} →`, onClick: () => { state.rivalId = nextRivalId; selectStage('LEVEL_9', true, false); } });
    }
    if (pintDemoMeta) {
      acts.push({ label: `🎬 Watch Kev: ${pintDemoMeta.shortLabel || 'Route'}`, ghost: true, onClick: () => {
        elLevelUp.classList.remove('show');
        startKevBoardDemo(pintDemoId);
      } });
    }
    const winBottlenecks = mastery.getDueReviewItems().slice(0, 5).map(d => d.id);
    acts.push({
      label: '🎯 Attack Your Bottleneck (5 Arrows · 60s)',
      ghost: true,
      onClick: () => startWeakSpotWarmUp({ mode: 'bottleneck', focusIds: winBottlenecks, returnStage: 'LEVEL_9' }),
    });
    acts.push({ label: 'Match Night Ladder', ghost: true, onClick: () => { state.drawerSubTab = 'match'; openDrawer('stages'); } });
    const rivalRewardNote = newlyUnlockedRivalSet ? ` · 🎯 UNLOCKED: ${newlyUnlockedRivalSet.name} (Armory)!` : '';
    showLevelUpBanner(
      `${state.matchFormat === 'bo3' ? `${gm.label} MATCH WON ${m.legsYou}–${m.legsRival}!` : `${gm.label} GAME SHOT!`} (Board IQ: ${iqGrade}) ${formatStars(stars)}`,
      `Pint Report: ${m.dartsThrown}d (${avg3} avg) · Doubles ${dblTxt} · Chalk ${chalkPct}% · Board IQ ${iqPct}% (+${100 + bo3Bonus} XP)${rivalRewardNote}. ${pintTakeaway}`,
      acts,
      { rival: rv, won: true }
    );
  } else {
    mastery.recordMatchResult(rv.id, false, m.dartsThrown, state.matchGame || '501');
    draw501Slate({
      footer: `${rv.short} WINS · Avg ${avg3} · Dbl ${dblTxt}`,
      footer2: `Board IQ ${iqGrade} (${iqPct}%) · Chalk ${chalkPct}%`,
    });
    trev.say(`Unlucky, sunshine — ${rv.name} nicked that ${state.matchFormat === 'bo3' ? 'match' : 'leg'}! Your Board IQ was Grade ${iqGrade} (${iqPct}%) — av' a rematch an' send 'em back to the bar!`, {
      mood: 'wince', holdMs: 3600, forceOpen: true, speak: true, clipId: 'trev_match_loss',
    });
    const lossActs = [
      { label: `Rematch ${rv.name}!`, onClick: () => selectStage('LEVEL_9', true, false) },
    ];
    if (pintDemoMeta) {
      lossActs.push({ label: `🎬 Watch Kev: ${pintDemoMeta.shortLabel || 'Route'}`, ghost: true, onClick: () => {
        elLevelUp.classList.remove('show');
        startKevBoardDemo(pintDemoId);
      } });
    }
    const lossBottlenecks = mastery.getDueReviewItems().slice(0, 5).map(d => d.id);
    lossActs.push({
      label: '🎯 Attack Your Bottleneck (5 Arrows · 60s)',
      onClick: () => startWeakSpotWarmUp({ mode: 'bottleneck', focusIds: lossBottlenecks, returnStage: 'LEVEL_9' }),
    });
    lossActs.push({ label: 'Practice Checkouts (Level 7)', ghost: true, onClick: () => selectStage('LEVEL_7', true) });
    showLevelUpBanner(
      `${rv.name} Takes the ${state.matchFormat === 'bo3' ? `Match (${m.legsRival}–${m.legsYou})` : 'Leg'} (Board IQ: ${iqGrade})`,
      `Pint Report: Left ${m.playerScore} (${avg3} avg) · Doubles ${dblTxt} · Chalk ${chalkPct}% · Board IQ ${iqPct}%. ${pintTakeaway}`,
      lossActs,
      { rival: rv, won: false }
    );
  }
  updateHudStats();
}

function formatShotLogEntry(ch) {
  if (!ch) return 'Shot';
  if (ch.kind === 'board_basics' && ch.item) return `Board: ${ch.item.target}`;
  if (ch.kind === 'countdown301' && Number.isFinite(ch.startScore)) return `${ch.startScore}−${ch.visitTotal} = ${ch.expectedRem}`;
  if (ch.kind === 'miss_rule' && ch.item) return `${ch.item.score}−${ch.item.landed} = ${ch.item.answer}`;
  if (ch.kind === 'double_find' || ch.kind === 'double_val' || ch.kind === 'treble_find' || ch.kind === 'treble_val') return `${ch.target} = ${ch.val}`;
  if (ch.kind === 'halving') return `${ch.start} -> ${ch.target}`;
  if (ch.kind === 'marking' && ch.item) return `${ch.item.darts.join('+')} = ${ch.item.total}`;
  if (ch.kind === 'sector_combo') return `${ch.isSwitch ? ch.routeLabel : 'T' + ch.targetSector}: ${(ch.darts || []).join('+')} = ${ch.total}`;
  if (ch.kind === 'fdi_pair' && ch.fdi) return `${ch.score}: T${ch.fdi.tNum} D${ch.fdi.dNum}`;
  if (ch.kind === 'below60' && ch.item) return `${ch.item.score}: ${ch.item.setup[0]} -> ${ch.item.targetD}`;
  if (ch.kind === 'g44' && ch.item) return `${ch.item.score}: ${ch.item.route.join(' ')}`;
  if (ch.kind === 'sods' && ch.item) return `${ch.item.score}: ${ch.item.valid[0]}`;
  if (ch.kind === 'tonplus' && ch.item) return `${ch.item.score} OUT`;
  if (ch.kind === 'board_audit' && ch.item) return `Audit ${ch.item.score}: ${ch.item.best}`;
  if (ch.kind === 'gauntlet170') return `170 Down: ${ch.score}`;
  if (ch.kind === 'bogey' && ch.item) return `${ch.item.rem} -> ${ch.item.cover}`;
  return ch.id || 'Shot';
}

function completeChallenge(correct, customMsg = null, customCueLines = null) {
  const ch = state.challenge;
  if (!ch) return;
  const id = challengeItemId(ch);
  const ms = performance.now() - state.challengeStartMs;
  const wasVisuallyAssisted = Boolean(
    correct && (state.usedHint || ch.visualHintShown) && state.hintMode !== 'always'
    && state.stage !== 'LEVEL_0' && !ch.isIntroDemo && !state.inTrial && !state.ghostMode
  );
  const effectiveUsedHint = Boolean(state.usedHint || wasVisuallyAssisted);
  let rec = { xpGain: 0, flowMult: 1, lightning: false, rankedUp: null };
  if (!state.ghostMode) {
    rec = mastery.record(id, correct, ms, effectiveUsedHint, ch.speedMs || 3000);
    const isMathPhase = ch.missPrompt || ch.kind === 'miss_rule' || (ch.kind === 'sector_combo' && ch.phase === 'call') || ((ch.kind === 'countdown301' || ch.kind === 'match501') && ch.phase !== 'throw');
    const parMs = computeComplexityParMs(ch, isMathPhase) * effectiveTimerMult(state.stage);
    const flowRatio = parMs > 0 ? (ms / parMs) : 0.6;
    if (!ch.isIntroDemo && !isLearningRep(ch)) {
      mastery.updateAdaptive(state.stage, {
        correct, ratio: flowRatio, ms, usedHint: effectiveUsedHint, timedOut: state.bellChimed,
      });
    }
    if (!ch.isIntroDemo) {
      if (correct) {
        applyFlowEvent({
          type: 'answer_ok',
          ratio: flowRatio,
          streak: mastery.data.streak || 1,
          usedHint: effectiveUsedHint,
          usedAssist: !!ch.usedMethodAssist,
          wrongCount: ch.mathWrongCount || 0,
        });
      } else {
        applyFlowEvent({ type: 'answer_miss', timedOut: state.bellChimed });
      }
    }
    state.sessionTotal = (state.sessionTotal || 0) + 1;
    if (correct) state.sessionOk = (state.sessionOk || 0) + 1;
    state.sessionLog.push({ ok: !!correct, label: formatShotLogEntry(ch) });
    if (state.sessionLog.length > 12) state.sessionLog.shift();
    if (state.stage === 'CALIBRATION' && !ch._placementScored) {
      ch._placementScored = true;
      state.calibStats.total++;
      const gate = (ch.speedMs || 3600) * currentProfile().masteryMult;
      if (correct && ms <= gate * 1.75) state.calibStats.ok++;
      else if (ch.stageTag) state.calibStats.weakStages.add(ch.stageTag);
      if (!state.placement) state.placement = createAdaptivePlacementState();
      stepAdaptivePlacement(state.placement, { correct, ms, gateMs: gate });
    }
  }

  if (correct) {
    if (ch.stageSubStage === '3_3_throw') state.l3ThrowDone = true;
    if (rec.conqueredStumper && !state.ghostMode) {
      audio.playStumperConquered();
      state.zoneFlash = Math.max(state.zoneFlash || 0, 0.78);
      spawnBurst(0, 0.28, 'gold');
      spawnCallout('🏆 STUMPER CONQUERED! +25 XP', { x: 0, y: 0.48, style: 'gold' });
    } else if (rec.lightning && !state.ghostMode) {
      audio.playSweetSpot();
      audio.playStreakChime(mastery.data.streak || 1);
      spawnCallout(`⚡ ${(ms / 1000).toFixed(1)}s INSTANT!`, { x: 0, y: 0.42, style: 'gold' });
    } else {
      if (!state.ghostMode && (mastery.data.streak || 0) >= 2) audio.playStreakChime(mastery.data.streak);
      else audio.playBell('ok');
      if (!state.ghostMode) {
        const isSharpCall = !state.usedHint && ms > 200 && ms <= 2500;
        const popTxt = rec.flowMult >= 3
          ? `🔥 ×${rec.flowMult} FLOW! ${(ms / 1000).toFixed(1)}s`
          : isSharpCall
            ? `✦ ${(ms / 1000).toFixed(1)}s SHARP! +${rec.xpGain}`
            : rec.flowMult === 2
              ? `×2 FLOW! +${rec.xpGain}`
              : `CLEAN! +${rec.xpGain} XP`;
        spawnCallout(popTxt, { x: 0, y: 0.35, style: (rec.flowMult >= 2 || isSharpCall) ? 'gold' : 'ok' });
      }
    }
    if (mastery.data.streak > 0 && mastery.data.streak % 5 === 0 && !state.ghostMode) {
      audio.playCrowdRoar(1.0);
      state.zoneFlash = Math.max(state.zoneFlash || 0, 0.85);
      spawnBurst(0, 0.25, 'gold');
    }
    const multTxt = !state.ghostMode && rec.flowMult > 1 ? ` ×${rec.flowMult}` : '';
    const xpTxt = !state.ghostMode && rec.xpGain ? ` (+${rec.xpGain} XP${multTxt})` : '';
    setFeedback((customMsg || `Clean! (${(ms / 1000).toFixed(2)}s)`) + xpTxt, 'ok');
    if (customCueLines) {
      renderChalkboard({ header: 'CHECKED OUT', big: '✓', sub: `${(ms / 1000).toFixed(2)}s`, lines: customCueLines });
    }

    if (!state.ghostMode && ch.isG44Exam && state.g44Exam && state.g44Exam.active) {
      const ex = state.g44Exam;
      const sc = ch.item.score;
      ex.results.push({
        score: sc,
        familyId: getGolden44FamilyId(sc),
        ok: true,
        alt: Boolean(ch.altTradeoff),
        ms,
        chosenFirst: ch.chosenFirst || '',
      });
      ex.index += 1;
      updateHudStats();
      setFeedback(`Golden 44 Exam · ${ex.index}/${ex.total} ✓ (${sc}: ${ch.chosenFirst || ch.item.route[0]}${ch.altTradeoff ? ' alt' : ''})`, 'ok');
      if (ch.altTradeoff) trev.onAltRouteHandover(ch.altTradeoff);
      else trev.onCorrect(ms, ch, { rankedUp: rec.rankedUp, stageCleared: false });
      if (ex.index >= ex.total) {
        state.busy = true;
        state.advanceTimerId = setTimeout(() => { state.advanceTimerId = null; finishGolden44Exam(); }, ch.altTradeoff ? 1600 : 780);
      } else {
        advanceAfter(ch.altTradeoff ? 1450 : 760);
      }
      return;
    }

    if (!state.ghostMode && state.dailyRun) {
      const dr = state.dailyRun;
      const sharpGate = (ch.speedMs || 4500) * 1.45;
      const tile = (!state.usedHint && ms <= sharpGate) ? 'green' : 'amber';
      dr.score += 1;
      dr.tiles.push(tile);
      dr.timesMs.push(ms);
      dr.shotLogs.push({ tag: ch.dailyTag || 'Shot', label: ch.dailyLabel || formatShotLogEntry(ch), ms, correct: true });
      dr.index += 1;
      updateHudStats();
      setFeedback(`Daily #${dr.dayNumber} · Shot ${dr.index}/${dr.total} ${tile === 'green' ? '🟩 SHARP!' : '🟨 CLEAN!'} ${customMsg || ''}`, 'ok');
      if (ch.altTradeoff) trev.onAltRouteHandover(ch.altTradeoff);
      else trev.onCorrect(ms, ch, { rankedUp: rec.rankedUp, stageCleared: false });
      advanceAfter(dr.index >= dr.total ? 760 : (ch.altTradeoff ? 1350 : 880));
      return;
    }

    if (!state.ghostMode && state.inTrial) {
      state.trialStep++;
      updateHudStats();
      if (state.trialStep >= state.trialTotal) {
        state.busy = true;
        finishLevelTrial(true);
        return;
      }
      setFeedback(`Pub Trial ${state.trialStep}/${state.trialTotal} CLEAN! ${(customMsg || '')}`, 'ok');
      trev.onCorrect(ms, ch, { rankedUp: rec.rankedUp, stageCleared: false });
      advanceAfter(840);
      return;
    }

    if (!state.ghostMode && state.warmUpRun) {
      const wr = state.warmUpRun;
      wr.done += 1;
      wr.ok += 1;
      if (wr.mode === 'first_pint' && rec.xpGain > 0) {
        mastery.data.xp = (mastery.data.xp || 0) + rec.xpGain; // 2× XP First Pint boost!
        mastery.save();
      }
      updateHudStats();
      renderProgressSlate();
      if (wr.done >= wr.total) {
        state.busy = true;
        state.advanceTimerId = setTimeout(() => { state.advanceTimerId = null; finishWarmUpRun(); }, 760);
        return;
      }
      setFeedback(`${wr.mode === 'first_pint' ? '🍺 First Pint' : '🎯 Bottleneck'} ${wr.done}/${wr.total} ✓${wr.mode === 'first_pint' ? ' (2× XP!)' : ''}`, 'ok');
      trev.onCorrect(ms, ch, { rankedUp: rec.rankedUp, stageCleared: false });
      advanceAfter(780);
      return;
    }

    if (!state.ghostMode && ch.isIntroDemo) {
      const stageId = state.stage;
      state.inIntroDemo = false;
      state.introDemo = null;
      mastery.data.seenIntros = mastery.data.seenIntros || {};
      mastery.data.seenIntros[stageId] = true;
      mastery.data.xp = (mastery.data.xp || 0) + 15;
      mastery.save();
      if (elIntroSkipBtn) elIntroSkipBtn.classList.remove('visible');
      spawnCallout('CHALK-TALK ✓ · PIP 1!', { center: true, style: 'gold' });
      setFeedback('Chalk-Talk nailed (+15 XP)! Now let\'s light your 8 Brass Pips!', 'ok');
      trev.sayDeck('praise', { mood: 'cheer', holdMs: 2200, speak: true });
      updateHudStats();
      if (ch.kind !== 'countdown301' && ch.kind !== 'match501') renderProgressSlate();
      advanceAfter(950);
      return;
    }

    let justUnlockedTrial = false;
    let justEarnedFirstPip = false;
    let justStampedStage = null;
    let periodicTrialNudge = null;
    const isStampEligible = Boolean(
      STAGE_STAMPS[state.stage]
      && !(state.stage === 'LEVEL_6' && (state.fdiPairsOnly || (state.g44Exam && state.g44Exam.active)))
      && !(state.stage === 'LEVEL_7' && state.gauntlet170Mode)
      && !(state.stage === 'LEVEL_8' && state.auditOnly)
    );
    if (!state.ghostMode && !state.weakSpotMode && state.stage !== 'CALIBRATION' && state.stage !== 'LEVEL_9') {
      if (wasVisuallyAssisted) {
        // Retrieval-First Integrity: visually glowing hints teach & mark "Seen" (+XP, resurfaces cold in 2 turns!),
        // but NEVER award a free Brass Pip or Pub Stamp!
        spawnCallout('👁️ SEEN · COLD RECALL NEXT', { x: 0, y: 0.36, style: 'cue' });
        setFeedback(`${customMsg || 'Locked in visually!'} (Hint shown — nail it cold in 2 shots for your Brass Pip!)`, 'cue');
      } else if (isStampEligible) {
        const curSp = getCurrentStageStamp(state.stage);
        const activeSid = ch.stampId || (curSp ? curSp.id : null);
        const hitScore = ch.kind === 'g44' && ch.item ? ch.item.score
          : ch.kind === 'fdi_pair' ? ch.score
          : (ch.item && Number.isFinite(ch.item.score) ? ch.item.score : null);
        const stRes = mastery.recordStageStampRep(state.stage, activeSid, hitScore);
        if (stRes.justStamped) {
          justStampedStage = {
            stageId: state.stage,
            stamp: stRes.progress.stamps.find(s => s.id === activeSid) || curSp,
            totalStamps: stRes.progress.totalStamps,
          };
          if (state.stage === 'LEVEL_6') state.l6ActiveStampId = stRes.progress.nextStampId;
          else state.activeStampByStage[state.stage] = stRes.progress.nextStampId;
        }
        if (stRes.justUnlockedTrial && !state.trialReadyNotified[state.stage]) {
          state.trialReadyNotified[state.stage] = true;
          justUnlockedTrial = true;
        }
      } else {
        const prevPips = mastery.getPips(state.stage);
        const nextPips = mastery.addPip(state.stage);
        const curStars = mastery.getStars(state.stage);
        if (prevPips === 0 && nextPips === 1 && !mastery.data.pipsExplained) {
          mastery.data.pipsExplained = true;
          mastery.save();
          justEarnedFirstPip = true;
        }
        if (prevPips < PRACTICE_PIPS_NEEDED && nextPips >= PRACTICE_PIPS_NEEDED && !state.trialReadyNotified[state.stage]) {
          state.trialReadyNotified[state.stage] = true;
          justUnlockedTrial = true;
        } else if (nextPips >= PRACTICE_PIPS_NEEDED && curStars === 0) {
          // Track extra warm-up reps at 8/8 (0★) for gentle periodic & post-slip comeback nudges!
          if (typeof state.postTrialSlipReps[state.stage] === 'number' && state.postTrialSlipReps[state.stage] >= 0) {
            state.postTrialSlipReps[state.stage] += 1;
            if (state.postTrialSlipReps[state.stage] === 2) {
              state.postTrialSlipReps[state.stage] = -1;
              periodicTrialNudge = 'comeback';
            }
          } else {
            state.postReadyReps[state.stage] = (state.postReadyReps[state.stage] || 0) + 1;
            if (state.postReadyReps[state.stage] % 4 === 0) {
              periodicTrialNudge = 'cruising';
            }
          }
        }
      }
    }

    updateHudStats();
    if (ch.kind !== 'countdown301' && ch.kind !== 'match501') renderProgressSlate();
    const stageCleared = checkStagePromotion(rec.rankedUp);
    if (justUnlockedTrial) {
      const stProgDone = STAGE_STAMPS[state.stage] ? mastery.getStageStampProgress(state.stage) : null;
      const trialShotN = LEVEL_TRIAL_TARGETS[state.stage] || 5;
      spawnCallout(stProgDone ? `🏆 ALL ${stProgDone.totalStamps} STAMPS · ${trialShotN}-SHOT TRIAL!` : '🏆 PUB TRIAL UNLOCKED!', { center: true, style: 'big' });
      trev.say(
        stProgDone
          ? `All ${stProgDone.totalStamps} Pub Stamps in the bag, mate! Step up to the ${trialShotN}-shot Cold Trial right now to grab your Brass Stars and unlock the next level!`
          : "Eight out of eight pips in the bag, mate! Step up to the Pub Trial right now to grab your Brass Stars and unlock the next level!",
        { mood: 'toast', holdMs: 4200, forceOpen: true, speak: true, clipId: 'eight_pips' }
      );
      if (!state.ghostMode && mastery.getStars(state.stage) === 0) {
        // Pause auto-advance and present the celebratory Trial Call-Up card!
        state.busy = true;
        state.advanceTimerId = setTimeout(() => {
          state.advanceTimerId = null;
          promptTrialCallUp(state.stage);
        }, 720);
        return;
      }
    } else if (justStampedStage && !state.ghostMode) {
      audio.playFlowTierUp('in_flow');
      spawnBurst(0, 0.25, 'gold');
      const doneStage = justStampedStage.stageId;
      const doneSp = justStampedStage.stamp;
      const nextSp = getCurrentStageStamp(doneStage);
      const xpStamp = doneStage === 'LEVEL_6' ? 40 : 35;
      spawnCallout(`🍺 STAMP ${doneSp.index + 1}/${justStampedStage.totalStamps} EARNED!`, { center: true, style: 'big' });
      trev.say(
        `Top drawer! ${doneSp.short} stamped cold (+${xpStamp} XP)! Ready for ${nextSp ? nextSp.title : 'the Pub Trial'}?`,
        { speaker: 'kev', mood: 'proud', holdMs: 3600, forceOpen: true, speak: false }
      );
      state.busy = true;
      state.advanceTimerId = setTimeout(() => {
        state.advanceTimerId = null;
        if (state.stage === doneStage && nextSp && !nextSp.stamped) {
          launchStageStampDiscovery(doneStage, nextSp.id);
        } else {
          loadChallenge(nextChallengeForStage(doneStage));
        }
      }, 980);
      return;
    } else if (periodicTrialNudge && !state.ghostMode && !ch.altTradeoff) {
      const rewardTxt = getStageUnlockReward(state.stage);
      const lvlCopy = state.stage;
      const isComeback = periodicTrialNudge === 'comeback';
      const nudgePool = [
        { speaker: 'trev', mood: 'toast', text: `You're walking this on 8/8, mate! Stop bullying the practice board — take the Pub Trial and unlock ${rewardTxt}!` },
      ];
      if (trev.canUseBev()) nudgePool.push({ speaker: 'bev', mood: 'cheer', text: `Look at you cruising on 8/8, love! Step up to the Pub Trial and claim your Brass Stars — I'll pour a celebratory one when you pass!` });
      if (trev.canUseKev()) nudgePool.push({ speaker: 'kev', mood: 'proud', text: `You've got this level completely wired — 8/8 Pips done! Smash the Pub Trial right now to unlock ${rewardTxt}!` });
      const nudgeLines = isComeback
        ? [{ speaker: 'trev', mood: 'cheer', text: `Back on the wire, sunshine! Two crisp warm-ups in a row — fancy another crack at that Pub Trial to unlock ${rewardTxt}?` }]
        : nudgePool;
      const pickNudge = nudgeLines[Math.floor((state.postReadyReps[lvlCopy] || 0) / 4) % nudgeLines.length];
      trev.say(pickNudge.text, { speaker: pickNudge.speaker, mood: pickNudge.mood, holdMs: 4400, forceOpen: true, speak: false });
      setFeedback(
        isComeback ? `Back in rhythm! Ready to retry the Pub Trial and unlock ${rewardTxt}?` : `Cruising at 8/8! Pass the Pub Trial to unlock ${rewardTxt}`,
        'ok',
        { actionLabel: isComeback ? '🏆 Retry Trial →' : '🏆 Take Trial →', onAction: () => startLevelTrial(lvlCopy) }
      );
    } else if (ch.altTradeoff && !state.ghostMode) {
      trev.onAltRouteHandover(ch.altTradeoff);
    } else if (justEarnedFirstPip) {
      const pipLoc = window.innerWidth > 900 ? 'on the right chalkboard' : 'up top';
      trev.say(`Nice one! That's your first brass pip lit ${pipLoc} (1/8). Seven more clean shots unlocks the Pub Trial — keep those arrows flying!`, {
        mood: 'cheer', holdMs: 3600, forceOpen: true, speak: true, clipId: 'first_pip',
      });
    } else {
      trev.onCorrect(ms, ch, { rankedUp: rec.rankedUp, stageCleared });
    }
    advanceAfter(state.ghostMode ? 1200 : (ch.altTradeoff ? 1450 : 840));
  } else {
    updateHudStats();
    const isNumeric = ch.kind === 'double_val' || ch.kind === 'treble_val' || ch.kind === 'marking' || ch.kind === 'miss_rule'
      || (ch.kind === 'sector_combo' && ch.phase === 'call')
      || ch.missPrompt || (ch.kind === 'countdown301' && ch.phase !== 'throw')
      || (ch.kind === 'match501' && ch.phase !== 'throw');
    if (isNumeric) audio.playWireTink(false);
    if (!state.ghostMode) spawnCallout(isNumeric ? 'CHECK CHALK!' : 'CLINK! WIRE!', { x: 0, y: 0.25, style: 'warn' });

    if (!state.ghostMode && ch.isG44Exam && state.g44Exam && state.g44Exam.active) {
      const ex = state.g44Exam;
      const sc = ch.item.score;
      ex.results.push({
        score: sc,
        familyId: getGolden44FamilyId(sc),
        ok: false,
        alt: false,
        ms,
        chosenFirst: ch.chosenFirst || '',
      });
      ex.index += 1;
      updateHudStats();
      setFeedback(`Golden 44 Exam · ${ex.index}/${ex.total} ✗ — ${customMsg || `Route: ${ch.item.route.join(' → ')}`}`, 'warn');
      trev.onMistake(customMsg, ch);
      if (ex.index >= ex.total) {
        state.busy = true;
        state.advanceTimerId = setTimeout(() => { state.advanceTimerId = null; finishGolden44Exam(); }, 1250);
      } else {
        advanceAfter(1200);
      }
      return;
    }

    if (!state.ghostMode && state.dailyRun) {
      const dr = state.dailyRun;
      dr.tiles.push('red');
      dr.timesMs.push(ms);
      dr.shotLogs.push({ tag: ch.dailyTag || 'Shot', label: ch.dailyLabel || formatShotLogEntry(ch), ms, correct: false });
      dr.index += 1;
      updateHudStats();
      setFeedback(`Daily #${dr.dayNumber} · Shot ${dr.index}/${dr.total} 🟥 — ${customMsg || 'Next shot up!'}`, 'warn');
      trev.onMistake(customMsg, ch);
      advanceAfter(dr.index >= dr.total ? 980 : 1250);
      return;
    }

    if (!state.ghostMode && state.warmUpRun) {
      const wr = state.warmUpRun;
      wr.done += 1;
      showNumpad(false);
      updateHudStats();
      renderProgressSlate();
      trev.onMistake(customMsg, ch);
      if (wr.done >= wr.total) {
        state.busy = true;
        state.advanceTimerId = setTimeout(() => { state.advanceTimerId = null; finishWarmUpRun(); }, 1100);
        return;
      }
      setFeedback(`${wr.mode === 'first_pint' ? '🍺 First Pint' : '🎯 Bottleneck'} ${wr.done}/${wr.total} — locked back into review queue!`, 'warn');
      advanceAfter(1150);
      return;
    }

    if (!state.ghostMode && state.stage === 'CALIBRATION') {
      // Adaptive Placement Check advances cleanly on misses (step down / confirm ceiling — never trap a beginner!)
      showNumpad(false);
      updateHudStats();
      renderProgressSlate();
      setFeedback(`Skill Check noted — ${customMsg || 'adjusting level to match your edge!'}`, 'warn');
      trev.onMistake(customMsg, ch);
      advanceAfter(1150);
      return;
    }

    if (!state.ghostMode && state.inTrial) {
      state.trialFails++;
      if (state.trialFails >= 2) {
        // Bev in the Bank Trial Shield: spend 1 banked 🍸 Bev automatically to save a fatal 2nd Trial slip!
        const bankedBevs = (state.flowBank && state.flowBank.bevTokens) || 0;
        if (!state.trialBevUsed && bankedBevs > 0) {
          state.flowBank.bevTokens = Math.max(0, bankedBevs - 1);
          mastery.data.flowBank = { ...state.flowBank };
          mastery.save();
          state.trialBevUsed = true;
          state.trialFails = 1;
          audio.playSweetSpot();
          spawnBurst(0, 0.25, 'gold');
          spawnCallout('🍸 BEV SAVED THE TRIAL!', { center: true, style: 'gold' });
          renderFlowBarUI();
          updateHudStats();
          renderProgressSlate();
          setFeedback(`🍸 Auntie Bev stepped in & absorbed that slip! (1 slip left — bring those Brass Stars home!)`, 'ok');
          trev.unlockCast('bev');
          trev.say("Hold on love, Bev's got your back! That slip's on the house — steady your hand and grab those Brass Stars!", {
            speaker: 'bev', mood: 'cheer', holdMs: 3600, forceOpen: true, speak: true, clipId: 'bev_voice_trial_shield',
          });
          return;
        }
        finishLevelTrial(false);
        advanceAfter(1700);
        return;
      }
      setFeedback(`Trial Warning (1 slip left!) — ${customMsg || 'Steady yer hand!'}`, 'warn');
      trev.say("Clipped the wire — one slip left in this Trial, mate! Steady up, you've got this.", { mood: 'wince', holdMs: 1800, speak: true, clipId: 'trial_slip1' });
      return;
    }
    setFeedback(customMsg || 'Try again — check the chalk cue!', 'warn');
    trev.onMistake(customMsg, ch);
  }
}

// Honest Missed-Double / Bust Resolution for Match-Finish Throw (Levels 5–7):
// Keeps the Maths Ledger accurate (Route ✓) while NEVER faking "GAME SHOT!" or gifting a Brass Pip on a miss!
function completeMissedFinish(ch, res, routeLabel = 'Route') {
  const id = challengeItemId(ch);
  const ms = performance.now() - state.challengeStartMs;
  if (!state.ghostMode) {
    // Credit route knowledge in spaced-repetition ledger without falsely marking maths as forgotten
    const st = mastery.get(id);
    st.ok++;
    if (!state.usedHint && ms < st.bestMs) st.bestMs = ms;
    st.lastMs = ms;
    mastery.data.xp = (mastery.data.xp || 0) + 5; // +5 XP Route Credit
    mastery.data.streak = 0; // Flow cools down when the double isn't pinned
    mastery.save();
    state.sessionTotal = (state.sessionTotal || 0) + 1;
    state.sessionLog.push({ ok: false, label: `${formatShotLogEntry(ch)} (${res.outcome === 'bust' ? 'BUST' : 'Left ' + res.remLeft})` });
    if (state.sessionLog.length > 12) state.sessionLog.shift();
  }
  state.missedDoubleStreak = Math.min(6, (state.missedDoubleStreak || 0) + 1);
  const strugglingDoubles = state.missedDoubleStreak >= 3;
  applyFlowEvent({ type: 'wire_miss', severity: res.outcome === 'bust' ? 'bust' : 'outside' }, { silent: true });
  if (res.outcome === 'bust') {
    audio.playPubGroan();
    spawnCallout('💥 BUST! (ROUTE ✓)', { x: 0, y: 0.30, style: 'warn' });
    if (strugglingDoubles) {
      if (!mastery.data.bevFinishingIntroDone) {
        trev.triggerBevFinishingHandover();
      } else {
        trev.unlockCast('bev');
        trev.say("Oh, busted! Don't look at Trevor, love — he busted forty-two on our anniversary! Shake it off and smash the next visit!", {
          speaker: 'bev', mood: 'cheer', holdMs: 3200, forceOpen: true, speak: true, clipId: 'bev_voice_bust',
        });
      }
    } else {
      trev.sayDeck('bust', { speaker: 'trev', mood: 'wince', holdMs: 2600, forceOpen: true, speak: true });
    }
  } else {
    audio.playPubGasp();
    spawnCallout(`ROUTE ✓ · LEFT ${res.remLeft}`, { x: 0, y: 0.30, style: 'warn' });
    if (strugglingDoubles) {
      if (!mastery.data.bevFinishingIntroDone) {
        trev.triggerBevFinishingHandover();
      } else {
        trev.unlockCast('bev');
        trev.say("Unlucky, love — your maths route was spot-on, the wire just didn't play fair this visit. Shake it off, next one's yours!", {
          speaker: 'bev', mood: 'cheer', holdMs: 3400, forceOpen: true, speak: true, clipId: 'bev_voice_miss_honest',
        });
      }
    } else {
      trev.say("Ooh, kissed the wire! Knees knocking a bit, pal? Deep breath, next arrow's in!", {
        speaker: 'trev', mood: 'wince', holdMs: 2600, forceOpen: true, speak: true, clipId: 'nerve_wire_gasp',
      });
    }
  }
  renderChalkboard({
    header: res.outcome === 'bust' ? 'ROUTE ✓ · BUST!' : 'ROUTE ✓ · MISSED DOUBLE',
    big: res.outcome === 'bust' ? 'BUST' : `LEFT ${res.remLeft}`,
    sub: `${routeLabel} logged (+5 XP) · Pin double for Pip!`,
    lines: [
      { text: res.label, kind: 'warn' },
      'Hit Deep Breath [S] on nerves — or toggle Tap Direct for pure maths!',
    ],
  });
  setFeedback(`${routeLabel} ✓ (${res.label}) — Route saved (+5 XP), no Brass Pip until pinned!`, 'warn');
  updateHudStats();
  renderProgressSlate();
  advanceAfter(1550);
}

// Unified Live Real-Darts Follow-Through for Match-Finish Throw (Dart 2 -> Dart 3 Retry / Live Halve / Odd Leave / Pin / Honest Miss!)
function processFinishThrowOutcome(ch, res, usedBreath, dropXY, { routeLabel, onPinned }) {
  if (res.outcome === 'pinned') {
    const wasStruggling = (state.missedDoubleStreak || 0) >= 3;
    state.missedDoubleStreak = 0;
    mastery.data.xp = (mastery.data.xp || 0) + 15;
    mastery.save();
    applyFlowEvent({ type: 'throw_hit', quality: 'clutch' });
    audio.playCrowdRoar(1.15);
    spawnBurst(dropXY.x, dropXY.y, 'gold');
    spawnCallout(`🎯 PINNED ${res.landedCode}! +15 XP`, { x: dropXY.x, y: dropXY.y + 0.22, style: 'gold' });
    onPinned();
    if (wasStruggling && mastery.data.metBev) {
      trev.say("Yes! Look at that — cool as a cucumber! See, Trevor? Calm and steady — not waving your arms about like a man directing traffic at Heathrow!", {
        speaker: 'bev', mood: 'cheer', holdMs: 3600, forceOpen: true, speak: true, clipId: 'bev_voice_breath_pin',
      });
    }
    return;
  }

  if (res.outcome === 'outside_retry') {
    state.missedDoubleStreak = Math.min(6, (state.missedDoubleStreak || 0) + 1);
    const strugglingDoubles = state.missedDoubleStreak >= 3;
    applyFlowEvent({ type: 'wire_miss', severity: 'outside' }, { silent: true });
    ch.recoveryMode = 'live_double';
    audio.playPubGasp();
    spawnCallout(`😱 WIRED ${res.nextTarget} · DART 3 LEFT!`, { x: dropXY.x, y: dropXY.y + 0.22, style: 'warn' });
    elPromptSub.textContent = 'Dart 3 · Wire Retry (1 Dart Left)';
    elPromptTask.textContent = `Wired ${res.nextTarget} (${res.remLeft} left) — 1 dart in hand! Click ${res.nextTarget} to try again!`;
    renderChalkboard({
      header: 'DART 3 · WIRE RETRY',
      big: res.remLeft,
      sub: `Missed outside (${res.landedCode}) · 1 dart left!`,
      lines: [
        `Still on ${res.nextTarget} (${res.remLeft})!`,
        'Practice Pace — calm release on Dart 3!',
      ],
    });
    setFeedback(`Right on the wire! 1 dart still in hand — click ${res.nextTarget} to go again!`, 'warn');
    if (strugglingDoubles) {
      if (!mastery.data.bevFinishingIntroDone) {
        trev.triggerBevFinishingHandover();
      } else {
        trev.unlockCast('bev');
        trev.say("Right on the wire, love — don't snatch at it! You've still got a dart in your hand. Hit Deep Breath, straight glass, steady hand — go again!", {
          speaker: 'bev', mood: 'cheer', holdMs: 3400, forceOpen: true, speak: true, clipId: 'bev_voice_wire_dart3',
        });
      }
    } else {
      trev.say("Ooh, kissed the wire! Knees knocking a bit, pal? Deep breath, next arrow's in!", {
        speaker: 'trev', mood: 'wince', holdMs: 2600, forceOpen: true, speak: true, clipId: 'nerve_wire_gasp',
      });
    }
    updateHudStats();
    return;
  }

  if (res.outcome === 'live_halve') {
    state.missedDoubleStreak = Math.min(6, (state.missedDoubleStreak || 0) + 1);
    const strugglingDoubles = state.missedDoubleStreak >= 3;
    applyFlowEvent({ type: 'wire_miss', severity: 'outside' }, { silent: true });
    state.remainingScore = res.remLeft;
    ch.recoveryMode = 'live_double';
    ch.usedFdi = false;
    clearGroup(overlayGroup);
    audio.playPubGasp();
    spawnCallout(`INSIDE ${res.landedCode} → ${res.remLeft} LEFT!`, { x: dropXY.x, y: dropXY.y + 0.22, style: 'warn' });
    elPromptSub.textContent = 'Dart 3 · Live Halve Recovery';
    elScoreBig.textContent = String(res.remLeft);
    elPromptTask.textContent = `Dropped into ${res.landedCode} → ${res.remLeft} left! Click ${res.nextTarget} to save the checkout!`;
    renderChalkboard({
      header: 'DART 3 · HALVE IT!',
      big: res.remLeft,
      sub: `Dropped inside (${res.landedCode}) · 1 dart left`,
      lines: [
        `Live halve: ${res.remLeft} = ${res.nextTarget}!`,
        `Click ${res.nextTarget} & pin Dart 3!`,
      ],
    });
    setFeedback(`Dropped inside into ${res.landedCode}! Halve cleanly to ${res.nextTarget} (${res.remLeft}) with Dart 3!`, 'warn');
    if (strugglingDoubles) {
      if (!mastery.data.bevFinishingIntroDone) {
        trev.triggerBevFinishingHandover();
      } else {
        trev.unlockCast('bev');
        trev.say("Dropped inside, no drama at all, sweetheart! Half it cleanly — you've still got your third dart in hand to pin the new double!", {
          speaker: 'bev', mood: 'cheer', holdMs: 3400, forceOpen: true, speak: true, clipId: 'bev_voice_inside_halve',
        });
      }
    } else {
      trev.say("Ooh, kissed the wire! Knees knocking a bit, pal? Deep breath, next arrow's in!", {
        speaker: 'trev', mood: 'wince', holdMs: 2600, forceOpen: true, speak: true, clipId: 'nerve_wire_gasp',
      });
    }
    updateHudStats();
    return;
  }

  if (res.outcome === 'odd_setup') {
    state.missedDoubleStreak = Math.min(6, (state.missedDoubleStreak || 0) + 1);
    const strugglingDoubles = state.missedDoubleStreak >= 3;
    applyFlowEvent({ type: 'wire_miss', severity: 'outside' }, { silent: true });
    state.remainingScore = res.remLeft;
    ch.recoveryMode = 'odd_setup';
    ch.usedFdi = false;
    clearGroup(overlayGroup);
    audio.playPubGasp();
    const isOddRem = res.remLeft % 2 === 1;
    const prefSetup = preferredDoubleSetup(res.remLeft, state.favDouble);
    spawnCallout(isOddRem ? `ODD LEAVE (${res.remLeft}) · SAVE DOUBLE!` : `SETUP LEAVE (${res.remLeft}) · SAVE DOUBLE!`, { x: dropXY.x, y: dropXY.y + 0.22, style: 'warn' });
    elPromptSub.textContent = 'Dart 3 · Save the Leave';
    elScoreBig.textContent = String(res.remLeft);
    elPromptTask.textContent = isOddRem
      ? `Dropped into ${res.landedCode} (${res.remLeft} odd)! Click an odd single to leave a clean double!`
      : `Dropped into ${res.landedCode} (${res.remLeft} left)! Click an even single (e.g. ${prefSetup.single}) to leave ${prefSetup.targetD}!`;
    renderChalkboard({
      header: 'DART 3 · SAVE LEAVE',
      big: res.remLeft,
      sub: `Dropped into ${res.landedCode} (${isOddRem ? 'odd' : 'setup'}) · 1 dart left`,
      lines: [
        isOddRem ? 'Odd score — can\'t finish in 1 dart!' : 'Over 40 — can\'t finish in 1 dart!',
        isOddRem ? 'Click any odd single to leave a fat even double!' : `Click an even single (like ${prefSetup.single} -> ${prefSetup.targetD})!`,
      ],
    });
    setFeedback(isOddRem
      ? `Dropped into ${res.landedCode} (${res.remLeft} odd) — tap an odd single with Dart 3 to save a double!`
      : `Dropped into ${res.landedCode} (${res.remLeft} left) — tap an even single (like ${prefSetup.single}) with Dart 3 to save a double!`, 'warn');
    if (strugglingDoubles) {
      if (!mastery.data.bevFinishingIntroDone) {
        trev.triggerBevFinishingHandover();
      } else {
        trev.unlockCast('bev');
        trev.say("Ooh, dropped inside to an odd number — no panic, love! Tap an odd single with your last dart to leave a lovely fat double for when you come back!", {
          speaker: 'bev', mood: 'cheer', holdMs: 3600, forceOpen: true, speak: true, clipId: 'bev_voice_odd_leave',
        });
      }
    } else {
      trev.say("Ooh, kissed the wire! Knees knocking a bit, pal? Deep breath, next arrow's in!", {
        speaker: 'trev', mood: 'wince', holdMs: 2600, forceOpen: true, speak: true, clipId: 'nerve_wire_gasp',
      });
    }
    updateHudStats();
    return;
  }

  // Final dart missed OR Bust -> Honest outcome (NEVER fake "GAME SHOT!")
  completeMissedFinish(ch, res, routeLabel);
}

/* ---------- Player & Ghost Interaction Handlers ---------- */
function isShanghaiVisit(darts = []) {
  if (!Array.isArray(darts) || darts.length !== 3) return false;
  const parsed = darts.map(parseBedCode).filter(Boolean);
  if (parsed.length !== 3) return false;
  const sec = parsed[0].sector;
  if (!sec || sec === 25) return false;
  if (!parsed.every(p => p.sector === sec)) return false;
  const rings = new Set(parsed.map(p => p.ring));
  return rings.has('S') && rings.has('D') && rings.has('T');
}

function checkWrongBedNeighbour(aimedBed, landedBed) {
  if (state.ghostMode || !aimedBed || !landedBed) return false;
  if (aimedBed.ring !== 'T') return false;
  if (!landedBed.sector || landedBed.sector === 25 || landedBed.sector === aimedBed.sector) return false;
  const nbs = getNeighborSectors(aimedBed.sector);
  if (!nbs || !nbs.includes(landedBed.sector)) return false;
  spawnCallout(`🤫 WRONG BED (${landedBed.code})!`, { x: 0, y: 0.34, style: 'warn' });
  return trev.onWrongBedNeighbour({ aimedCode: aimedBed.code, landedCode: landedBed.code });
}

function celebrate3DartVisit(visitTotal, darts) {
  if (state.ghostMode) return;
  const isNewPB = mastery.recordVisitScore(visitTotal);
  const cleanDarts = Array.isArray(darts) ? darts : [];
  const threeSame = cleanDarts.length === 3 && cleanDarts[0] === cleanDarts[1] && cleanDarts[1] === cleanDarts[2] && cleanDarts[0] !== 'MISS';
  if (visitTotal === 180) {
    audio.playCrowdRoar(1.45);
    spawnBurst(0, 1.0, 'gold');
    spawnCallout('ONE HUNDRED & EIGHTY!!', { center: true, style: 'big' });
    trev.on180Bray();
  } else if (isShanghaiVisit(cleanDarts)) {
    audio.playCrowdRoar(1.2);
    spawnBurst(0, 0.7, 'gold');
    spawnCallout(`SHANGHAI! (${visitTotal})`, { center: true, style: 'big' });
    trev.onShanghai();
  } else if (visitTotal === 111) {
    audio.playCrowdRoar(0.95);
    spawnCallout('111 · NELSON!', { center: true, style: 'gold' });
    trev.onNelson111(`visit:${visitTotal}`);
  } else if (visitTotal >= 140) {
    audio.playCrowdRoar(1.2);
    spawnBurst(0, 0.7, 'gold');
    spawnCallout(`TON FORTY+! (${visitTotal})`, { center: true, style: 'big' });
    trev.sayDeck('tonbig', { mood: 'cheer', holdMs: 2600, speak: true });
  } else if (visitTotal >= 100) {
    audio.playCrowdRoar(0.95);
    spawnCallout(`TON! (${visitTotal})`, { center: true, style: 'big' });
    if (isNewPB) trev.sayDeck('tonbig', { mood: 'toast', holdMs: 2600, speak: true });
  } else if (visitTotal === 26) {
    audio.playPubGroan();
    spawnCallout('26 · BREAKFAST!', { center: true, style: 'warn' });
    trev.onBedAndBreakfast26({ isRival: false });
  } else if (cleanDarts.length === 3 && visitTotal > 0 && visitTotal <= 9) {
    audio.playPubGroan();
    spawnCallout(`${visitTotal} · CHAMPAGNE BREAKFAST!`, { center: true, style: 'warn' });
    trev.onChampagneBreakfast9();
  } else if (threeSame && visitTotal > 9) {
    spawnCallout(`THREE IN A BED! (${visitTotal})`, { center: true, style: 'gold' });
    trev.onThreeInABed();
  } else if (isNewPB) {
    spawnCallout(`NEW BEST: ${visitTotal}!`, { x: 0, y: 0.45, style: 'gold' });
  }
}

function commit301Dart(aimedBed, landedBed, pt, zone = null) {
  const ch = state.challenge;
  if (!ch || ch.kind !== 'countdown301' || ch.phase !== 'throw') return;
  const clamped301 = clamp301Dart(ch.startScore, ch.visitTotal, landedBed, pt);
  const landed = clamped301.landed;
  const dartPt = clamped301.pt;
  const pulled = landed.code !== aimedBed.code;
  const sweetHit = zone === 'green' && (landed.ring === 'T' || landed.ring === 'BULL' || landed.ring === 'D');
  const ringHex = sweetHit ? 0x7ae09f : (zone === 'red' && pulled) ? 0xf0685e : null;
  const ringScale = sweetHit ? 3.5 : 2.3;
  throwDartTo(dartPt.x, dartPt.y, {
    kind: landed.ring, accent: 0x8f231e, wireTink: landed.code === 'MISS', ringHex, ringScale,
    onLand: !state.ghostMode ? () => {
      if (sweetHit) {
        audio.playSweetSpot();
        spawnCallout(landed.code === 'BULL' ? 'BULLSEYE! · 50' : `${landed.code} · DEAD ON!`, { x: dartPt.x, y: dartPt.y + 0.16, style: 'gold' });
      } else if (landed.code === 'MISS') {
        spawnCallout('MISS · OUTSIDE WIRE', { x: dartPt.x, y: dartPt.y + 0.16, style: 'warn' });
      } else if (zone === 'red' && pulled) {
        spawnCallout(`${landed.code} · WIRE PULL!`, { x: dartPt.x, y: dartPt.y + 0.16, style: 'warn' });
      } else {
        spawnCallout(`${landed.code} · +${landed.value}`, { x: dartPt.x, y: dartPt.y + 0.14, style: 'ok' });
      }
    } : null,
  });
  ch.darts.push(landed.code);
  ch.dartCoords.push({ code: landed.code, x: dartPt.x, y: dartPt.y });
  setVisitDartReadout(ch.darts, ch.dartCoords, { labelPrefix: 'YOU:', totalSlots: 3, highlightLast: true });
  ch.visitTotal += landed.value;
  state.dartsLeft = Math.max(0, 3 - ch.darts.length);
  if (!state.ghostMode) {
    if (sweetHit) applyFlowEvent({ type: 'throw_hit', quality: 'clean' }, { silent: true });
    else if (zone === 'red' && pulled) applyFlowEvent({ type: 'wire_miss', severity: 'stray' }, { silent: true });
  }
  const liveAfter = ch.startScore - ch.visitTotal;
  updateHudStats();

  const zoneTag = zone === 'green' ? 'DEAD ON! ' : zone === 'amber' ? 'SLIPPED OFF WIRE! ' : zone === 'red' ? 'PULLED NEIGHBOUR! ' : '';
  const driftNote = pulled
    ? `${zoneTag}Aimed ${aimedBed.code} -> landed ${bedPretty(landed.code)}`
    : `${zoneTag}Nailed ${bedPretty(landed.code)}!`;

  // Level 4 Bogey Watch (Dart 2 -> Dart 3 Teen Cover grading!)
  if (ch.darts.length === 3 && ch.bogeyWatchRem && !state.ghostMode) {
    const covPrev = getBogeyCoverInfo(ch.bogeyWatchRem);
    if (BOGEY_NUMBERS.has(liveAfter)) {
      spawnCallout(`BOGEY TRAP (${liveAfter})!`, { x: 0, y: 0.32, style: 'warn' });
      trev.say(`Ooh, left bogey ${liveAfter}! Needed Teen Cover ${covPrev ? covPrev.single : 'S' + (ch.bogeyWatchRem - 170)} from ${ch.bogeyWatchRem} to leave ${covPrev ? covPrev.targetLeave : 170}!`, { mood: 'wince', holdMs: 2600, speak: true, clipId: 'trev_bogey_hit_warn' });
    } else if (liveAfter >= 100 && liveAfter <= 170) {
      mastery.data.xp = (mastery.data.xp || 0) + 20;
      mastery.save();
      audio.playSweetSpot();
      spawnCallout('TEEN COVER ✓ +20 XP', { x: 0, y: 0.38, style: 'gold' });
      trev.say(`Textbook Teen Cover, sunshine! Left a clean ${liveAfter} — no bogey in sight!`, { mood: 'cheer', holdMs: 2200, speak: true, clipId: 'trev_bogey_hit_good' });
    }
    setMethodBadge(null);
  }

  draw301Slate({
    startOverride: ch.startScore,
    pending: { scored: '…', rem: '…' },
    footer: ch.darts.map(d => `${d}(${bedValue(d)})`).join(' + '),
    footer2: state.dartsLeft ? `${state.dartsLeft} dart(s) left` : 'Step 1: Chalk your visit!',
  });
  setFeedback(driftNote, !pulled ? 'ok' : zone === 'red' ? 'warn' : 'cue');

  if (!state.ghostMode && ch.darts.length === 2 && ch.darts[0] === 'T20' && ch.darts[1] === 'T20') {
    audio.playHeartbeat();
    spawnCallout('120! ONE MORE FOR 180!!', { center: true, style: 'gold' });
    trev.sayDeck('two_t20', { mood: 'toast', holdMs: 2800, forceOpen: true, speak: true });
  } else if (!state.ghostMode && pulled && checkWrongBedNeighbour(aimedBed, landed)) {
    // Trev delivered cheeky "Wrong bed, don't tell 'em!"
  } else if (!state.ghostMode && zone === 'red' && pulled && landed.sector !== aimedBed.sector) {
    trev.sayDeck('wire_pull', { mood: 'wince', holdMs: 2000, speak: true });
  } else if (state.dartsLeft === 1 && isBogeyWatchScore(liveAfter)) {
    const cov = getBogeyCoverInfo(liveAfter);
    ch.bogeyWatchRem = liveAfter;
    setMethodBadge(`BOGEY WATCH (${liveAfter}) · Teen Cover ${cov.single}!`, 'fdi-80');
    trev.say(`Oi, Bogey Watch on ${liveAfter}! Throw Teen Cover ${cov.single} so yer don't leave a bogey!`, { mood: 'toast', holdMs: 2400, speak: true, clipId: 'trev_bogey_watch_cue' });
  }

  if (ch.darts.length >= 3) {
    clearOcheAutoRelock();
    elRelockPill.classList.remove('visible');
    celebrate3DartVisit(ch.visitTotal, ch.darts);
    ch.expectedRem = ch.startScore - ch.visitTotal;
    const dartList = ch.darts.join(' + ');
    state.busy = true;
    state.advanceTimerId = setTimeout(() => {
      state.advanceTimerId = null;
      state.busy = false;
      ch.phase = 'chalk_visit';
      ch.snappedPair = false;
      ch.hopped = false;
      ch.usedMethodAssist = false;
      ch.chalkChainBonusMs = 0;
      state.hintShown = false;
      state.challengeStartMs = performance.now();
      state.bellChimed = false;
      setMethodBadge('Method: Group 2 Known Darts + 3rd', 'fdi-60');
      elPromptSub.textContent = `${state.inTrial ? 'Pub Trial' : 'Level 4'} · Step 1: Chalk Visit`;
      elPromptTask.textContent = `Darts: ${dartList} — add them & press CALL!`;
      setVisitDartReadout(ch.darts, ch.dartCoords, { labelPrefix: 'YOUR 3:' });
      showNumpad(true);
      draw301Slate({
        startOverride: ch.startScore,
        pending: { scored: '?', rem: '…' },
        footer: `DARTS: ${dartList}`,
        footer2: 'Step 1: Add your 3 darts & CALL!',
      });
    }, 480);
  } else {
    scheduleOcheAutoRelock(390);
  }
}

function commit501Dart(aimedBed, landedBed, pt, zone = null, tac = {}) {
  const ch = state.challenge;
  if (!ch || ch.kind !== 'match501' || ch.phase !== 'throw') return;
  const m = state.match501;
  const rv = currentRival();
  const remBefore = ch.liveRem;
  const isCheckoutZone = remBefore <= 189;
  const audit = isCheckoutZone ? audit501Decision(remBefore, state.dartsLeft, aimedBed, m.rivalScore, rv.name, state.favDouble, {
    routingMode: mastery.getRoutingMode(),
    skillTier: mastery.getProSkillTier(),
  }) : null;

  if (tac.biasUsed && !state.ghostMode && !ch.awardedBiasXp) {
    ch.awardedBiasXp = true;
    mastery.data.xp = (mastery.data.xp || 0) + 10;
    mastery.save();
    spawnCallout(`${tac.biasTag || 'SAFE WIRE'} ✓ +10`, { x: pt.x, y: pt.y + 0.34, style: 'gold' });
  }
  if (tac.cleanCover && landedBed.sector === 19 && !state.ghostMode && !ch.awardedCoverXp) {
    ch.awardedCoverXp = true;
    mastery.data.xp = (mastery.data.xp || 0) + 10;
    mastery.save();
    spawnCallout('CLEAN T19 COVER ✓ +10', { x: pt.x, y: pt.y + 0.34, style: 'gold' });
    trev.onDownstairsCoverT19();
  }

  if (audit) {
    m.auditTotal++;
    if (audit.grade === 'great' || audit.grade === 'alt') {
      m.auditGood++;
      if (audit.grade === 'alt' && audit.tradeoff) {
        ch.altTradeoff = audit.tradeoff;
        m.lastAltTradeoff = { score: remBefore, ...audit.tradeoff };
      }
    } else {
      m.auditNotes.push(audit.msg);
      if (!m.worstSlip || audit.grade === 'bad') {
        m.worstSlip = {
          score: remBefore,
          aimed: aimedBed.code,
          tag: audit.tag || '',
          msg: audit.msg,
          demoId: pickPintReportDemoId(remBefore, audit.tag),
        };
      }
    }
  }

  let landed = landedBed;
  let dartPt = pt;
  if (!zone && isCheckoutZone && audit && audit.trapDrift && Math.random() < 0.72) {
    const dc = audit.trapDrift;
    landed = { code: dc, ring: dc === 'BULL' ? 'BULL' : dc === '25' ? '25' : dc[0], value: bedValue(dc), sector: parseInt(dc.slice(1), 10) || 25 };
    dartPt = bedToXY(dc, { jitter: 0.06 });
  }

  const isOpeningDoubleIn = Boolean(m.doubleIn && !m.playerIsIn);
  const resM = resolveMatchDart(remBefore, landed, {
    doubleIn: Boolean(m.doubleIn),
    isIn: m.playerIsIn !== false,
    visitStartScore: ch.startScore,
  });
  if (resM.doubledIn) {
    m.playerIsIn = true;
    spawnCallout(`✓ DOUBLED IN! (${landed.code})`, { x: dartPt.x, y: dartPt.y + 0.30, style: 'gold' });
  }
  const newRem = resM.newScore;
  m.dartsThrown++;
  const isWin = resM.doubledOut;
  const isBust = resM.bust;
  const dartStability = Number.isFinite(tac.stability) ? tac.stability : 0.75;
  const is180DartHit = ch.darts.length === 2 && ch.visitTotal === 120 && landed.code === 'T20';
  const wasMatchDoubleAttempt = !state.ghostMode && !isOpeningDoubleIn && (
    (remBefore === 50 && aimedBed.code === 'BULL') ||
    (remBefore >= 2 && remBefore <= 40 && remBefore % 2 === 0 && aimedBed.ring === 'D' && aimedBed.value === remBefore)
  );
  if (wasMatchDoubleAttempt) m.doubleAttempts = (m.doubleAttempts || 0) + 1;
  if (isWin) m.doubleHits = (m.doubleHits || 0) + 1;
  triggerHaptic(isWin ? [25, 35, 45] : isBust ? [18, 28, 12] : 12);

  if (isBust) {
    elRelockPill.classList.remove('visible');
    ch.noPeekFdi = null;
    state.bevMatchVisitActive = false;
    applyFlowEvent({ type: 'wire_miss', severity: 'bust' }, { silent: true });
    if (wasMatchDoubleAttempt) {
      state.missedDoubleStreak = Math.min(6, (state.missedDoubleStreak || 0) + 1);
      audio.playPubGasp();
    } else {
      audio.playPubGroan();
    }
    throwDartTo(dartPt.x, dartPt.y, { kind: landed.ring === 'MISS' ? 'S' : landed.ring, wireTink: true });
    ch.darts.push(landed.code);
    ch.dartCoords.push({ code: landed.code, x: dartPt.x, y: dartPt.y });
    setVisitDartReadout(ch.darts, ch.dartCoords, { labelPrefix: 'BUST:', highlightLast: true });
    spawnCallout(wasMatchDoubleAttempt ? `😱 BUST! (${landed.code})` : `BUST! (${landed.code})`, { center: true, style: 'warn' });
    state.dartsLeft = 0;
    m.playerRows = m.playerRows || [{ scored: null, rem: 501 }];
    m.playerRows.push({ scored: 'BUST', rem: ch.startScore });
    setFeedback(`BUST! ${bedPretty(landed.code)} on ${remBefore} — score stays ${ch.startScore}!`, 'warn');
    if (wasMatchDoubleAttempt && state.missedDoubleStreak >= 3) {
      if (!mastery.data.bevFinishingIntroDone) {
        trev.triggerBevFinishingHandover();
      } else {
        trev.unlockCast('bev');
        trev.say("Oh, busted! Don't look at Trevor, love — he busted forty-two on our anniversary! Shake it off and smash the next visit!", {
          speaker: 'bev', mood: 'cheer', holdMs: 3200, forceOpen: true, speak: true, clipId: 'bev_voice_bust',
        });
      }
    } else if (wasMatchDoubleAttempt) {
      trev.say("Ooh, kissed the wire! Knees knocking a bit, pal? Deep breath, next arrow's in!", {
        speaker: 'trev', mood: 'wince', holdMs: 2600, speak: true, clipId: 'nerve_wire_gasp',
      });
    } else if (audit && audit.grade === 'bad') {
      trev.onKevRoutingInterjection(audit);
    } else if (mastery.data.metBev && Math.random() < 0.35) {
      trev.sayExchange([
        { who: 'bev', mood: 'wince', holdMs: 3200, clipId: 'bev_voice_bust', txt: "Oh, busted! Don't look at Trevor, love — he busted 42 on our anniversary! Shake it off and smash the next visit!" },
        { who: 'trev', mood: 'wince', holdMs: 2400, clipId: 'trev_reply_bev', txt: "Oi, watch it Bev! That 42 bust on our anniversary was a dodgy dart flight and you know it!" },
      ]);
    } else {
      trev.sayDeck('bust', { mood: 'wince', holdMs: 2400, speak: true });
    }
    draw501Slate({
      footer: `BUST! ${landed.code} on ${remBefore}`,
      footer2: `Reverts to ${ch.startScore} · ${rv.short}'s throw`,
    });
    state.busy = true;
    state.advanceTimerId = setTimeout(() => { state.advanceTimerId = null; runBigDaveTurn(); }, 1250);
    return;
  }

  const pulled = landed.code !== aimedBed.code;
  const sweetHit = zone === 'green' && (landed.ring === 'T' || landed.ring === 'BULL' || landed.ring === 'D');
  const ringHex = isWin ? 0xffe494 : sweetHit ? 0x7ae09f : (zone === 'red' && pulled) ? 0xf0685e : null;
  const ringScale = isWin ? 4.6 : sweetHit ? 3.5 : 2.3;
  throwDartTo(dartPt.x, dartPt.y, {
    kind: landed.ring === 'MISS' ? 'S' : landed.ring, accent: 0x8f231e, ringHex, ringScale,
    stability: dartStability,
    clutch: isWin || is180DartHit,
    onLand: (!state.ghostMode && !isWin) ? () => {
      if (resM.ignoredNotIn) {
        spawnCallout(`${landed.code} · NEED DOUBLE IN`, { x: dartPt.x, y: dartPt.y + 0.16, style: 'warn' });
      } else if (sweetHit) {
        audio.playSweetSpot();
        spawnCallout(landed.code === 'BULL' ? 'BULLSEYE! · 50' : `${landed.code} · DEAD ON!`, { x: dartPt.x, y: dartPt.y + 0.16, style: 'gold' });
      } else if (landed.code === 'MISS') {
        spawnCallout('MISS · OUTSIDE WIRE', { x: dartPt.x, y: dartPt.y + 0.16, style: 'warn' });
      } else if (zone === 'red' && pulled) {
        spawnCallout(`${landed.code} · WIRE PULL!`, { x: dartPt.x, y: dartPt.y + 0.16, style: 'warn' });
      } else {
        spawnCallout(`${landed.code} · +${resM.scoredValue}`, { x: dartPt.x, y: dartPt.y + 0.14, style: 'ok' });
      }
    } : null,
  });
  ch.darts.push(landed.code);
  ch.dartEntries = ch.dartEntries || [];
  ch.scoringDarts = ch.scoringDarts || [];
  ch.dartEntries.push({ code: landed.code, scored: resM.scoredValue, ignoredNotIn: Boolean(resM.ignoredNotIn) });
  if (!resM.ignoredNotIn) ch.scoringDarts.push(landed.code);
  ch.dartCoords.push({ code: landed.code, x: dartPt.x, y: dartPt.y });
  setVisitDartReadout(ch.darts, ch.dartCoords, { labelPrefix: 'YOU:', totalSlots: 3, highlightLast: true });
  ch.visitTotal += resM.scoredValue;
  ch.liveRem = newRem;
  state.remainingScore = newRem;
  state.dartsLeft = Math.max(0, 3 - ch.darts.length);

  if (isWin) {
    state.missedDoubleStreak = 0;
    state.bevMatchVisitActive = false;
    applyFlowEvent({ type: 'throw_hit', quality: 'clutch' }, { silent: true });
    elRelockPill.classList.remove('visible');
    if (ch.noPeekFdi && landed.code === ch.noPeekFdi.dbl && !state.ghostMode) {
      mastery.data.xp = (mastery.data.xp || 0) + 25;
      mastery.save();
      spawnCallout(`RULE OF ${ch.noPeekFdi.sum} ✓ +25 XP`, { x: 0, y: 0.48, style: 'gold' });
    }
    ch.noPeekFdi = null;
    m.totalScored += ch.visitTotal;
    m.playerScore = 0;
    m.playerRows = m.playerRows || [{ scored: null, rem: 501 }];
    m.playerRows.push({ scored: ch.visitTotal, rem: 0 });
    updateHudStats();
    finish501Leg(true);
    return;
  }

  // Proportional Flow updates on non-winning 501 darts (sweet hits charge, wire clips / strays drain proportionally!)
  if (!state.ghostMode) {
    if (wasMatchDoubleAttempt || landed.code === 'MISS') {
      applyFlowEvent({ type: 'wire_miss', severity: 'outside' }, { silent: true });
    } else if (sweetHit) {
      applyFlowEvent({ type: 'throw_hit', quality: 'clean' }, { silent: true });
    } else if (zone === 'red' && pulled) {
      applyFlowEvent({ type: 'wire_miss', severity: 'stray' }, { silent: true });
    }
  }

  // Match-Dart Wire Agony: missed a winning double without busting (outside wire or inside single)!
  if (wasMatchDoubleAttempt) {
    state.missedDoubleStreak = Math.min(6, (state.missedDoubleStreak || 0) + 1);
    audio.playPubGasp();
    spawnCallout(landed.code === 'MISS' ? '😱 OOOOOH! OUTSIDE WIRE!' : `😱 OOOOOH! INSIDE ${landed.code}!`, { x: dartPt.x, y: dartPt.y + 0.24, style: 'warn' });
    const bankedBevs = (state.flowBank && state.flowBank.bevTokens) || 0;
    if (state.missedDoubleStreak >= 3) {
      if (!mastery.data.bevFinishingIntroDone) {
        trev.triggerBevFinishingHandover();
      } else {
        trev.unlockCast('bev');
        const useBankedNudge = bankedBevs > 0 && !state.bevMatchVisitActive;
        const hasDartLeft = state.dartsLeft > 0;
        const bevTxt = useBankedNudge
          ? "Right on the wire, darling — you've got Bev in the Bank! Hit Call Bev [V] and I'll steady your arm right now!"
          : hasDartLeft
            ? "Right on the wire, love — don't snatch at it! You've still got a dart in your hand. Hit Deep Breath, straight glass, steady hand — go again!"
            : "Deep breath, darling! Ignore the noisy lot at the bar — steady hand, pin that double, and the next gin's on Trevor!";
        const bevCid = useBankedNudge ? 'bev_voice_banked_nudge' : (hasDartLeft ? 'bev_voice_wire_dart3' : 'bev_voice_nerves');
        trev.say(bevTxt, {
          speaker: 'bev', mood: 'cheer', holdMs: 3600, forceOpen: true, speak: true, clipId: bevCid,
        });
      }
    } else {
      trev.say("Ooh, kissed the wire! Knees knocking a bit, pal? Deep breath, next arrow's in!", {
        speaker: 'trev', mood: 'wince', holdMs: 2600, speak: true, clipId: 'nerve_wire_gasp',
      });
    }
  }

  // Clear prior No-Peek lock if player threw at double and missed without busting
  if (ch.noPeekFdi) ch.noPeekFdi = null;

  // Check if player just hit a 25/30/35 FDI treble on 61-90 with >=1 dart left -> activate live NO-PEEK FDI!
  const fdiHit = state.dartsLeft >= 1 ? getFdiRule(remBefore) : null;
  const triggeredNoPeek = !!(fdiHit && landed.code === fdiHit.treble && newRem === bedValue(fdiHit.dbl));
  if (triggeredNoPeek) {
    ch.noPeekFdi = fdiHit;
  }

  // Universal Live Slip-Recovery Check (<=170 Treble/Bull -> Big Single, Neighbor Single, Neighbor Treble, or 25!)
  const slip = (!state.ghostMode && state.liveSlipChecks && !triggeredNoPeek && state.dartsLeft >= 1)
    ? slipRecoveryInfo(remBefore, aimedBed, landed, state.dartsLeft)
    : null;

  if (audit) {
    const landTag = pulled ? ` (landed ${landed.code})` : '';
    setFeedback(`[${audit.tag}] ${audit.msg}${landTag}`, audit.grade === 'great' ? 'ok' : audit.grade === 'alt' ? 'cue' : 'warn');
    if (audit.grade === 'bad') {
      trev.onKevRoutingInterjection(audit);
    } else if (audit.grade === 'alt' && audit.tradeoff && !state.ghostMode && !wasMatchDoubleAttempt) {
      spawnCallout(`ALT ROUTE · ${audit.tradeoff.shortTag}`, { x: 0, y: 0.42, style: 'gold' });
      trev.onAltRouteHandover(audit.tradeoff);
    } else if (audit.grade === 'alt' && audit.tag === 'PRO EV UPGRADE' && !state.ghostMode) {
      spawnCallout(`📊 PRO EV +${audit.proEv ? audit.proEv.gainPp : ''}pp`, { x: 0, y: 0.42, style: 'gold' });
    } else if (audit.grade === 'great' && !state.ghostMode) {
      if (pulled && !slip && checkWrongBedNeighbour(aimedBed, landed)) {
        // Trev delivered cheeky "Wrong bed, don't tell 'em!"
      } else if (audit.tag === 'PRO EV' || audit.tag === 'BOGEY COVER' || audit.tag === '1-DART SWITCH' || audit.tag === 'FDI BRIDGE' || audit.tag === 'RIVAL PRESSURE' || audit.tag === 'SPLASH DODGE') {
        mastery.data.xp = (mastery.data.xp || 0) + 15;
        mastery.save();
        spawnCallout(`${audit.tag} ✓ +15 XP`, { x: 0, y: 0.42, style: 'gold' });
        trev.say(`Lovely jubbly — proper match brain! ${audit.msg}`, { mood: 'cheer', holdMs: 2400, speak: true, clipId: 'trev_audit_good' });
      }
    }
  } else {
    const zoneTag = zone === 'green' ? 'DEAD ON! ' : zone === 'red' ? 'WIRE PULL! ' : '';
    const driftNote = pulled
      ? `${zoneTag}Aimed ${aimedBed.code} -> ${bedPretty(landed.code)}`
      : `${zoneTag}${bedPretty(landed.code)}`;
    setFeedback(`${driftNote} · ${state.dartsLeft} dart(s) left`, !pulled ? 'ok' : zone === 'red' ? 'warn' : 'cue');
    if (!state.ghostMode && ch.darts.length === 2 && ch.darts[0] === 'T20' && ch.darts[1] === 'T20') {
      audio.playHeartbeat();
      spawnCallout('120! ONE MORE FOR 180!!', { center: true, style: 'gold' });
      trev.sayDeck('two_t20', { mood: 'toast', holdMs: 2800, forceOpen: true, speak: true });
    } else if (!state.ghostMode && newRem === 2 && remBefore > 2) {
      spawnCallout('MADHOUSE (D1)!', { x: 0, y: 0.36, style: 'warn' });
      trev.sayDeck('madhouse', { mood: 'wince', holdMs: 2600, speak: true });
    } else if (!state.ghostMode && pulled && checkWrongBedNeighbour(aimedBed, landed)) {
      // Trev delivered cheeky "Wrong bed, don't tell 'em!"
    } else if (!state.ghostMode && zone === 'red' && pulled) {
      trev.sayDeck(landed.code === 'MISS' ? 'wire_miss' : 'wire_pull', { mood: 'wince', holdMs: 2000, speak: true });
    }
  }

  if (triggeredNoPeek) {
    // Hold displayed score at remBefore & circle the opening treble number on the outer ring (No Peek!)
    elScoreBig.textContent = String(remBefore);
    setBridgeBadge(fdiHit, 'NO PEEK!');
    elPromptTask.textContent = `${fdiHit.treble} hits! Solve ${fdiHit.tNum} + D(?) = ${fdiHit.sum} — hit the double!`;
    showBoardOverlays(buildFdiNumberOverlays(fdiHit, { showT: true, showD: false, link: false }));
    if (!state.ghostMode) spawnCallout(`NO PEEK · RULE OF ${fdiHit.sum}!`, { x: 0, y: 0.36, style: 'gold' });
    draw501Slate({
      pendingLeft: { scored: '…', rem: '…' },
      footer: `${fdiHit.treble} HIT · NO PEEK!`,
      footer2: `Solve ${fdiHit.tNum} + D(?) = ${fdiHit.sum}!`,
    });
    updateHudStats();
    return;
  }

  if (slip) {
    elRelockPill.classList.remove('visible');
    ch.phase = 'miss_check';
    ch.slipInfo = slip;
    ch.missExpected = slip.newRem;
    ch.missPromptFrom = remBefore;
    ch.missSingle = landed.code;
    ch.usedMethodAssist = false;
    ch.hopped = false;
    state.numInput = '';
    renderNumpadDisplay();
    state.challengeStartMs = performance.now();
    state.bellChimed = false;
    setMethodBadge(slip.badge, slip.kind === 'neighbor_treble' ? 'fdi-80' : 'fdi-70');
    elPromptSub.textContent = `Level 9 · ${slip.headline}`;
    elScoreBig.textContent = `${remBefore} - ${landed.code}`;
    elPromptTask.textContent = `${aimedBed.code} slipped into ${bedPretty(landed.code)}! Call what's left for Dart ${ch.darts.length + 1}!`;
    showNumpad(true);
    draw501Slate({
      pendingLeft: { scored: landed.value, rem: '?' },
      footer: `${slip.headline}: ${remBefore} - ${landed.value} = ?`,
      footer2: slip.badge,
    });
    setFeedback(`${slip.headline}! ${slip.badge} — fast call grants IN FLOW for Dart ${ch.darts.length + 1}!`, 'cue');
    if ((slip.kind === 'neighbor_treble' || slip.kind === 'neighbor_single') && aimedBed.ring === 'T') {
      trev.onWrongBedNeighbour({ aimedCode: aimedBed.code, landedCode: landed.code });
    } else {
      trev.say(slip.kind === 'neighbor_treble'
        ? `Blimey, stray ${landed.code} (${landed.value}) instead of ${aimedBed.code}! Stay sharp — call what's left to calm the throwing arm!`
        : `Sod's Law, mate — ${aimedBed.code} slipped into ${landed.code}! Call what's left quick to keep your rhythm!`,
        { mood: 'toast', holdMs: 2400, speak: true, clipId: slip.kind === 'neighbor_treble' ? 'slip_stray_treble' : 'slip_big_single' });
    }
    updateHudStats();
    return;
  }

  if (newRem <= 189) {
    elScoreBig.textContent = String(newRem);
    setBridgeBadge(newRem <= 90 ? getFdiRule(newRem) : null);
  }
  const entryFooter = (ch.dartEntries || []).map(e => e.ignoredNotIn ? `${e.code}(not in·0)` : `${e.code}(${e.scored})`).join(' + ');
  draw501Slate({
    pendingLeft: { scored: '…', rem: '…' },
    footer: entryFooter || ch.darts.map(d => `${d}(${bedValue(d)})`).join(' + '),
    footer2: audit ? `${audit.tag}: ${audit.grade === 'great' ? 'Smart ✓' : 'Check!'}` : `${state.dartsLeft} dart(s) left`,
  });
  updateHudStats();

  if (ch.darts.length >= 3) {
    clearOcheAutoRelock();
    elRelockPill.classList.remove('visible');
    // 301 Double-In: if player still hasn't hit an opening Double after 3 darts, score is 0 — pass turn cleanly without forcing a confusing 0-total quiz!
    if (m.doubleIn && !m.playerIsIn) {
      m.visitNum++;
      m.playerRows = m.playerRows || [{ scored: null, rem: ch.startScore }];
      m.playerRows.push({ scored: 0, rem: ch.startScore });
      audio.playChalk();
      draw501Slate({
        footer: `MISSED DOUBLE IN (${ch.darts.join(' + ')})`,
        footer2: `Still ${ch.startScore} · ${rv.short}'s throw`,
      });
      setFeedback(`No Double In yet (${ch.darts.join(' + ')}) — score stays ${ch.startScore}. ${rv.name} steps up!`, 'warn');
      state.busy = true;
      state.advanceTimerId = setTimeout(() => { state.advanceTimerId = null; runBigDaveTurn(); }, 1050);
      return;
    }
    const diSum = summarizeDoubleInVisit(ch.dartEntries);
    const scoringCodes = diSum.scoringDarts.length ? diSum.scoringDarts : ch.darts;
    celebrate3DartVisit(ch.visitTotal, scoringCodes);
    ch.expectedRem = ch.startScore - ch.visitTotal;
    const hasIgnoredNotIn = diSum.hasIgnoredNotIn;
    const dartList = diSum.formattedList || ch.darts.join(' + ');
    state.busy = true;
    state.advanceTimerId = setTimeout(() => {
      state.advanceTimerId = null;
      state.busy = false;
      ch.phase = 'chalk_visit';
      ch.snappedPair = false;
      ch.hopped = false;
      ch.usedMethodAssist = false;
      ch.chalkChainBonusMs = 0;
      state.hintShown = false;
      state.challengeStartMs = performance.now();
      state.bellChimed = false;
      setMethodBadge(hasIgnoredNotIn ? 'Double In: Count Only From Opening Double!' : 'Method: Group 2 Known Darts + 3rd', 'fdi-60');
      elScoreBig.textContent = String(ch.startScore);
      elPromptSub.textContent = `Level 9 · Chalk Visit #${m.visitNum}`;
      elPromptTask.textContent = `Darts: ${dartList} — add ${hasIgnoredNotIn ? 'scoring darts' : 'them'} & press CALL!`;
      setVisitDartReadout(ch.darts, ch.dartCoords, { labelPrefix: 'YOUR 3:' });
      showNumpad(true);
      draw501Slate({
        pendingLeft: { scored: '?', rem: '…' },
        footer: `DARTS: ${dartList}`,
        footer2: hasIgnoredNotIn ? 'Step 1: Add darts from Double In & CALL!' : 'Step 1: Add your 3 darts & CALL!',
      });
    }, 520);
  } else {
    scheduleOcheAutoRelock(390);
  }
}

function commitSectorComboDart(landedBed, pt, zone = null) {
  const ch = state.challenge;
  if (!ch || ch.kind !== 'sector_combo' || ch.phase !== 'throw') return;
  const code = landedBed ? landedBed.code : 'MISS';
  const ring = landedBed ? landedBed.ring : 'MISS';
  ch.darts.push(code);
  ch.dartCoords.push({ code, x: pt.x, y: pt.y });
  setVisitDartReadout(ch.darts, ch.dartCoords, { labelPrefix: 'YOU:', totalSlots: 3, highlightLast: true });
  state.dartsLeft = Math.max(0, 3 - ch.darts.length);
  const ringHex = code === 'MISS' ? 0xf0685e : zone === 'green' ? 0x7ae09f : zone === 'red' ? 0xf0a152 : 0xf3cc7d;
  throwDartTo(pt.x, pt.y, { kind: ring, wireTink: code === 'MISS', ringHex, accent: ch.darts.length === 3 ? 0x2b4a69 : 0x8f231e });
  if (!state.ghostMode) {
    spawnCallout(code === 'MISS' ? 'MISS (0)' : code, { x: pt.x, y: pt.y + 0.18, style: code === 'MISS' ? 'warn' : zone === 'green' ? 'gold' : 'ok' });
  }
  const left = 3 - ch.darts.length;
  const isSw = Boolean(ch.isSwitch && ch.route);
  if (left > 0) {
    if (isSw) {
      const nextIdx = ch.darts.length;
      const nextSec = ch.route[nextIdx] ?? ch.targetSector;
      ch.targetSector = nextSec;
      ch.spreadMap = getSectorSpreadMap(nextSec);
      const numRings = ch.route.map((s, i) => ({
        sector: s,
        color: i === nextIdx ? 0xffd76a : 0xcfa95c,
        opacity: i === nextIdx ? 0.96 : (i > nextIdx ? 0.36 : 0.22),
        pulse: i === nextIdx,
      }));
      showBoardOverlays({
        numberRings: numRings,
        highlights: [{ code: 'T' + nextSec, color: 0xf3cc7d, opacity: 0.40, pulse: true }],
      });
      elScoreBig.textContent = `T${nextSec}`;
      elPromptTask.textContent = `Landed ${bedPretty(code)} — now switch to Target ${nextSec} (Dart ${nextIdx + 1}/3)!`;
      setFeedback(`Dart ${ch.darts.length}/3 landed ${bedPretty(code)} — switch to Target ${nextSec} (press [Space] or click T${nextSec})!`, code === 'MISS' ? 'warn' : 'cue');
      renderChalkboard({
        header: `SWITCH · ${ch.routeLabel}`,
        big: `NEXT: T${nextSec}`,
        sub: `Landed: ${ch.darts.join(' · ')}`,
        lines: [
          `Dart ${nextIdx + 1}/3 -> Switch to Target ${nextSec}!`,
          `${left} dart${left > 1 ? 's' : ''} left in hand`,
          'Running total stays hidden — count all 3 at the end!',
        ],
        footer: `Press [Space] to lock T${nextSec}!`,
      });
    } else {
      const m = ch.spreadMap || getSectorSpreadMap(ch.targetSector);
      elPromptTask.textContent = `Landed ${bedPretty(code)} — ${left} dart${left > 1 ? 's' : ''} left at Target ${ch.targetSector}!`;
      setFeedback(`Dart ${ch.darts.length}/3 landed ${bedPretty(code)} — throw ${left} more, then add the 3-dart total!`, code === 'MISS' ? 'warn' : 'cue');
      renderChalkboard({
        header: `TARGET ${ch.targetSector} · YOUR THROW`,
        big: `DART ${ch.darts.length}/3`,
        sub: `Landed: ${ch.darts.join(' · ')}`,
        lines: [
          `${left} dart${left > 1 ? 's' : ''} still in hand!`,
          `Wire ±1: ${m.adj.join('/')} · Wild ±2: ${m.wild.join('/')}`,
          'Running total stays hidden — count all 3 at the end!',
        ],
      });
    }
    updateHudStats();
    scheduleOcheAutoRelock(390);
    return;
  }

  // All 3 darts in the board — switch cleanly to rapid Croupier total calculation!
  const snap = buildCroupierSnap(ch.darts);
  ch.total = snap.total;
  ch.oddIdx = snap.oddIdx;
  ch.shapeTag = snap.shapeTag;
  ch.cue = snap.cue;
  ch.phase = 'call';
  ch.snappedPair = false;
  ch.chalkSpeedMs = 9600;
  state.challengeStartMs = performance.now();
  state.bellChimed = false;
  const finalRings = isSw
    ? ch.route.map((s, i) => ({ sector: s, color: i === 0 ? 0xffd76a : i === 1 ? 0xf3a85b : 0x8cc9f0, opacity: 0.90, pulse: i === 0 }))
    : [{ sector: ch.targetSector, color: 0xffd76a, opacity: 0.96, pulse: true }];
  showBoardOverlays({ numberRings: finalRings });
  elPromptSub.textContent = isSw
    ? `Level 3 · Switch ${ch.routeLabel} — Call Your 3 Darts!`
    : `Level 3 · Target ${ch.targetSector} — Call Your 3 Darts!`;
  elScoreBig.textContent = '???';
  elPromptTask.textContent = isSw
    ? `Switch combo (${ch.routeLabel}) landed — CALL your 3-dart total!`
    : `Your 3 darts landed — CALL the total!`;
  setVisitDartReadout(ch.darts, ch.dartCoords, { labelPrefix: 'YOUR 3:' });
  showNumpad(true);
  renderChalkboard({
    header: isSw ? `SWITCH · ${ch.routeLabel}` : `TARGET ${ch.targetSector} · CALL TOTAL`,
    big: 'ADD 3 DARTS',
    sub: 'Add the 3 arrows you just threw!',
    lines: [
      '1. Watch for Trebles, Doubles, 25/Bull & Miss (0)!',
      '2. Snap 2 easy darts first (press [Tab] to circle).',
      '3. Type your 3-dart total below & press CALL!',
    ],
    footer: 'Type total below & press CALL',
  });
  setFeedback('All 3 darts stuck! Add up your combo & CALL the total!', 'cue');
  updateHudStats();
}

function handleBoardClick(bed, rawXY) {
  if (!bed || state.busy || !state.challenge) return;
  if (!state.ghostMode) {
    if (!audio.ctx) { audio.unlock(); syncSoundPillUI(); }
    else audio.ensureResumed();
  }
  const ch = state.challenge;
  if (ch.kind === 'double_val' || ch.kind === 'treble_val' || ch.kind === 'marking' || ch.kind === 'miss_rule' || ch.kind === 'chalker' || ch.missPrompt) {
    return; // numeric response expected
  }
  if ((ch.kind === 'countdown301' || ch.kind === 'match501' || ch.kind === 'sector_combo') && ch.phase !== 'throw') {
    return; // waiting for chalking numpad entry
  }

  const fallbackXY = bed.ring === 'NUM' ? sectorNumberXY(bed.sector) : bedToXY(bed.code);
  const x = rawXY ? rawXY.x : fallbackXY.x;
  const y = rawXY ? rawXY.y : fallbackXY.y;

  // 0X. Unlockable Extra Classic Darts Challenges (Bob's 27, Catch 40, 121 Climb, Pro EV Masterclass)
  if (ch.kind === 'extra_challenge' && state.extraChallenge) {
    if (state.extraChallenge.id === 'pro_ev') {
      // Tactical routing masterclass: grade the player's exact chosen bed with zero scatter!
      commitExtraChallengeDart(bed, bed, { x, y }, 'green', 1.0);
      return;
    }
    if (state.useAimGauge && !state.ghostMode) {
      startAimGauge('extra_challenge', bed, { x, y });
      return;
    }
    const landed = applyPubScatter(bed, { maxVal: 60, tight: true });
    const pt = landed.scattered ? bedToXY(landed.code, { jitter: 0.06 }) : { x, y };
    commitExtraChallengeDart(bed, landed, pt, landed.code === bed.code ? 'green' : 'amber', 0.8);
    return;
  }

  // 0S. Level 3 — Target-Sector Combos "You Throw" Mode (Wide ±1/±2/Double/Miss/Bull scatter!)
  if (ch.kind === 'sector_combo' && ch.phase === 'throw') {
    if (state.useAimGauge && !state.ghostMode) {
      startAimGauge('sector_combo', bed, { x, y });
      return;
    }
    const d = generateSectorComboDart(ch.targetSector);
    commitSectorComboDart(d, { x: d.x, y: d.y }, d.spread === 'target' ? 'green' : d.spread === 'adj' ? 'amber' : 'red');
    return;
  }

  // 0A. Level 4 — 301 / 260 Chalk & Countdown (Skill Aim Gauge or Instant Auto Scatter)
  if (ch.kind === 'countdown301' && ch.phase === 'throw') {
    if (state.useAimGauge && !state.ghostMode) {
      startAimGauge('301', bed, { x, y });
      return;
    }
    const maxAllowed = Math.max(1, ch.startScore - ch.visitTotal - 32);
    const landed = applyPubScatter(bed, { maxVal: maxAllowed, tight: false });
    const pt = landed.scattered ? bedToXY(landed.code, { jitter: 0.08 }) : { x, y };
    commit301Dart(bed, landed, pt, null);
    return;
  }

  // 0B. Level 7 — Championship 501 vs. Big Dave (Skill Aim Gauge + Live Board-Management Auditor!)
  if (ch.kind === 'match501' && ch.phase === 'throw') {
    if (state.useAimGauge && !state.ghostMode) {
      startAimGauge('501', bed, { x, y });
      return;
    }
    const isCheckoutZone = ch.liveRem <= 189;
    const landed = isCheckoutZone ? bed : applyPubScatter(bed, { maxVal: 180, tight: false });
    const pt = landed.scattered ? bedToXY(landed.code, { jitter: 0.06 }) : { x, y };
    commit501Dart(bed, landed, pt, null);
    return;
  }

  // 0C. Level 0 — Meet the Board (Ring Anatomy, Clock Geography & Odd->Even Double-Out Basics!)
  if (ch.kind === 'board_basics' && ch.item) {
    const it = ch.item;
    let isRight = false;
    let okMsg = `Spot on! ${it.cue}`;
    if (it.mode === 'exact') {
      isRight = (it.accept || [it.target]).includes(bed.code);
    } else if (it.mode === 'sector') {
      isRight = (it.acceptSectors || []).includes(bed.sector);
    } else if (it.mode === 'odd_even') {
      const rem = it.score - bed.value;
      if (bed.ring === 'S' && bed.value % 2 === 1 && rem >= 2 && rem <= 40 && rem % 2 === 0) {
        isRight = true;
        okMsg = `Class setup! ${bed.code} leaves ${rem} (D${rem / 2}) — ready to finish on a Double!`;
      }
    }
    if (isRight) {
      throwDartTo(x, y, { kind: bed.ring });
      state.dartsLeft = 0;
      completeChallenge(true, okMsg, [{ text: okMsg, kind: 'ok' }]);
    } else {
      throwDartTo(x, y, { kind: bed.ring, wireTink: true });
      if (!state.inTrial) applyChallengeHint(false);
      const why = it.mode === 'odd_even'
        ? `${bedPretty(bed.code)} leaves ${it.score - bed.value} — we need an ODD single smaller than ${it.score} to leave an EVEN double! ${it.cue}`
        : `That's ${bedPretty(bed.code)} — ${it.cue}`;
      completeChallenge(false, why);
    }
    return;
  }

  // 1. Doubles / Trebles / Halving single-click modes
  if (ch.kind === 'double_find' || ch.kind === 'treble_find' || ch.kind === 'halving') {
    if (bed.code === ch.target) {
      throwDartTo(x, y, { kind: bed.ring });
      state.dartsLeft = Math.max(0, state.dartsLeft - 1);
      completeChallenge(true, `Spot on! ${ch.cue}`, [{ text: ch.cue, kind: 'ok' }]);
    } else {
      throwDartTo(x, y, { kind: bed.ring, wireTink: true });
      if (!state.inTrial) applyChallengeHint(false);
      completeChallenge(false, `That's ${bedPretty(bed.code)} — look for ${ch.cue}`);
    }
    return;
  }

  // 1B. FDI Pair Hunter (Level 5 — Circle the two outer-ring numbers adding to 25 / 30 / 35!)
  if (ch.kind === 'fdi_pair') {
    const fdi = ch.fdi || getFdiRule(ch.score);
    const sec = bed.sector;
    if (!sec) return;
    let matched = false;
    if (!ch.foundT && sec === fdi.tNum) {
      ch.foundT = true;
      matched = true;
    } else if (!ch.foundD && sec === fdi.dNum) {
      ch.foundD = true;
      matched = true;
    }

    if (matched) {
      const np = sectorNumberXY(sec);
      if (ch.foundT && ch.foundD) {
        state.dartsLeft = 0;
        const ringOv = buildFdiNumberOverlays(fdi, { showT: true, showD: true, link: true });
        showBoardOverlays({
          highlights: [
            { code: fdi.treble, color: 0xffe082, opacity: 0.48 },
            { code: fdi.dbl, color: 0x7ae09f, opacity: 0.56 },
          ],
          ...ringOv,
        });
        // Celebratory dual-dart flight straight from the circled pair into T & D!
        const pT = bedToXY(fdi.treble, { jitter: 0.03 });
        const pD = bedToXY(fdi.dbl, { jitter: 0.03 });
        throwDartTo(pT.x, pT.y, { kind: 'T', accent: 0x8f231e, delay: 0.0, ringHex: 0xffe082, ringScale: 2.8 });
        throwDartTo(pD.x, pD.y, { kind: 'D', accent: 0x2a6b48, delay: 0.16, ringHex: 0x7ae09f, ringScale: 3.4 });
        audio.playSweetSpot();
        if (!state.ghostMode) {
          spawnCallout(`${fdi.tNum} + ${fdi.dNum} = ${fdi.sum} ✓`, { x: np.x * 0.65, y: np.y * 0.65, style: 'gold' });
        }
        const sumLine = `${fdi.tNum} + ${fdi.dNum} = ${fdi.sum} ✓ -> ${fdi.treble} ${fdi.dbl}`;
        completeChallenge(true, `Rule of ${fdi.sum} nailed! ${sumLine}`, [
          { text: `${fdi.tNum} + ${fdi.dNum} = ${fdi.sum} ✓`, kind: 'ok' },
          `${fdi.treble} (${fdi.tNum * 3}) + ${fdi.dbl} (${fdi.dNum * 2}) = ${ch.score}`,
          `Miss single -> ${fdi.miss}`,
        ]);
      } else {
        // First of the two numbers locked in — circle it brightly & prompt for its partner!
        state.dartsLeft = 1;
        audio.playBeatLock('green');
        const ringOv = buildFdiNumberOverlays(fdi, { showT: ch.foundT, showD: ch.foundD, link: false });
        showBoardOverlays(ringOv);
        if (!state.ghostMode) {
          spawnCallout(ch.foundT ? `T${fdi.tNum} LOCKED!` : `D${fdi.dNum} LOCKED!`, { x: np.x * 0.72, y: np.y * 0.72, style: 'gold' });
        }
        const eq = ch.foundT ? `${fdi.tNum} + ? = ${fdi.sum}` : `? + ${fdi.dNum} = ${fdi.sum}`;
        elPromptTask.textContent = ch.foundT
          ? (fdi.tNum === fdi.dNum
            ? `${fdi.tNum} locked! Tap ${fdi.tNum} again for All the 15s (15 + 15 = 30)!`
            : `${fdi.tNum} circled! Now pick its partner on the outer ring (${fdi.tNum} + ? = ${fdi.sum})!`)
          : `D${fdi.dNum} circled! Now pick the opening treble number (? + ${fdi.dNum} = ${fdi.sum})!`;
        renderChalkboard({
          header: `RULE OF ${fdi.sum} · RING HUNT`, big: ch.score, sub: ch.foundT ? `Gold: ${fdi.tNum} (T${fdi.tNum})` : `Emerald: ${fdi.dNum} (D${fdi.dNum})`,
          lines: [eq, 'Tap its partner number on the outer ring!'],
        });
        setFeedback(`Locked ${sec}! Now find its partner: ${eq}`, 'ok');
        updateHudStats();
      }
    } else {
      // Wrong outer-ring number — flash crimson circle on the clicked number while preserving locked circle!
      audio.playWireTink(false);
      const baseOv = buildFdiNumberOverlays(fdi, { showT: ch.foundT, showD: ch.foundD, link: false });
      baseOv.numberRings.push({ sector: sec, color: 0xf0685e, opacity: 0.92, pulse: true });
      showBoardOverlays(baseOv);
      const why = ch.foundT
        ? `${fdi.tNum} + ${sec} = ${fdi.tNum + sec} — need ${fdi.sum}! (Rule of ${fdi.sum})`
        : ch.foundD
          ? `${sec} + ${fdi.dNum} = ${sec + fdi.dNum} — need ${fdi.sum}!`
          : `${sec} isn't in ${ch.score}'s Rule of ${fdi.sum} pair (T = 10 + last digit)!`;
      if (!state.inTrial) applyChallengeHint(false);
      completeChallenge(false, why);
    }
    return;
  }

  // 2. Below-60 Double Smiths (Level 5)
  if (ch.kind === 'below60') {
    const it = ch.item;
    if (state.stepIndex === 0) {
      const remAfter = it.score - bed.value;
      const isOptimal = it.setup.includes(bed.code);
      const isBustTrap = Boolean(it.no25Trap && (bed.code === '25' || bed.code === 'BULL'));
      const isValidAnyPlaybook = !isOptimal && !isBustTrap && it.targetD === 'ANY'
        && (bed.ring === 'S' || bed.ring === 'T')
        && remAfter >= 2 && remAfter <= 40 && remAfter % 2 === 0;
      if (isOptimal || isValidAnyPlaybook) {
        const aimWarn = it.aimHigh && bed.sub === 'IS';
        throwDartTo(x, y, { kind: bed.ring });
        state.remainingScore -= bed.value;
        state.dartsLeft = Math.max(1, state.dartsLeft - 1);
        state.stepIndex = 1;
        clearGroup(overlayGroup);
        elScoreBig.textContent = String(state.remainingScore);
        const nextD = 'D' + (state.remainingScore / 2);
        if (isValidAnyPlaybook) {
          const proD = 'D' + ((it.score - bedValue(it.setup[0])) / 2);
          ch.altTradeoff = explainAltRouteTradeoff({
            score: it.score,
            chosenBed: bed,
            proRoute: [it.setup[0], proD],
            proCue: it.cue,
            favDouble: state.favDouble,
            mode: 'below60',
          });
        }
        elPromptTask.textContent = `Leaves ${state.remainingScore} — finish on ${nextD}!`;
        updateHudStats();
        const extra = isValidAnyPlaybook
          ? `Valid route! (Pro choice: ${it.setup[0]}) `
          : it.wedge ? 'Safe wire wedge! '
          : aimWarn ? 'Good bed (tip: aim HIGH above treble!). ' : '';
        setFeedback(`${extra}${bed.code} leaves ${state.remainingScore} (${nextD})`, 'ok');
        renderChalkboard({
          header: 'BELOW 60',
          big: state.remainingScore,
          sub: `Finish on ${nextD}`,
          lines: [isValidAnyPlaybook ? `Alt route accepted · Pro: ${it.cue}` : it.cue],
        });
      } else {
        throwDartTo(x, y, { kind: bed.ring, wireTink: true });
        if (!state.inTrial) applyChallengeHint(false);
        const bustWarn = isBustTrap
          ? `BUST TRAP! NEVER aim 25 on ${it.score} — hitting Bull (50) busts! `
          : '';
        const wrongTargetDouble = !isBustTrap && it.targetD !== 'ANY' && remAfter >= 2 && remAfter <= 40 && remAfter % 2 === 0
          ? `${bed.code} leaves D${remAfter / 2} (${remAfter}), but this drill asked for ${it.targetD}! `
          : '';
        completeChallenge(false, `${bustWarn}${wrongTargetDouble || `${bed.code} leaves ${remAfter}. `}${it.cue}`);
      }
    } else {
      if (ch.recoveryMode === 'odd_setup') {
        const rem = state.remainingScore;
        const left = rem - bed.value;
        if (bed.ring === 'S' && left >= 2 && left <= 40 && left % 2 === 0) {
          throwDartTo(x, y, { kind: 'S' });
          state.dartsLeft = 0;
          const leftD = 'D' + (left / 2);
          completeChallenge(true, `Leave saved! Route ✓ + ${bed.code} leaves ${leftD} (${left}) for next visit!`, [
            { text: `ROUTE ✓ · SAVED ${leftD} (${left})`, kind: 'ok' },
            'Smart Dart-3 pub recovery!',
          ]);
        } else {
          throwDartTo(x, y, { kind: bed.ring, wireTink: true });
          const needParity = rem % 2 === 1 ? 'an ODD single' : 'an EVEN single';
          completeChallenge(false, `${bed.code} leaves ${left} — click ${needParity} smaller than ${rem} to leave a clean even double!`);
        }
        return;
      }
      const targetD = state.remainingScore === 50 ? 'BULL' : 'D' + (state.remainingScore / 2);
      if (bed.code === targetD) {
        if (state.matchFinishThrow && !state.ghostMode && !state.inTrial && !state.dailyRun && !ch.isIntroDemo) {
          startAimGauge('finish', bed, { x, y }, {
            onDone: (res, usedBreath, dropXY) => processFinishThrowOutcome(ch, res, usedBreath, dropXY, {
              routeLabel: `${it.score} Setup`,
              onPinned: () => completeChallenge(true, `🎯 GAME SHOT! Pinned ${res.landedCode}! ${it.cue}`, [{ text: `PINNED ${res.landedCode}!`, kind: 'ok' }, it.cue]),
            }),
          });
          return;
        }
        throwDartTo(x, y, { kind: targetD === 'BULL' ? 'BULL' : 'D' });
        state.dartsLeft = 0;
        completeChallenge(true, `Game shot! ${it.cue}`, [{ text: it.cue, kind: 'ok' }]);
      } else {
        throwDartTo(x, y, { kind: bed.ring, wireTink: true });
        completeChallenge(false, `Need ${targetD} (${state.remainingScore}) to finish!`);
      }
    }
    return;
  }

  // 3. The Golden 44 (Level 6 — No Chalkboard Peek on FDI doubles + live 25/30/35 ? equation + Live Dart 3 Recovery + Miss Rule!)
  if (ch.kind === 'g44') {
    const it = ch.item;
    const fdi = getFdiRule(it.score);
    const tier = (state.inTrial || ch.isG44Exam) ? 3 : state.hintMode === 'always' ? 1 : state.hintMode === 'blind' ? 3 : mastery.tier('G44_' + it.score, ch.speedMs || 3200);
    if (state.stepIndex === 0) {
      const remAfter = it.score - bed.value;
      const isOptimal = bed.code === it.route[0];
      const isValidAlt = !isOptimal && remAfter > 0 && isCheckoutable1Dart(remAfter);
      if (isOptimal || isValidAlt) {
        throwDartTo(x, y, { kind: bed.ring });
        state.remainingScore -= bed.value;
        state.dartsLeft = Math.max(1, state.dartsLeft - 1);
        state.stepIndex = 1;
        ch.chosenFirst = bed.code;
        clearGroup(overlayGroup);
        const usedFdi = isOptimal && fdi && bed.code === fdi.treble;
        ch.usedFdi = usedFdi;
        if (usedFdi) {
          elScoreBig.textContent = String(it.score);
          setBridgeBadge(fdi);
          // Always circle the opening treble number on the outer ring as a visual anchor (and its double partner in Guided Tier 1!)
          showBoardOverlays(buildFdiNumberOverlays(fdi, { showT: true, showD: tier === 1, link: tier === 1 }));
          const compTip = fdi.comp10 !== undefined ? ` (or 10-${it.score % 10}=${fdi.comp10})` : '';
          elPromptTask.textContent = tier === 1
            ? `${bed.code} hits! Solve ${fdi.tNum} + D(?) = ${fdi.sum}`
            : `${bed.code} hits! Hit the double (Rule of ${fdi.sum} — no peek!)`;
          renderChalkboard({
            header: `RULE OF ${fdi.sum}`, big: it.score, sub: `${bed.code} embedded · No peek!`,
            lines: tier === 1
              ? [`${fdi.tNum} + D(?) = ${fdi.sum}${compTip}`, 'Tap the double without dividing!']
              : [`Use ${fdi.decade} Rule of ${fdi.sum} to snap the double!`],
          });
          setFeedback(tier === 1
            ? `${bed.code} hits! Solve ${fdi.tNum} + D(?) = ${fdi.sum}${compTip} (press Cue [H] if stuck)`
            : `${bed.code} hits! Snap the double using Rule of ${fdi.sum} — no chalkboard peek!`, 'cue');
        } else {
          const nextOut = state.remainingScore === 50 ? 'BULL' : 'D' + (state.remainingScore / 2);
          if (isValidAlt) {
            ch.altTradeoff = explainAltRouteTradeoff({
              score: it.score,
              chosenBed: bed,
              proRoute: it.route,
              proCue: it.cue,
              favDouble: state.favDouble,
              mode: 'g44',
            });
          }
          elScoreBig.textContent = String(state.remainingScore);
          elPromptTask.textContent = `${bed.code} hits! Finish ${state.remainingScore} on ${nextOut}`;
          renderChalkboard({
            header: 'GOLDEN 44',
            big: state.remainingScore,
            sub: `${bed.code} hits!`,
            lines: [isValidAlt ? `Valid alt route! (Pro: ${it.route.join(' ')})` : `Finish on ${nextOut}!`],
          });
          setFeedback(isValidAlt
            ? `Valid route! ${bed.code} leaves ${nextOut} (${state.remainingScore}) — pro choice: ${it.route.join(' ')}`
            : `${bed.code} leaves ${state.remainingScore} -> finish on ${nextOut}!`, 'cue');
        }
        updateHudStats();
      } else {
        throwDartTo(x, y, { kind: bed.ring, wireTink: true });
        if (!state.inTrial) applyChallengeHint(false);
        const visLink = GOLDEN_44_VISUAL_LINKS[it.score];
        completeChallenge(false, `${bed.code} leaves ${remAfter} (not a 1-dart finish). ${it.cue}${visLink ? ` (${visLink})` : ''}`);
      }
    } else if (state.stepIndex === 1) {
      if (ch.recoveryMode === 'odd_setup') {
        const rem = state.remainingScore;
        const left = rem - bed.value;
        if (bed.ring === 'S' && left >= 2 && left <= 40 && left % 2 === 0) {
          throwDartTo(x, y, { kind: 'S' });
          state.dartsLeft = 0;
          const leftD = 'D' + (left / 2);
          completeChallenge(true, `Leave saved! ${it.score} route ✓ + ${bed.code} leaves ${leftD} (${left}) for next visit!`, [
            { text: `${it.score} ROUTE ✓ · SAVED ${leftD}`, kind: 'ok' },
            'Smart Dart-3 pub recovery!',
          ]);
        } else {
          throwDartTo(x, y, { kind: bed.ring, wireTink: true });
          const needParity = rem % 2 === 1 ? 'an ODD single' : 'an EVEN single';
          completeChallenge(false, `${bed.code} leaves ${left} — click ${needParity} smaller than ${rem} to leave a clean even double!`);
        }
        return;
      }
      const targetOut = state.remainingScore === 50 ? 'BULL' : 'D' + (state.remainingScore / 2);
      if (bed.code === targetOut) {
        const finishG44Pinned = (pinnedCode = null) => {
          state.dartsLeft = 0;
          const verifyLine = ch.usedFdi && fdi ? `${fdi.treble} + ${fdi.dbl} = ${fdi.sum} ✓` : `${it.score}: ${ch.chosenFirst} + ${pinnedCode || targetOut}`;
          const throwNote = pinnedCode ? ` · 🎯 Pinned ${pinnedCode}!` : '';
          const firstIsTreble = ch.chosenFirst === it.route[0] && it.route[0][0] === 'T';
          if (!state.ghostMode && !state.inTrial && !state.dailyRun && !ch.isG44Exam && firstIsTreble && state.stage === 'LEVEL_6' && Math.random() < 0.35) {
            ch.missPrompt = true;
            ch.missAns = it.miss;
            ch.chalkSpeedMs = 9500;
            state.challengeStartMs = performance.now();
            state.bellChimed = false;
            const singleName = 'S' + it.route[0].slice(1);
            elPromptSub.textContent = 'Miss Rule Check';
            elScoreBig.textContent = `${it.score} - ${singleName}`;
            elPromptTask.textContent = `Quick! If ${it.route[0]} hits ${singleName}, what's left?`;
            showNumpad(true);
            renderChalkboard({ header: 'MISS RULE', big: '?', sub: verifyLine, lines: [`${it.score} hit ${singleName} -> what's left?`] });
            setFeedback(`${verifyLine}${throwNote}! Quick Miss Rule: hit ${singleName} on ${it.score} -> what's left?`, 'cue');
          } else {
            completeChallenge(true, `Game shot ${it.score}! ${verifyLine}${throwNote} · Miss -> ${it.miss}`,
              [{ text: verifyLine, kind: 'ok' }, `Miss Rule -> ${it.miss}`, it.cue]);
          }
        };
        if (state.matchFinishThrow && !state.ghostMode && !state.inTrial && !state.dailyRun && !ch.isIntroDemo && !ch.isG44Exam) {
          startAimGauge('finish', bed, { x, y }, {
            onDone: (res, usedBreath, dropXY) => processFinishThrowOutcome(ch, res, usedBreath, dropXY, {
              routeLabel: `Golden 44 (${it.score})`,
              onPinned: () => finishG44Pinned(res.landedCode),
            }),
          });
        } else {
          throwDartTo(x, y, { kind: targetOut === 'BULL' ? 'BULL' : 'D' });
          finishG44Pinned(null);
        }
      } else {
        throwDartTo(x, y, { kind: bed.ring, wireTink: true });
        const fdiTip = ch.usedFdi && fdi ? ` Solve ${fdi.tNum} + D(?) = ${fdi.sum}!` : ` Need ${targetOut} (${state.remainingScore})!`;
        completeChallenge(false, `Not ${bed.code}!${fdiTip}`);
      }
    }
    return;
  }

  // 4. Sod's Law (Level 5 — Live Misses, 1-Dart Abandonment & Safety!)
  if (ch.kind === 'sods') {
    const it = ch.item;
    if (state.stepIndex === 0) {
      if (it.trap && it.trap[bed.code]) {
        const tr = it.trap[bed.code];
        const dp = bedToXY(tr.drift);
        throwDartTo(dp.x, dp.y, { kind: tr.drift[0], wireTink: true });
        if (!state.inTrial) applyChallengeHint(false);
        renderChalkboard({ header: 'TRAP TRIGGERED', big: it.score - bedValue(tr.drift), sub: `Drifted into ${tr.drift}!`, lines: [{ text: tr.why, kind: 'warn' }] });
        completeChallenge(false, tr.why);
        return;
      }
      if (it.valid.includes(bed.code)) {
        if (it.forceMiss && it.darts >= 2 && (bed.code[0] === 'T' || bed.code[0] === 'D')) {
          const single = 'S' + bed.code.slice(1);
          const sp = bedToXY(single);
          throwDartTo(sp.x, sp.y, { kind: 'S' });
          state.remainingScore -= bedValue(single);
          state.dartsLeft = 1;
          state.stepIndex = 1;
          elScoreBig.textContent = String(state.remainingScore);
          elPromptTask.textContent = `Sod's Law! Hit ${single} -> ${state.remainingScore} left (1 dart). Click setup!`;
          updateHudStats();
          renderChalkboard({
            header: "SOD'S LAW MISS", big: state.remainingScore, sub: `${bed.code} dropped to ${single}`,
            lines: [`1 dart left on ${state.remainingScore}!`, 'Use -20 + add-back & set up a clean double!'],
          });
          setFeedback(`Sod's Law! ${bed.code} dropped into ${single} -> ${state.remainingScore} left (1 dart)!`, 'cue');
          return;
        }
        throwDartTo(x, y, { kind: bed.ring });
        state.dartsLeft = Math.max(0, state.dartsLeft - 1);
        completeChallenge(true, `Smart oche play! ${it.cue}`, [{ text: it.cue, kind: 'ok' }]);
      } else {
        throwDartTo(x, y, { kind: bed.ring, wireTink: true });
        if (!state.inTrial) applyChallengeHint(false);
        completeChallenge(false, `${bed.code} isn't optimal here. ${it.cue}`);
      }
    } else {
      const rem = state.remainingScore;
      const leaves = rem - bed.value;
      const goodDoubles = new Set([40, 36, 32, 28, 24, 20, 16, 12, 8]);
      if (leaves === 0 && (bed.ring === 'D' || bed.ring === 'BULL')) {
        throwDartTo(x, y, { kind: bed.ring });
        completeChallenge(true, `Checkout saved!`, [{ text: `Checked out ${rem}!`, kind: 'ok' }]);
      } else if (goodDoubles.has(leaves) && (bed.ring === 'S' || bed.ring === 'T')) {
        throwDartTo(x, y, { kind: bed.ring });
        completeChallenge(true, `Clean save! ${bed.code} leaves D${leaves / 2} (${leaves}) when you return!`,
          [{ text: `${bed.code} -> D${leaves / 2} (${leaves})`, kind: 'ok' }, '"When I return!"']);
      } else {
        throwDartTo(x, y, { kind: bed.ring, wireTink: true });
        completeChallenge(false, `${bed.code} leaves ${leaves}. Aim to leave a clean double (D20/D18/D16/D10/D8)!`);
      }
    }
    return;
  }

  // 4b. 5-Treble Danger Audit (Level 6 — 101-109 T20..T16 splash-trap & dead-leave audit)
  if (ch.kind === 'board_audit') {
    const it = ch.item;
    if (it.traps && it.traps[bed.code]) {
      const tr = it.traps[bed.code];
      const dp = bedToXY(tr.drift);
      throwDartTo(dp.x, dp.y, { kind: tr.drift[0], wireTink: true });
      if (!state.inTrial) applyChallengeHint(false);
      renderChalkboard({
        header: 'AUDIT TRAP!',
        big: it.score - bedValue(tr.drift),
        sub: `${bed.code} drifted -> ${tr.drift}`,
        lines: [{ text: tr.why, kind: 'warn' }],
      });
      completeChallenge(false, tr.why);
      return;
    }
    if (it.winners.includes(bed.code)) {
      throwDartTo(x, y, { kind: bed.ring });
      state.dartsLeft = 2;
      const isBest = bed.code === it.best;
      if (isBest && !state.ghostMode) {
        mastery.data.xp = (mastery.data.xp || 0) + 10;
        mastery.save();
        spawnCallout(`BEST AUDIT: ${bed.code} ✓ +10`, { x, y: y + 0.24, style: 'gold' });
      }
      completeChallenge(true, `${isBest ? 'Textbook best opener!' : 'Safe opener!'} ${it.cue}`, [
        { text: `${it.score}: ${bed.code} passes 5-Treble Audit!`, kind: 'ok' },
        it.cue,
      ]);
    } else {
      throwDartTo(x, y, { kind: bed.ring, wireTink: true });
      if (!state.inTrial) applyChallengeHint(false);
      completeChallenge(false, `${bed.code} isn't a top trap-free opener on ${it.score}. ${it.cue}`);
    }
    return;
  }

  // 4c. "170 Down" Timed Walk-Down Gauntlet (Level 6 — 170 -> 130 skipping bogeys!)
  if (ch.kind === 'gauntlet170') {
    const stp = ch.step;
    if (ch.phase === 'open') {
      if (stp.traps && stp.traps[bed.code]) {
        const tr = stp.traps[bed.code];
        const dp = bedToXY(tr.drift);
        throwDartTo(dp.x, dp.y, { kind: tr.drift[0], wireTink: true });
        state.gauntlet170Streak = 0;
        if (!state.inTrial) applyChallengeHint(false);
        renderChalkboard({
          header: 'SPLASH TRAP!', big: ch.score - bedValue(tr.drift),
          sub: `${bed.code} drifted -> ${tr.drift}`,
          lines: [{ text: tr.why, kind: 'warn' }],
        });
        completeChallenge(false, tr.why);
        return;
      }
      const remAfter = ch.score - bed.value;
      const isOptimalOpen = stp.validOpeners.includes(bed.code);
      const isValidAltOpen = !isOptimalOpen
        && (bed.ring === 'T' || bed.ring === 'BULL' || bed.ring === '25' || bed.ring === 'D')
        && remAfter >= 2 && isCheckoutable2Dart(remAfter);
      if (isOptimalOpen || isValidAltOpen) {
        throwDartTo(x, y, { kind: bed.ring });
        const after = stp.resolveAfterOpener(bed.code);
        ch.afterOpen = after;
        ch.phase = 'dart2';
        state.remainingScore = after.rem1;
        state.dartsLeft = 2;
        if (isValidAltOpen) {
          ch.altTradeoff = explainAltRouteTradeoff({
            score: ch.score,
            chosenBed: bed,
            proRoute: [stp.primary],
            proCue: stp.cue,
            favDouble: state.favDouble,
            mode: 'tonplus',
          });
        }
        clearGroup(overlayGroup);
        elScoreBig.textContent = String(after.rem1);
        setBridgeBadge(after.fdi || null);
        const fNote = bed.code === 'T20' ? `+40 -> ${after.rem1}` : bed.code === 'T19' ? `+43 -> ${after.rem1}` : `${bed.code} -> ${after.rem1}`;
        const altNote = isValidAltOpen ? ` (Valid alt · pro opener: ${stp.primary})` : '';
        elPromptTask.textContent = `${fNote} — ${actionVerb().toLowerCase()} Dart 2 on ${after.rem1}!`;
        renderChalkboard({
          header: `170 DOWN · #${stp.index + 1}/34`,
          big: after.rem1,
          sub: `${ch.score} -> ${bed.code} = ${after.rem1}`,
          lines: [
            isValidAltOpen ? `Alt opener accepted (pro: ${stp.primary})` : (after.fdi ? `${after.fdi.decade} FDI · Rule of ${after.fdi.sum}` : `2-Dart Finish on ${after.rem1}`),
            `Route: ${after.route2.join(' -> ')} (or any clean 2-dart finish)`,
          ],
        });
        setFeedback(`${bed.code} hits! ${fNote}${altNote} — finish ${after.rem1} in 2 darts!`, 'ok');
        updateHudStats();
      } else {
        throwDartTo(x, y, { kind: bed.ring, wireTink: true });
        state.gauntlet170Streak = 0;
        if (!state.inTrial) applyChallengeHint(false);
        completeChallenge(false, `Check your opening treble on ${ch.score}. ${stp.cue}`);
      }
      return;
    }
    if (ch.phase === 'dart2' && ch.afterOpen) {
      const rem = state.remainingScore;
      const leaves = rem - bed.value;
      const validSecond = (leaves === 50) || (leaves >= 2 && leaves <= 40 && leaves % 2 === 0);
      if (validSecond) {
        throwDartTo(x, y, { kind: bed.ring });
        // Keep Miss Rule aligned with whichever valid 2nd dart the player actually picked
        const origRoute2 = ch.afterOpen.route2.slice();
        if (bed.code !== origRoute2[0]) {
          if (!ch.altTradeoff) {
            ch.altTradeoff = explainAltRouteTradeoff({
              score: rem,
              chosenBed: bed,
              proRoute: origRoute2,
              favDouble: state.favDouble,
              mode: 'g44',
            });
          }
          const mLabel = bed.code === 'BULL' ? '25' : bed.code[0] === 'T' ? ('S' + bed.code.slice(1)) : bed.code;
          const mVal = bedValue(mLabel);
          ch.afterOpen = {
            ...ch.afterOpen,
            route2: [bed.code, leaves === 50 ? 'BULL' : 'D' + (leaves / 2)],
            miss2Label: mLabel,
            miss2Val: mVal,
            miss2Rem: rem - mVal,
          };
        }
        state.remainingScore = leaves;
        state.dartsLeft = 1;
        ch.phase = 'dart3';
        clearGroup(overlayGroup);
        const targetOut = leaves === 50 ? 'BULL' : 'D' + (leaves / 2);
        elScoreBig.textContent = String(leaves);
        elPromptTask.textContent = `${bed.code} hits! Finish ${ch.score} on ${targetOut}!`;
        renderChalkboard({
          header: `170 DOWN · #${stp.index + 1}/34`,
          big: leaves,
          sub: `1 dart left -> ${targetOut}`,
          lines: [`Nail ${targetOut}, then call the Miss Rule!`],
        });
        setFeedback(`${bed.code} leaves ${targetOut} (${leaves})!`, 'ok');
        updateHudStats();
      } else {
        throwDartTo(x, y, { kind: bed.ring, wireTink: true });
        state.gauntlet170Streak = 0;
        completeChallenge(false, `${bed.code} leaves ${leaves} (not a 1-dart finish)! Route: ${ch.afterOpen.route2.join(' -> ')}.`);
      }
      return;
    }
    if (ch.phase === 'dart3' && ch.afterOpen) {
      const targetOut = state.remainingScore === 50 ? 'BULL' : 'D' + (state.remainingScore / 2);
      if (bed.code === targetOut) {
        throwDartTo(x, y, { kind: targetOut === 'BULL' ? 'BULL' : 'D' });
        state.dartsLeft = 0;
        ch.phase = 'miss_check';
        ch.chalkSpeedMs = 8000;
        state.numInput = '';
        renderNumpadDisplay();
        state.challengeStartMs = performance.now();
        state.bellChimed = false;
        const a = ch.afterOpen;
        elPromptSub.textContent = `170 Down · Miss Rule Check`;
        elScoreBig.textContent = `${a.rem1} - ${a.miss2Label}`;
        elPromptTask.textContent = `Checkout ${ch.score}! Quick: if Dart 2 slipped into ${a.miss2Label}, what's left?`;
        showNumpad(true);
        renderChalkboard({
          header: '170 DOWN · MISS RULE',
          big: '?',
          sub: `${a.rem1} - ${a.miss2Label} = ?`,
          lines: [`Dart 2 (${a.route2[0]}) slipped into ${a.miss2Label} (${a.miss2Val}) — call what's left!`],
        });
        setFeedback(`Checkout ${ch.score} ✓! Now call the Miss Rule: ${a.rem1} - ${a.miss2Label} = ?`, 'cue');
      } else {
        throwDartTo(x, y, { kind: bed.ring, wireTink: true });
        state.gauntlet170Streak = 0;
        completeChallenge(false, `Need ${targetOut} (${state.remainingScore}) to check out ${ch.score}!`);
      }
      return;
    }
    return;
  }

  // 5. Ton-Plus (Level 6 — 101-170, Live 25/30/35 FDI Bridges & Splash Traps)
  if (ch.kind === 'tonplus') {
    const it = ch.item;
    const tier = state.inTrial ? 3 : state.hintMode === 'always' ? 1 : state.hintMode === 'blind' ? 3 : mastery.tier(it.id, ch.speedMs || 4400);
    if (state.stepIndex === 0) {
      if (it.traps && it.traps[bed.code]) {
        const tr = it.traps[bed.code];
        const dp = bedToXY(tr.drift);
        throwDartTo(dp.x, dp.y, { kind: tr.drift[0], wireTink: true });
        if (!state.inTrial) applyChallengeHint(false);
        renderChalkboard({
          header: 'SPLASH TRAP!', big: it.score - bedValue(tr.drift),
          sub: `${bed.code} drifted -> ${tr.drift}`,
          lines: [{ text: tr.why, kind: 'warn' }],
        });
        completeChallenge(false, tr.why);
        return;
      }
      const remAfter = it.score - bed.value;
      const isOptimalOpen = it.open.includes(bed.code);
      const isValidAltOpen = !isOptimalOpen
        && (bed.ring === 'T' || bed.ring === 'BULL' || bed.ring === '25' || bed.ring === 'D')
        && remAfter >= 2 && isCheckoutable2Dart(remAfter);
      if (isOptimalOpen || isValidAltOpen) {
        throwDartTo(x, y, { kind: bed.ring });
        state.remainingScore -= bed.value;
        state.dartsLeft = 2;
        state.stepIndex = 1;
        ch.openedWith = bed.code;
        ch.afterDart1Score = state.remainingScore;
        if (isValidAltOpen) {
          ch.altTradeoff = explainAltRouteTradeoff({
            score: it.score,
            chosenBed: bed,
            proRoute: [it.open[0]],
            proCue: it.cue,
            favDouble: state.favDouble,
            mode: 'tonplus',
          });
        }
        clearGroup(overlayGroup);

        const fdi = getFdiRule(state.remainingScore);
        ch.activeFdi = fdi;
        setBridgeBadge(fdi);
        elScoreBig.textContent = String(state.remainingScore);

        const formulaNote = bed.code === 'T20' ? `Rule of 40 (+40) -> ${state.remainingScore}`
          : bed.code === 'T19' ? `Rule of 43 (+43) -> ${state.remainingScore}`
          : `${bed.code} leaves ${state.remainingScore}`;
        const altTip = isValidAltOpen ? ` (Valid alt · pro opener: ${it.open[0]})` : '';

        if (fdi) {
          const bridgeLine = `${it.score} -> ${bed.code} = ${state.remainingScore}`;
          elPromptTask.textContent = tier === 1
            ? `${fdi.decade} FDI (Rule of ${fdi.sum}): ${actionVerb()} ${fdi.treble}, then ${fdi.tNum} + D(?) = ${fdi.sum}`
            : `${formulaNote} -> ${fdi.decade} FDI (Rule of ${fdi.sum}) — ${actionVerb().toLowerCase()} Dart 2!`;
          renderChalkboard({
            header: `BRIDGE: RULE OF ${fdi.sum}`, big: state.remainingScore, sub: bridgeLine,
            lines: tier === 1
              ? [`${fdi.decade} FDI: Open ${fdi.treble}`, `Solve ${fdi.tNum} + D(?) = ${fdi.sum} for +10 Bonus XP!`]
              : [`${fdi.decade} FDI · Rule of ${fdi.sum}`, isValidAltOpen ? `Alt opener accepted (pro: ${it.open[0]})` : 'Snap the FDI route for +10 Bonus XP!'],
          });
          setFeedback(`${bridgeLine} — ${fdi.decade} FDI (Rule of ${fdi.sum})!${altTip}`, 'cue');
          if (tier === 1) {
            showBoardOverlays({
              highlights: [{ code: fdi.treble, color: 0xf3cc7d, opacity: 0.48 }],
              ...buildFdiNumberOverlays(fdi, { showT: true, showD: true, link: true }),
            });
          }
        } else {
          elPromptTask.textContent = `${formulaNote} — ${actionVerb().toLowerCase()} Dart 2!`;
          renderChalkboard({
            header: 'TON-PLUS',
            big: state.remainingScore,
            sub: formulaNote,
            lines: [isValidAltOpen ? `Valid alt route! (Pro opener: ${it.open[0]})` : (tier === 1 ? it.cue : 'Finish the Golden 44!')],
          });
          setFeedback(`${bed.code} hits! ${formulaNote}${altTip}`, 'cue');
        }
        updateHudStats();
      } else {
        throwDartTo(x, y, { kind: bed.ring, wireTink: true });
        if (!state.inTrial) applyChallengeHint(false);
        const remMsg = !isCheckoutable2Dart(remAfter) ? ` (${bed.code} leaves ${remAfter}, not a 2-dart finish!)` : '';
        completeChallenge(false, `Check your opening treble on ${it.score}${remMsg}. ${it.cue}`);
      }
    } else if (state.stepIndex === 1) {
      if (ch.recoveryMode === 'odd_setup') {
        const rem = state.remainingScore;
        const left = rem - bed.value;
        if (bed.ring === 'S' && left >= 2 && left <= 40 && left % 2 === 0) {
          throwDartTo(x, y, { kind: 'S' });
          state.dartsLeft = 0;
          const leftD = 'D' + (left / 2);
          completeChallenge(true, `Leave saved! ${it.score} route ✓ + ${bed.code} leaves ${leftD} (${left}) for next visit!`, [
            { text: `${it.score} ROUTE ✓ · SAVED ${leftD}`, kind: 'ok' },
            'Smart Dart-3 pub recovery!',
          ]);
        } else {
          throwDartTo(x, y, { kind: bed.ring, wireTink: true });
          const needParity = rem % 2 === 1 ? 'an ODD single' : 'an EVEN single';
          completeChallenge(false, `${bed.code} leaves ${left} — click ${needParity} smaller than ${rem} to leave a clean even double!`);
        }
        return;
      }
      if (ch.recoveryMode === 'live_double') {
        const targetOut = state.remainingScore === 50 ? 'BULL' : 'D' + (state.remainingScore / 2);
        if (bed.code === targetOut) {
          const finishRecoveryTonPlus = (pinnedCode = null) => {
            state.dartsLeft = 0;
            audio.playApplause();
            const throwNote = pinnedCode ? ` · 🎯 Pinned ${pinnedCode}!` : '';
            completeChallenge(true, `SAVED ON DART 3! Ton-Plus ${it.score} out on ${pinnedCode || targetOut}!${throwNote}`,
              [{ text: `${it.score} SAVED ON DART 3!`, kind: 'ok' }, `${ch.openedWith} -> ${pinnedCode || targetOut}`]);
          };
          if (state.matchFinishThrow && !state.ghostMode && !state.inTrial && !state.dailyRun && !ch.isIntroDemo) {
            startAimGauge('finish', bed, { x, y }, {
              onDone: (res, usedBreath, dropXY) => processFinishThrowOutcome(ch, res, usedBreath, dropXY, {
                routeLabel: `Ton-Plus ${it.score}`,
                onPinned: () => finishRecoveryTonPlus(res.landedCode),
              }),
            });
          } else {
            throwDartTo(x, y, { kind: targetOut === 'BULL' ? 'BULL' : 'D' });
            finishRecoveryTonPlus(null);
          }
        } else {
          throwDartTo(x, y, { kind: bed.ring, wireTink: true });
          completeChallenge(false, `Not ${bed.code}! Need ${targetOut} (${state.remainingScore}) on Dart 3 to save ${it.score}!`);
        }
        return;
      }
      const rem = state.remainingScore;
      const leaves = rem - bed.value;
      const instantTwoDartOut = leaves === 0 && (bed.ring === 'D' || bed.ring === 'BULL');
      if (instantTwoDartOut) {
        const finishTwoDartTonPlus = (pinnedCode = null) => {
          state.dartsLeft = 0;
          audio.playApplause();
          const throwNote = pinnedCode ? ` · 🎯 Pinned ${pinnedCode}!` : '';
          completeChallenge(true, `2-DART TON-PLUS ${it.score}! (${ch.openedWith} ${pinnedCode || bed.code})${throwNote}`,
            [{ text: `${it.score} OUT IN 2 DARTS!`, kind: 'ok' }, `${ch.openedWith} -> ${pinnedCode || bed.code}`]);
        };
        if (state.matchFinishThrow && !state.ghostMode && !state.inTrial && !state.dailyRun && !ch.isIntroDemo) {
          startAimGauge('finish', bed, { x, y }, {
            onDone: (res, usedBreath, dropXY) => processFinishThrowOutcome(ch, res, usedBreath, dropXY, {
              routeLabel: `Ton-Plus ${it.score}`,
              onPinned: () => finishTwoDartTonPlus(res.landedCode),
            }),
          });
        } else {
          throwDartTo(x, y, { kind: bed.ring === 'BULL' ? 'BULL' : 'D' });
          finishTwoDartTonPlus(null);
        }
        return;
      }
      const validSecond = (leaves === 50) || (leaves >= 2 && leaves <= 40 && leaves % 2 === 0);
      if (validSecond) {
        throwDartTo(x, y, { kind: bed.ring });
        state.remainingScore = leaves;
        state.dartsLeft = 1;
        state.stepIndex = 2;
        ch.dart2Code = bed.code;
        clearGroup(overlayGroup);

        const fdi = ch.activeFdi;
        const usedFdiTreble = !!(fdi && bed.code === fdi.treble);
        ch.usedFdiTreble = usedFdiTreble;
        if (!ch.altTradeoff) {
          const gRem = G44_BY_SCORE[rem];
          const primary2 = gRem ? gRem.route[0] : (fdi ? fdi.treble : null);
          if (primary2 && bed.code !== primary2) {
            ch.altTradeoff = explainAltRouteTradeoff({
              score: rem,
              chosenBed: bed,
              proRoute: gRem ? gRem.route : [fdi.treble, fdi.dbl],
              proCue: gRem ? gRem.cue : '',
              favDouble: state.favDouble,
              mode: 'g44',
            });
          }
        }

        if (usedFdiTreble) {
          elScoreBig.textContent = String(ch.afterDart1Score);
          showBoardOverlays(buildFdiNumberOverlays(fdi, { showT: true, showD: tier === 1, link: tier === 1 }));
          const compTip = fdi.comp10 !== undefined ? ` (or 10-${ch.afterDart1Score % 10}=${fdi.comp10})` : '';
          elPromptTask.textContent = tier === 1
            ? `${bed.code} hits! Solve ${fdi.tNum} + D(?) = ${fdi.sum}`
            : `${bed.code} hits! Finish ${it.score} (Rule of ${fdi.sum} — no peek!)`;
          renderChalkboard({
            header: `RULE OF ${fdi.sum} FINISH`, big: ch.afterDart1Score,
            sub: `${ch.openedWith} -> ${bed.code} embedded`,
            lines: tier === 1
              ? [`${fdi.tNum} + D(?) = ${fdi.sum}${compTip}`, 'No division peek — hit the double!']
              : [`${it.score} on the wire!`, `Use Rule of ${fdi.sum} for Dart 3!`],
          });
          setFeedback(tier === 1
            ? `${bed.code} hits! Solve ${fdi.tNum} + D(?) = ${fdi.sum}${compTip}`
            : `${bed.code} hits! Hit Dart 3 using Rule of ${fdi.sum} (no peek!)`, 'cue');
        } else {
          elScoreBig.textContent = String(leaves);
          elPromptTask.textContent = `Dart 3 for ${it.score} — finish ${leaves} on the double!`;
          renderChalkboard({
            header: 'TON-PLUS DART 3', big: leaves, sub: `${ch.openedWith} + ${bed.code}`,
            lines: [fdi ? `Alt route! (FDI bridge was ${fdi.treble} + D(?) = ${fdi.sum})` : 'Finish on the double!'],
          });
        }
        updateHudStats();
      } else {
        throwDartTo(x, y, { kind: bed.ring, wireTink: true });
        completeChallenge(false, `${bed.code} leaves ${leaves} (not a 1-dart out!). Try a Golden 44 finish on ${rem}!`);
      }
    } else {
      const outBed = state.remainingScore === 50 ? 'BULL' : 'D' + (state.remainingScore / 2);
      if (bed.code === outBed) {
        const finishTonPlusPinned = (pinnedCode = null) => {
          state.dartsLeft = 0;
          audio.playApplause();
          const fdi = ch.activeFdi;
          const throwNote = pinnedCode ? ` · 🎯 Pinned ${pinnedCode}!` : '';
          if (ch.usedFdiTreble && fdi) {
            if (!state.ghostMode) { mastery.data.xp = (mastery.data.xp || 0) + 10; mastery.save(); }
            const sumEq = `${fdi.treble} + ${fdi.dbl} = ${fdi.sum} ✓`;
            const bridgeSummary = `${it.score} -> ${ch.openedWith} = ${ch.afterDart1Score} -> ${sumEq}`;
            completeChallenge(true, `TON-PLUS ${it.score}! ${sumEq}${throwNote} (+10 FDI Bridge Bonus!)`,
              [{ text: `${it.score} CHECKED OUT!`, kind: 'ok' }, { text: bridgeSummary, kind: 'ok' }, '+10 FDI Bridge Bonus XP!']);
          } else if (fdi) {
            completeChallenge(true, `TON-PLUS ${it.score}!${throwNote} (Tip: ${ch.afterDart1Score} also has Rule of ${fdi.sum}: ${fdi.treble} + ${fdi.dbl} = ${fdi.sum})`,
              [{ text: `${it.score} OUT (${ch.openedWith} ${ch.dart2Code} ${outBed})`, kind: 'ok' }, `FDI Bridge alt: ${fdi.treble} + ${fdi.dbl} = ${fdi.sum}`]);
          } else {
            completeChallenge(true, `TON-PLUS ${it.score} CHECKOUT!${throwNote} ${it.cue}`, [{ text: `${it.score} OUT!`, kind: 'ok' }, it.cue]);
          }
        };
        if (state.matchFinishThrow && !state.ghostMode && !state.inTrial && !state.dailyRun && !ch.isIntroDemo) {
          startAimGauge('finish', bed, { x, y }, {
            onDone: (res, usedBreath, dropXY) => processFinishThrowOutcome(ch, res, usedBreath, dropXY, {
              routeLabel: `Ton-Plus ${it.score}`,
              onPinned: () => finishTonPlusPinned(res.landedCode),
            }),
          });
        } else {
          throwDartTo(x, y, { kind: outBed === 'BULL' ? 'BULL' : 'D' });
          finishTonPlusPinned(null);
        }
      } else {
        throwDartTo(x, y, { kind: bed.ring, wireTink: true });
        const fdi = ch.activeFdi;
        const tip = ch.usedFdiTreble && fdi
          ? `Solve ${fdi.tNum} + D(?) = ${fdi.sum}! (Tap Cue [H] for help)`
          : `Need ${outBed} (${state.remainingScore}) to take out ${it.score}!`;
        completeChallenge(false, `Not ${bed.code}! ${tip}`);
      }
    }
    return;
  }

  // 6. Bogey Dodger (Level 6 — 220s/260s/300s Teen Cover + 228/268/308 center trap)
  if (ch.kind === 'bogey') {
    const it = ch.item;
    if (bed.code === it.cover) {
      throwDartTo(x, y, { kind: 'S' });
      state.dartsLeft = 0;
      completeChallenge(true, `Textbook Teen Cover! ${bed.code} leaves exact ${it.targetLeave}!`,
        [{ text: `${it.rem} - ${bed.value} = ${it.targetLeave}!`, kind: 'ok' }, it.cue]);
    } else if (bed.code === '25' || bed.code === 'BULL') {
      if (!it.centerOk) {
        const p25 = bedToXY('25');
        throwDartTo(p25.x, p25.y, { kind: '25', wireTink: true });
        if (!state.inTrial) applyChallengeHint(false);
        renderChalkboard({ header: 'BOGEY TRAP!', big: '163', sub: '25 left BOGEY 163!',
          lines: [{ text: 'NEVER throw center-board on 228, 268 or 308 — 25 leaves bogey 163!', kind: 'warn' }] });
        completeChallenge(false, `Trap! Hitting 25 on ${it.rem} leaves BOGEY 163! Throw ${it.cover} -> 170!`);
      } else {
        throwDartTo(x, y, { kind: bed.ring });
        state.dartsLeft = 0;
        const lv = it.rem - bed.value;
        completeChallenge(true, `Safe center-board cover (${lv} left)! Teen Cover ${it.cover} leaves ${it.targetLeave}.`,
          [{ text: `${bed.code} leaves ${lv} (safe!)`, kind: 'ok' }, it.cue]);
      }
    } else {
      const lv = it.rem - bed.value;
      throwDartTo(x, y, { kind: bed.ring, wireTink: true });
      if (!state.inTrial) applyChallengeHint(false);
      if (BOGEY_NUMBERS.has(lv)) {
        renderChalkboard({ header: 'BOGEY LEFT!', big: lv, sub: `${lv} is uncheckoutable!`, lines: [{ text: it.cue, kind: 'warn' }] });
        completeChallenge(false, `Ouch! ${bed.code} leaves BOGEY ${lv}! ${it.cue}`);
      } else {
        completeChallenge(false, `${bed.code} leaves ${lv}. Use the Teen Cover Shot: ${it.cover} -> ${it.targetLeave}!`);
      }
    }
  }
}

function submitNumericAnswer(rawStr, opts = {}) {
  clearNumpadTimers();
  if (state.kevDemoActive && state.kevDemo && state.kevDemo.inPractice && state.kevDemo.demo?.practice?.mode === 'numpad') {
    handleKevDemoNumSubmit(rawStr);
    return;
  }
  if (state.tutorialActive && state.tutorialStep && state.tutorialStep.mode === 'numpad') {
    handleTutorialNumSubmit(rawStr);
    return;
  }
  const ch = state.challenge;
  if (!ch || state.busy) return;
  const val = parseInt(rawStr, 10);
  if (Number.isNaN(val)) return;

  if (ch.kind === 'chalker') {
    handleChalkerNumericSubmit(val, opts);
    return;
  }

  if (ch.kind === 'double_val' || ch.kind === 'treble_val') {
    if (val === ch.val) {
      recordMathFlowStep(ch, { isFinal: true, silent: true });
      showNumpad(false);
      completeChallenge(true, `Instant! ${ch.cue}`, [{ text: ch.cue, kind: 'ok' }]);
    } else {
      ch.mathWrongCount = (ch.mathWrongCount || 0) + 1;
      if (!state.inTrial) applyChallengeHint(false);
      flashNumpadDelta(val, ch.val);
      completeChallenge(false, `${val} isn't right (off by ${Math.abs(val - ch.val)}) — ${ch.cue}`);
    }
    return;
  }

  if (ch.kind === 'miss_rule' && ch.item) {
    const it = ch.item;
    if (val === it.answer) {
      recordMathFlowStep(ch, { isFinal: true });
      showNumpad(false);
      setMethodBadge(null);
      elScoreBig.textContent = String(it.answer);
      completeChallenge(true, `Miss Rule nailed! ${it.score} − ${it.landed} = ${it.answer} · ${it.cue}`, [
        { text: `${it.score} − ${it.landed} = ${it.answer} ✓`, kind: 'ok' },
        it.cue,
      ]);
    } else {
      ch.mathWrongCount = (ch.mathWrongCount || 0) + 1;
      if (!state.inTrial) applyChallengeHint(false);
      flashNumpadDelta(val, it.answer);
      completeChallenge(false, `Off by ${Math.abs(val - it.answer)}! ${it.cue}`);
    }
    return;
  }

  if (ch.missPrompt) {
    if (val === ch.missAns) {
      recordMathFlowStep(ch, { isFinal: true, silent: true });
      showNumpad(false);
      ch.missPrompt = false;
      completeChallenge(true, `Locked in! ${ch.item.score} (${ch.item.route.join(' ')}) · Miss -> ${ch.missAns}`,
        [{ text: `${ch.item.score} + Miss ${ch.missAns}`, kind: 'ok' }, ch.item.cue]);
    } else {
      ch.mathWrongCount = (ch.mathWrongCount || 0) + 1;
      flashNumpadDelta(val, ch.missAns);
      completeChallenge(false, `Off by ${Math.abs(val - ch.missAns)}! Check: ${ch.item.score} - ${bedValue('S' + ch.item.route[0].slice(1))} = ${ch.missAns}`);
    }
    return;
  }

  if (ch.kind === 'gauntlet170' && ch.phase === 'miss_check' && ch.afterOpen) {
    const a = ch.afterOpen;
    if (val === a.miss2Rem) {
      recordMathFlowStep(ch, { isFinal: true, silent: true });
      showNumpad(false);
      state.gauntlet170Streak = (state.gauntlet170Streak || 0) + 1;
      const clearedNum = state.gauntlet170Idx + 1;
      state.gauntlet170Idx = (state.gauntlet170Idx + 1) % GAUNTLET_170_SCORES.length;
      if (state.gauntlet170Streak > (mastery.data.gauntlet170Best || 0)) {
        mastery.data.gauntlet170Best = state.gauntlet170Streak;
      }
      if (!state.ghostMode && state.gauntlet170Streak % 5 === 0) {
        mastery.data.xp = (mastery.data.xp || 0) + 20;
        spawnCallout(`🔥 170 DOWN ×${state.gauntlet170Streak}! +20 XP`, { x: 0, y: 0.44, style: 'gold' });
      }
      mastery.save();
      const lapDone = state.gauntlet170Idx === 0;
      completeChallenge(true,
        lapDone
          ? `CLEAN SWEEP! All 34 finishes 170→130 conquered! (${ch.score}: ${a.openBed} ${a.route2.join(' ')} · Miss ${a.miss2Rem})`
          : `170 Down #${clearedNum}/34 ✓ (${ch.score}: ${a.openBed} ${a.route2.join(' ')} · Miss -> ${a.miss2Rem})`,
        [{ text: `${ch.score}: ${a.openBed} → ${a.route2.join(' → ')}`, kind: 'ok' }, `Miss Rule: ${a.rem1} - ${a.miss2Val} = ${a.miss2Rem}`]);
    } else {
      ch.mathWrongCount = (ch.mathWrongCount || 0) + 1;
      state.gauntlet170Streak = 0;
      flashNumpadDelta(val, a.miss2Rem);
      completeChallenge(false, `Off by ${Math.abs(val - a.miss2Rem)}! Miss Rule: ${a.rem1} - ${a.miss2Val} (${a.miss2Label}) = ${a.miss2Rem}!`);
    }
    return;
  }

  if (ch.kind === 'marking') {
    const it = ch.item;
    // PART 2 · 2-Step Guided Check: Step 1 (Anchor Pair) -> Step 2 (Count On + 3rd Dart)!
    if (ch.twoStep && ch.markingStep === 'pair' && ch.pairInfo) {
      const pair = ch.pairInfo;
      if (val === pair.pairSum) {
        audio.playChalk();
        audio.playBell('ok');
        triggerHaptic(18);
        spawnCallout(`${pair.pairLabel} = ${pair.pairSum} ✓`, { center: true, style: 'gold' });
        ch.markingStep = 'total';
        state.numInput = '';
        state.challengeStartMs = performance.now();
        state.bellChimed = false;
        setMethodBadge(`PART 2 · STEP 2/2: ${pair.pairSum} + ${pair.thirdDart}`, 'fdi-60');
        elPromptSub.textContent = `${state.inIntroDemo ? 'Chalk-Talk' : 'Level 3 · Part 2'} · 3 Darts (Step 2/2: Count On!)`;
        elScoreBig.textContent = `${pair.pairSum} + ${pair.thirdVal}`;
        elPromptTask.textContent = `Step 2/2: Count on from ${pair.pairSum}! Add ${pair.thirdDart} (${pair.pairSum} + ${pair.thirdVal} = ?)!`;
        if (ch.dartCoords && ch.dartCoords.length === 3) {
          const rings = ch.dartCoords.map((dc, idx) => ({
            x: dc.x, y: dc.y, color: idx === pair.oddIdx ? 0x7ae09f : 0xcfa95c,
          }));
          showBoardOverlays({ groupRings: rings });
        }
        renderChalkboard({
          header: 'PART 2 · ANCHOR + 3RD DART',
          big: `${pair.pairSum} + ${pair.thirdVal} = ?`,
          sub: `Anchor locked! Now add the 3rd dart (${pair.thirdDart})!`,
          chalkSteps: [
            { badge: '✓', text: `① ${pair.pairLabel}  =  ${pair.pairSum}`, state: 'done' },
            { badge: '②', text: `Count on:  ${pair.pairSum} + ${pair.thirdDart} (${pair.thirdVal})  =  ?`, state: 'active' },
          ],
          footer: 'Step 2: Call the 3-dart total!',
        });
        setFeedback(`Anchor locked! ${pair.pairLabel} = ${pair.pairSum} ✓ — now count on + ${pair.thirdDart} (${pair.thirdVal})!`, 'ok');
        renderNumpadDisplay();
        syncChalkAssistUI();
        return;
      }
      // Gentle retry on Step 1 (Anchor Pair) so the player locks the pair before advancing!
      ch.mathWrongCount = (ch.mathWrongCount || 0) + 1;
      audio.playWireTink(false);
      triggerHaptic([16, 24, 12]);
      flashNumpadDelta(val, pair.pairSum);
      const dA = pair.pairDarts[0], dB = pair.pairDarts[1];
      setFeedback(`Check the gold anchor pair first: ${dA} (${bedValue(dA)}) + ${dB} (${bedValue(dB)}) = ${pair.pairSum}! Type ${pair.pairSum} to lock it!`, 'warn');
      return;
    }
    if (val === it.total) {
      recordMathFlowStep(ch, { isFinal: true, silent: true });
      elScoreBig.textContent = String(it.total);
      showNumpad(false);
      setMethodBadge(null);
      applyChallengeHint(true);
      completeChallenge(true, `GAME ON! ${it.total} — ${it.cue}`, [{ text: `Called ${it.total}!`, kind: 'ok' }, it.cue]);
    } else {
      ch.mathWrongCount = (ch.mathWrongCount || 0) + 1;
      if (!state.inTrial) applyChallengeHint(false);
      flashNumpadDelta(val, it.total);
      completeChallenge(false, `Not ${val} (off by ${Math.abs(val - it.total)})! ${it.cue}`);
    }
    return;
  }

  if (ch.kind === 'sector_combo' && ch.phase === 'call') {
    if (val === ch.total) {
      recordMathFlowStep(ch, { isFinal: true, silent: true });
      elScoreBig.textContent = String(ch.total);
      showNumpad(false);
      applyChallengeHint(true);
      const hasTwist = ch.darts.some(d => d === 'MISS' || d === 'BULL' || d === '25' || d[0] === 'D');
      const hdrTag = ch.isSwitch ? `SWITCH ${ch.routeLabel}` : `TARGET ${ch.targetSector} COMBO`;
      completeChallenge(true, `${hdrTag}: ${ch.total}! ${ch.cue}`, [
        { text: `Called ${ch.total} (${ch.darts.join(' + ')})!`, kind: 'ok' },
        ch.cue,
      ]);
      if (ch.isSwitch && !state.ghostMode && Math.random() < 0.60) {
        trev.say("Lovely cover shooting, mate — high to low right across the board and counted it without breaking sweat! Proper league player stuff!", {
          speaker: 'trev', mood: 'cheer', holdMs: 2800, speak: true, clipId: 'trev_switch_champagne',
        });
      } else if (hasTwist && !state.ghostMode && Math.random() < 0.55) {
        trev.say("Proper pub visit that, mate — strays, doubles, wire misses and bullseyes all in the mix! Counted it like a seasoned East End marker!", {
          speaker: 'trev', mood: 'cheer', holdMs: 2800, speak: true, clipId: 'trev_sector_combos',
        });
      }
    } else {
      ch.mathWrongCount = (ch.mathWrongCount || 0) + 1;
      if (!state.inTrial) applyChallengeHint(false);
      flashNumpadDelta(val, ch.total);
      const breakdown = ch.darts.map(d => bedPretty(d)).join(' + ');
      completeChallenge(false, `Not ${val} (off by ${Math.abs(val - ch.total)})! Arrows: ${breakdown} — ${ch.cue}`);
    }
    return;
  }

  // Level 4 — 301 / 260 Chalk & Countdown (Step 1: Visit Total -> Step 2: 3-Part Chalkboard or Direct Subtract!)
  if (ch.kind === 'countdown301') {
    if (ch.phase === 'chalk_visit') {
      if (val === ch.visitTotal) {
        const s1 = recordMathFlowStep(ch, { isFinal: false });
        const fastSmallCalc = !state.ghostMode && !ch.usedMethodAssist && !state.usedHint && s1 && s1.lastStepRatio <= 0.45;
        ch.chalkChainBonusMs = fastSmallCalc ? 2500 : 0;
        if (fastSmallCalc) {
          mastery.data.xp = (mastery.data.xp || 0) + 10;
          mastery.save();
          spawnCallout('⚡ SMALL CALC! +10 XP', { x: 0, y: 0.44, style: 'gold' });
        }
        audio.playChalk();
        clearGroup(overlayGroup);
        clearVisitDartReadout();
        ch.phase = 'chalk_rem';
        ch.hopped = false;
        state.numInput = '';
        state.challengeStartMs = performance.now();
        state.bellChimed = false;
        const method = subtractionMethodInfo(ch.startScore, ch.visitTotal);
        ch.subMethod = method;
        const use3Part = Boolean(ch.guidedBridge3Part && !state.inTrial && state.hintMode !== 'blind' && method.chunk && method.chunk.canBridge100 && method.chunk.bridgeSteps);
        if (use3Part) {
          ch.bridgeSteps = method.chunk.bridgeSteps;
          ch.subPart = 0;
          const st0 = ch.bridgeSteps[0];
          setMethodBadge('3-PART SUBTRACT · PART 1/3', 'fdi-60');
          elPromptSub.textContent = `${ch.isIntroDemo ? 'Chalk-Talk' : 'Level 4 · Part 1'} · Subtract Part 1/3 (Carry-Over)`;
          elScoreBig.textContent = `100 − ${ch.visitTotal}`;
          elPromptTask.textContent = `Part 1/3: Scored ${ch.visitTotal} — how much is left to make 100? (100 − ${ch.visitTotal} = ?)`;
          renderNumpadDisplay();
          syncChalkAssistUI();
          draw301Slate({
            startOverride: ch.startScore,
            pending: { scored: ch.visitTotal, rem: '?' },
            footer: `PART 1/3: 100 − ${ch.visitTotal} = ?`,
            footer2: 'Find the carry-over to 100 first!',
          });
          setFeedback(`Visit = ${ch.visitTotal} ✓! Part 1/3: ${st0.prompt}`, 'ok');
        } else {
          ch.bridgeSteps = null;
          ch.subPart = 0;
          setMethodBadge(state.inTrial ? null : method.badge, 'fdi-70');
          elPromptSub.textContent = `${state.inTrial ? 'Pub Trial' : 'Level 4'} · Step 2: Subtract!`;
          elScoreBig.textContent = `${ch.startScore} - ${ch.visitTotal}`;
          elPromptTask.textContent = `Take ${ch.visitTotal} off ${ch.startScore} & press CALL!`;
          renderNumpadDisplay();
          syncChalkAssistUI();
          const isUnder50Sub = !state.inTrial && !state.ghostMode && ch.visitTotal > 0 && ch.visitTotal < 50 && (ch.visitTotal % 10 !== 0);
          const ceil10 = isUnder50Sub ? Math.ceil(ch.visitTotal / 10) * 10 : 0;
          const addBack10 = isUnder50Sub ? (ceil10 - ch.visitTotal) : 0;
          const subFooterHint = isUnder50Sub
            ? `Under 50 trick: −${ceil10}, then +${addBack10}!`
            : method.badge;
          draw301Slate({
            startOverride: ch.startScore,
            pending: { scored: ch.visitTotal, rem: '?' },
            footer: `${ch.startScore} - ${ch.visitTotal} = ?`,
            footer2: state.inTrial ? 'Call the new score!' : subFooterHint,
          });
          setFeedback(`${fastSmallCalc ? 'Chalk Chain (+2.5s momentum)! ' : ''}Visit = ${ch.visitTotal} ✓! Now take ${ch.visitTotal} off ${ch.startScore} (${subFooterHint})!`, 'ok');
          if (isUnder50Sub && !state.l4Under50TipShown) {
            state.l4Under50TipShown = true;
            trev.unlockCast('kev');
            trev.say(`Quick under-50 shortcut! Round ${ch.visitTotal} up to ${ceil10}: take ${ceil10} off ${ch.startScore}, then add ${addBack10} back!`, {
              speaker: 'kev', mood: 'cheer', holdMs: 4600, forceOpen: true, speak: false,
            });
          } else if (!state.ghostMode && !state.inTrial && !mastery.data.subTrickExplained && method.chunk && method.chunk.canHop && method.chunk.adjustVal > 0) {
            mastery.data.subTrickExplained = true;
            mastery.save();
            trev.unlockCast('kev');
            trev.say("Never borrow digits in your head! For big subtractions, work out what's left to 100, drop 100 off your score, then add the carry-over back!", {
              speaker: 'kev', mood: 'cheer', holdMs: 4600, forceOpen: true, speak: true, clipId: 'kev_lesson_l4',
            });
          }
        }
      } else {
        ch.mathWrongCount = (ch.mathWrongCount || 0) + 1;
        if (!state.inTrial) applyChallengeHint(false);
        flashNumpadDelta(val, ch.visitTotal);
        const breakdown = (ch.dartEntries && ch.dartEntries.length)
          ? ch.dartEntries.map(e => e.ignoredNotIn ? `${e.code}(not in·0)` : `${e.code}(${e.scored})`).join(' + ')
          : ch.darts.map(d => `${d}(${bedValue(d)})`).join(' + ');
        elPromptTask.textContent = `Try again: ${breakdown} — enter total & CALL!`;
        completeChallenge(false, `Visit isn't ${val} (off by ${Math.abs(val - ch.visitTotal)})! Add: ${breakdown}`);
      }
      return;
    }
    if (ch.phase === 'chalk_rem') {
      // Guided 3-Part Bridge-to-100 Subtraction (Part 1 Carry-Over -> Part 2 Drop 100 -> Part 3 Add Carry-Over!)
      if (ch.bridgeSteps && ch.bridgeSteps.length === 3 && (ch.subPart || 0) < 2) {
        const sp = ch.subPart || 0;
        const curSt = ch.bridgeSteps[sp];
        if (val === curSt.expected) {
          audio.playChalk();
          audio.playBell('ok');
          triggerHaptic(18);
          spawnCallout(sp === 0 ? `CARRY-OVER = ${val} ✓` : `DROP 100 → ${val} ✓`, { center: true, style: 'gold' });
          ch.subPart = sp + 1;
          const nextSt = ch.bridgeSteps[ch.subPart];
          state.numInput = '';
          state.challengeStartMs = performance.now();
          state.bellChimed = false;
          setMethodBadge(`3-PART SUBTRACT · PART ${nextSt.part}/3`, nextSt.part === 2 ? 'fdi-70' : 'fdi-60');
          elPromptSub.textContent = `${ch.isIntroDemo ? 'Chalk-Talk' : 'Level 4 · Part 1'} · Subtract Part ${nextSt.part}/3 (${nextSt.title})`;
          elScoreBig.textContent = nextSt.eq.replace(/\s*=$/, '');
          elPromptTask.textContent = `Part ${nextSt.part}/3: ${nextSt.prompt} (${nextSt.eq} ?)`;
          renderNumpadDisplay();
          syncChalkAssistUI();
          draw301Slate({
            startOverride: ch.startScore,
            pending: { scored: ch.visitTotal, rem: '?' },
            footer: `PART ${nextSt.part}/3: ${nextSt.eq} ?`,
            footer2: curSt.chalkDone,
          });
          setFeedback(`${curSt.chalkDone} — Now Part ${nextSt.part}/3: ${nextSt.prompt}`, 'ok');
          return;
        }
        // Part-specific gentle nudge so the player learns each step cleanly!
        ch.mathWrongCount = (ch.mathWrongCount || 0) + 1;
        audio.playWireTink(false);
        triggerHaptic([16, 24, 12]);
        flashNumpadDelta(val, curSt.expected);
        const partHint = sp === 0
          ? `Part 1 hint: what adds onto ${ch.visitTotal} to make 100? (${ch.visitTotal} + ${curSt.expected} = 100!)`
          : `Part 2 hint: just knock 100 off ${ch.startScore} (${ch.startScore} − 100 = ${curSt.expected}!)`;
        setFeedback(`Not ${val} — ${partHint}`, 'warn');
        return;
      }
      if (val === ch.expectedRem) {
        const mf = recordMathFlowStep(ch, { isFinal: true });
        const chunk = buildSubtractionChunk(ch.startScore, ch.visitTotal);
        showNumpad(false);
        setMethodBadge(null);
        elScoreBig.textContent = String(ch.expectedRem);
        if (state.stage !== 'CALIBRATION' && !ch.isIntroDemo) {
          state.leg301.score = ch.expectedRem;
          state.leg301.visitsDone++;
          state.leg301.rows = state.leg301.rows || [{ scored: null, rem: ch.startScore }];
          state.leg301.rows.push({ scored: ch.visitTotal, rem: ch.expectedRem });
        }
        if (!state.ghostMode && !state.usedHint && ch.subMethod) {
          const comboBonus = (ch.chalkChainBonusMs > 0 && !ch.usedMethodAssist) ? 15 : 10;
          mastery.data.xp = (mastery.data.xp || 0) + comboBonus;
          mastery.save();
          spawnCallout(comboBonus === 15 ? '🔥 CHALK COMBO! +15' : `${ch.subMethod.tag} ✓ +10`, { x: 0, y: 0.44, style: 'gold' });
        }
        if (state.stage === 'CALIBRATION' || ch.isIntroDemo) {
          renderMatchChalkboard({
            title: state.stage === 'CALIBRATION' ? 'PLACEMENT · 301' : 'CHALK-TALK · 3-PART',
            leftName: 'YOU',
            leftRows: [{ scored: null, rem: ch.startScore }, { scored: ch.visitTotal, rem: ch.expectedRem }],
            rightRows: null,
            footer: chunk.reverseCheck,
            footer2: 'Clean chalk!',
          });
        } else {
          draw301Slate({
            footer: chunk.reverseCheck,
            footer2: ch.expectedRem <= 120 ? 'Checkout zone reached!' : (mf && mf.pill ? mf.pill : 'Clean chalk!'),
          });
        }
        const legNote = ch.expectedRem <= 120
          ? `Checkout zone (${ch.expectedRem}) reached! (${chunk.reverseCheck})`
          : `Chalked! ${chunk.reverseCheck}`;
        completeChallenge(true, legNote, null);
        if (ch.expectedRem === 170) trev.onBigFish170(`c301:${ch.startScore}:170`);
        else if (ch.expectedRem === 141) trev.onNineDarter141(`c301:${ch.startScore}:141`);
        else if (ch.expectedRem === 111) trev.onNelson111(`c301:${ch.startScore}:111`);
      } else {
        ch.mathWrongCount = (ch.mathWrongCount || 0) + 1;
        flashNumpadDelta(val, ch.expectedRem);
        completeChallenge(false, `Not ${val} (off by ${Math.abs(val - ch.expectedRem)})! ${subtractionShortcut(ch.startScore, ch.visitTotal)}`);
      }
      return;
    }
  }

  // Level 7 — Championship 501 (Universal Slip Recovery + Mark Rival + Oche Prep + Step 1/2 Chalk Chain!)
  if (ch.kind === 'match501') {
    const m = state.match501;
    const rv = currentRival();
    if (ch.phase === 'mark_rival') {
      m.chalkAttempts++;
      if (val === ch.rivalExpected) {
        m.chalkOk++;
        const mf = recordMathFlowStep(ch, { isFinal: true });
        m.rivalScore = ch.rivalEndScore;
        m.rivalRows = m.rivalRows || [{ scored: null, rem: 501 }];
        m.rivalRows.push({ scored: ch.rivalExpected, rem: ch.rivalEndScore });
        m.lastDaveNote = ch.rivalNote;
        showNumpad(false);
        setMethodBadge(null);
        audio.playBell('ok');
        if (!state.ghostMode && !state.usedHint) {
          mastery.data.xp = (mastery.data.xp || 0) + 15;
          mastery.save();
          spawnCallout(`MARKED ${ch.rivalExpected}! +15 XP`, { x: 0, y: 0.42, style: 'gold' });
        }
        const flowTxt = mf && mf.pill && mf.cls !== 'neutral' ? ` · ${mf.pill}` : '';
        draw501Slate({
          footer: m.lastDaveNote,
          footer2: mf && mf.pill && mf.cls !== 'neutral' ? `Marked ✓ · ${mf.pill}` : `Back to you on ${m.playerScore}!`,
        });
        updateHudStats();
        if (ch.rivalExpected === 180) {
          audio.playCrowdRoar(1.0);
          trev.say(`Blimey, ${rv.name} just banged in a 180! Hold your nerve and hit straight back, mate!`, { mood: 'wince', holdMs: 2200, speak: true, clipId: 'rival_180' });
        } else if (ch.rivalExpected === 26) {
          audio.playPubGroan();
          trev.onBedAndBreakfast26({ isRival: true });
        } else if (m.rivalScore === 170) {
          trev.onBigFish170(`m501_rv:${m.visitNum}:170`);
        } else if (ch.rivalMissedMatchDart) {
          trev.sayDeck('rival_miss_dbl', { mood: 'toast', holdMs: 2200, speak: true });
        }
        setFeedback(`Spot-on pub marking! ${m.lastDaveNote}${flowTxt} — Step up on ${m.playerScore}!`, 'ok');
        state.busy = true;
        state.advanceTimerId = setTimeout(() => { state.advanceTimerId = null; loadChallenge(nextChallengeForStage('LEVEL_9')); }, 820);
      } else {
        ch.mathWrongCount = (ch.mathWrongCount || 0) + 1;
        audio.playWireTink(false);
        flashNumpadDelta(val, ch.rivalExpected);
        const breakdown = (ch.rivalVisitDarts || []).map(d => `${d}(${bedValue(d)})`).join(' + ');
        setFeedback(`Not ${val} (off by ${Math.abs(val - ch.rivalExpected)})! Check ${rv.short}'s darts: ${breakdown} (press Snap Pair [Tab] or Cue [H]!)`, 'warn');
      }
      return;
    }
    if (ch.phase === 'oche_prep' && ch.ochePrep) {
      m.chalkAttempts++;
      const p = ch.ochePrep;
      if (val === p.answer) {
        m.chalkOk++;
        const mf = recordMathFlowStep(ch, { isFinal: true });
        m.preppedBed = p.openBed;
        showNumpad(false);
        setMethodBadge(null);
        audio.playBell('ok');
        if (!state.ghostMode && !state.usedHint) {
          mastery.data.xp = (mastery.data.xp || 0) + 15;
          mastery.save();
          spawnCallout(`OCHE PREP ✓ +15 XP`, { x: 0, y: 0.42, style: 'gold' });
        }
        const flowTxt = mf && mf.pill && mf.cls !== 'neutral' ? ` · ${mf.pill}` : '';
        draw501Slate({
          footer: `${p.score} -> ${p.openBed} = ${p.answer} (${p.followUp})`,
          footer2: mf && mf.pill && mf.cls !== 'neutral' ? `Locked In! ${mf.pill}` : `Step up & throw ${p.openBed}!`,
        });
        setFeedback(`Pre-calced! ${p.formulaHint}${flowTxt} — step up to ${p.openBed}!`, 'ok');
        trev.say(`Class preparation, sunshine! ${p.score}, ${p.openBed} leaves ${p.answer} — step straight up an' pin it!`, { mood: 'cheer', holdMs: 2200, speak: true, clipId: 'trev_precalc_ok' });
        state.busy = true;
        state.advanceTimerId = setTimeout(() => { state.advanceTimerId = null; loadChallenge(nextChallengeForStage('LEVEL_9')); }, 800);
      } else {
        ch.mathWrongCount = (ch.mathWrongCount || 0) + 1;
        audio.playWireTink(false);
        flashNumpadDelta(val, p.answer);
        const last2 = String(p.score % 100).padStart(2, '0');
        setFeedback(`Not ${val} (off by ${Math.abs(val - p.answer)})! ${p.formulaName}: add +${p.addConst} onto ${last2} (press [Tab] or Cue [H]!)`, 'warn');
      }
      return;
    }
    if (ch.phase === 'miss_check') {
      m.chalkAttempts++;
      if (val === ch.missExpected) {
        m.chalkOk++;
        const mf = recordMathFlowStep(ch, { isFinal: true });
        const slip = ch.slipInfo;
        ch.slipInfo = null;
        ch.hopped = false;
        ch.usedMethodAssist = false;
        ch.mathRatios = [];
        ch.mathWrongCount = 0;
        ch.mathTimedOut = false;
        ch.phase = 'throw';
        showNumpad(false);
        state.numInput = ''; renderNumpadDisplay();
        if (!state.ghostMode && !state.usedHint) {
          mastery.data.xp = (mastery.data.xp || 0) + 15;
          mastery.save();
        }
        audio.playBell('ok');
        if (!state.ghostMode) spawnCallout('RECOVERY ✓ +15 XP', { x: 0, y: 0.38, style: 'gold' });
        elScoreBig.textContent = String(ch.liveRem);
        setBridgeBadge(ch.liveRem <= 90 ? getFdiRule(ch.liveRem) : null);
        elPromptSub.textContent = `Level 9 · 501 Visit #${m.visitNum}`;
        const followUp = slip ? slip.followUp : `${ch.liveRem} left (${state.dartsLeft} dart${state.dartsLeft > 1 ? 's' : ''} in hand) — finish or set up!`;
        elPromptTask.textContent = followUp;
        draw501Slate({
          pendingLeft: { scored: '…', rem: '…' },
          footer: `${ch.darts.join(' + ')} -> ${ch.liveRem} left`,
          footer2: mf && mf.pill && mf.cls !== 'neutral' ? `Recovery ✓ · ${mf.pill}` : followUp,
        });
        setFeedback(`Spot on (${ch.liveRem} left)! ${followUp}${mf && mf.pill && mf.cls !== 'neutral' ? ' · ' + mf.pill : ''}`, 'ok');
        state.challengeStartMs = performance.now();
        state.bellChimed = false;
        updateHudStats();
        updateRelockPill();
      } else {
        ch.mathWrongCount = (ch.mathWrongCount || 0) + 1;
        audio.playWireTink(false);
        flashNumpadDelta(val, ch.missExpected);
        const tip = ch.slipInfo ? ch.slipInfo.badge : `Check ${ch.missPromptFrom} - ${bedValue(ch.missSingle)}`;
        setFeedback(`Not ${val} (off by ${Math.abs(val - ch.missExpected)})! ${tip} (tap Hop or Cue [H] for help!)`, 'warn');
      }
      return;
    }
    if (ch.phase === 'chalk_visit') {
      m.chalkAttempts++;
      if (val === ch.visitTotal) {
        m.chalkOk++;
        const s1 = recordMathFlowStep(ch, { isFinal: false });
        const fastSmallCalc = !state.ghostMode && !ch.usedMethodAssist && !state.usedHint && s1 && s1.lastStepRatio <= 0.45;
        ch.chalkChainBonusMs = fastSmallCalc ? 2500 : 0;
        if (fastSmallCalc) {
          mastery.data.xp = (mastery.data.xp || 0) + 10;
          mastery.save();
          spawnCallout('⚡ SMALL CALC! +10 XP', { x: 0, y: 0.44, style: 'gold' });
        }
        audio.playChalk();
        clearGroup(overlayGroup);
        clearVisitDartReadout();
        ch.phase = 'chalk_rem';
        ch.hopped = false;
        state.numInput = ''; renderNumpadDisplay();
        state.challengeStartMs = performance.now();
        state.bellChimed = false;
        const method = subtractionMethodInfo(ch.startScore, ch.visitTotal);
        ch.subMethod = method;
        setMethodBadge(method.badge, 'fdi-70');
        elPromptSub.textContent = `Level 9 · Subtract from ${ch.startScore}`;
        elScoreBig.textContent = `${ch.startScore} - ${ch.visitTotal}`;
        elPromptTask.textContent = `Take ${ch.visitTotal} off ${ch.startScore} & press CALL!`;
        syncChalkAssistUI();
        draw501Slate({
          pendingLeft: { scored: ch.visitTotal, rem: '?' },
          footer: `${ch.startScore} - ${ch.visitTotal} = ?`,
          footer2: method.badge,
        });
        setFeedback(`${fastSmallCalc ? 'Chalk Chain (+2.5s momentum)! ' : ''}Chalked ${ch.visitTotal} ✓! Now take ${ch.visitTotal} off ${ch.startScore} (${method.badge})!`, 'ok');
        if (!state.ghostMode && !mastery.data.subTrickExplained && method.chunk && method.chunk.canHop && method.chunk.adjustVal > 0) {
          mastery.data.subTrickExplained = true;
          mastery.save();
          trev.unlockCast('kev');
          trev.say("Never borrow digits in your head! For big subtractions, work out what's left to 100, drop 100 off your score, then add the carry-over back!", {
            speaker: 'kev', mood: 'cheer', holdMs: 4600, forceOpen: true, speak: true, clipId: 'kev_lesson_l4',
          });
        }
      } else {
        ch.mathWrongCount = (ch.mathWrongCount || 0) + 1;
        audio.playWireTink(false);
        applyChallengeHint(false);
        flashNumpadDelta(val, ch.visitTotal);
        const breakdown = (ch.dartEntries && ch.dartEntries.length)
          ? ch.dartEntries.map(e => e.ignoredNotIn ? `${e.code}(not in·0)` : `${e.code}(${e.scored})`).join(' + ')
          : ch.darts.map(d => `${d}(${bedValue(d)})`).join(' + ');
        elPromptTask.textContent = `Try again: ${breakdown} — enter total & CALL!`;
        setFeedback(`Off by ${Math.abs(val - ch.visitTotal)} — ${breakdown} (press Snap Pair [Tab] or Cue [H]!)`, 'warn');
      }
      return;
    }
    if (ch.phase === 'chalk_rem') {
      m.chalkAttempts++;
      if (val === ch.expectedRem) {
        m.chalkOk++;
        const mf = recordMathFlowStep(ch, { isFinal: true });
        const chunk = buildSubtractionChunk(ch.startScore, ch.visitTotal);
        m.totalScored += ch.visitTotal;
        m.playerScore = ch.expectedRem;
        m.visitNum++;
        m.playerRows = m.playerRows || [{ scored: null, rem: 501 }];
        m.playerRows.push({ scored: ch.visitTotal, rem: ch.expectedRem });
        showNumpad(false);
        setMethodBadge(null);
        elScoreBig.textContent = String(ch.expectedRem);
        audio.playBell('ok');
        if (!state.ghostMode) {
          if (!state.usedHint && ch.subMethod) {
            const comboBonus = (ch.chalkChainBonusMs > 0 && !ch.usedMethodAssist) ? 15 : 10;
            mastery.data.xp = (mastery.data.xp || 0) + comboBonus;
            mastery.save();
            spawnCallout(comboBonus === 15 ? '🔥 CHALK COMBO! +15' : `${ch.subMethod.tag} ✓ +10`, { x: 0, y: 0.44, style: 'gold' });
          }
          spawnCallout(`CHALKED ${ch.expectedRem}!`, { x: 0, y: 0.30, style: 'ok' });
        }
        const flowTxt = mf && mf.pill && mf.cls !== 'neutral' ? ` · ${mf.pill}` : '';
        setFeedback(`Chalked! ${chunk.reverseCheck}${flowTxt} — ${rv.name} steps up!`, 'ok');
        draw501Slate({
          footer: chunk.reverseCheck,
          footer2: mf && mf.pill && mf.cls !== 'neutral' ? mf.pill : `${rv.name}'s throw next...`,
        });
        if (ch.expectedRem === 170) trev.onBigFish170(`m501_you:${m.visitNum}:170`);
        else if (ch.expectedRem === 141) trev.onNineDarter141(`m501_you:${m.visitNum}:141`);
        else if (ch.expectedRem === 111) trev.onNelson111(`m501_you:${m.visitNum}:111`);
        state.busy = true;
        state.advanceTimerId = setTimeout(() => { state.advanceTimerId = null; runBigDaveTurn(); }, 860);
      } else {
        ch.mathWrongCount = (ch.mathWrongCount || 0) + 1;
        audio.playWireTink(false);
        flashNumpadDelta(val, ch.expectedRem);
        setFeedback(`Not ${val} (off by ${Math.abs(val - ch.expectedRem)})! ${subtractionShortcut(ch.startScore, ch.visitTotal)}`, 'warn');
      }
    }
  }
}

/* ---------- Self-Playing "Oche Ghost" Autopilot ---------- */
function tickGhost(dt) {
  if (!state.ghostMode || state.busy || !state.challenge) return;
  state.ghostTimer += dt;
  const ch = state.challenge;

  if (state.ghostTimer < currentProfile().ghostStepSec) return;
  state.ghostTimer = 0;

  if (ch.kind === 'board_basics' && ch.item) {
    const code = ch.item.target;
    const pt = bedToXY(code);
    spawnCallout(`GHOST · ${code}`, { x: pt.x, y: pt.y + 0.20, style: 'ok' });
    handleBoardClick({ code, ring: code === 'BULL' ? 'BULL' : code === '25' ? '25' : code[0], sector: parseInt(code.slice(1), 10) || 0, value: bedValue(code) });
  } else if (ch.kind === 'miss_rule' && ch.item) {
    spawnCallout(`GHOST CALLS ${ch.item.answer}`, { x: 0, y: 0.34, style: 'ok' });
    submitNumericAnswer(String(ch.item.answer));
  } else if (ch.kind === 'double_find' || ch.kind === 'treble_find' || ch.kind === 'halving') {
    const pt = bedToXY(ch.target);
    spawnCallout(`GHOST · ${ch.target} (${bedValue(ch.target)})`, { x: pt.x, y: pt.y + 0.20, style: 'ok' });
    handleBoardClick({ code: ch.target, ring: ch.target === 'BULL' ? 'BULL' : ch.target[0], value: bedValue(ch.target) });
  } else if (ch.kind === 'double_val' || ch.kind === 'treble_val') {
    spawnCallout(`GHOST CALLS ${ch.val}`, { x: 0, y: 0.34, style: 'ok' });
    submitNumericAnswer(String(ch.val));
  } else if (ch.kind === 'countdown301') {
    if (ch.phase === 'throw') {
      handleBoardClick({ code: 'T20', ring: 'T', sector: 20, value: 60 });
    } else if (ch.phase === 'chalk_visit') {
      submitNumericAnswer(String(ch.visitTotal));
    } else if (ch.phase === 'chalk_rem') {
      submitNumericAnswer(String(ch.expectedRem));
    }
  } else if (ch.kind === 'match501') {
    if (ch.phase === 'throw') {
      const rem = ch.liveRem;
      let code = 'T20';
      if (rem === 50) code = 'BULL';
      else if (rem <= 40 && rem % 2 === 0) code = 'D' + (rem / 2);
      else if (G44_BY_SCORE[rem]) code = G44_BY_SCORE[rem].route[0];
      handleBoardClick({ code, ring: code === 'BULL' ? 'BULL' : code[0], sector: parseInt(code.slice(1), 10) || 20, value: bedValue(code) });
    } else if (ch.phase === 'mark_rival') {
      submitNumericAnswer(String(ch.rivalExpected));
    } else if (ch.phase === 'oche_prep' && ch.ochePrep) {
      submitNumericAnswer(String(ch.ochePrep.answer));
    } else if (ch.phase === 'miss_check') {
      submitNumericAnswer(String(ch.missExpected));
    } else if (ch.phase === 'chalk_visit') {
      submitNumericAnswer(String(ch.visitTotal));
    } else if (ch.phase === 'chalk_rem') {
      submitNumericAnswer(String(ch.expectedRem));
    }
  } else if (ch.kind === 'fdi_pair') {
    const fdi = ch.fdi || getFdiRule(ch.score);
    const sec = !ch.foundT ? fdi.tNum : fdi.dNum;
    handleBoardClick({ code: 'NUM' + sec, ring: 'NUM', sector: sec, value: sec, sub: 'NUM' });
  } else if (ch.kind === 'below60') {
    const code = state.stepIndex === 0 ? ch.item.setup[0] : 'D' + (state.remainingScore / 2);
    handleBoardClick({ code, ring: code[0], value: bedValue(code), sub: 'OS' });
  } else if (ch.kind === 'g44') {
    const code = state.stepIndex === 0 ? ch.item.route[0] : (state.remainingScore === 50 ? 'BULL' : 'D' + (state.remainingScore / 2));
    const pt = bedToXY(code);
    const fdi = getFdiRule(ch.item.score);
    spawnCallout(state.stepIndex === 0 && fdi ? `GHOST FDI (${fdi.sum}): ${code}` : `GHOST FINISH: ${code}!`, { x: pt.x, y: pt.y + 0.20, style: 'gold' });
    handleBoardClick({ code, ring: code === 'BULL' ? 'BULL' : code[0], value: bedValue(code), sub: 'OS' });
  } else if (ch.kind === 'sods') {
    if (state.stepIndex === 0) {
      const code = ch.item.valid[0];
      handleBoardClick({ code, ring: code === 'BULL' ? 'BULL' : code[0], value: bedValue(code) });
    } else {
      const rem = state.remainingScore;
      const pick = rem === 68 ? 'T16' : rem === 74 ? 'T14' : rem === 66 ? 'T10' : rem === 60 ? 'S20' : rem === 58 ? 'S18' : 'S' + (rem - 32);
      const code = bedValue(pick) > 0 && rem - bedValue(pick) >= 8 ? pick : 'S20';
      handleBoardClick({ code, ring: code[0], value: bedValue(code) });
    }
  } else if (ch.kind === 'board_audit') {
    const code = ch.item.best;
    handleBoardClick({ code, ring: code[0], value: bedValue(code) });
  } else if (ch.kind === 'gauntlet170') {
    if (ch.phase === 'miss_check' && ch.afterOpen) {
      submitNumericAnswer(String(ch.afterOpen.miss2Rem));
    } else {
      const code = ch.phase === 'open' ? ch.step.primary
        : ch.phase === 'dart2' && ch.afterOpen ? ch.afterOpen.route2[0]
        : ch.afterOpen ? ch.afterOpen.route2[1] : 'T20';
      handleBoardClick({ code, ring: code === 'BULL' ? 'BULL' : code[0], value: bedValue(code) });
    }
  } else if (ch.kind === 'tonplus') {
    const it = ch.item;
    let code;
    if (state.stepIndex === 0) code = it.open[0];
    else if (state.stepIndex === 1) {
      const g = G44_BY_SCORE[state.remainingScore];
      code = g ? g.route[0] : it.next[0];
    } else code = state.remainingScore === 50 ? 'BULL' : 'D' + (state.remainingScore / 2);
    handleBoardClick({ code, ring: code === 'BULL' ? 'BULL' : code[0], value: bedValue(code) });
  } else if (ch.kind === 'bogey') {
    const code = ch.item.cover;
    handleBoardClick({ code, ring: 'S', value: bedValue(code) });
  } else if (ch.kind === 'marking') {
    submitNumericAnswer(String(ch.item.total));
  } else if (ch.kind === 'sector_combo') {
    if (ch.phase === 'throw') {
      const code = 'T' + ch.targetSector;
      handleBoardClick({ code, ring: 'T', sector: ch.targetSector, value: ch.targetSector * 3 });
    } else {
      submitNumericAnswer(String(ch.total));
    }
  }
}

function claimPlayerControl() {
  state.lastPlayerInputAt = performance.now();
  dismissWelcome();
  if (state.ghostMode) {
    state.ghostMode = false;
    state.challengeStartMs = performance.now();
    state.bellChimed = false;
    updateHudStats();
    setFeedback(state.isTouch
      ? 'You have the darts! Touch & slide on the board to aim, then lift to throw.'
      : 'You have the darts! Click any bed on the 3D board or type scores.', 'cue');
  }
}

/* ============================================================================
   11. RAYCASTING, TOUCH PRESS-SLIDE-RELEASE AIMING & CHALKBOARD DRAWER
   ============================================================================ */
const raycaster = new THREE.Raycaster();
const pointerNDC = new THREE.Vector2();
const touchAim = {
  active: false,
  pointerId: null,
  hit: null,
  startX: 0,
  startY: 0,
  maxDragDist: 0,
  samples: [],
};

function computeTouchDragOffsetPx(clientX, clientY) {
  const dist = Math.hypot(clientX - touchAim.startX, clientY - touchAim.startY);
  if (dist > touchAim.maxDragDist) touchAim.maxDragDist = dist;
  // Quick direct taps keep 0px vertical offset; once dragging > 8px, smoothly lift crosshair above fingertip (up to 26px)
  if (touchAim.maxDragDist <= 8) return 0;
  return Math.min(26, Math.round(touchAim.maxDragDist - 8));
}

function recordTouchSample(clientX, clientY, hit) {
  const now = performance.now();
  touchAim.samples.push({ t: now, x: clientX, y: clientY, hit });
  while (touchAim.samples.length > 16 || (touchAim.samples.length > 1 && now - touchAim.samples[0].t > 220)) {
    touchAim.samples.shift();
  }
}

function beginTouchAim(e) {
  touchAim.active = true;
  touchAim.pointerId = e.pointerId;
  touchAim.startX = e.clientX;
  touchAim.startY = e.clientY;
  touchAim.maxDragDist = 0;
  touchAim.samples = [];
  try { canvas.setPointerCapture(e.pointerId); } catch (_) {}
  const hit = raycastBoard(e.clientX, e.clientY, { isTouch: true, yOffsetPx: 0 });
  touchAim.hit = hit;
  recordTouchSample(e.clientX, e.clientY, hit);
  updateHoverBed(hit ? hit.bed : null);
  updateTouchAimPill(e.clientX, e.clientY, hit, 0);
}

function resolveTouchReleaseHit(clientX, clientY, rawHit) {
  const now = performance.now();
  let settled = null;
  for (let i = touchAim.samples.length - 1; i >= 0; i--) {
    const s = touchAim.samples[i];
    const age = now - s.t;
    if (age >= 45 && age <= 180 && s.hit && s.hit.bed) {
      settled = s;
      break;
    }
  }
  // Capacitive thumb lift-off lock: if lift-off drifted <= 24px and jumped beds (or rolled off-board), honor the settled pill bed!
  if (settled) {
    const driftPx = Math.hypot(clientX - settled.x, clientY - settled.y);
    if (driftPx <= 24 && (!rawHit || !rawHit.bed || rawHit.bed.code !== settled.hit.bed.code)) {
      return settled.hit;
    }
  }
  if ((!rawHit || !rawHit.bed) && touchAim.hit && touchAim.hit.bed && touchAim.samples.length) {
    const last = touchAim.samples[touchAim.samples.length - 1];
    if (now - last.t <= 140 && Math.hypot(clientX - last.x, clientY - last.y) <= 24) {
      return touchAim.hit;
    }
  }
  return rawHit;
}

function raycastBoard(clientX, clientY, { isTouch = false, yOffsetPx = 0 } = {}) {
  const rect = canvas.getBoundingClientRect();
  const adjY = clientY - yOffsetPx;
  pointerNDC.x = ((clientX - rect.left) / rect.width) * 2 - 1;
  pointerNDC.y = -((adjY - rect.top) / rect.height) * 2 + 1;
  raycaster.setFromCamera(pointerNDC, camera);
  const hits = raycaster.intersectObject(boardFace, false);
  if (!hits.length) return null;
  const pt = hits[0].point;
  // In FDI Pair Hunter, clicking/hovering ANY outer-ring number (or its sector wedge) picks that number directly!
  if (!state.kevDemoActive && !state.tutorialActive && state.challenge && state.challenge.kind === 'fdi_pair') {
    const sec = xyToSectorNumber(pt.x, pt.y);
    return sec ? { bed: { code: 'NUM' + sec, ring: 'NUM', sector: sec, value: sec, sub: 'NUM' }, pt } : null;
  }
  const bed = xyToBed(pt.x, pt.y, isTouch ? 0.12 : 0.05, isTouch);
  return bed ? { bed, pt } : null;
}

function updateTouchAimPill(clientX, clientY, hit, yOffsetPx = 0) {
  const x = Math.max(76, Math.min(window.innerWidth - 76, clientX));
  const y = Math.max(82, clientY - 58 - Math.round(yOffsetPx * 0.5));
  elTouchAim.style.left = `${x}px`;
  elTouchAim.style.top = `${y}px`;
  elTouchAim.style.display = 'block';
  elTouchAim.classList.remove('cancel', 'ring-d', 'ring-t', 'ring-b');
  if (hit && hit.bed) {
    if (hit.bed.ring === 'D') elTouchAim.classList.add('ring-d');
    else if (hit.bed.ring === 'T') elTouchAim.classList.add('ring-t');
    else if (hit.bed.ring === 'BULL' || hit.bed.ring === '25') elTouchAim.classList.add('ring-b');
    if (hit.bed.ring === 'NUM') {
      elTouchAim.innerHTML = `Number ${hit.bed.sector}<span class="sub">Lift finger to circle</span>`;
      return;
    }
    const willLockAim = !state.kevDemoActive && !state.tutorialActive && state.useAimGauge && state.challenge && (state.challenge.kind === 'countdown301' || state.challenge.kind === 'match501') && state.challenge.phase === 'throw';
    elTouchAim.innerHTML = `${bedPretty(hit.bed.code)}<span class="sub">${willLockAim ? 'Lift finger to lock aim' : 'Lift finger to throw'}</span>`;
  } else {
    elTouchAim.classList.add('cancel');
    elTouchAim.innerHTML = `Outside board<span class="sub">Release to cancel</span>`;
  }
}

function hideTouchAimPill() {
  elTouchAim.style.display = 'none';
  elTouchAim.classList.remove('cancel', 'ring-d', 'ring-t', 'ring-b');
  touchAim.active = false;
  touchAim.pointerId = null;
  touchAim.hit = null;
  touchAim.maxDragDist = 0;
  touchAim.samples = [];
  updateHoverBed(null);
}

canvas.addEventListener('pointermove', (e) => {
  if (aimGauge.active && !(aimGauge.isOche && aimGauge.oche.state === 'armed')) return;
  if (e.pointerType === 'touch') {
    if (!touchAim.active || e.pointerId !== touchAim.pointerId) return;
    e.preventDefault();
    const yOff = computeTouchDragOffsetPx(e.clientX, e.clientY);
    const hit = raycastBoard(e.clientX, e.clientY, { isTouch: true, yOffsetPx: yOff });
    touchAim.hit = hit;
    recordTouchSample(e.clientX, e.clientY, hit);
    updateHoverBed(hit ? hit.bed : null);
    updateTouchAimPill(e.clientX, e.clientY, hit, yOff);
    return;
  }
  const hit = raycastBoard(e.clientX, e.clientY);
  updateHoverBed(hit ? hit.bed : null);
});

canvas.addEventListener('pointerdown', (e) => {
  if (state.kevDemoActive) {
    e.preventDefault();
    const kd = state.kevDemo;
    if (!kd || !kd.inPractice || kd.practiceDone || kd.demo?.practice?.mode !== 'click_beds') return;
    if (!audio.ctx) { audio.unlock(); syncSoundPillUI(); }
    if (e.pointerType === 'touch') {
      state.isTouch = true;
      beginTouchAim(e);
      return;
    }
    if (e.button !== 0) return;
    const hit = raycastBoard(e.clientX, e.clientY);
    if (hit && hit.bed) handleKevDemoBoardClick(hit.bed, hit.pt);
    return;
  }
  if (state.clinicActive) {
    e.preventDefault();
    if (!audio.ctx) { audio.unlock(); syncSoundPillUI(); }
    if (aimGauge.active) { releaseAimGauge(); return; }
    if (e.pointerType === 'touch') {
      state.isTouch = true;
      beginTouchAim(e);
      return;
    }
    if (e.button !== 0) return;
    const hit = raycastBoard(e.clientX, e.clientY);
    if (hit && hit.bed) handle3BeatClinicBoardClick(hit.bed, hit.pt);
    return;
  }
  if (state.tutorialActive) {
    e.preventDefault();
    if (!audio.ctx) { audio.unlock(); syncSoundPillUI(); }
    if (aimGauge.active) {
      if (!aimGauge.isOche) releaseAimGauge();
      return;
    }
    if (e.pointerType === 'touch') {
      state.isTouch = true;
      beginTouchAim(e);
      return;
    }
    const hit = raycastBoard(e.clientX, e.clientY);
    if (hit && hit.bed) handleTutorialBoardClick(hit.bed, hit.pt);
    return;
  }
  if (state.spectator.active) {
    e.preventDefault();
    if (!audio.ctx) { audio.unlock(); syncSoundPillUI(); }
    selectStage('LEVEL_9', true, false);
    setFeedback(`You took over the oche! Throw 3 darts against ${currentRival().name}!`, 'ok');
    return;
  }
  if (aimGauge.active) {
    if (aimGauge.isOche) {
      // While Oche Pad is armed & idle, tapping/clicking another bed on the 3D board switches your anchor seamlessly!
      if (aimGauge.oche.state !== 'armed') return;
    } else {
      e.preventDefault();
      releaseAimGauge();
      return;
    }
  }
  if (state.rivalSkipFn) {
    e.preventDefault();
    skipRivalTurnWait();
    return;
  }
  if (e.pointerType === 'touch') {
    state.isTouch = true;
    e.preventDefault();
    if (!audio.ctx) { audio.unlock(); syncSoundPillUI(); }
    const wasGhost = state.ghostMode;
    if (wasGhost && TREV_THEATER_LESSONS[state.stage] && !(mastery.data.seenLessons && mastery.data.seenLessons[state.stage])) {
      selectStage(state.stage, true);
      return;
    }
    claimPlayerControl();
    beginTouchAim(e);
    return;
  }
  if (e.button !== 0) return;
  const hit = raycastBoard(e.clientX, e.clientY);
  if (!hit) return;
  if (state.ghostMode && TREV_THEATER_LESSONS[state.stage] && !(mastery.data.seenLessons && mastery.data.seenLessons[state.stage])) {
    selectStage(state.stage, true);
    return;
  }
  claimPlayerControl();
  handleBoardClick(hit.bed, hit.pt);
});

canvas.addEventListener('pointerup', (e) => {
  if (e.pointerType !== 'touch' || !touchAim.active || e.pointerId !== touchAim.pointerId) return;
  e.preventDefault();
  const yOff = computeTouchDragOffsetPx(e.clientX, e.clientY);
  const rawHit = raycastBoard(e.clientX, e.clientY, { isTouch: true, yOffsetPx: yOff });
  const finalHit = resolveTouchReleaseHit(e.clientX, e.clientY, rawHit);
  hideTouchAimPill();
  if (finalHit && finalHit.bed) {
    if (state.kevDemoActive && state.kevDemo && state.kevDemo.inPractice) handleKevDemoBoardClick(finalHit.bed, finalHit.pt);
    else if (state.clinicActive) handle3BeatClinicBoardClick(finalHit.bed, finalHit.pt);
    else if (state.tutorialActive) handleTutorialBoardClick(finalHit.bed, finalHit.pt);
    else handleBoardClick(finalHit.bed, finalHit.pt);
  }
});

canvas.addEventListener('pointercancel', () => {
  if (touchAim.active) hideTouchAimPill();
});

// Keyboard support (Digits, Enter, Backspace, H=Cue, N=Next, L=Ledger, S=Deep Breath)
window.addEventListener('keydown', (e) => {
  if (handlePubModeKeydown(e)) return;
  if (e.key === 'Escape' && isChalkerModalOpen()) { closeChalkerModal({ userDismissed: true }); return; }
  if (e.key === 'Escape' && isGolden44ModalOpen()) { closeGolden44Modal(); return; }
  if (isRealOcheOpen() || isDailyScorecardOpen() || isChalkerModalOpen() || isGolden44ModalOpen() || isPubModeModalOpen()) return;
  if (e.key === 'Escape') {
    if (elDrawerBg.classList.contains('open')) { closeDrawer(); return; }
    if (state.clinicActive) {
      if (aimGauge.active) {
        cancelAimGauge();
        const st = TREV_3BEAT_CLINIC_STEPS[state.clinicIdx];
        if (st) {
          renderClinicLeftSlate(st, 0);
          setFeedback(
            `Aim cancelled — ${actionVerb().toLowerCase()} glowing ${st.label} (${st.clock}) to try again, or press Esc again to exit.`,
            'cue',
            { sticky: true, actionLabel: `🎯 Aim ${st.big} Now →`, onAction: () => anchorClinicStepGauge(st) }
          );
        }
        return;
      }
      stop3BeatClinic({ markSeen: true, restore: true, feedback: `Exited ${state.clinicUseOche ? 'Oche Clinic' : '3-Beat Clinic'} — replay anytime in Menu → Challenges or Settings!` });
      return;
    }
    if (state.tutorialActive) { stopTrevTutorial(state.tutorialReturnStage || 'LEVEL_0'); return; }
    if (state.kevDemoActive) { stopKevBoardDemo({ restoreChallenge: true }); return; }
    if (state.theaterOpen) { closeTrevTheater('skip'); return; }
    cancelAimGauge(); closeStageBriefing(); return;
  }
  if (elDrawerBg.classList.contains('open')) return;
  if (state.clinicActive) {
    if (e.key === ' ' || e.key === 'Enter') {
      e.preventDefault();
      if (aimGauge.active) releaseAimGauge();
      else if (!state.clinicTimer) anchorClinicStepGauge(TREV_3BEAT_CLINIC_STEPS[state.clinicIdx]);
      return;
    }
    return;
  }
  if (elLevelUp.classList.contains('show') && e.key === 'Enter') {
    const primaryBtn = elLevelUpActs && elLevelUpActs.querySelector('button');
    if (primaryBtn) { e.preventDefault(); primaryBtn.click(); return; }
  }
  if (state.tutorialActive) {
    if (aimGauge.active && (e.key === ' ' || e.key === 'Enter')) { e.preventDefault(); releaseAimGauge(); return; }
    if (state.tutorialStep && state.tutorialStep.mode === 'numpad') {
      if (e.key >= '0' && e.key <= '9') { e.preventDefault(); appendNumpadDigit(e.key); return; }
      if (e.key === 'Backspace') { e.preventDefault(); backspaceNumpad(); return; }
      if (e.key === 'Enter' || e.code === 'NumpadEnter') { e.preventDefault(); submitNumericAnswer(state.numInput); return; }
    } else if (state.tutorialStep && state.tutorialStep.mode === 'next' && (e.key === 'Enter' || e.key === ' ')) {
      e.preventDefault();
      renderTutorialStep(state.tutorialIdx + 1);
    }
    return;
  }
  if (state.kevDemoActive) {
    const kd = state.kevDemo;
    if (kd && kd.inPractice) {
      if (kd.practiceDone && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        stopKevBoardDemo({ restoreChallenge: true });
        return;
      }
      if (kd.demo?.practice?.mode === 'numpad') {
        if (e.key >= '0' && e.key <= '9') { e.preventDefault(); appendNumpadDigit(e.key); return; }
        if (e.key === 'Backspace') { e.preventDefault(); backspaceNumpad(); return; }
        if (e.key === 'Enter' || e.code === 'NumpadEnter') { e.preventDefault(); submitNumericAnswer(state.numInput); return; }
      }
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        const beats = kd.demo?.beats || [];
        jumpKevDemoBeat(Math.max(0, beats.length - 1), { manual: true });
      }
      return;
    }
    if (e.key === 'ArrowRight' && kd) {
      e.preventDefault();
      const beats = kd.demo?.beats || [];
      if (kd.lastBeatIdx >= beats.length - 1 && kd.demo?.practice) enterKevDemoPractice();
      else jumpKevDemoBeat(kd.lastBeatIdx + 1, { manual: true });
    } else if (e.key === 'ArrowLeft' && kd) {
      e.preventDefault();
      jumpKevDemoBeat(kd.lastBeatIdx - 1, { manual: true });
    }
    return;
  }
  if (state.theaterOpen) {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); closeTrevTheater('go'); }
    return;
  }
  if (state.briefingOpen) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); closeStageBriefing(); } return; }
  if (elDrawerBg.classList.contains('open')) return;
  if (aimGauge.active && (e.key === ' ' || e.key === 'Enter')) {
    e.preventDefault();
    if (aimGauge.isOche) {
      if (e.key === ' ' && !e.repeat && aimGauge.oche.state === 'armed') {
        if (!audio.ctx) { audio.unlock(); syncSoundPillUI(); }
        // Spacebar Hold-on-Line -> Release-on-Height: immediately locks horizontal alignment where Space was pressed!
        aimGauge.oche.lockedHorizU = aimGauge.horizU;
        aimGauge.oche.state = 'pulling';
        aimGauge.oche.viaSpace = true;
        aimGauge.oche.spaceDownAt = performance.now();
        aimGauge.oche.pullStartedAt = aimGauge.oche.spaceDownAt;
        aimGauge.oche.pullMoveStartedAt = aimGauge.oche.spaceDownAt;
        aimGauge.oche.drawTempoMult = 1.0;
        aimGauge.oche.pullNorm = 0.14;
        aimGauge.oche.maxPullNorm = 0.14;
        aimGauge.oche.arcT = 0;
        aimGauge.oche.overheldSec = 0;
        aimGauge.oche.lastTickIdx = -1;
        aimGauge.oche.pauseChimed = false;
        updateAimGauge(0);
      }
      return;
    }
    releaseAimGauge();
    return;
  }
  if (aimGauge.active && aimGauge.isOche && aimGauge.oche.viaSpace && (e.key === 'ArrowLeft' || e.key === 'ArrowRight' || e.key.toLowerCase() === 'a' || e.key.toLowerCase() === 'd')) {
    e.preventDefault();
    aimGauge.oche.keySteerDir = (e.key === 'ArrowLeft' || e.key.toLowerCase() === 'a') ? -1 : 1;
    return;
  }
  if (state.rivalSkipFn && (e.key === ' ' || e.key === 'Enter')) {
    e.preventDefault();
    skipRivalTurnWait();
    return;
  }
  if (aimGauge.active && e.key.toLowerCase() === 's' && aimGauge.nerves && aimGauge.nerves.active && !aimGauge.breathUsed && !state.bevMatchVisitActive) {
    e.preventDefault();
    takeDeepBreath();
    return;
  }
  if (aimGauge.active && aimGauge.mode === '501' && e.key.toLowerCase() === 'v') {
    if (callBevInMatch()) {
      e.preventDefault();
      return;
    }
  }
  if (aimGauge.active && e.key.toLowerCase() === 'b' && aimGauge.wireBias) {
    e.preventDefault();
    toggleWireBias();
    return;
  }
  if (!aimGauge.active && e.key === ' ' && !elNumpad.classList.contains('visible')) {
    if (relockLastAim()) {
      e.preventDefault();
      return;
    }
  }
  if (e.key >= '0' && e.key <= '9') {
    if (elNumpad.classList.contains('visible')) {
      e.preventDefault();
      claimPlayerControl();
      appendNumpadDigit(e.key);
    }
  } else if (e.key === 'Backspace' && elNumpad.classList.contains('visible')) {
    e.preventDefault();
    claimPlayerControl();
    backspaceNumpad();
  } else if (e.key === 'Tab' && elNumpad.classList.contains('visible')) {
    if (getChalkAssistSpec()) {
      e.preventDefault();
      triggerChalkAssist();
    }
  } else if ((e.key === 'Enter' || e.code === 'NumpadEnter') && elNumpad.classList.contains('visible')) {
    e.preventDefault();
    claimPlayerControl();
    submitNumericAnswer(state.numInput);
  } else if (e.key.toLowerCase() === 'f' && elNumpad.classList.contains('visible') && state.challenge && state.challenge.kind === 'chalker' && state.challenge.phase === 'chalk_rem' && (!state.chalkerMatch || state.chalkerMatch.enforceFinishCalls !== false)) {
    e.preventDefault();
    claimPlayerControl();
    if (!state.numInput) {
      setFeedback('Type the remaining score first, then press 📣 CALL + FINISH! [F]', 'cue');
      return;
    }
    submitNumericAnswer(state.numInput, { calledFinish: true });
  } else if (e.key.toLowerCase() === 'b' && elNumpad.classList.contains('visible') && state.challenge && state.challenge.kind === 'chalker' && state.challenge.phase === 'chalk_visit' && canVisitBust(state.challenge.startScore)) {
    e.preventDefault();
    handleChalkerBustClick();
  } else if (e.key.toLowerCase() === 'h') {
    claimPlayerControl(); applyChallengeHint(false);
  } else if (e.key.toLowerCase() === 'n') {
    claimPlayerControl();
    if (state.chalkerMatch) { setFeedback("No skipping on the chalks — the regulars are waiting on your call!", 'warn'); return; }
    if (state.inTrial) { setFeedback("No skipping in a Pub Trial — finish the shot, sunshine!", 'warn'); return; }
    if (state.dailyRun) { setFeedback("No skipping in Today's Daily Pub Challenge — play all 8 shots!", 'warn'); return; }
    if (state.extraChallenge) { setFeedback(`No skipping in ${state.extraChallenge.meta?.title || 'this challenge'} — play it out or open Menu!`, 'warn'); return; }
    if (state.spectator.active) { setFeedback('Bot vs Bot Spectator live — tap Take the Oche or open Menu to switch!', 'cue'); return; }
    if (state.stage === 'LEVEL_9') { setFeedback('Finish this visit in Match Night (or open Menu to pick a new rival)!', 'cue'); return; }
    if (state.stage === 'CALIBRATION') { setFeedback('Finish this Placement Check shot to place your starting level!', 'cue'); return; }
    loadChallenge(nextChallengeForStage(state.stage));
  } else if (e.key.toLowerCase() === 'r') {
    claimPlayerControl();
    if (state.inTrial) { setFeedback("No crib sheet during a Pub Trial — trust yer loaf, sunshine!", 'warn'); return; }
    if (state.chalkerMatch) {
      setFeedback('Chalker Rules: Step 1 Add visit (or 💥 BUST!) · Step 2 Subtract (+ 📣 CALL + FINISH! on 2–170, never on bogeys 169/168/166/165/163/162/159) · 3 clean calls = +1 Patience!', 'cue');
      return;
    }
    if (state.dailyRun) {
      setFeedback("Daily Pub Challenge: 8 escalating shots, identical worldwide today — finish all 8 for your shareable scorecard & streak!", 'cue');
      return;
    }
    if (state.extraChallenge) {
      setFeedback(`${state.extraChallenge.meta?.title || 'Challenge'}: ${state.extraChallenge.meta?.desc || 'Play out every dart!'}`, 'cue');
      return;
    }
    if (state.spectator.active) {
      setFeedback('Spectator Mode: watch two East End bots battle in real 3D physics — click Take the Oche anytime!', 'cue');
      return;
    }
    openStageBriefing(state.stage);
  } else if (e.key.toLowerCase() === 'l') {
    openDrawer('ledger');
  } else if (e.key === '?') {
    openDrawer('howto');
  }
});

// Slate Numpad clicks + Smart Auto-Call toggle + Croupier Snap / Chunk Hop tactile button
if (elChalkAssistBtn) elChalkAssistBtn.addEventListener('click', () => { elChalkAssistBtn.blur(); triggerChalkAssist(); });
if (elAutoCallBtn) elAutoCallBtn.addEventListener('click', () => { elAutoCallBtn.blur(); claimPlayerControl(); toggleAutoCall(); });
if (elNpBustBtn) elNpBustBtn.addEventListener('click', () => { elNpBustBtn.blur(); handleChalkerBustClick(); });
if (elNpFinishBtn) elNpFinishBtn.addEventListener('click', () => {
  elNpFinishBtn.blur();
  claimPlayerControl();
  if (!audio.ctx) { audio.unlock(); syncSoundPillUI(); }
  if (!state.numInput) {
    setFeedback(elNumpad && elNumpad.classList.contains('chalkpad-active')
      ? 'Write the remaining score on the slate first, then tap 📣 CALL + FINISH!'
      : 'Type the remaining score first, then tap 📣 CALL + FINISH!', 'cue');
    return;
  }
  submitNumericAnswer(state.numInput, { calledFinish: true });
});
if (elChalkPadCanvas) {
  chalkPad = createChalkPadController({
    canvas: elChalkPadCanvas,
    chipsEl: elChalkPadChips,
    hintEl: elChalkPadHint,
    canDetectCircle: () => Boolean(
      state.challenge && state.challenge.kind === 'chalker' && state.challenge.phase === 'chalk_rem'
      && (!state.chalkerMatch || state.chalkerMatch.enforceFinishCalls !== false)
    ),
    onFinishCircle: (text) => {
      if (!elNumpad.classList.contains('visible') || state.busy || !text) return;
      if (state.autoCallTimer) { clearTimeout(state.autoCallTimer); state.autoCallTimer = null; }
      state.numInput = String(text).slice(0, 3);
      renderNumpadDisplay();
      elNumDisp.classList.add('snap-ok');
      setFeedback(`⭕ Finish circled on slate (${state.numInput}) — calling finish!`, 'ok');
      const snapStr = state.numInput;
      state.autoCallTimer = setTimeout(() => {
        state.autoCallTimer = null;
        if (elNumpad.classList.contains('visible') && !state.busy && state.numInput === snapStr) {
          submitNumericAnswer(snapStr, { calledFinish: true });
        }
      }, 260);
    },
    onStrokeStart: () => {
      claimPlayerControl();
      if (state.autoCallTimer) { clearTimeout(state.autoCallTimer); state.autoCallTimer = null; }
      if (state.numDeltaTimer) { clearTimeout(state.numDeltaTimer); state.numDeltaTimer = null; state.numDeltaText = ''; }
      if (!audio.ctx) { audio.unlock(); syncSoundPillUI(); }
      audio.playChalk();
    },
    onChange: (text, meta) => {
      if (!elNumpad.classList.contains('visible') || state.busy) return;
      if (state.autoCallTimer) { clearTimeout(state.autoCallTimer); state.autoCallTimer = null; }
      state.numInput = String(text || '').slice(0, 3);
      renderNumpadDisplay();
      const chNow = state.challenge;
      const enforceChalkFinish = !state.chalkerMatch || state.chalkerMatch.enforceFinishCalls !== false;
      const pauseAutoCallForChalker = Boolean(
        chNow && chNow.kind === 'chalker' && (
          (chNow.phase === 'chalk_visit' && chNow.busted) ||
          (chNow.phase === 'chalk_rem' && enforceChalkFinish && chNow.expectedRem <= 179)
        )
      );
      if (state.autoCall && !state.ghostMode && !pauseAutoCallForChalker && state.numInput) {
        const exp = getExpectedNumericAnswer(chNow);
        if (exp !== null && state.numInput === String(exp)) {
          elNumDisp.classList.add('snap-ok');
          const snapStr = state.numInput;
          const waitMs = meta && meta.fromChipFix ? 320 : 720;
          state.autoCallTimer = setTimeout(() => {
            state.autoCallTimer = null;
            if (elNumpad.classList.contains('visible') && !state.busy && state.numInput === snapStr) {
              submitNumericAnswer(snapStr);
            }
          }, waitMs);
        }
      }
    },
  });
}
if (elNpChalkPadBtn) {
  elNpChalkPadBtn.addEventListener('click', () => {
    elNpChalkPadBtn.blur();
    claimPlayerControl();
    const isChalker = Boolean(state.challenge && state.challenge.kind === 'chalker');
    if (isChalker) state.chalkPadMode = !state.chalkPadMode;
    else state.chalkPadDrillMode = !state.chalkPadDrillMode;
    const nowPad = isChalker ? state.chalkPadMode : state.chalkPadDrillMode;
    state.numInput = '';
    if (chalkPad) chalkPad.clear({ silent: true });
    syncChalkerNumpadButtons();
    renderNumpadDisplay();
    setFeedback(nowPad
      ? '✍️ Chalkboard Slate ON — draw digits with your finger or mouse!'
      : '⌨️ Numeric Keypad ON — tap digits or type on your keyboard!', 'cue');
  });
}
if (elCpClearBtn) elCpClearBtn.addEventListener('click', () => {
  elCpClearBtn.blur();
  claimPlayerControl();
  if (chalkPad) chalkPad.clear();
  else { state.numInput = ''; renderNumpadDisplay(); }
});
if (elCpUndoBtn) elCpUndoBtn.addEventListener('click', () => {
  elCpUndoBtn.blur();
  claimPlayerControl();
  if (chalkPad && chalkPad.hasStrokes()) chalkPad.undoLastDigit();
  else backspaceNumpad();
});
if (elCpCallBtn) elCpCallBtn.addEventListener('click', () => {
  elCpCallBtn.blur();
  claimPlayerControl();
  if (!audio.ctx) { audio.unlock(); syncSoundPillUI(); }
  submitNumericAnswer(state.numInput);
});
document.querySelectorAll('.np-key[data-k]').forEach(btn => {
  btn.addEventListener('click', () => {
    btn.blur();
    claimPlayerControl();
    if (!audio.ctx) { audio.unlock(); syncSoundPillUI(); }
    const k = btn.dataset.k;
    if (k === 'BACK') backspaceNumpad();
    else if (k === 'ENTER') submitNumericAnswer(state.numInput);
    else if (k && /^\d$/.test(k)) appendNumpadDigit(k);
  });
});

const elBtnPace = document.getElementById('pace-btn');
if (elBtnPace) elBtnPace.addEventListener('click', () => {
  claimPlayerControl();
  const next = DIFFICULTY_ORDER[(DIFFICULTY_ORDER.indexOf(state.difficulty) + 1) % DIFFICULTY_ORDER.length];
  setDifficulty(next, true);
});
const openRulesAction = () => {
  if (state.tutorialActive) {
    setFeedback('Stage Rules [R] opens formulas & worked tips during play — finish or Exit [Esc] the tutorial first!', 'cue');
    return;
  }
  if (state.kevDemoActive) stopKevBoardDemo({ restoreChallenge: true });
  closeDrawer();
  claimPlayerControl(); openStageBriefing(state.stage);
};
const elBtnRules = document.getElementById('rules-btn');
if (elBtnRules) elBtnRules.addEventListener('click', openRulesAction);
const elBtnDrawerRules = document.getElementById('drawer-rules-btn');
if (elBtnDrawerRules) elBtnDrawerRules.addEventListener('click', openRulesAction);
if (elIntroSkipBtn) elIntroSkipBtn.addEventListener('click', () => { elIntroSkipBtn.blur(); claimPlayerControl(); skipLevelIntro(); });
if (elG44ChartPill) elG44ChartPill.addEventListener('click', () => {
  elG44ChartPill.blur();
  if (state.stage === 'LEVEL_6') {
    openGolden44ChartUI();
    return;
  }
  if (state.stage === 'LEVEL_2') {
    launchStageStampDiscovery('LEVEL_2', 'l2_trebles', { forceSlate: true });
    return;
  }
  if (STAGE_STAMPS[state.stage]) {
    const stId = state.stage;
    const stMeta = STAGES.find(s => s.id === stId);
    const curSp = getCurrentStageStamp(stId);
    openStageStampsHubModal({
      stageId: stId,
      stageTitle: stMeta ? stMeta.short : stId,
      progress: mastery.getStageStampProgress(stId),
      activeStampId: curSp ? curSp.id : null,
      onSelectStamp: (sid) => selectStageStamp(stId, sid, { autoLaunchDiscovery: false }),
      onLaunchSlate: (sid) => launchStageStampDiscovery(stId, sid, { forceSlate: true }),
      onLaunchFlash: (sid) => launchStageStampDiscovery(stId, sid, { forceFlash: true }),
    });
  }
});
if (elComboExitBtn) elComboExitBtn.addEventListener('click', () => {
  elComboExitBtn.blur();
  claimPlayerControl();
  if (state.clinicActive) {
    stop3BeatClinic({ markSeen: true, restore: true, feedback: `Exited ${state.clinicUseOche ? 'Oche Clinic' : '3-Beat Clinic'} — replay anytime in Menu → Challenges or Settings!` });
    return;
  }
  if (state.g44Exam && state.g44Exam.active) {
    state.g44Exam = null;
    updateHudStats();
    loadChallenge(nextChallengeForStage('LEVEL_6'));
    setFeedback('Returned to standard Level 6 Golden 44 practice!', 'cue');
    return;
  }
  state.sectorComboTarget = 'off';
  updateHudStats();
  setFeedback('Returned to standard Level 3 Croupier progression!', 'cue');
  loadChallenge(nextChallengeForStage('LEVEL_3'));
});
if (elBriefDemoBtn) elBriefDemoBtn.addEventListener('click', () => {
  const sid = elBriefDemoBtn.dataset.stageId || state.stage;
  closeStageBriefing();
  startLevelIntro(sid, { silentIntro: true });
});
document.getElementById('briefing-start').addEventListener('click', closeStageBriefing);
document.getElementById('briefing-x').addEventListener('click', closeStageBriefing);
elBriefBg.addEventListener('click', (e) => { if (e.target === elBriefBg) closeStageBriefing(); });
document.getElementById('hint-btn').addEventListener('click', () => {
  if (state.tutorialActive) {
    setFeedback('Cue [H] lights up live board hints during play — finish or Exit [Esc] the tutorial first!', 'cue');
    return;
  }
  if (state.kevDemoActive) stopKevBoardDemo({ restoreChallenge: true });
  claimPlayerControl(); applyChallengeHint(false);
});
const nextShotAction = () => {
  if (state.tutorialActive) {
    renderTutorialStep(state.tutorialIdx + 1);
    return;
  }
  if (state.kevDemoActive) {
    stopKevBoardDemo({ restoreChallenge: false });
    loadChallenge(nextChallengeForStage(state.stage));
    return;
  }
  closeDrawer();
  claimPlayerControl();
  if (state.inTrial) { setFeedback("No skipping in a Pub Trial — finish the shot, sunshine!", 'warn'); return; }
  loadChallenge(nextChallengeForStage(state.stage));
};
const elBtnSkip = document.getElementById('skip-btn');
if (elBtnSkip) elBtnSkip.addEventListener('click', nextShotAction);
const elBtnDrawerNext = document.getElementById('drawer-next-btn');
if (elBtnDrawerNext) elBtnDrawerNext.addEventListener('click', nextShotAction);
if (elDrawerPaceBtn) elDrawerPaceBtn.addEventListener('click', () => {
  claimPlayerControl();
  const next = DIFFICULTY_ORDER[(DIFFICULTY_ORDER.indexOf(state.difficulty) + 1) % DIFFICULTY_ORDER.length];
  setDifficulty(next, true);
  if (elDrawerBg.classList.contains('open')) renderDrawer();
});
if (elDrawerVoiceBtn) elDrawerVoiceBtn.addEventListener('click', () => {
  trev.toggleVoice(true);
  if (elDrawerBg.classList.contains('open')) renderDrawer();
});
const elBtnMenu = document.getElementById('menu-btn');
if (elBtnMenu) elBtnMenu.addEventListener('click', () => openDrawer('stages'));
document.getElementById('open-stages-btn').addEventListener('click', () => openDrawer('stages'));
const elBtnLedger = document.getElementById('ledger-btn');
if (elBtnLedger) elBtnLedger.addEventListener('click', () => openDrawer('ledger'));
const elBtnHelp = document.getElementById('help-btn');
if (elBtnHelp) elBtnHelp.addEventListener('click', () => openDrawer('howto'));
document.getElementById('welcome-close').addEventListener('click', dismissWelcome);
document.getElementById('levelup-close').addEventListener('click', () => {
  elLevelUp.classList.remove('show');
  if (state.busy && !state.advanceTimerId) loadChallenge(nextChallengeForStage(state.stage));
});
function openMenuTour(startLevel0OnGo = true) {
  openTrevTheater('MENU_TOUR', {
    isReview: false,
    onGo: () => {
      mastery.data.seenMenuTour = true;
      mastery.data.welcomed = true;
      mastery.save();
      if (startLevel0OnGo) selectStage('CALIBRATION', true, false);
    },
    onSkip: () => {
      mastery.data.seenMenuTour = true;
      mastery.data.welcomed = true;
      mastery.save();
      dismissWelcome();
      selectStage('LEVEL_0', true);
    },
  });
}

if (elTheaterGo)     elTheaterGo.addEventListener('click', () => closeTrevTheater('go'));
if (elTheaterDemo)   elTheaterDemo.addEventListener('click', () => closeTrevTheater('demo'));
if (elTheaterSkip)   elTheaterSkip.addEventListener('click', () => closeTrevTheater('skip'));
if (elTheaterX)      elTheaterX.addEventListener('click', () => closeTrevTheater('skip'));
if (elKevDemoPrev) elKevDemoPrev.addEventListener('click', (e) => {
  e.stopPropagation();
  const kd = state.kevDemo;
  if (!state.kevDemoActive || !kd || !kd.demo) return;
  const beats = kd.demo.beats || [];
  if (kd.inPractice) jumpKevDemoBeat(Math.max(0, beats.length - 1), { manual: true });
  else jumpKevDemoBeat(kd.lastBeatIdx - 1, { manual: true });
});
if (elKevDemoNext) elKevDemoNext.addEventListener('click', (e) => {
  e.stopPropagation();
  const kd = state.kevDemo;
  if (!state.kevDemoActive || !kd || !kd.demo || kd.inPractice) return;
  const beats = kd.demo.beats || [];
  if (kd.lastBeatIdx >= beats.length - 1 && kd.demo.practice) enterKevDemoPractice();
  else jumpKevDemoBeat(kd.lastBeatIdx + 1, { manual: true });
});
if (elKevDemoTry) elKevDemoTry.addEventListener('click', (e) => {
  e.stopPropagation();
  enterKevDemoPractice();
});
if (elKevDemoReplay) elKevDemoReplay.addEventListener('click', (e) => {
  e.stopPropagation();
  if (state.kevDemo && state.kevDemo.id) startKevBoardDemo(state.kevDemo.id, { onDone: state.kevDemo.onDone });
});
if (elKevDemoDone)   elKevDemoDone.addEventListener('click', (e) => {
  e.stopPropagation();
  stopKevBoardDemo({ restoreChallenge: true });
});
if (elTutSkip) elTutSkip.addEventListener('click', (e) => {
  e.stopPropagation();
  stopTrevTutorial(state.tutorialReturnStage || 'LEVEL_0');
});
if (elTheaterReplay) elTheaterReplay.addEventListener('click', () => {
  const ctx = state.theaterCtx;
  if (!ctx || !ctx.lesson) return;
  if (!audio.ctx) { audio.unlock(); syncSoundPillUI(); }
  trev.speakNow(ctx.lesson.quote, ctx.lesson.clipId, null, null, { forceReplay: true });
});
if (elTheaterBanterBtn) elTheaterBanterBtn.addEventListener('click', () => playTheaterBanter());
if (elTheater) elTheater.addEventListener('click', (e) => { if (e.target === elTheater) closeTrevTheater('skip'); });

if (elMFinishPill) elMFinishPill.addEventListener('click', () => {
  elMFinishPill.blur();
  claimPlayerControl();
  state.matchFinishThrow = !state.matchFinishThrow;
  mastery.data.matchFinishThrow = state.matchFinishThrow;
  mastery.save();
  updateHudStats();
  setFeedback(state.matchFinishThrow
    ? 'Match-Finish Throw ON — throw the winning Double/Bull with 3-Beat Oche Rhythm & Match-Dart Nerves!'
    : 'Match-Finish Throw Off — tap the finishing double directly for rapid maths drills.', 'cue');
});

const elWTour = document.getElementById('w-tour');
if (elWTour) elWTour.addEventListener('click', () => { dismissWelcome(); startTrevTutorial(0); });
document.getElementById('w-start-0a').addEventListener('click', () => {
  if (!mastery.data.seenMenuTour) openMenuTour(true);
  else selectStage('LEVEL_0', true);
});
document.getElementById('w-calib').addEventListener('click', () => selectStage('CALIBRATION', true));
document.getElementById('w-howto').addEventListener('click', () => { dismissWelcome(); openDrawer('howto'); });
document.getElementById('aim-throw-btn').addEventListener('click', () => releaseAimGauge());

// Tactile Oche Pullback & Release Grip Pad pointer handlers (touch + mouse — relative pull, zero thumb occlusion!)
if (elAimOchePad) {
  elAimOchePad.addEventListener('pointerdown', (e) => {
    if (!aimGauge.active || !aimGauge.isOche) return;
    if (e.pointerType !== 'touch' && e.button !== 0) return;
    e.preventDefault();
    e.stopPropagation();
    if (e.pointerType === 'touch') state.isTouch = true;
    if (!audio.ctx) { audio.unlock(); syncSoundPillUI(); }
    else audio.ensureResumed();
    const oche = aimGauge.oche;
    if (oche.state !== 'armed') return;
    oche.state = 'pulling';
    document.body.classList.add('oche-pulling');
    document.body.classList.remove('m-coach-peek');
    oche.pointerId = e.pointerId;
    oche.viaSpace = false;
    oche.startX = e.clientX;
    oche.startY = e.clientY;
    oche.pullNorm = 0;
    oche.maxPullNorm = 0;
    oche.steerU = 0;
    oche.lockedHorizU = null;
    oche.pullStartedAt = performance.now();
    oche.pullMoveStartedAt = 0;
    oche.drawTempoMult = 1.0;
    oche.resetConsumedThisPull = false;
    oche.arcT = 0;
    oche.overheldSec = 0;
    oche.lastTickIdx = -1;
    oche.pauseChimed = false;
    try { elAimOchePad.setPointerCapture(e.pointerId); } catch (_) {}
    triggerHaptic(8);
    updateAimGauge(0);
  });
  elAimOchePad.addEventListener('pointermove', (e) => {
    if (!aimGauge.active || !aimGauge.isOche) return;
    const oche = aimGauge.oche;
    if (oche.state === 'armed' || oche.viaSpace || e.pointerId !== oche.pointerId) return;
    e.preventDefault();
    const dy = Math.max(0, e.clientY - oche.startY);
    const dx = e.clientX - oche.startX;
    const pullSpanPx = state.isTouch ? 74 : 82;
    const gain = (oche.ocheCfg && Number.isFinite(oche.ocheCfg.steerGain)) ? oche.ocheCfg.steerGain : 0.74;
    oche.pullNorm = Math.max(0, Math.min(1, dy / pullSpanPx));
    oche.maxPullNorm = Math.max(oche.maxPullNorm, oche.pullNorm);
    // Horizontal steering with +-18px touch thumb-arc deadzone (prevents natural one-handed thumb curve pulling into 5/1!)
    if (oche.state === 'pulling') {
      oche.steerU = computeOcheThumbSteer(dx, gain, state.isTouch ? 18 : 10);
      if (!oche.pullMoveStartedAt && oche.pullNorm >= 0.12) {
        oche.pullMoveStartedAt = performance.now();
      } else if (oche.pullNorm < 0.08) {
        oche.pullMoveStartedAt = 0;
      }
    }
    if (oche.state === 'pulling' && oche.pullNorm >= OCHE_DRAW_PAUSE_THRESHOLD) {
      // Update live horizU first with current steerU, then LOCK horizontal plane (5 <-> 20 <-> 1) right at PAUSE!
      updateAimGauge(0);
      oche.lockedHorizU = aimGauge.horizU;
      const moveStart = oche.pullMoveStartedAt || oche.pullStartedAt || performance.now();
      oche.drawTempoMult = computeOcheDrawTempoMult(performance.now() - moveStart);
      oche.state = 'paused';
      oche.arcT = 0;
      oche.overheldSec = 0;
      oche.lastTickIdx = -1;
      if (!oche.pauseChimed) {
        oche.pauseChimed = true;
        audio.playOchePause(oche.rhythmPreview ? oche.rhythmPreview.streak : 0);
        triggerHaptic(12);
      }
    } else if (oche.state === 'paused' && oche.pullNorm < OCHE_DRAW_CANCEL_THRESHOLD && oche.resetsUsed < OCHE_MAX_RESETS_PER_DART) {
      // Anti-cheese 1-reset step-back: consumes the 1 allowed reset immediately (even if dragging straight back down!)
      oche.state = 'pulling';
    document.body.classList.add('oche-pulling');
    document.body.classList.remove('m-coach-peek');
      oche.lockedHorizU = null;
      oche.resetsUsed += 1;
      oche.resetConsumedThisPull = true;
      state.visitRhythm = { lastThrowAt: 0, lastIntervalMs: 0, streak: 0, label: null };
      oche.arcT = 0;
      oche.overheldSec = 0;
      oche.lastTickIdx = -1;
      oche.pauseChimed = false;
    }
    updateAimGauge(0);
  });
  const onOchePointerEnd = (e, isCancel = false) => {
    if (!aimGauge.active || !aimGauge.isOche) return;
    const oche = aimGauge.oche;
    if (oche.state === 'armed' || oche.viaSpace || e.pointerId !== oche.pointerId) return;
    e.preventDefault();
    try { elAimOchePad.releasePointerCapture(e.pointerId); } catch (_) {}
    if (isCancel) {
      resetOchePullState();
      return;
    }
    commitOcheRelease();
  };
  elAimOchePad.addEventListener('pointerup', (e) => onOchePointerEnd(e, false));
  elAimOchePad.addEventListener('pointercancel', (e) => onOchePointerEnd(e, true));
}

window.addEventListener('keyup', (e) => {
  if (!aimGauge.active || !aimGauge.isOche || !aimGauge.oche.viaSpace) return;
  if (e.key === 'ArrowLeft' || e.key === 'ArrowRight' || e.key.toLowerCase() === 'a' || e.key.toLowerCase() === 'd') {
    aimGauge.oche.keySteerDir = 0;
    return;
  }
  if (e.key === ' ') {
    e.preventDefault();
    const heldMs = performance.now() - (aimGauge.oche.spaceDownAt || 0);
    if (heldMs < 130 && aimGauge.oche.state !== 'paused') {
      resetOchePullState('Hold [Space] down to reach the PAUSE line, then release on GREEN!');
      return;
    }
    commitOcheRelease();
  }
});

if (elAimBeatBtn) elAimBeatBtn.addEventListener('click', (e) => {
  e.stopPropagation();
  elAimBeatBtn.blur();
  state.aimMode = state.aimMode === 'oche' ? '2beat' : state.aimMode === '2beat' ? '3beat' : 'oche';
  mastery.data.aimMode = state.aimMode;
  mastery.save();
  const nowOche = state.aimMode === 'oche';
  const now2 = state.aimMode === '2beat';
  if (aimGauge.active) {
    const savedMode = aimGauge.mode;
    const savedBed = aimGauge.aimedBed;
    const savedXY = aimGauge.baseAimXY || aimGauge.aimXY;
    const savedCtx = aimGauge.finishCtx;
    startAimGauge(savedMode, savedBed, savedXY, savedCtx);
  }
  if (state.challenge && (state.challenge.kind === 'match501' || state.challenge.kind === 'countdown301')) {
    syncX01LeftSlate(state.challenge.kind === 'countdown301' ? '301' : '501');
  }
  setFeedback(nowOche
    ? 'Oche Pullback & Release ON — pull down to PAUSE, steer straight & lift on GREEN!'
    : now2
      ? 'Smooth 2-Beat ON (Line + Height) — tap again anytime for 3-Beat or Oche Throw!'
      : '3-Beat Focus ON (Focus + Line + Height) — tap again anytime for Oche Throw!', 'cue');
});
document.getElementById('aim-cancel-btn').addEventListener('click', () => {
  cancelAimGauge();
  updateRelockPill();
  setFeedback('Aim cancelled — pick any bed on the 3D board to re-aim.', 'cue');
});
elRelockPill.addEventListener('click', () => {
  claimPlayerControl();
  relockLastAim();
});
elTrialBtn.addEventListener('click', () => startLevelTrial(state.stage));
elGhostPill.title = 'Click to toggle Ghost Demo / Your Throw';
elGhostPill.addEventListener('click', () => {
  state.ghostMode = !state.ghostMode;
  state.lastPlayerInputAt = performance.now();
  updateHudStats();
  if (state.ghostMode) {
    setFeedback('Oche Ghost Demo active — click any 3D bed anytime to take over.', 'cue');
    state.ghostTimer = 0.6;
  } else {
    setFeedback('You have the darts! Click the 3D board or type scores.', 'cue');
  }
});
document.getElementById('drawer-close').addEventListener('click', closeDrawer);
elDrawerBg.addEventListener('click', (e) => { if (e.target === elDrawerBg) closeDrawer(); });

elSoundPill.addEventListener('click', () => {
  const on = audio.toggle();
  syncSoundPillUI();
  if (elDrawerBg.classList.contains('open')) renderDrawer();
  if (on) {
    audio.playBell('ok');
    if (trev.voiceMode === 'cockney') {
      trevClips.preload(['welcome_pips', 'first_pip', 'praise_01', 'praise_02', 'miss_01', 'pint_classic', 'sub_trick_intro']);
    }
    if (!trev.voiceOn) {
      setFeedback('Pub sound ON — spoken voices are currently OFF (tap 🔇 Voices Off or Menu → Settings to enable)', 'cue');
    } else {
      trev.say("Wahey, sound's up! Hear the regulars chatting and the jukebox in the corner? Proper East End boozer now.", {
        mood: 'toast', holdMs: 2800, speak: true, allowInGhost: true, clipId: 'sound_on',
      });
    }
  } else {
    trevClips.cancelPending();
    kokoro.cancelPending();
    if ('speechSynthesis' in window) window.speechSynthesis.cancel();
  }
});
const elVoicePill = document.getElementById('voice-pill');
if (elVoicePill) {
  elVoicePill.addEventListener('click', () => trev.toggleVoice(true));
}

if (elMSoundBtn) {
  elMSoundBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    if (elSoundPill) elSoundPill.click();
  });
}

function syncMobileDrawerNav() {
  const sub = state.drawerSubTab || 'career';
  const activeKey = drawerTab === 'ledger'
    ? 'ledger'
    : drawerTab === 'howto'
      ? 'howto'
      : sub;
  if (elDrawerMNav) {
    elDrawerMNav.querySelectorAll('.dm-tab').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.mhub === activeKey);
    });
  }
  if (elDrawerHowtoBtn) {
    elDrawerHowtoBtn.classList.toggle('active', drawerTab === 'howto');
  }
  if (elDrawerMTitle) {
    const titles = {
      career: 'PUB CAREER',
      match: 'MATCH NIGHT',
      arcade: 'CHALLENGES & DRILLS',
      ledger: 'MASTERY LEDGER',
      settings: 'SETTINGS & AUDIO',
      howto: 'HOW TO PLAY',
    };
    elDrawerMTitle.textContent = titles[activeKey] || 'PUB HUB';
  }
}

let drawerTab = 'stages';
document.querySelectorAll('.dtab').forEach(tab => {
  tab.addEventListener('click', () => {
    drawerTab = tab.dataset.tab;
    document.querySelectorAll('.dtab').forEach(t => t.classList.toggle('active', t.dataset.tab === drawerTab));
    syncMobileDrawerNav();
    renderDrawer();
  });
});
if (elDrawerMNav) {
  elDrawerMNav.querySelectorAll('.dm-tab').forEach(btn => {
    btn.addEventListener('click', () => {
      const key = btn.dataset.mhub;
      if (key === 'ledger') {
        drawerTab = 'ledger';
      } else {
        drawerTab = 'stages';
        state.drawerSubTab = key || 'career';
      }
      document.querySelectorAll('.dtab').forEach(t => t.classList.toggle('active', t.dataset.tab === drawerTab));
      syncMobileDrawerNav();
      renderDrawer();
    });
  });
}
if (elDrawerHowtoBtn) {
  elDrawerHowtoBtn.addEventListener('click', () => {
    drawerTab = drawerTab === 'howto' ? 'stages' : 'howto';
    document.querySelectorAll('.dtab').forEach(t => t.classList.toggle('active', t.dataset.tab === drawerTab));
    syncMobileDrawerNav();
    renderDrawer();
  });
}

function openDrawer(tab = 'stages') {
  cancelAimGauge();
  drawerTab = tab;
  document.querySelectorAll('.dtab').forEach(t => t.classList.toggle('active', t.dataset.tab === drawerTab));
  syncMobileDrawerNav();
  elDrawerBg.classList.add('open');
  renderDrawer();
}
function closeDrawer(skipFallback = false) {
  const wasOpen = elDrawerBg.classList.contains('open');
  elDrawerBg.classList.remove('open');
  if (wasOpen && !skipFallback && !state.tutorialActive && !state.kevDemoActive && !state.challenge && !state.spectator.active) {
    selectStage(state.stage || 'LEVEL_0', true, false);
    return;
  }
  updateRelockPill();
}

function stageProgressPct(stageId) {
  let ids = [];
  if (stageId === 'LEVEL_0') ids = BOARD_BASICS_ITEMS.map(x => x.id);
  else if (stageId === 'LEVEL_1') ids = [...SECTORS.map(s => 'D' + s), 'BULL'];
  else if (stageId === 'LEVEL_2') ids = SECTORS.map(n => 'T' + n);
  else if (stageId === 'LEVEL_3') ids = MARKING_ITEMS.map(x => x.id);
  else if (stageId === 'LEVEL_4') return Math.round((mastery.getPips('LEVEL_4') / PRACTICE_PIPS_NEEDED) * 100);
  else if (stageId === 'LEVEL_5') ids = BELOW_60_ITEMS.map(x => x.id);
  else if (stageId === 'LEVEL_6') ids = GOLDEN_44.map(x => 'G44_' + x.score);
  else if (stageId === 'LEVEL_7') ids = [...MISS_RULE_ITEMS.map(m => m.id), ...TON_PLUS_ITEMS.map(x => x.id)];
  else if (stageId === 'LEVEL_8') ids = [...SODS_LAW_ITEMS.map(x => x.id), ...BOARD_AUDIT_101_109.map(x => x.id), ...BOGEY_ITEMS.map(x => x.id)];
  else if (stageId === 'LEVEL_9') return mastery.getStars('LEVEL_9') > 0 ? 100 : 0;
  else return 0;
  const ok = ids.filter(id => mastery.get(id).ok >= 1).length;
  return ids.length ? Math.round((ok / ids.length) * 100) : 0;
}

function countWeakSpotItems() {
  const all = Object.values(mastery.data.items || {});
  return all.filter(st => st && (st.miss > 0 || (st.ok > 0 && st.bestMs >= 2900))).length;
}

function openGolden44ChartUI() {
  claimPlayerControl();
  cancelAimGauge();
  closeDrawer();
  const curSp = getCurrentL6Stamp();
  openGolden44WallChart({
    mastery,
    activeStampId: curSp ? curSp.id : 's1_greens',
    onStartExam: (cfg) => startGolden44Exam(cfg),
    onWatchGreensDemo: () => startKevBoardDemo('kev_tip_g44_greens'),
    onSelectStamp: (sid) => selectLevel6Stamp(sid, { autoLaunchDiscovery: true }),
    onOpenSlate: (sid) => {
      state.stage = 'LEVEL_6';
      launchLevel6StampDiscovery(sid, { forceSlate: true });
    },
    onOpenFlash: (sid) => {
      state.stage = 'LEVEL_6';
      launchLevel6StampDiscovery(sid, { forceFlash: true });
    },
    onClose: () => updateRelockPill(),
  });
}

function startGolden44Exam({ mode = 'full44', familyId = null, weakScores = [] } = {}) {
  if (state.advanceTimerId) { clearTimeout(state.advanceTimerId); state.advanceTimerId = null; }
  state.busy = false;
  if (state.tutorialActive) stopTrevTutorial(null, { skipReload: true });
  if (state.kevDemoActive) stopKevBoardDemo({ restoreChallenge: false });
  stopSpectatorMode();
  cancelAimGauge();
  closeStageBriefing();
  claimPlayerControl();
  dismissWelcome();
  elLevelUp.classList.remove('show');
  state.inIntroDemo = false;
  state.introDemo = null;
  state.inTrial = false;
  state.trialQueue = [];
  clearArcadeSubmodes();
  closeDrawer();
  state.stage = 'LEVEL_6';
  state.g44Exam = createGolden44ExamState({ mode, familyId, weakScores });
  updateHudStats();
  loadChallenge(nextChallengeForStage('LEVEL_6'));
  setFeedback(`🎯 ${state.g44Exam.label} (${state.g44Exam.total} checkouts · Zero Hints) — show Kev you know 'em cold!`, 'cue');
}

function finishGolden44Exam() {
  const ex = state.g44Exam;
  if (!ex) return;
  ex.active = false;
  state.g44Exam = null;
  state.busy = false;
  const rep = gradeGolden44Exam(ex.results);
  mastery.recordG44Exam(rep);
  const beforeStamps = mastery.getLevel6StampProgress();
  const passedTestOut = !beforeStamps.trialUnlocked && (
    (ex.mode === 'quick15' && rep.okCount >= 13) ||
    (ex.mode === 'full44' && rep.okCount >= 38)
  );
  if (passedTestOut) {
    mastery.unlockLevel6ViaTestOut();
    spawnCallout('🏆 TEST-OUT PASSED · 5/5 STAMPS!', { center: true, style: 'big' });
    setFeedback(`🏆 Quick-15 Test Out nailed (${rep.okCount}/${rep.total}) — all 5 Pub Stamps & 10-Shot Trial unlocked!`, 'ok');
  }
  if (rep.perfect44) {
    audio.playCrowdRoar(1.35);
    spawnBurst(0, 0.25, 'gold');
    spawnCallout('👑 44/44 GOLDEN 44 MASTERED!', { center: true, style: 'big' });
    trev.say("Leave it out, pal! Forty-four out of forty-four cold — Ally Pally's gonna be ringing your mobile!", {
      mood: 'crown', holdMs: 4600, forceOpen: true, speak: false,
    });
  } else if (rep.pct >= 85) {
    audio.playApplause();
    spawnBurst(0, 0.25, 'gold');
  }
  updateHudStats();
  openGolden44ExamReport({
    examState: ex,
    mastery,
    onStartExam: (cfg) => startGolden44Exam(cfg),
    onOpenChart: () => openGolden44ChartUI(),
    onClose: () => {
      loadChallenge(nextChallengeForStage('LEVEL_6'));
    },
  });
}

function finishWarmUpRun() {
  const wr = state.warmUpRun;
  if (!wr) return;
  const returnStage = wr.returnStage || state.stage || 'LEVEL_1';
  const isFirstPint = wr.mode === 'first_pint';
  const ok = wr.ok || 0;
  const total = wr.total || 5;
  state.weakSpotMode = false;
  state.warmUpRun = null;
  state.busy = false;
  showNumpad(false);
  let bonusTxt = '';
  if (isFirstPint) {
    const fp = mastery.recordFirstPintWarmUp(getDailyDateKey(), { bonusXp: 50 });
    state.flowBank.meter = Math.max(state.flowBank.meter || 0, 55);
    state.mathFlow = flowStateFromMeter(state.flowBank.meter);
    mastery.data.flowBank = { ...state.flowBank };
    mastery.save();
    renderFlowBarUI(55, false);
    bonusTxt = fp.xpBonus > 0 ? ` · +${fp.xpBonus} XP Bonus · ⚡ Flow Boosted to 55%!` : ' · ⚡ Flow Boosted to 55%!';
  }
  audio.playCrowdRoar(0.95);
  spawnBurst(0, 0.25, 'gold');
  spawnCallout(isFirstPint ? '🍺 FIRST PINT WARM-UP DONE! 55% FLOW!' : `🎯 BOTTLENECK DRILL ${ok}/${total}!`, { center: true, style: 'gold' });
  trev.say(
    isFirstPint
      ? `Lovely warm-up, mate! Five spaced arrows done (${ok}/${total}) — your throwing arm's warm at 55% Flow and your Brass Stars never fade!`
      : `Proper grafting, sunshine! ${ok} out of ${total} on your sharpest bottlenecks — go take that straight back to the board!`,
    { mood: 'toast', holdMs: 4200, forceOpen: true, speak: true, clipId: 'praise_01' }
  );
  const retSt = STAGES.find(s => s.id === returnStage);
  showLevelUpBanner(
    isFirstPint ? `🍺 First Pint Warm-Up Complete! (${ok}/${total})` : `🎯 Bottleneck Drill Complete! (${ok}/${total})`,
    isFirstPint
      ? `Warm-up arrows refreshed (${ok}/${total} clean)${bonusTxt} Ready for your next Career session!`
      : `Targeted your slowest/missed beds (${ok}/${total} clean). Ready to step back into ${retSt ? retSt.short : returnStage}!`,
    [
      { label: `Back to ${retSt ? retSt.short : 'Career'} →`, onClick: () => selectStage(returnStage, true, false) },
      { label: 'Run 5 More Spaced Arrows', ghost: true, onClick: () => startWeakSpotWarmUp({ mode: wr.mode, focusIds: wr.focusIds, returnStage }) },
    ]
  );
  updateHudStats();
}

function startWeakSpotWarmUp({ mode = 'first_pint', focusIds = [], returnStage = null, total = 5 } = {}) {
  if (state.advanceTimerId) { clearTimeout(state.advanceTimerId); state.advanceTimerId = null; }
  state.busy = false;
  if (state.tutorialActive) stopTrevTutorial(null, { skipReload: true });
  if (state.kevDemoActive) stopKevBoardDemo({ restoreChallenge: false });
  stopSpectatorMode();
  cancelAimGauge();
  closeStageBriefing();
  claimPlayerControl();
  dismissWelcome();
  elLevelUp.classList.remove('show');
  state.inIntroDemo = false;
  state.introDemo = null;
  if (elIntroSkipBtn) elIntroSkipBtn.classList.remove('visible');
  state.inTrial = false;
  state.trialQueue = [];
  state.lastL3SubStage = null;
  state.lastSubStage = null;
  const prevStage = returnStage || state.stage || 'LEVEL_1';
  clearArcadeSubmodes();
  state.weakSpotMode = true;
  state.warmUpRun = mode === 'open'
    ? null
    : { mode, total: Math.max(3, total || 5), done: 0, ok: 0, focusIds: Array.isArray(focusIds) ? focusIds.slice(0, 8) : [], returnStage: prevStage };
  closeDrawer();
  const n = mastery.getDueReviewCount();
  if (mode === 'bottleneck') {
    setFeedback(`🎯 Attack Your Bottleneck (5 arrows): hammering your slowest & missed beds right now!`, 'cue');
  } else if (mode === 'first_pint') {
    setFeedback(n > 0
      ? `🍺 First Pint Warm-Up (5 due arrows · 2× XP + 55% Flow Boost): ${n} spaced items ready!`
      : '🍺 First Pint Warm-Up (5 classic pub stumpers · 2× XP + 55% Flow Boost)!', 'cue');
  } else {
    setFeedback(n > 0
      ? `🎯 Weak-Spot Warm-Up: drilling your ${n} due & slow beds across the board!`
      : '🎯 Weak-Spot Warm-Up: drilling classic notorious pub beds (T14, D14, T17, 75 FDI, 104 trap)!', 'cue');
  }
  loadChallenge(nextChallengeForStage(state.stage));
  renderProgressSlate();
}

function startExtraChallenge(challengeId) {
  const meta = (EXTRA_CHALLENGES || []).find(c => c.id === challengeId);
  if (!meta) return;
  if (!mastery.isChallengeUnlocked(challengeId)) {
    const reqStage = STAGES.find(s => s.id === meta.unlockStage);
    const reqName = reqStage ? reqStage.short : meta.unlockStage;
    const label = meta.title || meta.name;
    setFeedback(`${label} unlocks once you earn 1 Brass Star on ${reqName}!`, 'warn');
    return;
  }
  if (state.advanceTimerId) { clearTimeout(state.advanceTimerId); state.advanceTimerId = null; }
  state.busy = false;
  if (state.tutorialActive) stopTrevTutorial(null, { skipReload: true });
  if (state.kevDemoActive) stopKevBoardDemo({ restoreChallenge: false });
  stopSpectatorMode();
  cancelAimGauge();
  closeStageBriefing();
  claimPlayerControl();
  dismissWelcome();
  elLevelUp.classList.remove('show');
  state.inIntroDemo = false;
  state.introDemo = null;
  if (elIntroSkipBtn) elIntroSkipBtn.classList.remove('visible');
  state.inTrial = false;
  state.trialQueue = [];
  state.inIntroDemo = false;
  state.introDemo = null;
  state.lastL3SubStage = null;
  state.lastSubStage = null;
  clearArcadeSubmodes();
  closeDrawer();

  const st = challengeId === 'bobs27'
    ? createBobs27State()
    : challengeId === 'catch40'
      ? createCatch40State({ sprintCount: 10 })
      : challengeId === 'pro_ev'
        ? createProEvDrillState({ tier: mastery.getProSkillTier() })
        : createClimb121State({ start: 121, dartsAllowed: 9 });
  state.extraChallenge = { id: challengeId, st, meta };
  state.challenge = { kind: 'extra_challenge', id: 'EC_' + challengeId, phase: 'throw', darts: [], dartCoords: [], speedMs: 18000 };
  clearDarts();
  clearGroup(overlayGroup);
  clearVisitDartReadout();
  renderExtraChallengeUI();
  setFeedback(`${meta.title} live! ${meta.desc}`, 'cue');
}

function renderExtraChallengeUI() {
  const ec = state.extraChallenge;
  if (!ec) return;
  const { id, st } = ec;
  const V = actionVerb();
  showNumpad(false);
  elRivalTag.style.display = 'none';
  elBridgeTag.style.display = 'none';
  if (id === 'bobs27') {
    const tgt = st.target || 'BULL';
    const tgtVal = bedValue(tgt);
    const leftInVisit = Math.max(1, 3 - (st.dartInVisit || 0));
    state.dartsLeft = leftInVisit;
    state.remainingScore = st.score;
    elPromptSub.textContent = `Bob's 27 · Target ${st.targetIdx + 1}/${BOBS_27_TARGETS.length} (${tgt})`;
    elScoreBig.textContent = `${tgt} · ${st.score}pt`;
    elPromptTask.textContent = `${V} ${tgt} (${leftInVisit} dart${leftInVisit === 1 ? '' : 's'} left · Hit +${tgtVal} / 3 Misses −${tgtVal})`;
    showBoardOverlays({ highlights: [{ code: tgt, color: 0xf3cc7d, opacity: 0.45, pulse: true }] });
    renderChalkboard({
      header: "BOB'S 27 · DOUBLES",
      big: `${st.score} pts`,
      sub: `Aim ${tgt} (${leftInVisit}/3 darts left)`,
      lines: [
        `Target ${st.targetIdx + 1}/${BOBS_27_TARGETS.length}: ${tgt} (worth ${tgtVal})`,
        `Hits this visit: ${st.hitsInVisit || 0} · Best: ${mastery.getChallengeBest('bobs27')} pts`,
        'Hit adds double value · 0/3 subtracts it · Bust <= 0!',
      ],
    });
    renderLeftSlate({
      header: "BOB'S 27 · RULES",
      big: tgt,
      sub: `Start on 27 · Climb D1 → BULL`,
      chalkSteps: [
        { badge: '①', text: `3 darts at ${tgt} (worth ${tgtVal} pts each)`, state: 'active' },
        { badge: '②', text: `Every hit adds +${tgtVal} · 0/3 misses subtracts −${tgtVal}`, state: 'next' },
        { badge: '★', text: 'Stay above 0 all the way through Bullseye!', state: 'next' },
      ],
      footer: `Personal Best: ${mastery.getChallengeBest('bobs27')} pts`,
    });
  } else if (id === 'catch40') {
    const rem = st.rem;
    const totalT = st.targets.length;
    const dartsLeftTotal = Math.max(1, 6 - (st.dartInTarget || 0));
    const leftInVisit = Math.max(1, 3 - (st.dartInVisit || 0));
    state.dartsLeft = Math.min(leftInVisit, dartsLeftTotal);
    state.remainingScore = rem;
    elPromptSub.textContent = `Catch 40 · #${st.targetIdx + 1}/${totalT} · ${st.points} pts (${dartsLeftTotal}d left)`;
    elScoreBig.textContent = String(rem);
    elPromptTask.textContent = `Check out ${rem} Double-Out (${dartsLeftTotal} dart${dartsLeftTotal === 1 ? '' : 's'} left for 3/2/1 pts)!`;
    clearGroup(overlayGroup);
    if (rem <= 90) setBridgeBadge(getFdiRule(rem));
    renderChalkboard({
      header: 'CATCH 40 · CHECKOUTS',
      big: rem,
      sub: `Target #${st.targetIdx + 1}/${totalT} · ${st.points} pts`,
      lines: [
        `Started ${st.targetScore} · Darts left: ${dartsLeftTotal}/6`,
        '2-darter = 3 pts · 3-darter = 2 pts · 4–6d = 1 pt',
        `Personal Best: ${mastery.getChallengeBest('catch40')} pts`,
      ],
    });
    renderLeftSlate({
      header: 'CATCH 40 · RULES',
      big: `${st.targetScore} OUT`,
      sub: `Target #${st.targetIdx + 1}/${totalT} · Double-Out`,
      chalkSteps: [
        { badge: '①', text: 'Check out in 2 darts = 3 pts · 3 darts = 2 pts', state: 'active' },
        { badge: '②', text: 'Check out in 4–6 darts = 1 pt · Fail = 0 pts', state: 'next' },
        { badge: '★', text: 'Use Golden 44 & Rule of 25/30/35 routes!', state: 'next' },
      ],
      footer: `Score: ${st.points} pts · Best: ${mastery.getChallengeBest('catch40')} pts`,
    });
  } else if (id === 'pro_ev') {
    const card = st.currentCard;
    if (!card) return;
    const tierLbl = st.tier === 'pub' ? 'Pub' : st.tier === 'pro' ? 'Pro' : 'County';
    const act = card.activeStats || card.stats[st.tier] || card.stats.county;
    state.dartsLeft = card.dartsLeft;
    state.remainingScore = card.score;
    elPromptSub.textContent = `Pro EV Masterclass · #${st.idx + 1}/${st.totalCards} (${tierLbl} Tier · ${card.dartsLeft}d Left)`;
    elScoreBig.textContent = String(card.score);
    elPromptTask.textContent = `${card.dartsLeft} dart${card.dartsLeft > 1 ? 's' : ''} on ${card.score} — ${V.toLowerCase()} the highest-EV Pro target! (Shortcut = ${card.shortcutBed})`;
    clearGroup(overlayGroup);
    setMethodBadge(`📊 ${card.principle.toUpperCase()}`, 'fdi-70');
    const prevCard = st.lastCard;
    const prevLines = prevCard ? [
      `Last (${prevCard.score}, ${prevCard.dartsLeft}d): Shortcut ${(prevCard.activeStats || prevCard.stats[st.tier]).shortcutPct}% vs Pro EV ${(prevCard.activeStats || prevCard.stats[st.tier]).proPct}%`,
      `Pro EV Route: ${prevCard.proRoute}`,
    ] : [
      `Mental Shortcuts capture ${st.shortcutEfficiencyPct}% of theoretical optimum`,
      `Pick the Stat-Optimal opener (+${act.gainPp} pp edge at ${tierLbl} tier!)`,
      'Pro EV = 3 pts · Mental Shortcut = 1 pt · Press [H] for Cue',
    ];
    renderChalkboard({
      header: `PRO EV · ${tierLbl.toUpperCase()} TIER`,
      big: `${card.score} (${card.dartsLeft}d)`,
      sub: `${card.principle} · ${st.points}/${st.maxPoints} pts`,
      lines: prevLines,
    });
    renderLeftSlate({
      header: 'SHORTCUT VS. PRO EV',
      big: `${st.points} pts`,
      sub: `Shot #${st.idx + 1}/${st.totalCards} · Best ${mastery.getChallengeBest('pro_ev')} pts`,
      chalkSteps: [
        { badge: '⚡', text: `Mental Shortcut (${card.shortcutRoute}): ${card.whyShortcutEasier}`, state: 'done' },
        { badge: '📊', text: `Upgrade Challenge: Find the Stat-Optimal bed (+${act.gainPp} pp EV!)`, state: 'active' },
        { badge: '★', text: '3 pts Stat-Optimal · 1 pt Shortcut · 0 pts Miss', state: 'next' },
      ],
      footer: `Switch Pub/County/Pro tier anytime in Settings`,
    });
  } else {
    const rem = st.rem;
    const leftInVisit = Math.max(1, 3 - (st.dartInVisit || 0));
    state.dartsLeft = Math.min(leftInVisit, st.dartsLeft);
    state.remainingScore = rem;
    elPromptSub.textContent = `121 Climb · Target ${st.target} (${st.dartsLeft}/${st.dartsAllowed} darts left)`;
    elScoreBig.textContent = String(rem);
    elPromptTask.textContent = `Pin ${rem} Double-Out in ${st.dartsLeft} dart${st.dartsLeft === 1 ? '' : 's'} to climb to ${st.target + 1}!`;
    clearGroup(overlayGroup);
    if (rem <= 90) setBridgeBadge(getFdiRule(rem));
    renderChalkboard({
      header: '121 CLIMB · 9 DARTS',
      big: rem,
      sub: `Climbing from ${st.target} · Best ${Math.max(st.highestCleared || 0, mastery.getChallengeBest('climb121')) || '—'}`,
      lines: [
        `Darts left: ${st.dartsLeft}/${st.dartsAllowed} · Clears: ${st.clears || 0}`,
        'Check out -> climb +1 · Fail in 9 -> step back -1',
        'Use Rule of 40 (+40), Rule of 43 (+43) & Golden 44!',
      ],
    });
    renderLeftSlate({
      header: '121 CLIMB · RULES',
      big: `${st.target} → ${st.target + 1}`,
      sub: `9 Darts Double-Out Ladder`,
      chalkSteps: [
        { badge: '①', text: `Take out ${st.target} in ${st.dartsAllowed} darts to climb +1`, state: 'active' },
        { badge: '②', text: 'Run out of darts → step back −1 (floor 121)', state: 'next' },
        { badge: '★', text: 'Avoid Ton-Plus Splash Traps & Bogey leaves!', state: 'next' },
      ],
      footer: `Clears: ${st.clears || 0} · Best: ${Math.max(st.highestCleared || 0, mastery.getChallengeBest('climb121')) || '—'}`,
    });
  }
  updateHudStats();
  if ((id === 'catch40' || id === 'climb121') && st.rem === 170) {
    trev.onBigFish170(`ec:${id}:${st.target || st.targetScore}:170`);
  }
}

function commitExtraChallengeDart(aimedBed, landedBed, pt, zone = 'amber', stability = 0.75) {
  const ec = state.extraChallenge;
  if (!ec || !ec.st) return;
  const { id } = ec;
  const prevSt = ec.st;
  let nextSt;
  let clearBoardNow = false;
  let isClutch = false;
  let isWireBounce = false;
  let calloutTxt = landedBed.code === 'MISS' ? 'MISS' : landedBed.code;
  let calloutStyle = 'ok';
  let fbTxt = '';

  if (id === 'bobs27') {
    nextSt = stepBobs27Dart(prevSt, landedBed);
    const hit = Boolean(nextSt.hit);
    isClutch = hit && nextSt.done && nextSt.status === 'won';
    calloutTxt = hit ? `${prevSt.target} HIT! +${bedValue(prevSt.target)}` : (landedBed.code === 'MISS' ? 'OUTSIDE WIRE' : landedBed.code);
    calloutStyle = hit ? 'gold' : 'warn';
    if (nextSt.targetCompleted) clearBoardNow = true;
    fbTxt = hit ? `Nailed ${prevSt.target}! Score now ${nextSt.score} pts.` : `Missed ${prevSt.target} — score ${nextSt.score} pts.`;
  } else if (id === 'catch40') {
    nextSt = stepCatch40Dart(prevSt, landedBed);
    if (nextSt.outcome === 'checkout') {
      isClutch = true;
      clearBoardNow = true;
      calloutTxt = `CHECKOUT! +${nextSt.pointsEarned} PTS`;
      calloutStyle = 'gold';
      fbTxt = `Pinned ${prevSt.targetScore} in ${nextSt.dartsUsedOnTarget} darts (+${nextSt.pointsEarned} pts · Total ${nextSt.points})!`;
    } else if (nextSt.bust && nextSt.targetCompleted) {
      isWireBounce = true;
      clearBoardNow = true;
      calloutTxt = 'BUST · 0 PTS';
      calloutStyle = 'warn';
      fbTxt = `Busted on ${prevSt.rem} (out of darts on ${prevSt.targetScore}) — moving to ${nextSt.targetScore || 'finish'}!`;
    } else if (nextSt.bust) {
      isWireBounce = true;
      clearBoardNow = true;
      calloutTxt = 'BUST!';
      calloutStyle = 'warn';
      fbTxt = `Busted on ${prevSt.rem} — resets to ${nextSt.rem}.`;
    } else if (nextSt.targetCompleted) {
      clearBoardNow = true;
      calloutTxt = '0 PTS · NEXT TARGET';
      calloutStyle = 'warn';
      fbTxt = `Out of darts on ${prevSt.targetScore} — moving to ${nextSt.targetScore || 'finish'}!`;
    } else {
      if (nextSt.dartInVisit === 0) clearBoardNow = true;
      calloutTxt = landedBed.code === 'MISS' ? 'MISS · 0' : `${landedBed.code} -> ${nextSt.rem}`;
      fbTxt = `${landedBed.code} (${landedBed.value}) leaves ${nextSt.rem} (${6 - nextSt.dartInTarget} darts left).`;
    }
  } else if (id === 'pro_ev') {
    nextSt = stepProEvDrillDart(prevSt, aimedBed);
    const lc = nextSt.lastCard;
    const ls = lc ? (lc.activeStats || lc.stats[prevSt.tier] || lc.stats.county) : null;
    clearBoardNow = true;
    if (nextSt.outcome === 'pro_ev') {
      isClutch = true;
      calloutTxt = `📊 PRO EV! +3 PTS (+${ls ? ls.gainPp : ''}pp)`;
      calloutStyle = 'gold';
      fbTxt = `Stat-Optimal ${aimedBed.code} on ${lc.score} (${lc.dartsLeft}d)! ${ls.shortcutPct}% -> ${ls.proPct}% (+${ls.gainPp} pp): ${lc.whyProHigherEv}`;
    } else if (nextSt.outcome === 'shortcut') {
      calloutTxt = `⚡ SHORTCUT +1 PT (PRO: ${lc.proBed})`;
      calloutStyle = 'ok';
      fbTxt = `Clean Shortcut (${lc.shortcutRoute}, ${ls.shortcutPct}%) — Pro EV upgrade is ${lc.proRoute} (${ls.proPct}%, +${ls.gainPp} pp): ${lc.whyProHigherEv}`;
    } else {
      isWireBounce = true;
      calloutTxt = `PRO EV: ${lc.proBed}`;
      calloutStyle = 'warn';
      fbTxt = `Not ${aimedBed.code}! On ${lc.score} (${lc.dartsLeft}d), Shortcut is ${lc.shortcutRoute} (${ls.shortcutPct}%) and Stat-Optimal Pro EV is ${lc.proRoute} (${ls.proPct}%, +${ls.gainPp} pp)!`;
    }
  } else {
    nextSt = stepClimb121Dart(prevSt, landedBed);
    if (nextSt.outcome === 'cleared') {
      isClutch = true;
      clearBoardNow = true;
      mastery.recordChallengeBest('climb121', prevSt.target);
      calloutTxt = `CLEARED ${prevSt.target}! -> ${nextSt.target}`;
      calloutStyle = 'gold';
      fbTxt = `Class finish on ${prevSt.target}! Climbing to ${nextSt.target}!`;
    } else if (nextSt.bust && nextSt.roundEnded) {
      isWireBounce = true;
      clearBoardNow = true;
      calloutTxt = `BUST · OUT OF DARTS -> ${nextSt.target}`;
      calloutStyle = 'warn';
      fbTxt = `Busted on ${prevSt.rem} (9 darts used on ${prevSt.target}) — stepping back to ${nextSt.target}. Go again!`;
    } else if (nextSt.bust) {
      isWireBounce = true;
      clearBoardNow = true;
      calloutTxt = 'BUST!';
      calloutStyle = 'warn';
      fbTxt = `Busted on ${prevSt.rem} — score stays ${nextSt.rem} (${nextSt.dartsLeft} darts left).`;
    } else if (nextSt.roundEnded) {
      clearBoardNow = true;
      calloutTxt = `OUT OF DARTS -> ${nextSt.target}`;
      calloutStyle = 'warn';
      fbTxt = `9 darts used on ${prevSt.target} — stepping back to ${nextSt.target}. Go again!`;
    } else {
      if (nextSt.dartInVisit === 0) clearBoardNow = true;
      calloutTxt = landedBed.code === 'MISS' ? 'MISS · 0' : `${landedBed.code} -> ${nextSt.rem}`;
      fbTxt = `${landedBed.code} leaves ${nextSt.rem} (${nextSt.dartsLeft}/${nextSt.dartsAllowed} darts left).`;
    }
  }

  throwDartTo(pt.x, pt.y, {
    kind: landedBed.ring === 'MISS' ? 'S' : landedBed.ring,
    wireTink: isWireBounce,
    stability,
    clutch: isClutch,
    ringHex: isClutch ? 0xffe494 : calloutStyle === 'gold' ? 0x7ae09f : null,
    ringScale: isClutch ? 4.2 : 2.8,
  });
  if (isClutch) {
    audio.playCrowdRoar(1.1);
    spawnBurst(pt.x, pt.y, 'gold');
  } else if (calloutStyle === 'gold') {
    audio.playStreakChime(2);
  }
  spawnCallout(calloutTxt, { x: pt.x, y: pt.y + 0.2, style: calloutStyle });
  setFeedback(fbTxt, calloutStyle === 'warn' ? 'warn' : 'ok');
  if (!isWireBounce && !isClutch && landedBed && aimedBed && landedBed.code !== aimedBed.code) {
    checkWrongBedNeighbour(aimedBed, landedBed);
  }

  if (state.challenge && state.challenge.kind === 'extra_challenge') {
    const ecCode = landedBed ? landedBed.code : 'MISS';
    state.challenge.darts.push(ecCode);
    state.challenge.dartCoords.push({ code: ecCode, x: pt.x, y: pt.y });
    setVisitDartReadout(state.challenge.darts, state.challenge.dartCoords, { labelPrefix: 'HITS:', totalSlots: 3, highlightLast: true });
  }
  ec.st = nextSt;
  if (nextSt.done) {
    const finalScore = id === 'bobs27' ? Math.max(0, nextSt.score) : (id === 'catch40' || id === 'pro_ev') ? nextSt.points : (nextSt.highestCleared || 0);
    if (finalScore > 0) mastery.recordChallengeBest(id, finalScore);
    const won = id === 'bobs27' ? nextSt.status === 'won' : true;
    const title = id === 'bobs27'
      ? (won ? `Bob's 27 Survived! (${nextSt.score} pts)` : `Bob's 27 Bust on ${prevSt.target}`)
      : id === 'pro_ev'
        ? `Pro EV Masterclass Complete! (${nextSt.points}/${nextSt.maxPoints} pts)`
        : `Catch 40 Complete! (${nextSt.points}/${nextSt.maxPoints} pts)`;
    const subMsg = id === 'pro_ev'
      ? `Stat-Optimal: ${nextSt.proEvHits}/${nextSt.totalCards} · Shortcuts: ${nextSt.shortcutHits} · Personal Best: ${mastery.getChallengeBest(id)} pts`
      : `Personal Best: ${mastery.getChallengeBest(id)} pts`;
    showLevelUpBanner(title, subMsg, [
      { label: `Play ${ec.meta.title} Again`, onClick: () => startExtraChallenge(id) },
      { label: 'Challenges Menu', ghost: true, onClick: () => { state.drawerSubTab = 'arcade'; openDrawer('stages'); } },
    ]);
    updateHudStats();
    return;
  }

  if (clearBoardNow) {
    state.busy = true;
    setTimeout(() => {
      state.busy = false;
      if (!state.extraChallenge) return;
      clearDarts();
      clearVisitDartReadout();
      if (state.challenge && state.challenge.kind === 'extra_challenge') {
        state.challenge.darts = [];
        state.challenge.dartCoords = [];
      }
      renderExtraChallengeUI();
    }, 850);
  } else {
    renderExtraChallengeUI();
  }
}

function equipDartSet(setId) {
  const spec = getDartSetSpec(setId);
  if (!mastery.isDartSetUnlocked(spec)) {
    const reqMsg = spec.unlockRivalId
      ? `Beat ${BOT_PROFILES[spec.unlockRivalId]?.name || spec.unlockRivalId} in Match Night to unlock ${spec.name}!`
      : `${spec.name} unlocks at ${spec.starsNeeded} Brass Stars (you have ${mastery.totalStars()}★ — pass Pub Trials to earn more!).`;
    setFeedback(reqMsg, 'warn');
    return;
  }
  state.dartSet = spec.id;
  mastery.data.dartSet = spec.id;
  mastery.save();
  if (typeof applyDartSetToRack === 'function') applyDartSetToRack(spec.id);
  if (spec.id === 'bev_leopard') {
    trev.triggerBevCardiganUnlock();
  } else {
    setFeedback(`Equipped ${spec.name} in your Darts-in-Hand & 3D throw darts!`, 'ok');
    trev.onSnakebiteSwitch();
  }
  renderDrawer();
}

function renderDrawer() {
  const prevDrawerScroll = elDrawerBody ? elDrawerBody.scrollTop : 0;
  const curDrawerView = `${drawerTab}:${state.drawerSubTab || ''}`;
  const keepDrawerScroll = Boolean(elDrawerBody && state._lastDrawerView === curDrawerView);
  state._lastDrawerView = curDrawerView;
  syncMobileDrawerNav();
  if (drawerTab === 'stages') {
    const prof = currentProfile();
    const sub = state.drawerSubTab || 'career';
    const totalStars = mastery.totalStars();
    const adaptMult = effectiveTimerMult(state.stage);
    const weakCount = countWeakSpotItems();
    const gm = matchGameMeta();
    const rivalsBeaten = RIVAL_LADDER.filter(id => mastery.hasBeatenRival(id)).length;
    const FAV_DOUBLE_META = {
      D20: { label: 'Tops (D20)', rule: 'Read straight off 40 (41–59) & off 20 (21–39)' },
      D16: { label: 'Double 16 (D16)', rule: 'Last digit −2 for D16 (33–52), cap 53+ → D20' },
      D18: { label: 'Double 18 (D18)', rule: 'Last digit +4 for D18 (37–56), 42 → S6!' },
    };
    const favMeta = FAV_DOUBLE_META[state.favDouble] || FAV_DOUBLE_META.D20;

    const renderStageCard = (st) => {
      const unlocked = mastery.isStageUnlocked(st.id);
      const lockInfo = unlocked ? null : mastery.getStageLockInfo(st.id);
      const pct = stageProgressPct(st.id);
      const stars = mastery.getStars(st.id);
      const pips = mastery.getPips(st.id);
      const placed = mastery.isStagePlaced(st.id);
      const stProg = STAGE_STAMPS[st.id] ? mastery.getStageStampProgress(st.id) : null;
      const g44SumL6 = st.id === 'LEVEL_6' ? getGolden44Summary(mastery) : null;
      const trialReady = unlocked && st.id !== 'LEVEL_9' && (stProg ? stProg.trialUnlocked : pips >= PRACTICE_PIPS_NEEDED) && stars === 0;
      const band = st.id !== 'LEVEL_9' ? getPipBandForStage(st.id, pips) : null;
      let tagCls = '';
      let starBadge = '';
      if (!unlocked) {
        tagCls = 'lock-tag';
        starBadge = `🔒 ${lockInfo.reason}`;
      } else if (stars > 0) {
        tagCls = placed ? 'placed-tag' : '';
        starBadge = st.id === 'LEVEL_6'
          ? `<span class="stars-tag">${formatStars(stars)}</span> · ${g44SumL6.cold}/44`
          : `<span class="stars-tag">${formatStars(stars)}</span>${placed ? ' · Placed' : ''}`;
      } else if (trialReady) {
        tagCls = 'trial-tag';
        const tShots = LEVEL_TRIAL_TARGETS[st.id] || 6;
        starBadge = stProg ? `🏆 ${tShots}-SHOT TRIAL!` : '🏆 TRIAL READY!';
      } else if (st.id === 'LEVEL_9') {
        starBadge = `${rivalsBeaten}/5 Rivals`;
      } else if (st.id === 'LEVEL_6') {
        starBadge = `${stProg.stampsEarned}/${stProg.totalStamps} Stamps · ${g44SumL6.cold}/44`;
      } else if (stProg) {
        starBadge = `${stProg.stampsEarned}/${stProg.totalStamps} Stamps`;
      } else {
        starBadge = `${pips}/${PRACTICE_PIPS_NEEDED} · Act ${band.act}/3`;
      }
      const barW = !unlocked ? 0
        : st.id === 'LEVEL_9' ? Math.round((rivalsBeaten / 5) * 100)
        : st.id === 'LEVEL_6' ? Math.max(Math.round((stProg.stampsEarned / stProg.totalStamps) * 100), Math.round((g44SumL6.cold / 44) * 100))
        : stProg ? Math.max(pct, Math.round((stProg.stampsEarned / stProg.totalStamps) * 100))
        : Math.max(pct, Math.round((pips / PRACTICE_PIPS_NEEDED) * 100));
      const isSelected = unlocked && !state.extraChallenge && !state.weakSpotMode && !state.auditOnly && !state.gauntlet170Mode && !state.fdiPairsOnly && state.stage === st.id;
      return `
        <div class="stage-card ${isSelected ? 'selected' : ''} ${unlocked ? '' : 'locked'} ${trialReady ? 'trial-ready-card' : ''}" data-stage="${st.id}">
          <div class="sc-top">
            <div class="sc-title">${unlocked ? '' : '🔒 '}${st.title}</div>
            <span class="sc-tag ${tagCls}">${starBadge}</span>
          </div>
          <div class="sc-desc">${unlocked ? st.desc : `${st.desc} <em>(Tap to go to ${lockInfo.prereqShort} or Test Out cold!)</em>`}</div>
          <div class="sc-bar"><div class="sc-fill" style="width:${barW}%"></div></div>
        </div>
      `;
    };

    let subBody = '';
    if (sub === 'career') {
      const basicsStages = STAGES.filter(s => s.chapter === 'basics');
      const countingStages = STAGES.filter(s => s.chapter === 'counting');
      const checkoutStages = STAGES.filter(s => s.chapter === 'checkouts');
      const matchStage = STAGES.find(s => s.id === 'LEVEL_9');
      const todayKey = getDailyDateKey();
      const todayNum = getDailyChallengeNumber(todayKey);
      const todayEntry = mastery.getDailyEntry(todayKey);
      const dailyBtnLbl = todayEntry ? `🗓️ Daily #${todayNum} (${todayEntry.score}/8)` : `🗓️ Daily #${todayNum}`;
      const dueCount = mastery.getDueReviewCount();
      const firstPintDone = mastery.hasCompletedFirstPintToday(todayKey);
      const warmUpLbl = dueCount > 0
        ? (firstPintDone ? `🍺 Warm-Up (${Math.min(5, dueCount)} Due)` : `🍺 First Pint (${Math.min(5, dueCount)} Due · 2×XP!)`)
        : (firstPintDone ? '🍺 First Pint ✓' : '🍺 First Pint (5s · 2×XP)');

      const renderCareerChalkerCard = (shiftId) => {
        const spec = CAREER_CHALKER_SHIFTS[shiftId];
        if (!spec) return '';
        const unlocked = mastery.isChalkerShiftUnlocked(shiftId);
        const stars = mastery.getStars(shiftId);
        const lockInfo = mastery.getStageLockInfo(shiftId);
        const isActive = Boolean(state.chalkerMatch && state.chalkerMatch.careerShiftId === shiftId);
        let tagCls = '';
        let badge = '';
        if (!unlocked) {
          tagCls = 'lock-tag';
          badge = `🔒 ${lockInfo.reason}`;
        } else if (stars > 0) {
          badge = `<span class="stars-tag">${formatStars(stars)}</span> · Certified`;
        } else {
          tagCls = 'trial-tag';
          badge = '📝 READY · 1 LEG!';
        }
        const barW = !unlocked ? 0 : (stars > 0 ? Math.round((stars / 3) * 100) : 20);
        return `
          <div class="stage-card ${isActive ? 'selected' : ''} ${unlocked ? '' : 'locked'} ${unlocked && stars === 0 ? 'trial-ready-card' : ''}" data-careerchalk="${spec.id}">
            <div class="sc-top">
              <div class="sc-title">${unlocked ? '' : '🔒 '}${spec.title}</div>
              <span class="sc-tag ${tagCls}">${badge}</span>
            </div>
            <div class="sc-desc">${unlocked ? spec.desc : `${spec.desc} <em>(Tap to go to ${lockInfo.prereqShort} or Test Out cold!)</em>`}</div>
            <div class="sc-bar"><div class="sc-fill" style="width:${barW}%"></div></div>
          </div>
        `;
      };

      subBody = `
        <div class="career-quick-strip">
          <button class="seg-btn ${!firstPintDone && dueCount > 0 ? 'active' : ''}" id="drawer-stumpers-btn">${warmUpLbl}</button>
          <button class="seg-btn ${firstPintDone || dueCount === 0 ? 'active' : ''}" id="drawer-daily-btn">${dailyBtnLbl}</button>
          <button class="seg-btn" id="drawer-calib-btn">⚡ ${mastery.data.placementDone ? 'Retake Check' : '60s Skill Check'}</button>
          <button class="seg-btn" id="drawer-tutorial-btn">🎯 60s Tour</button>
        </div>
        <div class="chapter-head">
          <span>1 · Board &amp; Beds</span>
          <span class="ch-sub">${mastery.isFreeRoam() ? 'Free Roam: All Open' : 'Progressive · Pass Trial or Skill Check to Advance'}</span>
        </div>
        ${basicsStages.map(renderStageCard).join('')}
        <div class="chapter-head">
          <span>2 · Counting &amp; Chalking</span>
          <span class="ch-sub">Adding, Subtracting &amp; Live 301 Pub Marker Duty</span>
        </div>
        ${countingStages.map(renderStageCard).join('')}
        ${renderCareerChalkerCard('CHALKER_301')}
        <div class="chapter-head">
          <span>3 · Checkouts &amp; Board IQ</span>
          <span class="ch-sub">Oche Light Formulas, Bogeys &amp; League 501 Marker</span>
        </div>
        ${checkoutStages.map(renderStageCard).join('')}
        ${renderCareerChalkerCard('CHALKER_501')}
        <div class="chapter-head">
          <span>4 · Championship Match Night</span>
          <span class="ch-sub">${mastery.isStageUnlocked('LEVEL_9') ? `${rivalsBeaten}/5 Pub Rivals Beaten` : '🔒 Clear Level 4 to Enter Circuit'}</span>
        </div>
        ${matchStage ? renderStageCard(matchStage) : ''}
      `;
    } else if (sub === 'arcade') {
      const todayKey = getDailyDateKey();
      const todayNum = getDailyChallengeNumber(todayKey);
      const dailyMeta = mastery.ensureDaily();
      const todayEntry = mastery.getDailyEntry(todayKey);
      const dailyTilesHtml = todayEntry && Array.isArray(todayEntry.tiles)
        ? `<div class="daily-hero-tiles">${todayEntry.tiles.map(t => `<span class="daily-mini-tile ${t}">${t === 'green' ? '✓' : t === 'amber' ? '✦' : '✕'}</span>`).join('')}<span style="font-size:11px;color:#ffe7a8;margin-left:4px">${todayEntry.score}/${todayEntry.total || 8} · Tap to share scorecard</span></div>`
        : '';
      const dailyTag = todayEntry
        ? `✓ ${todayEntry.score}/8 · 🔥 ${dailyMeta.streak}d Streak`
        : (dailyMeta.streak > 0 ? `🔥 ${dailyMeta.streak}d Streak · Play →` : '8 Shots · Worldwide →');
      const dueCount = mastery.getDueReviewCount();
      const firstPintDone = mastery.hasCompletedFirstPintToday(todayKey);
      subBody = `
        <div class="chapter-head" style="margin-top:2px">
          <span>1 · Pub Games &amp; Real-Board Modes</span>
          <span class="ch-sub">Daily challenge, custom chalking, live oche &amp; pub classics</span>
        </div>
        <button class="arcade-card daily-hero-card ${state.dailyRun ? 'active' : ''}" data-dailyaction="${todayEntry ? 'scorecard' : 'play'}">
          <div class="sc-top">
            <div class="sc-title">🗓️ Daily Pub Challenge #${todayNum} (${todayKey})</div>
            <span class="sc-tag">${dailyTag}</span>
          </div>
          <div class="sc-desc">${todayEntry ? 'Completed today! Open your shareable emoji scorecard or replay today\'s 8-shot board for practice.' : '8 escalating shots: Warm-Up, Croupier Chalk, Below-60, Rule of 25/30/35, Miss-Rule, Golden 44, Pub IQ Trap &amp; Ton+ Finale.'}</div>
          ${dailyTilesHtml}
        </button>
        <button class="arcade-card ${state.chalkerMatch && !state.chalkerMatch.careerShiftId ? 'active' : ''}" data-chalkersetup="1">
          <div class="sc-top">
            <div class="sc-title">📝 On the Chalks · Custom Pub Marker Sandbox</div>
            <span class="sc-tag">${(() => { const cs = mastery.getChalkerStats(); return cs.shiftsWon > 0 ? `${cs.shiftsWon} Shift${cs.shiftsWon > 1 ? 's' : ''} · 🍺 ${cs.pintsEarned}` : 'Open Anytime ✓'; })()}</span>
          </div>
          <div class="sc-desc">Custom multi-leg shifts (Single, Bo3, FT3, Bo6, FT6) with any two regulars! <em>(Career Shifts I &amp; II live on the Career ladder!)</em></div>
        </button>
        <button class="arcade-card" data-realoche="live">
          <div class="sc-top">
            <div class="sc-title">📋 At the Real Board · Live Oche Companion</div>
            <span class="sc-tag">Open Anytime ✓</span>
          </div>
          <div class="sc-desc">Throwing at a real dartboard? Chalk 501/301 visits or tap individual darts for instant Oche Light checkouts, miss-rule recovery &amp; mental subtraction drills.</div>
        </button>
        ${(EXTRA_CHALLENGES || []).map(ec => {
          const unlocked = mastery.isChallengeUnlocked(ec.id);
          const best = mastery.getChallengeBest(ec.id);
          const reqStage = STAGES.find(s => s.id === ec.unlockStage);
          const isActive = state.extraChallenge && state.extraChallenge.id === ec.id;
          const badge = unlocked
            ? (best > 0 ? `Best ${best}${ec.id === 'climb121' ? '' : ' pts'}` : 'Unlocked ✓')
            : `🔒 Earn 1★ on ${reqStage ? reqStage.short : ec.unlockStage}`;
          return `
            <button class="arcade-card ${isActive ? 'active' : ''} ${unlocked ? '' : 'locked'}" data-extra="${ec.id}">
              <div class="sc-top">
                <div class="sc-title">${ec.icon || '🎯'} ${ec.title || ec.name}</div>
                <span class="sc-tag">${badge}</span>
              </div>
              <div class="sc-desc">${ec.desc}</div>
            </button>
          `;
        }).join('')}
        <div class="chapter-head">
          <span>2 · Targeted Skill Drills</span>
          <span class="ch-sub">Spaced warm-ups, aiming clinic &amp; precision labs</span>
        </div>
        <button class="arcade-card ${state.weakSpotMode ? 'active' : ''}" data-arcade="weakspot">
          <div class="sc-top">
            <div class="sc-title">🍺 First Pint Warm-Up (5 Spaced Arrows)</div>
            <span class="sc-tag">${dueCount > 0 ? `${Math.min(5, dueCount)} Due · 2× XP + 55% Flow` : (firstPintDone ? 'Done Today ✓ · Replay' : '2× XP + 55% Flow')}</span>
          </div>
          <div class="sc-desc">Smart spaced review (1d → 3d → 7d → 21d) of your due &amp; slowest beds — zero star decay, instant +55% Flow warm-up!</div>
        </button>
        <button class="arcade-card ${state.clinicActive ? 'active' : ''}" data-arcade="clinic3beat">
          <div class="sc-top">
            <div class="sc-title">${state.aimMode === 'oche' ? "🎯 Trev's Oche Throw Clinic (20 · 19 · 18 · Bull)" : "🎯 Trev's 3-Beat Aiming Clinic (20 · 19 · 18 · Bull)"}</div>
            <span class="sc-tag">${(state.aimMode === 'oche' ? mastery.data.seenOcheClinic : mastery.data.seen3BeatClinic) ? 'Completed ✓ · Replay' : (state.aimMode === 'oche' ? 'Line · Pause · Release' : 'Focus · Line · Height')}</span>
          </div>
          <div class="sc-desc">${state.aimMode === 'oche'
            ? 'Coach Trev walks you through the Oche Light Pullback &amp; Release (Line, Pause &amp; Height) with 4 live practice arrows at 20, 19, 18 &amp; Bullseye!'
            : 'Coach Trev walks you through all 3 aiming bars (Focus, Line &amp; Height) with 4 live practice arrows at 20, 19, 18 &amp; Bullseye!'}</div>
        </button>
        <div id="sector-combo-bar" class="combo-drill-picker" title="Level 3 Target-Sector Combos: pick 20–15, Random or 20→18 Switch with Machine or Your Throw">
          <div class="cdp-head">
            <span>🎯 Level 3 Combo Drill Picker</span>
            <div id="sc-throw-row" class="seg-group">
              <button class="seg-btn ${state.sectorComboThrowMode === 'machine' ? 'active' : ''}" data-scm="machine" type="button">🤖 Machine</button>
              <button class="seg-btn ${state.sectorComboThrowMode === 'throw' ? 'active' : ''}" data-scm="throw" type="button">🎯 You Throw</button>
            </div>
          </div>
          <div class="cdp-pills">
            ${[
              { v: 'off', lbl: 'Mix' }, { v: 'random', lbl: 'Rnd' }, { v: 'switch', lbl: '20→18' },
              { v: '20', lbl: '20' }, { v: '19', lbl: '19' }, { v: '18', lbl: '18' },
              { v: '17', lbl: '17' }, { v: '16', lbl: '16' }, { v: '15', lbl: '15' },
            ].map(o => `<button class="sc-pill ${String(state.sectorComboTarget) === o.v ? 'active' : ''}" data-sct="${o.v}" type="button">${o.lbl}</button>`).join('')}
          </div>
        </div>
        <button class="arcade-card ${state.stage === 'LEVEL_3' && state.sectorComboTarget === 'switch' ? 'active' : ''}" data-arcade="switchcombo">
          <div class="sc-top">
            <div class="sc-title">🔀 Cover-Shot Switch Combos (20 → 19 → 18 / 17)</div>
            <span class="sc-tag">High → Low · Machine/Throw</span>
          </div>
          <div class="sc-desc">Count real high-to-low cover switches (20 → 19 → 18, plus sneaky 17s!) with ±1/±2 wire strays, Doubles, Miss (0) &amp; 25/Bull.</div>
        </button>
        <button class="arcade-card ${state.stage === 'LEVEL_3' && state.sectorComboTarget !== 'off' && state.sectorComboTarget !== 'switch' ? 'active' : ''}" data-arcade="sectorcombo">
          <div class="sc-top">
            <div class="sc-title">🎯 Target-Sector Combos (20–15 + Strays)</div>
            <span class="sc-tag">Machine or You Throw</span>
          </div>
          <div class="sc-desc">Highlight 20–15 (or Random!) with realistic ±1 wire strays, wild ±2 misses, Doubles/Miss (0) &amp; 25/Bull — add all 3 darts fast!</div>
        </button>
        <button class="arcade-card ${state.g44Exam && state.g44Exam.active ? 'active' : ''}" data-arcade="g44chart">
          <div class="sc-top">
            <div class="sc-title">🗺️ The Golden 44 · Wall Chart &amp; Recall Exam</div>
            <span class="sc-tag">${getGolden44Summary(mastery).cold}/44 Cold${mastery.getG44ExamStats().bestFull44 ? ` · Best ${mastery.getG44ExamStats().bestFull44}/44` : ''}</span>
          </div>
          <div class="sc-desc">Visual 44-tile mastery map grouped by family (Red 5, Rules 25/30/35, Greens &amp; Bull Staircase) + Zero-Hint Full-44 Recall Exam!</div>
        </button>
        <button class="arcade-card ${state.gauntlet170Mode && state.stage === 'LEVEL_7' ? 'active' : ''}" data-arcade="gauntlet170">
          <div class="sc-top">
            <div class="sc-title">🔥 170 Down Blitz (170 → 130)</div>
            <span class="sc-tag">Best ${mastery.data.gauntlet170Best || 0}/34</span>
          </div>
          <div class="sc-desc">Walk down all 34 finishable ton-plus checkouts from 170 to 130 in order, including live single-miss subtraction checks!</div>
        </button>
        <button class="arcade-card ${state.fdiPairsOnly && state.stage === 'LEVEL_6' ? 'active' : ''}" data-arcade="fdipairs">
          <div class="sc-top">
            <div class="sc-title">🟡 FDI Pair Hunter (25 / 30 / 35)</div>
            <span class="sc-tag">Outer-Ring Pairs</span>
          </div>
          <div class="sc-desc">Spot and circle the two outer-ring numbers adding to 25 (60s), 30 (70s), or 35 (80s) directly on the 3D dartboard!</div>
        </button>
        <button class="arcade-card ${state.auditOnly && state.stage === 'LEVEL_8' ? 'active' : ''}" data-arcade="audit101">
          <div class="sc-top">
            <div class="sc-title">🛡️ 5-Treble Trap Audit (101–129)</div>
            <span class="sc-tag">Splash Matrix</span>
          </div>
          <div class="sc-desc">Audit all 5 top trebles on 101–129 (3 darts in hand) to dodge deadly stray-wire splash traps like S1→102 and S3→99!</div>
        </button>
        <button class="arcade-card ${state.stage === 'CALIBRATION' ? 'active' : ''}" data-arcade="calib">
          <div class="sc-top">
            <div class="sc-title">⚡ 60s Adaptive Skill Check</div>
            <span class="sc-tag">6–10 Adaptive Shots</span>
          </div>
          <div class="sc-desc">Smart staircase check across Levels 0–8 — climbs when you're sharp, stops early if you're new, and awards 1★ Placed credit below your edge!</div>
        </button>
      `;
    } else if (sub === 'match') {
      // Match Night (301 / 301 Double In / 501) + Visible 5-Rival Pub Ladder Wall + 9-Set Dart Armory!
      ensureUnlockedMatchSelection();
      const selRv = currentRival();
      const matchOpen = mastery.isStageUnlocked('LEVEL_9');
      subBody = `
        <button class="arcade-card ${state.stage === 'LEVEL_9' && !state.spectator.active && !state.extraChallenge ? 'active' : ''} ${matchOpen ? '' : 'locked'}" data-stage="LEVEL_9">
          <div class="stepup-rival-row">
            ${selRv.portrait ? `<img class="rival-coaster" src="${selRv.portrait}" alt="${selRv.name}" />` : ''}
            <div class="rw-main">
              <div class="sc-top">
                <div class="sc-title">${matchOpen ? '🏆' : '🔒'} Step Up to Match Night (${gm.fullLabel})</div>
                <span class="sc-tag">${matchOpen ? `${selRv.short} · ${state.matchFormat === 'bo3' ? 'Bo3' : '1 Leg'}` : '🔒 Pass Level 4 Trial'}</span>
              </div>
              <div class="sc-desc">${matchOpen
                ? `Chalk your own throws, mark ${selRv.name} on the Welsh slate, watch their live Flow State, and earn a Board IQ grade!`
                : 'Clear Level 4 (301 Countdown) Pub Trial — or pass the 60s Skill Check — to enter the East End Match Night circuit vs Big Dave!'}</div>
            </div>
          </div>
        </button>
        <div class="setting-row" style="flex-wrap:wrap">
          <div>
            <div><strong>Match Game &amp; Length</strong></div>
            <div style="font-size:11px;color:var(--chalk-dim);margin-top:2px">${gm.doubleIn ? '301 Double In: hit any Double (or Bull) to start counting down!' : gm.startScore === 301 ? '301 Sprint: fast pub match straight to checkout zone!' : 'Full 501 Championship Double-Out match'}</div>
          </div>
          <div class="seg-group" style="flex-wrap:wrap">
            ${['301', '301di', '501'].map(gid => {
              const gUn = mastery.isMatchGameUnlocked(gid);
              const gSpec = MATCH_CIRCUIT_UNLOCKS.games[gid];
              const gLbl = gid === '301di' ? '301 Double In' : gid;
              return `<button class="seg-btn ${state.matchGame === gid ? 'active' : ''} ${gUn ? '' : 'locked'}" data-mgame="${gid}" title="${gUn ? gLbl : gSpec.label}">${gUn ? gLbl : `🔒 ${gLbl}`}</button>`;
            }).join('')}
          </div>
        </div>
        <div class="setting-row" style="flex-wrap:wrap">
          <div>
            <div><span>Series Format &amp; Exhibition</span></div>
            <div style="font-size:11px;color:var(--chalk-dim);margin-top:2px">${state.spectator.active ? 'Live 3D Bot vs Bot exhibition running' : state.matchFormat === 'bo3' ? 'Best of 3 legs (first to 2)' : 'Single leg match'}</div>
          </div>
          <div class="seg-group" style="flex-wrap:wrap">
            <button class="seg-btn ${state.matchFormat === 'single' ? 'active' : ''}" data-mformat="single">Single Leg</button>
            <button class="seg-btn ${state.matchFormat === 'bo3' ? 'active' : ''}" data-mformat="bo3">Best of 3</button>
            <button class="seg-btn ${state.spectator.active ? 'active' : ''}" data-spectate="1">${state.spectator.active ? 'Exit Watch' : 'Watch Bots →'}</button>
            <button class="seg-btn" data-chalkersetup="1" type="button">📝 Chalker</button>
            <button class="seg-btn" data-realoche="live" type="button">📋 Real Board</button>
          </div>
        </div>
        <div class="chapter-head">
          <span>East End 5-Rival Pub Wall</span>
          <span class="ch-sub">${rivalsBeaten}/5 Beaten · Rising Accuracy &amp; Flow</span>
        </div>
        <div class="rival-wall-grid">
          ${RIVAL_LADDER.map((rid, idx) => {
            const b = BOT_PROFILES[rid];
            const rs = mastery.getRivalStats(rid);
            const beaten = rs.wins > 0;
            const rUnlocked = mastery.isRivalUnlocked(rid);
            const rLockSpec = MATCH_CIRCUIT_UNLOCKS.rivals[rid];
            const sel = rUnlocked && state.rivalId === rid;
            const dartSpec = b.unlockDartId ? getDartSetSpec(b.unlockDartId) : null;
            const cap = b.flowCap || 70;
            return `
              <button class="rival-wall-card ${sel ? 'selected' : ''} ${beaten ? 'beaten' : ''} ${rUnlocked ? '' : 'locked'}" data-rivalid="${rid}">
                <div class="rw-layout">
                  <div class="rival-coaster-wrap">
                    ${b.portrait ? `<img class="rival-coaster" src="${b.portrait}" alt="${b.name}" loading="lazy" />` : ''}
                    ${beaten ? '<span class="rival-beaten-stamp" title="Rival beaten!">★</span>' : ''}
                  </div>
                  <div class="rw-main">
                    <div class="rw-top">
                      <span class="rw-name"><span class="rw-rank">${idx + 1}</span>${rUnlocked ? '' : '🔒 '}${b.name}</span>
                      <span class="rw-record ${beaten ? 'won' : ''}">${rUnlocked ? `${rs.wins}W–${rs.losses}L${rs.bestLegDarts < 999 ? ` · Best ${rs.bestLegDarts}d` : ''}` : `🔒 ${rLockSpec ? rLockSpec.label : 'Locked'}`}</span>
                    </div>
                    <div class="rw-meta">
                      <span class="rw-pill">${b.accuracyLabel || b.avgLabel}</span>
                      <span class="rw-pill ${cap >= 85 ? 'flow-high' : ''}">⚡ ${b.flowLabel || `Flow Cap ${cap}%`}</span>
                      ${rs.cleared301 ? '<span class="rw-pill done">301 ✓</span>' : ''}
                      ${rs.cleared301DI ? '<span class="rw-pill done">301 DI ✓</span>' : ''}
                      ${rs.cleared501 ? '<span class="rw-pill done">501 ✓</span>' : ''}
                    </div>
                    <div class="rw-flow-meter">
                      <span>Flow Cap ${cap}%</span>
                      <span class="rw-flow-track"><span class="rw-flow-fill" style="width:${cap}%"></span></span>
                      <span>${dartSpec ? (beaten ? `🎯 ${dartSpec.name} ✓` : `Win: ${dartSpec.name}`) : ''}</span>
                    </div>
                  </div>
                </div>
              </button>
            `;
          }).join('')}
        </div>
        <div class="ledger-section-title" style="margin-top:8px">
          <span>3D Dart Set Armory (${DART_SETS.filter(s => mastery.isDartSetUnlocked(s)).length}/${DART_SETS.length})</span>
          <span class="stars-tag">${totalStars} ★ · ${rivalsBeaten}/5 Rivals</span>
        </div>
        <div class="armory-grid">
          ${DART_SETS.map(ds => {
            const unlocked = mastery.isDartSetUnlocked(ds);
            const equipped = state.dartSet === ds.id;
            const lockTxt = ds.unlockRivalId
              ? `🔒 Beat ${BOT_PROFILES[ds.unlockRivalId]?.short || 'Rival'}`
              : `🔒 ${ds.starsNeeded}★`;
            return `
              <button class="armory-card ${equipped ? 'equipped' : ''} ${unlocked ? '' : 'locked'}" data-dartset="${ds.id}">
                <div class="armory-top">
                  <span>${ds.name}</span>
                  <span>${equipped ? '✓ ON' : unlocked ? 'EQUIP' : lockTxt}</span>
                </div>
                <div class="armory-sub">${ds.desc}</div>
              </button>
            `;
          }).join('')}
        </div>
      `;
    } else {
      // Dedicated Settings Tab — Player-Facing Only (zero AI/TTS plumbing exposed!)
      subBody = `
        <div class="setting-row" style="flex-wrap:wrap">
          <div>
            <div><strong>Career Progression</strong></div>
            <div style="font-size:11px;color:var(--chalk-dim);margin-top:2px">${
              mastery.isFreeRoam()
                ? 'Free Roam ON — all 10 levels, formats & rivals open for sandbox coaching'
                : 'Progressive Ladder — pass each Pub Trial (or Jump Ahead / Skill Check) to unlock the next tier!'
            }</div>
          </div>
          <div class="seg-group">
            <button class="seg-btn ${!mastery.isFreeRoam() ? 'active' : ''}" data-careermode="progressive">🔒 Progressive</button>
            <button class="seg-btn ${mastery.isFreeRoam() ? 'active' : ''}" data-careermode="free_roam">🔓 Free Roam</button>
          </div>
        </div>
        <div class="setting-row" style="flex-wrap:wrap">
          <div>
            <div><strong>Routing Coach (Match Night)</strong></div>
            <div style="font-size:11px;color:var(--chalk-dim);margin-top:2px">${
              !mastery.isProAnalyticsUnlocked()
                ? 'Mental Shortcuts active (96.5% EV efficiency) — earn 1★ on Level 8, 15★ total, or Free Roam to unlock Stat-Optimal Pro EV!'
                : mastery.getRoutingMode() === 'pro_ev'
                  ? '📊 Pro Analytics ON — rewards & coaches statistically proven Bellman-optimal routes for your skill tier!'
                  : '⚡ Mental Shortcuts ON — fast 6-rule shortcuts (93.7–97.8% optimal EV with zero oche-freeze)'
            }</div>
          </div>
          <div class="seg-group" style="flex-wrap:wrap">
            <button class="seg-btn ${mastery.getRoutingMode() === 'shortcuts' ? 'active' : ''}" data-routingmode="shortcuts">⚡ Shortcuts</button>
            <button class="seg-btn ${mastery.getRoutingMode() === 'pro_ev' ? 'active' : ''}" data-routingmode="pro_ev">${mastery.isProAnalyticsUnlocked() ? '📊 Pro EV' : '🔒 Pro EV'}</button>
          </div>
        </div>
        ${mastery.isProAnalyticsUnlocked() ? `
        <div class="setting-row" style="flex-wrap:wrap">
          <div>
            <div><span>Pro EV Skill Dispersion Tier</span></div>
            <div style="font-size:11px;color:var(--chalk-dim);margin-top:2px">Tailors exact checkout % &amp; Pro EV routes to Pub (~55 avg), County (~75 avg), or Tour Pro (~100 avg)</div>
          </div>
          <div class="seg-group">
            <button class="seg-btn ${mastery.getProSkillTier() === 'pub' ? 'active' : ''}" data-protier="pub">Pub</button>
            <button class="seg-btn ${mastery.getProSkillTier() === 'county' ? 'active' : ''}" data-protier="county">County</button>
            <button class="seg-btn ${mastery.getProSkillTier() === 'pro' ? 'active' : ''}" data-protier="pro">Pro</button>
          </div>
        </div>` : ''}
        <div class="setting-row" style="flex-wrap:wrap">
          <div>
            <div><strong>Pace Clock</strong> ${state.difficulty === 'adaptive' ? `<span style="color:#a5f0be;font-size:10.5px">(${adaptMult.toFixed(2)}× live)</span>` : ''}</div>
            <div style="font-size:11px;color:var(--chalk-dim);margin-top:2px">${prof.desc}</div>
          </div>
          <div class="seg-group" style="flex-wrap:wrap">
            <button class="seg-btn ${state.difficulty === 'adaptive' ? 'active' : ''}" data-diff="adaptive">Auto (Fair)</button>
            <button class="seg-btn ${state.difficulty === 'relaxed' ? 'active' : ''}" data-diff="relaxed">Relaxed (1★)</button>
            <button class="seg-btn ${state.difficulty === 'league' ? 'active' : ''}" data-diff="league">League (2★)</button>
            <button class="seg-btn ${state.difficulty === 'pro' ? 'active' : ''}" data-diff="pro">Pro (3★)</button>
          </div>
        </div>
        <div class="setting-row">
          <span>Chalk Scaffolding</span>
          <div class="seg-group">
            <button class="seg-btn ${state.hintMode === 'auto' ? 'active' : ''}" data-hint="auto">Auto-Fade</button>
            <button class="seg-btn ${state.hintMode === 'always' ? 'active' : ''}" data-hint="always">Guided</button>
            <button class="seg-btn ${state.hintMode === 'blind' ? 'active' : ''}" data-hint="blind">Match Blind</button>
          </div>
        </div>
        <div class="setting-row">
          <span>Pub Till Smart Auto-Call</span>
          <div class="seg-group">
            <button class="seg-btn ${state.autoCall ? 'active' : ''}" data-autocall="1">Auto-Snap ✓</button>
            <button class="seg-btn ${!state.autoCall ? 'active' : ''}" data-autocall="0">Manual CALL</button>
          </div>
        </div>
        <div class="setting-row" style="flex-wrap:wrap">
          <div>
            <div><span>Throw Aim Style (301 / 501 / Challenges)</span></div>
            <div style="font-size:11px;color:var(--chalk-dim);margin-top:2px">${
              state.aimMode === 'oche'
                ? `Oche Pullback & Release: pull to PAUSE, steer straight & lift on GREEN${state.difficulty === 'adaptive' ? ` (${getAdaptiveAimLabel(mastery.getAdaptiveAim().skill)})` : ''}`
                : state.aimMode === '2beat'
                  ? `Smooth 2-Beat: 1·Line → 2·Height${state.difficulty === 'adaptive' ? ` (${getAdaptiveAimLabel(mastery.getAdaptiveAim().skill)})` : ''}`
                  : state.aimMode === '3beat'
                    ? `3-Beat Focus: 1·Focus → 2·Line → 3·Height${state.difficulty === 'adaptive' ? ` (${getAdaptiveAimLabel(mastery.getAdaptiveAim().skill)})` : ''}`
                    : 'Instant throw with pub scatter'
            }</div>
          </div>
          <div class="seg-group" style="flex-wrap:wrap">
            <button class="seg-btn ${state.aimMode === 'oche' ? 'active' : ''}" data-aimmode="oche">Oche Throw</button>
            <button class="seg-btn ${state.aimMode === '2beat' ? 'active' : ''}" data-aimmode="2beat">2-Beat</button>
            <button class="seg-btn ${state.aimMode === '3beat' ? 'active' : ''}" data-aimmode="3beat">3-Beat</button>
            <button class="seg-btn ${state.aimMode === 'scatter' ? 'active' : ''}" data-aimmode="scatter">Instant</button>
            <button class="seg-btn" data-arcade="clinic3beat" type="button">🎯 Clinic</button>
          </div>
        </div>
        <div class="setting-row">
          <div>
            <div><span>Throwing Hand (Oche Rail &amp; 3D Hand)</span></div>
            <div style="font-size:11px;color:var(--chalk-dim);margin-top:2px">Mirrors the vertical HI/LO release rail, 3D foreground dart &amp; mobile Coach chip</div>
          </div>
          <div class="seg-group">
            <button class="seg-btn ${!state.leftHanded ? 'active' : ''}" data-handed="right">Right</button>
            <button class="seg-btn ${state.leftHanded ? 'active' : ''}" data-handed="left">Left</button>
          </div>
        </div>
        <div class="setting-row" style="flex-wrap:wrap">
          <div>
            <div><span>Favorite Double (Levels 5–9)</span></div>
            <div style="font-size:11px;color:var(--chalk-dim);margin-top:2px">${
              state.weakSideMode ? `Weak-Side Challenge ON (drilling off-${state.favDouble} doubles!)` : `${favMeta.label} — ${favMeta.rule}`
            }</div>
          </div>
          <div class="seg-group" style="flex-wrap:wrap">
            <button class="seg-btn ${state.favDouble === 'D20' ? 'active' : ''}" data-favd="D20">D20</button>
            <button class="seg-btn ${state.favDouble === 'D16' ? 'active' : ''}" data-favd="D16">D16 (-2)</button>
            <button class="seg-btn ${state.favDouble === 'D18' ? 'active' : ''}" data-favd="D18">D18 (+4)</button>
            <button class="seg-btn ${state.weakSideMode ? 'active' : ''}" data-weakside="1">Weak-Side</button>
          </div>
        </div>
        <div class="setting-row" style="flex-wrap:wrap">
          <div>
            <div><span>Throw Finish on Checkout Drills (Levels 5–8)</span></div>
            <div style="font-size:11px;color:var(--chalk-dim);margin-top:2px">Practice throwing the final winning Double/Bull on the aim bars</div>
          </div>
          <div class="seg-group">
            <button class="seg-btn ${state.matchFinishThrow ? 'active' : ''}" data-mfinish="1">Throw Finish ✓</button>
            <button class="seg-btn ${!state.matchFinishThrow ? 'active' : ''}" data-mfinish="0">Tap Direct</button>
          </div>
        </div>
        <div class="setting-row">
          <span>Pub Marker &amp; Pre-Calc (Match Night)</span>
          <div class="seg-group">
            <button class="seg-btn ${state.markRival ? 'active' : ''}" data-markrival="1">On</button>
            <button class="seg-btn ${!state.markRival ? 'active' : ''}" data-markrival="0">Off</button>
          </div>
        </div>
        <div class="setting-row">
          <span>Live Slip-Recovery Checks (&le;170)</span>
          <div class="seg-group">
            <button class="seg-btn ${state.liveSlipChecks ? 'active' : ''}" data-slipchk="1">On</button>
            <button class="seg-btn ${!state.liveSlipChecks ? 'active' : ''}" data-slipchk="0">Off</button>
          </div>
        </div>
        <div class="setting-row">
          <span>Checkout Drill Pressure</span>
          <div class="seg-group">
            <button class="seg-btn ${state.rivalPressure ? 'active' : ''}" data-rival="1">Rival on D16</button>
            <button class="seg-btn ${!state.rivalPressure ? 'active' : ''}" data-rival="0">Practice</button>
          </div>
        </div>
        <div class="setting-row" style="flex-wrap:wrap">
          <div>
            <div><span>Pub Venue &amp; Lighting Mood</span></div>
            <div style="font-size:11px;color:var(--chalk-dim);margin-top:2px">${
              state.venueMood === 'auto'
                ? `Auto-Escalating · Currently: ${(VENUE_MOODS[lightingRig.getActiveMoodId()] || VENUE_MOODS.boozer).name}`
                : `${(VENUE_MOODS[state.venueMood] || VENUE_MOODS.boozer).name} — ${(VENUE_MOODS[state.venueMood] || VENUE_MOODS.boozer).subtitle}`
            }</div>
          </div>
          <div class="seg-group" style="flex-wrap:wrap">
            <button class="seg-btn ${state.venueMood === 'auto' ? 'active' : ''}" data-vmood="auto">Auto</button>
            <button class="seg-btn ${state.venueMood === 'boozer' ? 'active' : ''}" data-vmood="boozer">Boozer</button>
            <button class="seg-btn ${state.venueMood === 'sunday' ? 'active' : ''}" data-vmood="sunday">Sunday</button>
            <button class="seg-btn ${state.venueMood === 'league' ? 'active' : ''}" data-vmood="league">League</button>
            <button class="seg-btn ${state.venueMood === 'ally_pally' ? 'active' : ''}" data-vmood="ally_pally">Ally Pally</button>
          </div>
        </div>
        <div class="setting-row">
          <div>
            <div><span>Pub Sound (SFX &amp; Boozer Ambience)</span></div>
            <div style="font-size:11px;color:var(--chalk-dim);margin-top:2px">Dart thuds, chalk scratch, corner jukebox &amp; crowd reactions</div>
          </div>
          <div class="seg-group">
            <button class="seg-btn ${audio && audio.ctx && audio.enabled ? 'active' : ''}" data-pubsound="1">On ✓</button>
            <button class="seg-btn ${!(audio && audio.ctx && audio.enabled) ? 'active' : ''}" data-pubsound="0">Off</button>
          </div>
        </div>
        ${(() => {
          const jk = audio && audio.getJukeboxState ? audio.getJukeboxState() : {
            enabled: false, focusMode: false, ambienceLevel: 'cozy', jukeboxLevel: 'cozy',
            jukeboxMode: 'auto', jukeboxPlaying: true, venueMood: 'boozer', status: 'idle',
            track: JUKEBOX_TRACKS[0],
          };
          const activeRoom = (VENUE_MOODS[jk.venueMood] || VENUE_MOODS.boozer).name;
          const isSoundOn = Boolean(audio && audio.ctx && audio.enabled);
          const isJukeSpinning = isSoundOn && jk.jukeboxPlaying && !jk.focusMode && jk.jukeboxLevel !== 'off';
          const jukeBadge = !isSoundOn
            ? 'Sound Off'
            : jk.focusMode
              ? 'Focus Study'
              : jk.jukeboxLevel === 'off'
                ? 'Vol Off'
                : !jk.jukeboxPlaying || jk.status === 'paused'
                  ? 'Paused'
                  : jk.status === 'loading'
                    ? 'Loading Vinyl…'
                    : jk.status === 'breathing'
                      ? 'Between Records…'
                      : 'Spinning';
          return `
        <div class="setting-row" style="flex-wrap:wrap">
          <div>
            <div><span>Focus Mode</span></div>
            <div style="font-size:11px;color:var(--chalk-dim);margin-top:2px">Focus Study silences the jukebox &amp; whispers pub chatter while keeping cast &amp; dart SFX crisp</div>
          </div>
          <div class="seg-group">
            <button class="seg-btn ${!jk.focusMode ? 'active' : ''}" data-focusmode="0">🍺 Full Pub</button>
            <button class="seg-btn ${jk.focusMode ? 'active' : ''}" data-focusmode="1">🎯 Focus Study</button>
          </div>
        </div>
        <div class="setting-row" style="flex-wrap:wrap">
          <div>
            <div><span>Pub Room Ambience</span></div>
            <div style="font-size:11px;color:var(--chalk-dim);margin-top:2px">Active room: ${activeRoom} (crossfades automatically with Venue Mood)</div>
          </div>
          <div class="seg-group">
            <button class="seg-btn ${jk.ambienceLevel === 'off' ? 'active' : ''}" data-amblevel="off">Off</button>
            <button class="seg-btn ${jk.ambienceLevel === 'quiet' ? 'active' : ''}" data-amblevel="quiet">Quiet</button>
            <button class="seg-btn ${jk.ambienceLevel === 'cozy' ? 'active' : ''}" data-amblevel="cozy">Cozy</button>
            <button class="seg-btn ${jk.ambienceLevel === 'lively' ? 'active' : ''}" data-amblevel="lively">Lively</button>
          </div>
        </div>
        <div class="juke-box" id="corner-jukebox-panel">
          <div class="juke-head">
            <div class="juke-now">
              <span class="juke-tube ${isJukeSpinning ? 'on' : ''}"></span>
              <span>📻 Corner Jukebox · ${jk.track.code} ${jk.track.title}</span>
              <span class="sc-tag">${jukeBadge}</span>
            </div>
            <div class="seg-group">
              <button class="seg-btn ${isJukeSpinning ? 'active' : ''}" data-jukeplay="1" type="button">${isJukeSpinning ? '⏸ Pause' : '▶ Play'}</button>
              <button class="seg-btn" data-jukenext="1" type="button">⏭ Next</button>
              <button class="seg-btn ${jk.jukeboxMode === 'auto' ? 'active' : ''}" data-jukemode="auto" type="button">Auto</button>
              <button class="seg-btn ${jk.jukeboxMode === 'shuffle' ? 'active' : ''}" data-jukemode="shuffle" type="button">Shuffle</button>
            </div>
          </div>
          <div class="setting-row" style="margin:0;padding:4px 0;border:none;background:none;flex-wrap:wrap">
            <span style="font-size:11.5px;color:var(--chalk-dim)">Corner Cabinet Level (auto-ducks for Trev, Bev &amp; Kev)</span>
            <div class="seg-group">
              <button class="seg-btn ${jk.jukeboxLevel === 'off' ? 'active' : ''}" data-jukelevel="off">Off</button>
              <button class="seg-btn ${jk.jukeboxLevel === 'whisper' ? 'active' : ''}" data-jukelevel="whisper">Whisper</button>
              <button class="seg-btn ${jk.jukeboxLevel === 'cozy' ? 'active' : ''}" data-jukelevel="cozy">Cozy</button>
              <button class="seg-btn ${jk.jukeboxLevel === 'loud' ? 'active' : ''}" data-jukelevel="loud">Full</button>
            </div>
          </div>
          <div class="juke-grid">
            ${JUKEBOX_TRACKS.map(tr => `
              <button class="juke-track ${jk.track.id === tr.id ? 'active' : ''}" data-juketrack="${tr.id}" type="button">
                <span class="juke-code">${tr.code}</span>
                <span class="juke-meta">
                  <span class="juke-t-title">${tr.title}</span>
                  <span class="juke-t-sub">${tr.vibe} · ${tr.bpm} BPM</span>
                </span>
              </button>
            `).join('')}
          </div>
        </div>`;
        })()}
        <div class="setting-row">
          <div>
            <div><span>Spoken Commentary (Trev, Bev &amp; Kev)</span></div>
            <div style="font-size:11px;color:var(--chalk-dim);margin-top:2px">Toggle cast voices independently of dartboard SFX</div>
          </div>
          <div class="seg-group">
            <button class="seg-btn ${trev.voiceOn ? 'active' : ''}" data-pubvoice="1">On ✓</button>
            <button class="seg-btn ${!trev.voiceOn ? 'active' : ''}" data-pubvoice="0">Off</button>
          </div>
        </div>
        <div class="setting-row" style="flex-wrap:wrap">
          <div>
            <div><span>Pub Voice Style</span></div>
            <div style="font-size:11px;color:var(--chalk-dim);margin-top:2px">${
              trev.voiceMode === 'cockney' ? 'Full East London cast (Trev, Bev & Kev)' : 'Lightweight system voice'
            }</div>
          </div>
          <div class="seg-group">
            <button class="seg-btn ${trev.voiceMode === 'cockney' ? 'active' : ''}" data-kvoice="cockney">Pub Cast</button>
            <button class="seg-btn ${trev.voiceMode === 'browser' ? 'active' : ''}" data-kvoice="browser">Simple Voice</button>
          </div>
        </div>
        <div class="setting-row">
          <div>
            <div><span>Attract Demo (Auto-Play)</span></div>
            <div style="font-size:11px;color:var(--chalk-dim);margin-top:2px">Off by default — no automatic throws unless enabled</div>
          </div>
          <div class="seg-group">
            <button class="seg-btn ${!state.autoGhostEnabled ? 'active' : ''}" data-autoghost="0">Off ✓</button>
            <button class="seg-btn ${state.autoGhostEnabled ? 'active' : ''}" data-autoghost="1">On</button>
          </div>
        </div>
        <div class="setting-row" style="flex-wrap:wrap">
          <div>
            <div><span>Offline App &amp; Home Screen (PWA)</span></div>
            <div style="font-size:11px;color:var(--chalk-dim);margin-top:2px">${
              state.pwaInstallPrompt
                ? 'Ready to install straight to your device for offline pub play!'
                : state.pwaSwReady
                  ? 'Offline cache active ✓ — on iOS Safari tap Share → Add to Home Screen; on Chrome tap Install App.'
                  : 'Open on HTTPS or localhost to enable offline Home Screen caching.'
            }</div>
          </div>
          <div class="seg-group" style="flex-wrap:wrap">
            ${state.pwaInstallPrompt
              ? '<button class="seg-btn active" data-pwainstall="1">📲 Install App →</button>'
              : `<span class="sc-tag">${state.pwaSwReady ? 'Offline Ready ✓' : 'Web App'}</span>`
            }
            <button class="seg-btn" data-pwarefresh="1" type="button" title="Flush offline cache and pull the latest release immediately">🔄 Refresh Cache</button>
          </div>
        </div>
      `;
    }

    elDrawerBody.innerHTML = `
      <div class="drawer-subtabs">
        <button class="dsub-btn ${sub === 'career' ? 'active' : ''}" data-dsub="career">Career</button>
        <button class="dsub-btn ${sub === 'match' ? 'active' : ''}" data-dsub="match">Match Night</button>
        <button class="dsub-btn ${sub === 'arcade' ? 'active' : ''}" data-dsub="arcade">Challenges</button>
        <button class="dsub-btn ${sub === 'settings' ? 'active' : ''}" data-dsub="settings">Settings</button>
      </div>
      ${subBody}
    `;

    elDrawerBody.querySelectorAll('[data-dsub]').forEach(b => b.addEventListener('click', () => {
      state.drawerSubTab = b.dataset.dsub;
      renderDrawer();
    }));
    elDrawerBody.querySelectorAll('[data-extra]').forEach(card => card.addEventListener('click', () => {
      startExtraChallenge(card.dataset.extra);
    }));
    const openDailyOrScorecard = (mode = 'auto') => {
      const todayKey = getDailyDateKey();
      const existing = mastery.getDailyEntry(todayKey);
      if (mode === 'scorecard' || (mode === 'auto' && existing)) {
        const dm = mastery.ensureDaily();
        closeDrawer();
        openDailyScorecard({
          ...existing,
          streak: dm.streak,
          bestStreak: dm.bestStreak,
          xpBonus: 0,
          isPracticeReplay: false,
        }, {
          onReplay: () => startDailyPubChallenge({ replay: true }),
          onClose: () => updateRelockPill(),
        });
      } else {
        startDailyPubChallenge({ replay: false });
      }
    };
    const dailyQuickBtn = document.getElementById('drawer-daily-btn');
    if (dailyQuickBtn) dailyQuickBtn.addEventListener('click', () => openDailyOrScorecard('auto'));
    elDrawerBody.querySelectorAll('[data-dailyaction]').forEach(card => card.addEventListener('click', () => {
      openDailyOrScorecard(card.dataset.dailyaction);
    }));
    elDrawerBody.querySelectorAll('[data-chalkersetup]').forEach(btn => btn.addEventListener('click', () => {
      openChalkerSetup();
    }));
    elDrawerBody.querySelectorAll('[data-pwainstall]').forEach(btn => btn.addEventListener('click', async () => {
      const promptEv = state.pwaInstallPrompt;
      if (!promptEv) return;
      state.pwaInstallPrompt = null;
      try {
        await promptEv.prompt();
        await promptEv.userChoice;
      } catch (_) {}
      renderDrawer();
    }));
    elDrawerBody.querySelectorAll('[data-pwarefresh]').forEach(btn => btn.addEventListener('click', async () => {
      btn.textContent = 'Refreshing…';
      try {
        if ('serviceWorker' in navigator) {
          const regs = await navigator.serviceWorker.getRegistrations();
          await Promise.all(regs.map(r => r.unregister().catch(() => {})));
        }
        if ('caches' in window) {
          const keys = await caches.keys();
          await Promise.all(keys.filter(k => k.startsWith('oche-light-')).map(k => caches.delete(k).catch(() => {})));
        }
      } catch (_) {}
      window.location.reload();
    }));
    elDrawerBody.querySelectorAll('[data-careermode]').forEach(b => b.addEventListener('click', () => {
      const m = mastery.setCareerMode(b.dataset.careermode);
      if (m === 'progressive') ensureUnlockedMatchSelection();
      renderDrawer();
      updateHudStats();
      setFeedback(m === 'free_roam'
        ? '🔓 Free Roam enabled — all 10 levels, Challenges & Pro EV Analytics unlocked!'
        : '🔒 Progressive Career active — pass Pub Trials (or Test Out) to unlock higher levels!', 'cue');
    }));
    elDrawerBody.querySelectorAll('[data-routingmode]').forEach(b => b.addEventListener('click', () => {
      const want = b.dataset.routingmode;
      if (want === 'pro_ev' && !mastery.isProAnalyticsUnlocked()) {
        setFeedback('📊 Pro EV Analytics unlocks at Level 8 (1★), 15 Brass Stars, or Free Roam!', 'warn');
        return;
      }
      const mode = mastery.setRoutingMode(want);
      renderDrawer();
      setFeedback(mode === 'pro_ev'
        ? '📊 Pro Analytics (Stat-Optimal EV) ON — Kev now grades & coaches statistically optimal upgrades in Match Night!'
        : '⚡ Mental Shortcuts ON — fast low-load pub rules active!', 'ok');
    }));
    elDrawerBody.querySelectorAll('[data-protier]').forEach(b => b.addEventListener('click', () => {
      const tid = mastery.setProSkillTier(b.dataset.protier);
      renderDrawer();
      if (state.extraChallenge && state.extraChallenge.id === 'pro_ev') startExtraChallenge('pro_ev');
      setFeedback(`📊 Pro EV dispersion tier set to ${tid === 'pub' ? 'Pub Regular' : tid === 'pro' ? 'Tour Pro' : 'League / County'}!`, 'ok');
    }));
    elDrawerBody.querySelectorAll('[data-mgame]').forEach(b => b.addEventListener('click', () => {
      const gid = b.dataset.mgame;
      if (!mastery.isMatchGameUnlocked(gid)) {
        closeDrawer();
        openLockedMatchModal('game', gid);
        return;
      }
      state.matchGame = gid;
      syncVenueMood();
      renderDrawer();
      if (state.stage === 'LEVEL_9' && !state.spectator.active) {
        resetMatch501(false);
        loadChallenge(nextChallengeForStage('LEVEL_9'));
      }
    }));
    elDrawerBody.querySelectorAll('[data-vmood]').forEach(b => b.addEventListener('click', () => {
      const m = b.dataset.vmood;
      state.venueMood = (m === 'auto' || VENUE_MOODS[m]) ? m : 'auto';
      mastery.data.venueMood = state.venueMood;
      mastery.save();
      syncVenueMood();
      renderDrawer();
      const activeM = VENUE_MOODS[lightingRig.getActiveMoodId()] || VENUE_MOODS.boozer;
      setFeedback(`✨ ${activeM.name} — ${activeM.subtitle}`, 'cue');
      if (elDrawerBg && elDrawerBg.classList.contains('open')) {
        if (state._venuePeekTimer) clearTimeout(state._venuePeekTimer);
        elDrawerBg.classList.add('venue-peek');
        state._venuePeekTimer = setTimeout(() => {
          if (elDrawerBg) elDrawerBg.classList.remove('venue-peek');
          state._venuePeekTimer = null;
        }, 1750);
      }
    }));
    elDrawerBody.querySelectorAll('[data-diff]').forEach(b => b.addEventListener('click', () => {
      setDifficulty(b.dataset.diff, true); renderDrawer();
    }));
    elDrawerBody.querySelectorAll('[data-hint]').forEach(b => b.addEventListener('click', () => {
      state.hintMode = b.dataset.hint; renderDrawer(); loadChallenge(nextChallengeForStage(state.stage));
    }));
    elDrawerBody.querySelectorAll('[data-handed]').forEach(b => b.addEventListener('click', () => {
      state.leftHanded = b.dataset.handed === 'left';
      mastery.data.leftHanded = state.leftHanded;
      mastery.save();
      document.body.classList.toggle('left-handed', state.leftHanded);
      renderDrawer();
      setFeedback(state.leftHanded
        ? '🤚 Left-Handed mode ON — Oche rail & 3D hand mirrored to the left!'
        : '🤚 Right-Handed mode ON — Oche rail & 3D hand on the right!', 'cue');
    }));
    elDrawerBody.querySelectorAll('[data-autocall]').forEach(b => b.addEventListener('click', () => {
      toggleAutoCall(b.dataset.autocall === '1'); renderDrawer();
    }));
    elDrawerBody.querySelectorAll('[data-mfinish]').forEach(b => b.addEventListener('click', () => {
      state.matchFinishThrow = b.dataset.mfinish === '1';
      mastery.data.matchFinishThrow = state.matchFinishThrow;
      mastery.save();
      renderDrawer();
    }));
    elDrawerBody.querySelectorAll('[data-sct]').forEach(btn => btn.addEventListener('click', () => {
      const v = btn.dataset.sct;
      state.sectorComboTarget = (v === 'off' || v === 'random' || v === 'switch') ? v : parseInt(v, 10);
      closeDrawer();
      selectStage('LEVEL_3', true, false, { keepArcade: true });
      state.inIntroDemo = false;
      state.introDemo = null;
      if (elIntroSkipBtn) elIntroSkipBtn.classList.remove('visible');
      updateHudStats();
      loadChallenge(nextChallengeForStage('LEVEL_3'));
    }));
    elDrawerBody.querySelectorAll('[data-scm]').forEach(btn => btn.addEventListener('click', () => {
      state.sectorComboThrowMode = btn.dataset.scm === 'throw' ? 'throw' : 'machine';
      if (state.stage === 'LEVEL_3' && state.sectorComboTarget !== 'off') {
        loadChallenge(nextChallengeForStage('LEVEL_3'));
      }
      renderDrawer();
    }));
    elDrawerBody.querySelectorAll('[data-pubsound]').forEach(btn => btn.addEventListener('click', () => {
      const wantOn = btn.dataset.pubsound === '1';
      const isOn = Boolean(audio && audio.ctx && audio.enabled);
      if (wantOn !== isOn) {
        audio.toggle();
        syncSoundPillUI();
        if (!wantOn) {
          trevClips.cancelPending();
          kokoro.cancelPending();
          if ('speechSynthesis' in window) window.speechSynthesis.cancel();
        }
      }
      renderDrawer();
    }));
    elDrawerBody.querySelectorAll('[data-pubvoice]').forEach(btn => btn.addEventListener('click', () => {
      const wantOn = btn.dataset.pubvoice === '1';
      if (wantOn !== Boolean(trev.voiceOn)) trev.toggleVoice(false);
      renderDrawer();
    }));
    elDrawerBody.querySelectorAll('[data-focusmode]').forEach(btn => btn.addEventListener('click', () => {
      const on = btn.dataset.focusmode === '1';
      audio.setFocusMode(on);
      renderDrawer();
      setFeedback(on
        ? '🎯 Focus Study ON — jukebox muted & pub room whispered so you can concentrate!'
        : '🍺 Full Pub Atmosphere ON — corner jukebox & room ambience back in the mix!', 'cue');
    }));
    elDrawerBody.querySelectorAll('[data-amblevel]').forEach(btn => btn.addEventListener('click', () => {
      const lv = btn.dataset.amblevel;
      audio.setAmbienceLevel(lv);
      if (lv !== 'off' && (!audio.ctx || !audio.enabled)) {
        audio.unlock();
        syncSoundPillUI();
      }
      renderDrawer();
    }));
    elDrawerBody.querySelectorAll('[data-jukelevel]').forEach(btn => btn.addEventListener('click', () => {
      const lv = btn.dataset.jukelevel;
      audio.setJukeboxLevel(lv);
      if (lv !== 'off' && (!audio.ctx || !audio.enabled)) {
        audio.unlock();
        syncSoundPillUI();
      }
      renderDrawer();
    }));
    elDrawerBody.querySelectorAll('[data-jukeplay]').forEach(btn => btn.addEventListener('click', () => {
      audio.toggleJukeboxPlay();
      syncSoundPillUI();
      renderDrawer();
    }));
    elDrawerBody.querySelectorAll('[data-jukenext]').forEach(btn => btn.addEventListener('click', () => {
      audio.nextJukeboxTrack({ playCoin: true });
      syncSoundPillUI();
      renderDrawer();
    }));
    elDrawerBody.querySelectorAll('[data-jukemode]').forEach(btn => btn.addEventListener('click', () => {
      audio.setJukeboxMode(btn.dataset.jukemode);
      renderDrawer();
    }));
    elDrawerBody.querySelectorAll('[data-juketrack]').forEach(btn => btn.addEventListener('click', () => {
      audio.selectJukeboxTrack(btn.dataset.juketrack, { playCoin: true, forcePlay: true });
      syncSoundPillUI();
      renderDrawer();
    }));
    elDrawerBody.querySelectorAll('[data-arcade]').forEach(card => card.addEventListener('click', () => {
      const mode = card.dataset.arcade;
      if (mode === 'clinic3beat') {
        closeDrawer();
        open3BeatIntroTheater(null);
        return;
      }
      clearArcadeSubmodes();
      if (mode === 'switchcombo') {
        state.sectorComboTarget = 'switch';
        closeDrawer();
        selectStage('LEVEL_3', true, false, { keepArcade: true });
        state.inIntroDemo = false;
        state.introDemo = null;
        if (elIntroSkipBtn) elIntroSkipBtn.classList.remove('visible');
        loadChallenge(nextChallengeForStage('LEVEL_3'));
        return;
      }
      if (mode === 'sectorcombo') {
        state.sectorComboTarget = 'random';
        closeDrawer();
        selectStage('LEVEL_3', true, false, { keepArcade: true });
        state.inIntroDemo = false;
        state.introDemo = null;
        if (elIntroSkipBtn) elIntroSkipBtn.classList.remove('visible');
        loadChallenge(nextChallengeForStage('LEVEL_3'));
        return;
      }
      if (mode === 'g44chart') { openGolden44ChartUI(); return; }
      if (mode === 'weakspot') { startWeakSpotWarmUp(); return; }
      if (mode === 'gauntlet170') {
        state.gauntlet170Mode = true;
        state.gauntlet170Idx = 0;
        state.gauntlet170Streak = 0;
        closeDrawer();
        selectStage('LEVEL_7', true, false, { keepArcade: true });
        return;
      }
      if (mode === 'fdipairs') {
        state.fdiPairsOnly = true;
        closeDrawer();
        selectStage('LEVEL_6', true, false, { keepArcade: true });
        return;
      }
      if (mode === 'audit101') {
        closeDrawer();
        selectStage('LEVEL_8', true, false, { keepArcade: true });
        state.auditOnly = true;
        state.inIntroDemo = false;
        loadChallenge(nextChallengeForStage('LEVEL_8'));
        return;
      }
      if (mode === 'calib') {
        closeDrawer();
        selectStage('CALIBRATION', true, false);
      }
    }));
    elDrawerBody.querySelectorAll('[data-realoche]').forEach(b => b.addEventListener('click', () => {
      const tab = b.dataset.realoche === 'lookup' ? 'lookup' : 'live';
      closeDrawer();
      cancelAimGauge();
      openRealOcheCompanion({
        favDouble: state.favDouble,
        tab,
        onFavDoubleChange: (nextFav) => {
          state.favDouble = nextFav;
          mastery.data.favDouble = nextFav;
          mastery.save();
          if (state.stage === 'LEVEL_5') loadChallenge(nextChallengeForStage('LEVEL_5'));
        },
        onClose: () => updateRelockPill(),
      });
    }));
    elDrawerBody.querySelectorAll('[data-favd]').forEach(b => b.addEventListener('click', () => {
      const prevFav = state.favDouble;
      state.favDouble = b.dataset.favd;
      mastery.data.favDouble = state.favDouble;
      mastery.save();
      renderDrawer();
      if (state.stage === 'LEVEL_5') loadChallenge(nextChallengeForStage('LEVEL_5'));
      if (prevFav !== state.favDouble && (state.favDouble === 'D20' || state.favDouble === 'D16')) {
        trev.onTopsDebate();
      }
    }));
    elDrawerBody.querySelectorAll('[data-weakside]').forEach(b => b.addEventListener('click', () => {
      state.weakSideMode = !state.weakSideMode;
      renderDrawer();
      if (state.stage === 'LEVEL_5') loadChallenge(nextChallengeForStage('LEVEL_5'));
    }));
    elDrawerBody.querySelectorAll('[data-aimmode]').forEach(b => b.addEventListener('click', () => {
      state.aimMode = b.dataset.aimmode;
      mastery.data.aimMode = state.aimMode;
      mastery.save();
      state.useAimGauge = state.aimMode !== 'scatter';
      if (!state.useAimGauge) cancelAimGauge();
      renderDrawer();
    }));
    elDrawerBody.querySelectorAll('[data-rivalid]').forEach(b => b.addEventListener('click', () => {
      const rid = resolveRivalId(b.dataset.rivalid);
      if (!mastery.isRivalUnlocked(rid)) {
        closeDrawer();
        openLockedMatchModal('rival', rid);
        return;
      }
      state.rivalId = rid;
      syncVenueMood();
      renderDrawer();
      if (state.stage === 'LEVEL_9' && !state.spectator.active) {
        resetMatch501(false);
        loadChallenge(nextChallengeForStage('LEVEL_9'));
      }
    }));
    elDrawerBody.querySelectorAll('[data-mformat]').forEach(b => b.addEventListener('click', () => {
      state.matchFormat = b.dataset.mformat === 'bo3' ? 'bo3' : 'single';
      renderDrawer();
      if (state.stage === 'LEVEL_9' && !state.spectator.active) {
        resetMatch501(false);
        loadChallenge(nextChallengeForStage('LEVEL_9'));
      }
    }));
    elDrawerBody.querySelectorAll('[data-spectate]').forEach(b => b.addEventListener('click', () => {
      if (state.spectator.active) {
        closeDrawer();
        selectStage('LEVEL_9', true, false);
      } else {
        const a = resolveRivalId(state.rivalId);
        const opp = a === 'pub_shark' ? 'nervy_nigel' : 'pub_shark';
        startSpectatorMatch(a, opp);
      }
    }));
    elDrawerBody.querySelectorAll('[data-slipchk]').forEach(b => b.addEventListener('click', () => {
      state.liveSlipChecks = b.dataset.slipchk === '1';
      renderDrawer();
    }));
    elDrawerBody.querySelectorAll('[data-markrival]').forEach(b => b.addEventListener('click', () => {
      state.markRival = b.dataset.markrival === '1';
      renderDrawer();
    }));
    elDrawerBody.querySelectorAll('[data-kvoice]').forEach(b => b.addEventListener('click', () => {
      const v = b.dataset.kvoice;
      if (v === 'cockney') {
        trev.setVoiceMode('cockney', trev.kokoroVoice, true);
      } else {
        trev.setVoiceMode('browser');
      }
      renderDrawer();
    }));
    elDrawerBody.querySelectorAll('[data-rival]').forEach(b => b.addEventListener('click', () => {
      state.rivalPressure = b.dataset.rival === '1'; renderDrawer();
    }));
    elDrawerBody.querySelectorAll('[data-dartset]').forEach(card => card.addEventListener('click', () => {
      equipDartSet(card.dataset.dartset);
    }));
    const elDrawerTut = document.getElementById('drawer-tutorial-btn');
    if (elDrawerTut) elDrawerTut.addEventListener('click', () => { closeDrawer(); startTrevTutorial(0); });
    const elDrawerCalib = document.getElementById('drawer-calib-btn');
    if (elDrawerCalib) elDrawerCalib.addEventListener('click', () => { closeDrawer(); selectStage('CALIBRATION', true, false); });
    const elDrawerStump = document.getElementById('drawer-stumpers-btn');
    if (elDrawerStump) elDrawerStump.addEventListener('click', () => { startWeakSpotWarmUp(); });
    elDrawerBody.querySelectorAll('[data-autoghost]').forEach(b => b.addEventListener('click', () => {
      state.autoGhostEnabled = b.dataset.autoghost === '1';
      if (state.autoGhostEnabled) {
        state.ghostMode = true;
        closeDrawer();
        loadChallenge(nextChallengeForStage(state.stage));
        setFeedback('Attract Demo ON — click any bed on the board anytime to take back control.', 'cue');
      } else {
        state.ghostMode = false;
        renderDrawer();
        updateHudStats();
      }
    }));
    elDrawerBody.querySelectorAll('[data-careerchalk]').forEach(card => card.addEventListener('click', () => {
      startCareerChalkerShift(card.dataset.careerchalk);
    }));
    elDrawerBody.querySelectorAll('[data-stage]').forEach(card => card.addEventListener('click', () => {
      clearArcadeSubmodes();
      closeDrawer();
      selectStage(card.dataset.stage, true);
    }));
  } else if (drawerTab === 'howto') {
    const isT = isTouchInputMode();
    elDrawerBody.innerHTML = `
      <div class="howto-card">
        <h4>1. How to Play (${isT ? 'Touch Mode' : 'Desktop · Mouse &amp; Keyboard'})</h4>
        <ul>
          <li><strong>Your Oche, Zero Auto-Play:</strong> Nothing flies on the board until YOU throw it! Take <strong>Trev's 60s Interactive Tutorial</strong> anytime from Pub Ladder, or opt in to <em>Attract Demo (Auto-Play)</em> if you want to watch worked shots.</li>
          ${isT
            ? `<li><strong>Touch Aiming:</strong> <strong>Press and slide your finger</strong> across the 3D dartboard — a floating fingertip badge previews the exact bed (e.g., <em>T14 · 42</em>). <strong>Lift to throw</strong> (slide off the board to cancel).</li>
               <li><strong>Portrait &amp; Sideways Widescreen:</strong> Play one-handed in <strong>Portrait</strong> or flip your phone sideways anytime for <strong>Widescreen Pub View</strong> (larger 3D board with side-docked Oche &amp; Pub Till).</li>
               <li><strong>Oche Light Pullback &amp; Release (Levels 4 &amp; 9):</strong> Tap a bed to anchor your target, watch the line glide across your sector, <strong>pull straight down past the PAUSE LINE</strong> to lock horizontal line, and <strong>lift inside the GREEN window</strong> for dead-level height! Prefer classic bars? Switch to <strong>2-Beat</strong>, <strong>3-Beat</strong>, or <strong>Instant</strong> anytime in Options.</li>
               <li><strong>Pub Till &amp; Chalk Assist:</strong> Tap digits on the <strong>3×4 Pub Till</strong> (Auto-Call snaps exact scores right in, or tap <strong>CALL</strong>). Tap <strong>Snap Known Pair</strong> or <strong>Hop</strong> above the keypad anytime to practise the <strong>Oche Light</strong> shortcuts live!</li>`
            : `<li><strong>Mouse Aiming:</strong> Hover any segment on the 3D dartboard to preview it (e.g., <em>T14 · 42</em>), then click to throw.</li>
               ${(isMobilePortraitViewport() || document.body.classList.contains('phone-landscape')) ? '<li><strong>Portrait &amp; Sideways Widescreen:</strong> Play one-handed in <strong>Portrait</strong> or flip your phone sideways anytime for <strong>Widescreen Pub View</strong> (larger 3D board with side-docked Oche &amp; Pub Till).</li>' : ''}
               <li><strong>Oche Light Pullback &amp; Release (Levels 4 &amp; 9):</strong> Click a bed to anchor your target, watch the line glide across your sector, <strong>pull down past PAUSE LINE</strong> (or hold <strong>Space</strong>) to lock horizontal line, and <strong>lift inside GREEN</strong> for dead-level height! Prefer classic bars? Switch to <strong>2-Beat</strong>, <strong>3-Beat</strong>, or <strong>Instant</strong> anytime in Options.</li>
               <li><strong>Pub Till &amp; Chalk Assist:</strong> Type scores on your keyboard + <strong>Enter</strong> (<strong>Tab</strong> = Snap Known Pair / Chunk Hop), or click the 3×4 Pub Till (Auto-Call snaps exact answers in!).</li>`}
          <li><strong>Oche Flow Power-Up Bar &rarr; Easier Aiming:</strong> Chain right answers in a row — especially fast ones! — to power up your <strong>FLOW</strong> bar from <code>0%</code> to <code>100%</code>. At <strong>✦ SHARP (55%+)</strong> and <strong>⚡ IN THE ZONE (85–100%)</strong>, aiming bars run up to <strong>24% slower</strong> with <strong>+28% wider green sweet spots</strong> for trebles &amp; doubles! Missing wires, wrong answers, or busts drain Flow proportionally (never a 1-hit wipeout).</li>
          <li><strong>Practice Pace vs. Match 501 + 🍸 Bev in the Bank:</strong> Practice drills (Levels 3–8 &amp; <code>Throw Finish: On</code>) run at a calmer, wider <strong>Practice Pace</strong> with zero game nerves. Real <strong>Match 501</strong> turns up the stakes! Hit <strong>100% Flow</strong> in prior rounds to bank up to <strong>3 Bevs (🍸)</strong> — then ${isT ? 'tap <strong>🍸 Call Bev</strong>' : 'press <strong>V</strong> (or click <strong>🍸 Call Bev</strong>)'} on a clutch Match 501 double to clear game nerves &amp; activate <strong>Bev's Steady Hand</strong> (<code>-24%</code> speed, <code>+30%</code> green zone) for the whole visit! Miss 3+ doubles in a row and Bev automatically steps over to back you up.</li>
          <li><strong>Flow Streaks &amp; Lightning Bonus:</strong> Chain clean shots to unlock <strong>&times;2 / &times;3 / &times;4 Flow Multipliers</strong>, golden lightning speed bonuses, and pub crowd roars!</li>
        </ul>
      </div>
      <div class="howto-card">
        <h4>2. The 10-Level Pub Career (Level 0 &rarr; Level 9 · Complete Oche Light System!)</h4>
        <ul>
          <li><strong>Level 0 · Meet the Board <em>(Skippable Pure Beginner)</em>:</strong> Learn the 4 rings (Double/Treble/25/Bull), clock-face geography &amp; wire neighbors, and Odd&rarr;Even Double-Out basics!</li>
          <li><strong>Level 1 · Doubles by Heart:</strong> Memorise every Double (<code>D1–D20</code> &amp; <code>Bull=50</code>) cold + Halving Escapes. Sectors <code>20–15</code> &amp; neighbors weighted <strong>1.4&times;</strong>!</li>
          <li><strong>Level 2 · Trebles by Heart:</strong> Act 1 locks in the <strong>10 Essential Trebles</strong> (<code>T10, T12–T20</code>), then wire neighbors &amp; full <code>T1–T20</code>!</li>
          <li><strong>Level 3 · Croupier Adding (3 Darts):</strong> <code>4&times;–9&times;</code> Core Four + the 4 Cross-Segment batches (<code>16</code> shapes), stray wire misses &amp; Bull/<code>25</code>!</li>
          <li><strong>Level 4 · 301 Chalk &amp; Subtract:</strong> Throw 3 darts (or chalk a pub visit), add with Croupier Snap &amp; subtract using Round-Hop (<code>&minus;100/+?</code>, <code>&minus;60/+?</code>)!</li>
          <li><strong>Level 5 · Below-60 Double Smiths:</strong> Last-digit tricks (<code>D20</code>, <code>D16 &minus;2</code>, <code>D18/D8 +4</code>, <code>D14/D4 +2</code>), <strong>50 Playbook</strong> (<code>T10 D10</code>), <code>46</code>/<code>48</code> safe wedges, <em>Aim High</em> &amp; <code>41/45/49</code> Bull bust traps!</li>
          <li><strong>Level 6 · The Golden 44 &amp; FDIs (25 / 30 / 35):</strong> Knock out the <strong>5 Red Outlaws</strong> first, then Rule of 25 (60s), Rule of 30 / <em>Complement-to-10</em> (70s), Rule of 35 (80s), <code>95</code> FDI &amp; Visual Board Links!</li>
          <li><strong>Level 7 · The Miss Rule &amp; 101–170 Bridges:</strong> Dedicated <strong>&minus;20 + add-back</strong> big-single misses &amp; <code>90–95</code> Bull/<code>25</code> shortcuts, plus Rule of 40 (<code>+40</code>), Rule of 43 (<code>+43</code>), Two-<code>T19</code> (<code>&minus;14</code>) &amp; 170 Down Blitz!</li>
          <li><strong>Level 8 · Board Management &amp; Bogey Warfare:</strong> Sod's Law (<code>T10</code> hub, <code>&lt;70</code> rule, <code>76/64</code> bottom-wire), <strong>5-Treble Splash Audits</strong> (<code>101–109</code> &amp; <code>119–129</code>) &amp; <strong>7 Bogeys</strong> + Middle-Game Teen Cover!</li>
          <li><strong>Level 9 · Championship 501:</strong> Single-leg or <strong>Best-of-3 Pub Night</strong> Double-Out matches against 5 physics-driven pub bots (<em>Big Dave</em>, <em>Steady Eddie</em>, <em>Nervy Nigel</em>, <em>The Guv'nor</em> &amp; <em>"Razor" Rita</em>) + live <strong>Board IQ (S/A/B/C)</strong> grading!</li>
        </ul>
      </div>
      <div class="howto-card">
        <h4>3. Practice Pips, Pub Trials &amp; Brass Stars</h4>
        <ul>
          <li><strong>8 Pips &rarr; Pub Trial:</strong> Fill 8 Practice Pips on Levels 0–8 to light up <strong>Take Trial &rarr;</strong> (hints locked off!).</li>
          <li><strong>Earn 1–3 Brass Stars (Up to 30 ★):</strong> Pass a Trial (or beat any of the 5 pub bots in 501) on <strong>Relaxed = 1★</strong>, <strong>Pub League = 2★</strong>, or <strong>Pro Oche = 3★</strong> — replay anytime to upgrade!</li>
          <li><strong>Jump Freely Anytime:</strong> Start at Level 0 (or skip straight to Level 1), pick any level in the Pub Ladder, or run the <strong>60s Placement Check</strong>!</li>
        </ul>
      </div>
      ${isT ? '' : `<div class="howto-card desktop-only">
        <h4>4. Keyboard Shortcuts</h4>
        <ul>
          <li><strong>Space</strong> = Lock Aim / Re-aim &nbsp;·&nbsp; <strong>Tab</strong> = Snap / Hop Assist &nbsp;·&nbsp; <strong>S</strong> = Deep Breath &nbsp;·&nbsp; <strong>V</strong> = Call Bev (Match 501) &nbsp;·&nbsp; <strong>B</strong> = Wire Bias</li>
          <li><strong>H</strong> = Show Cue &nbsp;·&nbsp; <strong>R</strong> = Rules &nbsp;·&nbsp; <strong>N</strong> = Next Throw &nbsp;·&nbsp; <strong>L</strong> = Mastery Ledger &nbsp;·&nbsp; <strong>Esc</strong> = Back / Play &nbsp;·&nbsp; <strong>?</strong> = How to Play</li>
        </ul>
      </div>`}
      <div class="banner-actions">
        <button id="ht-tutorial" class="chip-btn">🎯 Start Trev's 60s Tutorial</button>
        <button id="ht-clinic3beat" class="chip-btn ghost">${state.aimMode === 'oche' ? '🎯 Oche Throw Clinic (20·19·18·Bull)' : '🎯 3-Beat Aiming Clinic (20·19·18·Bull)'}</button>
        <button id="ht-start-0a" class="chip-btn ghost">Start Level 0 (Meet the Board)</button>
        <button id="ht-calib" class="chip-btn ghost">Run 60s Skill Check</button>
      </div>
    `;
    document.getElementById('ht-tutorial').addEventListener('click', () => { closeDrawer(); startTrevTutorial(0); });
    document.getElementById('ht-clinic3beat').addEventListener('click', () => { closeDrawer(); open3BeatIntroTheater(null); });
    document.getElementById('ht-start-0a').addEventListener('click', () => { closeDrawer(); selectStage('LEVEL_0', true); });
    document.getElementById('ht-calib').addEventListener('click', () => { closeDrawer(); selectStage('CALIBRATION', true); });
  } else {
    // Mastery Ledger
    const acc = mastery.data.totalAttempts ? Math.round((mastery.data.totalCorrect / mastery.data.totalAttempts) * 100) : 0;
    const avg = mastery.avgMs();
    const rk = mastery.getRank();
    const xp = mastery.data.xp || 0;
    const rkPct = rk.next ? Math.min(100, Math.round(((xp - rk.cur.xp) / (rk.next.xp - rk.cur.xp)) * 100)) : 100;
    const totalStars = mastery.totalStars();
    const maxStars = mastery.maxCareerStars();
    const rec = mastery.data.records || { bestVisit: 0, count180: 0, tonPlusVisits: 0, fastestMs: 99999, legsWon501: 0, bestLegDarts: 999 };
    const cell = (id, label, sub, speedMs = 2800) => {
      const cls = mastery.badge(id, speedMs);
      const st = mastery.get(id);
      const rt = st.bestMs < 90000 ? `${(st.bestMs / 1000).toFixed(1)}s` : sub;
      return `<div class="l-cell ${cls}">${label}<span class="l-sub">${rt}</span></div>`;
    };
    elDrawerBody.innerHTML = `
      <div class="summary-banner">
        <strong>Rank: ${rk.cur.title}</strong> (${xp} XP${rk.next ? ` · ${rk.next.xp - xp} XP to ${rk.next.title}` : ' · MAX RANK'}) · <span class="stars-tag">${totalStars}/${maxStars} ★</span>
        <div class="sc-bar" style="margin:5px 0 7px"><div class="sc-fill" style="width:${rkPct}%"></div></div>
        <strong>Stats:</strong> ${mastery.data.totalCorrect}/${mastery.data.totalAttempts} hits (${acc}%) ·
        Best Flow: <strong>${mastery.data.bestStreak}</strong> · Avg Speed: <strong>${avg ? (avg/1000).toFixed(2)+'s' : '—'}</strong><br/>
        <strong>Pub Records:</strong> Best Visit <strong>${rec.bestVisit || '—'}</strong> · 180s <strong>${rec.count180 || 0}</strong> · Tons (100+) <strong>${rec.tonPlusVisits || 0}</strong> · Fastest <strong>${rec.fastestMs < 90000 ? (rec.fastestMs / 1000).toFixed(2) + 's' : '—'}</strong> · <span style="white-space:nowrap">501 Wins <strong>${rec.legsWon501 || 0}${rec.bestLegDarts < 999 ? ` (${rec.bestLegDarts}d)` : ''}</strong></span><br/>
        <span style="opacity:0.75">Dim Chalk = Unseen · Warm Amber = Learning · Burnished Brass = Mastered</span>
      </div>
      <div class="ledger-section-title"><span>All Doubles &amp; Bull (Level 1)</span><span>1.4× on 20–15 + neighbors</span></div>
      <div class="ledger-grid">${[...SECTORS.map(s => cell('D' + s, 'D' + s, String(s * 2), 2300)), cell('BULL', 'BULL', '50', 2300)].join('')}</div>

      <div class="ledger-section-title"><span>All 20 Trebles (Level 2)</span><span>1.4× on 20–15 + neighbors</span></div>
      <div class="ledger-grid">${SECTORS.map(n => cell('T' + n, 'T' + n, String(n * 3), 2200)).join('')}</div>

      <div class="ledger-section-title"><span>${formatRichPubText('The Golden 44', { playChime: false })} (Level 6)</span><span>Target &lt;3.0s</span></div>
      <div class="ledger-grid">${GOLDEN_44.slice().sort((a,b) => a.score - b.score).map(g => cell('G44_' + g.score, String(g.score), g.route[0], 3000)).join('')}</div>

      <div class="ledger-section-title"><span>Pub Misses, Bull/25 &amp; Core Shapes (Level 3)</span><span>Target &lt;3.5s</span></div>
      <div class="ledger-grid">${MARKING_ITEMS.filter(m => m.cat === 'miss' || m.cat === 'bull').map(m => cell(m.id, String(m.total), m.darts[0], 3500)).join('')}</div>

      <button id="reset-mastery-btn" class="hud-btn" style="align-self:flex-start;margin-top:6px;border-color:rgba(184,66,57,0.6);color:#f0a8a2">Reset Progress</button>
    `;
    document.getElementById('reset-mastery-btn').addEventListener('click', () => {
      mastery.reset(); updateHudStats(); renderDrawer();
    });
  }
  if (keepDrawerScroll && elDrawerBody) {
    elDrawerBody.scrollTop = prevDrawerScroll;
  }
}

/* ============================================================================
   12. ANIMATION LOOP (60FPS, LAMP FLICKER, CAMERA BREATH, DUST & POST-PROCESS)
   ============================================================================ */
let cameraKick = 0;
let lastTime = performance.now();
let clockSec = 0;
let curTension = 0;
let curRattled = 0;
const curCamPos = BASE_CAM.clone();
const curLookAt = BASE_LOOK.clone();

function isPhoneLandscapeViewport(w = window.innerWidth, h = window.innerHeight) {
  const aspect = w / Math.max(1, h);
  const coarse = typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(pointer: coarse)').matches;
  return aspect >= 1.48 && (h <= 540 || (coarse && h <= 640));
}

function isMobilePortraitViewport(w = window.innerWidth, h = window.innerHeight) {
  return w <= 780 && h > w && !isPhoneLandscapeViewport(w, h);
}

function hideLandscapeTip() {
  if (state.landscapeTipTimer) { clearTimeout(state.landscapeTipTimer); state.landscapeTipTimer = null; }
  if (elLandscapeTip) elLandscapeTip.classList.remove('show');
}

function showLandscapeTipOnce() {
  if (!elLandscapeTip || mastery.data.seenLandscapeTip) return false;
  if (!isMobilePortraitViewport() || state.theaterOpen || state.tutorialActive || state.briefingOpen || (elBriefBg && elBriefBg.classList.contains('open'))) return false;
  mastery.data.seenLandscapeTip = true;
  mastery.save();
  elLandscapeTip.classList.add('show');
  if (state.landscapeTipTimer) clearTimeout(state.landscapeTipTimer);
  state.landscapeTipTimer = setTimeout(() => { hideLandscapeTip(); }, 7500);
  return true;
}
if (elLandscapeTipClose) elLandscapeTipClose.addEventListener('click', (e) => { e.stopPropagation(); hideLandscapeTip(); });
if (elLandscapeTip) elLandscapeTip.addEventListener('click', () => hideLandscapeTip());

function onResize() {
  const w = window.innerWidth, h = window.innerHeight;
  camera.aspect = w / h;
  const phoneLand = isPhoneLandscapeViewport(w, h);
  document.body.classList.toggle('phone-landscape', phoneLand);
  if (phoneLand) {
    hideLandscapeTip();
    if (!mastery.data.seenLandscapeTip) {
      mastery.data.seenLandscapeTip = true;
      mastery.save();
    }
  } else if (!isMobilePortraitViewport(w, h)) {
    hideLandscapeTip();
  }
  if (phoneLand) {
    // Wing-Docked Phone Landscape (wide & short, e.g. 844x390 / 915x412 / high-DPI Android 1180x560):
    // Center column is 100% clear top-to-bottom so the 3D Dartboard expands ~40% larger (~81% screen height)!
    const zLand = Math.max(8.45, Math.min(10.8, 14.65 / Math.max(1.45, camera.aspect)));
    BASE_CAM.set(0.0, 0.14, zLand);
    BASE_LOOK.set(0.0, 0.04, 0.0);
  } else if (w <= 780 || camera.aspect < 0.95) {
    // Portrait / stacked-HUD viewport: fit board cleanly inside the vertical gap between top HUD & bottom controls (with extra top clearance for Double 20!)
    const zByWidth = 8.45 / Math.max(0.41, camera.aspect);
    const zMinVert = w <= 780 ? 13.4 : 11.6;
    const zPortrait = Math.max(zMinVert, Math.min(21.0, zByWidth));
    BASE_CAM.set(0.0, 0.62, zPortrait);
    BASE_LOOK.set(0.0, 0.48, 0);
  } else {
    // Landscape / Desktop: symmetrical framing showing glowing green brass oche lamp below top HUD, Left Coaching Slate, 3D Dartboard, Right Score Slate & bottom Brass Pub Records Plaque!
    const aspectPad = Math.max(0, 1.62 - camera.aspect) * 3.8;
    BASE_CAM.set(0.0, 0.62, 12.15 + aspectPad);
    BASE_LOOK.set(0.0, 0.44, 0.0);
  }
  camera.updateProjectionMatrix();
  postMat.uniforms.uFar.value = camera.far;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(w, h);
  if (postRT) {
    try { postRT.dispose(); } catch (_) {}
  }
  postRT = createPostTarget(w, h);
  if (postRT) {
    postMat.uniforms.tDiffuse.value = postRT.texture;
    postMat.uniforms.tDepth.value = postRT.depthTexture;
    postMat.uniforms.uResolution.value.set(postRT.width, postRT.height);
  }
  if (chalkPad && elNumpad && elNumpad.classList.contains('chalkpad-active')) {
    requestAnimationFrame(() => chalkPad.resize());
  }
}
window.addEventListener('resize', onResize);
document.addEventListener('fullscreenchange', () => setTimeout(onResize, 60));
onResize();

// Complete Mobile WebGL Context-Loss / Resume / Cold-Start Texture Recovery Pipeline!
let _recoveringWebGL = false;
function recoverWebGLScene(reason = 'manual', { forceRedraw = true } = {}) {
  if (_recoveringWebGL) return false;
  try {
    const gl = renderer.getContext();
    if (!gl || (typeof gl.isContextLost === 'function' && gl.isContextLost())) return false;
  } catch (_) {
    return false;
  }
  _recoveringWebGL = true;
  try {
    // 1. Verify / redraw & force re-upload of EVERY procedural CanvasTexture (board, wood, brick, brass, glass, sponge, dart flights!)
    recoverAllProceduralTextures({ forceRedraw });

    // 2. Redraw both 3D Welsh slates + Brass Pub Records plaque and force GPU re-upload
    redrawDynamicSlatesAndPlaque();
    plaqueTex.needsUpdate = true;
    plaqueBumpTex.needsUpdate = true;
    chalkTex.needsUpdate = true;
    leftChalkTex.needsUpdate = true;

    // 3. Re-upload any live 3D cluster badge sprites currently floating on the dartboard
    for (const ch of dartBadgeGroup.children) {
      if (ch && ch.material && ch.material.map) ch.material.map.needsUpdate = true;
    }

    // 4. Rebuild PMREM IBL environment map & post-processing RenderTarget on the active GL context
    if (lightingRig && typeof lightingRig.rebuildPMREM === 'function') {
      lightingRig.rebuildPMREM();
    }
    if (postRT) {
      try { postRT.dispose(); } catch (_) {}
    }
    postRT = createPostTarget(window.innerWidth, window.innerHeight);
    if (postRT) {
      postMat.uniforms.tDiffuse.value = postRT.texture;
      postMat.uniforms.tDepth.value = postRT.depthTexture;
      postMat.uniforms.uResolution.value.set(postRT.width, postRT.height);
    }
    renderer.shadowMap.needsUpdate = true;
    try { renderer.compile(scene, camera); } catch (_) {}

    if (window.__OCHE_PERF__) {
      window.__OCHE_PERF__.webglRecoveries = (window.__OCHE_PERF__.webglRecoveries || 0) + 1;
      window.__OCHE_PERF__.lastRecoveryReason = reason;
    }
    return true;
  } finally {
    _recoveringWebGL = false;
  }
}
window.__OCHE_RECOVER_WEBGL__ = recoverWebGLScene;

function rebaseTimersAfterSleep(deltaMs) {
  if (!Number.isFinite(deltaMs) || deltaMs <= 0) return;
  if (state.challengeStartMs > 0) state.challengeStartMs += deltaMs;
  if (state.lastPlayerInputAt > 0) state.lastPlayerInputAt += deltaMs;
  if (state.kevDemo && state.kevDemo.startedAt > 0) state.kevDemo.startedAt += deltaMs;
}

canvas.addEventListener('webglcontextlost', (e) => {
  e.preventDefault();
  webglContextLost = true;
}, false);

canvas.addEventListener('webglcontextrestored', () => {
  webglContextLost = false;
  lastTime = performance.now();
  recoverWebGLScene('webglcontextrestored', { forceRedraw: true });
}, false);

let hiddenAtMs = 0;
document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    hiddenAtMs = performance.now();
  } else {
    const now = performance.now();
    const hiddenDelta = hiddenAtMs > 0 ? Math.max(0, now - hiddenAtMs) : 0;
    hiddenAtMs = 0;
    if (hiddenDelta > 500) rebaseTimersAfterSleep(hiddenDelta);
    lastTime = now;
    const anyBlank =
      !verifyCanvasNonBlank(boardTex.image) ||
      !verifyCanvasNonBlank(plaqueCanvas) ||
      !verifyCanvasNonBlank(chalkCanvas);
    if (anyBlank || hiddenDelta > 1500) {
      recoverWebGLScene(anyBlank ? 'visibility-blank-canvas' : 'visibility-resume', { forceRedraw: anyBlank || hiddenDelta > 12000 });
    }
  }
});

window.addEventListener('pageshow', (e) => {
  lastTime = performance.now();
  if (e && e.persisted) {
    recoverWebGLScene('pageshow-bfcache', { forceRedraw: true });
  }
});

// Startup Frame-2 Integrity Probe: catches any cold-start Android Canvas2D/WebGL upload hiccup immediately!
requestAnimationFrame(() => requestAnimationFrame(() => {
  const boardOk = verifyCanvasNonBlank(boardTex.image, [[BOARD_TEX_SIZE >> 1, BOARD_TEX_SIZE >> 1]]);
  const plaqueOk = verifyCanvasNonBlank(plaqueCanvas);
  const woodOk = verifyCanvasNonBlank(woodPBR.map.image);
  if (!boardOk || !plaqueOk || !woodOk) {
    recoverWebGLScene('startup-integrity-probe', { forceRedraw: true });
  }
}));

// Apply player's equipped 3D Dart Set onto Darts-in-Hand & refresh 3D Brass Pub Records Plaque right at startup!
applyDartSetToRack(state.dartSet);
if (typeof renderHandDarts === 'function') renderHandDarts();
if (typeof renderRecordsPlaque === 'function') renderRecordsPlaque();

// Clean Player-First Boot (Zero auto-play, zero random darts thrown until YOU act!)
const GHOST_ROTATION = ['LEVEL_1', 'LEVEL_6', 'LEVEL_7', 'LEVEL_2', 'LEVEL_3', 'LEVEL_4', 'LEVEL_5', 'LEVEL_8'];
let ghostRotIdx = 0;
state.ghostMode = false;
state.autoGhostEnabled = false;
state.dartsLeft = 3;
clearDarts();
clearGroup(overlayGroup);

if (!mastery.data.seenMenuTour) {
  state.stage = 'LEVEL_0';
  elPromptSub.textContent = 'Welcome to Oche Light';
  elScoreBig.textContent = 'READY';
  elPromptTask.textContent = 'Choose Trev\'s 60s Guided Tutorial or jump straight in!';
  renderChalkboard({
    header: 'OCHE LIGHT · READY',
    big: 'YOUR OCHE',
    sub: 'No darts fly until YOU throw!',
    lines: [
      '• Take Trev\'s 60s Interactive Tutorial',
      '• Or jump straight into Level 0 / Level 1',
      '• Change levels top-left anytime!',
    ],
    footer: 'Coach Trev is ready to welcome you!',
  });
  renderProgressSlate();
  updateHudStats();
  setTimeout(() => {
    if (!state.theaterOpen && !state.tutorialActive) openMenuTour(true);
  }, 320);
} else {
  const rawResume = (mastery.data.lastStage && LEVEL_FLOW_ORDER.includes(mastery.data.lastStage))
    ? mastery.data.lastStage
    : (mastery.isStageUnlocked('LEVEL_1') ? 'LEVEL_1' : 'LEVEL_0');
  const resumeStage = mastery.isStageUnlocked(rawResume) ? rawResume : 'LEVEL_0';
  state.stage = resumeStage;
  if (resumeStage === 'LEVEL_4') resetLeg301(301);
  if (resumeStage === 'LEVEL_9') {
    ensureUnlockedMatchSelection();
    resetMatch501(false);
  }
  loadChallenge(nextChallengeForStage(resumeStage));
}
syncVenueMood();

function animate(now) {
  requestAnimationFrame(animate);
  const rawElapsedMs = Math.max(0, now - lastTime);
  if (rawElapsedMs > 2000) {
    // Guard against mobile OS tab-freeze / phone sleep without visibilitychange firing (prevents "LEARN 2609s"!)
    rebaseTimersAfterSleep(rawElapsedMs);
  }
  const rawFrameMs = Math.min(200, Math.max(0.1, rawElapsedMs));
  const dt = Math.min(0.05, rawFrameMs / 1000);
  lastTime = now;
  if (webglContextLost) return;
  const _glCtx = renderer.getContext();
  if (_glCtx && typeof _glCtx.isContextLost === 'function' && _glCtx.isContextLost()) {
    webglContextLost = true;
    return;
  }
  _perfSamples.push(rawFrameMs);
  if (_perfSamples.length > 180) _perfSamples.shift();
  const _pf = window.__OCHE_PERF__;
  _pf.frames += 1;
  _pf.lastFrameMs = Number(rawFrameMs.toFixed(2));
  if (_pf.frames % 15 === 0 && _perfSamples.length >= 10) {
    const _sorted = [..._perfSamples].sort((a, b) => a - b);
    const _p50 = _sorted[Math.floor(_sorted.length * 0.50)];
    const _p95 = _sorted[Math.floor(_sorted.length * 0.95)];
    _pf.p50Ms = Number(_p50.toFixed(2));
    _pf.p95Ms = Number(_p95.toFixed(2));
    _pf.fps = _p50 > 0 ? Number((1000 / _p50).toFixed(1)) : 60;
    _pf.textures = renderer.info.memory.textures;
    _pf.geometries = renderer.info.memory.geometries;
    _pf.pixelRatio = renderer.getPixelRatio();
    document.body.dataset.ochePerf = JSON.stringify({
      frames: _pf.frames, fps: _pf.fps, p50Ms: _pf.p50Ms, p95Ms: _pf.p95Ms,
      drawCalls: _pf.drawCalls, triangles: _pf.triangles, textures: _pf.textures,
      geometries: _pf.geometries, pixelRatio: _pf.pixelRatio,
      boardTexSize: _pf.boardTexSize,
      webglRecoveries: _pf.webglRecoveries,
      lastRecoveryReason: _pf.lastRecoveryReason,
    });
  }
  clockSec += dt;

  // Pause inactivity return, hint-on-pause, and countdown clock cleanly while Theater, Tutorial, 3-Beat Clinic, Kev Live Demo, Briefing, Drawer or Level-Up Banner is open!
  const pausedByOverlay = state.theaterOpen || state.tutorialActive || state.clinicActive || state.kevDemoActive || state.briefingOpen || elDrawerBg.classList.contains('open') || elLevelUp.classList.contains('show') || isRealOcheOpen() || isDailyScorecardOpen() || isChalkerModalOpen() || isGolden44ModalOpen() || isPubModeModalOpen();
  if (state.kevDemoActive) {
    if (elDrawerBg.classList.contains('open') || state.briefingOpen) {
      if (state.kevDemo) state.kevDemo.startedAt += dt * 1000;
    } else {
      tickKevBoardDemo(now);
    }
  }

  // Only enter Oche Ghost attract demo when player explicitly opts in via Pub Ladder -> Attract Demo (OFF by default!)
  if (state.autoGhostEnabled && !state.ghostMode && !state.inTrial && !aimGauge.active && !state.spectator.active && state.stage !== 'LEVEL_9' && !touchAim.active && !pausedByOverlay && now - state.lastPlayerInputAt > 18000) {
    state.ghostMode = true;
    ghostRotIdx = (ghostRotIdx + 1) % GHOST_ROTATION.length;
    state.stage = GHOST_ROTATION[ghostRotIdx];
    updateHudStats();
    setFeedback('Attract Demo resumed — click or tap any 3D bed anytime to take over.', 'cue');
    loadChallenge(nextChallengeForStage(state.stage));
  }

  // Auto-fade Hint-on-Hesitation (Tier 2 + 2.5s Delayed-Hint Retrieval on Auto-Fade): disabled during Pub Trials!
  const prof = currentProfile();
  if (!state.ghostMode && !state.inTrial && !state.dailyRun && state.stage !== 'CALIBRATION' && !state.spectator.active && !pausedByOverlay && !state.busy && state.challenge && !state.hintShown && state.hintMode === 'auto') {
    const id = challengeItemId(state.challenge);
    const tier = mastery.tier(id, state.challenge.speedMs || 3000);
    const delayGate = (state.challenge.delayedHintMs && Number.isFinite(state.challenge.delayedHintMs))
      ? state.challenge.delayedHintMs
      : prof.hintPauseMs;
    if ((tier === 2 || state.challenge.delayedHintMs) && now - state.challengeStartMs > delayGate) {
      applyChallengeHint(true);
    }
  }

  // Live Complexity-Weighted & Adaptive Countdown Timer + Learning Rep Grace Mode!
  if (state.challenge && !state.busy && !pausedByOverlay && !aimGauge.active && !state.spectator.active) {
    const ch = state.challenge;
    const learning = isLearningRep(ch);
    const elapsed = Math.max(0, now - state.challengeStartMs);
    if (learning) {
      // Untimed Learning Rep / Chalk-Talk Intro: soft brass-emerald bar, zero bell penalty!
      const pulse = 0.86 + 0.14 * Math.sin(clockSec * 2.2);
      elTimerFill.style.transform = `scaleX(${pulse.toFixed(3)})`;
      elTimerFill.className = 'timer-fill learn';
      elTimerSec.textContent = ch.isIntroDemo ? 'INTRO' : `LEARN ${(elapsed / 1000).toFixed(0)}s`;
      elTimerSec.className = 'timer-sec learn';
    } else {
      const isMathPhase = ch.missPrompt || ch.kind === 'miss_rule' || ch.kind === 'chalker' || (ch.kind === 'sector_combo' && ch.phase === 'call') || ((ch.kind === 'countdown301' || ch.kind === 'match501') && ch.phase !== 'throw');
      const baseMs = computeComplexityParMs(ch, isMathPhase);
      const chainBonus = (ch.phase === 'chalk_rem' && ch.chalkChainBonusMs) ? ch.chalkChainBonusMs : 0;
      const timerMult = effectiveTimerMult(state.stage);
      const targetMs = baseMs * timerMult * (state.ghostMode ? 1.55 : 1.0) + chainBonus;
      const remMs = Math.max(0, targetMs - elapsed);
      const pct = remMs / targetMs;
      elTimerFill.style.transform = `scaleX(${pct})`;
      elTimerFill.className = 'timer-fill' + (pct < 0.25 ? ' urgent' : pct < 0.5 ? ' warn' : '');
      const adaptSt = state.difficulty === 'adaptive' ? mastery.getAdaptive(state.stage) : null;
      const pbTxt = (adaptSt && adaptSt.pbMs < 90000 && remMs > 0 && window.innerWidth > 900)
        ? ` · PB ${(adaptSt.pbMs / 1000).toFixed(1)}s`
        : '';
      elTimerSec.textContent = remMs <= 0 ? 'OT' : ((remMs / 1000).toFixed(1) + 's' + pbTxt);
      elTimerSec.className = 'timer-sec' + (pct < 0.25 ? ' urgent' : '');
      if (!state.ghostMode && remMs <= 0 && !state.bellChimed) {
        state.bellChimed = true;
        audio.playBell('timeout');
        if (ch.kind === 'chalker') {
          handleChalkerTimeout();
        } else {
          if (!state.hintShown) {
            setFeedback('Bell! Soft overtime — finish the calc to lock it in (Flow bonus paused, press Cue [H] for help).', 'warn');
          }
          trev.onBellTimeout();
        }
      }
    }
  } else if (pausedByOverlay) {
    // True pause: shift challengeStartMs forward by dt so elapsed time freezes cleanly (no free 0.0s timer resets!)
    if (state.challengeStartMs > 0) state.challengeStartMs += dt * 1000;
  } else if (aimGauge.active) {
    state.challengeStartMs = now;
  }

  // Reactive Cinema Lighting + Big-Moment 3D Camera Zoom & Pub Hush (180-Dart / Match 501 Double)!
  const meterNorm = Math.max(0, Math.min(1, ((state.flowBank && state.flowBank.meter) || 0) / 100));
  const flowBoost = Math.max(meterNorm, Math.min(1, (mastery.data.streak || 0) / 8));
  const chNow = state.challenge;
  const is180Dart = Boolean(
    chNow && chNow.kind === 'match501' && Array.isArray(chNow.darts) && chNow.darts.length === 2 &&
    chNow.darts[0] === 'T20' && chNow.darts[1] === 'T20'
  );
  const isMatchDart = Boolean(
    chNow && chNow.kind === 'match501' &&
    chNow.phase === 'throw' && !state.ghostMode && !state.bevMatchVisitActive &&
    chNow.liveRem > 0 && (chNow.liveRem === 50 || (chNow.liveRem <= 40 && chNow.liveRem % 2 === 0))
  );
  const targetTension = (is180Dart || isMatchDart) ? 1.0 : 0.0;
  audio.setTensionHush(targetTension > 0.5 && !state.ghostMode);
  const targetRattled = (state.flowBank && state.flowBank.meter < 20 && !state.ghostMode) ? 0.55 : 0.0;
  const moodAlpha = 1 - Math.exp(-dt * 3.4);
  curTension += (targetTension - curTension) * moodAlpha;
  curRattled += (targetRattled - curRattled) * moodAlpha;

  // Steady mood-driven PubPMREM tungsten glow + Whole-Room Zone Surge pulse
  state.zoneFlash = Math.max(0, (state.zoneFlash || 0) - dt * 0.85);
  const zSurge = state.zoneFlash || 0;
  const flicker = 1 + Math.sin(clockSec * 1.3) * 0.003;
  lightingRig.updateDynamic({ flowBoost, curTension, zSurge, flicker, clockSec });
  postMat.uniforms.uFlowBoost.value = Math.min(1.45, flowBoost + zSurge * 0.55);
  postMat.uniforms.uTension.value = curTension;
  postMat.uniforms.uRattled.value = curRattled;
  postMat.uniforms.uTime.value = clockSec;

  // Live Match-Dart Lub-Dub Heartbeat Tunnel-Vision Pulse + Deep Breath Calm Relief Flash!
  const activeNerves = aimGauge.active && aimGauge.nerves && aimGauge.nerves.active && !aimGauge.nerves.calmed;
  let nervePulseVal = 0;
  if (activeNerves) {
    const beatPeriod = 60 / Math.max(60, aimGauge.nerves.bpm || 96);
    const beatFrac = ((state.nerveBeatAcc || 0) % beatPeriod) / beatPeriod;
    const lub = Math.exp(-Math.pow((beatFrac - 0.08) / 0.065, 2));
    const dub = Math.exp(-Math.pow((beatFrac - 0.24) / 0.075, 2)) * 0.72;
    nervePulseVal = (0.30 + 0.70 * Math.max(lub, dub)) * (0.65 + 0.35 * (aimGauge.nerves.level || 0.7));
  }
  state.calmFlash = Math.max(0, (state.calmFlash || 0) - dt * 1.45);
  postMat.uniforms.uNervePulse.value += (nervePulseVal - postMat.uniforms.uNervePulse.value) * (1 - Math.exp(-dt * 12));
  postMat.uniforms.uNerveCalm.value = state.calmFlash;

  // Gently pulse highlighted target beds on the 3D board so cues read effortlessly
  for (const ch of overlayGroup.children) {
    if (ch.userData && ch.userData.pulse && ch.material) {
      ch.material.opacity = ch.userData.baseOp * (0.78 + 0.24 * Math.sin(clockSec * 4.5));
    }
  }

  // Gentle oche camera breathing, Nervous Heartbeat Sway, Big-Moment 180/Match-Dart zoom & subtle dart-impact kick
  cameraKick *= Math.exp(-dt * 12);
  const targetCam = BASE_CAM.clone();
  const targetLook = BASE_LOOK.clone();
  const swayMult = activeNerves ? 1.55 : (aimGauge.active && aimGauge.nerves && aimGauge.nerves.calmed ? 0.35 : 1.0);
  targetCam.x += Math.sin(clockSec * 0.42) * 0.07 * swayMult + (activeNerves ? Math.sin(clockSec * 11.4) * 0.016 : 0);
  targetCam.y += Math.cos(clockSec * 0.55) * 0.045 * swayMult + (activeNerves ? Math.sin(clockSec * 3.1) * 0.048 : 0) - cameraKick;
  // Big-Moment Camera Zoom: smoothly lean in toward T20 (on 180-Dart) or winning Double/Bull (on Match Dart)!
  if (curTension > 0.02 && camera.aspect >= 0.95) {
    const focusCode = is180Dart
      ? 'T20'
      : (aimGauge.active && aimGauge.aimedBed)
        ? aimGauge.aimedBed.code
        : (chNow && chNow.liveRem === 50) ? 'BULL'
        : (chNow && chNow.liveRem > 0 && chNow.liveRem <= 40 && chNow.liveRem % 2 === 0) ? ('D' + (chNow.liveRem / 2))
        : null;
    const focusPt = focusCode ? bedToXY(focusCode) : { x: 0, y: 0.2 };
    targetCam.z -= curTension * 1.45;
    targetCam.x += focusPt.x * curTension * 0.26;
    targetCam.y += focusPt.y * curTension * 0.22;
    targetLook.x += focusPt.x * curTension * 0.34;
    targetLook.y += focusPt.y * curTension * 0.30;
  }
  const desiredFov = 37 - curTension * 4.2;
  if (Math.abs(camera.fov - desiredFov) > 0.02) {
    camera.fov += (desiredFov - camera.fov) * (1 - Math.exp(-dt * 4.2));
    camera.updateProjectionMatrix();
  }
  // Slightly lean toward right slate chalkboard during Marking / Chalking phases on wide screens
  const isChalking = state.challenge && (
    state.challenge.kind === 'marking' ||
    ((state.challenge.kind === 'countdown301' || state.challenge.kind === 'match501') && state.challenge.phase !== 'throw')
  );
  if (camera.aspect >= 0.95 && isChalking) {
    targetCam.x += 0.08;
    targetCam.z -= 0.14;
  }
  // Exact Dynamic 3D Board Window Solver on mobile portrait: frames the dartboard dead-center inside the real open gap [topPx, bottomPx]
  // between the unified 1-Bar Broadcast Header and whatever bottom deck (Oche Pad / Pub Till / Coach Card) is currently visible!
  const isPortraitWindow = !document.body.classList.contains('phone-landscape') && (window.innerWidth <= 780 || camera.aspect < 0.95);
  if (isPortraitWindow) {
    const winKey = `${window.innerWidth}x${window.innerHeight}:${aimGauge.active ? 1 : 0}:${elNumpad.classList.contains('visible') ? 1 : 0}:${state.tutorialActive ? 1 : 0}:${state.kevDemoActive ? 1 : 0}:${elLandscapeTip && elLandscapeTip.classList.contains('show') ? 1 : 0}`;
    if (!state._pWin || state._pWin.key !== winKey || (now - state._pWin.at) > 180) {
      const w = window.innerWidth;
      const h = Math.max(1, window.innerHeight);
      const topRect = elHudTop ? elHudTop.getBoundingClientRect() : null;
      const topPx = topRect ? Math.min(h * 0.44, Math.max(48, topRect.bottom + 6)) : 108;
      let bottomPx = h - 18;
      let deckH = 0;
      if (aimGauge.active && elAimPanel) {
        const r = elAimPanel.getBoundingClientRect();
        if (r.height > 20) { bottomPx = r.top - 6; deckH = h - r.top + 8; }
      } else if (elNumpad && elNumpad.classList.contains('visible')) {
        const r = elNumpad.getBoundingClientRect();
        if (r.height > 20) { bottomPx = r.top - 6; deckH = h - r.top + 8; }
      } else if (trev && trev.elDock && trev.elBubble && !trev.elBubble.classList.contains('hidden')) {
        const r = trev.elDock.getBoundingClientRect();
        if (r.height > 20) bottomPx = Math.min(bottomPx, r.top - 6);
      } else {
        bottomPx = h - 56;
      }
      if (deckH > 0) {
        document.documentElement.style.setProperty('--m-deck-h', `${Math.round(deckH)}px`);
      }
      const availH = Math.max(160, bottomPx - topPx);
      const availW = w * 0.94;
      const tanHalf = Math.tan(THREE.MathUtils.degToRad((camera.fov || 37) * 0.5));
      const R_BOARD = 2.26;
      const zForH = R_BOARD / Math.max(0.08, tanHalf * (availH / h) * 0.94);
      const zForW = R_BOARD / Math.max(0.08, tanHalf * Math.max(0.35, camera.aspect) * (availW / w));
      const zSolved = Math.max(11.8, Math.min(23.5, Math.max(zForH, zForW)));
      const midFrac = ((topPx + bottomPx) * 0.5) / h;
      const shiftY = (midFrac - 0.5) * 2 * zSolved * tanHalf;
      state._pWin = { key: winKey, at: now, z: zSolved, y: shiftY };
    }
    targetCam.z = state._pWin.z;
    targetCam.y = state._pWin.y + (Math.cos(clockSec * 0.55) * 0.035 * swayMult) - cameraKick;
    targetLook.y = state._pWin.y;
  }
  const camAlpha = 1 - Math.exp(-dt * 4.5);
  curCamPos.lerp(targetCam, camAlpha);
  curLookAt.lerp(targetLook, camAlpha);
  camera.position.copy(curCamPos);
  camera.lookAt(curLookAt);
  postMat.uniforms.uFocusDepth.value = camera.position.z;

  // Drift chalk dust motes in the warm lamp beam
  const dArr = dustGeo.attributes.position.array;
  for (let i = 0; i < DUST_COUNT; i++) {
    const v = dustVel[i];
    dArr[i * 3]     += (v.vx + Math.sin(clockSec * 0.7 + v.ph) * 0.025) * dt;
    dArr[i * 3 + 1] += v.vy * dt;
    if (dArr[i * 3 + 1] > 2.8) {
      dArr[i * 3 + 1] = -2.6;
      dArr[i * 3] = (Math.random() - 0.5) * 6.2;
    }
  }
  dustGeo.attributes.position.needsUpdate = true;

  // Update impact chalk/spark bursts
  for (let i = bursts.length - 1; i >= 0; i--) {
    const b = bursts[i];
    b.age += dt;
    if (b.age >= b.life) {
      scene.remove(b.pts); b.pts.geometry.dispose(); b.pts.material.dispose();
      bursts.splice(i, 1); continue;
    }
    const arr = b.pts.geometry.attributes.position.array;
    for (let k = 0; k < b.vels.length; k++) {
      b.vels[k].vy -= 2.2 * dt;
      arr[k * 3]     += b.vels[k].vx * dt;
      arr[k * 3 + 1] += b.vels[k].vy * dt;
      arr[k * 3 + 2] += b.vels[k].vz * dt;
    }
    b.pts.geometry.attributes.position.needsUpdate = true;
    b.pts.material.opacity = 0.85 * (1 - b.age / b.life);
  }

  // Update expanding 3D brass/emerald hit shockwaves
  for (let i = shockwaves.length - 1; i >= 0; i--) {
    const sw = shockwaves[i];
    sw.age += dt;
    if (sw.age >= sw.life) {
      scene.remove(sw.mesh); sw.mesh.geometry.dispose(); sw.mesh.material.dispose();
      shockwaves.splice(i, 1); continue;
    }
    const u = sw.age / sw.life;
    const ease = 1 - Math.pow(1 - u, 3);
    sw.mesh.scale.setScalar(1 + ease * (sw.maxScale - 1));
    sw.mesh.material.opacity = 0.88 * (1 - u);
  }

  if (hitstopTimer > 0) {
    hitstopTimer = Math.max(0, hitstopTimer - dt);
  } else {
    updateAimGauge(dt);
    updateDarts(dt);
    tickGhost(dt);
  }

  if (postProcessReady && postRT) {
    // Pass 1: Render 3D scene to DPR-aware target with DepthTexture
    renderer.setRenderTarget(postRT);
    if (!postRTVerified) {
      postRTVerified = true;
      const gl = renderer.getContext();
      if (gl && typeof gl.checkFramebufferStatus === 'function' && gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) {
        postProcessReady = false;
        renderer.setRenderTarget(null);
        try { postRT.dispose(); } catch (_) {}
        postRT = null;
        renderer.render(scene, camera);
        return;
      }
    }
    renderer.render(scene, camera);
    if (window.__OCHE_PERF__ && window.__OCHE_PERF__.frames % 15 === 0) {
      window.__OCHE_PERF__.drawCalls = renderer.info.render.calls + 1; // +1 post-process quad
      window.__OCHE_PERF__.triangles = renderer.info.render.triangles + 2;
    }

    // Pass 2: Full-screen depth tilt-shift + subtle Bayer dither + vignette + film grain
    renderer.setRenderTarget(null);
    renderer.render(postScene, postCam);
  } else {
    renderer.setRenderTarget(null);
    renderer.render(scene, camera);
    if (window.__OCHE_PERF__ && window.__OCHE_PERF__.frames % 15 === 0) {
      window.__OCHE_PERF__.drawCalls = renderer.info.render.calls;
      window.__OCHE_PERF__.triangles = renderer.info.render.triangles;
    }
  }
}

requestAnimationFrame(animate);

// Localhost-only QA hook to force a real WEBGL_lose_context + Canvas2D surface wipe + restore cycle in automated Chrome testing
if ((location.hostname === 'localhost' || location.hostname === '127.0.0.1') && new URLSearchParams(location.search).get('qa_test_context_loss') === '1') {
  setTimeout(() => {
    const gl = renderer.getContext();
    const ext = gl && gl.getExtension('WEBGL_lose_context');
    if (ext) {
      // Simulate Android Chrome wiping GPU-backed 2D canvases AND losing WebGL context simultaneously!
      const bCtx = getSafe2DContext(boardTex.image);
      if (bCtx) bCtx.clearRect(0, 0, boardTex.image.width, boardTex.image.height);
      const pCtx = getSafe2DContext(plaqueCanvas);
      if (pCtx) pCtx.clearRect(0, 0, plaqueCanvas.width, plaqueCanvas.height);
      ext.loseContext();
      setTimeout(() => { ext.restoreContext(); }, 450);
    }
  }, 700);
}

// Part 2B: Offline PWA Service Worker registration & native Install prompt hook
window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();
  state.pwaInstallPrompt = e;
  if (elDrawerBg && elDrawerBg.classList.contains('open')) renderDrawer();
});
window.addEventListener('appinstalled', () => {
  state.pwaInstallPrompt = null;
  setFeedback('📲 OCHE LIGHT installed to Home Screen — offline pub play ready!', 'ok');
  if (elDrawerBg && elDrawerBg.classList.contains('open')) renderDrawer();
});
if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1')) {
  const registerOcheSw = () => {
    navigator.serviceWorker.register('./sw.js', { scope: './', updateViaCache: 'none' })
      .then((reg) => {
        state.pwaSwReady = true;
        if (reg && typeof reg.update === 'function') reg.update().catch(() => {});
        if (elDrawerBg && elDrawerBg.classList.contains('open')) renderDrawer();
      })
      .catch(() => {});
  };
  if (document.readyState === 'complete') registerOcheSw();
  else window.addEventListener('load', registerOcheSw);
}

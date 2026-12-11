# Oche Light — Source & Render Rules (`src/`)

## Architecture Boundaries
- **Pure DOM-free core (`src/engine.mjs`, `src/bots.mjs`):** Keep darts geometry, bed conversion, 360° aiming/scatter physics (`sampleAimWave`, `sampleDartGrouping`, `computeOcheThumbSteer`, `computeOcheDispersionRadius`, `getDoubleMarkerBias`, `evaluateBedLie`), checkout tables (`BOGEY_NUMBERS`, `G44_BY_SCORE`, `TON_PLUS_ITEMS`, `audit501Decision`), Flow/Bev Bank rules, and pub rival AI 100% DOM-free so Node simulators (`sim/smoke-check.mjs`, `sim/run-matches.mjs`, `sim/run-human-sim.mjs`) import them directly.
- **Read targeted ranges:** `src/main.mjs` (~800 KB) and `src/engine.mjs` (~380 KB) are large — search with grep/line ranges rather than loading full files into context.
- **Unified native ESM cache-buster:** Every relative `import ... from './...?v=N'` inside `src/` MUST match `index.html` and `sw.js`. Never add un-versioned relative imports.
- **Backward-compatible saves (`src/game/mastery.mjs`):** Never break existing `oche_light_mastery_v1` `localStorage` saves; add explicit idempotent migrations for new fields or defaults.

## UI, Mobile & Brand Purity (`src/main.mjs`, `src/ui/`, `assets/oche.css`)
- **Brand purity:** Zero external creator, game, academic, or TTS model names in non-comment UI strings or copy (`sim/smoke-check.mjs` blocks them).
- **Mobile-first visibility & touch floor:**
  - Preserve the 1-Bar Portrait Broadcast Header, Dynamic 3D Board Window Solver (`state._pWin`), `44×44px` Collapsible Coach Avatar Chip, 5-Tab Bottom Pub Hub (`#drawer-m-nav`), and Mobile Story Deck (`scroll-snap-type: x mandatory`).
  - Maintain `>= 36–46px` touch targets, `0px` horizontal overflow across `390×844`, `375×667`, and `844×390`, and readable `13.5–16px` mobile tutorial/briefing copy.
  - Keep Left-Handed ergonomics (`body.left-handed`) mirrored cleanly across the Oche rail, foreground 3D hand dart, and Coach Avatar Chip.
- **Audio bus hygiene (`src/audio/mix.mjs`, `src/audio/voices.mjs`):** Keep the vocal bus dry (never re-introduce mono comb-filter slapback delay), preserve the `900ms` same-`clipId` active-playback debounce (bypassed on explicit `{ forceReplay: true }`), and keep `18ms` CoreAudio onset scheduling.

## 3D Visuals & Performance (`src/render/`, `src/main.mjs`)
- **Locked Visual Bible:** Follow `docs/design/PUB_BIBLE.md` and `main-ref/OCHE_HERO.png`. Keep even board illumination from `D20` to `D3` across all 4 Venue Moods (`East End Boozer`, `Sunday Local`, `County League Night`, `Ally Pally Finals`).
- **Hard 3D gates:**
  - Zero dart/wire shadows on the board (`castShadow = false`, `boardFace.receiveShadow = false`).
  - Stay at or below **`55` draw calls** (currently `20–34`); merge static cabinet/brass/wood parts via `mergeStaticGeometries()` in `src/render/geometry.mjs`.
  - Dispose dynamic CanvasTextures/geometries/materials cleanly in `clearGroup()` (including 3D dart hit pin badges).
  - Keep mobile WebGL power-of-two texture safety and FBO recovery intact.
  - Inspect your own 3D changes visually via live Chrome screenshot + `read_file` before reporting done.

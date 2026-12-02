# OCHE LIGHT — Project Status & Round Tracker

- **Active Branch:** `exp/v2-stage1-research-design` (branched cleanly off `exp/phase18-voices-and-touch-ux` `8297eba`; `main` untouched at `1389a13`)
- **Current Stage:** Step 3 (Zero-Build Modular Split + Perf Telemetry) **COMPLETE** → Starting **Step 4: Stage 1 Build Round 1**
- **Zero-Build Sync:** `index.html === oche_light.html` (`414` lines) + `assets/oche.css` (`1,929` lines) + `11` native ES modules under `src/` (`0` bundler, `0` build step)

## Roadmap Checkpoints
- [x] **Step 0:** Refresh `AGENTS.md` for real 10-level, 240-clip, Flow/Bev Bank architecture
- [x] **Step 1:** **Research Gate 1** (`docs/research/PROGRESSION_AND_FLOW.md`, `THROW_FEEL_AND_AUDIO.md`, `INTERNAL_FRICTION_AUDIT.md`)
- [x] **Step 2:** **Design Lock** (`docs/design/GAME_DESIGN.md` + `tools/audiocheck.mjs` + `sim/run-flow-baseline.mjs`)
- [x] **Step 3:** **Zero-Build Modular Split + Perf Telemetry** (`assets/oche.css`, `src/game/config.mjs`, `src/game/mastery.mjs`, `src/audio/mix.mjs`, `src/audio/voices.mjs`, `src/render/textures.mjs`, `src/render/dart-rig.mjs`, `src/ui/trev-portrait.mjs`, `src/ui/cast.mjs`, `src/main.mjs`, `body[data-oche-perf]`)
- [ ] **Step 4:** **Stage 1 Build → Critic Rounds** (Basics Training + Method + Match Night `301`/`301 DI`/`501`, 5-Rival Wall with visible Bot Flow, Unlockable `Bob's 27`/`Catch 40`/`121`, Flow/Bev tuning, Player-Facing HUD Declutter, Throw Feel & `-16 LUFS` Audio Mix)
- [ ] **Step 5:** **Research Gate 2 + Locked Reference Tree** (`main-ref/OCHE_HERO.png` → ~18 locked venue/cast/material refs)
- [ ] **Step 6:** **Stage 2 Parallel Build → 5-Critic Rounds** (Art Direction, PMREM/PBR Lighting, 4 Venue Moods, 4-Expression Cast & 60fps Lock)

## Baseline Metrics (Measured 2026-12-02 — Pre-Stage-1)
- `sim/smoke-check.mjs`: **PASS** (`index.html === oche_light.html`, `11` ES modules V8-checked, `183` named import edges verified, `240` MP3 clips / `330` wired refs)
- `sim/run-matches.mjs --legs 80`: **PASS** (`1,200` matches in `31ms`, `42.5%–64.1%` 5-bot win spread, `0%` core D1 slogs)
- **Live Browser Perf Baseline (`body[data-oche-perf]`):**
  - Desktop `1440×900`: **`75.2 FPS`**, `p50: 13.3ms`, `p95: 13.8–14.2ms`, `0` console/page/HTTP errors
  - Mobile `390×844`: **`75.2 FPS`**, `p50: 13.3ms`, `p95: 14.2ms`, `0` console/page/HTTP errors
- `sim/run-flow-baseline.mjs` (`sim/stage1-flow-baseline.json`):
  - `fast_025`: Sharp@2, Zone@3, Bev1@4, Bev2@8
  - `steady_055`: Sharp@2, Zone@4, Bev1@5, Bev2@9
  - `slow_085`: Sharp@3, Zone@5, Bev1@5, Bev2@9
- `tools/audiocheck.mjs` (240 MP3 clips, gate `[-18.5, -13.5] LUFS`, `<= -0.9 dBTP`):
  - **75/240 PASS** (`165` fail) | mean `-19.04 LUFS` (spread `8.9 dB`) | max peak `+0.3 dBTP` (`46` peak violations)

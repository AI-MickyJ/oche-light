# OCHE LIGHT — Project Status & Round Tracker

- **Active Branch:** `exp/v2-stage1-research-design` (branched cleanly off `exp/phase18-voices-and-touch-ux` `8297eba`; `main` untouched at `1389a13`)
- **Current Stage:** Step 2 (Design Lock) **COMPLETE** → Starting Step 3 (Zero-Build Modular Split + Automated Critic Tools)
- **Zero-Build Sync:** `index.html === oche_light.html` (`16,145` lines — about to decompose into native ES modules under `src/`)

## Roadmap Checkpoints
- [x] **Step 0:** Refresh `AGENTS.md` for real 10-level, 240-clip, Flow/Bev Bank architecture
- [x] **Step 1:** **Research Gate 1** (`docs/research/PROGRESSION_AND_FLOW.md`, `THROW_FEEL_AND_AUDIO.md`, `INTERNAL_FRICTION_AUDIT.md`)
- [x] **Step 2:** **Design Lock** (`docs/design/GAME_DESIGN.md` + `tools/audiocheck.mjs` + `sim/run-flow-baseline.mjs` + `sim/stage1-flow-baseline.json`)
- [ ] **Step 3:** **Zero-Build Modular Split + Automated Critics** (`src/audio/*`, `src/render/*`, `src/ui/*`, `src/main.mjs`, `tools/perfcheck.mjs`, `tools/playcheck.mjs`)
- [ ] **Step 4:** **Stage 1 Parallel Build → Critic Rounds** (Basics Training + Method + Match Night `301`/`301 DI`/`501`, 5-Rival Wall with visible Bot Flow, Unlockable `Bob's 27`/`Catch 40`/`121`, Flow/Bev tuning, Player-Facing HUD Declutter, Throw Feel & `-16 LUFS` Audio Mix)
- [ ] **Step 5:** **Research Gate 2 + Locked Reference Tree** (`main-ref/OCHE_HERO.png` → ~18 locked venue/cast/material refs)
- [ ] **Step 6:** **Stage 2 Parallel Build → 5-Critic Rounds** (Art Direction, PMREM/PBR Lighting, 4 Venue Moods, 4-Expression Cast & 60fps Lock)

## Baseline Metrics (Measured 2026-12-02 — Pre-Stage-1)
- `sim/smoke-check.mjs`: **PASS** (`93` engine exports, `240` MP3 clips / `278` wired refs, `19` interactive Kev demos)
- `sim/run-matches.mjs --legs 80`: **PASS** (`1,200` matches in `34ms`, `42.5%–64.1%` 5-bot win spread, `0%` core D1 slogs)
- `sim/run-flow-baseline.mjs` (`sim/stage1-flow-baseline.json`):
  - `fast_025`: Sharp@2, Zone@3, Bev1@4, Bev2@8
  - `steady_055`: Sharp@2, Zone@4, Bev1@5, Bev2@9
  - `slow_085`: Sharp@3, Zone@5, Bev1@5, Bev2@9 *(needs stronger speed separation!)*
- `tools/audiocheck.mjs` (240 MP3 clips, gate `[-18.5, -13.5] LUFS`, `<= -0.9 dBTP`):
  - **75/240 PASS** (`165` fail) | mean `-19.04 LUFS` (range `-24.3..-15.4`, **spread `8.9 dB`**) | max peak **`+0.3 dBTP`** (`46` peak violations)
  - Target after Stage 1 normalization: **`240/240 PASS`**, mean `-16.0 ± 0.8 LUFS`, `0` peak violations!

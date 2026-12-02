# OCHE LIGHT — Project Status & Round Tracker

- **Active Branch:** `exp/v2-stage1-3-fun-and-pedagogy` (branched cleanly off `main` `a4481f9`; `main` untouched at `origin/main`)
- **Current Stage:** **Stage 1.3 (Levels 3–8 Step-by-Step Pedagogy, Throw↔Count Beat, Mid-Career `301` Payoffs, Whole-Room Zone Surge & Pub Speedometer) COMPLETE & VERIFIED** → Ready for User Playtest / Merge, then **Stage 2 (Research Gate 2 + Locked Art & Lighting Overhaul)**
- **Zero-Build Sync:** `index.html === oche_light.html` (`414` lines) + `assets/oche.css` + `11` native ES modules under `src/` (`?v=24` unified, `0` build step)

## Roadmap Checkpoints
- [x] **Step 0:** Refresh `AGENTS.md` for real 10-level, 255-clip, Flow/Bev Bank architecture
- [x] **Step 1:** **Research Gate 1** (`docs/research/PROGRESSION_AND_FLOW.md`, `THROW_FEEL_AND_AUDIO.md`, `INTERNAL_FRICTION_AUDIT.md`)
- [x] **Step 2:** **Design Lock** (`docs/design/GAME_DESIGN.md` + `tools/audiocheck.mjs` + `sim/run-flow-baseline.mjs`)
- [x] **Step 3:** **Zero-Build Modular Split + Perf Telemetry** (`assets/oche.css`, `11` ES modules under `src/`, `body[data-oche-perf]`)
- [x] **Step 4:** **Stage 1 + 1.1 + 1.2 + 1.3 Complete & Verified** (`docs/reviews/stage1-rounds.md` — ALL Critics GREEN!)
  - Audio: `255/255 PASS` (`-16.48 LUFS` mean, `2.3 dB` spread, `-1.2 dBTP` max, `0` peak violations) + Zone Surge & Stumper Conquered fanfare
  - Progression: 3-Chapter Career (`Basics Training L0–L2`, `Counting & Checkout Method L3–L8`, `Match Night`), Golden Rule zero-dev-plumbing UI, dedicated `Settings` tab & Mid-Career `301`/`301 DI`/`501` payoffs after Levels 4–7 Trials
  - Pedagogy (`L3–L8`): Unified step-by-step sub-stage scaffolding with auto-wrapped framed `chalkSteps` cards on the Left Welsh Slate + **15 spoken Kev step-up announcements** (`12` new clips in Stage 1.3) + active **Throw 3 & Call It** beat on Level 3 Pip 6
  - Match Night: `301` | `301 Double In` | `501` + East End 5-Rival Pub Wall with visible Bot Accuracy & Bot Flow States + `9` unlockable 3D Dart Sets
  - Unlockable Classic Challenges: `Bob's 27` (L1★), `Catch 40` (L6★), `121 Climb` (L7★) playable live on the 3D board
  - Flow, Speedometer & Feel: Whole-room Zone Surge (`body.in-zone` brass glow + tungsten lamp/dust pulse + pint-clink chord), `⚡ INSTANT!` / `✦ SHARP!` speed callouts, **Pub Speedometer** (`PRO OCHE PACE` / `PUB LEAGUE PACE` / `LOCAL REGULAR`) & **`🏆 STUMPER CONQUERED!`** tracking
- [ ] **Step 5:** **Research Gate 2 + Locked Reference Tree** (`main-ref/OCHE_HERO.png` → ~18 locked venue/cast/material refs)
- [ ] **Step 6:** **Stage 2 Parallel Build → 5-Critic Rounds** (Art Direction, PMREM/PBR Lighting, 4 Venue Moods, 4-Expression Cast & 60fps Lock)

## Verified Latest Metrics (`?v=24`)
- **Stage 1.3 Fun & Pedagogy Pass (`exp/v2-stage1-3-fun-and-pedagogy`, `?v=24`):**
  - **Unified Levels 3–8 Step-Up Scaffolding & Framed Chalk Cards (`src/main.mjs`, `src/engine.mjs`, `src/game/config.mjs`):**
    - Level 3: adds active **`YOUR DARTS · THROW 3 & CALL IT!`** beat on Pip 6 (`kev_l3_step_throw.mp3`) right before the final full-visit sprint.
    - Level 4: adds Kev spoken transitions into Act 2 (`kev_l4_step_throw.mp3`) & Act 3 (`kev_l4_step_flow.mp3`).
    - Level 5: adds framed `chalkSteps` for Below-60 formulas + Kev transitions into 50 Playbook/Wedges (`kev_l5_step_playbook.mp3`) & All Doubles (`kev_l5_step_all.mp3`).
    - Level 6: cleanly separates **Part 1A Rule of 25 (60s FDIs)** → **Part 1B 5 Red Outlaws (`73/81/83/86/93`)** (`kev_l6_step_reds.mp3`) → **Part 2 Rules 30 & 35** (`kev_l6_step_3035.mp3`) → **Part 3 Full Golden 44** (`kev_l6_step_full.mp3`) with framed `chalkSteps`.
    - Level 7: cleanly separates **Part 1 Miss Rule** → **Part 2 `+40/+43` Bridges** (`kev_l7_step_bridges.mp3`) → **Part 3 Two-`T19` (`−14`) & Big Fish** (`kev_l7_step_two19.mp3`) with framed `chalkSteps`.
    - Level 8: adds framed `chalkSteps` across `sods`, `board_audit`, and `bogey` + Kev transitions (`kev_l8_step_audit.mp3`, `kev_l8_step_bogey.mp3`), with smart auto-fit 2-line wrapping in `renderLeftSlate` so zero lines ever clip.
  - **Mid-Career Real Match Payoffs (`launchQuickMatch` in `finishLevelTrial`):** Passing Level 4 Trial offers **`🎯 Play Your First 301 vs Big Dave!`**, Level 5 offers **`301 Double In vs Big Dave`**, Level 6 offers **`301 DI vs Steady Eddie`**, Level 7 offers **`501 vs Nervy Nigel`**.
  - **Whole-Room Zone Surge, Pub Speedometer & Stumper Conquered (`src/game/mastery.mjs`, `src/audio/mix.mjs`, `src/main.mjs`, `assets/oche.css`):** Added `getPubPaceGrade`, `conqueredStumper` tracking (`+25 XP` + `playStumperConquered()` fanfare), live Pub Pace rating on Right Progress Slate & Trial Debrief Slate, and whole-room Zone lighting/audio/HUD surge (`playZoneSurge()`, `state.zoneFlash`, `body.in-zone`).
- `node sim/smoke-check.mjs`: **PASS** (`11` ES modules, `202` named local imports, unified `?v=24`, **255 MP3 clips / 346 wired refs**, all Stage 1.3 assertions green)
- `node tools/audiocheck.mjs --strict`: **PASS** (**`255/255`**, `-16.48 LUFS` mean, `2.3 dB` spread, `-1.2 dBTP` max, `0` peak violations)
- `node sim/run-matches.mjs --legs 40`: **PASS** (`1,000` matches across `501`, `301`, `301 Double In` in `32ms`, `0%` D1 slogs in 501/301)
- Live Browser Play + Perf Critic (`1440×900`): **PASS** (`75.2 FPS`, `p95: 14.1–14.4ms`, `0` console/page/HTTP errors across Levels 3, 5, 6, 7 & 8; verified `final_step_550.png`)

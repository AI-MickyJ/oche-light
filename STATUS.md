# OCHE LIGHT — Project Status & Round Tracker

- **Active Branch:** `exp/v2-stage1-2-dart-readability` (branched cleanly off `main` `e1e4b78`; `main` untouched at `origin/main`)
- **Current Stage:** **Stage 1.2 (Stacked-Dart Readability + Level 3 Step-Up Announcements) COMPLETE & VERIFIED** → Ready for User Playtest / Merge, then **Stage 2 (Research Gate 2 + Locked Art & Lighting Overhaul)**
- **Zero-Build Sync:** `index.html === oche_light.html` (`414` lines) + `assets/oche.css` + `11` native ES modules under `src/` (`?v=23` unified, `0` build step)

## Roadmap Checkpoints
- [x] **Step 0:** Refresh `AGENTS.md` for real 10-level, 240-clip, Flow/Bev Bank architecture
- [x] **Step 1:** **Research Gate 1** (`docs/research/PROGRESSION_AND_FLOW.md`, `THROW_FEEL_AND_AUDIO.md`, `INTERNAL_FRICTION_AUDIT.md`)
- [x] **Step 2:** **Design Lock** (`docs/design/GAME_DESIGN.md` + `tools/audiocheck.mjs` + `sim/run-flow-baseline.mjs`)
- [x] **Step 3:** **Zero-Build Modular Split + Perf Telemetry** (`assets/oche.css`, `11` ES modules under `src/`, `body[data-oche-perf]`)
- [x] **Step 4:** **Stage 1 Parallel Build → 2 Critic Rounds** (`docs/reviews/stage1-rounds.md` — ALL Critics GREEN!)
  - Audio: `243/243 PASS` (`-16.44 LUFS` mean, `1.4 dB` spread, `-1.6 dBTP` max, `0` peak violations) + harmonic streak/Flow chimes
  - Progression: 3-Chapter Career (`Basics Training L0–L2`, `Counting & Checkout Method L3–L8`, `Match Night`), Golden Rule zero-dev-plumbing UI & dedicated `Settings` tab
  - Match Night: `301` | `301 Double In` | `501` + East End 5-Rival Pub Wall with visible Bot Accuracy & Bot Flow States + `9` unlockable 3D Dart Sets
  - Unlockable Classic Challenges: `Bob's 27` (L1★), `Catch 40` (L6★), `121 Climb` (L7★) playable live on the 3D board
  - Flow & Feel: Speed-separated Flow charging, 1-Dart Zone Grace, `🔥 SAVED IT!` clutch recovery, Bev usable in Pub Trials, Beat-1 dart flight stability, 200ms tip-pivot tail whip, elastic bounce-outs & 38ms clutch hitstop
- [ ] **Step 5:** **Research Gate 2 + Locked Reference Tree** (`main-ref/OCHE_HERO.png` → ~18 locked venue/cast/material refs)
- [ ] **Step 6:** **Stage 2 Parallel Build → 5-Critic Rounds** (Art Direction, PMREM/PBR Lighting, 4 Venue Moods, 4-Expression Cast & 60fps Lock)

## Verified Latest Metrics (`docs/reviews/stage1-rounds.md`)
- **Stage 1.1 Playtest Polish (Bev East End Cockney + Level 3/4 Multi-Part Chalkboard, `?v=22`):**
  - Re-rendered all `27` Bev clips from genuine East London (Newham/Stratford) Cockney oral-history reference (zero Aussie drift) + `4` updated Kev Level 3 & Level 4 chalkboard voiceovers, mastered via EBU R128.
  - Rebuilt Level 3 into 3 explicit stages (2-Dart Anchor Pairs → 3 Darts 2-Step Anchor + 3rd → Full 3-Dart Visits + explicit `MISS (0)`) plus Kev's 4-beat chalkboard demo & 3-part interactive test (`76` → `83` → `77`).
  - Rebuilt Level 4 around the **3-Part Bridge-to-100 Chalkboard Subtraction** (`217 − 63`: Part 1 `100 − 63 = 37` carry-over → Part 2 `217 − 100 = 117` → Part 3 `117 + 37 = 154`), with framed hand-chalked step cards live on the Left Welsh Slate and dedicated `kev_tip_roundhop` demo (`37` → `124` → `161`).
- **Stage 1.2 Playtest Polish (Stacked-Dart Readability + Level 3 Step-Up Announcements, `?v=23`):**
  - **3-Layer Stacked-Dart Readability (`2× T19 + D19`, `3× T20`, etc.):**
    1. Physical V-cluster dart fanning (`layoutVisitDartCoords` in `src/engine.mjs` + opposing `yawBias` in `src/render/dart-rig.mjs`) spreads 2 or 3 same-bed darts cleanly across the bed arc (`±0.072 rad` / `±0.088 rad`) and tilts their flights apart so no dart hides behind another.
    2. Persistent brass-framed 3D board cluster badges (`2× T19`, `3× T20`) floating beside same-bed clusters on `dartBadgeGroup` (persists across `[Tab]`/`Cue` toggles).
    3. Zero-spoiler top-bar Landed Dart Pill Strip (`#visit-dart-pills` inside `.prompt-plate`) listing exact landed bed codes (`3 DARTS: ① T19 · ② T19 · ③ D19 [2× T19]`, gold anchor vs blue odd-dart chips, crimson `MISS (0)`) across Level 3, Level 4, and Level 9.
  - **Level 3 Explicit Step-Up Announcements (`src/main.mjs` + 3 new Kev MP3s):** Splits Act 1 cleanly into **Part 1A (Treble + Single pairs)** → **Part 1B (Two-Treble combos)** with Kev spoken announcement (`kev_l3_step_2t.mp3`: *"Nice one on Treble + Single pairs! Now let's try Two-Treble combos..."*) → **Part 2 (All 3 Darts · Anchor + 3rd)** (`kev_l3_step_3d.mp3`) → **Part 3 (Full 3-Dart Visits)** (`kev_l3_step_full.mp3`).
- `node sim/smoke-check.mjs`: **PASS** (`11` ES modules, `201` named local imports, unified `?v=23`, cluster separation/wire-bounds/yawBias & DOM guards verified)
- `node tools/audiocheck.mjs --strict`: **PASS** (`243/243`, `-16.44 LUFS` mean, `1.4 dB` spread, `-1.6 dBTP` max, `0` clipping)
- `node sim/run-matches.mjs --legs 40`: **PASS** (`1,000` matches across `501`, `301`, `301 Double In` in `35ms`, `0%` core D1 slogs)
- Live Browser Play + Perf Critic (`1440×900`): **PASS** (`75.2 FPS`, `p95: 14.3ms`, `0` console/page/HTTP errors across Part 1A → Part 1B Kev step-up → Part 2 Kev step-up & `#visit-dart-pills`)

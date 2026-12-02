# OCHE LIGHT — Project Status & Round Tracker

- **Active Branch:** `exp/v2-stage1-research-design` (branched cleanly off `exp/phase18-voices-and-touch-ux` `8297eba`; `main` untouched at `1389a13`)
- **Current Stage:** **Stage 1 (Mechanics, Progression, Throw Feel & Audio Mix) COMPLETE & VERIFIED** → Ready for User Playtest / Merge, then **Stage 2 (Research Gate 2 + Locked Art & Lighting Overhaul)**
- **Zero-Build Sync:** `index.html === oche_light.html` (`413` lines) + `assets/oche.css` + `11` native ES modules under `src/` (`?v=22` unified, `0` build step)

## Roadmap Checkpoints
- [x] **Step 0:** Refresh `AGENTS.md` for real 10-level, 240-clip, Flow/Bev Bank architecture
- [x] **Step 1:** **Research Gate 1** (`docs/research/PROGRESSION_AND_FLOW.md`, `THROW_FEEL_AND_AUDIO.md`, `INTERNAL_FRICTION_AUDIT.md`)
- [x] **Step 2:** **Design Lock** (`docs/design/GAME_DESIGN.md` + `tools/audiocheck.mjs` + `sim/run-flow-baseline.mjs`)
- [x] **Step 3:** **Zero-Build Modular Split + Perf Telemetry** (`assets/oche.css`, `11` ES modules under `src/`, `body[data-oche-perf]`)
- [x] **Step 4:** **Stage 1 Parallel Build → 2 Critic Rounds** (`docs/reviews/stage1-rounds.md` — ALL Critics GREEN!)
  - Audio: `240/240 PASS` (`-16.62 LUFS`, `1.4 dB` spread, `-1.3 dBTP` max, `0` peak violations) + harmonic streak/Flow chimes
  - Progression: 3-Chapter Career (`Basics Training L0–L2`, `Counting & Checkout Method L3–L8`, `Match Night`), Golden Rule zero-dev-plumbing UI & dedicated `Settings` tab
  - Match Night: `301` | `301 Double In` | `501` + East End 5-Rival Pub Wall with visible Bot Accuracy & Bot Flow States + `9` unlockable 3D Dart Sets
  - Unlockable Classic Challenges: `Bob's 27` (L1★), `Catch 40` (L6★), `121 Climb` (L7★) playable live on the 3D board
  - Flow & Feel: Speed-separated Flow charging, 1-Dart Zone Grace, `🔥 SAVED IT!` clutch recovery, Bev usable in Pub Trials, Beat-1 dart flight stability, 200ms tip-pivot tail whip, elastic bounce-outs & 38ms clutch hitstop
- [ ] **Step 5:** **Research Gate 2 + Locked Reference Tree** (`main-ref/OCHE_HERO.png` → ~18 locked venue/cast/material refs)
- [ ] **Step 6:** **Stage 2 Parallel Build → 5-Critic Rounds** (Art Direction, PMREM/PBR Lighting, 4 Venue Moods, 4-Expression Cast & 60fps Lock)

## Verified Latest Metrics (`docs/reviews/stage1-rounds.md`)
- **Stage 1 Playtest Polish (Bev East End Cockney + Level 3/4 Multi-Part Chalkboard):**
  - Re-rendered all `27` Bev clips from genuine East London (Newham/Stratford) Cockney oral-history reference (zero Aussie drift) + `4` updated Kev Level 3 & Level 4 chalkboard voiceovers, mastered via EBU R128 (`240/240 PASS`, `-16.49 LUFS`, `1.2 dB` spread, `-1.5 dBTP`).
  - Rebuilt Level 3 into 3 explicit stages: **Part 1 (2-Dart Anchor Pairs ONLY: T20+S20=80, T19+S19=76, T18+S18=72, T17+S17=68)** → **Part 2 (3 Darts, 2-Step: Lock Anchor → Count On)** → **Part 3 & Trial (Full 3-Dart Visits + explicit `MISS (0)`)**, plus Kev's 4-beat chalkboard demo & 3-part interactive test (`76` → `83` → `77`).
  - Rebuilt Level 4 around the **3-Part Bridge-to-100 Chalkboard Subtraction** (`217 − 63`: Part 1 `100 − 63 = 37` carry-over → Part 2 `217 − 100 = 117` → Part 3 `117 + 37 = 154`), with framed hand-chalked step cards live on the Left Welsh Slate, dedicated `kev_tip_roundhop` chalkboard demo + 3-part test (`37` → `124` → `161`), and Act 1 tested step-by-step before fading to 1-call hops in Acts 2–3.
- `node sim/smoke-check.mjs`: **PASS** (`11` ES modules, `200` named local imports, single `?v=22` version lock, `0` dev-plumbing leaks)
- `node tools/audiocheck.mjs --strict`: **PASS** (`240/240`, `-16.49 LUFS`, `1.2 dB` spread, `0` clipping)
- `node sim/run-matches.mjs --legs 40`: **PASS** (`1,000` matches across `501`, `301`, `301 Double In` in `35ms`, `0%` core D1 slogs)
- Live Browser Play + Perf Critic (`1440×900`): **PASS** (`75.2 FPS`, `p95: 14.2ms`, `0` console/page/HTTP errors across Level 3, Level 4, and both Kev chalkboard demos)

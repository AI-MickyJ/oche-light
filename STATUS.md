# OCHE LIGHT — Project Status & Round Tracker

- **Active Branch:** `exp/v2-stage1-4-hud-declutter` (branched cleanly off `main` `3d5d5e0`; `main` untouched at `origin/main`)
- **Current Stage:** **Stage 1.4 (Research-Backed HUD Declutter & Responsive Deduplication) COMPLETE & VERIFIED** → Ready for User Playtest / Merge, then **Stage 2 (Research Gate 2 + Locked Art & Lighting Overhaul)**
- **Zero-Build Sync:** `index.html === oche_light.html` (`393` lines) + `assets/oche.css` + `11` native ES modules under `src/` (`?v=25` unified, `0` build step)

## Roadmap Checkpoints
- [x] **Step 0:** Refresh `AGENTS.md` for real 10-level, 255-clip, Flow/Bev Bank architecture
- [x] **Step 1:** **Research Gate 1 + HUD Cognitive Load Research** (`docs/research/PROGRESSION_AND_FLOW.md`, `THROW_FEEL_AND_AUDIO.md`, `INTERNAL_FRICTION_AUDIT.md`, `HUD_AND_SCREEN_LAYOUT.md`)
- [x] **Step 2:** **Design Lock** (`docs/design/GAME_DESIGN.md` + `tools/audiocheck.mjs` + `sim/run-flow-baseline.mjs`)
- [x] **Step 3:** **Zero-Build Modular Split + Perf Telemetry** (`assets/oche.css`, `11` ES modules under `src/`, `body[data-oche-perf]`)
- [x] **Step 4:** **Stage 1 + 1.1 + 1.2 + 1.3 + 1.4 Complete & Verified** (`docs/reviews/stage1-rounds.md` — ALL Critics GREEN!)
  - Audio: `255/255 PASS` (`-16.48 LUFS` mean, `2.3 dB` spread, `-1.2 dBTP` max, `0` peak violations) + Zone Surge & Stumper Conquered fanfare
  - Progression: 3-Chapter Career (`Basics Training L0–L2`, `Counting & Checkout Method L3–L8`, `Match Night`), Golden Rule zero-dev-plumbing UI, dedicated `Settings` tab & Mid-Career `301`/`301 DI`/`501` payoffs after Levels 4–7 Trials
  - Pedagogy (`L3–L8`): Unified step-by-step sub-stage scaffolding with auto-wrapped framed `chalkSteps` cards on the Left Welsh Slate + **15 spoken Kev step-up announcements** + active **Throw 3 & Call It** beat on Level 3 Pip 6
  - HUD & Viewport Ergonomics (Stage 1.4): Research-backed declutter (`docs/research/HUD_AND_SCREEN_LAYOUT.md` — Sweller Redundancy Principle & Split-Attention, Celia Hodent, Hick's Law): trimmed ~30+ permanent chrome elements down to ~6 purposeful controls (`OCHE LIGHT + Stage`, focal `Prompt Plate`, `💡 Cue + ☰ Menu` over slim `FLOW · ×mult · 🍸`, single compact mute icon, auto-fading toast & auto-tucking cast bubble), with responsive deduplication (pips/dart-icons diegetic on Desktop, compact strip preserved on Mobile `<960px`)
  - Match Night: `301` | `301 Double In` | `501` + East End 5-Rival Pub Wall with visible Bot Accuracy & Bot Flow States + `9` unlockable 3D Dart Sets
  - Unlockable Classic Challenges: `Bob's 27` (L1★), `Catch 40` (L6★), `121 Climb` (L7★) playable live on the 3D board
- [ ] **Step 5:** **Research Gate 2 + Locked Reference Tree** (`main-ref/OCHE_HERO.png` → ~18 locked venue/cast/material refs)
- [ ] **Step 6:** **Stage 2 Parallel Build → 5-Critic Rounds** (Art Direction, PMREM/PBR Lighting, 4 Venue Moods, 4-Expression Cast & 60fps Lock)

## Verified Latest Metrics (`?v=25`)
- **Stage 1.4 Research-Backed HUD Declutter (`exp/v2-stage1-4-hud-declutter`, `?v=25`):**
  - Authored `docs/research/HUD_AND_SCREEN_LAYOUT.md` synthesizing Sweller's Redundancy Principle & Split-Attention Effect, Celia Hodent's *The Gamer's Brain*, Hick's & Fitts's Laws, and teardowns of *Balatro*, *Everybody's Golf*, *Chess.com*, and *Duolingo*.
  - Stripped redundant permanent HUD chrome (`#pace-btn`, `#rules-btn`, `#skip-btn`, `#ledger-btn`, `#help-btn`, `#rank-pill`, `#avg-ms`, `#tier-badge`, `#mfinish-pill`, `#voice-pill`, `#trev-voice-btn`, and Level 3's 12-button viewport `#sector-combo-bar`).
  - Built unified **`☰ Menu`** quick-actions bar (`📖 Stage Rules`, `⏭ Next Shot`, `⏱ Pace`, `🔊 Voices`), inline **Level 3 Combo Drill Picker** inside **Challenges**, granular **Pub Sound** & **Spoken Commentary** toggles inside **Settings**, contextual `Exit Drill ×`, auto-fading `#feedback-strip` toast, gentle auto-tucking cast bubble (hover-safe), and responsive Desktop (`>=960px`) vs. Mobile Portrait (`<960px`) deduplication.
- `node sim/smoke-check.mjs`: **PASS** (`index.html === oche_light.html` `393` lines, `11` ES modules, `202` named local imports, unified `?v=25`, **255 MP3 clips / 346 wired refs**, all Stage 1.4 HUD invariants green)
- `node tools/audiocheck.mjs --strict`: **PASS** (**`255/255`**, `-16.48 LUFS` mean, `2.3 dB` spread, `-1.2 dBTP` max, `0` peak violations)
- Live Desktop QA (`1440×900`): **PASS** (`75.2 FPS`, `p95: 14.3ms`, `89` draw calls, `0` console/page/HTTP errors; verified `final_step_561.png` — both Welsh chalkboards 100% unobstructed)
- Live Mobile Portrait QA (`390×844` touch): **PASS** (`75.2 FPS`, `p95: 14.2ms`, `77` draw calls, `0` console/page/HTTP errors; verified `final_step_570.png` — single-row Flow+Cue+Menu, compact mobile pips visible, full dartboard clear)

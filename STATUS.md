# OCHE LIGHT — Project Status & Round Tracker

- **Active Branch:** `exp/v2-stage1-5-mobile-polish` (branched cleanly off `main` `594922b`; `main` untouched at `origin/main`)
- **Current Stage:** **Stage 1.5 (Active Mobile Portrait & Phone Landscape Occlusion Audit & Polish) COMPLETE & VERIFIED** → Ready for User Playtest / Merge, then **Stage 2 (Research Gate 2 + Locked Art & Lighting Overhaul)**
- **Zero-Build Sync:** `index.html === oche_light.html` (`393` lines) + `assets/oche.css` + `11` native ES modules under `src/` (`?v=26` unified, `0` build step)

## Roadmap Checkpoints
- [x] **Step 0:** Refresh `AGENTS.md` for real 10-level, 255-clip, Flow/Bev Bank architecture
- [x] **Step 1:** **Research Gate 1 + HUD Cognitive Load Research** (`docs/research/PROGRESSION_AND_FLOW.md`, `THROW_FEEL_AND_AUDIO.md`, `INTERNAL_FRICTION_AUDIT.md`, `HUD_AND_SCREEN_LAYOUT.md`)
- [x] **Step 2:** **Design Lock** (`docs/design/GAME_DESIGN.md` + `tools/audiocheck.mjs` + `sim/run-flow-baseline.mjs`)
- [x] **Step 3:** **Zero-Build Modular Split + Perf Telemetry** (`assets/oche.css`, `11` ES modules under `src/`, `body[data-oche-perf]`)
- [x] **Step 4:** **Stage 1 + 1.1 + 1.2 + 1.3 + 1.4 + 1.5 Complete & Verified** — ALL Critics GREEN across Desktop, Mobile Portrait (`390×844`), and Phone Landscape (`844×390`)!
  - Audio: `255/255 PASS` (`-16.48 LUFS` mean, `2.3 dB` spread, `-1.2 dBTP` max, `0` peak violations) + Zone Surge & Stumper Conquered fanfare
  - Progression: 3-Chapter Career (`Basics Training L0–L2`, `Counting & Checkout Method L3–L8`, `Match Night`), Golden Rule zero-dev-plumbing UI, dedicated `Settings` tab & Mid-Career `301`/`301 DI`/`501` payoffs after Levels 4–7 Trials
  - Pedagogy (`L3–L8`): Unified step-by-step sub-stage scaffolding with auto-wrapped framed `chalkSteps` cards on the Left Welsh Slate + **15 spoken Kev step-up announcements** + active **Throw 3 & Call It** beat on Level 3 Pip 6
  - HUD & Cross-Device Ergonomics (Stages 1.4 & 1.5): Research-backed ~6-element HUD + active-state occlusion verification across **Desktop `1440×900`**, **Mobile Portrait `390×844`**, and **Phone Landscape `844×390`** (`0` board occlusions, `0` text clipping, `0` overlaps across Numpad, 3-Beat Aim Gauge, Landed Dart Pills, Cast Bubble, and Menu Drawer)
  - Match Night & Challenges: `301` | `301 Double In` | `501` + East End 5-Rival Pub Wall with visible Bot Accuracy & Bot Flow States + `9` unlockable 3D Dart Sets + unlockable `Bob's 27`, `Catch 40`, `121 Climb`
- [ ] **Step 5:** **Research Gate 2 + Locked Reference Tree** (`main-ref/OCHE_HERO.png` → ~18 locked venue/cast/material refs)
- [ ] **Step 6:** **Stage 2 Parallel Build → 5-Critic Rounds** (Art Direction, PMREM/PBR Lighting, 4 Venue Moods, 4-Expression Cast & 60fps Lock)

## Verified Latest Metrics (`?v=26`)
- **Stage 1.5 Active Mobile Portrait & Phone Landscape Polish (`exp/v2-stage1-5-mobile-polish`, `?v=26`):**
  - **Phone Landscape (`844×390`) Board Clearance Fix:** Widened `.prompt-plate` cleanly to `54vw` and compressed `.prompt-meta`, `.prompt-main`, and `#visit-dart-pills` to single compact lines — cutting worst-case `.prompt-plate` height from `134.13px` → **`80px`** (`bottom: 84px`), leaving the lamp, `5/20/1` numbers, and `D20` 100% unobstructed even with `Exit Drill ×`, 3 landed dart pills, and the Pub Till numpad all open.
  - **Phone Landscape Cast Bubble & Left Slate Fix:** Added `12px` left padding (`13px` inset) on `#trev-bubble` (zero left-edge letter clipping), `28×28` circular `.sound-pill.icon-only`, and hid `#trev-dock` during `body.numpad-open` so the Left Welsh Slate stays 100% readable.
  - **Mobile Portrait (`390×844`) Cast Bubble & Prompt Polish:** Raised `#trev-bubble` `max-height` from `92px` → **`148px`** (`padding: 7px 12px 8px 12px`, subtle thin scrollbar) so full multi-line coaching tips render with zero mid-line slicing and zero grey scrollbar, and trimmed duplicate `(Red Outlaw)` text in Level 6 `#prompt-sub`.
- `node sim/smoke-check.mjs`: **PASS** (`index.html === oche_light.html` `393` lines, `11` ES modules, `202` named local imports, unified `?v=26`, `255` MP3 clips)
- Live Phone Landscape QA (`844×390` touch, active Cover Switch + Numpad + Pills): **PASS** (`75.2 FPS`, `p95: 13.9ms`, `0` errors, `0px` overflow — verified `final_step_628.png`)
- Live Mobile Portrait QA (`390×844` touch, active Level 6 + open Kev bubble + Numpad + Aim Gauge): **PASS** (`75.2 FPS`, `p95: 14.2ms`, `0` errors, `0px` overflow — verified `final_step_651.png`)

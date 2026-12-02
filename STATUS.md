# OCHE LIGHT — Project Status & Round Tracker

- **Active Branch:** `exp/v2-stage1-5-mobile-polish` (branched cleanly off `main` `594922b`; `main` untouched at `origin/main`)
- **Current Stage:** **Stage 1.5 (Cross-Device Responsive & Occlusion Audit — Mobile Portrait, Phone Landscape, Laptop & PC Window Sizing) COMPLETE & VERIFIED** → Ready for User Playtest / Merge, then **Stage 2 (Research Gate 2 + Locked Art & Lighting Overhaul)**
- **Zero-Build Sync:** `index.html === oche_light.html` (`393` lines) + `assets/oche.css` + `11` native ES modules under `src/` (`?v=27` unified, `0` build step)

## Roadmap Checkpoints
- [x] **Step 0:** Refresh `AGENTS.md` for real 10-level, 255-clip, Flow/Bev Bank architecture
- [x] **Step 1:** **Research Gate 1 + HUD Cognitive Load Research** (`docs/research/PROGRESSION_AND_FLOW.md`, `THROW_FEEL_AND_AUDIO.md`, `INTERNAL_FRICTION_AUDIT.md`, `HUD_AND_SCREEN_LAYOUT.md`)
- [x] **Step 2:** **Design Lock** (`docs/design/GAME_DESIGN.md` + `tools/audiocheck.mjs` + `sim/run-flow-baseline.mjs`)
- [x] **Step 3:** **Zero-Build Modular Split + Perf Telemetry** (`assets/oche.css`, `11` ES modules under `src/`, `body[data-oche-perf]`)
- [x] **Step 4:** **Stage 1 + 1.1 + 1.2 + 1.3 + 1.4 + 1.5 Complete & Verified** — ALL Critics GREEN across **Desktop HD (`1920×1080`)**, **13" Laptop (`1280×700`)**, **Narrow Laptop (`1024×700`)**, **Split-Screen PC (`820×700`)**, **Mobile Portrait (`390×844`)**, and **Phone Landscape (`844×390`)**!
  - Audio: `255/255 PASS` (`-16.48 LUFS` mean, `2.3 dB` spread, `-1.2 dBTP` max, `0` peak violations) + Zone Surge & Stumper Conquered fanfare
  - Progression: 3-Chapter Career (`Basics Training L0–L2`, `Counting & Checkout Method L3–L8`, `Match Night`), Golden Rule zero-dev-plumbing UI, dedicated `Settings` tab & Mid-Career `301`/`301 DI`/`501` payoffs after Levels 4–7 Trials
  - Pedagogy (`L3–L8`): Unified step-by-step sub-stage scaffolding with auto-wrapped framed `chalkSteps` cards on the Left Welsh Slate + **15 spoken Kev step-up announcements** + active **Throw 3 & Call It** beat on Level 3 Pip 6
  - HUD & Cross-Device Ergonomics (Stages 1.4 & 1.5): Research-backed ~6-element HUD + active-state occlusion verification across **6 viewport classes (`1920×1080`, `1280×700`, `1024×700`, `820×700`, `844×390`, `390×844`)** (`0` board bed occlusions, `0` panel collisions, `0` text clipping, `0` phantom scrollbars across Numpad, 3-Beat Aim Gauge, Landed Dart Pills, Cast Bubble, and Menu Drawer)
  - Match Night & Challenges: `301` | `301 Double In` | `501` + East End 5-Rival Pub Wall with visible Bot Accuracy & Bot Flow States + `9` unlockable 3D Dart Sets + unlockable `Bob's 27`, `Catch 40`, `121 Climb`
- [ ] **Step 5:** **Research Gate 2 + Locked Reference Tree** (`main-ref/OCHE_HERO.png` → ~18 locked venue/cast/material refs)
- [ ] **Step 6:** **Stage 2 Parallel Build → 5-Critic Rounds** (Art Direction, PMREM/PBR Lighting, 4 Venue Moods, 4-Expression Cast & 60fps Lock)

## Verified Latest Metrics (`?v=27`)
- **Stage 1.5 Cross-Device Responsive & Occlusion Polish (`exp/v2-stage1-5-mobile-polish`, `?v=27`):**
  - **Laptop & PC Lower-Right Aim Bezel (`>= 960px`):** Docked `.aim-gauge-panel` cleanly into the lower-right wing (`318px` on `>=1080px`, `296px` on `13"` laptops `max-height: 755px`, `274px` on `960–1079px`) and hid `#hand-darts` & `.hover-bed` during `body.aim-open` — keeping **all 20 dartboard beds** (including `19 / 3 / 17`, `D19 / D3 / D17`, `25`, `BULL`) AND the brass Pub Records plaque 100% unobstructed while aiming!
  - **Closed the `781–959px` Split-Window Dead Zone (`820×700` & `1024×700`):** Added dedicated `781–1079px` & `781–959px` tiers that hide `#trev-dock` during `aim-open`/`numpad-open` (`0px` collision), slim `#numpad-panel` (`174px`) & `#trev-bubble` (`188px`) clear of side beds (`13/6/10`, `11/8/16`), and compact `#aim-gauge-panel` to `height: 150px` at `bottom: 6px` (hiding redundant `.aim-flow-strip` and background `.feedback-strip` during aiming) so `D3` & `19 / 3 / 17` stay 100% clear even in half-screen PC windows.
  - **Zero Phantom Cast-Bubble Scrollbar & Clean Toast Wrapping:** Kept `.trev-bubble { overflow: visible; }` across all viewports and moved vertical scrolling strictly onto `#trev-text` (eliminating the `8px` phantom scrollbar caused by `.trev-bubble::after`); switched `.feedback-strip` from `display: flex` to `display: block` for natural inline text wrapping.
  - **Phone Landscape (`844×390`) & Mobile Portrait (`390×844`):** Widened landscape `.prompt-plate` to `54vw` (`134.13px` → `80px`, leaving lamp & `D20` 100% clear), fixed landscape left-edge bubble padding (`12px`), raised portrait cast bubble height cleanly, and trimmed duplicate Level 6 `#prompt-sub` tags.
- `node sim/smoke-check.mjs`: **PASS** (`index.html === oche_light.html` `393` lines, `11` ES modules, `202` named local imports, unified `?v=27`, `255` MP3 clips)
- Live Browser QA (`0` console/page/HTTP errors, `0px` horizontal overflow, `75.2 FPS`, `p95: 13.9–15.3ms`):
  - **13" Laptop `1280×700`** (Match Night `#aim-gauge-panel` docked lower-right + Level 6 Trev): **PASS** (`final_step_720.png`)
  - **Split-Screen PC `820×700`** (Match Night `#aim-gauge-panel` + Level 3 Numpad + Level 6 Trev): **PASS** (`final_step_726.png`)
  - **Narrow Laptop `1024×700` & Full HD `1920×1080`** (Match Night `#aim-gauge-panel` docked lower-right): **PASS**
  - **Phone Landscape `844×390` & Mobile Portrait `390×844`** (Active Cover Switch / Level 6 / Numpad / Aim Gauge): **PASS** (`final_step_628.png`, `final_step_651.png`)

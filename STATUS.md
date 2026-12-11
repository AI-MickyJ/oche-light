# OCHE LIGHT — Project Status & Round Tracker

- **Active Branch:** `exp/v12-golden44-mastery-modes` (branched cleanly off `main` `670cc35`, `?v=71`)
- **Latest Live Release on `main`:** `?v=70` (`49aea1a` + `670cc35` Antigravity guardrails) — Authentic East London Cockney Bev Voice Rollout (33 Clips), Reusable Prosody Auditor (`tools/prosody_audit.py`), 38 Cast Flow Repairs & 7 New Voiced Coach Trev Oche Clinic Clips (`316/316` LUFS PASS)
- **Zero-Build Sync:** `index.html === oche_light.html` (`565` lines) + `assets/oche.css` + `19` native ES modules under `src/` + `316` Whisper- & Prosody-verified studio MP3s (`316/316` LUFS PASS) + `sw.js` (`?v=71` unified, `0` build step)
- **Antigravity Workspace Config:** Root `AGENTS.md` + scoped `src/AGENTS.md` & `assets/trev_voice/AGENTS.md` + `4` project skills (`.agents/skills/`) + `3` lifecycle hooks (`.agents/hooks.json`) + `.gitignore`

## Roadmap Checkpoints
- [x] **Stages 1–2 (`?v=20`–`?v=58`):** Modular zero-build split, HUD & Flow research locks (`GAME_DESIGN.md`), 4-Venue PBR Lighting & `<= 55` draw-call merge (`PUB_BIBLE.md`), 12-Expression Cast, Chalker Shifts I/II, Adaptive Placement, Chalk Pad, and Per-Beat Kev 3D Demos → *archived in [STATUS_ARCHIVE.md](docs/archive/STATUS_ARCHIVE.md)*
- [x] **Aiming & Feel Overhaul (`?v=59`–`?v=65`):** Studio-dry voice bus, realistic mahogany chalk tray & felt wiper, constant-glide aiming, Sequential 1-Gesture Oche Pullback & Release (`5`/`20`/`1` wide sweep, 2-pass cadence, honest dispersion ring, draw-tempo coupling, hand-to-flight launch, PWA Refresh Cache) → *archived in [STATUS_ARCHIVE.md](docs/archive/STATUS_ARCHIVE.md)*
- [x] **Mobile-Native UX, Oche Clinic, Brand Purity & Voice Prosody (`?v=66`–`?v=70`):** Swipe Story Deck, High-Visibility Dart Hit HUD & 3D pins, 1-Bar Portrait Broadcast Header, Dynamic 3D Board Window Solver, 5-Tab Bottom Pub Hub, Voiced Oche Clinic (`316/316` MP3s), High Marker on Doubles, Left-Handed Mode, Brand-Purity Guard, Cockney Bev Rollout & Cast Flow Audit
- [x] **Antigravity Best-Practice Setup (`exp/v11-antigravity-project-setup`):** Hierarchical `AGENTS.md` rules, 4 progressive-disclosure `.agents/skills/` runbooks + deterministic `?v=N` bump/sync helpers, `.agents/hooks.json` (`SessionStart` orientation, `PreToolUse` main-branch guard, non-looping `Stop` integrity gate), `.gitignore`, and `STATUS.md` context hygiene
- [x] **Golden 44 5-Stamp Journey, Fill-the-Slate, Coaster Flash & Retrieval-First (`?v=71`, `exp/v12-golden44-mastery-modes`):** Restructured Level 6 into 5 collectible Pub Coaster Stamps (*Greens & Bulls → 60s All-10 Rule 25 → 70s Rule 30 + 3 Odd Holes → 80s Only `85/87/89 + 90` → All 5 Red Outlaws*), added reusable Welsh Chalkboard **Fill the Slate** & **Pub Coaster Flash** modes (`src/ui/pub-modes.mjs`), 10-shot Cold Trial + Quick-15 Test Out, global **Guided-Glow** retrieval-first pip fix, hidden-sum `fdi_pair`, `70/90/95` Wall Chart taxonomy parity, and Level 5→7 Miss-Rule (`−20`) relocation

## Verified Recent Milestones

### Golden 44 5-Stamp Journey, Fill-the-Slate, Pub Coaster Flash & Retrieval-First (`?v=71`, `exp/v12-golden44-mastery-modes`)
- **5 Collectible Level 6 Pub Stamps (`GOLDEN_44_STAMPS` in `src/engine.mjs`, `src/game/mastery.mjs`):** Replaced the 8-shot Level 6 bottleneck with a shrink-the-mountain 5-Stamp journey wired straight into the **Golden 44 Wall Chart** (`src/ui/golden44.mjs`), Right Welsh Chalkboard, and 5-dot mobile HUD (`1·Greens & Bulls` → `2·60s (All 10 Rule 25)` → `3·70s (Rule 30 + 71/73/77 holes)` → `4·80s (ONLY 85/87/89 + 90 Rule 35)` → `5·All 5 Red Outlaws 73/81/83/86/93`), capped by a **10-shot Cold Trial** + **Quick-15 Test Out (`≥13/15`)**.
- **2 New Diegetic Pub Learning Modes (`src/ui/pub-modes.mjs`, `#pub-mode-backdrop`):**
  - **✍️ Fill the Slate:** 20–30s Welsh chalkboard rule discovery showing full decade strips (`61–70`, `70–79` with circled holes, `80–90` colour-grouped, `5 Red Outlaws`) with spoiler-masked `???` active blanks (`4` big chalk-chip choices + keys `1–4`, 1-click Skip).
  - **🍺 Pub Coaster Flash ("Spot the Rule!"):** 25s rapid boundary classifier with zero answer-number spoilers, live streak flames, gentle 1-line explanations, and automatic re-queue of missed boundaries.
- **Global Pedagogy & Taxonomy Cleanups:** Fixed the **Guided-Glow free-pip leak** across Levels 1–8 (`4.5s` delayed retrieval, visually assisted reps mark *Seen* + resurface cold in `2` turns without awarding free pips/stamps); hid `25/30/35` on late/Trial `fdi_pair` rounds; unified `GOLDEN_44_FAMILIES` (`14` Green, `5` Bull incl. `95`, `10` Rule-25 incl. `70`, `6` Rule-30, `4` Rule-35 incl. `90`, `5` Red Outlaws); and relocated `116/104/86` `MISS_RULE_ITEMS` from Level 5 into Level 7 where checkout trebles live.
- **Verification (`?v=71`):** `verify-sync.mjs` (**PASS**, `19` ES modules), `node sim/smoke-check.mjs` (**ALL PASS**, `328` named local imports + expanded brand-purity guard), `node sim/run-matches.mjs` (**2,000 matches PASS** in `54ms`), `node sim/run-human-sim.mjs` (**14,400 legs PASS**), and live Chrome E2E across `1280×700`, `390×844`, `375×667`, and `844×390` (`0` console/page errors, `0/50` non-200 HTTP requests, `17–22` draw calls, `75.2 FPS`, visually verified `final_step_54.png` & `final_step_99.png`).

### Antigravity Project Setup & Guardrails (`exp/v11-antigravity-project-setup`, `?v=70` unchanged)
- **Hierarchical Rules:** Refreshed root `AGENTS.md` (`< 7 KB`) and added directory-scoped `src/AGENTS.md` and `assets/trev_voice/AGENTS.md` encoding every recurring direction and quality invariant mined from all 281 project prompts.
- **4 Progressive-Disclosure Skills (`.agents/skills/`):** `oche-release-qa` (with executable `scripts/bump-version.mjs` and `scripts/verify-sync.mjs`), `oche-voice-production`, `oche-mobile-ux-audit`, and `oche-aiming-and-math-check`.
- **3 Deterministic Lifecycle Hooks (`.agents/hooks.json`):** `oche-session-context` (`SessionStart`), `oche-guard-main-branch` (`PreToolUse` on `run_command` blocking commits/merges/pushes directly on `main`), and `oche-pre-stop-integrity` (non-looping `Stop` gate catching unsynced HTML, mismatched `sw.js` `?v=N`, or brand-purity regressions when app files are modified).
- **Repo Hygiene:** Added `.gitignore` and archived `?v=29`–`?v=65` logs into `docs/archive/STATUS_ARCHIVE.md` (reducing `STATUS.md` from `90 KB` → `< 12 KB`).

### Authentic Cockney Bev Rollout, Prosody Auditor, 38 Cast Repairs & 7 Voiced Oche Clinic Clips (`?v=70`, `49aea1a`)
- **Reusable Speech Prosody & Flow Auditor (`tools/prosody_audit.py`):** Local Whisper word-timestamp + acoustic tail scorer (`0..100`) + `format_natural_tts()` breath-first punctuation.
- **User-Approved East London Cockney Bev Rollout (`33/33` Clips):** Replaced posh commercial-VO Bev with audition-approved **Candidate A Fixed (Neah)** across all 33 Bev clips (`mean -17.32 LUFS`, max peak `-1.6 dBTP`) plus ear-verified fixes on `bev_voice_scold_1` (*"Dead right he will!"*), `bev_voice_nerves`, `bev_voice_odd_leave`, and `bev_voice_wire_dart3`.
- **38 Promoted Cast Flow Repairs & 7 New Voiced Oche Clinic Clips (`309 → 316` MP3s):** Audited `309/309` clips, repaired 38 cast outliers, and wired `trev_oche_intro`, `trev_oche_t20`, `trev_oche_t19`, `trev_oche_t18`, `trev_oche_bull`, `trev_oche_done`, and `tut_step5_oche` (`88.2–100.0/100` flow).
- **Verification (`?v=70`):** `node tools/audiocheck.mjs --strict` (**`316/316 PASS`**, mean `-16.84 LUFS`, `0` peak violations), `node sim/smoke-check.mjs` (**ALL PASS**), `node sim/run-matches.mjs` (**2,000 matches PASS** in `52ms`), and deep live Chrome E2E on bare `http://localhost:8767/index.html` (`0` errors, `28/28` HTTP `200`, `final_step_305.png`).

### Oche Throw Clinic, Touch Ergonomics, High Marker, Left-Handed Mode & Brand-Purity Guard (`?v=68`, `54004c3`)
- Added `AIM_OCHE_INTRO` (`seenOcheClinic`), `computeOcheThumbSteer` (`±18px` touch deadzone), honest `pullMoveStartedAt` tempo timer, `getDoubleMarkerBias` (`🎯 High Marker [B]` + Double `evaluateBedLie`), camera-unprojected rim-lit 3D foreground hand dart (`0` extra draw calls), Left-Handed mirroring (`body.left-handed`), and automated **Player-Facing Brand Purity** regex gate in `sim/smoke-check.mjs`.

### Mobile-Native 1-Bar Broadcast HUD, Dynamic 3D Board Window Solver & 5-Tab Bottom Pub Hub (`?v=67`)
- Collapsed 3 stacked portrait header plates into a 2-row Broadcast Header (`136.6px`), expanding the open 3D board window on `390×844` from `300px` → `470.4px` (`+57%`), added exact frustum solver (`state._pWin`), 5-tab thumb-zone Pub Hub (`#drawer-m-nav`), `44×44px` Collapsible Coach Avatar Chip, and pull-focus dimming (`body.oche-pulling`). Verified across `1280×700`, `390×844`, `375×667`, and `844×390` (`0px` overflow, `0` errors).

### Mobile Swipe-Card Story Deck & High-Visibility Dart Hit HUD (`?v=66`)
- Added `scroll-snap-type: x mandatory` pre-level Mobile Story Deck (`19–20px` titles, `16px` copy, `44–46px` CTAs), live progressive 3-slot Dart Hit HUD (`YOU: ① D5 · ② S20 · ③ ·`), luminous 3D landed-bed highlights + AABB de-collided 3D floating pin badges, and global mobile touch/typography floor (`36–46px`).

---
*Full historical round metrics (`?v=29` through `?v=65`) live in [docs/archive/STATUS_ARCHIVE.md](docs/archive/STATUS_ARCHIVE.md) and release changelog in [RELEASE_NOTES.md](RELEASE_NOTES.md).*

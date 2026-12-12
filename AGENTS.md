# Oche Light — Project Rules

> **North Star:** Teach darts players mental arithmetic, checkout routes, and board management so it transfers to real pub & league play — wrapped in a warm, tactile East End pub experience.

## 1. Architecture & Zero-Build Invariants
- **Static GitHub Pages hosting (zero bundler):** `index.html`, `oche_light.html`, `assets/oche.css`, `sw.js`, and native ES modules under `src/` (`18` modules) MUST load directly over plain HTTP with zero build step.
- **Entry-point sync:** `index.html` and `oche_light.html` MUST remain byte-identical (`cp index.html oche_light.html` so `diff -q index.html oche_light.html` returns `0`).
- **Unified cache-buster (`?v=N`):** Every relative `src/**/*.mjs` import, `index.html` CSS/script tag, `sw.js` `CACHE_VERSION`/`CACHE_TAG`, `src/audio/voices.mjs` MP3 fetch, `src/bots.mjs` rival portraits, and `src/ui/trev-portrait.mjs` MUST share one identical `?v=N` tag on release. Use `.agents/skills/oche-release-qa/scripts/bump-version.mjs` when bumping.
- **Preserve core domain systems:** Keep backward-compatible `localStorage` migrations (`oche_light_mastery_v1`), the 10-level curriculum (`LEVEL_0`..`LEVEL_9` + `CALIBRATION`), main-ladder **Chalker Shifts I & II**, `21` interactive Kev 3D board demos, 6-step Coach Trev Tutorial + voiced Oche Clinic, Oche Flow Power-Up Bar (`0%..100%`), Bev in the Bank (`🍸 ×0..3`), Practice vs. Match Pace, Left-Handed ergonomics (`body.left-handed`), and Touch vs. Desktop adaptive instructions.
- **Zero dart/wire shadows on the board:** Keep `castShadow = false` and `boardFace.receiveShadow = false` on the 3D dartboard at all times.

## 2. Player-Facing Brand Purity (Non-Negotiable)
- **100% Oche Light branded UI:** Every player-facing string (HUD labels, menus, tutorials, clinics, cues, tooltips, modals, subtitles, and voice scripts) MUST read naturally to a pub darts player and be branded strictly as **Oche Light** (e.g., *Oche Light Pullback & Release*, *High Marker*, *Smart Spaced Warm-Up*, *Oche Light Pro Routes*).
- **Zero external influences or dev plumbing in UI:** NEVER expose external creators, YouTubers, coaches, reference games, academic terms, or AI/TTS model names in player-facing text — including `Mardle` / `Wayne Mardle`, `STTP` / `Straight to the Point`, `Daniel Poole`, `@yourdarts`, `Golf Clash`, `NBA 2K`, `Supercell`, `Brawl Stars`, `Clash Royale`, `Duolingo`, `Leitner`, `Qwen3-TTS`, or `Kokoro-82M`. Keep design provenance strictly in `docs/research/` or code comments.
- **Automated gate:** `sim/smoke-check.mjs` enforces a brand-purity regex across non-comment app code; expand that list whenever new research influences are adopted.

## 3. Collaboration & Product Discipline
- **Research & rationale before big refactors:** Before proposing major gameplay, aiming, progression, or UX layout redesigns, ground recommendations in real darts coaching/game-design research and explain the trade-offs clearly. When asked for self-critique (*"are there gaps?"*), audit honestly rather than defending the status quo.
- **Audition-first for cast voice changes:** NEVER silently overwrite an entire character's voice bank. Build a playable local Audition Board (e.g. port `8768`), listen to every clip yourself via `read_file`, get explicit user audio sign-off, and only then batch-render.
- **Cast voice & personality locks:**
  - **Coach Trev:** Warm, bantery East End pub regular & proud dad; introduces levels/clinics and runs pub banter. Pint-on-head pose ONLY appears on its single dedicated line.
  - **Cousin Kev:** Pre-teen darts-maths prodigy; delivers concise, board-relevant statistical explanations and visual 3D demos (never long unrelated rambles or unprompted *"Actually Dad..."* interjections).
  - **Auntie Bev:** Trev's sharp, warm East London partner (`35–38yo`); enters later in finishing & double-pressure moments (`🍸 Bev in the Bank`, `"Here fishy, fishy!"` on `170`).
  - **Subtitles:** Always proper British English spelling (e.g. `"treble"`, never phonetic `"trebble"`), synced 1-to-1 with audio.

## 4. Git, Hygiene & Verification Discipline
- **Feature branches only:** ALWAYS verify `git branch --show-current` before editing or committing. Work on `exp/<name>` branches; NEVER commit, merge, or push directly to `main` (enforced by `.agents/hooks.json`).
- **Clean handoff for GitHub pushes:** Because the user merges and pushes from their own terminal, leave `git status` 100% clean (never leave untracked scratch art or `__pycache__`) and provide the exact copy-paste command using `merge --no-edit` so `nano` never opens:
  `git -C /Users/samsepi0l/.gemini/antigravity/scratch/oche-light checkout main && git -C /Users/samsepi0l/.gemini/antigravity/scratch/oche-light merge --no-edit <branch> && git -C /Users/samsepi0l/.gemini/antigravity/scratch/oche-light push origin main`
- **Test everything & run the Pre-Done Blind-Spot Audit before reporting done:** Run `node sim/smoke-check.mjs` (which executes all 26 gates including `sim/darts-invariants.mjs` exhaustive math/bot/reducer oracle, `sim/static-lint.mjs` scope/contract linter, `sim/curriculum-audit.mjs` equation/puzzle auditor, Audio-to-Subtitle 1-to-1 parity, and self-mutation verification), `node sim/run-matches.mjs`, and (when touching audio) `node tools/audiocheck.mjs --strict`. Whenever touching UI, 3D visuals, or gameplay, verify live in Chrome across desktop + mobile viewports using the Mode-Sweep & Leak-Token Sentinel, inspect host-verified screenshots directly via `read_file`, and audit every clause of the user's request + edge cases (`1/2/3`-dart variants, bust paths, replay access) before declaring done (see `.agents/skills/oche-release-qa/SKILL.md` §4.5).
- **Keep `STATUS.md` lean:** Update `STATUS.md` with concise verified metrics at each milestone; move older release logs to `docs/archive/STATUS_ARCHIVE.md`.

## 5. Progressive Disclosure Map
Load these scoped rules, design locks, and runbooks only when relevant to your task:
- **Code & 3D Render Rules:** `src/AGENTS.md`
- **Voice & Audio Rules:** `assets/trev_voice/AGENTS.md`
- **Live Status & History:** `STATUS.md` (archive: `docs/archive/STATUS_ARCHIVE.md`, `RELEASE_NOTES.md`)
- **Locked Specs:** `docs/design/GAME_DESIGN.md`, `docs/design/PUB_BIBLE.md`, `main-ref/OCHE_HERO.png`
- **Research Library:** `docs/research/` (`HUD_AND_SCREEN_LAYOUT.md`, `LIGHTING_AND_PBR.md`, `PROGRESSION_AND_FLOW.md`, `THROW_FEEL_AND_AUDIO.md`, `INTERNAL_FRICTION_AUDIT.md`)
- **Project Skills (`.agents/skills/`):**
  - `oche-release-qa` — version bump, HTML/SW sync, critic suite, multi-viewport Chrome E2E, branch handoff
  - `oche-voice-production` — Audition Board, `tools/prosody_audit.py`, 2-pass LUFS, ear-check, `audiocheck.mjs`
  - `oche-mobile-ux-audit` — 1-Bar HUD, Dynamic 3D Board Window Solver, Story Deck, 5-Tab Pub Hub, Hit HUD
  - `oche-aiming-and-math-check` — Oche Pullback physics, `sim/run-human-sim.mjs`, darts maths & Chalk Pad checks

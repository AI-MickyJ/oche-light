---
name: oche-release-qa
description: >-
  Use this skill before committing or handing off any Oche Light feature, bug fix,
  or release to run version bumping, HTML/Service Worker sync, automated critics,
  multi-viewport live Chrome E2E verification, STATUS.md updates, and clean GitHub
  merge-command handoff.
---

# Oche Light — Pre-Release QA & Handoff Runbook

Never mark an Oche Light milestone ready for release until every gate below passes cleanly.

## 1. Branch & Hygiene Check
1. Verify you are on a feature branch (`exp/<name>`), NEVER `main`:
   `git -C /Users/samsepi0l/.gemini/antigravity/scratch/oche-light branch --show-current`
2. If you haven't branched yet, create one off `main`:
   `git -C /Users/samsepi0l/.gemini/antigravity/scratch/oche-light checkout -b exp/<milestone-name>`

## 2. Bump Unified Cache-Buster & Sync Entry HTML
Whenever JS, CSS, HTML, sprites, or MP3s changed, bump `?v=N` across all `18` ES modules, `index.html`, `oche_light.html`, `sw.js`, and `sim/smoke-check.mjs` in one shot:

```bash
node /Users/samsepi0l/.gemini/antigravity/scratch/oche-light/.agents/skills/oche-release-qa/scripts/bump-version.mjs --next
```
*(Use `--dry-run` to preview or `--to 71` to pick an explicit tag.)*

Verify static parity, brand purity, and clean workspace invariants:
```bash
node /Users/samsepi0l/.gemini/antigravity/scratch/oche-light/.agents/skills/oche-release-qa/scripts/verify-sync.mjs
```

## 3. Automated Critic Suite (All Must Pass)
Run all applicable automated gates from the repo root:
1. **Exhaustive darts-math, bot-replay & pure reducer oracle:** `node sim/darts-invariants.mjs`
2. **Static scope (`no-undef`), bed-code & engine state-contract linter:** `node sim/static-lint.mjs`
3. **Curriculum arithmetic, Slate/Flash puzzle & voice-script auditor:** `node sim/curriculum-audit.mjs`
4. **Core smoke, brand-purity, audio-parity & self-mutation gate (runs 1–3 too):** `node sim/smoke-check.mjs`
5. **2,000-match physics & bot balance gate:** `node sim/run-matches.mjs`
6. **Human aiming calibration (required if aiming/physics/difficulty changed):** `node sim/run-human-sim.mjs`
7. **Audio loudness gate (required if any MP3 or `manifest.json` changed):** `node tools/audiocheck.mjs --strict`

## 4. Live Chrome E2E & Visual Verification
1. Serve `oche-light` locally on `http://localhost:8767` (reuse the existing daemon if running; otherwise start `python3 -m http.server 8767 --directory /Users/samsepi0l/.gemini/antigravity/scratch/oche-light` with `IsDaemon: true`).
2. Delegate to the `browser` subagent to exercise the live app on **bare `http://localhost:8767/index.html`** (no query string hacks) and verify:
   - `0` console errors, `0` uncaught page errors, `0` HTTP non-200 asset responses (all `?v=N` assets return `200`).
   - `body[data-oche-perf]` reports `<= 55` draw calls.
   - Desktop (`1280×700`) + Mobile Portrait (`390×844` and `375×667`) + Mobile Landscape (`844×390`, when layout/UI changed) have `0px` horizontal overflow and zero occluded targets/buttons.
   - All newly added or changed interactive flows actually execute end-to-end.
   - **Mode-Sweep & Visible Leak-Token Sentinel:** Whenever gameplay, routing, or UI state changes, enable Free Roam and sweep across major playable screens (`Career`, `Match Night 501 / 301 DI`, `Spectator` for 2+ turns, `Chalker`, `Bob's 27`, `Catch 40`, `121 Climb`, `Real Oche Companion`, `Daily`, and `Golden 44 Chart`), asserting **zero visible leak tokens** matching `/\b(undefined|NaN|null|\[object Object\]|S-\d+)\b/` anywhere in the rendered HUD/modals.
3. **Mandatory visual check:** Inspect the host-verified screenshot path reported in `BROWSER_HOST_FACTS` directly using `read_file` before reporting done.

## 4.5 Mandatory Pre-Done Requirements & Blind-Spot Audit (Before Reporting Done)
NEVER declare a feature complete until you explicitly run this 4-point audit against the actual live diff (not memory):
1. **Clause-by-clause user prompt audit:** Re-read every sentence of the user's request and confirm every implied requirement maps to concrete code + tests (e.g., cast ownership, shortcut introductions, live mistake interjections).
2. **Audio-to-Subtitle 1-to-1 parity:** Confirm no edited Theater quote, callout, or step-up line still triggers an outdated MP3 whose spoken words contradict the UI (enforced automatically by `sim/smoke-check.mjs` Section 22).
3. **Edge-case & replayability sweep:** Check `1`/`2`/`3`-dart-left variants, failure/bust paths, and whether every new mode or Stamp is cleanly discoverable and replayable across all affected levels (desktop + mobile).
4. **Honest verification disclosure:** Explicitly separate what was clicked end-to-end in live Chrome vs. verified deterministically in Node critics — never blur the two.

## 5. Status, Clean Commit & Push Handoff
1. Update [STATUS.md](../../../STATUS.md) with concise verified metrics (move older logs to `docs/archive/STATUS_ARCHIVE.md` if `STATUS.md` exceeds ~120 lines).
2. Confirm `git status` is clean of untracked scratch files, stage intentionally, and commit on the feature branch.
3. Give the user the exact `--no-edit` terminal merge-and-push command (so `nano` never traps them):
   ```bash
   git -C /Users/samsepi0l/.gemini/antigravity/scratch/oche-light checkout main && git -C /Users/samsepi0l/.gemini/antigravity/scratch/oche-light merge --no-edit <branch-name> && git -C /Users/samsepi0l/.gemini/antigravity/scratch/oche-light push origin main
   ```

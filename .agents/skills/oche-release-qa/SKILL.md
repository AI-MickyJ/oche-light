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
1. **Core smoke, brand-purity & engine gate:** `node sim/smoke-check.mjs`
2. **2,000-match physics & bot balance gate:** `node sim/run-matches.mjs`
3. **Human aiming calibration (required if aiming/physics/difficulty changed):** `node sim/run-human-sim.mjs`
4. **Audio loudness gate (required if any MP3 or `manifest.json` changed):** `node tools/audiocheck.mjs --strict`

## 4. Live Chrome E2E & Visual Verification
1. Serve `oche-light` locally on `http://localhost:8767` (reuse the existing daemon if running; otherwise start `python3 -m http.server 8767 --directory /Users/samsepi0l/.gemini/antigravity/scratch/oche-light` with `IsDaemon: true`).
2. Delegate to the `browser` subagent to exercise the live app on **bare `http://localhost:8767/index.html`** (no query string hacks) and verify:
   - `0` console errors, `0` uncaught page errors, `0` HTTP non-200 asset responses (all `?v=N` assets return `200`).
   - `body[data-oche-perf]` reports `<= 55` draw calls.
   - Desktop (`1280×700`) + Mobile Portrait (`390×844` and `375×667`) + Mobile Landscape (`844×390`, when layout/UI changed) have `0px` horizontal overflow and zero occluded targets/buttons.
   - All newly added or changed interactive flows actually execute end-to-end.
3. **Mandatory visual check:** Inspect the host-verified screenshot path reported in `BROWSER_HOST_FACTS` directly using `read_file` before reporting done.

## 5. Status, Clean Commit & Push Handoff
1. Update [STATUS.md](../../../STATUS.md) with concise verified metrics (move older logs to `docs/archive/STATUS_ARCHIVE.md` if `STATUS.md` exceeds ~120 lines).
2. Confirm `git status` is clean of untracked scratch files, stage intentionally, and commit on the feature branch.
3. Give the user the exact `--no-edit` terminal merge-and-push command (so `nano` never traps them):
   ```bash
   git -C /Users/samsepi0l/.gemini/antigravity/scratch/oche-light checkout main && git -C /Users/samsepi0l/.gemini/antigravity/scratch/oche-light merge --no-edit <branch-name> && git -C /Users/samsepi0l/.gemini/antigravity/scratch/oche-light push origin main
   ```

# Oche Light — Project Rules

## Repo & Sync
- `index.html` and `oche_light.html` are identical standalone entry points for OCHE LIGHT. Before finishing any milestone, sync them (`cp index.html oche_light.html`) so `diff -q index.html oche_light.html` reports zero differences.
- Keep zero-build static hosting on GitHub Pages working: `index.html`, `oche_light.html`, and native ES modules under `src/` must load cleanly over HTTP with zero bundler or build step.
- Never stage or commit untracked scratch art files (`trev.png`, `trev_3darts.png`, `trev_cutout.webp`).
- Work cleanly on feature branches (`exp/*`); never commit, merge, or push directly to `main` without explicit user instruction.

## Player-Facing Brand Purity (Non-Negotiable)
- **100% Oche Light Branded Copy:** Every player-facing string (HUD labels, menus, tutorials, clinics, cues, tooltips, modals, subtitles, and voice scripts) MUST make natural sense to a pub darts player and be branded strictly as **Oche Light** (e.g., *Oche Light Pullback & Release*, *High Marker*, *Smart Spaced Warm-Up*, *Oche Light Pro Routes*).
- **Zero External Influences or Dev Plumbing in UI:** NEVER name external creators, YouTubers, coaches, reference games, academic terms, or AI/TTS plumbing in player-facing text — including `Mardle` / `Wayne Mardle`, `STTP` / `Straight to the Point`, `Daniel Poole`, `@yourdarts`, `Golf Clash`, `NBA 2K`, `Supercell`, `Duolingo`, `Leitner`, `Qwen3-TTS`, or `Kokoro-82M`. Keep design provenance strictly in `docs/research/` or code comments.
- **Automated Gate:** `sim/smoke-check.mjs` enforces a brand-purity regex check across all non-comment source code — keep that guard expanding whenever new research influences are adopted.

## Architecture & Domain Integrity
- Preserve existing `localStorage` schemas (`oche_light_mastery_v1`, voice/audio/preferred-double/Flow-Bev settings) with backward-compatible migrations.
- Preserve the 10-level `@yourdarts` curriculum (`LEVEL_0`..`LEVEL_9` + `CALIBRATION`), 19 interactive Kev Watch→Try It! 3D demos, 6-step Coach Trev Tutorial, `Pub Trial` flow, Oche Flow Power-Up Bar (`0%..100%`), Practice vs. Match Pace, Bev in the Bank (`🍸 ×0..3`), and Live Touch vs. Desktop adaptive instructions.
- Keep pure, DOM-free darts geometry, 360° aiming/scatter physics, checkout tables (`BOGEY_NUMBERS`, `G44_BY_SCORE`, `TON_PLUS_ITEMS`, `audit501Decision`), and Flow/Bev rules in `src/engine.mjs`, and real-physics pub bots in `src/bots.mjs`.
- Keep zero dart/wire cast shadows on the 3D dartboard (`castShadow = false`, `boardFace.receiveShadow = false`).
- Keep `assets/trev_voice/manifest.json` subtitles in proper British English spelling (e.g., `"treble"`, never phonetic `"trebble"`).

## Tooling, Critics & Tracking Discipline
- Read targeted line ranges rather than whole large files; prefer modular files under `src/` once decomposed.
- Always run verification scripts (`node sim/smoke-check.mjs`, `node sim/run-matches.mjs`, `node sim/run-human-sim.mjs`, plus `tools/*` critics once added) and inspect live browser screenshots via `read_file` before reporting done.
- Maintain `STATUS.md`, `docs/design/`, `docs/research/`, `docs/reviews/`, and `RELEASE_NOTES.md` so context stays crisp across rounds and compactions.

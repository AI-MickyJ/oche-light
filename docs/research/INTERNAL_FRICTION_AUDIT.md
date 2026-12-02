# Research Brief 3 — Internal OCHE LIGHT Friction, Clutter & Architecture Audit

> **Scope:** Hard measured audit of the live codebase at `exp/phase18-voices-and-touch-ux` (`8297eba`) before locking `docs/design/GAME_DESIGN.md`.

## 1. Codebase Structural Bottleneck
| File | Lines | Size | Health |
| :--- | ---: | ---: | :--- |
| `index.html` (+ identical `oche_light.html`) | **16,145** | `820 KB` | **Monolith bottleneck** — blocks parallel Builder agents & inflates edit context. |
| `src/engine.mjs` | 4,921 | `239 KB` | Clean, pure, DOM-free ES module (93 verified exports). |
| `src/bots.mjs` | 497 | `16 KB` | Clean, pure 5-bot physics module. |
| `sim/` (`smoke-check`, `run-matches`, `run-human-sim`) | 1,377 | `74 KB` | Strong math/bot coverage; lacks full in-browser UI playthrough (`playcheck`), FPS profiler (`perfcheck`), and audio meter (`audiocheck`). |

**Conclusion:** Splitting `index.html` into ~8–10 zero-build ES modules (`src/render/*`, `src/audio/*`, `src/ui/*`, `src/game/*`) *before* Stage 1 Build Rounds unlocks parallel Builders and shrinks every future diff.

## 2. Top 6 Measured Gameplay & UX Friction Points

1. **Zero Per-Rival Ladder Progression Across the 5 Physics Bots (`index.html` L2614, L2700, L15445):**
   - `mastery.data.records` tracks only a single global `legsWon501` integer—no per-bot `W–L` record, no best-leg per rival, no ladder order (`Big Dave → Eddie → Nigel → Guv'nor → Rita`), and zero reward for conquering each bot.
   - All 5 bots sit as plain radio buttons inside Match Night instead of feeling like East End pub rivals to knock off the wall.
2. **Cosmetic/Unlock Progression Runs Dry After Level 3 (`index.html` L2442–2463):**
   - Only `4` `DART_SETS` exist, capping out at **`8` Brass Stars** (`0★`, `2★`, `5★`, `8★`) even though 10 levels award up to **`30` Brass Stars**. Levels 4–9 have zero new dart/trophy unlocks!
3. **Pub Ladder → Career Tab Is Buried Under 6 Settings Rows (`index.html` L15257–15330):**
   - Opening the Career drawer forces players (especially on `390×844` phones!) to scroll past **6 dense config rows** (`Pace Clock`, `Chalk Scaffolding`, `Auto-Call`, `Coach Trev Voice` with 4 modes, `Tutorial & Warm-Up`, `Attract Demo`) before seeing Level 0!
   - Also contains stale copy: `"232 Qwen3-TTS Studio clips!"` (we have **240**) and exposes legacy Kokoro-82M UI prominently.
4. **Top-Level HUD Control Density (`45` `<button id=...>` elements in DOM):**
   - Legacy `#trev-hd-btn` (`HD` Kokoro button) still sits on Coach Trev's live corner card even though 99% of players use the instant 240-clip East London family pack.
   - Beginners on `LEVEL_0` see `🍸 0` Bev Bank and `Ledger [L]` / `Next [N]` chrome before those concepts have been introduced (missing progressive disclosure).
   - `Pace`, `Rules`, `Cue`, `Next`, `Ledger`, `?` + Stage Select + Trial + Flow Bar + Sound/Voices create visual competition with the hero 3D dartboard on smaller screens.
5. **Flow Charge Speed Has Weak Fast-vs-Slow Separation (`src/engine.mjs` L1178–1192):**
   - Tested via headless Node probe: `Fast (0.25)` hits `100%` + `Bev #1` on **shot 4**, while *both* `Med (0.55)` and `Slow (0.85)` hit `100%` + `Bev #1` on **shot 5**. Speeding up barely earns faster Flow, and `Bev in the Bank` cannot be spent before Level 9!
   - Also no **Clutch Recovery** bonus after a wire slip and no audible/visual tier celebration when crossing `55%` or `85%`.
6. **Pub Trials Feel Identical Across Levels (`index.html` L9888–9918):**
   - Every Level `0–8` Trial uses the exact same generic *"5–6 shots, hints off, max 1 slip"* template. Turning milestone Trials into authentic darts mini-formats (*Mini Bob's 27* on Doubles, *Mini Catch 40* on Golden 44, *121 Climb* on Ton-Plus) gives clear climax moments without adding menu bloat.

## 3. Existing Strengths to Protect 100%
- `@yourdarts` curriculum accuracy (10 levels, 19 interactive Kev Watch→Try It! 3D demos, 6-step Trev Tutorial, D20/D16/D18 Favorite-Double routing, 360° aiming physics).
- Practice Pace (`0.74×` speed / `+28%` zone, zero nerves) vs. Match 501 Pace (`1.32×` hard speed cap).
- Phase 18 East London Family voice pack (`240` clips) + Live Touch vs. Desktop adaptive instructions + Phone Portrait & Landscape layouts.
- Backward-compatible `oche_light_mastery_v1` `localStorage` persistence.

---
name: oche-aiming-and-math-check
description: >-
  Use this skill when modifying Oche Light aiming physics, Oche Pullback & Release
  tuning, High Marker or bed-lie logic, checkout tables, level progression, Flow/Bev
  Bank balance, Chalk Pad stroke recognition, or pub rival bots.
---

# Oche Light — Aiming Calibration, Darts Maths & Physics Audit

Read [src/AGENTS.md](../../../src/AGENTS.md) and [docs/design/GAME_DESIGN.md](../../../docs/design/GAME_DESIGN.md) before modifying pure engine mechanics.

## 1. Pure Engine & Domain Invariants (`src/engine.mjs`, `src/bots.mjs`)
- Keep all aiming physics, scatter models, checkout tables (`BOGEY_NUMBERS`, `G44_BY_SCORE`, `TON_PLUS_ITEMS`, `audit501Decision`), and bot profiles 100% DOM-free.
- **Oche Light Pullback & Release invariants:**
  - Wide horizontal alignment sweep genuinely crosses adjacent sector wires (`5` / `20` / `1` on `T20`) before locking at the `PAUSE LINE`.
  - Thumb-arc deadzone (`computeOcheThumbSteer`: `±18px` touch / `±10px` desktop, `cap 0.72`) prevents one-handed thumb-curve drift from fighting horizontal alignment.
  - Honest drawback motion timer (`pullMoveStartedAt` stamped once `pullNorm >= 0.12`) drives drawback-speed tempo coupling (`computeOcheDrawTempoMult`, `[0.86, 1.16]`).
  - Strictly ring-clamped `sampleDartGrouping` inside `computeOcheDispersionRadius` — zero hidden RNG outliers outside the visual dispersion ring.
  - **High Marker (`getDoubleMarkerBias`)** active on any Double (`D1–D20`) with `>= 2` darts in hand (hidden on Dart 3), shifting radially outward (`+0.034`) and rewarding outside-wire markers (`OPEN MARKER +10%`) while penalizing inside blocking singles (`LOW FLIGHT BLOCK`).
- **Curriculum & Pedagogical Integrity:**
  - Preserve the 4-Chapter progression ladder (`L0–L2` Basics, `L3–L4 + Chalker Shift I`, `L5–L8 + Chalker Shift II`, `L9` Match Night 301/301 DI/501) and `21` interactive Kev 3D board demos.
  - Alternate technically-valid checkouts outside the taught route MUST still score/finish cleanly while handing over to Kev to explain why the preferred route is stronger.
  - Keep player-facing copy 100% **Oche Light** branded (zero external creator/game/academic names).

## 2. Quantitative Verification Benchmarks
Run all three Node simulators from the repo root whenever touching physics, progression, or bots:
1. **Unit, schema, curriculum & brand-purity assertions:**
   ```bash
   node /Users/samsepi0l/.gemini/antigravity/scratch/oche-light/sim/smoke-check.mjs
   ```
2. **2,000-match bot & 501 checkout engine stress test:**
   ```bash
   node /Users/samsepi0l/.gemini/antigravity/scratch/oche-light/sim/run-matches.mjs
   ```
3. **Human-timing multi-archetype calibration (`Beginner 95ms` / `Casual 62ms` / `Sharp 38ms`):**
   ```bash
   node /Users/samsepi0l/.gemini/antigravity/scratch/oche-light/sim/run-human-sim.mjs
   ```
   Confirm healthy calibration bands (no slog traps, genuine stray `5`/`1` misses, clear skill separation across Beginner ~`68–74 avg`, Casual ~`80–86 avg`, Sharp ~`100–118 avg`, and meaningful Deep Breath composure lift on doubles).

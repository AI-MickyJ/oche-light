# Stage 1 Critic Scorecard (`docs/reviews/stage1-rounds.md`)

> **Branch:** `exp/v2-stage1-research-design` · **Date:** 2026-12-02 · **Scope:** Modular Split + Stage 1 Parallel Builders (Audio, Engine/Bots/Progression, 3D Dart Feel, Golden Rule HUD, 301/301 DI/501 Match Night, Visible Bot Flow, Unlockable Classic Challenges).

## Before vs. After Quantitative Metrics

### 1. Audio Critic (`node tools/audiocheck.mjs --strict`, 240 MP3 Clips)
| Metric | Before (Baseline) | After (Stage 1) | Gate |
| :--- | ---: | ---: | :---: |
| **Pass Count** | `75 / 240` (`165` fail) | **`240 / 240` (`0` fail)** | **PASS** |
| **Mean Integrated Loudness** | `-19.04 LUFS` | **`-16.62 LUFS`** | **PASS** |
| **Loudness Spread** | `8.9 dB` (`-24.3..-15.4`) | **`1.4 dB` (`-17.5..-16.1`)** | **PASS** |
| **Max True Peak / Violations** | `+0.3 dBTP` (`46` violations) | **`-1.3 dBTP` (`0` violations)** | **PASS** |
| **Trev / Kev / Bev Parity** | `-18.97 / -19.42 / -18.73` | **`-16.64 / -16.59 / -16.54`** (`0.1 dB`) | **PASS** |

### 2. Flow Curve Critic (`sim/stage1-flow-baseline.json` → `sim/stage1-flow-after.json`)
| Answer Speed Profile | Before (Zone / Bev #1) | After (Zone / Bev #1) | Status |
| :--- | :---: | :---: | :---: |
| **Fast (`0.25` clock)** | Zone@3 / Bev1@4 | **Zone@3 / Bev1@4** | **PASS** |
| **Steady (`0.55` clock)** | Zone@4 / Bev1@5 | **Zone@5 / Bev1@6** | **PASS** |
| **Slow (`0.85` clock)** | Zone@5 / Bev1@5 *(parity bug!)* | **Zone@7 / Bev1@8** | **PASS** |
| **1-Dart Zone Grace & Clutch Save** | Absent | `zoneGraceUsed=true` (`85%`) · `clutchSaved=true` (`+14%`) | **PASS** |

### 3. Match Simulation Critic (`node sim/run-matches.mjs --legs 80`, 2,000 Legs in 53ms)
| Ladder Rival | 501 Win % | 501 Avg | 501 Avg Flow | 501 Zone % | 301 Avg | 301 DI Avg | Core D1 Slog |
| :--- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| `#1 Big Dave` | `29.38%` | `62.4` | `25.2%` | `0.0%` | `62.2` | `58.5` | `0%` |
| `#2 Steady Eddie` | `42.50%` | `66.7` | `51.5%` | `0.0%` | `63.8` | `59.5` | `0%` |
| `#3 Nervy Nigel` | `47.81%` | `71.1` | `66.5%` | `27.8%` | `65.0` | `61.2` | `0%` |
| `#4 The Guv'nor` | `60.62%` | `72.9` | `68.2%` | `23.4%` | `68.6` | `64.7` | `0%` |
| `#5 "Razor" Rita` | `69.69%` | `75.4` | `84.1%` | `57.1%` | `69.3` | `68.3` | `0%` |

### 4. Performance Critic (`body[data-oche-perf]`)
- **Desktop (`1440×900`):** **`75.2 FPS`**, `p50: 13.3ms`, **`p95: 13.9ms`** (`<= 16.6ms` gate), `86` draw calls, `15,720` triangles — **PASS**
- **Mobile Portrait (`390×844`):** **`75.2 FPS`**, `p50: 13.3ms`, **`p95: 14.2ms`** (`<= 16.6ms` gate), `74` draw calls, `15,576` triangles — **PASS**

## Round 1 → Round 2 Findings Resolved
1. **[BLOCKER · Resolved Pre-R1b]** `src/bots.mjs` imported un-versioned `./engine.mjs` and sub-modules had `?v=19` vs `?v=20` → Unified all 11 ES modules to `?v=21` and added a permanent single-version assertion in `sim/smoke-check.mjs`.
2. **[MAJOR · Resolved R2]** `EXTRA_CHALLENGES` defined `name` instead of `title`, causing `🎯 undefined` cards in Challenges tab → Added `title` & `icon` on all 3 entries + `smoke-check.mjs` guard; Round 2 verified `🎯 Bob's 27`, `🎯 Catch 40`, `🔥 121 Climb` + clean unlock feedback.
3. **[POLISH · Resolved R2]** Left Welsh slate still printed `501 VS RITA` during `301` / `301 Double In` → Updated `syncX01LeftSlate` to print `301 DI VS RITA` / `DOUBLE IN · Hit ANY Double (or Bull) to open!`; visually verified in `final_step_423.png`.

**Verdict:** All Stage 1 Critics **GREEN** (`0` console/page/HTTP errors). Ready for user playtest & Stage 2 (Research Gate 2 + Locked Art/Lighting Overhaul).

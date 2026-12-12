# Oche Light — Statistical Optimal x01 Routing & Cognitive Load Research

> **Core Thesis:** Beginners should NEVER start by memorizing 400+ probability tables — mental shortcuts capture **93.7%–97.8%** of theoretical optimal checkout probability at **~10% of the mental load**, eliminating oche-freeze and catastrophic blunders. Once a player locks in those shortcuts automatically (Level 8+), **Oche Light Pro Analytics (`📊 Stat-Optimal EV`)** bridges them cleanly to the **highest-leverage statistically proven upgrades** computed by exact 2D Gaussian Bellman Dynamic Programming.

---

## 1. Mathematical Model (`tools/darts_mdp_solver.mjs`)

Grounded in spatial darts decision theory (*Tibshirani, Price & Taylor, JRSS 2011*; Bellman Dynamic Programming over real x01 Double-Out rules):

- **Regulation Board Geometry (WDF / PDC standard, mm):**
  - Inner Bull (`BULL`, 50): `r ≤ 6.35 mm`
  - Outer Bull (`25`): `6.35 < r ≤ 15.90 mm`
  - Treble Ring (`T1–T20`): `99.0 ≤ r ≤ 107.0 mm` (`8.0 mm` radial height)
  - Double Ring (`D1–D20`): `162.0 ≤ r ≤ 170.0 mm` (`8.0 mm` radial height — **1.61× larger target area** than a treble bed at `166 / 103`!)
  - Sector order: clockwise `[20, 1, 18, 4, 13, 6, 10, 15, 2, 17, 3, 19, 7, 16, 8, 11, 14, 9, 12, 5]`.
- **2D Spatial Dispersion (`X ~ N(μ, σ²I)` integrated via `57×57` quadrature over `±3.8σ`):**
  - **Pub Regular (`pub`, `σ = 24.0 mm`):** T20 3-dart avg `46.7` | T20 hit `7.4%` | D16 hit `9.8%` | Bull `2.6%` | Bull+25 `18.3%`
  - **League / County (`county`, `σ = 14.0 mm`):** T20 3-dart avg `70.0` | T20 hit `18.0%` | D16 hit `20.9%` | Bull `10.3%` | Bull+25 `47.7%`
  - **Tour Pro (`pro`, `σ = 8.5 mm`):** T20 3-dart avg `98.6` | T20 hit `34.4%` | D16 hit `36.3%` | Bull `24.8%` | Bull+25 `82.4%`
- **Two Exact Bellman Objectives:**
  1. **Visit-Checkout Probability `P_out(score, dartsLeft)` (`2..170 × 1..3`):** Exact acyclic backward induction maximizing probability of winning *this visit* (bust ends visit with `0`).
  2. **Expected Visits to Finish `V_turns(score)` (`2..220`):** Exact value iteration minimizing expected turns to zero (bust reverts to `visitStart` and forfeits remaining darts in the visit — capturing real match-play turn loss!).

---

## 2. Double Value Hierarchy (Exact Computed Rankings)

Why real players obsess over `D16 (32)` and `D20 (40)` and dread odd doubles / `D1`:

| Double | Pub 3-Dart Out % (`V_turns`) | County 3-Dart Out % (`V_turns`) | Pro 3-Dart Out % (`V_turns`) | Structural Reason |
| --- | ---: | ---: | ---: | --- |
| **D16 (32)** | `24.5%` (`5.00`) | `49.8%` (`2.14`) | `73.8%` (`1.37`) | **#1 across ALL skill tiers** — 5 consecutive halvings (`32→16→8→4→2`), zero odd traps |
| **D20 (40)** | `24.5%` (`5.21`) | `51.2%` (`2.21`) | `73.8%` (`1.41`) | 3 halvings (`40→20→10`), highest County 1-visit out |
| **D8 (16)** | `21.3%` (`5.22`) | `48.5%` (`2.23`) | `73.6%` (`1.40`) | 4 halvings (`16→8→4→2`) |
| **D12 (24)** | `24.2%` (`5.13`) | `50.5%` (`2.25`) | `74.1%` (`1.42`) | 3 halvings (`24→12→6`) |
| **D18 (36)** | `24.5%` (`5.15`) | `47.6%` (`2.29`) | `70.7%` (`1.44`) | Hits odd `9` after 2 inside slips (`36→18→9`) |
| **D19 (38)** | `18.7%` (`5.51`) | `40.3%` (`2.41`) | `62.6%` (`1.54`) | Odd half (`19`) on first inside slip (**−9.5 pp** County vs D16!) |
| **D13 (26)** | `19.9%` (`5.54`) | `40.9%` (`2.46`) | `62.6%` (`1.55`) | Odd half (`13`) on first inside slip |
| **BULL (50)** | `13.8%` (`5.70`) | `36.0%` (`2.49`) | `59.1%` (`1.58`) | Tiny `6.35 mm` target — avoid on 2–3 darts unless forced! |
| **D1 (2)** | `15.0%` (`6.67`) | `32.6%` (`3.07`) | `51.4%` (`1.95`) | **Madhouse:** inside slip (`S1`) busts immediately! |

---

## 3. Why Mental Shortcuts Come FIRST (`93.7%–97.8%` Efficiency!)

Measuring Oche Light's Mental Shortcuts (`Rule of 25/30/35`, `5 Outlaws`, `Rule of 40/43`, `Below-60`) against the theoretical MDP maximum across all `142` checkouts (`61–100` 2d & 3d + `101–170` 3d):

| Player Tier | Mental Shortcut Capture of Theoretical MDP Optimum | Memory Load |
| --- | ---: | --- |
| **Pub Regular (`σ=24mm`)** | **`93.71%`** | 6 simple rules (`< 1.5s` recall) |
| **League / County (`σ=14mm`)** | **`96.48%`** | 6 simple rules (`< 1.5s` recall) |
| **Tour Pro (`σ=8.5mm`)** | **`97.78%`** | 6 simple rules (`< 1.5s` recall) |

**Pedagogical Conclusion:** Cognitive-load theory + exact Bellman DP prove the two-stage curriculum is optimal:
1. **Stage 1 (Levels 0–8 — Mental Shortcuts):** Compress 400+ states into 6 instant arithmetic hooks so players never freeze at the oche, never leave odd numbers, never hit splash traps, and never leave bogeys.
2. **Stage 2 (Advanced Tiers — Oche Light Pro Analytics):** Once shortcuts are automatic, upgrade **only the 5 high-leverage statistical divergence clusters** that generate real `+1.2` to `+5.7 pp` match-winning gains!

---

## 4. The 5 Statistically Proven Pro EV Upgrades (Exact Solver Data)

### Principle 1 — 3-Dart `61–70` Fat-Double + Single-Miss Insurance (`+2.0` to `+5.7 pp`)
Rule of 25 (`T(10+d) + D = 25`) is brilliantly easy to remember, **but** on `62/64/66/68/70` its treble leaves an **odd double** (`D13/D11/D9/D7/D5`), and on `61/65` the center bull ring (`25 + BULL` = `31.8 mm` diameter, `47.7%` County / `82.4%` Pro hit rate!) dominates tiny trebles:
- **`61` (3d):** `T11 D14` (`43.7%` Pro / `22.5%` County) → **`25/BULL`** (`49.4%` Pro **`+5.7 pp`** / `26.1%` County **`+3.5 pp`**): `25` leaves `D18` (2 darts!), `BULL` leaves `11` (`S3 D4`, still 1 dart!).
- **`65` (3d):** `T15 D10` (`43.4%` Pro / `21.2%` County) → **`25/BULL`** (`49.0%` Pro **`+5.5 pp`** / `25.4%` County **`+4.2 pp`**): `25` leaves `Tops (D20)` (2 darts!), `BULL` leaves `15` (`S7 D4`).
- **`70` (3d):** `T20 D5` (`39.4%` Pro / `19.0%` County) → **`T10 D20`** (`43.6%` Pro **`+4.2 pp`** / `21.5%` County **`+2.5 pp`**): leaves **Tops** AND single `S10 → 60 → S20 D20`!
- **`64` (3d):** `T14 D11` (`40.0%` Pro / `21.5%` County) → **`T16 D8`** (`44.1%` Pro **`+4.1 pp`** / `23.5%` County **`+2.1 pp`**): leaves cascading `D8`, AND `S16 → 48 → S16 D16` (stays on 16s!).
- **`68` (3d):** `T18 D7` (`39.6%` Pro / `18.8%` County) → **`T12 D16`** (`43.7%` Pro **`+4.0 pp`** / `21.3%` County **`+2.5 pp`**): leaves **#1 double `D16`**, AND `S12 → 56 → S16 D20`!
- **`66` (3d):** `T16 D9` (`40.1%` Pro / `21.1%` County) → **`T10 D18`** (`43.8%` Pro **`+3.8 pp`** / `22.3%` County **`+1.2 pp`**): leaves `D18`, AND `S10 → 56 → S16 D20`!
- **`62` (3d):** `T12 D13` (`39.8%` Pro) → **`T10 D16`** / **`T18 D4`** (`43.9%` Pro **`+4.0 pp`**): leaves cascading `D16`/`D4`, single still leaves `52`/`44` → 1-single setup!
- **`67` (3d):** `T17 D8` (`20.1%` County / `5.2%` Pub) → **`T9 D20`** (`22.5%` County **`+2.5 pp`** / `6.7%` Pub **`+1.6 pp`**): `T9` leaves **Tops** AND `S9 → 58 → S18 D20`, plus neighbor `14/12` singles (`53/55`) STILL leave 1-single Tops/D16 setups!

### Principle 2 — 2-Dart `72 / 74 / 76 / 78 / 80` Double-Double Geometry (`1.61×` Area Edge!)
With **3 darts left**, open on the Treble (missing a Double outside the wire = `0` hurts a 3-dart visit). With **EXACTLY 2 darts left**, a single miss off a treble is ALREADY dead on 1 dart — so **Double → Double** exploits the **61% larger double-ring bed (`166/103 mm`)** with zero extra single-miss downside:
- **`80` (2d):** `T20 D10` (`3.7%` County / `12.2%` Pro) → **`D20 → D20`** (`5.0%` County **`+1.3 pp`** / `13.2%` Pro **`+0.9 pp`**).
- **`76` (2d):** `T16 D14` (`3.5%` County / `12.2%` Pro) → **`D18 → D20` / `D20 → D18`** (`4.7%` County **`+1.2 pp`** / `13.2%` Pro **`+1.0 pp`**).
- **`72` (2d):** `T12 D18` (`3.5%` County) → **`D16 → D20` / `D18 → D18`** (`4.7%` County **`+1.2 pp`**).

### Principle 3 — `95`, `75`, & `82` Context Splits (Darts-in-Hand & Skill Tier!)
- **`95` (2 darts left):** `T15 BULL` (`1.7%` County / `8.5%` Pro) → **`T19 D19`** (`3.5%` County **2× higher!** / `12.2%` Pro **`+3.7 pp`**) — wide `D19` beats tiny `BULL`.
- **`95` (3 darts left, Pro):** `T15` (`21.0%`) → **`BULL`** (`26.7%`, **`+5.7 pp`**) — `50 → 45 (S13 D16)` AND `25 → 70 (T10 D20)` both stay live! (For County, `T19` `8.7%` beats `T15` `7.2%`.)
- **`75` (3 darts left, Pro):** `T15 D15` (`39.4%`) → **`T17 D12`** (`42.8%`, **`+3.5 pp`**) — trades odd `D15` for cascading `D12` while `S17 → 58` stays 1-single live!
- **`82` (3 darts left, Pro):** `T14 D20` (`37.8%`) → **`BULL D16`** (`38.7%`, **`+0.9 pp`**) — BOTH `50 → D16` (2 darts) AND `25 → 57 → S17 D20` guarantee a dart at double without needing any treble!

### Principle 4 — `125 / 132 / 135` Pro 2-Way Bull Ton-Plus Openers (`+1.5` to `+3.4 pp` Pro!)
For Tour-Pro dispersion (`82.4%` combined `25 + BULL` rate vs `34.4%` `T20`), opening on the center bull ring keeps BOTH `50` AND `25` live as 2-dart checkouts:
- **`132` (3d, Pro):** `T20 T16 D12` (`4.5%`) → **`BULL → BULL → D16`** (`8.0%`, **`+3.4 pp`**, nearly **1.8×** higher!): `50 → 82`, `25 → 107 (T19 BULL)`.
- **`135` (3d, Pro):** `T20 T15 D15` (`4.9%`) → **`BULL → T15 → D20`** (`8.0%`, **`+3.1 pp`**): `50 → 85`, `25 → 110 (T20 BULL)`.
- **`125` (3d, Pro):** `T20 T15 D10` (`9.4%`) → **`25/BULL → T20 → D20`** (`10.9%`, **`+1.5 pp`**): `50 → 75`, `25 → 100 (T20 D20)`.

### Principle 5 — Aggressive Zero-Bogey Treble Covers (`179, 183, 186, 188, 189`, 1 Dart Left!)
- **Beginner Teen Cover:** Aim `S18` on `188` → leaves `170` safely (never `S20 → 168` or `25 → 163`).
- **Pro Board Management Upgrade:** On `188` (`T18 → 134`, `S18 → 170`), `189` (`T19 → 132`, `S19 → 170`), `186` (`T19 → 129`, `S19 → 167`), `183` (`T19 → 126`, `S19 → 164`), and `179` (`T19 → 122`, `S19 → 160`): aiming the **safe-miss Treble** gives a free shot at a `122–134` checkout while a single miss STILL lands on a valid `160–170` finish — **zero bogey risk on EITHER hit or miss!**

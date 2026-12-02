# Research Brief 1 — Cross-Genre Progression, Career Ladders & Flow Optimization

> **Scope:** Research Gate 1 (`exp/v2-stage1-research-design`). Because very few darts video games nail long-term progression, this brief synthesizes proven patterns from top sports-arcade, rhythm, puzzle, and roguelike games, paired selectively with iconic real-world darts drills.

## 1. Cross-Genre Progression Lessons (Beyond Darts Apps)
Most darts apps are spreadsheet drills. Games players come back to for months share four structural pillars:

| Pillar | Benchmark Games | Exact Pattern to Adapt for **OCHE LIGHT** |
| :--- | :--- | :--- |
| **Tiered Circuit & Gatekeepers** | *Punch-Out!!*, *Everybody's Golf*, *Mario Golf* | Organize the 10 levels + 5 physics bots into a visible **East End Pub Circuit** (4 Pub Tiers + a **5-Rival Wall**: *Big Dave → Steady Eddie → Nervy Nigel → The Guv'nor → "Razor" Rita*) with head-to-head `W–L`, best leg darts, and rival trophies—while keeping Free Play unlocked so players never hit a frustrating hard wall. |
| **Memorable Boss Trials (No Extra Menus)** | *Golf Story*, *Balatro* Boss Blinds, real darts (*Bob's 27*, *Catch 40*, *121*) | Instead of adding standalone arcade buttons, infuse classic darts pressure formats *inside existing Pub Trials*: **Level 1 Trial = Mini Bob's 27** (start at `27`, hit adds double, miss subtracts), **Level 6 Trial = Mini Catch 40** (`3/2/1` pts across 5 Golden 44 finishes), **Level 7 Trial = 121 Climb** (`121 → 122 → 123`). |
| **Horizontal Rewards Beyond Level 3** | *Everybody's Golf*, *Balatro*, *Hades* | Right now all 4 dart sets unlock by `8★` (out of `30★`). Expand to **8–9 signature unlockable Dart Sets & Pub Wall Coasters** tied to beating each of the 5 rivals + high-level Stars/Feats (e.g., *Big Dave's Brass Bombers*, *Rita's Razor Pearls*, *180 Club Plaque*). |
| **Progressive Disclosure & Habit Loops** | *Duolingo*, *Chess.com* Puzzles | Hide advanced controls on Levels 0–2, move Settings out of the Career tab, weave missed beds ("Stumpers") automatically into warm-ups without nag fatigue, and surface the **60s Placement Check** cleanly for experienced players. |

## 2. Optimizing the Oche Flow State Mechanic
Studied across **Tetris Effect** (*Zone*), **NBA Jam** (*On Fire!*), **Tony Hawk's Pro Skater** (*Manual/Revert chaining*), **Everybody's Golf** (*3-click sweet-spot euphoria*), and **Balatro** (*escalating math satisfaction*):

### What Great Flow Systems Do That OCHE LIGHT Currently Misses
1. **Unmistakable Sensory Tier Shifts (*NBA Jam* / *Tetris Effect*):**
   - Smooth 0–100% numeric bars feel flat unless crossing a threshold **feels like a state change**.
   - **Upgrade:** Make `55% ✦ DIALLED IN` and `85% ⚡ IN THE ZONE` distinct sensory gears: rising harmonic chime pitches on consecutive clean hits, brass→emerald→gold border pulse, warm tungsten lamp swell, glowing sweet-spot track inside `#aim-gauge-panel`, and a brief celebratory micro-callout on entering Zone.
2. **Real Speed Separation (Fixing Current Math Parity):**
   - Our engine audit showed `Med (0.55)` and `Slow (0.85)` answers *both* hit `100%` + `Bev #1` on **shot 5**, while `Fast (0.25)` hits it on **shot 4** (barely 1 shot faster!).
   - **Upgrade:** Differentiate speed & mastery cleanly—fast unassisted answers (`<=35%` clock) surge `+24..+28` (Zone in **3–4 shots**), steady answers build reliably (`+12..+15`, Zone in **5–6 shots**), and slow/assisted answers nudge gently (`+7..+10`, rewarding consistency without handing out instant max Flow).
3. **"Clutch Recovery" Chaining (*Tony Hawk* Revert / *Tetris Effect* Save):**
   - Right now an honest slip drains Flow (`-7%` to `-11%`) and you just grind slowly back up.
   - **Upgrade:** Nailing your **very next** recovery dart or Slip-Recovery check right after a miss triggers **`🔥 SAVED IT! (+14% Flow)`** — turning a wire miss into an exciting comeback beat rather than flat deflation.
4. **Sticky Zone Grace Buffer (1-Dart Anti-Whiplash):**
   - Crossing into `85%+ ZONE` grants a 1-shot **Zone Grace** (your first minor stray single drops Flow gently without snapping you out of Zone on the very next dart, preserving rhythm).
5. **Make `🍸 Bev in the Bank` Useful Before Level 9 (*Tetris Effect* Banked Agency):**
   - Currently banked Bevs (`🍸 ×0..3`) can only be spent in Level 9 (Match 501).
   - **Upgrade:** Allow spending `1 🍸 Bev` during **Pub Trials** (calms a clutch Trial double / absorbs 1 slip!) as well as in Match 501—making banking Bev in Levels 1–8 feel immediately strategic.

## 3. Anti-Goals (Subtraction Discipline)
- **Do NOT add a cluttered wall of new Arcade modes.** Fold classic darts games (*Bob's 27*, *Catch 40*, *121*) into existing Pub Trials where they elevate the Career arc.
- **Do NOT gate Free Play behind forced grinding.** Career Ladder tracks official progress & rival trophies, while players can always spar any unlocked/practice stage freely.
- **Do NOT add punishing "death spirals" to Flow.** Keep the existing `1.32×` worst-case speed cap and mild `0%` Cold Hand penalty (`+8%` speed).

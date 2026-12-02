# Research Brief 4 — Cognitive Load, Diegetic UI & Screen Layout Ergonomics

> **Scope:** Research-backed HUD & viewport hierarchy audit for **OCHE LIGHT** before locking Stage 2 art references (`main-ref/OCHE_HERO.png`). Grounded in Cognitive Load Theory (Sweller), Game UX Neuroscience (Celia Hodent), Fitts's & Hick's Laws, and cross-genre UI teardowns (*Balatro*, *Everybody's Golf*, *Chess.com*, *Duolingo*).

---

## 1. Core Science & Industry Frameworks

### A. John Sweller's Cognitive Load Theory (Critical for Mental-Arithmetic Games!)
In a darts-maths trainer, the player's **working memory** is already heavily loaded holding scores, carry-overs (`217 − 63 → 37 → 117 → 154`), and checkout bridges. Two well-established CLT effects directly govern our screen:
1. **Redundancy Principle:** Presenting the *same* fact in multiple concurrent UI channels degrades learning and wastes working memory.
   - **OCHE LIGHT violations today:**
     - Progress pips (`6/8`) shown in **2 places** (top-left `#pip-row` + giant on Right Welsh Slate).
     - Player Rank (`Sod's Law Survivor`) shown in **2 places** (top-right `#flow-plate` + Right Welsh Slate).
     - Avg Speed (`7.7s`) shown in **2 places** (top-right `#flow-plate` + Right Welsh Slate).
     - Darts remaining shown in **3 places** (`.prompt-meta` dots + physical 3-dart hand + `3 IN HAND` badge).
     - Voice audio toggle shown in **3 places** (bottom-left `Voices: On` + tiny `🔊` on cast bubble + `Settings` tab).
     - `#feedback-strip` permanently sits along the bottom repeating the floating callout and chalk slate.
2. **Split-Attention Effect:** Separating related inputs/cues across distant quadrants forces rapid eye saccades and cognitive switching.
   - **What we already got right:** The Top-Center **Prompt Plate** integrates target score, 1-line instruction, landed dart pills (`① T19 ② T19 ③ D19 [2× T19]`), and pace timer in ONE focal cluster right above the 3D dartboard; and `#numpad-panel` sits cleanly lower-right without covering the board or Left Coach Slate.
   - **What still splits attention:** Scattering 6 top-right toolbar buttons + a 12-button Level 3 `Combos` strip + permanent bottom-center feedback strip forces eyes away from the central `Board ↔ Chalkboard` triangle.

### B. Dr. Celia Hodent — *The Gamer's Brain* (Game UX)
- **Diegetic UI is the ultimate cognitive shortcut:** Elements rooted in the game world (our two physical **Welsh Pub Chalkboards** and **physical 3-dart hand**) require zero abstract translation and free working memory. Duplicating diegetic chalkboards with floating HTML chrome destroys that advantage.
- **Contextual / Dynamic HUD:** Ask of every pixel: *"Does the player need this right this second to throw or calculate?"* If the answer is "only once per session" or "only when stuck", move it behind **Menu / Options** or fade it in strictly on demand.

### C. Hick's Law, Fitts's Law & Cross-Genre Benchmarks
| Benchmark | Proven Pattern | Direct Rule for **OCHE LIGHT** |
| :--- | :--- | :--- |
| **Hick's Law** *(Choice Overload)* | Decision latency grows with visible simultaneous buttons; pause/options menus group settings categorically. | Replace the **6-button top-right toolbar** (`Pace`, `Rules`, `Cue`, `Next`, `Ledger`, `?`) and **12-button Level 3 Combos bar** with **2 high-frequency actions** (`💡 Cue` + `☰ Menu`) and tuck all config/drill toggles cleanly inside the Drawer/Options. |
| ***Everybody's Golf*** *(Temporal Hierarchy)* | Keep central horizon clean; reveal swing/aim gauge *only* while engaged; keep macro state minimal at perimeter. | Keep `#aim-gauge-panel` & `#numpad-panel` strictly contextual; hide `#ghost-pill` (`Your Throw`) once the player has control; show `Take Trial →` *only* when `8/8` ready. |
| ***Balatro*** *(Juice IS the UI)* | Dynamic scaling, glow, and color state carry math excitement instead of dense static tables/badges. | Keep **Flow Bar + `🍸 Bev`** compact and alive (glowing in Zone), and strip static clutter (`Rank`, `AVG`, internal `Guided` tier badge) off `#flow-plate`. |
| ***Chess.com*** *(Proximity Caution)* | Spreading explanations, stats, and lists across all 4 corners creates eye-tracking fatigue. | Keep **Board + Prompt Plate** as focal anchor, **Left Slate = Method**, **Right Slate = Progress/Speed/History**, and remove duplicate HTML stat strips. |
| ***Duolingo*** *(Mascot Discipline)* | Mascot speaks selectively on teaching beats, errors, and milestones — never parked permanently over the workspace. | Auto-tuck `#trev-bubble` cleanly after speech/hold completes (always 1-click re-openable via Trev/Kev/Bev), and simplify bubble header chrome (`T / K / B` + `×`, removing duplicate `🔊`). |
| **Mobile Portrait Ergonomics** *(Thumb Zones)* | Upper 60% reserved for gameplay; primary inputs in lower thumb reach; secondary controls strictly behind `☰ Menu`. | Lean 6-element HUD scales seamlessly from `1440×900` desktop to `390×844` phones with zero squeezed toolbars. |

---

## 2. Research-Backed Decision Matrix (On-Screen vs. Options / Contextual)

| Element | Current State | Research Verdict | Target Placement |
| :--- | :--- | :--- | :--- |
| `OCHE LIGHT` + Stage Dropdown (`Level 3 · Croupier ▾`) | Top-left | **KEEP (Primary Navigation)** | Compact top-left pill; shows `Take Trial →` *only* at `8/8` |
| Duplicate `#pip-row` (`6/8` dots) | Top-left + Right Slate | **REMOVE on Desktop** *(Redundancy Principle)* | Lives diegetically on Right Welsh Slate (compact fallback only on narrow phones where side slates are off-screen!) |
| `#ghost-pill` (`Your Throw`) | Always visible top-left | **CONTEXTUAL ONLY** *(Dynamic HUD)* | Show *only* during Attract Demo (`DEMO · Click to Play`); hide during live play |
| Level 3 `#sector-combo-bar` (12 buttons!) | Permanently bolted top-left | **MOVE TO CHALLENGES / DRILL OPTIONS** *(Hick's Law)* | Lives inside **Challenges / Level 3 Drill Options**; main Level 3 stays clean & guided |
| `.prompt-plate` (Score + 1-line Task + Landed Dart Pills + Timer) | Top-center | **KEEP (Core Focal Unit)** *(Split-Attention optimized)* | Move `#mfinish-pill` (`Throw Finish: On/Off`) to **Settings**; keep `Skip Intro →` contextual |
| Top-right 6-button bar (`Pace`, `Rules`, `Cue`, `Next`, `Ledger`, `?`) | Always visible top-right | **COLLAPSE TO 2–3 BUTTONS** *(Hick's Law + Pause Menu standard)* | Keep **`Cue [H]`** (high-frequency learning rescue) + **`Rules [R]`** *(optional quick sheet)* + **`☰ Menu`** (holds Career, Match Night, Challenges, Ledger, Pace, Audio, How to Play, Next/Skip) |
| `#flow-plate` (`Rank` + `FLOW` + `×4` + `🍸` + `AVG` + `Guided`) | Dense 6-part bar | **SLIM TO POWER-UP ONLY** *(Redundancy + Golden Rule)* | Keep **`FLOW %` + `×mult` + `🍸 Bev`** only! Drop duplicate `Rank`, duplicate `AVG` (both on Right Slate!), and internal `Guided` badge |
| `#sound-pill` + `#voice-pill` | 2 bottom-left pills | **COLLAPSE TO 1 ICON** *(Redundancy)* | Single compact `🔊 / 🔇` mute button (granular SFX + Pub Voices controls live in **Options**) |
| `#feedback-strip` | Permanent bottom bar | **AUTO-FADING TOAST** *(Dynamic HUD + Redundancy)* | Appears crisply for ~3s on answer/event feedback, fades out cleanly to reveal the pub cabinet |
| `#trev-bubble` header (`T | K | B | 🔊 | ×`) | 5 mini buttons | **SIMPLIFY** *(Redundancy)* | Keep `T / K / B` + `×` (drop duplicate `🔊`), auto-tuck after speaking unless user pinned it open |

---

## 3. Recommended Sequencing
1. **Confirm layout choices with User** (specifically: keep `Rules` 1-click on screen alongside `Cue` + `☰ Menu`, or fold `Rules` inside `☰ Menu` too?).
2. **Execute Stage 1.4 (Research-Backed HUD Declutter Pass)** on a clean feature branch *before* Stage 2 art generation — verifying Desktop (`1440×900`) and Mobile Portrait (`390×844`) side-by-side.
3. **Lock Stage 2 `main-ref/OCHE_HERO.png`** against the clean, final HUD skeleton so every art plate, lighting rig, and cast portrait frames the true layout.

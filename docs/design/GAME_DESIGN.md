# OCHE LIGHT — Stage 1 Game Design Specification (`GAME_DESIGN.md`)

> **Status:** LOCKED (`exp/v2-stage1-research-design`) · **North Star:** Teach players to count, subtract, and check out instinctively for real darts matches — wrapped in an addictive East End pub progression loop with zero dev clutter.

---

## 0. The Golden UX Rule — Player-Facing Only
**Never expose technical plumbing, AI/TTS model names, or developer jargon to the player.**
- **Strip from player UI:** Every mention of `"Qwen3-TTS"`, `"Kokoro-82M"`, `"86MB CDN"`, `"232 clips"`, `"Web Audio"`, `"ES module"`, and the legacy `#trev-hd-btn` (`HD`) button on Coach Trev's card.
- **Player-facing language only:**
  - Corner audio pills: `Sound: On/Off` + `Voices: On/Off`.
  - Inside **Settings** tab: `Pub Voices` (`Pub Cast (Trev, Bev & Kev)` | `Simple Voice`), `Pace Clock`, `Chalk Scaffolding`, `Smart Auto-Call`, `Throw Style (3-Beat / 2-Beat / Instant)`, `Favorite Double (D20 / D16 / D18)`, `Attract Demo`.
- **The Board Always Owns the Center:** Move all 6 settings rows *out* of the Career tab into **Settings**, and progressively reveal HUD chrome only when the player reaches the stage where it matters.

---

## 1. Three-Chapter Career & Match Progression

### Chapter 1 — Basics Training *(Foundations · Skippable via 60s Placement Check)*
Clearly grouped as **Basics Training** so beginners build rock-solid fundamentals without feeling stuck, while experienced pub players can test straight past it:
- **Level 0 · Meet the Board:** 4 rings (Double/Treble/25/Bull), clock-face geography, Odd → Even Double-Out basics.
- **Level 1 · Doubles by Heart:** Bidirectional `D1–D20` + `Bull (50)` (20–15 & neighbors weighted `1.4×`).
- **Level 2 · Trebles by Heart:** Bidirectional `10 Essential Trebles (T10, T12–T20)` + full `T1–T20`.

### Chapter 2 — The Counting & Checkout Method *(Core `@yourdarts` Curriculum)*
All Pub Trials in Levels `0–8` stay **100% faithful to the exact patterns and `@yourdarts` methods** taught in each level (never replaced by unrelated gimmicks):
- **Level 3 · Croupier 3-Dart Adding:** `4×–9×` Core Four shapes, Cross-Segment batches, Target-Sector & Cover-Shot Switches.
- **Level 4 · 301 Countdown & Round Hops:** 3-dart total + `−100` / `−60` round-hop subtraction.
- **Level 5 · Below-60 Double Smiths:** Favorite-Double setups (`D20` Off-40 / `D16 −2` / `D18 +4`), `50` Playbook, `46/48` wedges.
- **Level 6 · The Golden 44 & FDIs:** Green → Yellow `25/30/35` FDIs → 5 Red Outlaws + outer-ring visual links.
- **Level 7 · Miss Rule & 101–170 Bridges:** `−20` add-back single misses, `90–95` Bull/25, Rule of `40` / `43`, Two-`T19` (`−14`).
- **Level 8 · Match Tactics & Bogeys:** 1-dart Sod's Law switches (`T10` hub, `<70`), 5-Treble Splash Audits (`101–129`), Bogey Teen Covers (`179–308`).

### Chapter 3 — Match Night (Real Matches vs. The 5-Rival Pub Ladder)
The payoff of learning to count: stepping up to real pub matches across **three authentic formats**, each with full self-chalking, rival slate marking, off-the-oche pre-calc, and live Board IQ grading:
1. **`301` (Straight In, Double Out):** Fast pub sprint — recommended as soon as players clear Level 4–5!
2. **`301 Double In` (Double In, Double Out):** Classic pub / World Grand Prix opener — no points count until you pin an opening Double, immediately rewarding double accuracy + fast mental subtraction from `301`!
3. **`501` (Straight In, Double Out):** Championship pub & league format (`Single Leg` or `Best of 3`).

*(Note: Career highlights the recommended next match/rival milestone after counting mastery, while Free Match remains open so players are never frustratingly locked out of sparring.)*

#### Visible 5-Rival Ladder — Rising Accuracy AND Rising Rival Flow State
Every computer rival in `src/bots.mjs` now runs a **live simulated Bot Flow Meter (`0% → 100%`)** displayed right alongside their score in Match Night (`RITA 141 · ⚡ ZONE 94%`). Higher-tier rivals don't cheat with fake RNG — players visibly watch them hold **tighter accuracy AND stronger, stickier Flow States** that challenge the player to use crisp counting + Player Flow + `🍸 Bev in the Bank` to beat them:

| Ladder Tier | Rival | Target 3-Dart Avg | Bot Flow Ceiling & Personality | Match Stakes | Unlock Reward |
| :---: | :--- | :---: | :--- | :---: | :--- |
| **1** | **Big Dave** | `~64` | **Cap `65%`** · Slow Flow build, rattles easily on stray 5/1s or missed doubles | 1-Leg `301` / `501` | *Dave's Brass Bombers* dart set + Pub Wall Coaster |
| **2** | **Steady Eddie** | `~67` | **Cap `78%`** · Consistent rhythm, climbs steadily into `✦ DIALLED IN` on clean 60+ visits | 1-Leg `301` / `501` | *Eddie's Metro Steel* dart set + Coaster |
| **3** | **Nervy Nigel** | `~72` | **Cap `96%` (Volatile)** · Rockets into `⚡ ZONE` during scoring, drains steeply under Double-Out match pressure | `301 DI` or `501` (Bo3) | *Nigel's Emerald Spark* dart set + Coaster |
| **4** | **The Guv'nor** | `~74` | **Cap `92%` (Sticky)** · Holds deep Flow on T20/T19 cover switches & 101+ setups | `501` (Bo3) | *Guv'nor's Gilded Obsidian* dart set + Coaster |
| **5** | **"Razor" Rita** | `~78` | **Cap `100%` (Elite)** · Starts warm (`50%`), locks into `⚡ ZONE` ruthlessly on ton-plus & clinical doubles | Championship `501` (Bo3) | *Rita's Razor Pearls* dart set + **Oche Light Brass Cup** |

- Persisted inside `oche_light_mastery_v1` (100% backward-compatible!) under `records.rivalStats[botId] = { wins, losses, bestLegDarts, cleared301, cleared301DI, cleared501 }`.
- Total collectible `DART_SETS` expand from `4` → **`9`** (4 Career Star milestones across `0★ / 3★ / 9★ / 18★` + **5 Rival Wall unlocks**), keeping rewards exciting all the way through Level 9!

---

## 2. Unlockable Extra Challenge Modes (Earned When Ready!)
Classic darts games live cleanly in the **Challenges** tab (never replacing Level 0–8 Pub Trials) and unlock automatically when players prove readiness (with clear unlock criteria shown on locked cards):

| Challenge Mode | Unlock Gate | Rules & Scoring |
| :--- | :--- | :--- |
| **Bob's 27** *(Doubles Survival)* | Earn `>= 1★` on **Level 1 (Doubles)** | Start at `27` pts; 3 darts each at `D1 → D20 → Bull`. Hit adds double value, 3 misses subtract it; bust at `<= 0`. Tracks Personal Best! |
| **Catch 40** *(61–100 Checkouts)* | Earn `>= 1★` on **Level 6 (Golden 44)** | Work through `61 → 100` (or snappy `10`-target pub sprint / full `40`-target run) in up to 6 darts each: `3 pts` (2-darter), `2 pts` (3-darter), `1 pt` (4–6 darts). Max `120`. |
| **121 Climb** *(Ton-Plus 9-Darter)* | Earn `>= 1★` on **Level 7 (101–170)** | Start on `121` with `9` darts to check out Double-Out. Pin it → climb to `122, 123, 124…`; fail → step back `-1` (floor `121`). Tracks Highest Climb! |

*(Existing focused drills—Weak-Spot Warm-Up, 60s Placement Check, Sector & Cover-Shot Switches, Pair Hunter, 5-Treble Trap Audit, 170 Down Blitz—remain neatly organized inside **Challenges**.)*

---

## 3. Optimized Oche Flow State & Bev Bank Economy

### Player Flow Upgrades (`src/engine.mjs`)
1. **True Speed Separation (Replacing Current Flat 4-vs-5 Charge):**
   - **Fast & Clean (`<= 35%` clock, 0 misses):** `+20..+28` → hits `100% ZONE` + `🍸 Bev #1` in **3–4 shots**.
   - **Steady & Clean (`36%–65%` clock):** `+11..+16` → hits `100% ZONE` in **5–6 shots**.
   - **Slow (`> 65%`) or Assisted:** `+6..+9` → builds reliably over **7–8 shots** without rewarding sluggish guesses equally.
2. **3 Unmistakable Sensory Gears:**
   - **0–54% Building (`COLD` / `STEADY`)**
   - **55–84% `✦ DIALLED IN`:** Crisp warm chime, subtle emerald-brass Flow bar shimmer, `-10% → -19%` aim speed, `+12% → +22%` green zone.
   - **85–100% `⚡ IN THE ZONE`:** Distinct rising chord + tungsten lamp flare + golden sweet-spot glow, `-24%` aim speed, `+28%` green zone, `-36%` jitter, `50%` nerves reduction.
3. **`🔥 SAVED IT!` Clutch Recovery (+14% Flow) + 1-Dart Zone Grace:**
   - Nailing the very next recovery dart or Slip-Recovery check right after a slip awards a `+14%` Flow comeback surge.
   - First time entering `85%+ ZONE`, grant a 1-dart **Zone Grace** so a single minor inner stray doesn't instantly knock you out of Zone.
4. **Spend `🍸 Bev in the Bank` (`×0..3`) in Pub Trials AND Match Night:**
   - Banking Bev on Levels `1–8` pays off immediately in high-stakes Pub Trials (`[V]` / `🍸 Call Bev` calms aim & absorbs tension) as well as in `301` / `301 DI` / `501` Match Night!

---

## 4. Progressive HUD Disclosure & Drawer Architecture
- **Drawer Tabs (Clean, Player-Focused):**
  1. **Career** — Next Recommended Step, 3 Chapters (`Basics Training L0–L2`, `Counting & Checkout Method L3–L8`, `Match Night`) — *zero settings clutter!*
  2. **Match Night** — Format selector (`301` | `301 Double In` | `501`, `1-Leg` | `Bo3`), **5-Rival Pub Ladder Wall** (showing Accuracy, Flow Tier, `W–L`, unlock status), 3D Dart Armory (`9` sets), Spectator Exhibition.
  3. **Challenges** — Unlockable **Bob's 27**, **Catch 40**, **121 Climb** + Weak-Spot Warm-Up, 60s Placement Check, Sector/Switch Combos, Pair Hunter, 5-Treble Audit, 170 Down.
  4. **Settings** — Pace Clock, Chalk Scaffolding, Auto-Call, Throw Style, Favorite Double, Pub Voices (`Pub Cast` / `Simple Voice`), Attract Demo.
  5. **Ledger** & **How to Play** (Touch/Desktop aware).
- **Level-Aware HUD Restraint:**
  - Hide `🍸 Bev` pill on `LEVEL_0` (Basics Meet the Board) until Level 1+ or `bevTokens > 0`.
  - Remove legacy `#trev-hd-btn` (`HD`) from Coach Trev's card.

---

## 5. Throw Feel & Normalized Audio Mix Targets
- **Procedural Dart Motion (`src/render/dart-rig.mjs`):**
  - Beat-1-coupled mid-air flight stability (dead-true on `LOCKED IN`, subtle aerodynamic wobble on `SNATCHED`).
  - `160–200ms` damped spring **tail-whip quiver** around tip pivot upon sisal embed + tiny sisal/chalk dust specks on trebles/doubles/bull.
  - Elastic **spider-wire recoil + tumble** on bounce-outs.
  - `35ms` micro-hitstop + subtle camera punch ONLY on peak moments (180 third dart, Match-Dart Double pin, Trial clincher).
  - Harmonic upward pitch escalation (`+1` semitone per clean streak hit up to `+5`) on confirmation chimes.
- **Audio Mix (`tools/audiocheck.mjs` + `src/audio/mix.mjs`):**
  - Batch-normalize all `240` voice MP3s to **`-16 LUFS` integrated / `-1.5 dBTP` true-peak ceiling** (zero clipping, `<= 2.5 dB` spread across Trev/Kev/Bev!).
  - Subtle East End pub room-tone bed (`-30 dB` nominal, auto-ducking `-8 dB` under speech) + ring-pitched sisal thuds & chalk scratch foley.

---

## 6. Zero-Build ES Module Map (Step 3 Refactor Target)
Decompose the `16,145`-line `index.html` into zero-build native ES modules (keeping `index.html === oche_light.html` thin & byte-identical):
- `src/engine.mjs` *(existing pure math/physics/curriculum + Flow/301 DI/Challenge rules)*
- `src/bots.mjs` *(existing 5 bots + live Bot Flow State model + `301`/`301 DI`/`501` support)*
- `src/audio/mix.mjs` *(Web Audio synth foley, room-tone ducking, voice clip playback & pitch-escalating chimes)*
- `src/render/scene.mjs` *(Three.js renderer, camera, lighting, post-FX shader, cabinet & board)*
- `src/render/dart-rig.mjs` *(3D dart mesh builder, `DART_SETS` liveries, flight wobble, tail-whip quiver, bounce-out physics, dust puffs)*
- `src/render/slates.mjs` *(Left Coach Slate & Right Score/Match 301/501 Welsh chalkboard)*
- `src/ui/cast.mjs` *(Coach Trev, Bev & Kev dock, speech bubbles, Theater briefings)*
- `src/ui/drawer.mjs` *(Career, Match Night 5-Rival Wall, Challenges, Settings, Ledger, How to Play)*
- `src/main.mjs` *(State, input-mode detection, game loop, Tutorial, Kev Interactive Demos, 3-Beat Aim & Pub Till)*

---

## 7. Quantitative Acceptance Gates & Fun-Proxy Targets
Every Stage 1 build round is verified automatically by:
1. **`sim/smoke-check.mjs`:** Zero sync/import/syntax/curriculum/manifest errors.
2. **`sim/run-matches.mjs`:** Verifies `501`, `301`, and `301 Double In` across all 5 bots with Bot Flow States (`0%` core D1 slogs, clean win-rate stair-step from Big Dave → Rita, realistic Flow ceilings).
3. **`tools/audiocheck.mjs`:** All `240` MP3 clips pass `-17.5..-14.5 LUFS` (mean `-16 ± 1.0 dB`), `true_peak <= -1.0 dBTP` (`0` clipping files).
4. **`tools/perfcheck.mjs`:** `p95 frameMs <= 16.6ms` (`>= 60 fps`), `drawCalls <= 55` on Desktop & Mobile viewports.
5. **`tools/playcheck.mjs`:** Automated live-browser playthrough across Levels `0–9`, `301`, `301 DI`, `501`, `Bob's 27`, `Catch 40`, `121`, `19` Kev demos & `6` Tutorial steps in Desktop + Touch modes (`0` console/page/HTTP errors, `0` softlocks).

# OCHE LIGHT — Project Status & Round Tracker

- **Active Branch:** `exp/v2-part2-daily-and-pwa` (branched cleanly off `main` `559f392`; `main` untouched at `origin/main`)
- **Current Stage:** **Part 2 — Daily Pub Challenge, 1-Tap Shareable Scorecard & Offline PWA Service Worker (`?v=34`) COMPLETE & VERIFIED** → Ready to Merge!
- **Zero-Build Sync:** `index.html === oche_light.html` (`443` lines) + `assets/oche.css` + `15` native ES modules under `src/` + `sw.js` (`?v=34` unified, `0` build step)

## Roadmap Checkpoints
- [x] **Step 0:** Refresh `AGENTS.md` for real 10-level, 255-clip, Flow/Bev Bank architecture
- [x] **Step 1:** **Research Gate 1 + HUD Cognitive Load Research** (`docs/research/PROGRESSION_AND_FLOW.md`, `THROW_FEEL_AND_AUDIO.md`, `INTERNAL_FRICTION_AUDIT.md`, `HUD_AND_SCREEN_LAYOUT.md`)
- [x] **Step 2:** **Design Lock** (`docs/design/GAME_DESIGN.md` + `tools/audiocheck.mjs` + `sim/run-flow-baseline.mjs`)
- [x] **Step 3:** **Zero-Build Modular Split + Perf Telemetry** (`assets/oche.css`, `13` ES modules under `src/`, `body[data-oche-perf]`)
- [x] **Step 4:** **Stage 1 + 1.1 + 1.2 + 1.3 + 1.4 + 1.5 Complete & Verified** — ALL Critics GREEN across **6 viewport classes (`1920×1080`, `1280×700`, `1024×700`, `820×700`, `844×390`, `390×844`)**!
- [x] **Step 5:** **Research Gate 2 + Visual Bible + Locked Art Anchor** (`docs/research/LIGHTING_AND_PBR.md`, `docs/design/PUB_BIBLE.md`, `main-ref/OCHE_HERO.png`)
- [x] **Step 6:** **Stage 2 Visual, Lighting, Cast & Draw-Call Overhaul Complete & Verified (`?v=28`):**
  - **Draw-Call Optimization (`86–145` → `18–39` draw calls, `<= 55` Hard Gate):** Pure zero-dependency `mergeStaticGeometries()` in `src/render/geometry.mjs` collapses `66` static cabinet/window/brass/wire/clip meshes into `5` single-draw-call meshes, collapses `recordsPlaqueMesh` (`6` → `1`) and `aimCrosshair` (`6` → `1`), and upgrades `src/render/dart-rig.mjs` to `3` draw calls per cached 3D dart (down from `15`!).
  - **Procedural `PubPMREM` IBL, PBR Surface Maps & 4 Venue Moods (`src/render/lighting.mjs`, `src/render/textures.mjs`):** Consolidated `9` real-time lights → `4` purposeful lights + per-mood cached procedural `PubPMREM` cubemaps, upgraded `postRT` to `HalfFloatType`, added waxed mahogany, soot-brick mortar, brushed-brass, and Welsh slate PBR bump/roughness maps + glowing Victorian diamond leaded-glass windows, and wired **4 Venue Moods** (`Auto`, `East End Boozer`, `Sunday Local` with golden sunbeams, `County League Night`, `Ally Pally Finals`) in **☰ Menu → Settings**.
  - **12-Expression Harmonized Cast (`assets/cast/*.webp`, `src/ui/cast.mjs`, `src/ui/trev-portrait.mjs`):** Preserved the beloved chunky East End pub-cartoon style across **Coach Trev**, **Auntie Bev**, and **Cousin Kev** with **4 live expressions each** (`neutral`, `proud`, `tease`, `hype`, `38–66KB` transparent `512×512` WebPs), retired the `55KB` inline base64 Trev blob and duplicate floating SVG pint overlays, and synced Welcome Modal & 6-Step Tutorial Step 2 copy to match the Stage 1.4/1.5 HUD.

## Verified Latest Metrics (`?v=34`)
- **Part 2 — Daily Pub Challenge + 1-Tap Shareable Scorecard + Offline PWA Service Worker (`exp/v2-part2-daily-and-pwa`, `?v=34`):**
  - **Deterministic Daily Pub Challenge (`buildDailyPubChallenge`, `updateDailyStreak`, `formatDailyShareText` in `src/engine.mjs`, `src/game/mastery.mjs`):** Date-seeded 8-shot escalating run (Warm-Up Snap, 3-Dart Croupier Chalk, Below-60 Setup, Rule of 25/30/35 FDI, Miss-Rule Calc, High Golden 44, Pub IQ Trap Audit/Bogey, Ton+ Finale) identical worldwide with zero backend, live 8-pip HUD progress, consecutive-day streak persistence, and safe practice replays that never overwrite official daily scores.
  - **1-Tap Shareable Scorecard Modal (`src/ui/daily.mjs`, `index.html`, `assets/oche.css`):** Displays the 8-tile Wordle-style emoji grid (`🟩`/`🟨`/`🟥`), Pub Grade (`🏆 PUB LEGEND` / `⚡ COUNTY SHARP` / `🎯 LOCAL REGULAR` / `🍺 WARMING UP`), avg pace, streak, per-shot breakdown, and `📋 Copy Scorecard` clipboard share.
  - **Offline PWA Service Worker (`sw.js`, registered in `src/main.mjs`):** Network-first HTML navigation + cache-first/runtime caching for all 15 ES modules (`?v=34`), WebP cast & rival cutouts, CSS, voice `.mp3` clips, and Three.js `r160`, with automatic stale-cache cleanup and an **Offline App & Home Screen (PWA)** install/status row in **☰ Menu → Settings**.
- `node sim/smoke-check.mjs`: **PASS** (`index.html === oche_light.html` `443` lines, `15` ES modules, `233` named imports, `sw.js` syntax + `?v=34` precache check, Daily determinism/streak/replay/share assertions all green)
- Live Chrome QA (`1280×700`): **`0` console/page/HTTP errors**, `50/50` HTTP `200`, **`75.2 FPS`**, **`18–20` draw calls**, `Offline Ready ✓` active, full 8-shot Daily #337 played end-to-end with `📋 Copy Scorecard` → `✓ Copied to Clipboard!` verified (`final_step_949.png`).

### Previous Part 3 Metrics (`?v=33`)
- **Part 3 — Rival Pub-Coaster Portraits & Real-Board Oche Companion (`exp/v2-part3-rivals-and-companion`, `?v=33`):**
  - **Part 3A — 5 Cohesive East End Rival Portraits (`assets/rivals/{big_dave,steady_eddie,nervy_nigel,treble_hunter,pub_shark}.webp`):** Generated & cleanly extracted 5 matching chunky sepia-inked pub-cartoon portraits (`384×384`, `32–38 KB` transparent WebPs) anchored to Trev/Bev, wired as vintage beer-mat coasters on the **East End 5-Rival Pub Wall**, **Step Up to Match Night** card, live **`#rival-tag`** mini avatars (single & Bot-vs-Bot Spectator), and **Match Night victory/defeat banners** (`#levelup-rival-img`).
  - **Part 3B — "At the Real Board" Live Oche Companion (`src/ui/real-oche.mjs`, `getRealOcheAdvice` in `src/engine.mjs`):** Zero-HUD-clutter physical dartboard companion launched from **☰ Menu → Challenges** or **Match Night** featuring:
    - **Live 501 / 301 / 170 / Custom Scorer** with live 3-Dart Avg, Undo, Visit-Total Keypad + quick pub presets (`26..140`), optional **`🧠 Sub Quiz`** mental subtraction mode, and **Per-Dart Live** mode (`S/T/D` + `1–20 / 25 / BULL / MISS`) that updates `@yourdarts` routes, FDI rules, miss-rule recoveries, and splash/bust warnings between Dart 1, Dart 2, and Dart 3.
    - **Instant Checkout Lookup (`2–189`)** with `3/2/1` darts in hand and synced Favorite Double (`D20/D16/D18`).
- `node sim/smoke-check.mjs`: **PASS** (`index.html === oche_light.html` `430` lines, `14` ES modules, `223` named imports, unified `?v=33`, `5/5` rival WebPs, **`1,692/1,692`** `getRealOcheAdvice` combinations verified)
- `node sim/run-matches.mjs --legs 20` (`620` matches, `0%` D1 slogs) & `node sim/run-human-sim.mjs --legs 40` (`7,200` legs): **PASS**
- Live Browser QA (`1280×700` desktop & `390×844` mobile portrait): **`0` console/page/HTTP errors**, `50/50` HTTP `200`, **`75.2 FPS`**, **`17–19` draw calls**, `0px` mobile horizontal overflow (`final_step_886.png`).

### Previous Aim Consistency Metrics (`?v=32`)
- **Mechanics & Aim Consistency Pass (`exp/v2-aim-consistency-pass`, `?v=32`):**
  - **Unified Outside-Wire Miss Rules (`aimModeAllowsOutsideMiss` in `src/main.mjs`):** Preview, Beat 2 lock, and Beat 3 release now share one exact rule across `501`, `301`, `finish`, and `extra_challenge` (Bob's 27, Catch 40, 121 Climb) — eliminating crosshair preview clamping lies and making `301` doubles obey strict outer-wire physics too.
  - **Bed-Aware 360° Aim Physics (`applyBedAimProfile`, `getEffectiveCorridorBounds`, `computeMultiAxisDrop` in `src/engine.mjs`):**
    - Eliminated the `2.4×` diagonal cliff on Doubles (`12.3%–29.2%` → **`24.7%–30.3%`** across all 20 Doubles: `D20: 28.1%`, `D16: 27.3%`, `D18: 30.3%`) and Trebles (`14.2%–28.9%` → **`25.1%–29.1%`**).
    - Made Singles genuinely relaxed & wire-safe (**Outer Single `94.3%`**, **Inner Single `82.2%`** up from `24.8%`, all 4 Green+Green corners across all 20 sectors guaranteed inside `S{sec}`).
    - Fixed the `25` Outer Bull dead-center bug (anchored strictly to annulus midpoint `r = 0.15` so 100% of Green+Green hits around `360°` score `25`, never accidental `BULL 50`!), with intuitive bar width ordering (`S20 > T20/D16 > 25 > BULL`) synced 1:1 with `getEffectiveCorridorBounds`.
  - **Extra Challenges & Weak-Spot Launch Fix (`startExtraChallenge`, `startWeakSpotWarmUp`, `updateHudStats`):** Cleared stuck `state.busy` / `advanceTimerId` when launching Bob's 27 / Catch 40 / 121 Climb right after a Pub Trial, hid `Retry Trial →`, and updated the top-left HUD subline cleanly.
- `node sim/smoke-check.mjs`: **PASS** (`index.html === oche_light.html` `410` lines, `13` ES modules, `215` named local imports, unified `?v=32`, all 360° corner/parity/wire regressions green)
- `node sim/run-matches.mjs --legs 20` (`620` matches, `0%` D1 slogs) & `node sim/run-human-sim.mjs --legs 40` (`7,200` legs): **PASS**
- Live Browser QA (`0` console/page/HTTP errors, `44/44` HTTP `200`, `75.2 FPS`, `20–23` draw calls): verified `S20` (`29.16% H / 33.15% V`) > `T20`/`D16` > `25` (`20.56% / 23.38%`) > `BULL` (`18.32% / 20.82%`), plus responsive `Bob's 27` `D1` gauge with live `Miss (0)` outside-wire preview (`final_step_852.png`, `final_step_862.png`).

### Previous Stage 2.5 Metrics (`?v=29`)
- **Stage 2.5 Venue Drama & Ship-Ready Launch Kit (`exp/v2-stage2-5-venue-drama-and-launch`, `?v=29`):**
  - **Dramatic 4-Venue Backdrop Shader (`src/render/lighting.mjs`):** Added a single lightweight animated stage-atmosphere backdrop plane behind the cabinet (`0–1` draw call) + mood-keyed brick/window illumination so **Ally Pally Finals** (sweeping royal-blue & championship-gold searchlight beams), **Sunday Local** (warm golden-hour afternoon room & diagonal honey sunbeams), **County League Night** (emerald & brass club uplights), and **East End Boozer** (2700K candlelit snug) feel unmistakably distinct while keeping both Welsh slates & dartboard razor-sharp.
  - **Settings Live-Peek Preview (`src/main.mjs`, `assets/oche.css`):** Clicking any Venue Mood button in **☰ Menu → Settings** triggers `.drawer-backdrop.venue-peek` (`1.75s` smooth fade/slide) + live feedback toast so players immediately see the 3D venue transform live without closing the drawer.
  - **Ship-Ready Launch Kit (`assets/favicon.svg`, `assets/apple-touch-icon.png`, `assets/icon-192.png`, `assets/icon-512.png`, `manifest.webmanifest`, `index.html === oche_light.html`):** Added custom brass-and-sisal dartboard favicon (eliminating `/favicon.ico` 404s), standalone PWA Home-Screen manifest + icons, and OpenGraph / Twitter preview tags anchored to `main-ref/OCHE_HERO.png`.
- `node sim/smoke-check.mjs`: **PASS** (`index.html === oche_light.html` `409` lines, `13` ES modules, `213` named local imports, unified `?v=29`, Launch Kit + `12/12` cast WebPs + `255` MP3 clips)
- Live Browser QA (`0` console/page/HTTP errors, `0` `/favicon.ico` 404s, `75.2 FPS`, `p95: 14.0–14.3ms`):
  - **13" Laptop `1280×700` — Ally Pally Finals / Sunday Local / League Night:** **`19` draw calls** (`final_step_784.png`, Live-Peek + toast verified)
  - **13" Laptop `1280×700` — East End Boozer Match Night 501 / Level 3 / Mobile `390×844`:** **`24` / `39` / `21` draw calls** (`final_step_769.png`, `75.2 FPS`)

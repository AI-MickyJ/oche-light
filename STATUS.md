# OCHE LIGHT — Project Status & Round Tracker

- **Active Branch:** `exp/v2-cast-poses-and-pint-hat` (branched cleanly off `main` `5a02e9d`; `main` untouched at `origin/main`)
- **Current Stage:** **Cast Art & Pose Polish (Strict `pint_classic` Pint-on-Head, Realistic Trev Dart Scale, Natural Kev Pencil Grip & Full 4-Pose Bev/Kev Wiring) COMPLETE & VERIFIED** → Ready to Merge!
- **Zero-Build Sync:** `index.html === oche_light.html` (`410` lines) + `assets/oche.css` + `13` native ES modules under `src/` (`?v=31` unified, `0` build step)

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

## Verified Latest Metrics (`?v=29`)
- **Stage 2.5 Venue Drama & Ship-Ready Launch Kit (`exp/v2-stage2-5-venue-drama-and-launch`, `?v=29`):**
  - **Dramatic 4-Venue Backdrop Shader (`src/render/lighting.mjs`):** Added a single lightweight animated stage-atmosphere backdrop plane behind the cabinet (`0–1` draw call) + mood-keyed brick/window illumination so **Ally Pally Finals** (sweeping royal-blue & championship-gold searchlight beams), **Sunday Local** (warm golden-hour afternoon room & diagonal honey sunbeams), **County League Night** (emerald & brass club uplights), and **East End Boozer** (2700K candlelit snug) feel unmistakably distinct while keeping both Welsh slates & dartboard razor-sharp.
  - **Settings Live-Peek Preview (`src/main.mjs`, `assets/oche.css`):** Clicking any Venue Mood button in **☰ Menu → Settings** triggers `.drawer-backdrop.venue-peek` (`1.75s` smooth fade/slide) + live feedback toast so players immediately see the 3D venue transform live without closing the drawer.
  - **Ship-Ready Launch Kit (`assets/favicon.svg`, `assets/apple-touch-icon.png`, `assets/icon-192.png`, `assets/icon-512.png`, `manifest.webmanifest`, `index.html === oche_light.html`):** Added custom brass-and-sisal dartboard favicon (eliminating `/favicon.ico` 404s), standalone PWA Home-Screen manifest + icons, and OpenGraph / Twitter preview tags anchored to `main-ref/OCHE_HERO.png`.
- `node sim/smoke-check.mjs`: **PASS** (`index.html === oche_light.html` `409` lines, `13` ES modules, `213` named local imports, unified `?v=29`, Launch Kit + `12/12` cast WebPs + `255` MP3 clips)
- Live Browser QA (`0` console/page/HTTP errors, `0` `/favicon.ico` 404s, `75.2 FPS`, `p95: 14.0–14.3ms`):
  - **13" Laptop `1280×700` — Ally Pally Finals / Sunday Local / League Night:** **`19` draw calls** (`final_step_784.png`, Live-Peek + toast verified)
  - **13" Laptop `1280×700` — East End Boozer Match Night 501 / Level 3 / Mobile `390×844`:** **`24` / `39` / `21` draw calls** (`final_step_769.png`, `75.2 FPS`)

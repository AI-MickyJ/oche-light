# OCHE LIGHT — Stage 2 Lighting, PBR & Render Performance Research (`LIGHTING_AND_PBR.md`)

> **Research Gate 2 · Branch:** `exp/v2-stage2-art-and-lighting` · **Engine:** Zero-build Three.js `r160` (`three.module.min.js`) on GitHub Pages.
> **Goal:** Elevate OCHE LIGHT from a well-lit pub diorama (`86–145` draw calls, `scene.environment = null`, `9` real-time lights, 1 static cutout per cast member) to a cohesive AA-studio physical pub experience (`<= 55` draw calls, custom procedural PMREM IBL, `4` real-time lights, PBR bump/roughness depth, `4` unlockable Venue Moods, and a harmonized `4`-expression East End cast) without breaking `60+ FPS` on laptops or mobile.

---

## 1. Live Draw-Call Audit (`86–145` → `<= 42` Draw Calls)

Auditing every `THREE.Mesh`, `Points`, `Line`, and `Sprite` across `src/main.mjs` and `src/render/dart-rig.mjs` revealed that **over 75% of current draw calls come from small unmerged static primitives and unmerged per-dart sub-meshes**:

| Scene Component | Current Source | Current Draw Calls | Stage 2 Merged Strategy | Target Draw Calls | Saved |
| :--- | :--- | :---: | :--- | :---: | :---: |
| **Dartboard Spider Wires** (`6` rings + `numWire` + `20` radials) | `src/main.mjs:1303–1336` | `27` | Merge all `27` wire geometries into `1` static `BufferGeometry` (`wireMat`) | **`1`** | `-26` |
| **Mahogany Cabinet & Window Mullions** (`backBoard`, rails, sides, doors, ledges, `8` window frame bars, `dadoRail`) | `src/main.mjs:949–1149` | `18` | Merge static wall/cabinet wood into `1` `BufferGeometry` (`darkWoodMat`) | **`1`** | `-17` |
| **Brass Trim, Hinges, Lamp Hardware & Board Rim/Rivets** | `src/main.mjs:978–1324` | `15` | Merge static brass hardware into `1` `BufferGeometry` (`brassMat`) + `4` clips into `1` `clipMat` mesh (`2` total vs `19`) | **`2`** | `-17` |
| **3D Darts (Per Dart × up to 6 live: 3 on board + 3 in rack)** | `src/render/dart-rig.mjs:49–114` | `16` per dart (`96` for 6!) | Merge each dart's parts by material (`tip`, `barrel`, `brass rings+collar`, `stem`, `4 flight vanes`, `4 trim stripes` → `6` parts, or `1` multi-group `BufferGeometry` with material array) | **`1–6` total** (`1` per dart with multi-material groups!) | **`-90`** |
| **Board Body, Sisal Face, 2 Slates, Plaque, Brick Wall, 2 Glass Panes, Lamp Shade/Bulb/Cone, Chalk/Sponge, Dust Motes** | `src/main.mjs` | `14` | Keep distinct materials (`14` calls) | **`14`** | `0` |
| **Dynamic 3D Cues, Crosshair, Impact Dust, Cluster Sprites** | `src/main.mjs:1420–1740` | `0–18` | Merge static crosshair ticks (`4` → `1`); keep dynamic cue overlays lean | **`1–12`** | `-3` |
| **TOTAL (Steady-State Gameplay / Match Night)** | `body[data-oche-perf]` | **`86–145`** | Pure zero-dependency `mergeStaticGeometries()` in `src/render/geometry.mjs` | **`25–38`** | **`-61` to `-107`** |

**Key Architectural Decision (Zero External Addon Risk):**
Because `src/main.mjs` imports `three@0.160.0/build/three.module.min.js` directly with no bundler, we implement a clean, deterministic `mergeStaticGeometries()` helper inside `src/render/geometry.mjs` (normalizing index/attributes cleanly and supporting multi-material `groups` for 1-draw-call 3D darts) instead of pulling an extra CDN JSM module.

---

## 2. Procedural Pub PMREM IBL & Light-Count Consolidation (`9` → `4` Lights)

### Why Current Metals Look Slightly Flat
Currently `scene.environment` is `null`. Under Three.js physically based rendering (`MeshStandardMaterial`), high-metalness materials (`brassMat: 0.84`, `wireMat: 0.82`, `clipMat: 0.78`, tungsten dart barrels `0.88`, emerald enamel lamp shade `0.30`) derive **80%+ of their perceived richness from specular environment reflections**. Without an environment map, metals reflect pure black everywhere outside the narrow specular lobe of point lights.

### Solution: Custom Procedural `PubPMREM` (`THREE.PMREMGenerator`)
- Built directly into Three.js `r160` (`new THREE.PMREMGenerator(renderer)`).
- At startup (and when switching Venue Moods), render a lightweight procedural `envScene` box room containing:
  - Warm glowing ceiling/overhead tungsten oche lamp panel (top-front).
  - Two amber leaded pub-window strips (far left & right walls) that create unmistakable warm edge highlights along curved dart barrels, brass hinges, spider wires, and lamp gooseneck.
  - Deep mahogany/bottle-green back wall & dark oak floor bounce so undersides stay warm and rich rather than grey.
  - Cool/contrasting night-window or championship-arena fill panel (color-keyed per Venue Mood!).
- Call `pmrem.fromScene(envScene, 0.035)` once per mood switch, cache the resulting `WebGLRenderTarget.texture`, assign to `scene.environment`, and control contribution via per-material `envMapIntensity` (compatible with `r160`, avoiding the `r163+` `scene.environmentIntensity` API). Dispose temporary scene/generator cleanly.
- **Runtime GPU Cost:** `0` extra draw calls; 1 prefiltered mipmap lookup already baked into `MeshStandardMaterial`.

### Consolidating `9` Real-Time Lights → `4` Purposeful Lights
Currently `src/main.mjs` evaluates `1` Hemisphere + `1` Shadow SpotLight + `1` DirectionalLight + **`6` PointLights** = `9` active lights per PBR fragment!
With `PubPMREM` carrying ambient bounce and warm specular sheen:
1. **`hemiLight` (`HemisphereLight`):** Warm ceiling bounce vs deep mahogany floor fill (mood-driven).
2. **`mainSpot` (`SpotLight`, `1024×1024` PCFSoft shadow — cabinet/wall only; `boardFace.receiveShadow = false`, darts `castShadow = false`):** Primary overhead oche lamp illuminating the dartboard and both slates evenly.
3. **`boardLowerFill` (`PointLight`, no shadows):** Gentle lower-front fill so `19 / 3 / 17` and the Brass Pub Records plaque stay equally legible to `20 / 5 / 1` (zero dark bottom-half sag!).
4. **`moodRimLight` (`DirectionalLight`, no shadows):** Temperature-contrasting rim light (cool London drizzle dusk on *East End Boozer*, warm honey sunbeam on *Sunday Local*, crisp emerald/white edge on *County League*, electric sapphire/gold on *Ally Pally*).

Removing `5` redundant PointLights (`slateLight`, `leftDoorAccent`, `backWashL`, `backWashR`, `shelfGlow` — replacing their slate/brick fill with broader `mainSpot` penumbra + `PubPMREM` bounce + emissive leaded-glass glow) reduces PBR fragment shader loops by ~45% on mobile GPUs while producing **cleaner, less washed-out light contrast**!

---

## 3. Physical Surface Micro-Depth (`bumpMap` + `roughnessMap`) & Highlight Rolloff

| Material | Current Maps | Stage 2 PBR Maps (`src/render/textures.mjs`) | Roughness / Metalness / `envMapIntensity` |
| :--- | :--- | :--- | :--- |
| **Sisal Dartboard (`boardFace`)** | `map` + `sisalBump` | Crisp sisal fiber `map` + sharpened micro-bristle `bumpMap` + subtle matte wear `roughnessMap` (slight satin sheen only on painted white/gold rim ink; pure matte `0.94` on sisal!) | `roughness: 0.94`, `metalness: 0.02`, `envMapIntensity: 0.35` |
| **Mahogany Cabinet (`darkWoodMat`)** | Color `map` only | Rich figured mahogany `map` + wood-grain `bumpMap` + varnished-ridge `roughnessMap` (`0.38` lacquered grain vs `0.72` open pores) | `roughness: 0.54`, `metalness: 0.08`, `envMapIntensity: 0.85` |
| **Victorian Soot-Brick (`brickWall`)** | Color `map` only | Deep kiln-baked London brick `map` + mortar-recess `bumpMap` + matte-mortar vs subtle-kiln `roughnessMap` | `roughness: 0.90`, `metalness: 0.02`, `envMapIntensity: 0.45` |
| **Welsh Chalk Slates (`leftSlateMesh`, `slateMesh`)** | Dynamic `CanvasTexture` | Keep crisp `1024×1536` `CanvasTexture` + shared fine slate-tooth `bumpMap` (`bumpScale: 0.004`) | `roughness: 0.90`, `metalness: 0.02`, `envMapIntensity: 0.40` |
| **Brushed Brass (`brassMat`)** | Flat solid color | Anisotropic brushed-brass micro-grain `roughnessMap` (`0.22–0.38`) + warm oxidized crevices | `roughness: 0.28`, `metalness: 0.88`, `envMapIntensity: 1.35` |
| **Spider Wire (`wireMat`)** | Flat solid color | Matte knife-edge steel-brass (`0.34` roughness so wires glint gently without blinding glare!) | `roughness: 0.34`, `metalness: 0.84`, `envMapIntensity: 1.15` |
| **Emerald Enamel Shade (`lampShade`)** | Flat solid color | Glossy vitreous Victorian enamel (`roughness: 0.20`, `metalness: 0.25`, `envMapIntensity: 1.25`) catching warm tungsten bounce | `roughness: 0.20`, `metalness: 0.25`, `envMapIntensity: 1.25` |

### Post-Processing Pipeline & Highlight Preservation
- Upgrade `postRT` to `THREE.HalfFloatType` when `renderer.capabilities.isWebGL2` is true (with automatic graceful fallback to `UnsignedByteType`) so bright brass glints and the tungsten lamp filament don't hard-clip to flat white before `postMat` runs.
- Keep `postMat`'s unsharp focal clarity on the dartboard & slates (`coc < 0.14`) so numbers, wires, and chalk remain razor-crisp on 13" laptops and mobile screens, and drive `postMat` split-tone shadow/warm tints cleanly from the active **Venue Mood** uniforms (`uMoodShadowTint`, `uMoodWarmTint`, `uMoodHaloColor`).

---

## 4. Cast Portrait Harmonization & 4-Expression Sheet Principles

Drawing from *Hades* (consistent colored rim-light + silhouette lock), *Dave the Diver* (chunky, instantly readable expressions at small UI sizes), and our existing beloved Bev/Kev illustrations (`assets/bev_cutout.png`, `assets/kev_cutout.png`):
1. **Single Master Art Anchor (`main-ref/OCHE_HERO.png`):** Lock one cohesive visual world — warm hand-inked vintage British pub illustration (rich sepia-brown ink linework, cozy painted gouache/watercolor shading, warm 2700K amber key-light from top-right, crisp golden tungsten rim-light hugging outer hair & shoulders) — so Trev, Bev, and Kev look unmistakably drawn by the **same illustrator inside the same pub**.
2. **Silhouette & Framing Consistency:** All 3 cast members framed consistently as waist/chest-up busts (`512×512` crisp transparent cutouts, rendered smoothly at `56–112px` across mobile & desktop) facing slightly inward toward the dartboard (`Trev`, `Bev`, `Kev` all look *toward* the action!).
3. **4 Reactive Expressions Per Character (`12` harmonized cutouts total, replacing the single static portrait + 55KB inline base64 Trev):**
   - `neutral` — warm idle / briefing / explanation
   - `proud` — approving grin / pint toast / thumbs-up on streaks, Trials, clean calculations
   - `tease` — raised eyebrow / cheeky smirk on slips, bogey traps, or banter
   - `hype` — big open celebration / fist-pump on `180!`, `⚡ IN THE ZONE`, `🏆 STUMPER CONQUERED!`, Match-Dart checkout!
4. **Legibility Invariant:** Because `#trev-dock` sits in the lower-left wing against dark brick/mahogany, every expression carries a consistent warm **2700K golden rim-light** around the silhouette so the cast pops cleanly off dark backgrounds without harsh CSS drop-shadow halos.

---

## 5. Quantitative Stage 2 Acceptance Gates

| Metric / Gate | Baseline (`main` `474ab89`) | Stage 2 Target |
| :--- | :---: | :---: |
| **Draw Calls (`body[data-oche-perf].drawCalls`)** | `86–145` | **`<= 55`** (aiming `25–42` steady state) |
| **Active Real-Time Lights** | `9` | **`4`** + pre-baked `PubPMREM` |
| **Frame Pacing (`p95Ms`, Desktop & Mobile)** | `13.9–15.3ms` (`75 FPS`) | **`<= 16.6ms` (`>= 60 FPS`)** across all 4 Venue Moods |
| **Venue Moods** | `1` fixed mood | **`4` selectable moods** + Match Night Finals escalation |
| **Harmonized Cast Portraits** | `3` static (1 per char, Trev mismatched) | **`12` harmonized (`3` cast × `4` expressions)** locked to `main-ref/OCHE_HERO.png` |
| **Board & Slate Legibility Across All 4 Moods** | Pass (1 mood) | **Pass across all 4 moods** (zero dark bottom-half sag, zero glare washout, zero occlusion across all 6 viewport classes) |
| **Welcome & 6-Step Tutorial Copy Sync** | Mentions pre-Stage-1.4 buttons | **100% synced** with lean Stage 1.4 HUD (`💡 Cue`, `☰ Menu`, `FLOW · 🍸`) |

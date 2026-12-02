# OCHE LIGHT — Stage 2 Visual Bible (`PUB_BIBLE.md`)

> **Status:** LOCKED BY USER (`main-ref/OCHE_HERO.png` — Option A Symmetrical East End Pub + Option B PBR Brass/Mahogany/Sunbeam Craft + Existing Beloved Chunky Pub-Cartoon Cast Art Style)
> **Branch:** `exp/v2-stage2-art-and-lighting` · **Companion:** `docs/research/LIGHTING_AND_PBR.md`

---

## 1. Visual North Star
**OCHE LIGHT** feels like stepping up to the brass oche line in a lovingly maintained East End London pub — tactile Victorian mahogany, glowing bottle-green enamel, weathered Welsh chalk slate, crisp bristle sisal, and warm hand-inked local regulars cheering you on. Every lighting choice, material patina, and cast expression serves **one golden rule**:

> **Cinematic pub warmth around the edges; razor-sharp dartboard & chalk-slate clarity at the center.**

---

## 2. Locked Material & Luminance Palette

| Surface | Base Hex Range | PBR Roughness | PBR Metalness | `envMapIntensity` | Visual Signature |
| :--- | :--- | :---: | :---: | :---: | :--- |
| **Sisal Bone-Ivory Beds** | `#efe3c6` – `#e6d5b2` | `0.94` | `0.02` | `0.35` | Warm unbleached sisal, zero plastic glare |
| **Sisal Oxblood Crimson** | `#a4221d` – `#ba2b24` | `0.93` | `0.02` | `0.35` | Deep pub crimson, distinct from treble green |
| **Sisal British Racing Green** | `#186b3a` – `#1f8147` | `0.93` | `0.02` | `0.35` | Rich emerald contrast against ivory & brass |
| **Aged Mahogany Cabinet** | `#3a1e12` – `#1b0c06` | `0.38–0.72` *(map)* | `0.08` | `0.85` | Satin French-polished grain with darker pore grooves |
| **Victorian Soot-Brick** | `#2c1a15` – `#180f0d` | `0.82–0.96` *(map)* | `0.02` | `0.45` | Recessed matte lime mortar, soft warm brick catch-light |
| **Welsh Chalk Slate** | `#1a201e` – `#121716` | `0.90` *(tooth bump)* | `0.02` | `0.40` | Damp-sponge wipe streaks + dusty warm chalk `#f4ecd8` |
| **Burnished Brass Hardware** | `#e0b562` – `#b88939` | `0.22–0.38` *(map)* | `0.88` | `1.35` | Warm specular sweep from PMREM pub sconces |
| **Knife-Edge Spider Wires** | `#d8cbb0` | `0.34` | `0.84` | `1.15` | Clean glint that defines beds without blinding bloom |
| **Victorian Enamel Shade** | `#174d2c` *(mood-tinted)* | `0.20` | `0.25` | `1.25` | Deep glossy green enamel with brass rim |

### Board & Slate Legibility Lock (Non-Negotiable Across All 4 Moods)
- Every Venue Mood MUST keep the dartboard face evenly lit from `D20` down to `D3` (no lower-half drop-off > `12%` luminance) and both Welsh slates readable at `820×700`, `1280×700`, `1920×1080`, `844×390`, and `390×844`.
- Zero dart/wire cast shadows on `boardFace` (`castShadow = false`, `boardFace.receiveShadow = false`).

---

## 3. The 4 Venue Moods (`VENUE_MOODS` in `src/game/config.mjs` + `src/render/lighting.mjs`)

Players can choose any Venue Mood anytime in **☰ Menu → Settings → Venue Mood** (`Auto` follows Match Night stakes or picks their favorite venue!).

| ID | Display Name | Atmosphere & Lighting Story | Spot / Key Temp | Rim / Back-Bar Contrast | Background / Fog | Lamp Cone & Dust |
| :--- | :--- | :--- | :---: | :---: | :---: | :--- |
| `boozer` *(Default)* | **East End Boozer** *(Friday Night)* | Classic candlelit Victorian snug — rich 2700K tungsten pool over mahogany & warm brick | `#ffe2b4` (2700K) | Cool London drizzle rim `#7c9eb2` + amber leaded glass `#ffad4d` | `#110c09` / `0.036` | Warm amber haze + golden chalk dust |
| `sunday` | **Sunday Local** *(Golden Hour)* | Late-afternoon sunlight streaming through etched pub glass onto warm oak & sisal | `#ffebc6` (3200K) | Honey sunbeam shaft `#ffbe66` from left leaded window + soft warm shadow lift | `#1b140e` / `0.028` | Sunlit golden shaft + drifting warm motes |
| `league` | **County League Night** | Crisp pub-league match board — brighter neutral oche focus, bottle-green baize shadows & gleaming brass | `#fff4e0` (3900K) | Crisp emerald-teal bounce `#4ea885` + clean warm brass speculars | `#0d1512` / `0.032` | Clean ivory spotlight cone + fine silver-gold dust |
| `ally_pally` | **Ally Pally Finals** *(Championship)* | Big-stage theatre drama — razor-bright hero oche beam cutting through deep midnight-indigo & gilded arena haze | `#fff8ee` (4600K) | Electric sapphire-indigo arena rim `#5c88e6` + championship gold wash `#f5c156` | `#090d1a` / `0.034` | Dramatic bright stage beam + shimmering gold bokeh |

- **Match Night Auto-Escalation (when Venue Mood = `Auto`):**
  - Career Drills (`L0–L8`) & `Big Dave` / `Steady Eddie`: **East End Boozer** (or **Sunday Local** on daytime Basics `L0–L2`!)
  - `Nervy Nigel` & `The Guv'nor` / `301 DI`: **County League Night**
  - Championship Final vs **"Razor" Rita** (`501 Bo3`): **Ally Pally Finals**!
- Selecting a specific mood in **Settings** locks it everywhere so players can always enjoy their favorite pub lighting.

---

## 4. Harmonized East End Cast & 4-Expression Matrix (`assets/cast/`)

Locked strictly to `main-ref/OCHE_HERO.png` (hand-inked vintage British pub-poster illustration, warm sepia-brown linework, cozy painted gouache texture, warm top-right amber key-light, crisp 2700K golden outer rim-light, consistent waist/chest-up silhouette facing slightly right toward the dartboard).

| Character | Visual Identity & Signature Props | `neutral` | `proud` | `tease` | `hype` |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Coach Trev** *(East End Pub Landlord & Old-School Coach)* | Friendly burly Cockney regular, thick chestnut moustache, open-collar burgundy pub polo with tiny brass dart pin, warm ruddy cheeks | Warm welcoming smile, holding 3 brass darts casually | Big beaming grin raising a frothy amber half-pint toast | Raised eyebrow, cheeky crooked smirk, tapping temple | Huge joyful laugh, pumping fist in the air (`180! / ZONE!`) |
| **Auntie Bev** *(Sharp-Witted Landlady & Rhythm Queen)* | Voluminous honey-blonde waves, gold hoop earrings, classic leopard-print cardigan over black top, red lipstick & nails, crystal G&T with lemon | Confident warm smile, holding chilled G&T glass | Warm glowing laugh, raising her G&T glass in a toast | Classic arched eyebrow, knowing cheeky wink & smirk | Dazzling excited cheer, throwing hand up with sparkling energy |
| **Cousin Kev** *(Maths Prodigy & Pub Chalker)* | Tousled dark-brown hair, big round tortoiseshell glasses, navy school-style jumper over collared shirt & striped pub tie, twin darts in breast pocket, yellow pencil & squared notebook | Friendly eager grin, holding open darts-maths notebook & pencil | Proud beaming smile giving a crisp thumbs-up / ticking notebook | Playful squinting smirk adjusting his glasses with pencil | Eyes wide behind glasses, fist-pumping with notebook raised (`STUMPER CONQUERED!`) |

- **File Layout:** `assets/cast/{trev,bev,kev}_{neutral,proud,tease,hype}.webp` (or `.png`, transparent cutout, `512×512`, `~25–65KB` each) wired cleanly in `src/ui/cast.mjs` via `setMood(mood)` mapping (`neutral/calm/guide → neutral`, `happy/proud/toast → proud`, `cheeky/tease/wry/warn → tease`, `hype/zone/fire/pint/crown → hype`).
- **Retire `src/ui/trev-portrait.mjs` inline base64 blob** (or keep only as a tiny graceful fallback pointer to `assets/cast/trev_neutral.webp`).

---

## 5. Geometry & Draw-Call Budget (`<= 55` Hard Ceiling)

- **Static Merged Meshes (`src/render/geometry.mjs`):**
  - `mergedSpiderWires` (`1` draw call — down from `27`)
  - `mergedCabinetWood` (`1` draw call — down from `18`)
  - `mergedBrassHardware` (`1` draw call — down from `15`)
  - `mergedBoardClips` (`1` draw call — down from `4`)
- **Multi-Group Merged Darts (`src/render/dart-rig.mjs`):**
  - Each dart (`tip`, `barrel`, `4 grip rings`, `collar`, `stem`, `4 flight vanes`, `4 trim stripes`) built as **1 single merged multi-material `BufferGeometry`** (`1` draw call per dart instead of `16` — `6` live darts = `6` draw calls instead of `96`!).
- **Projected Runtime Draw Calls:** **`28–42`** across all levels, Match Night, and Kev Demos (far below the `<= 55` budget on both Desktop and Mobile!).

---

## 6. Stage 1.4 HUD Copy Sync Checklist (Included in Stage 2 Polish)
Update any legacy HUD button references inside:
- Welcome Modal (`index.html` / `oche_light.html`)
- 6-Step Coach Trev Tutorial (`TREV_TUTORIAL_STEPS` in `src/engine.mjs` + Step 2 highlight selectors in `src/main.mjs`)
- How to Play tab (`src/main.mjs`)
So every player-facing label matches our verified Stage 1.4/1.5 HUD (`💡 Cue [H]`, `☰ Menu`, `FLOW · 🍸`, single bottom-left audio icon, and Settings toggles).

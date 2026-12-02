# OCHE LIGHT — Project Status & Round Tracker

- **Active Branch:** `exp/v2-stage1-research-design` (branched cleanly off `exp/phase18-voices-and-touch-ux` `8297eba`; `main` untouched at `1389a13`)
- **Current Stage:** Research Gate 1 **COMPLETE** → Awaiting User Review to lock `docs/design/GAME_DESIGN.md`
- **Zero-Build Sync:** `index.html === oche_light.html` (`16,145` lines — scheduled for ES-module split before Stage 1 Build Rounds)

## Roadmap Checkpoints
- [x] **Step 0:** Refresh `AGENTS.md` for real 10-level, 240-clip, Flow/Bev Bank architecture
- [x] **Step 1:** **Research Gate 1** (`docs/research/PROGRESSION_AND_FLOW.md`, `THROW_FEEL_AND_AUDIO.md`, `INTERNAL_FRICTION_AUDIT.md`)
- [ ] **Step 2:** **Design Lock** (`docs/design/GAME_DESIGN.md` + baseline Fun-Proxy & Flow progression metrics)
- [ ] **Step 3:** **Zero-Build Modular Split + Automated Critics** (`src/render/*`, `src/audio/*`, `src/ui/*`, `tools/playcheck.mjs`, `tools/perfcheck.mjs`, `tools/audiocheck.mjs`)
- [ ] **Step 4:** **Stage 1 Parallel Build → Critic Rounds** (Career Ladder, Flow/Bev tuning, Trial formats, Progressive HUD, Throw Feel & Normalized Audio Mix)
- [ ] **Step 5:** **Research Gate 2 + Locked Reference Tree** (`main-ref/OCHE_HERO.png` → ~18 locked venue/cast/material refs)
- [ ] **Step 6:** **Stage 2 Parallel Build → 5-Critic Rounds** (Art Direction, PMREM/PBR Lighting, 4 Venue Moods, 4-Expression Cast & 60fps Lock)

## Baseline Metrics (Measured 2026-12-02)
- `sim/smoke-check.mjs`: **PASS** (`93` engine exports, `240` MP3 clips / `278` wired refs, `19` interactive Kev demos)
- `sim/run-matches.mjs --legs 80`: **PASS** (`1,200` matches in `34ms`, `42.5%–64.1%` 5-bot win spread, `0%` core D1 slogs)
- **Audio Audit (240 MP3s):** `8.8 dB` loudness spread (`-23.7` to `-14.9 dB`), `1` `0.0 dB` peak (`bev_reply_straw.mp3`), `1` `-0.3 dB` peak (`trev_pass_kev_1.mp3`) — queued for `-16 LUFS / -1.5 dBTP` batch normalization + `tools/audiocheck.mjs`.
- **Browser Critics (`playcheck`, `perfcheck`):** Not yet built (scheduled in Step 3).

## Key Open Decisions for `docs/design/GAME_DESIGN.md`
1. **East End 5-Rival Pub Ladder:** Track `W–L` & unlock signature dart sets/coasters per rival (`Big Dave → Eddie → Nigel → Guv'nor → Rita`), keeping Free Sparring always open?
2. **Signature Pub Trials:** Upgrade Level 1 (Mini Bob's 27), Level 6 (Mini Catch 40), and Level 7 (121 Climb) Trials?
3. **Flow & Bev Bank Upgrades:** Sharper speed differentiation + 3 audible/visual Flow tiers + `🔥 SAVED IT!` clutch recovery + spend `🍸 Bev` in Pub Trials too?
4. **HUD Declutter & Drawer Split:** Move 6 settings rows out of Career → dedicated `Settings` tab, drop legacy `HD` button from Trev's corner card, and hide `🍸 Bev` / advanced pills on Level 0?

---
name: oche-mobile-ux-audit
description: >-
  Use this skill when auditing or modifying Oche Light HUD layouts, tutorials,
  pre-level briefings, Chalk Pad, Oche Grip Pad, 3D board framing, or responsive CSS
  across mobile portrait, mobile landscape, and desktop viewports.
---

# Oche Light — Mobile-First Visibility & Multi-Viewport UX Audit

Follow this runbook whenever changing `index.html`, `assets/oche.css`, `src/main.mjs`, or `src/ui/*`.

## 1. Core Layout & Readability Floors
- **1-Bar Portrait Broadcast Header (`<= 780px`):** Keep Row 1 single-line with compact `36×36px` icon controls (`💡` / `🔊` / `☰`) + compact `⚡% · 🍸` Flow; keep duplicate desktop `.mobile-dup` score rows hidden; dock input decks flush to `bottom: max(8px, env(safe-area-inset-bottom))`.
- **Dynamic 3D Board Window Solver (`state._pWin`):** Never hardcode static portrait camera Y/Z offsets — let the live frustum solver frame `R_BOARD = 2.26` inside the exact open `[topPx, bottomPx]` band between the header and active input deck.
- **Typography & Touch Targets:**
  - Pre-level **Story Deck** (`#trev-theater` on `<= 780px` & `body.phone-landscape`): 1 idea per swipe card (`scroll-snap-type: x mandatory`), `19–20px` rule titles, `15.5–16px` body copy, `44–46px` primary CTAs, zero internal card scrolling, 1-tap quick-launch on Slide 1.
  - Tutorials & Coach Tips: `>= 13.5–14px` readable mobile copy; suppress duplicate `#feedback-strip` during active tutorials/demos; use the `44×44px` **Coach Avatar Chip** (`m-coach-peek`) during active throwing/numpad input so the board stays clear.
  - Touch controls: `>= 36–46px` tap height across Pub Till, Chalk Pad, Oche Grip Pad, Drawer 5-Tab Bottom Pub Hub (`#drawer-m-nav`), Golden 44 & Real Oche.
- **High-Visibility Dart Hit Readout:**
  - Progressive 3-slot broadcast bar (`YOU: ① D5 · ② S20 · ③ ·`) updating per dart with ring-coded chips and zero point-value spoilers.
  - Luminous 3D landed-bed highlights + non-overlapping 3D floating pin badges (`2× T20`, `① D5`) with 4-pass AABB de-collision and GPU texture disposal in `clearGroup()`.
- **Left-Handed Mirroring (`body.left-handed`):** Verify toggling `Throwing Hand: Left` mirrors the vertical `HI/LO` rail, rim-lit foreground 3D hand dart, and Coach Avatar Chip cleanly and persists across reload.

## 2. Mandatory 4-Viewport Live Chrome Matrix
Test via the `browser` subagent against bare `http://localhost:8767/index.html` across:
1. **Desktop (`1280×700`):** Classic 2-column Theater & classic drawer untouched; `#m-sound-btn` & `#drawer-m-nav` hidden; `<= 55` draw calls.
2. **Mobile Portrait Standard (`390×844`):** `0px` horizontal overflow; open 3D board window `>= 420px` with dartboard centered; foreground 3D hand dart gleaming and unclipped above `#aim-gauge-panel`; Story Deck swipe & 5-Tab Bottom Pub Hub working.
3. **Mobile Portrait Compact (`375×667` iPhone SE):** `0px` horizontal overflow; Row 1 single-line without wrapping; full dartboard (`D20`–`D3`) unclipped; `48px` 5-tab bar crisp.
4. **Mobile Landscape (`844×390`):** `0px` horizontal overflow; wing-docked layout clean; `#trev-bubble` unclipped; Oche hint untrimmed; zero tutorial pin collisions.

Always inspect the host-verified screenshot from `BROWSER_HOST_FACTS` directly using `read_file` before reporting done.

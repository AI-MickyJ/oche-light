# Research Brief 2 — High-Speed Dart Feel, Rhythm Kinesthetics & Audio Mix

> **Scope:** Research Gate 1 (`exp/v2-stage1-research-design`). Grounded in real high-speed slow-motion darts physics, sports rhythm-meter game feel, and an automated `ffmpeg` audit of all **240** OCHE LIGHT MP3 voice clips.

## 1. High-Speed Slow-Mo Dart Physics (To Rebuild Procedurally in Code)
Real 240fps–1000fps darts footage isolates four distinct mechanical phases that immediately make a 3D dart feel like real weighted tungsten rather than a sliding mesh:

1. **In-Flight Damped Aerodynamic Wobble:**
   - Imperfect release imparts slight yaw/pitch torque; the flight acts as a restoring anchor producing damped harmonic oscillation mid-air.
   - **Gameplay Coupling:** Beat 1 (`FOCUS`) directly drives visible flight stability—a `LOCKED IN` green grip flies dead-true like a laser; a `SNATCHED` red grip visibly fishtails slightly along the arc before settling!
2. **Entry Pitch Angle & Sisal Tail Whip (Impact Micro-Physics):**
   - Darts arrive on a downward parabolic arc (`+6°` to `+12°` tail-up). The steel point stops *instantaneously* in compressed sisal while the heavier rear tungsten barrel & shaft carry forward inertia—causing a violent, fast **damped spring whip around the tip pivot** (`~150–210ms`, frequency `~24–32 Hz`, amplitude scaling with throw velocity & grip cleanliness).
   - **Upgrade:** Add a per-dart spring-damper quiver state (`quiverAmp`, `quiverPhase`, `quiverDecay`) + subtle puff of 4–6 tiny warm sisal/chalk dust specks on treble/double/bull impacts.
3. **Spider-Wire Elastic Bounce-Out:**
   - Hitting galvanized steel wire is a high-restitution elastic collision: instant backward recoil, sharp metallic *tink/ring*, and fast angular tumble downward off the board face.
   - **Upgrade:** Upgrade bounce-outs from a gentle fall into a snappy recoil impulse + tumble spin + metallic wire-ring transient!
4. **Congested Grouping / Guide-Dart Glancing:**
   - We already calculate `evaluateBedLie` (`blocked` vs. `guide`). Adding a tiny visible flight-brush/settle animation when a dart slides along a `GUIDE DART` makes the physical mechanic unmistakably legible.

## 2. Rhythm-Meter Kinesthetics & "Juice"
From sports 3-click meters (*Everybody's Golf*) and rhythm/action feel studies:
- **Clutch Micro-Hitstop (`35–45ms`):** Only on rare peak moments (**180 third dart**, **Match-Dart Double pin**, **Pub Trial final clincher**) — a crisp 2–3 frame impact freeze + tiny camera dolly-punch (`fov` / `z` dip `-0.18` easing back over `240ms`) sells massive kinetic weight without slowing rapid drills.
- **Harmonic Streak Pitch Escalation:** Subtle upward pentatonic pitch steps (`+1` semitone per streak hit up to `+5`, resetting cleanly on miss) on Pub Till confirm & board-hit chimes condition Flow rhythm subconsciously.
- **3-Beat Throwing Hand Sync:** Tie subtle scale/drawback/tremor motion on `#hand-darts` directly to the active aiming phase (draw back on Beat 1, steady hold on Beat 2/3, crisp upward flick on release; micro-tremor during uncalmed Match-Dart Nerves).

## 3. Automated 240-Clip Audio Mix Audit (`ffmpeg volumedetect`)
Measured across **all 240 MP3s** in `assets/trev_voice/` (`24 kHz` mono):

| Speaker | Clips | Mean Volume (Range) | Max Peak | Issues Found |
| :--- | ---: | :--- | ---: | :--- |
| **Trev** | 164 | `-18.5 dB` (`-23.7` to `-14.9 dB`) | `-0.3 dB` | **`8.8 dB` swing**, `1` near-clip (`trev_pass_kev_1.mp3`), `3` quiet (`lesson_l4.mp3 -23.7 dB`, `bev_bust.mp3 -23.4 dB`, `tut_step1_cabinet.mp3 -22.5 dB`), `10` hot (`> -15.5 dB`) |
| **Kev** | 49 | `-19.0 dB` (`-22.7` to `-15.5 dB`) | `-0.6 dB` | **`7.2 dB` swing**, `kev_memorise_trebles_heart.mp3` quiet (`-22.7 dB`) |
| **Bev** | 27 | `-19.0 dB` (`-22.1` to `-15.3 dB`) | **`0.0 dB`** | **`bev_reply_straw.mp3` hits `0.0 dB` peak (clipping)**; `bev_voice_roast_trev_2.mp3` hot (`-15.3 dB`) |

### Concrete Audio Fixes (`tools/audiocheck.mjs` + Web Audio Bus)
1. **Batch EBU R128 Normalization (`-16 LUFS`, `-1.5 dBTP` ceiling):** Eliminates the `8.8 dB` speaker/clip volume jumps and fixes the `0.0 dB` peak on `bev_reply_straw.mp3` in one automated script, enforced continuously by `tools/audiocheck.mjs`.
2. **Cohesive Pub Acoustic Bus:** Add a very subtle (`-30 dB` nominal) warm East End pub room-tone murmur bed that **auto-ducks `-8 dB`** whenever Trev/Kev/Bev speak, plus ring-pitched sisal thuds (deeper thump on Bull, tighter punch on Treble, bright ping on Spider Wire) and subtle chalk-scratch foley.

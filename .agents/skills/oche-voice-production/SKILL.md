---
name: oche-voice-production
description: >-
  Use this skill when adding, editing, auditing, or replacing Coach Trev, Auntie Bev,
  or Cousin Kev studio voice clips in assets/trev_voice/, running speech prosody
  checks, hosting a local Audition Board for user approval, or normalizing loudness.
---

# Oche Light — Cast Voice Production & Prosody QA Runbook

Read [assets/trev_voice/AGENTS.md](../../../assets/trev_voice/AGENTS.md) before touching any audio file.

## 1. Golden Rules Before Generating Audio
- **Studio-dry real-human references ONLY:** Never use VoiceDesign for UK regional accents and never use reverberant room audio ("toilet reverb"). Keep Bev locked to **Candidate A Fixed (Neah)** and Trev locked to the clean zero-stammer reference (`ref_trev_fluent_clean.wav`).
- **Audition-first for voice changes:** When auditioning a new voice or accent tweak, generate 3–5 representative clips into scratch (`/Users/samsepi0l/.gemini/antigravity/brain/<conversation-id>/scratch/bev_audition_board`), serve them on `http://localhost:8768/index.html`, listen to EVERY clip yourself via `read_file`, and get the user's explicit sign-off BEFORE overwriting clips in `assets/trev_voice/`.
- **Clean British orthography:** Never write synthetic slang apostrophes (`"for ya"`, `"darlin'"`) in TTS input or phonetic `"trebble"` in subtitles. Keep `manifest.json` `.text` and UI subtitles in `src/` 1-to-1 word-for-word.

## 2. Natural Flow & Prosody Generation
1. Run TTS scripts through `format_natural_tts(text, speaker)` in [tools/prosody_audit.py](../../../tools/prosody_audit.py) so clause em-dashes (`—`) become clean breath-first full stops while display subtitles stay untouched.
2. Generate **Best-of-3 to Best-of-4 takes** per clip and score each take with `score_prosody(whisper, mp3_path, expected_text)` from `tools/prosody_audit.py` (target `flow_score >= 82/100`, `0` leading-word repeats, `0` phantom mid-phrase pauses `>= 0.28s`, `0` clipped tails).
3. Audit full cast or single speaker flow anytime:
   ```bash
   python3 /Users/samsepi0l/.gemini/antigravity/scratch/oche-light/tools/prosody_audit.py --speaker all --top 20
   ```

## 3. Normalization, Ear-Check & Manifest Sync
1. Normalize new/edited clips to broadcast standard (`-16.4 LUFS` integrated / `<= -1.5 dBTP` true peak, `10ms` anti-click onset fade):
   ```bash
   node /Users/samsepi0l/.gemini/antigravity/scratch/oche-light/tools/normalize-audio.mjs --only-failing
   ```
2. **Mandatory ear verification:** Listen directly to every newly added or changed `.mp3` via `read_file` to catch phonetic glitches (`"oche"` = *ockey*, `"treble"`, `"Weymouth"` = *Way-muth*, male voice hallucinations on short lines) that automated scorers can miss.
3. Update `assets/trev_voice/manifest.json` (`file`, `text`, `bytes`, `speaker`) for every added/edited clip, keeping subtitle copy synced with `src/engine.mjs` / `src/ui/cast.mjs` / `src/main.mjs`.
4. Run strict automated gates:
   ```bash
   node /Users/samsepi0l/.gemini/antigravity/scratch/oche-light/tools/audiocheck.mjs --strict
   node /Users/samsepi0l/.gemini/antigravity/scratch/oche-light/sim/smoke-check.mjs
   ```
5. Bump `?v=N` via `.agents/skills/oche-release-qa/scripts/bump-version.mjs` so browser & Service Worker caches fetch the new MP3s.

# Oche Light — Cast Voice & Audio Rules (`assets/trev_voice/`)

## Voice Casting & Reference Locks
- **Studio-dry real-human references ONLY:** Never use VoiceDesign for UK regional accents (drifts to Australian/American/posh) and never clone from reverberant room audio ("toilet reverb").
  - **Coach Trev (`trev`):** Fluent zero-stammer East London Cockney reference (`ref_trev_fluent_clean.wav` — never a stammering onset like `"He, he is!"`).
  - **Auntie Bev (`bev`):** User-approved natural `35–38yo` East London Cockney studio-dry reference (**Candidate A Fixed / Neah**).
  - **Cousin Kev (`kev`):** Pre-teen bright British darts prodigy reference.
- **Audition-first rule (Non-Negotiable):** Before replacing a character's voice bank or introducing a new speaker, generate a short audition pack, host a playable Audition Board on `localhost:8768`, listen to every take yourself via `read_file`, and get the user's explicit sign-off BEFORE batch rendering into `assets/trev_voice/`.

## Orthography, Phonetics & Natural Flow
- **Clean British English only:** Keep `manifest.json` subtitles and in-game UI subtitles in proper British English (e.g., `"treble"`, never `"trebble"`) and synced 1-to-1 with spoken audio — zero mismatched or spliced sentences.
- **Zero fake slang apostrophes in TTS input:** Avoid synthetic phonetic slang like `"for ya"` or `"darlin'"` (causes unnatural `"you"` distortion or American vowel drift); write clean natural British phrasing and let the cloned East London reference carry the accent.
- **Breath-first punctuation:** Run TTS input through `format_natural_tts()` from `tools/prosody_audit.py` (splits clause em-dashes `—` into crisp full stops while preserving display subtitles unchanged).
- **Known phonetic traps to ear-verify:** `"oche"` (*ockey*), `"treble"`, `"Weymouth"` (*Way-muth*), and short clipped lines like `"Too right"` (use `"Dead right he will!"` to avoid male voice hallucination on Bev).

## Mandatory QA Gates Before Committing Audio
1. **Prosody & Whisper check:** Score every new/edited clip with `tools/prosody_audit.py` (`score_prosody()`, target `>= 82/100`, zero leading-word repeats, zero phantom mid-phrase pauses, zero clipped tails).
2. **2-Pass EBU R128 loudness normalization:** Normalize to `-16.4 LUFS` integrated / `<= -1.5 dBTP` true peak with `10ms` anti-click onset fades (`node tools/normalize-audio.mjs --only-failing`).
3. **Mandatory ear verification:** Listen directly to every newly added or modified MP3 using `read_file` BEFORE showing to the user or committing.
4. **Automated gate & manifest sync:** Run `node tools/audiocheck.mjs --strict` (MUST be `100% PASS`, `0` peak violations), update `assets/trev_voice/manifest.json` (`file`, `text`, `bytes`, `speaker`), and bump `?v=N` in `src/audio/voices.mjs` so browser/SW caches serve the updated audio.

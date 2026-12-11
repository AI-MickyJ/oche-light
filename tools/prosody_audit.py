#!/usr/bin/env python3
"""
OCHE LIGHT — Automated Speech Prosody & Flow Auditor (tools/prosody_audit.py)
Uses local Apple Silicon mlx-audio Whisper (word timestamps) + scipy/soundfile signal analysis
to objectively score speech naturalness and sentence flow across all cast clips (Trev, Bev, Kev):

  1. Phantom mid-phrase pauses (>= 0.28s silence inside a clause with no punctuation boundary)
  2. Dead-air stalls (>= 0.72s internal silence)
  3. Smashed sentence boundaries (< 0.05s gap across '.', '!', '?', or '—')
  4. Speaking-rate whiplash (rolling 4-word window pace spikes > 6.2 wps or stalls < 1.6 wps)
  5. Abrupt clipped endings (high RMS energy in final 35ms)
  6. Word accuracy, stutters/repeats, and onset glitches

Also exports `format_natural_tts()` for breath-first punctuation (converting clause-splitting
em-dashes into clean full stops while keeping display subtitles untouched) and `score_prosody()`
so voice renderers can pick the smoothest-flowing Best-of-N take automatically.
"""
import argparse
import json
import re
import subprocess
import sys
import time
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
VOICE_DIR = ROOT / 'assets' / 'trev_voice'
MANIFEST_PATH = VOICE_DIR / 'manifest.json'

sys.path.insert(0, str(ROOT / 'tools'))
from voice_audit import normalize_tokens, find_repeats, token_wer


def format_natural_tts(text: str, speaker: str = 'bev') -> str:
    """
    Convert display subtitle text into clean, breath-friendly spoken British English for TTS.
    Display subtitles in manifest.json stay untouched!
    - Turns clause-splitting em-dashes into clean full stops so TTS takes a natural breath.
    - Expands darts shorthand (T20, D16, treble, oche, G&T) without awkward slang apostrophes.
    """
    t = (text or '').strip()
    t = t.replace('–', '—')

    # Convert em-dashes between substantial clauses into clean full stops for natural breath resets
    parts = re.split(r'\s*—\s*', t)
    if len(parts) > 1:
        rebuilt = [parts[0].strip()]
        for nxt in parts[1:]:
            prev = rebuilt[-1]
            nxt_s = nxt.strip()
            if not nxt_s:
                continue
            prev_words = len(re.findall(r"[A-Za-z0-9']+", prev))
            nxt_words = len(re.findall(r"[A-Za-z0-9']+", nxt_s))
            if prev_words >= 4 and nxt_words >= 4:
                if not prev.endswith(('.', '!', '?')):
                    rebuilt[-1] = prev + '.'
                nxt_s = nxt_s[0].upper() + nxt_s[1:] if len(nxt_s) > 1 else nxt_s.upper()
                rebuilt.append(nxt_s)
            else:
                rebuilt[-1] = f'{prev}, {nxt_s}'
        t = ' '.join(rebuilt)

    # Darts & British pronunciation polish (zero forced slang like "for ya" or "darlin'")
    t = re.sub(r'\b([Tt])reble(s?)\b', r'\1rebble\2', t)
    t = re.sub(r'\b([Oo])che\b', lambda m: ('Ocky' if m.group(1) == 'O' else 'ocky'), t)
    t = re.sub(r'\bMarbella\b', 'Marbaya', t)
    t = re.sub(r'\bWeymouth\b', 'Way-muth', t)
    t = re.sub(r'\bT(\d+)\b', r'trebble \1', t)
    t = re.sub(r'\bD(\d+)\b', r'double \1', t)
    t = re.sub(r'\bS(\d+)\b', r'single \1', t)
    t = t.replace('Golden 44', 'Golden forty-four')
    t = t.replace('G&T', 'gin and tonic')
    t = t.replace('+', ' plus ')
    t = re.sub(r'\s+([,.!?])', r'\1', t)
    t = re.sub(r'\s{2,}', ' ', t).strip()
    return t


def _load_mono_24k(audio_path: Path):
    """Read WAV directly or decode MP3 via ffmpeg to float32 mono 24kHz."""
    import numpy as np
    if str(audio_path).lower().endswith('.wav'):
        import soundfile as sf
        y, sr = sf.read(str(audio_path), dtype='float32')
        if y.ndim > 1:
            y = y.mean(axis=1)
        return y, sr
    raw = subprocess.check_output([
        'ffmpeg', '-v', 'error', '-i', str(audio_path),
        '-f', 'f32le', '-acodec', 'pcm_f32le', '-ac', '1', '-ar', '24000', '-'
    ])
    return np.frombuffer(raw, dtype=np.float32), 24000


def _script_boundary_map(script_text: str) -> tuple[set[tuple[str, str]], set[tuple[str, str]]]:
    """
    Extract normalized (prev_word, next_word) pairs that cross punctuation in the script:
      - sentence_pairs: cross '.', '!', '?', '—'
      - any_punct_pairs: cross sentence breaks OR ',', ';', ':'
    """
    sentence_pairs = set()
    any_punct_pairs = set()
    # Tokenize keeping punctuation markers
    raw = re.findall(r"[A-Za-z0-9']+|[.!?,;:—–]", (script_text or '').lower())
    prev_w = None
    saw_sent = False
    saw_any = False
    for tok in raw:
        if tok in ('.', '!', '?', '—', '–'):
            saw_sent = True
            saw_any = True
        elif tok in (',', ';', ':'):
            saw_any = True
        else:
            norm = normalize_tokens(tok)
            w = norm[0] if norm else tok.strip("'")
            if not w:
                continue
            if prev_w is not None:
                if saw_sent:
                    sentence_pairs.add((prev_w, w))
                if saw_any:
                    any_punct_pairs.add((prev_w, w))
            prev_w = w
            saw_sent = False
            saw_any = False
    return sentence_pairs, any_punct_pairs


def score_prosody(whisper, audio_path: Path, script_text: str) -> dict:
    """
    Run Whisper word-timestamp alignment + acoustic tail check on audio_path and compute
    an objective 0..100 `flow_score` plus detailed prosody diagnostics.
    """
    import numpy as np
    out = whisper.generate(str(audio_path), language='en', word_timestamps=True, condition_on_previous_text=False)
    asr = (out.text or '').strip()
    words = []
    for seg in (getattr(out, 'segments', None) or []):
        for w in (seg.get('words') or []):
            wt = (w.get('word') or '').strip()
            if not wt:
                continue
            words.append({
                'word': wt,
                'norm': (normalize_tokens(wt) or [wt.lower()])[0],
                'start': float(w.get('start', 0.0)),
                'end': float(w.get('end', 0.0)),
                'prob': float(w.get('probability', 0.5)),
            })

    y, sr = _load_mono_24k(Path(audio_path))
    dur = len(y) / max(1, sr)

    ref_tok = normalize_tokens(script_text)
    hyp_tok = normalize_tokens(asr)
    wer = token_wer(ref_tok, hyp_tok)
    recall = sum(1 for t in ref_tok if t in hyp_tok) / max(1, len(ref_tok))
    ref_reps = set(find_repeats(ref_tok))
    extra_reps = [r for r in find_repeats(hyp_tok) if r not in ref_reps]
    p0 = words[0]['prob'] if words else 0.0
    extra_lead = 1 if (len(hyp_tok) >= 2 and ref_tok and hyp_tok[0] != ref_tok[0] and hyp_tok[1] == ref_tok[0]) else 0
    extra_words = max(0, len(hyp_tok) - len(ref_tok) - 2)

    # Gap & pause prosody analysis
    sent_pairs, punct_pairs = _script_boundary_map(script_text)
    phantom_pauses = []
    dead_air = []
    smashed_breaks = []
    max_gap = 0.0

    for i in range(len(words) - 1):
        w1, w2 = words[i], words[i + 1]
        gap = max(0.0, w2['start'] - w1['end'])
        if gap > max_gap:
            max_gap = gap
        pair = (w1['norm'], w2['norm'])
        has_punct = (pair in punct_pairs) or bool(re.search(r'[.,!?;:]$', w1['word']))
        is_sent = (pair in sent_pairs) or bool(re.search(r'[.!?]$', w1['word']))

        if gap >= 0.72:
            dead_air.append(f"{w1['word']} [{gap:.2f}s] {w2['word']}")
        elif gap >= 0.28 and not has_punct:
            phantom_pauses.append(f"{w1['word']} [{gap:.2f}s] {w2['word']}")
        if is_sent and gap < 0.05 and len(words) >= 8:
            # Verify whether Whisper's acoustic silence between words is truly tiny
            smashed_breaks.append(f"{w1['word']} | {w2['word']} ({gap:.2f}s)")

    # Speaking rate & rolling 4-word pace whiplash
    overall_wps = len(words) / max(0.4, (words[-1]['end'] - words[0]['start'])) if len(words) >= 2 else 0.0
    win_rates = []
    if len(words) >= 5:
        for i in range(len(words) - 3):
            span = max(0.25, words[i + 3]['end'] - words[i]['start'])
            win_rates.append(4.0 / span)
    max_wps = max(win_rates) if win_rates else overall_wps
    min_wps = min(win_rates) if win_rates else overall_wps
    pace_ratio = (max_wps / max(0.5, min_wps)) if win_rates else 1.0

    # Acoustic tail cutoff check (last 35ms RMS vs clip active RMS)
    active_rms = float(np.sqrt(np.mean(y ** 2))) if len(y) else 1e-6
    tail_n = min(len(y), int(sr * 0.035))
    tail_rms = float(np.sqrt(np.mean(y[-tail_n:] ** 2))) if tail_n > 0 else 0.0
    tail_ratio = tail_rms / max(1e-6, active_rms)
    clipped_end = tail_ratio > 0.42

    # Composite flow score (0..100)
    score = 100.0
    issues = []
    if extra_reps:
        score -= 45.0 * len(extra_reps)
        issues.append(f"stutter({', '.join(extra_reps)})")
    if extra_lead:
        score -= 28.0
        issues.append('lead_glitch')
    if wer > 0.14:
        score -= min(35.0, (wer - 0.14) * 110.0)
        issues.append(f"wer={wer:.2f}")
    if extra_words > 0:
        score -= extra_words * 12.0
        issues.append(f"extra_words={extra_words}")
    if dead_air:
        score -= 18.0 * len(dead_air)
        issues.append(f"dead_air({'; '.join(dead_air[:2])})")
    if phantom_pauses:
        score -= 13.0 * len(phantom_pauses)
        issues.append(f"phantom_pause({'; '.join(phantom_pauses[:2])})")
    if len(smashed_breaks) >= 2 or (len(smashed_breaks) == 1 and overall_wps > 4.1):
        score -= 7.0 * len(smashed_breaks)
        issues.append(f"smashed_break({'; '.join(smashed_breaks[:2])})")
    if max_wps > 6.3:
        score -= (max_wps - 6.3) * 10.0
        issues.append(f"rushed={max_wps:.1f}wps")
    if min_wps < 1.55 and len(words) >= 6:
        score -= (1.55 - min_wps) * 14.0
        issues.append(f"drag={min_wps:.1f}wps")
    if pace_ratio > 2.8 and len(words) >= 8:
        score -= min(15.0, (pace_ratio - 2.8) * 6.0)
        issues.append(f"whiplash={pace_ratio:.1f}x")
    if clipped_end:
        score -= 12.0
        issues.append(f"tail_clip={tail_ratio:.2f}")
    if p0 < 0.55 and len(words) >= 3:
        score -= 8.0
        issues.append(f"soft_onset(p0={p0:.2f})")

    score = round(max(0.0, min(100.0, score)), 1)
    return {
        'flow_score': score,
        'dur': round(dur, 2),
        'asr': asr,
        'wer': round(wer, 3),
        'recall': round(recall, 3),
        'dups': len(extra_reps),
        'lead': extra_lead,
        'extra': extra_words,
        'p0': round(p0, 3),
        'wps': round(overall_wps, 2),
        'max_wps': round(max_wps, 2),
        'min_wps': round(min_wps, 2),
        'max_gap': round(max_gap, 2),
        'phantom_pauses': phantom_pauses,
        'dead_air': dead_air,
        'smashed_breaks': smashed_breaks,
        'clipped_end': clipped_end,
        'issues': issues,
    }


def main():
    ap = argparse.ArgumentParser(description='Audit Oche Light voice clips for sentence flow & prosody.')
    ap.add_argument('--speaker', default='all', choices=['all', 'trev', 'kev', 'bev'], help='Filter speaker')
    ap.add_argument('--top', type=int, default=20, help='Show N lowest-scoring flow clips')
    ap.add_argument('--json', dest='json_out', default='', help='Write full JSON report to path')
    args = ap.parse_args()

    from mlx_audio.stt.utils import load_model as load_stt
    from transformers import WhisperProcessor

    manifest = json.loads(MANIFEST_PATH.read_text(encoding='utf-8'))
    clips = manifest['clips']
    items = sorted(
        [(cid, meta) for cid, meta in clips.items() if args.speaker == 'all' or meta.get('speaker') == args.speaker]
    )
    print(f'Loading Whisper large-v3-turbo to audit {len(items)} clips (speaker={args.speaker})...', flush=True)
    whisper = load_stt('mlx-community/whisper-large-v3-turbo')
    if getattr(whisper, '_processor', None) is None:
        whisper._processor = WhisperProcessor.from_pretrained('openai/whisper-large-v3-turbo')

    t0 = time.time()
    rows = []
    for idx, (cid, meta) in enumerate(items, 1):
        f_rel = Path(meta.get('file', f'{cid}.mp3')).name
        mp3 = VOICE_DIR / f_rel
        if not mp3.exists():
            mp3 = VOICE_DIR / f'{cid}.mp3'
        if not mp3.exists():
            continue
        res = score_prosody(whisper, mp3, meta.get('text', ''))
        res['id'] = cid
        res['speaker'] = meta.get('speaker', '?')
        res['text'] = meta.get('text', '')
        rows.append(res)
        if idx % 25 == 0 or idx == len(items):
            print(f'  Audited {idx}/{len(items)} clips ({time.time()-t0:.1f}s)...', flush=True)

    rows.sort(key=lambda r: r['flow_score'])
    if args.json_out:
        Path(args.json_out).write_text(json.dumps(rows, indent=2, ensure_ascii=False))
        print(f'Wrote full prosody report to {args.json_out}', flush=True)

    avg_score = sum(r['flow_score'] for r in rows) / max(1, len(rows))
    flagged = [r for r in rows if r['flow_score'] < 82.0]
    print(f'\n=== PROSODY AUDIT SUMMARY ({len(rows)} clips · avg flow={avg_score:.1f}/100 · flagged <82: {len(flagged)}) ===', flush=True)
    for r in rows[:args.top]:
        iss = ' | '.join(r['issues']) if r['issues'] else 'clean'
        print(f"  [{r['speaker']:4s}] {r['id']:28s} | flow={r['flow_score']:5.1f} | {r['dur']:4.2f}s | {r['wps']:4.1f}wps | {iss}", flush=True)


if __name__ == '__main__':
    main()

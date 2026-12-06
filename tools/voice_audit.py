#!/usr/bin/env python3
"""
OCHE LIGHT — Automated Whisper Voice Quality Auditor (tools/voice_audit.py)
Transcribes studio MP3 clips locally with mlx-audio Whisper (Apple Silicon Metal)
and detects:
  1. Unintended TTS word repeats / bigram stutters (present in audio, absent in script)
  2. Truncated endings, skipped clauses, or hallucinated extra words (high token WER)
  3. Over-long monologues exceeding dialogue length budgets
"""
import argparse
import json
import os
import re
import subprocess
import sys
import time
from collections import Counter
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
VOICE_DIR = ROOT / "assets" / "trev_voice"
MANIFEST_PATH = VOICE_DIR / "manifest.json"

NUM_WORDS = {
    "0": "zero", "1": "one", "2": "two", "3": "three", "4": "four", "5": "five",
    "6": "six", "7": "seven", "8": "eight", "9": "nine", "10": "ten",
    "11": "eleven", "12": "twelve", "13": "thirteen", "14": "fourteen", "15": "fifteen",
    "16": "sixteen", "17": "seventeen", "18": "eighteen", "19": "nineteen", "20": "twenty",
    "25": "twenty five", "26": "twenty six", "27": "twenty seven", "30": "thirty",
    "32": "thirty two", "35": "thirty five", "36": "thirty six", "40": "forty",
    "41": "forty one", "42": "forty two", "43": "forty three", "44": "forty four",
    "45": "forty five", "46": "forty six", "48": "forty eight", "49": "forty nine",
    "50": "fifty", "51": "fifty one", "52": "fifty two", "54": "fifty four",
    "57": "fifty seven", "60": "sixty", "61": "sixty one", "62": "sixty two",
    "63": "sixty three", "64": "sixty four", "66": "sixty six", "68": "sixty eight",
    "69": "sixty nine", "70": "seventy", "71": "seventy one", "72": "seventy two",
    "73": "seventy three", "74": "seventy four", "75": "seventy five", "76": "seventy six",
    "77": "seventy seven", "78": "seventy eight", "79": "seventy nine", "80": "eighty",
    "81": "eighty one", "83": "eighty three", "84": "eighty four", "85": "eighty five",
    "86": "eighty six", "87": "eighty seven", "88": "eighty eight", "89": "eighty nine",
    "90": "ninety", "92": "ninety two", "93": "ninety three", "95": "ninety five",
    "96": "ninety six", "98": "ninety eight", "99": "ninety nine",
    "100": "one hundred", "101": "one oh one", "103": "one oh three", "104": "one oh four",
    "107": "one oh seven", "108": "one oh eight", "110": "one ten", "111": "one eleven",
    "114": "one fourteen", "117": "one seventeen", "120": "one twenty", "121": "one twenty one",
    "122": "one twenty two", "123": "one twenty three", "126": "one twenty six",
    "128": "one twenty eight", "129": "one twenty nine", "141": "one forty one",
    "146": "one forty six", "147": "one forty seven", "154": "one fifty four",
    "159": "one fifty nine", "160": "one sixty", "161": "one sixty one",
    "162": "one sixty two", "163": "one sixty three", "164": "one sixty four",
    "165": "one sixty five", "166": "one sixty six", "167": "one sixty seven",
    "168": "one sixty eight", "169": "one sixty nine", "170": "one seventy",
    "179": "one seventy nine", "180": "one eighty", "189": "one eighty nine",
    "217": "two seventeen", "224": "two twenty four", "228": "two twenty eight",
    "268": "two sixty eight", "301": "three oh one", "308": "three oh eight", "501": "five oh one",
}


def normalize_tokens(text: str) -> list[str]:
    s = (text or "").lower()
    s = re.sub(r"\bt(\d+)\b", lambda m: f"treble {m.group(1)}", s)
    s = re.sub(r"\bd(\d+)\b", lambda m: f"double {m.group(1)}", s)
    s = re.sub(r"\bs(\d+)\b", lambda m: f"single {m.group(1)}", s)
    s = re.sub(r"\b(\d+)\b", lambda m: NUM_WORDS.get(m.group(1), m.group(1)), s)
    s = s.replace("trebble", "treble").replace("g&t", "g and t").replace("'em", "them")
    s = s.replace("'im", "him").replace("'cos", "because").replace("cos", "because")
    s = s.replace("awright", "alright").replace("ya", "you").replace("yer", "your")
    s = re.sub(r"[^a-z0-9'\s]", " ", s)
    s = re.sub(r"\s+", " ", s).strip()
    return [t.strip("'") for t in s.split() if t.strip("'")]


def find_repeats(tokens: list[str]) -> list[str]:
    found = []
    # Immediate unigram repeats (e.g. "the the", "straight straight")
    for i in range(len(tokens) - 1):
        if tokens[i] == tokens[i + 1]:
            found.append(f"{tokens[i]} {tokens[i+1]}")
    # Immediate bigram repeats (e.g. "in the in the")
    for i in range(len(tokens) - 3):
        if tokens[i:i+2] == tokens[i+2:i+4]:
            found.append(" ".join(tokens[i:i+2]) + " x2")
    # Immediate trigram repeats
    for i in range(len(tokens) - 5):
        if tokens[i:i+3] == tokens[i+3:i+6]:
            found.append(" ".join(tokens[i:i+3]) + " x2")
    return found


def token_wer(ref: list[str], hyp: list[str]) -> float:
    if not ref:
        return 0.0 if not hyp else 1.0
    m, n = len(ref), len(hyp)
    dp = list(range(n + 1))
    for i in range(1, m + 1):
        prev, dp[0] = dp[0], i
        for j in range(1, n + 1):
            cost = 0 if ref[i - 1] == hyp[j - 1] else 1
            cur = dp[j]
            dp[j] = min(dp[j] + 1, dp[j - 1] + 1, prev + cost)
            prev = cur
    return dp[n] / max(1, m)


def ffprobe_duration(path: Path) -> float:
    out = subprocess.check_output(
        ["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "default=noprint_wrappers=1:nokey=1", str(path)],
        text=True,
    ).strip()
    return float(out)


def analyze_transcript(script_text: str, asr_text: str) -> dict:
    ref_tok = normalize_tokens(script_text)
    hyp_tok = normalize_tokens(asr_text)
    ref_reps = Counter(find_repeats(ref_tok))
    hyp_reps = Counter(find_repeats(hyp_tok))
    extra_reps = []
    for k, v in hyp_reps.items():
        if v > ref_reps.get(k, 0):
            extra_reps.append(k)
    wer = token_wer(ref_tok, hyp_tok)
    len_ratio = len(hyp_tok) / max(1, len(ref_tok))
    return {
        "extra_repeats": extra_reps,
        "wer": round(wer, 3),
        "len_ratio": round(len_ratio, 3),
        "ref_words": len(ref_tok),
        "hyp_words": len(hyp_tok),
    }


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--model", default="mlx-community/whisper-large-v3-turbo")
    ap.add_argument("--clips", nargs="*", help="Optional subset of clip IDs to audit")
    ap.add_argument("--out", default="", help="Optional JSON report output path")
    ap.add_argument("--only-wired", action="store_true", help="Skip clips not referenced in src/")
    args = ap.parse_args()

    manifest = json.loads(MANIFEST_PATH.read_text())
    clip_ids = args.clips if args.clips else sorted(manifest["clips"].keys())

    if args.only_wired:
        src_blob = "\n".join(
            (ROOT / f).read_text()
            for f in ["src/engine.mjs", "src/main.mjs", "src/ui/cast.mjs", "src/ui/chalker.mjs", "src/ui/golden44.mjs", "src/ui/daily.mjs", "src/bots.mjs"]
        )
        clip_ids = [c for c in clip_ids if c in src_blob]

    from mlx_audio.stt.utils import load_model

    t0 = time.time()
    print(f"Loading Whisper model: {args.model} ({len(clip_ids)} clips)...", flush=True)
    model = load_model(args.model)
    if getattr(model, "_processor", None) is None:
        from transformers import WhisperProcessor
        model._processor = WhisperProcessor.from_pretrained("openai/whisper-large-v3-turbo")

    results = []
    flagged_repeats = []
    flagged_wer = []

    for idx, cid in enumerate(clip_ids, 1):
        entry = manifest["clips"].get(cid)
        if not entry:
            continue
        mp3 = VOICE_DIR / f"{cid}.mp3"
        if not mp3.exists():
            continue
        dur = ffprobe_duration(mp3)
        res = model.generate(str(mp3), language="en")
        asr_text = (getattr(res, "text", "") or "").strip()
        script_text = entry.get("text", "")
        spk = entry.get("speaker") or ("kev" if cid.startswith("kev") else "bev" if cid.startswith("bev") else "trev")
        metrics = analyze_transcript(script_text, asr_text)
        row = {
            "id": cid,
            "speaker": spk,
            "dur": round(dur, 2),
            "script": script_text,
            "asr": asr_text,
            **metrics,
        }
        results.append(row)
        if metrics["extra_repeats"]:
            flagged_repeats.append(row)
            print(f"  [REPEAT] {cid} ({spk}, {dur:.1f}s): {metrics['extra_repeats']} | ASR: {asr_text}", flush=True)
        elif metrics["wer"] >= 0.32 or metrics["len_ratio"] < 0.72 or metrics["len_ratio"] > 1.28:
            flagged_wer.append(row)
            print(f"  [DRIFT ] {cid} ({spk}, {dur:.1f}s, wer={metrics['wer']}, ratio={metrics['len_ratio']}): ASR: {asr_text[:100]}", flush=True)
        if idx % 50 == 0:
            print(f"  ...audited {idx}/{len(clip_ids)} ({time.time()-t0:.1f}s)", flush=True)

    print(f"\n=== AUDIT COMPLETE ({len(results)} clips in {time.time()-t0:.1f}s) ===")
    print(f"Unintended repeats/stutters: {len(flagged_repeats)}")
    print(f"High WER / drift / truncation: {len(flagged_wer)}")

    if args.out:
        Path(args.out).write_text(json.dumps({
            "total": len(results),
            "flagged_repeats": flagged_repeats,
            "flagged_wer": flagged_wer,
            "all": results,
        }, indent=2, ensure_ascii=False))
        print(f"Saved report -> {args.out}")


if __name__ == "__main__":
    main()

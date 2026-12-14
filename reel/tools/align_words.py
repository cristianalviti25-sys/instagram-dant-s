#!/usr/bin/env python3
"""Word times of recorded voice files, with a local speech recognizer (Parakeet TDT 0.6b v3, multilingual).

Usage: python3 align_words.py <model_dir> <out.json> <file>...

The model is the sherpa-onnx release sherpa-onnx-nemo-parakeet-tdt-0.6b-v3-int8 (GitHub, k2-fsa/sherpa-onnx,
release "asr-models"); it runs with `pip install sherpa-onnx`. For every file it writes what it heard and
when each word starts and ends, in seconds from the start of the file:
  {"L03-ugo.mp3": {"text": "...", "words": [{"text", "start", "end"}, ...]}, ...}
The text is only a check: voice_files.py shows the subtitle words, and takes only the times from here.
"""
import json
import subprocess
import sys

import numpy as np
import sherpa_onnx

m, out, files = sys.argv[1], sys.argv[2], sys.argv[3:]
rec = sherpa_onnx.OfflineRecognizer.from_transducer(
    encoder=f"{m}/encoder.int8.onnx", decoder=f"{m}/decoder.int8.onnx", joiner=f"{m}/joiner.int8.onnx",
    tokens=f"{m}/tokens.txt", model_type="nemo_transducer", num_threads=4, decoding_method="greedy_search")
PAD = 0.5  # seconds of silence around each file: the first word is found more reliably
res = {}
for f in files:
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", f, "-f", "f32le", "-ac", "1", "-ar", "16000", "-"],
                         capture_output=True, check=True).stdout
    x = np.frombuffer(raw, np.float32)
    pad = np.zeros(int(PAD * 16000), np.float32)
    s = rec.create_stream()
    s.accept_waveform(16000, np.concatenate([pad, x, pad]))
    rec.decode_stream(s)
    r = s.result
    durs = list(getattr(r, "durations", []) or [])
    words = []
    for i, (tok, t) in enumerate(zip(r.tokens, r.timestamps)):
        a = round(t - PAD, 3)
        e = round(a + durs[i], 3) if durs else None
        if tok.startswith(("▁", " ")) or not words:  # a new word
            words.append({"text": tok.lstrip("▁ "), "start": a, "end": e})
        else:
            words[-1]["text"] += tok
            if e is not None:
                words[-1]["end"] = e
    name = f.rsplit("/", 1)[-1]
    res[name] = {"text": r.text, "words": words}
    print(name, "|", r.text)
with open(out, "w") as fh:
    json.dump(res, fh, ensure_ascii=False, indent=1)

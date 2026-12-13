#!/usr/bin/env python3
"""Two-character Italian narration with local Kokoro TTS (adapted from MakeItMoney voice.py).

Usage: python3 voice_it.py <project_dir>

Reads   assets/vo/lines.json  [{"id","who","text","say"?,"fx"?,"gap"?}]
          who  = "ugo" | "cornelio"; say = what is spoken when it differs from the subtitle text
Writes  assets/vo/Lxx.wav (processed, 24 kHz), assets/vo/narration.wav (48 kHz mono, -16 LUFS),
        assets/vo/timing.json, transcript.json (word timings by prefix-synthesis alignment)
"""
import json
import subprocess
import sys
import tempfile
from pathlib import Path

import numpy as np
import soundfile as sf
from kokoro_onnx import Kokoro

MODEL = str(Path.home() / ".cache/hyperframes/tts/models/kokoro-v1.0.onnx")
VOICES = str(Path.home() / ".cache/hyperframes/tts/voices/voices-v1.0.bin")
SR = 24000
LEAD_IN = 0.3
TAIL = 1.6
CAST = {
    # Ugo: the owl barista, calm and ironic
    "ugo": {"voice": "im_nicola", "speed": 1.02, "semitones": -0.6},
    # Cornelio: the croissant legionary, small and excitable (pitched up, formants shifted)
    "cornelio": {"voice": "im_nicola", "speed": 1.12, "semitones": 4.5},
}


def voiced(a, thr=0.01):
    idx = np.where(np.abs(a) > thr)[0]
    return idx[0] / SR, idx[-1] / SR


def ffx(clip, semitones, fx):
    """Pitch shift (keeps duration) plus optional effects, through ffmpeg."""
    chain = []
    if abs(semitones) > 1e-3:
        r = 2 ** (semitones / 12)
        chain += [f"asetrate={SR * r:.3f}", f"aresample={SR}", f"atempo={1 / r:.6f}"]
    if fx == "muffled":
        chain += ["lowpass=f=950", "lowpass=f=1400", "volume=2.2"]
    if not chain:
        return clip
    with tempfile.TemporaryDirectory() as d:
        a, b = Path(d) / "a.wav", Path(d) / "b.wav"
        sf.write(a, clip, SR)
        subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", str(a), "-af", ",".join(chain),
                        "-ar", str(SR), "-ac", "1", str(b)], check=True)
        out, sr = sf.read(b, dtype="float32")
        assert sr == SR
    n = len(clip)
    out = out[:n] if len(out) >= n else np.pad(out, (0, n - len(out)))
    return out


def main():
    proj = Path(sys.argv[1]).resolve()
    vo = proj / "assets" / "vo"
    lines = json.loads((vo / "lines.json").read_text())
    k = Kokoro(MODEL, VOICES)

    def say(text, who):
        c = CAST[who]
        a, sr = k.create(text, voice=c["voice"], speed=c["speed"], lang="it")
        assert sr == SR
        return a

    t = LEAD_IN
    segs, meta, words_out = [], [], []
    wid = 0
    for i, L in enumerate(lines):
        who, spoken = L["who"], L.get("say", L["text"])
        full = say(spoken, who)
        f0, f1 = voiced(full)
        a0 = max(0, int((f0 - 0.02) * SR))
        a1 = min(len(full), int((f1 + 0.08) * SR))
        trim = a0 / SR
        sw, shown = spoken.split(), L["text"].split()
        assert len(sw) == len(shown), (sw, shown)
        ends = []
        for n in range(1, len(sw) + 1):
            e = f1 if n == len(sw) else min(voiced(say(" ".join(sw[:n]), who))[1], f1)
            ends.append(e)
        starts = [f0] + [ends[n - 1] + 0.03 for n in range(1, len(sw))]
        for w, s, e in zip(shown, starts, ends):
            words_out.append({"id": f"w{wid}", "line": L["id"], "who": who, "text": w,
                              "start": round(t + s - trim, 3), "end": round(t + e - trim, 3)})
            wid += 1
        clip = ffx(full[a0:a1].astype(np.float32), CAST[who]["semitones"], L.get("fx"))
        sf.write(vo / f"{L['id']}.wav", clip, SR)
        segs.append((t, clip))
        meta.append({"id": L["id"], "who": who, "start": round(t, 3), "end": round(t + len(clip) / SR, 3)})
        print(f"{L['id']} {who:9s} {meta[-1]['start']:7.3f} -> {meta[-1]['end']:7.3f}  ({len(clip)/SR:5.2f}s)  {L['text']}")
        t += len(clip) / SR
        if i < len(lines) - 1:
            t += float(L.get("gap", 0.4))

    total = t + TAIL
    buf = np.zeros(int(total * SR) + 1, dtype=np.float32)
    for s, d in segs:
        n = int(round(s * SR))
        buf[n:n + len(d)] += d
    raw = vo / "narration_raw.wav"
    sf.write(raw, buf, SR)
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", str(raw), "-af",
                    "loudnorm=I=-16:TP=-1.5:LRA=11,aresample=48000", "-ar", "48000", "-ac", "1",
                    str(vo / "narration.wav")], check=True)
    raw.unlink()
    (vo / "timing.json").write_text(json.dumps({"total": round(total, 3), "lines": meta}, indent=1))
    (proj / "transcript.json").write_text(json.dumps(words_out, indent=0, ensure_ascii=False))
    print(f"total {total:.3f}s, {len(words_out)} words")


if __name__ == "__main__":
    main()

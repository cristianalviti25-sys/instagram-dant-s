#!/usr/bin/env python3
"""Two-character Italian narration with local Kokoro TTS (adapted from MakeItMoney voice.py).

Usage: python3 voice_it.py <project_dir>

Reads   assets/vo/lines.json  [{"id","who","text","say"?,"fix"?,"pauses"?,"fx"?,"at"?,"gap"?}]
          who    = "ugo" | "cornelio"
          text   = the subtitle text
          say    = what is spoken, when it differs; "|" splits it into takes spoken one at a time
          fix    = [[from, to], ...] phoneme corrections (e.g. the stressed "È")
          pauses = silence after each take but the last (default: from the take's last mark)
          fx     = "muffled"
          at     = start time in seconds (default: previous line + gap)
Writes  assets/vo/Lxx.wav (processed, 24 kHz), assets/vo/narration.wav (48 kHz mono, -16 LUFS),
        assets/vo/timing.json, transcript.json

What makes it sound natural:
  - no formant-shifting pitch tricks: Ugo is the plain voice; Cornelio is lifted with Rubber Band,
    formants kept, so he sounds like a higher voice and not like a chipmunk
  - each line is spoken sentence by sentence, with pauses chosen per mark
  - a light voice chain (high-pass, de-esser, warmth, gentle compression, a small room)
Word timings come from the model's own phoneme durations: a copy of the model that also returns
them is made once (needs `pip install onnx`).
"""
import json
import subprocess
import sys
import tempfile
from pathlib import Path

import numpy as np
import soundfile as sf
from kokoro_onnx import Kokoro
from scipy.signal import butter, fftconvolve, lfilter

CACHE = Path.home() / ".cache/hyperframes/tts"
MODEL = CACHE / "models/kokoro-v1.0.onnx"
TIMED = CACHE / "models/kokoro-v1.0-timed.onnx"
VOICES = CACHE / "voices/voices-v1.0.bin"
SR = 24000
LEAD_IN = 0.3
TAIL = 1.6
CAST = {
    # Ugo: the owl barista of the night shift, calm and ironic: the plain voice
    "ugo": {"voice": "im_nicola", "speed": 1.02, "semitones": 0.0, "gain_db": 0.0},
    # Cornelio: the croissant legionary, quick and excitable: a little higher, formants kept
    "cornelio": {"voice": "im_nicola", "speed": 1.1, "semitones": 3.0, "gain_db": 1.5},
}
# silence after a take, by the take's last mark
PAUSE = {".": 0.3, "?": 0.32, "!": 0.28, ":": 0.2, ";": 0.22, ",": 0.16, "…": 0.38}
MARKS = set(".,!?:;…«»\"—-")


def timed_model():
    """A copy of the Kokoro model with a second output, each phoneme's duration (made once)."""
    if not TIMED.exists():
        import onnx
        from onnx import TensorProto, helper

        m = onnx.load(str(MODEL))
        m.graph.node.append(helper.make_node("Identity", ["/encoder/Clip_output_0"], ["duration"], name="duration_out"))
        m.graph.output.append(helper.make_tensor_value_info("duration", TensorProto.FLOAT, None))
        onnx.save(m, str(TIMED))
    return str(TIMED)


def take(k, text, who, fixes):
    """Speak one take. Returns the trimmed audio and (start, end) of each spoken word in it."""
    c = CAST[who]
    phon = k.tokenizer.phonemize(text, lang="it")
    for a, b in fixes:
        if a in phon:
            phon = phon.replace(a, b)
    toks = k.tokenizer.tokenize(phon)
    known = k.tokenizer.known(phon)
    assert len(known) == len(toks), (known, len(toks))
    style = k.voices[c["voice"]][min(len(toks), len(k.voices[c["voice"]])) - 1]
    audio, dur = k.sess.run(None, {
        "tokens": np.array([[0, *toks, 0]], dtype=np.int64),
        "style": np.asarray(style, dtype=np.float32).reshape(1, -1),
        "speed": np.array([c["speed"]], dtype=np.float32),
    })
    audio, dur = audio.ravel().astype(np.float32), dur.ravel()
    frames = np.concatenate([[0], np.cumsum(dur)])
    edges = np.round(frames * (len(audio) / frames[-1])).astype(int)  # token i spans edges[i]..edges[i+1]

    # words of the phoneme string: (first token, last sounding token), tokens counted with the pad
    words, cur = [], []
    for i, ch in enumerate(known, start=1):
        if ch == " ":
            if cur:
                words.append(cur)
            cur = []
        elif ch not in MARKS:
            cur.append(i)
    if cur:
        words.append(cur)
    spans = [(edges[w[0]], edges[w[-1] + 1]) for w in words]
    # the last word ends where it stops being heard, not where its phoneme slot ends
    loud = np.where(np.abs(audio) > 0.01)[0]
    if len(loud):
        spans[-1] = (spans[-1][0], int(min(spans[-1][1], max(loud[-1], spans[-1][0] + 1))))

    # trim: a breath before the first sound, the natural decay after the last
    s0 = max(0, spans[0][0] - int(0.03 * SR))
    e = edges[words[-1][-1] + 1]
    env = np.convolve(np.abs(audio), np.ones(240) / 240, mode="same")
    quiet = np.where(env[e:] < 0.004)[0]
    s1 = min(len(audio), e + (quiet[0] if len(quiet) else int(0.12 * SR)) + int(0.04 * SR))
    clip = audio[s0:s1].copy()
    clip[: int(0.005 * SR)] *= np.linspace(0, 1, int(0.005 * SR))
    fade = min(len(clip), int(0.03 * SR))
    clip[-fade:] *= np.linspace(1, 0, fade)
    return clip, [((a - s0) / SR, (b - s0) / SR) for a, b in spans], phon


def room(x):
    """A small, soft room: a few early reflections and a short tail, kept well under the dry voice."""
    rng = np.random.default_rng(7)
    n = int(0.45 * SR)
    t = np.arange(n) / SR
    ir = rng.standard_normal(n) * np.exp(-t / 0.055) * (t > 0.012)
    for d, g in ((0.007, 0.5), (0.013, 0.35), (0.019, 0.28), (0.027, 0.2)):
        ir[int(d * SR)] += g
    ir = lfilter([0.35], [1, -0.65], ir)  # darker reflections
    ir = lfilter(*butter(2, 160 / (SR / 2), "high"), ir)  # and no rumble
    ir /= np.sqrt(np.sum(ir ** 2))
    wet = np.pad(fftconvolve(x, ir), (0, 1))[: len(x) + n]
    out = np.pad(x, (0, n)) + 10 ** (-19 / 20) * wet
    return out.astype(np.float32)


def chain(clip, semitones, fx):
    """Pitch (formants kept), then the voice chain, through ffmpeg; then the room."""
    af = []
    if abs(semitones) > 1e-3:
        af.append(f"rubberband=pitch={2 ** (semitones / 12):.6f}:formant=preserved:pitchq=quality:transients=mixed")
    af += [
        "highpass=f=75",
        "deesser=i=0.35:m=0.5:f=0.5",
        "equalizer=f=180:t=q:w=0.9:g=1.5",
        "equalizer=f=3200:t=q:w=1.2:g=1.0",
        "equalizer=f=7600:t=q:w=1.4:g=-2",
        "acompressor=threshold=-20dB:ratio=2.2:attack=8:release=140:makeup=1.6",
    ]
    if fx == "muffled":
        af += ["lowpass=f=950", "lowpass=f=1400", "volume=2.2"]
    with tempfile.TemporaryDirectory() as d:
        a, b = Path(d) / "a.wav", Path(d) / "b.wav"
        sf.write(a, clip, SR)
        subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", str(a), "-af", ",".join(af),
                        "-ar", str(SR), "-ac", "1", str(b)], check=True)
        out, sr = sf.read(b, dtype="float32")
        assert sr == SR
    out = out[: len(clip)] if len(out) >= len(clip) else np.pad(out, (0, len(clip) - len(out)))
    return out if fx == "muffled" else room(out)


def main():
    proj = Path(sys.argv[1]).resolve()
    vo = proj / "assets" / "vo"
    lines = json.loads((vo / "lines.json").read_text())
    k = Kokoro(timed_model(), str(VOICES))

    t = LEAD_IN
    segs, meta, words_out = [], [], []
    wid = 0
    for i, L in enumerate(lines):
        who = L["who"]
        takes = [s.strip() for s in L.get("say", L["text"]).split("|") if s.strip()]
        shown = L["text"].split()
        pauses = L.get("pauses") or [PAUSE.get(s[-1], 0.2) for s in takes[:-1]]
        parts, spans, at = [], [], 0.0
        for j, s in enumerate(takes):
            clip, sp, phon = take(k, s, who, L.get("fix", []))
            assert len(sp) == len(s.split()), (s, phon)
            spans += [(at + a, at + b) for a, b in sp]
            parts.append(clip)
            at += len(clip) / SR
            if j < len(takes) - 1:
                parts.append(np.zeros(int(pauses[j] * SR), dtype=np.float32))
                at += pauses[j]
        assert len(spans) == len(shown), (L["id"], len(spans), len(shown))
        raw = np.concatenate(parts)
        clip = chain(raw, CAST[who]["semitones"], L.get("fx")) * 10 ** (CAST[who]["gain_db"] / 20)
        if "at" in L:
            assert not meta or L["at"] >= meta[-1]["end"] + 0.12, \
                f"{L['id']} starts at {L['at']} but the previous line is spoken until {meta[-1]['end']:.3f}"
            t = L["at"]
        for w, (a, b) in zip(shown, spans):
            words_out.append({"id": f"w{wid}", "line": L["id"], "who": who, "text": w,
                              "start": round(t + a, 3), "end": round(t + b, 3)})
            wid += 1
        sf.write(vo / f"{L['id']}.wav", clip, SR)
        segs.append((t, clip))
        speech_end = t + spans[-1][1]
        meta.append({"id": L["id"], "who": who, "start": round(t, 3), "end": round(speech_end, 3)})
        print(f"{L['id']} {who:9s} {t:7.3f} -> {speech_end:7.3f}  ({speech_end - t:5.2f}s)  {L['text']}")
        t = speech_end + (float(L.get("gap", 0.4)) if i < len(lines) - 1 else 0)

    total = max(t, max(s + len(d) / SR for s, d in segs)) + TAIL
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

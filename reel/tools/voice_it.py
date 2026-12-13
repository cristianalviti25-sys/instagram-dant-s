#!/usr/bin/env python3
"""Two-character Italian narration with a local voice model (adapted from MakeItMoney voice.py).

Usage: python3 voice_it.py <project_dir>

Reads   assets/vo/lines.json  [{"id","who","text","say"?,"fix"?,"pauses"?,"seed"?,"fx"?,"at"?,"gap"?}]
          who    = a member of CAST: "ugo" | "cornelio"
          text   = the subtitle text
          say    = what is spoken, when it differs; "|" splits it into takes spoken one at a time
          fix    = [[from, to], ...] phoneme corrections (e.g. the stressed "È": "e " -> "ˈɛ ")
          pauses = silence after each take but the last (default: from the take's last mark)
          seed   = Piper: which take to keep, one number for the line or one per sentence (the same
                   seed always gives the same take of a sentence)
          fx     = "muffled"
          at     = start time in seconds (default: previous line + gap)
Writes  assets/vo/Lxx.wav (processed, 24 kHz), assets/vo/narration.wav (48 kHz mono, -16 LUFS),
        assets/vo/timing.json, transcript.json

Voices (CAST[who]["engine"])
  piper   it_IT-riccardo-x_low: a Piper voice trained from scratch on Italian speech only (an
          Italian audiobook reader, M-AILABS dataset), so its rhythm and intonation are Italian.
          Downloaded once into ~/.cache/hyperframes/tts/piper/ (pip install piper-tts onnx).
  kokoro  the multilingual Kokoro voices that `hyperframes tts` uses (pip install kokoro-onnx onnx).

What makes it sound natural:
  - Ugo is the plain voice; Cornelio is the same voice lifted with Rubber Band, formants kept,
    so he sounds like a higher voice and not like a chipmunk
  - Piper speaks one sentence at a time; the pauses between sentences are chosen per mark, and
    a pause the model holds too long inside a sentence (it can rest 0.7 s on a colon) is shortened
  - a light voice chain (high-pass, de-esser, warmth, presence, gentle compression, a small room);
    the 16 kHz Piper voice also gets its top octave back, copied from the one below and kept quiet
Word timings come from the model itself: Piper reports how many samples each phoneme got, and a
copy of the Kokoro model is made once that also returns its phoneme durations.
"""
import json
import re
import subprocess
import sys
import tempfile
import unicodedata
from math import gcd
from pathlib import Path

import numpy as np
import soundfile as sf
from scipy.signal import butter, fftconvolve, firwin, lfilter, resample_poly, sosfiltfilt

CACHE = Path.home() / ".cache/hyperframes/tts"
MODEL = CACHE / "models/kokoro-v1.0.onnx"
TIMED = CACHE / "models/kokoro-v1.0-timed.onnx"
VOICES = CACHE / "voices/voices-v1.0.bin"
PIPER = CACHE / "piper"
PIPER_URL = "https://github.com/k2-fsa/sherpa-onnx/releases/download/tts-models/vits-piper-{}.tar.bz2"
SR = 24000
LEAD_IN = 0.3
TAIL = 1.6
CAST = {
    # Ugo: the owl barista of the night shift, calm and ironic: the plain voice
    "ugo": {"engine": "piper", "voice": "it_IT-riccardo-x_low", "speed": 1.08, "semitones": 0.0, "gain_db": 0.0},
    # Cornelio: the croissant legionary, quick and excitable: higher and faster, formants kept
    "cornelio": {"engine": "piper", "voice": "it_IT-riccardo-x_low", "speed": 1.16, "semitones": 3.5, "gain_db": 2.8},
}
# silence after a sentence or a take, by its last mark
PAUSE = {".": 0.24, "?": 0.26, "!": 0.22, ":": 0.2, ";": 0.22, ",": 0.16, "…": 0.38}
# the longest pause kept inside a sentence, by the mark before it
GAP_MAX = {":": 0.3, ";": 0.3, ",": 0.26, "…": 0.4}
MARKS = set(".,!?:;…«»\"—-")


# --- Kokoro -------------------------------------------------------------------------------------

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


_KOKORO = []


def kokoro():
    if not _KOKORO:
        from kokoro_onnx import Kokoro

        _KOKORO.append(Kokoro(timed_model(), str(VOICES)))
    return _KOKORO[0]


def take_kokoro(text, who, fixes, seeds):
    """Speak one take. Returns the trimmed audio and (start, end) of each spoken word in it."""
    k = kokoro()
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


# --- Piper --------------------------------------------------------------------------------------

def piper_files(name):
    """The voice model and its config, downloaded once (the sherpa-onnx release mirrors the Piper voices)."""
    d = PIPER / name
    model = d / f"{name}.onnx"
    if not model.exists():
        import tarfile
        import urllib.request

        d.mkdir(parents=True, exist_ok=True)
        with tempfile.TemporaryDirectory() as t:
            tb = Path(t) / "voice.tar.bz2"
            print(f"downloading {name} ...")
            urllib.request.urlretrieve(PIPER_URL.format(name), tb)
            with tarfile.open(tb) as tf:
                for m in tf.getmembers():
                    base = Path(m.name).name
                    if m.isfile() and base in (model.name, f"{name}.onnx.json", "MODEL_CARD"):
                        (d / base).write_bytes(tf.extractfile(m).read())
    return model


_PIPER = {}


def piper_voice(name, seed=None):
    """A Piper voice that reports each phoneme's samples and whose noise is seeded, so a seed is a take
    (without a seed: the same voice every call, for its phonemes and settings)."""
    import onnx
    import onnxruntime
    from piper_tts import PiperVoice
    from piper_tts.config import PiperConfig
    from piper_tts.patch_voice_with_alignment import add_alignment_output
    from piper_tts.voice import ESPEAK_DATA_DIR

    def voice(m):
        sess = onnxruntime.InferenceSession(m.SerializeToString(), providers=["CPUExecutionProvider"])
        return PiperVoice(config=config, session=sess, espeak_data_dir=Path(ESPEAK_DATA_DIR), download_dir=Path.cwd())

    if name not in _PIPER:
        model = piper_files(name)
        m = onnx.load(str(model))
        add_alignment_output(m)
        config = PiperConfig.from_dict(json.loads(Path(f"{model}.json").read_text()))
        _PIPER[name] = (m, config, voice(m))
    base, config, plain = _PIPER[name]
    if seed is None:
        return plain
    m = onnx.ModelProto()
    m.CopyFrom(base)
    for i, n in enumerate(n for n in m.graph.node if n.op_type == "RandomNormalLike"):
        n.attribute.append(onnx.helper.make_attribute("seed", float(1000 * seed + i)))
    return voice(m)


def tighten(audio, words, sr):
    """Shorten the pauses the model holds too long inside a sentence, cutting the middle of the silence."""
    cuts = []
    for (_, b0, mark), (a1, _, _) in zip(words, words[1:]):
        cap = GAP_MAX.get(mark[-1:]) if mark else None
        extra = (a1 - b0) - int(cap * sr) if cap else 0
        if extra > 0:
            s = (b0 + a1) // 2 - extra // 2
            cuts.append((s, s + extra))
    if not cuts:
        return audio, words
    x, f = audio.copy(), int(0.005 * sr)
    ramp = np.linspace(1, 0, f, dtype=np.float32)
    keep = np.ones(len(x), bool)
    for s, e in cuts:
        x[s - f:s] *= ramp
        x[e:e + f] *= ramp[::-1]
        keep[s:e] = False

    def shift(p):
        return p - sum(min(max(p - s, 0), e - s) for s, e in cuts)

    return x[keep], [[shift(a), shift(b), m] for a, b, m in words]


def take_piper(text, who, fixes, seeds):
    """Speak one take with Piper, a sentence at a time. Returns 24 kHz audio, word spans in seconds, phonemes.

    seeds: a number, or a list that each sentence takes its seed from in turn."""
    from piper_tts import SynthesisConfig
    from piper_tts.const import BOS, PAD

    c = CAST[who]
    v = piper_voice(c["voice"])
    sr, ids = v.config.sample_rate, v.config.phoneme_id_map
    syn = SynthesisConfig(length_scale=1 / c["speed"])
    sents = [s for s in v.phonemize(text) if s]
    pieces, spans, phons, at = [], [], [], 0.0
    for k, ph in enumerate(sents):
        # a fresh voice for every sentence: its take depends on its own seed only
        assert not isinstance(seeds, list) or seeds, f"fewer seeds than sentences: {text}"
        v = piper_voice(c["voice"], seeds.pop(0) if isinstance(seeds, list) else seeds)
        s = "".join(ph)
        for a, b in fixes:
            s = s.replace(a, b)
        phons.append(s)
        ph = list(unicodedata.normalize("NFD", s))
        audio, per_id = v.phoneme_ids_to_audio(v.phonemes_to_ids(ph), syn, include_alignments=True)
        audio = np.asarray(audio, dtype=np.float32)
        edges = np.concatenate([[0], np.cumsum(per_id)])

        # each phoneme owns its ids and the pad after them; words are the runs between spaces and marks
        pos, words, cur = len(ids[BOS]) + len(ids[PAD]), [], None
        for p in ph:
            if p not in ids:
                continue  # phonemes_to_ids leaves it out as well
            n = len(ids[p]) + len(ids[PAD])
            a, b = int(edges[pos]), int(edges[pos + n])
            pos += n
            if p == " " or p in MARKS:
                if cur:
                    words.append(cur)
                    cur = None
                if p in MARKS and words:
                    words[-1][2] += p
            elif cur is None:
                cur = [a, b, ""]
            else:
                cur[1] = b
        if cur:
            words.append(cur)
        audio, words = tighten(audio, words, sr)

        # trim: a breath before the first sound; the last word ends where it stops being heard
        env = np.convolve(np.abs(audio), np.ones(int(0.005 * sr)) / int(0.005 * sr), mode="same")
        top = env.max()
        a, b = words[-1][0], words[-1][1]
        loud = np.where(env[a:b] > 0.02 * top)[0]
        if len(loud):
            words[-1][1] = a + max(int(loud[-1]), 1)
        s0 = max(0, words[0][0] - int(0.03 * sr))
        quiet = np.where(env[words[-1][1]:] < 0.006 * top)[0]
        s1 = min(len(audio), words[-1][1] + (int(quiet[0]) if len(quiet) else int(0.1 * sr)) + int(0.04 * sr))
        clip = audio[s0:s1].copy()
        clip[: int(0.005 * sr)] *= np.linspace(0, 1, int(0.005 * sr))
        fade = min(len(clip), int(0.03 * sr))
        clip[-fade:] *= np.linspace(1, 0, fade)
        spans += [(at + (w[0] - s0) / sr, at + (w[1] - s0) / sr) for w in words]
        pieces.append(clip)
        at += len(clip) / sr
        if k < len(sents) - 1:
            pause = PAUSE.get(s.rstrip()[-1:], 0.2)
            pieces.append(np.zeros(int(pause * sr), dtype=np.float32))
            at += pause
    # to 24 kHz, with a long filter so nothing of the resampling is left above the voice's band
    g = gcd(SR, sr)
    up, down = SR // g, sr // g
    h = firwin(96 * max(up, down) + 1, 0.48 * min(SR, sr), fs=sr * up, window=("kaiser", 9.0))
    out = resample_poly(np.concatenate(pieces), up, down, window=h).astype(np.float32)
    return out, spans, " | ".join(phons)


ENGINES = {"kokoro": take_kokoro, "piper": take_piper}


# --- voice chain --------------------------------------------------------------------------------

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


def ffmpeg_af(clip, af):
    """Run audio through an ffmpeg filter chain; the result has the clip's length."""
    with tempfile.TemporaryDirectory() as d:
        a, b = Path(d) / "a.wav", Path(d) / "b.wav"
        sf.write(a, clip, SR)
        subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", str(a), "-af", ",".join(af),
                        "-ar", str(SR), "-ac", "1", str(b)], check=True)
        out, sr = sf.read(b, dtype="float32")
        assert sr == SR
    return out[: len(clip)] if len(out) >= len(clip) else np.pad(out, (0, len(clip) - len(out)))


def air(x, edge, gain_db=-15.0):
    """Give a band-limited voice back its top octave: the octave under its edge, copied above it,
    much quieter (as in the spectral band replication of HE-AAC). Sibilants get their hiss back."""
    lo = edge / 2
    band = sosfiltfilt(butter(6, [lo, edge * 0.99], "band", fs=SR, output="sos"), x)
    t = np.arange(len(x)) / SR
    up = 2 * band * np.cos(2 * np.pi * lo * t)  # the band, moved up by half the edge (and down)
    up = sosfiltfilt(butter(8, [edge, min(2 * edge, 0.49 * SR)], "band", fs=SR, output="sos"), up)
    return (x + 10 ** (gain_db / 20) * up).astype(np.float32)


def chain(clip, c, fx):
    """Pitch (formants kept), the top octave for a 16 kHz voice, the voice chain; then the room."""
    if abs(c["semitones"]) > 1e-3:
        r = 2 ** (c["semitones"] / 12)
        clip = ffmpeg_af(clip, [f"rubberband=pitch={r:.6f}:formant=preserved:pitchq=quality:transients=mixed"])
    if c["engine"] == "piper" and fx != "muffled":
        clip = air(clip, min(8000 * 2 ** (c["semitones"] / 12), 0.45 * SR))
    af = ["highpass=f=75", "deesser=i=0.35:m=0.5:f=0.5", "equalizer=f=180:t=q:w=0.9:g=1.5"]
    if c["engine"] == "piper":
        af.append("equalizer=f=2800:t=q:w=1.2:g=1.5")  # a little presence
    else:
        af += ["equalizer=f=3200:t=q:w=1.2:g=1.0", "equalizer=f=7600:t=q:w=1.4:g=-2"]
    af.append("acompressor=threshold=-20dB:ratio=2.2:attack=8:release=140:makeup=1.6")
    if fx == "muffled":
        af += ["lowpass=f=950", "lowpass=f=1400", "volume=1.1"]
    out = ffmpeg_af(clip, af)
    return out if fx == "muffled" else room(out)


# --- the narration ------------------------------------------------------------------------------

def main():
    proj = Path(sys.argv[1]).resolve()
    vo = proj / "assets" / "vo"
    lines = json.loads((vo / "lines.json").read_text())

    t = LEAD_IN
    segs, meta, words_out = [], [], []
    wid = 0
    for i, L in enumerate(lines):
        who = L["who"]
        c = CAST[who]
        takes = [s.strip() for s in L.get("say", L["text"]).split("|") if s.strip()]
        shown = L["text"].split()
        pauses = L.get("pauses") or [PAUSE.get(s[-1], 0.2) for s in takes[:-1]]
        parts, spans, phons, at = [], [], [], 0.0
        seeds = L.get("seed", 1)
        seeds = list(seeds) if isinstance(seeds, list) else seeds
        for j, s in enumerate(takes):
            clip, sp, phon = ENGINES[c["engine"]](s, who, L.get("fix", []), seeds)
            assert len(sp) == len(s.split()), (s, phon)
            spans += [(at + a, at + b) for a, b in sp]
            parts.append(clip)
            phons.append(phon)
            at += len(clip) / SR
            if j < len(takes) - 1:
                parts.append(np.zeros(int(pauses[j] * SR), dtype=np.float32))
                at += pauses[j]
        assert len(spans) == len(shown), (L["id"], len(spans), len(shown))
        assert not isinstance(seeds, list) or not seeds, f"{L['id']}: more seeds than sentences"
        for a, b in L.get("fix", []):
            if not any(b in p for p in phons):
                print(f"  ! {L['id']}: fix {a!r} -> {b!r} not applied: {' | '.join(phons)}")
        raw = np.concatenate(parts)
        clip = chain(raw, c, L.get("fx")) * 10 ** (c["gain_db"] / 20)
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
    # one gain for the whole narration, to -16 LUFS, and a limiter for the peaks
    # (loudnorm in one pass rides the gain line by line: the last lines came out 5 dB louder than the first)
    meter = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-i", str(raw), "-af", "ebur128", "-f", "null", "-"],
                           capture_output=True, text=True, check=True).stderr
    lufs = float(re.findall(r"I:\s+(-?[\d.]+) LUFS", meter)[-1])
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", str(raw), "-af",
                    f"aresample=48000,volume={-16 - lufs:.2f}dB,alimiter=limit=0.84:attack=5:release=60:level=false:latency=true",
                    "-ar", "48000", "-ac", "1", str(vo / "narration.wav")], check=True)
    raw.unlink()
    (vo / "timing.json").write_text(json.dumps({"total": round(total, 3), "lines": meta}, indent=1))
    (proj / "transcript.json").write_text(json.dumps(words_out, indent=0, ensure_ascii=False))
    print(f"total {total:.3f}s, {len(words_out)} words")


if __name__ == "__main__":
    main()

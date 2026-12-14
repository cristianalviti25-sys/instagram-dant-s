#!/usr/bin/env python3
"""Two-character narration from recorded voice files (one file per line, e.g. from ElevenLabs).

Usage: python3 voice_files.py <project_dir>

Reads   assets/vo/lines.json         [{"id","who","text","fx"?,"gap"?,"also"?}, ...]
          or {"lead_in"?, "hold"?, "lines": [...]} to change where the first line starts and how long
          the video goes on after the last word
          text = the subtitle text (its words are shown one by one at the times found in the file)
          fx   = "muffled": the voice through a mouthful of foam
          gap  = silence after the line, in seconds (default 0.4)
          also = other characters saying the same line at the same time (their own files,
                 <id>-<who>.mp3, started together with the first one)
        assets/vo/<SRC>/<id>-<who>.mp3 (or .wav): the recorded line
        assets/vo/<SRC>/words.json: word times of every file, from align_words.py
Writes  assets/vo/Lxx.wav (processed, 48 kHz), assets/vo/narration.wav (48 kHz mono, -16 LUFS),
        assets/vo/timing.json (with "end", the length of the video), transcript.json

Every file is cut to its speech (a short lead and tail kept, with fades), brought to the same loudness
as the others, and sent through the voice chain of voice_it.py without its pitch shift. The lines follow
each other with the gaps of lines.json; the video ends HOLD seconds after the last word.
"""
import json
import re
import subprocess
import sys
import tempfile
from pathlib import Path

import numpy as np
import soundfile as sf

sys.path.insert(0, str(Path(__file__).resolve().parent))
import voice_it  # noqa: E402

SRC = "elevenlabs"
SR = voice_it.SR = 48000  # the voice chain of voice_it.py, at 48 kHz
LEAD_IN = 0.3  # the first line starts here
HOLD = 1.6  # the video goes on this long after the last word (the end card)
PRE, POST = 0.03, 0.09  # kept before the first and after the last sound of a file
FADE_IN, FADE_OUT = 0.005, 0.05
EDGE_DB = -45  # a file's sound starts and ends where its level crosses this (dB under its peak)
VOICED_DB = -36  # inside a line, a word's sound is where the level is above this
LINE_LUFS = -20.0  # every line is brought to this loudness before the chain
GAIN_DB = {"cornelio": 0.5, "ugo": 0.0}  # Cornelio a touch forward; any other character 0 dB
CAST = {"engine": SRC, "semitones": 0.0, "gain_db": 0.0}


def read(path):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", str(path), "-f", "f32le", "-ac", "1", "-ar", str(SR), "-"],
                         capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32).copy()


def level(x, win=0.01):
    """dB under the peak, one value per 10 ms."""
    n = int(win * SR)
    e = np.sqrt(np.convolve(x.astype(np.float64) ** 2, np.ones(n) / n, mode="same"))[::n]
    return 20 * np.log10(e / e.max() + 1e-9), win


def lufs(x):
    """Integrated loudness (EBU R128)."""
    with tempfile.TemporaryDirectory() as d:
        p = Path(d) / "x.wav"
        sf.write(p, np.concatenate([x, np.zeros(int(0.5 * SR), np.float32)]), SR)
        m = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-i", str(p), "-af", "ebur128", "-f", "null", "-"],
                           capture_output=True, text=True, check=True).stderr
    return float(re.findall(r"I:\s+(-?[\d.]+) LUFS", m)[-1])


def words_in(db, win, heard, a0, a1):
    """Word spans inside the cut file: the recognizer's start times, moved to where the sound starts,
    and each word's end where its sound stops before the next one."""
    voiced = db > VOICED_DB
    fr = lambda t: int(np.clip(round(t / win), 0, len(db) - 1))  # noqa: E731
    starts = [max(w["start"], a0) for w in heard]
    spans = []
    for i, s in enumerate(starts):
        nxt = starts[i + 1] if i + 1 < len(starts) else a1
        k0, k1 = fr(s), fr(nxt)
        on = np.where(voiced[k0:max(k1, k0 + 1)])[0]
        if len(on) and i > 0:  # a pause before the word: it starts with its sound
            s = (k0 + on[0]) * win
        e = (k0 + on[-1] + 1) * win if len(on) else nxt
        if i + 1 == len(starts):
            e = a1
        spans.append([s, max(min(e, nxt), s + 0.08)])
    for i in range(1, len(spans)):  # starts moved forward may pass the previous end: keep the order
        spans[i][0] = max(spans[i][0], spans[i - 1][0] + 0.04)
        spans[i - 1][1] = min(spans[i - 1][1], spans[i][0])
    return spans


def norm(w):
    return re.sub(r"[^\w]", "", w.lower())


def map_words(heard, shown):
    """When the recognizer splits or joins words ("astrati" for "a strati") or mishears a short line,
    the subtitle words are spread over the heard ones by their letters: a word that is a third of the
    way through the letters starts a third of the way through the heard speech."""
    hl = [max(1, len(norm(w["text"]))) for w in heard]
    sl = [max(1, len(norm(w))) for w in shown]
    H, S = sum(hl), sum(sl)
    knots_c, knots_t = [0.0], [heard[0]["start"]]
    c = 0
    for w, n in zip(heard, hl):
        knots_c += [c, c + n]
        knots_t += [w["start"], w["end"]]
        c += n
    at = lambda frac: float(np.interp(frac * H, knots_c, knots_t))  # noqa: E731
    out, c = [], 0
    for n in sl:
        out.append({"start": at(c / S), "end": at((c + n) / S)})
        c += n
    return out


def cut(f):
    """The file cut to its sound, faded and brought to LINE_LUFS. Returns the clip, its level curve,
    where the sound starts and ends in the file, and where the cut starts."""
    x = read(f)
    db, win = level(x)
    on = np.where(db > EDGE_DB)[0]
    a0, a1 = on[0] * win, (on[-1] + 1) * win  # the sound of the file
    c0, c1 = max(0.0, a0 - PRE), min(len(x) / SR, a1 + POST)
    clip = x[int(c0 * SR):int(c1 * SR)].copy()
    fi, fo = int(FADE_IN * SR), int(FADE_OUT * SR)
    clip[:fi] *= np.linspace(0, 1, fi)
    clip[-fo:] *= np.cos(np.linspace(0, np.pi / 2, fo)) ** 2
    clip *= 10 ** ((LINE_LUFS - lufs(clip)) / 20)
    return clip, db, win, a0, a1, c0


def find(src, name):
    return next(p for p in (src / f"{name}.mp3", src / f"{name}.wav") if p.exists())


def main():
    proj = Path(sys.argv[1]).resolve()
    vo = proj / "assets" / "vo"
    src = vo / SRC
    conf = json.loads((vo / "lines.json").read_text())
    if isinstance(conf, list):
        conf = {"lines": conf}
    lines = conf["lines"]
    hold = float(conf.get("hold", HOLD))
    heard_all = json.loads((src / "words.json").read_text())

    t = float(conf.get("lead_in", LEAD_IN))
    segs, meta, words_out = [], [], []
    for i, L in enumerate(lines):
        who, shown = L["who"], L["text"].split()
        f = find(src, f"{L['id']}-{who}")
        heard = heard_all[f.name]["words"]
        if len(heard) != len(shown):
            if not L.get("map_words"):
                raise SystemExit(f"{L['id']}: heard {heard_all[f.name]['text']!r}, the subtitle is {L['text']!r}"
                                 " (listen to it; if the subtitle is right, add \"map_words\": true)")
            print(f"   {L['id']}: heard {heard_all[f.name]['text']!r}, words spread by letters")
            heard = map_words(heard, shown)
        clip, db, win, a0, a1, c0 = cut(f)
        clip = voice_it.chain(clip, CAST, L.get("fx")) * 10 ** (GAIN_DB.get(who, 0.0) / 20)
        spans = [(s - c0, e - c0) for s, e in words_in(db, win, heard, a0, a1)]
        also = []
        for who2 in L.get("also", []):  # the same line said together by another character
            f2 = find(src, f"{L['id']}-{who2}")
            c2, *_ = cut(f2)
            c2 = voice_it.chain(c2, CAST, L.get("fx")) * 10 ** (GAIN_DB.get(who2, 0.0) / 20)
            sf.write(vo / f"{L['id']}-{who2}.wav", c2, SR)
            segs.append((t, c2))
            also.append({"who": who2, "file": f"{L['id']}-{who2}.wav"})
        for w, (s, e) in zip(shown, spans):
            words_out.append({"id": f"w{len(words_out)}", "line": L["id"], "who": who, "text": w,
                              "start": round(t + s, 3), "end": round(t + e, 3)})
        sf.write(vo / f"{L['id']}.wav", clip, SR)
        segs.append((t, clip))
        speech_end = t + spans[-1][1]
        meta.append({"id": L["id"], "who": who, "start": round(t, 3), "end": round(speech_end, 3), **({"also": also} if also else {})})
        print(f"{L['id']} {who:9s} {t:7.3f} -> {speech_end:7.3f}  ({speech_end - t:5.2f}s)  {L['text']}")
        t = speech_end + (float(L.get("gap", 0.4)) if i < len(lines) - 1 else 0)

    end = float(np.ceil((t + hold) * 10) / 10)
    total = max(t, max(s + len(d) / SR for s, d in segs)) + voice_it.TAIL
    buf = np.zeros(int(total * SR) + 1, dtype=np.float32)
    for s, d in segs:
        n = int(round(s * SR))
        buf[n:n + len(d)] += d
    raw = vo / "narration_raw.wav"
    sf.write(raw, buf, SR)
    gain = -16 - lufs(buf)  # one gain for the whole narration, to -16 LUFS, and a limiter for the peaks
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", str(raw), "-af",
                    f"volume={gain:.2f}dB,alimiter=limit=0.84:attack=5:release=60:level=false:latency=true",
                    "-ar", "48000", "-ac", "1", str(vo / "narration.wav")], check=True)
    raw.unlink()
    (vo / "timing.json").write_text(json.dumps({"total": round(total, 3), "end": end, "lines": meta}, indent=1))
    (proj / "transcript.json").write_text(json.dumps(words_out, indent=0, ensure_ascii=False))
    print(f"last word {t:.3f}s, video {end}s, narration {total:.3f}s, {len(words_out)} words")


if __name__ == "__main__":
    main()

"""Mix one episode: python engine/sound.py <episode>. Writes out/<episode>/mix.wav and timing.json.

A line's "fx" is a list of [name, word or seconds]: the effect plays when that word is spoken.
"""
import json
import re
import sys

import numpy as np
import soundfile as sf

from voices import ROOT, clip, lines

SR = 24000
rng = np.random.default_rng(5)


def speak(ep, line):
    a, sr = sf.read(clip(ep, line))
    assert sr == SR
    loud = np.where(np.abs(a) > .02 * np.abs(a).max())[0]
    cut = max(0, loud[0] - 400)
    a = a[cut:loud[-1] + 1800]
    a[-600:] *= np.linspace(1, 0, min(600, len(a)))
    level = np.sqrt(np.mean(a[np.abs(a) > .02] ** 2))
    return np.clip(a * .16 / level, -.95, .95), cut / SR


def pauses(a, shortest=.14):
    n = SR // 50
    level = np.sqrt(np.mean(a[:len(a) // n * n].reshape(-1, n) ** 2, axis=1))
    quiet = np.concatenate([[False], level < .05 * level.max(), [False]]).astype(int)
    edges = np.flatnonzero(np.diff(quiet)).reshape(-1, 2) / 50
    return [[round(float(x), 2), round(float(y), 2)] for x, y in edges if y - x >= shortest and x > 0 and y < len(a) / SR - .1]


def put(buf, t, x):
    i = max(0, int(t * SR))
    buf[i:i + len(x)] += x[:max(0, len(buf) - i)]


def tone(f0, f1, d, amp, decay=0):
    n = int(d * SR)
    p = np.linspace(0, 1, n)
    env = np.exp(-p * decay) * np.minimum(1, p * 60) if decay else np.sqrt(np.sin(np.pi * p))
    return amp * np.sin(2 * np.pi * np.cumsum(f0 * (f1 / f0) ** p) / SR) * env


def noise(d, amp, smooth=12, shape=None):
    n = int(d * SR)
    p = np.linspace(0, 1, n)
    x = np.convolve(rng.normal(size=n), np.ones(smooth) / np.sqrt(smooth), "same")
    return amp * x * (np.sin(np.pi * p) if shape is None else shape(p))


def bell(f, d=1.2, amp=.2):
    t = np.arange(int(d * SR)) / SR
    return amp * sum(a * np.sin(2 * np.pi * f * h * t) * np.exp(-t * k) for h, a, k in ((1, 1, 4), (2.76, .35, 8), (5.4, .15, 14)))


def crackle(d=6.5, amp=.35):
    out = noise(d, .012, 40, lambda p: np.minimum(1, p * 8))
    for _ in range(int(d * 9)):
        put(out, rng.uniform(.1, d - .1), noise(.012, amp * rng.uniform(.1, .6), 3, lambda p: np.exp(-p * 5)))
    return out


FX = {"pop": lambda: tone(320, 950, .09, .3), "thud": lambda: tone(140, 50, .3, .7, 4), "ding": lambda: bell(1320),
      "whoosh": lambda: noise(.7, .16, 26), "zap": lambda: tone(1800, 260, .22, .22) + noise(.22, .06, 4),
      "rise": lambda: tone(260, 1300, .9, .1), "snap": lambda: noise(.08, .35, 3, lambda p: np.exp(-p * 6)),
      "drop": lambda: tone(500, 1300, .11, .28), "breath": lambda: noise(1.5, .1, 18), "charge": lambda: tone(180, 720, 1.0, .12),
      "crackle": crackle, "links": lambda: np.concatenate([np.pad(bell(f, .3, .13), (0, 0))[:int(.13 * SR)] for f in (523, 587, 659, 784, 880, 1047, 1175, 1319)])}

# original tune: warm mallets over a soft pad. C  Am  F  G
CHORDS = [(48, [60, 64, 67, 71]), (45, [57, 60, 64, 67]), (41, [57, 60, 65, 69]), (43, [59, 62, 67, 69])]
TUNE = [79, 0, 76, 0, 74, 76, 0, 72, 0, 0, 76, 0, 72, 0, 69, 0, 77, 0, 76, 0, 72, 74, 0, 69, 0, 0, 74, 0, 71, 0, 67, 0]


def hz(m):
    return 440 * 2 ** ((m - 69) / 12)


def mallet(m, d, amp):
    t = np.arange(int(d * SR)) / SR
    return amp * np.minimum(1, t * 400) * (np.sin(2 * np.pi * hz(m) * t) * np.exp(-t * 6) + .25 * np.sin(2 * np.pi * hz(m) * 4 * t) * np.exp(-t * 22))


def pad(notes, d, amp):
    t = np.arange(int(d * SR)) / SR
    env = np.minimum(1, np.minimum(t / .8, (d - t) / .8))
    return amp * env * sum(np.sin(2 * np.pi * hz(m) * (1 + e) * t) for m in notes for e in (-.0015, .0015)) / len(notes)


def music(n, bpm=96):
    out, half = np.zeros(n), 30 / bpm
    for k in range(int((n / SR - 1) / half)):
        t, (root, ch) = k * half, CHORDS[k // 8 % 4]
        if k % 8 == 0:
            put(out, t, pad(ch, 8 * half + .8, .28))
        if k % 8 in (0, 5):
            put(out, t, mallet(root, .9, .8))
        put(out, t, mallet(ch[(k * 3) % 4], .5, .16))
        if TUNE[k % 32] and k // 32 % 2:
            put(out, t, mallet(TUNE[k % 32], .7, .3))
    return out


def build(ep):
    out = ROOT / "out" / ep
    out.mkdir(parents=True, exist_ok=True)
    f = ROOT / "episodes" / ep / "voice" / "words.json"
    heard = json.loads(f.read_text()) if f.exists() else {}
    t, parts, timing, cues = 0, [], [], []
    for line in lines(ep):
        (a, cut), gap = speak(ep, line), line.get("gap", .12)
        d = len(a) / SR
        words = heard.get(clip(ep, line).stem)
        item = {"shot": line["shot"], "text": line["text"], "t": round(t, 3), "d": round(d, 3), "g": gap, "pauses": pauses(a)}
        if words:
            item["words"] = [round(max(0, w - cut), 2) for w in words]
        timing.append(item)
        plain = [re.sub(r"[^a-z'-]", "", w.lower()) for w in line["text"].split()]
        for name, at in line.get("fx", []):
            cues.append((name, t + (at if isinstance(at, (int, float)) else item["words"][plain.index(at)])))
        parts += [a, np.zeros(int(gap * SR))]
        t += d + gap
    voice = np.concatenate(parts)
    n, fx = len(voice), np.zeros(len(voice))
    for name, at in cues:
        put(fx, at, FX[name]())
    level = np.convolve(np.abs(voice), np.ones(4800) / 4800, "same")
    mix = np.tanh(1.05 * (voice + music(n) * .17 * (1 - .45 * np.minimum(1, level / .06)) + fx * .7))
    mix[-SR // 2:] *= np.linspace(1, 0, SR // 2)
    sf.write(out / "mix.wav", mix, SR)
    (out / "timing.json").write_text(json.dumps(timing, indent=1))
    print(f"{ep}: {n / SR:.1f}s")
    if n / SR < 61:
        print("WARNING under 61s: TikTok only pays for videos over a minute")


if __name__ == "__main__":
    build(sys.argv[1])

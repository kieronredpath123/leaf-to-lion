"""Mix one episode: python engine/sound.py <episode>. Writes out/<episode>/mix.wav and timing.json.

A line's "fx" is a list of [name, word or seconds]: the effect plays when that word is spoken.
A line's "bed" is the background sound (see BEDS) from that line on, until another line changes it. To change part-way
through a line, give a list: ["night", ["meadow", "breakfast"]]. Every moment of every video needs one (Kieron, 30 Dec 2026).
"""
import json
import re
import sys

import numpy as np
import soundfile as sf

from voices import ROOT, clip, lines

SR = 24000
BED = .04  # background sound level: clearly there in the gaps, never in the way of the narrator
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

def beats(rates, amp=.5):
    """Heartbeats: rates = beats per second at each moment, evenly spread over the sound."""
    out, phase = np.zeros(len(rates)), np.cumsum(rates) / SR
    for i in np.flatnonzero(np.diff(np.floor(phase))):
        k = min(1, .9 / rates[i])
        put(out, i / SR, tone(95, 48, .16, amp, 5))
        put(out, i / SR + .22 * k, tone(80, 45, .13, amp * .6, 5))
    return out


FX["heart-fast"] = lambda: beats(np.full(int(5.5 * SR), 6.), .4)
FX["heart-brief"] = lambda: beats(np.full(int(2.2 * SR), 6.), .4)
FX["heart-slow"] = lambda: beats(np.interp(np.arange(int(6 * SR)) / SR, [1.2, 3.4], [6, .8]), .6)

# background sounds, all made here so nothing needs a licence
air = np.random.default_rng(11)


def band(n, lo, hi, tilt=1.):
    """Soft noise between two pitches; a higher tilt makes it darker."""
    spec, f = np.fft.rfft(air.normal(size=n)), np.fft.rfftfreq(n, 1 / SR)
    x = np.fft.irfft(spec * (np.maximum(f, 20) / 400) ** -tilt / (1 + (lo / np.maximum(f, 1)) ** 4) / (1 + (f / hi) ** 4), n)
    return x / np.sqrt(np.mean(x ** 2))


def drift(n, low, every=2.5):
    """A slow random swell between low and 1, like gusts."""
    k = int(n / SR / every) + 3
    return np.interp(np.arange(n) / SR, np.arange(k) * every, air.uniform(low, 1, k))


def scatter(n, make, every):
    out, t = np.zeros(n), air.uniform(0, every * .5)
    while t < n / SR:
        put(out, t, make())
        t += every * air.uniform(.5, 1.5)
    return out


def chirps():
    """One bird phrase: a few quick sliding whistles, near or far."""
    f, amp, kind = air.uniform(2400, 4300), air.uniform(.25, 1), air.integers(3)
    out = np.zeros(int(1.6 * SR))
    for i in range(air.integers(2, 7)):
        d = [.07, .14, .1][kind]
        n = int(d * SR)
        p = np.linspace(0, 1, n)
        slide = [1 + .35 * p, 1.2 - .3 * p, 1 + .12 * np.sin(p * 18)][kind]
        put(out, i * (d + [.05, .1, .03][kind]), amp * np.sin(np.pi * p) ** 1.5 * np.sin(2 * np.pi * np.cumsum(f * slide * (1 + .04 * (i % 2))) / SR))
    return out


def cricket(n, f, rate, amp):
    t = np.arange(n) / SR
    burst = (np.mod(t * rate + air.uniform(), 1) < .42) * np.maximum(0, np.sin(2 * np.pi * 31 * t)) ** 2
    return amp * np.sin(2 * np.pi * f * t) * np.convolve(burst, np.ones(120) / 120, "same") * drift(n, .5, 3)


def owl():
    out = np.zeros(int(1.8 * SR))
    for at, d in ((0, .22), (.42, .16), (.66, .6)):
        put(out, at, tone(400, 370, d, .55) + tone(800, 740, d, .08))
    return out


def bubble():
    f = air.uniform(260, 800)
    return tone(f, f * air.uniform(1.4, 2.2), air.uniform(.05, .12), air.uniform(.15, .7))


def meadow(n):
    return band(n, 150, 2200, .8) * drift(n, .35) * .45 + scatter(n, chirps, .75) * .75 + band(n, 4500, 6500, 0) * drift(n, .1, 1.2) * .06


def night(n):
    return band(n, 80, 900, 1) * drift(n, .4) * .3 + cricket(n, 4150, 1.9, 1) + cricket(n, 3700, 2.3, .6) + scatter(n, owl, 9)


def wind(n):
    t = np.arange(n) / SR
    whistle = np.sin(2 * np.pi * np.cumsum(520 + 160 * drift(n, 0, 1.3)) / SR) * drift(n, 0, 1.7) ** 2
    return band(n, 90, 1300, .9) * drift(n, .35, 1.4) * 1. + whistle * .12


def inside(n):
    t = np.arange(n) / SR
    return band(n, 60, 420, 1) * drift(n, .5) * .7 + .35 * np.sin(2 * np.pi * 98 * t) * (.6 + .4 * np.sin(2 * np.pi * .5 * t)) + scatter(n, bubble, .16)


def warmth(n):
    return band(n, 50, 600, 1.2) * drift(n, .4, .8) * .8 + scatter(n, lambda: noise(.02, air.uniform(.2, 1), 3, lambda p: np.exp(-p * 5)), .12) * .8


def hum(n):
    t = np.arange(n) / SR
    return sum(a * np.sin(2 * np.pi * 50 * h * t) for h, a in ((2, .7), (4, .35), (6, .2), (10, .07))) * drift(n, .8) + band(n, 100, 1500, .7) * .3


def room(n):
    out = band(n, 80, 1200, 1) * .3
    for i in range(int(n / SR * 2)):
        put(out, i / 2, noise(.03, 1.2 if i % 2 else .8, 3, lambda p: np.exp(-p * 9)))
    return out


BEDS = {"meadow": meadow, "night": night, "wind": wind, "inside": inside, "warmth": warmth, "hum": hum, "room": room}


def heard_level(x):
    """Loudness roughly as an ear (and a phone speaker) hears it: low rumble counts for less, whistles for more."""
    f2, p = np.fft.rfftfreq(len(x), 1 / SR) ** 2, np.abs(np.fft.rfft(x)) ** 2
    ear = 1.26 * 12194 ** 2 * f2 ** 2 / ((f2 + 20.6 ** 2) * np.sqrt((f2 + 107.7 ** 2) * (f2 + 737.9 ** 2)) * (f2 + 12194 ** 2))
    return np.sqrt(2 * np.sum(p * (.8 * ear ** 2 + .2)) / len(x) ** 2)


def background(n, plan):
    """plan = [(second, bed name)]; each fades into the next, all at the same loudness."""
    if not plan or plan[0][0] > .01:
        sys.exit('no background sound: give the first line a "bed" (' + ", ".join(BEDS) + ")")
    out, fade = np.zeros(n), .25
    for (t0, name), (t1, _) in zip(plan, plan[1:] + [(n / SR + 1, "")]):
        i, j = max(0, int((t0 - fade) * SR)), min(n, int((t1 + fade) * SR))
        x = BEDS[name](j - i)
        x = np.tanh(x / heard_level(x) / 4) * 4
        k = np.arange(j - i) / SR / (2 * fade)
        ends = np.minimum(1, k if t0 > 0 else k * 5 + .2) * np.minimum(1, k[::-1] if t1 < n / SR else 1)
        out[i:j] += x * np.sin(ends * np.pi / 2)
    return out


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
    t, parts, timing, cues, beds = 0, [], [], [], []
    for line in lines(ep):
        (a, cut), gap = speak(ep, line), line.get("gap", .12)
        d = len(a) / SR
        words = heard.get(clip(ep, line).stem)
        item = {"shot": line["shot"], "text": line["text"], "t": round(t, 3), "d": round(d, 3), "g": gap, "pauses": pauses(a)}
        if words:
            item["words"] = [round(max(0, w - cut), 2) for w in words]
        timing.append(item)
        plain = [re.sub(r"[^a-z'-]", "", w.lower()) for w in line["text"].split()]
        when = lambda at: t + (at if isinstance(at, (int, float)) else item["words"][plain.index(at)])
        cues += [(name, when(at)) for name, at in line.get("fx", [])]
        bed = line.get("bed", [])
        for b in [bed] if isinstance(bed, str) else bed:
            beds.append((t, b) if isinstance(b, str) else (when(b[1]), b[0]))
        parts += [a, np.zeros(int(gap * SR))]
        t += d + gap
    voice = np.concatenate(parts)
    n, fx = len(voice), np.zeros(len(voice))
    for name, at in cues:
        put(fx, at, FX[name]())
    level = np.convolve(np.abs(voice), np.ones(4800) / 4800, "same")
    talking = np.minimum(1, level / .06)
    under = music(n) * .17 * (1 - .45 * talking) + background(n, beds) * BED * (1 - .4 * talking)
    mix = np.tanh(1.05 * (voice + under + fx * .7))
    mix[-SR // 2:] *= np.linspace(1, 0, SR // 2)
    sf.write(out / "mix.wav", mix, SR)
    (out / "timing.json").write_text(json.dumps(timing, indent=1))
    print(f"{ep}: {n / SR:.1f}s")
    if n / SR < 61:
        print("WARNING under 61s: TikTok only pays for videos over a minute")


if __name__ == "__main__":
    build(sys.argv[1])

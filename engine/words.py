"""Listen to an episode's recordings: python engine/words.py <episode>

Prints any line where the voice didn't say what the script says, and saves when each word starts
(voice/words.json) so captions and pictures land on the word. Needs: pip install faster-whisper
"""
import difflib
import json
import re
import sys

import numpy as np
import soundfile as sf
from faster_whisper import WhisperModel

from voices import ROOT, clip, lines


def norm(w):
    return re.sub(r"[^a-z0-9']", "", w.lower())


def main(ep):
    model, out = WhisperModel("small.en", device="cpu", compute_type="int8"), {}
    for line in lines(ep):
        path = clip(ep, line)
        x, sr = sf.read(path)
        x = np.interp(np.arange(0, len(x) / sr, 1 / 16000), np.arange(len(x)) / sr, x).astype("float32")
        segs, _ = model.transcribe(x, word_timestamps=True, beam_size=5)
        heard = [w for s in segs for w in s.words]
        want = line["text"].split()
        a, b = [norm(w) for w in want], [norm(w.word) for w in heard]
        at = [None] * len(want)
        for m in difflib.SequenceMatcher(None, a, b, autojunk=False).get_matching_blocks():
            for i in range(m.size):
                at[m.a + i] = float(heard[m.b + i].start)
        if a != b:
            print("CHECK", line["text"], "\n   heard:", " ".join(w.word.strip() for w in heard))
        at[0] = at[0] if at[0] is not None else 0.0
        known = [i for i, x in enumerate(at) if x is not None] + [len(at)]
        ends = {**{i: at[i] for i in known[:-1]}, len(at): float(heard[-1].end)}
        for i, j in zip(known, known[1:]):
            for k in range(i + 1, j):
                at[k] = ends[i] + (ends[j] - ends[i]) * (k - i) / (j - i)
        out[path.stem] = [round(x, 2) for x in at]
    (ROOT / "episodes" / ep / "voice" / "words.json").write_text(json.dumps(out))


if __name__ == "__main__":
    main(sys.argv[1])

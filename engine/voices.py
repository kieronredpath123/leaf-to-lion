"""Record an episode's new or changed lines: python engine/voices.py <episode>

Recordings are committed as episodes/<id>/voice/<hash>.flac. The narrator is a made-up voice, not a real person:
Chatterbox Turbo reading as engine/voices/narrator.flac. Add "take": 2 to a line to record it again, or
"say" to have it spoken differently from how it's captioned.
Needs its own virtual environment: pip install -r requirements-voices.txt
"""
import hashlib
import json
import sys
import time
from pathlib import Path

import soundfile as sf

ROOT = Path(__file__).resolve().parent.parent
REF = ROOT / "engine" / "voices" / "narrator.flac"


def lines(ep):
    return json.loads((ROOT / "episodes" / ep / "script.json").read_text())["lines"]


def clip(ep, line):
    key = f"narrator|{line.get('say', line['text'])}|{line.get('take', 1)}"
    return ROOT / "episodes" / ep / "voice" / (hashlib.sha1(key.encode()).hexdigest()[:12] + ".flac")


def main(ep):
    todo = [x for x in lines(ep) if not clip(ep, x).exists()]
    if not todo:
        return print("nothing to record")
    import torch
    from huggingface_hub import snapshot_download
    from chatterbox.tts_turbo import ChatterboxTurboTTS
    model = ChatterboxTurboTTS.from_local(snapshot_download(
        "ResembleAI/chatterbox-turbo", allow_patterns=["*.safetensors", "*.json", "*.txt", "*.pt", "*.model"]), "cpu")
    model.prepare_conditionals(str(REF), norm_loudness=False)
    for line in todo:
        t, path = time.time(), clip(ep, line)
        torch.manual_seed(line.get("take", 1))
        wav = model.generate(line.get("say", line["text"]))[0].numpy()
        path.parent.mkdir(exist_ok=True)
        sf.write(path, wav, model.sr)
        print(f"{len(wav) / model.sr:.1f}s in {time.time() - t:.0f}s: {line['text']}", flush=True)


if __name__ == "__main__":
    main(sys.argv[1])

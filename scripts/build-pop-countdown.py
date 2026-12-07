"""Make four dry, bright pop cues from Kenney's CC0 Interface Sounds.

Usage: python scripts/build-pop-countdown.py <folder containing drop_001.ogg and click_003.ogg>
Authoring dependencies: numpy, soundfile. No runtime dependencies.
Source URLs and hashes are recorded in assets/concert/source.json.
"""
from pathlib import Path
import sys

import numpy as np
import soundfile as sf

ROOT = Path(__file__).resolve().parents[1]
SOURCE = Path(sys.argv[1]).resolve()
RATE = 44100


def load(name, speed):
    audio, rate = sf.read(SOURCE / name, always_2d=True)
    mono = audio.mean(axis=1)
    positions = np.arange(0, len(mono) - 1, rate / RATE * speed)
    return np.interp(positions, np.arange(len(mono)), mono)


cues = []
for number, speed in zip(range(5, 9), [1, 1.04, 1.09, 1.15]):
    pop = load("drop_001.ogg", speed)
    snap = load("click_003.ogg", 1)
    cue = np.zeros(max(len(pop), len(snap)) + round(RATE * .012))
    cue[:len(pop)] += pop
    cue[:len(snap)] += snap * .07
    # Remove DC and taper the boundaries; no reverb, chime or extra entrance cue.
    cue -= cue.mean()
    fade_in, fade_out = round(RATE * .001), round(RATE * .012)
    cue[:fade_in] *= np.linspace(0, 1, fade_in)
    cue[-fade_out:] *= np.linspace(1, 0, fade_out)
    cue *= .78 / max(np.max(np.abs(cue)), .001)
    sf.write(ROOT / "assets" / "concert" / f"pop-{number}.wav", cue, RATE, subtype="PCM_16")
    cues.append(cue)

# A local review file, outside the deployable repository.
preview = np.zeros(round(RATE * 1.85))
for index, cue in enumerate(cues):
    start = round(index * .43 * RATE)
    preview[start:start + len(cue)] += cue * .65
sf.write(SOURCE / "pop-count-preview.wav", preview, RATE, subtype="PCM_16")

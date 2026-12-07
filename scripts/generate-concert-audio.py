"""Original short entrance cues; deterministic, sample-free, 44.1 kHz mono."""
from pathlib import Path
import math
import random
import struct
import wave

RATE = 44100
OUT = Path(__file__).resolve().parents[1] / "assets" / "concert"


def write(name, samples):
    peak = max(abs(x) for x in samples)
    gain = min(1, 0.68 / peak)
    with wave.open(str(OUT / name), "wb") as wav:
        wav.setparams((1, 2, RATE, 0, "NONE", "not compressed"))
        wav.writeframes(b"".join(struct.pack("<h", round(x * gain * 32767)) for x in samples))
    rms = math.sqrt(sum((x * gain) ** 2 for x in samples) / len(samples))
    print(f"{name}: {len(samples) / RATE:.2f}s, peak={peak * gain:.3f}, RMS={rms:.3f}")


rng = random.Random(56)
hit = []
for i in range(round(RATE * 0.28)):
    t = i / RATE
    attack = min(t / 0.002, 1)
    phase = 2 * math.pi * (58 * t + 92 * 0.018 * (1 - math.exp(-t / 0.018)))
    body = math.sin(phase) * math.exp(-t / 0.062) * 0.62
    tick = rng.uniform(-1, 1) * math.exp(-t / 0.008) * 0.11
    ring = math.sin(2 * math.pi * 1046.5 * t) * math.exp(-t / 0.032) * 0.045
    hit.append((body + tick + ring) * attack * min(1, (0.28 - t) / 0.025))
write("count-hit.wav", hit)

rng = random.Random(78)
reveal = []
low = 0
for i in range(round(RATE * 1.65)):
    t = i / RATE
    noise = rng.uniform(-1, 1)
    low += (noise - low) * (0.06 + 0.28 * min(t / 0.5, 1))
    sweep = low * math.sin(math.pi * min(t / 0.52, 1)) ** 2 * 0.32
    chime = 0
    for start, freq in [(0.55, 1046.5), (0.62, 1318.5), (0.69, 1568)]:
        for delay, gain in [(0, 1), (0.13, 0.23), (0.27, 0.09)]:
            age = t - start - delay
            if age >= 0:
                env = min(age / 0.006, 1) * math.exp(-age / 0.24)
                chime += (math.sin(2 * math.pi * freq * age) + 0.18 * math.sin(2 * math.pi * freq * 2.005 * age)) * env * 0.10 * gain
    reveal.append((sweep + chime) * min(1, (1.65 - t) / 0.08))
write("stage-open.wav", reveal)

"""Author a layered dance-pop concert sting at the site's existing 430 ms beat.

Usage: python scripts/build-impact-countdown.py <preview folder>
Dependencies: numpy, soundfile. All sound layers are original synthesis.
Writes isolated stems and the full review mix outside the site repository.
"""
from pathlib import Path
import json
import sys

import numpy as np
import soundfile as sf

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "assets" / "concert"
REVIEW = Path(sys.argv[1]).resolve()
REVIEW.mkdir(parents=True, exist_ok=True)
RATE = 44100
RNG = np.random.default_rng(241208)


def time(seconds):
    return np.arange(round(seconds * RATE)) / RATE


def fade(x, attack=.001, release=.025):
    x = x.copy()
    a, r = round(attack * RATE), min(round(release * RATE), len(x))
    shape = np.ones(len(x))
    shape[:a] *= np.linspace(0, 1, a)
    shape[-r:] *= np.linspace(1, 0, r)
    return x * (shape[:, None] if x.ndim == 2 else shape)


def band(x, low, high):
    f = np.fft.rfftfreq(len(x), 1 / RATE)
    curve = 1 / (1 + (low / np.maximum(f, 1)) ** 6)
    curve *= 1 / (1 + (f / high) ** 8)
    return np.fft.irfft(np.fft.rfft(x) * curve, n=len(x))


def noise(seconds, low, high):
    x = band(RNG.normal(size=len(time(seconds))), low, high)
    return x / max(np.std(x), .001)


def stereo(x, pan=0):
    angle = (pan + 1) * np.pi / 4
    return x[:, None] * np.array([np.cos(angle), np.sin(angle)])


def put(dst, src, at=0, gain=1):
    i = round(at * RATE)
    n = min(len(src), len(dst) - i)
    if n > 0:
        dst[i:i + n] += src[:n] * gain


def kick():
    t = time(.34)
    hz = 57 + 130 * np.exp(-t / .023)
    body = np.sin(2 * np.pi * np.cumsum(hz) / RATE)
    body *= (1 - np.exp(-t / .001)) * np.exp(-t / .085)
    # A short midrange knock makes the downbeat audible on phone speakers.
    knock = np.sin(2 * np.pi * 155 * t) * np.exp(-t / .024) * .22
    attack = noise(.34, 1600, 7000) * np.exp(-t / .004) * .10
    return stereo(fade(np.tanh((body + knock + attack) * 1.55) * .66))


def claps(strength):
    dst = np.zeros((round(RATE * .48), 2))
    for delay, pan, gain in [(0, -.12, .65), (.009, -.7, .40), (.019, .65, .46), (.032, .08, .48)]:
        t = time(.25)
        burst = noise(.25, 750, 8500) * np.exp(-t / (.032 + delay))
        burst += np.sin(2 * np.pi * 185 * t) * np.exp(-t / .023) * .12
        put(dst, stereo(fade(burst, .0005, .02), pan), delay, gain * strength)
    # A short, wide room response, with no repeated musical notes.
    dry = dst.copy()
    put(dst, dry[:, ::-1], .057, .13)
    put(dst, dry, .091, .07)
    return dst


def chord(notes, length, brightness=1, hold=0):
    t = time(length)
    dst = np.zeros((len(t), 2))
    for midi in notes:
        hz = 440 * 2 ** ((midi - 69) / 12)
        for cents, pan in [(-8, -.85), (0, 0), (8, .85)]:
            f = hz * 2 ** (cents / 1200)
            phase = RNG.uniform(0, 2 * np.pi)
            tone = np.zeros(len(t))
            # Band-limited brass/saw stack, opening brightly and closing quickly.
            for harmonic in range(1, 13):
                cutoff = np.exp(-(harmonic - 1) / (2.3 + 3.2 * brightness * np.exp(-t / .095)))
                tone += np.sin(2 * np.pi * f * harmonic * t + phase) * cutoff / harmonic
            dst += stereo(tone, pan)
    env = (1 - np.exp(-t / .003)) * np.exp(-np.maximum(t - hold, 0) / (length * .27))
    return fade(dst * env[:, None] / np.sqrt(len(notes) * 3), .002, .05)


def cymbal(length, amount=1):
    t = time(length)
    dst = np.zeros((len(t), 2))
    for channel in range(2):
        metal = sum(np.sin(2 * np.pi * f * t) for f in [3167, 4309, 5813, 7237, 9173]) * .035
        wash = noise(length, 5200, 14500) * .16 + metal
        dst[:, channel] = wash * np.exp(-t / (length * .28)) * amount
    return fade(dst, .0008, .055)


def sweep(length):
    t = time(length)
    x = noise(length, 1800, 12000)
    env = (t / length) ** 1.8
    pan = np.linspace(-.8, .8, len(t))
    angle = (pan + 1) * np.pi / 4
    return fade(x[:, None] * np.column_stack([np.cos(angle), np.sin(angle)]) * env[:, None], .02, .008)


def polish(x):
    # Keep the transient, add density, and avoid hard clipping.
    x -= x.mean(axis=0)
    return fade(np.tanh(x * 1.28) / 1.28, .0007, .035)


voicings = [[60, 67, 72, 76], [62, 69, 74, 77], [64, 71, 76, 79], [67, 74, 79, 83]]
cues = []
all_stems = []
for index, notes in enumerate(voicings):
    layers = {name: np.zeros((round(RATE * .69), 2)) for name in ['kick', 'claps', 'brass', 'air', 'sweep']}
    put(layers['kick'], kick(), gain=.84 + index * .055)
    put(layers['claps'], claps(.47 + index * .045))
    hit = chord(notes, .35 + index * .025, 1 + index * .08)
    put(layers['brass'], hit, gain=.53 + index * .055)
    put(layers['brass'], hit[:, ::-1], .071, .065)
    put(layers['air'], cymbal(.56, .65 + index * .18))
    put(layers['sweep'], sweep(.16), .253, .035 + index * .014)
    cues.append(polish(sum(layers.values())))
    all_stems.append(layers)

# The curtain's opening gets a full major-chord downbeat, not a glitter arpeggio.
layers = {name: np.zeros((round(RATE * 1.55), 2)) for name in ['kick', 'claps', 'brass', 'air', 'sweep']}
put(layers['kick'], kick(), gain=1.85)
t = time(.52)
bass = np.sin(2 * np.pi * 65.406 * t) * np.exp(-t / .16)
put(layers['kick'], stereo(fade(bass, .002, .05)), gain=.43)
put(layers['claps'], claps(1.02))
final_chord = chord([48, 60, 64, 67, 72, 76, 79, 84], 1.15, 1.40, hold=.18)
put(layers['brass'], final_chord, gain=1.02)
put(layers['brass'], final_chord[:, ::-1], .077, .13)
put(layers['brass'], final_chord, .143, .065)
put(layers['air'], cymbal(1.48, 1.65))
put(layers['sweep'], sweep(.14)[::-1], gain=.23)
cues.append(polish(sum(layers.values())))
all_stems.append(layers)

starts = [0, .43, .86, 1.29, 1.8]
# Freeze the four approved number cues at their original, bit-identical level.
gain = .996364118102337
cues[:4] = [cue * gain for cue in cues[:4]]
# Master the finale separately, preserving density and checking reconstructed peaks.
final_spectrum = np.fft.rfft(cues[4], axis=0)
oversampled = np.fft.irfft(final_spectrum, n=len(cues[4]) * 4, axis=0) * 4
cues[4] *= .87 / np.max(np.abs(oversampled))
preview = np.zeros((round(RATE * 3.4), 2))
for start, cue in zip(starts, cues):
    put(preview, cue, start)
names = ['impact-5', 'impact-6', 'impact-7', 'impact-8', 'impact-finale']
for name, cue in zip(names, cues):
    sf.write(OUT / (name + '.wav'), cue, RATE, subtype='PCM_16')
sf.write(REVIEW / 'impact-count-preview.wav', preview, RATE, subtype='PCM_16')
for stem in all_stems[0]:
    track = np.zeros_like(preview)
    for start, layers in zip(starts, all_stems):
        put(track, layers[stem], start)
    sf.write(REVIEW / (stem + '.wav'), track * .90 / max(np.abs(track).max(), .001), RATE, subtype='PCM_16')
report = {
    'files': names,
    'duration_seconds': len(preview) / RATE,
    'sequence_peak_dbfs': float(20 * np.log10(np.max(np.abs(preview)))),
    'active_rms_dbfs': [round(float(20 * np.log10(np.sqrt(np.mean(c[:round(RATE * .22)] ** 2)))), 2) for c in cues],
    'layers': list(all_stems[0]),
}
(REVIEW / 'mix-report.json').write_text(json.dumps(report, indent=2) + '\n', encoding='utf-8')
print(json.dumps(report, indent=2))

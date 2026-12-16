"""Synthesised sound effects and a quiet music bed for a short when no CC0 recordings are at hand.

    python audio/synth_sfx.py sfx_synth                 # writes sfx_synth/<category>/<name>_<n>.wav (48 kHz mono) + index
    python audio/synth_sfx.py --music music_bed.wav --scenes "0:dawn,20.2:noon,38.3:cut,49.6:tense,55.5:gold,60:dawn" --length 61.4

Recordings beat synthesis (references/sound_and_subtitles.md §3): use this only as a stand-in, and say so to the user.
Nothing here sounds like a voice (no gasps, laughs or crowd murmur): water, sand, wood, rope, claps, air, plucked strings.
"""
import argparse
import os
import sys

import numpy as np
from scipy import signal

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
SR = 48000
rng = np.random.default_rng(7)


def t_(d):
    return np.arange(int(d * SR)) / SR


def env(n, a=0.005, r=0.2, curve=4.0):
    """attack-decay envelope over n samples: linear attack of a seconds, exponential tail"""
    t = np.arange(n) / SR
    e = np.minimum(1, t / max(a, 1e-4)) * np.exp(-np.maximum(0, t - a) * curve / max(r, 1e-3))
    return e


def bp(x, lo, hi, order=2):
    return signal.sosfilt(signal.butter(order, [lo, hi], btype="bandpass", fs=SR, output="sos"), x)


def lp(x, hz, order=2):
    return signal.sosfilt(signal.butter(order, hz, btype="lowpass", fs=SR, output="sos"), x)


def hp(x, hz, order=2):
    return signal.sosfilt(signal.butter(order, hz, btype="highpass", fs=SR, output="sos"), x)


def chirp(d, f0, f1, curve=1.0):
    t = t_(d)
    f = f0 + (f1 - f0) * (t / d) ** curve
    return np.sin(2 * np.pi * np.cumsum(f) / SR)


def norm(x, peak=0.9):
    m = np.max(np.abs(x)) or 1
    return x / m * peak


def fade(x, a=0.003, b=0.02):
    n = len(x); ia, ib = int(a * SR), int(b * SR)
    if ia: x[:ia] *= np.linspace(0, 1, ia)
    if ib: x[-ib:] *= np.linspace(1, 0, ib)
    return x


def noise(d):
    return rng.standard_normal(int(d * SR))


# ------------------------------------------------------------------ effects
def bubble(d, f0, f1):
    return chirp(d, f0, f1, 0.6) * env(int(d * SR), 0.002, d * 0.7)


def pour(d=2.4):
    x = bp(noise(d), 900, 4200) * 0.25 * (0.7 + 0.3 * np.sin(2 * np.pi * 3.1 * t_(d)))
    for _ in range(int(d * 14)):
        s = int(rng.uniform(0, d - 0.08) * SR); b = bubble(rng.uniform(0.03, 0.07), rng.uniform(380, 700), rng.uniform(800, 1500)) * rng.uniform(0.2, 0.5)
        x[s:s + len(b)] += b
    return fade(norm(x), 0.05, 0.1)


def glug():
    x = np.zeros(int(0.7 * SR))
    for k in range(3):
        b = bubble(0.12, 140 + 30 * k, 320 + 40 * k) * (1 - 0.2 * k); s = int(k * 0.19 * SR); x[s:s + len(b)] += b
    return fade(norm(lp(x, 2000)))


def splash(big=True):
    d = 1.4 if big else 0.6
    x = lp(noise(d), 5000) * env(int(d * SR), 0.004, 0.35 if big else 0.15)
    x += lp(noise(d), 600) * env(int(d * SR), 0.002, 0.2) * (1.4 if big else 0.6)
    for _ in range(16 if big else 6):
        s = int(rng.uniform(0.15, d - 0.1) * SR); b = bubble(0.04, rng.uniform(900, 1600), rng.uniform(1800, 3000)) * rng.uniform(0.1, 0.3); x[s:s + len(b)] += b
    return fade(norm(x))


def plip():
    d = 0.18
    return fade(norm(chirp(d, 900, 2600, 0.5) * env(int(d * SR), 0.001, 0.05) + 0.2 * hp(noise(d), 3000) * env(int(d * SR), 0.001, 0.01)))


def whoosh(d=0.6):
    n = int(d * SR); t = t_(d); x = noise(d)
    centre = 400 + 2600 * np.sin(np.pi * t / d) ** 2
    out = np.zeros(n); hop = 512
    for i in range(0, n, hop):   # a moving band-pass, block by block
        c = centre[min(i, n - 1)]; out[i:i + hop] = bp(x[max(0, i - 2048):i + hop], c * 0.6, c * 1.5)[-len(out[i:i + hop]):]
    return fade(norm(out * np.sin(np.pi * t / d) ** 1.5), 0.01, 0.05)


def creak(d=0.7, f=110, high=False):
    t = t_(d); ph = np.cumsum(f * (1 + 0.15 * np.sin(2 * np.pi * 2.3 * t) + 0.05 * rng.standard_normal(len(t)))) / SR
    pulses = (np.sin(2 * np.pi * ph) > 0.92).astype(float)          # stick-slip clicks
    x = bp(pulses, f * 2, f * 14) + 0.3 * bp(pulses, 900 if high else 500, 2600 if high else 1600)
    return fade(norm(x * np.sin(np.pi * t / d) ** 0.7), 0.02, 0.08)


def thud(big=False):
    d = 0.8 if big else 0.35; n = int(d * SR)
    x = np.sin(2 * np.pi * (48 if big else 72) * t_(d)) * env(n, 0.003, d * 0.5) + lp(noise(d), 1400) * env(n, 0.002, 0.08) * 0.8
    if big: x += bp(noise(d), 1500, 5000) * env(n, 0.03, 0.4) * 0.25      # sand spray
    return fade(norm(lp(x, 4000)))


def step():
    d = 0.16; n = int(d * SR)
    return fade(norm(bp(noise(d), 300, 2600) * env(n, 0.004, 0.05) * (1 + 0.5 * rng.standard_normal(n) ** 2)))


def scrape(d=0.6):
    n = int(d * SR); x = bp(noise(d), 700, 3200) * (0.6 + 0.4 * (rng.random(n) > 0.997).cumsum() % 2)
    return fade(norm(x * np.sin(np.pi * t_(d) / d)), 0.02, 0.06)


def slide(d=3.0):
    x = lp(noise(d), 1500) * 0.6 + bp(noise(d), 2500, 6000) * 0.15
    return fade(norm(x * (0.85 + 0.15 * np.sin(2 * np.pi * 0.7 * t_(d)))), 0.3, 0.4)


def tick():
    d = 0.05; n = int(d * SR)
    return fade(norm(bp(noise(d), 2500, 7000) * env(n, 0.0005, 0.008) + 0.4 * np.sin(2 * np.pi * rng.uniform(3000, 5000) * t_(d)) * env(n, 0.0005, 0.01)), 0.0005, 0.01)


def pop(up=True):
    d = 0.14
    return fade(norm(chirp(d, 520 if up else 900, 980 if up else 430, 0.7) * env(int(d * SR), 0.003, 0.06)))


def squelch():
    d = 0.5; n = int(d * SR)
    x = lp(noise(d), 900) * env(n, 0.01, 0.25) + 0.6 * chirp(d, 520, 110, 0.5) * env(n, 0.01, 0.2) * (np.sin(2 * np.pi * 31 * t_(d)) > 0)
    return fade(norm(lp(x, 2500)))


def clap():
    d = 0.06; n = int(d * SR)
    return fade(norm(bp(noise(d), 900, 3500) * env(n, 0.0008, 0.012)), 0.0005, 0.01)


def applause(d=2.6, rate=26):
    x = np.zeros(int(d * SR)); k = int(d * rate)
    for _ in range(k):
        c = clap() * rng.uniform(0.3, 1); s = int(rng.uniform(0, d - 0.07) * SR); x[s:s + len(c)] += c
    return fade(norm(x * np.minimum(1, t_(d) / 0.15)), 0.01, 0.4)


def shimmer(d=1.2):
    t = t_(d); x = sum(np.sin(2 * np.pi * f * t) * rng.uniform(0.3, 1) for f in (2093, 2637, 3136, 3951, 4699))
    return fade(norm(x * env(len(t), 0.25, d * 0.6, 3)), 0.01, 0.2)


def boom(d=1.4):
    t = t_(d)
    return fade(norm(np.sin(2 * np.pi * (44 + 6 * np.exp(-t * 3)) * t) * np.sin(np.pi * np.minimum(1, t / d * 1.4)) ** 1.2 + 0.15 * lp(noise(d), 300)), 0.05, 0.3)


def drag(d=2.5):
    n = int(d * SR); x = lp(noise(d), 900) * (0.7 + 0.3 * np.abs(np.sin(2 * np.pi * 1.9 * t_(d)))) + 0.2 * bp(noise(d), 1200, 3000)
    return fade(norm(x), 0.2, 0.3)


def puff():
    d = 0.5
    return fade(norm(lp(noise(d), 700) * env(int(d * SR), 0.03, 0.2)))


SETS = {
    "water": {"pour trickle": pour, "jug glug": glug, "splash big": lambda: splash(True), "splash small": lambda: splash(False), "drop plip": plip, "mud squelch": squelch},
    "air": {"whoosh fast": lambda: whoosh(0.35), "whoosh slow": lambda: whoosh(0.9), "whoosh mid": lambda: whoosh(0.6)},
    "wood": {"creak low": lambda: creak(0.8, 95), "creak rope": lambda: creak(0.5, 230, True), "slide wet": slide},
    "impact": {"thud body": lambda: thud(False), "thud big": lambda: thud(True), "boom soft": boom},
    "sand": {"step sand": step, "scrape sand": scrape, "grain tick": tick, "drag rope": drag, "dust puff": puff},
    "ui": {"pop up": lambda: pop(True), "pop down": lambda: pop(False), "shimmer glass": shimmer},
    "people": {"clap single": clap, "applause hands": applause},
}


def write(path, x):
    import soundfile as sf
    sf.write(path, (np.clip(x, -1, 1) * 0.95).astype(np.float32), SR, subtype="PCM_24")


def build(root, variants=3):
    for cat, items in SETS.items():
        os.makedirs(os.path.join(root, cat), exist_ok=True)
        for name, fn in items.items():
            for v in range(variants):
                write(os.path.join(root, cat, f"{name.replace(' ', '_')}_{v + 1:02d}.wav"), fn())


# ------------------------------------------------------------------ music: plucked strings over a soft drone, one mood per scene
SCALE = {"dawn": [0, 1, 4, 5, 7, 8, 10], "noon": [0, 1, 4, 5, 7, 8, 10], "cut": [0, 2, 4, 7, 9], "tense": [0, 1, 3, 6, 7], "gold": [0, 2, 4, 5, 7, 9, 11]}
MOOD = {"dawn": (0.62, 0.9, 50), "noon": (0.36, 1.0, 50), "cut": (0.24, 1.0, 62), "tense": (0.3, 0.9, 50), "gold": (0.3, 1.1, 50)}   # seconds per note, density, root midi


def pluck(f, d=1.2):
    """Karplus-Strong string (an oud-like pluck)"""
    n = int(d * SR); p = max(2, int(SR / f)); buf = rng.uniform(-1, 1, p); out = np.zeros(n)
    for i in range(n):
        out[i] = buf[i % p]; buf[i % p] = 0.5 * (buf[i % p] + buf[(i + 1) % p]) * 0.996
    return out * env(n, 0.002, d, 3)


def music(out, scenes, length):
    N = int(length * SR); x = np.zeros(N)
    cuts = sorted((float(a), b) for a, b in (s.split(":") for s in scenes.split(",")))
    cuts.append((length, cuts[-1][1]))
    cache = {}
    for (a, mood), (b, _) in zip(cuts, cuts[1:]):
        step_s, dens, root = MOOD[mood]; sc = SCALE[mood]; t = a; k = 0
        while t < b - 0.05:
            if rng.random() < dens:
                deg = sc[(k * 3 + int(rng.integers(0, 3))) % len(sc)] + (12 if rng.random() < 0.3 else 0)
                f = 440 * 2 ** ((root + deg - 69) / 12); key = round(f, 1)
                if key not in cache: cache[key] = pluck(f, 1.4)
                s = int(t * SR); p = cache[key] * (0.5 + 0.3 * rng.random()); e = min(N, s + len(p)); x[s:e] += p[:e - s]
            t += step_s; k += 1
        # the drone: root + fifth, soft, faded at the scene edges
        s, e = int(a * SR), int(b * SR); tt = np.arange(e - s) / SR; f0 = 440 * 2 ** ((root - 12 - 69) / 12)
        dr = 0.12 * (np.sin(2 * np.pi * f0 * tt) + 0.6 * np.sin(2 * np.pi * f0 * 1.5 * tt)) * (0.8 + 0.2 * np.sin(2 * np.pi * 0.2 * tt))
        if mood == "gold": dr += 0.08 * np.sin(2 * np.pi * f0 * 1.25 * tt)
        fl = min(len(tt) // 2, int(0.4 * SR)); w = np.ones(len(tt)); w[:fl] = np.linspace(0, 1, fl); w[-fl:] = np.linspace(1, 0, fl); x[s:e] += dr * w
    write(out, norm(lp(x, 6000), 0.8))


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("root", nargs="?", help="library folder to write the effects into")
    ap.add_argument("--music", help="write a music bed here")
    ap.add_argument("--scenes", default="0:dawn")
    ap.add_argument("--length", type=float, default=60.0)
    a = ap.parse_args()
    if a.root:
        build(a.root)
        import sfxlib
        sfxlib.build_index(a.root)
    if a.music:
        music(a.music, a.scenes, a.length)
        print("music ->", a.music)

"""ojos_de_vidrio · SOUND: cuts the CC0 recordings, makes what is missing, writes the music bed, the ambience and cues.json.
    python -I shorts/ojos_de_vidrio/audio/make_sound.py          (from the working folder)
Every cue is a frame of the animation (play.ts / world.ts). Recordings: only CC0 ones, listed in SOURCES.md. Nothing that sounds like a voice.
"""
import json, os, subprocess
import numpy as np
from scipy import signal
from scipy.io import wavfile
SR = 48000; FR = 1934; HERE = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.join(HERE, "sfx"); os.makedirs(OUT, exist_ok=True)
LIB = r"C:\cartoon-kit\sfx_library"; rng = np.random.default_rng(41)
t_ = lambda d: np.arange(int(d * SR)) / SR
flt = lambda x, f, kind, o=2: signal.sosfilt(signal.butter(o, f, btype=kind, fs=SR, output="sos"), x)
noise = lambda d: rng.standard_normal(int(d * SR))
gap = lambda d: np.zeros(int(d * SR))
def env(d, a, r): t = t_(d); return np.minimum(1, t / a) * np.exp(-np.maximum(0, t - a) / r)
def save(name, x, a=0.002, b=0.02, folder=OUT):
    x = np.array(x, float); ia, ib = int(a * SR), int(b * SR); x[:ia] *= np.linspace(0, 1, ia); x[-ib:] *= np.linspace(1, 0, ib); x = x / (np.abs(x).max() or 1) * 0.85
    wavfile.write(os.path.join(folder, name + ".wav"), SR, (x * 32767).astype(np.int16))
def rec(path):
    r = subprocess.run(["ffmpeg", "-v", "error", "-i", os.path.join(LIB, path), "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True); return np.frombuffer(r.stdout, np.float32).astype(float)
def hits(x, n, d, gap=0.35, thr=0.25):
    """the n clearest separate hits of a recording: [start .. start + d]"""
    e = np.sqrt(np.convolve(x ** 2, np.ones(480) / 480, "same")); out = []; i = 0; top = np.percentile(e, 99.7)
    while i < len(e) - int(d * SR) and len(out) < n:
        if e[i] > thr * top and e[max(0, i - 2400):max(1, i - 480)].mean() < 0.25 * e[i:i + 960].max(): out.append(x[max(0, i - 240):i + int(d * SR)]); i += int(max(gap, d) * SR)
        else: i += 240
    return out

# ---------------------------------------------------------------- recordings (CC0)
for k, h in enumerate(hits(rec(r"caballo\627222_coin_noises_wav_by_ram_boli.mp3"), 6, 0.45)): save(f"coin_{k}", h)
for k, h in enumerate(hits(rec(r"caballo\348770_coins_in_can_wav_by_taure.mp3"), 4, 0.5)): save(f"coincan_{k}", h)
big = rec(r"caballo\442773_big_water_splash_by_qubodup.mp3"); save("splash", big[:int(1.3 * SR)], b=0.4); save("splash_s", big[:int(0.5 * SR)], b=0.25)
fire = rec(r"caballo\363092_fire_crackle_and_flames_002_by_thewoodla.mp3"); save("fire", fire[int(2 * SR):int(6 * SR)], a=0.2, b=0.4)
lick = rec(r"caballo_music\197185_jack_russel_terrier_plays_growl_breathe_.mp3"); save("pant", flt(lick[int(1 * SR):int(3.2 * SR)], [300, 7000], "bandpass"), a=0.1, b=0.3)
door = rec(r"pelucas\15419_dorm_door_opening_wav_by_pagancow.mp3"); e = np.abs(door); i = int(np.argmax(np.convolve(e, np.ones(960) / 960, "same"))); save("latch", door[max(0, i - 1200):i + int(0.4 * SR)], b=0.15)

# ---------------------------------------------------------------- made here
def chirp(f0, f1, d, wob=0): t = t_(d); f = f0 + (f1 - f0) * (t / d) + wob * np.sin(2 * np.pi * 28 * t); return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * t / d) ** 0.7
def ping(fs, d, r): t = t_(d); return sum(np.sin(2 * np.pi * f * t) * np.exp(-t / (r / (1 + 0.5 * i))) / (1 + i) for i, f in enumerate(fs))
def pad(x, n): return np.concatenate([x, np.zeros(max(0, n - len(x)))])[:n]
save("tick", flt(noise(0.05), [1500, 5500], "bandpass") * env(0.05, 0.0005, 0.006)); save("pop", chirp(380, 900, 0.07)); save("plip", chirp(700, 1700, 0.09)); save("slide", chirp(520, 1500, 0.38)); save("slide_down", chirp(1500, 380, 0.45)); save("squeak", chirp(1900, 2500, 0.1, 60))
save("whoosh", flt(noise(0.45), [300, 2200], "bandpass") * np.hanning(int(0.45 * SR)) ** 1.5); save("whoosh_big", flt(noise(0.8), [160, 1500], "bandpass") * np.hanning(int(0.8 * SR)) ** 1.3)
save("ting", ping([2637, 5274, 7910], 1.0, 0.28)); save("shine", np.concatenate([pad(ping([1568 * r, 3136 * r], 0.12, 0.2), int(0.07 * SR)) for r in (1, 1.26, 1.5, 2)] + [ping([3136, 6272], 0.9, 0.3)]), b=0.2)
for k in range(3): save(f"fork_{k}", 0.7 * ping([2350 * (1 + 0.05 * k), 4120, 6630], 0.22, 0.05) + flt(noise(0.22), [200, 1400], "bandpass") * env(0.22, 0.001, 0.025) * 1.2)
save("cloche", ping([1180, 1930, 2870, 4310], 1.3, 0.42) + 0.5 * chirp(500, 1300, 1.3) * env(1.3, 0.02, 0.1)); save("knock", flt(noise(0.2), [150, 1100], "bandpass") * env(0.2, 0.001, 0.02) + 0.7 * ping([210, 430], 0.2, 0.04))
save("squish", flt(noise(0.28), [250, 2400], "bandpass") * (0.6 + 0.4 * np.sin(2 * np.pi * 34 * t_(0.28))) * np.hanning(int(0.28 * SR)) + 0.5 * chirp(260, 520, 0.28)); save("squish_lo", flt(noise(0.35), [150, 1500], "bandpass") * (0.6 + 0.4 * np.sin(2 * np.pi * 24 * t_(0.35))) * np.hanning(int(0.35 * SR)) + 0.6 * chirp(380, 160, 0.35))
save("splat", flt(noise(0.35), [180, 1900], "bandpass") * env(0.35, 0.004, 0.05) + 0.7 * chirp(300, 80, 0.35) * env(0.35, 0.002, 0.07))
n = int(1.0 * SR); iron = ping([196, 311, 523, 1240, 2210], 1.0, 0.22); th = chirp(150, 48, 1.0) * env(1.0, 0.001, 0.12); save("slam", 1.2 * th + 0.55 * iron + 0.9 * flt(noise(1.0), [120, 3200], "bandpass") * env(1.0, 0.0005, 0.03)); save("slam_s", 0.8 * flt(noise(0.14), [200, 2600], "bandpass") * env(0.14, 0.0005, 0.02) + chirp(180, 70, 0.14))
save("jars", sum(np.roll(pad(ping([1900 + 330 * i, 3700 + 210 * i], 0.4, 0.05), int(0.7 * SR)), int((0.02 + 0.055 * i) * SR)) for i in range(6)))
c = flt(noise(0.9), [90, 900], "bandpass") * (0.5 + 0.5 * signal.sawtooth(2 * np.pi * np.cumsum(np.linspace(34, 62, int(0.9 * SR))) / SR)) * np.hanning(int(0.9 * SR)) ** 0.6; save("creak", c)
r = np.zeros(int(2.0 * SR))
for _ in range(260): i = int(rng.beta(1.6, 1.7) * (len(r) - 5000)); q = flt(noise(0.05), [300, 1500], "bandpass") * env(0.05, 0.001, 0.012) + 0.4 * chirp(rng.uniform(240, 520), rng.uniform(150, 300), 0.05); r[i:i + len(q)] += q * rng.uniform(0.3, 1)
save("cascade", r, b=0.3)
b = np.zeros(int(1.6 * SR))
for _ in range(60): i = rng.integers(0, len(b) - 5000); q = chirp(rng.uniform(250, 600), rng.uniform(500, 1200), 0.05); b[i:i + len(q)] += q * rng.uniform(0.3, 1)
save("boil", b + 0.12 * flt(noise(1.6), [400, 4000], "bandpass"), a=0.1, b=0.4); save("hiss", flt(noise(0.7), [2500, 9000], "bandpass") * env(0.7, 0.05, 0.18)); save("scrape", np.concatenate([flt(noise(0.2), [900, 5200], "bandpass") * np.hanning(int(0.2 * SR)) ** 0.8, gap(0.06)]))
for k in range(3): save(f"flap_{k}", np.concatenate([np.concatenate([flt(noise(0.06), [260 + 60 * k, 2600], "bandpass") * env(0.06, 0.012, 0.02), gap(0.025)]) for _ in range(3 + k)]))
cl = lambda a, b, d: flt(noise(d), [700, 2100], "bandpass") * env(d, 0.003, 0.02) + 0.7 * chirp(a, b, d)
save("cluck", np.concatenate([np.concatenate([cl(950, 620, 0.05), gap(0.07)]) for _ in range(3)])); save("squawk", np.concatenate([cl(900, 700, 0.06), gap(0.04), cl(900, 700, 0.06), gap(0.04), cl(950, 1750, 0.16) + 0.4 * chirp(1900, 3400, 0.16)]))
save("coo", chirp(430, 360, 0.32, 14)); save("snore", np.concatenate([flt(noise(0.5), [120, 420], "bandpass") * (0.5 + 0.5 * signal.sawtooth(2 * np.pi * 27 * t_(0.5))) * np.hanning(int(0.5 * SR)), gap(0.05), 0.25 * chirp(1500, 900, 0.4, 30)]))
save("cloth", flt(noise(0.7), [500, 4200], "bandpass") * np.hanning(int(0.7 * SR)) * (0.6 + 0.4 * np.sin(2 * np.pi * 13 * t_(0.7)))); save("jelly", np.concatenate([chirp(240 + 40 * (i % 2), 170, 0.07) * (1 - i / 9) for i in range(7)])); save("chalk", np.concatenate([flt(noise(0.06), [2500, 7000], "bandpass") * np.hanning(int(0.06 * SR)), gap(0.03)] * 2))
save("crickets", np.concatenate([np.concatenate([chirp(4300, 4300, 0.03), gap(0.02)]) for _ in range(5)] + [gap(0.1)] + [np.concatenate([chirp(4300, 4300, 0.03), gap(0.02)]) for _ in range(5)]))
save("bell", ping([523, 1046, 1318, 2093, 2790], 2.2, 0.7), b=0.4)


# ---------------------------------------------------------------- new in this short: glass
def glass(f, d=0.5, r=0.11, hit=0.35): return ping([f, f * 2.32, f * 4.25, f * 6.63], d, r) + hit * pad(flt(noise(0.02), [3000, 11000], "bandpass") * env(0.02, 0.0003, 0.003), int(d * SR))
for k, f in enumerate((1480, 1760, 2093, 2490, 1245)): save(f"glass_{k}", glass(f))
save("marble", np.concatenate([pad(glass(1900 + 60 * i, 0.12, 0.03) * (0.8 ** i), int((0.16 * 0.8 ** i + 0.02) * SR)) for i in range(8)]))
x = np.zeros(int(1.5 * SR))
for _ in range(70): i = int(rng.beta(1.4, 2.2) * (len(x) - 9000)); q = glass(rng.uniform(1300, 3600), 0.18, 0.035); x[i:i + len(q)] += q * rng.uniform(0.2, 1)
save("gems", x, b=0.3)
x = np.zeros(int(0.5 * SR))
for i in range(60): j = int((0.4 * (i / 60) ** 0.8) * SR); q = glass(rng.uniform(2400, 5200), 0.06, 0.008, 1.2); x[j:j + len(q)] += q * rng.uniform(0.4, 1)
save("eyes_turn", x, b=0.05)
save("brush_0", flt(noise(0.18), [1800, 7000], "bandpass") * np.hanning(int(0.18 * SR)) ** 1.2); save("brush_1", flt(noise(0.22), [1400, 6000], "bandpass") * np.hanning(int(0.22 * SR)) ** 1.2)
save("blow", flt(noise(0.9), [350, 2400], "bandpass") * np.hanning(int(0.9 * SR)) ** 0.7 + 0.5 * chirp(240, 620, 0.9)); save("puff", flt(noise(0.22), [500, 5000], "bandpass") * env(0.22, 0.01, 0.05))
t = t_(1.1); f = 420 + 260 * np.sin(2 * np.pi * 5.5 * t * (1 + 0.3 * t)) + 300 * t; save("saw", (np.sin(2 * np.pi * np.cumsum(f) / SR) + 0.35 * np.sin(4 * np.pi * np.cumsum(f) / SR)) * np.exp(-t * 2.2), b=0.1)
save("grind", flt(noise(0.75), [2600, 9500], "bandpass") * (0.7 + 0.3 * np.sin(2 * np.pi * 46 * t_(0.75))) * np.hanning(int(0.75 * SR)) ** 0.4 + 0.25 * np.sin(2 * np.pi * 3150 * t_(0.75)) * np.hanning(int(0.75 * SR)))
save("slap", flt(noise(0.14), [700, 5200], "bandpass") * env(0.14, 0.0005, 0.018) + 0.5 * chirp(520, 160, 0.14) * env(0.14, 0.001, 0.03)); save("snow", flt(noise(0.5), [220, 2600], "bandpass") * env(0.5, 0.006, 0.09) + 0.8 * chirp(170, 60, 0.5) * env(0.5, 0.002, 0.08))
save("shopbell", np.concatenate([pad(ping([2093, 2794, 4186], 0.3, 0.2), int(0.13 * SR)), ping([1760, 2637, 3951], 0.9, 0.25)]), b=0.2); save("tock", flt(noise(0.05), [900, 3200], "bandpass") * env(0.05, 0.0005, 0.008) + 0.5 * ping([880], 0.05, 0.02)); save("limp", np.concatenate([pad(0.9 * flt(noise(0.09), [120, 900], "bandpass") * env(0.09, 0.001, 0.02), int(0.17 * SR)), flt(noise(0.1), [200, 2600], "bandpass") * env(0.1, 0.01, 0.03)]))
save("step", flt(noise(0.09), [140, 1200], "bandpass") * env(0.09, 0.001, 0.018)); save("card", flt(noise(0.07), [1800, 8000], "bandpass") * env(0.07, 0.002, 0.014)); n = int(1.3 * SR); save("sub", chirp(95, 42, 1.3) * env(1.3, 0.004, 0.35) + 0.25 * flt(noise(1.3), [80, 500], "bandpass") * env(1.3, 0.002, 0.1), b=0.3)

# ---------------------------------------------------------------- ambience: fire in the workshop, wind at the door, waves on the beach
N = int(FR / 30 * SR); TT = np.arange(N) / SR
fr = np.tile(fire, 1 + N // len(fire))[:N]; fr = fr / fr.std(); w0 = flt(noise(FR / 30 + 0.1)[:N], [180, 900], "bandpass"); wind = w0 / w0.std() * (0.6 + 0.4 * np.sin(2 * np.pi * 0.31 * TT)); w1 = flt(noise(FR / 30 + 0.1)[:N], [350, 5200], "bandpass"); sea = w1 / w1.std() * (0.35 + 0.65 * np.maximum(0, np.sin(2 * np.pi * 0.27 * TT - 1)) ** 1.5)
def gate(*r): g = np.zeros(FR); [g.__setitem__(slice(a, b), 1.0) for a, b in r]; g = np.convolve(np.pad(g, 4, "edge"), np.ones(9) / 9, "valid"); return np.interp(TT * 30, np.arange(FR), g)
room = wind * 0.012
save("ambience", room + fr * (0.03 + 0.05 * gate((282, 378), (488, 604), (1179, 1300))) * gate((282, 604), (1179, 1330), (1503, 1598)) + wind * 0.075 * gate((742, 837)) + sea * 0.07 * gate((604, 742), (1387, 1503)), a=0.02, b=0.02, folder=HERE)

# ---------------------------------------------------------------- the music: a clockwork music box and glass tones, in four (the last short had a musette waltz)
mus = np.zeros(N); cache = {}; hz = lambda m: 440 * 2 ** ((m - 69) / 12)
def pluck(m, d, bright):
    k = (m, round(d, 2), bright)
    if k not in cache:
        p = max(2, int(SR / hz(m))); M = int(d * SR); ex = np.zeros(M); ex[:p] = rng.uniform(-1, 1, p); a = np.zeros(p + 2); a[0] = 1; a[p] = -0.497; a[p + 1] = -0.497; x = flt(signal.lfilter([1], a, ex), bright, "lowpass", 1); cache[k] = x / np.abs(x).max() * np.exp(-t_(d) / (d * 0.4)) * np.minimum(1, (d - t_(d)) / 0.02)
    return cache[k]
def box(m, d=1.1): t = t_(d); f = hz(m); return (np.sin(2 * np.pi * f * t) * np.exp(-t / 0.42) + 0.35 * np.sin(2 * np.pi * f * 3.98 * t) * np.exp(-t / 0.1) + 0.12 * np.sin(2 * np.pi * f * 8.1 * t) * np.exp(-t / 0.03)) * np.minimum(1, t / 0.002) * np.minimum(1, (d - t) / 0.05)
def mar(m, d=0.5): t = t_(d); f = hz(m); return (np.sin(2 * np.pi * f * t) * np.exp(-t / 0.16) + 0.3 * np.sin(2 * np.pi * f * 4 * t) * np.exp(-t / 0.035)) * np.minimum(1, t / 0.002) * np.minimum(1, (d - t) / 0.04)
def bowl(m, d): t = t_(d); f = hz(m) * (1 + 0.0016 * np.sin(2 * np.pi * 4.6 * t)); ph = 2 * np.pi * np.cumsum(f) / SR; return (np.sin(ph) + 0.16 * np.sin(2 * ph) + 0.07 * np.sin(3 * ph)) * np.minimum(1, t / min(0.18, d / 3)) * np.minimum(1, (d - t) / min(0.22, d / 3))
def put(x, s, g):
    i = int(s * SR); e = min(N, i + len(x))
    if 0 <= i < N: mus[i:e] += g * x[:e - i]
Am, Dm, E7, F_, C_, G_ = (57, (0, 3, 7)), (62, (0, 3, 7)), (64, (0, 4, 10)), (53, (0, 4, 7)), (60, (0, 4, 7)), (55, (0, 4, 7))
MIN, MAJ = [Am, F_, Dm, E7, Am, Dm, E7, Am], [C_, G_, F_, G_, C_, F_, G_, C_]
A_ = [81, None, 84, 83, 81, 80, 81, None, 77, None, 81, 79, 77, 76, 74, None, 74, 77, 81, 77, 76, 80, 83, None, 81, 84, 88, 84, 83, 80, 81, None]
B_ = [84, 79, 76, 79, 83, 79, 74, None, 81, 77, 72, 77, 79, 74, 71, None, 84, None, 88, 84, 81, 84, 89, None, 88, 86, 84, 83, 84, None, None, None]
SC = [(0, "box"), (282, "pizz"), (350, "stop"), (378, "boxmaj"), (490, "work"), (604, "march"), (742, "sad"), (821, "stop"), (837, "limp"), (978, "stop"), (1013, "stop2"), (1054, "glass"), (1179, "work"), (1299, "royal"), (1387, "island"), (1503, "pizz"), (1598, "lull"), (1695, "eerie"), (1790, "stop"), (1828, "box"), (FR, "")]
BEAT = {"box": 0.2, "boxmaj": 0.19, "pizz": 0.2, "work": 0.165, "march": 0.16, "sad": 0.34, "limp": 0.21, "glass": 0.25, "royal": 0.17, "island": 0.16, "lull": 0.27, "eerie": 0.3}
for (f0, mood), (f1, _) in zip(SC, SC[1:]):
    if mood.startswith("stop"): continue
    s, e = f0 / 30, f1 / 30; nb = max(1, round((e - s) / BEAT[mood])); b = (e - s) / nb; maj = mood in ("boxmaj", "march", "royal", "island", "glass", "lull"); ch, tn = (MAJ, B_) if maj else (MIN, A_)
    for k in range(nb):
        root, tri = ch[(k // 4) % 8]; at = s + k * b; m = tn[k % 32]; q = k % 4
        if mood in ("box", "boxmaj", "lull"):
            if q == 0: put(box(root), at, 0.4)
            elif mood != "lull": put(box(root + 12 + tri[q - 1]), at, 0.16)
            if m: put(box(m), at, 0.42)
        elif mood in ("pizz", "limp"):
            if q == 0: put(pluck(root - 12, 0.7, 1800), at, 0.9)
            if q == (2 if mood == "pizz" else 1): [put(pluck(root + z, 0.25, 3400), at, 0.2) for z in tri]
            if m and q != 1: put(pluck(m - 12, 0.4, 4200), at, 0.5)
        elif mood in ("work", "march"):
            if q in (0, 2): put(pluck(root - 12 + (7 if q else 0), 0.5, 1900), at, 0.8)
            else: [put(pluck(root + z, 0.2, 3600), at, 0.18) for z in tri]
            if m: put(mar(m - 12), at, 0.55); put(box(m, 0.6), at, 0.14)
        elif mood == "royal":
            if q in (0, 2): put(pluck(root - 12 + (7 if q else 0), 0.6, 2600), at, 0.8)
            put(pluck(root + 12 + tri[(k * 2) % 3], 0.35, 6000), at, 0.3)
            if m: put(pluck(m, 0.5, 7000), at, 0.45)
        elif mood == "island":
            if q in (0, 3): put(pluck(root - 12, 0.5, 1500), at, 0.8)
            put(mar(root + 12 + tri[(k + q) % 3]), at, 0.28)
            if m: put(mar(m - 12), at, 0.6)
        elif mood in ("glass", "eerie", "sad"):
            if q == 0: [put(bowl(root + z, 4 * b * 1.04), at, 0.14) for z in tri]
            if m and (mood != "eerie" or q in (0, 3)): put(box(m + (0 if mood == "glass" else -12)), at, 0.3); put(bowl(m - 12, b * 1.6), at, 0.16)
wavfile.write(os.path.join(HERE, "music_bed.wav"), SR, (mus / np.abs(mus).max() * 0.8 * 32767).astype(np.int16))

# ---------------------------------------------------------------- the cues (frames of play.ts / world.ts)
C = []
def cue(f, name, db, **k): C.append({"f": f, "file": f"sfx/{name}.wav", "db": db, **k})
G = lambda i: f"glass_{i % 5}"
# 1 the sitting and the cat
cue(0, "glass_4", -9, pan=-0.2); cue(0, "knock", -14)
for i, f in enumerate((6, 15, 24, 33, 58, 67, 92, 101, 110, 119)): cue(f, f"brush_{i % 2}", -12, pan=-0.3, rate=1 + 0.05 * (i % 3))
cue(24, "whoosh", -13); cue(74, "whoosh", -12, rate=1.2); cue(122, "shine", -12); cue(133, "whoosh_big", -11); cue(176, "glass_2", -11, pan=0.2); cue(194, "glass_0", -11, pan=-0.3); cue(219, "whoosh", -11); cue(233, "step", -13); cue(242, "whoosh", -12, rate=0.8); cue(252, "squeak", -14, pan=-0.2); cue(268, "pop", -7); cue(269, "glass_3", -9); cue(276, "ting", -11)
# 2 club and stag
cue(282, "cloth", -13); cue(297, "knock", -13, pan=0.3); cue(309, "tick", -12, pan=-0.3); cue(321, "knock", -13, pan=0.2, rate=1.2); cue(336, "whoosh", -11); cue(356, "pop", -5); cue(357, "jelly", -7); cue(360, "slide", -13); cue(368, "creak", -12, rate=1.4)
# 3 the boy, the furnace
for i, f in enumerate((382, 394, 406, 418, 430)): cue(f, f"brush_{i % 2}", -11, pan=-0.2, rate=1.1)
cue(446, "pop", -10, rate=1.2); cue(448, "ting", -11); cue(466, "whoosh_big", -10); cue(486, "hiss", -11); cue(494, "scrape", -10, rate=0.8)
for i, f in enumerate((508, 516, 524, 532, 541)): cue(f, G(i), -10, pan=-0.15 + 0.1 * i)
cue(552, "whoosh", -8); cue(553, "slide", -12)
for i, f in enumerate((568, 572, 589, 593)): cue(f, "pop", -6, pan=-0.3 if i < 2 else 0.3, rate=0.8 if i < 2 else 1.1); cue(f + 1, G(i + 1), -11, pan=-0.3 if i < 2 else 0.3)
# 4 the crates, the lapidary
cue(605, "creak", -10, rate=1.2); cue(622, "creak", -12, rate=1.5); cue(640, "slam", -5, rate=1.15); cue(645, "gems", -15); cue(655, "squeak", -13); cue(666, "pop", -6, rate=0.7); cue(667, "gems", -4); cue(669, "whoosh", -11, rate=1.2); cue(684, "marble", -9, pan=0.2); cue(698, "whoosh_big", -10); cue(706, "grind", -9, pan=-0.2); cue(727, "glass_3", -8); cue(734, "ting", -12)
# 5 the maid
cue(743, "step", -11); cue(754, "step", -12, rate=1.1); cue(766, "pop", -6); cue(779, "glass_0", -6); cue(788, "glass_1", -8, pan=0.1); cue(797, "glass_2", -11, pan=0.1); cue(795, "whoosh", -13); cue(808, "tick", -13); cue(817, "whoosh", -11); cue(822, "slam", -2); cue(828, "snow", -5); cue(833, "plip", -12, rate=0.7)
# 6 the clients
cue(838, "shopbell", -9)
for i, f in enumerate((842, 852, 862, 872, 882, 892, 902, 912)): cue(f, "limp", -9 - (i > 5), pan=-0.35 if i % 2 else 0.35, rate=1 + 0.07 * (i % 3))
cue(895, "shopbell", -13, rate=1.1); cue(926, "squeak", -13, pan=0.3); cue(938, "squeak", -13, pan=-0.3, rate=0.85); cue(962, "glass_2", -9); cue(972, "slide", -14, rate=0.8); cue(984, "pop", -6); cue(993, "glass_0", -7, pan=-0.2); cue(1001, "glass_1", -9, pan=-0.15); cue(1007, "marble", -11)
# 7 the portrait
cue(1020, "tock", -13); cue(1030, "tock", -13, rate=0.9); cue(1041, "shine", -6); cue(1052, "whoosh", -12)
for i, f in enumerate((1070, 1080, 1090, 1100)): cue(f, f"brush_{i % 2}", -11, pan=-0.2)
cue(1106, "glass_2", -12); cue(1057, "pop", -8); cue(1103, "scrape", -11, pan=0.3); cue(1122, "whoosh", -10); cue(1135, "knock", -9); cue(1139, "ting", -12); cue(1149, "whoosh", -10); cue(1164, "shine", -8, rate=0.85)
# 8 blow, tint, fire, never cut
cue(1184, "blow", -7); cue(1193, "slide", -13, rate=0.7)
for i, f in enumerate((1213, 1220, 1227)): cue(f, "puff", -9, pan=0.2, rate=1 + 0.1 * i)
cue(1234, "glass_1", -10); cue(1245, "whoosh", -11); cue(1250, "hiss", -8); cue(1272, "step", -11, pan=0.3); cue(1276, "saw", -9, pan=0.3); cue(1290, "slap", -4, pan=0.2); cue(1293, "saw", -5, pan=0.3, rate=1.25); cue(1295, "shine", -8, rate=1.1); cue(1305, "whoosh_big", -10)
for i, f in enumerate((1316, 1325, 1334, 1343, 1352)): cue(f, "pop", -8, pan=-0.4 + 0.2 * i, rate=0.9 + 0.08 * i); cue(f + 1, G(i), -13, pan=-0.4 + 0.2 * i)
cue(1350, "whoosh", -11); cue(1378, "bell", -10, rate=1.4); cue(1378, "ting", -8)
# 9 the arms
cue(1388, "whoosh_big", -8, rate=0.8); cue(1402, "slide_down", -11, rate=0.8); cue(1414, "whoosh_big", -9); cue(1434, "flap_1", -13, pan=0.2)
for i, f in enumerate((1444, 1461, 1476, 1490)): cue(f, "squish", -8, pan=(-0.4, 0.1, -0.1, 0.4)[i], rate=1.1); cue(f + 3, "pop", -9, pan=(-0.4, 0.1, -0.1, 0.4)[i], rate=0.75)
# 10 nine doctors
for i, f in enumerate(range(1506, 1541, 4)): cue(f, "step" if i % 2 else "pop", -9 - (i % 2) * 2, pan=0.35 * (-1) ** i, rate=0.8 + 0.06 * i)
cue(1545, "glass_2", -10, pan=-0.2); cue(1552, "glass_3", -10, pan=0.2); cue(1564, "squeak", -13)
for i in range(4): cue(1577 + 2 * i, "card", -7, pan=0.05 * i, rate=1 + 0.05 * i)
cue(1585, "coincan_0", -12, pan=0.2); cue(1591, "ting", -10)
# 11 three years
cue(1600, "crickets", -13)
for i, f in enumerate((1608, 1619, 1630)): cue(f, "tock", -11, rate=1 - 0.1 * (i % 2))
cue(1640, "puff", -8); cue(1650, "pop", -6); cue(1656, "whoosh", -13); cue(1662, "splash_s", -6, rate=1.2); cue(1663, "plip", -8, rate=0.7); cue(1609, "slide_down", -11, rate=1.6); cue(1613, "glass_4", -10); cue(1621, "slide_down", -11, rate=1.7); cue(1625, "glass_2", -10); cue(1684, "tock", -12)
# 12 four hundred eyes, the doll
cue(1696, "whoosh", -13)
for i, f in enumerate((1702, 1711, 1720, 1731, 1742)): cue(f, G(i * 2), -12, pan=0.3 * (-1) ** i)
cue(1765, "tock", -12); cue(1776, "tock", -12, rate=0.9); cue(1792, "eyes_turn", -3); cue(1794, "sub", -4); cue(1817, "whoosh_big", -9); cue(1834, "step", -11); cue(1845, "step", -11, rate=1.1); cue(1857, "whoosh", -13); cue(1866, "pop", -4); cue(1867, "jelly", -9); cue(1869, "glass_3", -8); cue(1886, "squeak", -13); cue(1897, "glass_0", -12, pan=-0.2); cue(1908, "whoosh", -14); cue(1918, "brush_0", -12, pan=-0.2); cue(1928, "brush_1", -12, pan=-0.2)
C = [c for c in C if c["db"] > -12.5 or c["f"] < 2]  # the faintest details go
C.sort(key=lambda c: c["f"]); json.dump(C, open(os.path.join(HERE, "cues.json"), "w"), indent=0); print(len(C), "cues,", round(len(C) / (FR / 30), 2), "per second;", "largest gap", max((b["f"] - a["f"]) / 30 for a, b in zip(C, C[1:])), "s")
print("missing:", {c["file"] for c in C if not os.path.exists(os.path.join(HERE, c["file"]))})

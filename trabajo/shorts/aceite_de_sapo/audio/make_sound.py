"""aceite_de_sapo · SOUND: cuts the CC0 recordings, makes what is missing, writes the music bed, the ambience and cues.json.
    python -I shorts/aceite_de_sapo/audio/make_sound.py          (from the working folder)
Every cue is a frame of the animation (play.ts / world.ts). Recordings: only CC0 ones, listed in SOURCES.md. Nothing that sounds like a voice.
"""
import json, os, subprocess
import numpy as np
from scipy import signal
from scipy.io import wavfile
SR = 48000; FR = 1859; HERE = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.join(HERE, "sfx"); os.makedirs(OUT, exist_ok=True)
LIB = r"C:\cartoon-kit\sfx_library"; rng = np.random.default_rng(58)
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

# ---------------------------------------------------------------- new in this short: steel, paper, festival drums, the toad
def taiko(f0, d, r, click=0.5): return chirp(f0 * 1.7, f0, d) * env(d, 0.001, r) + click * flt(noise(d), [200, 1800], "bandpass") * env(d, 0.0005, 0.012)
save("don", taiko(72, 0.9, 0.22)); save("ka", flt(noise(0.09), [1400, 5200], "bandpass") * env(0.09, 0.0005, 0.01) + 0.8 * ping([940, 1480], 0.09, 0.02)); save("clap", flt(noise(0.16), [1100, 4200], "bandpass") * env(0.16, 0.0005, 0.008) + ping([1320, 2110, 3380], 0.16, 0.035)); save("kane", ping([1870, 2960, 4480, 6120], 0.5, 0.1))
steel = lambda d, f, r: ping([f, f * 1.48, f * 2.13, f * 2.97, f * 3.71], d, r)
save("draw", np.concatenate([flt(noise(0.28), [2600, 9500], "bandpass") * np.linspace(0.2, 1, int(0.28 * SR)) ** 1.5, 0.8 * steel(0.9, 2350, 0.26) + 0.3 * flt(noise(0.9), [4000, 11000], "bandpass") * env(0.9, 0.002, 0.05)]), b=0.3)
save("sheath", np.concatenate([flt(noise(0.2), [2200, 8000], "bandpass") * np.linspace(1, 0.2, int(0.2 * SR)), 0.9 * flt(noise(0.12), [200, 2200], "bandpass") * env(0.12, 0.0005, 0.02)]))
save("slash", flt(noise(0.26), [1600, 9000], "bandpass") * np.hanning(int(0.26 * SR)) ** 2 + 0.35 * np.pad(steel(0.18, 3100, 0.06), (int(0.08 * SR), 0))[:int(0.26 * SR)])
for k in range(3): x = flt(noise(0.2), [1500 + 500 * k, 9000], "bandpass") * env(0.2, 0.004, 0.035); x *= 0.5 + 0.5 * np.sign(np.sin(2 * np.pi * (95 + 20 * k) * t_(0.2))) * 0.7; save(f"paper_{k}", x)
save("unroll", np.concatenate([flt(noise(0.035), [1500, 8000], "bandpass") * env(0.035, 0.001, 0.01) * (0.4 + 0.06 * i) for i in range(10)])); save("drag", flt(noise(1.45), [1700, 6200], "bandpass") * (0.55 + 0.45 * np.sin(2 * np.pi * 31 * t_(1.45))) * np.hanning(int(1.45 * SR)) ** 0.4 + 0.12 * steel(1.45, 1900, 0.9), a=0.1, b=0.3)
save("clonk", 0.8 * flt(noise(0.2), [180, 1300], "bandpass") * env(0.2, 0.0005, 0.02) + 0.5 * steel(0.2, 780, 0.04) + 0.5 * ping([310], 0.2, 0.05)); save("boing", chirp(170, 420, 0.5, 26) * env(0.5, 0.004, 0.16)); save("slide_steel", flt(noise(1.35), [900, 5200], "bandpass") * np.hanning(int(1.35 * SR)) ** 0.5 + 0.2 * chirp(620, 1500, 1.35), a=0.1, b=0.2); save("brake", np.concatenate([chirp(2300, 1500, 0.28, 70), gap(0.02)]))
x = np.zeros(int(3.4 * SR))
for _ in range(330): i = int(rng.random() * (len(x) - 6000)); q = flt(noise(0.05), [1800, 8500], "bandpass") * env(0.05, 0.008, 0.014); x[i:i + len(q)] += q * rng.uniform(0.15, 1)
save("flutter", x * np.interp(t_(3.4), [0, 0.5, 2.6, 3.4], [0.3, 1, 0.9, 0.2]), a=0.05, b=0.6)
croak = lambda f, d: flt(signal.sawtooth(2 * np.pi * 34 * t_(d)) * np.sin(2 * np.pi * f * t_(d)) + 0.4 * noise(d), [160, 1500], "bandpass") * np.hanning(int(d * SR)) ** 0.5
save("croak", np.concatenate([croak(330, 0.14), gap(0.05), croak(420, 0.26)])); save("croak_s", croak(390, 0.16)); save("gulp", chirp(320, 120, 0.13) + 0.6 * pad(np.concatenate([gap(0.06), chirp(200, 520, 0.07)]), int(0.13 * SR))); save("bite", np.concatenate([flt(noise(0.05), [900, 6500], "bandpass") * env(0.05, 0.0005, 0.016) * g for g in (1, 0.7, 0.85, 0.4)]))
save("thud", flt(noise(0.4), [70, 700], "bandpass") * env(0.4, 0.002, 0.06) + chirp(130, 52, 0.4) * env(0.4, 0.002, 0.1)); save("heart", np.concatenate([pad(taiko(58, 0.2, 0.07, 0.05), int(0.2 * SR)), 0.7 * pad(taiko(50, 0.3, 0.07, 0.05), int(0.3 * SR))])); save("sprout", np.concatenate([chirp(300, 1300, 0.16), pad(chirp(900, 1500, 0.07), int(0.1 * SR))]))
allc = [rec(r"caballo\627222_coin_noises_wav_by_ram_boli.mp3"), rec(r"caballo\348770_coins_in_can_wav_by_taure.mp3")]; hs = [h for a in allc for h in hits(a, 6, 0.35)]; x = np.zeros(int(2.9 * SR))
for _ in range(150): h = hs[rng.integers(len(hs))]; i = int(rng.beta(1.6, 1.5) * (len(x) - len(h) - 10)); x[i:i + len(h)] += h / (np.abs(h).max() + 1e-9) * rng.uniform(0.15, 0.7)
save("coin_rain", x, a=0.05, b=0.5)

# ---------------------------------------------------------------- ambience: an open-air fair (soft wind, far leaves), crickets at dusk
N = int(FR / 30 * SR); TT = np.arange(N) / SR
w0 = flt(noise(FR / 30 + 0.1)[:N], [200, 1100], "bandpass"); wind = w0 / w0.std() * (0.6 + 0.4 * np.sin(2 * np.pi * 0.23 * TT)); w1 = flt(noise(FR / 30 + 0.1)[:N], [2500, 8000], "bandpass"); leaves = w1 / w1.std() * (0.3 + 0.7 * np.maximum(0, np.sin(2 * np.pi * 0.19 * TT)) ** 2)
def gate(*r): g = np.zeros(FR); [g.__setitem__(slice(a, b), 1.0) for a, b in r]; g = np.convolve(np.pad(g, 4, "edge"), np.ones(9) / 9, "valid"); return np.interp(TT * 30, np.arange(FR), g)
save("ambience", (wind * 0.05 + leaves * 0.018) * gate((0, 457), (644, 1522), (1637, FR)) + wind * 0.006 + wind * 0.05 * gate((1363, 1522)), a=0.02, b=0.02, folder=HERE)

# ---------------------------------------------------------------- the music: a little festival band (koto, shamisen, bamboo flute, taiko and kane) on two Japanese pentatonic scales
mus = np.zeros(N); cache = {}; hz = lambda m: 440 * 2 ** ((m - 69) / 12)
def pluck(m, d, bright):
    k = (m, round(d, 2), bright)
    if k not in cache:
        p = max(2, int(SR / hz(m))); M = int(d * SR); ex = np.zeros(M); ex[:p] = rng.uniform(-1, 1, p); a = np.zeros(p + 2); a[0] = 1; a[p] = -0.498; a[p + 1] = -0.498; x = flt(signal.lfilter([1], a, ex), bright, "lowpass", 1); cache[k] = x / np.abs(x).max() * np.exp(-t_(d) / (d * 0.45)) * np.minimum(1, (d - t_(d)) / 0.02)
    return cache[k]
def flute(m, d): t = t_(d); f = hz(m) * (1 + 0.004 * np.sin(2 * np.pi * 5.2 * t) * np.minimum(1, t / 0.25)) * (1 - 0.03 * np.exp(-t / 0.03)); ph = 2 * np.pi * np.cumsum(f) / SR; return (np.sin(ph) + 0.22 * np.sin(2 * ph) + 0.05 * np.sin(3 * ph) + 0.05 * flt(noise(d + 0.01)[:len(t)], [1500, 6000], "bandpass")) * np.minimum(1, t / min(0.05, d / 3)) * np.minimum(1, (d - t) / min(0.08, d / 3))
def put(x, s, g):
    i = int(s * SR); e = min(N, i + len(x))
    if 0 <= i < N: mus[i:e] += g * x[:e - i]
KA, DON, KANE = (wavfile.read(os.path.join(OUT, n + ".wav"))[1] / 32768 for n in ("ka", "don", "kane"))
YO, IN = [0, 2, 5, 7, 9], [0, 1, 5, 7, 8]
note = lambda sc, root, n: root + 12 * (n // 5) + sc[n % 5]
M1 = [5, None, 7, 8, 9, 8, 7, None, 8, 7, 5, 4, 5, None, 5, None, 7, None, 9, 10, 9, 8, 7, 5, 8, 7, 5, 4, 5, None, None, None]
M2 = [5, None, None, 6, 5, None, 3, None, 2, None, 3, 5, None, None, None, None, 7, None, 6, 5, None, 6, 3, None, 2, 3, 2, None, 0, None, None, None]
SC = [(0, "fair"), (115, "shuffle"), (238, "strut"), (352, "stop"), (367, "shuffle"), (457, "pond"), (611, "pondup"), (644, "stop"), (652, "drums"), (742, "build"), (803, "snow"), (903, "stop"), (1024, "stop2"), (1060, "faint"), (1132, "shuffle"), (1212, "stop"), (1226, "fair"), (1249, "snow"), (1324, "sly"), (1363, "ride"), (1404, "stop"), (1432, "sly"), (1522, "break"), (1637, "strut"), (1698, "stop"), (1755, "faint"), (1787, "shuffle"), (1838, "fair"), (FR, "")]
BEAT = {"fair": 0.165, "shuffle": 0.19, "strut": 0.2, "pond": 0.23, "pondup": 0.18, "drums": 0.17, "build": 0.13, "snow": 0.15, "faint": 0.3, "sly": 0.21, "ride": 0.13, "break": 0.185}
for (f0, mood), (f1, _) in zip(SC, SC[1:]):
    if mood.startswith("stop"): continue
    s, e = f0 / 30, f1 / 30; nb = max(1, round((e - s) / BEAT[mood])); b = (e - s) / nb; dark = mood in ("strut", "faint", "sly", "drums", "pond"); sc, tune, rt = (IN, M2, 57) if dark else (YO, M1, 60)
    for k in range(nb):
        at = s + k * b; q = k % 8; n = tune[k % 32]; bass = rt - 24 + (0, 0, 7, 5)[(k // 8) % 4]
        if mood in ("fair", "snow", "ride", "build"):
            if q in (0, 3, 6): put(DON, at, 0.5)
            if q in (2, 4, 7): put(KA, at, 0.16)
            if q % 2 == 0: put(KANE, at, 0.07)
            if q in (0, 4): put(pluck(bass + 12, 0.6, 2600), at, 0.55)
            else: put(pluck(note(sc, rt, (k * 2) % 5), 0.3, 5200), at, 0.2)
            if n is not None: put(flute(note(sc, rt + 12, n - (0 if mood != "snow" else -1)), b * 1.7), at, 0.2); put(pluck(note(sc, rt, n), 0.4, 6500), at, 0.4)
        elif mood in ("shuffle", "strut", "sly", "break", "drums"):
            if q in (0, 5) or (mood == "drums" and q in (2, 3)): put(DON, at, 0.42 if mood != "break" else 0.2)
            if q in (3, 7): put(KA, at, 0.14)
            if q in (0, 4): put(pluck(bass + 12, 0.5, 2000), at, 0.6)
            if n is not None: put(pluck(note(sc, rt, n), 0.45, 5600), at, 0.5); (mood == "break") and put(flute(note(sc, rt + 12, n), b * 1.3), at, 0.1)
        else:
            if q == 0: [put(pluck(note(sc, rt - 12, z), 1.6, 3200), at + 0.05 * i, 0.4) for i, z in enumerate((0, 2, 3, 5))]
            if n is not None: put(pluck(note(sc, rt + 12, n), 0.9, 5200), at, 0.36); (mood != "pondup") and q in (0, 4) and put(flute(note(sc, rt + 12, n), b * 2.4), at, 0.12)
wavfile.write(os.path.join(HERE, "music_bed.wav"), SR, (mus / np.abs(mus).max() * 0.8 * 32767).astype(np.int16))

# ---------------------------------------------------------------- the cues (frames of play.ts / world.ts)
C = []
def cue(f, name, db, **k): C.append({"f": f, "file": f"sfx/{name}.wav", "db": db, **k})
many = lambda fs, name, db, **k: [cue(f, name, db, **{**k, "rate": k.get("rate", 1) * (1 + 0.05 * (i % 3))}) for i, f in enumerate(fs)]
# 1 the cut, the jar, the knee
cue(0, "clap", -5); cue(1, "grind", -9, pan=0.2); cue(22, "draw", -8); cue(40, "whoosh_big", -9); cue(52, "kane", -11); cue(58, "whoosh", -12, pan=0.3); cue(70, "pop", -9, pan=0.3); cue(82, "ting", -10, pan=0.2); cue(93, "whoosh", -12); cue(101, "sheath", -9); cue(112, "croak", -6, pan=-0.2); cue(135, "whoosh", -12); cue(150, "tock", -11, pan=0.2); cue(158, "tock", -11, rate=1.1, pan=0.2)
many((162, 168, 174, 180), "step", -12, pan=0.4); cue(184, "slide", -13); cue(197, "boing", -8); cue(207, "thud", -9, rate=1.4); cue(213, "squeak", -11); cue(218, "plip", -9); many((222, 226, 230), "tick", -10)
# 2 the samurai
cue(239, "don", -7); cue(241, "cloth", -11, pan=-0.3); many((252, 262, 272, 282), "tock", -13, rate=0.8); cue(299, "step", -11, pan=-0.3); cue(318, "croak_s", -11, pan=0.2); cue(336, "draw", -6, pan=-0.1); cue(350, "shine", -8); cue(358, "croak_s", -12, rate=0.9)
# 3 the box
cue(368, "clap", -10); cue(385, "whoosh", -12); cue(399, "whoosh", -13, rate=1.2); many((413, 421, 429), "knock", -5, pan=-0.2); cue(414, "croak_s", -11); cue(442, "whoosh_big", -10)
# 4 inside
cue(457, "bell", -9, rate=1.3); cue(480, "glass_2", -11, pan=-0.3); cue(496, "glass_3", -11, pan=0.3); cue(512, "pop", -9, rate=0.7); cue(519, "boing", -10, rate=0.8); cue(528, "shine", -9); cue(545, "squeak", -12); cue(554, "squeak", -13, rate=0.85); cue(563, "plip", -9); cue(572, "plip", -10, rate=1.2); cue(583, "pop", -8); cue(587, "squish", -10); cue(596, "squish_lo", -11); many((610, 617, 624, 630), "plip", -7, rate=0.9); cue(628, "whoosh", -12); cue(636, "slam_s", -7); cue(638, "ting", -8)
# 5 the sheet
cue(645, "clap", -9); cue(664, "draw", -5); cue(682, "unroll", -7, pan=0.2); cue(698, "slash", -5); cue(716, "tock", -12); cue(730, "tock", -12, rate=1.2)
for i, f in enumerate((741, 761, 795)): cue(f, "slash", -5, rate=1 + 0.06 * i); cue(f + 5, f"paper_{i}", -7, pan=0.2); cue(f + 4, "don", -9, rate=1 + 0.08 * i)
# 6 paper snow
cue(803, "slam", -14, rate=0.8); cue(805, "flutter", -14); cue(838, "whoosh_big", -12); cue(836, "boing", -9, pan=-0.4); cue(862, "whoosh_big", -10, rate=0.9); cue(882, "snow", -7, pan=-0.2); cue(893, "squeak", -12, pan=-0.2)
# 7 hush
cue(911, "sub", -6); many((930, 950), "heart", -8); cue(948, "draw", -14, rate=0.8); cue(968, "drag", -8, pan=0.15); many((985, 1003), "heart", -9); cue(1018, "don", -5, rate=0.8); cue(1030, "shine", -9, rate=0.7); cue(1048, "whoosh", -12); cue(1056, "slide_down", -10, pan=0.2); cue(1067, "whoosh_big", -11, pan=0.3); cue(1077, "boing", -7, rate=0.7, pan=0.3); cue(1088, "whoosh", -11); cue(1100, "squeak", -10, rate=0.7, pan=-0.2); cue(1111, "croak_s", -11, rate=0.8, pan=-0.2); cue(1124, "gulp", -9, pan=-0.2)
# 8 salve, cloth, coins
cue(1133, "clap", -10); cue(1143, "squish", -8, pan=0.2); cue(1157, "squish_lo", -8); cue(1166, "squish", -9, rate=1.1); cue(1174, "squish_lo", -10, rate=1.2); cue(1186, "whoosh", -11); cue(1193, "cloth", -6); cue(1210, "shine", -5); cue(1222, "whoosh", -11); cue(1228, "don", -8); cue(1234, "kane", -11)
cue(1250, "coin_rain", -6); cue(1256, "coin_0", -8, pan=-0.3); cue(1268, "coincan_0", -8, pan=0.3); cue(1282, "coin_2", -9, pan=-0.2); cue(1291, "creak", -9, pan=-0.3, rate=1.5); cue(1303, "coin_3", -8); cue(1304, "croak_s", -10, pan=-0.3); cue(1325, "squeak", -12); cue(1333, "whoosh", -12); cue(1339, "draw", -8); many((1352, 1359), "clonk", -4)
# 9 the giant sword
cue(1364, "slide_steel", -7); cue(1366, "whoosh_big", -9); cue(1402, "brake", -8, pan=0.1); cue(1411, "shine", -5, pan=0.3); cue(1424, "plip", -12); cue(1433, "whoosh_big", -13, rate=0.8); cue(1452, "slash", -8, pan=0.2); cue(1453, "paper_0", -6, pan=0.2); cue(1462, "flap_1", -11, pan=0.2); cue(1473, "boing", -9, pan=-0.2); cue(1488, "thud", -9); many((1499, 1510, 1520), "clonk", -5, rate=0.8)
# 10 breakfast
cue(1523, "bell", -11, rate=1.6); cue(1547, "grind", -9, rate=0.8, pan=0.1); cue(1566, "squish", -10); cue(1574, "whoosh", -12); cue(1582, "whoosh", -11); cue(1593, "squish_lo", -7, rate=1.2); cue(1603, "squish", -9); cue(1599, "croak_s", -12, pan=0.4); cue(1613, "boing", -8, pan=0.3); many((1619, 1628), "bite", -4, pan=0.2); cue(1631, "gulp", -9, pan=0.3)
# 11 the samurai's own sword
cue(1638, "don", -8); cue(1653, "squish", -10, pan=-0.2); cue(1668, "whoosh", -12); many((1675, 1681, 1687), "squish_lo", -9, rate=1.2); cue(1700, "draw", -6); cue(1716, "whoosh_big", -7, rate=1.2); cue(1719, "slash", -2); cue(1721, "pop", -5); cue(1723, "slide", -9, rate=0.7); cue(1728, "knock", -9, pan=-0.1); cue(1735, "ting", -10); cue(1750, "knock", -6, pan=-0.3); cue(1752, "croak_s", -10, pan=-0.3); many((1762, 1770, 1778), "slap", -8, rate=1.2)
# 12 a jar a week, the loop
cue(1788, "clap", -9); cue(1796, "coin_1", -9); cue(1806, "jars", -8, pan=0.2); cue(1807, "knock", -7, pan=0.2); cue(1818, "squish_lo", -11); cue(1830, "squish", -12); cue(1843, "sprout", -4, pan=-0.1); cue(1845, "pop", -8); cue(1850, "whoosh_big", -11); cue(1856, "draw", -13)
C.sort(key=lambda c: c["f"]); json.dump(C, open(os.path.join(HERE, "cues.json"), "w"), indent=0); print(len(C), "cues,", round(len(C) / (FR / 30), 2), "per second;", "largest gap", max((b["f"] - a["f"]) / 30 for a, b in zip(C, C[1:])), "s")
print("missing:", {c["file"] for c in C if not os.path.exists(os.path.join(HERE, c["file"]))})

"""piel_azotada · SOUND: cuts the CC0 recordings, makes what is missing, writes the music bed, the ambience and cues.json.
    python -I shorts/piel_azotada/audio/make_sound.py          (from the working folder)
Every cue is a frame of the animation (play.ts / world.ts). Recordings: only CC0 ones, listed in SOURCES.md. Nothing that sounds like a voice.
"""
import json, os, subprocess
import numpy as np
from scipy import signal
from scipy.io import wavfile
SR = 48000; FR = 1744; HERE = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.join(HERE, "sfx"); os.makedirs(OUT, exist_ok=True)
LIB = r"C:\cartoon-kit\sfx_library"; rng = np.random.default_rng(91)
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
# ---------------------------------------------------------------- salt: grains and a long pour
save("grain", ping([3900, 6100, 8300], 0.22, 0.03) + 0.4 * flt(noise(0.22), [4000, 12000], "bandpass") * env(0.22, 0.0005, 0.008))
x = np.zeros(int(2.6 * SR))
for _ in range(900): i = int(rng.beta(1.5, 1.7) * (len(x) - 3000)); q = flt(noise(0.03), [3000, 12000], "bandpass") * env(0.03, 0.001, 0.006); x[i:i + len(q)] += q * rng.uniform(0.2, 1)
save("pour_salt", x, a=0.05, b=0.6)
save("lick", np.concatenate([np.concatenate([flt(noise(0.12), [350, 2600], "bandpass") * np.hanning(int(0.12 * SR)), gap(0.06)]) for _ in range(3)]))
save("hoof", flt(noise(0.09), [200, 1800], "bandpass") * env(0.09, 0.0005, 0.012) + 0.6 * ping([620, 980], 0.09, 0.015))

# ---------------------------------------------------------------- ambience: a courtyard at noon, soft wind in the willows
N = int(FR / 30 * SR); TT = np.arange(N) / SR
w0 = flt(noise(FR / 30 + 0.1)[:N], [200, 1100], "bandpass"); wind = w0 / w0.std() * (0.6 + 0.4 * np.sin(2 * np.pi * 0.21 * TT)); w1 = flt(noise(FR / 30 + 0.1)[:N], [2500, 8000], "bandpass"); leaves = w1 / w1.std() * (0.3 + 0.7 * np.maximum(0, np.sin(2 * np.pi * 0.17 * TT)) ** 2)
save("ambience", wind * 0.045 + leaves * 0.015, a=0.02, b=0.02, folder=HERE)

# ---------------------------------------------------------------- the music: a small court ensemble (zither, bamboo flute, clapper and drum), pentatonic
mus = np.zeros(N); cache = {}; hz = lambda m: 440 * 2 ** ((m - 69) / 12)
def pluck(m, d, bright):
    k = (m, round(d, 2), bright)
    if k not in cache:
        p = max(2, int(SR / hz(m))); M = int(d * SR); ex = np.zeros(M); ex[:p] = rng.uniform(-1, 1, p); a = np.zeros(p + 2); a[0] = 1; a[p] = -0.498; a[p + 1] = -0.498; x = flt(signal.lfilter([1], a, ex), bright, "lowpass", 1); cache[k] = x / np.abs(x).max() * np.exp(-t_(d) / (d * 0.45)) * np.minimum(1, (d - t_(d)) / 0.02)
    return cache[k]
def flute(m, d): t = t_(d); f = hz(m) * (1 + 0.006 * np.sin(2 * np.pi * 5.4 * t) * np.minimum(1, t / 0.25)); ph = 2 * np.pi * np.cumsum(f) / SR; return (np.sin(ph) + 0.25 * np.sin(2 * ph) + 0.05 * flt(noise(d + 0.01)[:len(t)], [1500, 6000], "bandpass")) * np.minimum(1, t / min(0.05, d / 3)) * np.minimum(1, (d - t) / min(0.08, d / 3))
def put(x, s, g):
    i = int(s * SR); e = min(N, i + len(x))
    if 0 <= i < N: mus[i:e] += g * x[:e - i]
rd = lambda n: wavfile.read(os.path.join(OUT, n + ".wav"))[1] / 32768
CLAP, DRUM = rd("tock"), rd("don")
SC = [0, 2, 4, 7, 9]; note = lambda root, n: root + 12 * (n // 5) + SC[n % 5]
TUNE = [5, None, 6, 7, 8, None, 7, 6, 5, None, 3, 5, 6, None, None, None, 8, None, 9, 8, 7, 5, 6, None, 5, 3, 2, 3, 5, None, None, None]
PARTS = [(0, "court", .2), (99, "tug", .17), (202, "court", .2), (309, "soft", .27), (433, "tug", .18), (458, "stop", 0), (529, "march", .2), (575, "stop", 0), (632, "drums", .2), (712, "soft", .3), (874, "stop", 0), (948, "pour", .14), (998, "pour", .15), (1148, "road", .23), (1306, "soft", .24), (1456, "drums", .17), (1534, "soft", .27), (1644, "court", .2), (FR, "", 0)]
for (f0, mood, beat), (f1, _, _) in zip(PARTS, PARTS[1:]):
    if mood == "stop": continue
    s, e = f0 / 30, f1 / 30; nb = max(1, round((e - s) / beat)); b = (e - s) / nb
    for k in range(nb):
        at = s + k * b; q = k % 8; n = TUNE[k % 32]; rt = 62
        if q in (0, 4) and mood != "soft": put(DRUM, at, 0.3 if mood != "tug" else 0.18)
        if q in (2, 6, 7) and mood in ("court", "tug", "march", "road", "pour"): put(CLAP, at, 0.12)
        if mood == "drums": (q % 2 == 0) and put(DRUM, at, 0.34); (q % 2) and put(CLAP, at, 0.16); (q == 0) and put(pluck(rt - 24, 0.7, 1800), at, 0.5); continue
        if q in (0, 4): put(pluck(rt - 24 + (0, 0, 7, 9)[(k // 8) % 4], 0.7, 2400), at, 0.55)
        if n is not None:
            put(pluck(note(rt, n), 0.6 if mood != "soft" else 1.2, 5200), at, 0.45)
            if mood in ("court", "pour", "road"): put(flute(note(rt + 12, n), b * 1.7), at, 0.16)
wavfile.write(os.path.join(HERE, "music_bed.wav"), SR, (mus / np.abs(mus).max() * 0.8 * 32767).astype(np.int16))

# ---------------------------------------------------------------- the cues (frames of play.ts / world.ts)
C = []
def cue(f, name, db, **k): C.append({"f": f, "file": f"sfx/{name}.wav", "db": db, **k})
many = lambda fs, name, db, **k: [cue(f, name, db, **{**k, "rate": k.get("rate", 1) * (1 + 0.05 * (i % 3))}) for i, f in enumerate(fs)]
cue(0, "clap", -6); many((17, 43, 64), "slap", -4); many((17, 43, 64), "knock", -8); cue(12, "whoosh", -12); cue(38, "whoosh", -12); cue(58, "whoosh", -11); cue(80, "whoosh_big", -11)
cue(99, "clap", -9); many((106, 127, 148), "creak", -10, rate=1.6); many((116, 137, 158), "cloth", -12); cue(166, "boing", -10); cue(178, "pop", -11)
cue(205, "whoosh", -11, pan=-0.3); cue(218, "thud", -8, pan=-0.3); cue(222, "grain", -10, pan=-0.3); cue(226, "whoosh", -11, pan=0.3); cue(237, "knock", -6, pan=0.3); cue(252, "whoosh_big", -12); cue(264, "cloth", -7, pan=-0.3); cue(284, "cloth", -7, pan=0.3); cue(296, "slap", -9)
cue(310, "clap", -10); cue(329, "tock", -9); cue(359, "boing", -12, rate=0.7); cue(372, "plip", -10); cue(392, "whoosh", -12, pan=-0.3); many((412, 420, 428, 436), "clap", -13, rate=1.3); cue(411, "whoosh", -10, rate=1.3); cue(440, "tock", -10); cue(449, "squeak", -12)
cue(459, "don", -8); cue(476, "tock", -13); cue(486, "whoosh", -10); cue(500, "cloth", -7); cue(516, "slap", -3); cue(530, "step", -9, pan=0.5); many((537, 544, 551, 558), "step", -10, pan=0.3); cue(548, "creak", -8); cue(562, "whoosh_big", -7, rate=0.8); cue(571, "don", -6, rate=0.8)
many((604,), "slam_s", -2); cue(606, "slap", -4); cue(622, "tick", -10); many((641, 661), "slap", -3); many((641, 661), "knock", -8); many((673, 685, 697), "slap", -4); many((670, 682, 694), "whoosh", -13, rate=1.3); many((704, 718, 730), "plip", -12); cue(737, "boing", -12, rate=0.6)
cue(752, "whoosh", -12, pan=0.3); cue(766, "pop", -10, pan=0.3); cue(786, "slide", -12, rate=0.6); cue(806, "clonk", -5); cue(833, "creak", -12, rate=0.8); cue(850, "ting", -13); cue(862, "tock", -11)
cue(878, "slam_s", -3); cue(887, "grain", -3); cue(896, "grain", -8, rate=0.85); cue(925, "grain", -3, rate=1.15); cue(934, "grain", -8); cue(948, "pop", -7); cue(949, "pour_salt", -5); cue(975, "whoosh_big", -9)
cue(999, "clap", -10); cue(1000, "pour_salt", -8, rate=0.85); cue(1056, "squeak", -12); cue(1062, "whoosh", -11); many((1088, 1095, 1102, 1109), "hoof", -6, pan=0.4); cue(1114, "boing", -13); cue(1122, "lick", -5, pan=0.2)
cue(1149, "bell", -12, rate=1.4); many(range(1156, 1300, 11), "step", -11); cue(1203, "whoosh", -13); cue(1262, "whoosh", -12); cue(1282, "thud", -10)
cue(1307, "whoosh_big", -11); many((1312, 1317, 1322, 1328, 1335), "grain", -9); cue(1345, "cloth", -10); cue(1372, "whoosh", -13); many((1386, 1391, 1397, 1402, 1408), "tock", -9, rate=0.8); cue(1427, "ting", -13); cue(1447, "whoosh_big", -8); cue(1458, "slap", -2); cue(1459, "snow", -6); cue(1460, "pour_salt", -9, rate=1.2); cue(1498, "cloth", -8)
cue(1535, "clap", -10); cue(1552, "pop", -10); cue(1572, "whoosh", -8); cue(1578, "don", -7); cue(1600, "thud", -6); cue(1608, "squeak", -12); cue(1626, "tock", -11)
cue(1645, "bell", -10); cue(1675, "whoosh", -9); cue(1684, "don", -8); cue(1712, "squeak", -10); cue(1713, "whoosh", -9, rate=1.2); cue(1722, "flap_1", -10); cue(1741, "whoosh_big", -12)
C.sort(key=lambda c: c["f"]); json.dump(C, open(os.path.join(HERE, "cues.json"), "w"), indent=0); print(len(C), "cues,", round(len(C) / (FR / 30), 2), "per second;", "largest gap", max((b["f"] - a["f"]) / 30 for a, b in zip(C, C[1:])), "s")
print("missing:", {c["file"] for c in C if not os.path.exists(os.path.join(HERE, c["file"]))})

"""tirador_sordo · SOUND: everything is made here (no recordings), the music is an original jig for lute, recorder, tabor and bells.
    python -I shorts/tirador_sordo/audio/make_sound.py          (from the working folder)
Every cue is a frame of the animation (acting*.ts / chase.ts / world*.ts). Nothing that sounds like a voice.
"""
import json, os
import numpy as np
from scipy import signal
from scipy.io import wavfile
SR = 48000; FR = 1848; HERE = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.join(HERE, "sfx"); os.makedirs(OUT, exist_ok=True); rng = np.random.default_rng(1643)
t_ = lambda d: np.arange(int(d * SR)) / SR
def flt(x, f, kind, o=2): return signal.sosfilt(signal.butter(o, f, btype=kind, fs=SR, output="sos"), x)
noise = lambda d: rng.standard_normal(int(d * SR)); gap = lambda d: np.zeros(int(d * SR)); pad = lambda x, n: np.concatenate([x, np.zeros(max(0, n - len(x)))])[:n]
def env(d, a, r): t = t_(d); return np.minimum(1, t / a) * np.exp(-np.maximum(0, t - a) / r)
def save(name, x, a=0.002, b=0.02, folder=OUT):
    x = np.array(x, float); ia, ib = int(a * SR), int(b * SR); x[:ia] *= np.linspace(0, 1, ia); x[-ib:] *= np.linspace(1, 0, ib); x = x / (np.abs(x).max() or 1) * 0.85; wavfile.write(os.path.join(folder, name + ".wav"), SR, (x * 32767).astype(np.int16))
def chirp(f0, f1, d, wob=0, w=28): t = t_(d); f = f0 + (f1 - f0) * (t / d) + wob * np.sin(2 * np.pi * w * t); return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * t / d) ** 0.7
def ping(fs, d, r): t = t_(d); return sum(np.sin(2 * np.pi * f * t) * np.exp(-t / (r / (1 + 0.5 * i))) / (1 + i) for i, f in enumerate(fs))
def band(d, lo, hi): return flt(noise(d), [lo, hi], "bandpass")
def over(*xs): n = max(len(x) for _, x in xs); n = max(n, max(int(s * SR) + len(x) for s, x in xs)); y = np.zeros(n); [y.__setitem__(slice(int(s * SR), int(s * SR) + len(x)), y[int(s * SR):int(s * SR) + len(x)] + x) for s, x in xs]; return y
def sweepn(d, f0, f1, q=0.7, p=1.4, peak=0.5):
    """a pass of air whose colour slides from f0 to f1"""
    n = int(d * SR); x = noise(d); y = np.zeros(n); H = 1024; w = np.hanning(2 * H)
    for i in range(0, n - 2 * H, H): f = f0 * (f1 / f0) ** (i / n); y[i:i + 2 * H] += flt(x[i:i + 2 * H], [f * (1 - q / 2), min(20000, f * (1 + q / 2))], "bandpass") * w
    t = t_(d) / d; return y * np.minimum(t / peak, (1 - t) / (1 - peak)).clip(0) ** p
# ---------------------------------------------------------------- small things
for k in range(2): save(f"crumple_{k}", sum(np.roll(pad(band(0.04, 900 + 300 * k, 6500) * env(0.04, 0.001, 0.008), int(0.3 * SR)), int(s * SR)) * rng.uniform(0.4, 1) for s in np.sort(rng.beta(1.4, 2, 16)) * 0.24) + 0.5 * pad(ping([310, 720], 0.2, 0.04), int(0.3 * SR)))
save("clank", ping([410, 890, 1730, 2640], 0.5, 0.09) + 0.8 * band(0.5, 200, 2500) * env(0.5, 0.001, 0.02) + 0.6 * chirp(170, 90, 0.5) * env(0.5, 0.001, 0.05)); save("tick", band(0.05, 1500, 5500) * env(0.05, 0.0005, 0.006)); save("click", over((0, band(0.05, 1800, 7000) * env(0.05, 0.0005, 0.005)), (0.035, 0.8 * band(0.06, 700, 3500) * env(0.06, 0.0005, 0.01))))
save("pop", chirp(380, 900, 0.07)); save("plip", chirp(700, 1700, 0.09)); save("boing", over((0, chirp(190, 330, 0.4, 26, 13) * env(0.4, 0.01, 0.16)))); save("knock", band(0.2, 150, 1100) * env(0.2, 0.001, 0.02) + 0.7 * ping([210, 430], 0.2, 0.04)); save("tock", ping([620, 1260], 0.12, 0.02) + 0.5 * band(0.12, 500, 3000) * env(0.12, 0.0005, 0.006))
save("whoosh", sweepn(0.45, 500, 1400)); save("whoosh_big", sweepn(0.95, 260, 900, 0.9)); save("flight", sweepn(2.1, 220, 1100, 1.0, 1.1, 0.6), a=0.1, b=0.3); save("dive", sweepn(1.5, 1500, 320, 0.9, 1.1, 0.65), a=0.1, b=0.2); save("rewind", sweepn(1.1, 300, 2600, 0.6, 1.0, 0.85) + 0.25 * chirp(240, 1500, 1.1, 60, 22))
for k in range(3): save(f"zip_{k}", sweepn(0.34, 3200 + 500 * k, 700, 0.35, 1.0, 0.42) + 0.22 * chirp(2100 + 260 * k, 760, 0.34) * np.hanning(int(0.34 * SR)))
save("ting", ping([2637, 5274, 7910], 1.0, 0.28)); save("shine", over(*[(0.07 * i, ping([1568 * r, 3136 * r], 0.5, 0.2)) for i, r in enumerate((1, 1.26, 1.5, 2))]), b=0.2); save("helm", ping([640, 1130, 1870, 2950], 0.8, 0.2) + 0.5 * band(0.8, 500, 4000) * env(0.8, 0.0005, 0.01)); save("bonk", ping([470, 830, 1310], 0.6, 0.11) + 1.0 * chirp(240, 110, 0.6) * env(0.6, 0.001, 0.06)); save("clang", ping([390, 915, 1420, 2260, 3470], 1.3, 0.34) + 0.8 * band(1.3, 300, 5000) * env(1.3, 0.0005, 0.015))
save("thud", chirp(130, 46, 0.5) * env(0.5, 0.001, 0.09) + 0.5 * band(0.5, 90, 700) * env(0.5, 0.001, 0.04)); save("step", band(0.1, 250, 2400) * env(0.1, 0.001, 0.014) + 0.4 * chirp(150, 80, 0.1)); save("plank", over((0, chirp(120, 45, 0.6) * env(0.6, 0.001, 0.1)), (0, 0.7 * ping([260, 540, 910], 0.4, 0.05)), (0.09, 0.4 * ping([230, 480], 0.3, 0.04)), (0.03, 0.4 * ping([640, 1500, 2600], 0.6, 0.12))))
save("scrape", band(0.24, 1400, 6500) * np.hanning(int(0.24 * SR)) ** 0.6 * (0.6 + 0.4 * np.sin(2 * np.pi * 47 * t_(0.24)))); save("cloth", band(0.7, 500, 4200) * np.hanning(int(0.7 * SR)) * (0.6 + 0.4 * np.sin(2 * np.pi * 13 * t_(0.7)))); save("unroll", over(*[(0.045 * i, band(0.12, 250 + 30 * i, 2600 + 200 * i) * env(0.12, 0.004, 0.03) * (0.5 + 0.05 * i)) for i in range(10)], (0.45, band(0.3, 160, 1800) * env(0.3, 0.004, 0.07) * 1.6)))
save("rip", band(0.2, 1200, 8000) * env(0.2, 0.004, 0.05) * (0.5 + 0.5 * signal.sawtooth(2 * np.pi * 95 * t_(0.2))) + 0.8 * chirp(330, 150, 0.2) * env(0.2, 0.001, 0.03)); c = band(0.9, 90, 900) * (0.5 + 0.5 * signal.sawtooth(2 * np.pi * np.cumsum(np.linspace(34, 62, int(0.9 * SR))) / SR)) * np.hanning(int(0.9 * SR)) ** 0.6; save("creak", c)
for k in range(3): save(f"flap_{k}", np.concatenate([np.concatenate([band(0.06, 260 + 60 * k, 2600) * env(0.06, 0.012, 0.02), gap(0.022)]) for _ in range(4 + k)]))
save("coo", np.concatenate([chirp(440, 380, 0.16, 14), gap(0.04), chirp(470, 360, 0.3, 16)])); save("twig", over(*[(s, band(0.03, 1500, 6000) * env(0.03, 0.0005, 0.005)) for s in (0, 0.03, 0.05)])); save("gulp", chirp(260, 120, 0.12) + 0.4 * chirp(520, 240, 0.12))
# ---------------------------------------------------------------- fire, powder, stone
b = 0.16 * band(2.4, 200, 1800)
for _ in range(70): i = rng.integers(0, len(b) - 3000); q = band(0.02, 900, 6000) * env(0.02, 0.0005, 0.004); b[i:i + len(q)] += q * rng.uniform(0.3, 1.4)
save("fire", b, a=0.2, b=0.4); save("sizzle", band(0.7, 2800, 9500) * env(0.7, 0.04, 0.2)); save("fuse", band(0.9, 2200, 10000) * (0.6 + 0.4 * rng.random(int(0.9 * SR))) * np.linspace(0.4, 1, int(0.9 * SR)), a=0.05)
def blast(d, f, r, hi): return 1.3 * chirp(f, 30, d) * env(d, 0.001, r) + flt(noise(d), hi, "lowpass") * env(d, 0.001, r * 0.8) + 0.8 * band(d, 800, 7000) * env(d, 0.0005, 0.02) + 0.25 * flt(noise(d), 260, "lowpass") * env(d, 0.1, r * 3)
save("cannon", np.tanh(1.6 * blast(2.4, 110, 0.3, 900)), b=0.5); save("shot", np.tanh(1.8 * blast(1.8, 150, 0.2, 1700)), b=0.5); save("shot_far", flt(blast(1.4, 120, 0.2, 800), 1200, "lowpass"), b=0.4); save("pfft", band(0.35, 500, 3800) * env(0.35, 0.004, 0.06) + 0.5 * chirp(420, 110, 0.35) * env(0.35, 0.003, 0.08)); save("gas", flt(noise(1.9), 420, "lowpass") * np.linspace(0.15, 1, int(1.9 * SR)) ** 1.5 + 0.35 * chirp(70, 210, 1.9), a=0.1, b=0.12)
save("rumble", over(*[(s, band(0.12, 120, 900) * env(0.12, 0.001, 0.03) * rng.uniform(0.4, 1)) for s in np.sort(rng.random(18)) * 0.7])); save("ricochet", over((0, band(0.1, 900, 9000) * env(0.1, 0.0005, 0.012) * 1.4), (0, 0.8 * chirp(190, 80, 0.2) * env(0.2, 0.001, 0.04)), (0.01, 0.55 * chirp(2500, 1100, 0.45, 40, 17) * env(0.45, 0.005, 0.15)))); save("slow", flt(noise(1.6), [90, 420], "bandpass") * np.hanning(int(1.6 * SR)) + 0.4 * chirp(150, 62, 1.6), a=0.1, b=0.4)
def bell(f, d, r): return over((0, sum(g * np.sin(2 * np.pi * f * k * t_(d) + j) * np.exp(-t_(d) / (r * q)) for j, (k, g, q) in enumerate([(0.5, 0.5, 1.4), (1, 1, 1), (1.19, 0.7, 0.8), (1.5, 0.4, 0.6), (2, 0.6, 0.55), (2.51, 0.3, 0.35), (3.01, 0.25, 0.25), (4.1, 0.15, 0.15)]))), (0, 0.5 * band(0.05, 900, 5000) * env(0.05, 0.0005, 0.008)))
save("bell", bell(294, 3.0, 0.9), b=0.8); save("bell_hi", bell(440, 2.2, 0.6), b=0.6)
# ---------------------------------------------------------------- ambience: wind at the top of the tower, a few birds
N = int(FR / 30 * SR); TT = np.arange(N) / SR; w0 = band(FR / 30 + 0.1, 180, 900)[:N]; amb = w0 / w0.std() * (0.6 + 0.4 * np.sin(2 * np.pi * (7 / (FR / 30)) * TT)) * 0.05
for _ in range(34):
    i = rng.integers(0, N - SR); f = rng.uniform(2600, 4600); q = np.concatenate([np.concatenate([chirp(f, f * rng.uniform(0.8, 1.25), 0.06), gap(0.05)]) for _ in range(rng.integers(2, 5))]); amb[i:i + len(q)] += q * rng.uniform(0.01, 0.035)
save("ambience", amb, a=0.02, b=0.02, folder=HERE)
# ---------------------------------------------------------------- music: D dorian, 6/8
mus = np.zeros(N); cache = {}; hz = lambda m: 440 * 2 ** ((m - 69) / 12)
def pluck(m, d, bright):
    k = (m, round(d, 2), bright)
    if k not in cache:
        p = max(2, int(SR / hz(m))); M = int(d * SR); ex = np.zeros(M); ex[:p] = rng.uniform(-1, 1, p); a = np.zeros(p + 2); a[0] = 1; a[p] = -0.498; a[p + 1] = -0.498; x = flt(signal.lfilter([1], a, ex), bright, "lowpass", 1); cache[k] = x / np.abs(x).max() * np.exp(-t_(d) / (d * 0.42)) * np.minimum(1, (d - t_(d)) / 0.02)
    return cache[k]
def pipe(m, d): t = t_(d); f = hz(m) * (1 + 0.005 * np.sin(2 * np.pi * 5.1 * t) * np.minimum(1, t / 0.2)); ph = 2 * np.pi * np.cumsum(f) / SR; return (np.sin(ph) + 0.14 * np.sin(2 * ph) + 0.2 * np.sin(3 * ph) * 0.5 + 0.03 * band(d + 0.01, 1800, 6000)[:len(t)]) * np.minimum(1, t / min(0.03, d / 3)) * np.minimum(1, (d - t) / min(0.06, d / 3))
def put(x, s, g):
    i = int(s * SR); e = min(N, i + len(x))
    if 0 <= i < N: mus[i:e] += g * x[:e - i]
TABOR = chirp(150, 70, 0.22) * env(0.22, 0.001, 0.05) + 0.3 * band(0.22, 200, 1800) * env(0.22, 0.001, 0.02); RIM = band(0.06, 900, 4500) * env(0.06, 0.0005, 0.01)
SC = [0, 2, 3, 5, 7, 9, 10]; deg = lambda n, r=62: r + 12 * (n // 7) + SC[n % 7]
# two strains of eight bars, six quavers a bar (None = the note holds)
TUNE = [[7, None, 4, 4, 5, 6], [7, None, 8, 9, None, None], [8, 7, 6, 5, None, 3], [4, None, None, 4, None, None], [7, None, 4, 4, 5, 6], [7, 8, 9, 10, None, 9], [8, None, 6, 7, None, 5], [4, None, None, None, None, None],
        [11, None, 9, 9, None, 8], [9, None, 7, 7, None, None], [8, 9, 8, 6, None, 5], [6, None, 4, 4, None, None], [11, None, 9, 10, 9, 8], [9, 8, 7, 8, None, 6], [7, 6, 5, 4, 5, 6], [7, None, None, None, None, None]]
BASS = [0, 0, 3, 4, 0, 2, 3, 0, 4, 0, 6, 4, 4, 2, 3, 0]
PARTS = [(0, "jig", .155), (106, "drums", .2), (223, "jig", .17), (386, "soft", .2), (452, "pizz", .165), (560, "drums", .17), (598, "stop", 0), (706, "soft", .21), (790, "march", .2), (956, "stop", 0), (1040, "chase", .135), (1186, "stop", 0), (1237, "pizz", .19), (1300, "stop", 0), (1342, "pizz", .18), (1466, "chase", .145), (1586, "stop", 0), (1676, "feast", .15), (FR, "", 0)]
bar = 0
for (f0, mood, q), (f1, _, _) in zip(PARTS, PARTS[1:]):
    if mood == "stop": continue
    s, e = f0 / 30, f1 / 30; nb = max(1, round((e - s) / (q * 6))); q = (e - s) / nb / 6
    for m in range(nb):
        B, T = deg(BASS[bar % 16], 38), TUNE[bar % 16]; bar += 1
        for k in range(6):
            at = s + (m * 6 + k) * q; up = 12 if mood in ("feast",) else 0
            if k in (0, 3): put(pluck(B if k == 0 else B + 7, 0.8, 2000), at, 0.5 if mood != "soft" else 0.34)
            if mood in ("jig", "chase", "feast", "march", "drums") and k in (0, 3): put(TABOR, at, {"chase": 0.42, "drums": 0.5, "march": 0.42}.get(mood, 0.28) * (1 if k == 0 else 0.7))
            if mood in ("chase", "feast", "drums") and k in (2, 5): put(RIM, at, 0.12)
            if mood == "chase": put(pluck(B + 12 + (0, 7, 12)[k % 3], 0.3, 3800), at, 0.24)
            n = T[k]
            if n is None or mood == "drums": continue
            L = 1
            while k + L < 6 and T[k + L] is None: L += 1
            put(pluck(deg(n) + up, 0.35 + 0.25 * L, 5200 if mood != "soft" else 3400), at, 0.4)
            if mood in ("jig", "chase", "feast", "march", "soft"): put(pipe(deg(n) + 12, q * L * 0.92), at, {"soft": 0.1, "march": 0.12}.get(mood, 0.13))
put(pluck(38, 1.2, 1800), (FR - 20) / 30, 0.5)
wavfile.write(os.path.join(HERE, "music_bed.wav"), SR, (mus / np.abs(mus).max() * 0.8 * 32767).astype(np.int16))
# ---------------------------------------------------------------- the cues
C = []
def cue(f, name, db, **k): C.append({"f": f, "file": f"sfx/{name}.wav", "db": db, **k})
def many(fs, name, db, **k): [cue(f, name, db, **{**k, "rate": k.get("rate", 1) * (1 + 0.06 * (i % 3))}) for i, f in enumerate(fs)]
# A: he loads, the gun swings, the drone; the general; the tower
cue(0, "clank", -12); cue(8, "crumple_0", -5); cue(18, "crumple_1", -5); cue(33, "tock", -8); many((43, 52), "clank", -4); cue(60, "whoosh_big", -11); cue(74, "knock", -7); cue(66, "flight", -10); cue(126, "whoosh", -10); cue(142, "tock", -13); many((147, 152), "step", -8); cue(151, "whoosh", -10); cue(158, "flight", -8); cue(198, "flight", -10); cue(234, "whoosh_big", -14)
many((279, 293, 307, 321), "bell", -13, rate=0.9); cue(282, "boing", -13); cue(332, "creak", -12); cue(338, "whoosh", -11); cue(350, "knock", -4); cue(351, "thud", -8); cue(358, "ting", -14); cue(372, "whoosh", -14); many((387, 397, 403), "pop", -14); cue(412, "tock", -14); cue(428, "whoosh", -14); cue(440, "ting", -18)
# C: lead
many((454, 464, 474), "scrape", -7); cue(486, "plip", -12); cue(490, "fire", -13); cue(496, "sizzle", -13); cue(520, "whoosh", -15, rate=0.8); many((532, 534), "tock", -9); cue(535, "plip", -8); cue(544, "pop", -8); cue(546, "sizzle", -16)
# D: the cannon
cue(561, "whoosh", -14); cue(574, "whoosh", -11); cue(589, "whoosh", -11); cue(590, "fuse", -10); cue(602, "cannon", -1); cue(606, "creak", -13, rate=1.3); many((619, 623, 627, 631), "helm", -13); many((621, 626), "pop", -13); cue(632, "flight", -7); cue(663, "rumble", -13); many((665, 669), "boing", -14, rate=0.8); cue(681, "rumble", -11); cue(696, "tock", -14)
many((722, 731), "flap_2", -10); cue(738, "pop", -12); cue(747, "pop", -12); cue(743, "coo", -15); many((757, 761, 765, 768, 771, 774, 777), "twig", -10); cue(784, "pop", -9); cue(785, "ting", -17)
# E: the general comes out
cue(791, "flight", -8); cue(817, "creak", -7); cue(831, "knock", -8); many((836, 844, 852, 860, 868), "step", -9); cue(846, "helm", -13); cue(880, "pop", -14); cue(908, "whoosh", -14); cue(926, "helm", -9); cue(933, "whoosh", -10); cue(941, "helm", -12, rate=1.2); cue(948, "shine", -16)
# F: breath and trigger
cue(957, "whoosh", -11, rate=0.7); cue(975, "creak", -19, rate=1.5); cue(999, "creak", -14, rate=1.7); cue(1011, "click", -5); cue(1016, "fuse", -6, max=0.7)
# G: the ball
cue(1036, "shot", 0); cue(1042, "zip_0", -7); cue(1050, "flight", -5); many((1066, 1076), "zip_1", -8); many((1078, 1084, 1090), "creak", -14, rate=2.0); cue(1087, "helm", -14); many((1104, 1118, 1130), "rip", -3); many((1106, 1120, 1132), "cloth", -9, rate=1.3)
many((1142, 1149, 1156, 1163, 1170), "zip_2", -10); many((1145, 1152, 1159, 1166, 1173), "helm", -19, rate=1.1); cue(1184, "slow", -5); cue(1196, "plip", -18); cue(1215, "slow", -10, rate=0.9)
cue(1250, "whoosh", -13); cue(1260, "click", -11); cue(1270, "pfft", -5); many((1285, 1293), "plip", -7); cue(1299, "tock", -15); cue(1301, "rewind", -4); cue(1334, "click", -9); cue(1341, "gas", -5); cue(1398, "pop", -9); cue(1400, "whoosh", -13)
cue(1424, "whoosh", -14, rate=0.8); cue(1430, "pop", -4); cue(1431, "zip_0", -13, rate=1.4); cue(1438, "gulp", -6); cue(1440, "flap_0", -13); cue(1443, "coo", -15); cue(1447, "flight", -9); cue(1466, "shot_far", -6); cue(1498, "shot_far", -11, rate=1.4); many((1484, 1490, 1496, 1502, 1508, 1514), "tick", -15); cue(1518, "thud", -10); cue(1519, "pop", -11); cue(1523, "dive", -5); cue(1560, "zip_1", -9); cue(1570, "zip_2", -7)
cue(1586, "ricochet", -1); cue(1592, "bonk", -1); cue(1596, "whoosh", -10); cue(1608, "whoosh", -11); cue(1604, "tock", -14); cue(1620, "clang", -4); cue(1628, "whoosh", -11); cue(1638, "ting", -17); cue(1642, "creak", -11, rate=1.4); cue(1657, "tock", -9); cue(1662, "plank", -2); cue(1665, "helm", -13); cue(1671, "helm", -19, rate=1.2)
# H: the feast
cue(1676, "flight", -11); cue(1701, "unroll", -6); cue(1704, "flap_2", -13); cue(1712, "flap_1", -14); cue(1721, "ting", -13); many((1720, 1734, 1748, 1762, 1776, 1790), "bell", -12); many((1727, 1741, 1755, 1769, 1783, 1797), "bell_hi", -15); cue(1804, "bell", -16); cue(1818, "bell", -21); cue(1745, "flap_2", -14); cue(1752, "flight", -9)
cue(1775, "coo", -14); cue(1783, "creak", -14, rate=2.0); many((1786, 1794, 1803), "flap_2", -9); cue(1801, "whoosh", -10); cue(1811, "clank", -8, rate=1.2); cue(1822, "ting", -16)
C.sort(key=lambda c: c["f"]); json.dump(C, open(os.path.join(HERE, "cues.json"), "w"), indent=0); g = [(b["f"] - a["f"], a["f"]) for a, b in zip(C, C[1:])]; print(len(C), "cues,", round(len(C) / (FR / 30), 2), "per second; largest gap", round(max(g)[0] / 30, 2), "s at f", max(g)[1])
print("missing:", {c["file"] for c in C if not os.path.exists(os.path.join(HERE, c["file"]))})

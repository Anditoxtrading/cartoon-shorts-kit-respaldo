"""crestas · SOUND: cuts the CC0 recordings, makes what is missing, writes the music bed, the ambience and cues.json.
    python -I shorts/crestas/audio/make_sound.py          (from the working folder)
Every cue is a frame of the animation (play.ts / world.ts). Recordings: only CC0 ones, listed in SOURCES.md. Nothing that sounds like a voice.
"""
import json, os, subprocess
import numpy as np
from scipy import signal
from scipy.io import wavfile
SR = 48000; FR = 1850; HERE = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.join(HERE, "sfx"); os.makedirs(OUT, exist_ok=True)
LIB = r"C:\cartoon-kit\sfx_library"; rng = np.random.default_rng(23)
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
for k, h in enumerate(hits(rec(r"pelucas\163459_lbs_fx_dog_small_alert_bark001_wav_by_li.mp3"), 2, 0.35)): save(f"bark_{k}", h, b=0.1)
lick = rec(r"caballo_music\197185_jack_russel_terrier_plays_growl_breathe_.mp3"); save("pant", flt(lick[int(1 * SR):int(3.2 * SR)], [300, 7000], "bandpass"), a=0.1, b=0.3)
door = rec(r"pelucas\15419_dorm_door_opening_wav_by_pagancow.mp3"); e = np.abs(door); i = int(np.argmax(np.convolve(e, np.ones(960) / 960, "same"))); save("latch", door[max(0, i - 1200):i + int(0.4 * SR)], b=0.15)
town = flt(rec(r"pelucas\725605_people_ambience_in_the_old_town_by_white.mp3")[int(60 * SR):int(125 * SR)], [150, 6500], "bandpass")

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

# ---------------------------------------------------------------- ambience: the street outside, the fire inside the kitchens
inside = lambda f: 207 <= f < 477 or 653 <= f < 953 or 1061 <= f < 1429
N = int(FR / 30 * SR); amb = pad(town, N) / np.abs(town).std() * 0.1; fr = np.tile(fire, 1 + N // len(fire))[:N]; fr = fr / fr.std() * 0.07; g = np.array([0.0 if inside(f) else (0.35 if 1752 <= f < 1780 else 1.0) for f in range(FR)]); g = np.convolve(np.pad(g, 4, "edge"), np.ones(9) / 9, "valid"); G = np.interp(np.arange(N) / SR * 30, np.arange(FR), g)
save("ambience", amb * G + fr * (1 - G) * np.array([1.0]), a=0.02, b=0.02, folder=HERE)

# ---------------------------------------------------------------- the music: a Paris musette waltz (two reeds a little out of tune + plucked bass), one mood per scene
mus = np.zeros(N); cache = {}; hz = lambda m: 440 * 2 ** ((m - 69) / 12)
def pluck(m, d, bright):
    k = (m, round(d, 2), bright)
    if k not in cache:
        p = max(2, int(SR / hz(m))); M = int(d * SR); ex = np.zeros(M); ex[:p] = rng.uniform(-1, 1, p); a = np.zeros(p + 2); a[0] = 1; a[p] = -0.497; a[p + 1] = -0.497; x = flt(signal.lfilter([1], a, ex), bright, "lowpass", 1); cache[k] = x / np.abs(x).max() * np.exp(-t_(d) / (d * 0.4)) * np.minimum(1, (d - t_(d)) / 0.02)
    return cache[k]
def musette(m, d, v=1.0):
    t = t_(d); out = 0
    for det in (-0.0045, 0.0, 0.0055): ph = 2 * np.pi * hz(m) * (1 + det) * t; out = out + np.sin(ph) + 0.4 * np.sin(2 * ph) + 0.28 * np.sin(3 * ph) + 0.12 * np.sin(5 * ph)
    return v * out / 4 * np.minimum(1, t / 0.018) * np.minimum(1, (d - t) / 0.04)
def put(x, s, g):
    i = int(s * SR); e = min(N, i + len(x))
    if 0 <= i < N: mus[i:e] += g * x[:e - i]
MIN = [(57, (0, 3, 7)), (57, (0, 3, 7)), (64, (0, 4, 10)), (57, (0, 3, 7)), (62, (0, 3, 7)), (57, (0, 3, 7)), (64, (0, 4, 10)), (57, (0, 3, 7))]
MAJ = [(60, (0, 4, 7)), (60, (0, 4, 7)), (67, (0, 4, 10)), (67, (0, 4, 10)), (62, (0, 3, 7)), (67, (0, 4, 10)), (60, (0, 4, 7)), (60, (0, 4, 7))]
T_MIN = [76, 75, 76, 81, None, 76, 80, 79, 80, 81, None, None, 77, 76, 77, 81, None, 76, 75, 76, 74, 72, 69, None]
T_MAJ = [72, 76, 79, 84, None, 79, 83, 81, 79, 77, 74, None, 77, 81, 77, 79, 77, 74, 76, 72, 67, 72, None, None]
SCENES = [(0, "waltz"), (207, "palace"), (388, "sneak"), (477, "sneak"), (653, "waltz"), (802, "stop"), (812, "sneak"), (833, "stop"), (843, "sneak"), (856, "gallop"), (953, "waltz"), (1061, "palace"), (1232, "sneak"), (1411, "stop"), (1429, "sneak"), (1446, "palace"), (1576, "sneak"), (1625, "stop"), (1670, "sad"), (1767, "waltz"), (FR, "")]
BEAT = {"waltz": 0.29, "palace": 0.33, "sneak": 0.36, "gallop": 0.2, "sad": 0.46, "stop": 1}
for (f0, mood), (f1, _) in zip(SCENES, SCENES[1:]):
    if mood == "stop": continue
    s, e = f0 / 30, f1 / 30; nb = max(1, round((e - s) / BEAT[mood])); b = (e - s) / nb; maj = mood in ("palace", "gallop"); ch, tn = (MAJ, T_MAJ) if maj else (MIN, T_MIN)
    for k in range(nb):
        root, tri = ch[(k // 3) % 8]; at = s + k * b; m = tn[k % 24]
        if k % 3 == 0: put(pluck(root - 24 + (7 if (k // 3) % 2 else 0), 0.8, 1700), at, 0.95)
        elif mood != "sad":
            for q in tri: put(pluck(root + q, 0.3, 3600), at, 0.26)
        if m is None: continue
        held = 2 if tn[(k + 1) % 24] is None and k + 1 < nb else 1
        if mood in ("waltz", "palace", "gallop"): put(musette(m - (0 if mood != "palace" else 0), b * held * 0.94), at, 0.2)
        if mood == "sneak" and k % 3 != 1: put(pluck(m - 12, 0.4, 4200), at, 0.5)
        if mood == "sad": put(musette(m - 12, b * held * 0.98), at, 0.17)
wavfile.write(os.path.join(HERE, "music_bed.wav"), SR, (mus / np.abs(mus).max() * 0.8 * 32767).astype(np.int16))

# ---------------------------------------------------------------- the cues
C = []
def cue(f, name, db, **k): C.append({"f": f, "file": f"sfx/{name}.wav", "db": db, **k})
# 1 hook
cue(0, "knock", -10, pan=0.1); cue(1, "flap_1", -15, pan=0.2); cue(14, "whoosh", -16); cue(27, "squish", -14, pan=-0.2); cue(44, "whoosh", -17, rate=0.9); cue(58, "slide_down", -15); cue(60, "plip", -15, pan=-0.2); cue(76, "tick", -17); cue(82, "plip", -16, pan=-0.2, rate=1.1); cue(99, "ting", -15)
# 2 the neighbours
cue(108, "pop", -14); cue(121, "knock", -15, pan=0.2, rate=1.3); cue(134, "whoosh", -16); cue(148, "whoosh", -17, rate=0.8); cue(166, "pop", -15, rate=0.8); cue(183, "cluck", -9, pan=-0.2); cue(187, "flap_2", -9, pan=-0.2); cue(195, "flap_1", -10, pan=-0.2); cue(199, "squawk", -9, pan=-0.2)
# 3 the rich
cue(207, "bell", -15); cue(228, "cloth", -19)
for i, f in enumerate(range(256, 291, 5)): cue(f, f"fork_{i % 3}", -11 + (i > 4), pan=0.3 * (-1) ** i)
cue(291, "cloche", -8); cue(293, "whoosh", -13); cue(297, "pop", -13, pan=-0.2); cue(299, "pop", -14, pan=0.2, rate=1.2); cue(308, "squish", -14, pan=0.2)
cue(318, "whoosh", -16); cue(331, "squish_lo", -8, pan=-0.1); cue(334, "plip", -14); cue(346, "whoosh", -16); cue(353, "plip", -9, pan=0.1); cue(357, "squish", -13, pan=0.1, rate=0.9); cue(363, "plip", -12, pan=0.1, rate=0.85); cue(369, "whoosh", -15); cue(375, "squish", -11, pan=0.1); cue(377, "ting", -12)
# 4 one rooster, one comb
cue(390, "cluck", -11); cue(402, "tick", -16); cue(414, "squeak", -14); cue(420, "ting", -12); cue(433, "flap_2", -9); cue(437, "squawk", -9); cue(444, "knock", -15, rate=0.8)
for f in (449, 456, 463, 470): cue(f, "tick", -14, pan=0.3 if f % 2 else -0.3, rate=1.4)
cue(467, "cluck", -13, rate=1.15)
# 5 the butcher
cue(477, "latch", -11, pan=-0.2); cue(497, "knock", -15); cue(514, "tick", -16); cue(530, "whoosh", -17); cue(536, "coin_0", -11); cue(546, "coin_1", -8, pan=0.2); cue(553, "squish_lo", -14); cue(581, "knock", -14, pan=0.1, rate=1.2); cue(566, "squish", -16, rate=0.8); cue(586, "squish_lo", -12, pan=0.1); cue(597, "slide", -13); cue(602, "splat", -13, rate=1.2); cue(606, "shine", -11); cue(621, "plip", -15, rate=0.8); cue(634, "plip", -16, rate=0.9)
# 6 boil, soak, scrape
cue(654, "boil", -11, pan=-0.3); cue(661, "splash_s", -12, pan=-0.3); cue(664, "hiss", -10, pan=-0.3); cue(667, "ting", -13); cue(681, "whoosh", -14); cue(688, "splash", -7); cue(694, "snore", -10, pan=-0.1); cue(698, "tick", -14); cue(703, "tick", -14, rate=0.8); cue(708, "tick", -14); cue(715, "squeak", -13); cue(718, "splash_s", -11)
for f in (728, 736): cue(f, "scrape", -9, pan=0.1)
cue(731, "splat", -14, rate=1.3); cue(739, "splat", -13, rate=1.1); cue(745, "ting", -14)
# 7-8 the press
cue(752, "whoosh", -16); cue(773, "knock", -8, pan=0.1); cue(783, "creak", -9); cue(802, "slam", -1.5); cue(804, "jars", -10, pan=0.2); cue(806, "pop", -10, pan=0.1); cue(817, "squish", -12, pan=0.1); cue(822, "creak", -12, rate=1.3); cue(833, "slam", -1.5, rate=1.05); cue(835, "jars", -10, pan=0.2, rate=1.1); cue(837, "pop", -10, pan=0.2, rate=1.1); cue(848, "squish", -12, pan=0.2, rate=1.1)
for i, f in enumerate(range(859, 888, 7)): cue(f, "slam_s", -8 - i, pan=0.2, rate=1 + 0.05 * i)
cue(857, "cascade", -5); cue(862, "whoosh_big", -11); cue(889, "splash", -6); cue(893, "whoosh_big", -11, rate=1.2); cue(902, "bell", -11, rate=1.5)
for i, f in enumerate((912, 918, 925, 933, 941)): cue(f, "splash_s", -15, pan=0.3 * (-1) ** i, rate=1.2 - 0.05 * i)
cue(921, "pop", -15); cue(946, "plip", -14)
# 9 fifteen, twenty
cue(953, "pop", -14); cue(966, "chalk", -14, pan=0.3); cue(986, "coin_0", -8, pan=0.1); cue(993, "coin_2", -8, pan=0.1); cue(1000, "coin_3", -8, pan=0.1); cue(1004, "squish", -14, pan=-0.4); cue(1017, "whoosh", -12); cue(1024, "knock", -11, pan=-0.3); cue(1028, "squeak", -14, pan=0.3)
for i, f in enumerate((1036, 1042, 1048, 1054)): cue(f, f"coin_{i}", -8, pan=0.2, rate=0.94 + 0.04 * i)
cue(1056, "knock", -12, pan=0.4, rate=0.8)
# 10-12 the cooks, the loupe, the truth
for i, f in enumerate(range(1066, 1170, 13)): cue(f, "plip", -16, pan=0.3 * (-1) ** i, rate=1.2 + 0.1 * (i % 3))
cue(1083, "squish", -15, pan=-0.2); cue(1112, "cloth", -19); cue(1134, "squish", -13, pan=-0.3); cue(1160, "whoosh", -16)
for i in range(7): cue(1172 + i * 7, "fork_0", -13, pan=-0.4 + 0.13 * i, rate=1.0)
cue(1218, "whoosh", -16); cue(1236, "cluck", -15, pan=-0.3); cue(1244, "cloth", -17); cue(1255, "ting", -10); cue(1264, "shine", -14, rate=0.8); cue(1276, "tick", -15); cue(1282, "slide", -14, rate=0.7); cue(1290, "squeak", -14, rate=0.7); cue(1304, "pop", -12, rate=0.7); cue(1312, "whoosh", -15)
cue(1321, "cluck", -10); cue(1335, "ting", -12); cue(1357, "flap_0", -12); cue(1362, "cluck", -11, rate=1.1); cue(1372, "ting", -12, rate=1.12); cue(1388, "whoosh", -15); cue(1400, "whoosh", -11, rate=1.3); cue(1404, "ting", -11, rate=1.3); cue(1411, "pop", -8, rate=0.6); cue(1413, "slide", -13); cue(1421, "squawk", -13, pan=-0.3)
# 13-14 no shame
cue(1430, "knock", -12); cue(1438, "tick", -15); cue(1447, "whoosh", -11); cue(1450, "pop", -12); cue(1462, "splat", -15, pan=-0.3); cue(1478, "tick", -16); cue(1459, "splat", -15, pan=0.3, rate=1.2); cue(1496, "squish", -11, pan=0.2); cue(1499, "ting", -13); cue(1541, "whoosh", -13); cue(1521, "pop", -15); cue(1541, "shine", -8); cue(1544, "whoosh_big", -14); cue(1563, "whoosh", -14, rate=0.8)
cue(1578, "cluck", -11, pan=-0.2); cue(1586, "cluck", -14, pan=0.2, rate=1.2); cue(1596, "squeak", -12, rate=0.8); cue(1600, "squawk", -11); cue(1613, "squeak", -14, rate=0.7)
for i, (f, p) in enumerate(((1625, 0.0), (1641, -0.3), (1651, 0.3))): cue(f, "slide_down", -13, pan=p, rate=1.1); cue(f + 7, "slam_s", -5, pan=p, rate=0.8 + 0.08 * i); cue(f + 8, "flap_1", -12, pan=p)
# 15 the empty pedestal
cue(1671, "crickets", -13); cue(1690, "tick", -16); cue(1703, "whoosh", -18, rate=0.8); cue(1718, "cloth", -18); cue(1724, "flap_2", -11, pan=0.4); cue(1735, "flap_1", -10, pan=0.2); cue(1743, "coo", -9, pan=0.2); cue(1755, "coo", -12, pan=0.2, rate=1.1); cue(1760, "crickets", -11)
# 16 the statue
cue(1768, "whoosh_big", -13); cue(1773, "flap_2", -11, pan=0.3); cue(1778, "flap_2", -11, pan=0.1); cue(1782, "cloth", -8, pan=0.2); cue(1786, "shine", -8, pan=0.2); cue(1788, "jelly", -9, pan=0.2); cue(1801, "bark_0", -11, pan=0.1)
for i, f in enumerate((1808, 1816, 1824)): cue(f, "squish", -9, pan=0.15, rate=1.1 + 0.05 * i); cue(f + 2, "jelly", -13, pan=0.2)
cue(1812, "pant", -14, max=1.0); cue(1838, "whoosh", -14); cue(1842, "flap_0", -15, pan=0.2)
C = [c for c in C if c["db"] > -14.5 or c["f"] < 2]  # ~2.5 per second: the faintest details go
C.sort(key=lambda c: c["f"]); json.dump(C, open(os.path.join(HERE, "cues.json"), "w"), indent=0); print(len(C), "cues,", len(C) / (FR / 30), "per second;", len(os.listdir(OUT)), "sounds")
missing = {c["file"] for c in C if not os.path.exists(os.path.join(HERE, c["file"]))}; print("missing:", missing)

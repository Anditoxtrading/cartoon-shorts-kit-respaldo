"""pajaro_pintado · SOUND: cuts the CC0 recordings, makes what is missing, writes the music bed and cues.json.
    python -I shorts/pajaro_pintado/audio/make_sound.py          (from the working folder)
Every cue is a frame of the animation (acting.ts / extras.ts / PajaroPintado.tsx). Recordings: only CC0 ones, listed in SOURCES.md.
"""
import json, os, subprocess, sys
import numpy as np
from scipy import signal
from scipy.io import wavfile
SR = 48000; HERE = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.join(HERE, "sfx"); os.makedirs(OUT, exist_ok=True)
LIB = r"C:\cartoon-kit\sfx_library"; rng = np.random.default_rng(11)
t_ = lambda d: np.arange(int(d * SR)) / SR
flt = lambda x, f, kind, o=2: signal.sosfilt(signal.butter(o, f, btype=kind, fs=SR, output="sos"), x)
noise = lambda d: rng.standard_normal(int(d * SR))
def env(d, a, r): t = t_(d); return np.minimum(1, t / a) * np.exp(-np.maximum(0, t - a) / r)
def save(name, x, a=0.002, b=0.02):
    x = np.asarray(x, float); ia, ib = int(a * SR), int(b * SR); x[:ia] *= np.linspace(0, 1, ia); x[-ib:] *= np.linspace(1, 0, ib); x = x / (np.abs(x).max() or 1) * 0.85
    wavfile.write(os.path.join(OUT, name + ".wav"), SR, (x * 32767).astype(np.int16))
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
x = rec(r"caballo\121990_coinbag_wav_by_tomf.mp3"); save("coinbag", x)
for k, h in enumerate(hits(rec(r"caballo\348770_coins_in_can_wav_by_taure.mp3"), 4, 0.5)): save(f"coincan_{k}", h)
save("splash", rec(r"caballo\442773_big_water_splash_by_qubodup.mp3")[:int(1.3 * SR)], b=0.4)
x = rec(r"caballo\194905_quill_pen_writing_on_hard_paper_various_.mp3"); a = int(2 * SR); x = x[a:a + int(6 * SR)]; x = np.interp(np.arange(0, len(x), 0.62), np.arange(len(x)), x); save("brush", flt(x, [250, 5200], "bandpass")[:int(5 * SR)])
x = rec(r"pelucas\725605_people_ambience_in_the_old_town_by_white.mp3")[int(60 * SR):int(125 * SR)]; save("town", flt(x, [150, 6500], "bandpass"), a=0.3, b=0.3)

# ---------------------------------------------------------------- made here (nothing that sounds like a voice)
def chirp(f0, f1, d, wob=0): t = t_(d); f = f0 + (f1 - f0) * (t / d) + wob * np.sin(2 * np.pi * 28 * t); return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * t / d) ** 0.7
gap = lambda d: np.zeros(int(d * SR))
save("tweet_a", np.concatenate([chirp(3300, 4400, 0.07), gap(0.03), chirp(4300, 3500, 0.09)])); save("tweet_b", np.concatenate([chirp(2900, 3900, 0.06), gap(0.02), chirp(3900, 3000, 0.06), gap(0.02), chirp(3000, 4600, 0.1)]))
save("trill", np.concatenate([np.concatenate([chirp(3600 + 250 * (i % 3), 4400, 0.045), gap(0.02)]) for i in range(9)]))
save("coo", chirp(430, 360, 0.32, 14)); save("cluck", np.concatenate([np.concatenate([flt(noise(0.05), [700, 1900], "bandpass") * env(0.05, 0.003, 0.015) + 0.6 * chirp(950, 620, 0.05), gap(0.07)]) for _ in range(3)]))
g = np.concatenate([chirp(900 - 22 * i, 620 - 18 * i, 0.045) + 0.3 * flt(noise(0.045), [900, 2400], "bandpass") for i in range(14)]); save("gobble", g)
for k in range(3): save(f"flap_{k}", np.concatenate([np.concatenate([flt(noise(0.06), [260 + 60 * k, 2600], "bandpass") * env(0.06, 0.012, 0.02), gap(0.025)]) for _ in range(3 + k)]))
t = t_(1.1); save("snore", np.concatenate([flt(noise(0.55), [120, 420], "bandpass") * (0.5 + 0.5 * signal.sawtooth(2 * np.pi * 27 * t_(0.55))) * np.hanning(int(0.55 * SR)), gap(0.06), 0.25 * chirp(1500, 900, 0.45, 30)]))
def ping(fs, d, r): t = t_(d); return sum(np.sin(2 * np.pi * f * t) * np.exp(-t / (r / (1 + 0.5 * i))) / (1 + i) for i, f in enumerate(fs))
for k in range(3): save(f"cup_{k}", ping([2100 * (1 + 0.06 * k), 3480, 5230, 7110], 0.5, 0.09) + 0.8 * flt(noise(0.5), 1800, "lowpass") * env(0.5, 0.001, 0.012))
save("ting", ping([2637, 5274, 7910], 1.0, 0.28)); save("cage", ping([1410, 2230, 3710, 4890], 0.8, 0.12) + 0.4 * ping([1690, 2990], 0.8, 0.07))
save("slide", chirp(520, 1500, 0.38)); save("slide_down", chirp(1500, 380, 0.45)); save("fan", flt(noise(0.5), [400, 5200], "bandpass") * np.minimum(1, t_(0.5) / 0.3) ** 2 * np.exp(-np.maximum(0, t_(0.5) - 0.3) / 0.06) + 0.35 * sum(np.roll(env(0.5, 0.001, 0.006) * flt(noise(0.5), [900, 4000], "bandpass") * 4, int(0.022 * SR * i)) for i in range(13)))
save("splat", flt(noise(0.35), [180, 1900], "bandpass") * env(0.35, 0.004, 0.05) + 0.7 * chirp(300, 80, 0.35) * env(0.35, 0.002, 0.07)); save("plip", chirp(700, 1700, 0.09)); save("pop", chirp(380, 900, 0.07)); save("tick", flt(noise(0.05), [1500, 5500], "bandpass") * env(0.05, 0.0005, 0.006))
save("broom", np.concatenate([flt(noise(0.3), [300, 2500], "bandpass") * env(0.3, 0.001, 0.02) + ping([310, 620, 1180], 0.3, 0.05)])); save("squeak", chirp(1900, 2500, 0.1, 60)); save("whoosh", flt(noise(0.45), [300, 2200], "bandpass") * np.hanning(int(0.45 * SR)) ** 1.5)
t = t_(3.2); th = flt(noise(3.2), 160, "lowpass", 3) * np.exp(-t / 0.9) * (1 + 0.6 * np.sin(2 * np.pi * 3.1 * t)); cr = flt(noise(3.2), [300, 5000], "bandpass") * np.exp(-t / 0.07) * 0.35; save("thunder", th / np.abs(th).max() + cr / np.abs(cr).max() * 0.6, b=0.6)
n = int(7.4 * SR); r = flt(noise(7.4), [900, 9000], "bandpass") * 0.4 + flt(noise(7.4), [200, 900], "bandpass") * 0.35
for _ in range(900): i = rng.integers(0, n - 800); q = chirp(rng.uniform(900, 2600), rng.uniform(1500, 3600), 0.012); r[i:i + len(q)] += q * rng.uniform(0.2, 1.0)
save("rain", r, a=0.15, b=1.2)
w = flt(noise(3.6), [250, 1400], "bandpass") * (0.7 + 0.3 * np.sin(2 * np.pi * 5.3 * t_(3.6)))
for _ in range(60): i = rng.integers(0, len(w) - 6000); q = chirp(rng.uniform(300, 700), rng.uniform(500, 1100), 0.06); w[i:i + len(q)] += 1.5 * q * rng.uniform(0.3, 1)
save("river", w, a=0.3, b=0.6)
for k in range(2): save(f"step_{k}", flt(noise(0.12), [120, 900], "bandpass") * env(0.12, 0.002, 0.02) + 0.5 * ping([170 + 20 * k], 0.12, 0.03))

# ---------------------------------------------------------------- the music: a small pizzicato music-hall waltz-polka, one mood per scene
FR = 1748; L = FR / 30; N = int(L * SR); mus = np.zeros(N); cache = {}
hz = lambda m: 440 * 2 ** ((m - 69) / 12)
def pluck(m, d, bright):
    k = (m, round(d, 2), bright)
    if k not in cache:
        p = max(2, int(SR / hz(m))); M = int(d * SR); ex = np.zeros(M); ex[:p] = rng.uniform(-1, 1, p); a = np.zeros(p + 2); a[0] = 1; a[p] = -0.5 * 0.994; a[p + 1] = -0.5 * 0.994; x = signal.lfilter([1], a, ex); x = flt(x, bright, "lowpass", 1); cache[k] = x / np.abs(x).max() * np.exp(-t_(d) / (d * 0.4)) * np.minimum(1, (d - t_(d)) / 0.02)
    return cache[k]
def reed(m, d): t = t_(d); f = hz(m) * (1 + 0.004 * np.sin(2 * np.pi * 5.5 * t)); ph = 2 * np.pi * np.cumsum(f) / SR; return (np.sin(ph) + 0.33 * np.sin(3 * ph) + 0.14 * np.sin(5 * ph)) * np.minimum(1, t / 0.02) * np.minimum(1, (d - t) / 0.05) * 0.5
def put(x, s, g): i = int(s * SR); e = min(N, i + len(x)); mus[max(0, i):e] += g * x[:max(0, e - i)] if i < N else 0
MAJ = [(60, (0, 4, 7)), (67, (0, 4, 7)), (60, (0, 4, 7)), (65, (0, 4, 7)), (60, (0, 4, 7)), (62, (0, 3, 7)), (67, (0, 4, 10)), (60, (0, 4, 7))]
MIN = [(57, (0, 3, 7)), (64, (0, 4, 10)), (57, (0, 3, 7)), (62, (0, 3, 7))]
TUNE = [7, 4, 7, 12, 11, 9, 7, None, 5, 4, 2, 4, 7, 4, 0, None]
SCENES = [(0, "walk"), (425, "sly"), (607, "sleep"), (784, "sly"), (860, "gallop"), (1074, "sly"), (1223, "gallop"), (1431, "stop"), (1448, "walk"), (1476, "storm"), (1654, "walk"), (FR, "")]
BEAT = {"walk": 0.27, "sly": 0.3, "sleep": 0.46, "gallop": 0.205, "storm": 0.235, "stop": 1}
for (f0, mood), (f1, _) in zip(SCENES, SCENES[1:]):
    s, e, b = f0 / 30, f1 / 30, BEAT[mood]; k = 0
    if mood == "stop": continue
    nb = max(1, round((e - s) / b)); b = (e - s) / nb; ch = MIN if mood == "storm" else MAJ
    while k < nb:
        root, tri = ch[(k // 4) % len(ch)]; at = s + k * b; oct_ = -24
        if k % 2 == 0: put(pluck(root + oct_ + (7 if k % 4 == 2 else 0), 0.7, 1800), at, 0.95)
        elif mood != "sleep":
            for q in tri: put(pluck(root + q, 0.35, 3800), at, 0.3)
        n = TUNE[k % 16]
        if n is not None and mood in ("walk", "gallop"): put(pluck(72 + n, 0.5, 5200), at, 0.42)
        if n is not None and mood == "sly" and k % 2 == 0: put(reed(60 + n, b * 1.5), at, 0.16)
        if mood == "sleep" and k % 2 == 0: put(reed(55 + (TUNE[(k // 2) % 16] or 0), b * 1.8), at, 0.13)
        if mood == "storm": put(pluck(root + 12 + tri[k % 3], 0.3, 4200), at, 0.4)
        k += 1
wavfile.write(os.path.join(HERE, "music_bed.wav"), SR, (mus / np.abs(mus).max() * 0.8 * 32767).astype(np.int16))

# ---------------------------------------------------------------- the cues
C = []
def cue(f, name, db, **k): C.append({"f": f, "file": f"sfx/{name}.wav", "db": db, **k})
cue(0, "brush", -13, max=1.1); cue(2, "tweet_a", -15, pan=0.2); cue(31, "coin_0", -11, pan=-0.2); cue(54, "whoosh", -17); cue(58, "cage", -14, pan=0.3); cue(76, "tick", -20)
cue(98, "pop", -15, pan=-0.2); cue(107, "whoosh", -16); cue(116, "broom", -11, pan=0.2); cue(104, "flap_1", -15, pan=-0.3); cue(146, "pop", -16); cue(168, "whoosh", -16, rate=0.85); cue(184, "tick", -18)
cue(191, "whoosh", -15, rate=0.75); cue(228, "trill", -14, pan=0.1); cue(256, "ting", -13); cue(277, "pop", -14); cue(262, "slide", -17); cue(302, "tick", -17)
cue(331, "ting", -13, pan=0.1); cue(361, "whoosh", -17); cue(369, "brush", -10, max=1.3); cue(371, "squeak", -15); cue(387, "squeak", -16, rate=1.1); cue(411, "tweet_b", -12, pan=0.1)
cue(448, "tick", -16); cue(470, "slide", -15, rate=0.8); cue(493, "slide_down", -15, rate=0.85); cue(541, "tick", -17); cue(563, "whoosh", -18); cue(580, "coin_1", -8, pan=-0.1)
for i, f in enumerate(range(612, 700, 11)): cue(f, "tick", -17 if i % 2 else -15, rate=1.0 if i % 2 else 0.8)
cue(655, "ting", -16, rate=0.5); cue(706, "slide_down", -15, rate=0.8); cue(711, "cage", -11); cue(713, "snore", -9); cue(747, "snore", -9.5, rate=0.95); cue(754, "pop", -12); cue(756, "cage", -16, rate=1.3)
for f in (790, 797, 803, 815, 822): cue(f, "tick", -14, rate=0.7)
for i, f in enumerate((831, 842, 852)): cue(f, f"step_{i % 2}", -12)
cue(840, "coin_2", -11); cue(854, "coin_3", -10);
cue(874, "whoosh", -15); cue(880, "ting", -15); cue(896, "brush", -11, max=0.9, rate=1.2); cue(899, "coo", -11, pan=0.2); cue(927, "splat", -9); cue(934, "cluck", -10, pan=0.2); cue(936, "brush", -13, max=0.5, rate=1.3); cue(951, "splat", -9, rate=0.9); cue(958, "brush", -12, max=0.8, rate=1.3); cue(964, "gobble", -11, pan=0.2)
cue(979, "fan", -7, pan=0.1); cue(988, "whoosh", -11, rate=0.7); cue(994, "ting", -12); cue(1004, "pop", -13); cue(1012, "whoosh", -15)
for i in range(9): cue(1030 + i * 5, f"coin_{i % 6}" if i % 3 else "coincan_0", -13, pan=0.25 * (-1) ** i)
cue(1066, "coinbag", -12); cue(1074, "pop", -15); cue(1087, "coo", -15, rate=1.4); cue(1112, "tweet_a", -15, pan=0.3); cue(1150, "whoosh", -18); cue(1186, "ting", -14); cue(1196, "trill", -14)
cue(1228, "tweet_b", -15, pan=0.2)
for f in (1247, 1254, 1261, 1268): cue(f, "tick", -11, rate=0.9); cue(f + 2, "tick", -14, rate=1.2)
cue(1276, "slide", -12, rate=1.2); cue(1279, "flap_2", -11); cue(1290, "flap_1", -12); cue(1302, "flap_2", -13); cue(1298, "cup_0", -9, pan=0.1); cue(1304, "cup_1", -9, pan=0.2); cue(1312, "cup_2", -8, pan=0.3); cue(1318, "flap_2", -13)
for i, f in enumerate(range(1331, 1430, 12)): cue(f, "flap_0", -14, pan=0.3 * (-1) ** i); cue(f + 5, "tweet_a" if i % 2 else "tweet_b", -16, pan=-0.3 * (-1) ** i, rate=1.1)
cue(1428, "coin_4", -8)
for i in range(4): cue(1433 + i * 2, "step_0", -11, rate=0.9 - 0.06 * i, pan=-0.2 + 0.15 * i)
cue(1438, "slide_down", -15); cue(1461, "plip", -8); cue(1493, "thunder", -5); cue(1495, "rain", -15); cue(1535, "river", -13)
for i, f in enumerate(range(1580, 1650, 14)): cue(f, f"flap_{i % 3}", -14, pan=0.35 * (-1) ** i)
cue(1577, "splash", -13); cue(1654, "pop", -15); cue(1658, "brush", -15, max=1.5); cue(1686, "tweet_a", -15, pan=0.2); cue(1718, "whoosh", -17, rate=0.8); cue(1728, "tweet_b", -15, pan=0.2); cue(1736, "brush", -16, max=0.4)
C.sort(key=lambda c: c["f"]); json.dump(C, open(os.path.join(HERE, "cues.json"), "w"), indent=0); print(len(C), "cues,", len(os.listdir(OUT)), "sounds")

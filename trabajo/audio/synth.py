"""Sound without recordings: building blocks, 50 ready effects and a small band, all synthesised (no licences, nothing that sounds like a voice).

    python audio/synth.py shorts/<name>/audio/sfx            writes every effect as <effect>.wav (48 kHz mono): listen, keep what fits

In the short's own make_sound.py (one file per short, cues in FRAMES taken from the animation code):
    import sys; sys.path.insert(0, "audio"); import synth as S
    S.effects("shorts/<name>/audio/sfx");  S.ambience("shorts/<name>/audio/ambience.wav", seconds)
    S.band_bed("shorts/<name>/audio/music_bed.wav", seconds, PARTS, TUNE, BASS)
    cues = S.Cues(); cues.add(36, "shot", 0); cues.many((66, 76), "zip_1", -8); cues.save("shorts/<name>/audio/cues.json", frames)
then mix with audio/sound.py. Real CC0 recordings are still better for a cannon, a bell or birds: use them when there are any.
Write a NEW tune for every short (TUNE, BASS, tempo, instruments): the same music twice sounds like the same video.
"""
import json, os, sys
import numpy as np
from scipy import signal
from scipy.io import wavfile
SR = 48000; OUT = "."; rng = np.random.default_rng(1643)
t_ = lambda d: np.arange(int(d * SR)) / SR
def flt(x, f, kind, o=2): return signal.sosfilt(signal.butter(o, f, btype=kind, fs=SR, output="sos"), x)
noise = lambda d: rng.standard_normal(int(d * SR)); gap = lambda d: np.zeros(int(d * SR)); pad = lambda x, n: np.concatenate([x, np.zeros(max(0, n - len(x)))])[:n]
def env(d, a, r): t = t_(d); return np.minimum(1, t / a) * np.exp(-np.maximum(0, t - a) / r)
def save(name, x, a=0.002, b=0.02, folder=None):
    x = np.array(x, float); ia, ib = int(a * SR), int(b * SR); x[:ia] *= np.linspace(0, 1, ia); x[-ib:] *= np.linspace(1, 0, ib); x = x / (np.abs(x).max() or 1) * 0.85; wavfile.write(os.path.join(folder or OUT, name + ".wav"), SR, (x * 32767).astype(np.int16))
def chirp(f0, f1, d, wob=0, w=28): t = t_(d); f = f0 + (f1 - f0) * (t / d) + wob * np.sin(2 * np.pi * w * t); return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * t / d) ** 0.7
def ping(fs, d, r): t = t_(d); return sum(np.sin(2 * np.pi * f * t) * np.exp(-t / (r / (1 + 0.5 * i))) / (1 + i) for i, f in enumerate(fs))
def band(d, lo, hi): return flt(noise(d), [lo, hi], "bandpass")
def over(*xs): n = max(len(x) for _, x in xs); n = max(n, max(int(s * SR) + len(x) for s, x in xs)); y = np.zeros(n); [y.__setitem__(slice(int(s * SR), int(s * SR) + len(x)), y[int(s * SR):int(s * SR) + len(x)] + x) for s, x in xs]; return y
def sweepn(d, f0, f1, q=0.7, p=1.4, peak=0.5):
    """a pass of air whose colour slides from f0 to f1"""
    n = int(d * SR); x = noise(d); y = np.zeros(n); H = 1024; w = np.hanning(2 * H)
    for i in range(0, n - 2 * H, H): f = f0 * (f1 / f0) ** (i / n); y[i:i + 2 * H] += flt(x[i:i + 2 * H], [f * (1 - q / 2), min(20000, f * (1 + q / 2))], "bandpass") * w
    t = t_(d) / d; return y * np.minimum(t / peak, (1 - t) / (1 - peak)).clip(0) ** p


def effects(folder):
    """writes all the effects to `folder`; returns their names"""
    global OUT
    OUT = folder; os.makedirs(folder, exist_ok=True)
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
    return sorted(f[:-4] for f in os.listdir(folder) if f.endswith(".wav"))


def ambience(path, seconds, birds=34, wind=0.05):
    """open air: wind that swells in whole turns (so it loops) and a few birds"""
    N = int(seconds * SR); T = np.arange(N) / SR; w = band(seconds + 0.1, 180, 900)[:N]; y = w / w.std() * (0.6 + 0.4 * np.sin(2 * np.pi * max(1, round(seconds / 9)) / seconds * T)) * wind
    for _ in range(birds):
        i = rng.integers(0, max(1, N - SR)); f = rng.uniform(2600, 4600); q = np.concatenate([np.concatenate([chirp(f, f * rng.uniform(0.8, 1.25), 0.06), gap(0.05)]) for _ in range(rng.integers(2, 5))]); n = min(len(q), N - i); y[i:i + n] += q[:n] * rng.uniform(0.01, 0.035)
    folder, name = os.path.split(path); save(name[:-4], y, a=0.02, b=0.02, folder=folder or ".")


# ---------------------------------------------------------------- the band: lute, recorder, tabor, rim
_cache = {}
def hz(m): return 440 * 2 ** ((m - 69) / 12)
def pluck(m, d, bright):
    """a plucked string (Karplus-Strong): midi note, seconds, brightness in Hz"""
    k = (m, round(d, 2), bright)
    if k not in _cache:
        p = max(2, int(SR / hz(m))); M = int(d * SR); ex = np.zeros(M); ex[:p] = rng.uniform(-1, 1, p); a = np.zeros(p + 2); a[0] = 1; a[p] = -0.498; a[p + 1] = -0.498
        x = flt(signal.lfilter([1], a, ex), bright, "lowpass", 1); _cache[k] = x / np.abs(x).max() * np.exp(-t_(d) / (d * 0.42)) * np.minimum(1, (d - t_(d)) / 0.02)
    return _cache[k]
def pipe(m, d):
    """a recorder"""
    t = t_(d); f = hz(m) * (1 + 0.005 * np.sin(2 * np.pi * 5.1 * t) * np.minimum(1, t / 0.2)); ph = 2 * np.pi * np.cumsum(f) / SR
    return (np.sin(ph) + 0.14 * np.sin(2 * ph) + 0.1 * np.sin(3 * ph) + 0.03 * band(d + 0.01, 1800, 6000)[:len(t)]) * np.minimum(1, t / min(0.03, d / 3)) * np.minimum(1, (d - t) / min(0.06, d / 3))


DORIAN = [0, 2, 3, 5, 7, 9, 10]
def band_bed(path, seconds, parts, tune, bass, scale=DORIAN, root=62, fps=30):
    """an original bed that follows the story. parts: [(first frame, mood, seconds of one quaver)], ending with (last frame, "", 0).
    moods: jig, soft, pizz, drums, march, chase, feast, stop (silence: before and after the big hit). tune: bars of 6 scale steps (None = the note holds); bass: one step per bar.
    The quaver is stretched a little so that every part ends on a whole bar exactly at its frame."""
    N = int(seconds * SR); mus = np.zeros(N); deg = lambda n, r: r + 12 * (n // len(scale)) + scale[n % len(scale)]; bar = 0
    tabor = chirp(150, 70, 0.22) * env(0.22, 0.001, 0.05) + 0.3 * band(0.22, 200, 1800) * env(0.22, 0.001, 0.02); rim = band(0.06, 900, 4500) * env(0.06, 0.0005, 0.01)
    def put(x, s, g):
        i = int(s * SR); e = min(N, i + len(x))
        if 0 <= i < N: mus[i:e] += g * x[:e - i]
    for (f0, mood, q), (f1, _, _) in zip(parts, parts[1:]):
        if mood == "stop": continue
        s, e = f0 / fps, f1 / fps; nb = max(1, round((e - s) / (q * 6))); q = (e - s) / nb / 6
        for m in range(nb):
            B, T = deg(bass[bar % len(bass)], root - 24), tune[bar % len(tune)]; bar += 1
            for k in range(6):
                at = s + (m * 6 + k) * q; up = 12 if mood == "feast" else 0
                if k in (0, 3): put(pluck(B if k == 0 else B + 7, 0.8, 2000), at, 0.34 if mood == "soft" else 0.5)
                if mood in ("jig", "chase", "feast", "march", "drums") and k in (0, 3): put(tabor, at, {"chase": 0.42, "drums": 0.5, "march": 0.42}.get(mood, 0.28) * (1 if k == 0 else 0.7))
                if mood in ("chase", "feast", "drums") and k in (2, 5): put(rim, at, 0.12)
                if mood == "chase": put(pluck(B + 12 + (0, 7, 12)[k % 3], 0.3, 3800), at, 0.24)
                n = T[k]
                if n is None or mood == "drums": continue
                L = 1
                while k + L < 6 and T[k + L] is None: L += 1
                put(pluck(deg(n, root) + up, 0.35 + 0.25 * L, 3400 if mood == "soft" else 5200), at, 0.4)
                if mood in ("jig", "chase", "feast", "march", "soft"): put(pipe(deg(n, root) + 12, q * L * 0.92), at, {"soft": 0.1, "march": 0.12}.get(mood, 0.13))
    wavfile.write(path, SR, (mus / (np.abs(mus).max() or 1) * 0.8 * 32767).astype(np.int16))


class Cues:
    """the list for audio/sound.py; frames come from the animation code, never by ear"""
    def __init__(self, folder="sfx"): self.c, self.folder = [], folder
    def add(self, f, name, db, **k): self.c.append({"f": f, "file": f"{self.folder}/{name}.wav", "db": db, **k})
    def many(self, frames, name, db, **k):
        for i, f in enumerate(frames): self.add(f, name, db, **{**k, "rate": k.get("rate", 1) * (1 + 0.06 * (i % 3))})
    def save(self, path, frames, fps=30):
        self.c.sort(key=lambda c: c["f"]); json.dump(self.c, open(path, "w"), indent=0); fs = [0] + [c["f"] for c in self.c] + [frames]; g, at = max((b - a, a) for a, b in zip(fs, fs[1:]))
        missing = {c["file"] for c in self.c if not os.path.exists(os.path.join(os.path.dirname(path), c["file"]))}
        print(f"{len(self.c)} cues, {len(self.c) / (frames / fps):.1f} per second; longest gap {g / fps:.1f} s at f{at}; missing files: {sorted(missing) or 'none'}")


if __name__ == "__main__":
    if len(sys.argv) != 2: sys.exit(__doc__)
    n = effects(sys.argv[1]); print(len(n), "effects:", ", ".join(n))

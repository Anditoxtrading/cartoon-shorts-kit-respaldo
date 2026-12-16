# La lluvia que nadie le pagó · the mix. Voice untouched; effects synthesised on the frames of the animation code
# (pistas.json comes from pistas.ts; the action frames are the constants of actuacion.ts); a very quiet original bed.
#   python shorts/torre_de_lluvia/mezcla.py   ->  shorts/torre_de_lluvia/audio/mix.wav, cues.json
from pathlib import Path
import sys, json
import numpy as np
from scipy import signal
sys.path.insert(0, 'audio')
from loudness import read_audio, stereo, true_peak, integrated, write_wav
import synth_sfx as fx
import synth
here = Path(__file__).parent; p = here / 'audio'
T = json.loads((p / 'pistas.json').read_text())
sr = 48000; F = T['N']; N = F * 1600
r = np.random.default_rng(1916)
voice = stereo(read_audio(here / 'voice_es.wav')[0]); voice = np.pad(voice, ((0, 0), (0, max(0, N - voice.shape[1]))))[:, :N]
print('voz', integrated(voice), true_peak(voice), flush=True)
sfx = np.zeros((2, N), dtype=np.float32); bed = np.zeros_like(sfx); cues = []
def per_sample(track):  # one value per frame -> one per sample, smoothed over 4 frames
    x = np.repeat(np.asarray(track, dtype=np.float32), 1600)[:N]; k = np.ones(6400) / 6400; return np.convolve(x, k, 'same')
def lay(dest, f, x, k, pan=0.0):
    i = round(f * 1600)
    if i >= N or len(x) == 0: return
    x = x[:N - i]; dest[:, i:i + len(x)] += np.array([[1 - pan], [1 + pan]]) * x * k
def add(f, name, x, k, pan=0.0):
    x = np.asarray(x, dtype=np.float64); x = x / (np.max(np.abs(x)) + 1e-8); lay(sfx, f, x, k, pan); cues.append([int(f), name])
room, back, rain, storm = (np.asarray(T[k]) for k in ('room', 'back', 'rain', 'storm'))
def indoor(f): return room[int(f) % F] == 1
# ---- beds: wind on the dry hills, rain (muffled behind the council window), the swollen river
t = np.arange(N) / sr
for j in (-1, 1):
    w = fx.bp(r.normal(size=N), 110, 520); lay(bed, 0, w / np.std(w) * (0.0035 + 0.0014 * np.sin(t * 0.9 + j)) * (1 - 0.7 * per_sample(room)), 1, 0.55 * j)
    hiss = fx.bp(r.normal(size=N), 900, 7000); hiss = hiss / np.std(hiss)
    dull = fx.lp(r.normal(size=N), 700); dull = dull / np.std(dull)
    R = per_sample(rain); out = R * (1 - per_sample(room)); inn = R * per_sample(room)
    lay(bed, 0, hiss * 0.020 * out + dull * 0.010 * inn + dull * 0.008 * out, 1, 0.5 * j)
    river = fx.lp(r.normal(size=N), 380); river = river / np.std(river)
    lay(bed, 0, river * 0.012 * per_sample(np.clip(np.asarray(T['flood']) / 2.0, 0, 1)) * (1 - per_sample(room)), 1, 0.3 * j)
for f in range(816, 980, 2):  # the first fat drops on the cracked mud, before the rain closes in
    if r.random() < 0.5 + 0.5 * (f - 816) / 160: add(f + r.uniform(0, 2), 'gota', fx.plip(), 0.03 * (1 - (f - 816) / 300), r.uniform(-0.7, 0.7))
for f in T['FLASHES']:  # thunder a beat after each flash; softer inside the council room
    add(f, 'trueno', fx.boom(2.6) + 0.35 * fx.lp(fx.noise(2.6), 260) * fx.env(int(2.6 * sr), 0.004, 0.7), 0.16 * (0.45 if indoor(f) else 1))
add(770, 'trueno', fx.boom(3.4), 0.12)  # "se puso negro": the first long rumble
# ---- A: the pour into tray 7, pointing at the reservoir
add(56, 'polvo', fx.pour(2.1), 0.05, 0.1); add(118, 'chapa', fx.tick(), 0.05)
for f in (150, 166, 200): add(f, 'aire', fx.whoosh(0.7), 0.045)
for f in range(0, 52, 7): add(f, 'madera', fx.creak(0.25, r.uniform(140, 190)), 0.02, -0.1)
# ---- B: the council room: fan, slap on the table, the pen, the hat
add(262, 'palmada', fx.clap(), 0.07); add(262, 'mesa', fx.thud(), 0.06)
add(279, 'pluma', fx.scrape(1.1), 0.028); add(300, 'pluma', fx.scrape(0.4), 0.024)
add(355, 'sombrero', fx.puff(), 0.03)
fan = fx.bp(r.normal(size=150 * 1600), 70, 240); fan = fan * (1 + 0.4 * np.sin(np.arange(len(fan)) / sr * 2 * np.pi * 3.2))
add(230, 'ventilador', fan, 0.012); add(1669, 'ventilador', fan[:63 * 1600], 0.010)
# ---- C: days before: lying, the spring up, the three blows, the chairman's steps and coins, the time-lapse
for f in range(392, 440, 9): add(f, 'grillo', fx.tick(), 0.012, 0.6)
add(437, 'aire', fx.whoosh(0.4), 0.05)
for f in (449, 460, 470): add(f, 'martillo', fx.thud(True), 0.11); add(f, 'clavo', fx.tick(), 0.06)
for k in range(7): add(446 + k * 10.6, 'paso', fx.step(), 0.035, 0.3)
add(500, 'monedas', sum(synth.ping([r.uniform(2300, 3600)], 0.45, 0.12) for _ in range(5)), 0.03)
add(508, 'aire', fx.whoosh(0.3), 0.03)
add(522, 'lapso', fx.whoosh(0.9), 0.05)
for f in [525, 528, 531, 534, 537, 540]: add(f, 'martillo', fx.thud(), 0.05, r.uniform(-0.3, 0.3))
for f in range(541, 571, 5): add(f, 'chapa', fx.tick(), 0.04, r.uniform(-0.3, 0.3))
for f in (566, 569, 572, 575): add(f, 'alas', fx.puff(), 0.04, 0.35)
for f in range(590, 760, 23): add(f, 'matojo', fx.scrape(0.5), 0.014, -0.4)
add(780, 'aire', fx.whoosh(1.6), 0.05)
add(822, 'paraguas', fx.puff(), 0.05)
add(853, 'trueno', fx.boom(2.2), 0.1); add(856, 'aire', fx.whoosh(0.5), 0.04)  # arms up in the downpour
# ---- G: the riverbed fills at a stroke, things go up onto the roofs
add(877, 'riada', fx.slide(2.4) + fx.lp(fx.noise(2.4), 500), 0.09)
add(911, 'golpe', fx.splash(True), 0.12)
for f, k in ((938, 0.05), (947, 0.06), (956, 0.04)): add(f, 'tejado', fx.thud(), k, 0.2); add(f + 2, 'madera', fx.creak(0.3, 120), 0.03)
# ---- H: stirring the trays, calm in the downpour
for f in np.arange(983, 1110, 12.6): add(f, 'cuchara', fx.scrape(0.18), 0.022, -0.15)
# ---- I: the crowd under umbrellas; the label peels off on "secreto"
for f in range(1146, 1232, 31): add(f, 'paraguas', fx.puff(), 0.02, r.uniform(-0.5, 0.5))
add(1224, 'bote', fx.tick(), 0.04); add(1243, 'etiqueta', fx.scrape(0.65), 0.045)
# ---- J, K: dry again: the taps on the glass, the needle falls; waves on the beach; the town; the tower rises board by board
for f in (1300, 1309, 1318): add(f, 'cristal', fx.tick(), 0.07)
add(1342, 'aguja', fx.creak(0.6, 900, True), 0.025)
for j in range(3):  # the three in the street (stepWalk from 1366 + 4j, 10.6 f a step)
    for f in np.arange(1372 + j * 4, 1477, 10.6): add(f, 'paso', fx.step(), 0.018, (-0.4, 0.1, 0.4)[j])
add(1372, 'aire', fx.whoosh(2.4), 0.03)
for f in range(1480, 1552, 3): add(f, 'martillo', fx.thud(), 0.035, r.uniform(-0.2, 0.2))
for f in range(1477, 1552, 9): add(f, 'tabla', fx.creak(0.2, r.uniform(150, 220)), 0.025)
# ---- L: ten frames of silence, then the water over the whole dam; the bridge floats away
add(1571, 'cascada', fx.boom(4.0) + 0.6 * fx.lp(fx.noise(4.0), 1200), 0.2)
add(1589, 'riada', fx.slide(3.0) + fx.lp(fx.noise(3.0), 600), 0.11)
add(1637, 'puente', fx.creak(1.1, 85), 0.07); add(1643, 'puente', fx.thud(True), 0.09); add(1650, 'puente', fx.creak(1.4, 70), 0.06)
# ---- M, N: the stamp; the lawsuit nailed on the post; the climb back up
add(1698, 'aire', fx.whoosh(0.3), 0.035); add(1710, 'sello', fx.thud(True), 0.14)
for f in (1738, 1748): add(f, 'martillo', fx.thud(True), 0.1); add(f, 'clavo', fx.tick(), 0.05)
for f in np.arange(1740, F, 6.6): add(f, 'peldaño', fx.creak(0.18, r.uniform(150, 200)), 0.022)
# quiet everything at the silence before the cascade (1556-1571)
gap = np.ones(N); i0, i1 = 1556 * 1600, 1571 * 1600; gap[i0:i1] = 0.15; gap = np.convolve(gap, np.ones(800) / 800, 'same')
# ---- the bed: an original little western tune, plucked; it stops for the silence and the big hit
parts = [(0, 'soft', 0.32), (230, 'pizz', 0.27), (380, 'soft', 0.34), (541, 'jig', 0.26), (650, 'pizz', 0.3), (770, 'stop', 0), (816, 'drums', 0.24),
         (983, 'soft', 0.3), (1146, 'march', 0.26), (1281, 'pizz', 0.3), (1556, 'stop', 0), (1590, 'drums', 0.22), (1669, 'pizz', 0.3), (1732, 'soft', 0.32), (F, '', 0)]
tune = [[4, None, 2, 3, None, 1], [0, None, None, 2, None, None], [4, 5, 4, 2, None, 0], [1, None, None, None, None, None]]
synth.band_bed(str(p / 'bed.wav'), N / sr, parts, tune, [0, 3, 4, 0], root=62)
music = stereo(read_audio(p / 'bed.wav')[0])[:, :N]; music = np.pad(music, ((0, 0), (0, N - music.shape[1])))
music *= 10 ** ((-38.5 - integrated(music)) / 20)
sfx *= 10 ** ((-30 - integrated(sfx)) / 20); bed *= 10 ** ((-34 - integrated(bed)) / 20)
sfx = sfx * np.minimum(1, 0.2 / np.maximum(1e-6, np.abs(sfx)))
back_ = (sfx + bed + music) * gap[None, :]
m = voice + back_
m *= 10 ** ((-14.45 - integrated(m)) / 20)
u = np.abs(m); m = np.sign(m) * np.where(u < 0.69, u, 0.69 + 0.131 * np.tanh((u - 0.69) / 0.131))
from scipy.ndimage import maximum_filter1d, uniform_filter1d
over = signal.resample_poly(m, 4, 1, axis=-1); peak = np.max(np.abs(over).reshape(2, -1, 4), axis=(0, 2)); del over
envl = np.minimum(1, 0.795 / np.maximum(maximum_filter1d(peak, 1705), 1e-5)); m *= uniform_filter1d(uniform_filter1d(envl, 741), 741)[None, :]
print('fondo', integrated(back_), 'musica', integrated(music), 'efectos', integrated(sfx), 'ambiente', integrated(bed), 'mezcla', integrated(m), true_peak(m), 'cues', len(cues), flush=True)
assert np.all(np.isfinite(m)) and true_peak(m) < -0.95
write_wav(p / 'mix.wav', m); (p / 'cues.json').write_text(json.dumps(sorted(cues)), encoding='utf8')

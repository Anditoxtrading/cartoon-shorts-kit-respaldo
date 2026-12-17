# Cometa de fuego · the mix. Voice untouched; effects synthesised on the frames of the animation code
# (audio/eventos.json comes from eventos.ts); a very quiet original bed: plucked strings in a pentatonic mode, like a zither.
# No effect sounds like a voice (the roar and the shouts are rumbles and air, never vocal).
#   python shorts/cometa_de_fuego/mezcla.py   ->  shorts/cometa_de_fuego/audio/mix.wav, cues.json
from pathlib import Path
import sys, json
import numpy as np
from scipy import signal
sys.path.insert(0, 'audio')
from loudness import read_audio, stereo, true_peak, integrated, write_wav
import synth_sfx as fx
import synth
here = Path(__file__).parent; p = here / 'audio'
E = json.loads((p / 'eventos.json').read_text()); B, Bt = E['B'], E['beats']
sr = 48000; F = E['N']; N = F * 1600
r = np.random.default_rng(647)
voice = stereo(read_audio(here / 'voice_es.wav')[0]); voice = np.pad(voice, ((0, 0), (0, max(0, N - voice.shape[1]))))[:, :N]
print('voz', integrated(voice), true_peak(voice), flush=True)
sfx = np.zeros((2, N), dtype=np.float32); bed = np.zeros_like(sfx); cues = []
shots = E['shots']
def per_sample(track):
    x = np.repeat(np.asarray(track, dtype=np.float32), 1600)[:N]; k = np.ones(3200) / 3200; return np.convolve(x, k, 'same')
def lay(dest, f, x, k, pan=0.0):
    i = round(f * 1600)
    if i >= N or len(x) == 0: return
    x = x[:N - i]; dest[:, i:i + len(x)] += np.array([[1 - pan], [1 + pan]]) * x * k
def add(f, name, x, k, pan=0.0):
    x = np.asarray(x, dtype=np.float64); x = x / (np.max(np.abs(x)) + 1e-8); lay(sfx, f, x, k, pan); cues.append([int(f), name])
on_shot = lambda *ss: per_sample([s in ss for s in shots])
t = np.arange(N) / sr
def crackle(d, rate=40):
    n = int(d * sr); x = np.zeros(n); idx = r.integers(0, n, int(rate * d)); x[idx] = r.uniform(-1, 1, len(idx)); return fx.bp(x, 1500, 7000) + 0.3 * fx.bp(r.normal(size=n), 200, 900) * 0.2
# ---- beds: winter wind over the plain and the hill; the palace yard has fire crackle from the braziers; dawn at the crater is still air
yard, plain, hill, crater = on_shot('A', 'B', 'G', 'H', 'I', 'J', 'K', 'L', 'S', 'T'), on_shot('C', 'D', 'M', 'P'), on_shot('E', 'F', 'N', 'Q', 'R'), on_shot('O')
for j in (-1, 1):
    wind = fx.bp(r.normal(size=N), 120, 650) * (0.65 + 0.35 * np.sin(2 * np.pi * 0.09 * t + j)); wind = wind / np.std(wind)
    fire = crackle(N / sr, 55); fire = fire / np.std(fire)
    still = fx.bp(r.normal(size=N), 300, 1200); still = still / np.std(still)
    lay(bed, 0, wind * (0.004 * yard + 0.008 * plain + 0.009 * hill) + fire * 0.006 * yard + fire * 0.003 * hill + still * 0.003 * crater, 1, 0.5 * j)
for f in range(30, F, 53):
    if shots[f] in ('E', 'F', 'Q', 'R') and r.random() < 0.5: add(f + r.uniform(0, 10), 'tela', fx.whoosh(0.5), 0.006, r.uniform(-0.7, 0.7))
    if shots[f] in ('O',) and r.random() < 0.6: add(f + r.uniform(0, 10), 'pájaro', fx.chirp(0.06, 3000, 3900), 0.004, r.uniform(-0.8, 0.8))
# ---- footfalls (from the feet in actuacion.ts): snow everywhere
from collections import Counter
per = Counter(); crowdy = Counter(f for f, _, _ in E['steps'])
for f, key, pn in E['steps']:  # the army marches as a texture: at most 3 footfalls per frame, a little softer when many
    if per[f] >= 3: continue
    per[f] += 1; add(f, 'paso', fx.scrape(0.1), 0.011 if crowdy[f] <= 3 else 0.008, 0.6 * pn)
# ---- A, B, S, T: the reel tugged, the line hums in the wind, the queen's finger, the kite flapping
for f in Bt['tug']: add(f, 'carrete', fx.creak(0.35, 300, True), 0.025, 0.2); add(f + 14, 'cuerda', fx.whoosh(0.3), 0.012, -0.2)
for f0 in (0, 1735):
    for k in range(0, 200 if f0 == 0 else 170, 22): add(f0 + k + r.uniform(0, 6), 'cometa', fx.whoosh(0.25), 0.007, -0.3)
add(Bt['twirl'], 'dedo', fx.whoosh(0.2), 0.012, -0.2)
# ---- C: the flight over the snow, the chief points and flicks his hand
add(Bt['point'], 'señala', fx.whoosh(0.25), 0.015); add(Bt['flick'], 'mano', fx.whoosh(0.2), 0.012)
# ---- D: the star falls (a long rising hiss, then the impact: a boom, snow and stone)
add(400, 'estrella', fx.chirp(1.4, 1800, 400), 0.02); add(404, 'estrella', fx.slide(1.3), 0.035)
add(E['impact'], 'impacto', fx.boom(2.2), 0.09); add(E['impact'] + 1, 'piedras', fx.thud(True), 0.06)
for k in range(10): add(E['impact'] + 4 + k * 3 + r.uniform(0, 3), 'piedrita', fx.tick(), 0.012, r.uniform(-0.6, 0.6))
add(E['impact'] + 6, 'humo', fx.drag(2.5), 0.02)
# ---- E, F: the chief's gestures, the rebels' cheer as a crowd rumble (noise, never voices), the camp shakes, the tent falls
add(Bt['raise'], 'brazo', fx.whoosh(0.25), 0.015); add(Bt['slit'], 'tajo', fx.whoosh(0.3), 0.02); add(Bt['wide'], 'brazos', fx.whoosh(0.35), 0.015)
rumble = fx.lp(r.normal(size=int(2.2 * sr)), 260) * fx.env(int(2.2 * sr), 0.15, 0.9); add(Bt['roar'], 'estruendo', rumble, 0.05)
for k in range(8): add(Bt['roar'] + 4 + k * 4 + r.uniform(0, 3), 'lanza', fx.tick(), 0.01, r.uniform(-0.7, 0.7))
add(B['temblo'] + 8, 'temblor', fx.boom(1.6), 0.05); add(E['tentFall'], 'tienda', fx.drag(1.0), 0.03); add(E['tentFall'] + 10, 'tienda', fx.thud(False), 0.04)
# ---- G, H: three spears drop one after the other; the queen goes pale (a low shimmer)
for f, key in E['poleHits']:
    if key.startswith('sp'): add(f, 'lanza', fx.thud(False), 0.05, 0.1); add(f + 1, 'madera', fx.tick(), 0.03)
add(Bt['pale'], 'palidez', fx.shimmer(1.0), 0.012)
# ---- I, J, K: the brazier crackle near; the straw thrown, the oil poured, the kite carried
for k in range(0, 270, 30): add(791 + k + r.uniform(0, 8), 'chispa', fx.pop(True), 0.008, -0.3)
add(Bt['straw'], 'paja', fx.scrape(0.45), 0.03); add(Bt['oil'][0], 'aceite', fx.pour(1.0), 0.03, 0.1); add(Bt['carry'], 'cometa', fx.creak(0.5, 200, True), 0.02, -0.3)
# ---- L: the torch to the straw, the fire catches, the kite climbs, the star blooms and winks
add(Bt['torch'], 'antorcha', fx.whoosh(0.3), 0.02); add(B['ardio'], 'fuego', fx.whoosh(0.8), 0.05); add(B['ardio'] + 2, 'fuego', crackle(2.0, 90), 0.03)
add(1120, 'vuelo', fx.whoosh(2.5), 0.03); add(1124, 'fuego', crackle(2.5, 60), 0.02)
add(Bt['star'], 'estrella', fx.shimmer(1.5), 0.03); add(Bt['wink'], 'guiño', fx.chirp(0.12, 2600, 3400), 0.012)
# ---- M, N: the messengers run with pennants; at the rebel gate they shout (two short air bursts, not voices); the rebels doubt
add(Bt['run'], 'banderines', fx.whoosh(0.5), 0.015)
for f in Bt['shout']: add(f, 'grito', fx.whoosh(0.4), 0.018)
# ---- O: at the crater the general draws his sword; the incense; the horse vanishes into smoke (a soft gong-like shimmer)
add(Bt['sword'], 'espada', fx.chirp(0.5, 3600, 5200), 0.02); add(Bt['sword'] + 2, 'espada', fx.scrape(0.3), 0.015)
add(Bt['incense'], 'incienso', fx.drag(3.0), 0.015); add(E['fadeHorse'], 'humo', fx.shimmer(1.6), 0.02)
# ---- P, Q, R: the gate doors swing; the charge (drum rumble); the banners dropped; the chief wrapped up
add(E['doorsStart'], 'puertas', fx.creak(1.6, 90), 0.06); add(E['doorsStart'] + 30, 'puertas', fx.thud(True), 0.05)
for k in range(10): add(Bt['charge'] + k * 7, 'carga', fx.thud(False), 0.02, r.uniform(-0.4, 0.4))
n_ = int(2.4 * sr); march = fx.lp(r.normal(size=n_), 170) * np.minimum(1, np.arange(n_) / (0.3 * sr)) * np.exp(-np.maximum(0, np.arange(n_) - 1.6 * sr) / (0.4 * sr)); add(Bt['charge'] - 2, 'ejército', march, 0.05)
for k in range(16): add(1600 + k * 4 + r.uniform(0, 2), 'tropa', fx.thud(False), 0.012, r.uniform(-0.6, 0.6))
for k in range(4): add(B['huyeron'] + k * 2, 'bandera', fx.thud(False), 0.03, r.uniform(-0.5, 0.5))
add(Bt['hands'], 'manos', fx.whoosh(0.3), 0.012); add(E['wrapAt'], 'envuelto', fx.scrape(0.6), 0.03); add(E['wrapAt'] + 18, 'mareo', fx.chirp(0.6, 900, 500), 0.008)
add(Bt['cower'], 'miedo', fx.whoosh(0.3), 0.012)
# ---- cuts: a soft air at each place change; the flights: a long soft rush under each one
for c in E['cuts'][1:]: add(c, 'aire', fx.whoosh(0.35), 0.01)
for a, b in E['flights']:
    if b - a >= 30: add(a + 4, 'vuelo', fx.whoosh(min(2.5, (b - a) / 30 * 0.6)), 0.014)
# ---- the bed: an original little tune, plucked in a pentatonic mode (zither-like); silence for the falling star and for the fire catching
PENT = [0, 2, 4, 7, 9]
parts = [(0, 'soft', 0.34), (209, 'pizz', 0.3), (392, 'stop', 0), (493, 'march', 0.3), (703, 'soft', 0.36), (862, 'pizz', 0.3), (1090, 'stop', 0), (1136, 'soft', 0.32),
         (1205, 'jig', 0.26), (1382, 'soft', 0.36), (1521, 'chase', 0.24), (1678, 'soft', 0.34), (1735, 'pizz', 0.3), (F, '', 0)]
tune = [[4, None, 3, 2, None, 1], [2, None, 1, 0, None, None], [3, 4, 3, 1, 2, None], [0, None, None, 1, 0, None]]
synth.band_bed(str(p / 'bed.wav'), N / sr, parts, tune, [0, 3, 2, 0], scale=PENT, root=62)
music = stereo(read_audio(p / 'bed.wav')[0])[:, :N]; music = np.pad(music, ((0, 0), (0, N - music.shape[1])))
music *= 10 ** ((-38.5 - integrated(music)) / 20)
sfx *= 10 ** ((-30 - integrated(sfx)) / 20); bed *= 10 ** ((-36 - integrated(bed)) / 20)
sfx = sfx * np.minimum(1, 0.2 / np.maximum(1e-6, np.abs(sfx)))
back_ = sfx + bed + music
duck = np.ones(N)
for fc, g in json.loads((p / 'duck.json').read_text()) if (p / 'duck.json').exists() else []:
    i0, i1 = int((fc - 18) * 1600), int((fc + 18) * 1600); duck[max(0, i0):i1] = g
duck = np.convolve(duck, np.ones(4800) / 4800, 'same'); back_ = back_ * duck[None, :]
m = voice + back_
m *= 10 ** ((-14.45 - integrated(m)) / 20)
u = np.abs(m); m = np.sign(m) * np.where(u < 0.69, u, 0.69 + 0.131 * np.tanh((u - 0.69) / 0.131))
from scipy.ndimage import maximum_filter1d, uniform_filter1d
over = signal.resample_poly(m, 4, 1, axis=-1); peak = np.max(np.abs(over).reshape(2, -1, 4), axis=(0, 2)); del over
envl = np.minimum(1, 0.795 / np.maximum(maximum_filter1d(peak, 1705), 1e-5)); m *= uniform_filter1d(uniform_filter1d(envl, 741), 741)[None, :]
print('fondo', integrated(back_), 'musica', integrated(music), 'efectos', integrated(sfx), 'ambiente', integrated(bed), 'mezcla', integrated(m), true_peak(m), 'cues', len(cues), flush=True)
assert np.all(np.isfinite(m)) and true_peak(m) < -0.95
write_wav(p / 'mix.wav', m); (p / 'cues.json').write_text(json.dumps(sorted(cues)), encoding='utf8')

# El agua del Ganges · the mix. Voice untouched; effects synthesised on the frames of the animation code
# (audio/eventos.json comes from eventos.ts); a very quiet original bed: plucked strings in a raga-like mode (Bhairav), sparse.
# No effect sounds like a voice (the London crowd is a low rumble of noise and applause-like patter, never voices).
#   python shorts/agua_del_ganges/mezcla.py   ->  shorts/agua_del_ganges/audio/mix.wav, cues.json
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
r = np.random.default_rng(1902)
voice = stereo(read_audio(here / 'voice_es.wav')[0]); voice = np.pad(voice, ((0, 0), (0, max(0, N - voice.shape[1]))))[:, :N]
print('voz', integrated(voice), true_peak(voice), flush=True)
sfx = np.zeros((2, N), dtype=np.float32); bed = np.zeros_like(sfx); cues = []
modes = E['modes']
def per_sample(track):
    x = np.repeat(np.asarray(track, dtype=np.float32), 1600)[:N]; k = np.ones(3200) / 3200; return np.convolve(x, k, 'same')
def lay(dest, f, x, k, pan=0.0):
    i = round(f * 1600)
    if i >= N or len(x) == 0: return
    x = x[:N - i]; dest[:, i:i + len(x)] += np.array([[1 - pan], [1 + pan]]) * x * k
def add(f, name, x, k, pan=0.0):
    x = np.asarray(x, dtype=np.float64); x = x / (np.max(np.abs(x)) + 1e-8); lay(sfx, f, x, k, pan); cues.append([int(f), name])
on_mode = lambda *ms: per_sample([m in ms for m in modes])
t = np.arange(N) / sr
def norm_(x): return x / (np.std(x) + 1e-9)
# ---- beds: the harbour (lapping water, a far steam whistle hum), the hall (a still room, birds outside), the steamer inside (engine hum, wood creak),
# the hold (deeper hum), the open sea and the sunset (wind and waves), London (a low crowd rumble and patter), the banquet (a warm room)
quay, hall, ship, hold, sea, london, banq = on_mode('morning'), on_mode('noon', 'days'), on_mode('inside', 'dawn'), on_mode('hold'), on_mode('sea', 'sunset'), on_mode('london'), on_mode('banquet')
for j in (-1, 1):
    lap = norm_(fx.bp(r.normal(size=N), 150, 900) * (0.6 + 0.4 * np.sin(2 * np.pi * 0.23 * t + j) ** 2))
    room = norm_(fx.bp(r.normal(size=N), 250, 1100))
    hum = norm_(np.sin(2 * np.pi * 52 * t) + 0.5 * np.sin(2 * np.pi * 104 * t + j) + 0.3 * fx.lp(r.normal(size=N), 160) * 3)
    wind = norm_(fx.bp(r.normal(size=N), 120, 700) * (0.65 + 0.35 * np.sin(2 * np.pi * 0.08 * t + j)))
    waves = norm_(fx.lp(r.normal(size=N), 500) * (0.5 + 0.5 * np.sin(2 * np.pi * 0.11 * t + 1.3 * j) ** 4))
    crowd = norm_(fx.bp(r.normal(size=N), 180, 1400) * (0.7 + 0.3 * np.sin(2 * np.pi * 0.4 * t + j)))
    lay(bed, 0, lap * 0.007 * quay + room * 0.0025 * (hall + banq) + hum * (0.004 * ship + 0.007 * hold) + wind * 0.006 * sea + waves * 0.008 * sea + crowd * 0.009 * london, 1, 0.5 * j)
for f in range(20, F, 41):  # little life in each place: gulls on the quay, birds outside the hall, wood creaks in the ship, cutlery at the banquet
    m = modes[f]; q = f + r.uniform(0, 12)
    if m == 'morning' and r.random() < 0.7: add(q, 'gaviota', fx.chirp(0.18, 2400, 1700), 0.006, r.uniform(-0.8, 0.8))
    if m in ('noon', 'days') and r.random() < 0.7: add(q, 'pájaro', fx.chirp(0.06, 3000, 3900), 0.004, r.uniform(-0.8, 0.8))
    if m in ('inside', 'dawn', 'hold') and r.random() < 0.6: add(q, 'madera', fx.creak(0.5, 140), 0.008, r.uniform(-0.6, 0.6))
    if m == 'banquet': add(q, 'cubierto', fx.tick(), 0.006, r.uniform(-0.7, 0.7))
    if m == 'london' and r.random() < 0.7: add(q, 'murmullo', fx.applause(0.8, 10), 0.006, r.uniform(-0.6, 0.6))
# ---- footfalls (from the feet in actuacion.ts): stone, wood or carpet
for f, key, pn in E['steps']:
    m = modes[f]; add(f, 'paso', fx.step() if m in ('morning', 'london') else fx.thud(False), 0.012 if m != 'banquet' else 0.008, 0.6 * pn)
# ---- the pours: a continuous water stream that follows the flow on screen; the earth a dry hiss of grains
wf, ef = per_sample(E['water']), per_sample(E['earth'])
for j in (-1, 1):
    st = norm_(fx.bp(r.normal(size=N), 700, 4200) * (0.75 + 0.25 * np.sin(2 * np.pi * 3.1 * t + j)))
    gr = norm_(fx.hp(r.normal(size=N), 2500) * (r.random(N) < 0.02))
    lay(sfx, 0, st * 0.02 * wf + gr * 0.012 * ef, 1, 0.3 * j)
for f in range(0, F):
    if E['water'][f] > 0.5 and f % 11 == 0: add(f + r.uniform(0, 5), 'gota', fx.plip(), 0.004, r.uniform(-0.4, 0.4))
# ---- A: the hand over his head, the crane takes the jar (chain, winch), the gulls take off, the jar lands on the deck
add(Bt['hand'], 'mano', fx.whoosh(0.2), 0.01, 0.2)
add(Bt['hook'], 'cadena', fx.creak(1.2, 260, True), 0.03, 0.3); add(Bt['hook'] + 4, 'vapor', fx.puff(), 0.02, 0.4)
for k in range(9): add(Bt['hook'] + 6 + k * 4, 'eslabón', fx.tick(), 0.01, 0.3)
add(E['gullsUp'], 'alas', fx.whoosh(0.5), 0.015, -0.3); add(E['gullsUp'] + 3, 'gaviotas', fx.chirp(0.2, 2600, 1900), 0.01, -0.5)
add(Bt['swing'], 'giro', fx.creak(1.4, 180), 0.025); add(Bt['land'], 'jarra', fx.thud(True), 0.05); add(Bt['land'] + 2, 'plata', fx.shimmer(0.6), 0.012)
add(Bt['scratch'], 'rasca', fx.scrape(0.25), 0.008)
# ---- B, C: the letter turned over, the courtier's gasp is a whoosh, the sage's palm, the pointing, the lamp blown out
add(E['letterFlip'], 'carta', fx.scrape(0.2), 0.015); add(Bt['insult'], 'mano', fx.whoosh(0.25), 0.012)
add(Bt['palm'], 'palma', fx.whoosh(0.3), 0.014); add(Bt['point'], 'señala', fx.whoosh(0.25), 0.012)
add(E['puff'] - 2, 'soplo', fx.whoosh(0.3), 0.014); add(E['puff'] + 1, 'humo', fx.puff(), 0.01)
# ---- D: days pass (a soft rising air for the sun, crickets at night), the scroll unrolls, five icons pop
add(Bt['sweep'], 'tiempo', fx.whoosh(1.2), 0.012)
for k in range(10): add(Bt['night'] + k * 2.4, 'grillo', fx.chirp(0.05, 4200, 4400), 0.003, r.uniform(-0.7, 0.7))
add(E['unroll'], 'pergamino', fx.drag(0.6), 0.02)
for f in Bt['scrollIcons']: add(f, 'icono', fx.pop(True), 0.016, 0.2)
# ---- E: the beef thrown out of the porthole (a splash far below), the hammer on the nails
add(E['beefFly'] - 4, 'lanza', fx.whoosh(0.35), 0.016); add(E['beefFly'] + 14, 'chapuzón', fx.splash(False), 0.02, -0.4)
for f in Bt['hammer']: add(f, 'martillo', fx.thud(False), 0.035, 0.3); add(f, 'clavo', fx.tick(), 0.03, 0.3)
# ---- F-I: the shrine set down, the bowl tipped, the food, the cup raised, the dive into the water
add(Bt['shrine'], 'altar', fx.thud(False), 0.025); add(Bt['shrine'] + 6, 'campanita', fx.shimmer(0.8), 0.012)
for f in Bt['bite']: add(f, 'bocado', fx.squelch(), 0.008)
add(Bt['raise'], 'copa', fx.shimmer(0.5), 0.01); add(955, 'inmersión', fx.whoosh(0.6), 0.016); add(968, 'agua', fx.bubble(0.5, 300, 900), 0.02)
# ---- J, K: the sailors heave (a creak of the deck each push), give up; the section slides away, the jar fills
for f in Bt['push']: add(f, 'empujón', fx.creak(0.5, 90), 0.025, -0.2)
add(Bt['giveUp'], 'rendirse', fx.thud(False), 0.02)
add(E['sectionStart'], 'corte', fx.slide(0.8), 0.02); add(E['sectionStart'] + 6, 'llenado', fx.pour(1.6), 0.03); add(E['sectionStart'] + 30, 'glu', fx.glug(), 0.018)
# ---- L: the stretch, the ladle dipped and poured
add(Bt['stretch'], 'estira', fx.whoosh(0.4), 0.01)
add(Bt['ladle'][0], 'cucharón', fx.glug(), 0.02, 0.3); add(Bt['ladle'][1] + 2, 'vierte', fx.pour(0.8), 0.022, 0.1)
# ---- M: the lids come off at sea, the dolphins; N: London; O: the waiter, the jug, the hand over the cup, the splash on the hand, the offended guests
add(E['lidOff'], 'tapa', fx.shimmer(0.4), 0.012); add(E['lidOff'] + 3, 'tapa', fx.thud(False), 0.012)
for k in range(3): add(1262 + k * 13, 'delfín', fx.splash(False), 0.01, -0.5)
add(Bt['waiter'], 'camarero', fx.step(), 0.01); add(Bt['jug'], 'jarra', fx.pour(1.4), 0.03, -0.2)
add(Bt['cover'], 'mano', fx.whoosh(0.2), 0.014); add(E['splashAt'], 'salpica', fx.splash(False), 0.035, -0.1)
add(Bt['guests'], 'sorpresa', fx.whoosh(0.5), 0.012); add(Bt['offended'], 'tos', fx.tick(), 0.01)
# ---- P, Q: the king's arms open, the doves take off
add(Bt['arms'], 'brazos', fx.whoosh(0.4), 0.014)
for k in range(9): add(E['dovesUp'] + k * 3, 'alas', fx.whoosh(0.3), 0.009, r.uniform(-0.6, 0.6))
# ---- R, S: the knock on the empty jar (a hollow silver gong), the carriers rise, the bag lifted, the brow
for f in Bt['knock']: add(f, 'gong', fx.shimmer(1.6), 0.05, 0.3); add(f, 'golpe', fx.thud(True), 0.04, 0.3)
for f in Bt['rise']: add(f, 'levanta', fx.whoosh(0.25), 0.01, 0.3)
add(Bt['bagUp'], 'odre', fx.squelch(), 0.012, 0.4); add(Bt['brow'], 'ceja', fx.chirp(0.12, 1800, 2400), 0.006)
# ---- the "me gusta" column (entrega.py lays it at the same frame): the little ZUNARA drops on the heart and hops down the buttons;
# a soft tap on each landing (taps at +20 +42 +62 +80 as in marca/me_gusta.py), a little chime when the heart turns red
ME_GUSTA_F = 1254
for k, dt in enumerate((20, 42, 62, 80)): add(ME_GUSTA_F + dt, 'toque', fx.pop(True), 0.014 if k in (0, 3) else 0.009, -0.6)
add(ME_GUSTA_F + 23, 'brillo', fx.shimmer(0.6), 0.008, -0.6)
# ---- cuts: a soft air at each place change; the flights: a long soft rush under each one
for c in E['cuts'][1:]: add(c, 'aire', fx.whoosh(0.35), 0.01)
for a, b in E['flights']:
    if b - a >= 30: add(a + 4, 'vuelo', fx.whoosh(min(2.5, (b - a) / 30 * 0.6)), 0.012)
# ---- the bed: an original little tune, plucked in the Bhairav mode; it stops for the insult and for the knock on the empty jar
BHAIRAV = [0, 1, 4, 5, 7, 8, 11]
parts = [(0, 'soft', 0.34), (214, 'pizz', 0.32), (316, 'stop', 0), (338, 'soft', 0.36), (467, 'march', 0.3), (580, 'pizz', 0.3), (719, 'soft', 0.36), (973, 'march', 0.32),
         (1133, 'soft', 0.34), (1254, 'feast', 0.28), (1343, 'march', 0.3), (1390, 'pizz', 0.32), (1498, 'soft', 0.38), (1731, 'pizz', 0.3), (1796, 'stop', 0), (1822, 'soft', 0.34), (F, '', 0)]
tune = [[4, None, 5, 4, None, 2], [1, None, 2, 0, None, None], [4, 5, 7, 5, 4, None], [2, None, 1, 0, None, None]]
synth.band_bed(str(p / 'bed.wav'), N / sr, parts, tune, [0, 3, 4, 0], scale=BHAIRAV, root=60)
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

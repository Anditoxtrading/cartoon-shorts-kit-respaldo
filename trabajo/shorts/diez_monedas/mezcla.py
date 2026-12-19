# Las diez monedas · the mix. Voice untouched; effects synthesised on the frames of the animation code (audio/eventos.json from eventos.ts);
# a very quiet original bed: plucked strings in a Japanese pentatonic (miyako-bushi), sparse. No effect sounds like a voice: the merchant's laugh
# is knee slaps, the whispers are soft airy ticks, the crowd is water, never voices.
#   python shorts/diez_monedas/mezcla.py   ->  shorts/diez_monedas/audio/mix.wav, cues.json
from pathlib import Path
import sys, json
import numpy as np
from scipy import signal
sys.path.insert(0, 'audio')
from loudness import read_audio, stereo, true_peak, integrated, write_wav
import synth_sfx as fx
import synth
here = Path(__file__).parent; p = here / 'audio'
E = json.loads((p / 'eventos.json').read_text()); Bt = E['beats']
sr = 48000; F = E['N']; N = F * 1600
r = np.random.default_rng(1275)
voice = stereo(read_audio(here / 'voice_es.wav')[0]); voice = np.pad(voice, ((0, 0), (0, max(0, N - voice.shape[1]))))[:, :N]
print('voz', integrated(voice), true_peak(voice), flush=True)
sfx = np.zeros((2, N), dtype=np.float32); bed = np.zeros_like(sfx); cues = []
modes, shots = E['modes'], E['shots']
def per_sample(track):
    x = np.repeat(np.asarray(track, dtype=np.float32), 1600)[:N]; k = np.ones(3200) / 3200; return np.convolve(x, k, 'same')
def lay(dest, f, x, k, pan=0.0):
    i = round(f * 1600)
    if i >= N or i < 0 or len(x) == 0: return
    x = x[:N - i]; dest[:, i:i + len(x)] += np.array([[1 - pan], [1 + pan]]) * x * k
def add(f, name, x, k, pan=0.0):
    x = np.asarray(x, dtype=np.float64); x = x / (np.max(np.abs(x)) + 1e-8); lay(sfx, f, x, k, pan); cues.append([int(f), name])
t = np.arange(N) / sr
def norm_(x): return x / (np.std(x) + 1e-9)
night = per_sample([m == 'night' for m in modes]); roomM = per_sample([m == 'room' for m in modes]); day = per_sample([m == 'day' for m in modes]); under = per_sample([m == 'under' for m in modes])
# ---- beds (R16: no continuous hiss): the river is a low soft gurgle (noise under 380 Hz, slowly swelling) plus single bubbles and drops,
# the torches a few low pops; the room a still low hum; under water a low hum. No broadband "chhhh", no noise crickets.
pops = np.zeros(N)
for i in r.integers(0, N, size=int(N / sr * 3)): pops[i] = r.uniform(0.3, 1)
pops = fx.lp(np.convolve(pops, np.exp(-np.arange(400) / 60), 'same'), 900)
for j in (-1, 1):
    gurgle = norm_(fx.lp(r.normal(size=N), 380, 4) * (0.6 + 0.4 * np.sin(2 * np.pi * 0.17 * t + j) ** 2))
    stillr = norm_(fx.lp(r.normal(size=N), 260, 4))
    hum = norm_(fx.lp(r.normal(size=N), 180) + 0.4 * np.sin(2 * np.pi * 70 * t + j))
    lay(bed, 0, gurgle * (0.010 * night + 0.006 * day) + norm_(pops) * (0.0025 * night + 0.002 * roomM) + stillr * 0.002 * roomM + hum * 0.012 * under, 1, 0.5 * j)
for f in range(12, F, 23):  # the river's single voices: a low bubble or a drop now and then (night and day)
    if modes[f] in ('night', 'day') and r.random() < 0.55: add(f + r.uniform(0, 12), 'burbuja', fx.bubble(0.22, 220, 520), 0.004, r.uniform(-0.6, 0.6))
for f in range(30, F, 37):  # birds over the day market, bubbles under the water
    if modes[f] == 'day' and r.random() < 0.8: add(f + r.uniform(0, 10), 'pájaro', fx.chirp(0.07, 2900, 3800), 0.004, r.uniform(-0.8, 0.8))
    if modes[f] == 'under': add(f + r.uniform(0, 10), 'burbuja', fx.bubble(0.3, 300, 900), 0.008, r.uniform(-0.6, 0.6))
# ---- footfalls (from the feet in actuacion.ts): a wading splash in the river, a plank on the bridge, earth on the bank
for f, key, pn, kind in E['steps']:
    if kind == 'agua': add(f, 'chapoteo', fx.splash(False), 0.008, 0.6 * pn)
    elif kind == 'tabla': add(f, 'tabla', fx.thud(False), 0.012, 0.6 * pn); add(f, 'cruje', fx.creak(0.2, 160), 0.004, 0.6 * pn)
    else: add(f, 'paso', fx.step(), 0.008, 0.6 * pn)
# ---- A: the hook: the torch bundle lifted, the coins shine, the servant's "loco" twirl; the merchant's laugh is knee slaps (never a voice)
add(Bt['bundle'], 'haz', fx.tick(), 0.012, 0.4); add(Bt['coinsHook'] - 2, 'brillo', fx.shimmer(0.8), 0.016)
add(Bt['loco'], 'giro', fx.chirp(0.35, 900, 1500), 0.008, 0.3)
for k in range(10): add(4 + k * 9, 'palmada', fx.clap(), 0.004, -0.5)
for f in range(8, 108, 19): add(f, 'chapoteo', fx.splash(False), 0.006, 0.1)
# ---- B: the sleeve, the pinch of salt, the fish lifted and knocked on the table: tock, tock (hard as wood)
add(Bt['sleeve'], 'manga', fx.scrape(0.3), 0.008)
for f in Bt['salt']: add(f, 'sal', fx.tick(), 0.004)
add(Bt['fishUp'], 'pez', fx.whoosh(0.2), 0.008)
for f in Bt['knock']: add(f, 'toc', fx.thud(True), 0.04, 0.1); add(f, 'madera', fx.tick(), 0.03, 0.1)
# ---- C: the purse opens, the coins jingle and plop into the river; the flight under the bridge; the servant pays, the torch is passed, the cold
add(Bt['purse'], 'bolsa', fx.pop(True), 0.012, -0.2)
for f in Bt['jingle']: add(f, 'tintineo', fx.tick(), 0.014, -0.2)
for f in E['plops']: add(f, 'plof', fx.plip(), 0.016, r.uniform(-0.3, 0.3))
add(Bt['pay'], 'monedas', fx.shimmer(0.4), 0.01, 0.4); add(Bt['bundleGet'], 'haz', fx.thud(False), 0.012, 0.4); add(Bt['roll'], 'manga', fx.scrape(0.3), 0.008, 0.3)
add(Bt['torchPass'], 'fuego', fx.whoosh(0.3), 0.012, 0.3); add(Bt['cold'], 'frío', fx.chirp(0.3, 1400, 700), 0.008)
for k in range(6): add(Bt['cold'] + 2 + k * 2, 'tirita', fx.tick(), 0.005)
# ---- D: the merchant laughs on the bridge (knee slaps), points, slaps his knee hard
for k in range(14): add(495 + k * 4 + r.uniform(0, 2), 'palmada', fx.clap(), 0.006, -0.2)
add(Bt['point'], 'señala', fx.whoosh(0.2), 0.008); add(Bt['slap'], 'rodilla', fx.clap(), 0.02)
# ---- E: stone (water and drips), weed (a swish in the water), the sandal (squelch, drips), the frog (pop up, lands), the pot (clay), the crabs (clicks)
add(Bt['stone'], 'piedra', fx.splash(False), 0.014, 0.2)
for k in range(4): add(Bt['stone'] + 4 + k * 3, 'gota', fx.plip(), 0.006, 0.2)
add(Bt['sweep'], 'algas', fx.slide(0.5), 0.01, 0.2); add(Bt['sandal'], 'sandalia', fx.squelch(), 0.016, 0.2)
for k in range(5): add(Bt['sandal'] + 3 + k * 3, 'gota', fx.plip(), 0.006, 0.2)
add(Bt['frogJump'], 'salto', fx.pop(True), 0.014); add(Bt['frogJump'], 'agua', fx.splash(False), 0.008); add(Bt['frogLand'], 'rana', fx.pop(False), 0.016)
add(Bt['pot'], 'olla', fx.thud(False), 0.012, 0.2); add(Bt['pot'] + 1, 'barro', fx.tick(), 0.01, 0.2)
for f in Bt['crabs']: add(f, 'pinza', fx.tick(), 0.012, 0.2)
# ---- F: the rumour: soft airy ticks pass from house to house (no voices); "tesoro": a shimmer
for f in Bt['whisper']: add(f, 'rumor', fx.whoosh(0.25), 0.006, 0.4); add(f + 6, 'pasa', fx.tick(), 0.005, 0.4)
add(Bt['point2'], 'señala', fx.whoosh(0.2), 0.006); add(Bt['tesoro'], 'tesoro', fx.shimmer(0.9), 0.016)
# ---- G: the town wades in: the baker's big splash, the rise of the crane, a river full of splashes
add(Bt['baker'], 'panadero', fx.splash(True), 0.02, 0.3); add(Bt['crane'], 'grúa', fx.whoosh(2.2), 0.012)
for k in range(40): add(1030 + k * 2.1 + r.uniform(0, 2), 'chapoteo', fx.splash(False), 0.004, r.uniform(-0.8, 0.8))
# ---- H: the last coin lifted (a bright shimmer), the merchant counting on his fingers
add(Bt['coin'] - 4, 'moneda', fx.shimmer(1.0), 0.02, -0.2)
for f in Bt['count']: add(f, 'cuenta', fx.tick(), 0.006, 0.3)
# ---- I: under the water: the coins dim (a low boom), the silt settles (a soft hiss)
add(Bt['silt'], 'limo', fx.slide(1.6), 0.006); add(Bt['dim'] - 4, 'apaga', fx.boom(1.2), 0.016)
# ---- J: the day market: the coins hop in the palm, flips (whoosh) and catches (tick), hands, the waterwheel (creak and pouring)
for f in Bt['pile']: add(f, 'tintineo', fx.tick(), 0.01, 0.3)
for f in Bt['flip']: add(f, 'lanza', fx.whoosh(0.3), 0.01, 0.3); add(f, 'ting', fx.tick(), 0.008, 0.3)
for f in Bt['catch']: add(f, 'atrapa', fx.tick(), 0.014, 0.3)
for f in Bt['hands']: add(f, 'mano', fx.tick(), 0.01, 0.2)
for k in range(4): add(Bt['bucket'] - 8 + k * 9, 'noria', fx.creak(0.6, 90), 0.012, -0.3)
for k in range(10): add(Bt['bucket'] + k * 3, 'vierte', fx.plip(), 0.006, -0.3)
# ---- K: the ten coins in the palm, the sweep of the hand, the hand closes
add(Bt['coins10'], 'monedas', fx.shimmer(0.5), 0.012); add(Bt['sweep2'], 'mano', fx.whoosh(0.3), 0.008); add(Bt['close'], 'cierra', fx.tick(), 0.012)
for k in range(8): add(1636 + k * 12, 'palmada', fx.clap(), 0.004, 0.3)
# ---- L: the crouch (a little splash)
add(Bt['crouch'], 'agacha', fx.splash(False), 0.01)
# ---- the "me gusta" column (entrega.py lays it at the same frame): the little ZUNARA drops on the heart and hops down the buttons
MG = E['meGusta']
for k, dt in enumerate((20, 42, 62, 80)): add(MG + dt, 'toque', fx.pop(True), 0.012 if k in (0, 3) else 0.008, -0.6)
add(MG + 23, 'brillo', fx.shimmer(0.6), 0.007, -0.6)
# ---- cuts: a soft air at each place change; the flights: a long soft rush
for c in E['cuts'][1:]: add(c, 'aire', fx.whoosh(0.35), 0.009)
for a, b in E['flights']:
    if b - a >= 30: add(a + 4, 'vuelo', fx.whoosh(min(2.5, (b - a) / 30 * 0.6)), 0.01)
# ---- the bed: an original little tune in the miyako-bushi scale; it stops for "Pues sí"
MIYAKO = [0, 1, 5, 7, 8]
parts = [(0, 'pizz', 0.3), (167, 'soft', 0.34), (307, 'pizz', 0.3), (491, 'jig', 0.28), (598, 'pizz', 0.3), (773, 'soft', 0.32), (922, 'march', 0.3), (1034, 'feast', 0.3),
         (1114, 'soft', 0.34), (1268, 'stop', 0), (1287, 'soft', 0.4), (1404, 'jig', 0.3), (1631, 'soft', 0.34), (1766, 'pizz', 0.3), (F, '', 0)]
tune = [[2, None, 3, 4, None, 3], [2, None, 1, 0, None, None], [3, 4, 5, 4, 3, None], [2, None, 1, 0, None, None]]
synth.band_bed(str(p / 'bed.wav'), N / sr, parts, tune, [0, 2, 3, 0], scale=MIYAKO, root=62)
music = stereo(read_audio(p / 'bed.wav')[0])[:, :N]; music = np.pad(music, ((0, 0), (0, N - music.shape[1])))
music *= 10 ** ((-38.5 - integrated(music)) / 20)
sfx *= 10 ** ((-30 - integrated(sfx)) / 20); bed *= 10 ** ((-36 - integrated(bed)) / 20)
sfx = sfx * np.minimum(1, 0.2 / np.maximum(1e-6, np.abs(sfx)))
back_ = sfx + bed + music
HISS_SRC = bed.copy()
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
g_final = None
print('fondo', integrated(back_), 'musica', integrated(music), 'efectos', integrated(sfx), 'ambiente', integrated(bed), 'mezcla', integrated(m), true_peak(m), 'cues', len(cues), flush=True)
assert np.all(np.isfinite(m)) and true_peak(m) < -0.95
# R16 (user note 19-12-2026: the night bed sounded like a constant "chhhh"): the continuous bed above 1.5 kHz stays very low
gain = 10 ** ((-14.45 - integrated(voice + back_)) / 20)
hiss = fx.hp(HISS_SRC.mean(axis=0) * duck * gain, 1500, 4); hiss_db = 20 * np.log10(np.sqrt(np.mean(hiss[: 30 * sr] ** 2)) + 1e-12)
print(f'siseo continuo > 1,5 kHz (primeros 30 s): {hiss_db:.1f} dBFS', 'PASS' if hiss_db <= -62 else 'FAIL', flush=True)
write_wav(p / 'mix.wav', m); (p / 'cues.json').write_text(json.dumps(sorted(cues)), encoding='utf8')

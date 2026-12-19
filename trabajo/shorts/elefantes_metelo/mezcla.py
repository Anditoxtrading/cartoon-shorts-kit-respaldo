# Los elefantes de Metelo · the mix. Voice untouched; effects synthesised on the frames of the animation code
# (audio/eventos.json comes from eventos.ts); a very quiet original bed: plucked strings and a frame drum in a Mediterranean mode (Phrygian), sparse.
# No effect sounds like a voice: the soldiers' laugh and shouts are slaps on shields, claps and a drum, never voices; the elephant's trumpet is a
# brassy horn-like sweep.
#   python shorts/elefantes_metelo/mezcla.py   ->  shorts/elefantes_metelo/audio/mix.wav, cues.json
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
r = np.random.default_rng(250)
voice = stereo(read_audio(here / 'voice_es.wav')[0]); voice = np.pad(voice, ((0, 0), (0, max(0, N - voice.shape[1]))))[:, :N]
print('voz', integrated(voice), true_peak(voice), flush=True)
sfx = np.zeros((2, N), dtype=np.float32); bed = np.zeros_like(sfx); cues = []
modes, places = E['modes'], E['places']
def per_sample(track):
    x = np.repeat(np.asarray(track, dtype=np.float32), 1600)[:N]; k = np.ones(3200) / 3200; return np.convolve(x, k, 'same')
def lay(dest, f, x, k, pan=0.0):
    i = round(f * 1600)
    if i >= N or i < 0 or len(x) == 0: return
    x = x[:N - i]; dest[:, i:i + len(x)] += np.array([[1 - pan], [1 + pan]]) * x * k
def add(f, name, x, k, pan=0.0):
    x = np.asarray(x, dtype=np.float64); x = x / (np.max(np.abs(x)) + 1e-8); lay(sfx, f, x, k, pan); cues.append([int(f), name])
on_place = lambda *ps: per_sample([q in ps for q in places])
t = np.arange(N) / sr
def norm_(x): return x / (np.std(x) + 1e-9)
def trumpet(d=0.9, f0=420, f1=760):
    """the elephant's call: a brassy sweep up and down with a fast wobble (odd harmonics, band-passed): a horn, not a voice"""
    n = int(d * sr); tt = np.arange(n) / sr; k = np.sin(np.pi * np.minimum(1, tt / d)) ** 0.6; fr = f0 + (f1 - f0) * np.sin(np.pi * tt / d) + 18 * np.sin(2 * np.pi * 23 * tt)
    ph = 2 * np.pi * np.cumsum(fr) / sr; x = sum(np.sin(h * ph) / h for h in (1, 3, 5, 7, 9)); return fx.bp(x * k, 300, 3000)
def heavy(run=False):
    """an elephant's footfall: a low soft thump on sand"""
    n = int(0.25 * sr); tt = np.arange(n) / sr; return fx.lp(r.normal(size=n), 220) * np.exp(-tt / (0.05 if run else 0.07)) + 0.6 * np.sin(2 * np.pi * (55 if run else 48) * tt) * np.exp(-tt / 0.09)
# ---- beds: the beach (waves on sand, a breeze), Panormo (a dry wind, cicadas far), the market (a still lane, birds), the section (an underwater hum),
# the strait at sunset (open water, wind)
beachB, field, mkt, sect, strait = on_place('beach'), on_place('field'), on_place('market'), on_place('section'), on_place('strait')
for j in (-1, 1):
    surf = norm_(fx.lp(r.normal(size=N), 700) * (0.45 + 0.55 * np.sin(2 * np.pi * 0.12 * t + j) ** 4))
    wind = norm_(fx.bp(r.normal(size=N), 120, 700) * (0.65 + 0.35 * np.sin(2 * np.pi * 0.08 * t + j)))
    cic = norm_(fx.bp(r.normal(size=N), 4200, 6500) * (0.5 + 0.5 * np.sin(2 * np.pi * 9 * t) ** 2))
    room = norm_(fx.bp(r.normal(size=N), 250, 1100))
    hum = norm_(fx.lp(r.normal(size=N), 180) + 0.4 * np.sin(2 * np.pi * 70 * t + j))
    lay(bed, 0, surf * 0.009 * beachB + wind * (0.006 * field + 0.007 * strait + 0.003 * beachB) + cic * 0.0018 * field + room * 0.003 * mkt + hum * 0.012 * sect + surf * 0.006 * strait, 1, 0.5 * j)
for f in range(20, F, 41):  # little life in each place: gulls on the beach and the strait, birds over the market, bubbles under the water
    pl = places[f]; q = f + r.uniform(0, 12)
    if pl in ('beach', 'strait') and r.random() < 0.6: add(q, 'gaviota', fx.chirp(0.18, 2400, 1700), 0.005, r.uniform(-0.8, 0.8))
    if pl == 'market' and r.random() < 0.7: add(q, 'pájaro', fx.chirp(0.06, 3000, 3900), 0.004, r.uniform(-0.8, 0.8))
    if pl == 'section': add(q, 'burbuja', fx.bubble(0.3, 300, 900), 0.008, r.uniform(-0.6, 0.6))
# ---- footfalls (from the feet in actuacion.ts): sand, the paving of the market, the planks of the raft
for f, key, pn in E['steps']:
    pl = places[f]; add(f, 'paso', fx.step() if pl == 'market' else fx.thud(False), 0.008 if pl != 'market' else 0.01, 0.6 * pn)
for f, key, pn, k in E['thuds']: add(f, 'pisada', heavy(k > 0.9), 0.03 * k, 0.5 * pn)
# ---- A: the hollow knocks on the jar, the shove, the raft slides off (water); B: the laugh (slaps on shields, claps), one falls in the sand
for f in Bt['knock']: add(f, 'hueco', fx.thud(True), 0.05, -0.3); add(f + 1, 'eco', fx.shimmer(0.5), 0.008, -0.3)
add(Bt['shove'], 'empujón', fx.creak(0.5, 90), 0.02, -0.2); add(Bt['raftOff'], 'agua', fx.splash(False), 0.02, -0.1); add(Bt['raftOff'] + 6, 'deriva', fx.slide(1.4), 0.01)
for k in range(18): add(Bt['laugh'] + k * 1.7 + r.uniform(0, 1.2), 'palmada', fx.clap(), 0.009, r.uniform(-0.7, 0.7))
for k in range(5): add(Bt['laugh'] + 4 + k * 5, 'escudo', fx.thud(False), 0.012, r.uniform(-0.6, 0.6))
add(Bt['fall'] + 3, 'cae', fx.thud(True), 0.03, 0.2); add(Bt['fall'] + 4, 'arena', fx.scrape(0.3), 0.01, 0.2)
# ---- C: Panormo: the war elephants' trumpet, the scroll raised, the pointing
add(205, 'barrito', trumpet(1.0, 380, 700), 0.02, -0.4); add(Bt['scroll'], 'rollo', fx.scrape(0.2), 0.012, 0.3); add(Bt['point'], 'señala', fx.whoosh(0.25), 0.012, 0.3)
# ---- D: the boat: the foot goes in (creak), the gunwale under (water), the foot out (it bobs: a slap); the stone: plof
add(Bt['footIn'], 'crujido', fx.creak(0.8, 120), 0.03, 0.2); add(Bt['boatDip'], 'agua', fx.splash(False), 0.025, 0.3); add(Bt['footOut'] + 3, 'golpe', fx.splash(False), 0.02, 0.3)
if Bt['stone'] > 0: add(Bt['stone'], 'plof', fx.splash(False), 0.03, 0.1); add(Bt['stone'] + 2, 'gota', fx.plip(), 0.01)
# ---- E: the purse (coins), the jingle, the last jar, the sign turned (a wooden clack)
add(Bt['purse'], 'monedas', fx.shimmer(0.4), 0.014, -0.3)
for f in Bt['jingle']: add(f, 'tintineo', fx.tick(), 0.012, -0.3)
add(Bt['lastJar'], 'barro', fx.thud(False), 0.012, -0.2); add(Bt['sign'], 'cartel', fx.thud(False), 0.03, -0.3); add(Bt['sign'] + 1, 'madera', fx.tick(), 0.02, -0.3)
# ---- F: the lid, the beams dropped in, the clink and the crack; the scare, the turn, the trumpet, the rope taut, the men falling
add(Bt['lid'], 'tapa', fx.thud(False), 0.02); add(Bt['lid'] + 1, 'barro', fx.tick(), 0.012)
for f in Bt['beams']: add(f, 'madero', fx.thud(True), 0.02, r.uniform(-0.4, 0.4))
add(Bt['clink'], 'clinc', fx.shimmer(0.4), 0.03); add(Bt['clink'], 'choque', fx.tick(), 0.03); add(Bt['crack'], 'raja', fx.creak(0.25, 300, True), 0.02)
add(Bt['scare'], 'susto', fx.whoosh(0.3), 0.014); add(Bt['trumpet'], 'barrito', trumpet(0.9, 450, 820), 0.035, 0.2); add(Bt['turn'], 'giro', fx.whoosh(0.4), 0.012)
add(Bt['taut'], 'cuerda', fx.creak(0.6, 200, True), 0.025)
for f in Bt['falls']: add(f, 'cae', fx.thud(False), 0.02, r.uniform(-0.5, 0.5)); add(f + 1, 'arena', fx.scrape(0.2), 0.008)
# ---- the tries: the shouts (shield slaps), the drum, the bread munched, it sits (a big soft thud)
for k in range(6): add(Bt['shout'] + k * 3, 'escudo', fx.thud(False), 0.012, r.uniform(-0.6, 0.6))
for f in Bt['drum']: add(f, 'tambor', fx.boom(0.5), 0.04, 0.3)
add(Bt['bread'], 'pan', fx.whoosh(0.2), 0.01)
for f in Bt['munch']: add(f, 'mordisco', fx.squelch(), 0.014)
add(Bt['sit'], 'sienta', heavy(False), 0.06); add(Bt['sit'] + 1, 'arena', fx.scrape(0.4), 0.012)
# ---- the bets: coins on the drum skin; the drowning mime (a whoosh) and the roar (claps); the swish
for k in range(24): add(940 + k * 3.4 + r.uniform(0, 2), 'moneda', fx.tick(), 0.008, r.uniform(-0.5, 0.5))
add(Bt['drown'], 'ahoga', fx.whoosh(0.4), 0.012)
for k in range(14): add(Bt['drown'] + 4 + k * 1.6, 'palmada', fx.clap(), 0.008, r.uniform(-0.7, 0.7))
add(Bt['swish'], 'barrido', fx.whoosh(0.7), 0.016)
# ---- the idea (a little rising pluck), the corral built: earth (a dry hiss while the spades work), branches (rustle), the mallets
add(Bt['idea'], 'idea', fx.chirp(0.25, 900, 1800), 0.008)
e0, e1 = Bt['earth']; earth = np.zeros(F); earth[e0:e1] = 1; ef = per_sample(earth)
for j in (-1, 1): lay(sfx, 0, norm_(fx.hp(r.normal(size=N), 1800) * (r.random(N) < 0.05)) * 0.01 * ef, 1, 0.3 * j)
b0, b1 = Bt['branches']
for k in range(8): add(b0 + k * (b1 - b0) / 8, 'ramas', fx.scrape(0.35), 0.01, r.uniform(-0.5, 0.5))
for f in Bt['mallet']: add(f, 'mazo', fx.thud(False), 0.025, r.uniform(-0.4, 0.4))
for f in Bt['jumpIn']: add(f + 6, 'chapoteo', fx.splash(False), 0.012, r.uniform(-0.5, 0.5))
for k in range(4): add(Bt['ramp'][0] + k * 7, 'rampa', fx.creak(0.4, 110), 0.012)
for k in range(6): add(Bt['chew'] + k * 8, 'ramas', fx.squelch(), 0.008)
add(Bt['coin'], 'moneda', fx.tick(), 0.012, 0.4)
# ---- G: the section: the cut (a soft slide), the glow (a shimmer), the push up (a low swell), the buoy (plop), the weight (a creak and back)
add(Bt['section'], 'corte', fx.slide(0.8), 0.02); add(Bt['glow'], 'brillo', fx.shimmer(0.9), 0.012); add(Bt['rise'], 'empuje', fx.whoosh(0.9), 0.02)
add(Bt['buoy'], 'boya', fx.bubble(0.25, 400, 700), 0.014, 0.5); add(Bt['weight'][0], 'peso', fx.creak(0.7, 90), 0.02); add(Bt['weight'][1], 'flota', fx.bubble(0.4, 250, 600), 0.016)
# ---- H, I: oars at the rhythm of the rowers, the creak of the jars as the raft lists, water pouring off, the basket thrown and landing, the splash
for k in range(int((1567 - 1477) / 36) + 1): add(1477 + k * 36, 'remo', fx.splash(False), 0.006, -0.3)
add(Bt['lean'], 'asoma', fx.creak(0.5, 140), 0.014); add(Bt['list'][0], 'crujido', fx.creak(1.6, 80), 0.04); add(Bt['list'][1], 'escora', fx.slide(1.2), 0.02)
for k in range(10): add(Bt['list'][1] + k * 5, 'chorrea', fx.plip(), 0.008, r.uniform(-0.5, 0.5))
add(Bt['throw'], 'lanza', fx.whoosh(0.4), 0.014); add(Bt['basket'], 'cesta', fx.thud(False), 0.02); add(Bt['turn2'], 'giro', fx.whoosh(0.3), 0.01)
add(Bt['splash'], 'ola', fx.splash(True), 0.04)
# ---- J: Italy: the trumpet of the landing elephants, the peasants' gasp (a soft whoosh), gulls
add(Bt['land'] + 6, 'barrito', trumpet(0.8, 400, 680), 0.018, 0.4); add(Bt['peasants'] + 4, 'asombro', fx.whoosh(0.5), 0.01, 0.4)
# ---- the "me gusta" column (entrega.py lays it at the same frame): the little ZUNARA drops on the heart and hops down the buttons
ME_GUSTA_F = 940
for k, dt in enumerate((20, 42, 62, 80)): add(ME_GUSTA_F + dt, 'toque', fx.pop(True), 0.012 if k in (0, 3) else 0.008, -0.6)
add(ME_GUSTA_F + 23, 'brillo', fx.shimmer(0.6), 0.007, -0.6)
# ---- cuts: a soft air at each place change; the flights: a long soft rush under each one
for c in E['cuts'][1:]: add(c, 'aire', fx.whoosh(0.35), 0.01)
for a, b in E['flights']:
    if b - a >= 30: add(a + 4, 'vuelo', fx.whoosh(min(2.5, (b - a) / 30 * 0.6)), 0.012)
# ---- the bed: an original little tune in the Phrygian mode; it stops for the question and for the list
PHRYG = [0, 1, 3, 5, 7, 8, 10]
parts = [(0, 'jig', 0.3), (142, 'pizz', 0.3), (188, 'march', 0.3), (275, 'soft', 0.34), (416, 'jig', 0.28), (562, 'drums', 0.3), (738, 'chase', 0.24), (855, 'pizz', 0.3),
         (936, 'jig', 0.28), (1028, 'stop', 0), (1080, 'soft', 0.36), (1106, 'drums', 0.3), (1207, 'soft', 0.34), (1328, 'soft', 0.4), (1477, 'feast', 0.3), (1600, 'stop', 0),
         (1660, 'pizz', 0.3), (1724, 'jig', 0.3), (F, '', 0)]
tune = [[4, None, 3, 1, None, 0], [1, None, 3, 4, None, None], [4, 5, 7, 5, 4, None], [3, None, 1, 0, None, None]]
synth.band_bed(str(p / 'bed.wav'), N / sr, parts, tune, [0, 3, 4, 0], scale=PHRYG, root=62)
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

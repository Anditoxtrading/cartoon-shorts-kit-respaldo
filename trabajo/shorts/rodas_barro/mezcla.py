# La torre del barro · the mix. Voice untouched; effects synthesised on the frames of the animation code
# (audio/eventos.json comes from eventos.ts); a very quiet original bed. No effect sounds like a voice.
#   python shorts/rodas_barro/mezcla.py   ->  shorts/rodas_barro/audio/mix.wav, cues.json
from pathlib import Path
import sys, json
import numpy as np
from scipy import signal
sys.path.insert(0, 'audio')
from loudness import read_audio, stereo, true_peak, integrated, write_wav
import synth_sfx as fx
import synth
here = Path(__file__).parent; p = here / 'audio'
E = json.loads((p / 'eventos.json').read_text()); B = E['beats']
sr = 48000; F = E['N']; N = F * 1600
r = np.random.default_rng(305)
voice = stereo(read_audio(here / 'voice_es.wav')[0]); voice = np.pad(voice, ((0, 0), (0, max(0, N - voice.shape[1]))))[:, :N]
print('voz', integrated(voice), true_peak(voice), flush=True)
sfx = np.zeros((2, N), dtype=np.float32); bed = np.zeros_like(sfx); cues = []
modes, shots, pour = E['modes'], E['shots'], E['pour']
def per_sample(track):
    x = np.repeat(np.asarray(track, dtype=np.float32), 1600)[:N]; k = np.ones(3200) / 3200; return np.convolve(x, k, 'same')
def lay(dest, f, x, k, pan=0.0):
    i = round(f * 1600)
    if i >= N or len(x) == 0: return
    x = x[:N - i]; dest[:, i:i + len(x)] += np.array([[1 - pan], [1 + pan]]) * x * k
def add(f, name, x, k, pan=0.0):
    x = np.asarray(x, dtype=np.float64); x = x / (np.max(np.abs(x)) + 1e-8); lay(sfx, f, x, k, pan); cues.append([int(f), name])
is_ = lambda *ms: per_sample([m in ms for m in modes])
on_shot = lambda *ss: per_sample([s in ss for s in shots])
t = np.arange(N) / sr
# ---- beds: night on the wall (crickets, torches), the open plain and the agora by day (air), the bay (waves), the jet of filth while it runs on screen
night, day = is_('night'), is_('noon', 'eve', 'dawn')
jet = per_sample([pour[f] and shots[f] in ('A', 'O') for f in range(F)])
sea = on_shot('M'); mud = on_shot('K', 'L')
for j in (-1, 1):
    air = fx.bp(r.normal(size=N), 160, 900); air = air / np.std(air)
    torch = fx.hp(r.normal(size=N), 1500) * (r.random(N) < 0.0012) * 6 + fx.lp(r.normal(size=N), 300) * 0.5
    gush = fx.bp(r.normal(size=N), 300, 2400) * (0.75 + 0.25 * np.sin(2 * np.pi * 2.3 * t + j)); gush = gush / np.std(gush)
    waves = fx.lp(r.normal(size=N), 500) * (0.6 + 0.4 * np.sin(2 * np.pi * 0.17 * t + j) ** 2); waves = waves / np.std(waves)
    ooze = fx.lp(r.normal(size=N), 250); ooze = ooze / np.std(ooze)
    lay(bed, 0, air * (0.005 + 0.0012 * np.sin(t * 0.7 + j)) * day + torch * 0.007 * night + gush * 0.022 * jet + waves * 0.012 * sea + ooze * 0.004 * mud, 1, 0.5 * j)
for f in range(18, F, 37):
    if modes[f] == 'night' and r.random() < 0.6: add(f + r.uniform(0, 8), 'grillo', fx.tick(), 0.008, r.uniform(-0.8, 0.8))
    if modes[f] in ('dawn', 'eve') and shots[f] not in ('G',) and r.random() < 0.4: add(f + r.uniform(0, 8), 'gaviota', fx.chirp(0.18, 2400, 1500), 0.006, r.uniform(-0.8, 0.8))
    if modes[f] == 'noon' and r.random() < 0.45: add(f + r.uniform(0, 8), 'gorrión', fx.chirp(0.06, 3600, 4600), 0.005, r.uniform(-0.8, 0.8))
# ---- footfalls of every walk (from the feet in actuacion.ts); a squelch when the foot is in the mud
for f, key, pan in E['steps']: add(f, 'paso', fx.squelch() if modes[f] == 'dawn' else fx.step(), 0.016, 0.6 * pan)
# ---- A, B, O: the chain over the pulley, the jet's splash on the plain
for f in E['clinks']: add(f, 'cadena', fx.tick(), 0.03, 0.15); add(f + 1, 'cadena', fx.tick(), 0.018, 0.1)
add(2, 'chorro', fx.splash(True), 0.04, 0.0); add(1805, 'chorro', fx.splash(True), 0.035, 0.0)
add(B['pinch'], 'nariz', fx.puff(), 0.02, -0.3)
for f in B['tap']: add(f, 'sien', fx.tick(), 0.014, -0.4)
# ---- C, D: the purse snatched (coins), the model crane (creak), the tiny tower set down, applause, the purse given
add(B['snatch'], 'tirón', fx.whoosh(0.3), 0.04, -0.2); add(B['snatch'] + 2, 'monedas', fx.shimmer(0.4), 0.025, -0.2)
add(B['craneSwing'], 'grúa', fx.creak(0.9, 230, True), 0.02, 0.2); add(B['tinyLand'], 'torrecita', fx.tick(), 0.03, 0.2)
add(B['applause'][0], 'aplauso', fx.applause(1.1, 22), 0.03)
for f in B['toss']: add(f, 'monedas', fx.shimmer(0.2), 0.014, -0.3)
add(B['purseGive'], 'monedas', fx.shimmer(0.35), 0.025, -0.2); add(B['purseGive'], 'bolsa', fx.puff(), 0.03, -0.2)
# ---- E: the tower rolls (axles creak, the ground rumbles), the drums, the ground shakes on «elefantes»
for f0 in (406, 975):
    d = (559 if f0 == 406 else 1049) - f0
    add(f0, 'ruedas', fx.drag(d / 30), 0.035, 0.0)
    for k in range(0, d - 20, 34): add(f0 + k + r.uniform(0, 6), 'eje', fx.creak(0.7, 95), 0.02, r.uniform(-0.4, 0.4))
for f, pan in E['drums']: add(f, 'tambor', fx.thud(False), 0.045, pan)
add(B['elephants'], 'temblor', fx.boom(1.4), 0.09)
# ---- F: the gulp; the boom of the model snaps
add(B['gulp'], 'trago', fx.glug(), 0.04)
# the big crane: its boom swings out creaking, cracks in two, the end crashes down; the model in his hands droops
add(B['bigSwing'], 'grúa', fx.creak(1.2, 120, True), 0.035, 0.3); add(B['snap'], 'crack', fx.pop(False), 0.07, 0.3); add(B['snap'] + 1, 'crack', fx.creak(0.4, 160), 0.04, 0.3)
add(B['boomFall'], 'cae', fx.thud(True), 0.06, 0.3); add(B['snap'] + 3, 'maqueta', fx.tick(), 0.025, -0.2)
# ---- G: they kneel, he shakes his head, the finger, the point
for k in range(8): add(B['kneel'] + r.uniform(0, 10), 'rodilla', fx.scrape(0.2), 0.012, r.uniform(-0.6, 0.6))
for f in B['shake']: add(f, 'no', fx.whoosh(0.15), 0.012)
add(B['finger'], 'dedo', fx.whoosh(0.2), 0.03); add(B['point'], 'señala', fx.whoosh(0.3), 0.035)
# ---- H: the bucket, the chamber pot, the barrel into the hopper
add(B['bucket'], 'cubo', fx.pour(0.8), 0.06, -0.3); add(B['pot'], 'orinal', fx.pour(0.7), 0.055, 0.3); add(B['barrel'] - 14, 'barril', fx.thud(True), 0.04, 0.0)
add(B['barrel'], 'barril', fx.pour(1.0), 0.07, 0.0); add(B['barrel'] + 2, 'barril', fx.splash(True), 0.05, 0.0); add(B['dive'], 'caída', fx.whoosh(0.4), 0.02)
# ---- I, J: the stop dead, the push (the frame strains), the silence, the sink, the wave, the clods
add(B['stop'], 'parada', fx.thud(True), 0.09); add(B['stop'] + 2, 'parada', fx.creak(0.8, 90), 0.04)
add(B['push'], 'empuje', fx.creak(1.6, 85), 0.04); add(B['push'] + 40, 'empuje', fx.creak(1.2, 100), 0.03)
add(B['sink'], 'hundimiento', fx.boom(1.6), 0.13); add(B['sink'] + 1, 'chapoteo', fx.splash(True), 0.11); add(B['sink'] + 4, 'barro', fx.squelch(), 0.08)
for k in range(10): add(B['wave'] + 8 + r.uniform(0, 22), 'terrón', fx.squelch(), 0.03, r.uniform(-0.8, 0.8))
add(B['sink'] + 20, 'crujido', fx.creak(1.0, 80), 0.04)
# ---- K: the soldier's stare; the slow knife: bubbles and a long squelch as the wheel goes down
for f in B['splat']: add(f, 'lente', fx.squelch(), 0.05, r.uniform(-0.5, 0.5))
add(B['stare'], 'mirada', fx.pop(True), 0.012)
add(B['xray'], 'cristal', fx.shimmer(0.8), 0.018); add(B['contact'], 'peso', fx.thud(False), 0.04)
for k in range(9): add(B['knife'][0] + k * 10 + r.uniform(0, 6), 'burbuja', fx.bubble(0.08, 200, 420), 0.02, 0.3)
add(1480, 'cuchillo', fx.squelch(), 0.05, 0.3); add(1515, 'cuchillo', fx.squelch(), 0.04, 0.3)
# ---- L: the push forward, the pull back, the tower creaks deeper
add(B['push2'], 'empuje', fx.creak(1.0, 90), 0.045); add(B['push2'] + 4, 'barro', fx.squelch(), 0.04)
add(B['pull2'], 'tirón', fx.creak(1.0, 110), 0.04); add(B['pull2'] + 6, 'barro', fx.squelch(), 0.04); add(1600, 'hunde', fx.boom(1.0), 0.04)
# ---- M: the king's huff, the finger, the oars
add(B['fist'], 'puño', fx.whoosh(0.2), 0.02); add(B['huff'], 'resoplido', fx.puff(), 0.04); add(B['point12'], 'señala', fx.whoosh(0.3), 0.03)
for k in range(5): add(B['oars'] + k * 4, 'remo', fx.splash(False), 0.02, r.uniform(-0.6, 0.6))
# ---- N: the agora cheers, the purse jingles
add(B['cheer'][0] + 10, 'aplauso', fx.applause(2.9, 26), 0.035); add(B['plant'], 'monedas', fx.shimmer(0.4), 0.02, 0.2); add(B['trophy'], 'monedas', fx.shimmer(0.4), 0.02, 0.2)
# ---- cuts: a soft air at each place change (never on a word)
for c in E['cuts'][1:]: add(c, 'aire', fx.whoosh(0.35), 0.012)
# ---- the flights: a long soft rush of air under each one
for a, b in E['flights']:
    if b - a >= 30: add(a + 4, 'vuelo', fx.whoosh(min(2.5, (b - a) / 30 * 0.6)), 0.016)
# ---- the bed: an original little tune (plucked strings and a reed), Dorian; silence before the sink
parts = [(0, 'pizz', 0.3), (184, 'soft', 0.34), (258, 'jig', 0.26), (406, 'march', 0.28), (559, 'chase', 0.24), (697, 'soft', 0.36), (796, 'pizz', 0.3),
         (850, 'pizz', 0.3), (975, 'drums', 0.26), (1049, 'stop', 0), (1085, 'soft', 0.36), (1150, 'stop', 0), (1192, 'feast', 0.26), (1204, 'soft', 0.36),
         (1405, 'pizz', 0.3), (1540, 'march', 0.28), (1643, 'pizz', 0.3), (1710, 'feast', 0.26), (1799, 'pizz', 0.3), (F, '', 0)]
tune = [[0, None, 2, 4, 3, None], [2, None, 1, 0, None, None], [4, 5, 4, 2, 3, None], [1, None, 0, None, None, None]]
synth.band_bed(str(p / 'bed.wav'), N / sr, parts, tune, [0, 3, 4, 0], root=62)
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

# El carpintero · the mix. Voice untouched; effects synthesised on the frames of the animation code
# (audio/eventos.json comes from eventos.ts); a very quiet original bed (lute and flute). No effect sounds like a voice.
#   python shorts/carpintero_florencia/mezcla.py   ->  shorts/carpintero_florencia/audio/mix.wav, cues.json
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
r = np.random.default_rng(1409)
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
is_ = lambda *ms: per_sample([m in ms for m in modes])
# ---- beds: the square and the street by day (light air, far swallows); night (crickets); the cell (a drip, room tone); the warm room (the fire)
t = np.arange(N) / sr
day, night, inside, fire = is_('morning', 'noon', 'cold', 'dusk'), is_('night'), is_('cell', 'bedroom'), is_('warm')
for j in (-1, 1):
    room = fx.lp(r.normal(size=N), 240); room = room / np.std(room)
    air = fx.bp(r.normal(size=N), 160, 900); air = air / np.std(air)
    crackle = fx.hp(r.normal(size=N), 1800) * (r.random(N) < 0.0009) * 8 + fx.lp(r.normal(size=N), 200) * 0.6
    lay(bed, 0, air * (0.0045 + 0.0012 * np.sin(t * 0.7 + j)) * day + room * 0.006 * (inside + night * 0.6) + crackle * 0.006 * fire, 1, 0.5 * j)
for f in range(20, F, 41):
    if modes[f] == 'night' and r.random() < 0.6: add(f + r.uniform(0, 8), 'grillo', fx.tick(), 0.008, r.uniform(-0.8, 0.8))
    if modes[f] in ('morning', 'noon') and r.random() < 0.45: add(f + r.uniform(0, 8), 'vencejo', fx.chirp(0.06, 3600, 4600), 0.005, r.uniform(-0.8, 0.8))
for f in range(600, 708, 37): add(f, 'gota', fx.plip(), 0.01, 0.5)
# ---- footfalls of every walk (from the feet in actuacion.ts)
for f, key, pan in E['steps']: add(f, 'paso', fx.step(), 0.02 if key == 'carp' else 0.014, 0.6 * pan)
# ---- A: the whisper is a breath of cloth; B: the slap on the bench, the shavings, the thumb on the chest
add(4, 'manga', fx.puff(), 0.02, -0.2); add(66, 'manos', fx.puff(), 0.025)
add(B['slap'], 'palmada', fx.thud(), 0.09); add(B['slap'], 'banco', fx.creak(0.25, 150), 0.03)
for k in range(6): add(B['slap'] + 2 + 2 * k, 'viruta', fx.tick(), 0.012, r.uniform(-0.5, 0.5))
add(B['thumb'], 'pecho', fx.puff(), 0.03)
# ---- C: the toast (three clinks), the fingers drumming on the table by the empty stool
for k in range(3): add(B['toast'] + k * 2, 'brindis', fx.tick(), 0.03, (k - 1) * 0.3)
for f in range(B['drum0'], 272, 4): add(f, 'dedos', fx.tick(), 0.012, 0.3)
# ---- D: three knocks on his own door; he walks to the bars; he jumps back
for f in E['knocks']: add(f, 'aldaba', fx.thud(True), 0.08, 0.2)
add(B['jump'], 'salto', fx.whoosh(0.35), 0.05); add(B['jump'] + 8, 'pies', fx.step(), 0.04)
# ---- E: the drone comes down from the lantern; the cap off and on; the stamps; the staff on the shoulder; the scroll unrolling and running on
add(396, 'aire', fx.whoosh(2.2), 0.04)
add(B['doff'], 'gorro', fx.whoosh(0.25), 0.03, -0.3); add(B['hatBack'], 'gorro', fx.puff(), 0.02, -0.3)
for f in E['stamps']: add(f, 'pisotón', fx.thud(), 0.06, r.uniform(-0.2, 0.2))
add(B['staff'], 'bastón', fx.tick(), 0.05, 0.3)
add(B['unroll'], 'papel', fx.scrape(1.4), 0.04, 0.2); add(B['unroll'] + 18, 'rollo', fx.drag(1.3), 0.03, 0.4)
# ---- F: four bowls up at once; the oath
for k in range(4): add(B['bowls'] + k, 'cuenco', fx.thud(), 0.02, (k - 1.5) * 0.25)
add(B['bowls'] + 1, 'paja', fx.scrape(0.4), 0.015); add(B['shoulder'], 'mano', fx.puff(), 0.03); add(B['oath'], 'manga', fx.whoosh(0.3), 0.035)
# ---- G: the coins into the jailer's hand, the hug that squeezes him, the scolding fingers in step
for k in range(4): add(B['coins'] + 2 * k, 'moneda', fx.shimmer(0.25), 0.02, -0.3)
add(B['hug'], 'abrazo', fx.squelch(), 0.05); add(B['hug'] + 1, 'abrazo', fx.puff(), 0.04)
for k in range(6): add(B['scold'] + 6 * k, 'dedo', fx.whoosh(0.12), 0.012, 0.3 * (-1) ** k)
# ---- H, I: the priest's sleeves; the palms; the powder, the gulp, the head on the table
add(B['plead'] + 8, 'manga', fx.puff(), 0.025, -0.3); add(B['palms'], 'manos', fx.puff(), 0.02)
add(B['powder'], 'polvo', fx.shimmer(0.5), 0.02, 0.3); add(B['gulp'], 'trago', fx.glug(), 0.035); add(B['slump'] + 2, 'mesa', fx.thud(), 0.06)
# ---- J, K: the bed's creak as he wakes; the jolt; the stretch; Matteo sits; the plane in the air; the spiral eyes
add(B['wake'], 'cama', fx.creak(0.5, 120), 0.03); add(B['shock'], 'sobresalto', fx.whoosh(0.3), 0.05)
add(B['stretch'], 'estirar', fx.creak(0.45, 140), 0.025); add(B['sigh'], 'aire', fx.whoosh(0.6), 0.02)
add(B['sit'] + 6, 'cama', fx.creak(0.6, 110), 0.035); add(B['plane'], 'cepillo', fx.scrape(0.3), 0.025, 0.3); add(B['dizzy'], 'giro', fx.chirp(0.4, 900, 1400), 0.012)
# ---- L: up the facade, the papers rustle in the windows; the pins on the plan
add(1312, 'aire', fx.whoosh(2.8), 0.035); add(B['point'], 'alfiler', fx.tick(), 0.025)
for k in range(4): add(B['paper'] + k, 'papel', fx.scrape(0.2), 0.012, r.uniform(-0.6, 0.6))
# ---- M: each greeting a raised hand; the argument; the whole street turns at once; the nod
for g in B['greets']: add(g, 'saludo', fx.whoosh(0.2), 0.02, r.uniform(-0.5, 0.5))
add(B['argue'], 'dedo', fx.whoosh(0.15), 0.03); add(B['shrug'], 'hombros', fx.puff(), 0.03, -0.3)
for k in range(10): add(B['turnAll'] + r.uniform(0, 4), 'giro', fx.scrape(0.18), 0.012, r.uniform(-0.8, 0.8))
add(B['nod'], 'asiente', fx.puff(), 0.02)
# ---- N: the toolbox and the crate set down on the cart; the architect on tiptoe
add(B['toolbox'], 'caja', fx.thud(True), 0.06, -0.3); add(B['toolbox'] + 1, 'herramientas', fx.tick(), 0.02, -0.3)
add(B['crate'], 'cajón', fx.thud(True), 0.07, -0.3); add(B['crate'] + 2, 'carro', fx.creak(0.4, 120), 0.025, -0.3)
for k in range(4): add(B['tiptoe'] + 10 * k + 6, 'puntillas', fx.tick(), 0.01, 0.4)
# ---- the bed: an original little tune (plucked lute and flute) on a major scale with a flat seventh; silences on the turns
MIX = [0, 2, 4, 5, 7, 9, 10]
parts = [(0, 'pizz', 0.3), (164, 'soft', 0.34), (273, 'stop', 0), (300, 'soft', 0.36), (396, 'pizz', 0.3), (497, 'chase', 0.24), (546, 'pizz', 0.3), (597, 'soft', 0.36),
         (709, 'jig', 0.24), (854, 'soft', 0.36), (945, 'stop', 0), (993, 'soft', 0.36), (1037, 'stop', 0), (1060, 'soft', 0.34), (1119, 'pizz', 0.3), (1273, 'stop', 0),
         (1312, 'feast', 0.26), (1421, 'jig', 0.26), (1568, 'pizz', 0.3), (1626, 'stop', 0), (1650, 'soft', 0.36), (1725, 'pizz', 0.3), (F, '', 0)]
tune = [[4, None, 5, 4, 2, None], [0, None, 1, 2, None, None], [4, 6, 7, 6, 4, None], [2, None, 1, 0, None, None]]
synth.band_bed(str(p / 'bed.wav'), N / sr, parts, tune, [0, 3, 4, 0], scale=MIX, root=62)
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

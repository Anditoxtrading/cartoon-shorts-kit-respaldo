# Carta canta · the mix. Voice untouched; effects synthesised on the frames of the animation code
# (audio/eventos.json comes from eventos.ts); a very quiet original bed. No effect sounds like a voice.
#   python shorts/carta_canta/mezcla.py   ->  shorts/carta_canta/audio/mix.wav, cues.json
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
r = np.random.default_rng(1864)
voice = stereo(read_audio(here / 'voice_es.wav')[0]); voice = np.pad(voice, ((0, 0), (0, max(0, N - voice.shape[1]))))[:, :N]
print('voz', integrated(voice), true_peak(voice), flush=True)
sfx = np.zeros((2, N), dtype=np.float32); bed = np.zeros_like(sfx); cues = []
modes, shots = E['modes'], E['shots']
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
# ---- beds: open air by the wall and on the road (wind), the hacienda (a soft field air), the patio in Lima (a little fountain), the sand in row 19
wall, field, patio = on_shot('A', 'B', 'F', 'G', 'H', 'I', 'J', 'K', 'S', 'V'), on_shot('C', 'D', 'E', 'Q'), on_shot('L', 'M', 'N', 'O', 'P', 'R', 'T', 'U')
for j in (-1, 1):
    wind = fx.bp(r.normal(size=N), 140, 700) * (0.7 + 0.3 * np.sin(2 * np.pi * 0.11 * t + j)); wind = wind / np.std(wind)
    leaves = fx.bp(r.normal(size=N), 1800, 5000) * (0.5 + 0.5 * np.sin(2 * np.pi * 0.23 * t + 2 * j)) ** 2; leaves = leaves / np.std(leaves)
    water = fx.bp(r.normal(size=N), 900, 4200) * (0.8 + 0.2 * np.sin(2 * np.pi * 3.1 * t + j)); water = water / np.std(water)
    lay(bed, 0, wind * 0.006 * wall + leaves * 0.004 * field + wind * 0.003 * field + water * 0.004 * patio, 1, 0.5 * j)
for f in range(14, F, 41):
    if shots[f] in ('C', 'D', 'E', 'Q') and r.random() < 0.6: add(f + r.uniform(0, 8), 'pájaro', fx.chirp(0.07, 3400, 4600), 0.005, r.uniform(-0.8, 0.8))
    if shots[f] in ('L', 'M', 'N', 'O', 'P', 'R', 'T', 'U') and r.random() < 0.35: add(f + r.uniform(0, 8), 'gorrión', fx.chirp(0.05, 4200, 3600), 0.004, r.uniform(-0.8, 0.8))
# ---- footfalls of every walk (from the feet in actuacion.ts); sand by the wall and on the road, tiles in the patio
for f, key, pan in E['steps']: add(f, 'paso', fx.scrape(0.12) if shots[f] in ('F', 'G', 'K', 'S') else fx.step(), 0.014, 0.6 * pan)
# ---- A, V: the letter slides into the gap (paper on adobe), the shh, the band tied round the seal
add(B['push0'], 'papel', fx.scrape(0.35), 0.03, -0.3); add(B['insert'], 'papel', fx.scrape(0.35), 0.03, -0.3)
for f in B['shh']: add(f, 'dedo', fx.whoosh(0.2), 0.012, -0.2)
for f in B['tie']: add(f, 'nudo', fx.whoosh(0.15), 0.012, -0.2)
# ---- C, D: the finger wag, the letter shaken, ten melons thump into the baskets, the flick and the catch
add(B['wag'], 'dedo', fx.whoosh(0.2), 0.02); add(B['shakeLetter'], 'papel', fx.scrape(0.25), 0.025)
for f in E['tossLand']: add(f, 'melón', fx.thud(False), 0.035, r.uniform(-0.3, 0.3))
add(B['flick'], 'papel', fx.whoosh(0.3), 0.03); add(B['catch'], 'atrapa', fx.tick(), 0.03); add(B['sniff'], 'olfateo', fx.puff(), 0.012)
# ---- E: baskets up on the backs, the glint of the letter in the belt
add(B['hop'], 'cesto', fx.creak(0.35, 260, True), 0.025, -0.2); add(B['hop'] + 2, 'cesto', fx.creak(0.35, 240, True), 0.022, 0.2)
add(B['glint'], 'destello', fx.shimmer(0.5), 0.014)
for k in range(0, 200, 16): add(340 + k + r.uniform(0, 4), 'cesto', fx.creak(0.25, 300, True), 0.006, r.uniform(-0.4, 0.4))
# ---- F, G: the melon smelt, the letter into the hole, the melon cracked on a knee (juice and seeds), the chewing
add(B['smell'], 'olfateo', fx.puff(), 0.015); add(B['hole'], 'papel', fx.scrape(0.3), 0.03, -0.3)
for f in E['bursts']: add(f, 'crack', fx.pop(False), 0.07); add(f + 1, 'jugo', fx.splash(False), 0.045); [add(f + 3 + k * 2 + r.uniform(0, 2), 'pepita', fx.plip(), 0.012, r.uniform(-0.6, 0.6)) for k in range(6)]
for f0 in (652, 1010):
    for k in range(5): add(f0 + k * 7, 'mastica', fx.squelch(), 0.01, 0.1)
# ---- H, I, J, K: the letter pulled out, the high five, the gulp, pushed in again
add(700, 'papel', fx.scrape(0.3), 0.03); add(B['highFive'], 'choca', fx.clap(), 0.07)
add(B['gulp'], 'trago', fx.glug(), 0.04); add(B['push2'], 'papel', fx.scrape(0.3), 0.03, -0.3)
# ---- L, M: the baskets set down, the seal snapped (crumbs), the giant letter rises with a bang and drops, the fear
add(B['setDown'], 'cesto', fx.thud(False), 0.03, -0.3); add(B['setDown'] + 2, 'cesto', fx.thud(False), 0.026, 0.3)
for f in E['crumbs']: add(f - 2, 'lacre', fx.pop(True), 0.04); [add(f + k * 2 + r.uniform(0, 2), 'migas', fx.tick(), 0.012, r.uniform(-0.5, 0.5)) for k in range(5)]
add(E['giantUp'], 'gigante', fx.whoosh(0.6), 0.05); add(E['giantUp'] + 12, 'gigante', fx.boom(1.2), 0.07); add(E['giantUp'] + 2, 'papel', fx.creak(0.8, 140, True), 0.03)
add(E['giantDown'], 'baja', fx.whoosh(0.3), 0.03)
# ---- N, O, P: they fall on their backs, the melons roll, the pointing, the letter smoothed
add(B['fall'], 'caída', fx.thud(True), 0.07); add(B['fall'] + 2, 'caída', fx.thud(False), 0.05)
for k in range(8): add(B['roll'] + k * 4 + r.uniform(0, 3), 'rueda', fx.thud(False), 0.012, r.uniform(-0.6, 0.6))
add(B['roll'] + 6, 'rodar', fx.drag(1.2), 0.02); add(B['point'], 'señala', fx.whoosh(0.25), 0.02)
for f in B['smooth']: add(f, 'alisa', fx.scrape(0.3), 0.02)
# ---- Q, R: the quill scratches one circle at a time; each melon lands as its circle closes
for f in E['quill']: add(f, 'pluma', fx.scrape(0.18), 0.022, 0.1)
for f in E['circleLand']: add(f, 'melón', fx.thud(False), 0.02, -0.3)
# ---- S: the sand brushed off the letter
add(B['sandSweep'][0], 'arena', fx.scrape(0.9), 0.025); add(B['sandSweep'][0] + 14, 'arena', fx.scrape(0.7), 0.02)
# ---- T, U: the patron counts with a finger (a tap per melon), taps the letter; the halo shimmer
for f in E['count']: add(f, 'cuenta', fx.tick(), 0.02, -0.2)
for k in range(3): add(B['tap'] + k * 5, 'golpecito', fx.tick(), 0.025)
add(B['halo'], 'halo', fx.shimmer(1.2), 0.025)
# ---- cuts: a soft air at each place change; the flights: a long soft rush under each one
for c in E['cuts'][1:]: add(c, 'aire', fx.whoosh(0.35), 0.012)
for a, b in E['flights']:
    if b - a >= 30: add(a + 4, 'vuelo', fx.whoosh(min(2.5, (b - a) / 30 * 0.6)), 0.016)
# ---- the bed: an original little tune (plucked strings and a reed), Dorian; a stop before the giant letter
parts = [(0, 'pizz', 0.3), (124, 'soft', 0.34), (209, 'jig', 0.26), (334, 'march', 0.28), (551, 'pizz', 0.3), (682, 'soft', 0.34), (775, 'feast', 0.26), (801, 'pizz', 0.3),
         (911, 'soft', 0.34), (1030, 'march', 0.28), (1103, 'soft', 0.34), (1160, 'stop', 0), (1215, 'pizz', 0.3), (1385, 'soft', 0.34), (1554, 'pizz', 0.3), (1668, 'soft', 0.36),
         (1726, 'feast', 0.26), (1762, 'pizz', 0.3), (F, '', 0)]
tune = [[0, None, 2, 4, 3, None], [2, None, 1, 0, None, None], [4, 5, 4, 2, 3, None], [1, None, 0, None, None, None]]
synth.band_bed(str(p / 'bed.wav'), N / sr, parts, tune, [0, 3, 4, 0], root=64)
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

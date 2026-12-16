# La campana que reconocía ladrones · the mix. Voice untouched; effects synthesised on the frames of the animation code
# (audio/eventos.json comes from eventos.ts); a very quiet original bed on a pentatonic scale. The bell NEVER rings: no metal ring anywhere.
#   python shorts/campana_de_tinta/mezcla.py   ->  shorts/campana_de_tinta/audio/mix.wav, cues.json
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
r = np.random.default_rng(1077)
voice = stereo(read_audio(here / 'voice_es.wav')[0]); voice = np.pad(voice, ((0, 0), (0, max(0, N - voice.shape[1]))))[:, :N]
print('voz', integrated(voice), true_peak(voice), flush=True)
sfx = np.zeros((2, N), dtype=np.float32); bed = np.zeros_like(sfx); cues = []
modes = E['modes']
def per_sample(track):
    x = np.repeat(np.asarray(track, dtype=np.float32), 1600)[:N]; k = np.ones(6400) / 6400; return np.convolve(x, k, 'same')
def lay(dest, f, x, k, pan=0.0):
    i = round(f * 1600)
    if i >= N or len(x) == 0: return
    x = x[:N - i]; dest[:, i:i + len(x)] += np.array([[1 - pan], [1 + pan]]) * x * k
def add(f, name, x, k, pan=0.0):
    x = np.asarray(x, dtype=np.float64); x = x / (np.max(np.abs(x)) + 1e-8); lay(sfx, f, x, k, pan); cues.append([int(f), name])
night = per_sample([m == 'night' for m in modes]); out = 1 - night
# ---- beds: the hall at night (a soft room tone, a far cricket now and then); the street and yard by day (light wind, far birds-like ticks); dusk (wind)
t = np.arange(N) / sr
for j in (-1, 1):
    room = fx.lp(r.normal(size=N), 260); room = room / np.std(room)
    wind = fx.bp(r.normal(size=N), 140, 700); wind = wind / np.std(wind)
    lay(bed, 0, room * 0.006 * night + wind * (0.004 + 0.0015 * np.sin(t * 0.8 + j)) * out, 1, 0.5 * j)
for f in range(30, F, 47):
    if modes[f] == 'night' and r.random() < 0.55: add(f + r.uniform(0, 8), 'grillo', fx.tick(), 0.008, r.uniform(-0.8, 0.8))
for f in range(220, 640, 29):
    if r.random() < 0.6: add(f + r.uniform(0, 6), 'pájaro', fx.chirp(0.07, 3200, 4200), 0.006, r.uniform(-0.8, 0.8))
# ---- A, B: the cloth of the slit as the hand goes in; the guards' sleeves
add(2, 'tela', fx.scrape(0.5), 0.03, -0.2); add(42, 'tela', fx.scrape(0.7), 0.035, -0.2)
add(72, 'aire', fx.whoosh(0.8), 0.02)
for f in (150, 172, 178): add(f, 'manga', fx.puff(), 0.025, -0.3)
# ---- C: the street: the hand, the cord snaps, the roll whisked away; seven turn at once; hands on hearts
add(B['grab'] - 6, 'seda', fx.scrape(0.4), 0.03, 0.2); add(B['snap'], 'cuerda', fx.tick(), 0.06, 0.2); add(B['snap'] + 3, 'aire', fx.whoosh(0.35), 0.04, 0.2)
add(B['turn'], 'giro', fx.whoosh(0.3), 0.05); add(B['turn'] + 2, 'pies', fx.step(), 0.04)
for i in range(7): add(B['oath'] + i, 'pecho', fx.puff(), 0.012, (i - 3) * 0.12)
# ---- D-F: the yard: the scratch under the cap, the empty hands, the point, the glint on the temple, the hush, the gulp, the pretend ring (a hand shake, no bell)
for f in range(B['scratch'] + 6, B['scratch'] + 30, 5): add(f, 'rascar', fx.scrape(0.12), 0.012)
add(B['open'] + 4, 'manos', fx.puff(), 0.03); add(B['point'], 'manga', fx.whoosh(0.3), 0.035)
add(440, 'aire', fx.whoosh(1.3), 0.04); add(B['glint'], 'destello', fx.shimmer(0.8), 0.03)
add(B['hush'] + 4, 'manga', fx.puff(), 0.02)
for i in range(7): add(B['gulp'] + 2 * i + 3, 'trago', fx.pop(False), 0.012, (i - 3) * 0.12)
for f in range(B['ring'] + 4, 634, 6): add(f, 'manga', fx.puff(), 0.012, 0.2)
# ---- G: the procession at dusk: drums on the beats, footfalls, the hand burner's chain; the bell set down on wood (a dull knock, no ring); the kneeling
for f, pan in E['drums']: add(f, 'tambor', fx.thud(True), 0.07 if f >= 670 else 0.05, pan)
for f in E['steps']: add(f, 'paso', fx.step(), 0.016, r.uniform(-0.3, 0.3))
for f in range(640, 712, 16): add(f, 'cadena', fx.tick(), 0.008, -0.4)
add(B['setDown'] + 10, 'madera', fx.creak(0.35, 130), 0.04); add(B['setDown'] + 12, 'apoyo', fx.thud(), 0.05)
for f in (B['kneelJudge'] + 9, B['kneelGuards'] + 10, B['kneelGuards'] + 12, B['kneelClerk'] + 9): add(f, 'rodilla', fx.thud(), 0.03, r.uniform(-0.3, 0.3))
# ---- H: the black curtain drawn along its rod; I: a rustle at the slit, then nothing; J: each one breathes out
for f in E['slide'][::3]: add(f, 'anillas', fx.scrape(0.15), 0.014)
add(B['slitIn'], 'tela', fx.scrape(0.5), 0.03)
for f in E['PASS']: add(f, 'tela', fx.scrape(0.25), 0.014, r.uniform(-0.4, 0.4))
# ---- K: the elbow on the curtain: a soft thump of cloth, and nothing else
add(E['BUMP'], 'codo', fx.puff(), 0.06, 0.3); add(E['BUMP'] + 1, 'tela', fx.scrape(0.3), 0.03, 0.3)
# ---- M, N: seven hands up at once; the shine; the hand hidden
add(B['handsUp'], 'manos', fx.whoosh(0.3), 0.04)
add(E['glowOn'], 'brillo', fx.shimmer(1.4), 0.045)
add(B['hide'], 'aire', fx.whoosh(0.25), 0.03)
# ---- O: the brush strokes on the bronze, the wink
for f in E['brush']: add(f, 'brocha', fx.scrape(0.3), 0.03, -0.2)
add(B['wink'] + 2, 'guiño', fx.tick(), 0.03)
# ---- P, Q: inside the curtain: a palm on wet ink; the thief's hand stops in the air (silence), goes out clean
add(B['touch'], 'palma', fx.squelch(), 0.05); add(1520, 'tela', fx.scrape(0.4), 0.025)
add(B['thiefIn'], 'tela', fx.scrape(0.4), 0.025); add(B['thiefOut'], 'tela', fx.scrape(0.3), 0.02)
# ---- R: on his knees; the roll drops out of his sleeve
add(B['kneelThief'] + 8, 'rodilla', fx.thud(), 0.05); add(B['rollLand'], 'rollo', fx.thud(), 0.04); add(B['rollLand'] + 2, 'rollo', fx.scrape(0.35), 0.02)
# ---- S: seven hands up; the camera flies back to the slit (the loop)
add(1750, 'manos', fx.whoosh(0.3), 0.035); add(1790, 'brillo', fx.shimmer(1.0), 0.035); add(1800, 'aire', fx.whoosh(1.1), 0.04)
# ---- the bed: an original small tune on a pentatonic scale (plucked string and flute), drums under the procession, silences on "nada"
PENTA = [0, 2, 4, 7, 9]
parts = [(0, 'soft', 0.34), (212, 'pizz', 0.28), (338, 'soft', 0.32), (545, 'pizz', 0.3), (635, 'march', 0.3), (791, 'soft', 0.36), (868, 'stop', 0), (892, 'pizz', 0.3),
         (994, 'jig', 0.24), (1091, 'stop', 0), (1148, 'soft', 0.34), (1255, 'feast', 0.26), (1306, 'pizz', 0.3), (1424, 'soft', 0.38), (1566, 'stop', 0), (1693, 'soft', 0.34), (F, '', 0)]
tune = [[2, None, 4, 3, None, 2], [1, None, 0, 1, None, None], [4, 5, 4, 2, None, 3], [2, None, None, None, None, None]]
synth.band_bed(str(p / 'bed.wav'), N / sr, parts, tune, [0, 3, 2, 0], scale=PENTA, root=64)
music = stereo(read_audio(p / 'bed.wav')[0])[:, :N]; music = np.pad(music, ((0, 0), (0, N - music.shape[1])))
music *= 10 ** ((-38.5 - integrated(music)) / 20)
sfx *= 10 ** ((-30 - integrated(sfx)) / 20); bed *= 10 ** ((-36 - integrated(bed)) / 20)
sfx = sfx * np.minimum(1, 0.2 / np.maximum(1e-6, np.abs(sfx)))
back_ = sfx + bed + music
# word_check: three words lost under the effects and the music (f194 «reírse. Verás», f586 «calla», f1068 «servía»): 6 dB down there
duck = np.ones(N)
for fc, g in ((194, 0.2), (586, 0.5), (1068, 0.2)):
    i0, i1 = int((fc - 18) * 1600), int((fc + 18) * 1600); duck[i0:i1] = g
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

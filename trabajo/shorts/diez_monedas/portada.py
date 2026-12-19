# Las diez monedas · the thumbnail: its own frame (THUMB = 7000: the judge in the night river holding up a coin by torchlight, the merchant laughing on the bridge)
# with two lines of title, plus a strip that tests it at 120 px and in the 3:4 crop.
#   python shorts/elefantes_metelo/portada.py
from pathlib import Path
import subprocess as sp, shutil
p = Path('out/diez'); d = Path('deliver'); d.mkdir(exist_ok=True)
raw = p / 'film1080' / '7000.jpg'; name = 'Las_diez_monedas'
shutil.copyfile(raw, d / f'{name}_miniatura_sin_texto.jpg')
text = (p / 'es.ass').read_text(encoding='utf-8-sig').split('Dialogue:')[0]
for y, size, color, label in [(330, 130, 'FFFFFF', 'GASTÓ 50'), (500, 150, '3BD8FF', 'POR BUSCAR 10')]:
    text += 'Dialogue: 0,0:00:00.00,0:00:01.00,Palabra,,0,0,0,,{' + rf'\pos(540,{y})\frz2.2\fs{size}\1c&H00{color}&\bord15\shad10\3c&H00250F18&\4c&H001D1118&' + '}' + label + '\n'
(p / 'title.ass').write_text(text, encoding='utf-8-sig')
def ff(args): sp.run(['ffmpeg', '-loglevel', 'error', '-y'] + list(map(str, args)), check=True)
thumb = d / f'{name}_miniatura.jpg'
ff(['-i', raw, '-vf', 'ass=out/diez/title.ass', '-q:v', 1, '-frames:v', 1, thumb])
ff(['-i', thumb, '-filter_complex', '[0:v]split=4[a][b][c][e];[a]scale=297:528[x];[b]crop=1080:1440:0:240,scale=258:344,pad=258:528:0:0[y];[c]scale=120:213,pad=120:528:0:0[w];[e]scale=70:124,pad=70:528:0:0[j];[x][y][w][j]hstack=inputs=4', '-frames:v', 1, p / 'portada_prueba.jpg'])
print('OK', thumb)

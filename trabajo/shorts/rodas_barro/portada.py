# La torre del barro · the thumbnail: its own frame (THUMB = 7000: two muddy soldiers in front of the leaning tower)
# with two lines of title, plus a strip that tests it at 120 px and in the 3:4 crop.
#   python shorts/rodas_barro/portada.py
from pathlib import Path
import subprocess as sp, shutil
p = Path('out/rodas'); d = Path('deliver'); d.mkdir(exist_ok=True)
raw = p / 'final3' / '7000.jpg'; name = 'La_torre_que_se_hundio'
shutil.copyfile(raw, d / f'{name}_miniatura_sin_texto.jpg')
text = (p / 'es.ass').read_text(encoding='utf-8-sig').split('Dialogue:')[0]
for y, size, color, label in [(300, 196, 'FFFFFF', 'TORRE'), (490, 196, '3BD8FF', 'HUNDIDA')]:
    text += 'Dialogue: 0,0:00:00.00,0:00:01.00,Palabra,,0,0,0,,{' + rf'\pos(540,{y})\frz2.2\fs{size}\1c&H00{color}&\bord15\shad10\3c&H00250F18&\4c&H001D1118&' + '}' + label + '\n'
(p / 'title.ass').write_text(text, encoding='utf-8-sig')
def ff(args): sp.run(['ffmpeg', '-loglevel', 'error', '-y'] + list(map(str, args)), check=True)
thumb = d / f'{name}_miniatura.jpg'
ff(['-i', raw, '-vf', 'ass=out/rodas/title.ass', '-q:v', 1, '-frames:v', 1, thumb])
ff(['-i', thumb, '-filter_complex', '[0:v]split=4[a][b][c][e];[a]scale=297:528[x];[b]crop=1080:1440:0:240,scale=258:344,pad=258:528:0:0[y];[c]scale=120:213,pad=120:528:0:0[w];[e]scale=70:124,pad=70:528:0:0[j];[x][y][w][j]hstack=inputs=4', '-frames:v', 1, p / 'portada_prueba.jpg'])
print('OK', thumb)

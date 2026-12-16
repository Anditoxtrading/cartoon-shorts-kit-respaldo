from pathlib import Path
import subprocess as sp,shutil
p=Path('out/muneca_edison')
d=Path('deliver')
raw=p/'pelicula/9001.jpg'
shutil.copyfile(raw,d/'Muneca_sin_texto.jpg')
text=(p/'es.ass').read_text(encoding='utf-8-sig').split('Dialogue:')[0]
for y,size,color,label in [(354,174,'FFFFFF','¿QUIÉN'),(509,174,'36E1FF','LA CALLÓ?')]:
 text+='Dialogue: 0,0:00:00.00,0:00:01.00,Palabra,,0,0,0,,{'+rf'\pos(540,{y})\frz2.2\fs{size}\1c&H00{color}&\bord15\shad10\3c&H00250F18&\4c&H001D1118&'+'}'+label+'\n'
(p/'title.ass').write_text(text,encoding='utf-8-sig')
def ff(args):sp.run(['ffmpeg','-loglevel','error','-y']+list(map(str,args)),check=True)
thumb=d/'Muneca_miniatura.jpg'
ff(['-i',raw,'-vf','ass=out/muneca_edison/title.ass','-q:v',1,'-frames:v',1,thumb])
ff(['-i',thumb,'-filter_complex','[0:v]split=4[a][b][c][d];[a]scale=297:528[x];[b]crop=1080:1440:0:240,scale=258:344,pad=258:528:0:0[y];[c]scale=120:213,pad=120:528:0:0[w];[d]scale=70:124,pad=70:528:0:0[j];[x][y][w][j]hstack=inputs=4','-frames:v',1,p/'cubierta.jpg'])



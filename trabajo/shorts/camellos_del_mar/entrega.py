from pathlib import Path
import subprocess as sp, json, numpy as np,shutil
from PIL import Image, ImageDraw
p=Path('out/camellos')
s=Path(__file__).parent
d=Path('deliver')
video=d/'camellos_del_mar_es_1080.mp4'
temp=p/'ajustado.mp4'
def run(cmd):
 return sp.check_output(cmd)
def metadata(x):
 return json.loads(run(['ffprobe','-v','error','-show_entries','stream=codec_name,nb_frames,width,height,duration,r_frame_rate,sample_rate','-of','json',str(x)]))['streams']
assert metadata(video)[0]['nb_frames']=='1850'
if (s/'audio/final.wav').exists():
 run(['ffmpeg','-v','error','-y','-i',str(video),'-i',str(s/'audio/final.wav'),'-map','0:v:0','-map','1:a:0','-c:v','copy','-c:a','aac','-b:a','192k','-movflags','+faststart',str(temp)])
 assert metadata(temp)[0]['nb_frames']=='1850'
 temp.replace(video)
print(metadata(video))
for f in [video,d/'camellos_del_mar_es_miniatura.jpg',d/'camellos_del_mar_miniatura_limpia.jpg']:
 shutil.copy2(f,Path('Videos finales')/f.name)
 shutil.copy2(f,Path('C:/workspace')/f.name)
shutil.copyfile(s/'publicacion.txt','C:/workspace/camellos_del_mar_publicacion.txt')
# Decodificar la entrega, incluidas las uniones y el vuelo.
raw=run(['ffmpeg','-v','error','-threads','2','-i',str(video),'-vf','scale=144:256:flags=area','-pix_fmt','rgb24','-f','rawvideo','-'])
a=np.frombuffer(raw,dtype=np.uint8).reshape(-1,256,144,3)
assert len(a)==1850
ix=[0,45,110,164,248,299,336,382,429,474,520,612,718,828,920,1000,1068,1158,1241,1306,1416,1514,1602,1690,1815]
sheet=Image.new('RGB',(750,1360))
for j,k in enumerate(ix):
 x=150*(j%5);y=272*(j//5)
 sheet.paste(Image.fromarray(a[k]),(x,y));ImageDraw.Draw(sheet).text((x+6,y+256),str(k))
sheet.save(p/'montaje.jpg',quality=92)
loop=Image.new('RGB',(792,316))
idx=list(range(1838,1850))+list(range(6))
for j,k in enumerate(idx):loop.paste(Image.fromarray(a[k]).resize((88,157)),(88*(j%9),158*(j//9)))
loop.save(p/'bucle.jpg',quality=94)
diff=np.array([np.abs(a[i].astype('int16')-a[i-1]).mean() for i in range(len(a))])
luma=a.mean(axis=(1,2,3))
print('Loop MAD',diff[0],'Fly MAD min, max',diff[300:553].min(),diff[300:553].max(),'frozen',int((diff<.01).sum()),'luma range',min(luma),max(luma))
print('Largest changes',np.argsort(diff)[-15:])
print('Video size',video.stat().st_size)

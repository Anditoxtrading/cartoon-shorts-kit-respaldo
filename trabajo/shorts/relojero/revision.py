from pathlib import Path
import json, numpy as np,subprocess as sp
from PIL import Image,ImageDraw
p=Path('out/relojero')
final=Path('deliver/El_relojero_que_vendia_minutos.mp4')
d=Path(__file__).parent
out=(p/'flaws')
if (out/'flaws.json').exists():
 events=json.loads((out/'flaws.json').read_text())['events']
 print('Avisos',len(events),{k:sum(a['kind']==k for a in events) for k in ['pop','flicker']})
 frames=[]
 for event in events:
  if all(abs(event['f']-n)>15 for n in frames):frames.append(event['f'])
  if len(frames)>=10:break
 print('Muestra',frames)
 for j in range(0,len(frames),5):
  sheet=Image.new('RGB',(796,5*294));dr=ImageDraw.Draw(sheet)
  for i,f in enumerate(frames[j:j+5]):
   for a in range(5):
    q=Image.open(p/'pelicula'/f'{f+a-2}.jpg');q.thumbnail((157,279))
    sheet.paste(q,(a*159,i*294));dr.text((a*159,i*294+278),str(f+a-2),'white')
  sheet.save(p/f'dinamica{j//5}.jpg',quality=90)
 for i in range(2):
  sheet=Image.new('RGB',(792,848))
  for a in range(4):
   f=out/('flaw_%02d.jpg'%(4*i+a))
   if f.exists():
    q=Image.open(f);q.thumbnail((792,210));sheet.paste(q,(0,a*212))
  sheet.save(p/f'fallos{i}.jpg',quality=92)
s=Image.new('RGB',(800,574));arr=[]
for j,f in enumerate([2089,2090,2091,2092,2093,0,1,2,3,4]):
 q=Image.open(p/'pelicula'/f'{f}.jpg');q.thumbnail((160,284));s.paste(q,(j%5*160,j//5*286));arr.append(np.asarray(q,dtype=float))
s.save(p/'loop.jpg',quality=91)
print('Diferencias bucle',np.round(np.mean(np.abs(np.diff(arr,axis=0)),axis=(1,2,3)),2))
cmd=['ffprobe','-v','error','-select_streams','v:0','-show_entries','frame=best_effort_timestamp_time','-of','json',str(final)]
times=np.array([float(f['best_effort_timestamp_time']) for f in json.loads(sp.check_output(cmd))['frames']])
assert len(times)==2094 and np.allclose(times,np.arange(2094)/30,atol=.000002,rtol=0)
print('Tiempos correctos',len(times))


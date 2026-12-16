from pathlib import Path
import subprocess as sp,json,cv2,numpy as np,sys
d=Path(__file__).parent
p=Path('out/muneca_edison')
movie=Path('deliver/La_muneca_que_perdio_la_voz.mp4')
frames=[5,62,114,163,195,263,337,389,477,542,615,690,724,794,831,870,913,941,1013,1090,1158,1198,1214,1280,1369,1468,1531,1590,1657,1685,1759,1816]
def save(name,im):
 cv2.imencode('.jpg',im,[1,94])[1].tofile(str(d/name))
def sheet(frames,arr,n,size,file):
 w,h=size
 panel=np.zeros((h*((len(frames)+n-1)//n),w*n,3),dtype=np.uint8)
 for i,f in enumerate(frames):
  x=(i%n)*w;y=(i//n)*h
  panel[y:y+h,x:x+w]=cv2.resize(arr[f],size,interpolation=cv2.INTER_AREA)
  cv2.putText(panel,str(f),(x+3,y+h-5),0,.45,(0,240,255),1,cv2.LINE_AA)
 save(file,panel)
if 'check' in sys.argv:
 a=json.loads((d/'audio/cues.json').read_text())
 shocks=json.loads((p/'shocks.json').read_text())
 assert [i for i,b in a if b=='roce de cera']==shocks
 cam=json.loads((p/'camera.json').read_text())
 assert all(cam[i][-1]==max(c[-1] for c in cam[i-4:i+5]) for i in shocks)
 caps=json.loads((d/'audio/captions_es.json').read_text())
 assert all(i['endExclusive']==j['start'] for i,j in zip(caps,caps[1:]))
 mask={'shots':[{'a':a} for a in [0,128,280,440,581,659,756,888,944,1124,1200,1438,1616,1741]],'planned':[[257,262],[499,501],[566,567],[811,813],[858,859],[866,868],[890,892],[900,902],[910,912],[920,922],[930,932],[976,978],[1084,1086],[1446,1447]]}
 (d/'flaw_meta.json').write_text(json.dumps(mask))
 print(len(caps),'palabras',len(shocks),'golpes',len(a),'efectos')
 sys.exit()
if 'avisos' in sys.argv:
 files=list(sorted((p/'flaws').glob('flaw_*.jpg')))
 print('Hojas',len(files))
 if files:
  pages=[]
  for path in files:
   a=cv2.imread(str(path));h,w=a.shape[:2];scale=min(784/w,186/h)
   dest=np.zeros((188,786,3),np.uint8)
   v=cv2.resize(a,(int(w*scale),int(h*scale)),interpolation=cv2.INTER_AREA)
   dest[:v.shape[0],:v.shape[1]]=v;pages.append(dest)
  save('eventos.jpg',np.vstack(pages))
 sys.exit()
vid=cv2.VideoCapture(str(movie))
pics={};prev=None;ds=[];i=0
while True:
 ok,im=vid.read()
 if not ok:break
 small=cv2.resize(im,(144,256),interpolation=cv2.INTER_AREA)
 if i in frames or i<6 or i>=1836:pics[i]=cv2.resize(im,(270,480),interpolation=cv2.INTER_AREA)
 if prev is not None:ds.append(cv2.absdiff(prev,small).mean())
 prev=small;i+=1
assert i==1848,i
print('decodificado',i,'duplicados',np.count_nonzero(np.array(ds)==0),'maximos',np.argsort(ds)[-13:]+1,flush=True)
print('empalme',cv2.absdiff(pics[1847],pics[0]).mean(),flush=True)
for j in range(2):sheet(frames[j*16:j*16+16],pics,4,(196,348),'montaje%d.jpg'%j)
sheet(list(range(1836,1848))+list(range(6)),pics,6,(130,231),'bucle.jpg')

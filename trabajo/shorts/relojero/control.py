import numpy as np,cv2,subprocess as sp,json,sys
from pathlib import Path
p=Path('out/relojero')
d=Path(__file__).parent
final=Path('deliver/El_relojero_que_vendia_minutos.mp4')
def samples(fn):
 return np.frombuffer(sp.check_output(['ffmpeg','-v','error','-i',str(fn),'-vn','-ar','16000','-ac','1','-f','f32le','pipe:1']),np.float32)
voice=samples(d/'audio/voice_es.wav')
sound=samples(final)[:len(voice)]
a=json.loads((d/'audio/captions_es.json').read_text(encoding='utf8'))
assert len(a)==209
match=[]
for w in a:
 l=round(w['start']*16000/30);h=round(w['endExclusive']*16000/30)
 v=voice[l:h];s=sound[l:h];match.append(round(float(v@s/np.sqrt(max(1e-16,(v@v)*(s@s)))),3))
print('Similitud voz mediana',np.median(match),'10%',np.percentile(match,10),'min',min(match),'peores',[(a[i]['text'],a[i]['start'],match[i]) for i in np.argsort(match)[:6]],flush=True)
c=cv2.VideoCapture(str(final));c.set(cv2.CAP_PROP_N_THREADS if hasattr(cv2,'CAP_PROP_N_THREADS') else 0,2)
size=int(c.get(cv2.CAP_PROP_FRAME_COUNT))
assert size==2094
indices=[9,49,120,161,237,271,329,379,425,510,550,602,681,726,761,812,875,948,1039,1107,1162,1260,1335,1376,1451,1509,1559,1654,1716,1782,1917,2026]
sheets=[np.zeros((1408,792,3),np.uint8) for _ in range(2)]
f=0
while f<size:
 if not c.grab():raise RuntimeError(f)
 if f in indices:
  ok,img=c.retrieve();assert ok
  i=indices.index(f)
  u=cv2.resize(img,(198,352),interpolation=cv2.INTER_AREA)
  cv2.putText(u,str(f),(5,346),0,.43,(255,255,255),1,cv2.LINE_AA)
  y,x=divmod(i%16,4);sheets[i//16][y*352:y*352+352,x*198:x*198+198]=u
 f+=1
c.release()
for i,s in enumerate(sheets):cv2.imwrite(str(p/('cierre%d.jpg'%i)),s)
print('Decodificados',f,flush=True)
cap=cv2.VideoCapture(str(p/'revision.mp4'));last=None;diff=[];lum=[]
while True:
 ok,img=cap.read()
 if not ok:break
 v=cv2.cvtColor(img,cv2.COLOR_BGR2GRAY)
 if last is not None:diff.append(np.mean(cv2.absdiff(v,last)))
 last=v;lum.append(v.mean())
print('Min luma',round(min(lum),2),'max',round(max(lum),2),'fotogramas repetidos',sum(np.array(diff)<.02),'mayores cambios',[(i+1,round(float(diff[i]),1)) for i in np.argsort(diff)[-12:]])
assert len(lum)==2094 and min(lum)>10



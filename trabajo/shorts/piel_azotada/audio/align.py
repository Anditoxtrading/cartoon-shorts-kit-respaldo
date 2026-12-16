"""words.json: whisper on 6-12 s pieces cut at pauses, aligned with the approved text (text wins, whisper gives the times)"""
import json,re,unicodedata,difflib
import numpy as np, scipy.io.wavfile as W
from faster_whisper import WhisperModel
from scipy.signal import resample_poly
sr,x=W.read('voice_es.wav'); x=x.astype(np.float32)/(32768 if x.dtype==np.int16 else 1)
if x.ndim>1: x=x.mean(1)
from math import gcd
g=gcd(sr,16000); y=resample_poly(x,16000//g,sr//g)
tot=len(y)/16000
h=320; r=np.array([np.sqrt(np.mean(y[i:i+h]**2)) for i in range(0,len(y)-h,h)])
cuts=[0]
while tot-cuts[-1]>8:
    a,b=int((cuts[-1]+4)/.02),int((cuts[-1]+8)/.02); cuts.append((a+int(np.argmin(r[a:b])))*.02+.01)
cuts.append(tot)
m=WhisperModel('medium',device='cpu',compute_type='int8'); raw=[]
for a,b in zip(cuts,cuts[1:]):
    seg=np.concatenate([np.zeros(4800,np.float32),y[int(a*16000):int(b*16000)],np.zeros(8000,np.float32)])
    s,_=m.transcribe(seg,language='es',word_timestamps=True,beam_size=5,condition_on_previous_text=False,vad_filter=False)
    ws=[(w.word.strip(),w.start+a-.3,w.end+a-.3) for q in s for w in q.words]; raw+=ws; print(f'{a:.2f}',' '.join(w[0] for w in ws))
n=lambda s:re.sub(r'[^a-z0-9]','',unicodedata.normalize('NFD',s.lower()))
L=[l.split() for l in open('../script_es.txt',encoding='utf-8').read().strip().split('\n')]; T=[(w,i) for i,l in enumerate(L) for w in l]
A=[n(t) for t,_ in T]; B=[n(w[0]) for w in raw]; tm=[None]*len(T)
for op,i1,i2,j1,j2 in difflib.SequenceMatcher(None,A,B,False).get_opcodes():
    if op=='equal':
        for k in range(i2-i1): tm[i1+k]=(raw[j1+k][1],raw[j1+k][2])
    elif op=='replace':
        s,e=raw[j1][1],raw[j2-1][2]; ln=[max(2,len(A[i])) for i in range(i1,i2)]; t=s
        for k,i in enumerate(range(i1,i2)): d=(e-s)*ln[k]/sum(ln); tm[i]=(t,t+d); t+=d
        print('fix',[T[i][0] for i in range(i1,i2)],[raw[j][0] for j in range(j1,j2)])
    elif op=='delete': print('MISSING',[T[i][0] for i in range(i1,i2)])
out=[{'w':T[i][0],'s':round(tm[i][0],3),'e':round(tm[i][1],3),'line':T[i][1]+1} if tm[i] else {'w':T[i][0],'s':None,'e':None,'line':T[i][1]+1} for i in range(len(T))]
json.dump(out,open('words.json','w',encoding='utf-8'),ensure_ascii=False,indent=0)
print(len(out),sum(o['s'] is None for o in out),'monotone',all(out[i]['s']<=out[i+1]['s'] for i in range(len(out)-1) if out[i]['s'] is not None and out[i+1]['s'] is not None))
for l in range(1,19): print(l,' '.join(f"{o['w']}@{round((o['s'] or 0)*30)}" for o in out if o['line']==l))

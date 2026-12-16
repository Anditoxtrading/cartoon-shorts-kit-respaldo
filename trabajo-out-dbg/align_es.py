import sys,json,re,difflib,unicodedata
sys.path.insert(0,'audio')
from loudness import read_audio
from scipy import signal
import numpy as np
from faster_whisper import WhisperModel
S=sys.argv[1]
y,_=read_audio(f'{S}/audio/voice_es.wav',48000); y=y.mean(axis=0); dur=len(y)/48000
a=signal.resample_poly(y.astype(np.float32),1,3).astype(np.float32)
m=WhisperModel('medium',device='cpu',compute_type='int8')
segs,_=m.transcribe(a,word_timestamps=True,language='es',vad_filter=False,condition_on_previous_text=False)
H=[(w.word.strip(),w.start,w.end) for s in segs for w in s.words]
json.dump(H,open(f'{S}/audio/whisper_medium_es.json','w',encoding='utf-8'),ensure_ascii=False)
n=lambda t:''.join(c for c in unicodedata.normalize('NFD',t.lower()) if c.isalnum())
L=[l for l in open(f'{S}/script_es.txt',encoding='utf-8').read().split('\n') if l.strip()]
W=[w for l in L for w in l.split()]
T=[None]*len(W)
sm=difflib.SequenceMatcher(None,[n(w) for w in W],[n(h[0]) for h in H],autojunk=False)
ex=0
for i,j,k in sm.get_matching_blocks():
    for d in range(k): T[i+d]=[H[j+d][1],H[j+d][2]]; ex+=1
i=0
while i<len(W):
    if T[i] is None:
        j=i
        while j<len(W) and T[j] is None: j+=1
        s=T[i-1][1] if i else 0; e=T[j][0] if j<len(W) else dur-0.25
        tot=sum(len(W[q]) for q in range(i,j)); t=s
        for q in range(i,j):
            d=(e-s)*len(W[q])/tot; T[q]=[t,t+d]; t+=d
        print('interp',W[i:j],round(s,2),round(e,2)); i=j
    else: i+=1
json.dump([{'w':w,'a':round(t[0],3),'b':round(t[1],3)} for w,t in zip(W,T)],open(f'{S}/audio/words_es.json','w',encoding='utf-8'),ensure_ascii=False,indent=0)
out=[];p=0
for l in L:
    k=len(l.split()); s,e=T[p][0],T[p+k-1][1]; p+=k
    out.append({'s':round(s,3),'e':round(e,3),'f0':round(s*30),'f1':round(e*30),'text':l}); print(out[-1]['f0'],out[-1]['f1'],l)
json.dump(out,open(f'{S}/audio/sentences_es.json','w',encoding='utf-8'),ensure_ascii=False,indent=1)
print('exact',ex,'of',len(W),'dur',dur)
print('HEARD:',' '.join(h[0] for h in H))

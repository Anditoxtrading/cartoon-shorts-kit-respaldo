from pathlib import Path
import json,unicodedata,difflib
d=Path(__file__).parent/'audio'
h=json.loads((d/'whisper_medium_es.json').read_text(encoding='utf8'))
w=json.loads((d/'words_es.json').read_text(encoding='utf8'))
n=lambda s:''.join(x for x in unicodedata.normalize('NFD',s.lower()) if x.isalnum())
print('Duración observada',h[-1],len(w))
sm=difflib.SequenceMatcher(None,[n(t['w']) for t in w],[n(x[0]) for x in h],autojunk=False)
for typ,i,j,k,l in sm.get_opcodes():
 if typ!='equal':print(i,[x['w'] for x in w[i:j]],h[k:l])
assert 59<h[-1][2]<62
assert [t['w'] for t in w]==(d.parent/'voice_es.txt').read_text(encoding='utf8').split()
starts=[max(0,round(t['a']*30)) for t in w]
for i in range(1,len(starts)): starts[i]=max(starts[i-1]+2,starts[i])
cap=[{'text':t['w'],'start':starts[i],'endExclusive':min(starts[i+1] if i+1<len(w) else 1850,max(starts[i]+2,round(t['b']*30)+1))} for i,t in enumerate(w)]
assert all(t['start']<t['endExclusive'] for t in cap)
assert all(sum(t['start']<=f<t['endExclusive'] for t in cap)<=1 for f in range(1850))
(d/'captions_es.json').write_text(json.dumps(cap,ensure_ascii=False,indent=1),encoding='utf8')
print('PASS',len(cap),'intervalos sin solapamiento',cap[-1])

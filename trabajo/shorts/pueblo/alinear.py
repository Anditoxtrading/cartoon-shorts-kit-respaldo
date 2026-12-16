import json,re,difflib,unicodedata
from pathlib import Path
from PIL import ImageFont
d=Path(__file__).parent
p=Path('out/pueblo')
def norm(s):return re.sub('[^a-z0-9]','',unicodedata.normalize('NFD',s.lower()))
words=(d/'script_es.txt').read_text(encoding='utf-8-sig').split()
rec=json.loads((d/'audio/voice_es.json').read_text(encoding='utf-8-sig'))
rec=[w for w in rec if norm(w['w'])]
t=[None]*len(words)
for op,i,j,a,b in difflib.SequenceMatcher(None,list(map(norm,words)),[norm(x['w']) for x in rec],autojunk=False).get_opcodes():
 if op!='equal':print('delta',i,words[i:j],a,[(x['w'],x['a']) for x in rec[a:b]])
 for k in range(i,j):
  if b-a==j-i:t[k]=round(rec[a+k-i]['a']*30)
  elif a<len(rec):t[k]=round(30*(rec[a]['a']+((rec[b]['a'] if b<len(rec) else 72.26)-rec[a]['a'])*(k-i)/(j-i)))
t[0]=0; t[31]=298; t[136]=1245; t[147]=1346
for i in range(1,len(t)):t[i]=max(t[i-1]+2,t[i])
t.append(2170)
print(' '.join(f'{f}:{w}' for f,w in zip(t,words)))
sub=[dict(start=t[i],endExclusive=t[i+1],text=w) for i,w in enumerate(words)]
(d/'audio/captions_es.json').write_text(json.dumps(sub,ensure_ascii=False),encoding='utf8')








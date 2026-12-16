import json,re
from pathlib import Path
d=Path(__file__).parent
p=d.parent/'relojero'
def read(f):return (p/f).read_text(encoding='utf-8-sig')
def save(f,s):(d/f).write_text(s,encoding='utf8')
a=json.loads((d/'audio/voice_es.json').read_text())
ws=(d/'script_es.txt').read_text(encoding='utf-8-sig').split()
assert len(ws)==len(a)==209
frames=[round(i['a']*30) for i in a]+[1836]
for j in range(1,len(a)):frames[j]=max(frames[j],frames[j-1]+2)
save('audio/captions_es.json',json.dumps([dict(text=w,start=frames[j],endExclusive=frames[j+1]) for j,w in enumerate(ws)]))
for j in range(0,len(ws),12):print(' '.join(str(f)+w for f,w in zip(frames[j:j+12],ws[j:j+12])))
for file in ['curva.ts','reparto.ts','subs.py','entrega.py']:
 s=read(file).replace('out/relojero','out/muneca_edison').replace('2094','1848').replace('El_relojero_que_vendia_minutos','La_muneca_que_perdio_la_voz').replace('El relojero que vendía minutos','La muñeca que perdió la voz')
 s=re.sub("special=.*","special='MUÑECA TREN VOZ MEMORIA CRUJIÓ FONÓGRAFO MANIVELA RECITA VENDIDA DEVOLVERLAS APAGANDO CERA AGUJA SACUDIDA DESGASTADA BORRANDO'.split()",s)
 s=s.replace('540,1350','540,1400').replace('1.22,','1.22,')
 save(file,s)


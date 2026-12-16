from pathlib import Path
import json
d=Path(__file__).parent
p=d/'audio/captions_es.json'
a=json.loads(p.read_text())
starts={14:133,35:333,73:666,74:672,80:719,82:738,85:762,103:950,126:1134,133:1166,150:1304,154:1350,165:1454,170:1509}
for i,f in starts.items():a[i]['start']=a[i-1]['endExclusive']=f
assert all(w['start']<w['endExclusive'] for w in a)
p.write_text(json.dumps(a))
s=(d/'entrega.py').read_text(encoding='utf-8-sig')
s=s.replace("Path('deliver/La_muneca_que_perdio_la_voz.mp4')","p/'version2.mp4'").replace('codificacion.mp4','con_voz.mp4').replace('revision.mp4','revision2.mp4')
s=s.replace("'-threads','3'","'-threads','4'")
(d/'final.py').write_text(s,encoding='utf8')

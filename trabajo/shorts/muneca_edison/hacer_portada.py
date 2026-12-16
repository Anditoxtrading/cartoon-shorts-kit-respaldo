from pathlib import Path
import re
d=Path(__file__).parent
base=(d.parent/'relojero/portada.py').read_text(encoding='utf-8-sig')
base=base.replace('relojero','muneca_edison').replace('Relojero','Muneca').replace('bench/9001','pelicula/9001')
base=re.sub('for y,size,color,label in .*',"""for y,size,color,label in [(354,174,'FFFFFF','¿QUIÉN'),(509,174,'36E1FF','LA CALLÓ?')]:""",base)
(d/'portada.py').write_text(base,encoding='utf8')

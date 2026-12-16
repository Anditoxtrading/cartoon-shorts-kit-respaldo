from pathlib import Path
import json,re,shutil
d=Path(__file__).parent
p=d.parent/'pueblo'
def src(k):return (p/k).read_text(encoding='utf-8-sig')
def save(k,s):(d/k).write_text(s,encoding='utf8')
s=src('mezcla.py')
s=s[:s.index('# El mismo')]+"""# Un vals de caja de música. El motivo de apertura regresa a la inversa en la galería.
for j in range(47):
 f=j*45
 if 674<f<891 or 1649<f<1760 or 1844<f<1962:continue
 a,b,c,e=[(50,53,57,64),(46,50,53,60),(43,46,50,57),(45,49,52,58),(50,53,57,62),(48,52,55,62),(46,50,53,60),(45,49,52,58)][j%8]
 tone(f,a-12,2,.4,-.11,2.36)
 tone(f,c,1,.17,.33,1.58)
 seq=[b,c,e] if f<1119 else [e,c,b]
 for i,n in enumerate(seq):
  if f+i*15<N//1600:tone(f+i*15,n+12,3 if i==0 else 0,[.33,.14,.22][i],(-1)**(j+i)*.26,1.04)
for f,n in [(0,81),(12,77),(30,74),(86,81),(123,86),(143,81),(252,74),(384,76),(400,68),(635,62),(653,65),(671,69),(684,72),(746,38),(833,45),(985,52),(1082,50),(1230,83),(1260,81),(1522,86),(1552,81),(1662,74),(1710,37),(1821,38),(1872,61),(1939,45),(1976,74),(1996,77),(2013,81),(2052,76)]:
 tone(f,n,3 if n>60 else 2,.48,0,1.7)
"""+s[s.index('def bell('):s.index('for a,b in [(0,200)')]+"""for a,b,step in [(0,691,15),(1060,1136,15),(1136,1186,6),(1190,1346,15),(1532,1683,11),(1736,1812,10),(1969,2093,15)]:
 for i,f in enumerate(range(a,b,step)):
  tic(f,.066 if i%2 else .049)
  add(f,'escape',bell(1280 if i%2 else 939,.071),.014,(-1)**i*.35)
for a,b in [(225,251),(255,273),(337,386),(412,452),(637,681),(850,897),(1125,1180),(1313,1344),(1752,1803)]:
 for f in range(a,b,3 if a!=850 else 5):tic(f,.037)
 add(a,'rodaje',fx.drag((b-a)/30),.036)
for f,du in [(6,.89),(70,.71),(208,.65),(274,1.44),(303,1.84),(410,.85),(462,.5),(518,.47),(628,.8),(735,1.43),(767,1.29),(820,1.02),(890,.55),(928,1.42),(983,1.46),(1063,1.51),(1112,.99),(1206,1.57),(1292,.7),(1338,1.59),(1384,2.36),(1481,1.44),(1520,1.91),(1584,1.2),(1687,.88),(1762,1.1),(1831,1.55),(1953,1.29),(2074,.62)]:air(f,du,.049)
for f in [21,122,130,166,229,251,390,454,495,505,545,568,625,679,722,921,965,1121,1345,1456,1494,1531,1715,1799,1857,1975]:
 hit(f,.096 if f!=722 else .18)
for f in [162,172,232,482,486,490,495,501]:
 add(f,'moneda',bell(r.uniform(1320,1790),.54),.048,-.12 if f<465 else .19)
for f in [230,411,926,1488,1505,1748]:add(f,'madera',fx.creak(.72,r.uniform(112,241)),.051)
for f in [119,124,129,133]:add(f,'rebote',fx.pop(f%2==0),.034)
for f in [253,326,1181,1211,1352,1450,1540,1591,1858,1975]:add(f,'destello',fx.shimmer(1.18),.015)
for f,k in [(277,.051),(343,.091),(379,.064),(688,.136),(970,.081),(1083,.067),(1464,.069),(1532,.115),(1697,.104),(1802,.079),(1974,.059)]:add(f,'campanada',bell(293.66 if f<689 else 220,3.17),k)
for f in [683,740,1099,1336,1449,1531,1699,1845,1946]:add(f,'eco grave',fx.boom(2.56),.111)
for f in [929,935,940,944,948,952,957,964,971]:add(f,'carrera',fx.step(),.071,-.18)
steps(1196,1292,12,.038,.16)
steps(1600,1691,10,.029,.07)
for f in [1906,1918,1930]:
 add(f,'golpe en el cristal',bell(1004,.315),.098)
 add(f,'mano',fx.thud(),.074)
 tic(f,.062)
for f in range(1532,1652,7):
 add(f,'galería',bell(r.choice([1467,1175,880,660]),.45),r.uniform(.007,.018),r.uniform(-.72,.72))
"""+s[s.index('t=np.arange(N)/sr'):]
save('mezcla.py',s.replace('2190','2094').replace('1956','1512').replace('(-32-integrated','(-33-integrated'))
for name in ['entrega.py','control.py','portada.py','subs.py']:
 s=src(name).replace('El_pueblo_que_desaparecia','El_relojero_que_vendia_minutos').replace('out/pueblo','out/relojero').replace('El pueblo que desaparecía cada noche','El relojero que vendía minutos').replace('2190','2094').replace('==237','==209').replace('Pueblo_','Relojero_')
 if name=='subs.py':
  s=re.sub("special='.*?'.split","special='RELOJERO VENDIÓ DIEZ MINUTOS BOLSILLO RIERON PAGÓ HOSPITAL CORONA RETROCEDIERON ESCONDIDAS CINCO QUINCE ALCALDE HORA ENTERA EXTRAÑO VACÍAS CALIENTE BICICLETA PLAZA INMÓVILES ARRIBA TIEMPO VIVIDO PERDÍA GUARDARLOS TORRE MILES CRISTAL FALTABA UNO OTRA VEZ RELOJ GOLPEANDO DENTRO MISMO'.split",s)
 if name=='control.py':s=re.sub(r'indices=\[.*?\]','indices=[9,49,120,161,237,271,329,379,425,510,550,602,681,726,761,812,875,948,1039,1107,1162,1260,1335,1376,1451,1509,1559,1654,1716,1782,1917,2026]',s)
 if name=='portada.py':
  s=s.replace('pelicula/9002.jpg','bench/9001.jpg')
  s=re.sub('for y,size,color,label in .*?:',"for y,size,color,label in [(352,167,'FFFFFF','¿TIEMPO'),(504,176,'36E1FF','EN VENTA?')]:",s)
 save(name,s)
meta={'shots':[{'a':x} for x in [0,110,137,400,466,529,571,689,747,907,974,1119,1190,1298,1347,1478,1531,1735,1811,1976]],'planned':[[1529,1542],[1854,1863],[1905,1907],[1917,1919],[1929,1931],[1966,1986]]}
save('flaw_meta.json',json.dumps(meta))


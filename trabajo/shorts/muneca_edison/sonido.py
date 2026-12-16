from pathlib import Path
d=Path(__file__).parent
s=(d.parent/'relojero/mezcla.py').read_text(encoding='utf-8-sig')
base=s[:s.index(' lay(music,at')].replace('2094','1848')+' lay(music,at,np.repeat(x,2),k,pan)\n'
base+=s[s.index('def bell'):s.index('def steps')]
base+="""
# Caja de música, cuatro compases y respuesta con las últimas notas invertidas.
chords=[(50,57,65,69),(46,53,62,65),(43,50,58,65),(45,52,61,67)]
for j in range(39):
 f=48*j
 if 237<=f<278 or 1020<f<1124 or 1438<=f<1607:continue
 a,b,c,h=chords[j%4]
 tone(f,a,2,.38,-.09,2.05)
 for i,n in enumerate([h,c,b,c] if j<25 else [c,b,c,h]):
  if f+i*12>=1840:continue
  tone(f+i*12,n+(12 if i in (0,3) else 0),3 if i==0 else 0,.24 if i==0 else .16,(-1)**i*.24,1.27)
for j in range(9):
 tone(1449+19*j,38+int(j>5)*3,2,.24,.09,1.3)
for f in (18,83,1743,1801):
 add(f,'campana del anden',bell(698,.98),.064,-.24)
for f in (0,39,77,1125,1741,1777,1815):
 t=fx.t_(1.13); hiss=fx.bp(r.normal(size=len(t)),1250,6200)*env(t,.074,.38)
 add(f,'vapor',hiss,.048,-.28)
for f in (1789,1800,1811,1822):
 add(f,'paso',fx.step(),.088)
for a,b in [(166,240),(450,552),(773,853),(954,1088),(1309,1421)]:
 for f in range(a,b,6):
  tic(f,.045);add(f,'manivela',fx.creak(.095,148),.032,.12)
for f in (257,262):
 add(f,'crujido',fx.creak(.29,225,True),.19);hit(f,.11)
for f in (317,364,403,431,756,866,1193,1624,1652,1682):
 tic(f,.069);add(f,'laton',bell(1050,.34),.046)
for f in (499,811,976,1032):
 for j,h in enumerate([784,880,988,784,659,588]):
  add(f+j*8,'verso de caja',bell(h,.28),(.059 if f<1000 else .044*(1-j/5)),.17)
add(865,'venta',bell(1318,1.24),.125)
add(870,'venta',bell(1661,.78),.066)
for f in range(900,941,10):
 air(f-9,.246,.052);hit(f,.166)
air(1170,.94,.082)
shocks=json.loads(Path('out/muneca_edison/shocks.json').read_text())
for f in list(range(1128,1200,19))+shocks+list(range(1745,1840,19)):
 add(f,'junta',fx.thud(True),.13)
 tic(f+3,.048)
 if f in shocks:
  add(f,'roce de cera',fx.scrape(.215),.109)
  add(f,'aguja',bell(2486,.117),.051)
assert [f for f,n in cues if n=='roce de cera']==shocks
t=np.arange(N)/sr
for j in [-1,1]:
 wind=fx.bp(r.normal(size=N),82,412)
 lay(sfx,0,wind/np.std(wind)*(.0016+.00065*np.sin(t*1.25+j)),.7,.5*j)
"""
base+=s[s.index('music*=10'):].replace('-.95','-1.05').replace('.795/','.772/')
(d/'mezcla.py').write_text(base,encoding='utf-8')


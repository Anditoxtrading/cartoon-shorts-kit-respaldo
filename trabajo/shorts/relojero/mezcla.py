from pathlib import Path
import sys,json
import numpy as np
from scipy import signal
sys.path.insert(0,'audio')
from loudness import read_audio,stereo,true_peak,integrated,write_wav
import synth_sfx as fx
p=Path(__file__).parent/'audio'
sr=48000
N=2094*1600
r=np.random.default_rng(1512)
voice=stereo(read_audio(p/'voice_es.wav')[0])
voice=np.pad(voice,((0,0),(0,N-voice.shape[1])))
print('voz',integrated(voice),true_peak(voice),flush=True)
music=np.zeros((2,N),dtype=np.float32);sfx=np.zeros_like(music)
cues=[]
def env(t,attack,release):
 return (1-np.exp(-t/attack))*np.exp(-t/release)*np.clip((t[-1]-t)/.012,0,1)
def lay(dest,f,x,k,pan=0):
 i=round(f*1600);x=x[:N-i]
 if len(x)==0:return
 dest[:,i:i+len(x)]+=np.array([[1-pan],[1+pan]])*x*k
def tone(at,n,style,k,pan,dur):
 t=np.arange(int(dur*24000))/24000
 a=2*np.pi*440*2**((n-69)/12)*t
 if style==0:x=(np.sin(a)+.38*np.sin(2.005*a)+.18*np.sin(3.01*a))*env(t,.003,dur*.21)
 elif style==1:x=(np.sin(a+.09*np.sin(t*31))+.13*np.sin(2*a)+.05*np.sin(3*a))*np.sin(np.pi*t/dur)**.85
 elif style==2:x=(np.sin(a)+.55*np.sin(1.003*a)+.21*np.sin(2*a)+.11*np.sin(3*a))*env(t,.23,dur*.48)
 else:x=(np.sin(a)+.23*np.sin(2.72*a)+.13*np.sin(4.13*a))*env(t,.006,dur*.36)
 lay(music,at,np.repeat(x,2),k,pan)
# Un vals de caja de música. El motivo de apertura regresa a la inversa en la galería.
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
def bell(hz,sec):
 t=fx.t_(sec)
 return sum(np.sin(t*6.28318*hz*u)*env(t,.0012,sec*v)*k for u,v,k in [(.5,.52,.33),(1,.44,1),(1.004,.35,.31),(1.195,.25,.54),(1.5,.24,.34),(2,.38,.32),(2.7,.18,.2),(3.71,.12,.14),(4.21,.072,.22)])
def add(f,n,x,k,pan=0):
 x=x/(np.max(abs(x))+1.e-8)
 lay(sfx,f,x,k,pan);cues.append([int(f),n])
def hit(f,k=.12):add(f,'impacto',fx.thud(True),k)
def air(f,d,k=.043):add(f,'aire',fx.whoosh(d),k)
def tic(f,k=.036):add(f,'metal',fx.tick(),k,r.uniform(-.3,.3))
def steps(a,b,s,k,pan):
 for f in np.arange(a,b,s):
  add(f,'paso',np.pad(fx.step(),(0,9120))+.48*fx.thud(),k*r.uniform(.82,1.18),pan)
for a,b,step in [(0,691,15),(1060,1136,15),(1136,1186,6),(1190,1346,15),(1532,1683,11),(1736,1812,10),(1969,2093,15)]:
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
t=np.arange(N)/sr
for j in [-1,1]:
 wind=fx.bp(r.normal(size=N),96,460)
 lay(sfx,0,wind/np.std(wind)*(.003+.0012*np.sin(t*1.25+j)),.8,.58*j)
music*=10**((-38.5-integrated(music))/20)
sfx*=10**((-33-integrated(sfx))/20)
sfx*=np.minimum(1,.18/np.maximum(1e-6,np.abs(sfx)))
tail=np.clip((N/sr-t)/.34,0,1)
bg=(sfx+music)*tail[None,:]
m=voice+bg
m*=10**((-14.45-integrated(m))/20)
# Rodilla suave para los transitorios más fuertes de la voz.
u=abs(m);m=np.sign(m)*np.where(u<.69,u,.69+.131*np.tanh((u-.69)/.131))
from scipy.ndimage import maximum_filter1d,uniform_filter1d
oversampled=signal.resample_poly(m,4,1,axis=-1)
peak=np.max(np.abs(oversampled).reshape(2,-1,4),axis=(0,2))
del oversampled
envelope=np.minimum(1,.795/np.maximum(maximum_filter1d(peak,1705),.00001))
m*=uniform_filter1d(uniform_filter1d(envelope,741),741)[None,:]
print('fondo',integrated(bg),'musica',integrated(music),'efectos',integrated(sfx),'mezcla',integrated(m),true_peak(m),'cues',len(cues),flush=True)
assert np.all(np.isfinite(m)) and true_peak(m)<-.95
write_wav(p/'mix.wav',m)
(p/'cues.json').write_text(json.dumps(sorted(cues)),encoding='utf8')



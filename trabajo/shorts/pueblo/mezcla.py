from pathlib import Path
import sys,json
import numpy as np
from scipy import signal
sys.path.insert(0,'audio')
from loudness import read_audio,stereo,true_peak,integrated,write_wav
import synth_sfx as fx
p=Path(__file__).parent/'audio'
sr=48000
N=2190*1600
r=np.random.default_rng(1956)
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
# El mismo motivo de tres notas reaparece invertido tras la caída.
for j in range(46):
 f=j*48
 if 611<=f<=735 or 1100<f<1240 or 1960<f<2080:continue
 a,b,c=[(50,53,57),(46,50,53),(43,50,58),(45,49,52),(50,53,57),(46,53,57),(43,50,58),(45,49,52)][j%8]
 tone(f,a-12,2,.52,-.14,2.4)
 tone(f,c,2,.23,.22,2.2)
 if f<1930:
  for i,n in enumerate([a,c,b] if f<1230 else [b,c,a]):
   tone(f+i*12,n+12,3 if f>1230 else 0,.33 if i==0 else .23,(-1)**i*.21,1.13)
 if 211<f<480 or 1250<f<1780:tone(f+5,b+12,1,.14,.25,1.2)
for f,n in [(8,81),(33,77),(62,74),(1010,86),(1022,81),(1541,74),(1632,81),(1665,77),(1698,74),(2096,38),(2100,39),(2110,45)]:
 tone(f,n,3 if n>60 else 2,.56,0,1.6)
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
for a,b in [(0,200),(690,917),(1145,1190)]:
 add(a,'mecanismo',fx.drag((b-a)/30),.104)
 add(a,'motor',fx.boom((b-a)/30),.076)
 for f in range(a,b,9):tic(f,.03)
 for f in range(a+16,b,36):
  add(f,'polea',fx.creak(.83,r.uniform(67,121)),.051,r.uniform(-.6,.6))
  hit(f,.08)
for f,d in [(6,1.16),(159,.76),(217,.78),(381,1.14),(645,.78),(748,1.6),(820,1.85),(914,.35),(1131,.48),(1172,1.94),(1308,2.06),(1435,.63),(1942,1.57),(2088,1.23),(2170,.65)]:air(f,d)
for f,k in [(0,.035),(667,.22),(697,.11),(1289,.055),(1903,.026)]:add(f,'campana',bell(293.665,4.5),k)
for f in [192,465,479,731,900,1161,1235,1595,2041,2100,2133]:hit(f,.095 if f!=1235 else .2)
for f in [220,472,507,952,1155,1592,1610,1940]:add(f,'bisagra',fx.creak(.56,149),.038)
steps(222,420,10.6,.038,0)
for j in range(5):
 steps(298+j*9,429,11+j*.24,.013,(-1)**j*.49)
 steps(430+j*2,477,6.3,.029,(-1)**j*.52)
steps(914,967,6,.061,-.23)
steps(961,985,8,.04,.27)
for j in range(4):steps(1277+j*13,1450,10.4,.011,(-1)**j*.42)
steps(1482,1530,9,.034,-.2);steps(1478,1530,8,.034,.24)
for f in [995,1009,1017,1022,1569,1573,1587,1590,1599]:
 tic(f,.066);add(f,'llave',bell(r.uniform(1530,2070),.52),.045)
for f in [1190,1200,1210,1219,1226]:air(f,.26,.069)
for f in [1628,1740,1786,1870,1939]:add(f,'tela',fx.puff(),.023)
for f in [2017,2026,2032,2041,2057,2076,2094]:
 add(f,'grieta',fx.scrape(.29),.067);tic(f,.091);add(f,'cristal',bell(r.uniform(790,1520),.94),.039)
add(2091,'ojo',fx.boom(2.98),.16)
t=np.arange(N)/sr
for j in [-1,1]:
 wind=fx.bp(r.normal(size=N),96,460)
 lay(sfx,0,wind/np.std(wind)*(.003+.0012*np.sin(t*1.25+j)),.8,.58*j)
music*=10**((-38.5-integrated(music))/20)
sfx*=10**((-32-integrated(sfx))/20)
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



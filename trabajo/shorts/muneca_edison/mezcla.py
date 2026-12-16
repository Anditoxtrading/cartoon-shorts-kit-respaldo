from pathlib import Path
import sys,json
import numpy as np
from scipy import signal
sys.path.insert(0,'audio')
from loudness import read_audio,stereo,true_peak,integrated,write_wav
import synth_sfx as fx
p=Path(__file__).parent/'audio'
sr=48000
N=1848*1600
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
def bell(hz,sec):
 t=fx.t_(sec)
 return sum(np.sin(t*6.28318*hz*u)*env(t,.0012,sec*v)*k for u,v,k in [(.5,.52,.33),(1,.44,1),(1.004,.35,.31),(1.195,.25,.54),(1.5,.24,.34),(2,.38,.32),(2.7,.18,.2),(3.71,.12,.14),(4.21,.072,.22)])
def add(f,n,x,k,pan=0):
 x=x/(np.max(abs(x))+1.e-8)
 lay(sfx,f,x,k,pan);cues.append([int(f),n])
def hit(f,k=.12):add(f,'impacto',fx.thud(True),k)
def air(f,d,k=.043):add(f,'aire',fx.whoosh(d),k)
def tic(f,k=.036):add(f,'metal',fx.tick(),k,r.uniform(-.3,.3))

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
envelope=np.minimum(1,.772/np.maximum(maximum_filter1d(peak,1705),.00001))
m*=uniform_filter1d(uniform_filter1d(envelope,741),741)[None,:]
print('fondo',integrated(bg),'musica',integrated(music),'efectos',integrated(sfx),'mezcla',integrated(m),true_peak(m),'cues',len(cues),flush=True)
assert np.all(np.isfinite(m)) and true_peak(m)<-1.05
write_wav(p/'mix.wav',m)
(p/'cues.json').write_text(json.dumps(sorted(cues)),encoding='utf8')



from pathlib import Path
import sys,json
import numpy as np
from scipy import signal
sys.path.insert(0,'audio')
from loudness import read_audio,stereo,true_peak,integrated,write_wav
import synth_sfx as fx
p=Path(__file__).parent/'audio'
sr=48000
N=1900*1600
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
# Motivo de cuatro notas en pizzicato, con la flauta contestando al pájaro.
for j in range(39):
 f=48*j
 a,b,c=[(50,53,57),(46,50,53),(48,52,55),(45,49,52),(50,53,57),(43,46,50),(45,52,57),(45,49,55)][j%8]
 if 1280<=f<1490:a,b,c=[(46,50,53),(48,52,55),(50,53,57)][j%3]
 if f>=1488:a,b,c=[(53,57,60),(48,52,55),(50,53,57),(46,50,53)][j%4]
 z=.48 if 640<f<906 or f>1760 else 1.
 tone(f,a-12,0,.96*z,-.18,1.51)
 for i,no in enumerate([a,c,b,c+12,b+12,c]):
  tone(f+i*8,no,0,(.57 if i%3==0 else .28)*z,.31*(-1)**i,.68)
 if j%4==0 or 1450<f<1760:
  for no in [a+12,c+12]:tone(f,no,2,.23*z,-.22,2.85)
 if j%4==2 or 910<f<1112:
  for i,no in enumerate([c+12,b+12,a+12,b+12]):tone(f+8+i*10,no,1,.26*z,.28,.46)
for f,n in [(145,77),(180,72),(706,74),(772,74),(839,76),(870,77),(899,81),(1350,65),(1385,72),(1446,77),(1707,79),(1756,81),(1858,70),(1871,65)]:
 tone(f,n,3,.45,-.1,.82)
print('musica',integrated(music),flush=True)
def noise(t,lo,hi):
 x=signal.sosfilt(signal.butter(2,[lo,hi],fs=sr,btype='bandpass',output='sos'),r.normal(size=len(t)))
 return x/(np.std(x)+1e-7)
def sound(frame,name,db,pan=0):
 if name=='ala':
  t=np.arange(7000)/sr
  x=(noise(t,152,648)+.35*noise(t,1450,4810))*env(t,.023,.032)
 elif name=='canto':
  t=np.arange(18340)/sr
  pitch=r.uniform(1650,2330)+660*np.sin(t*35)+201*np.sin(67*t)
  x=np.sin(np.cumsum(6.283*pitch/sr))*(np.exp(-((t-.058)/.033)**2)+.5*np.exp(-((t-.174)/.039)**2))
 elif name=='tabla':
  t=np.arange(13920)/sr;f=r.uniform(155,285)
  x=(np.sin(6.283*t*f)+.56*np.sin(6.283*t*f*2.7)+.21*noise(t,635,6920))*env(t,.0012,.042)
 elif name=='viento':x=fx.whoosh(.53)
 elif name=='roce':x=fx.creak(.49,147)
 elif name=='pata':x=fx.step()
 elif name=='brillo':x=fx.shimmer(.81)
 elif name=='salto':x=fx.pop()
 elif name=='papel':x=fx.scrape(.34)
 elif name=='ola':x=fx.splash(False)
 else:x=fx.thud(False)
 lay(sfx,frame,x/(max(abs(x))+1e-8),10**(db/20),pan);cues.append([int(frame),name,db])
for args in [(0,'tabla',-19),(9,'roce',-23),(16,'tabla',-25),(57,'viento',-21),(100,'tabla',-27),(119,'salto',-25),(158,'ala',-32),(194,'viento',-19),(224,'ola',-26),(245,'canto',-30),(274,'viento',-25),(325,'canto',-31),(361,'ala',-24),(388,'golpe',-22),(415,'pata',-29),(432,'pata',-28),(448,'viento',-25),(455,'salto',-26),(470,'ala',-19),(487,'papel',-23),(526,'tabla',-28),(551,'papel',-27),(616,'brillo',-32),(676,'canto',-34),(911,'viento',-21),(980,'viento',-23),(1060,'ala',-22),(1114,'viento',-19),(1151,'golpe',-21),(1182,'brillo',-30),(1231,'canto',-27),(1260,'viento',-26),(1306,'tabla',-31),(1339,'roce',-22),(1362,'tabla',-19),(1389,'viento',-23),(1451,'brillo',-29),(1508,'tabla',-21),(1530,'canto',-26),(1559,'viento',-23),(1612,'canto',-28),(1678,'viento',-23),(1727,'canto',-31),(1745,'brillo',-23),(1751,'viento',-21),(1792,'roce',-24),(1883,'tabla',-20)]:
 sound(*args)
for i in [706,772,839,870,899]:
 sound(i-8,'viento',-21,.16);sound(i-2,'ala',-21,-.29);sound(i+1,'ala',-23,.28)
for start,end,step in [(210,348,5),(369,390,4),(455,480,4),(930,1010,5),(1093,1144,7),(1476,1510,4),(1614,1795,3)]:
 for f in range(start,end,step):sound(f,'ala',int(r.integers(-38,-26)),r.uniform(-.72,.72))
for f in range(1367,1439,5):sound(f,'tabla',-27,r.uniform(-.55,.55))
for f in range(1802,1878,8):sound(f,'pata',-21);sound(f,'tabla',-25)
for f in [1704,1717,1735,1767,1778,1789,1805,1814,1824]:sound(f,'canto',-34,r.uniform(-.74,.74))
t=np.arange(N)/sr
for side in [-1,1]:
 waves=(.5+.31*np.sin(t*1.88+side*.32)+.13*np.cos(t*2.08))
 wind=(noise(t,77,490)+.37*noise(t,490,2110)+.15*noise(t,3310,8130))*(.0019+.0035*waves)
 lay(sfx,0,wind*(.84+1.67*np.exp(-((t-8.3)/2)**2)),.67,.79*side)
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



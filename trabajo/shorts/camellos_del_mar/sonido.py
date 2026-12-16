from pathlib import Path
import json,sys,math
import numpy as np
from scipy.signal import butter,sosfilt
sys.path.insert(0,'audio')
from loudness import write_wav
p=Path(__file__).parent/'audio'
sr=48000
n=round(1850*sr/30)
rng=np.random.default_rng(715)
t=np.arange(n)/sr
song=np.zeros((2,n))
def note(at,num,dur,gain,kind,pan=0):
 i=round(at*sr)
 if i>=n:return
 a=t[:min(n-i,round(sr*dur))]
 f=440*2**((num-69)/12)
 phase=2*np.pi*f*a
 if kind=='pizz':
  y=(np.sin(phase)+.49*np.sin(2.003*phase)*np.exp(-5*a)+.26*np.sin(3.01*phase)+.15*np.sin(5.02*phase))*np.exp(-4.7*a/dur)
 elif kind=='flute':
  b=phase+.095*np.sin(34*a)
  y=(np.sin(b)+.16*np.sin(2*b)+.048*np.sin(3*b))*np.sin(np.pi*a/dur)**.56
 elif kind=='skin':
  y=np.sin(phase+11*(1-np.exp(-35*a)))*np.exp(-16*a)
 else:
  y=sum(np.sin(j*phase+.19*np.sin(31*a))/j**1.52 for j in range(1,8))*np.sin(np.pi*a/dur)**.82
 v=y*gain*np.minimum(1,a*210)*np.minimum(1,(dur-a)*100)
 song[:,i:i+len(v)]+=np.array([[1-pan],[1+pan]])*v
# Compás de seis por ocho, con respuestas de flauta a las cuerdas.
bars=[(50,53,57),(46,50,53),(48,52,55),(45,49,52),(50,53,57),(53,57,60),(48,52,55),(45,49,52)]
for m in range(42):
 base=m*1.5
 if 58<=base:break
 a,b,c=bars[m%8]
 quiet=18.2<base<21.7 or 40<base<46 or 49<base<53
 swell=9<=base<18 or 52<=base<58
 note(base,a-12,1.4,.31,'bow',-.06)
 if swell:
  for j,key in enumerate([a,b,c]):note(base,key,1.66,.12,'bow',.26*j-.24)
 for j,num in enumerate([a,c,b,a+12,c,b]):
  at=base+.25*j
  if not quiet or j in [0,3]:note(at,num+(0 if j==0 else 12),.68,.16 if j%3 else .31,'pizz',-.32 if j%2 else .22)
  if not quiet and j in [0,3]:note(at,35,.34,.39,'skin')
 if m%4 in [1,2] or swell:
  for j,key in enumerate([c+12,b+12,a+12]): note(base+j*.5,key,.46,.115 if not swell else .21,'flute',.28)
for at,key in [(58.52,50),(59.04,57),(59.56,62),(60.12,69),(61.07,50),(61.075,62),(61.08,65)]:
 note(at,key,.56,.27,'pizz')
for dt,vol in [(.083,.105),(.144,.07),(.211,.043)]:
 k=int(sr*dt);song[:,k:]+=song[::-1,:-k]*vol
write_wav(p/'brisa.wav',song*.38)
def noise(n,low,high):
 a=sosfilt(butter(3,[low,high],btype='bandpass',fs=sr,output='sos'),rng.standard_normal(n))
 return a/np.max(abs(a))
bed=np.array([noise(n,70,430)*.46+noise(n,500,4200)*.22 for _ in range(2)])*(.54+.15*np.sin(t*1.48)+.21*np.sin(t*2.37))
write_wav(p/'oleaje.wav',bed)
def fx(name,y):write_wav(p/(name+'.wav'),y*.74/max(abs(y)))
s=t[:sr]
fx('cubiertos',sum(np.sin(2*np.pi*f*s)*np.exp(-s*k) for f,k in [(1132,11),(2076,8),(2812,6),(3850,27)]))
fx('sal',noise(sr,1800,9200)*np.exp(-22*s)*(.35+.65*np.sin(s*389)**6))
fx('campana',sum(np.sin(2*np.pi*f*s)*np.exp(-s*k) for f,k in [(530,4),(1062,6),(1325,4),(1599,8),(2144,15)]))
fx('burbuja',np.sin(2*np.pi*(316*s+795*s*s))*np.exp(-s*17))
fx('vela',noise(sr,180,2500)*np.sin(np.pi*s)**1.7*(.62+.31*np.sin(s*47)))
fx('gaviota',np.sin(2*np.pi*(950*s+165*s*s)+7*np.sin(14*s))*np.sin(np.pi*s)**2*(.72+.24*np.sin(51*s)))
cues=[]
def add(f,x,db=-16,pan=0,rate=1):
 path=x+'.wav' if '/' not in x else '../../../sfx_synth/'+x+'_0'+str(1+len(cues)%3)+'.wav'
 assert (p/path).exists(),path
 cues.append(dict(f=f,file=path,db=db,pan=pan,rate=rate))
for key,frames,db in [
 ('wood/creak_low',[12,104,352,596,687,883,1002,1063,1326,1421,1543,1610,1720],-19),
 ('water/splash_small',[0,25,51,88,403,487,870,905,954,976,1030,1063,1412,1461,1693,1745,1846],-16),
 ('air/whoosh_fast',[111,143,238,547,650,812,1095,1235,1380,1470,1750],-18),
 ('air/whoosh_slow',[286,373,443,836,1585,1647],-16),
 ('impact/thud_big',[45,715,924,957,1098,1551],-16),
 ('impact/boom_soft',[0,296,554,1239,1476,1663],-18),
 ('wood/creak_rope',[324,386,659,681,701,815,832,1297,1347,1499,1520,1555,1586,1621],-15),
 ('water/jug_glug',[20,938,968,1004,1041,1080,1395,1433],-16),
 ('water/pour_trickle',[932,982,1021,1389,1428],-16),
 ('ui/pop_up',[170,210,240,248,256,737,768,1186],-18),
 ('ui/pop_down',[280,719,1213,1840],-17),
 ('vela',[52,125,312,371,419,478,501,761,1724],-21),
 ('campana',[98,510,1664],-16),('gaviota',[78,358,508,865,1733],-28),
 ('cubiertos',[1115,1134,1158,1171,1764],-15),
 ('burbuja',[556,577,612,630,645,1243,1274,1314,1351,1485,1529,1571,1630],-20),
 ('sal',[1790,1799,1809,1818,1828,1837],-13)]:
 for i,f in enumerate(frames):add(f,key,db,.28*(-1)**i,round(.85+.28*rng.random(),3))
for f in [1391,1404,1416,1428,1440,1453,1465]:add(f,'impact/thud_body',-17)
for f in [0,973,1663]:add(f,'water/splash_big',-13)
(p/'cues.json').write_text(json.dumps(sorted(cues,key=lambda c:c['f']),indent=1),encoding='utf8')

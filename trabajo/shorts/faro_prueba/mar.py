import numpy as np
import sys
from scipy import signal
from scipy.io.wavfile import write
sys.path.insert(0,'audio')
import loudness
s=48000
N=s*12
t=np.arange(N)/s
r=np.random.default_rng(320)
pi=np.pi
tau=2*pi
mix=np.zeros((N,2))
def noise(lo,hi):
 x=signal.sosfilt(signal.butter(3,[lo,hi],fs=s,btype='bandpass',output='sos'),r.normal(size=N))
 return x/x.std()
def bump(q,w):return np.exp(-((t-q/30)/w)**2)
def add(x,pan=0):
 mix[:,0]+=x*np.sqrt(.5-pan*.46)
 mix[:,1]+=x*np.sqrt(.5+pan*.46)
def arc(x,start,release):
 return np.where(x>0,(1-np.exp(-x/start))*np.exp(-x/release),0)
for i in [-1,1]:
 swell=.13+.51*bump(37+i*6,1.05)+.18*bump(81,.57)+.21*bump(309+i*8,1.5)
 wave=noise(62,490)*.11+noise(440,2750)*.041+noise(3800,8600)*.021
 add(wave*swell+.008*noise(90,650),i*.78)
 add(noise(80,270)*(.035*bump(175, .42)+.038*bump(285,.56)),i*.69)
for frame,vol,pan in [(43,.036,.5),(58,.019,.7),(323,.019,-.7)]:
 x=t-frame/30
 freq=694+385*np.exp(-((x-.076)/.17)**2)+30*np.sin(43*x)
 a=tau*np.cumsum(freq)/s
 add((np.sin(a)+.51*np.sin(2*a)+.16*np.sin(3*a))*vol*arc(np.maximum(x,0),.046,.164),pan)
def f(n):return 440*2**((n-69)/12)
def ring(frame,note,vol,pan):
 x=np.maximum(t-frame/30,0)
 a=tau*x*f(note)
 out=0
 for j,h in enumerate([1,2.001,3.003,4.14,5.41,6.86]):
  out=out+np.sin(h*a+1.1*j)*.52**j*arc(x,.006,1.35/(1+j*.52))
 add(vol*out,pan)
for frame,notes in [(0,[38,50,57,65,69]),(83,[34,46,53,62,69]),(152,[36,48,55,62,67]),(216,[41,48,57,60,69]),(280,[34,46,53,60,65]),(319,[41,53,57,60,67,72])]:
 x=t-frame/30
 for j,n in enumerate(notes):
  for k in [-1,1]:
   a=tau*f(n)*x*(1+k*.00176)+r.random()*6+.037*np.sin(28*x)
   env=arc(np.maximum(x,0),.27,1.53)*(.082 if j<2 else .033)
   add(env*(np.sin(a)+.19*np.sin(2*a)+.061*np.sin(3*a)),k*.57)
for i,(q,n) in enumerate([(3,62),(19,69),(37,72),(68,69),(88,65),(113,74),(134,72),(157,67),(178,72),(193,76),(203,79),(216,81),(251,76),(268,72),(280,74),(308,69),(320,65)]):
 ring(q,n,.116 if q in [113,216] else .073,.36*np.sin(i*5))
for q,n in [(113,74),(216,81)]:
 for d,a in [(0,1),(7,.26),(13,.11)]:ring(q+d,n,.059*a,.6-d*.07)
for j in range(2):
 ir=r.normal(size=s*2)*np.exp(-np.arange(s*2)/(s*.38))*.00185
 mix[:,j]+=signal.fftconvolve(mix[:,j],ir)[:N]
mix*=np.clip(t/.18,0,1)[:,None]*np.clip((12-t)/.94,0,1)[:,None]
mix*=10**((-16.7-loudness.integrated(mix.T))/20)
print(loudness.integrated(mix.T),loudness.true_peak(mix.T))
write('out/faro/mar.wav',s,(np.clip(mix,-1,1)*32767).astype('int16'))


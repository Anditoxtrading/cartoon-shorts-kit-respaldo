from pathlib import Path
import sys,numpy as np
sys.path.insert(0,'audio')
from loudness import read_audio,write_wav,integrated,true_peak,stereo
p=Path(__file__).parent/'audio'
v=stereo(read_audio(str(p/'voice_es.wav'))[0])
m=stereo(read_audio(str(p/'mix.wav'))[0])
# La pista central conserva la voz. Atenuar solo el fondo en palabras conflictivas.
g=(np.sum(m*v)/np.sum(v*v))
bg=m-v*g
t=np.arange(m.shape[-1])/48000
env=np.ones_like(t)
for a,b in [(5.10,5.43),(10.86,11.51),(20.01,20.34),(34.02,34.62),(38.51,38.98),(55.79,56.24),(59.96,60.42),(60.62,61.1)]:
 k=np.clip(np.minimum((t-a+.11)/.11,(b+.11-t)/.11),0,1)
 env=np.minimum(env,1-.78*k*k*(3-2*k))
fin=g*v+bg*env[None,:]
fin*=10**((-14-integrated(fin))/20)
print('LUFS',integrated(fin),'peak',true_peak(fin),'fondo dB',20*np.log10(env.min()))
assert true_peak(fin)<-1
write_wav(p/'final.wav',fin)

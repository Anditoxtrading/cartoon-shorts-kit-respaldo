import numpy as np,subprocess,json
x=np.frombuffer(subprocess.check_output(['ffmpeg','-v','error','-i','audio/toma.wav','-ar','48000','-ac','1','-f','f32le','-']),np.float32)
sil=np.max(abs(x[:len(x)//480*480].reshape(-1,480)),axis=1)<.006
g=np.flatnonzero(np.diff(np.r_[0,sil,0])).reshape(-1,2)
cuts=[(a+8,b-9) for a,b in g if b-a>26]
y=x.copy()
for a,b in cuts[::-1]:
 y=np.r_[y[:a*480],y[b*480:]]
print(len(y)/48000,len(cuts))
json.dump([(int(a),int(b)) for a,b in cuts],open('audio/cortes.json','w'))
subprocess.run(['ffmpeg','-v','error','-y','-ar','48000','-ac','1','-f','f32le','-i','-','-af','loudnorm=I=-18:TP=-3:LRA=7','-ar','48000','audio/voice_es.wav'],input=y.tobytes())

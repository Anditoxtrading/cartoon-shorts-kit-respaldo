"""can a listener still understand every word under the effects? whisper on the voice alone and on the mix, both against the script"""
import re,unicodedata,difflib,numpy as np,subprocess
from faster_whisper import WhisperModel
n=lambda s:re.sub(r'[^a-z0-9 ]','',unicodedata.normalize('NFD',s.lower())).split()
T=n(open('shorts/aceite_de_sapo/voice_es.txt',encoding='utf-8').read()); m=WhisperModel('medium',device='cpu',compute_type='int8',cpu_threads=3)
for p in ('shorts/aceite_de_sapo/audio/voice_es.wav','out/sapo/mix_es.wav'):
    y=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',p,'-ac','1','-ar','16000','-f','f32le','-'],capture_output=True).stdout,np.float32)
    W=n(' '.join(s.text for s in m.transcribe(y,language='es',beam_size=5)[0])); q=difflib.SequenceMatcher(None,T,W,False); print(p,len(T),'words, matched',sum(b.size for b in q.get_matching_blocks()),[(T[a:b],W[c:d]) for o,a,b,c,d in q.get_opcodes() if o!='equal'])

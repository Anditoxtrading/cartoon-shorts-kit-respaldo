from pathlib import Path
import difflib,json,unicodedata,numpy as np,subprocess
from faster_whisper import WhisperModel
p=Path(__file__).parent/'audio'
model=WhisperModel('base',device='cpu',compute_type='int8',cpu_threads=2,local_files_only=True)
def read(f):
 audio=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',str(p/f),'-ar','16000','-ac','1','-f','f32le','-'],capture_output=True,check=True).stdout,dtype='float32')
 transcript=[(w.word.strip(),round(w.start,3)) for seg in model.transcribe(audio,language='es',word_timestamps=True,beam_size=3,condition_on_previous_text=False)[0] for w in seg.words]
 (p/(f+'.json')).write_text(json.dumps(transcript,ensure_ascii=False),encoding='utf8')
 return transcript
def plain(t):return [''.join(k for k in unicodedata.normalize('NFD',w.lower()) if k.isalnum()) for w,_ in t]
v=json.loads((p/'voice_es.wav.json').read_text(encoding='utf8'));m=read('final.wav')
d=difflib.SequenceMatcher(None,plain(v),plain(m),autojunk=False)
print('voice',len(v),'mix',len(m),'match',sum(s.size for s in d.get_matching_blocks()))
for op,a,b,c,e in d.get_opcodes():
 if op!='equal':print(v[a:b],m[c:e])


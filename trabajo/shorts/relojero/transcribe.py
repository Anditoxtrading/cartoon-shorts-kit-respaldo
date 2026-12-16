from pathlib import Path
from faster_whisper import WhisperModel
import sys,json,numpy as np,subprocess
p=Path(__file__).parent/'audio'
model=WhisperModel('small',device='cpu',compute_type='int8',local_files_only=True,cpu_threads=4)
for name in sys.argv[1:]:
 segs,_=model.transcribe(np.frombuffer(subprocess.check_output(['ffmpeg','-v','error','-i',str(p/(name+'.wav')),'-ar','16000','-ac','1','-f','f32le','-']),dtype='float32'),language='es',word_timestamps=True,beam_size=3,condition_on_previous_text=False,initial_prompt='Relojería, corona, hospital, alcalde, relojero.')
 arr=[dict(w=w.word.strip(),a=w.start,b=w.end) for seg in segs for w in seg.words]
 (p/(name+'.json')).write_text(json.dumps(arr,ensure_ascii=False),encoding='utf8')
 print(len(arr),' '.join(str(round(x['a']*30))+x['w'] for x in arr))



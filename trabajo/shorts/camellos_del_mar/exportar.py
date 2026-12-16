from pathlib import Path
import subprocess as sp,sys,time,json
p=Path('out/camellos')
base=Path(__file__).parent
mp4=Path('deliver/camellos_del_mar_es_1080.mp4')
tmp=p/'en_proceso.mp4'
def encode():
 cmd=['ffmpeg','-hide_banner','-loglevel','error','-y','-threads','2','-f','image2pipe','-framerate','30','-c:v','mjpeg','-i','pipe:0','-i',str(base/'audio/mix.wav'),
 '-filter_complex_threads','2','-filter_complex','[0:v]scale=in_range=full:out_range=tv:in_color_matrix=bt601:out_color_matrix=bt709,format=yuv420p,setsar=1,split=2[sin][sub];[sub]ass=out/camellos/es.ass[cc]',
 '-map','[cc]','-map','1:a','-c:v','libx264','-threads','3','-preset','veryfast','-crf','16','-pix_fmt','yuv420p','-g','60','-color_primaries','bt709','-color_trc','bt709','-colorspace','bt709','-c:a','aac','-b:a','192k','-movflags','+faststart',str(tmp),
 '-map','[sin]','-an','-c:v','libx264','-threads','2','-preset','ultrafast','-crf','15','-pix_fmt','yuv420p',str(p/'limpio.mp4')]
 with sp.Popen(cmd,stdin=sp.PIPE) as proc:
  for f in range(1850):
   path=p/'master'/f'{f}.jpg'
   for tick in range(900):
    if path.is_file():
     buf=path.read_bytes()
     if buf[-2:]==b'\xff\xd9':break
    time.sleep(.2)
   else:raise RuntimeError(str(path))
   proc.stdin.write(buf)
   if f%150==0:print('encoded',f,flush=True)
  proc.stdin.close()
  assert proc.wait()==0
 info=json.loads(sp.check_output(['ffprobe','-v','error','-show_entries','stream=codec_name,nb_frames,width,height,duration,r_frame_rate','-of','json',str(tmp)]))['streams']
 print(info,flush=True)
 assert int(info[0]['nb_frames'])==1850 and info[1]['codec_name']=='aac'
 tmp.replace(mp4)
if __name__=='__main__':encode()

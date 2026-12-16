from pathlib import Path
import subprocess as sp,sys,time,json,os
p=Path('out/muneca_edison')
d=Path(__file__).parent
s=d/'audio/mix.wav'
final=Path('deliver/La_muneca_que_perdio_la_voz.mp4')
tmp=p/'codificacion.mp4'
for attempt in range(360):
 if s.exists() and s.stat().st_size>15000000:break
 time.sleep(1)
else:raise RuntimeError('Falta la mezcla')
cmd=['ffmpeg','-v','error','-nostdin','-y','-threads','2','-f','image2pipe','-framerate','30','-c:v','mjpeg','-i','pipe:0','-i',str(s),'-filter_complex_threads','2','-filter_complex','[0:v]scale=in_range=full:out_range=tv:in_color_matrix=bt601:out_color_matrix=bt709,format=yuv420p,setsar=1,split=2[sin][sub];[sin]scale=216:384:flags=area[qa];[sub]ass=out/muneca_edison/es.ass[cc]','-map','[cc]','-map','1:a','-c:v','libx264','-threads','3','-preset','veryfast','-crf','16','-pix_fmt','yuv420p','-g','60','-color_primaries','bt709','-color_trc','bt709','-colorspace','bt709','-c:a','aac','-b:a','192k','-metadata','title=La muñeca que perdió la voz','-movflags','+faststart',str(tmp),'-map','[qa]','-an','-c:v','libx264','-threads','1','-preset','ultrafast','-crf','12',str(p/'revision.mp4')]
with sp.Popen(cmd,stdin=sp.PIPE) as proc:
 for f in range(1848):
  a=p/'pelicula'/f'{f}.jpg'
  for tick in range(1500):
   if a.is_file():
    buf=a.read_bytes()
    if buf[-2:]==b'\xff\xd9':break
   time.sleep(.2)
  else:raise RuntimeError(str(a))
  proc.stdin.write(buf)
  if f%100==0:print('encode',f,flush=True)
 proc.stdin.close()
 assert proc.wait()==0
info=json.loads(sp.check_output(['ffprobe','-v','error','-show_entries','stream=codec_name,nb_frames,width,height,duration,r_frame_rate','-of','json',str(tmp)]))['streams']
print(info,flush=True)
assert info[0]['width']==1080 and info[0]['height']==1920 and int(info[0]['nb_frames'])==1848 and info[1]['codec_name']=='aac' and abs(float(info[0]['duration'])-float(info[1]['duration']))<.04
tmp.replace(final)
print('VIDEO OK',final.stat().st_size,flush=True)



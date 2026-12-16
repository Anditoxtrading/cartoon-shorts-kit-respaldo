from pathlib import Path
import subprocess as sp,sys,time
p=Path("out/pueblo");folder=p/'pelicula'
target=Path("deliver/El_pueblo_que_desaparecia.mp4")
# La capa tipográfica se reconstruye desde los fotogramas limpios. El AAC se copia al final.
video=p/"titulado.mp4"
cmd=["ffmpeg","-v","error","-nostdin","-y","-threads","2","-f","image2pipe","-framerate","30","-c:v","mjpeg","-i","pipe:0","-filter_threads","2","-vf","scale=in_range=full:out_range=tv:in_color_matrix=bt601:out_color_matrix=bt709,format=yuv420p,setsar=1,ass=out/pueblo/es.ass","-c:v","libx264","-threads","3","-preset","veryfast","-crf","16","-pix_fmt","yuv420p","-g","60","-color_primaries","bt709","-color_trc","bt709","-colorspace","bt709",str(video)]
with sp.Popen(cmd,stdin=sp.PIPE) as proc:
 for f in range(2190):
  a=folder/f"{f}.jpg"
  for tries in range(1200):
   if a.is_file():
    buf=a.read_bytes()
    if buf[-2:]==bytes([255,217]):break
   time.sleep(.25)
  else:raise RuntimeError(str(a))
  proc.stdin.write(buf)
  if f%200==0:print('sub',f,flush=True)
 proc.stdin.close()
 assert proc.wait()==0
for i in range(250):
 if target.exists():break
 time.sleep(.5)
sp.run(["ffmpeg","-loglevel","error","-y","-i",str(video),"-i",str(target),"-c","copy","-map","0:v","-map","1:a","-metadata","title=El pueblo que desaparecía cada noche","-movflags","+faststart",str(p/"corregido.mp4")],check=True)
print("sub completo",flush=True)

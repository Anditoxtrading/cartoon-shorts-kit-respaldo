import subprocess as sp,shutil,json
from pathlib import Path
p=Path('out/pueblo')
def run(*args):sp.run(['ffmpeg','-loglevel','error','-nostdin','-y',*map(str,args)],check=True)
def probe(file):
 return json.loads(sp.check_output(['ffprobe','-v','error','-show_entries','stream=codec_name,duration,r_frame_rate,width,height,nb_frames,start_time','-of','json',str(file)]))['streams']
v=p/'corregido.mp4'
run('-i',v,'-map','0:v','-c','copy','-frames:v',1193,p/'antes.mp4')
run('-ss','41.16666','-i',v,'-map','0:v','-c','copy',p/'despues.mp4')
run('-framerate',30,'-start_number',1193,'-i',p/'pozo/%d.jpg','-vf','scale=in_range=full:out_range=tv:in_color_matrix=bt601:out_color_matrix=bt709,format=yuv420p,setsar=1,setpts=PTS+1193,ass=out/pueblo/es.ass,setpts=PTS-1193','-c:v','libx264','-threads',3,'-preset','veryfast','-crf',16,'-g',60,'-color_primaries','bt709','-color_trc','bt709','-colorspace','bt709',p/'caida.mp4')
for f,n in [('antes',1193),('caida',42),('despues',955)]:
 info=probe(p/(f+'.mp4'))[0];print(f,info,flush=True);assert int(info['nb_frames'])==n and float(info['start_time'])==0
(p/'segmentos.txt').write_text("file 'antes.mp4'\nduration 39.766667\nfile 'caida.mp4'\nduration 1.4\nfile 'despues.mp4'\n",encoding='ascii')
dest=p/'completo.mp4'
run('-f','concat','-safe','0','-i',p/'segmentos.txt','-i',v,'-map','0:v','-map','1:a','-c','copy','-metadata','title=El pueblo que desaparecía cada noche','-movflags','+faststart',dest)
i=probe(dest);print(i,flush=True)
assert all(float(a['duration'])==73 for a in i) and int(i[0]['nb_frames'])==2190
ts=json.loads(sp.check_output(['ffprobe','-v','error','-select_streams','v','-show_entries','packet=pts','-of','json',str(dest)]))['packets']
assert sorted([x['pts'] for x in ts])==[512*j for j in range(2190)]
for f in range(1193,1235):shutil.copyfile(p/f'pozo/{f}.jpg',p/f'pelicula/{f}.jpg')
run('-ss','39.82','-i',dest,'-frames:v',1,'-vf','scale=270:480',p/'entrada.jpg')
run('-ss','40.56','-i',dest,'-frames:v',1,'-vf','scale=270:480',p/'aro.jpg')
print('PASS',flush=True)


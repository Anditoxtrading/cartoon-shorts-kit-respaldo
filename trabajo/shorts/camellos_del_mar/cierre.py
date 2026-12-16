from pathlib import Path
import shutil,time,subprocess as sp,json
p=Path('out/camellos')
s=Path(__file__).parent
dst=Path('deliver/camellos_del_mar_es_1080.mp4')
for k in range(240):
 if (p/'coral/1662.jpg').is_file():break
 time.sleep(1)
for f in [*range(1238,1382),*range(1473,1663)]:
 a=p/f'coral/{f}.jpg'
 assert a.read_bytes()[-2:]==b'\xff\xd9'
 shutil.copyfile(a,p/f'master/{f}.jpg')
print('334 fotogramas cambiados',flush=True)
cmd=['ffmpeg','-v','error','-y','-threads','3','-framerate','30','-start_number','0','-i',str(p/'master/%d.jpg'),'-i',str(s/'audio/final.wav'),'-filter_complex_threads','2','-filter_complex','[0:v]scale=in_range=full:out_range=tv:in_color_matrix=bt601:out_color_matrix=bt709,format=yuv420p,setsar=1,split=2[ref][sub];[ref]scale=216:384:flags=area[qa];[sub]ass=out/camellos/es.ass[cc]','-map','[cc]','-map','1:a','-frames:v','1850','-c:v','libx264','-threads','4','-preset','veryfast','-crf','18','-maxrate','14M','-bufsize','24M','-pix_fmt','yuv420p','-color_primaries','bt709','-color_trc','bt709','-colorspace','bt709','-g','60','-af','volume=-0.32dB','-c:a','aac','-b:a','224k','-movflags','+faststart',str(p/'definitivo.mp4'),'-map','[qa]','-an','-c:v','libx264','-threads','1','-preset','ultrafast','-crf','10',str(p/'verificacion.mp4')]
sp.run(cmd,check=True)
info=json.loads(sp.check_output(['ffprobe','-v','error','-show_entries','stream=codec_name,nb_frames,width,height,duration,r_frame_rate,sample_rate','-of','json',str(p/'definitivo.mp4')]))['streams']
print(info,flush=True)
assert info[0]['nb_frames']=='1850' and float(info[1]['duration'])>61.5
shutil.copy2(p/'definitivo.mp4',dst)
shutil.copy2(dst,Path('Videos finales')/dst.name)
shutil.copy2(dst,'C:/workspace/Los_camellos_que_levantaban_barcos.mp4')
print('OK',dst.stat().st_size,flush=True)

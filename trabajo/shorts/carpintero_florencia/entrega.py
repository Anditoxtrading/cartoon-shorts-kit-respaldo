# El carpintero que dejó de ser él · encode: the 1832 frames + the mix + the one-word captions -> deliver/; a small copy without captions for flaw_scan.
#   python shorts/carpintero_florencia/entrega.py
from pathlib import Path
import subprocess as sp, json
p = Path('out/carpintero'); d = Path(__file__).parent
mix = d / 'audio/mix.wav'; F = 1880
final = Path('deliver/El_carpintero_que_dejo_de_ser_el.mp4'); tmp = p / 'codificacion.mp4'
for f in range(F): assert (p / 'final' / f'{f}.jpg').is_file(), f
cmd = ['ffmpeg', '-v', 'error', '-nostdin', '-y', '-f', 'image2pipe', '-framerate', '30', '-c:v', 'mjpeg', '-i', 'pipe:0', '-i', str(mix),
       '-filter_complex', '[0:v]scale=in_range=full:out_range=tv:in_color_matrix=bt601:out_color_matrix=bt709,format=yuv420p,setsar=1,split=2[sin][sub];[sin]scale=216:384:flags=area[qa];[sub]ass=out/carpintero/es.ass[cc]',
       '-map', '[cc]', '-map', '1:a', '-c:v', 'libx264', '-preset', 'medium', '-crf', '16', '-pix_fmt', 'yuv420p', '-g', '60', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-colorspace', 'bt709',
       '-c:a', 'aac', '-b:a', '192k', '-shortest', '-metadata', 'title=El carpintero que dejó de ser él', '-movflags', '+faststart', str(tmp),
       '-map', '[qa]', '-an', '-c:v', 'libx264', '-preset', 'ultrafast', '-crf', '12', str(p / 'revision.mp4')]
with sp.Popen(cmd, stdin=sp.PIPE) as proc:
    for f in range(F): proc.stdin.write((p / 'final' / f'{f}.jpg').read_bytes())
    proc.stdin.close(); assert proc.wait() == 0
info = json.loads(sp.check_output(['ffprobe', '-v', 'error', '-show_entries', 'stream=codec_name,nb_frames,width,height,duration', '-of', 'json', str(tmp)]))['streams']
print(info)
assert info[0]['width'] == 1080 and info[0]['height'] == 1920 and int(info[0]['nb_frames']) == F and info[1]['codec_name'] == 'aac' and abs(float(info[0]['duration']) - float(info[1]['duration'])) < 0.05
final.parent.mkdir(exist_ok=True); tmp.replace(final); print('VIDEO OK', final, final.stat().st_size)

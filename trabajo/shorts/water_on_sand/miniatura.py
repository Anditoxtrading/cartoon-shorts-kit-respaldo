"""Thumbnail of water_on_sand, 1080x1920. --render draws the 3D frame again; without it only the text layer is redone.
   Run from the kit folder: python shorts/water_on_sand/miniatura.py --render"""
import glob, json, os, shutil, subprocess, sys
from PIL import Image, ImageDraw, ImageFont
T = 'out/thumb_ws'; os.makedirs(T, exist_ok=True)
if '--render' in sys.argv:
    json.dump(dict(captions=False, audio=False, map=[1642], thumb=dict(water=2.6, skipRope=0), cams=[dict(pos=[-2.1, 1.0, 15.55], target=[-1.95, 2.06, 12], fov=92, roll=0)]), open(f'{T}/props.json', 'w'))
    shutil.rmtree(f'{T}/full', ignore_errors=True)
    r = subprocess.run(f'npx.cmd remotion render shorts/water_on_sand/index.ts KeysB4 {T}/full --props={T}/props.json --frames=0-0 --sequence --image-format=png --gl=angle --concurrency=1 --timeout=240000',
                       shell=True, stdout=open('logs/thumb_ws.log', 'w'), stderr=subprocess.STDOUT); assert r.returncode == 0
b = Image.open(glob.glob(f'{T}/full/*.png')[0]).convert('RGB'); assert b.size == (1080, 1920)
b.save('deliver/water_on_sand_es_miniatura_sin_texto.jpg', quality=93, subsampling=0)
S = 2; L = Image.new('RGBA', (1080 * S, 1920 * S), (0, 0, 0, 0)); D = ImageDraw.Draw(L); INK = (42, 20, 32, 255)
def line(t, size, cy, col):
    f = ImageFont.truetype('C:/Windows/Fonts/ariblk.ttf', size * S); kw = dict(font=f, anchor='mm')
    D.text((540 * S, (cy + 12) * S), t, fill=INK, stroke_width=19 * S, stroke_fill=INK, **kw)
    D.text((540 * S, cy * S), t, fill=col, stroke_width=17 * S, stroke_fill=INK, **kw); D.text((540 * S, cy * S), t, fill=col, **kw)
    print(t, [v // S for v in D.textbbox((540 * S, cy * S), t, stroke_width=17 * S, **kw)])
line('¿ESTÁ', 150, 362, (255, 255, 255, 255)); line('LOCO?', 200, 508, (255, 210, 58, 255))
L = L.rotate(3, resample=Image.BICUBIC, center=(540 * S, 430 * S)).resize((1080, 1920), Image.LANCZOS)
o = b.convert('RGBA'); o.alpha_composite(L); o = o.convert('RGB'); o.save('deliver/water_on_sand_es_miniatura.jpg', quality=93, subsampling=0)
# preview: full, 3:4 crop (profile grid), small sizes
P = Image.new('RGB', (1250, 960), '#222'); P.paste(o.resize((540, 960)), (0, 0)); P.paste(o.crop((0, 240, 1080, 1680)).resize((405, 540)), (560, 0))
P.paste(o.resize((120, 213)), (980, 0)); P.paste(o.resize((68, 120)), (1120, 0)); P.save(f'{T}/preview.png')

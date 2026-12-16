"""python out/dbg/pa_keys.py name f1 f2 a:b:step ... -> contact sheet of loose film frames"""
import sys, json, subprocess, glob, os, shutil
from PIL import Image, ImageDraw
name, fr = sys.argv[1], []
for a in sys.argv[2:]:
    if ':' in a: x, y, s = map(int, a.split(':')); fr += range(x, y, s)
    else: fr.append(int(a))
d = f'out/piel/{name}'; shutil.rmtree(d, ignore_errors=True)
json.dump(dict(captions=True, audio=False, map=fr), open('out/piel/keys.json', 'w'))
r = subprocess.run(f'npx.cmd remotion render shorts/piel_azotada/index.ts Keys {d} --props=out/piel/keys.json --sequence --scale=0.25 --gl=angle --concurrency=3 --timeout=240000', shell=True, stdout=open(f'logs/piel_{name}.log', 'w'), stderr=subprocess.STDOUT)
files = sorted(glob.glob(d + '/*.jpeg') + glob.glob(d + '/*.png'), key=lambda p: int(''.join(c for c in os.path.basename(p) if c.isdigit())))
print('exit', r.returncode, len(files))
W, H, n = 270, 480, 6
S = Image.new('RGB', (W * n, H * ((len(files) + n - 1) // n)), '#222'); D = ImageDraw.Draw(S)
for i, p in enumerate(files):
    x, y = (i % n) * W, (i // n) * H; S.paste(Image.open(p).convert('RGB').resize((W, H)), (x, y)); D.rectangle((x, y, x + 46, y + 16), fill='black'); D.text((x + 4, y + 3), str(fr[i]), fill='white')
S.save(f'out/piel/{name}.jpg', quality=88)

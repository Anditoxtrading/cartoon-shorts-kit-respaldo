"""key sheet: python out/dbg/as_keys.py name f1 f2 ... [--cols n] [--w px] [--crop]"""
import sys,json,subprocess,os,glob,shutil
from PIL import Image,ImageDraw
a=sys.argv[1:]; cols=8; W=180
if '--cols' in a: i=a.index('--cols'); cols=int(a[i+1]); del a[i:i+2]
if '--w' in a: i=a.index('--w'); W=int(a[i+1]); del a[i:i+2]
name=a[0]; fs=[]
for x in a[1:]:
    if ':' in x: p=list(map(int,x.split(':'))); fs+=list(range(p[0],p[1]+1,p[2] if len(p)>2 else 1))
    else: fs.append(int(x))
json.dump({"captions":True,"noFade":True,"audio":False,"map":fs},open('out/as_keys.json','w')); d=f'out/keys_{name}'; shutil.rmtree(d,ignore_errors=True)
sc=0.25 if W<=270 else 0.5
r=subprocess.run(f'npx.cmd remotion render shorts/aceite_de_sapo/index.ts Keys {d} --props=out/as_keys.json --sequence --image-format=jpeg --scale={sc} --gl=angle --concurrency=2 --timeout=240000',shell=True,stdout=open(f'logs/as_keys_{name}.log','w'),stderr=subprocess.STDOUT)
im=sorted(glob.glob(d+'/*.jpeg')); print(r.returncode,len(im))
if not im: sys.exit(print(open(f'logs/as_keys_{name}.log',encoding='utf-8',errors='ignore').read()[-1800:]))
cols=min(cols,len(im)); H=W*16//9; rows=(len(im)+cols-1)//cols; S=Image.new('RGB',(cols*W,rows*H)); D=ImageDraw.Draw(S)
for k,p in enumerate(im): x,y=k%cols*W,k//cols*H; S.paste(Image.open(p).resize((W,H)),(x,y)); D.rectangle([x,y,x+38,y+13],fill='black'); D.text((x+2,y+1),f'f{fs[k]}',fill='yellow')
S.save(f'out/dbg/keys_{name}.jpg',quality=88)

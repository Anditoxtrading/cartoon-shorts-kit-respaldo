import json,subprocess
from PIL import Image,ImageDraw,ImageFont,ImageFilter
import sys
if '--render' in sys.argv:
    json.dump(dict(captions=False,audio=False,map=[8],cams=[dict(pos=[-0.01,1.56,1.72],target=[-0.01,1.56,0],fov=71,roll=0)]),open('out/thumb/props.json','w'))
    r=subprocess.run('npx.cmd remotion render shorts/pajaro_pintado/index.ts Keys out/thumb/full --props=out/thumb/props.json --sequence --image-format=png --gl=angle --concurrency=1 --timeout=240000',shell=True,stdout=open('logs/thumb2.log','w'),stderr=subprocess.STDOUT); assert r.returncode==0
import glob
b=Image.open(glob.glob('out/thumb/full/*.png')[0]).convert('RGB'); assert b.size==(1080,1920)
b.save('deliver/pajaro_pintado_es_miniatura_sin_texto.jpg',quality=93,subsampling=0)
S=2; L=Image.new('RGBA',(1080*S,1920*S),(0,0,0,0)); D=ImageDraw.Draw(L)
INK=(42,20,32,255)
def line(t,size,cy,col):
    f=ImageFont.truetype('C:/Windows/Fonts/ariblk.ttf',size*S); kw=dict(font=f,anchor='mm')
    D.text((540*S,(cy+12)*S),t,fill=INK,stroke_width=19*S,stroke_fill=INK,**kw)
    D.text((540*S,cy*S),t,fill=col,stroke_width=17*S,stroke_fill=INK,**kw); D.text((540*S,cy*S),t,fill=col,**kw)
    x=D.textbbox((540*S,cy*S),t,stroke_width=17*S,**kw); print(t,[v//S for v in x])
line('¡PÁJARO',180,372,(255,255,255,255)); line('FALSO!',220,558,(255,210,58,255))
L=L.rotate(3,resample=Image.BICUBIC,center=(540*S,465*S)).resize((1080,1920),Image.LANCZOS)
g=Image.linear_gradient('L').transpose(Image.FLIP_TOP_BOTTOM).resize((1080,260)); m=Image.new('L',(1080,1920),0); m.paste(255,(0,0,1080,380)); m.paste(g,(0,380)); soft=Image.blend(b.filter(ImageFilter.GaussianBlur(9)),Image.new('RGB',b.size,'#5aa9ee'),0.3); b=Image.composite(soft,b,m)
b=b.convert('RGBA'); b.alpha_composite(L); o=b.convert('RGB'); o.save('deliver/pajaro_pintado_es_miniatura.jpg',quality=93,subsampling=0)
# preview: full, 3:4 crop, 9:16 at 120 px
P=Image.new('RGB',(1250,960),'#222'); P.paste(o.resize((540,960)),(0,0)); P.paste(o.crop((0,240,1080,1680)).resize((405,540)),(560,0)); P.paste(o.resize((120,213)),(980,0)); P.paste(o.resize((68,120)),(1120,0)); P.save('out/thumb/preview.png')

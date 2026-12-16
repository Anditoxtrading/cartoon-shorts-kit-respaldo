import re,json,sys
from pathlib import Path
from PIL import Image,ImageFont,ImageDraw
base=Path(__file__).parent
p=Path('out/camellos')
d=Path('deliver')
d.mkdir(exist_ok=True)
sub=json.loads((base/'audio/captions_es.json').read_text(encoding='utf8'))
def tc(f):
 a=(f*100)//30
 return f'0:{a//6000:02}:{a//100%60:02}.{a%100:02}'
header="""[Script Info]
ScriptType: v4.00+
PlayResX: 1080
PlayResY: 1920
ScaledBorderAndShadow: yes
WrapStyle: 2
YCbCr Matrix: TV.709
[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Palabra,Arial Black,124,&H00FFFFFF,&H00FFFFFF,&H00281316,&H68211113,0,0,0,0,100,100,0,0,1,9,5,5,32,32,20,1
[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
"""
font='C:/Windows/Fonts/ariblk.ttf'
special='MANDÓ AGUA BARCAZAS LEVANTAR BARCO CAPITÁN SOMBRERO OCÉANO ÁMSTERDAM ENCALLADO BARRILES CAJAS MADERA SUBIRLOS COMPUERTAS CHORROS HUNDIERON CUCHILLO TENEDOR CUERDAS BOMBAS SUBÍAN HAMACA METRO MEDIO SAL BARCAZA'.split()
assert len(sub)==213
for i,x in enumerate(sub):
 a=x['start'];b=x['endExclusive'];text=re.sub(r'[.,«»]','',x['text'].upper())
 if i<len(sub)-1:
  nex=sub[i+1]['start']
  if nex-b<=3:b=nex
  assert b<=nex
 assert a<b
 color='&H003BD8FF&' if text in special else '&H00FFFFFF&'
 size=124
 while ImageFont.truetype(font,size).getlength(text)>982:size-=2
 tag=r'{\pos(540,1350)\fs%d\1c%s\fscx92\fscy92\t(0,56,\fscx100\fscy100)}'%(size,color)
 header+=f'Dialogue: 0,{tc(a)},{tc(b)},Palabra,,0,0,0,,{tag}{text}\n'
(p/'es.ass').write_text(header,encoding='utf-8-sig')
print('PASS',len(sub),'palabras sin solapamiento')
if 'thumb' in sys.argv:
 from shutil import copyfile
 im=Image.open(p/'master/9001.jpg').convert('RGB')
 assert im.size==(1080,1920)
 copyfile(p/'master/9001.jpg',d/'camellos_del_mar_miniatura_limpia.jpg')
 canvas=Image.new('RGBA',(2160,3840))
 draw=ImageDraw.Draw(canvas)
 for txt,y,size,color in [('¿CÓMO LO',353,145,'white'),('LEVANTÓ?',501,149,'#ffdc35')]:
  f=ImageFont.truetype(font,size*2);w=f.getlength(txt)/2
  assert w<1008
  for offset,line,col in [(13,19,'#210f22'),(0,16,color),(0,0,color)]:
   draw.text((1080,2*(y+offset)),txt,font=f,fill=col,anchor='mm',stroke_width=line*2,stroke_fill='#210f22')
 title=canvas.rotate(2.5,resample=Image.Resampling.BICUBIC,center=(1080,870)).resize(im.size,Image.Resampling.LANCZOS)
 im.paste(title,(0,0),title)
 im.save(d/'camellos_del_mar_es_miniatura.jpg',quality=96,subsampling=0)
 sheet=Image.new('RGB',(800,530),'#15202a')
 for b,size,x in [(im,(297,528),0),(im.crop((0,240,1080,1680)),(258,344),309),(im,(120,213),584),(im,(68,121),719)]:sheet.paste(b.resize(size),(x,0))
 sheet.save(p/'mini.png')


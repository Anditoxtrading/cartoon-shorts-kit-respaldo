import re,json,sys
from pathlib import Path
from PIL import Image,ImageFont,ImageDraw
base=Path(__file__).parent
p=Path('out/pueblo')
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
special='NOCHE PUEBLO DESAPARECÍA TIERRA AFUERA TOMÁS ATARDECER GENTE SOL CORRIERON ANCIANA ENTRA CAMPANA LOCOS SONÓ TEMBLAR DESCENDÍAN MÁQUINA HUNDIENDO BOSQUE NIÑO LLAVE ABAJO ESPERANDO ABRIÓ CAYÓ TÚNEL ILUMINADA MISMO GRANDE MILES CIELO FALSO MANO PUERTA NOMBRE FOTOGRAFÍA MADRE PEQUEÑO TÚ CONSTRUISTE OLVIDASTE VENTANA ARTIFICIAL GRIETA ENORME DENTRO'.split()
assert len(sub)==237
for i,x in enumerate(sub):
 a=x['start'];b=x['endExclusive'];text=re.sub(r'[.,«»]','',x['text'].upper().strip('¡!¿?.,'))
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




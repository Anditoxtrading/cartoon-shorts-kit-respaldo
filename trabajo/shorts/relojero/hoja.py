from pathlib import Path
from PIL import Image,ImageDraw
import sys
p=Path('out/relojero')/sys.argv[1]
L=sorted([int(x.stem) for x in p.glob('*.jpg') if x.stem.isnumeric()])
if len(sys.argv)>2:L=[int(x) for x in sys.argv[2].split(',')]
for k in range(0,len(L),20):
 a=L[k:k+20];im=Image.new('RGB',(800,((len(a)+4)//5)*302));d=ImageDraw.Draw(im)
 for j,f in enumerate(a):
  q=Image.open(p/f'{f}.jpg');q.thumbnail((160,284));x=j%5*160;y=j//5*302;im.paste(q,(x,y));d.text((x,y+284),str(f),'white')
 im.save(p/('hoja%d.jpg'%(k//20)),quality=91)
print(len(L),len(set(L)))

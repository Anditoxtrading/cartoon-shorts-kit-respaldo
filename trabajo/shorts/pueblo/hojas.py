from pathlib import Path
from PIL import Image,ImageDraw
import sys,numpy as np
root=Path('out/pueblo')
src=root/sys.argv[1]
files=sorted(src.glob('*.jpg'),key=lambda p:int(p.stem))
if len(sys.argv)>2:files=[src/(x+'.jpg') for x in sys.argv[2].split(',')]
for j in range(0,len(files),25):
 sub=files[j:j+25];out=Image.new('RGB',(800,302*((len(sub)+4)//5)))
 d=ImageDraw.Draw(out)
 for i,p in enumerate(sub):
  a=Image.open(p);a.thumbnail((160,284))
  x=(i%5)*160;y=(i//5)*302;out.paste(a,(x,y));d.text((x+4,y+284),p.stem)
  if int(p.stem) in [31,278,518,1017,1213,1359,1541,1698,1953,2136]:
   b=np.asarray(a.convert('LAB')).reshape(-1,3).astype(float);print(p.stem,round(np.median(b[:,0])/2.55),round(np.median(np.linalg.norm(b[:,1:].astype('int8').astype(float),axis=1))))
 out.save(root/(src.name+str(j//25)+'.jpg'),quality=92)

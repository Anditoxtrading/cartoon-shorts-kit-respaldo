from PIL import Image, ImageDraw,ImageStat
import sys
from pathlib import Path
p=Path('out/camellos')/sys.argv[1]
frames=sorted(p.glob('*.jpg'),key=lambda x:int(x.stem))
if len(sys.argv)>2: frames=[p/(x+'.jpg') for x in sys.argv[2].split(',')]
n=5
for j in range(0,len(frames),20):
 out=Image.new('RGB',(800,310*((len(frames[j:j+20])+n-1)//n)))
 d=ImageDraw.Draw(out)
 bands=[]
 for i,f in enumerate(frames[j:j+20]):
  im=Image.open(f);im.thumbnail((158,280));x=i%n*160;y=i//n*310;out.paste(im,(x,y));d.text((x+4,y+281),f.stem,fill='#fff')
  bands.append(round(ImageStat.Stat(im.convert('L')).mean[0]))
 out.save(p.parent/(p.name+str(j)+'.jpg'),quality=92)
 print(j,'luma',min(bands),max(bands),'frames',len(bands))

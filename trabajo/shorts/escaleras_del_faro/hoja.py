import sys,numpy as np,cv2
from pathlib import Path
base=Path('out/aves')
p=base/sys.argv[1]
files=sorted(p.glob('*.jpg'),key=lambda f:int(f.stem))
if len(sys.argv)>2:files=[p/(x+'.jpg') for x in sys.argv[2].split(',')]
for j in range(0,len(files),16):
 out=np.zeros((4*352,792,3),np.uint8)
 for i,file in enumerate(files[j:j+16]):
  a=cv2.imread(str(file));b=cv2.resize(a,(198,352),interpolation=cv2.INTER_AREA);y,x=divmod(i,4)
  l=cv2.cvtColor(b,cv2.COLOR_BGR2GRAY);print(file.stem,int(l.mean()),round((l>249).mean(),3))
  for c,k in [(0,3),(255,1)]:cv2.putText(b,file.stem,(5,346),0,.45,(c,)*3,k,cv2.LINE_AA)
  out[y*352:y*352+352,x*198:x*198+198]=b
 cv2.imwrite(str(p)+str(j//16)+'.jpg',out)

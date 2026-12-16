import cv2,numpy as np,sys
from pathlib import Path
p=Path('out/faro')/sys.argv[1]
files=sorted(p.glob('*.jpg'),key=lambda f:int(f.stem))
if len(files)>16:files=[files[i] for i in [0,27,48,78,98,120,141,155,170,191,211,228,249,278,314,359]]
out=np.zeros((((len(files)+3)//4)*352,792,3),np.uint8)
for i,f in enumerate(files):
 a=cv2.imread(str(f));l=cv2.cvtColor(a,cv2.COLOR_BGR2LAB)[:,:,0]/2.55;print(f.stem, np.round(np.percentile(l,[10,50,90])),round((l>=99).mean(),3))
 b=cv2.resize(a,(198,352),interpolation=cv2.INTER_AREA);cv2.putText(b,f.stem,(6,345),0,.48,(255,255,255),1,cv2.LINE_AA);x=i%4*198;y=i//4*352;out[y:y+352,x:x+198]=b
cv2.imwrite(str(p)+'.jpg',out)

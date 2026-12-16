import sys,cv2,numpy as np
from pathlib import Path
d=Path('out/muneca_edison')/sys.argv[1]
files=sorted(d.glob('*.jpg'),key=lambda p:int(p.stem))
arr=[]
n=int(sys.argv[2])
w=800//n;h=round(w*16/9)
for p in files:
 im=cv2.imread(str(p))
 assert im is not None and im.std()>12,p
 m=cv2.resize(im,(w,h),interpolation=cv2.INTER_AREA)
 cv2.putText(m,p.stem,(2,h-4),0,.46,(0,255,255),1,cv2.LINE_AA)
 arr.append(m)
print(len(files),'frames',im.shape)
while len(arr)%n:arr.append(arr[-1])
cv2.imwrite(str(Path(__file__).parent/(d.name+'.jpg')),np.vstack([np.hstack(arr[i:i+n]) for i in range(0,len(arr),n)]))

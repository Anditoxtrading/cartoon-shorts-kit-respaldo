from pathlib import Path
import cv2,numpy as np
p=Path("out/pueblo")
a=np.zeros((714,792,3),np.uint8)
frames=list(range(2178,2190))+list(range(6))
def sample(f):return cv2.imread(str(p/'pelicula'/f'{f}.jpg'),cv2.IMREAD_REDUCED_COLOR_4)
for i,f in enumerate(frames):
 y,x=divmod(i,6);a[y*238:y*238+235,x*132:x*132+132]=cv2.resize(sample(f),(132,235),interpolation=cv2.INTER_AREA)
cv2.imwrite(str(p/'bucle.jpg'),a)
print('MAD ultimo / primero',float(np.mean(cv2.absdiff(sample(2189),sample(0)))))
for f in [30,287,514,1014,1213,1359,1541,1698,1932,2136]:
 img=sample(f)
 lab=cv2.cvtColor(img,cv2.COLOR_BGR2LAB).astype(float);L=lab[:,:,0]/2.55;C=np.linalg.norm(lab[:,:,1:]-128,axis=2)
 print(f, 'L50 L90 C50 C90',*[round(k,1) for k in [np.median(L),np.percentile(L,90),np.median(C),np.percentile(C,90)]])

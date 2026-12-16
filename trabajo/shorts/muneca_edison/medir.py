import cv2,numpy as np,sys
from pathlib import Path
im=cv2.imdecode(np.fromfile(sys.argv[1],np.uint8),1)
L,a,b=cv2.split(cv2.cvtColor(im.astype('float32')/255,cv2.COLOR_BGR2Lab))
C=np.hypot(a,b)
h=(np.degrees(np.arctan2(b,a))[C>12]-30)%360
print(im.shape,'L50 L90',np.percentile(L,[50,90]).round(1),'C50 C90',np.percentile(C,[50,90]).round(1),'hue%',(np.histogram(h,[0,80,170,290,360])[0]*100/len(h)).round(1),'white%',100*round((L>98).mean(),4))
cv2.imencode('.jpg',cv2.resize(im,(450,800),interpolation=cv2.INTER_AREA),[1,95])[1].tofile(str(Path(__file__).parent/'test.jpg'))

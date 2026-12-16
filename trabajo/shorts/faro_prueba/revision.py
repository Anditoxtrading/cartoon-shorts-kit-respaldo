from pathlib import Path
import cv2, numpy as np
root=Path('out/faro')
cap=cv2.VideoCapture(str(root/'El_faro.mp4'))
seq=[]
diff=[]
last=None
while True:
 ok,frame=cap.read()
 if not ok:break
 a=cv2.resize(frame,(135,240),interpolation=cv2.INTER_AREA).astype(np.float32)
 seq.append(a.mean())
 if last is not None:diff.append(abs(last-a).mean())
 last=a
print('Frame count',len(seq),'mean brightness range',min(seq),max(seq),'max successive change',max(diff),'at frame',np.argmax(diff)+1,'repetitions',sum(np.array(diff)<.05))
files=list((root/'scan').glob('flaw_*.jpg'))
if files:
 thumbs=[]
 for fn in files:
  img=cv2.imread(str(fn));thumbs.append(cv2.resize(img,(384,round(img.shape[0]*384/img.shape[1]))))
 w=max(x.shape[0] for x in thumbs)
 sheet=np.zeros(((len(files)+1)//2*w,768,3),np.uint8)
 for i,img in enumerate(thumbs):
  x=i%2*384;y=i//2*w;sheet[y:y+len(img),x:x+384]=img
 cv2.imwrite(str(root/'eventos.jpg'),sheet)

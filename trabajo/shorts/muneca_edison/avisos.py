from pathlib import Path
import cv2,numpy as np,json
p=Path('out/muneca_edison')
a=sorted(json.loads((p/'flaws/flaws.json').read_text())['events'],key=lambda i:i['f'])
want=set(x['f']+j for x in a for j in (-1,0,1))
frames={}
v=cv2.VideoCapture(str(p/'revision.mp4'))
for i in range(1848):
 ok,im=v.read()
 if i in want:frames[i]=im
w=52
panel=np.zeros((36*(w+3),5*160,3),np.uint8)
for j,e in enumerate(a):
 x1,y1,x2,y2=e['box'];x=(x1+x2+1)*6;y=(y1+y2+1)*6
 r=max(26,(x2-x1+1)*6+6,(y2-y1+1)*6+6)
 for z,k in enumerate([-1,0,1]):
  im=frames[e['f']+k]
  im=im[max(y-r,0):y+r,max(x-r,0):x+r]
  u=(j%5)*160+z*w;v=(j//5)*(w+3)
  panel[v:v+w,u:u+w]=cv2.resize(im,(w,w),interpolation=cv2.INTER_AREA)
cv2.imwrite(str(Path(__file__).parent/'todos.jpg'),panel)

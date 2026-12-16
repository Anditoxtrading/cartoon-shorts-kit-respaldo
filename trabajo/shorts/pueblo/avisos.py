import cv2,json,numpy as np
from pathlib import Path
p=Path('out/pueblo')
data=json.loads((p/'scan/flaws.json').read_text())
events=data['events']
print('scanned',data['frames'],'alerts',len(events))
found=[]
for e in sorted(events,key=lambda x:-x['sev']):
 f=e['f']
 if all(abs(f-x)>9 for x in found):found.append(f)
 if len(found)==10:break
sheet=np.zeros((len(found)*181,800,3),np.uint8)
for i,f in enumerate(found):
 for j in range(6):
  image=cv2.imread(str(p/'pelicula'/f'{max(0,min(2189,f+j-2))}.jpg'),cv2.IMREAD_REDUCED_COLOR_4)
  image=cv2.resize(image,(99,176),interpolation=cv2.INTER_AREA)
  sheet[i*181:i*181+176,99*j:99*j+99]=image
 cv2.putText(sheet,str(f),(610,i*181+62),0,.68,(255,255,255),2)
 cv2.putText(sheet,next(e['kind'] for e in events if e['f']==f),(610,i*181+107),0,.51,(120,218,255),1)
if found:cv2.imwrite(str(p/'avisos.jpg'),sheet)
print(found)


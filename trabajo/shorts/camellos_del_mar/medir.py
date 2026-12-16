from PIL import Image
import numpy as np,sys
from pathlib import Path
p=Path(sys.argv[1])
im=Image.open(p).convert('RGB')
thumb=im.copy()
thumb.thumbnail((450,800))
thumb.save(p.with_name(p.stem+'_vista.png'))
rgb=np.asarray(thumb,dtype=float)/255
rgb=np.where(rgb<=.04045,rgb/12.92,((rgb+.055)/1.055)**2.4)
xyz=rgb@np.array([[.41246,.21267,.01933],[.35758,.71515,.11919],[.18044,.07217,.95030]])/[.95047,1,1.08883]
x,y,z=np.moveaxis(np.where(xyz>.008856,np.cbrt(xyz),7.787*xyz+16/116),-1,0)
L=116*y-16
a=500*(x-y);b=200*(y-z);c=np.hypot(a,b)
h=(np.degrees(np.arctan2(b,a))+360)%360
f=np.histogram(h[c>12],bins=[0,30,110,200,320,360])[0]; f[0]+=f[-1]
f=f[:-1]/max(f[:-1].sum(),1)*100
l,m=np.percentile(L,[50,90]);s=np.percentile(c,90)
for t,v,ok in [('L50',l,51<=l<=76),('L90-L50',m-l,m-l>=20),('C90',s,25<=s<=41),('negros %',100*(L<5).mean(),(L<5).mean()<=.03),('familia max %',max(f),max(f)<=80),('ocre %',f[1],f[1]<=70)]:
 print(t,round(v,2),'PASS' if ok else 'FUERA DE REFERENCIA')
print(im.size)
# Regla 2. Variación de luz del agua bajo el barco comparada con la versión inicial.
if p.stem!='Puerto_07':
 base=Image.open(p.with_name('Puerto_07.png')).convert('RGB')
 base.thumbnail((450,800))
 def detalle(shot):
  y=np.array(shot.convert('L'),float)[575:740,70:380]
  return np.mean(np.abs(np.diff(y,axis=0)))
 ref,actual=detalle(base),detalle(thumb)
 print('Detalle vertical del agua',round(ref,2),'->',round(actual,2),'PASS' if actual>ref else 'FAIL')

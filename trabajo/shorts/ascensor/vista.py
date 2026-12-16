from pathlib import Path
import sys,numpy as np
from PIL import Image
p=Path('out/ascensor')/sys.argv[1]
im=Image.open(p/'0.jpg')
im.thumbnail((432,768))
x=np.asarray(im)/255.
x=np.where(x>.04045,((x+.055)/1.055)**2.4,x/12.92)
a,b,c=np.moveaxis(x@np.array([[.4124564,.2126729,.0193339],[.3575761,.7151522,.119192],[.1804375,.072175,.9503041]])/[.95047,1,1.08883],-1,0)
def f(t):return np.where(t>.008856,t**(1/3),7.787*t+16/116)
L=116*f(b)-16
u,v=500*(f(a)-f(b)),200*(f(b)-f(c))
C=np.hypot(u,v)
h=np.degrees(np.arctan2(v,u))[C>12]%360
print('L50 L90 C90',np.percentile(L,[50,90]),np.percentile(C,90),'hues',np.histogram((h-30)%360,[0,80,170,290,360])[0]/len(h))
im.save(p/'revision.jpg',quality=95)

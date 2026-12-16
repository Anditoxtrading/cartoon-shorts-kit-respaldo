import sys,cv2,numpy as np
im=cv2.imread(sys.argv[1]); lab=cv2.cvtColor(im.astype(np.float32)/255,cv2.COLOR_BGR2LAB); L,a,b=lab[...,0],lab[...,1],lab[...,2]; C=np.hypot(a,b); h=np.degrees(np.arctan2(b,a))%360; m=C>12
p=lambda x,q:np.percentile(x,q)
f=lambda lo,hi:100*np.mean((h[m]>=lo)&(h[m]<hi))
print(f"L50 {p(L,50):.1f} L90-L50 {p(L,90)-p(L,50):.1f} C50 {p(C,50):.1f} C90 {p(C,90):.1f} orange {f(30,110):.0f}% green {f(110,200):.0f}% blue {f(200,320):.0f}% pink {100-f(30,320):.0f}% black {100*np.mean(L<5):.2f}%")

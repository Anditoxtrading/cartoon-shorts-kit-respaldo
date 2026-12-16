from PIL import Image,ImageCms
import numpy as np,sys
a=Image.open('out/relojero/'+sys.argv[1]+'/0.jpg')
x=np.array(ImageCms.profileToProfile(a,ImageCms.createProfile("sRGB"),ImageCms.createProfile("LAB"),outputMode='LAB')).astype(float)
L,A,B=x.transpose(2,0,1);A[A>=128]-=256;B[B>=128]-=256
C=np.hypot(A,B);h=np.degrees(np.arctan2(B,A))%360;h=h[C>12]
print(a.size,'L',np.percentile(L,[50,90])/2.55,'C',np.percentile(C,[50,90]),'hue',np.histogram((h-30)%360,bins=[0,80,170,290,360])[0]/len(h))
a.thumbnail((450,800));a.save('out/relojero/'+sys.argv[1]+'/muestra.jpg',quality=95)

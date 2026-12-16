import cv2,numpy as np,sys
a=cv2.imread(sys.argv[1]); w=cv2.resize(a,(540,960),interpolation=cv2.INTER_AREA); c=a[640:1340,180:1080]
s=np.full((960,1440,3),255,np.uint8); s[:,:540]=w; s[:700,540:]=c; cv2.imwrite(sys.argv[2],s)

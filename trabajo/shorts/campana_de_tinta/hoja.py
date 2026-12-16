# Contact sheet of rendered frames: python hoja.py <folder> <out.jpg> [cols] [width px] [first] [last]
import sys, os, cv2, numpy as np
d, out = sys.argv[1], sys.argv[2]
cols = int(sys.argv[3]) if len(sys.argv) > 3 else 10
W = int(sys.argv[4]) if len(sys.argv) > 4 else 1600
a = int(sys.argv[5]) if len(sys.argv) > 5 else -1
b = int(sys.argv[6]) if len(sys.argv) > 6 else 10**9
fs = sorted(int(n[:-4]) for n in os.listdir(d) if n.endswith(".jpg") and a <= int(n[:-4]) <= b)
tw = W // cols; th = tw * 16 // 9
rows = (len(fs) + cols - 1) // cols
sheet = np.full((rows * (th + 18), cols * tw, 3), 24, np.uint8)
for k, f in enumerate(fs):
    im = cv2.resize(cv2.imread(f"{d}/{f}.jpg"), (tw, th), interpolation=cv2.INTER_AREA)
    r, c = divmod(k, cols); y = r * (th + 18); x = c * tw
    sheet[y:y + th, x:x + tw] = im
    cv2.putText(sheet, str(f), (x + 4, y + th + 14), cv2.FONT_HERSHEY_SIMPLEX, 0.45, (230, 230, 230), 1)
cv2.imwrite(out, sheet, [cv2.IMWRITE_JPEG_QUALITY, 88])
print(len(fs), "frames", sheet.shape)

# contact sheet: python hoja.py <dir> <out> [first] [last]
import sys, glob, os
from PIL import Image, ImageDraw
d, out = sys.argv[1], sys.argv[2]
fs = sorted(int(os.path.basename(p)[:-4]) for p in glob.glob(d + '/*.jpg'))
a = int(sys.argv[3]) if len(sys.argv) > 3 else 0; b = int(sys.argv[4]) if len(sys.argv) > 4 else 99999
fs = [f for f in fs if a <= f <= b]
w, h, cols = 162, 288, 8; rows = (len(fs) + cols - 1) // cols
S = Image.new('RGB', (cols * w, rows * h), 'black'); dr = ImageDraw.Draw(S)
for i, f in enumerate(fs):
    S.paste(Image.open(f'{d}/{f}.jpg').resize((w, h)), ((i % cols) * w, (i // cols) * h)); dr.text(((i % cols) * w + 3, (i // cols) * h + 2), str(f), fill='yellow')
S.save(out)

"""Review materials for the final cut: a contact sheet (1 frame every 30 f, numbered), the loop strip (last 12 + first 6 frames)."""
import subprocess
import sys
from PIL import Image, ImageDraw

src, out = sys.argv[1], sys.argv[2]
tmp = out + "_tmp"
import os
os.makedirs(tmp, exist_ok=True)
subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", src, "-vf", "select='not(mod(n\\,30))',scale=135:-1", "-fps_mode", "passthrough", f"{tmp}/c_%03d.png"], check=True)
fs = sorted(f for f in os.listdir(tmp) if f.startswith("c_"))
w, h = Image.open(f"{tmp}/{fs[0]}").size
cols = 11; rows = (len(fs) + cols - 1) // cols
S = Image.new("RGB", (cols * w, rows * h), "white"); d = ImageDraw.Draw(S)
for i, f in enumerate(fs):
    x, y = (i % cols) * w, (i // cols) * h; S.paste(Image.open(f"{tmp}/{f}"), (x, y)); d.rectangle([x, y, x + 44, y + 14], fill="black"); d.text((x + 2, y + 2), f"f{i * 30}", fill="yellow")
S.save(out + "_contact.jpg", quality=85)
# loop strip: frames 1828..1839 then 0..5
subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", src, "-vf", "select='gte(n\\,1828)+lte(n\\,5)',scale=120:-1", "-fps_mode", "passthrough", f"{tmp}/l_%03d.png"], check=True)
ls = sorted(f for f in os.listdir(tmp) if f.startswith("l_"))
ims = [Image.open(f"{tmp}/{f}") for f in ls]
ims = ims[6:] + ims[:6]   # the select gives 0..5 first, then 1828..1839
L = Image.new("RGB", (len(ims) * ims[0].width, ims[0].height), "white")
for i, im in enumerate(ims): L.paste(im, (i * im.width, 0))
L.save(out + "_loop.jpg", quality=85)
print(len(fs), "contact frames;", len(ims), "loop frames")

# Los elefantes de Metelo · finds frames of the master that the GPU spoiled (walls gone black, textures lost: "GPU state invalid" in the log).
# A spoiled frame is much darker than both neighbours inside the same shot. Prints the frames to render again (comma list for run.cjs).
#   python shorts/elefantes_metelo/revisa_negros.py out/elef/film1080 1856 455,466,...(cuts)
import sys
from pathlib import Path
import numpy as np
from PIL import Image
d, N = Path(sys.argv[1]), int(sys.argv[2]); cuts = {int(c) for c in sys.argv[3].split(',')} if len(sys.argv) > 3 else set()
def luma(f):
    im = Image.open(d / f'{f}.jpg').convert('L').resize((54, 96)); return np.asarray(im, dtype=np.float32)
L = [luma(f) for f in range(N)]
bad = []
for f in range(N):
    nb = [g for g in (f - 1, f + 1) if 0 <= g < N and not (g == f + 1 and g in cuts) and not (g == f - 1 and f in cuts)]
    if not nb: continue
    # share of the picture that turned much darker than every neighbour
    dark = min(float(np.mean(L[g] - L[f] > 45)) for g in nb)
    if dark > 0.12: bad.append(f)
print('malos', len(bad)); print(','.join(map(str, bad)))

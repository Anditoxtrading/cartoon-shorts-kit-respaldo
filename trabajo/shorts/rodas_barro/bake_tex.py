"""rodas_barro · TEXTURES: Poly Haven CC0 photos (local copies) -> 1024 tileable colour + GL normal maps.
   python shorts/rodas_barro/bake_tex.py   (from the working folder) -> public/rodas_barro/tex/<name>_{col,nor}.jpg + out/rodas/baked.jpg
   Rhodes palette: honey limestone ashlar, whitewash, white marble, Aegean-blue paint, dark wet mud, rawhide and timber of the siege tower."""
import os
import cv2
import numpy as np

A = 'C:/cartoon-kit/rick-match/assets/'
OUT = 'public/rodas_barro/tex/'
N = 1024
os.makedirs(OUT, exist_ok=True)
os.makedirs('out/rodas', exist_ok=True)
rng = np.random.default_rng(305)


def load(n, f='Diffuse'):
    im = cv2.imread(f'{A}{n}/{f}.jpg')
    assert im is not None, n
    return cv2.resize(im, (N, N), interpolation=cv2.INTER_AREA).astype(np.float32) / 255


def grade(c, sat=1.0, gain=1.0, tint=(1, 1, 1), flat=0.0):
    """flat 0-1 removes big stains (keeps the photo detail), BGR tint"""
    if flat:
        t = np.tile(c, (3, 3, 1))
        b = cv2.GaussianBlur(t, (0, 0), 60)[N:2 * N, N:2 * N]
        c = c - flat * (b - b.mean(axis=(0, 1)))
    g = c.mean(axis=2, keepdims=True)
    c = g + (c - g) * sat
    return np.clip(c * gain * np.array(tint, np.float32), 0, 1)


def save(name, col, nor):
    cv2.imwrite(f'{OUT}{name}_col.jpg', (col * 255).astype(np.uint8), [cv2.IMWRITE_JPEG_QUALITY, 90])
    cv2.imwrite(f'{OUT}{name}_nor.jpg', (nor * 255).astype(np.uint8), [cv2.IMWRITE_JPEG_QUALITY, 92])


def photo(name, src, **k):
    save(name, grade(load(src), **k), load(src, 'nor_gl'))


def height_nor(h, s):
    dx = (np.roll(h, -1, 1) - np.roll(h, 1, 1)) * s
    dy = (np.roll(h, -1, 0) - np.roll(h, 1, 0)) * s
    n = np.dstack([np.ones_like(h), dy, -dx])  # BGR = z, y, x
    n /= np.linalg.norm(n, axis=2, keepdims=True)
    return n * .5 + .5



# tints are BGR
photo('ashlar', 'castle_brick_01', sat=.35, gain=1.45, tint=(.7, .9, 1.08), flat=.6)        # honey limestone blocks of the wall
photo('lime', 'white_plaster_rough_01', sat=.15, gain=1.9, tint=(.96, .99, 1.02), flat=.9)   # whitewash
photo('wood', 'rough_wood', sat=.9, gain=.9, flat=.5)
photo('darkwood', 'dark_wooden_planks', sat=.8, gain=.85, flat=.5)
photo('planks', 'brown_planks_03', sat=.9, gain=1.0, flat=.5)
photo('blue', 'weathered_plank_siding', sat=.5, gain=1.05, tint=(1.25, .78, .38), flat=.5)   # Aegean-blue doors
photo('hide', 'hessian_230', sat=.45, gain=.78, tint=(.62, .8, 1.0), flat=.6)               # rawhide panels of the tower
photo('linen', 'rough_linen', sat=.2, gain=1.3, tint=(.9, .98, 1.04), flat=.6)
photo('bronze', 'rusty_metal_04', sat=.45, gain=.8, tint=(.45, .8, 1.1), flat=.5)
photo('ground', 'dry_ground_01', sat=.55, gain=1.15, tint=(.86, .97, 1.04), flat=.6)        # dry sandy plain
photo('mud', 'brown_mud_dry', sat=.8, gain=.72, tint=(.7, .85, 1.0), flat=.5)                 # wet filth and mud (darker; the material makes it glossy)
photo('dirt', 'raked_dirt', sat=.6, gain=1.0, flat=.6)
photo('grass', 'sparse_grass', sat=.6, gain=1.0, tint=(.8, 1.0, 1.05), flat=.6)

pl = load('white_plaster_rough_01')
lum = pl.mean(axis=2)
spk = cv2.GaussianBlur(rng.random((N, N)).astype(np.float32), (0, 0), 1.2)
wob = cv2.GaussianBlur(rng.random((N, N)).astype(np.float32), (0, 0), 40)
# agora paving: pale warm limestone, one slab per tile (joints are geometry)
base = (.72 + .4 * (lum - lum.mean()) + .8 * (spk - spk.mean()) + 6 * (wob - wob.mean()))[..., None]
save('slab', np.clip(base * np.array([.80, .88, .94], np.float32), 0, 1), height_nor(cv2.GaussianBlur(lum, (0, 0), 1.0) * .6 + spk * .5, 5))
# white marble with faint grey veins (columns, statue base, plaque frame)
nz = lambda s: (lambda a: (a - a.mean()) / a.std())(cv2.GaussianBlur(np.tile(rng.random((N, N)).astype(np.float32), (3, 3)), (0, 0), s)[N:2 * N, N:2 * N])
x = np.linspace(0, 6 * np.pi, N)[None, :] + 1.6 * nz(60) + .5 * nz(14)
v = (1 - np.clip(np.abs(np.sin(x)) * 4, 0, 1)) * (.3 + .2 * nz(40).clip(-1, 1))
save('marble', np.clip(.93 - .16 * v + .04 * (lum - lum.mean()), 0, 1)[..., None] * np.array([.95, .98, 1.0], np.float32), height_nor(lum * .1, 2))

names = sorted(f[:-8] for f in os.listdir(OUT) if f.endswith('_col.jpg'))
tiles = [cv2.resize(cv2.imread(f'{OUT}{n}_col.jpg'), (190, 190)) for n in names]
for t, n in zip(tiles, names):
    cv2.putText(t, n, (6, 22), cv2.FONT_HERSHEY_SIMPLEX, .6, (255, 255, 255), 2)
while len(tiles) % 6:
    tiles.append(np.zeros_like(tiles[0]))
cv2.imwrite('out/rodas/baked.jpg', np.vstack([np.hstack(tiles[i:i + 6]) for i in range(0, len(tiles), 6)]))
print('baked', len(names), names)

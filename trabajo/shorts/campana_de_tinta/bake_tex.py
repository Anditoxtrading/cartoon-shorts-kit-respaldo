"""campana_de_tinta · TEXTURES: Poly Haven CC0 photos (local copies) -> 1024 tileable colour + GL normal maps.
   python shorts/torre_de_lluvia/bake_tex.py   (from the working folder) -> public/campana_de_tinta/tex/<name>_{col,nor}.jpg + out/campana/baked.jpg"""
import os
import cv2
import numpy as np

A = 'C:/cartoon-kit/rick-match/assets/'
OUT = 'public/campana_de_tinta/tex/'
N = 1024
os.makedirs(OUT, exist_ok=True)
os.makedirs('out/campana', exist_ok=True)
rng = np.random.default_rng(1088)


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



photo('plaster', 'white_plaster_rough_01', sat=.2, gain=1.8, tint=(.95, .99, 1.0), flat=.9)
photo('brick', 'castle_brick_01', sat=.15, gain=1.0, tint=(1.04, 1.0, .96), flat=.6)
photo('floor', 'dark_wooden_planks', sat=.9, gain=1.1, flat=.5)
photo('wood', 'rough_wood', sat=.9, gain=.85, flat=.5)
photo('blackwood', 'lacquered_cherry_wood', sat=.25, gain=.32, flat=.4)
photo('redwood', 'lacquered_cherry_wood', sat=1.5, gain=.95, tint=(.55, .6, 1.25), flat=.4)
photo('bamboo', 'bamboo_veneer', sat=1.0, gain=1.0, flat=.4)
photo('linen', 'rough_linen', sat=.2, gain=1.25, tint=(.86, .97, 1.08), flat=.6)
photo('cloth', 'hessian_230', sat=.2, gain=.28, tint=(1.1, 1.0, .95), flat=.6)
photo('patina', 'rusty_metal_04', sat=.25, gain=.9, tint=(.75, 1.0, .7), flat=.5)
photo('ground', 'dirt_floor', sat=.6, gain=1.0, flat=.6)

# flagstone face: plaster detail, cool grey granite speckle (one slab per tile, the slab joints are real geometry)
pl = load('white_plaster_rough_01')
lum = pl.mean(axis=2)
spk = cv2.GaussianBlur(rng.random((N, N)).astype(np.float32), (0, 0), 1.2)
wob = cv2.GaussianBlur(rng.random((N, N)).astype(np.float32), (0, 0), 40)
base = (.6 + .45 * (lum - lum.mean()) + .9 * (spk - spk.mean()) + 6 * (wob - wob.mean()))[..., None]
save('slab', np.clip(base * np.array([.86, .84, .80], np.float32), 0, 1), height_nor(cv2.GaussianBlur(lum, (0, 0), 1.0) * .6 + spk * .5, 5))

# roof tile surface: dark grey fired clay
tl = np.clip((.30 + .35 * (lum - lum.mean()) + 4 * (wob - wob.mean()))[..., None] * np.array([1.0, .97, .93], np.float32), 0, 1)
save('tile', tl, height_nor(cv2.GaussianBlur(lum, (0, 0), 1.5) * .5, 4))

# sheet: one look at everything
names = sorted(f[:-8] for f in os.listdir(OUT) if f.endswith('_col.jpg'))
tiles = [cv2.resize(cv2.imread(f'{OUT}{n}_col.jpg'), (190, 190)) for n in names]
for t, n in zip(tiles, names):
    cv2.putText(t, n, (6, 22), cv2.FONT_HERSHEY_SIMPLEX, .6, (255, 255, 255), 2)
while len(tiles) % 5:
    tiles.append(np.zeros_like(tiles[0]))
cv2.imwrite('out/campana/baked.jpg', np.vstack([np.hstack(tiles[i:i + 5]) for i in range(0, len(tiles), 5)]))
print('baked', len(names), names)

"""carpintero_florencia · TEXTURES: Poly Haven CC0 photos (local copies) -> 1024 tileable colour + GL normal maps.
   python shorts/carpintero_florencia/bake_tex.py   (from the working folder) -> public/carpintero_florencia/tex/<name>_{col,nor}.jpg + out/carpintero/baked.jpg
   Florence palette: ochre and siena plaster, blue-grey pietra serena, white and green marble, terracotta tiles, green shutters."""
import os
import cv2
import numpy as np

A = 'C:/cartoon-kit/rick-match/assets/'
OUT = 'public/carpintero_florencia/tex/'
N = 1024
os.makedirs(OUT, exist_ok=True)
os.makedirs('out/carpintero', exist_ok=True)
rng = np.random.default_rng(1409)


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


# plaster: warm ochre, a paler siena-pink, a cream; tints are BGR
photo('ochre', 'white_plaster_rough_01', sat=.3, gain=1.75, tint=(.62, .86, 1.04), flat=.85)
photo('siena', 'white_plaster_rough_01', sat=.3, gain=1.7, tint=(.62, .74, 1.02), flat=.85)
photo('cream', 'white_plaster_rough_01', sat=.2, gain=1.85, tint=(.84, .95, 1.02), flat=.9)
photo('stone', 'castle_brick_01', sat=.1, gain=1.05, tint=(1.06, 1.0, .92), flat=.6)        # rustic pietra serena blocks
photo('wood', 'rough_wood', sat=.9, gain=.9, flat=.5)
photo('darkwood', 'dark_wooden_planks', sat=.8, gain=.9, flat=.5)
photo('planks', 'brown_planks_03', sat=.9, gain=1.0, flat=.5)
photo('shutter', 'weathered_plank_siding', sat=.45, gain=1.0, tint=(.62, .98, .66), flat=.5)  # faded green
photo('linen', 'rough_linen', sat=.2, gain=1.3, tint=(.9, .98, 1.04), flat=.6)
photo('iron', 'rusty_metal_04', sat=.25, gain=.45, flat=.5)
photo('dirt', 'raked_dirt', sat=.6, gain=1.0, flat=.6)

pl = load('white_plaster_rough_01')
lum = pl.mean(axis=2)
spk = cv2.GaussianBlur(rng.random((N, N)).astype(np.float32), (0, 0), 1.2)
wob = cv2.GaussianBlur(rng.random((N, N)).astype(np.float32), (0, 0), 40)

# paving: blue-grey sandstone, one slab per tile (joints are real geometry)
base = (.6 + .45 * (lum - lum.mean()) + .9 * (spk - spk.mean()) + 6 * (wob - wob.mean()))[..., None]
save('slab', np.clip(base * np.array([.74, .74, .70], np.float32), 0, 1), height_nor(cv2.GaussianBlur(lum, (0, 0), 1.0) * .6 + spk * .5, 5))

# marble: white with soft grey veins; green (verde di Prato): very dark green with pale veins
nz = lambda s: (lambda a: (a - a.mean()) / a.std())(cv2.GaussianBlur(np.tile(rng.random((N, N)).astype(np.float32), (3, 3)), (0, 0), s)[N:2 * N, N:2 * N])
x = np.linspace(0, 6 * np.pi, N)[None, :] + 1.6 * nz(60) + .5 * nz(14)
vein = np.abs(np.sin(x))
v = (1 - np.clip(vein * 4, 0, 1)) * (.35 + .25 * nz(40).clip(-1, 1))
white = np.clip(.92 - .22 * v + .05 * (lum - lum.mean()), 0, 1)[..., None] * np.array([.97, .98, 1.0], np.float32)
save('marble', white, height_nor(lum * .1, 2))
green = np.clip(.34 + .45 * v + .04 * (lum - lum.mean()), 0, 1)[..., None] * np.array([.78, 1.0, .58], np.float32)
save('verde', green, height_nor(lum * .1, 2))

# roof: terracotta fired clay
tl = np.clip((.52 + .35 * (lum - lum.mean()) + 5 * (wob - wob.mean()))[..., None] * np.array([.42, .62, 1.0], np.float32), 0, 1)
save('terra', tl, height_nor(cv2.GaussianBlur(lum, (0, 0), 1.5) * .5, 4))

# straw for the cell floor
st = np.zeros((N, N), np.float32)
for _ in range(2600):
    x0, y0, a, L = rng.random() * N, rng.random() * N, rng.random() * np.pi, 30 + rng.random() * 90
    cv2.line(st, (int(x0), int(y0)), (int(x0 + L * np.cos(a)), int(y0 + L * np.sin(a))), float(.5 + .5 * rng.random()), 2)
st = cv2.GaussianBlur(st, (0, 0), .8)
save('straw', np.clip((.25 + .6 * st)[..., None] * np.array([.35, .72, .92], np.float32), 0, 1), height_nor(st, 3))

names = sorted(f[:-8] for f in os.listdir(OUT) if f.endswith('_col.jpg'))
tiles = [cv2.resize(cv2.imread(f'{OUT}{n}_col.jpg'), (190, 190)) for n in names]
for t, n in zip(tiles, names):
    cv2.putText(t, n, (6, 22), cv2.FONT_HERSHEY_SIMPLEX, .6, (255, 255, 255), 2)
while len(tiles) % 6:
    tiles.append(np.zeros_like(tiles[0]))
cv2.imwrite('out/carpintero/baked.jpg', np.vstack([np.hstack(tiles[i:i + 6]) for i in range(0, len(tiles), 6)]))
print('baked', len(names), names)

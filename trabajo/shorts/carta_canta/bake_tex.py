"""carta_canta · TEXTURES: Poly Haven CC0 photos (local copies) -> 1024 tileable colour + GL normal maps.
   python shorts/carta_canta/bake_tex.py   (from the working folder) -> public/carta_canta/tex/<name>_{col,nor}.jpg + out/carta/baked.jpg
   Peruvian coast about 1550: pale sand, grey-tan adobe, the reddish adobe of the Pachacamac temple, dark irrigated soil, reed mats, cane,
   indigo-painted Lima plaster, dark cedar, red herringbone brick."""
import os
import cv2
import numpy as np

A = 'C:/cartoon-kit/rick-match/assets/'
OUT = 'public/carta_canta/tex/'
N = 1024
os.makedirs(OUT, exist_ok=True)
os.makedirs('out/carta', exist_ok=True)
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
photo('sand', 'dry_ground_01', sat=.3, gain=1.42, tint=(.82, .95, 1.04), flat=.7)            # pale coastal sand of the road and dunes
photo('adobe', 'white_plaster_rough_01', sat=.1, gain=1.3, tint=(.62, .76, .88), flat=.85)   # mud plaster of the adobe walls: smooth earth, tan-grey
photo('adobebrick', 'brown_mud_dry', sat=.35, gain=1.45, tint=(.8, .9, 1.0), flat=.6)        # the bare adobe bricks where the plaster fell
photo('adobered', 'brown_mud_dry', sat=.6, gain=1.25, tint=(.66, .8, 1.1), flat=.6)          # the reddish weathered adobe of the temple
photo('soil', 'forest_ground_04', sat=.6, gain=.8, tint=(.8, .9, 1.0), flat=.5)              # dark irrigated soil of the melon field
photo('leafy', 'leafy_grass', sat=1.1, gain=1.0, tint=(.7, 1.05, .9), flat=.5)               # vines between the furrows
photo('reed', 'reed_roof_04', sat=.6, gain=1.1, flat=.5)                                     # reed mats of the ramada and the roofs
photo('cane', 'bamboo_veneer', sat=.6, gain=1.0, flat=.4)                                    # the porters' baskets
photo('anil', 'white_plaster_rough_01', sat=.1, gain=1.15, tint=(.78, .47, .27), flat=.9)    # indigo-painted plaster of Lima
photo('lime', 'white_plaster_rough_01', sat=.15, gain=1.8, tint=(.94, .98, 1.02), flat=.9)   # the white plinth and trims
photo('cedar', 'dark_wooden_planks', sat=.9, gain=.82, tint=(.8, .9, 1.06), flat=.5)          # carved cedar balcony and doors
photo('wood', 'rough_wood', sat=.8, gain=.95, flat=.5)                                       # posts, table
photo('bark', 'pine_bark', sat=.5, gain=.9, flat=.4)                                         # the huarango trunk, horcones
photo('street', 'park_dirt', sat=.5, gain=1.15, tint=(.9, .97, 1.03), flat=.6)               # beaten earth of the Lima street
photo('linen', 'rough_linen', sat=.2, gain=1.3, tint=(.9, .98, 1.04), flat=.6)
photo('rock', 'rocky_trail', sat=.4, gain=1.1, flat=.5)

# square clay floor tiles ("ladrillo pastelero"), 0.28 m with thin joints; the texture spans 1.12 m (4 x 4 tiles)
b = load('castle_brick_01')
lum = b.mean(axis=2)
yy, xx = np.mgrid[0:N, 0:N].astype(np.float32) / N * 4
fx, fy = xx % 1, yy % 1
joint = np.minimum(np.minimum(fx, 1 - fx), np.minimum(fy, 1 - fy))
mortar = np.clip(joint * 70 - .4, 0, 1)
tone = cv2.resize(rng.random((4, 4)).astype(np.float32), (N, N), interpolation=cv2.INTER_NEAREST) * .22
col = np.array([.30, .40, .66], np.float32) * (0.82 + tone[..., None] + .45 * (lum[..., None] - lum.mean()))
col = col * mortar[..., None] + np.array([.55, .62, .66], np.float32) * (1 - mortar[..., None])
save('brick', np.clip(col, 0, 1), height_nor(mortar * .7 + lum * .2, 4))

# sand: the photo's grain without its cracks, plus faint wind ripples
g = load('dry_ground_01').mean(axis=2)
grain = g - cv2.GaussianBlur(g, (0, 0), 1.2)
spk = cv2.GaussianBlur(rng.random((N, N)).astype(np.float32), (0, 0), .8) - .5
yy, xx = np.mgrid[0:N, 0:N].astype(np.float32) / N
rip = np.sin(2 * np.pi * (14 * yy + .6 * np.sin(2 * np.pi * 2 * xx))) * .5
h = .55 * grain + .3 * spk + .05 * rip
col = np.array([.56, .71, .83], np.float32) * (1 + 1.4 * h[..., None])
save('sand', np.clip(col, 0, 1), height_nor(cv2.GaussianBlur(h, (0, 0), 1), 3))

names = sorted(f[:-8] for f in os.listdir(OUT) if f.endswith('_col.jpg'))
tiles = [cv2.resize(cv2.imread(f'{OUT}{n}_col.jpg'), (190, 190)) for n in names]
for t, n in zip(tiles, names):
    cv2.putText(t, n, (6, 22), cv2.FONT_HERSHEY_SIMPLEX, .6, (255, 255, 255), 2)
while len(tiles) % 6:
    tiles.append(np.zeros_like(tiles[0]))
cv2.imwrite('out/carta/baked.jpg', np.vstack([np.hstack(tiles[i:i + 6]) for i in range(0, len(tiles), 6)]))
print('baked', len(names), names)

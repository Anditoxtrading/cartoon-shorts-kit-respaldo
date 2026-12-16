"""torre_de_lluvia · TEXTURES: Poly Haven CC0 photos (local copies) -> 1024 tileable colour + GL normal maps.
   python shorts/torre_de_lluvia/bake_tex.py   (from the working folder) -> public/torre_de_lluvia/tex/<name>_{col,nor}.jpg + out/lluvia/baked.jpg"""
import os
import cv2
import numpy as np

A = 'C:/cartoon-kit/rick-match/assets/'
OUT = 'public/torre_de_lluvia/tex/'
N = 1024
os.makedirs(OUT, exist_ok=True)
os.makedirs('out/lluvia', exist_ok=True)
rng = np.random.default_rng(1916)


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


photo('mud', 'brown_mud_dry', sat=.95, gain=1.08, flat=.6)
photo('ground', 'dry_ground_01', sat=1.05, gain=1.12, tint=(.86, .98, 1.08), flat=.7)
photo('rock', 'rocky_trail', sat=.9, gain=1.05, flat=.6)
photo('plank', 'weathered_planks', sat=1.1, gain=1.05, tint=(.9, 1, 1.08), flat=.5)
photo('wood', 'rough_wood', sat=1.0, gain=1.0, flat=.5)
photo('siding', 'weathered_plank_siding', sat=1.1, gain=1.0, flat=.5)
photo('plaster', 'white_plaster_rough_01', sat=.35, gain=1.42, tint=(.9, .97, 1.0), flat=.9)
photo('rust', 'rusty_metal_04', sat=.9, gain=1.0, flat=.4)
photo('gravel', 'gravel_road', sat=.85, gain=1.08, flat=.6)
photo('grass', 'sparse_grass', sat=.8, gain=1.05, tint=(.75, .98, 1.12), flat=.6)
photo('cherry', 'lacquered_cherry_wood', sat=1.0, gain=1.0, flat=.4)
photo('floor', 'dark_wooden_planks', sat=1.0, gain=1.15, flat=.5)

# concrete: plaster detail, cool grey, board-form lines every 1/8 of the tile (tile = 2.4 m -> 30 cm boards)
pl = load('white_plaster_rough_01')
lum = pl.mean(axis=2)
yy = np.arange(N, dtype=np.float32)[:, None] * np.ones((1, N), np.float32)
board = ((yy % (N / 8)) < 3).astype(np.float32)
wob = cv2.GaussianBlur(rng.random((N, N)).astype(np.float32), (0, 0), 30)
base = (.74 + .5 * (lum - lum.mean()) + .12 * (wob - wob.mean()) * 8 - .18 * board)[..., None]
con = np.clip(base * np.array([.83, .86, .88], np.float32), 0, 1)
save('concrete', con, height_nor(cv2.GaussianBlur(lum, (0, 0), 1.2) * .6 - board * .8, 6))

# roof: red barrel tiles, 8 rows x 10 columns per tile
H = np.zeros((N, N), np.float32)
C = np.zeros((N, N, 3), np.float32)
rw, cw = N // 8, N // 10
for j in range(8):
    for i in range(11):
        v = .82 + .3 * rng.random()
        x0 = i * cw - (cw // 2 if j % 2 else 0)
        for x in range(x0, x0 + cw):
            k = (x - x0) / cw
            arch = np.sin(k * np.pi)
            xs = x % N
            col = np.linspace(.75, 1.05, rw)[:, None]
            H[j * rw:(j + 1) * rw, xs] = arch * np.linspace(.6, 1, rw)
            C[j * rw:(j + 1) * rw, xs] = (np.array([.16, .3, .62], np.float32) * v * (.55 + .45 * arch)) * col
det = lum - cv2.GaussianBlur(lum, (0, 0), 20)
C = np.clip(C * (1 + det[..., None] * 1.6), 0, 1)
save('tile', C, height_nor(H, 4))

# sheet: one look at everything
names = sorted(f[:-8] for f in os.listdir(OUT) if f.endswith('_col.jpg'))
tiles = [cv2.resize(cv2.imread(f'{OUT}{n}_col.jpg'), (190, 190)) for n in names]
for t, n in zip(tiles, names):
    cv2.putText(t, n, (6, 22), cv2.FONT_HERSHEY_SIMPLEX, .6, (255, 255, 255), 2)
while len(tiles) % 5:
    tiles.append(np.zeros_like(tiles[0]))
cv2.imwrite('out/lluvia/baked.jpg', np.vstack([np.hstack(tiles[i:i + 5]) for i in range(0, len(tiles), 5)]))
print('baked', len(names), names)

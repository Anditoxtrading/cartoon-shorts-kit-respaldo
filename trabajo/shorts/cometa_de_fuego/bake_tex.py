"""cometa_de_fuego · TEXTURES: Poly Haven CC0 photos (local copies) -> 1024 tileable colour + GL normal maps.
   python shorts/cometa_de_fuego/bake_tex.py   (from the working folder) -> public/cometa_de_fuego/tex/<name>_{col,nor}.jpg + out/cometa/baked.jpg
   Silla, Gyeongju, winter 647: snow (fresh and trodden), rammed-earth rampart in courses, frozen yard earth, grey granite blocks of the
   star tower, the dry-stone wall of the rebel fort, dark slate roof tiles in rows, red-oxide lacquered pillars, grey palisade logs,
   reddish pine bark, straw thatch of the village, brown felt of the tents, white hemp plaster and cloth."""
import os
import cv2
import numpy as np

A = 'C:/cartoon-kit/rick-match/assets/'
OUT = 'public/cometa_de_fuego/tex/'
N = 1024
os.makedirs(OUT, exist_ok=True)
os.makedirs('out/cometa', exist_ok=True)
rng = np.random.default_rng(647)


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
    cv2.imwrite(f'{OUT}{name}_col.jpg', (np.clip(col, 0, 1) * 255).astype(np.uint8), [cv2.IMWRITE_JPEG_QUALITY, 90])
    cv2.imwrite(f'{OUT}{name}_nor.jpg', (np.clip(nor, 0, 1) * 255).astype(np.uint8), [cv2.IMWRITE_JPEG_QUALITY, 92])


def photo(name, src, **k):
    save(name, grade(load(src), **k), load(src, 'nor_gl'))


def height_nor(h, s):
    dx = (np.roll(h, -1, 1) - np.roll(h, 1, 1)) * s
    dy = (np.roll(h, -1, 0) - np.roll(h, 1, 0)) * s
    n = np.dstack([np.ones_like(h), dy, -dx])  # BGR = z, y, x
    n /= np.linalg.norm(n, axis=2, keepdims=True)
    return n * .5 + .5


def tile_noise(sigma):
    """tileable smooth noise 0-1"""
    t = np.tile(rng.random((N, N)).astype(np.float32), (3, 3))
    b = cv2.GaussianBlur(t, (0, 0), sigma)[N:2 * N, N:2 * N]
    return (b - b.min()) / (b.max() - b.min() + 1e-6)


# tints are BGR
photo('yard', 'park_dirt', sat=.35, gain=.95, tint=(.92, .94, .98), flat=.6)                      # frozen trodden earth of the courtyard
def recolor(name, src, bgr, detail=1.0):
    """keep the photo's grain only, on a chosen colour (BGR)"""
    l = load(src).mean(axis=2)
    t = np.tile(l, (3, 3)); b = cv2.GaussianBlur(t, (0, 0), 50)[N:2 * N, N:2 * N]
    gr = (l - b) / (l.std() + 1e-6)
    save(name, np.array(bgr, np.float32) * (1 + .18 * detail * gr[..., None]), load(src, 'nor_gl'))


recolor('redwood', 'lacquered_cherry_wood', (.16, .25, .58))                                     # red-oxide lacquered pillars and beams
recolor('jade', 'lacquered_cherry_wood', (.42, .52, .2), .7)                                      # green-painted brackets (dancheong)
photo('wood', 'weathered_planks', sat=.5, gain=.95, flat=.5)                                      # gate, palisade planks, poles
photo('bark', 'pine_bark', sat=.8, gain=.95, tint=(.8, .9, 1.08), flat=.4)                         # the red pines
photo('thatch', 'reed_roof_04', sat=.55, gain=1.1, tint=(.85, 1.0, 1.08), flat=.5)                # straw thatch of the village
photo('felt', 'hessian_380', sat=.6, gain=.85, tint=(.82, .92, 1.05), flat=.6)                     # rebel tents
photo('hemp', 'rough_linen', sat=.15, gain=1.35, tint=(.95, .99, 1.02), flat=.6)                  # white hemp cloth, kite paper
photo('plaster', 'white_plaster_rough_01', sat=.1, gain=1.55, tint=(.95, .98, 1.0), flat=.9)       # white walls between pillars
photo('rock', 'rocky_trail', sat=.25, gain=1.0, tint=(1.0, 1.0, 1.0), flat=.5)                    # boulders and the hill rock
photo('drystone', 'castle_brick_01', sat=.15, gain=.95, tint=(1.0, 1.0, .98), flat=.6)            # the rebel fort's dry-stone wall

# rammed earth: the mud photo with the horizontal courses of the tamping boards (every 0.16 m; texture spans 1.28 m -> 8 courses)
m = grade(load('brown_mud_dry'), sat=.55, gain=1.05, tint=(.66, .8, .98), flat=.6)
yy = np.mgrid[0:N, 0:N][0].astype(np.float32) / N * 8
course = np.abs(((yy + .02 * np.sin(np.linspace(0, 12, N))[None, :]) % 1) - .5)
line = np.clip(1 - course * 2 * 9, 0, 1) ** 2          # thin dark seams between courses
band = cv2.resize(rng.random((8, 1)).astype(np.float32), (N, N), interpolation=cv2.INTER_NEAREST) * .12
col = m * (0.94 + band[..., None]) * (1 - .32 * line[..., None])
h = m.mean(axis=2) * .5 - line * .35
save('earth', col, height_nor(cv2.GaussianBlur(h, (0, 0), 1), 4))

# granite blocks of the star tower: pale grey-tan, courses 0.3 m high, blocks 0.4-0.6 m, thin dark joints; spans 1.2 m (4 courses)
s = load('castle_brick_01').mean(axis=2)
grain = s - cv2.GaussianBlur(s, (0, 0), 6)
yy, xx = np.mgrid[0:N, 0:N].astype(np.float32) / N
row = np.floor(yy * 4).astype(int)
cuts = [np.sort(rng.random(2)) for _ in range(4)]
fy = (yy * 4) % 1
jy = np.minimum(fy, 1 - fy)
jx = np.ones_like(xx)
for r in range(4):
    for c0 in list(cuts[r]) + [0.0]:
        d = np.abs(((xx - c0 + .5) % 1) - .5) * 4
        jx = np.where(row == r, np.minimum(jx, d), jx)
joint = np.clip(np.minimum(jx, jy) * 40 - .3, 0, 1)
tone = np.zeros_like(xx)
for r in range(4):
    edges = [0.0] + list(cuts[r]) + [1.0]
    for a, b in zip(edges[:-1], edges[1:]):
        tone = np.where((row == r) & (xx >= a) & (xx < b), rng.random() * .14, tone)
base = np.array([.70, .76, .79], np.float32)  # BGR: warm pale grey
col = base * (0.9 + tone[..., None] + 1.6 * grain[..., None] + .05 * tile_noise(40)[..., None])
col = col * joint[..., None] + np.array([.28, .30, .32], np.float32) * (1 - joint[..., None])
save('granite', col, height_nor(joint * .8 + grain * 2, 4))

# roof tiles: rows of round convex tiles (sugmaksae) running down the slope (v), overlapping courses; spans 0.8 m (4 tile rows across)
yy, xx = np.mgrid[0:N, 0:N].astype(np.float32) / N
u = (xx * 4) % 1
ridge = np.sqrt(np.clip(1 - ((u - .5) * 2.2) ** 2, 0, 1))               # convex tile across
course = (yy * 5) % 1                                                     # 5 overlapping courses down the slope
lap = np.clip((course - .82) * 10, 0, 1)                                  # the dark lip at the lower end of each tile
h = ridge * (1 - .5 * lap) + .15 * course
tone = cv2.resize(rng.random((5, 4)).astype(np.float32), (N, N), interpolation=cv2.INTER_NEAREST) * .12
grain = load('castle_brick_01').mean(axis=2)
grain = grain - cv2.GaussianBlur(grain, (0, 0), 4)
g = (.17 + .13 * ridge + tone * .7 - .09 * lap + .35 * grain)[..., None]
col = g * np.array([1.08, 1.0, .95], np.float32)                          # BGR: slate with a faint blue
save('tile', col, height_nor(cv2.GaussianBlur(h, (0, 0), 1.5), 6))

# snow: soft white with a faint blue, sparkle grain and wind-smoothed dimples; trodden snow is a second, greyer set
def snow(name, gain, dirt):
    p = load('white_plaster_rough_01').mean(axis=2)
    fine = p - cv2.GaussianBlur(p, (0, 0), 3)
    drift = tile_noise(70) - .5
    dimple = tile_noise(6) - .5
    h = .5 * fine + .4 * drift + .3 * dimple
    spark = (rng.random((N, N)) > .9985).astype(np.float32)
    spark = cv2.GaussianBlur(spark, (0, 0), .6) * 3
    c = np.array([1.0, .97, .94], np.float32) * gain * (1 + .22 * h[..., None]) + spark[..., None] * .15
    c = c * (1 - dirt * tile_noise(25)[..., None] * np.array([.35, .3, .22], np.float32))
    save(name, c, height_nor(cv2.GaussianBlur(h, (0, 0), 1.2), 2.2))


snow('snow', .92, 0)
snow('trodden', .82, .9)

names = sorted(f[:-8] for f in os.listdir(OUT) if f.endswith('_col.jpg'))
tiles = [cv2.resize(cv2.imread(f'{OUT}{n}_col.jpg'), (190, 190)) for n in names]
for t, n in zip(tiles, names):
    cv2.putText(t, n, (6, 22), cv2.FONT_HERSHEY_SIMPLEX, .6, (255, 0, 255), 2)
while len(tiles) % 6:
    tiles.append(np.zeros_like(tiles[0]))
cv2.imwrite('out/cometa/baked.jpg', np.vstack([np.hstack(tiles[i:i + 6]) for i in range(0, len(tiles), 6)]))
print('baked', len(names), names)

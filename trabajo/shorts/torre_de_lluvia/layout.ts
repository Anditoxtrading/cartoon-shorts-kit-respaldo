// La lluvia que nadie le pagó · LAYOUT: every number the set, the camera and the checks share. Metres, y up, the sea towards +z.
export const N = 1796;
export const D_SCALE = 0.5; // 1 D (head width) = 0.5 m

export const sat = (v: number) => Math.max(0, Math.min(1, v));
export const sm = (a: number, b: number, x: number) => { const k = sat((x - a) / (b - a)); return k * k * (3 - 2 * k); };
export const lerp = (a: number, b: number, k: number) => a + (b - a) * k;

/** the river: x of the channel's centre at each z (it winds below the dam and through the town) */
export const riverX = (z: number) => (z < -20 ? 0 : 5 * Math.sin((z + 20) * 0.028) + 3 * Math.sin((z + 20) * 0.071));
/** valley floor: reservoir bed 10 m, dam crest 22 m at z = -22, floor 6 m at its foot, down to the sea (0) at z ≈ 270 */
export const floorY = (z: number) => z < -26 ? 10 + Math.min(0, (z + 60) * 0.03) : z < -18 ? lerp(10, 6, sm(-26, -18, z)) : lerp(6, 1.2, sm(-18, 250, z)) - 1.4 * sm(250, 285, z);
/** half width of the flat valley floor at z */
const halfW = (z: number) => z < -14 ? lerp(46 - 10 * sm(-80, -40, z), 14, sm(-42, -26, z)) : lerp(14, 70, sm(-14, 60, z));
/** how wide the slope from the floor to the hill top is: steep in the gorge of the dam */
const slope = (z: number) => 70 - 34 * sm(-40, -26, z) * (1 - sm(-14, 0, z));
const hash = (x: number, z: number) => { const s = Math.sin(x * 127.1 + z * 311.7) * 43758.5453; return s - Math.floor(s); };
const vnoise = (x: number, z: number) => { const i = Math.floor(x), j = Math.floor(z), u = x - i, v = z - j, a = hash(i, j), b = hash(i + 1, j), c = hash(i, j + 1), d = hash(i + 1, j + 1), U = u * u * (3 - 2 * u), V = v * v * (3 - 2 * v); return a + (b - a) * U + (c - a) * V + (a - b - c + d) * U * V; };
export const fbm = (x: number, z: number) => vnoise(x, z) * 0.55 + vnoise(x * 2.1, z * 2.1) * 0.28 + vnoise(x * 4.3, z * 4.3) * 0.17;

export const DAM = { z: -22, crest: 22, bed: 10, foot: 6, half: 36, top: 3.2, base: 11 };
export const TOWER = { x: 54, z: -47, h: 6, base: 2.6, top: 2.0 };
export const BRIDGE = { z: 62, len: 18, w: 3.6 };
export const SEA_Z = 268;
export const TOWN = { z0: 74, z1: 140 };
export const ROOM = { x: 600, z: 600 }; // the council room lives far away from everything

/** the land height at (x, z), before the pad round the tower */
const groundY0 = (x: number, z: number) => {
  const d = Math.abs(x - riverX(z)), w = halfW(z), hill = 26 * sm(w, w + slope(z), d) + 14 * sm(w + 50, w + 160, d) * fbm(x * 0.012, z * 0.012);
  const bank = z > -18 ? -1.6 * (1 - sm(5, 8, d)) : 0; // the river channel below the dam
  const bowl = z < -26 ? -2.2 * (1 - sm(0, w, d)) : 0;  // the reservoir bed dips in the middle
  const knoll = 9.9 * (1 - sm(3, 26, Math.hypot(x - TOWER.x, z - TOWER.z))); // high enough that the full reservoir (22.9 m) leaves the tower an island
  const n = 1.6 * (fbm(x * 0.05, z * 0.05) - 0.5) * sm(w - 8, w + 10, d)
    + 7 * (fbm(x * 0.021 + 5, z * 0.021) - 0.5) * sm(w + 4, w + 40, d)                       // ridges and shoulders
    - 2.0 * Math.pow(Math.abs(Math.sin(x * 0.045 + 2 * fbm(x * 0.01, z * 0.01) * 3)), 8) * sm(w + 10, w + 50, d); // gullies down the slopes
  return floorY(z) + hill + bank + bowl + knoll + n - (z > 255 ? 6 * sm(255, 300, z) : 0);
};
const PAD_Y = groundY0(TOWER.x, TOWER.z) + 0.25;
/** the land height at (x, z): a flat pad of beaten earth round the tower (the barometer, the posts and the crowd stand level) */
export const groundY = (x: number, z: number) => { const d = Math.hypot(x - TOWER.x, z - TOWER.z), k = 1 - sm(5.5, 10, d); return lerp(groundY0(x, z), PAD_Y, k); };
export const towerFoot = () => groundY(TOWER.x, TOWER.z);
export const deckY = () => towerFoot() + TOWER.h;

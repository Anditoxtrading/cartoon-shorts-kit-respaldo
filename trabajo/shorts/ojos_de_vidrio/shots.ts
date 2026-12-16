// Ojos de vidrio · THE CAMERA of the film: a pure function camera = f(frame) (the scene and checks.ts read the same numbers).
// Keys in absolute frames; between keys a cubic Hermite with monotone slopes (rule 21 of MEJORAS.md). Comments inside code lines are /* */ only.
import { CUT, X, type Shot } from "./layout";
import type { Hour } from "./lights";
type V = [number, number, number];
type Key = [f: number, pos: V, target: V, fov?: number];
type ShotDef = { name: string; f0: number; xfade?: number; keys: Key[] };
const C = X.club, D = X.dock, R = X.door, B = X.beach, E = X.bed;

const SHOTS: ShotDef[] = [
  { name: "1 the sitting, the hall, the cat", f0: 0, keys: [[0, [-0.16, 1.25, 0.46], [-0.16, 1.2, -0.7]], [22, [-0.16, 1.245, 0.4], [-0.16, 1.2, -0.7]], [42, [-0.36, 1.32, 1.05], [-0.36, 1.2, -0.5]], [72, [-0.35, 1.31, 0.94], [-0.35, 1.2, -0.5]], [88, [-0.25, 1.24, 0.17], [-0.25, 1.22, -0.3]], [128, [-0.25, 1.235, 0.11], [-0.25, 1.22, -0.3]], [160, [-0.3, 1.62, 2.4], [-0.3, 1.44, -2]], [216, [-0.42, 1.7, 3.0], [-0.36, 1.46, -2]], [238, [-1.02, 1.42, 1.2], [-1.04, 1.2, -0.6]], [262, [-1.26, 1.32, 0.55], [-1.32, 1.2, -0.7]], [281, [-1.3, 1.28, 0.4], [-1.38, 1.18, -0.75]]] },
  { name: "2 the club and the stag", f0: CUT.club, keys: [[282, [C, 1.46, 2.1], [C, 1.16, -0.5]], [336, [C, 1.46, 1.86], [C, 1.18, -0.5]], [354, [C, 2.05, -0.2], [C, 2.02, -2.3]], [377, [C, 2.07, -0.62], [C, 2.03, -2.3]]] },
  { name: "3 the boy, the dolls, the same furnace", f0: CUT.dolls, keys: [[378, [-7.06, 1.5, 1.0], [-7.06, 1.32, -0.5]], [440, [-7.06, 1.46, 0.56], [-7.06, 1.34, -0.5]], [464, [-7.04, 1.46, 0.6], [-7.04, 1.34, -0.5]], [490, [-3.96, 1.42, 1.95], [-3.96, 1.16, -0.4]], [560, [-3.82, 1.42, 1.7], [-3.82, 1.16, -0.3]], [603, [-3.75, 1.42, 1.62], [-3.75, 1.17, -0.3]]] },
  { name: "4 the French crates, the lapidary", f0: CUT.dock, keys: [[604, [D - 0.02, 1.62, 1.95], [D - 0.02, 1.32, -0.9]], [646, [D, 1.52, 1.62], [D, 1.04, -0.9]], [698, [D, 1.46, 1.42], [D, 0.98, -0.8]], [713, [D + 2.22, 1.5, 1.45], [D + 2.22, 1.18, -0.3]], [741, [D + 2.22, 1.46, 1.12], [D + 2.22, 1.18, -0.3]]] },
  { name: "5 fired at the snowy door", f0: CUT.door, keys: [[742, [R - 0.14, 1.52, 2.2], [R - 0.14, 1.44, -0.5]], [764, [R - 0.2, 1.5, 1.75], [R - 0.2, 1.42, -0.5]], [790, [R - 0.14, 1.56, 2.05], [R - 0.14, 1.5, -0.5]], [836, [R - 0.16, 1.5, 1.9], [R - 0.16, 1.44, -0.5]]] },
  { name: "6 the clients come back", f0: CUT.counter, keys: [[837, [3.92, 1.5, 2.55], [3.92, 1.22, -0.3]], [890, [3.95, 1.54, 2.8], [3.95, 1.18, -0.3]], [940, [3.96, 1.6, 2.86], [3.96, 1.12, -0.3]], [1012, [3.95, 1.68, 2.6], [3.95, 1.08, -0.3]]] },
  { name: "7 a portrait held against the window", f0: CUT.window, keys: [[1013, [0, 1.3, 0.42], [0, 1.21, -0.7]], [1048, [0, 1.29, 0.22], [0, 1.21, -0.7]], [1066, [-0.3, 1.36, 0.95], [-0.3, 1.18, -0.5]], [1112, [-0.3, 1.36, 1.1], [-0.3, 1.16, -0.5]], [1132, [-0.04, 1.32, 1.36], [-0.04, 1.18, -0.5]], [1148, [-0.04, 1.32, 1.22], [-0.04, 1.18, -0.5]], [1163, [0, 1.64, 0.34], [0, 1.76, -2.4]], [1178, [0, 1.68, 0.14], [0, 1.78, -2.4]]] },
  { name: "8 blow, tint, fire; the dolls and the Queen", f0: CUT.furnace, keys: [[1179, [-3.95, 1.46, 2.1], [-3.95, 1.16, 0]], [1236, [-3.95, 1.44, 1.95], [-3.95, 1.16, 0]], [1256, [-3.84, 1.42, 2.1], [-3.84, 1.14, 0]], [1302, [-3.8, 1.42, 2.18], [-3.8, 1.14, 0]], [1326, [-7, 2.0, 0.4], [-7, 1.92, -2.2]], [1348, [-7, 2.04, 0.22], [-7, 1.95, -2.2]], [1364, [-7, 2.42, -0.72], [-7, 2.54, -2.3]], [1386, [-7, 2.44, -0.92], [-7, 2.56, -2.3]]] },
  { name: "9 the arms across the ocean", f0: CUT.beach, keys: [[1387, [B + 0.04, 1.86, 4.1], [B + 0.04, 1.86, -3]], [1410, [B + 0.1, 1.82, 3.86], [B + 0.1, 1.8, -3]], [1434, [B + 0.13, 1.68, 3.5], [B + 0.13, 1.46, 0.2]], [1502, [B + 0.13, 1.6, 3.12], [B + 0.13, 1.38, 0.3]]] },
  { name: "10 nine doctors", f0: CUT.cards, keys: [[1503, [C, 1.66, 2.15], [C, 1.24, -0.8]], [1556, [C, 1.62, 1.76], [C, 1.22, -0.8]], [1597, [C, 1.6, 1.5], [C, 1.2, -0.8]]] },
  { name: "11 three years in the same bed", f0: CUT.bed, keys: [[1598, [E + 0.05, 1.62, 1.1], [E + 0.05, 1.54, -1.1]], [1634, [E + 0.06, 1.6, 0.84], [E + 0.06, 1.5, -1.1]], [1652, [E + 0.66, 1.6, 0.86], [E + 0.66, 1.4, -1.1]], [1666, [E + 1.04, 1.54, 0.66], [E + 1.04, 1.26, -1.0]], [1694, [E + 1.06, 1.5, 0.46], [E + 1.06, 1.22, -1.0]]] },
  { name: "12 four hundred eyes, the empty face", f0: CUT.eyes, keys: [[1695, [3.2, 1.92, -1.42], [3.2, 1.97, -2.3]], [1740, [3.62, 2.16, -0.98], [3.62, 2.2, -2.3]], [1788, [3.95, 2.3, -0.5], [3.95, 2.28, -2.3]], [1816, [3.95, 2.3, -0.76], [3.95, 2.28, -2.3]], [1842, [4.3, 1.24, 2.1], [4.3, 0.96, 0.4]], [1864, [4.34, 1.14, 1.82], [4.34, 0.96, 0.4]], [1884, [4.38, 1.08, 1.8], [4.38, 0.95, 0.4]], [1912, [4.46, 0.99, 1.79], [4.46, 0.93, 0.4]], [1933, [4.46, 0.985, 1.76], [4.46, 0.93, 0.4]]] },
];
export const CUTS = SHOTS.slice(1).map((s) => s.f0);
/** fast moves inside a shot, declared for the checker */
export const SWEEPS = [[22, 42], [72, 88], [128, 160], [216, 238], [238, 262], [336, 354], [464, 490], [698, 713], [764, 790], [1048, 1066], [1112, 1132], [1148, 1163], [1302, 1326], [1348, 1364], [1410, 1434], [1634, 1666], [1816, 1842]].map(([f0, f1]) => ({ f0, f1 }));
export const shotIndexAt = (F: number) => { let i = 0; SHOTS.forEach((x, j) => { if (F >= x.f0) i = j; }); return i; };
/** during a cross-fade: how much of the outgoing shot still shows (1 → 0); it is a still of its last frame */
export const xfadeAt = (F: number): { prev: number; k: number; hold: number } | null => { const i = shotIndexAt(F), s = SHOTS[i], n = s.xfade ?? 0; return n > 0 && F < s.f0 + n ? { prev: i - 1, k: 1 - (F - s.f0 + 0.5) / n, hold: s.f0 - 1 } : null; };
export const SHOT_LIST = SHOTS.map((s) => ({ name: s.name, f0: s.f0 }));

const herm = (p0: number, p1: number, m0: number, m1: number, t: number, h: number) => { const t2 = t * t, t3 = t2 * t; return (2 * t3 - 3 * t2 + 1) * p0 + (t3 - 2 * t2 + t) * h * m0 + (-2 * t3 + 3 * t2) * p1 + (t3 - t2) * h * m1; };
const channel = (keys: Key[], get: (k: Key) => number, F: number) => {
  const n = keys.length - 1; if (F <= keys[0][0]) return get(keys[0]); if (F >= keys[n][0]) return get(keys[n]);
  const seg = (i: number) => (get(keys[i + 1]) - get(keys[i])) / (keys[i + 1][0] - keys[i][0]);
  const slope = (i: number) => { if (i === 0) return seg(0); if (i === n) return 0.25 * seg(n - 1); const a = seg(i - 1), b = seg(i); if (a * b <= 0) return 0; return Math.sign(a) * Math.min(Math.abs(a + b) / 2, 3 * Math.abs(a), 3 * Math.abs(b)); };
  let i = 0; while (F > keys[i + 1][0]) i++; const h = keys[i + 1][0] - keys[i][0]; return herm(get(keys[i]), get(keys[i + 1]), slope(i), slope(i + 1), (F - keys[i][0]) / h, h); };
/** shake only on the door slam and the crate (one axis, 5 f) */
const hit = (F: number) => [640, 826].reduce((s, f) => s + (F >= f && F < f + 6 ? 0.022 * Math.cos((F - f) * 2.6) * (1 - (F - f) / 6) : 0), 0);
export const filmCam = (F: number, index?: number): Shot => { const k = SHOTS[index ?? shotIndexAt(F)].keys, y = hit(F), pos = [0, 1, 2].map((j) => channel(k, (q) => q[1][j], F)) as V, target = [0, 1, 2].map((j) => channel(k, (q) => q[2][j], F)) as V; pos[1] += y; target[1] += y; return { pos, target, fov: channel(k, (q) => q[3] ?? 87.7, F), roll: 0 }; };
/** which place owns the frame: its set and its light have the same name */
export const placeAt = (F: number): Hour => (F >= 9000 || F < CUT.club ? "hall" : F < CUT.dolls ? "club" : F < CUT.dock ? "hall" : F < CUT.door ? "dock" : F < CUT.counter ? "door" : F < CUT.beach ? "hall" : F < CUT.cards ? "beach" : F < CUT.bed ? "club" : F < CUT.eyes ? "bed" : "hall");

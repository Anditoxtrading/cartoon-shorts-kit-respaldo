// pajaro_pintado · THE CAMERA of the film: a pure function camera = f(frame) (the scene and checks.ts read the same thing).
// Keys in absolute frames; between keys a cubic Hermite in time (same maths as video 01). Comments inside code lines are /* */ only.
import { STALL_B as B, PARLOUR, setCam, type Shot } from "./layout";
import type { Hour } from "./lights";

type V = [number, number, number];
type Key = [f: number, pos: V, target: V, fov?: number];
type ShotDef = { name: string; f0: number; xfade?: number; keys: Key[] };
const P = PARLOUR.x, c0 = setCam(0);

const SHOTS: ShotDef[] = [
  { name: "1 hook: brush, penny, cage", f0: 0, keys: [[0, c0.pos, c0.target], [9, [0.18, 1.28, 1.75], [0.22, 1.2, 0.15]], [15, [0.3, 1.2, 1.08], [0.27, 1.12, 0.3], 90], [27, [0.31, 1.19, 1.0], [0.27, 1.12, 0.3], 90], [37, [-0.1, 1.34, 2.05], [-0.14, 1.26, 0.1]], [54, [-0.04, 1.33, 1.95], [-0.04, 1.25, 0.1]], [68, [0.18, 1.3, 2.15], [0.2, 1.2, 0.0]], [97, [0.24, 1.28, 1.95], [0.25, 1.19, 0.0]]] },
  { name: "2 neighbour → both", f0: 98, keys: [[98, [-1.25, 1.3, -0.35], [-1.55, 1.12, -2.1]], [142, [-1.3, 1.3, -0.62], [-1.55, 1.14, -2.1]], [166, [-1.28, 1.32, -0.68], [-1.5, 1.16, -2.1]], [178, [-0.95, 1.44, 2.1], [-0.82, 1.2, 0.0]], [190, [-0.9, 1.42, 2.0], [-0.8, 1.2, 0.0]]] },
  { name: "3 the bird shop", f0: 191, keys: [[191, [-1.35, 1.95, -2.9], [1.9, 1.75, -7.2]], [228, [-1.1, 1.55, -5.3], [2.4, 1.35, -6.5]], [258, [0.7, 1.28, -6.35], [2.6, 1.12, -6.42]], [274, [0.82, 1.26, -6.38], [2.6, 1.1, -6.42]], [290, [-0.85, 1.4, -6.5], [2.2, 1.15, -6.45]], [312, [-0.6, 1.36, -6.48], [2.2, 1.15, -6.45]]] },
  { name: "4 the fine brush, one stroke", f0: 313, keys: [[313, [-0.35, 1.44, 1.62], [-0.38, 1.4, 0.1]], [356, [-0.3, 1.46, 1.42], [-0.3, 1.42, 0.1]], [368, [0.3, 1.18, 1.14], [0.29, 1.11, 0.3], 90], [408, [0.34, 1.16, 1.0], [0.31, 1.12, 0.3], 90], [417, [0.16, 1.12, 1.85], [0.1, 1.25, 0.1]], [424, [0.16, 1.11, 1.8], [0.1, 1.25, 0.1]]] },
  { name: "5-6 the lady, the half-crown", f0: 425, keys: [[425, [1.02, 1.3, B + 1.2], [0.86, 1.2, B - 0.4]], [468, [0.8, 1.32, B + 0.92], [0.74, 1.22, B - 0.5]], [512, [0.74, 1.32, B + 0.8], [0.72, 1.22, B - 0.5]], [524, [0.12, 1.4, B + 2.05], [0.12, 1.2, B - 0.3]], [558, [0.12, 1.38, B + 1.9], [0.12, 1.2, B - 0.3]], [574, [0.06, 1.24, B + 0.84], [-0.04, 1.08, B - 0.3], 88], [606, [0.04, 1.2, B + 0.66], [-0.06, 1.06, B - 0.3], 88]] },
  { name: "7-9 the parlour", f0: 607, xfade: 6, keys: [[607, [P + 0.02, 1.5, 2.7], [P, 1.35, -1.0]], [642, [P + 0.05, 1.45, 2.2], [P + 0.02, 1.25, -0.8]], [664, [P + 0.05, 1.35, 1.6], [P + 0.02, 1.15, -0.4]], [700, [P + 0.22, 1.25, 1.1], [P + 0.24, 1.05, -0.38]], [713, [P + 0.35, 1.46, 0.24], [P + 0.35, 0.96, -0.33], 88], [748, [P + 0.35, 1.42, 0.15], [P + 0.35, 0.97, -0.33], 88], [759, [P - 0.2, 1.42, 1.25], [P - 0.38, 1.3, -0.22]], [778, [P - 0.22, 1.42, 1.12], [P - 0.38, 1.32, -0.22]], [789, [P + 0.36, 1.42, 2.1], [P + 0.36, 1.2, -0.1]], [827, [P + 0.36, 1.4, 1.92], [P + 0.38, 1.2, -0.1]], [839, [P + 0.8, 1.4, 2.0], [P + 0.92, 1.2, -0.1]], [859, [P + 0.95, 1.4, 1.95], [P + 1.07, 1.2, -0.1]]] },
  { name: "10-12 three birds, the tail, the queue", f0: 860, keys: [[860, [-0.12, 1.38, 2.0], [-0.16, 1.32, 0.05]], [890, [-0.12, 1.42, 1.7], [-0.16, 1.36, 0.05]], [900, [0.18, 1.27, 1.4], [0.24, 1.15, 0.25], 94], [929, [0.2, 1.25, 1.3], [0.26, 1.15, 0.25], 94], [932, [0.16, 1.32, 1.55], [0.22, 1.2, 0.2], 94], [953, [0.18, 1.3, 1.45], [0.24, 1.2, 0.2], 94], [957, [0.12, 1.4, 1.95], [0.18, 1.28, 0.0]], [982, [0.14, 1.36, 1.78], [0.2, 1.28, 0.0]], [990, [0.1, 1.05, 3.1], [0.14, 1.58, 0.0], 92], [1003, [0.08, 1.02, 3.3], [0.14, 1.6, 0.0], 92], [1019, [-0.4, 4.1, 2.6], [-0.7, 0.4, -4.2]], [1036, [-0.45, 3.9, 2.2], [-0.75, 0.4, -4.0]], [1050, [-0.34, 1.58, 1.62], [-0.42, 1.2, 0.2]], [1070, [-0.34, 1.54, 1.48], [-0.42, 1.2, 0.2]], [1080, [-1.08, 1.42, 0.78], [-1.26, 1.28, -0.72]], [1107, [-1.12, 1.4, 0.55], [-1.26, 1.28, -0.72]]] },
  { name: "13 they only know the colours", f0: 1108, keys: [[1108, [0.15, 1.45, -7.75], [2.2, 1.25, -7.3]], [1158, [0.1, 1.4, -6.9], [2.4, 1.2, -6.75]], [1186, [0.75, 1.28, -6.4], [2.6, 1.14, -6.42]], [1202, [0.8, 1.27, -6.35], [2.6, 1.14, -6.4]], [1222, [0.3, 1.36, -5.95], [2.3, 1.2, -6.0]]] },
  { name: "14 hemp seed, three coffees", f0: 1223, keys: [[1223, [0.16, 1.36, 2.0], [0.12, 1.17, 0.3]], [1246, [0.4, 1.3, 1.42], [0.24, 1.12, 0.4], 88], [1272, [0.42, 1.27, 1.34], [0.26, 1.12, 0.38], 88], [1283, [0.58, 1.22, 1.45], [0.54, 1.1, 0.2], 90], [1326, [0.64, 1.2, 1.28], [0.6, 1.08, 0.2], 90]] },
  { name: "15 they jump until somebody pays", f0: 1327, keys: [[1327, [0.02, 1.16, 1.2], [0.2, 1.0, 0.1], 90], [1378, [1.02, 1.18, 1.25], [0.96, 1.02, 0.1], 90], [1400, [0.69, 1.66, 1.55], [0.69, 1.14, -0.3]], [1430, [0.69, 1.6, 1.3], [0.69, 1.12, -0.3]], [1447, [0.69, 1.62, 1.4], [0.69, 1.06, -0.2]]] },
  { name: "16-17 drop, storm, rivers, crowd", f0: 1448, xfade: 6, keys: [[1448, [-0.36, 1.46, 1.55], [-0.4, 1.42, 0.1]], [1468, [-0.36, 1.46, 1.34], [-0.4, 1.46, 0.1]], [1482, [-0.15, 1.6, 2.2], [0.1, 4.6, -6.0]], [1494, [-0.12, 1.62, 2.3], [0.1, 4.7, -6.0]], [1508, [-0.05, 1.95, 3.1], [0.0, 1.15, -1.5]], [1532, [-0.05, 1.85, 2.9], [0.0, 1.1, -1.5]], [1545, [-0.15, 0.62, 3.1], [-0.22, 0.1, 1.1]], [1576, [-0.2, 0.56, 2.5], [-0.28, 0.12, 0.6]], [1590, [0.36, 2.05, 2.15], [0.2, 1.2, -1.1]], [1653, [0.3, 2.0, 1.6], [0.16, 1.22, -1.1]]] },
  { name: "18 umbrella → the loop", f0: 1654, keys: [[1654, [0.1, 1.5, 3.0], [0.1, 1.42, 0.0]], [1700, [0.12, 1.42, 2.72], [0.13, 1.36, 0.0]], [1748, c0.pos, c0.target], [1757, [0.18, 1.28, 1.75], [0.22, 1.2, 0.15]]] },
];

export const CUTS = SHOTS.slice(1).map((s) => s.f0);
/** splashes of paint that hide the change of bird (row 10): [first frame, colour] */
export const SPLASHES: [number, string][] = [[927, "#2f8fe0"], [951, "#2eb26a"]];
/** fast moves inside a shot, declared for the checker */
export const SWEEPS = [{ f0: 9, f1: 15 }, { f0: 166, f1: 178 }, { f0: 929, f1: 932 }, { f0: 953, f1: 957 }, { f0: 982, f1: 990 }, { f0: 1003, f1: 1019 }, { f0: 1036, f1: 1050 }, { f0: 1070, f1: 1080 }, { f0: 1532, f1: 1545 }, { f0: 1576, f1: 1590 }, { f0: 748, f1: 759 }];
export const shotIndexAt = (F: number) => { let i = 0; SHOTS.forEach((x, j) => { if (F >= x.f0) i = j; }); return i; };
/** during a cross-fade: the outgoing shot and how much of it still shows (1 → 0); its world stays on its last frame */
export const xfadeAt = (F: number): { prev: number; k: number; hold: number } | null => { const i = shotIndexAt(F), s = SHOTS[i], n = s.xfade ?? 0; return n > 0 && F < s.f0 + n ? { prev: i - 1, k: 1 - (F - s.f0 + 0.5) / n, hold: s.f0 - 1 } : null; };
export const SHOT_LIST = SHOTS.map((s) => ({ name: s.name, f0: s.f0 }));

const herm = (p0: number, p1: number, m0: number, m1: number, t: number, h: number) => { const t2 = t * t, t3 = t2 * t; return (2 * t3 - 3 * t2 + 1) * p0 + (t3 - 2 * t2 + t) * h * m0 + (-2 * t3 + 3 * t2) * p1 + (t3 - t2) * h * m1; };
const channel = (keys: Key[], get: (k: Key) => number, F: number) => {
  const n = keys.length - 1; if (F <= keys[0][0]) return get(keys[0]); if (F >= keys[n][0]) return get(keys[n]);
  /* monotone slopes: a key never overshoots its neighbours (lesson 2 of MEJORAS.md) */
  const seg = (i: number) => (get(keys[i + 1]) - get(keys[i])) / (keys[i + 1][0] - keys[i][0]);
  const slope = (i: number) => { if (i === 0) return seg(0); if (i === n) return 0.25 * seg(n - 1); const a = seg(i - 1), b = seg(i); if (a * b <= 0) return 0; return Math.sign(a) * Math.min(Math.abs(a + b) / 2, 3 * Math.abs(a), 3 * Math.abs(b)); };
  let i = 0; while (F > keys[i + 1][0]) i++; const h = keys[i + 1][0] - keys[i][0]; return herm(get(keys[i]), get(keys[i + 1]), slope(i), slope(i + 1), (F - keys[i][0]) / h, h); };
export const filmCam = (F: number, index?: number): Shot => { const k = SHOTS[index ?? shotIndexAt(F)].keys; return { pos: [0, 1, 2].map((j) => channel(k, (q) => q[1][j], F)) as V, target: [0, 1, 2].map((j) => channel(k, (q) => q[2][j], F)) as V, fov: channel(k, (q) => q[3] ?? 87.7, F), roll: 0 }; };

/** the light of every frame */
const lin = (F: number, a: number, b: number) => Math.min(1, Math.max(0, (F - a) / (b - a)));
export const hourAt = (F: number): { a: Hour; b: Hour; k: number } => (F < 1223 ? { a: "day", b: "day", k: 0 } : F < 1448 ? { a: "gold", b: "gold", k: 0 } : F < 1654 ? { a: "gold", b: "rain", k: lin(F, 1462, 1492) } : { a: "rain", b: "day", k: lin(F, 1708, 1738) });
export const rainAt = (F: number) => (F >= 1493 && F < 1654 ? lin(F, 1493, 1501) : F >= 1654 ? 1 - lin(F, 1692, 1712) : 0);
export const cloudsAt = (F: number) => (F >= 1448 && F < 1654 ? lin(F, 1462, 1486) ** 0.6 : F >= 1654 ? 1 - lin(F, 1704, 1736) : 0);
export const flashAt = (F: number) => (F === 1493 || F === 1494 || F === 1497 ? 1 : 0);

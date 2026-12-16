// La piel azotada · THE CAMERA of the film: a pure function camera = f(frame). Keys in absolute frames; between keys a cubic Hermite with monotone slopes.
import { CUT, END, X, type Shot } from "./layout";
import { clamp } from "../../kit/character/motion";
type V = [number, number, number];
type Key = [f: number, pos: V, target: V, fov?: number];
type ShotDef = { name: string; f0: number; keys: Key[] };
const R = X.road, W = X.wool;
const F0P: V = [0.02, 1.56, 1.8], F0T: V = [0.0, 1.15, -0.45];
const SHOTS: ShotDef[] = [
  { name: "1 he has the skin beaten", f0: 0, keys: [[0, F0P, F0T], [14, [0.02, 1.55, 1.75], [0, 1.14, -0.45]], [44, [0.02, 1.48, 1.45], [0, 1.08, -0.4]], [66, [0, 1.42, 1.08], [0, 0.98, -0.22]], [76, [0, 1.42, 1.04], [0, 0.98, -0.22]], [88, [0.02, 1.6, 0.6], [0.02, 1.52, -0.72]], [98, [0.02, 1.6, 0.52], [0.02, 1.53, -0.72]]] },
  { name: "2 both say it is theirs; nobody saw", f0: CUT.tug, keys: [[99, [0, 1.46, 1.55], [0, 1.18, -0.3]], [127, [0, 1.42, 1.34], [0, 1.18, -0.3]], [160, [0, 1.42, 1.28], [0, 1.18, -0.3]], [176, [0, 1.8, 2.05], [0, 1.2, -1.2]], [201, [0, 1.8, 1.95], [0, 1.2, -1.2]]] },
  { name: "3 salt, firewood, both on their backs", f0: CUT.loads, keys: [[202, [-0.78, 1.45, 1.1], [-0.84, 1.28, -0.3]], [224, [-0.8, 1.5, 1.05], [-0.86, 1.36, -0.3]], [236, [0.8, 1.46, 1.02], [0.84, 1.32, -0.3]], [250, [0.8, 1.48, 1.04], [0.84, 1.33, -0.3]], [262, [0, 1.55, 1.6], [0, 1.2, -0.3]], [308, [0, 1.5, 1.45], [0, 1.18, -0.3]]] },
  { name: "4 can a skin tell on its owner; the scribe laughs", f0: CUT.ask, keys: [[309, [0.02, 1.62, 0.85], [0.02, 1.45, -0.7]], [340, [0.02, 1.62, 0.8], [0.02, 1.45, -0.7]], [362, [0, 1.6, 1.2], [0, 1.15, -0.35]], [386, [0, 1.6, 1.2], [0, 1.15, -0.35]], [404, [-0.68, 1.42, 0.72], [-0.72, 1.28, -0.5]], [430, [-0.68, 1.42, 0.7], [-0.72, 1.28, -0.5]], [457, [-0.66, 1.4, 0.5], [-0.7, 1.3, -0.5]]] },
  { name: "5 he does not blink; the mat; the longest pole", f0: CUT.mat, keys: [[458, [0.02, 1.66, 0.3], [0.02, 1.62, -0.72]], [480, [0.02, 1.65, 0.22], [0.02, 1.62, -0.72]], [496, [0, 1.62, 1.35], [0, 1.15, -0.4]], [524, [0, 1.6, 1.3], [0, 1.12, -0.4]], [546, [0.25, 1.8, 2.1], [0.2, 1.4, -0.9]], [574, [0.1, 1.9, 2.45], [0.1, 1.45, -0.9]]] },
  { name: "6 one blow, nothing; ten, twenty, forty", f0: CUT.hits, keys: [[575, [0.05, 1.6, 1.55], [0.05, 1.2, -0.4]], [616, [0.02, 1.55, 1.4], [0.02, 1.15, -0.4]], [632, [0, 1.56, 1.32], [0, 1.16, -0.3]], [694, [0, 1.55, 1.26], [0, 1.16, -0.3]], [712, [0.02, 1.68, 0.85], [0.02, 1.52, -0.72]], [736, [0.02, 1.68, 0.8], [0.02, 1.52, -0.72]], [750, [0.05, 1.55, 1.3], [0.05, 1.2, -0.4]]] },
  { name: "7 the woodcutter reaches; wait, it is talking", f0: CUT.reach, keys: [[751, [0.68, 1.42, 0.85], [0.68, 1.27, -0.3]], [774, [0.66, 1.42, 0.82], [0.66, 1.27, -0.3]], [792, [0.3, 1.45, 1.2], [0.28, 1.1, -0.25]], [806, [0.1, 1.55, 1.3], [0.08, 1.2, -0.4]], [834, [0, 1.55, 1.2], [-0.02, 1.25, -0.45]], [873, [0, 1.5, 0.98], [-0.04, 1.22, -0.45]]] },
  { name: "8 one grain, another, then it pours", f0: CUT.grain, keys: [[874, [0.1, 1.3, 0.72], [0.02, 0.98, -0.18]], [926, [0.02, 1.27, 0.62], [-0.02, 0.96, -0.18]], [946, [0.02, 1.27, 0.64], [-0.02, 0.96, -0.18]], [972, [0, 1.6, 1.4], [0, 1.2, -0.3]], [997, [0, 1.66, 1.55], [0, 1.25, -0.4]]] },
  { name: "9 salt snow up to the knees; a donkey licks the floor", f0: CUT.snow, keys: [[998, [0, 1.9, 2.5], [0, 1.2, -0.9]], [1036, [0, 2.0, 2.65], [0, 1.2, -0.9]], [1062, [-0.62, 1.2, 1.1], [-0.7, 0.9, -0.7]], [1094, [-0.62, 1.2, 1.05], [-0.7, 0.9, -0.7]], [1112, [0.75, 1.35, 1.6], [0.8, 0.8, -0.1]], [1130, [0.66, 1.25, 1.3], [0.66, 0.72, 0]], [1147, [0.56, 1.12, 1.08], [0.55, 0.62, 0]]] },
  { name: "10 where does it come from; the skin against the sack", f0: CUT.road, keys: [[1148, [R + 0.78, 1.45, 0.75], [R + 0.72, 1.3, -0.4]], [1200, [R + 0.55, 1.45, 0.85], [R + 0.48, 1.28, -0.4]], [1224, [R + 0.15, 1.4, 1.5], [R + 0.15, 1.05, -0.4]], [1262, [R - 0.15, 1.4, 1.45], [R - 0.15, 1.05, -0.4]], [1284, [R - 0.04, 1.5, 0.95], [R - 0.04, 1.36, -0.45]], [1305, [R - 0.2, 1.5, 0.88], [R - 0.2, 1.36, -0.45]]] },
  { name: "11 grains in the wool; wood leaves splinters; a blow", f0: CUT.wool, keys: [[1306, [W - 0.45, 1.6, 1.35], [W - 0.4, 0.65, 0]], [1350, [W - 0.42, 1.5, 0.95], [W - 0.4, 0.48, 0]], [1366, [W - 0.42, 1.5, 0.92], [W - 0.4, 0.48, 0]], [1388, [W + 0.55, 1.6, 1.15], [W + 0.55, 0.58, 0.1]], [1434, [W + 0.52, 1.55, 0.98], [W + 0.52, 0.54, 0.1]], [1450, [W, 1.75, 1.65], [W, 0.75, 0]], [1533, [W, 1.8, 1.52], [W, 0.76, 0]]] },
  { name: "12 the woodcutter sees the salt and the pole, and confesses", f0: CUT.confess, keys: [[1534, [0.68, 1.42, 0.92], [0.68, 1.2, -0.3]], [1562, [0.68, 1.42, 0.9], [0.68, 1.2, -0.3]], [1578, [0.45, 1.72, 1.55], [0.48, 1.45, -0.4]], [1592, [0.45, 1.7, 1.52], [0.48, 1.43, -0.4]], [1608, [0.66, 1.34, 1.04], [0.68, 1.1, -0.3]], [1643, [0.66, 1.3, 0.92], [0.68, 1.08, -0.3]]] },
  { name: "13 now even the scribe confesses; back to the first frame", f0: CUT.after, keys: [[1644, [-0.15, 1.6, 1.45], [-0.2, 1.28, -0.6]], [1680, [-0.1, 1.68, 1.55], [-0.12, 1.4, -0.6]], [1704, [-1.5, 1.55, -0.3], [-1.22, 1.32, -1.6]], [1722, [-1.5, 1.55, -0.36], [-1.22, 1.33, -1.6]], [1732, [-0.8, 1.85, 0.7], [-0.6, 1.25, -0.9]], [1743, F0P, F0T]] },
];
export const CUTS = SHOTS.slice(1).map((s) => s.f0);
/** fast moves inside a shot, declared for the checkers */
export const SWEEPS = [[14, 44], [44, 66], [76, 88], [160, 176], [224, 236], [250, 262], [340, 362], [386, 404], [480, 496], [524, 546], [616, 632], [694, 712], [736, 750], [774, 806], [946, 972], [1036, 1062], [1094, 1112], [1200, 1224], [1262, 1284], [1366, 1388], [1434, 1450], [1562, 1578], [1592, 1608], [1680, 1704], [1722, 1743]].map(([f0, f1]) => ({ f0, f1 }));
export type Place = "court" | "road" | "wool";
export const placeAt = (F: number): Place => (F >= CUT.road && F < CUT.wool ? "road" : F >= CUT.wool && F < CUT.confess ? "wool" : "court");
export const shotIndexAt = (F: number) => { let i = 0; SHOTS.forEach((x, j) => { if (F >= x.f0) i = j; }); return i; };
const herm = (p0: number, p1: number, m0: number, m1: number, t: number, h: number) => { const t2 = t * t, t3 = t2 * t; return (2 * t3 - 3 * t2 + 1) * p0 + (t3 - 2 * t2 + t) * h * m0 + (-2 * t3 + 3 * t2) * p1 + (t3 - t2) * h * m1; };
const channel = (keys: Key[], get: (k: Key) => number, F: number) => {
  const n = keys.length - 1; if (F <= keys[0][0]) return get(keys[0]); if (F >= keys[n][0]) return get(keys[n]);
  const seg = (i: number) => (get(keys[i + 1]) - get(keys[i])) / (keys[i + 1][0] - keys[i][0]);
  const slope = (i: number) => { if (i === 0) return seg(0); if (i === n) return 0.25 * seg(n - 1); const a = seg(i - 1), b = seg(i); if (a * b <= 0) return 0; return Math.sign(a) * Math.min(Math.abs(a + b) / 2, 3 * Math.abs(a), 3 * Math.abs(b)); };
  let i = 0; while (F > keys[i + 1][0]) i++; const h = keys[i + 1][0] - keys[i][0]; return herm(get(keys[i]), get(keys[i + 1]), slope(i), slope(i + 1), (F - keys[i][0]) / h, h); };
export const filmCam = (F: number): Shot => { const k = SHOTS[shotIndexAt(F)].keys, pos = [0, 1, 2].map((j) => channel(k, (q) => q[1][j], F)) as V, target = [0, 1, 2].map((j) => channel(k, (q) => q[2][j], F)) as V;
  /* a slow breathing drift so the picture never freezes; whole turns of it fit the film, so the loop closes */
  const a = (2 * Math.PI * F * 15) / END; pos[0] += 0.022 * Math.sin(a); pos[1] += 0.012 * Math.sin(2 * a); return { pos, target, fov: 87.7, roll: 0 }; };

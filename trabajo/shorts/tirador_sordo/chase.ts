// Tirador sordo · THE FLIGHT OF THE BALL (f1030-1672): where it is at every frame. Pure numbers, shared by the camera, the acting, the things and the checks.
// Comments inside code lines are /* */ only.
import * as THREE from "three";
import { AT, DOOR, GUN, STAND, type P3 } from "./layout";
/** smooth curve through the keys that never overshoots them */
export const mono = (k: [number, number][], x: number): number => {
  const n = k.length - 1; if (x <= k[0][0]) return k[0][1]; if (x >= k[n][0]) return k[n][1]; const L = (i: number) => k[i + 1][0] - k[i][0], s = (i: number) => (k[i + 1][1] - k[i][1]) / L(i);
  const m = (i: number) => { if (i === 0) return s(0); if (i === n) return s(n - 1); const a = s(i - 1), b = s(i); if (a * b <= 0) return 0; const ha = L(i - 1), hb = L(i), v = (a * hb + b * ha) / (ha + hb); return Math.sign(v) * Math.min(Math.abs(v), 3 * Math.abs(a), 3 * Math.abs(b)); };
  let i = 0; while (x > k[i + 1][0]) i++; const h = L(i), t = (x - k[i][0]) / h, t2 = t * t, t3 = t2 * t; return (2 * t3 - 3 * t2 + 1) * k[i][1] + (t3 - 2 * t2 + t) * h * m(i) + (-2 * t3 + 3 * t2) * k[i + 1][1] + (t3 - t2) * h * m(i + 1); };
/** the gun as it aims at the door: butt, direction, muzzle (same numbers as AIM2 in acting.ts) */
export const BUTT: P3 = [0.14, AT.sniper[1] + 1.2, AT.sniper[2] - 0.12];
export const BORE = new THREE.Vector3(STAND[0] - BUTT[0], 1.45 - BUTT[1], STAND[2] - BUTT[2]).normalize();
const onBore = (u: number): P3 => [BUTT[0] + BORE.x * u, BUTT[1] + BORE.y * u, BUTT[2] + BORE.z * u];
export const MUZ = onBore(GUN.len);
/** frames: it leaves the gun; the hit on the door frame; his head; the second shot of the explanation; the rewind; the push inside the barrel */
export const SHOT = 1036, HIT = 1586, BONK = 1592, AGAIN = 1466, BACK = [1300, 1334] as const, PUSH = [1342, 1398] as const;
/** the stone of the jamb that it strikes */
export const JAMB: P3 = [DOOR.x - 0.705, 1.2, DOOR.z - 0.46];
/** height of the flight over each z: over the nave and the gable, down over the street, through the washing, between the soldiers */
const YZ: [number, number][] = [[MUZ[2], MUZ[1]], [-20, 23.1], [0, 19.3], [28, 13.3], [44, 10.3], [57, 8.3], [62.5, 7.2], [68, 5.85], [76, 3.95], [82, 2.95], [88, 2.3], [96.3, 1.88], [JAMB[2], JAMB[1]]];
export const pathAt = (z: number): P3 => [MUZ[0] + ((JAMB[0] - MUZ[0]) * (z - MUZ[2])) / (JAMB[2] - MUZ[2]), mono(YZ, z), z];
/** the first time it skims the ridges of the left side of the street: sideways and lower between the gate and the washing */
const YA: [number, number][] = [[MUZ[2], MUZ[1]], [-20, 23.1], [0, 16.6], [10, 12.7], [20, 10.5], [34, 9.7], [48, 8.9], [57, 8.3], [62.5, 7.2], [68, 5.85], [76, 3.95], [82, 2.95], [88, 2.3], [96.3, 1.88], [JAMB[2], JAMB[1]]];
const skim = (z: number): P3 => { const a = Math.min(1, Math.max(0, (z + 12) / 26)), b = Math.min(1, Math.max(0, (z - 34) / 23)), w = a * a * (3 - 2 * a) * (1 - b * b * (3 - 2 * b)); return [pathAt(z)[0] + 8.4 * w, mono(YA, z), z]; };
/** place of the ball over z at frame F */
export const wayAt = (F: number, z: number): P3 => (F < BACK[0] ? skim(z) : pathAt(z));
const M = MUZ[2], ZF: [number, number][] = [[1030, M], [SHOT, M], [1046, M + 1.1], [1055, -27], [1064, -10], [1074, 10], [1090, 42], [1100, 54.5], [1116, 61.8], [1131, 69.2], [1142, 79.5], [1150, 83.6], [1181, 95.2], [1192, 96.2], [BACK[0], 96.6], [BACK[1], M], [AGAIN, M], [1480, M + 0.9], [1499, -26], [1530, 28], [1556, 78], [1570, 95.2], [1576, 97.6], [HIT, JAMB[2]]];
/** z of the ball on its path (the muzzle while it is inside the gun) */
export const zAt = (F: number) => mono(ZF, F);
/** what the camera follows: the ball on its path, then the place of the hit */
export const anchorAt = (F: number): P3 => wayAt(F, F <= 1570 ? zAt(F) : mono([[1570, 95.2], [1576, 97.6], [1582, 100.9], [1588, 102.7], [1596, 103.4], [1604, JAMB[2]]], F));
/** every frame at which it flies by a given z */
export const crossings = (z: number): number[] => { const l: number[] = []; for (let f = SHOT; f < HIT; f++) if ((zAt(f) - z) * (zAt(f + 1) - z) < 0) l.push(f); return l; };
const lerp = (a: P3, b: P3, u: number, up = 0): P3 => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u + 4 * up * u * (1 - u), a[2] + (b[2] - a[2]) * u], ease = (u: number) => u * u * (3 - 2 * u), cl = (u: number) => Math.min(1, Math.max(0, u));
/** back of his head; then it falls in front of him, bounces and rolls */
const NAPE: P3 = [STAND[0] - 0.4, 1.6, STAND[2] - 0.1], FALL: P3[] = [[0.62, 0.155, 101.3], [0.42, 0.155, 101.2], [0.2, 0.155, 101.3]];
export const ballAt = (F: number): { p: P3; r: number; on: boolean; /** inside the open barrel */ bore: boolean; /** metres per frame */ v: number } => {
  const R = 0.11, small = 0.066; if (F < SHOT - 1) return { p: MUZ, r: 0.04, on: false, bore: false, v: 0 };
  if (F >= BACK[1] && F < AGAIN) { const u = F < PUSH[0] ? 2.6 - 1.82 * ease(cl((F - BACK[1]) / (PUSH[0] - 1 - BACK[1]))) : 0.78 + 1.74 * ease(cl((F - PUSH[0]) / (PUSH[1] - PUSH[0]))) + 0.08 * cl((F - AGAIN + 4) / 4); return { p: onBore(u), r: small, on: F < 1414, bore: true, v: 0 }; }
  if (F < HIT) { const z = zAt(F), k = cl((z - M) / 0.5); return { p: wayAt(F, z), r: small + (R - small) * k + 0.03 * Math.sin(Math.PI * k), on: true, bore: false, v: zAt(F + 0.5) - zAt(F - 0.5) }; }
  if (F < BONK) return { p: lerp(JAMB, NAPE, (F - HIT) / (BONK - HIT)), r: R, on: true, bore: false, v: 0.2 };
  const T = [BONK, 1618, 1632, 1648], A = [NAPE, ...FALL], i = F < T[1] ? 0 : F < T[2] ? 1 : 2, u = cl((F - T[i]) / (T[i + 1] - T[i])); return { p: lerp(A[i], A[i + 1], i === 2 ? 1 - (1 - u) ** 2 : u, [0.75, 0.16, 0][i]), r: R, on: true, bore: false, v: 0 }; };
/** frame by frame distance already rolled, for its spin */
export const spinAt = (F: number) => (F < BACK[0] ? F * 0.09 + zAt(F) * 1.1 : F < HIT ? F * 0.09 + zAt(F) * 1.1 : HIT * 0.09 + JAMB[2] * 1.1 - 0.3 * (Math.min(F, 1648) - HIT));

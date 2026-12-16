// Tirador sordo · ACTING of block 3 (f1030-1672): everybody the ball flies by, the soldier with the short musket, the tube and the chickpea, the general's last order.
// Pure functions of the frame, in metres. The whole block is ONE shot: the list of people never changes. Comments inside code lines are /* */ only.
import * as THREE from "three";
import type { Face } from "../../kit/character/skeleton";
import { mix, mix3, ramp } from "../../kit/character/motion";
import { FACE } from "../piel_azotada/play";
import { D, add, body, faceAt, hump, k1, k3, near, type On } from "./act";
import { GENERAL, GUNNER, MATE, PIKE, type Who } from "./cast";
import { AT, STAND, type P3 } from "./layout";
import { general3, guard } from "./acting2";
import { AGAIN, BONK, HIT, SHOT, crossings, pathAt } from "./chase";
const flat = FACE.flat as Face, proud = FACE.proud as Face, sly = FACE.sly as Face, effort = FACE.effort as Face, awe = FACE.awe as Face, fear = FACE.fear as Face, doubt = FACE.doubt as Face, laugh = FACE.laugh as Face;
const PI = Math.PI, up3 = (p: P3, y: number): P3 => [p[0], p[1] + y, p[2]];

// ------------------------------------------------------------------ the men it flies by
/** he leans away from the ball and his hat flies, every time that it goes by (out, back in the rewind, out again) */
const dodger = (F: number, id: string, who: Who, p: P3, o: { roof?: boolean; duck?: boolean; g?: number } = {}): On => {
  const C = crossings(p[2]), sgn = p[0] > pathAt(p[2])[0] ? 1 : -1, wasAt = (k: number) => (k % 2 ? -0.75 : -2.1) * sgn, turns = C.map((f) => f + 3), turnAt = (lag: number) => (o.roof ? (o.g ?? 0) : turns.reduce((m, f, i) => mix(m, wasAt(i + 1), ramp(F, f + lag, f + lag + 7)), wasAt(0))), step = (lag: number): [number, number] => [turnAt(lag), o.roof ? 0 : turns.reduce((m, f) => m + 0.06 * hump(F, f + lag - 1, 9), 0)], g = turnAt(2), e = C.reduce((m, f) => Math.max(m, ramp(F, f - 6, f - 1) * (1 - ramp(F, f + 12, f + 26))), 0), hat = C.reduce((m, f, i) => m + (i === 2 ? 0.25 : 1) * hump(F, f, 26), 0), jump = C.reduce((m, f) => m + hump(F, f, 13), 0), last = [...C].reverse().find((f) => F >= f - 6);
  const face = last === undefined ? flat : F < last ? awe : F < last + 24 ? fear : F < last + 60 ? awe : doubt, hop = 0.16 * jump, dk = o.duck ? e : 0, rest = (s: number): P3 => near(p, g, s * 0.27, 0.8, 0.14), fly = (s: number): P3 => (o.duck ? near(p, g, s * 0.24, 0.62, 0.3) : near(p, g, s * 0.42, 1.42, 0.16));
  const hand = (s: number): P3 => up3(mix3(rest(s), fly(s), e) as P3, hop);
  return { id, who, piv: D(p), hatUp: (o.duck ? 0.25 : 1.5) * hat, hatTilt: 0.25 * sgn * hat, noGround: o.roof, pose: body({ at: p, turn: g, stepR: step(0), stepL: step(5), hop, face: { ...face, blink: undefined }, handR: hand(1), handL: hand(-1), wide: o.roof ? 1 : 0.2, drop: 0.03 + 0.006 * Math.sin(F * 0.085 + p[2]) + 0.42 * dk + 0.1 * C.reduce((m, f) => m + hump(F, f + 12, 9), 0), weight: -sgn, lean: [sgn * 0.17 * (e - dk), 0.2 * dk], head: { tilt: -sgn * 0.14 * e } }) }; };
export const ROOFER: P3 = [9.85, 8.02, 29.5];
/** the street: two rows with the ball in between */
export const FILE: P3[] = [[-0.25, 0.045, 83.2], [1.6, 0.045, 85.0], [-0.3, 0.045, 87.4], [1.65, 0.045, 89.4], [-0.45, 0.045, 91.4]];

// ------------------------------------------------------------------ the soldier with a gun of the time: pfft
export const MUSK: P3 = [1.7, 0.045, 94.2], POP = 1270, SHORT = 1.09;
const REST_D = new THREE.Vector3(0.06, 1, 0.05).normalize(), AIM_D = new THREE.Vector3(-1, 0.1, 0.1).normalize();
const MC = crossings(MUSK[2])[0], muskTurn = (F: number, lag: number) => mix(-2.1, 0.05, ramp(F, MC + 2 + lag, MC + 12 + lag));
export const musketAt = (F: number): { b: P3; d: THREE.Vector3 } => { const k = ramp(F, 1249, 1259) * (1 - ramp(F, 1310, 1318)), kick = 0.07 * hump(F, POP, 8), r: P3 = near(MUSK, muskTurn(F, 2), 0.37, 0.28, 0.28), a: P3 = [MUSK[0] + 0.24 + kick, 1.2, MUSK[2] + 0.4]; return { b: mix3(r, a, k) as P3, d: REST_D.clone().multiplyScalar(1 - k).addScaledVector(AIM_D, k).addScaledVector(new THREE.Vector3(0, 0, 1), 0.5 * k * (1 - k)).normalize() }; };
const onMusk = (F: number, u: number, y = 0): P3 => { const g = musketAt(F); return [g.b[0] + g.d.x * u, g.b[1] + g.d.y * u + y, g.b[2] + g.d.z * u + 0.03]; };
/** its little ball: out of the muzzle, half a metre, and down */
export const peaBall = (F0: number): { p: P3; on: boolean } => { const F = F0 < 1300 ? F0 : 1300 - (F0 - 1300) * 3.6; const m = onMusk(POP, SHORT + 0.03), a: P3 = [0.3, 0.12, 94.55], b: P3 = [0.02, 0.12, 94.62], c: P3 = [-0.25, 0.12, 94.7], u = (f0: number, f1: number) => Math.min(1, Math.max(0, (F - f0) / (f1 - f0))), arc = (x: P3, y: P3, t: number, h: number): P3 => [mix(x[0], y[0], t), mix(x[1], y[1], t) + 4 * h * t * (1 - t), mix(x[2], y[2], t)];
  if (F < POP || F0 > BACKWARDS) return { p: m, on: false }; if (F < 1285) { const t = u(POP, 1285); return { p: [mix(m[0], a[0], t), m[1] - (m[1] - a[1]) * t * t, mix(m[2], a[2], t)], on: true }; } return { p: F < 1293 ? arc(a, b, u(1285, 1293), 0.1) : arc(b, c, 1 - (1 - u(1293, 1306)) ** 2, 0), on: true }; };
const BACKWARDS = 1309;
const musketeer = (F: number): On => { const p = MUSK, g = muskTurn(F, 2), step = (l: number): [number, number] => [muskTurn(F, l), 0.06 * hump(F, MC + 1 + l, 12)], k = ramp(F, 1249, 1259) * (1 - ramp(F, 1310, 1318)), kick = hump(F, POP, 8), C = crossings(p[2]), near1 = C.reduce((m, f) => Math.max(m, ramp(F, f - 5, f) * (1 - ramp(F, f + 10, f + 22))), 0), hat = C.reduce((m, f, i) => m + (i === 2 ? 0.2 : 1) * hump(F, f, 22), 0);
  const face = faceAt(F, [[0, flat], [C[0] - 4, awe], [1206, doubt], [1240, sly], [1262, { ...effort }], [POP + 1, awe], [1284, doubt], [1302, awe], [1330, doubt]], [1196, 1228, 1247, 1294]);
  return { id: "musketeer", who: PIKE, piv: D(p), hatUp: 0.9 * hat + 0.25 * hump(F, POP, 12), hatTilt: 0, pose: body({ at: p, turn: g, stepR: step(0), stepL: step(5), face, handR: onMusk(F, 0.5), handL: mix3(near(p, g, -0.27, 0.8, 0.16), onMusk(F, 0.2, -0.03), ramp(F, 1251, 1259) * (1 - ramp(F, 1309, 1317))) as P3, drop: 0.03 + 0.06 * k, weight: 1, lean: [0.02 * near1 + 0.07 * kick - 0.04 * k, 0], head: { tilt: k1(F, [[0, 0.04], [1204, -0.1, 6], [1256, 0.1, 6], [1276, 0.16, 5], [1284, 0.24, 6], [1300, -0.06, 6]]) } }) }; };

// ------------------------------------------------------------------ his companion: the bang wakes him; later he blows a chickpea through a tube
export const MATE3 = add(AT.mate, [0.2, 0, 0]), BLOW = 1430, REED = 0.7;
const MOUTH: P3 = [MATE3[0] + 0.25, MATE3[1] + 1.35, MATE3[2] + 0.34], REED_UP = new THREE.Vector3(0.82, 0.55, 0.06).normalize(), REED_REST = new THREE.Vector3(-0.1, 1, 0.1).normalize();
export const reedAt = (F: number): { b: P3; d: THREE.Vector3; on: boolean } => { const k = ramp(F, 1398, 1408) * (1 - ramp(F, 1446, 1454)), b0: P3 = [MATE3[0] + 0.34, MATE3[1] + 0.62, MATE3[2] + 0.14], jerk = -0.03 * hump(F, BLOW, 7), b = mix3(b0, MOUTH, k) as P3, d = REED_REST.clone().multiplyScalar(1 - k).addScaledVector(REED_UP, k).addScaledVector(new THREE.Vector3(0, 0, 1), 0.6 * k * (1 - k)).normalize(); return { b: add(b, [d.x, d.y, d.z], jerk), d, on: F > 1326 && F < AGAIN + 14 }; };
const mate3 = (F: number): On => { const p = MATE3, g = 0.4, b = reedAt(F), q = (u: number): P3 => [b.b[0] + b.d.x * u, b.b[1] + b.d.y * u - 0.01, b.b[2] + b.d.z * u + 0.03], k = ramp(F, 1398, 1408) * (1 - ramp(F, 1446, 1454)), hop = 0.3 * hump(F, SHOT + 1, 14) + 0.08 * hump(F, AGAIN, 9), up = ramp(F, SHOT, SHOT + 8) * (1 - ramp(F, SHOT + 16, SHOT + 24)), z = 1 - ramp(F, SHOT - 1, SHOT + 2);
  const rest = (s: number): P3 => near(p, g, s * mix(0.27, 0.13, z), mix(0.8, 0.86, z), mix(0.12, 0.26, z)), fly = (s: number): P3 => near(p, g, s * 0.42, 1.5, 0.16), free = (s: number): P3 => up3(mix3(rest(s), fly(s), up) as P3, hop), hold = ramp(F, 1200, 1240);
  const face = faceAt(F, [[0, FACE.sleep as Face], [SHOT, fear], [SHOT + 18, awe], [1080, doubt], [1330, flat], [1380, sly], [1408, { ...flat, mouth: "o", mouthScale: 0.5 }], [BLOW - 6, { ...effort, mouth: "o", mouthScale: 0.5 }], [BLOW + 3, awe], [BLOW + 9, laugh], [AGAIN, awe]], [1352, 1391, 1418]);
  return { id: "mate", who: MATE, piv: D(p), hatUp: 0.7 * hump(F, SHOT + 2, 18) + 0.25 * hump(F, AGAIN + 1, 12), hatTilt: 0.14 * z, puff: ramp(F, 1409, 1426) * (1 - ramp(F, BLOW, BLOW + 3)), pose: body({ at: p, turn: g, heading: 0.35, hop, face, handR: free(1), handL: mix3(free(-1), q(mix(0.17, 0.15, k)), hold) as P3, drop: 0.03 + 0.08 * z + 0.05 * hump(F, BLOW - 8, 12) + 0.006 * Math.sin(F * 0.09), weight: -1, lean: [-0.05 * z + 0.1 * k, 0.03 + 0.06 * z], head: { tilt: -0.2 * z + 0.1 * k } }) }; };
/** the chickpea: out of the reed and into the beak of the pigeon on the left */
export const peaAt = (F: number, beak: P3): { p: P3; on: boolean } => { const r = reedAt(BLOW), m: P3 = [r.b[0] + r.d.x * REED, r.b[1] + r.d.y * REED, r.b[2] + r.d.z * REED], u = Math.min(1, Math.max(0, (F - BLOW) / 9)); return { p: [mix(m[0], beak[0], u), mix(m[1], beak[1], u) + 0.34 * Math.sin(PI * u), mix(m[2], beak[2], u)], on: F >= BLOW && F <= BLOW + 9 }; };

// ------------------------------------------------------------------ the general: hit by the bounce, an order that never comes out, down like a plank
export const LAND = 1620, TOPPLE = 1649, DROP = 1647;
const HAND0 = near(STAND, PI, 0.5, 1.12, 0.24), HUNG = add(HAND0, [0, -0.3, -0.16]);
const general4 = (F: number): On => {
  if (F < HIT - 4) { const o = general3(953), hi = crossings(94).some((f) => Math.abs(F - f) < 14); return { ...o, pose: { ...o.pose, face: faceAt(F, [[0, sly], [1200, proud], [1560, sly]], [1150, 1215, 1290, 1548]), head: { tilt: 0.06 + 0.03 * Math.sin(F * 0.06) + (hi ? 0.02 : 0) } } }; }
  const p = STAND, g = PI, jolt = hump(F, BONK, 12), clang = hump(F, LAND, 11), order = ramp(F, 1628, 1636) * (1 - ramp(F, 1646, 1653)), sway = F > 1642 && F < TOPPLE + 12 ? 0.05 * Math.sin((F - 1642) * 0.7) * (1 - ramp(F, TOPPLE, TOPPLE + 6)) : 0, t = Math.min(1, Math.max(0, (F - TOPPLE) / 13)), tip = -(PI / 2 - 0.05) * t * t * t + 0.16 * hump(F, TOPPLE + 13, 7) + sway;
  const handR = k3(F, [[0, HAND0], [BONK, near(p, g, 0.56, 1.3, 0.2), 4], [BONK + 10, near(p, g, 0.36, 0.86, 0.14), 10]]), handL = k3(F, [[0, near(p, g, -0.31, 1.47, 0.42)], [HIT + 1, near(p, g, -0.46, 1.36, 0.24), 5], [1606, near(p, g, -0.36, 0.92, 0.16), 8], [1619, near(p, g, -0.3, 0.9, -0.14), 6], [1627, near(p, g, -0.6, 1.42, 0.14), 7], [1638, near(p, g, -0.58, 1.34, 0.16), 3], [1641, near(p, g, -0.6, 1.44, 0.14), 4], [1648, near(p, g, -0.34, 0.84, 0.12), 6]]);
  const face = faceAt(F, [[0, sly], [HIT, awe], [BONK, effort], [BONK + 9, { ...awe, eyes: "ring" }], [1630, { ...awe, mouth: "o" }], [1646, { ...doubt, mouth: "wavy" }], [TOPPLE, { ...awe, eyes: "ring", mouth: "smile" }]], []);
  /* on the ground the helmet pops off his head: his face is seen */
  const off = ramp(F, TOPPLE + 12, TOPPLE + 18), land = ramp(F, BONK + 3, LAND), o0 = general3(953).pose; return { id: "general", who: GENERAL, piv: D([p[0] - 0.05 * 0, p[1], p[2]]), slide: [-0.72 * t * t, 0.2 * t * t * t, 0], hatUp: 0.1 - 0.3 * land + 0.1 * hump(F, LAND + 1, 9) + 1.02 * off + 0.14 * hump(F, TOPPLE + 19, 8), hatTilt: 0.06 * land, hatOut: 0.34 * land * (1 - off), hatGrow: 1 + 0.2 * land * (1 - off), hold: F < BONK ? { grasp: HAND0, k: 1, off: [0, -0.3, -0.16] } : undefined, fly: F >= BONK && F < LAND ? { from: HUNG, k: (F - BONK) / (LAND - BONK), up: 0.95, spin: 2 * PI } : undefined, tip,
    pose: { ...body({ at: p, turn: g, face, handR, handL, drop: 0.03 + 0.05 * jolt + 0.13 * clang - 0.03 * order, weight: 0.8, lean: [0, -0.072 * (1 - ramp(F, HIT, BONK)) - 0.2 * jolt], head: { tilt: k1(F, [[0, 0.06], [HIT + 1, -0.1, 4], [BONK, 0.2, 2], [BONK + 6, -0.08, 8], [1628, 0.06, 6]]) } }), footR: o0.footR, footL: o0.footL } }; };
const guard3 = (F: number, id: "gunner" | "pike"): On => { const o = guard(F, id), lag = id === "gunner" ? 0 : 3; return { ...o, hatUp: 0.5 * hump(F, HIT + 1 + lag, 14), pose: { ...o.pose, face: faceAt(F, [[0, flat], [HIT + 1 + lag, fear], [1608, awe], [1632, doubt], [TOPPLE + 6 + lag, fear]], [1180, 1240, 1560, 1640]) } }; };

/** the same shot fired from the street, for the wide view: seen from far away */
const low = (F: number): On => { const p: P3 = [-2.5, 0.045, -4.6], e = hump(F, 1498, 12); return { id: "low", who: GUNNER, piv: D(p), hatUp: 0.8 * e, hatTilt: 0, pose: body({ at: p, turn: 0.6, face: F < 1498 ? sly : awe, handR: near(p, 0.6, 0.36, 1.35, 0.2), handL: near(p, 0.6, -0.36, 1.35, 0.2), hop: 0.2 * e }) }; };
const WHO: Who[] = [GUNNER, PIKE, GUNNER, PIKE, GUNNER];
/** everybody except the marksman (acting.ts): the order is fixed for the whole block */
export const chase3 = (F: number): On[] => [mate3(F), general4(F), guard3(F, "gunner"), guard3(F, "pike"), dodger(F, "roofer", GUNNER, ROOFER, { roof: true, g: -1.2 }), ...FILE.map((p, i) => dodger(F, `file${i}`, WHO[i], p, { duck: i === 2 })), musketeer(F), ...(F >= 1462 && F < 1552 ? [low(F)] : [])];

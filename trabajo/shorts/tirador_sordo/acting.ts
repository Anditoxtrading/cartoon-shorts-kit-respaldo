// Tirador sordo · THE ACTING: who is on at every frame and what each one does. Pure functions of the frame. Everything here is in METRES (world);
// it becomes D (head width) at the very end, in `body`. Hands on the gun are computed from the gun itself (GUNS), never by eye.
// Comments inside code lines are /* */ only.
import * as THREE from "three";
import { solvePose, type Face } from "../../kit/character/skeleton";
import { clamp, ramp, mix, mix3, talk, type Word } from "../../kit/character/motion";
import { FACE } from "../piel_azotada/play";
import { GENERAL, GUNNER, MATE, PIKE, SNIPER } from "./cast";
import { D, K, add, at, body, faceAt, hump, k1, k3, near, type On } from "./act";
import { caster, mate2, town2 } from "./acting2";
import { chase3 } from "./acting3";
import { AGAIN, SHOT } from "./chase";
import { AT, BELL, CUT, END, GUN, HOME, loopF, S, STAND as DOORSTEP, type P3 } from "./layout";
// ------------------------------------------------------------------ the gun
const N = (p: P3): THREE.Vector3 => new THREE.Vector3(...p).normalize();
const s0 = AT.sniper, FL = s0[1];
export type { On };
/** loading: across his chest, butt on the flags; aiming: on the sill, down at the street; upright: taller than its owner */
const LOAD = { b: [1.93, FL + 0.03, s0[2] + 0.32] as P3, d: N([-2.32, 1.18, 0]) };
const AIM = { b: [0.14, FL + 1.2, s0[2] - 0.12] as P3, d: N([AT.general[0] - 0.14, 1.5 - FL - 1.2, AT.general[2] - s0[2] + 0.12]) };
const UP = { b: [0.46, FL + 0.02, s0[2] + 0.2] as P3, d: N([0.015, 1, 0.01]) };
const sweep = (a: THREE.Vector3, b: THREE.Vector3, k: number) => new THREE.Vector3(0, 0, 1).applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), a).slerp(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), b), k));
/** the gun turns round the left hand: the hand goes straight from mark to mark and slides along the barrel, so it never lets go */
const HOLD = { load: { u: 1.75, o: [0, 0, 0.075] as P3 }, aim: { u: 0.76, o: [0.085, 0.03, 0] as P3 }, up: { u: 0.98, o: [0.02, 0, 0.07] as P3 } };
const turnGun = (A: { b: P3; d: THREE.Vector3 }, B: { b: P3; d: THREE.Vector3 }, a: { u: number }, b: { u: number }, k: number) => { const pt = (g: { b: P3; d: THREE.Vector3 }, u: number): P3 => [g.b[0] + g.d.x * u, g.b[1] + g.d.y * u, g.b[2] + g.d.z * u], p = mix3(pt(A, a.u), pt(B, b.u), k), u = mix(a.u, b.u, k), d = sweep(A.d, B.d, k); p[1] += 0.2 * Math.sin(Math.PI * k) + 0.1 * Math.sin(Math.PI * Math.min(1, 1.8 * k)); return { b: [p[0] - d.x * u, p[1] - d.y * u, p[2] - d.z * u] as P3, d }; };
/** it stands up with weight: a dip, an arc on the side of the bell, far from both faces, and the butt lands on the flags at f350 */
const VIA = new THREE.Vector3(1.15, 0.5, 0.55), STAND = { f0: 331, f1: 350 };
const standUp = (F: number) => (F >= CUT.fire ? 0 : ramp(F, STAND.f0 + 3, STAND.f1));
/** from f790 he aims at the door */
const AIM2 = { b: AIM.b, d: N([DOORSTEP[0] - 0.14, 1.45 - FL - 1.2, DOORSTEP[2] - s0[2] + 0.12]) };
export const HITS_IN = [43, 52];
export const gunAt = (F0: number): { b: P3; d: THREE.Vector3 } => { const F = loopF(F0);
  if (F < 200) { const k = ramp(F, 59, 74), kick = HITS_IN.reduce((m, f) => m + 0.05 * hump(F, f - 1, 7), 0), g = turnGun(LOAD, AIM, HOLD.load, HOLD.aim, k); return { b: add(g.b, [0, -kick, 0]), d: g.d }; }
  if (F >= CUT.street) { const kick = F < CUT.chase ? 0 : 0.13 * hump(F, SHOT - 1, 15) + 0.05 * hump(F, AGAIN - 1, 10); return kick ? { b: add(AIM2.b, [AIM2.d.x, AIM2.d.y, AIM2.d.z], -kick), d: AIM2.d } : AIM2; }
  const k = standUp(F), g = turnGun(AIM, UP, HOLD.aim, HOLD.up, k), q = 1 - k, d = AIM.d.clone().multiplyScalar(q * q).addScaledVector(VIA, 2 * k * q).addScaledVector(UP.d, k * k); d.y -= 0.07 * hump(F, STAND.f0 - 1, 9); d.x -= 0.055 * hump(F, STAND.f1 - 1, 8); d.normalize();
  const u = mix(HOLD.aim.u, HOLD.up.u, k), p: P3 = [g.b[0] + g.d.x * u, g.b[1] + g.d.y * u, g.b[2] + g.d.z * u]; return { b: [p[0] - d.x * u, p[1] - d.y * u, p[2] - d.z * u], d }; };
/** the left hand on it */
const holdAt = (F: number): P3 => { const late = F >= 200, k = late ? standUp(F) : ramp(F, 59, 74), A = late ? HOLD.aim : HOLD.load, B = late ? HOLD.up : HOLD.aim; return onGun(F, mix(A.u, B.u, k), mix3(A.o, B.o, k) as P3); };
const onGun = (F: number, u: number, off: P3 = [0, 0, 0]): P3 => { const g = gunAt(F); return [g.b[0] + g.d.x * u + off[0], g.b[1] + g.d.y * u + off[1], g.b[2] + g.d.z * u + off[2]]; };
export const muzzleAt = (F: number): P3 => onGun(F, GUN.len);

// ------------------------------------------------------------------ the bell: two swings, the clapper strikes at both ends
export const STRIKES = [279, 293, 307, 321];
/** the saint's day: the great bell swings while the drone comes back; at rest again before the loop */
export const PEAL = { f0: 1720, half: 14 };
export const bellAt = (F: number) => { if (F >= CUT.last) { const a = 0.62 * ramp(F, 1694, 1714) * (1 - ramp(F, 1796, 1842)) * Math.cos(((F - PEAL.f0) * Math.PI) / PEAL.half); return { a, c: a * 1.32 }; } const on = ramp(F, 262, 279) * (1 - ramp(F, 330, 378)), a = 0.62 * on * Math.cos(((F - 279) * Math.PI) / 14); return { a, c: a * 1.32 }; };
const ring = (F: number) => STRIKES.reduce((m, f) => Math.max(m, F >= f && F < f + 12 ? 1 - (F - f) / 12 : 0), 0);

// ------------------------------------------------------------------ the marksman
const flat = FACE.flat as Face, proud = FACE.proud as Face, sly = FACE.sly as Face, effort = FACE.effort as Face;
/** the piece of roof: two squeezes (f9, f19) turn the sheet into a rough ball; it lands on the muzzle at f34 and two blows drive it in */
export const chunkAt = (F: number) => ({ on: F < 57, fold: 0.5 * ramp(F, 7, 11) + 0.5 * ramp(F, 17, 22), ball: ramp(F, 19, 23), onGun: ramp(F, 29, 34), /** metres above the muzzle */ up: mix(mix(0.055, 0.015, ramp(F, 41, 43)), -0.09, ramp(F, 50, 52)) });
const sniper = (F: number): On => {
  const load = 1 - ramp(F, 60, 72), up = standUp(F), br = 0.006 * Math.sin(F * 0.08), late = F >= 200;
  const crouch = late ? 1 - up : 1 - load, lean: [number, number] = late ? [0.02 * up, 0.2 * (1 - up)] : [0.05 * load, mix(0.2, 0.06, load)];
  /* right hand: shows the piece of roof, pushes it down the muzzle twice, then the trigger; later it rests on the hip */
  const show = add(AT.sniper, [-0.54, 1.28, 0.24]), top = (h: number): P3 => { const g = gunAt(0); return add(onGun(0, GUN.len + h), [0, 0, 0.0], g.d.x * 0); };
  const push = k3(F, [[0, add(show, [0.03, 0.03, 0])], [1, show, 5], [7, add(show, [0.07, -0.06, 0.03]), 4], [12, add(show, [0, 0.04, 0]), 4], [17, add(show, [0.08, -0.06, 0.03]), 4], [22, add(show, [-0.01, 0.1, 0.0]), 4], [28, top(0.15), 6], [36, top(0.27), 5], [41, top(0.07), 2], [46, top(0.28), 4], [50, top(0.045), 2], [56, top(0.1), 4]]);
  const trig = onGun(F, 0.42, [0.085, 0.02, 0]), hip = near(AT.sniper, 0.1, 0.27, 0.78, 0.12);
  const handR = F < 200 ? (mix3(push, trig, ramp(F, 64, 76)) as P3) : (mix3(trig, hip, ramp(F, 334, 345)) as P3);
  const handL = holdAt(F);
  const yawn: Face = { ...flat, eyes: "line", mouth: "o" };
  const face = faceAt(F, [[0, sly], [7, effort], [13, sly], [17, effort], [24, sly], [40, effort], [58, sly], [73, FACE.shh as Face], [98, flat], [244, sly], [266, flat], [298, yawn], [315, flat], [331, effort], [350, proud], [356, FACE.love as Face], [374, sly], [386, flat], [441, proud]], [33, 150, 290, 324, 400, 436]);
  const look = k1(F, [[0, 0.1], [7, -0.06, 4], [13, 0.1, 4], [17, -0.08, 4], [24, 0.06, 5], [40, -0.2, 3], [60, -0.1, 5], [200, -0.1, 1], [298, 0.1, 6], [314, -0.08, 5], [335, 0, 5], [352, -0.25, 6], [374, 0.06, 5], [427, 0, 5]]);
  return { id: "sniper", who: SNIPER, piv: D(AT.sniper), hatUp: 0.16 * hump(F, 350, 8), hatTilt: 0, pose: body({ at: AT.sniper, turn: late ? mix(-0.12, 0.12, up) : mix(-0.12, 0.06, load), heading: 0, face, handR, handL, lean, drop: 0.02 + br + 0.1 * crouch + 0.12 * hump(F, 331, 10) + 0.12 * hump(F, 349, 10) + 0.06 * (hump(F, 42, 7) + hump(F, 51, 7)), weight: 1, wide: 0.5, head: { tilt: look, dx: F > 60 && up < 1 ? -0.05 * (1 - up) : 0 } }) }; };

// ------------------------------------------------------------------ his companion: laughs, suffers the bell, then mocks him
export const MOCK: Word[] = [["Desde", 386, 391], ["aquí", 391, 397], ["no", 397, 400], ["le", 400, 402], ["das", 402, 406], ["ni", 406, 409], ["una", 409, 412], ["vaca", 412, 424]].map(([t, f0, f1]) => ({ t, f0, f1 }) as Word);
const mate = (F: number): On => {
  const p: P3 = F >= CUT.mock ? add(AT.mate, [0.2, 0, 0]) : AT.mate, g = k1(F, [[0, 0.35], [262, 0.45, 6], [386, 0.75, 1], [406, 0.12, 6], [427, 0.5, 6]]), r = ring(F), shake = r * 0.035 * Math.sin(F * 2.6), ears = ramp(F, 280, 286) * (1 - ramp(F, 333, 341)), laugh = F >= 420 && F < 438 ? 0.05 * Math.abs(Math.sin((F - 420) * 0.55)) : 0, hop = 0.16 * hump(F, 280, 8);
  const ear = (s: number): P3 => add(near(p, g, s * 0.24, 1.46 - 0.066, 0.2), [shake, hop, 0]);
  const belt = (k: number): P3 => near(p, g, k * 0.3, 0.86, -0.06), head = (k: number): P3 => near(p, 0.1, k * 0.33, 1.6, 0.28);
  const handR0 = k3(F, [[0, near(p, g, 0.25, 0.78, 0.14)], [372, near(p, g, 0.3, 1.0, 0.2), 1], [387, near(p, g, 0.34, 1.12, 0.34), 4], [392, belt(1), 4], [397, near(p, g, 0.46, 1.02, 0.2), 5], [403, head(1), 7], [428, belt(1), 6]]);
  const handL0 = k3(F, [[0, near(p, g, -0.24, 0.8, 0.12)], [372, near(p, g, -0.28, 1.0, 0.2), 1], [387, near(p, g, -0.5, 1.15, 0.3), 4], [392, belt(-1), 4], [397, near(p, g, -0.46, 1.02, 0.2), 5], [403, head(-1), 7], [428, belt(-1), 6]]);
  const t = talk(F, MOCK), base = faceAt(F, [[0, flat], [236, FACE.doubt as Face], [281, FACE.fear as Face], [335, FACE.doubt as Face], [356, flat], [386, FACE.laugh as Face], [427, FACE.laugh as Face], [441, FACE.doubt as Face]], [252, 351, 447]);
  const face: Face = F >= 386 && F < 424 ? { ...(FACE.sly as Face), eyes: F >= 410 ? "O" : "moon", brows: { ang: -0.12, height: 0.11 }, mouth: "talk", talk: t.mouth } : base;
  return { id: "mate", who: MATE, piv: D(p), hatUp: 0.9 * hump(F, 281, 14) + 0.06 * r * Math.sin(F * 2.2), hatTilt: 0.12 * r * Math.sin(F * 1.9), pose: body({ at: p, sway: shake, turn: g, heading: 0.35, hop, face, handR: mix3(handR0, ear(1), ears) as P3, handL: mix3(handL0, ear(-1), ears) as P3, elbowR: ears > 0.3 ? [-1, 0.2, 0.2] : undefined, elbowL: ears > 0.3 ? [1, 0.2, 0.2] : undefined, drop: 0.02 + 0.12 * ears + laugh + 0.4 * hump(F, 332, 18), weight: -1, lean: [k1(F, [[0, 0], [282, 0.05, 3], [333, 0, 6], [388, 0.16, 5], [406, 0.0, 5], [426, 0.06, 5]]), 0.03], head: { tilt: k1(F, [[0, 0], [282, 0.1, 3], [333, 0, 5], [402, 0.12, 4], [410, 0.04 * Math.sin(F * 0.9), 3], [428, 0.08, 4], [441, -0.14, 4]]) + 0.06 * r * Math.sin(F * 2.4) } }) }; };
/** the two powder horns wait hidden behind his back */
export const beltAt = (F: number, s: number): P3 => near(F >= CUT.mock ? add(AT.mate, [0.2, 0, 0]) : AT.mate, 0.2, s * 0.02, 0.82, -0.14);
/** the two powder horns: 0 = behind his back, 1 = in his hands */
export const hornsAt = (F: number) => ramp(F, 395, 398) * (1 - ramp(F, 432, 435));

// ------------------------------------------------------------------ the general and his men
/** which way his baton points */
export const batonDir = (F: number) => { const up = new THREE.Vector3(0.22, 1, 0.1).normalize(), rest = new THREE.Vector3(0.5, 0.85, 0.12).normalize(), out = new THREE.Vector3(0.93, 0.3, -0.2).normalize(); if (F >= CUT.fire) { const side = new THREE.Vector3(0.9, -0.1, 0.35).normalize(); return F < 586 ? sweep(rest, up, ramp(F, 573, 579)) : sweep(up, side, ramp(F, 588, 592)); } return F < 148 ? sweep(rest, up, ramp(F, 124, 132)) : sweep(up, out, ramp(F, 149, 156)); };
const general = (F: number): On => {
  const p = AT.general, g = k1(F, [[0, 0.55], [104, 0.3, 8], [147, 1.05, 8]]), br = 0.008 * Math.sin(F * 0.09), pt = ramp(F, 149, 156);
  const handR = k3(F, [[0, near(p, 0.55, 0.28, 0.82, 0.12)], [86, near(p, 0.55, 0.02, 1.2, 0.38), 5], [93, near(p, 0.55, 0.12, 1.22, 0.38), 4], [100, near(p, 0.4, 0.04, 1.2, 0.38), 4], [108, near(p, 0.3, 0.31, 0.86, 0.12), 6]]);
  const point: P3 = [p[0] + 0.57, p[1] + 1.4, p[2] - 0.02], handL = k3(F, [[0, near(p, 0.5, -0.36, 0.98, 0.2)], [122, near(p, 0.3, -0.34, 0.9, 0.26), 4], [127, near(p, 0.3, -0.5, 1.5, 0.16), 6], [142, near(p, 0.3, -0.48, 1.42, 0.18), 2], [144, near(p, 0.3, -0.5, 1.56, 0.16), 3]]);
  const face = faceAt(F, [[0, sly], [106, sly], [120, FACE.angry as Face], [145, FACE.wild as Face], [170, FACE.angry as Face]], [112]);
  return { id: "general", who: GENERAL, piv: D(p), hatUp: 0, hatTilt: 0, pose: body({ at: p, turn: g, heading: mix(0.3, 1.1, ramp(F, 146, 156)), stepR: [mix(0.3, 1.1, ramp(F, 151, 156)), 0.05 * hump(F, 151, 5)], stepL: [mix(0.3, 1.1, ramp(F, 146, 151)), 0.05 * hump(F, 146, 5)], face, handR: mix3(handR, near(p, 1.1, 0.27, 0.8, 0.12), pt) as P3, handL: mix3(handL, point, pt) as P3, drop: 0.02 + br, weight: 1, lean: [-0.06 * pt, -0.05 * pt], head: { tilt: k1(F, [[0, 0.05], [86, -0.1, 5], [106, 0.06, 5], [131, -0.06, 5], [147, 0.1, 6]]) } }) }; };
const helper = (F: number, id: "gunner" | "pike", lag: number): On => {
  const p = AT[id], g = id === "gunner" ? 0.5 : -0.45, up = ramp(F, 134 + lag, 139 + lag) * (1 - ramp(F, 160 + lag, 166 + lag)), s = id === "gunner" ? 1 : -1, hold = near(p, g, -s * 0.34, 0.95, 0.2), rest = near(p, g, s * 0.26, 0.8, 0.14), raise = near(p, g, s * 0.34, 1.6, 0.18), free = mix3(rest, raise, up) as P3;
  return { id, who: id === "gunner" ? GUNNER : PIKE, piv: D(p), hatUp: 0, hatTilt: 0, pose: body({ at: p, turn: g, face: faceAt(F, [[0, flat], [137 + lag, FACE.awe as Face], [152 + lag, FACE.doubt as Face]], [96 + lag * 3]), handR: s > 0 ? free : hold, handL: s > 0 ? hold : free, drop: 0.03 + 0.006 * Math.sin(F * 0.085 + lag), weight: s, head: { tilt: 0.05 * s } }) }; };
/** where the two long poles are held (world) */
export const poleAt = (id: "gunner" | "pike"): P3 => { const p = AT[id], s = id === "gunner" ? 1 : -1; return near(p, id === "gunner" ? 0.5 : -0.45, -s * 0.34, 0, 0.2); };

/** the knob of the lever, in the world: pivot (0.07, -0.01, 0.62) of the gun, 0.25 m long */
const leverEnd = (F: number): P3 => { const g = gunAt(F), a = LEVER * (1 - squeezeAt(F)), q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), g.d), v = new THREE.Vector3(0.082 + 0.02, -0.01 - 0.25 * Math.sin(a), 0.62 - 0.25 * Math.cos(a)).applyQuaternion(q); return [g.b[0] + v.x, g.b[1] + v.y, g.b[2] + v.z]; };
/** f560 on: he aims and nothing moves him; at the end he holds his breath and pulls the trigger */
const aimer = (F: number): On => {
  const boom = F < CUT.chase ? 0 : hump(F, SHOT - 1, 16) + 0.4 * hump(F, AGAIN - 1, 10), lung = ramp(F, 956, 966) * (1 - ramp(F, SHOT, SHOT + 8)), br = 0.006 * Math.sin(F * 0.08) * (1 - lung), nip = [738, 747].reduce((m, f) => m + hump(F, f, 8), 0), peck = F > 755 && F < 780 ? 0.012 * Math.sin(F * 1.6) : 0, shake = 0.0035 * lung * Math.sin(F * 1.9) * ramp(F, 978, 1000);
  const face = faceAt(F, [[0, flat], [691, sly], [712, flat], [741, FACE.doubt as Face], [753, flat], [783, proud], [956, FACE.awe as Face], [964, { ...flat, mouth: "line", mouthScale: 0.5, brows: { ang: -0.12, height: 0.08 } }], [998, { ...flat, eyes: "moon", lid: 0.3, mouth: "line", mouthScale: 0.45, brows: { ang: -0.4, height: 0.02 } }], [SHOT - 1, effort], [SHOT + 12, proud], [1334, flat], [1346, sly], [1398, flat], [AGAIN - 1, effort], [AGAIN + 9, proud]], [582, 701, 728, 766, 972, 992, 1342, 1380, 1416, 1443]);
  return { id: "sniper", who: SNIPER, piv: D(AT.sniper), hatUp: 0.08 - 0.07 * nip + peck + 0.22 * boom, hatTilt: 0, puff: ramp(F, 966, 988) * (1 - ramp(F, SHOT - 1, SHOT + 3)), nest: F > 715, pose: body({ at: AT.sniper, turn: -0.12, heading: 0, sway: shake, face, handR: F >= CUT.breath ? leverEnd(F) : onGun(F, 0.42, [0.085, 0.02, 0]), handL: holdAt(F), lean: [0, 0.2 - 0.12 * boom], drop: 0.12 + br - 0.05 * lung + 0.05 * nip, weight: 1, wide: 0.5, head: { tilt: k1(F, [[0, -0.08], [738, 0.03, 4], [747, -0.1, 4], [783, 0.0, 6], [955, -0.08, 1]]), dx: -0.05 } }) }; };
/** he squeezes the long lever under the lock, the serpentine drops the match on the pan */
export const LEVER = 0.36, squeezeAt = (F: number) => 0.25 * ramp(F, 998, 1006) + 0.75 * ramp(F, 1010, 1014), pullAt = (F: number) => ramp(F, 1011, 1016);

// ------------------------------------------------------------------ the end: the nest takes off from his hat, and up comes another piece of the roof
export const LEAVE = 1774;
const sniperEnd = (F: number): On => { const o = sniper(F - END), end = add(AT.sniper, [-0.51, 1.31, 0.24]), low = add(AT.sniper, [-0.42, 0.74, 0.3]);
  const handR = k3(F, [[0, low], [1801, add(end, [0.0, 0.1, 0.02]), 9], [1811, end, 6], [1821, add(end, [0, 0.06, 0]), 4], [1826, end, 5]]), tug = hump(F, LEAVE + 8, 12), face = faceAt(F, [[0, flat], [LEAVE + 3, FACE.doubt as Face], [LEAVE + 18, FACE.awe as Face], [LEAVE + 31, sly]], [1765]);
  return { ...o, nest: F < LEAVE + 46, hatUp: 0.1 * (1 - ramp(F, LEAVE + 20, LEAVE + 28)) + 0.22 * tug, pose: { ...o.pose, handR: D(handR), face, head: { ...o.pose.head, tilt: k1(F, [[0, 0.02], [LEAVE + 3, -0.1, 5], [LEAVE + 20, 0.1, 6], [1806, 0.1, 4]]) } } }; };
const mateEnd = (F: number): On => { const G = F - END, o = mate(G), p = AT.mate, g = 0.35, on = ramp(F, 1738, 1746) * (1 - ramp(F, 1796, 1808)), hop = 0.2 * [1744, 1760, 1776].reduce((m, f) => m + hump(F, f, 13), 0), up = (s: number): P3 => near(p, g, s * 0.44, 1.5 + hop + 0.07 * Math.sin(F * 0.8 + s), 0.18), L = (h: number[]) => h.map((v) => v * K) as P3;
  if (F > 1812) return o; const b = body({ at: p, turn: g, heading: 0.35, hop, face: faceAt(F, [[0, FACE.laugh as Face], [1800, flat]], [1803]), handR: mix3(L(o.pose.handR), up(1), on) as P3, handL: mix3(L(o.pose.handL), up(-1), on) as P3, drop: 0.02, weight: -1, lean: [0, 0.03], head: { tilt: 0.12 * on * Math.sin(F * 0.4) } }); return { ...o, hatUp: 0.8 * [1745, 1761, 1777].reduce((m, f) => m + hump(F, f, 14), 0), pose: { ...b, footR: hop ? b.footR : o.pose.footR, footL: hop ? b.footL : o.pose.footL } }; };
export const actorsAt = (F: number): On[] => F >= HOME ? [sniperEnd(F), mateEnd(F), ...chase3(F).slice(1)] : F >= CUT.chase ? [aimer(F), ...chase3(F)] : F >= CUT.fire ? [aimer(F), mate2(F), ...town2(F)] : F >= CUT.roof ? [caster(F), mate(F), general(F), helper(F, "gunner", 3), helper(F, "pike", 6)] : [sniper(F), mate(F), general(F), helper(F, "gunner", 3), helper(F, "pike", 6)];
/** real position of a hand (metres), after the arm has been solved */
export const handW = (a: On, s: "R" | "L"): P3 => { const j = solvePose(a.pose, new THREE.Vector3(0, 0, 1)), h = s === "R" ? j.handR : j.handL; return [h.x * K, h.y * K, h.z * K]; };
export const headW = (a: On): P3 => { const h = solvePose(a.pose, new THREE.Vector3(0, 0, 1)).head; return [h.x * K, h.y * K, h.z * K]; };
export const wantW = (a: On, s: "R" | "L"): P3 => { const h = s === "R" ? a.pose.handR : a.pose.handL; return [h[0] * K, h[1] * K, h[2] * K]; };
export { clamp, BELL, S };

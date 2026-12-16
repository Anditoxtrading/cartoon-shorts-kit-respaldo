// Tirador sordo · ACTING of block 2 (f452-1029): he casts the ball on the ridge of the nave, the bang, the nap of his companion, the general at his door.
// Pure functions of the frame, in metres. Comments inside code lines are /* */ only.
import * as THREE from "three";
import type { Face } from "../../kit/character/skeleton";
import { mix, mix3, ramp } from "../../kit/character/motion";
import { FACE, walker } from "../piel_azotada/play";
import { D, add, at, body, faceAt, hump, k1, k3, near, type On } from "./act";
import { GENERAL, GUNNER, MATE, PIKE, SNIPER } from "./cast";
import { AT, BOOM, CAMP, CREW, CUT, DOOR, GUARD, RIDGE, ROOFMAN, STAND, TOUCH, type P3 } from "./layout";
const flat = FACE.flat as Face, proud = FACE.proud as Face, sly = FACE.sly as Face, effort = FACE.effort as Face, awe = FACE.awe as Face, fear = FACE.fear as Face, doubt = FACE.doubt as Face, shh = FACE.shh as Face, love = FACE.love as Face;
const PI = Math.PI, up3 = (p: P3, y: number): P3 => [p[0], p[1] + y, p[2]];

// ------------------------------------------------------------------ shot 5: scrape, melt, cast. Offsets from RIDGE: x (minus = towards the lens), y, z (plus = right of the screen)
const R = (x: number, y: number, z: number): P3 => [RIDGE[0] + x, RIDGE[1] + y, RIDGE[2] + z];
export const FIRE = R(0.03, 0, 0.2), BLADE = 0.3, BOWL = 0.33, TOSS = { f0: 535, f1: 542 };
/** tip of the knife and where it points */
export const knifeAt = (F: number): { tip: P3; d: THREE.Vector3; hand: P3 } => {
  const tip = k3(F, [[0, R(0.04, 0.02, -0.36)], [454, R(0.04, 0.02, -0.08), 6], [461, R(0.04, 0.02, -0.36), 3], [464, R(0.04, 0.02, -0.08), 6], [471, R(0.04, 0.02, -0.36), 3], [474, R(0.04, 0.02, -0.06), 6], [481, R(0.02, 0.36, 0.1), 5], [488, R(0.02, 0.2, -0.3), 4], [493, R(0.02, -0.05, -0.36), 2]]);
  const back = 0.06 * (hump(F, 460, 4) + hump(F, 470, 4)), p: P3 = [tip[0], tip[1] + back, tip[2]], a = k1(F, [[0, -0.86], [481, -0.1, 4], [488, -1.4, 5]]), d = new THREE.Vector3(0.0, Math.sin(a), Math.cos(a));
  return { tip: p, d, hand: [p[0] - d.x * BLADE, p[1] - d.y * BLADE, p[2] - d.z * BLADE] }; };
/** centre of the bowl of the ladle */
export const bowlAt = (F: number): P3 => { const b = k3(F, [[0, R(0.03, 0.31, 0.2)], [516, R(-0.01, 0.46, -0.04), 6], [526, R(-0.07, 0.42, -0.14), 6], [532, R(-0.07, 0.35, -0.14), 2], [534, R(-0.07, 0.46, -0.14), 2], [539, R(0.0, 0.38, 0.04), 8]]), j = F > 493 && F < 516 ? 0.008 * Math.sin(F * 1.3) : 0; return [b[0], b[1] + j, b[2]]; };
export const palm = (F: number) => k3(F, [[0, knifeAt(515).hand], [516, R(0.06, 0.3, -0.34), 7], [534, R(0.0, 0.58, -0.35), 6], [541, R(0.0, 0.5, -0.35), 3], [545, R(0.0, 0.57, -0.33), 2], [550, R(0.02, 0.66, -0.3), 6]]);
const scrapeHand = (F: number) => (F < 516 ? knifeAt(F).hand : palm(F));
/** the lead: curl (scale, place) and melt (radius, height, place, glow) */
export const leadAt = (F: number) => {
  const size = k1(F, [[0, 0.25], [454, 0.55, 6], [464, 0.8, 6], [474, 1.05, 6], [494, 0, 18]]), t = ramp(F, 482, 489), k = knifeAt(Math.min(F, 482)).tip, b = bowlAt(F), rest: P3 = [k[0], k[1] + 0.075 * size, k[2] + 0.06], into = up3(b, 0.035 * size), c = mix3(rest, into, t) as P3; c[1] += 0.2 * Math.sin(PI * t);
  const pool = ramp(F, 495, 513), round = ramp(F, 522, 532), fat = ramp(F, 536, 541) * 0.6 + 0.4 * ramp(F, 543, 546), r = mix(0.083 * pool, 0.07, round) + 0.04 * fat, h = mix(0.016 * pool, 0.07, round) + 0.04 * fat, u = Math.min(1, Math.max(0, (F - TOSS.f0) / (TOSS.f1 - TOSS.f0)));
  const inBowl = up3(b, mix(-0.028, 0.035, round)), hand = palm(F), hot = 0.16 * hump(F, 544, 7), q = F > 541 && F < 544 ? 0.22 : 0, inHand: P3 = [hand[0] - 0.02, hand[1] + 0.03 + h * (1 - q) + hot, hand[2] + 0.01], p: P3 = F < TOSS.f0 ? inBowl : F >= TOSS.f1 ? inHand : [mix(R(-0.07, 0, 0)[0], inHand[0], u) - 0.27 * Math.sin(PI * u), mix(RIDGE[1] + 0.52, inHand[1], u) + 1.25 * u * (1 - u), mix(RIDGE[2] - 0.14, inHand[2], u) + 0.01 * Math.sin(PI * u)];
  return { curl: { on: F >= CUT.roof && size > 0.03, size, p: c, spin: 1.4 * ramp(F, 454, 482) + 3 * t }, melt: { on: pool > 0.02, r: r * (1 + 0.5 * q), h: h * (1 - q), p, glow: 0.9 * pool * (1 - ramp(F, 530, 558)) } }; };
export const caster = (F: number): On => {
  const p = ROOFMAN, b = bowlAt(F), handL: P3 = [b[0], b[1], b[2] + BOWL], work = 1 - ramp(F, 515, 522), tug = hump(F, 455, 6) + hump(F, 465, 6) + hump(F, 475, 6);
  const face = faceAt(F, [[0, effort], [482, sly], [490, awe], [503, love], [518, shh], [533, awe], [542, fear], [551, proud]], [499, 548]);
  return { id: "sniper", who: SNIPER, piv: D(p), hatUp: 0.09 + 0.1 * hump(F, 536, 9), hatTilt: 0, noGround: true, pose: body({ at: p, turn: -PI / 2, face, handR: scrapeHand(F), handL, drop: 0.42 + 0.05 * tug - 0.1 * ramp(F, 546, 554), wide: 0.8, weight: 1, lean: [mix(-0.12, -0.34, work) + 0.04 * tug, 0.05 * tug], elbowR: [0.3, -0.2, -1], elbowL: [0.3, -0.2, 1], head: { tilt: k1(F, [[0, -0.12], [482, 0.08, 5], [495, -0.06, 6], [520, 0, 5], [551, 0.1, 5]]) } }) }; };

// ------------------------------------------------------------------ the companion after f560: jumps with the bang, later falls asleep on his feet
export const mate2 = (F: number): On => {
  const p = add(AT.mate, [0.2, 0, 0]), g = 0.4, up = ramp(F, 682, 690) * (1 - ramp(F, 704, 713)), hop = 0.34 * hump(F, 685, 14) + 0.1 * hump(F, 700, 8), z = ramp(F, 722, 738), nod = z * (0.5 + 0.5 * Math.sin((F - 732) * 0.11));
  const rest = (s: number): P3 => near(p, g, s * mix(0.27, 0.13, z), mix(0.8, 0.86, z), mix(0.12, 0.26, z)), fly = (s: number): P3 => near(p, g, s * 0.42, 1.5, 0.16);
  return { id: "mate", who: MATE, piv: D(p), hatUp: 0.75 * hump(F, 686, 18), hatTilt: 0.14 * z, pose: body({ at: p, turn: g, heading: 0.35, hop, face: faceAt(F, [[0, flat], [684, fear], [706, doubt], [716, flat], [728, FACE.sleep as Face]], [712, 720, 725]), handR: up3(mix3(rest(1), fly(1), up) as P3, hop), handL: up3(mix3(rest(-1), fly(-1), up) as P3, hop), drop: 0.02 + 0.1 * hump(F, 698, 9) + 0.08 * z + 0.05 * nod, weight: -1, lean: [-0.05 * z, 0.03 + 0.06 * z], head: { tilt: -0.2 * z - 0.07 * nod + 0.08 * hump(F, 686, 12) } }) }; };

// ------------------------------------------------------------------ shot 6: the gun crew
/** where the match is: high, then on the touch hole */
const matchTip = (F: number): P3 => { const u = 1 - ramp(F, 587, 594) + 0.8 * ramp(F, BOOM, BOOM + 5); return [TOUCH[0] + 0.2 * u, TOUCH[1] + 0.02 + 0.42 * u, TOUCH[2] + 0.05 * u]; };
export const LIN = 1.76;
export const linstockAt = (F: number): { o: P3; d: THREE.Vector3; hand: P3 } => { const h = 0.46 * hump(F, BOOM + 1, 17), hand = up3(near(CREW.gunner, -0.5, 0.36, 1.0, 0.16), h), t = up3(matchTip(F), h), d = new THREE.Vector3(t[0] - hand[0], t[1] - hand[1], t[2] - hand[2]).normalize(); return { o: [t[0] - d.x * LIN, t[1] - d.y * LIN, t[2] - d.z * LIN], d, hand }; };
const gunner2 = (F: number): On => { const p = CREW.gunner, g = -0.5, hop = 0.46 * hump(F, BOOM + 1, 17), ear = ramp(F, 586, 592); return { id: "gunner", who: GUNNER, piv: D(p), hatUp: 1.2 * hump(F, BOOM + 2, 22), hatTilt: 0, pose: body({ at: p, turn: g, hop, face: faceAt(F, [[0, flat], [576, doubt], [588, effort], [BOOM, awe]], [569]), handR: linstockAt(F).hand, handL: up3(mix3(near(p, g, -0.26, 0.8, 0.14), near(p, g, -0.25, 1.38, 0.2), ear) as P3, hop), drop: 0.03 + 0.1 * ear, weight: -1, lean: [0.06 * ear, 0], head: { tilt: 0.12 * ear } }) }; };
/** anybody who jumps when the bang gets to him (frame f) */
const jumper = (F: number, id: string, who: On["who"], p: P3, g: number, f: number, s: number, pole = false): On => {
  const hop = (pole ? 0.26 : 1) * (0.95 * hump(F, f, 19) + 0.4 * hump(F, f + 20, 12)), a = ramp(F, f - 4, f + 8) * (1 - ramp(F, f + 34, f + 42)), rest = (k: number): P3 => near(p, g, k * 0.27, 0.8, 0.14), fly = (k: number): P3 => near(p, g, k * 0.4, 1.56, 0.14), hold = near(p, g, -s * 0.34, 0.95, 0.2), hand = (k: number): P3 => (pole && k === -s ? hold : up3(mix3(rest(k), fly(k), a) as P3, hop));
  return { id, who, piv: D(p), hatUp: 1.7 * hump(F, f + 1, 24), hatTilt: 0.2 * a * s, pose: body({ at: p, turn: g, hop, face: at(F, [[0, awe], [f, fear]]), handR: hand(1), handL: hand(-1), drop: 0.02 + 0.12 * hump(F, f - 3, 5) + 0.14 * hump(F, f + 16, 8), weight: s, head: { tilt: 0.06 * s } }) }; };
export const general2 = (F: number): On => {
  const p = CREW.general, g = k1(F, [[0, 0.35], [574, 0.15, 5], [588, 0.55, 4]]), hop = 0.5 * hump(F, BOOM + 1, 17), l = k3(F, [[0, near(p, 0.35, -0.4, 1.1, 0.24)], [573, near(p, 0.15, -0.46, 1.54, 0.16), 6], [584, near(p, 0.15, -0.46, 1.6, 0.14), 3], [588, near(p, 0.5, -0.5, 1.02, 0.3), 4]]);
  return { id: "general", who: GENERAL, piv: D(p), hatUp: 0.08 + 1.1 * hump(F, BOOM + 2, 22), hatTilt: 0.1 * ramp(F, BOOM + 8, BOOM + 14), pose: body({ at: p, turn: g, heading: 0.3, hop, face: faceAt(F, [[0, sly], [573, FACE.angry as Face], [588, FACE.wild as Face], [BOOM + 1, awe]], [566]), handR: up3(near(p, g, 0.27, 0.82, 0.12), hop), handL: up3(l, hop), drop: 0.02 + 0.08 * hump(F, 587, 7), weight: 1, lean: [0.04 * ramp(F, 588, 592), 0], head: { tilt: k1(F, [[0, 0.04], [573, -0.08, 5], [588, 0.08, 4]]) } }) }; };

// ------------------------------------------------------------------ shot 8: out of the house, very proud; the helmet slides over his eyes; he takes it off
const stepY = (z: number) => 0.045 + 0.115 * ramp(z, DOOR.z - 0.95, DOOR.z - 0.72);
export const WALK = { f0: 828, f1: 864, from: DOOR.z + 0.78 };
export const GRASP = near(STAND, PI, 0.35, 1.5, 0.16);
export const general3 = (F: number): On => {
  const w = walker(F, [STAND[0], WALK.from], [STAND[0], STAND[2]], WALK.f0, WALK.f1, 0, 0.42), z = w.at[1], y = stepY(z), p: P3 = [STAND[0], y, z], g = PI + k1(F, [[0, 0], [866, 0.22, 8], [884, -0.16, 8], [906, 0, 6]]), moving = F > WALK.f0 && F < WALK.f1, sw = moving ? Math.sin((F - WALK.f0) * 0.52) : 0;
  const tall = ramp(F, 878, 886) * (1 - ramp(F, 905, 910)), peek = ramp(F, 906, 911) * (1 - ramp(F, 930, 936)) + 0.6 * ramp(F, 946, 952), slip = ramp(F, 913, 917) * (1 - ramp(F, 937, 943));
  const walkR = near(p, g, 0.38, 0.82, 0.14 + 0.16 * sw), walkL = near(p, g, -0.38, 0.82, 0.14 - 0.16 * sw);
  const handR = k3(F, [[0, walkR], [864, near(p, g, 0.42, 0.86, 0.06), 6], [925, GRASP, 5], [932, add(GRASP, [0.05, 0.2, -0.04]), 4], [936, near(p, PI, 0.62, 1.48, 0.24), 4], [940, near(p, PI, 0.5, 1.12, 0.24), 6]]);
  const handL = k3(F, [[0, walkL], [864, near(p, g, -0.42, 0.86, 0.08), 6], [878, near(p, g, -0.06, 1.12, 0.42), 5], [906, near(p, PI, -0.34, 1.45, 0.42), 5], [917, near(p, PI, -0.5, 1.1, 0.26), 4], [928, near(p, PI, -0.4, 0.86, 0.12), 6], [944, near(p, PI, -0.31, 1.47, 0.42), 6]]);
  const face = faceAt(F, [[0, proud], [852, sly], [878, proud], [906, sly], [915, doubt], [936, awe], [946, sly]], [845, 872, 942]);
  const o: On = { id: "general", who: GENERAL, piv: D(p), hatUp: 0.1 - 0.36 * slip, hatTilt: 0.06 * slip, hatOut: 0.34 * slip + 0.3 * ramp(F, 931, 935) * (1 - slip), hatGrow: 1 + 0.2 * slip, hold: F >= 932 ? { grasp: GRASP, k: ramp(F, 938, 946), off: [0.0, -0.3, -0.16] } : undefined, pose: body({ at: p, turn: g, face, handR, handL, drop: 0.03 - w.bob * 0.6 - 0.05 * tall + 0.006 * Math.sin(F * 0.09), weight: moving ? 0.8 * Math.cos((F - WALK.f0) * 0.52) : 0.8, lean: [0.03 * sw, 0.05 * tall - 0.12 * peek], head: { tilt: k1(F, [[0, 0], [866, 0.07, 6], [884, -0.08, 6], [906, 0.04, 5], [915, -0.1, 4], [936, 0.06, 5]]) } }) };
  { const q = walker(Math.min(WALK.f1 - 0.01, Math.max(WALK.f0 + 0.01, F)), [STAND[0], WALK.from], [STAND[0], STAND[2]], WALK.f0, WALK.f1, 0, 0.42); const ft = (q: P3): P3 => [2 * STAND[0] - q[0], stepY(q[2]) + q[1], q[2] - 0.08]; o.pose.footR = { ...o.pose.footR, p: D(ft(q.feet![0])) }; o.pose.footL = { ...o.pose.footL, p: D(ft(q.feet![1])) }; } return o; };
/** leaf of the door: 0 shut, 1 open */
export const doorAt = (F: number) => ramp(F, 817, 831) + 0.05 * hump(F, 831, 9);
export const guard = (F: number, id: "gunner" | "pike"): On => { const p = GUARD[id], s = id === "gunner" ? 1 : -1, g = PI - s * 0.25, sal = ramp(F, 822, 827) * (1 - ramp(F, 850, 858)), hop = 0.05 * hump(F, 822, 6); return { id, who: id === "gunner" ? GUNNER : PIKE, piv: D(p), hatUp: 0.1 * hump(F, 823, 7), hatTilt: 0, pose: body({ at: p, turn: g, hop, face: faceAt(F, [[0, flat], [819, awe], [836, flat], [915, doubt], [935, flat]], [806, 858, 903]), handR: s > 0 ? (mix3(near(p, g, 0.26, 0.8, 0.14), near(p, g, 0.43, 1.5, 0.22), sal) as P3) : near(p, g, 0.34, 0.95, 0.2), handL: s > 0 ? near(p, g, -0.34, 0.95, 0.2) : (mix3(near(p, g, -0.26, 0.8, 0.14), near(p, g, -0.43, 1.5, 0.22), sal) as P3), drop: 0.03 - 0.03 * sal + 0.006 * Math.sin(F * 0.085 + s), weight: s, head: { tilt: 0.04 * s } }) }; };
/** foot of the two long poles and where they point */
export const poles2 = (F: number): Record<"gunner" | "pike", { o: P3; d: THREE.Vector3 }> => {
  const u = new THREE.Vector3(0, 1, 0); if (F < CUT.street) { const l = linstockAt(F), q = near(CREW.pike, 0.2, -0.34, 0, 0.2); return { gunner: { o: l.o, d: l.d }, pike: { o: [q[0], 0.045, q[2]], d: u } }; }
  const f = (id: "gunner" | "pike"): P3 => { const s = id === "gunner" ? 1 : -1, q = near(GUARD[id], PI - s * 0.25, -s * 0.34, 0, 0.2); return [q[0], 0.045, q[2]]; }; return { gunner: { o: f("gunner"), d: u }, pike: { o: f("pike"), d: u } }; };
export const town2 = (F: number): On[] => F < CUT.street ? [general2(F), gunner2(F), jumper(F, "pike", PIKE, CREW.pike, 0.2, 612, 1, true), ...CAMP.map(([p, f], i) => jumper(F, `camp${i}`, i % 2 ? PIKE : GUNNER, p, i % 2 ? 0.35 : -0.3, f, i % 2 ? 1 : -1))] : [general3(F), guard(F, "gunner"), guard(F, "pike")];
/** pigeons and nest: when each thing happens */
export const NEST = { A: 738, B: 747, twigs: [757, 761, 765, 768, 771, 774, 777], egg: 784 };

// Aceite de sapo · THE PLAY: who is on at every frame and what each one does. Pure functions of the frame. Places in METRES, hands from the hips
// in D as [right, up, front]. Comments inside code lines are /* */ only.
import * as THREE from "three";
import { local, solvePose, type Pose3, type V3, type Face } from "../../kit/character/skeleton";
import { clamp, ramp, mix, blinkAt } from "../../kit/character/motion";
import { CLERK, COOK, FARMER, FOXY, GRANNY, KID, LADY, MONK, SAMURAI, SELLER, type Member } from "./cast";
import { BOX, CROWD, CROWD2, CUT, D_SCALE, EDGE, END, m2D, SAM_EVE, SAM_STAGE, SELLER_AT, SELLER_EVE, STAGE, TABLE, TOAST, X, type P3 } from "./layout";
import { placeAt } from "./shots";
import type { HatKind, HatMove } from "./hats";

// ------------------------------------------------------------------ helpers (same maths as video 02)
const dl = (turn: number, r: number, u: number, f: number): V3 => local([0, 0, 0], turn, r, u, f);
export type Stance = { at: [number, number]; y?: number; turn: number; weight?: 1 | -1; open?: number; hipY?: number; lean?: [number, number]; bend?: [number, number]; head?: Pose3["head"]; handR: V3; handL: V3; elbowR?: V3; elbowL?: V3; face: Face };
export function stance(o: Stance): Pose3 {
  const g = o.turn, w = o.weight ?? 1, y = o.y ?? 0, ax = m2D(o.at[0]), az = m2D(o.at[1]), c = local([ax, y + (o.hipY ?? 1.14), az], g, 0.1 * w, 0, 0), floor: V3 = [ax, y + 0.034, az];
  const support = { p: local(floor, g, 0.3 * w, 0, 0), heading: g - 0.6 * w }, free = { p: local(floor, g, -(0.36 + (o.open ?? 0)) * w, 0, 0.22), heading: g + 0.55 * w, toe: 0 };
  const kA = dl(g, 0.9 * w, 0, 0.45), kB = dl(g, -0.25 * w, 0, 1);
  return { hips: c, turn: g, lean: o.lean, bend: o.bend, head: o.head, footR: w > 0 ? support : free, footL: w > 0 ? free : support, kneePoleR: w > 0 ? kA : kB, kneePoleL: w > 0 ? kB : kA,
    handR: local(c, g, ...o.handR), handL: local(c, g, ...o.handL), elbowPoleR: o.elbowR, elbowPoleL: o.elbowL, face: o.face };
}
/** last value whose frame has come (faces snap in 1 f) */
export const at = <T,>(F: number, ks: [number, T][]): T => { let v = ks[0][1]; for (const [f, x] of ks) if (F >= f) v = x; return v; };
/** moves that START at the key frame and land d frames later (default 5), then hold */
export const kf = (F: number, ks: [number, number[], number?][]): number[] => { let v = ks[0][1]; for (let i = 1; i < ks.length; i++) { const [f, x, d = 5] = ks[i]; if (F <= f) break; const k = ramp(F, f, f + d); v = v.map((a, j) => mix(a, x[j], k)); } return v; };
export const k3 = (F: number, ks: [number, number[], number?][]) => kf(F, ks) as V3;
export const k2 = (F: number, ks: [number, number[], number?][]) => kf(F, ks) as [number, number];
export const k1 = (F: number, ks: [number, number, number?][]) => kf(F, ks.map(([f, x, d]) => [f, [x], d]))[0];
const F0 = (o: Partial<Face> & Pick<Face, "eyes" | "mouth">): Face => ({ brows: { ang: 0, height: 0.05 }, eyesY: 0.02, ...o });
export const FACE = {
  sly: F0({ eyes: "moon", lid: 0.5, mouth: "smirk" }), laugh: F0({ eyes: "arc", mouth: "laugh", mouthOpen: 1, brows: { ang: 0.2, height: 0.05 } }), happy: F0({ eyes: "arc", mouth: "smile", mouthScale: 1.5, brows: { ang: 0.14, height: 0.08 } }),
  awe: F0({ eyes: "O", mouth: "o", mouthScale: 1.5, mouthOpen: 1.3, brows: { ang: 0.15, height: 0.12 }, eyesY: 0 }), fear: F0({ eyes: "O", mouth: "wavy", brows: { ang: 0.36, height: 0.1 }, eyesY: -0.01 }),
  angry: F0({ eyes: "moon", lid: 0.62, mouth: "wavy", mouthScale: 1.1, brows: { ang: -0.5, height: -0.01 } }), doubt: F0({ eyes: "moon", lid: 0.42, mouth: "wavy", mouthScale: 0.8, brows: { ang: -0.22, height: 0.03 } }),
  guilty: F0({ eyes: "moon", lid: 0.95, mouth: "wavy", mouthScale: 0.9, brows: { ang: 0.42, height: 0.1 } }), shh: F0({ eyes: "moon", lid: 0.8, mouth: "o", mouthScale: 0.7, mouthOpen: 0.5, brows: { ang: 0.3, height: 0.1 } }),
  greedy: F0({ eyes: "O", mouth: "teeth", mouthScale: 1.2, brows: { ang: -0.2, height: 0.09 } }), chew: F0({ eyes: "arc", mouth: "wavy", mouthScale: 1.0, brows: { ang: 0.1, height: 0.06 } }), effort: F0({ eyes: "chevron", mouth: "teeth", mouthScale: 1.1, brows: { ang: -0.45, height: 0.0 } }),
  sad: F0({ eyes: "moon", lid: 0.7, mouth: "wavy", mouthScale: 0.9, brows: { ang: 0.5, height: 0.06 } }), cry: F0({ eyes: "arc", mouth: "laugh", mouthOpen: 0.7, mouthScale: 1.1, brows: { ang: 0.5, height: 0.08 } }), sleep: F0({ eyes: "line", mouth: "o", mouthScale: 0.7, mouthOpen: 0.5, brows: { ang: 0.2, height: 0.02 } }),
  wild: F0({ eyes: "O", mouth: "laugh", mouthOpen: 1.1, mouthScale: 1.25, brows: { ang: -0.15, height: 0.12 }, eyesY: 0 }), proud: F0({ eyes: "line", mouth: "smirk", mouthScale: 1.2, brows: { ang: -0.1, height: 0.08 } }), flat: F0({ eyes: "moon", lid: 0.5, mouth: "line" }), love: F0({ eyes: "O", mouth: "smile", mouthScale: 1.7, brows: { ang: 0.3, height: 0.12 } }),
} satisfies Record<string, Face>;

/** piv = the point on the floor that scaled people grow from (D) */
export type On = { id: string; who: Member; pose: Pose3; hat?: HatMove; /** another hat than the one of the cast */ hatKind?: HatKind; /** whole body falling: turn round z from the feet (rad) */ roll?: number; w: number; k: number; piv: V3 };
const A = (who: Member, pose: Pose3, at: [number, number], o: { y?: number; hat?: HatMove } = {}): On => ({ id: who.id, who, pose, hat: o.hat, w: (who.style.width ?? 1) * (who.k ?? 1), k: who.k ?? 1, piv: [m2D(at[0]), o.y ?? 0, m2D(at[1])] });
/** a point of the pose (D) → metres in the world, and back */
export const toW = (a: Pick<On, "k" | "piv" | "roll">, p: THREE.Vector3 | V3): P3 => { const q0 = Array.isArray(p) ? p : [p.x, p.y, p.z], r = a.roll ?? 0, dx = q0[0] - a.piv[0], dy = q0[1] - a.piv[1], q = r ? [a.piv[0] + dx * Math.cos(r) - dy * Math.sin(r), a.piv[1] + dx * Math.sin(r) + dy * Math.cos(r), q0[2]] : q0; return [0, 1, 2].map((i) => (a.piv[i] + (q[i] - a.piv[i]) * a.k) * D_SCALE) as P3; };
const toL = (a: Pick<On, "k" | "piv">, w: number[]): V3 => [0, 1, 2].map((i) => a.piv[i] + (m2D(w[i]) - a.piv[i]) / a.k) as V3;
const Z1 = new THREE.Vector3(0, 0, 1);
export const handW = (a: On, side: "R" | "L"): P3 => { const r = a.pose.rubber?.[side]; return toW(a, r?.length ? r[r.length - 1] : side === "R" ? solvePose(a.pose, Z1).handR : solvePose(a.pose, Z1).handL); };
export const headW = (a: On): P3 => toW(a, solvePose(a.pose, Z1).head);
/** puts a hand on a point of the world; beyond the arm it stretches like rubber */
const reach = (a: On, side: "R" | "L", w: number[], sag = 0.12): On => {
  const t = toL(a, w), j = solvePose(a.pose, Z1), s = side === "R" ? j.shoulderR : j.shoulderL, d = s.distanceTo(new THREE.Vector3(...t));
  a.pose = { ...a.pose, [side === "R" ? "handR" : "handL"]: t };
  if (d > 1.09) { const k = clamp((d - 1.09) / 0.3), m: V3 = [mix(s.x, t[0], 0.5), mix(s.y, t[1], 0.5) - sag * k, mix(s.z, t[2], 0.5) + 0.1 * k]; a.pose.rubber = { ...a.pose.rubber, [side]: [m, t], r: 1.05 }; }
  return a; };
/** same, easing from the hand of the stance: q = 0 rest … 1 on the point */
const reachK = (a: On, side: "R" | "L", w: number[], q: number, sag = 0.12): On => { if (q <= 0) return a; const h = handW(a, side); return reach(a, side, [0, 1, 2].map((i) => mix(h[i], w[i], q)), sag); };
const blink = (F: number, f: Face, when: number[]): Face => ({ ...f, blink: blinkAt(F, when) });
const breathe = (F: number, p = 0) => 0.012 * Math.sin(F * 0.13 + p);

const PI = Math.PI, FLOOR = m2D(STAGE.h), B0 = X.blade, T0 = X.toast;
export const lerp3 = (a: number[], b: number[], k: number): P3 => [0, 1, 2].map((i) => mix(a[i], b[i], k)) as P3;
const plus = (a: number[], b: number[], k = 1): P3 => [0, 1, 2].map((i) => a[i] + b[i] * k) as P3;
const unit = (a: number[]): P3 => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
/** a bump that goes and comes back: 0 → a → 0 in d frames */
const hump = (F: number, f: number, d: number, a = 1) => (F <= f || F >= f + d ? 0 : a * Math.sin((PI * (F - f)) / d));
const K3 = (F: number, ks: [number, number[], number?][]): P3 => kf(F, ks) as P3;
type W2 = { at: [number, number]; y?: number; turn?: number; weight?: 1 | -1; open?: number; hipY?: number; lean?: [number, number]; bend?: [number, number]; tilt?: number; look?: number; face: Face; R: number[]; L: number[]; hat?: HatMove; hatKind?: HatKind; roll?: number; sag?: number; elbowR?: V3; elbowL?: V3 };
/** a standing person whose two hands are points of the world (metres); y = its floor (metres) */
const man = (F: number, who: Member, o: W2, p = 0): On => { const y = m2D(o.y ?? 0), a = A(who, stance({ at: o.at, y, turn: o.turn ?? 0, weight: o.weight ?? -1, open: o.open ?? 0.08, hipY: (o.hipY ?? 1.13) + breathe(F, p), lean: o.lean ?? [0, 0.02], bend: o.bend, head: { tilt: o.tilt ?? 0, turn: o.look }, handR: [0.5, 0.2, 0.2], handL: [-0.5, 0.2, 0.2], elbowR: o.elbowR, elbowL: o.elbowL, face: o.face }), o.at, { y, hat: o.hat }); a.hatKind = o.hatKind; a.roll = o.roll; return reach(reach(a, "L", o.L, o.sag), "R", o.R, o.sag); };

// ------------------------------------------------------------------ the crowd (two places: the approved one until f237 and from f1787; CROWD2 in between)
const PEOPLE: Member[] = [LADY, FARMER, SAMURAI, MONK, COOK, CLERK, GRANNY, FOXY, KID];
const FACES: Face[] = [FACE.fear, FACE.awe, FACE.doubt, FACE.fear, FACE.awe, FACE.awe, FACE.fear, FACE.wild, FACE.awe];
const HANDS: [V3, V3][] = [[[0.62, 1.15, 0.4], [-0.62, 1.2, 0.4]], [[0.5, 0.2, 0.3], [-0.62, 1.2, 0.5]], [[0.3, 0.5, 0.45], [-0.3, 0.46, 0.5]], [[0.16, 0.95, 0.55], [-0.16, 0.95, 0.55]], [[0.35, 1.25, 0.6], [-0.5, 0.3, 0.3]], [[0.5, 0.3, 0.2], [-0.2, 1.0, 0.6]], [[0.6, 1.1, 0.4], [-0.6, 1.1, 0.4]], [[0.6, 1.5, 0.3], [-0.6, 1.5, 0.3]], [[0.5, 1.3, 0.4], [-0.5, 1.3, 0.4]]];
const UP: [V3, V3] = [[0.62, 1.75, 0.25], [-0.62, 1.75, 0.25]], CHEEKS: [V3, V3] = [[0.36, 1.2, 0.45], [-0.36, 1.2, 0.45]], LOW: [V3, V3] = [[0.5, 0.15, 0.2], [-0.5, 0.15, 0.2]], THROW: [V3, V3] = [[0.5, 1.5, 0.6], [-0.5, 0.5, 0.4]];
const blendH = (a: [V3, V3], b: [V3, V3], k: number): [V3, V3] => [a[0].map((v, i) => mix(v, b[0][i], k)) as V3, a[1].map((v, i) => mix(v, b[1][i], k)) as V3];
/** what the crowd feels at every moment */
const mood = (F: number, i: number): [Face, [V3, V3]] => { const d = i * 2, rest = HANDS[i], w = (f: number, n = 8) => ramp(F, f + d, f + d + n);
  if (F < 238) return [at(F, [[0, FACES[i]], [62 + d, FACE.awe], [134 + d, FACE.doubt], [205, i % 2 ? FACE.happy : FACE.doubt]]), blendH(blendH(rest, UP, 0.8 * w(50) * (1 - w(76))), LOW, w(120, 12))];
  if (F < CUT.paper) return [at(F, [[238, FACE.laugh], [300 + d, FACE.happy], [352, FACE.awe], [CUT.tap, FACE.doubt], [416 + d, FACE.awe]]), blendH(LOW, rest, F < 300 ? 0.5 : 0.3)];
  if (F < CUT.snow) return [at(F, [[644, FACE.doubt], [672 + d, FACE.awe], [746 + d, FACE.happy], [766 + d, FACE.awe], [782 + d, FACE.love]]), blendH(blendH(LOW, rest, 0.5), CHEEKS, 0.8 * w(746))];
  if (F < CUT.hush) return [i % 3 === 1 ? FACE.laugh : FACE.happy, blendH(UP, rest, 0.18 + 0.16 * Math.sin(F * 0.42 + i * 1.7))];
  if (F < CUT.salve) return [at(F, [[910, FACE.awe], [930 + d, FACE.fear], [1024 + d, FACE.awe], [1060 + d, FACE.fear]]), blendH(LOW, CHEEKS, w(918, 12))];
  if (F < 1249) return [at(F, [[1132, FACE.fear], [1160 + d, FACE.doubt], [1214 + d, FACE.awe], [1228 + d, FACE.love]]), blendH(CHEEKS, LOW, 0.7 * w(1150, 14))];
  if (F < CUT.blade) { const s = Math.max(0, Math.sin((F - 1249) * 0.45 + i * 1.3)) * (1 - 0.8 * ramp(F, 1294, 1318)); return [at(F, [[1249, FACE.love], [1262 + d, FACE.laugh], [1330 + d, FACE.doubt]]), blendH(blendH(blendH(CHEEKS, LOW, 0.7), LOW, ramp(F, 1249, 1258)), THROW, s * ramp(F, 1249, 1256))]; }
  if (F < CUT.buy) return [at(F, [[CUT.eve, FACE.doubt], [1704 + d, FACE.fear], [1720 + d, FACE.awe], [1750 + d, FACE.laugh]]), blendH(blendH(LOW, rest, 0.3), CHEEKS, w(1704) * (1 - w(1748)))];
  return [at(F, [[1787, i % 2 ? FACE.happy : FACE.doubt], [1842, FACES[i]]]), blendH(LOW, rest, ramp(F, 1838, 1852))]; };
const crowd = (F: number): On[] => { const second = F >= CUT.mock && F < CUT.buy; return PEOPLE.map((w, i) => i).filter((i) => !(i === 2 && F >= CUT.mock) && !(i === 8 && (F >= 188 && F < 238))).map((i) => { const w = PEOPLE[i], run = i === 8 && F < 238 ? ramp(F, 146, 186) : 0, p: [number, number] = second ? CROWD2[i] : run > 0 ? [mix(CROWD[i][0], 3.1, run), mix(CROWD[i][1], -3.6, run)] : CROWD[i], [f, h] = mood(F, i), jump = (F >= CUT.snow && F < CUT.hush) || (F >= 1249 && F < 1322) ? 0.1 * Math.abs(Math.sin(F * 0.24 + i * 0.9)) : 0;
  const a = A(w, stance({ at: p, turn: clamp(-p[0] * 0.3, -0.5, 0.5), weight: i % 2 ? 1 : -1, hipY: 1.14 - jump + breathe(F, i), lean: [-p[0] * 0.03 * (F < 238 ? 1 : 0.5), 0.03], head: { tilt: 0.06 * Math.sin(i * 2.3 + F * 0.05) }, handR: h[0], handL: h[1], face: blink(F, f, [40 + i * 13, 120 + i * 9, 270 + i * 11, 700 + i * 10, 1290 + i * 7, 1670 + i * 8, 1815 + i * 4]) }), p);
  /* the kid runs round the stage to offer his knee */
  if (run > 0) { const q = F * 0.75, fr = a.pose.footR, fl = a.pose.footL; a.pose = { ...a.pose, hips: [a.pose.hips[0], a.pose.hips[1] + 0.1 * Math.abs(Math.sin(q)), a.pose.hips[2]], footR: { ...fr, p: [fr.p[0] + 0.45 * Math.sin(q), fr.p[1] + 0.35 * Math.max(0, Math.cos(q)), fr.p[2]] }, footL: { ...fl, p: [fl.p[0] - 0.45 * Math.sin(q), fl.p[1] + 0.35 * Math.max(0, -Math.cos(q)), fl.p[2]] } }; }
  /* the lady faints onto the cook's belly */
  if (i === 0 && F >= 1046 && F < CUT.salve) { const k = ramp(F, 1065, 1078); a.roll = -0.8 * k + 0.07 * Math.sin((F - 1046) * 0.5) * ramp(F, 1050, 1056) * (1 - k) + hump(F, 1078, 12, 0.1); a.pose = { ...a.pose, face: F < 1052 ? FACE.fear : F < 1066 ? FACE.sad : FACE.sleep, head: { tilt: 0.2 * k } }; a.pose.handR = k3(F, [[1046, a.pose.handR], [1054, local(a.pose.hips, a.pose.turn, 0.1, 1.72, 0.5), 7], [1070, local(a.pose.hips, a.pose.turn, 0.75, 1.3, 0.3), 8]]); a.pose.handL = k3(F, [[1046, a.pose.handL], [1066, local(a.pose.hips, a.pose.turn, -0.85, 1.0, 0.3), 9]]); }
  if (i === 4 && F >= 1058 && F < CUT.salve) { const k = ramp(F, 1066, 1075); a.pose = { ...a.pose, hips: [a.pose.hips[0], a.pose.hips[1] - 0.14 * k + hump(F, 1076, 12, 0.07), a.pose.hips[2]], face: F < 1064 ? FACE.fear : FACE.awe }; reachK(a, "R", [1.62, 0.82, -1.5], k); reachK(a, "L", [2.06, 0.82, -1.5], k); }
  return a; }); };

// ------------------------------------------------------------------ the seller
/** rule 5: the grip is low on the image left, the blade goes up to the right and its DULL part lies on the forearm */
export const SWORD_DIR: P3 = [0.34, 0.94, 0.02];
const ARM: P3 = [0.71, 1.31, 0], GRIP: P3 = [0.44, 0.98, 0.13], RR: P3 = [-0.2, 0.94, -0.25], RL: P3 = [0.48, 0.94, -0.25], BACK: P3 = [-0.02, 1.64, -0.6], DOWN: P3 = [0.04, -1, 0];
const alongD = (p: number[], k: number) => plus(p, SWORD_DIR, k);
const TO = T0 - 0.9 - 0.14, TZ = -0.18;   /* breakfast = the same pose, moved */
const tp = (p: number[]): P3 => [p[0] + TO, p[1], p[2] + TZ];
/** slashes at the sheet: one per word */
export const SLASH = [698, 741, 761, 795];
const READY: P3 = [-0.28, 1.3, 0.08], RDIR: P3 = [-0.42, 0.9, 0.1], HITP: P3 = [0.0, 1.42, 0.2], HITD: P3 = [0.98, 0.1, 0];
const slashK = (F: number): [number, number] => { for (const f of SLASH) if (F >= f - 5 && F < f + 18) return [F < f ? -0.5 * ramp(F, f - 5, f) : F < f + 4 ? mix(-0.5, 1, (F - f) / 4) : 1 - ramp(F, f + 7, f + 18), f]; return [0, 0]; };
/** his right hand: where it is at every frame */
const handR = (F: number): P3 => {
  if (F < CUT.mock) return K3(F, [[0, GRIP], [2, alongD(GRIP, -0.15), 17], [22, [0.06, 1.12, 0.16], 9], [40, [-0.16, 1.62, -0.05], 9], [72, [-0.24, 1.3, -0.05], 10], [92, [-0.02, 1.86, -0.56], 8], [101, BACK, 7], [114, RR, 10], [134, [0.34, 1.36, 0.14], 9], [150, [0.3, 1.46, 0.16], 5], [160, [0.36, 1.36, 0.12], 6], [174, [-0.08, 1.36, 0.04], 10], [186, [-0.05, 1.42, 0.06], 5], [204, RR, 9], [221, [-0.2, 1.2, 0.0], 6], [225, [-0.06, 1.16, 0.02], 4], [229, [-0.22, 1.18, 0.02], 4], [233, [-0.06, 1.16, 0.02], 4]]);
  if (F < CUT.tap) return K3(F, [[238, RR], [300, [-0.02, 1.2, -0.1], 10]]);
  if (F < CUT.paper) { const k = [413, 421, 429].reduce((s, f) => s + hump(F, f - 4, 8), 0); return plus(K3(F, [[367, RR], [384, [-0.3, 1.2, -0.02], 8], [398, [-0.4, 1.47, -0.04], 9], [438, [-0.2, 1.5, -0.05], 8]]), [0, -0.085 * k, 0]); }
  if (F < CUT.snow) { const p = K3(F, [[644, RR], [652, [-0.02, 1.84, -0.56], 8], [662, BACK, 4], [667, [-0.1, 2.06, -0.5], 8], [676, READY, 9]]), [k] = slashK(F); return k < 0 ? plus(p, [-0.14, 0.12, 0], -k * 2) : lerp3(p, HITP, k); }
  if (F < CUT.hush) return [-0.3 + 0.05 * Math.sin(F * 0.4), 1.78 + 0.07 * Math.sin(F * 0.5), -0.1];
  if (F < CUT.salve) return K3(F, [[910, [-0.12, 1.5, 0.06]], [936, [-0.02, 1.56, 0.12], 12], [950, alongD(GRIP, 0.16), 14], [967, alongD(GRIP, -0.14), 46], [1018, [0.02, 1.0, 0.16], 9], [1046, RR, 20]]);
  if (F < 1249) { const c = CUT1(F), rub = F >= 1158 && F < 1179 ? 0.075 * Math.sin((F - 1158) * 0.62) : 0; return K3(F, [[1132, [0.12, 1.0, 0.1]], [1135, [0.5, 0.93, -0.06], 8], [1147, plus(c, [-0.02, 0.06, 0.07]), 10], [1179, [0.26, 0.5, 0.12], 6], [1186, plus(c, [-0.12, 0.05, 0.08]), 6], [1193, plus(ARM, [0.03, 0.03, 0.08]), 13], [1209, [0.1, 1.1, 0.1], 9], [1222, [-0.3, 1.5, -0.05], 9]]).map((v, i) => v + [rub, rub * 0.45, 0][i]) as P3; }
  if (F < CUT.blade) return F < 1322 ? [-0.32, 1.72 + 0.07 * Math.sin(F * 0.6), -0.08] : K3(F, [[1322, [-0.32, 1.72, -0.08]], [1323, [-0.34, 1.2, 0.0], 8], [1332, [-0.02, 1.84, -0.56], 7], [1339, [-0.1, 1.95, -0.4], 5], [1344, alongD(GRIP, 0.1), 8], [1352, alongD(GRIP, -0.04), 3], [1355, alongD(GRIP, 0.1), 3], [1358, alongD(GRIP, -0.04), 3]]);
  return RR; };
const handL = (F: number): P3 => { const w = 0.004 * Math.sin(F * 0.2);
  if (F < CUT.mock) return plus(K3(F, [[0, ARM], [57, [0.5, 0.76, -0.04], 11], [71, [0.56, 1.36, 0.06], 12], [116, [0.54, 1.3, 0.04], 10], [203, [0.52, 1.14, 0.0], 9]]), [0, w, 0]);
  if (F < CUT.tap) return K3(F, [[238, [0.5, 1.12, 0]], [308, [0.46, 1.2, 0.02], 10]]);
  if (F < CUT.paper) return K3(F, [[367, RL], [384, [0.56, 1.2, -0.05], 8], [400, RL, 8], [438, [0.5, 1.3, -0.05], 8]]);
  if (F < CUT.snow) return plus(K3(F, [[644, RL], [676, [0.3, 0.92, -0.2], 5], [682, [0.64, 1.14, 0.06], 9]]), [0, w, 0]);
  if (F < CUT.hush) return [0.58 + 0.05 * Math.sin(F * 0.4 + 2), 1.78 + 0.07 * Math.sin(F * 0.5 + 2), -0.1];
  if (F < CUT.salve) return plus(K3(F, [[910, RL], [916, ARM, 16], [1046, [0.6, 1.2, -0.1], 20]]), [0, w, 0]);
  if (F < 1249) return plus(K3(F, [[1132, ARM], [1220, [0.64, 1.5, 0.0], 9]]), [0, w, 0]);
  if (F < CUT.blade) return F < 1322 ? [0.6, 1.72 + 0.07 * Math.sin(F * 0.6 + 1.5), -0.08] : plus(K3(F, [[1322, [0.6, 1.72, -0.08]], [1323, [0.62, 1.2, 0.0], 8], [1336, ARM, 8]]), [0, w - hump(F, 1352, 5, 0.02) - hump(F, 1358, 5, 0.02), 0]);
  return RL; };
const faceS = (F: number): Face => at(F, [[0, FACE.wild], [20, FACE.effort], [30, FACE.proud], [42, FACE.laugh], [74, FACE.happy], [100, FACE.sly], [136, FACE.sly], [160, FACE.happy], [176, FACE.doubt], [200, FACE.awe], [221, FACE.flat], [238, FACE.happy], [266, FACE.flat], [300, FACE.angry], [CUT.tap, FACE.angry], [382, FACE.happy], [410, FACE.sly], [CUT.paper, FACE.sly], [668, FACE.proud], [690, FACE.wild], [705, FACE.proud], [738, FACE.wild], [750, FACE.happy], [759, FACE.wild], [770, FACE.happy], [792, FACE.wild], [CUT.snow, FACE.laugh], [CUT.hush, FACE.proud], [930, FACE.effort], [1014, FACE.awe], [1040, FACE.cry], [CUT.salve, FACE.effort], [1158, FACE.happy], [1186, FACE.sly], [1210, FACE.proud], [1226, FACE.laugh], [1249, FACE.greedy], [1290, FACE.laugh], [1323, FACE.doubt], [1341, FACE.sly], [1352, FACE.flat], [1356, FACE.sly]]);
const BL = [30, 96, 128, 168, 212, 260, 330, 396, 440, 656, 728, 758, 920, 1150, 1206, 1240, 1300, 1334, 1480, 1500, 1530, 1582, 1650, 1690, 1740, 1800];
/** his place on the giant sword: he slides down the dull edge, brakes before the tip, then hops behind the blade */
const ride = (F: number): { at: [number, number]; y: number } => { const x = kf(F, [[1363, [B0 - 2.15]], [1364, [B0 + 2.96], 44]])[0], h = ramp(F, 1473, 1488); return { at: [mix(x, B0 + 1.5, h), mix(0, -0.5, h)], y: mix(EDGE(x) + 0.005, 0.42, h) + hump(F, 1473, 15, 0.55) }; };
const sellerBlade = (F: number): On => { const { at: p, y } = ride(F), back = F >= 1480, s = ramp(F, 1364, 1372) * (1 - ramp(F, 1400, 1410)), bob = 0.05 * Math.sin(F * 0.5), u = (a: number, b: number, c: number): P3 => [p[0] + a, y + b, p[1] + c], saw = 0.11 * Math.sin((F - 1490) * 0.36) * ramp(F, 1490, 1496);
  const kb = ramp(F, 1474, 1490), R = lerp3(lerp3(u(-0.5, 1.2 + bob, 0.1), K3(F, [[1400, u(-0.5, 1.0, 0.1)], [1404, u(-0.55, 1.6, 0.1), 5], [1411, u(-0.5, 1.1, 0.1), 5], [1440, u(-0.42, 1.5, 0.1), 7]]), ramp(F, 1398, 1404)), [B0 + 1.2, 1.44 + (F < 1496 ? 0 : 0.13 * Math.max(0, -Math.cos((F - 1496) * 0.6))), 0.04], kb);
  const L = lerp3(lerp3(u(0.5, 1.2 - bob, 0.1), K3(F, [[1400, u(0.5, 1.0, 0.1)], [1404, u(0.45, 1.65, 0.1), 5], [1412, u(0.62, 0.98, 0.1), 6], [1440, u(0.4, 1.5, 0.1), 7]]), ramp(F, 1398, 1404)), [B0 + 1.96 + saw, 1.425, 0.16], kb);
  return man(F, SELLER, { at: p, y, turn: back ? 0.1 : mix(0.2, 0.75, s), lean: [back ? 0.05 : 0.22 * s - 0.2 * hump(F, 1402, 12), 0.03], hipY: 1.12 - 0.2 * s - hump(F, 1403, 14, 0.16) - hump(F, 1484, 10, 0.2), open: back ? 0.1 : 0.25, tilt: 0.1 * Math.sin(F * 0.2), R, L, face: blink(F, at(F, [[1363, FACE.laugh], [1397, FACE.fear], [1411, FACE.awe], [1418, FACE.sly], [1440, FACE.awe], [1460, FACE.happy], [1488, FACE.sly], [1500, FACE.proud]]), BL) }); };
export const sellerAt = (F: number): On => {
  if (F >= 9000) return sellerThumb();
  if (F >= CUT.blade && F < CUT.toast) return sellerBlade(F);
  if (F >= CUT.toast && F < CUT.eve) return man(F, SELLER, { at: [T0 - 0.9, -0.68], y: STAGE.h, turn: 0.1, tilt: 0.08, lean: [-0.04, 0.02], R: tp(K3(F, [[1522, alongD(GRIP, 0.22)], [1546, GRIP, 24], [1573, [0.1, 1.2, 0.1], 8]])), L: tp(ARM), elbowL: [0.5, -1, 0.2], face: blink(F, at(F, [[1522, FACE.sly], [1566, FACE.proud]]), BL) });
  if (F >= CUT.eve && F < CUT.buy) return man(F, SELLER, { at: SELLER_EVE, y: STAGE.h, turn: -0.3, weight: 1, tilt: -0.08, lean: [0.06 * ramp(F, 1702, 1712), 0.02], R: K3(F, [[1637, [0.36, 1.02, -0.6]], [1700, [0.46, 1.5, -0.6], 7], [1734, [0.36, 1.3, -0.6], 10], [1752, [0.42, 1.46, -0.56], 8]]), L: K3(F, [[1637, [0.92, 1.0, -0.65]], [1700, [0.76, 1.5, -0.6], 7], [1734, [0.92, 1.0, -0.65], 10], [1752, [0.72, 1.44, -0.56], 8]]), face: blink(F, at(F, [[1637, FACE.happy], [1668, FACE.sly], [1698, FACE.fear], [1722, FACE.awe], [1740, FACE.guilty], [1754, FACE.shh]]), BL) });
  /* the last second is the first frame again: the sword comes down on the arm */
  const loop = F >= CUT.buy, G = loop ? 0 : F, s = man(F, SELLER, { at: SELLER_AT, y: STAGE.h, turn: 0.1, weight: -1, open: 0.12, hipY: (F >= 1249 && F < 1322 ? 1.12 - 0.12 * Math.abs(Math.sin(F * 0.3)) : 1.12) - hump(F, 694, 10, 0.1) - hump(F, 757, 10, 0.1) - hump(F, 791, 10, 0.1), lean: kf(F, [[0, [-0.05, 0.02]], [18, [-0.1, 0.02], 8], [42, [0.02, -0.04], 8], [112, [0, 0.02], 8], [200, [-0.02, 0.18], 9], [221, [0.02, 0.04], 6], [238, [0, 0.02], 1], [384, [0, 0.02], 1], [400, [-0.14, 0.06], 8], [438, [0.02, -0.02], 8], [644, [0, 0.02], 1], [933, [-0.06, 0.04], 10], [1016, [0.05, -0.03], 8], [1132, [-0.04, 0.05], 1], [1222, [0.02, -0.04], 8], [1336, [-0.04, 0.02], 8], [CUT.buy, [-0.05, 0.02], 1]]) as [number, number],
    tilt: kf(F, [[0, [0.1]], [42, [-0.08], 8], [80, [0.12], 8], [176, [-0.14], 9], [200, [0.1], 9], [238, [0], 1], [384, [0.1], 8], [400, [-0.1], 8], [644, [0.06], 1], [706, [-0.08], 8], [746, [0.1], 8], [803, [0.08], 1], [936, [0.14], 10], [1016, [-0.1], 8], [1132, [0.12], 1], [1222, [-0.1], 8], [1323, [0.14], 8], [1344, [-0.08], 8], [CUT.buy, [0.1], 1]])[0] + hump(F, 222, 4, 0.12) - hump(F, 226, 4, 0.12) + hump(F, 230, 4, 0.12) + (F >= CUT.snow && F < CUT.hush ? 0.08 * Math.sin(F * 0.3) : 0),
    R: loop ? K3(F, [[1787, [-0.02, 1.5, 0.06]], [1844, GRIP, 12]]) : handR(F), L: loop ? ARM : handL(F), elbowL: loop || F < 57 || (F >= CUT.hush && F < 1220) ? [0.5, -1, 0.2] : undefined, face: blink(F, loop ? FACE.wild : faceS(G), BL) });
  return s; };
/** the point of the forearm where the stripe of paste is */
export const CUT1 = (F: number): P3 => { const b = F >= CUT.toast && F < CUT.eve, s = man(F, SELLER, { at: b ? [T0 - 0.9, -0.68] : SELLER_AT, y: STAGE.h, turn: 0.1, weight: -1, open: 0.12, hipY: 1.12, lean: [-0.05, 0.02], R: RR, L: b ? tp(ARM) : F >= CUT.salve && F < CUT.blade ? (F < 1249 ? handL(F) : ARM) : F >= CUT.buy || F >= 9000 ? ARM : handL(F), elbowL: [0.5, -1, 0.2], face: FACE.flat }), j = solvePose(s.pose, Z1); return toW(s, j.elbowL.clone().lerp(j.handL, 0.2)); };
/** 0-1: how much of the red stripe is there (null = none) */
export const PASTE = (F: number): number | null => (F >= 9000 || F < 111 ? 1 : F >= 984 && F < 1198 ? ramp(F, 984, 1012) : F >= 1550 && F < CUT.eve ? ramp(F, 1550, 1568) : F >= 1846 ? 1 : null);
export type Held = { p: P3; d: P3 } | null;
/** the seller's sword: the grip is in his right hand; out of sight = tucked behind his back */
export const SWORD_S = (F: number): Held => {
  const on = F < 111 || (F >= 663 && F < CUT.snow) || (F >= CUT.hush && F < 1066) || (F >= 1339 && F < CUT.blade) || (F >= CUT.toast && F < CUT.eve) || F >= CUT.buy; if (F >= 9000) return { p: handW(sellerAt(F), "R"), d: SWORD_DIR }; if (!on) return null;
  let d: number[] = SWORD_DIR; if (F < 111) d = K3(F, [[0, SWORD_DIR], [22, [-0.1, 1, 0], 9], [40, [-0.2, 0.98, 0], 8], [72, [-0.5, 0.86, 0], 8], [91, [-0.9, -0.5, 0], 5], [96, DOWN, 5]]);
  else if (F < CUT.snow) { const [k] = slashK(F), b = K3(F, [[663, DOWN], [670, [-0.9, -0.3, 0], 5], [675, RDIR, 6]]); d = k < 0 ? lerp3(b, [-0.8, 0.6, 0], -k * 2) : k > 0 ? lerp3(lerp3(b, [0.45, 0.9, 0.1], clamp(k * 2)), HITD, clamp(k * 2 - 1)) : b; }
  else if (F < CUT.salve) d = K3(F, [[910, [-0.2, 0.98, 0.05]], [944, SWORD_DIR, 12], [1018, [-0.45, 0.88, 0.05], 10], [1046, [-0.6, 0.8, 0], 12]]);
  else if (F < CUT.blade) d = K3(F, [[1339, DOWN], [1340, [-0.9, 0.1, 0], 3], [1343, SWORD_DIR, 6]]);
  else if (F < CUT.eve) d = K3(F, [[1522, SWORD_DIR], [1573, [-0.4, 0.9, 0.05], 9]]);
  else d = K3(F, [[1787, [-0.2, 0.98, 0.05]], [1843, SWORD_DIR, 12]]);
  return { p: handW(sellerAt(F), "R"), d: unit(d) }; };

// ------------------------------------------------------------------ the samurai and his own sword
const SAMX = SAM_STAGE[0];
const samurai = (F: number): On | null => {
  if (F >= CUT.mock && F < CUT.blade) { const hush = F >= CUT.hush, buried = F >= CUT.snow && F < CUT.hush, shake = (F >= 284 && F < 350 ? 0.05 : F < 284 ? 0.1 : 0) * Math.abs(Math.sin(F * 0.42)), look = F >= CUT.tap;
    const R = F < CUT.tap ? K3(F, [[238, [-1.36, 1.05, -0.1]], [246, [-1.3, 1.2, -0.02], 8], [300, [-1.5, 1.0, -0.3], 10]]) : buried ? K3(F, [[803, [-1.5, 1.0, -0.3]], [880, [-1.5, 1.35, -0.1], 8], [896, [-1.35, 1.1, 0.0], 6]]) : F >= 1249 ? [-1.42, 1.1, -0.05] : [-1.5, 0.98, -0.3];
    const L = F < CUT.tap ? K3(F, [[238, [-0.84, 1.06, -0.1]], [264, [-0.8, 1.22, 0.1], 8], [300, [-0.82, 0.98, -0.28], 10], [336, [-0.83, 0.98, -0.27], 3], [339, [-0.9, 1.5, -0.1], 7], [347, [-0.92, 1.02, 0.1], 5]]) : buried ? K3(F, [[803, [-0.8, 1.0, -0.3]], [880, [-0.75, 1.35, -0.1], 8], [896, [-0.92, 1.12, 0.02], 6]]) : F >= 1249 ? [-0.88, 1.1, -0.05] : [-0.82, 0.98, -0.28];
    return man(F, SAMURAI, { at: SAM_STAGE, y: STAGE.h, turn: look && F < CUT.paper ? 0.5 : 0.15, weight: 1, hipY: 1.12 - shake, lean: [kf(F, [[238, [0]], [264, [0.12], 8], [300, [0.16], 8], [345, [0], 8], [CUT.tap, [0.06], 1], [404, [0.2], 9], [CUT.paper, [0], 1], [884, [0.05], 6]])[0], F < 300 ? -0.12 : 0.04], tilt: F < 340 ? 0.1 * Math.sin(F * 0.2) : buried ? 0.06 * Math.sin(F * 0.5) : 0, R, L, face: blink(F, at(F, [[238, FACE.happy], [250, FACE.laugh], [304, FACE.sly], [318, FACE.laugh], [340, FACE.proud], [CUT.tap, FACE.doubt], [416, FACE.awe], [CUT.paper, FACE.flat], [702, FACE.awe], [CUT.snow, FACE.awe], [888, FACE.flat], [CUT.hush, FACE.fear], [1024, FACE.awe], [CUT.salve, FACE.doubt], [1216, FACE.awe], [1249, FACE.love], [1324, FACE.love]]), [276, 330, 358, 392, 436, 710, 892, 902, 1238]) }, 1.3); }
  if (F >= CUT.eve && F < CUT.buy) { const rub = F >= 1674 && F < 1692 ? 1 : 0, hx = SAM_EVE[0];
    const R = K3(F, [[1637, [hx - 0.34, 1.24, 0.0]], [1650, [hx - 0.26, 1.3, 0.06], 8], [1668, [hx - 0.36, 1.16, 0.0], 8], [1722, [hx - 0.46, 1.05, -0.1], 6], [1752, [hx - 0.33, 1.84, 0.02], 8]]);
    const L = plus(K3(F, [[1637, [hx + 0.36, 1.02, -0.2]], [1650, [hx - 0.14, 1.5, 0.1], 9], [1660, [hx + 0.42, 1.78, 0.02], 7], [1667, [hx + 0.06, 2.0, -0.14], 6], [1692, [hx + 0.36, 0.98, -0.22], 8], [1701, [hx + 0.52, 1.8, 0.0], 9], [1718, [hx + 0.44, 1.94, -0.12], 3], [1721, [hx + 0.1, 2.1, 0.0], 5], [1734, [hx + 0.48, 1.2, 0.04], 8]]), [0.09 * rub * Math.sin(F * 0.8), 0.02 * rub * Math.cos(F * 1.1), 0]);
    const pat = F >= 1761 ? hump((F - 1761) % 8, 0, 8, 0.05) : 0; return man(F, SAMURAI, { at: SAM_EVE, y: STAGE.h, turn: 0.1, weight: 1, hipY: 1.12 - hump(F, 1703, 16, 0.12) - hump(F, 1719, 9, 0.1), lean: [kf(F, [[1637, [0]], [1702, [0.12], 8], [1718, [-0.1], 4], [1734, [0], 8]])[0], 0.02], tilt: kf(F, [[1637, [0.06]], [1662, [-0.1], 8], [1702, [0.08], 8], [1726, [0], 6], [1752, [-0.12], 8]])[0], R: plus(R, [pat * 1.6, pat, 0]), L, hatKind: F >= 1720 ? "bald" : undefined, face: blink(F, at(F, [[1637, FACE.happy], [1652, FACE.awe], [1672, FACE.love], [1694, FACE.sly], [1704, FACE.effort], [1722, FACE.proud], [1746, FACE.flat], [1756, FACE.awe], [1768, FACE.fear]]), [1648, 1682, 1742, 1751]) }, 1.3); }
  if (F >= CUT.buy && F < END) { const p = CROWD[2], k = ramp(F, 1842, 1854), g = HANDS[2], a = A(SAMURAI, stance({ at: p, turn: clamp(-p[0] * 0.3, -0.5, 0.5), weight: -1, hipY: 1.14 + breathe(F, 2), lean: [-p[0] * 0.03, 0.03], head: { tilt: 0.06 * Math.sin(4.6 + F * 0.05) }, handR: g[0], handL: g[1], face: blink(F, at(F, [[1787, FACE.sad], [1806, FACE.happy], [1832, FACE.doubt], [1843, FACE.love], [1853, FACE.doubt]]), [1798, 1828, 1842]) }), p);
    const R = [p[0] - 0.02 + 0.09 * Math.sin(F * 0.55), 1.7 + 0.015 * Math.cos(F * 1.1), p[1] + 0.2], L = [p[0] + 0.32, 0.98 - hump(F, 1805, 7, 0.05), p[1] + 0.42]; reachK(a, "R", R, 1 - k); reachK(a, "L", L, 1 - k); a.hatKind = F < 1843 ? "bald" : undefined; a.hat = F >= 1843 ? { grow: F < 1847 ? mix(0.1, 1.35, (F - 1843) / 4) : mix(1.35, 1, ramp(F, 1847, 1854)) } : undefined; return a; }
  return null; };
export const SWORD_M = (F: number): Held => {
  if (F >= CUT.mock && F < CUT.tap) { const s = samurai(F)!, h = handW(s, "L"), hip: P3 = [SAMX + 0.33, 0.96, -0.22], q = ramp(F, 336, 338); return F < 336 ? { p: hip, d: unit([0.3, -0.94, 0.05]) } : { p: lerp3(hip, h, q), d: unit(K3(F, [[336, [0.3, -0.94, 0.05]], [339, [0.9, 0.2, 0], 4], [343, [0.06, 1, 0], 4]])) }; }
  if (F >= CUT.tap && F < CUT.blade) return { p: [SAMX + 0.33, 0.96, -0.22], d: unit([0.3, -0.94, 0.05]) };
  if (F >= CUT.eve && F < CUT.buy) { const s = samurai(F)!, h = handW(s, "L"), hip: P3 = [SAM_EVE[0] + 0.36, 0.96, -0.16]; if (F < 1700) return { p: hip, d: unit([0.3, -0.94, 0.05]) }; return { p: h, d: unit(K3(F, [[1700, [0.3, -0.94, 0.05]], [1702, [0.95, 0.1, 0], 4], [1706, [0.35, 0.94, 0], 5], [1717, [0.1, 1, 0], 2], [1718, [-0.97, 0.04, 0], 3], [1721, [-0.9, 0.4, 0], 4], [1734, [0.3, 0.94, 0], 9]])) }; }
  return null; };
/** the knot: flies off and lands on the roof of the toad's box */
export const KNOT = (F: number): { p: P3; r: number } | null => { if (F < 1720 || F >= CUT.buy) return null; const a: P3 = [SAM_EVE[0], 1.94, -0.2], b: P3 = [BOX.x + 0.06, BOX.top + BOX.h + 0.055, BOX.z + 0.06], k = clamp((F - 1720) / 30), h = hump(F, 1750, 8, 0.06); return { p: [mix(a[0], b[0], k), mix(a[1], b[1], k) + 2.6 * k * (1 - k) + h, mix(a[2], b[2], k)], r: k < 1 ? k * 4 * PI : 0 }; };

// ------------------------------------------------------------------ the kid offers his scraped knee; the cook spreads jam
const kidKnee = (F: number): On => { const k = clamp((F - 196) / 12), x = 0.22, z = mix(0.78, 0.1, k), y = mix(-0.75, STAGE.h, k) + 0.9 * k * (1 - k), lift = ramp(F, 211, 217), p: [number, number] = [x, z], a = man(F, KID, { at: p, y, turn: 0, weight: -1, hipY: 1.13 - hump(F, 207, 8, 0.18), lean: [0.1 * lift, 0], tilt: 0.14 * lift, R: [x - 0.26, y + 0.62, z + 0.1], L: lift > 0 ? lerp3([x + 0.22, y + 0.55, z + 0.1], [x + 0.2, y + 0.9 + 0.04 * Math.sin(F * 0.6), z + 0.08], lift) : [x + 0.22, y + 0.55, z + 0.1], face: blink(F, at(F, [[190, FACE.wild], [211, FACE.happy], [224, FACE.sad]]), [209, 232]) });
  if (lift > 0) { const h = a.pose.hips, f = a.pose.footR; a.pose = { ...a.pose, footR: { ...f, p: [mix(f.p[0], h[0] - 0.3, lift), mix(f.p[1], h[1] - 0.62, lift), mix(f.p[2], h[2] + 0.55, lift)] }, kneePoleR: [-0.25, 0.4, 1] }; } return a; };
export const KNEE = (F: number): P3 | null => { if (F < 211 || F >= CUT.mock) return null; const a = kidKnee(F), j = solvePose(a.pose, Z1) as unknown as { kneeR: THREE.Vector3 }; return toW(a, j.kneeR); };
/** butter knife: the hand, the direction and how long the stripe of jam is (0-1) */
export const JAM = (F: number): { p: P3; d: P3; k: number } => { const k = ramp(F, 1592, 1612), d = unit([0.8, 0.56, -0.04]), tip: P3 = [TOAST.p[0] - 0.2 + 0.42 * k, TOAST.p[1] - 0.07 + 0.015 * Math.sin(F * 0.9) * (k > 0 && k < 1 ? 1 : 0), 0.06], q = ramp(F, 1614, 1621); return { p: plus(plus(tip, d, -0.42), [-0.1 * q, -0.02 * q, 0.05 * q]), d, k }; };
/** the toad on the breakfast table: two jumps, two bites */
export const BITES = [1619, 1628];
export const TOAD_T = (F: number): { p: P3; bite: number } => { const b = hump(F, 1613, 12) + hump(F, 1624, 9), k = clamp(b); return { p: [T0 + mix(1.66, 1.32, k), TABLE.top + 0.32 * k + hump(F, 1598, 9, 0.12), 0.2], bite: k }; };
const cook = (F: number): On => { const b = F >= BITES[0]; return man(F, COOK, { at: [T0 + 0.94, -0.68], y: STAGE.h + 0.12, turn: 0, weight: 1, tilt: kf(F, [[1522, [0.1]], [1619, [-0.12], 5]])[0], lean: [0.03, 0.02], R: JAM(F).p, L: [T0 + (b ? 1.25 : 1.28), b ? 0.96 : 1.0, 0.03], face: blink(F, at(F, [[1522, FACE.happy], [1612, FACE.proud], [1619, FACE.awe], [1629, FACE.angry]]), [1588, 1604]) }, 2); };
/** thumbnail: frame 9000 */
const sellerThumb = (): On => man(0, SELLER, { at: SELLER_AT, y: STAGE.h, turn: 0.1, weight: -1, hipY: 1.12, lean: [-0.06, 0.02], tilt: 0.12, R: GRIP, L: ARM, elbowL: [0.5, -1, 0.2], face: FACE.wild });

export const actorsAt = (F: number): On[] => { if (F >= 9000) return [...crowd(0), sellerThumb()]; const p = placeAt(F); if (p === "box") return []; if (p === "blade") return [sellerAt(F)]; if (p === "toast") return [sellerAt(F), cook(F)];
  const l = [...crowd(F), sellerAt(F)], s = samurai(F); if (s) l.push(s); if (F >= 196 && F < CUT.mock) l.push(kidKnee(F)); return l; };

// ------------------------------------------------------------------ things people hold
/** the jar he lifts from the steps (f70) and shows until the samurai stops laughing */
export const JAR_S = (F: number): { p: P3; s: number } | null => { const rest: P3 = [0.5, 0.73, -0.14]; if (F >= 9000) return { p: rest, s: 1 }; if (F >= CUT.tap) return null; if (F < 69) return { p: rest, s: 1 }; const h = handW(sellerAt(F), "L"), k = ramp(F, 69, 80); return { p: plus(h, lerp3([0, -0.03, -0.1], [0, 0.03, 0.02], k)), s: mix(1, 1.7, k) }; };
/** the samurai's jar at dusk: it drops when he cuts the knot */
export const JAR_M = (F: number): { p: P3; s: number } | null => { if (F < CUT.eve || F >= CUT.buy) return null; const f = Math.min(F, 1722), h = handW(samurai(f)!, "R"), g = F - 1722; return { p: g > 0 ? [h[0] - 0.006 * g, Math.max(STAGE.h + 0.06, h[1] + 0.03 - 0.0054 * g * g), h[2] + 0.02] : plus(h, [0, 0.03, 0.02]), s: 1.7 }; };
/** one jar a week: the pile on his arm; the last one lands at f1807 */
export const PILE = (F: number): P3[] => { if (F < CUT.buy || F >= END) return []; const h = handW(samurai(Math.min(F, 1841))!, "L"), q = F > 1841 ? 0.011 * (F - 1841) ** 2 : 0; if (h[1] - q < -0.3) return []; return [0, 1, 2, 3].map((i) => { const fall = i === 3 ? (F < 1806 ? 0.0075 * (1806 - F) ** 2 : 0) : 0, sw = 0.012 * i * Math.sin(F * 0.18); return [h[0] + sw, h[1] + 0.03 + i * 0.2 + fall - q, h[2] + 0.03] as P3; }); };
/** the green ointment on somebody's fingers */
export const GLOB = (F: number): { p: P3; s: number } | null => { if (F >= 1142 && F < 1180) return { p: plus(handW(sellerAt(F), "R"), [0.01, -0.02, 0.04]), s: mix(1, 0.45, ramp(F, 1158, 1178)) }; if (F >= 1658 && F < 1694) return { p: plus(handW(samurai(F)!, "L"), [0, -0.02, 0.04]), s: mix(1, 0.4, ramp(F, 1674, 1692)) }; if (F >= CUT.buy && F < 1842) return { p: plus(handW(samurai(F)!, "R"), [0, -0.02, 0.04]), s: 0.6 }; return null; };
/** how much ointment is on the arm (0-1) */
export const SMEAR = (F: number) => (F < 1158 || F >= 1199 ? 0 : ramp(F, 1158, 1172));
export const CLOTH = (F: number): P3 | null => (F < 1184 || F >= 1249 ? null : handW(sellerAt(F), "R"));
/** the sheet: 1 → 2 → 4 → 8 pieces, each one floating a little further from the rest */
export const SHEET = { c: [0.66, 1.5, 0.07] as P3, w: 0.44, h: 0.6 };
export const SHEETS = (F: number): { p: P3; w: number; h: number; r: number; u: [number, number] }[] => { if (F < 682 || F >= CUT.snow) return []; const { c, w, h } = SHEET, open = ramp(F, 682, 692), n = F < 746 ? [1, 1] : F < 766 ? [1, 2] : F < 800 ? [2, 2] : [2, 4], g = F < 746 ? 0 : F < 766 ? mix(0, 1, ramp(F, 746, 751)) : F < 800 ? mix(0.6, 1.1, ramp(F, 766, 771)) : mix(0.7, 1.5, ramp(F, 800, 803)), out: ReturnType<typeof SHEETS> = [];
  for (let i = 0; i < n[0]; i++) for (let j = 0; j < n[1]; j++) { const a = i - (n[0] - 1) / 2, b = j - (n[1] - 1) / 2, s = Math.sin(F * 0.15 + i * 2 + j * 1.4); out.push({ p: [c[0] + a * (w / n[0] + 0.07 * g), c[1] - (1 - open) * h * 0.42 + b * (h / n[1] + 0.055 * g) * (n[1] > 1 ? 1 : 1) + 0.012 * g * s, c[2] + 0.01 * i], w: w / n[0], h: (h / n[1]) * Math.max(0.06, open), r: 0.07 * g * (s * 0.6 + (b > 0 ? -1 : 1) * 0.7), u: [i / n[0], j / n[1]] }); } return out; };
/** height of the paper snow in the fair (metres); below 0 = none */
export const SNOW = (F: number) => (F >= CUT.snow && F < CUT.hush ? mix(-0.1, 0.62, ramp(F, 803, 876)) : F >= CUT.hush && F < CUT.salve ? 0.07 : -1);

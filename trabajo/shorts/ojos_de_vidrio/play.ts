// Ojos de vidrio · THE PLAY: who is on at every frame and what each one does. Pure functions of the frame. Places in METRES, hands from the hips
// in D as [right, up, front]. Comments inside code lines are /* */ only.
import * as THREE from "three";
import { local, solvePose, type Pose3, type V3, type Face } from "../../kit/character/skeleton";
import { clamp, ramp, mix, blinkAt, stepWalk } from "../../kit/character/motion";
import { HE, HE_BED, MAKER, BOY, FRIENDS, SELLER, LAPIDARY, MAID, LADY, CLIENTS, DOCTORS, WIFE, GIRL, type Member } from "./cast";
import type { Eye, Eyes2 } from "./eyes";
import { IRIS } from "./things";
import { BED, BENCH, BIG, CUT, COUNTER, D_SCALE, DOOR, m2D, X, type P3 } from "./layout";
import type { HatMove } from "./hats";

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
export type On = { id: string; who: Member; pose: Pose3; hat?: HatMove; eyes?: Eyes2; w: number; k: number; piv: V3 };
const A = (who: Member, pose: Pose3, at: [number, number], o: { y?: number; hat?: HatMove; eyes?: Eyes2 } = {}): On => ({ id: who.id, who, pose, hat: o.hat, eyes: o.eyes, w: (who.style.width ?? 1) * (who.k ?? 1), k: who.k ?? 1, piv: [m2D(at[0]), o.y ?? 0, m2D(at[1])] });
/** a point of the pose (D) → metres in the world, and back */
export const toW = (a: Pick<On, "k" | "piv">, p: THREE.Vector3 | V3): P3 => { const q = Array.isArray(p) ? p : [p.x, p.y, p.z]; return [0, 1, 2].map((i) => (a.piv[i] + (q[i] - a.piv[i]) * a.k) * D_SCALE) as P3; };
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
/** sitting: hips on the seat (metres), feet flat in front */
const sit = (o: Omit<Stance, "weight" | "open"> & { seat: number; front?: number }): Pose3 => {
  const g = o.turn, ax = m2D(o.at[0]), az = m2D(o.at[1]), c: V3 = [ax, m2D(o.seat) + 0.02, az], fr = o.front ?? 0.74, f = (s: number) => ({ p: local([ax, 0.034, az], g, 0.24 * s, 0, fr), heading: g - 0.35 * s }), kp = (s: number) => dl(g, 0.3 * s, 0.5, 1);
  return { hips: c, turn: g, lean: o.lean, bend: o.bend, head: o.head, footR: f(1), footL: f(-1), kneePoleR: kp(1), kneePoleL: kp(-1), handR: local(c, g, ...o.handR), handL: local(c, g, ...o.handL), elbowPoleR: o.elbowR, elbowPoleL: o.elbowL, face: o.face }; };
const REST_L: V3 = [-0.5, 0.3, 0.2];
const blink = (F: number, f: Face, when: number[]): Face => ({ ...f, blink: blinkAt(F, when) });
const BLUE = (look: [number, number] = [0, 0], o: { s?: number; lid?: number } = {}): Eye => ({ t: "eye", c: IRIS.blue, look, ...o });
const SOCKET: Eye = { t: "socket" }, SHUT: Eye = { t: "shut" };
/** his faces: the kit draws a blank eye on the healthy side and the blue one goes over it */
const HF = (o: Partial<Face>): Face => ({ eyes: "blank", mouth: "line", brows: { ang: 0.1, height: 0.05 }, eyesY: 0.0, ...o });
const NERV = HF({ mouth: "wavy", mouthScale: 0.9, brows: { ang: 0.34, height: 0.07 } }), CALM = HF({ mouth: "smirk", mouthScale: 1.5, brows: { ang: 0.05, height: 0.06 } }), GRIN = HF({ mouth: "smile", mouthScale: 1.5, brows: { ang: 0.1, height: 0.08 } }), GULP = HF({ mouth: "o", mouthScale: 1.1, mouthOpen: 0.9, brows: { ang: 0.3, height: 0.1 } });
const breathe = (F: number, p = 0) => 0.012 * Math.sin(F * 0.13 + p);

// ------------------------------------------------------------------ 1 · the sitting (f0-281) and 7 · the perfect one (f1013-1178)
export const HE_AT: [number, number] = [0, -0.7], MAKER_AT: [number, number] = [-0.74, -0.36];
/** the eyeball in the maker's hand (metres, centre) and its size; the iris is painted little by little; at the end it goes into the cat */
export const CAT_EYE = 268;
export const EYE1 = (F: number): { p: P3; r: number; paint: number } => {
  const b = 0.004 * Math.sin(F * 0.21); if (F < 226) return { p: [-0.24, 1.22 + b, -0.2], r: 0.062, paint: k1(F, [[0, 0.4], [4, 0.54, 4], [12, 0.7, 5], [104, 0.86, 8]]) };
  const k = ramp(F, 226, 240), c = ramp(F, 256, CAT_EYE), P: P3 = [mix(-0.24, -0.86, k), mix(1.22, 1.06, k), mix(-0.2, 0.14, k)], q: P3 = [-1.565, 1.215, -0.5];
  return { p: P.map((v, i) => mix(v, q[i], c) + (i === 1 ? 0.14 * Math.sin(Math.PI * c) + b * (1 - c) : 0)) as P3, r: 0.062, paint: 1 }; };
const heSit = (F: number, face: Face, head: Pose3["head"], eyes: Eyes2): On => A(HE, sit({ at: HE_AT, seat: 0.44, turn: 0, lean: [0.01 * Math.sin(F * 0.09), -0.02 + breathe(F)], head: { ...head, dy: breathe(F, 1) }, handR: [0.62, 0.36, 0.34], handL: [-0.62, 0.36, 0.34], face }), HE_AT, { eyes });
const sitting = (F: number): On[] => {
  const st = 0.5 + 0.5 * Math.sin(F * 0.55), look: [number, number] = F < 36 ? [k1(F, [[0, -0.9], [9, 0.1, 2], [17, -1, 2], [27, 0.0, 2]]), -0.2] : F < 226 ? [-0.9, -0.1] : [-1, k1(F, [[226, 0.6], [262, 0, 3]])];
  const he = heSit(F, at<Face>(F, [[0, NERV], [9, GULP], [17, NERV], [60, HF({ mouth: "line", brows: { ang: 0.2, height: 0.08 } })], [143, CALM], [244, HF({ mouth: "wavy", brows: { ang: -0.2, height: 0.1 } })], [268, GULP]]), { turn: k1(F, [[0, 0], [60, -0.16, 8], [226, -0.3, 8]]), tilt: k1(F, [[0, 0.03], [9, -0.04, 4], [17, 0.06, 4], [226, 0.1, 6]]) }, [SOCKET, BLUE(look)]);
  const g = k1(F, [[0, 0.55], [222, -0.05, 10], [252, -0.5, 8]]), sh = 0, T = EYE1(F);
  const m = A(MAKER, stance({ at: MAKER_AT, turn: 0.15, weight: 1, lean: [k1(F, [[0, 0.1], [222, 0, 8], [252, -0.16, 8]]), 0.05 + breathe(F)], head: { turn: g, tilt: k1(F, [[0, -0.12], [222, 0.02, 8], [238, 0.16, 6], [252, 0.06, 6]]), dy: 0.1 * sh }, handR: [0.6, 0.6, 0.3], handL: REST_L,
    face: blink(F, at<Face>(F, [[0, { ...FACE.flat, lid: 0.6, mouth: "o", mouthScale: 0.6, mouthOpen: 0.5 }], [130, FACE.proud], [143, FACE.flat], [222, { ...FACE.doubt, lid: 0.8, brows: { ang: 0.3, height: 0.13 } }], [252, { ...FACE.flat, mouth: "smirk" }], [268, FACE.happy]]), [40, 150, 210]) }), MAKER_AT, { hat: { up: 0.08 * sh } });
  reach(m, "L", [T.p[0], T.p[1] - T.r - 0.03, T.p[2] - 0.01]);
  const bk = ramp(F, 218, 230), br: P3 = [mix(-0.24 - 0.062 - 0.2, -1.08, bk), mix(1.2 + 0.016 * st, 0.82, bk), mix(-0.11, 0.0, bk)]; return [he, reach(m, "R", br)]; };
/** gold frame (centre) and the finished eye held against the window */
export const FRAME7 = (F: number): P3 => { const k = ramp(F, 1119, 1135) * (1 - ramp(F, 1149, 1161)), R: P3 = [mix(1.5, 0.66, ramp(F, 1102, 1117)), 0.47, -0.2], Q: P3 = [0, 1.22, -0.06]; return R.map((v, i) => mix(v, Q[i], k) + (i === 2 ? 0.16 * Math.sin(Math.PI * k) : 0)) as P3; };
export const TAKE7 = 1057;
export const EYE7 = (F: number): { p: P3; r: number } => { const o = ramp(F, TAKE7, 1070), k = ramp(F, 1148, 1162), q: P3 = [mix(-0.1, -0.46, o), mix(1.22, 0.98, o), mix(-0.3, 0.02, o)]; return { p: [mix(q[0], 0, k), mix(q[1], 1.76, k) + 0.004 * Math.sin(F * 0.2), mix(q[2], -0.5, k)], r: mix(0.062, 0.085, k) }; };
export const WINK = [1041, 1050] as const;
const perfect = (F: number): On[] => {
  const wk = F >= WINK[0] && F < WINK[1], lx = k1(F, [[1013, -0.8], [1022, 0.8, 4], [1032, 0, 4], [1060, -0.7, 4], [1074, 0, 4]]), L: [number, number] = [lx, F >= 1150 ? 0.9 : 0];
  const he = heSit(F, at<Face>(F, [[1013, CALM], [WINK[0], GRIN], [1060, HF({ mouth: "line", brows: { ang: 0.1, height: 0.1 } })], [1082, CALM], [1137, GRIN], [1152, HF({ mouth: "o", mouthScale: 1.2, brows: { ang: 0.16, height: 0.13 } })]]), { turn: 0.18 * lx, tilt: k1(F, [[1013, 0.05], [WINK[0], -0.12, 4], [1056, 0.02, 6], [1137, -0.09, 5], [1150, 0, 6]]) }, [wk ? SHUT : F >= TAKE7 ? SOCKET : BLUE(L), BLUE(L)]), T = EYE7(F), f = FRAME7(F);
  reachK(he, "L", [f[0] + 0.35, f[1] + 0.08, f[2] + 0.02], ramp(F, 1097, 1104) * (1 - ramp(F, 1161, 1168))); reachK(he, "R", [f[0] - 0.35, f[1] - 0.05, f[2] + 0.02], ramp(F, 1126, 1134) * (1 - ramp(F, 1148, 1152)));
  const m = A(MAKER, stance({ at: MAKER_AT, turn: 0.15, weight: 1, lean: [0.06, 0.03 + breathe(F)], head: { turn: k1(F, [[1013, 0.5], [1088, 0.1, 6], [1102, 0.5, 6]]), tilt: k1(F, [[1013, -0.08], [1088, 0.1, 6], [1102, -0.1, 6], [1150, -0.2, 8]]) }, handR: k3(F, [[1013, [0.4, 0.75, 0.5]], [1070, [0.34, 0.95, 0.55], 5], [1084, [0.44, 0.72, 0.5], 5], [1098, [0.34, 0.95, 0.55], 5], [1112, [0.44, 0.72, 0.5], 5]]), handL: [-0.3, 0.72, 0.55],
    face: blink(F, at<Face>(F, [[1013, FACE.flat], [1074, { ...FACE.doubt, lid: 0.5, mouth: "o", mouthScale: 0.6 }], [1128, FACE.happy], [1150, FACE.proud]]), [1030, 1096]) }), MAKER_AT);
  reachK(m, "L", [T.p[0] - 0.02, T.p[1] - T.r - 0.03, T.p[2]], ramp(F, 1048, TAKE7)); return [he, m]; };

// ------------------------------------------------------------------ 2 · the club
export const STAG_POP = 356;
const club = (F: number): On[] => {
  const K = X.club, b = (i: number) => Math.abs(Math.sin(F * 0.3 + i * 1.3)), pt = ramp(F, 338, 345), at0: [number, number] = [K - 0.52, 0.08];
  const he = A(HE, stance({ at: at0, turn: 0.1, weight: -1, lean: [k1(F, [[282, 0.02], [302, -0.06, 6], [344, 0.04, 6]]), breathe(F)], head: { turn: k1(F, [[282, 0.2], [302, -0.2, 6], [318, 0.3, 6], [344, 0.1, 6]]), tilt: k1(F, [[282, 0.04], [302, 0.16, 5], [344, -0.1, 5]]), dy: F >= STAG_POP ? -0.06 : 0 }, handR: k3(F, [[282, [0.5, 0.4, 0.3]], [300, [0.4, 0.95, 0.5], 5], [344, [0.5, 0.75, 0.4], 6], [360, [0.4, 1.0, 0.5], 4]]), handL: [-0.46, 0.3, 0.3],
    face: at<Face>(F, [[282, CALM], [302, NERV], [344, HF({ mouth: "o", brows: { ang: 0.2, height: 0.12 } })], [STAG_POP, GULP]]) }), at0, { eyes: [SOCKET, BLUE(F < 302 ? [0.9, 0] : F < 344 ? [k1(F, [[302, -0.8], [318, 0.9, 3]]), -0.2] : [0.5, 0.9])] });
  const fr = (i: number, p: [number, number], t: number, side: 1 | -1): On => { const q: [number, number] = [K + p[0], p[1]];
    return A(FRIENDS[i], stance({ at: q, turn: t, weight: i % 2 ? 1 : -1, hipY: 1.14 - 0.05 * b(i) * (1 - pt), lean: [0.06 * side * (1 - pt), -0.06 + 0.13 * b(i) * (1 - pt)], head: { turn: mix(t, t * 0.3, pt), tilt: 0.12 * side, dy: -0.04 * b(i) }, handR: [0.45, 0.45, 0.35], handL: [-0.42, 0.45, 0.35], elbowR: dl(t, 1, -0.2, -0.3), elbowL: dl(t, -1, -0.2, -0.3), face: F >= STAG_POP ? (i === 1 ? FACE.fear : FACE.awe) : pt > 0.5 ? { ...FACE.flat, mouth: "smirk" } : FACE.laugh }), q, { hat: { up: F >= STAG_POP ? 0.16 * Math.max(0, 1 - (F - STAG_POP) / 9) : 0 } }); };
  const f0 = fr(0, [0.56, -0.12], -0.4, 1), f1 = fr(1, [-1.12, -0.5], 0.5, -1), f2 = fr(2, [1.1, -0.62], -0.5, 1);
  reachK(f0, "R", [K - 0.06, 1.2, 0.1], ramp(F, 290, 296) * (1 - ramp(F, 334, 338))); reachK(f0, "L", [K + 0.36, 1.66, -0.5], pt); reachK(f1, "L", [K - 0.74, 1.62, -0.75], pt); reachK(f2, "R", [K + 0.82, 1.66, -0.95], pt); return [he, f0, f1, f2]; };

// ------------------------------------------------------------------ 3 · the boy and the dolls, the furnace (f378-603)
export const DOLL_B = { at: [BENCH.x + 0.1, BENCH.top, -0.22] as P3, s: 0.78 };
export const STROKE = (F: number) => { const e: P3 = [DOLL_B.at[0] - 0.076 * DOLL_B.s, DOLL_B.at[1] + 0.735 * DOLL_B.s, DOLL_B.at[2] + 0.2 * DOLL_B.s]; return [e[0] + 0.022 * Math.cos(F * 0.42), e[1] + 0.022 * Math.sin(F * 0.42), e[2] + 0.02] as P3; };
const boyPaints = (F: number): On[] => { const q: [number, number] = [BENCH.x - 0.34, -0.8], t = STROKE(F), a = A(BOY, stance({ at: q, y: 0.84, turn: 0.35, weight: 1, lean: [0.1, 0.1 + breathe(F)], head: { turn: 0.5, tilt: k1(F, [[378, -0.16], [434, -0.04, 6], [450, -0.18, 6]]) }, handR: [0.5, 0.5, 0.3], handL: [-0.3, 0.7, 0.5], face: blink(F, at<Face>(F, [[378, { ...FACE.flat, mouth: "o", mouthScale: 0.8, mouthOpen: 0.6 }], [434, FACE.happy], [446, FACE.love]]), [400, 420]) }), q, { y: 0.84 }); return [reach(a, "L", [t[0] - 0.13, t[1] + 0.07, t[2] + 0.11])]; };
/** the long peel that brings the hollow balls out of the fire: position of its plate (metres) */
export const TOSS = 553;
export const PEEL = (F: number): P3 => { const o = ramp(F, 493, 515), fl = F >= TOSS - 5 ? 0.05 * ramp(F, TOSS - 5, TOSS - 1) : 0, up = F >= TOSS ? 0.16 * Math.sin(Math.PI * clamp((F - TOSS + 1) / 10)) : 0; return [-3.75, 1.2 - fl + up + 0.004 * Math.sin(F * 0.3), mix(-0.75, -0.22, o)]; };
/** the four balls land as eyes: frame, doll (x from the furnace), colour, which eye */
export const LAND = [[568, -0.42, "black", -1], [572, -0.42, "black", 1], [589, 0.42, "blue", -1], [593, 0.42, "blue", 1]] as [number, number, "black" | "blue", 1 | -1][];
const furnaceMaker = (F: number): On[] => { const q: [number, number] = [-4.86, -0.3], p = PEEL(F), a = A(MAKER, stance({ at: q, turn: 0.75, weight: -1, lean: [0.06, 0.05 + breathe(F)], head: { turn: 0.5, tilt: k1(F, [[469, -0.06], [553, 0.12, 5], [568, -0.08, 5]]) }, handR: [0.3, 0.7, 0.5], handL: [-0.4, 0.7, 0.5], face: at<Face>(F, [[469, FACE.flat], [529, { ...FACE.flat, mouth: "smirk" }], [TOSS, FACE.awe], [572, FACE.happy], [593, FACE.laugh]]) }), q); reach(a, "R", [p[0] - 0.98, p[1] - 0.08, p[2] + 0.2]); return [reach(a, "L", [p[0] - 0.66, p[1] - 0.05, p[2] + 0.14])]; };

// ------------------------------------------------------------------ 4 · the dock
export const LID_OFF = 666;
export const CRATE = (F: number): P3 => { const k = clamp((F - 604) / 36), y = F < 640 ? 1.75 * (1 - k * k) : 0.07 * Math.abs(Math.sin((F - 640) * 0.45)) * Math.max(0, 1 - (F - 640) / 12); return [X.dock - 0.45, y, -0.85]; };
/** the stone-cut eye against the wheel; on "lapidario" he shows it */
export const GEM = (F: number): P3 => { const k = ramp(F, 725, 730); return [X.dock + mix(2.08, 2.16, k) + 0.006 * Math.sin(F * 2.1) * (1 - k), mix(1.14, 1.28, k), mix(0.13, 0.22, k)]; };
const dock = (F: number): On[] => { const K = X.dock, q: [number, number] = [K + 0.5, -0.62], hop = F >= LID_OFF && F < 700 ? Math.abs(Math.sin((F - LID_OFF) * 0.3)) : 0, up = k1(F, [[604, 0], [636, 0.4, 4], [645, 0, 5], [662, 1, 5]]);
  const s = A(SELLER, stance({ at: q, turn: -0.2, weight: 1, hipY: 1.14 - 0.06 * hop, lean: [0, -0.08 * up + breathe(F)], head: { turn: k1(F, [[604, -0.3], [655, 0, 6]]), tilt: k1(F, [[604, 0.1], [643, -0.14, 5], [662, 0.1, 5], [680, -0.12, 6], [694, 0.12, 6]]) }, handR: [mix(0.55, 0.85, up), mix(0.35, 1.4, up) + 0.08 * hop, 0.3], handL: [mix(-0.5, -0.85, up), mix(0.35, 1.35, up) - 0.08 * hop, 0.3], face: at<Face>(F, [[604, FACE.proud], [636, FACE.awe], [645, FACE.greedy], [662, FACE.laugh], [686, FACE.greedy]]) }), q, { hat: { up: F >= 640 && F < 652 ? 0.2 * Math.sin((Math.PI * (F - 640)) / 12) : 0 } });
  const l: [number, number] = [K + 2.5, -0.5], g = F >= 704 ? 1 : 0, a = A(LAPIDARY, stance({ at: l, turn: -0.5, weight: -1, lean: [-0.1, 0.1 + 0.02 * g * Math.sin(F * 1.7)], head: { turn: -0.4, tilt: 0.1 + 0.02 * Math.sin(F * 1.9) }, handR: [0.4, 0.7, 0.6], handL: [-0.3, 0.7, 0.6], face: at<Face>(F, [[604, FACE.flat], [704, FACE.effort], [726, FACE.wild]]) }), l); const e = GEM(F); reach(a, "R", [e[0] + 0.05, e[1] - 0.05, e[2] - 0.03]); reach(a, "L", [K + 2.36, 0.95, 0.06]); return [s, a]; };

// ------------------------------------------------------------------ 5 · the snowy door
export const FALL = 766, SLAM = 822, SNOW = 828, DOOR_OPEN = (F: number) => 1 - ramp(F, SLAM, SLAM + 5);
export const MAID_AT: [number, number] = [-0.5, 0.24];
const door = (F: number): On[] => { const K = X.door, q: [number, number] = [K + MAID_AT[0], MAID_AT[1]], cry = F >= 798, y1 = m2D(DOOR.stepH);
  const a = A(MAID, stance({ at: q, y: y1, turn: 0.1, weight: 1, hipY: 1.14 - 0.2 * ramp(F, SNOW, SNOW + 3), lean: [0.02, k1(F, [[742, 0], [FALL + 2, 0.1, 5], [790, 0, 6]])], head: { turn: k1(F, [[742, 0], [794, 0.3, 5], [810, 0, 5]]), tilt: k1(F, [[742, 0.1], [756, -0.1, 6], [FALL + 2, 0.06, 4], [798, -0.12, 5]]) + (cry ? 0.03 * Math.sin(F * 0.9) : 0) }, handR: k3(F, [[742, [0.3, 0.62, 0.5]], [FALL + 3, [0.6, 0.95, 0.5], 4], [798, [0.28, 0.8, 0.6], 5]]), handL: k3(F, [[742, [-0.3, 0.62, 0.5]], [FALL + 3, [-0.75, 0.8, 0.4], 4], [798, [-0.28, 0.8, 0.6], 5]]),
    face: at<Face>(F, [[742, FACE.happy], [FALL, FACE.awe], [782, FACE.guilty], [798, { ...FACE.sad, lid: 0.9 }], [SNOW, FACE.fear]]) }), q, { y: y1, eyes: [F < FALL ? { t: "gem", c: IRIS.yellow, dy: F >= FALL - 6 ? 0.02 * (F - FALL + 6) : 0, rot: 0.2 + 0.5 * ramp(F, 750, FALL) } : SOCKET, null] });
  const l: [number, number] = [K + 0.2, -1.76], y = m2D(DOOR.steps * DOOR.stepH), b = A(LADY, stance({ at: l, y, turn: -0.12, weight: -1, lean: [0, 0.05 + breathe(F)], head: { turn: -0.12, tilt: k1(F, [[742, 0.06], [772, -0.1, 4], [794, 0.1, 4], [806, -0.08, 5]]) }, handR: [0.45, 0.5, 0.3], handL: k3(F, [[742, [-0.45, 0.5, 0.3]], [772, [-0.3, 1.05, 0.5], 5], [790, [-0.8, 1.2, 0.4], 4], [804, [-0.66, 1.05, 0.4], 4], [809, [-0.8, 1.2, 0.4], 3], [816, [-0.4, 0.5, 0.2], 4]]), face: at<Face>(F, [[742, FACE.proud], [772, FACE.awe], [786, FACE.angry]]) }), l, { y }); return F >= SLAM + 3 ? [a] : [a, b]; /* the door hides her */ };

// ------------------------------------------------------------------ 6 · the clients limp back to the counter
const ARR: { x: number; dir: 1 | -1; n: number; f0: number; z: number }[] = [{ x: 3.52, dir: 1, n: 5, f0: 808, z: 0.16 }, { x: 4.4, dir: -1, n: 5, f0: 836, z: 0.16 }, { x: 3.09, dir: 1, n: 4, f0: 868, z: 0.46 }, { x: 4.82, dir: -1, n: 4, f0: 884, z: 0.46 }];
export const CL_DROP = 984;
const clients = (F: number): On[] => ARR.map((r, i) => {
  const L = 0.62, go = ((r.n - 1) * L + 0.14) * D_SCALE, s = stepWalk({ f0: r.f0, origin: [m2D(r.x - r.dir * go), m2D(r.z)], heading: (r.dir * Math.PI) / 2, L, width: 0.16, steps: r.n, height: 1.14, drop: 0.16 }, F), end = r.f0 + r.n * 10.6, kn = ramp(F, 928 + i * 4, 936 + i * 4), t = mix(r.dir * 0.95, -0.28 * Math.sign(r.x - COUNTER.x), ramp(F, end - 6, end + 4)), beg = Math.sin(F * 0.5 + i), limp = s.env * Math.cos(s.phi), c: V3 = [s.hips[0], s.hips[1] - 0.5 * kn, s.hips[2] + 0.16 * kn];
  const pose: Pose3 = { hips: c, turn: t, lean: [0.14 * limp, 0.08 + 0.05 * kn * beg], head: { turn: t * 0.6, tilt: 0.16 * limp + 0.08 * kn * Math.sin(F * 0.25 + i * 2) }, footR: s.footR, footL: s.footL, kneePoleR: dl(t, 0.7, 0, 1), kneePoleL: dl(t, -0.7, 0, 1), handR: local(c, t, mix(0.42, 0.1, kn), mix(0.36 + 0.2 * limp, 0.86 + 0.07 * beg, kn), mix(0.3, 0.56, kn)), handL: local(c, t, mix(-0.5, -0.06, kn), mix(0.5 - 0.2 * limp, 0.86 + 0.07 * beg, kn), mix(0.3, 0.56, kn)),
    face: kn > 0.5 ? (F >= CL_DROP && i === 0 ? FACE.awe : i % 2 ? FACE.sad : { ...FACE.cry, eyes: "chevron" }) : { ...FACE.sad, brows: { ang: 0.45, height: 0.08 } } };
  const E: Eye[] = [F >= CL_DROP ? SOCKET : { t: "gem", c: IRIS.yellow, s: 1.15, rot: 0.3, dy: -0.02 }, { t: "gem", c: IRIS.red, s: 0.95, dx: 0.02, dy: 0.03, rot: Math.floor(F / 3) * 0.15 }, { t: "gem", c: IRIS.green, s: 1.4, dy: -0.03 }, { t: "gem", c: IRIS.yellow, s: 0.8, dy: 0.05, rot: 0.9 }]; return A(CLIENTS[i], pose, [r.x, r.z], { eyes: [E[i], null] }); });
export const LOUPE_ON = 962;
export const LOUPE6 = (F: number): P3 => [COUNTER.x - 0.1 + 0.03 * Math.sin(F * 0.12), 1.33 + 0.012 * Math.sin(F * 0.2), -0.52];
const counterMaker = (F: number): On => { const q: [number, number] = [COUNTER.x, -1.12], a = A(MAKER, stance({ at: q, turn: 0, weight: 1, lean: [k1(F, [[837, 0], [870, -0.05, 8], [900, 0.06, 8], [930, 0, 8]]), 0.04 + breathe(F)], head: { turn: k1(F, [[837, -0.4], [862, 0.4, 5], [884, -0.45, 5], [904, 0.45, 5], [928, 0, 5]]), tilt: k1(F, [[837, 0.05], [870, -0.1, 6], [928, 0.12, 5], [950, -0.06, 5], [997, 0.1, 4]]) }, handR: [0.6, 0.72, 0.5], handL: [-0.6, 0.72, 0.5], face: blink(F, at<Face>(F, [[837, FACE.flat], [862, FACE.doubt], [904, { ...FACE.awe, mouthScale: 1 }], [928, FACE.doubt], [LOUPE_ON, { ...FACE.fear, eyes: "moon", lid: 0.9 }], [997, FACE.angry]]), [850, 893, 940]) }), q), l = LOUPE6(F); return reachK(a, "R", [l[0] - 0.02, l[1] - 0.3, l[2]], ramp(F, LOUPE_ON - 6, LOUPE_ON)); };

// ------------------------------------------------------------------ 8 · blow, tint, fire; never a blade (f1179-1308)
export const SLAP = 1290;
/** the pipe: mouth end, tip, radius of the glass, how stretched, heat, blue */
export const PIPE8 = (F: number): { a: P3; b: P3; r: number; sx: number; heat: number; tint: number } => { const k = ramp(F, 1238, 1248), a: P3 = [mix(-4.36, -4.3, k), mix(1.235, 1.08, k), mix(0.42, 0.34, k)], b: P3 = [mix(-3.55, -3.84, k), mix(1.2, 1.12, k) + 0.012 * Math.sin(F * 0.3) * k, mix(0.42, -0.3, k)]; return { a, b, r: 0.04 + 0.15 * ramp(F, 1184, 1208) - 0.025 * k, sx: 1 + 0.16 * Math.sin(F * 0.35) * (1 - ramp(F, 1205, 1215)), heat: Math.max(0.9 * (1 - ramp(F, 1200, 1218)), 0.26 * k * (0.8 + 0.2 * Math.sin(F * 0.5))), tint: ramp(F, 1217, 1234) }; };
const blow = (F: number): On[] => { const q: [number, number] = [-4.62, 0.12], P = PIPE8(F), L = (t: number): P3 => [0, 1, 2].map((i) => mix(P.a[i], P.b[i], t)) as P3, puffing = F < 1214;
  const a = A(MAKER, stance({ at: q, turn: 0.5, weight: -1, lean: [0.04, 0.02 + breathe(F)], head: { turn: puffing ? 0.36 : k1(F, [[1214, 0.36], [1238, 0.5, 8], [1282, 0.7, 4]]), tilt: k1(F, [[1179, 0], [1192, 0.1, 6], [1214, -0.06, 6], [1282, 0.12, 4]]) }, handR: [0.3, 0.7, 0.5], handL: [-0.4, 0.7, 0.5], face: at<Face>(F, [[1179, { ...FACE.effort, mouth: "o", mouthScale: 0.9, mouthOpen: 0.7 }], [1214, FACE.happy], [1240, FACE.proud], [1282, FACE.angry], [1298, FACE.proud]]) }), q);
  reach(a, "R", L(0.14)); const sl = ramp(F, SLAP - 7, SLAP) * (1 - ramp(F, SLAP + 4, SLAP + 12)), h = L(0.45); reach(a, "L", [mix(h[0], -3.26, sl), mix(h[1], 1.16, sl) + 0.1 * Math.sin(Math.PI * sl), mix(h[2], 0.5, sl)]); if (F < 1226) return [a];
  const n = 5, f0 = 1226, Lg = 0.62, go = ((n - 1) * Lg + 0.14) * D_SCALE, x = -3.14, s = stepWalk({ f0, origin: [m2D(x + go), m2D(0.28)], heading: -Math.PI / 2, L: Lg, width: 0.16, steps: n, height: 1.14, drop: 0.1 }, F), t = mix(-0.8, -0.35, ramp(F, f0 + 46, f0 + 54)), up = ramp(F, 1274, 1280), hit = ramp(F, SLAP, SLAP + 4);
  const b = A(BOY, { hips: s.hips, turn: t, lean: [0.12 * hit, 0.02], head: { turn: t * 0.7, tilt: mix(0.12 * up, -0.18, hit) }, footR: s.footR, footL: s.footL, handR: local(s.hips, t, mix(0.4, 0.5, up), mix(0.5, 1.25, up * (1 - 0.5 * hit)), 0.5), handL: local(s.hips, t, -0.5, 0.4 + 0.5 * hit, 0.3), face: F >= SLAP ? FACE.awe : FACE.wild }, [x, 0.28]), q0 = Math.max(0, F - SLAP - 3); if (q0) { const d: V3 = [0.27 * q0, 0.17 * q0 - 0.006 * q0 * q0, 0.02 * q0], mv = (v: V3): V3 => [v[0] + d[0], v[1] + d[1], v[2] + d[2]], p = b.pose; b.pose = { ...p, hips: mv(p.hips), footR: { ...p.footR, p: mv([p.footR.p[0] - 0.2, p.footR.p[1] + 0.1, p.footR.p[2] + 0.2]) }, footL: { ...p.footL, p: mv([p.footL.p[0] - 0.25, p.footL.p[1] + 0.25, p.footL.p[2] + 0.3]) }, handR: mv(p.handR), handL: mv(p.handL) }; b.piv = mv(b.piv); } return [a, b]; };

// ------------------------------------------------------------------ 9 · across the ocean
export const PAINTED = [1444, 1461, 1476, 1490];
const beach = (F: number): On[] => { const q: [number, number] = [X.beach + 1.24, 0.8], j = F >= 1440 ? Math.abs(Math.sin((F - 1440) * 0.28)) : 0, up = ramp(F, 1438, 1444); return [A(GIRL, stance({ at: q, turn: -0.25, weight: 1, hipY: 1.14 - 0.1 * (1 - j) * up, lean: [0, breathe(F)], head: { turn: -0.4, tilt: k1(F, [[1387, 0.06], [1410, -0.12, 6], [1440, 0.1, 5], [1470, -0.1, 6]]) }, handR: [mix(0.45, 0.4, up), mix(0.35, 1.1, up) + 0.1 * j, 0.4], handL: [mix(-0.45, -0.62, up), mix(0.35, 1.2, up) - 0.1 * j, 0.35], face: at<Face>(F, [[1387, FACE.flat], [1404, FACE.awe], [1440, FACE.wild], [1470, FACE.love]]) }), q)]; };
/** one giant hand per pair of dolls: where its brush touches (painting order: doll 0, 2, 1, 3) */
export const GIANT = (F: number, side: -1 | 1): P3 => { const K = X.beach, e = (i: number): P3 => [K - 0.75 + i * 0.5, 1.24, 1.06], idle: P3 = [K + side * 0.5, 2.1, 0.8], inn = ramp(F, 1385, 1412), far: P3 = [K + side * 1.5, 3.3, -3.6], i0 = side < 0 ? 0 : 1, f = [PAINTED[i0], PAINTED[i0 + 2]], g = side < 0 ? [0, 1] : [2, 3]; let p: P3 = [0, 1, 2].map((i) => mix(far[i], idle[i], inn)) as P3; const go = (t: P3, k: number) => { p = p.map((v, i) => mix(v, t[i], k)) as P3; };
  go(e(g[0]), ramp(F, f[0] - 12, f[0] - 2)); go([e(g[0])[0], 1.5, 1.22], ramp(F, f[0] + 5, f[0] + 10)); go(e(g[1]), ramp(F, f[1] - 9, f[1] - 2)); go([e(g[1])[0], 1.62, 1.2], ramp(F, f[1] + 6, f[1] + 12)); const w = [0, 1].reduce((s, j) => s + ramp(F, f[j] - 3, f[j]) * (1 - ramp(F, f[j] + 3, f[j] + 6)), 0); return [p[0] + 0.03 * w * Math.cos(F * 1.1), p[1] + 0.02 * w * Math.sin(F * 1.1), p[2]]; };

// ------------------------------------------------------------------ 10 · nine doctors
const DOCS: [number, number, number][] = [[-0.74, -0.98, 0], [0.74, -0.98, 0], [-0.2, -1.56, 0.62], [-1.02, -0.28, 0], [1.02, -0.28, 0], [-0.62, -1.62, 0.34], [0.5, -1.62, 0.4], [-1.16, -1.42, 0.3], [1.16, -1.42, 0.3]];
/** doctor → centre of his loupe, from the middle of the club */
export const LOUPES10: [number, P3][] = [[3, [-0.31, 1.3, -0.42]], [4, [0.33, 1.2, -0.42]]];
export const WIN_F = 1578;
const cards = (F: number): On[] => {
  const K = X.club, q: [number, number] = [K, -1.0], w = ramp(F, WIN_F, WIN_F + 5), lx = k1(F, [[1503, 0], [1514, -0.9, 3], [1526, 0.9, 3], [1540, -0.6, 3], [1552, 0.7, 3], [1564, 0, 3]]), he = A(HE, stance({ at: q, turn: 0, weight: 1, hipY: 1.12, lean: [0, 0.02 + breathe(F)], head: { turn: 0.15 * lx, tilt: k1(F, [[1503, 0.03], [1526, -0.05, 5], [1552, 0.05, 5], [WIN_F, -0.1, 5]]) }, handR: [0.3, 0.55, 0.62], handL: [-0.3, 0.55, 0.62], face: at<Face>(F, [[1503, CALM], [1526, NERV], [1564, CALM], [WIN_F, GRIN]]) }), q, { eyes: [BLUE([lx, 0]), BLUE([lx, 0])] });
  reach(he, "R", [K - 0.2, mix(1.0, 0.82, w), mix(-0.5, -0.4, w)]); reach(he, "L", [K + mix(0.17, 0.3, w), mix(0.98, 0.84, w), mix(-0.52, -0.4, w)]);
  return [he, ...DOCS.map((d, i) => [d, i] as const).filter(([, i]) => F >= 1506 + i * 4).map(([[x, z, y], i]) => { const f0 = 1506 + i * 4, k = ramp(F, f0, f0 + 10), s = Math.sign(x) || 1, side = Math.abs(x) > 0.6, p: [number, number] = [K + x + s * (side ? 1.0 : 1.9) * (1 - k), z], yy = y + 0.34 * Math.sin(Math.PI * clamp((F - f0) / 12)), t = -0.55 * s * (side ? 1 : 0), sh = ramp(F, 1584 + (i % 3), 1589 + (i % 3)), sw = Math.sin(F * 0.16 + i * 1.7);
    const a = A(DOCTORS[i], stance({ at: p, y: yy, turn: t, weight: i % 2 ? 1 : -1, lean: [-s * (side ? 0.2 : 0.02) * (1 - 0.6 * sh) + 0.02 * sw, 0.1 - 0.1 * sh], head: { turn: t, tilt: 0.1 * sw + 0.12 * s * (side ? 1 : 0.3), dy: 0.07 * sh }, handR: [mix(0.4, 0.72, sh), mix(0.55, 0.9, sh), 0.35], handL: [mix(-0.4, -0.72, sh), mix(0.55, 0.9, sh), 0.35], face: F >= 1584 ? { ...FACE.doubt, lid: 0.8, brows: { ang: 0.35, height: 0.13 } } : [FACE.doubt, FACE.awe, { ...FACE.flat, lid: 0.35 }][(i + Math.floor(F / 26)) % 3] }), p, { y });
    const l = LOUPES10.find((c) => c[0] === i)?.[1]; return l ? reachK(a, l[0] > 0 ? "R" : "L", [K + l[0] + 0.16 * Math.sign(l[0]), l[1] - 0.2, l[2]], k) : a; })]; };

// ------------------------------------------------------------------ 11 · three years in the same bed
const inBed = (who: Member, x: number, o: Partial<Stance> & { face: Face }, eyes?: Eyes2): On => { const q: [number, number] = [X.bed + x, BED.head + 0.36], g = o.turn ?? 0, c: V3 = [m2D(q[0]), m2D(BED.top) + 0.02, m2D(q[1])], ft = (s: number) => ({ p: local(c, 0, 0.16 * s, 0.06, 1.2), heading: 0 }); return A(who, { hips: c, turn: g, lean: o.lean, head: o.head, footR: ft(1), footL: ft(-1), kneePoleR: [0, 0.2, 1], kneePoleL: [0, 0.2, 1], handR: local(c, g, ...(o.handR ?? ([0.42, 0.5, 0.5] as V3))), handL: local(c, g, ...(o.handL ?? ([-0.42, 0.5, 0.5] as V3))), face: o.face }, q, { y: c[1], eyes }); };
export const EYE_OUT = 1650, PLOP = 1662;
export const EYE11 = (F: number): P3 | null => { const K = X.bed; if (F < EYE_OUT || F >= PLOP) return null; const k = ramp(F, EYE_OUT + 1, PLOP - 3); return [mix(K + 0.5, K + 1.5, k), mix(1.4, 1.36, k) + 0.12 * Math.sin(Math.PI * k), mix(-0.6, -0.58, k)]; };
export const CANDLE = (F: number): P3 => { const K = X.bed, k = ramp(F, 1598, 1606), m = Math.sin(F * 0.16), d = ramp(F, 1634, 1644); return [K + mix(mix(-0.06, 0.1, k) + 0.03 * m, -1.0, d), mix(1.0 + 0.04 * Math.sin(F * 0.11), 0.9, d), mix(-0.52, -0.5, d)]; };
const bed = (F: number): On[] => {
  const sl = F >= 1642, d = ramp(F, 1634, 1644), z = Math.sin(F * 0.12), w = inBed(WIFE, -0.46, { turn: mix(0.5, -0.2, d), lean: [mix(0.2, -0.1, d), 0.03 + 0.015 * z], head: { turn: mix(0.55, -0.25, d), tilt: mix(-0.1 + 0.05 * Math.sin(F * 0.15), 0.34, d), dy: sl ? 0.015 * z : 0 }, handR: [0.4, 0.45, 0.5], handL: [-0.4, 0.5, 0.5], face: sl ? { ...FACE.sleep, mouthOpen: 0.5 + 0.3 * z } : at<Face>(F, [[1598, FACE.doubt], [1616, { ...FACE.doubt, lid: 0.3 }], [1626, FACE.flat], [1634, FACE.happy]]) }), c = CANDLE(F); reach(w, "L", [c[0], c[1] + 0.03, c[2]]);
  const lk: [number, number] = F < 1634 ? [k1(F, [[1598, -0.9], [1612, 0.2, 3], [1622, -0.9, 3]]), 0] : F < 1650 ? [-1, 0] : F < 1670 ? [0.9, -0.3] : [k1(F, [[1670, 0.9], [1680, -0.2, 3]]), 0];
  const h = inBed(HE_BED, 0.58, { turn: 0, lean: [k1(F, [[1598, 0.06], [1606, 0.14, 5], [1636, 0, 6], [1652, 0.08, 5], [1668, 0, 6]]), 0.02 + breathe(F)], head: { turn: 0.14 * lk[0], tilt: k1(F, [[1598, -0.04], [1612, -0.12, 5], [1638, 0.06, 5], [1674, -0.08, 5]]) }, face: at<Face>(F, [[1598, NERV], [1634, HF({ mouth: "line", brows: { ang: 0.3, height: 0.1 } })], [1646, HF({ mouth: "wavy", brows: { ang: -0.2, height: 0.02 } })], [1653, HF({ mouth: "o", mouthScale: 0.9 })], [1666, CALM], [1678, GRIN]]) }, [F >= EYE_OUT ? SOCKET : BLUE(lk), BLUE(lk)]), e = EYE11(F);
  if (e) reach(h, "L", [e[0], e[1] + 0.05, e[2] + 0.03]); else if (F < PLOP) reachK(h, "L", [X.bed + 0.5, 1.45, -0.57], ramp(F, 1641, EYE_OUT)); else reachK(h, "L", [X.bed + 1.5, 1.42, -0.55], 1 - ramp(F, PLOP + 3, PLOP + 11)); return [w, h]; };

// ------------------------------------------------------------------ 12 · four hundred eyes, the big doll, the loop
export const STARE = 1793, PUSH_EYE = 1866;
const DX = BIG.at[0], DY = 0.735 * BIG.s, DZ = BIG.at[1] + 0.2 * BIG.s;
/** a = the eye he sinks; b = the one that stays next to the empty socket (same place as the one of f0) */
export const EYES12 = (F: number): { a: P3 | null; b: P3 } => { const g = 0.003 * Math.sin(F * 0.2), k = ramp(F, 1846, 1857), ky = ramp(F, 1855, PUSH_EYE - 3), home: P3 = [DX - 0.64, 0.78, 0.95], end: P3 = [DX - 0.24, DY + 0.01, BIG.at[1] + 0.3], c = ramp(F, 1884, 1902); return { a: F >= PUSH_EYE ? null : [mix(DX - 0.46, DX + 0.12, k) - 0.023 * ky, mix(0.76, DY, ky) + g, mix(1.04, DZ + 0.05, ky)], b: [mix(home[0], end[0], c), mix(home[1], end[1], c) + g, mix(home[2], end[2], c)] }; };
const last = (F: number): On[] => {
  const q: [number, number] = [DX - 0.74, 0.56], E = EYES12(F), scared = F >= STARE + 4 && F < 1828, tk = ramp(F, 1873, 1883), rl = ramp(F, 1886, 1894);
  const a = A(BOY, stance({ at: q, turn: 0.4, weight: 1, lean: [k1(F, [[1695, 0], [1846, 0.12, 8], [1872, 0.04, 8]]), 0.03 + breathe(F)], head: { turn: scared ? -0.1 : 0.45, tilt: k1(F, [[1695, 0.08], [1740, -0.08, 8], [STARE + 4, 0.12, 4], [1828, -0.1, 6], [1868, 0.12, 5], [1902, -0.06, 8]]), dy: scared ? -0.05 : 0 }, handR: [0.4, 0.6, 0.45], handL: [-0.4, 0.7, 0.5], face: blink(F, at<Face>(F, [[1695, FACE.flat], [STARE + 4, FACE.fear], [1828, { ...FACE.flat, mouth: "o", mouthScale: 0.7 }], [PUSH_EYE, FACE.happy], [1884, FACE.love]]), [1720, 1760, 1836]) }), q);
  reach(a, "R", [mix(E.b[0], DX - 0.75, rl), mix(E.b[1] - 0.1, 0.6, rl), E.b[2]]);
  if (E.a) reach(a, "L", [E.a[0] - 0.03, E.a[1] - 0.1, E.a[2] + 0.02]); else { const p: P3 = [DX + 0.06, DY - 0.1, DZ + 0.1], t: P3 = [E.b[0] - 0.01, E.b[1] - 0.095, E.b[2] - 0.01]; reach(a, "L", p.map((v, i) => mix(v, t[i], tk) + (i === 2 ? 0.1 * Math.sin(Math.PI * tk) : 0)), 0.04); } return [a]; };

/** held things that go into or come out of something on purpose: frame when they change hands */
export const CUT_HIDE: [string, number][] = [["eye to the glass", EYE_OUT], ["eye to the glass", PLOP], ["window eye", TAKE7], ["loupe", 956]];
/** frame 9000: the thumbnail pose */
export const THUMB_EYE: P3 = [-0.36, 1.2, -0.2];
const thumb = (): On[] => { const a = heSit(0, HF({ mouth: "smile", mouthScale: 1.6, brows: { ang: -0.2, height: 0.16 } }), { turn: 0, tilt: 0.06 }, [SOCKET, BLUE([-0.8, -0.1], { s: 1.12 })]); return [reach(a, "R", [THUMB_EYE[0], THUMB_EYE[1] - 0.17, THUMB_EYE[2] - 0.03])]; };
const raw = (F: number): On[] => (F >= 9000 ? thumb() : F < CUT.club ? sitting(F) : F < CUT.dolls ? club(F) : F < CUT.dock ? [...(F < 490 ? boyPaints(F) : []), ...(F >= 466 ? furnaceMaker(F) : [])] : F < CUT.door ? dock(F) : F < CUT.counter ? door(F) : F < CUT.window ? [counterMaker(F), ...clients(F)] : F < CUT.furnace ? perfect(F) : F < CUT.beach ? (F < 1325 ? blow(F) : []) : F < CUT.cards ? beach(F) : F < CUT.bed ? cards(F) : F < CUT.eyes ? bed(F) : last(F));
let memo: { F: number; on: On[] } | null = null;
export const actorsAt = (F: number): On[] => { if (memo?.F === F) return memo.on; const on = raw(F); memo = { F, on }; return on; };

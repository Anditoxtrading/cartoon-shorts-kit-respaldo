// La piel azotada · THE PLAY: who is on at every frame and what each one does. Pure functions of the frame. Places in METRES, hands from the hips
// in D as [right, up, front]. Comments inside code lines are /* */ only.
import * as THREE from "three";
import { local, solvePose, type Pose3, type V3, type Face } from "../../kit/character/skeleton";
import { clamp, ramp, mix, smooth, blinkAt } from "../../kit/character/motion";
import { GUARD, JUDGE, SALT, SCRIBE, WOOD, type Member } from "./cast";
import { D_SCALE, m2D, SKIN, AT, CUT, DAIS, END, X, type P3 } from "./layout";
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

const PI = Math.PI;
const unit = (a: number[]): P3 => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
export const lerp3 = (a: number[], b: number[], k: number): P3 => [0, 1, 2].map((i) => mix(a[i], b[i], k)) as P3;
const hump = (F: number, f: number, d: number, a = 1) => (F <= f || F >= f + d ? 0 : a * Math.sin((PI * (F - f)) / d));
const K3 = (F: number, ks: [number, number[], number?][]): P3 => kf(F, ks) as P3;
const K2 = (F: number, ks: [number, number[], number?][]) => kf(F, ks) as [number, number];
const K1 = (F: number, ks: [number, number, number?][]) => k1(F, ks);
type XZ = [number, number];
type W2 = { at: XZ; y?: number; turn?: number; weight?: 1 | -1; open?: number; hipY?: number; lean?: [number, number]; tilt?: number; look?: number; face: Face; R: number[]; L: number[]; feet?: [P3, P3] };
/** a standing person whose two hands are points of the world (metres); feet = two points of the floor (metres) when walking */
const man = (F: number, who: Member, o: W2, p = 0): On => { const y = m2D(o.y ?? 0), a = A(who, stance({ at: o.at, y, turn: o.turn ?? 0, weight: o.weight ?? -1, open: o.open ?? 0.08, hipY: (o.hipY ?? 1.13) + breathe(F, p), lean: o.lean ?? [0, 0.02], head: { tilt: o.tilt ?? 0, turn: o.look }, handR: [0.5, 0.2, 0.2], handL: [-0.5, 0.2, 0.2], face: o.face }), o.at, { y });
  if (o.feet) a.pose = { ...a.pose, footR: { ...a.pose.footR, p: toL(a, o.feet[0]) }, footL: { ...a.pose.footL, p: toL(a, o.feet[1]) } };
  return reach(reach(a, "L", o.L), "R", o.R); };
/** walking from one point to another: feet stay planted while the body passes over them */
export const walker = (F: number, from: XZ, to: XZ, f0: number, f1: number, floor = 0, step = 0.3): { at: XZ; feet?: [P3, P3]; bob: number } => {
  const u = clamp((F - f0) / (f1 - f0)), at: XZ = [mix(from[0], to[0], u), mix(from[1], to[1], u)];
  if (F <= f0 || F >= f1) return { at, bob: 0 };
  const n = Math.max(1, Math.round(Math.hypot(to[0] - from[0], to[1] - from[1]) / step)), q = u * n;
  const feet = [0, 1].map((k) => { const qq = q + k * 0.5, i = Math.floor(qq), r = qq - i, s = (j: number) => clamp((j - k * 0.5 + 0.25) / n), sw = r < 0.5 ? 0 : smooth((r - 0.5) * 2), w = mix(s(i), s(i + 1), sw);
    return [mix(from[0], to[0], w) + (k ? 0.16 : -0.16), floor + 0.017 + 0.09 * Math.sin(PI * sw), mix(from[1], to[1], w) + 0.04] as P3; }) as [P3, P3];
  return { at, feet, bob: 0.05 * Math.abs(Math.sin(q * 2 * PI)) }; };

// ------------------------------------------------------------------ the salt that fills the court (metres above the flags)
export const SALT_Y = (F: number) => (F < CUT.snow - 12 ? -0.1 : F < CUT.after ? mix(-0.02, 0.33, ramp(F, CUT.snow - 6, 1086)) : -0.1);
/** frames where the pole lands on the skin */
export const HITS = [17, 43, 64, 604, 641, 661, 673, 685, 697, 878];
export const hit = (F: number) => HITS.reduce((a, f) => a + hump(F, f, 7, 1), 0);
/** where the skin is: centre, how it stands (rx), roll (rz), stretch in x, size */
export type SkinS = { p: P3; rx: number; rz: number; sx: number; s: number };
const REST_SKIN: P3 = [SKIN.x, SKIN.y + 0.147, SKIN.z];
const ON_MAT: SkinS = { p: REST_SKIN, rx: 0.62, rz: 0, sx: 1, s: 1.06 };
export const SKINS = (F: number): SkinS => {
  if (F >= CUT.tug && F < CUT.loads) { const t = Math.sin((F - 99) * 0.3), pull = F < 113 ? 0.3 : 1; return { p: [0.1 * t * pull, 1.04 + 0.03 * Math.abs(t), -0.08], rx: 1.38, rz: 0.08 * t, sx: 1.02 + 0.16 * Math.abs(t) * pull + 0.1 * ramp(F, 147, 153), s: 0.84 }; }
  if (F >= CUT.loads && F < CUT.ask) { const onS: P3 = [-0.42, 1.12, -0.14], onW: P3 = [0.42, 1.12, -0.14], mid: P3 = [0, 1.04, -0.1];
    const p = K3(F, [[202, mid], [262, onS, 9], [283, onW, 8], [295, mid, 8]]); return { p, rx: 1.38, rz: K1(F, [[202, 0], [262, 0.45, 9], [283, -0.45, 8], [295, 0, 8]]), sx: 1 + hump(F, 283, 14, 0.2), s: 0.72 }; }
  if (F >= CUT.mat && F < CUT.hits) { const up: P3 = [0, 1.34, -0.3], k = ramp(F, 484, 500), d = ramp(F, 510, 517); return d > 0 ? { ...ON_MAT, p: lerp3(up, REST_SKIN, d), rx: mix(1.3, 0.62, d) } : { ...ON_MAT, p: lerp3(REST_SKIN, up, k), rx: mix(0.62, 1.3, k) }; }
  const j = hit(F); return { ...ON_MAT, p: [REST_SKIN[0], REST_SKIN[1] + 0.07 * j, REST_SKIN[2]], rz: 0.06 * j * (F % 2 ? 1 : -1), s: 1.06 + 0.04 * j }; };

/** the pole: where the hand holds it and where it points; long = the longest one in the court */
export type StaffS = { p: P3; d: P3; long: boolean };
const F0_STAFF: StaffS = { p: [0.45, 1.76, -0.16], d: unit([0.42, 0.9, 0.05]), long: false };
/** turn a direction into another by its angle in the picture plane (a straight blend of opposite directions flips in one frame) */
const swing = (a: number[], b: number[], k: number): P3 => { const A = Math.atan2(a[1], a[0]), la = Math.hypot(a[0], a[1]), lb = Math.hypot(b[0], b[1]); let d = Math.atan2(b[1], b[0]) - A; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI; if (d < -0.6 * Math.PI) d += 2 * Math.PI; const g = A + d * k, l = mix(la, lb, k); return unit([Math.cos(g) * l, Math.sin(g) * l, mix(a[2], b[2], k)]); };
/** hand and direction of a blow: up → down on the skin */
const blow = (F: number, hand: P3, up: P3, hits: number[], wind = 9): { p: P3; d: P3 } => { let k = 0; for (const f of hits) k = Math.max(k, F >= f - 3 && F <= f ? smooth((F - f + 3) / 3) : F > f && F < f + wind ? 1 - ramp(F, f + 2, f + wind) : 0);
  const down = unit([SKIN.x - hand[0], 0.97 - hand[1], SKIN.z + 0.02 - hand[2]]); return { p: hand, d: swing(up, down, k) }; };
export const STAFF = (F: number): StaffS => {
  const up = unit([0.42, 0.9, 0.05]);
  if (F < CUT.tug) return { ...blow(F, [0.45, 1.62, -0.22], up, [17, 43, 64]), long: false };
  if (F >= CUT.tug && F < CUT.mat) return { p: K3(F, [[99, [0.5, 1.45, -0.55]], [329, [0.36, 1.42, -0.4], 10]]), d: swing(up, unit([-0.72, -0.62, 0.2]), ramp(F, 329, 341) * (1 - ramp(F, 372, 384))), long: false };
  if (F >= CUT.mat && F < 529) return { p: [0.45, 1.5, -0.55], d: up, long: false };
  if (F >= CUT.mat && F < CUT.hits) { const k = ramp(F, 529, 552); return { p: lerp3([3.2, 2.22, -1.12], [0.3, 2.22, -1.1], k), d: unit(lerp3([1, 0.02, 0], [0.62, 0.78, 0], ramp(F, 560, 574))), long: true }; }
  if (F < CUT.reach) return { ...blow(F, [0.4, 1.58, -0.16], unit([0.26, 0.96, 0.08]), [604, 641, 661, 673, 685, 697], 9), long: true };
  if (F < CUT.grain) { const k = ramp(F, 802, 808); return { p: lerp3([0.64, 1.55, -0.34], [0.5, 1.18, -0.02], k), d: unit(lerp3([0.3, 0.95, 0.05], [-0.99, -0.12, 0], k)), long: true }; }
  if (F < CUT.snow) return { ...blow(F, [0.64, 1.6, -0.34], unit([0.3, 0.95, 0.05]), [878], 16), long: true };
  if (F < CUT.confess) return { p: [0.62, 1.4, -0.5], d: unit([0.15, 1, 0]), long: true };
  if (F < CUT.after) return { p: K3(F, [[1534, [0.5, 1.45, -0.5]], [1572, [0.48, 1.78, -0.35], 7]]), d: unit(K3(F, [[1534, [0.1, 1, 0]], [1572, [0.55, 0.84, 0], 7]])), long: true };
  const k = ramp(F, 1672, 1686), back = ramp(F, 1724, 1740), raised: StaffS = { p: [0.4, 1.86, -0.3], d: unit([-0.25, 0.97, 0.05]), long: false }, low: P3 = [0.45, 1.45, -0.4];
  return { p: lerp3(lerp3(low, raised.p, k), F0_STAFF.p, back), d: unit(lerp3(lerp3([0.2, 1, 0], raised.d, k), F0_STAFF.d, back)), long: false }; };

/** salt sack and firewood: position, turn and size */
export type Load = { p: P3; ry: number; s: number };
const SACK0: Load = { p: [-0.74, 0, 0.12], ry: 0.35, s: 1.1 }, BUNDLE0: Load = { p: [0.76, 0.07, 0.14], ry: -0.5, s: 1 };
export const SACK = (F: number): Load => {
  if (F >= CUT.loads && F < CUT.ask) { const k = ramp(F, 205, 218); return { p: lerp3(SACK0.p, [-1.02, 1.42, -0.16], k), ry: 0.35, s: 1.1 }; }
  if (F >= CUT.road && F < CUT.wool) { const c = ROADMAN(F); return { p: [c.at[0] + 0.36, 1.1 + c.bob + hump(F, 1282, 8, 0.03), -0.5], ry: 0.2, s: 1.55 }; }
  return SACK0; };
export const BUNDLE = (F: number): Load => {
  if (F >= CUT.loads && F < CUT.ask) { const k = ramp(F, 224, 237); return { p: lerp3(BUNDLE0.p, [1.05, 1.5, -0.16], k), ry: mix(-0.5, -0.15, k), s: 1 }; }
  return BUNDLE0; };
/** the salt carrier on the road, walking to the image left */
export const ROADMAN = (F: number) => walker(F, [X.road + 0.75, -0.3], [X.road - 0.75, -0.3], CUT.road - 8, CUT.wool + 8, 0, 0.2);

// ------------------------------------------------------------------ the people
const guard = (F: number, id: string, at: XZ, p: number, o: Partial<W2> = {}) => { const a = man(F, GUARD, { at, turn: at[0] < 0 ? 0.3 : -0.3, face: blink(F, FACE.flat, [30 + p * 9, 300 + p * 40, 900 + p * 50]), R: [at[0] + 0.26, 1.02, at[1] + 0.18], L: [at[0] - 0.28, 0.72, at[1] + 0.1], ...o }, p); a.id = id; return a; };
const court = (F: number): On[] => {
  const st = STAFF(F), sk = SKINS(F), sy = Math.max(0, SALT_Y(F)), blink0 = (f: Face, w: number[]) => blink(F, f, w);
  const half = 0.4 * sk.sx * sk.s;
  // --- judge
  let jf = blink0(FACE.effort, []), jL: number[] = [-0.34, 1.24, -0.45], jR: number[] = st.p, jlean: [number, number] = [0, 0.06], jtilt = 0, jlook = 0.05;
  if (F >= CUT.tug && F < CUT.loads) { jf = blink0(at(F, [[99, FACE.doubt], [147, FACE.flat], [178, FACE.doubt]]), [130, 188]); jlean = [0, 0]; jtilt = 0.08 * Math.sin((F - 99) * 0.3); }
  else if (F >= CUT.loads && F < CUT.ask) { jf = blink0(FACE.flat, [240, 290]); jlook = K1(F, [[202, -0.3], [234, 0.3, 6], [260, 0, 6]]); }
  else if (F >= CUT.ask && F < CUT.mat) { jf = blink0(at(F, [[309, FACE.flat], [329, FACE.sly], [384, FACE.proud], [433, FACE.flat]]), [318, 446]); jlook = K1(F, [[309, 0], [392, -0.4, 6]]); jtilt = K1(F, [[309, 0], [359, 0.14, 8], [400, 0, 8]]); }
  else if (F >= CUT.mat && F < CUT.hits) { jf = F < 484 ? FACE.flat : blink0(at(F, [[484, FACE.effort], [520, FACE.flat], [529, FACE.wild], [552, FACE.greedy]]), []); const hold = ramp(F, 478, 486) * (1 - ramp(F, 517, 528)); if (hold > 0) { jL = lerp3(jL, [sk.p[0] - half * 0.8, sk.p[1], sk.p[2] + 0.02], hold); jR = lerp3(jR, [sk.p[0] + half * 0.8, sk.p[1], sk.p[2] + 0.02], hold); } if (F >= 529) jL = K3(F, [[529, jL], [534, [-0.55, 1.75, -0.4], 6], [550, jL, 8]]); }
  else if (F >= CUT.hits && F < CUT.reach) { jf = at(F, [[575, FACE.effort], [612, FACE.awe], [621, FACE.effort], [705, FACE.sad], [718, FACE.sleep], [737, FACE.flat]]); jlean = [0, 0.06 + 0.1 * hit(F)]; jtilt = F >= 700 && F < 745 ? 0.1 * Math.sin((F - 700) * 0.2) : 0; }
  else if (F >= CUT.reach && F < CUT.grain) { jf = blink0(at(F, [[751, FACE.flat], [806, FACE.angry], [833, FACE.shh], [861, FACE.sly]]), [770]); jlean = [K1(F, [[751, 0], [833, -0.16, 9], [866, 0, 6]]), 0.08]; jtilt = K1(F, [[751, 0], [833, -0.34, 9], [866, -0.05, 6]]); }
  else if (F >= CUT.grain && F < CUT.snow) { jf = at(F, [[874, FACE.effort], [890, FACE.awe], [950, FACE.wild], [975, FACE.laugh]]); }
  else if (F >= CUT.snow && F < CUT.road) { jf = blink0(FACE.proud, [1030, 1100]); jlook = K1(F, [[998, 0], [1101, 0.45, 8]]); }
  else if (F >= CUT.confess && F < CUT.after) { jf = blink0(at(F, [[1534, FACE.flat], [1572, FACE.angry], [1625, FACE.proud]]), [1550]); jlook = 0.35; }
  else if (F >= CUT.after) { jf = blink0(at(F, [[1644, FACE.proud], [1672, FACE.angry], [1712, FACE.doubt], [1726, FACE.flat], [1736, FACE.effort]]), [1660]); jlook = K1(F, [[1644, -0.2], [1712, -0.45, 6], [1726, 0.05, 10]]); }
  const judge = man(F, JUDGE, { at: AT.judge, y: DAIS, weight: 1, open: 0.16, lean: jlean, tilt: jtilt, look: jlook, face: jf, R: jR, L: jL });
  // --- salt carrier and firewood carrier
  let sAt: XZ = AT.salt, wAt: XZ = AT.wood, sf = FACE.awe as Face, wf = FACE.doubt as Face, sR: number[] = [-0.47, 0.99, -0.12], sL: number[] = [-1.0, 0.82, -0.2], wR: number[] = [1.0, 0.82, -0.2], wL: number[] = [0.47, 0.99, -0.12], sh = 0, wh = 0, stilt = -0.08, wtilt = 0.08, sl = 0.45, wl = -0.45, wHip = 1.13;
  if (F < CUT.tug) { const c = hit(F); sh = 0.05 * c; wh = 0.05 * c; sf = c > 0.3 ? FACE.fear : FACE.awe; wf = c > 0.3 ? FACE.fear : FACE.doubt; }
  else if (F < CUT.loads) { const t = Math.sin((F - 99) * 0.3); sf = at(F, [[99, FACE.effort], [147, FACE.angry]]); wf = at(F, [[99, FACE.effort], [127, FACE.angry]]); sR = [sk.p[0] - half, sk.p[1], sk.p[2]]; wL = [sk.p[0] + half, sk.p[1], sk.p[2]]; sL = [-0.62, 0.95 + 0.1 * t, -0.1]; wR = [0.62, 0.95 - 0.1 * t, -0.1]; stilt = -0.1 + 0.12 * t; wtilt = 0.1 + 0.12 * t; }
  else if (F < CUT.ask) { const s = SACK(F), b = BUNDLE(F); sf = blink0(at(F, [[202, FACE.effort], [218, FACE.proud], [262, FACE.happy], [283, FACE.awe], [295, FACE.angry]]), [250]); wf = blink0(at(F, [[202, FACE.doubt], [237, FACE.proud], [262, FACE.angry], [283, FACE.happy], [295, FACE.angry]]), [222]);
    sL = [s.p[0] + 0.05, s.p[1] + 0.16 * s.s, s.p[2] + 0.12]; wR = [b.p[0] + 0.12, b.p[1] - 0.06, b.p[2] + 0.14]; if (F >= 255) { sR = [sk.p[0] - half * 0.7, sk.p[1], sk.p[2] + 0.02]; wL = [sk.p[0] + half * 0.7, sk.p[1], sk.p[2] + 0.02]; } sl = 0.2; wl = -0.2; }
  else if (F < CUT.mat) { sAt = [-1.55, -1.0]; wAt = [1.0, -0.5]; sR = [-1.3, 0.9, -0.85]; sL = [-1.85, 0.8, -0.9]; wR = [1.28, 0.8, -0.38]; wL = [0.76, 0.9, -0.3]; sf = blink0(FACE.awe, [350]); wf = blink0(at(F, [[309, FACE.doubt], [397, FACE.happy], [433, FACE.laugh]]), [370]); }
  else if (F < CUT.reach) { const c = hit(F); sh = 0.04 * c; wh = 0.04 * c; sf = blink0(at(F, [[458, FACE.awe], [529, FACE.fear], [604, FACE.awe], [622, FACE.fear], [705, FACE.doubt]]), [500, 720]); wf = blink0(at(F, [[458, FACE.doubt], [529, FACE.fear], [575, FACE.fear], [609, FACE.happy], [621, FACE.fear], [705, FACE.laugh]]), [480]); }
  else if (F < CUT.grain) { wf = at(F, [[751, FACE.sly], [765, FACE.happy], [784, FACE.greedy], [806, FACE.fear]]); wL = K3(F, [[751, wL], [784, [0.2, 1.06, -0.06], 14], [808, [0.52, 1.3, -0.2], 4]]); wl = -0.3; sf = blink0(at(F, [[751, FACE.sad], [806, FACE.awe]]), [770]); }
  else if (F < CUT.snow) { sf = at(F, [[874, FACE.doubt], [902, FACE.awe], [950, FACE.love], [975, FACE.happy]]); wf = at(F, [[874, FACE.sly], [902, FACE.awe], [931, FACE.fear], [965, FACE.cry]]); }
  else if (F < CUT.road) { sAt = [-1.55, -1.1]; sf = blink0(FACE.happy, [1040, 1120]); wf = blink0(FACE.sad, [1070]); sL = [-1.95, 1.6, -0.95]; sR = [-1.15, 1.6, -0.95]; }
  else if (F < CUT.after) { sf = blink0(FACE.proud, [1560]); wf = at(F, [[1534, FACE.awe], [1557, FACE.fear], [1596, FACE.guilty], [1632, FACE.sad]]);
    wHip = K1(F, [[1534, 1.13], [1596, 0.7, 7]]); wtilt = K1(F, [[1534, 0.2], [1560, -0.1, 6], [1600, 0.22, 6]]); const pray = ramp(F, 1600, 1610); wR = lerp3([0.95, 0.9, -0.2], [0.76, 1.0 - 0.14 * pray, -0.02], pray); wL = lerp3([0.45, 1.0, -0.12], [0.62, 0.86, -0.02], pray); wl = -0.15; }
  else { sf = blink0(at(F, [[1644, FACE.happy], [1712, FACE.awe], [1736, FACE.awe]]), [1690]); wf = blink0(at(F, [[1644, FACE.sad], [1712, FACE.awe], [1736, FACE.doubt]]), [1660]); }
  const salt = man(F, SALT, { at: sAt, y: 0, turn: sl, lean: [-0.03, 0.04], hipY: 1.13 - sh, tilt: stilt, face: sf, R: sR, L: sL }, 1);
  const wood = man(F, WOOD, { at: wAt, turn: wl, weight: 1, lean: [0.03, 0.04], hipY: wHip - wh, tilt: wtilt, face: wf, R: wR, L: wL }, 2);
  // --- scribe
  let cAt: XZ = [-1.25, -1.6], cf = blink0(FACE.sly, [66, 200]), cR: number[] | null = null, cL: number[] | null = null, ctilt = 0.05, cfeet: [P3, P3] | undefined, cbob = 0;
  if (F >= CUT.ask && F < CUT.mat) { cAt = [-0.72, -0.5]; cf = F < 408 ? blink0(FACE.flat, [380]) : FACE.laugh; const l = ramp(F, 408, 414); cR = lerp3([-0.48, 1.05, -0.25], [-0.35, 1.75, -0.2], l); cL = lerp3([-0.95, 0.85, -0.3], [-0.62, 0.95, -0.22], l); ctilt = F >= 414 ? 0.16 * Math.sin((F - 414) * 0.7) : -0.1 * ramp(F, 390, 408); }
  else if (F >= CUT.hits && F < CUT.reach) { cAt = [-0.78, -0.8]; const n = HITS.filter((f) => f > 600 && f <= F).length; cf = blink0(n ? FACE.awe : FACE.flat, [590, 725]); cR = [-0.5, 1.2 + 0.06 * n + hump(F, HITS.filter((f) => f <= F).pop() ?? 0, 7, 0.1), -0.55]; cL = [-0.62, 1.0, -0.55]; }
  else if (F >= CUT.tug && F < CUT.loads) { cAt = [-2.4, -1.4]; }
  else if (F >= CUT.mat && F < CUT.hits) { cAt = [-2.4, -1.4]; }
  else if (F >= CUT.snow && F < CUT.road) { cAt = [-0.75, -0.75]; cf = at(F, [[986, FACE.awe], [1056, FACE.fear], [1110, FACE.doubt]]); cR = [-0.42, 1.45, -0.55]; cL = [-1.1, 1.4, -0.6]; }
  else if (F >= CUT.after) { cf = at(F, [[1644, FACE.sly], [1675, FACE.awe], [1688, FACE.fear], [1712, FACE.cry], [1736, FACE.sly]]); const up = ramp(F, 1706, 1716) * (1 - ramp(F, 1728, 1740)); cR = lerp3([-1.0, 1.04, -1.35], [-0.92, 1.66, -1.3], up); cL = lerp3([-1.47, 0.92, -1.35], [-1.6, 1.64, -1.3], up); ctilt = 0.05 + (F >= 1712 && F < 1736 ? 0.14 * Math.sin((F - 1712) * 0.8) : 0); }
  const scribe = man(F, SCRIBE, { at: cAt, turn: 0.3, tilt: ctilt, hipY: 1.13 + cbob, face: cf, R: cR ?? [cAt[0] + 0.25, 1.04, cAt[1] + 0.25], L: cL ?? [cAt[0] - 0.22, 0.92, cAt[1] + 0.25], feet: cfeet }, 3);
  // --- guards
  let gl: XZ = AT.guardL, gr: XZ = AT.guardR, go: Partial<W2> = {}, goR: Partial<W2> = {};
  if (F >= CUT.tug && F < CUT.loads) { gl = [-1.5, -1.5]; gr = [1.5, -1.5]; const s = ramp(F, 165, 172); go = { face: blink0(at(F, [[99, FACE.flat], [165, FACE.doubt]]), [150]), R: lerp3([gl[0] + 0.26, 1.0, gl[1] + 0.2], [gl[0] + 0.5, 1.35, gl[1] + 0.2], s), L: lerp3([gl[0] - 0.28, 0.75, gl[1] + 0.2], [gl[0] - 0.5, 1.35, gl[1] + 0.2], s), tilt: 0.2 * s, hipY: 1.13 + 0.05 * s }; goR = { ...go, R: lerp3([gr[0] + 0.26, 1.0, gr[1] + 0.2], [gr[0] + 0.5, 1.35, gr[1] + 0.2], s), L: lerp3([gr[0] - 0.28, 0.75, gr[1] + 0.2], [gr[0] - 0.5, 1.35, gr[1] + 0.2], s), tilt: -0.2 * s }; }
  let G: On[];
  if (F >= CUT.mat && F < CUT.hits) { const a = walker(F, [1.9, -1.55], [-0.95, -1.55], 529, 558), b = walker(F, [3.6, -1.55], [1.15, -1.55], 529, 558), py = st.p[1] - 0.04;
    G = [guard(F, "guardL", a.at, 4, { feet: a.feet, hipY: 1.13 + a.bob, face: FACE.effort, R: [a.at[0] + 0.12, py, -1.14], L: [a.at[0] - 0.2, py, -1.14] }), guard(F, "guardR", b.at, 5, { feet: b.feet, hipY: 1.13 + b.bob, face: FACE.effort, R: [b.at[0] + 0.2, py, -1.14], L: [b.at[0] - 0.12, py, -1.14] })]; }
  else G = [guard(F, "guardL", gl, 4, go), guard(F, "guardR", gr, 5, goR)];
  void sy; return [judge, salt, wood, scribe, ...G]; };
const road = (F: number): On[] => { const c = ROADMAN(F), s = SACK(F), a = man(F, SALT, { at: c.at, feet: c.feet, turn: -0.4, lean: [-0.05, 0.1], hipY: 1.1 + c.bob * 1.6, tilt: -0.1, face: blink(F, at(F, [[1148, FACE.doubt], [1209, FACE.effort], [1240, FACE.flat], [1282, FACE.effort]]), [1190, 1260]), R: [s.p[0] - 0.02, s.p[1] + 0.5, s.p[2] + 0.16], L: [c.at[0] - 0.34, 0.8 + 0.08 * Math.sin(F * 0.29), -0.2] }, 1); return [a]; };
export const actorsAt = (F: number): On[] => (F >= CUT.road && F < CUT.wool ? road(F) : F >= CUT.wool && F < CUT.confess ? [] : court(F >= END ? 0 : F));

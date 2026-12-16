// pajaro_pintado · THE ACTING of the three leads: poses as pure functions of the frame (customers and birds: extras.ts).
// Poses in D (y = 0 is the floor); world places in metres (m2D). Comments inside code lines are /* */ only.
import * as THREE from "three";
import { local, solvePose, type Pose3, type V3, type Face } from "../../kit/character/skeleton";
import { clamp, ramp, smooth, mix, stepWalk, talk, type Word } from "../../kit/character/motion";
import { HERO, LADY } from "./cast";
import { HERO_AT, NEIGHBOUR_AT, BIRD_AT, BIRD, BRUSH_LEN, TABLE, STALL_B, PARLOUR, END, D_SCALE, m2D, type P3 } from "./layout";
import { bodyRadius, type BirdState } from "./bird";

// ------------------------------------------------------------------ helpers
const dl = (turn: number, r: number, u: number, f: number): V3 => local([0, 0, 0], turn, r, u, f);
export type Stance = { at: [number, number]; y?: number; turn: number; weight?: 1 | -1; open?: number; hipY?: number; lean?: [number, number]; bend?: [number, number]; head?: Pose3["head"]; handR: V3; handL: V3; elbowR?: V3; elbowL?: V3; face: Face };
/** resting stance: weight on one leg, the other foot open; `at` in METRES; hands from the hips as [right, up, front] in D */
export function stance(o: Stance): Pose3 {
  const g = o.turn, w = o.weight ?? 1, y = o.y ?? 0, ax = m2D(o.at[0]), az = m2D(o.at[1]), c = local([ax, y + (o.hipY ?? 1.12), az], g, 0.1 * w, 0, 0), floor: V3 = [ax, y + 0.034, az];
  const support = { p: local(floor, g, 0.3 * w, 0, 0), heading: g - 0.6 * w }, free = { p: local(floor, g, -(0.36 + (o.open ?? 0)) * w, 0, 0.22), heading: g + 0.55 * w, toe: 0 };
  const kA = dl(g, 0.9 * w, 0, 0.45), kB = dl(g, -0.25 * w, 0, 1);
  return { hips: c, turn: g, lean: o.lean, bend: o.bend, head: o.head, footR: w > 0 ? support : free, footL: w > 0 ? free : support, kneePoleR: w > 0 ? kA : kB, kneePoleL: w > 0 ? kB : kA,
    handR: local(c, g, ...o.handR), handL: local(c, g, ...o.handL), elbowPoleR: o.elbowR, elbowPoleL: o.elbowL, face: o.face };
}
/** last value whose frame has come (snaps in 1 f: faces) */
export const at = <T,>(F: number, ks: [number, T][]): T => { let v = ks[0][1]; for (const [f, x] of ks) if (F >= f) v = x; return v; };
/** moves that START at the key frame and land `d` frames later (default 5), then hold */
export const kf = (F: number, ks: [number, number[], number?][]): number[] => {
  let v = ks[0][1];
  for (let i = 1; i < ks.length; i++) { const [f, x, d = 5] = ks[i]; if (F <= f) break; const k = ramp(F, f, f + d); v = v.map((a, j) => mix(a, x[j], k)); }
  return v; };
export const k3 = (F: number, ks: [number, number[], number?][]) => kf(F, ks) as V3;
export const k2 = (F: number, ks: [number, number[], number?][]) => kf(F, ks) as [number, number];
export const k1 = (F: number, ks: [number, number, number?][]) => kf(F, ks.map(([f, x, d]) => [f, [x], d]))[0];
/** the real place of a hand (after the arm's IK), in metres */
export const handWorld = (p: Pose3, side: "R" | "L"): THREE.Vector3 => { const j = solvePose(p, new THREE.Vector3(0, 0, 1)); return (side === "R" ? j.handR : j.handL).clone().multiplyScalar(D_SCALE); };
export const setHand = (p: Pose3, side: "R" | "L", w: number[]) => { p[side === "R" ? "handR" : "handL"] = [m2D(w[0]), m2D(w[1]), m2D(w[2])]; return p; };
const N = (a: number[]) => { const l = Math.hypot(...a); return a.map((x) => x / l); };
const mixA = (a: number[], b: number[], k: number) => a.map((x, i) => mix(x, b[i], k));
const inMetres = (v: V3) => v.map((x) => x * D_SCALE);
/** the loop: the last rows run on negative time, so f1747 flows into f0 */
export const loopT = (F: number) => (F >= 1654 ? F - END : F);

export const FACE: Record<"sly" | "happy" | "mad" | "offended" | "focus" | "grin" | "fear" | "awe" | "angry" | "bored" | "smile" | "ask", Face> = {
  sly: HERO.face,
  happy: { eyes: "arc", mouth: "laugh", mouthOpen: 0.8, brows: { ang: 0.12, height: 0.07 }, eyesY: 0.02 },
  mad: { eyes: "O", mouth: "laugh", mouthOpen: 1, mouthScale: 1.15, brows: { ang: -0.2, height: 0.09 }, eyesY: 0.0 },
  offended: { eyes: "moon", lid: 0.75, mouth: "wavy", brows: { ang: -0.34, height: 0.0 }, eyesY: 0.02 },
  focus: { eyes: "moon", lid: 0.62, mouth: "line", mouthScale: 0.8, brows: { ang: -0.18, height: 0.02 }, eyesY: 0.03 },
  grin: { eyes: "moon", lid: 0.9, mouth: "teeth", brows: { ang: 0.3, height: 0.08 }, eyesY: 0.0 },
  fear: { eyes: "O", mouth: "wavy", brows: { ang: 0.36, height: 0.1 }, eyesY: -0.01 },
  awe: { eyes: "O", mouth: "o", mouthScale: 1.5, mouthOpen: 1.3, brows: { ang: 0.15, height: 0.12 }, eyesY: 0.0 },
  angry: { eyes: "moon", lid: 0.62, mouth: "wavy", mouthScale: 1.1, brows: { ang: -0.5, height: -0.01 }, eyesY: 0.02 },
  bored: { eyes: "moon", lid: 0.32, mouth: "line", brows: { ang: 0.06, height: 0.02 }, eyesY: 0.03 },
  smile: { eyes: "arc", mouth: "smile", mouthScale: 1.5, brows: { ang: 0.14, height: 0.08 }, eyesY: 0.02 },
  ask: { eyes: "moon", lid: 0.85, mouth: "wavy", mouthScale: 0.7, brows: { ang: 0.3, height: 0.1 }, eyesY: 0.0 },
};
export const shut = (f: Face): Face => ({ ...f, blink: 1 });

// ------------------------------------------------------------------ the birds that get painted: their shape decides where the brush goes
export const PERCH_BIRD: BirdState = { pos: BIRD_AT, h: BIRD.h, turn: BIRD.turn };
export const PIGEON: BirdState = { pos: [BIRD_AT[0], BIRD_AT[1], BIRD_AT[2]], h: 0.52, turn: -0.16 };
export const HEN: BirdState = { pos: [BIRD_AT[0] + 0.05, BIRD_AT[1], BIRD_AT[2] - 0.04], h: 0.7, turn: -0.16 };
export const TURKEY: BirdState = { pos: [0.46, TABLE.top + 0.005, 0.02], h: 1.0, turn: -0.12 };
/** point on the feathers: angle from its front (rad, + = image right), height 0..1 */
export const feather = (b: BirdState, ang: number, y: number): P3 => { const r = bodyRadius(y) + 0.012, a = ang + (b.turn ?? 0); return [b.pos[0] + b.h * r * Math.sin(a), b.pos[1] + b.h * y, b.pos[2] + b.h * r * Math.cos(a)]; };
const frontier = (paint: number) => ((-250 + 520 * Math.min(1, paint)) / 1024) * Math.PI * 2 - 0.12;
/** where the brush tip is while painting: on the edge of the fresh paint, going up and down */
const stroke = (b: BirdState, paint: number, t: number, period = 22, amp = 0.1): P3 => feather(b, Math.min(0.42, frontier(paint)), 0.41 + amp * Math.sin((t / period) * Math.PI * 2));
const DIR = N([-0.86, -0.34, 0.36]);

export type Station = "finch" | "pigeon" | "hen" | "turkey";
/** rows 10-12: the bird on the table changes behind a splash of paint (f930, f954) */
export const station = (F: number): Station => (F >= 860 && F < 930 ? "pigeon" : F >= 930 && F < 954 ? "hen" : F >= 954 && F < 1108 ? "turkey" : "finch");
export const paintAt = (F: number): number => {
  if (F >= 1654) return mix(0.12, 0.52, (F - 1654) / (END - 1654));
  if (F < 191) return F < 50 ? mix(0.52, 0.64, F / 50) : 0.64;
  if (F < 425) return F < 369 ? 0 : clamp((F - 369) / 40);
  return 1; };
export const pigeonPaint = (F: number) => clamp(mix(0.15, 1, (F - 896) / 30), 0.15, 1);
export const henPaint = (F: number) => clamp(mix(0.15, 1, (F - 932) / 20), 0.15, 1);
export const turkeyPaint = (F: number) => clamp(mix(0.12, 1, (F - 956) / 26), 0.12, 1);

// ------------------------------------------------------------------ THE HERO
const heroPlace = (F: number): { at: [number, number]; turn: number } => {
  if (F >= 425 && F < 607) return { at: [-0.42, STALL_B - 0.08], turn: 0.75 };
  if (F >= 760 && F < 860) return { at: [PARLOUR.x + 1.14, -0.02], turn: -0.5 };
  if (F >= 1223 && F < 1327) return { at: [-0.24, 0.46], turn: 0.5 };
  if (F >= 1327 && F < 1448) return { at: [0.17, -0.66], turn: 0.35 };
  return { at: HERO_AT, turn: 0.62 }; };
const WALK = { f0: 829, origin: [m2D(PARLOUR.x + 1.14), m2D(-0.02)] as [number, number], heading: 1.25, L: 0.72, width: 0.22, steps: 3, height: 1.12, drop: 0.1 };
/** the points in the air where money changes hands (place B, row 15) */
export const PAY_B: P3 = [0.0, 1.0, STALL_B - 0.3];
export const PAY_15: P3 = [0.69, 1.34, -0.4];
/** the palm full of seed, under the beak */
export const PALM: P3 = [0.17, 1.0, 0.6];
const EL0 = dl(0.62, 1, -0.5, -0.2), EL1: V3 = [0.2, -1, 0.5];

let TIP: P3 | null = null;
/** where the tip of the brush is (metres); null = no brush */
export const brushTipAt = (F: number): P3 | null => { TIP = null; heroPose(F); return TIP; };
export const heroPose = (F: number): Pose3 => {
  const pl = heroPlace(F), t = loopT(F), base = { at: pl.at, turn: pl.turn, weight: -1 as const, open: 0.1 };
  if (F < 191 || F >= 1654) { /* rows 1-2 and the loop: painting, the penny, "Italian singer", offended; later under the umbrella */
    const end = F >= 1654, f = end ? 0 : F, s = stroke(PERCH_BIRD, paintAt(F), t), k = ramp(f, 50, 56), tip = mixA(s, [-0.04, 1.34, 0.46], k), d = mixA(DIR, N([-0.3, -0.95, 0.05]), k);
    const drop = end ? ramp(F, 1716, 1726) * (1 - ramp(F, 1732, 1742)) : 0, hold = end ? 1 - ramp(F, 1726, 1742) : 0;
    const hR = end ? ([mix(0.5, 0.72, hold) + 0.16 * drop, mix(0.5, 1.02, hold) - 0.3 * drop, 0.5] as V3) : k3(F, [[0, [0.5, 0.5, 0.5]], [29, [0.62, 1.02, 0.62]], [50, [0.42, 0.42, 0.42], 6], [150, [0.3, 0.52, 0.45]]]);
    const face = end ? at(F, [[1654, FACE.focus], [1686, FACE.sly]]) : at(F, [[0, FACE.sly], [31, { ...FACE.sly, brows: { ang: 0.1, height: 0.1 }, lid: 0.85 }], [56, FACE.grin], [91, FACE.sly], [120, shut(FACE.offended)], [122, FACE.offended]]);
    const p = stance({ ...base, hipY: 1.14, lean: k2(f, [[0, [0.2, 0.08]], [50, [0.04, 0.02]], [124, [-0.04, 0.02]]]), head: { turn: k1(f, [[0, 0.85], [50, 0.35], [124, -0.35]]), tilt: k1(f, [[0, -0.1], [31, 0.08], [56, -0.06], [124, 0.08]]) }, handR: hR, handL: [0, 0, 0], elbowR: EL0, elbowL: EL1, face });
    TIP = tip as P3; return setHand(p, "L", tip.map((x, i) => x + d[i] * BRUSH_LEN)); }
  if (F < 425) { /* row 4: the fine brush comes out; one stroke */
    const tS = stroke(PERCH_BIRD, paintAt(F), F, 13, 0.13), a = ramp(F, 330, 336), b = ramp(F, 361, 368), c = ramp(F, 410, 416);
    const tip = mixA(mixA(mixA([-0.24, 1.08, 0.4], [-0.12, 1.5, 0.46], a), tS, b), [-0.04, 1.38, 0.46], c), d = mixA(mixA(N([-0.2, -1, 0.1]), DIR, b), N([-0.3, -0.95, 0.05]), c);
    const p = stance({ ...base, hipY: 1.14, lean: k2(F, [[313, [0, 0.02]], [361, [0.26, 0.09]], [411, [0.02, 0.0]]]), head: { turn: k1(F, [[313, 0.2], [361, 0.8], [411, 0.4]]), tilt: k1(F, [[313, 0.04], [331, -0.1], [411, 0.1]]) }, handR: k3(F, [[313, [0.45, 0.5, 0.45]], [411, [0.4, 0.3, 0.3]]]), handL: [0, 0, 0], elbowR: EL0, elbowL: EL1,
      face: at(F, [[313, FACE.sly], [329, shut(FACE.sly)], [331, { ...FACE.sly, lid: 0.85, brows: { ang: 0.05, height: 0.1 } }], [361, FACE.focus], [411, FACE.happy]]) });
    TIP = tip as P3; return setHand(p, "L", tip.map((x, i) => x + d[i] * BRUSH_LEN)); }
  if (F < 607) { /* rows 5-6: sweating, then the stiff smile and the open palm */
    const reach = ramp(F, 560, 567), p = stance({ ...base, hipY: 1.12, lean: k2(F, [[425, [-0.04, 0]], [556, [0.1, -0.02]]]), head: { turn: 0.5, tilt: k1(F, [[425, 0.06], [470, -0.06], [500, 0.06], [560, -0.1]]) }, handR: k3(F, [[425, [0.3, 0.55, 0.45]], [582, [0.36, 0.7, 0.5]]]), handL: [0, 0, 0],
      face: at(F, [[425, FACE.grin], [470, FACE.fear], [516, FACE.grin], [556, { ...FACE.grin, eyes: "O" }], [582, shut(FACE.sly)], [584, FACE.sly]]) });
    const rest = inMetres(local(p.hips, pl.turn, -0.35, 0.5, 0.45)); return setHand(p, "L", mixA(rest, [PAY_B[0], PAY_B[1] - 0.045, PAY_B[2]], reach)); }
  if (F < 860) { /* row 9: the scolding finger, then three steps out with the coin */
    const wag = 0.16 * Math.sin((F - 790) * 0.95), g = k1(F, [[780, -0.5], [829, 1.0, 7]]), face = at(F, [[760, FACE.angry], [797, { ...FACE.angry, mouth: "o" as const, mouthScale: 2 }], [805, FACE.angry], [815, { ...FACE.angry, mouth: "o" as const, mouthScale: 2 }], [823, FACE.angry], [829, FACE.sly], [843, FACE.grin]]);
    const w = stepWalk(WALK, F), hR = k3(F, [[829, [0.34, 1.02, 0.72]], [830, [0.36, 0.56, 0.78], 6]]), out = F >= 829;
    const p: Pose3 = { hips: w.hips, turn: g, lean: out ? [0.06, 0.03] : [-0.14, 0.02], head: { turn: out ? 0.5 : -0.4, tilt: out ? -0.08 : 0.08 + wag * 0.25 }, footR: w.footR, footL: w.footL, handR: out ? local(w.hips, g, ...hR) : local(w.hips, g, 0.34 + wag, 1.02, 0.72), handL: out ? local(w.hips, g, -0.42, 0.42 + 0.1 * w.forwardR, 0.35) : local(w.hips, g, -0.5, 0.32, 0.3), face };
    const lift = 0.08 * (1 - ramp(F, 838, 846)); /* the rug is 4 cm thick */ for (const v of [p.hips, p.handR, p.handL, p.footR.p, p.footL.p]) v[1] += lift; return p; }
  if (F < 1108) { /* row 10: three birds, bigger and bigger, and the tail; row 11: coins in both hands */
    const st = station(F), b = st === "pigeon" ? PIGEON : st === "hen" ? HEN : TURKEY, pt = st === "pigeon" ? pigeonPaint(F) : st === "hen" ? henPaint(F) : turkeyPaint(F);
    const tip0 = st === "turkey" ? feather(b, mix(-0.95, -0.55, pt), 0.36 + 0.1 * Math.sin(F * 0.7)) : stroke(b, Math.min(pt, 0.7), F, 9, 0.12);
    const cup = ramp(F, 1006, 1013), raise = Math.max((1 - ramp(F, 893, 898)) * ramp(F, 872, 880), ramp(F, 983, 986) * (1 - cup)), tip = mixA(tip0, [-0.12, 1.47, 0.42], raise), d = mixA(DIR, N([-0.35, -0.95, 0.1]), raise);
    const shake = F >= 1040 && F < 1075 ? 0.03 * Math.sin(F * 1.4) : 0, jump = F >= 985 && F < 1003 ? 0.05 * Math.abs(Math.sin((F - 985) * 0.5)) : 0;
    const hR = k3(F, [[860, [0.5, 0.5, 0.5]], [872, [0.62, 1.15, 0.6], 6], [893, [0.5, 0.5, 0.5]], [982, [0.66, 1.2, 0.6], 3], [1006, [0.3, 0.72, 0.8], 7]]);
    const p = stance({ ...base, hipY: 1.14 - jump, lean: k2(F, [[860, [0.1, 0.04]], [876, [-0.05, -0.04]], [894, [0.2, 0.08]], [932, [0.38, 0.12]], [954, [0.2, 0.08]], [982, [-0.06, 0.02], 3], [1004, [0, 0.02]]]), head: { turn: k1(F, [[860, 0.5], [894, 0.85], [982, 0.3], [1004, 0]]), tilt: k1(F, [[860, 0], [876, 0.12], [894, -0.1], [928, 0.08], [952, -0.1], [982, 0.1], [1036, -0.08]]) },
      handR: [hR[0], hR[1] + shake, hR[2]], handL: [0, 0, 0], elbowR: EL0, elbowL: EL1,
      face: at(F, [[860, FACE.sly], [876, FACE.happy], [894, FACE.focus], [912, FACE.sly], [930, FACE.mad], [954, FACE.focus], [972, FACE.mad], [1004, shut(FACE.happy)], [1006, FACE.happy], [1040, { eyes: "big", mouth: "laugh", mouthOpen: 0.9, brows: { ang: 0.1, height: 0.1 } }]]) });
    const palm = inMetres(local(p.hips, 0.62, -0.28, 0.7 - shake, 0.76)); TIP = tip as P3; return setHand(p, "L", mixA(tip.map((x, i) => x + d[i] * BRUSH_LEN), palm, cup)); }
  if (F < 1327) { /* row 14: a palm full of seed under the beak */
    const p = stance({ ...base, hipY: 1.12, lean: [0.1, 0.05], head: { turn: 0.5, tilt: k1(F, [[1223, -0.08], [1274, 0.1]]) }, handR: k3(F, [[1223, [0.4, 0.45, 0.45]], [1276, [0.5, 0.95, 0.55]]]), handL: [0, 0, 0], elbowL: [0, -1, 0.2], face: at(F, [[1223, FACE.sly], [1274, FACE.awe], [1296, FACE.happy]]) });
    return setHand(p, "L", mixA(PALM, [-0.02, 0.86, 0.72], ramp(F, 1272, 1280))); }
  if (F < 1448) { /* row 15: behind the table, conducting the jumping birds; then the palm for the money */
    const beat = Math.sin((F / 12) * Math.PI * 2), pay = ramp(F, 1406, 1413), done = F >= 1431, hR = k3(F, [[1327, [0.5, 0.95, 0.6]], [1433, [0.34, 0.9, 0.6]]]);
    const p = stance({ ...base, hipY: 1.14, lean: [0.03, 0.04], head: { turn: 0.3, tilt: done ? -0.1 : 0.07 * beat }, handR: [hR[0], hR[1] + (done ? 0 : 0.1 * beat), hR[2]], handL: [0, 0, 0], face: at(F, [[1327, FACE.happy], [1403, FACE.sly], [1425, { ...FACE.sly, lid: 0.35 }], [1433, FACE.grin]]) });
    const a = inMetres(local(p.hips, pl.turn, -0.5, 0.95 - 0.1 * beat, 0.6)); return setHand(p, "L", mixA(a, [PAY_15[0], PAY_15[1] - 0.045, PAY_15[2]], pay)); }
  /* rows 16-17: the drop on the nose, the sky, the angry crowd behind him */
  const tr = F >= 1585 ? 0.02 * Math.sin(F * 2.1) : 0, hR = k3(F, [[1448, [0.45, 0.5, 0.45]], [1500, [0.42, 0.95, 0.55]], [1585, [0.4, 0.8, 0.7]]]), hL = k3(F, [[1448, [-0.45, 0.5, 0.45]], [1500, [-0.42, 0.95, 0.55]], [1585, [-0.4, 0.8, 0.7]]]);
  return stance({ ...base, turn: 0.4, hipY: k1(F, [[1448, 1.14], [1497, 1.04]]), lean: k2(F, [[1448, [0, 0.02]], [1464, [0, -0.1]], [1497, [0.02, 0.06]], [1585, [0.08, 0.05]]]), head: { turn: 0.15, tilt: k1(F, [[1448, -0.08], [1462, 0.1], [1497, -0.04]]) + tr, faceY: k1(F, [[1448, 0], [1466, -0.1], [1497, 0]]) },
    handR: [hR[0] + tr, hR[1] + tr, hR[2]], handL: [hL[0] - tr, hL[1] - tr, hL[2]], face: at(F, [[1448, FACE.happy], [1459, shut(FACE.ask)], [1461, FACE.ask], [1472, FACE.awe], [1500, FACE.fear], [1585, { ...FACE.grin, eyes: "O" as const }], [1612, FACE.fear]]) });
};

// ------------------------------------------------------------------ THE NEIGHBOUR
const words = (l: [string, number, number][]): Word[] => l.map(([t, f0, f1]) => ({ t, f0, f1 }));
const LINE_N = words([["es", 147, 152], ["un", 152, 157], ["pinzon", 157, 166], ["con", 166, 172], ["pintura", 172, 186]]);
export const neighbourPose = (F: number): Pose3 => {
  const laugh = F >= 98 && F < 144, ph = laugh ? Math.floor((F - 98) / 6) % 3 : 0, say = talk(F, LINE_N), blast = F >= 985 && F < 1010, tease = F >= 147 && F < 191;
  const L3 = [[-0.06, 0.1, 1.06, 0.14], [0.06, 0.2, 0.98, -0.1], [0.0, -0.06, 1.1, 0.06]], lk = ramp(F, 98 + Math.floor((F - 98) / 6) * 6 - 1, 98 + Math.floor((F - 98) / 6) * 6 + 2), [lx, lz, hy, tilt] = laugh ? (F < 104 ? L3[ph] : L3[(ph + 2) % 3].map((v, j) => mix(v, L3[ph][j], lk))) : blast ? [-0.22, -0.12, 1.08, 0.2] : tease || (F >= 144 && F < 147) ? [0.1, 0.06, 1.12, 0.1 * Math.sin(F * 0.5)].map((v, j) => mix(L3[1][j], v, ramp(F, 143, 149))) : [0.02, 0.0, 1.12, 0.06];
  const face: Face = laugh ? { eyes: ph === 1 ? "chevron" : "arc", mouth: "laugh", mouthOpen: [1.15, 0.8, 1.25][ph], mouthScale: 1.15, brows: { ang: 0.2, height: 0.08 }, eyesY: 0.0 }
    : say.talking ? { eyes: "moon", lid: 0.85, mouth: "talk", talk: { ...say.mouth, w: say.mouth.w * 1.2, h: say.mouth.h * 1.25 }, brows: { ang: 0.16, height: 0.1 }, eyesY: 0 } : blast ? FACE.awe : F >= 186 && F < 191 ? FACE.happy : FACE.smile;
  return stance({ at: NEIGHBOUR_AT, turn: 0.42, weight: 1, hipY: hy, lean: [lx, lz], head: { turn: 0.42, tilt }, handR: laugh ? [0.18, 0.5, 0.5] : [0.36, 0.36, 0.42], handL: blast ? [-0.7, 1.2, 0.6] : k3(F < 191 ? F : 0, [[0, [-0.66, 0.86, 0.3]], [106, [-0.2, 0.5, 0.52]], [142, [-0.95, 0.98, 0.62], 4]]), face }); };
/** the broom: planted under her hand until she lets it go laughing (f107); lying on the stones afterwards */
export const broomAng = (F: number): number | null => (F < 191 ? -1.47 * clamp((F - 107) / 9) ** 1.8 : F >= 313 && F < 425 ? 0 : F >= 860 && F < 1108 ? 0 : F >= 1654 ? 0 : null);

// ------------------------------------------------------------------ THE LADY
const LINE_L = words([["si", 524, 530], ["canta", 530, 541], ["lo", 545, 548], ["pago", 548, 557]]);
/** she scans the cage up and down: −1..1 (f470-517) */
export const scan = (F: number) => (F >= 470 && F < 517 ? Math.sin(((F - 470) / 47) * Math.PI * 2) : 0);
export const ladyPose = (F: number): Pose3 => {
  if (F < 607) {
    const say = talk(F, LINE_L), give = ramp(F, 563, 573), back = ramp(F, 586, 594);
    const p = stance({ at: [0.5, STALL_B - 0.62], turn: -0.25, weight: 1, hipY: 1.12 + 0.09 * scan(F), lean: k2(F, [[425, [0.06, 0.1]], [517, [-0.02, 0.0]]]), head: { turn: -0.1, tilt: k1(F, [[425, 0.08], [448, -0.08], [470, 0.06], [517, -0.04], [545, 0.08]]) }, handR: k3(F, [[425, [0.3, 0.4, 0.4]], [522, [0.4, 1.0, 0.62]]]), handL: k3(F, [[425, [-0.3, 0.98, 0.66]], [517, [-0.36, 0.46, 0.42]]]),
      face: say.talking ? { eyes: "moon", lid: 0.5, mouth: "talk", talk: say.mouth, brows: { ang: -0.22, height: 0.05 }, eyesY: 0.02 } : at(F, [[425, LADY.face], [457, { ...LADY.face, lid: 0.4, mouth: "wavy", brows: { ang: -0.3, height: 0.04 } }], [557, LADY.face]]) });
    if (F >= 560) { const r = inMetres(p.handR); setHand(p, "R", mixA(mixA(r, [PAY_B[0] + 0.03, PAY_B[1] + 0.1, PAY_B[2]], give), [r[0], r[1] - 0.2, r[2]], back)); }
    return p; }
  return stance({ at: [PARLOUR.x - 0.46, -0.22], y: 0.08, turn: 0.5, weight: 1, hipY: k1(F, [[607, 1.12], [757, 1.06, 3]]), lean: k2(F, [[607, [0.1, 0.04]], [640, [-0.02, 0.0]], [660, [0.17, 0.02]], [754, [-0.12, -0.04], 3], [829, [0.06, 0.0]]]), head: { turn: 0.45, tilt: k1(F, [[607, -0.08], [628, 0.06], [640, 0.12], [660, -0.14], [690, -0.06], [754, 0.1, 3], [829, -0.06]]) },
    handR: k3(F, [[607, [0.12, 0.72, 0.6]], [638, [0.3, 0.4, 0.4]], [754, [0.3, 1.0, 0.62], 3], [790, [0.26, 0.6, 0.5]]]), handL: k3(F, [[607, [-0.12, 0.72, 0.6]], [638, [-0.22, 0.92, 0.5]], [660, [-0.52, 1.08, 0.5]], [754, [-0.3, 1.0, 0.62], 3], [790, [-0.26, 0.6, 0.5]]]),
    face: at(F, [[607, FACE.smile], [628, { ...FACE.smile, eyes: "moon" as const, lid: 0.85 }], [640, FACE.bored], [662, { ...FACE.ask, lid: 0.6 }], [690, FACE.bored], [752, shut(FACE.bored)], [754, FACE.awe], [790, FACE.ask], [829, FACE.awe]]) });
};
void smooth;

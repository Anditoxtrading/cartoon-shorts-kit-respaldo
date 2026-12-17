// El agua del Ganges · THE ACTING: who is on screen, where, in what pose, holding what, and the state of every prop and effect.
// A pure function of the frame. Positions are world metres; poses are in the actor's own D units round its `at`.
// RULES R1: every actor carries `floor`, the real surface under its feet (floorY), so the film lays its shadow there.
// Walks: steps of ≤ 0.48 m; a hand aimed at a world point is pulled back to the arm's reach; what a hand holds follows the hand.
import * as THREE from "three";
import { type Pose3, type V3, type Face } from "../../kit/character/skeleton";
import { mix, blinkAt, stepWalk, talk, STEP_F, type Word, type StepPlan } from "../../kit/character/motion";
import type { Style3 } from "../../kit/character/build";
import { stance, seated, kneel, dl } from "./cuerpo";
import { REY, SABIOS, SIRVIENTES, AGUADORES, MARINEROS, COCINERO, INGLESES, DAMAS, GUARDIAS, CAMARERO, type Who } from "./reparto";
import { view, mk, V9100, V9101, DECK_Y, type V } from "./camara";
import { filmF, on, B } from "./pistas";
import { THUMB, D_SCALE, N, JAR, SHIP_SEA, HALL, GADDI, INT, CABIN, HOLD, LON, BANQ, LAND_JAR, GANGWAY, PAVILION } from "./layout";
import WORDS from "./words_es.json";

type P3 = V3;
export type Actor = { key: string; who: Who; at: V3; floor: number; pose: Pose3; S: number; style?: Partial<Style3>; hat?: boolean };
export type Jar = { pos: P3; open: number; level: number; tilt?: number; spin?: number; clip?: number };
export type Pour = { a: P3; b: P3; t: number; flow: number; kind: "water" | "earth" };
export type St = {
  place: "quay" | "hall" | "inside" | "hold" | "sea" | "london" | "banquet";
  jars: Record<string, Jar>;
  hook: { aim: [number, number]; y: number } | null;
  bags: { pos: P3; rot: P3 }[]; bagPour: { bag: number; to: P3; flow: number } | null;
  pours: Pour[];
  cup: { pos: P3; water: number } | null;
  letter: { pos: P3; flip: number } | null;
  scroll: { pos: P3; k: number; icons: number } | null;
  deepa: { pos: P3; flame: number; puff: number } | null;
  beef: P3 | null; hammer: { grip: P3; dir: P3 } | null;
  shrine: { pos: P3; yaw: number } | null;
  earth: number; plate: P3 | null;
  ladle: { grip: P3; bowl: P3; roll: number } | null;
  jug: { pos: P3; tilt: number; yaw: number } | null; splash: number;
  section: { clip: number; level: number } | null;
  gulls: number; doves: number; dolphins: number; stool: P3 | null; bowl: { pos: P3; tilt: number } | null;
  sunAz: number; night: number; knock: number; puff: number;
};
export type Cast = { actors: Actor[]; st: St };

// ---------- small tools ----------
const add = (a: P3, b: P3): P3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const sub = (a: P3, b: P3): P3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const scl = (a: P3, k: number): P3 => [a[0] * k, a[1] * k, a[2] * k];
const len = (a: P3) => Math.hypot(a[0], a[1], a[2]);
const lerp3 = (a: P3, b: P3, t: number): P3 => [mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t)];
const wrap = (a: number) => Math.atan2(Math.sin(a), Math.cos(a));
const hash = (s: string) => { let h = 7; for (const c of s) h = (h * 31 + c.charCodeAt(0)) % 9973; return h; };
const blinks = (key: string) => { const o = hash(key) % 50, out: number[] = []; for (let f = -60 + o; f < 1990; f += 64 + ((f * 7 + o) % 37)) out.push(f); return out; };
const live = (face: Face, f: number, key: string): Face => ({ ...face, blink: Math.max(face.blink ?? 0, blinkAt(f, blinks(key))) });
const breathe = (f: number, key: string) => 0.018 * Math.sin((2 * Math.PI * 33 * f) / N + hash(key));
/** a slow idle drift of the hands, periodic over the loop: nobody holds still */
const idle = (f: number, key: string, k: number) => 0.08 * Math.sin((2 * Math.PI * 18 * f) / N + hash(key) * 0.7 + k * 1.9);
const words: Word[] = (WORDS as { w: string; a: number; b: number }[]).map((w) => ({ t: w.w.replace(/[^\p{L}]/gu, ""), f0: Math.round(w.a * 30), f1: Math.round(w.b * 30) }));
const lineOf = (f0: number, f1: number) => words.filter((w) => w.f0 >= f0 && w.f0 < f1);
const talking = (face: Face, f: number, a: number, b: number): Face => { if (f < a || f >= b) return face; const t = talk(f, lineOf(a, b)); return t.talking ? { ...face, mouth: "talk", talk: t.mouth } : face; };
const camOf = (f: number): P3 => { const v = view(f); return [v[0], v[1], v[2]]; };
/** a periodic swing (period p frames) used for gestures */
const osc = (f: number, p: number, ph = 0) => Math.sin((2 * Math.PI * f) / p + ph);

// ---------- faces ----------
const CALM: Face = { eyes: "moon", lid: 0.45, mouth: "smile", brows: { ang: -0.04, height: 0.03 }, eyesY: 0 };
const PROUD: Face = { eyes: "moon", lid: 0.42, mouth: "smile", brows: { ang: -0.05, height: 0.05 } };
const HAPPY: Face = { eyes: "arc", mouth: "smile", brows: { ang: 0.12, height: 0.05 }, eyesY: 0.02 };
const LAUGH: Face = { eyes: "arc", mouth: "laugh", mouthOpen: 0.8, brows: { ang: 0.2, height: 0.06 }, eyesY: 0.02 };
const SHOCK: Face = { eyes: "O", mouth: "o", mouthOpen: 0.9, brows: { ang: 0.28, height: 0.12 }, eyesY: 0 };
const AWE: Face = { eyes: "O", mouth: "o", mouthOpen: 0.5, brows: { ang: 0.2, height: 0.08 }, eyesY: -0.05 };
const PUZZLED: Face = { eyes: "O", eyesY: -0.09, mouth: "wavy", brows: { ang: 0.26, height: 0.08 } };
const WORRY: Face = { eyes: "moon", lid: 0.5, mouth: "wavy", mouthOpen: 0.1, brows: { ang: 0.34, height: 0.06 }, eyesY: 0.04 };
const SAD: Face = { eyes: "moon", lid: 0.6, mouth: "line", mouthTilt: -0.1, brows: { ang: 0.3, height: 0.04 }, eyesY: 0.06 };
const TIRED: Face = { eyes: "moon", lid: 0.68, mouth: "line", brows: { ang: 0.12, height: 0.02 }, eyesY: 0.05 };
const STERN: Face = { eyes: "moon", lid: 0.4, mouth: "line", mouthTilt: -0.1, brows: { ang: -0.28, height: 0.02 }, eyesY: 0 };
const NO: Face = { eyes: "moon", lid: 0.5, mouth: "line", mouthTilt: -0.3, brows: { ang: -0.22, height: 0.02 } };
const STRAIN: Face = { eyes: "line", mouth: "o", mouthOpen: 0.45, brows: { ang: 0.42, height: 0.02 }, eyesY: 0.03 };
const ANGRY: Face = { eyes: "moon", lid: 0.3, mouth: "teeth", brows: { ang: -0.32, height: 0 }, eyesY: 0 };
const OFFENDED: Face = { eyes: "moon", lid: 0.35, mouth: "o", mouthOpen: 0.3, brows: { ang: -0.2, height: 0.1 }, eyesY: -0.02 };
const PRAY: Face = { eyes: "line", mouth: "smile", brows: { ang: 0.18, height: 0.05 }, eyesY: 0.02 };
const FOCUS: Face = { eyes: "moon", lid: 0.55, mouth: "line", mouthTilt: 0.1, brows: { ang: 0.05, height: 0.02 }, eyesY: 0.08 };
const CHEW: Face = { eyes: "arc", mouth: "wavy", mouthOpen: 0.2, brows: { ang: 0.05, height: 0.04 } };
const TENDER: Face = { eyes: "moon", lid: 0.55, mouth: "smile", brows: { ang: 0.22, height: 0.05 }, eyesY: 0.02 };
const BROW: Face = { eyes: "moon", lid: 0.38, mouth: "smirk", mouthTilt: 0.2, brows: { ang: -0.25, height: 0.12 }, eyesY: 0 };
const BLOW: Face = { eyes: "line", mouth: "o", mouthOpen: 0.25, brows: { ang: 0.1, height: 0.04 } };
const WATCH: Face = { eyes: "O", mouth: "line", eyesY: -0.04 };

// ---------- bodies ----------
const sizeS = (who: Who) => D_SCALE * (who.style.size ?? 1);
const toL = (at: P3, S: number, p: P3): P3 => [(p[0] - at[0]) / S, (p[1] - at[1]) / S, (p[2] - at[2]) / S];
const drift = (h: V3, f: number, key: string, k: number): V3 => [h[0] + 0.6 * idle(f, key, k + 2), h[1] + idle(f, key, k), h[2]];
/** the floor under (x, z): the quay (0), the moored steamer's deck, the gangway; the deck at sea; every room floor is 0 */
export const floorY = (x: number, z: number) => {
  if (Math.abs(x) < 400) { const G = GANGWAY; if (Math.abs(x - G.x) < G.w / 2 + 0.05 && z > G.zFoot && z < G.zTop) return (DECK_Y * (z - G.zFoot)) / (G.zTop - G.zFoot);
    return z > 2.25 ? DECK_Y : 0; }
  if (x < -2500 && x > -3500) return DECK_Y;
  return 0; };
type SO = { off?: number; turn?: number; face?: Face; look?: number; tilt?: number; weight?: 1 | -1; lean?: [number, number]; drop?: number;
  hR?: V3; hL?: V3; hRW?: P3; hLW?: P3; kR?: number; kL?: number; eR?: V3; eL?: V3; style?: Partial<Style3>; y?: number; still?: boolean };
function stand(key: string, who: Who, x: number, z: number, f: number, cam: P3, o: SO = {}): Actor {
  const y = o.y ?? floorY(x, z), at: P3 = [x, y, z], S = sizeS(who), az = Math.atan2(cam[0] - x, cam[2] - z), turn = o.turn ?? az + (o.off ?? 0), b = o.still ? 0 : breathe(f, key);
  const dr = (h: V3, k: number) => (o.still ? h : drift(h, f, key, k));
  const pose = stance({ at: [0, 0], turn, weight: o.weight ?? (hash(key) % 2 ? 1 : -1), open: 0.05, lean: o.lean, drop: (o.drop ?? 0) + b * 0.4,
    head: { turn: az + (o.look ?? 0.08), tilt: o.tilt ?? 0.03 }, handR: dr(o.hR ?? [0.72, 0.3 + b, 0.25], 0), handL: dr(o.hL ?? [-0.72, 0.3 + b, 0.25], 1), elbowR: o.eR, elbowL: o.eL, face: live(o.face ?? who.face, f, key) });
  const a: Actor = { key, who, at, floor: y, pose, S, style: o.style };
  if (o.hRW) pose.handR = lerp3(pose.handR, toL(at, S, reach(a, 1, o.hRW)), o.kR ?? 1);
  if (o.hLW) pose.handL = lerp3(pose.handL, toL(at, S, reach(a, -1, o.hLW)), o.kL ?? 1);
  return a;
}
/** seated on a seat `seatH` metres above the floor, facing the lens (or `turn`) */
function sit(key: string, who: Who, x: number, z: number, seatH: number, f: number, cam: P3, o: SO = {}): Actor {
  const y = o.y ?? floorY(x, z), at: P3 = [x, y, z], S = sizeS(who), az = Math.atan2(cam[0] - x, cam[2] - z), turn = o.turn ?? az + (o.off ?? 0), b = breathe(f, key);
  const pose = seated({ turn, seat: seatH / S, lean: o.lean, head: { turn: az + (o.look ?? 0.06), tilt: o.tilt ?? 0.03 }, handR: drift(o.hR ?? [0.62, 0.42 + b, 0.45], f, key, 0), handL: drift(o.hL ?? [-0.62, 0.42 + b, 0.45], f, key, 1), elbowR: o.eR, elbowL: o.eL, bob: b * 0.4, face: live(o.face ?? who.face, f, key) });
  const a: Actor = { key, who, at, floor: y, pose, S, style: o.style };
  if (o.hRW) pose.handR = lerp3(pose.handR, toL(at, S, reach(a, 1, o.hRW)), o.kR ?? 1);
  if (o.hLW) pose.handL = lerp3(pose.handL, toL(at, S, reach(a, -1, o.hLW)), o.kL ?? 1);
  return a;
}
function knee(key: string, who: Who, x: number, z: number, f: number, cam: P3, o: SO = {}): Actor {
  const y = o.y ?? floorY(x, z), at: P3 = [x, y, z], S = sizeS(who), az = Math.atan2(cam[0] - x, cam[2] - z), turn = o.turn ?? az + (o.off ?? 0), b = breathe(f, key);
  const pose = kneel({ turn, lean: o.lean, head: { turn: az + (o.look ?? 0.06), tilt: o.tilt ?? 0.03 }, handR: drift(o.hR ?? [0.55, 0.35 + b, 0.4], f, key, 0), handL: drift(o.hL ?? [-0.55, 0.35 + b, 0.4], f, key, 1), bob: b * 0.4, face: live(o.face ?? who.face, f, key) });
  const a: Actor = { key, who, at, floor: y, pose, S, style: o.style };
  if (o.hRW) pose.handR = lerp3(pose.handR, toL(at, S, reach(a, 1, o.hRW)), o.kR ?? 1);
  if (o.hLW) pose.handL = lerp3(pose.handL, toL(at, S, reach(a, -1, o.hLW)), o.kL ?? 1);
  return a;
}
type WO = { face?: Face; hR?: V3; hL?: V3; look?: number; swing?: number; lean?: [number, number]; speed?: number; style?: Partial<Style3> };
/** walking a step plan in world metres on the real floor (feet follow the floor: the gangway slope) */
function walker(key: string, who: Who, pl: StepPlan, f: number, cam: P3, o: WO = {}): Actor {
  const sp = o.speed ?? 1, fe = f < pl.f0 ? f : pl.f0 + (f - pl.f0) * sp, w = stepWalk(pl, fe), S = sizeS(who), y = floorY(w.hips[0], w.hips[2]), at: P3 = [w.hips[0], y, w.hips[2]];
  const az = Math.atan2(cam[0] - at[0], cam[2] - at[2]), turn = az + wrap(pl.heading - az) * 0.55, sw = o.swing ?? (sp > 1.4 ? 0.3 : 0.15);
  const fy = (p: V3): P3 => toL(at, S, [p[0], floorY(p[0], p[2]) + p[1] * S, p[2]]);
  const pose: Pose3 = { hips: toL(at, S, [w.hips[0], y + w.hips[1] * S, w.hips[2]]), turn, lean: o.lean, head: { turn: az + (o.look ?? 0.1) },
    footR: { ...w.footR, p: fy(w.footR.p) }, footL: { ...w.footL, p: fy(w.footL.p) }, handR: [0, 0, 0], handL: [0, 0, 0], face: live(o.face ?? who.face, f, key) };
  pose.handR = add(pose.hips, dl(turn, ...(o.hR ?? ([0.6, 0.32, sw * w.forwardR] as V3))));
  pose.handL = add(pose.hips, dl(turn, ...(o.hL ?? ([-0.6, 0.32, -sw * w.forwardR] as V3))));
  return { key, who, at, floor: y, pose, S, style: o.style };
}
/** a straight walk from → to, steps of ≤ 0.48 m */
const plan = (f0: number, from: [number, number], to: [number, number]): StepPlan => {
  const dx = to[0] - from[0], dz = to[1] - from[1], d = Math.hypot(dx, dz), close = 0.07, steps = Math.max(2, Math.ceil((d - close) / 0.48) + 1);
  return { f0, origin: from, heading: Math.atan2(dx, dz), L: (d - close) / (steps - 1), width: 0.05, steps, height: 1.21, drop: 0.045, close }; };
export const doneAt = (pl: StepPlan, speed = 1) => pl.f0 + (pl.steps * STEP_F) / speed;
/** a body point (right, up, front in D from the hem) of an actor, in world metres */
const bodyW = (a: Actor, r: number, u: number, fr: number): P3 => { const p = add(a.pose.hips, dl(a.pose.turn, r, u, fr)); return [a.at[0] + p[0] * a.S, a.at[1] + p[1] * a.S, a.at[2] + p[2] * a.S]; };
/** a world target pulled back to the arm's reach (1.08 D from the shoulder) */
function reach(a: Actor, side: 1 | -1, t: P3): P3 { const sh = bodyW(a, side * 0.235, 0.97, 0), d = sub(t, sh), l = len(d), m = 1.08 * a.S; return l <= m ? t : add(sh, scl(d, m / l)); }
export const handW = (a: Actor, side: "R" | "L"): P3 => { const h = side === "R" ? a.pose.handR : a.pose.handL; return [a.at[0] + h[0] * a.S, a.at[1] + h[1] * a.S, a.at[2] + h[2] * a.S]; };
const grip = (a: Actor, side: 1 | -1, t: P3, k = 1) => { const l = lerp3(side > 0 ? a.pose.handR : a.pose.handL, toL(a.at, a.S, reach(a, side, t)), k); if (side > 0) a.pose.handR = l; else a.pose.handL = l; };
/** two poses of the same actor (same `at`) blended: body, feet, hands; the face of the nearer one */
const blendPose = (p: Pose3, q: Pose3, t: number): Pose3 => t <= 0 ? p : t >= 1 ? q : ({ ...q, hips: lerp3(p.hips, q.hips, t), turn: p.turn + wrap(q.turn - p.turn) * t,
  footR: { ...q.footR, p: lerp3(p.footR.p, q.footR.p, t), heading: p.footR.heading + wrap(q.footR.heading - p.footR.heading) * t }, footL: { ...q.footL, p: lerp3(p.footL.p, q.footL.p, t), heading: p.footL.heading + wrap(q.footL.heading - p.footL.heading) * t },
  handR: lerp3(p.handR, q.handR, t), handL: lerp3(p.handL, q.handL, t), lean: p.lean && q.lean ? [mix(p.lean[0], q.lean[0], t), mix(p.lean[1], q.lean[1], t)] : q.lean, face: t < 0.5 ? p.face : q.face });
/** a pose moved from one actor origin to another (same scale) */
const rebase = (a: Actor, at: P3): Pose3 => { const d = scl(sub(a.at, at), 1 / a.S), m = (q: V3): V3 => add(q, d) as V3;
  return { ...a.pose, hips: m(a.pose.hips), footR: { ...a.pose.footR, p: m(a.pose.footR.p) }, footL: { ...a.pose.footL, p: m(a.pose.footL.p) }, handR: m(a.pose.handR), handL: m(a.pose.handL) }; };
const lift = (p: Pose3, dy: number): Pose3 => ({ ...p, hips: add(p.hips, [0, dy, 0]), footR: { ...p.footR, p: add(p.footR.p, [0, dy, 0]) }, footL: { ...p.footL, p: add(p.footL.p, [0, dy, 0]) }, handR: add(p.handR, [0, dy, 0]), handL: add(p.handL, [0, dy, 0]) });
const v3 = (m: [number, number], y: number): P3 => [m[0], y, m[1]];
const rotE = (p: P3, r: P3): P3 => { const v = new THREE.Vector3(...p).applyEuler(new THREE.Euler(r[0], r[1], r[2])); return [v.x, v.y, v.z]; };

// ============ the quay (rows 1-2 and 17-18): the marks of the approved hook still 9100 ============
const Q = (d: number, s: number) => mk(V9100, d, s);
export const JR = Q(5.6, -0.3), KG = Q(5.3, 1.15), BHM = Q(5.9, -1.6), SV = Q(6.6, 2.1), SV1 = Q(8.9, 2.2), JR3 = Q(8.6, 3.2), QU = [Q(8.6, -2.5), Q(10.8, -2.2)];
export const CRATE_H = 0.55, LID1 = Q(6.4, -1.0);
export const CRANE_AT: [number, number] = (() => { const c = Q(9.2, 3.9); return [c[0], Math.min(-2.2, c[1])]; })();
export const HOOK0 = Q(13.5, -0.6), HOOK_Y0 = DECK_Y + 5.6, HANG = (JAR.h + 0.9) * JAR.s;
export const MOUTH: P3 = [JR[0], JAR.s * JAR.mouthY - 0.02, JR[1]];
const CUP0: P3 = v3(Q(5.1, 1.75), 1.45);
/** the water carrier's bag on his shoulder, pouring (as in fija.ts) */
const BAG0 = (() => { const toJar = Math.atan2(-(MOUTH[2] - BHM[1]), MOUTH[0] - BHM[0]);
  return { pos: [BHM[0] + (MOUTH[0] - BHM[0]) * 0.22, CRATE_H + 1.42, BHM[1] + (MOUTH[2] - BHM[1]) * 0.22 + 0.25] as P3, rot: [0, toJar, 0.42] as P3 }; })();
export const SPOUT = (b: { pos: P3; rot: P3 }): P3 => add(b.pos, rotE([0.62, -0.2, 0], b.rot));
/** the bag on the shoulder rises and dips a little as he squeezes it (period N/31: frame 0 and frame N are the same) */
const bob = (f: number) => { const w = (2 * Math.PI * 31 * f) / N; return { pos: add(BAG0.pos, [0, 0.075 * Math.sin(w), 0.03 * Math.sin(w)]), rot: add(BAG0.rot, [0, 0, 0.05 * Math.sin(w)]) }; };
const QBAG = QU.map(([x, z]) => ({ pos: [x + 0.15, 1.3, z - 0.35] as P3, rot: [0.05, -0.4, 0.15] as P3 }));
/** where the bags rest when the carriers sit and wait (row 17) */
const BAG_REST = [{ pos: [BHM[0] - 0.55, 0.3, BHM[1] + 0.2] as P3, rot: [0, 0.6, 0.0] as P3 }, ...QU.map(([x, z]) => ({ pos: [x + 0.45, 0.3, z + 0.1] as P3, rot: [0, -0.8, 0] as P3 }))];
const mixBag = (a: { pos: P3; rot: P3 }, b: { pos: P3; rot: P3 }, t: number) => ({ pos: lerp3(a.pos, b.pos, t), rot: lerp3(a.rot, b.rot, t) });
/** the hook's swing round the crane from the hold-over-the-water to the aft deck (row 1-2) */
const hookA = (f: number): { aim: [number, number]; y: number } => {
  const a0 = Math.atan2(HOOK0[1] - CRANE_AT[1], HOOK0[0] - CRANE_AT[0]), a1 = Math.atan2(LAND_JAR.z - CRANE_AT[1], LAND_JAR.x - CRANE_AT[0]);
  const r0 = Math.hypot(HOOK0[0] - CRANE_AT[0], HOOK0[1] - CRANE_AT[1]), r1 = Math.hypot(LAND_JAR.x - CRANE_AT[0], LAND_JAR.z - CRANE_AT[1]), k = on(f, 140, 180);
  const a = mix(a0, a1 + (a1 - a0 > Math.PI ? -2 * Math.PI : 0), k), r = mix(r0, r1, k);
  const y = f < 140 ? mix(HOOK_Y0, DECK_Y + 6.7, on(f, B.subio, 140)) : mix(DECK_Y + 6.7, DECK_Y + HANG + 1.0, on(f, 180, 200)) - 1.0 * on(f, 202, 212);
  return { aim: [CRANE_AT[0] + r * Math.cos(a), CRANE_AT[1] + r * Math.sin(a)], y }; };
/** the f0 cast of the quay (the hook still), alive: breathing, blinks, idle hands */
function quayF0(f: number, cam: P3): Actor[] {
  const cup = CUP0;
  return [
    stand("rey", REY, KG[0], KG[1], f, cam, { off: 0.1, lean: [-0.04, 0.02], face: PROUD, hRW: cup, hL: [-0.7, 0.55, 0.25] }),
    stand("bh0", AGUADORES[0], BHM[0], BHM[1], f, cam, { y: CRATE_H, off: -0.3, lean: [0.1, 0.06], face: { eyes: "O", mouth: "smile", brows: { ang: 0.05, height: 0.05 } }, hRW: add(SPOUT(bob(f)), [0, -0.06, 0]), hL: [-0.62 - 0.06 * (bob(f).pos[1] - BAG0.pos[1]) / 0.075, 1.25 + 0.22 * (bob(f).pos[1] - BAG0.pos[1]) / 0.075, 0.1] }),
    stand("sv0", SIRVIENTES[0], SV[0], SV[1], f, cam, { off: 0.2, face: { eyes: "O", mouth: "o", brows: { ang: 0.25, height: 0.07 } }, hR: [0.66, 1.7, 0.2], hL: [-0.7, 0.3, 0.25] }),
    stand("sv1", SIRVIENTES[1], SV1[0], SV1[1], f, cam, { off: 0.3, face: { eyes: "O", mouth: "line" }, hR: [0.7, 0.9, 0.3], hL: [-0.7, 0.3, 0.25] }),
    stand("bh1", AGUADORES[1], QU[0][0], QU[0][1], f, cam, { off: -0.3, face: { eyes: "O", mouth: "smile" }, hR: [0.5, 1.35, -0.1], hL: [-0.7, 0.3, 0.25] }),
    stand("bh2", AGUADORES[2], QU[1][0], QU[1][1], f, cam, { off: -0.3, face: { eyes: "arc", mouth: "smile" }, hR: [0.5, 1.35, -0.1], hL: [-0.7, 0.4, 0.25] }),
    stand("m0", MARINEROS[0], 4.2, 3.0, f, cam, { y: DECK_Y, off: 0.1, face: { eyes: "O", mouth: "o", brows: { ang: 0.2, height: 0.06 } }, hR: [0.6, 0.85, 0.55], hL: [-0.6, 0.85, 0.55] }),
    stand("m1", MARINEROS[1], 6.8, 3.0, f, cam, { y: DECK_Y, off: -0.1, face: { eyes: "O", mouth: "wavy" }, hR: [0.7, 1.6, 0.2], hL: [-0.6, 0.85, 0.55] }),
  ];
}
const blank = (place: St["place"]): St => ({ place, jars: {}, hook: null, bags: [], bagPour: null, pours: [], cup: null, letter: null, scroll: null, deepa: null, beef: null, hammer: null,
  shrine: null, earth: 0, plate: null, ladle: null, jug: null, splash: 0, section: null, gulls: 0, doves: 0, dolphins: 0, stool: null, bowl: null, sunAz: 0, night: 0, knock: -1, puff: -1 });
const quayJars = (st: St, f: number, knock = -1) => {
  const sway = 0.05 + 0.02 * Math.sin((2 * Math.PI * 7 * f) / N);
  const k = knock >= 0 && f >= knock ? Math.exp(-(f - knock) / 8) * Math.sin((f - knock) * 1.6) * 0.05 : 0;
  st.jars.q1 = { pos: [JR[0], 0, JR[1]], open: 0, level: 0.55, tilt: k };
  st.jars.q3 = { pos: [JR3[0], 0, JR3[1]], open: 0, level: 0 };
  st.jars.q2 = { pos: [0, 0, 0], open: 0, level: 0, tilt: sway }; };

// ---------- A: the hook and the crane (0-213) ----------
function shotA(f: number, cam: P3): Cast {
  const st = blank("quay"); quayJars(st, f);
  st.hook = f < B.subio ? { aim: HOOK0, y: HOOK_Y0 } : hookA(f);
  st.bags = [bob(f), ...QBAG]; st.bagPour = { bag: 0, to: MOUTH, flow: 1 }; st.gulls = on(f, B.subio - 4, B.subio + 40);
  const actors = quayF0(f, cam), rey = actors[0];
  // "más grandes que un hombre": the king lays his free hand flat over his own head next to the jar
  const up = on(f, B.hombre - 8, B.hombre + 2) * (1 - on(f, B.hombre + 26, B.hombre + 40));
  if (up > 0) { grip(rey, -1, bodyW(rey, -0.2, 2.35, 0.15), up); rey.pose.face = live(up > 0.5 ? { ...PROUD, eyes: "arc" } : PROUD, f, "rey"); }
  st.cup = { pos: handW(rey, "R"), water: 0 };
  // the four servants on the aft deck under the swinging jar: they look up, then at each other in a chain, none understands
  if (f >= 150) { const vA = { pos: [-4.35, 6.45, -1.35] as V, at: [-9.4, 3.45, 7.1] as V };
    [-2.4, -1.5, 0.7, 1.6].forEach((s, i) => { const m = mk(vA, 8.8, s), look = f < B.miraron ? -0.0 : on(f, B.miraron + i * 3, B.miraron + i * 3 + 6) * (i < 2 ? 0.5 : -0.5) * (i % 2 ? -1 : 1);
      const a = stand(`d${i}`, SIRVIENTES[2 + i], m[0], m[1], f, cam, { off: (i - 1.5) * 0.12, look, tilt: f < B.miraron ? -0.18 * on(f, 160, 172) : 0.04, face: f < B.miraron ? AWE : PUZZLED, hR: [0.62, 0.55, 0.35], hL: [-0.62, 0.55, 0.35] });
      if (f > B.entender && i === 1) grip(a, 1, bodyW(a, 0.28, 1.9, 0.1), on(f, B.entender, B.entender + 8));
      actors.push(a); });
    const ms = mk(vA, 10.6, 3.0), sc = on(f, 190, 198); const m2 = stand("m2", MARINEROS[2], ms[0], ms[1], f, cam, { face: PUZZLED, hL: [-0.6, 0.5, 0.3] });
    grip(m2, 1, bodyW(m2, 0.25, 1.9 + 0.06 * Math.sin(f * 1.4) * sc, 0.1), sc); actors.push(m2); }
  return { actors, st };
}

// ---------- R-S: back on the quay (1731-1871), ends on the f0 cast ----------
function shotR(f: number, cam: P3): Cast {
  const st = blank("quay"); quayJars(st, f, 1802);
  st.hook = { aim: HOOK0, y: mix(DECK_Y + 8.6, HOOK_Y0, on(f, 1731, 1792)) };
  const f0 = quayF0(f, cam), byKey = new Map(f0.map((a) => [a.key, a])), actors: Actor[] = [];
  // the king: down the gangway, across to his mark, tired; points at the jar (1822); the brow (1856); lands on the f0 pose
  const p1 = plan(1731, [GANGWAY.x, -1.2], [GANGWAY.x, GANGWAY.zFoot - 0.3]), d1 = doneAt(p1, 1.3), p2 = plan(Math.ceil(d1), [GANGWAY.x, GANGWAY.zFoot - 0.3], KG), d2 = doneAt(p2, 1.3);
  const kf0 = byKey.get("rey")!;
  const wk = walker("rey", REY, f < d1 ? p1 : p2, f, cam, { speed: 1.3, face: f < 1815 ? TIRED : STERN, hR: [0.5, 0.62, 0.42] }), t = on(f, d2, d2 + 12);
  const rey: Actor = t <= 0 ? wk : { ...kf0, pose: blendPose(rebase(wk, kf0.at), kf0.pose, t) };
  if (t > 0 && t < 1) rey.pose.face = wk.pose.face;
  const pt = on(f, 1815, 1824) * (1 - on(f, 1846, 1858)); if (pt > 0) grip(rey, -1, [JR[0], 0.95, JR[1]], pt);
  const brow = on(f, B.por - 2, B.por + 4) * (1 - on(f, 1866, 1871));
  if (brow > 0) rey.pose.face = live(brow > 0.5 ? BROW : PROUD, f, "rey");
  actors.push(rey); st.cup = { pos: handW(rey, "R"), water: 0 };
  // the knocking servant: behind the jar's right side; two knocks, the jar rings hollow; then back to his mark and his f0 pose
  { const kp: [number, number] = [JR[0] - 1.2, JR[1] - 0.25], sp = plan(1814, kp, SV), sd = doneAt(sp, 1.2), sv0f = byKey.get("sv0")!;
    if (f < 1814) { const a = stand("sv0", SIRVIENTES[0], kp[0], kp[1], f, cam, { off: 0.25, face: f > 1802 ? SHOCK : f > 1790 ? FOCUS : WATCH, hL: [-0.7, 0.3, 0.25] });
      const knockK = Math.max(on(f, 1790, 1796) * (1 - on(f, 1796, 1799)), on(f, 1798, 1802) * (1 - on(f, 1803, 1808))), surf = add(v3(JR, 1.25), scl(sub([kp[0], 0, kp[1]], v3(JR, 0)), 0.92 / Math.hypot(kp[0] - JR[0], kp[1] - JR[1])));
      grip(a, 1, add(surf, [0, 0, 0]), knockK > 0 ? 0.55 + 0.45 * knockK : 0); actors.push(a); }
    else if (f < sd) actors.push(walker("sv0", SIRVIENTES[0], sp, f, cam, { speed: 1.2, face: SHOCK }));
    else { const a = { ...sv0f }; actors.push(a); } }
  st.knock = 1802;
  // the carriers: sitting and waiting; at "llenarlas" they rise in a chain; the first climbs his crate, the bag goes up, the pour begins
  const rise = [B.llenarlas, B.llenarlas + 5, B.llenarlas + 9];
  ["bh0", "bh1", "bh2"].forEach((key, i) => { const fa = byKey.get(key)!, who = AGUADORES[i], at = fa.at;
    const sitP = i === 0 ? sit(key, who, at[0], at[2], CRATE_H, f, cam, { face: TIRED, hR: [0.55, 0.5, 0.5], hL: [-0.55, 0.5, 0.5], y: 0 }) : knee(key, who, at[0], at[2], f, cam, { face: TIRED, hR: [0.45, 0.4, 0.45], hL: [-0.45, 0.4, 0.45] });
    const t = on(f, rise[i], rise[i] + 12);
    if (t <= 0) { actors.push(sitP); return; }
    const up = i === 0 ? lift(fa.pose, CRATE_H / fa.S) : fa.pose, base: Actor = { ...fa, at: i === 0 ? [at[0], 0, at[2]] : at, floor: 0 };
    actors.push({ ...base, floor: i === 0 && t > 0.6 ? CRATE_H : 0, at: base.at, pose: blendPose(sitP.pose, up, t) }); });
  const bagT = [on(f, 1838, 1856), on(f, 1842, 1858), on(f, 1846, 1862)];
  st.bags = [mixBag(BAG_REST[0], bob(f), bagT[0]), mixBag(BAG_REST[1], QBAG[0], bagT[1]), mixBag(BAG_REST[2], QBAG[1], bagT[2])];
  st.bagPour = { bag: 0, to: MOUTH, flow: on(f, 1855, 1866) };
  // the carrier's right hand follows the bag's spout as it rises (it is on the spout at f0)
  { const a = actors.find((x) => x.key === "bh0")!, t = bagT[0]; if (t > 0 && t < 1) grip(a, 1, add(SPOUT(st.bags[0]), [0, -0.06, 0]), t); }
  for (const key of ["sv1", "m0", "m1"]) actors.push(byKey.get(key)!);
  return { actors, st };
}

// ============ the council hall in Jaipur (rows 3-5) ============
const KING_SEAT: [number, number] = [GADDI.x, GADDI.z - 0.95];
const SAGE_M = [mk(V9101, 2.9, -0.55), mk(V9101, 3.9, 1.2), mk(V9101, 5.2, -1.95)];
const COURT: [number, number] = [HALL.x - 1.6, GADDI.z - 1.2];
const MURAL_SV: [number, number] = [HALL.x + 9.4, -0.2], DEEPA: P3 = [HALL.x + 9.95, 0, -1.15];
function shotBC(f: number, cam: P3): Cast {
  const st = blank("hall"); st.sunAz = Math.PI - 0.32;
  const L0: P3 = [HALL.x + 0.05, 1.0, GADDI.z - 1.33], letterUp = f < 338 ? 1 : 1 - on(f, 338, 356);
  const lp = add(lerp3([HALL.x + 0.1, 0.72, GADDI.z - 1.2], L0, letterUp), [0.06 * osc(f, 47), 0.05 * osc(f, 31, 1), 0]);
  st.letter = { pos: lp, flip: on(f, B.coronacion - 10, B.coronacion + 2) };
  const kFace = f < B.coronacion ? { ...CALM, eyes: "O" as const } : f < B.rechazarlo ? HAPPY : f < 338 ? PROUD : f < B.prohibian ? CALM : WORRY;
  const rey = sit("rey", REY, KING_SEAT[0], KING_SEAT[1], 0.52, f, cam, { face: kFace, look: 0.02 });
  const side: P3 = scl(sub(dl(rey.pose.turn, 1, 0, 0), [0, 0, 0]), 0.19);
  grip(rey, 1, add(lp, side), 1); grip(rey, -1, sub(lp, side), 1);
  const actors: Actor[] = [rey];
  // the courtier: at "insulto" his hand flies to his mouth
  { const a = stand("court", SIRVIENTES[2], COURT[0], COURT[1], f, cam, { off: -0.2, face: f > B.insulto - 4 ? SHOCK : WATCH, look: -0.25 }); grip(a, 1, bodyW(a, 0.05, 1.25, 0.45), on(f, B.insulto - 6, B.insulto + 2)); actors.push(a); }
  // the sages (the approved still): the old one raises his palm "no" at "prohibían", points at the ocean mural at "océano"; the others nod
  SAGE_M.forEach((m, i) => { const key = `sage${i}`, nod = f > B.prohibian ? 0.08 * Math.max(0, Math.sin((f - B.prohibian - i * 4) * 0.35)) * (1 - on(f, 410, 420)) : 0;
    const o: SO = i === 0 ? { off: 0.25, lean: [0.05, 0], face: f < 360 ? { ...SABIOS[0].face, mouth: "line" } : NO } : i === 1 ? { off: -0.2, face: { ...SABIOS[1].face, brows: { ang: -0.12, height: 0.03 } } } : { off: 0.2, face: { eyes: "O", mouth: "line", brows: { ang: 0.1, height: 0.05 } } };
    const a = stand(key, SABIOS[i], m[0], m[1], f, cam, { ...o, tilt: 0.03 + nod, hR: i ? [0.35, 0.85, 0.5] : [0.6, 0.35, 0.35], hL: i ? [-0.35, 0.85, 0.5] : [-0.72, 0.3, 0.25] });
    if (i === 0) { const palm = on(f, 352, 362) * (1 - on(f, 380, 388)), point = on(f, 384, 396) * (1 - on(f, 452, 466));
      if (palm > 0) a.pose.handL = lerp3(a.pose.handL, [-0.95, 2.05, 0.45], palm);
      if (point > 0) grip(a, -1, [m[0] + 1.5, 1.4, m[1] - 0.5], point); }
    actors.push(a); });
  // the servant by the mural blows out the oil lamp at "pureza"
  { const blow = on(f, B.pureza - 10, B.pureza - 2) * (1 - on(f, B.pureza + 8, B.pureza + 16));
    actors.push(stand("lampsv", SIRVIENTES[4], MURAL_SV[0], MURAL_SV[1], f, cam, { off: -0.1, lean: [0.14 * blow, -0.1 * blow], face: blow > 0.3 ? BLOW : WATCH, hL: [-0.55, 0.9, 0.45] }));
    st.deepa = { pos: DEEPA, flame: 1 - on(f, B.pureza - 1, B.pureza + 2), puff: f >= B.pureza ? f - B.pureza : -1 }; }
  // a palace servant between the pillars on the way to the mural (out of the approved still): he points at the ocean on "océano"
  if (f >= 380) { const pt = on(f, 400, 412), a = stand("priest", SIRVIENTES[2], HALL.x + 4.25, HALL.z + 0.8, f, cam, { off: 0.15, face: pt > 0.5 ? STERN : WATCH, hL: [-0.6, 0.8, 0.4], hR: [0.55, 0.85, 0.45] });
    if (pt > 0) grip(a, 1, [HALL.x + 9.6, 1.7, HALL.z - 0.7], pt); actors.push(a); }
  return { actors, st };
}
/** D: days pass. The sun swings over the jali, a night of lamps, day again; the king argues, the sages shake their heads; the scroll of five */
function shotD(f: number, cam: P3): Cast {
  const st = blank("hall"); const k = on(f, 467, 500), n = on(f, 500, 508) * (1 - on(f, 522, 530));
  st.sunAz = f < 513 ? mix(Math.PI - 0.95, Math.PI + 0.35, k) : mix(Math.PI - 1.0, Math.PI - 0.32, on(f, 522, 536)); st.night = n;
  const tired = f < 540, actors: Actor[] = [];
  const arg = 1 - on(f, 538, 548), sw = osc(f, 22), sw2 = osc(f, 22, Math.PI);
  const rey = stand("rey", REY, HALL.x, 1.45, f, cam, { face: talking(tired ? WORRY : f < B.cinco ? CALM : HAPPY, f, 479, 530), lean: [0.04 * sw * arg, 0.05],
    hR: [mix(0.72, 0.8, arg), mix(0.6, 1.6 + 0.5 * sw, arg), mix(0.3, 0.45, arg)], hL: [mix(-0.72, -0.8, arg), mix(0.6, 1.6 + 0.5 * sw2, arg), mix(0.3, 0.45, arg)] });
  actors.push(rey); st.cup = { pos: handW(rey, "R"), water: 0 };
  const SG: [number, number][] = [[HALL.x - 1.35, 2.9], [HALL.x + 1.4, 3.1], [HALL.x + 2.1, 1.3]];
  SG.forEach((m, i) => { const shake = f < 540 ? 0.35 * osc(f, 14, i) * on(f, 470 + i * 3, 480 + i * 3) : 0;
    const a = stand(`sage${i}`, SABIOS[i], m[0], m[1], f, cam, { look: shake, face: f < B.cinco ? NO : CALM, hR: [0.35, 0.85, 0.5], hL: [-0.35, 0.85, 0.5] });
    if (i === 0) { const up = on(f, B.cinco - 6, B.cinco + 2); if (up > 0) a.pose.handL = lerp3(a.pose.handL, [-0.85, 2.3, 0.4], up); }
    actors.push(a); });
  // the scribe unrolls the scroll; five icons pop one by one
  const sc: [number, number] = [HALL.x - 0.85, 0.85], scr = stand("scribe", SIRVIENTES[1], sc[0], sc[1], f, cam, { off: 0.15, face: f > B.cinco ? HAPPY : FOCUS });
  const unroll = on(f, 544, 554), top = add(bodyW(scr, 0.5, 0.95, 0.6), [0.04 * osc(f, 43), 0.035 * osc(f, 29, 2), 0]);
  st.scroll = { pos: top, k: unroll, icons: f < 552 ? 0 : Math.min(5, 1 + Math.floor((f - 552) / 4)) };
  grip(scr, 1, add(top, scl(dl(scr.pose.turn, 1, 0, 0), 0.22 * 0.5 * 1.4)), 1); grip(scr, -1, add(top, scl(dl(scr.pose.turn, -1, 0, 0), 0.22 * 0.5 * 1.4)), 1);
  actors.push(scr);
  return { actors, st };
}

// ============ inside the steamer (rows 6-10, 12) ============
const I3 = (x: number, y: number, z: number): P3 => [INT.x + x, y, INT.z + z];
const KC: [number, number] = [INT.x + 20.2, INT.z + 2.05];
const PORT_G = I3(1.4, 1.5, -2.36);
function kingInCabin(f: number, cam: P3, face: Face, o: SO = {}) {
  const a = sit("rey", REY, KC[0], KC[1], CABIN.bed.h + 0.07, f, cam, { face, ...o });
  return a; }
function shotEI(f: number, cam: P3): Cast {
  const st = blank("inside"); const actors: Actor[] = [];
  // E: the galley. The cook throws the beef out of the porthole; a sailor nails NO BEEF to the wall
  if (f < 660) {
    const throwK = on(f, 618, 626), flyK = on(f, 624, 636), cook = stand("cook", COCINERO, INT.x + 1.95, INT.z - 1.45, f, cam, { off: 0.2, face: f < 636 ? ANGRY : { ...STERN, mouth: "smirk" },
      lean: [0, -0.08 * throwK], hR: [0.6, 1.25, 0.45], hL: [-0.7, 0.6, 0.35] });
    // wind-up (the beef goes back over his shoulder), the throw towards the porthole, the follow-through; then he dusts his hands
    const wind = on(f, 606, 617) * (1 - on(f, 619, 624)), thr = on(f, 619, 625), dust = on(f, 636, 644);
    cook.pose.handR = lerp3(lerp3(lerp3(cook.pose.handR, add(cook.pose.hips, dl(cook.pose.turn, 0.75, 0.95, -0.35)), wind), add(cook.pose.hips, dl(cook.pose.turn, 0.35, 0.8, 0.85)), thr * (1 - wind)), add(cook.pose.hips, dl(cook.pose.turn, 0.18, 0.55 + 0.06 * osc(f, 6), 0.55)), dust);
    cook.pose.handL = lerp3(cook.pose.handL, add(cook.pose.hips, dl(cook.pose.turn, -0.18, 0.55 - 0.06 * osc(f, 6), 0.55)), dust);
    actors.push(cook);
    const hand = handW(cook, "R");
    if (f < 624) st.beef = add(hand, [0, 0.05, 0]); else if (flyK < 1) { const p = lerp3(add(hand, [0, 0.05, 0]), PORT_G, flyK); p[1] += 0.35 * Math.sin(Math.PI * flyK); st.beef = p; }
    const strikes = [628, 635, 642], hk = Math.max(...strikes.map((s) => on(f, s - 5, s) * (1 - on(f, s, s + 3))));
    const sail = stand("m1", MARINEROS[1], INT.x + 5.6, INT.z - 1.85, f, cam, { off: -0.35, face: f >= 642 ? { ...STERN, eyes: "moon", lid: 0.4 } : FOCUS, look: -0.3 });
    const nail = I3(5.17, 1.95, -2.33), done = on(f, 645, 654); grip(sail, 1, add(nail, [0.12, 0.25 * (1 - hk), 0.18 * (1 - hk)]), 1 - done); grip(sail, -1, I3(5.05, 1.6, -2.3), 1 - done);
    if (done > 0.5) sail.pose.face = live({ ...PROUD, eyes: "moon" }, f, "m1");
    st.hammer = { grip: handW(sail, "R"), dir: [-0.6 * hk - 0.1, 0.5 - 0.8 * hk, -0.4] }; actors.push(sail);
  }
  // F: two servants set the family shrine on its table and fold their hands
  const set = on(f, 676, 702), shrineAt: P3 = I3(CABIN.shrine.x, 0.75 + 0.3 * (1 - set), CABIN.shrine.z + 0.3);
  st.shrine = { pos: shrineAt, yaw: Math.PI };
  if (f >= 650) {
    [[-0.78, "sv0", 0], [0.78, "sv5", 5]].forEach(([dx, key, wi]) => { const x = INT.x + CABIN.shrine.x + (dx as number), z = INT.z + CABIN.shrine.z - 0.25, pray = on(f, 706, 716);
      const a = stand(key as string, SIRVIENTES[wi as number], x, z, f, cam, { face: pray > 0.5 ? PRAY : FOCUS, hR: [0.12, 1.3, 0.56], hL: [-0.12, 1.3, 0.56] });
      if (pray < 1) grip(a, (dx as number) < 0 ? 1 : -1, add(shrineAt, [(dx as number) < 0 ? -0.47 : 0.47, 0.45, 0]), 1 - pray);
      if (f < 797 || key === "sv5") actors.push(a); });
  }
  // the king on the edge of his bed (from F on): watches, then eats, then raises the cup
  if (f >= 650) {
    const eat = f >= 845 && f < 866, raise = on(f, 868, 884);
    const kFace = f < 719 ? CALM : f < 797 ? WATCH : f < 845 ? CALM : f < 866 ? CHEW : f < 905 ? { ...CALM, lid: 0.55 } : TENDER;
    const rey = kingInCabin(f, cam, kFace, { hR: [0.45, 0.62, 0.62], hL: [-0.6, 0.5, 0.5] });
    if (eat) { const bite = Math.max(0, Math.sin(((f - 845) / 10) * Math.PI)); grip(rey, -1, bodyW(rey, -0.05, 1.25, 0.5), 0.2 + 0.8 * bite); }
    const cupT = I3(20.35, 1.0, 1.45);
    if (raise > 0) grip(rey, 1, cupT, raise);
    actors.push(rey); st.cup = { pos: add(handW(rey, "R"), [0, 0.0, 0]), water: f >= 865 ? 1 : 0.6 };
  }
  // G: a servant kneels and pours red earth from a brass bowl under the bed
  st.earth = on(f, 744, 792);
  if (f >= 700 && f < 800) { const a = knee("sv3", SIRVIENTES[3], INT.x + 21.88, INT.z + 1.62, f, cam, { face: FOCUS, off: 0.4 });
    const tip = on(f, 738, 748) * (1 - on(f, 790, 798)), bowl = I3(21.4, 0.52 + 0.08 * tip, 1.82); grip(a, 1, add(bowl, [0.14, -0.02, 0]), 1); grip(a, -1, add(bowl, [-0.14, -0.02, 0]), 1);
    st.plate = null; actors.push(a);
    st.bowl = { pos: bowl, tilt: 0.9 * tip };
    if (tip > 0.3) st.pours.push({ a: add(bowl, [-0.1, 0.12, 0.12]), b: I3(20.95, 0.03, 2.2), t: 0.3, flow: Math.min(1, (tip - 0.3) / 0.4), kind: "earth" }); }
  // H: the food offered to the god first, then to the king
  if (f >= 797 && f < 870) { const hp = plan(797, [INT.x + 22.62, INT.z + 2.2], [INT.x + 22.25, INT.z + 1.15]), hd = doneAt(hp), toKing = on(f, 836, 850);
    if (f < hd) { const a = walker("sv0", SIRVIENTES[0], hp, f, cam, { face: PRAY, hR: [0.22, 0.78, 0.5], hL: [-0.22, 0.78, 0.5] }); st.plate = add(scl(add(handW(a, "R"), handW(a, "L")), 0.5), [0, 0.03, 0]); actors.push(a); }
    else { const a = stand("sv0", SIRVIENTES[0], INT.x + 22.25, INT.z + 1.15, f, cam, { face: toKing > 0.5 ? HAPPY : PRAY, off: mix(-0.5, 0.4, toKing) });
      const plateP = lerp3(I3(22.75, 1.15, 1.85), I3(20.85, 0.92, 1.5), toKing); grip(a, 1, add(plateP, [0.12, -0.02, 0]), 1); grip(a, -1, add(plateP, [-0.12, -0.02, 0]), 1);
      st.plate = plateP; actors.push(a); } }
  return { actors, st };
}
function shotL(f: number, cam: P3): Cast {
  const st = blank("inside"); const actors: Actor[] = []; st.earth = 1;
  st.shrine = { pos: I3(CABIN.shrine.x, 0.75, CABIN.shrine.z + 0.3), yaw: Math.PI };
  const J = I3(CABIN.jar.x, 0, CABIN.jar.z); st.jars.cab = { pos: J, open: 1, level: 1 };
  // the earth, scattered by hand from a bowl
  { const a = stand("sv3", SIRVIENTES[3], INT.x + 20.9, INT.z + 1.45, f, cam, { face: FOCUS, off: -0.3 }), toss = osc(f, 16);
    const bowl = bodyW(a, -0.45, 0.5, 0.55); grip(a, -1, add(bowl, [0, -0.02, 0]), 1); grip(a, 1, add(bowl, [0.25 + 0.15 * toss, 0.1 + 0.08 * toss, 0.15]), on(f, 1140, 1150));
    st.bowl = { pos: bowl, tilt: 0.2 };
    const fl = on(f, 1150, 1158) * (1 - on(f, 1192, 1200)); if (fl > 0) st.pours.push({ a: handW(a, "R"), b: I3(20.7, 0.02, 2.35), t: 0.3, flow: fl * (0.6 + 0.4 * Math.max(0, toss)), kind: "earth" });
    actors.push(a); }
  // the king by the jar at dawn: stretches, then holds out his cup
  const stretch = on(f, 1133, 1140) * (1 - on(f, 1160, 1172));
  const rey = stand("rey", REY, INT.x + 22.35, INT.z + 0.45, f, cam, { face: stretch > 0.4 ? { eyes: "line", mouth: "o", mouthOpen: 0.7, brows: { ang: 0.1, height: 0.06 } } : f < B.copa ? CALM : HAPPY, hL: [-0.7, 0.5, 0.3] });
  if (stretch > 0) { grip(rey, -1, bodyW(rey, -0.45, 2.5, 0.05), stretch); grip(rey, 1, bodyW(rey, 0.45, 2.5, 0.05), stretch); }
  const cupT = I3(22.68, 1.05, 0.05); grip(rey, 1, cupT, on(f, 1196, 1210) * (1 - stretch));
  actors.push(rey); st.cup = { pos: handW(rey, "R"), water: on(f, 1228, 1248) };
  // the servant on a stool by the jar: the long ladle into the jar's mouth, out, over the cup, poured
  const stool = I3(23.0, 0, -0.22); st.stool = stool;
  const a = stand("sv5", SIRVIENTES[5], stool[0], stool[2], f, cam, { y: 0.4, off: -0.5, face: f > 1225 ? HAPPY : FOCUS });
  const mouth = add(J, [0, JAR.s * JAR.mouthY - 0.12, 0]), dip = on(f, 1204, 1214) * (1 - on(f, 1218, 1226)), over = on(f, 1218, 1228);
  const bowl = lerp3(lerp3(add(mouth, [0.25, 0.5, 0.35]), mouth, dip), add(st.cup.pos, [0.05, 0.68, 0.04]), over);
  const gripP = bodyW(a, 0.35, 0.6, 0.55); grip(a, 1, gripP, 1); grip(a, -1, add(gripP, scl(sub(bowl, gripP), -0.2 / Math.max(0.01, len(sub(bowl, gripP))))), 1);
  const g0 = handW(a, "R"); st.ladle = { grip: g0, bowl, roll: 1.4 * on(f, 1226, 1232) * (1 - on(f, 1244, 1250)) }; actors.push(a);
  if (f >= 1226 && f < 1252) st.pours.push({ a: add(bowl, [0, 0.02, 0]), b: add(st.cup.pos, [0, 0.2, 0]), t: 0.2, flow: on(f, 1226, 1229) * (1 - on(f, 1247, 1252)), kind: "water" });
  return { actors, st };
}

// ============ the hold (row 11) ============
const H3 = (x: number, y: number, z: number): P3 => [HOLD.x + x, y, HOLD.z + z];
function shotJK(f: number, cam: P3): Cast {
  const st = blank("hold"); const actors: Actor[] = [];
  HOLD.jars.forEach((x, i) => (st.jars[`h${i}`] = { pos: H3(x, 0, 0), open: 0, level: 1 }));
  // the section of the middle jar: the front half slides away, the water rises to the brim
  if (f >= 1073) { st.section = { clip: on(f, 1078, 1096), level: on(f, 1084, B.litros) }; st.jars.h1.level = 0; }
  // four sailors push the first jar in a chain (each pushes the one in front) and cannot move it
  const J1 = H3(HOLD.jars[0], 0, 0), right: P3 = (() => { const v = view(1000), dx = v[3] - v[0], dz = v[5] - v[2], l = Math.hypot(dx, dz); const fx = dx / l, fz = dz / l, rx = -fz, rz = fx, cx = rx, cz = rz, cl = Math.hypot(cx, cz); return [cx / cl, 0, cz / cl]; })();
  const push = on(f, B.pesaba - 8, B.pesaba) * (1 - on(f, B.kilos + 2, B.kilos + 10)), heave = push * (0.5 + 0.5 * Math.max(0, osc(f, 10)));
  let front: P3 = add(J1, scl(right, 0.95 + 0.25));
  for (let i = 0; i < 4; i++) { const k = i, p = add(J1, scl(right, 1.3 + 0.68 * k)), key = `push${i}`;
    const toJar = Math.atan2(-right[0], -right[2]), cr = cam, az = Math.atan2(cr[0] - p[0], cr[2] - p[2]);
    const a = stand(key, MARINEROS[i % 3], p[0], p[2], f, cam, { turn: az + wrap(toJar - az) * (0.25 + 0.5 * push), face: push > 0.2 ? STRAIN : f > B.kilos + 6 ? { ...TIRED, mouth: "wavy" } : WATCH });
    const tgt = i === 0 ? add(J1, add(scl(right, 0.95), [0, 1.05, 0])) : add(front, [0, 1.15, 0]);
    grip(a, 1, add(tgt, [0, 0.08, -0.05]), push); grip(a, -1, add(tgt, [0, -0.08, 0.05]), push);
    const lean: [number, number] = [-right[0] * 0.38 * heave, -right[2] * 0.38 * heave]; a.pose.lean = lean;
    if (f > B.kilos + 8 && i === 1) grip(a, 1, bodyW(a, 0.25, 1.9, 0.1), on(f, B.kilos + 8, B.kilos + 16));
    actors.push(a); front = [a.at[0], 0, a.at[2]]; }
  // a sailor beside the middle jar for scale (rows K)
  actors.push(stand("scale", MARINEROS[2], HOLD.x - 0.9, HOLD.z - 1.0, f, cam, { face: f > B.litros - 6 ? AWE : WATCH, off: -0.2, hL: [-0.3, 1.0, 0.4], hR: [0.3, 1.0, 0.4] }));
  return { actors, st };
}

// ============ at sea (rows 13, 15, 16) ============
const S3 = (x: number, y: number, z: number): P3 => [SHIP_SEA.x + x, DECK_Y + y, SHIP_SEA.z + z];
export const SEA_JARS: [number, number][] = [[-35.24, 3.86], [-35.37, 1.94], [-35.5, 0.02]];
function seaJars(st: St, open: number) { SEA_JARS.forEach(([x, z], i) => (st.jars[`s${i}`] = { pos: S3(x, 0, z), open, level: 1 })); }
function shotM(f: number): Cast { const st = blank("sea"); seaJars(st, on(f, 1300, 1326)); st.sunAz = -2.4 + 1.6 * on(f, 1254, 1340); st.dolphins = f - 1254; return { actors: [], st }; }
function shotPQ(f: number, cam: P3): Cast {
  const st = blank("sea"); seaJars(st, 0); st.sunAz = -1.58; st.doves = on(f, 1688, 1731) + (f >= 1731 ? 0 : 0);
  const actors: Actor[] = [];
  const open = on(f, B.cargo - 6, B.cargo + 6), home = f >= B.casa - 6;
  const kFace = f < B.casa - 6 ? SAD : f < B.cargo - 4 ? TENDER : f < B.dioses ? { ...HAPPY, mouth: "laugh" as const, mouthOpen: 0.5 } : PROUD;
  const rey = stand("rey", REY, SHIP_SEA.x - 27.7, SHIP_SEA.z + 5.0, f, cam, { face: kFace, look: home ? 0.05 : 0.45, hR: [0.5, 0.75, 0.45], hL: [-0.7, 0.45, 0.25] });
  if (open > 0) { rey.pose.handR = lerp3(rey.pose.handR, [1.05, 1.95, 0.25], open); rey.pose.handL = lerp3(rey.pose.handL, [-1.05, 1.95, 0.25], open); }
  actors.push(rey); st.cup = { pos: handW(rey, "R"), water: 1 };
  // the piece of Jaipur on deck: a servant sprinkles earth on the red path; another prays at the shrine; a sailor stares
  { const p: P3 = S3(PAVILION.x + 3.6, 0, PAVILION.z + 0.5), a = stand("sv3", SIRVIENTES[3], p[0], p[2], f, cam, { face: FOCUS, hR: [0.6, 1.0 + 0.1 * osc(f, 16), 0.5] }); grip(a, -1, bodyW(a, -0.45, 0.5, 0.55), 1); actors.push(a); }
  { const p = mk({ pos: [-22.5, 0, -1.0], at: [-40, 0, 3.0] }, 12.0, 3.9), a = stand("sv0", SIRVIENTES[0], SHIP_SEA.x + p[0] + 0.9, SHIP_SEA.z + p[1] + 0.6, f, cam, { face: PRAY, hR: [0.12, 1.3, 0.56], hL: [-0.12, 1.3, 0.56] }); actors.push(a); }
  actors.push(stand("m2", MARINEROS[2], SHIP_SEA.x - 31.0, SHIP_SEA.z + 2.6, f, cam, { face: f > B.cargo ? AWE : WATCH, hR: [0.45, 1.6, 0.45], hL: [-0.7, 0.35, 0.25] }));
  return { actors, st };
}

// ============ London (row 14) ============
const L3 = (x: number, y: number, z: number): P3 => [LON.x + x, y, LON.z + z];
const CROWD: Who[] = [INGLESES[0], DAMAS[0], INGLESES[1], INGLESES[2], DAMAS[1], INGLESES[3], DAMAS[2]];
export const crowdSpots = (() => { const out: [number, number, number][] = []; let s = 11; const r = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  for (let row = 0; row < 4; row++) for (let i = 0; i < 13; i++) out.push([-6.2 + i * 1.15 + (row % 2) * 0.55 + (r() - 0.5) * 0.3, LON.carpet + 3.3 + row * 0.95 + (r() - 0.5) * 0.2, row * 13 + i]);
  return out; })();
function shotN(f: number, cam: P3): Cast {
  const st = blank("london"); const actors: Actor[] = [];
  const pl = plan(1343, [LON.x + 3.4, LON.z + LON.carpet - 0.1], [LON.x + 1.0, LON.z + LON.carpet - 0.1]);
  const rey = walker("rey", REY, pl, f, cam, { face: STERN, hR: [0.5, 0.62, 0.42] }); actors.push(rey); st.cup = { pos: handW(rey, "R"), water: 1 };
  actors.push(walker("sv0", SIRVIENTES[0], plan(1343, [LON.x + 4.7, LON.z + LON.carpet + 0.3], [LON.x + 2.3, LON.z + LON.carpet + 0.3]), f, cam, { face: WATCH }));
  const kx = rey.at[0];
  crowdSpots.forEach(([x, z, i]) => { const who = CROWD[i % CROWD.length], wx = LON.x + x, turnK = on(f, 1350 + Math.abs(wx - kx) * 3, 1358 + Math.abs(wx - kx) * 3);
    const lookTo = Math.atan2(kx - wx, LON.carpet - z) - Math.atan2(cam[0] - wx, cam[2] - (LON.z + z));
    actors.push(stand(`c${i}`, who, wx, LON.z + z, f, cam, { look: 0.5 * wrap(lookTo) * turnK, face: turnK > 0.5 ? (i % 3 ? AWE : PUZZLED) : WATCH, off: ((i * 37) % 10) / 25 - 0.2,
      hR: i % 4 === 0 ? [0.6, 1.9 + 0.1 * osc(f, 18, i), 0.3] : [0.6, 0.45, 0.35] })); });
  // guardsmen in scarlet lining the carpet
  [[-3.8, 12.3], [6.4, 12.3], [9.0, 12.3], [-4.2, 15.9], [-1.4, 15.9], [4.2, 15.9], [7.0, 15.9]].forEach(([x, z], i) => actors.push(stand(`gd${i}`, GUARDIAS[i % 2], LON.x + x, LON.z + z, f, cam, { face: { eyes: "moon", lid: 0.55, mouth: "line" }, hR: [0.62, 0.3, 0.2], hL: [-0.62, 0.3, 0.2] })));
  return { actors, st };
}
// ============ the banquet (row 14) ============
const Bq3 = (x: number, y: number, z: number): P3 => [BANQ.x + x, y, BANQ.z + z];
function shotO(f: number, cam: P3): Cast {
  const st = blank("banquet"); const actors: Actor[] = [];
  const cover = on(f, B.probo - 6, B.probo + 2);
  const rey = sit("rey", REY, BANQ.x + 4.86, BANQ.z, 0.51, f, cam, { face: f < B.probo - 6 ? CALM : f < B.agua2 ? NO : { ...PROUD, mouth: "smirk" as const }, look: f > B.no ? 0.12 * osc(f, 9) * (1 - on(f, 1446, 1452)) : 0.02, hR: [0.15, 1.35, 0.95], hL: [-0.55, 0.45, 0.5] });
  // the cup is held up in front of him (the table is behind his card); the other hand comes over it like a lid
  grip(rey, 1, [BANQ.x + 4.86 + 0.45, 0.7, BANQ.z + 0.24], 1); const cupP = add(handW(rey, "R"), [0, 0.02, 0]); grip(rey, -1, add(cupP, [0.04, 0.3, 0.0]), cover);
  actors.push(rey); st.cup = { pos: cupP, water: 0 };
  // the waiter with the jug of WATER: comes in, tilts, the water splashes on the king's hand; he is offended
  const wIn = on(f, 1392, 1412), tilt = on(f, 1416, 1426) * (1 - on(f, 1462, 1472));
  const w = stand("waiter", CAMARERO, BANQ.x + mix(3.9, 4.95, wIn), BANQ.z + mix(2.0, 0.82, wIn), f, cam, { face: f > 1462 ? OFFENDED : f > B.probo ? SHOCK : CALM, look: -0.25, hL: [-0.6, 1.25, 0.45] });
  const jugP = lerp3(add(bodyW(w, 0.5, 0.6, 0.5), [0, 0, 0]), add(cupP, [0.02, 0.2, 0.56]), tilt); grip(w, 1, jugP, 1); actors.push(w);
  st.jug = { pos: jugP, tilt: 1.05 * tilt, yaw: Math.atan2(cupP[0] - jugP[0], cupP[2] - jugP[2]) };
  if (tilt > 0.6) { st.pours.push({ a: add(jugP, [0, 0.3, -0.28]), b: add(cupP, [0, cover > 0.5 ? 0.34 : 0.18, 0]), t: 0.16, flow: Math.min(1, (tilt - 0.6) / 0.3), kind: "water" }); st.splash = cover; }
  // the guests down the table, in a chain reaction
  [[0.8, -1], [0.8, 1], [1.85, -1], [1.85, 1], [2.9, -1], [2.9, 1], [3.95, -1], [3.95, 1]].forEach(([x, s], i) => { const who = [INGLESES[0], DAMAS[0], DAMAS[1], INGLESES[1], INGLESES[3], DAMAS[2], DAMAS[0], INGLESES[2]][i];
    const react = on(f, 1458 + (4 - Math.floor(i / 2)) * 4, 1466 + (4 - Math.floor(i / 2)) * 4), lady = who.hat?.kind === "flores";
    const a = sit(`g${i}`, who, BANQ.x + x, BANQ.z + s * 1.15, 0.51, f, cam, { face: react > 0.5 ? (lady ? SHOCK : OFFENDED) : f > B.probo ? WATCH : HAPPY, look: react * 0.35 * -s, hR: [0.5, 0.85, 0.5], hL: [-0.5, 0.85, 0.5] });
    if (lady && react > 0) grip(a, 1, bodyW(a, 0.05, 1.25, 0.45), react);
    actors.push({ ...a, hat: lady }); });
  return { actors, st };
}

// ============ the cast at a frame ============
export function cast(fIn: number): Cast {
  const f = fIn === THUMB ? 40 : filmF(fIn), cam = camOf(fIn);
  if (f < 214) return shotA(f, cam);
  if (f < 467) return shotBC(f, cam);
  if (f < 580) return shotD(f, cam);
  if (f < 973) return shotEI(f, cam);
  if (f < 1133) return shotJK(f, cam);
  if (f < 1254) return shotL(f, cam);
  if (f < 1343) return shotM(f);
  if (f < 1390) return shotN(f, cam);
  if (f < 1498) return shotO(f, cam);
  if (f < 1731) return shotPQ(f, cam);
  return shotR(f, cam);
}
export { HOOK0 as HOOK_AIM0 };

// Los elefantes de Metelo · THE ACTING: who is on screen, where, in what pose, holding what, and the state of every raft, elephant and prop.
// A pure function of the frame. Positions are world metres; poses are in the actor's own D units round its `at`.
// RULES R1: every actor carries `floor`, the real surface under its feet, so the film lays its shadow there.
// Walks: steps of ≤ 0.48 m; a hand aimed at a world point is pulled back to the arm's reach; what a hand holds follows the hand.
import * as THREE from "three";
import { type Pose3, type V3, type Face } from "../../kit/character/skeleton";
import { mix, blinkAt, stepWalk, talk, STEP_F, type Word, type StepPlan } from "../../kit/character/motion";
import type { Style3 } from "../../kit/character/build";
import type { ElePose } from "./utileria";
import { stance, seated, kneel, dl } from "./cuerpo";
import { GENERAL, LEGION, MARINERO, MERCADERES, CUIDADORES, CAMPESINOS, type Who } from "./reparto";
import { view, mk, V9100, V9101, R0P, R0_YAW, RT, RV, GATE0, KNOCK_JAR, KNOCKER, LIDJAR, RI, type V } from "./camara";
import { filmF, on, B, placeAt, type Place } from "./pistas";
import { THUMB, D_SCALE, N, JAR, RAFT, RAFT_L, RAFT_W, DECK, RAFT_FLOOR, SEA, groundY, MARKET, marketY, FIELD, BUILD, SHORE, RAMP, ELE_STOP, BETS, SECT, CROSS, CORRAL, LAND, fieldY } from "./layout";
import WORDS from "./words_es.json";

type P3 = V3;
export type Actor = { key: string; who: Who; at: V3; floor: number; pose: Pose3; S: number; style?: Partial<Style3>; hat?: boolean;
  /** a hand laid on an elephant (resolved in the film, where the card's shape is known) */
  touch?: { side: "R" | "L"; ele: string; part: "trunk" | "flank" | "neck"; k: number; off?: P3 } };
/** an elephant: its ground point, which way it looks in the picture (−1…1, through 0 = edge-on), roll in the picture plane */
export type Ele = { key: string; pos: P3; d: number; roll?: number; pose: ElePose; dress?: boolean };
/** a raft: centre at the waterline (or on the sand), heading, list (roll about its length), what is built on it */
export type Raft = { key: string; pos: P3; yaw: number; roll?: number; earth: number; br: number; fence: number; deck?: boolean; frame?: number };
export type Jar = { pos: P3; lid: boolean; tilt?: number; spin?: number; crack?: number };
export type Anchor = P3 | { ele: string; part: "neck" | "trunk" } | { actor: string; side: "R" | "L" };
export type Pour = { a: P3; b: P3; t: number; flow: number };
export type St = {
  place: Place;
  rafts: Raft[]; eles: Ele[]; jars: Jar[]; ropes: Anchor[][];
  poles: { a: P3; b: P3 }[]; shields: { pos: P3; yaw: number }[]; boats: { pos: P3; yaw: number; roll?: number; pitch?: number }[];
  tugs: { pos: P3; yaw: number; tow?: [P3, P3] }[]; ramps: { a: P3; b: P3; w: number }[];
  props: { kind: "loaf" | "stone" | "basket" | "scroll" | "purse" | "lid" | "drum" | "bets" | "spade" | "coin" | "buoy" | "net"; pos: P3; rot?: P3; s?: number }[];
  pours: Pour[]; drops: { pos: P3; s: number }[]; rings: { pos: P3; r: number; a: number }[];
  market: { lastJars: number; flip: number } | null;
  section: { glow: number; rise: number; depth: number } | null;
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
const idle = (f: number, key: string, k: number) => 0.08 * Math.sin((2 * Math.PI * 18 * f) / N + hash(key) * 0.7 + k * 1.9);
const words: Word[] = (WORDS as { w: string; a: number; b: number }[]).map((w) => ({ t: w.w.replace(/[^\p{L}]/gu, ""), f0: Math.round(w.a * 30), f1: Math.round(w.b * 30) }));
const lineOf = (f0: number, f1: number) => words.filter((w) => w.f0 >= f0 && w.f0 < f1);
const talking = (face: Face, f: number, a: number, b: number): Face => { if (f < a || f >= b) return face; const t = talk(f, lineOf(a, b)); return t.talking ? { ...face, mouth: "talk", talk: t.mouth } : face; };
const camOf = (f: number): P3 => { const v = view(f); return [v[0], v[1], v[2]]; };
const osc = (f: number, p: number, ph = 0) => Math.sin((2 * Math.PI * f) / p + ph);
/** periodic over the whole loop (an integer number of cycles in N frames): frame 0 and frame N look the same */
const loopOsc = (f: number, cycles: number, ph = 0) => Math.sin((2 * Math.PI * cycles * f) / N + ph);
const v3 = (m: [number, number], y: number): P3 => [m[0], y, m[1]];

// ---------- faces ----------
const PROUD: Face = { eyes: "moon", lid: 0.42, mouth: "smile", brows: { ang: -0.05, height: 0.05 } };
const SMIRK: Face = { eyes: "moon", lid: 0.4, mouth: "smirk", brows: { ang: -0.08, height: 0.05 } };
const HAPPY: Face = { eyes: "arc", mouth: "smile", brows: { ang: 0.12, height: 0.05 }, eyesY: 0.02 };
const LAUGH: Face = { eyes: "arc", mouth: "laugh", mouthOpen: 0.8, brows: { ang: 0.2, height: 0.06 }, eyesY: 0.02 };
const SHOCK: Face = { eyes: "O", mouth: "o", mouthOpen: 0.9, brows: { ang: 0.28, height: 0.12 }, eyesY: 0 };
const AWE: Face = { eyes: "O", mouth: "o", mouthOpen: 0.5, brows: { ang: 0.2, height: 0.08 }, eyesY: -0.05 };
const WATCH: Face = { eyes: "O", mouth: "line", eyesY: -0.04 };
const WORRY: Face = { eyes: "moon", lid: 0.5, mouth: "wavy", mouthOpen: 0.1, brows: { ang: 0.34, height: 0.06 }, eyesY: 0.04 };
const SAD: Face = { eyes: "moon", lid: 0.6, mouth: "line", mouthTilt: -0.1, brows: { ang: 0.3, height: 0.04 }, eyesY: 0.08 };
const TIRED: Face = { eyes: "moon", lid: 0.68, mouth: "line", brows: { ang: 0.12, height: 0.02 }, eyesY: 0.05 };
const STERN: Face = { eyes: "moon", lid: 0.4, mouth: "line", mouthTilt: -0.1, brows: { ang: -0.28, height: 0.02 }, eyesY: 0 };
const ANGRY: Face = { eyes: "moon", lid: 0.3, mouth: "teeth", brows: { ang: -0.32, height: 0 }, eyesY: 0 };
const STRAIN: Face = { eyes: "line", mouth: "o", mouthOpen: 0.45, brows: { ang: 0.42, height: 0.02 }, eyesY: 0.03 };
const SHOUT: Face = { eyes: "moon", lid: 0.3, mouth: "o", mouthOpen: 1.0, brows: { ang: -0.3, height: 0.02 } };
const FOCUS: Face = { eyes: "moon", lid: 0.55, mouth: "line", mouthTilt: 0.1, brows: { ang: 0.05, height: 0.02 }, eyesY: 0.08 };
const BROW: Face = { eyes: "moon", lid: 0.38, mouth: "smirk", mouthTilt: 0.2, brows: { ang: -0.25, height: 0.12 }, eyesY: 0 };
const PUZZLED: Face = { eyes: "O", eyesY: -0.09, mouth: "wavy", brows: { ang: 0.26, height: 0.08 } };
const RELIEF: Face = { eyes: "arc", mouth: "smile", mouthOpen: 0.2, brows: { ang: 0.25, height: 0.06 } };

// ---------- bodies ----------
const sizeS = (who: Who) => D_SCALE * (who.style.size ?? 1);
const toL = (at: P3, S: number, p: P3): P3 => [(p[0] - at[0]) / S, (p[1] - at[1]) / S, (p[2] - at[2]) / S];
const drift = (h: V3, f: number, key: string, k: number): V3 => [h[0] + 0.6 * idle(f, key, k + 2), h[1] + idle(f, key, k), h[2]];
type SO = { off?: number; turn?: number; face?: Face; look?: number; tilt?: number; weight?: 1 | -1; lean?: [number, number]; drop?: number;
  hR?: V3; hL?: V3; hRW?: P3; hLW?: P3; kR?: number; kL?: number; eR?: V3; eL?: V3; style?: Partial<Style3>; y?: number; still?: boolean };
function stand(key: string, who: Who, x: number, z: number, f: number, cam: P3, o: SO = {}): Actor {
  const y = o.y ?? groundY(x, z), at: P3 = [x, y, z], S = sizeS(who), az = Math.atan2(cam[0] - x, cam[2] - z), turn = o.turn ?? az + (o.off ?? 0), b = o.still ? 0 : breathe(f, key);
  const dr = (h: V3, k: number) => (o.still ? h : drift(h, f, key, k));
  const pose = stance({ at: [0, 0], turn, weight: o.weight ?? (hash(key) % 2 ? 1 : -1), open: 0.05, lean: o.lean, drop: (o.drop ?? 0) + b * 0.4,
    head: { turn: az + (o.look ?? 0.08), tilt: o.tilt ?? 0.03 }, handR: dr(o.hR ?? [0.72, 0.3 + b, 0.25], 0), handL: dr(o.hL ?? [-0.72, 0.3 + b, 0.25], 1), elbowR: o.eR, elbowL: o.eL, face: live(o.face ?? who.face, f, key) });
  const a: Actor = { key, who, at, floor: y, pose, S, style: o.style };
  if (o.hRW) pose.handR = lerp3(pose.handR, toL(at, S, reach(a, 1, o.hRW)), o.kR ?? 1);
  if (o.hLW) pose.handL = lerp3(pose.handL, toL(at, S, reach(a, -1, o.hLW)), o.kL ?? 1);
  return a;
}
function sit(key: string, who: Who, x: number, z: number, seatH: number, f: number, cam: P3, o: SO = {}): Actor {
  const y = o.y ?? groundY(x, z), at: P3 = [x, y, z], S = sizeS(who), az = Math.atan2(cam[0] - x, cam[2] - z), turn = o.turn ?? az + (o.off ?? 0), b = breathe(f, key);
  const pose = seated({ turn, seat: seatH / S, lean: o.lean, head: { turn: az + (o.look ?? 0.06), tilt: o.tilt ?? 0.03 }, handR: drift(o.hR ?? [0.62, 0.42 + b, 0.45], f, key, 0), handL: drift(o.hL ?? [-0.62, 0.42 + b, 0.45], f, key, 1), elbowR: o.eR, elbowL: o.eL, bob: b * 0.4, face: live(o.face ?? who.face, f, key) });
  const a: Actor = { key, who, at, floor: y, pose, S, style: o.style };
  if (o.hRW) pose.handR = lerp3(pose.handR, toL(at, S, reach(a, 1, o.hRW)), o.kR ?? 1);
  if (o.hLW) pose.handL = lerp3(pose.handL, toL(at, S, reach(a, -1, o.hLW)), o.kL ?? 1);
  return a;
}
function knee(key: string, who: Who, x: number, z: number, f: number, cam: P3, o: SO = {}): Actor {
  const y = o.y ?? groundY(x, z), at: P3 = [x, y, z], S = sizeS(who), az = Math.atan2(cam[0] - x, cam[2] - z), turn = o.turn ?? az + (o.off ?? 0), b = breathe(f, key);
  const pose = kneel({ turn, lean: o.lean, head: { turn: az + (o.look ?? 0.06), tilt: o.tilt ?? 0.03 }, handR: drift(o.hR ?? [0.55, 0.35 + b, 0.4], f, key, 0), handL: drift(o.hL ?? [-0.55, 0.35 + b, 0.4], f, key, 1), bob: b * 0.4, face: live(o.face ?? who.face, f, key) });
  const a: Actor = { key, who, at, floor: y, pose, S, style: o.style };
  if (o.hRW) pose.handR = lerp3(pose.handR, toL(at, S, reach(a, 1, o.hRW)), o.kR ?? 1);
  if (o.hLW) pose.handL = lerp3(pose.handL, toL(at, S, reach(a, -1, o.hLW)), o.kL ?? 1);
  return a;
}
type WO = { face?: Face; hR?: V3; hL?: V3; look?: number; swing?: number; lean?: [number, number]; speed?: number; style?: Partial<Style3>; floor?: (x: number, z: number) => number };
function walker(key: string, who: Who, pl: StepPlan, f: number, cam: P3, o: WO = {}): Actor {
  const fl = o.floor ?? groundY, sp = o.speed ?? 1, fe = f < pl.f0 ? f : pl.f0 + (f - pl.f0) * sp, w = stepWalk(pl, fe), S = sizeS(who), y = fl(w.hips[0], w.hips[2]), at: P3 = [w.hips[0], y, w.hips[2]];
  const az = Math.atan2(cam[0] - at[0], cam[2] - at[2]), turn = az + wrap(pl.heading - az) * 0.55, sw = o.swing ?? (sp > 1.4 ? 0.3 : 0.15);
  const fy = (p: V3): P3 => toL(at, S, [p[0], fl(p[0], p[2]) + p[1] * S, p[2]]);
  const pose: Pose3 = { hips: toL(at, S, [w.hips[0], y + w.hips[1] * S, w.hips[2]]), turn, lean: o.lean, head: { turn: az + (o.look ?? 0.1) },
    footR: { ...w.footR, p: fy(w.footR.p) }, footL: { ...w.footL, p: fy(w.footL.p) }, handR: [0, 0, 0], handL: [0, 0, 0], face: live(o.face ?? who.face, f, key) };
  pose.handR = add(pose.hips, dl(turn, ...(o.hR ?? ([0.6, 0.32, sw * w.forwardR] as V3))));
  pose.handL = add(pose.hips, dl(turn, ...(o.hL ?? ([-0.6, 0.32, -sw * w.forwardR] as V3))));
  return { key, who, at, floor: y, pose, S, style: o.style };
}
const plan = (f0: number, from: [number, number], to: [number, number]): StepPlan => {
  const dx = to[0] - from[0], dz = to[1] - from[1], d = Math.hypot(dx, dz), close = 0.07, steps = Math.max(2, Math.ceil((d - close) / 0.48) + 1);
  return { f0, origin: from, heading: Math.atan2(dx, dz), L: (d - close) / (steps - 1), width: 0.05, steps, height: 1.21, drop: 0.045, close }; };
export const doneAt = (pl: StepPlan, speed = 1) => pl.f0 + (pl.steps * STEP_F) / speed;
const bodyW = (a: Actor, r: number, u: number, fr: number): P3 => { const p = add(a.pose.hips, dl(a.pose.turn, r, u, fr)); return [a.at[0] + p[0] * a.S, a.at[1] + p[1] * a.S, a.at[2] + p[2] * a.S]; };
function reach(a: Actor, side: 1 | -1, t: P3): P3 { const sh = bodyW(a, side * 0.235, 0.97, 0), d = sub(t, sh), l = len(d), m = 1.08 * a.S; return l <= m ? t : add(sh, scl(d, m / l)); }
export const handW = (a: Actor, side: "R" | "L"): P3 => { const h = side === "R" ? a.pose.handR : a.pose.handL; return [a.at[0] + h[0] * a.S, a.at[1] + h[1] * a.S, a.at[2] + h[2] * a.S]; };
const grip = (a: Actor, side: 1 | -1, t: P3, k = 1) => { const l = lerp3(side > 0 ? a.pose.handR : a.pose.handL, toL(a.at, a.S, reach(a, side, t)), k); if (side > 0) a.pose.handR = l; else a.pose.handL = l; };
const blendPose = (p: Pose3, q: Pose3, t: number): Pose3 => t <= 0 ? p : t >= 1 ? q : ({ ...q, hips: lerp3(p.hips, q.hips, t), turn: p.turn + wrap(q.turn - p.turn) * t,
  footR: { ...q.footR, p: lerp3(p.footR.p, q.footR.p, t), heading: p.footR.heading + wrap(q.footR.heading - p.footR.heading) * t }, footL: { ...q.footL, p: lerp3(p.footL.p, q.footL.p, t), heading: p.footL.heading + wrap(q.footL.heading - p.footL.heading) * t },
  handR: lerp3(p.handR, q.handR, t), handL: lerp3(p.handL, q.handL, t), lean: p.lean && q.lean ? [mix(p.lean[0], q.lean[0], t), mix(p.lean[1], q.lean[1], t)] : q.lean, face: t < 0.5 ? p.face : q.face });
/** a laugh: the body rocks and the mouth flaps (periodic) */
const laughing = (a: Actor, f: number, k: number, key: string) => { if (k <= 0) return; const r = osc(f + hash(key), 9);
  a.pose.hips = add(a.pose.hips, [0, -0.04 * k * Math.abs(r), 0]); a.pose.lean = [(a.pose.lean?.[0] ?? 0) + 0.06 * k * r, (a.pose.lean?.[1] ?? 0) - 0.08 * k];
  a.pose.face = live({ ...LAUGH, mouthOpen: 0.55 + 0.4 * Math.abs(r) }, f, key); };

// ---------- elephants ----------
const EAT: ElePose = { legs: [0.04, -0.03, -0.05, 0.03], head: 0.12, trunk: 1.05, trunkUp: 0.18, ear: 0.25, eye: "happy", tail: 0.15 };
/** chewing, ears fanning, tail swishing: alive while it eats (periodic over the loop) */
const eating = (f: number, key: string, base: ElePose = EAT): ElePose => { const h = hash(key);
  return { ...base, trunk: (base.trunk ?? 1) + 0.12 * loopOsc(f, 31, h), head: (base.head ?? 0) + 0.03 * loopOsc(f, 31, h + 1), ear: (base.ear ?? 0.2) + 0.12 * loopOsc(f, 23, h), tail: 0.15 + 0.2 * loopOsc(f, 19, h), chew: loopOsc(f, 62, h) }; };
/** the walk: four pillars in the lateral sequence (near hind, near front, far hind, far front), `s` metres walked */
const gait = (s: number, amp = 0.3) => { const ph = (s / 1.7) * Math.PI * 2;
  return { legs: [amp * Math.sin(ph + Math.PI), amp * Math.sin(ph + 1.5 * Math.PI), amp * Math.sin(ph), amp * Math.sin(ph + 0.5 * Math.PI)] as [number, number, number, number], bob: 0.03 * Math.abs(Math.sin(2 * ph)) }; };
/** a point along a polyline at arc length s, and the heading there */
function along(pts: [number, number][], s: number): { p: [number, number]; h: number } {
  let acc = 0;
  for (let i = 0; i < pts.length - 1; i++) { const a = pts[i], b = pts[i + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (s <= acc + l || i === pts.length - 2) { const t = Math.max(0, Math.min(1, (s - acc) / l)); return { p: [mix(a[0], b[0], t), mix(a[1], b[1], t)], h: Math.atan2(b[0] - a[0], b[1] - a[1]) }; }
    acc += l; }
  return { p: pts[0], h: 0 };
}
const plen = (pts: [number, number][]) => { let l = 0; for (let i = 0; i < pts.length - 1; i++) l += Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1]); return l; };

/** d for an elephant heading `h` (world yaw) seen from `cam`: +1 image right; through 0 when it walks along the line of sight */
const facing = (h: number, pos: [number, number], cam: P3) => { const fx = cam[0] - pos[0], fz = cam[2] - pos[1], l = Math.hypot(fx, fz), rx = -(fz / l), rz = fx / l;
  // image right for a lens looking from cam to pos is (-dz, dx) of the view direction (pos - cam)
  const dx = -fx / l, dz = -fz / l, ix = -dz, iz = dx; void rx; void rz; return Math.max(-1, Math.min(1, 2.5 * (Math.sin(h) * ix + Math.cos(h) * iz))); };
// ---------- rafts ----------
const raftM = (r: Raft) => { const o = new THREE.Object3D(); o.position.set(...r.pos); o.rotation.order = "YXZ"; o.rotation.set(0, r.yaw, r.roll ?? 0); o.updateMatrix(); return o.matrix; };
/** a point on a raft (raft-local x, y above the waterline, z) in the world */
export const raftW = (r: Raft, p: P3): P3 => { const v = new THREE.Vector3(...p).applyMatrix4(raftM(r)); return [v.x, v.y, v.z]; };
const raftFloor = (r: Raft) => (r.earth > 0.5 ? RAFT_FLOOR : DECK);
const bobY = (f: number, k: string, a = 0.025) => a * loopOsc(f, 41, hash(k));
const floatRaft = (key: string, x: number, z: number, yaw: number, f: number, built = 1, extra: Partial<Raft> = {}): Raft => ({ key, pos: [x, SEA.y + 0.02 + bobY(f, key), z], yaw, roll: 0.012 * loopOsc(f, 29, hash(key)), earth: built, br: built, fence: built, ...extra });
const blank = (place: Place): St => ({ place, rafts: [], eles: [], jars: [], ropes: [], poles: [], shields: [], boats: [], tugs: [], ramps: [], props: [], pours: [], drops: [], rings: [], market: null, section: null });

// ================================================================================ THE BEACH: f0 (the approved hook still 9100)
const SOL = ([[5.4, -1.3], [6.6, -0.95], [5.6, 1.3], [6.9, 1.0]] as [number, number][]).map(([d, s]) => mk(V9100, d, s));
const SHIELDS: [number, number, number][] = [[-6.4, -1.9, 0.1], [4.6, -1.2, -0.2], [9.6, 0.4, 0.5]];
const BOATS: [number, number, number, string][] = [[11, 1.2, 0.3, "a"], [-9, -2.5, 1.2, "b"], [16, -4.2, 2.0, "c"]];
const FAR = [0, 1, 2].map((i) => ({ x: -26 + i * 21, z: 70 + i * 48, yaw: 0.1 - i * 0.08, d: i % 2 ? 1 : -1 }));
/** the hook raft's centre (it drifts off along RT when pushed: row 1, "mandó") */
const r0At = (push: number): [number, number] => [R0P[0] + RT[0] * push, R0P[1] + RT[1] * push];
/** the hero elephant on the hook raft and the general in the gate, from the raft centre */
const heroOn = (c: [number, number]): [number, number] => [c[0] + RV[0] * 0.8 + RT[0] * 1.6, c[1] + RV[1] * 0.8 + RT[1] * 1.6];
const genOn = (c: [number, number]): [number, number] => [c[0] - RT[0] * (RAFT_L / 2 - 0.35) - RV[0] * 0.95, c[1] - RT[1] * (RAFT_L / 2 - 0.35) - RV[1] * 0.95];
const HOOK_EAT: ElePose = { ...EAT, trunk: 0.35, trunkUp: 0.05, head: 0.05 };
function beachProps(st: St, f: number) {
  st.shields = SHIELDS.map(([x, z, r]) => ({ pos: [x, groundY(x, z) + 0.5, z] as P3, yaw: r }));
  st.boats = BOATS.map(([x, z, r], i) => ({ pos: [x, groundY(x, z) - 0.12, z] as P3, yaw: r, roll: 0.12 * (i ? 1 : 0), pitch: 0.06 * (i - 1) }));
  FAR.forEach((q, i) => { const r = floatRaft(`f${i}`, q.x, q.z, q.yaw, f); st.rafts.push(r); st.eles.push({ key: `fe${i}`, pos: raftW(r, [0.2, raftFloor(r), 0]), d: q.d, pose: eating(f, `fe${i}`) });
    const fw: P3 = [Math.sin(q.yaw), 0, Math.cos(q.yaw)]; st.tugs.push({ pos: add(r.pos, add(scl(fw, RAFT_L / 2 + 7), [0, -0.32, 0])), yaw: q.yaw }); });
}
/** the f0 cast: the general in the gate (hand on the trunk), the elephant eating, four legionaries laughing on the sand */
function hookCast(st: St, f: number, cam: P3, push = 0, genFace?: Face): Actor[] {
  const c = r0At(push), r0 = floatRaft("r0", c[0], c[1], R0_YAW, f); st.rafts.push(r0);
  const fl = r0.pos[1] + RAFT_FLOOR, e = heroOn(c);
  st.eles.push({ key: "hero", pos: [e[0], fl, e[1]], d: -1, pose: eating(f, "hero", HOOK_EAT) });
  const g = genOn(c);
  const gen = stand("gen", GENERAL, g[0], g[1], f, cam, { y: fl, off: -0.45, lean: [-0.03, 0.02], face: genFace ?? SMIRK, hL: [-0.75, 1.7, 0.3] });
  gen.touch = { side: "R", ele: "hero", part: "trunk", k: 1, off: [0, 0.12, 0] };
  const sol = [
    stand("s0", LEGION[0], SOL[0][0], SOL[0][1], f, cam, { off: 0.5, face: { eyes: "O", mouth: "o", brows: { ang: 0.25, height: 0.06 } }, hR: [0.95, 1.55, 0.35], hL: [-0.7, 0.35, 0.25] }),
    stand("s1", LEGION[1], SOL[1][0], SOL[1][1], f, cam, { off: -0.6, lean: [-0.06, 0], face: { eyes: "arc", mouth: "laugh", mouthOpen: 0.7 }, hR: [0.55, 0.75, 0.6], hL: [-0.55, 0.75, 0.6] }),
    stand("s2", LEGION[2], SOL[2][0], SOL[2][1], f, cam, { off: -0.8, face: { eyes: "O", mouth: "smile", brows: { ang: 0.1, height: 0.05 } }, hR: [0.7, 0.3, 0.25], hL: [-0.9, 1.2, 0.3] }),
    stand("s3", LEGION[3], SOL[3][0], SOL[3][1], f, cam, { off: 0.4, face: { eyes: "arc", mouth: "laugh", mouthOpen: 0.6 }, hR: [0.5, 1.7, 0.3], hL: [-0.7, 0.4, 0.25] }),
  ];
  // the two laughing ones rock a little (periodic over the loop)
  for (const i of [1, 3]) { const a = sol[i], r = loopOsc(f, 92, i); a.pose.hips = add(a.pose.hips, [0, -0.025 * Math.abs(r), 0]); a.pose.face = { ...a.pose.face, mouthOpen: 0.5 + 0.25 * Math.abs(r) }; }
  beachProps(st, f);
  return [gen, ...sol];
}

// ---------- A: the hook (0-141) ----------
function shotA(f: number, cam: P3): Cast {
  const st = blank("beach"), push = 3.4 * on(f, 112, 141);
  const actors = hookCast(st, f, cam, push, f > B.mando - 4 ? PROUD : SMIRK);
  const gen = actors[0];
  // "mandó": the general throws his free arm out to sea
  const cmd = on(f, B.mando - 5, B.mando + 3); if (cmd > 0) gen.pose.handL = lerp3(gen.pose.handL, add(gen.pose.hips, dl(gen.pose.turn, -0.55, 1.35, 0.9)), cmd);
  // the nearest laughing legionary wades to the raft's corner, knocks a jar twice ("vacías": hollow), then shoves the raft off ("mandó")
  if (f >= 40) {
    const wl = (x: number, z: number) => Math.max(groundY(x, z), -0.45), pl = plan(40, SOL[3], KNOCKER), arr = doneAt(pl, 1.1);
    let k: Actor;
    if (f < arr) k = walker("s3", LEGION[3], pl, f, cam, { speed: 1.1, face: { eyes: "arc", mouth: "smile" }, floor: wl });
    else {
      k = stand("s3", LEGION[3], KNOCKER[0], KNOCKER[1], f, cam, { y: wl(KNOCKER[0], KNOCKER[1]), off: -0.7, face: f < B.vacias - 4 ? { eyes: "arc", mouth: "smile" } : f < 106 ? { eyes: "O", mouth: "o", mouthOpen: 0.5, brows: { ang: 0.25, height: 0.07 } } : f < 124 ? STRAIN : LAUGH, hL: [-0.6, 0.45, 0.3] });
      const jar: P3 = [KNOCK_JAR[0] + RV[0] * 0.42, 0.2, KNOCK_JAR[1] + RV[1] * 0.42];
      const kn = on(f, 82, 86) * (1 - on(f, 98, 104)), tap = Math.max(0, Math.sin(Math.PI * Math.max(0, Math.min(1, (f - 86) / 5)))) + Math.max(0, Math.sin(Math.PI * Math.max(0, Math.min(1, (f - 92) / 5))));
      if (kn > 0) grip(k, 1, add(jar, scl([RV[0], 0, RV[1]], 0.16 * tap)), kn);
      if (f >= 104) { const p = on(f, 104, 114) * (1 - on(f, 124, 132)); k.pose.lean = [0, 0.22 * p]; const edge = raftW(st.rafts[0], [-RAFT_W / 2 + 0.1, 0.55, RAFT_L / 2 - 0.9]); grip(k, 1, edge, p); grip(k, -1, add(edge, [0, -0.15, 0]), p); }
      if (f >= 124) laughing(k, f, on(f, 124, 130), "s3");
    }
    actors[4] = k; if (k.floor < -0.05) st.rings.push({ pos: [k.at[0], 0.02, k.at[2]], r: 0.32 + 0.03 * Math.sin(f * 0.3), a: 0.8 });
    if (f >= 112) st.rings.push({ pos: [KNOCKER[0] + RT[0] * 0.5, 0.02, KNOCKER[1] + RT[1] * 0.5], r: 0.3 + 0.05 * (f - 112), a: Math.max(0, 1 - (f - 112) / 24) });
  }
  return { actors, st };
}

// ---------- B: the soldiers burst out laughing (142-187) ----------
function shotB(f: number, cam: P3): Cast {
  const st = blank("beach"); beachProps(st, f);
  const actors: Actor[] = []; let n = 0;
  const rows: [number, number, number][] = [[-4.4, 6, 0.78], [-5.5, 7, 0.74], [-6.6, 7, 0.76], [-7.7, 8, 0.66], [-8.8, 9, 0.6]];
  rows.forEach(([z, cnt, gap], r) => { for (let i = 0; i < cnt; i++) {
    const x = (i - (cnt - 1) / 2) * gap + (r % 2) * 0.4, key = `b${n}`, who = LEGION[(n * 7 + 3) % LEGION.length], start = B.soltaron - 2 + Math.abs(i - (cnt - 1) / 2) * 3 + r * 2;
    const a = stand(key, who, x, z, f, cam, { off: ((i * 37) % 9 - 4) * 0.08, face: f < start ? (n % 3 ? WATCH : PUZZLED) : LAUGH, hR: n % 2 ? [0.55, 0.75, 0.55] : [0.72, 0.3, 0.25], hL: n % 3 === 0 ? [-0.5, 1.75, 0.3] : [-0.55, 0.75, 0.55] });
    laughing(a, f, on(f, start, start + 6), key);
    // the one who falls backwards on the sand ("carcajada")
    if (r === 0 && i === 3) { const s = sit(key, who, x, z, 0.12, f, cam, { lean: [-0.25, 0], face: LAUGH, hR: [0.8, 0.9, -0.1], hL: [-0.8, 1.0, -0.1] }); laughing(s, f, 1, key);
      a.pose = blendPose(a.pose, s.pose, on(f, B.carcajada - 3, B.carcajada + 5)); }
    actors.push(a); n++; } });
  return { actors, st };
}

// ---------- C: Panormo at noon (188-274) ----------
function shotC(f: number, cam: P3): Cast {
  const st = blank("field"), FX = FIELD.x, actors: Actor[] = [];
  // two captured war elephants walk along the track, each led on a rope by a legionary, a Carthaginian keeper beside the first
  const els: [string, number, number, number][] = [["w0", -2.8, 0.7, 0], ["w1", -8.8, -0.3, 0.5]];
  for (const [key, x0, z, ph] of els) { const s = (f - 188) / 30 * 0.95, x = FX + x0 + s, g = gait(s + ph);
    st.eles.push({ key, pos: [x, fieldY(x, z), z], d: 1, dress: true, pose: { legs: g.legs, bob: g.bob, head: 0.05 + 0.04 * osc(f, 24), trunk: 0.3 + 0.2 * osc(f, 30, ph * 3), trunkUp: 0.05, ear: 0.3 + 0.1 * osc(f, 16), eye: "O", tail: 0.2 * osc(f, 20) } });
    const lead = walker(`ld${key}`, LEGION[key === "w0" ? 5 : 6], plan(150, [x0 + FX + 2.6 - (188 - 150) / 30 * 0.95, z - 1.1], [x0 + FX + 2.6 + 4.0, z - 1.1]), f, cam, { face: STERN, hR: [0.55, 0.85, -0.35], floor: fieldY });
    actors.push(lead); st.ropes.push([{ actor: lead.key, side: "R" }, { ele: key, part: "neck" }]); }
  const kp = walker("kp", CUIDADORES[0], plan(150, [FX - 2.8 - 1.0 - (188 - 150) / 30 * 0.95, 1.75], [FX - 2.8 + 3.0, 1.75]), f, cam, { face: f > B.enemigo - 4 ? SAD : WATCH, look: f > B.enemigo - 4 ? 0.3 : 0.1, floor: fieldY });
  if (f > B.enemigo - 4) kp.pose.head = { ...kp.pose.head!, tilt: 0.22 * on(f, B.enemigo - 4, B.enemigo + 6) };
  actors.push(kp);
  // the general by the track: proud; up goes Rome's letter ("Roma"), then he points out to sea ("verlos")
  const gen = stand("gen", GENERAL, FX + 2.6, -2.8, f, cam, { y: fieldY(FX + 2.6, -2.8), off: 0.2, face: f < B.roma ? PROUD : { ...PROUD, eyes: "arc" }, hR: [0.72, 0.4, 0.3], hL: [-0.72, 0.35, 0.3] });
  const up = on(f, B.roma - 6, B.roma + 2); if (up > 0) gen.pose.handR = lerp3(gen.pose.handR, add(gen.pose.hips, dl(gen.pose.turn, 0.45, 1.95, 0.25)), up);
  const pt = on(f, B.verlos - 4, B.verlos + 3); if (pt > 0) { gen.pose.handL = lerp3(gen.pose.handL, add(gen.pose.hips, dl(gen.pose.turn, -1.05, 1.15, 0.2)), pt); gen.pose.face = live({ ...SMIRK }, f, "gen"); }
  actors.push(gen); st.props.push({ kind: "scroll", pos: add(handW(gen, "R"), [0, 0.05, 0]), s: 1.3 });
  // the column marching behind (R14: with the two leaders and the general, 30 Romans on screen)
  for (let i = 0; i < 30; i++) { const file = i % 3, x0 = FX - 6.6 + Math.floor(i / 3) * 0.9 + file * 0.3, z = -7.4 - file * 0.9;
    actors.push(walker(`col${i}`, LEGION[(i + 9) % LEGION.length], plan(150 - (i % 5) * 2, [x0, z], [x0 + 6, z]), f, cam, { face: WATCH, look: 0.2, hR: [0.55, 1.0, 0.1], speed: 0.7, floor: fieldY })); }
  return { actors, st };
}

// ---------- D: the fishing boat (275-329) and the old fisherman (330-415) ----------
const BOAT_D: [number, number] = [10.3, 0.5], ELE_D: [number, number] = [13.0, -0.6];
function shotD(f: number, cam: P3): Cast {
  const st = blank("beach"); beachProps(st, f); st.boats.shift(); st.shields = [];
  const actors: Actor[] = [];
  // the boat: the foot goes in, the gunwale goes under (292-305), the foot comes out ("llevarlos") and it bobs back up
  const dip = on(f, 288, 300) * (1 - on(f, B.llevarlos, B.llevarlos + 5)), bounce = f > B.llevarlos + 3 ? Math.exp(-(f - B.llevarlos - 3) / 9) * Math.sin((f - B.llevarlos - 3) * 0.55) : 0;
  st.boats.unshift({ pos: [BOAT_D[0], -0.16 - 0.36 * dip + 0.08 * bounce, BOAT_D[1]], yaw: Math.PI / 2 + 0.1, roll: 0.34 * dip - 0.1 * bounce, pitch: 0.12 * dip });
  if (f >= 296 && f < 330) st.rings.push({ pos: [BOAT_D[0] + 1.5, 0.02, BOAT_D[1] - 0.5], r: 0.4 + 0.06 * (f - 296), a: Math.max(0, 1 - (f - 296) / 30) });
  // the elephant: up goes the near front foot into the stern, the body leans in; it sees the boat sink: ears out, eye wide; the foot out
  const step = on(f, 282, 296) * (1 - on(f, B.llevarlos - 2, B.llevarlos + 6)), scare = on(f, 298, 304) * (1 - on(f, 318, 328));
  st.eles.push({ key: "hero", pos: [ELE_D[0] - 0.3 * step, groundY(ELE_D[0], ELE_D[1]), ELE_D[1]], d: 1, pose: { legs: [0.02, -0.05 * step, -0.08 * step, 0.55 * step], tilt: -0.05 * step, head: 0.1 * step - 0.15 * scare, trunk: 0.2, trunkUp: 0.1 + 0.45 * scare, ear: 0.2 + 0.7 * scare, eye: scare > 0.5 ? "wide" : "O", tail: 0.1 + 0.3 * scare } });
  const gen = stand("gen", GENERAL, 9.6, 2.7, f, cam, { y: Math.max(groundY(9.6, 2.7), -0.35), off: -0.3, face: f < 300 ? STERN : f < 318 ? { ...SHOCK, mouthOpen: 0.4 } : ANGRY, hR: [0.6, 0.85, 0.5] });
  if (f > 318) gen.pose.handL = lerp3(gen.pose.handL, add(gen.pose.hips, dl(gen.pose.turn, -0.25, 1.85, 0.2)), on(f, 318, 326));
  actors.push(gen); st.ropes.push([{ actor: "gen", side: "R" }, { ele: "hero", part: "neck" }]);
  // the old fisherman at the water's edge: his net on the poles behind; the jeer, the stone held up ("hundir"), dropped ("piedras": plof)
  const sx = 5.9, sz = 0.3, sy = Math.max(groundY(sx, sz), -0.06);
  const face = talking(f < B.burlo ? { eyes: "moon", lid: 0.55, mouth: "line", brows: { ang: 0.1, height: 0.04 } } : SMIRK, f, 362, 402);
  const sm = stand("sm", MARINERO, sx, sz, f, cam, { y: sy, off: 0.35, face, hR: [0.7, 0.45, 0.3], hL: [-0.7, 0.35, 0.25] });
  const raise = on(f, B.hundir - 8, B.hundir), drop = f >= B.piedras;
  if (raise > 0) sm.pose.handR = lerp3(sm.pose.handR, add(sm.pose.hips, dl(sm.pose.turn, 0.85, 1.35, 0.55)), raise);
  actors.push(sm);
  const hand = handW(sm, "R");
  if (!drop) { if (f >= 330) st.props.push({ kind: "stone", pos: add(hand, [0, 0.06, 0]) }); }
  else { const t = (f - B.piedras) / 30, y = hand[1] + 0.06 - 4.9 * t * t; if (y > -0.05) st.props.push({ kind: "stone", pos: [hand[0], y, hand[2]] });
    const hit = B.piedras + Math.sqrt((hand[1] + 0.06) / 4.9) * 30; if (f >= hit) st.rings.push({ pos: [hand[0], 0.02, hand[2]], r: 0.08 + 0.03 * (f - hit), a: Math.max(0, 1 - (f - hit) / 26) });
    if (f >= hit && f < hit + 8) for (let i = 0; i < 6; i++) { const k = (f - hit) / 8, a = i * 1.05; st.drops.push({ pos: [hand[0] + Math.cos(a) * 0.12 * k, 0.05 + 0.3 * Math.sin(Math.PI * k), hand[2] + Math.sin(a) * 0.12 * k], s: 0.025 }); } }
  st.props.push({ kind: "net", pos: [sx - 2.4, groundY(sx - 2.4, -0.7), -0.7], rot: [0, 0.15, 0] });
  return { actors, st };
}

// ---------- E: the market (416-561) ----------
const MX = MARKET.x, MZ = MARKET.z, STALLZ = MZ - 4 + 6.6 + 2.9;
const GEN_M: [number, number] = [MX - MARKET.w / 2 + 2.25, STALLZ - 1.1], MERCH: [number, number] = [MX - MARKET.w / 2 + 0.85, STALLZ - 0.4];
function shotE(f: number, cam: P3): Cast {
  const st = blank("market"), actors: Actor[] = [], my = (x: number, z: number) => marketY(z);
  // the last jar leaves the shelf (480) in the merchant's arms, to a legionary; the empty shelf; the sign turns to SOLD OUT ("sola")
  st.market = { lastJars: f < 478 ? 2 : f < 486 ? 1 : 0, flip: on(f, B.sola - 4, B.sola + 4) };
  const purseK = on(f, 430, 438);
  const gen = stand("gen", GENERAL, GEN_M[0], GEN_M[1], f, cam, { y: my(0, GEN_M[1]), off: -0.5, lean: [0, 0.04], face: f < 446 ? SMIRK : PROUD, hR: [-0.15, 1.15, 0.85] });
  const merch = stand("mc", MERCADERES[0], MERCH[0], MERCH[1], f, cam, { y: my(0, MERCH[1]), off: 0.6, face: f < 486 ? HAPPY : f < B.sola + 6 ? { ...HAPPY, mouth: "laugh", mouthOpen: 0.4 } : PUZZLED, hR: [0.3, 1.1, 0.8] });
  const PUR: P3 = [(GEN_M[0] + MERCH[0]) / 2 + 0.05, my(0, STALLZ) + 0.62, (GEN_M[1] + MERCH[1]) / 2 - 0.15];
  grip(gen, 1, PUR, 1 - on(f, 438, 446)); grip(merch, 1, add(PUR, [-0.02, 0.1, 0]), on(f, 424, 432));
  // after the purse: the merchant shakes it (jingle), then shows his empty shelf with a sweep, then turns the sign
  if (f > 446) { const sh = on(f, 446, 452) * (1 - on(f, 470, 476)); merch.pose.handR = add(merch.pose.handR, [0, 0.12 * sh * osc(f, 6), 0]); }
  const sweep = on(f, 486, 492) * (1 - on(f, 512, 520)); if (sweep > 0) merch.pose.handL = lerp3(merch.pose.handL, add(merch.pose.hips, dl(merch.pose.turn, -1.0, 1.15, 0.35)), sweep);
  actors.push(gen, merch);
  st.props.push({ kind: "purse", pos: add(purseK < 1 ? handW(gen, "R") : handW(merch, "R"), [0, 0.04, 0]), s: 1.5 });
  // the legionary who takes the last jar walks off down the lane with it over his head
  const lgFrom: [number, number] = [MX - 0.9, STALLZ - 1.8], lgTo: [number, number] = [MX - 2.5, MZ - 6];
  const lg = f < 484 ? stand("lj", LEGION[7], lgFrom[0], lgFrom[1], f, cam, { y: my(0, lgFrom[1]), off: 0.8, face: WATCH, hR: [0.6, 0.6, 0.5], hL: [-0.6, 0.6, 0.5] })
    : walker("lj", LEGION[7], plan(484, lgFrom, lgTo), f, cam, { face: STRAIN, hR: [0.4, 2.75, 0.2], hL: [-0.4, 2.75, 0.2], floor: my });
  actors.push(lg);
  if (f >= 478 && f < 484) st.jars.push({ pos: lerp3([MX - MARKET.w / 2 + 0.25, my(0, STALLZ) + 0.5, STALLZ], add(handW(lg, "R"), [0, -0.3, 0]), on(f, 478, 484)), lid: true });
  if (f >= 484) { const S = sizeS(LEGION[7]); st.jars.push({ pos: [lg.at[0], lg.at[1] + 2.7 * S, lg.at[2]], lid: true, tilt: 0.1 }); }
  // two legionaries carrying jars on their heads down the lane (as in 9101), and the chain coming down from the top of the lane (flight B)
  const carriers: [string, number, [number, number], [number, number], number][] = [["c4", 4, [MX + 1.5, MZ + 2.4], [MX + 1.6, MZ - 7], 400], ["c5", 5, [MX + 2.0, MZ + 6.2], [MX + 2.1, MZ - 7], 380]];
  for (let i = 0; i < 6; i++) carriers.push([`ch${i}`, 10 + i, [MX + (i % 2 ? 0.8 : -0.6), MZ + 24 + i * 3.2], [MX + (i % 2 ? 0.8 : -0.6), MZ - 8], 400]);
  for (const [key, li, a, b, f0] of carriers) { const who = LEGION[li], S = sizeS(who);
    const w = walker(key, who, plan(f0, a, b), f, cam, { face: key === "c4" ? WATCH : STRAIN, hR: [0.4, 2.75, 0.2], hL: [-0.4, 2.75, 0.2], floor: my, speed: 0.8 }); actors.push(w);
    st.jars.push({ pos: [w.at[0], w.at[1] + 2.7 * S, w.at[2]], lid: true, tilt: 0.12 }); }
  actors.push(stand("mc1", MERCADERES[1], MX + MARKET.w / 2 - 0.85, MZ + 13.8, f, cam, { y: my(0, MZ + 13.8), off: -0.4, face: f < B.sola ? HAPPY : PUZZLED, hR: [0.7, 0.6, 0.3], hL: [-0.7, 0.6, 0.3] }));
  actors.push(stand("mc2", MERCADERES[2], MX - MARKET.w / 2 + 0.85, MZ + 20.0, f, cam, { y: my(0, MZ + 20), off: 0.4, face: { eyes: "O", mouth: "o", brows: { ang: 0.25, height: 0.07 } }, hR: [0.65, 1.6, 0.2], hL: [-0.65, 1.6, 0.2] }));
  return { actors, st };
}

// ---------- F: the beach in the afternoon ----------
/** the jar grid on the sand (row 7): a raft without planks; its stays and beams drop in ("separó con maderos") */
function gridRaft(f: number): Raft { return { key: "rb", pos: [BUILD.x, groundY(BUILD.x, BUILD.z) + JAR.h * RAFT.draft, BUILD.z], yaw: 0, earth: 0, br: 0, fence: 0, deck: false, frame: f < 562 ? 0 : on(f, B.separo - 2, B.maderos + 6) }; }
const shoreRaft = (f: number, e = 0, b = 0, fz = 0) => floatRaft("rs", SHORE.x, SHORE.z, SHORE.yaw, f, 0, { earth: e, br: b, fence: fz });
const shoreRamp = (r: Raft): { a: P3; b: P3; w: number } => ({ a: [RAMP.x, groundY(RAMP.x, RAMP.zFoot) + 0.02, RAMP.zFoot], b: [RAMP.x, r.pos[1] + DECK + 0.02, RAMP.zTop], w: RAMP.w });
/** the floor on the shore: the raft's deck, its ramp, else the sand */
const shoreFloor = (r: Raft) => (x: number, z: number) => {
  if (Math.abs(x - SHORE.x) < RAFT_W / 2 && z > RAMP.zTop - 0.02 && z < SHORE.z + RAFT_L / 2) return r.pos[1] + (r.earth > 0.5 ? RAFT_FLOOR : DECK);
  if (Math.abs(x - RAMP.x) < RAMP.w / 2 + 0.1 && z > RAMP.zFoot && z <= RAMP.zTop) return mix(groundY(RAMP.x, RAMP.zFoot), r.pos[1] + DECK, (z - RAMP.zFoot) / (RAMP.zTop - RAMP.zFoot));
  return groundY(x, z); };
/** the corral elephants (planted for rows 13 and 20) */
function corralEles(st: St, f: number) { [[-18.5, -9.5, 1], [-14.0, -10.8, -1], [-11.2, -7.6, 1], [-17.0, -6.4, -1]].forEach(([x, z, d], i) => st.eles.push({ key: `k${i}`, pos: [x, groundY(x, z), z], d, pose: eating(f, `k${i}`, { ...EAT, head: 0.25, trunk: 0.5, trunkUp: -0.1 }) })); }

function shotF1(f: number, cam: P3): Cast {
  const st = blank("beach"); beachProps(st, f); st.shields = []; corralEles(st, f); st.rafts.push(gridRaft(f));
  const actors: Actor[] = [], JL = LIDJAR, jy = groundY(JL[0], JL[1]);
  // the lid: a legionary lowers it on the jar ("tapó"), ties the cord
  const lidder = stand("ld", LEGION[8], JL[0] + 0.55, JL[1] - 0.5, f, cam, { off: -0.6, lean: [0, 0.18], face: FOCUS });
  const lidAt: P3 = [JL[0], jy + JAR.h + 0.01, JL[1]], held: P3 = add(lidAt, [0.05, 0.22, -0.05]), k = on(f, 558, 568);
  const lidP = lerp3(held, lidAt, k); grip(lidder, 1, add(lidP, [0.18, 0.02, 0]), 1); grip(lidder, -1, add(lidP, [-0.18, 0.02, 0]), 1 - on(f, 570, 578));
  actors.push(lidder);
  st.jars.push({ pos: [JL[0], jy, JL[1]], lid: k >= 1 }); if (k < 1) st.props.push({ kind: "lid", pos: lidP });
  // two loose jars beside: one is pushed into the other ("chocaran": clink) and the struck one cracks
  const JA: P3 = [JL[0], groundY(JL[0], JL[1] + 1.15), JL[1] + 1.15], slide = on(f, 632, B.chocaran), hit = f >= B.chocaran ? Math.exp(-(f - B.chocaran) / 6) * Math.sin((f - B.chocaran) * 1.7) * 0.06 : 0;
  st.jars.push({ pos: JA, lid: true, tilt: hit, crack: on(f, B.chocaran + 1, B.chocaran + 4) });
  const JBz = mix(JL[1] + 2.7, JL[1] + 2.06, slide); st.jars.push({ pos: [JL[0], groundY(JL[0], JBz), JBz], lid: true, tilt: -0.5 * hit });
  const pusher = stand("pu", LEGION[9], JL[0] + 0.1, JBz + 0.62, f, cam, { off: 0.9, lean: [0, 0.2 * slide], face: f < B.chocaran + 2 ? STRAIN : SHOCK });
  grip(pusher, 1, [JL[0] + 0.15, groundY(JL[0], JBz) + 0.75, JBz + 0.38], 1); grip(pusher, -1, [JL[0] - 0.15, groundY(JL[0], JBz) + 0.75, JBz + 0.38], 1); actors.push(pusher);
  // the gang round the grid (twelve at work: carrying jars on their heads, placing the stays), the general directing with his arm
  const ring: [number, number][] = [[-3.6, -4.6], [-1.2, -5.0], [1.4, -4.9], [3.6, -4.4], [3.9, 4.4], [1.2, 4.8], [-1.4, 4.9], [-3.8, 4.2], [-4.2, 0.7], [0.0, -4.6], [-4.4, -1.9], [-2.6, 1.4]];
  ring.forEach(([dx, dz], i) => { const x = BUILD.x + dx, z = BUILD.z + dz, key = `g${i}`, who = LEGION[(i + 14) % LEGION.length], carry = i % 3 === 0, S = sizeS(who);
    if (carry) { const w = walker(key, who, plan(520 + i * 4, [x - 2.0, z], [x + 1.0, z]), f, cam, { hR: [0.4, 2.75, 0.2], hL: [-0.4, 2.75, 0.2], face: STRAIN, speed: 0.7 }); actors.push(w); st.jars.push({ pos: [w.at[0], w.at[1] + 2.7 * S, w.at[2]], lid: true, tilt: 0.1 }); }
    else { const bend = 0.5 + 0.5 * osc(f, 34, i); const a = stand(key, who, x, z, f, cam, { off: i % 2 ? 0.5 : -0.5, lean: [0, 0.25 * bend], face: FOCUS, hR: [0.5, 0.55 - 0.3 * bend, 0.6], hL: [-0.5, 0.55 - 0.3 * bend, 0.6] }); actors.push(a); } });
  const gen = stand("gen", GENERAL, BUILD.x - 4.4, BUILD.z + 1.6, f, cam, { off: 0.3, face: STERN, hR: [0.72, 0.3, 0.3] });
  const pt = 0.5 + 0.5 * osc(f, 70); gen.pose.handL = add(gen.pose.hips, dl(gen.pose.turn, -0.95, 1.15 + 0.15 * pt, 0.35)); actors.push(gen);
  return { actors, st };
}

/** the path the elephant takes and the rope team is dragged along (rows 8-9): the deck, down the ramp, the ramp foot, up the beach */
const DRAG: [number, number][] = [[SHORE.x, SHORE.z + RAFT_L / 2 - 0.3], [SHORE.x, RAMP.zTop], [RAMP.x - 0.1, RAMP.zFoot], [-9.4, -1.5], [-8.7, -5.0], [ELE_STOP.x, ELE_STOP.z]];
const S_FOOT = plen(DRAG.slice(0, 4)), S_END = plen(DRAG);
const LEAD: [number, number][] = [[-13.0, -3.4], [-10.6, -2.2], [-9.4, -1.5]];
/** where the elephant is along DRAG while it bolts (776-845), eased */
const runS = (f: number) => S_FOOT + 0.35 + (S_END - S_FOOT - 0.35) * on(f, 772, 846);
function shotF2(f: number, cam: P3): Cast {
  const st = blank("beach"); beachProps(st, f); st.shields = []; st.boats.splice(1, 1); corralEles(st, f);
  const r = shoreRaft(f); st.rafts.push(r); st.ramps.push(shoreRamp(r)); const fl = shoreFloor(r);
  const actors: Actor[] = [];
  // ---- the elephant ----
  let pos: [number, number], d = -1, pose: ElePose;
  if (f < 728) { const s = plen(LEAD) * on(f, 664, 728), a = along(LEAD, s), g = gait(s); pos = a.p; pose = { legs: g.legs, bob: g.bob, head: 0.05, trunk: 0.25 + 0.1 * osc(f, 30), trunkUp: 0.05, ear: 0.25, eye: "O", tail: 0.2 * osc(f, 22) }; }
  else if (f < 772) { // the foot on the ramp; it sees the water: ears out, trunk up, it backs off; the turn through the edge (754-767)
    const stepK = on(f, 728, 738) * (1 - on(f, 744, 750)), scare = on(f, B.agua - 2, B.agua + 4), back = on(f, 744, 754) * 0.35;
    pos = [-9.4, -1.5 - back]; d = -1 + 2 * on(f, 754, 767);
    pose = { legs: [0.05, -0.04, -0.1 * stepK, 0.5 * stepK], tilt: -0.04 * stepK + 0.06 * scare * (1 - on(f, 754, 760)), head: -0.2 * scare, trunk: -0.2 * scare, trunkUp: 0.05 + 0.6 * scare, ear: 0.25 + 0.75 * scare, eye: scare > 0.5 ? "wide" : "O", tail: 0.2 + 0.5 * scare }; }
  else { const s = runS(f), a = along(DRAG, s), g = gait(s * 0.8, 0.5 * (1 - on(f, 840, 852))); pos = a.p; d = 1;
    pose = { legs: g.legs, bob: g.bob * 2, tilt: 0.05, head: -0.15, trunk: -0.3, trunkUp: 0.55 - 0.3 * on(f, 840, 852), ear: 1.0 - 0.4 * on(f, 840, 852), eye: "wide", tail: 0.6 + 0.2 * osc(f, 6) }; }
  st.eles.push({ key: "hero", pos: [pos[0], fl(pos[0], pos[1]), pos[1]], d, pose });
  // ---- the general leads it in (the lead rope), the shout when it bolts; then left behind, arms out ----
  const gx = SHORE.x + 1.0, gz = RAMP.zTop + 0.35, beck = f < 736 ? Math.abs(osc(f, 22)) : 0;
  const gen = stand("gen", GENERAL, gx, gz, f, cam, { y: fl(gx, gz), off: 0.6, face: f < B.agua ? PROUD : f < 772 ? SHOCK : { ...SHOCK, mouth: "teeth" }, hR: [0.55, 0.9, 0.45], hL: [-0.5, 1.2 + 0.4 * beck, 0.5] });
  if (f > 772) { const k = on(f, 772, 780); gen.pose.handR = lerp3(gen.pose.handR, add(gen.pose.hips, dl(gen.pose.turn, 1.0, 1.4, 0.2)), k); gen.pose.handL = lerp3(gen.pose.handL, add(gen.pose.hips, dl(gen.pose.turn, -1.0, 1.4, 0.2)), k); }
  actors.push(gen);
  if (f < 772) st.ropes.push([{ actor: "gen", side: "R" }, { ele: "hero", part: "neck" }]);
  // ---- the rope team: ten men on the raft hauling; when it bolts they are pulled off down the ramp and up the beach, falling one by one ----
  const sE = f < 772 ? S_FOOT + 0.35 * on(f, 744, 754) : runS(f), team: Anchor[] = [{ ele: "hero", part: "neck" }];
  const teamX = (p: [number, number]): [number, number] => [p[0] - 0.75 * Math.max(0, Math.min(1, (p[1] - (RAMP.zTop - 1.6)) / 1.6)), p[1]];
  for (let i = 0; i < 10; i++) { const key = `t${i}`, who = LEGION[(i + 20) % LEGION.length], sm = sE - 2.4 - i * 0.62, a0 = along(DRAG, Math.max(0, sm)), a = { p: teamX(a0.p) }, y = fl(a.p[0], a.p[1]);
    const fall = on(f, 790 + i * 4, 798 + i * 4), haul = f < 739 ? 0.5 + 0.5 * osc(f, 40, i) : 0;
    const st0 = stand(key, who, a.p[0], a.p[1], f, cam, { y, off: (i % 2 ? 0.6 : -0.6), lean: [0, -0.18 * haul - (f > 772 ? -0.25 : 0)], face: f < B.agua ? STRAIN : f < 772 ? WORRY : SHOCK });
    st0.pose.hips = add(st0.pose.hips, [0, -0.06 * haul, 0]); grip(st0, 1, bodyW(st0, 0.05, 1.0 - 0.1 * haul, 0.6 - 0.25 * haul), 1); grip(st0, -1, bodyW(st0, -0.05, 0.95 - 0.1 * haul, 0.5 - 0.25 * haul), 1);
    let ac = st0;
    if (fall > 0) { const kn = knee(key, who, a.p[0], a.p[1], f, cam, { y, lean: [0, 0.55], face: SHOCK, hR: [0.25, 0.55, 0.9], hL: [-0.25, 0.5, 0.85] }); ac = { ...st0, pose: blendPose(st0.pose, kn.pose, fall) }; }
    actors.push(ac); team.push({ actor: key, side: "R" }); }
  st.ropes.push(team);
  // sand thrown up by the running feet
  if (f > 776 && f < 846) for (let i = 0; i < 5; i++) { const k = ((f * 0.21 + i * 0.2) % 1), a = along(DRAG, runS(f) - 1.2); st.drops.push({ pos: [a.p[0] + 0.5 * Math.sin(i * 3), groundY(a.p[0], a.p[1]) + 0.5 * Math.sin(Math.PI * k), a.p[1] + 0.6 * k], s: 0.05 }); }
  return { actors, st };
}

const VF4 = { pos: [ELE_STOP.x + 6.5, 0, ELE_STOP.z + 6.5] as V, at: [ELE_STOP.x + 0.3, 1.1, ELE_STOP.z] as V };
function shotF4(f: number, cam: P3): Cast {
  const st = blank("beach"); beachProps(st, f); st.shields = []; st.boats.splice(1, 1); corralEles(st, f); const r = shoreRaft(f); st.rafts.push(r); st.ramps.push(shoreRamp(r));
  const actors: Actor[] = [], ES = ELE_STOP, ey = groundY(ES.x, ES.z);
  // the elephant: indifferent; the bread to its trunk and mouth (912-920); it sits on the sand ("Nada", 923); then, face to face, it blinks
  const sitK = on(f, 918, 928), take = on(f, 906, 912), eat = on(f, 912, 920) * (1 - on(f, 930, 940));
  const pose: ElePose = { legs: [0.02, -0.02, 0.0, 0.02], head: 0.08 - 0.1 * take, trunk: 0.2 - 0.3 * take + 1.4 * eat, trunkUp: 0.1 + 0.25 * take - 0.1 * eat, ear: 0.2 + 0.05 * osc(f, 30), eye: f < 912 ? "side" : f < 1040 ? "happy" : "O", tail: 0.15 * osc(f, 24), sit: sitK, chew: eat > 0 ? osc(f, 8) : 0 };
  st.eles.push({ key: "hero", pos: [ES.x, ey, ES.z], d: f < 1000 ? 1 : -1, pose });
  if (f < 1000) {
    // the shouting soldiers (mouths wide, no voices), the drummer, the general with the bread
    const shout = on(f, B.gritos - 4, B.gritos + 2) * (1 - on(f, 900, 910));
    const spots: [number, number, number][] = ([[6.2, -1.5, 0.5], [6.8, -0.8, -0.4], [5.8, -2.0, 0.6], [11.0, -1.6, -0.3], [11.4, 0.4, 0.2]] as [number, number, number][]).map(([d, s, o]) => { const p = mk(VF4, d, s); return [p[0], p[1], o]; });
    spots.forEach(([x, z, o], i) => { const a = stand(`sh${i}`, LEGION[(i + 10) % LEGION.length], x, z, f, cam, { off: o, face: shout > 0.5 ? SHOUT : f < 900 ? WATCH : TIRED, hR: shout > 0.5 ? [0.6, 1.6, 0.5] : [0.7, 0.4, 0.3], hL: shout > 0.5 ? [-0.3, 1.55, 0.6] : [-0.7, 0.4, 0.3] });
      if (shout > 0.5) a.pose.hips = add(a.pose.hips, [0, 0.03 * Math.abs(osc(f, 7, i)), 0]); actors.push(a); });
    const beat = [B.tambores, B.tambores + 6, B.tambores + 12].some((b) => f >= b && f < b + 3);
    const DR = mk(VF4, 5.4, -1.0), dr = stand("dr", LEGION[15], DR[0], DR[1], f, cam, { off: -0.3, face: f > B.tambores - 2 && f < 900 ? { ...SHOUT, mouthOpen: 0.5 } : WATCH, hR: [0.5, beat ? 0.9 : 1.3, 0.75], hL: [-0.4, 0.75, 0.7] });
    actors.push(dr); st.props.push({ kind: "drum", pos: add(bodyW(dr, 0, 0.55, 0.62), [0, -0.21, 0]) });
    const GP = mk(VF4, 7.4, 1.55), HEAD = mk(VF4, 8.6, 1.35), gen = stand("gen", GENERAL, GP[0], GP[1], f, cam, { off: -0.7, face: f < 896 ? TIRED : f < 912 ? FOCUS : f < 923 ? HAPPY : { ...TIRED, mouth: "wavy" }, hR: [0.72, 0.4, 0.3] });
    const offer = on(f, 896, 904) * (1 - on(f, 912, 918));
    if (offer > 0) grip(gen, 1, [HEAD[0], ey + 1.25, HEAD[1]], offer);
    actors.push(gen);
    if (f >= 890 && f < 908) st.props.push({ kind: "loaf", pos: add(handW(gen, "R"), [0, 0.06, 0]), s: 1.7 });
    else if (f >= 908 && f < 918) st.props.push({ kind: "loaf", pos: [HEAD[0], ey + 1.25 + 0.7 * on(f, 910, 918), HEAD[1]], s: 1.7 });
  } else {
    // face to face: the general beside the seated elephant; he thinks (a hand to the chin); then he looks round at the corral and smiles
    const look = on(f, B.pues - 2, B.pues + 8);
    const gen = stand("gen", GENERAL, ES.x + 1.7, ES.z + 0.8, f, cam, { off: -0.2, look: -1.2 * look, face: f < B.pues ? FOCUS : f < 1082 ? WATCH : BROW, hR: [0.72, 0.4, 0.3] });
    if (f < B.pues + 4) grip(gen, 1, bodyW(gen, 0.05, 1.62, 0.25), 1 - look);
    actors.push(gen);
  }
  return { actors, st };
}

function shotF5(f: number, cam: P3): Cast {
  const st = blank("beach"); beachProps(st, f); st.shields = []; const actors: Actor[] = [];
  st.props.push({ kind: "bets", pos: [BETS.x, groundY(BETS.x, BETS.z), BETS.z] });
  // thirty legionaries packed round the BETS drum: coins tossed on it, wax tablets; at "ahogar" one mimes drowning, the rest roar
  let n = 0; const drown = on(f, B.ahogar - 8, B.ahogar);
  const spotsB: [number, number, number][] = [];
  for (let k = 0; k < 5; k++) { const cnt = 6 + (k % 2); for (let i = 0; i < cnt; i++) spotsB.push([BETS.x + (i - (cnt - 1) / 2) * 0.62 + (k % 2 ? 0.1 : -0.1), BETS.z - 0.55 - k * 0.72, k < 1 ? 1.0 : 3]); }
  for (const [dx, dz] of [[-1.15, 0.5], [1.2, 0.45], [-1.6, -0.1], [1.65, -0.2]]) spotsB.push([BETS.x + dx, BETS.z + dz, 1.0]);
  for (const [x, z, rad] of spotsB) { {
    const key = `bt${n}`, who = LEGION[(n * 3 + 1) % LEGION.length];
    const toss = (f + n * 11) % 60 < 8, roar = f > B.ahogar + 2;
    const ac = stand(key, who, x, z, f, cam, { off: ((n * 13) % 7 - 3) * 0.15, face: roar ? LAUGH : n % 4 === 0 ? { ...SHOUT, mouthOpen: 0.6 } : HAPPY, hR: toss && rad < 2.5 ? [0.4, 1.1, 0.9] : [0.6, 0.6, 0.5], hL: n % 5 === 0 ? [-0.5, 1.7, 0.3] : [-0.6, 0.5, 0.5] });
    if (roar) laughing(ac, f, on(f, B.ahogar + 2, B.ahogar + 8), key);
    if (n === 4) { ac.pose.handR = lerp3(ac.pose.handR, add(ac.pose.hips, dl(ac.pose.turn, 0.5, 2.0 + 0.15 * osc(f, 5), 0.1)), drown); ac.pose.handL = lerp3(ac.pose.handL, add(ac.pose.hips, dl(ac.pose.turn, -0.5, 1.95 + 0.15 * osc(f, 5, 2), 0.1)), drown);
      ac.pose.hips = add(ac.pose.hips, [0, -0.25 * drown, 0]); if (drown > 0.3) ac.pose.face = live({ ...STRAIN, mouthOpen: 0.9 }, f, key); }
    actors.push(ac); if (toss && rad < 2.5 && f > 945) { const h = handW(ac, "R"), k = ((f + n * 11) % 60) / 8; st.props.push({ kind: "coin", pos: lerp3(h, [BETS.x, groundY(BETS.x, BETS.z) + 0.45 + 0.4 * Math.sin(Math.PI * k), BETS.z], k) }); }
    n++; } }
  for (let i = 0; i < 9; i++) { const a = i * 2.4; st.props.push({ kind: "coin", pos: [BETS.x + 0.15 * Math.cos(a), groundY(BETS.x, BETS.z) + 0.43, BETS.z + 0.15 * Math.sin(a)], rot: [Math.PI / 2, 0, 0] }); }
  return { actors, st };
}

/** the seven builders of the floating corral (rows 14-15): at work on the planks, then off the raft's side into the shallows and up onto the
 *  sand (1186-1206), where they watch it go aboard; they stop laughing; one pays his bet */
const VW = { pos: [-0.5, 0, -0.4] as V, at: [SHORE.x - 0.3, 1.2, SHORE.z - 1.0] as V };
const WATCH_AT: [number, number][] = ([[7.0, 2.9], [7.6, -2.4], [8.0, 3.2], [8.6, -2.2], [6.6, 3.4], [9.0, 3.4], [9.4, -2.6]] as [number, number][]).map(([d, sd]) => mk(VW, d, sd));
const WORK: [string, number, number, number][] = [["sp0", -1.2, 1.5, 24], ["sp1", 1.2, 0.2, 25], ["sp2", -0.4, -1.6, 26], ["br0", 1.6, 2.4, 28], ["br1", -1.6, -2.5, 29], ["fz0", 2.4, 0.8, 30], ["fz1", -2.4, -0.9, 31]];
function workers(st: St, f: number, cam: P3, r: Raft, e: number, b: number): Actor[] {
  const out: Actor[] = [], fl = shoreFloor(r), wl = (x: number, z: number) => Math.max(fl(x, z), -0.42), dy = r.pos[1] + DECK + RAFT.earth * e;
  WORK.forEach(([key, lx, lz, li], i) => { const who = LEGION[li], p = raftW(r, [lx, 0, lz]), home: [number, number] = [p[0], p[2]], go = 1186 + (i % 4) * 2;
    if (f >= go) { const pl = plan(go, home, WATCH_AT[i]), done = doneAt(pl, 1.3);
      const ac = f < done ? walker(key, who, pl, f, cam, { speed: 1.3, face: WATCH, floor: wl }) : stand(key, who, WATCH_AT[i][0], WATCH_AT[i][1], f, cam, { off: (i % 3 - 1) * 0.4, face: f < 1250 ? LAUGH : f < 1290 ? PUZZLED : AWE });
      if (f >= done && f < 1250) laughing(ac, f, 1 - on(f, 1238, 1250), key); out.push(ac); return; }
    if (key.startsWith("sp")) { const cyc = ((f + i * 9) % 26) / 26, sw = Math.sin(Math.PI * cyc), ac = stand(key, who, home[0], home[1], f, cam, { y: dy, off: 0.5, lean: [0, 0.15 + 0.2 * (1 - sw)], face: STRAIN });
      const grp = bodyW(ac, 0.3, 0.9 + 0.5 * sw, 0.5); grip(ac, 1, grp, 1); grip(ac, -1, add(grp, [0, -0.25, 0]), 1); out.push(ac);
      st.props.push({ kind: "spade", pos: grp, rot: [0.3 + 0.9 * sw, ac.pose.turn, 0] });
      if (f > B.echo - 12 && f < B.ramas + 4) { const blade = add(grp, [Math.sin(ac.pose.turn) * 0.9, -0.2, Math.cos(ac.pose.turn) * 0.9]); st.pours.push({ a: blade, b: [blade[0] + Math.sin(ac.pose.turn) * 0.6, dy + 0.05, blade[2] + Math.cos(ac.pose.turn) * 0.6], t: 0.35, flow: 1 }); }
      return; }
    if (key.startsWith("br")) { out.push(stand(key, who, home[0], home[1], f, cam, { y: dy, off: -0.4, lean: [0, 0.3 * b * (1 - b) * 4 + 0.05 * osc(f, 30, i)], face: FOCUS, hR: [0.5, 0.6 + 0.1 * osc(f, 24, i), 0.6], hL: [-0.5, 0.6, 0.6] })); return; }
    const lift = on(f, B.levanto + (i - 5) * 5, B.cerca + (i - 5) * 4);
    out.push(stand(key, who, home[0], home[1], f, cam, { y: dy, off: 0.6, face: lift > 0 && lift < 1 ? STRAIN : WATCH, hR: [0.5, 0.6 + 1.1 * lift, 0.5], hL: [-0.5, 0.6 + 1.1 * lift, 0.5] })); });
  return out;
}
const GEN_P = plan(1108, [ELE_STOP.x + 1.7, ELE_STOP.z + 0.8], [-7.9, -1.1]), GEN_D = doneAt(GEN_P, 1.5);
function shotF8(f: number, cam: P3): Cast {
  const st = blank("beach"); beachProps(st, f); st.shields = []; st.boats.splice(1, 1); corralEles(st, f);
  const e = on(f, B.tierra - 6, B.tierra + 12), b = on(f, B.ramas, B.ramas + 18), fz = on(f, B.levanto, B.cerca + 8);
  const r = shoreRaft(f, e, b, fz); st.rafts.push(r); st.ramps.push(shoreRamp(r));
  const actors = workers(st, f, cam, r, e, b);
  // the general leads the elephant on its rope from the corral corner down to the ramp foot (it gets up first)
  const gen = f < GEN_D ? walker("gen", GENERAL, GEN_P, f, cam, { speed: 1.5, face: BROW, hR: [0.55, 0.9, -0.5] }) : stand("gen", GENERAL, -7.9, -1.1, f, cam, { off: 0.3, face: SMIRK, hR: [0.55, 0.9, -0.5] });
  actors.push(gen);
  const path: [number, number][] = [[ELE_STOP.x, ELE_STOP.z], [-8.4, -4.2], [-9.2, -1.4]], up = on(f, 1106, 1116), s = plen(path) * on(f, 1114, 1206), a = along(path, s), g = gait(s);
  st.eles.push({ key: "hero", pos: [a.p[0], groundY(a.p[0], a.p[1]), a.p[1]], d: f < 1116 ? -1 : facing(a.h, a.p, cam), pose: { legs: f < 1116 ? [0.02, -0.02, 0, 0.02] : g.legs, bob: g.bob, sit: 1 - up, head: 0.05, trunk: 0.3, trunkUp: 0.05, ear: 0.25, eye: "O", tail: 0.2 * osc(f, 22) } });
  st.ropes.push([{ actor: "gen", side: "R" }, { ele: "hero", part: "neck" }]);
  return { actors, st };
}

function shotF9(f: number, cam: P3): Cast {
  const st = blank("beach"); beachProps(st, f); st.shields = []; st.boats.splice(1, 1); corralEles(st, f);
  const r = shoreRaft(f, 1, 1, 1); st.rafts.push(r); st.ramps.push(shoreRamp(r)); const fl = shoreFloor(r);
  const actors = workers(st, f, cam, r, 1, 1);
  // up the ramp (1209-1245), onto the earth; it sniffs the soil ("suelo"), looks at the leaves ("hojas"), the fence ("corral"); it eats ("comer")
  const path: [number, number][] = [[-9.2, -1.4], [SHORE.x, RAMP.zFoot + 0.3], [SHORE.x, RAMP.zTop + 0.2], [SHORE.x - 0.2, SHORE.z - 0.6]];
  const s = plen(path) * on(f, 1207, 1262), a = along(path, s), g = gait(s, 0.28 * (1 - on(f, 1255, 1264)));
  const sniff = on(f, B.veia - 4, B.suelo) * (1 - on(f, B.hojas - 6, B.hojas)), leaves = on(f, B.hojas - 4, B.hojas + 4) * (1 - on(f, B.corral - 4, B.corral)), fence = on(f, B.corral - 4, B.corral + 2) * (1 - on(f, 1296, 1302));
  const onRamp = a.p[1] > RAMP.zFoot && a.p[1] < RAMP.zTop;
  const base: ElePose = { legs: g.legs, bob: g.bob, tilt: onRamp ? -0.18 : 0, head: 0.05 + 0.35 * sniff - 0.15 * leaves, trunk: 0.2 - 0.4 * sniff + 0.2 * leaves, trunkUp: -0.15 * sniff + 0.35 * leaves, ear: 0.25 + 0.3 * fence, eye: f < 1290 ? "O" : "happy", tail: 0.2 * osc(f, 22) };
  const pose = f < 1300 ? base : eating(f, "hero", { ...EAT, legs: [0.04, -0.03, -0.05, 0.03] });
  st.eles.push({ key: "hero", pos: [a.p[0], fl(a.p[0], a.p[1]), a.p[1]], d: facing(a.h, a.p, cam), pose });
  // the general follows it up the ramp to the gate and pats its flank (the f0 pat)
  const g1 = plan(Math.max(1236, Math.ceil(GEN_D) + 4), [-7.9, -1.1], [-8.3, 1.25]), g1d = doneAt(g1, 0.9), g2 = plan(Math.ceil(g1d), [-8.3, 1.25], [-8.2, 2.3]), g2d = doneAt(g2, 0.9);
  const gface = f < 1290 ? FOCUS : SMIRK;
  const gen = f < GEN_D ? walker("gen", GENERAL, GEN_P, f, cam, { speed: 1.5, face: BROW, hR: [0.55, 0.9, -0.5] }) : f < g1.f0 ? stand("gen", GENERAL, -7.9, -1.1, f, cam, { off: 0.3, face: SMIRK, hR: [0.55, 0.9, -0.5] }) : f < g1d ? walker("gen", GENERAL, g1, f, cam, { speed: 0.9, face: gface, floor: fl }) : f < g2d ? walker("gen", GENERAL, g2, f, cam, { speed: 0.9, face: gface, floor: fl })
    : stand("gen", GENERAL, -8.2, 2.3, f, cam, { y: fl(-8.2, 2.3), off: -0.4, face: gface });
  if (f > 1288) gen.touch = { side: "R", ele: "hero", part: "flank", k: on(f, 1288, 1296) * (0.85 + 0.15 * Math.abs(osc(f, 12))) };
  actors.push(gen);
  if (f < 1222) st.ropes.push([{ actor: "gen", side: "R" }, { ele: "hero", part: "neck" }]);
  // the paid bet: a coin from one soldier's hand to the other's (two of the builders on the sand)
  const payer = actors[0], payee = actors[2], pk = on(f, 1300, 1312);
  if (f > 1294) { grip(payer, 1, lerp3(handW(payer, "R"), handW(payee, "L"), 0.45), on(f, 1294, 1300)); grip(payee, -1, lerp3(handW(payee, "L"), handW(payer, "R"), 0.45), on(f, 1296, 1302)); }
  if (f > 1294) st.props.push({ kind: "coin", pos: add(lerp3(handW(payer, "R"), handW(payee, "L"), pk), [0, 0.06 + 0.15 * Math.sin(Math.PI * pk), 0]) });
  return { actors, st };
}

// ---------- G: the section under water (1328-1476) ----------
function shotG(f: number, cam: P3): Cast {
  const st = blank("section"), rise = 0.38 * on(f, B.empujaba, B.arriba2) - 0.22 * on(f, B.cargaban + 4, B.peso - 2) * (1 - on(f, B.peso + 2, B.peso + 10));
  const r: Raft = { key: "sx", pos: [SECT.x, SEA.y - 0.34 + rise + bobY(f, "sx", 0.02), SECT.z], yaw: Math.PI / 2, roll: 0.01 * osc(f, 60), earth: 1, br: 1, fence: 1 };
  st.rafts.push(r); st.section = { glow: on(f, B.tinaja - 6, B.aire) * (0.75 + 0.25 * Math.sin(f * 0.15)), rise, depth: 3.7 };
  const shift = on(f, B.cargaban, B.peso) * 0.6, g = gait(shift * 2);
  st.eles.push({ key: "sx", pos: raftW(r, [0, RAFT_FLOOR, -0.4 + shift]), d: 1, pose: f > B.cargaban && f < B.peso + 4 ? { ...eating(f, "sx"), legs: g.legs } : eating(f, "sx") });
  st.props.push({ kind: "buoy", pos: [SECT.x + 0.8, 0.02 + 0.05 * osc(f, 40) + 0.12 * on(f, B.boya - 6, B.boya) * (1 - on(f, B.boya + 6, B.boya + 14)), SECT.z + 2.4], s: 1.6 });
  return { actors: [], st };
}

// ---------- H-I: the strait at sunset ----------
const crossRaft = (i: number, f: number) => floatRaft(`c${i}`, CROSS.x - i * CROSS.dx + (i % 2) * 3, CROSS.z - i * CROSS.dz, 0.08, f);
function convoy(st: St, f: number, skip = -1) {
  for (let i = 0; i < CROSS.n; i++) { if (i === skip) continue; const r = crossRaft(i, f); st.rafts.push(r);
    st.eles.push({ key: `ce${i}`, pos: raftW(r, [0.2, RAFT_FLOOR, 0]), d: i % 2 ? -1 : 1, pose: eating(f, `ce${i}`, { ...EAT, eye: i % 3 ? "happy" : "O", trunk: i % 2 ? 1.05 : 0.6 }) });
    const fw: P3 = [Math.sin(0.08), 0, Math.cos(0.08)], bp = add(r.pos, scl(fw, RAFT_L / 2 + 17));
    st.tugs.push({ pos: [bp[0], SEA.y - 0.3, bp[2]], yaw: 0.08, tow: [add(r.pos, add(scl(fw, RAFT_L / 2 - 0.1), [0, 0.45, 0])), add(bp, add(scl(fw, -2.4), [0, 0.35, 0]))] }); }
}
function rowers(st: St, f: number, cam: P3, tug: P3, yaw: number, faces: Face, genFace: Face, standGen = true): Actor[] {
  const fw: P3 = [Math.sin(yaw), 0, Math.cos(yaw)], out: Actor[] = [], row = osc(f, 36);
  if (standGen) { const g = add(tug, scl(fw, -1.5)); out.push(stand("gen", GENERAL, g[0], g[2], f, cam, { y: tug[1] + 0.55, off: 0.6, face: genFace, hR: [0.75, 1.75, 0.25] })); }
  [0.3, 1.3].forEach((k, i) => { const p = add(tug, scl(fw, k)); out.push(sit(`rw${i}`, LEGION[32 + i], p[0], p[2], 0.5, f, cam, { y: tug[1] + 0.3, off: i ? -0.9 : 0.9, face: faces, hR: [0.5, 0.95 + 0.1 * row, 0.7 + 0.25 * row], hL: [-0.5, 0.95 + 0.1 * row, 0.7 + 0.25 * row] })); });
  return out;
}
function shotH(f: number, cam: P3): Cast {
  const st = blank("strait"); convoy(st, f);
  const t = st.tugs[CROSS.n - 1];
  return { actors: rowers(st, f, cam, t.pos, t.yaw, { eyes: "O", mouth: "line" }, { ...PROUD, mouth: "smile" }), st };
}
function shotI(f: number, cam: P3): Cast {
  const st = blank("strait"); convoy(st, f, 7);
  // the list: it leans out over the fence (1590-1615) and the raft rolls to 35° ("inclinó"); the figs fly over (1664-1688); it turns and goes to
  // them; the raft rights itself with a wave ("volvió")
  const lean = on(f, B.asomo - 6, B.orilla + 2), roll = -0.61 * on(f, B.orilla - 2, B.inclino) * (1 - on(f, 1696, 1712)) + 0.06 * (f > 1712 ? Math.exp(-(f - 1712) / 8) * Math.sin((f - 1712) * 0.6) : 0);
  const r: Raft = { key: "c7", pos: [RI.x, SEA.y + 0.02 + 0.25 * Math.abs(roll) + bobY(f, "c7"), RI.z], yaw: RI.yaw, roll, earth: 1, br: 1, fence: 1 };
  st.rafts.push(r);
  const go = on(f, 1697, 1724), lx = mix(0.0, 0.6, on(f, 1586, B.asomo)) * (1 - go) + mix(0.0, -0.6, go) * go, scare = on(f, B.orilla, B.orilla + 6) * (1 - on(f, 1690, 1696));
  const d = f < 1690 ? -1 : -1 + 2 * on(f, 1690, 1698), g = gait(Math.abs(lx) * 2);
  const walkK = (f > 1586 && f < B.asomo) || (f > 1697 && f < 1724) ? 1 : 0;
  st.eles.push({ key: "hero", pos: raftW(r, [lx, RAFT_FLOOR, 0.3]), d, roll: -roll, pose: { legs: walkK ? g.legs : [0.03, -0.02, -0.04, 0.02], head: 0.3 * lean * (1 - go) - 0.15 * scare, trunk: f > 1700 ? 1.0 : 0.3, trunkUp: -0.2 * lean + 0.5 * scare, ear: 0.25 + 0.7 * scare, eye: scare > 0.5 ? "wide" : f > 1704 ? "happy" : "side", tail: 0.2 + 0.4 * scare, chew: f > 1712 ? osc(f, 8) : 0 } });
  // water pours off the raised jars while it lists; spray when it slaps back
  if (Math.abs(roll) > 0.15) for (let i = 0; i < 14; i++) { const k = ((f * 0.09 + i / 14) % 1), p = raftW(r, [-RAFT_W / 2 + 0.2 + (i % 4) * 0.25, -0.45, -RAFT_L / 2 + (i / 14) * RAFT_L]); if (p[1] > 0.05) st.drops.push({ pos: [p[0], p[1] - (p[1] + 0.1) * k, p[2]], s: 0.03 }); }
  if (f > 1708 && f < 1730) for (let i = 0; i < 20; i++) { const k = (f - 1708) / 22, a = (i / 20) * Math.PI; st.drops.push({ pos: raftW(r, [RAFT_W / 2 + 0.3 + 0.8 * k * Math.cos(a) * 0.3, 1.4 * Math.sin(Math.PI * k) * Math.sin(a), -RAFT_L / 2 + (i / 20) * RAFT_L]), s: 0.05 }); }
  // the rowing boat behind: the general (stands, throws the basket), two rowers frozen with their mouths open
  const boat: P3 = [RI.x - 1.7 * Math.cos(RI.yaw) - 7.2 * Math.sin(RI.yaw), SEA.y - 0.3, RI.z + 1.7 * Math.sin(RI.yaw) - 7.2 * Math.cos(RI.yaw)], fear = on(f, 1622, 1630) * (1 - on(f, 1704, 1714));
  st.boats.push({ pos: boat, yaw: RI.yaw, roll: 0.02 * osc(f, 50) });
  const crew = rowers(st, f, cam, boat, RI.yaw, fear > 0.5 ? SHOCK : { eyes: "O", mouth: "line" }, f < 1622 ? PROUD : f < 1655 ? SHOCK : f < 1705 ? FOCUS : RELIEF);
  const gen = crew[0], th = on(f, 1656, 1664) * (1 - on(f, 1668, 1676));
  if (th > 0) gen.pose.handR = lerp3(gen.pose.handR, add(gen.pose.hips, dl(gen.pose.turn, 0.6, 2.2, 0.6)), th);
  const land = raftW(r, [-1.3, RAFT_FLOOR + 0.02, 1.2]), from = add(handW(gen, "R"), [0, 0.1, 0]);
  if (f < B.lanzo) { if (f > 1640) st.props.push({ kind: "basket", pos: add(handW(gen, "R"), [0, -0.1, 0]) }); }
  else { const k = on(f, B.lanzo, 1686); st.props.push({ kind: "basket", pos: add(lerp3(from, land, k), [0, 2.4 * Math.sin(Math.PI * Math.min(1, k)), 0]), rot: [0, f * 0.2 * (1 - k), k > 0.99 ? 0.4 : 0] }); }
  return { actors: crew, st };
}

// ---------- J: Italy at dawn (the beach set), ending on the f0 cast ----------
function shotJ(f: number, cam: P3): Cast {
  const st = blank("beach");
  const actors = hookCast(st, f, cam, 0);
  corralEles(st, f);
  // two rafts unloading: ramps to the sand, the elephants walking down and off along the beach
  LAND.rafts.forEach(([x, z, y0], i) => { const r = floatRaft(`l${i}`, x, z, y0 + Math.PI, f); st.rafts.push(r);
    const gate = raftW(r, [0, DECK, RAFT_L / 2]), foot = raftW(r, [0, 0, RAFT_L / 2 + 2.3]); foot[1] = groundY(foot[0], foot[2]) + 0.02; st.ramps.push({ a: foot, b: gate, w: 1.7 });
    const p0 = raftW(r, [0, 0, 0]), path: [number, number][] = [[p0[0], p0[2]], [gate[0], gate[2]], [foot[0], foot[2]], [foot[0] - 3.4 - i * 0.6, foot[2] - 2.6]];
    const s = plen(path) * on(f, 1726 + i * 14, 1846), a = along(path, s), g = gait(s, 0.28 * (s < plen(path) - 0.05 ? 1 : 0));
    const onDeck = Math.hypot(a.p[0] - p0[0], a.p[1] - p0[2]) < RAFT_L / 2 - 0.1, onR = !onDeck && Math.hypot(a.p[0] - foot[0], a.p[1] - foot[2]) < 2.35 && s < plen(path.slice(0, 3));
    const y = onDeck ? r.pos[1] + RAFT_FLOOR : onR ? mix(foot[1], gate[1], Math.hypot(a.p[0] - foot[0], a.p[1] - foot[2]) / 2.3) : groundY(a.p[0], a.p[1]);
    st.eles.push({ key: `le${i}`, pos: [a.p[0], y, a.p[1]], d: 1, pose: { legs: g.legs, bob: g.bob, tilt: onR ? 0.14 : 0, head: 0.05, trunk: 0.35 + 0.1 * osc(f, 28, i), trunkUp: 0.1, ear: 0.3, eye: "O", tail: 0.2 * osc(f, 20) } }); });
  // the peasants on the shore, amazed one after another; the child reaches up to a trunk
  const spots: [number, number, number][] = [[5.0, -3.4, 0.3], [6.0, -2.6, -0.2], [7.2, -3.6, 0.5], [7.4, -0.4, 0.1], [4.4, -1.6, -0.4], [8.6, -2.2, 0.2]];
  spots.forEach(([x, z, o], i) => { const k = on(f, B.bajaron + i * 3, B.bajaron + i * 3 + 6), who = CAMPESINOS[i];
    const ac = stand(`cp${i}`, who, x, z, f, cam, { off: o, face: k > 0.5 ? (i % 2 ? AWE : SHOCK) : WATCH, hR: k > 0.5 ? [0.45, 1.65, 0.4] : [0.7, 0.35, 0.3] });
    if (i === 3) grip(ac, 1, bodyW(ac, 0.5, 1.5, 0.8), on(f, 1806, 1816)); actors.push(ac); });
  return { actors, st };
}

/** the cast at a frame of the film */
export function cast(fIn: number): Cast {
  const f = fIn === THUMB ? 20 : filmF(fIn), cam = camOf(fIn);
  if (fIn === THUMB) return shotA(f, cam);
  if (f < 142) return shotA(f, cam);
  if (f < 188) return shotB(f, cam);
  if (f < 275) return shotC(f, cam);
  if (f < 416) return shotD(f, cam);
  if (f < 562) return shotE(f, cam);
  if (f < 664) return shotF1(f, cam);
  if (f < 855) return shotF2(f, cam);
  if (f < 936) return shotF4(f, cam);
  if (f < 1008) return shotF5(f, cam);
  if (f < 1030) { const a = shotF5(f, cam), b = shotF4(f, cam); return { actors: [...a.actors, ...b.actors], st: { ...a.st, eles: [...a.st.eles, ...b.st.eles] } }; }
  if (f < 1106) return shotF4(f, cam);
  if (f < 1207) return shotF8(f, cam);
  if (f < 1328) return shotF9(f, cam);
  if (f < 1477) return shotG(f, cam);
  if (f < 1568) return shotH(f, cam);
  if (f < 1724) return shotI(f, cam);
  return shotJ(f, cam);
}
export { placeAt, GEN_M, MERCH, STALLZ, CORRAL, V9101, v3 };

// El carpintero · THE ACTING: who is on screen, where, in what pose, holding what. A pure function of the frame.
// Positions are world metres; poses are in the actor's own D units round its `at` (the kit's card characters).
import * as THREE from "three";
import { type Pose3, type V3, type Face } from "../../kit/character/skeleton";
import { ramp, mix, blinkAt, stepWalk, talk, type Word, type StepPlan } from "../../kit/character/motion";
import { lyingLens } from "../../kit/character/lying";
import type { Style3 } from "../../kit/character/build";
import { stance, seated, dl } from "./cuerpo";
import { CARP, ARCH, SCULPT, BAILIFF, JUDGE, PRISONERS, TWINS, MATTEO, PRIEST, NEIGH, FRIENDS, JAILER, type Who } from "./reparto";
import { view, F0POS } from "./camara";
import { filmF } from "./pistas";
import { THUMB, STAND, D_SCALE, HOOK, DOOR, GRILLE, NIGHT, DINER, DINE_Z, TABLE, PRISON, ROOM, BED, ALTANA, CART, CELL, ARCH_ALT, PLAN } from "./layout";
import WORDS from "./words_es.json";

export type Q4 = [number, number, number, number];
export type PropKind = "cup" | "lantern" | "coins" | "loaf" | "plane" | "paper" | "toolbox" | "crate" | "staff" | "orange" | "bowl";
export type Prop = { kind: PropKind; key: string; pos: V3; quat: Q4; scale?: number };
export type Actor = { key: string; who: Who; at: V3; pose: Pose3; cam: V3; S: number; hat?: { up?: number; tilt?: number }; lie?: { tip: number; slide: V3 }; style?: Partial<Style3> };
/** someone at a window: the film finds the window (side = facade normal x sign, near z, floor) and builds the actor with `atWindow` */
export type WinFolk = { key: string; who: Who; side: 1 | -1; z: number; floor: number; face: Face; wave?: number; paper?: number; talk?: boolean };
export type Fx = { chips: number; debt: { top: V3; dir: [number, number]; len: number } | null; powder: number; stoolLight: boolean };
export type Cast = { actors: Actor[]; props: Prop[]; windows: WinFolk[]; fx: Fx };

// ---------- small tools ----------
type P3 = V3;
const add = (a: P3, b: P3): P3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const lerp3 = (a: P3, b: P3, t: number): P3 => [mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t)];
const wrap = (a: number) => Math.atan2(Math.sin(a), Math.cos(a));
const hash = (s: string) => { let h = 7; for (const c of s) h = (h * 31 + c.charCodeAt(0)) % 9973; return h; };
const blinks = (key: string) => { const o = hash(key) % 50, out: number[] = []; for (let f = -60 + o; f < 1950; f += 64 + ((f * 7 + o) % 37)) out.push(f); return out; };
export const qY = (y: number, x = 0, z = 0): Q4 => { const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(x, y, z, "YXZ")); return [q.x, q.y, q.z, q.w]; };
const Q0: Q4 = [0, 0, 0, 1];
const sizeS = (who: Who) => D_SCALE * (who.style.size ?? 1);

class Ctx {
  S: number; az: number; camL: P3; constructor(public who: Who, public at: P3, public cam: P3) {
    this.S = sizeS(who); this.az = Math.atan2(cam[0] - at[0], cam[2] - at[2]); this.camL = this.L(cam); }
  L = (p: P3): P3 => [(p[0] - this.at[0]) / this.S, (p[1] - this.at[1]) / this.S, (p[2] - this.at[2]) / this.S];
  W = (p: P3): P3 => [this.at[0] + p[0] * this.S, this.at[1] + p[1] * this.S, this.at[2] + p[2] * this.S];
  face = (want: number, k: number) => this.az + wrap(want - this.az) * k;
  /** a point in front of the face, towards the lens (local D): side + is the viewer's right */
  nearFace = (side: number, up: number, out: number): P3 => { const c = this.camL, l = Math.hypot(c[0], c[2]) || 1, d = [c[0] / l, c[2] / l]; return [d[0] * out + d[1] * side, up, d[1] * out - d[0] * side]; };
}
const live = (face: Face, f: number, key: string): Face => ({ ...face, blink: Math.max(face.blink ?? 0, blinkAt(f, blinks(key))) });
const breathe = (f: number, key: string) => 0.018 * Math.sin(f * 0.11 + hash(key));
const words: Word[] = (WORDS as { w: string; a: number; b: number }[]).map((w) => ({ t: w.w.replace(/[^\p{L}]/gu, ""), f0: Math.round(w.a * 30), f1: Math.round(w.b * 30) }));
const lineOf = (f0: number, f1: number) => words.filter((w) => w.f0 >= f0 && w.f0 < f1);
const talking = (face: Face, f: number, a: number, b: number): Face => { if (f < a || f >= b) return face; const t = talk(f, lineOf(a, b)); return t.talking ? { ...face, mouth: "talk", talk: t.mouth } : face; };
/** a point by its bearing from a fixed lens (the approved stills' marks) */
const frameAt = (p: [number, number], lens: P3) => { const cx = lens[0] - p[0], cz = lens[2] - p[1], l = Math.hypot(cx, cz), c = [cx / l, cz / l], s = [c[1], -c[0]];
  return (h: number, side: number, front: number): P3 => [p[0] + s[0] * side + c[0] * front, h, p[1] + s[1] * side + c[1] * front]; };
/** blend two poses (positions only) */
const blend = (a: Pose3, b: Pose3, t: number): Pose3 => t <= 0 ? a : t >= 1 ? b : ({ ...b, hips: lerp3(a.hips, b.hips, t), turn: a.turn + wrap(b.turn - a.turn) * t,
  footR: { ...b.footR, p: lerp3(a.footR.p, b.footR.p, t) }, footL: { ...b.footL, p: lerp3(a.footL.p, b.footL.p, t) }, handR: lerp3(a.handR, b.handR, t), handL: lerp3(a.handL, b.handL, t) });

/** a's pose expressed round b's `at` (same scale) */
const rebase = (a: Actor, b: Actor): Pose3 => { const d = [0, 1, 2].map((i) => (a.at[i] - b.at[i]) / b.S), m = (p: V3): V3 => [p[0] + d[0], p[1] + d[1], p[2] + d[2]];
  return { ...a.pose, hips: m(a.pose.hips), footR: { ...a.pose.footR, p: m(a.pose.footR.p) }, footL: { ...a.pose.footL, p: m(a.pose.footL.p) }, handR: m(a.pose.handR), handL: m(a.pose.handL) }; };
/** from a walk into a resting pose: the walk's last frame blended into the rest over [t0, t0 + n] */
const settle = (w: (f: number) => Actor, rest: Actor, f: number, t0: number, n = 8): Actor => {
  const k = ramp(f, t0, t0 + n); if (k <= 0) return w(f);
  const last = w(Math.min(f, t0)); return { ...rest, pose: blend({ ...rebase(last, rest), face: rest.pose.face }, rest.pose, k) }; };

// ---------- faces ----------
const PUZZLED: Face = { eyes: "O", eyesY: -0.09, mouth: "wavy", brows: { ang: 0.26, height: 0.08 } };
const SLY: Face = { eyes: "moon", lid: 0.4, mouth: "smirk", mouthTilt: 0.16, brows: { ang: -0.14, height: 0.03 }, eyesY: -0.04 };
const LAUGH: Face = { eyes: "arc", mouth: "laugh", mouthOpen: 0.9, brows: { ang: 0.16, height: 0.07 }, eyesY: 0.02 };
const PROUD: Face = { eyes: "arc", mouth: "smile", brows: { ang: 0.1, height: 0.04 }, eyesY: 0.02 };
const NARROW: Face = { eyes: "moon", lid: 0.62, mouth: "line", brows: { ang: -0.26, height: -0.02 }, eyesY: 0.0 };
const PLAIN: Face = { eyes: "O", mouth: "line", brows: { ang: 0.06, height: 0.02 }, eyesY: 0.02 };
const SHOCK: Face = { eyes: "O", mouth: "o", mouthOpen: 0.85, brows: { ang: 0.26, height: 0.12 }, eyesY: 0.0 };
const CORDIAL: Face = { eyes: "arc", mouth: "smile", brows: { ang: 0.12, height: 0.05 }, eyesY: 0.02 };
const ANGRY: Face = { eyes: "moon", lid: 0.5, mouth: "teeth", brows: { ang: -0.32, height: -0.03 }, eyesY: 0.0 };
const STERN: Face = { eyes: "moon", lid: 0.42, mouth: "line", brows: { ang: -0.2, height: -0.01 }, eyesY: -0.03 };
const GAPE: Face = { eyes: "O", mouth: "o", mouthOpen: 0.6, brows: { ang: 0.22, height: 0.09 }, eyesY: 0.06 };
const SAD: Face = { eyes: "O", eyesY: -0.07, mouth: "wavy", brows: { ang: 0.34, height: 0 } };
const SOLEMN: Face = { eyes: "moon", lid: 0.4, mouth: "line", brows: { ang: 0.12, height: 0.03 } };
const CHEER: Face = { eyes: "arc", mouth: "laugh", mouthOpen: 0.6, eyesY: 0.02 };
const SQUASH: Face = { eyes: "line", mouth: "wavy", brows: { ang: 0.3, height: 0.08 }, eyesY: 0.02 };
const TWIN: Face = { eyes: "arc", mouth: "smile", eyesY: 0.02, brows: { ang: 0.12, height: 0.04 } };
const SCOLD: Face = { eyes: "moon", lid: 0.45, mouth: "o", mouthOpen: 0.4, brows: { ang: -0.24, height: 0 }, eyesY: 0.0 };
const ASHAMED: Face = { eyes: "moon", lid: 0.62, mouth: "wavy", brows: { ang: 0.28, height: 0.06 }, eyesY: 0.1 };
const PLEAD: Face = { eyes: "O", mouth: "o", mouthOpen: 0.3, brows: { ang: 0.34, height: 0.1 }, eyesY: -0.02 };
const LOOKP: Face = { eyes: "big", look: [0, -0.9], eyesY: -0.1, mouth: "wavy", brows: { ang: 0.28, height: 0.08 } };
const DOUBT: Face = { eyes: "O", eyesY: -0.12, mouth: "line", brows: { ang: 0.3, height: 0.06 } };
const WINK: Face = { eyes: "arc", mouth: "smirk", mouthTilt: 0.2, brows: { ang: -0.14, height: 0.04 }, eyesY: -0.02 };
const DROWSY: Face = { eyes: "line", mouth: "wavy", brows: { ang: 0.1, height: 0.02 }, eyesY: 0.04 };
const SLEEP: Face = { eyes: "line", mouth: "o", mouthOpen: 0.25, brows: { ang: 0.05, height: 0 }, eyesY: 0.02 };
const BLEARY: Face = { eyes: "moon", lid: 0.55, mouth: "wavy", brows: { ang: 0.1, height: 0.02 }, eyesY: 0.02 };
const SERENE: Face = { eyes: "line", mouth: "smile", brows: { ang: 0.12, height: 0.04 }, eyesY: -0.02 };
const CANDID: Face = { eyes: "O", mouth: "smile", brows: { ang: 0.14, height: 0.05 }, eyesY: 0.02 };
const DIZZY: Face = { eyes: "ring", mouth: "wavy", brows: { ang: 0.28, height: 0.08 }, eyesY: 0.0 };
const BUSY: Face = { eyes: "moon", lid: 0.3, mouth: "line", brows: { ang: 0.1, height: 0.02 }, eyesY: 0.1 };
const SAINT: Face = { eyes: "arc", mouth: "line", brows: { ang: 0.22, height: 0.08 }, eyesY: 0.0 };
const STARE: Face = { eyes: "O", mouth: "line", brows: { ang: 0.08, height: 0.03 }, eyesY: 0.0 };
const GIVEUP: Face = { eyes: "line", mouth: "wavy", brows: { ang: 0.3, height: 0.06 }, eyesY: 0.06 };
const BLUSH = "#f4a08a";

// ---------- bodies ----------
type SO = { off?: number; turn?: number; face?: Face; look?: number; tilt?: number; dy?: number; dx?: number; weight?: 1 | -1; lean?: [number, number]; drop?: number;
  hR?: V3; hL?: V3; hRA?: V3; hLA?: V3; hRW?: P3; hLW?: P3; eR?: V3; eL?: V3; hat?: Actor["hat"]; style?: Partial<Style3>; S?: number };
/** someone standing at (x, z) on a floor at y */
function stand(key: string, who: Who, x: number, z: number, y: number, f: number, cam: P3, o: SO = {}): Actor {
  const at: P3 = [x, y, z], c = new Ctx(who, at, cam); if (o.S) { c.S = o.S; c.camL = c.L(cam); }
  const turn = o.turn ?? c.az + (o.off ?? 0), b = breathe(f, key);
  const pose = stance({ at: [0, 0], turn, weight: o.weight ?? (hash(key) % 2 ? 1 : -1), open: 0.05, lean: o.lean, drop: (o.drop ?? 0) + b * 0.4,
    head: { turn: c.az + (o.look ?? 0.08), tilt: o.tilt ?? 0.03, dy: o.dy, dx: o.dx },
    handR: o.hR ?? [0.5, 0.35 + b, 0.15], handL: o.hL ?? [-0.5, 0.35 + b, 0.15], handRAt: o.hRA ?? (o.hRW && c.L(o.hRW)), handLAt: o.hLA ?? (o.hLW && c.L(o.hLW)),
    elbowR: o.eR, elbowL: o.eL, face: live(o.face ?? who.face, f, key) });
  return { key, who, at, pose, cam, S: c.S, hat: o.hat, style: o.style };
}
/** seated on a seat at height `seat` metres, facing `heading` (mixed towards the lens by k) */
function sit(key: string, who: Who, x: number, z: number, seat: number, f: number, cam: P3, o: SO & { heading: number; k?: number; floor?: number }): Actor {
  const at: P3 = [x, o.floor ?? 0, z], c = new Ctx(who, at, cam), turn = o.turn ?? c.face(o.heading, o.k ?? 0.55), b = breathe(f, key);
  const pose = seated({ turn, seat: seat / c.S, lean: o.lean, head: { turn: c.az + (o.look ?? 0.06), tilt: o.tilt ?? 0.04, dy: o.dy, dx: o.dx },
    handR: o.hR ?? [0.42, 0.25 + b, 0.45], handL: o.hL ?? [-0.42, 0.25 + b, 0.45], handRAt: o.hRA ?? (o.hRW && c.L(o.hRW)), handLAt: o.hLA ?? (o.hLW && c.L(o.hLW)), elbowR: o.eR, elbowL: o.eL, bob: b * 0.3,
    face: live(o.face ?? who.face, f, key) });
  return { key, who, at, pose, cam, S: c.S, hat: o.hat, style: o.style };
}
/** walking a step plan (world metres) on a floor at y */
function walker(key: string, who: Who, pl: StepPlan, f: number, cam: P3, y: number, o: { face?: Face; hR?: V3; hL?: V3; hRW?: P3; hLW?: P3; look?: number; swing?: number; tip?: number; hat?: Actor["hat"]; S?: number; style?: Partial<Style3> } = {}): Actor {
  const w = stepWalk(pl, f), at: P3 = [w.hips[0], y, w.hips[2]], c = new Ctx(who, at, cam); if (o.S) { c.S = o.S; c.camL = c.L(cam); }
  const S = c.S, turn = c.face(pl.heading, 0.55), sw = o.swing ?? 0.15, tip = (o.tip ?? 0) * Math.abs(Math.sin(w.phi)) * w.env;
  const pose: Pose3 = { hips: c.L([w.hips[0], y + (w.hips[1] + tip) * S, w.hips[2]]), turn, head: { turn: c.az + (o.look ?? 0.1) },
    footR: { ...w.footR, p: c.L([w.footR.p[0], y + w.footR.p[1] * S, w.footR.p[2]]) }, footL: { ...w.footL, p: c.L([w.footL.p[0], y + w.footL.p[1] * S, w.footL.p[2]]) },
    handR: [0, 0, 0], handL: [0, 0, 0], face: live(o.face ?? who.face, f, key) };
  pose.handR = o.hRW ? c.L(o.hRW) : o.hR ? add(pose.hips, dl(turn, ...o.hR)) : add(pose.hips, dl(turn, 0.55, 0.32, sw * w.forwardR));
  pose.handL = o.hLW ? c.L(o.hLW) : o.hL ? add(pose.hips, dl(turn, ...o.hL)) : add(pose.hips, dl(turn, -0.55, 0.32, -sw * w.forwardR));
  return { key, who, at, pose, cam, S, hat: o.hat, style: o.style };
}
const plan = (f0: number, from: [number, number], to: [number, number], steps: number, extra: Partial<StepPlan> = {}): StepPlan => {
  const dx = to[0] - from[0], dz = to[1] - from[1], d = Math.hypot(dx, dz), close = 0.14;
  return { f0, origin: from, heading: Math.atan2(dx, dz), L: (d - close) / Math.max(1, steps - 1), width: 0.1, steps, height: 1.21, drop: 0.045, close, ...extra }; };
const walkEnd = (pl: StepPlan) => pl.f0 + pl.steps * 10.6;
/** world point of a hand given as an offset from the hips */
const handW = (a: Actor, side: "R" | "L"): P3 => { const h = side === "R" ? a.pose.handR : a.pose.handL; return [a.at[0] + h[0] * a.S, a.at[1] + h[1] * a.S, a.at[2] + h[2] * a.S]; };
const prop = (props: Prop[], kind: PropKind, key: string, pos: P3, quat: Q4 = Q0, scale = 1) => props.push({ kind, key, pos, quat, scale });
/** yaw that turns a prop's +z face to the lens */
const faceYaw = (p: P3, cam: P3) => Math.atan2(cam[0] - p[0], cam[2] - p[2]);
/** a cart's local point to world */
export const cartW = (lx: number, ly: number, lz: number): P3 => { const c = Math.cos(CART.ry), s = Math.sin(CART.ry); return [CART.x + lx * c + lz * s, ly, CART.z - lx * s + lz * c]; };

// ---------- the hook (f0, the approved still 9100, and the end of row 18) ----------
const H0 = frameAt(HOOK.carp, F0POS), HA = frameAt(HOOK.arch, F0POS);
const TO_CARP = (() => { const dx = HOOK.carp[0] - HOOK.arch[0], dz = HOOK.carp[1] - HOOK.arch[1], l = Math.hypot(dx, dz); return [dx / l, dz / l]; })();
function hookCarp(f: number, cam: P3, o: { face?: Face; lift?: number; blush?: number; palms?: number } = {}): Actor {
  const pa = o.palms ?? 0;
  const c = new Ctx(CARP, [HOOK.carp[0], 0, HOOK.carp[1]], cam), turn = Math.atan2(F0POS[0] - HOOK.carp[0], F0POS[2] - HOOK.carp[1]) - 0.25, flip = 0.02 * Math.sin(f * 0.25) * ramp(f, 60, 70) * (1 - ramp(f, 76, 84));
  const a = stand("carp", CARP, HOOK.carp[0], HOOK.carp[1], 0, f, cam, { turn, tilt: -0.27, look: 0.1, weight: 1, face: o.face ?? PUZZLED,
    hRA: c.L(lerp3(H0(1.02 + flip + (o.lift ?? 0), -0.16, 0.36), H0(1.17 + flip, -0.11, 0.62), pa)), hLA: c.L(lerp3(H0(1.02 - flip + (o.lift ?? 0), 0.16, 0.36), H0(1.17 - flip, 0.11, 0.62), pa)), eR: dl(turn, 1, -0.6, 0), eL: dl(turn, -1, -0.6, 0),
    style: o.blush ? { skin: "#" + new THREE.Color(CARP.style.skin).lerp(new THREE.Color(BLUSH), o.blush).getHexString() } : undefined });
  return a;
}
function hookArch(f: number, cam: P3, o: { face?: Face; talk?: boolean; tip?: number } = {}): Actor {
  const tp = o.tip ?? 0;
  const c = new Ctx(ARCH, [HOOK.arch[0], 0, HOOK.arch[1]], cam), turn = Math.atan2(F0POS[0] - HOOK.arch[0], F0POS[2] - HOOK.arch[1]) + 0.35;
  let face = o.face ?? ARCH.face; face = { ...face, ...SLY }; if (o.talk) face = talking(face, f, 0, 80);
  return stand("arch", ARCH, HOOK.arch[0], HOOK.arch[1], 0, f, cam, { turn, look: 0.1, weight: 1, lean: [TO_CARP[0] * 0.1, TO_CARP[1] * 0.1], face,
    dy: 0.07 * tp, hRA: c.L(add(HA(1.02 + 0.006 * Math.sin(f * 0.7), -0.44, 0.12), [0, 0, 0])), eR: dl(turn, 0.9, -0.6, 0.3), hL: tp > 0 ? lerp3([-0.5, 0.3, 0.2], c.nearFace(-0.5, 2.05, 0.35), tp) : [-0.5, 0.3, 0.2] });
}

// ---------- window folk ----------
/** build a person in a window: standing on the floor behind the sill, the wall hides the rest */
export function atWindow(w: WinFolk, sill: P3, n: P3, f: number, camIn: P3): Actor {
  const S = sizeS(w.who), at: P3 = [sill[0] - n[0] * 0.22, sill[1] - 0.68, sill[2] - n[2] * 0.22], c = new Ctx(w.who, at, camIn);
  const wave = w.wave ?? 0, pap = w.paper ?? 0;
  let face = live(w.face, f, w.key); if (w.talk) face = talking(face, f, f - 12, f + 12);
  const hR: V3 = wave > 0 ? c.nearFace(-0.75, 2.35 + 0.15 * Math.sin(f * 0.6), 0.4) : [0.45, 1.3, 0.35];
  const hL: V3 = pap > 0 ? c.nearFace(1.0, mix(1.7, 2.05, pap), 0.5) : [-0.45, 1.3, 0.35];
  const pose = stance({ at: [0, 0], turn: c.az, weight: 1, head: { turn: c.az + 0.06, tilt: 0.04 }, handR: [0.45, 1.3, 0.35], handL: [-0.45, 1.3, 0.35],
    handRAt: wave > 0 ? hR : undefined, handLAt: pap > 0 ? hL : undefined, face });
  if (wave <= 0) pose.handR = add(pose.hips, dl(pose.turn, 0.45, 0.9, 0.4)); if (pap <= 0) pose.handL = add(pose.hips, dl(pose.turn, -0.45, 0.9, 0.4));
  void S; return { key: w.key, who: w.who, at, pose, cam: camIn, S: c.S };
}

// ================= the cast at frame f =================
export function cast(fIn: number): Cast {
  const f = filmF(fIn), v = view(fIn), cam: P3 = [v[0], v[1], v[2]], A: Actor[] = [], props: Prop[] = [], win: WinFolk[] = [];
  const fx: Fx = { chips: -1, debt: null, powder: 0, stoolLight: false };
  const out = (): Cast => ({ actors: A, props, windows: win, fx });
  const cartLoad = (crate: boolean, box: boolean) => { if (box) prop(props, "toolbox", "tb", cartW(-0.3, 1.2, -0.15), qY(CART.ry + 0.3));
    if (crate) { const p = cartW(0.12, 1.23 + 0.21, -0.62); prop(props, "crate", "crate", p, qY(faceYaw(p, F0POS))); } };
  if (fIn === THUMB) { // the thumbnail: «¿yo soy Mateo?»: hands on his cheeks, spiral eyes; two neighbours point at him; the architect smirks behind
    const [cx, cz] = HOOK.carp, d = [0.68, 0.74], s = [0.74, -0.68], tf = 200, head: P3 = [cx, 1.45, cz];
    const cc = new Ctx(CARP, [cx, 0, cz], cam);
    A.push(stand("carp", CARP, cx, cz, 0, tf, cam, { face: DIZZY, tilt: 0.06, hRA: cc.nearFace(-0.8, 2.85, 0.35), hLA: cc.nearFace(0.8, 2.85, 0.35), eR: [0.9, -0.5, 0.3], eL: [-0.9, -0.5, 0.3] }));
    A.push(hookArch(tf, cam, { face: { ...ARCH.face, mouth: "smirk" }, tip: 0 }));
    const pointers: [Who, number, number][] = [[SCULPT, cx + 0.3 * d[0] - 0.78 * s[0], cz + 0.3 * d[1] - 0.78 * s[1]], [NEIGH[0], cx - 1.5 * d[0] + 1.3 * s[0], cz - 1.5 * d[1] + 1.3 * s[1]]];
    pointers.forEach(([w, x, z], i) => { const to = [head[0] - x, head[2] - z], l = Math.hypot(to[0], to[1]), tip: P3 = [x + 0.7 * to[0] / l, 1.5, z + 0.7 * to[1] / l];
      const o: SO = { face: { eyes: i ? "O" : "moon", mouth: "o", mouthOpen: 0.55, brows: { ang: -0.1, height: 0.04 } }, tilt: 0.05 * (i ? -1 : 1) };
      if (i === 0) o.hLW = tip; else o.hRW = tip;
      A.push(stand(w.id, w, x, z, 0, tf, cam, o)); });
    cartLoad(true, true);
    return out();
  }

  // ---------- A · the hook (0 … 84): he looks at his palms, the architect whispers; the cart half loaded behind
  if (f < 85) {
    const k = ramp(f, 64, 72) * (1 - ramp(f, 80, 84));
    const pa = ramp(f, 16, 26) * (1 - ramp(f, 78, 84)), tp = ramp(f, 6, 14) * (1 - ramp(f, 78, 84));
    A.push(hookCarp(f, cam, { palms: pa, face: k > 0.5 ? { ...PUZZLED, brows: { ang: 0.3, height: 0.12 }, mouth: "o", mouthOpen: 0.35 } : pa > 0.5 ? LOOKP : PUZZLED }));
    A.push(hookArch(f, cam, { talk: true, tip: tp }));
    cartLoad(true, true);
    return out();
  }
  // ---------- B · the shop (85 … 163): he laughs with his belly, slaps the bench (113), thumbs his chest (152)
  if (f < 164) {
    const at: [number, number] = [20.5, -7.0], c = new Ctx(CARP, [at[0], 0, at[1]], cam), turn = c.face(-Math.PI / 2, 0.5);
    const laugh = ramp(f, 95, 102) * (1 - ramp(f, 140, 146)), shake = 0.05 * laugh * Math.sin(f * 1.3), up = ramp(f, 103, 110) * (1 - ramp(f, 111, 113)), hit = f >= 113 && f < 140;
    const restR: P3 = [19.92, 0.9, -6.65], restL: P3 = [19.92, 0.9, -7.35];
    const hRW: P3 = hit ? [19.9, 0.9 + 0.02 * Math.max(0, 1 - (f - 113) / 3), -6.7] : lerp3(restR, [19.95, 1.55, -6.55], up);
    const thumb = ramp(f, 144, 151) * (1 - ramp(f, 160, 164));
    const a = stand("carp", CARP, at[0], at[1], 0, f, cam, { turn, dy: shake, tilt: 0.03 - 0.12 * laugh, face: thumb > 0.3 ? PROUD : laugh > 0.3 ? LAUGH : CARP.face, lean: [-0.06 * laugh, 0],
      hRW: thumb > 0 ? undefined : hRW, hR: thumb > 0 ? lerp3([0.45, 0.6, 0.6], [0.18, 0.95, 0.5], thumb) : undefined, hLW: restL, eR: dl(turn, 1, -0.4, 0) });
    if (thumb > 0) { a.pose.handR = lerp3(c.L(restR), add(a.pose.hips, dl(a.pose.turn, 0.16, 0.92, 0.5)), thumb); }
    A.push(a); fx.chips = f >= 113 && f < 150 ? f - 113 : -1;
    return out();
  }
  // ---------- C · the loggia at dusk (164 … 272): the friends toast (197); the architect stares at the empty stool, narrows his eyes (259), drums his fingers
  if (f < 273) {
    const seatH = 0.51, toast = ramp(f, 186, 196) * (1 - ramp(f, 214, 224)), clink = 0.03 * Math.sin(f * 0.5);
    [[SCULPT, DINER.sculpt, 0.4], [FRIENDS[0], DINER.f0, 0.15], [FRIENDS[1], DINER.f1, -0.2]].forEach(([who, x, off], i) => {
      const w = who as Who, X = x as number, cup: P3 = lerp3([X + 0.22, TABLE.h + 0.12, TABLE.z + 0.1], [X + 0.18 * (i === 2 ? -1 : 1), 1.36 + clink, DINE_Z - 0.42], toast);
      const a = sit(w.id, w, X, DINE_Z, seatH, f, cam, { heading: Math.PI, k: 0.5, off: off as number, face: talking(toast > 0.3 ? CHEER : { ...w.face, mouth: "smile" }, f, 164 + 30 * i, 186), hRW: cup });
      A.push(a); prop(props, "cup", "cup" + i, add(cup, [0, -0.06, 0])); });
    const look = ramp(f, 236, 250), drum = f > 244 ? 0.014 * Math.abs(Math.sin(f * 1.1)) : 0;
    const arch = sit("arch", ARCH, DINER.arch, DINE_Z, seatH, f, cam, { heading: Math.PI, k: 0.45, face: f > 255 ? NARROW : look > 0.5 ? { ...SLY, mouth: "line" } : ARCH.face,
      look: -0.25 * look, hLW: [DINER.arch - 0.18, TABLE.h + 0.035 + drum, TABLE.z - 0.12], hRW: [DINER.arch + 0.25, TABLE.h + 0.04, TABLE.z - 0.05] });
    A.push(arch); prop(props, "cup", "cup3", [DINER.arch + 0.33, TABLE.h + 0.02, TABLE.z - 0.1]); prop(props, "cup", "cupE", [DINER.stool, TABLE.h + 0.02, TABLE.z - 0.28]);
    fx.stoolLight = true;
    return out();
  }
  // ---------- D · the door at night (273 … 395): he knocks (292); his own voice answers from inside (342-385); «Vete, Mateo» (377): he jumps back
  if (f < 396) {
    const pk = plan(318, [DOOR.x - 0.28, DOOR.z + 0.62], [16.42, 25.98], 5, { heading: Math.PI });
    const knock = f >= 284 && f < 302 ? Math.max(0, Math.sin(((f - 284) / 3) * Math.PI)) : 0; // three knocks: 285.5, 291.5, 297.5
    const jump = ramp(f, 377, 382), back = ramp(f, 377, 386);
    if (f < 318) { const c = new Ctx(CARP, [DOOR.x - 0.28, 0, DOOR.z + 0.62], cam);
      A.push(stand("carp", CARP, DOOR.x - 0.28, DOOR.z + 0.62, 0, f, cam, { off: 0.5, face: f > 300 ? { ...PLAIN, brows: { ang: 0.2, height: 0.05 } } : { eyes: "O", mouth: "o", brows: { ang: 0.12, height: 0.05 } }, tilt: f > 302 ? 0.12 : 0.03,
        hRW: [DOOR.x + 0.05 - 0.16 * (1 - knock), 1.5, DOOR.z + 0.2], eR: [0.8, -0.8, 0.2], hL: [-0.55, 0.35, 0.2] })); void c; }
    else if (f < 377) A.push(walker("carp", CARP, pk, f, cam, 0, { face: f > 345 ? GAPE : PLAIN, look: 0.1 }));
    else { const x = mix(16.42, 16.02, back), z = mix(25.98, 26.3, back);
      A.push(stand("carp", CARP, x, z, 0, f, cam, { off: 0.3, face: SHOCK, dy: 0.18 * Math.sin(Math.PI * jump), hR: [0.75, 1.7, 0.3], hL: [-0.75, 1.75, 0.3], tilt: -0.08 })); }
    // the architect inside, on a stool behind the bars: a hand at his mouth, then he speaks
    const ax = GRILLE.z, ac = new Ctx(ARCH, [DOOR.x + 0.62, 0.8, ax], cam), cup = ramp(f, 330, 338);
    A.push(stand("arch", ARCH, DOOR.x + 0.62, ax, 0.8, f, cam, { off: 0, face: talking({ ...SLY, mouth: "smirk" }, f, 342, 392), look: 0.05,
      hRA: cup > 0 ? lerp3([0.5, 0.9, 0.3], ac.nearFace(0.32, 2.38, 0.75), cup) : undefined, hL: [-0.45, 0.5, 0.25] }));
    return out();
  }
  // ---------- E · the square at night (396 … 596): the sculptor doffs his cap «Buenas noches, Mateo» (441-469); he stamps (503); the bailiff, the scroll of debts (544-596)
  if (f < 597) {
    const C0: [number, number] = NIGHT.carp, sp = plan(388, [-0.7, -7.53], [0.9, -8.8], 6), sp2 = plan(490, [0.9, -8.8], [-0.55, -11.3], 6);
    // the carpenter
    if (f < 487) { const back = ramp(f, 470, 478);
      A.push(stand("carp", CARP, C0[0], C0[1], 0, f, cam, { off: mix(0.2, 1.4, back), look: 0.1, face: back > 0.5 ? { ...PUZZLED, eyesY: 0 } : f > 455 ? GAPE : PLAIN,
        hR: f < 440 ? lerp3([0.5, 0.35, 0.15], [0.42, 2.35, 0.55], ramp(f, 410, 420) * (1 - ramp(f, 432, 440))) : [0.5, 0.35, 0.15] })); }
    else { const fury = ramp(f, 497, 503) * (1 - ramp(f, 538, 546)), st = Math.sin(f * 0.45), touch = ramp(f, 540, 546);
      A.push(stand("carp", CARP, C0[0], C0[1], 0, f, cam, { off: 0.15, dy: 0.06 * fury * Math.abs(st), face: touch > 0.5 ? (f > 566 ? GAPE : SHOCK) : fury > 0.2 ? talking(ANGRY, f, 497, 531) : PLAIN,
        hR: fury > 0 ? lerp3([0.5, 0.35, 0.15], [0.85, 1.95 + 0.35 * st, 0.3], fury) : [0.5, 0.35, 0.15], hL: fury > 0 ? lerp3([-0.5, 0.35, 0.15], [-0.85, 1.95 - 0.35 * st, 0.3], fury) : [-0.5, 0.35, 0.15],
        lean: [0, 0], weight: st > 0 ? 1 : -1 })); }
    // the sculptor with his lantern
    if (f < 560) { const doff = ramp(f, 441, 450) * (1 - ramp(f, 472, 480)), walking = f < walkEnd(sp) || f >= 490;
      let a: Actor;
      if (walking) a = walker("sculpt", SCULPT, f < 490 ? sp : sp2, f, cam, 0, { face: CORDIAL, hL: [-0.45, 0.7, 0.35] });
      else { const sc = new Ctx(SCULPT, [0.9, 0, -8.8], cam);
        a = stand("sculpt", SCULPT, 0.9, -8.8, 0, f, cam, { off: 0.3, face: talking(CORDIAL, f, 455, 476), hL: [-0.45, 0.7, 0.35], hRA: doff > 0 ? lerp3([0.5, 0.35, 0.15], sc.nearFace(0.05, 3.25, 0.12), doff) : undefined, hat: { up: 0.55 * doff, tilt: -0.35 * doff } }); }
      A.push(a); const lh = handW(a, "L"); prop(props, "lantern", "lantern", add(lh, [0, -0.15, 0])); }
    // the bailiff: in from the right, the staff on the shoulder (544), the scroll unrolled to the ground and on (574)
    if (f >= 508) { const bp = plan(508, [3.9, -11.0], [2.45, -9.95], 4), here = f >= walkEnd(bp);
      const bc = new Ctx(BAILIFF, [2.45, 0, -9.95], cam), unroll = ramp(f, 556, 566);
      let a: Actor;
      if (!here) a = walker("bailiff", BAILIFF, bp, f, cam, 0, { face: STERN, hR: [0.35, 0.95, 0.5] });
      else { const tap = ramp(f, 540, 545) * (1 - ramp(f, 552, 558));
        a = stand("bailiff", BAILIFF, 2.45, -9.95, 0, f, cam, { off: -0.55, face: f > 568 ? talking(STERN, f, 559, 596) : STERN,
          hRA: unroll > 0 ? lerp3(bc.L([2.2, 1.05, -9.6]), bc.nearFace(-0.12, 1.7, 0.75), unroll) : bc.L(lerp3([2.62, 1.0, -9.6], [2.25, 1.15, -9.45], tap)),
          hLA: unroll > 0 ? bc.nearFace(0.25, 1.7, 0.75) : undefined }); }
      A.push(a);
      if (f < 556) { const h = handW(a, "R"), tip: P3 = f >= 540 && f < 556 ? lerp3([2.5, 0.05, -9.7], [C0[0] + 0.28, 1.32, C0[1] + 0.15], ramp(f, 540, 545) * (1 - ramp(f, 550, 556))) : [h[0] + 0.05, 0.02, h[2] + 0.1];
        const d = new THREE.Vector3(tip[0] - h[0], tip[1] - h[1], tip[2] - h[2]), len = d.length(); d.normalize();
        const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d);
        prop(props, "staff", "staff", add(h, [-d.x * 0.35, -d.y * 0.35, -d.z * 0.35]), [q.x, q.y, q.z, q.w], (len + 0.35) / 1.62); }
      if (unroll > 0) { const top = bc.W(bc.nearFace(0.06, 1.72, 0.82)), c2 = [cam[0] - top[0], cam[2] - top[2]], l = Math.hypot(c2[0], c2[1]);
        const a0 = Math.atan2(c2[0], c2[1]) + 0.55; fx.debt = { top, dir: [Math.sin(a0), Math.cos(a0)], len: (top[1] + 0.05) * unroll + 1.9 * ramp(f, 566, 596) }; }
    }
    return out();
  }
  // ---------- F · the cell (597 … 708): four prisoners raise their bowls «¡Mateo!» (626); the jailed judge, a hand on his shoulder, swears (664)
  if (f < 709) {
    const L9: P3 = [62.0, 1.95, 2.75], ring = (az: number, d: number): [number, number] => [62 + d * Math.sin(az * Math.PI / 180), 2.75 + d * Math.cos(az * Math.PI / 180)];
    const PR = [ring(213, 5.0), ring(221, 5.0), ring(208, 6.6), ring(217, 6.6)], BOWL = [-0.46, 0.46, 0.46, 0], JM = ring(187.5, 3.3), CM = ring(198, 3.1), C9 = frameAt(CM, L9);
    const raise = ramp(f, 618, 626);
    PRISONERS.forEach((p, i) => { const F = frameAt(PR[i], L9), side = BOWL[i], c = new Ctx(p, [PR[i][0], 0, PR[i][1]], cam), hop = 0.04 * Math.sin(Math.PI * ramp(f, 624 + i, 634 + i));
      const bowl = side ? lerp3(F(0.92 * (p.style.size ?? 1), side * 0.7, 0.22), F(1.8 * (p.style.size ?? 1), side * 0.9, 0.3), raise) : undefined;
      const face: Face = raise > 0.4 ? talking({ eyes: i % 2 ? "arc" : "O", mouth: "laugh", mouthOpen: 0.6 }, f, 626, 646) : { eyes: "O", mouth: "smile", eyesY: 0.02 };
      const hand = bowl ? c.L(add(bowl, [0, -0.05, 0])) : undefined;
      A.push(stand(p.id, p, PR[i][0], PR[i][1], 0, f, cam, { off: 0.1 * (i - 1.5), dy: hop, face, hRA: side < 0 ? hand : undefined, hLA: side > 0 ? hand : undefined,
        hR: [0.5, 0.35, 0.2], hL: [-0.5, 0.35, 0.2] }));
      if (bowl) prop(props, "bowl", "bowl" + i, add(bowl, [0, 0.08, 0]), Q0, 2.0); });
    const jc = new Ctx(JUDGE, [JM[0], 0, JM[1]], cam), shoulder = ramp(f, 640, 650), oath = ramp(f, 655, 664), turn = jc.az - 0.2;
    A.push(stand("judge", JUDGE, JM[0], JM[1], 0, f, cam, { turn, face: talking(oath > 0.5 ? SOLEMN : JUDGE.face, f, 664, 700),
      hL: lerp3([-0.5, 0.35, 0.15], [-1.0, 1.95, 0.3], oath), eL: dl(turn, -1, -0.5, 0), hRA: shoulder > 0 ? lerp3([0.5, 0.35, 0.2], jc.L(C9(1.22, 0.26, 0.06)), shoulder) : undefined, eR: dl(turn, 1, -0.3, 0.3) }));
    A.push(stand("carp", CARP, CM[0], CM[1], 0, f, cam, { off: 0.3, face: SAD, dy: -0.03 * ramp(f, 664, 680) }));
    return out();
  }
  // ---------- G · the prison door, a cold morning (709 … 853): the twins pay (754), hug him flat (785), scold him in step (823)
  if (f < 854) {
    const D0 = PRISON.door, cx = D0[0] + 0.05, cz = PRISON.front + 1.05;
    const hug = ramp(f, 772, 785) * (1 - ramp(f, 806, 814)), scold = ramp(f, 808, 816), squash = hug;
    const pay = ramp(f, 742, 752) * (1 - ramp(f, 758, 766));
    // the jailer: open palm, then the coins
    const jx = D0[0] - 1.05, jz = PRISON.front + 1.35, jc = new Ctx(JAILER, [jx, 0, jz], cam), palm: P3 = [jx - 0.33, 1.0, jz + 0.38];
    const ja = stand("jailer", JAILER, jx, jz, 0, f, cam, { off: 0.35, face: f > 756 ? { ...CORDIAL, eyes: "arc" } : JAILER.face, hRW: f < 790 ? palm : undefined, hR: [0.5, 0.6, 0.5] });
    A.push(ja); void jc;
    // the carpenter, out of the door
    A.push(stand("carp", CARP, cx, cz, 0, f, cam, { off: 0.1, face: squash > 0.3 ? SQUASH : scold > 0.3 ? ASHAMED : PUZZLED, dy: -0.05 * scold, tilt: 0.03 + 0.1 * scold,
      style: { width: mix(1.42, 0.78, squash) }, hR: [0.5 - 0.2 * squash, 0.35, 0.15], hL: [-0.5 + 0.2 * squash, 0.35, 0.15] }));
    TWINS.forEach((t, j) => { const s = j ? 1 : -1, x0 = j ? cx + 1.25 : cx - 1.95, z0 = cz + (j ? 0.55 : 0.95), xh = cx + s * 0.5, zh = cz + 0.22, xs = cx + s * 0.95, zs = cz + 0.45;
      const near = Math.max(hug, scold), x = scold > 0 ? mix(mix(x0, xh, hug), xs, scold) : mix(x0, xh, near), z = scold > 0 ? mix(mix(z0, zh, hug), zs, scold) : mix(z0, zh, near), c = new Ctx(t, [x, 0, z], cam);
      let hRA: V3 | undefined, hLA: V3 | undefined, hR: V3 = [0.5, 0.35, 0.15], hL: V3 = [-0.5, 0.35, 0.15];
      if (j === 0 && pay > 0) hLA = lerp3(c.L([x + 0.3, 0.95, z + 0.2]), c.L(add(palm, [0.02, 0.06, 0.02])), pay);
      if (hug > 0) { const shR = c.L([cx - s * 0.05, 1.25, cz + 0.25]); if (s < 0) hRA = lerp3(c.L([x + 0.3, 0.9, z + 0.2]), shR, hug); else hLA = lerp3(c.L([x - 0.3, 0.9, z + 0.2]), shR, hug); }
      const wag = 0.08 * Math.sin((f - 816) * 0.9);
      if (scold > 0) { if (s < 0) hRA = c.nearFace(-0.62, 2.2 + wag, 0.55); else hLA = c.nearFace(0.62, 2.2 + wag, 0.55); }
      A.push(stand(t.id, t, x, z, 0, f, cam, { off: -0.35 * s, face: scold > 0.3 ? talking(SCOLD, f, 816, 853) : TWIN, hR, hL, hRA, hLA, tilt: 0.04 - 0.05 * s * hug, dy: 0.03 * Math.sin(Math.PI * ramp(f, 776, 786)) })); });
    const coins: P3 = add(palm, [0, 0.04, 0]);
    if (f < 752) { const t0 = A.find((a) => a.key === "twin0")!; prop(props, "coins", "coins", add(handW(t0, "L"), [0, 0.06, 0]), Q0, 2.6); } else if (f < 790) prop(props, "coins", "coins", add(coins, [0, 0.03, 0]), Q0, 2.6);
    return out();
  }
  // ---------- H · Matteo's room (854 … 992): the priest begs (880, 892), the twins nod; silence, he looks at his palms (981)
  const [tx, tz] = ROOM.table, BZ = tz - 0.75, seatH = 0.49;
  if (f < 993) {
    const plead = ramp(f, 874, 882), palms = ramp(f, 958, 974), nod = f > 896 && f < 944 ? 0.04 * Math.max(0, Math.sin((f - 896) * 0.35)) : 0;
    const pc = new Ctx(PRIEST, [tx - 0.55, 0, BZ], cam);
    A.push(sit("priest", PRIEST, tx - 0.62, BZ, seatH, f, cam, { heading: Math.PI / 2, k: 0.55, face: plead > 0.4 ? talking(PLEAD, f, 880, 944) : PRIEST.face,
      hRA: plead > 0 ? pc.nearFace(0.12, 1.95, 0.7) : undefined, hLA: plead > 0 ? pc.nearFace(0.2, 1.88, 0.72) : undefined, dy: -0.02 * Math.sin(f * 0.2) * plead }));
    const cc = new Ctx(CARP, [tx + 0.45, 0, BZ], cam), turn = cc.az + 0.1;
    A.push(sit("carp", CARP, tx + 0.45, BZ, seatH, f, cam, { heading: 0, k: 0.8, turn, face: palms > 0.5 ? LOOKP : f > 944 ? { ...PLAIN, eyes: "O" } : PUZZLED, look: f < 944 ? -0.25 : 0.06,
      hRA: palms > 0 ? lerp3(cc.L([tx + 0.25, ROOM.tableH + 0.03, tz - 0.25]), cc.nearFace(-0.24, 1.95, 1.0), palms) : cc.L([tx + 0.25, ROOM.tableH + 0.03, tz - 0.25]),
      hLA: palms > 0 ? lerp3(cc.L([tx + 0.72, ROOM.tableH + 0.03, tz - 0.25]), cc.nearFace(0.24, 1.95, 1.0), palms) : cc.L([tx + 0.72, ROOM.tableH + 0.03, tz - 0.25]),
      eR: dl(turn, 1, -0.6, 0), eL: dl(turn, -1, -0.6, 0), tilt: 0.04 - 0.24 * palms }));
    TWINS.forEach((t, j) => A.push(stand(t.id, t, j ? tx + 1.35 : tx - 1.0, tz - (j ? 1.95 : 1.85), 0, f, cam, { off: j ? -0.4 : 0.4, face: f > 944 ? { ...TWIN, mouth: "line" } : TWIN, dy: -nod, hR: [0.35, 0.55, 0.4], hL: [-0.35, 0.55, 0.4] })));
    prop(props, "cup", "mycup", [tx + 0.72, ROOM.tableH + 0.005, tz - 0.12], Q0, 1.3);
    return out();
  }
  // ---------- I · the cup (993 … 1036): a twin sprinkles powder in it (1012-1028), he drinks, drops onto the table
  if (f < 1037) {
    const cupRest: P3 = [tx + 0.72, ROOM.tableH + 0.005, tz - 0.12], cc = new Ctx(CARP, [tx + 0.45, 0, BZ], cam), turn = cc.az + 0.1;
    const lift = ramp(f, 1017, 1025), drop = ramp(f, 1031, 1036);
    const mouth = cc.W(cc.nearFace(0.1, 2.05 - 0.4 * drop, 0.62)), cupAt = lerp3(cupRest, add(mouth, [0, -0.08, 0]), lift * (1 - drop * 0.6));
    A.push(sit("carp", CARP, tx + 0.45, BZ, seatH, f, cam, { heading: 0, k: 0.8, turn, face: drop > 0.3 ? DROWSY : lift > 0.5 ? { ...PLAIN, eyes: "line" } : PUZZLED,
      hLW: add(cupAt, [0.03, 0.04, 0]), hRA: cc.L([tx + 0.2, ROOM.tableH + 0.03, tz - 0.25]), lean: [0, -0.35 * drop], dy: -0.22 * drop, tilt: 0.04 + 0.3 * drop }));
    const tw = TWINS[1], twx = tx + 1.32, twz = tz - 0.15, pour = ramp(f, 994, 999) * (1 - ramp(f, 1013, 1018));
    const tc = new Ctx(tw, [twx, 0, twz], cam);
    A.push(stand(tw.id, tw, twx, twz, 0, f, cam, { off: -0.5, face: f > 1010 && f < 1026 ? WINK : TWIN, hRA: pour > 0 ? lerp3([0.45, 0.4, 0.2], tc.L(add(cupRest, [0.06, 0.3, 0])), pour) : undefined, hR: [0.45, 0.4, 0.2] }));
    fx.powder = f >= 999 && f < 1013 ? (f - 999) / 14 : 0;
    prop(props, "cup", "mycup", cupAt, Q0, 1.3);
    return out();
  }
  // ---------- J · the bed from above (1037 … 1118): he wakes (1045), his feet on the pillow (1081, 1100)
  if (f < 1119) {
    const at: P3 = [BED.x1 - 0.16, BED.top + 0.06, BED.z], c = new Ctx(CARP, at, cam), tip = Math.PI / 2, slide: V3 = [0, 0, 0];
    const eye = lyingLens(c.camL, [0, 0, 0], tip, slide), az = Math.atan2(eye[0], eye[2]);
    const wake = ramp(f, 1045, 1052), see = ramp(f, 1083, 1090), shock = ramp(f, 1098, 1104), b = breathe(f, "carp");
    const face = shock > 0.5 ? SHOCK : see > 0.5 ? { ...GAPE, eyesY: 0.1 } : wake > 0.5 ? BLEARY : SLEEP;
    const pose = stance({ at: [0, 0], turn: az, weight: 1, open: 0.02, head: { turn: az + 0.05, tilt: 0.02 - 0.1 * see }, drop: b * 0.6,
      handR: lerp3([0.55, 0.45, 0.1], [0.9, 1.9, 0.2], shock), handL: lerp3([-0.55, 0.45, 0.1], [-0.9, 1.9, 0.2], shock), face: live(face, f, "carp") });
    A.push({ key: "carp", who: CARP, at, pose, cam, S: c.S, lie: { tip, slide } });
    return out();
  }
  // ---------- K · the bed's edge (1119 … 1311): the stretch «todo había sido un sueño» (1144); the real Matteo comes in, sits, tells his dream (1171-1271); who is who (1288)
  if (f < 1312) {
    const cx = BED.x0 + 1.0, cz = BED.z + 0.42, seat = BED.top - 0.02, cc = new Ctx(CARP, [cx, 0, cz], cam);
    const stretch = ramp(f, 1121, 1132) * (1 - ramp(f, 1140, 1150)), mat = f >= 1156;
    const spin = ramp(f, 1250, 1256), who = f >= 1273 ? (f < 1286 ? 1 : f < 1298 ? -1 : 1) : 0;
    let face: Face = stretch > 0.3 ? { ...LAUGH, eyes: "line", mouth: "o", mouthOpen: 0.5 } : f < 1156 ? SERENE : f < 1171 ? CARP.face : f < 1250 ? PUZZLED : f < 1273 ? DIZZY : DIZZY;
    if (f >= 1286 && f < 1298) face = { ...DOUBT, eyesY: 0.08 };
    const self = ramp(f, 1286, 1290) * (1 - ramp(f, 1296, 1300));
    A.push(sit("carp", CARP, cx, cz, seat, f, cam, { heading: 0, k: 0.85, face, look: who > 0 ? 0.35 : 0.06, tilt: 0.04 - 0.08 * stretch + 0.2 * self,
      hR: stretch > 0 ? lerp3([0.42, 0.3, 0.45], [0.75, 2.75, 0.1], stretch) : self > 0 ? lerp3([0.42, 0.3, 0.45], [0.15, 0.95, 0.45], self) : [0.45, 0.28, 0.45],
      hL: stretch > 0 ? lerp3([-0.42, 0.3, 0.45], [-0.75, 2.75, 0.1], stretch) : [-0.45, 0.28, 0.45] }));
    void cc; void spin;
    if (mat) { const mp = plan(1156, [104.3, 0.9], [cx + 1.05, cz + 0.08], 6), sat = ramp(f, walkEnd(mp), walkEnd(mp) + 10), mx = cx + 1.05, mz = cz;
      const mc = new Ctx(MATTEO, [mx, 0, mz], cam), show = ramp(f, 1242, 1250) * (1 - ramp(f, 1266, 1272));
      const Sx = sit("matteo", MATTEO, mx, mz, seat, f, cam, { heading: -Math.PI / 2, k: 0.45, face: f > 1225 ? talking(CANDID, f, 1228, 1272) : CANDID,
        hRA: show > 0 ? lerp3(mc.L([mx - 0.15, seat + 0.25, mz + 0.35]), mc.nearFace(-0.55, 2.0, 0.6), show) : mc.L([mx - 0.15, seat + 0.25, mz + 0.35]) });
      const a = settle((g) => walker("matteo", MATTEO, mp, g, cam, 0, { face: CANDID, hR: [0.4, 0.55, 0.45] }), Sx, f, walkEnd(mp), 10); void sat;
      A.push(a); const h = handW(a, "R"); prop(props, "plane", "plane", add(h, [0, 0.03, 0]), qY(faceYaw(h, cam) + Math.PI / 2)); }
    return out();
  }
  // ---------- L · the roof terrace (1312 … 1420): the architect and his city plan with pins (1351); the neighbours rehearse in their windows (1384, 1409)
  if (f < 1421) {
    const ax = ARCH_ALT.x, az = ARCH_ALT.z, y = ALTANA.y, ac = new Ctx(ARCH, [ax, y, az], cam), point = ramp(f, 1346, 1354);
    const board: P3 = [PLAN.x + 0.06 * Math.sin(PLAN.yaw), PLAN.y, PLAN.z + 0.06 * Math.cos(PLAN.yaw)];
    A.push(stand("arch", ARCH, ax, az, y, f, cam, { off: 0.4, face: f > 1350 ? talking(PROUD, f, 1351, 1372) : SLY,
      hRW: lerp3([ax + 0.3, y + 0.75, az + 0.1], add(board, [0, 0.1, 0]), point), hLA: point > 0 ? ac.nearFace(-0.55, 2.0 + 0.04 * Math.sin(f * 0.4), 0.4) : undefined }));
    const k1 = ramp(f, 1380, 1386), k2 = ramp(f, 1404, 1410);
    ([[NEIGH[0], 41.5, 1], [NEIGH[1], 38.2, 1], [NEIGH[3], 41.5, 2], [NEIGH[2], 38.2, 2]] as [Who, number, number][]).forEach(([w, z, fl], i) =>
      win.push({ key: w.id, who: w, side: 1, z, floor: fl, face: k1 > 0.5 && i % 2 ? CHEER : BUSY, paper: 0.3 + 0.7 * k2, talk: f > 1386 && f < 1420 && i % 2 === 0 }));
    return out();
  }
  // ---------- M · the street at noon (1421 … 1724): he walks, everyone greets him «Mateo» (1473-1558) and he answers; the argument (1577); the whole street turns (1628); he gives in (1708)
  if (f < 1725) {
    const wp = plan(1421, [15.25, 52.6], [15.25, 47.52], 14), end = walkEnd(wp);
    const greets = [1452, 1484, 1510, 1534, 1555];
    let wave = 0; for (const g of greets) wave = Math.max(wave, ramp(f, g + 4, g + 9) * (1 - ramp(f, g + 18, g + 24)));
    const shrink = mix(1, 0.86, ramp(f, 1450, 1560)), S = sizeS(CARP) * shrink;
    const argue = ramp(f, 1574, 1580) * (1 - ramp(f, 1696, 1706)), turnAll = ramp(f, 1626, 1634), nod = f >= 1706 && f < 1724 ? 0.05 * Math.max(0, Math.sin((f - 1706) * 0.6)) : 0;
    if (f < end) { const cw = new Ctx(CARP, [15.25, 0, 50], cam); cw.S = S;
      A.push(walker("carp", CARP, wp, f, cam, 0, { S, face: wave > 0.3 ? { ...CORDIAL, mouth: "smile" } : PUZZLED, hRW: wave > 0 ? undefined : undefined,
        hR: wave > 0 ? lerp3([0.55, 0.32, 0], [0.7, 2.3, 0.35], wave) : undefined })); }
    else { const c = new Ctx(CARP, [15.25, 0, 47.52], cam); c.S = S; const wag = 0.07 * Math.sin(f * 0.8);
      A.push(stand("carp", CARP, 15.25, 47.52, 0, f, cam, { S, off: -0.4, face: f > 1700 ? GIVEUP : argue > 0.3 ? talking(ANGRY, f, 1577, 1626) : turnAll > 0.5 ? GAPE : PUZZLED,
        hR: argue > 0 ? lerp3([0.5, 0.35, 0.15], [0.42, 2.25 + wag, 0.5], argue) : [0.5, 0.35, 0.15], dy: -nod, tilt: 0.03 + 0.12 * ramp(f, 1700, 1708) })); }
    // the architect: in from the left, shrugs (1590-1612), stays innocent
    if (f >= 1548) { const ap = plan(1548, [13.6, 45.0], [14.45, 46.6], 4), at = f >= walkEnd(ap), shrug = ramp(f, 1590, 1597) * (1 - ramp(f, 1612, 1620));
      A.push(at ? stand("arch", ARCH, 14.45, 46.6, 0, f, cam, { off: 0.35, face: shrug > 0.3 ? SAINT : SLY, dy: 0.06 * shrug, hR: lerp3([0.5, 0.35, 0.15], [0.85, 0.95, 0.4], shrug), hL: lerp3([-0.5, 0.35, 0.15], [-0.85, 0.95, 0.4], shrug) })
        : walker("arch", ARCH, ap, f, cam, 0, { face: SLY })); }
    // the street, both sides: each greets him as he passes, then all turn to him together
    const carpZ = f < end ? stepWalk(wp, f).hips[2] : 47.52;
    const crowd: [string, Who, number, number, number][] = [ // key, who, x, z, greet frame (0 = none)
      ["baker", NEIGH[1], 13.75, 50.55, 1484], ["kid0", NEIGH[4], 14.2, 49.35, 1510], ["kid1", NEIGH[5], 13.8, 48.95, 1512], ["friar", NEIGH[2], 16.4, 48.55, 1534], ["fruit", NEIGH[3], 16.0, 47.05, 1555],
      ["priest", PRIEST, 13.7, 48.1, 0], ["twin0", TWINS[0], 14.05, 51.55, 0], ["twin1", TWINS[1], 13.65, 52.35, 0], ["sculpt", SCULPT, 16.3, 49.75, 0], ["matteo", MATTEO, 16.45, 50.75, 0],
      ["bailiff", BAILIFF, 16.0, 51.7, 0], ["jailer", JAILER, 16.45, 52.6, 0], ["gold", FRIENDS[0], 13.8, 53.3, 0], ["paint", FRIENDS[1], 16.2, 53.5, 0]];
    for (const [key, who, x, z, g] of crowd) {
      const c = new Ctx(who, [x, 0, z], cam), toCarp = Math.atan2(15.25 - x, carpZ - z), greet = g ? ramp(f, g - 6, g) * (1 - ramp(f, g + 18, g + 26)) : 0, near = Math.abs(carpZ - z) < 2.2;
      const kid = key.startsWith("kid"), hop = kid ? 0.08 * Math.abs(Math.sin(f * 0.45)) * greet : 0, bow = key === "friar" ? greet : 0;
      let face: Face = greet > 0.3 ? talking(CHEER, f, g - 4, g + 16) : near || f > 1560 ? CORDIAL : who.face;
      if (turnAll > 0.3) face = f > 1706 ? CORDIAL : STARE;
      const turn = c.face(toCarp, 0.35 + 0.4 * turnAll);
      const hR: V3 = greet > 0 && !bow ? lerp3([0.5, 0.35, 0.15], key === "baker" || key === "fruit" ? [0.55, 1.7, 0.5] : [0.75, 2.3, 0.3], greet) : [0.5, 0.35, 0.15];
      const a = stand(key, who, x, z, 0, f, cam, { turn, face, dy: hop - 0.06 * bow, lean: bow ? [Math.sin(toCarp) * 0.25 * bow, Math.cos(toCarp) * 0.25 * bow] : undefined, hR, tilt: 0.03 + 0.08 * turnAll });
      A.push(a);
      if (key === "baker") prop(props, "loaf", "loaf", add(handW(a, "R"), [0, 0.05, 0]), qY(faceYaw(a.at, cam)));
      if (key === "fruit") prop(props, "orange", "orange", add(handW(a, "R"), [0, 0.05, 0]));
    }
    win.push({ key: "washer", who: NEIGH[0], side: -1, z: 52.9, floor: 1, face: f > 1446 ? talking(CHEER, f, 1446, 1470) : CORDIAL, wave: ramp(f, 1444, 1450) * (1 - ramp(f, 1470, 1478)) });
    if (f > 1600) { win.push({ key: "w2", who: PRISONERS[0], side: 1, z: 50.0, floor: 1, face: turnAll > 0.3 ? STARE : CORDIAL }); win.push({ key: "w3", who: PRISONERS[1], side: -1, z: 46.0, floor: 1, face: turnAll > 0.3 ? STARE : CORDIAL }); }
    return out();
  }
  // ---------- N · the square, morning (1725 … 1879): the toolbox onto the cart, red with shame (1808), the UNGHERIA crate (1863), back to the hook
  {
    const LOAD: [number, number] = [10.28, -4.28], cc = new Ctx(CARP, [LOAD[0], 0, LOAD[1]], cam), blush = ramp(f, 1792, 1808);
    const tbTarget = cartW(-0.3, 1.2, -0.15), tbFrom: P3 = [LOAD[0] - 0.05, 0.8, LOAD[1] + 0.48], tb = ramp(f, 1728, 1752);
    const crFrom: P3 = [STAND.x, STAND.h + 0.215, STAND.z], crTo = cartW(0.12, 1.23 + 0.21, -0.62), cr = ramp(f, 1818, 1844), reach = ramp(f, 1806, 1816);
    const lift = (a: P3, b: P3, t: number): P3 => { const p = lerp3(a, b, t); p[1] += 0.3 * Math.sin(Math.PI * t); return p; };
    const wp = plan(1846, LOAD, HOOK.carp, 2), toHook = ramp(f, walkEnd(wp) - 2, walkEnd(wp) + 6);
    let carp: Actor;
    const busyFace: Face = blush > 0.3 ? ASHAMED : BUSY;
    if (f < 1846) { const hold = f < 1756 ? lift(tbFrom, tbTarget, tb) : f >= 1806 ? lift(crFrom, crTo, cr) : undefined;
      const turn = cc.face(Math.atan2(CART.x - LOAD[0], CART.z - LOAD[1]), 0.45);
      carp = stand("carp", CARP, LOAD[0], LOAD[1], 0, f, cam, { turn, face: busyFace, tilt: 0.03 + 0.15 * blush, look: 0.05,
        hRW: hold ? lerp3(cc.W([0.5, 0.9, 0.3]), add(hold, [0.12, 0.02, 0.05]), f >= 1806 && f < 1818 ? reach : 1) : undefined, hLW: hold ? lerp3(cc.W([-0.5, 0.9, 0.3]), add(hold, [-0.12, 0.02, -0.05]), f >= 1806 && f < 1818 ? reach : 1) : undefined, style: { skin: "#" + new THREE.Color(CARP.style.skin).lerp(new THREE.Color(BLUSH), blush).getHexString() } });
      if (hold && f < 1756) prop(props, "toolbox", "tb", add(hold, [0, -0.15, 0]), qY(CART.ry + 0.3 * tb));
      if (f >= 1818) prop(props, "crate", "crate", add(lift(crFrom, crTo, cr), [0, -0.05 * cr, 0]), qY(faceYaw(crTo, F0POS) * cr + (1 - cr) * (CART.ry + 1.2)));
      else prop(props, "crate", "crate", crFrom, qY(CART.ry + 1.2));
    } else {
      const sk = { skin: "#" + new THREE.Color(CARP.style.skin).lerp(new THREE.Color(BLUSH), 1 - ramp(f, 1860, 1876)).getHexString() };
      const h = hookCarp(f, cam, { lift: -0.5 * (1 - ramp(f, 1858, 1874)), blush: 1 - ramp(f, 1860, 1876) });
      carp = settle((g) => walker("carp", CARP, wp, g, cam, 0, { face: busyFace, style: sk }), h, f, walkEnd(wp) - 2, 8); void toHook;
    }
    A.push(carp);
    // toolbox and crate on the cart once set down
    if (f >= 1756) prop(props, "toolbox", "tb", cartW(-0.3, 1.2, -0.15), qY(CART.ry + 0.3));
    if (f >= 1844) { const p = cartW(0.12, 1.23 + 0.21, -0.62); prop(props, "crate", "crate", p, qY(faceYaw(p, F0POS))); }
    // the architect tiptoes in to his ear
    if (f >= 1822) { const ap = plan(1822, [12.75, -5.25], HOOK.arch, 4, { drop: 0.02 }), toH = ramp(f, walkEnd(ap) - 2, walkEnd(ap) + 6);
      const a = settle((g) => walker("arch", ARCH, ap, g, cam, 0, { face: SLY, tip: 0.12, hR: [0.3, 0.6, 0.35], hL: [-0.3, 0.6, 0.35] }), hookArch(f, cam), f, walkEnd(ap) - 2, 8); void toH;
      A.push(a); }
    return out();
  }
}
void CELL; void TABLE;

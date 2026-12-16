// La torre del barro · THE ACTING: who is on screen, where, in what pose, holding what. A pure function of the frame.
// Positions are world metres; poses are in the actor's own D units round its `at` (the kit's card characters).
// RULES R1: every actor carries `floor`, the height of the real surface under its feet (floorY), so the film lays its shadow there.
import * as THREE from "three";
import { type Pose3, type V3, type Face } from "../../kit/character/skeleton";
import { ramp, mix, blinkAt, stepWalk, talk, type Word, type StepPlan } from "../../kit/character/motion";
import type { Style3 } from "../../kit/character/build";
import { stance, seated, kneel, dl } from "./cuerpo";
import { ARCH, FOREIGN, MAGIS, KING, SOLDIERS, DRUMMERS, NEIGH, PRIESTS, CROWD, type Who } from "./reparto";
import { view, shipW } from "./camara";
import { filmF, towerAt, mudAt, on, shipBack, type TowerState } from "./pistas";
import { THUMB, D_SCALE, HAUL, HOPPER, TABLE, COURT, COURT_Y, TROPHY, STUCK, MUD_Y, STEP_Y, WALK_Y, PAVE_Y, SHIP_DECK, floorY } from "./layout";
import WORDS from "./words_es.json";

export type Q4 = [number, number, number, number];
export type PropKind = "torch" | "bucket" | "pot" | "barrel" | "purse" | "model" | "drum" | "stool" | "pin";
export type Prop = { kind: PropKind; key: string; pos: V3; quat: Q4; scale?: number; k?: number; droop?: number };
export type Actor = { key: string; who: Who; at: V3; floor: number; pose: Pose3; cam: V3; S: number; hat?: { up?: number; tilt?: number }; style?: Partial<Style3> };
/** a pour (R14): the lip it leaves from, its speed (m/s), how much flows (0..1), the stream's radius (m) */
export type Pour = { p: V3; v: V3; k: number; r: number };
export type Fx = { pull: number; model: number; wave: number; clap: number; pours: Pour[]; sludge: number; crane: [number, number]; xray: number; contact: number; splat: number; black: number };
export type Cast = { actors: Actor[]; props: Prop[]; fx: Fx };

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
const camOf = (f: number): P3 => { const v = view(f); return [v[0], v[1], v[2]]; };

// ---------- faces ----------
const DETER: Face = { eyes: "moon", lid: 0.55, mouth: "teeth", brows: { ang: -0.22, height: 0 }, eyesY: 0.0 };
const SLY: Face = { eyes: "moon", lid: 0.4, mouth: "smirk", mouthTilt: 0.16, brows: { ang: -0.14, height: 0.03 }, eyesY: -0.04 };
const PROUD: Face = { eyes: "arc", mouth: "smile", brows: { ang: 0.1, height: 0.04 }, eyesY: 0.02 };
const LAUGH: Face = { eyes: "arc", mouth: "laugh", mouthOpen: 0.9, brows: { ang: 0.16, height: 0.07 }, eyesY: 0.02 };
const YUCK: Face = { eyes: "line", mouth: "wavy", brows: { ang: 0.3, height: 0.08 }, eyesY: 0.02 };
const SHOCK: Face = { eyes: "O", mouth: "o", mouthOpen: 0.85, brows: { ang: 0.26, height: 0.12 }, eyesY: 0.0 };
const SOUR: Face = { eyes: "moon", lid: 0.5, mouth: "wavy", brows: { ang: -0.25, height: 0 }, eyesY: 0.0 };
const SMUG: Face = { eyes: "moon", lid: 0.45, mouth: "smile", brows: { ang: -0.06, height: 0.02 }, eyesY: 0.0 };
const AWE: Face = { eyes: "O", mouth: "o", mouthOpen: 0.5, brows: { ang: 0.2, height: 0.08 }, eyesY: 0.04 };
const GULP: Face = { eyes: "O", eyesY: -0.06, mouth: "wavy", brows: { ang: 0.34, height: 0.1 } };
const SCARED: Face = { eyes: "O", mouth: "teeth", brows: { ang: 0.34, height: 0.12 }, eyesY: 0.0 };
const STRAIN: Face = { eyes: "line", mouth: "teeth", brows: { ang: -0.3, height: -0.02 }, eyesY: 0.0 };
const PLEAD: Face = { eyes: "O", mouth: "o", mouthOpen: 0.3, brows: { ang: 0.34, height: 0.1 }, eyesY: -0.02 };
const NO: Face = { eyes: "line", mouth: "line", brows: { ang: -0.1, height: 0.02 }, eyesY: 0.0 };
const SIDE: Face = { eyes: "moon", lid: 0.35, mouth: "smirk", mouthTilt: 0.22, brows: { ang: -0.18, height: 0.05 }, eyesY: 0.0 };
const PUZZLED: Face = { eyes: "O", eyesY: -0.09, mouth: "wavy", brows: { ang: 0.26, height: 0.08 } };
const TIRED: Face = { eyes: "line", mouth: "o", mouthOpen: 0.4, brows: { ang: 0.3, height: 0.06 }, eyesY: 0.04 };
const HUFF: Face = { eyes: "moon", lid: 0.6, mouth: "line", brows: { ang: -0.34, height: -0.03 }, eyesY: 0.0 };
const CHEER: Face = { eyes: "arc", mouth: "laugh", mouthOpen: 0.6, eyesY: 0.02 };
const LOOKUP: Face = { eyes: "big", look: [0.75, 0.7], eyesY: 0.04, mouth: "wavy", brows: { ang: 0.3, height: 0.1 } };
const FOCUS: Face = { eyes: "moon", lid: 0.3, mouth: "line", brows: { ang: -0.1, height: 0.02 }, eyesY: 0.06 };

/** the soldiers after the wave of mud: face, hands and tunic gone brown (k 0..1) */
const MUD_SKIN = "#a07850", MUDC = new THREE.Color("#5a3f22");
const muddy = (who: Who, k: number): Partial<Style3> | undefined => { if (k <= 0) return undefined;
  const sk = new THREE.Color(who.style.skin).lerp(new THREE.Color(MUD_SKIN), k);
  return { skin: "#" + sk.getHexString(), clothes: who.style.clothes.map((c) => ("color" in c && c.color ? { ...c, color: "#" + new THREE.Color(c.color).lerp(MUDC, 0.55 * k).getHexString() } : c)) as Style3["clothes"] }; };

// ---------- bodies ----------
type SO = { off?: number; turn?: number; face?: Face; look?: number; tilt?: number; weight?: 1 | -1; lean?: [number, number]; drop?: number;
  hR?: V3; hL?: V3; hRW?: P3; hLW?: P3; eR?: V3; eL?: V3; hat?: Actor["hat"]; style?: Partial<Style3>; floor?: number };
/** someone standing at (x, z) with the feet at y (the floor, or a little under it in mud) */
function stand(key: string, who: Who, x: number, z: number, y: number, f: number, cam: P3, o: SO = {}): Actor {
  const at: P3 = [x, y, z], c = new Ctx(who, at, cam), turn = o.turn ?? c.az + (o.off ?? 0), b = breathe(f, key);
  const pose = stance({ at: [0, 0], turn, weight: o.weight ?? (hash(key) % 2 ? 1 : -1), open: 0.05, lean: o.lean, drop: (o.drop ?? 0) + b * 0.4,
    head: { turn: c.az + (o.look ?? 0.08), tilt: o.tilt ?? 0.03 },
    handR: o.hR ?? [0.5, 0.35 + b, 0.15], handL: o.hL ?? [-0.5, 0.35 + b, 0.15], handRAt: o.hRW && c.L(o.hRW), handLAt: o.hLW && c.L(o.hLW),
    elbowR: o.eR, elbowL: o.eL, face: live(o.face ?? who.face, f, key) });
  return { key, who, at, floor: o.floor ?? y, pose, cam, S: c.S, hat: o.hat, style: o.style };
}
/** seated on a seat `seat` metres high */
function sit(key: string, who: Who, x: number, z: number, y: number, seat: number, f: number, cam: P3, o: SO & { heading: number; k?: number }): Actor {
  const at: P3 = [x, y, z], c = new Ctx(who, at, cam), turn = o.turn ?? c.face(o.heading, o.k ?? 0.55), b = breathe(f, key);
  const pose = seated({ turn, seat: seat / c.S, lean: o.lean, head: { turn: c.az + (o.look ?? 0.06), tilt: o.tilt ?? 0.04 },
    handR: o.hR ?? [0.42, 0.25 + b, 0.45], handL: o.hL ?? [-0.42, 0.25 + b, 0.45], handRAt: o.hRW && c.L(o.hRW), handLAt: o.hLW && c.L(o.hLW), elbowR: o.eR, elbowL: o.eL, bob: b * 0.3,
    face: live(o.face ?? who.face, f, key) });
  return { key, who, at, floor: o.floor ?? y, pose, cam, S: c.S, hat: o.hat, style: o.style };
}
/** walking a step plan (world metres) on a floor at y */
function walker(key: string, who: Who, pl: StepPlan, f: number, cam: P3, y: number, o: { face?: Face; hR?: V3; hL?: V3; hRW?: P3; hLW?: P3; look?: number; swing?: number; style?: Partial<Style3>; floor?: number; lean?: [number, number] } = {}): Actor {
  const w = stepWalk(pl, f), at: P3 = [w.hips[0], y, w.hips[2]], c = new Ctx(who, at, cam);
  const S = c.S, turn = c.face(pl.heading, 0.55), sw = o.swing ?? 0.15;
  const pose: Pose3 = { hips: c.L([w.hips[0], y + w.hips[1] * S, w.hips[2]]), turn, lean: o.lean, head: { turn: c.az + (o.look ?? 0.1) },
    footR: { ...w.footR, p: c.L([w.footR.p[0], y + w.footR.p[1] * S, w.footR.p[2]]) }, footL: { ...w.footL, p: c.L([w.footL.p[0], y + w.footL.p[1] * S, w.footL.p[2]]) },
    handR: [0, 0, 0], handL: [0, 0, 0], face: live(o.face ?? who.face, f, key) };
  pose.handR = o.hRW ? c.L(o.hRW) : o.hR ? add(pose.hips, dl(turn, ...o.hR)) : add(pose.hips, dl(turn, 0.55, 0.32, sw * w.forwardR));
  pose.handL = o.hLW ? c.L(o.hLW) : o.hL ? add(pose.hips, dl(turn, ...o.hL)) : add(pose.hips, dl(turn, -0.55, 0.32, -sw * w.forwardR));
  return { key, who, at, floor: o.floor ?? y, pose, cam, S, style: o.style };
}
/** a walk in world metres: from → to in `steps` steps from f0 (the stride is the kit's 10.6 f) */
const plan = (f0: number, from: [number, number], to: [number, number], steps: number, S = D_SCALE): StepPlan => {
  const dx = to[0] - from[0], dz = to[1] - from[1], d = Math.hypot(dx, dz), close = 0.14 * S / D_SCALE;
  return { f0, origin: from, heading: Math.atan2(dx, dz), L: (d - close) / Math.max(1, steps - 1), width: 0.1 * S / D_SCALE, steps, height: 1.21, drop: 0.045, close } as StepPlan; };
/** world point of a hand */
const handW = (a: Actor, side: "R" | "L"): P3 => { const h = side === "R" ? a.pose.handR : a.pose.handL; return [a.at[0] + h[0] * a.S, a.at[1] + h[1] * a.S, a.at[2] + h[2] * a.S]; };
const prop = (props: Prop[], kind: PropKind, key: string, pos: P3, quat: Q4 = Q0, scale = 1, extra: Partial<Prop> = {}) => props.push({ kind, key, pos, quat, scale, ...extra });
const faceYaw = (p: P3, cam: P3) => Math.atan2(cam[0] - p[0], cam[2] - p[2]);

// ---------- the tower: its local points in the world (+z local = the back, where the soldiers push) ----------
const TM = new THREE.Matrix4(), TQ = new THREE.Quaternion(), TE = new THREE.Euler();
export const towerW = (t: TowerState, lx: number, ly: number, lz: number): P3 => {
  TM.compose(new THREE.Vector3(t.x, t.y, t.z), TQ.setFromEuler(TE.set(t.rx, t.ry, t.rz)), new THREE.Vector3(1, 1, 1));
  const p = new THREE.Vector3(lx, ly, lz).applyMatrix4(TM); return [p.x, p.y, p.z]; };
const WR = 1.6, WX = [-8.6, -3.2, 3.2, 8.6];
/** two men to a middle wheel (wheel x, offset of the man): the faces stay together in frame */
const PAIR: [number, number][] = [[-3.2, -0.33], [-3.2, 0.36], [3.2, -0.33], [3.2, 0.36]];
/** the back of a rear wheel (side zs = +1) or the front of a front wheel (−1), at height hy over the ground */
const wheelGrip = (t: TowerState, wx: number, zs: 1 | -1, hy: number, dx = 0): P3 => { const ay = WR + t.y, dy = Math.min(WR - 0.05, Math.abs(hy - ay)), dz = Math.sqrt(WR * WR - dy * dy);
  const p = towerW(t, wx + dx, WR + (hy - ay), zs * (5.6 + dz)); return [p[0], hy, p[2] + zs * 0.04]; };

// ---------- the walk: the architect at the chain ----------
export const PULLH = (f: number): [P3, P3] => { const p = (f * 2 * Math.PI * 39) / 1872, a = 0.28 * Math.sin(p), b = 0.28 * Math.sin(p + Math.PI);
  return [[HAUL.x - 0.3, STEP_Y + 0.92 + a, HAUL.z + 0.45 + 0.04 * Math.cos(p)], [HAUL.x - 0.24, STEP_Y + 1.1 + b, HAUL.z + 0.55 - 0.04 * Math.cos(p)]]; };
function hauler(f: number, cam: P3, face: Face = DETER): Actor {
  const [h1, h2] = PULLH(f), c = new Ctx(ARCH, [HAUL.x, STEP_Y, HAUL.z], cam);
  return stand("arch", ARCH, HAUL.x, HAUL.z, STEP_Y, f, cam, { off: 0, lean: [0, -0.2 - 0.08 * Math.sin((f * 2 * Math.PI * 39) / 1872)], drop: 0.06 * (0.5 - 0.5 * Math.cos((f * 2 * Math.PI * 39) / 1872)), face, hRW: h1, hLW: h2, eR: dl(c.az, 1, -0.5, 0), eL: dl(c.az, -1, -0.5, 0), weight: 1 });
}

// ---------- the cast, frame by frame ----------
const rotZ = (a: number, x: number, y: number): [number, number] => [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)];
/** feet stepping in place while the hands stay on a grip (pushing, pulling, cheering on the spot) */
function march(key: string, who: Who, x: number, z: number, y: number, f0: number, f1: number, heading: number, f: number, cam: P3, o: Parameters<typeof walker>[6] = {}, d = 0.12): Actor {
  const steps = Math.max(2, Math.round((f1 - f0) / 10.6)), sx = Math.sin(heading), sz = Math.cos(heading);
  return walker(key, who, plan(f0, [x - d * sx, z - d * sz], [x + d * sx, z + d * sz], steps), f, cam, y, o); }
/** a cheer: the knees bounce, both fists up and down out of phase */
const cheerHands = (c: Ctx, f: number, i: number): [P3, P3] => { const s = Math.sin(f * 0.55 + i * 1.7);
  return [c.W(c.nearFace(-0.74 - 0.08 * s, 3.2 + 0.35 * s, 0.3)), c.W(c.nearFace(0.74 - 0.08 * s, 3.2 - 0.35 * s, 0.3))]; };
const bounce = (f: number, i: number, amp = 0.12) => amp * (0.5 + 0.5 * Math.sin(f * 0.55 + i * 1.7));

export function cast(fIn: number): Cast {
  const f = filmF(fIn), cam = camOf(fIn), actors: Actor[] = [], props: Prop[] = [];
  const fx: Fx = { black: 0, pull: 0, model: 0.45, wave: -1, clap: 0, pours: [], sludge: 0, crane: [-0.9, 0], xray: 0, contact: 0, splat: -1 };
  if (f >= 975 && f < 984) fx.black = 1 - ramp(f, 975, 983); // I opens out of the black the dive ended in
  const T = towerAt(fIn), mud = mudAt(fIn);
  const fl = (x: number, z: number) => floorY(x, z, mud.show ? mud.k : 0);

  if (fIn === THUMB) { // the thumbnail: the soldiers pushing in the mud, the leaning tower (its own frame)
    const t = towerAt(1600);
    [0, 1, 2, 3].forEach((i) => { const [wx, dx] = PAIR[i], g1 = wheelGrip(t, wx, 1, 0.88, dx - 0.1), g2 = wheelGrip(t, wx, 1, 1.0, dx + 0.1), x = wx + dx + t.x, z = g1[2] + 0.62;
      actors.push(stand("s" + i, SOLDIERS[i], x, z, MUD_Y - 0.07, f, cam, { face: [SHOCK, STRAIN, SCARED, STRAIN][i], lean: [0, -0.32], hRW: g1, hLW: g2, floor: MUD_Y, style: muddy(SOLDIERS[i], 1) })); });
    actors.push(stand("t4", SOLDIERS[4], -9.9, 37.2, MUD_Y - 0.07, f, cam, { face: SHOCK, floor: MUD_Y, style: muddy(SOLDIERS[4], 1) }));
    actors.push(stand("t5", SOLDIERS[5], -8.75, 37.7, MUD_Y - 0.07, f, cam, { face: SHOCK, floor: MUD_Y, style: muddy(SOLDIERS[5], 1) }));
    return { actors, props, fx };
  }

  // A · B · O — night on the walk: the architect hauls the chain; three neighbours stride up with torches, fan the stink, pinch their
  // noses, one points at him, one twirls a finger at his temple («loco»); he glances back with a smirk and keeps hauling
  if (f < 184 || f >= 1799) {
    fx.pull = (f * 2 * Math.PI * 39) / 1872;
    actors.push(hauler(f, cam, f >= 128 && f < 184 ? (f > 160 ? SIDE : f > 140 ? SLY : DETER) : DETER));
    if (f >= 105 && f < 184) {
      const marks: [number, number][] = [[2.4, -3.05], [3.35, -3.5], [4.25, -2.7]], who = [NEIGH[0], NEIGH[3], NEIGH[6]];
      marks.forEach((m, i) => { const key = "nb" + i, f0 = 100 + i * 4, pl = plan(f0, [m[0] + 3.4, m[1] + 0.3 * (i - 1)], m, 4), arrive = f0 + 3 * 10.6 + 4;
        const pinch = ramp(f, 125 + i * 3, 131 + i * 3), fan = f < 125 + i * 3 ? Math.sin(f * 0.9 + i) : 0;
        let a: Actor;
        if (f < arrive) { const c = new Ctx(who[i], [m[0], WALK_Y, m[1]], cam);
          a = walker(key, who[i], pl, f, cam, WALK_Y, { face: f < 118 ? PUZZLED : YUCK, hR: [0.4, 0.75, 0.35], hLW: c.W(lerp3(c.nearFace(0.35 * fan, 2.35, 0.85), c.nearFace(0.0, 2.45, 0.95), pinch)) }); }
        else { const c = new Ctx(who[i], [m[0], WALK_Y, m[1]], cam);
          const twirl = i === 1 ? ramp(f, 156, 162) : 0, point = i === 0 ? ramp(f, 150, 156) : 0, spin = f * 0.8;
          const hL = twirl > 0 ? c.nearFace(0.62 + 0.06 * Math.cos(spin), 2.72 + 0.06 * Math.sin(spin), 0.5) : point > 0 ? lerp3(c.nearFace(0.0, 2.45, 0.95), c.nearFace(-1.0, 2.0, 0.6), point) : c.nearFace(0.0, 2.45, 0.95);
          a = stand(key, who[i], m[0], m[1], WALK_Y, f, cam, { face: twirl > 0.5 ? SLY : point > 0.5 ? SOUR : YUCK, off: 0.4, tilt: twirl > 0.5 ? 0.12 : 0.03, hR: [0.4, 0.75, 0.35], hLW: c.W(hL) }); }
        actors.push(a); const h = handW(a, "R"); prop(props, "torch", "tor" + i, [h[0], h[1] + 0.25, h[2]], qY(0, 0, 0.15)); });
    }
    return { actors, props, fx };
  }

  // C · noon under the stoa: the magistrate strides in, plucks the purse out of the architect's hand and holds it up, jingling; the old
  // man reaches after it and sags; two onlookers turn their heads
  if (f < 258) {
    const ax = TABLE.x - 3.0, az = TABLE.z + 1.0, mx = TABLE.x - 4.25, mz = TABLE.z + 0.6, y = fl(ax, az);
    const grab = ramp(f, 222, 232), off = ramp(f, 232, 242), arrive = 184 + 3 * 10.6;
    const ca = new Ctx(ARCH, [ax, y, az], cam), cm = new Ctx(MAGIS, [mx, y, mz], cam);
    const toss = f < 220 ? 0.75 * Math.abs(Math.sin((f - 184) * 0.2)) : 0, purseA: P3 = ca.W(ca.nearFace(-0.45, 1.55 + toss, 0.55)), jingle = f > 242 ? 0.06 * Math.sin(f * 1.3) : 0;
    const purseM: P3 = cm.W(cm.nearFace(-0.66, 2.95 + jingle, 0.35));
    const pp = grab < 1 ? purseA : lerp3(purseA, purseM, off);
    const reach = ramp(f, 234, 242) * (1 - 0.4 * ramp(f, 248, 256));
    const arch = stand("arch", ARCH, ax, az, y, f, cam, { off: -0.35, face: f < 222 ? PROUD : f < 234 ? SHOCK : f < 246 ? PLEAD : TIRED, drop: 0.08 * ramp(f, 246, 252), lean: [-0.25 * reach, 0],
      hRW: f < 232 ? [pp[0], pp[1] - 0.06, pp[2]] : lerp3(ca.W(ca.nearFace(-0.45, 1.5, 0.55)), ca.W(ca.nearFace(-1.15, 1.9, 0.35)), reach), hL: f < 222 ? [-0.3, 0.55, 0.42] : [-0.5, 0.35, 0.15] });
    let magis: Actor;
    if (f < arrive) magis = walker("magis", MAGIS, plan(184, [mx - 2.9, mz + 0.4], [mx, mz], 4), f, cam, y, { face: SMUG, hL: [-0.55, 0.5, 0.3] });
    else magis = stand("magis", MAGIS, mx, mz, y, f, cam, { off: 0.4, face: f < 234 ? SMUG : LAUGH, tilt: f > 242 ? 0.1 : 0.03,
      hRW: grab < 1 ? lerp3(cm.W(cm.nearFace(-0.55, 0.45, 0.2)), [pp[0] + 0.02, pp[1] + 0.05, pp[2]], grab) : [pp[0] + 0.02, pp[1] + 0.05, pp[2]], hL: [-0.55, 0.5, 0.3] });
    actors.push(arch, magis); prop(props, "purse", "purse", pp, qY(faceYaw(pp, cam)));
    [[PRIESTS[0], mx - 1.5, mz - 2.0], [CROWD[4], ax + 1.6, az - 2.4]].forEach(([w, x, z], i) => { const turn = ramp(f, 226 + 3 * i, 232 + 3 * i);
      actors.push(stand("on" + i, w as Who, x as number, z as number, fl(x as number, z as number), f, cam, { face: turn > 0.5 ? SHOCK : (w as Who).face, look: 0.08 + 0.3 * turn * (i ? -1 : 1), drop: 0.04 * Math.sin(f * 0.13 + i),
        hR: [0.4, 0.6 + 0.35 * turn + 0.12 * Math.sin(f * 0.11 + i), 0.3 + 0.2 * turn], hL: [-0.4, 0.6 + 0.08 * Math.sin(f * 0.09 + 2 * i), 0.3] })); }); // they chat, shift their weight, then turn and gape
    return { actors, props, fx };
  }

  // D · the foreigner shows off his model: arms wide on «enseñó», cranks the little crane, which grabs the tiny tower; he laughs, bows to
  // the applause and gets the purse; the architect stands apart, arms crossed, and turns away
  if (f < 406) {
    fx.model = Math.min(1, Math.max(0, (f - 300) / 50));
    const y = PAVE_Y, fx0 = TABLE.x - 0.35, fz0 = TABLE.z - 1.05;
    const cf = new Ctx(FOREIGN, [fx0, y, fz0], cam), give = ramp(f, 380, 394), wide = ramp(f, 279, 285) * (1 - ramp(f, 296, 300)), crank = f >= 300 && f < 346, bow = f > 352 && f < 380 ? 0.5 + 0.5 * Math.sin((f - 352) * 0.32) : 0;
    const crankP: P3 = [TABLE.x - 0.9 + 0.1 * Math.cos(f * 0.45), TABLE.h + 0.55 + 0.08 * Math.sin(f * 0.45), TABLE.z - 0.4];
    const hR: P3 = f < 300 ? lerp3(cf.W(cf.nearFace(-0.5, 1.3, 0.5)), cf.W(cf.nearFace(-1.0, 1.75, 0.45)), wide) : crank ? crankP : f < 380 ? cf.W(cf.nearFace(-0.55, 1.4, 0.5)) : cf.W(cf.nearFace(-0.6, 1.25 + 1.4 * ramp(f, 394, 402), 0.45));
    const hL: P3 = f < 300 ? lerp3(cf.W(cf.nearFace(0.5, 1.3, 0.5)), cf.W(cf.nearFace(1.0, 1.75, 0.45)), wide) : f < 346 ? cf.W(cf.nearFace(0.7, 2.2 + 0.7 * ramp(f, 328, 334), 0.35)) : cf.W(cf.nearFace(0.5, 1.3, 0.5));
    const foreign = stand("foreign", FOREIGN, fx0, fz0, y, f, cam, { face: f < 300 ? PROUD : f < 328 ? FOCUS : f < 352 ? LAUGH : f < 380 ? SMUG : LAUGH, off: 0.2, lean: [0, -0.3 * bow], hRW: hR, hLW: hL });
    const mx = TABLE.x - 2.2, mz = TABLE.z - 0.25, cm = new Ctx(MAGIS, [mx, y, mz], cam);
    const to = handW(foreign, "R"), from = cm.W(cm.nearFace(-0.6, 1.0, 0.4)), pp = lerp3(from, [to[0], to[1] + 0.04, to[2]], give);
    const magis = stand("magis", MAGIS, mx, mz, y, f, cam, { off: 0.35, face: f > 370 ? SMUG : f > 330 ? LAUGH : AWE, lean: [0, f > 300 && f < 345 ? 0.15 : 0], hRW: [pp[0] - 0.03, pp[1] + 0.05, pp[2]], hL: [-0.5, 0.4, 0.3] });
    const archX = TABLE.x + 2.6, archZ = TABLE.z - 0.6, ca = new Ctx(ARCH, [archX, y, archZ], cam);
    const arch = stand("arch", ARCH, archX, archZ, y, f, cam, { off: -0.3 + 0.6 * ramp(f, 392, 398), face: f > 390 ? SOUR : f > 330 ? NO : SIDE, look: f > 392 ? 0.35 : 0.08,
      hRW: ca.W(ca.nearFace(0.28, 1.5, 0.5)), hLW: ca.W(ca.nearFace(-0.28, 1.42, 0.56)) });
    actors.push(foreign, magis, arch); prop(props, "purse", "purse", pp, qY(faceYaw(pp, cam)));
    const clap = ramp(f, 345, 352) * (1 - ramp(f, 384, 392)); fx.clap = clap;
    [[NEIGH[0], -3.6, -3.2], [NEIGH[1], 2.8, -3.6], [NEIGH[3], 0.9, -3.9], [NEIGH[7], -1.6, -4.4], [NEIGH[5], 1.9, -2.8], [CROWD[0], -0.6, -3.0], [CROWD[8], 3.6, -2.7]].forEach(([w, dx, dz], i) => {
      const x = TABLE.x + (dx as number), z = TABLE.z + (dz as number), c = new Ctx(w as Who, [x, y, z], cam), s = clap * (0.5 + 0.5 * Math.sin(f * 1.1 + i)) * 3.0, lean = f > 300 + 2 * i && f < 345 ? 0.18 : 0;
      const t0 = [290, 300, 278, 306, 284, 296, 264][i], pt = ramp(f, t0, t0 + 6) * (1 - ramp(f, t0 + 20, t0 + 26)), wow = ramp(f, 330 + 2 * i, 334 + 2 * i) * (1 - clap), sd = i % 2 ? 1 : -1;
      const tbl = c.W(c.nearFace(0.95 * sd, 1.9, 0.5));
      const hR: P3 = clap > 0.05 ? c.W(c.nearFace(-0.08 - 0.12 * s, 1.85 + 0.5 * clap, 0.6)) : wow > 0 ? c.W(c.nearFace(-0.95, 2.3 + 0.2 * wow, 0.4)) : pt > 0 && sd < 0 ? lerp3(c.W(c.nearFace(-0.45, 1.2, 0.45)), tbl, pt) : c.W(c.nearFace(-0.45, 1.2 + 0.1 * Math.sin(f * 0.2 + i), 0.45));
      const hL: P3 = clap > 0.05 ? c.W(c.nearFace(0.08 + 0.12 * s, 1.85 + 0.5 * clap, 0.6)) : wow > 0 ? c.W(c.nearFace(0.95, 2.3 + 0.2 * wow, 0.4)) : pt > 0 && sd > 0 ? lerp3(c.W(c.nearFace(0.45, 1.2, 0.45)), tbl, pt) : c.W(c.nearFace(0.45, 1.2 + 0.1 * Math.sin(f * 0.2 + i + 1), 0.45));
      actors.push(stand("cr" + i, w as Who, x, z, y, f, cam, { face: clap > 0.1 ? LAUGH : f > 330 + 2 * i ? SHOCK : AWE, drop: clap * bounce(f, i, 0.1) - 0.05 * wow, lean: [0, lean], look: 0.08 + 0.2 * pt * sd, hRW: hR, hLW: hL })); });
    return { actors, props, fx };
  }

  // E · the plain at dusk: four soldiers push the rear wheels, two drummers beat; the king rides on top of the tower and waves
  if (f < 559) {
    const steps = Math.ceil((559 - 406) / 10.6) + 1;
    [0, 1, 2, 3].forEach((i) => { const g = wheelGrip(T, WX[i], 1, 0.92, -0.1), z0 = towerAt(406).z, z1 = towerAt(559).z, ox = WX[i] + T.x;
      const pl = plan(406 - (i % 2) * 5, [ox, z0 + 5.6 + 1.55 + 0.6], [ox, z1 + 5.6 + 1.55 + 0.6], steps);
      const a = walker("s" + i, SOLDIERS[i], pl, f, cam, 0, { face: STRAIN, lean: [0, -0.3], hRW: g, hLW: [g[0] + 0.24, g[1] + 0.1, g[2]] }); actors.push(a); });
    [0, 1].forEach((i) => { const z0 = towerAt(406).z, z1 = towerAt(559).z, x = T.x - 11 - i * 1.4, pl = plan(406, [x, z0 + 2 - i * 4], [x, z1 + 2 - i * 4], steps);
      const beat = Math.abs(Math.sin(f * 0.42 + i));
      const a = walker("d" + i, DRUMMERS[i], pl, f, cam, 0, { face: CHEER, hR: [0.35, 0.7 + 0.35 * beat, 0.5], hL: [-0.35, 0.7 + 0.35 * (1 - beat), 0.5] }); actors.push(a);
      const hp = add(a.at, [0, 0.55, 0]); prop(props, "drum", "dr" + i, [hp[0], 0.62, hp[2]], qY(0)); });
    const kp = towerW(T, 0.8, 40.06, 1.5), ck = new Ctx(KING, kp, cam), w = Math.sin(f * 0.3);
    actors.push(stand("king", KING, kp[0], kp[2], kp[1], f, cam, { face: f < 500 ? SMUG : f < 536 ? LAUGH : PROUD, tilt: 0.08,
      hRW: ck.W(ck.nearFace(-0.85 - 0.18 * w, 2.95 + 0.1 * w, 0.3)), hLW: ck.W(ck.nearFace(0.3, 1.5, 0.5)), floor: kp[1] }));
    return { actors, props, fx };
  }

  // F + G — the walk at dusk, then the courtyard (one take)
  if (f < 697) {
    // the neighbours shove the foreigner to the parapet («Usa tu grúa»), one points at the big crane, all plead; he looks up, trembles,
    // gulps; the crane swings its boom at the tower and snaps («no funcionaba»): his model droops in his hands, they all jump
    fx.crane = [mix(-0.9, 0, on(f, 636, 672)), on(f, 679, 686)];
    const shiver = f > 600 && f < 679 ? 0.012 * Math.sin(f * 2.1) : 0, fx0 = 7.85 + shiver, z = mix(-2.9, -1.45, ramp(f, 559, 600)), cf = new Ctx(FOREIGN, [fx0, WALK_Y, z], cam);
    const snap = ramp(f, 679, 683);
    const fid = f >= 630 && f < 676 ? 1 : 0, cr = f * 0.7, clutch = ramp(f, 600, 608) * (1 - ramp(f, 636, 642)), hug = 0.25 * clutch;
    const foreign = stand("foreign", FOREIGN, fx0, z, WALK_Y, f, cam, { face: f < 600 ? SCARED : f < 620 ? LOOKUP : f < 636 ? GULP : f < 679 ? LOOKUP : SHOCK, lean: [0, f < 600 ? 0.18 : -0.1 * clutch], look: 0.08, tilt: 0.1 * Math.sin(f * 0.21),
      drop: 0.07 * ramp(f, 620, 624) * (1 - ramp(f, 630, 636)) + 0.03 * Math.sin(f * 0.5) * clutch,
      hRW: cf.W(cf.nearFace(-0.3 - 0.22 * fid * Math.cos(cr), 1.25 + 0.3 * snap + hug + 0.22 * fid * Math.sin(cr), 0.55)), hLW: cf.W(cf.nearFace(0.3, 1.25 + 0.3 * snap + hug + 0.1 * Math.sin(f * 0.33) * (1 - fid), 0.55)) });
    actors.push(foreign);
    const hm = lerp3(handW(foreign, "R"), handW(foreign, "L"), 0.5);
    prop(props, "model", "model6", [hm[0], hm[1] - 0.02, hm[2]], qY(faceYaw(hm, cam) + 0.6), 0.42, { k: 0.15, droop: ramp(f, 679, 686) });
    [[NEIGH[2], 6.75, -2.95], [NEIGH[4], 8.95, -2.9], [NEIGH[1], 6.95, -2.05]].forEach(([w, x, zz], i) => {
      const shove = ramp(f, 559, 566) * (1 - ramp(f, 598, 606)), zz2 = (zz as number) + 1.2 * ramp(f, 559, 600), c = new Ctx(w as Who, [x as number, WALK_Y, zz2], cam);
      const back = cf.W(cf.nearFace(0.25 * (i - 1), 1.3, -0.25)), point = i === 1 ? ramp(f, 568, 574) * (1 - ramp(f, 590, 596)) : 0, plead = ramp(f, 586 + 3 * i, 592 + 3 * i) * (1 - ramp(f, 640, 650));
      const jump = ramp(f, 681 + 2 * i, 684 + 2 * i), bob = 0.08 * Math.sin(f * 0.5 + i);
      const sh2 = jump > 0 ? 0.2 * Math.sin(f * 0.9 + i * 2) : 0, wave2 = 0.35 * Math.sin(f * 0.4 + i);
      const hR: P3 = shove > 0.3 ? [back[0] + 0.1, back[1], back[2] - 0.05] : jump > 0 ? c.W(c.nearFace(-0.72, 2.9 + sh2, 0.4)) : point > 0 ? c.W(c.nearFace(-0.95, 3.0, 0.3)) : c.W(c.nearFace(-0.08 - 0.25 * plead * (0.5 + 0.5 * Math.sin(f * 0.3 + i)), 1.6 + bob * plead + 0.55 * plead * wave2, 0.6));
      const hL: P3 = jump > 0 ? c.W(c.nearFace(0.72, 2.9 - sh2, 0.4)) : shove > 0.3 ? c.W(c.nearFace(0.5, 1.4, 0.6)) : c.W(c.nearFace(0.08 + 0.25 * plead * (0.5 + 0.5 * Math.sin(f * 0.3 + i)), 1.6 + bob * plead - 0.55 * plead * wave2, 0.6));
      actors.push(stand("nf" + i, w as Who, x as number, zz2, WALK_Y, f, cam, { face: jump > 0.5 ? SHOCK : plead > 0.5 ? PLEAD : point > 0.5 ? SOUR : SOUR, lean: [0, 0.2 * shove + 0.1 * plead], drop: 0.06 * plead * (0.5 + 0.5 * Math.sin(f * 0.5 + i)), hRW: hR, hLW: hL })); });
    return { actors, props, fx };
  }
  if (f < 850) {
    // the whole city on its knees round the old man, bowing in waves; he sits, arms crossed, shakes his head, raises one finger
    // («una condición») — every head goes up — and points at the tower over the roofs («la torre es mía»)
    fx.crane = [0, 1];
    const ax = COURT.x0 + 8.5, az = COURT.z0 + 5.6, y = COURT_Y;
    const shake = f > 745 && f < 785 ? 0.22 * Math.sin((f - 745) * 0.45) : 0, finger = ramp(f, 790, 798), point = ramp(f, 832, 842);
    const c = new Ctx(ARCH, [ax, y, az], cam);
    const archA = sit("arch", ARCH, ax, az, y, 0.48, f, cam, { heading: 0.2, face: f < 745 ? SMUG : f < 790 ? NO : f < 832 ? SIDE : LAUGH, look: 0.06 + shake, tilt: f > 796 && f < 830 ? 0.12 : 0.04,
      hRW: point > 0 ? c.W(lerp3(c.nearFace(-0.7, 2.3, 0.75), c.nearFace(-0.5, 1.45, 0.5), point)) : c.W(lerp3(c.nearFace(0.24, 1.55, 0.5), c.nearFace(-0.7, 2.3, 0.75), finger)),
      hLW: c.W(lerp3(lerp3(c.nearFace(-0.24, 1.48, 0.55), c.nearFace(0.4, 1.4, 0.4), finger), c.nearFace(1.3, 3.45, 0.4), point)) }); // «mía»: the arm flung out at the tower beside him
    actors.push(archA); prop(props, "stool", "stool", [ax, COURT_Y, az], qY(0));
    const kneelers: [Who, number, number][] = [[MAGIS, 7.2, 8.0], [PRIESTS[0], 9.4, 8.3], [PRIESTS[1], 11.0, 8.9], [NEIGH[0], 6.0, 9.6], [NEIGH[3], 8.4, 10.3], [NEIGH[6], 10.4, 10.2], [NEIGH[2], 4.6, 8.6], [NEIGH[5], 12.0, 7.6],
      [CROWD[0], 2.2, 5.0], [CROWD[1], 3.0, 6.6], [CROWD[2], 2.4, 8.2], [CROWD[3], 3.4, 9.9], [CROWD[5], 12.6, 5.2], [CROWD[6], 13.0, 6.8], [CROWD[7], 12.4, 10.0],
      [CROWD[8], 5.6, 11.3], [CROWD[9], 7.4, 11.5], [CROWD[10], 9.3, 11.4], [CROWD[11], 11.1, 11.3], [CROWD[12], 4.0, 11.0]];
    kneelers.forEach(([w, dx, dz], i) => { const x = COURT.x0 + dx, z = COURT.z0 + dz, cc = new Ctx(w, [x, COURT_Y, z], cam), dist = Math.hypot(dx - 8.5, dz - 5.6);
      const bow = 0.5 + 0.5 * Math.sin(f * 0.2 - dist * 0.9), up = ramp(f, 798 + 1.5 * dist, 802 + 1.5 * dist), b = bow * (1 - up);
      const toArch = Math.atan2(ax - x, az - z), lean: [number, number] = [Math.sin(toArch) * 0.45 * b, Math.cos(toArch) * 0.45 * b];
      const pose = kneel({ turn: cc.face(toArch, 0.6), lean, head: { turn: cc.az + 0.06, tilt: 0.04 }, handR: [0, 0, 0], handL: [0, 0, 0], bob: -0.06 * b,
        handRAt: cc.L(cc.W(cc.nearFace(-0.07, 1.3 + 0.12 * (1 - b) + 0.5 * up, 0.55))), handLAt: cc.L(cc.W(cc.nearFace(0.07, 1.3 + 0.12 * (1 - b) + 0.5 * up, 0.55))),
        face: live(up > 0.5 ? (f > 836 ? SHOCK : AWE) : talking(PLEAD, f, 697, 790), f, "k" + i) });
      actors.push({ key: "k" + i, who: w, at: [x, COURT_Y, z], floor: COURT_Y, pose, cam, S: cc.S }); });
    return { actors, props, fx };
  }

  // H · night on the walk: the queue shuffles up; the bucket, the chamber pot and the barrel go over into the hopper — each one a
  // visible stream of filth (R14) — and the sludge in the hopper rises and swirls
  if (f < 975) {
    const top = HOPPER.top, hx = HOPPER.x, hz = HOPPER.z;
    const tip = (a: number, b: number) => ramp(f, a, a + 8) * (1 - ramp(f, b - 6, b));
    fx.sludge = on(f, 900, 974);
    const tb = tip(900, 930), tp = tip(926, 954), tr = tip(946, 984);
    // a container tipped towards the hopper's centre: local +x (or −x) points at it (yaw), the roll tips it; points and flows to world
    const Ry = (yaw: number, v: P3): P3 => [v[0] * Math.cos(yaw) + v[2] * Math.sin(yaw), v[1], -v[0] * Math.sin(yaw) + v[2] * Math.cos(yaw)];
    const tipW = (c: P3, yaw: number, roll: number, l: P3): P3 => { const [a, b] = rotZ(roll, l[0], l[1]), r = Ry(yaw, [a, b, l[2]]); return [c[0] + r[0], c[1] + r[1], c[2] + r[2]]; };
    const tipV = (yaw: number, roll: number, l: P3): P3 => { const [a, b] = rotZ(roll, l[0], l[1]); return Ry(yaw, [a, b, l[2]]); };
    // the bucket man, north-west of the hopper
    const nb = stand("q0", NEIGH[2], hx - 0.98, hz - 0.62, WALK_Y, f, cam, { face: YUCK }), cb = new Ctx(NEIGH[2], nb.at, cam);
    const yb = Math.atan2(-(hz - (hz - 0.45)), hx - (hx - 0.5)), ab = -1.9 * tb;
    const bHome: P3 = [nb.at[0] + 0.33, WALK_Y + 0.5, nb.at[2] + 0.3], bucketAt: P3 = lerp3(lerp3(bHome, [hx - 0.5, top + 0.18, hz - 0.42], ramp(f, 890, 902)), bHome, ramp(f, 932, 944));
    nb.pose = stance({ at: [0, 0], turn: nb.pose.turn, weight: 1, open: 0.05, lean: [0.1 * tb, 0.08 * tb], head: nb.pose.head, handR: [0, 0, 0], handL: [0, 0, 0], handRAt: cb.L(tipW(bucketAt, yb, ab, [-0.02, 0.22, 0.12])), handLAt: cb.L(tipW(bucketAt, yb, ab, [-0.12, -0.14, -0.1])), face: live(f < 900 ? FOCUS : f < 930 ? YUCK : LAUGH, f, "q0") });
    actors.push(nb); prop(props, "bucket", "bk", bucketAt, qY(yb, 0, ab));
    { const k = Math.min(1, Math.max(0, (tb - 0.45) / 0.3)); if (k > 0) fx.pours.push({ p: tipW(bucketAt, yb, ab, [0.17, 0.15, 0]), v: tipV(yb, ab, [0.9, 0, 0]), k, r: 0.05 }); }
    // the pot woman (a clothes-peg on her nose), south-west of it; the pot's handle faces her, its lip the hopper
    const np = stand("q1", NEIGH[1], hx - 1.1, hz + 0.95, WALK_Y, f, cam, { face: YUCK }), cp = new Ctx(NEIGH[1], np.at, cam);
    const yp = Math.atan2(-(hz - (hz + 0.4)), hx - (hx - 0.5)) + Math.PI, ap = 1.7 * tp;
    const potAt: P3 = lerp3([np.at[0] + 0.3, WALK_Y + 0.6, np.at[2] - 0.25], [hx - 0.5, top + 0.3, hz + 0.4], ramp(f, 918, 930));
    np.pose = stance({ at: [0, 0], turn: np.pose.turn, weight: -1, open: 0.05, lean: [0.1 * tp, -0.08 * tp], head: { turn: np.pose.head?.turn ?? 0, tilt: 0.03 + 0.12 * tp }, handR: [0, 0, 0], handL: [0, 0, 0], handRAt: cp.L(tipW(potAt, yp, ap, [0.16, 0.02, 0.06])), handLAt: cp.L(tipW(potAt, yp, ap, [0.06, -0.13, -0.08])), face: live(tp > 0.4 ? STRAIN : YUCK, f, "q1") });
    actors.push(np); prop(props, "pot", "pt", potAt, qY(yp, 0, ap)); { const n = cp.W(cp.nearFace(0, 2.5, 0.62)); prop(props, "pin", "pin", n, qY(faceYaw(n, cam))); }
    { const k = Math.min(1, Math.max(0, (tp - 0.45) / 0.3)); if (k > 0) fx.pours.push({ p: tipW(potAt, yp, ap, [-0.14, 0.14, 0]), v: tipV(yp, ap, [-0.8, 0, 0]), k, r: 0.04 }); }
    // the barrel pair, north of it: they lift the barrel onto the rim and tip it south, towards the lens — the big gush, which runs on
    // into the dive (cut at 975)
    const barrelAt: P3 = lerp3([hx, WALK_Y + 0.38 + 0.47 * ramp(f, 926, 934), hz - 1.0], [hx, top + 0.2, hz - 0.8], ramp(f, 934, 952)), ar = (Math.PI / 2) * (0.45 + 0.8 * tr) * ramp(f, 930, 946);
    [-1, 1].forEach((sd, i) => { const w = i ? NEIGH[7] : NEIGH[4], x = hx + 0.56 * sd, z = hz - 1.3 - 0.14 * i, key = "br" + i;
      const ca = Math.cos(ar), sa = Math.sin(ar), loc = (y: number, zz: number): P3 => [0, y * ca - zz * sa, y * sa + zz * ca];
      const r1 = loc(i ? -0.1 : 0.12, -0.05), r2 = loc(-0.36, -0.1), idle = 1 - ramp(f, 926, 934), wipe = idle * ramp(f, 868 + 9 * i, 874 + 9 * i) * (1 - ramp(f, 884 + 9 * i, 890 + 9 * i));
      const cw = new Ctx(w, [x, WALK_Y, z], cam);
      const hR: P3 = idle > 0.5 ? cw.W(wipe > 0.2 ? cw.nearFace(-0.6 * sd, 2.95 + 0.1 * Math.sin(f * 0.8), 0.35) : cw.nearFace(-0.45 * sd, 1.3 + 0.18 * Math.sin(f * 0.25 + i), 0.45)) : [barrelAt[0] + 0.3 * sd, barrelAt[1] + r1[1], barrelAt[2] + r1[2]];
      const hL: P3 = idle > 0.5 ? cw.W(cw.nearFace(0.5 * sd, 1.25 + 0.15 * Math.sin(f * 0.25 + i + 1), 0.45)) : [barrelAt[0] + 0.22 * sd, barrelAt[1] + r2[1], barrelAt[2] + r2[2]];
      actors.push(stand(key, w, x, z, WALK_Y, f, cam, { face: f > 962 ? LAUGH : f > 950 ? YUCK : f > 930 ? STRAIN : FOCUS, drop: 0.08 * ramp(f, 926, 932) * (1 - ramp(f, 934, 946)) + 0.03 * Math.sin(f * 0.6 + i), lean: [0, 0.18 * tr], hRW: hR, hLW: hL, tilt: 0.06 * Math.sin(f * 0.15 + i) })); });
    prop(props, "barrel", "bar", barrelAt, qY(0, ar, 0));
    { const c = Math.cos(ar), sn = Math.sin(ar), k = Math.min(1, Math.max(0, (tr - 0.35) / 0.3)) * (1 - ramp(f, 962, 968)); if (k > 0.02) fx.pours.push({ p: [barrelAt[0], barrelAt[1] + 0.38 * c, barrelAt[2] + 0.38 * sn], v: [0, 1.1 * c, 1.1 * sn], k, r: 0.1 }); }
    fx.black = ramp(f, 967, 974);
    // the queue behind, each with a bucket or a pot, shuffling one place up
    [[NEIGH[0], -6.6], [NEIGH[3], -7.6], [NEIGH[6], -8.6], [NEIGH[5], -9.4], [CROWD[5], -10.3], [CROWD[13], -11.1]].forEach(([w, x], i) => {
      const zq = -2.6 - 0.2 * (i % 2), x0 = (x as number) - 0.9, f0 = 872 + 3 * i, done = f0 + 2 * 10.6 + 3;
      const a = f < done && f >= f0 ? walker("qq" + i, w as Who, plan(f0, [x0, zq], [x as number, zq], 2), f, cam, WALK_Y, { face: i % 2 ? YUCK : FOCUS, hR: [0.35, 0.5, 0.45], hL: [-0.35, 0.5, 0.45] })
        : stand("qq" + i, w as Who, f < f0 ? x0 : (x as number), zq, WALK_Y, f, cam, { face: i % 2 ? YUCK : f > 958 ? LAUGH : FOCUS, look: 0.08 + 0.15 * Math.sin(f * 0.05 + i), hR: [0.35, 0.5, 0.45], hL: [-0.35, 0.5, 0.45] });
      actors.push(a); const h = lerp3(handW(a, "R"), handW(a, "L"), 0.5); prop(props, i % 2 ? "pot" : "bucket", "qb" + i, [h[0], h[1] - 0.12, h[2]], qY(0)); });
    return { actors, props, fx };
  }

  // I · J · K · Q · L — dawn on the plain
  if (f < 1643) {
    const sink = MUD_Y - 0.07, mk = T.muddy;
    if (f < 1204) {
      // the pushers march with the tower to the drums; it stops; they shove, feet churning in the mud; it drops; they reel back
      [0, 1, 2, 3].forEach((i) => { const [wx, dx] = PAIR[i], hard = ramp(f, 1092, 1102) * (1 - 0.6 * ramp(f, 1186, 1196)), rg = f >= 1096 && f < 1166 ? 0.15 * Math.sin(f * 0.32 + i * 1.3) * (1 - ramp(f, 1128, 1138)) : 0, g1 = wheelGrip(T, wx, 1, 0.88 - 0.1 * hard + rg, dx - 0.1), g2 = wheelGrip(T, wx, 1, 1.0 - 0.08 * hard - rg, dx + 0.1);
        const x = wx + dx + T.x, z = g1[2] + 0.62 + 0.15 * hard, y = fl(x, z) > 0 ? sink : 0, reel = ramp(f, 1168 + i, 1174 + i) * (1 - ramp(f, 1190, 1200));
        const face = f < 1049 ? STRAIN : f < 1092 ? PUZZLED : f < 1166 ? STRAIN : SHOCK;
        if (f < 1049) { const z0 = towerAt(975).z + 5.6 + 1.55 + 0.62, pl = plan(975 - (i % 2) * 5, [x, z0], [x, STUCK.z + 5.6 + 1.55 + 0.62], 8);
          actors.push(walker("s" + i, SOLDIERS[i], pl, f, cam, fl(x, z) > 0 ? sink : 0, { face, lean: [0, -0.3], hRW: g1, hLW: g2, floor: fl(x, z) })); }
        else if (f >= 1096 && f < 1166) { const turn = ramp(f, 1096 + 2 * i, 1104 + 2 * i), zb = z - 0.3 * turn - 0.15 * hard * turn, c = new Ctx(SOLDIERS[i], [x, y, zb], cam), heave = Math.sin(f * 0.3 + i * 1.7);
          actors.push(march("s" + i, SOLDIERS[i], x, zb, y, 1100 + 3 * i, 1166, 0, f, cam, { face: STRAIN, lean: [0.1 * Math.sin(f * 0.5 + i), -0.32 * turn - 0.1 * heave],
            hRW: lerp3(g1, c.W(c.nearFace(-0.5, 1.0 + 0.12 * heave, 0.38)), turn), hLW: lerp3(g2, c.W(c.nearFace(0.5, 1.0 - 0.12 * heave, 0.38)), turn), floor: fl(x, zb), style: muddy(SOLDIERS[i], mk) }, 0.3)); }
        else if (f >= 1049 && f < 1096) { const c = new Ctx(SOLDIERS[i], [x, y, z], cam), shrug = ramp(f, 1054 + 3 * i, 1060 + 3 * i) * (1 - ramp(f, 1072 + 2 * i, 1080 + 2 * i)), regrip = ramp(f, 1080 + 2 * i, 1090);
          const sR = c.W(c.nearFace(-0.85, 1.9, 0.45)), sL = c.W(c.nearFace(0.85, 1.9, 0.45));
          actors.push(stand("s" + i, SOLDIERS[i], x, z, y, f, cam, { face: shrug > 0.5 ? PUZZLED : f < 1080 ? SHOCK : STRAIN, look: 0.3 * Math.sin(f * 0.12 + i), lean: [0, -0.3 * (1 - shrug)], drop: -0.05 * shrug,
            hRW: lerp3(lerp3(g1, sR, shrug), g1, regrip), hLW: lerp3(lerp3(g2, sL, shrug), g2, regrip), floor: fl(x, z), style: muddy(SOLDIERS[i], mk) })); }
        else { const c = new Ctx(SOLDIERS[i], [x, y, z], cam);
          actors.push(stand("s" + i, SOLDIERS[i], x, z, y, f, cam, { face, lean: [0, -0.3 - 0.25 * hard + 0.6 * reel], hRW: reel > 0.3 ? c.W(c.nearFace(-0.75, 2.8, 0.4)) : g1, hLW: reel > 0.3 ? c.W(c.nearFace(0.75, 2.8, 0.4)) : g2, floor: fl(x, z), style: muddy(SOLDIERS[i], mk), weight: i % 2 ? 1 : -1 })); } });
      if (f < 1085) [0, 1].forEach((i) => { const x = T.x + 11.5 + i * 1.3, zA = STUCK.z + 4 - i * 4, beat = f < 1049 ? Math.abs(Math.sin(f * 0.42 + i)) : 0.3;
        const pl = plan(975, [x, zA + 4], [x, zA], 8), y = fl(x, zA) > 0 ? sink : 0;
        const a = f < 1049 ? walker("d" + i, DRUMMERS[i], pl, f, cam, y, { face: CHEER, hR: [0.35, 0.7 + 0.35 * beat, 0.5], hL: [-0.35, 0.7 + 0.35 * (1 - beat), 0.5], floor: fl(x, zA) })
          : stand("d" + i, DRUMMERS[i], x, zA, y, f, cam, { face: PUZZLED, look: 0.3 * Math.sin(f * 0.1 + i), hR: [0.55, 0.55 + 0.35 * Math.max(0, Math.sin((f - 1049) * 0.3 + i)) * (f < 1070 ? 1 : 0), 0.5], hL: [-0.6, 0.75 + 0.18 * Math.sin(f * 0.2 + i), 0.45], floor: fl(x, zA) });
        actors.push(a); prop(props, "drum", "dr" + i, [a.at[0], a.at[1] + 0.62, a.at[2]], qY(0)); });
      if (f >= 1085) { // the officer behind them, waving them on
        const x = -6.9, z = STUCK.z + 10.6, y = fl(x, z) > 0 ? sink : 0, c = new Ctx(SOLDIERS[4], [x, y, z], cam), w = Math.sin(f * 0.45), go = f < 1166 ? 1 : 0;
        actors.push(stand("off", SOLDIERS[4], x, z, y, f, cam, { face: go ? STRAIN : SHOCK, tilt: 0.1 * w * go, hRW: go ? c.W(c.nearFace(-0.95 - 0.3 * w, 2.4 + 0.45 * w, 0.4)) : c.W(c.nearFace(-0.7, 2.9, 0.4)), hLW: go ? c.W(c.nearFace(0.5, 1.4, 0.5)) : c.W(c.nearFace(0.7, 2.9, 0.4)),
          floor: fl(x, z), style: muddy(SOLDIERS[4], mk) })); }
      fx.wave = f >= 1168 ? (f - 1168) : -1; fx.splat = f >= 1178 ? f - 1178 : -1;
      return { actors, props, fx };
    }
    if (f < 1540) { // K · Q: the muddy soldier, puzzled; the glassy tower shows its few wheels; the macro of the sinking wheel
      fx.xray = on(f, 1288, 1310) * (1 - on(f, 1352, 1366)); fx.contact = on(f, 1322, 1338) * (1 - on(f, 1354, 1366));
      const stare = ramp(f, 1210, 1220), x = 10.4, z = 15.9, c = new Ctx(SOLDIERS[0], [x, sink, z], cam), flick = f < 1219 ? Math.sin(f * 1.2) : 0, up = ramp(f, 1222, 1228) * (1 - ramp(f, 1246, 1252)), shrug = ramp(f, 1251, 1257) * (1 - ramp(f, 1280, 1290));
      const hR: P3 = up > 0 ? c.W(lerp3(c.nearFace(-0.6, 1.4, 0.4), c.nearFace(-1.25, 3.3, 0.5), up)) : shrug > 0 ? c.W(c.nearFace(-1.1, 2.25, 0.45)) : c.W(c.nearFace(-0.6, 1.4 + 0.25 * flick + 0.2 * Math.sin(f * 0.15) * (f > 1290 ? 1 : 0), 0.45));
      const hL: P3 = shrug > 0 ? c.W(c.nearFace(1.1, 2.25, 0.45)) : c.W(c.nearFace(0.55, 1.35 - 0.25 * flick + 0.18 * Math.sin(f * 0.17 + 1) * (f > 1290 ? 1 : 0), 0.45));
      actors.push(stand("s0", SOLDIERS[0], x, z, sink, f, cam, { face: f < 1219 ? PUZZLED : f < 1237 ? LOOKUP : f < 1251 ? SHOCK : TIRED, look: 0.5 * stare, floor: MUD_Y, style: muddy(SOLDIERS[0], 1), tilt: f > 1237 && f < 1251 ? 0.15 : 0.03 + 0.05 * Math.sin(f * 0.13),
        drop: -0.06 * shrug, hRW: hR, hLW: hL }));
      // in Q (the wheel macro) they stand stuck along the right flank, behind the wheel, in the lens
      [1, 2, 3].forEach((i) => { const q = f >= 1405, xx = (q ? [0, 9.3, 9.0, 9.25] : [0, 1.2, 4.8, -2.0])[i] + T.x, zz = T.z + (q ? [0, 2.8, 0.4, -2.0][i] : 5.6 + 3.0 + 0.4 * (i % 2)), cc = new Ctx(SOLDIERS[i], [xx, sink, zz], cam), ph = f * (0.18 + 0.03 * i) + i * 2, shk = Math.sin(ph * 4) * Math.max(0, Math.sin(ph));
        const tug = Math.max(0, Math.sin(f * 0.09 + i * 1.7));
        actors.push(stand("s" + i, SOLDIERS[i], xx, zz, sink, f, cam, { face: tug > 0.7 ? STRAIN : TIRED, floor: MUD_Y, style: muddy(SOLDIERS[i], 1), drop: 0.1 + 0.08 * tug, lean: [0.05 * Math.sin(ph), 0.12 * tug],
          hRW: cc.W(cc.nearFace(-0.62, 1.2 + 0.5 * shk + 0.45 * tug, 0.45)), hLW: cc.W(cc.nearFace(0.62, 1.2 - 0.45 * shk + 0.45 * tug, 0.45)) })); });
      return { actors, props, fx };
    }
    // L · they push («ni adelante»), feet churning; then hang back on the wheels and pull («ni atrás»); one slips and sits down in the mud
    const push = Math.max(ramp(f, 1554, 1560) * (1 - ramp(f, 1584, 1590)), ramp(f, 1600, 1606) * (1 - ramp(f, 1614, 1618))), pull = ramp(f, 1618, 1624) * (1 - ramp(f, 1636, 1642)), spit = f < 1556 ? ramp(f, 1540, 1546) * (1 - ramp(f, 1550, 1556)) : 0, alarm = ramp(f, 1590, 1594) * (1 - ramp(f, 1598, 1602));
    [0, 1, 2, 3].forEach((i) => { const [wx, dx] = PAIR[i], g1 = wheelGrip(T, wx, 1, 0.88 - 0.1 * push + 0.05 * pull, dx - 0.1), g2 = wheelGrip(T, wx, 1, 1.0 + 0.04 * pull, dx + 0.1), x = wx + dx + T.x, z = g1[2] + 0.62 + 0.12 * pull;
      const face = push > 0.2 || pull > 0.2 ? STRAIN : f < 1590 ? SHOCK : TIRED;
      if (i === 3 && f >= 1630) { const c = new Ctx(SOLDIERS[i], [x, sink, z + 0.4], cam); actors.push(sit("s" + i, SOLDIERS[i], x, z + 0.4, sink, 0.1, f, cam, { heading: c.az, face: f < 1636 ? SHOCK : TIRED, floor: MUD_Y, style: muddy(SOLDIERS[i], 1), hR: [0.5, 0.1, 0.3], hL: [-0.5, 0.1, 0.3] })); return; }
      const c = new Ctx(SOLDIERS[i], [x, sink, z], cam);
      if (push > 0.05 && f < 1616) { const a0 = f < 1592 ? 1554 : 1600, a1 = f < 1592 ? 1590 : 1616;
        actors.push(march("s" + i, SOLDIERS[i], x, z, sink, a0 + 2 * i, a1, Math.PI, f, cam, { face, lean: [0.05 * Math.sin(f * 0.5 + i), -0.3 - 0.25 * push - 0.06 * Math.sin(f * 0.4 + i)], hRW: g1, hLW: g2, floor: MUD_Y, style: muddy(SOLDIERS[i], 1) })); }
      else { const hR = spit > 0 ? c.W(c.nearFace(-0.15, 2.0 + 0.3 * spit, 0.85)) : alarm > 0 ? c.W(c.nearFace(-0.85, 2.0, 0.4)) : g1, hL = spit > 0 ? c.W(c.nearFace(0.15, 2.0 + 0.3 * spit, 0.85)) : alarm > 0 ? c.W(c.nearFace(0.85, 2.0, 0.4)) : g2;
        actors.push(stand("s" + i, SOLDIERS[i], x, z, sink, f, cam, { face: alarm > 0.5 ? SHOCK : spit > 0.5 ? DETER : face, look: alarm > 0 ? 0.3 : 0.08, lean: [0, (-0.3 - 0.25 * push) * (1 - spit) + 0.55 * pull], drop: (i === 3 ? 0.25 * ramp(f, 1624, 1630) : 0) + 0.06 * Math.sin(f * 0.45 + i) * pull, hRW: hR, hLW: hL, floor: MUD_Y, style: muddy(SOLDIERS[i], 1) })); } });
    return { actors, props, fx };
  }

  // M · the king at the bow: arms crossed, a huff («harto»), both arms up («levantó el sitio»), the finger at the sea
  if (f < 1710) {
    const d = shipBack(fIn), p = shipW(12.6, SHIP_DECK, 0, d), c = new Ctx(KING, [p[0], p[1], p[2]], cam);
    const at: P3 = [p[0], p[1], p[2]], huff = ramp(f, 1655, 1662) * (1 - ramp(f, 1672, 1676)), up = ramp(f, 1675, 1681) * (1 - ramp(f, 1692, 1696)), point = ramp(f, 1696, 1704);
    const via = (a: P3, b: P3, t: P3, k: number): P3 => lerp3(lerp3(a, b, Math.min(1, k * 2)), t, Math.max(0, k * 2 - 1));
    const fist = ramp(f, 1645, 1649) * (1 - ramp(f, 1654, 1658));
    const hR: P3 = fist > 0 ? lerp3(c.nearFace(0.3, 1.62, 0.46), c.nearFace(-0.85, 2.3 + 0.2 * Math.sin(f * 1.3), 0.4), fist) : point > 0 ? via(c.nearFace(0.3, 1.62, 0.46), c.nearFace(-0.95, 1.8, 0.4), c.nearFace(-1.15, 2.5, 0.3), point) : up > 0 ? via(c.nearFace(0.3, 1.62, 0.46), c.nearFace(-0.95, 1.8, 0.4), c.nearFace(-0.95, 3.1, 0.3), up) : c.nearFace(0.3, 1.62 + 0.05 * huff, 0.46);
    const hL: P3 = up > 0 ? via(c.nearFace(-0.3, 1.56, 0.52), c.nearFace(0.95, 1.8, 0.4), c.nearFace(0.95, 3.1, 0.3), up) : c.nearFace(-0.3, 1.56 + 0.05 * huff, 0.52);
    actors.push(stand("king", KING, at[0], at[2], at[1], f, cam, { face: f < 1655 ? SOUR : f < 1675 ? HUFF : f < 1696 ? SHOCK : HUFF, drop: -0.1 * huff, look: 0.08, tilt: 0.12 * huff, hRW: c.W(hR), hLW: c.W(hL) }));
    return { actors, props, fx };
  }

  // N · noon in the agora: the tower as a trophy; the architect bounces and waves his purse; the crowd cheers, fists up
  {
    const ax = TROPHY.x + 1.8, az = TROPHY.z + 11.6, y = PAVE_Y, c = new Ctx(ARCH, [ax, y, az], cam), wave = Math.sin(f * 0.35);
    const arch = stand("arch", ARCH, ax, az, y, f, cam, { face: f < 1733 ? PROUD : f < 1759 ? SMUG : LAUGH, drop: bounce(f, 0, 0.1), tilt: 0.06 * wave, hRW: c.W(c.nearFace(-0.62 - 0.12 * wave, 2.75, 0.35)), hL: [-0.5, 0.45, 0.25] });
    actors.push(arch); const h = handW(arch, "R"); prop(props, "purse", "purse", [h[0], h[1] + 0.1, h[2]], qY(faceYaw(h, cam)));
    fx.clap = 1;
    [[NEIGH[0], -2.4, -0.6], [NEIGH[1], 3.4, -1.2], [NEIGH[3], -4.0, 0.6], [NEIGH[5], 2.2, 0.3], [PRIESTS[0], 5.0, -0.2], [MAGIS, -1.3, -1.8], [NEIGH[7], 4.4, 1.0],
      [CROWD[1], -5.4, -1.4], [CROWD[3], 6.2, -1.6], [CROWD[6], -3.2, -2.6], [CROWD[9], 1.0, -2.8], [CROWD[11], 3.6, -3.0]].forEach(([w, dx, dz], i) => {
      const x = ax + (dx as number), z = az + (dz as number), cc = new Ctx(w as Who, [x, y, z], cam), sour = w === MAGIS, [hr, hl] = cheerHands(cc, f, i);
      actors.push(stand("cr" + i, w as Who, x, z, y, f, cam, { face: sour ? SOUR : i % 3 ? CHEER : LAUGH, drop: sour ? 0 : bounce(f, i), tilt: sour ? -0.06 : 0.05 * Math.sin(f * 0.3 + i),
        hRW: sour ? cc.W(cc.nearFace(0.25, 1.5 + 0.14 * Math.sin(f * 0.22), 0.5)) : hr, hLW: sour ? cc.W(cc.nearFace(-0.25, 1.45 + 0.14 * Math.sin(f * 0.22), 0.55)) : hl })); });
    return { actors, props, fx };
  }
}
export { MUD_Y };

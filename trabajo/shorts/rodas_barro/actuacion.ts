// La torre del barro · THE ACTING: who is on screen, where, in what pose, holding what. A pure function of the frame.
// Positions are world metres; poses are in the actor's own D units round its `at` (the kit's card characters).
// RULES R1: every actor carries `floor`, the height of the real surface under its feet (floorY), so the film lays its shadow there.
import * as THREE from "three";
import { type Pose3, type V3, type Face } from "../../kit/character/skeleton";
import { ramp, mix, blinkAt, stepWalk, talk, type Word, type StepPlan } from "../../kit/character/motion";
import type { Style3 } from "../../kit/character/build";
import { stance, seated, dl } from "./cuerpo";
import { ARCH, FOREIGN, MAGIS, KING, SOLDIERS, DRUMMERS, NEIGH, PRIESTS, type Who } from "./reparto";
import { view, shipW } from "./camara";
import { filmF, towerAt, mudAt, type TowerState } from "./pistas";
import { THUMB, D_SCALE, HAUL, HOPPER, TABLE, COURT, TROPHY, STUCK, MUD_Y, STEP_Y, WALK_Y, PAVE_Y, SHIP_DECK, floorY } from "./layout";
import WORDS from "./words_es.json";

export type Q4 = [number, number, number, number];
export type PropKind = "torch" | "bucket" | "pot" | "barrel" | "purse" | "model" | "drum" | "stool" | "pin";
export type Prop = { kind: PropKind; key: string; pos: V3; quat: Q4; scale?: number; k?: number; droop?: number };
export type Actor = { key: string; who: Who; at: V3; floor: number; pose: Pose3; cam: V3; S: number; hat?: { up?: number; tilt?: number }; style?: Partial<Style3> };
export type Fx = { pull: number; model: number; wave: number; clap: number };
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
  return { key, who, at, floor: y, pose, cam, S: c.S, hat: o.hat, style: o.style };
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
export const PULLH = (f: number): [P3, P3] => { const p = (f * 2 * Math.PI * 39) / 1872, a = 0.11 * Math.sin(p), b = 0.11 * Math.sin(p + Math.PI);
  return [[HAUL.x - 0.3, STEP_Y + 0.92 + a, HAUL.z + 0.45 + 0.04 * Math.cos(p)], [HAUL.x - 0.24, STEP_Y + 1.1 + b, HAUL.z + 0.55 - 0.04 * Math.cos(p)]]; };
function hauler(f: number, cam: P3, face: Face = DETER): Actor {
  const [h1, h2] = PULLH(f), c = new Ctx(ARCH, [HAUL.x, STEP_Y, HAUL.z], cam);
  return stand("arch", ARCH, HAUL.x, HAUL.z, STEP_Y, f, cam, { off: 0, lean: [0, -0.2 - 0.04 * Math.sin((f * 2 * Math.PI * 39) / 1872)], face, hRW: h1, hLW: h2, eR: dl(c.az, 1, -0.5, 0), eL: dl(c.az, -1, -0.5, 0), weight: 1 });
}

// ---------- the cast, frame by frame ----------
export function cast(fIn: number): Cast {
  const f = filmF(fIn), cam = camOf(fIn), actors: Actor[] = [], props: Prop[] = [], fx: Fx = { pull: 0, model: 0.45, wave: -1, clap: 0 };
  const T = towerAt(fIn), mud = mudAt(fIn);
  const fl = (x: number, z: number) => floorY(x, z, mud.show ? mud.k : 0);

  if (fIn === THUMB) { // the thumbnail: the soldiers pushing in the mud, the leaning tower (its own frame)
    const t = towerAt(1600);
    [0, 1, 2, 3].forEach((i) => { const [wx, dx] = PAIR[i], g1 = wheelGrip(t, wx, 1, 0.88, dx - 0.1), g2 = wheelGrip(t, wx, 1, 1.0, dx + 0.1), x = wx + dx + t.x, z = g1[2] + 0.62;
      actors.push(stand("s" + i, SOLDIERS[i], x, z, MUD_Y - 0.07, f, cam, { face: [SHOCK, STRAIN, SCARED, STRAIN][i], lean: [0, -0.32], hRW: g1, hLW: g2, floor: MUD_Y, style: muddy(SOLDIERS[i], 1) })); });
    // two muddy soldiers close to the lens, in the mud, the leaning tower behind them
    actors.push(stand("t4", SOLDIERS[4], -9.9, 37.2, MUD_Y - 0.07, f, cam, { face: SHOCK, floor: MUD_Y, style: muddy(SOLDIERS[4], 1) }));
    actors.push(stand("t5", SOLDIERS[5], -8.75, 37.7, MUD_Y - 0.07, f, cam, { face: SHOCK, floor: MUD_Y, style: muddy(SOLDIERS[5], 1) }));
    return { actors, props, fx };
  }

  // A · B · O — night on the walk: the architect hauls the chain; the neighbours come, hold their noses, call him mad
  if (f < 184 || f >= 1799) {
    fx.pull = (f * 2 * Math.PI * 39) / 1872;
    actors.push(hauler(f, cam, f >= 105 && f < 184 ? (f > 150 ? SIDE : DETER) : DETER));
    if (f >= 105 && f < 184) {
      const marks: [number, number][] = [[2.4, -3.05], [3.35, -3.5], [4.25, -2.7]], who = [NEIGH[0], NEIGH[3], NEIGH[6]];
      marks.forEach((m, i) => { const key = "nb" + i, f0 = 105 + i * 6, pl = plan(f0, [m[0] + 5.5, m[1]], m, 6), arrive = f0 + 6 * 10.6;
        let a: Actor;
        if (f < arrive) a = walker(key, who[i], pl, f, cam, WALK_Y, { face: PUZZLED, hRW: undefined, hR: [0.4, 0.75, 0.35] });
        else { const c = new Ctx(who[i], [m[0], WALK_Y, m[1]], cam), pinch = ramp(f, 132 + i * 3, 140 + i * 3), tap = i === 1 ? ramp(f, 158, 164) : 0;
          a = stand(key, who[i], m[0], m[1], WALK_Y, f, cam, { face: pinch > 0.5 ? (tap > 0.5 ? SLY : YUCK) : PUZZLED, off: 0.4,
            hR: [0.4, 0.75, 0.35], hLW: c.W(tap > 0 ? c.nearFace(0.62, 2.7 + 0.05 * Math.sin(f * 0.9), 0.5) : lerp3(c.nearFace(0.5, 1.6, 0.3), c.nearFace(0.0, 2.45, 0.95), pinch)) }); }
        actors.push(a); const h = handW(a, "R"); prop(props, "torch", "tor" + i, [h[0], h[1] + 0.25, h[2]], qY(0, 0, 0.15)); });
    }
    return { actors, props, fx };
  }

  // C · noon under the stoa: the magistrate takes the purse out of the architect's hand
  if (f < 258) {
    const ax = TABLE.x - 3.0, az = TABLE.z + 1.0, mx = TABLE.x - 4.25, mz = TABLE.z + 0.6, y = fl(ax, az);
    const grab = ramp(f, 222, 236), off = ramp(f, 236, 248);
    const ca = new Ctx(ARCH, [ax, y, az], cam), cm = new Ctx(MAGIS, [mx, y, mz], cam);
    const purseA: P3 = ca.W(ca.nearFace(-0.35, 1.55, 0.55)), purseM: P3 = cm.W(cm.nearFace(-0.62, 1.4 + 0.25 * (1 - off), 0.4));
    const pp = grab < 1 ? purseA : lerp3(purseA, purseM, off);
    const arch = stand("arch", ARCH, ax, az, y, f, cam, { off: -0.35, face: f < 225 ? PROUD : f < 238 ? SHOCK : SOUR, hRW: f < 236 ? [pp[0], pp[1] - 0.06, pp[2]] : ca.W(ca.nearFace(-0.45, 1.5, 0.55)), hL: [-0.5, 0.35, 0.15] });
    const magis = stand("magis", MAGIS, mx, mz, y, f, cam, { off: 0.4, face: talking(f < 225 ? SMUG : SMUG, f, 999, 999), hRW: lerp3(cm.W(cm.nearFace(-0.55, 0.45, 0.2)), [pp[0] + 0.02, pp[1] + 0.05, pp[2]], grab), hL: [-0.55, 0.5, 0.3] });
    actors.push(arch, magis); prop(props, "purse", "purse", pp, qY(faceYaw(pp, cam)));
    return { actors, props, fx };
  }

  // D · the foreigner's model: the crane grabs the tiny tower and swings it over the wall; applause; the purse goes to him
  if (f < 406) {
    fx.model = Math.min(1, Math.max(0, (f - 300) / 50));
    const y = PAVE_Y, fx0 = TABLE.x - 0.35, fz0 = TABLE.z - 1.05;
    const cf = new Ctx(FOREIGN, [fx0, y, fz0], cam), give = ramp(f, 380, 394);
    const foreign = stand("foreign", FOREIGN, fx0, fz0, y, f, cam, { face: f < 340 ? talking(PROUD, f, 258, 340) : LAUGH, off: 0.2,
      hRW: f < 370 ? [TABLE.x - 0.9 + 0.1 * Math.sin(f * 0.1), TABLE.h + 0.55, TABLE.z - 0.4] : cf.W(cf.nearFace(-0.55, 1.2, 0.5)), hL: f < 340 ? [-0.45, 0.4 + 0.1 * Math.sin(f * 0.2), 0.3] : [-0.5, 1.4, 0.35] });
    const mx = TABLE.x - 2.2, mz = TABLE.z - 0.25, cm = new Ctx(MAGIS, [mx, y, mz], cam);
    const to = handW(foreign, "R"), from = cm.W(cm.nearFace(-0.6, 1.0, 0.4)), pp = lerp3(from, [to[0], to[1] + 0.04, to[2]], give);
    const magis = stand("magis", MAGIS, mx, mz, y, f, cam, { off: 0.35, face: f > 370 ? SMUG : AWE, hRW: [pp[0] - 0.03, pp[1] + 0.05, pp[2]], hL: [-0.5, 0.4, 0.3] });
    const arch = stand("arch", ARCH, TABLE.x + 1.45, TABLE.z + 1.0, y, f, cam, { off: -0.3, face: f > 388 ? SOUR : NO, hR: [0.32, 1.0, 0.42], hL: [-0.32, 1.0, 0.42] });
    actors.push(foreign, magis, arch); prop(props, "purse", "purse", pp, qY(faceYaw(pp, cam)));
    // the crowd: amazed, then clapping when the tiny tower lands inside
    const clap = ramp(f, 345, 352) * (1 - ramp(f, 384, 392)); fx.clap = clap;
    [[NEIGH[0], -3.6, -3.2], [NEIGH[1], 2.8, -3.6], [NEIGH[3], 0.9, -3.9], [NEIGH[7], -1.6, -4.4], [NEIGH[5], 1.9, -2.8]].forEach(([w, dx, dz], i) => {
      const x = TABLE.x + (dx as number), z = TABLE.z + (dz as number), c = new Ctx(w as Who, [x, y, z], cam), s = clap * (0.5 + 0.5 * Math.sin(f * 1.1 + i));
      actors.push(stand("cr" + i, w as Who, x, z, y, f, cam, { face: clap > 0.1 ? LAUGH : AWE, hRW: c.W(c.nearFace(-0.08 - 0.12 * s, 1.85, 0.6)), hLW: c.W(c.nearFace(0.08 + 0.12 * s, 1.85, 0.6)) })); });
    return { actors, props, fx };
  }

  // E · the plain at dusk: four soldiers push the rear wheels, two drummers walk beside
  if (f < 559) {
    const steps = Math.ceil((559 - 406) / 10.6) + 1;
    [0, 1, 2, 3].forEach((i) => { const g = wheelGrip(T, WX[i], 1, 0.92, -0.1), z0 = towerAt(406).z, z1 = towerAt(559).z, ox = WX[i] + T.x;
      const pl = plan(406 - (i % 2) * 5, [ox, z0 + 5.6 + 1.55 + 0.6], [ox, z1 + 5.6 + 1.55 + 0.6], steps);
      const a = walker("s" + i, SOLDIERS[i], pl, f, cam, 0, { face: STRAIN, lean: [0, -0.3], hRW: g, hLW: [g[0] + 0.24, g[1] + 0.1, g[2]] }); actors.push(a); });
    [0, 1].forEach((i) => { const z0 = towerAt(406).z, z1 = towerAt(559).z, x = T.x - 11 - i * 1.4, pl = plan(406, [x, z0 + 2 - i * 4], [x, z1 + 2 - i * 4], steps);
      const beat = Math.abs(Math.sin(f * 0.42 + i));
      const a = walker("d" + i, DRUMMERS[i], pl, f, cam, 0, { face: CHEER, hR: [0.35, 0.7 + 0.35 * beat, 0.5], hL: [-0.35, 0.7 + 0.35 * (1 - beat), 0.5] }); actors.push(a);
      const hp = add(a.at, [0, 0.55, 0]); prop(props, "drum", "dr" + i, [hp[0], 0.62, hp[2]], qY(0)); });
    return { actors, props, fx };
  }

  // F · the walk at dusk: the neighbours shove the foreigner to the parapet; he looks back at the tower, gulps; his model snaps
  if (f < 697) {
    const fx0 = 7.85, z = mix(-2.9, -1.45, ramp(f, 559, 600)), cf = new Ctx(FOREIGN, [fx0, WALK_Y, z], cam);
    const looks = f > 600 && f < 640;
    const foreign = stand("foreign", FOREIGN, fx0, z, WALK_Y, f, cam, { face: f < 600 ? SCARED : looks ? LOOKUP : f < 660 ? GULP : SHOCK, lean: [0, f < 600 ? 0.18 : 0], look: 0.08,
      hRW: cf.W(cf.nearFace(-0.3, 1.25, 0.55)), hLW: cf.W(cf.nearFace(0.3, 1.25, 0.55)) });
    actors.push(foreign);
    const hm = lerp3(handW(foreign, "R"), handW(foreign, "L"), 0.5);
    prop(props, "model", "model6", [hm[0], hm[1] - 0.02, hm[2]], qY(faceYaw(hm, cam) + 0.6), 0.42, { k: 0.15, droop: ramp(f, 672, 682) });
    [[NEIGH[2], 6.75, -2.95], [NEIGH[4], 8.95, -2.9], [NEIGH[1], 6.95, -2.05]].forEach(([w, x, zz], i) => {
      const shove = ramp(f, 559, 566) * (1 - ramp(f, 598, 606)), zz2 = (zz as number) + 1.2 * ramp(f, 559, 600), c = new Ctx(w as Who, [x as number, WALK_Y, zz2], cam);
      const back = cf.W(cf.nearFace(0.25 * (i - 1), 1.3, -0.25));
      actors.push(stand("nf" + i, w as Who, x as number, zz2, WALK_Y, f, cam, { face: talking(SOUR, f, 559, 612), lean: [0, 0.2 * shove],
        hRW: shove > 0.3 ? [back[0] + 0.1, back[1], back[2] - 0.05] : c.W(c.nearFace(-0.5, 1.6 + (i === 1 ? 0.6 * ramp(f, 612, 620) : 0), 0.4)), hL: shove > 0.3 ? [-0.3, 1.0, 0.6] : [-0.5, 0.4, 0.2] })); });
    return { actors, props, fx };
  }

  // G · the courtyard: the whole city on its knees; he sits, arms crossed, shakes his head, raises a finger, points at the tower
  if (f < 850) {
    const ax = COURT.x0 + 8.5, az = COURT.z0 + 5.6, y = 0;
    const shake = f > 745 && f < 785 ? 0.22 * Math.sin((f - 745) * 0.45) : 0, finger = ramp(f, 790, 800), point = ramp(f, 828, 840);
    const c = new Ctx(ARCH, [ax, y, az], cam);
    const archA = sit("arch", ARCH, ax, az, y, 0.48, f, cam, { heading: 0.2, face: f < 790 ? NO : f < 828 ? SIDE : talking(SIDE, f, 828, 850), look: 0.06 + shake,
      hRW: point > 0 ? c.W(lerp3(c.nearFace(-0.7, 2.3, 0.75), c.nearFace(-0.85, 3.2, 0.35), point)) : c.W(lerp3(c.nearFace(0.16, 1.62, 0.5), c.nearFace(-0.7, 2.3, 0.75), finger)),
      hLW: c.W(lerp3(c.nearFace(-0.16, 1.6, 0.52), c.nearFace(0.4, 1.4, 0.4), finger)) });
    actors.push(archA); prop(props, "stool", "stool", [ax, 0, az], qY(0));
    const kneel: [Who, number, number][] = [[MAGIS, 7.2, 8.0], [PRIESTS[0], 9.4, 8.3], [PRIESTS[1], 11.0, 8.9], [NEIGH[0], 6.0, 9.6], [NEIGH[3], 8.4, 10.3], [NEIGH[6], 10.4, 10.2], [NEIGH[2], 4.6, 8.6], [NEIGH[5], 12.0, 7.6]];
    kneel.forEach(([w, dx, dz], i) => { const x = COURT.x0 + dx, z = COURT.z0 + dz, cc = new Ctx(w, [x, 0, z], cam), bow = 0.5 + 0.5 * Math.sin(f * 0.16 + i * 1.3);
      const toArch = Math.atan2(ax - x, az - z), lean: [number, number] = [Math.sin(toArch) * 0.3 * bow, Math.cos(toArch) * 0.3 * bow];
      actors.push(stand("k" + i, w, x, z, 0, f, cam, { face: talking(PLEAD, f, 697, 790), turn: cc.face(toArch, 0.6), drop: 0.95, lean, hRW: cc.W(cc.nearFace(-0.07, 1.55 + 0.1 * bow, 0.55)), hLW: cc.W(cc.nearFace(0.07, 1.55 + 0.1 * bow, 0.55)) })); });
    return { actors, props, fx };
  }

  // H · night on the walk: the queue empties buckets, chamber pots and a barrel into the hopper
  if (f < 975) {
    const hx = HOPPER.x - 1.05, hz = HOPPER.z + 0.15, top = HOPPER.top;
    const tip = (a: number, b: number) => ramp(f, a, a + 8) * (1 - ramp(f, b - 6, b));
    // the bucket man (n2), the pot woman (n1, with the clothes-peg on her nose), the barrel pair (n4 + n7), the queue behind
    const tb = tip(900, 926), tp = tip(926, 950), tr = tip(948, 974);
    const nb = stand("q0", NEIGH[2], HOPPER.x - 0.1, HOPPER.z + 1.3, WALK_Y, f, cam, { face: YUCK, off: 0.3 }), cb = new Ctx(NEIGH[2], nb.at, cam);
    const bucketAt: P3 = lerp3(cb.W(cb.nearFace(-0.3, 1.0, 0.5)), [HOPPER.x - 0.1, top + 0.3, HOPPER.z + 0.45], tb);
    nb.pose = stance({ at: [0, 0], turn: nb.pose.turn, weight: 1, open: 0.05, head: nb.pose.head, handR: [0, 0, 0], handL: [0, 0, 0], handRAt: cb.L([bucketAt[0] + 0.12, bucketAt[1] + 0.2, bucketAt[2]]), handLAt: cb.L([bucketAt[0] - 0.12, bucketAt[1] + 0.05, bucketAt[2]]), face: live(f < 913 ? YUCK : FOCUS, f, "q0") });
    actors.push(nb); prop(props, "bucket", "bk", bucketAt, qY(0, 0, -1.9 * tb));
    const np = stand("q1", NEIGH[1], hx - 1.05, hz + 0.25, WALK_Y, f, cam, { face: YUCK, off: -0.2 }), cp = new Ctx(NEIGH[1], np.at, cam);
    const potAt: P3 = lerp3(cp.W(cp.nearFace(0.0, 1.35, 0.6)), [HOPPER.x - 0.45, top + 0.3, HOPPER.z - 0.2], tp);
    np.pose = stance({ at: [0, 0], turn: np.pose.turn, weight: -1, open: 0.05, head: np.pose.head, handR: [0, 0, 0], handL: [0, 0, 0], handRAt: cp.L([potAt[0] + 0.14, potAt[1] + 0.05, potAt[2]]), handLAt: cp.L([potAt[0] - 0.14, potAt[1] + 0.05, potAt[2]]), face: live(YUCK, f, "q1") });
    actors.push(np); prop(props, "pot", "pt", potAt, qY(0, 0, 1.7 * tp)); { const n = cp.W(cp.nearFace(0, 2.5, 0.62)); prop(props, "pin", "pin", n, qY(faceYaw(n, cam))); }
    const bz = hz - 0.4, bx0 = hx - 2.4, carry = ramp(f, 930, 948), barrelAt: P3 = lerp3([bx0, WALK_Y + 0.85, bz], [HOPPER.x - 0.5, top + 0.4, HOPPER.z - 0.1], ramp(f, 944, 956));
    [[NEIGH[4], -0.65], [NEIGH[7], 0.65]].forEach(([w, s], i) => { const x = barrelAt[0] + (s as number) * (i === 0 ? 1 : 0.9) - 0.1 * carry, z = bz - 0.05;
      const a = stand("br" + i, w as Who, Math.min(x, hx - 0.4), z, WALK_Y, f, cam, { face: f > 950 ? YUCK : STRAIN, lean: [0, 0] });
      const c = new Ctx(w as Who, a.at, cam); a.pose = stance({ at: [0, 0], turn: a.pose.turn, weight: 1, open: 0.05, head: a.pose.head, handR: [0, 0, 0], handL: [0, 0, 0],
        handRAt: c.L([barrelAt[0] + (s as number) * 0.32, barrelAt[1] + 0.05, barrelAt[2] + 0.12]), handLAt: c.L([barrelAt[0] + (s as number) * 0.32, barrelAt[1] - 0.1, barrelAt[2] - 0.12]), face: a.pose.face });
      actors.push(a); });
    prop(props, "barrel", "bar", barrelAt, qY(0, 0, Math.PI / 2 * (0.4 + 0.6 * tr)));
    [[NEIGH[0], -6.6], [NEIGH[3], -7.6], [NEIGH[6], -8.6], [NEIGH[5], -9.4]].forEach(([w, x], i) => {
      const a = stand("qq" + i, w as Who, x as number, -2.6 - 0.2 * (i % 2), WALK_Y, f, cam, { face: i % 2 ? YUCK : FOCUS, hR: [0.35, 0.5, 0.45], hL: [-0.35, 0.5, 0.45] }); actors.push(a);
      const h = lerp3(handW(a, "R"), handW(a, "L"), 0.5); prop(props, i % 2 ? "pot" : "bucket", "qb" + i, [h[0], h[1] - 0.12, h[2]], qY(0)); });
    return { actors, props, fx };
  }

  // I · J · K · L — dawn on the plain: the drums, the stop, the push, the sink, the wheels, the useless pushing
  if (f < 1643) {
    const sink = MUD_Y - 0.07, mk = T.muddy;
    if (f < 1204) {
      // the four pushers at the rear wheels; the drummers beside until the stop
      [0, 1, 2, 3].forEach((i) => { const [wx, dx] = PAIR[i], hard = ramp(f, 1092, 1102) * (1 - 0.6 * ramp(f, 1186, 1196)), g1 = wheelGrip(T, wx, 1, 0.88 - 0.1 * hard, dx - 0.1), g2 = wheelGrip(T, wx, 1, 1.0 - 0.08 * hard, dx + 0.1);
        const x = wx + dx + T.x, z = g1[2] + 0.62 + 0.15 * hard, y = fl(x, z) > 0 ? sink : 0, wobble = f > 1102 && f < 1166 ? 0.04 * Math.sin(f * 1.3 + i) : 0;
        const face = f < 1049 ? STRAIN : f < 1092 ? PUZZLED : f < 1166 ? STRAIN : f < 1210 ? SHOCK : SHOCK;
        if (f < 1049) { const z0 = towerAt(975).z + 5.6 + 1.55 + 0.62, pl = plan(975 - (i % 2) * 5, [x, z0], [x, STUCK.z + 5.6 + 1.55 + 0.62], 8);
          actors.push(walker("s" + i, SOLDIERS[i], pl, f, cam, fl(x, z) > 0 ? sink : 0, { face, lean: [0, -0.3], hRW: g1, hLW: g2, floor: fl(x, z) })); }
        else actors.push(stand("s" + i, SOLDIERS[i], x, z, y, f, cam, { face, lean: [0, -0.3 - 0.25 * hard + wobble], hRW: g1, hLW: g2, floor: fl(x, z), style: muddy(SOLDIERS[i], mk), weight: i % 2 ? 1 : -1 })); });
      if (f < 1085) [0, 1].forEach((i) => { const x = T.x - 11.5 - i * 1.3, zA = STUCK.z + 4 - i * 4, beat = f < 1049 ? Math.abs(Math.sin(f * 0.42 + i)) : 0.3;
        const pl = plan(975, [x, zA + 4], [x, zA], 8), y = fl(x, zA) > 0 ? sink : 0;
        const a = f < 1049 ? walker("d" + i, DRUMMERS[i], pl, f, cam, y, { face: f < 1049 ? CHEER : PUZZLED, hR: [0.35, 0.7 + 0.35 * beat, 0.5], hL: [-0.35, 0.7 + 0.35 * (1 - beat), 0.5], floor: fl(x, zA) })
          : stand("d" + i, DRUMMERS[i], x, zA, y, f, cam, { face: PUZZLED, hR: [0.35, 0.8, 0.5], hL: [-0.35, 0.8, 0.5], floor: fl(x, zA) });
        actors.push(a); prop(props, "drum", "dr" + i, [a.at[0], a.at[1] + 0.62, a.at[2]], qY(0)); });
      fx.wave = f >= 1168 ? (f - 1168) : -1;
      return { actors, props, fx };
    }
    if (f < 1540) { // K · the muddy soldier at the front-left wheel; the others resting by the rear wheels (off frame mostly)
      const x = 10.4, z = 15.9, c = new Ctx(SOLDIERS[0], [x, sink, z], cam), stare = ramp(f, 1210, 1220);
      actors.push(stand("s0", SOLDIERS[0], x, z, sink, f, cam, { face: f < 1250 ? PUZZLED : TIRED, look: 0.5 * stare, floor: MUD_Y, style: muddy(SOLDIERS[0], 1),
        hRW: c.W(c.nearFace(-0.74, 2.62 + 0.04 * Math.sin(f * 0.3), 0.5)), hL: [-0.5, 0.4, 0.2] }));
      [1, 2, 3].forEach((i) => { const xx = [0, 1.2, 4.8, -2.0][i] + T.x, zz = T.z + 5.6 + 3.0 + 0.4 * (i % 2); actors.push(stand("s" + i, SOLDIERS[i], xx, zz, sink, f, cam, { face: TIRED, floor: MUD_Y, style: muddy(SOLDIERS[i], 1), drop: 0.1 })); });
      return { actors, props, fx };
    }
    // L · they push («ni adelante»), then hang back on the wheels and pull («ni atrás»)
    const push = ramp(f, 1596, 1604) * (1 - ramp(f, 1614, 1618)), pull = ramp(f, 1618, 1624) * (1 - ramp(f, 1636, 1642));
    [0, 1, 2, 3].forEach((i) => { const [wx, dx] = PAIR[i], g1 = wheelGrip(T, wx, 1, 0.88 - 0.1 * push + 0.05 * pull, dx - 0.1), g2 = wheelGrip(T, wx, 1, 1.0 + 0.04 * pull, dx + 0.1), x = wx + dx + T.x, z = g1[2] + 0.62 + 0.12 * pull;
      actors.push(stand("s" + i, SOLDIERS[i], x, z, sink, f, cam, { face: push > 0.2 || pull > 0.2 ? STRAIN : f < 1590 ? SHOCK : TIRED, lean: [0, -0.3 - 0.25 * push + 0.55 * pull], hRW: g1, hLW: g2, floor: MUD_Y, style: muddy(SOLDIERS[i], 1) })); });
    return { actors, props, fx };
  }

  // M · the king at the bow: arms crossed, a huff, the finger at the sea
  if (f < 1710) {
    const d = ramp(f, 1690, 1710) * 0.6, p = shipW(12.6, SHIP_DECK, 0, d), c = new Ctx(KING, [p[0], p[1] - 0.8 + 0.8, p[2]], cam);
    const at: P3 = [p[0], p[1], p[2]], huff = ramp(f, 1655, 1662) * (1 - ramp(f, 1672, 1680)), point = ramp(f, 1696, 1704);
    const sea = shipW(40, SHIP_DECK + 1.5, -30, d), seaL = c.L(sea), dir = Math.atan2(seaL[0], seaL[2]);
    actors.push(stand("king", KING, at[0], at[2], at[1], f, cam, { face: f < 1690 ? HUFF : talking(HUFF, f, 1690, 1710), drop: -0.1 * huff, look: 0.08,
      hRW: c.W(lerp3(c.nearFace(0.3, 1.62 + 0.05 * huff, 0.46), c.nearFace(-1.15, 2.5, 0.3), point)), hLW: c.W(c.nearFace(-0.3, 1.56 + 0.05 * huff, 0.52)) }));
    return { actors, props, fx };
  }

  // N · noon in the agora: the tower as a trophy; the architect waves his purse; applause
  {
    const ax = TROPHY.x + 1.8, az = TROPHY.z + 11.6, y = PAVE_Y, c = new Ctx(ARCH, [ax, y, az], cam), wave = Math.sin(f * 0.35);
    const arch = stand("arch", ARCH, ax, az, y, f, cam, { face: f < 1759 ? PROUD : LAUGH, hRW: c.W(c.nearFace(-0.62 - 0.12 * wave, 2.75, 0.35)), hL: [-0.5, 0.45, 0.25] });
    actors.push(arch); const h = handW(arch, "R"); prop(props, "purse", "purse", [h[0], h[1] + 0.1, h[2]], qY(faceYaw(h, cam)));
    fx.clap = 1;
    [[NEIGH[0], -2.4, -0.6], [NEIGH[1], 3.4, -1.2], [NEIGH[3], -4.0, 0.6], [NEIGH[5], 2.2, 0.3], [PRIESTS[0], 5.0, -0.2], [MAGIS, -1.3, -1.8], [NEIGH[7], 4.4, 1.0]].forEach(([w, dx, dz], i) => {
      const x = ax + (dx as number), z = az + (dz as number), cc = new Ctx(w as Who, [x, y, z], cam), s = 0.5 + 0.5 * Math.sin(f * 1.1 + i * 0.9);
      actors.push(stand("cr" + i, w as Who, x, z, y, f, cam, { face: i === 5 ? SOUR : CHEER, hRW: cc.W(cc.nearFace(-0.08 - 0.13 * s, 1.8, 0.6)), hLW: cc.W(cc.nearFace(0.08 + 0.13 * s, 1.8, 0.6)) })); });
    return { actors, props, fx };
  }
}
export { MUD_Y };

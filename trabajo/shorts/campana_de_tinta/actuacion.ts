// La campana · THE ACTING: who is on screen, where, in what pose, holding what. A pure function of the frame.
// Positions are world metres; poses are in the actor's own D units round its `at` (the kit's card characters).
import * as THREE from "three";
import { solvePose, local, type Pose3, type V3, type Face, type Foot } from "../../kit/character/skeleton";
import { ramp, mix, blinkAt, stepWalk, talk, type Word, type StepPlan } from "../../kit/character/motion";
import { stance, dl } from "./cuerpo";
import { JUDGE, GUARDS, CLERK, SUSPECTS, DRUMMERS, THIEF, type Who } from "./reparto";
import { view } from "./camara";
import { REAR, BELL, CURTAIN, DESK, queue } from "./layout";
import { filmF, PASS, BUMP, curtainShut, inkCoat } from "./pistas";
import { HALL_Y, JUDGE_DESK, JUDGE_HALL, YARD_LINE, STREET_LINE, ROLL_HANG, THIEF_HIDE, ROW, GUARD_DOOR, GUARD_CURTAIN, CLERK_CURTAIN, GUARD_PULL, GATE_STOP, KNEEL, PANEL_OPEN } from "./marcas";
import WORDS from "./words_es.json";

export type Look = { ink?: number; glow?: number };
export type PropKind = "roll" | "brush" | "drum" | "stick" | "burner" | "polebell";
export type Q4 = [number, number, number, number];
export type Prop = { kind: PropKind; key: string; pos: V3; quat: Q4; scale?: number };
export type Actor = { key: string; who: Who; at: V3; pose: Pose3; cam: V3; S: number; hands?: { R?: Look; L?: Look } };
export type Fx = { shut: number; coat: number; bump: number; glint: number; leak: boolean; trestles: boolean; cord: boolean; inside: boolean; valance: boolean };
export type Cast = { actors: Actor[]; props: Prop[]; fx: Fx };

// ---------- small tools ----------
type P3 = V3;
const v3 = (a: P3) => new THREE.Vector3(a[0], a[1], a[2]);
const add = (a: P3, b: P3): P3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const sub = (a: P3, b: P3): P3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const sc = (a: P3, k: number): P3 => [a[0] * k, a[1] * k, a[2] * k];
const lerp3 = (a: P3, b: P3, t: number): P3 => [mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t)];
const norm = (a: P3): P3 => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
const wrap = (a: number) => Math.atan2(Math.sin(a), Math.cos(a));
const hash = (s: string) => { let h = 7; for (const c of s) h = (h * 31 + c.charCodeAt(0)) % 9973; return h; };
const blinks = (key: string) => { const o = hash(key) % 50, out: number[] = []; for (let f = -60 + o; f < 1900; f += 64 + ((f * 7 + o) % 37)) out.push(f); return out; };
const qEuler = (x: number, y: number, z: number): Q4 => { const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(x, y, z)); return [q.x, q.y, q.z, q.w]; };
/** the prop's +y along `y`, its +z turned as close as it can to `z` */
const orient = (y: P3, z: P3): Q4 => {
  const Y = v3(y).normalize(), Z0 = v3(z), Z = Z0.sub(Y.clone().multiplyScalar(Z0.dot(Y))).normalize(), X = new THREE.Vector3().crossVectors(Y, Z);
  if (!isFinite(Z.x) || Z.lengthSq() < 0.5) { const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), Y); return [q.x, q.y, q.z, q.w]; }
  const q = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(X, Y, Z)); return [q.x, q.y, q.z, q.w]; };

class Ctx {
  S: number; az: number; camL: P3; constructor(public who: Who, public at: P3, public cam: P3) {
    this.S = 0.5 * (who.style.size ?? 1); this.az = Math.atan2(cam[0] - at[0], cam[2] - at[2]); this.camL = this.L(cam); }
  L = (p: P3): P3 => [(p[0] - this.at[0]) / this.S, (p[1] - this.at[1]) / this.S, (p[2] - this.at[2]) / this.S];
  W = (p: P3): P3 => [this.at[0] + p[0] * this.S, this.at[1] + p[1] * this.S, this.at[2] + p[2] * this.S];
  face = (want: number, k: number) => this.az + wrap(want - this.az) * k;
  /** a point in front of the face, towards the lens (local D): side + is the viewer's right */
  nearFace = (side: number, up: number, out: number): P3 => { const d = norm([this.camL[0], 0, this.camL[2]]); return [d[0] * out - d[2] * side, up, d[2] * out + d[0] * side]; };
}
/** the hands in world metres after the same IK the card does */
const handsW = (c: Ctx, pose: Pose3) => {
  const toCam = v3(c.camL).sub(new THREE.Vector3(pose.hips[0], pose.hips[1] + 1.5, pose.hips[2])).normalize();
  const j = solvePose(pose, toCam), w = (p: THREE.Vector3): P3 => c.W([p.x, p.y, p.z]);
  return { R: w(j.handR), L: w(j.handL) };
};
const live = (face: Face, f: number, key: string): Face => ({ ...face, blink: Math.max(face.blink ?? 0, blinkAt(f, blinks(key))) });
const breathe = (f: number, key: string) => 0.018 * Math.sin(f * 0.11 + hash(key));
const words: Word[] = (WORDS as { w: string; a: number; b: number }[]).map((w) => ({ t: w.w.replace(/[^\p{L}]/gu, ""), f0: Math.round(w.a * 30), f1: Math.round(w.b * 30) }));
const lineOf = (f0: number, f1: number) => words.filter((w) => w.f0 >= f0 && w.f0 < f1);
const talking = (face: Face, f: number, line: Word[]): Face => { const t = talk(f, line); return t.talking ? { ...face, mouth: "talk", talk: t.mouth } : face; };

// ---------- faces ----------
const NERVOUS: Face = { eyes: "O", mouth: "wavy", brows: { ang: 0.22, height: 0.06 }, eyesY: 0.02 };
const WAIT_A: Face = { eyes: "O", mouth: "line", brows: { ang: 0.14, height: 0.04 }, eyesY: 0.02 };
const WAIT_B: Face = { eyes: "moon", lid: 0.3, mouth: "wavy", brows: { ang: 0.1, height: 0.03 }, eyesY: 0.02 };
const SLY: Face = { eyes: "moon", lid: 0.45, mouth: "line", brows: { ang: -0.12, height: 0 }, eyesY: 0.02 };
const HOLD: Face = { eyes: "arc", mouth: "wavy", mouthOpen: 0.2, brows: { ang: 0.2, height: 0.07 }, eyesY: 0.02 }; // laughing behind the hand
const LAUGH: Face = { eyes: "arc", mouth: "laugh", mouthOpen: 0.85, brows: { ang: 0.16, height: 0.06 }, eyesY: 0.02 };
const SAINT: Face = { eyes: "arc", mouth: "line", brows: { ang: 0.2, height: 0.06 }, eyesY: 0.0 };
const VEXED: Face = { eyes: "moon", lid: 0.5, mouth: "wavy", brows: { ang: -0.25, height: -0.02 }, eyesY: -0.04 };
const SOLEMN: Face = { eyes: "O", mouth: "o", mouthOpen: 0.4, brows: { ang: 0.2, height: 0.08 }, eyesY: -0.06 };
const SERENE: Face = { eyes: "line", mouth: "smile", brows: { ang: 0.12, height: 0.04 }, eyesY: -0.04 };
const RING: Face = { eyes: "O", mouth: "teeth", brows: { ang: 0.22, height: 0.08 }, eyesY: -0.06 };
const GULP: Face = { eyes: "O", mouth: "wavy", brows: { ang: 0.24, height: 0.08 }, eyesY: 0.04 };
const GRAVE: Face = { eyes: "line", mouth: "line", brows: { ang: -0.05, height: 0 }, eyesY: 0.02 };
const PRAY: Face = { eyes: "line", mouth: "line", brows: { ang: 0.08, height: 0.02 }, eyesY: 0.04 };
const EYES_SHUT: Face = { eyes: "line", mouth: "wavy", brows: { ang: 0.24, height: 0.07 }, eyesY: 0.02 };
const RELIEF: Face = { eyes: "arc", mouth: "smile", brows: { ang: 0.16, height: 0.05 }, eyesY: 0.02 };
const STERN: Face = { eyes: "moon", lid: 0.42, mouth: "line", brows: { ang: -0.2, height: -0.01 }, eyesY: -0.04 };
const PROUD: Face = { eyes: "arc", mouth: "smile", brows: { ang: 0.1, height: 0.04 }, eyesY: 0.02 };
const SHOCK: Face = { eyes: "O", mouth: "o", mouthOpen: 0.8, brows: { ang: 0.24, height: 0.1 }, eyesY: 0.0 };
const DOWN: Face = { eyes: "O", mouth: "o", mouthOpen: 0.45, brows: { ang: 0.2, height: 0.08 }, eyesY: 0.14 };
const SCORN: Face = { eyes: "moon", lid: 0.5, mouth: "wavy", brows: { ang: -0.26, height: -0.02 }, eyesY: 0.02 };
const CAUGHT: Face = { eyes: "O", mouth: "teeth", brows: { ang: 0.26, height: 0.09 }, eyesY: 0.02 };
const WINK: Face = { eyes: "arc", mouth: "smirk", mouthTilt: 0.2, brows: { ang: -0.14, height: 0.04 }, eyesY: -0.02 };
const SMUG: Face = { eyes: "moon", lid: 0.4, mouth: "smirk", mouthTilt: 0.15, brows: { ang: -0.1, height: 0.03 }, eyesY: 0.02 };
const ASHAMED: Face = { eyes: "moon", lid: 0.62, mouth: "wavy", brows: { ang: 0.26, height: 0.06 }, eyesY: 0.1 };

// ---------- bodies ----------
const BACK_R: V3 = [0.2, 0.3, -0.34], BACK_L: V3 = [-0.2, 0.3, -0.34];
type SO = { off?: number; turn?: number; face?: Face; look?: number; tilt?: number; dy?: number; weight?: 1 | -1; lean?: [number, number]; drop?: number;
  hR?: V3; hL?: V3; hRA?: V3; hLA?: V3; hRW?: P3; hLW?: P3; eR?: V3; eL?: V3; rubR?: P3[]; rubL?: P3[]; hands?: { R?: Look; L?: Look } };
/** someone standing at (x, z) on a floor at y */
function stand(key: string, who: Who, x: number, z: number, y: number, f: number, cam: P3, o: SO = {}): Actor {
  const at: P3 = [x, y, z], c = new Ctx(who, at, cam), turn = o.turn ?? c.az + (o.off ?? 0), b = breathe(f, key);
  const pose = stance({ at: [0, 0], turn, weight: o.weight ?? (hash(key) % 2 ? 1 : -1), open: 0.05, lean: o.lean, drop: (o.drop ?? 0) + b * 0.4,
    head: { turn: c.az + (o.look ?? 0.08), tilt: o.tilt ?? 0.03, dy: o.dy },
    handR: o.hR ?? [0.5, 0.35 + b, 0.15], handL: o.hL ?? [-0.5, 0.35 + b, 0.15], handRAt: o.hRA ?? (o.hRW && c.L(o.hRW)), handLAt: o.hLA ?? (o.hLW && c.L(o.hLW)),
    elbowR: o.eR, elbowL: o.eL, face: live(o.face ?? who.face, f, key) });
  if (o.rubR || o.rubL) pose.rubber = { R: o.rubR?.map(c.L), L: o.rubL?.map(c.L), fist: 1, r: 1 };
  return { key, who, at, pose, cam, S: c.S, hands: o.hands };
}
const ctxOf = (a: Actor) => new Ctx(a.who, a.at, a.cam);
/** kneeling: k = 0 standing, 1 on both knees; hands relative to the hips */
function kneel(key: string, who: Who, x: number, z: number, y: number, f: number, cam: P3, o: { k: number; heading?: number; face?: Face; hR: V3; hL: V3; look?: number; tilt?: number; dy?: number; hands?: { R?: Look; L?: Look } }): Actor {
  const at: P3 = [x, y, z], c = new Ctx(who, at, cam), turn = o.heading === undefined ? c.az : c.face(o.heading, 0.45), k = o.k, b = breathe(f, key);
  const hips = local([0, mix(1.21, 0.48, k) + b * 0.3, 0], turn, 0, 0, 0.14 * k), fl: V3 = [0, 0.034, 0];
  const foot = (s: number): Foot => ({ p: local(fl, turn, 0.25 * s, 0, -0.42 * k), heading: turn + 0.1 * s, toe: 0.5 * k });
  const pose: Pose3 = { hips, turn, head: { turn: c.az + (o.look ?? 0.06), tilt: o.tilt ?? 0.05, dy: o.dy }, footR: foot(1), footL: foot(-1),
    kneePoleR: dl(turn, 0.15, -1.6, 2), kneePoleL: dl(turn, -0.15, -1.6, 2), handR: local(hips, turn, ...o.hR), handL: local(hips, turn, ...o.hL), face: live(o.face ?? who.face, f, key) };
  return { key, who, at, pose, cam, S: c.S, hands: o.hands };
}
/** walking a step plan (world metres) on a floor at y */
function walker(key: string, who: Who, pl: StepPlan, f: number, cam: P3, y: number, o: { face?: Face; hR?: V3; hL?: V3; hRW?: P3; hLW?: P3; look?: number; swing?: number }): Actor {
  const w = stepWalk(pl, f), at: P3 = [w.hips[0], y, w.hips[2]], c = new Ctx(who, at, cam), S = c.S, turn = c.face(pl.heading, 0.55), sw = o.swing ?? 0.15;
  const pose: Pose3 = { hips: c.L([w.hips[0], y + w.hips[1] * S, w.hips[2]]), turn, head: { turn: c.az + (o.look ?? 0.1) },
    footR: { ...w.footR, p: c.L([w.footR.p[0], y + w.footR.p[1] * S, w.footR.p[2]]) }, footL: { ...w.footL, p: c.L([w.footL.p[0], y + w.footL.p[1] * S, w.footL.p[2]]) },
    handR: [0, 0, 0], handL: [0, 0, 0], face: live(o.face ?? who.face, f, key) };
  pose.handR = o.hRW ? c.L(o.hRW) : o.hR ? add(pose.hips, dl(turn, ...o.hR)) : add(pose.hips, dl(turn, 0.55, 0.32, sw * w.forwardR));
  pose.handL = o.hLW ? c.L(o.hLW) : o.hL ? add(pose.hips, dl(turn, ...o.hL)) : add(pose.hips, dl(turn, -0.55, 0.32, -sw * w.forwardR));
  return { key, who, at, pose, cam, S: c.S };
}

// ---------- the places ----------
const Y = HALL_Y, Z1 = CURTAIN.z1;
const SLIT_IN: P3 = [BELL.x - 0.02, REAR.floor + 1.05, Z1 - 0.04];
/** the bronze where a palm meets it, facing the slit (world) */
const NC: P3 = norm([0.85, 0, 0.45]), BRONZE: P3 = [BELL.x + NC[0] * (BELL.r * 1.07 + 0.045), 1.86, BELL.z + NC[2] * (BELL.r * 1.07 + 0.045)]; // faces the inside camera, on the inked lower bronze
const queueFace = (i: number) => (i === THIEF ? SLY : i % 2 ? WAIT_A : WAIT_B);

/** the hook: the first with his hand through the slit, the other six queueing behind, hands behind their backs; `in` pushes the hand deeper */
function hook(f: number, cam: P3, out: Actor[], o: { push?: number; firstFace?: Face; relief?: (i: number) => number } = {}) {
  for (let i = 0; i < 7; i++) {
    const who = SUSPECTS[i], [x, z] = queue(i), key = who.id;
    if (i === 0) { const hand = add(SLIT_IN, [0, 0.01 * Math.sin(f * 0.21), -(o.push ?? 0)]);
      out.push(stand(key, who, x, z, Y, f, cam, { off: -0.35, face: o.firstFace ?? NERVOUS, hLW: hand, hR: BACK_R, eL: dl(c0(cam, x, z), -1.2, -0.3, 0.2), lean: [0, 0] })); continue; }
    const r = o.relief ? o.relief(i) : 0;
    out.push(stand(key, who, x, z, Y, f, cam, { off: 0.2 - 0.1 * i, face: r > 0.3 ? RELIEF : queueFace(i), hR: BACK_R, hL: BACK_L, dy: -0.05 * r, tilt: 0.03 - 0.06 * r }));
  }
}
const c0 = (cam: P3, x: number, z: number) => Math.atan2(cam[0] - x, cam[2] - z) - 0.35;
/** the two guards by the door, laughing behind their hands; `bend` doubles one over */
function doorGuards(f: number, cam: P3, out: Actor[], bend = 0) {
  GUARDS.forEach((who, j) => { const [x, z] = GUARD_DOOR[j], c = new Ctx(who, [x, Y, z], cam), shake = 0.02 * Math.sin(f * 1.4 + j);
    const lean = j === 1 ? bend : 0, turn = c.az + (j ? -0.3 : 0.3);
    out.push(stand(who.id, who, x, z, Y, f, cam, { turn, face: HOLD, hRA: c.nearFace(0.1, 2.42 - 0.2 * lean + shake, 0.8 + 0.6 * lean), hLA: c.nearFace(-0.14, 2.34 - 0.2 * lean + shake, 0.84 + 0.6 * lean),
      lean: [Math.sin(turn) * 0.42 * lean, Math.cos(turn) * 0.42 * lean], dy: shake })); });
}

// ================= the cast at frame f =================
export function cast(fIn: number): Cast {
  const f = filmF(fIn), v = view(fIn), cam: P3 = [v[0], v[1], v[2]], A: Actor[] = [], props: Prop[] = [];
  const fx: Fx = { shut: curtainShut(f), coat: inkCoat(f), bump: f >= BUMP && f < BUMP + 40 ? f - BUMP : -1, glint: 0, leak: true, trestles: false, cord: false, inside: false, valance: true };

  // ---------- A · the slit (0 … 140) and B · the guards (141 … 211)
  if (f < 212) {
    hook(f, cam, A, { push: 0.05 * ramp(f, 40, 70) });
    for (let i = 1; i < 7; i++) if (f >= 74 && f < 128) { const a = A[i], up = ramp(f, 74 + 3 * i, 82 + 3 * i) * (1 - ramp(f, 118, 126)); if (up > 0.5) a.pose.face = { ...a.pose.face, eyesY: -0.15 }; }
    doorGuards(f, cam, A, ramp(f, 170, 180));
    return { actors: A, props, fx };
  }
  // ---------- C · the silk street (212 … 337): a hand takes the red roll; the seven turn at once and swear
  if (f < 338) {
    fx.cord = f < 252;
    const grab = ramp(f, 224, 246), back = ramp(f, 255, 270), rollW: P3 = add(ROLL_HANG, [0, 0, -0.1]);
    if (f < 273) { // the thief stands hidden behind the long blue bolt: only his arm comes round its edge
      const th = SUSPECTS[THIEF], edge: P3 = [1.43, 1.3, ROLL_HANG[2] + 0.06], rest: P3 = [1.3, 1.25, ROLL_HANG[2] + 0.12];
      const hand = back > 0 ? lerp3(rollW, rest, back) : lerp3(rest, rollW, grab), out = grab > 0.02 && back < 0.98;
      const a = stand(th.id, th, THIEF_HIDE[0], THIEF_HIDE[2], 0, f, cam, { off: -0.2, face: SLY, rubR: out ? [edge, add(hand, [0, 0.012 * Math.sin(f * 0.9) * (1 - grab), 0])] : undefined, hR: [0.4, 0.6, 0.3] }); A.push(a);
      if (f >= 250) props.push({ kind: "roll", key: "roll", pos: add(hand, [0, -0.03, 0.02]), quat: qEuler(0, 0.3, 0.2 * back) });
      else props.push({ kind: "roll", key: "roll", pos: ROLL_HANG, quat: qEuler(0, 0.0, 0.04 * Math.sin(f * 0.15)) });
    }
    for (let i = 0; i < 7; i++) { if (i === THIEF && f < 273) continue;
      const who = SUSPECTS[i], [x, z] = STREET_LINE(i), t = ramp(f, 276 + (i % 3), 283 + (i % 3)), hop = 0.05 * Math.sin(Math.PI * t), oath = ramp(f, 286 + i, 294 + i);
      A.push(stand(who.id, who, x, z, 0, f, cam, { off: mix(2.5 - 0.15 * i, 0.1 * (i - 3), t), face: t > 0.5 ? (i === THIEF ? { ...SAINT, mouth: "smirk" } : SAINT) : WAIT_B, dy: hop,
        hR: lerp3([0.5, 0.35, 0.15], [0.12, 0.98, 0.34], oath), drop: -hop * 2 })); }
    return { actors: A, props, fx };
  }
  // ---------- D-F · the yard and the judge's desk (338 … 634)
  if (f < 635) {
    const jw = JUDGE, jc = new Ctx(jw, JUDGE_DESK, cam), jcHips = (): V3 => local([0, 1.21, 0], jc.az, 0.1, 0, 0);
    let hR: V3 = [0.5, 0.5, 0.45], hL: V3 = [-0.5, 0.5, 0.45], face: Face = STERN, hRA: V3 | undefined, tilt = 0.03;
    if (f >= 372 && f < 410) { const s = ramp(f, 372, 380) * (1 - ramp(f, 402, 410)); hR = lerp3(hR, [0.46, 2.08 + 0.05 * Math.sin(f * 1.3), 0.08], s); face = VEXED; tilt = 0.08 * s; }
    if (f >= 404 && f < 432) { const s = ramp(f, 404, 412) * (1 - ramp(f, 424, 432)); hR = lerp3(hR, [0.8, 0.78, 0.5], s); hL = lerp3(hL, [-0.8, 0.78, 0.5], s); face = VEXED; }
    if (f >= 426 && f < 545) { const s = ramp(f, 427, 436) * (1 - ramp(f, 530, 544)); hR = lerp3(hR, [0.72, 1.95, 0.55], s); face = SOLEMN; tilt = -0.05 * s; }
    if (f >= 545 && f < 605) { const two = ramp(f, 547, 554) * (1 - ramp(f, 568, 574)), hush = ramp(f, 574, 582);
      hR = lerp3(hR, [0.36, 1.45, 0.5], two); face = f < 560 ? SOLEMN : SERENE; if (hush > 0) hRA = lerp3(add(jcHips(), dl(jc.az, 0.36, 1.45, 0.5)), jc.nearFace(0.05, 2.42, 0.8), hush); }
    if (f >= 605) { const s = ramp(f, 614, 620); hR = lerp3(hR, [0.5, 1.75 + 0.07 * Math.sin(f * 2.4), 0.35], s); face = s > 0.5 ? RING : SERENE; }
    A.push(stand("judge", jw, JUDGE_DESK[0], JUDGE_DESK[2], JUDGE_DESK[1], f, cam, { off: 0, face, hR, hL, hRA, tilt, look: 0.05 }));
    A.push(stand("clerk", CLERK, DESK.x + 1.9, DESK.z - 0.3, JUDGE_DESK[1], f, cam, { off: -0.3, face: f > 420 && f < 545 ? SOLEMN : CLERK.face, hR: [0.3, 0.72, 0.5], hL: [-0.3, 0.7, 0.5] }));
    for (let i = 0; i < 7; i++) { const who = SUSPECTS[i], [x, z] = YARD_LINE(i), gulp = f >= 605 ? ramp(f, 608 + 2 * i, 613 + 2 * i) * (1 - ramp(f, 620 + 2 * i, 626 + 2 * i)) : 0;
      A.push(stand(who.id, who, x, z, 0, f, cam, { off: 0.1 * (i - 3), face: f >= 605 ? GULP : f > 426 && f < 545 ? { ...WAIT_A, eyesY: -0.14 } : i === THIEF ? SLY : queueFace(i), dy: -0.06 * gulp,
        hR: [0.25, 0.75, 0.35], hL: [-0.45, 0.45, 0.2] })); }
    GUARDS.forEach((g, j) => A.push(stand(g.id, g, j ? 4.6 : -4.6, -4.4, 0, f, cam, { off: j ? -0.3 : 0.3, face: { eyes: "moon", lid: 0.3, mouth: "line", eyesY: 0.02 } })));
    fx.glint = ramp(f, 470, 477) * (1 - ramp(f, 486, 500));
    return { actors: A, props, fx };
  }
  // ---------- G · the procession at dusk (635 … 790)
  if (f < 791) {
    fx.trestles = true;
    const H = -Math.PI / 2, plan = (x: number, z: number, d = 0): StepPlan => ({ f0: 635 + d, origin: [x + 1.94, z], heading: H, L: 0.3, width: 0.1, steps: 7, height: 1.21, drop: 0.045 });
    // the clerk with the hand burner, leading
    { const kn = ramp(f, 731, 741), who = CLERK, pl = plan(-1.9, 11.35);
      const a = kn > 0 ? kneel("clerk", who, -1.9, 11.35, 0, f, cam, { k: kn, heading: Math.PI / 2, face: PRAY, hR: [0.35, 0.6, 0.45], hL: [-0.08, 0.85, 0.4] })
        : walker("clerk", who, pl, f, cam, 0, { face: GRAVE, hR: [0.42, 0.62, 0.4], hL: [-0.1, 0.8, 0.35] });
      A.push(a); const h = handsW(ctxOf(a), a.pose).R; props.push({ kind: "burner", key: "burner", pos: add(h, [0, -0.04, 0]), quat: qEuler(0, 0, 0.12 * Math.sin(f * 0.13)) }); }
    // two drummers
    DRUMMERS.forEach((who, j) => { const z = j ? 11.85 : 10.85, pl = plan(-0.75, z, 2 + j);
      const a = walker(who.id, who, pl, f, cam, 0, { face: f >= 712 ? GRAVE : who.face, hR: [0.3, 0.75, 0.45], hL: [-0.3, 0.75, 0.45] });
      const c = ctxOf(a), drumW = c.W(local(a.pose.hips, a.pose.turn, 0, 0.32, 0.55)); props.push({ kind: "drum", key: "drum" + j, pos: drumW, quat: qEuler(0, 0, Math.PI / 2) });
      for (const [s, side] of [[1, "R"], [-1, "L"]] as [number, "R" | "L"][]) { const beat = f >= 648 && f < 712 ? ((f + (s > 0 ? 0 : 4) + 3 * j) % 8) / 8 : 0.5, hit = Math.abs(Math.sin(Math.PI * beat));
        const top = add(drumW, [0, 0.24, 0]), handW = add(top, add(sc(norm([Math.cos(a.pose.turn), 0, -Math.sin(a.pose.turn)]), -0.1 * s), [0, 0.1 + 0.16 * hit, 0]));
        a.pose[side === "R" ? "handR" : "handL"] = c.L(handW); const h = handsW(c, a.pose)[side];
        props.push({ kind: "stick", key: "stick" + j + side, pos: h, quat: orient(sub(add(top, [0, 0.01, 0]), h), [0, 0, 1]) }); }
      A.push(a); });
    // the two guards carry the bell on the pole, set it on the trestles at 712-724 and kneel beside it
    const down = ramp(f, 712, 724), knG = ramp(f, 728, 740), poleY = mix(1.2, 1.06, down);
    const gA = GUARDS.map((who, j) => { const x = j ? 2.2 : 0.2;
      if (knG > 0) return kneel(who.id, who, x, mix(11.35, 11.9, knG), 0, f, cam, { k: knG, heading: 0, face: PRAY, hR: [0.08, 0.85, 0.42], hL: [-0.08, 0.85, 0.42] });
      return walker(who.id, who, plan(x, 11.35, j), f, cam, 0, { face: GRAVE, hRW: [x + 0.12, poleY + 0.02, 11.35], hLW: [x - 0.12, poleY + 0.02, 11.35] }); });
    A.push(...gA);
    const px = knG > 0 ? GATE_STOP[0] : (gA[0].at[0] + gA[1].at[0]) / 2, bob = knG > 0 || f >= 712 ? 0 : 0.02 * Math.sin(f * 0.6);
    props.push({ kind: "polebell", key: "polebell", pos: [px, poleY + bob, 11.35], quat: qEuler(0, 0, 0.03 * Math.sin(f * 0.3) * (1 - down)) });
    // the judge walks beside the bell and kneels to pray before it ("arrodilló" 725)
    { const kn = ramp(f, 716, 727);
      A.push(kn > 0 ? kneel("judge", JUDGE, KNEEL[0], KNEEL[2], 0, f, cam, { k: kn, heading: 0, face: PRAY, hR: [0.07, 0.9, 0.42], hL: [-0.07, 0.9, 0.42], tilt: 0.12 * kn })
        : walker("judge", JUDGE, plan(KNEEL[0], KNEEL[2], 1), f, cam, 0, { face: SOLEMN })); }
    return { actors: A, props, fx };
  }
  // ---------- H · the guards draw the black curtain (791 … 853)
  if (f < 854) {
    const s = fx.shut, eL = mix(PANEL_OPEN[0], BELL.x - CURTAIN.slit / 2, s), eR = mix(PANEL_OPEN[1], BELL.x + CURTAIN.slit / 2, s);
    const away = ramp(f, 834, 848), gx = [mix(eL - 0.36, PANEL_OPEN[0] - 0.4, away), mix(eR + 0.36, PANEL_OPEN[1] + 0.4, away)];
    GUARDS.forEach((who, j) => { const hand: P3 = [j ? eR + 0.02 : eL - 0.02, REAR.floor + 1.3, Z1 + 0.05], o: SO = { off: j ? -0.2 : 0.2, face: GRAVE, dy: 0.015 * Math.sin(f * 0.7) + 0.03 * Math.sin(Math.PI * away) };
      if (away < 0.25) { if (j) o.hRW = hand; else o.hLW = hand; } A.push(stand(who.id, who, gx[j], GUARD_PULL[j][1] - 0.12, Y, f, cam, o)); });
    hook(f, cam, A, { push: 0 }); // the queue waits (the first one is left out: not yet at the slit)
    return { actors: A.filter((a) => a.key !== "s0"), props, fx };
  }
  // ---------- I · the first hand goes in (854 … 891); J · the queue passes, one relief after another (892 … 993)
  if (f < 994) {
    if (f < 892) { const inn = ramp(f, 866, 878); hook(f, cam, A, { push: -0.2 * (1 - inn), firstFace: f > 870 ? EYES_SHUT : NERVOUS }); }
    else hook(f, cam, A, { push: 0.03, firstFace: RELIEF, relief: (i) => { const t = f - PASS[i - 1]; return t >= 0 && t < 40 ? Math.sin(Math.PI * Math.min(1, t / 40)) : 0; } });
    return { actors: A, props, fx };
  }
  // ---------- K · the guards double up laughing; an elbow knocks the curtain and nothing rings (994 … 1090)
  if (f < 1091) {
    GUARDS.forEach((who, j) => { const [x, z] = GUARD_CURTAIN[j], c = new Ctx(who, [x, Y, z], cam), roll = 0.5 + 0.5 * Math.sin(f * 0.35 + j * 1.7), turn = c.az + (j ? -0.25 : 0.25);
      const jab = j === 0 ? ramp(f, BUMP - 6, BUMP) * (1 - ramp(f, BUMP + 6, BUMP + 16)) : 0;
      A.push(stand(who.id, who, x, z, Y, f, cam, { turn, face: LAUGH, hR: [0.28, 0.5, 0.36], hL: [-0.28, 0.5, 0.36], eR: jab > 0 ? dl(turn, 2.2, 0.4, -0.4) : undefined,
        lean: [Math.sin(turn) * (0.1 + 0.25 * roll), Math.cos(turn) * (0.1 + 0.25 * roll)], dy: 0.03 * Math.sin(f * 1.1 + j) })); });
    { const [x, z] = CLERK_CURTAIN, c = new Ctx(CLERK, [x, Y, z], cam); A.push(stand("clerk", CLERK, x, z, Y, f, cam, { off: -0.2, face: LAUGH, hRA: c.nearFace(0.1, 2.35, 0.8), dy: 0.02 * Math.sin(f * 1.3) })); }
    return { actors: A, props, fx };
  }
  // ---------- L · the judge: "Enséñenme las manos" (1091 … 1147)
  if (f < 1148) {
    const up = ramp(f, 1102, 1110);
    A.push(stand("judge", JUDGE, JUDGE_HALL[0], JUDGE_HALL[2], Y, f, cam, { face: talking(STERN, f, lineOf(1091, 1171)), hR: lerp3([0.5, 0.4, 0.2], [0.34, 1.32, 0.42], up), hL: BACK_L, look: 0.04 }));
    return { actors: A, props, fx };
  }
  // ---------- M · seven palms, six black and one shining (1148 … 1273); N · he hides it (1274 … 1305)
  if (f < 1306) {
    const up = ramp(f, 1164, 1174) * (1 - ramp(f, 1270, 1280)), glow = ramp(f, 1255, 1266) * (1 - ramp(f, 1288, 1298));
    for (let i = 0; i < 7; i++) { const who = SUSPECTS[i], [x, z] = ROW(i), thief = i === THIEF;
      let face: Face = thief ? (f < 1255 ? PROUD : f < 1274 ? SHOCK : NERVOUS) : f < 1196 ? WAIT_A : f < 1236 ? (f < 1222 ? DOWN : SHOCK) : SCORN;
      let look = 0.06; if (!thief && f >= 1236) look = 0.42 * ramp(f, 1236 + 2 * (6 - i), 1244 + 2 * (6 - i)); // they turn to him, one after another
      let hR: V3 = lerp3(BACK_R, [0.68, 1.42, 0.45], up), hL: V3 = lerp3(BACK_L, [-0.68, 1.42, 0.45], up);
      if (thief && f >= 1274) { const hide = ramp(f, 1286, 1296); hR = lerp3([0.68, 1.42, 0.45], BACK_R, hide); hL = BACK_L; }
      A.push(stand(who.id, who, x, z, Y, f, cam, { off: 0.08 * (i - 3), face, look, tilt: !thief && f >= 1196 && f < 1222 ? 0.14 : 0.03, hR, hL,
        hands: thief ? { R: { glow }, L: { glow: 0 } } : { R: { ink: 1 }, L: { ink: 1 } } })); }
    return { actors: A, props, fx };
  }
  // ---------- O · another night: the judge paints the bell with ink, the clerk holds the candle; the wink (1306 … 1423)
  if (f < 1424) {
    const jx = 0.39, jz = Z1 + 0.33, n = norm([jx - BELL.x, 0, jz - BELL.z]), paint = f >= 1330 && f < 1402;
    const yy = paint ? 1.87 + 0.07 * Math.sin((f - 1330) * 0.5) : 1.88, sweep = paint ? 0.22 * Math.sin((f - 1330) * 0.09) : 0;
    const dir = norm([n[0] * Math.cos(sweep) - n[2] * Math.sin(sweep), 0, n[0] * Math.sin(sweep) + n[2] * Math.cos(sweep)]);
    const tip: P3 = [BELL.x + dir[0] * (BELL.r * 1.06 + 0.012), yy, BELL.z + dir[2] * (BELL.r * 1.06 + 0.012)], away = ramp(f, 1400, 1410);
    const grip = add(add(tip, sc(dir, 0.7 + 0.2 * away)), [0, -0.28 - 0.1 * away, 0]); // the long brush (×1.85): 0.78 m from grip to tuft
    const a = stand("judge", JUDGE, jx, jz, Y, f, cam, { off: -0.3, face: f >= 1404 ? WINK : SMUG, hLW: grip, hR: [0.45, 0.5, 0.3], tilt: f >= 1404 ? 0.12 : 0.04 });
    A.push(a); const h = handsW(ctxOf(a), a.pose).L;
    const reach = Math.hypot(...sub(h, tip)); // the long-handled brush always ends on the bronze while painting
    props.push({ kind: "brush", key: "brush", pos: h, quat: orient(sub(h, tip), [0, 1, 0]), scale: paint || f < 1330 ? (reach + 0.01) / 0.42 : Math.min(1.9, (reach + 0.01) / 0.42) });
    A.push(stand("clerk", CLERK, -0.3, Z1 + 0.55, Y, f, cam, { off: 0.25, face: SLY, hR: [0.12, 0.75, 0.42], hL: [-0.12, 0.75, 0.42] }));
    fx.leak = false; fx.valance = false; // the curtain drawn right back that night
    return { actors: A, props, fx };
  }
  // ---------- P · an innocent palm on the inked bronze (1424 … 1565); Q · the thief's hand stops short (1566 … 1692)
  if (f < 1693) {
    fx.inside = true; fx.leak = false;
    const thief = f >= 1566, who = SUSPECTS[thief ? THIEF : 2], [x, z] = queue(0);
    const slit: P3 = [BELL.x, 1.42, Z1 + 0.02], mid: P3 = [BELL.x + 0.08, 1.62, Z1 - 0.18];
    let k: number, gap: number, ink = 0;
    if (!thief) { k = ramp(f, 1428, 1452) * (1 - ramp(f, 1522, 1546)); gap = 0.004 * Math.sin(f * 0.4) * ramp(f, 1453, 1460); ink = ramp(f, 1520, 1526); } // the palm shows pale on the bronze, comes off black
    else { k = 0.7 * ramp(f, 1570, 1600) * (1 - ramp(f, 1679, 1691)) + (f < 1662 && f >= 1600 ? 0.015 * Math.sin(f * 2.1) : 0); gap = 0; }
    const hand = add(lerp3(slit, BRONZE, k), sc(NC, (gap + 0.001) * k));
    const knot = lerp3(slit, mid, Math.min(1, k * 1.6));
    A.push(stand(who.id, who, x, z, Y, f, cam, { off: -0.35, face: thief ? NERVOUS : WAIT_A, rubL: k > 0.02 ? [slit, knot, hand] : undefined, hLW: k > 0.02 ? undefined : add(SLIT_IN, [0, 0, 0.06]), hR: BACK_R,
      hands: { L: { ink } } }));
    return { actors: A, props, fx };
  }
  // ---------- R · he falls to his knees before the judge; the roll slides out of his sleeve (1693 … 1747)
  if (f < 1748) {
    const [jx, , jz] = JUDGE_HALL, tx = jx - 0.8, tz = jz + 0.2, k = ramp(f, 1716, 1726); // caught standing, down on his knees at "confesó" (1727)
    A.push(stand("judge", JUDGE, jx, jz, Y, f, cam, { face: SMUG, hR: BACK_R, hL: BACK_L, look: 0.04 }));
    const a = kneel("thief", SUSPECTS[THIEF], tx, tz, Y, f, cam, { k, heading: Math.atan2(jx - tx, jz - tz), face: f < 1716 ? NERVOUS : ASHAMED, hR: [0.12, 0.92, 0.42], hL: [-0.12, 0.92, 0.42], tilt: 0.08 + 0.08 * ramp(f, 1718, 1730) });
    A.push(a);
    const h = handsW(ctxOf(a), a.pose).L, t = Math.max(0, f - 1727), fall = Math.min(1, t / 8), floor = Y + 0.07;
    const rollPos: P3 = t <= 0 ? add(h, [0, -0.06, 0]) : [h[0] + 0.03 * t * (t > 8 ? 1 : 0.5), mix(h[1] - 0.06, floor, fall * fall), h[2] + 0.025 * Math.min(t, 18)];
    if (f >= 1722) props.push({ kind: "roll", key: "roll", pos: rollPos, quat: qEuler(0, 0.4, -0.25 * Math.max(0, t - 8)) });
    return { actors: A, props, fx };
  }
  // ---------- S · six black hands, one clean; down into the hook (1748 … 1831)
  {
    const up = ramp(f, 1750, 1760) * (1 - ramp(f, 1800, 1816)), glow = ramp(f, 1788, 1797) * (1 - ramp(f, 1806, 1816));
    const inn = ramp(f, 1810, 1826);
    hook(f, cam, A, { push: 0 });
    for (let i = 0; i < 7; i++) { const a = A[i], c = ctxOf(a), thief = a.key === SUSPECTS[THIEF].id;
      const rel = (r: V3) => add(a.pose.hips, dl(a.pose.turn, ...r));
      if (thief) { a.pose.handR = lerp3(rel(BACK_R), rel([0.6, 1.6, 0.42]), up); a.hands = { R: { glow } }; a.pose.face = live(up > 0.5 ? PROUD : SLY, f, a.key); continue; }
      a.hands = { R: { ink: 1 }, L: { ink: 1 } };
      if (i === 0) { const raised = rel([-0.66, 1.4, 0.45]); a.pose.handL = lerp3(raised, c.L(SLIT_IN), Math.max(inn, 1 - up)); a.pose.handR = lerp3(rel(BACK_R), rel([0.66, 1.4, 0.45]), up); }
      else { a.pose.handR = lerp3(rel(BACK_R), rel([0.66, 1.4, 0.45]), up); a.pose.handL = lerp3(rel(BACK_L), rel([-0.66, 1.4, 0.45]), up); }
      if (up > 0.3) a.pose.face = live(SCORN, f, a.key); }
    doorGuards(f, cam, A, 0);
    return { actors: A, props, fx };
  }
}
void GUARD_PULL;

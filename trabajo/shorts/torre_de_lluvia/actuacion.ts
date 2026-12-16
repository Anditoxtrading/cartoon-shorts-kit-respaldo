// La lluvia que nadie le pagó · THE ACTING: who is on screen, where, in what pose, holding what. A pure function of the frame.
// Positions are world metres; poses are in the actor's own D units round its `at` (the kit's card characters).
// Props are solved here too (the hand is found with the same IK the card uses), so film.ts only draws.
import * as THREE from "three";
import { solvePose, type Pose3, type V3, type Face, type Foot } from "../../kit/character/skeleton";
import { ramp, mix, blinkAt, faceChange, stepWalk, talk, type Word } from "../../kit/character/motion";
import { lyingLens } from "../../kit/character/lying";
import { stance, seated, dl } from "./cuerpo";
import { RAINMAKER, CHAIRMAN, NAVY, CLERK, NEIGHBOURS, type Who } from "./reparto";
import { view, STEP, RUNG_Y, rungX, TF, DECK_Y, trayW, COUNCIL, Rm, g, DIAL } from "./camara";
const [DIAL_X, , DIAL_Z] = DIAL; // the glass of the dial
import { D_SCALE, TOWER, riverX, BRIDGE, DAM } from "./layout";
import { damPt } from "./presa";
import { filmF, BLOWS, postH, towerGrow, bridgeDrift, BRIDGE_GO } from "./pistas";
import WORDS from "./words_es.json";

export type PropKind = "can" | "secret" | "spoon" | "spyglass" | "hammer" | "umbrella" | "coins" | "pen" | "stamp" | "chair" | "dresser" | "dog";
export type Prop = { kind: PropKind; key: string; pos: V3; quat: [number, number, number, number]; scale: number; open?: number; peel?: number };
export type Actor = { key: string; who: Who; at: V3; pose: Pose3; cam: V3; S: number; lie?: { tip: number; slide: V3 }; hat?: { up?: number; tilt?: number } };
export type Stream = { from: V3; to: V3 };
export type Cast = { actors: Actor[]; props: Prop[]; streams: Stream[]; vulture?: { pos: V3; yaw: number; open: number; flap: number; look: number }; post?: { pos: V3; h: number; tip: number }; paper?: { pos: V3; normal: V3 } };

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
const at3 = (x: number, z: number, lift = 0): P3 => [x, g(x, z) + lift, z];

/** the prop's +y along `y`, its +z turned as close as it can to `z` */
const orient = (y: P3, z: P3): [number, number, number, number] => {
  const Y = v3(y).normalize(), Z0 = v3(z), Z = Z0.sub(Y.clone().multiplyScalar(Z0.dot(Y))).normalize(), X = new THREE.Vector3().crossVectors(Y, Z);
  if (!isFinite(Z.x) || Z.lengthSq() < 0.5) { const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), Y); return [q.x, q.y, q.z, q.w]; }
  const q = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(X, Y, Z)); return [q.x, q.y, q.z, q.w]; };
const qEuler = (x: number, y: number, z: number): [number, number, number, number] => { const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(x, y, z)); return [q.x, q.y, q.z, q.w]; };
const slerp = (a: [number, number, number, number], b: [number, number, number, number], t: number): [number, number, number, number] => { const q = new THREE.Quaternion(...a).slerp(new THREE.Quaternion(...b), t); return [q.x, q.y, q.z, q.w]; };

/** one actor's frame of reference: world → its own D, the heading of the lens from it */
class Ctx {
  S: number; az: number; camL: P3; constructor(public who: Who, public at: P3, public cam: P3) {
    this.S = D_SCALE * (who.style.size ?? 1); this.az = Math.atan2(cam[0] - at[0], cam[2] - at[2]); this.camL = this.L(cam); }
  L = (p: P3): P3 => [(p[0] - this.at[0]) / this.S, (p[1] - this.at[1]) / this.S, (p[2] - this.at[2]) / this.S];
  W = (p: P3): P3 => [this.at[0] + p[0] * this.S, this.at[1] + p[1] * this.S, this.at[2] + p[2] * this.S];
  /** a heading `off` from the lens, never more than `max` off the one it wants (`want`) */
  face = (want: number, k: number) => this.az + wrap(want - this.az) * k;
}
/** the hands in world metres after the same IK the card does (buildCharacter's toCam) */
const handsW = (c: Ctx, pose: Pose3, lie?: { tip: number; slide: P3 }) => {
  const eye = lie ? lyingLens(c.camL, [0, 0, 0], lie.tip, lie.slide) : c.camL;
  const toCam = v3(eye).sub(new THREE.Vector3(pose.hips[0], pose.hips[1] + 1.5, pose.hips[2])).normalize();
  const j = solvePose(pose, toCam), q = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), lie?.tip ?? 0);
  const w = (p: THREE.Vector3): P3 => { const r = p.clone().applyQuaternion(q).add(v3(lie?.slide ?? [0, 0, 0])); return c.W([r.x, r.y, r.z]); };
  return { R: w(j.handR), L: w(j.handL), head: w(j.head) };
};
const live = (face: Face, f: number, key: string): Face => ({ ...face, blink: Math.max(face.blink ?? 0, blinkAt(f, blinks(key))) });
const breathe = (f: number, key: string) => 0.018 * Math.sin(f * 0.11 + hash(key));
const words: Word[] = (WORDS as { w: string; a: number; b: number }[]).map((w) => ({ t: w.w.replace(/[^\p{L}]/gu, ""), f0: Math.round(w.a * 30), f1: Math.round(w.b * 30) }));
const lineOf = (f0: number, f1: number) => words.filter((w) => w.f0 >= f0 && w.f0 < f1);
const talking = (face: Face, f: number, line: Word[]): Face => { const t = talk(f, line); return t.talking ? { ...face, mouth: "talk", talk: t.mouth } : face; };

// ---------- faces ----------
const HERO = RAINMAKER.face;
const SMUG: Face = { ...HERO, eyes: "arc", mouth: "smirk", mouthTilt: 0.2, brows: { ang: -0.12, height: 0.05 } };
const CALM: Face = { ...HERO, eyes: "moon", lid: 0.45, mouth: "line", brows: { ang: -0.05, height: 0.0 } };
const ANNOYED: Face = { ...HERO, eyes: "moon", lid: 0.55, mouth: "wavy", brows: { ang: -0.28, height: -0.02 } };
const SURPRISE: Face = { ...HERO, eyes: "O", mouth: "o", mouthOpen: 0.5, brows: { ang: 0.18, height: 0.07 } };
const LAUGH: Face = { eyes: "arc", mouth: "laugh", mouthOpen: 0.85, brows: { ang: 0.16, height: 0.06 }, eyesY: 0.02 };
const GRIN: Face = { eyes: "arc", mouth: "smile", brows: { ang: 0.1, height: 0.04 }, eyesY: 0.02 };
const SOUR: Face = { eyes: "moon", lid: 0.45, mouth: "wavy", brows: { ang: -0.22, height: -0.02 }, eyesY: 0.02 };
const SHOCK: Face = { eyes: "O", mouth: "o", mouthOpen: 0.9, brows: { ang: 0.22, height: 0.1 }, eyesY: 0.0 };
const UP: Face = { eyes: "O", mouth: "o", mouthOpen: 0.35, brows: { ang: 0.12, height: 0.07 }, eyesY: -0.16 };
const SHOUT: Face = { eyes: "O", mouth: "talk", brows: { ang: -0.34, height: -0.02 }, eyesY: -0.1 }; // angry, not a grin

// ---------- the ladder ----------
const ladderPt = (r: number): P3 => { const y = RUNG_Y(Math.max(0, r)); return [TOWER.x + rungX(y) + 0.1, TF + y + 0.03, TOWER.z]; };
/** the foot of one parity on a ladder climbed to rung rr (continuous): it sits on its rung, swings two rungs up in the second half */
const climbRung = (rr: number, p: number) => { const u = (rr - p) / 2, b = 2 * Math.floor(u) + p, t = u - Math.floor(u); return Math.min(16, Math.max(0, b + 2 * ramp(t, 0.5, 1))); };
const RAIL_R: P3 = [TOWER.x + rungX(RUNG_Y(16)) - 0.08, TF + RUNG_Y(16) + 0.78, TOWER.z + 0.28];
/** the rung he is on, film-wide: he climbs in N (from 1740) and in the loop's first 21 frames, 3.3 f a rung */
const rungAt = (fAbs: number) => Math.min(16, Math.max(0, (fAbs - 1740) / 3.3));

function heroClimb(c: Ctx, rr: number, f: number): Pose3 {
  const fR = ladderPt(climbRung(rr, 0)), fL = ladderPt(climbRung(rr, 1)), yMid = (fR[1] + fL[1]) / 2, top = Math.max(fR[1], fL[1]);
  const hipY = Math.min(yMid + 0.47, top + 0.42), hx = TOWER.x + rungX(hipY - TF) + 0.3;
  const turn = c.face(Math.PI / 2, 0.45);
  const handY = (side: number) => hipY + 0.55 + 0.12 * Math.sin((rr + (side > 0 ? 0 : 1)) * Math.PI);
  const rail = (side: number): P3 => { const y = handY(side); return [TOWER.x + rungX(y - TF) + 0.04, y, TOWER.z + side * 0.27]; };
  return { hips: c.L([hx, hipY, TOWER.z]), turn, lean: [0.06, 0], head: { turn: c.az + 0.1, tilt: 0.03 },
    footR: { p: c.L(add(fR, [0, 0, 0.12])), heading: turn }, footL: { p: c.L(add(fL, [0, 0, -0.12])), heading: turn },
    kneePoleR: dl(turn, 0.3, 0, 1), kneePoleL: dl(turn, -0.3, 0, 1), handR: c.L(rail(1)), handL: c.L(rail(-1)), face: live(CALM, f, "hero") };
}
/** the approved still (fija.ts view 9120) for a lens at c.cam */
function heroTop(c: Ctx, f: number, face: Face, handL?: P3, handR?: P3): Pose3 {
  const turn = c.az - 0.25;
  return stance({ at: [0, 0], turn, weight: -1, open: 0, lean: [-0.06, 0], head: { turn: c.az + 0.12, tilt: -0.04 }, handR: [0.5, 0.5, 0], handL: [-0.62, 0.42, 0.12],
    handRAt: c.L(handR ?? RAIL_R), handLAt: handL ? c.L(handL) : undefined, elbowL: dl(turn, -1.2, -0.2, 0.1), face: live(face, f, "hero"), drop: breathe(f, "hero") });
}
const mixPose = (a: Pose3, b: Pose3, t: number): Pose3 => {
  if (t <= 0) return a; if (t >= 1) return b;
  const m = (x: V3, y: V3): V3 => [mix(x[0], y[0], t), mix(x[1], y[1], t), mix(x[2], y[2], t)], ft = (x: Foot, y: Foot): Foot => ({ p: m(x.p, y.p), heading: mix(x.heading, y.heading, t), toe: mix(x.toe ?? 0, y.toe ?? 0, t) });
  return { ...b, hips: m(a.hips, b.hips), turn: mix(a.turn, b.turn, t), footR: ft(a.footR, b.footR), footL: ft(a.footL, b.footL), handR: m(a.handR, b.handR), handL: m(a.handL, b.handL),
    lean: [mix(a.lean?.[0] ?? 0, b.lean?.[0] ?? 0, t), mix(a.lean?.[1] ?? 0, b.lean?.[1] ?? 0, t)] };
};
/** the can tucked under the left arm, as in the still: label to the lens */
const tuckedCan = (hand: P3, turn: number, cam: P3): Prop => { const away = norm([cam[0] - hand[0], 0, cam[2] - hand[2]]);
  return { kind: "can", key: "heroCan", pos: add(add(hand, sc(away, -0.05)), [0, 0.07, 0]), quat: qEuler(0, turn - Math.PI / 2 + 1.4, 0.3), scale: 0.72 }; };

/** stirring tray i from the deck: where he stands, where the hand goes, the spoon */
const TRAY_R = 1.08;
const deckSpot = (i: number, r = TRAY_R): P3 => { const a = (i / 8) * Math.PI * 2 + Math.PI / 8; return [TOWER.x + r * Math.cos(a), DECK_Y, TOWER.z + r * Math.sin(a)]; };
function stir(c: Ctx, i: number, f: number, face: Face, hop = 0): { pose: Pose3; spoon: Prop } {
  const tray = trayW(i), toHero = norm([c.at[0] - tray[0], 0, c.at[2] - tray[2]]), ph = f * 0.5;
  const hand = add(add(tray, add(sc(toHero, 0.2), [0, 0.19, 0])), [0.05 * Math.cos(ph), 0.02 * Math.sin(ph * 2), 0.05 * Math.sin(ph)]);
  const want = Math.atan2(tray[0] - c.at[0], tray[2] - c.at[2]), turn = c.face(want, 0.5);
  const pose = stance({ at: [0, 0], turn, weight: 1, open: 0.08, lean: [0, 0], head: { turn: c.az + 0.1, tilt: 0.04 }, handR: [0.4, 0.4, 0.3], handL: [-0.55, 0.3, 0.1], handRAt: c.L(hand), face: live(face, f, "hero"), drop: breathe(f, "hero") - hop });
  const dir = norm(sub(add(tray, [0, -0.03, 0]), hand));
  return { pose, spoon: { kind: "spoon", key: "spoon", pos: hand, quat: orient(dir, sub(c.cam, hand)), scale: c.S } };
}
/** hammer swing: 1 = raised, 0 = on the nail; blows at the given frames */
const swing = (f: number, blows: number[]) => { let s = 0; for (const b of blows) { if (f >= b - 10 && f < b + 6) s = Math.max(s, f < b - 3 ? ramp(f, b - 10, b - 5) : f < b ? 1 - ramp(f, b - 2.2, b) : 0); } return s; };
function hammerer(c: Ctx, nail: P3, f: number, blows: number[], face: Face, key: string): { pose: Pose3; hammer: Prop } {
  const s = swing(f, blows), toMe = norm([c.at[0] - nail[0], 0, c.at[2] - nail[2]]);
  const want = Math.atan2(nail[0] - c.at[0], nail[2] - c.at[2]), turn = c.face(want, 0.55);
  const down = add(add(nail, sc(toMe, 0.3)), [0, 0.06, 0]), up = add(add(nail, sc(toMe, 0.42)), [0, 0.62, 0]), hand = lerp3(down, up, s);
  const headAt = lerp3(add(nail, [0, 0.03, 0]), add(up, add(sc(toMe, 0.15), [0, 0.3, 0])), s), dir = norm(sub(headAt, hand));
  const pose = stance({ at: [0, 0], turn, weight: 1, open: 0.12, lean: [0, 0], head: { turn: c.az + 0.1, tilt: 0.05 * s }, handR: [0.4, 0.4, 0.3], handL: [-0.55, 0.45, 0.15], handRAt: c.L(hand), face: live(face, f, key), drop: 0.06 * (1 - s) + breathe(f, key) });
  return { pose, hammer: { kind: "hammer", key: key + "Hammer", pos: hand, quat: orient(dir, sub(c.cam, hand)), scale: c.S } };
}
/** arms crossed, hands on hips, hands on belly … (relative to the hips) */
const IDLE = { handR: [0.55, 0.32, 0.08] as V3, handL: [-0.55, 0.32, 0.08] as V3 };
const HIPS = { handR: [0.52, 0.2, -0.05] as V3, handL: [-0.52, 0.2, -0.05] as V3 };
const CROSSED = { handR: [-0.18, 0.62, 0.38] as V3, handL: [0.2, 0.66, 0.4] as V3 };
const BELLY = { handR: [0.25, 0.42, 0.42] as V3, handL: [-0.25, 0.4, 0.42] as V3 };

// ---------- roofs (set once by film.ts from the town that was built) ----------
let ROOFS: { x: number; z: number; y: number; face: P3 }[] = [];
export const setRoofs = (r: typeof ROOFS) => { ROOFS = r; };

/** everything that acts at frame f */
export function cast(fIn: number): Cast {
  const f = fIn >= 1775 ? fIn - 1796 : filmF(fIn), v = view(fIn), cam: P3 = [v[0], v[1], v[2]]; // the last 21 frames act shot A's pre-roll: the climb settles into frame 0's pose
  const out: Cast = { actors: [], props: [], streams: [] };
  const put = (key: string, who: Who, c: Ctx, pose: Pose3, extra: Partial<Actor> = {}) => { out.actors.push({ key, who, at: c.at, pose, cam: c.cam, S: c.S, ...extra }); };

  // ================= A · on the ladder (−21 … 230) =================
  if (f < 230) {
    const fAbs = f < 0 ? f + 1796 : 2000, rr = f < 0 ? rungAt(fAbs) : 16;
    const c = new Ctx(RAINMAKER, f < 0 ? ladderPt(rr) : STEP, cam);
    if (f < 0) {
      const top = new Ctx(RAINMAKER, STEP, cam), climbC = c, climb = heroClimb(climbC, rr, f);
      const t = ramp(f, -7, -1);
      if (t <= 0) { put("hero", RAINMAKER, c, climb); const h = handsW(c, climb); out.props.push(tuckedCan(h.L, climb.turn, cam)); }
      else { // settle onto the top rung: both poses expressed round STEP
        const climbTop = heroClimb(top, rr, f), still = heroTop(top, f, HERO), p = mixPose(climbTop, still, t);
        put("hero", RAINMAKER, top, p); const h = handsW(top, p); out.props.push(tuckedCan(h.L, p.turn, cam)); }
      return finish(out, f);
    }
    // 0-58 the still; 56-66 the can comes out; 66-104 pours into tray 7; 104-120 back under the arm; 150-185 points at the reservoir
    const tray = trayW(7), pourHand: P3 = add(STEP, [0.22, 1.2, -0.42]);
    const tuck = heroTop(c, f, HERO), hT = handsW(c, tuck).L;
    const k = f < 80 ? ramp(f, 56, 66) : 1 - ramp(f, 104, 118);
    const handL = lerp3(hT, pourHand, k);
    const point = ramp(f, 150, 160) * (1 - ramp(f, 186, 198));
    const ptDir = norm([-0.88, 0.32, 0.36]), handR = lerp3(RAIL_R, add(add(STEP, [0, 1.25, 0.18]), sc(ptDir, 0.5)), point);
    const face = f < 60 ? HERO : f < 110 ? faceChange(HERO, SMUG, ramp(f, 60, 70)) : f < 150 ? SMUG : faceChange(SMUG, CALM, ramp(f, 150, 160));
    const pose = heroTop(c, f, face, k > 0 ? handL : undefined, point > 0 ? handR : undefined);
    if (point > 0) pose.head = { turn: c.az + 0.12 - 0.25 * point, tilt: -0.04 };
    put("hero", RAINMAKER, c, pose);
    const h = handsW(c, pose);
    if (k <= 0) out.props.push(tuckedCan(h.L, pose.turn, cam));
    else { const pourDir = norm(sub(add(tray, [0, 0.45, 0]), h.L)), tilt = ramp(f, 64, 72) * (1 - ramp(f, 100, 106));
      const tucked = tuckedCan(h.L, pose.turn, cam), pouring = orient(lerp3([0, 1, 0], [pourDir[0], -0.35, pourDir[2]], tilt), sub(cam, h.L));
      const q = slerp(tucked.quat, pouring, k), pos = lerp3(tucked.pos, add(h.L, [0, 0.04, 0]), k);
      out.props.push({ kind: "can", key: "heroCan", pos, quat: q, scale: 0.72 });
      if (tilt > 0.6) { const mouth = add(pos, sc(v3([0, 1, 0]).applyQuaternion(new THREE.Quaternion(...q)).toArray() as P3, 0.11)); out.streams.push({ from: mouth, to: [mouth[0], tray[1] + 0.02, mouth[2]] }); } }
    return finish(out, f);
  }

  // ================= B · the council room (230 … 380) =================
  if (f < 380) { room(out, f, cam, "B"); return finish(out, f); }

  // ================= C · days before, one take (380 … 816) =================
  if (f < 816) {
    const HERO_F: P3 = at3(55.85, -45.3), POST: P3 = at3(55.3, -45.7);
    if (f < 449) { // lying in the grass, hands behind the head; at 438 he springs up like a plank, the post with him
      const tip = (Math.PI / 2) * (1 - ramp(f, 437, 445)) - 0.08 * Math.sin(Math.PI * ramp(f, 444, 449));
      const c = new Ctx(RAINMAKER, HERO_F, cam), slide: V3 = [0, 0.38 * (1 - ramp(f, 437, 443)), 0], eye = lyingLens(c.camL, [0, 0, 0], tip, slide);
      const az = Math.atan2(eye[0], eye[2]), turn = az + 0.2;
      const upF = ramp(f, 436, 440), face = f < 436 ? (f < 418 ? CALM : faceChange(CALM, SMUG, ramp(f, 418, 428))) : faceChange(SMUG, SURPRISE, upF);
      const pose = stance({ at: [0, 0], turn, weight: 1, open: 0.15 * (1 - upF), lean: [0, 0], head: { turn: az + 0.1 }, handR: [0.3, 1.9, -0.15], handL: [-0.3, 1.9, -0.15],
        elbowR: dl(turn, 1.4, 1.2, 0), elbowL: dl(turn, -1.4, 1.2, 0), face: live(face, f, "hero") });
      if (upF > 0) { pose.handR = mix3v(pose.handR, add(pose.hips, dl(turn, 0.55, 0.3, 0.05)), upF); pose.handL = mix3v(pose.handL, add(pose.hips, dl(turn, -0.55, 0.3, 0.05)), upF); }
      put("hero", RAINMAKER, c, pose, { lie: { tip, slide } });
      out.post = { pos: POST, h: 1.25, tip };
      return finish(out, f);
    }
    if (f < 522) { // the three blows; the chairman walks in with the coins; the raised hand at 518
      const c = new Ctx(RAINMAKER, HERO_F, cam), nail: P3 = add(POST, [0.02, postH(f) + 0.02, 0.04]);
      const face = f < 480 ? CALM : f < 512 ? faceChange(CALM, SMUG, ramp(f, 498, 508)) : SMUG;
      const hm = hammerer(c, nail, f, BLOWS, face, "hero");
      if (f >= 506) { const stop = ramp(f, 508, 516), cc = HERO_F; void cc; hm.pose.handL = mix3v(hm.pose.handL, add(hm.pose.hips, dl(hm.pose.turn, -0.5, 1.15, 0.55)), stop); }
      put("hero", RAINMAKER, c, hm.pose); out.props.push(hm.hammer);
      out.post = { pos: POST, h: postH(f), tip: 0 };
      // the chairman: walks in from the east, offers the coins on "por adelantado", stops dead at the raised hand
      const walkIn = { f0: 446, origin: [60.0, -43.3] as [number, number], heading: Math.atan2(56.85 - 60.0, -44.5 + 43.3), L: 0.6, width: 0.14, steps: 6, height: 1.21, drop: 0.05 };
      const ch = chairmanWalk(walkIn, f, cam, f < 512 ? GRIN : faceChange(GRIN, SHOCK, ramp(f, 518, 526)), 500);
      put("chairman", CHAIRMAN, ch.c, ch.pose); if (ch.coins) out.props.push(ch.coins);
      return finish(out, f);
    }
    if (f < 541) { // the week in a time-lapse: he jumps from corner to corner up the growing tower; the chairman hurries off
      const k = Math.floor((f - 522) / 3) % 4, cx = [1, -1, -1, 1][k], cz = [1, 1, -1, -1][k], y = TF + towerGrow(f) * (TOWER.h - 0.4) * ((k + 1) / 4);
      const spot: P3 = [TOWER.x + cx * 1.75, Math.max(g(TOWER.x + cx * 1.75, TOWER.z + cz * 1.75), y), TOWER.z + cz * 1.75];
      const c = new Ctx(RAINMAKER, spot, cam), nail: P3 = [TOWER.x + cx * 1.25, spot[1] + 0.9, TOWER.z + cz * 1.25];
      const hm = hammerer(c, nail, f, [524, 527, 530, 533, 536, 539].map((b) => b + 1), SMUG, "hero");
      put("hero", RAINMAKER, c, hm.pose); out.props.push(hm.hammer);
      const away = { f0: 520, origin: [56.9, -44.4] as [number, number], heading: Math.atan2(62 - 56.9, -41 + 44.4), L: 0.62, width: 0.14, steps: 6, height: 1.21, drop: 0.07 };
      const ch = chairmanWalk(away, 520 + (f - 520) * 1.6, cam, SOUR, 1e9); if (f < 538) put("chairman", CHAIRMAN, ch.c, ch.pose);
      return finish(out, f);
    }
    if (f < 600) { // the time-lapse goes on, on the deck: he hops from tray to tray; "Dos." the vulture lands on the rail
      const i = f < 571 ? Math.floor((f - 541) / 5) % 8 : 7, hop = f < 571 ? 0.25 * Math.sin(Math.PI * (((f - 541) % 5) / 5)) : 0;
      const spot = deckSpot(i), c = new Ctx(RAINMAKER, [spot[0], DECK_Y, spot[2]], cam);
      const face = f < 571 ? SMUG : faceChange(SMUG, ANNOYED, ramp(f, 574, 582));
      const st = stir(c, i, f, face, hop * 0 - 0.0); if (hop > 0) st.pose.hips = add(st.pose.hips, [0, hop / c.S, 0]), st.pose.footR.p = add(st.pose.footR.p, [0, hop / c.S, 0]), st.pose.footL.p = add(st.pose.footL.p, [0, hop / c.S, 0]);
      put("hero", RAINMAKER, c, st.pose); out.props.push({ ...st.spoon, pos: add(st.spoon.pos, [0, hop, 0]) });
      const land: P3 = [TOWER.x + 1.32, DECK_Y + 1.02, TOWER.z - 1.32], from: P3 = [TOWER.x + 7, DECK_Y + 5, TOWER.z - 8], t = ramp(f, 556, 571);
      if (f >= 556) out.vulture = { pos: lerp3(from, land, t), yaw: Math.atan2(cam[0] - land[0], cam[2] - land[2]) - 0.6, open: 1 - ramp(f, 571, 577), flap: f * 0.9, look: f > 578 ? -0.6 : 0 };
      return finish(out, f);
    }
    council(out, f, cam, "C");
    return finish(out, f);
  }

  // ================= G · the drops, the umbrella; the flood in town (816 … 983) =================
  if (f < 983) {
    if (f < 853) council(out, f, cam, "G");
    else if (f < 900) { // "Llovió otro": on the deck, both arms up in the downpour
      const c = new Ctx(RAINMAKER, [54.1, DECK_Y, TOWER.z - 0.75], cam), pump = 0.08 * Math.sin(f * 0.45), up = ramp(f, 853, 859);
      const pose = stance({ at: [0, 0], turn: c.az + 0.15, weight: 1, open: 0.12, lean: [0, 0], head: { turn: c.az + 0.1, tilt: 0.1 }, handR: mix3v([0.35, 0.6, 0.2], [0.95, 1.95 + pump, 0.2], up), handL: mix3v([-0.35, 0.6, 0.2], [-0.95, 1.95 - pump, 0.2], up), /* wide, clear of the big head */
        elbowR: dl(c.az + 0.15, 1.4, 1.2, 0), elbowL: dl(c.az + 0.15, -1.4, 1.2, 0), face: live(LAUGH, f, "hero"), drop: breathe(f, "hero") });
      put("hero", RAINMAKER, c, pose); }
    else neighboursOnRoofs(out, f, cam);
    return finish(out, f);
  }
  // ================= H · on the deck in the rain (983 … 1146) =================
  if (f < 1146) {
    if (f < 1146) { const i = 6, spot = deckSpot(i), c = new Ctx(RAINMAKER, [spot[0], DECK_Y, spot[2]], cam);
      const st = stir(c, i, f, f < 1040 ? CALM : faceChange(CALM, SMUG, ramp(f, 1040, 1050)));
      put("hero", RAINMAKER, c, st.pose); out.props.push(st.spoon); }
    return finish(out, f);
  }
  // ================= I · the crowd with umbrellas; the can with no secret (1146 … 1281) =================
  if (f < 1281) {
    const line = lineOf(1146, 1210);
    // in front of the low lens, looking up: the two outer umbrellas lean out of the way, the far one leans to the tower, the shouter has none
    const crowd: [number, number, number, number][] = [[52.3, -42.62, 0, -1], [53.8, -42.68, 1, 0], [52.98, -43.8, 2, 2], [54.5, -43.24, 3, 1]];
    const fwd = norm([1.2, 0, -5.2]), right: P3 = [-fwd[2], 0, fwd[0]];
    if (f < 1232) for (const [x, z, j, lean] of crowd) {
      const who = NEIGHBOURS[j], c = new Ctx(who, at3(x, z), cam), toT = Math.atan2(TOWER.x - x, TOWER.z - z), turn = c.face(toT, 0.5);
      const shout = j === 1, face = shout ? talking(SHOUT, f, line) : ANNOYED;
      const shake = shout ? 0.1 * Math.sin(f * 0.7) : 0;
      const pose = stance({ at: [0, 0], turn, weight: j % 2 ? 1 : -1, open: 0.05, lean: [0, 0], head: { turn: c.az + 0.1, tilt: shake * 0.4 }, handR: shout ? [0.45, 1.55 + shake, 0.4] : [0.28, 1.0, 0.35], handL: [-0.55, 0.32, 0.08], face: live(face, f, who.id), drop: breathe(f, who.id) });
      put(who.id, who, c, pose);
      if (!shout) { const h = handsW(c, pose), tilt: P3 = lean === 2 ? add([0, 1, 0], sc(fwd, 0.35)) : add([0, 1, 0], sc(right, 0.75 * lean));
        out.props.push({ kind: "umbrella", key: "umb" + j, pos: h.R, quat: orient(add(tilt, [0.04 * Math.sin(f * 0.05 + j), 0, 0]), sub(cam, h.R)), scale: 0.95, open: 1 }); }
    }
    // the hero: peeks over the rail, then steps back, picks up the SECRET can and holds it out; the label peels off on "secreto"
    if (f < 1222) { const c = new Ctx(RAINMAKER, [53.8, DECK_Y, TOWER.z + 1.0], cam);
      const pose = stance({ at: [0, 0], turn: c.face(0, 0.4), weight: 1, open: 0.05, lean: [0, 0.22], head: { turn: c.az + 0.1, tilt: 0.06 }, handR: [0.4, 1.0, 0.5], handL: [-0.4, 1.0, 0.5],
        handRAt: c.L([54.05, DECK_Y + 1.02, TOWER.z + 1.33]), handLAt: c.L([53.55, DECK_Y + 1.02, TOWER.z + 1.33]), face: live(f < 1190 ? SMUG : CALM, f, "hero") });
      put("hero", RAINMAKER, c, pose); }
    else { const c = new Ctx(RAINMAKER, [53.4, DECK_Y, TOWER.z + 0.3], cam), up = ramp(f, 1224, 1236);
      const hold: P3 = [53.56, DECK_Y + 1.2, TOWER.z + 0.68], face = f < 1262 ? CALM : faceChange(CALM, SMUG, ramp(f, 1262, 1270));
      const pose = stance({ at: [0, 0], turn: c.az - 0.2, weight: -1, open: 0.05, lean: [0, 0], head: { turn: c.az + 0.1, tilt: -0.05 }, handR: [0.5, 0.3, 0.05], handL: [-0.4, 0.6, 0.5],
        handLAt: c.L(lerp3(c.W([-0.5, 0.3, 0.3]), hold, up)), face: live(face, f, "hero"), drop: breathe(f, "hero") });
      put("hero", RAINMAKER, c, pose); const h = handsW(c, pose);
      out.props.push({ kind: "secret", key: "secret", pos: add(h.L, [0, 0.03, 0]), quat: orient(add([0, 1, 0], sc(norm([cam[0] - h.L[0], 0, cam[2] - h.L[2]]), 0.6)), sub(cam, h.L)), scale: 0.8, peel: ramp(f, 1243, 1262) }); } // tipped to the lens: the open top shows
    return finish(out, f);
  }
  // ================= J · he taps the barometer; the needle falls (1281 … 1372) =================
  if (f < 1372) {
    const c = new Ctx(RAINMAKER, at3(57.0, -45.4), cam), dial: P3 = add([DIAL_X, TF + 1.45, DIAL_Z], [0.02, 0, 0.06]);
    const tap = [1300, 1309, 1318].reduce((m, t) => Math.max(m, f >= t - 4 && f < t + 4 ? 1 - Math.abs(f - t) / 4 : 0), 0), reach = ramp(f, 1292, 1297) * (1 - ramp(f, 1322, 1328));
    const face = f < 1331 ? CALM : faceChange(CALM, SMUG, ramp(f, 1331, 1340));
    const pose = stance({ at: [0, 0], turn: c.az - 0.35, weight: 1, open: 0.05, lean: [-0.12 * reach, 0], head: { turn: c.az + 0.1 }, handR: CROSSED.handR, handL: CROSSED.handL, face: live(face, f, "hero"), drop: breathe(f, "hero") });
    if (reach > 0) pose.handR = mix3v(pose.handR, c.L(add(dial, [0.1 * (1 - tap), 0, 0.12 * (1 - tap)])), reach);
    put("hero", RAINMAKER, c, pose);
    return finish(out, f);
  }
  // ================= K · the town where nobody looks up; the tower rises (1372 … 1556) =================
  if (f < 1556) {
    if (f >= 1372 && f < 1477) for (const [j, z0, dir] of [[0, 116, 1], [2, 104, -1], [4, 124, 1]] as [number, number, number][]) {
      const who = NEIGHBOURS[j], x0 = riverX(z0) + 8.6 + j * 0.25, heading = dir > 0 ? Math.PI : 0;
      const w = stepWalk({ f0: 1366 + j * 4, origin: [x0, z0], heading, L: 0.36, width: 0.12, steps: 12, height: 1.21, drop: 0.05 }, f);
      const at = at3(w.hips[0], w.hips[2]), c = new Ctx(who, at, cam), turn = c.face(heading, 0.5);
      const pose: Pose3 = { hips: c.L([w.hips[0], at[1] + w.hips[1] * c.S, w.hips[2]]), turn, footR: { ...w.footR, p: c.L([w.footR.p[0], g(w.footR.p[0], w.footR.p[2]) + w.footR.p[1] * c.S, w.footR.p[2]]) }, footL: { ...w.footL, p: c.L([w.footL.p[0], g(w.footL.p[0], w.footL.p[2]) + w.footL.p[1] * c.S, w.footL.p[2]]) },
        head: { turn: c.az + 0.1 }, handR: [0, 0, 0], handL: [0, 0, 0], face: live(GRIN, f, who.id) };
      pose.handR = add(pose.hips, dl(turn, 0.55, 0.32, 0.15 * w.forwardR)); pose.handL = add(pose.hips, dl(turn, -0.55, 0.32, -0.15 * w.forwardR));
      put(who.id, who, c, pose);
    }
    if (f >= 1477) { const k = Math.floor((f - 1477) / 3) % 4, cx = [1, -1, -1, 1][k], cz = [1, 1, -1, -1][k], y = TF + towerGrow(f) * (TOWER.h - 0.4) * ((k + 1) / 4);
      const spot: P3 = [TOWER.x + cx * 1.75, Math.max(g(TOWER.x + cx * 1.75, TOWER.z + cz * 1.75), y), TOWER.z + cz * 1.75], c = new Ctx(RAINMAKER, spot, cam);
      const hm = hammerer(c, [TOWER.x + cx * 1.25, spot[1] + 0.9, TOWER.z + cz * 1.25], f, [1480, 1483, 1486, 1489, 1492, 1495, 1498, 1501, 1504, 1507, 1510, 1513, 1516, 1519, 1522, 1525, 1528, 1531, 1534, 1537, 1540, 1543, 1546, 1549], SMUG, "hero");
      put("hero", RAINMAKER, c, hm.pose); out.props.push(hm.hammer); }
    return finish(out, f);
  }
  // ================= L · the wave (1556 … 1669): two neighbours caught on the bridge ride it away =================
  if (f < 1669) {
    if (f < 1630) { // the chairman on the crest, ankle-deep in the overflow: a face, and the scale of the wall
      const p = damPt(22, 1.6, DAM.crest + 0.4), c = new Ctx(CHAIRMAN, [p.x, p.y, p.z], cam), up = ramp(f, 1566, 1572), wave = 0.12 * Math.sin(f * 0.7);
      const pose = stance({ at: [0, 0], turn: c.az + 0.3, weight: 1, open: 0.2, lean: [0, 0], head: { turn: c.az + 0.1, tilt: 0.05 }, handR: mix3v([0.4, 0.5, 0.2], [0.95, 1.95 + wave, 0.2], up), handL: mix3v([-0.4, 0.5, 0.2], [-0.95, 1.95 - wave, 0.2], up),
        elbowR: dl(c.az, 1.4, 1.2, 0), elbowL: dl(c.az, -1.4, 1.2, 0), face: live(up > 0.5 ? SHOCK : UP, f, "chairman"), drop: breathe(f, "chairman") });
      put("chairman", CHAIRMAN, c, pose); }
    if (f >= 1600) { const b = bridgeDrift(f), x0 = riverX(BRIDGE.z), deck = Math.max(g(x0 - BRIDGE.len / 2, BRIDGE.z), g(x0 + BRIDGE.len / 2, BRIDGE.z)) + 0.15 - 0.12;
      ([[1, -2.2], [3, 1.6]] as [number, number][]).forEach(([j, lx], k) => {
        const yaw = b.yaw, at: P3 = [x0 + b.dx + lx * Math.cos(yaw), deck + b.up + lx * Math.sin(b.roll), BRIDGE.z + b.dz - lx * Math.sin(yaw)], who = NEIGHBOURS[j], c = new Ctx(who, at, cam);
        const go = ramp(f, BRIDGE_GO - 4, BRIDGE_GO + 4), wave = 0.1 * Math.sin(f * 0.6 + k * 2);
        const pose = stance({ at: [0, 0], turn: c.az + (k ? -0.3 : 0.3), weight: k ? 1 : -1, open: 0.2, lean: [0, 0], head: { turn: c.az + 0.1, tilt: 0.06 * Math.sin(f * 0.3 + k) },
          handR: mix3v([0.45, 0.5, 0.2], [0.95, 1.95 + wave, 0.2], go), handL: mix3v([-0.45, 0.5, 0.2], [-0.95, 1.95 - wave, 0.2], go), elbowR: dl(c.az, 1.4, 1.2, 0), elbowL: dl(c.az, -1.4, 1.2, 0),
          face: live(f < BRIDGE_GO - 4 ? UP : SHOCK, f, who.id), drop: breathe(f, who.id) });
        put(who.id, who, c, pose); }); }
    return finish(out, f);
  }
  // ================= M · the lawsuit stamped (1669 … 1732) =================
  if (f < 1732) { room(out, f, cam, "M"); return finish(out, f); }
  // ================= N · nailed to the post; back up the ladder (1732 … 1775) =================
  {
    const POSTPT: P3 = [TOWER.x + 1.25, TF + 1.3, TOWER.z + 1.25] /* the corner leg at 1 m up */, nrm: P3 = norm([1, 0, 1]);
    out.paper = { pos: add(POSTPT, sc(nrm, 0.24)), normal: nrm }; // 0.115 left it inside the leg: only its edges showed
    const nv = new Ctx(NAVY, at3(54.98, -45.14), cam) /* beside the post, not in front of the paper */, hm = hammerer(nv, add(POSTPT, add(sc(nrm, 0.255), [0, 0.17, 0])), f, [1738, 1748], SOUR, "navy");
    if (f < 1734) hm.pose.handL = add(hm.pose.hips, dl(hm.pose.turn, -0.3, 0.9, 0.6));
    put("navy", NAVY, nv, hm.pose); out.props.push(hm.hammer);
    const rr = rungAt(fIn), c = new Ctx(RAINMAKER, ladderPt(rr), cam), p = heroClimb(c, rr, f);
    put("hero", RAINMAKER, c, p); const h = handsW(c, p); out.props.push(tuckedCan(h.L, p.turn, cam));
    return finish(out, f);
  }
}
const mix3v = (a: V3, b: V3, t: number): V3 => [mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t)];

/** the chairman walking on the knoll (C): a step plan in world xz; holds out the coins after `offer` */
function chairmanWalk(pl: { f0: number; origin: [number, number]; heading: number; L: number; width: number; steps: number; height: number; drop: number }, f: number, cam: P3, face: Face, offer: number) {
  const w = stepWalk(pl, f), at = at3(w.hips[0], w.hips[2]), c = new Ctx(CHAIRMAN, at, cam), S = c.S;
  const turn = c.face(pl.heading, 0.55), ground = (x: number, z: number) => g(x, z);
  const pose: Pose3 = { hips: c.L([w.hips[0], at[1] + w.hips[1] * S, w.hips[2]]), turn, head: { turn: c.az + 0.1 },
    footR: { ...w.footR, p: c.L([w.footR.p[0], ground(w.footR.p[0], w.footR.p[2]) + w.footR.p[1] * S, w.footR.p[2]]) }, footL: { ...w.footL, p: c.L([w.footL.p[0], ground(w.footL.p[0], w.footL.p[2]) + w.footL.p[1] * S, w.footL.p[2]]) },
    handR: [0, 0, 0], handL: [0, 0, 0], face: live(face, f, "chairman") };
  const o = ramp(f, offer, offer + 8);
  pose.handR = add(pose.hips, mix3v(dl(turn, 0.6, 0.35, 0.15 * w.forwardR), dl(turn, 0.35, 0.95, 0.75), o));
  pose.handL = add(pose.hips, dl(turn, -0.6, 0.35, -0.15 * w.forwardR));
  let coins: Prop | undefined;
  if (o > 0.2) { const h = handsW(c, pose); coins = { kind: "coins", key: "coins", pos: add(h.R, [0, 0.03, 0]), quat: qEuler(0, 0, 0), scale: S }; }
  return { c, pose, coins };
}

/** the council room: B (laughter, the signature, the contract; the rainmaker tips his hat) and M (the stamp) */
const SEAT_H = 0.5;
function room(out: Cast, f: number, cam: P3, part: "B" | "M") {
  const [nv, ch, ck] = [[-1.7, -2.0], [0, -2.05], [1.7, -2.0]].map(([x, z]) => Rm(x, 0, z));
  const TABLE_Y = 0.79, SPOT: P3 = Rm(0, TABLE_Y, -1.45);
  const sit = (key: string, who: Who, at: P3, face: Face, hands: { handR: V3; handL: V3; handRAt?: P3; handLAt?: P3 }, bob = 0, lean: [number, number] = [0, 0]) => {
    const c = new Ctx(who, at, cam), turn = c.face(0, 0.35);
    const pose = seated({ turn, seat: SEAT_H / c.S, lean, head: { turn: c.az + 0.08, tilt: 0.06 * bob }, handR: hands.handR, handL: hands.handL, handRAt: hands.handRAt ? c.L(hands.handRAt) : undefined, handLAt: hands.handLAt ? c.L(hands.handLAt) : undefined,
      bob: 0.05 * Math.abs(bob), face: live(face, f, key) });
    out.actors.push({ key, who, at, pose, cam, S: c.S }); return { c, pose };
  };
  const laughBob = (start: number) => (f >= start ? Math.sin((f - start) * 0.9) * (1 - ramp(f, 300, 320)) : 0);
  if (part === "B") {
    const lN = laughBob(236), lK = laughBob(244), lC = laughBob(252);
    sit("navy", NAVY, nv, f < 236 ? GRIN : f < 300 ? LAUGH : GRIN, f < 236 ? CROSSED : BELLY, lN, [0, -0.08 * (f >= 236 ? 1 : 0)]);
    sit("clerk", CLERK, ck, f < 244 ? GRIN : f < 300 ? LAUGH : GRIN, f < 244 ? { handR: [0.4, 0.55, 0.7], handL: [-0.4, 0.55, 0.7] } : BELLY, lK);
    // the chairman: laughs, slaps the table (262), wipes a tear (268-278), takes the pen and signs (281-302)
    const slap = f >= 256 && f < 268 ? (f < 262 ? ramp(f, 256, 260) : 1 - ramp(f, 262, 266)) : 0, wipe = ramp(f, 267, 271) * (1 - ramp(f, 276, 280));
    const sign = ramp(f, 279, 284) * (1 - ramp(f, 304, 312)), sx = Math.sin(f * 1.3) * 0.06, sz = Math.cos(f * 2.1) * 0.015;
    const penHand: P3 = add(SPOT, [-0.04 + sx * (f < 302 ? 1 : 0), 0.06, 0.06 + sz]);
    const face = f < 252 ? GRIN : f < 279 ? LAUGH : f < 304 ? faceChange(LAUGH, GRIN, ramp(f, 279, 288)) : f < 345 ? GRIN : SMUG_C;
    const slapAt: P3 = add(Rm(0.35, TABLE_Y + 0.05, -1.55), [0, 0.25 * (1 - slap), 0]);
    const handR: P3 | undefined = sign > 0 ? penHand : slap > 0 ? slapAt : undefined;
    const r = sit("chairman", CHAIRMAN, ch, face, { handR: wipe > 0 ? [0.05, 1.35, 0.42] : BELLY.handR, handL: wipe > 0 ? [-0.18, 1.9, 0.42] : BELLY.handL, handRAt: handR }, f < 279 ? lC : 0, [0, sign * 0.18 - 0.08 * (f >= 252 && f < 279 ? 1 : 0)]);
    const h = handsW(r.c, r.pose);
    const penPos: P3 = sign > 0.3 ? h.R : Rm(0.6, TABLE_Y + 0.012, -1.2);
    out.props.push({ kind: "pen", key: "pen", pos: penPos, quat: sign > 0.3 ? orient([0.15, 1, 0.35], [0, 0, 1]) : qEuler(Math.PI / 2, 0, 0.3), scale: 1 }); // laid flat on the table
    // the rainmaker at the end of the table: arms crossed, tips the bowler on "desbordaba"
    const hc = new Ctx(RAINMAKER, Rm(2.75, 0, -0.35), cam), tipT = ramp(f, 361, 367) * (1 - ramp(f, 374, 379));
    const hp = stance({ at: [0, 0], turn: hc.az - 0.3, weight: 1, open: 0.05, lean: [0, 0], head: { turn: hc.az + 0.1, tilt: 0.08 * tipT }, handR: CROSSED.handR, handL: CROSSED.handL, face: live(tipT > 0.3 ? SMUG : CALM, f, "hero"), drop: breathe(f, "hero") });
    if (tipT > 0) hp.handR = mix3v(hp.handR, add(hp.hips, dl(hp.turn, 0.32, 2.5, 0.25)), tipT);
    out.actors.push({ key: "hero", who: RAINMAKER, at: hc.at, pose: hp, cam, S: hc.S, hat: { up: 0.12 * tipT, tilt: -0.25 * tipT } });
  } else {
    // M: the chairman stamps the LAWSUIT (raise 1700-1708, slam 1711, lift); the others sour, then nodding
    sit("navy", NAVY, nv, SOUR, CROSSED); sit("clerk", CLERK, ck, f < 1713 ? SOUR : GRIN, { handR: [0.4, 0.55, 0.7], handL: [-0.4, 0.55, 0.7] });
    const raise = ramp(f, 1698, 1707), slam = ramp(f, 1709, 1711.5), lift = ramp(f, 1716, 1722);
    const stampAt: P3 = add(SPOT, [0.02 + 0.34 * raise * (1 - slam) + 0.3 * lift, 0.06 + 0.32 * raise * (1 - slam) + 0.2 * lift, -0.02]); // raised out to the side, never in front of the mouth
    const face = f < 1709 ? SOUR : GRIN;
    const r = sit("chairman", CHAIRMAN, ch, face, { handR: BELLY.handR, handL: [-0.5, 0.55, 0.6], handRAt: f >= 1694 ? stampAt : undefined }, 0, [0, 0.15 * raise]);
    const h = handsW(r.c, r.pose);
    out.props.push({ kind: "stamp", key: "stamp", pos: f >= 1694 ? add(h.R, [0, -0.07, 0]) : Rm(0.45, TABLE_Y + 0.035, -1.55), quat: qEuler(0, 0.12, 0), scale: 1 });
  }
}
const SMUG_C: Face = { eyes: "moon", lid: 0.35, mouth: "smile", brows: { ang: -0.06, height: 0.03 }, eyesY: 0.02 };

/** the council on the cracked bed (C 589-816 and G 816-900) */
function council(out: Cast, f: number, cam: P3, part: "C" | "G") {
  const spots: [Who, string, number, number][] = [[NAVY, "navy", COUNCIL[0] - 1.35, COUNCIL[2] - 0.45], [CHAIRMAN, "chairman", COUNCIL[0], COUNCIL[2]], [CLERK, "clerk", COUNCIL[0] + 1.3, COUNCIL[2] - 0.3]];
  const toTower = (x: number, z: number) => Math.atan2(TOWER.x - x, TOWER.z - z);
  const upAt: Record<string, number> = { navy: 758, chairman: 766, clerk: 774 };
  for (const [who, key, x0, z0] of spots) {
    // in G the two others huddle under the chairman's umbrella
    const hud = part === "G" && key !== "chairman" ? ramp(f, 846, 866) : 0, x = mix(x0, COUNCIL[0] + (key === "navy" ? -0.5 : 0.5), hud), z = mix(z0, COUNCIL[2] - 0.15, hud);
    const c = new Ctx(who, at3(x, z), cam), turn = c.face(toTower(x, z), 0.45);
    const up = ramp(f, upAt[key], upAt[key] + 6), panic = part === "G" ? ramp(f, 826, 834) : 0;
    let face: Face = key === "chairman" ? (f < 687 ? SMUG_C : f < 712 ? SOUR : SMUG_C) : key === "navy" ? SOUR : GRIN;
    if (up > 0) face = faceChange(face, UP, up); if (panic > 0) face = faceChange(UP, SHOCK, panic);
    let hands: { handR: V3; handL: V3 } = key === "navy" ? CROSSED : HIPS;
    if (key === "chairman" && part === "C") { // waves the tower off: arm out at it on "echarlo" (697), then a flick down
      const a = ramp(f, 690, 697) * (1 - ramp(f, 708, 716)), flick = ramp(f, 700, 705) * (1 - ramp(f, 708, 716));
      hands = { handR: mix3v(HIPS.handR, [0.75, 1.3 - 0.5 * flick, 0.45], a), handL: HIPS.handL }; }
    const pose = stance({ at: [0, 0], turn, weight: key === "clerk" ? -1 : 1, open: 0.06, lean: [0, 0], head: { turn: c.az + 0.1, tilt: -0.05 * up }, handR: hands.handR, handL: hands.handL, face: live(face, f, key), drop: breathe(f, key) });
    if (key === "chairman" && part === "G") { // the umbrella pops open on "un día"
      const hold = ramp(f, 822, 828); pose.handR = mix3v(add(pose.hips, dl(turn, 0.52, 0.2, -0.05)), add(pose.hips, dl(turn, 0.3, 1.25, 0.35)), hold);
      out.actors.push({ key, who, at: c.at, pose, cam, S: c.S }); const h = handsW(c, pose);
      out.props.push({ kind: "umbrella", key: "chairUmb", pos: h.R, quat: orient([0, 1, 0], sub(cam, h.R)), scale: 1.0, open: ramp(f, 829, 834) });
      continue; }
    if (hud > 0) { pose.handR = mix3v(pose.handR, add(pose.hips, dl(turn, 0.35, 1.3, 0.2)), hud); pose.handL = mix3v(pose.handL, add(pose.hips, dl(turn, -0.35, 1.3, 0.2)), hud); }
    out.actors.push({ key, who, at: c.at, pose, cam, S: c.S });
  }
}

/** G: neighbours on flat roofs pull up a chair, a dresser and the dog */
function neighboursOnRoofs(out: Cast, f: number, cam: P3) {
  const items: [PropKind, number, number][] = [["chair", 0, 938], ["dresser", 2, 947], ["dog", 3, 956]];
  const roof = ROOFS[0]; if (!roof) return;
  [-1.6, 0, 1.6].map((dz) => ({ ...roof, z: roof.z + dz })).forEach((r, k) => {
    const [kind, j, f0] = items[k], who = NEIGHBOURS[j], edge: P3 = add([r.x, r.y, r.z], sc(r.face, -0.55)), c = new Ctx(who, edge, cam);
    const up = ramp(f, f0, f0 + 14), item: P3 = add(add([r.x, r.y, r.z], sc(r.face, 0.35)), [0, -3.0 * (1 - up) - 0.05, 0]);
    const grab = add(item, [0, kind === "dresser" ? 1.0 : kind === "chair" ? 0.95 : 0.5, 0]);
    const turn = c.face(Math.atan2(r.face[0], r.face[2]), 0.5), reach = ramp(f, f0 - 6, f0);
    const pose = stance({ at: [0, 0], turn, weight: 1, open: 0.1, lean: [0, 0], head: { turn: c.az + 0.1 }, handR: [0.5, 0.4, 0.2], handL: [-0.5, 0.4, 0.2], face: live(up > 0.95 ? SOUR : SHOCK, f, who.id), drop: 0.25 * reach * (1 - up) });
    pose.handR = mix3v(pose.handR, c.L(add(grab, [0.12, 0, 0])), reach * (1 - ramp(f, f0 + 15, f0 + 20))); pose.handL = mix3v(pose.handL, c.L(add(grab, [-0.12, 0, 0])), reach * (1 - ramp(f, f0 + 15, f0 + 20)));
    out.actors.push({ key: who.id, who, at: c.at, pose, cam, S: c.S });
    out.props.push({ kind, key: kind, pos: item, quat: qEuler(0, Math.atan2(r.face[0], r.face[2]) + Math.PI, 0.05 * Math.sin(f * 0.4)), scale: 1 });
  });
}

/** the last word on every frame: nothing more to add yet (a hook for checks) */
function finish(out: Cast, f: number) { void f; return out; }

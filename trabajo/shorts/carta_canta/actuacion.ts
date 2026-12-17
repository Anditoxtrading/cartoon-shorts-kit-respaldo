// Carta canta · THE ACTING: who is on screen, where, in what pose, holding what. A pure function of the frame.
// Positions are world metres; poses are in the actor's own D units round its `at` (the kit's card characters).
// RULES R1: every actor carries `floor`, the height of the real surface under its feet (floorY), so the film lays its shadow there.
import * as THREE from "three";
import { type Pose3, type V3, type Face } from "../../kit/character/skeleton";
import { ramp, mix, blinkAt, stepWalk, talk, type Word, type StepPlan } from "../../kit/character/motion";
import type { Style3 } from "../../kit/character/build";
import { stance, seated, dl } from "./cuerpo";
import { LISTO, MIEDOSO, CAPATAZ, PATRON, CRIADO, PEONES, type Who } from "./reparto";
import { view } from "./camara";
import { filmF, on, B, HOLEC, MK } from "./pistas";
import { THUMB, D_SCALE, WALL, HOLE, TABLE, DESK, SEAT, FIELD, floorY } from "./layout";
import { MELON, LETTER } from "./utileria";
import WORDS from "./words_es.json";

export type Q4 = [number, number, number, number];
export type PropKind = "letter" | "open" | "melon" | "half" | "basket" | "quill";
/** n: melons in a basket, circles drawn on the open sheet; venda: the blindfold on the letter; glint: the seal glows */
export type Prop = { kind: PropKind; key: string; pos: V3; quat: Q4; scale?: number; n?: number; venda?: boolean; glint?: number };
export type Actor = { key: string; who: Who; at: V3; floor: number; pose: Pose3; cam: V3; S: number; style?: Partial<Style3> };
/** effects: the melon bursts (age in frames since the split, where), the giant letter (0..1, its lean), the halo, the sand on the letter, the seal crumbs */
export type Fx = { bursts: { age: number; at: V3 }[]; giant: number; giantLean: number; halo: number; sand: number; crumbs: number; seat: boolean };
export type Cast = { actors: Actor[]; props: Prop[]; fx: Fx };

// ---------- small tools ----------
type P3 = V3;
const add = (a: P3, b: P3): P3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const lerp3 = (a: P3, b: P3, t: number): P3 => [mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t)];
const wrap = (a: number) => Math.atan2(Math.sin(a), Math.cos(a));
const hash = (s: string) => { let h = 7; for (const c of s) h = (h * 31 + c.charCodeAt(0)) % 9973; return h; };
const blinks = (key: string) => { const o = hash(key) % 50, out: number[] = []; for (let f = -60 + o; f < 1950; f += 64 + ((f * 7 + o) % 37)) out.push(f); return out; };
export const qE = (x: number, y: number, z: number, order: THREE.EulerOrder = "YXZ"): Q4 => { const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(x, y, z, order)); return [q.x, q.y, q.z, q.w]; };
const Q0: Q4 = [0, 0, 0, 1];
/** the letter standing up in the gap, as in the approved still: upright, its seal to the side, turned a little to the road */
const QHOLE: Q4 = (() => { const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(Math.PI / 2, 0, 0, "XYZ")); q.premultiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), -0.12)); return [q.x, q.y, q.z, q.w]; })();
/** a flat thing standing up with its face (+y local) to the lens */
const facing = (p: P3, cam: P3, tilt = 0, roll = 0): Q4 => qE(Math.PI / 2 - tilt, Math.atan2(cam[0] - p[0], cam[2] - p[2]), roll);
const sizeS = (who: Who) => D_SCALE * (who.style.size ?? 1);

class Ctx {
  S: number; az: number; camL: P3; constructor(public who: Who, public at: P3, public cam: P3) {
    this.S = sizeS(who); this.az = Math.atan2(cam[0] - at[0], cam[2] - at[2]); this.camL = this.L(cam); }
  L = (p: P3): P3 => [(p[0] - this.at[0]) / this.S, (p[1] - this.at[1]) / this.S, (p[2] - this.at[2]) / this.S];
  W = (p: P3): P3 => [this.at[0] + p[0] * this.S, this.at[1] + p[1] * this.S, this.at[2] + p[2] * this.S];
  /** a point round the body seen from the lens (local D): side + is the viewer's right, out + towards the lens */
  near = (side: number, up: number, out: number): P3 => { const c = this.camL, l = Math.hypot(c[0], c[2]) || 1, d = [c[0] / l, c[2] / l]; return [d[0] * out + d[1] * side, up, d[1] * out - d[0] * side]; };
  nw = (side: number, up: number, out: number): P3 => this.W(this.near(side, up, out));
  /** a lean away from the lens (back) or towards it (forward, k < 0) */
  back = (k: number): [number, number] => { const c = this.camL, l = Math.hypot(c[0], c[2]) || 1; return [-(c[0] / l) * k, -(c[2] / l) * k]; };
  /** a lean towards a world point */
  toward = (p: P3, k: number): [number, number] => { const dx = p[0] - this.at[0], dz = p[2] - this.at[2], l = Math.hypot(dx, dz) || 1; return [(dx / l) * k, (dz / l) * k]; };
}
const live = (face: Face, f: number, key: string): Face => ({ ...face, blink: Math.max(face.blink ?? 0, blinkAt(f, blinks(key))) });
const breathe = (f: number, key: string) => 0.018 * Math.sin(f * 0.11 + hash(key));
const words: Word[] = (WORDS as { w: string; a: number; b: number }[]).map((w) => ({ t: w.w.replace(/[^\p{L}]/gu, ""), f0: Math.round(w.a * 30), f1: Math.round(w.b * 30) }));
const lineOf = (f0: number, f1: number) => words.filter((w) => w.f0 >= f0 && w.f0 < f1);
const talking = (face: Face, f: number, a: number, b: number): Face => { if (f < a || f >= b) return face; const t = talk(f, lineOf(a, b)); return t.talking ? { ...face, mouth: "talk", talk: t.mouth } : face; };
const camOf = (f: number): P3 => { const v = view(f); return [v[0], v[1], v[2]]; };

// ---------- faces ----------
const SLY: Face = { eyes: "moon", lid: 0.42, mouth: "smirk", mouthTilt: 0.25, brows: { ang: 0.06, height: 0.06 }, eyesY: 0 };
const SHH: Face = { eyes: "moon", lid: 0.5, mouth: "o", mouthOpen: 0.15, brows: { ang: 0.1, height: 0.07 }, eyesY: 0 };
const LAUGH: Face = { eyes: "arc", mouth: "laugh", mouthOpen: 0.9, brows: { ang: 0.2, height: 0.06 }, eyesY: 0.02 };
const AWE: Face = { eyes: "O", mouth: "o", mouthOpen: 0.5, brows: { ang: 0.2, height: 0.08 }, eyesY: 0.02 };
const SHOCK: Face = { eyes: "O", mouth: "o", mouthOpen: 0.9, brows: { ang: 0.28, height: 0.12 }, eyesY: 0 };
const SCARED: Face = { eyes: "O", mouth: "wavy", mouthOpen: 0.6, brows: { ang: 0.38, height: 0.14 }, eyesY: 0.02 };
const GULP: Face = { eyes: "O", eyesY: -0.06, mouth: "wavy", brows: { ang: 0.34, height: 0.1 } };
const HAPPY: Face = { eyes: "arc", mouth: "smile", brows: { ang: 0.12, height: 0.05 }, eyesY: 0.02 };
const BLISS: Face = { eyes: "line", mouth: "smile", brows: { ang: 0.2, height: 0.08 }, eyesY: 0.02 };
const STRICT: Face = { eyes: "moon", lid: 0.55, mouth: "line", mouthTilt: -0.1, brows: { ang: -0.32, height: -0.02 }, eyesY: 0 };
const FOCUS: Face = { eyes: "moon", lid: 0.3, mouth: "line", brows: { ang: -0.1, height: 0.02 }, eyesY: 0.07 };
const READ: Face = { eyes: "moon", lid: 0.55, mouth: "line", brows: { ang: 0.28, height: 0.06 }, eyesY: 0.06 };
const OVER: Face = { eyes: "moon", lid: 0.5, mouth: "smirk", mouthTilt: -0.15, brows: { ang: 0.3, height: 0.1 }, eyesY: -0.06 };
const PUZZLED: Face = { eyes: "O", eyesY: -0.09, mouth: "wavy", brows: { ang: 0.26, height: 0.08 } };
const PROUD: Face = { eyes: "moon", lid: 0.45, mouth: "smile", brows: { ang: -0.06, height: 0.02 }, eyesY: 0 };
const DIZZY: Face = { eyes: "ring", mouth: "o", mouthOpen: 0.7, brows: { ang: 0.3, height: 0.1 }, eyesY: 0 };
const chew = (f: number, base: Face): Face => ({ ...base, mouth: "laugh", mouthOpen: 0.25 + 0.55 * Math.abs(Math.sin(f * 0.8)) });
const counting = (f: number): Face => ({ ...FOCUS, mouth: "talk", talk: { w: 0.14, h: 0.05 + 0.06 * Math.abs(Math.sin(f * 0.7)), round: 1 } });

// ---------- bodies ----------
type SO = { off?: number; turn?: number; face?: Face; look?: number; tilt?: number; weight?: 1 | -1; lean?: [number, number]; drop?: number;
  hR?: V3; hL?: V3; hRW?: P3; hLW?: P3; eR?: V3; eL?: V3; style?: Partial<Style3>; floor?: number };
function stand(key: string, who: Who, x: number, z: number, f: number, cam: P3, o: SO = {}, y = floorY(x, z)): Actor {
  const at: P3 = [x, y, z], c = new Ctx(who, at, cam), turn = o.turn ?? c.az + (o.off ?? 0), b = breathe(f, key);
  const pose = stance({ at: [0, 0], turn, weight: o.weight ?? (hash(key) % 2 ? 1 : -1), open: 0.05, lean: o.lean, drop: (o.drop ?? 0) + b * 0.4,
    head: { turn: c.az + (o.look ?? 0.1), tilt: o.tilt ?? 0.03 },
    handR: o.hR ?? [0.5, 0.35 + b, 0.15], handL: o.hL ?? [-0.5, 0.35 + b, 0.15], handRAt: o.hRW && c.L(o.hRW), handLAt: o.hLW && c.L(o.hLW),
    elbowR: o.eR, elbowL: o.eL, face: live(o.face ?? who.face, f, key) });
  return { key, who, at, floor: o.floor ?? y, pose, cam, S: c.S, style: o.style };
}
/** seated on a seat `seat` metres high (0.12: on the ground) */
function sit(key: string, who: Who, x: number, z: number, seat: number, f: number, cam: P3, o: SO & { feetUp?: number } = {}, y = floorY(x, z)): Actor {
  const at: P3 = [x, y, z], c = new Ctx(who, at, cam), turn = o.turn ?? c.az + (o.off ?? 0), b = breathe(f, key);
  const pose = seated({ turn, seat: seat / c.S, lean: o.lean, head: { turn: c.az + (o.look ?? 0.06), tilt: o.tilt ?? 0.04 },
    handR: o.hR ?? [0.42, 0.25 + b, 0.45], handL: o.hL ?? [-0.42, 0.25 + b, 0.45], handRAt: o.hRW && c.L(o.hRW), handLAt: o.hLW && c.L(o.hLW), elbowR: o.eR, elbowL: o.eL, bob: b * 0.3,
    face: live(o.face ?? who.face, f, key) });
  if (o.feetUp) { pose.footR = { ...pose.footR, p: [pose.footR.p[0], pose.footR.p[1] + o.feetUp, pose.footR.p[2]] }; pose.footL = { ...pose.footL, p: [pose.footL.p[0], pose.footL.p[1] + o.feetUp * 0.8, pose.footL.p[2]] }; }
  return { key, who, at, floor: o.floor ?? y, pose, cam, S: c.S, style: o.style };
}
/** walking a step plan (world metres) on the real floor */
function walker(key: string, who: Who, pl: StepPlan, f: number, cam: P3, o: { face?: Face; hR?: V3; hL?: V3; hRW?: P3; hLW?: P3; look?: number; swing?: number; lean?: [number, number]; hop?: number } = {}): Actor {
  const w = stepWalk(pl, f), y = floorY(w.hips[0], w.hips[2]), at: P3 = [w.hips[0], y, w.hips[2]], c = new Ctx(who, at, cam);
  const S = c.S, turn = c.az + wrap(pl.heading - c.az) * 0.55, sw = o.swing ?? 0.15, hop = o.hop ?? 0;
  const fy = (p: V3): P3 => c.L([p[0], floorY(p[0], p[2]) + p[1] * S + hop, p[2]]);
  const pose: Pose3 = { hips: c.L([w.hips[0], y + w.hips[1] * S + hop, w.hips[2]]), turn, lean: o.lean, head: { turn: c.az + (o.look ?? 0.1) },
    footR: { ...w.footR, p: fy(w.footR.p) }, footL: { ...w.footL, p: fy(w.footL.p) }, handR: [0, 0, 0], handL: [0, 0, 0], face: live(o.face ?? who.face, f, key) };
  pose.handR = o.hRW ? c.L(o.hRW) : o.hR ? add(pose.hips, dl(turn, ...o.hR)) : add(pose.hips, dl(turn, 0.55, 0.32, sw * w.forwardR));
  pose.handL = o.hLW ? c.L(o.hLW) : o.hL ? add(pose.hips, dl(turn, ...o.hL)) : add(pose.hips, dl(turn, -0.55, 0.32, -sw * w.forwardR));
  return { key, who, at, floor: y, pose, cam, S };
}
/** a walk in world metres: from → to in `steps` steps from f0 (the kit's stride is 10.6 f) */
const plan = (f0: number, from: [number, number], to: [number, number], steps: number): StepPlan => {
  const dx = to[0] - from[0], dz = to[1] - from[1], d = Math.hypot(dx, dz), close = 0.07;
  return { f0, origin: from, heading: Math.atan2(dx, dz), L: (d - close) / Math.max(1, steps - 1), width: 0.05, steps, height: 1.21, drop: 0.045, close } as StepPlan; };
const handW = (a: Actor, side: "R" | "L"): P3 => { const h = side === "R" ? a.pose.handR : a.pose.handL; return [a.at[0] + h[0] * a.S, a.at[1] + h[1] * a.S, a.at[2] + h[2] * a.S]; };
const hipsW = (a: Actor): P3 => [a.at[0] + a.pose.hips[0] * a.S, a.at[1] + a.pose.hips[1] * a.S, a.at[2] + a.pose.hips[2] * a.S];
/** a melon held in a fist: its centre a little over the fist (the origin of the melon mesh is its lowest point) */
const inFist = (h: P3, up = 0.02): P3 => [h[0], h[1] - MELON.r * 0.55 + up, h[2]];

// ---------- carrying: the open cane basket rides on the back, with the strap over the forehead; seen from the lens it sits behind the card ----------
const BACK = { out: -1.1 };

// ---------- the letter's places ----------
/** x of the letter's centre in the gap: the hook pushes it 5 cm deeper (0-30), the loop's end brings it in from the hand */
const holeX = (f: number) => HOLEC.x - 0.05 * on(f, 2, 30);
const inHole = (x = HOLEC.x): P3 => [x, HOLEC.y, HOLEC.z];
/** the fist at the letter's outer edge (as in the still) */
const edge = (x: number): P3 => [x + 0.18, HOLEC.y + 0.01, HOLEC.z - 0.01];

// ---------- the melon heap on the table (row 3): two heaps of five at the front edge ----------
const BASK_T: [number, number][] = [[TABLE.x - 0.6, TABLE.z + 0.02], [TABLE.x + 0.62, TABLE.z + 0.04]];
const PEON_T: [number, number] = [TABLE.x - 2.05, TABLE.z - 0.75];
/** the toss of melon i (0-9) into basket i % 2: [start frame, end frame] */
const tossAt = (i: number): [number, number] => [214 + 9 * i, 214 + 9 * i + 11];
const arc = (a: P3, b: P3, t: number, h: number): P3 => { const p = lerp3(a, b, t); p[1] += h * 4 * t * (1 - t); return p; };

export function cast(fIn: number): Cast {
  const f = fIn === THUMB ? 1192 : filmF(fIn), cam = camOf(fIn), actors: Actor[] = [], props: Prop[] = [];
  const fx: Fx = { bursts: [], giant: 0, giantLean: 0, halo: 0, sand: 0, crumbs: -1, seat: false };
  const P = (kind: PropKind, key: string, pos: P3, quat: Q4 = Q0, extra: Partial<Prop> = {}) => props.push({ kind, key, pos, quat, ...extra });
  const basketAt = (key: string, x: number, z: number, n: number, ry = 0) => P("basket", key, [x, floorY(x, z), z], qE(0, ry, 0), { n });

  // ================= the wall (noon): A · B · G · H · I · J · K · V =================
  if (f < 124 || f >= 1762) {
    // A · B: the hook. V: the next trip, the blindfold, into the hook pose (the loop)
    const g = f >= 1762 ? f - 1864 : f; // −102..123: one continuous take round the seam
    const [lx, lz] = MK.listo0, c = new Ctx(LISTO, [lx, floorY(lx, lz), lz], cam);
    let X = holeX(Math.max(0, g)), letterPos: P3, hR: P3, hL: P3 = [-2.15, 0.78, 0.62], face = SLY, venda = g >= -34;
    if (g < -19) { // V: holding the letter at the chest, tying the red band round its seal (the hands work at its two sides)
      const tie = on(g, -100, -34), wob = 0.02 * Math.sin(g * 0.9) * (g > -60 && g < -36 ? 1 : 0);
      letterPos = c.nw(-0.05, 2.0, 0.95); hR = add(letterPos, [0.05, -0.04 + wob, 0.02]); hL = c.nw(-0.4 - 0.1 * tie, 2.1 + wob * 3, 0.9);
      face = g > -36 ? PROUD : FOCUS; venda = g >= -34;
      if (g >= -30) face = PROUD;
      X = HOLEC.x + 0.25;
      P("letter", "L1", letterPos, facing(letterPos, cam, 0, 0.05), { venda });
    } else if (g < 0) { // V end: into the gap, along the hook's own line
      const k = on(g, -19, -1), from = c.nw(-0.05, 2.0, 0.95);
      letterPos = lerp3(from, inHole(HOLEC.x + 0.06 * (1 - on(g, -8, 0))), k); hR = k < 0.6 ? add(letterPos, [0.05, -0.04, 0.02]) : edge(letterPos[0]);
      P("letter", "L1", letterPos, k > 0.5 ? QHOLE : facing(letterPos, cam, 0, 0.05), { venda: true });
    } else { // A · B
      letterPos = inHole(X); hR = edge(X);
      const back = on(g, 44, 58), lips = on(g, 58, 72);
      if (back > 0) hR = lerp3(hR, c.nw(0.55, 0.9, 0.2), back * (1 - lips));
      if (lips > 0) { hR = lerp3(c.nw(0.55, 0.9, 0.2), c.nw(0.28, 2.32, 0.75), lips); face = SHH; }
      if (g >= 100) face = { ...SLY, eyesY: -0.04 };
      P("letter", "L1", letterPos, QHOLE, { venda: true });
    }
    actors.push(stand("listo", LISTO, lx, lz, f, cam, { off: -0.2, lean: [0.1, 0.12], weight: 1, look: 0.1, face, hRW: hR, hLW: hL }));
    // the fearful one: laughs and points (the still), then holds his belly on «burló»
    { const [mx, mz] = MK.miedo0, m = new Ctx(MIEDOSO, [mx, floor0(mx, mz), mz], cam), belly = g >= 0 ? on(g, 100, 108) * (1 - on(g, 118, 123)) : 0, shake = 0.05 * Math.sin(f * 1.3) * belly;
      const jig = 0.06 * Math.sin(g * 0.9), bob = 0.16 * Math.abs(Math.sin(g * 0.45)), point: P3 = [-2.7 + jig * 0.5, 1.12 + jig, -1.55];
      const hRW = belly > 0 ? lerp3(point, m.nw(0.35, 1.3 + shake, 0.62), belly) : point, hLW = belly > 0 ? m.nw(-0.35, 1.3 - shake, 0.62) : undefined;
      actors.push(stand("miedoso", MIEDOSO, mx, mz, f, cam, { off: 0.15, weight: 1, look: 0.1, face: g < 0 && g > -60 ? HAPPY : LAUGH, hRW, hLW, hL: [-0.3, 0.6 + 0.5 * Math.abs(Math.sin(g * 0.45)), 0.45], lean: m.back(0.2 * belly + 0.08 * Math.abs(Math.sin(g * 0.45))), drop: Math.abs(shake) + bob })); }
    basketAt("B1", MK.b1_0[0], MK.b1_0[1], 5, 0.6); basketAt("B2", MK.b2_0[0], MK.b2_0[1], 5, -0.3);
    return { actors, props, fx };
  }

  // ================= C · D · E (hacienda, morning) and Q (the flashback) =================
  if ((f >= 124 && f < 436) || (f >= 1385 && f < 1486)) {
    const [kx, kz] = MK.capataz, kc = new Ctx(CAPATAZ, [kx, 0, kz], cam);
    const q = f >= 1385;
    // the two field hands in the melon field, working
    PEONES.forEach((w, i) => { if (q && i === 0) return; const hoe = Math.sin(f * 0.18 + i * 2); const [x, z] = i ? [FIELD.x0 + 7.9, 303] : [FIELD.x0 + 4.2, 309];
      actors.push(stand("peon" + i, w, x, z, f, cam, { face: w.face, hR: [0.45, 0.25 + 0.2 * hoe, 0.45], hL: [-0.3, 0.45 + 0.2 * hoe, 0.5], lean: [0.12 * hoe, 0] })); });
    if (!q) {
      // C · the foreman holds the letter to his ear, then wags a finger; on «contaría» he shakes it at the lens
      let face = STRICT, hR = kc.nw(-0.78, 2.3, 0.35), hL = kc.nw(0.5, 0.95, 0.45), letter: P3 | undefined, lq: Q4 = Q0;
      if (f < 209) {
        const wag = on(f, 146, 152), fwd = on(f, 180, 188);
        if (wag > 0) hL = lerp3(hL, kc.nw(0.78 + 0.12 * Math.sin(f * 0.75), 2.72, 0.5), wag);
        if (fwd > 0) hR = lerp3(hR, kc.nw(-0.45, 2.3 + 0.04 * Math.sin(f * 1.4), 1.1), fwd);
        letter = add(hR, [0, 0.07, 0]); lq = facing(letter, cam, 0.1, 0.1);
        face = talking({ ...STRICT, mouth: f < 146 ? "line" : "teeth" }, f, 9999, 0);
      } else {
        // D · he counts the melons the field hand throws, one finger after another; then flicks the letter to the clever one
        const k = Math.min(10, Math.max(0, Math.floor((f - 214) / 9) + 1)), flick = on(f, 292, 298);
        face = f < 304 ? counting(f) : PROUD;
        hR = kc.nw(0.62, 2.25 + 0.05 * Math.sin(f * 0.5), 0.6); hL = kc.nw(-0.62 - 0.03 * (k % 5), 2.3 + 0.02 * k, 0.55);
        if (f >= 286 && f < 300) { hR = lerp3(kc.nw(0.6, 1.9, 0.5), kc.nw(0.2, 2.2, 1.2), flick); letter = add(hR, [0, 0.06, 0]); lq = facing(letter, cam, 0.2, 0); }
      }
      actors.push(stand("capataz", CAPATAZ, kx, kz, f, cam, { off: 0.05, weight: -1, face, hRW: hR, hLW: hL }));
      // the porters
      const [ax, az] = MK.listoH, [bx, bz] = MK.miedoH;
      if (f < 334) {
        const lc = new Ctx(LISTO, [ax, 0, az], cam);
        let lhR: P3 | undefined, lhL: P3 | undefined, lface: Face = f < 209 ? AWE : { ...AWE, eyesY: -0.06 }, mface: Face = f < 209 ? { ...SCARED, mouth: "wavy" } : HAPPY;
        if (f >= 286 && f < 334) {
          const fly = on(f, 298, 306), catchP = lc.nw(-0.05, 1.75, 0.9), from = kc.nw(0.2, 2.2, 1.2), sniff = on(f, 310, 318);
          lhR = lc.nw(0.2, 1.7, 0.85); lhL = lc.nw(-0.3, 1.7, 0.85);
          if (f >= 298) { let p = arc(from, catchP, fly, 0.35), qq = qE(Math.PI / 2, f * 0.6, 0.4); if (f >= 306) { p = lerp3(catchP, lc.nw(0.45, 2.05, 0.7), sniff); qq = facing(p, cam, 0, Math.PI * sniff); lhR = add(p, [0.06, -0.06, 0]); lhL = add(p, [-0.06, -0.06, 0]); lface = sniff > 0.5 ? BLISS : AWE; }
            P("letter", "L1", p, qq); }
          if (f >= 318) lface = { ...BLISS, mouth: "o", mouthOpen: 0.3 };
        }
        actors.push(stand("listo", LISTO, ax, az, f, cam, { off: -0.2, face: lface, hRW: lhR, hLW: lhL, hR: [0.35, 0.55, 0.35], hL: [-0.35, 0.55, 0.35] }));
        actors.push(stand("miedoso", MIEDOSO, bx, bz, f, cam, { off: 0.2, face: mface, hR: f < 209 ? [0.25, 1.05, 0.45] : [0.4, 0.4, 0.3], hL: f < 209 ? [-0.25, 1.05, 0.45] : [-0.4, 0.4, 0.3] }));
        // the field hand throws the melons into the baskets on the table
        if (f >= 200) { const pc = new Ctx(PEONES[0], [PEON_T[0], 0, PEON_T[1]], cam), i = Math.floor((f - 205) / 9), ph = ((f - 205) % 9) / 9, wind = i >= 0 && i < 10 ? Math.sin(ph * Math.PI) : 0;
          const hand = pc.nw(0.45, 1.5 + 0.6 * wind, 0.45 + 0.3 * wind);
          actors.push(stand("peonT", PEONES[0], PEON_T[0], PEON_T[1], f, cam, { face: HAPPY, hRW: hand, hLW: add(hand, [0, 0, -0.12]), lean: pc.toward([TABLE.x, 0, TABLE.z], 0.15 * wind) }));
          if (i >= 0 && i < 10 && ph < 0.5) P("melon", "toss_hand", inFist(hand, 0.04), qE(0, 1.2, 0));
          for (let j = 0; j < 10; j++) { const [t0, t1] = tossAt(j); if (f < t0 || f >= t1) continue; const [bx2, bz2] = BASK_T[j % 2], from = pc.nw(0.45, 2.1, 0.75), to: P3 = [bx2, TABLE.h + 0.36, bz2];
            P("melon", "toss" + j, arc(from, to, (f - t0) / (t1 - t0), 0.7), qE(f * 0.3, j, 0.2)); } }
      } else {
        // E · they shoulder the baskets, the letter goes into the belt, and they walk off towards the road
        const walkL = plan(342, [ax, az], [ax + 2.6, az - 3.0], 8), walkM = plan(346, [bx, bz], [bx + 2.6, bz - 3.0], 8);
        const L = walker("listo", LISTO, walkL, f, cam, { face: HAPPY }), Mi = walker("miedoso", MIEDOSO, walkM, f, cam, { face: HAPPY });
        actors.push(L, Mi);
        const lc = new Ctx(LISTO, L.at, cam), tuck = on(f, 334, 344), sn = new Ctx(LISTO, [ax, 0, az], cam).nw(0.45, 2.05, 0.7), lp = lerp3(sn, lc.nw(0.18, 1.05, 0.5), tuck);
        P("letter", "L1", lp, tuck < 1 ? facing(lp, cam, 0.3 * tuck, Math.PI * (1 - tuck) + 0.2 * tuck) : facing(lp, cam, 0.3, 0.2), { glint: on(f, 360, 372) * (1 - on(f, 380, 392)) });
        if (tuck < 1) actors[actors.length - 2] = walker("listo", LISTO, walkL, f, cam, { face: HAPPY, hRW: add(lp, [0.05, -0.05, 0.02]) });
        const hop = 1 - on(f, 334, 348);
        [L, Mi].forEach((a, i) => { const back = carryPos(a, cam), from: P3 = [BASK_T[i][0], TABLE.h, BASK_T[i][1]]; P("basket", "B" + (i + 1), arc(from, back, 1 - hop, 0.25), qE(0, 0.3, 0), { n: 5 }); });
      }
      // the baskets on the table and the heap: each melon that lands goes in
      if (f < 334) { const n = (j: 0 | 1) => { let k = 0; for (let i = j; i < 10; i += 2) if (f >= tossAt(i)[1]) k++; return k; };
        if (f < 334) { P("basket", "B1", [BASK_T[0][0], TABLE.h, BASK_T[0][1]], qE(0, 0.3, 0), { n: n(0) }); P("basket", "B2", [BASK_T[1][0], TABLE.h, BASK_T[1][1]], qE(0, -0.4, 0), { n: n(1) }); } }
      // the heap at the field hand's feet: what is left of the ten
      { let left = 10; if (f >= 205) left = Math.max(0, 10 - Math.floor((f - 205) / 9) - 1); if (f >= 300) left = 0;
        for (let j = 0; j < left; j++) P("melon", "heap" + j, [PEON_T[0] + 0.45 + (j % 4) * 0.2 - 0.3, j < 4 ? 0 : j < 7 ? 0.2 : 0.38, PEON_T[1] + 0.55 + (j % 3) * 0.05], qE(0, 1.4 + j, 0)); }
      return { actors, props, fx };
    }
    // Q · the flashback: the foreman draws the circles with the quill; for each one a melon flies into a basket
    { const n = Math.max(0, Math.min(10, Math.floor((f - 1418) / 6) + 1)), sheet: P3 = [TABLE.x - 0.02, TABLE.h + 0.004, TABLE.z + 0.26];
      P("open", "sheet", sheet, qE(-Math.PI / 2, Math.PI, 0, "YXZ"), { n: f < 1418 ? 0 : n });
      const i = Math.min(9, Math.max(0, n - 1)), cx = sheet[0] + 0.1 - (i % 5) * 0.05, cz = sheet[2] - 0.0925 - Math.floor(i / 5) * 0.0575, ph = (f - 1418) % 6 / 6;
      const tip: P3 = f < 1418 ? [sheet[0] + 0.1, sheet[1] + 0.06 + 0.04 * on(f, 1400, 1412), sheet[2] + 0.1] : [cx + 0.018 * Math.cos(ph * 6.28), sheet[1] + 0.01, cz + 0.015 * Math.sin(ph * 6.28)];
      const qp: Q4 = qE(-0.5, 0.4, 0.3); P("quill", "quill", tip, qp);
      const qd = new THREE.Vector3(0, 1, 0).applyQuaternion(new THREE.Quaternion(...qp)), hR: P3 = add(tip, [qd.x * 0.2, qd.y * 0.2, qd.z * 0.2]);
      actors.push(stand("capataz", CAPATAZ, kx, kz - 0.1, f, cam, { off: 0.05, weight: -1, face: f < 1418 ? FOCUS : { ...FOCUS, mouth: "smirk", mouthTilt: 0.1 }, hRW: hR, hLW: kc.nw(-0.55, 1.4, 0.5), lean: kc.toward(sheet, 0.25) }));
      // a field hand by the table throws one melon per circle
      const pc = new Ctx(PEONES[0], [PEON_T[0], 0, PEON_T[1]], cam), k = Math.floor((f - 1418) / 6), wind = f >= 1418 && k < 10 ? Math.sin(ph * Math.PI) : 0, hand = pc.nw(0.45, 1.5 + 0.6 * wind, 0.45 + 0.3 * wind);
      actors.push(stand("peonT", PEONES[0], PEON_T[0], PEON_T[1], f, cam, { face: HAPPY, hRW: hand, hLW: add(hand, [0, 0, -0.12]) }));
      for (let j = 0; j < 10; j++) { const t0 = 1418 + 6 * j, t1 = t0 + 10; if (f < t0 || f >= t1) continue; const [bx2, bz2] = BASK_T[j % 2]; P("melon", "toss" + j, arc(pc.nw(0.45, 2.1, 0.75), [bx2, TABLE.h + 0.36, bz2], (f - t0) / 10, 0.6), qE(f * 0.3, j, 0.2)); }
      const cnt = (j: number) => { let c = 0; for (let i2 = j; i2 < 10; i2 += 2) if (f >= 1418 + 6 * i2 + 10) c++; return c; };
      P("basket", "B1", [BASK_T[0][0], TABLE.h, BASK_T[0][1]], qE(0, 0.3, 0), { n: cnt(0) }); P("basket", "B2", [BASK_T[1][0], TABLE.h, BASK_T[1][1]], qE(0, -0.4, 0), { n: cnt(1) });
      return { actors, props, fx }; }
  }

  // ================= E (late) · F: the coast road, noon (the porters walking north) =================
  if (f >= 436 && f < 551) {
    const pl = plan(425, [-0.45, 192.0], [-0.45, 186.4], 12), pm = plan(429, [0.6, 192.6], [0.6, 187.2], 12);
    let L = walker("listo", LISTO, pl, f, cam, { face: HAPPY }), Mi = walker("miedoso", MIEDOSO, pm, f, cam, { face: { ...HAPPY, eyes: "line" } });
    const lc = new Ctx(LISTO, L.at, cam), mc = new Ctx(MIEDOSO, Mi.at, cam);
    // the fearful one wipes his brow; the clever one takes a melon off his back and smells it, eyes shut
    const wipe = on(f, 466, 474) * (1 - on(f, 496, 504)), sniff = on(f, 496, 506);
    if (wipe > 0) Mi = walker("miedoso", MIEDOSO, pm, f, cam, { face: { eyes: "line", mouth: "wavy", brows: { ang: 0.3, height: 0.08 }, eyesY: 0.02 }, hRW: mc.nw(0.42 + 0.25 * Math.sin(f * 0.6) * wipe, 3.05, 0.6) });
    let mel: P3 | undefined;
    if (f >= 486) { const take = on(f, 486, 496), at = lerp3(lc.nw(0.95, 2.6, -0.4), lc.nw(0.8, 2.2, 0.75), sniff); mel = at;
      L = walker("listo", LISTO, pl, f, cam, { face: sniff > 0.6 ? BLISS : HAPPY, hRW: add(at, [0, 0.02, 0]), hLW: add(at, [-0.14, 0.02, 0.02]) }); void take; }
    actors.push(L, Mi);
    const lc2 = new Ctx(LISTO, L.at, cam); P("letter", "L1", lc2.nw(0.18, 1.05, 0.5), facing(lc2.nw(0.18, 1.05, 0.5), cam, 0.3, 0.2));
    P("basket", "B1", carryPos(L, cam), qE(0, 0.3, 0), { n: mel ? 4 : 5 }); P("basket", "B2", carryPos(Mi, cam), qE(0, -0.2, 0), { n: 5 });
    if (mel) P("melon", "sniff", inFist(mel, 0.1), qE(0, lc.az + 1.4, 0.3));
    return { actors, props, fx };
  }

  // ================= G · H · I · J · K: the wall at noon =================
  if (f >= 551 && f < 1030) {
    const [lx, lz] = MK.listo0, [mx, mz] = MK.miedo0;
    if (f < 682) {
      // G · the clever one takes the letter from his belt and pushes it into the gap; they walk off round the end of the wall …
      if (f < 620) {
        const lc = new Ctx(LISTO, [lx, floorY(lx, lz), lz], cam), take = on(f, 553, 561), push = on(f, 562, 578);
        const from = lc.nw(0.18, 1.05, 0.5), mid = lc.nw(0.3, 2.0, 0.9);
        let lp: P3 = from, q: Q4 = facing(from, cam, 0.3, 0.2), hR: P3 = lc.nw(0.5, 0.75, 0.2), face: Face = SLY;
        if (take > 0) { lp = lerp3(from, mid, take); hR = add(lp, [0.05, -0.04, 0.02]); q = facing(lp, cam, 0, 0); }
        if (push > 0) { lp = lerp3(mid, inHole(HOLEC.x), push); hR = push < 0.6 ? add(lp, [0.05, -0.04, 0.02]) : edge(lp[0]); q = push > 0.5 ? QHOLE : q; }
        if (f >= 578) { lp = inHole(HOLEC.x); hR = lerp3(edge(HOLEC.x), lc.nw(0.28, 2.32, 0.75), on(f, 580, 590)); face = f >= 586 ? SHH : SLY; }
        P("letter", "L1", lp, q);
        if (f < 596) actors.push(stand("listo", LISTO, lx, lz, f, cam, { off: -0.2, lean: [0.1, 0.12], face, hRW: hR }));
        else actors.push(walker("listo", LISTO, plan(596, [lx, lz], [lx + 0.3, lz - 2.6], 6), f, cam, { face: HAPPY, hRW: undefined }));
        const mface = f < 590 ? { ...LAUGH, mouthOpen: 0.4 } : HAPPY;
        if (f < 600) actors.push(stand("miedoso", MIEDOSO, mx, mz, f, cam, { off: 0.15, face: mface, hR: [0.4, 0.9, 0.5], hL: [-0.4, 0.9, 0.5] }));
        else actors.push(walker("miedoso", MIEDOSO, plan(600, [mx, mz], [mx + 0.3, mz - 2.0], 5), f, cam, { face: HAPPY }));
        basketAt("B1", MK.b1_0[0], MK.b1_0[1], f < 594 ? 5 : 4, 0.6); basketAt("B2", MK.b2_0[0], MK.b2_0[1], 5, -0.3);
        return { actors, props, fx };
      }
      // … and sit in the shade on the other side: the melon cracked on a knee, juice and seeds, gobbled
      fx.seat = true;
      P("letter", "L1", inHole(HOLEC.x), QHOLE);
      const sx = SEAT.x, s = 0.4, lc = new Ctx(LISTO, [sx, 0, SEAT.z - 0.42], cam), mc = new Ctx(MIEDOSO, [sx, 0, SEAT.z + 0.48], cam);
      const split = 640, crack = on(f, 632, 640);
      let lhR: P3, lhL: P3, mhR: P3, mhL: P3 | undefined, lface: Face = HAPPY, mface: Face = { ...HAPPY, eyes: "O" };
      const knee = lc.nw(0.05, 1.3, 1.05);
      if (f < split) { const up = lerp3(knee, add(knee, [0, 0.35, 0]), on(f, 624, 632)), mel = lerp3(up, knee, crack); lhR = add(mel, [0.17, 0.05, 0]); lhL = add(mel, [-0.17, 0.05, 0]);
        P("melon", "eat1", inFist(mel, 0.0), qE(0, lc.az + Math.PI / 2, 0)); lface = f > 628 ? { ...SLY, mouth: "teeth" } : SLY; mhR = mc.nw(0.3, 1.5, 0.6); }
      else { const give = on(f, 642, 650), mouthL = lc.nw(0.45, 1.55, 0.75), mouthM = mc.nw(-0.45, 1.5, 0.75);
        const hA = lerp3(add(knee, [0.12, 0.05, 0]), mouthL, on(f, 648, 656)), hB = lerp3(add(knee, [-0.12, 0.05, 0]), mouthM, give);
        lhR = hA; lhL = lc.nw(-0.45, 1.2, 0.5); mhR = hB; lface = f > 652 ? chew(f, BLISS) : HAPPY; mface = f > 652 ? chew(f + 3, { ...HAPPY, eyes: "arc" }) : { ...AWE, mouth: "laugh" };
        P("half", "h1", add(hA, [0, 0.02, 0]), qE(0.9, lc.az, 0)); P("half", "h2", add(hB, [0, 0.02, 0]), qE(0.9, mc.az, 0));
        fx.bursts.push({ age: f - split, at: knee }); }
      mhL = mc.nw(-0.4, 1.2, 0.5);
      actors.push(sit("listo", LISTO, lc.at[0], lc.at[2], s, f, cam, { face: lface, hRW: lhR, hLW: lhL }));
      actors.push(sit("miedoso", MIEDOSO, mc.at[0], mc.at[2], s, f, cam, { face: mface, hRW: mhR, hLW: mhL }));
      return { actors, props, fx };
    }
    // the baskets after the first melon: four and five, where the orbit will find them
    const BJ1: [number, number] = [-1.15, 0.35], BJ2: [number, number] = [-0.7, 0.72];
    const LJ: [number, number] = [-1.95, 0.85], MJ: [number, number] = [-0.05, 0.1];
    const LH: [number, number] = [-2.6, 0.45], MH: [number, number] = [-2.6, 1.38], hopT = on(f, 775, 812);
    if (f < 801) {
      // H · close at the gap: the letter taken out with two fingers and held between two ears; I · the high five, hopping away from the wall
            const hopK = hopT, hop = f >= 776 ? 0.16 * Math.abs(Math.sin(((f - 776) / 22) * Math.PI * 1.5)) : 0;
      const LX = mix(LH[0], LJ[0], hopK), LZ = mix(LH[1], LJ[1], hopK), MX = mix(MH[0], MJ[0], hopK), MZ = mix(MH[1], MJ[1], hopK);
      const lc = new Ctx(LISTO, [LX, floorY(LX, LZ), LZ], cam), mc = new Ctx(MIEDOSO, [MX, floorY(MX, MZ), MZ], cam);
      const pull = on(f, 700, 716), lift = on(f, 716, 728), ear: P3 = [-2.74, 1.36, 0.91];
      let lp: P3 = inHole(HOLEC.x + 0.26 * pull), lhR: P3 = pull > 0 || f > 694 ? edge(lp[0]) : lc.nw(0.5, 0.9, 0.3), q: Q4 = QHOLE;
      if (f < 700) lhR = lerp3(lc.nw(0.5, 0.9, 0.3), edge(HOLEC.x), on(f, 688, 700));
      if (lift > 0) { lp = lerp3(lp, ear, lift); lhR = add(lp, [0.06, -0.08, 0.03]); q = facing(lp, cam, 0.1, 0.4 * (1 - lift)); }
      let lface: Face = { ...AWE, mouth: "o", mouthOpen: 0.15 }, mface: Face = { ...AWE, mouth: "o", mouthOpen: 0.2 }, lhL: P3 | undefined, mhR: P3 | undefined, mhL: P3 | undefined;
      let llean: [number, number] | undefined = lc.toward(ear, 0.18 * lift), mlean: [number, number] | undefined = mc.toward(ear, 0.2 * lift);
      if (lift > 0) { mhR = mc.nw(-0.78, 2.55, 0.2); }
      if (f >= 775) { // the high five
        const five: P3 = [(LX + MX) / 2 + 0.2, 2.1 + hop, (LZ + MZ) / 2 + 0.15], up = on(f, 776, 782) * (1 - on(f, 790, 798));
        lp = lerp3(ear, lc.nw(-0.55, 1.6, 0.6), on(f, 775, 782)); lhL = add(lp, [-0.05, -0.06, 0.02]); q = facing(lp, cam, 0.2, 0.3); lhR = lerp3(lc.nw(0.5, 1.6, 0.4), add(five, [0.06, 0, 0]), up); mhR = lerp3(mc.nw(-0.5, 1.6, 0.4), add(five, [-0.06, 0, 0]), up);
        lface = LAUGH; mface = LAUGH; llean = undefined; mlean = undefined;
      }
      P("letter", "L1", lp, q);
      actors.push(stand("listo", LISTO, LX, LZ, f, cam, { off: -0.2, face: lface, hRW: lhR, hLW: lhL, lean: llean, floor: floorY(LX, LZ) }, floorY(LX, LZ) + hop));
      actors.push(stand("miedoso", MIEDOSO, MX, MZ, f, cam, { off: 0.15, face: mface, hRW: mhR, hLW: mhL, lean: mlean, floor: floorY(MX, MZ) }, floorY(MX, MZ) + hop));
      basketAt("B1", BJ1[0], BJ1[1], 4, 0.6); basketAt("B2", BJ2[0], BJ2[1], 5, -0.3);
      return { actors, props, fx };
    }
    if (f < 911) {
      // J · the orbit: they look down at the baskets; «cinco» — the fearful one points at his; «cuatro» — the clever one counts on his fingers and gulps
      const LXj = mix(LH[0], LJ[0], hopT), LZj = mix(LH[1], LJ[1], hopT), MXj = mix(MH[0], MJ[0], hopT), MZj = mix(MH[1], MJ[1], hopT);
      const lc = new Ctx(LISTO, [LXj, 0, LZj], cam), mc = new Ctx(MIEDOSO, [MXj, 0, MZj], cam);
      const notice = on(f, 811, 820), p5 = on(f, 852, 860) * (1 - on(f, 900, 908)), count = on(f, 866, 874);
      const b1: P3 = [BJ1[0], 0.55, BJ1[1]], b2: P3 = [BJ2[0], 0.55, BJ2[1]];
      const mhR = p5 > 0 ? lerp3(mc.nw(0.45, 1.0, 0.3), add(b2, [0.1, 0.35, 0]), p5) : undefined;
      const lhR = count > 0 ? lc.nw(0.62 + 0.04 * Math.sin(f * 0.9), 2.45 + 0.08 * Math.abs(Math.sin(f * 0.45)), 0.55) : undefined;
      const lhL = f >= 890 ? lerp3(lc.nw(-0.5, 1.0, 0.3), add(b1, [-0.05, 0.35, 0]), on(f, 890, 898)) : undefined;
      const lface: Face = f < 811 ? LAUGH : f < 866 ? { ...PUZZLED } : f < 892 ? counting(f) : GULP, mface: Face = f < 811 ? LAUGH : f < 852 ? PUZZLED : { ...SHOCK, mouth: "teeth" };
      // the letter stays in his left hand (pointing with it at his basket), then goes into the belt before the walk to the wall
      const rest = lc.nw(-0.62, 1.4, 0.55), inHand = f < 811 ? lerp3(lc.nw(-0.55, 1.6, 0.6), rest, on(f, 801, 811)) : lhL ? add(lhL, [0.05, 0.06, -0.02]) : rest;
      const tuck = on(f, 900, 910), lp = lerp3(inHand, lc.nw(0.18, 1.05, 0.5), tuck), hand = tuck < 1 ? add(lp, [-0.05, -0.06, 0.02]) : undefined;
      actors.push(stand("listo", LISTO, LXj, LZj, f, cam, { face: lface, hRW: lhR, hLW: hand, lean: lc.toward(b1, 0.15 * notice) }));
      actors.push(stand("miedoso", MIEDOSO, MXj, MZj, f, cam, { face: mface, hRW: mhR, lean: mc.toward(b2, 0.15 * notice) }));
      P("letter", "L1", lp, facing(lp, cam, 0.25, 0.25));
      basketAt("B1", BJ1[0], BJ1[1], 4, 0.6); basketAt("B2", BJ2[0], BJ2[1], 5, -0.3);
      return { actors, props, fx };
    }
    // K · back to the wall: the letter in the gap again; they squat under it and gulp the second melon, eyes darting
    { const seatL: [number, number] = [-2.75, 0.45], seatM: [number, number] = [-2.75, -0.65];
      const pl = plan(912, LJ, seatL, 3), pm = plan(914, MJ, seatM, 6);
      const s = 0.14;
      const split = 998, sitKL = on(f, 958, 968), sitKM = on(f, 977, 987);
      let lp: P3 | undefined;
      if (f < 977) {
        // the clever one: to the gap, the letter in, then he squats under it
        if (f < 958) { const L = walker("listo", LISTO, pl, f, cam, { face: { ...GULP, mouth: "line" } }), lc = new Ctx(LISTO, L.at, cam), push = on(f, 946, 956);
          lp = lerp3(lc.nw(0.18, 1.05, 0.5), inHole(HOLEC.x), push);
          if (f >= 944) { const hR = push < 0.7 ? add(lp, [0.05, -0.04, 0.02]) : edge(lp[0]); actors.push(stand("listo", LISTO, seatL[0], seatL[1], f, cam, { off: -0.2, lean: [0.1, 0.12], face: SLY, hRW: hR })); }
          else actors.push(L);
          P("letter", "L1", lp, push > 0.5 ? QHOLE : facing(lp, cam, 0.3, 0.2)); }
        else { const lc = new Ctx(LISTO, [seatL[0], 0, seatL[1]], cam); P("letter", "L1", inHole(HOLEC.x), QHOLE);
          actors.push(sitKL < 1 ? stand("listo", LISTO, seatL[0], seatL[1], f, cam, { face: SLY, drop: 0.7 * sitKL }) : sit("listo", LISTO, seatL[0], seatL[1], s, f, cam, { face: { ...SLY, eyesY: Math.sin(f * 0.35) > 0 ? 0.05 : -0.05 }, lean: lc.back(0.08) })); }
        const M = walker("miedoso", MIEDOSO, pm, f, cam, { face: HAPPY }), mc = new Ctx(MIEDOSO, M.at, cam), held = mc.nw(0.05, 1.45, 0.9);
        actors.push(walker("miedoso", MIEDOSO, pm, f, cam, { face: HAPPY, hRW: f >= 918 ? add(held, [0.16, 0.05, 0]) : undefined, hLW: f >= 918 ? add(held, [-0.16, 0.05, 0]) : undefined }));
        if (f >= 918) P("melon", "eat2", inFist(held, 0), qE(0, mc.az + Math.PI / 2, 0));
      } else {
        P("letter", "L1", inHole(HOLEC.x), QHOLE);
        const lc = new Ctx(LISTO, [seatL[0], 0, seatL[1]], cam), mc = new Ctx(MIEDOSO, [seatM[0], 0, seatM[1]], cam), dart = Math.sin(f * 0.35) > 0 ? 1 : -1;
        const knee = mc.nw(-0.2, 0.9, 0.9);
        let mhR: P3 = add(knee, [0.14, 0.05, 0]), mhL: P3 = add(knee, [-0.14, 0.05, 0]), lhR: P3 | undefined, lhL: P3 | undefined;
        const look: Face = { eyes: "moon", lid: 0.3, mouth: "line", brows: { ang: 0.2, height: 0.06 }, eyesY: dart * 0.05 };
        let lface: Face = look, mface: Face = { ...look, eyesY: -dart * 0.05 };
        if (f < split) { const base = lerp3(mc.nw(0.05, 1.45, 0.9), knee, on(f, 976, 988)), mel = lerp3(base, mc.nw(-0.55, 1.15, 0.85), on(f, 988, 993) * (1 - on(f, 993, split))); mhR = add(mel, [0.14, 0.05, 0]); mhL = add(mel, [-0.14, 0.05, 0]); P("melon", "eat2", inFist(mel, 0), qE(0, mc.az + Math.PI / 2, 0)); }
        else { const mL = lc.nw(0.45, 1.2, 0.9), mM = mc.nw(-0.45, 1.2, 0.9), give = on(f, 998, 1008), gob = on(f, 1003, 1012);
          const hA = lerp3(add(knee, [-0.1, 0.05, 0]), mL, give), hB = lerp3(add(knee, [0.1, 0.05, 0]), mM, gob);
          lhR = hA; mhR = hB; mhL = mc.nw(-0.4, 0.8, 0.5);
          P("half", "h1", add(hA, [0, 0.02, 0]), qE(0.9, lc.az, 0)); P("half", "h2", add(hB, [0, 0.02, 0]), qE(0.9, mc.az, 0));
          fx.bursts.push({ age: f - split, at: knee });
          if (f > 1006) { lface = chew(f * 1.6, look); mface = chew(f * 1.6 + 2, { ...look, eyesY: -dart * 0.05 }); } }
        const sitP = (who: Who, key: string, c: Ctx, at: [number, number], face: Face, k: number, hRW?: P3, hLW?: P3) => {
          if (k < 1) return stand(key, who, at[0], at[1], f, cam, { face, hRW, hLW, drop: 0.7 * k });
          return sit(key, who, at[0], at[1], s, f, cam, { face, hRW, hLW, lean: c.back(0.08) }); };
        actors.push(sitP(LISTO, "listo", lc, seatL, lface, sitKL, lhR, lhL), sitP(MIEDOSO, "miedoso", mc, seatM, mface, sitKM, mhR, mhL));
      }
      basketAt("B1", BJ1[0], BJ1[1], 4, 0.6); basketAt("B2", BJ2[0], BJ2[1], f < 918 ? 5 : 4, -0.3);
      return { actors, props, fx }; }
  }

  // ================= L · M · N · O · P · R · T · U: Lima, the patio, afternoon =================
  if ((f >= 1030 && f < 1385) || (f >= 1486 && f < 1554) || (f >= 1598 && f < 1762)) {
    const PAT: [number, number] = [MK.patron[0] + 0.1, DESK.z - 0.62], pc = new Ctx(PATRON, [PAT[0], 0.05, PAT[1]], cam);
    const LP = MK.listoP, MP = MK.miedoP, BL: [number, number] = [LP[0] + 0.28, LP[1] - 0.55], BM: [number, number] = [MP[0] + 0.3, MP[1] + 0.55];
    const onDesk: P3 = [DESK.x, DESK.h + 0.004, DESK.z + 0.17], qDesk = qE(-Math.PI / 2, 0.52, 0, "YXZ");
    // the servant by the fig tree, watching, a little scared of the patron
    { const rub = Math.sin(f * 0.3), shift = Math.sin(f * 0.045); actors.push(stand("criado", CRIADO, f >= 1598 ? -17.5 : MK.criado[0], f >= 1598 ? -429.4 : MK.criado[1], f, cam, { face: f >= 1250 && f < 1280 ? { ...SHOCK, mouth: "o" } : { eyes: "O", mouth: "line", eyesY: 0.02 + 0.04 * shift }, hR: [0.22 + 0.16 * rub, 0.6 + 0.1 * rub, 0.5], hL: [-0.22 + 0.16 * rub, 0.6 - 0.1 * rub, 0.5], lean: [0.06 * shift, 0], drop: 0.05 * (0.5 + 0.5 * shift) })); }
    // ---- the patron ----
    let phR: P3 = pc.nw(0.5, 1.0, 0.35), phL: P3 = pc.nw(-0.5, 1.0, 0.35), pface: Face = PATRON.face, letterHeld: P3 | undefined, open = 0, plean = 0;
    const read: P3 = pc.nw(0, 1.98, 0.9);
    if (f < 1103) { letterHeld = pc.nw(0, 1.9, 0.85); pface = { ...PATRON.face, eyesY: -0.03 }; }
    else if (f < 1226) {
      open = on(f, 1106, 1114); fx.crumbs = f >= 1108 && f < 1130 ? f - 1108 : -1;
      letterHeld = add(lerp3(pc.nw(0, 1.9, 0.85), read, open), [0, 0.05 * Math.sin(f * 0.15), 0]); const over = on(f, 1136, 1142);
      if (over > 0) letterHeld = add(letterHeld, [0, -0.1 * over, 0]);
      pface = f < 1115 ? FOCUS : f < 1138 ? READ : OVER; pface = talking(pface, f, 1164, 1215);
    } else if (f < 1279) { open = 1; letterHeld = lerp3(read, onDesk, on(f, 1262, 1276)); pface = f < 1262 ? { ...OVER, mouth: "smirk" } : PROUD; }
    else if (f < 1385) { open = 1; pface = f < 1339 ? PROUD : FOCUS; if (f < 1339) { phR = pc.nw(0.62, 2.35 + 0.06 * Math.sin(f * 0.5), 0.45); phL = pc.nw(-0.45, 1.3 + 0.05 * Math.sin(f * 0.3), 0.4); } if (f >= 1339) { const sm = on(f, 1344, 1358); phR = lerp3(phR, add(onDesk, [0.12, 0.03, -0.05]), sm); phL = lerp3(phL, add(onDesk, [-0.12, 0.03, -0.05]), sm); } }
    else if (f < 1554) { open = 1; pface = PROUD; phR = pc.nw(0.62, 2.35 + 0.06 * Math.sin(f * 0.5), 0.45); }
    else if (f < 1668) { // T · he counts the eight melons with his finger, one by one, then taps the two circles left over
      open = 1; letterHeld = pc.nw(-0.35, 1.85, 0.85); const i = Math.floor((f - 1602) / 5);
      const target = i >= 0 && i < 8 ? deskMelon(i) : undefined;
      if (target) { const sh: P3 = [PAT[0], 1.12, PAT[1]], top: P3 = [target[0], target[1] + 0.15 - 0.035 * ((f - 1602) % 5 < 2 ? 1 : 0), target[2]], d = [top[0] - sh[0], top[1] - sh[1], top[2] - sh[2]], l = Math.hypot(d[0], d[1], d[2]), k = Math.min(1, 0.62 / l);
        phR = [sh[0] + d[0] * k, sh[1] + d[1] * k, sh[2] + d[2] * k]; }
      if (f >= 1644) { phR = add(letterHeld, [0.08 + 0.03 * Math.sin(f * 0.9), -0.12, 0.03]); }
      phL = add(letterHeld, [-0.12, -0.08, 0]);
      pface = f < 1644 ? counting(f) : f < 1656 ? OVER : PROUD; plean = f >= 1598 ? 0.18 * on(f, 1598, 1604) * (1 - on(f, 1642, 1654)) : 0;
    } else { // U · the porters bow their way out; he stands puzzled, the sun of the zaguan behind his head
      open = 1; letterHeld = f < 1682 ? lerp3(pc.nw(-0.35, 1.85, 0.85), onDesk, on(f, 1668, 1681)) : undefined; pface = f < 1735 ? PUZZLED : { ...PUZZLED, eyes: "moon", lid: 0.3 }; fx.halo = on(f, 1700, 1716);
      phR = pc.nw(0.55, 1.6, 0.45); phL = pc.nw(-0.55, 1.0, 0.3);
    }
    if (letterHeld) { if (f < 1598 || f >= 1668) { phR = add(letterHeld, [0.17, -0.06, 0]); phL = add(letterHeld, [-0.17, -0.06, 0]); }
      const down = f >= 1668 ? on(f, 1668, 1681) : f >= 1262 && f < 1279 ? on(f, 1262, 1276) : 0, qa = new THREE.Quaternion(...facing(letterHeld, cam, -0.1, 0)), qb = new THREE.Quaternion(...qDesk);
      if (open < 0.5) P("letter", "L1", letterHeld, facing(letterHeld, cam, 0, 0)); else { qa.slerp(qb, down); P("open", "sheet", letterHeld, [qa.x, qa.y, qa.z, qa.w], { n: 10 }); } }
    else if (f >= 1279 && f < 1668) P("open", "sheet", onDesk, qDesk, { n: 10 });
    else if (f >= 1668) P("open", "sheet", onDesk, qDesk, { n: 10 });
    const sway = Math.sin(f * 0.06);
    actors.push(stand("patron", PATRON, PAT[0], PAT[1], f, cam, { off: 0.0, weight: 1, face: pface, hRW: phR, hLW: phL, lean: [0.05 * sway, 0.03 * Math.cos(f * 0.05) + plean], drop: 0.06 * (0.5 + 0.5 * Math.sin(f * 0.09)) }));
    // ---- the porters ----
    if (f < 1103) { // L · they come in from the zaguan, all smiles, four melons each
      const L = walker("listo", LISTO, plan(1030, [LP[0] + 2.7, LP[1] + 1.3], LP, 6), f, cam, { face: HAPPY }), Mi = walker("miedoso", MIEDOSO, plan(1032, [MP[0] + 2.6, MP[1] + 1.6], MP, 6), f, cam, { face: HAPPY });
      actors.push(L, Mi);
      const down = on(f, 1090, 1100);
      P("basket", "B1", lerp3(carryPos(L, cam), [BL[0], floorY(BL[0], BL[1]), BL[1]], down), qE(0, 0.3, 0), { n: 4 }); P("basket", "B2", lerp3(carryPos(Mi, cam), [BM[0], floorY(BM[0], BM[1]), BM[1]], down), qE(0, -0.2, 0), { n: 4 });
      return { actors, props, fx };
    }
    const lc = new Ctx(LISTO, [LP[0], 0.05, LP[1]], cam), mc = new Ctx(MIEDOSO, [MP[0], 0.05, MP[1]], cam);
    if (f < 1226) { // M · smiling, then the giant letter: terror
      const fear = on(f, 1166, 1172), tremble = 0.025 * Math.sin(f * 2.1) * fear;
      fx.giant = on(f, 1166, 1184) * (1 - on(f, 1205, 1209)); fx.giantLean = on(f, 1180, 1200);
      const lface: Face = fear > 0.5 ? SCARED : f > 1140 ? { ...HAPPY, mouth: "wavy" } : HAPPY, mface: Face = fear > 0.5 ? { ...SHOCK } : f > 1140 ? { ...HAPPY, eyes: "O" } : HAPPY;
      actors.push(stand("listo", LISTO, LP[0], LP[1], f, cam, { face: lface, drop: Math.abs(tremble), lean: lc.back(0.22 * fear), hRW: fear > 0 ? lc.nw(0.5, 2.3, 0.6) : undefined, hLW: fear > 0 ? lc.nw(-0.5, 2.3, 0.6) : undefined }));
      actors.push(stand("miedoso", MIEDOSO, MP[0], MP[1], f, cam, { face: mface, drop: Math.abs(tremble), lean: mc.back(0.25 * fear), hRW: fear > 0 ? mc.nw(0.35, 2.05, 0.6) : undefined, hLW: fear > 0 ? mc.nw(-0.35, 2.05, 0.6) : undefined }));
      basketAt("B1", BL[0], BL[1], 4, 0.3); basketAt("B2", BM[0], BM[1], 4, -0.2);
      return { actors, props, fx };
    }
    // N · O · P · R: flat on their backs, the melons roll over the bricks; then sitting on the floor, pointing at the letter up on the desk
    const fall = on(f, 1246, 1257), legs = Math.sin(Math.PI * on(f, 1255, 1272));
    const roll = (key: string, from: [number, number], i: number, out: number) => { const t = on(f, 1250, 1290), a = 0.8 + i * 1.3 + out, d = 0.2 + t * (0.5 + 0.25 * i);
      const x = from[0] + Math.cos(a) * d, z = from[1] + Math.sin(a) * d; P("melon", key, [x, floorY(x, z), z], qE(0, a, -t * (3 + i))); };
    if (f < 1598) {
      const tipK = on(f, 1248, 1256);
      const out = f >= 1250 ? 0 : 4;
      P("basket", "B1", [BL[0], floorY(BL[0], BL[1]), BL[1]], qE(0, 0.3, 1.2 * tipK), { n: out }); P("basket", "B2", [BM[0], floorY(BM[0], BM[1]), BM[1]], qE(0, -0.2, -1.2 * tipK), { n: out });
      if (f >= 1250) for (let i = 0; i < 4; i++) { roll("r1_" + i, BL, i, 0); roll("r2_" + i, BM, i, 3.1); }
      const point = on(f, 1300, 1312) * (1 - on(f, 1332, 1338)), look = on(f, 1284, 1292);
      const deskTop: P3 = [DESK.x, DESK.h + 0.3, DESK.z];
      const pose = (who: Who, key: string, c: Ctx, at: [number, number], k: number, side: number) => {
        let face: Face = fall > 0.2 && f < 1279 ? DIZZY : look > 0 ? PUZZLED : SHOCK;
        if (point > 0.5) face = { ...PUZZLED, mouth: "o", mouthOpen: 0.4 };
        const hR = point > 0 ? lerp3(c.nw(0.8, 1.0, 0.5), c.nw(0.85, (1.12 - c.at[1]) / c.S, 0.25), point) : c.nw(0.6, 1.0 + 0.6 * legs, 0.4);
        if (k < 1) return stand(key, who, at[0], at[1], f, cam, { face, drop: 0.75 * k, lean: c.back(0.5 * k), hRW: c.nw(0.78, 2.2 + 0.5 * k, 0.3), hLW: c.nw(-0.78, 2.2 + 0.5 * k, 0.3) });
        return sit(key, who, at[0], at[1], 0.1, f, cam, { face, lean: c.back(0.45 * (1 - look) + 0.12 * look), feetUp: 0.9 * legs, hRW: hR, hLW: c.nw(-0.6 * side, 1.0 + 0.6 * legs, 0.4), look: 0.1 * look * side });
      };
      actors.push(pose(LISTO, "listo", lc, LP, fall, 1), pose(MIEDOSO, "miedoso", mc, MP, fall, -1));
      return { actors, props, fx };
    }
    // T · U: the baskets put back by the servant, the porters on their feet; U: they bow their way out backwards
    const BLb: [number, number] = BL, BMb: [number, number] = BM;
    basketAt("B1", BLb[0], BLb[1], 0, 0.3); basketAt("B2", BMb[0], BMb[1], 0, -0.2);
    for (let j = 0; j < 8; j++) P("melon", "d" + j, deskMelon(j, f), qE(0, Math.PI / 2 + 0.12 * Math.sin(j * 2.3), 0), { scale: 0.75 }); // the eight on the desk; each hops as he counts it
    if (f < 1668) {
      actors.push(stand("listo", LISTO, LP[0], LP[1], f, cam, { face: (f < 1644 ? { ...GULP } : SHOCK) as Face, hR: [0.3, 0.55, 0.45], hL: [-0.3, 0.55, 0.45] }));
      actors.push(stand("miedoso", MIEDOSO, MP[0], MP[1], f, cam, { face: (f < 1644 ? { ...GULP, mouth: "teeth" } : SHOCK) as Face, hR: [0.3, 0.55, 0.45], hL: [-0.3, 0.55, 0.45] }));
    } else {
      const door: [number, number] = [-9.2, -425.4];
      const bow = (k: number) => 0.32 * Math.max(0, Math.sin(k));
      const L = walker("listo", LISTO, plan(1676, LP, [door[0] - 0.6, door[1] - 0.2], 11), f, cam, { face: (f > 1700 ? AWE : PUZZLED) as Face, lean: lc.toward([PAT[0], 0, PAT[1]], bow(f * 0.3)), hR: [0.2, 0.8, 0.5], hL: [-0.2, 0.8, 0.5] });
      const Mi = walker("miedoso", MIEDOSO, plan(1680, MP, [door[0] + 0.3, door[1] - 0.8], 11), f, cam, { face: (f > 1700 ? { ...AWE, eyes: "arc" } : PUZZLED) as Face, lean: mc.toward([PAT[0], 0, PAT[1]], bow(f * 0.3 + 1)), hR: [0.2, 0.8, 0.5], hL: [-0.2, 0.8, 0.5] });
      actors.push(L, Mi);
    }
    return { actors, props, fx };
  }

  // ================= S · the letter buried in the sand of the road: the circles still there =================
  if (f >= 1554 && f < 1598) {
    fx.sand = 0.75 * (1 - on(f, 1562, 1590));
    P("open", "sheet", [0, 0.012, 60], qE(-Math.PI / 2 + 0.06, 0.64, 0.04, "YXZ"), { n: 10 });
    return { actors, props, fx };
  }
  return { actors, props, fx };
}

/** the eight melons on the desk in rows (row 18), close to the patron's hand: four at the back, four at the front */
function deskMelon(j: number, f = 0): P3 { const k = f - 1602 - 5 * j, hop = k >= 0 && k < 5 ? 0.07 * Math.sin((Math.PI * k) / 5) : 0; return [-15.56 + (j % 4) * 0.24, DESK.h + 0.004 + hop, j < 4 ? -429.37 : -429.05]; }
/** where a basket rides on a walker's back (its bottom centre) */
function carryPos(a: Actor, cam: P3): P3 { const h = hipsW(a), c = new Ctx(a.who, a.at, cam), p = c.nw(0, 0, BACK.out); return [p[0], h[1] - 0.02, p[2]]; }
const floor0 = (x: number, z: number) => floorY(x, z);
void WALL; void HOLE; void LETTER; void B; void ramp;

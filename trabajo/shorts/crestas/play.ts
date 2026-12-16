// Crestas · THE PLAY: who is on at every frame and what each one does. Pure functions of the frame. Places in METRES, hands from the hips in D
// as [right, up, front]. Comments inside code lines are /* */ only.
import * as THREE from "three";
import { local, solvePose, type Pose3, type V3, type Face } from "../../kit/character/skeleton";
import { clamp, ramp, mix, talk, blinkAt, type Word } from "../../kit/character/motion";
import { HE, CAP, COIF, STRAW, BUTCHER, COOKS, PASTRY, LADY, DINERS, STATUE, type Member } from "./cast";
import { hePose } from "./acting";
import { CUT, END, X, HE_AT, MOCKERS, PED, STAND, BLOCK, D_SCALE, m2D, type P3 } from "./layout";
import { PED_TOP, PRESS, heapAt, type RoosterState } from "./things";
import { SHOP_W, TABLE_K, TABLE_D } from "./rooms";
import type { HatMove } from "./hats";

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
export const handWorld = (p: Pose3, side: "R" | "L"): THREE.Vector3 => { const j = solvePose(p, new THREE.Vector3(0, 0, 1)); return (side === "R" ? j.handR : j.handL).clone().multiplyScalar(D_SCALE); };
const setHand = (p: Pose3, side: "R" | "L", w: number[]) => { p[side === "R" ? "handR" : "handL"] = [m2D(w[0]), m2D(w[1]), m2D(w[2])]; return p; };
/** the loop: the last frames run on negative time, so the last one flows into f0 */
export const loopT = (F: number) => (F >= CUT.statue ? F - END : F);

const F0 = (o: Partial<Face> & Pick<Face, "eyes" | "mouth">): Face => ({ brows: { ang: 0, height: 0.05 }, eyesY: 0.02, ...o });
export const FACE = {
  sly: HE.face, laugh: F0({ eyes: "arc", mouth: "laugh", mouthOpen: 1, brows: { ang: 0.2, height: 0.05 } }), happy: F0({ eyes: "arc", mouth: "smile", mouthScale: 1.5, brows: { ang: 0.14, height: 0.08 } }),
  awe: F0({ eyes: "O", mouth: "o", mouthScale: 1.5, mouthOpen: 1.3, brows: { ang: 0.15, height: 0.12 }, eyesY: 0 }), fear: F0({ eyes: "O", mouth: "wavy", brows: { ang: 0.36, height: 0.1 }, eyesY: -0.01 }),
  angry: F0({ eyes: "moon", lid: 0.62, mouth: "wavy", mouthScale: 1.1, brows: { ang: -0.5, height: -0.01 } }), doubt: F0({ eyes: "moon", lid: 0.42, mouth: "wavy", mouthScale: 0.8, brows: { ang: -0.22, height: 0.03 } }),
  guilty: F0({ eyes: "moon", lid: 0.95, mouth: "wavy", mouthScale: 0.9, brows: { ang: 0.42, height: 0.1 } }), shh: F0({ eyes: "moon", lid: 0.8, mouth: "o", mouthScale: 0.7, mouthOpen: 0.5, brows: { ang: 0.3, height: 0.1 } }),
  greedy: F0({ eyes: "O", mouth: "teeth", mouthScale: 1.2, brows: { ang: -0.2, height: 0.09 } }), chew: F0({ eyes: "arc", mouth: "wavy", mouthScale: 1.0, brows: { ang: 0.1, height: 0.06 } }), effort: F0({ eyes: "chevron", mouth: "teeth", mouthScale: 1.1, brows: { ang: -0.45, height: 0.0 } }),
  sad: F0({ eyes: "moon", lid: 0.7, mouth: "wavy", mouthScale: 0.9, brows: { ang: 0.5, height: 0.06 } }), cry: F0({ eyes: "arc", mouth: "laugh", mouthOpen: 0.7, mouthScale: 1.1, brows: { ang: 0.5, height: 0.08 } }), sleep: F0({ eyes: "line", mouth: "o", mouthScale: 0.7, mouthOpen: 0.5, brows: { ang: 0.2, height: 0.02 } }),
  wild: F0({ eyes: "O", mouth: "laugh", mouthOpen: 1.1, mouthScale: 1.25, brows: { ang: -0.15, height: 0.12 }, eyesY: 0 }), proud: F0({ eyes: "line", mouth: "smirk", mouthScale: 1.2, brows: { ang: -0.1, height: 0.08 } }), flat: F0({ eyes: "moon", lid: 0.5, mouth: "line" }), love: F0({ eyes: "O", mouth: "smile", mouthScale: 1.7, brows: { ang: 0.3, height: 0.12 } }),
} satisfies Record<string, Face>;
const shut = (f: Face): Face => ({ ...f, blink: 1 });
const ASK: Word[] = [{ t: "y", f0: 136, f1: 151 }, { t: "de", f0: 151, f1: 154 }, { t: "donde", f0: 154, f1: 159 }, { t: "las", f0: 159, f1: 166 }, { t: "sacas", f0: 166, f1: 178 }, { t: "las", f0: 179, f1: 186 }, { t: "pones", f0: 186, f1: 192 }, { t: "tu", f0: 192, f1: 198 }];
const EUREKA: Word[] = [{ t: "eureka", f0: 902, f1: 914 }];
const speak = (F: number, w: Word[], f: Face): Face => { const s = talk(F, w); return s.talking ? { ...f, mouth: "talk", talk: s.mouth } : f; };

export type On = { id: string; who: Member; pose: Pose3; hat?: HatMove; w: number };
const A = (who: Member, pose: Pose3, hat?: HatMove): On => ({ id: who.id, who, pose, hat, w: who.style.width ?? 1 });

// ------------------------------------------------------------------ 1-2 · the hook and the neighbours
const heHook = (F: number): Pose3 => { const p = hePose(F); if (F < 52) return p; const q = hePose(52), b = Math.sin(F * 0.2), k = ramp(F, 52, 58), sh = k1(F, [[0, 0], [72, 1, 4], [101, 0, 5]]);
  const m = (a: V3, c: V3, t: number) => a.map((x, i) => mix(x, c[i], t)) as V3; const c = q.hips, g = q.turn;
  return { ...q, lean: [mix(q.lean![0], 0.02, k) + 0.01 * b, 0.02], head: { turn: 0.02, tilt: k1(F, [[0, q.head!.tilt!], [58, 0.1, 5], [72, -0.08, 5], [92, 0.1, 4]]), dy: 0.012 * b + 0.03 * sh },
    handL: m(q.handL, local(c, g, -0.98, 1.2, 0.4), ramp(F, 58, 64)),
    face: at<Face>(F, [[0, FACE.sly], [57, shut(FACE.guilty)], [59, FACE.guilty], [75, FACE.shh], [92, { ...FACE.sly, mouth: "smirk" }], [99, FACE.sly]]) }; };
const mocker = (m: Member, i: number, F: number, o: Partial<Stance>, place?: [number, number], rate = 0.28): Pose3 => { const p = place ?? MOCKERS[i].at, t = 0.15 * (i - 1), b = Math.abs(Math.sin((rate === 0.28 ? F * rate : 183 * 0.28 + (F - 183) * rate) + i * 1.3));
  return stance({ at: p, turn: t, weight: i % 2 ? 1 : -1, hipY: 1.14 - 0.05 * b, lean: [0.06 * (i - 1), -0.1 + 0.16 * b], head: { turn: 0.5 * t, tilt: 0.12 * (i % 2 ? 1 : -1), dy: -0.05 * b }, handR: [0.42, 0.45, 0.35], handL: [-0.42, 0.45, 0.35], elbowR: dl(t, 1, -0.2, -0.3), elbowL: dl(t, -1, -0.2, -0.3), face: m.face, ...o }); };
const capPose = (F: number): Pose3 => { const hen = F >= 183, fl = hen ? 0.5 + 0.5 * Math.sin((F - 183) * 1.0) : 0, t = 0.1;
  return stance({ at: MOCKERS[0].at, turn: t, weight: -1, hipY: hen ? 1.12 - 0.1 * Math.abs(Math.sin(F * 0.5)) : 1.14, lean: [0.02, k1(F, [[108, 0.02], [136, 0.12, 5], [166, -0.02, 5], [183, 0.2, 4]])], head: { turn: 0.05, tilt: hen ? 0.12 * Math.sin(F * 0.5) : k1(F, [[108, 0.1], [136, -0.14, 5], [166, 0.14, 5]]) },
    handR: hen ? (F >= 193 ? k3(F, [[193, [0.85, 0.45 + 0.95 * fl, 0.3]], [194, [0.12, 0.95, 1.06], 4]]) : [0.85, 0.45 + 0.95 * fl, 0.3]) : k3(F, [[108, [0.42, 0.4, 0.45]], [134, [0.55, 1.05, 0.62], 4], [166, [0.75, 0.95, 0.55], 5]]), handL: hen ? [-0.85, 0.45 + 0.95 * fl, 0.3] : k3(F, [[108, [-0.42, 0.45, 0.45]], [166, [-0.72, 0.95, 0.55], 5]]), elbowR: dl(t, 1, hen ? 0.9 : -0.6, -0.1), elbowL: dl(t, -1, hen ? 0.9 : -0.6, -0.1),
    face: speak(F, ASK, at<Face>(F, [[0, FACE.laugh], [136, { ...FACE.doubt, lid: 0.8, brows: { ang: 0.2, height: 0.12 } }], [186, FACE.wild], [193, FACE.laugh]])) }); };

// ------------------------------------------------------------------ 3 · the rich
const SEAT: [number, number][] = [[-1.56, -0.8], [-0.26, -0.8], [0.5, -0.8], [1.62, -0.8]];
/** the comb each one is busy with: [first frame, last frame, where it ends (m, in the room)] */
export const STAB = { cake: [322, 331] as const, sauce: [350, 357] as const, hair: [370, 376] as const };
const diner = (F: number, i: number): Pose3 => { const [x, z] = SEAT[i], s = X.dine + x, bang = F >= 256 && F < 291, ph = Math.sin(F * 0.62 + (i % 2) * Math.PI), eat = F >= 300, lunge = ramp(F, 293, 299) * (1 - ramp(F, 309, 316)), b = Math.sin(F * 0.5 + i * 1.7), toC = -0.35 * x / 1.6;
  const chew: V3 = [0.1, 0.94 + 0.12 * b, 1.0], rest: V3 = [0.42, 0.75, 0.62];
  let R: V3 = bang ? [0.42, 0.9 + 0.26 * Math.max(0, ph), 0.66] : eat ? chew : rest, L: V3 = bang ? [-0.42, 0.9 + 0.26 * Math.max(0, -ph), 0.66] : [-0.42, 0.75, 0.62];
  const p = stance({ at: [s, z], turn: toC, weight: i % 2 ? 1 : -1, hipY: 1.14 + (bang ? 0.04 * Math.abs(ph) : 0), lean: [toC * 0.5 * lunge, 0.04 + 0.2 * lunge], head: { turn: toC * 0.6, tilt: bang ? 0.1 * ph : eat ? 0.07 * b : 0.06 * Math.sin(i * 2) }, handR: R, handL: L,
    face: at<Face>(F, [[0, FACE.flat], [207 + i * 2, FACE.doubt], [240 + i * 3, FACE.greedy], [291, FACE.awe], [300 + i * 2, Math.floor((F + i * 5) / 7) % 2 ? FACE.chew : { ...FACE.greedy, eyes: "arc", mouth: "laugh", mouthOpen: 0.7 }]]) });
  if (lunge > 0.01) { const h = handWorld(p, "R"), l = handWorld(p, "L"), g: P3 = [X.dine + 0.12 * (x > 0 ? 1 : -1), TABLE_D.top + 0.22, -0.05]; const q = (Math.abs(x) > 1 ? 0.12 : 0.42) * lunge; setHand(p, "R", [mix(h.x, g[0], q), mix(h.y, g[1], q), mix(h.z, g[2], q)]); setHand(p, "L", [mix(l.x, g[0], q), mix(l.y, g[1], q), mix(l.z, g[2], q)]); }
  if (i === 1 && F >= 316 && F < 350) { const q = ramp(F, 316, 322), d = ramp(F, ...STAB.cake); p.lean = [-0.13 * q, 0.04 + 0.2 * q * (1 - ramp(F, 336, 344))]; const l = handWorld(p, "R"), b = q * (1 - ramp(F, 332, 340)); setHand(p, "R", [mix(l.x, X.dine - 0.66, b), mix(l.y, 1.44 - 0.15 * d, b), mix(l.z, -0.26, b)]); p.face = F < 331 ? { ...FACE.greedy, brows: { ang: -0.2, height: 0.0 } } : { ...FACE.love, brows: { ang: 0.3, height: 0.0 } }; }
  if (i === 2 && F >= 338) { const q = ramp(F, 338, 346), d = k1(F, [[0, 0], [351, 1, 4], [360, -0.2, 6]]); p.lean = [0.08 * q, 0.04 + 0.22 * q]; const l = handWorld(p, "L"); setHand(p, "L", [mix(l.x, X.dine + 0.86, q), mix(l.y, 1.3 - 0.18 * d, q), mix(l.z, -0.2, q)]); p.face = F < 350 ? { ...FACE.greedy, brows: { ang: -0.2, height: 0.0 } } : { ...FACE.love, brows: { ang: 0.3, height: 0.0 } }; }
  if (i === 3 && F >= 360) { const q = ramp(F, 360, 368), d = ramp(F, 370, 376), l = handWorld(p, "L"), h: P3 = [mix(l.x, s + 0.1 + 0.06 * (1 - d), q), mix(l.y, 1.5 - 0.03 * d, q), mix(l.z, z + 0.26, q)]; setHand(p, "L", h); p.lean = [-0.06, 0.02]; p.head = { turn: 0, tilt: -0.16 * q }; p.face = F < 372 ? { ...FACE.proud, mouth: "o", mouthScale: 0.8 } : { ...FACE.proud, eyes: "arc" }; }
  return p; };

// ------------------------------------------------------------------ 4, 10-12 · the kitchen
const COOK_AT: [number, number][] = [[-1.62, -0.84], [-0.98, -0.8], [-0.34, -0.8], [0.38, -0.8], [1.16, -0.82]];
export const ROOSTER_K = { one: [X.kitchen + 0.02, TABLE_K.top, 0.1] as P3, two: [X.kitchen + 0.72, TABLE_K.top, 0.1] as P3 };
const cookOne = (F: number, i: number): Pose3 => { const x = [-1.64, -0.98, -0.46, 0.5, 1.06][i], z = -0.8, close = k1(F, [[0, 0], [440 + i * 3, 1, 8]]), g = -0.3 * x, sway = 0.03 * Math.sin(F / 7 + i), lick = F % 34 < 4 + i;
  return stance({ at: [X.kitchen + x, z], turn: g, weight: i % 2 ? 1 : -1, lean: [-0.1 * x * close + sway, 0.06 + 0.16 * close], head: { turn: g * 0.5, tilt: -0.1 * Math.sign(x) * close + 0.05 * Math.sin(Math.floor(F / 14) + i) },
    handR: k3(F, [[0, [0.36, 0.8, 0.62]], [400 + i * 4, [0.3, 1.0, 0.75], 5], [442 + i * 3, [0.22, 1.12 + 0.06 * Math.sin(F * 0.5 + i), 0.92], 6]]), handL: k3(F, [[0, [-0.36, 0.8, 0.62]], [404 + i * 4, [-0.3, 1.0, 0.75], 5], [444 + i * 3, [-0.22, 1.12 + 0.06 * Math.sin(F * 0.5 + i + 1), 0.92], 6]]),
    face: at<Face>(F, [[0, lick ? shut(FACE.doubt) : FACE.greedy], [416, FACE.awe], [442 + i * 2, { ...FACE.greedy, mouth: i % 2 ? "teeth" : "laugh", mouthOpen: 0.6 }]]) }); };
/** row 12: the false comb in his left hand: place and turn */
export const FAKE = (F: number) => ({ p: [X.kitchen + 1.3 + 0.32 * ramp(F, 1318, 1328), 1.17 + 0.05 * ramp(F, 1318, 1328) + 0.01 * Math.sin(F / 6), -0.2 - 0.26 * ramp(F, 1318, 1328)] as P3, ry: F < 1390 ? 0 : kf(F, [[1390, [0]], [1401, [Math.PI], 9]])[0] });
export const LOUPE = (F: number) => { /* centre of the ring: hidden → at his eye → down at his side */ const a: P3 = [X.kitchen + 0.82, 1.02, -0.4], eye: P3 = [X.kitchen + 1.04, 1.41, -0.24], side: P3 = [X.kitchen + 0.84, 0.46, -0.4]; const k = ramp(F, 1254, 1264), d = ramp(F, 1314, 1322); return { on: F >= 1254 && F < 1324, p: a.map((v, i) => mix(mix(v, eye[i], k), side[i], d)) as P3, r: 0.17 + 0.02 * ramp(F, 1284, 1296) * (1 - d), eye: F >= 1264 && F < 1314 }; };
const cookTwo = (F: number, i: number): Pose3 => { const [x, z] = COOK_AT[i], frozen = F >= 1254, T = frozen ? 1254 : F, b = Math.sin(T * 0.33 + i * 1.4), sob = i < 3 ? 0.04 * Math.abs(Math.sin(T * 0.42 + i)) : 0.02 * b, g = i < 4 ? -0.1 * x : -0.12;
  if (i === 4) { /* the one who trusts nobody */
    const p = stance({ at: [X.kitchen + x, z], turn: g, weight: 1, lean: [k1(F, [[0, -0.04], [1238, 0.05, 6], [1286, 0, 5]]), k1(F, [[0, -0.05], [1254, 0.02, 6], [1286, 0.12, 8], [1400, 0.16, 6]])], head: { turn: 0.02, tilt: k1(F, [[0, 0.1], [1238, -0.12, 5], [1264, 0.05, 6], [1318, 0.12, 6], [1392, -0.08, 5], [1412, 0.02, 3]]) }, handR: [0.3, 0.8, 0.5], handL: [-0.3, 0.8, 0.5],
      face: at<Face>(F, [[0, FACE.doubt], [1252, shut(FACE.doubt)], [1254, { ...FACE.doubt, lid: 0.3 }], [1318, FACE.doubt], [1350, { ...FACE.doubt, brows: { ang: 0.1, height: 0.1 } }], [1392, { ...FACE.doubt, lid: 0.32 }], [1411, shut(FACE.awe)], [1413, FACE.awe]]) });
    const L = LOUPE(F), fk = FAKE(F), h = handWorld(p, "R"), k = ramp(F, 1244, 1254) * (1 - ramp(F, 1313, 1318)), r: P3 = [L.p[0] - 0.02, L.p[1] - L.r * 1.75, L.p[2]]; if (F >= 1244) setHand(p, "R", [mix(h.x, r[0], k), mix(h.y, r[1], k), mix(h.z, r[2], k)]);
    const l = handWorld(p, "L"), q = ramp(F, 1264, 1280); if (F >= 1264) setHand(p, "L", [mix(l.x, fk.p[0], q), mix(l.y, fk.p[1] - 0.03, q), mix(l.z, fk.p[2], q)]); return p; }
  const up = i === 0 ? ramp(T, 1133, 1139) : 0, shock = F >= 1415 + i * 2;
  return stance({ at: [X.kitchen + x, z], turn: g, weight: i % 2 ? 1 : -1, hipY: 1.14 - sob, lean: [0.04 * b, 0.04], head: { turn: 0.04, tilt: (frozen ? 0.1 : 0.12) * (i % 2 ? 1 : -1) + 0.05 * b, dy: -sob }, handR: k3(T, [[0, [0.3, 1.0, 0.66]], [1078 + i * 5, [0.06, 0.68, 0.92], 6]]), handL: i === 0 ? [-0.06, 0.66 + 0.34 * up, 0.94 + 0.1 * up] : [-0.12, 0.72, 0.62],
    face: at<Face>(F, [[0, FACE.cry], [1088 + i * 4, i === 1 ? { ...FACE.cry, mouth: "wavy" } : FACE.cry], [1133, i === 0 ? { ...FACE.love, eyes: "arc", mouth: "o", mouthScale: 0.8 } : FACE.cry], [1171, i === 2 ? FACE.love : FACE.happy], [1254, i % 2 ? FACE.awe : FACE.flat], [1290 + i * 3, FACE.fear], [1415 + i * 2, shock ? FACE.awe : FACE.fear]]) }); };

// ------------------------------------------------------------------ 5 · the butcher
const HE_B: [number, number] = [-3.12, 0.3], BUT: [number, number] = [-3.85, -0.76], EAST = Math.PI / 2;
/** where the butcher's hand holds the palate (m) */
export const PALATE_B = (F: number): P3 | null => (F < 593 ? null : [-3.6, kf(F, [[593, [1.04]], [595, [1.6], 8]])[0] + 0.012 * Math.sin(F * 0.4), -0.31]);
const heButcher = (F: number): Pose3 => { const love = F >= 606, g = EAST + 0.2, b = Math.sin(F * 0.24);
  const p = stance({ at: HE_B, turn: g, weight: 1, lean: [0.02, k1(F, [[0, 0.02], [498, -0.12, 6], [606, -0.06, 5]])], head: { turn: EAST, tilt: k1(F, [[0, -0.06], [498, 0.12, 5], [548, -0.1, 6], [606, 0.16, 5]]) + 0.03 * b }, handR: k3(F, [[0, [0.35, 0.5, 0.5]], [496, [0.45, 1.0, 0.75], 6], [528, [0.4, 0.75, 0.6], 6], [606, [0.2, 1.22, 0.6], 5]]), handL: k3(F, [[0, [-0.3, 0.7, 0.6]], [533, [-0.2, 0.9, 0.75], 5], [566, [-0.35, 0.6, 0.55], 6], [606, [-0.2, 1.22, 0.6], 5]]),
    face: at<Face>(F, [[0, FACE.sly], [508, FACE.doubt], [533, { ...FACE.sly, mouth: "smirk" }], [577, FACE.sly], [604, shut(FACE.love)], [606, FACE.love]]) }); void love; return p; };
const butcher = (F: number): Pose3 => { const hold = PALATE_B(F), g = EAST - 0.1, b = Math.sin(F * 0.2);
  const p = stance({ at: BUT, y: m2D(0.16), turn: g, weight: -1, hipY: k1(F, [[0, 1.14], [594, 1.25, 8]]), lean: [0.03, 0], head: { turn: EAST, tilt: k1(F, [[0, 0.04], [533, -0.12, 6], [562, 0.12, 4], [603, -0.1, 5]]) + 0.02 * b }, handR: k3(F, [[0, [0.5, 0.6, 0.5]], [552, [0.75, 1.25, 0.5], 4], [583, [0.5, 0.6, 0.5], 5]]), handL: k3(F, [[0, [-0.3, 0.75, 0.6]], [514, [-0.1, 0.85, 0.8], 5]]),
    face: at<Face>(F, [[0, FACE.flat], [533, { ...FACE.doubt, lid: 0.9 }], [553, FACE.proud], [603, FACE.doubt], [626, { ...FACE.flat, lid: 0.35 }]]) });
  if (hold) setHand(p, "R", [hold[0], hold[1] + 0.02, hold[2]]); else if (F >= 586) { const l = handWorld(p, "R"), k = ramp(F, 586, 593); setHand(p, "R", [mix(l.x, -3.6, k), mix(l.y, 1.06, k), mix(l.z, -0.31, k)]); } return p; };

// ------------------------------------------------------------------ 6-8 · the workshop
const HE_W: [number, number] = [X.shop - 0.6, -0.2], HE_P: [number, number] = [X.shop + 0.97, -0.22];
const POT: P3 = [X.shop + SHOP_W.stove[0], 1.05, SHOP_W.stove[1]], TUB: P3 = [X.shop + SHOP_W.tub[0], 0.43, SHOP_W.tub[1]];
/** the palate in row 6: the place of its upper end, how white it is and how much meat is left */
export const PALATE_W = (F: number): { p: P3; white: number; meat: number; lie: number } | null => { if (F < CUT.soak || F >= CUT.press) return null; const meat = 1 - clamp((F - 727) / 14);
  if (F < 680) { const y = kf(F, [[653, [1.5]], [655, [1.28], 5], [666, [1.46], 5]])[0]; return { p: [POT[0] + 0.07, y, POT[2] + 0.02], white: ramp(F, 663, 668), meat: 1, lie: 0 }; }
  if (F < 690) { const t = clamp((F - 680) / 8); return { p: [mix(POT[0] + 0.07, TUB[0], t), mix(1.46, 0.46, t) + 1.5 * t * (1 - t), mix(POT[2] + 0.02, TUB[2], t) + 0.75 * Math.sin(Math.PI * Math.min(1, t * 1.15))], white: 1, meat: 1, lie: t }; }
  if (F < 717) return { p: [TUB[0] - 0.18, 0.47 + 0.015 * Math.sin(F / 5), TUB[2]], white: 1, meat: 1, lie: 1 };
  const k = ramp(F, 717, 724); return { p: [mix(TUB[0] - 0.18, X.shop - 0.2, k), mix(0.47, 1.45, k), mix(TUB[2], 0.08, k)], white: 1, meat, lie: 1 - k }; };
export const KNIFE_W = (F: number): P3 => { const t = clamp((F - 726) / 15), s = F >= 726 ? ((F - 726) % 8) / 8 : 0; return [X.shop - 0.36, mix(1.32, 1.1, F < 726 ? 0 : (t * 0.6 + s * 0.4)), 0.14]; };
/** the bar of the press: hits at 802 and 833, then madly */
export const barAng = (F: number) => { const U = PRESS.up, D = PRESS.down; if (F < 802) return kf(F, [[751, [0.28]], [782, [U], 8]])[0] + (F > 790 && F < 800 ? 0.03 * Math.sin(F * 2) : 0); if (F < 833) return F < 804 ? mix(U, D, (F - 801) / 3) : kf(F, [[804, [D]], [812, [U], 10]])[0]; if (F < 856) return F < 835 ? mix(U, D, (F - 832) / 3) : kf(F, [[835, [D]], [843, [U], 8]])[0]; const q = ((F - 856) % 7) / 7; return mix(U, D, q < 0.4 ? q / 0.4 : (1 - q) / 0.6); };
export const barEnd = (F: number): P3 => { const a = barAng(F); return [X.shop + SHOP_W.press[0] + PRESS.pivot[0] - PRESS.arm * Math.cos(a), SHOP_W.top + PRESS.pivot[1] + PRESS.arm * Math.sin(a), SHOP_W.press[1]]; };
/** the sea of combs: frames since it started, how full, how rough */
export const SEA = (F: number) => ({ t: F - 856, fill: ramp(F, 858, 892), amp: 0.1 * ramp(F, 868, 886) });
export const TUB_F = (F: number): { p: P3; rz: number } => { const s = SEA(F), up = ramp(F, 889, 897); return { p: [X.shop + 0.1, mix(-0.75, heapAt(0.1, 0.3) * s.fill - 0.34, up) + 0.05 * Math.sin(F * 0.22) * up, 0.3], rz: 0.07 * Math.sin(F * 0.17) * up }; };
const heShop = (F: number): Pose3 => { const b = Math.sin(F * 0.22);
  if (F < CUT.press) { const sleep = F >= 692 && F < 715, p = stance({ at: HE_W, turn: -0.08, weight: 1, lean: [k1(F, [[0, -0.26], [682, 0.06, 5], [690, 0.18, 8], [715, -0.02, 5]]), k1(F, [[0, 0.04], [690, 0.1, 8], [715, 0.02, 5]])], head: { turn: 0.02, tilt: k1(F, [[0, 0.1], [676, -0.08, 5], [690, -0.32, 8], [715, 0.06, 4], [727, -0.1, 5]]) + (sleep ? 0.03 * Math.sin(F / 5) : 0), dy: sleep ? -0.06 : 0 },
      handR: k3(F, [[0, [0.3, 0.9, 0.6]], [684, [0.4, 0.5, 0.45], 6], [690, [0.2, 0.75, 0.6], 6]]), handL: k3(F, [[0, [-0.35, 0.55, 0.45]], [690, [-0.36, 1.2, 0.62], 7]]), face: at<Face>(F, [[0, { ...FACE.sly, mouth: "smirk" }], [664, FACE.happy], [680, FACE.sly], [688, { ...FACE.flat, lid: 0.3 }], [692, FACE.sleep], [714, shut(FACE.awe)], [716, FACE.awe], [722, { ...FACE.flat, eyes: "moon", lid: 0.6, brows: { ang: -0.2, height: 0.02 } }], [734, FACE.sly]]) });
    const P = PALATE_W(F)!; if (F < 688) { const k = 1 - ramp(F, 680, 687), r = handWorld(p, "R"), q = F < 680 ? P.p : [POT[0] + 0.07, 1.46, POT[2] + 0.02]; setHand(p, "R", [mix(r.x, q[0], k), mix(r.y, q[1] + 0.02, k), mix(r.z, q[2], k)]); } if (F >= 715) { const l = handWorld(p, "L"), u = ramp(F, 715, 722); setHand(p, "L", [mix(l.x, P.p[0], u), mix(l.y, P.p[1] + 0.02, u), mix(l.z, P.p[2], u)]); } if (F >= 720) { const k = ramp(F, 720, 726), r = handWorld(p, "R"), kn = KNIFE_W(F); setHand(p, "R", [mix(r.x, kn[0] - 0.02, k), mix(r.y, kn[1], k), mix(r.z, kn[2], k)]); } return p; }
  if (F >= 889) { const t = TUB_F(F), up = k1(F, [[0, 0], [898, 1, 5]]), w = 0.12 * Math.sin(F * 0.5) * up; /* the wise man in his bath */
    return stance({ at: [t.p[0], t.p[2]], y: m2D(t.p[1] + 0.12), turn: 0, weight: -1, hipY: mix(0.85, 1.14, up) + 0.04 * Math.abs(Math.sin(F * 0.33)), lean: [-t.rz, 0], head: { turn: 0, tilt: 0.1 * Math.sin(F * 0.25) }, handR: [0.78, mix(0.9, 1.66, up) + w, 0.55], handL: [-0.78, mix(0.9, 1.66, up) - w, 0.55], elbowR: [-1, -0.5, 0], elbowL: [1, -0.5, 0], face: speak(F, EUREKA, F < 900 ? shut(FACE.wild) : at<Face>(F, [[900, FACE.wild], [926, FACE.laugh], [938, FACE.wild]])) }); }
  const e = barEnd(F), hang = F < 800 ? ramp(F, 782, 790) : 0, down = 1 - clamp((barAng(F) - PRESS.down) / (PRESS.up - PRESS.down)), mad = F >= 856, sink = ramp(F, 874, 888);
  const p = stance({ at: HE_P, y: m2D(Math.max(0, e[1] - 1.42)) * (1 - ramp(F, 870, 876)) - 2.6 * sink, turn: 0.35, weight: 1, hipY: 1.14 + 0.08 * hang - 0.18 * down, lean: [0.1 + 0.08 * down, 0.02 + 0.1 * down], head: { turn: 0.1, tilt: 0.12 * (down - 0.5) + (mad ? 0.06 * b : 0) }, handR: [0.3, 0.9, 0.6], handL: [-0.3, 0.9, 0.6], face: mad ? at<Face>(F, [[856, FACE.awe], [866, FACE.wild]]) : at<Face>(F, [[751, { ...FACE.flat, lid: 0.62, brows: { ang: -0.25, height: 0.02 } }], [784, FACE.effort], [804, FACE.awe], [814, FACE.sly], [828, FACE.effort], [835, FACE.love], [849, FACE.laugh]]) });
  if (F < 782) { const k = 1 - ramp(F, 763, 771), d = DIE(F), l = handWorld(p, "L"); setHand(p, "L", [mix(l.x, d[0] - 0.1, k), mix(l.y, d[1] + 0.03, k), mix(l.z, d[2] + 0.05, k)]); setHand(p, "R", e); if (k < 1) { const q = handWorld(p, "L"); setHand(p, "L", [mix(e[0] + 0.07, q.x, k), mix(e[1], q.y, k), mix(e[2], q.z, k)]); } }
  else if (F < 870) { setHand(p, "R", [e[0] - 0.02, e[1] + 0.03, e[2] + 0.05]); setHand(p, "L", [e[0] + 0.09, e[1] + 0.0, e[2] + 0.05]); }
  else { const k = ramp(F, 870, 878), w = 0.2 * Math.sin(F * 0.7) * k, a: V3 = [m2D(e[0] - 0.02), m2D(e[1] + 0.03), m2D(e[2] + 0.05)], mx = (u: V3, v: V3) => u.map((q, i) => mix(q, v[i], k)) as V3; p.handR = mx(a, local(p.hips, 0.35, 0.75, 1.45 + w, 0.55)); p.handL = mx([a[0] + 0.2, a[1], a[2]], local(p.hips, 0.35, -0.75, 1.45 - w, 0.55)); }
  return p; };
/** the mould on its way into the press (m) */
export const DIE = (F: number): P3 => { const k = ramp(F, 757, 774), base: P3 = [X.shop + SHOP_W.press[0] - 0.02, SHOP_W.top + 0.2, SHOP_W.press[1] + 0.12]; return [mix(base[0] - 0.42, base[0], k), mix(base[1] + 0.24, base[1], k), mix(base[2] + 0.16, base[2], k)]; };
/** the first two combs: from the press to the front of the table */
export const POPS = (F: number): { p: P3; r: P3; s: number }[] => [[804, -0.36], [835, 0.1]].flatMap(([f, dx]) => { if (F < f || F >= 872) return []; const t = clamp((F - f) / 13), a: P3 = [X.shop + SHOP_W.press[0], SHOP_W.top + 0.28, 0.0], b: P3 = [X.shop + SHOP_W.press[0] + dx, SHOP_W.top + 0.01, 0.0]; return [{ p: [mix(a[0], b[0], t), mix(a[1], b[1], t) + 1.7 * t * (1 - t), mix(a[2], b[2], t)] as P3, r: [0.0, 0, (1 - t) * Math.PI * 4] as P3, s: 0.26 }]; });

// ------------------------------------------------------------------ 9 · the price of a dozen
const PAS: [number, number] = [-0.44, 0.86], LAD: [number, number] = [1.66, 0.52];
/** the slate: where his hand holds it and which face it shows (0 = 15, π = 20) */
export const SLATE = (F: number): { p: P3; ry: number } => { const k = ramp(F, 1015, 1025); return { p: [mix(1.1, 0.22, k), mix(1.33, 1.2, k) - 0.14 * Math.sin(Math.PI * k), 0.72], ry: Math.PI * ramp(F, 1017, 1025) }; };
/** copper coins: three fives from the pastry cook, four fives from the lady */
export const COINS = (F: number): { p: P3; r: P3 }[] => { const out: { p: P3; r: P3 }[] = [], one = (lands: number[], from: P3, to: P3, end: number) => { if (F < lands[0] - 10 || F >= end) return; lands.forEach((l, i) => { const t = (F - (l - 9)) / 9; if (t < 0) return; const q = Math.min(1, t), y = to[1] + 0.03 + 0.021 * i; out.push({ p: [mix(from[0], to[0], q), mix(from[1], y, q) + 0.9 * q * (1 - q), mix(from[2], to[2], q)], r: [q < 1 ? q * 9 : -Math.PI / 2 + 0.25, 0, 0] }); }); };
  one([986, 993, 1000], [-0.12, 1.12, 1.1], [0.28, 1.1, 0.86], 1017); one([1036, 1042, 1048, 1054], [1.3, 1.12, 0.94], [1.04, 1.1, 0.86], 1061); return out; };
const heSale = (F: number): Pose3 => { const lady = F >= 1019, b = Math.sin(F * 0.25), p = stance({ at: HE_AT, turn: 0.0, weight: -1, lean: [k1(F, [[0, -0.05], [1018, 0.06, 6], [1052, -0.06, 4]]), 0.02], head: { turn: 0.02, tilt: k1(F, [[0, 0.1], [1018, -0.1, 6], [1052, 0.12, 4]]) + 0.03 * b }, handR: [0.3, 0.7, 0.6], handL: [-0.3, 0.7, 0.6],
    face: at<Face>(F, [[0, FACE.sly], [985, { ...FACE.sly, mouth: "smirk" }], [1004, FACE.happy], [1020, shut(FACE.sly)], [1022, { ...FACE.sly, mouth: "smirk" }], [1049, FACE.sly], [1055, FACE.guilty]]) });
  const s = SLATE(F), sw = ramp(F, 1017, 1023), coinR: P3 = [0.28, 1.09, 0.86], coinL: P3 = [1.04, 1.09, 0.86]; /* slate in the left hand first, then in the right one */
  setHand(p, "L", [mix(s.p[0], coinL[0], sw), mix(s.p[1], coinL[1], sw), mix(s.p[2], coinL[2], sw)]); setHand(p, "R", [mix(coinR[0], s.p[0], sw), mix(coinR[1], s.p[1], sw), mix(coinR[2], s.p[2], sw)]); void lady; return p; };
const pastry = (F: number): Pose3 => { const b = Math.sin(F * 0.3); return stance({ at: PAS, turn: 0.35, weight: -1, hipY: 1.14 + 0.04 * Math.abs(b), lean: [0.05, 0.03], head: { turn: 0.15, tilt: 0.08 * b - 0.06 }, handR: [0.32, 0.95, 0.6], handL: k3(F, [[0, [-0.35, 0.8, 0.6]], [975, [-0.45, 1.0, 0.75], 4], [1004, [-0.3, 1.0, 0.65], 5]]), face: at<Face>(F, [[0, FACE.happy], [977, FACE.love], [1003, FACE.laugh]]) }); };
const lady = (F: number): Pose3 => { const tap = F < 1036 ? 0 : 0.5 + 0.5 * Math.sin(F * 1.1); return stance({ at: LAD, turn: -0.3, weight: 1, lean: [k1(F, [[0, 0.04], [1030, -0.05, 5], [1054, -0.1, 4]]), 0.02], head: { turn: -0.12, tilt: k1(F, [[0, -0.08], [1030, 0.1, 5], [1052, -0.12, 3]]) }, handR: k3(F, [[0, [0.35, 0.7, 0.6]], [1027, [0.45, 1.0, 0.75], 4], [1055, [0.5, 1.15, 0.7], 4]]), handL: [-0.42, 0.45 + 0.04 * tap, 0.4], elbowL: dl(-0.3, -1, -0.1, -0.2), face: at<Face>(F, [[0, FACE.flat], [1026, shut(FACE.awe)], [1028, FACE.awe], [1040, FACE.doubt], [1050, FACE.angry]]) }); };

// ------------------------------------------------------------------ 13 · ashamed?
const hePro = (F: number): Pose3 => { const hide = 1 - ramp(F, 1446, 1451), b = Math.sin(F * 0.22), show = ramp(F, 1482, 1490) * (1 - ramp(F, 1538, 1543)), gen = ramp(F, 1541, 1546);
  return stance({ at: STAND.at, y: m2D(STAND.h + 0.015), turn: 0, weight: -1, hipY: 1.14 + 0.04 * gen, lean: [0.0, -0.06 * gen + 0.06 * hide], head: { turn: 0, tilt: mix(k1(F, [[1429, 0.0], [1446, 0.1, 4], [1477, -0.1, 5], [1495, 0.1, 5], [1520, -0.08, 5], [1541, 0.0, 4]]), 0, hide * 0.5) + 0.03 * b, dy: -0.05 * hide },
    handR: hide > 0.01 ? [mix(0.45, 0.2, hide), mix(0.5, 1.2, hide), mix(0.4, 1.0, hide)] : k3(F, [[1446, [0.45, 0.5, 0.4]], [1499, [0.98, 1.0, 0.35], 5], [1517, [0.45, 0.6, 0.45], 5], [1541, [0.2, 0.95, 0.5], 4]]), handL: hide > 0.01 ? [mix(-0.45, -0.2, hide), mix(0.5, 1.2, hide), mix(0.4, 1.0, hide)] : [mix(mix(-0.45, -0.72, show), -0.2, gen), mix(mix(0.5, 1.42 + 0.04 * b, show), 0.95, gen), 0.5],
    elbowR: gen > 0.5 ? dl(0, 1, 0.1, -0.1) : undefined, elbowL: gen > 0.5 ? dl(0, -1, 0.1, -0.1) : undefined, face: at<Face>(F, [[1429, FACE.guilty], [1445, shut(FACE.sly)], [1447, FACE.sly], [1477, { ...FACE.sly, mouth: "smirk" }], [1495, FACE.happy], [1520, FACE.sly], [1541, FACE.proud], [1556, { ...FACE.proud, mouth: "teeth" }]]) }); };
/** height of the comb over his hand: falls from the sky at 1496, goes up again at 1541 */
export const PRO_COMB = (F: number): number | null => (F < 1481 || F >= 1560 ? null : F < 1496 ? 2.6 * (1 - ((F - 1481) / 15) ** 2) : F < 1541 ? 0 : 3.4 * ((F - 1541) / 19) * (1.6 - 0.6 * ((F - 1541) / 19)));
const judge = (F: number, k: number): Pose3 => { const [i, x, z] = [[0, -0.17, 0.6], [4, 1.28, 0.5], [2, 1.8, 0.2]][k], g = -0.35 * Math.sign(x - 0.5), t = 1448 + k * 2, d = F >= 1541 + k * 3, s = F < t ? 0.1 * Math.sin(F * 1.1 + k) : 0; void i;
  return stance({ at: [x, z], turn: g, weight: k % 2 ? 1 : -1, lean: [F < t ? -0.05 * Math.sign(x - 0.5) : 0.05 * Math.sign(x - 0.5), F < t ? 0.08 : -0.05], head: { turn: g * 0.4, tilt: -0.12 * Math.sign(x - 0.5) + (F < t ? s * 0.4 : 0) }, handR: F < t ? [0.5, 1.2 + s, 0.65] : k3(F, [[t, [0.5, 1.2, 0.65]], [t + 1, [0.34, 0.5, 0.45], 6]]), handL: [-0.36, 0.5, 0.45],
    face: at<Face>(F, [[0, FACE.angry], [t, FACE.awe], [1480 + k * 4, FACE.doubt], [1541 + k * 3, d ? FACE.awe : FACE.doubt]]) }); };

// ------------------------------------------------------------------ 15-16 · the pedestal and the statue
const heSad = (F: number): Pose3 => { const b = Math.sin(F * 0.12); return stance({ at: [1.72, 0.82], turn: 0.28, weight: -1, hipY: 1.1, lean: [k1(F, [[0, 0], [1706, 0.04, 8]]), 0.08], head: { turn: k1(F, [[0, 0.05], [1706, 0.35, 8]]), tilt: k1(F, [[0, 0.14], [1702, -0.05, 6], [1742, -0.2, 6]]) + 0.02 * b, dy: -0.04 }, handR: k3(F, [[0, [0.3, 0.45, 0.4]], [1682, [0.12, 1.12, 0.62], 6], [1712, [0.3, 0.4, 0.4], 8]]), handL: k3(F, [[0, [-0.3, 0.42, 0.4]], [1717, [-0.75, 0.75, 0.55], 7], [1745, [-0.3, 0.4, 0.4], 6]]), face: at<Face>(F, [[0, FACE.sad], [1712, { ...FACE.sad, lid: 0.95 }], [1742, shut(FACE.sad)], [1744, { ...FACE.flat, lid: 0.35, brows: { ang: 0.3, height: 0.02 } }]]) }); };
export const jelly = (F: number) => { const hit = [1786, 1808, 1816, 1824].reduce((s, f) => s + (F >= f ? Math.exp(-(F - f) / 9) * Math.sin((F - f) * 0.95) : 0), 0); return 0.02 * Math.sin(F * 0.5) + 0.1 * hit; };
const statue = (F: number): Pose3 => { const p = hePose(0), j = jelly(F) * (F >= 1807 ? 1.5 : 1), dx = m2D(PED[0]) - m2D(HE_AT[0]), dz = m2D(PED[1]) - m2D(HE_AT[1]), y = m2D(PED_TOP), mv = (v: V3, k = 0): V3 => [v[0] + dx + k * j, v[1] + y, v[2] + dz];
  return { ...p, hips: mv(p.hips, 0.6), lean: [p.lean![0] + j * 0.9, 0.02], head: { ...p.head, tilt: p.head!.tilt! - j * 1.2, dx: j * 0.8 }, handR: mv(p.handR, 1.6), handL: mv([p.handL[0] - 0.3, p.handL[1] - 0.45, p.handL[2] + 0.25], 2.6), footR: { ...p.footR, p: mv(p.footR.p) }, footL: { ...p.footL, p: mv(p.footL.p) }, face: { ...FACE.sly, mouth: "smirk" } }; };
const hePresent = (F: number): Pose3 => hePose(loopT(F));

/** frame 9000 = the thumbnail: the giant comb by his face */
export const THUMB = 9000;
const heThumb = (): Pose3 => stance({ at: [0.5, 0.42], turn: 0.1, weight: -1, lean: [0.06, 0], head: { turn: 0.05, tilt: 0.1 }, handR: [-0.3, 0.75, 0.75], handL: [-0.92, 0.86, 0.55], elbowR: dl(0.1, 1, -0.5, 0.1), face: { ...FACE.sly, eyes: "moon", mouth: "teeth", mouthScale: 1.45 } });
export const actorsAt = (F: number): On[] => {
  if (F === THUMB) return [A(HE, heThumb())];
  if (F < CUT.mock) return [A(HE, heHook(F)), A(CAP, mocker(CAP, 0, F, { handR: [1.0, 1.05, 0.5], handL: [-0.25, 0.5, 0.4] })), A(COIF, mocker(COIF, 1, F, { handR: [0.2, 1.02, 0.5], handL: [-0.6, 0.35, 0.3] })), A(STRAW, mocker(STRAW, 2, F, {}))];
  if (F < CUT.dine) { const wild = F >= 183; return [A(CAP, capPose(F)), A(COIF, mocker(COIF, 1, F, { at: [2.02, -3.35], handR: [0.14, 1.12, 0.6], handL: [-0.3, 0.5, 0.45], lean: [0, mix(0.05, 0.24 * Math.abs(Math.sin(F * 0.3)), ramp(F, 180, 188))] }, undefined, 0.34), F >= 186 && F < 200 ? { up: 0.2 } : undefined), A(STRAW, mocker(STRAW, 2, F, { at: [1.3, -4.3], handR: [0.5, 0.4, 0.4], handL: [-0.5, 1.0, 0.6], face: F < 150 ? FACE.happy : FACE.laugh }, undefined, 0.31))]; }
  if (F < CUT.rooster) return DINERS.map((d, i) => A(d, diner(F, i), F >= 291 && F < 303 && d.hat ? { up: 0.45 * Math.sin((Math.PI * (F - 291)) / 12), tilt: 0.15 * (i % 2 ? 1 : -1) } : undefined));
  if (F < CUT.butcher) return COOKS.map((c, i) => A(c, cookOne(F, i)));
  if (F < CUT.soak) return [A(HE, heButcher(F)), A(BUTCHER, butcher(F))];
  if (F < CUT.sale) return [A(HE, heShop(F))];
  if (F < CUT.cooks) return [A(HE, heSale(F)), A(PASTRY, pastry(F)), A(LADY, lady(F))];
  if (F < CUT.proud) return COOKS.map((c, i) => A(c, cookTwo(F, i), F >= 1413 + i * 2 && F < 1428 ? { up: 0.3 * Math.sin((Math.PI * clamp((F - 1413 - i * 2) / 10))) } : undefined));
  if (F < CUT.sad) return [A(HE, hePro(F)), A(COOKS[0], judge(F, 0)), A(COOKS[4], judge(F, 1)), A(COOKS[2], judge(F, 2))];
  if (F < CUT.statue) return [A(HE, heSad(F))];
  return [A(HE, hePresent(F)), ...(F >= 1784 ? [A(STATUE, statue(F))] : []), A(CAP, mocker(CAP, 0, loopT(F), { handR: [1.0, 1.05, 0.5], handL: [-0.25, 0.5, 0.4] })), A(COIF, mocker(COIF, 1, loopT(F), { handR: [0.2, 1.02, 0.5], handL: [-0.6, 0.35, 0.3] })), A(STRAW, mocker(STRAW, 2, loopT(F), {}))]; };

// ------------------------------------------------------------------ the roosters
export const roostersAt = (F: number): (RoosterState | undefined)[] => {
  if (F >= CUT.rooster && F < CUT.butcher) { const cover = ramp(F, 432, 437), j = F >= 437 ? 0.008 * (F % 2 ? 1 : -1) : 0; return [{ pos: [ROOSTER_K.one[0] + j, ROOSTER_K.one[1], ROOSTER_K.one[2]], h: 0.66, turn: k1(F, [[0, -0.95], [404, -0.6, 6], [432, -0.95, 5]]), head: k1(F, [[0, 0.2], [400, 1.2, 4], [412, 0.3, 4], [430, 0.5, 4], [443, 1.2, 3], [452, 0.1, 3], [462, 1.1, 3]]), look: at<[number, number]>(F, [[0, [0, 0]], [400, [0.8, 0.3]], [412, [-0.3, 0.9]], [442, [0.9, 0]], [452, [-0.9, 0]], [462, [0.9, 0]]]), eye: F >= 412 ? 1.3 : 1.1, lid: F >= 418 && F < 421 ? 1 : 0, beak: F >= 432 && F < 446 ? 1 : 0.05, cover, flap: 0, squash: 1 - 0.1 * cover * ramp(F, 440, 448), crane: 0.3 * (1 - cover) }]; }
  if (F >= CUT.cooks && F < CUT.proud) { /* the only real comb in the kitchen: shows one side, then the other */ const t = k1(F, [[0, 0.9], [1320, 0.95, 5], [1361, -1.15, 12], [1388, -0.6, 8]]); return [{ pos: ROOSTER_K.two, h: 0.62, turn: t * 0.75, head: t * 0.28, look: at<[number, number]>(F, [[0, [0, 0]], [1240, [0.9, 0.4]], [1318, [0, 0.8]], [1366, [0, 0.8]], [1392, [0.9, 0.2]]]), lid: F % 61 < 3 ? 1 : 0.1, eye: F >= 1411 ? 1.35 : 1.1, beak: F >= 1411 ? 0.9 : 0.04, crane: ramp(F, 1316, 1322) }]; }
  if (F >= CUT.proud && F < CUT.sad) return [[-2.06, 1.02, 0.62, 1641], [-1.52, 1.2, 0.7, 1625], [-1.0, 1.02, 0.62, 1651]].map(([x, z, h, ko], i) => { const see = F >= 1594 + i * 3, f = clamp((F - ko) / 8) ** 2, stiff = F >= ko - 10, bob = see ? 0 : 0.1 * Math.max(0, Math.sin(F / 4 + i * 2)); return { pos: [x, 0, z] as P3, h, turn: mix([0.75, -0.7, -0.85][i], [1.15, -1.2, -1.15][i], ramp(F, ko - 8, ko + 2)), head: see ? [-0.35, 0.2, 0.35][i] : 0.35 * Math.sin(Math.floor(F / 13) + i * 2), look: see ? [0, 0.9] as [number, number] : [0, 0] as [number, number], lid: !see && (F + i * 9) % 40 < 3 ? 1 : see && !stiff ? 0 : 0, eye: see ? 1.45 : 1.05, beak: stiff ? 0.2 : see ? 1 : 0.05, fall: f, crane: see ? 0.8 : bob * 3, comb: 0, squash: stiff && f < 1 ? 1.05 : 1, flap: f > 0 && f < 1 ? 0.5 : 0 }; });
  return []; };
export const blinks = blinkAt;
void BLOCK;

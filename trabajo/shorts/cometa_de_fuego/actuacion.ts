// Cometa de fuego · THE ACTING: who is on screen, where, in what pose, holding what, and the state of every prop and effect.
// A pure function of the frame. Positions are world metres; poses are in the actor's own D units round its `at`.
// RULES R1: every actor carries `floor`, the real surface under its feet (floorY), so the film lays its shadow there.
// Walks: steps of ≤ 0.48 m (the kit's leg is 0.65 m); a hand aimed at a world point is pulled back to the arm's reach.
import { type Pose3, type V3, type Face } from "../../kit/character/skeleton";
import { mix, blinkAt, stepWalk, talk, STEP_F, type Word, type StepPlan } from "../../kit/character/motion";
import type { Style3 } from "../../kit/character/build";
import { stance, dl } from "./cuerpo";
import { GENERAL, REINA, JEFE, GUARDIAS, REBELDES, CRIADOS, DAMA, MENSAJEROS, ALDEANOS, type Who } from "./reparto";
import { view, F0POS, C9101, C9102, S0 } from "./camara";
import { filmF, on, path } from "./pistas";
import { THUMB, D_SCALE, N, GENERAL_SPOT, QUEEN_SPOT, CHIEF_ROCK, CRATER, roadZ, floorY, groundY } from "./layout";
import { ROCK_TOP } from "./mundo";
import WORDS from "./words_es.json";

export type PoleKind = "torch" | "spear" | "flag" | "rebel" | "pennant" | "sword";
/** a stick-like prop from a (its foot) to b (its tip) */
export type Pole = { key: string; kind: PoleKind; a: V3; b: V3 };
export type Actor = { key: string; who: Who; at: V3; floor: number; pose: Pose3; S: number; style?: Partial<Style3> };
export type St = {
  kite: { show: boolean; pos: V3; yaw: number; upright: boolean; burn: number; dummy: boolean; star: number; wink: number };
  reel: { show: boolean; pos: V3; axis: V3; spin: number }; line: boolean;
  lying: boolean; straw: { show: boolean; pos: V3; rot: number };
  jar: { show: boolean; pos: V3; tilt: number; yaw: number }; oil: number;
  poles: Pole[];
  meteor: { show: boolean; pos: V3; prev: V3 }; impact: number; crater: boolean; craterGlow: number;
  glowFar: number; starFar: number; tent: number; snowfall: number; doors: number;
  horse: { show: boolean; pos: V3; dir: 1 | -1; fade: number; bob: number }; rein: V3 | null;
  censer: boolean; incense: number; wrap: { at: V3; S: number; k: number } | null;
};
export type Cast = { actors: Actor[]; st: St };

// ---------- small tools ----------
type P3 = V3;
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
/** a floor mark seen from a camera: `side` m to the image right of the look line, `depth` m in front of the lens */
export const relC = (cam: number[], side: number, depth: number): [number, number] => { const dx = cam[3] - cam[0], dz = cam[5] - cam[2], l = Math.hypot(dx, dz), fx = dx / l, fz = dz / l;
  return [cam[0] + fx * depth - fz * side, cam[2] + fz * depth + fx * side]; };
/** the marks of the set stills (fija.ts `rel`): `side` m to the image right of the focus, `front` m towards the lens */
const relF = (pos: number[], focus: number[], side: number, front: number): [number, number] => { const cx = pos[0] - focus[0], cz = pos[2] - focus[1], l = Math.hypot(cx, cz), x = cx / l, z = cz / l;
  return [focus[0] + z * side + x * front, focus[1] - x * side + z * front]; };

// ---------- faces ----------
const SLY: Face = { eyes: "moon", lid: 0.36, mouth: "smirk", mouthTilt: 0.22, brows: { ang: -0.06, height: 0.05 }, eyesY: 0 };
const CALM: Face = { eyes: "moon", lid: 0.45, mouth: "smile", brows: { ang: -0.04, height: 0.03 }, eyesY: 0 };
const LAUGH: Face = { eyes: "arc", mouth: "laugh", mouthOpen: 0.9, brows: { ang: 0.2, height: 0.06 }, eyesY: 0.02 };
const AWE: Face = { eyes: "O", mouth: "o", mouthOpen: 0.5, brows: { ang: 0.2, height: 0.08 }, eyesY: -0.05 };
const SHOCK: Face = { eyes: "O", mouth: "o", mouthOpen: 0.9, brows: { ang: 0.28, height: 0.12 }, eyesY: 0 };
const SCARED: Face = { eyes: "O", mouth: "wavy", mouthOpen: 0.6, brows: { ang: 0.38, height: 0.14 }, eyesY: 0.02 };
const SAD: Face = { eyes: "moon", lid: 0.6, mouth: "wavy", mouthOpen: 0.1, brows: { ang: 0.34, height: 0.04 }, eyesY: 0.08 };
const DOUBT: Face = { eyes: "moon", lid: 0.5, mouth: "line", mouthTilt: -0.2, brows: { ang: 0.3, height: 0.09 }, eyesY: 0.05 };
const HAPPY: Face = { eyes: "arc", mouth: "smile", brows: { ang: 0.12, height: 0.05 }, eyesY: 0.02 };
const FIERCE: Face = { eyes: "moon", lid: 0.3, mouth: "teeth", brows: { ang: -0.3, height: 0 }, eyesY: 0 };
const SNEER: Face = { eyes: "moon", lid: 0.45, mouth: "smirk", mouthTilt: -0.3, brows: { ang: -0.32, height: 0.02 }, eyesY: 0 };
const PUZZLED: Face = { eyes: "O", eyesY: -0.09, mouth: "wavy", brows: { ang: 0.26, height: 0.08 } };
const SOLEMN: Face = { eyes: "moon", lid: 0.55, mouth: "line", brows: { ang: -0.1, height: 0.02 }, eyesY: -0.04 };
const PRAY: Face = { eyes: "line", mouth: "line", brows: { ang: 0.18, height: 0.05 }, eyesY: 0.02 };
const DIZZY: Face = { eyes: "ring", mouth: "o", mouthOpen: 0.7, brows: { ang: 0.3, height: 0.1 }, eyesY: 0 };
const SHOUT: Face = { eyes: "O", mouth: "laugh", mouthOpen: 1, brows: { ang: 0.1, height: 0.1 }, eyesY: 0 };
const WATCH: Face = { eyes: "O", mouth: "line", eyesY: -0.04 };
const PALE = "#dfe7f4";
const mixHex = (a: string, b: string, t: number) => { const p = (s: string) => [1, 3, 5].map((i) => parseInt(s.slice(i, i + 2), 16)), A = p(a), B = p(b);
  return "#" + A.map((v, i) => Math.round(mix(v, B[i], t)).toString(16).padStart(2, "0")).join(""); };

// ---------- bodies ----------
const sizeS = (who: Who) => D_SCALE * (who.style.size ?? 1);
const toL = (at: P3, S: number, p: P3): P3 => [(p[0] - at[0]) / S, (p[1] - at[1]) / S, (p[2] - at[2]) / S];
const drift = (h: V3, f: number, key: string, k: number): V3 => [h[0] + 0.6 * idle(f, key, k + 2), h[1] + idle(f, key, k), h[2]];
type SO = { off?: number; turn?: number; face?: Face; look?: number; tilt?: number; weight?: 1 | -1; lean?: [number, number]; drop?: number;
  hR?: V3; hL?: V3; hRW?: P3; hLW?: P3; kR?: number; kL?: number; eR?: V3; eL?: V3; style?: Partial<Style3>; y?: number };
function stand(key: string, who: Who, x: number, z: number, f: number, cam: P3, o: SO = {}): Actor {
  const y = o.y ?? floorY(x, z), at: P3 = [x, y, z], S = sizeS(who), az = Math.atan2(cam[0] - x, cam[2] - z), turn = o.turn ?? az + (o.off ?? 0), b = breathe(f, key);
  const pose = stance({ at: [0, 0], turn, weight: o.weight ?? (hash(key) % 2 ? 1 : -1), open: 0.05, lean: o.lean, drop: (o.drop ?? 0) + b * 0.4,
    head: { turn: az + (o.look ?? 0.08), tilt: o.tilt ?? 0.03 }, handR: drift(o.hR ?? [0.72, 0.3 + b, 0.25], f, key, 0), handL: drift(o.hL ?? [-0.72, 0.3 + b, 0.25], f, key, 1), elbowR: o.eR, elbowL: o.eL, face: live(o.face ?? who.face, f, key) });
  const a: Actor = { key, who, at, floor: y, pose, S, style: o.style };
  if (o.hRW) pose.handR = lerp3(pose.handR, toL(at, S, reach(a, 1, o.hRW)), o.kR ?? 1);
  if (o.hLW) pose.handL = lerp3(pose.handL, toL(at, S, reach(a, -1, o.hLW)), o.kL ?? 1);
  return a;
}
type WO = { face?: Face; hR?: V3; hL?: V3; look?: number; swing?: number; lean?: [number, number]; speed?: number; style?: Partial<Style3> };
/** walking (or running, speed > 1: faster cadence) a step plan in world metres on the real floor */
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
/** after a walk: the body keeps the walk's turn and eases back to face the lens over 12 f (no pop when the walk ends) */
const settle = (f: number, pl: StepPlan, speed: number, cam: P3, x: number, z: number, off = 0) => { const az = Math.atan2(cam[0] - x, cam[2] - z), d = doneAt(pl, speed);
  return mix(az + wrap(pl.heading - az) * 0.55, az + off, on(f, d, d + 12)); };
/** the frame a plan walked at `speed` is done */
export const doneAt = (pl: StepPlan, speed = 1) => pl.f0 + (pl.steps * STEP_F) / speed;
/** a body point (right, up, front in D from the hem) of an actor, in world metres */
const bodyW = (a: Actor, r: number, u: number, fr: number): P3 => { const p = add(a.pose.hips, dl(a.pose.turn, r, u, fr)); return [a.at[0] + p[0] * a.S, a.at[1] + p[1] * a.S, a.at[2] + p[2] * a.S]; };
/** a world target pulled back to the arm's reach (1.08 D from the shoulder) */
function reach(a: Actor, side: 1 | -1, t: P3): P3 { const sh = bodyW(a, side * 0.235, 0.97, 0), d = sub(t, sh), l = len(d), m = 1.08 * a.S; return l <= m ? t : add(sh, scl(d, m / l)); }
const handW = (a: Actor, side: "R" | "L"): P3 => { const h = side === "R" ? a.pose.handR : a.pose.handL; return [a.at[0] + h[0] * a.S, a.at[1] + h[1] * a.S, a.at[2] + h[2] * a.S]; };
const hipsW = (a: Actor): P3 => [a.at[0] + a.pose.hips[0] * a.S, a.at[1] + a.pose.hips[1] * a.S, a.at[2] + a.pose.hips[2] * a.S];
/** a hand moved to a world point (pulled back to reach) */
const grip = (a: Actor, side: 1 | -1, t: P3) => { const l = toL(a.at, a.S, reach(a, side, t)); if (side > 0) a.pose.handR = l; else a.pose.handL = l; };
const pole = (key: string, kind: PoleKind, hand: P3, dir: P3, below: number, above: number): Pole => { const d = scl(dir, 1 / len(dir));
  return { key, kind, a: sub(hand, scl(d, below)), b: add(hand, scl(d, above)) }; };

// ---------- crowds (R14: an army is an army) ----------
/** the queen's field army: red coats and bronze helmets, so it never mixes with the brown rebels */
const TROPA: Who[] = GUARDIAS.map((g, i) => ({ ...g, id: `t${i}`, style: { ...g.style, clothes: [{ t: "plain", color: ["#b8302a", "#a82a28", "#c43a2c"][i] }, ...(g.style.clothes ?? []).slice(1)] }, hat: { kind: "casco", color: "#c8963a", band: "#7a2418" } }) as Who);
/** n spots on a loose grid in front of a fixed lens basis: rows across the view, widening with depth, jittered; spots inside an `avoid` circle are skipped */
const grid = (base: number[], n: number, perRow: number, d0: number, gap: number, spacing: number, seed: string, avoid: [number, number, number][] = []): [number, number][] => {
  const out: [number, number][] = []; let k = 0;
  while (out.length < n && k < n * 4) { const row = Math.floor(k / perRow), col = k % perRow; k++;
    const j1 = (hash(`${seed}a${k}`) % 100) / 100 - 0.5, j2 = (hash(`${seed}b${k}`) % 100) / 100 - 0.5, depth = d0 + row * gap + j2 * gap * 0.6;
    const side = ((col - (perRow - 1) / 2 + (row % 2) * 0.5) * spacing + j1 * spacing * 0.6) * (depth / d0);
    const [x, z] = relC(base, side, depth); if (avoid.some(([ax, az, r]) => Math.hypot(x - ax, z - az) < r)) continue; out.push([x, z]); }
  return out; };
/** n spots in ranks on world axes: `across` along z, ranks back along -x from (x0, zc) */
const ranks = (n: number, across: number, x0: number, zc: number, dz: number, dx: number, seed: string): [number, number][] =>
  Array.from({ length: n }, (_, i) => { const r = Math.floor(i / across), c = i % across, j = (hash(`${seed}${i}`) % 100) / 100 - 0.5;
    return [x0 - r * dx + j * 0.3, zc + (c - (across - 1) / 2 + (r % 2) * 0.35) * dz + j * 0.25] as [number, number]; });

// ---------- the kite, the reel, the star ----------
const G = GENERAL_SPOT;
/** the general's body basis on the kite nights: facing the hook lens (fixed, so nothing slides when the camera moves) */
const TOC = (() => { const x = F0POS[0] - G.x, z = F0POS[2] - G.z, l = Math.hypot(x, z); return { x: x / l, z: z / l }; })();
const RIGHT = { x: TOC.z, z: -TOC.x };   // image right of the hook lens
export const REEL_C: P3 = [G.x - RIGHT.x * 0.62 + TOC.x * 0.05, 0.78, G.z - RIGHT.z * 0.62 + TOC.z * 0.05];
export const REEL_AX: P3 = (() => { const x = TOC.x * 0.9 - RIGHT.x * 0.3, z = TOC.z * 0.9 - RIGHT.z * 0.3, l = Math.hypot(x, z); return [x / l, 0, z / l]; })();
/** the kite over the yard on the night of the launch: rows R-S-T then A (one path through the loop) */
const KITE_KEYS = [[1678, -3.6, 13.4, -19.2], [1805, -3.3, 13.2, -18.6], [1880, -3.4, 14.2, -18.8], [N, -3.5, 15.5, -19], [N + 130, -4.3, 17.4, -20.6], [N + 210, -4.6, 18.2, -21]];
export const kiteYard = (f: number): P3 => { const u = f < 400 ? f + N : f; return path(u, KITE_KEYS) as P3; };
/** row L: the kite on a short line with the dummy at torch height, then up past the roof into the sky */
const KL: P3 = [-0.16, 5.95, -10.19];
export const kiteRise = (f: number): P3 => path(f, [[1069, ...KL], [1116, KL[0] - 0.05, KL[1] + 0.1, KL[2]], [1136, -1.6, 10, -12], [1160, -3, 28, -15], [1204, -4, 60, -18]]) as P3;
const KYAW = 0.2, dummyOf = (kp: P3, yaw: number): P3 => [kp[0] + 0.3 * Math.sin(yaw), kp[1] - 4.2, kp[2] + 0.3 * Math.cos(yaw)];
/** the star of row D: from high in the west sky onto the crater, falling ever faster */
export const METEOR = { f0: 404, f1: 441 };
export const meteorAt = (f: number): P3 => { const t = Math.pow(Math.max(0, Math.min(1, (f - METEOR.f0) / (METEOR.f1 - METEOR.f0))), 1.7); return lerp3(S0, [CRATER.x, groundY(CRATER.x, CRATER.z) + 0.4, CRATER.z], t); };
/** the yard reel with the tug of «mandó», and again at the end */
const tug = (f: number) => (f >= 68 && f < 96 ? Math.sin((Math.PI / 2) * Math.min(1, (f - 68) / 6)) * (f < 74 ? 1 : 1 - on(f, 74, 96)) : 0) + (f >= 1868 && f < 1896 ? (f < 1874 ? Math.sin(((Math.PI / 2) * (f - 1868)) / 6) : 1 - on(f, 1874, 1896)) : 0);
const reelPos = (f: number): P3 => { const k = tug(f); return [REEL_C[0] - TOC.x * 0.12 * k, REEL_C[1] + 0.14 * k, REEL_C[2] - TOC.z * 0.12 * k]; };
const reelEnd = (c: P3, ax: P3 = REEL_AX): P3 => add(c, scl(ax, 0.34));
/** the reel turns as line goes out: faster in row T («respuesta») */
const spin = (f: number) => { const u = f < 400 ? f + N : f; return u * 0.18 + 6 * on(u, 1825, 1862) + 4 * on(u, N, N + 60); };

// ---------- the marks ----------
const Q = { x: 0.3, z: QUEEN_SPOT.z, y: 1.2 }, DM = { x: -1.5, z: QUEEN_SPOT.z - 0.4 };
const GU0 = { x: -4.6, z: -9.6 }, GU1 = { x: 5.4, z: -11.0 };               // the guards' marks in the hook still
const CH = { x: CHIEF_ROCK.x + 0.3, z: CHIEF_ROCK.z - 0.2 };
const GI = { x: -2.4, z: -8.8 }, GJ = { x: -1.0, z: -11.2 };                  // the general by the brazier group, at the foot of the steps
const DUMMY: P3 = [2.4, 0.13, -9.2];
/** row O, the marks of the approved still 9102 */
const O_GEN = relF(C9102.pos, C9102.focus, -1.25, -4.3), O_FROM = relF(C9102.pos, C9102.focus, 2.5, -4.3);
const O_QUEEN = relF(C9102.pos, C9102.focus, -1.2, 4.0), O_GUARD = relF(C9102.pos, C9102.focus, 1.3, 3.7);
export const CENSER: [number, number] = [-139.85, -65.95];
/** the extra tent by the gate that falls on «tembló» (row F) */
export const tentAt = (): P3 => [832, groundY(832, 2.5), 2.5];

function empty(): St {
  return { kite: { show: false, pos: [0, 0, 0], yaw: 0, upright: false, burn: 1, dummy: true, star: 0, wink: 0 }, reel: { show: false, pos: [0, 0, 0], axis: REEL_AX, spin: 0 }, line: false,
    lying: false, straw: { show: false, pos: [0, 0, 0], rot: 0 }, jar: { show: false, pos: [0, 0, 0], tilt: 0, yaw: 0 }, oil: 0,
    poles: [], meteor: { show: false, pos: [0, 0, 0], prev: [0, 0, 0] }, impact: -1, crater: true, craterGlow: 0, glowFar: 0, starFar: 0, tent: 0, snowfall: -1, doors: 0,
    horse: { show: false, pos: [0, 0, 0], dir: -1, fade: 1, bob: 0 }, rein: null, censer: false, incense: 0, wrap: null };
}

export function cast(fIn: number): Cast {
  const thumb = fIn === THUMB, f = thumb ? 60 : filmF(fIn), cam = thumb ? camOf(THUMB) : camOf(f), actors: Actor[] = [], st = empty();

  // ================= A · B · S · T: the yard on the night of the kite (the hook and the loop) =================
  if (f < 209 || f >= 1735) {
    const kp = kiteYard(f), rc = reelPos(f), u = f < 400 ? f + N : f;
    st.kite = { ...st.kite, show: true, pos: kp, yaw: Math.atan2(G.x - kp[0], G.z - kp[2]), burn: 1 }; st.reel = { show: true, pos: rc, axis: REEL_AX, spin: spin(f) }; st.line = true;
    st.crater = false;
    // the general: the reel at his right hip, the left fist on the hip; «cielo» he points at the sky with the left hand
    const pt = f < 400 ? on(f, 74, 82) * (1 - on(f, 112, 124)) : 0;
    const gFace = u >= 1786 && u < 1866 ? CALM : SLY;
    actors.push(stand("general", GENERAL, G.x, G.z, f, cam, { off: 0.15, lean: [-0.06, 0.04], tilt: 0.08, face: gFace, hRW: reelEnd(rc), hL: lerp3([-0.62, 0.62, 0.28], [-0.95, 1.72, 0.32], pt) }));
    // the queen and her lady at the top of the steps; «miró» she looks him over, «loco» a finger turns beside her head; the lady's hands fly up
    const inB = f >= 131 && f < 209, look = inB ? on(f, 148, 158) : 0, tap = inB ? on(f, 180, 188) : 0, cheeks = inB ? on(f, 192, 200) : 0;
    const qFace: Face = look > 0.5 ? { ...DOUBT, eyesY: tap > 0.5 ? -0.02 : 0.06 } : { eyes: "moon", lid: 0.5, mouth: "line", mouthTilt: -0.15, brows: { ang: 0.28, height: 0.07 }, eyesY: 0 };
    actors.push(stand("reina", REINA, Q.x, Q.z, f, cam, { y: Q.y, face: qFace, tilt: 0.03 + 0.1 * look,
      hR: lerp3([0.62, 0.75, 0.45], [0.95 + 0.06 * Math.cos(f * 1.2), 1.62 + 0.06 * Math.sin(f * 1.2), 0.25], tap), hL: [-0.62, 0.75, 0.45] }));
    actors.push(stand("dama", DAMA, DM.x, DM.z, f, cam, { y: Q.y, face: cheeks > 0.5 ? SHOCK : { ...DAMA.face, eyes: "O", mouth: "o" }, hR: lerp3([0.7, 1.3, 0.3], [0.78, 1.25, 0.45], cheeks), hL: lerp3([-0.72, 0.3, 0.3], [-0.78, 1.25, 0.45], cheeks) }));
    // the guards on their marks: they look up at the fire in the hook, and smile at the end
    const up = f < 131 ? on(f, 18, 30) * (1 - on(f, 100, 120)) : 0, glad = u >= 1786 && u < 1880;
    [GU0, GU1].forEach((m, i) => { const a = stand(`g${i}`, GUARDIAS[i], m.x, m.z, f, cam, { off: i ? -0.2 : 0.2, face: glad ? HAPPY : up > 0.5 ? AWE : WATCH, lean: up > 0 ? [0, 0.06 * up] : undefined,
        hR: i ? [0.75, 1.05, 0.3] : [0.72, 0.3, 0.25], hL: i ? [-0.72, 0.3, 0.25] : [-0.75, 1.05, 0.3] });
      actors.push(a); st.poles.push(pole(`gs${i}`, "spear", handW(a, i ? "R" : "L"), [0.02, 1, 0], 1.0, 1.6)); });
    return { actors, st };
  }

  // ================= C · the rebel camp in the afternoon (the end of flight 1 lands on still 9101) =================
  if (f < 376) {
    st.crater = false;
    const pointK = on(f, 326, 336) * (1 - on(f, 352, 358)), flick = on(f, 356, 362) * (1 - on(f, 372, 376));
    const [px, pz] = relF(C9101.pos, [CH.x, CH.z], -0.62, 0.15);
    actors.push(stand("jefe", JEFE, CH.x, CH.z, f, cam, { y: ROCK_TOP(), off: 0.25, lean: [0.1, 0.04], face: f > 340 ? SNEER : { ...LAUGH, mouthOpen: 0.6 + 0.3 * Math.sin(f * 0.5) },
      hR: [0.62, 0.62, 0.28], hRW: [px, ROCK_TOP() + 1.38, pz], kR: pointK, hL: lerp3([-0.55, 0.62, 0.3], [-1.0, 1.15 + 0.12 * Math.sin(f * 0.9), 0.55], flick) }));
    const R: [number, number, number, V3, V3][] = [[-1.2, 1.3, 0.25, [0.72, 0.2, 0.3], [-0.7, 1.2, 0.3]], [0.95, 2.3, -0.25, [0.75, 1.25, 0.3], [-0.72, 0.2, 0.25]],
      [-2.6, -1.0, 0.3, [0.72, 0.3, 0.25], [-0.72, 0.3, 0.25]], [1.9, -1.9, -0.2, [0.7, 1.2, 0.3], [-0.72, 0.3, 0.3]]];
    R.forEach(([side, front, off, hR, hL], i) => { const [x, z] = relF(C9101.pos, C9101.focus, side, front), k = Math.sin(f * 0.45 + i * 1.7), up = (h: V3): V3 => (h[1] > 1 ? [h[0], h[1] + 0.08 * k, h[2]] : h);
      actors.push(stand(`r${i}`, REBELDES[i], x, z, f, cam, { off, face: i === 2 ? { eyes: "O", mouth: "smile" } : { ...LAUGH, mouthOpen: 0.55 + 0.35 * k }, lean: [0, 0.03 * k], hR: up(hR), hL: up(hL) })); });
    return { actors, st };
  }

  // ================= D · midnight at the star tower: the star falls =================
  if (f < 493) {
    st.crater = f >= METEOR.f1; st.craterGlow = f >= METEOR.f1 ? 1 - 0.55 * on(f, 441, 492) : 0; st.impact = f >= METEOR.f1 ? f - METEOR.f1 : -1;
    if (f >= METEOR.f0 && f < METEOR.f1) st.meteor = { show: true, pos: meteorAt(f), prev: meteorAt(f - 2.5) };
    return { actors, st };
  }

  // ================= E · F · the rebel camp at midnight: the chief shouts, the troops roar =================
  if (f < 703) {
    st.glowFar = 1; st.craterGlow = 0.45;
    const raise = on(f, 504, 512) * (1 - on(f, 552, 560)), slit = on(f, 558, 566) * (1 - on(f, 584, 592)), wide = on(f, 598, 608), roar = on(f, 626, 636);
    const sx = -0.45 + 0.9 * on(f, 562, 574);
    let hR: V3 = lerp3([0.62, 0.62, 0.28], [0.95, 1.72, 0.32], raise); hR = lerp3(hR, [sx, 0.9, 0.85], slit); hR = lerp3(hR, [1.0, 1.25, 0.2], wide); hR = lerp3(hR, [0.85, 1.8 + 0.08 * Math.sin(f * 0.6), 0.3], roar);
    const hL: V3 = lerp3(lerp3([-0.62, 0.62, 0.28], [-1.0, 1.25, 0.2], wide), [-0.85, 1.8 + 0.08 * Math.sin(f * 0.7), 0.3], roar);
    const cf = talking(f < 511 ? SNEER : f >= 618 ? SHOUT : FIERCE, f, 511, 618);
    actors.push(stand("jefe", JEFE, CH.x, CH.z, f, cam, { y: ROCK_TOP(), off: 0.15, face: cf, hR, hL, lean: [0, -0.05 * wide] }));
    // the soldiers round the rock with torches and spears; «rugieron» they thrust them up
    const v0 = view(493), R5: [number, number][] = [[-1.7, 7.4], [1.8, 8.0], [-2.7, 9.6], [2.8, 10.4], [-0.9, 11.6], [1.2, 12.6]];
    R5.forEach(([side, depth], i) => { const [x, z] = relC(v0, side, depth), pump = roar * (0.5 + 0.5 * Math.sin(f * 0.55 + i * 1.3)), torch = i % 2 === 0;
      const a = stand(`r5${i}`, REBELDES[i % 4], x, z, f, cam, { face: roar > 0.5 ? { ...SHOUT, mouthOpen: 0.6 + 0.4 * pump } : { ...LAUGH, mouthOpen: 0.35 + 0.2 * Math.sin(f * 0.3 + i) },
        hR: lerp3([0.75, 0.85, 0.3], [0.8, 1.55 + 0.15 * pump, 0.3], roar), hL: [-0.72, 0.3 + 0.2 * roar, 0.25] });
      actors.push(a); st.poles.push(pole(`r5p${i}`, torch ? "torch" : "spear", handW(a, "R"), [0.05, 1, 0.02], torch ? 0.35 : 1.1, torch ? 0.45 : 1.5)); });
    // the rest of the rebel army: rows down the slope behind the rock and out to the sides
    grid(v0, 22, 8, 7.6, 1.5, 0.72, "near", [[CH.x, CH.z, 2.1], ...R5.map(([sd, dp]) => [...relC(v0, sd, dp), 0.7] as [number, number, number])]).forEach(([x, z], i) => { const ph = i * 2.3, pump = roar * (0.5 + 0.5 * Math.sin(f * 0.5 + ph)), torch = i % 2 === 0;
      const a = stand(`cn${i}`, REBELDES[(i + 2) % 4], x, z, f, cam, { face: roar > 0.5 ? { ...SHOUT, mouthOpen: 0.5 + 0.4 * pump } : { ...LAUGH, mouthOpen: 0.3 + 0.2 * Math.sin(f * 0.31 + ph) },
        hR: lerp3([0.75, 0.85 + 0.06 * Math.sin(f * 0.23 + ph), 0.3], [0.8, 1.5 + 0.18 * pump, 0.3], roar), hL: [-0.72, 0.32 + 0.25 * roar, 0.25], lean: [0.03 * Math.sin(f * 0.15 + ph), 0.02] });
      actors.push(a); st.poles.push(pole(`cnp${i}`, torch ? "torch" : "spear", handW(a, "R"), [0.05, 1, 0.02], torch ? 0.35 : 1.1, torch ? 0.45 : 1.5)); });
    grid(v0, 56, 9, 13.8, 2.2, 1.2, "camp", [[CH.x, CH.z, 2.6], [832, 2.5, 3.4]]).forEach(([x, z], i) => { const ph = i * 1.7 + (hash(`c${i}`) % 7), pump = roar * (0.5 + 0.5 * Math.sin(f * 0.5 + ph)), torch = i % 3 === 0, flag = i % 9 === 4;
      const a = stand(`cr${i}`, REBELDES[(i * 3 + 1) % 4], x, z, f, cam, { face: roar > 0.5 ? { ...SHOUT, mouthOpen: 0.5 + 0.4 * pump } : { ...LAUGH, mouthOpen: 0.3 + 0.2 * Math.sin(f * 0.27 + ph) },
        hR: lerp3([0.75, 0.8 + 0.06 * Math.sin(f * 0.21 + ph), 0.3], [0.8, 1.5 + 0.18 * pump, 0.3], roar), hL: lerp3([-0.72, 0.32, 0.25], [-0.8, 1.2 + 0.2 * pump, 0.3], roar * (i % 2)), lean: [0.03 * Math.sin(f * 0.13 + ph), 0.02] });
      actors.push(a); st.poles.push(pole(`crp${i}`, flag ? "rebel" : torch ? "torch" : "spear", handW(a, "R"), [0.05, 1, 0.02], flag ? 0.8 : torch ? 0.35 : 1.1, flag ? 2.0 : torch ? 0.45 : 1.5)); });
    st.tent = on(f, 671, 684); st.snowfall = f >= 666 ? f - 666 : -1;
    return { actors, st };
  }

  // ================= G · H: the yard at midnight, the spears fall; a crash zoom onto the queen, who goes pale =================
  if (f < 791) { const drops = [730, 737, 745];
    [[-1.7, -2.2], [0, -2.7], [1.7, -2.2]].forEach(([x, z], i) => { const t0 = drops[i], gone = f >= t0;
      const k0 = stand(`g${i}`, GUARDIAS[i], x, z, t0 - 1, cam, { hR: [0.72, 0.9, 0.3] }), hw = handW(k0, "R"), base: P3 = [hw[0], floorY(x, z) + 0.03, hw[2]];
      const a = stand(`g${i}`, GUARDIAS[i], x, z, f, cam, { face: f >= t0 + 2 ? SCARED : SAD, hR: gone ? lerp3([0.72, 0.9, 0.3], [0.78, 1.3, 0.45], on(f, t0, t0 + 6)) : [0.72, 0.9, 0.3],
        hL: gone ? lerp3([-0.72, 0.3, 0.25], [-0.78, 1.3, 0.45], on(f, t0, t0 + 6)) : [-0.72, 0.3, 0.25], drop: gone ? 0.06 * on(f, t0, t0 + 8) : 0 });
      actors.push(a);
      const tc = Math.atan2(cam[0] - base[0], cam[2] - base[2]) + (i - 1) * 0.28, k = gone ? Math.min(1, Math.pow((f - t0) / 12, 2)) : 0;
      const bounce = f >= t0 + 12 && f < t0 + 19 ? 0.07 * Math.sin((Math.PI * (f - t0 - 12)) / 7) : 0, ang = 0.03 + (Math.PI / 2 - 0.07 - bounce) * k;
      st.poles.push({ key: `sp${i}`, kind: "spear", a: base, b: add(base, scl([Math.sin(tc) * Math.sin(ang), Math.cos(ang), Math.cos(tc) * Math.sin(ang)], 2.5)) }); });
    const pale = on(f, 762, 772);
    actors.push(stand("reina", REINA, Q.x, Q.z, f, cam, { y: Q.y, face: pale > 0.5 ? SCARED : SAD, style: pale > 0 ? { skin: mixHex(REINA.style.skin ?? "#fff0e2", PALE, pale) } : undefined,
      hR: lerp3([0.62, 0.75, 0.45], [0.25, 0.7, 0.62], pale), hL: lerp3([-0.62, 0.75, 0.45], [-0.25, 0.7, 0.62], pale), drop: 0.05 * pale }));
    actors.push(stand("dama", DAMA, DM.x, DM.z, f, cam, { y: Q.y, face: SCARED, hR: [0.78, 1.25, 0.45], hL: [-0.78, 1.25, 0.45] }));
    return { actors, st };
  }

  // ================= I · J · K: the yard at midnight: all have given up but the general; his reply; straw, oil and the kite =================
  if (f < 1069) {
    const ARMS = { hR: [-0.3, 0.68, 0.5] as V3, hL: [0.3, 0.62, 0.48] as V3 };
    if (f < 862) {
      ([[GUARDIAS[0], -8.0, -7.0], [GUARDIAS[1], -5.6, -6.8], [GUARDIAS[2], -7.6, -10.0], [CRIADOS[0], -5.2, -9.8]] as [Who, number, number][]).forEach(([who, x, z], i) =>
        actors.push(stand(`b${i}`, who, x, z, f, cam, { face: SAD, drop: 0.06, lean: [0.04 * Math.sin(i + 1), 0.04], hR: [0.6, 0.35, 0.3], hL: [-0.6, 0.35, 0.3] })));
      actors.push(stand("general", GENERAL, GI.x, GI.z, f, cam, { face: f >= 850 ? CALM : SOLEMN, ...ARMS }));
      return { actors, st };
    }
    // the queen at the top of the steps through J and K
    actors.push(stand("reina", REINA, Q.x, Q.z, f, cam, { y: Q.y, face: f < 982 ? DOUBT : { ...DOUBT, mouth: "o", mouthOpen: 0.3 }, hR: [0.25, 0.7, 0.6], hL: [-0.25, 0.7, 0.6] }));
    if (f < 982) {
      const pl = plan(864, [GI.x, GI.z], [GJ.x, GJ.z]), walking = f < doneAt(pl, 1.2);
      const up = on(f, 880, 888) * (1 - on(f, 900, 908)), wag = on(f, 902, 908) * (1 - on(f, 916, 920)), bow = on(f, 916, 924) * (1 - on(f, 934, 942)), fist = on(f, 938, 946), punch = on(f, 958, 964) * (1 - on(f, 972, 978));
      const face = talking(bow > 0.5 ? SOLEMN : CALM, f, 872, 976), tq = Math.atan2(Q.x - GJ.x, Q.z - GJ.z);
      const hR: V3 = lerp3(lerp3(lerp3([0.62, 0.62, 0.28], [0.95, 1.72, 0.32], up), [0.2, 0.7, 0.62], fist), [0.55, 1.2, 0.85], punch);
      const hL: V3 = lerp3([-0.62, 0.62, 0.28], [-0.95 + 0.1 * Math.sin(f * 1.1), 1.5, 0.45], wag);
      if (walking) actors.push(walker("general", GENERAL, pl, f, cam, { speed: 1.2, face, hR: up > 0.01 ? hR : undefined }));
      else actors.push(stand("general", GENERAL, GJ.x, GJ.z, f, cam, { face, turn: settle(f, pl, 1.2, cam, GJ.x, GJ.z), lean: [Math.sin(tq) * 0.3 * bow, Math.cos(tq) * 0.3 * bow], hR, hL }));
      return { actors, st };
    }
    // K: the straw thrown down by the dummy, the oil poured over it, the kite carried in upright between two guards
    st.lying = true;
    actors.push(stand("general", GENERAL, GJ.x, GJ.z, f, cam, { face: f > 1040 ? CALM : SLY, ...ARMS }));
    const c1 = stand("c1", CRIADOS[1], 2.3, -10.5, f, cam, { face: HAPPY, hR: f < 988 ? [0.45, 0.7, 0.62] : [0.72, 0.3, 0.25], hL: f < 988 ? [-0.45, 0.7, 0.62] : [-0.72, 0.3, 0.25] });
    actors.push(c1);
    { const held = lerp3(handW(c1, "R"), handW(c1, "L"), 0.5), land: P3 = [2.95, 0.18, -9.75], t = on(f, 988, 996);
      st.straw = { show: true, pos: f < 988 ? held : [mix(held[0], land[0], t), mix(held[1], land[1], t) + 0.3 * Math.sin(Math.PI * t), mix(held[2], land[2], t)], rot: 0.3 + 0.8 * t }; }
    const c0 = stand("c0", CRIADOS[0], 1.35, -9.9, f, cam, { face: { eyes: "moon", lid: 0.4, mouth: "line", eyesY: 0.08, brows: { ang: 0.1, height: 0.04 } }, hR: [0.4, 0.9, 0.7], hL: [-0.4, 0.9, 0.7] });
    actors.push(c0);
    { const mid = lerp3(handW(c0, "R"), handW(c0, "L"), 0.5), tilt = 1.2 * on(f, 994, 1001) * (1 - on(f, 1024, 1032));
      st.jar = { show: true, pos: [mid[0], mid[1] - 0.26, mid[2]], tilt, yaw: Math.atan2(DUMMY[0] - mid[0], DUMMY[2] - mid[2]) }; st.oil = f >= 999 && f < 1026 ? 1 - on(f, 1020, 1026) : 0; }
    if (f >= 1004) { const kz = -8.6, yaw = 0.12, c = Math.cos(yaw), s = Math.sin(yaw);
      const w = [0, 1].map((i) => walker(`k${i}`, GUARDIAS[i], plan(1008, [-5.5 + (i ? 1.7 : -1.7), kz + 0.3], [-2.0 + (i ? 1.7 : -1.7), kz + 0.3]), f, cam, { speed: 1.7, face: { eyes: "moon", lid: 0.5, mouth: "wavy", brows: { ang: 0.2, height: 0.04 }, eyesY: -0.04 } }));
      const kx = (w[0].at[0] + w[1].at[0]) / 2, kp: P3 = [kx, 1.68, kz];
      st.kite = { ...st.kite, show: true, pos: kp, yaw, upright: true, burn: 0, dummy: false };
      w.forEach((a, i) => { const sd = i ? 1 : -1, g: P3 = [kx + sd * 1.2 * c, 0.98, kz - sd * 1.2 * s];
        const near = len(sub(bodyW(a, 0.235, 0.97, 0), g)) < len(sub(bodyW(a, -0.235, 0.97, 0), g)) ? 1 : -1; grip(a, near, g); actors.push(a); }); }
    return { actors, st };
  }

  // ================= L · the next night: the dummy lit, the kite rises and becomes a star =================
  if (f < 1205) {
    const kp = kiteRise(f), burn = on(f, 1100, 1110);
    st.kite = { ...st.kite, show: true, pos: kp, yaw: KYAW, burn, star: on(f, 1150, 1170), wink: f >= 1184 && f < 1198 ? Math.sin((Math.PI * (f - 1184)) / 14) : 0 };
    st.crater = false;
    const pl = plan(1070, [0.9, -8.7], [0.25, -9.45]), walking = f < doneAt(pl, 1.6), torchUp = on(f, 1090, 1103) * (1 - on(f, 1112, 1126));
    const gen = walking ? walker("general", GENERAL, pl, f, cam, { speed: 1.6, face: SOLEMN, hR: [0.72, 0.5, 0.3], hL: [-0.72, 0.45, 0.3] })
      : stand("general", GENERAL, 0.25, -9.45, f, cam, { face: f > 1118 ? AWE : SLY, turn: settle(f, pl, 1.6, cam, 0.25, -9.45, 0.2), hR: lerp3([0.72, 0.5, 0.3], [0.95, 1.7, 0.3], on(f, 1118, 1130)), hL: [-0.72, 0.45, 0.3] });
    if (f >= 1118) gen.pose.face = live(AWE, f, "general");
    // the reel held in the left hand (its handle end in the fist); the torch in the right, raised to the dummy's feet
    const rc = sub(handW(gen, "L"), scl(REEL_AX, 0.34)); st.reel = { show: true, pos: rc, axis: REEL_AX, spin: f * 0.25 + 8 * on(f, 1118, 1180) }; st.line = true;
    const foot = sub(dummyOf(kp, KYAW), [0, 0.85, 0]), sh = bodyW(gen, 0.235, 0.97, 0), n = sub(foot, sh), dn = len(n), hT = add(sh, scl(n, Math.min(1.0 * gen.S, dn - 0.32) / dn));
    if (torchUp > 0) grip(gen, 1, lerp3(handW(gen, "R"), hT, torchUp));
    actors.push(gen);
    if (f < 1150) { const h = handW(gen, "R"), tf = sub(foot, h), d = lerp3([0.06, 1, 0.04], scl(tf, 1 / len(tf)), torchUp); st.poles.push(pole("torch", "torch", h, d, 0.25, 0.45)); }
    // two guards watch, then look up after the kite
    ([[GUARDIAS[0], -2.4, -7.0], [GUARDIAS[1], 3.0, -10.4]] as [Who, number, number][]).forEach(([who, x, z], i) => actors.push(stand(`gl${i}`, who, x, z, f, cam,
      { face: f > 1120 ? AWE : DOUBT, hR: [0.72, 0.3, 0.25], hL: [-0.72, 0.3, 0.25], lean: f > 1120 ? [0, 0.05] : undefined })));
    return { actors, st };
  }

  // ================= M · dawn on the village road: the messengers run =================
  if (f < 1310) {
    st.crater = false;
    MENSAJEROS.forEach((who, i) => { const dz = i ? -0.8 : 0.9, x0 = 388 + i * 1.4, x1 = 397 + i * 1.4, pl = plan(1206 + i * 3, [x0, roadZ(x0) + dz], [x1, roadZ(x1) + dz]);
      const w = walker(`m${i}`, who, pl, f, cam, { speed: 2.2, face: f >= 1262 ? talking(SHOUT, f, 1262, 1309) : { ...SHOUT, mouthOpen: 0.4 }, hR: [0.68, 1.5, 0.35], lean: [0, 0.1] });
      actors.push(w); st.poles.push(pole(`pen${i}`, "pennant", handW(w, "R"), [0.06, 1, 0.04], 0.4, 1.3)); });
    const vx = 391, vz = roadZ(vx) + 5.2, pt = on(f, 1272, 1282);
    actors.push(stand("abuela", ALDEANOS[0], vx, vz, f, cam, { face: pt > 0.5 ? AWE : WATCH, hR: lerp3([0.6, 0.35, 0.3], [0.95, 1.7, 0.3], pt), hL: [-0.6, 0.45, 0.35] }));
    actors.push(stand("nino", ALDEANOS[1], vx + 1.2, vz + 0.4, f, cam, { face: pt > 0.5 ? { ...AWE, mouthOpen: 0.9 } : HAPPY, hL: lerp3([-0.72, 0.3, 0.25], [-0.95, 1.72, 0.3], on(f, 1278, 1286)) }));
    return { actors, st };
  }

  // ================= N · the rebel gate at dawn: the shouts below, the two who doubt =================
  if (f < 1382) {
    st.crater = false;
    ([[MENSAJEROS[0], 828.5, 10.4], [MENSAJEROS[1], 830.2, 8.6]] as [Who, number, number][]).forEach(([who, x, z], i) => { const a = stand(`m${i}`, who, x, z, f, cam,
      { face: talking(SHOUT, f, 1310, 1345), hR: [0.75, 1.55, 0.35], hL: [-0.85, 1.1 + 0.1 * Math.sin(f * 0.5 + i), 0.5] });
      actors.push(a); st.poles.push(pole(`pen${i}`, "pennant", handW(a, "R"), [0.06, 1, 0.04], 0.4, 1.3)); });
    const sc = on(f, 1354, 1362), sh = on(f, 1358, 1366);
    actors.push(stand("r1", REBELDES[1], 846.4, 13.6, f, cam, { face: f > 1352 ? PUZZLED : WATCH, hR: lerp3([0.72, 0.3, 0.25], [0.5, 1.95 + 0.05 * Math.sin(f * 1.6), 0.05], sc) }));
    actors.push(stand("r3", REBELDES[3], 846.4, 10.8, f, cam, { face: f > 1358 ? { ...PUZZLED, eyesY: -0.12 } : WATCH, hR: lerp3([0.72, 0.3, 0.25], [0.95, 0.9, 0.45], sh), hL: lerp3([-0.72, 0.3, 0.25], [-0.95, 0.9, 0.45], sh) }));
    return { actors, st };
  }

  // ================= O · the crater at dawn: the white horse, the prayer, the incense =================
  if (f < 1521) {
    const pl = plan(1384, O_FROM, O_GEN), walking = f < doneAt(pl, 1.6), raise = on(f, 1452, 1468);
    const gen = walking ? walker("general", GENERAL, pl, f, cam, { speed: 1.6, face: SOLEMN })
      : stand("general", GENERAL, O_GEN[0], O_GEN[1], f, cam, { turn: settle(f, pl, 1.6, cam, O_GEN[0], O_GEN[1], 0.05), face: f > 1466 ? { ...SOLEMN, eyesY: -0.1 } : SOLEMN, hR: lerp3([0.72, 0.3, 0.25], [0.9, 1.75, 0.3], raise), hL: lerp3([-0.72, 0.35, 0.3], [-0.9, 1.75, 0.3], raise) });
    actors.push(gen);
    // the horse follows on the rein, 2.2 m behind him; it bobs while it walks; the smoke hides it and it is not there after
    const hp = hipsW(gen), bk = [-Math.sin(pl.heading), -Math.cos(pl.heading)], hx = hp[0] + bk[0] * 2.2, hz = hp[2] + bk[1] * 2.2;
    st.horse = { show: f < 1498, pos: [hx, floorY(hx, hz), hz], dir: -1, fade: 1 - on(f, 1484, 1496), bob: walking ? 0.04 * Math.abs(Math.sin(f * 0.6)) : 0 };
    if (f < 1452) { grip(gen, -1, bodyW(gen, -0.72, 0.62, 0.35)); st.rein = handW(gen, "L"); }
    if (f >= 1446) st.poles.push(pole("sword", "sword", handW(gen, "R"), lerp3([0.3, 0.2, 0.6], [0.08, 1, 0.04], raise), 0.12, 0.85));
    actors.push(stand("reina", REINA, O_QUEEN[0], O_QUEEN[1], f, cam, { off: -0.05, face: f > 1440 ? PRAY : SOLEMN, hR: f > 1440 ? [0.05, 0.95, 0.62] : [0.25, 0.7, 0.6], hL: f > 1440 ? [-0.05, 0.95, 0.62] : [-0.25, 0.7, 0.6] }));
    const gd = stand("guard", GUARDIAS[2], O_GUARD[0], O_GUARD[1], f, cam, { off: -0.1, face: SOLEMN, hR: [0.75, 1.15, 0.3], hL: [-0.75, 0.3, 0.25] }); actors.push(gd);
    st.poles.push(pole("gsp", "spear", handW(gd, "R"), [0.02, 1, 0], 1.0, 1.6));
    st.censer = true; st.incense = on(f, 1460, 1474) * (1 - 0.2 * on(f, 1504, 1520)); st.craterGlow = 0.2;
    return { actors, st };
  }

  // ================= P · the east gate opens: the charge =================
  if (f < 1598) {
    st.doors = on(f, 1524, 1556); st.crater = false;
    const genP = walker("general", GENERAL, plan(1536, [46, 0.2], [55, 0.4]), f, cam, { speed: 3.2, face: FIERCE, hR: [0.8, 1.7, 0.3], lean: [0, 0.12] });
    actors.push(genP); st.poles.push(pole("sword", "sword", handW(genP, "R"), [0.2, 1, 0.1], 0.12, 0.85));
    ranks(40, 4, 44.2, 0, 1.25, 1.25, "gate").forEach(([x0, z], i) => { const row = Math.floor(i / 4), flag = i % 7 === 1;
      const w = walker(`s${i}`, TROPA[i % 3], plan(1538 + row * 3 + (i % 2), [x0, z], [x0 + 8.5, z * 1.2]), f, cam, { speed: 3.2, face: { ...SHOUT, mouthOpen: 0.7 }, hR: [0.72, 1.1, 0.35], lean: [0, 0.12] });
      actors.push(w); st.poles.push(pole(`s${i}p`, flag ? "flag" : "spear", handW(w, "R"), flag ? [0.05, 1, 0] : [0.4, 1, 0.1], flag ? 1.0 : 1.1, flag ? 2.2 : 1.5)); });
    return { actors, st };
  }

  // ================= Q · the hillside at dawn: they flee, they give up; the chief wrapped in his own banner =================
  if (f < 1678) {
    st.crater = false;
    const up = on(f, 1636, 1646);
    for (let i = 0; i < 4; i++) { const z = [3.5, 9.5, 12.5, 7.0][i], x0 = 824.5 + i * 0.3, stop = 828.5 + (i % 2) * 1.1, pl = plan(1598 + i * 2, [x0, z], [stop, z + 0.6]);
      const w = f < doneAt(pl, 2) ? walker(`r${i}`, REBELDES[i], pl, f, cam, { speed: 2, face: SCARED, hR: [0.75, 1.75, 0.25], lean: [0, 0.1] })
        : stand(`r${i}`, REBELDES[i], stop, z + 0.6, f, cam, { face: SCARED, hR: lerp3([0.72, 0.4, 0.3], [0.72, 1.7, 0.2], up), hL: lerp3([-0.72, 0.4, 0.3], [-0.72, 1.7, 0.2], up) });
      actors.push(w);
      if (f < 1613) st.poles.push(pole(`rb${i}`, "rebel", handW(w, "R"), [0.1, 1, 0], 0.8, 2.0));
      else { const at = walker(`r${i}`, REBELDES[i], pl, 1613, cam, { speed: 2 }).at, gx = at[0] - 0.3, gz = at[2] + 0.3;
        st.poles.push({ key: `rbf${i}`, kind: "rebel", a: [gx, groundY(gx, gz) + 0.06, gz], b: [gx + 1.2, groundY(gx, gz) + 1.0, gz + 1.3] }); } }
    // the chief: runs, is caught in his own banner (wrapped round his body, his face clear), turns dizzy
    const cp = plan(1598, [825.5, 5.0], [829.5, 6.0]), runs = f < doneAt(cp, 2);
    const chief = runs ? walker("jefe", JEFE, cp, f, cam, { speed: 2, face: SCARED, lean: [0, 0.1] })
      : stand("jefe", JEFE, 829.5, 6.0, f, cam, { face: f > 1646 ? DIZZY : SHOCK, hR: [0.5, 0.35, 0.12], hL: [-0.5, 0.35, 0.12], tilt: 0.08 * Math.sin(f * 0.3) });
    actors.push(chief);
    if (runs) st.poles.push(pole("jb", "rebel", handW(chief, "R"), [0.1, 1, 0], 0.8, 2.0));
    else st.wrap = { at: hipsW(chief), S: chief.S, k: on(f, doneAt(cp, 2), doneAt(cp, 2) + 10) };
    // the queen's soldiers come up and close round them; the general behind them
    for (let i = 0; i < 4; i++) { const z = [5.2, 7.6, 10.5, 14.0][i], x0 = 817 + i * 0.5, x1 = 822.5 + (i % 2);
      const w = walker(`s${i}`, TROPA[i % 3], plan(1600 + i * 3, [x0, z], [x1, z]), f, cam, { speed: 1.6, face: FIERCE, hR: [0.72, 0.9, 0.35] });
      actors.push(w); st.poles.push(pole(`sq${i}`, "spear", handW(w, "R"), [0.15, 1, 0.05], 1.0, 1.6)); }
    actors.push(walker("general", GENERAL, plan(1606, [818, 8.0], [823.5, 8.3]), f, cam, { speed: 1.6, face: f > 1650 ? CALM : FIERCE }));
    const runStand = (key: string, who: Who, to: [number, number], pl: StepPlan, speed: number, f: number, o: SO, oStop: SO) => f < doneAt(pl, speed) ? walker(key, who, pl, f, cam, { speed, ...o }) : stand(key, who, to[0], to[1], f, cam, { ...oStop, turn: settle(f, pl, speed, cam, to[0], to[1]) });
    // the rest of the army in two ranks from the west, and a line coming down from the fort on the east: nobody gets away
    ranks(22, 11, 817.2, 11.6, 1.45, 1.4, "west").forEach(([x0, z], i) => { const to: [number, number] = [x0 + 5.2, z], pl = plan(1600 + Math.floor(i / 11) * 4 + (i % 3), [x0, z], to);
      const w = runStand(`qw${i}`, TROPA[i % 3], to, pl, 1.6, f, { face: FIERCE, hR: [0.72, 0.9, 0.35] }, { face: FIERCE, hR: [0.72, 0.9 + 0.05 * Math.sin(f * 0.2 + i), 0.35] });
      actors.push(w); const fl = i % 3 === 1; st.poles.push(pole(`qwp${i}`, fl ? "flag" : "spear", handW(w, "R"), fl ? [0.05, 1, 0] : [0.15, 1, 0.05], 1.0, fl ? 2.2 : 1.6)); });
    ranks(14, 7, 838.6, 13.4, 1.25, 1.2, "east").forEach(([x0, z], i) => { const to: [number, number] = [x0 - 3.0, z], pl = plan(1612 + (i % 3) * 2, [x0, z], to);
      const w = runStand(`qe${i}`, TROPA[(i + 1) % 3], to, pl, 1.6, f, { face: FIERCE, hR: [0.72, 0.9, 0.35] }, { face: FIERCE, hR: [0.72, 0.9 + 0.05 * Math.sin(f * 0.2 + i), 0.35] });
      actors.push(w); const fl = i % 3 === 0; st.poles.push(pole(`qep${i}`, fl ? "flag" : "spear", handW(w, "R"), fl ? [0.05, 1, 0] : [-0.15, 1, 0.05], 1.0, fl ? 2.2 : 1.6)); });
    ranks(24, 8, 830.6, 11.0, 1.2, 1.4, "flee").forEach(([x0, z], i) => { const to: [number, number] = [x0 + 2.6, z + 0.4], pl = plan(1601 + (i % 5) * 2, [x0, z], to), hold = on(f, 1650 + (i % 4) * 2, 1660 + (i % 4) * 2);
      const w = runStand(`qr${i}`, REBELDES[i % 4], to, pl, 2.2, f, { face: SCARED, hR: [0.75, 1.75, 0.25], lean: [0, 0.1] },
        { face: SCARED, hR: lerp3([0.72, 0.4, 0.3], [0.75, 1.75, 0.2], hold), hL: lerp3([-0.72, 0.4 + 0.1 * Math.sin(f * 0.4 + i), 0.3], [-0.75, 1.75, 0.2], hold) });
      actors.push(w); });
    return { actors, st };
  }

  // ================= R · that night at the rebel camp: the star rises over the fortress; they cower =================
  st.starFar = 1; st.crater = false; st.glowFar = 0.4;
  const c = view(1700), cower = on(f, 1716, 1726);
  ([[REBELDES[0], 0.55, 4.6], [REBELDES[2], 1.35, 5.6], [REBELDES[3], -0.3, 6.6]] as [Who, number, number][]).forEach(([who, side, d], i) => { const [x, z] = relC(c, side, d);
    const a = stand(`rr${i}`, who, x, z, f, cam, { face: cower > 0.5 ? SCARED : AWE, drop: 0.22 * cower, lean: [0, -0.05 * cower], hR: lerp3([0.72, 0.4, 0.3], [0.8, 1.45, 0.4], cower), hL: lerp3([-0.72, 0.4, 0.3], [-0.8, 1.45, 0.4], cower) });
    actors.push(a); });
  grid(c, 64, 8, 8.5, 2.6, 1.25, "night", [[832, 2.5, 3.4]]).forEach(([x, z], i) => { const k = on(f, 1712 + (i % 6) * 2, 1722 + (i % 6) * 2);
    const a = stand(`rn${i}`, REBELDES[(i + 2) % 4], x, z, f, cam, { face: k > 0.5 ? SCARED : AWE, drop: 0.2 * k, lean: [0.03 * Math.sin(f * 0.11 + i), -0.04 * k],
      hR: lerp3([0.72, 0.45 + 0.05 * Math.sin(f * 0.19 + i), 0.3], [0.8, 1.45, 0.4], k), hL: lerp3([-0.72, 0.4, 0.3], [-0.8, 1.45, 0.4], k) });
    actors.push(a); if (i % 4 === 1) st.poles.push(pole(`rnt${i}`, "torch", handW(a, "R"), [0.05, 1, 0], 0.35, 0.45)); });
  return { actors, st };
}

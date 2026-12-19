// Las diez monedas · THE ACTING: who is on screen, where, in what pose, holding what, and the state of every prop. A pure function of the
// frame. Positions in world metres; poses in the actor's own D units round its `at`. (Helpers from elefantes_metelo/actuacion.ts.)
// R1: every actor carries `floor` (the real surface under its feet). Walks: steps ≤ 0.48 m. A hand aimed at a world point is pulled
// back to the arm's reach; what a hand holds follows the solved hand (film.ts).
import * as THREE from "three";
import { type Pose3, type V3, type Face, solvePose } from "../../kit/character/skeleton";
import { mix, blinkAt, stepWalk, talk, STEP_F, type Word, type StepPlan } from "../../kit/character/motion";
import { stance, kneel, dl } from "./cuerpo";
import { JUEZ, CRIADO, COMERCIANTE, PUEBLO, VENDEDOR, ARROCERO, SANDALERO, PANADERO, ABUELAS, PESCADORES, type Who } from "./reparto";
import { view, mk, V9100 } from "./camara";
import { filmF, on, shotAt } from "./pistas";
import { THUMB, D_SCALE, N, BRIDGE, HALF, HOUSE, STALL, RICE, SANDAL, NORIA, LOST, groundY, floorY, deckY, WATER } from "./layout";
import WORDS from "./words_es.json";

type P3 = V3;
export type Hold = "torch" | "bundle" | "coin" | "coins" | "pile" | "stone" | "sandal" | "pot" | "fish" | "crabs";
export type Actor = { key: string; who: Who; at: P3; floor: number; pose: Pose3; S: number; hold: { R?: Hold; L?: Hold }; tilt?: { R?: number; L?: number } };
export type Coin = { pos: P3; face?: P3; over: boolean; dim?: number; glint?: number };
export type St = { coins: Coin[]; purse?: { pos: P3; open: number }; frog?: { pos: P3; s: number }; tableFish: boolean; tableSalt: boolean;
  ripples: { x: number; z: number; t: number }[]; noria: number; bucketCoin: number; silt: number; flyCoin?: P3; floatTorch?: P3 };
export type Cast = { actors: Actor[]; st: St };

const words: Word[] = (WORDS as { w: string; a: number; b: number }[]).map((w) => ({ t: w.w.replace(/[^\p{L}]/gu, ""), f0: Math.round(w.a * 30), f1: Math.round(w.b * 30) }));
const lineOf = (f0: number, f1: number) => words.filter((w) => w.f0 >= f0 && w.f0 < f1);
const talking = (face: Face, f: number, a: number, b: number): Face => { if (f < a || f >= b) return face; const t = talk(f, lineOf(a, b)); return t.talking ? { ...face, mouth: "talk", talk: t.mouth } : face; };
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
const osc = (f: number, p: number, ph = 0) => Math.sin((2 * Math.PI * f) / p + ph);
const camOf = (f: number): P3 => { const v = view(f); return [v[0], v[1], v[2]]; };
const sizeS = (who: Who) => D_SCALE * (who.style.size ?? 1);
const toL = (at: P3, S: number, p: P3): P3 => [(p[0] - at[0]) / S, (p[1] - at[1]) / S, (p[2] - at[2]) / S];
const drift = (h: V3, f: number, key: string, k: number): V3 => [h[0] + 0.6 * idle(f, key, k + 2), h[1] + idle(f, key, k), h[2]];
const bodyW = (a: Actor, r: number, u: number, fr: number): P3 => { const p = add(a.pose.hips, dl(a.pose.turn, r, u, fr)); return [a.at[0] + p[0] * a.S, a.at[1] + p[1] * a.S, a.at[2] + p[2] * a.S]; };
function reach(a: Actor, side: 1 | -1, t: P3): P3 { const sh = bodyW(a, side * 0.235, 0.97, 0), d = sub(t, sh), l = len(d), m = 1.08 * a.S; return l <= m ? t : add(sh, scl(d, m / l)); }
export const handW = (a: Actor, side: "R" | "L"): P3 => { const h = side === "R" ? a.pose.handR : a.pose.handL; return [a.at[0] + h[0] * a.S, a.at[1] + h[1] * a.S, a.at[2] + h[2] * a.S]; };
const grip = (a: Actor, side: 1 | -1, t: P3, k = 1) => { if (k <= 0) return; const l = lerp3(side > 0 ? a.pose.handR : a.pose.handL, toL(a.at, a.S, reach(a, side, t)), Math.min(1, k)); if (side > 0) a.pose.handR = l; else a.pose.handL = l; };

// ---------------------------------------------------------------- faces
const F = {
  calm: { eyes: "moon", lid: 0.42, mouth: "line", brows: { ang: -0.05, height: 0.04 } } as Face,
  search: { eyes: "moon", lid: 0.35, mouth: "line", brows: { ang: -0.12, height: 0.03 } } as Face,
  content: { eyes: "arc", mouth: "smile", brows: { ang: 0.05, height: 0.05 } } as Face,
  laugh: { eyes: "arc", mouth: "laugh", mouthOpen: 0.85, brows: { ang: 0.2, height: 0.07 } } as Face,
  shock: { eyes: "O", mouth: "o", brows: { ang: 0.3, height: 0.08 } } as Face,
  big: { eyes: "big", mouth: "o", look: [0, 0.1], brows: { ang: 0.3, height: 0.09 } } as Face,
  disgust: { eyes: "line", mouth: "wavy", brows: { ang: -0.2, height: 0.02 } } as Face,
  smirk: { eyes: "moon", lid: 0.5, mouth: "smirk", brows: { ang: 0.12, height: 0.05 } } as Face,
  blank: { eyes: "O", mouth: "line", brows: { ang: 0.0, height: 0.04 } } as Face,
  whisper: { eyes: "moon", lid: 0.55, mouth: "o", brows: { ang: 0.18, height: 0.06 } } as Face,
  cold: { eyes: "line", mouth: "teeth", brows: { ang: 0.25, height: 0.07 } } as Face,
};

// ---------------------------------------------------------------- bodies
type SO = { off?: number; turn?: number; face?: Face; look?: number; tilt?: number; weight?: 1 | -1; lean?: [number, number]; bend?: [number, number]; drop?: number;
  hR?: V3; hL?: V3; hRW?: P3; hLW?: P3; kR?: number; kL?: number; y?: number; hold?: Actor["hold"]; floor?: (x: number, z: number) => number };
function stand(key: string, who: Who, x: number, z: number, f: number, cam: P3, o: SO = {}): Actor {
  const y = o.y ?? (o.floor ?? floorY)(x, z), at: P3 = [x, y, z], S = sizeS(who), az = Math.atan2(cam[0] - x, cam[2] - z), turn = o.turn ?? az + (o.off ?? 0), b = breathe(f, key);
  const pose = stance({ at: [0, 0], turn, weight: o.weight ?? (hash(key) % 2 ? 1 : -1), open: 0.06, lean: o.lean, bend: o.bend, drop: (o.drop ?? 0) + b * 0.4,
    head: { turn: az + (o.look ?? 0.08), tilt: o.tilt ?? 0.03 }, handR: drift(o.hR ?? [0.62, 0.3 + b, 0.25], f, key, 0), handL: drift(o.hL ?? [-0.62, 0.3 + b, 0.25], f, key, 1), face: live(o.face ?? who.face, f, key) });
  const a: Actor = { key, who, at, floor: y, pose, S, hold: o.hold ?? {} };
  if (o.hRW) grip(a, 1, o.hRW, o.kR ?? 1);
  if (o.hLW) grip(a, -1, o.hLW, o.kL ?? 1);
  return a;
}
function knee(key: string, who: Who, x: number, z: number, f: number, cam: P3, o: SO = {}): Actor {
  const y = o.y ?? 0, at: P3 = [x, y, z], S = sizeS(who), az = Math.atan2(cam[0] - x, cam[2] - z), turn = o.turn ?? az + (o.off ?? 0), b = breathe(f, key);
  const pose = kneel({ turn, lean: o.lean, head: { turn: az + (o.look ?? 0.06), tilt: o.tilt ?? 0.03 }, handR: drift(o.hR ?? [0.55, 0.35 + b, 0.4], f, key, 0), handL: drift(o.hL ?? [-0.55, 0.35 + b, 0.4], f, key, 1), bob: b * 0.4, face: live(o.face ?? who.face, f, key) });
  const a: Actor = { key, who, at, floor: y, pose, S, hold: o.hold ?? {} };
  if (o.hRW) grip(a, 1, o.hRW, o.kR ?? 1);
  if (o.hLW) grip(a, -1, o.hLW, o.kL ?? 1);
  return a;
}
type WO = { face?: Face; hR?: V3; hL?: V3; look?: number; swing?: number; lean?: [number, number]; speed?: number; hold?: Actor["hold"]; floor?: (x: number, z: number) => number };
function walker(key: string, who: Who, pl: StepPlan, f: number, cam: P3, o: WO = {}): Actor {
  const fl = o.floor ?? floorY, sp = o.speed ?? 1, fe = f < pl.f0 ? f : pl.f0 + (f - pl.f0) * sp, w = stepWalk(pl, fe), S = sizeS(who), y = fl(w.hips[0], w.hips[2]), at: P3 = [w.hips[0], y, w.hips[2]];
  const az = Math.atan2(cam[0] - at[0], cam[2] - at[2]), turn = az + wrap(pl.heading - az) * 0.55, sw = o.swing ?? (sp > 1.4 ? 0.3 : 0.15);
  const fy = (p: V3): P3 => toL(at, S, [p[0], fl(p[0], p[2]) + p[1] * S, p[2]]);
  const pose: Pose3 = { hips: toL(at, S, [w.hips[0], y + w.hips[1] * S, w.hips[2]]), turn, lean: o.lean, head: { turn: az + (o.look ?? 0.1) },
    footR: { ...w.footR, p: fy(w.footR.p) }, footL: { ...w.footL, p: fy(w.footL.p) }, handR: [0, 0, 0], handL: [0, 0, 0], face: live(o.face ?? who.face, f, key) };
  pose.handR = add(pose.hips, dl(turn, ...(o.hR ?? ([0.6, 0.32, sw * w.forwardR] as V3))));
  pose.handL = add(pose.hips, dl(turn, ...(o.hL ?? ([-0.6, 0.32, -sw * w.forwardR] as V3))));
  return { key, who, at, floor: y, pose, S, hold: o.hold ?? {} };
}
const plan = (f0: number, from: [number, number], to: [number, number]): StepPlan => {
  const dx = to[0] - from[0], dz = to[1] - from[1], d = Math.hypot(dx, dz), close = 0.07, steps = Math.max(2, Math.ceil((d - close) / 0.46) + 1);
  return { f0, origin: from, heading: Math.atan2(dx, dz), L: (d - close) / (steps - 1), width: 0.05, steps, height: 1.21, drop: 0.045, close }; };
export const doneAt = (pl: StepPlan, speed = 1) => pl.f0 + (pl.steps * STEP_F) / speed;
const endOf = (pl: StepPlan): [number, number] => [pl.origin[0] + Math.sin(pl.heading) * ((pl.steps - 1) * pl.L + (pl.close ?? 0)), pl.origin[1] + Math.cos(pl.heading) * ((pl.steps - 1) * pl.L + (pl.close ?? 0))];
/** walk, then stand where the walk ended (no pop: the stand takes over once the feet have closed) */
function goStand(key: string, who: Who, pl: StepPlan, f: number, cam: P3, o: SO & WO = {}): Actor {
  const sp = o.speed ?? 1; if (f < doneAt(pl, sp)) return walker(key, who, pl, f, cam, o);
  const e = endOf(pl); return stand(key, who, e[0], e[1], f, cam, o);
}
const laughing = (a: Actor, f: number, k: number, key: string) => { if (k <= 0) return; const r = osc(f + hash(key), 9);
  a.pose.hips = add(a.pose.hips, [0, -0.04 * k * Math.abs(r), 0]); a.pose.lean = [(a.pose.lean?.[0] ?? 0) + 0.06 * k * r, (a.pose.lean?.[1] ?? 0) - 0.06 * k];
  a.pose.face = live({ ...F.laugh, mouthOpen: 0.55 + 0.4 * Math.abs(r) }, f, key); };

// ---------------------------------------------------------------- marks
export const J0 = mk(V9100, 4.3, -0.1);                 // the judge's search spot (the hook)
export const SERV = mk(V9100, 6.8, 1.25);               // the servant in the hook
export const MER_HOOK: [number, number] = [-0.9, BRIDGE.z - 0.3];
export const MER_D: [number, number] = [-0.9, BRIDGE.z - 0.78]; // leaning on the upstream rail (row 6)
export const HOOK_COINS: [number, number][] = [0, 1, 2, 3].map((i) => mk(V9100, 3.55 + (i % 2) * 0.25, -0.42 + i * 0.27));
/** the judge crouched searching, as in the approved hook; the merchant takes the very same pose at the end (the loop) */
function searcher(key: string, who: Who, f: number, cam: P3, o: { dip?: number; face?: Face; at?: [number, number]; hold?: Actor["hold"] } = {}): Actor {
  const at = o.at ?? J0, dip = o.dip ?? 0;
  return stand(key, who, at[0], at[1], f, cam, { off: -0.35, drop: 0.62, lean: [-0.32, 0.12], bend: [-0.45, 0.1], tilt: -0.07, face: o.face ?? { ...F.search, look: [-0.5, -0.6] } as Face, weight: 1,
    hRW: [at[0] + 0.55, 0.62 + 0.03 * osc(f, 47), at[1] - 0.1], hLW: [at[0] - 0.5, 0.12 - 0.14 * dip, at[1] - 0.25], hold: o.hold ?? { R: "torch" } });
}
/** the crowd in the river (row 10 and later): rows downstream of the bridge; only those inside the final crowd frame */
const CROWD: [number, number][] = (() => { const out: [number, number][] = [], c = new THREE.PerspectiveCamera(62, 9 / 16, 0.05, 500); c.position.set(0.5, 4.4, BRIDGE.z + 1.2); c.lookAt(0, 0.6, 34); c.updateMatrixWorld(); c.updateProjectionMatrix();
  for (let r = 0; r < 11; r++) for (let k = 0; k < 4; k++) { if (r < 1 && k > 1) continue; const z = BRIDGE.z + 8.5 + r * 2.6 + (k % 2) * 0.9, x = -HALF + 0.9 + k * 1.75 + Math.sin(r * 2.3 + k) * 0.35;
    const p = new THREE.Vector3(x, groundY(x, z) + 1.3, z).project(c); if (p.x > -0.82 && p.x < 0.82) out.push([x, z]); } return out; })();
function crowd(f: number, cam: P3, from = 0): Actor[] {
  return CROWD.slice(from).map(([x, z], i) => { const key = `cr${i + from}`, who = PUEBLO[(i + from) % PUEBLO.length], k = (i + from) % 3, R = (i + from) % 2 === 1;
    const look = osc(f + i * 13, 70 + (i % 5) * 9);
    return stand(key, who, x, z, f, cam, { off: (k - 1) * 0.5, drop: 0.12 + 0.1 * k + 0.06 * Math.max(0, look), lean: [Math.sin(i * 1.3) * 0.14 + 0.05 * look, 0.06], face: { eyes: i % 4 === 0 ? "O" : "moon", lid: 0.4, mouth: i % 5 === 0 ? "o" : "line", look: [Math.sin(i) * 0.5, -0.6] } as Face,
      hR: R ? [0.7, 1.05 + 0.08 * look, 0.3] : [0.35, -0.15 + 0.1 * look, 0.55], hL: R ? [-0.35, -0.15 + 0.1 * look, 0.55] : [-0.7, 1.05 + 0.08 * look, 0.3], hold: R ? { R: "torch" } : { L: "torch" } }); });
}
export const crowdSize = () => CROWD.length;

// ---------------------------------------------------------------- the cast, frame by frame
export function cast(fIn: number): Cast {
  const f = fIn === THUMB ? THUMB : filmF(fIn), cam = camOf(fIn), s = fIn === THUMB ? "T" : shotAt(f);
  const actors: Actor[] = [], st: St = { coins: [], tableFish: true, tableSalt: true, ripples: [], noria: 0, bucketCoin: -1, silt: 0 };
  const A = (a: Actor) => { actors.push(a); return a; };
  if (s === "T") { // the thumbnail: the judge holding up a coin by torchlight, the merchant laughing on the bridge behind
    const j = A(stand("juez", JUEZ, J0[0] - 0.3, J0[1] + 0.6, 0, cam, { off: -0.2, drop: 0.1, face: { ...F.content, eyes: "moon", lid: 0.45 }, hRW: [J0[0] + 0.3, 1.0, J0[1] + 0.3], hLW: [J0[0] - 0.95, 1.55, J0[1] + 0.45], hold: { R: "torch", L: "coin" } }));
    void j; A(stand("comerciante", COMERCIANTE, MER_HOOK[0], MER_HOOK[1], 0, cam, { off: 0.2, face: F.laugh, hR: [0.62, 0.2, 0.5], hL: [-0.85, 1.65, 0.3] }));
    return { actors, st };
  }
  if (s === "A") {
    // the judge searches: the left hand dips into the water now and then; the servant lifts his bundle on "antorchas"; the merchant laughs on the bridge
    const dip = Math.max(0, osc(f, 38, 1.2)) ** 2;
    A(searcher("juez", JUEZ, f, cam, { dip }));
    if (dip > 0.6) st.ripples.push({ x: J0[0] - 0.5, z: J0[1] - 0.25, t: ((f % 38) / 38) });
    const lift = on(f, 30, 44) * (1 - on(f, 70, 84));
    const sv = A(stand("criado", CRIADO, SERV[0], SERV[1], f, cam, { off: 0.35, face: f < 112 ? F.shock : { ...F.smirk, eyes: "moon" }, hR: [0.62, 0.35 + 0.5 * lift, 0.35], hL: [-0.55, 0.6, 0.45], hold: { R: "bundle" } }));
    // "se había vuelto loco": the free hand circles beside the head (clearly to the side, R7), eyes rolled up
    const loco = on(f, 128, 136) * (1 - on(f, 156, 162));
    if (loco > 0) { const r = osc(f, 10); sv.pose.handL = lerp3(sv.pose.handL, add(sv.pose.hips, dl(sv.pose.turn, -1.1 + 0.14 * r, 1.55 + 0.14 * Math.cos((2 * Math.PI * f) / 10), 0.3)), loco); sv.pose.face = live({ eyes: "big", mouth: "wavy", look: [0.3, 0.9] } as Face, f, "criado"); }
    if (f < 112) { const m = A(stand("comerciante", COMERCIANTE, MER_HOOK[0], MER_HOOK[1], f, cam, { off: 0.2, hR: [0.62, 0.2, 0.5], hL: [-0.85, 1.65, 0.3] })); laughing(m, f, 1, "comerciante"); }
    if (f < 112) HOOK_COINS.forEach((c, i) => st.coins.push({ pos: [c[0], groundY(c[0], c[1]) + 0.09, c[1]], over: true, glint: 0.5 + 0.3 * osc(f + i * 7, 23) }));
    return { actors, st };
  }
  if (s === "B") {
    // the bare room: he shows the patched sleeve ("cáñamo"), pinches salt onto the fish ("sal"), lifts the dried fish ("pescado") and knocks it on the table: it is hard as wood ("seco")
    const T: P3 = [HOUSE.x - 0.12, 0, HOUSE.z - 0.3];
    const j = A(knee("juez", JUEZ, HOUSE.x - 0.25, HOUSE.z - 0.95, f, cam, { off: 0.15, face: F.calm, hR: [0.5, 0.35, 0.45], hL: [-0.5, 0.35, 0.45] }));
    const sleeve = on(f, 226, 240) * (1 - on(f, 258, 266));
    if (sleeve > 0) j.pose.handL = lerp3(j.pose.handL, add(j.pose.hips, dl(j.pose.turn, -0.95, 0.9, 0.35)), sleeve);
    const salt = on(f, 266, 274) * (1 - on(f, 282, 288));
    grip(j, 1, [T[0] - 0.17 + 0.25 * on(f, 274, 280), 0.48 + 0.04 * Math.max(0, osc(f, 4)) * on(f, 274, 281), T[2] + 0.07], salt);
    const lift = on(f, 286, 292) * (1 - on(f, 300, 306));
    if (lift > 0) { const knock = Math.max(0, osc(f - 296, 6)) * on(f, 294, 296) * (1 - on(f, 302, 304)); grip(j, 1, [T[0] + 0.12, 0.62 - 0.17 * knock, T[2] + 0.02], lift); j.hold.R = "fish"; st.tableFish = false;
      j.pose.face = live(f > 296 ? { ...F.content, eyes: "moon", lid: 0.5 } : F.calm, f, "juez"); }
    if (f >= 266 && f < 290) j.pose.face = live({ ...F.calm, lid: 0.55 }, f, "juez");
    return { actors, st };
  }
  if (s === "C") {
    // the bridge at night: he walks across and leans on the downstream rail to look at the water; the purse at his belt swings out over the rail,
    // opens on "abrió" and the ten coins fall into the river ("bolsa")
    const pl = plan(307, [-2.2, BRIDGE.z + 0.55], [0.75, BRIDGE.z + 0.8]);
    const j = A(goStand("juez", JUEZ, pl, f, cam, { speed: 1.5, face: f < 367 ? F.calm : F.shock, look: 0.15 }));
    const lean = on(f, 356, 364); if (lean > 0) { j.pose.lean = [0, 0.16 * lean]; grip(j, -1, [0.45, deckY(0.45) + 0.9, BRIDGE.z + BRIDGE.half], lean * (1 - on(f, 366, 372))); grip(j, 1, [1.05, deckY(1.05) + 0.9, BRIDGE.z + BRIDGE.half], lean); }
    if (f >= 368) grip(j, -1, [0.6, deckY(0.6) + 1.15, BRIDGE.z + BRIDGE.half + 0.2], on(f, 368, 374));
    const hip = bodyW(j, -0.62, 0.42, 0.25), over: P3 = [0.62, deckY(0.62) + 0.98, BRIDGE.z + BRIDGE.half + 0.18], pp = lerp3(hip, over, on(f, 356, 364)); st.purse = { pos: pp, open: on(f, 365, 369) };
    for (let i = 0; i < 10; i++) { const t0 = 368 + i * 1.3, t = (f - t0) / 30; if (t < 0) continue; const x = over[0] + 0.06 * Math.sin(i * 2.1), z = over[2] + 0.1 * t + 0.05 * Math.cos(i * 1.7), y = over[1] - 0.1 - 4.9 * t * t;
      if (y > WATER) st.coins.push({ pos: [x, y, z], over: false, glint: 0.5 }); else if (t < 1.4) st.ripples.push({ x, z, t: Math.min(1, (t - Math.sqrt((over[1] - 0.1) / 4.9)) / 0.6) }); }
    return { actors, st };
  }
  if (s === "C2") {
    // the torch stall: the servant pays and gets a bundle ("antorchas"), the judge rolls up his sleeves ("arremangó"), takes the seller's lit torch
    // and walks down into the river; on "helada" he is in to the shins, shivering
    const sellerAt: [number, number] = [6.15, 3.95], judgeAt: [number, number] = [5.0, 3.55];
    const vd = A(stand("vendedor", VENDEDOR, sellerAt[0], sellerAt[1], f, cam, { off: 0.4, face: F.content, hold: { R: "torch" } }));
    const pass: P3 = [5.48, 2.2, 3.72], gave = f >= 436;
    if (!gave) grip(vd, 1, pass, on(f, 424, 432)); else vd.hold = {};
    const pay = on(f, 398, 404) * (1 - on(f, 410, 416)); grip(vd, -1, [5.6, 2.15, 4.4], pay);
    const sv = A(stand("criado", CRIADO, 5.05, 4.55, f, cam, { off: 0.6, face: F.content, hR: [0.55, 0.5, 0.4], hL: [-0.6, 0.6, 0.45], hold: f >= 408 ? { R: "bundle" } : {} }));
    grip(sv, -1, [5.55, 2.15, 4.4], pay);
    const walkIn = plan(438, judgeAt, [2.9, 2.3]);
    let j: Actor;
    if (f < 438) { j = A(stand("juez", JUEZ, judgeAt[0], judgeAt[1], f, cam, { off: -0.2, face: F.calm }));
      const roll = on(f, 410, 416) * (1 - on(f, 424, 429)); if (roll > 0) { const r = osc(f, 6); j.pose.handR = lerp3(j.pose.handR, add(j.pose.hips, dl(j.pose.turn, -0.25 + 0.06 * r, 0.75, 0.45)), roll); j.pose.handL = lerp3(j.pose.handL, add(j.pose.hips, dl(j.pose.turn, 0.25 - 0.06 * r, 0.65, 0.45)), roll); }
      if (f >= 428) { grip(j, 1, pass, on(f, 428, 436)); if (gave) j.hold.R = "torch"; } }
    else { j = A(walker("juez", JUEZ, walkIn, f, cam, { speed: 1.5, face: f > 472 ? F.cold : F.calm, hold: { R: "torch" }, hR: [0.62, 0.62, 0.2] }));
      if (f > 472) { const sh = 0.05 * osc(f, 3) * (1 - on(f, 486, 492)); j.pose.hips = add(j.pose.hips, [sh, 0, 0]); } }
    if (j.floor < WATER - 0.04) st.ripples.push({ x: j.at[0], z: j.at[2], t: ((f - 440) % 18) / 18 });
    return { actors, st };
  }
  if (s === "D") {
    // the merchant on the bridge, doubled up laughing; he points down at the river and says his line; he slaps his knee on "diez"
    const m = A(stand("comerciante", COMERCIANTE, MER_D[0], MER_D[1], f, cam, { off: 0.15, hR: [0.62, 0.2, 0.5], hL: [-0.62, 0.25, 0.5] }));
    laughing(m, f, f < 548 || f > 586 ? 1 : 0.3, "comerciante");
    const point = on(f, 548, 556) * (1 - on(f, 584, 590)); if (point > 0) m.pose.handR = lerp3(m.pose.handR, add(m.pose.hips, dl(m.pose.turn, 0.95, 0.35, 0.9)), point);
    if (f >= 553 && f < 597) m.pose.face = talking(live({ ...F.laugh, mouthOpen: 0.6 }, f, "comerciante"), f, 553, 597);
    const slap = on(f, 586, 590) * (1 - on(f, 594, 597)); if (slap > 0) m.pose.handL = lerp3(m.pose.handL, add(m.pose.hips, dl(m.pose.turn, -0.45, -0.35, 0.45)), slap);
    return { actors, st };
  }
  if (s === "E") {
    // the search: a stone ("piedras"), the weed swept aside ("algas"), an old sandal ("sandalia"); a frog jumps onto his cap ("rana"), a broken pot ("olla"), three crabs on his fingers ("cangrejos")
    const j = A(searcher("juez", JUEZ, f, cam, { dip: on(f, 600, 610) * (1 - on(f, 612, 616)) + on(f, 632, 640) * (1 - on(f, 650, 655)) + on(f, 662, 670) * (1 - on(f, 672, 676)) + on(f, 718, 724) * (1 - on(f, 726, 730)) }));
    const up = (a: number, b: number, c: number, d: number) => on(f, a, b) * (1 - on(f, c, d));
    const hold = (k: number, h: Hold, y = 0.55) => { if (k <= 0) return; grip(j, -1, [J0[0] - 0.55, y + 0.05 * osc(f, 9), J0[1] - 0.5], k); j.hold.L = h; };
    hold(up(612, 620, 632, 638), "stone"); hold(up(672, 680, 696, 700), "sandal", 0.62); hold(up(726, 734, 746, 750), "pot", 0.6); hold(up(752, 758, 790, 800), "crabs", 0.92);
    if (f >= 640 && f < 656) { const sw = on(f, 640, 652); j.pose.handL = lerp3(j.pose.handL, toL(j.at, j.S, [J0[0] - 0.5 + 0.5 * sw, 0.02, J0[1] - 0.3]), 1); st.ripples.push({ x: J0[0] - 0.4 + 0.4 * sw, z: J0[1] - 0.3, t: (f - 640) / 16 }); }
    if (f >= 683 && f < 696) j.pose.face = live({ ...F.disgust }, f, "juez");
    if (f >= 752) { j.pose.face = live({ eyes: "line", mouth: "teeth", brows: { ang: 0.3, height: 0.08 } } as Face, f, "juez"); j.pose.handL = add(j.pose.handL, [0.06 * osc(f, 3), 0, 0]); }
    // the frog: out of the water in front of him, an arc onto the cap, it sits there
    if (f >= 700) { const t = Math.min(1, (f - 700) / 12), hj = solvePose(j.pose, new THREE.Vector3(...sub(cam, j.at)).normalize()).head, top: P3 = [j.at[0] + hj.x * j.S, j.at[1] + (hj.y + 1.25) * j.S, j.at[2] + hj.z * j.S], a: P3 = [J0[0] - 0.4, WATER, J0[1] - 0.5];
      const p = lerp3(a, top, t); p[1] += 0.45 * Math.sin(Math.PI * t); st.frog = { pos: p, s: 1.3 }; if (t < 0.1) st.ripples.push({ x: a[0], z: a[2], t: (f - 700) / 20 });
      if (f >= 712 && f < 730) j.pose.face = live({ eyes: "big", mouth: "line", look: [0, 1] } as Face, f, "juez"); }
    return { actors, st };
  }
  if (s === "F") {
    // the rumour along the street: pairs whisper (one leans in, the hand cupped beside the mouth), then point at the river; "tesoro": big eyes
    const pairs: [[number, number], [number, number], number][] = [[[7.6, -17.2], [7.95, -16.3], 782], [[7.55, -13.8], [8.0, -13.0], 812], [[7.6, -11.2], [8.0, -10.4], 840], [[7.55, -8.0], [7.95, -7.2], 868]];
    pairs.forEach(([a, b, t0], i) => {
      const told = f >= t0 + 14, tres = on(f, 902, 910);
      const pA = A(stand(`ru${i}a`, PUEBLO[2 * i + 1], a[0], a[1], f, cam, { off: 0.6, lean: [0, 0.12 * on(f, t0, t0 + 6) * (1 - on(f, t0 + 18, t0 + 24))], face: f >= t0 && f < t0 + 20 ? F.whisper : F.blank }));
      const cup = on(f, t0 - 2, t0 + 4) * (1 - on(f, t0 + 18, t0 + 24)); if (cup > 0) pA.pose.handR = lerp3(pA.pose.handR, add(pA.pose.hips, dl(pA.pose.turn, 1.0, 1.55, 0.35)), cup);
      const pB = A(stand(`ru${i}b`, PUEBLO[2 * i + 2], b[0], b[1], f, cam, { off: -0.5, face: told ? F.shock : F.calm }));
      const pt = on(f, 878 + i * 3, 886 + i * 3) * (i === 3 ? 1 : 1 - on(f, 900, 906)); if (pt > 0) { pB.pose.handL = lerp3(pB.pose.handL, add(pB.pose.hips, dl(pB.pose.turn, -1.0, 1.0, 0.6)), pt); pB.pose.head = { turn: (pB.pose.head?.turn ?? 0) + 0.5 * pt, tilt: 0.03 }; }
      if (tres > 0) { pA.pose.face = live(F.big, f, pA.key); pB.pose.face = live(F.big, f, pB.key); }
    });
    return { actors, st };
  }
  if (s === "G") {
    // first the fishermen, then the baker (in a hurry), then two grandmothers hand in hand; then the camera rises on the whole town in the river
    const ent = (key: string, who: Who, t0: number, from: [number, number], to: [number, number], speed = 1, face = F.calm) => { const pl = plan(t0, from, to); if (f < t0) return; A(goStand(key, who, pl, f, cam, { speed, face: f > doneAt(pl, speed) ? { ...F.search, look: [0, -0.7] } as Face : face, hold: { R: "torch" }, hR: [0.65, 1.0, 0.3], drop: 0.15 })); };
    ent("pesc0", PESCADORES[0], 928, [5.6, 10.7], [2.6, 10.9]); ent("pesc1", PESCADORES[1], 934, [5.7, 11.4], [1.7, 11.6]); ent("pesc2", PESCADORES[2], 940, [5.6, 12.1], [3.0, 12.2]); ent("pesc3", PESCADORES[3], 946, [5.8, 12.8], [2.0, 12.9]);
    ent("panadero", PANADERO, 958, [5.6, 13.4], [2.2, 13.4], 1.8, F.content);
    if (f >= 988 && f < 1008) st.ripples.push({ x: 3.4, z: 13.4, t: (f - 988) / 20 });
    ent("abuela0", ABUELAS[0], 984, [5.6, 14.0], [3.1, 14.1], 0.8, F.content); ent("abuela1", ABUELAS[1], 988, [5.6, 14.6], [3.3, 14.8], 0.8, F.content);
    if (f >= 1008) actors.push(...crowd(f, cam)); // the rest of the town is in the river by the time the camera turns to it
    return { actors, st };
  }
  if (s === "H") {
    // he rises with the tenth coin held up against the moon ("moneda"); the merchant wades in and mocks, counting on his fingers; "Pues sí": he nods
    const rise = on(f, 1124, 1146);
    const crouch = searcher("juez", JUEZ, f, cam, { dip: on(f, 1114, 1120) * (1 - on(f, 1120, 1124)) });
    const up = stand("juez", JUEZ, J0[0], J0[1], f, cam, { off: -0.15, face: F.content, hRW: [J0[0] + 0.32, 0.95 + 0.04 * osc(f, 43), J0[1] - 0.2], hLW: [J0[0] - 0.62 + 0.03 * osc(f, 37), 1.95 - 0.35 * on(f, 1185, 1205) + 0.04 * osc(f, 29), J0[1] - 0.15], hold: { R: "torch", L: "coin" } });
    const j = A(rise < 1 ? (rise <= 0 ? crouch : blend(crouch, up, rise)) : up);
    if (rise > 0.5) j.hold = { R: "torch", L: "coin" };
    if (f >= 1199) j.pose.face = live({ ...F.calm, lid: 0.5 }, f, "juez");
    if (f >= 1274) { j.pose.face = talking(live({ ...F.content, eyes: "moon", lid: 0.5 }, f, "juez"), f, 1274, 1287); const nod = Math.max(0, Math.sin(((f - 1276) / 10) * Math.PI)) * on(f, 1276, 1280) * (1 - on(f, 1284, 1287)); j.pose.head = { turn: j.pose.head?.turn ?? 0, tilt: 0.03 - 0.18 * nod }; }
    if (f >= 1168) { const pl = plan(1168, [0.0, 2.6], [0.75, 1.75]); const m = A(goStand("comerciante", COMERCIANTE, pl, f, cam, { face: F.smirk }));
      if (f >= 1213 && f < 1273) { m.pose.face = talking(live(F.smirk, f, "comerciante"), f, 1213, 1273); const cnt = on(f, 1226, 1232) * (1 - on(f, 1262, 1270)); m.pose.handR = lerp3(m.pose.handR, add(m.pose.hips, dl(m.pose.turn, 0.95, 1.1 + 0.08 * osc(f, 8), 0.45)), cnt); }
      if (f >= 1273) m.pose.face = live({ ...F.smirk, mouth: "smile" }, f, "comerciante"); }
    actors.push(...crowd(f, cam).filter((a) => a.at[2] > BRIDGE.z + 9));
    return { actors, st };
  }
  if (s === "I") {
    // the ten lost coins on the bed, seen from above through the water: they shine, dim, go dark ("quemarlas") and the silt covers them
    for (let i = 0; i < 10; i++) { const a = i * 2.4, r = 0.12 + 0.05 * (i % 3); st.coins.push({ pos: [LOST.x + Math.cos(a) * r, groundY(LOST.x, LOST.z) + 0.02, LOST.z + Math.sin(a) * r * 0.8], face: [LOST.x, 5, LOST.z - 1], over: true, dim: on(f, 1330, 1395), glint: 1 - on(f, 1320, 1380) }); }
    st.silt = on(f, 1345, 1400);
    return { actors, st };
  }
  if (s === "J") {
    // the day market: the torch seller's palm full of coins ("vivas": they hop); he flips one to the rice seller ("arroz"), who flips one to the sandal maker ("sandalias"); it goes from hand to hand and ends riding a bucket of the waterwheel ("noria")
    const vd = A(stand("vendedor", VENDEDOR, 6.2, 4.15, f, cam, { off: 0.45, face: F.content, hRW: [5.72, 2.02 + 0.05 * Math.max(0, osc(f - 1438, 7)) * on(f, 1438, 1444) * (1 - on(f, 1452, 1456)), 4.0], hold: { R: "pile" } }));
    vd.hold = { R: "pile" }; const flip = on(f, 1455, 1460) * (1 - on(f, 1466, 1472)); if (flip > 0) vd.pose.handL = lerp3(vd.pose.handL, toL(vd.at, vd.S, reach(vd, -1, [5.6, 2.35, 3.8])), flip);
    const ar = A(stand("arrocero", ARROCERO, RICE.x + 0.62, RICE.z, f, cam, { off: 0.4, face: f >= 1486 ? F.content : F.calm }));
    if (f >= 1480 && f < 1512) { grip(ar, 1, [RICE.x - 0.1, 2.2, RICE.z + 0.1], on(f, 1480, 1488) * (1 - on(f, 1506, 1512))); }
    const sd = A(stand("sandalero", SANDALERO, SANDAL.x + 0.62, SANDAL.z, f, cam, { off: 0.4, face: f >= 1520 ? F.content : F.calm }));
    if (f >= 1515 && f < 1552) grip(sd, 1, [SANDAL.x - 0.15, 2.15, SANDAL.z + 0.1], on(f, 1515, 1522) * (1 - on(f, 1546, 1552)));
    const hands: [string, Who, number, number, number][] = [["mano0", PUEBLO[13], 5.55, -7.0, 1552], ["mano1", PUEBLO[14], 5.35, -8.3, 1569], ["mano2", PUEBLO[17], 5.2, -9.6, 1586]];
    hands.forEach(([key, who, x, z, t]) => { const p = A(stand(key, who, x, z, f, cam, { off: 0.3, face: f >= t ? F.content : F.calm })); grip(p, 1, [x - 0.15, 1.75, z - 0.55], on(f, t - 8, t) * (1 - on(f, t + 12, t + 18))); });
    A(stand("mira0", PUEBLO[21], 7.0, -2.4, f, cam, { off: -0.3, face: F.calm })); A(stand("mira1", PUEBLO[22], 7.1, -3.4, f, cam, { off: 0.3, face: F.content }));
    // the coin: palm → arc → rice seller → arc → sandal maker → three hands → the bucket
    const keysC: [number, P3][] = [[1458, [5.7, 2.15, 3.95]], [1462, [5.6, 2.4, 3.8]], [1488, [RICE.x - 0.1, 2.2, RICE.z + 0.1]], [1506, [RICE.x - 0.1, 2.25, RICE.z + 0.1]], [1522, [SANDAL.x - 0.15, 2.15, SANDAL.z + 0.1]],
      [1546, [SANDAL.x - 0.15, 2.15, SANDAL.z + 0.1]], [1552, [5.4, 1.75, -7.55]], [1569, [5.2, 1.75, -8.85]], [1586, [5.05, 1.75, -10.15]], [1600, [3.6, 0.45, -11.25]]];
    let cp: P3 | undefined; for (let i = 0; i < keysC.length - 1; i++) { const [a, pa] = keysC[i], [b, pb] = keysC[i + 1]; if (f >= a && f < b) { const t = (f - a) / (b - a); cp = lerp3(pa, pb, t); const arc = b - a > 14 ? 1.1 : 0.15; cp[1] += arc * Math.sin(Math.PI * t); } }
    st.noria = ((f - 1404) / 30) * 0.55; if (cp) st.flyCoin = cp; else if (f >= 1600) st.bucketCoin = 4;
    return { actors, st };
  }
  if (s === "K") {
    // he shows the ten coins in his palm ("cuarenta"), nods ("sí"), sweeps a hand towards the town ("mundo"), closes the hand ("nada"); the merchant stops laughing
    const j = A(stand("juez", JUEZ, 1.6, 1.5, f, cam, { off: -0.35, face: F.calm, hRW: [1.28, 0.66, 1.12], hold: { R: "coins" } }));
    if (f >= 1661 && f < 1672) { const nod = Math.sin(((f - 1661) / 11) * Math.PI); j.pose.head = { turn: j.pose.head?.turn ?? 0, tilt: 0.03 - 0.15 * nod }; }
    const sweep = on(f, 1672, 1682) * (1 - on(f, 1694, 1702)); if (sweep > 0) j.pose.handL = lerp3(j.pose.handL, add(j.pose.hips, dl(j.pose.turn, -1.1, 1.2, 0.2)), sweep);
    if (f >= 1700) j.pose.face = live({ ...F.content, eyes: "moon", lid: 0.5 }, f, "juez");
    // "nada": the hand closes on the coins and goes down to the belt
    if (f >= 1704) { j.hold = {}; j.pose.handR = lerp3(j.pose.handR, add(j.pose.hips, dl(j.pose.turn, 0.45, 0.15, 0.45)), on(f, 1704, 1716)); }
    const m = A(stand("comerciante", COMERCIANTE, 0.7, 2.6, f, cam, { off: 0.3, hR: [0.62, 0.2, 0.5], hL: [-0.62, 0.25, 0.5] }));
    const k = 1 - on(f, 1736, 1750); laughing(m, f, k * 0.6, "comerciante"); if (k < 1) m.pose.face = live(k > 0.3 ? { ...F.laugh, mouthOpen: 0.3 * k } : F.blank, f, "comerciante");
    actors.push(...crowd(f, cam).filter((a) => a.at[2] > BRIDGE.z + 9));
    return { actors, st };
  }
  // L: before dawn the river is empty; the merchant comes alone with a torch, stops on the judge's spot and crouches exactly like him (the loop)
  const pl = plan(1774, [3.15, -0.55], J0), done = doneAt(pl);
  if (f < done + 2) A(walker("comerciante", COMERCIANTE, pl, f, cam, { face: F.smirk, hold: { R: "torch" }, hR: [0.62, 0.62, 0.2] }));
  else { const sr = searcher("comerciante", COMERCIANTE, f, cam, { face: { ...F.search, look: [-0.5, -0.6] } as Face }); const st0 = stand("comerciante", COMERCIANTE, J0[0], J0[1], f, cam, { face: F.smirk, hR: [0.62, 0.62, 0.2], hold: { R: "torch" } });
    A(blend(st0, sr, on(f, done + 2, done + 14))); }
  if (f >= 1790) st.ripples.push({ x: actors[0].at[0], z: actors[0].at[2], t: ((f - 1790) % 22) / 22 });
  return { actors, st };
}
/** blend two poses of the same actor (a standing → crouching change) */
function blend(a: Actor, b: Actor, t: number): Actor {
  if (t <= 0) return a; if (t >= 1) return b; const p = a.pose, q = b.pose;
  const pose: Pose3 = { ...q, hips: lerp3(p.hips, q.hips, t), turn: p.turn + wrap(q.turn - p.turn) * t, lean: [mix(p.lean?.[0] ?? 0, q.lean?.[0] ?? 0, t), mix(p.lean?.[1] ?? 0, q.lean?.[1] ?? 0, t)], bend: [mix(p.bend?.[0] ?? 0, q.bend?.[0] ?? 0, t), mix(p.bend?.[1] ?? 0, q.bend?.[1] ?? 0, t)],
    footR: { ...q.footR, p: lerp3(p.footR.p, q.footR.p, t) }, footL: { ...q.footL, p: lerp3(p.footL.p, q.footL.p, t) }, handR: lerp3(p.handR, q.handR, t), handL: lerp3(p.handL, q.handL, t), face: t < 0.5 ? p.face : q.face };
  return { ...b, at: lerp3(a.at, b.at, t), floor: mix(a.floor, b.floor, t), pose, hold: t < 0.5 ? a.hold : b.hold };
}
export { deckY, STALL, NORIA, HALF };

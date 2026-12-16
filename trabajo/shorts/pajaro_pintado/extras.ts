// pajaro_pintado · THE CUSTOMERS, THE BIRDS AND THE COINS: who is on at every frame. Pure functions of the frame, metres for places.
// Comments inside code lines are /* */ only.
import * as THREE from "three";
import { local, type Pose3, type Face } from "../../kit/character/skeleton";
import { clamp, ramp, smooth, mix } from "../../kit/character/motion";
import { HERO, NEIGHBOUR, LADY, CUSTOMERS, type CastMember } from "./cast";
import { BIRD_AT, BIRD, TABLE, STALL_B, PARLOUR, D_SCALE, type P3 } from "./layout";
import type { BirdState } from "./bird";
import type { TurkeyState } from "./turkey";
import type { HatMove } from "./hats";
import { stance, at, k1, setHand, handWorld, loopT, FACE, shut, heroPose, neighbourPose, ladyPose, station, paintAt, pigeonPaint, henPaint, turkeyPaint, scan, PERCH_BIRD, PIGEON, HEN, TURKEY, PAY_15, type Stance } from "./acting";

export type Extra = { i: number; pose: Pose3; hat?: HatMove; bird?: BirdState };
const mixA = (a: number[], b: number[], k: number) => a.map((x, i) => mix(x, b[i], k));
const inMetres = (v: number[]) => v.map((x) => x * D_SCALE);
const holdTwo = (o: Partial<Stance> & { at: [number, number]; turn: number; face: Face }): Pose3 => stance({ handR: [0.24, 0.5, 0.62], handL: [-0.24, 0.5, 0.62], ...o });
const between = (p: Pose3): P3 => p.handR.map((x, i) => ((x + p.handL[i]) / 2) * D_SCALE) as P3;
const COATS = ["#2f8fe0", "#e062b0", "#2eb26a", "#e5432f", "#ffb21c", "#7a5ad8"];
export const inShop = (F: number) => (F >= 191 && F < 313) || (F >= 1108 && F < 1223);
const QUEUE: [number, number][] = Array.from({ length: 15 }, (_, i) => (i === 0 ? [-1.28, -0.72] : [-1.45 + 0.16 * Math.sin(i * 1.9) + (i % 2 ? 0.85 : 0), -1.2 - i * 0.82]) as [number, number]);
const CROWD: [number, number][] = [[-1.42, -0.95], [-0.42, -0.98], [0.46, -0.98], [1.38, -0.98], [-0.92, -1.75], [0.04, -1.8], [0.94, -1.8], [1.8, -1.85], [-1.75, -2.75], [-0.62, -2.95], [0.36, -2.95], [1.3, -2.9], [-1.2, -3.8], [0.0, -3.9], [0.95, -3.85]];

const shopPeople = (F: number): Extra[] => { /* place D: in front of the bird shop; the camera looks towards +x, so they face −x */
  const W = -Math.PI / 2, late = F >= 1108, wow = F >= 277 || late, f = (d: number): Face => (wow ? (F % 60 < 3 + d ? shut(FACE.awe) : FACE.awe) : FACE.smile), E: Extra[] = [];
  const up = late ? 0 : 0.42 * ramp(F, 262, 267) * (1 - ramp(F, 300, 307)), g0 = W + 0.35;
  const p0 = stance({ at: [2.02, -7.45], turn: g0, weight: 1, lean: [0.02, 0.1], head: { turn: W + 0.2, tilt: late ? 0.06 * Math.sin(F / 9) : 0.08 }, handR: late ? [0.2, 0.62, 0.66] : [0.35, 0.5, 0.45], handL: late ? [-0.2, 0.62, 0.66] : up ? [-0.55, 1.2, 0.5] : [-0.35, 0.55, 0.5], face: late ? (Math.floor((F - 1108) / 14) % 2 ? FACE.awe : FACE.smile) : f(0) }), h = between(p0);
  E.push({ i: 0, pose: p0, hat: { up, tilt: up * 0.6 }, bird: late ? { pos: [h[0], h[1] - 0.02, h[2]], h: 0.36, turn: W + 0.2, paint: 1, look: [0.5, 0], squash: 1 + 0.02 * Math.sin(F / 4) } : undefined });
  E.push({ i: 1, pose: stance({ at: [2.04, -5.35], turn: W - 0.35, weight: -1, lean: [0.02, -0.08], head: { turn: W - 0.2, tilt: late ? 0.06 * Math.sin(F / 9 + 2) : -0.08 }, handR: late ? [0.5, 1.02, 0.6] : [0.2, 0.72, 0.6], handL: [-0.2, 0.72, 0.6], face: f(2) }) });
  if (!late) E.push({ i: 2, pose: stance({ at: [1.96, -4.5], turn: W - 0.3, weight: 1, hipY: 1.08, head: { turn: W - 0.2, tilt: 0.1 }, handR: [0.5, 1.0, 0.55], handL: [-0.35, 0.45, 0.45], face: f(1) }) }, { i: 3, pose: stance({ at: [2.0, -8.35], turn: W + 0.4, weight: -1, head: { turn: W + 0.25, tilt: -0.05 }, handR: [0.2, 0.7, 0.6], handL: [-0.2, 0.7, 0.6], face: f(3) }) });
  return E; };

const queuePeople = (F: number): Extra[] => QUEUE.map((q, k) => { /* revealed when the tail closes */
  const hop = 0.03 * Math.max(0, Math.sin(F / 5 + k * 1.3)), up = k % 3 === 1;
  if (k === 0) { const p = holdTwo({ at: q, turn: 0.35, weight: 1, lean: [0.02, 0.04], head: { turn: 0.3, tilt: k1(F, [[990, 0.02], [1074, 0.14], [1091, -0.12]]) }, face: at(F, [[990, FACE.smile], [1072, shut(FACE.ask)], [1074, FACE.ask]]) }), h = between(p);
    return { i: 0, pose: p, bird: { pos: [h[0], h[1] - 0.02, h[2]] as P3, h: 0.4, turn: 0.2, paint: 1, paintCol: "#2f8fe0", look: [0.1, 0.1] as [number, number], lid: F >= 1086 && F < 1091 ? 1 : 0.12 } }; }
  return { i: k % 8, pose: stance({ at: q, turn: 0.15 * Math.sin(k * 2), weight: k % 2 ? 1 : -1, hipY: 1.1 + hop, lean: [0.05 * Math.sin(k * 3), 0.02], head: { turn: 0.1 * Math.sin(k), tilt: 0.1 * Math.sin(k * 2.2 + Math.floor(F / 14)) }, handR: up ? [0.45, 1.12 + hop * 2, 0.6] : [0.3, 0.6, 0.55], handL: k % 3 === 2 ? [-0.45, 1.1 + hop * 2, 0.6] : [-0.3, 0.6, 0.55], face: [FACE.smile, FACE.happy, FACE.awe][k % 3] }) }; });

const payer = (F: number): Extra => { const pay = ramp(F, 1404, 1412), gone = F >= 1433, back = ramp(F, 1433, 1439);
  const p = stance({ at: [1.23, -0.64], turn: -0.35, weight: 1, hipY: mix(1.12, 1.07, back), lean: [mix(-0.04, 0.08, back), mix(0.06, -0.02, back)], head: { turn: -0.2, tilt: gone ? 0.14 : 0.06 * Math.sin(F / 6) }, handR: [0.3, 0.6, 0.55], handL: [mix(-0.3, -0.4, back), mix(0.6, 1.0, back), 0.57], face: at(F, [[1327, FACE.happy], [1403, FACE.smile], [1433, FACE.awe]]) });
  const r = inMetres(p.handR); setHand(p, "R", mixA(mixA(r, [PAY_15[0] + 0.03, PAY_15[1] + 0.09, PAY_15[2]], pay), [r[0], r[1] + 0.12, r[2]], back)); return { i: 0, pose: p }; };

const crowdPeople = (F: number): Extra[] => CROWD.map(([x, z], k) => { /* proud, then wet, then furious */
  const wet = F >= 1497 + (k % 4) * 2, mad = F >= 1577 + (k % 5) * 2, sh = mad ? 0.17 * Math.sin(F * 1.35 + k * 1.7) : 0, right = k % 2 === 0 || k === 3, u = mad ? 1.56 : 0.95, sd = mad ? 0.78 : 0.52, fr = mad ? 0.5 : 0.6, g = x > 0.4 ? -0.25 : x < -0.9 ? 0.25 : 0;
  const p = stance({ at: [x, z], turn: g, weight: k % 2 ? 1 : -1, hipY: 1.1 + (mad ? 0.03 * Math.abs(Math.sin(F * 0.42 + k)) : 0), lean: [0.04 * Math.sin(k * 3), mad ? 0.1 : wet ? -0.04 : 0], head: { turn: g, tilt: mad ? 0.07 * Math.sin(F * 0.42 + k * 2) : 0.06 * Math.sin(k) }, handR: right ? [sd, u + sh, fr] : [0.34, mad ? 0.62 : 0.45, 0.5], handL: right ? [-0.34, mad ? 0.62 : 0.45, 0.5] : [-sd, u + sh, fr],
    face: mad ? (k % 3 === 1 ? { ...FACE.angry, mouth: "o", mouthScale: 2.3, mouthOpen: 1.5 } : k % 3 === 2 ? { ...FACE.angry, eyes: "chevron" } : FACE.angry) : wet ? (k % 2 ? FACE.awe : FACE.fear) : FACE.smile });
  const h = handWorld(p, right ? "R" : "L"), wash = clamp((F - 1500 - k * 2) / 60);
  return { i: k % 8, pose: p, bird: { pos: [h.x, h.y + 0.02, h.z], h: k < 4 && mad ? 0.48 : 0.42, turn: g + 0.1 * Math.sin(k), roll: mad ? sh * 2.2 : 0, paint: 1 - 0.97 * wash, paintCol: COATS[k % 6], look: [0, mad ? -0.4 : 0.2], eye: mad ? 1.25 : 1, pupil: mad ? 0.7 : 1, lid: wet && !mad ? 0.45 : 0, flap: mad ? 0.5 + 0.5 * Math.sin(F * 1.1 + k) : 0 } }; });

export const extras = (F: number): Extra[] => (inShop(F) ? shopPeople(F) : F >= 990 && F < 1108 ? queuePeople(F) : F >= 954 && F < 990 ? queuePeople(F).slice(0, 1) : F >= 1327 && F < 1448 ? [payer(F)] : F >= 1448 && F < 1654 ? crowdPeople(F) : []);

// ------------------------------------------------------------------ the actors of a frame
export type On = { id: string; who: CastMember; pose: Pose3; hat?: HatMove; w: number };
export const heroOn = (F: number) => !inShop(F) && !(F >= 607 && F < 760);
export const neighbourOn = (F: number) => F < 191 || (F >= 313 && F < 425) || (F >= 860 && F < 1108) || F >= 1654;
export const ladyOn = (F: number) => F >= 425 && F < 860;
export const actorsAt = (F: number): { on: On[]; extra: Extra[] } => {
  const on: On[] = [], add = (who: CastMember, pose: Pose3, hat?: HatMove, id = who.id) => on.push({ id, who, pose, hat, w: who.style.width ?? 1 }), arc = (a: number, b: number) => Math.sin(Math.PI * clamp((F - a) / (b - a)));
  if (heroOn(F)) add(HERO, heroPose(F), { up: 1.3 * arc(985, 1005), tilt: 0.9 * arc(985, 1005) });
  if (neighbourOn(F)) add(NEIGHBOUR, neighbourPose(F), F >= 985 && F < 1010 ? { up: 1.5 * arc(985, 1010), side: -0.8 * arc(985, 1010) } : undefined);
  if (ladyOn(F)) add(LADY, ladyPose(F), { up: 0.5 * arc(754, 764) });
  const extra = extras(F); extra.forEach((e, k) => add(CUSTOMERS[e.i], e.pose, e.hat, `extra${k}`));
  return { on, extra }; };

// ------------------------------------------------------------------ THE BIRDS (besides the customers' ones)
export type Birds = { hero?: BirdState; pigeon?: BirdState; hen?: BirdState; turkey?: TurkeyState; row?: BirdState[]; star?: BirdState };
export const birdsAt = (F: number): Birds => {
  const b: Birds = {}, t = loopT(F);
  if (F < 191 || F >= 1654) { const up = F >= 53 && F < 191; b.hero = { ...PERCH_BIRD, paint: paintAt(F), look: up ? at<[number, number]>(F, [[53, [0.1, 0.1]], [98, [-0.9, 0.2]]]) : [-0.25, -0.75 + 0.25 * Math.sin((t / 22) * Math.PI * 2)], cross: up ? 0 : 0.6, squash: 1 + 0.012 * Math.sin((t / 22) * Math.PI * 2), lid: F >= 76 && F < 80 ? 1 : F >= 120 && F < 191 ? 0.45 : 0 }; }
  else if (F >= 313 && F < 425) { const tick = F >= 369 && F < 409, pr = ramp(F, 410, 415); b.hero = { ...PERCH_BIRD, paint: paintAt(F), look: tick ? [0, -0.8] : F >= 330 && F < 369 ? [-0.8, 0.4] : [0.1, 0.2], cross: tick ? 0.8 : 0, squash: (tick ? 1 + 0.025 * Math.sin(F * 1.6) : 1) * (1 + 0.07 * pr), eye: tick ? 1.2 : 1, lid: pr * 0.5, flap: 0.35 * pr }; }
  else if (F >= 425 && F < 607) b.hero = { pos: [0.98, TABLE.top + 0.12, STALL_B - 0.02], h: 0.41, turn: -0.1, paint: 1, look: F < 470 ? [0, 0.5] : F < 517 ? [0, 0.8 * scan(F)] : [-0.8, 0.1], lid: F >= 590 ? 0.5 : F >= 540 && F < 543 ? 1 : 0, squash: 1 + 0.01 * Math.sin(F / 5) };
  else if (F >= 607 && F < 860) { const [cx, cy, cz] = PARLOUR.cage, lie = ramp(F, 706, 711), br = Math.sin(((F - 712) / 34) * Math.PI * 2);
    b.hero = { pos: [PARLOUR.x + cx, cy + 0.12, cz], h: 0.41, turn: -0.15, paint: 1, lying: lie, squash: lie ? 1 + 0.03 * br : 1 + 0.01 * Math.sin(F / 6), look: at<[number, number]>(F, [[607, [-0.8, 0]], [626, [0.8, 0]], [640, [0, 0.6]], [662, [-0.7, 0.1]], [680, [0.6, -0.4]]]), lid: lie ? 1 : F >= 650 && F < 653 ? 1 : F >= 684 ? 0.6 : F >= 640 ? 0.3 : 0, flap: lie * (0.25 + 0.12 * br) }; }
  else if (F >= 860 && F < 1108) { const s = station(F);
    if (s === "pigeon") b.pigeon = { ...PIGEON, paint: pigeonPaint(F), paintCol: "#2f8fe0", paintCol2: "#e062b0", look: F < 896 ? [-0.6, 0.3] : [0, -0.7], cross: F < 896 ? 0 : 0.7, squash: 1 + 0.02 * Math.sin(F * 1.3) };
    if (s === "hen") b.hen = { ...HEN, paint: henPaint(F), paintCol: "#2eb26a", paintCol2: "#ffb21c", look: [0, -0.7], cross: 0.8, eye: 1.15, squash: 1 + 0.025 * Math.sin(F * 1.5), flap: 0.2 + 0.2 * Math.sin(F * 1.2) };
    if (s === "turkey") { const op = F < 985 ? 0.02 : F < 991 ? 1.08 * smooth((F - 984) / 6) : F < 1002 ? 1.08 - 0.08 * ramp(F, 991, 995) : 1 - 0.8 * ramp(F, 1002, 1012), pop = F >= 984 && F < 1004;
      b.turkey = { ...TURKEY, open: op, paint: turkeyPaint(F), look: F < 983 ? [-0.5, -0.6] : [0, 0.3], cross: F < 983 ? 0.5 : 0, eye: pop ? 1.35 : 1.1, pupil: pop ? 0.6 : 1, squash: F >= 982 && F < 985 ? 0.9 : F >= 985 && F < 990 ? 1.08 : 1 + 0.01 * Math.sin(F / 3), flap: pop ? 0.9 : 0 }; } }
  else if (F >= 1223 && F < 1327) { const peck = F >= 1246 && F < 1274, dip = peck ? Math.max(0, Math.sin(((F - 1246) / 7) * Math.PI)) ** 0.7 : 0, wild = F >= 1276, j = wild ? (F % 2 ? 1 : -1) * 0.012 : 0;
    b.hero = { pos: [BIRD_AT[0] + j, BIRD_AT[1] + (wild ? 0.05 * Math.abs(Math.sin((F - 1276) * 0.55)) : 0), BIRD_AT[2]], h: BIRD.h, turn: -0.25, paint: 1, pitch: 0.12 + 0.5 * dip, look: wild ? [0, 0] : [-0.4, -0.7], eye: wild ? 1.5 + 0.12 * Math.sin(F * 1.9) : 1.05, pupil: wild ? 0.42 : 1, flap: wild ? 0.9 + 0.6 * Math.sin(F * 1.5) : 0, squash: wild ? 1 + 0.06 * Math.sin(F * 1.1) : 1, roll: j * 4 }; }
  else if (F >= 1327 && F < 1448) b.row = [0, 1, 2, 3].map((i): BirdState => { const ko = 1431 + i * 2, up = F < ko, ph = ((F + i * 4) % 12) / 12, l = ramp(F, ko, ko + 4);
    return { pos: [0.2 + i * 0.3, TABLE.top + 0.005 + (up ? (F < 1403 ? 0.16 : 0.1) * Math.sin(Math.PI * ph) * (i % 2 ? 1 : 0.8) : 0), 0.1 + (i % 2) * 0.04], h: 0.38, turn: i < 2 ? 0.1 : -0.1, paint: 1, paintCol: ["#ffd21c", "#2f8fe0", "#e5432f", "#2eb26a"][i], paintCol2: [undefined, "#e062b0", "#ffb21c", "#ffd21c"][i], lying: l, lid: up ? 0 : 1, eye: up ? 1.25 : 1, pupil: up ? 0.6 : 1, flap: up ? 0.6 + 0.6 * Math.sin(ph * Math.PI * 2) : 0.85 - 0.5 * l, squash: up ? (ph < 0.12 || ph > 0.9 ? 0.86 : 1.06) : 1, look: [0, 0.2] }; });
  else if (F >= 1448 && F < 1654) { const w = clamp((F - 1500) / 70); b.turkey = { pos: [1.62, 0.005, 0.02], h: 0.98, turn: -0.35, open: mix(0.2, 0.02, ramp(F, 1504, 1520)), paint: 1 - 0.95 * w, wash: w, lid: w > 0.2 ? 0.5 : 0, look: [-0.4, w > 0.2 ? -0.3 : 0.3] }; }
  if (inShop(F)) b.star = { pos: [2.6, 0.77, -6.42], h: 0.74, turn: -Math.PI / 2, paint: 0, squash: 1 + 0.015 * Math.sin(F / 5), flap: 0.15 + 0.12 * Math.sin(F / 7), look: [0.6 * Math.sin(F / 25), 0.1], lid: F % 70 < 3 ? 1 : 0.12 };
  return b; };

/** row 11: the queue's coins fly into his two palms and pile up */
export const coinRain = (F: number, pR: THREE.Vector3, pL: THREE.Vector3): { p: P3; r: P3 }[] => { const out: { p: P3; r: P3 }[] = []; if (F < 1016 || F >= 1108) return out;
  for (let i = 0; i < 22; i++) { const land = 1030 + i * 2.1, q = (F - (land - 15)) / 15, to = i % 2 ? pR : pL, k = Math.floor(i / 2); if (q < 0) continue; const tx = to.x + 0.018 * Math.sin(i * 2.3), ty = to.y + 0.045 + 0.017 * k, tz = to.z + 0.015 * Math.cos(i * 1.7);
    if (q >= 1) { out.push({ p: [tx, ty, tz], r: [0.12 * Math.sin(i), 0, 0.12 * Math.cos(i * 2)] }); continue; }
    out.push({ p: [mix(i % 2 ? -1.5 : 1.0, tx, q), mix(1.3, ty, q) + 1.44 * q * (1 - q), mix(-0.9 - (i % 4) * 0.2, tz, q)], r: [q * 9 + i, 0, q * 7] }); }
  return out; };
void local;

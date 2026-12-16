// water_on_sand · THE ACTING: the pose of each character as a PURE function of the frame (no three.js scene, no browser).
// Everything in D (head widths), in the space of the characters' group (world metres / D_SCALE; y = 0 is the sand).
// What each hand carries is returned too (`carry`), so the scene puts the 3D object on the hand and the checkers can measure it.
// The tow ropes are built here too (ropePoints): through the hands of whoever holds each rope at that frame.
// Frames come from audio/words_es.json (see PRODUCTION_SHEET.md). Block 1 = rows 1-5 (f0-594), block 2 = rows 6-10 (f595-1131).
import { local, type Pose3, type V3, type Face } from "../../kit/character/skeleton";
import { blinkAt, ramp, mix, smooth, clamp, stepWalk, talk, type Word } from "../../kit/character/motion";
import type { Style3 } from "../../kit/character/build";
import { HERO, OVERSEER, OVERSEER_LAUGH, HELPER, WORKERS, type CastMember } from "./cast";
import { HERO_AT, OVERSEER_AT, HELPER_AT, WORKERS_AT, HERO_SIDE_AT, OVERSEER_ROPE_AT, OVERSEER7_AT, HELPER_SIDE_AT, castCam, m2D, D_SCALE, B4, EZ, E_STRIDE, MUD } from "./layout";
import { PULLERS, SIDE_OFF, ropeX, beamPoint, heave, spent, sagK, modeOf, pulling, crewDZ, fall4, JOG_F, JOG_STEPS, STUMBLE_F, TRIPS, type Puller, type P } from "./crew";
import { CAPTIONS } from "./captions_es";

const D2 = (p: [number, number]): [number, number] => [m2D(p[0]), m2D(p[1])];
const toD = (q: number[]): V3 => [q[0] / D_SCALE, q[1] / D_SCALE, q[2] / D_SCALE];
const toM = (q: number[]): P => [q[0] * D_SCALE, q[1] * D_SCALE, q[2] * D_SCALE];
const CAM = castCam(30).pos.map(m2D) as V3;   // reference camera for the BODY turns (the face always turns to the real camera by itself)
const towards = (p: [number, number], q: [number, number]) => Math.atan2(q[0] - p[0], q[1] - p[1]);
const faceCam = (p: [number, number]) => towards(p, [CAM[0], CAM[2]]);
const dl = (turn: number, right: number, up: number, front: number): V3 => local([0, 0, 0], turn, right, up, front);
const mixV = (a: V3, b: V3, t: number): V3 => [mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t)];
/** a face that changes IN ONE FRAME on its frame (acting_and_poses §3): list of [frame, face] */
const faceTrack = (f: number, track: [number, Face][]) => { let c = track[0][1]; for (const [k, x] of track) if (f >= k) c = x; return c; };
/** a pose hold: 0 before a, in over `inF` frames (eased), 1 after; out again from b over `outF` */
const hold = (f: number, a: number, inF: number, b = Infinity, outF = 8) => ramp(f, a, a + inF) * (Number.isFinite(b) ? 1 - ramp(f, b, b + outF) : 1);
/** three laugh poses of ~6 f each (acting §4), 2 f between them; phase shifts the cycle */
const laughStep = (f: number, phase: number) => { const t = ((f + phase) % 24 + 24) % 24, i = Math.floor(t / 8), q = smooth((t % 8) / 2);
  const P_ = [[-0.1, 0.04], [0.06, -0.03], [-0.04, -0.07]]; const a = P_[i], b = P_[(i + 2) % 3]; return [mix(b[0], a[0], q), mix(b[1], a[1], q)] as [number, number]; };
/** row 10 ("toda la multitud se inclina hacia delante", f1047…): everyone leans towards the man, +2 f after one another */
const leanIn = (f: number, at: [number, number], order: number): [number, number] => {
  const k = hold(f, 1047 + 2 * order, 6), d = [HS[0] - at[0], HS[1] - at[1]], l = Math.hypot(d[0], d[1]) || 1; return [(d[0] / l) * 0.16 * k, (d[1] / l) * 0.16 * k]; };
const WIDE: Face = { eyes: "O", mouth: "line", brows: { ang: -0.05, height: 0.06 } };

/** a resting stance (as in the example): weight on one leg, the free foot open and a little forward */
type Stance = { at: [number, number]; turn: number; weight?: 1 | -1; open?: number; hipY?: number; lean?: [number, number]; bend?: [number, number]; head?: Pose3["head"];
  handR: V3; handL: V3; elbowR?: V3; elbowL?: V3; face: Face };
export function stance(o: Stance): Pose3 {
  const g = o.turn, w = o.weight ?? 1, c = local([o.at[0], o.hipY ?? 1.12, o.at[1]], g, 0.1 * w, 0, 0), floor: V3 = [o.at[0], 0.034, o.at[1]];
  const support = { p: local(floor, g, 0.3 * w, 0, 0), heading: g - 0.6 * w }, free = { p: local(floor, g, -(0.36 + (o.open ?? 0)) * w, 0.12, 0.22), heading: g + 0.55 * w, toe: 0.45 };
  const kneeA = dl(g, 0.9 * w, 0, 0.45), kneeB = dl(g, -0.25 * w, 0, 1);
  return { hips: c, turn: g, lean: o.lean, bend: o.bend, head: o.head, footR: w > 0 ? support : free, footL: w > 0 ? free : support, kneePoleR: w > 0 ? kneeA : kneeB, kneePoleL: w > 0 ? kneeB : kneeA,
    handR: local(c, g, ...o.handR), handL: local(c, g, ...o.handL), elbowPoleR: o.elbowR, elbowPoleL: o.elbowL, face: o.face };
}
/** sitting on the sand after a fall: bottom on the ground, legs forward (legsUp 1 = feet in the air), hands behind on the sand (or up, flailing) */
function sitPose(at: [number, number], turn: number, face: Face, legsUp: number, flail = 0): Pose3 {
  const c: V3 = [at[0], 0.16, at[1]], floor: V3 = [at[0], 0.034, at[1]];
  const foot = (s: number) => ({ p: local(floor, turn, 0.24 * s, 0.75 * legsUp, 1.05 - 0.25 * legsUp), heading: turn + 0.25 * s, toe: 0.3 * legsUp });
  const handG = (s: number) => local(c, turn, 0.62 * s, -0.08, -0.35), handU = (s: number) => local(c, turn, 0.8 * s, 1.35, 0.15);
  return { hips: c, turn, lean: [-Math.sin(turn) * 0.28, -Math.cos(turn) * 0.28], head: { turn, tilt: 0.06 }, footR: foot(1), footL: foot(-1),
    kneePoleR: dl(turn, 0.3, 1, 0.6), kneePoleL: dl(turn, -0.3, 1, 0.6), handR: mixV(handG(1), handU(1), flail), handL: mixV(handG(-1), handU(-1), flail),
    elbowPoleR: dl(turn, 1, -0.3, -0.5), elbowPoleL: dl(turn, -1, -0.3, -0.5), face };
}
/** blend two poses (positions only; feet, hands, hips): for the 5-frame fall */
const blendPose = (a: Pose3, b: Pose3, t: number): Pose3 => ({ ...(t < 0.5 ? a : b), hips: mixV(a.hips, b.hips, t), handR: mixV(a.handR, b.handR, t), handL: mixV(a.handL, b.handL, t),
  footR: { ...b.footR, p: mixV(a.footR.p, b.footR.p, t) }, footL: { ...b.footL, p: mixV(a.footL.p, b.footL.p, t) },
  lean: [mix(a.lean?.[0] ?? 0, b.lean?.[0] ?? 0, t), mix(a.lean?.[1] ?? 0, b.lean?.[1] ?? 0, t)] });

export type Carry = { what: "jug" | "staff" | "bucket" | "rope"; hand: V3; /** jug / bucket tilt (rad, 0 = upright) */ tilt?: number; /** bucket: water gushing out (0..1) */ gush?: number; /** facing of the carrier */ turn: number; /** jug: water runs out */ pour?: boolean };
export type Actor = { id: string; style: Style3; on: (f: number) => boolean; pose: (f: number) => Pose3; carry: (f: number) => Carry[] };
const always = () => true;

// ======================================================================== THE MAN WITH THE JUG
// rows 1-5 he pours where he stands; from the cross-fade (f607) he stands at the start of his walk; "Solo camina" (f740) four steps
// forward, pouring, so the dark strip grows; after the "Entonces," cut (f802) he has stepped off the track and watches.
const H = D2(HERO_AT), H_TURN = faceCam(H) - 0.15, WALK_HD = 0.05, HS = D2(HERO_SIDE_AT);
const HERO_WALK = { f0: 740, origin: H, heading: WALK_HD, L: 0.64, width: 0.17, steps: 4, height: 1.12, drop: 0.05 };
const HERO_CALM: Face = { ...HERO.face, mouth: "line", lid: 0.6, brows: { ang: -0.02, height: 0 } };
const HERO_DEADPAN: Face = { ...HERO.face, mouth: "line", lid: 0.72, brows: { ang: 0.0, height: -0.01 }, mouthTilt: 0 };
const HERO_SMUG: Face = { ...HERO.face, mouth: "smirk", mouthTilt: 0.16, lid: 0.55, brows: { ang: -0.1, height: 0.03 } };
const HERO_ASK: Face = { ...HERO.face, mouth: "o", mouthOpen: 0.3, mouthScale: 0.6, lid: 0.3, brows: { ang: -0.16, height: 0.09 } };   /* "¿Pero por qué?": brows up, small o */
const HERO_TINY: Face = { ...HERO.face, mouth: "smile", mouthScale: 0.55, lid: 0.5, brows: { ang: -0.08, height: 0.02 } };
const heroFace = (f: number): Face => ({ ...faceTrack(f, [[0, HERO.face], [56, HERO_CALM], [149, HERO_DEADPAN], [176, HERO_SMUG], [198, HERO_CALM], [646, HERO_DEADPAN],
  [710, HERO_CALM], [778, HERO_SMUG], [802, HERO_CALM], [865, { ...HERO_SMUG, mouthTilt: 0.22 }], [1040, HERO_CALM], [1103, HERO_TINY], [1132, HERO_ASK]]), blink: blinkAt(f, [74, 310, 520, 700, 840, 1000]) });
const heroWalking = (f: number) => f >= 607 && f < 802;
/** off the track (f802…): body towards the wide camera on his left (row 9-10), then on "nadie" (f1103) a 2-frame turn to the close-up camera */
const heroSideTurn = (f: number) => mix(towards(HS, D2([-6.2, 11.5])), towards(HS, D2([-2.1, 8.3])), clamp((f - 1100) / 2));
const heroHips = (f: number): V3 => (heroWalking(f) ? stepWalk(HERO_WALK, f).hips : [H[0], 1.12, H[1]]);
const heroHandR = (f: number): V3 => {
  if (f >= 802) { const u = smooth((f - 1136) / 6);   /* row 11: he lifts the jug forward to tip it */
    return local([HS[0], 1.12, HS[1]], heroSideTurn(f), 0.52 + 0.08 * u, 0.3 + 0.32 * u, 0.12 + 0.2 * u); }
  const h = heroHips(f), turn = heroWalking(f) ? WALK_HD : H_TURN, base: V3 = heroWalking(f) ? [h[0], 1.12, h[2]] : [H[0] + 0.1 * Math.cos(H_TURN), 1.12, H[1] - 0.1 * Math.sin(H_TURN)];
  return local(base, turn, 0.95, 0.8 + 0.02 * Math.sin(f * 0.21), 0.3);
};
export const heroPose = (f: number): Pose3 => {
  if (f >= 802) { const t = heroSideTurn(f);
    return stance({ at: HS, turn: t, weight: 1, open: 0.05, lean: [0, 0.02], head: { turn: t + 0.15, tilt: f >= 1132 ? 0.16 : f >= 1103 ? 0.08 : 0.03 }, handR: [0.52 + 0.08 * smooth((f - 1136) / 6), 0.3 + 0.32 * smooth((f - 1136) / 6), 0.12 + 0.2 * smooth((f - 1136) / 6)], handL: [-0.34, 0.4, -0.04],
      elbowR: dl(t, 1, -0.3, -0.2), elbowL: dl(t, -1.2, 0.2, -0.4), face: heroFace(f) }); }
  if (heroWalking(f)) { const w = stepWalk(HERO_WALK, f), t = WALK_HD, hand = heroHandR(f);
    return { hips: w.hips, turn: t, lean: [0, 0.05 + 0.03 * w.env], head: { turn: t + 0.2, tilt: 0.04 }, footR: w.footR, footL: w.footL, kneePoleR: dl(t, 0.3, 0, 1), kneePoleL: dl(t, -0.3, 0, 1),
      handR: hand, handL: local(w.hips, t, -0.34, 0.4, -0.04), elbowPoleR: dl(t, 1, -0.5, -0.2), elbowPoleL: dl(t, -1.2, 0.2, -0.4), face: heroFace(f) }; }
  return stance({ at: H, turn: H_TURN, weight: -1, open: 0.05, lean: [0.0, 0.07], bend: [0, 0.04],
    head: { turn: 0.25, tilt: f >= 176 && f < 198 ? 0.09 : 0.04, dy: 0.01 * Math.sin(f * 0.13) }, handR: [0.95, 0.8 + 0.02 * Math.sin(f * 0.21), 0.3], handL: [-0.34, 0.4, -0.04],
    elbowR: dl(H_TURN, 1, -0.5, -0.2), elbowL: dl(H_TURN, -1.2, 0.2, -0.4), face: heroFace(f) });
};
/** where the stream hits the sand (m): the wet strip grows to it (it only moves forward) */
export const streamLand = (f: number): P => { const h = toM(heroHandR(Math.min(f, 801))); return [h[0] - 0.16, 0.04, h[2]]; };

// ======================================================================== THE OVERSEER
// row 2: points and bursts out laughing; row 6 (noon): grins and says his line «¡Echa toda el agua que quieras, la piedra no se moverá!»
// (mouth on the syllables, finger wag and head shake on "no se moverá"); row 7: arms crossed; "Entonces," he grabs the head of rope 0
// to show them how it's done, laughing; "afloja" (f1001) the rope goes slack in his hands and he falls on his bottom.
const O = D2(OVERSEER_AT), O_TURN = mix(faceCam(O), towards(O, H), 0.35), OR = D2(OVERSEER_ROPE_AT), OR_TURN = Math.PI;
const POINT_F = 99, LAUGH_F = 106, LAUGH_END = 198, GRAB_F = 802, SLACK_F = 1001;
const O7 = D2(OVERSEER7_AT), O7_TURN = towards(O7, D2([-3.9, 9.9])) + 0.35;   /* faces the row-7 camera (a card seen from behind shows only the wig) */
const QUOTE: Word[] = CAPTIONS.flat().filter((w) => w.f0 >= 628 && w.f0 < 700).map((w) => ({ t: w.t.replace(/[«»¡!¿?,.]/g, ""), f0: w.f0, f1: w.f1 }));
const OVERSEER_GRIN: Face = { ...OVERSEER.face, mouth: "smile", mouthScale: 1.1, lid: 0.45, brows: { ang: 0.15, height: 0.04 } };
const OVERSEER_SHOCK: Face = { eyes: "O", mouth: "o", mouthOpen: 0.9, brows: { ang: -0.1, height: 0.09 } };
const overseerHandR = (f: number): V3 => {
  if (f >= GRAB_F) return D2xyz(-3.5, 1.08, 10.0);   /* the staff stays planted in the sand behind him */
  if (f >= 710) return local([O7[0], 1.12, O7[1]], O7_TURN, -0.2, 0.9, 0.34);   /* arms crossed, staff hugged */
  const sh = f >= LAUGH_F && f < LAUGH_END ? 0.06 * laughStep(f, 0)[1] / 0.07 : 0; return local([O[0], 1.12, O[1]], O_TURN, 0.55, 0.5 + sh, 0.2); };
function D2xyz(x: number, y: number, z: number): V3 { return [x / D_SCALE, y / D_SCALE, z / D_SCALE]; }
const pointAt: V3 = (() => { const d = [H[0] - O[0], H[1] - O[1]], l = Math.hypot(d[0], d[1]); return [O[0] + (d[0] / l) * 1.25, 2.05, O[1] + (d[1] / l) * 1.25]; })();
/** the overseer's hands on rope 0 (m), tug-of-war like the men */
const overseerRopeHands = (f: number): P[] => { const z = OVERSEER_ROPE_AT[1] - 0.42, y = 0.8 + 0.03 * laughStep(f, 3)[1] / 0.07; return [[ropeX(0, z), y, z], [ropeX(0, z + 0.22), y - 0.03, z + 0.22]]; };
const overseerTug = (f: number): Pose3 => { const [lx, lz] = laughStep(f, 0);
  const p = stance({ at: OR, turn: OR_TURN, weight: -1, open: 0.22, hipY: 1.06, lean: [lx * 0.6, 0.22 + lz], bend: [0, 0.04], head: { turn: OR_TURN, tilt: -0.04 + lz }, handR: [0.3, 0.5, 0.4], handL: [-0.3, 0.5, 0.4],
    elbowR: dl(OR_TURN, 1, -0.6, 0), elbowL: dl(OR_TURN, -1, -0.6, 0), face: { ...OVERSEER_LAUGH, blink: 0 } });
  const [a, b] = overseerRopeHands(f); return { ...p, handR: toD(a), handL: toD(b) }; };
export const overseerPose = (f: number): Pose3 => {
  const blink = blinkAt(f, [60, 300, 470, 760]);
  if (f >= SLACK_F) {   // the fall: 5 f from the tug to sitting with the legs in the air, then the legs come down; shocked
    const seat: [number, number] = [OR[0], OR[1] + 0.55], up = f < 1030 ? 1 - 0.75 * smooth((f - 1012) / 18) : 0.25, flail = 1 - smooth((f - 1004) / 14);
    const sit = sitPose(seat, OR_TURN, { ...OVERSEER_SHOCK, blink: blinkAt(f, [1080]) }, up, flail);
    return f < SLACK_F + 5 ? blendPose(overseerTug(SLACK_F), sit, smooth((f - SLACK_F) / 5)) : sit; }
  if (f >= GRAB_F) return overseerTug(f);
  if (f >= 710) return stance({ at: O7, turn: O7_TURN, weight: -1, open: 0.2, lean: [0.03, -0.05], head: { turn: O7_TURN + 0.25, tilt: -0.08 }, handR: [-0.2, 0.9, 0.34], handL: [0.22, 0.95, 0.3],
    elbowR: dl(O7_TURN, 1.2, -0.4, -0.1), elbowL: dl(O7_TURN, -1.2, -0.4, -0.1), face: { ...OVERSEER_GRIN, mouth: "smirk", mouthTilt: -0.25, blink } });
  if (f >= 598) {   // row 6: the taunt
    const tk = talk(f, QUOTE), shake = f >= 680 && f < 700 ? 0.07 * Math.sin((f - 680) * 0.95) : 0;
    const face: Face = tk.talking ? { eyes: "moon", lid: 0.4, mouth: "talk", talk: tk.mouth, brows: { ang: 0.18, height: 0.05 }, blink } : f >= 610 ? { ...OVERSEER_GRIN, blink } : { ...OVERSEER.face, blink };
    const p = stance({ at: O, turn: O_TURN, weight: -1, open: 0.2, lean: [0.08, -0.03], head: { turn: -0.15, tilt: -0.06 + shake, dx: shake * 0.3 }, handR: [0.55, 0.5, 0.2], handL: [-0.42, 0.35, 0.02],
      elbowR: dl(O_TURN, 1, -0.6, -0.3), elbowL: dl(O_TURN, -1.2, -0.1, -0.4), face });
    const k = hold(f, 626, 4, 664, 6), wag = hold(f, 669, 4, 700, 6), wagX = 0.12 * Math.sin((f - 669) * 0.9) * wag;
    const finger = local(p.hips, O_TURN, -0.35 + wagX, 1.55, 0.45);
    const hl = mixV(mixV(p.handL, pointAt, k), finger, wag); return { ...p, handL: hl }; }
  const laughing = f >= LAUGH_F && f < LAUGH_END, [lx, lz] = laughing ? laughStep(f, 0) : [0, 0];
  const face = laughing ? OVERSEER_LAUGH : f >= LAUGH_END ? { ...OVERSEER.face, mouthTilt: -0.22, lid: 0.5 } : OVERSEER.face;
  const p = stance({ at: O, turn: O_TURN, weight: -1, open: 0.2, lean: [0.12 + lx, -0.04 + lz], bend: [0.04, -0.02],
    head: { turn: -0.15, tilt: -0.06 + lz * 1.2, dy: lz * 0.4 }, handR: [0.55, 0.5, 0.2], handL: [-0.42, 0.35, 0.02],
    elbowR: dl(O_TURN, 1, -0.6, -0.3), elbowL: dl(O_TURN, -1.2, -0.1, -0.4), face: { ...face, blink } });
  const k = hold(f, POINT_F, 4, LAUGH_END - 10, 8);
  return { ...p, handL: [mix(p.handL[0], pointAt[0], k), mix(p.handL[1], pointAt[1], k) + (laughing ? lz * 0.6 : 0), mix(p.handL[2], pointAt[2], k)] };
};

// ======================================================================== THE HELPER (bucket at the hip, never laughs)
const P_ = D2(HELPER_AT), P_TURN = mix(faceCam(P_), towards(P_, H), 0.3), PS = D2(HELPER_SIDE_AT), PS_TURN = mix(faceCam(PS), towards(PS, HS), 0.3);
const helperAt = (f: number) => (f >= 802 ? { at: PS, t: PS_TURN } : { at: P_, t: P_TURN });
const helperHandL = (f: number): V3 => { const { at, t } = helperAt(f); return local([at[0], 1.12, at[1]], t, -0.55, 0.32, 0.25); };
export const helperPose = (f: number): Pose3 => { const { at, t } = helperAt(f), li = leanIn(f, at, 3);
  return stance({ at, turn: t, weight: 1, open: 0.1, lean: [0.04 + li[0], 0.03 + li[1]], head: { turn: -0.3, tilt: f >= 110 && f < 198 ? 0.1 : 0.06 }, handR: [0.3, 0.75, 0.42], handL: [-0.55, 0.32, 0.25],
    elbowR: dl(t, 1, -0.5, -0.3), elbowL: dl(t, -1, 0, -0.3), face: { ...(f >= 868 ? WIDE : HELPER.face), blink: blinkAt(f, [38, 260, 450, 700]) } }); };

// ======================================================================== two idle workers behind the overseer
// the laugh spreads to them +3 and +6 f after him (B slaps his knee); later they watch, and go wide-eyed when the sledge moves
const LAUGHERS = [{ m: WORKERS[0], at: WORKERS_AT[0], delay: 3, knee: false }, { m: WORKERS[1], at: WORKERS_AT[1], delay: 6, knee: true }];
const laugherPose = (i: number) => (f: number): Pose3 => {
  const L = LAUGHERS[i], A = D2(L.at), t = mix(faceCam(A), towards(A, H), 0.4), s = i ? -1 : 1, on = f >= LAUGH_F + L.delay && f < LAUGH_END;
  const [lx, lz] = on ? laughStep(f, 5 + 7 * i) : [0, 0], slap = on && L.knee ? hold(f, LAUGH_F + L.delay + 4, 3) : 0, li = leanIn(f, A, 4 + i);
  const face: Face = on ? { eyes: "arc", mouth: "laugh", mouthOpen: 0.75, brows: { ang: 0.18, height: 0.05 } } : f >= 870 + 2 * i ? WIDE : L.m.face;
  return stance({ at: A, turn: t, weight: s as 1 | -1, open: 0.1, lean: [0.02 * s + lx * 0.7 + li[0], 0.02 + lz - 0.12 * slap + li[1]], head: { turn: 0.2 * s, tilt: 0.05 + lz },
    handR: slap ? [mix(0.42, 0.32, slap), mix(0.25, -0.42, slap), mix(0.05, 0.3, slap)] : i ? [0.42, 0.25, 0.05] : [0.38, 0.42, 0.12], handL: i ? [-0.42, 0.2, 0.05] : [-0.33, 0.45, -0.1],
    elbowR: dl(t, 1, -0.2, -0.3), elbowL: dl(t, -1, -0.2, -0.3), face: { ...face, blink: blinkAt(f, [20 + 27 * i, 280 + 40 * i, 720 + 30 * i]) } });
};

// ======================================================================== THE ROPE CREW (rows 3-10)
const BANDANAS = ["#F7F2EA", "#2E9D5B", "#D9392B", "#2F5FB0", "#F2B92E", "#0A97A3"];
const pullerStyle = (p: Puller): Style3 => { const b = WORKERS[p.seed % 3].style; return { ...b, seed: 40 + p.seed, bandana: BANDANAS[(p.seed * 5) % 6], dots: BANDANAS[(p.seed * 5 + 3) % 6] }; };
const SQUINT: Face = { eyes: "line", mouth: "line", brows: { ang: 0.12, height: 0.0 } };
const STRAIN: Face = { eyes: "chevron", mouth: "teeth", mouthOpen: 0.45, mouthScale: 0.85, brows: { ang: 0.32, height: -0.03 } };   /* "line" eyes + teeth read as a GRIN, not effort */
const STRAIN_O: Face = { eyes: "chevron", mouth: "wavy", brows: { ang: 0.34, height: -0.03 } };
const SPENT: Face = { eyes: "moon", lid: 0.8, mouth: "wavy", brows: { ang: -0.18, height: -0.03 } };
const SURPRISE: Face = { eyes: "O", mouth: "o", mouthOpen: 0.7, brows: { ang: -0.1, height: 0.08 } };
const JOY: Face = { eyes: "arc", mouth: "smile", brows: { ang: -0.1, height: 0.05 } };
const DIZZY: Face = { eyes: "ring", mouth: "wavy", brows: { ang: -0.15, height: 0.04 } };
const pullerFace = (f: number, p: Puller): Face => {
  const tired = 562 + (p.seed % 4) * 2, trip = TRIPS[`${p.k}${p.i}`];
  return { ...faceTrack(f, [[0, SQUINT], [404, p.seed % 3 === 1 ? STRAIN_O : STRAIN], [tired, SPENT], [802, p.seed % 3 === 1 ? STRAIN_O : STRAIN], [STUMBLE_F + (p.seed % 3), SURPRISE],
    [916 + (p.seed % 4) * 2, JOY], ...(trip !== undefined ? [[trip, DIZZY] as [number, Face]] : []), [1047 + (p.seed % 5) * 2, WIDE],
    [B4.f0, p.seed % 3 === 1 ? STRAIN_O : STRAIN], [B4.sink + (p.seed % 3), SURPRISE], ...(fall4(p) ? [[fall4(p)!.t, DIZZY], [fall4(p)!.up, STRAIN_O]] as [number, Face][] : []), [B4.E, JOY]]), blink: blinkAt(f, [230 + p.seed * 11, 700 + p.seed * 7]) };
};
const tugAt = (p: Puller, f: number): [number, number] => D2([ropeX(p.k, p.z) + p.side * SIDE_OFF, p.z + crewDZ(f)]);
const pullerWalk = (p: Puller) => ({ f0: JOG_F + (p.seed % 3), origin: tugAt(p, JOG_F), heading: 0, L: 0.62, width: 0.17, steps: JOG_STEPS, height: 1.12, drop: 0.07 });
/** the tug hands on the rope (m): front hand towards the sledge, back hand 0.22 m behind it */
const tugHands = (f: number, p: Puller): P[] => {
  const h = heave(f, p), zf = p.z - 0.42 + 0.06 * h, y = 0.78 - 0.04 * h - 0.1 * spent(f), st = f >= STUMBLE_F ? Math.sin(clamp((f - STUMBLE_F) / 40) * Math.PI) : 0;
  const yy = y + 0.12 * st, z2 = zf + 0.12 * st, dz = crewDZ(f);
  return [[ropeX(p.k, z2), yy, z2 + dz], [ropeX(p.k, z2 + 0.22), yy - 0.03, z2 + 0.22 + dz]];
};
/** the jog hands (m): the rope runs at the man's side, both hands on it at hip-plus height, one ahead of the other */
const jogHands = (f: number, p: Puller): P[] => { const w = stepWalk(pullerWalk(p), f), hx = w.hips[0] * D_SCALE - p.side * 0.21, hz = w.hips[2] * D_SCALE, y = 0.8 + 0.02 * Math.sin(w.phi);
  return [[hx, y - 0.02, hz - 0.14], [hx + p.side * 0.02, y, hz + 0.1]]; };
/** place E: they jog through the gate at the sledge's speed (formation as before, from the sledge's position) */
const pullerWalkE = (p: Puller) => { const f0 = 1640 + (p.seed % 3); return { f0, origin: D2([ropeX(p.k, p.z) + p.side * SIDE_OFF, p.z + EZ(f0)]), heading: 0, L: E_STRIDE, width: 0.17, steps: 17, height: 1.12, drop: 0.07 }; };
const jogHandsE = (f: number, p: Puller): P[] => { const w = stepWalk(pullerWalkE(p), f), hx = w.hips[0] * D_SCALE - p.side * 0.21, hz = w.hips[2] * D_SCALE, y = 0.8 + 0.02 * Math.sin(w.phi);
  return [[hx, y - 0.02, hz - 0.14], [hx + p.side * 0.02, y, hz + 0.1]]; };
const WIPER = "11";   // the one who wipes his brow at noon (row 6)
const wiping = (f: number, p: Puller) => `${p.k}${p.i}` === WIPER ? hold(f, 616, 5, 646, 8) : 0;
/** who holds rope k at frame F, and where (m) */
const ropeHands = (f: number, p: Puller): P[] => { const m = modeOf(f, p); if (m === "fall") { const fl = fall4(p)!; return f >= fl.up + 6 ? tugHands(f, p) : []; } if (m === "jogE") return jogHandsE(f, p); if (m === "tug" || m === "stumble") { const hd = tugHands(f, p); return wiping(f, p) > 0.01 ? [hd[0]] : hd; } if (m === "jog" && f < JOG_F + TURN_N) { const k = smooth((f - JOG_F) / TURN_N), t0 = tugHands(JOG_F - 1, p), j = jogHands(f, p); return j.map((h, n) => mixV(t0[Math.min(n, t0.length - 1)], h, k)); }
  return m === "jog" ? jogHands(f, p) : []; };
/** the jog starts with a 6-frame turn-around (the card passes edge-on), never a flip in one frame */
const TURN_N = 6;
/** the tug-of-war stance on the rope (rows 3-9 and 16-17) */
function tugStand(p: Puller, f: number): Pose3 {
  const mode = modeOf(f, p), face = pullerFace(f, p), at = tugAt(p, f);
  const h = heave(f, p), turn = Math.PI + p.side * 0.18, sp = spent(f), st = mode === "stumble" ? Math.sin(clamp((f - STUMBLE_F) / 40) * Math.PI) : 0;
  const base = stance({ at, turn, weight: p.side, open: 0.22, hipY: 1.08 - 0.07 * h, lean: [0, 0.14 + 0.16 * h - 0.2 * sp + 0.3 * st], bend: [0, 0.03 + 0.04 * h],
    head: { turn, tilt: 0.04 * p.side - 0.08 * sp, dy: 0.02 * sp }, handR: [0.3, 0.5, 0.4], handL: [-0.3, 0.5, 0.4],
    elbowR: dl(turn, 1, -0.6, 0), elbowL: dl(turn, -1, -0.6, 0), face });
  const hips: V3 = [base.hips[0], base.hips[1], base.hips[2] + 0.12 * h + 0.2 * st];
  const [front, back] = tugHands(f, p).map(toD), wipe = wiping(f, p);
  const brow = local(hips, turn, p.side * 0.1, 2.05, 0.35), farHand = mixV(back, brow, wipe);
  return { ...base, hips, handR: p.side < 0 ? front : farHand, handL: p.side < 0 ? farHand : front };
}

const pullerPose = (p: Puller) => (f: number): Pose3 => {
  const mode = modeOf(f, p), face = pullerFace(f, p), at = tugAt(p, f);
  if (mode === "fall") { const fl = fall4(p)!, seat: [number, number] = [at[0] + p.side * m2D(0.16), at[1] + m2D(0.55)], legs = f < fl.t + 14 ? 1 - smooth((f - fl.t - 4) / 10) * 0.7 : 0.3;
    const sit = sitPose(seat, Math.PI, face, legs, 1 - smooth((f - fl.t) / 12));
    if (f < fl.t + 5) return blendPose(tugStand(p, fl.t - 1), sit, smooth((f - fl.t) / 5));
    if (f < fl.up) return sit;
    return blendPose(sit, tugStand(p, f), smooth((f - fl.up) / 10)); }
  if (mode === "jogE") { const w = stepWalk(pullerWalkE(p), f), [a, b] = jogHandsE(f, p);
    return { hips: w.hips, turn: 0, lean: [0, 0.12 * w.env], head: { turn: 0, tilt: 0.04 * p.side }, footR: w.footR, footL: w.footL, kneePoleR: dl(0, 0.3, 0, 1), kneePoleL: dl(0, -0.3, 0, 1),
      handR: toD(p.side < 0 ? a : b), handL: toD(p.side < 0 ? b : a), elbowPoleR: dl(0, 1, -0.6, -0.3), elbowPoleL: dl(0, -1, -0.6, -0.3), face }; }
  if (mode === "sit") { const trip = TRIPS[`${p.k}${p.i}`], w = stepWalk(pullerWalk(p), trip), seat: [number, number] = [w.hips[0], w.hips[2] + 0.5];
    return sitPose(seat, 0, face, f < trip + 14 ? 1 - smooth((f - trip - 4) / 10) * 0.7 : 0.3, 1 - smooth((f - trip) / 12)); }
  if (mode === "jog") { const w = stepWalk(pullerWalk(p), f), [a, b] = jogHands(f, p), li = leanIn(f, [w.hips[0], w.hips[2]], 6 + p.seed);
    const look = f >= 1040 ? towards([w.hips[0], w.hips[2]], HS) : 0;
    const j: Pose3 = { hips: w.hips, turn: 0, lean: [li[0], 0.12 * w.env + li[1]], head: { turn: look, tilt: 0.04 * p.side }, footR: w.footR, footL: w.footL, kneePoleR: dl(0, 0.3, 0, 1), kneePoleL: dl(0, -0.3, 0, 1),
      handR: toD(p.side < 0 ? a : b), handL: toD(p.side < 0 ? b : a), elbowPoleR: dl(0, 1, -0.6, -0.3), elbowPoleL: dl(0, -1, -0.6, -0.3), face };
    if (f >= JOG_F + TURN_N) return j;
    const k = smooth((f - JOG_F) / TURN_N), t0 = Math.PI + p.side * 0.18, bl = blendPose(tugStand(p, JOG_F - 1), j, k);
    return { ...j, hips: bl.hips, handR: bl.handR, handL: bl.handL, lean: bl.lean, turn: mix(t0, 0, k), head: { ...j.head, turn: mix(t0, look, k) }, face }; }   /* feet stay on the walk: they plant */
  return tugStand(p, f);
};

// ======================================================================== THE TOW ROPES (m), through every hand that holds them
export const ropePoints = (k: number, F: number): P[] => {
  const b = beamPoint(k, F), x0 = b[0], xf = [-4.5, -1.5, 1.5, 4.5][k];
  if (!pulling(F)) {   // the men have not taken them yet: the set's shape, lying along +z
    const out: P[] = [b]; for (let j = 1; j <= 10; j++) { const u = j / 10; out.push([x0 + (xf - x0) * u * u, Math.max(0.035, 0.62 * Math.exp(-u * 9)), b[2] + u * 28]); } return out; }
  const hands: P[] = PULLERS.filter((p) => p.k === k).flatMap((p) => ropeHands(F, p));
  if (k === 0 && F >= GRAB_F && F < SLACK_F) hands.push(...overseerRopeHands(F));
  hands.sort((a, c) => a[2] - c[2]);
  const out: P[] = [b], K = sagK(F); let prev = b;
  for (const q of hands) { if (q[2] <= prev[2] + 0.02) continue; const span = q[2] - prev[2];
    if (span > 0.5) { const n = Math.min(6, Math.ceil(span / 0.8)); for (let j = 1; j < n; j++) { const t = j / n, y = mix(prev[1], q[1], t) - 4 * K * span * span * t * (1 - t);
      out.push([mix(prev[0], q[0], t), Math.max(0.035, y), mix(prev[2], q[2], t)]); } }
    out.push(q); prev = q; }
  const last = prev; if (last === b) { for (let j = 1; j <= 6; j++) out.push([x0 + (xf - x0) * 0.04 * j, j === 1 ? 0.25 : 0.035, b[2] + j * 2.5]); return out; }
  out.push([last[0], 0.3, last[2] + 0.45], [last[0] + 0.05 * Math.sign(x0), 0.04, last[2] + 1.1]);
  for (let j = 1; j <= 4; j++) out.push([last[0] + 0.12 * j * Math.sign(x0), 0.035, last[2] + 1.1 + j * 3]);
  return out;
};


// ======================================================================== BLOCK 4 (rows 16-19, f1489-1799; from f1800 the loop replays the opening)
// row 16: the eager helper walks up with his bucket and dumps it in front of the right runner → mud; "se hunde" the sledge sinks, the front
// men fall back in a chain, the overseer laughs again (+4 f). Row 17: the man waves the helper off and pours gently; the sledge frees.
// Rows 18-19 (place E, golden): everyone jogs through the city gate, the crowd cheers; the overseer is left behind dragging his rope.
const H4 = D2([-1.0, 13.3]), H4_TURN = towards(H4, D2([-2.6, 16.0]));
const HERO_AGHAST: Face = { ...HERO.face, eyes: "O", mouth: "o", mouthOpen: 0.5, brows: { ang: -0.12, height: 0.08 } };
const HERO_WALK_E = { f0: 1640, origin: D2([-1.0, EZ(1640) + 6.2]), heading: 0, L: E_STRIDE, width: 0.17, steps: 17, height: 1.12, drop: 0.05 };
const heroFace4 = (f: number): Face => ({ ...faceTrack(f, [[B4.f0, HERO_CALM], [1556, HERO_AGHAST], [1608, HERO_DEADPAN], [1626, HERO_CALM], [B4.E, HERO_SMUG]]), blink: blinkAt(f, [1520, 1615, 1700, 1760]) });
const heroHandR4 = (f: number): V3 => { if (f >= B4.E) { const w = stepWalk(HERO_WALK_E, f); return local([w.hips[0], 1.12, w.hips[2]], 0, 0.95, 0.8, 0.3); }
  const u = smooth((f - 1626) / 6); return local([H4[0], 1.12, H4[1]], H4_TURN, 0.52 + 0.1 * u, 0.3 + 0.36 * u, 0.12 + 0.24 * u); };
const heroPose4 = (f: number): Pose3 => {
  if (f >= B4.E) { const w = stepWalk(HERO_WALK_E, f);
    return { hips: w.hips, turn: 0, lean: [0, 0.05 + 0.03 * w.env], head: { turn: 0.25, tilt: 0.04 }, footR: w.footR, footL: w.footL, kneePoleR: dl(0, 0.3, 0, 1), kneePoleL: dl(0, -0.3, 0, 1),
      handR: heroHandR4(f), handL: local(w.hips, 0, -0.34, 0.4, -0.04), elbowPoleR: dl(0, 1, -0.5, -0.2), elbowPoleL: dl(0, -1.2, 0.2, -0.4), face: heroFace4(f) }; }
  const stop = hold(f, 1610, 4, 1624, 5), u = smooth((f - 1626) / 6);
  const p = stance({ at: H4, turn: H4_TURN, weight: 1, open: 0.05, lean: [0, 0.02 - 0.05 * hold(f, 1556, 2, 1600, 10)], head: { turn: f < 1608 ? towards(H4, D2([MUD.x, MUD.z])) : H4_TURN + 0.2, tilt: 0.04 },
    handR: [0.52 + 0.1 * u, 0.3 + 0.36 * u, 0.12 + 0.24 * u], handL: [mix(-0.34, -0.1, stop), mix(0.4, 1.05, stop), mix(-0.04, 0.6, stop)],
    elbowR: dl(H4_TURN, 1, -0.3, -0.2), elbowL: dl(H4_TURN, -1.2, 0.2, -0.4), face: heroFace4(f) });
  return p; };
const heroCarry4 = (f: number): Carry => (f >= B4.E ? { what: "jug", hand: heroHandR4(f), tilt: 1.25, turn: 0, pour: true }
  : { what: "jug", hand: heroHandR4(f), tilt: 0.05 + 0.95 * smooth((f - 1630) / 6), turn: H4_TURN, pour: f >= 1634 });

const OV4 = D2([-3.1, 13.0]), OV4_TURN = towards(OV4, D2([-4.6, 18.5])), OV4_LAUGH = B4.sink + 10 + 4;
const OV_WALK_E = { f0: 1650, origin: D2([-1.9, EZ(1650) - 12]), heading: 0.05, L: 0.5, width: 0.18, steps: 15, height: 1.04, drop: 0.09 };
const OV_TIRED: Face = { eyes: "line", mouth: "wavy", mouthScale: 0.6, brows: { ang: -0.32, height: 0.04 } };   /* defeated, never smug: "moon" + lid read as a grin */
const overseerHandR4 = (f: number): V3 => { if (f >= B4.E) { const w = stepWalk(OV_WALK_E, f); return local(w.hips, 0.05, 0.42, -0.05, -0.25); }
  return f >= OV4_LAUGH ? local([OV4[0], 1.12, OV4[1]], OV4_TURN, 0.55, 0.5 + 0.06 * laughStep(f, 0)[1] / 0.07, 0.2) : local([OV4[0], 1.12, OV4[1]], OV4_TURN, -0.2, 0.9, 0.34); };
const overseerPose4 = (f: number): Pose3 => {
  const blink = blinkAt(f, [1530, 1660, 1780]);
  if (f >= B4.E) { const w = stepWalk(OV_WALK_E, f);
    return { hips: w.hips, turn: 0.05, lean: [0, 0.26 + 0.04 * w.env], bend: [0, 0.06], head: { turn: 0.05, tilt: -0.1 }, footR: w.footR, footL: w.footL, kneePoleR: dl(0, 0.3, 0, 1), kneePoleL: dl(0, -0.3, 0, 1),
      handR: overseerHandR4(f), handL: local(w.hips, 0.05, -0.32, 0.25, 0.1), elbowPoleR: dl(0, 1, -0.5, -0.4), elbowPoleL: dl(0, -1, -0.5, -0.2), face: { ...OV_TIRED, blink } }; }
  if (f < OV4_LAUGH) return stance({ at: OV4, turn: OV4_TURN, weight: -1, open: 0.2, lean: [0.03, -0.05], head: { turn: OV4_TURN + 0.2, tilt: -0.08 }, handR: [-0.2, 0.9, 0.34], handL: [0.22, 0.95, 0.3],
    elbowR: dl(OV4_TURN, 1.2, -0.4, -0.1), elbowL: dl(OV4_TURN, -1.2, -0.4, -0.1), face: { ...OVERSEER_GRIN, mouth: "smirk", mouthTilt: -0.25, blink } });
  const [lx, lz] = laughStep(f, 0), p = stance({ at: OV4, turn: OV4_TURN, weight: -1, open: 0.2, lean: [0.12 + lx, -0.04 + lz], bend: [0.04, -0.02],
    head: { turn: OV4_TURN, tilt: -0.06 + lz * 1.2, dy: lz * 0.4 }, handR: [0.55, 0.5, 0.2], handL: [-0.42, 0.35, 0.02], elbowR: dl(OV4_TURN, 1, -0.6, -0.3), elbowL: dl(OV4_TURN, -1.2, -0.1, -0.4), face: { ...OVERSEER_LAUGH, blink } });
  const aim: V3 = [m2D(0.2), 2.0, m2D(12.2)], k = hold(f, OV4_LAUGH + 2, 4);
  return { ...p, handL: mixV(p.handL, aim, 0.55 * k) }; };
const overseerCarry4 = (f: number): Carry => (f >= B4.E ? { what: "rope", hand: overseerHandR4(f), turn: 0.05 } : { what: "staff", hand: overseerHandR4(f), turn: OV4_TURN });

const HELP4_A = D2([1.15, 14.02]), HELP_WALK4 = { f0: 1508, origin: HELP4_A, heading: Math.PI, L: 1.0, width: 0.17, steps: 4, height: 1.12, drop: 0.06 };
const HELPER_EAGER: Face = { eyes: "arc", mouth: "smile", mouthScale: 1.15, brows: { ang: -0.12, height: 0.06 } };
const HELPER_OOPS: Face = { eyes: "O", mouth: "wavy", brows: { ang: -0.2, height: 0.07 } };
const HELPER_SHEEPISH: Face = { eyes: "moon", lid: 0.5, mouth: "wavy", mouthScale: 0.7, brows: { ang: -0.2, height: 0.02 } };
const helperHips4 = (f: number): V3 => stepWalk(HELP_WALK4, f).hips;
/** the bucket: at his left side while he walks; both hands bring it forward and tip it over (f1549-1555); held tipped, then lowered */
const bucketTilt = (f: number) => 2.1 * smooth((f - 1549) / 6) - 0.8 * smooth((f - 1600) / 10);
const helperBucketHand = (f: number): V3 => { const h = helperHips4(f), fw = hold(f, 1544, 5); return local([h[0], 1.12, h[2]], Math.PI, mix(-0.55, 0, fw), mix(0.32, 0.62, fw), mix(0.25, 0.55, fw)); };
const helperPose4 = (f: number): Pose3 => {
  const w = stepWalk(HELP_WALK4, f), t = Math.PI, fw = hold(f, 1544, 5), b = helperBucketHand(f);
  const face = { ...faceTrack(f, [[B4.f0, HELPER_EAGER], [1600, HELPER_OOPS], [1614, HELPER_SHEEPISH]]), blink: blinkAt(f, [1530, 1640]) };
  return { hips: w.hips, turn: t, lean: [0, 0.08 + 0.04 * w.env + 0.1 * fw], head: { turn: f >= 1610 ? towards([w.hips[0], w.hips[2]], H4) : t, tilt: f >= 1600 ? -0.1 : 0.06 }, footR: w.footR, footL: w.footL,
    kneePoleR: dl(t, 0.3, 0, 1), kneePoleL: dl(t, -0.3, 0, 1), handL: b, handR: fw > 0.01 ? local(b, t, 0.3 * fw + 0.28 * (1 - fw), -0.02, 0) : local(w.hips, t, 0.34, 0.4, 0.05),
    elbowPoleR: dl(t, 1, -0.5, -0.2), elbowPoleL: dl(t, -1, -0.3, -0.3), face }; };
const helperCarry4 = (f: number): Carry => ({ what: "bucket", hand: helperBucketHand(f), turn: Math.PI, tilt: bucketTilt(f), gush: hold(f, 1552, 2, 1562, 5) });

/** place E: the crowd by the gate (inside the city), cheering with both arms up, bouncing on the knees */
const CROWD_E: [number, number][] = [[-4.4, 45.0], [4.5, 45.4], [5.3, 47.6], [-4.1, 47.3], [-5.0, 49.4], [4.6, 49.6], [-5.8, 46.4],
  [6.0, 45.9], [3.95, 47.1], [6.2, 48.7], [4.05, 44.2], [5.3, 51.3], [6.6, 50.3]];
const cheerPose = (n: number, face0: Face) => (f: number): Pose3 => {
  const at = D2(CROWD_E[n]), t = towards(at, D2([0, CROWD_E[n][1] + 3]))   /* towards the city side, where every E camera stands: faces, not backs */, ph = f * 0.42 + n * 1.7, b = Math.abs(Math.sin(ph));
  return stance({ at, turn: t, weight: n % 2 ? 1 : -1, open: 0.12, hipY: 1.12 - 0.06 * b, lean: [0, -0.04], bend: [0, 0.04 * b], head: { turn: t, tilt: 0.05 * Math.sin(ph * 0.5) },
    handR: [0.62, 1.85 + 0.18 * Math.sin(ph), 0.5], handL: [-0.62, 1.8 + 0.18 * Math.sin(ph + 1.3), 0.5], elbowR: dl(t, 1, -0.3, 0.4), elbowL: dl(t, -1, -0.3, 0.4),
    face: { ...face0, eyes: "arc", mouth: "laugh", mouthOpen: 0.6 + 0.2 * b, blink: 0 } }); };
const inE = (f: number) => f >= B4.E && f < B4.loop;
const inB4 = (f: number) => f >= B4.f0 && f < B4.loop;
/** rows 16-17 the two idle workers watch by the overseer and laugh with him (+3, +6 f); in place E they cheer in the crowd */
const LAUGH4_AT: [number, number][] = [[-4.05, 14.9], [-4.7, 13.35]];
const laugherPose4 = (i: number) => (f: number): Pose3 => {
  if (inE(f)) return cheerPose(4 + 2 * i, WORKERS[i].face)(f);
  const L = LAUGHERS[i], A = D2(LAUGH4_AT[i]), t = towards(A, D2([-4.6, 18.5])), on = f >= OV4_LAUGH + L.delay, [lx, lz] = on ? laughStep(f, 5 + 7 * i) : [0, 0];
  const face: Face = on ? { eyes: "arc", mouth: "laugh", mouthOpen: 0.75, brows: { ang: 0.18, height: 0.05 } } : f >= 1596 ? WIDE : L.m.face;
  return stance({ at: A, turn: t, weight: i ? -1 : 1, open: 0.1, lean: [lx * 0.7, 0.02 + lz], head: { turn: t, tilt: 0.05 + lz }, handR: [0.42, 0.25, 0.05], handL: [-0.42, 0.2, 0.05],
    elbowR: dl(t, 1, -0.2, -0.3), elbowL: dl(t, -1, -0.2, -0.3), face: { ...face, blink: blinkAt(f, [1540 + 20 * i]) } }); };
const helperE = cheerPose(5, HELPER.face);
const CHEER_STYLES = [0, 1, 2, 0, 1, 2, 0, 1, 2, 0].map((i, n) => ({ ...WORKERS[i].style, seed: 90 + n, bandana: BANDANAS[(n * 2 + 1) % 6], dots: BANDANAS[(n * 2 + 4) % 6] }));

export const ACTORS: Actor[] = [
  { id: "hero", style: HERO.style, on: always, pose: (f) => (inB4(f) ? heroPose4(f) : heroPose(f)),
    carry: (f) => inB4(f) ? [heroCarry4(f)] : [f >= 802 ? { what: "jug", hand: heroHandR(f), tilt: 0.05 + 1.2 * smooth((f - 1140) / 6), turn: heroSideTurn(f), pour: f >= 1144 } : { what: "jug", hand: heroHandR(f), tilt: 1.25, turn: heroWalking(f) ? WALK_HD : H_TURN, pour: true }] },
  { id: "overseer", style: OVERSEER.style, on: always, pose: (f) => (inB4(f) ? overseerPose4(f) : overseerPose(f)), carry: (f) => inB4(f) ? [overseerCarry4(f)] : [{ what: "staff", hand: overseerHandR(f), turn: f >= GRAB_F ? OR_TURN : f >= 710 ? O7_TURN : O_TURN }] },
  { id: "helper", style: HELPER.style, on: always, pose: (f) => (inE(f) ? helperE(f) : inB4(f) ? helperPose4(f) : helperPose(f)),
    carry: (f) => [inE(f) ? { what: "bucket", hand: helperE(f).handL, turn: 0 } : inB4(f) ? helperCarry4(f) : { what: "bucket", hand: helperHandL(f), turn: helperAt(f).t }] },
  ...LAUGHERS.map((L, i) => ({ id: `laugher${i}`, style: L.m.style, on: always, pose: (f: number) => (inB4(f) ? laugherPose4(i)(f) : laugherPose(i)(f)), carry: () => [] as Carry[] })),
  ...CHEER_STYLES.map((st, n) => ({ id: `cheer${n}`, style: st, on: inE, pose: cheerPose(n < 4 ? n : n + 3, WORKERS[n % 3].face), carry: () => [] as Carry[] })),
  ...PULLERS.map((p) => ({ id: `puller${p.k}${p.i}`, style: pullerStyle(p), on: pulling, pose: pullerPose(p), carry: () => [] as Carry[] })),
];
export const actorsAt = (f: number) => ACTORS.filter((a) => a.on(f));
export type { CastMember };

// Crestas · THE ACTING (shot 1): poses as pure functions of the frame, in D.
import { local, DIM, type Pose3, type V3, type Face } from "../../kit/character/skeleton";
import { blinkAt } from "../../kit/character/motion";
import { HE, CAP, COIF, STRAW, type Member } from "./cast";
import { HE_AT, MOCKERS, hookCam, m2D } from "./layout";
const D2 = (p: [number, number]): [number, number] => [m2D(p[0]), m2D(p[1])], dl = (t: number, r: number, u: number, f: number): V3 => local([0, 0, 0], t, r, u, f);
const CAM = hookCam(50).pos.map(m2D) as V3, towards = (p: [number, number], q: [number, number]) => Math.atan2(q[0] - p[0], q[1] - p[1]);
const TOE = 0.45, LIFT = DIM.foot * Math.sin(TOE);
type Stance = { at: [number, number]; turn: number; weight?: 1 | -1; lean?: [number, number]; bend?: [number, number]; head?: Pose3["head"]; handR: V3; handL: V3; elbowR?: V3; elbowL?: V3; face: Face; drop?: number };
/** weight on one leg, the free foot open and resting on its toe (same idea as the example) */
export function stance(o: Stance): Pose3 {
  const g = o.turn, w = o.weight ?? 1, c = local([o.at[0], 1.21 - (o.drop ?? 0), o.at[1]], g, 0.1 * w, 0, 0), fl: V3 = [o.at[0], 0.034, o.at[1]];
  const S = { p: local(fl, g, 0.3 * w, 0, 0), heading: g - 0.6 * w }, F = { p: local(fl, g, -0.42 * w, LIFT, 0.2), heading: g + 0.55 * w, toe: TOE }, kA = dl(g, 0.9 * w, 0, 0.45), kB = dl(g, -0.25 * w, 0, 1);
  return { hips: c, turn: g, lean: o.lean, bend: o.bend, head: o.head, footR: w > 0 ? S : F, footL: w > 0 ? F : S, kneePoleR: w > 0 ? kA : kB, kneePoleL: w > 0 ? kB : kA, handR: local(c, g, ...o.handR), handL: local(c, g, ...o.handL), elbowPoleR: o.elbowR, elbowPoleL: o.elbowL, face: o.face };
}
const HA = D2(HE_AT), HT = towards(HA, [CAM[0], CAM[2]]) - 0.12;
/** he shows a comb up high in one hand and presents the mountain with the other */
export const hePose = (f: number): Pose3 => {
  const b = Math.sin(f * 0.2);
  return stance({ at: HA, turn: HT, weight: -1, lean: [0.1 + 0.02 * b, 0.02], bend: [0.05, 0], head: { turn: 0.02, tilt: -0.1 + 0.03 * b, dy: 0.012 * b },
    handR: [0.98, 0.62 + 0.05 * b, 0.42], handL: [-1.02, 1.6 + 0.05 * Math.sin(f * 0.31), 0.36], elbowR: dl(HT, 1, -0.7, -0.1), elbowL: dl(HT, -1, -0.8, 0.1), face: { ...HE.face, blink: blinkAt(f, [46, 92]) } });
};
const laugh = (m: Member, i: number, o: Partial<Stance>) => (f: number): Pose3 => {
  const at = D2(MOCKERS[i].at), t = towards(at, [CAM[0], CAM[2]]), b = Math.abs(Math.sin(f * 0.28 + i * 1.3));
  return stance({ at, turn: t, weight: i % 2 ? 1 : -1, lean: [0.06 * (i - 1), -0.1 + 0.12 * b], head: { tilt: 0.12 * (i % 2 ? 1 : -1), dy: -0.05 * b }, handR: [0.42, 0.45, 0.3], handL: [-0.42, 0.45, 0.3], elbowR: dl(t, 1, -0.2, -0.3), elbowL: dl(t, -1, -0.2, -0.3), face: m.face, ...o });
};
export const POSES: { m: Member; pose: (f: number) => Pose3 }[] = [
  { m: HE, pose: hePose },
  { m: CAP, pose: laugh(CAP, 0, { handR: [1.0, 1.05, 0.5], handL: [-0.25, 0.5, 0.36] }) },
  { m: COIF, pose: laugh(COIF, 1, { handR: [0.2, 1.02, 0.4], handL: [-0.6, 0.35, 0.15] }) },
  { m: STRAW, pose: laugh(STRAW, 2, { handR: [0.5, 0.35, 0.2], handL: [-0.95, 1.15, 0.4] }) },
];

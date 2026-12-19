// La campana · BODY helpers (from examples/pirate_ship/acting.ts): a resting stance and offsets, in D.
import { local, type Pose3, type V3, type Face } from "../../kit/character/skeleton";

export const dl = (turn: number, right: number, up: number, front: number): V3 => local([0, 0, 0], turn, right, up, front);
export type Stance = { at: [number, number]; turn: number; weight?: 1 | -1; open?: number; lean?: [number, number]; bend?: [number, number]; head?: Pose3["head"];
  handR: V3; handL: V3; handRAt?: V3; handLAt?: V3; elbowR?: V3; elbowL?: V3; face: Face; drop?: number };
/** seated on a chair (seat 0.48 m = 0.96 D): hips on the seat, feet on the floor in front, hands relative to the hips or absolute */
export function seated(o: { turn: number; seat?: number; lean?: [number, number]; head?: Pose3["head"]; handR: V3; handL: V3; handRAt?: V3; handLAt?: V3; elbowR?: V3; elbowL?: V3; bob?: number; face: Face }): Pose3 {
  const g = o.turn, c = local([0, (o.seat ?? 0.96) + (o.bob ?? 0), 0], g, 0, 0, 0.05), floor: V3 = [0, 0.034, 0];
  return { hips: c, turn: g, lean: o.lean, head: o.head, footR: { p: local(floor, g, 0.32, 0, 0.8), heading: g + 0.1 }, footL: { p: local(floor, g, -0.32, 0, 0.8), heading: g - 0.1 },
    kneePoleR: dl(g, 0.2, 0.5, 2), kneePoleL: dl(g, -0.2, 0.5, 2), handR: o.handRAt ?? local(c, g, ...o.handR), handL: o.handLAt ?? local(c, g, ...o.handL), elbowPoleR: o.elbowR, elbowPoleL: o.elbowL, face: o.face };
}
/** weight on one leg, the free foot open and a little forward; hands relative to the hips (right, up, front) or absolute (D) */
export function stance(o: Stance): Pose3 {
  const g = o.turn, w = o.weight ?? 1, c = local([o.at[0], 1.21 - (o.drop ?? 0), o.at[1]], g, 0.1 * w, 0, 0), floor: V3 = [o.at[0], 0.034, o.at[1]];
  const support = { p: local(floor, g, 0.3 * w, 0, 0), heading: g - 0.6 * w }, free = { p: local(floor, g, -(0.36 + (o.open ?? 0)) * w, 0.12, 0.22), heading: g + 0.55 * w, toe: 0.45 };
  const kneeA = dl(g, 0.9 * w, 0, 0.45), kneeB = dl(g, -0.25 * w, 0, 1);
  return { hips: c, turn: g, lean: o.lean, bend: o.bend, head: o.head, footR: w > 0 ? support : free, footL: w > 0 ? free : support, kneePoleR: w > 0 ? kneeA : kneeB, kneePoleL: w > 0 ? kneeB : kneeA,
    handR: o.handRAt ?? local(c, g, ...o.handR), handL: o.handLAt ?? local(c, g, ...o.handL), elbowPoleR: o.elbowR, elbowPoleL: o.elbowL, face: o.face };
}
/** kneeling, sitting back on the heels: knees forward and apart, shins back, hips low (0.5 D); `bob` lifts and lowers the body for a bow */
export function kneel(o: { turn: number; lean?: [number, number]; head?: Pose3["head"]; handR: V3; handL: V3; handRAt?: V3; handLAt?: V3; elbowR?: V3; elbowL?: V3; bob?: number; face: Face }): Pose3 {
  const g = o.turn, c = local([0, 0.5 + (o.bob ?? 0), 0], g, 0, 0, 0), floor: V3 = [0, 0.034, 0];
  return { hips: c, turn: g, lean: o.lean, head: o.head, footR: { p: local(floor, g, 0.3, 0, -0.5), heading: g, toe: 0.7 }, footL: { p: local(floor, g, -0.3, 0, -0.5), heading: g, toe: 0.7 },
    kneePoleR: dl(g, 0.45, -0.4, 2), kneePoleL: dl(g, -0.45, -0.4, 2), handR: o.handRAt ?? local(c, g, ...o.handR), handL: o.handLAt ?? local(c, g, ...o.handL), elbowPoleR: o.elbowR, elbowPoleL: o.elbowL, face: o.face };
}

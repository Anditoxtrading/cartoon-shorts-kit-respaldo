// Tirador sordo · HELPERS of the acting: timing, bodies and points beside a body. Metres; `body` turns them into D.
import { type Face, type Pose3, type V3 } from "../../kit/character/skeleton";
import { blinkAt, mix, ramp } from "../../kit/character/motion";
import type { Who } from "./cast";
import { D_SCALE, type P3 } from "./layout";
export const K = D_SCALE, D = (p: P3): V3 => [p[0] / K, p[1] / K, p[2] / K];
export type On = { id: string; who: Who; pose: Pose3; piv: V3; hatUp: number; hatTilt: number; /** no contact shadow (he stands on a slope) */ noGround?: boolean; /** the hat slides towards the lens (D) and swells, so that it really covers the head */ hatOut?: number; hatGrow?: number; /** air in his cheeks, 0-1 */ puff?: number; /** the hat in the air: from a world point back to his head; k 0-1, up = height of the arc (m), spin (rad) */ fly?: { from: P3; k: number; up: number; spin: number }; /** he falls sideways like a plank: turn in the picture plane round his feet (rad) */ tip?: number; /** with the tip: how far the whole body moves (m), so that it lies ON the ground and inside the street */ slide?: P3; /** pigeons and nest ride on his hat */ nest?: boolean; /** the hat is in his right hand: grasp = the hand when he took it, k = how far it hangs from the fist, off = centre of the hat from the fist (m) */ hold?: { grasp: P3; k: number; off: P3 } };
type Keys = [f: number, v: number[], d?: number][];
/** moves that START at the key frame and land d frames later (default 5), then hold */
export const kf = (F: number, ks: Keys): number[] => { let v = ks[0][1]; for (let i = 1; i < ks.length; i++) { const [f, x, d = 5] = ks[i]; if (F <= f) break; const k = ramp(F, f, f + d); v = v.map((a, j) => mix(a, x[j], k)); } return v; };
export const k3 = (F: number, ks: Keys) => kf(F, ks) as P3, k1 = (F: number, ks: [number, number, number?][]) => kf(F, ks.map(([f, x, d]) => [f, [x], d] as [number, number[], number?]))[0];
export const at = <T,>(F: number, ks: [number, T][]): T => { let v = ks[0][1]; for (const [f, x] of ks) if (F >= f) v = x; return v; };
/** one quick hump (0 → 1 → 0) */
export const hump = (F: number, f: number, d: number) => (F <= f || F >= f + d ? 0 : Math.sin((Math.PI * (F - f)) / d));
export const faceAt = (F: number, ks: [number, Face][], blinks: number[] = []): Face => ({ ...at(F, ks), blink: blinkAt(F, blinks) });

type Body = { at: P3; turn: number; face: Face; handR: P3; handL: P3; lean?: [number, number]; bend?: [number, number]; drop?: number; wide?: number; weight?: number; head?: Pose3["head"]; elbowR?: V3; elbowL?: V3; hop?: number; heading?: number; /** a turn in two steps: heading and lift of each foot */ stepR?: [number, number]; stepL?: [number, number]; /** shakes the body, not the feet (m) */ sway?: number };
/** a standing body: planted feet, weight on one leg, hands given as world points (metres) */
export const body = (b: Body): Pose3 => {
  const g = b.turn, h = b.heading ?? g, w = b.weight ?? 1, R: P3 = [-Math.cos(g), 0, Math.sin(g)], Rf: P3 = [-Math.cos(h), 0, Math.sin(h)], Ff: P3 = [Math.sin(h), 0, Math.cos(h)], sp = 0.145 + 0.05 * (b.wide ?? 0), y = b.at[1] + (b.hop ?? 0);
  const foot = (s: number): V3 => { const [a, lift] = (s > 0 ? b.stepR : b.stepL) ?? [h, 0], f = s * w < 0 ? 0.07 : -0.01; return D([b.at[0] - Math.cos(a) * s * sp + Math.sin(a) * f, y + 0.019 + lift, b.at[2] + Math.sin(a) * s * sp + Math.cos(a) * f]); };
  const hips: P3 = [b.at[0] + (b.sway ?? 0) + R[0] * 0.035 * w, y + (1.2 - (b.drop ?? 0)) * K, b.at[2] + R[2] * 0.035 * w], kn = (s: number): V3 => [Ff[0] + Rf[0] * s * 0.45, 0, Ff[2] + Rf[2] * s * 0.45];
  return { hips: D(hips), turn: g, lean: b.lean, bend: b.bend, head: b.head, footR: { p: foot(1), heading: (b.stepR?.[0] ?? h) - 0.5 }, footL: { p: foot(-1), heading: (b.stepL?.[0] ?? h) + 0.5 }, kneePoleR: kn(1), kneePoleL: kn(-1), handR: D(b.handR), handL: D(b.handL), elbowPoleR: b.elbowR, elbowPoleL: b.elbowL, face: b.face }; };
/** a point beside somebody: right, up, front in metres, measured from the feet, turned with the body */
export const near = (p: P3, g: number, r: number, u: number, f: number): P3 => [p[0] - Math.cos(g) * r + Math.sin(g) * f, p[1] + u, p[2] + Math.sin(g) * r + Math.cos(g) * f];
export const add = (a: P3, b: P3, k = 1): P3 => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];


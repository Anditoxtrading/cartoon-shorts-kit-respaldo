// KIT · FLIGHT: long takes, drone flights and cameras that chase an object. Everything is a pure function of the frame.
//   const shots: FlightShot[] = [
//     { f0: 0, keys: [[0, [0, 1, 3], [0, 1, 0]], [60, [4, 9, 12], [0, 2, 0], 88]] },
//     { f0: 60, flows: true, rel: true, keys: [[60, [1, .5, -3], [0, 0, 2]], ...] },   // goes on without a cut; metres measured FROM the object
//   ];
//   const cam = flight(shots, { end: 300, anchor: (F) => ballAt(F) });   cam(F) -> { pos, target, fov, roll }
// Why monotone slopes: the camera never overshoots a key (it would enter a wall) and never jerks between keys of different length.
// Proved on "La bala hecha de catedral": an 818-frame take and a 386-frame take, camera turn <= 6 deg/f, jerk <= 1.2 deg/f2.
import * as THREE from "three";
export type P3 = [number, number, number];
export type CamShot = { pos: P3; target: P3; fov: number; roll: number };
/** [frame, position, look-at point, vertical fov, roll in degrees] */
export type FlightKey = [f: number, pos: P3, target: P3, fov?: number, roll?: number];
export type FlightShot = { name?: string; f0: number; keys: FlightKey[]; /** keys are metres from the anchor (the chased object) */ rel?: boolean; /** goes on from the shot before: no cut */ flows?: boolean };

/** slope at key i: harmonic mean weighted by the length of each side, 0 at a turning point, never more than 3 x a side (no overshoot) */
const slopes = (x: number[], y: number[], endEase: number) => {
  const n = x.length - 1, len = (i: number) => x[i + 1] - x[i], seg = (i: number) => (y[i + 1] - y[i]) / len(i);
  return x.map((_, i) => {
    if (n === 0) return 0; if (i === 0) return seg(0); if (i === n) return endEase * seg(n - 1);
    const a = seg(i - 1), b = seg(i); if (a * b <= 0) return 0;
    const ha = len(i - 1), hb = len(i), m = (a * hb + b * ha) / (ha + hb);
    return Math.sign(m) * Math.min(Math.abs(m), 3 * Math.abs(a), 3 * Math.abs(b)); });
};
/** smooth curve through [x, y] keys that never overshoots them. endEase: 1 = arrives at full speed, 0.25 = arrives slowing down */
export const mono = (keys: [number, number][], at: number, endEase = 1): number => {
  const n = keys.length - 1; if (at <= keys[0][0]) return keys[0][1]; if (at >= keys[n][0]) return keys[n][1];
  const x = keys.map((k) => k[0]), y = keys.map((k) => k[1]), m = slopes(x, y, endEase); let i = 0; while (at > x[i + 1]) i++;
  const h = x[i + 1] - x[i], t = (at - x[i]) / h, t2 = t * t, t3 = t2 * t;
  return (2 * t3 - 3 * t2 + 1) * y[i] + (t3 - 2 * t2 + t) * h * m[i] + (-2 * t3 + 3 * t2) * y[i + 1] + (t3 - t2) * h * m[i + 1]; };

export type FlightOptions = {
  /** frames of the film: the hover makes whole turns in it, so a loop closes */ end: number;
  /** where the chased object is, for the shots with rel */ anchor?: (F: number) => P3;
  fov?: number; /** metres of drone hover (0 = none) */ hover?: number;
  /** physical knocks: the camera shakes 14 frames from f */ knocks?: { f: number; size?: number }[] };
export const flight = (shots: FlightShot[], o: FlightOptions) => (F: number): CamShot => {
  let i = 0; shots.forEach((s, j) => { if (F >= s.f0) i = j; });
  const s = shots[i], ch = (get: (k: FlightKey) => number) => mono(s.keys.map((k) => [k[0], get(k)] as [number, number]), F, 0.25);
  const pos = [0, 1, 2].map((j) => ch((k) => k[1][j])) as P3, target = [0, 1, 2].map((j) => ch((k) => k[2][j])) as P3;
  if (s.rel && o.anchor) { const a = o.anchor(F); for (const j of [0, 1, 2]) { pos[j] += a[j]; target[j] += a[j]; } }
  const h = o.hover ?? 0.022, a = (2 * Math.PI * F * Math.max(1, Math.round(o.end / 123))) / o.end; pos[0] += h * Math.sin(a); pos[1] += 0.64 * h * Math.sin(2 * a);
  for (const n of o.knocks ?? []) { const e = F - n.f; if (e < 0 || e >= 14) continue; const k = (n.size ?? 0.06) * Math.exp(-e / 4.5), x = k * Math.cos(e * 2.1), y = k * Math.sin(e * 2.6 + 0.6); pos[0] += x; target[0] += x; pos[1] += y; target[1] += y; }
  return { pos, target, fov: ch((k) => k[3] ?? o.fov ?? 84), roll: ch((k) => k[4] ?? 0) }; };
/** frames of the real cuts (shots that do not flow) */
export const cutsOf = (shots: FlightShot[]) => shots.slice(1).filter((s) => !s.flows).map((s) => s.f0);

/** every frame at which a value that moves with F goes by `level`: when does the ball cross that sheet? (also on the way back) */
export const crossings = (value: (F: number) => number, level: number, f0: number, f1: number): number[] => {
  const l: number[] = []; for (let f = f0; f < f1; f++) if ((value(f) - level) * (value(f + 1) - level) < 0) l.push(f); return l; };

/** TAKE-OFF WITH A HALF TURN: the drone climbs over its subject looking almost straight down, turns there at CONSTANT speed, and comes out looking the other way.
 *  Turning while the view is level whips the whole picture (14 deg/f); turning while looking down is calm (< 6 deg/f). Returns keys every 3 frames. */
export const spiralUp = (o: { f0: number; f1: number; /** on the ground, under the turn */ subject: P3; /** yaw in degrees, 0 = looks to +z, 90 = to +x. Turn to the side that has no houses */ yaw0: number; yaw1: number;
  /** distance to the subject at the start and at the end (m) */ near: number; far: number; /** pitch in degrees: at the start, over the subject, at the end */ pitch?: [number, number, number]; fov?: [number, number]; ease?: number }): FlightKey[] => {
  const n = o.f1 - o.f0, e = o.ease ?? Math.max(6, Math.round(n / 4)), p = o.pitch ?? [-30, -74, -10], fv = o.fov ?? [76, 84], R = Math.PI / 180;
  const speed = (f: number) => Math.min(1, Math.max(0, f / e)) * Math.min(1, Math.max(0, (n - f) / e)); const sum = [0]; for (let f = 0; f < n; f++) sum.push(sum[f] + speed(f + 0.5));
  const ss = (a: number, b: number, f: number) => { const t = Math.min(1, Math.max(0, (f - a) / (b - a))); return t * t * (3 - 2 * t); }, top = 0.52 * n;
  const look = (f: number): P3 => { const a = R * (o.yaw0 + ((o.yaw1 - o.yaw0) * sum[f]) / sum[n]), q = R * (p[0] + (p[1] - p[0]) * ss(0, 0.4 * n, f) + (p[2] - p[1]) * ss(top, n, f)); return [Math.cos(q) * Math.sin(a), Math.sin(q), Math.cos(q) * Math.cos(a)]; };
  const orb = (f: number): P3 => { const l = look(f), k = o.near + (o.far - o.near) * ss(0, top, f); return [o.subject[0] - l[0] * k, o.subject[1] - l[1] * k, o.subject[2] - l[2] * k]; };
  /* once on top it leaves the orbit (which would take it back to the ground) and glides to a stop while the look rises to the horizon */
  const T = Math.floor(top), A = orb(T), B = orb(T - 1), pos = (f: number): P3 => { if (f <= T) return orb(f); const t = f - T, k = t - (t * t) / (2 * (n - T)); return [A[0] + (A[0] - B[0]) * k, A[1] + (A[1] - B[1]) * k, A[2] + (A[2] - B[2]) * k]; };
  const fs: number[] = []; for (let f = 0; f < n; f += 3) fs.push(f); if (n - fs[fs.length - 1] < 2) fs.pop(); fs.push(n);
  return fs.map((f) => { const l = look(f), q = pos(f); return [o.f0 + f, q, [q[0] + 8 * l[0], q[1] + 8 * l[1], q[2] + 8 * l[2]], fv[0] + (fv[1] - fv[0]) * Math.min(1, f / (0.35 * n)), 0] as FlightKey; }); };

/** puts a shot on a three.js camera */
export const placeCamera = (cam: THREE.PerspectiveCamera, s: CamShot, far = 2500) => {
  cam.position.set(...s.pos); cam.up.set(0, 1, 0); cam.lookAt(...s.target); cam.rotateZ((s.roll * Math.PI) / 180); cam.fov = s.fov; cam.near = 0.05; cam.far = far; cam.updateProjectionMatrix(); cam.updateMatrixWorld(); };

// La campana · THE CAMERA: a pure function of the frame. One path of keys per shot:
// [frame, x, y, z, look-at x, y, z, vertical fov, roll°]. The path runs on heading and pitch (a close look-at never whips the lens).
import { path, filmF, LOOP0, SHOTS } from "./pistas";
import { REAR, BELL, CURTAIN, HALL, queue } from "./layout";
import { ROW, DESK_AT, JUDGE_HALL, JUDGE_DESK, GATE_STOP, ROLL_HANG } from "./marcas";

type V = [number, number, number];
const Y = REAR.floor;
/** the approved still 9100 (fija.ts): the hook frame */
export const F0POS: V = [2.85, Y + 1.55, CURTAIN.z1 + 2.5];
export const F0AT: V = [0.75, Y + 1.45, CURTAIN.z1 - 0.1];
export const F0FOV = 64;
const PRE: V = [3.3, 1.95, -19.55];
const K = (f: number, p: V, t: V, fov: number, roll = 0) => [f, ...p, ...t, fov, roll];
const P = (f: number, keys: number[][]) => {
  let prev = 0;
  const kk = keys.map((k, i) => { const d = [k[4] - k[1], k[5] - k[2], k[6] - k[3]], h = Math.hypot(d[0], d[2]);
    let yaw = Math.atan2(d[0], d[2]); if (i) { while (yaw - prev > Math.PI) yaw -= 2 * Math.PI; while (yaw - prev < -Math.PI) yaw += 2 * Math.PI; } prev = yaw;
    return [k[0], k[1], k[2], k[3], yaw, Math.atan2(d[1], h), k[7], k[8]]; });
  const [x, y, z, yaw, pitch, fov, roll] = path(f, kk), c = Math.cos(pitch);
  return [x, y, z, x + 20 * Math.sin(yaw) * c, y + 20 * Math.sin(pitch), z + 20 * Math.cos(yaw) * c, fov, roll]; };
const off = (p: V, d: V): V => [p[0] + d[0], p[1] + d[1], p[2] + d[2]];
const q = (i: number, y: number): V => { const [x, z] = queue(i); return [x, y, z]; };
const row = (i: number, y: number): V => { const [x, z] = ROW(i); return [x, y, z]; };
/** beside the queue: 1.7 m out to the front-left of suspect i, at eye height */
/** out to the front-left of suspect i (clear of the black columns), at eye height */
const beside = (i: number): V => { const [x, z] = queue(i); return [x - 1.2, Y + 1.5, z + 0.95]; };

export function view(fIn: number): number[] {
  const f = filmF(fIn);
  // A · the slit (−24 … 141): the approved still, a slow push to the hand, up to the bell's crown on "escondida"
  if (f < 141) return P(f, [
    K(-31, PRE, F0AT, F0FOV), // the same move as T, the last shot: the loop runs on through f0
    K(0, F0POS, F0AT, F0FOV),
    K(62, [2.45, Y + 1.5, CURTAIN.z1 + 2.0], [0.85, Y + 1.28, CURTAIN.z1 - 0.1], 58),
    K(92, [2.3, Y + 1.62, CURTAIN.z1 + 1.85], [BELL.x, Y + 1.9, BELL.z], 56),
    K(141, [2.15, Y + 1.72, CURTAIN.z1 + 1.65], [BELL.x, Y + 2.0, BELL.z], 54)]);
  // B · the guards with their hands over their mouths, a short pan at face height
  if (f < 212) return P(f, [K(141, [1.5, Y + 1.5, -17.6], [-0.6, Y + 1.42, -19.7], 52), K(212, [1.2, Y + 1.52, -17.45], [-0.7, Y + 1.42, -19.75], 50)]);
  // C · the silk street: the hand at the counter, then up and round to the seven by the gate
  if (f < 338) return P(f, [
    K(212, [2.3, 1.45, ROLL_HANG[2] - 1.6], [ROLL_HANG[0] - 0.35, 1.42, ROLL_HANG[2]], 52),
    K(258, [2.2, 1.48, ROLL_HANG[2] - 1.85], [ROLL_HANG[0] - 0.4, 1.4, ROLL_HANG[2]], 52),
    K(286, [1.75, 1.8, 10.2], [-1.2, 1.3, 12.0], 60),
    K(338, [1.6, 2.2, 8.7], [-1.3, 1.3, 11.9], 64)]);
  // D · the yard: from over the line down to the desk; E · low on the judge, up over the roof to the temple
  if (f < 545) return P(f, [
    K(338, [1.2, 3.4, 3.2], [0, 1.35, -7.6], 62),
    K(404, [0.5, 1.95, -4.3], [DESK_AT[0], 1.55, DESK_AT[2] - 0.6], 54),
    K(426, [0.3, 1.55, -5.4], [JUDGE_DESK[0], 1.75, JUDGE_DESK[2]], 52),
    K(440, [0.5, 2.1, -4.6], [JUDGE_DESK[0] + 0.1, 1.9, JUDGE_DESK[2]], 56),
    K(478, [0.6, 5.2, -1.8], [17, 6.5, -16], 58),
    K(545, [1.8, 6.6, -1.5], [17, 6.5, -16], 50)]);
  // F · the judge explains (mid shot); F2 · the line swallows
  if (f < 605) return P(f, [K(545, [0.95, 1.72, -6.75], [JUDGE_DESK[0], 1.72, JUDGE_DESK[2]], 46), K(605, [0.8, 1.72, -7.05], [JUDGE_DESK[0], 1.74, JUDGE_DESK[2]], 42)]);
  if (f < 635) return P(f, [K(605, [0.3, 1.45, 0.1], [0, 1.3, -3.6], 60), K(635, [0.2, 1.42, -0.3], [0, 1.3, -3.6], 57)]);
  // G · the procession at dusk: flying backwards in front of it, then round the judge on his knees
  if (f < 791) return P(f, [
    K(635, [-2.4, 1.5, 10.7], [3.0, 1.25, 11.3], 60),
    K(705, [-3.4, 1.55, 10.4], [1.0, 1.15, 11.2], 58),
    K(730, [-1.2, 2.4, 9.3], [1.0, 0.8, 10.9], 56),
    K(791, [-1.0, 2.6, 9.7], [1.2, 0.8, 10.9], 52)]);
  // H · the guards draw the black curtain over the bell
  if (f < 854) return P(f, [K(791, [BELL.x + 0.25, Y + 1.62, -19.45], [BELL.x, Y + 1.45, BELL.z], 62), K(854, [BELL.x + 0.2, Y + 1.58, -19.8], [BELL.x, Y + 1.42, BELL.z], 60)]);
  // I · macro on the slit: the first hand goes in
  if (f < 892) return P(f, [K(854, [BELL.x - 0.15, Y + 1.3, CURTAIN.z1 + 0.78], [BELL.x - 0.05, Y + 1.0, CURTAIN.z1], 50), K(892, [BELL.x - 0.2, Y + 1.28, CURTAIN.z1 + 0.7], [BELL.x - 0.05, Y + 1.0, CURTAIN.z1], 48)]);
  // J · along the queue, one face after another
  if (f < 994) return P(f, [K(892, beside(1), q(1, Y + 1.42), 46), K(951, beside(6), q(6, Y + 1.42), 46), K(994, off(beside(6), [0.12, 0, -0.1]), q(6, Y + 1.44), 44)]);
  // K · the guards laughing by the curtain; the elbow knocks the cloth, no sound
  if (f < 1091) return P(f, [K(994, [3.75, Y + 1.55, -19.6], [2.6, Y + 1.38, -22.1], 54), K(1091, [3.55, Y + 1.55, -19.9], [2.55, Y + 1.38, -22.15], 50)]);
  // L · push in on the judge
  if (f < 1148) return P(f, [K(1091, [JUDGE_HALL[0] + 0.25, Y + 1.72, JUDGE_HALL[2] + 2.5], [JUDGE_HALL[0], Y + 1.72, JUDGE_HALL[2]], 44), K(1148, [JUDGE_HALL[0] + 0.2, Y + 1.72, JUDGE_HALL[2] + 1.95], [JUDGE_HALL[0], Y + 1.74, JUDGE_HALL[2]], 40)]);
  // M · the seven palms: wide, then along the hands at their height, stop on the clean one
  if (f < 1274) return P(f, [
    K(1148, [row(3, 0)[0], Y + 1.4, row(3, 0)[2] + 3.2], row(3, Y + 1.25), 60),
    K(1171, [row(0, 0)[0] + 0.1, Y + 1.3, row(0, 0)[2] + 1.75], row(0, Y + 1.22), 48),
    K(1258, [row(6, 0)[0] + 0.05, Y + 1.3, row(6, 0)[2] + 1.65], row(6, Y + 1.25), 46),
    K(1274, [row(6, 0)[0] + 0.05, Y + 1.32, row(6, 0)[2] + 1.5], row(6, Y + 1.28), 44)]);
  // N · the thief, close
  if (f < 1306) return P(f, [K(1274, [row(6, 0)[0] + 0.3, Y + 1.5, row(6, 0)[2] + 1.75], row(6, Y + 1.32), 50), K(1306, [row(6, 0)[0] + 0.25, Y + 1.5, row(6, 0)[2] + 1.6], row(6, Y + 1.32), 48)]);
  // O · the brush on the bronze, back out to the judge's wink
  if (f < 1424) return P(f, [
    K(1306, [3.75, 1.8, -20.65], [0.8, 1.62, -22.86], 46),
    K(1380, [3.65, 1.8, -20.75], [0.8, 1.62, -22.86], 44),
    K(1404, [1.6, 1.65, -21.5], [0.39, 1.48, -22.32], 46),
    K(1424, [1.55, 1.65, -21.45], [0.39, 1.48, -22.32], 44)]);
  // P, Q · inside the curtain: the hands and the bronze, the slit's light behind
  if (f < 1693) return P(f, [
    K(1424, [2.08, 1.88, -22.92], [1.53, 1.8, -23.16], 72),
    K(1560, [2.07, 1.88, -22.93], [1.53, 1.8, -23.16], 70),
    K(1640, [2.04, 1.86, -22.95], [1.5, 1.8, -23.12], 62),
    K(1693, [2.03, 1.86, -22.95], [1.5, 1.8, -23.12], 60)]);
  // R · the thief on his knees before the judge (a little from above)
  if (f < 1748) return P(f, [K(1693, [JUDGE_HALL[0] - 1.6, Y + 1.25, JUDGE_HALL[2] + 2.3], [JUDGE_HALL[0] - 0.5, Y + 0.85, JUDGE_HALL[2] + 0.1], 52), K(1748, [JUDGE_HALL[0] - 1.45, Y + 1.2, JUDGE_HALL[2] + 2.15], [JUDGE_HALL[0] - 0.5, Y + 0.85, JUDGE_HALL[2] + 0.1], 50)]);
  // S · beside the queue, on the thief at its back: his clean hand among six black ones
  if (f < 1800) return P(f, [
    K(1748, off(q(6, Y + 2.15), [-1.95, 0, -0.75]), q(4.4, Y + 1.05), 60), // behind the end of the line, looking up it to the bell: all seven, the thief nearest
    K(1800, off(q(6, Y + 2.1), [-1.8, 0, -0.7]), q(4.4, Y + 1.1), 56)]);
  // T · back at the slit: the move that runs on into f0 (the loop)
  return P(f, [K(1800, PRE, F0AT, F0FOV), K(LOOP0, F0POS, F0AT, F0FOV)]);
}
void HALL; void SHOTS;

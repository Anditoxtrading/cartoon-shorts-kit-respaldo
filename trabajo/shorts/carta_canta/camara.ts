// Carta canta · THE CAMERA: a pure function of the frame. One path of keys per shot: [frame, x, y, z, look-at x, y, z, vertical fov, roll°].
// The path runs on heading and pitch, so a close look-at never whips the lens.
import { path, filmF, N } from "./pistas";
import { THUMB } from "./layout";

type V = [number, number, number];
/** the approved hook still 9100 (fija.ts) */
export const F0POS: V = [-1.45, 1.55, 2.45];
export const F0AT: V = [-2.8, 1.05, 0.45];
export const F0FOV = 62;
const K = (f: number, p: V, t: V, fov: number, roll = 0) => [f, ...p, ...t, fov, roll];
const P = (f: number, keys: number[][]) => {
  let prev = 0;
  const kk = keys.map((k, i) => { const d = [k[4] - k[1], k[5] - k[2], k[6] - k[3]], h = Math.hypot(d[0], d[2]);
    let yaw = Math.atan2(d[0], d[2]); if (i) { while (yaw - prev > Math.PI) yaw -= 2 * Math.PI; while (yaw - prev < -Math.PI) yaw += 2 * Math.PI; } prev = yaw;
    return [k[0], k[1], k[2], k[3], yaw, Math.atan2(d[1], h), k[7], k[8]]; });
  const [x, y, z, yaw, pitch, fov, roll] = path(f, kk), c = Math.cos(pitch);
  return [x, y, z, x + 20 * Math.sin(yaw) * c, y + 20 * Math.sin(pitch), z + 20 * Math.cos(yaw) * c, fov, roll]; };
const shift = (k: number[], df: number) => [k[0] + df, ...k.slice(1)];
/** a short jolt, added to the position, decays */
const shake = (f: number, at: number, amp: number, len = 14) => { if (f < at || f > at + len) return [0, 0, 0]; const e = amp * (1 - (f - at) / len);
  return [e * Math.sin(f * 2.3), e * Math.sin(f * 3.1 + 1), e * 0.6 * Math.sin(f * 2.7 + 2)]; };
const plus = (v: number[], d: number[]) => [v[0] + d[0], v[1] + d[1], v[2] + d[2], v[3] + d[0], v[4] + d[1], v[5] + d[2], v[6], v[7]];
/** an orbit key: round (cx, cz) at radius r, angle a (0 = +z), height y, looking at (cx, ly, cz) */
const orb = (f: number, cx: number, cz: number, r: number, a: number, y: number, ly: number, fov: number) => K(f, [cx + r * Math.sin(a), y, cz + r * Math.cos(a)], [cx, ly, cz], fov);

// the hook: the approved still, a slow crane up the wall; the end of V lands on it (the loop)
const F0 = K(0, F0POS, F0AT, F0FOV);
const A1 = K(87, [-1.38, 1.7, 2.55], [-2.85, 1.15, 0.4], 60);
// the orbit of row 9 (centre, first angle, span) ends on the low frame of row 10
const JC = [-0.95, 0.5], K0 = K(935, [-0.75, 0.5, 2.45], [-2.95, 0.85, -0.25], 62);
const JEND = Math.atan2(-0.75 - JC[0], 2.45 - JC[1]) + 2 * Math.PI, JSPAN = (300 * Math.PI) / 180, JA0 = JEND - JSPAN;
const J0 = orb(801, JC[0], JC[1], 2.6, JA0, 1.7, 0.5, 60);
const V1 = K(1800, [-0.2, 1.75, 3.9], [-2.75, 1.05, 0.4], 58), V2 = K(1835, [-0.9, 1.6, 3.1], [-2.8, 1.05, 0.45], 60);

export function view(fIn: number): number[] {
  if (fIn === THUMB) return [-12.75, 0.42, -426.85, -15.1, 3.1, -429.5, 82, 0];
  const f = filmF(fIn);
  // A · B: the hook; a slow crane up the wall, then a pan to the fearful one laughing behind
  if (f < 124) return P(f, [shift(V2, -N), F0, A1, K(104, [-1.15, 1.64, 2.35], [-2.9, 1.18, -0.4], 58), K(124, [-0.95, 1.6, 2.6], [-2.85, 1.15, -0.9], 58)]);
  // C · the foreman under the ramada, from below: a slow push in
  if (f < 209) return P(f, [K(124, [-7.7, 1.05, 303.4], [-9.5, 1.45, 307.0], 58), K(209, [-8.0, 1.0, 303.8], [-9.5, 1.4, 307.0], 54)]);
  // D · a lateral travel along the table: the melons go into the baskets; the clever one sniffs the letter
  if (f < 334) return P(f, [K(209, [-8.0, 1.0, 303.8], [-9.5, 1.4, 307.0], 54), K(250, [-10.6, 1.35, 303.5], [-9.6, 0.95, 306.3], 56), K(300, [-8.2, 1.4, 304.0], [-8.9, 1.0, 306.1], 56), K(334, [-7.4, 1.45, 304.0], [-8.3, 1.05, 305.6], 58)]);
  // E · F · FLIGHT 1: up off the porters leaving the hacienda, back over the ramada, the melon field and the temple by the sea; a
  // turn north and a run along the coast road, down to the two walking in the noon sun
  if (f < 436) return P(f, [K(334, [-7.4, 1.45, 304.0], [-8.3, 1.05, 305.6], 58), K(356, [-5.0, 2.2, 301.0], [-6.5, 1.0, 303.2], 62),
    K(392, [-1.5, 12, 290], [-8, 1, 299], 66), K(436, [1.5, 24, 284], [-9, 1, 301], 68)]);
  // F · the road (a cut on «soltaba»): down beside the two walking in the noon sun
  if (f < 551) return P(f, [K(436, [5.2, 5.0, 206], [0, 1.0, 191], 60), K(478, [4.2, 3.4, 200], [0, 1.1, 190], 58), K(512, [3.6, 2.4, 191.5], [0, 1.1, 188.5], 56), K(551, [2.9, 1.45, 185.6], [-0.2, 1.1, 188.0], 54)]);
  // G · FLIGHT 2: at the wall: the letter goes into the gap; the lens climbs over the wall and down to the shade on the other side
  if (f < 682) return P(f, [K(551, [-0.6, 1.5, 4.6], [-2.6, 1.0, 1.4], 60), K(592, [-1.5, 1.45, 2.6], [-3.1, 1.05, 0.9], 56),
    K(620, [-2.6, 3.4, 1.9], [-4.4, 1.6, 0.6], 60), K(644, [-6.2, 2.6, 1.9], [-5.0, 0.8, 0.45], 62), K(672, [-7.55, 1.4, 0.45], [-4.97, 0.8, 0.43], 60), K(682, [-7.7, 1.38, 0.43], [-4.97, 0.82, 0.43], 59)]);
  // H · close on the gap: the letter taken out, held to two ears
  if (f < 775) return P(f, [K(682, [0.45, 1.5, 0.93], [-3.0, 1.15, 0.9], 50), K(775, [0.15, 1.5, 0.92], [-3.0, 1.18, 0.9], 48)]);
  // I · the high five: a fast pull back with a jolt
  if (f < 801) { const v = P(f, [K(775, [0.15, 1.5, 0.92], [-3.0, 1.18, 0.9], 48), K(788, [-0.3, 1.55, 1.4], [-2.2, 1.0, 0.6], 54), J0]);
    return plus(v, shake(f, 784, 0.06)); }
  // J · FLIGHT 3: an orbit of 300° round the two and their baskets, rising: five here, four there
  if (f < 1030) { const ks: number[][] = [];
    for (let i = 0; i < 6; i++) { const t = i / 6, o = orb(801 + 134 * t, JC[0], JC[1], 2.6 - 0.45 * t, JA0 + t * JSPAN, 1.7 + 1.1 * Math.sin(Math.PI * t), 0.5, 60), w = i === 5 ? 0.25 : 0;
      o[4] += (K0[4] - o[4]) * w; o[5] += (K0[5] - o[5]) * w; o[6] += (K0[6] - o[6]) * w; ks.push(o); }
    ks.push(K0, K(1030, [-1.15, 0.38, 1.85], [-2.95, 0.85, -0.15], 60)); return P(f, ks); }
  // K · low on the road under the hidden letter: they gulp the second melon below it
  // L · FLIGHT 4: from the last dune over the walls of Lima, past the belfry, down into the patron's patio
  if (f < 1103) return P(f, [K(1030, [8, 22, -376], [-8, 3, -426], 64), K(1058, [0, 13, -404], [-12, 1, -430], 64), K(1084, [-10.5, 9.0, -424.0], [-14.6, 1.0, -429.0], 62),
    K(1103, [-10.6, 1.6, -426.6], [-15.2, 1.0, -429.3], 60)]);
  // M · low behind the porters; the lens rises with the giant letter and drops back on «dos»
  if (f < 1226) return P(f, [K(1103, [-10.6, 1.6, -426.6], [-15.2, 1.0, -429.3], 60), K(1150, [-12.3, 1.0, -427.0], [-15.6, 1.45, -429.8], 56),
    K(1168, [-12.4, 0.95, -426.9], [-15.6, 1.6, -429.8], 58), K(1192, [-11.9, 1.0, -426.4], [-15.4, 3.6, -429.8], 70), K(1207, [-12.0, 1.0, -426.5], [-15.5, 2.4, -429.8], 64),
    K(1226, [-12.1, 1.05, -426.7], [-15.5, 1.3, -429.6], 58)]);
  // N · they fall on their backs: a pull back, wide
  if (f < 1279) return P(f, [K(1226, [-12.1, 1.05, -426.7], [-15.5, 1.3, -429.6], 58), K(1279, [-9.6, 2.5, -424.6], [-14.6, 0.6, -429.0], 62)]);
  // O · at floor level: the two sitting on the bricks point up at the letter on the desk, out of their reach
  if (f < 1339) return P(f, [K(1279, [-12.0, 0.32, -426.0], [-15.2, 1.0, -429.2], 52), K(1339, [-12.3, 0.34, -426.3], [-15.2, 1.05, -429.2], 50)]);
  // P · down to a macro of the open letter on the desk
  if (f < 1385) return P(f, [K(1339, [-12.3, 0.34, -426.3], [-15.2, 1.05, -429.2], 50), K(1362, [-13.0, 2.0, -428.7], [-15.5, 1.25, -429.6], 56), K(1385, [-13.4, 1.85, -428.8], [-15.4, 1.05, -429.5], 52)]);
  // Q · the flashback: macro of the quill on the sheet that opens up to the table
  if (f < 1486) return P(f, [K(1385, [-9.22, 1.5, 306.2], [-9.22, 0.784, 306.38], 34), K(1486, [-9.22, 1.56, 306.19], [-9.22, 0.784, 306.38], 36)]);
  // R · macro of the ten circles, sinking into the paper
  if (f < 1554) return P(f, [K(1486, [-15.04, 1.43, -428.74], [-15.115, 0.804, -428.882], 48), K(1554, [-15.05, 1.36, -428.76], [-15.115, 0.804, -428.882], 46)]);
  // S · the letter buried in the sand of the road: the circles still there
  if (f < 1598) return P(f, [K(1554, [0.36, 0.66, 60.5], [0.0, 0.02, 59.98], 52), K(1598, [0.28, 0.55, 60.4], [0.0, 0.02, 59.98], 48)]);
  // T · the patron counts the melons, one by one
  if (f < 1668) return P(f, [K(1598, [-15.3, 2.25, -427.35], [-15.4, 1.12, -429.5], 56), K(1668, [-15.32, 2.2, -427.5], [-15.4, 1.12, -429.5], 54)]);
  // U · from behind the patron: the porters bow their way out to the bright zaguan; the lens swings round him: the sun behind his head
  if (f < 1762) return P(f, [K(1668, [-15.32, 2.2, -427.5], [-15.4, 1.12, -429.5], 54), K(1700, [-13.0, 2.15, -424.2], [-14.1, 1.0, -428.4], 60),
    K(1730, [-9.7, 1.9, -423.7], [-13.2, 1.0, -428.2], 58), K(1762, [-8.4, 1.7, -423.4], [-13.6, 1.1, -428.8], 56)]);
  // V · the next trip: the blindfold, and the push into the hook frame
  return P(f, [K(1762, [0.6, 1.9, 4.6], [-2.7, 1.1, 0.5], 58), V1, V2, K(N, F0POS, F0AT, F0FOV), shift(A1, N)]);
}

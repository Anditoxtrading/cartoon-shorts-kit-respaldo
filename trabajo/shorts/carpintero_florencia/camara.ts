// El carpintero · THE CAMERA: a pure function of the frame. One path of keys per shot:
// [frame, x, y, z, look-at x, y, z, vertical fov, roll°]. The path runs on heading and pitch (a close look-at never whips the lens).
import { path, filmF } from "./pistas";
import { N, THUMB } from "./layout";

type V = [number, number, number];
/** the approved still 9100 (fija.ts): the hook frame */
export const F0POS: V = [13.75, 1.05, -0.8];
export const F0AT: V = [10.9, 1.7, -4.1];
export const F0FOV = 62;
const K = (f: number, p: V, t: V, fov: number, roll = 0) => [f, ...p, ...t, fov, roll];
const P = (f: number, keys: number[][]) => {
  let prev = 0;
  const kk = keys.map((k, i) => { const d = [k[4] - k[1], k[5] - k[2], k[6] - k[3]], h = Math.hypot(d[0], d[2]);
    let yaw = Math.atan2(d[0], d[2]); if (i) { while (yaw - prev > Math.PI) yaw -= 2 * Math.PI; while (yaw - prev < -Math.PI) yaw += 2 * Math.PI; } prev = yaw;
    return [k[0], k[1], k[2], k[3], yaw, Math.atan2(d[1], h), k[7], k[8]]; });
  const [x, y, z, yaw, pitch, fov, roll] = path(f, kk), c = Math.cos(pitch);
  return [x, y, z, x + 20 * Math.sin(yaw) * c, y + 20 * Math.sin(pitch), z + 20 * Math.cos(yaw) * c, fov, roll]; };

// the last shot runs on into the first: the same keys on both sides of the seam
const N1 = K(1800, [11.75, 1.25, -0.25], [9.55, 1.0, -4.05], 52), N2 = K(1858, [12.75, 1.12, -0.55], [10.2, 1.5, -4.1], 58);
const F0 = K(0, F0POS, F0AT, F0FOV), A1 = K(84, [13.2, 1.15, -1.45], [10.95, 1.72, -4.05], 57);
const shift = (k: number[], df: number) => [k[0] + df, ...k.slice(1)];

export function view(fIn: number): number[] {
  if (fIn === THUMB) return [13.35, 1.3, -1.24, 10.9, 1.38, -3.9, 58, 0];
  const f = filmF(fIn);
  // A · the hook: the approved still, a slow push to the two faces (the curve comes in from the last shot)
  if (f < 85) return P(f, [shift(N1, -N), shift(N2, -N), F0, A1]);
  // B · the shop: round the bench, the carpenter laughing behind it
  if (f < 164) return P(f, [K(85, [17.75, 1.55, -5.0], [20.5, 1.25, -7.0], 54), K(164, [17.62, 1.6, -8.85], [20.5, 1.25, -6.9], 52)]);
  // C · the loggia at dusk: along the table to the empty stool, up to the architect's face
  if (f < 273) return P(f, [K(164, [-17.9, 1.6, 2.75], [-16.5, 1.05, 5.75], 54), K(236, [-15.6, 1.45, 2.65], [-14.7, 0.72, 4.7], 52), K(273, [-12.2, 1.45, 3.4], [-12.25, 1.15, 5.75], 48)]);
  // D · night, the carpenter's door: the approved still, then along the wall to the barred window
  if (f < 396) return P(f, [K(273, [14.75, 1.35, 24.05], [16.6, 1.6, 27.45], 58), K(318, [14.82, 1.4, 24.35], [16.6, 1.62, 27.3], 56),
    K(366, [14.5, 1.7, 24.15], [16.95, 1.8, 25.8], 54), K(396, [14.25, 1.72, 24.0], [16.85, 1.75, 25.95], 56)]);
  // E · the square at night: down from the baptistery's lantern to the two by its door, then the bailiff and the scroll on the ground
  if (f < 597) return P(f, [K(396, [7.5, 8.0, -2.5], [-8, 14.5, -19.5], 60), K(450, [4.6, 2.2, -5.8], [1.5, 1.4, -9.6], 56), K(470, [4.4, 1.8, -6.0], [1.35, 1.3, -9.6], 54),
    K(512, [4.85, 1.55, -5.7], [1.75, 1.3, -9.55], 50), K(566, [4.6, 1.45, -5.95], [1.95, 1.15, -9.6], 50), K(597, [4.15, 1.15, -6.2], [2.4, 0.35, -8.6], 54)]);
  // F · the cell: across the prisoners to the approved still, a push to the judge's oath
  if (f < 709) return P(f, [K(597, [61.2, 1.85, 2.6], [58.9, 1.2, -1.6], 62), K(640, [62.0, 1.95, 2.75], [60.44, 1.1, -0.93], 66), K(709, [62.05, 1.85, 1.95], [61.35, 1.4, -0.45], 60)]);
  // G · the prison door, a cold morning: low on the coins, back for the hug and the scolding
  if (f < 854) return P(f, [K(709, [60.3, 1.35, 9.2], [60.1, 1.0, 5.0], 62), K(760, [60.4, 1.35, 9.0], [60.2, 1.0, 5.0], 60), K(792, [61.05, 1.6, 10.2], [61.0, 1.2, 4.9], 62), K(854, [61.05, 1.6, 9.9], [61.0, 1.2, 4.9], 60)]);
  // H · Matteo's room: a slow push over the table; the palms come up into a near-still close shot
  if (f < 993) return P(f, [K(854, [83.05, 1.75, 3.0], [83.0, 1.0, -0.9], 56), K(944, [83.2, 1.6, 2.3], [83.1, 1.0, -0.85], 52), K(968, [83.42, 1.5, 2.0], [83.42, 1.0, -0.75], 50), K(993, [83.45, 1.45, 1.85], [83.45, 1.0, -0.75], 48)]);
  // I · the cup, close; it widens as he drinks and drops
  if (f < 1037) return P(f, [K(993, [84.3, 1.15, 0.75], [83.8, 0.9, -0.15], 48), K(1037, [84.3, 1.25, 1.2], [83.55, 0.95, -0.5], 50)]);
  // J · the bedroom from above: feet on the pillow
  if (f < 1119) return P(f, [K(1037, [103.05, 3.0, -0.97], [102.6, 0.55, -1.0], 64), K(1119, [102.95, 2.95, -0.97], [102.55, 0.55, -1.0], 60)]);
  // K · on the bed's edge: the stretch, Matteo comes in and sits, close from one to the other
  if (f < 1312) return P(f, [K(1119, [101.75, 1.45, 2.3], [101.6, 0.95, -0.6], 52), K(1156, [101.8, 1.42, 2.15], [101.65, 0.95, -0.6], 50),
    K(1200, [102.35, 1.42, 2.35], [102.15, 0.95, -0.5], 52), K(1268, [102.3, 1.4, 2.15], [102.1, 0.95, -0.55], 50),
    K(1278, [101.95, 1.25, 1.4], [101.62, 1.0, -0.55], 48), K(1294, [102.2, 1.25, 1.4], [102.5, 1.0, -0.5], 48), K(1312, [101.95, 1.25, 1.35], [101.62, 1.0, -0.55], 48)]);
  // L · up the west facade past the rehearsing windows, over the eaves to the architect on his roof terrace
  if (f < 1421) return P(f, [K(1312, [15.9, 4.0, 36.6], [13.3, 6.2, 40.0], 58), K(1360, [16.0, 7.0, 37.4], [13.3, 8.8, 40.6], 58),
    K(1396, [16.0, 15.6, 38.6], [11.6, 16.8, 41.0], 60), K(1421, [12.45, 17.9, 40.25], [10.4, 17.4, 41.3], 54)]);
  // M · the street: backwards in front of him the whole way; the argument; up over the crowd
  if (f < 1725) return P(f, [K(1421, [15.25, 1.62, 49.6], [15.25, 1.55, 53.2], 56), K(1567, [15.2, 1.6, 44.9], [15.25, 1.5, 48.3], 56),
    K(1600, [16.25, 1.5, 44.5], [14.95, 1.45, 47.4], 54), K(1622, [16.2, 1.6, 44.3], [14.95, 1.45, 47.4], 54),
    K(1668, [16.0, 5.0, 42.2], [15.0, 1.0, 48.2], 62), K(1725, [15.9, 4.8, 42.5], [15.0, 1.1, 48.0], 60)]);
  // N · the square, morning: the cart is loaded, the UNGHERIA crate, back to the hook
  return P(f, [K(1725, [12.45, 1.55, 0.95], [9.9, 1.1, -4.2], 56), N1, N2, K(N, F0POS, F0AT, F0FOV), shift(A1, N)]);
}

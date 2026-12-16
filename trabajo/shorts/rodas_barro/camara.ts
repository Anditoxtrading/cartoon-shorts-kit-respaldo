// La torre del barro · THE CAMERA: a pure function of the frame. One path of keys per shot:
// [frame, x, y, z, look-at x, y, z, vertical fov, roll°]. The path runs on heading and pitch (a close look-at never whips the lens).
import { path, filmF, towerAt, sat } from "./pistas";
import { N, THUMB, TABLE, SHIP, TROPHY, STUCK, COURT } from "./layout";

type V = [number, number, number];
/** the approved still 9100 (fija.ts): the hook frame */
export const F0POS: V = [-2.4, 14.2, 5.6];
export const F0AT: V = [0.1, 8.0, -0.5];
export const F0FOV = 68;
const K = (f: number, p: V, t: V, fov: number, roll = 0) => [f, ...p, ...t, fov, roll];
const P = (f: number, keys: number[][]) => {
  let prev = 0;
  const kk = keys.map((k, i) => { const d = [k[4] - k[1], k[5] - k[2], k[6] - k[3]], h = Math.hypot(d[0], d[2]);
    let yaw = Math.atan2(d[0], d[2]); if (i) { while (yaw - prev > Math.PI) yaw -= 2 * Math.PI; while (yaw - prev < -Math.PI) yaw += 2 * Math.PI; } prev = yaw;
    return [k[0], k[1], k[2], k[3], yaw, Math.atan2(d[1], h), k[7], k[8]]; });
  const [x, y, z, yaw, pitch, fov, roll] = path(f, kk), c = Math.cos(pitch);
  return [x, y, z, x + 20 * Math.sin(yaw) * c, y + 20 * Math.sin(pitch), z + 20 * Math.cos(yaw) * c, fov, roll]; };
const shift = (k: number[], df: number) => [k[0] + df, ...k.slice(1)];
/** a short tremor (the ground under 20 elephants, the sink): added to the position, decays */
const shake = (f: number, at: number, amp: number, len = 16) => { if (f < at || f > at + len) return [0, 0, 0]; const e = amp * (1 - (f - at) / len);
  return [e * Math.sin(f * 2.3), e * Math.sin(f * 3.1 + 1), e * 0.6 * Math.sin(f * 2.7 + 2)]; };
const plus = (v: number[], d: number[]) => [v[0] + d[0], v[1] + d[1], v[2] + d[2], v[3] + d[0], v[4] + d[1], v[5] + d[2], v[6], v[7]];
/** a ship-local point (+x bow, y up) to world */
export const shipW = (lx: number, ly: number, lz: number, drift = 0): V => { const c = Math.cos(SHIP.ry), s = Math.sin(SHIP.ry); const x = lx - drift; return [SHIP.x + x * c + lz * s, ly - 0.8, SHIP.z - x * s + lz * c]; };

// the end runs on into the start: the same keys on both sides of the seam
const O1 = K(1799, [-5.2, 17.4, 11.0], [0.2, 8.6, -0.6], 66), O2 = K(1846, [-3.0, 15.0, 7.0], [0.1, 8.1, -0.5], 67);
const F0 = K(0, F0POS, F0AT, F0FOV), A1 = K(104, [-1.55, 13.05, 3.7], [0.35, 8.7, -0.95], 60);

export function view(fIn: number): number[] {
  if (fIn === THUMB) return [-10.6, 1.25, 40.6, -4.0, 9.5, 22.0, 70, 0];
  const f = filmF(fIn);
  // A · the hook: the approved still, a slow push to the architect at the chain (the curve comes in from the last shot)
  if (f < 105) return P(f, [shift(O1, -N), shift(O2, -N), F0, A1]);
  // B · on the walk: past the hauling architect to the neighbours who come with torches and hold their noses
  if (f < 184) return P(f, [K(105, [-3.6, 12.0, -4.7], [2.4, 9.9, -2.0], 62), K(150, [-3.5, 11.95, -4.7], [2.8, 9.9, -2.1], 60), K(184, [-3.4, 11.9, -4.7], [3.1, 9.95, -2.2], 58)]);
  // C · noon under the stoa: the magistrate takes the purse out of the architect's hand
  if (f < 258) return P(f, [K(184, [-8.0, 1.6, -81.7], [-8.1, 1.25, -85.7], 54), K(258, [-7.9, 1.55, -82.3], [-8.05, 1.3, -85.7], 50)]);
  // D · the model, close, the crane at work; back to the purse put in the foreigner's hand
  if (f < 406) return P(f, [K(258, [-4.15, 1.42, -84.75], [-4.05, 1.0, -86.35], 54), K(340, [-4.35, 1.5, -84.2], [-4.1, 1.05, -86.4], 54),
    K(372, [-5.6, 1.62, -82.2], [-5.4, 1.28, -86.4], 56), K(406, [-5.9, 1.65, -81.4], [-5.6, 1.3, -86.4], 56)]);
  // E · the plain: the tower rolls past the fleet; up its 40 m; down on the wheels as the ground shakes
  if (f < 559) { const t = towerAt(f), X = t.x, Z = t.z;
    const v = P(f, [K(406, [X - 14, 2.2, Z + 22], [X + 4, 5, Z + 6], 62), K(446, [X - 30, 3.5, Z + 14], [X, 12, Z], 60), K(515, [X - 16, 40, Z + 22], [X, 36, Z], 60),
      K(559, [X - 10, 47, Z + 26], [X - 6, 20, Z - 90], 62)]);
    return plus(v, shake(f, 536, 0.35, 20)); }
  // F · the walk at dusk, low: the foreigner pushed to the parapet, the tower behind him, his model's boom snaps
  if (f < 697) return P(f, [K(559, [7.4, 10.3, -4.0], [8.6, 12.4, 6.0], 68), K(640, [7.45, 10.3, -3.95], [8.7, 12.6, 6.0], 64), K(697, [7.5, 10.25, -3.9], [8.8, 12.5, 6.0], 60)]);
  // G · the courtyard: over the kneeling city to the architect on his stool; push to the raised finger
  if (f < 850) { const t = towerAt(830); return P(f, [K(697, [59.4, 2.4, -43.1], [61.0, 0.9, -34.5], 60), K(780, [59.5, 2.25, -42.9], [60.9, 1.0, -34.8], 58),
    K(812, [60.6, 1.7, -41.4], [60.9, 1.75, -38.4], 50), K(850, [60.6, 1.55, -41.7], [t.x, 22, t.z], 64)]); }
  // H · night on the walk: along the queue of buckets, pots and a barrel to the hopper
  if (f < 975) return P(f, [K(850, [-8.8, 11.4, -7.2], [-5.6, 10.0, -2.6], 52), K(930, [-5.4, 11.3, -7.0], [-2.6, 10.1, -2.5], 50), K(975, [-4.0, 11.2, -6.9], [-1.6, 10.2, -2.4], 50)]);
  // I · dawn, the plain from the side, low: the tower rolls in to the drums and stops dead at the mud
  if (f < 1085) return P(f, [K(975, [-27, 1.9, 50], [-3, 8.5, 27], 62), K(1049, [-26, 1.9, 46], [-3, 8.0, 23.5], 60), K(1085, [-25.5, 1.9, 45.5], [-3, 8.0, 23.5], 60)]);
  // J · the approved mud still: the soldiers push, the tower goes… down (the lens jolts)
  if (f < 1204) { const v = P(f, [K(1085, [-12.5, 1.5, 38.5], [-3.6, 4.6, 27.5], 62), K(1130, [-13, 1.55, 39.2], [-3.5, 5.2, 27], 62), K(1176, [-19.5, 2.3, 46.4], [-3, 8.6, 23.5], 66), K(1204, [-20, 2.4, 47], [-3, 9.0, 23], 66)]);
    return plus(v, shake(f, 1168, 0.28, 22)); }
  // K · low along the wheels: the muddy soldier, the row of wheels, the dry ruts behind, the knife into the butter
  if (f < 1540) return P(f, [K(1204, [13.8, 1.3, 11.4], [9.2, 1.3, 16.8], 54), K(1250, [13.4, 1.1, 11.8], [8.8, 1.3, 17.4], 54),
    K(1300, [12.9, 1.1, 18.5], [8.6, 1.4, 22.5], 56), K(1340, [12.9, 1.2, 24.6], [8.6, 1.4, 28.6], 56),
    K(1374, [10.4, 1.5, 24.2], [6.8, 0.3, 50], 58), K(1398, [10.3, 1.5, 24.0], [6.8, 0.3, 50], 56),
    K(1446, [12.0, 1.2, 27.9], [8.6, 0.25, 28.6], 36), K(1540, [11.9, 1.15, 28.0], [8.6, 0.2, 28.6], 32)]);
  // L · the whole tower, leaning: back from the soldiers at its front to the wide frame
  if (f < 1643) return P(f, [K(1540, [-8.6, 1.55, 37.4], [-2.6, 3.2, 28.5], 60), K(1590, [-11.5, 1.7, 40.0], [-2.8, 5.0, 26.5], 62), K(1643, [-17, 1.9, 45], [-3, 7.5, 24], 64)]);
  // M · the king's bow: arms crossed, a huff, the finger at the sea; the ship backs off
  if (f < 1710) return P(f, [K(1643, shipW(17.5, 3.7, 5.6), shipW(12.4, 3.0, 0), 50), K(1710, shipW(18, 3.6, 6.2), shipW(11.6, 3.0, 0), 52)]);
  // N · the agora: low on the architect and his purse, up the trophy to the flag
  if (f < 1799) return P(f, [K(1710, [-1.6, 1.3, -50.6], [-4.2, 2.3, -54.6], 58), K(1755, [-1.2, 1.2, -49.4], [-4.4, 5.0, -56.5], 64), K(1799, [4.0, 1.3, -46.4], [TROPHY.x, 26, TROPHY.z], 66)]);
  // O · back on the walk at night: down to the chain, into the hook frame
  return P(f, [O1, O2, K(N, F0POS, F0AT, F0FOV), shift(A1, N)]);
}
export const STUCK_AT = STUCK; export const TABLE_AT = TABLE;

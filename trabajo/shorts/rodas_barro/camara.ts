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

// the end runs on into the start: the same keys on both sides of the seam. O opens looking UP at the night sky (the match of N's last
// frame, which looks up past the trophy's flag at the noon sky), then comes down to the walk and the chain
const O1 = K(1799, [-5.2, 17.4, 11.0], [-4.0, 40, 3.0], 70), O2 = K(1846, [-3.0, 15.0, 7.0], [0.1, 8.1, -0.5], 67);
const F0 = K(0, F0POS, F0AT, F0FOV);

export function view(fIn: number): number[] {
  if (fIn === THUMB) return [-10.6, 1.25, 40.6, -4.0, 9.5, 22.0, 70, 0];
  const f = filmF(fIn);
  // A + B · ONE FLIGHT: the approved hook frame; on «porquería» the lens dives down the outer face along the brown jet to the splash,
  // looks up the whole wall (low, wide), cranes up the face, crosses over the merlons onto the walk and settles on the architect, with
  // the neighbours coming along the walk behind him («Los vecinos…»)
  if (f < 184) return P(f, [shift(O1, -N), shift(O2, -N), F0, K(30, [-2.0, 12.2, 7.2], [-0.6, 3.0, 0.8], 70), K(58, [5.5, 1.1, 11.5], [-1.2, 6.5, 0.0], 74),
    K(82, [0.9, 6.2, 5.6], [-0.3, 11.4, -0.6], 72), K(104, [-1.6, 13.2, 2.4], [1.0, 9.9, -1.8], 64), K(130, [2.35, 13.2, 2.4], [2.35, 11.0, -2.6], 72),
    K(156, [2.35, 13.1, 2.2], [2.35, 11.0, -2.6], 70), K(184, [2.35, 13.0, 2.0], [2.35, 11.0, -2.6], 68)]);
  // C · noon under the stoa, low on the magistrate (the one in charge) as he strides in and takes the purse; push to the architect's face
  if (f < 258) return P(f, [K(184, [-6.4, 0.75, -82.0], [-8.6, 1.4, -85.8], 62), K(225, [-6.6, 0.85, -81.6], [-8.3, 1.45, -85.8], 60), K(258, [-6.9, 1.0, -81.4], [-7.9, 1.6, -85.6], 62)]);
  // D · a macro ORBIT round the model while its crane grabs the tiny tower («atrapaba torres»), then a fast pull-back to the crowd
  if (f < 406) return P(f, [K(258, [-4.75, 1.85, -84.6], [-4.05, 1.05, -86.35], 42), K(300, [-4.4, 1.9, -84.45], [-4.05, 1.06, -86.4], 46),
    K(332, [-3.6, 1.95, -84.5], [-4.05, 1.1, -86.4], 48), K(348, [-3.4, 1.95, -84.7], [-4.1, 1.12, -86.45], 50),
    K(374, [-4.6, 2.0, -81.8], [-4.8, 1.3, -86.4], 58), K(406, [-5.4, 1.85, -81.0], [-5.2, 1.3, -86.4], 60)]);
  // E · the 40 m flight: low in front of a rolling wheel; on «torre» straight up the front face, floor after floor; over the top onto
  // the king on his fighting platform, the camp and the bay beyond; the ground shakes on «elefantes». Keys in the tower's own frame
  if (f < 559) { const t = towerAt(f), X = t.x, Z = t.z;
    const v = P(f, [K(406, [X - 6, 0.8, Z - 17], [X - 3.2, 1.6, Z - 5.6], 64), K(436, [X - 9, 1.6, Z - 20], [X - 4, 5, Z - 6], 66),
      K(470, [X - 20, 14, Z - 26], [X - 2, 19, Z - 2], 70), K(500, [X - 16, 32, Z - 20], [X - 1, 34, Z - 1], 68), K(526, [X - 5, 44, Z - 7], [X + 0.6, 40.6, Z + 2.2], 62),
      K(559, [X + 3.6, 41.6, Z - 2.6], [X + 0.8, 41.2, Z + 1.5], 56)]);
    return plus(v, shake(f, 536, 0.35, 20)); }
  // F + G · ONE TAKE. The foreigner shoved to the parapet; his gulp; the lens pulls back and up: the big crane on the wall swings its
  // boom at the tower and snaps («no funcionaba»). Then a flight over the roofs of the city to the architect's courtyard, down among the
  // kneeling crowd, an orbit round the old man to his raised finger, and up to the tower over the roofs («la torre es mía»)
  if (f < 850) { const t = towerAt(830);
    return P(f, [K(559, [7.3, 10.35, -4.1], [8.4, 12.2, 6.0], 68), K(600, [7.35, 10.32, -4.0], [8.5, 12.3, 6.0], 64), K(636, [7.4, 10.3, -3.95], [8.6, 12.4, 6.0], 60),
      K(664, [5.6, 13.6, -8.6], [11.0, 12.6, 4.5], 64), K(696, [4.8, 15.4, -10.4], [11.6, 11.4, 5.5], 64),
      K(736, [40, 22, -22], [60.5, 1.0, -37.5], 64), K(764, [58.6, 6.4, -29.8], [60.5, 1.3, -38.4], 60), K(796, [61.9, 1.9, -35.4], [60.4, 1.45, -38.4], 54),
      K(818, [63.0, 1.7, -38.9], [60.4, 1.45, -38.5], 56), K(836, [60.54, 1.5, -40.81], [58.94, 2.56, -35.03], 62), K(850, [60.6, 1.45, -41.0], [58.94, 3.4, -34.9], 64)]); }
  // H · night on the walk: along the queue («todos»), then up and round the hopper from the north to the east (its pulley frame stands on
  // the south side): the bucket (north-west), the pot (south-west), the barrel (north) — and the lens follows the gush down into the funnel
  if (f < 975) return P(f, [K(850, [-12.4, 12.4, -3.6], [-2.4, 10.0, -2.6], 56), K(884, [-4.5, 12.6, -4.6], [-1.5, 10.2, -2.4], 56),
    K(900, [-1.0, 12.4, -5.6], [-1.4, 10.25, -2.6], 54), K(912, [1.8, 12.3, -4.6], [-1.4, 10.3, -2.7], 56), K(936, [2.6, 12.6, -2.9], [-1.4, 10.3, -2.95], 58),
    K(958, [2.5, 12.6, -2.8], [-1.3, 10.4, -2.7], 58), K(968, [-0.2, 12.2, -2.5], [-1.25, 10.2, -2.5], 58), K(975, [-1.24, 10.75, -2.45], [-1.3, 8.0, -2.46], 64)]);
  // I · dawn: out of the dark mouth of the hole (the gush went in at the top), back from the wall and up over the brown lake, sliding
  // past the flank of the 40 m tower that rolls in to the drums; it stops at the lake's edge («se detuvo a pocos pasos»), the wall beyond
  if (f < 1085) return P(f, [K(975, [-0.75, 0.84, 0.95], [-0.75, 0.82, -2.0], 70), K(996, [1.5, 3.4, 8.5], [-0.6, 1.4, 0.0], 70),
    K(1022, [17, 8.5, 16], [1, 3.5, 2], 68), K(1048, [26, 11, 38], [5.5, 10, 23.7], 66), K(1085, [29, 14, 45], [6, 16, 24], 62)]);
  // J · close on two pushers at a rear wheel; a fast pull-back to the whole tower for the drop (the lens jolts; mud hits it)
  if (f < 1204) { const v = P(f, [K(1085, [-3.3, 1.35, 35.0], [-3.2, 1.15, 30.6], 60), K(1138, [-3.4, 1.4, 35.4], [-3.2, 1.2, 30.6], 58),
      K(1166, [-6.6, 1.3, 38.8], [-3.0, 2.6, 28.0], 54), K(1182, [-6.8, 1.32, 39.1], [-3.0, 2.8, 28.0], 56), K(1204, [-7.0, 1.35, 39.4], [-3.0, 3.0, 28.0], 58)]);
    return plus(v, shake(f, 1168, 0.28, 22)); }
  // K · the muddy soldier («¿Cómo para un charco a un gigante?»); out to a low three-quarter view of the tower gone glassy, so the few
  // wheels show («unas pocas ruedas»); a fast low flight along the dry ruts behind it («en tierra seca, el suelo aguanta»)
  if (f < 1405) return P(f, [K(1204, [13.8, 1.3, 11.4], [9.2, 1.3, 16.8], 54), K(1250, [13.4, 1.1, 11.8], [8.8, 1.3, 17.4], 54),
    K(1296, [38, 10, 9], [0, 14, 23], 66), K(1330, [20, 2.4, 8], [0, 1.6, 23], 60), K(1344, [18.5, 2.2, 10.5], [0, 1.6, 24], 60), K(1376, [12.5, 1.4, 36], [7.0, 0.4, 66], 66), K(1405, [6.0, 0.95, 66], [5.9, 0.35, 96], 66)]);
  // Q · the macro: a wheel goes into the mud like a knife into butter (the mud climbs its spokes)
  if (f < 1540) return P(f, [K(1405, [13.6, 1.15, 35.6], [8.0, 0.8, 26.4], 52), K(1540, [11.3, 0.75, 32.0], [8.7, 0.7, 26.4], 46)]);
  // L · the whole tower, leaning: back from the soldiers at its back to the approved wide frame
  if (f < 1643) return P(f, [K(1540, [-2.1, 1.3, 33.7], [-3.4, 1.15, 31.2], 38), K(1556, [-2.3, 1.3, 34.4], [-3.3, 1.2, 31.2], 44), K(1600, [-8, 1.4, 40.5], [-3.2, 4.0, 28], 60), K(1643, [-17, 1.9, 45], [-3, 7.5, 24], 64)]);
  // M · the king at his bow: a huff, arms up («levantó el sitio»); the lens flies back and up off the bow: the fleet rows away into the sea
  if (f < 1710) return P(f, [K(1643, shipW(17.5, 3.7, 5.6), shipW(12.4, 3.0, 0), 50), K(1670, shipW(18, 3.6, 6.0), shipW(12.0, 3.0, 0), 52),
    K(1676, shipW(18.5, 3.8, 6.4), shipW(11.6, 3.0, 0), 54), K(1694, shipW(26, 10, 13), shipW(6, 1, 0), 60), K(1710, shipW(34, 18, 21), [240, 0, 105], 70)]);
  // N · the agora: low on the architect and his purse, up the trophy to its flag and on into the noon sky
  if (f < 1799) return P(f, [K(1710, [-2.4, 1.2, -51.4], [-4.2, 1.4, -54.6], 58), K(1755, [-1.9, 1.15, -50.6], [-4.4, 3.0, -56.5], 64), K(1799, [3.6, 1.2, -46.6], [-3.0, 50, -62], 70)]);
  // O · from the night sky down to the walk and the chain, into the hook frame
  return P(f, [O1, O2, K(N, F0POS, F0AT, F0FOV), shift(K(30, [-2.0, 12.2, 7.2], [-0.6, 3.0, 0.8], 70), N)]);
}
export const STUCK_AT = STUCK; export const TABLE_AT = TABLE;

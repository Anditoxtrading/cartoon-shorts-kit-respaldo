// El agua del Ganges · THE CAMERA: a pure function of the frame. One path of keys per shot: [frame, x, y, z, look-at x, y, z, vertical fov, roll°].
// The path runs on heading and pitch, so a close look-at never whips the lens. The hook (A) starts on the approved still 9100 and the last
// shot (R-S) ends on it exactly: the loop.
import { path, filmF, on, N } from "./pistas";
import { THUMB, SEA, SHIP, SHIP_SEA, HALL, INT, HOLD, LON, BANQ } from "./layout";

export type V = [number, number, number];
const K = (f: number, p: V, t: V, fov: number, roll = 0) => [f, ...p, ...t, fov, roll];
const P = (f: number, keys: number[][]) => {
  let prev = 0;
  const kk = keys.map((k, i) => { const d = [k[4] - k[1], k[5] - k[2], k[6] - k[3]], h = Math.hypot(d[0], d[2]);
    let yaw = Math.atan2(d[0], d[2]); if (i) { while (yaw - prev > Math.PI) yaw -= 2 * Math.PI; while (yaw - prev < -Math.PI) yaw += 2 * Math.PI; } prev = yaw;
    return [k[0], k[1], k[2], k[3], yaw, Math.atan2(d[1], h), k[7], k[8]]; });
  const [x, y, z, yaw, pitch, fov, roll] = path(f, kk), c = Math.cos(pitch);
  return [x, y, z, x + 20 * Math.sin(yaw) * c, y + 20 * Math.sin(pitch), z + 20 * Math.cos(yaw) * c, fov, roll]; };
const add = (a: V, b: V): V => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];

/** the approved stills (fija.ts) */
export const V9100 = { pos: [-1.3, 1.45, -9.6] as V, at: [4.7, 3.15, 0.8] as V, fov: 68 };
export const V9101 = { pos: [HALL.x + 0.4, 1.5, HALL.z - 2.4] as V, at: [HALL.x - 0.1, 1.75, HALL.z + 6] as V, fov: 70 };
export const DECK_Y = SEA.y + SHIP.free;
/** a mark on the floor seen from a camera: `depth` metres along the view, `side` metres to the image right */
export const mk = (v: { pos: V; at: V }, depth: number, side: number): [number, number] => { const dx = v.at[0] - v.pos[0], dz = v.at[2] - v.pos[2], l = Math.hypot(dx, dz), x = dx / l, z = dz / l;
  return [v.pos[0] + x * depth - z * side, v.pos[2] + z * depth + x * side]; };
const I = (x: number, y: number, z: number): V => [INT.x + x, y, INT.z + z];
const Hd = (x: number, y: number, z: number): V => [HOLD.x + x, y, HOLD.z + z];
const Ln = (x: number, y: number, z: number): V => [LON.x + x, y, LON.z + z];
const Bq = (x: number, y: number, z: number): V => [BANQ.x + x, y, BANQ.z + z];
/** the ship at sea, in its own frame (bow +x, deck y = DECK_Y) */
const Sh = (x: number, y: number, z: number): V => [SHIP_SEA.x + x, DECK_Y + y, SHIP_SEA.z + z];

const F0 = K(0, V9100.pos, V9100.at, V9100.fov);
const SHOT: [number, number[][]][] = [
  // A: the hook, a slow push; A2 (flight A): the lens rises with the hoisted jar and swings over the aft deck to the four servants
  [0, [F0, K(100, add(V9100.pos, [0.3, 0.0, 0.52]), add(V9100.at, [0, 0.05, 0]), 66), K(118, add(V9100.pos, [0.32, 0.15, 0.6]), [5.0, 4.2, 1.2], 66),
    K(146, [-0.9, 3.0, -8.3], [5.2, 7.6, 1.8], 68), K(178, [-2.6, 5.6, -5.0], [-3.6, 6.0, 6.5], 68), K(200, [-5.86, 5.46, 1.25], [-9.3, 3.5, 7.0], 62), K(213, [-6.7, 5.06, 2.59], [-9.4, 3.45, 7.1], 59)]],
  // B: a long lens over the sages' heads to the king on his gaddi reading the letter; in on the crown; out to the courtier
  [214, [K(214, [HALL.x + 0.35, 2.25, -2.3], [HALL.x, 1.25, 4.45], 24), K(262, [HALL.x + 0.33, 2.22, -2.2], [HALL.x, 1.2, 4.4], 21), K(282, [HALL.x + 0.32, 2.2, -2.15], [HALL.x + 0.05, 1.02, 4.12], 12),
    K(305, [HALL.x + 0.32, 2.2, -2.15], [HALL.x + 0.05, 1.04, 4.14], 12), K(326, [HALL.x + 0.3, 2.22, -2.2], [HALL.x - 0.75, 1.15, 4.3], 26), K(337, [HALL.x + 0.3, 2.22, -2.2], [HALL.x - 0.8, 1.15, 4.3], 27)]],
  // C: zoom out and down to the approved still 9101 (the sages, the palm up); truck and pan to the ocean mural; the lamp goes out
  [338, [K(338, [HALL.x + 0.3, 2.22, -2.2], [HALL.x - 0.8, 1.15, 4.3], 27), K(372, V9101.pos, V9101.at, V9101.fov), K(374, V9101.pos, V9101.at, V9101.fov),
    K(412, [HALL.x + 1.5, 1.55, -2.75], [HALL.x + 6.4, 2.2, 3.55], 68), K(452, [HALL.x + 5.6, 1.65, -2.9], [HALL.x + 11, 2.1, -0.4], 62), K(466, [HALL.x + 6.2, 1.6, -2.7], [HALL.x + 11, 1.8, -0.4], 56)]],
  // D: days pass: a high angle over the council that comes down to the king and the scroll of five conditions
  [467, [K(467, [HALL.x + 0.3, 6.2, -5.2], [HALL.x, 0.6, 2.0], 62), K(540, [HALL.x + 0.25, 1.75, -1.9], [HALL.x, 1.2, 2.4], 58), K(579, [HALL.x + 0.2, 1.7, -1.6], [HALL.x, 1.2, 2.4], 56)]],
  // E-I (flight B): the galley (the beef out of the porthole, NO BEEF), through the corridor into the cabin (the shrine), low to the earth under the bed,
  // the food offered, the king's cup, and down into the water
  [580, [K(580, I(3.3, 1.6, 0.9), I(1.6, 1.3, -2.4), 66), K(626, I(3.3, 1.6, 0.85), I(1.75, 1.3, -2.4), 64), K(642, I(3.5, 1.6, 0.75), I(4.75, 1.65, -2.4), 64),
    K(652, I(3.7, 1.6, 0.65), I(4.85, 1.65, -2.4), 64), K(668, I(4.8, 1.55, 0.15), I(8.5, 1.5, 0.0), 66), K(700, I(14.6, 1.5, 0.0), I(20, 1.4, 0.4), 66),
    K(716, I(17.2, 1.45, -0.2), I(22.6, 1.15, 1.8), 66), K(740, I(22.3, 2.0, -0.2), I(20.9, 0.35, 2.1), 66), K(790, I(22.15, 1.92, -0.05), I(20.85, 0.3, 2.15), 64),
    K(812, I(18.6, 1.4, -0.95), I(21.25, 1.0, 2.05), 64), K(860, I(18.95, 1.35, -0.6), I(21.1, 1.0, 2.1), 62), K(890, I(19.3, 1.3, -0.5), I(20.3, 1.0, 1.5), 56),
    K(940, I(20.1, 1.55, 0.85), I(20.35, 1.15, 1.48), 58), K(972, I(20.33, 1.52, 1.38), I(20.35, 1.22, 1.5), 66)]],
  // J: the hold: three jars lashed in a row; four sailors push in a chain and cannot move the first one
  // K: round to the middle jar (one take with J); its front half slides away (a section) and it fills to the brim, a sailor beside it for scale
  [973, [K(973, Hd(1.3, 1.65, -5.05), Hd(-4.15, 1.15, -0.96), 70), K(1040, Hd(1.2, 1.6, -5.0), Hd(-4.15, 1.15, -0.96), 68), K(1106, Hd(0.3, 1.5, -4.7), Hd(0.0, 1.3, 0.0), 54), K(1132, Hd(0.3, 1.45, -4.4), Hd(0.0, 1.25, 0.0), 52)]],
  // K: round to the middle jar; its front half slides away (a section) and it fills to the brim, a sailor beside it for scale
  // L: the cabin at dawn: earth under the bed, then the long ladle from the jar into the king's cup
  [1133, [K(1133, I(17.2, 1.45, -2.9), I(21.0, 0.9, 1.2), 70), K(1195, I(17.6, 1.45, -2.8), I(21.6, 0.95, 0.6), 68), K(1225, I(19.6, 1.5, -2.45), I(23.0, 1.3, -0.25), 60), K(1253, I(19.8, 1.48, -2.4), I(23.05, 1.3, -0.3), 58)]],
  // M (flight C): a drone over the steamer at sea; the sun crosses the sky; down to the jars on the after deck, open and full
  [1254, [K(1254, Sh(15, 26, -40), Sh(-12, 0, 0), 56), K(1300, Sh(-8, 15, -24), Sh(-30, 0, 2), 58), K(1342, Sh(-31.2, 3.2, -3.6), Sh(-35.3, -0.2, 2.0), 60)]],
  // N: London in the fog: the abbey, the crowd, the guards; the king walks the red carpet
  [1343, [K(1343, Ln(4.0, 2.6, 5.5), Ln(1.6, 2.6, 16), 62), K(1389, Ln(3.4, 2.2, 7.2), Ln(1.0, 2.3, 16), 60)]],
  // O: the banquet down the long table to the king at its head: water offered, the hand over the cup
  [1390, [K(1390, Bq(6.85, 1.6, 0.75), Bq(2.0, 0.85, -0.4), 72), K(1440, Bq(6.8, 1.55, 0.72), Bq(2.4, 0.85, -0.4), 70), K(1497, Bq(6.75, 1.5, 0.7), Bq(2.6, 0.86, -0.4), 68)]],
  // P (flight D): sunset at sea, the king alone at the starboard rail, a slow push to his face; Q: the lens pulls back and swings aft and up:
  // the deck carries a piece of Jaipur
  [1498, [K(1498, Sh(-25.4, 1.75, 0.6), Sh(-27.9, 1.5, 6.5), 60), K(1600, Sh(-26.5, 1.62, 2.7), Sh(-27.7, 1.45, 6.5), 52), K(1630, Sh(-26.7, 1.6, 3.0), Sh(-27.6, 1.45, 6.5), 50),
    K(1672, Sh(-19.5, 4.0, 9.0), Sh(-34.0, 1.6, 0.6), 60), K(1730, Sh(-9.5, 13.0, 19.0), Sh(-36.0, 1.8, -1.0), 58)]],
  // R-S: back on the quay in the morning (from the other side): the king comes down the gangway; the lens follows him to the empty jar and
  // ends on the hook still 9100 (the loop)
  [1731, [K(1731, [-2.1, 1.6, -8.9], [-4.6, 1.6, -1.0], 60), K(1772, [-2.0, 1.58, -9.0], [-2.4, 1.7, -1.0], 62), K(1806, [-1.9, 1.55, -9.3], [2.35, 1.6, -2.5], 66), K(1840, [-1.4, 1.46, -9.5], [3.9, 2.9, 0.6], 66), [N, ...F0.slice(1)]]],
];
/** the camera at a film frame: [x, y, z, look-at x, y, z, vertical fov, roll°] */
export function view(fIn: number): number[] {
  if (fIn === THUMB) return [-0.2, 1.25, -7.6, 2.2, 2.6, -2.0, 66, 0];
  const f = filmF(fIn); let k = 0; for (let i = 0; i < SHOT.length; i++) if (f >= SHOT[i][0]) k = i;
  return P(f, SHOT[k][1]);
}
export { on };

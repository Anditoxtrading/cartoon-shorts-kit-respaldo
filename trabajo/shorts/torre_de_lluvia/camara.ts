// La lluvia que nadie le pagó · THE CAMERA: a pure function of the frame. One path of keys per shot:
// [frame, x, y, z, look-at x, y, z, vertical fov, roll°]. Long takes inside each place; cuts only where SHOTS says.
import { path, filmF, LOOP0 } from "./pistas";
import { TOWER, towerFoot, groundY, riverX, ROOM } from "./layout";

// ---- anchors (metres, world) ----
export const RUNG_Y = (i: number) => 0.05 + i * 0.36;                       // torre.ts: rung i height over the tower foot
export const rungX = (y: number) => { const x = TOWER.base / 2 + 0.35, t = TOWER.top / 2, k = (y + 0.4) / (TOWER.h + 1.4); return x - 0.05 + (t + 0.2 - x + 0.05) * k; };
export const TF = towerFoot();
/** the tower stood 3.4 m lower when the keys below were written: keys near it are shifted by this */
const DY = TF - 20.21;
/** the hero's feet on the top rung (f0 of the approved still) */
export const STEP: V = [TOWER.x + rungX(RUNG_Y(16)) + 0.1, TF + RUNG_Y(16) + 0.03, TOWER.z];
type V = [number, number, number];
const add = (a: V, b: V): V => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const sc = (a: V, k: number): V => [a[0] * k, a[1] * k, a[2] * k];
// the approved still: ladderView(1.7, 1.45, 0.15, 3.6) of fija.ts
const B0: V = (() => { const x = -1, z = 0.12, l = Math.hypot(x, z), c = Math.cos(0.15), s = Math.sin(0.15); return [(x * c + z * s) / l, 0, (-x * s + z * c) / l]; })();
export const F0POS: V = add(add(STEP, sc(B0, -1.7)), [0, 1.45, 0]);
export const F0AT: V = add(add(STEP, sc(B0, 14)), [0, 1.45 - 3.6, 0]);
/** tray i of torre.ts in world */
export const trayW = (i: number): V => { const a = (i / 8) * Math.PI * 2 + Math.PI / 8, r = 2.7 / 2 + 0.42; return [TOWER.x + r * Math.cos(a), TF + TOWER.h + 0.92, TOWER.z + r * Math.sin(a)]; };
export const DECK_Y = TF + TOWER.h + 0.06;
/** the barometer dial (torre.ts: baro at (base/2 + 0.9, 0, 1.3), turned 0.35, dial 1.45 m up, 0.152 out) */
export const BARO_N: V = [Math.sin(0.35), 0, Math.cos(0.35)];
export const DIAL: V = [TOWER.x + TOWER.base / 2 + 0.9 + 0.152 * BARO_N[0], TF + 1.45, TOWER.z + 1.3 + 0.152 * BARO_N[2]];
export const COUNCIL: V = [6, groundY(6, -30), -30];
export const g = (x: number, z: number) => groundY(x, z);
export const Rm = (x: number, y: number, z: number): V => [ROOM.x + x, y, ROOM.z + z];
const rx = riverX;
/** the bridge deck (as valle.ts builds it) */
const BD = Math.max(groundY(riverX(62) - 9, 62), groundY(riverX(62) + 9, 62)) + 0.15;

const K = (f: number, p: V, t: V, fov: number, roll = 0) => [f, ...p, ...t, fov, roll];
/** keys are written as position + look-at, but the path runs on heading and pitch (unwrapped), so a close look-at
 *  never whips the lens round (turn rate is what the eye feels) */
const P = (f: number, keys: number[][]) => {
  let prev = 0;
  const kk = keys.map((k, i) => { const d = [k[4] - k[1], k[5] - k[2], k[6] - k[3]], h = Math.hypot(d[0], d[2]);
    let yaw = Math.atan2(d[0], d[2]); if (i) { while (yaw - prev > Math.PI) yaw -= 2 * Math.PI; while (yaw - prev < -Math.PI) yaw += 2 * Math.PI; } prev = yaw;
    return [k[0], k[1], k[2], k[3], yaw, Math.atan2(d[1], h), k[7], k[8]]; });
  const [x, y, z, yaw, pitch, fov, roll] = path(f, kk), c = Math.cos(pitch);
  return [x, y, z, x + 20 * Math.sin(yaw) * c, y + 20 * Math.sin(pitch), z + 20 * Math.cos(yaw) * c, fov, roll]; };

export function view(fIn: number): number[] {
  const f = fIn >= LOOP0 ? filmF(fIn) : fIn;
  // ---------- A · the tower (−21 … 230): close-up on the top rung, the height, the tray, the ring of trays, the flight over the reservoir
  if (f < 230) return P(f, [
    K(-21, add(F0POS, [0.25, -1.3, 0.35]), add(F0AT, [0, -1.6, 0]), 74),
    K(0, F0POS, F0AT, 74),
    K(24, add(F0POS, sc(B0, 0.3)), F0AT, 74),
    K(56, [TOWER.x + 9.5, TF + 5.4, TOWER.z - 3.0], [TOWER.x + 0.4, TF + 3.7, TOWER.z - 0.2], 76),
    K(74, add(trayW(7), [1.05, 0.55, -0.75]), add(trayW(7), [-0.2, -0.04, 0.15]), 72),
    K(98, add(trayW(7), [0.9, 0.46, -0.6]), add(trayW(7), [-0.25, -0.05, 0.2]), 72),
    K(136, [TOWER.x + 3.4, DECK_Y + 4.1, TOWER.z + 1.8], [TOWER.x + 0.3, DECK_Y + 0.3, TOWER.z], 76),
    K(166, add(STEP, [1.7, 2.4, -0.5]), [44, 23.5 + DY, -47.5], 76),
    K(200, [46, 29.5 + DY, -49], [20, 14, -55], 78),
    K(230, [34, 30, -51], [6, 10, -58], 78)]);
  // ---------- B · the council room: the laughing table, push to the chairman, the contract, then him at the end of the table
  if (f < 380) return P(f, [
    K(230, Rm(0.4, 1.6, 3.6), Rm(0.05, 1.0, -2.0), 78),
    K(262, Rm(0.35, 1.5, 2.6), Rm(0.05, 1.05, -2.0), 74),
    K(292, Rm(0.15, 1.32, 0.85), Rm(0, 1.15, -2.05), 66),
    K(316, Rm(0.1, 1.18, -0.45), Rm(0.02, 0.84, -1.55), 68),
    K(330, Rm(0.2, 1.2, -0.38), Rm(0.12, 0.86, -1.58), 68),
    K(368, Rm(-0.3, 1.38, 0.75), Rm(2.6, 1.15, -0.5), 64),
    K(380, Rm(-0.4, 1.4, 0.85), Rm(2.65, 1.2, -0.45), 63)]);
  // ---------- C · days before (one take until 816): lying in the grass, the barometer, the first post, the coins,
  //            the time-lapse tower and the week, the vulture, the dive to the cracked bed, the council, the sky that closes
  if (f < 816) return P(f, [
    K(380, [55.0, g(55.0, -41.4) + 1.5, -41.4], [55.0, g(55.0, -45.0) + 0.2, -45.0], 74),
    K(392, [55.1, g(55.1, -41.9) + 1.4, -41.9], [55.05, g(55.05, -45.1) + 0.25, -45.1], 74),
    K(420, add(add(DIAL, sc(BARO_N, 0.78)), [0, -0.28, 0]), add(DIAL, [0, 0.1, 0]), 72),
    K(438, add(add(DIAL, sc(BARO_N, 0.66)), [0.05, -0.3, 0.1]), add(DIAL, [-0.1, 0.22, 0.05]), 72),
    K(477, [55.0, g(55.0, -41.0) + 1.65, -41.0], [56.7, g(56.7, -45.2) + 0.95, -45.2], 74),
    K(490, [55.1, g(55.1, -40.9) + 1.7, -40.9], [56.9, g(56.9, -45.0) + 0.95, -45.0], 76),
    K(520, [55.3, g(55.3, -40.7) + 1.8, -40.7], [57.0, g(57.0, -44.8) + 1.0, -44.8], 76),
    K(550, [59.8, 25.8 + DY, -39.0], [54, 24.8 + DY, -47], 76),
    K(566, [62.8, 28.4 + DY, -44.2], [54, 26.2 + DY, -47], 76),
    K(585, [61.4, 28.1 + DY, -51.0], [54.4, 26.6 + DY, -47.3], 76),
    K(596, [58.6, 27.9 + DY, -51.2], [54.9, 26.8 + DY, -47.7], 74),
    K(620, [40, 20.5 + DY, -45], [20, 9, -40], 76),
    K(650, [8, g(8, -39) + 0.95, -39], [6, g(6, -35.5) + 0.05, -35.5], 78),
    K(672, [6.3, COUNCIL[1] + 0.55, -36.2], [6, COUNCIL[1] + 1.2, -30], 78),
    K(700, [6.6, COUNCIL[1] + 0.5, -35.1], [6, COUNCIL[1] + 2.0, -30], 76),
    K(748, [6.4, COUNCIL[1] + 0.6, -35.3], [6, COUNCIL[1] + 1.8, -30], 76),
    K(780, [5, 14, -40], [8, 14, -16], 78),
    K(816, [2, 30, -58], [10, 22, 0], 80)]);
  // ---------- G · fat drops at the council's feet, the umbrella, up over the dam and down the valley with the water to the town
  if (f < 853) return P(f, [
    K(816, [5.75, COUNCIL[1] + 0.5, -31.75], [5.95, COUNCIL[1] - 0.05, -30.95], 74),
    K(842, [5.7, COUNCIL[1] + 0.62, -32.5], [6, COUNCIL[1] + 1.0, -30], 76),
    K(853, [5.75, COUNCIL[1] + 0.8, -33.0], [6, COUNCIL[1] + 1.1, -29.5], 76)]);
  // ---------- G2 · "llovió otro": him on the deck, arms up, from below; then up past him and down the valley with the water
  if (f < 983) return P(f, [
    K(853, [54.6, DECK_Y - 0.9, -52.0], [54.1, DECK_Y + 1.0, -47.8], 70),
    K(866, [54.6, DECK_Y - 0.7, -51.6], [54.1, DECK_Y + 1.1, -47.8], 68),
    K(900, [51, 37, -50], [14, 16, -6], 74),
    K(928, [14, 30, -2], [8, 8, 60], 78),
    K(962, [9.0, 9.8, 90.0], [17.0, 8.3, 99.0], 74),
    K(983, [9.8, 9.6, 92.0], [17.2, 8.3, 99.5], 72)]);
  // ---------- H · him on the deck in the rain, then down past him towards the wall where the water climbs
  if (f < 1146) return P(f, [
    K(983, [56.2, 28.0 + DY, -49.7], [40, 21 + DY, -35], 72),
    K(1035, [55.9, 27.9 + DY, -50.2], [40, 21.5 + DY, -35.5], 72),
    K(1090, [56.4, 28.15 + DY, -50.0], [36, 21.0 + DY, -32.5], 72),
    K(1146, [56.6, 28.3 + DY, -50.3], [30, 20.0 + DY, -28.5], 70)]);
  // ---------- I · from among the umbrellas up to him at the rail, then the SECRET can
  if (f < 1281) return P(f, [
    K(1146, [52.6, g(52.6, -40.6) + 1.0, -40.6], [53.8, g(52.6, -40.6) + 2.6, -45.8], 80),
    K(1204, [52.75, g(52.75, -40.7) + 1.1, -40.7], [53.8, g(52.6, -40.6) + 2.9, -45.8], 80),
    K(1244, [54.5, DECK_Y + 2.0, -44.6], [53.6, DECK_Y + 1.05, -46.4], 70),
    K(1262, [54.15, DECK_Y + 1.45, -45.5], [53.5, DECK_Y + 1.22, -46.45], 64),
    K(1281, [54.12, DECK_Y + 1.45, -45.54], [53.5, DECK_Y + 1.22, -46.45], 64)]);
  // ---------- J · him tapping the barometer, then the needle that falls
  if (f < 1372) return P(f, [
    K(1281, [56.55, TF + 1.75, -43.3], [56.5, TF + 1.42, -45.4], 70),
    K(1322, [56.5, TF + 1.7, -43.6], [56.45, TF + 1.43, -45.45], 68),
    K(1346, add(DIAL, sc(BARO_N, 0.55)), DIAL, 66),
    K(1372, add(DIAL, sc(BARO_N, 0.48)), DIAL, 64)]);
  // ---------- K · in the street: the bank of clouds rolls in from the sea over the roofs; nobody looks up (1372-1477)
  if (f < 1477) return P(f, [
    K(1372, [rx(94) + 8.4, 5.2, 94], [rx(140) + 9, 12, 230], 70),
    K(1477, [rx(98) + 8.5, 4.9, 98], [rx(140) + 9, 10.5, 230], 70)]);
  // ---------- K2 · from behind the tower: it rises board by board while the clouds come up the valley (1477-1556)
  if (f < 1556) return P(f, [
    K(1477, [59.5, 33, -63], [51, 31.5, -30], 54),
    K(1556, [59, 32.6, -60.5], [51, 31.5, -30], 52)]);
  // ---------- L · the wave: almost still on the dam, then along the valley with the water to the bridge
  if (f < 1669) return P(f, [
    K(1556, [44, 31, 8], [2, 17, -21], 78),
    K(1586, [43.5, 30.5, 9], [1, 16, -20], 78),
    K(1626, [36, 24, 36], [rx(62), BD + 2, 62], 74),
    K(1643, [rx(62) + 7, BD + 3.2, 54], [rx(62) + 0.3, BD + 1.0, 62.5], 62),
    K(1669, [rx(76) + 6, BD + 4.2, 73], [rx(84) + 0.3, BD + 2.6, 84], 62)]);
  // ---------- M · the LAWSUIT stamped
  if (f < 1732) return P(f, [
    K(1669, Rm(0.35, 1.35, 1.0), Rm(0, 1.0, -1.6), 66),
    K(1700, Rm(0.2, 1.25, 0.3), Rm(0, 0.95, -1.4), 64),
    K(1716, Rm(0.12, 1.18, -0.5), Rm(0.02, 0.86, -1.5), 58),
    K(1732, Rm(0.08, 1.12, -0.72), Rm(0.02, 0.83, -1.5), 54)]);
  // ---------- N · the lawsuit nailed to the post, up the ladder with him to the first frame
  return P(fIn, [
    K(1732, [57.05, TF + 1.6, -43.95], [55.1, TF + 1.3, -45.4], 72),
    K(1760, add(F0POS, [0.35, -3.8, 0.45]), add(F0AT, [0, -3.8, 0]), 74),
    K(1778, add(F0POS, [0.15, -1.9, 0.2]), add(F0AT, [0, -1.9, 0]), 74),
    K(1796, F0POS, F0AT, 74)]); // at his face height all the way up (from above the brim hid his eyes)
}

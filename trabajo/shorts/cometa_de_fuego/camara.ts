// Cometa de fuego · THE CAMERA: a pure function of the frame. One path of keys per shot: [frame, x, y, z, look-at x, y, z, vertical fov, roll°].
// The path runs on heading and pitch, so a close look-at never whips the lens. Row D (the falling star) is written by hand: it tracks the star.
import { path, filmF, on, N } from "./pistas";
import { THUMB, CHIEF_ROCK, CRATER, TOWER, roadZ, groundY } from "./layout";
import { ROCK_TOP } from "./mundo";

type V = [number, number, number];
/** the approved hook still 9100 (fija.ts) */
export const F0POS: V = [0.9, 0.42, -0.6];
export const F0AT: V = [0.0, 7.4, -21];
export const F0FOV = 70;
const K = (f: number, p: V, t: V, fov: number, roll = 0) => [f, ...p, ...t, fov, roll];
const P = (f: number, keys: number[][]) => {
  let prev = 0;
  const kk = keys.map((k, i) => { const d = [k[4] - k[1], k[5] - k[2], k[6] - k[3]], h = Math.hypot(d[0], d[2]);
    let yaw = Math.atan2(d[0], d[2]); if (i) { while (yaw - prev > Math.PI) yaw -= 2 * Math.PI; while (yaw - prev < -Math.PI) yaw += 2 * Math.PI; } prev = yaw;
    return [k[0], k[1], k[2], k[3], yaw, Math.atan2(d[1], h), k[7], k[8]]; });
  const [x, y, z, yaw, pitch, fov, roll] = path(f, kk), c = Math.cos(pitch);
  return [x, y, z, x + 20 * Math.sin(yaw) * c, y + 20 * Math.sin(pitch), z + 20 * Math.cos(yaw) * c, fov, roll]; };
const shift = (k: number[], df: number) => [k[0] + df, ...k.slice(1)];
/** a short jolt, added to the position and the target, decays */
const shake = (f: number, at: number, amp: number, len = 14) => { if (f < at || f > at + len) return [0, 0, 0]; const e = amp * (1 - (f - at) / len);
  return [e * Math.sin(f * 2.3), e * Math.sin(f * 3.1 + 1), e * 0.6 * Math.sin(f * 2.7 + 2)]; };
const plus = (v: number[], d: number[]) => [v[0] + d[0], v[1] + d[1], v[2] + d[2], v[3] + d[0], v[4] + d[1], v[5] + d[2], v[6], v[7]];
/** an orbit key: round (cx, cz) at radius r, angle a (0 = +z), height y, looking at (cx, ly, cz) */
const orb = (f: number, cx: number, cz: number, r: number, a: number, y: number, ly: number, fov: number) => K(f, [cx + r * Math.sin(a), y, cz + r * Math.cos(a)], [cx, ly, cz], fov);
const gy = groundY, rz = roadZ, deg = Math.PI / 180;

// ---- the stills that the film passes through ----
const RT = ROCK_TOP();
export const C9101 = { pos: [CHIEF_ROCK.x - 5.6, gy(CHIEF_ROCK.x, CHIEF_ROCK.z) + 1.6, CHIEF_ROCK.z + 6.2] as V, at: [CHIEF_ROCK.x + 1.2, gy(CHIEF_ROCK.x, CHIEF_ROCK.z) + 1.9, CHIEF_ROCK.z - 1.5] as V, focus: [CHIEF_ROCK.x, CHIEF_ROCK.z + 0.5] };
export const C9102 = { pos: [-130.5, gy(-130.5, -54.95) + 2.6, -54.95] as V, at: [-141.4, gy(-138, -63) + 1.9, -66.6] as V, focus: [-138, -63] };
/** the rebel camp at midnight (rows E, F, R): the lens east of the chief, the glow of the fallen star behind him */
export const CE: V = [845.8, gy(845.8, 9.6) + 0.45, 9.6];

// the loop: T ends on the hook still, A starts from it
const T1 = K(1860, [1.9, 1.05, -0.2], [-0.3, 5.2, -14], 64), F0 = K(0, F0POS, F0AT, F0FOV);
// the falling star (row D): where the lens stands and where the star starts
export const S0: V = [-330, 170, -230];
const DC = (f: number): V => path(f, [[376, -126.6, 1.3, -49.6], [441, -127.4, 1.45, -50.8], [492, -129.4, 1.95, -53.2]]).map((v, i) => (i === 1 ? v + gy(-127, -51) : v)) as V;
const CRAT: V = [CRATER.x, gy(CRATER.x, CRATER.z) + 0.6, CRATER.z];
const TTOP: V = [TOWER.x, TOWER.h + 2.5, TOWER.z];

export function view(fIn: number): number[] {
  if (fIn === THUMB) return [3.3, 0.55, -1.3, -1.6, 8.6, -17.8, 64, 0];
  const f = filmF(fIn);
  // A · the hook: the approved still, a slow crane up beside the general; B · a pan up the steps to the queen
  if (f < 209) return P(f, [shift(T1, -N), F0,
    K(45, [2.8, 2.2, -0.5], [-1.5, 9, -19], 66),
    K(110, [3.4, 2.3, -1.6], [0.6, 3.6, -12], 60),
    K(150, [2.6, 2.6, -6.0], [0.3, 2.5, -14.5], 50),
    K(209, [1.9, 2.75, -9.2], [0.3, 2.45, -14.5], 44)]);
  // C · FLIGHT 1 (afternoon): from the road past the village, over the plain to the rebel hill, down into the approved still 9101
  if (f < 376) { const p9 = C9101.pos, a9 = C9101.at, push = 0.12;
    return P(f, [K(209, [330, 34, rz(330) + 8], [600, 30, rz(600)], 62),
      K(255, [430, 44, rz(430) + 30], [520, 4, rz(520) - 14], 60, 5),
      K(285, [560, 56, rz(560) + 4], [760, 30, 6], 62, 2),
      K(305, [690, 62, 12], [880, 40, 9], 60, -3),
      K(345, p9, a9, 60),
      K(376, [p9[0] + (a9[0] - p9[0]) * push, p9[1], p9[2] + (a9[2] - p9[2]) * push], a9, 58)]); }
  // D · midnight by the star tower: the lens tilts up off the tower, tracks the star down, the impact shakes it
  if (f < 493) { const p = DC(f);
    const dir = (q: V): V => { const d = [q[0] - p[0], q[1] - p[1], q[2] - p[2]], l = Math.hypot(d[0], d[1], d[2]); return [d[0] / l, d[1] / l, d[2] / l]; };
    const t = Math.max(0, Math.min(1, (f - 404) / 37)), star: V = [S0[0] + (CRAT[0] - S0[0]) * Math.pow(t, 1.7), S0[1] + (CRAT[1] - S0[1]) * Math.pow(t, 1.7), S0[2] + (CRAT[2] - S0[2]) * Math.pow(t, 1.7)];
    const a = dir(TTOP), b = dir(f < 404 ? S0 : star), c = dir(CRAT), k1 = on(f, 380, 402), k2 = on(f, 428, 441);
    const d0 = [a[0] + (b[0] - a[0]) * k1, a[1] + (b[1] - a[1]) * k1, a[2] + (b[2] - a[2]) * k1], d = [d0[0] + (c[0] - d0[0]) * k2, d0[1] + (c[1] - d0[1]) * k2, d0[2] + (c[2] - d0[2]) * k2];
    const l = Math.hypot(d[0], d[1], d[2]), fov = 64 - 8 * on(f, 441, 492);
    return plus([p[0], p[1], p[2], p[0] + (20 * d[0]) / l, p[1] + (20 * d[1]) / l, p[2] + (20 * d[2]) / l, fov, 0], shake(f, 441, 0.3, 26)); }
  // E · the chief on his rock, from below, the glow of the star far behind; F · the troops roar: a fast pull up and back
  if (f < 703) { const at: V = [CHIEF_ROCK.x + 0.3, RT + 1.3, CHIEF_ROCK.z - 0.2];
    const v = P(f, [K(493, CE, at, 56), K(560, [845.2, CE[1] + 0.02, 9.55], at, 52), K(622, [844.5, CE[1] + 0.05, 9.5], at, 46),
      K(660, [841.5, gy(841.5, 30) + 16.2, 30], [CHIEF_ROCK.x - 3, RT - 2.5, CHIEF_ROCK.z - 3], 46), K(703, [841.3, gy(841.3, 30.8) + 16.6, 30.8], [CHIEF_ROCK.x - 3.3, RT - 2.6, CHIEF_ROCK.z - 3.3], 47)]);
    return plus(v, [0, 0, 0].map((_, i) => shake(f, 633, 0.12, 16)[i] + shake(f, 673, 0.1, 14)[i])); }
  // G · the guards, from the ground: the spears fall towards the lens one after another; H · a crash zoom between them onto the queen, who goes pale
  if (f < 791) return plus(P(f, [K(703, [1.05, 0.34, 2.6], [0.2, 1.35, -2.4], 62), K(748, [1.02, 0.32, 2.3], [0.2, 1.34, -2.4], 58),
    K(772, [1.0, 0.32, 2.2], [0.3, 2.47, -14.55], 13), K(791, [1.0, 0.32, 2.15], [0.3, 2.48, -14.55], 12)]),
    [0, 1, 2].map((i) => shake(f, 731, 0.015, 6)[i] + shake(f, 738, 0.015, 6)[i] + shake(f, 746, 0.02, 8)[i]));
  // I · round the brazier, between the downcast, to the general; J · he walks to the steps: a slow side two-shot with the queen; K · down to the dummy, up to the kite
  if (f < 1069) return P(f, [
    K(791, [-4.2, 1.7, -3.2], [-6.4, 1.2, -8.6], 54),
    K(826, [-2.6, 1.7, -4.0], [-4.4, 1.25, -9.2], 50),
    K(856, [-0.4, 1.75, -5.0], [-2.2, 1.5, -9.6], 46),
    K(868, [-0.2, 1.78, -5.3], [-1.6, 1.55, -10.0], 46),
    K(910, [3.6, 1.95, -6.6], [-0.4, 1.9, -12.2], 48),
    K(975, [5.5, 2.1, -7.2], [-0.4, 2.0, -12.6], 46),
    K(1000, [4.4, 1.45, -6.2], [2.0, 0.85, -9.5], 50),
    K(1026, [4.3, 1.4, -6.4], [1.9, 0.9, -9.6], 48),
    K(1069, [4.8, 4.2, -2.8], [-1.2, 2.0, -10.6], 56)]);
  // L · the next night: the general lights the dummy; FLIGHT: the lens chases the kite up and turns a quarter round it
  if (f < 1205) return P(f, [
    K(1069, [3.6, 1.5, -5.6], [-0.1, 1.9, -9.8], 46),
    K(1116, [3.0, 1.45, -6.2], [-0.1, 1.6, -9.8], 46),
    K(1136, [2.6, 3.4, -5.8], [-1.2, 7.5, -11.6], 58),
    K(1160, [3.4, 17, -8.8], [-3, 26, -15], 60),
    K(1204, [-15.0, 46, -10.2], [-4, 59, -18], 60, -6)]);
  // M · dawn: a drone backs up the village road ahead of the two messengers
  if (f < 1310) return P(f, [K(1205, [399, 6.5, rz(399) - 6], [388, 1.2, rz(388)], 56), K(1252, [402, 3.6, rz(402) - 4.8], [392, 1.3, rz(392)], 52),
    K(1310, [404.5, 2.6, rz(404.5) - 4], [396.5, 1.4, rz(396.5) + 0.8], 50)]);
  // N · the rebel gate at dawn: past the shouting messengers, a push in on the two who doubt
  if (f < 1382) { const g = gy(846.4, 10.2) + 1.6;
    return P(f, [K(1310, [822, gy(822, 12.5) + 1.8, 12.5], [840, g - 0.9, 8.4], 50), K(1328, [822.8, gy(822.8, 12.45) + 1.82, 12.45], [841, g - 0.85, 8.9], 48), K(1344, [824.0, gy(824.0, 12.37) + 1.85, 12.37], [846.4, g - 0.7, 12.2], 26), K(1382, [825.5, gy(825.5, 12.3) + 1.9, 12.3], [846.4, g - 0.7, 12.2], 24)]); }
  // O · the crater at dawn: an orbit round the pit that lands on the approved still 9102
  if (f < 1521) { const [cx, cz] = C9102.focus, g = gy(cx, cz), p = C9102.pos, a = C9102.at;
    return P(f, [K(1382, [-143.5, gy(-143.5, -61.5) + 2.4, -61.5], [-138.8, g + 0.9, -68.6], 50), K(1418, [-140.4, gy(-140.4, -59.6) + 2.4, -59.6], [-140.0, g + 1.0, -67.0], 46), K(1442, [-136.0, gy(-136.0, -56.3) + 3.8, -56.3], [-139.6, g + 0.8, -66.0], 50), K(1474, p, a, 55),
      K(1521, [p[0] + (a[0] - p[0]) * 0.03, p[1], p[2] + (a[2] - p[2]) * 0.03], a, 52)]); }
  // P · the east gate opens: the charge comes at the lens
  if (f < 1598) return P(f, [K(1521, [76, 4.6, 0.8], [46, 3.6, 0], 42), K(1597, [69, 2.6, 0.4], [50, 2.0, 0], 48)]);
  // Q · the hillside at dawn: a diagonal push as they flee, give up, and the chief ends up in his own banner
  if (f < 1678) return P(f, [K(1598, [814, gy(814, -4) + 6.5, -4], [827, gy(827, 7.5) + 1.2, 7.5], 56), K(1678, [821.5, gy(821.5, 0.5) + 2.6, 0.5], [828.5, gy(828.5, 7) + 1.4, 7.0], 50)]);
  // R · that night at the camp: behind the rebels, the star rising over the far fortress
  if (f < 1735) return P(f, [K(1678, [836.5, gy(836.5, 13.5) + 1.5, 13.5], [800, gy(836.5, 13.5) + 2.6, 8.4], 56), K(1735, [836.1, gy(836.1, 13.4) + 1.45, 13.4], [800, gy(836.5, 13.5) + 3.0, 8.4], 52)]);
  // S · FLIGHT: from the kite down its line to the reel; T · the general lets out line, the kite climbs, the lens lands on the hook still
  return P(f, [K(1735, [-1.4, 14.6, -9.6], [-3.6, 13.0, -19.2], 58),
    K(1768, [1.2, 7.6, -3.6], [-0.4, 4.5, -10.5], 58),
    K(1792, [3.1, 2.3, 0.0], [-0.6, 1.45, -6.8], 56),
    K(1805, [3.2, 2.2, 0.2], [-0.6, 1.4, -6.8], 56),
    T1, K(N, F0POS, F0AT, F0FOV), shift(K(45, [2.8, 2.2, -0.5], [-1.5, 9, -19], 66), N)]);
}

// Los elefantes de Metelo · THE CAMERA: a pure function of the frame. One path of keys per shot: [frame, x, y, z, look-at x, y, z, vertical fov, roll°].
// The path runs on heading and pitch, so a close look-at never whips the lens. The hook (A) starts on the approved still 9100 and the last
// shot (J, Italy) ends on it exactly: the loop.
import { path, filmF, on, N } from "./pistas";
import { THUMB, groundY, MARKET, marketY, FIELD, BUILD, SHORE, ELE_STOP, BETS, SECT, CROSS, RAFT_L, HOOK_RAFT } from "./layout";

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
const gy = (x: number, z: number) => groundY(x, z);

/** the approved stills (fija.ts) */
export const V9100 = { pos: [-4.9, gy(-4.9, -5.4) + 2.3, -5.4] as V, at: [0.6, 1.15, 4.0] as V, fov: 56 };
const MX = MARKET.x, MZ = MARKET.z;
export const V9101 = { pos: [MX - 0.2, marketY(MZ - 2.6) + 1.3, MZ - 2.6] as V, at: [MX - 1.8, marketY(MZ + 6.4) + 0.9, MZ + 6.4] as V, fov: 60 };
const RX = CROSS.x, RZ = CROSS.z;
export const V9102 = { pos: [RX - 63, 10, RZ - CROSS.dz * 7 - 19] as V, at: [RX - 55, 0, RZ - CROSS.dz * 6.3] as V, fov: 60 };
/** a mark on the floor seen from a camera: `depth` metres along the view, `side` metres to the image right */
export const mk = (v: { pos: V; at: V }, depth: number, side: number): [number, number] => { const dx = v.at[0] - v.pos[0], dz = v.at[2] - v.pos[2], l = Math.hypot(dx, dz), x = dx / l, z = dz / l;
  return [v.pos[0] + x * depth - z * side, v.pos[2] + z * depth + x * side]; };

// ---- the hook geometry (fija.ts 9100): the raft with its gate to the lens, the elephant, the general in the gate ----
export const R0P: [number, number] = [HOOK_RAFT.x, HOOK_RAFT.z + 2.4];
export const R0_YAW = HOOK_RAFT.yaw + Math.PI;
const rtL = Math.hypot(R0P[0] - V9100.pos[0], R0P[1] - V9100.pos[2]);
/** unit vectors: from the hook lens to the raft (rt) and image right (rv) */
export const RT: [number, number] = [(R0P[0] - V9100.pos[0]) / rtL, (R0P[1] - V9100.pos[2]) / rtL], RV: [number, number] = [-RT[1], RT[0]];
/** the gate (middle of the raft edge facing the lens), at the waterline */
export const GATE0: [number, number] = [R0P[0] - RT[0] * (RAFT_L / 2), R0P[1] - RT[1] * (RAFT_L / 2)];
const at2 = (p: [number, number], a: number, b: number): [number, number] => [p[0] + RV[0] * a + RT[0] * b, p[1] + RV[1] * a + RT[1] * b];
/** the corner jar the soldier knocks on (row 1, "vacías") and where he stands in the shallows */
export const KNOCK_JAR = at2(GATE0, -1.56, 0.5), KNOCKER = at2(GATE0, -2.6, 0.3);
const LOWP = at2(GATE0, -4.6, -3.6), LOWT = at2(GATE0, -2.0, 0.4), MIDP = at2(GATE0, -4.4, -6.2);

// ---- the other places' marks used by the lens ----
const FX = FIELD.x, SX = SECT.x, SZ = SECT.z;
const VD = { pos: [10.5, gy(10.5, -6.8) + 1.5, -6.8] as V, at: [10.5, 0.6, 1.0] as V };
/** the jar the soldier lids (row 7) */
export const LIDJAR: [number, number] = [BUILD.x + 3.2, BUILD.z + 1.0];
const JL = LIDJAR, BX = BUILD.x, BZ = BUILD.z, ES = ELE_STOP;
/** the strait raft of rows 18-19 (the nearest of the line in 9102) */
export const RI = { x: RX - 7 * CROSS.dx + 3, z: RZ - 7 * CROSS.dz, yaw: 0.08 };
const ri = (x: number, y: number, z: number): V => [RI.x + x * Math.cos(RI.yaw) + z * Math.sin(RI.yaw), y, RI.z - x * Math.sin(RI.yaw) + z * Math.cos(RI.yaw)];
/** the orbit of flight C round the shore raft (row 14) */
const orbitG = (f: number, a: number, r: number, h: number, fov: number) => K(f, [SHORE.x + r * Math.sin(a), Math.max(h, gy(SHORE.x + r * Math.sin(a), SHORE.z + r * Math.cos(a)) + 1.6), SHORE.z + r * Math.cos(a)], [SHORE.x, 1.0, SHORE.z], fov);

const F0 = K(0, V9100.pos, V9100.at, V9100.fov);
const SHOT: [number, number[][]][] = [
  // A: the hook, a slow push; down to the corner jars (a soldier knocks one: hollow); flight A rises with the raft pushed off, out over the strait
  [0, [F0, K(52, add(V9100.pos, [0.2, -0.05, 0.42]), add(V9100.at, [0.05, 0, 0]), 56), K(66, [MIDP[0], gy(MIDP[0], MIDP[1]) + 2.0, MIDP[1]], [LOWT[0], 0.6, LOWT[1]], 58), K(82, [LOWP[0], 0.95, LOWP[1]], [LOWT[0], 0.35, LOWT[1]], 56), K(106, [LOWP[0] + RT[0] * 0.25, 0.97, LOWP[1] + RT[1] * 0.25], [LOWT[0], 0.37, LOWT[1]], 56), K(122, [LOWP[0] + RT[0] * 0.3, 5.0, LOWP[1] + RT[1] * 0.3], [LOWT[0] + RT[0] * 8, 0.6, LOWT[1] + RT[1] * 8], 62),
    K(141, [-3.8, 16.5, -4.0], [4.0, 0.0, 52], 62)]],
  // B: the soldiers' laugh, a low push into the two rows on the sand (the camp behind)
  [142, [K(142, [0.4, 1.45, 2.6], [0.0, 1.0, -6.5], 50), K(187, [0.35, 1.4, 1.9], [0.0, 1.05, -6.5], 47)]],
  // C: Panormo at noon: the captured elephants pass in front of a low lens, the column behind; push to the general with Rome's letter
  [188, [K(188, [FX - 0.5, 0.9, 7.6], [FX - 0.5, 1.4, -1.5], 64), K(246, [FX - 0.2, 0.95, 7.0], [FX + 0.6, 1.4, -1.8], 62), K(274, [FX + 1.2, 1.15, 2.6], [FX + 2.6, 1.3, -2.8], 44)]],
  // D: the fishing boat (the foot goes in, the gunwale goes under); D2: a lateral truck to the old fisherman and his stone; push to his face
  [275, [K(275, add(VD.pos, [1.0, 0, -0.6]), add(VD.at, [0.9, 0, 0]), 62), K(330, add(VD.pos, [0.6, 0, -0.5]), add(VD.at, [0.5, 0, 0]), 62), K(372, [6.7, gy(6.7, -6.0) + 1.45, -6.0], [6.2, 0.8, 1.0], 56), K(415, [6.15, gy(6.15, -3.0) + 1.3, -3.0], [5.9, 1.0, 0.8], 44)]],
  // E: the market from the approved still 9101; flight B rises over the roofs, every stall SOLD OUT, the line of jars going down
  [416, [K(416, V9101.pos, V9101.at, V9101.fov), K(500, add(V9101.pos, [0.05, 0, 0.6]), add(V9101.at, [0, 0, 0.3]), 58), K(530, [MX + 0.15, marketY(MZ + 1.5) + 3.1, MZ + 1.5], [MX - 0.1, marketY(MZ + 16) + 1.6, MZ + 16], 64),
    K(561, [MX + 0.15, marketY(MZ + 12) + 3.2, MZ + 12], [MX - 0.1, marketY(MZ + 30) + 1.4, MZ + 30], 64)]],
  // F: the beach in the afternoon. F1: the lid (macro), up to the overhead over the rows of jars, the stays and beams go in; down to the two jars that clink
  [562, [K(562, [JL[0] - 1.5, gy(JL[0], JL[1]) + 1.5, JL[1] - 2.4], [JL[0], gy(JL[0], JL[1]) + 0.95, JL[1]], 50), K(576, [JL[0] - 1.45, gy(JL[0], JL[1]) + 1.6, JL[1] - 2.35], [JL[0], gy(JL[0], JL[1]) + 0.95, JL[1]], 50),
    K(598, [BX + 0.2, 9.0, BZ - 4.8], [BX, 0, BZ], 62), K(612, [BX + 0.25, 8.8, BZ - 4.9], [BX, 0, BZ], 62), K(640, [JL[0] + 2.7, gy(JL[0] + 2.7, JL[1] + 2.4) + 1.35, JL[1] + 2.4], [JL[0], 0.85, JL[1] + 1.3], 56), K(663, [JL[0] + 2.6, gy(JL[0] + 2.6, JL[1] + 2.3) + 1.33, JL[1] + 2.3], [JL[0], 0.85, JL[1] + 1.3], 54)]],
  // F2-F3: the side view at the ramp: the elephant led down to the raft; it sees the water, turns and bolts; flight E turns and rises after it
  [664, [K(664, [-1.0, gy(-1, -2.6) + 1.6, -2.6], [-12.0, 1.3, -1.8], 64), K(700, [-1.0, gy(-1, -2.2) + 1.58, -2.2], [-12.0, 1.3, -1.0], 60), K(735, [-1.1, gy(-1.1, -1.4) + 1.55, -1.4], [-12.0, 1.3, 0.9], 58), K(784, [-1.0, gy(-1, -0.9) + 1.5, -0.9], [-12, 1.35, -0.4], 58),
    K(853, [-1.6, gy(-1.6, -3.4) + 4.0, -3.4], [-7.4, 0.9, -10.6], 62)]],
  // F4: at the corral corner: the shouts, the drum, the bread (three short pushes); it sits
  [855, [K(855, [ES.x + 6.5, gy(ES.x + 6.5, ES.z + 6.5) + 2.6, ES.z + 6.5], [ES.x + 0.3, 1.1, ES.z], 52), K(864, [ES.x + 6.45, gy(ES.x + 6.45, ES.z + 6.45) + 2.6, ES.z + 6.45], [ES.x + 0.3, 1.1, ES.z], 58), K(892, [ES.x + 6.1, gy(ES.x + 6.1, ES.z + 6.1) + 2.5, ES.z + 6.1], [ES.x + 0.5, 1.1, ES.z], 56), K(935, [ES.x + 5.6, gy(ES.x + 5.6, ES.z + 5.6) + 2.3, ES.z + 5.6], [ES.x + 0.7, 1.15, ES.z], 52)]],
  // F5: the betting crowd round the drum (a low wide lens)
  [936, [K(936, [BETS.x - 1.2, gy(BETS.x - 1.2, BETS.z + 6.6) + 1.7, BETS.z + 6.6], [BETS.x + 0.2, 0.9, BETS.z - 1.5], 64), K(960, [BETS.x - 1.15, gy(BETS.x - 1.15, BETS.z + 6.45) + 1.69, BETS.z + 6.45], [BETS.x + 0.2, 0.9, BETS.z - 1.5], 60), K(1012, [BETS.x - 1.0, gy(BETS.x - 1.0, BETS.z + 6.0) + 1.65, BETS.z + 6.0], [BETS.x + 0.2, 0.9, BETS.z - 1.5], 56),
    K(1026, [ES.x + 4.4, gy(ES.x + 4.4, ES.z + 8.6) + 1.45, ES.z + 8.6], [ES.x + 0.5, 1.2, ES.z], 52), K(1064, [ES.x + 4.0, gy(ES.x + 4.0, ES.z + 7.6) + 1.42, ES.z + 7.6], [ES.x + 0.6, 1.25, ES.z], 48),
  // F6: face to face: the general and the seated elephant, both to the lens; a slow push. F7: the counter-shot over his shoulder to the corral
  // F7-F9, one take: the counter-shot over his shoulder to the corral; the lens lifts and turns to the shore raft and circles it once (flight C,
  // 360°) while the corral is built on its planks; it comes down on the beach side as the elephant walks up the ramp
    K(1086, [-0.4, gy(-0.4, -7.6) + 1.9, -7.6], [-15.0, 1.1, -8.9], 50), K(1096, [-0.6, gy(-0.6, -7.6) + 1.95, -7.6], [-15.0, 1.1, -8.9], 46),
    orbitG(1112, 2.55, 14.0, 3.0, 56), orbitG(1132, 3.35, 10.5, 3.4, 58), orbitG(1152, 4.25, 9.0, 3.2, 60), orbitG(1170, 5.25, 9.0, 3.0, 60), orbitG(1188, 6.35, 9.4, 2.6, 60), orbitG(1207, 7.55, 10.0, 2.2, 58),
    K(1240, [SHORE.x + 10 * Math.sin(8.4), 1.9, SHORE.z + 10 * Math.cos(8.4)], [SHORE.x - 0.3, 1.2, SHORE.z - 1.0], 54), K(1327, [SHORE.x + 8.4 * Math.sin(8.6), 1.75, SHORE.z + 8.4 * Math.cos(8.6)], [SHORE.x - 0.3, 1.45, SHORE.z - 1.0], 46)]],
  // G: the section: from above the water down to the waterline (half in, half out); hold with a slow drift
  [1328, [K(1328, [SX + 0.6, 1.8, SZ + 9.0], [SX, 1.0, SZ], 62), K(1352, [SX + 0.35, -0.5, SZ + 6.6], [SX, -0.42, SZ], 74), K(1476, [SX - 0.35, -0.52, SZ + 6.3], [SX, -0.42, SZ], 74)]],
  // H (flight D): the drone at sunset, high over the line of rafts, coming down to the approved still 9102
  [1477, [K(1477, [RX - 78, 22, RZ - CROSS.dz * 7 - 48], [RX - 44, 0, RZ - CROSS.dz * 4.5], 58), K(1567, V9102.pos, V9102.at, V9102.fov)]],
  // I: from the following rowing boat: the raft lists to 35° (a jolt at the list), the figs fly over, it rights itself
  [1568, [K(1568, ri(-0.6, 3.0, -16.5), ri(-0.55, 0.9, -2.0), 50), K(1640, ri(-0.6, 2.8, -15.4), ri(-0.55, 0.9, -2.0), 48), K(1645, ri(-0.6, 2.82, -15.4), ri(-0.55, 0.9, -2.0), 48, 3), K(1652, ri(-0.6, 2.8, -15.4), ri(-0.55, 0.9, -2.0), 48, -1.5),
    K(1660, ri(-0.6, 2.8, -15.4), ri(-0.55, 0.9, -2.0), 48, 0), K(1723, ri(-0.5, 2.9, -16.0), ri(-0.55, 0.9, -2.0), 50)]],
  // J: Italy at dawn (the beach set): the rafts unloading, the peasants; the lens pans back to the hook framing and lands on 9100 (the loop)
  [1724, [K(1724, [1.0, gy(1.0, -9.5) + 2.6, -9.5], [11.5, 1.0, 4.0], 56), K(1786, [1.4, gy(1.4, -6.8) + 2.0, -6.8], [8.6, 1.1, 3.8], 57), K(1812, [-2.6, gy(-2.6, -7.4) + 2.3, -7.4], [2.6, 1.1, 3.4], 56), K(1830, add(V9100.pos, [0.5, 0.0, 0.25]), add(V9100.at, [0.4, 0, 0]), 56), [N, ...F0.slice(1)]]],
];
/** the camera at a film frame: [x, y, z, look-at x, y, z, vertical fov, roll°] */
export function view(fIn: number): number[] {
  if (fIn === THUMB) return [-4.3, gy(-4.3, -4.6) + 1.9, -4.6, 0.2, 1.3, 4.0, 52, 0];
  const f = filmF(fIn); let k = 0; for (let i = 0; i < SHOT.length; i++) if (f >= SHOT[i][0]) k = i;
  return P(f, SHOT[k][1]);
}
export { on };

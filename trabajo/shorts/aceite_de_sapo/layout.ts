// Aceite de sapo · LAYOUT: positions, sizes and timing as plain numbers (no three.js): the scene, the camera and the checks read the same ones.
// Metres: x right, y up, z towards the camera. Characters work in D (head width): 1 D = D_SCALE m.
export const FPS = 30, FRAMES = 1859, END = FRAMES, WIDTH = 1080, HEIGHT = 1920;
export const D_SCALE = 0.5;
export const m2D = (m: number) => m / D_SCALE;
export type P3 = [number, number, number];
export type Shot = { pos: P3; target: P3; fov: number; roll: number };

/** THE FAIR: the stage in the middle, the stone path behind it up to the vermilion gate, stalls and cherry trees on both sides */
export const STAGE = { x: 0, z: -0.3, w: 2.9, d: 1.5, h: 0.26 };
/** the toad's mirror box on its lacquer stand (image left) and the steps with jars (image right) */
export const BOX = { x: -0.56, z: -0.1, w: 0.56, h: 0.47, d: 0.4, top: 0.86 };
export const JARS = { x: 0.74, z: 0.0, w: 0.56, d: 0.44, top: 0.66 };
export const SELLER_AT: [number, number] = [0.14, -0.5];
export const GATE = { z: -11, w: 5.6, h: 5.5 };
/** the crowd, behind the stage, all in view of the camera */
export const CROWD: [number, number][] = [[-1.34, -1.75], [2.02, -2.4], [-0.6, -1.95], [0.3, -2.4], [-1.95, -2.5], [1.5, -4.6], [-1.15, -2.9], [-1.95, -3.4], [0.72, -3.9]];
/** the same people from f238 on: the samurai is on the stage (image left) and the lady has come to the front (image right) */
export const CROWD2: [number, number][] = [[1.06, -1.62], [2.1, -2.5], [-1.15, -0.5], [0.28, -2.35], [1.66, -1.95], [1.2, -3.1], [-0.42, -1.8], [-0.3, -3.0], [0.6, -1.42]];
export const SAM_STAGE: [number, number] = [-1.15, -0.5], SAM_EVE: [number, number] = [0.02, -0.42], SELLER_EVE: [number, number] = [0.6, -0.92];
/** every place has its own spot in the world */
export const X = { fair: 0, box: 100, blade: 200, toast: 300 };
/** first frame of every shot (the word that opens the sentence) */
export const CUT = { mock: 238, tap: 367, inside: 457, paper: 644, snow: 803, hush: 910, salve: 1132, blade: 1363, toast: 1522, eve: 1637, buy: 1787 };
/** inside the box: floor 0, the cushion of the toad, three mirrors at the back and one on each side */
export const ROOM = { w: 2.7, h: 2.3, back: -1.0, seat: 0.34, s: 0.9 };
/** the giant sword: 8 times the real one, along x, edge up. EDGE(x) = height of the edge (metres) */
export const GIANT = { s: 8, x: X.blade - 3.6, y: 0.95, tip0: X.blade + 3.12, tip1: X.blade + 4.48 };
export const EDGE = (x: number) => { const t = Math.max(0, Math.min(1, ((x - GIANT.x) / GIANT.s - 0.15) / 0.86)); return GIANT.y + GIANT.s * (0.025 + 0.07 * t * t); };
/** breakfast: him and his arm on the image left, the cook and the toast on the image right, the same framing for both */
export const TABLE = { x: X.toast, top: 0.82, w: 5, z0: -0.43, z1: 0.67 };
export const TOAST = { p: [X.toast + 0.98, 1.1, 0.0] as P3, w: 0.56, h: 0.5 };

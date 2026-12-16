// pajaro_pintado · LAYOUT: every number about WHERE things are and WHEN (no three.js, no browser).
// The scene and the checkers read the SAME numbers. Metres: x = right as seen from the hook camera, y = up from the cobbles,
// z = towards the hook camera. The street runs along -z and opens into the market square (place B) at z = SQUARE_Z.
export const FPS = 30, FRAMES = 1748, WIDTH = 1080, HEIGHT = 1920;
/** 1 D = 0.5 m: a standing character is ~3.3 D = 1.65 m */
export const D_SCALE = 0.5;
export const m2D = (m: number) => m / D_SCALE;
export type P3 = [number, number, number];

// ---------- the street ----------
export const STREET = { wall: 2.95, kerb: 2.05, kerbH: 0.1, front: 7, end: -22 };
export const SQUARE_Z = -22, SQUARE_END = -44;

// ---------- the stall ----------
export const TABLE = { x: 0.7, z: -0.02, w: 1.26, d: 0.66, top: 0.76 };
/** the perch stand with the bird being painted (foot on the table) */
export const PERCH = { x: 0.33, z: 0.12, h: 0.14 };
/** the bird's feet (origin of the bird model) and its size: 0.42 m tall, as wide as a character's head is high */
export const BIRD_AT: P3 = [PERCH.x, TABLE.top + PERCH.h + 0.012, PERCH.z];
export const BIRD = { h: 0.58, r: 0.226, turn: -0.16 };
export const CAGE = { x: 0.94, z: -0.12, r: 0.27, h: 1.0 };
export const HERO_AT: [number, number] = [-0.45, 0.08];
export const NEIGHBOUR_AT: [number, number] = [-1.6, -2.1];
/** where the brush touches the bird: its breast, on the hero's side */
export const BRUSH_TIP: P3 = [BIRD_AT[0] - 0.07, BIRD_AT[1] + 0.235, BIRD_AT[2] + 0.268];
export const BRUSH_LEN = 0.31;

// ---------- the camera of the set still (row 1) ----------
export type Shot = { pos: P3; target: P3; fov: number; roll: number };
const lerp3 = (a: P3, b: P3, t: number): P3 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
export const setCam = (F: number): Shot => {
  const k = Math.min(1, Math.max(0, F / 59)), e = k * (1.2 - 0.2 * k);
  return { pos: lerp3([0.14, 1.32, 2.36], [0.15, 1.3, 2.2], e), target: lerp3([0.17, 1.28, 0], [0.18, 1.26, 0], e), fov: 87.7, roll: 0 };
};

// ---------- the other places of the film ----------
/** place B (the square): the whole stall is moved by this z */
export const STALL_B = -22.7;
/** in place B the cage stands in the middle of the table (local to the stall) */
export const CAGE_B: [number, number] = [0.98, -0.02];
/** place C: the lady's parlour, at its own world offset */
export const PARLOUR = { x: 200, w: 5.2, back: 2.3, h: 3.15, windowX: -1.35, fireX: 0.35, doorX: 1.95, cage: [0.42, 0.78, -0.35] as P3 };
/** place D: the window of the bird shop (right side of the street): the star bird stands here */
export const SHOP = { x: 2.62, y: 0.77, z: -6.45 };
export const END = FRAMES;

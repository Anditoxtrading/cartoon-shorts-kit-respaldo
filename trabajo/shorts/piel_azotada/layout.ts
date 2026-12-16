// La piel azotada · LAYOUT: positions, sizes and timing as plain numbers: the scene, the camera and the checks read the same ones.
// Metres: x right, y up, z towards the camera. Characters work in D (head width): 1 D = D_SCALE m.
export const FPS = 30, FRAMES = 1744, END = FRAMES, WIDTH = 1080, HEIGHT = 1920;
export const D_SCALE = 0.5;
export const m2D = (m: number) => m / D_SCALE;
export type P3 = [number, number, number];
export type Shot = { pos: P3; target: P3; fov: number; roll: number };
/** the stone stand with the straw mat where the skin lies */
export const SKIN = { x: 0, y: 0.8, z: -0.22, w: 0.78, d: 0.5 };
/** where everybody stands [x, z] */
export const AT: Record<"judge" | "salt" | "wood" | "scribe" | "guardL" | "guardR", [number, number]> = {
  judge: [0.02, -0.72], salt: [-0.7, -0.3], wood: [0.7, -0.3], scribe: [-1.25, -1.6], guardL: [-2.2, -3.0], guardR: [2.15, -2.9],
};
/** the judge stands on a low dais */
export const DAIS = 0.2;
export const HALL = { z: -6.2 };
/** first frame of every shot (the word that opens the sentence) */
export const CUT = { tug: 99, loads: 202, ask: 309, mat: 458, hits: 575, reach: 751, grain: 874, snow: 998, road: 1148, wool: 1306, confess: 1534, after: 1644 };
/** every place has its own spot in the world */
export const X = { court: 0, road: 100, wool: 200 };

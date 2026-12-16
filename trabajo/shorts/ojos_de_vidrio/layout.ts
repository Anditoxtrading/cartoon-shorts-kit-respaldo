// Ojos de vidrio · LAYOUT: positions, sizes and timing as plain numbers (no three.js): the scene, the camera and the checks read the same ones.
// Metres: x right, y up, z towards the camera. Characters work in D (head width): 1 D = D_SCALE m.
export const FPS = 30, FRAMES = 1934, END = FRAMES, WIDTH = 1080, HEIGHT = 1920;
export const D_SCALE = 0.5;
export const m2D = (m: number) => m / D_SCALE;
export type P3 = [number, number, number];
export type Shot = { pos: P3; target: P3; fov: number; roll: number };

/** first frame of every place / cut (the word that opens the sentence, −2..0 f) */
export const CUT = { club: 282, dolls: 378, dock: 604, door: 742, counter: 837, window: 1013, furnace: 1179, beach: 1387, cards: 1503, bed: 1598, eyes: 1695 };
/** every place has its own spot in the world */
export const X = { hall: 0, club: 100, dock: 200, door: 300, beach: 400, bed: 500 };

/** THE HALL of the eye maker: one long back wall with four corners: dolls · furnace · round window · counter with 400 eyes */
export const HALL = { x0: -9.2, x1: 6.1, back: -2.4, h: 4.6, front: 5 };
export const WIN = { x: 0, y: 1.78, r: 1.3 };
export const CHAIR = { at: [0, -0.7] as [number, number], seat: 0.44, w: 0.72, d: 0.6 };
export const STOOL_T = { at: [-1.5, -0.75] as [number, number], r: 0.28, top: 0.72 };
export const OVEN = { x: -3.75, z: -1.45, r: 0.86, mouthY: 1.12, mouthR: 0.36 };
/** low table in front of the furnace with the two dolls */
export const DUO = { x: -3.75, z: 0.2, w: 1.5, d: 0.5, top: 0.62 };
export const BENCH = { x: -7, z: -0.2, w: 2.5, d: 0.66, top: 0.78 };
export const COUNTER = { x: 3.95, z: -0.5, w: 2.9, d: 0.6, top: 0.92 };
/** 20 × 20 trays = 400 eyes */
export const GRID = { x: 3.95, y0: 1.18, nx: 20, ny: 20, step: 0.142, z: -2.28, r: 0.056 };
/** the big doll of the last shot */
export const BIG = { at: [4.62, 0.62] as [number, number], s: 1.28 };
export const CLUB = { w: 5.6, h: 3.8, back: -2.3, table: [0, 0] as [number, number], tableR: 0.82, top: 0.74 };
export const BED = { w: 2.3, d: 2.0, top: 0.62, head: -1.5, nightX: 1.42, nightTop: 0.96 };
export const DOOR = { z: -1.2, stepH: 0.17, stepD: 0.34, steps: 3 };

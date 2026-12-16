// Crestas · LAYOUT: positions, sizes, timing and camera as plain numbers (no three.js): the scene and the checks read the same ones.
// Metres: x across the street (+ right), y up, z towards the camera. Characters work in D (head width): 1 D = D_SCALE m.
export const FPS = 30, FRAMES = 1850, HOOK_F = 110, WIDTH = 1080, HEIGHT = 1920;
export const D_SCALE = 0.5;
export const m2D = (m: number) => m / D_SCALE;
/** half width of the street, façade to centre */
export const SIDE = 4.3;

/** the handcart: centre on the ground, bed height, side height, wheel radius */
export const CART = { at: [-0.62, -0.35] as [number, number], w: 1.75, d: 0.95, bed: 0.62, wall: 0.3, wheel: 0.4 };
/** the mountain of combs on the bed */
export const MOUND = { base: 0.8, height: 1.42, depth: 0.55, y: 0.84 };
export const moundRadius = (y: number) => { const u = Math.min(1, Math.max(0, y / MOUND.height)); return MOUND.base * Math.pow(1 - u, 0.47) * (1 - 0.07 * Math.sin(u * 8)); };

/** he stands at the handle end of the cart, a step nearer the camera */
export const HE_AT: [number, number] = [0.66, 0.42];
export const MOCKERS: { id: string; at: [number, number] }[] = [{ id: "cap", at: [0.55, -3.6] }, { id: "coif", at: [2.71, -3.2] }, { id: "straw", at: [-2.55, -3.0] }];
export const PIGEONS: { at: [number, number]; ry: number; peck: number; tone: string }[] = [{ at: [-0.55, 1.25], ry: 0.9, peck: 1, tone: "#7f92b4" }, { at: [-0.1, 1.0], ry: -0.7, peck: 0, tone: "#93a4c4" }, { at: [2.3, -0.5], ry: -2.2, peck: 1, tone: "#a9a2b8" }, { at: [-2.1, -1.7], ry: 0.4, peck: 0, tone: "#7f92b4" }];

export const PIGEON_SCALE = 0.78;
export const DOG = { at: [-1.78, 0.2] as [number, number], ry: 0.4 };
/** basket with the combs that did not fit in the cart (foreground of the hook) */
export const BASKET = { at: [1.02, 1.22] as [number, number], r: 0.25, h: 0.3 };
/** painted cumulus: centre (m), width (m), drawing seed */
export const CLOUDS: { p: [number, number, number]; w: number; seed: number }[] = [{ p: [-38, 205, -300], w: 120, seed: 3 }, { p: [62, 268, -320], w: 135, seed: 8 }, { p: [34, 128, -340], w: 80, seed: 14 }, { p: [-120, 150, -330], w: 90, seed: 21 }];
/** pigeons in flight: start, velocity (m/s), wing phase */
export const FLYERS: { p: [number, number, number]; v: [number, number, number]; ph: number }[] = [{ p: [-0.35, 5.5, -4.0], v: [0.9, 0.4, -0.3], ph: 0 }, { p: [0.25, 6.1, -4.3], v: [1.0, 0.35, -0.3], ph: 2 }, { p: [0.75, 5.6, -4.6], v: [0.8, 0.45, -0.3], ph: 4 }];

export type Shot = { pos: [number, number, number]; target: [number, number, number]; fov: number; roll: number };
const lerp3 = (a: number[], b: number[], t: number) => [0, 1, 2].map((i) => a[i] + (b[i] - a[i]) * t) as [number, number, number];
/** shot 1 (hook): already pushing in on him and the mountain at f0 */
export const hookCam = (F: number): Shot => { const k = Math.min(1, Math.max(0, F / (HOOK_F - 1))); return { pos: lerp3([0.3, 1.1, 3.05], [0.5, 1.2, 2.3], k), target: lerp3([0.2, 1.3, -0.4], [0.36, 1.3, -0.2], k), fov: 80, roll: 0 }; };
/** wide view of the whole street (to judge the set) */
export const setCam = (_F: number): Shot => ({ pos: [0.25, 1.3, 4.25], target: [-0.05, 1.95, -3], fov: 87.7, roll: 0 });

// ---------- the film ----------
export type P3 = [number, number, number];
export const END = FRAMES;
/** first frame of every place / cut */
export const CUT = { mock: 108, dine: 207, rooster: 388, butcher: 477, soak: 653, press: 751, sale: 953, cooks: 1061, proud: 1429, sad: 1670, statue: 1767 };
/** every room has its own place in the world */
export const X = { dine: 100, kitchen: 200, shop: 300 };
/** the pedestal next to the cart (outside the frame of the hook) */
export const PED: [number, number] = [2.6, 0.3];
/** butcher's block in front of BOUCHERIE (long side along z) */
export const BLOCK = { x: -3.3, z: -0.9, w: 0.56, d: 1.5, top: 0.8 };
/** the box he climbs on */
export const STAND = { at: [0.5, 0.62] as [number, number], w: 0.72, h: 0.4, d: 0.56 };

// La campana que reconocía ladrones · LAYOUT: every number the set, the camera and the checks share. Metres, y up.
// One continuous world: the silk street (south, +z), the gate, the courtyard, the front hall (judge's desk), a small back yard
// and the rear hall with the bell behind the black curtain (north, −z).
export const N = 1832;
export const D_SCALE = 0.5; // 1 D (head width) = 0.5 m

export const sat = (v: number) => Math.max(0, Math.min(1, v));
export const sm = (a: number, b: number, x: number) => { const k = sat((x - a) / (b - a)); return k * k * (3 - 2 * k); };
export const lerp = (a: number, b: number, k: number) => a + (b - a) * k;

/** courtyard: open paved yard between the gate wall and the front hall */
export const YARD = { x0: -8, x1: 8, z0: -6, z1: 8 };
/** the gate in the south wall */
export const GATE = { z: 8, w: 3.2, h: 3.0 };
export const WALL = { h: 4.2, t: 0.45 };
/** the street outside the gate, running along x; the silk shops face it from the south */
export const STREET = { z0: 8.45, z1: 15, x0: -36, x1: 36 };
/** the front hall: raised floor, open front with columns, the judge's desk */
export const HALL = { x0: -7.5, x1: 7.5, z0: -12.5, z1: -6, floor: 0.45, eave: 3.6 };
export const DESK = { x: 0, z: -8.6, w: 2.4, d: 0.9, h: 0.85 };
/** the rear hall, the night set: the bell frame behind the black curtain */
export const REAR = { x0: -6.5, x1: 6.5, z0: -27, z1: -16, floor: 0.3, eave: 4.0 };
export const BELL = { x: 1.2, z: -23.4, top: 2.3, h: 0.86, r: 0.34 };
/** the curtain box round the bell frame: front face at z1, with the slit at x = BELL.x */
export const CURTAIN = { x0: BELL.x - 0.95, x1: BELL.x + 0.95, z0: BELL.z - 0.75, z1: BELL.z + 0.75, h: 1.62, slit: 0.09 };
/** where the slit is, at the height a hand goes in (world) */
export const slitAt = (y = 1.0): [number, number, number] => [BELL.x, REAR.floor + y, CURTAIN.z1];
/** the queue of suspects: the first by the slit, the rest in a diagonal line back and to the left, clear of the curtain box */
export const queue = (i: number): [number, number] => i === 0 ? [BELL.x - 0.5, CURTAIN.z1 + 0.32] : [BELL.x - 1.3 - 0.5 * (i - 1), CURTAIN.z1 + 0.65 - 0.63 * (i - 1)];

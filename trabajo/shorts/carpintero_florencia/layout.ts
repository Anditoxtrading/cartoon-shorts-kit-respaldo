// El carpintero que dejó de ser él · LAYOUT: every number the set, the camera and the checks share. Metres, y up.
// One continuous world: the baptistery square (north), the carpenter's shop on its east side, the narrow street that leaves the
// square at its south-east corner and runs south (+z) past the carpenter's door. Interiors (loggia, cell, Matteo's room) sit east of it.
export const N = 1880;
export const D_SCALE = 0.5; // 1 D (head width) = 0.5 m

export const sat = (v: number) => Math.max(0, Math.min(1, v));
export const sm = (a: number, b: number, x: number) => { const k = sat((x - a) / (b - a)); return k * k * (3 - 2 * k); };
export const lerp = (a: number, b: number, k: number) => a + (b - a) * k;

/** the square: paved, ringed by houses; the street leaves it at the south-east corner (x 13..17) */
export const PIAZZA = { x0: -24, x1: 17, z0: -30, z1: 8 };
/** the baptistery: an octagon of white and green marble (circumradius R), three tiers, a low pyramid roof and a lantern */
export const BAPT = { x: -8, z: -19.5, R: 7.6, h1: 6.2, h2: 10.8, h3: 12.4, roof: 16.6, lantern: 19.8 };
/** the carpenter's shop: ground floor of the house on the east side, facing west (−x), big arched opening */
export const SHOP = { x: 17, z0: -11, z1: -3, arch: -7, archW: 3.2 };
/** the narrow street, running south from the square */
export const STREET = { x0: 13, x1: 17, z0: 8, z1: 72 };
/** the carpenter's door on the east side of the street (facade x = STREET.x1, facing −x), the barred window beside it */
export const DOOR = { x: STREET.x1, z: 27, w: 1.25, h: 2.5 };
export const GRILLE = { z: 25.3, y: 1.55, w: 0.62, h: 0.62 };
/** the cart in front of the shop (row 1, row 18) */
export const CART = { x: 8.9, z: -3.7, ry: -0.83 };
/** hook marks: the carpenter and, a little behind his shoulder, the architect */
/** a plain crate standing by the cart (behind the carpenter from the hook's lens): the UNGHERIA crate waits on it */
export const STAND = { x: 10.05, z: -4.85, h: 0.45 };
/** the thumbnail's own frame (not in the film): the square, two neighbours point at the dizzy carpenter, the architect smirks */
export const THUMB = 7000;
export const HOOK = { carp: [10.9, -3.9] as [number, number], arch: [11.45, -4.35] as [number, number] };
/** Giotto's bell tower, already standing in 1409 (the dome was not): beyond the north row, seen over the roofs */
export const CAMPANILE = { x: -11.4, z: -46, w: 7, h: 46 };
/** the prison cell (interior, away from the street) */
export const CELL = { x0: 56, x1: 62.5, z0: -3.5, z1: 3, h: 4.2, win: { x: 58.6, y: 2.75, w: 0.8, h: 0.62 } };

// ---------- marks of the film (camara.ts, actuacion.ts and checks.ts read the same numbers) ----------
/** the loggia of the dinners: against the south row (out of the hook's frame), three arches open to the north (−z), a long table */
export const LOGGIA = { x0: -20, x1: -10, z0: 2.4, z1: 7.6, h: 5.2 };
export const TABLE = { x0: -18, x1: -11.2, z: 5.0, h: 0.78, d: 0.8 };
/** who sits where at the dinner (x along the table, all at z = TABLE.z + 0.75, facing the square, −z); the stool stays empty */
export const DINER = { sculpt: -17.2, f0: -16.0, stool: -14.7, f1: -13.5, arch: -12.25 };
export const DINE_Z = TABLE.z + 0.75;
/** night in the square: the carpenter in front of the baptistery door, the sculptor coming from the west, the bailiff from the east */
export const NIGHT = { carp: [1.6, -9.4] as [number, number], sculpt: [0.65, -9.95] as [number, number], bailiff: [2.45, -9.0] as [number, number] };
/** in front of the prison (morning): the door is the cell's iron door, seen from the street */
export const PRISON = { door: [CELL.x1 - 1.4, CELL.z1 + 0.5] as [number, number], front: CELL.z1 + 0.5 };
/** Matteo's house: a warm room with a fire, a table, two benches */
export const ROOM = { x0: 79, x1: 86, z0: -3.2, z1: 3, h: 3.6, table: [83, 0] as [number, number], tableH: 0.76 };
/** the carpenter's bedroom: the bed runs along x, the pillow at the +x end */
export const BED = { x0: 100.6, x1: 103.0, z: -1.0, w: 0.95, top: 0.56 };
export const BEDROOM = { x0: 99, x1: 105.5, z0: -3, z1: 3, h: 3.4 };
/** the architect's roof terrace (altana) on a house of the west side of the street */
export const ALTANA = { x: 10.2, z: 41, y: 16.7, w: 4.2, d: 3.6 };
/** the architect on the terrace, and his plan on its stand at his side (turned to the drone's last position) */
export const ARCH_ALT = { x: 10.2, z: 41.0 };
export const PLAN = { x: 10.68, z: 41.63, y: 16.7 + 1.0, yaw: 2.16 };
/** the midday walk down the street (towards the square, −z) */
export const WALK = { z0: 51.2, z1: 46.0, x: 15.25 };

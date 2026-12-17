// El agua del Ganges · LAYOUT: every place and mark as numbers (the scene and the checks read the same ones). Metres, y up.
// The places are far apart in one scene, each shown alone (the others hidden):
//   QUAY  (x ≈ 0)      Apollo Bunder, Bombay: a basalt quay along x, its edge at z = 0, the harbour (sea) at z > 0, the steamer moored alongside.
//   HALL  (x ≈ 3000)   the council hall of the Jaipur palace: pink plaster, multifoil arches, jali windows on the south wall (−z).
//   SHIP  (x ≈ −3000)  the same steamer at sea (deck, cabin, hold): a second copy that floats on the open sea.
export const N = 1872;
export const FPS = 30;
export const D_SCALE = 0.5; // 1 D (head width) = 0.5 m
export const THUMB = 7000;

export const sat = (v: number) => Math.max(0, Math.min(1, v));
export const sm = (a: number, b: number, x: number) => { const k = sat((x - a) / (b - a)); return k * k * (3 - 2 * k); };
export const lerp = (a: number, b: number, k: number) => a + (b - a) * k;

/** the sea surface (the quay top is y = 0) */
export const SEA = { y: -1.9 };

/** the silver jars (gangajali): 1.6 m body + lid; at the widest 1.46 m across (4.6 m round) */
/** s: drawn 24 % over the real 1.6 m so they read "bigger than a man" next to the cards (noted in SOURCES.md) */
export const JAR = { s: 1.24, h: 1.62, lid: 0.2, r: 0.73, neck: 0.3, lip: 0.38, mouthY: 1.5 };

/** the quay: from x0 to x1, from z = −DEPTH (the godowns) to the edge z = 0; a stone stair down to the water at STAIR_X */
export const QUAY = { x0: -70, x1: 70, depth: 40, stairX: -18 };
/** hook marks on the quay (jar 1 being filled, the king, the water carrier on his crate, the crane) */
export const JAR1 = { x: 0.4, z: -4.2 };
export const KING_Q = { x: -1.25, z: -3.3 };
export const BHISHTI_Q = { x: 1.55, z: -3.6, crate: 0.55 };
export const CRANE = { x: -2.55, z: -0.9, jibLen: 15, jibAng: 0.9, swing: -0.74 };

/** the steamer: length along x, centre (x, z), beam, freeboard (deck height above the sea), draught */
export const SHIP = { L: 96, B: 12, free: 4.2, draught: 5.2, quayX: 20, quayZ: 8.2 };
/** deck height above the quay top when moored */
export const DECK_Q = SEA.y + SHIP.free;
/** the ship at sea (for the sea shots) */
export const SHIP_SEA = { x: -3000, z: 0 };

/** the council hall (origin = its centre on the floor) */
export const HALL = { x: 3000, z: 0, w: 22, d: 16, h: 9.5, bays: 5, col: 0.62 };
/** the king's seat (gaddi) against the north wall, the circle of cushions for the sages */
export const GADDI = { x: HALL.x, z: HALL.z + HALL.d / 2 - 2.6 };
export const SAGES = { x: HALL.x, z: HALL.z - 0.6, r: 3.1 };

// ---------- the film's other places (rows 6-16), each far from the others ----------
/** inside the steamer (rows 6-10, 12): along +x the galley (0-6), a corridor (6-16), the king's cabin (16-25); the sea side is −z */
export const INT = { x: 6000, z: 0, galley: [0, 6, 2.4, 2.6], corridor: [6, 16, 0.8, 2.3], cabin: [16, 25, 3.5, 2.7] };
/** marks in the cabin (local to INT): the bed along the +z wall, the shrine at the far end, the jar in the −z corner, the portholes */
export const CABIN = { bed: { x: 20.0, z: 2.75, w: 2.2, d: 1.3, h: 0.5 }, shrine: { x: 23.4, z: 2.45 }, jar: { x: 23.75, z: -1.0 }, ports: [19.0, 21.6], table: { x: 18.2, z: 1.2 } };
/** the hold (row 11): three jars lashed in a row along x */
export const HOLD = { x: 6300, z: 0, w: 16, d: 11, h: 5.2, jars: [-3.0, 0, 3.0] };
/** London (row 14): the abbey front at z = +26, a red carpet along x at z = 14, the crowd behind ropes */
export const LON = { x: -6000, z: 0, front: 26, carpet: 14 };
/** the banquet room (row 14) */
export const BANQ = { x: -6400, z: 0, w: 14, d: 9, h: 4.6, table: { L: 9, W: 1.5, h: 0.78 } };
/** where the crane sets jar 2 down on the aft deck of the moored steamer (row 2) */
export const LAND_JAR = { x: -9.0, z: 7.4 };
/** the gangway from the moored steamer's deck down to the quay (rows 17-18): top on deck, foot on the quay, width */
export const GANGWAY = { x: -3.6, zTop: 2.5, zFoot: -2.4, w: 1.1 };
/** the piece of Jaipur on the after deck at sea (row 16), in the ship's own frame (bow +x) */
export const PAVILION = { x: -41.2, z: -2.6, s: 3.2 };

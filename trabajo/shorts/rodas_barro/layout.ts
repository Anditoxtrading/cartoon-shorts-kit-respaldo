// La torre del barro · LAYOUT: every number the set, the camera and the checks share. Metres, y up.
// One continuous world: the city wall runs along x with its OUTER face at z = 0 (the plain and the enemy are south, +z; the city is
// north, −z). Outside: the plain, the mud in front of the hole, the enemy camp, the bay to the east. Inside: the agora and the
// architect's courtyard.
export const N = 1872;
export const D_SCALE = 0.5; // 1 D (head width) = 0.5 m

export const sat = (v: number) => Math.max(0, Math.min(1, v));
export const sm = (a: number, b: number, x: number) => { const k = sat((x - a) / (b - a)); return k * k * (3 - 2 * k); };
export const lerp = (a: number, b: number, k: number) => a + (b - a) * k;

/** the curtain wall: outer face z = 0, inner face z = −T; the wall-walk at y = WALK, parapet (outer edge) up to PAR, merlons to MER */
export const WALL = { x0: -160, x1: 160, T: 4.2, WALK: 9.0, PAR: 10.2, MER: 11.0 };
/** square towers on the curtain (centre x), projecting OUT (+z) by `out`, `w` wide, top at `h` */
export const TOWERS = [-96, -50, 26, 72, 118].map((x) => ({ x, w: 8.5, out: 5.5, h: 14.5 }));
/** the hole: low in the outer face; the bronze gate over it slides up on the chain */
export const HOLE = { x: -0.75, y: 0.35, w: 0.95, h: 0.95 };
/** the hopper on the wall-walk right over the hole (its pipe runs down inside the wall), the crenel where the chain goes over */
export const HOPPER = { x: -1.25, z: -2.4, top: WALL.WALK + 1.35, r: 0.85 };
/** the pulley: on a timber arm out over the outer face, above the hole */
export const PULLEY = { x: -0.75, y: WALL.MER + 0.65, z: 0.75 };
/** the architect's mark on the walk at the crenel (he hauls the chain from the pulley towards himself, −z) */
export const HAUL = { x: 0.68, z: -1.5, step: 0.45 }; // he stands on a stone step behind the crenel
/** the mud: a wide puddle in front of the hole (ellipse), drawn on the ground; it grows with the night of pouring */
export const MUD = { x: 0, z: 21, rx: 26, rz: 23 };
/** the siege tower (helepolis): square base, nine storeys that taper; eight wheels in two rows of four under the base */
export const TOWER = { base: 18, top: 9, h: 40, floors: 9, wheelR: 1.6, wheelW: 0.75 };
/** where the tower stands: far in the camp (night), rolling (afternoon), stuck in the mud (dawn on), and the trophy in the agora */
export const CAMP = { x: 46, z: 175 };
export const STUCK = { x: 0, z: 14 + TOWER.base / 2 }; // its front face 14 m from the wall
/** the enemy camp: tents and fires around CAMP */
export const BAY = { x0: 170, z0: -40 }; // the sea: everything east of x0 (and south of z0) is water
/** the king's ship (row 12): anchored in the bay, bow to the north-west */
export const SHIP = { x: 214, z: 96, ry: -2.3 };

/** the agora: north of the wall, paved; the stoa (colonnade) along its north side, facing south (+z) */
export const AGORA = { x0: -34, x1: 34, z0: -104, z1: -46 };
export const STOA = { x0: -26, x1: 26, z: -98, depth: 9, h: 7.2, cols: 14 };
/** the foreigner's demonstration table under the stoa's front (row 4) and the magistrate's dais */
export const TABLE = { x: -4.5, z: -86.5, w: 2.2, d: 1.1, h: 0.9 };
/** the bronze statue of the sun god with the ray crown, on its base at the south end */
export const STATUE = { x: 18, z: -62 };
/** the trophy: the tower set up in the middle of the agora (row 13), on its wheels, with a bronze plaque */
export const TROPHY = { x: -6, z: -66 };
/** the architect's courtyard house (row 7): courtyard north of the street, the blue street door in its south wall */
export const COURT = { x0: 52, x1: 66, z0: -44, z1: -32 };
export const COURT_DOOR = { x: 59, z: -32 };

// ---------- marks ----------
export const THUMB = 7000;
/** the hook: the architect at the crenel; the neighbours come along the walk from the west */
export const HOOK = { arch: [HAUL.x, HAUL.z] as [number, number] };

// ---------- floors (RULES R1: a character stands ON the real surface, its shadow lies on it) ----------
export const COURT_Y = 0.05, MUD_Y = 0.045, PAVE_Y = 0.06, STYLO_Y = 0.32, WALK_Y = WALL.WALK + 0.03, STEP_Y = WALL.WALK + HAUL.step, SHIP_DECK = 1.675;
/** the height of the floor a foot meets at (x, z); mudK = how far the puddle has grown (1 = the full puddle of the morning) */
export function floorY(x: number, z: number, mudK = 1): number {
  if (x > WALL.x0 && x < WALL.x1 && z < -0.7 && z > -WALL.T) {
    if (Math.abs(x - HAUL.x) <= 0.6 && Math.abs(z - (HAUL.z - 0.1)) <= 0.55) return STEP_Y;
    return WALK_Y;
  }
  const stoaFront = STOA.z + STOA.depth / 2 + 1.1;
  if (x > STOA.x0 - 1.3 && x < STOA.x1 + 1.3 && z < stoaFront && z > STOA.z - STOA.depth / 2 - 1.1) return STYLO_Y;
  if (x > AGORA.x0 && x < AGORA.x1 && z > AGORA.z0 && z < AGORA.z1) return PAVE_Y;
  if (x > COURT.x0 && x < COURT.x1 && z > COURT.z0 && z < COURT.z1) return COURT_Y; // the slab of the court (5 cm)
  if (mudK > 0 && ((x - MUD.x) / (MUD.rx * mudK)) ** 2 + ((z - MUD.z) / (MUD.rz * mudK)) ** 2 < 0.85) return MUD_Y;
  return 0;
}

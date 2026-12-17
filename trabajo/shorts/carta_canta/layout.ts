// Carta canta · LAYOUT: every number the set, the camera and the checks share. Metres, y up.
// One continuous world along the coast road of Peru about 1550. The road runs along z (x = 0): the hacienda of Pachacamac is
// south (+z), the old adobe wall (paredon) at z = 0, Lima north (−z). The Pacific is west (x < SEA.x), the dunes east.
export const N = 1864;
export const D_SCALE = 0.5; // 1 D (head width) = 0.5 m

export const sat = (v: number) => Math.max(0, Math.min(1, v));
export const sm = (a: number, b: number, x: number) => { const k = sat((x - a) / (b - a)); return k * k * (3 - 2 * k); };
export const lerp = (a: number, b: number, k: number) => a + (b - a) * k;

/** the road: a trodden band of sand, ROAD.w wide, centred on x = 0 */
export const ROAD = { w: 4.2, z0: 360, z1: -470 };
/** the beach and the sea: ground falls under the water west of SEA.x */
export const SEA = { x: -128, y: -0.8 };

/** THE PAREDON: an old adobe wall along the west side of the road. Its east face (to the road) at x = WALL.x; it runs z0..z1.
 *  The hole through the wall where the letter goes (to the far side), and the flat stone that closes it. */
export const WALL = { x: -3.2, t: 0.62, z0: -4.8, z1: 4.6, h: 2.25 };
export const HOLE = { z: 0.9, y: 0.92, w: 0.36, h: 0.27 }; // a gap right through the wall at chest height, where an adobe fell out
export const STONE = { w: 0.5, h: 0.36, t: 0.07 };
/** behind the wall (west, sea side, in its shade): where they sit and eat */
export const SEAT = { x: WALL.x - WALL.t - 1.15, z: 0.4 };

/** THE HACIENDA of Pachacamac (south). House of adobe with a flat reed roof; the ramada (posts + reed mat) shading the foreman's
 *  table; the melon field east of the road with an irrigation ditch along it. */
export const HOUSE = { x: -17, z: 318, w: 14, d: 7, h: 3.1 };
export const RAMADA = { x: -9.5, z: 306, w: 7.5, d: 5.2, h: 2.6 };
export const TABLE = { x: -9.2, z: 306.2, w: 1.9, d: 0.9, h: 0.78 };
export const FIELD = { x0: 5.5, x1: 64, z0: 272, z1: 342, row: 1.6 };
export const DITCH = { x: 4.2, w: 0.7 };
/** the temple of Pachacamac: a stepped adobe pyramid on a hill by the sea, south-west of the hacienda */
export const TEMPLE = { x: -74, z: 440, base: 50, steps: 5, stepH: 3.6 };

/** LIMA (north): the patron's house. Its patio (brick floor) is west of the street; the zaguan (entry passage) opens east to the
 *  street; indigo walls, a carved cedar balcony on the patio's north side, a fig tree, a well, the patron's desk. */
export const PATIO = { x0: -21, x1: -7, z0: -432, z1: -418, h: 6.4 };
export const ZAGUAN = { z: -425, w: 2.6, len: 4.2 }; // the passage from the street (x = −2.8) into the patio's east side (x = −7)
export const DESK = { x: -15.2, z: -429.2, w: 1.5, d: 0.75, h: 0.8 };
export const FIG = { x: -18.2, z: -421 };
export const WELL = { x: -10, z: -421.4, r: 0.8 };
export const CHURCH = { x: 18, z: -462 };
/** the city edge: adobe walls (tapias) across the road at z = LIMA_EDGE, with an opening for the road */
export const LIMA_EDGE = -380;

// ---------- marks ----------
export const THUMB = 7000;

// ---------- floors (R1: a character stands ON the real surface, its shadow lies on it) ----------
export const PATIO_Y = 0.05, SOIL_Y = 0.0, SAND_Y = 0;
/** the dunes: smooth sand hills east of the road and behind the beach; zero on the road, the wall, the hacienda and Lima */
export function duneH(x: number, z: number): number {
  const off = Math.max(0, Math.abs(x) - 9); // flat 9 m either side of the road
  if (off === 0) return 0;
  const k = Math.min(1, off / 26);
  const flatZones = (z > 250 && z < 360 && x > -50 && x < 70) || (z < LIMA_EDGE + 10) ? 0 : 1; // hacienda and Lima are flat
  const east = x > 0 ? 1 : 0.35;
  const h = 3.2 * Math.sin(x * 0.045 + 1.3) * Math.cos(z * 0.031) + 2.4 * Math.sin(z * 0.017 + x * 0.021) + 3.0;
  return Math.max(0, h) * k * flatZones * east;
}
/** the ground height everywhere (sea floor west of the beach) */
export function groundY(x: number, z: number): number {
  if (x < SEA.x + 20) return lerp(0, -3.2, sat((SEA.x + 20 - x) / 40));
  return duneH(x, z);
}
export function floorY(x: number, z: number): number {
  if (x > PATIO.x0 && x < PATIO.x1 && z > PATIO.z0 && z < PATIO.z1) return PATIO_Y;
  if (x > PATIO.x1 - 0.1 && x < -2.8 && Math.abs(z - ZAGUAN.z) < ZAGUAN.w / 2) return PATIO_Y;
  return groundY(x, z);
}

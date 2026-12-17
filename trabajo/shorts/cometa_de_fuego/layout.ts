// Cometa de fuego · LAYOUT: every number the set, the camera and the checks share. Metres, y up.
// One continuous world on the snowy plain of Gyeongju, Silla, winter 647. +x = east, +z = south.
// Wolseong (the queen's fortress) at the origin; the stone star tower north-west of it; the frozen river south of it; the road runs
// east through the village to the hill of Myeonghwal (the rebel camp) at x ≈ 900.
export const N = 1912;
export const D_SCALE = 0.5; // 1 D (head width) = 0.5 m

export const sat = (v: number) => Math.max(0, Math.min(1, v));
export const sm = (a: number, b: number, x: number) => { const k = sat((x - a) / (b - a)); return k * k * (3 - 2 * k); };
export const lerp = (a: number, b: number, k: number) => a + (b - a) * k;

/** WOLSEONG: a crescent rampart of rammed earth round the palace yard, open to the river (south). Angles round the centre:
 *  0 = east (+x), π/2 = south (+z). The rampart covers from a0 to a1 going through north; the gate cuts it in the east. */
export const RAMP = { r: 46, base: 15, top: 4.5, h: 8, a0: Math.PI * 0.62, a1: Math.PI * 2.38, gate: 0, gateW: 7 };
/** the palace yard (trodden snow) inside the rampart, and its south edge on the river bank */
export const YARD = { r: 38, southZ: 30 };
/** THE HALL: a raised stone platform with a five-bay wooden hall on it, facing south. Front edge of the platform at z = HALL.z + HALL.d / 2 */
export const HALL = { x: 0, z: -20, w: 22, d: 12, plat: 1.2, bays: 5, bay: 3.6, depth: 8.4, col: 4.2, eave: 2.2 };
/** the steps in front of the hall (the queen stands at the top) */
export const STEPS = { w: 4.2, n: 5 };
export const QUEEN_SPOT = { x: -0.6, z: HALL.z + HALL.d / 2 - 0.55 };
/** the general's mark in the yard on the night of the kite (f0 and the loop) */
export const GENERAL_SPOT = { x: 1.6, z: -5.2 };
/** the kite flies high over the hall roof on the night of the launch, a little west */
export const KITE_AT = { x: -3.5, y: 15.5, z: -19 };
/** braziers (iron, on three legs) and torch poles in the yard */
export const BRAZIERS: [number, number][] = [[-6.5, -8.5], [6.5, -8.5], [-10, 6]];
export const TORCHES: [number, number][] = [[-11.5, -13.5], [11.5, -13.5], [-14, 2], [14, 2], [RAMP.r - 9, -4], [RAMP.r - 9, 4]];

/** the star tower (stone observatory): a bottle of granite courses on a square base, a square window halfway up, a square frame on top */
export const TOWER = { x: -150, z: -70, h: 9.1, rBase: 2.6, rTop: 1.5, courses: 27 };
/** where the star falls: a smoking crater in the snow just east of the tower */
export const CRATER = { x: -138, z: -64, r: 2.6 };

/** the frozen river south of the fortress, running east-west */
export const RIVER = { z: 62, w: 26 };
/** the road from the east gate to the foot of the rebel hill: a trodden band ROAD.w wide; z wanders with x */
export const ROAD = { w: 4.5, x0: RAMP.r + 4, x1: 860 };
export const roadZ = (x: number) => 14 * Math.sin(x / 95) + 6 * Math.sin(x / 31 + 1);

/** the village of thatched houses by the road */
export const VILLAGE = { x: 430, z: -34, n: 9 };

/** MYEONGHWAL: the rebel hill and its dry-stone wall; the gate faces west, the chief's rock just outside it */
export const HILL = { x: 905, z: 10, r: 210, h: 42 };
export const FORT = { r: 58, wallH: 3.2, gateA: Math.PI };
export const CHIEF_ROCK = { x: HILL.x - FORT.r - 7, z: HILL.z - 1 };

// ---------- marks ----------
export const THUMB = 7000;

// ---------- floors (R1: a character stands ON the real surface, its shadow lies on it) ----------
export const PLAT_Y = HALL.plat;
/** the rebel hill: a smooth dome, flattened on top where the camp is */
export function hillH(x: number, z: number): number {
  const d = Math.hypot(x - HILL.x, z - HILL.z) / HILL.r; if (d >= 1) return 0;
  const k = Math.cos((d * Math.PI) / 2); return HILL.h * Math.min(1, 1.18 * k * k);
}
/** gentle swells of the plain far from the paths; zero on the yard, the road, the river and round the tower */
function swell(x: number, z: number): number {
  const fromYard = Math.hypot(x, z) - RAMP.r - 30, fromTower = Math.hypot(x - TOWER.x, z - TOWER.z) - 30, fromRoad = Math.abs(z - roadZ(x)) - 12;
  const k = sat(Math.min(fromYard, fromTower, x > ROAD.x0 && x < ROAD.x1 ? fromRoad : 99) / 40) * sat((RIVER.z - RIVER.w - z) / 30 + (z > RIVER.z + RIVER.w ? 9 : 0));
  return k * (1.6 * Math.sin(x * 0.011 + 0.4) * Math.cos(z * 0.013) + 1.1 * Math.sin(z * 0.02 + x * 0.006) + 1.2);
}
/** the ground height everywhere: the plain, its swells, the rebel hill, the river bed a little lower */
export function groundY(x: number, z: number): number {
  const river = Math.abs(z - RIVER.z) < RIVER.w / 2 + 4 ? -0.9 * sm(RIVER.w / 2 + 4, RIVER.w / 2, Math.abs(z - RIVER.z)) : 0;
  return Math.max(swell(x, z), hillH(x, z)) + river;
}
/** where a foot stands: the platform of the hall, or the ground */
export function floorY(x: number, z: number): number {
  if (Math.abs(x - HALL.x) < HALL.w / 2 && Math.abs(z - HALL.z) < HALL.d / 2) return PLAT_Y;
  return groundY(x, z);
}

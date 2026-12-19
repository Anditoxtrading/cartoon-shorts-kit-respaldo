// Las diez monedas · LAYOUT: places and marks as numbers (scene and checks read the same ones). Metres, y up.
// The Nameri river (a small town river, ~7 m of water) runs along z (downstream +z); the banks rise at |x| > HALF;
// the arched wooden bridge crosses it at BRIDGE.z. The town's houses stand on both banks. The judge's room is far away (HOUSE).
export const N = 1856;
export const FPS = 30;
export const D_SCALE = 0.5; // 1 D (head width) = 0.5 m
export const THUMB = 7000;
export const sat = (v: number) => Math.max(0, Math.min(1, v));
export const sm = (a: number, b: number, x: number) => { const k = sat((x - a) / (b - a)); return k * k * (3 - 2 * k); };

export const WATER = 0;
export const HALF = 3.6;          // half width of the water
export const BED = -0.3;          // river bed: shin deep
export const BANK = 1.1;          // top of the banks
export const BRIDGE = { z: 9, half: 1.05, deck: 1.0, arch: 0.75, span: 5.6 };
export const deckY = (x: number) => BRIDGE.deck + BRIDGE.arch * Math.max(0, 1 - (x / BRIDGE.span) ** 2);
/** ground: the bed, the sloping banks, the street on top; far off the land climbs to the hills */
export function groundY(x: number, z: number): number {
  const a = Math.abs(x), k = sm(HALF - 0.5, HALF + 1.5, a);
  const bed = BED + 0.04 * Math.sin(x * 2.3 + z * 0.7) * Math.cos(z * 1.9) - 0.06 * (1 - a / HALF);
  const bank = BANK + 0.05 * Math.sin(z * 0.5 + x) + Math.max(0, a - 26) * 0.1;
  return bed + (bank - bed) * k;
}
/** the houses: a row on each bank, fronts to the river */
export const HOUSES = { x: 8.2, z0: -30, z1: 60, step: 7.5 };
/** the torch seller's stall on the left bank (x > 0), upstream of the bridge */
export const STALL = { x: 5.6, z: 4.2 };
/** the judge's room: far from the river, shown alone */
export const HOUSE = { x: 400, z: 0, w: 5.4, d: 4.4, h: 2.6 };

/** the floor under a foot: the bridge deck where it stands, else the ground (bed, bank, street) */
export const onBridge = (x: number, z: number) => Math.abs(z - BRIDGE.z) < BRIDGE.half && Math.abs(x) < BRIDGE.span + 1.6;
export const floorY = (x: number, z: number) => (onBridge(x, z) ? Math.max(deckY(x), groundY(x, z) + 0.05) : groundY(x, z));
/** the day market on the left bank street (rows 15-16): the rice stall, the sandal stall, the waterwheel at the water */
export const RICE = { x: 6.3, z: -0.6 };
export const SANDAL = { x: 6.3, z: -5.8 };
export const NORIA = { x: 3.35, z: -12.5, r: 1.55 };
/** the bed where the lost coins lie (row 14, seen from above, nobody near) */
export const LOST = { x: -1.2, z: -22 };

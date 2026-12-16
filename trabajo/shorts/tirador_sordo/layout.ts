// Tirador sordo · LAYOUT: positions and timing as plain numbers. Metres: x right, y up, z towards the town (south). Characters work in D.
export const FPS = 30, FRAMES = 1848, END = FRAMES, WIDTH = 1080, HEIGHT = 1920;
export const D_SCALE = 0.55;
export type P3 = [number, number, number];
export type Shot = { pos: P3; target: P3; fov: number; roll: number };
/** the gallery of the central tower: floor height and inner face of its front parapet */
export const GALLERY = { y: 24, z: -34.09 };
/** (author) more distance between the marksman and the general: the street is this much longer. 122 m to the general, 139 m to his door */
export const FAR = 70;
/** the street opens like a funnel towards the cathedral, so the whole church is seen from its far end: extra half width at z */
export const open = (z: number) => 5.4 * Math.max(0, Math.min(1, 1 - z / 78));
/** where everybody stands (feet) */
export const AT: Record<"sniper" | "mate" | "general" | "gunner" | "pike", P3> = { sniper: [0, 24, -34.62], mate: [-1.38, 24, -34.72], general: [0.6, 0.045, 14.5 + FAR], gunner: [-2.35, 0.045, 12.4 + FAR], pike: [2.85, 0.045, 11.7 + FAR] };
/** the great bell in its oak frame on the gallery (the pivot) */
export const BELL = { x: 1.68, y: 26.2, z: -35.45 };
export const CANNON = { x: 1.75, z: 9.7 + FAR };
/** the long gun: butt to muzzle */
export const GUN = { len: 2.6 };
/** the door of the general's house, at the far end of Dam Street, facing the cathedral */
export const DOOR = { x: 1.4, z: 34 + FAR };
/** first frame of every sentence (words_es.json) */
export const S = { load: 0, sworn: 106, tower: 223, mock: 386, deaf: 427, end1: 452 };
/** hard cuts of the film */
export const CUT = { mock: 386, roof: 452, fire: 560, street: 790, breath: 955, /** not a cut: the ball leaves the gun and the camera goes with it */ chase: 1030, /** not a cut: the drone takes off from the door */ last: 1673 };
/** frames animated so far */
export const DONE = 1848;
/** from this frame on (he is 130 m away and out of sight) the marksman, his gun and his companion live in the frames BEFORE f0, so the film closes in a loop */
export const HOME = 1692, loopF = (F: number) => (F >= HOME ? F - END : F);
/** shot 5: the ridge of the nave is his workbench (top of the lead cap); he stands on the far slope, the camera looks east over it */
export const RIDGE: P3 = [0, 17.65, -27];
export const ROOFMAN: P3 = [0.6, 17.1, -27];
/** shot 6: the gun crew; touch hole and muzzle of the cannon, worked out from its shape (town.ts) */
export const CREW: Record<"general" | "gunner" | "pike", P3> = { general: [0.5, 0.045, 10.9 + FAR], gunner: [2.6, 0.045, 10.95 + FAR], pike: [-1.0, 0.045, 4 + FAR] };
export const TOUCH: P3 = [1.81, 1.16, 10.3 + FAR], MUZZLE: P3 = [1.61, 1.13, 8.35 + FAR], BOOM = 602;
/** soldiers along the street: place and frame when the bang reaches them */
export const CAMP: [P3, number][] = [[[1.15, 0.045, 63.6], 620], [[-1.35, 0.045, 63.2], 623], [[2.5, 0.045, 60.6], 625], [[-0.1, 0.045, 60.2], 627], [[-2.7, 0.045, 59.4], 629]];
/** shot 8: his guard at the door, and where he stops */
export const GUARD: Record<"gunner" | "pike", P3> = { gunner: [-0.05, 0.045, 32.7 + FAR], pike: [2.85, 0.045, 32.7 + FAR] };
export const STAND: P3 = [1.4, 0.045, 32.3 + FAR];

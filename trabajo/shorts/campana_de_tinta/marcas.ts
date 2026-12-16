// La campana · MARKS: where people stand in each place (metres, world). The camera and the acting read the same numbers.
import { REAR, BELL, CURTAIN, DESK, HALL, STREET } from "./layout";
type V = [number, number, number];
const Y = REAR.floor + 0.08; // the tiled floor of the rear hall
export const HALL_Y = Y;
/** the judge's table in the front hall, and where he stands behind it */
export const DESK_AT: V = [DESK.x, HALL.floor, DESK.z];
export const JUDGE_DESK: V = [DESK.x, HALL.floor, DESK.z - 0.72];
/** the judge in the rear hall (L, R), a step in front of the curtain's right */
export const JUDGE_HALL: V = [2.45, Y, -20.95];
/** the yard line before the desk (D-F), i = 0..6 */
export const YARD_LINE = (i: number): [number, number] => [-3.0 + i, -3.6 + 0.12 * Math.abs(i - 3)];
/** the seven in the street (C): a loose group of two rows in front of shop 4, left of the hanging silk; the thief (6) at the back right */
export const STREET_LINE = (i: number): [number, number] => i < 3 ? [-2.2 + 0.8 * i, 11.6] : [-2.6 + 0.8 * (i - 3), 12.3];
/** the shop's pole (yamen.ts street(): z1 − 2.1, 2.62 m up); a long blue bolt hangs from it to dry and the thief stands behind it */
export const POLE_Z = STREET.z1 - 2.1;
export const LONG_SILK = { x: 0.775, w: 1.15, top: 2.6, len: 2.45 };
/** the red roll hung by a cord from the pole, just right of the long silk; the thief behind the silk */
export const ROLL_HANG: V = [1.5, 1.25, POLE_Z - 0.02];
export const THIEF_HIDE: V = [0.65, 0, POLE_Z + 0.6];
export const THIEF_SHOP = THIEF_HIDE;
/** the seven palms row in the rear hall (M, N), i = 0..6 */
export const ROW = (i: number): [number, number] => [-2.25 + 0.62 * i, -20.25];
/** the guards in the rear hall: by the door (B), by the curtain (K), pulling the curtain (H) */
export const GUARD_DOOR: [number, number][] = [[-1.15, -19.55], [-0.4, -19.6]];
export const GUARD_CURTAIN: [number, number][] = [[2.62, -22.15], [3.25, -21.55]];
export const CLERK_CURTAIN: [number, number] = [2.72, -23.05];
export const GUARD_PULL: [number, number][] = [[CURTAIN.x0 + 0.45, CURTAIN.z1 + 0.42], [CURTAIN.x1 - 0.45, CURTAIN.z1 + 0.42]];
/** the procession: where it stops by the gate (the bell set on its trestles), the judge kneels in front */
export const GATE_STOP: V = [1.2, 0, 11.35];
export const KNEEL: V = [1.2, 0, 10.35];
/** the curtain's front panels: inner edge x when drawn open (gathered at the posts) and closed (at the slit) */
export const PANEL_OPEN = [CURTAIN.x0 + 0.22, CURTAIN.x1 - 0.22];
export const SLIT_X = BELL.x;

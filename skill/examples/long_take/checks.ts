// EXAMPLE · LONG TAKE (numbers only, no render): a ball flies down a street, the camera chases it, climbs over the place of the hit with a half turn and comes home. One take, no cuts, and it loops.
//   npm run check:flight
import "../../checkers/fake_dom";
import * as THREE from "three";
import { flight, cutsOf, mono, spiralUp, crossings, type FlightKey, type FlightShot, type P3 } from "../../kit/flight";
import { FilmCheck, setGrid } from "../../checkers/film_check";
export const END = 300, HIT = 110, STREET = 60;
/** the ball: z as a function of the frame, height as a function of z. Change the path and camera, sheets and checks follow */
const z = (F: number) => mono([[0, 0], [12, 0], [40, 18], [70, 34], [95, 50], [HIT, STREET]], F), y = (at: number) => mono([[0, 9], [20, 7], [40, 3.2], [STREET, 1.5]], at);
export const ball = (F: number): P3 => [0, y(z(F)), z(F)];
/** frames at which it tears the sheet that hangs at z = 30 */
export const RIP = crossings(z, 30, 0, HIT);
const up = spiralUp({ f0: 132, f1: 190, subject: [0, 0.5, 58], yaw0: 0, yaw1: -180, near: 6.4, far: 18 });
export const SHOTS: FlightShot[] = [
  { name: "the chase, in metres from the ball: face to face, round it, behind it, over the hit", f0: 0, rel: true, keys: [[0, [1.2, 0.9, 3.4], [0, 0.2, 0], 84],
    /* half a turn round the ball, always looking at it: one key every 30 degrees */ ...[0, 1, 2, 3, 4, 5].map((i): FlightKey => { const a = 0.34 + (i * Math.PI) / 6; return [12 + 13 * i, [3.6 * Math.sin(a), 1 + 0.06 * i, 3.6 * Math.cos(a)], [0, 0.2 - 0.04 * i, 0], 86]; }),
    [96, [0.3, 1.8, -4.6], [0, -0.1, 0], 86], [131, [up[0][1][0], up[0][1][1] - 1.5, up[0][1][2] - STREET], [0, -1, -2], 76]] },
  { name: "up, half a turn, and home", f0: 132, flows: true, keys: [...up, [226, [0, 15, 38], [0, 10.4, 2], 84], [262, [0.8, 11.2, 13], [0, 9.6, 0], 84], [288, [1.2, 9.95, 4], [0, 9.2, 0], 84], [END, [1.2, 9.9, 3.4], [0, 9.2, 0], 84]] }];
export const cam = flight(SHOTS, { end: END, anchor: ball, knocks: [{ f: HIT }] });
const set = new THREE.Group(), box = (w: number, h: number, d: number, x: number, at: number) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d)); m.position.set(x, h / 2, at); set.add(m); };
for (let i = 0; i < 8; i++) for (const s of [-1, 1]) box(5, 5 + (i % 3), 6.5, s * 8, 4 + i * 7); box(8, 6, 1, 0, STREET + 3);
const c = new FilmCheck({ frames: END, shot: cam, cuts: cutsOf(SHOTS), sweeps: [[10, END]] });
c.say("one take", cutsOf(SHOTS).length === 0, `${cutsOf(SHOTS).length} cuts`); c.say("the sheet is torn once", RIP.length === 1, `f${RIP}`);
c.camera(); c.walls(setGrid(set)); c.inFrame("the ball", 0, 130, ball); c.loop();
if (!c.done()) process.exitCode = 1;

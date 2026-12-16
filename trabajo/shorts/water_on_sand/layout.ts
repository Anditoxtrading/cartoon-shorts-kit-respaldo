// water_on_sand · LAYOUT: every number about WHERE things are and WHEN (no three.js, no browser).
// The scene and the checkers read the SAME numbers. Metres: x = to the statue's left as seen from the camera is −x,
// y = up from the sand, z = towards the camera of the hook (the sledge is dragged along +z; the tomb cliff is at −z).

export const FPS = 30, FRAMES = 1840, WIDTH = 1080, HEIGHT = 1920;
/** 1 D = 0.5 m: a standing character is ~3.3 D = 1.65 m */
export const D_SCALE = 0.5;
export const m2D = (m: number) => m / D_SCALE;

// ---------- the sledge (origin = centre of the sledge on the sand) ----------
export const SLEDGE = {
  length: 9, runnerW: 0.35, runnerH: 0.4, gauge: 2.4,          // runners at x = ±gauge/2
  beamY: 0.48, beamH: 0.25, beams: 8,                           // cross-beams on top of the runners
  deck: 0.605,                                                  // top of the cross-beams = where the statue base sits
  front: 4.5,                                                   // z of the runners' front ends (the curled tips go beyond)
  towBeamZ: 4.85,
};
/** where the sledge stands in the world (the statue moves with it in later shots) */
export const SLEDGE_AT: [number, number] = [0, 0];

// ---------- the statue (origin = centre of its base slab bottom, on the sledge deck) ----------
export const STATUE = { baseW: 2.8, baseD: 3.8, baseH: 0.35, seatTop: 2.95, top: 7.18 };
/** height of the statue's top above the sand */
export const statueTop = () => SLEDGE.deck + STATUE.top;

// ---------- dressing (world x, z) ----------
export const WET = { x: -SLEDGE.gauge / 2, z0: 5.25, z1: 7.9, w: 1.35 };    // the wet strip in front of the left runner
export const JUG_AT: [number, number] = [-0.95, 8.0];
export const TOMB_SIGN_AT: [number, number] = [-4.9, 1.2];
export const BARRELS_AT: [number, number] = [2.9, -1.2];
export const CLIFF_Z = -165, PYRAMIDS: [number, number, number][] = [[-140, -430, 95], [-235, -480, 62]];   // x, z, height

// ---------- the camera of the set still (row 1, wide variant) ----------
export type Shot = { pos: [number, number, number]; target: [number, number, number]; fov: number; roll: number };
const lerp3 = (a: number[], b: number[], t: number) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t] as [number, number, number];
/** a slow push towards the statue (it never stands still) */
export const setCam = (F: number): Shot => {
  const k = Math.min(1, Math.max(0, F / 59)), e = k * (1.2 - 0.2 * k);
  return { pos: lerp3([-1.75, 3.5, 11.5], [-1.65, 3.45, 11.0], e), target: lerp3([-0.3, 1.6, 0], [-0.28, 1.65, 0], e), fov: 87.7, roll: 0 };
};

// ---------- the cast marks of the approval still (row 2: the overseer laughs while the man pours) ----------
export const HERO_AT: [number, number] = [-0.9, 6.45];
export const OVERSEER_AT: [number, number] = [-2.55, 5.05];
export const HELPER_AT: [number, number] = [1.05, 6.6];   // between ropes 2 and 3 (x 0.5 / 1.7): his bucket clears both
export const WORKERS_AT: [number, number][] = [[-3.4, 3.8], [-2.15, 3.3]];   // the two laughers behind the overseer (row 2)
/** camera of the cast still: chest height (0.65 × 1.65 m), the hero and his jug in the lower third, the statue behind */
export const castCam = (F: number): Shot => {
  const k = Math.min(1, Math.max(0, F / 59)), e = k * (1.2 - 0.2 * k);
  return { pos: lerp3([-0.95, 1.1, 9.15], [-0.92, 1.1, 8.85], e), target: lerp3([-1.25, 1.55, 5.0], [-1.25, 1.58, 5.0], e), fov: 87.7, roll: 0 };
};

// ---------- block 2 (rows 6-10): marks after the "Entonces," cut (f802) and the sledge's glide ----------
/** after f802 the man has stepped off the track to the left, the overseer has grabbed the head of rope 0, the helper waits on the right (all outside the sledge's lane x ±1.8) */
export const HERO_SIDE_AT: [number, number] = [-2.95, 9.0];
export const OVERSEER_ROPE_AT: [number, number] = [-2.3, 9.35];
export const HELPER_SIDE_AT: [number, number] = [2.4, 8.5];   /* inside the riding camera's line (x ≈ 2.9) */
/** row 7: the overseer has walked up beside the track and watches, arms crossed, in the foreground */
export const OVERSEER7_AT: [number, number] = [-2.9, 8.0];
export const WET_SIGN_AT: [number, number] = [-3.15, 7.15];
/** how far (m, along +z) the sledge has slid: still until "empieza" (f850), "poco a poco", then like soap ("afloja" f1001), then it stops */
const SLIDE: [number, number, number][] = [[850, 0, 0], [928, 1.2, 0.024], [1001, 3.2, 0.04], [1039, 5.5, 0.045], [1126, 6.5, 0]];   // frame, metres, metres per frame
const sledgeZ0 = (F: number) => {
  if (F <= SLIDE[0][0]) return 0; if (F >= SLIDE[SLIDE.length - 1][0]) return SLIDE[SLIDE.length - 1][1];
  let i = 0; while (F > SLIDE[i + 1][0]) i++;
  const [f0, p0, v0] = SLIDE[i], [f1, p1, v1] = SLIDE[i + 1], h = f1 - f0, t = (F - f0) / h, t2 = t * t, t3 = t2 * t;
  return (2 * t3 - 3 * t2 + 1) * p0 + (t3 - 2 * t2 + t) * h * v0 + (-2 * t3 + 3 * t2) * p1 + (t3 - t2) * h * v1;
};

// ---------- place D: the CUTAWAY of the sand (rows 12-15, f1150-1488), built at the world origin while the desert is hidden ----------
// A slice of grains seen from the side (front face at z = 0), a sledge runner on top. Dry (rows 12-13): the runner tugs and plows a
// wall of grains in front of it. Wet (rows 14-15, after the cut at f1301): drops, water bridges, a flat road; the runner glides on top.
export const CUT = { f0: 1150, wet: 1301, f1: 1489 };
export const GRAIN_R = 0.05;                                   // grain radius (m), stylised: 1/6 of the runner's height
export const GRAIN_DY = 1.633 * GRAIN_R;                       // layer spacing of a close packing
export const CUT_TOP = GRAIN_R + 5 * GRAIN_DY;                 // centre height of the top (6th) layer
/** the five tugs of row 13 ("frena cada tirón"): each pulls the runner 12 cm in 6 f, the wall pushes it back 1.8 cm */
export const TUGS = [1222, 1240, 1257, 1273, 1288];
export const RUNNER_X0 = { dry: -0.55, wet: -1.25 };
const ss01 = (t: number) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t));
/** x (m) of the runner's nose in the cutaway */
export const runnerFront = (F: number) => {
  if (F >= CUT.wet) { const u = Math.min(1, Math.max(0, (F - 1400) / 85)); return RUNNER_X0.wet + (2.4 * (u < 0.25 ? 2 * u * u : u - 0.125)) / 0.875; }
  let x = RUNNER_X0.dry; for (const t of TUGS) x += 0.12 * ss01((F - t) / 6) - 0.018 * ss01((F - t - 6) / 3);
  return x; };
/** the same, smoothed over ±6 f (the camera follows the runner without its jolts) */
export const runnerFrontSmooth = (F: number) => { let s = 0, n = 0;
  for (let d = -6; d <= 6; d++) { const G = F + d; if ((G >= CUT.wet) !== (F >= CUT.wet)) continue; s += runnerFront(G); n++; } return s / n; };

// ---------- block 4 (rows 16-19, f1489-1839) ----------
// row 16 (noon, the sledge where it stopped, z 6.5): the helper dumps his whole bucket in front of the RIGHT runner → mud; "se hunde" the
// sledge sinks 13 cm and the men fall back in a chain. Row 17: the man pours gently again, the sledge frees and creeps forward.
// Rows 18-19 (golden, place E): the statue crosses the city gate at a jog; the overseer is left behind in the dry sand. f1800-1839: the loop.
export const B4 = { f0: 1489, dump: 1551, sink: 1590, fall: 1604, getUp: 1622, pour: 1630, free: 1648, E: 1664, loop: 1819, end: 1840 };
export const GATE_Z = 40;
/** in place E everything walks at one jog: a stride of 0.9 D every STEP_F (10.6) frames */
export const E_STRIDE = 0.9, E_V = (E_STRIDE * D_SCALE) / 10.6;
/** sledge z in place E: the statue's centre passes the gate at f1700 */
export const EZ = (F: number) => GATE_Z + E_V * (F - 1700);
export const sledgeZ = (F: number) => {
  if (F >= B4.E && F < B4.loop) return EZ(F);
  if (F >= B4.free && F < B4.E) return 6.5 + 0.45 * Math.min(1, Math.max(0, (F - B4.free) / 15)) ** 2;
  return sledgeZ0(F); };
/** how far the sledge has sunk into the mud (m, ≤ 0) and its pitch (front down) */
export const sledgeSink = (F: number) => {
  if (F < B4.sink || F >= B4.E) return 0;
  const t = (F - B4.sink) / 9, down = -0.13 * (t >= 1 ? 1 + 0.08 * Math.exp(-(F - B4.sink - 9) / 4) * Math.sin((F - B4.sink - 9) * 0.9) : t * t * (3 - 2 * t));
  return F >= B4.free ? down * (1 - Math.min(1, (F - B4.free) / 12)) : down; };
/** the mud patch (world x, z, size), in front of the right runner */
export const MUD = { x: 1.2, z: 11.85, w: 1.5, l: 1.8 };

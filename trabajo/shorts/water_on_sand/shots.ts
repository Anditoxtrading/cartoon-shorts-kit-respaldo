// water_on_sand · THE CAMERA of the film: a pure function camera = f(frame) (the scene and checks.ts read the same thing).
// Each shot is a list of keys (absolute frames). Between keys: cubic Hermite in time, so the camera is ALREADY MOVING on the
// first frame of every shot (start speed = first segment's speed) and eases out only into its last key.
// Block 1 = rows 1-5 (f0-594, place A, dawn). Later blocks are added below the same way.
import { sledgeZ, runnerFrontSmooth, RUNNER_X0, CUT, B4, type Shot } from "./layout";

type V = [number, number, number];
type Key = { f: number; pos: V; target: V; fov?: number };
type ShotDef = { name: string; f0: number; keys: Key[]; hour: "dawn" | "noon" | "golden"; /** frames of cross-fade from the previous shot (0 = hard cut) */ xfade?: number; /** the camera rides with the sliding sledge (z + sledgeZ) */ ride?: boolean; /** "D" = the cutaway of the sand */ place?: "D"; /** x offset added to pos and target (follows the runner in the cutaway) */ dx?: (F: number) => number };

const SHOTS: ShotDef[] = [
  // ---- row 1 · hook: the man pours (medium), push towards the jug
  { name: "1a hero+jug", f0: 0, hour: "dawn", keys: [
    { f: 0, pos: [-0.5, 1.15, 8.75], target: [-1.0, 1.15, 6.45] },
    { f: 27, pos: [-0.68, 1.05, 8.1], target: [-1.15, 0.98, 6.45] } ] },
  // cut on "la arena": macro of the stream on the sand (100°) → reveal pull-back to the statue (×0.2 in 24 f, ease-out)
  { name: "1b stream→wide", f0: 28, hour: "dawn", keys: [
    { f: 28, pos: [-1.12, 0.3, 7.28], target: [-1.55, 0.17, 6.5], fov: 100 },
    { f: 44, pos: [-1.17, 0.32, 7.08], target: [-1.55, 0.2, 6.5], fov: 100 },
    { f: 68, pos: [-0.62, 2.35, 11.15], target: [-0.6, 2.3, 2.0], fov: 87.7 },
    { f: 85, pos: [-0.58, 2.42, 11.45], target: [-0.55, 2.35, 2.0], fov: 87.7 } ] },
  // ---- row 2 · cut on "El capataz": the overseer laughs (medium), slow push
  { name: "2a overseer", f0: 86, hour: "dawn", keys: [
    { f: 86, pos: [-1.72, 1.15, 7.1], target: [-2.5, 1.3, 5.05] },
    { f: 148, pos: [-1.88, 1.12, 6.62], target: [-2.5, 1.32, 5.05] } ] },
  // cut on "pero el hombre": the whole crew, pushing in to the jug ("sigue vertiendo")
  { name: "2b crew→jug", f0: 149, hour: "dawn", keys: [
    { f: 149, pos: [-0.8, 1.15, 9.6], target: [-0.8, 1.4, 5.0] },
    { f: 172, pos: [-0.9, 1.08, 8.8], target: [-1.05, 1.15, 5.6] },
    { f: 197, pos: [-1.0, 1.05, 8.0], target: [-1.3, 0.95, 6.45], fov: 90 } ] },
  // ---- row 3 · cut on "Verás,": low angle on the statue between the ropes → crane up to a high view of the rope teams (not straight down: card heads seen from above read as discs) → turn to the tomb cliff
  { name: "3 crane", f0: 198, hour: "dawn", keys: [
    { f: 198, pos: [0.05, 0.5, 7.0], target: [0.1, 4.3, -0.2] },
    { f: 236, pos: [1.6, 4.7, 10.6], target: [0.4, 0.6, 8.6] },
    { f: 270, pos: [2.6, 6.2, 18.8], target: [0.0, 0.3, 11.8] },
    { f: 305, pos: [2.5, 6.3, 19.2], target: [0.0, 0.3, 12.0] },
    { f: 348, pos: [1.6, 5.0, 16.0], target: [0.0, 3.0, -40] },
    { f: 403, pos: [1.15, 4.25, 14.2], target: [0.0, 3.0, -40] } ] },
  // ---- row 4 · cut on "la arena seca": macro of the right runner, the wall of sand grows in front of it (100°), slow push
  { name: "4 runner wall", f0: 404, hour: "dawn", keys: [
    { f: 404, pos: [2.75, 0.62, 6.05], target: [1.2, 0.12, 5.15], fov: 100 },
    { f: 490, pos: [2.38, 0.5, 5.72], target: [1.2, 0.12, 5.15], fov: 100 } ] },
  // ---- row 5 · cut on "Las cuerdas": along the taut rope → the straining faces → pull back to a near-still wide
  { name: "5 rope→faces→wide", f0: 491, hour: "dawn", keys: [
    { f: 491, pos: [0.88, 0.86, 8.9], target: [0.6, 0.72, 10.4] },
    { f: 530, pos: [0.98, 1.15, 9.3], target: [0.85, 1.05, 11.6] },
    { f: 562, pos: [0.62, 2.35, 7.45], target: [0.4, 0.9, 12.0] },
    { f: 594, pos: [0.6, 2.38, 7.36], target: [0.4, 0.9, 12.0] } ] },
  // ---- row 6 · 6 f CROSS-FADE on "sonríe" (time and light jump to noon): the overseer grins and taunts (push), then the camera arcs round to the man pouring, in profile
  { name: "6 overseer→hero", f0: 607, xfade: 6, hour: "noon", keys: [
    { f: 607, pos: [-1.9, 1.15, 6.75], target: [-2.55, 1.45, 5.05] },
    { f: 652, pos: [-2.0, 1.12, 6.35], target: [-2.55, 1.48, 5.05] },
    { f: 705, pos: [-2.05, 1.08, 7.85], target: [-0.95, 0.95, 6.75] } ] },
  // ---- row 7 · cut on "hombre": over the overseer's shoulder (arms crossed) → tracking beside the man as he walks pouring → jug macro on "jarra"
  { name: "7 shoulder→track→jug", f0: 710, hour: "noon", keys: [
    { f: 710, pos: [-3.9, 1.4, 9.9], target: [-0.9, 1.0, 7.0] },
    { f: 740, pos: [-3.25, 1.3, 9.65], target: [-0.9, 0.95, 7.1] },
    { f: 774, pos: [-2.0, 0.95, 8.95], target: [-0.95, 0.85, 7.5] },
    { f: 801, pos: [-1.75, 0.85, 8.45], target: [-1.3, 0.72, 7.75], fov: 95 } ] },
  // ---- row 8 · cut on "Entonces,": low side track of the sledge (it starts to slide on "empieza") → whip pan to the gliding runner → …
  { name: "8a side track→runner", f0: 802, hour: "noon", keys: [
    { f: 802, pos: [4.6, 0.75, 1.2], target: [0.9, 1.6, 0.2] },
    { f: 848, pos: [4.5, 0.72, 1.7], target: [0.9, 1.5, 0.5] },
    { f: 858, pos: [3.0, 0.42, 6.4], target: [1.3, 0.2, 5.0], fov: 98 },
    { f: 898, pos: [2.9, 0.42, 6.75], target: [1.25, 0.2, 5.15], fov: 98 } ], ride: true },
  // … cut on "hombres": the men jog towards a camera that backs away in front of them ("hasta trotan")
  { name: "8b men jog", f0: 899, hour: "noon", keys: [
    { f: 899, pos: [0.9, 1.2, 18.0], target: [0.0, 1.0, 10.5] },
    { f: 943, pos: [0.95, 1.25, 19.2], target: [0.0, 1.0, 11.5] } ] },
  // ---- rows 9-10 · cut on "capataz": his laughing hands on the rope (macro) → the rope goes slack, he falls → pull back: the statue slides past him
  //      → the crowd leans in, silence → push to the man, close-up (he barely smiles)
  { name: "9-10 hands→fall→crowd→hero", f0: 944, hour: "noon", keys: [
    { f: 944, pos: [-1.75, 0.95, 7.85], target: [-2.05, 0.9, 9.0], fov: 92 },
    { f: 1000, pos: [-1.8, 1.0, 7.65], target: [-2.1, 0.95, 9.0], fov: 92 },
    { f: 1012, pos: [-1.85, 1.05, 7.45], target: [-2.2, 0.55, 9.5], fov: 92 },
    { f: 1024, pos: [-3.6, 1.5, 8.0], target: [-2.0, 0.8, 9.2] },   /* around the man, not past his head */
    { f: 1036, pos: [-6.2, 1.9, 11.5], target: [-1.75, 1.1, 7.9] },
    { f: 1068, pos: [-6.0, 2.2, 10.5], target: [0.0, 1.1, 13.5] },
    { f: 1100, pos: [-4.3, 1.7, 9.15], target: [-2.95, 1.35, 9.05] },
    { f: 1114, pos: [-3.25, 1.55, 8.1], target: [-2.95, 1.4, 9.05] },
    { f: 1131, pos: [-2.1, 1.45, 8.3], target: [-2.95, 1.42, 9.05] },
  // ---- row 11 · no cut ("¿Pero por qué?": cutting to the same close-up would be a jump cut): he raises his brows and tips the jug,
  //      the camera sinks along the stream to the sand (macro), and cross-fades into the grains
    { f: 1140, pos: [-1.98, 1.4, 8.36], target: [-2.94, 1.34, 9.05] },
    { f: 1156, pos: [-2.42, 0.34, 8.62], target: [-2.75, 0.12, 9.25], fov: 100 } ] },
  // ---- place D, rows 12-13 · cross-fade on "Bueno,": macro of loose dry grains hopping → pull back to the runner (side cross-section);
  //      the runner tugs and plows a wall ("muro": high three-quarter view), back to the side for "frena cada tirón". The camera follows the runner, smoothed.
  { name: "12-13 grains→wall", f0: CUT.f0, xfade: 6, hour: "noon", place: "D", dx: (F) => runnerFrontSmooth(F) - RUNNER_X0.dry, keys: [
    { f: 1150, pos: [0.64, 0.6, 0.4], target: [0.62, 0.44, -0.12], fov: 98 },
    { f: 1188, pos: [0.56, 0.64, 0.5], target: [0.55, 0.45, -0.12], fov: 98 },
    { f: 1214, pos: [0.05, 0.75, 1.55], target: [0.0, 0.5, -0.2] },
    { f: 1250, pos: [0.08, 0.72, 1.4], target: [0.0, 0.5, -0.2] },
    { f: 1264, pos: [0.3, 1.2, 1.05], target: [-0.1, 0.5, -0.25] },
    { f: 1280, pos: [0.2, 1.1, 1.05], target: [-0.12, 0.5, -0.25] },
    { f: 1300, pos: [0.08, 0.72, 1.3], target: [0.0, 0.5, -0.2] } ] },
  // ---- rows 14-15 · cut on "Pero": macro of the surface, drops fall in, water bridges glue the grains ("pega") → high view of the flat road
  //      ("camino firme y liso") → swing down to the side: the runner glides on top, the pull arrow halves on "mitad"
  { name: "14-15 water→road→glide", f0: CUT.wet, hour: "noon", place: "D", dx: (F) => runnerFrontSmooth(F) - RUNNER_X0.wet, keys: [
    { f: 1301, pos: [0.96, 0.67, 0.42], target: [0.86, 0.47, -0.2], fov: 98 },
    { f: 1342, pos: [0.9, 0.7, 0.38], target: [0.82, 0.47, -0.26], fov: 98 },
    { f: 1374, pos: [0.75, 1.55, 0.4], target: [0.7, 0.45, -0.75] },
    { f: 1394, pos: [0.6, 1.6, 0.45], target: [0.55, 0.45, -0.75] },
    { f: 1410, pos: [-0.65, 0.76, 1.5], target: [-0.7, 0.5, -0.2] },
    { f: 1488, pos: [-0.65, 0.72, 1.35], target: [-0.7, 0.5, -0.2] } ] },
  // ---- rows 16-17 · cut on "Demasiada": the eager helper walks up with his bucket (medium) → whip on "vacía" to the mud (macro by the right runner)
  //      → pull back to the wide: the sledge sinks, the men fall in a chain, the overseer laughs → push in to the man pouring gently; the sledge frees
  { name: "16-17 bucket→mud→sink→pour", f0: B4.f0, hour: "noon", keys: [
    { f: 1489, pos: [1.75, 1.12, 12.35], target: [1.15, 1.0, 14.0] },
    { f: 1520, pos: [1.85, 1.15, 12.1], target: [1.15, 0.95, 13.6] },
    { f: 1548, pos: [2.05, 1.25, 11.8], target: [1.15, 0.8, 12.9] },
    { f: 1556, pos: [2.2, 0.78, 12.9], target: [1.15, 0.0, 11.85], fov: 98 },
    { f: 1563, pos: [2.12, 0.8, 12.8], target: [1.15, 0.0, 11.8], fov: 98 },
    { f: 1588, pos: [1.98, 0.62, 12.95], target: [1.1, 0.2, 11.7], fov: 96 },   /* stay on the runner: "se hunde" is SEEN in the mud */
    { f: 1599, pos: [1.9, 0.66, 13.05], target: [1.1, 0.18, 11.7], fov: 96 },
    { f: 1607, pos: [-0.4, 3.4, 17.6], target: [0.2, 0.5, 13.4] },   /* over the men's heads, not through them */
    { f: 1617, pos: [-5.5, 3.6, 23.5], target: [0.0, 0.6, 14.6] },   /* the wide: the chain of falls (1604-1625) */
    { f: 1627, pos: [-5.2, 3.4, 22.8], target: [-0.1, 0.6, 14.4] },
    { f: 1648, pos: [-1.75, 1.05, 14.55], target: [-1.05, 0.85, 13.25], fov: 92 },
    { f: 1669, pos: [-1.82, 1.0, 14.7], target: [-1.05, 0.82, 13.25], fov: 92 } ] },
  // ---- rows 18-19 · cross-fade on "La estatua" into place E (golden): the camera RIDES with the sledge (keys relative to it).
  //      low wide from inside the city: the statue crosses the gate, the men jog towards us → the cheering crowd → the statue's face
  //      → over its head and back out under the lintel: the overseer left behind in the dry sand, dragging his rope in a cloud of dust
  { name: "18-19 gate→crowd→face→overseer", f0: B4.E, xfade: 6, hour: "golden", ride: true, keys: [
    { f: 1664, pos: [7.2, 0.7, 18.5], target: [0, 4.5, 1.5] },
    { f: 1690, pos: [6.0, 2.6, 15.5], target: [0, 5.2, 0.5] },
    { f: 1704, pos: [3.6, 2.9, 8.2], target: [4.0, 1.4, 5.0] },   /* round the front of the rope-3 men */
    { f: 1716, pos: [1.6, 1.45, 9.0], target: [5.0, 0.75, 6.4] },
    { f: 1736, pos: [1.6, 6.3, 3.6], target: [0, 6.4, 0.6], fov: 90 },
    { f: 1750, pos: [1.9, 8.9, 0.5], target: [0, 5.0, -10] },
    { f: 1760, pos: [1.8, 5.6, -5.5], target: [-1.3, 1.0, -14.2] },   /* clear of the statue's back */
    { f: 1772, pos: [1.2, 1.2, -13.2], target: [-1.75, 0.5, -15.0] },   /* the overseer CLOSE and from his side: the rope trails behind him */
    { f: 1818, pos: [1.05, 1.1, -13.6], target: [-1.8, 0.5, -15.35] } ] },
  // ---- the loop · cut at f1800 back to the opening: the last 40 frames ARE frames −40…−1 of the film (contentFrame), the camera on the
  //      line of shot 1a extended backwards, so f1839 flows into f0
  { name: "loop → f0", f0: B4.loop, hour: "dawn", keys: [
    { f: 1800, pos: [-0.233, 1.298, 9.713], target: [-0.778, 1.402, 6.45] },
    { f: 1840, pos: [-0.5, 1.15, 8.75], target: [-1.0, 1.15, 6.45] },
    { f: 1867, pos: [-0.68, 1.05, 8.1], target: [-1.15, 0.98, 6.45] } ] },
];
/** the frame the WORLD shows (actors, sledge, ropes): the loop's last 40 frames replay frames −40…−1, which lead into f0 */
export const contentFrame = (F: number) => (F >= B4.loop ? F - B4.end : F);

/** the frames where a shot starts (hard cut or the start of a cross-fade): the camera may jump between F-1 and F */
export const CUTS = SHOTS.slice(1).map((s) => s.f0);
export const shotIndexAt = (F: number) => { let i = 0; SHOTS.forEach((x, j) => { if (F >= x.f0) i = j; }); return i; };
export const shotAt = (F: number) => SHOTS[shotIndexAt(F)];
/** during a cross-fade: the outgoing shot (index) and how much of it still shows (1 → 0); null otherwise */
export const xfadeAt = (F: number): { prev: number; k: number } | null => { const i = shotIndexAt(F), s = SHOTS[i], n = s.xfade ?? 0;
  return n > 0 && F < s.f0 + n ? { prev: i - 1, k: 1 - (F - s.f0 + 0.5) / n } : null; };
export const SHOT_LIST = SHOTS.map((s) => ({ name: s.name, f0: s.f0 }));

const herm = (p0: number, p1: number, m0: number, m1: number, t: number, h: number) => {
  const t2 = t * t, t3 = t2 * t; return (2 * t3 - 3 * t2 + 1) * p0 + (t3 - 2 * t2 + t) * h * m0 + (-2 * t3 + 3 * t2) * p1 + (t3 - t2) * h * m1; };
/** value of one channel at frame F through keys (time-Hermite; first key moving, last key eased to 25 % speed) */
const channel = (keys: Key[], get: (k: Key) => number, F: number) => {
  if (keys.length === 1 || F <= keys[0].f) return get(keys[0]);
  const n = keys.length - 1; if (F >= keys[n].f) return get(keys[n]);
  const slope = (i: number) => { // speed at key i (units per frame)
    if (i === 0) return (get(keys[1]) - get(keys[0])) / (keys[1].f - keys[0].f);
    if (i === n) return 0.25 * (get(keys[n]) - get(keys[n - 1])) / (keys[n].f - keys[n - 1].f);
    return (get(keys[i + 1]) - get(keys[i - 1])) / (keys[i + 1].f - keys[i - 1].f); };
  let i = 0; while (F > keys[i + 1].f) i++;
  const h = keys[i + 1].f - keys[i].f; return herm(get(keys[i]), get(keys[i + 1]), slope(i), slope(i + 1), (F - keys[i].f) / h, h);
};

export const filmCam = (F: number, index?: number): Shot => {
  const s = index === undefined ? shotAt(F) : SHOTS[index], k = s.keys;
  const pos = [0, 1, 2].map((j) => channel(k, (q) => q.pos[j], F)) as V, target = [0, 1, 2].map((j) => channel(k, (q) => q.target[j], F)) as V;
  if (s.ride) { const dz = sledgeZ(F); pos[2] += dz; target[2] += dz; }
  if (s.dx) { const d = s.dx(F); pos[0] += d; target[0] += d; }
  return { pos, target, fov: channel(k, (q) => q.fov ?? 87.7, F), roll: 0 };
};
export const placeAt = (F: number, index?: number) => (index === undefined ? shotAt(F) : SHOTS[index]).place;
export const hourAt = (F: number, index?: number) => (index === undefined ? shotAt(F) : SHOTS[index]).hour;

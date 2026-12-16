// water_on_sand · THE ROPE CREW (pure: no three.js scene). Metres, world space.
// What the twelve pullers DO, frame by frame (their mode), and the rope's shape rules. The poses are built in acting.ts and the
// tow ropes are drawn EVERY FRAME through the hands of whoever holds them (acting.ts ropePoints), so hands are on the rope by construction.
import { SLEDGE, sledgeZ, sledgeSink, B4 } from "./layout";
import { smooth, clamp } from "../../kit/character/motion";

export type P = [number, number, number];
/** x of each tow rope where it leaves the tow beam (beam ends at ±1.8): rope 0 outside the hero's jug (jug reaches x −1.56) */
export const ROPE_X0 = [-1.7, -0.5, 0.5, 1.7];
export const ROPE_R = 0.045;
/** where rope k leaves the tow beam at frame F (the beam slides with the sledge) */
export const beamPoint = (k: number, F: number): P => [ROPE_X0[k], 0.62 + sledgeSink(F), SLEDGE.towBeamZ + 0.15 + sledgeZ(F)];
/** rows 16-17: the crew's formation stands where the sledge stopped (6.5 m on); 0 before */
export const crewDZ = (F: number) => (F >= B4.f0 && F < B4.E ? 6.5 : 0);
/** the taut rope fans out slowly: x at depth z (measured from the beam's rest position) */
export const ropeX = (k: number, z: number) => ROPE_X0[k] * (1 + 0.035 * Math.max(0, z - SLEDGE.towBeamZ));

/** the men take the ropes at the "Verás," cut (row 3); before that the ropes lie on the sand */
export const PULL_F0 = 198;
export const pulling = (F: number) => F >= PULL_F0;

/** three men per rope: ropes 1 and 2 (the inner ones) staggered in z so the inner men never touch. side = which side of the rope the body stands. */
export type Puller = { k: number; i: number; z: number; side: 1 | -1; seed: number };
export const PULLERS: Puller[] = [0, 1, 2, 3].flatMap((k) => [0, 1, 2].map((i) => ({
  k, i, z: 10.4 + 1.45 * i + (k === 2 ? 0.72 : k === 1 ? 0 : 0.36), side: (k < 2 ? -1 : 1) as 1 | -1, seed: k * 3 + i })));
/** body offset from the rope (m) */
export const SIDE_OFF = 0.27;

// ---- the story of the crew (frames from words_es.json) ----
/** "Entonces," (f802) they heave again; "deslizarse" (f865) the rope goes slack and they stumble back; "trotan" (f905…) they turn and jog */
export const STUMBLE_F = 865, JOG_F = 905, JOG_STEPS = 12;
/** the chain of trips on the soap slide (row 9): three front men fall on their bottoms, +3 f after one another */
export const TRIPS: Record<string, number> = { "10": 1012, "20": 1015, "00": 1018 };
export type Mode = "none" | "tug" | "stumble" | "jog" | "sit" | "fall" | "jogE";
/** row 16: the eight front men fall back on their bottoms in a chain (+3 f) when the sledge sinks; they get up again +2 f apart */
export const fall4 = (p: Puller) => p.i < 2 ? { t: B4.fall + 3 * (p.k * 2 + p.i), up: B4.getUp + 2 * (p.k * 2 + p.i) } : null;
export const modeOf = (F: number, p: Puller): Mode => {
  if (F < PULL_F0) return "none";
  if (F >= B4.E) return "jogE";
  if (F >= B4.f0) { const fl = fall4(p); return fl && F >= fl.t && F < fl.up + 10 ? "fall" : "tug"; }
  const trip = TRIPS[`${p.k}${p.i}`]; if (trip !== undefined && F >= trip) return "sit";
  return F < STUMBLE_F ? "tug" : F < JOG_F ? "stumble" : "jog";
};

/** the heave: every man pulls on a beat (period 34 f), the inner ropes half a beat later; 0 = resting back, 1 = full heave */
export const heave = (F: number, p: Puller) => {
  if (F >= B4.f0 && F < B4.E) {   /* rows 16-17: heave on the beat; one big yank as it sinks; nothing while they are down */
    if (F >= B4.sink && F < B4.sink + 6) return smooth((F - B4.sink) / 3);
    if (F >= B4.sink && F < B4.getUp + 24) return 0;
    const ph = ((F - B4.f0 + (p.k % 2) * 17 + p.i * 3) % 34) / 34; return ph < 0.15 ? smooth(ph / 0.15) : ph < 0.5 ? 1 : 1 - smooth((ph - 0.5) / 0.3); }
  if (!pulling(F) || F >= STUMBLE_F) return 0;
  if (F >= 595 && F < 802) return 0;                         // rows 6-7: time has passed, they rest on the ropes
  const ph = ((F - PULL_F0 + (p.k % 2) * 17 + p.i * 3) % 34) / 34;
  const strong = F >= 404 ? 1 : 0.45;                       // row 3: a small stir; rows 4-5 and "Entonces": real strain
  const tired = F >= 562 && F < 595 ? 1 - 0.75 * smooth((F - 562) / 18) : 1;   // "nada se mueve": they give up
  return strong * tired * (ph < 0.15 ? smooth(ph / 0.15) : ph < 0.5 ? 1 : 1 - smooth((ph - 0.5) / 0.3));
};
/** how much the hands drop when they are spent (rows 5 end - 7) */
export const spent = (F: number) => (F >= 562 && F < 802 ? smooth((F - 562) / 18) * (F >= 790 ? 1 - smooth((F - 790) / 10) : 1) : 0);

/** sag factor of a rope span (sag = factor × span²): taut while they heave, slack when the sledge catches up */
export const sagK = (F: number) => {
  if (F >= B4.E) return 0.008;
  if (F >= B4.f0) return F >= B4.free ? 0.012 : 0.004;
  if (F < STUMBLE_F) return 0.004;
  if (F < JOG_F) return 0.03;           // the sledge moved: the rope goes limp, they stumble
  if (F < 1001) return 0.008;           // jogging: half taut
  return 0.06;                          // soap slide: the sledge runs onto its own ropes
};

/** height (m) of the little wall of dry sand piled in front of each runner (row 4): it grows one step per heave from "amontona" (f424);
 *  when the sledge starts to glide ("empieza", f850) the runners flatten it */
export const WALL_F0 = 424;
export const wallHeight = (F: number) => {
  if (F >= 850) return 0.42 * (1 - smooth((F - 850) / 14)) + 0.001;
  if (F < PULL_F0) return 0.12;
  if (F < WALL_F0) return 0.12 + 0.03 * clamp((F - PULL_F0) / 120);
  const beats = (F - WALL_F0) / 17, n = Math.floor(beats), q = smooth(clamp((beats - n) / 0.35));
  return Math.min(0.42, 0.15 + 0.06 * (n + q));
};

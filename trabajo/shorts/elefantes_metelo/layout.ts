// Los elefantes de Metelo · LAYOUT: every place and mark as numbers (the scene and the checks read the same ones). Metres, y up.
// One continuous world for the beach and the strait:
//   BEACH (x ≈ 0)   the Sicilian embarkation beach. The waterline runs along x at z = 0; the sea (the strait) is z > 0; Italy is the
//                   far coast at z ≈ +3000; the Roman camp and the elephants' corral are inland (z < 0); dunes and scrub behind.
//   STRAIT          the same sea, mid-way (z ≈ 1500): the rafts towed in a line.
// Far apart, each shown alone:
//   MARKET (x ≈ 4000)   a Sicilian hill-town street of jar stalls.
export const N = 1856;
export const FPS = 30;
export const D_SCALE = 0.5; // 1 D (head width) = 0.5 m
export const THUMB = 7000;

export const sat = (v: number) => Math.max(0, Math.min(1, v));
export const sm = (a: number, b: number, x: number) => { const k = sat((x - a) / (b - a)); return k * k * (3 - 2 * k); };
export const lerp = (a: number, b: number, k: number) => a + (b - a) * k;

/** the sea surface */
export const SEA = { y: 0 };
/** the far coast of Italy (blue mountains across the strait) and the Sicilian hills behind the beach */
export const ITALY = { z: 3000 };

/** a dolium (big storage jar), lidded: height, widest radius, mouth radius */
export const JAR = { h: 1.1, r: 0.46, mouth: 0.17, neck: 0.95 };
/** the raft: COLS × ROWS jars upright, PITCH apart, beams at the necks, planks on top; the earth layer and the corral fence.
 *  Origin = centre of the raft at the waterline. The jars float with DRAFT of their height under water. */
export const RAFT = { cols: 4, rows: 6, pitch: 1.04, draft: 0.42, plank: 0.07, earth: 0.12, fence: 0.9 };
export const RAFT_W = RAFT.cols * RAFT.pitch + 0.3; // across (x local)
export const RAFT_L = RAFT.rows * RAFT.pitch + 0.3; // along (z local)
/** deck top (planks) above the waterline, and the floor on the earth (where feet stand) */
export const DECK = JAR.h * (1 - RAFT.draft) + RAFT.plank;
export const RAFT_FLOOR = DECK + RAFT.earth;

/** the elephant (North African forest elephant, small): shoulder height and body length, metres */
export const ELE = { h: 2.5, len: 3.2 };

/** the beach: the ground rises inland (z < 0) and falls under the sea (z > 0) */
export function groundY(x: number, z: number): number {
  if (z > 0) return -Math.min(5.5, z * 0.09 + z * z * 0.0006);
  const inland = -z;
  const base = Math.min(1.6, inland * 0.075) + Math.max(0, inland - 22) * 0.04;
  const dune = inland > 34 ? (1.8 * Math.sin(x * 0.06 + 0.7) * Math.cos(z * 0.05) + 1.6) * Math.min(1, (inland - 34) / 20) : 0;
  return base + Math.max(0, dune) + 0.04 * Math.sin(x * 0.9) * Math.cos(z * 0.7);
}
export const floorY = groundY;

/** marks on the beach */
export const HOOK_RAFT = { x: 0.0, z: 3.4, yaw: 0.25 };      // the hook: the raft-corral afloat in the shallows, the elephant eating on it
export const CORRAL = { x: -15, z: -8.5, w: 12, d: 8 };       // the elephants' corral on the sand (log fence, heaps of branches)
export const CAMP = { x: 4, z: -46 };                         // the Roman camp: leather tents in rows, standards, a palisade
export const BOAT = { x: 11, z: 1.2 };                        // the little fishing boat (rows 4-5)

/** the market street (row 6): a lane climbing along +z, stalls on both sides */
export const MARKET = { x: 4000, z: 0, w: 7.5, len: 46, slope: 0.07 };
export const marketY = (z: number) => Math.max(0, z - MARKET.z) * MARKET.slope;

/** the line of rafts mid-strait (row 17): the first raft and the step between rafts */
export const CROSS = { x: -40, z: 1400, dx: 9, dz: 26, n: 8 };

/** the film's other marks (rows 7-15 on the beach in the afternoon) */
export const BUILD = { x: 7.5, z: -4.0 };                     // row 7: the jars set out in rows on the sand, the stays and the beams
export const SHORE = { x: -9.0, z: 4.8, yaw: Math.PI };             // rows 8-15: the bare raft afloat at the water's edge, then the floating corral
export const BETS = { x: 10.0, z: -9.0 };                     // row 11: the betting crowd round the drum
/** Panormo (row 3): a dry stubble plain with olives, far from everything */
export const FIELD = { x: -4000, z: 0 };
/** the section under water (row 16): a raft alone mid-strait at sunset */
export const SECT = { x: -1200, z: 1500 };
/** Italy (row 20): the landing is shot on the same beach set (the same sand, light and framing as f0: the loop) */
export const LAND = { rafts: [[9.5, 6.4, 0.2], [17.5, 7.2, -0.1]] as [number, number, number][] };

/** row 9: where the elephant stops after bolting up the beach dragging the rope team (outside the corral's seaward corner) */
export const ELE_STOP = { x: -6.5, z: -9.5 };
/** the shore raft's ramp: from the sand up to its gate (the raft lies with its gate to the beach) */
export const RAMP = { x: SHORE.x, zFoot: -0.7, zTop: SHORE.z - RAFT_L / 2 + 0.05, w: 1.7 };
/** the Panormo ground (lugares.ts field(): the same swell) */
export const fieldY = (x: number, z: number) => { const lx = x - FIELD.x, lz = z - FIELD.z; return 0.35 * Math.sin(lx * 0.05) * Math.cos(lz * 0.04) + Math.max(0, -lz - 40) * 0.05; };

// La lluvia que nadie le pagó · TRACKS: every state of the world as a pure function of the frame (weather, water, flood,
// the bridge, the tower that grows, the cloud bank, the sun that crosses in the time-lapse). Frames come from words_es.json.
import { N, DAM } from "./layout";
export { N };
export const sat = (v: number) => Math.max(0, Math.min(1, v));
export const on = (f: number, a: number, b: number) => { const k = sat((f - a) / (b - a)); return k * k * (3 - 2 * k); };
export const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
/** Hermite through keys [f, ...values]; a key is not overshot (monotone slopes, rule 21) */
export function path(f: number, keys: number[][]) {
  let i = 0; while (i < keys.length - 2 && keys[i + 1][0] < f) i++;
  const b = keys[i], c = keys[i + 1], a = keys[Math.max(i - 1, 0)], d = keys[Math.min(i + 2, keys.length - 1)];
  const w = c[0] - b[0], t = sat((f - b[0]) / w);
  return b.slice(1).map((u, j) => { j++;
    let l = (c[j] - a[j]) / Math.max(1e-6, c[0] - a[0]), r = (d[j] - b[j]) / Math.max(1e-6, d[0] - b[0]);
    if ((b[j] - a[j]) * (c[j] - b[j]) <= 0 && i) l = 0;
    if ((c[j] - b[j]) * (d[j] - c[j]) <= 0 && i + 2 < keys.length) r = 0;
    const lim = 3 * Math.abs(c[j] - b[j]) / Math.max(1e-6, w); l = Math.max(-lim, Math.min(lim, l)); r = Math.max(-lim, Math.min(lim, r));
    return lerp(u, c[j], t * t * (3 - 2 * t)) + w * t * (1 - t) * ((1 - t) * l - t * r); });
}

/** the shots: [first frame, name, how it starts] (cut = hard cut, fade = 6 f fade from a still of the outgoing frame) */
export const SHOTS: [number, string, "cut" | "fade" | "start"][] = [
  [0, "A torre", "start"], [230, "B sala", "cut"], [380, "C loma recuerdo", "fade"], [816, "G gotas y paraguas", "cut"], [853, "G2 brazos en alto y riada", "cut"], [983, "H torre bajo la lluvia", "cut"],
  [1146, "I gente abajo", "cut"], [1281, "J barómetro", "fade"], [1372, "K nubes sobre el pueblo", "cut"], [1477, "K2 la torre crece", "cut"], [1556, "L la ola", "fade"], [1669, "M demanda", "cut"], [1732, "N final", "cut"]];
export const shotAt = (f: number) => { let k = 0; for (let i = 0; i < SHOTS.length; i++) if (f >= SHOTS[i][0]) k = i; return SHOTS[k][1][0]; };
/** the loop: frames 1775..1795 are the film's frames −21..−1 (shot A continued backwards), under a 17 f fade */
export const LOOP0 = N; // no pre-roll: the last frame matches frame 0 by framing and pose (the wet world cuts to the dry one on the restart)
export const filmF = (f: number) => (f >= LOOP0 ? f - N : f);

// ---------- where we are ----------
export const inRoom = (f: number) => (f >= 230 && f < 380) || (f >= 1669 && f < 1732);
/** the flashbacks (dry): days before (C) and the explanation (J, K) */
export const flashback = (f: number) => (f >= 380 && f < 539) || (f >= 1281 && f < 1556);

// ---------- weather ----------
export const storm = (f: number) => { f = filmF(f);
  if (f < 740 || (f >= 1281 && f < 1556) || f >= 1732) return 0;
  if (f < 983) return on(f, 740, 800);
  return 1; };
export const clear = (f: number) => (f >= 1732 && f < LOOP0 ? 1 - on(f, 1760, LOOP0) * 0.6 : 0);
export const wet = (f: number) => { f = filmF(f); if (f < 0) return 0;
  if (f < 816 || (f >= 1281 && f < 1556)) return 0;
  if (f < 1281) return on(f, 816, 870);
  if (f < 1732) return 1;
  return 1 - on(f, 1732, LOOP0) * 0.7; };
export const rainAmt = (f: number) => { f = filmF(f);
  if (f < 816 || (f >= 1281 && f < 1556) || f >= 1732) return 0;
  if (f < 848) return lerp(0.06, 0.25, on(f, 816, 846));
  if (f < 1281) return lerp(0.25, 1, on(f, 846, 862)) * (1 - on(f, 1268, 1281));
  return 1; };
export const FLASHES = [790, 811, 1003, 1094, 1170, 1251, 1598, 1648, 1690];
export const flash = (f: number) => { let v = 0; for (const c of FLASHES) { const d = f - c; if (d >= 0 && d < 4) v = Math.max(v, [1, 0.25, 0.7, 0.15][d]); } return v; };
/** the sun's direction (towards the sun); in the time-lapse (shot D) it crosses the sky */
export const sunAz = (f: number) => (f >= 539 && f < 589 ? lerp(-1.1, 1.2, on(f, 539, 575)) : 0.42);

// ---------- water ----------
/** reservoir surface (m); below DAM.bed − 1.6 the lake is hidden */
export const level = (f: number) => { f = filmF(f);
  if (f < 816 || (f >= 1281 && f < 1556) || f < 0) return 0;
  if (f < 983) return lerp(7.9, 10.8, on(f, 816, 983));
  if (f < 1281) return lerp(11.5, 19.2, on(f, 983, 1250));
  if (f < 1732) return lerp(21.6, 22.9, on(f, 1556, 1592));
  return lerp(22.5, 22.15, on(f, 1732, 1796)); };
export const over = (f: number) => sat((level(f) - DAM.crest) / 0.7);
/** the river below the dam: base depth everywhere it has reached, a running front, a lip on the front */
export const flood = (f: number) => { f = filmF(f);
  const none = { base: 0, depth: 0, front: -1e4, crest: 0 };
  if (f < 880 || (f >= 1281 && f < 1556) || f < 0) return none;
  if (f < 1281) { const front = -12 + 4.2 * Math.max(0, f - 884); return { base: 0, depth: 1.9, front, crest: 0.3 * (1 - on(f, 980, 1000)) }; }
  if (f < 1732) return { base: 1.9 + 0.4 * on(f, 1585, 1640), depth: 1.9 + 0.4 * on(f, 1585, 1640), front: 1e4, crest: 0 }; // the valley already under water: it rises as the dam overflows (a front would read as a road)
  return { base: 2.3, depth: 2.3, front: 1e4, crest: 0 }; };
/** the bridge: from f 1643 the wave lifts it and carries it off downstream */
export const BRIDGE_GO = 1643;
export const bridgeDrift = (f: number) => { f = filmF(f); if (f < BRIDGE_GO - 6 || f >= 1732 || f < 0) return { up: 0, dz: 0, dx: 0, yaw: 0, roll: 0 };
  const t = f - (BRIDGE_GO - 6); return { up: Math.min(2.6, 0.5 * t), dz: 0.012 * t * t + 0.3 * t * on(f, BRIDGE_GO, BRIDGE_GO + 20), dx: 0.6 * Math.sin(t * 0.05), yaw: 0.006 * t * t * 0.1 + 0.15 * on(f, BRIDGE_GO, BRIDGE_GO + 30), roll: 0.05 * Math.sin(t * 0.21) }; };

// ---------- the tower ----------
/** 0 = no tower (only the barometer post), 1 = built; it rises plank by plank in shot K (1477-1556) */
export const towerGrow = (f: number) => { f = filmF(f); if (f >= 380 && f < 548) return on(f, 522, 547); if (f >= 1281 && f < 1477) return 0; if (f >= 1477 && f < 1556) return on(f, 1480, 1550); return 1; };
/** the first post he hammers in the flashback: height above ground (m) after each blow */
export const BLOWS = [449, 460, 470];
export const postH = (f: number) => 1.25 - 0.14 * BLOWS.filter((b) => f >= b + 1).length;

// ---------- the cloud bank (shots K): centre z, moving in from the sea ----------
export const cloudZ = (f: number) => (f < 1477 ? lerp(420, 240, on(f, 1360, 1477)) : lerp(240, 60, sat((f - 1477) / (1556 - 1477))));

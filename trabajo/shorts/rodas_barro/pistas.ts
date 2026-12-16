// La torre del barro · TRACKS: every state of the world as a pure function of the frame. Frames come from words_es.json.
import { N, CAMP, STUCK, TROPHY, PAVE_Y, MUD } from "./layout";
export { N };
export const sat = (v: number) => Math.max(0, Math.min(1, v));
export const on = (f: number, a: number, b: number) => { const k = sat((f - a) / (b - a)); return k * k * (3 - 2 * k); };
export const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
/** Hermite through keys [f, ...values]; a key is not overshot (monotone slopes) */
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

/** the segments: [first frame, name] (PRODUCCION.md v2). Not every joint is a cut: A→B and F→G are one flight each */
export const SHOTS: [number, string][] = [
  [0, "A gancho"], [105, "B vecinos"], [184, "C sueldo"], [258, "D maqueta"], [406, "E torre"], [559, "F forastero"], [697, "G patio"],
  [850, "H cubos"], [975, "I tambores"], [1085, "J empujan"], [1204, "K ruedas"], [1405, "Q mantequilla"], [1540, "L hundida"], [1643, "M rey"], [1710, "N trofeo"], [1799, "O cadena"]];
/** the real cuts (R16: each one designed — a change of place, scale or light, on the word) */
export const CUTS = [184, 258, 406, 559, 850, 975, 1085, 1204, 1405, 1540, 1643, 1710, 1799];
/** the declared flights (R17): the camera may travel fast there (≤ 1.4 m/f, turn ≤ 4.5°/f) */
export const FLIGHTS: [number, number][] = [[24, 132], [406, 559], [636, 800], [800, 850], [850, 975], [975, 1085], [1250, 1404], [1668, 1710], [1799, 1846]];
export const shotAt = (f: number) => { let k = 0; for (let i = 0; i < SHOTS.length; i++) if (f >= SHOTS[i][0]) k = i; return SHOTS[k][1].split(" ")[0]; };
export const filmF = (f: number) => (f >= N ? f - N : f < 0 ? f + N : f);

/** the king's fleet rows away at the end of row 12 (metres backed off, along the ships' own axes) */
export const shipBack = (fIn: number) => { const f = filmF(fIn); return f >= 1680 && f < 1710 ? 6 * on(f, 1680, 1710) : 0; };

export type Mode = "night" | "noon" | "eve" | "dawn";
/** the light of each stretch */
export const mode = (f: number): Mode =>
  f < 184 ? "night" : f < 406 ? "noon" : f < 850 ? "eve" : f < 975 ? "night" : f < 1710 ? "dawn" : f < 1799 ? "noon" : "night";

/** beats (frames of the anchor words) */
export const B = {
  porqueria: 34, agujero: 72, nariz: 138, loco: 167, quitado: 233, sueldo: 246, maqueta: 293, grua: 316, atrapaba: 330, dieron: 392,
  torre: 446, cuarenta: 470, metros: 485, elefantes: 539, usa: 562, grua6: 570, trago: 620, funcionaba: 679, suplicarle: 737, condicion: 796, mia: 845,
  cubos: 913, orinales: 937, barriles: 958, tambores: 1025, detuvo: 1049, empujaron: 1101, movio: 1169, abajo: 1186, charco: 1219, gigante: 1237,
  ruedas: 1343, seca: 1368, aguanta: 1391, barro: 1445, clava: 1485, mantequilla: 1519, hundia: 1589, adelante: 1607, atras: 1628,
  harto: 1659, mar: 1706, planto: 1759, trofeo: 1785, cadena: 1857 };

/** the siege tower: world position, pitch (rx, + = top towards +z), roll (rz), yaw, wheel turn (radians) */
export type TowerState = { x: number; y: number; z: number; rx: number; rz: number; ry: number; roll: number; muddy: number; rims: number };
const WR = 1.6;
export function towerAt(fIn: number): TowerState {
  const f = filmF(fIn);
  const camp = { x: CAMP.x - 8, y: 0, z: CAMP.z - 20, rx: 0, rz: 0, ry: 0.3, roll: 0, muddy: 0, rims: 0 };
  if (f < 406 || (f >= 850 && f < 975)) return camp; // the night of the pouring: back in its camp, far
  if (f < 975) { // rolling up the plain through the afternoon; resting for the night at z 60
    const z = f < 559 ? lerp(150, 140, (f - 406) / 152) : f < 697 ? lerp(62, 58, (f - 559) / 137) : f < 850 ? lerp(52, 50, (f - 697) / 152) : 30;
    const x = f < 559 ? 18 : f < 697 ? 14 : 8;
    return { x, y: 0, z, rx: 0, rz: 0, ry: 0.04, roll: (150 - z) / WR, muddy: 0, rims: 0 };
  }
  if (f >= 1710 && f < 1799) return { x: TROPHY.x, y: PAVE_Y, z: TROPHY.z, rx: 0, rz: 0, ry: 0, roll: 0, muddy: 0, rims: 0 };
  if (f >= 1799) return camp;
  // dawn: the last push to the wall, the stop at the mud's edge, the sink
  const zIn = f < 1049 ? STUCK.z + 4 * Math.pow(1 - sat((f - 975) / 74), 1.15) : STUCK.z;
  const x = STUCK.x;
  // sink: a hard drop on «movió… hacia abajo» (with a small bounce), then the slow knife into the butter, then rocking deeper
  const drop = f < 1166 ? 0 : f < 1180 ? 0.75 * Math.pow(sat((f - 1166) / 14), 1.8) : 0.75 + 0.06 * Math.sin((f - 1180) * 0.6) * Math.exp(-(f - 1180) / 8);
  const slow = 0.4 * on(f, 1440, 1530), deep = 0.4 * on(f, 1585, 1640);
  const rock = f >= 1596 && f < 1645 ? -0.01 * Math.sin(Math.PI * sat((f - 1596) / 20)) + 0.01 * Math.sin(Math.PI * sat((f - 1618) / 22)) : 0;
  const y = -(drop + slow + deep) - (f < 1049 ? 0 : 0.04 * on(f, 1049, 1060));
  const k = sat(-y / 1.55);
  const lurch = f >= 1166 && f < 1200 ? Math.sin(Math.PI * sat((f - 1166) / 34)) * (1 - 0.35 * sat((f - 1180) / 20)) : 0;
  return { x, y, z: zIn, rx: -0.06 * k + rock + (f >= 1049 && f < 1166 ? -0.004 : 0), rz: -0.035 * k - 0.075 * lurch, ry: 0.04, roll: (60 - zIn) / WR + (f > 1095 && f < 1166 ? 0.02 * Math.sin(f * 0.9) : 0),
    muddy: on(f, 1170, 1200), rims: sat(-y / 0.4) };
}

/** the puddle: scale (1 = the whole morning puddle) and centre z; hidden in the flashback rows (before the pouring) */
export function mudAt(fIn: number): { k: number; z: number; show: boolean } {
  const f = filmF(fIn);
  if (f < 184 || f >= 1799) return { k: 0.09, z: 2.6, show: true };
  if (f < 850) return { k: 0.01, z: 2.6, show: false };
  if (f < 975) { const t = sat((f - 850) / 124); return { k: lerp(0.09, 0.5, t), z: lerp(2.6, 12, t), show: true }; }
  if (f < 1710) return { k: 1, z: MUD.z, show: true };
  return { k: 0.01, z: 2.6, show: false };
}

/** the gate over the hole is up and the jet runs in the night rows (the hook is the middle of the pouring) */
export const pouring = (fIn: number) => { const f = filmF(fIn); return f < 184 || (f >= 850 && f < 975) || f >= 1799 ? 1 : 0; };

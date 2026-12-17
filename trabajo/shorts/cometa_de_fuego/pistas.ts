// Cometa de fuego · TRACKS: the clock (words_es.json), the shots, the cuts, the flights and the light of each stretch.
import { N } from "./layout";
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
export const filmF = (f: number) => (f >= N ? f - N : f < 0 ? f + N : f);

/** the segments [first frame, name] (PRODUCCION.md rows); not every joint is a cut */
export const SHOTS: [number, string][] = [
  [0, "A gancho"], [131, "B reina"], [209, "C vuelo"], [376, "D estrella"], [493, "E jefe"], [622, "F rugido"], [703, "G lanzas"], [757, "H palida"],
  [791, "I perdida"], [862, "J dijo"], [982, "K paja"], [1069, "L ardio"], [1205, "M mensajeros"], [1310, "N cerro"], [1382, "O caballo"], [1521, "P carga"],
  [1598, "Q huyen"], [1678, "R ven"], [1735, "S hilo"], [1805, "T final"]];
/** the real cuts: a change of place, scale or light, each on a word */
export const CUTS = [209, 376, 493, 703, 791, 1069, 1205, 1310, 1382, 1521, 1598, 1678, 1735];
/** the declared flights: the camera may travel fast there */
export const FLIGHTS: [number, number][] = [[209, 352], [400, 470], [620, 662], [1120, 1204], [1205, 1252], [1735, 1792]];
export const shotAt = (fIn: number) => { const f = filmF(fIn); let k = 0; for (let i = 0; i < SHOTS.length; i++) if (f >= SHOTS[i][0]) k = i; return SHOTS[k][1].split(" ")[0]; };

export type Mode = "night" | "afternoon" | "dawn";
export const mode = (fIn: number): Mode => { const f = filmF(fIn); return f >= 209 && f < 376 ? "afternoon" : f >= 1205 && f < 1678 ? "dawn" : "night"; };

/** beats: frames of the anchor words (words_es.json × 30) */
export const B = {
  muneco: 13, llamas: 29, cometa: 55, mando: 70, cielo: 83, miro: 156, loco: 190, verás: 209, diez: 233, rebeldes: 280, mujer: 341, gobernar: 361,
  medianoche: 392, estrella: 415, enorme: 425, cayo: 441, fortaleza: 475, grito: 511, donde: 527, sangre: 567, perdido: 605, rugieron: 633, temblo: 673,
  soltaron: 730, lanzas: 745, palidecio: 769, perdida: 818, general: 856, dijo: 872, senales: 887, mandan: 907, majestad: 922, hombres: 943, provocan: 965,
  paja: 988, aceite: 1007, cometa2: 1026, grande: 1045, ardio: 1102, subio: 1136, estrella2: 1160, casa: 1190, mensajeros: 1224, caminos: 1254, estrella3: 1280,
  subir: 1336, dudaron: 1361, caballo: 1410, cielo2: 1471, castigara: 1482, salieron: 1568, carga: 1585, huyeron: 1613, ninguno: 1651, estrella4: 1722,
  importaba: 1741, convencia: 1758, soldados: 1788, respuesta: 1840, mando2: 1870, cometa3: 1900 };

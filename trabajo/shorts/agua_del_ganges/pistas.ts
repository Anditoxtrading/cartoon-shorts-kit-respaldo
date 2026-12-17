// El agua del Ganges · TRACKS: the clock (words_es.json), the shots, the cuts, the flights and the light of each stretch.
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
  [0, "A gancho"], [107, "A2 grua"], [214, "B carta"], [338, "C sabios"], [467, "D dias"], [580, "E cocina"], [650, "F idolos"], [719, "G tierra"], [797, "H comida"],
  [865, "I copa"], [973, "J bodega"], [1073, "K seccion"], [1133, "L ritual"], [1254, "M dron"], [1343, "N londres"], [1390, "O banquete"], [1498, "P atardecer"],
  [1630, "Q jaipur"], [1731, "R vuelta"], [1821, "S remate"]];
/** the real cuts: a change of place, scale or light, each on a word (467 is a 6 f fade: days pass) */
export const CUTS = [214, 467, 580, 973, 1133, 1254, 1343, 1390, 1498, 1731];
export const FADES: [number, number, number][] = [[467, 6, 466]];
/** the declared flights (PRODUCCION.md A-D): the camera may travel fast there */
export const FLIGHTS: [number, number][] = [[107, 213], [580, 972], [1254, 1342], [1498, 1730]];
export const shotAt = (fIn: number) => { const f = filmF(fIn); let k = 0; for (let i = 0; i < SHOTS.length; i++) if (f >= SHOTS[i][0]) k = i; return SHOTS[k][1].split(" ")[0]; };

export type Mode = "morning" | "noon" | "days" | "inside" | "hold" | "dawn" | "sea" | "london" | "banquet" | "sunset";
export const mode = (fIn: number): Mode => { const f = filmF(fIn);
  return f < 214 ? "morning" : f < 467 ? "noon" : f < 580 ? "days" : f < 973 ? "inside" : f < 1133 ? "hold" : f < 1254 ? "dawn" : f < 1343 ? "sea" : f < 1390 ? "london" : f < 1498 ? "banquet" : f < 1731 ? "sunset" : "morning"; };

/** beats: frames of the anchor words (words_es.json × 30) */
export const B = {
  lleno: 0, jarras: 23, hombre: 82, subio: 107, barco: 125, londres: 147, sirvientes: 166, miraron: 181, entender: 194,
  veras: 214, rey: 231, invitado: 261, coronacion: 278, rechazarlo: 299, insulto: 320, sacerdotes: 347, prohibian: 368, hindu: 388, oceano: 416, pureza: 449,
  dias: 473, discutio: 479, sabios: 503, salieron: 533, cinco: 550, condiciones: 560,
  barco2: 585, jamas: 599, carne: 631, vaca: 642, idolos: 658, familia: 677, camarote: 703, tierra: 719, ciudad: 733, esparcida: 748, cada: 758, dia: 770, cama: 789,
  comer: 797, solo: 805, probado: 835, dios: 853, beber: 870, tres: 885, meses: 896, agua: 928, rio: 947, sagrado: 955,
  jarras2: 989, pesaba: 1011, trescientos: 1020, kilos: 1045, cargaba: 1075, cuatro: 1093, mil: 1101, litros: 1113,
  manana: 1137, sirviente: 1154, esparcia: 1163, tierra2: 1177, cama2: 1198, llenaba: 1214, copa: 1225, jarra: 1241,
  pasaron: 1254, semanas: 1261, ver: 1286, tierra3: 1291, jarras3: 1308, llenas: 1325,
  londres2: 1346, coronacion2: 1363, banquetes: 1391, cenas: 1410, no: 1426, probo: 1430, gota: 1454, agua2: 1470, inglesa: 1475,
  veras2: 1498, miedo: 1525, oceano2: 1538, agua3: 1562, miedo2: 1581, perder: 1594, casa: 1607, cargo: 1631, entera: 1640, barco3: 1654, agua4: 1670, tierra4: 1691, dioses: 1714,
  tres2: 1732, despues: 1741, bajo: 1758, puerto: 1777, jarras4: 1795, vacias: 1802, mando: 1822, llenarlas: 1829, otra: 1840, vez: 1843, por: 1856, acaso: 1865 };

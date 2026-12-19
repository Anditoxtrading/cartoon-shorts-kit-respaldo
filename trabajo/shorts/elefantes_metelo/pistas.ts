// Los elefantes de Metelo · TRACKS: the clock (words_es.json), the shots, the cuts, the flights and the light of each stretch.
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
  [0, "A gancho"], [142, "B risa"], [188, "C panormo"], [275, "D barca"], [330, "D2 marinero"], [416, "E mercado"], [562, "F obra"], [664, "F2 lleva"], [738, "F3 huida"],
  [855, "F4 intentos"], [936, "F5 apuestas"], [1030, "F6 pregunta"], [1073, "F7 idea"], [1106, "F8 corral"], [1207, "F9 sube"], [1328, "G seccion"], [1477, "H dron"],
  [1568, "I inclina"], [1724, "J italia"]];
/** the real cuts: a change of place, scale or light, each on a word */
export const CUTS = [142, 188, 275, 416, 562, 664, 855, 936, 1328, 1477, 1568, 1724];
export const FADES: [number, number, number][] = [];
/** the declared flights (PRODUCCION.md A-D, plus the run up the dune): the camera may travel fast there */
export const FLIGHTS: [number, number][] = [[52, 141], [505, 561], [562, 640], [784, 854], [1012, 1026], [1064, 1240], [1477, 1567]];
export const shotAt = (fIn: number) => { const f = filmF(fIn); let k = 0; for (let i = 0; i < SHOTS.length; i++) if (f >= SHOTS[i][0]) k = i; return SHOTS[k][1].split(" ")[0]; };

export type Mode = "morning" | "noon" | "afternoon" | "section" | "sunset";
export type Place = "beach" | "field" | "market" | "section" | "strait";
export const mode = (fIn: number): Mode => { const f = filmF(fIn);
  return f < 188 ? "morning" : f < 275 ? "noon" : f < 416 ? "morning" : f < 562 ? "noon" : f < 1328 ? "afternoon" : f < 1477 ? "section" : f < 1724 ? "sunset" : "morning"; };
export const placeAt = (fIn: number): Place => { const f = filmF(fIn);
  return f < 188 ? "beach" : f < 275 ? "field" : f < 416 ? "beach" : f < 562 ? "market" : f < 1328 ? "beach" : f < 1477 ? "section" : f < 1724 ? "strait" : "beach"; };

/** beats: frames of the anchor words (words_es.json × 30) */
export const B = {
  subio: 0, elefantes: 34, tinajas: 79, vacias: 89, mando: 115, mar: 130,
  sus: 142, soldados: 144, soltaron: 154, carcajada: 167,
  veras: 188, quitado: 212, enemigo: 226, roma: 247, verlos: 262,
  pero: 275, barcos: 292, llevarlos: 307, marinero: 335, burlo: 351, hundir: 377, piedras: 392,
  pero2: 416, comprando: 433, tinajas2: 446, sola: 499, todos: 517, mercados: 530, isla: 547,
  tapo: 563, filas: 589, separo: 610, maderos: 622, chocaran: 644,
  luego: 664, llevo: 667, elefante: 683, playa: 700, animal: 722, vio: 728, agua: 739, media: 759, vuelta: 767, arrastro: 788, diez: 804, hombres: 808, arriba: 827,
  probaron: 834, gritos: 855, tambores: 877, pan: 908, nada: 923, apostaban: 953, ahogar: 1015,
  como: 1030, convence: 1040, elefante2: 1055, pues: 1073, convence2: 1087,
  sobre: 1106, echo: 1124, tierra: 1132, ramas: 1144, levanto: 1162, cerca: 1177,
  subia: 1217, veia: 1236, suelo: 1246, hojas: 1267, corral: 1283, comer: 1313,
  debajo: 1328, tinaja: 1349, aire: 1375, empujaba: 1380, arriba2: 1399, boya: 1417, cargaban: 1448, peso: 1465,
  asi: 1477, cruzaron: 1481, balsa: 1502, tras: 1510, balsa2: 1515, flotaban: 1551,
  pero3: 1568, mitad: 1573, asomo: 1602, orilla: 1615, inclino: 1645, lanzo: 1664, higos: 1673, lado: 1688, volvio: 1712,
  y: 1724, bajaron: 1750, italia: 1769, convencidos: 1777, nunca: 1808, corral2: 1844 };

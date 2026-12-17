// Carta canta · TRACKS: the clock (words_es.json), the shots, the cuts, the flights, the light, and the marks of the approved stills.
import { N, WALL, HOLE } from "./layout";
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

/** the segments: [first frame, name] (PRODUCCION.md). Not every joint is a cut */
export const SHOTS: [number, string][] = [
  [0, "A gancho"], [88, "B burla"], [124, "C capataz"], [209, "D cuenta"], [334, "E vuelo"], [457, "F camino"], [551, "G paredon"], [682, "H oreja"],
  [775, "I choque"], [801, "J orbita"], [911, "K otro"], [1030, "L lima"], [1103, "M lee"], [1226, "N caen"], [1279, "O suelo"], [1339, "P macro"],
  [1385, "Q pluma"], [1486, "R circulos"], [1554, "S arena"], [1598, "T cuenta"], [1668, "U dios"], [1762, "V venda"]];
/** the real cuts (R16: a change of place, scale or light, on a word) */
export const CUTS = [124, 436, 551, 682, 1030, 1279, 1385, 1486, 1554, 1598, 1762];
/** inside a flight, where the cast is far or hidden, it changes place (the hacienda to the road; round the wall) */
export const SWAPS = [620];
/** the declared flights (R17): the camera may travel fast there (≤ 1.4 m/f, turn ≤ 6°/f) */
export const FLIGHTS: [number, number][] = [[334, 436], [592, 682], [776, 800], [801, 945], [1030, 1110], [1164, 1215], [1668, 1708]];
export const shotAt = (fIn: number) => { const f = filmF(fIn); let k = 0; for (let i = 0; i < SHOTS.length; i++) if (f >= SHOTS[i][0]) k = i; return SHOTS[k][1].split(" ")[0]; };

export type Mode = "morning" | "noon" | "afternoon";
/** the light of each stretch; flight 1 turns morning into noon on its way north (blend 0..1 = noon) */
export const mode = (fIn: number): Mode => { const f = filmF(fIn);
  return f < 124 ? "noon" : f < 446 ? "morning" : f < 1030 ? "noon" : f < 1385 ? "afternoon" : f < 1486 ? "morning" : f < 1554 ? "afternoon" : f < 1598 ? "noon" : f < 1762 ? "afternoon" : "noon"; };
export const noonBlend = (fIn: number) => { const f = filmF(fIn); return f >= 400 && f < 500 ? on(f, 400, 490) : -1; };

/** beats: frames of the anchor words */
export const B = {
  carta: 16, muro: 42, comer: 76, burlo: 107, capataz: 124, advertido: 148, contaria: 185, diez: 229, melones: 239, letras: 320, espia: 374, soltaba: 436,
  sol: 464, olia: 505, dejaron: 560, espia2: 576, sentaron: 610, devoraron: 647, melon: 667, recogieron: 686, cuidado: 715, palabra: 760, enganado: 784,
  notaron: 811, cinco: 859, cuatro: 896, escondieron: 947, comieron: 1003, otro: 1012, sonrientes: 1038, cuatro2: 1062, leyo: 1115, miro: 1140, dijo: 1150,
  dieron: 1168, diez2: 1174, comieron2: 1199, dos: 1207, caen: 1250, espaldas: 1259, supo: 1289, vio: 1319, ver: 1375, dibujado: 1425, cuantos: 1448,
  marcas: 1493, entierres: 1554, diez3: 1598, contar: 1650, salieron: 1683, dios: 1747, vendaron: 1840, ojos: 1854 };

/** the hole's centre and the letter's place in it (the approved hook still): x of the letter's centre, deep in the gap */
export const HOLEC = { x: WALL.x + 0.02, y: HOLE.y + HOLE.h / 2, z: HOLE.z + 0.02 };

/** a floor mark seen from one of the approved stills: `side` m to the image right of its focus, `front` m towards its lens */
const STILL: Record<number, { pos: [number, number, number]; focus: [number, number] }> = {
  9100: { pos: [-1.45, 1.55, 2.45], focus: [-2.5, 0.3] },
  9101: { pos: [-7.5, 1.72, 301.2], focus: [-9.0, 306.4] },
  9102: { pos: [-10.6, 1.6, -426.6], focus: [-15.2, -429.2] } };
export const rel = (s: number, side: number, front: number): [number, number] => { const v = STILL[s], cx = v.pos[0] - v.focus[0], cz = v.pos[2] - v.focus[1], l = Math.hypot(cx, cz);
  return [v.focus[0] + (cz / l) * side + (cx / l) * front, v.focus[1] - (cx / l) * side + (cz / l) * front]; };
/** the marks of the stills, reused by the film so f0 is the approved hook */
export const MK = {
  listo0: [-2.62, 0.38] as [number, number], miedo0: rel(9100, 0.62, -2.3), b1_0: rel(9100, 0.5, -0.45), b2_0: rel(9100, 1.15, -2.9),
  capataz: rel(9101, 0.4, -0.75), listoH: rel(9101, -0.95, 1.05), miedoH: rel(9101, 1.0, 0.95),
  patron: rel(9102, 0.05, -0.62), listoP: rel(9102, -0.72, 1.4), miedoP: rel(9102, 0.92, 1.2), criado: rel(9102, 1.5, -2.6) };

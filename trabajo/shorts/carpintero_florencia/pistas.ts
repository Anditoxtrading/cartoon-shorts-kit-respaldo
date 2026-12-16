// El carpintero · TRACKS: every state of the world as a pure function of the frame. Frames come from words_es.json.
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

/** the shots: [first frame, name] — every change is a cut */
export const SHOTS: [number, string][] = [
  [0, "A gancho"], [85, "B taller"], [164, "C logia"], [273, "D puerta"], [396, "E plaza noche"], [597, "F celda"], [709, "G cárcel"],
  [854, "H casa de Mateo"], [993, "I copa"], [1037, "J cama"], [1119, "K dormitorio"], [1312, "L tejados"], [1421, "M calle"], [1725, "N carro"]];
export const shotAt = (f: number) => { let k = 0; for (let i = 0; i < SHOTS.length; i++) if (f >= SHOTS[i][0]) k = i; return SHOTS[k][1].split(" ")[0]; };
export const LOOP0 = N;
export const filmF = (f: number) => (f >= LOOP0 ? f - N : f < 0 ? f + N : f);

export type Mode = "morning" | "dusk" | "night" | "cell" | "cold" | "warm" | "bedroom" | "noon";
/** the light of each stretch (PRODUCCION.md) */
export const mode = (f: number): Mode =>
  f < 164 ? "morning" : f < 273 ? "dusk" : f < 597 ? "night" : f < 709 ? "cell" : f < 854 ? "cold" : f < 1037 ? "warm" : f < 1312 ? "bedroom" : f < 1725 ? "noon" : "morning";
/** indoors: the lens may stand closer to walls, and the sky dome is not seen */
export const indoor = (f: number) => (f >= 85 && f < 164) || (f >= 597 && f < 709) || (f >= 854 && f < 1312);

/** beats (frames of the anchor words) */
export const B = {
  otro: 67, rio: 113, quien: 152, cena: 197, planton: 259, llamo: 292, voz: 345, vete: 377, saludo: 441, mateo5: 469, furioso: 503, alguacil: 544, deudas: 574,
  presos: 626, juro: 664, pagaron: 754, abrazaron: 785, regañaron: 823, cura: 880, rogo: 892, manos: 981, bebida: 1028, cae: 1033, pies: 1081, almohada: 1100,
  sueño: 1144, verdadero: 1171, carpintero13: 1250, quien14: 1288, preparado: 1351, vecino: 1384, papel: 1409, mateo16: 1483, dias: 1553, discutir: 1577,
  ciudad: 1628, razon: 1708, verguenza: 1808, hungria: 1863 };

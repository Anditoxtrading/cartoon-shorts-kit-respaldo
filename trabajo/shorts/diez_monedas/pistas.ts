// Las diez monedas · TRACKS: the clock (words_es.json), the shots, the cuts, the flights and the light of each stretch.
import { N } from "./layout";
export { N };
export const sat = (v: number) => Math.max(0, Math.min(1, v));
export const on = (f: number, a: number, b: number) => { const k = sat((f - a) / (b - a)); return k * k * (3 - 2 * k); };
export const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
/** Hermite through keys [f, ...values]; monotone slopes, so a key is never overshot (MEJORAS 2, 21) */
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
/** the shots [first frame, name] (PRODUCCION.md rows) */
export const SHOTS: [number, string][] = [
  [0, "A"], [167, "B"], [307, "C"], [395, "C2"], [491, "D"], [598, "E"], [773, "F"], [922, "G"], [1114, "H"], [1287, "I"], [1404, "J"], [1631, "K"], [1766, "L"]];
export const CUTS = SHOTS.slice(1).map((s) => s[0]);
export const shotAt = (fIn: number) => { const f = filmF(fIn); let k = 0; for (let i = 0; i < SHOTS.length; i++) if (f >= SHOTS[i][0]) k = i; return SHOTS[k][1]; };
/** the declared flights (fast moves allowed: ≤ 6°/f, ≤ 1.4 m/f) */
export const FLIGHTS: [number, number][] = [[40, 148], [356, 394], [985, 1113], [1450, 1630], [1766, 1840]];
export type Mode = "night" | "room" | "day" | "under";
export const mode = (fIn: number): Mode => { const s = shotAt(fIn); return s === "B" ? "room" : s === "J" ? "day" : s === "I" ? "under" : "night"; };
/** the "me gusta" column (RULES R15): a calm beat, left side free */
export const ME_GUSTA_F = 778;

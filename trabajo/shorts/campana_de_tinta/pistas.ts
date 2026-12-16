// La campana · TRACKS: every state of the world as a pure function of the frame. Frames come from words_es.json.
import { N } from "./layout";
export { N };
export const sat = (v: number) => Math.max(0, Math.min(1, v));
export const on = (f: number, a: number, b: number) => { const k = sat((f - a) / (b - a)); return k * k * (3 - 2 * k); };
export const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
/** Hermite through keys [f, ...values]; a key is not overshot (monotone slopes, rule 21 of MEJORAS) */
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

/** the shots: [first frame, name, how it starts] (cut, or fade = 6 f dissolve from a still of the outgoing frame) */
export const SHOTS: [number, string, "cut" | "fade" | "start"][] = [
  [0, "A rendija", "start"], [141, "B guardias", "cut"], [212, "C calle de la seda", "cut"], [338, "D patio", "cut"],
  [545, "F el juez explica", "cut"], [605, "F2 la fila", "cut"], [635, "G procesión", "cut"], [791, "H la cortina", "fade"],
  [854, "I primera mano", "cut"], [892, "J la fila pasa", "cut"], [994, "K guardias ríen", "cut"], [1091, "L el juez", "cut"],
  [1148, "M las manos", "cut"], [1274, "N el culpable", "cut"], [1306, "O la tinta", "cut"], [1424, "P dentro de la cortina", "cut"],
  [1693, "R confiesa", "cut"], [1748, "S final", "cut"], [1800, "T vuelta a la rendija", "cut"]];
export const shotAt = (f: number) => { let k = 0; for (let i = 0; i < SHOTS.length; i++) if (f >= SHOTS[i][0]) k = i; return SHOTS[k][1].split(" ")[0]; };
export const LOOP0 = N;
export const filmF = (f: number) => (f >= LOOP0 ? f - N : f);

/** the light of each stretch: night in the hall, afternoon in the street and the yard, dusk for the procession */
export const mode = (f: number): "night" | "day" | "dusk" => (f >= 212 && f < 635 ? "day" : f >= 635 && f < 791 ? "dusk" : "night");
/** where the story is: "hall" (rear hall inside), "out" (street, yard) */
export const indoor = (f: number) => mode(f) === "night";

/** the curtain's front: 0 = drawn open to the sides (the bell in sight), 1 = closed with the slit */
export const curtainShut = (f: number) => (f >= 791 && f < 854 ? on(f, 806, 830) : f >= 1306 && f < 1424 ? 0 : 1);
/** the ink coat on the lower bell: painted in shot O, there from then on (and, in story time, already there in A) */
export const inkCoat = (f: number) => { f = filmF(f);
  if (f < 212) return 1;                       // A, B: story time after the painting (the coat is behind the cloth anyway)
  if (f < 854) return 0;                       // the street, the procession, the curtain being drawn: clean bronze
  if (f < 1306) return 1;                      // behind the closed curtain
  if (f < 1424) return on(f, 1340, 1391);      // O: painted in secret ("tinta" 1391)
  return 1; };
/** the beats of the queue passing (J): each one's relief, one after another */
export const PASS = [899, 912, 922, 931, 940, 947];
/** the guard's elbow knocks the curtain (K): no sound */
export const BUMP = 1052;

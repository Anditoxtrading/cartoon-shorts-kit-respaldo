// Carta canta · the sound cues, taken from the animation code (pistas.ts, actuacion.ts, camara.ts), never by ear. Run:
//   npx esbuild shorts/carta_canta/eventos.ts --bundle --platform=node --outfile=out/eventos_carta.cjs --log-level=error && node out/eventos_carta.cjs
import * as fs from "fs";
import { N } from "./layout";
import { mode, CUTS, FLIGHTS, B, shotAt } from "./pistas";
import { cast } from "./actuacion";
import { view } from "./camara";
const pan = (v: number[], p: number[]) => { const d = [v[3] - v[0], v[5] - v[2]], l = Math.hypot(d[0], d[1]), r = [-d[1] / l, d[0] / l], h = [p[0] - v[0], p[2] - v[2]];
  return Math.max(-1, Math.min(1, (h[0] * r[0] + h[1] * r[1]) / Math.max(1, Math.hypot(h[0], h[1])))); };
// footfalls: a foot that was in the air and is down again; only for actors within 25 m of the lens (not the peons far in the field)
const steps: [number, string, number][] = [], air = new Map<string, boolean>(), shots: string[] = [], bursts: number[] = [], crumbs: number[] = [];
let giantUp = -1, giantDown = -1, lastG = 0;
for (let f = 0; f < N; f++) { const C = cast(f), v = view(f); shots.push(shotAt(f));
  for (const a of C.actors) { if (Math.hypot(a.at[0] - v[0], a.at[2] - v[2]) > 25) continue;
    for (const s of ["footR", "footL"] as const) { const y = a.pose[s].p[1] * a.S + a.at[1] - a.floor, k = a.key + s, up = air.get(k) ?? false;
      if (y > 0.06) air.set(k, true); else if (up && y < 0.03) { air.set(k, false); steps.push([f, a.key, -pan(v, [a.at[0] + a.pose[s].p[0] * a.S, 0, a.at[2] + a.pose[s].p[2] * a.S])]); } } }
  for (const b of C.fx.bursts) if (b.age === 0) bursts.push(f);
  if (C.fx.crumbs === 0) crumbs.push(f);
  if (C.fx.giant > 0 && lastG === 0) giantUp = f; if (C.fx.giant < lastG && giantDown < 0 && C.fx.giant < 0.9) giantDown = f; lastG = C.fx.giant; }
// the melons tossed into the baskets (row 4, ten; row 16, one per circle) land 11 / 10 frames after the throw
const tossLand = Array.from({ length: 10 }, (_, i) => 214 + 9 * i + 11), circleLand = Array.from({ length: 10 }, (_, j) => 1418 + 6 * j + 10);
const quill = Array.from({ length: 10 }, (_, j) => 1418 + 6 * j), count = Array.from({ length: 8 }, (_, i) => 1602 + 5 * i);
const out = { N, B, steps, bursts, crumbs, tossLand, circleLand, quill, count, giantUp, giantDown, cuts: [0, ...CUTS], flights: FLIGHTS, modes: Array.from({ length: N }, (_, f) => mode(f)), shots,
  beats: { push0: 2, shh: [60, 566], wag: 146, shakeLetter: 185, flick: 292, catch: 306, sniff: 312, hop: 334, glint: 362, smell: 488, hole: 572, highFive: 790, notice: 830, gulp: 896, push2: 950,
    seal: 1106, setDown: 1095, fear: 1166, fall: 1250, roll: 1252, point: 1300, smooth: [1344, 1352], tap: 1644, halo: 1728, sandSweep: [1566, 1592], tie: [1764, 1800, 1826], insert: 1846 } };
fs.mkdirSync("shorts/carta_canta/audio", { recursive: true });
fs.writeFileSync("shorts/carta_canta/audio/eventos.json", JSON.stringify(out));
console.log("steps", steps.length, "bursts", bursts.join(","), "crumbs", crumbs.join(","), "giant", giantUp, giantDown);

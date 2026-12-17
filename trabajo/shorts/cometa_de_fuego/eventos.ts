// Cometa de fuego · the sound cues, taken from the animation code (pistas.ts, actuacion.ts, camara.ts), never by ear. Run:
//   npx esbuild shorts/cometa_de_fuego/eventos.ts --bundle --platform=node --outfile=out/eventos_cometa.cjs --log-level=error && node out/eventos_cometa.cjs
import * as fs from "fs";
import { N } from "./layout";
import { mode, CUTS, FLIGHTS, B, shotAt } from "./pistas";
import { cast } from "./actuacion";
import { view } from "./camara";
const pan = (v: number[], p: number[]) => { const d = [v[3] - v[0], v[5] - v[2]], l = Math.hypot(d[0], d[1]), r = [-d[1] / l, d[0] / l], h = [p[0] - v[0], p[2] - v[2]];
  return Math.max(-1, Math.min(1, (h[0] * r[0] + h[1] * r[1]) / Math.max(1, Math.hypot(h[0], h[1])))); };
// footfalls: a foot that was in the air and is down again, only for actors within 25 m of the lens; poles that hit the ground; the doors
const steps: [number, string, number][] = [], air = new Map<string, boolean>(), shots: string[] = [], poleHits: [number, string][] = [], camY: number[] = [];
const lowWas = new Map<string, number>(); let doorsStart = -1, burnStart = -1, impact = -1, fadeHorse = -1, wrapAt = -1, tentFall = -1, lastTent = 0;
for (let f = 0; f < N; f++) { const C = cast(f), v = view(f); shots.push(shotAt(f)); camY.push(v[1]);
  for (const a of C.actors) { if (Math.hypot(a.at[0] - v[0], a.at[2] - v[2]) > 25) continue;
    for (const s of ["footR", "footL"] as const) { const y = a.pose[s].p[1] * a.S + a.at[1] - a.floor, k = a.key + s, up = air.get(k) ?? false;
      if (y > 0.06) air.set(k, true); else if (up && y < 0.03) { air.set(k, false); steps.push([f, a.key, -pan(v, [a.at[0] + a.pose[s].p[0] * a.S, 0, a.at[2] + a.pose[s].p[2] * a.S])]); } } }
  for (const p of C.st.poles) { const low = Math.max(p.a[1], p.b[1]) - Math.min(p.a[1], p.b[1]), was = lowWas.get(p.key) ?? 9; if (was > 0.35 && low <= 0.35 && f > 0) poleHits.push([f, p.key]); lowWas.set(p.key, low); }
  if (doorsStart < 0 && C.st.doors > 0) doorsStart = f; if (burnStart < 0 && C.st.kite.burn > 0) burnStart = f; if (impact < 0 && C.st.impact > 0) impact = f;
  if (fadeHorse < 0 && C.st.horse.show && C.st.horse.fade < 0.98 && f > 1400) fadeHorse = f; if (wrapAt < 0 && C.st.wrap && C.st.wrap.k > 0) wrapAt = f;
  if (tentFall < 0 && C.st.tent > 0 && lastTent === 0) tentFall = f; lastTent = C.st.tent; }
const out = { N, B, steps, poleHits, doorsStart, burnStart, impact, fadeHorse, wrapAt, tentFall, cuts: [0, ...CUTS], flights: FLIGHTS, modes: Array.from({ length: N }, (_, f) => mode(f)), shots,
  beats: { tug: [68, 1868], twirl: 180, point: 326, flick: 356, raise: 504, slit: 558, wide: 598, roar: 626, drops: [730, 737, 745], pale: 762, straw: 988, oil: [999, 1026], carry: 1008,
    torch: 1090, star: 1150, wink: 1184, run: 1206, shout: [1310, 1345], sword: 1452, incense: 1460, charge: 1540, hands: 1636, cower: 1716 } };
fs.mkdirSync("shorts/cometa_de_fuego/audio", { recursive: true });
fs.writeFileSync("shorts/cometa_de_fuego/audio/eventos.json", JSON.stringify(out));
console.log("steps", steps.length, "poles", poleHits.map((p) => p.join(":")).join(","), "doors", doorsStart, "burn", burnStart, "impact", impact, "horse", fadeHorse, "wrap", wrapAt, "tent", tentFall);

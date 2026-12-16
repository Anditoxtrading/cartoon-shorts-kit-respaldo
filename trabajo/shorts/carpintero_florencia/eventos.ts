// El carpintero · the sound cues, taken from the animation code (pistas.ts, actuacion.ts, camara.ts), never by ear. Run:
//   npx esbuild shorts/carpintero_florencia/eventos.ts --bundle --platform=node --outfile=out/eventos_carp.cjs --log-level=error && node out/eventos_carp.cjs
import * as fs from "fs";
import { N, mode, SHOTS, B } from "./pistas";
import { cast } from "./actuacion";
import { view } from "./camara";
// footfalls: a foot that was in the air and is down again (world height of the foot under 3 cm after being over 6 cm)
const steps: [number, string, number][] = []; const air = new Map<string, boolean>();
const pan = (v: number[], p: number[]) => { const d = [v[3] - v[0], v[5] - v[2]], l = Math.hypot(d[0], d[1]), r = [-d[1] / l, d[0] / l], h = [p[0] - v[0], p[2] - v[2]]; const z = (h[0] * d[0] + h[1] * d[1]) / l; return Math.max(-1, Math.min(1, (h[0] * r[0] + h[1] * r[1]) / Math.max(0.5, z))); };
for (let f = 0; f < N; f++) { const C = cast(f), v = view(f);
  for (const a of C.actors) for (const s of ["footR", "footL"] as const) { if (a.lie) continue; const y = a.pose[s].p[1] * a.S, k = a.key + s, up = air.get(k) ?? false;
    if (y > 0.06 + 0.017 * 0) air.set(k, true); else if (up && y < 0.03) { air.set(k, false); const w = [a.at[0] + a.pose[s].p[0] * a.S, 0, a.at[2] + a.pose[s].p[2] * a.S]; steps.push([f, a.key, -pan(v, w)]); } } }
// the stamps of the tantrum (actuacion E: hops |sin(0.45 f)|, landing at multiples of pi / 0.45)
const stamps: number[] = []; for (let k = 0; k * Math.PI / 0.45 < 546; k++) { const f = Math.round(k * Math.PI / 0.45); if (f > 499 && f < 540) stamps.push(f); }
const out = { N, B, steps, stamps, knocks: [286, 292, 298], cuts: SHOTS.map((s) => s[0]), modes: Array.from({ length: N }, (_, f) => mode(f)),
  beats: { slap: 113, thumb: 150, toast: 196, drum0: 244, walkDoor: 318, jump: 377, doff: 445, hatBack: 474, staff: 545, unroll: 556, bowls: 624, shoulder: 645, oath: 662, coins: 752, hug: 783, scold: 818,
    plead: 880, palms: 966, powder: 999, lift: 1019, gulp: 1028, slump: 1034, wake: 1046, see: 1086, shock: 1100, stretch: 1124, sigh: 1142, sit: 1226, plane: 1248, dizzy: 1252, paper: 1406, point: 1350,
    greets: [1452, 1484, 1510, 1534, 1555], argue: 1577, shrug: 1592, turnAll: 1628, nod: 1708, toolbox: 1752, crate: 1844, tiptoe: 1822 } };
fs.mkdirSync("shorts/carpintero_florencia/audio", { recursive: true });
fs.writeFileSync("shorts/carpintero_florencia/audio/eventos.json", JSON.stringify(out));
console.log("steps", steps.length, "stamps", stamps.length);

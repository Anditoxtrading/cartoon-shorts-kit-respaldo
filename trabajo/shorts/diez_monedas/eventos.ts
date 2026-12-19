// Las diez monedas · the sound cues, taken from the animation code (pistas.ts, actuacion.ts, camara.ts), never by ear (R15). Run:
//   npx esbuild shorts/diez_monedas/eventos.ts --bundle --platform=node --outfile=out/diez/eventos.cjs --log-level=error && node out/diez/eventos.cjs
import * as fs from "fs";
import { N, WATER, onBridge } from "./layout";
import { mode, CUTS, FLIGHTS, shotAt, ME_GUSTA_F } from "./pistas";
import { cast } from "./actuacion";
import { view } from "./camara";
const pan = (v: number[], p: number[]) => { const d = [v[3] - v[0], v[5] - v[2]], l = Math.hypot(d[0], d[1]), r = [-d[1] / l, d[0] / l], h = [p[0] - v[0], p[2] - v[2]];
  return Math.max(-1, Math.min(1, (h[0] * r[0] + h[1] * r[1]) / Math.max(1, Math.hypot(h[0], h[1])))); };
// footfalls: a foot that was in the air and is down again, within 12 m of the lens; in the water a wading splash, on the bridge a plank
const steps: [number, string, number, string][] = [], air = new Map<string, boolean>(), modes: string[] = [], shots: string[] = [];
const ripples: number[] = [], plops: number[] = [];
let lastCoins = 0;
for (let f = 0; f < N; f++) { const C = cast(f), v = view(f); modes.push(mode(f)); shots.push(shotAt(f));
  for (const a of C.actors) { if (Math.hypot(a.at[0] - v[0], a.at[2] - v[2]) > 12) continue;
    for (const s of ["footR", "footL"] as const) { const y = a.pose[s].p[1] * a.S + a.at[1] - a.floor, k = a.key + s, up = air.get(k) ?? false;
      if (y > 0.05) air.set(k, true); else if (up && y < 0.025) { air.set(k, false); const kind = a.floor < WATER - 0.04 ? "agua" : onBridge(a.at[0], a.at[2]) ? "tabla" : "tierra";
        steps.push([f, a.key, -pan(v, [a.at[0] + a.pose[s].p[0] * a.S, 0, a.at[2] + a.pose[s].p[2] * a.S]), kind]); } } }
  ripples.push(C.st.ripples.length);
  // the falling coins: each one that goes under is a plop
  const inAir = shotAt(f) === "C" ? C.st.coins.length : 0; if (inAir < lastCoins) for (let k = 0; k < lastCoins - inAir; k++) plops.push(f); lastCoins = inAir; }
// the beats of actuacion.ts (the same frames the poses use)
const beats = { bundle: 38, coinsHook: 64, loco: 138, sleeve: 232, salt: [274, 276, 278, 280], fishUp: 287, knock: [296, 302], purse: 366, jingle: [368, 370, 372, 374], pay: 404, bundleGet: 408,
  roll: 412, torchPass: 434, cold: 477, point: 552, slap: 590, stone: 616, sweep: 641, sandal: 676, frogJump: 700, frogLand: 712, pot: 730, crabs: [753, 757, 761, 765, 769],
  whisper: [782, 812, 840, 868], point2: 880, tesoro: 908, baker: 988, crane: 1008, coin: 1165, count: [1232, 1241, 1250, 1259], dim: 1387, silt: 1350,
  pile: [1438, 1441, 1444, 1447], flip: [1460, 1506], catch: [1488, 1522], hands: [1552, 1569, 1586], bucket: 1600, coins10: 1648, sweep2: 1678, close: 1700, crouch: 1830 };
const out = { N, beats, steps, plops, cuts: [0, ...CUTS], flights: FLIGHTS, modes, shots, meGusta: ME_GUSTA_F };
fs.mkdirSync("shorts/diez_monedas/audio", { recursive: true });
fs.writeFileSync("shorts/diez_monedas/audio/eventos.json", JSON.stringify(out));
console.log("steps", steps.length, "plops", plops.length, plops.slice(0, 10).join(" "));

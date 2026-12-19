// Los elefantes de Metelo · the sound cues, taken from the animation code (pistas.ts, actuacion.ts, camara.ts), never by ear. Run:
//   npx esbuild shorts/elefantes_metelo/eventos.ts --bundle --platform=node --outfile=out/eventos_elef.cjs --log-level=error && node out/eventos_elef.cjs
import * as fs from "fs";
import { N } from "./layout";
import { mode, placeAt, CUTS, FLIGHTS, B } from "./pistas";
import { cast } from "./actuacion";
import { view } from "./camara";
const pan = (v: number[], p: number[]) => { const d = [v[3] - v[0], v[5] - v[2]], l = Math.hypot(d[0], d[1]), r = [-d[1] / l, d[0] / l], h = [p[0] - v[0], p[2] - v[2]];
  return Math.max(-1, Math.min(1, (h[0] * r[0] + h[1] * r[1]) / Math.max(1, Math.hypot(h[0], h[1])))); };
// footfalls: a foot that was in the air and is down again, only for actors within 16 m of the lens
const steps: [number, string, number][] = [], air = new Map<string, boolean>(), modes: string[] = [], places: string[] = [];
// elephant footfalls: every 0.85 m an elephant walks (heavier when it runs), within 30 m of the lens
const thuds: [number, string, number, number][] = [], walked = new Map<string, number>(), last = new Map<string, number[]>();
const pours: number[] = [], drops: number[] = [], rings: number[] = [];
for (let f = 0; f < N; f++) { const C = cast(f), v = view(f), st = C.st; modes.push(mode(f)); places.push(placeAt(f));
  for (const a of C.actors) { if (Math.hypot(a.at[0] - v[0], a.at[2] - v[2]) > 16) continue;
    for (const s of ["footR", "footL"] as const) { const y = a.pose[s].p[1] * a.S + a.at[1] - a.floor, k = a.key + s, up = air.get(k) ?? false;
      if (y > 0.05) air.set(k, true); else if (up && y < 0.025) { air.set(k, false); steps.push([f, a.key, -pan(v, [a.at[0] + a.pose[s].p[0] * a.S, 0, a.at[2] + a.pose[s].p[2] * a.S])]); } } }
  for (const e of st.eles) { const p = last.get(e.key); last.set(e.key, e.pos); if (!p || CUTS.includes(f)) continue; const d = Math.hypot(e.pos[0] - p[0], e.pos[2] - p[2]); if (d > 0.5) continue;
    const w = (walked.get(e.key) ?? 0) + d; if (w >= 0.85 && Math.hypot(e.pos[0] - v[0], e.pos[2] - v[2]) < 30) { thuds.push([f, e.key, -pan(v, e.pos), d > 0.1 ? 1 : 0.6]); walked.set(e.key, 0); } else walked.set(e.key, w >= 0.85 ? 0 : w); }
  pours.push(st.pours.length); drops.push(st.drops.length); rings.push(st.rings.length); }
const firstOf = (arr: number[], from: number, to: number) => { for (let f = from; f < to; f++) if (arr[f] > 0) return f; return -1; };
const out = { N, B, steps, thuds, pours, drops, cuts: [0, ...CUTS], flights: FLIGHTS, modes, places,
  beats: { knock: [86, 92], shove: 112, raftOff: 116, laugh: B.soltaron, fall: B.carcajada, scroll: B.roma - 4, point: B.verlos - 2,
    footIn: 292, boatDip: 296, footOut: B.llevarlos, stone: firstOf(rings, 390, 416), purse: 434, jingle: [448, 455, 462], lastJar: 480, sign: B.sola,
    lid: 568, beams: [612, 618, 624, 630], clink: B.chocaran, crack: B.chocaran + 2, scare: B.agua, turn: 754, trumpet: 760, taut: 776, falls: Array.from({ length: 10 }, (_, i) => 794 + i * 4),
    shout: B.gritos, drum: [B.tambores, B.tambores + 6, B.tambores + 12], bread: 912, munch: [914, 918], sit: 926, coins: firstOf(pours, 0, 1), drown: B.ahogar, swish: 1018,
    question: B.como, idea: 1082, earth: [1113, 1147], branches: [B.ramas, B.ramas + 18], mallet: [1164, 1170, 1176, 1182], jumpIn: [1190, 1194, 1198, 1202], ramp: [1217, 1245], chew: 1302, coin: 1300,
    section: B.debajo, glow: B.tinaja, rise: B.empujaba, buoy: B.boya, weight: [B.cargaban + 4, B.peso], oars: 1477, lean: B.asomo, list: [B.orilla - 2, B.inclino], throw: B.lanzo, basket: 1686, turn2: 1690, splash: 1712,
    land: B.bajaron, peasants: B.bajaron, loop: 1850 } };
fs.mkdirSync("shorts/elefantes_metelo/audio", { recursive: true });
fs.writeFileSync("shorts/elefantes_metelo/audio/eventos.json", JSON.stringify(out));
console.log("steps", steps.length, "thuds", thuds.length, "stone", out.beats.stone, "pours from", firstOf(pours, 0, N));

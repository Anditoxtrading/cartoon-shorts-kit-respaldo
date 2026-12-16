// La torre del barro · the sound cues, taken from the animation code (pistas.ts, actuacion.ts, camara.ts), never by ear. Run:
//   npx esbuild shorts/rodas_barro/eventos.ts --bundle --platform=node --outfile=out/eventos_rodas.cjs --log-level=error && node out/eventos_rodas.cjs
import * as fs from "fs";
import { N, mode, CUTS, FLIGHTS, B, pouring, shotAt } from "./pistas";
import { cast } from "./actuacion";
import { view } from "./camara";
// footfalls: a foot that was in the air and is down again (over its floor: up past 6 cm, down under 3 cm)
const steps: [number, string, number][] = []; const air = new Map<string, boolean>();
const pan = (v: number[], p: number[]) => { const d = [v[3] - v[0], v[5] - v[2]], l = Math.hypot(d[0], d[1]), r = [-d[1] / l, d[0] / l], h = [p[0] - v[0], p[2] - v[2]];
  return Math.max(-1, Math.min(1, (h[0] * r[0] + h[1] * r[1]) / Math.max(1, Math.hypot(h[0], h[1])))); };
const shots: string[] = [];
for (let f = 0; f < N; f++) { const C = cast(f), v = view(f); shots.push(shotAt(f));
  for (const a of C.actors) for (const s of ["footR", "footL"] as const) { const y = a.pose[s].p[1] * a.S + a.at[1] - a.floor, k = a.key + s, up = air.get(k) ?? false;
    if (y > 0.06) air.set(k, true); else if (up && y < 0.03) { air.set(k, false); const w = [a.at[0] + a.pose[s].p[0] * a.S, 0, a.at[2] + a.pose[s].p[2] * a.S]; steps.push([f, a.key, -pan(v, w)]); } } }
// the chain: one clink per half-cycle of the hand-over-hand haul (39 cycles in the loop), only where the hauling is on screen
const clinks: number[] = []; for (let k = 0; k < 78; k++) { const f = Math.round((k * 1872) / 78); if (shots[f] === "A" || shots[f] === "B" || shots[f] === "O") clinks.push(f); }
// the drums: each stick down (|sin(0.42 f + i)| at its top), while the drummers walk (E, I up to the stop)
const drums: [number, number][] = []; for (let f = 406; f < 1049; f++) { if (f >= 559 && f < 975) continue; for (const i of [0, 1]) { const a = Math.abs(Math.sin(0.42 * (f - 1) + i)), b = Math.abs(Math.sin(0.42 * f + i)), c = Math.abs(Math.sin(0.42 * (f + 1) + i)); if (b > a && b >= c && b > 0.9) drums.push([f, i ? 0.4 : -0.4]); } }
const out = { N, B, steps, clinks, drums, cuts: [0, ...CUTS], flights: FLIGHTS, modes: Array.from({ length: N }, (_, f) => mode(f)), shots, pour: Array.from({ length: N }, (_, f) => pouring(f)),
  beats: { pinch: 136, tap: [158, 162, 166], snatch: 234, craneSwing: 312, tinyLand: 345, applause: [350, 384], purseGive: 392, elephants: 539, usa: 562, gulp: 620, snap: 679, bigSwing: 636, boomFall: 686, toss: [200, 215], wow: 332, fist: 1647, splat: [1178, 1180, 1183], xray: 1290, contact: 1322, dive: 966,
    kneel: 700, shake: [748, 762, 776], finger: 795, point: 832, bucket: 904, pot: 930, barrel: 952, stop: 1049, push: 1096, sink: 1166, sinkEnd: 1180, wave: 1168,
    stare: 1214, rutsLook: 1366, knife: [1445, 1530], push2: 1598, pull2: 1620, huff: 1658, point12: 1698, oars: 1690, plant: 1759, trophy: 1785, cheer: [1710, 1798] } };
fs.mkdirSync("shorts/rodas_barro/audio", { recursive: true });
fs.writeFileSync("shorts/rodas_barro/audio/eventos.json", JSON.stringify(out));
console.log("steps", steps.length, "clinks", clinks.length, "drums", drums.length);

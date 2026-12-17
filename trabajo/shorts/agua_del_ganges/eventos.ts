// El agua del Ganges · the sound cues, taken from the animation code (pistas.ts, actuacion.ts, camara.ts), never by ear. Run:
//   npx esbuild shorts/agua_del_ganges/eventos.ts --bundle --platform=node --outfile=out/eventos_agua.cjs --log-level=error && node out/eventos_agua.cjs
import * as fs from "fs";
import { N } from "./layout";
import { mode, CUTS, FLIGHTS, B, shotAt } from "./pistas";
import { cast } from "./actuacion";
import { view } from "./camara";
const pan = (v: number[], p: number[]) => { const d = [v[3] - v[0], v[5] - v[2]], l = Math.hypot(d[0], d[1]), r = [-d[1] / l, d[0] / l], h = [p[0] - v[0], p[2] - v[2]];
  return Math.max(-1, Math.min(1, (h[0] * r[0] + h[1] * r[1]) / Math.max(1, Math.hypot(h[0], h[1])))); };
// footfalls: a foot that was in the air and is down again, only for actors within 20 m of the lens
const steps: [number, string, number][] = [], air = new Map<string, boolean>(), shots: string[] = [], modes: string[] = [];
// pours: per frame, the loudest stream on screen (water or earth) and its flow
const water: number[] = [], earth: number[] = [];
let sectionStart = -1, letterFlip = -1, unroll = -1, puff = -1, beefFly = -1, gullsUp = -1, dovesUp = -1, splashAt = -1, lidOff = -1;
for (let f = 0; f < N; f++) { const C = cast(f), v = view(f), st = C.st; shots.push(shotAt(f)); modes.push(mode(f));
  for (const a of C.actors) { if (Math.hypot(a.at[0] - v[0], a.at[2] - v[2]) > 20) continue;
    for (const s of ["footR", "footL"] as const) { const y = a.pose[s].p[1] * a.S + a.at[1] - a.floor, k = a.key + s, up = air.get(k) ?? false;
      if (y > 0.06) air.set(k, true); else if (up && y < 0.03) { air.set(k, false); steps.push([f, a.key, -pan(v, [a.at[0] + a.pose[s].p[0] * a.S, 0, a.at[2] + a.pose[s].p[2] * a.S])]); } } }
  let w = st.bagPour ? st.bagPour.flow : 0, e = 0; for (const p of st.pours) { if (p.kind === "water") w = Math.max(w, p.flow); else e = Math.max(e, p.flow); }
  water.push(+w.toFixed(3)); earth.push(+e.toFixed(3));
  if (sectionStart < 0 && st.section && st.section.clip > 0) sectionStart = f; if (letterFlip < 0 && st.letter && st.letter.flip > 0) letterFlip = f;
  if (unroll < 0 && st.scroll && st.scroll.k > 0) unroll = f; if (puff < 0 && st.deepa && st.deepa.puff >= 0) puff = f;
  if (beefFly < 0 && f > 600 && st.beef && f >= 624) beefFly = f; if (gullsUp < 0 && st.gulls > 0) gullsUp = f; if (dovesUp < 0 && st.doves > 0) dovesUp = f;
  if (splashAt < 0 && st.splash > 0.3) splashAt = f; if (lidOff < 0 && f > 1254 && st.jars.s0 && st.jars.s0.open > 0) lidOff = f; }
const out = { N, B, steps, water, earth, sectionStart, letterFlip, unroll, puff, beefFly, gullsUp, dovesUp, splashAt, lidOff, cuts: [0, ...CUTS], flights: FLIGHTS, modes, shots,
  beats: { hand: 76, hook: 107, swing: 140, land: 202, scratch: 192, insult: 316, palm: 358, point: 400, sweep: 467, night: 500, day: 526, scrollIcons: [552, 556, 560, 564, 568],
    hammer: [628, 635, 642], shrine: 700, bite: [850, 858], raise: 870, push: [1003, 1015, 1027, 1039], giveUp: 1048, stretch: 1136, ladle: [1206, 1226], lidSea: 1300,
    waiter: 1392, jug: 1418, cover: 1426, offended: 1462, guests: 1458, arms: 1630, knock: [1796, 1802], rise: [1829, 1834, 1838], bagUp: 1846, brow: 1856 } };
fs.mkdirSync("shorts/agua_del_ganges/audio", { recursive: true });
fs.writeFileSync("shorts/agua_del_ganges/audio/eventos.json", JSON.stringify(out));
console.log("steps", steps.length, "section", sectionStart, "letter", letterFlip, "unroll", unroll, "puff", puff, "beef", beefFly, "gulls", gullsUp, "doves", dovesUp, "splash", splashAt, "lid", lidOff,
  "water frames", water.filter((x) => x > 0.05).length, "earth frames", earth.filter((x) => x > 0.05).length);

// La campana · the sound cues, taken from the animation code (pistas.ts, actuacion.ts), never by ear. Run:
//   npx esbuild shorts/campana_de_tinta/eventos.ts --bundle --platform=node --outfile=out/eventos.cjs --log-level=error && node out/eventos.cjs
import * as fs from "fs";
import { N, PASS, BUMP, curtainShut, mode } from "./pistas";
import { cast } from "./actuacion";
import { STEP_F } from "../../kit/character/motion";
// the drum hits: frames where a stick meets the drum's head (actuacion G: beat = ((f + side + 3j) mod 8) / 8)
const drums: [number, number][] = []; for (let f = 648; f < 712; f++) for (const j of [0, 1]) for (const off of [0, 4]) if ((f + off + 3 * j) % 8 === 0) drums.push([f, j ? 0.4 : -0.4]);
// footfalls of the procession: 7 steps from 635 (+ delay) each, STEP_F apart
const steps: number[] = []; for (const d of [0, 1, 2, 3]) for (let k = 1; k <= 7; k++) steps.push(635 + d + k * STEP_F);
// the curtain sliding: frames where it moves
const slide: number[] = []; for (let f = 791; f < 854; f++) if (Math.abs(curtainShut(f + 1) - curtainShut(f)) > 0.01) slide.push(f);
// the brush strokes (actuacion O: yy = 1.92 + 0.08 sin((f − 1330) · 0.5)): one per downstroke
const brush: number[] = []; for (let f = 1331; f < 1402; f++) { const a = Math.sin((f - 1331) * 0.5), b = Math.sin((f - 1330) * 0.5); if (a > 0 && b <= 0) brush.push(f); }
// when the glowing hand is up (M, S) and where the roll lands (R)
let glowOn = -1; for (let f = 1240; f < 1274; f++) if (glowOn < 0 && cast(f).actors.some((a) => (a.hands?.R?.glow ?? 0) > 0.3)) glowOn = f;
const out = { N, PASS, BUMP, drums, steps, slide, brush, glowOn, modes: Array.from({ length: N }, (_, f) => mode(f)),
  beats: { grab: 246, snap: 252, turn: 276, oath: 286, scratch: 372, open: 404, point: 427, glint: 477, hush: 574, gulp: 608, ring: 614, setDown: 712, kneelJudge: 716, kneelGuards: 728, kneelClerk: 731,
    slitIn: 866, handsUp: 1148, hide: 1286, wink: 1404, touch: 1453, out: 1522, thiefIn: 1570, stop: 1600, thiefOut: 1679, kneelThief: 1696, roll: 1727, rollLand: 1735 } };
fs.writeFileSync("shorts/campana_de_tinta/audio/eventos.json", JSON.stringify(out));
console.log("drums", drums.length, "steps", steps.length, "slide", slide.length, "brush", brush.length, "glowOn", glowOn);

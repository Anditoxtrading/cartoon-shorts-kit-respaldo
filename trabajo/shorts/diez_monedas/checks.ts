// Las diez monedas · CHECKS: every rule that can be measured, on the same numbers the film uses (no render). PASS / FAIL per line.
// npx esbuild shorts/diez_monedas/checks.ts --bundle --platform=node --outfile=out/diez/checks.cjs --log-level=error && node out/diez/checks.cjs
import * as THREE from "three";
import * as fs from "fs";
import { cast, type Actor, handW, crowdSize } from "./actuacion";
import { view, V9100 } from "./camara";
import { CUTS, FLIGHTS, ME_GUSTA_F, shotAt } from "./pistas";
import { faceCover } from "./sombreros";
import { N, HALF } from "./layout";

let fails = 0;
const out = (ok: boolean, name: string, detail: string) => { if (!ok) fails++; console.log(`${ok ? "PASS" : "FAIL"}  ${name}  ${detail}`); };
const cam = new THREE.PerspectiveCamera(50, 9 / 16, 0.05, 3000);
const setCam = (f: number) => { const v = view(f); cam.position.set(v[0], v[1], v[2]); cam.fov = v[6]; cam.up.set(0, 1, 0); cam.updateProjectionMatrix(); cam.lookAt(v[3], v[4], v[5]); cam.updateMatrixWorld(); return v; };
const proj = (p: number[]) => { const q = new THREE.Vector3(p[0], p[1], p[2]).project(cam); return { x: (q.x + 1) / 2, y: (1 - q.y) / 2, in: q.z < 1 && q.x > -1 && q.x < 1 && q.y > -1 && q.y < 1 }; };
const hips = (a: Actor) => [a.at[0] + a.pose.hips[0] * a.S, a.at[1] + a.pose.hips[1] * a.S, a.at[2] + a.pose.hips[2] * a.S];
const head = (a: Actor) => { const h = hips(a); return [h[0], h[1] + 1.45 * a.S, h[2]]; };
const isCut = (f: number) => CUTS.includes(f);
const inFlight = (f: number) => FLIGHTS.some(([a, b]) => f >= a && f <= b);

// ---- R8 camera
let worstFlyF = 0, worstTurn = 0, worstTurnF = 0, worstFly = 0, worstMove = 0, worstFlyMove = 0, maxFov = 0;
const dirOf = (v: number[]) => new THREE.Vector3(v[3] - v[0], v[4] - v[1], v[5] - v[2]).normalize();
for (let f = 0; f < N - 1; f++) { const a = view(f), b = view(f + 1); maxFov = Math.max(maxFov, a[6]); if (isCut(f + 1)) continue;
  const turn = (dirOf(a).angleTo(dirOf(b)) * 180) / Math.PI + Math.abs(a[6] - b[6]) * 0.5, mv = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
  if (inFlight(f)) { if (turn > worstFly) worstFlyF = f; worstFly = Math.max(worstFly, turn); worstFlyMove = Math.max(worstFlyMove, mv); } else { if (turn > worstTurn) { worstTurn = turn; worstTurnF = f; } worstMove = Math.max(worstMove, mv); } }
out(maxFov <= 101, "R8 field", `max ${maxFov.toFixed(0)}°`);
out(worstTurn <= 1.5, "R8 turn outside flights", `${worstTurn.toFixed(2)}°/f at ${worstTurnF}, move ${worstMove.toFixed(3)} m/f`);
out(worstFly <= 6 && worstFlyMove <= 1.4, "R8 flights", `${worstFly.toFixed(2)}°/f at ${worstFlyF}, ${worstFlyMove.toFixed(3)} m/f`);
out(FLIGHTS.length >= 3, "R10 epic shots", `${FLIGHTS.length} declared flights`);
out(CUTS.length <= 12, "cuts", `${CUTS.length}: ${CUTS.join(" ")}`);

// ---- per frame: lens distance, jumps, frozen actors, crowd, subtitle band, edges
let minLens = 99, minLensAt = "", jumps: string[] = [], bandHits: string[] = [], edge: string[] = [];
const prev = new Map<string, { f: number; h: number[]; hr: number[]; hl: number[]; seen: boolean }>(), moved = new Map<string, { last: number; still: number; worst: number; shot: string }>();
let crowdMin = 999;
for (let f = 0; f < N; f++) {
  setCam(f); const { actors, st } = cast(f), cp = cam.position.toArray();
  let inFrame = 0;
  for (const a of actors) {
    const h = hips(a), hd = head(a), hr = handW(a, "R"), hl = handW(a, "L");
    for (const p of [h, hd]) { const d = Math.hypot(p[0] - cp[0], p[1] - cp[1], p[2] - cp[2]); if (d < minLens) { minLens = d; minLensAt = `${a.key}@${f}`; } }
    const q = prev.get(a.key), seen = proj(hd).in || proj(h).in;
    if (q && q.f === f - 1 && !isCut(f)) { const j = Math.hypot(h[0] - q.h[0], h[1] - q.h[1], h[2] - q.h[2]); if (j > 0.16 && seen && q.seen) jumps.push(`${a.key}@${f}:${j.toFixed(2)}`);
      const m = j + Math.hypot(hr[0] - q.hr[0], hr[1] - q.hr[1], hr[2] - q.hr[2]) + Math.hypot(hl[0] - q.hl[0], hl[1] - q.hl[1], hl[2] - q.hl[2]);
      const mv = moved.get(a.key) ?? { last: f, still: 0, worst: 0, shot: shotAt(f) }; mv.still = m < 0.0015 ? mv.still + 1 : 0; if (mv.still > mv.worst) { mv.worst = mv.still; mv.shot = `${shotAt(f)}@${f}`; } moved.set(a.key, mv); }
    prev.set(a.key, { f, h, hr, hl, seen });
    const ph = proj(hd); if (ph.in) inFrame++;
    if (ph.in && ["juez", "comerciante", "criado"].includes(a.key) && (ph.x < 0.05 || ph.x > 0.95)) edge.push(`${a.key}@${f}`);
    // key objects held in the hand: never in the subtitle band
    for (const side of ["R", "L"] as const) { const k = a.hold[side]; if (!k || k === "torch" || k === "bundle") continue; const p = proj(side === "R" ? hr : hl); if (p.in && p.y > 0.67 && p.y < 0.75) bandHits.push(`${k}@${f}`); }
  }
  for (const c of st.coins) { const p = proj(c.pos); if (p.in && p.y > 0.67 && p.y < 0.75) bandHits.push(`coin@${f}`); }
  if (st.frog) { const p = proj(st.frog.pos); if (p.in && p.y > 0.67 && p.y < 0.75) bandHits.push(`frog@${f}`); }
  if (f >= 1060 && f < 1114) crowdMin = Math.min(crowdMin, inFrame);
}
out(minLens >= 1.3, "R8 lens ≥ 1.3 m from bodies", `min ${minLens.toFixed(2)} m (${minLensAt})`);
out(jumps.length === 0, "no teleports (≤ 16 cm/f)", jumps.length ? jumps.slice(0, 8).join(" ") + (jumps.length > 8 ? ` … ${jumps.length}` : "") : "0");
const frozen = [...moved.entries()].filter(([, v]) => v.worst > 60).map(([k, v]) => `${k}:${v.worst}f(${v.shot})`);
out(frozen.length === 0, "R10 nobody frozen > 2 s", frozen.length ? frozen.join(" ") : "0");
out(crowdMin >= 30, "R14 crowd in frame (1060-1113)", `min ${crowdMin} of ${crowdSize()} heads`);
const runs = (hits: string[]) => { const by = new Map<string, number[]>(); for (const h of hits) { const [k, f] = h.split("@"); (by.get(k) ?? by.set(k, []).get(k)!).push(+f); }
  const r: string[] = []; for (const [k, fs0] of by) { const u = [...new Set(fs0)].sort((a, b) => a - b); let a = u[0], p = u[0]; for (const x of [...u.slice(1), 1e9]) { if (x !== p + 1) { if (p - a + 1 >= 8) r.push(`${k}:${a}-${p}`); a = x; } p = x; } } return r; };
const bandRuns = runs(bandHits), edgeRuns = runs(edge);
const bandSet = [...new Set(bandHits.map((b) => b.split("@")[0]))];
out(bandRuns.length === 0, "R12 key objects outside the subtitle band (runs ≥ 8 f)", bandRuns.length ? bandRuns.join(" ") : `0 (passes: ${bandSet.join(", ") || "none"})`);
out(edgeRuns.length === 0, "main faces inside the frame (runs ≥ 8 f)", edgeRuns.length ? edgeRuns.join(" ") : "0");
// ---- R11 the loop: the last frame is the hook framing
const vl = view(N - 1), v0 = view(0), seam = Math.hypot(vl[0] - v0[0], vl[1] - v0[1], vl[2] - v0[2]) + Math.hypot(vl[3] - v0[3], vl[4] - v0[4], vl[5] - v0[5]) + Math.abs(vl[6] - v0[6]);
out(seam <= 0.02 && v0[0] === V9100.pos[0], "R11 loop framing", `seam ${seam.toFixed(4)}`);
// ---- R9 hats, R3 hashtags, R15 me gusta
for (const k of ["eboshi", "hachimaki", "kasa", "tenugui"] as const) out(faceCover(k) === 0, `R9 ${k}`, `${faceCover(k)} vertices over the face`);
out(ME_GUSTA_F > N * 0.35 && ME_GUSTA_F + 104 < N * 0.7, "R15 me gusta window", `${ME_GUSTA_F}-${ME_GUSTA_F + 104} (${((ME_GUSTA_F / N) * 100).toFixed(0)} %)`);
const entrega = "shorts/diez_monedas/ENTREGA.md"; if (fs.existsSync(entrega)) { const n = (fs.readFileSync(entrega, "utf8").match(/#[\p{L}\d_]+/gu) ?? []).length; out(n <= 5, "R3 hashtags", `${n}`); }
// ---- R2 the world is not the last two (Sicily/strait, Jaipur/Bombay)
const world = fs.readFileSync("shorts/diez_monedas/mundo.ts", "utf8").toLowerCase(); const banned = ["elephant", "dolium", "jar", "sicil", "jaipur", "bombay", "steamer"].filter((w) => world.includes(w));
out(banned.length === 0, "R2 new world", banned.length ? banned.join(", ") : "none of the last two worlds");
void HALF;
console.log(`RESULT: ${fails ? "FAIL (" + fails + ")" : "PASS"}`);

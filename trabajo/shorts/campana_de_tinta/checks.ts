// La campana · CHECKS (RULES.md as numbers). Run:
//   npx esbuild shorts/campana_de_tinta/checks.ts --bundle --platform=node --outfile=out/checks.cjs --log-level=error && node out/checks.cjs
// Every line says PASS or FAIL; nothing is fixed here.
import * as fs from "fs";
import * as path from "path";
import { view } from "./camara";
import { cast } from "./actuacion";
import { SHOTS, LOOP0, indoor } from "./pistas";
import { N, CURTAIN, REAR, queue, BELL } from "./layout";
import { POLE_Z, LONG_SILK } from "./marcas";

let fails = 0;
const line = (ok: boolean, what: string, detail: string) => { if (!ok) fails++; console.log(`${ok ? "PASS" : "FAIL"}  ${what}  ${detail}`); };
const cuts = new Set(SHOTS.map((s) => s[0]));
const dir = (v: number[]) => { const d = [v[3] - v[0], v[4] - v[1], v[5] - v[2]], l = Math.hypot(d[0], d[1], d[2]); return d.map((x) => x / l); };
const wrap = (a: number) => Math.atan2(Math.sin(a), Math.cos(a));
/** where a world point lands on the 9:16 frame (0..1 from the top-left), or null behind the lens */
const proj = (v: number[], p: number[]) => { const fw = dir(v), rt = [-fw[2], 0, fw[0]].map((x) => x / Math.hypot(fw[2], fw[0])), up = [rt[1] * fw[2] - rt[2] * fw[1], rt[2] * fw[0] - rt[0] * fw[2], rt[0] * fw[1] - rt[1] * fw[0]];
  const h = [p[0] - v[0], p[1] - v[1], p[2] - v[2]], z = h[0] * fw[0] + h[1] * fw[1] + h[2] * fw[2], t = Math.tan((v[6] * Math.PI) / 360); if (z <= 0.05) return null;
  const x = (h[0] * rt[0] + h[1] * rt[1] + h[2] * rt[2]) / z / (t * 9 / 16), y = (h[0] * up[0] + h[1] * up[1] + h[2] * up[2]) / z / t; return [0.5 + x / 2, 0.5 - y / 2]; };

// rule 11: camera turn ≤ 2.5°/f outside cuts; speed; above the floor; fov ≤ 101; roll ≤ 18
{ let turn = 0, tf = 0, low = 9, lf = 0, fov = 0, roll = 0, speed = 0, sf = 0;
  for (let f = 1; f < N; f++) { const a = view(f - 1), b = view(f);
    fov = Math.max(fov, b[6]); roll = Math.max(roll, Math.abs(b[7] ?? 0));
    const c = b[1] - (indoor(f) ? REAR.floor : 0); if (c < low) { low = c; lf = f; }
    if (cuts.has(f)) continue;
    const da = dir(a), db = dir(b), ang = (Math.acos(Math.min(1, da[0] * db[0] + da[1] * db[1] + da[2] * db[2])) * 180) / Math.PI;
    if (ang > turn) { turn = ang; tf = f; }
    const mv = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]); if (mv > speed) { speed = mv; sf = f; } }
  line(turn <= 2.5, "camera turn ≤ 2.5°/f", `max ${turn.toFixed(2)}° at f${tf}`);
  line(low >= 0.5, "camera ≥ 0.5 m over the floor", `min ${low.toFixed(2)} m at f${lf}`);
  line(speed <= 0.2, "camera speed ≤ 0.2 m/f (6 m/s)", `max ${speed.toFixed(3)} m/f at f${sf}`);
  line(fov <= 101, "vertical field ≤ 101°", `max ${fov.toFixed(1)}`);
  line(roll <= 18, "roll ≤ 18°", `max ${roll}`); }
line(SHOTS.length - 1 <= 18, "transitions (sheet: 11 + the loop, split shots counted)", `${SHOTS.length - 1}`);
// rule 13: the loop seam
{ const a = view(N - 1), b = view(0), d = Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]); line(d < 0.25, "loop seam: last frame → first frame", `camera jump ${d.toFixed(3)} m`);
  const A = cast(N - 1).actors, B = cast(0).actors; let worst = 0, wk = "";
  for (const x of B) { const y = A.find((q) => q.key === x.key); if (!y) { worst = 9; wk = x.key + " missing"; continue; }
    const d2 = Math.hypot(...[0, 1, 2].map((i) => x.at[i] + x.pose.handL[i] * x.S - y.at[i] - y.pose.handL[i] * y.S)); if (d2 > worst) { worst = d2; wk = x.key; } }
  line(worst < 0.08, "loop seam: the cast in the f0 pose", `worst hand ${worst.toFixed(3)} m (${wk})`); }

// rules 7 and 11: the lens ≥ 0.43 m from every body; every head to the lens (≤ 0.5 rad)
{ let near = 9, nf = 0, nk = "", head = 0, hf = 0, hk = "";
  for (let f = 0; f < LOOP0; f++) { const v = view(f), C = cast(f);
    for (const a of C.actors) { const S = a.S, hips = [a.at[0] + a.pose.hips[0] * S, a.at[1] + a.pose.hips[1] * S, a.at[2] + a.pose.hips[2] * S];
      for (const up of [0.3, 0.9, 1.6]) { const p = [hips[0], hips[1] + up * S, hips[2]], d = Math.hypot(v[0] - p[0], v[1] - p[1], v[2] - p[2]); if (d < near) { near = d; nf = f; nk = a.key; } }
      const q = proj(v, [hips[0], hips[1] + 0.6, hips[2]]); if (!q || q[0] < -0.05 || q[0] > 1.05 || q[1] < -0.05 || q[1] > 1.05) continue;
      const az = Math.atan2(v[0] - hips[0], v[2] - hips[2]), ht = a.pose.head?.turn ?? a.pose.turn, e = Math.abs(wrap(ht - az));
      if (e > head) { head = e; hf = f; hk = a.key; } } }
  line(near >= 0.43, "lens ≥ 0.43 m from the cast", `min ${near.toFixed(2)} m (${nk}, f${nf})`);
  line(head <= 0.5, "heads turned to the lens (≤ 0.5 rad)", `max ${head.toFixed(2)} rad (${hk}, f${hf})`); }

// rule 11: the lens never inside the curtain box except in P and Q, never inside a column
{ let bad = "", cols = "";
  for (let f = 0; f < N; f++) { const v = view(f), insideBox = v[0] > CURTAIN.x0 && v[0] < CURTAIN.x1 && v[2] > CURTAIN.z0 && v[2] < CURTAIN.z1 && v[1] < REAR.floor + CURTAIN.h + 0.1;
    if (insideBox && !(f >= 1424 && f < 1693) && !bad) bad = "f" + f;
    if (indoor(f)) for (const x of [-4.4, 2.2]) for (const z of [REAR.z0 + 3.2, REAR.z1 - 3.0]) if (Math.hypot(v[0] - x, v[2] - z) < 0.35 && !cols) cols = `f${f} (${x}, ${z})`; }
  line(!bad, "lens outside the curtain box (but in P, Q)", bad || "ok"); line(!cols, "lens ≥ 0.35 m from the hall's columns", cols || "ok"); }
// rule 9: the queue ≥ 0.3 m from the curtain box
{ let m = 9; for (let i = 0; i < 7; i++) { const [x, z] = queue(i); if (i === 0) continue; const dx = Math.max(CURTAIN.x0 - x, 0, x - CURTAIN.x1), dz = Math.max(CURTAIN.z0 - z, 0, z - CURTAIN.z1); m = Math.min(m, Math.hypot(dx, dz)); }
  line(m >= 0.3, "queue ≥ 0.3 m from the curtain box", `${m.toFixed(2)} m`); }
// rule 6: the bell's crown (A) and the clean hand (M, S) out of the 67-75 % band
{ let worst = "", n = 0;
  for (const [f0, f1, what] of [[60, 140, "crown"], [1255, 1274, "hand"], [1792, 1800, "hand"]] as [number, number, string][]) for (let f = f0; f < f1; f++) { const v = view(f), C = cast(f);
    const pts: number[][] = what === "crown" ? [[BELL.x, REAR.floor + BELL.top, BELL.z]] : C.actors.filter((a) => a.hands?.R?.glow).map((a) => [0, 1, 2].map((i) => a.at[i] + a.pose.handR[i] * a.S));
    for (const p of pts) { const q = proj(v, p); if (q && q[1] > 0.67 && q[1] < 0.75) { n++; if (!worst) worst = `${what} f${f} at ${(q[1] * 100).toFixed(0)} %`; } } }
  line(n === 0, "bell crown and clean hand out of the subtitle band", worst || "ok"); }
// rule 12: nobody sees who steals: the thief's face never in frame in the street before f273
{ let seen = ""; for (let f = 212; f < 273; f++) { const v = view(f), a = cast(f).actors.find((x) => x.key === "s6" && x.at[2] > 13); if (!a) continue;
    for (const [dx, up] of [[0, 2.7], [0.27, 2.7], [-0.27, 2.7], [0, 3.2], [0.2, 1.4], [-0.2, 1.4], [0, 0.3]]) { // head, its sides, the bun, the robe, the feet
      const p = [a.at[0] + a.pose.hips[0] * a.S + dx, a.at[1] + up * a.S, a.at[2] + a.pose.hips[2] * a.S], q = proj(v, p); if (!q || q[0] < 0 || q[0] > 1 || q[1] < 0 || q[1] > 1) continue;
      const t = (POLE_Z - v[2]) / (p[2] - v[2]), x = v[0] + (p[0] - v[0]) * t, y = v[1] + (p[1] - v[1]) * t; // where the ray meets the long silk's plane
      const hidden = t > 0 && t < 1 && x > LONG_SILK.x - LONG_SILK.w / 2 && x < LONG_SILK.x + LONG_SILK.w / 2 && y > LONG_SILK.top - LONG_SILK.len && y < LONG_SILK.top;
      if (!hidden && !seen) seen = `f${f} (point ${dx}, ${up})`; } }
  line(!seen, "the thief's head off frame while he steals (the silk hides the rest)", seen || "ok"); }

// rule 2: words of other worlds; rule 5: hashtags
{ const here = path.join(process.cwd(), "shorts", "campana_de_tinta");
  const banned = /\b(ocre|ochre|granate|maroon|jade|sauce\w*|willow\w*|colinas? secas?|dry hills?|estaci[oó]n|station|tren|train)\b/i, hits: string[] = [];
  for (const fn of fs.readdirSync(here).filter((n) => /\.(ts|txt)$/.test(n) && n !== "checks.ts")) fs.readFileSync(path.join(here, fn), "utf8").split("\n").forEach((l, i) => { if (banned.test(l) && !/#d79b2a|robes|ROBES/.test(l)) hits.push(`${fn}:${i + 1}`); });
  line(hits.length === 0, "no words of other worlds", hits.length ? hits.slice(0, 6).join(" ") : "none");
  const note = path.join(here, "ENTREGA.md"); if (fs.existsSync(note)) { const n = (fs.readFileSync(note, "utf8").match(/#[\p{L}\d_]+/gu) ?? []).length; line(n <= 5, "hashtags ≤ 5", `${n}`); } }

console.log(fails ? `RESULT: FAIL (${fails})` : "RESULT: PASS");

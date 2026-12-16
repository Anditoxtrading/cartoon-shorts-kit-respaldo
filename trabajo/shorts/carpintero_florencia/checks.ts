// El carpintero · CHECKS (RULES.md as numbers). Run:
//   npx esbuild shorts/carpintero_florencia/checks.ts --bundle --platform=node --outfile=out/checks_carp.cjs --log-level=error && node out/checks_carp.cjs
// Every line says PASS or FAIL; nothing is fixed here.
import * as fs from "fs";
import * as path from "path";
import { view } from "./camara";
import { cast } from "./actuacion";
import { SHOTS } from "./pistas";
import { N, CELL, ROOM, BEDROOM, LOGGIA, STREET } from "./layout";

let fails = 0;
const line = (ok: boolean, what: string, detail: string) => { if (!ok) fails++; console.log(`${ok ? "PASS" : "FAIL"}  ${what}  ${detail}`); };
const cuts = new Set(SHOTS.map((s) => s[0]));
const dir = (v: number[]) => { const d = [v[3] - v[0], v[4] - v[1], v[5] - v[2]], l = Math.hypot(d[0], d[1], d[2]); return d.map((x) => x / l); };
const wrap = (a: number) => Math.atan2(Math.sin(a), Math.cos(a));
/** where a world point lands on the 9:16 frame (0..1 from the top-left), or null behind the lens */
const proj = (v: number[], p: number[]) => { const fw = dir(v), rt = [-fw[2], 0, fw[0]].map((x) => x / Math.hypot(fw[2], fw[0])), up = [rt[1] * fw[2] - rt[2] * fw[1], rt[2] * fw[0] - rt[0] * fw[2], rt[0] * fw[1] - rt[1] * fw[0]];
  const h = [p[0] - v[0], p[1] - v[1], p[2] - v[2]], z = h[0] * fw[0] + h[1] * fw[1] + h[2] * fw[2], t = Math.tan((v[6] * Math.PI) / 360); if (z <= 0.05) return null;
  const x = (h[0] * rt[0] + h[1] * rt[1] + h[2] * rt[2]) / z / (t * 9 / 16), y = (h[0] * up[0] + h[1] * up[1] + h[2] * up[2]) / z / t; return [0.5 + x / 2, 0.5 - y / 2]; };

// camera: turn ≤ 2.5°/f outside cuts, speed, height, fov ≤ 101 (rule 8), roll
{ let turn = 0, tf = 0, low = 9, lf = 0, fov = 0, roll = 0, speed = 0, sf = 0;
  for (let f = 1; f < N; f++) { const a = view(f - 1), b = view(f);
    fov = Math.max(fov, b[6]); roll = Math.max(roll, Math.abs(b[7] ?? 0)); if (b[1] < low) { low = b[1]; lf = f; }
    if (cuts.has(f)) continue;
    const da = dir(a), db = dir(b), ang = (Math.acos(Math.min(1, da[0] * db[0] + da[1] * db[1] + da[2] * db[2])) * 180) / Math.PI;
    if (ang > turn) { turn = ang; tf = f; }
    const mv = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]); if (mv > speed) { speed = mv; sf = f; } }
  line(turn <= 2.5, "camera turn ≤ 2.5°/f", `max ${turn.toFixed(2)}° at f${tf}`);
  line(low >= 0.5, "camera ≥ 0.5 m over the floor", `min ${low.toFixed(2)} m at f${lf}`);
  line(speed <= 0.3, "camera speed ≤ 0.3 m/f", `max ${speed.toFixed(3)} m/f at f${sf}`);
  line(fov <= 101, "vertical field ≤ 101° (rule 8)", `max ${fov.toFixed(1)}`);
  line(roll <= 18, "roll ≤ 18°", `max ${roll}`); }
line(SHOTS.length - 1 <= 14, "cuts (sheet: about 10 + the loop)", `${SHOTS.length - 1}`);
// rule 10: the loop seam
{ const a = view(N - 1), b = view(0), d = Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]); line(d < 0.25, "loop seam: last frame → first frame", `camera jump ${d.toFixed(3)} m`);
  const A = cast(N - 1).actors, B = cast(0).actors; let worst = 0, wk = "";
  for (const x of B) { const y = A.find((q) => q.key === x.key); if (!y) { worst = 9; wk = x.key + " missing"; continue; }
    for (const k of ["handL", "handR", "hips"] as const) { const d2 = Math.hypot(...[0, 1, 2].map((i) => x.at[i] + x.pose[k][i] * x.S - y.at[i] - y.pose[k][i] * y.S)); if (d2 > worst) { worst = d2; wk = x.key + " " + k; } } }
  line(worst < 0.08, "loop seam: the cast in the f0 pose", `worst ${worst.toFixed(3)} m (${wk})`); }

// rule 8: the lens ≥ 0.3 m from every body; heads to the lens (≤ 0.5 rad)
{ let near = 9, nf = 0, nk = "", head = 0, hf = 0, hk = "";
  for (let f = 0; f < N; f++) { const v = view(f), C = cast(f);
    for (const a of C.actors) { const S = a.S, hips = [a.at[0] + a.pose.hips[0] * S, a.at[1] + a.pose.hips[1] * S, a.at[2] + a.pose.hips[2] * S];
      if (!a.lie) for (const up of [0.3, 0.9, 1.6]) { const p = [hips[0], hips[1] + up * S, hips[2]], d = Math.hypot(v[0] - p[0], v[1] - p[1], v[2] - p[2]); if (d < near) { near = d; nf = f; nk = a.key; } }
      const q = proj(v, [hips[0], hips[1] + 0.6, hips[2]]); if (a.lie || !q || q[0] < -0.05 || q[0] > 1.05 || q[1] < -0.05 || q[1] > 1.05) continue;
      const az = Math.atan2(v[0] - hips[0], v[2] - hips[2]), ht = a.pose.head?.turn ?? a.pose.turn, e = Math.abs(wrap(ht - az));
      if (e > head) { head = e; hf = f; hk = a.key; } } }
  line(near >= 0.3, "lens ≥ 0.3 m from the cast (rule 8)", `min ${near.toFixed(2)} m (${nk}, f${nf})`);
  line(head <= 0.5, "heads turned to the lens (≤ 0.5 rad)", `max ${head.toFixed(2)} rad (${hk}, f${hf})`); }
// the lens inside the walls of each room
{ const rooms: [string, number, number, number, number, number, number][] = [["cell", 597, 709, CELL.x0 + 0.25, CELL.x1 - 0.25, CELL.z0 + 0.5, CELL.z1 + 0.0], ["room", 854, 1037, ROOM.x0 + 0.13, ROOM.x1 - 0.13, ROOM.z0 + 0.13, 9],
    ["bedroom", 1037, 1312, BEDROOM.x0 + 0.13, BEDROOM.x1 - 0.13, BEDROOM.z0 + 0.13, 9], ["loggia", 164, 273, LOGGIA.x0 + 0.25, LOGGIA.x1 - 0.25, -9, LOGGIA.z1 - 0.15], ["street", 1421, 1725, STREET.x0 + 0.3, STREET.x1 - 0.3, -9, 99]];
  let bad = ""; for (const [n, a, b, x0, x1, z0, z1] of rooms) for (let f = a; f < b; f++) { const v = view(f); if ((v[0] < x0 || v[0] > x1 || v[2] < z0 || v[2] > z1) && !bad) bad = `${n} f${f} (${v[0].toFixed(2)}, ${v[2].toFixed(2)})`; }
  line(!bad, "lens inside its room / street", bad || "ok"); }
// key words out of the subtitle band (67-75 %): the faces of the carpenter in the «Mateo» beats, the UNGHERIA crate (1863)
{ let worst = "", n = 0;
  const pts = (f: number): number[][] => { const C = cast(f), out: number[][] = [];
    for (const a of C.actors) if (a.key === "carp" && !a.lie) out.push([a.at[0] + a.pose.hips[0] * a.S, a.at[1] + (a.pose.hips[1] + 1.45) * a.S, a.at[2] + a.pose.hips[2] * a.S]);
    for (const p of C.props) if (p.kind === "crate" && f > 1846) out.push(p.pos); return out; };
  for (const [f0, f1] of [[380, 390], [465, 475], [626, 640], [1183, 1192], [1478, 1490], [1855, 1870]]) for (let f = f0; f < f1; f++) for (const p of pts(f)) { const q = proj(view(f), p); if (q && q[1] > 0.67 && q[1] < 0.75) { n++; if (!worst) worst = `f${f} at ${(q[1] * 100).toFixed(0)} %`; } }
  line(n === 0, "carpenter's face and the crate out of the subtitle band", worst || "ok"); }

// rule 2: words of other worlds; rule 3: hashtags
{ const here = path.join(process.cwd(), "shorts", "carpintero_florencia");
  const banned = /\b(farol(es)? rojos?|cortina negra|black curtain|columnas? negras?|colinas? secas?|dry hills?|tormenta|storm|estaci[oó]n|station|tren|train)\b/i, hits: string[] = [];
  for (const fn of fs.readdirSync(here).filter((n) => /\.(ts|txt)$/.test(n) && n !== "checks.ts" && n !== "cielo.ts")) fs.readFileSync(path.join(here, fn), "utf8").split("\n").forEach((l, i) => { if (banned.test(l.replace(/storm: 0/g, ""))) hits.push(`${fn}:${i + 1}`); });
  line(hits.length === 0, "no words of other worlds", hits.length ? hits.slice(0, 6).join(" ") : "none");
  const note = path.join(here, "ENTREGA.md"); if (fs.existsSync(note)) { const n = (fs.readFileSync(note, "utf8").match(/#[\p{L}\d_]+/gu) ?? []).length; line(n <= 5, "hashtags ≤ 5", `${n}`); } }

console.log(fails ? `RESULT: FAIL (${fails})` : "RESULT: PASS");

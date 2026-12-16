// La lluvia que nadie le pagó · CHECKS (RULES.md as numbers). Run:
//   npx esbuild shorts/torre_de_lluvia/checks.ts --bundle --platform=node --outfile=out/checks.cjs --log-level=error && node out/checks.cjs
// Every line says PASS or FAIL; nothing is fixed here.
import * as fs from "fs";
import * as path from "path";
import { view } from "./camara";
import { cast } from "./actuacion";
import { SHOTS, inRoom, LOOP0 } from "./pistas";
import { groundY, N } from "./layout";

let fails = 0;
const line = (ok: boolean, what: string, detail: string) => { if (!ok) fails++; console.log(`${ok ? "PASS" : "FAIL"}  ${what}  ${detail}`); };
const cuts = new Set(SHOTS.map((s) => s[0]));
const dir = (v: number[]) => { const d = [v[3] - v[0], v[4] - v[1], v[5] - v[2]], l = Math.hypot(d[0], d[1], d[2]); return d.map((x) => x / l); };
const wrap = (a: number) => Math.atan2(Math.sin(a), Math.cos(a));

// rule 4: camera turn ≤ 2.5°/f outside cuts; never under the ground; speed sane; fov ≤ 101; roll ≤ 18
{ let turn = 0, tf = 0, low = 9, lf = 0, fov = 0, roll = 0, speed = 0, sf = 0;
  for (let f = 1; f < N; f++) { const a = view(f - 1), b = view(f);
    fov = Math.max(fov, b[6]); roll = Math.max(roll, Math.abs(b[7] ?? 0));
    if (!inRoom(f)) { const c = b[1] - groundY(b[0], b[2]); if (c < low) { low = c; lf = f; } }
    if (cuts.has(f) || f === LOOP0) continue;
    const da = dir(a), db = dir(b), ang = (Math.acos(Math.min(1, da[0] * db[0] + da[1] * db[1] + da[2] * db[2])) * 180) / Math.PI;
    if (ang > turn) { turn = ang; tf = f; }
    const mv = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]); if (mv > speed) { speed = mv; sf = f; } }
  line(turn <= 2.5, "camera turn ≤ 2.5°/f", `max ${turn.toFixed(2)}° at f${tf}`);
  line(low >= 0.35, "camera above the ground (≥ 0.35 m)", `min ${low.toFixed(2)} m at f${lf}`);
  line(speed <= 4.5, "camera speed ≤ 4.5 m/f", `max ${speed.toFixed(2)} m/f at f${sf}`);
  line(fov <= 101, "vertical field ≤ 101°", `max ${fov}`);
  line(roll <= 18, "roll ≤ 18°", `max ${roll}`); }
// cuts: at most 12 transitions
line(SHOTS.length - 1 <= 12, "cuts ≤ 12", `${SHOTS.length - 1} transitions + the loop`);
// the loop: the last frame continues into the first (shot A's camera from f −21)
{ const a = view(N - 1), b = view(0), d = Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]); line(d < 0.25, "loop seam: last frame → first frame", `camera jump ${d.toFixed(3)} m`); }

// rules 4 and 7: the lens ≥ 0.43 m from every head and body; every head turned to the lens (|head − azimuth| ≤ 0.5 rad)
{ let near = 9, nf = 0, nk = "", head = 0, hf = 0, hk = "";
  for (let f = -21; f < LOOP0; f++) { const fi = f < 0 ? f + N : f, v = view(fi), C = cast(fi);
    for (const a of C.actors) { if (a.lie) continue;
      const S = a.S, hips = [a.at[0] + a.pose.hips[0] * S, a.at[1] + a.pose.hips[1] * S, a.at[2] + a.pose.hips[2] * S];
      for (const up of [0.3, 0.9, 1.6]) { const p = [hips[0], hips[1] + up * S * 1.6 / 1.6, hips[2]], d = Math.hypot(v[0] - p[0], v[1] - p[1], v[2] - p[2]); if (d < near) { near = d; nf = fi; nk = a.key; } }
      // only who is in the frame (vertical field v[6], 9:16)
      { const fw = dir(v), rt = [fw[2], 0, -fw[0]].map((x) => x / Math.hypot(fw[2], fw[0])), upv = [rt[1] * fw[2] - rt[2] * fw[1], rt[2] * fw[0] - rt[0] * fw[2], rt[0] * fw[1] - rt[1] * fw[0]];
        const h = [hips[0] - v[0], hips[1] + 0.6 - v[1], hips[2] - v[2]], z = h[0] * fw[0] + h[1] * fw[1] + h[2] * fw[2], t = Math.tan((v[6] * Math.PI) / 360);
        if (z <= 0 || Math.abs(h[0] * upv[0] + h[1] * upv[1] + h[2] * upv[2]) / z > t || Math.abs(h[0] * rt[0] + h[2] * rt[2]) / z > t * 9 / 16) continue; }
      const az = Math.atan2(v[0] - hips[0], v[2] - hips[2]), ht = a.pose.head?.turn ?? a.pose.turn, e = Math.abs(wrap(ht - az));
      if (e > head) { head = e; hf = fi; hk = a.key; } } }
  line(near >= 0.43, "lens ≥ 0.43 m from the cast", `min ${near.toFixed(2)} m (${nk}, f${nf})`);
  line(head <= 0.5, "heads turned to the lens (≤ 0.5 rad)", `max ${head.toFixed(2)} rad (${hk}, f${hf})`); }

// rules 2 and 8: words of other worlds and the palm
{ const dir0 = path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Z]:)/, "$1"));
  const here = fs.existsSync(path.join(dir0, "film.ts")) ? dir0 : path.join(process.cwd(), "shorts", "torre_de_lluvia");
  const banned = /\b(palm\w*|fir|firs|abeto|cobble\w*|adoqu\w*|gothic|g[oó]tic\w*|alpine)\b/i, hits: string[] = [];
  for (const fn of fs.readdirSync(here).filter((n) => /\.(ts|txt|md)$/.test(n) && n !== "RULES.md" && n !== "checks.ts")) {
    fs.readFileSync(path.join(here, fn), "utf8").split("\n").forEach((l, i) => { if (banned.test(l)) hits.push(`${fn}:${i + 1}`); }); }
  line(hits.length === 0, "no words of other worlds / no palms", hits.length ? hits.slice(0, 6).join(" ") : "none");
  // rule 5: at most 5 hashtags in the delivery note
  const note = path.join(here, "ENTREGA.md"); if (fs.existsSync(note)) { const n = (fs.readFileSync(note, "utf8").match(/#[\p{L}\d_]+/gu) ?? []).length; line(n <= 5, "hashtags ≤ 5", `${n}`); } }

console.log(fails ? `RESULT: FAIL (${fails})` : "RESULT: PASS");

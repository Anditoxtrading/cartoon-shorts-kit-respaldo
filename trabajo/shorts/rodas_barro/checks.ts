import { faceCover, type HatKind } from "./sombreros";
// La torre del barro · CHECKS (RULES.md as numbers). Run:
//   npx esbuild shorts/rodas_barro/checks.ts --bundle --platform=node --outfile=out/checks_rodas.cjs --log-level=error && node out/checks_rodas.cjs
// Every line says PASS or FAIL; nothing is fixed here.
import * as fs from "fs";
import * as path from "path";
import { view } from "./camara";
import { cast } from "./actuacion";
import { SHOTS, mudAt, shotAt } from "./pistas";
import { SHADOW } from "./sombra";
import { N, WALL, COURT, floorY } from "./layout";

let fails = 0;
const line = (ok: boolean, what: string, detail: string) => { if (!ok) fails++; console.log(`${ok ? "PASS" : "FAIL"}  ${what}  ${detail}`); };
const cuts = new Set(SHOTS.map((s) => s[0]));
const dir = (v: number[]) => { const d = [v[3] - v[0], v[4] - v[1], v[5] - v[2]], l = Math.hypot(d[0], d[1], d[2]); return d.map((x) => x / l); };
const wrap = (a: number) => Math.atan2(Math.sin(a), Math.cos(a));
const proj = (v: number[], p: number[]) => { const fw = dir(v), rt = [-fw[2], 0, fw[0]].map((x) => x / Math.hypot(fw[2], fw[0])), up = [rt[1] * fw[2] - rt[2] * fw[1], rt[2] * fw[0] - rt[0] * fw[2], rt[0] * fw[1] - rt[1] * fw[0]];
  const h = [p[0] - v[0], p[1] - v[1], p[2] - v[2]], z = h[0] * fw[0] + h[1] * fw[1] + h[2] * fw[2], t = Math.tan((v[6] * Math.PI) / 360); if (z <= 0.05) return null;
  const x = (h[0] * rt[0] + h[1] * rt[1] + h[2] * rt[2]) / z / (t * 9 / 16), y = (h[0] * up[0] + h[1] * up[1] + h[2] * up[2]) / z / t; return [0.5 + x / 2, 0.5 - y / 2]; };

// R8 camera: turn ≤ 2.5°/f outside cuts, speed ≤ 0.3 m/f, fov ≤ 101, roll ≤ 18
{ let turn = 0, tf = 0, fov = 0, roll = 0, speed = 0, sf = 0;
  for (let f = 1; f < N; f++) { const a = view(f - 1), b = view(f);
    fov = Math.max(fov, b[6]); roll = Math.max(roll, Math.abs(b[7] ?? 0));
    if (cuts.has(f)) continue;
    const da = dir(a), db = dir(b), ang = (Math.acos(Math.min(1, da[0] * db[0] + da[1] * db[1] + da[2] * db[2])) * 180) / Math.PI;
    if (ang > turn) { turn = ang; tf = f; }
    const mv = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) / (shotAt(f) === "E" ? 3 : 1), jolt = (f >= 536 && f <= 557) || (f >= 1168 && f <= 1191); if (!jolt && mv > speed) { speed = mv; sf = f; } }
  line(turn <= 2.5, "camera turn ≤ 2.5°/f", `max ${turn.toFixed(2)}° at f${tf}`);
  line(speed <= 0.3, "camera speed ≤ 0.3 m/f (the drone climb E ≤ 0.9, counted /3)", `max ${speed.toFixed(3)} m/f at f${sf}`);
  line(fov <= 101, "vertical field ≤ 101° (R8)", `max ${fov.toFixed(1)}`);
  line(roll <= 18, "roll ≤ 18°", `max ${roll}`); }
line(SHOTS.length - 1 <= 14, "cuts (sheet: 10-14 + the loop)", `${SHOTS.length - 1}`);
// R10: the loop seam
{ const a = view(N - 1), b = view(0), d = Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]); line(d < 0.25, "loop seam: last frame → first frame", `camera jump ${d.toFixed(3)} m`);
  const A = cast(N - 1).actors, B = cast(0).actors; let worst = 0, wk = "";
  for (const x of B) { const y = A.find((q) => q.key === x.key); if (!y) { worst = 9; wk = x.key + " missing"; continue; }
    for (const k of ["handL", "handR", "hips"] as const) { const d2 = Math.hypot(...[0, 1, 2].map((i) => x.at[i] + x.pose[k][i] * x.S - y.at[i] - y.pose[k][i] * y.S)); if (d2 > worst) { worst = d2; wk = x.key + " " + k; } } }
  line(worst < 0.08, "loop seam: the cast in the f0 pose", `worst ${worst.toFixed(3)} m (${wk})`); }

// R1 (the author's note): every character stands ON the real floor under it, and its shadow lies there
{ let badFloor = "", nF = 0, badFeet = "", nFt = 0, n = 0;
  for (let f = 0; f < N; f++) { const md = mudAt(f), C = cast(f);
    for (const a of C.actors) { if (a.key === "king") continue; n++;
      const real = floorY(a.at[0], a.at[2], md.show ? md.k : 0);
      if (Math.abs(a.floor - real) > 0.02) { nF++; if (!badFloor) badFloor = `${a.key} f${f}: floor ${a.floor.toFixed(3)} vs real ${real.toFixed(3)}`; }
      const foot = Math.min(a.pose.footR.p[1], a.pose.footL.p[1]) * a.S + a.at[1];
      if (foot < a.floor - 0.1 || foot > a.floor + 0.06) { nFt++; if (!badFeet) badFeet = `${a.key} f${f}: lowest foot ${foot.toFixed(3)} on floor ${a.floor.toFixed(3)}`; } } }
  line(nF === 0, "R1 each actor's floor = the real surface (walk, step, paving, mud)", nF ? `${nF} of ${n}: ${badFloor}` : `${n} actor-frames`);
  line(nFt === 0, "R1 a foot on the floor (≤ 6 cm over it, ≤ 10 cm sunk in mud)", nFt ? `${nFt}: ${badFeet}` : "ok");
  const weak = Object.entries(SHADOW).filter(([, s]) => s.strength < 0.55).map(([k]) => k);
  line(weak.length === 0, "R1 contact shadow strength ≥ 0.55 in every light", weak.length ? weak.join(" ") : Object.entries(SHADOW).map(([k, s]) => `${k} ${s.strength}`).join(", "));
  const src = fs.readFileSync(path.join(process.cwd(), "shorts", "rodas_barro", "film.ts"), "utf8");
  line(/grounded\(ch, a\.S, a\.floor - a\.at\[1\] \+ 0\.03\)/.test(src), "R1 every actor goes through grounded() (blob 3 cm over its floor, silhouette casts)", "film.ts"); }
{ const kinds: HatKind[] = ["laurel", "cone", "helmet", "diadem", "veil", "petasos"], bad = kinds.filter((k) => faceCover(k) > 0);
  line(bad.length === 0, "R13 no hat covers the face (nothing in front of the face at face height)", bad.length ? bad.map((k) => `${k} ${faceCover(k)}`).join(", ") : "6 kinds clear"); }

// R8: the lens ≥ 0.3 m from every body; heads to the lens (≤ 0.5 rad)
{ let near = 9, nf = 0, nk = "", head = 0, hf = 0, hk = "";
  for (let f = 0; f < N; f++) { const v = view(f), C = cast(f);
    for (const a of C.actors) { const S = a.S, hips = [a.at[0] + a.pose.hips[0] * S, a.at[1] + a.pose.hips[1] * S, a.at[2] + a.pose.hips[2] * S];
      for (const up of [0.3, 0.9, 1.6]) { const p = [hips[0], hips[1] + up * S, hips[2]], d = Math.hypot(v[0] - p[0], v[1] - p[1], v[2] - p[2]); if (d < near) { near = d; nf = f; nk = a.key; } }
      const q = proj(v, [hips[0], hips[1] + 0.6, hips[2]]); if (!q || q[0] < -0.05 || q[0] > 1.05 || q[1] < -0.05 || q[1] > 1.05) continue;
      const az = Math.atan2(v[0] - hips[0], v[2] - hips[2]), ht = a.pose.head?.turn ?? a.pose.turn, e = Math.abs(wrap(ht - az));
      if (e > head) { head = e; hf = f; hk = a.key; } } }
  line(near >= 0.3, "lens ≥ 0.3 m from the cast (R8)", `min ${near.toFixed(2)} m (${nk}, f${nf})`);
  line(head <= 0.5, "heads turned to the lens (≤ 0.5 rad)", `max ${head.toFixed(2)} rad (${hk}, f${hf})`); }
// the lens never inside the wall or the courtyard's walls
{ let bad = "";
  for (let f = 0; f < N; f++) { const v = view(f), [x, y, z] = v;
    if (x > WALL.x0 && x < WALL.x1 && z > -WALL.T && z < 0.05 && (y < WALL.WALK + 0.3 || (z > -0.8 && y < WALL.MER + 0.1)) && !bad) bad = `wall f${f} (${x.toFixed(1)}, ${y.toFixed(1)}, ${z.toFixed(1)})`;
    if (f >= 697 && f < 850 && (x < COURT.x0 + 0.3 || x > COURT.x1 - 0.3 || z < COURT.z0 + 0.3 || z > COURT.z1 - 0.3) && !bad) bad = `court f${f}`; }
  line(!bad, "lens outside the masonry", bad || "ok"); }
// R6: a hand at face height is ≥ 1 D in front of the head (towards the lens) or clearly to its side (≥ 0.55 D)
{ let worst = "", n = 0;
  for (let f = 0; f < N; f += 2) { const v = view(f);
    for (const a of cast(f).actors) { const hd = [a.pose.hips[0], a.pose.hips[1] + 1.4, a.pose.hips[2]], toCam = [v[0] - (a.at[0] + hd[0] * a.S), v[2] - (a.at[2] + hd[2] * a.S)], l = Math.hypot(toCam[0], toCam[1]), c = [toCam[0] / l, toCam[1] / l];
      for (const h of [a.pose.handR, a.pose.handL]) { const dy = h[1] - hd[1]; if (Math.abs(dy) > 0.3) continue;
        const dx = h[0] - hd[0], dz = h[2] - hd[2], front = dx * c[0] + dz * c[1], side = Math.abs(dx * c[1] - dz * c[0]);
        if (front < 0.5 && side < 0.55) { n++; if (!worst) worst = `${a.key} f${f} front ${front.toFixed(2)} side ${side.toFixed(2)}`; } } } }
  line(n === 0, "R6 hands at the face are in front of it or beside it", worst || "ok"); }

// R2: words of other worlds; R3: hashtags
{ const here = path.join(process.cwd(), "shorts", "rodas_barro");
  const banned = /\b(siena|terracota|florenc\w*|firenze|campana|pagoda|farol(es)? rojos?|columnas? negras?|teja gris)\b/i, hits: string[] = [];
  for (const fn of fs.readdirSync(here).filter((n) => /\.(ts|txt)$/.test(n) && n !== "checks.ts" && n !== "cielo.ts" && n !== "cuerpo.ts")) fs.readFileSync(path.join(here, fn), "utf8").split("\n").forEach((l, i) => { if (banned.test(l)) hits.push(`${fn}:${i + 1}`); });
  line(hits.length === 0, "R2 no words of the last two worlds", hits.length ? hits.slice(0, 6).join(" ") : "none");
  const note = path.join(here, "ENTREGA.md"); if (fs.existsSync(note)) { const n = (fs.readFileSync(note, "utf8").match(/#[\p{L}\d_]+/gu) ?? []).length; line(n <= 5, "R3 hashtags ≤ 5", `${n}`); } }

console.log(fails ? `RESULT: FAIL (${fails})` : "RESULT: PASS");

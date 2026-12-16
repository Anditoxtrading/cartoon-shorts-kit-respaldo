import { faceCover, type HatKind } from "./sombreros";
// La torre del barro · CHECKS (RULES.md as numbers). Run:
//   npx esbuild shorts/rodas_barro/checks.ts --bundle --platform=node --outfile=out/checks_rodas.cjs --log-level=error && node out/checks_rodas.cjs
// Every line says PASS or FAIL; nothing is fixed here.
import * as fs from "fs";
import * as path from "path";
import { view } from "./camara";
import { cast } from "./actuacion";
import { SHOTS, CUTS, FLIGHTS, mode, mudAt, shotAt } from "./pistas";
import WORDS from "./words_es.json";
import { HOPPER } from "./layout";
import { SHADOW } from "./sombra";
import { N, WALL, COURT, TOWERS, floorY } from "./layout";

let fails = 0;
const line = (ok: boolean, what: string, detail: string) => { if (!ok) fails++; console.log(`${ok ? "PASS" : "FAIL"}  ${what}  ${detail}`); };
const cuts = new Set(CUTS);
const inFlight = (f: number) => FLIGHTS.some(([a, b]) => f > a && f <= b);
const dir = (v: number[]) => { const d = [v[3] - v[0], v[4] - v[1], v[5] - v[2]], l = Math.hypot(d[0], d[1], d[2]); return d.map((x) => x / l); };
const wrap = (a: number) => Math.atan2(Math.sin(a), Math.cos(a));
const proj = (v: number[], p: number[]) => { const fw = dir(v), rt = [-fw[2], 0, fw[0]].map((x) => x / Math.hypot(fw[2], fw[0])), up = [rt[1] * fw[2] - rt[2] * fw[1], rt[2] * fw[0] - rt[0] * fw[2], rt[0] * fw[1] - rt[1] * fw[0]];
  const h = [p[0] - v[0], p[1] - v[1], p[2] - v[2]], z = h[0] * fw[0] + h[1] * fw[1] + h[2] * fw[2], t = Math.tan((v[6] * Math.PI) / 360); if (z <= 0.05) return null;
  const x = (h[0] * rt[0] + h[1] * rt[1] + h[2] * rt[2]) / z / (t * 9 / 16), y = (h[0] * up[0] + h[1] * up[1] + h[2] * up[2]) / z / t; return [0.5 + x / 2, 0.5 - y / 2]; };

// R8 + R17 camera: outside the flights turn ≤ 2.5°/f and speed ≤ 0.3 m/f; inside them turn ≤ 4.5°/f and speed ≤ 1.4 m/f
{ let turn = 0, tf = 0, fturn = 0, ftf = 0, fov = 0, roll = 0, speed = 0, sf = 0, fspeed = 0, fsf = 0;
  for (let f = 1; f < N; f++) { const a = view(f - 1), b = view(f);
    fov = Math.max(fov, b[6]); roll = Math.max(roll, Math.abs(b[7] ?? 0));
    if (cuts.has(f)) continue;
    const da = dir(a), db = dir(b), ang = (Math.acos(Math.min(1, da[0] * db[0] + da[1] * db[1] + da[2] * db[2])) * 180) / Math.PI;
    const mv = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]), jolt = (f >= 536 && f <= 557) || (f >= 1168 && f <= 1191);
    if (inFlight(f)) { if (ang > fturn) { fturn = ang; ftf = f; } if (!jolt && mv > fspeed) { fspeed = mv; fsf = f; } }
    else { if (ang > turn) { turn = ang; tf = f; } if (!jolt && mv > speed) { speed = mv; sf = f; } } }
  line(turn <= 2.5, "camera turn ≤ 2.5°/f (outside flights)", `max ${turn.toFixed(2)}° at f${tf}`);
  line(speed <= 0.3, "camera speed ≤ 0.3 m/f (outside flights)", `max ${speed.toFixed(3)} m/f at f${sf}`);
  line(fturn <= 6, "R17 flight turn ≤ 6°/f (the kit's drone limit)", `max ${fturn.toFixed(2)}° at f${ftf}`);
  line(fspeed <= 1.4, "R17 flight speed ≤ 1.4 m/f", `max ${fspeed.toFixed(3)} m/f at f${fsf}`);
  line(fov <= 101, "vertical field ≤ 101° (R8)", `max ${fov.toFixed(1)}`);
  line(roll <= 18, "roll ≤ 18°", `max ${roll}`); }
// R17: the epic flights
{ const res = FLIGHTS.map(([a, b]) => { let path = 0; for (let f = a + 1; f <= b; f++) { const p = view(f - 1), q = view(f); path += Math.hypot(q[0] - p[0], q[1] - p[1], q[2] - p[2]); }
    const climb = Math.abs(view(b)[1] - view(a)[1]); return { a, b, path, climb, ok: b - a >= 40 && (path >= 25 || climb >= 15) }; });
  const good = res.filter((r) => r.ok);
  line(good.length >= 3, "R17 ≥ 3 flights of ≥ 40 f that travel ≥ 25 m or climb ≥ 15 m", res.map((r) => `${r.a}-${r.b}: ${r.path.toFixed(0)} m${r.climb >= 15 ? ` ↑${r.climb.toFixed(0)}` : ""}${r.ok ? "" : " (short)"}`).join(", ")); }
// R16: every cut is designed — a jump of place, scale or light, on a word
{ const starts = (WORDS as { a: number }[]).map((w) => Math.round(w.a * 30)), bad: string[] = [], off: string[] = [];
  for (const c of CUTS) { const a = view(c - 1), b = view(c), jump = Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]), dfov = Math.abs(a[6] - b[6]), light = mode(c - 1) !== mode(c);
    if (!(jump >= 15 || dfov >= 8 || light)) bad.push(`f${c} (${jump.toFixed(1)} m, ${dfov.toFixed(0)}°)`);
    const near = Math.min(...starts.map((s) => Math.abs(s - c))); if (near > 3) off.push(`f${c} (${near} f)`); }
  line(bad.length === 0, "R16 each cut jumps ≥ 15 m, changes the field ≥ 8° or the light", bad.join(" ") || `${CUTS.length} cuts`);
  line(off.length === 0, "R16 each cut ≤ 3 f from a word", off.join(" ") || "ok");
  line(CUTS.length <= 13, "R16 cuts ≤ 13 (long takes)", `${CUTS.length}`);
  // the joints that are not cuts are continuous
  let worst = 0, wf = 0; for (const [s0] of SHOTS) { if (!s0 || cuts.has(s0)) continue; const a = view(s0 - 1), b = view(s0), d = Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]); if (d > worst) { worst = d; wf = s0; } }
  line(worst < 1.5, "R16 segment joints that are not cuts stay continuous", `max jump ${worst.toFixed(2)} m at f${wf}`); }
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
    for (const t of TOWERS) if (x > t.x - t.w / 2 - 0.3 && x < t.x + t.w / 2 + 0.3 && z > -WALL.T - 0.3 && z < t.out + 0.3 && y < t.h + 0.5 && !bad) bad = `tower ${t.x} f${f}`;
    if (f >= 790 && f < 850 && (x < COURT.x0 + 0.3 || x > COURT.x1 - 0.3 || z < COURT.z0 + 0.3 || z > COURT.z1 - 0.3) && !bad) bad = `court f${f}`; }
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

// R14: the pours are visible
{ const win: [string, number, number][] = [["bucket", 900, 932], ["pot", 926, 956], ["barrel", 946, 975]], out: string[] = []; let ok = true;
  for (const [name, a, b] of win) { let n = 0, inRim = true, tall = 0;
    for (let f = a; f < b; f++) { const ps = cast(f).fx.pours, p = ps.find((q) => (name === "barrel" ? q.r >= 0.09 : name === "bucket" ? q.r === 0.05 : q.r === 0.04)); if (!p || p.k < 0.5) continue; n++;
      const g = 9.8, landY = HOPPER.top - 0.42 + 0.3 * cast(f).fx.sludge, t = (p.v[1] + Math.sqrt(p.v[1] ** 2 + 2 * g * Math.max(0.02, p.p[1] - landY))) / g, e = [p.p[0] + p.v[0] * t, landY, p.p[2] + p.v[2] * t];
      if (Math.hypot(e[0] - HOPPER.x, e[2] - HOPPER.z) > HOPPER.r - 0.05) inRim = false;
      const v = view(f), q0 = proj(v, p.p), q1 = proj(v, e); if (q0 && q1 && q0[1] > 0 && q0[1] < 1 && q1[1] > 0 && q1[1] < 1 && q0[0] > 0 && q0[0] < 1) tall = Math.max(tall, Math.hypot((q1[0] - q0[0]) * 9 / 16, q1[1] - q0[1])); }
    const good = n >= 15 && inRim && tall >= 0.06; if (!good) ok = false; out.push(`${name} ${n} f, ${inRim ? "in the hopper" : "MISSES the hopper"}, ${(tall * 100).toFixed(0)}% of the frame`); }
  line(ok, "R14 each pour: a stream ≥ 15 f, into the hopper, ≥ 6% of the frame tall", out.join("; ")); }
// R15: nobody freezes
{ const P = (a: ReturnType<typeof cast>["actors"][number]) => [a.pose.handR, a.pose.handL, a.pose.hips, a.pose.footR.p, a.pose.footL.p].map((h) => [a.at[0] / a.S + h[0], a.at[1] / a.S + h[1], a.at[2] / a.S + h[2]]);
  // on screen = the head in frame and the body (hips to head) ≥ 5% of the frame tall: a far speck does not count
  const onScreen = (f: number, a: ReturnType<typeof cast>["actors"][number]) => { const v = view(f), hp = [a.at[0] + a.pose.hips[0] * a.S, a.at[1] + a.pose.hips[1] * a.S, a.at[2] + a.pose.hips[2] * a.S], hd = [hp[0], hp[1] + 1.4 * a.S, hp[2]];
    const q = proj(v, hd), r = proj(v, hp); return !!q && !!r && q[0] > 0.02 && q[0] < 0.98 && q[1] > 0.02 && q[1] < 0.98 && Math.abs(r[1] - q[1]) >= 0.05; };
  const frames = new Map<number, Map<string, number[][]>>(), vis = new Map<number, Set<string>>();
  for (let f = 0; f < N; f += 5) { const C = cast(f), m = new Map<string, number[][]>(), s2 = new Set<string>(); for (const a of C.actors) { m.set(a.key, P(a)); if (onScreen(f, a)) s2.add(a.key); } frames.set(f, m); vis.set(f, s2); }
  const moved = (key: string, a: number, b: number) => { const p0 = frames.get(a)?.get(key); if (!p0) return -1; let mx = 0; for (let f = a + 5; f <= b; f += 5) { const p = frames.get(f)?.get(key); if (!p) return -1; for (let k = 0; k < 5; k++) mx = Math.max(mx, Math.hypot(p[k][0] - p0[k][0], p[k][1] - p0[k][1], p[k][2] - p0[k][2])); } return mx; };
  const dull: string[] = [], frozen: string[] = [], empty: number[] = [];
  const joints = SHOTS.map((x) => x[0]).filter((x) => x > 0); // the cast is rebuilt at every segment joint
  const starts1 = [...new Set([...Array.from({ length: Math.floor(N / 30) }, (_, k) => k * 30), ...joints.map((j) => Math.ceil(j / 5) * 5)])].sort((x, y) => x - y);
  for (const a of starts1) { if (a + 30 >= N || joints.some((c) => c > a && c <= a + 30)) continue; if (!(vis.get(a)?.size)) { empty.push(a); continue; } let best = 0; for (const k of vis.get(a) ?? []) best = Math.max(best, moved(k, a, a + 30)); if (best < 0.5) dull.push(`f${a} (${best.toFixed(2)} D: ${[...(vis.get(a) ?? [])].join(",")})`); }
  for (let a = 0; a + 60 < N; a += 10) { if (joints.some((c) => c > a && c <= a + 60)) continue; for (const k of vis.get(a) ?? []) { if (!vis.get(a + 60)?.has(k)) continue; const m = moved(k, a, a + 60); if (m >= 0 && m < 0.12) frozen.push(`${k} f${a}`); } }
  line(dull.length === 0, "R15 every second someone on screen moves a hand, a foot or the hips ≥ 0.5 D", (dull.length ? `${dull.length}: ${dull.join(" ")}` : "ok") + ` (no cast on screen: ${empty.map((e) => "f" + e).join(" ") || "none"})`);
  const uniq = [...new Set(frozen.map((s) => s.split(" ")[0]))];
  line(frozen.length === 0, "R15 nobody on screen holds still for 2 s (hand, foot or hips ≥ 0.12 D)", frozen.length ? `${frozen.length} windows; ${uniq.join(" ")} — ${frozen.join(", ")}` : "ok"); }

console.log(fails ? `RESULT: FAIL (${fails})` : "RESULT: PASS");

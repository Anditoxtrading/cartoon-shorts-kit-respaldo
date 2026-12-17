// Carta canta · CHECKS (RULES.md as numbers). Run:
//   npx esbuild shorts/carta_canta/checks.ts --bundle --platform=node --outfile=out/checks_carta.cjs --log-level=error && node out/checks_carta.cjs
// Every line says PASS or FAIL; nothing is fixed here.
import * as fs from "fs";
import * as path from "path";
import { view } from "./camara";
import { cast } from "./actuacion";
import { SHOTS, CUTS, FLIGHTS, SWAPS, mode, shotAt } from "./pistas";
import WORDS from "./words_es.json";
import { SHADOW } from "./sombra";
import { faceCover, type HatKind } from "./sombreros";
import { N, WALL, PATIO, ZAGUAN, floorY } from "./layout";

let fails = 0;
const line = (ok: boolean, what: string, detail: string) => { if (!ok) fails++; console.log(`${ok ? "PASS" : "FAIL"}  ${what}  ${detail}`); };
const cuts = new Set(CUTS);
const inFlight = (f: number) => FLIGHTS.some(([a, b]) => f > a && f <= b);
const dir = (v: number[]) => { const d = [v[3] - v[0], v[4] - v[1], v[5] - v[2]], l = Math.hypot(d[0], d[1], d[2]); return d.map((x) => x / l); };
const wrap = (a: number) => Math.atan2(Math.sin(a), Math.cos(a));
const proj = (v: number[], p: number[]) => { const fw = dir(v), rt = [-fw[2], 0, fw[0]].map((x) => x / Math.hypot(fw[2], fw[0])), up = [rt[1] * fw[2] - rt[2] * fw[1], rt[2] * fw[0] - rt[0] * fw[2], rt[0] * fw[1] - rt[1] * fw[0]];
  const h = [p[0] - v[0], p[1] - v[1], p[2] - v[2]], z = h[0] * fw[0] + h[1] * fw[1] + h[2] * fw[2], t = Math.tan((v[6] * Math.PI) / 360); if (z <= 0.05) return null;
  const x = (h[0] * rt[0] + h[1] * rt[1] + h[2] * rt[2]) / z / (t * 9 / 16), y = (h[0] * up[0] + h[1] * up[1] + h[2] * up[2]) / z / t; return [0.5 + x / 2, 0.5 - y / 2]; };
const casts = Array.from({ length: N }, (_, f) => cast(f)), views = Array.from({ length: N }, (_, f) => view(f));

// R8 + R17 camera: outside the flights turn ≤ 2.5°/f and speed ≤ 0.3 m/f; inside them turn ≤ 6°/f and speed ≤ 1.4 m/f
{ let turn = 0, tf = 0, fturn = 0, ftf = 0, fov = 0, roll = 0, speed = 0, sf = 0, fspeed = 0, fsf = 0;
  for (let f = 1; f < N; f++) { const a = views[f - 1], b = views[f];
    fov = Math.max(fov, b[6]); roll = Math.max(roll, Math.abs(b[7] ?? 0));
    if (cuts.has(f)) continue;
    const da = dir(a), db = dir(b), ang = (Math.acos(Math.min(1, da[0] * db[0] + da[1] * db[1] + da[2] * db[2])) * 180) / Math.PI;
    const mv = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]), jolt = f >= 784 && f <= 798;
    if (inFlight(f)) { if (ang > fturn) { fturn = ang; ftf = f; } if (!jolt && mv > fspeed) { fspeed = mv; fsf = f; } }
    else { if (ang > turn) { turn = ang; tf = f; } if (!jolt && mv > speed) { speed = mv; sf = f; } } }
  line(turn <= 2.5, "camera turn ≤ 2.5°/f (outside flights)", `max ${turn.toFixed(2)}° at f${tf}`);
  line(speed <= 0.3, "camera speed ≤ 0.3 m/f (outside flights)", `max ${speed.toFixed(3)} m/f at f${sf}`);
  line(fturn <= 6, "R17 flight turn ≤ 6°/f", `max ${fturn.toFixed(2)}° at f${ftf}`);
  line(fspeed <= 1.4, "R17 flight speed ≤ 1.4 m/f", `max ${fspeed.toFixed(3)} m/f at f${fsf}`);
  line(fov <= 101, "vertical field ≤ 101° (R8)", `max ${fov.toFixed(1)}`);
  line(roll <= 18, "roll ≤ 18°", `max ${roll}`); }
// R13/R17: the epic flights (≥ 40 f that travel ≥ 25 m, climb ≥ 15 m or turn ≥ 270° round the cast)
{ const res = FLIGHTS.map(([a, b]) => { let p = 0, yaw = 0; for (let f = a + 1; f <= b; f++) { const u = views[f - 1], q = views[f]; p += Math.hypot(q[0] - u[0], q[1] - u[1], q[2] - u[2]);
      yaw += wrap(Math.atan2(q[3] - q[0], q[5] - q[2]) - Math.atan2(u[3] - u[0], u[5] - u[2])); }
    const climb = Math.abs(Math.max(...views.slice(a, b + 1).map((v) => v[1])) - views[a][1]), turnD = Math.abs(yaw) * 180 / Math.PI;
    return { a, b, p, climb, turnD, ok: b - a >= 40 && (p >= 25 || climb >= 15 || turnD >= 270) }; });
  line(res.filter((r) => r.ok).length >= 3, "R13 ≥ 3 epic flights", res.map((r) => `${r.a}-${r.b}: ${r.p.toFixed(0)} m ↑${r.climb.toFixed(0)} ⟲${r.turnD.toFixed(0)}°${r.ok ? " ✓" : ""}`).join(", ")); }
// R13: every cut is designed — a jump of place, scale or light, on a word; joints that are not cuts are continuous
{ const starts = (WORDS as { a: number }[]).map((w) => Math.round(w.a * 30)), bad: string[] = [], off: string[] = [];
  for (const c of CUTS) { const a = views[c - 1], b = views[c], jump = Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]), dfov = Math.abs(a[6] - b[6]), light = mode(c - 1) !== mode(c);
    if (!(jump >= 15 || dfov >= 8 || light)) bad.push(`f${c} (${jump.toFixed(1)} m, ${dfov.toFixed(0)}°)`);
    const near = Math.min(...starts.map((s) => Math.abs(s - c))); if (near > 3) off.push(`f${c} (${near} f)`); }
  line(bad.length === 0, "R13 each cut jumps ≥ 15 m, changes the field ≥ 8° or the light", bad.join(" ") || `${CUTS.length} cuts`);
  line(off.length === 0, "R13 each cut ≤ 3 f from a word", off.join(" ") || "ok");
  line(CUTS.length <= 12, "cuts ≤ 12", `${CUTS.length}`);
  let worst = 0, wf = 0; for (const [s0] of SHOTS) { if (!s0 || cuts.has(s0)) continue; const a = views[s0 - 1], b = views[s0], d = Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]); if (d > worst) { worst = d; wf = s0; } }
  line(worst < 1.5, "segment joints that are not cuts stay continuous (camera)", `max jump ${worst.toFixed(2)} m at f${wf}`);
  // nobody and nothing pops between two frames of one take
  let pa = 0, paw = "", pp = 0, ppw = "";
  for (let f = 1; f < N; f++) { if (cuts.has(f) || SWAPS.includes(f)) continue; const A = casts[f - 1], Bc = casts[f];
    for (const x of Bc.actors) { const y = A.actors.find((q) => q.key === x.key); if (!y) continue; const d = Math.hypot(x.at[0] + x.pose.hips[0] * x.S - y.at[0] - y.pose.hips[0] * y.S, x.at[2] + x.pose.hips[2] * x.S - y.at[2] - y.pose.hips[2] * y.S); if (d > pa) { pa = d; paw = `${x.key} f${f}`; } }
    for (const x of Bc.props) { if (/^toss|^r[12]_|heap/.test(x.key) || (x.key === "L1" && f >= 298 && f <= 307)) continue; const y = A.props.find((q) => q.key === x.key); if (!y) continue; const d = Math.hypot(x.pos[0] - y.pos[0], x.pos[1] - y.pos[1], x.pos[2] - y.pos[2]); if (d > pp) { pp = d; ppw = `${x.key} f${f}`; } } }
  line(pa < 0.12, "no actor jumps between frames of one take (hips ≤ 12 cm/f)", `max ${pa.toFixed(3)} m (${paw})`);
  line(pp < 0.3, "no prop jumps between frames of one take (≤ 30 cm/f)", `max ${pp.toFixed(3)} m (${ppw})`); }
// R11: the loop seam
{ const a = views[N - 1], b = views[0], d = Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]); line(d < 0.25, "R11 loop seam: last frame → first frame", `camera jump ${d.toFixed(3)} m`);
  const A = casts[N - 1].actors, Bc = casts[0].actors; let worst = 0, wk = "";
  for (const x of Bc) { const y = A.find((q) => q.key === x.key); if (!y) { worst = 9; wk = x.key + " missing"; continue; }
    for (const k of ["handL", "handR", "hips"] as const) { const d2 = Math.hypot(...[0, 1, 2].map((i) => x.at[i] + x.pose[k][i] * x.S - y.at[i] - y.pose[k][i] * y.S)); if (d2 > worst) { worst = d2; wk = x.key + " " + k; } } }
  line(worst < 0.1, "R11 loop seam: the cast in the f0 pose", `worst ${worst.toFixed(3)} m (${wk})`); }

// R1: every character stands ON the real floor under it, and its shadow lies there
{ let badFloor = "", nF = 0, badFeet = "", nFt = 0, n = 0;
  for (let f = 0; f < N; f++) for (const a of casts[f].actors) { n++;
    const real = floorY(a.at[0], a.at[2]);
    if (Math.abs(a.floor - real) > 0.02) { nF++; if (!badFloor) badFloor = `${a.key} f${f}: floor ${a.floor.toFixed(3)} vs real ${real.toFixed(3)}`; }
    const foot = Math.min(a.pose.footR.p[1], a.pose.footL.p[1]) * a.S + a.at[1], hop = f >= 776 && f <= 800;
    if (foot < a.floor - 0.05 || (foot > a.floor + 0.06 && !hop && !(f >= 1250 && f < 1280))) { nFt++; if (!badFeet) badFeet = `${a.key} f${f}: lowest foot ${foot.toFixed(3)} on floor ${a.floor.toFixed(3)}`; } }
  line(nF === 0, "R1 each actor's floor = the real surface", nF ? `${nF} of ${n}: ${badFloor}` : `${n} actor-frames`);
  line(nFt === 0, "R1 a foot on the floor (≤ 6 cm over it; hops and the fall excepted)", nFt ? `${nFt}: ${badFeet}` : "ok");
  const src = fs.readFileSync(path.join(process.cwd(), "shorts", "carta_canta", "film.ts"), "utf8");
  line(/grounded\(ch, a\.S, a\.floor - a\.at\[1\] \+ 0\.03\)/.test(src), "R1 every actor goes through grounded()", "film.ts");
  line(Object.values(SHADOW).every((s) => s.strength >= 0.55), "R1 contact shadow strength ≥ 0.55", Object.entries(SHADOW).map(([k, s]) => `${k} ${s.strength}`).join(", ")); }
{ const kinds: HatKind[] = ["llauto", "chullo", "sombrero", "gorra", "petasos"], bad = kinds.filter((k) => faceCover(k) > 0);
  line(bad.length === 0, "R12 no hat covers the face", bad.length ? bad.map((k) => `${k} ${faceCover(k)}`).join(", ") : `${kinds.length} kinds clear`); }

// R8: the lens ≥ 0.3 m from every body; heads to the lens (≤ 0.5 rad); never inside the adobe
{ let near = 9, nf = 0, nk = "", head = 0, hf = 0, hk = "";
  for (let f = 0; f < N; f++) { const v = views[f];
    for (const a of casts[f].actors) { const S = a.S, hips = [a.at[0] + a.pose.hips[0] * S, a.at[1] + a.pose.hips[1] * S, a.at[2] + a.pose.hips[2] * S];
      for (const up of [0.3, 0.9, 1.6]) { const p = [hips[0], hips[1] + up * S, hips[2]], d = Math.hypot(v[0] - p[0], v[1] - p[1], v[2] - p[2]); if (d < near) { near = d; nf = f; nk = a.key; } }
      const q = proj(v, [hips[0], hips[1] + 0.6, hips[2]]); if (!q || q[0] < -0.05 || q[0] > 1.05 || q[1] < -0.05 || q[1] > 1.05) continue;
      const az = Math.atan2(v[0] - hips[0], v[2] - hips[2]), ht = a.pose.head?.turn ?? a.pose.turn, e = Math.abs(wrap(ht - az));
      if (e > head) { head = e; hf = f; hk = a.key; } } }
  line(near >= 0.3, "R8 lens ≥ 0.3 m from the cast", `min ${near.toFixed(2)} m (${nk}, f${nf})`);
  line(head <= 0.5, "R9 heads turned to the lens (≤ 0.5 rad)", `max ${head.toFixed(2)} rad (${hk}, f${hf})`);
  let bad = "";
  for (let f = 0; f < N; f++) { const [x, y, z] = views[f];
    if (x > WALL.x - WALL.t - 0.15 && x < WALL.x + 0.15 && z > WALL.z0 - 0.15 && z < WALL.z1 + 0.15 && y < WALL.h + 0.25 && !bad) bad = `paredon f${f} (${x.toFixed(2)}, ${y.toFixed(2)}, ${z.toFixed(2)})`;
    if (shotAt(f) >= "M" && shotAt(f) <= "U" && shotAt(f) !== "Q" && shotAt(f) !== "S" && (x < PATIO.x0 + 0.3 || x > PATIO.x1 - 0.3 || z < PATIO.z0 + 0.3 || z > PATIO.z1 - 0.3) && !bad) bad = `patio f${f} (${x.toFixed(1)}, ${z.toFixed(1)})`; }
  line(!bad, "R8 lens never inside the adobe", bad || "ok"); void ZAGUAN; }
// R7: a hand at face height is ≥ 1 D in front of the head or clearly to its side
{ let worst = "", n = 0;
  for (let f = 0; f < N; f += 2) { const v = views[f];
    for (const a of casts[f].actors) { const hd = [a.pose.hips[0], a.pose.hips[1] + 1.4, a.pose.hips[2]], toCam = [v[0] - (a.at[0] + hd[0] * a.S), v[2] - (a.at[2] + hd[2] * a.S)], l = Math.hypot(toCam[0], toCam[1]), c = [toCam[0] / l, toCam[1] / l];
      for (const h of [a.pose.handR, a.pose.handL]) { const dy = h[1] - hd[1]; if (Math.abs(dy) > 0.3) continue;
        const dx = h[0] - hd[0], dz = h[2] - hd[2], front = dx * c[0] + dz * c[1], side = Math.abs(dx * c[1] - dz * c[0]);
        if (front < 0.5 && side < 0.55) { n++; if (!worst) worst = `${a.key} f${f} front ${front.toFixed(2)} side ${side.toFixed(2)}`; } } } }
  line(n === 0, "R7 hands at the face are in front of it or beside it", worst || "ok"); }
// R3: hashtags
{ const note = path.join(process.cwd(), "shorts", "carta_canta", "ENTREGA.md"); if (fs.existsSync(note)) { const n = (fs.readFileSync(note, "utf8").match(/#[\p{L}\d_]+/gu) ?? []).length; line(n <= 5, "R3 hashtags ≤ 5", `${n}`); } }
// R13: the melon bursts are visible (juice and seeds, twice)
{ const n = casts.filter((c) => c.fx.bursts.some((b) => b.age >= 0 && b.age < 20)).length; line(n >= 30, "R13 the cracked melons burst on screen (juice + seeds)", `${n} frames`); }
// R15: in the orbit both baskets are in frame with their melons (5 and 4)
{ let ok = 0; for (let f = 830; f < 905; f++) { const v = views[f], bs = casts[f].props.filter((p) => p.kind === "basket"); if (bs.length === 2 && bs.every((b) => { const q = proj(v, [b.pos[0], b.pos[1] + 0.4, b.pos[2]]); return q && q[0] > 0.08 && q[0] < 0.92 && q[1] > 0.1 && q[1] < 0.66; }) && bs.map((b) => b.n).sort().join() === "4,5") ok++; }
  line(ok >= 60, "R15 both baskets (5 and 4) in frame, above the caption band, through the orbit", `${ok} of 75 frames`); }
// R14: the letter ≥ 8 % of the frame wide where the sentence is about it (hook, the ear, the hiding)
{ const at = [0, 40, 720, 760, 1850], out: string[] = []; let ok = true;
  for (const f of at) { const v = views[f], l = casts[f].props.find((p) => p.key === "L1"); if (!l) { ok = false; out.push(`f${f} none`); continue; }
    const a = proj(v, [l.pos[0] - 0.16, l.pos[1], l.pos[2]]), b = proj(v, [l.pos[0] + 0.16, l.pos[1], l.pos[2]]), c2 = proj(v, [l.pos[0], l.pos[1], l.pos[2] - 0.16]), d = proj(v, [l.pos[0], l.pos[1], l.pos[2] + 0.16]);
    const w = Math.max(a && b ? Math.abs(a[0] - b[0]) : 0, c2 && d ? Math.abs(c2[0] - d[0]) : 0); if (w < 0.08) ok = false; out.push(`f${f} ${(w * 100).toFixed(0)}%`); }
  line(ok, "R14 the letter ≥ 8 % of the width", out.join(", ")); }
// R13: nobody freezes
{ const P = (a: ReturnType<typeof cast>["actors"][number]) => [a.pose.handR, a.pose.handL, a.pose.hips, a.pose.footR.p, a.pose.footL.p].map((h) => [a.at[0] / a.S + h[0], a.at[1] / a.S + h[1], a.at[2] / a.S + h[2]]);
  const onScreen = (f: number, a: ReturnType<typeof cast>["actors"][number]) => { const v = views[f], hp = [a.at[0] + a.pose.hips[0] * a.S, a.at[1] + a.pose.hips[1] * a.S, a.at[2] + a.pose.hips[2] * a.S], hd = [hp[0], hp[1] + 1.4 * a.S, hp[2]];
    const q = proj(v, hd), r = proj(v, hp); return !!q && !!r && q[0] > 0.02 && q[0] < 0.98 && q[1] > 0.02 && q[1] < 0.98 && Math.abs(r[1] - q[1]) >= 0.05; };
  const frames = new Map<number, Map<string, number[][]>>(), vis = new Map<number, Set<string>>();
  for (let f = 0; f < N; f += 5) { const C = casts[f], m = new Map<string, number[][]>(), s2 = new Set<string>(); for (const a of C.actors) { m.set(a.key, P(a)); if (onScreen(f, a)) s2.add(a.key); } frames.set(f, m); vis.set(f, s2); }
  const moved = (key: string, a: number, b: number) => { const p0 = frames.get(a)?.get(key); if (!p0) return -1; let mx = 0; for (let f = a + 5; f <= b; f += 5) { const p = frames.get(f)?.get(key); if (!p) return -1; for (let k = 0; k < 5; k++) mx = Math.max(mx, Math.hypot(p[k][0] - p0[k][0], p[k][1] - p0[k][1], p[k][2] - p0[k][2])); } return mx; };
  const frozen: string[] = [];
  for (let a = 0; a + 60 < N; a += 10) { if (CUTS.some((c) => c > a && c <= a + 60)) continue; for (const k of vis.get(a) ?? []) { if (!vis.get(a + 60)?.has(k)) continue; const m = moved(k, a, a + 60); if (m >= 0 && m < 0.12) frozen.push(`${k} f${a}`); } }
  const uniq = [...new Set(frozen.map((s) => s.split(" ")[0]))];
  line(frozen.length === 0, "R13 nobody on screen holds still for 2 s", frozen.length ? `${frozen.length} windows; ${uniq.join(" ")} — ${frozen.slice(0, 8).join(", ")}` : "ok"); }

console.log(fails ? `RESULT: FAIL (${fails})` : "RESULT: PASS");

// Los elefantes de Metelo · CHECKS (RULES.md as numbers). Run:
//   npx esbuild shorts/elefantes_metelo/checks.ts --bundle --platform=node --outfile=out/checks_elef.cjs --log-level=error && node out/checks_elef.cjs
// Every line says PASS or FAIL; nothing is fixed here.
import * as fs from "fs";
import * as path from "path";
import { view } from "./camara";
import { cast } from "./actuacion";
import { SHOTS, CUTS, FLIGHTS, mode } from "./pistas";
import WORDS from "./words_es.json";
import { SHADOW } from "./sombra";
import { faceCover, type HatKind } from "./sombreros";
import { N, groundY } from "./layout";
import { GENERAL, LEGION, MARINERO, MERCADERES, CUIDADORES, CAMPESINOS } from "./reparto";

let fails = 0;
const line = (ok: boolean, what: string, detail: string) => { if (!ok) fails++; console.log(`${ok ? "PASS" : "FAIL"}  ${what}  ${detail}`); };
const cuts = new Set(CUTS);
const flightOf = (f: number) => FLIGHTS.find(([a, b]) => f > a && f <= b);
const dir = (v: number[]) => { const d = [v[3] - v[0], v[4] - v[1], v[5] - v[2]], l = Math.hypot(d[0], d[1], d[2]); return d.map((x) => x / l); };
const wrap = (a: number) => Math.atan2(Math.sin(a), Math.cos(a));
const proj = (v: number[], p: number[]) => { const fw = dir(v), rt = [-fw[2], 0, fw[0]].map((x) => x / Math.hypot(fw[2], fw[0])), up = [rt[1] * fw[2] - rt[2] * fw[1], rt[2] * fw[0] - rt[0] * fw[2], rt[0] * fw[1] - rt[1] * fw[0]];
  const h = [p[0] - v[0], p[1] - v[1], p[2] - v[2]], z = h[0] * fw[0] + h[1] * fw[1] + h[2] * fw[2], t = Math.tan((v[6] * Math.PI) / 360); if (z <= 0.05) return null;
  const x = (h[0] * rt[0] + h[1] * rt[1] + h[2] * rt[2]) / z / ((t * 9) / 16), y = (h[0] * up[0] + h[1] * up[1] + h[2] * up[2]) / z / t; return [0.5 + x / 2, 0.5 - y / 2]; };
const casts = Array.from({ length: N }, (_, f) => cast(f)), views = Array.from({ length: N }, (_, f) => view(f));
type A = ReturnType<typeof cast>["actors"][number];
const W = (a: A, k: "hips" | "handR" | "handL") => [0, 1, 2].map((i) => a.at[i] + a.pose[k][i] * a.S);
const inFrame = (q: number[] | null) => !!q && q[0] > 0 && q[0] < 1 && q[1] > 0 && q[1] < 1;

// R8 camera
{ let turn = 0, tf = 0, fturn = 0, ftf = 0, fov = 0, roll = 0, fspeed = 0, fsf = 0;
  for (let f = 1; f < N; f++) { const a = views[f - 1], b = views[f];
    fov = Math.max(fov, b[6]); roll = Math.max(roll, Math.abs(b[7] ?? 0));
    if (cuts.has(f)) continue;
    const da = dir(a), db = dir(b), ang = (Math.acos(Math.min(1, da[0] * db[0] + da[1] * db[1] + da[2] * db[2])) * 180) / Math.PI, mv = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
    if (flightOf(f)) { if (ang > fturn) { fturn = ang; ftf = f; } if (mv > fspeed) { fspeed = mv; fsf = f; } } else if (ang > turn) { turn = ang; tf = f; } }
  line(turn <= 1.5, "R8 camera turn ≤ 1.5°/f (outside flights)", `max ${turn.toFixed(2)}° at f${tf}`);
  line(fturn <= 6, "R8 flight turn ≤ 6°/f", `max ${fturn.toFixed(2)}° at f${ftf}`);
  line(fspeed <= 1.4, "R8 flight speed ≤ 1.4 m/f", `max ${fspeed.toFixed(3)} m/f at f${fsf}`);
  line(fov <= 112, "R8 vertical field ≤ 112°", `max ${fov.toFixed(1)}`);
  line(roll <= 18, "R8 roll ≤ 18°", `max ${roll}`); }
// R10: the epic shots (≥ 40 f that travel ≥ 25 m, climb ≥ 15 m or turn ≥ 90°)
{ const res = FLIGHTS.map(([a, b]) => { let p = 0, yaw = 0; for (let f = a + 1; f <= b; f++) { const u = views[f - 1], q = views[f]; p += Math.hypot(q[0] - u[0], q[1] - u[1], q[2] - u[2]);
      yaw += wrap(Math.atan2(q[3] - q[0], q[5] - q[2]) - Math.atan2(u[3] - u[0], u[5] - u[2])); }
    const climb = Math.abs(Math.max(...views.slice(a, b + 1).map((v) => v[1])) - Math.min(...views.slice(a, b + 1).map((v) => v[1]))), turnD = (Math.abs(yaw) * 180) / Math.PI;
    return { a, b, p, climb, turnD, ok: b - a >= 40 && (p >= 25 || climb >= 15 || turnD >= 90) }; });
  line(res.filter((r) => r.ok).length >= 3, "R10 ≥ 3 epic shots", res.map((r) => `${r.a}-${r.b}: ${r.p.toFixed(0)} m ↕${r.climb.toFixed(0)} ⟲${r.turnD.toFixed(0)}°${r.ok ? " ✓" : ""}`).join(", ")); }
// R10: every cut designed and on a word; joints that are not cuts are continuous
{ const starts = (WORDS as { a: number }[]).map((w) => Math.round(w.a * 30)), bad: string[] = [], off: string[] = [];
  for (const c of CUTS) { const a = views[c - 1], b = views[c], jump = Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]), dfov = Math.abs(a[6] - b[6]), light = mode(c - 1) !== mode(c);
    if (!(jump >= 15 || dfov >= 8 || light)) bad.push(`f${c} (${jump.toFixed(1)} m, ${dfov.toFixed(0)}°)`);
    const near = Math.min(...starts.map((s) => Math.abs(s - c))); if (near > 3) off.push(`f${c} (${near} f)`); }
  line(bad.length === 0, "R10 each cut jumps ≥ 15 m, changes the field ≥ 8° or the light", bad.join(" ") || `${CUTS.length} cuts`);
  line(off.length === 0, "R10 each cut ≤ 3 f from a word", off.join(" ") || "ok");
  line(CUTS.length <= 12, "cuts ≤ 12", `${CUTS.length}`);
  let worst = 0, wf = 0; for (const [s0] of SHOTS) { if (!s0 || cuts.has(s0)) continue; const a = views[s0 - 1], b = views[s0], d = Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]); if (d > worst) { worst = d; wf = s0; } }
  line(worst < 1.5, "segment joints that are not cuts stay continuous (camera)", `max jump ${worst.toFixed(2)} m at f${wf}`);
  let pa = 0, paw = "";
  for (let f = 1; f < N; f++) { if (cuts.has(f)) continue; const Ac = casts[f - 1], Bc = casts[f];
    for (const x of Bc.actors) { const y = Ac.actors.find((q) => q.key === x.key); if (!y) continue; const p = W(x, "hips"), q = W(y, "hips"), d = Math.hypot(p[0] - q[0], p[2] - q[2]) * ((/^t\d$/.test(x.key) && f > 772 && f < 848) || (x.key === "gen" && f > 112 && f < 142) ? 0.72 : 1); if (d > pa) { pa = d; paw = `${x.key} f${f}`; } } } // the rope team is dragged at the elephant's run, the general rides the raft pushed off (≤ 22 cm/f)
  line(pa < 0.16, "no actor jumps between frames of one take (hips ≤ 16 cm/f)", `max ${pa.toFixed(3)} m (${paw})`);
  let ea = 0, eaw = "";
  for (let f = 1; f < N; f++) { if (cuts.has(f)) continue; const Ac = casts[f - 1].st.eles, Bc = casts[f].st.eles;
    for (const x of Bc) { const y = Ac.find((q) => q.key === x.key); if (!y) continue; const d = Math.hypot(x.pos[0] - y.pos[0], x.pos[2] - y.pos[2]); if (d > ea) { ea = d; eaw = `${x.key} f${f}`; } } }
  line(ea < 0.22, "no elephant jumps between frames of one take (≤ 22 cm/f)", `max ${ea.toFixed(3)} m (${eaw})`); }
// R11: the loop seam
{ const a = views[N - 1], b = views[0], d = Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]); line(d < 0.25, "R11 loop seam: last frame → first frame", `camera jump ${d.toFixed(3)} m`);
  const Ac = casts[N - 1].actors, Bc = casts[0].actors; let worst = 0, wk = "";
  for (const x of Bc) { const y = Ac.find((q) => q.key === x.key); if (!y) { worst = 9; wk = x.key + " missing"; continue; }
    for (const k of ["handL", "handR", "hips"] as const) { const p = W(x, k), q = W(y, k), d2 = Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]); if (d2 > worst) { worst = d2; wk = x.key + " " + k; } } }
  line(worst < 0.1, "R11 loop seam: the cast in the f0 pose", `worst ${worst.toFixed(3)} m (${wk})`);
  const v0 = views[0], extra = Ac.filter((y) => !Bc.some((x) => x.key === y.key) && inFrame(proj(v0, W(y, "hips")))).map((y) => y.key);
  line(extra.length === 0, "R11 loop seam: nobody extra in the last frame's picture", extra.join(" ") || "ok");
  const ea = casts[N - 1].st.eles.find((e) => e.key === "hero"), eb = casts[0].st.eles.find((e) => e.key === "hero");
  line(!!ea && !!eb && Math.hypot(ea.pos[0] - eb.pos[0], ea.pos[2] - eb.pos[2]) < 0.05 && ea.d === eb.d, "R11 loop seam: the elephant on its raft", ea && eb ? `Δ ${Math.hypot(ea.pos[0] - eb.pos[0], ea.pos[2] - eb.pos[2]).toFixed(3)} m` : "missing"); }
// R12: an elephant's turn passes through the edge in ≥ 6 f
{ const bad: string[] = []; const keys = new Set(casts.flatMap((c) => c.st.eles.map((e) => e.key)));
  for (const k of keys) { let run = -1;
    for (let f = 1; f < N; f++) { if (cuts.has(f)) { run = -1; continue; } const a = casts[f - 1].st.eles.find((e) => e.key === k), b = casts[f].st.eles.find((e) => e.key === k); if (!a || !b) { run = -1; continue; }
      const moving = Math.abs(b.d - a.d) > 1e-4; if (moving && run < 0) run = f - 1; if (!moving && run >= 0) { if (Math.sign(casts[run].st.eles.find((e) => e.key === k)!.d) !== Math.sign(a.d) && f - 1 - run < 6) bad.push(`${k} f${run}-${f - 1}`); run = -1; }
      if (Math.sign(a.d) !== Math.sign(b.d) && Math.abs(a.d) > 0.5 && Math.abs(b.d) > 0.5) bad.push(`${k} flips at f${f}`); } }
  line(bad.length === 0, "R12 elephant turns pass the edge in ≥ 6 f", bad.join(" ") || "ok"); }
// R1: feet on their floor; floors not below the sea bed nor floating over the sand
{ let badFeet = "", nFt = 0, n = 0, badFloor = "", nF = 0;
  for (let f = 0; f < N; f++) for (const a of casts[f].actors) { n++;
    const gap = Math.min(...[a.pose.footR.p, a.pose.footL.p].map((p) => a.at[1] + p[1] * a.S - a.floor));
    const kneeling = (a.pose.hips[1] < 0.8), hop = (/^(sp|br|fz)\d$/.test(a.key) && f >= 1186 && f < 1330) || (a.key === "gen" && f >= 1230 && f < 1332); // the builders jump off the raft's side and wade ashore; the general walks up the steep ramp
    if (hop) continue;
    if (!kneeling && (gap < -0.1 || gap > 0.08)) { nFt++; if (!badFeet) badFeet = `${a.key} f${f}: the nearer foot ${gap.toFixed(3)} m off its floor`; }
    if (Math.abs(a.at[0]) >= 300) continue; const g = groundY(a.at[0], a.at[2]); if (a.floor < g - 0.02) { nF++; if (!badFloor) badFloor = `${a.key} f${f}: floor ${a.floor.toFixed(2)} under the ground ${g.toFixed(2)}`; } }
  line(nFt === 0, "R1 a foot on the floor (≤ 8 cm over it)", nFt ? `${nFt} of ${n}: ${badFeet}` : `${n} actor-frames`);
  line(nF === 0, "R1 no floor under the sand or the sea bed", nF ? `${nF}: ${badFloor}` : "ok");
  const src = fs.readFileSync(path.join(process.cwd(), "shorts", "elefantes_metelo", "film.ts"), "utf8");
  line(/grounded\(chr, a\.S, a\.floor - a\.at\[1\] \+ 0\.03\)/.test(src), "R1 every actor goes through grounded()", "film.ts");
  line(Object.values(SHADOW).every((s) => s.strength >= 0.55), "R1 contact shadow strength ≥ 0.55", Object.entries(SHADOW).map(([k, s]) => `${k} ${s.strength}`).join(", ")); }
// R9: no hat covers a face
{ const kinds = [...new Set([GENERAL, ...LEGION, MARINERO, ...MERCADERES, ...CUIDADORES, ...CAMPESINOS].map((w) => w.hat?.kind).filter(Boolean))] as HatKind[], bad = kinds.filter((k) => faceCover(k) > 0);
  line(bad.length === 0, "R9 no hat covers the face", bad.length ? bad.map((k) => `${k} ${faceCover(k)}`).join(", ") : `${kinds.length} kinds clear: ${kinds.join(" ")}`); }
// R8: the lens far enough from every body; heads to the lens
{ let near = 9, nf = 0, nk = "", head = 0, hf = 0, hk = "";
  for (let f = 0; f < N; f++) { const v = views[f];
    for (const a of casts[f].actors) { const hp = W(a, "hips");
      for (const up of [0.3, 0.9, 1.6]) { const p = [hp[0], hp[1] + up * a.S, hp[2]], d = Math.hypot(v[0] - p[0], v[1] - p[1], v[2] - p[2]); if (d < near) { near = d; nf = f; nk = a.key; } }
      const q = proj(v, [hp[0], hp[1] + 0.6, hp[2]]); if (!q || q[0] < -0.05 || q[0] > 1.05 || q[1] < -0.05 || q[1] > 1.05) continue;
      const az = Math.atan2(v[0] - hp[0], v[2] - hp[2]), ht = a.pose.head?.turn ?? a.pose.turn, e = Math.abs(wrap(ht - az));
      if (e > head) { head = e; hf = f; hk = a.key; } } }
  line(near >= 1.3, "R8 lens ≥ 1.3 m from the cast", `min ${near.toFixed(2)} m (${nk}, f${nf})`);
  line(head <= 1.3, "R9 heads turned to the lens (≤ 1.3 rad; the look at the corral is the one big turn)", `max ${head.toFixed(2)} rad (${hk}, f${hf})`);
  let bad = ""; for (let f = 0; f < N; f++) { if (f >= 1340 && f < 1477) continue; /* the section: the lens dips under the cut water on purpose */ const [x, y, z] = views[f]; const g = Math.abs(x) < 300 ? Math.max(groundY(x, z), -0.02) : -0.02; if (y < g + 0.0 && !bad) bad = `f${f} (${x.toFixed(1)}, ${y.toFixed(2)}, ${z.toFixed(1)})`; }
  line(!bad, "R8 lens above the floor / the water", bad || "ok"); }
// R7: a hand at face height is in front of the head or beside it (except the actions that need it)
{ let worst = "", n = 0; const allowed = (k: string, f: number) => (k === "gen" && ((f > 1004 && f < 1084) || (f > 236 && f < 270) || (f > 1650 && f < 1680) || (f > 314 && f < 334))) || /^sh\d$/.test(k) || k === "bt4" || k === "ld" || k === "dr" || /^c[45]$|^ch\d$|^lj$|^g\d+$/.test(k) || (k === "sm" && f > 360 && f < 395) || /^cp\d$/.test(k) || /^b\d+$/.test(k) || /^bt\d+$/.test(k) || /^s[0-3]$/.test(k) || /^fz\d$/.test(k) || k === "mc2";
  for (let f = 0; f < N; f += 2) { const v = views[f];
    for (const a of casts[f].actors) { if (allowed(a.key, f)) continue; const hd = [a.pose.hips[0], a.pose.hips[1] + 1.4, a.pose.hips[2]], toCam = [v[0] - (a.at[0] + hd[0] * a.S), v[2] - (a.at[2] + hd[2] * a.S)], l = Math.hypot(toCam[0], toCam[1]), c = [toCam[0] / l, toCam[1] / l];
      for (const h of [a.pose.handR, a.pose.handL]) { const dy = h[1] - hd[1]; if (Math.abs(dy) > 0.3) continue;
        const dx = h[0] - hd[0], dz = h[2] - hd[2], front = dx * c[0] + dz * c[1], side = Math.abs(dx * c[1] - dz * c[0]);
        if (front < 0.5 && side < 0.55) { n++; if (!worst) worst = `${a.key} f${f} front ${front.toFixed(2)} side ${side.toFixed(2)}`; } } } }
  line(n === 0, "R7 hands at the face are in front of it or beside it", worst || "ok"); }
// R3: hashtags
{ const note = path.join(process.cwd(), "shorts", "elefantes_metelo", "ENTREGA.md"); if (fs.existsSync(note)) { const tags = fs.readFileSync(note, "utf8").match(/#[\p{L}\d_]+/gu) ?? [];
  line(tags.length <= 5 && tags.some((t: string) => t.toLowerCase() === "#zunara"), "R3 hashtags ≤ 5, #Zunara included", tags.join(" ")); } }
// R10: every pour of earth on screen ≥ 15 f and ≥ 6 % of the frame height
{ const runs: { k: string; a: number; b: number; h: number }[] = [];
  const meas = (f: number, a: number[], b: number[]) => { const p = proj(views[f], a), q = proj(views[f], b); if (!p || !q) return 0; return inFrame(p) || inFrame(q) ? Math.abs(p[1] - q[1]) : 0; };
  for (let f = 0; f < N; f++) { const s = casts[f].st, seen: [string, number][] = [];
    s.pours.forEach((p, i) => { if (p.flow > 0.3) seen.push([`earth${i}`, meas(f, p.a, p.b) + 0.03]); });
    for (const [k, h] of seen) { const r = runs.find((x) => x.k === k && x.b === f - 1); if (r) { r.b = f; r.h = Math.max(r.h, h); } else runs.push({ k, a: f, b: f, h }); } }
  const shown = runs.filter((r) => r.h > 0.03), bad = shown.filter((r) => r.b - r.a + 1 < 15 || r.h < 0.06);
  line(shown.length > 0 && bad.length === 0, "R10 pours ≥ 15 f and ≥ 6 % of the frame height", (bad.length ? "bad: " : "") + (bad.length ? bad : shown).slice(0, 8).map((r) => `${r.k} ${r.a}-${r.b} ${(r.h * 100).toFixed(0)}%`).join(", ")); }
// R10: nobody freezes
{ const P = (a: A) => [a.pose.handR, a.pose.handL, a.pose.hips, a.pose.footR.p, a.pose.footL.p].map((h) => [a.at[0] / a.S + h[0], a.at[1] / a.S + h[1], a.at[2] / a.S + h[2]]);
  const onScreen = (f: number, a: A) => { const v = views[f], hp = W(a, "hips"), hd = [hp[0], hp[1] + 1.4 * a.S, hp[2]], q = proj(v, hd), r = proj(v, hp); return !!q && !!r && q[0] > 0.02 && q[0] < 0.98 && q[1] > 0.02 && q[1] < 0.98 && Math.abs(r[1] - q[1]) >= 0.05; };
  const frames = new Map<number, Map<string, number[][]>>(), vis = new Map<number, Set<string>>();
  for (let f = 0; f < N; f += 5) { const C = casts[f], m = new Map<string, number[][]>(), s2 = new Set<string>(); for (const a of C.actors) { m.set(a.key, P(a)); if (onScreen(f, a)) s2.add(a.key); } frames.set(f, m); vis.set(f, s2); }
  const moved = (key: string, a: number, b: number) => { const p0 = frames.get(a)?.get(key); if (!p0) return -1; let mx = 0; for (let f = a + 5; f <= b; f += 5) { const p = frames.get(f)?.get(key); if (!p) return -1; for (let k = 0; k < 5; k++) mx = Math.max(mx, Math.hypot(p[k][0] - p0[k][0], p[k][1] - p0[k][1], p[k][2] - p0[k][2])); } return mx; };
  const frozen: string[] = [];
  for (let a = 0; a + 60 < N; a += 10) { if (CUTS.some((c) => c > a && c <= a + 60)) continue; for (const k of vis.get(a) ?? []) { if (!vis.get(a + 60)?.has(k)) continue; const m = moved(k, a, a + 60); if (m >= 0 && m < 0.12) frozen.push(`${k} f${a}`); } }
  const uniq = [...new Set(frozen.map((s) => s.split(" ")[0]))];
  line(frozen.length === 0, "R10 nobody on screen holds still for 2 s", frozen.length ? `${frozen.length} windows; ${uniq.join(" ")} — ${frozen.slice(0, 8).join(", ")}` : "ok"); }
// R14: the troops ≥ 30 figures with their heads in the frame
{ const out: string[] = []; let ok = true;
  for (const f of [165, 180, 205, 225, 240, 980, 1010]) { const v = views[f];
    const n = casts[f].actors.filter((a) => { const hp = W(a, "hips"), q = proj(v, [hp[0], hp[1] + 1.4 * a.S, hp[2]]); return inFrame(q); }).length;
    if (n < 30) ok = false; out.push(`f${f} ${n}`); }
  line(ok, "R14 soldiers on screen ≥ 30 (laugh, Panormo, bets)", out.join(", ")); }
console.log(fails ? `RESULT: FAIL (${fails})` : "RESULT: PASS");

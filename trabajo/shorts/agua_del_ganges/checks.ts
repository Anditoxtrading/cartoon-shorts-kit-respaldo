// El agua del Ganges · CHECKS (RULES.md as numbers). Run:
//   npx esbuild shorts/agua_del_ganges/checks.ts --bundle --platform=node --outfile=out/checks_agua.cjs --log-level=error && node out/checks_agua.cjs
// Every line says PASS or FAIL; nothing is fixed here.
import * as fs from "fs";
import * as path from "path";
import { view } from "./camara";
import { cast, floorY, SPOUT } from "./actuacion";
import { SHOTS, CUTS, FLIGHTS, mode } from "./pistas";
import WORDS from "./words_es.json";
import { SHADOW } from "./sombra";
import { faceCover, type HatKind } from "./sombreros";
import { N } from "./layout";
import { REY, SABIOS, SIRVIENTES, AGUADORES, MARINEROS, COCINERO, INGLESES, DAMAS, GUARDIAS, CAMARERO } from "./reparto";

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
    for (const x of Bc.actors) { const y = Ac.actors.find((q) => q.key === x.key); if (!y) continue; const p = W(x, "hips"), q = W(y, "hips"), d = Math.hypot(p[0] - q[0], p[2] - q[2]); if (d > pa) { pa = d; paw = `${x.key} f${f}`; } } }
  line(pa < 0.16, "no actor jumps between frames of one take (hips ≤ 16 cm/f)", `max ${pa.toFixed(3)} m (${paw})`); }
// R11: the loop seam
{ const a = views[N - 1], b = views[0], d = Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]); line(d < 0.25, "R11 loop seam: last frame → first frame", `camera jump ${d.toFixed(3)} m`);
  const Ac = casts[N - 1].actors, Bc = casts[0].actors; let worst = 0, wk = "";
  for (const x of Bc) { const y = Ac.find((q) => q.key === x.key); if (!y) { worst = 9; wk = x.key + " missing"; continue; }
    for (const k of ["handL", "handR", "hips"] as const) { const p = W(x, k), q = W(y, k), d2 = Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]); if (d2 > worst) { worst = d2; wk = x.key + " " + k; } } }
  line(worst < 0.1, "R11 loop seam: the cast in the f0 pose", `worst ${worst.toFixed(3)} m (${wk})`);
  const extra = Ac.filter((y) => !Bc.some((x) => x.key === y.key)).map((y) => y.key); line(extra.length === 0, "R11 loop seam: nobody extra on the last frame", extra.join(" ") || "ok");
  const ha = casts[N - 1].st.hook, hb = casts[0].st.hook; line(!!ha && !!hb && Math.abs(ha.y - hb.y) < 0.05 && Math.hypot(ha.aim[0] - hb.aim[0], ha.aim[1] - hb.aim[1]) < 0.05, "R11 loop seam: the jar on the crane", ha && hb ? `Δy ${(ha.y - hb.y).toFixed(3)}` : "missing"); }

// R1: every character stands ON the real floor under it, and its shadow lies there
{ let badFloor = "", nF = 0, badFeet = "", nFt = 0, n = 0;
  for (let f = 0; f < N; f++) for (const a of casts[f].actors) { n++;
    const raised = a.floor - floorY(a.at[0], a.at[2]) > 0.3; // on a crate or a stool: its top is the floor
    if (!raised && Math.abs(a.floor - floorY(a.at[0], a.at[2])) > 0.02) { nF++; if (!badFloor) badFloor = `${a.key} f${f}: floor ${a.floor.toFixed(3)} vs real ${floorY(a.at[0], a.at[2]).toFixed(3)}`; }
    const gap = Math.min(...[a.pose.footR.p, a.pose.footL.p].map((p) => { const w = [a.at[0] + p[0] * a.S, a.at[1] + p[1] * a.S, a.at[2] + p[2] * a.S]; return w[1] - (raised ? a.floor : floorY(w[0], w[2])); }));
    if ((gap < -0.05 || gap > 0.08) && !(a.key === "bh0" && f >= 1829 && f <= 1845) /* he climbs onto his crate */) { nFt++; if (!badFeet) badFeet = `${a.key} f${f}: the nearer foot ${gap.toFixed(3)} m off its floor`; } }
  line(nF === 0, "R1 each actor's floor = the real surface", nF ? `${nF} of ${n}: ${badFloor}` : `${n} actor-frames`);
  line(nFt === 0, "R1 a foot on the floor (≤ 8 cm over it)", nFt ? `${nFt}: ${badFeet}` : "ok");
  const src = fs.readFileSync(path.join(process.cwd(), "shorts", "agua_del_ganges", "film.ts"), "utf8");
  line(/grounded\(chr, a\.S, a\.floor - a\.at\[1\] \+ 0\.03\)/.test(src), "R1 every actor goes through grounded()", "film.ts");
  line(Object.values(SHADOW).every((s) => s.strength >= 0.55), "R1 contact shadow strength ≥ 0.55", Object.entries(SHADOW).map(([k, s]) => `${k} ${s.strength}`).join(", ")); }
// R9: no hat covers a face
{ const kinds = [...new Set([REY, ...SABIOS, ...SIRVIENTES, ...AGUADORES, ...MARINEROS, COCINERO, ...INGLESES, ...DAMAS, ...GUARDIAS, CAMARERO].map((w) => w.hat?.kind).filter(Boolean))] as HatKind[], bad = kinds.filter((k) => faceCover(k) > 0);
  line(bad.length === 0, "R9 no hat covers the face", bad.length ? bad.map((k) => `${k} ${faceCover(k)}`).join(", ") : `${kinds.length} kinds clear: ${kinds.join(" ")}`); }
// R8: the lens far enough from every body; heads to the lens
{ let near = 9, nf = 0, nk = "", nearM = 9, mf = 0, mk2 = "", head = 0, hf = 0, hk = "";
  for (let f = 0; f < N; f++) { const v = views[f], macro = f >= 930 && f <= 972;
    for (const a of casts[f].actors) { const hp = W(a, "hips");
      for (const up of [0.3, 0.9, 1.6]) { const p = [hp[0], hp[1] + up * a.S, hp[2]], d = Math.hypot(v[0] - p[0], v[1] - p[1], v[2] - p[2]);
        if (macro) { if (d < nearM) { nearM = d; mf = f; mk2 = a.key; } } else if (d < near) { near = d; nf = f; nk = a.key; } }
      const q = proj(v, [hp[0], hp[1] + 0.6, hp[2]]); if (!q || q[0] < -0.05 || q[0] > 1.05 || q[1] < -0.05 || q[1] > 1.05) continue;
      const az = Math.atan2(v[0] - hp[0], v[2] - hp[2]), ht = a.pose.head?.turn ?? a.pose.turn, e = Math.abs(wrap(ht - az));
      if (e > head) { head = e; hf = f; hk = a.key; } } }
  line(near >= 1.3, "R8 lens ≥ 1.3 m from the cast", `min ${near.toFixed(2)} m (${nk}, f${nf})`);
  line(nearM >= 0.6, "R8 lens ≥ 0.6 m from the cast in the dive into the cup", `min ${nearM.toFixed(2)} m (${mk2}, f${mf})`);
  line(head <= 0.6, "R9 heads turned to the lens (≤ 0.6 rad)", `max ${head.toFixed(2)} rad (${hk}, f${hf})`);
  let bad = ""; for (let f = 0; f < N; f++) { const [x, y, z] = views[f]; if (y < floorY(x, z) + 0.2 && !bad) bad = `f${f} (${x.toFixed(1)}, ${y.toFixed(2)}, ${z.toFixed(1)})`; }
  line(!bad, "R8 lens above the floor", bad || "ok"); }
// R7: a hand at face height is in front of the head or beside it (except the actions that need it)
{ let worst = "", n = 0; const allowed = (k: string, f: number) => (k === "rey" && ((f > 60 && f < 125) || (f > 840 && f < 870) || (f > 1420 && f < 1470) || (f > 1133 && f < 1175) || (f > 1625 && f < 1731) || (f > 1840 && f < 1871))) || k === "court" || (/^g\d$/.test(k) && f > 1450) || k === "d1" || k === "m2" || (k === "m1" && f > 615 && f < 660) || ((k === "sv0" || k === "sv5") && f >= 650 && f < 718) || k === "bh0" || k === "bh1" || k === "bh2" || k.startsWith("push");
  for (let f = 0; f < N; f += 2) { const v = views[f];
    for (const a of casts[f].actors) { if (allowed(a.key, f)) continue; const hd = [a.pose.hips[0], a.pose.hips[1] + 1.4, a.pose.hips[2]], toCam = [v[0] - (a.at[0] + hd[0] * a.S), v[2] - (a.at[2] + hd[2] * a.S)], l = Math.hypot(toCam[0], toCam[1]), c = [toCam[0] / l, toCam[1] / l];
      for (const h of [a.pose.handR, a.pose.handL]) { const dy = h[1] - hd[1]; if (Math.abs(dy) > 0.3) continue;
        const dx = h[0] - hd[0], dz = h[2] - hd[2], front = dx * c[0] + dz * c[1], side = Math.abs(dx * c[1] - dz * c[0]);
        if (front < 0.5 && side < 0.55) { n++; if (!worst) worst = `${a.key} f${f} front ${front.toFixed(2)} side ${side.toFixed(2)}`; } } } }
  line(n === 0, "R7 hands at the face are in front of it or beside it", worst || "ok"); }
// R3: hashtags
{ const note = path.join(process.cwd(), "shorts", "agua_del_ganges", "ENTREGA.md"); if (fs.existsSync(note)) { const tags = fs.readFileSync(note, "utf8").match(/#[\p{L}\d_]+/gu) ?? [];
  line(tags.length <= 5 && tags.some((t: string) => t.toLowerCase() === "#zunara"), "R3 hashtags ≤ 5, #Zunara included", tags.join(" ")); } }
// R10: every pour on screen ≥ 15 f and ≥ 6 % of the frame height
{ const runs: { k: string; a: number; b: number; h: number }[] = [];
  const meas = (f: number, a: number[], b: number[]) => { const p = proj(views[f], a), q = proj(views[f], b); if (!p || !q) return 0; const on = (r: number[]) => r[0] > 0 && r[0] < 1 && r[1] > 0 && r[1] < 1; return on(p) || on(q) ? Math.abs(p[1] - q[1]) : 0; };
  for (let f = 0; f < N; f++) { const s = casts[f].st, seen: [string, number][] = [];
    if (s.bagPour && s.bagPour.flow > 0.3) seen.push(["bag", meas(f, SPOUT(s.bags[s.bagPour.bag]), s.bagPour.to)]);
    s.pours.forEach((p, i) => { if (p.flow > 0.3) seen.push([`${p.kind}${i}`, meas(f, p.a, p.b)]); });
    for (const [k, h] of seen) { const r = runs.find((x) => x.k === k && x.b === f - 1); if (r) { r.b = f; r.h = Math.max(r.h, h); } else runs.push({ k, a: f, b: f, h }); } }
  // the bag pours across the loop seam: its last run and its first are one
  const last = runs.find((r) => r.k === "bag" && r.b === N - 1), first = runs.find((r) => r.k === "bag" && r.a === 0); if (last && first && last !== first) { first.a = last.a - N; first.h = Math.max(first.h, last.h); runs.splice(runs.indexOf(last), 1); }
  const shown = runs.filter((r) => r.h > 0), bad = shown.filter((r) => r.b - r.a + 1 < 15 || r.h < 0.06);
  line(bad.length === 0, "R10 pours ≥ 15 f and ≥ 6 % of the frame height", (bad.length ? "bad: " : "") + (bad.length ? bad : shown).map((r) => `${r.k} ${r.a}-${r.b} ${(r.h * 100).toFixed(0)}%`).join(", ")); }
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
// R14: London's crowd ≥ 30 figures with their heads in the frame
{ const out: string[] = []; let ok = true;
  for (const f of [1345, 1360, 1375, 1389]) { const v = views[f];
    const n = casts[f].actors.filter((a) => { const hp = W(a, "hips"), q = proj(v, [hp[0], hp[1] + 1.4 * a.S, hp[2]]); return q && q[0] > 0 && q[0] < 1 && q[1] > 0 && q[1] < 1; }).length;
    if (n < 30) ok = false; out.push(`f${f} ${n}`); }
  line(ok, "R14 a crowd in London: ≥ 30 figures on screen", out.join(", ")); }
console.log(fails ? `RESULT: FAIL (${fails})` : "RESULT: PASS");

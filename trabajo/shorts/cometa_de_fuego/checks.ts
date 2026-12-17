// Cometa de fuego · CHECKS (RULES.md as numbers). Run:
//   npx esbuild shorts/cometa_de_fuego/checks.ts --bundle --platform=node --outfile=out/checks_cometa.cjs --log-level=error && node out/checks_cometa.cjs
// Every line says PASS or FAIL; nothing is fixed here.
import * as fs from "fs";
import * as path from "path";
import { view } from "./camara";
import { cast } from "./actuacion";
import { SHOTS, CUTS, FLIGHTS, mode } from "./pistas";
import WORDS from "./words_es.json";
import { SHADOW } from "./sombra";
import { faceCover, type HatKind } from "./sombreros";
import { N, HALL, TOWER, CHIEF_ROCK, RAMP, floorY, groundY } from "./layout";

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

// R8 camera: outside the flights turn ≤ 2.5°/f and speed ≤ 0.3 m/f; in a flight turn ≤ 6°/f and speed ≤ 1.4 m/f (the high flight 1: ≤ 10 m/f)
{ let turn = 0, tf = 0, fturn = 0, ftf = 0, fov = 0, roll = 0, speed = 0, sf = 0, fspeed = 0, fsf = 0, hspeed = 0, hsf = 0;
  for (let f = 1; f < N; f++) { const a = views[f - 1], b = views[f];
    fov = Math.max(fov, b[6]); roll = Math.max(roll, Math.abs(b[7] ?? 0));
    if (cuts.has(f)) continue;
    const da = dir(a), db = dir(b), ang = (Math.acos(Math.min(1, da[0] * db[0] + da[1] * db[1] + da[2] * db[2])) * 180) / Math.PI;
    const mv = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]), jolt = (f >= 441 && f <= 468) || (f >= 633 && f <= 650) || (f >= 673 && f <= 688), fl = flightOf(f);
    if (fl) { if (ang > fturn) { fturn = ang; ftf = f; } if (!jolt) { if (fl[0] === 209) { if (mv > hspeed) { hspeed = mv; hsf = f; } } else if (mv > fspeed) { fspeed = mv; fsf = f; } } }
    else { if (ang > turn) { turn = ang; tf = f; } if (!jolt && mv > speed) { speed = mv; sf = f; } } }
  line(turn <= 2.5, "R8 camera turn ≤ 2.5°/f (outside flights)", `max ${turn.toFixed(2)}° at f${tf}`);
  line(speed <= 0.3, "R8 camera speed ≤ 0.3 m/f (outside flights)", `max ${speed.toFixed(3)} m/f at f${sf}`);
  line(fturn <= 6, "R8 flight turn ≤ 6°/f", `max ${fturn.toFixed(2)}° at f${ftf}`);
  line(fspeed <= 1.4, "R8 flight speed ≤ 1.4 m/f", `max ${fspeed.toFixed(3)} m/f at f${fsf}`);
  line(hspeed <= 10, "R8 the high flight 1 ≤ 10 m/f", `max ${hspeed.toFixed(2)} m/f at f${hsf}`);
  line(fov <= 112, "R8 vertical field ≤ 112°", `max ${fov.toFixed(1)}`);
  line(roll <= 18, "R8 roll ≤ 18°", `max ${roll}`); }
// R10: the epic shots (≥ 40 f that travel ≥ 25 m, climb ≥ 15 m or turn ≥ 90° round the subject)
{ const res = FLIGHTS.map(([a, b]) => { let p = 0, yaw = 0; for (let f = a + 1; f <= b; f++) { const u = views[f - 1], q = views[f]; p += Math.hypot(q[0] - u[0], q[1] - u[1], q[2] - u[2]);
      yaw += wrap(Math.atan2(q[3] - q[0], q[5] - q[2]) - Math.atan2(u[3] - u[0], u[5] - u[2])); }
    const climb = Math.abs(Math.max(...views.slice(a, b + 1).map((v) => v[1])) - views[a][1]), turnD = (Math.abs(yaw) * 180) / Math.PI;
    return { a, b, p, climb, turnD, ok: b - a >= 40 && (p >= 25 || climb >= 15 || turnD >= 90) }; });
  line(res.filter((r) => r.ok).length >= 3, "R10 ≥ 3 epic shots", res.map((r) => `${r.a}-${r.b}: ${r.p.toFixed(0)} m ↑${r.climb.toFixed(0)} ⟲${r.turnD.toFixed(0)}°${r.ok ? " ✓" : ""}`).join(", ")); }
// R10: every cut is designed — a jump of place, scale or light, on a word; joints that are not cuts are continuous
{ const starts = (WORDS as { a: number }[]).map((w) => Math.round(w.a * 30)), bad: string[] = [], off: string[] = [];
  for (const c of CUTS) { const a = views[c - 1], b = views[c], jump = Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]), dfov = Math.abs(a[6] - b[6]), light = mode(c - 1) !== mode(c);
    if (!(jump >= 15 || dfov >= 8 || light)) bad.push(`f${c} (${jump.toFixed(1)} m, ${dfov.toFixed(0)}°)`);
    const near = Math.min(...starts.map((s) => Math.abs(s - c))); if (near > 3) off.push(`f${c} (${near} f)`); }
  line(bad.length === 0, "R10 each cut jumps ≥ 15 m, changes the field ≥ 8° or the light", bad.join(" ") || `${CUTS.length} cuts`);
  line(off.length === 0, "R10 each cut ≤ 3 f from a word", off.join(" ") || "ok");
  line(CUTS.length <= 13, "cuts ≤ 13 (kit: 10-12; the 13th accepted in PRODUCCION.md)", `${CUTS.length}`);
  let worst = 0, wf = 0; for (const [s0] of SHOTS) { if (!s0 || cuts.has(s0)) continue; const a = views[s0 - 1], b = views[s0], d = Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]); if (d > worst) { worst = d; wf = s0; } }
  line(worst < 1.5, "segment joints that are not cuts stay continuous (camera)", `max jump ${worst.toFixed(2)} m at f${wf}`);
  let pa = 0, paw = "", pp = 0, ppw = "";
  for (let f = 1; f < N; f++) { if (cuts.has(f)) continue; const Ac = casts[f - 1], Bc = casts[f];
    for (const x of Bc.actors) { const y = Ac.actors.find((q) => q.key === x.key); if (!y) continue; const d = Math.hypot(x.at[0] + x.pose.hips[0] * x.S - y.at[0] - y.pose.hips[0] * y.S, x.at[2] + x.pose.hips[2] * x.S - y.at[2] - y.pose.hips[2] * y.S); if (d > pa) { pa = d; paw = `${x.key} f${f}`; } }
    for (const x of Bc.st.poles) { if (/^sp\d|^rbf/.test(x.key)) continue; const y = Ac.st.poles.find((q) => q.key === x.key); if (!y) continue; const d = Math.hypot(x.a[0] - y.a[0], x.a[1] - y.a[1], x.a[2] - y.a[2]); if (d > pp) { pp = d; ppw = `${x.key} f${f}`; } } }
  line(pa < 0.16, "no actor jumps between frames of one take (hips ≤ 16 cm/f; runners included)", `max ${pa.toFixed(3)} m (${paw})`);
  line(pp < 0.3, "no pole jumps between frames of one take (≤ 30 cm/f)", `max ${pp.toFixed(3)} m (${ppw})`); }
// the loop seam
{ const a = views[N - 1], b = views[0], d = Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]); line(d < 0.25, "loop seam: last frame → first frame", `camera jump ${d.toFixed(3)} m`);
  const Ac = casts[N - 1].actors, Bc = casts[0].actors; let worst = 0, wk = "";
  for (const x of Bc) { const y = Ac.find((q) => q.key === x.key); if (!y) { worst = 9; wk = x.key + " missing"; continue; }
    for (const k of ["handL", "handR", "hips"] as const) { const d2 = Math.hypot(...[0, 1, 2].map((i) => x.at[i] + x.pose[k][i] * x.S - y.at[i] - y.pose[k][i] * y.S)); if (d2 > worst) { worst = d2; wk = x.key + " " + k; } } }
  line(worst < 0.1, "loop seam: the cast in the f0 pose", `worst ${worst.toFixed(3)} m (${wk})`);
  const ka = casts[N - 1].st.kite.pos, kb = casts[0].st.kite.pos; line(Math.hypot(ka[0] - kb[0], ka[1] - kb[1], ka[2] - kb[2]) < 0.1, "loop seam: the kite", `${Math.hypot(ka[0] - kb[0], ka[1] - kb[1], ka[2] - kb[2]).toFixed(3)} m`); }

// R1: every character stands ON the real floor under it, and its shadow lies there
{ let badFloor = "", nF = 0, badFeet = "", nFt = 0, n = 0;
  for (let f = 0; f < N; f++) for (const a of casts[f].actors) { n++;
    const real = a.key === "jefe" && a.floor > groundY(a.at[0], a.at[2]) + 0.5 ? a.floor : floorY(a.at[0], a.at[2]);
    if (Math.abs(a.floor - real) > 0.02) { nF++; if (!badFloor) badFloor = `${a.key} f${f}: floor ${a.floor.toFixed(3)} vs real ${real.toFixed(3)}`; }
    const rock = a.floor > groundY(a.at[0], a.at[2]) + 0.5, gap = Math.min(...[a.pose.footR.p, a.pose.footL.p].map((p) => { const w = [a.at[0] + p[0] * a.S, a.at[1] + p[1] * a.S, a.at[2] + p[2] * a.S]; return w[1] - (rock ? a.floor : floorY(w[0], w[2])); }));
    if (gap < -0.05 || gap > 0.08) { nFt++; if (!badFeet) badFeet = `${a.key} f${f}: the nearer foot ${gap.toFixed(3)} m off its floor`; } }
  line(nF === 0, "R1 each actor's floor = the real surface", nF ? `${nF} of ${n}: ${badFloor}` : `${n} actor-frames`);
  line(nFt === 0, "R1 a foot on the floor (≤ 8 cm over it)", nFt ? `${nFt}: ${badFeet}` : "ok");
  const src = fs.readFileSync(path.join(process.cwd(), "shorts", "cometa_de_fuego", "film.ts"), "utf8");
  line(/grounded\(ch, a\.S, a\.floor - a\.at\[1\] \+ 0\.03\)/.test(src), "R1 every actor goes through grounded()", "film.ts");
  line(Object.values(SHADOW).every((s) => s.strength >= 0.55), "R1 contact shadow strength ≥ 0.55", Object.entries(SHADOW).map(([k, s]) => `${k} ${s.strength}`).join(", ")); }
{ const kinds: HatKind[] = ["corona", "casco", "gorro", "mono", "cinta"], bad = kinds.filter((k) => faceCover(k) > 0);
  line(bad.length === 0, "R9 no hat covers the face", bad.length ? bad.map((k) => `${k} ${faceCover(k)}`).join(", ") : `${kinds.length} kinds clear`); }

// R8: the lens ≥ 0.3 m from every body, above the ground, never inside the hall, the tower, the rampart, the rock or the gate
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
  for (let f = 0; f < N; f++) { const [x, y, z] = views[f], g = groundY(x, z), r = Math.hypot(x, z);
    const hit = y < g + 0.2 ? "under the ground" : Math.abs(x - HALL.x) < HALL.w / 2 + 2.4 && z > HALL.z - HALL.d / 2 - 2.4 && z < HALL.z + HALL.d / 2 + 2.2 && y < 11 ? "the hall" :
      Math.hypot(x - TOWER.x, z - TOWER.z) < TOWER.rBase + 0.5 && y < TOWER.h + 3 ? "the tower" : Math.hypot(x - CHIEF_ROCK.x, z - CHIEF_ROCK.z) < 1.6 && y < g + 1.5 ? "the rock" :
      r > RAMP.r - RAMP.base / 2 && r < RAMP.r + RAMP.base / 2 && y < RAMP.h + 1 && !(x > 0 && Math.abs(z) < RAMP.gateW / 2 - 0.6) ? "the rampart" :
      x > RAMP.r - 3.5 && x < RAMP.r + 3.5 && Math.abs(z) < RAMP.gateW / 2 + 1.5 && y > 4.4 && y < 11 ? "the gate" : "";
    if (hit && !bad) bad = `${hit} f${f} (${x.toFixed(1)}, ${y.toFixed(1)}, ${z.toFixed(1)})`; }
  line(!bad, "R8 lens never inside the set", bad || "ok"); }
// R7: a hand at face height is ≥ 1 D in front of the head or clearly to its side
{ let worst = "", n = 0;
  for (let f = 0; f < N; f += 2) { const v = views[f];
    for (const a of casts[f].actors) { const hd = [a.pose.hips[0], a.pose.hips[1] + 1.4, a.pose.hips[2]], toCam = [v[0] - (a.at[0] + hd[0] * a.S), v[2] - (a.at[2] + hd[2] * a.S)], l = Math.hypot(toCam[0], toCam[1]), c = [toCam[0] / l, toCam[1] / l];
      for (const h of [a.pose.handR, a.pose.handL]) { const dy = h[1] - hd[1]; if (Math.abs(dy) > 0.3) continue;
        const dx = h[0] - hd[0], dz = h[2] - hd[2], front = dx * c[0] + dz * c[1], side = Math.abs(dx * c[1] - dz * c[0]);
        if (front < 0.5 && side < 0.55) { n++; if (!worst) worst = `${a.key} f${f} front ${front.toFixed(2)} side ${side.toFixed(2)}`; } } } }
  line(n === 0, "R7 hands at the face are in front of it or beside it", worst || "ok"); }
// R3: hashtags
{ const note = path.join(process.cwd(), "shorts", "cometa_de_fuego", "ENTREGA.md"); if (fs.existsSync(note)) { const tags = fs.readFileSync(note, "utf8").match(/#[\p{L}\d_]+/gu) ?? [];
  line(tags.length <= 5 && tags.some((t: string) => t.toLowerCase() === "#zunara"), "R3 hashtags ≤ 5, #Zunara included", tags.join(" ")); } }
// R11: the kite ≥ 8 % of the width where the sentence is about it; the falling star is on screen
{ const out: string[] = []; let ok = true;
  for (const f of [0, 40, 1100, 1840, 1900]) { const v = views[f], k = casts[f].st.kite; if (!k.show) { ok = false; out.push(`f${f} none`); continue; }
    const a = proj(v, [k.pos[0] - 1.2, k.pos[1], k.pos[2]]), b = proj(v, [k.pos[0] + 1.2, k.pos[1], k.pos[2]]), c2 = proj(v, [k.pos[0], k.pos[1], k.pos[2] - 1.2]), d = proj(v, [k.pos[0], k.pos[1], k.pos[2] + 1.2]);
    const w = Math.max(a && b ? Math.abs(a[0] - b[0]) : 0, c2 && d ? Math.abs(c2[0] - d[0]) : 0); if (w < 0.08) ok = false; out.push(`f${f} ${(w * 100).toFixed(0)}%`); }
  line(ok, "R11 the kite ≥ 8 % of the width", out.join(", "));
  let seen = 0; for (let f = 404; f < 441; f++) { const q = proj(views[f], casts[f].st.meteor.pos); if (q && q[0] > 0.05 && q[0] < 0.95 && q[1] > 0.03 && q[1] < 0.97) seen++; }
  line(seen >= 30, "R11 the falling star on screen while it falls", `${seen} of 37 frames`); }
// R12: the horse is never seen at the moment of the sacrifice: from the prayer on it is hidden in smoke or gone
{ let bad = ""; for (let f = 1476; f < 1521; f++) { const s = casts[f].st; if (s.horse.show && s.horse.fade > 0.05 && s.incense < 0.75 && !bad) bad = `f${f} fade ${s.horse.fade.toFixed(2)} smoke ${s.incense.toFixed(2)}`; }
  line(!bad, "R12 the horse is covered by the incense, then gone", bad || "ok"); }
// R10: nobody freezes
{ const P = (a: A) => [a.pose.handR, a.pose.handL, a.pose.hips, a.pose.footR.p, a.pose.footL.p].map((h) => [a.at[0] / a.S + h[0], a.at[1] / a.S + h[1], a.at[2] / a.S + h[2]]);
  const onScreen = (f: number, a: A) => { const v = views[f], hp = [a.at[0] + a.pose.hips[0] * a.S, a.at[1] + a.pose.hips[1] * a.S, a.at[2] + a.pose.hips[2] * a.S], hd = [hp[0], hp[1] + 1.4 * a.S, hp[2]];
    const q = proj(v, hd), r = proj(v, hp); return !!q && !!r && q[0] > 0.02 && q[0] < 0.98 && q[1] > 0.02 && q[1] < 0.98 && Math.abs(r[1] - q[1]) >= 0.05; };
  const frames = new Map<number, Map<string, number[][]>>(), vis = new Map<number, Set<string>>();
  for (let f = 0; f < N; f += 5) { const C = casts[f], m = new Map<string, number[][]>(), s2 = new Set<string>(); for (const a of C.actors) { m.set(a.key, P(a)); if (onScreen(f, a)) s2.add(a.key); } frames.set(f, m); vis.set(f, s2); }
  const moved = (key: string, a: number, b: number) => { const p0 = frames.get(a)?.get(key); if (!p0) return -1; let mx = 0; for (let f = a + 5; f <= b; f += 5) { const p = frames.get(f)?.get(key); if (!p) return -1; for (let k = 0; k < 5; k++) mx = Math.max(mx, Math.hypot(p[k][0] - p0[k][0], p[k][1] - p0[k][1], p[k][2] - p0[k][2])); } return mx; };
  const frozen: string[] = [];
  for (let a = 0; a + 60 < N; a += 10) { if (CUTS.some((c) => c > a && c <= a + 60)) continue; for (const k of vis.get(a) ?? []) { if (!vis.get(a + 60)?.has(k)) continue; const m = moved(k, a, a + 60); if (m >= 0 && m < 0.12) frozen.push(`${k} f${a}`); } }
  const uniq = [...new Set(frozen.map((s) => s.split(" ")[0]))];
  line(frozen.length === 0, "R10 nobody on screen holds still for 2 s", frozen.length ? `${frozen.length} windows; ${uniq.join(" ")} — ${frozen.slice(0, 8).join(", ")}` : "ok"); }

// R14: an army on screen where the narration speaks of the troops (heads inside the frame, above the caption band)
{ const out: string[] = []; let ok = true;
  for (const [f, need] of [[580, 20], [630, 30], [690, 30], [1575, 30], [1590, 30], [1665, 30], [1725, 25]] as [number, number][]) { const v = views[f];
    const n = casts[f].actors.filter((a) => { const q = proj(v, [a.at[0] + a.pose.hips[0] * a.S, a.at[1] + (a.pose.hips[1] + 1.4) * a.S, a.at[2] + a.pose.hips[2] * a.S]); return q && q[0] > 0 && q[0] < 1 && q[1] > 0 && q[1] < 1; }).length;
    if (n < need) ok = false; out.push(`f${f} ${n}/${need}`); }
  line(ok, "R14 an army, not a handful: soldiers on screen", out.join(", ")); }
console.log(fails ? `RESULT: FAIL (${fails})` : "RESULT: PASS");

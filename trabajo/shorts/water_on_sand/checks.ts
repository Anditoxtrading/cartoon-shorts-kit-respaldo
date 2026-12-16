// water_on_sand · CHECKS WITHOUT RENDERING: camera path and contacts, measured on every frame of a range.
//   npx esbuild shorts/water_on_sand/checks.ts --bundle --platform=node --format=esm --outfile=out/checks.mjs && node out/checks.mjs [first] [last]
// Exit 0 = all PASS. It only reports: fix the numbers in shots.ts / acting.ts / crew.ts / layout.ts and run it again.
import { checkCamera } from "../../checkers/camera_check";
import { checkContacts, capsuleAir, type P3 } from "../../checkers/contacts";
import { filmCam, CUTS, placeAt, contentFrame } from "./shots";
import { ACTORS, ropePoints, type Actor } from "./acting";
import { ROPE_R, JOG_F, TRIPS, PULLERS, fall4 } from "./crew";
import { D_SCALE, SLEDGE, sledgeZ } from "./layout";

const FIRST = Number(process.argv[2] ?? 0), LAST = Number(process.argv[3] ?? 1839), N = LAST + 1;
const m = (p: number[]): P3 => [p[0] * D_SCALE, p[1] * D_SCALE, p[2] * D_SCALE];
const WIDTH: Record<string, number> = { overseer: 1.2, helper: 0.95 };
const body = (a: Actor, F0: number) => { const F = contentFrame(F0), p = a.pose(F), w = WIDTH[a.id] ?? 1, sit = p.hips[1] < 0.5;
  return { x: p.hips[0] * D_SCALE, z: p.hips[2] * D_SCALE, y0: p.hips[1] * D_SCALE, y1: (p.hips[1] + (sit ? 1.9 : 2.2)) * D_SCALE, r: 0.365 * w * D_SCALE * (sit ? 1.25 : 1) }; };
const segDist = (p: P3, a: number[], b: number[]) => { const ab = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], ap = [p[0] - a[0], p[1] - a[1], p[2] - a[2]];
  const t = Math.max(0, Math.min(1, (ap[0] * ab[0] + ap[1] * ab[1] + ap[2] * ab[2]) / (ab[0] ** 2 + ab[1] ** 2 + ab[2] ** 2 || 1)));
  return Math.hypot(ap[0] - t * ab[0], ap[1] - t * ab[1], ap[2] - t * ab[2]); };
const ropeCache = new Map<string, number[][]>();
const rope = (k: number, F0: number) => { const F = contentFrame(F0), key = `${k}:${F}`; let r = ropeCache.get(key); if (!r) { r = ropePoints(k, F); ropeCache.set(key, r); } return r; };
/** least distance (m) from a point to the axis of tow rope k */
const ropeDist = (p: P3, k: number, F: number) => { const pts = rope(k, F); let d = Infinity; for (let i = 1; i < pts.length; i++) d = Math.min(d, segDist(p, pts[i - 1], pts[i])); return d; };
/** air between an upright body capsule and rope k, sampled up its axis (a man's OWN rope passes at his side, through his hands: checked from the shoulders up) */
const bodyRopeAir = (b: ReturnType<typeof body>, k: number, F: number, own: boolean) => { let d = Infinity;
  for (let y = own ? b.y0 + 0.55 : b.y0; y <= b.y1; y += 0.08) d = Math.min(d, ropeDist([b.x, y, b.z], k, F)); return d - b.r - ROPE_R; };
/** air between a body and the sliding sledge (a box x ±1.8, from its tail to the curled tips, up to the statue) */
const sledgeAir = (b: ReturnType<typeof body>, F0: number) => { const F = contentFrame(F0), dz = sledgeZ(F), z0 = -SLEDGE.length / 2 + dz, z1 = SLEDGE.front + 0.75 + dz;
  const dx = Math.max(0, Math.abs(b.x) - 1.8), ddz = Math.max(0, z0 - b.z, b.z - z1); return Math.hypot(dx, ddz) - b.r; };
const span = { from: FIRST, to: LAST };

const cam = checkCamera({ frames: LAST, height: 1920, shot: (F) => filmCam(Math.max(F, FIRST)), cuts: CUTS.filter((c) => c > FIRST && c <= LAST), sweeps: [{ f0: 849, f1: 858 }, { f0: 1012, f1: 1036 }, { f0: 1547, f1: 1557 }, { f0: 1598, f1: 1617 }, { f0: 1690, f1: 1716 }, { f0: 1748, f1: 1772 }], limits: { maxCuts: 16, maxFov: 101, jumpMetres: 0.6 } });

const act = ACTORS, clear: Parameters<typeof checkContacts>[0]["clear"] = [];
for (let i = 0; i < act.length; i++) for (let j = i + 1; j < act.length; j++) { const a = act[i], b = act[j];
  clear.push({ ...span, name: `${a.id} ↔ ${b.id}`, minAir: 0.06, air: (F) => (a.on(contentFrame(F)) && b.on(F) ? capsuleAir(body(a, F), body(b, F)) : Infinity) }); }
for (const a of act) {
  const ownK = a.id.startsWith("puller") ? Number(a.id[6]) : a.id === "overseer" ? 0 : -1;
  for (let k = 0; k < 4; k++) clear.push({ ...span, name: `${a.id} ↔ rope ${k}`, minAir: 0.02, air: (F) => (a.on(contentFrame(F)) ? bodyRopeAir(body(a, F), k, F, k === ownK && (a.id !== "overseer" || (F >= 802 && F < 1001))) : Infinity) });
  clear.push({ ...span, name: `${a.id} ↔ sledge`, minAir: 0.05, air: (F) => (a.on(contentFrame(F)) ? sledgeAir(body(a, F), F) : Infinity) });
}
const hero = act.find((a) => a.id === "hero")!, helper = act.find((a) => a.id === "helper")!;
for (let k = 0; k < 4; k++) {
  clear.push({ ...span, name: `jug ↔ rope ${k}`, minAir: 0.03, air: (F) => { const h = m(hero.carry(contentFrame(F))[0].hand); return ropeDist([h[0], h[1] - 0.16, h[2]], k, F) - 0.2 - ROPE_R; } });
  clear.push({ ...span, name: `stream ↔ rope ${k}`, minAir: 0.03, air: (F) => { const c = hero.carry(contentFrame(F))[0]; if (c.pour === false) return Infinity; const h = m(c.hand); let d = Infinity;
    for (let y = 0.05; y < h[1] - 0.1; y += 0.05) d = Math.min(d, ropeDist([h[0] - 0.16, y, h[2] - 0.02], k, F)); return d - 0.015 - ROPE_R; } });
  clear.push({ ...span, name: `bucket ↔ rope ${k}`, minAir: 0.03, air: (F) => { const h = m(helper.carry(contentFrame(F))[0].hand); return ropeDist([h[0], h[1] - 0.37, h[2]], k, F) - 0.19 - ROPE_R; } });
}
// the camera never comes closer than 30 cm to a body (row 10 once swung right past the man's head); not in the cutaway (place D)
for (const a of act) clear.push({ ...span, name: `camera ↔ ${a.id}`, minAir: 0.3, air: (F) => { if (!a.on(contentFrame(F)) || placeAt(F)) return Infinity; const b = body(a, F), c = filmCam(F).pos;
  const y = Math.max(b.y0, Math.min(b.y1, c[1])); return Math.hypot(c[0] - b.x, c[1] - y, c[2] - b.z) - b.r; } });
const con = checkContacts({ frames: N, clear });

// planted feet: a foot on the sand never slides, except across the frames where the drawing is swapped on purpose
// (cuts that move people, the turn from tug to jog, the trips and the overseer's fall)
const EVENTS = new Set<number>([607, 802, 1001, 1002, 1003, 1004, 1005, 1101, 1102, 1489, 1664, 1800, ...CUTS]);
for (const p of PULLERS) { const fl = fall4(p); if (fl) { for (let d = 0; d < 6; d++) EVENTS.add(fl.t + d); for (let d = 0; d < 12; d++) EVENTS.add(fl.up + d); } }
for (let s = 0; s < 3; s++) EVENTS.add(JOG_F + s);
for (const t of Object.values(TRIPS)) for (let d = 0; d < 6; d++) EVENTS.add(t + d);
const feetFails: string[] = []; let feetN = 0;
for (const a of act) for (const s of ["footR", "footL"] as const) { feetN++; let worst = 0, wf = 0, sink = 0, sf = 0, prev: P3 | null = null;
  for (let F = FIRST; F <= LAST; F++) { if (!a.on(contentFrame(F))) { prev = null; continue; } const q = m(a.pose(contentFrame(F))[s].p), dy = q[1] - 0.034 * D_SCALE, on = Math.abs(dy) <= 0.006;
    if (-dy > sink) { sink = -dy; sf = F; }
    if (on && prev && !EVENTS.has(F)) { const d = Math.hypot(q[0] - prev[0], q[2] - prev[2]); if (d > worst) { worst = d; wf = F; } }
    prev = on ? q : null; }
  if (worst > 0.002 || sink > 0.006) feetFails.push(`PLANTED ${a.id} ${s}: slide ${(worst * 1000).toFixed(1)} mm/f at f${wf} · sinks ${(sink * 1000).toFixed(1)} mm at f${sf} → FAIL`); }

const fails = con.lines.filter((l) => l.endsWith("FAIL"));
const pass = cam.pass && con.pass && feetFails.length === 0;
console.log([`CAMERA f${FIRST}-${LAST}`, ...cam.lines, "", `CONTACTS: ${con.lines.length} clear checks, ${fails.length} FAIL · ${feetN} feet, ${feetFails.length} FAIL`, ...fails, ...feetFails, "", `RESULT: ${pass ? "PASS" : "FAIL"}`].join("\n"));
process.exit(pass ? 0 : 1);

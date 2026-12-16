// pajaro_pintado · CHECKS WITHOUT RENDERING: camera path, air between bodies and things, reach of the hands, planted feet, brush on the feathers.
//   npx esbuild shorts/pajaro_pintado/checks.ts --bundle --platform=node --format=esm --outfile=out/checks_pp.mjs && node out/checks_pp.mjs [first] [last]
// Exit 0 = all PASS. It only reports: fix the numbers in shots.ts / acting.ts / extras.ts / layout.ts and run it again.
import { checkCamera } from "../../checkers/camera_check";
import { capsuleAir } from "../../checkers/contacts";
import { filmCam, CUTS, SWEEPS, SPLASHES, xfadeAt } from "./shots";
import { actorsAt, birdsAt, type On } from "./extras";
import { brushTipAt, handWorld, station } from "./acting";
import { bodyRadius, type BirdState } from "./bird";
import { D_SCALE, STREET, TABLE, STALL_B, PARLOUR, PERCH, type P3 } from "./layout";

const FIRST = Number(process.argv[2] ?? 0), LAST = Number(process.argv[3] ?? 1747);
const dist = (a: P3, b: P3) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const body = (a: On) => { const p = a.pose; return { x: p.hips[0] * D_SCALE, z: p.hips[2] * D_SCALE, y0: p.hips[1] * D_SCALE, y1: (p.hips[1] + 2.2) * D_SCALE, r: 0.365 * a.w * D_SCALE }; };
/** the table of the row (it moves to the square in rows 5-6, and is round in the parlour) */
const tableAir = (F: number, x: number, z: number, r: number) => { if (F >= 607 && F < 860) return Math.hypot(x - PARLOUR.x - PARLOUR.cage[0], z - PARLOUR.cage[2]) - 0.36 - r;
  const z0 = TABLE.z + (F >= 425 && F < 607 ? STALL_B : 0); return Math.hypot(Math.max(0, Math.abs(x - TABLE.x) - TABLE.w / 2), Math.max(0, Math.abs(z - z0) - TABLE.d / 2)) - r; };

type Row = { name: string; min: number; lim: number; f: number };
const rows = new Map<string, Row>(), least = (name: string, v: number, lim: number, F: number) => { const r = rows.get(name); if (!r) rows.set(name, { name, min: v, lim, f: F }); else if (v < r.min) { r.min = v; r.f = F; } };
const key = (id: string) => id.replace(/extra\d+/, "customer");
type Foot = { p: P3; f: number }; const prev = new Map<string, Foot>();
let reach = 0, reachAt = "", tipWorst = 0, tipF = 0, slide = 0, slideAt = "";
/* frames where a drawing or a person is swapped on purpose: hop of the queue, gust, take of the crowd */
const swap = (F: number) => CUTS.includes(F) || [760, 990].includes(F);

for (let F = FIRST; F <= LAST; F++) {
  const { on } = actorsAt(F), B = birdsAt(F), c = filmCam(F).pos, xf = xfadeAt(F);
  for (const a of on) { const b = body(a);
    for (const o of on) if (o.id > a.id) least(`${key(a.id)} ↔ ${key(o.id)}`, capsuleAir(b, body(o)), 0.04, F);
    least(`${key(a.id)} ↔ table`, tableAir(F, b.x, b.z, b.r), 0.03, F);
    const y = Math.max(b.y0, Math.min(b.y1, c[1])); least(`camera ↔ ${key(a.id)}`, dist(c, [b.x, y, b.z]) - b.r, 0.3, F);
    for (const [n, s] of Object.entries(B)) for (const q of (Array.isArray(s) ? s : s ? [s] : []) as BirdState[]) least(`${key(a.id)} ↔ ${n}`, Math.hypot(b.x - q.pos[0], b.z - q.pos[2]) - b.r - 0.4 * q.h, 0.0, F);
    for (const s of ["R", "L"] as const) { const w = a.pose[s === "R" ? "handR" : "handL"], h = handWorld(a.pose, s), d = dist([h.x, h.y, h.z], [w[0] * D_SCALE, w[1] * D_SCALE, w[2] * D_SCALE]); const busy = a.id === "hero" && s === "L"; if (busy && d > reach) { reach = d; reachAt = `${a.id} ${s} f${F}`; } if (!busy && d > 0.06) least(`reach ${key(a.id)} ${s} (cm over 6)`, 0.06 - d, 0, F); }
    for (const s of ["footR", "footL"] as const) { const p = a.pose[s].p, id = `${a.id} ${s}`, q: P3 = [p[0] * D_SCALE, p[1] * D_SCALE, p[2] * D_SCALE], o = prev.get(id), flat = Math.abs(p[1] - 0.034) < 0.012;
      if (o && o.f === F - 1 && flat && Math.abs(o.p[1] - q[1]) < 0.003 && !swap(F)) { const d = Math.hypot(q[0] - o.p[0], q[2] - o.p[2]); if (d > slide) { slide = d; slideAt = `${id} f${F}`; } } prev.set(id, { p: q, f: F }); } }
  if (!(F >= 607 && F < 860)) { least("camera ↔ house fronts", STREET.wall - Math.abs(c[0]), 0.25, F); least("camera ↔ table", Math.max(tableAir(F, c[0], c[2], 0), c[1] - TABLE.top), 0.25, F); } else least("camera ↔ parlour walls", PARLOUR.w / 2 - Math.abs(c[0] - PARLOUR.x), 0.25, F);
  for (const s of [B.hero, B.pigeon, B.hen, B.star, ...(B.row ?? [])]) if (s) least("camera ↔ birds", dist(c, [s.pos[0], s.pos[1] + s.h * 0.5, s.pos[2]]) - s.h * 0.45, 0.28, F);
  /* the tip of the brush on the feathers while it paints: 5-20 mm out of the surface */
  const tip = brushTipAt(F), paint = F < 50 || (F >= 369 && F < 409) || (F >= 900 && F < 927) || (F >= 934 && F < 951) || F >= 1654, bird = station(F) === "pigeon" ? B.pigeon : station(F) === "hen" ? B.hen : B.hero;
  if (tip && paint && bird) { const y = (tip[1] - bird.pos[1]) / bird.h, d = Math.abs(Math.hypot(tip[0] - bird.pos[0], tip[2] - bird.pos[2]) - bird.h * bodyRadius(y)); if (d > tipWorst) { tipWorst = d; tipF = F; } }
  void xf; }

const cam = checkCamera({ frames: LAST, height: 1920, shot: (F) => filmCam(Math.max(F, FIRST)), cuts: CUTS.filter((c) => c > FIRST && c <= LAST), sweeps: SWEEPS, limits: { maxCuts: 14, maxFov: 98, jumpMetres: 0.6 } });
const L = [...rows.values()].sort((a, b) => a.min - a.lim - (b.min - b.lim)), bad = L.filter((r) => r.min < r.lim), trans = CUTS.length + SPLASHES.length;
const extra: [string, boolean][] = [[`transitions ${trans} (max 14, video 01: 16)`, trans <= 14], [`hero's working hand misses its target by ${(reach * 100).toFixed(1)} cm at ${reachAt} (max 1)`, reach <= 0.01], [`brush tip ${(tipWorst * 1000).toFixed(0)} mm from the feathers at f${tipF} (max 20)`, tipWorst <= 0.02], [`planted feet slide ${(slide * 1000).toFixed(1)} mm/f at ${slideAt} (max 2)`, slide <= 0.002], [`orphan check: table perch at ${PERCH.x}`, true]];
const pass = cam.pass && !bad.length && extra.every((e) => e[1]);
console.log([`CAMERA f${FIRST}-${LAST}`, ...cam.lines, "", `AIR: ${L.length} pairs, ${bad.length} FAIL`, ...L.slice(0, Math.max(8, bad.length)).map((r) => `${r.name}: ${(r.min * 100).toFixed(1)} cm at f${r.f} (min ${(r.lim * 100).toFixed(0)}) → ${r.min < r.lim ? "FAIL" : "PASS"}`), "", ...extra.slice(0, 4).map(([t, k]) => `${t} → ${k ? "PASS" : "FAIL"}`), "", `RESULT: ${pass ? "PASS" : "FAIL"}`].join("\n"));
process.exit(pass ? 0 : 1);

// Crestas · CHECKS WITHOUT RENDERING: camera path, air between bodies and things, reach of the hands, planted feet, NaN.
//   npx esbuild shorts/crestas/checks.ts --bundle --platform=node --format=esm --outfile=out/checks_cr.mjs && node out/checks_cr.mjs [first] [last]
// Exit 0 = all PASS. It only reports: fix the numbers in shots.ts / play.ts / layout.ts and run it again.
import { checkCamera } from "../../checkers/camera_check";
import { capsuleAir } from "../../checkers/contacts";
import { filmCam, CUTS, SWEEPS } from "./shots";
import { actorsAt, handWorld, roostersAt, type On } from "./play";
import { heapAt } from "./things";
import { SHOP_W, TABLE_D, TABLE_K, ROOM } from "./rooms";
import { BLOCK, CART, CUT, D_SCALE, PED, STAND, X, type P3 } from "./layout";

const FIRST = Number(process.argv[2] ?? 0), LAST = Number(process.argv[3] ?? 1849);
const dist = (a: P3, b: P3) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const body = (a: On) => { const p = a.pose; return { x: p.hips[0] * D_SCALE, z: p.hips[2] * D_SCALE, y0: p.hips[1] * D_SCALE, y1: (p.hips[1] + 2.2) * D_SCALE, r: 0.365 * a.w * D_SCALE }; };
type Rect = { n: string; x: number; z: number; w: number; d: number; top: number };
const solids = (F: number): Rect[] => { if (F >= CUT.dine && F < CUT.rooster) return [{ n: "table", x: X.dine, z: 0, w: TABLE_D.w, d: TABLE_D.d, top: TABLE_D.top }]; if ((F >= CUT.rooster && F < CUT.butcher) || (F >= CUT.cooks && F < CUT.proud)) return [{ n: "table", x: X.kitchen, z: 0, w: TABLE_K.w, d: TABLE_K.d, top: TABLE_K.top }];
  if (F >= CUT.soak && F < CUT.sale) return F >= 856 ? [] : [{ n: "stove", x: X.shop + SHOP_W.stove[0], z: SHOP_W.stove[1], w: 0.9, d: 0.7, top: 1.0 }, { n: "press table", x: X.shop + SHOP_W.table[0], z: SHOP_W.table[1], w: SHOP_W.tw, d: SHOP_W.td, top: SHOP_W.top }, { n: "tub", x: X.shop + SHOP_W.tub[0], z: SHOP_W.tub[1], w: 0.8, d: 0.8, top: SHOP_W.tubH }];
  if (F >= CUT.butcher && F < CUT.soak) return [{ n: "butcher's block", x: BLOCK.x, z: BLOCK.z, w: BLOCK.w, d: BLOCK.d, top: BLOCK.top }];
  return [{ n: "cart", x: CART.at[0], z: CART.at[1], w: 1.3, d: 0.8, top: 2.0 }, { n: "pedestal", x: PED[0], z: PED[1], w: 0.94, d: 0.94, top: 0.53 }, ...(F >= CUT.proud && F < CUT.sad ? [{ n: "box", x: STAND.at[0], z: STAND.at[1], w: STAND.w, d: STAND.d, top: STAND.h }] : [])]; };
const rectAir = (R: Rect, x: number, z: number) => Math.hypot(Math.max(0, Math.abs(x - R.x) - R.w / 2), Math.max(0, Math.abs(z - R.z) - R.d / 2));

type Row = { name: string; min: number; lim: number; f: number };
const rows = new Map<string, Row>(), least = (name: string, v: number, lim: number, F: number) => { if (Number.isNaN(v)) { name = `NaN in ${name}`; v = -9; } const r = rows.get(name); if (!r) rows.set(name, { name, min: v, lim, f: F }); else if (v < r.min) { r.min = v; r.f = F; } };
const prev = new Map<string, { p: P3; f: number }>(); let slide = 0, slideAt = "", jump = 0, jumpAt = "";
for (let F = FIRST; F <= LAST; F++) { const on = actorsAt(F), c = filmCam(F).pos, S = solids(F), bath = F >= 872 && F < CUT.sale;
  for (const a of on) { const b = body(a); for (const o of on) if (o.id > a.id) least(`${a.id} ↔ ${o.id}`, capsuleAir(b, body(o)), 0.03, F);
    if (!bath && a.id !== "statue") for (const s of S) if (!(s.n === "box" && a.id === "he")) least(`${a.id} ↔ ${s.n}`, rectAir(s, b.x, b.z) - b.r, 0.0, F);
    const y = Math.max(b.y0, Math.min(b.y1, c[1])); least(`camera ↔ ${a.id}`, dist(c, [b.x, y, b.z]) - b.r, 0.3, F);
    for (const q of roostersAt(F)) if (q) least(`${a.id} ↔ rooster`, Math.hypot(b.x - q.pos[0], b.z - q.pos[2]) - b.r - 0.3 * q.h, 0.0, F);
    for (const s of ["R", "L"] as const) { const w = a.pose[s === "R" ? "handR" : "handL"], h = handWorld(a.pose, s), d = dist([h.x, h.y, h.z], [w[0] * D_SCALE, w[1] * D_SCALE, w[2] * D_SCALE]); least(`${a.id} ${s} hand reaches (cm over 6)`, 0.06 - d, 0, F);
      const id = `${a.id} hand ${s}`, o = prev.get(id), q: P3 = [h.x, h.y, h.z]; if (o && o.f === F - 1 && !CUTS.includes(F) && F !== 889) { const v = dist(q, o.p); if (v > jump) { jump = v; jumpAt = `${id} f${F}`; } } prev.set(id, { p: q, f: F }); }
    for (const s of ["footR", "footL"] as const) { const p = a.pose[s].p, id = `${a.id} ${s}`, q: P3 = [p[0] * D_SCALE, p[1] * D_SCALE, p[2] * D_SCALE], o = prev.get(id); if (o && o.f === F - 1 && !bath && !CUTS.includes(F)) { const d = Math.hypot(q[0] - o.p[0], q[2] - o.p[2]); if (d > slide) { slide = d; slideAt = `${id} f${F}`; } } prev.set(id, { p: q, f: F }); } }
  for (const s of S) least(`camera ↔ ${s.n}`, Math.max(rectAir(s, c[0], c[2]), c[1] - s.top), 0.2, F);
  const room = (F >= CUT.dine && F < CUT.rooster) ? X.dine : (F >= CUT.rooster && F < CUT.butcher) || (F >= CUT.cooks && F < CUT.proud) ? X.kitchen : F >= CUT.soak && F < CUT.sale ? X.shop : null; if (room !== null) least("camera ↔ walls", ROOM.w / 2 - Math.abs(c[0] - room), 0.25, F);
  if (F >= 856 && F < CUT.sale) least("camera ↔ sea of combs", c[1] - heapAt(c[0] - X.shop, c[2]), 0.3, F);
  for (const q of roostersAt(F)) if (q) least("camera ↔ roosters", dist(c, [q.pos[0], q.pos[1] + q.h * 0.6, q.pos[2]]) - 0.35 * q.h, 0.25, F); }
const cam = checkCamera({ frames: LAST, height: 1920, shot: (F) => filmCam(Math.max(F, FIRST)), cuts: CUTS.filter((c) => c > FIRST && c <= LAST && c !== CUT.statue), sweeps: SWEEPS, limits: { maxCuts: 12, maxFov: 98, jumpMetres: 0.6 } });
const L = [...rows.values()].sort((a, b) => a.min - a.lim - (b.min - b.lim)), bad = L.filter((r) => r.min < r.lim);
const extra: [string, boolean][] = [[`transitions ${CUTS.length} (max 11; video 01: 16, video 02: 13)`, CUTS.length <= 11], [`feet slide ${(slide * 1000).toFixed(1)} mm/f at ${slideAt} (max 2)`, slide <= 0.002], [`fastest hand ${(jump * 100).toFixed(0)} cm/f at ${jumpAt} (max 30)`, jump <= 0.3]];
const pass = cam.pass && !bad.length && extra.every((e) => e[1]);
console.log([`CAMERA f${FIRST}-${LAST}`, ...cam.lines, "", `AIR: ${L.length} pairs, ${bad.length} FAIL`, ...L.slice(0, Math.max(8, bad.length)).map((r) => `${r.name}: ${(r.min * 100).toFixed(1)} cm at f${r.f} (min ${(r.lim * 100).toFixed(0)}) → ${r.min < r.lim ? "FAIL" : "PASS"}`), "", ...extra.map(([t, k]) => `${t} → ${k ? "PASS" : "FAIL"}`), "", `RESULT: ${pass ? "PASS" : "FAIL"}`].join("\n"));
process.exit(pass ? 0 : 1);

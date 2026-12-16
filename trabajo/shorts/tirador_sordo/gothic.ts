// Tirador sordo · GOTHIC KIT: pointed windows with two moulded orders, louvred openings, pinnacles, buttresses, battlements, spires, statues.
// Every piece is added to one Builder (one mesh per material). Frames: local +z points out of the wall. Comments inside code lines are /* */ only.
import * as THREE from "three";
import { Builder } from "../../kit/builder";
import { canvasTex, fp, rnd, metal, type T3 } from "../piel_azotada/things";
import { real, flat } from "./mats";
const PI = Math.PI;
/** pointed arch outline, base centre at the origin */
export const arch = <S extends THREE.Path>(w: number, h: number, S: S): S => { const a = w / 2, y = Math.max(h * 0.35, h - w * 0.95); S.moveTo(-a, 0); S.lineTo(a, 0); S.lineTo(a, y); S.quadraticCurveTo(a * 0.92, y + (h - y) * 0.68, 0, h); S.quadraticCurveTo(-a * 0.92, y + (h - y) * 0.68, -a, y); S.lineTo(-a, 0); return S; };
export const archRing = (w: number, h: number, t: number, d: number) => { const s = arch(w + 2 * t, h + t * 1.25, new THREE.Shape()); s.holes.push(arch(w, h, new THREE.Path())); return new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false, curveSegments: 7 }); };
export const archPane = (w: number, h: number) => { const g = new THREE.ShapeGeometry(arch(w, h, new THREE.Shape()), 7), p = g.attributes.position, u = g.attributes.uv as THREE.BufferAttribute; for (let i = 0; i < p.count; i++) u.setXY(i, p.getX(i) / w + 0.5, p.getY(i) / h); return g; };
/** leaded stained glass seen from outside by day: deep colours, diamond leads, a few panes that catch the sky */
const glassTex = () => canvasTex(512, 1024, (x) => {
  const q = rnd(31), c = ["#16306e", "#1d4a94", "#7a1c2c", "#a8343a", "#b8862c", "#1f6a58", "#2c2a5c", "#3f7cb4"], s = 46; x.fillStyle = "#0c0f1c"; x.fillRect(0, 0, 512, 1024);
  for (let j = -1; j < 24; j++) for (let i = -1; i < 13; i++) { const a = i * s + (j % 2 ? s / 2 : 0), b = j * s; x.fillStyle = c[Math.floor(q() * 8)]; x.globalAlpha = 0.65 + 0.35 * q(); x.beginPath(); x.moveTo(a, b); x.lineTo(a + s / 2 - 2, b + s); x.lineTo(a, b + 2 * s - 5); x.lineTo(a - s / 2 + 2, b + s); x.fill(); if (q() < 0.12) { x.globalAlpha = 0.35; x.fillStyle = "#cfe4f6"; x.fill(); } }
  x.globalAlpha = 1; for (const cy of [300, 560, 820]) { const r = 96; x.fillStyle = "#0c0f1c"; x.beginPath(); x.arc(256, cy, r + 8, 0, 7); x.fill(); for (let k = 0; k < 8; k++) { x.fillStyle = ["#b83a40", "#d8a83c", "#2c62b0", "#e6d8a8"][k % 4]; x.beginPath(); x.moveTo(256, cy); x.arc(256, cy, r, (k * PI) / 4 + 0.05, ((k + 1) * PI) / 4 - 0.05); x.fill(); } x.fillStyle = "#e6c25c"; x.beginPath(); x.arc(256, cy, r * 0.34, 0, 7); x.fill(); } });
export const materials = () => ({
  ash: real("ashlar", { metres: 2.7, stain: 0.8, moss: 0.35, bump: 1.1, pale: 0.66 }), ashS: real("ashlar", { metres: 2.1, stain: 0.7, moss: 0.3, tint: "#fff4ea", pale: 0.74 }), trim: real("trim", { metres: 2.5, stain: 0.75, moss: 0.35, tint: "#fbf2ea" }),
  lead: real("lead", { metres: 3.2, stain: 0.5, rough: 0.5, metal: 0.25 }), oak: real("beam", { metres: 1.4, stain: 0.2 }), oakG: real("beam", { metres: 1, stain: 0.2, own: true }), plank: real("plank", { metres: 1.3, stain: 0.5 }),
  clay: real("clay", { metres: 2.7, stain: 0.5, moss: 0.1 }), slate: real("slate", { metres: 2.9, stain: 0.5, rough: 0.7 }), thatch: real("thatch", { metres: 2.6, stain: 0.6, tint: "#c9b394" }), cobble: real("cobble", { metres: 2.7, stain: 0.6, rough: 0.82, bump: 1.2 }), dirt: real("dirt", { metres: 3, stain: 0.6 }),
  flags: real("cobble", { metres: 3.4, stain: 0.6, tint: "#f2dccb", bump: 0.7 }), iron: metal("#3c3d46", 0.5, 0.6), gold: metal("#e8b23c", 0.3, 0.5), dark: fp("#1a1418", 0.95),
  glass: new THREE.MeshStandardMaterial({ map: glassTex(), roughness: 0.22, metalness: 0.15, envMapIntensity: 2.2 }) });
export type Mats = ReturnType<typeof materials>;

export const gothic = (A: Builder, M: Mats) => {
  const { ash, ashS, trim, lead, glass, dark, gold } = M;
  const bx = (w: number, h: number, d: number, m: THREE.Material, x: number, y: number, z: number, r: T3 = [0, 0, 0]) => { A.put(new THREE.BoxGeometry(w, h, d), m, [x, y, z], r); };
  const gableWall = (w: number, rise: number, d: number, p: T3, ry: number, m: THREE.Material) => { const s = new THREE.Shape(); s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); s.lineTo(0, rise); s.closePath(); const g = new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false }); g.translate(0, 0, -d / 2); A.put(g, m, p, [0, ry, 0]); };
  /** window: two moulded orders, glass set back behind them, mullions, tracery circle, sill */
  const win = (w: number, h: number, p: T3, ry = 0, lights = 2, m: THREE.Material = glass) => { A.at(p, [0, ry, 0], 1, () => {
    A.put(archRing(w + 0.34, h + 0.2, 0.2, 0.2), trim, [0, -0.02, 0]); A.put(archRing(w, h, 0.17, 0.12), trim); A.put(archPane(w, h), m, [0, 0, 0.015]);
    const y1 = h - w * 0.9; for (let i = 1; i < lights; i++) bx(0.07, y1 + 0.12, 0.1, trim, -w / 2 + (i * w) / lights, y1 / 2, 0.06); bx(w, 0.06, 0.08, trim, 0, y1 * 0.5, 0.05);
    if (w > 0.8) { A.put(new THREE.TorusGeometry(w * 0.2, 0.04, 6, 16), trim, [0, y1 + w * 0.36, 0.06]); for (const s of [-1, 1]) A.put(new THREE.TorusGeometry(w * 0.23, 0.032, 5, 10, PI), trim, [s * w * 0.25, y1 - 0.02, 0.06]); }
    bx(w + 0.75, 0.16, 0.4, trim, 0, -0.09, 0.12, [0.22, 0, 0]); }); };
  /** louvred belfry opening */
  const louvre = (w: number, h: number, p: T3, ry = 0) => { A.at(p, [0, ry, 0], 1, () => { A.put(archRing(w + 0.3, h + 0.2, 0.18, 0.2), trim); A.put(archRing(w, h, 0.15, 0.12), trim); A.put(archPane(w, h), dark, [0, 0, 0.01]);
    const n = Math.floor((h - w * 0.7) / 0.22); for (let i = 0; i < n; i++) bx(w * 0.98, 0.03, 0.2, M.plank, 0, 0.14 + i * 0.22, 0.09, [0.7, 0, 0]); bx(0.07, h * 0.8, 0.14, trim, 0, h * 0.4, 0.1); bx(w + 0.6, 0.14, 0.36, trim, 0, -0.07, 0.12); }); };
  const finial = (x: number, y: number, z: number, s: number) => { A.ball(0.13 * s, trim, x, y, z); A.ball(0.09 * s, trim, x, y + 0.2 * s, z); for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) A.ball(0.08 * s, trim, x + a * 0.13 * s, y + 0.06 * s, z + b * 0.13 * s); };
  /** pinnacle: shaft with gablets, crocketed spirelet, finial */
  const pinnacle = (x: number, y: number, z: number, s: number) => { bx(0.56 * s, 1.1 * s, 0.56 * s, ashS, x, y + 0.55 * s, z); bx(0.68 * s, 0.1 * s, 0.68 * s, trim, x, y + 1.1 * s, z);
    for (let k = 0; k < 4; k++) A.at([x, y + 1.12 * s, z], [0, (k * PI) / 2, 0], s, () => { gableWall(0.56, 0.5, 0.08, [0, 0, 0.28], 0, trim); for (let i = 0; i < 5; i++) A.ball(0.055, trim, 0.2 * (1 - i / 5.6), 0.45 + i * 0.36, 0.2 * (1 - i / 5.6)); });
    A.put(flat(new THREE.ConeGeometry(0.32 * s, 2.3 * s, 4)), trim, [x, y + 2.25 * s, z], [0, PI / 4, 0]); finial(x, y + 3.4 * s, z, s); };
  const course = (w: number, d: number, x: number, y: number, z: number) => { bx(w + 0.5, 0.16, d + 0.5, trim, x, y, z); bx(w + 0.28, 0.16, d + 0.28, trim, x, y - 0.15, z); };
  /** battlements along x or z */
  const battlement = (len: number, x: number, y: number, z: number, along: "x" | "z", step = 0.95, h = 0.5) => { const n = Math.round(len / step), L = along === "x"; bx(L ? len : 0.3, 0.34, L ? 0.3 : len, ashS, x, y + 0.17, z);
    for (let i = 0; i < n; i++) { const u = (i + 0.5 - n / 2) * (len / n), a = x + (L ? u : 0), b = z + (L ? 0 : u); bx(L ? step * 0.56 : 0.3, h, L ? 0.3 : step * 0.56, ashS, a, y + 0.34 + h / 2, b); bx(L ? step * 0.66 : 0.42, 0.08, L ? 0.42 : step * 0.66, trim, a, y + 0.38 + h, b); } };
  /** buttress in three stages, each with its sloping set-off */
  const buttress = (p: T3, ry: number, h: number, w = 0.9, d = 1.5) => { A.at(p, [0, ry, 0], 1, () => { const st: [number, number][] = [[0, d], [h * 0.4, d * 0.72], [h * 0.74, d * 0.46]]; st.forEach(([y0, dd], i) => { const y1 = i < 2 ? st[i + 1][0] : h, nx = i < 2 ? st[i + 1][1] : 0, run = dd - nx + 0.1; bx(w, y1 - y0, dd, ash, 0, (y0 + y1) / 2, dd / 2); bx(w + 0.16, 0.12, Math.hypot(run, run * 0.8), trim, 0, y1 + run * 0.3, nx + run / 2, [0.68, 0, 0]); }); }); };
  /** the two sides of a pitched roof */
  const slope = (w: number, rise: number, len: number, p: T3, m: THREE.Material, along: "x" | "z", t = 0.18) => { const L = Math.hypot(w / 2, rise), a = Math.atan2(rise, w / 2); for (const s of [-1, 1]) A.at(p, [0, along === "z" ? 0 : PI / 2, 0], 1, () => bx(L, t, len, m, (s * w) / 4, rise / 2, 0, [0, 0, -s * a])); };
  /** octagonal spire: ribs on its angles, crockets, rings, tiers of little gabled windows, golden cross */
  const spire = (x: number, y: number, z: number, r: number, h: number, tiers: number) => { A.put(flat(new THREE.ConeGeometry(r, h, 8)), ashS, [x, y + h / 2, z], [0, PI / 8, 0]); const ap = Math.atan2(r, h), L = Math.hypot(r, h);
    for (let k = 0; k < 8; k++) A.at([x, y, z], [0, (k * PI) / 4 + PI / 8, 0], 1, () => { A.put(new THREE.CylinderGeometry(0.03, 0.11, L, 6), trim, [0, h / 2, r / 2], [-ap, 0, 0]); for (let i = 1; i < 12; i++) A.put(new THREE.IcosahedronGeometry(0.1 - 0.004 * i, 1), trim, [0, (h * i) / 12.5, r * (1 - i / 12.5) + 0.07]); });
    for (let i = 1; i <= tiers + 1; i++) { const f = i / (tiers + 1.9); A.put(new THREE.CylinderGeometry(r * (1 - f) + 0.1, r * (1 - f) + 0.13, 0.2, 8), trim, [x, y + h * f, z], [0, PI / 8, 0]); }
    for (let i = 0; i < tiers; i++) { const f = (i + 0.12) / (tiers + 1.9), s = 1 - f * 0.85, rr = r * (1 - f) * 0.92; for (let k = 0; k < 4; k++) A.at([x, y + h * f + 0.1, z], [0, (k * PI) / 2 + (i % 2 ? PI / 4 : 0), 0], 1, () => A.at([0, 0, rr - 0.16], [0, 0, 0], s, () => { bx(0.86, 1.2, 0.5, ashS, 0, 0.6, 0); A.put(archPane(0.5, 1.15), dark, [0, 0.08, 0.262]); A.put(archRing(0.5, 1.15, 0.09, 0.08), trim, [0, 0.08, 0.25]); gableWall(1.0, 0.9, 0.62, [0, 1.2, 0], 0, trim); A.ball(0.09, trim, 0, 2.16, 0.2); })); }
    A.cyl(0.05, 1.5, gold, x, y + h + 0.5, z, [0, 0, 0], 8); A.box(0.75, 0.1, 0.1, gold, x, y + h + 0.85, z, 0.02); A.ball(0.2, gold, x, y + h - 0.05, z); };
  const statue = (x: number, y: number, z: number, s: number, k: number) => { A.put(new THREE.CylinderGeometry(0.13 * s, 0.21 * s, 1.05 * s, 9), trim, [x, y + 0.52 * s, z]); A.ball(0.12 * s, trim, x, y + 1.2 * s, z); A.put(new THREE.CylinderGeometry(0.13 * s, 0.1 * s, 0.1 * s, 7), trim, [x, y + 1.33 * s, z]); bx(0.36 * s, 0.1 * s, 0.14 * s, trim, x, y + 0.82 * s, z + 0.1 * s, [0, 0, k % 2 ? 0.3 : -0.3]); };
  /** church door: four nested orders with their little columns, oak leaves with iron straps */
  const portal = (x: number, z: number, w: number, h: number) => { for (let k = 0; k < 4; k++) A.put(archRing(w + k * 0.42, h + k * 0.3, 0.21, 0.28 + k * 0.2), k % 2 ? ashS : trim, [x, 0, z + 0.02]); A.put(archPane(w, h), M.plank, [x, 0, z + 0.07]); bx(0.07, h * 0.8, 0.06, dark, x, h * 0.4, z + 0.09); for (const y of [0.22, 0.52]) bx(w * 0.94, 0.07, 0.05, M.iron, x, h * y, z + 0.1);
    for (const s of [-1, 1]) for (let k = 0; k < 3; k++) { const a = x + s * (w / 2 + 0.22 + k * 0.42); A.cyl(0.08, h * 0.62, trim, a, h * 0.31, z + 0.42 + k * 0.2, [0, 0, 0], 10); A.ball(0.13, trim, a, h * 0.63, z + 0.42 + k * 0.2); } bx(w + 1.6, 0.14, 1.5, trim, x, 0.07, z + 0.7); };
  return { bx, gableWall, win, louvre, pinnacle, course, battlement, buttress, slope, spire, statue, portal }; };

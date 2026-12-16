// El carpintero · ARCHITECTURE: Florence about 1409, built once. Photo textures laid in metres, real relief, no ink on buildings.
// Houses: plaster in ochre, siena or cream over a pietra serena plinth or rusticated stone, recessed arched windows with stone
// frames and green shutters, string courses, some upper floors jettied out on wooden brackets, deep Florentine eaves (gronda) on
// rafters, terracotta roofs with real curved tiles. The baptistery: an octagon of white marble framed in green.
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { real } from "../../kit/real_materials";
import { PIAZZA, BAPT, SHOP, STREET, DOOR, GRILLE, CELL, CAMPANILE } from "./layout";

let seed = 1409;
const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
export const M = {
  ochre: () => real("ochre", { metres: 2.6, stain: 0.55, moss: 0.04 }),
  siena: () => real("siena", { metres: 2.6, stain: 0.55, moss: 0.04 }),
  cream: () => real("cream", { metres: 2.6, stain: 0.6, moss: 0.04 }),
  stone: () => real("stone", { metres: 2.2, stain: 0.45, moss: 0.12 }),
  pietra: () => real("slab", { metres: 1.4, stain: 0.3, rough: 0.75, tint: "#c4c8cc" }),
  slab: () => real("slab", { metres: 1.0, stain: 0.4, rough: 0.82, tint: "#d8d4cc" }),
  terra: () => real("terra", { metres: 1.3, stain: 0.4, moss: 0.08, rough: 0.8 }),
  marble: () => real("marble", { metres: 3.2, stain: 0.16, rough: 0.38 }),
  verde: () => real("verde", { metres: 2.2, stain: 0.08, rough: 0.32 }),
  wood: () => real("wood", { metres: 1.6, stain: 0.3 }),
  darkwood: () => real("darkwood", { metres: 1.8, stain: 0.25 }),
  planks: () => real("planks", { metres: 1.6, stain: 0.3 }),
  shutter: () => real("shutter", { metres: 1.2, stain: 0.35 }),
  iron: () => real("iron", { metres: 0.8, stain: 0.2, rough: 0.55, metal: 0.4 }),
  linen: () => real("linen", { metres: 1.0, stain: 0.2, rough: 0.95 }),
  straw: () => real("straw", { metres: 0.9, stain: 0.3, rough: 1 }),
  dirt: () => real("dirt", { metres: 2.0, stain: 0.5, rough: 1 }),
};
const PLASTER = { ochre: M.ochre, siena: M.siena, cream: M.cream };
export const dark = new THREE.MeshStandardMaterial({ color: "#1d1915", roughness: 0.95 });
/** window glow at night (the fija/film toggles emissiveIntensity by this colour) */
export const GLOW = "#ffb25a";
export const glowMat = () => new THREE.MeshStandardMaterial({ color: "#3a2a1c", emissive: GLOW, emissiveIntensity: 0, roughness: 0.9 });

const add = (g: THREE.Object3D, geo: THREE.BufferGeometry, m: THREE.Material, x: number, y: number, z: number, ry = 0) => {
  const me = new THREE.Mesh(geo, m); me.position.set(x, y, z); me.rotation.y = ry; me.castShadow = me.receiveShadow = true; g.add(me); return me; };
export const box = (g: THREE.Object3D, w: number, h: number, d: number, m: THREE.Material, x: number, y: number, z: number, ry = 0) => add(g, new THREE.BoxGeometry(w, h, d), m, x, y + h / 2, z, ry);

/** a round-headed opening as a hole path (cx, sill y0, width, total height) */
const arch = (p: THREE.Path, cx: number, y0: number, w: number, h: number) => {
  const r = w / 2; p.moveTo(cx - r, y0); p.lineTo(cx + r, y0); p.lineTo(cx + r, y0 + h - r); p.absarc(cx, y0 + h - r, r, 0, Math.PI, false); p.lineTo(cx - r, y0); return p; };
/** a wall slab x 0..w, y y0..y1, with round-headed holes; outer face at z = 0, thickness t inward */
const slabWithHoles = (w: number, y0: number, y1: number, t: number, holes: [number, number, number, number][]) => {
  const s = new THREE.Shape(); s.moveTo(0, y0); s.lineTo(w, y0); s.lineTo(w, y1); s.lineTo(0, y1); s.lineTo(0, y0);
  for (const [cx, sy, hw, hh] of holes) s.holes.push(arch(new THREE.Path(), cx, sy, hw, hh));
  const geo = new THREE.ExtrudeGeometry(s, { depth: t, bevelEnabled: false, curveSegments: 10 }); geo.translate(0, 0, -t); return geo; };
/** stone surround of a round-headed opening, standing proud of the wall by `out` */
const surround = (g: THREE.Object3D, cx: number, y0: number, w: number, h: number, z: number, m: THREE.Material, k = 0.13, out = 0.06) => {
  const r = w / 2;
  box(g, k, h - r, k + out, m, cx - r - k / 2, y0, z + out / 2 - k / 2 + 0.02); box(g, k, h - r, k + out, m, cx + r + k / 2, y0, z + out / 2 - k / 2 + 0.02);
  const a = new THREE.Mesh(new THREE.TorusGeometry(r + k / 2, k / 2, 6, 18, Math.PI), m); a.position.set(cx, y0 + h - r, z + 0.02); a.scale.z = (k + out) / k; a.castShadow = true; g.add(a); };

/** curved terracotta roof slope, ridge along x: a surface with real half-pipe tiles running down it (coppi) */
const tiledSlope = (g: THREE.Object3D, x0: number, x1: number, zEave: number, yEave: number, zRidge: number, yRidge: number, ribs = true) => {
  const len = x1 - x0, run = Math.hypot(zRidge - zEave, yRidge - yEave), ang = Math.atan2(yRidge - yEave, Math.abs(zRidge - zEave)), dir = Math.sign(zEave - zRidge);
  const sl = new THREE.Mesh(new THREE.BoxGeometry(len, 0.06, run), M.terra()); sl.position.set((x0 + x1) / 2, (yEave + yRidge) / 2, (zEave + zRidge) / 2); sl.rotation.x = dir * ang; sl.castShadow = sl.receiveShadow = true; g.add(sl);
  if (!ribs) return;
  const d = new THREE.Vector3(0, yRidge - yEave, zRidge - zEave).normalize(), up = new THREE.Vector3(1, 0, 0).cross(d); if (up.y < 0) up.negate();
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d), xp = new THREE.Vector3(0, 0, 1).applyQuaternion(q); // the middle of the half pipe (theta = pi/2 -> local +x... we use +z after turning)
  const spin = Math.atan2(new THREE.Vector3().crossVectors(xp, up).dot(d), xp.dot(up)); q.premultiply(new THREE.Quaternion().setFromAxisAngle(d, spin));
  const n = Math.floor(len / 0.26), rib = new THREE.CylinderGeometry(0.075, 0.08, run, 7, 1, true, -Math.PI / 2, Math.PI), im = new THREE.InstancedMesh(rib, M.terra(), n), Q = new THREE.Object3D();
  for (let i = 0; i < n; i++) { Q.position.set(x0 + (i + 0.5) * len / n, (yEave + yRidge) / 2 + 0.035, (zEave + zRidge) / 2); Q.quaternion.copy(q); Q.updateMatrix(); im.setMatrixAt(i, Q.matrix); }
  im.castShadow = im.receiveShadow = true; g.add(im);
  // the round ends of the tiles at the eave (discs across the slope)
  const cap = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.08, 0.08, 0.04, 10, 1, false, -Math.PI / 2, Math.PI), M.terra(), n);
  for (let i = 0; i < n; i++) { Q.position.set(x0 + (i + 0.5) * len / n, yEave + 0.035, zEave); Q.quaternion.copy(q); Q.updateMatrix(); cap.setMatrixAt(i, Q.matrix); }
  cap.castShadow = true; g.add(cap); };

export type HouseOpt = { w: number; floors: number; plaster: keyof typeof PLASTER; ground?: "stone" | "plaster"; jetty?: boolean; door?: number; doorW?: number; shop?: number; shopW?: number;
  closed?: number[]; lit?: number[]; depth?: number; noDoor?: boolean; hollow?: boolean; holes?: [number, number, number, number][] };
/** one town house in local space: facade in the plane z = 0 facing +z, x 0..w. Returns lamp and window spots (local). */
export const house = (o: HouseOpt) => {
  const g = new THREE.Group(), G = 4.0, FL = 3.5, H = G + (o.floors - 1) * FL, depth = o.depth ?? 9, t = 0.4, J = o.jetty ? 0.6 : 0, P = PLASTER[o.plaster]();
  const glow: THREE.Vector3[] = [], lamps: THREE.Vector3[] = [];
  // ground floor: door, shop arch or a small window
  const gh: [number, number, number, number][] = [];
  const doorX = o.noDoor ? undefined : o.door ?? (o.shop === undefined ? o.w * (0.25 + 0.5 * rnd()) : undefined);
  if (doorX !== undefined) gh.push([doorX, 0, o.doorW ?? 1.25, 2.6]);
  if (o.shop !== undefined) gh.push([o.shop, 0, o.shopW ?? 3.0, 3.4]);
  for (const h of o.holes ?? []) gh.push(h);
  const gm = o.ground === "stone" ? M.stone() : P;
  add(g, slabWithHoles(o.w, 0, G, t, gh), gm, 0, 0, 0);
  if (o.ground !== "stone") { // stone plinth, broken by the openings
    let a = 0; for (const [cx, , hw] of [...gh].filter((h) => h[1] < 0.5).sort((p, q) => p[0] - q[0]).concat([[o.w + 10, 0, 0, 0]])) { const b = Math.min(o.w, cx - hw / 2 - 0.2); if (b - a > 0.1) box(g, b - a, 0.55, 0.08, M.pietra(), (a + b) / 2, 0, 0.02); a = cx + hw / 2 + 0.2; } }
  for (const [cx, sy, hw, hh] of gh) { surround(g, cx, sy, hw, hh, 0, M.pietra(), 0.2, 0.05); if (sy > 0.5) continue; if (hw < 2) { const d = box(g, hw, hh, 0.08, M.darkwood(), cx, 0, -0.14); d.name = "door"; } else if (!o.hollow) box(g, hw + 0.4, hh + 0.4, 0.05, dark, cx, 0, -0.62); }
  // upper floors: the facade slab with arched windows (jettied forward when J > 0)
  const per = Math.max(2, Math.floor(o.w / 2.5)), wins: [number, number, number, number][] = [];
  for (let f = 1; f < o.floors; f++) for (let i = 0; i < per; i++) wins.push([o.w * (i + 0.5) / per, G + (f - 1) * FL + 0.95, 0.9, 1.75]);
  const up = add(g, slabWithHoles(o.w, G, H, t, wins), P, 0, 0, J);
  void up;
  wins.forEach(([cx, sy, hw, hh], i) => {
    surround(g, cx, sy, hw, hh, J, M.pietra());
    box(g, hw + 0.36, 0.1, 0.22, M.pietra(), cx, sy - 0.1, J + 0.06); // sill
    const lit = (o.lit ?? []).includes(i), back = box(g, hw + 0.2, hh + 0.2, 0.05, lit ? glowMat() : dark, cx, sy - 0.1, J - t - 0.1);
    if (lit) glow.push(new THREE.Vector3(cx, sy + hh * 0.5, J - 0.2));
    if ((o.closed ?? []).includes(i)) box(g, hw, hh - hw / 2, 0.05, M.shutter(), cx, sy, J - 0.1);
    else for (const s of [-1, 1]) { const sh = box(g, hw / 2, hh - hw / 2, 0.05, M.shutter(), 0, sy, 0); sh.position.set(cx + s * (hw / 2 + 0.16 + hw / 4), sy + (hh - hw / 2) / 2, J + 0.06 + 0.04 * rnd()); sh.rotation.y = s * (0.05 + 0.25 * rnd()); }
  });
  // string courses at each floor line
  for (let f = 1; f < o.floors; f++) box(g, o.w + (f === 1 && J ? 0 : 0), 0.13, 0.14, M.pietra(), o.w / 2, G + (f - 1) * FL + 0.55, J + 0.05);
  // the jetty: wooden beams with braces under the projecting floor, a board soffit
  if (J) {
    box(g, o.w, 0.06, J, M.wood(), o.w / 2, G - 0.04, J / 2);
    for (let x = 0.4; x < o.w; x += 0.85) { box(g, 0.16, 0.2, J + 0.4, M.darkwood(), x, G - 0.24, J / 2 - 0.15);
      const br = box(g, 0.12, 0.85, 0.12, M.darkwood(), x, G - 0.95, J * 0.45); br.rotation.x = -0.6; }
  }
  // the deep Florentine eave: rafters on a board, then the tiled roof running back to a ridge
  const fz = J, eave = 1.25;
  for (let x = 0.15; x < o.w; x += 0.55) { const r = box(g, 0.12, 0.14, eave + 0.3, M.darkwood(), x, H - 0.06, fz + eave / 2 - 0.1); r.rotation.x = -0.12; }
  box(g, o.w + 0.1, 0.05, eave + 0.3, M.planks(), o.w / 2, H + 0.1, fz + eave / 2 - 0.1);
  tiledSlope(g, -0.05, o.w + 0.05, fz + eave, H + 0.2, -depth / 2, H + 0.2 + (depth / 2 + eave) * 0.32);
  tiledSlope(g, -0.05, o.w + 0.05, -depth - 0.4, H + 0.2, -depth / 2, H + 0.2 + (depth / 2 + eave) * 0.32, false);
  // body behind the facade (its sides show at the street ends)
  if (!o.hollow) box(g, o.w, H, depth - 0.7, P, o.w / 2, 0, -0.7 - (depth - 0.7) / 2);
  else { box(g, o.w, H - G, depth - 0.7, P, o.w / 2, G, -0.7 - (depth - 0.7) / 2); box(g, o.w, 0.3, 0.3, M.darkwood(), o.w / 2, G - 0.3, -0.55); }
  // a wall lantern on an iron arm, by the door
  if (doorX !== undefined && rnd() < 0.7) { const lx = doorX + (doorX < o.w / 2 ? 1.2 : -1.2); lamps.push(new THREE.Vector3(lx, 3.15, 0.55)); }
  return { g, glow, lamps, H, J, spots: wins.map(([cx, sy], i) => ({ p: new THREE.Vector3(cx, sy, J), floor: 1 + Math.floor(i / per) })) };
};

/** an iron wall lantern: bracket, cage and a glowing pane (emissive colour GLOW) */
export const lantern = (g: THREE.Object3D, p: THREE.Vector3, ry: number) => {
  const q = new THREE.Group(); q.position.copy(p); q.rotation.y = ry; g.add(q);
  box(q, 0.05, 0.05, 0.6, M.iron(), 0, 0.28, -0.3);
  box(q, 0.26, 0.04, 0.26, M.iron(), 0, 0.18, 0); box(q, 0.3, 0.04, 0.3, M.iron(), 0, -0.22, 0);
  const pane = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.09, 0.36, 8), glowMat()); pane.position.y = -0.02; q.add(pane);
  const cone = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.18, 8), M.iron()); cone.position.y = 0.28; q.add(cone);
  return q; };

/** large sandstone paving with real joints, merged */
export const paving = (x0: number, x1: number, z0: number, z1: number, sx = 1.15, sz = 0.72) => {
  const parts: THREE.BufferGeometry[] = [];
  for (let z = z0, row = 0; z < z1 - 0.01; z += sz, row++) {
    const off = (row % 3) * sx * 0.33;
    for (let x = x0 - off; x < x1 - 0.01; x += sx) {
      const a = Math.max(x, x0), b = Math.min(x + sx, x1), c = Math.min(z + sz, z1); if (b - a < 0.05) continue;
      const h = 0.1 + 0.008 * rnd(), q = new THREE.BoxGeometry(b - a - 0.016, h, c - z - 0.016);
      q.translate((a + b) / 2, -0.1 + h / 2 + 0.006 * (rnd() - 0.5), (z + c) / 2); parts.push(q.toNonIndexed()); } }
  const me = new THREE.Mesh(mergeGeometries(parts), M.slab()); me.receiveShadow = true;
  const bed = new THREE.Mesh(new THREE.BoxGeometry(x1 - x0, 0.1, z1 - z0), new THREE.MeshStandardMaterial({ color: "#3e3a34", roughness: 1 })); bed.position.set((x0 + x1) / 2, -0.12, (z0 + z1) / 2);
  const g = new THREE.Group(); g.add(me, bed); return g; };

/** the baptistery: octagon, white marble walls framed by green pilasters and bands, blind arches in the second tier,
 *  an attic, a low white pyramid roof and a lantern; bronze doors on the face towards the square's south-east */
export const baptistery = () => {
  const g = new THREE.Group(), { R } = BAPT, side = 2 * R * Math.sin(Math.PI / 8), apo = R * Math.cos(Math.PI / 8);
  g.position.set(BAPT.x, 0, BAPT.z);
  // a three-step stone base
  for (let s = 0; s < 3; s++) { const b = new THREE.Mesh(new THREE.CylinderGeometry(R + 1.2 - s * 0.35, R + 1.2 - s * 0.35, 0.18, 8), M.pietra()); b.position.y = 0.09 + s * 0.18; b.rotation.y = Math.PI / 8; b.receiveShadow = b.castShadow = true; g.add(b); }
  const y0 = 0.54;
  for (let k = 0; k < 8; k++) {
    const f = new THREE.Group(), a = (k / 8) * Math.PI * 2; f.rotation.y = a; f.position.set(Math.sin(a) * apo, 0, Math.cos(a) * apo); g.add(f);
    // tier 1: white face with a green frame; a door on face 1 (towards +x+z, the shop side), otherwise a framed blind panel
    box(f, side, BAPT.h1 - y0, 0.5, M.marble(), 0, y0, -0.25);
    box(f, side, 0.35, 0.56, M.verde(), 0, y0, -0.25); box(f, side, 0.3, 0.6, M.verde(), 0, BAPT.h1 - 0.3, -0.25);
    for (const s of [-1, 1]) box(f, 0.55, BAPT.h1 - y0, 0.62, M.verde(), s * (side / 2 - 0.27), y0, -0.25); // corner pilasters
    if (k === 1) { box(f, 2.3, 4.3, 0.2, M.verde(), 0, y0 + 0.35, 0.03); const d = box(f, 1.9, 3.9, 0.12, new THREE.MeshStandardMaterial({ color: "#6a5028", metalness: 0.85, roughness: 0.42 }), 0, y0 + 0.35, 0.12);
      for (let r = 0; r < 4; r++) for (const s of [-1, 1]) box(f, 0.78, 0.82, 0.05, new THREE.MeshStandardMaterial({ color: "#9a7838", metalness: 0.9, roughness: 0.36 }), s * 0.45, y0 + 0.55 + r * 0.95, 0.2); void d; }
    else for (const s of [-1, 1]) { const x = s * side * 0.21; box(f, 1.35, 0.12, 0.06, M.verde(), x, 1.9, 0.02); box(f, 1.35, 0.12, 0.06, M.verde(), x, 5.0, 0.02); box(f, 0.12, 3.1, 0.06, M.verde(), x - 0.62, 1.9, 0.02); box(f, 0.12, 3.1, 0.06, M.verde(), x + 0.62, 1.9, 0.02); }
    // cornice
    box(f, side + 0.25, 0.22, 0.9, M.marble(), 0, BAPT.h1, -0.2);
    // tier 2: three blind arches in green on white, a small window in the middle one
    box(f, side, BAPT.h2 - BAPT.h1 - 0.22, 0.5, M.marble(), 0, BAPT.h1 + 0.22, -0.3);
    for (const s of [-1, 1]) box(f, 0.5, BAPT.h2 - BAPT.h1 - 0.22, 0.6, M.verde(), s * (side / 2 - 0.25), BAPT.h1 + 0.22, -0.3);
    for (let i = -1; i <= 1; i++) { const x = i * side * 0.29, w = side * 0.22;
      for (const s of [-1, 1]) box(f, 0.14, 2.6, 0.1, M.verde(), x + s * w / 2, BAPT.h1 + 0.6, -0.02);
      const a2 = new THREE.Mesh(new THREE.TorusGeometry(w / 2, 0.07, 6, 16, Math.PI), M.verde()); a2.position.set(x, BAPT.h1 + 3.2, 0.0); f.add(a2);
      if (i === 0) { const wn = box(f, 0.7, 1.3, 0.1, glowMat(), x, BAPT.h1 + 1.5, -0.02); wn.name = "baptWin"; box(f, 0.9, 0.1, 0.2, M.marble(), x, BAPT.h1 + 1.4, 0.03); } }
    box(f, side + 0.2, 0.2, 0.85, M.marble(), 0, BAPT.h2, -0.25);
    // attic with green and white stripes
    box(f, side, BAPT.h3 - BAPT.h2 - 0.2, 0.5, M.marble(), 0, BAPT.h2 + 0.2, -0.3);
    for (let i = 0; i < 6; i++) box(f, side / 13, BAPT.h3 - BAPT.h2 - 0.5, 0.08, M.verde(), (i - 2.5) * side / 6, BAPT.h2 + 0.35, -0.04);
    box(f, side + 0.3, 0.22, 0.95, M.marble(), 0, BAPT.h3, -0.2);
  }
  // low white pyramid roof with ribs and the lantern
  const roof = new THREE.Mesh(new THREE.ConeGeometry(R + 0.3, BAPT.roof - BAPT.h3 - 0.2, 8, 1, true), M.marble()); roof.position.y = (BAPT.h3 + 0.2 + BAPT.roof) / 2; roof.rotation.y = Math.PI / 8; roof.castShadow = roof.receiveShadow = true; g.add(roof);
  for (let k = 0; k < 8; k++) { const a = (k / 8) * Math.PI * 2 + Math.PI / 8, rib = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.2, R + 0.6), M.verde()), L = R + 0.3;
    rib.position.set(Math.sin(a) * L / 2, (BAPT.h3 + 0.3 + BAPT.roof) / 2, Math.cos(a) * L / 2); g.add(rib); rib.lookAt(BAPT.x, BAPT.roof + 0.1, BAPT.z); rib.castShadow = true; }
  const lr = BAPT.lantern - BAPT.roof;
  for (let k = 0; k < 8; k++) { const a = (k / 8) * Math.PI * 2, c = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, lr * 0.62, 8), M.marble()); c.position.set(Math.sin(a) * 1.0, BAPT.roof + lr * 0.31, Math.cos(a) * 1.0); c.castShadow = true; g.add(c); }
  const lt = new THREE.Mesh(new THREE.CylinderGeometry(1.2, 1.25, 0.25, 8), M.marble()); lt.position.y = BAPT.roof + lr * 0.66; g.add(lt);
  const cp = new THREE.Mesh(new THREE.ConeGeometry(1.15, lr * 0.32, 8), M.marble()); cp.position.y = BAPT.roof + lr * 0.84; g.add(cp);
  const ball = new THREE.Mesh(new THREE.SphereGeometry(0.28, 16, 12), new THREE.MeshStandardMaterial({ color: "#c49a40", metalness: 0.9, roughness: 0.3 })); ball.position.y = BAPT.lantern + 0.2; g.add(ball);
  g.traverse((o) => { const m = o as THREE.Mesh; if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } });
  return g; };

/** Giotto's bell tower: square, four storeys of white marble framed in green with pink panels, paired windows above, a cornice */
export const campanile = (x: number, z: number, w: number, h: number) => {
  const g = new THREE.Group(); g.position.set(x, 0, z);
  const pink = real("marble", { metres: 3.2, stain: 0.16, rough: 0.4, tint: "#f0c8c0" }), L = [0, 0.16, 0.3, 0.46, 0.62, 0.78, 0.95];
  box(g, w, h, w, M.marble(), 0, 0, 0);
  for (const y of L) box(g, w + 0.3, 0.45, w + 0.3, M.verde(), 0, y * h, 0);
  for (let s = 0; s < 4; s++) { const f = new THREE.Group(); f.rotation.y = s * Math.PI / 2; g.add(f);
    for (const sx of [-1, 1]) box(f, 0.6, h * 0.95, 0.25, M.verde(), sx * (w / 2 - 0.15), 0, w / 2 - 0.05);
    for (let k = 0; k < 3; k++) box(f, w * 0.6, h * 0.1, 0.08, pink, 0, (L[k] + 0.03) * h, w / 2 + 0.02);
    for (let k = 3; k < 6; k++) for (const sx of [-1, 1]) { const wy = (L[k] + 0.025) * h, ww = 0.9, wh = h * 0.11; box(f, ww, wh, 0.1, dark, sx * w * 0.18, wy, w / 2 + 0.01); const a = new THREE.Mesh(new THREE.TorusGeometry(ww / 2 + 0.08, 0.08, 6, 14, Math.PI), M.verde()); a.position.set(sx * w * 0.18, wy + wh, w / 2 + 0.05); f.add(a); } }
  box(g, w + 1.2, 0.8, w + 1.2, M.marble(), 0, h, 0);
  g.traverse((o) => { const m = o as THREE.Mesh; if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } });
  return g; };

/** place a local-space house so its facade faces `face` (unit vector in xz) with its left end at (x, z) */
const put = (root: THREE.Object3D, h: ReturnType<typeof house>, x: number, z: number, ry: number, lamps: THREE.Vector3[], glow: THREE.Vector3[]) => {
  h.g.position.set(x, 0, z); h.g.rotation.y = ry; root.add(h.g); h.g.updateMatrixWorld(true);
  for (const p of h.lamps) { const w = p.clone().applyMatrix4(h.g.matrixWorld); lamps.push(w); lantern(root, w, ry); }
  for (const p of h.glow) glow.push(p.clone().applyMatrix4(h.g.matrixWorld));
  const n = new THREE.Vector3(Math.sin(ry), 0, Math.cos(ry)); for (const s of h.spots) WINDOWS.push({ p: s.p.clone().applyMatrix4(h.g.matrixWorld), n, floor: s.floor }); };
/** every upper-floor window of the town (world): sill centre on the facade plane, outward normal, floor number */
export const WINDOWS: { p: THREE.Vector3; n: THREE.Vector3; floor: number }[] = [];
const PL: (keyof typeof PLASTER)[] = ["ochre", "siena", "cream", "ochre", "siena", "cream", "ochre"];

/** the square with the baptistery, the ring of houses, the carpenter's shop and the street with his door */
export const florence = () => {
  WINDOWS.length = 0;
  const root = new THREE.Group(), lamps: THREE.Vector3[] = [], glow: THREE.Vector3[] = [];
  root.add(paving(PIAZZA.x0, PIAZZA.x1, PIAZZA.z0, PIAZZA.z1), paving(STREET.x0, STREET.x1, STREET.z1 > 0 ? PIAZZA.z1 : 0, STREET.z1, 1.0, 0.62));
  root.add(baptistery(), campanile(CAMPANILE.x, CAMPANILE.z, CAMPANILE.w, CAMPANILE.h));
  // north row (facing +z), west row (facing +x), south row west of the street (facing −z)
  for (let x = PIAZZA.x0, i = 0; x < PIAZZA.x1 - 1; i++) { const w = 6 + 3 * rnd(); put(root, house({ w: Math.min(w, PIAZZA.x1 - x), floors: 3 + (i % 2), plaster: PL[i % 7], jetty: i % 3 === 1, ground: i % 4 === 0 ? "stone" : "plaster", lit: [0, 3] }), x, PIAZZA.z0, 0, lamps, glow); x += w; }
  for (let z = PIAZZA.z1, i = 0; z > PIAZZA.z0 + 1; i++) { const w = 6 + 3 * rnd(); put(root, house({ w: Math.min(w, z - PIAZZA.z0), floors: 3 + ((i + 1) % 2), plaster: PL[(i + 3) % 7], jetty: i % 3 === 2, lit: [1] }), PIAZZA.x0, z, Math.PI / 2, lamps, glow); z -= w; }
  for (let x = STREET.x0, i = 0; x > PIAZZA.x0 + 1; i++) { const w = 6 + 3 * rnd(); put(root, house({ w: Math.min(w, x - PIAZZA.x0), floors: 3 + (i % 2), plaster: PL[(i + 5) % 7], jetty: i % 2 === 0, lit: [2] }), x, PIAZZA.z1, Math.PI, lamps, glow); x -= w; }
  // east row (facing −x): the shop house in the middle
  const s0 = SHOP.z0 - 3, half = (s0 - PIAZZA.z0) / 2; // local x of an east-row facade runs with +z
  put(root, house({ w: half, floors: 4, plaster: "cream", ground: "stone", lit: [1] }), PIAZZA.x1, PIAZZA.z0, -Math.PI / 2, lamps, glow);
  put(root, house({ w: half, floors: 3, plaster: "siena", jetty: true, lit: [0] }), PIAZZA.x1, PIAZZA.z0 + half, -Math.PI / 2, lamps, glow);
  const shopW = SHOP.z1 + 3 - s0;
  const shop = house({ w: shopW, floors: 3, plaster: "ochre", shop: SHOP.arch - s0, shopW: SHOP.archW, door: 1.3, lit: [2], hollow: true });
  put(root, shop, PIAZZA.x1, s0, -Math.PI / 2, lamps, glow);
  { const rest = PIAZZA.z1 - (SHOP.z1 + 3); if (rest > 1) put(root, house({ w: rest, floors: 4, plaster: "cream", lit: [0] }), PIAZZA.x1, SHOP.z1 + 3, -Math.PI / 2, lamps, glow); }
  // the street: west side (facing +x) and east side (facing −x) with the carpenter's door
  for (let z = STREET.z1, i = 0; z > STREET.z0 + 0.5; i++) { const w = 5.5 + 3 * rnd(); put(root, house({ w: Math.min(w, z - STREET.z0), floors: 4, plaster: PL[(i + 2) % 7], jetty: i % 2 === 1, lit: [0, 2] }), STREET.x0, z, Math.PI / 2, lamps, glow); z -= w; }
  const C0 = DOOR.z - 4, fill = (a: number, b: number) => { const n = Math.max(1, Math.round((b - a) / 7)), out: [number, number][] = []; for (let k = 0; k < n; k++) out.push([a + (b - a) * k / n, (b - a) / n]); return out; };
  const segs = [...fill(STREET.z0, C0), [C0, 7.5] as [number, number], ...fill(C0 + 7.5, STREET.z1)];
  let i = 0;
  for (const [z, wl] of segs) { const carp = z === C0, w = wl;
    put(root, house({ w: wl, floors: carp ? 3 : 4, plaster: carp ? "siena" : PL[(i + 4) % 7], jetty: !carp && i % 2 === 0, door: carp ? DOOR.z - z : undefined, doorW: DOOR.w, lit: carp ? [] : [1], hollow: carp, holes: carp ? [[GRILLE.z - z, GRILLE.y, GRILLE.w, GRILLE.h]] : undefined }), STREET.x1, z, -Math.PI / 2, lamps, glow);
    if (carp) { // the barred window beside the door: a hole in the facade is cheaper as a dark-glowing recess with iron bars in front
      const gx = STREET.x1 - 0.03, gq = new THREE.Group(); root.add(gq);
      for (let k = 0; k < 4; k++) { const b = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, GRILLE.h, 6), M.iron()); b.position.set(STREET.x1 + 0.2, GRILLE.y + GRILLE.h / 2, GRILLE.z - GRILLE.w / 2 + (k + 0.5) * GRILLE.w / 4); b.castShadow = true; gq.add(b); }
      for (let k = 0; k < 2; k++) { const b = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, GRILLE.w, 6), M.iron()); b.rotation.x = Math.PI / 2; b.position.set(STREET.x1 + 0.2, GRILLE.y + (k + 1) * GRILLE.h / 3, GRILLE.z); gq.add(b); }
    }
    void w; i++; }
  // washing lines across the street
  for (const [lz, y] of [[16, 8.4], [33, 8.9], [47, 8.2], [61, 9.0]]) {
    const line = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, STREET.x1 - STREET.x0 + 1, 4), M.darkwood()); line.rotation.z = Math.PI / 2; line.position.set((STREET.x0 + STREET.x1) / 2, y, lz); root.add(line);
    for (let k = 0; k < 4; k++) { const c = new THREE.Mesh(new THREE.PlaneGeometry(0.55 + 0.3 * rnd(), 0.7 + 0.4 * rnd()), new THREE.MeshStandardMaterial({ color: ["#e8e0d0", "#c4543a", "#4a6a9a", "#e0c070"][k], side: THREE.DoubleSide, roughness: 1 }));
      c.position.set(STREET.x0 + 0.8 + k * 0.85 + 0.2 * rnd(), y - 0.4, lz); c.rotation.y = Math.PI / 2 * 0 + 0.0; c.rotation.y = 0; c.castShadow = true; root.add(c); } }
  return { root, lamps, glow };
};

/** inside the shop: a deep room behind the arch, workbench with shavings, planks leaning, saws and planes on the back wall */
export const shopInside = () => {
  const g = new THREE.Group(), x0 = SHOP.x + 0.4, x1 = SHOP.x + 6.5, z0 = SHOP.z0, z1 = SHOP.z1;
  box(g, x1 - x0, 0.05, z1 - z0, M.planks(), (x0 + x1) / 2, -0.04, (z0 + z1) / 2);
  box(g, 0.2, 4, z1 - z0, M.ochre(), x1, 0, (z0 + z1) / 2);
  for (const zz of [z0, z1]) box(g, x1 - x0, 4, 0.2, M.ochre(), (x0 + x1) / 2, 0, zz);
  box(g, x1 - x0, 0.2, z1 - z0, M.darkwood(), (x0 + x1) / 2, 3.9, (z0 + z1) / 2);
  for (let x = x0 + 0.4; x < x1; x += 1.1) box(g, 0.18, 0.24, z1 - z0, M.darkwood(), x, 3.66, (z0 + z1) / 2);
  // the bench (top at 0.86 m), legs, a vice, shavings
  const bx = SHOP.x + 2.6, bz = SHOP.arch;
  box(g, 0.75, 0.12, 2.6, M.wood(), bx, 0.74, bz);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) box(g, 0.1, 0.74, 0.1, M.darkwood(), bx + sx * 0.3, 0, bz + sz * 1.15);
  box(g, 0.2, 0.2, 0.3, M.darkwood(), bx - 0.3, 0.86, bz - 1.0);
  for (let k = 0; k < 26; k++) { const s = new THREE.Mesh(new THREE.TorusGeometry(0.04 + 0.03 * rnd(), 0.012, 4, 10, 4), new THREE.MeshStandardMaterial({ color: "#e6c48a", roughness: 0.9 })); s.position.set(bx + 0.5 * (rnd() - 0.5), 0.88, bz + 2.2 * (rnd() - 0.5)); s.rotation.set(rnd() * 3, rnd() * 3, 0); g.add(s);
    const f = s.clone(); f.position.set(bx + 1.6 * (rnd() - 0.5), 0.02, bz + 3 * (rnd() - 0.5)); g.add(f); }
  // planks leaning on the side wall, tools on the back wall
  for (let k = 0; k < 6; k++) { const p = box(g, 0.25, 2.6, 0.04, M.planks(), x0 + 1.0 + k * 0.32, 0, z0 + 0.3); p.rotation.x = -0.15; }
  for (let k = 0; k < 5; k++) { const zz = z0 + 1.2 + k * 1.1;
    if (k % 2 === 0) { const saw = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.22, 0.75), new THREE.MeshStandardMaterial({ color: "#b8bcc0", metalness: 0.8, roughness: 0.35 })); saw.position.set(x1 - 0.13, 2.0, zz); g.add(saw); box(g, 0.05, 0.16, 0.2, M.darkwood(), x1 - 0.13, 1.85, zz + 0.45); }
    else { box(g, 0.08, 0.1, 0.4, M.wood(), x1 - 0.14, 1.9, zz); box(g, 0.05, 0.08, 0.06, M.darkwood(), x1 - 0.14, 2.0, zz + 0.08); } }
  // the hanging sign over the arch: an iron arm and a board with a painted saw
  const signTex = (() => { const c = document.createElement("canvas"); c.width = 256; c.height = 160; const x = c.getContext("2d")!; x.fillStyle = "#e9d6a8"; x.fillRect(0, 0, 256, 160); x.strokeStyle = "#5a3a1e"; x.lineWidth = 10; x.strokeRect(5, 5, 246, 150);
    x.fillStyle = "#3a3a40"; x.beginPath(); x.moveTo(40, 70); x.lineTo(200, 62); x.lineTo(200, 100); x.lineTo(40, 96); x.fill(); x.fillStyle = "#8a5a2a"; x.fillRect(196, 52, 26, 56); x.fillStyle = "#e9d6a8"; for (let i = 0; i < 16; i++) { x.beginPath(); x.moveTo(44 + i * 10, 96); x.lineTo(49 + i * 10, 104); x.lineTo(54 + i * 10, 96); x.fill(); }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();
  const sign = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.6, 0.95), [M.darkwood(), M.darkwood(), M.darkwood(), M.darkwood(), new THREE.MeshStandardMaterial({ map: signTex, roughness: 0.8 }), new THREE.MeshStandardMaterial({ map: signTex, roughness: 0.8 })]);
  sign.position.set(SHOP.x - 0.95, 3.35, SHOP.arch + SHOP.archW / 2 + 0.9); sign.rotation.y = Math.PI / 2; sign.castShadow = true; g.add(sign);
  box(g, 1.1, 0.05, 0.05, M.iron(), SHOP.x - 0.55, 3.68, SHOP.arch + SHOP.archW / 2 + 0.9);
  return g; };

/** the cart: a two-wheeled handcart with plank sides, two shafts, tools and crates (the last crate is painted UNGHERIA) */
export const cart = () => {
  const g = new THREE.Group();
  box(g, 1.3, 0.08, 2.0, M.planks(), 0, 0.62, 0);
  for (const s of [-1, 1]) { box(g, 0.05, 0.32, 2.0, M.planks(), s * 0.63, 0.7, 0); const sh = box(g, 0.08, 0.08, 1.8, M.darkwood(), s * 0.5, 0.6, 1.8); sh.rotation.x = 0.28; }
  for (const s of [-1, 1]) { const w = new THREE.Group(); w.position.set(s * 0.74, 0.55, -0.1); w.rotation.z = Math.PI / 2; g.add(w);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.5, 0.05, 6, 24), M.darkwood()); rim.rotation.x = Math.PI / 2; w.add(rim);
    for (let k = 0; k < 6; k++) { const sp = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.04, 1.0), M.darkwood()); sp.rotation.y = (k / 6) * Math.PI; w.add(sp); }
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.16, 10), M.darkwood()); w.add(hub); }
  box(g, 0.55, 0.42, 0.55, M.wood(), -0.25, 0.7, -0.55); box(g, 0.45, 0.3, 0.6, M.wood(), 0.3, 0.7, 0.25);
  for (let k = 0; k < 4; k++) { const p = box(g, 0.2, 0.04, 1.6, M.planks(), -0.35 + k * 0.22, 1.13 + k * 0.03, -0.1); p.rotation.x = -0.05; }
  g.traverse((o) => { const m = o as THREE.Mesh; if (m.isMesh) { m.castShadow = m.receiveShadow = true; } });
  return g; };

/** the prison cell: rough stone walls, straw on a dirt floor, a barred window high up, a bench, bowls, an iron door */
export const cell = () => {
  const g = new THREE.Group(), { x0, x1, z0, z1, h, win } = CELL;
  box(g, x1 - x0, 0.06, z1 - z0, M.dirt(), (x0 + x1) / 2, -0.05, (z0 + z1) / 2);
  { const n = 2600, im = new THREE.InstancedMesh(new THREE.BoxGeometry(0.008, 0.008, 0.22), new THREE.MeshStandardMaterial({ color: "#c9a85a", roughness: 0.9 }), n), Q = new THREE.Object3D();
    for (let k = 0; k < n; k++) { const r = 2.2 * Math.sqrt(rnd()) * (rnd() < 0.15 ? 1.5 : 1), a = rnd() * 6.28; Q.position.set(x0 + 2.4 + Math.cos(a) * r * 1.3, 0.012 + 0.03 * rnd(), z0 + 1.7 + Math.sin(a) * r * 0.75); Q.rotation.set(0.15 * (rnd() - 0.5), rnd() * 6.28, 0.15 * (rnd() - 0.5)); Q.scale.set(1, 1, 0.5 + rnd()); Q.updateMatrix(); im.setMatrixAt(k, Q.matrix); }
    im.receiveShadow = true; g.add(im); }
  // back wall with the window hole
  add(g, slabWithHoles(x1 - x0, 0, h, 0.5, [[win.x - x0, win.y, win.w, win.h]]), M.stone(), x0, 0, z0 + 0.5);
  for (let k = 0; k < 4; k++) { const b = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, win.h, 6), M.iron()); b.position.set(win.x - win.w / 2 + (k + 0.5) * win.w / 4, win.y + win.h / 2, z0 + 0.25); b.castShadow = true; g.add(b); }
  for (const xx of [x0, x1]) box(g, 0.5, h, z1 - z0, M.stone(), xx, 0, (z0 + z1) / 2);
  box(g, x1 - x0, 0.3, z1 - z0, M.darkwood(), (x0 + x1) / 2, h, (z0 + z1) / 2);
  for (let x = x0 + 0.6; x < x1; x += 1.2) box(g, 0.22, 0.26, z1 - z0, M.darkwood(), x, h - 0.26, (z0 + z1) / 2);
  // front wall (behind the camera) with the iron door
  add(g, slabWithHoles(x1 - x0, 0, h, 0.5, [[x1 - x0 - 1.4, 0, 1.0, 2.2]]), M.stone(), x0, 0, z1 + 0.5);
  box(g, 1.0, 2.2, 0.06, M.iron(), x1 - 1.4, 0, z1 + 0.1);
  // bench, bowls, a chain ring, a candle stub on a ledge
  box(g, 2.4, 0.08, 0.45, M.planks(), x0 + 3.6, 0.45, z0 + 0.75); for (const dx of [-1, 1]) box(g, 0.1, 0.45, 0.4, M.darkwood(), x0 + 3.6 + dx * 1.0, 0, z0 + 0.75);
  for (let k = 0; k < 3; k++) { const b = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.06, 0.06, 12), M.wood()); b.position.set(x0 + 3.0 + k * 0.5, 0.52, z0 + 0.7); g.add(b); }
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.12, 0.02, 6, 16), M.iron()); ring.position.set(x1 - 0.24, 1.6, (z0 + z1) / 2); ring.rotation.y = Math.PI / 2; g.add(ring);
  const cx = x1 - 1.2, cz = z0 + 0.62;
  box(g, 0.5, 0.07, 0.3, M.stone(), cx, 1.45, cz);
  const candle = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.16, 8), new THREE.MeshStandardMaterial({ color: "#efe2c0" })); candle.position.set(cx, 1.6, cz); g.add(candle);
  const fl = new THREE.Mesh(new THREE.SphereGeometry(0.03, 8, 6), new THREE.MeshBasicMaterial({ color: "#ffe0a0" })); fl.position.set(cx, 1.72, cz); fl.scale.y = 1.8; g.add(fl);
  g.traverse((o) => { const m = o as THREE.Mesh; if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } });
  return { g, candle: new THREE.Vector3(cx, 1.78, cz + 0.08) }; };

// La campana que reconocía ladrones · ARCHITECTURE: a southern county court of Song times, built once.
// Whitewashed walls on a grey brick skirt, stepped gable walls, dark grey tile roofs with real barrel tiles,
// black lacquered columns, red lattice doors, granite paving with real joints. Photo textures in metres, no ink.
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { real, projectUV } from "../../kit/real_materials";
import { YARD, GATE, WALL, STREET, HALL, REAR } from "./layout";

const rnd = (() => { let s = 1088; return () => ((s = (s * 16807) % 2147483647) / 2147483647); })();
export const M = {
  plaster: () => real("plaster", { metres: 2.2, stain: 0.55, moss: 0.15 }),
  brick: () => real("brick", { metres: 1.6, stain: 0.5, moss: 0.3 }),
  slab: () => real("slab", { metres: 0.9, stain: 0.35, rough: 0.8 }),
  wetSlab: () => real("slab", { metres: 0.9, stain: 0.45, rough: 0.42, tint: "#c8ccd0" }),
  floorTile: () => real("slab", { metres: 0.9, stain: 0.3, rough: 0.7, tint: "#8e9098" }),
  tile: () => real("tile", { metres: 1.2, stain: 0.3, moss: 0.08, rough: 0.75 }),
  black: () => real("blackwood", { metres: 1.4, stain: 0.1, rough: 0.32 }),
  red: () => real("redwood", { metres: 1.2, stain: 0.15, rough: 0.4 }),
  wood: () => real("wood", { metres: 1.6, stain: 0.3 }),
  floor: () => real("floor", { metres: 2.0, stain: 0.2 }),
  bamboo: () => real("bamboo", { metres: 0.8, stain: 0.2, rough: 0.6 }),
};
const add = (g: THREE.Object3D, geo: THREE.BufferGeometry, m: THREE.Material, x: number, y: number, z: number, ry = 0) => {
  const me = new THREE.Mesh(geo, m); me.position.set(x, y, z); me.rotation.y = ry; me.castShadow = me.receiveShadow = true; g.add(me); return me; };
const box = (g: THREE.Object3D, w: number, h: number, d: number, m: THREE.Material, x: number, y: number, z: number, ry = 0) => add(g, new THREE.BoxGeometry(w, h, d), m, x, y + h / 2, z, ry);

/** granite paving: real slabs with 1 cm joints and a few millimetres of play, merged (one texture laid in metres) */
export const paving = (x0: number, x1: number, z0: number, z1: number, y: number, m: THREE.Material, sx = 0.92, sz = 0.6) => {
  const parts: THREE.BufferGeometry[] = [];
  for (let z = z0, row = 0; z < z1 - 0.01; z += sz, row++) {
    const off = (row % 2) * sx * 0.5;
    for (let x = x0 - off; x < x1 - 0.01; x += sx) {
      const a = Math.max(x, x0), b = Math.min(x + sx, x1), c = Math.min(z + sz, z1); if (b - a < 0.05) continue;
      const h = 0.08 + 0.006 * rnd(), q = new THREE.BoxGeometry(b - a - 0.012, h, c - z - 0.012);
      q.translate((a + b) / 2, y - 0.08 + h / 2 + 0.004 * (rnd() - 0.5), (z + c) / 2); q.rotateY(0); parts.push(q.toNonIndexed()); } }
  const me = new THREE.Mesh(mergeGeometries(parts), m); me.receiveShadow = true;
  const bed = new THREE.Mesh(new THREE.BoxGeometry(x1 - x0, 0.1, z1 - z0), new THREE.MeshStandardMaterial({ color: "#3a3734", roughness: 1 }));
  bed.position.set((x0 + x1) / 2, y - 0.1, (z0 + z1) / 2); const g = new THREE.Group(); g.add(me, bed); return g; };

/** a tiled gable roof, ridge along x: concave slopes, real covering tiles in rows, round tile ends, a ridge with swept-up ends */
export const roof = (x0: number, x1: number, z0: number, z1: number, eaveY: number, rise: number, over = 0.9) => {
  const g = new THREE.Group(), zc = (z0 + z1) / 2, half = (z1 - z0) / 2 + over, len = x1 - x0 + 2 * over * 0.6, xc = (x0 + x1) / 2;
  const prof = (s: number) => eaveY - 0.18 + rise * Math.pow(s, 1.55) + 0.18 * Math.pow(1 - s, 3); // s: 0 eave → 1 ridge, the eave lip turns up a little
  for (const side of [1, -1]) {
    const NS = 14, NX = 40, pos: number[] = [], idx: number[] = [];
    for (let j = 0; j <= NS; j++) for (let i = 0; i <= NX; i++) {
      const s = j / NS, u = i / NX, x = xc - len / 2 + len * u, end = Math.pow(Math.abs(u - 0.5) * 2, 6) * 0.22 * (1 - s);
      pos.push(x, prof(s) + end, zc + side * half * (1 - s)); }
    for (let j = 0; j < NS; j++) for (let i = 0; i < NX; i++) { const a = j * (NX + 1) + i, b = a + 1, c = a + NX + 1, d = c + 1; if (side > 0) idx.push(a, c, b, b, c, d); else idx.push(a, b, c, b, d, c); }
    const geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); geo.setIndex(idx); geo.computeVertexNormals();
    const sl = new THREE.Mesh(geo, M.tile()); sl.castShadow = sl.receiveShadow = true; g.add(sl);
    // covering tiles: half pipes down the slope every 0.24 m, and a round end at the eave
    const pitch = 0.24, n = Math.floor(len / pitch), rib = new THREE.CylinderGeometry(0.055, 0.055, 1, 8, 1, true, 0, Math.PI), cap = new THREE.CylinderGeometry(0.075, 0.075, 0.04, 14);
    const tm = M.tile(), ribs = new THREE.InstancedMesh(rib, tm, n * NS), caps = new THREE.InstancedMesh(cap, real("tile", { metres: 1.2, stain: 0.5, rough: 0.8, tint: "#9a968e" }), n);
    const Q = new THREE.Object3D(); let k = 0;
    for (let i = 0; i < n; i++) { const u = (i + 0.5) / n, x = xc - len / 2 + len * u, end = (s: number) => Math.pow(Math.abs(u - 0.5) * 2, 6) * 0.22 * (1 - s);
      for (let j = 0; j < NS; j++) { const s0 = j / NS, s1 = (j + 1) / NS, p0 = new THREE.Vector3(x, prof(s0) + end(s0), zc + side * half * (1 - s0)), p1 = new THREE.Vector3(x, prof(s1) + end(s1), zc + side * half * (1 - s1));
        Q.position.copy(p0).add(p1).multiplyScalar(0.5); Q.scale.set(1, p0.distanceTo(p1) * 1.02, 1);
        Q.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), p1.clone().sub(p0).normalize()); Q.rotateY(side > 0 ? -Math.PI / 2 : Math.PI / 2); Q.updateMatrix(); ribs.setMatrixAt(k++, Q.matrix); }
      const e = new THREE.Vector3(x, prof(0) + end(0) - 0.01, zc + side * (half + 0.01)); Q.position.copy(e); Q.scale.set(1, 1, 1); Q.quaternion.setFromAxisAngle(new THREE.Vector3(1, 0, 0), Math.PI / 2 - 0.25 * side); Q.updateMatrix(); caps.setMatrixAt(i, Q.matrix); }
    ribs.castShadow = ribs.receiveShadow = caps.castShadow = true; g.add(ribs, caps);
    // the fascia board under the eave
    const fas = new THREE.Mesh(new THREE.BoxGeometry(len, 0.18, 0.06), M.wood()); fas.position.set(xc, prof(0) - 0.14, zc + side * (half - 0.05)); fas.castShadow = true; g.add(fas);
  }
  // ridge: a stack of tiles with swept-up ends
  const top = prof(1), ridge = new THREE.Mesh(new THREE.BoxGeometry(len - 0.6, 0.3, 0.32), M.tile()); ridge.position.set(xc, top + 0.1, zc); ridge.castShadow = true; g.add(ridge);
  for (const sx of [1, -1]) for (let i = 0; i < 4; i++) { const b = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.3, 0.3), M.tile()); b.position.set(xc + sx * (len / 2 - 0.3 + i * 0.12), top + 0.12 + i * i * 0.05, zc); b.rotation.z = -sx * (0.12 + i * 0.16); b.castShadow = true; g.add(b); }
  return g; };

/** a whitewashed wall on a brick skirt, capped by a small two-slope tile coping */
export const wall = (g: THREE.Object3D, x0: number, z0: number, x1: number, z1: number, h = WALL.h, t = WALL.t) => {
  const len = Math.hypot(x1 - x0, z1 - z0), ry = -Math.atan2(z1 - z0, x1 - x0), cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
  box(g, len, 0.7, t + 0.04, M.brick(), cx, 0, cz, ry);
  box(g, len, h - 0.7, t, M.plaster(), cx, 0.7, cz, ry);
  const cop = new THREE.Group(); cop.position.set(cx, h, cz); cop.rotation.y = ry; g.add(cop);
  for (const s of [1, -1]) { const p = new THREE.Mesh(new THREE.BoxGeometry(len + 0.1, 0.05, 0.42), M.tile()); p.position.set(0, 0.12, s * 0.17); p.rotation.x = s * 0.42; p.castShadow = true; cop.add(p);
    const n = Math.floor(len / 0.22), rib = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.04, 0.04, 0.44, 6, 1, true, 0, Math.PI), M.tile(), n), Q = new THREE.Object3D();
    for (let i = 0; i < n; i++) { Q.position.set(-len / 2 + (i + 0.5) * len / n, 0.15, s * 0.17); Q.rotation.set(s * 0.42 + Math.PI / 2, 0, 0); Q.rotateY(Math.PI / 2); Q.updateMatrix(); rib.setMatrixAt(i, Q.matrix); } rib.castShadow = true; cop.add(rib); }
  const rd = new THREE.Mesh(new THREE.BoxGeometry(len + 0.12, 0.14, 0.16), M.tile()); rd.position.y = 0.26; rd.castShadow = true; cop.add(rd);
  // a dark band of soot and rain under the coping
  const band = new THREE.Mesh(new THREE.BoxGeometry(len, 0.12, t + 0.01), new THREE.MeshStandardMaterial({ color: "#2b2a28", roughness: 1 })); band.position.y = -0.06; cop.add(band);
};

/** stepped gable wall ("horse head"): the end wall of a hall that climbs in steps above the roof, each step capped */
export const steppedGable = (g: THREE.Object3D, x: number, z0: number, z1: number, base: number, peak: number) => {
  const zc = (z0 + z1) / 2, w = z1 - z0 + 0.4, n = 4;
  box(g, WALL.t, 0.7, w, M.brick(), x, 0, zc);
  for (let i = 0; i < n; i++) { // symmetric steps: each one narrower and higher, the top one just over the ridge
    const sw = w * (1 - i / n), top = base + (peak - base) * (i + 1) / n;
    box(g, WALL.t, top - 0.7, sw, M.plaster(), x, 0.7, zc);
    const cap = new THREE.Mesh(new THREE.BoxGeometry(WALL.t + 0.3, 0.12, sw + 0.12), M.tile()); cap.position.set(x, top + 0.06, zc); cap.castShadow = true; g.add(cap);
    const band = new THREE.Mesh(new THREE.BoxGeometry(WALL.t + 0.01, 0.1, sw), new THREE.MeshStandardMaterial({ color: "#2b2a28", roughness: 1 })); band.position.set(x, top - 0.05, zc); g.add(band);
    for (const s of [1, -1]) { const horn = new THREE.Mesh(new THREE.BoxGeometry(WALL.t + 0.26, 0.1, 0.3), M.tile()); horn.position.set(x, top + 0.13, zc + s * (sw / 2 + 0.06)); horn.rotation.x = s * 0.4; horn.castShadow = true; g.add(horn); } }
};

/** a lacquered column on a carved stone base */
export const column = (g: THREE.Object3D, x: number, y: number, z: number, h: number, r = 0.16) => {
  add(g, new THREE.CylinderGeometry(r + 0.09, r + 0.12, 0.22, 16), M.slab(), x, y + 0.11, z);
  add(g, new THREE.CylinderGeometry(r + 0.05, r + 0.09, 0.08, 16), M.slab(), x, y + 0.26, z);
  add(g, new THREE.CylinderGeometry(r * 0.94, r, h - 0.3, 20), M.black(), x, y + 0.3 + (h - 0.3) / 2, z);
  add(g, new THREE.BoxGeometry(r * 2.6, 0.14, r * 2.6), M.red(), x, y + h - 0.07, z); };

/** a raised hall floor: stone kerb, steps at the front centre */
const platform = (g: THREE.Object3D, x0: number, x1: number, z0: number, z1: number, hgt: number, steps = true) => {
  box(g, x1 - x0, hgt - 0.02, z1 - z0, M.slab(), (x0 + x1) / 2, 0, (z0 + z1) / 2);
  if (steps) { const n = Math.max(2, Math.round(hgt / 0.16)); for (let i = 0; i < n; i++) box(g, 3.2, hgt * (i + 1) / n, 0.32, M.slab(), (x0 + x1) / 2, 0, z1 + 0.32 * (n - i) - 0.16); }
};

/** a red lattice door leaf: frame + a grid of thin bars over paper, bottom panel */
export const latticeLeaf = (w: number, h: number, paper = "#efe4cf", glow = 0) => {
  const g = new THREE.Group(), R = M.red(), f = 0.07;
  for (const [ww, hh, x, y] of [[w, f, 0, h - f / 2], [w, f, 0, f / 2], [f, h, -w / 2 + f / 2, h / 2], [f, h, w / 2 - f / 2, h / 2], [w, f, 0, h * 0.36]] as number[][]) { const b = new THREE.Mesh(new THREE.BoxGeometry(ww, hh, 0.07), R); b.position.set(x, y, 0); b.castShadow = true; g.add(b); }
  const pan = new THREE.Mesh(new THREE.BoxGeometry(w - 2 * f, h * 0.36 - f, 0.04), R); pan.position.set(0, h * 0.18, 0); g.add(pan);
  const pm = new THREE.MeshStandardMaterial({ color: paper, roughness: 0.9, emissive: new THREE.Color("#ffb45a"), emissiveIntensity: glow, side: THREE.DoubleSide });
  const pp = new THREE.Mesh(new THREE.PlaneGeometry(w - 2 * f, h * 0.64 - 1.5 * f), pm); pp.position.set(0, h * 0.68, -0.01); g.add(pp);
  const nb = 4, nv = 7; for (let i = 1; i < nb; i++) { const b = new THREE.Mesh(new THREE.BoxGeometry(0.025, h * 0.64 - f, 0.03), R); b.position.set(-w / 2 + f + i * (w - 2 * f) / nb, h * 0.68, 0.01); g.add(b); }
  for (let i = 1; i < nv; i++) { const b = new THREE.Mesh(new THREE.BoxGeometry(w - 2 * f, 0.025, 0.03), R); b.position.set(0, h * 0.36 + i * (h * 0.64 - f) / nv, 0.01); g.add(b); }
  return g; };

/** the whole court: walls, gate, front hall, back yard, rear hall shell (its inside is in salon.ts) */
export const court = () => {
  const g = new THREE.Group();
  // ground: courtyard and the lane to the rear hall
  g.add(paving(YARD.x0, YARD.x1, YARD.z0, YARD.z1, 0, M.slab()));
  g.add(paving(-3, 3, REAR.z1, HALL.z0, 0, M.slab()));
  const earth = new THREE.Mesh(new THREE.PlaneGeometry(400, 400), real("ground", { metres: 3, stain: 0.6 })); earth.rotation.x = -Math.PI / 2; earth.position.y = -0.09; earth.receiveShadow = true; g.add(earth);
  // the gate wall with its opening, the side walls round yard and back yard
  wall(g, YARD.x0, GATE.z, -GATE.w / 2 - 0.5, GATE.z); wall(g, GATE.w / 2 + 0.5, GATE.z, YARD.x1, GATE.z);
  wall(g, YARD.x0, GATE.z, YARD.x0, HALL.z1); wall(g, YARD.x1, GATE.z, YARD.x1, HALL.z1);
  wall(g, -3.2, HALL.z0, -3.2, REAR.z1, 3.2); wall(g, 3.2, HALL.z0, 3.2, REAR.z1, 3.2);
  // gatehouse: two thick piers, a lintel, two red doors open inwards, a small roof and a blank plaque
  for (const s of [1, -1]) { box(g, 1.0, 0.7, WALL.t + 0.3, M.brick(), s * (GATE.w / 2 + 0.5), 0, GATE.z); box(g, 1.0, GATE.h + 0.9, WALL.t + 0.2, M.plaster(), s * (GATE.w / 2 + 0.5), 0.7, GATE.z);
    const leaf = new THREE.Group(); leaf.position.set(s * GATE.w / 2, 0, GATE.z - 0.1); leaf.rotation.y = -s * 1.25; g.add(leaf);
    const d = new THREE.Mesh(new THREE.BoxGeometry(GATE.w / 2, GATE.h, 0.09), M.red()); d.position.set(-s * GATE.w / 4, GATE.h / 2, 0); d.castShadow = true; leaf.add(d);
    const stud = new THREE.InstancedMesh(new THREE.SphereGeometry(0.03, 8, 6), new THREE.MeshStandardMaterial({ color: "#c9a14a", metalness: 0.8, roughness: 0.35 }), 25), Q = new THREE.Object3D();
    for (let i = 0; i < 25; i++) { Q.position.set(-s * GATE.w / 4 + (i % 5 - 2) * 0.26, 0.6 + Math.floor(i / 5) * 0.48, 0.06); Q.updateMatrix(); stud.setMatrixAt(i, Q.matrix); } leaf.add(stud); }
  box(g, GATE.w + 2.4, 0.5, WALL.t + 0.3, M.wood(), 0, GATE.h, GATE.z);
  const plaque = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.55, 0.08), M.black()); plaque.position.set(0, GATE.h + 0.35, GATE.z + 0.3); g.add(plaque);
  const trim = new THREE.Mesh(new THREE.BoxGeometry(1.62, 0.66, 0.06), new THREE.MeshStandardMaterial({ color: "#b88a2e", metalness: 0.6, roughness: 0.4 })); trim.position.set(0, GATE.h + 0.35, GATE.z + 0.27); g.add(trim);
  g.add(roof(-GATE.w / 2 - 1.1, GATE.w / 2 + 1.1, GATE.z - 0.9, GATE.z + 0.9, GATE.h + 0.62, 0.9, 0.55));
  // front hall: platform, columns, back and side walls, stepped gables, roof
  platform(g, HALL.x0, HALL.x1, HALL.z0, HALL.z1, HALL.floor);
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(HALL.x1 - HALL.x0 - 0.3, HALL.z1 - HALL.z0 - 0.3), M.floor()); fl.rotation.x = -Math.PI / 2; fl.position.set(0, HALL.floor + 0.005, (HALL.z0 + HALL.z1) / 2); fl.receiveShadow = true; g.add(fl);
  for (let i = 0; i < 6; i++) column(g, HALL.x0 + 0.6 + i * (HALL.x1 - HALL.x0 - 1.2) / 5, HALL.floor, HALL.z1 - 0.45, HALL.eave - HALL.floor);
  wall(g, HALL.x0, HALL.z0 + 0.2, HALL.x1, HALL.z0 + 0.2, HALL.eave + 0.4);
  for (const s of [1, -1]) steppedGable(g, s * (HALL.x1 - 0.1), HALL.z0, HALL.z1 - 0.3, HALL.eave + 0.2, HALL.eave + 2.25);
  box(g, HALL.x1 - HALL.x0, 0.32, 0.3, M.wood(), 0, HALL.eave - 0.3, HALL.z1 - 0.45);
  for (let i = 0; i < 5; i++) { const p = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.18, 0.3), M.red()); p.position.set(HALL.x0 + 1.0 + i * (HALL.x1 - HALL.x0 - 2) / 4 + 0.6, HALL.eave - 0.05, HALL.z1 - 0.45); g.add(p); }
  g.add(roof(HALL.x0 + 0.2, HALL.x1 - 0.2, HALL.z0, HALL.z1 - 0.45, HALL.eave + 0.1, 2.0, 1.1));
  // rear hall shell: platform, side and back walls, front with lattice doors, gables, roof
  platform(g, REAR.x0, REAR.x1, REAR.z0, REAR.z1, REAR.floor);
  wall(g, REAR.x0, REAR.z0, REAR.x1, REAR.z0, REAR.eave + 0.4);
  for (const s of [1, -1]) steppedGable(g, s * REAR.x1, REAR.z0, REAR.z1, REAR.eave + 0.2, REAR.eave + 2.8);
  for (let i = 0; i < 4; i++) column(g, REAR.x0 + 1.2 + i * (REAR.x1 - REAR.x0 - 2.4) / 3, REAR.floor, REAR.z1 - 0.2, REAR.eave - REAR.floor);
  for (let i = 0; i < 8; i++) { const x = REAR.x0 + 1.2 + (i + 0.5) * (REAR.x1 - REAR.x0 - 2.4) / 8; if (i === 3 || i === 4) continue; const l = latticeLeaf((REAR.x1 - REAR.x0 - 2.4) / 8 - 0.02, 2.9, "#efe4cf", 0.0); l.position.set(x, REAR.floor, REAR.z1 - 0.2); l.userData.door = true; g.add(l); }
  for (const s of [1, -1]) box(g, 1.2, REAR.eave - REAR.floor, WALL.t, M.plaster(), s * (REAR.x1 - 0.6), REAR.floor, REAR.z1 - 0.2);
  box(g, REAR.x1 - REAR.x0, 0.45, 0.3, M.wood(), 0, REAR.eave - 0.45, REAR.z1 - 0.2);
  g.add(roof(REAR.x0, REAR.x1, REAR.z0, REAR.z1 - 0.2, REAR.eave + 0.1, 2.3, 1.1));
  // bamboo in glazed pots along the yard walls, a stone basin
  for (const [x, z] of [[-6.8, 5.5], [6.8, 5.5], [-6.8, -3.5], [6.8, -3.5]]) g.add(bambooPot(x, z));
  const basin = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.6, 0.55, 24), M.slab()); basin.position.set(-4.6, 0.27, 1.5); basin.castShadow = basin.receiveShadow = true; g.add(basin);
  const water = new THREE.Mesh(new THREE.CircleGeometry(0.66, 24), new THREE.MeshStandardMaterial({ color: "#26333a", roughness: 0.08, metalness: 0.2 })); water.rotation.x = -Math.PI / 2; water.position.set(-4.6, 0.5, 1.5); g.add(water);
  projectUV(g); return g; };

/** a clump of bamboo in a glazed pot: culms of real bamboo texture with nodes, and leaf sprays */
export const bambooPot = (x: number, z: number, n = 7) => {
  const g = new THREE.Group(); g.position.set(x, 0, z);
  const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.32, 0.62, 20), new THREE.MeshStandardMaterial({ color: "#2f5f6a", roughness: 0.25, metalness: 0.05 })); pot.position.y = 0.31; pot.castShadow = true; g.add(pot);
  const leafM = new THREE.MeshStandardMaterial({ color: "#5f8a3a", roughness: 0.7, side: THREE.DoubleSide }), leaf = new THREE.PlaneGeometry(0.05, 0.26); leaf.translate(0, 0.13, 0);
  for (let i = 0; i < n; i++) { const a = rnd() * 6.28, r = 0.18 * rnd(), h = 2.4 + 1.4 * rnd(), lean = 0.08 + 0.1 * rnd();
    const c = new THREE.Group(); c.position.set(Math.cos(a) * r, 0.55, Math.sin(a) * r); c.rotation.set(Math.sin(a) * lean, 0, -Math.cos(a) * lean); g.add(c);
    const culm = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.03, h, 8), new THREE.MeshStandardMaterial({ color: "#7c9a46", roughness: 0.45 })); culm.position.y = h / 2; culm.castShadow = true; c.add(culm);
    for (let k = 1; k < h / 0.32; k++) { const nd = new THREE.Mesh(new THREE.TorusGeometry(0.03, 0.006, 4, 10), new THREE.MeshStandardMaterial({ color: "#5d7434" })); nd.rotation.x = Math.PI / 2; nd.position.y = k * 0.32; c.add(nd); }
    const lv = new THREE.InstancedMesh(leaf, leafM, 26), Q = new THREE.Object3D();
    for (let k = 0; k < 26; k++) { const y = h * (0.45 + 0.55 * rnd()), b = rnd() * 6.28; Q.position.set(0, y, 0); Q.rotation.set(1.1 + 0.5 * rnd(), b, 0); Q.updateMatrix(); lv.setMatrixAt(k, Q.matrix); } lv.castShadow = true; c.add(lv); }
  return g; };

/** the silk street: wet granite, shopfronts with tile roofs, poles of hanging silk, bolts on tables */
export const street = () => {
  const g = new THREE.Group(), S = STREET;
  g.add(paving(S.x0, S.x1, S.z0, S.z1, 0, M.wetSlab(), 0.96, 0.62));
  const silk = ["#c8302c", "#e0a53a", "#2f6fa8", "#7a3f8f", "#3f8f6a", "#e66f8a", "#f2e6c8"];
  for (let i = 0; i < 9; i++) { const x0 = S.x0 + 2 + i * 7.6, x1 = x0 + 7.2, z = S.z1, top = 3.4 + 0.5 * (i % 3 === 1 ? 1 : 0);
    // ground floor: open shopfront between black posts; upper floor plaster with a red lattice window
    for (const x of [x0, x1]) column(g, x, 0, z, top, 0.12);
    box(g, x1 - x0, 0.25, 0.2, M.wood(), (x0 + x1) / 2, top - 0.25, z);
    box(g, x1 - x0 + 0.3, 0.7, 0.4, M.brick(), (x0 + x1) / 2, 0, z + 2.2);
    box(g, x1 - x0 + 0.3, top + 2.4 - 0.7, 0.3, M.plaster(), (x0 + x1) / 2, 0.7, z + 2.2);
    box(g, x1 - x0, 2.0, 0.25, M.plaster(), (x0 + x1) / 2, top, z + 0.2);
    const win = latticeLeaf(2.2, 1.1); win.position.set((x0 + x1) / 2, top + 0.45, z + 0.05); win.rotation.y = Math.PI; g.add(win);
    g.add(roof(x0 - 0.2, x1 + 0.2, z - 0.4, z + 2.4, top + 2.1, 1.4, 0.7));
    // counter with folded bolts, and a rack of silk hanging from a pole at the street edge
    box(g, x1 - x0 - 1.2, 0.85, 0.7, M.wood(), (x0 + x1) / 2, 0, z - 0.6);
    for (let k = 0; k < 6; k++) { const b = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.12, 0.42), new THREE.MeshStandardMaterial({ color: silk[(i + k) % silk.length], roughness: 0.55, sheen: 0 } as THREE.MeshStandardMaterialParameters)); b.position.set(x0 + 1.2 + k * 0.85, 0.91 + 0.12 * (k % 2), z - 0.6); b.castShadow = true; g.add(b); }
    const pz = z - 2.1; for (const x of [x0 + 0.8, x1 - 0.8]) add(g, new THREE.CylinderGeometry(0.04, 0.05, 2.7, 8), M.bamboo(), x, 1.35, pz);
    add(g, new THREE.CylinderGeometry(0.035, 0.035, x1 - x0 - 1.4, 8), M.bamboo(), (x0 + x1) / 2, 2.62, pz).rotation.z = Math.PI / 2;
    for (let k = 0; k < 4; k++) { const len = 1.5 + 0.6 * rnd(), cl = new THREE.Mesh(new THREE.PlaneGeometry(0.9, len, 6, 10), new THREE.MeshStandardMaterial({ color: silk[(i * 2 + k) % silk.length], roughness: 0.45, side: THREE.DoubleSide }));
      const p = cl.geometry.attributes.position as THREE.BufferAttribute; for (let v = 0; v < p.count; v++) p.setZ(v, 0.05 * Math.sin(p.getX(v) * 9 + k) * (0.5 - p.getY(v) / len)); cl.geometry.computeVertexNormals();
      cl.position.set(x0 + 1.4 + k * 1.45, 2.6 - len / 2, pz); cl.castShadow = true; cl.userData.silk = k; g.add(cl); } }
  // the canal behind the street wall on the north side: a low parapet along the court wall
  projectUV(g); return g; };

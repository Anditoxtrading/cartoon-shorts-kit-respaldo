// Carta canta · THE WORLD: the coast of Peru about 1550, built once. Photo textures laid in metres, real relief, no ink on buildings.
// The sand road with the dunes and the Pacific; the old adobe wall (paredon) with its hole; the hacienda of Pachacamac with the
// ramada, the melon field and the ditch, the stepped temple on its hill; Lima: the adobe edge walls, indigo houses with cedar
// balconies, the church belfry, the patron's patio.
import * as THREE from "three";
import { real } from "../../kit/real_materials";
import { melon } from "./utileria";
import { ROAD, SEA, WALL, HOLE, STONE, HOUSE, RAMADA, TABLE, FIELD, DITCH, TEMPLE, PATIO, ZAGUAN, DESK, FIG, WELL, CHURCH, LIMA_EDGE, groundY, PATIO_Y } from "./layout";

let seed = 1550;
export const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
export const M = {
  sand: () => real("sand", { metres: 2.4, stain: 0.45, rough: 1, vertexColors: true }),
  yard: () => real("street", { metres: 3.0, stain: 0.45, rough: 1, tint: "#e8dcc8" }),
  sandP: () => real("sand", { metres: 3.2, stain: 0.3, rough: 1 }),
  adobe: () => real("adobe", { metres: 2.6, stain: 0.3, moss: 0 }),
  adobeD: () => real("adobe", { metres: 2.6, stain: 0.35, tint: "#e2d6c6" }),
  adobeB: () => real("adobebrick", { metres: 1.2, stain: 0.3 }),
  adobered: () => real("adobered", { metres: 4.5, stain: 0.6 }),
  soil: () => real("soil", { metres: 2.0, stain: 0.3, rough: 1 }),
  leafy: () => real("leafy", { metres: 2.0, stain: 0.3, rough: 1 }),
  reed: () => real("reed", { metres: 1.6, stain: 0.35 }),
  anil: () => real("anil", { metres: 2.8, stain: 0.35 }),
  lime: () => real("lime", { metres: 2.8, stain: 0.15, tint: "#fffaf2" }),
  cedar: () => real("cedar", { metres: 1.4, stain: 0.25, rough: 0.7 }),
  wood: () => real("wood", { metres: 1.4, stain: 0.3 }),
  bark: () => real("bark", { metres: 1.2, stain: 0.2 }),
  street: () => real("street", { metres: 3.0, stain: 0.4, rough: 1 }),
  rock: () => real("rock", { metres: 1.6, stain: 0.3 }),
  brick: () => real("brick", { metres: 1.12, stain: 0.3, rough: 0.85 }),
};
export const flatMat = (c: string, r = 0.85, metal = 0) => new THREE.MeshStandardMaterial({ color: c, roughness: r, metalness: metal });
const darkHole = flatMat("#2a1d14", 1);

const add = (g: THREE.Object3D, geo: THREE.BufferGeometry, m: THREE.Material, x: number, y: number, z: number, ry = 0) => {
  const me = new THREE.Mesh(geo, m); me.position.set(x, y, z); me.rotation.y = ry; me.castShadow = me.receiveShadow = true; g.add(me); return me; };
/** a box standing on y (its bottom at y) */
export const box = (g: THREE.Object3D, w: number, h: number, d: number, m: THREE.Material, x: number, y: number, z: number, ry = 0) => add(g, new THREE.BoxGeometry(w, h, d), m, x, y + h / 2, z, ry);
export const cyl = (g: THREE.Object3D, r0: number, r1: number, h: number, m: THREE.Material, x: number, y: number, z: number, seg = 14) => add(g, new THREE.CylinderGeometry(r0, r1, h, seg), m, x, y + h / 2, z);
/** a box that wobbles: its vertices pushed a little (old adobe is never straight) */
export const lumpy = (w: number, h: number, d: number, amp: number, segs = 4) => { const geo = new THREE.BoxGeometry(w, h, d, Math.max(1, Math.round(w * segs)), Math.max(1, Math.round(h * segs)), Math.max(1, Math.round(d * segs))), p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), n = Math.sin(x * 3.1 + y * 1.7) * Math.cos(z * 2.3 + y * 2.9) + 0.5 * Math.sin(x * 7.7 - z * 5.3 + y * 4.1);
    p.setXYZ(i, x * (1 + amp * 0.2 * n / Math.max(w, 0.5)), y + (y > h / 2 - 0.01 ? amp * 1.6 * n : 0), z + amp * n * (Math.abs(z) > d / 2 - 0.01 ? 1 : 0.3)); }
  geo.computeVertexNormals(); return geo; };

// ======================================================================================================== THE LAND AND THE SEA
export type Land = { root: THREE.Group };
export function land(): Land {
  const g = new THREE.Group();
  // one big field of sand, displaced into dunes, falling under the sea in the west; the road and the field darker (vertex colours)
  const W = 1500, geo = new THREE.PlaneGeometry(W, W, 300, 300); geo.rotateX(-Math.PI / 2);
  const p = geo.attributes.position, col = new Float32Array(p.count * 3);
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i) - 40; p.setZ(i, z); p.setY(i, groundY(x, z));
    const road = Math.max(0, 1 - Math.max(0, Math.abs(x) - ROAD.w / 2) / 2.2) * (z < ROAD.z0 && z > ROAD.z1 ? 1 : 0);
    const wet = x < SEA.x + 14 ? Math.min(1, (SEA.x + 14 - x) / 14) : 0;
    const k = 1 - 0.16 * road - 0.3 * wet + 0.05 * Math.sin(x * 0.13 + z * 0.07);
    col[i * 3] = k * (1 - 0.04 * road); col[i * 3 + 1] = k * (1 - 0.06 * road); col[i * 3 + 2] = k * (1 - 0.1 * road - 0.05 * wet); }
  geo.setAttribute("color", new THREE.BufferAttribute(col, 3)); geo.computeVertexNormals();
  const gr = new THREE.Mesh(geo, M.sand()); gr.receiveShadow = true; g.add(gr);
  // footprints and cart ruts along the road: shallow dark ovals just above the sand
  const fpM = new THREE.MeshStandardMaterial({ color: "#8a7458", roughness: 1, transparent: true, opacity: 0.32, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 });
  const fp = new THREE.InstancedMesh(new THREE.CircleGeometry(0.05, 20).rotateX(-Math.PI / 2).scale(1, 1, 2.1), fpM, 3200); const o = new THREE.Object3D();
  for (let i = 0; i < 3200; i++) { const z = ROAD.z0 - (i / 3200) * (ROAD.z0 - ROAD.z1), x = (rnd() - 0.5) * 2.4 + (i % 2 ? 0.14 : -0.14); o.position.set(x, 0.012, z); o.rotation.y = (rnd() - 0.5) * 0.5; o.updateMatrix(); fp.setMatrixAt(i, o.matrix); }
  fp.receiveShadow = true; g.add(fp);
  // cacti (columnar, ribbed, grey-green), huarango trees, rocks, along both sides of the road but never on it
  const spots: [number, number][] = [];
  for (let i = 0; i < 140; i++) { const z = 340 - i * 5.6 + (rnd() - 0.5) * 4, side = i % 2 ? 1 : -1, x = side * (6 + rnd() * 40);
    if (Math.abs(z) < 12 && x < 0) continue; // keep the paredon clear
    if (z > 262 && z < 352 && x > -40 && x < 70) continue; // the hacienda
    if (z < LIMA_EDGE + 4) continue; spots.push([x, z]); }
  spots.forEach(([x, z], i) => { const y = groundY(x, z);
    if (i % 3 === 0) { const t = huarango(0.8 + 0.5 * rnd()); t.position.set(x, y - 0.05, z); t.rotation.y = rnd() * 6; g.add(t); }
    else if (i % 3 === 1) { const c = cactus(0.8 + 0.6 * rnd()); c.position.set(x, y - 0.05, z); g.add(c); }
    else { const r = 0.25 + 0.6 * rnd(), rk = new THREE.Mesh(new THREE.DodecahedronGeometry(r, 1), M.rock()); rk.position.set(x, y + r * 0.25, z); rk.scale.y = 0.55; rk.rotation.set(rnd(), rnd() * 6, rnd()); rk.castShadow = rk.receiveShadow = true; g.add(rk); } });
  // near the paredon, by hand: a cactus and a dry huarango across the road, scattered stones
  const c1 = cactus(1.2); c1.position.set(7.5, 0, -6); g.add(c1);
  const h1 = huarango(1.15); h1.position.set(9.5, 0, 9); h1.rotation.y = 2.2; g.add(h1);
  for (const [x, z, r] of [[2.6, -3.4, 0.16], [3.4, 6.2, 0.22], [-1.8, 7.5, 0.12], [4.4, 1.5, 0.1]] as const) { const rk = new THREE.Mesh(new THREE.DodecahedronGeometry(r, 1), M.rock()); rk.position.set(x, r * 0.3, z); rk.scale.y = 0.6; rk.castShadow = rk.receiveShadow = true; g.add(rk); }
  // sea birds far over the water: little dark V shapes
  const bm = flatMat("#2c2a2a", 1); for (let i = 0; i < 26; i++) { const b = new THREE.Group(); for (const s of [-1, 1]) { const w = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.03, 0.12), bm); w.position.x = s * 0.22; w.rotation.z = s * 0.35; b.add(w); }
    b.position.set(SEA.x - 30 - rnd() * 200, 14 + rnd() * 30, 300 - rnd() * 700); b.rotation.y = rnd() * 6; b.name = "bird"; g.add(b); }
  return { root: g };
}

/** a columnar cactus: 4-8 ribbed grey-green columns from one base */
export function cactus(s = 1) {
  const g = new THREE.Group(), m = flatMat("#7a8c5e", 0.8), n = 4 + Math.floor(rnd() * 5);
  const rib = (r: number, h: number) => { const geo = new THREE.CylinderGeometry(r, r * 1.05, h, 24, 6), p = geo.attributes.position;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), a = Math.atan2(z, x), k = 1 + 0.09 * Math.cos(a * 12); const top = p.getY(i) > h / 2 - 0.01 ? 0.55 : 1; p.setX(i, x * k * top); p.setZ(i, z * k * top); }
    geo.computeVertexNormals(); return geo; };
  for (let i = 0; i < n; i++) { const h = (1.4 + rnd() * 2.2) * s, r = 0.13 * s, a = (i / n) * 6.28 + rnd(), d = i ? 0.22 * s : 0;
    const c = new THREE.Mesh(rib(r, h), m); c.position.set(Math.cos(a) * d, h / 2, Math.sin(a) * d); c.rotation.set(Math.sin(a) * 0.12 * (i ? 1 : 0), 0, Math.cos(a) * 0.12 * (i ? 1 : 0)); c.castShadow = c.receiveShadow = true; g.add(c); }
  return g;
}
/** a dry huarango (mesquite): a twisted dark trunk, crooked branches, a few flat clumps of small dark leaves */
export function huarango(s = 1) {
  const g = new THREE.Group(), B = M.bark(), L = flatMat("#4e6a34", 0.9);
  const limb = (from: THREE.Vector3, dir: THREE.Vector3, len: number, r: number, depth: number) => {
    const to = from.clone().addScaledVector(dir.normalize(), len), mid = from.clone().lerp(to, 0.5);
    const c = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.7, r, len, 7), B); c.position.copy(mid); c.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir); c.castShadow = c.receiveShadow = true; g.add(c);
    if (depth === 0) { const l = new THREE.Mesh(new THREE.SphereGeometry(0.9 * s, 8, 6), L); l.position.copy(to); l.scale.set(1.4, 0.45, 1.2); l.castShadow = true; g.add(l); return; }
    for (let k = 0; k < 2; k++) limb(to, new THREE.Vector3(dir.x + (rnd() - 0.5) * 1.6, 0.5 + rnd() * 0.5, dir.z + (rnd() - 0.5) * 1.6), len * 0.72, r * 0.62, depth - 1); };
  limb(new THREE.Vector3(0, 0, 0), new THREE.Vector3(0.2, 1, 0.1), 1.6 * s, 0.2 * s, 3);
  return g;
}

// ======================================================================================================== THE PAREDON
export type Paredon = { root: THREE.Group; stone: THREE.Mesh };
/** the old adobe wall by the road: plastered body broken into segments of different heights, the plaster fallen in patches showing
 *  the adobe courses, cracks, an eroded base, the hole for the letter and its flat stone, fallen chunks at the foot */
export function paredon(): Paredon {
  const g = new THREE.Group(), A = M.adobe(), AD = M.adobeD(), len = WALL.z1 - WALL.z0, cx = WALL.x - WALL.t / 2, base = 0.42;
  // the eroded base: thinner than the wall
  const bt = WALL.t - 0.14, bx = WALL.x - 0.07 - bt / 2;
  add(g, lumpy(bt, base, len, 0.012), AD, bx, base / 2, (WALL.z0 + WALL.z1) / 2);
  // the body in five segments of different heights; the top crumbles (lumpy); the middle one has the hole right through it
  const tops = [2.05, 2.3, 2.25, 1.95, 2.15], cuts = [WALL.z0, -2.6, -0.4, 2.0, 3.3, WALL.z1];
  for (let i = 0; i < 5; i++) { const z0 = cuts[i], z1 = cuts[i + 1], h = tops[i] - base;
    if (i !== 2) { add(g, lumpy(WALL.t, h, z1 - z0 + 0.02, 0.025), A, cx, base + h / 2, (z0 + z1) / 2); continue; }
    const hz0 = HOLE.z - HOLE.w / 2, hz1 = HOLE.z + HOLE.w / 2, hy0 = HOLE.y, hy1 = HOLE.y + HOLE.h;
    add(g, lumpy(WALL.t, hy0 - base, z1 - z0 + 0.02, 0.012), A, cx, (base + hy0) / 2, (z0 + z1) / 2);
    add(g, lumpy(WALL.t, tops[i] - hy1, z1 - z0 + 0.02, 0.025), A, cx, (hy1 + tops[i]) / 2, (z0 + z1) / 2);
    add(g, lumpy(WALL.t, HOLE.h + 0.02, hz0 - z0, 0.01), A, cx, (hy0 + hy1) / 2, (z0 + hz0) / 2);
    add(g, lumpy(WALL.t, HOLE.h + 0.02, z1 - hz1, 0.01), A, cx, (hy0 + hy1) / 2, (hz1 + z1) / 2);
    // the inside of the gap: dark bare adobe lining its four faces, crumbs on the sill, a ragged rim of fallen plaster round the mouth
    const ins = flatMat("#4a3a2a", 1); box(g, WALL.t + 0.004, 0.02, HOLE.w, ins, cx, hy0, HOLE.z); box(g, WALL.t + 0.004, 0.02, HOLE.w, ins, cx, hy1 - 0.02, HOLE.z);
    box(g, WALL.t + 0.004, HOLE.h, 0.02, ins, cx, hy0, hz0 + 0.01); box(g, WALL.t + 0.004, HOLE.h, 0.02, ins, cx, hy0, hz1 - 0.01);
    for (let k = 0; k < 0; k++) { const a = (k / 7) * Math.PI * 2 + 0.3, rr = 0.018 + rnd() * 0.02, ch = new THREE.Mesh(new THREE.DodecahedronGeometry(rr, 0), flatMat("#8a7056", 1)); ch.position.set(WALL.x + 0.005, hy0 + HOLE.h / 2 + Math.sin(a) * (HOLE.h / 2 + 0.03), HOLE.z + Math.cos(a) * (HOLE.w / 2 + 0.03)); ch.scale.x = 0.35; ch.castShadow = true; g.add(ch); } }
  // plaster fallen in patches: a shallow recess with the bare adobe bricks in it (joints between them), on both faces
  const AB = M.adobeB(), joint = flatMat("#6e5a46", 1);
  for (const [z, y, w, h, face] of [[-3.4, 1.15, 1.0, 0.56, 1], [2.6, 1.55, 0.8, 0.45, 1], [-1.4, 0.68, 0.62, 0.34, 1], [0.3, 1.25, 1.2, 0.68, -1], [-3.0, 0.9, 0.8, 0.5, -1]] as const) {
    const fx = face > 0 ? WALL.x + 0.002 : WALL.x - WALL.t - 0.002, rows = Math.round(h / 0.12);
    const bg = new THREE.Mesh(new THREE.PlaneGeometry(w, h), joint); bg.rotation.y = face > 0 ? Math.PI / 2 : -Math.PI / 2; bg.position.set(fx, y, z); g.add(bg);
    for (let r = 0; r < rows; r++) for (let k = -1; k * 0.42 < w; k++) { const z0 = z - w / 2 + k * 0.42 + (r % 2) * 0.21 + 0.01, z1 = Math.min(z0 + 0.4, z + w / 2), za = Math.max(z0, z - w / 2); if (z1 - za < 0.06) continue;
      const bw = (z1 - za) * (0.92 + 0.08 * rnd()), b = new THREE.Mesh(lumpy(0.025, 0.1, bw, 0.004), AB); b.position.set(fx + face * 0.0125, y - h / 2 + r * 0.12 + 0.06, (za + z1) / 2); b.castShadow = b.receiveShadow = true; g.add(b); } }
  // cracks: thin dark zig-zags on the road face
  const crk = flatMat("#4a3a2c", 1);
  for (const [z, y0, n] of [[-2.0, 0.5, 6], [1.2, 0.9, 5], [3.0, 0.45, 7]] as const) { let zz = z, yy = y0;
    for (let k = 0; k < n; k++) { const dz = (rnd() - 0.5) * 0.16, dy = 0.14 + rnd() * 0.08, c = new THREE.Mesh(new THREE.BoxGeometry(0.01, dy + 0.01, 0.014), crk);
      c.position.set(WALL.x + 0.004, yy + dy / 2, zz + dz / 2); c.rotation.x = Math.atan2(dz, dy); g.add(c); zz += dz; yy += dy; } }
  // chunks fallen at the foot, on both sides
  for (let i = 0; i < 14; i++) { const r = 0.05 + rnd() * 0.12, side = i % 2 ? 1 : -1, z = WALL.z0 + rnd() * len; 
    const ch = new THREE.Mesh(new THREE.DodecahedronGeometry(r, 0), i % 3 ? A : AD); ch.position.set(side > 0 ? WALL.x + 0.1 + rnd() * 0.5 : WALL.x - WALL.t - 0.1 - rnd() * 0.6, r * 0.4, z); ch.rotation.set(rnd() * 3, rnd() * 3, 0); ch.castShadow = ch.receiveShadow = true; g.add(ch); }
  // dry grass tufts (thin pale blades) and pebbles along the foot, never in front of the hole
  const grass = flatMat("#c8b27a", 1);
  for (let i = 0; i < 22; i++) { const side = i % 3 ? 1 : -1, z = WALL.z0 - 1 + rnd() * (len + 2); if (side > 0 && Math.abs(z - HOLE.z) < 0.8) continue;
    const t = new THREE.Group(); for (let k = 0; k < 9; k++) { const bl = new THREE.Mesh(new THREE.ConeGeometry(0.012, 0.2 + rnd() * 0.25, 3), grass); bl.position.y = 0.1; bl.rotation.set((rnd() - 0.5) * 0.9, rnd() * 3, (rnd() - 0.5) * 0.9); bl.castShadow = true; t.add(bl); }
    t.position.set(side > 0 ? WALL.x + 0.15 + rnd() * 1.2 : WALL.x - WALL.t - 0.15 - rnd() * 1.5, 0, z); g.add(t); }
  for (let i = 0; i < 40; i++) { const r = 0.02 + rnd() * 0.05, x = WALL.x + 0.3 + rnd() * 6, z = WALL.z0 - 2 + rnd() * (len + 4); if (Math.abs(z - HOLE.z) < 0.5 && x < WALL.x + 1) continue;
    const pb = new THREE.Mesh(new THREE.DodecahedronGeometry(r, 0), M.rock()); pb.position.set(x, r * 0.3, z); pb.rotation.set(rnd() * 3, rnd() * 3, 0); pb.scale.y = 0.6; pb.castShadow = pb.receiveShadow = true; g.add(pb); }
  // the flat stone that closes the hole (the film moves it); by default leaning beside the hole
  const stone = new THREE.Mesh(lumpy(STONE.t, STONE.h, STONE.w, 0.02, 10), real("rock", { metres: 0.8, stain: 0.4, tint: "#b8a088" })); stone.castShadow = stone.receiveShadow = true;
  stone.position.set(WALL.x + 0.25, STONE.h / 2 - 0.02, HOLE.z + 0.7); stone.rotation.set(0, 0.3, 0.22); g.add(stone);
  return { root: g, stone };
}

// ======================================================================================================== THE HACIENDA
export type Hacienda = { root: THREE.Group; water: THREE.Mesh };
export function hacienda(): Hacienda {
  const g = new THREE.Group(), A = M.adobe(), R = M.reed(), W = M.wood(), Bk = M.bark(), C = M.cedar();
  const yard = new THREE.Mesh(new THREE.PlaneGeometry(36, 42), M.yard()); yard.rotation.x = -Math.PI / 2; yard.position.set(-13, 0.008, 313); yard.receiveShadow = true; g.add(yard);
  // the house: plastered adobe, a cedar door in a deep reveal, two small barred windows, the flat reed-and-mud roof with beam ends
  const { x, z, w, d, h } = HOUSE, fz = z - d / 2; // its front faces −z (the ramada and the road side)
  add(g, lumpy(w, h, d, 0.02), A, x, h / 2, z);
  box(g, w + 0.8, 0.16, d + 0.9, R, x, h, z - 0.2);
  box(g, w + 0.8, 0.22, 0.2, A, x, h + 0.16, fz - 0.62); // the low parapet over the eaves
  for (let i = 0; i < 12; i++) { const b = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.08, 0.7, 7), Bk); b.rotation.x = Math.PI / 2; b.position.set(x - w / 2 + 0.6 + i * ((w - 1.2) / 11), h - 0.12, fz - 0.2); b.castShadow = true; g.add(b); }
  box(g, 1.3, 2.15, 0.25, darkHole, x + 2.5, 0, fz + 0.06); box(g, 1.1, 2.0, 0.06, C, x + 2.5, 0, fz - 0.02);
  for (const wx of [x - 3.5, x + 5.4]) { box(g, 0.8, 0.7, 0.2, darkHole, wx, 1.3, fz + 0.05); for (let k = 0; k < 5; k++) box(g, 0.05, 0.72, 0.06, W, wx - 0.32 + k * 0.16, 1.29, fz - 0.06); box(g, 1.0, 0.08, 0.2, W, wx, 2.02, fz - 0.06); }
  // the ramada: forked posts, beams, a sagging reed mat
  const { x: rx, z: rz, w: rw, d: rd, h: rh } = RAMADA;
  for (const [px, pz] of [[-1, -1], [0, -1], [1, -1], [-1, 1], [0, 1], [1, 1]]) {
    const post = cyl(g, 0.09, 0.11, rh, Bk, rx + px * (rw / 2 - 0.2), 0, rz + pz * (rd / 2 - 0.2), 8);
    for (const s of [-1, 1]) { const f = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.06, 0.4, 6), Bk); f.position.set(post.position.x + s * 0.09, rh + 0.12, post.position.z); f.rotation.z = -s * 0.4; f.castShadow = true; g.add(f); } }
  for (const s of [-1, 1]) { const b = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, rw + 0.6, 8), Bk); b.rotation.z = Math.PI / 2; b.position.set(rx, rh + 0.08, rz + s * (rd / 2 - 0.2)); b.castShadow = true; g.add(b); }
  for (let i = 0; i < 9; i++) { const b = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, rd + 0.5, 6), Bk); b.rotation.x = Math.PI / 2; b.position.set(rx - rw / 2 + i * (rw / 8), rh + 0.18, rz); b.castShadow = true; g.add(b); }
  const matGeo = new THREE.PlaneGeometry(rw + 0.7, rd + 0.6, 12, 8); matGeo.rotateX(-Math.PI / 2); const mp = matGeo.attributes.position;
  for (let i = 0; i < mp.count; i++) { const u = mp.getX(i) / (rw / 2), v = mp.getZ(i) / (rd / 2); mp.setY(i, -0.08 * (1 - u * u) * (1 - v * v * 0.5) + 0.02 * Math.sin(i)); } matGeo.computeVertexNormals();
  const mat = new THREE.Mesh(matGeo, real("reed", { metres: 1.6, stain: 0.15, tint: "#d8c8a0" })); (mat.material as THREE.MeshStandardMaterial).side = THREE.DoubleSide; mat.position.set(rx, rh + 0.24, rz); mat.castShadow = mat.receiveShadow = true; g.add(mat);
  // the foreman's table (cloth, inkwell, sand pot, papers) and a bench
  const { x: tx, z: tz, w: tw, d: td, h: th } = TABLE;
  box(g, tw, 0.06, td, W, tx, th - 0.06, tz);
  for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) box(g, 0.07, th - 0.06, 0.07, W, tx + sx * (tw / 2 - 0.1), 0, tz + sz * (td / 2 - 0.1));
  box(g, 1.2, 0.012, td + 0.02, flatMat("#c8a674", 0.95), tx - 0.2, th, tz); // a coarse cotton runner
  cyl(g, 0.045, 0.055, 0.08, flatMat("#1e1a18", 0.4), tx + 0.62, th + 0.012, tz - 0.18); cyl(g, 0.04, 0.05, 0.1, flatMat("#7a5a3a", 0.8), tx + 0.75, th + 0.012, tz + 0.05);
  for (let i = 0; i < 3; i++) { const pp = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.004, 0.2), flatMat("#f0e6cc", 0.9)); pp.position.set(tx - 0.55 + i * 0.05, th + 0.016 + i * 0.004, tz + 0.12 - i * 0.03); pp.rotation.y = 0.2 * i - 0.2; pp.receiveShadow = true; g.add(pp); }
  box(g, 1.6, 0.06, 0.32, W, tx, 0.42, tz + 0.95); for (const s of [-1, 1]) box(g, 0.06, 0.42, 0.28, W, tx + s * 0.65, 0, tz + 0.95);
  // the low adobe fence round the yard
  for (const [x0, z0, x1, z1] of [[-30, 296, -30, 330], [-30, 296, -14, 296], [-5, 296, 1.8, 296]] as const) { const L = Math.hypot(x1 - x0, z1 - z0); const f = add(g, lumpy(0.4, 1.3, L, 0.02), A, (x0 + x1) / 2, 0.65, (z0 + z1) / 2); f.rotation.y = Math.atan2(x1 - x0, z1 - z0); }
  // the ditch: two low earth banks and running water between them, along the road's east edge
  const ditchL = FIELD.z1 - FIELD.z0 + 30, dz = (FIELD.z0 + FIELD.z1) / 2;
  for (const s of [-1, 1]) add(g, lumpy(0.35, 0.18, ditchL, 0.015), M.soil(), DITCH.x + s * (DITCH.w / 2 + 0.17), 0.06, dz);
  const water = new THREE.Mesh(new THREE.PlaneGeometry(DITCH.w + 0.1, ditchL, 1, 60), new THREE.MeshStandardMaterial({ color: "#5d7b84", roughness: 0.12, metalness: 0.15 }));
  water.rotation.x = -Math.PI / 2; water.position.set(DITCH.x, 0.05, dz); water.receiveShadow = true; g.add(water);
  // the melon field: furrows of dark soil with the vines on their ridges and the melons among them
  const soil = M.soil(), nRows = Math.floor((FIELD.x1 - FIELD.x0) / FIELD.row), flen = FIELD.z1 - FIELD.z0;
  const bed = new THREE.Mesh(new THREE.PlaneGeometry(FIELD.x1 - FIELD.x0 + 1, flen + 1), soil); bed.rotation.x = -Math.PI / 2; bed.position.set((FIELD.x0 + FIELD.x1) / 2, 0.01, (FIELD.z0 + FIELD.z1) / 2); bed.receiveShadow = true; g.add(bed);
  for (let i = 0; i < nRows; i++) { const ridge = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, flen, 10, 1, false, 0, Math.PI), soil); ridge.rotation.set(Math.PI / 2, 0, Math.PI / 2); ridge.scale.set(1, 1, 0.42); ridge.position.set(FIELD.x0 + 0.5 + i * FIELD.row, 0.0, (FIELD.z0 + FIELD.z1) / 2); ridge.receiveShadow = true; g.add(ridge); }
  const leafGeo = new THREE.SphereGeometry(0.16, 7, 5); leafGeo.scale(1.3, 0.38, 1.1);
  const nL = nRows * Math.floor(flen / 0.42) * 2, leaves = new THREE.InstancedMesh(leafGeo, new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 0.75 }), nL), o = new THREE.Object3D(), c = new THREE.Color();
  let k = 0; for (let i = 0; i < nRows; i++) for (let j = 0; j * 0.42 < flen && k < nL; j++) for (let q = 0; q < 2 && k < nL; q++) {
    o.position.set(FIELD.x0 + 0.5 + i * FIELD.row + (rnd() - 0.5) * 0.7, 0.18 + rnd() * 0.12, FIELD.z0 + j * 0.42 + rnd() * 0.3); o.rotation.set((rnd() - 0.5) * 0.7, rnd() * 6, (rnd() - 0.5) * 0.7); o.scale.setScalar(0.8 + rnd() * 0.7); o.updateMatrix();
    leaves.setMatrixAt(k, o.matrix); leaves.setColorAt(k, c.setHSL(0.26 + rnd() * 0.05, 0.55, 0.26 + rnd() * 0.12)); k++; }
  leaves.count = k; leaves.castShadow = true; leaves.receiveShadow = true; g.add(leaves);
  { const mk = melon(), nM = nRows * 26, inst = new THREE.InstancedMesh(mk.geometry, mk.material, nM); let q = 0;
    for (let i = 0; i < nRows; i++) for (let j = 0; j < 26; j++) { o.position.set(FIELD.x0 + 0.5 + i * FIELD.row + (rnd() - 0.5) * 0.5, 0.04, FIELD.z0 + 1 + j * (flen - 2) / 26 + rnd() * 1.2); o.rotation.set(0, rnd() * 6, (rnd() - 0.5) * 0.2); o.scale.setScalar(0.85 + rnd() * 0.25); o.updateMatrix(); inst.setMatrixAt(q++, o.matrix); }
    inst.castShadow = true; inst.receiveShadow = true; g.add(inst); }
  return { root: g, water };
}

/** the temple of Pachacamac: a stepped pyramid of weathered reddish adobe on a sand hill, a ramp up its north face */
export function temple() {
  const g = new THREE.Group(), A = M.adobered();
  const hill = new THREE.Mesh(new THREE.SphereGeometry(TEMPLE.base * 0.95, 32, 12, 0, Math.PI * 2, 0, Math.PI / 2), M.sandP()); hill.scale.y = 0.16; hill.position.set(TEMPLE.x, -0.5, TEMPLE.z); hill.receiveShadow = true; g.add(hill);
  const top = TEMPLE.base * 0.95 * 0.16 - 0.8;
  for (let i = 0; i < TEMPLE.steps; i++) { const s = TEMPLE.base * (1 - i * 0.15), y = top + i * TEMPLE.stepH; add(g, lumpy(s, TEMPLE.stepH, s * 0.8, 0.25, 0.5), A, TEMPLE.x, y + TEMPLE.stepH / 2, TEMPLE.z); }
  const ramp = add(g, new THREE.BoxGeometry(5, 0.6, TEMPLE.steps * TEMPLE.stepH * 2.2), A, TEMPLE.x + 6, top + TEMPLE.steps * TEMPLE.stepH / 2, TEMPLE.z - TEMPLE.base * 0.4 - 6); ramp.rotation.x = -0.43;
  return g;
}

// ======================================================================================================== LIMA
export type Lima = { root: THREE.Group; doors: THREE.Object3D[] };
/** a city house front on a street: plaster (indigo or white), a white plinth, a cedar door, barred windows, maybe a cedar balcony */
function house(g: THREE.Group, x: number, z: number, len: number, face: 1 | -1, h: number, color: "anil" | "lime", balcony: boolean) {
  const P = color === "anil" ? M.anil() : M.lime(), L = M.lime(), C = M.cedar(), d = 8, bx = x - (face * d) / 2; // face = +1: the front looks +x
  box(g, d, h, len, P, bx, 0, z);
  box(g, 0.06, 0.7, len, color === "anil" ? L : M.anil(), x + face * 0.03, 0, z); // plinth
  box(g, 0.3, 0.3, len + 0.1, L, x + face * 0.05, h - 0.3, z); // cornice
  const doorZ = z + (rnd() - 0.5) * (len * 0.4); box(g, 0.1, 2.4, 1.5, darkHole, x + face * 0.01, 0, doorZ); box(g, 0.08, 2.3, 1.3, C, x + face * 0.04, 0, doorZ);
  for (const wz of [z - len * 0.33, z + len * 0.33]) { if (Math.abs(wz - doorZ) < 1.4) continue; box(g, 0.1, 1.1, 0.9, darkHole, x + face * 0.01, 1.1, wz); for (let k = 0; k < 6; k++) box(g, 0.05, 1.2, 0.05, C, x + face * 0.1, 1.05, wz - 0.4 + k * 0.16); }
  if (balcony) { const by = h * 0.55, bz = z + (rnd() - 0.5) * len * 0.2, bl = Math.min(len - 1.5, 4.5); limaBalcony(g, x + face * 0.55, by, bz, bl, face); }
}
/** an enclosed carved cedar balcony: a box on brackets, panels below, a row of lattice windows, a little roof */
export function limaBalcony(g: THREE.Group, x: number, y: number, z: number, len: number, face: 1 | -1) {
  const C = M.cedar(), dep = 1.0, cx = x;
  box(g, dep, 0.12, len, C, cx, y, z);
  box(g, dep, 0.9, 0.08, C, cx, y + 0.12, z - len / 2); box(g, dep, 0.9, 0.08, C, cx, y + 0.12, z + len / 2);
  for (let i = 0; i < Math.round(len / 0.6); i++) { const pz = z - len / 2 + 0.3 + i * 0.6; box(g, 0.08, 0.8, 0.52, C, cx + face * dep / 2, y + 0.16, pz); box(g, 0.1, 0.1, 0.1, C, cx + face * (dep / 2 + 0.02), y + 0.5, pz); }
  for (let i = 0; i <= Math.round(len / 0.12); i++) box(g, 0.04, 1.05, 0.03, C, cx + face * dep / 2, y + 1.0, z - len / 2 + i * 0.12);
  box(g, 0.08, 0.1, len, C, cx + face * dep / 2, y + 0.96, z); box(g, 0.08, 0.1, len, C, cx + face * dep / 2, y + 2.04, z);
  const roof = box(g, dep + 0.35, 0.08, len + 0.3, C, cx + face * 0.1, y + 2.14, z); roof.rotation.z = -face * 0.12;
  for (let i = 0; i < 4; i++) { const br = box(g, 0.12, 0.5, 0.12, C, cx + face * 0.1, y - 0.5, z - len / 2 + 0.3 + i * ((len - 0.6) / 3)); br.rotation.z = face * 0.5; }
}
export function lima(): Lima {
  const g = new THREE.Group(), A = M.adobe(), L = M.lime(), Br = M.brick(), C = M.cedar(), doors: THREE.Object3D[] = [];
  // the street of beaten earth from the city edge north
  const st = new THREE.Mesh(new THREE.PlaneGeometry(9, 140), M.street()); st.rotation.x = -Math.PI / 2; st.position.set(0, 0.015, LIMA_EDGE - 65); st.receiveShadow = true; g.add(st);
  // the edge: tapias across the road with an opening, and a low wooden gate post each side
  for (const s of [-1, 1]) { add(g, lumpy(70, 3.0, 0.7, 0.04, 1), A, s * (5 + 35), 1.5, LIMA_EDGE); cyl(g, 0.25, 0.28, 3.6, M.bark(), s * 4.6, 0, LIMA_EDGE, 8); }
  // the houses along the street (east side: x = +4.5; west side up to the patron's house and beyond)
  let zz = LIMA_EDGE - 6; const cols: ("anil" | "lime")[] = ["lime", "anil", "lime", "anil", "anil", "lime", "anil", "lime"];
  for (let i = 0; i < 8; i++) { const len = 9 + rnd() * 6; house(g, 4.5, zz - len / 2, len - 0.2, -1, 4.2 + rnd() * 2.4, cols[i], i % 2 === 1); zz -= len; }
  zz = LIMA_EDGE - 6;
  for (let i = 0; i < 6; i++) { const len = 9 + rnd() * 5; const zc = zz - len / 2; if (zc - len / 2 < PATIO.z1 + 1 && zc + len / 2 > PATIO.z0 - 1) { zz = PATIO.z0 - 1; continue; } house(g, -2.8, zc, len - 0.2, 1, 4.4 + rnd() * 2, cols[(i + 3) % 8], i % 2 === 0); zz -= len; }
  for (let i = 0; i < 4; i++) { const len = 10; house(g, -2.8, PATIO.z0 - 1 - len / 2 - i * len, len - 0.2, 1, 5 + (i % 2), cols[i], i === 1); }
  // ======== the patron's house: street front, zaguan, patio
  const P = M.anil(), h = PATIO.h, { x0, x1, z0, z1 } = PATIO;
  // street front (x = −2.8): indigo with a white plinth and a big cedar door pair, open; the cedar balcony above
  for (const [a, b] of [[PATIO.z0 - 1, ZAGUAN.z - ZAGUAN.w / 2], [ZAGUAN.z + ZAGUAN.w / 2, PATIO.z1 + 1]]) { box(g, 0.6, h, b - a, P, -3.1, 0, (a + b) / 2); box(g, 0.08, 0.7, b - a, L, -2.78, 0, (a + b) / 2); }
  box(g, 0.6, h - 3.2, ZAGUAN.w, P, -3.1, 3.2, ZAGUAN.z); box(g, 0.2, 0.35, ZAGUAN.w + 0.6, L, -2.75, 3.0, ZAGUAN.z);
  for (const s of [-1, 1]) { const dg = new THREE.Group(); dg.position.set(-2.85, 0, ZAGUAN.z + s * ZAGUAN.w / 2); box(dg, 0.1, 3.1, ZAGUAN.w / 2, C, 0, 0, -s * ZAGUAN.w / 4); for (let k = 0; k < 6; k++) box(dg, 0.05, 0.05, 0.05, flatMat("#2a2420", 0.4, 0.6), 0.06, 0.5 + k * 0.45, -s * ZAGUAN.w / 4); dg.rotation.y = s * 1.35; g.add(dg); doors.push(dg); }
  limaBalcony(g, -2.3, 3.4, ZAGUAN.z - 4.5, 4.2, 1);
  // the zaguan: two walls and a ceiling of beams from the street to the patio
  for (const s of [-1, 1]) box(g, x1 + 2.8 + 0.6, h, 0.3, P, (x1 - 3.4) / 2, 0, ZAGUAN.z + s * (ZAGUAN.w / 2 + 0.15));
  box(g, -3.4 - x1, 0.2, ZAGUAN.w + 0.6, C, (x1 - 3.4) / 2, 3.2, ZAGUAN.z);
  const zf = new THREE.Mesh(new THREE.PlaneGeometry(-3.4 - x1 + 0.2, ZAGUAN.w), Br); zf.rotation.x = -Math.PI / 2; zf.position.set((x1 - 3.4) / 2, PATIO_Y, ZAGUAN.z); zf.receiveShadow = true; g.add(zf);
  // the patio's walls: indigo, white plinth, doors with deep reveals, barred windows; the cedar balcony on the north side
  const wallX = (x: number, za: number, zb: number) => { box(g, 0.5, h, zb - za, P, x, 0, (za + zb) / 2); box(g, 0.06, 0.8, zb - za, L, x + (x < -14 ? 0.27 : -0.27), 0, (za + zb) / 2); };
  const wallZ = (z: number, xa: number, xb: number) => { box(g, xb - xa, h, 0.5, P, (xa + xb) / 2, 0, z); box(g, xb - xa, 0.8, 0.06, L, (xa + xb) / 2, 0, z + (z < -425 ? 0.27 : -0.27)); };
  wallX(x0 - 0.25, z0 - 0.5, z1 + 0.5); wallZ(z0 - 0.25, x0, x1); wallZ(z1 + 0.25, x0, x1);
  box(g, 0.75, 0.22, z1 - z0 + 1.5, L, x0 - 0.25, h, (z0 + z1) / 2); box(g, 0.75, 0.22, z1 - z0 + 1.5, L, x1 + 0.25, h, (z0 + z1) / 2);
  box(g, x1 - x0 + 1.5, 0.22, 0.75, L, (x0 + x1) / 2, h, z0 - 0.25); box(g, x1 - x0 + 1.5, 0.22, 0.75, L, (x0 + x1) / 2, h, z1 + 0.25);
  wallX(x1 + 0.25, z0 - 0.5, ZAGUAN.z - ZAGUAN.w / 2); wallX(x1 + 0.25, ZAGUAN.z + ZAGUAN.w / 2, z1 + 0.5); box(g, 0.5, h - 3.2, ZAGUAN.w, P, x1 + 0.25, 3.2, ZAGUAN.z);
  const pDoor = (x: number, z: number, ry: number) => { const d = new THREE.Group(); d.position.set(x, 0, z); d.rotation.y = ry; box(d, 1.4, 2.5, 0.12, darkHole, 0, 0, 0.0); box(d, 1.2, 2.35, 0.06, C, 0, 0, 0.1); box(d, 1.7, 0.2, 0.2, L, 0, 2.5, 0.12); g.add(d); };
  pDoor(x0 + 0.03, -425.5, Math.PI / 2); pDoor(-17, z0 + 0.03, 0); pDoor(-11, z1 - 0.03, Math.PI);
  for (const [wx, wz, ry] of [[-11, z0 + 0.03, 0], [-17, z1 - 0.03, Math.PI], [x0 + 0.03, -429.5, Math.PI / 2]] as const) { const w = new THREE.Group(); w.position.set(wx, 0, wz); w.rotation.y = ry;
    box(w, 1.0, 1.3, 0.1, darkHole, 0, 1.0, 0); for (let k = 0; k < 7; k++) box(w, 0.04, 1.4, 0.05, C, -0.42 + k * 0.14, 0.95, 0.1); box(w, 1.3, 0.12, 0.25, C, 0, 2.38, 0.1); g.add(w); }
  // north-side gallery balcony (runs along x): built rotated
  const gal = new THREE.Group(); limaBalcony(gal, 0, 3.3, 0, 8.5, 1); gal.rotation.y = Math.PI / 2; gal.position.set(-14, 0, z0 + 0.5); g.add(gal);
  // the floor: square clay tiles
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(x1 - x0, z1 - z0), Br); fl.rotation.x = -Math.PI / 2; fl.position.set((x0 + x1) / 2, PATIO_Y, (z0 + z1) / 2); fl.receiveShadow = true; g.add(fl);
  // the fig tree: a pale twisted trunk in a brick ring, big leaf clumps
  cyl(g, 0.9, 0.95, 0.35, Br, FIG.x, 0, FIG.z, 20);
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.24, 2.6, 9), flatMat("#8f8578", 0.9)); trunk.position.set(FIG.x, 1.3, FIG.z); trunk.rotation.z = 0.12; trunk.castShadow = true; g.add(trunk);
  const figL = flatMat("#3f6a2c", 0.8);
  for (let i = 0; i < 9; i++) { const a = i * 0.7, r = 1.2 + rnd() * 0.8, l = new THREE.Mesh(new THREE.IcosahedronGeometry(0.9 + rnd() * 0.5, 1), figL); l.position.set(FIG.x + Math.cos(a) * r * 0.8 + 0.3, 2.9 + rnd() * 1.2, FIG.z + Math.sin(a) * r * 0.8); l.scale.y = 0.7; l.castShadow = l.receiveShadow = true; g.add(l); }
  // the well: a round brick curb, a wooden frame with a pulley and a bucket
  const curb = new THREE.Mesh(new THREE.CylinderGeometry(WELL.r, WELL.r + 0.05, 0.8, 24, 1, true), Br); (curb.material as THREE.MeshStandardMaterial).side = THREE.DoubleSide; curb.position.set(WELL.x, 0.4, WELL.z); curb.castShadow = curb.receiveShadow = true; g.add(curb);
  const lip = new THREE.Mesh(new THREE.TorusGeometry(WELL.r, 0.08, 6, 28), L); lip.rotation.x = Math.PI / 2; lip.position.set(WELL.x, 0.82, WELL.z); g.add(lip);
  const wd = new THREE.Mesh(new THREE.CircleGeometry(WELL.r - 0.05, 20), darkHole); wd.rotation.x = -Math.PI / 2; wd.position.set(WELL.x, 0.55, WELL.z); g.add(wd);
  for (const s of [-1, 1]) cyl(g, 0.06, 0.06, 1.9, M.wood(), WELL.x + s * (WELL.r + 0.05), 0, WELL.z, 6);
  const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 2 * WELL.r + 0.4, 6), M.wood()); bar.rotation.z = Math.PI / 2; bar.position.set(WELL.x, 1.85, WELL.z); g.add(bar);
  // the patron's desk (cedar, turned legs), his chair, an inkwell and a candlestick; a chest against the wall
  const { x: dx, z: dz, w: dw, d: dd, h: dh } = DESK;
  box(g, dw, 0.07, dd, C, dx, dh - 0.07, dz);
  for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) cyl(g, 0.045, 0.035, dh - 0.07, C, dx + sx * (dw / 2 - 0.08), 0, dz + sz * (dd / 2 - 0.08), 8);
  box(g, dw - 0.2, 0.14, 0.05, C, dx, dh - 0.21, dz - dd / 2 + 0.05);
  cyl(g, 0.045, 0.055, 0.08, flatMat("#1e1a18", 0.4), dx + 0.5, dh, dz - 0.2); cyl(g, 0.05, 0.07, 0.04, flatMat("#b8903a", 0.35, 0.7), dx - 0.55, dh, dz - 0.22); cyl(g, 0.018, 0.018, 0.22, flatMat("#f2ecd8", 0.7), dx - 0.55, dh + 0.04, dz - 0.22, 8);
  const chair = new THREE.Group(); chair.position.set(dx, 0, dz - 0.85); box(chair, 0.55, 0.06, 0.5, C, 0, 0.46, 0); box(chair, 0.55, 0.62, 0.06, C, 0, 0.5, -0.24); box(chair, 0.6, 0.05, 0.5, flatMat("#7a2a24", 0.8), 0, 0.52, 0); for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) box(chair, 0.05, 0.46, 0.05, C, sx * 0.24, 0, sz * 0.21); g.add(chair);
  box(g, 1.3, 0.6, 0.55, C, x0 + 0.6, 0, -427.5, Math.PI / 2);
  // potted plants by the walls
  for (const [px, pz] of [[-8, -419], [-20.2, -419.5]]) { cyl(g, 0.24, 0.18, 0.42, flatMat("#9a4a2a", 0.85), px, 0, pz, 12); const pl = new THREE.Mesh(new THREE.IcosahedronGeometry(0.36, 1), flatMat("#4a7a34", 0.8)); pl.position.set(px, 0.72, pz); pl.castShadow = true; g.add(pl); }
  // ======== the church belfry (espadana) across the street, north: a white wall with three arched openings and bells
  const ch = new THREE.Group(); ch.position.set(CHURCH.x, 0, CHURCH.z); g.add(ch);
  box(ch, 14, 9, 26, A, 6, 0, 0); box(ch, 14.4, 0.5, 26.4, L, 6, 9, 0);
  const ew = 9, eh = 16;
  box(ch, 0.9, eh - 5, 1.6, L, -1, 0, -ew / 2 + 0.8); box(ch, 0.9, eh - 5, 1.6, L, -1, 0, ew / 2 - 0.8); box(ch, 0.9, 5, ew, L, -1, 0, 0);
  for (const zc of [-2.2, 0.9]) { box(ch, 0.9, 6, 1.0, L, -1, 5, zc + 1.6); }
  box(ch, 0.9, 1.2, ew, L, -1, eh - 6, 0); box(ch, 0.9, 1.8, ew - 3, L, -1, eh - 4.8, 0); box(ch, 0.9, 1.2, 2, L, -1, eh - 3, 0);
  const cross = new THREE.Group(); box(cross, 0.12, 1.4, 0.12, flatMat("#2a2420", 0.5, 0.6), 0, 0, 0); box(cross, 0.12, 0.12, 0.8, flatMat("#2a2420", 0.5, 0.6), 0, 0.85, 0); cross.position.set(-1, eh - 1.8, 0); ch.add(cross);
  const bell = (z: number, y: number, s: number) => { const b = new THREE.Mesh(new THREE.LatheGeometry([[0.02, 0.62], [0.24, 0.6], [0.32, 0.4], [0.36, 0.1], [0.46, 0.0]].map(([r, yy]) => new THREE.Vector2(r * s, yy * s)), 20), flatMat("#8a6a34", 0.35, 0.8)); b.position.set(-1, y, z); b.castShadow = true; ch.add(b); };
  bell(-3.0, 6.0, 1.3); bell(0.1, 6.0, 1.3); bell(-1.4, eh - 4.3, 1.0);
  return { root: g, doors };
}

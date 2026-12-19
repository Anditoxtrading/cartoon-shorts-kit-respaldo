// Los elefantes de Metelo · THE WORLD: Sicily and the strait, about 250 BC, built once. Photo textures laid in metres, real relief,
// no ink on terrain or buildings (ink only on characters and props).
// The embarkation beach (ochre sand, pebbles, wet band at the water, scrub, prickly pears, umbrella pines), the elephants' corral,
// the Roman camp (leather tents, palisade, SPQR standards), fishing boats and drying nets, the Sicilian hills behind and the blue
// mountains of Italy across the strait; and, far away, the hill-town market street of jar stalls.
import * as THREE from "three";
import { real } from "../../kit/real_materials";
import { groundY, ITALY, CORRAL, CAMP, MARKET, marketY } from "./layout";

let seed = 250;
export const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
export const M = {
  sand: () => real("sand", { metres: 2.2, stain: 0.35, rough: 1, vertexColors: true, tint: "#f4e2c0" }),
  soil: () => real("soil", { metres: 1.6, stain: 0.3, rough: 1 }),
  rock: () => real("rock", { metres: 1.4, stain: 0.3 }),
  wood: () => real("wood", { metres: 1.2, stain: 0.3, tint: "#e8d4b8" }),
  bark: () => real("bark", { metres: 1.0, stain: 0.2 }),
  planks: () => real("planks", { metres: 1.6, stain: 0.3, tint: "#e8d2b0" }),
  terra: () => real("terra", { metres: 1.0, stain: 0.35, rough: 0.85, tint: "#d8a884" }),
  ochre: () => real("ochre", { metres: 2.6, stain: 0.35, moss: 0.1 }),
  ashlar: () => real("ashlar", { metres: 2.2, stain: 0.3, tint: "#f4e0c0" }),
  tile: () => real("tile", { metres: 1.4, stain: 0.35 }),
  linen: () => real("linen", { metres: 1.2, stain: 0.25, tint: "#f4ead8" }),
  hide: () => real("hide", { metres: 1.0, stain: 0.3, tint: "#d8b088" }),
  ground: () => real("ground", { metres: 2.4, stain: 0.35, rough: 1 }),
  street: () => real("street", { metres: 2.6, stain: 0.35, rough: 1, tint: "#efe2cc" }),
  grass: () => real("grass", { metres: 2.0, stain: 0.3, rough: 1, tint: "#c8c090" }),
};
export const flatMat = (c: string, r = 0.85, metal = 0) => new THREE.MeshStandardMaterial({ color: c, roughness: r, metalness: metal });

const add = (g: THREE.Object3D, geo: THREE.BufferGeometry, m: THREE.Material, x: number, y: number, z: number, ry = 0) => {
  const me = new THREE.Mesh(geo, m); me.position.set(x, y, z); me.rotation.y = ry; me.castShadow = me.receiveShadow = true; g.add(me); return me; };
/** a box standing on y (its bottom at y) */
export const box = (g: THREE.Object3D, w: number, h: number, d: number, m: THREE.Material, x: number, y: number, z: number, ry = 0) => add(g, new THREE.BoxGeometry(w, h, d), m, x, y + h / 2, z, ry);
export const cyl = (g: THREE.Object3D, r0: number, r1: number, h: number, m: THREE.Material, x: number, y: number, z: number, seg = 12) => add(g, new THREE.CylinderGeometry(r0, r1, h, seg), m, x, y + h / 2, z);
/** a log between two points */
export const log = (g: THREE.Object3D, a: THREE.Vector3, b: THREE.Vector3, r: number, m: THREE.Material) => {
  const d = b.clone().sub(a), me = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.92, r, d.length(), 8), m);
  me.position.copy(a).addScaledVector(d, 0.5); me.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); me.castShadow = me.receiveShadow = true; g.add(me); return me; };

/** a sign painted on a board (canvas text), in English: the world's own signs */
export function sign(text: string, w: number, h: number, o: { bg?: string; fg?: string; font?: number } = {}) {
  const cv = document.createElement("canvas"); cv.width = 512; cv.height = Math.round((512 * h) / w); const c = cv.getContext("2d")!;
  c.fillStyle = o.bg ?? "#e8d2a8"; c.fillRect(0, 0, cv.width, cv.height);
  for (let i = 0; i < 30; i++) { c.strokeStyle = `rgba(90,60,30,${0.05 + 0.05 * Math.random()})`; c.lineWidth = 2; c.beginPath(); const y = Math.random() * cv.height; c.moveTo(0, y); c.lineTo(cv.width, y + (Math.random() - 0.5) * 10); c.stroke(); }
  c.fillStyle = o.fg ?? "#3a1c10"; let fs = o.font ?? Math.round(cv.height * 0.62); c.font = `bold ${fs}px Georgia, serif`; while (c.measureText(text).width > cv.width * 0.84 && fs > 10) { fs -= 2; c.font = `bold ${fs}px Georgia, serif`; } c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(text, cv.width / 2, cv.height * 0.54);
  c.strokeStyle = "#5a3a1e"; c.lineWidth = 10; c.strokeRect(5, 5, cv.width - 10, cv.height - 10);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  const me = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.04), [flatMat("#6a4a2a"), flatMat("#6a4a2a"), flatMat("#6a4a2a"), flatMat("#6a4a2a"), new THREE.MeshStandardMaterial({ map: t, roughness: 0.8 }), flatMat("#6a4a2a")]);
  me.castShadow = true; return me;
}

// ======================================================================================================== VEGETATION
/** a lentisk / myrtle bush: a few dark-green lumps */
export function bush(s = 1) {
  const g = new THREE.Group(), m = flatMat(rnd() < 0.5 ? "#55663a" : "#6a7444", 0.95), n = 3 + Math.floor(rnd() * 3);
  for (let i = 0; i < n; i++) { const r = (0.35 + rnd() * 0.35) * s, me = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 1), m); me.position.set((rnd() - 0.5) * 0.8 * s, r * 0.7, (rnd() - 0.5) * 0.8 * s); me.scale.y = 0.75; me.castShadow = me.receiveShadow = true; g.add(me); }
  return g;
}
/** a prickly pear: flat oval paddles growing from each other, with a few red-orange fruits on the rims */
export function opuntia(s = 1) {
  const g = new THREE.Group(), m = flatMat("#6e8c4a", 0.8), fr = flatMat("#e0602a", 0.7);
  const pad = (p: THREE.Vector3, ry: number, rz: number, k: number, d: number) => {
    const me = new THREE.Mesh(new THREE.SphereGeometry(0.28 * s * k, 14, 10), m); me.scale.set(1, 1.35, 0.22); me.position.copy(p); me.rotation.set(0, ry, rz); me.castShadow = me.receiveShadow = true; g.add(me);
    const up = new THREE.Vector3(0, 0.36 * s * k, 0).applyEuler(me.rotation);
    if (d > 0) for (let i = 0; i < 2; i++) pad(p.clone().add(up).add(new THREE.Vector3(0, 0.22 * s * k, 0).applyEuler(new THREE.Euler(0, ry + (rnd() - 0.5) * 1.6, (rnd() - 0.5) * 1.4))), ry + (rnd() - 0.5) * 1.2, (rnd() - 0.5) * 0.9, k * 0.86, d - 1);
    else for (let i = 0; i < 3; i++) { const f = new THREE.Mesh(new THREE.SphereGeometry(0.05 * s, 8, 6), fr); f.position.copy(p).add(up).add(new THREE.Vector3((i - 1) * 0.08 * s, 0.02, 0)); f.scale.y = 1.3; g.add(f); } };
  pad(new THREE.Vector3(0, 0.32 * s, 0), rnd() * 3, 0, 1, 2);
  return g;
}
/** an umbrella pine: a leaning, crooked bare trunk and a wide flat crown of dark green lumps */
export function pine(s = 1) {
  const g = new THREE.Group(), B = M.bark(), L = flatMat("#3e5a32", 0.95), L2 = flatMat("#4e6a3a", 0.95);
  const lean = new THREE.Vector3((rnd() - 0.5) * 0.5, 1, (rnd() - 0.5) * 0.5).normalize(), top = lean.clone().multiplyScalar(7 * s);
  const mid = top.clone().multiplyScalar(0.5).add(new THREE.Vector3((rnd() - 0.5) * 0.8, 0, (rnd() - 0.5) * 0.8));
  log(g, new THREE.Vector3(0, -0.2, 0), mid, 0.26 * s, B); log(g, mid, top, 0.2 * s, B);
  for (let i = 0; i < 4; i++) { const a = (i / 4) * 6.28 + rnd(), e = top.clone().add(new THREE.Vector3(Math.cos(a) * 2 * s, 0.6 * s, Math.sin(a) * 2 * s)); log(g, top, e, 0.1 * s, B); }
  for (let i = 0; i < 9; i++) { const a = rnd() * 6.28, d = rnd() * 2.6 * s, me = new THREE.Mesh(new THREE.IcosahedronGeometry((1.2 + rnd() * 0.6) * s, 1), i % 2 ? L : L2);
    me.position.copy(top).add(new THREE.Vector3(Math.cos(a) * d, 0.9 * s + rnd() * 0.5 * s, Math.sin(a) * d)); me.scale.set(1.3, 0.45, 1.3); me.castShadow = true; me.receiveShadow = true; g.add(me); }
  return g;
}

// ======================================================================================================== THE BEACH AND THE COASTS
export type Beach = { root: THREE.Group; birds: THREE.Object3D[] };
export function beach(): Beach {
  const g = new THREE.Group();
  // the ground: one wide field of sand from the dunes down under the sea; darker wet band at the waterline, pebbles, seaweed line
  const W = 900, geo = new THREE.PlaneGeometry(W, 700, 360, 280); geo.rotateX(-Math.PI / 2);
  const p = geo.attributes.position, col = new Float32Array(p.count * 3);
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i) - 250; p.setZ(i, z); const y = groundY(x, z); p.setY(i, y);
    const wet = z > -3 ? Math.min(1, (z + 3) / 3) : 0, under = z > 0 ? Math.min(1, z / 10) : 0, dune = z < -34 ? Math.min(1, (-34 - z) / 30) : 0;
    const n = 0.05 * Math.sin(x * 0.31 + z * 0.17) + 0.04 * Math.sin(x * 1.3 - z * 0.9);
    const k = 1 - 0.28 * wet + n;
    col[i * 3] = k * (1 - 0.12 * under) * (1 - 0.06 * dune); col[i * 3 + 1] = k * (1 - 0.05 * under) * (1 - 0.02 * dune); col[i * 3 + 2] = k * (1 - 0.02 * under + 0.04 * wet) * (1 - 0.1 * dune); }
  geo.setAttribute("color", new THREE.BufferAttribute(col, 3)); geo.computeVertexNormals();
  const gr = new THREE.Mesh(geo, M.sand()); gr.receiveShadow = true; g.add(gr);
  // pebbles near the water and the dark wrack line of dry seaweed
  const pm = M.rock(), peb = new THREE.InstancedMesh(new THREE.DodecahedronGeometry(1, 0), pm, 900), o = new THREE.Object3D();
  for (let i = 0; i < 900; i++) { const x = (rnd() - 0.5) * 160, z = -1 - rnd() * 7, r = 0.04 + rnd() * rnd() * 0.16; o.position.set(x, groundY(x, z) + r * 0.3, z); o.scale.set(r, r * 0.55, r * 1.1); o.rotation.set(rnd(), rnd() * 6, rnd()); o.updateMatrix(); peb.setMatrixAt(i, o.matrix); }
  peb.castShadow = peb.receiveShadow = true; g.add(peb);
  const wr = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 0.12).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: "#5a4a30", roughness: 1, transparent: true, opacity: 0.6, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }), 500);
  for (let i = 0; i < 500; i++) { const x = (rnd() - 0.5) * 180, z = -4.2 + Math.sin(x * 0.11) * 0.6 + (rnd() - 0.5) * 0.5; o.position.set(x, groundY(x, z) + 0.02, z); o.scale.set(0.3 + rnd() * 0.7, 1, 1); o.rotation.set(0, (rnd() - 0.5) * 0.6, 0); o.updateMatrix(); wr.setMatrixAt(i, o.matrix); }
  g.add(wr);
  // footprints and the drag marks of jars and logs down to the water
  const fpM = new THREE.MeshStandardMaterial({ color: "#a08460", roughness: 1, transparent: true, opacity: 0.35, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 });
  const fp = new THREE.InstancedMesh(new THREE.CircleGeometry(0.06, 14).rotateX(-Math.PI / 2).scale(1, 1, 2), fpM, 2400);
  for (let i = 0; i < 2400; i++) { const x = (rnd() - 0.5) * 50, z = -0.5 - rnd() * 30; o.position.set(x, groundY(x, z) + 0.015, z); o.rotation.set(0, (rnd() - 0.5) * 0.8, 0); o.scale.setScalar(1); o.updateMatrix(); fp.setMatrixAt(i, o.matrix); }
  g.add(fp);
  // vegetation on the dunes and the slope behind the beach (kept off the working strip x ∈ [−35, 35], z > −30)
  for (let i = 0; i < 420; i++) { const x = (rnd() - 0.5) * 420, z = -24 - rnd() * 200; if (Math.abs(x - CAMP.x) < 26 && z > CAMP.z - 22 && z < CAMP.z + 14) continue;
    if (Math.abs(x - CORRAL.x) < 12 && Math.abs(z - CORRAL.z) < 9) continue;
    const y = groundY(x, z), r = rnd();
    const t = r < 0.55 ? bush(0.7 + rnd() * 0.8) : r < 0.82 ? opuntia(0.8 + rnd() * 0.7) : pine(0.8 + rnd() * 0.5);
    t.position.set(x, y - 0.05, z); t.rotation.y = rnd() * 6; g.add(t); }
  // dry grass tufts on the upper beach
  const tuftG = new THREE.ConeGeometry(0.12, 0.45, 5); tuftG.translate(0, 0.22, 0);
  const tufts = new THREE.InstancedMesh(tuftG, flatMat("#b8a868", 1), 1400);
  for (let i = 0; i < 1400; i++) { const x = (rnd() - 0.5) * 200, z = -12 - rnd() * 60; o.position.set(x, groundY(x, z) - 0.02, z); o.rotation.set((rnd() - 0.5) * 0.4, rnd() * 6, (rnd() - 0.5) * 0.4); const s = 0.6 + rnd(); o.scale.set(s, s * (0.8 + rnd() * 0.6), s); o.updateMatrix(); tufts.setMatrixAt(i, o.matrix); }
  tufts.castShadow = true; tufts.receiveShadow = true; g.add(tufts);
  // rocks breaking the waterline at both ends of the beach
  for (const [x0, n] of [[-62, 14], [58, 12]] as const) for (let i = 0; i < n; i++) { const x = x0 + (rnd() - 0.5) * 18, z = -3 + rnd() * 10, r = 0.6 + rnd() * 1.8, rk = new THREE.Mesh(new THREE.DodecahedronGeometry(r, 1), M.rock()); rk.position.set(x, groundY(x, z) + r * 0.25, z); rk.scale.set(1, 0.6, 1.2); rk.rotation.set(rnd(), rnd() * 6, rnd()); rk.castShadow = rk.receiveShadow = true; g.add(rk); }
  // the Sicilian hills behind (inland) and the headland of Messina to the left; the blue mountains of Italy across the strait
  g.add(ridge(-520, -260, 1800, 140, 260, "#c4c0a0", 11));
  g.add(ridge(ITALY.z + 400, ITALY.z + 1800, 9000, 90, 330, "#8a98ac", 23));
  g.add(ridge(ITALY.z - 120, ITALY.z + 80, 9000, 30, 90, "#b0b8a8", 41));
  // Italian shore towns: white specks at the foot of the mountains
  const twn = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), flatMat("#e8e0d0", 0.9), 300);
  for (let i = 0; i < 300; i++) { const cx = [-900, 300, 1500][i % 3], x = cx + (rnd() - 0.5) * 260, z = ITALY.z - 40 + rnd() * 80; o.position.set(x, 8 + rnd() * 18, z); o.scale.set(8 + rnd() * 10, 6 + rnd() * 6, 8 + rnd() * 8); o.rotation.set(0, rnd(), 0); o.updateMatrix(); twn.setMatrixAt(i, o.matrix); }
  g.add(twn);
  // sea birds: little dark V shapes over the water
  const birds: THREE.Object3D[] = [], bm = flatMat("#3a3434", 1);
  for (let i = 0; i < 22; i++) { const b = new THREE.Group(); for (const s of [-1, 1]) { const w = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.025, 0.1), bm); w.position.x = s * 0.2; w.rotation.z = s * 0.35; w.name = "wing"; b.add(w); }
    b.position.set((rnd() - 0.5) * 140, 8 + rnd() * 22, 15 + rnd() * 120); b.rotation.y = rnd() * 6; b.userData.ph = rnd() * 6; g.add(b); birds.push(b); }
  return { root: g, birds };
}
/** a band of hills or mountains between z0 and z1 (far side away from the beach), height h0..h1, flat-shaded colour (the fog paints the distance) */
function ridge(z0: number, z1: number, w: number, h0: number, h1: number, color: string, sd: number) {
  const geo = new THREE.PlaneGeometry(w, Math.abs(z1 - z0), 200, 30); geo.rotateX(-Math.PI / 2); const p = geo.attributes.position;
  const near = z0 < 0 ? z1 : z0, far = z0 < 0 ? z0 : z1;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i) + (z0 + z1) / 2; p.setZ(i, z); const t = Math.abs(z - near) / Math.abs(far - near);
    const n = Math.sin(x * 0.004 + sd) * 0.5 + Math.sin(x * 0.011 + sd * 2) * 0.3 + Math.sin(x * 0.031 + sd * 3) * 0.15 + Math.sin(x * 0.083 + z * 0.021 + sd * 5) * 0.08 + Math.sin(x * 0.19 + z * 0.05) * 0.04 + 0.5;
    p.setY(i, (h0 + (h1 - h0) * n) * Math.sin(Math.min(1, t * 1.3) * Math.PI * 0.5) - 6); }
  geo.computeVertexNormals();
  // colour by height and a little noise: scrub-green slopes, bare grey-brown rock on the tops (the base colour tints it all)
  const base = new THREE.Color(color), lo = new THREE.Color("#55663c"), hi = new THREE.Color("#8a7f6e"), c = new THREE.Color(), col = new Float32Array(p.count * 3);
  for (let i = 0; i < p.count; i++) { const y = p.getY(i), x = p.getX(i), k = Math.min(1, Math.max(0, y / Math.max(1, h1) * 1.3 + Math.sin(x * 0.05 + sd) * 0.12 + Math.sin(x * 0.13 + p.getZ(i) * 0.07) * 0.18 + Math.sin(x * 0.41 + p.getZ(i) * 0.23) * 0.08)); c.copy(lo).lerp(hi, k).multiply(base).multiplyScalar(1.45); c.toArray(col, i * 3); }
  geo.setAttribute("color", new THREE.BufferAttribute(col, 3));
  const me = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1 })); me.receiveShadow = true; return me;
}

// ======================================================================================================== THE CORRAL
/** a corral of rough logs: posts with three rails, a gap for the gate; heaps of fresh branches inside; origin = its centre on the sand */
export function fenceRing(g: THREE.Object3D, w: number, d: number, h: number, base: (x: number, z: number) => number, gate = 0, r = 0.08) {
  const B = M.bark(), corners: [number, number][] = [[-w / 2, -d / 2], [w / 2, -d / 2], [w / 2, d / 2], [-w / 2, d / 2]];
  for (let s = 0; s < 4; s++) { const [ax, az] = corners[s], [bx, bz] = corners[(s + 1) % 4], len = Math.hypot(bx - ax, bz - az), n = Math.max(2, Math.round(len / 1.6));
    for (let k = 0; k <= n; k++) { const t = k / n, x = ax + (bx - ax) * t, z = az + (bz - az) * t, y = base(x, z); if (gate && s === 2 && Math.abs(x) < gate / 2 && k > 0 && k < n) continue;
      log(g, new THREE.Vector3(x, y - 0.1, z), new THREE.Vector3(x + (rnd() - 0.5) * 0.06, y + h + 0.1, z + (rnd() - 0.5) * 0.06), r * 1.25, B); }
    for (const rh of (h < 1.2 ? [0.45, 0.95] : [0.35, 0.72, 1.0])) { const segs = gate && s === 2 ? [[ax, (-gate / 2)], [gate / 2, bx]] : [[0, 1]];
      if (gate && s === 2) { for (const [x1, x2] of [[ax, gate / 2], [-gate / 2, bx]]) { const za = az; log(g, new THREE.Vector3(x1, base(x1, za) + h * rh, za), new THREE.Vector3(x2, base(x2, za) + h * rh + (rnd() - 0.5) * 0.06, za), r, B); } }
      else { void segs; log(g, new THREE.Vector3(ax, base(ax, az) + h * rh, az), new THREE.Vector3(bx, base(bx, bz) + h * rh + (rnd() - 0.5) * 0.08, bz), r, B); } } }
}
/** a heap of cut green branches with leaves (food for the elephants) */
export function branches(s = 1) {
  const g = new THREE.Group(), B = M.bark(), L = [flatMat("#5a7a3a", 0.9), flatMat("#6e8a44", 0.9), flatMat("#4a6a32", 0.9)];
  for (let i = 0; i < 10; i++) { const a = rnd() * 6.28, len = (0.9 + rnd() * 0.8) * s, from = new THREE.Vector3((rnd() - 0.5) * 0.6 * s, 0.08 * s, (rnd() - 0.5) * 0.6 * s), to = from.clone().add(new THREE.Vector3(Math.cos(a) * len, (0.15 + rnd() * 0.35) * s, Math.sin(a) * len));
    log(g, from, to, 0.03 * s, B);
    for (let k = 0; k < 4; k++) { const lf = new THREE.Mesh(new THREE.IcosahedronGeometry((0.16 + rnd() * 0.12) * s, 0), L[(i + k) % 3]); lf.position.copy(from).lerp(to, 0.4 + k * 0.2).add(new THREE.Vector3((rnd() - 0.5) * 0.2 * s, 0.05 * s, (rnd() - 0.5) * 0.2 * s)); lf.scale.y = 0.55; lf.castShadow = true; g.add(lf); } }
  return g;
}
export function corral() {
  const g = new THREE.Group(); g.position.set(CORRAL.x, 0, CORRAL.z);
  fenceRing(g, CORRAL.w, CORRAL.d, 1.5, (x, z) => groundY(x + CORRAL.x, z + CORRAL.z), 3.2, 0.1);
  for (let i = 0; i < 6; i++) { const b = branches(1.1); const x = (rnd() - 0.5) * (CORRAL.w - 3), z = (rnd() - 0.5) * (CORRAL.d - 3); b.position.set(x, groundY(x + CORRAL.x, z + CORRAL.z), z); b.rotation.y = rnd() * 6; g.add(b); }
  // trampled darker earth inside
  const tr = new THREE.Mesh(new THREE.PlaneGeometry(CORRAL.w - 0.4, CORRAL.d - 0.4).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: "#8a6a48", roughness: 1, transparent: true, opacity: 0.45, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }));
  tr.position.y = groundY(CORRAL.x, CORRAL.z) + 0.03; g.add(tr);
  return g;
}

// ======================================================================================================== THE ROMAN CAMP
/** a leather ridge tent (contubernium): a triangular prism of hide on two poles, guy ropes */
export function tent(len = 3.2, w = 2.6, h = 2.0) {
  const g = new THREE.Group(), sh = new THREE.Shape(); sh.moveTo(-w / 2, 0); sh.lineTo(w / 2, 0); sh.lineTo(0, h); sh.closePath();
  const geo = new THREE.ExtrudeGeometry(sh, { depth: len, bevelEnabled: false }); geo.translate(0, 0, -len / 2);
  const me = new THREE.Mesh(geo, M.hide()); me.castShadow = me.receiveShadow = true; g.add(me);
  const door = new THREE.Mesh(new THREE.PlaneGeometry(w * 0.4, h * 0.6), flatMat("#3a2618", 1)); door.position.set(0, h * 0.3, len / 2 + 0.01); g.add(door);
  for (const z of [-len / 2 - 0.05, len / 2 + 0.05]) cyl(g, 0.04, 0.04, h + 0.25, M.wood(), 0, 0, z, 6);
  return g;
}
/** an SPQR standard: a pole, a gilded crossbar with a red vexillum banner lettered SPQR, a gilded laurel disc on top */
export function standard() {
  const g = new THREE.Group(), gold = flatMat("#d8a840", 0.35, 0.8);
  cyl(g, 0.035, 0.035, 3.6, M.wood(), 0, 0, 0, 8);
  const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.9, 8), gold); bar.rotation.z = Math.PI / 2; bar.position.y = 3.15; g.add(bar);
  const cv = document.createElement("canvas"); cv.width = 256; cv.height = 300; const c = cv.getContext("2d")!; c.fillStyle = "#b8202a"; c.fillRect(0, 0, 256, 300);
  c.strokeStyle = "#e8b840"; c.lineWidth = 12; c.strokeRect(10, 10, 236, 280); c.fillStyle = "#f4c850"; c.font = "bold 74px Georgia, serif"; c.textAlign = "center"; c.fillText("SPQR", 128, 170);
  for (let i = 0; i < 8; i++) { c.fillStyle = "#e8b840"; c.fillRect(14 + i * 30, 285, 12, 15); }
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace;
  const ban = new THREE.Mesh(new THREE.PlaneGeometry(0.8, 0.94, 8, 1), new THREE.MeshStandardMaterial({ map: t, side: THREE.DoubleSide, roughness: 0.85 })); ban.position.y = 2.66; ban.castShadow = true; ban.name = "banner"; g.add(ban);
  const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.03, 20), gold); disc.rotation.x = Math.PI / 2; disc.position.y = 3.5; g.add(disc);
  const tip = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.25, 8), gold); tip.position.y = 3.75; g.add(tip);
  return g;
}
export function camp() {
  const g = new THREE.Group();
  // the palisade: sharpened stakes along the front of the camp, a gap for the gate
  const B = M.bark();
  for (let i = 0; i < 70; i++) { const x = CAMP.x - 34 + i, z = CAMP.z + 14; if (Math.abs(x - CAMP.x) < 3) continue; const y = groundY(x, z), h = 2.2 + rnd() * 0.4;
    log(g, new THREE.Vector3(x, y - 0.2, z), new THREE.Vector3(x + (rnd() - 0.5) * 0.08, y + h, z + 0.05), 0.11, B);
    const tip = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.3, 6), B); tip.position.set(x, y + h + 0.14, z); g.add(tip); }
  // the earth bank in front of the palisade
  const bank = new THREE.Mesh(new THREE.BoxGeometry(70, 0.8, 2.4, 70, 2, 2), M.soil()); bank.position.set(CAMP.x, groundY(CAMP.x, CAMP.z + 15.5) + 0.2, CAMP.z + 15.5); bank.receiveShadow = true; g.add(bank);
  // rows of tents inside
  for (let r = 0; r < 4; r++) for (let k = 0; k < 9; k++) { const x = CAMP.x - 28 + k * 7, z = CAMP.z + 8 - r * 6; if (Math.abs(x - CAMP.x) < 3) continue; const t = tent(); t.position.set(x, groundY(x, z) - 0.05, z); t.rotation.y = Math.PI / 2; g.add(t); }
  // standards at the gate
  for (const dx of [-3.4, 3.4]) { const s = standard(); s.position.set(CAMP.x + dx, groundY(CAMP.x + dx, CAMP.z + 17), CAMP.z + 17); g.add(s); }
  return g;
}

// ======================================================================================================== FISHING THINGS
/** a small fishing boat: a pointed hull, a thwart, two oars; origin at the keel middle */
export function boat(L = 4.2, B = 1.4, H = 0.62, color = "#3a6a8a") {
  const g = new THREE.Group(), geo = new THREE.BufferGeometry(), seg = 16, v: number[] = [], idx: number[] = [];
  for (let i = 0; i <= seg; i++) { const t = i / seg, z = (t - 0.5) * L, w = (B / 2) * Math.pow(Math.sin(Math.PI * t), 0.6), sheer = H + 0.18 * Math.pow(2 * t - 1, 2);
    v.push(-w, sheer, z, -w * 0.78, H * 0.2, z, 0, 0, z, w * 0.78, H * 0.2, z, w, sheer, z); }
  for (let i = 0; i < seg; i++) for (let k = 0; k < 4; k++) { const a = i * 5 + k, b = a + 5; idx.push(a, b, a + 1, a + 1, b, b + 1); }
  geo.setAttribute("position", new THREE.Float32BufferAttribute(v, 3)); geo.setIndex(idx); geo.computeVertexNormals();
  const hull = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: M.planks().map, color, roughness: 0.8, side: THREE.DoubleSide })); hull.castShadow = hull.receiveShadow = true; g.add(hull);
  const rim = new THREE.Mesh(geo.clone().scale(1.02, 1, 1.0), flatMat("#e8dcc0", 0.8)); rim.scale.y = 0.02; void rim;
  box(g, B * 0.8, 0.05, 0.25, M.wood(), 0, H * 0.7, 0);
  // the painted eye on the bow (the old Mediterranean way)
  for (const s of [-1, 1]) { const e = new THREE.Mesh(new THREE.CircleGeometry(0.09, 16), flatMat("#f4f0e8", 0.6)); e.position.set(s * (B * 0.27), H * 0.75, L * 0.38); e.rotation.y = s * (Math.PI / 2 - 0.35); g.add(e);
    const pu = new THREE.Mesh(new THREE.CircleGeometry(0.045, 12), flatMat("#16141a", 0.6)); pu.position.copy(e.position).add(new THREE.Vector3(s * 0.005, 0, 0.005)); pu.rotation.copy(e.rotation); g.add(pu); }
  for (const s of [-1, 1]) log(g, new THREE.Vector3(s * B * 0.4, H * 0.8, -0.2), new THREE.Vector3(s * B * 1.1, 0.1, -1.2), 0.025, M.wood());
  return g;
}
/** a fishing net drying on two poles: a sagging dark mesh */
export function netPoles(w = 3.4, h = 1.9) {
  const g = new THREE.Group(); for (const x of [-w / 2, w / 2]) cyl(g, 0.04, 0.05, h, M.wood(), x, 0, 0, 6);
  const cv = document.createElement("canvas"); cv.width = cv.height = 256; const c = cv.getContext("2d")!; c.strokeStyle = "#4a3a2a"; c.lineWidth = 3;
  for (let i = 0; i <= 256; i += 16) { c.beginPath(); c.moveTo(i, 0); c.lineTo(i - 64, 256); c.stroke(); c.beginPath(); c.moveTo(i, 0); c.lineTo(i + 64, 256); c.stroke(); }
  const t = new THREE.CanvasTexture(cv); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(4, 2);
  const geo = new THREE.PlaneGeometry(w, h * 0.7, 20, 6), p = geo.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i) / (w / 2); p.setZ(i, 0.08 * Math.sin(x * 9)); p.setY(i, p.getY(i) - 0.25 * (1 - x * x)); }
  const net = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: t, alphaTest: 0.3, transparent: true, side: THREE.DoubleSide, roughness: 1, color: "#8a7458" })); net.position.y = h * 0.62; g.add(net);
  // floats along the top
  for (let i = 0; i < 9; i++) { const f = new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 6), flatMat("#d8a860", 0.7)); f.position.set(-w / 2 + (i / 8) * w, h * 0.97 - 0.25 * (1 - Math.pow((i / 4 - 1), 2)), 0); g.add(f); }
  return g;
}

// ======================================================================================================== THE MARKET STREET
/** a hill-town lane climbing along +z: ochre plaster houses with tiled roofs both sides, stalls under linen awnings in front,
 *  a stepped street of worn paving; origin MARKET (x, z). Returns the stall shelves (where the jars stand) so the scene can fill them. */
export type Market = { root: THREE.Group; shelves: { x: number; y: number; z: number; ry: number; w: number }[]; signs: THREE.Mesh[] };
export function market(): Market {
  const g = new THREE.Group(), X = MARKET.x, Z = MARKET.z, shelves: Market["shelves"] = [], signs: THREE.Mesh[] = [];
  // the street surface (a ramp) and the ground beyond
  const st = new THREE.Mesh(new THREE.PlaneGeometry(MARKET.w + 8, MARKET.len + 30, 10, 60).rotateX(-Math.PI / 2), M.street()); { const p = st.geometry.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, marketY(Z + p.getZ(i) + MARKET.len / 2 - 6)); st.geometry.computeVertexNormals(); }
  st.position.set(X, 0, Z + MARKET.len / 2 - 6); st.receiveShadow = true; g.add(st);
  const wallM = [M.ochre(), M.ashlar()], roofM = M.tile(), wood = M.wood(), lin = M.linen();
  const tints = ["#f4d8a8", "#f0c890", "#f8e4c0", "#e8b880", "#f4dcb4"];
  for (const side of [-1, 1]) for (let k = 0; k < 7; k++) {
    const len = 5.2 + rnd() * 1.6, z0 = Z - 4 + k * 6.6, zc = z0 + len / 2, y0 = marketY(zc) - 0.3, h = 4.2 + rnd() * 2.6, d = 6, x = X + side * (MARKET.w / 2 + d / 2);
    const wm = (wallM[k % 2] as THREE.MeshStandardMaterial).clone(); wm.color.set(tints[(k + (side > 0 ? 2 : 0)) % tints.length]);
    const house = new THREE.Mesh(new THREE.BoxGeometry(d, h, len), wm); house.position.set(x, y0 + h / 2, zc); house.castShadow = house.receiveShadow = true; g.add(house);
    // a dark doorway and a small window with a wooden shutter on the street face
    const fx = X + side * (MARKET.w / 2 + 0.01);
    const door = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 2.1), flatMat("#2a1a12", 1)); door.position.set(fx, y0 + 0.3 + 1.05, zc - len * 0.25); door.rotation.y = -side * Math.PI / 2; g.add(door);
    const win = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 0.8), flatMat("#2a1a12", 1)); win.position.set(fx, y0 + h - 1.2, zc + len * 0.2); win.rotation.y = -side * Math.PI / 2; g.add(win);
    box(g, 0.08, 0.8, 0.36, wood, fx - side * 0.0, y0 + h - 1.6, zc + len * 0.2 + 0.55);
    // the tiled roof: a shallow pitch falling to the street, with an overhang
    const roof = new THREE.Mesh(new THREE.BoxGeometry(d + 1.2, 0.14, len + 0.2), roofM); roof.position.set(x - side * 0.4, y0 + h + 0.45, zc); roof.rotation.z = side * 0.22; roof.castShadow = roof.receiveShadow = true; g.add(roof);
    // the stall: a shelf of three steps against the wall, the merchant's spot, a counter, a linen awning on poles (street w 7.5 m)
    const sy = marketY(zc), ry = -side * Math.PI / 2, wx = (d: number) => X + side * (MARKET.w / 2 - d);
    box(g, 0.7, 0.82, len * 0.62, wood, wx(1.45), sy, zc + 0.4);
    for (let s = 0; s < 3; s++) { box(g, 0.45, 0.05, len * 0.8, wood, wx(0.25), sy + 0.45 + s * 0.8, zc + 0.3);
      shelves.push({ x: wx(0.25), y: sy + 0.5 + s * 0.8, z: zc + 0.3, ry, w: len * 0.8 }); }
    for (const dz of [-len * 0.4, len * 0.4]) box(g, 0.06, 2.1, 0.06, wood, wx(0.05), sy, zc + 0.3 + dz);
    const aw = new THREE.Mesh(new THREE.PlaneGeometry(2.1, len * 0.9, 1, 6), lin); aw.rotation.order = "ZXY"; aw.rotation.set(-Math.PI / 2, 0, side * 0.2); aw.position.set(wx(1.0), sy + 2.75, zc + 0.3); aw.castShadow = true; aw.receiveShadow = true; (aw.material as THREE.MeshStandardMaterial).side = THREE.DoubleSide; g.add(aw);
    for (const dz of [-len * 0.42, len * 0.42]) cyl(g, 0.045, 0.05, 2.62, wood, wx(1.95), sy, zc + 0.3 + dz, 6);
    // the stall's sign (JARS; the scene swaps in SOLD OUT)
    const sg = sign("JARS", 1.4, 0.5); sg.position.set(wx(1.0), sy + 2.3, zc - len * 0.3); sg.rotation.y = Math.PI; g.add(sg); signs.push(sg);
  }
  // the end of the lane: steps up to a small temple front in pale stone, a hill with pines behind
  const tm = M.ashlar(); { const zt = Z + MARKET.len + 2, yt = marketY(zt); box(g, 9, 0.5, 4, tm, X, yt - 0.2, zt); for (let i = 0; i < 4; i++) cyl(g, 0.3, 0.34, 4.2, tm, X - 3 + i * 2, yt + 0.3, zt, 14);
    const ped = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 5.2, 1.4, 3, 1), tm); ped.rotation.set(Math.PI / 2, 0, Math.PI / 2); ped.scale.set(1, 0.3, 1); ped.position.set(X, yt + 5.2, zt); g.add(ped); box(g, 9.4, 0.5, 1.2, tm, X, yt + 4.5, zt); }
  for (let i = 0; i < 14; i++) { const t = pine(0.9 + rnd() * 0.4); const x = X + (rnd() - 0.5) * 50, z = Z + MARKET.len + 10 + rnd() * 30; t.position.set(x, marketY(z) + 2, z); g.add(t); }
  return { root: g, shelves, signs };
}

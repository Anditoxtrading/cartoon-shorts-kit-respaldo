// La lluvia que nadie le pagó · THE VALLEY TOWN: whitewashed adobe houses with red tile roofs and deep windows, wooden
// false-front stores (HARDWARE, BANK), eucalyptus, telegraph poles, washing lines, and the wooden trestle bridge over the river.
import * as THREE from "three";
import { real, timber, projectUV } from "../../kit/real_materials";
import { mergeVertices } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { groundY, riverX, BRIDGE, TOWN, fbm } from "./layout";
import { sign } from "./carteles";

const rand = (() => { let s = 77; return () => ((s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296); })();
const beam = (m: THREE.Material, a: THREE.Vector3, b: THREE.Vector3, w: number, d = w) => {
  const len = a.distanceTo(b), o = new THREE.Mesh(timber(w, len, d), m); o.position.copy(a).add(b).multiplyScalar(0.5);
  o.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.clone().sub(a).normalize()); o.castShadow = o.receiveShadow = true; return o; };
const box = (p: THREE.Object3D, m: THREE.Material, w: number, h: number, d: number, x: number, y: number, z: number) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; p.add(o); return o; };

/** a gable roof of barrel tiles over a w x d plan, ridge along x */
const roof = (w: number, d: number, pitch: number, m: THREE.Material) => {
  const g = new THREE.Group(), h = (d / 2) * pitch, len = Math.hypot(d / 2 + 0.35, h);
  for (const s of [-1, 1]) { const r = new THREE.Mesh(new THREE.BoxGeometry(w + 0.7, 0.14, len), m); r.position.set(0, h / 2, (s * (d / 2 + 0.35)) / 2); r.rotation.x = s * Math.atan2(h, d / 2 + 0.35); r.castShadow = r.receiveShadow = true; g.add(r); }
  const ridge = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, w + 0.75, 8), m); ridge.rotation.z = Math.PI / 2; ridge.position.y = h + 0.06; g.add(ridge);
  return { g, h };
};

export type House = { g: THREE.Group; roofY: number; w: number; d: number; flat: boolean; eave: number };
const adobe = (w: number, d: number, h: number, tint: string): House => {
  const g = new THREE.Group(), wall = real("plaster", { metres: 2.2, stain: 0.55, tint }), trim = real("wood", { metres: 1, stain: 0.3 });
  box(g, wall, w, h, d, 0, h / 2, 0);
  const glass = new THREE.MeshStandardMaterial({ color: "#2b3a48", roughness: 0.12, metalness: 0.3 }), shut = real("plank", { metres: 1, tint: ["#3f7a8c", "#6a8c3f", "#8c4a3f"][Math.floor(rand() * 3)] });
  // deep windows: a dark recess, a lintel beam that sticks out, shutters
  for (const s of [-1, 1]) for (let i = 0; i < Math.max(1, Math.floor(w / 3)); i++) {
    const x = -w / 2 + (i + 0.5) * (w / Math.max(1, Math.floor(w / 3)));
    if (s > 0 && i === 0 && w > 4) { box(g, real("plank", { metres: 1.2, tint: "#6b4a32" }), 1.0, 1.9, 0.12, x, 0.95, d / 2 + 0.02); box(g, trim, 1.4, 0.18, 0.3, x, 2.0, d / 2 + 0.08); continue; }
    box(g, glass, 0.8, 1.0, 0.1, x, 1.55, s * (d / 2 - 0.12));
    box(g, trim, 1.2, 0.16, 0.34, x, 2.15, s * (d / 2 + 0.05));
    for (const k of [-1, 1]) { const sh = box(g, shut, 0.42, 1.0, 0.05, x + k * 0.66, 1.55, s * (d / 2 + 0.04)); sh.rotation.y = k * s * 0.25; }
  }
  const r = roof(w, d, 0.42, real("tile", { metres: 1.6, stain: 0.35 })); r.g.position.y = h; g.add(r.g);
  // rafter tails (vigas) along the eaves
  for (let x = -w / 2 + 0.4; x < w / 2; x += 0.8) for (const s of [-1, 1]) box(g, trim, 0.12, 0.12, 0.55, x, h - 0.12, s * (d / 2 + 0.2));
  return { g, roofY: h + r.h, w, d, flat: false, eave: h };
};
const store = (w: number, d: number, h: number, name: string, tint: string): House => {
  const g = new THREE.Group(), sid = real("siding", { metres: 1.6, stain: 0.4, tint }), trim = real("wood", { metres: 1, stain: 0.3 });
  box(g, sid, w, h, d, 0, h / 2, 0);
  box(g, sid, w + 0.2, 1.6, 0.18, 0, h + 0.7, d / 2 + 0.05); // false front
  box(g, trim, w + 0.4, 0.16, 0.3, 0, h + 1.55, d / 2 + 0.1);
  const glass = new THREE.MeshStandardMaterial({ color: "#2b3a48", roughness: 0.1, metalness: 0.35 });
  box(g, glass, w * 0.32, 1.5, 0.08, -w * 0.25, 1.3, d / 2 + 0.03); box(g, glass, w * 0.32, 1.5, 0.08, w * 0.25, 1.3, d / 2 + 0.03);
  box(g, real("plank", { metres: 1.2, tint: "#5a3a26" }), 1.0, 2.0, 0.1, 0, 1.0, d / 2 + 0.03);
  // porch roof on posts
  box(g, real("plank", { metres: 1.2 }), w + 0.3, 0.1, 1.8, 0, 2.75, d / 2 + 0.9).rotation.x = 0.1;
  for (const x of [-w / 2, 0, w / 2]) g.add(beam(trim, new THREE.Vector3(x, 0, d / 2 + 1.7), new THREE.Vector3(x, 2.7, d / 2 + 1.7), 0.12));
  box(g, real("plank", { metres: 1.2 }), w + 0.3, 0.12, 1.9, 0, 0.06, d / 2 + 0.95);
  const s = sign([name], w * 0.82, 0.8, "#f1e4c4", "#2d2219"); s.position.set(0, h + 0.75, d / 2 + 0.16); g.add(s);
  const flat = new THREE.Mesh(new THREE.BoxGeometry(w + 0.1, 0.12, d + 0.1), real("plank", { metres: 1.2, tint: "#8a8070" })); flat.position.y = h + 0.06; g.add(flat);
  return { g, roofY: h + 0.12, w, d, flat: true, eave: h + 0.12 };
};

/** a blue-gum eucalyptus: a tall pale trunk that forks, a loose grey-green crown in a few separate clumps (no star-shaped frond shadows) */
/** leaves: grey-green speckle, so a crown reads as foliage and not as a faceted ball */
let crownT: THREE.CanvasTexture | null = null;
const crownTex = () => { if (crownT) return crownT; const c = document.createElement("canvas"); c.width = c.height = 256; const x = c.getContext("2d")!; x.fillStyle = "#8a8f7c"; x.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 3200; i++) { const v = 90 + Math.floor(150 * rand()); x.fillStyle = `rgb(${v},${Math.min(255, v + 12)},${v - 10})`; x.beginPath(); x.ellipse(rand() * 256, rand() * 256, 1.5 + 3 * rand(), 0.8 + 1.5 * rand(), rand() * 3, 0, 7); x.fill(); }
  crownT = new THREE.CanvasTexture(c); crownT.wrapS = crownT.wrapT = THREE.RepeatWrapping; crownT.colorSpace = THREE.SRGBColorSpace; return crownT; };
const eucalyptus = (h: number) => {
  const g = new THREE.Group(), bark = real("wood", { metres: 0.8, own: true, tint: "#d8cfbf" });
  const leaf = new THREE.MeshStandardMaterial({ color: "#8a9878", roughness: 0.95, map: crownTex() });
  const blob = mergeVertices(new THREE.IcosahedronGeometry(1, 3).deleteAttribute("normal").deleteAttribute("uv")); { const p = blob.attributes.position as THREE.BufferAttribute; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = 0.75 + 0.5 * Math.abs(Math.sin(x * 4.1 + z * 3.3) * Math.cos(y * 3.7 + x)); p.setXYZ(i, x * k, y * k * 0.8, z * k); } blob.computeVertexNormals(); { const p = blob.attributes.position as THREE.BufferAttribute, uv: number[] = []; for (let i = 0; i < p.count; i++) uv.push(Math.atan2(p.getX(i), p.getZ(i)) * 1.2, p.getY(i) * 1.6); blob.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); } }
  const top = new THREE.Vector3(0.2, h * 0.55, 0.1); g.add(beam(bark, new THREE.Vector3(0, 0, 0), top, 0.32));
  for (let k = 0; k < 3; k++) { const a = k * 2.1 + 0.4, end = top.clone().add(new THREE.Vector3(Math.cos(a) * h * 0.14, h * (0.3 + 0.08 * k), Math.sin(a) * h * 0.14)); g.add(beam(bark, top, end, 0.16));
    for (let m = 0; m < 3; m++) { const b = new THREE.Mesh(blob, leaf), s = h * (0.09 + 0.03 * m); b.position.copy(end).add(new THREE.Vector3(Math.cos(a + m * 2) * s * 0.9, (m - 1) * s * 0.7, Math.sin(a + m * 2) * s * 0.9)); b.scale.set(s, s * 1.15, s); b.castShadow = true; g.add(b); } }
  return g;
};

export const town = () => {
  const root = new THREE.Group(); root.name = "town";
  const houses: (House & { x: number; z: number })[] = [];
  // two rows along a dirt street on each bank, facing the river
  let k = 0;
  for (const side of [-1, 1]) for (let z = TOWN.z0; z < TOWN.z1; z += 9 + rand() * 4) {
    const rx = riverX(z), x = rx + side * (17 + rand() * 6), isStore = k % 3 === 1, w = isStore ? 6 + rand() * 2 : 5 + rand() * 3, d = 5 + rand() * 2, h = isStore ? 3.6 : 3 + rand() * 0.5;
    const names = ["HARDWARE", "BANK", "FEED & SEED", "HOTEL", "DRY GOODS", "BARBER"];
    const tints = ["#f6efe2", "#f3e6cf", "#efe2d4", "#f7f0e4", "#f2d8be", "#e9eef0"];
    const H = isStore ? store(w, d, h, names[Math.floor(k / 3) % names.length], ["#d8b58a", "#b8c4c9", "#c9a782"][k % 3]) : adobe(w, d, h, tints[k % tints.length]);
    const y = Math.min(groundY(x - w / 2, z), groundY(x + w / 2, z), groundY(x, z - d / 2), groundY(x, z + d / 2)) - 0.15;
    H.g.position.set(x, y, z); H.g.rotation.y = side > 0 ? -Math.PI / 2 : Math.PI / 2; // front (+z local) faces the river
    // a plinth so no corner floats on the slope
    const pl = new THREE.Mesh(new THREE.BoxGeometry(w + 0.3, 1.2, d + 0.3), real("rock", { metres: 1.5, stain: 0.5 })); pl.position.set(x, y - 0.5, z); pl.rotation.y = H.g.rotation.y; pl.receiveShadow = true; root.add(pl);
    root.add(H.g); houses.push({ ...H, x, z }); k++;
  }
  // eucalyptus and telegraph poles along the streets
  for (let i = 0; i < 12; i++) { const side = i % 2 ? 1 : -1, z = TOWN.z0 + 4 + i * 5.6, x = riverX(z) + side * (12 + 2 * rand()); const p = eucalyptus(11 + 5 * rand()); if (i === 3) continue; /* that one stood between the lens and the roofs of the flood */ p.position.set(x, groundY(x, z) - 0.1, z); p.rotation.y = rand() * 6; root.add(p); }
  const wood = real("wood", { metres: 1.4, own: true, tint: "#7a6650" }), wire = new THREE.MeshBasicMaterial({ color: "#2a2420" });
  let prev: THREE.Vector3 | null = null;
  for (let z = 20; z < TOWN.z1 + 20; z += 14) { const x = riverX(z) + 26, y = groundY(x, z); const top = new THREE.Vector3(x, y + 6.2, z); root.add(beam(wood, new THREE.Vector3(x, y - 0.4, z), top, 0.18)); root.add(beam(wood, top.clone().add(new THREE.Vector3(-0.7, -0.3, 0)), top.clone().add(new THREE.Vector3(0.7, -0.3, 0)), 0.1));
    if (prev) for (const dx of [-0.55, 0.55]) { const a = prev.clone().add(new THREE.Vector3(dx, -0.2, 0)), b = top.clone().add(new THREE.Vector3(dx, -0.2, 0)), c = new THREE.QuadraticBezierCurve3(a, a.clone().lerp(b, 0.5).add(new THREE.Vector3(0, -0.7, 0)), b); const t = new THREE.Mesh(new THREE.TubeGeometry(c, 10, 0.015, 4), wire); root.add(t); }
    prev = top; }
  projectUV(root);
  return { root, houses };
};

/** the wooden trestle bridge: bents every 3 m, stringers, deck and rail; it is one group so the flood can carry it away */
export const bridge = () => {
  const g = new THREE.Group(); g.name = "bridge";
  const z = BRIDGE.z, x0 = riverX(z), wood = real("wood", { metres: 1.4, own: true, stain: 0.45 }), plank = real("plank", { metres: 1.2, stain: 0.4 });
  const deckY = Math.max(groundY(x0 - BRIDGE.len / 2, z), groundY(x0 + BRIDGE.len / 2, z)) + 0.15;
  g.position.set(x0, deckY, z);
  for (let x = -BRIDGE.len / 2; x <= BRIDGE.len / 2 + 0.01; x += 3) {
    const gy = groundY(x0 + x, z) - deckY - 0.4;
    for (const s of [-1, 1]) g.add(beam(wood, new THREE.Vector3(x + s * 0.0, gy, s * (BRIDGE.w / 2 - 0.2)), new THREE.Vector3(x, -0.15, s * (BRIDGE.w / 2 - 0.35)), 0.18));
    g.add(beam(wood, new THREE.Vector3(x, -0.2, -BRIDGE.w / 2), new THREE.Vector3(x, -0.2, BRIDGE.w / 2), 0.16));
    if (gy < -1.2) { g.add(beam(wood, new THREE.Vector3(x, gy + 0.2, -BRIDGE.w / 2 + 0.2), new THREE.Vector3(x, -0.3, BRIDGE.w / 2 - 0.3), 0.08)); g.add(beam(wood, new THREE.Vector3(x, gy + 0.2, BRIDGE.w / 2 - 0.2), new THREE.Vector3(x, -0.3, -BRIDGE.w / 2 + 0.3), 0.08)); }
  }
  for (const s of [-1, 0.33, -0.33, 1]) g.add(beam(wood, new THREE.Vector3(-BRIDGE.len / 2 - 0.5, -0.3, s * (BRIDGE.w / 2 - 0.3)), new THREE.Vector3(BRIDGE.len / 2 + 0.5, -0.3, s * (BRIDGE.w / 2 - 0.3)), 0.16, 0.24));
  for (let x = -BRIDGE.len / 2 - 0.5; x < BRIDGE.len / 2 + 0.5; x += 0.36) { const p = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.06, BRIDGE.w), plank); p.position.set(x + 0.18, -0.15 + 0.01 * Math.sin(x * 7), 0); p.castShadow = p.receiveShadow = true; g.add(p); }
  for (const s of [-1, 1]) { for (let x = -BRIDGE.len / 2; x <= BRIDGE.len / 2 + 0.01; x += 1.5) g.add(beam(wood, new THREE.Vector3(x, -0.12, s * BRIDGE.w / 2), new THREE.Vector3(x, 0.95, s * BRIDGE.w / 2), 0.09));
    g.add(beam(wood, new THREE.Vector3(-BRIDGE.len / 2, 0.95, s * BRIDGE.w / 2), new THREE.Vector3(BRIDGE.len / 2, 0.95, s * BRIDGE.w / 2), 0.1, 0.07)); }
  const s = sign(["BRIDGE"], 1.6, 0.5, "#f2e6c8", "#2d2219"); s.position.set(-BRIDGE.len / 2 + 0.3, 1.35, BRIDGE.w / 2 + 0.05); g.add(s);
  return { g, deckY };
};

export { fbm };

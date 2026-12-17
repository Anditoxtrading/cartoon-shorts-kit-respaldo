// Cometa de fuego · HEADWEAR (helpers from carta_canta/sombreros.ts): Silla, 647.
// corona: the Silla gold crown: a band with three tree-shaped uprights in front and two antler-shaped ones at the sides, gold spangles
//   and green jade commas hanging from them, two long pendants at the temples (at the SIDES, never in front of the face);
// casco: the general's iron helmet of vertical strips, a tube with a red plume, a lamellar neck guard at the back, open in front;
// gorro: the guards' leather cap; mono: a topknot with a band (the rebel chief, the court lady); cinta: a cloth headband.
// Units D, origin = centre of the head, +y up the head axis, +z towards the lens.
import * as THREE from "three";
import { solvePose, type Pose3, type V3 } from "../../kit/character/skeleton";
import { inkOutline } from "../../kit/ink";
const BIAS = 0.42;
const flat = (c: string, r = 0.75, metal = 0) => new THREE.MeshStandardMaterial({ color: c, roughness: r, metalness: metal });
const lathe = (p: [number, number][], m: THREE.Material, seg = 40) => new THREE.Mesh(new THREE.LatheGeometry(p.map(([r, y]) => new THREE.Vector2(r, y)), seg), m);
export type HatKind = "corona" | "casco" | "gorro" | "mono" | "cinta";

const GOLD = () => flat("#e8b838", 0.3, 0.85);
/** a gold spangle (a little disc on a wire) or a jade comma hanging at p */
const dangle = (g: THREE.Group, p: THREE.Vector3, jade: boolean) => {
  if (jade) { const t = new THREE.Mesh(new THREE.TorusGeometry(0.045, 0.028, 6, 10, Math.PI * 1.3), flat("#2f9a6a", 0.35)); t.position.copy(p).add(new THREE.Vector3(0, -0.07, 0.01)); t.rotation.z = 2.0; g.add(t);
    const h = new THREE.Mesh(new THREE.SphereGeometry(0.034, 8, 6), flat("#2f9a6a", 0.35)); h.position.copy(p).add(new THREE.Vector3(0.03, -0.035, 0.01)); g.add(h); }
  else { const d = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.008, 10), GOLD()); d.rotation.x = Math.PI / 2; d.position.copy(p).add(new THREE.Vector3(0, -0.05, 0.015)); g.add(d); } };
const corona = (c: string, b: string) => { const g = new THREE.Group(), Gd = flat(c, 0.3, 0.85); void b;
  const band = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.62, 0.2, 40, 1, true), Gd); band.material.side = THREE.DoubleSide; band.position.y = 0.3; g.add(band);
  for (let k = 0; k < 24; k++) { const a = (k / 24) * Math.PI * 2, tri = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.1, 3), Gd); tri.position.set(Math.sin(a) * 0.61, 0.44, Math.cos(a) * 0.61); g.add(tri); }
  // a tree upright: a flat stem with three tiers of short branches turned up (the "出" shape)
  const tree = (a: number, h: number) => { const t = new THREE.Group(); t.position.set(Math.sin(a) * 0.6, 0.38, Math.cos(a) * 0.6); t.rotation.y = a; g.add(t);
    const st = new THREE.Mesh(new THREE.BoxGeometry(0.09, h, 0.02), Gd); st.position.y = h / 2; t.add(st);
    for (let k = 0; k < 3; k++) for (const s of [-1, 1]) { const y = h * (0.3 + k * 0.25), br = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.06, 0.02), Gd); br.position.set(s * 0.09, y, 0); t.add(br);
      const up = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.16, 0.02), Gd); up.position.set(s * 0.16, y + 0.07, 0); t.add(up); dangle(t as unknown as THREE.Group, new THREE.Vector3(s * 0.16, y - 0.02, 0.02), k === 1); }
    const top = new THREE.Mesh(new THREE.SphereGeometry(0.07, 10, 8), Gd); top.scale.set(1, 1.3, 0.4); top.position.y = h + 0.04; t.add(top); };
  tree(0, 0.85); tree(0.95, 0.78); tree(-0.95, 0.78);
  // antler uprights at the sides, a little behind
  for (const s of [-1, 1]) { const t = new THREE.Group(); t.position.set(s * 0.58, 0.38, -0.18); t.rotation.y = s * 1.75; g.add(t);
    const st = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.7, 0.02), Gd); st.position.y = 0.35; st.rotation.z = s * 0.15; t.add(st);
    for (let k = 0; k < 3; k++) { const br = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.22, 0.02), Gd); br.position.set(-s * 0.08, 0.25 + k * 0.17, 0); br.rotation.z = -s * 0.7; t.add(br); } }
  // spangles and commas along the band
  for (let k = 0; k < 14; k++) { const a = (k / 14) * Math.PI * 2; if (Math.cos(a) > 0.85) continue; dangle(g, new THREE.Vector3(Math.sin(a) * 0.64, 0.24, Math.cos(a) * 0.64), k % 3 === 0); }
  // the long temple pendants: chains of gold rings and a jade comma, hanging at the sides of the face
  for (const s of [-1, 1]) { for (let k = 0; k < 5; k++) { const r = new THREE.Mesh(new THREE.TorusGeometry(0.035, 0.012, 5, 10), Gd); r.position.set(s * 0.66, 0.18 - k * 0.12, 0.1); r.rotation.y = Math.PI / 2; g.add(r); }
    dangle(g, new THREE.Vector3(s * 0.66, -0.42, 0.12), true); }
  g.position.y = 0.04; g.rotation.x = -0.06; return g; };
/** the general's helmet: a dome of vertical iron strips with rivets, a brow band, a plume tube with a red tuft, a lamellar neck guard
 *  round the back (open over the face) */
const part = (p: [number, number][], m: THREE.Material, open = 1.2) => new THREE.Mesh(new THREE.LatheGeometry(p.map(([r, y]) => new THREE.Vector2(r, y)), 40, open, Math.PI * 2 - 2 * open), m);
const casco = (c: string, b: string) => { const g = new THREE.Group(), I = flat(c, 0.42, 0.6), R = flat(b, 0.9); I.side = THREE.DoubleSide;
  g.add(lathe([[0.001, 0.86], [0.26, 0.82], [0.48, 0.66], [0.6, 0.44], [0.63, 0.24]], I, 16));
  g.add(lathe([[0.63, 0.2], [0.66, 0.2], [0.66, 0.32], [0.63, 0.32]], flat("#c8a040", 0.4, 0.7)));
  for (let k = 0; k < 16; k++) { const a = (k / 16) * Math.PI * 2, rv = new THREE.Mesh(new THREE.SphereGeometry(0.022, 6, 4), flat("#c8a040", 0.4, 0.7)); rv.position.set(Math.sin(a) * 0.665, 0.26, Math.cos(a) * 0.665); g.add(rv); }
  const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.07, 0.28, 10), flat("#c8a040", 0.4, 0.7)); tube.position.y = 0.98; g.add(tube);
  for (let k = 0; k < 7; k++) { const tf = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.55, 5), R); tf.position.set(0, 1.25, -0.08); tf.rotation.set(-0.5 - k * 0.12, (k - 3) * 0.25, 0); tf.translateY(0.12); g.add(tf); }
  const guard = part([[0.64, 0.2], [0.7, -0.1], [0.78, -0.5]], I, 1.25); g.add(guard);
  for (let k = 0; k < 3; k++) g.add(part([[0.67 + k * 0.035, 0.06 - k * 0.18], [0.69 + k * 0.035, 0.06 - k * 0.18], [0.69 + k * 0.035, 0.0 - k * 0.18]], flat("#c8a040", 0.4, 0.7), 1.25));
  g.position.y = 0.08; g.rotation.x = -0.08; return g; };
/** the guards' cap: a rounded leather cap with a turned brim band, a small knob */
const gorro = (c: string, b: string) => { const g = new THREE.Group(), M = flat(c, 0.85);
  g.add(lathe([[0.001, 0.72], [0.3, 0.7], [0.52, 0.56], [0.61, 0.36], [0.62, 0.24]], M));
  g.add(lathe([[0.61, 0.2], [0.68, 0.22], [0.68, 0.34], [0.61, 0.34]], flat(b, 0.7)));
  const k = new THREE.Mesh(new THREE.SphereGeometry(0.08, 8, 6), flat(b, 0.7)); k.position.y = 0.74; g.add(k);
  g.position.y = 0.08; g.rotation.x = -0.1; return g; };
/** a topknot on the crown with a band round its base */
const mono = (c: string, b: string) => { const g = new THREE.Group();
  const knot = new THREE.Mesh(new THREE.SphereGeometry(0.2, 12, 10), flat(c, 0.6)); knot.scale.set(1, 1.15, 1); knot.position.y = 0.72; g.add(knot);
  const bd = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.22, 0.09, 16), flat(b, 0.6)); bd.position.y = 0.58; g.add(bd);
  const pin = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.6, 6), flat("#d8c8a0", 0.5)); pin.rotation.z = Math.PI / 2; pin.position.y = 0.74; g.add(pin);
  const ring = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.61, 0.1, 36, 1, true), flat(b, 0.8)); ring.material.side = THREE.DoubleSide; ring.position.y = 0.3; g.add(ring);
  g.position.y = 0.06; g.rotation.x = -0.1; return g; };
/** a cloth headband tied at the back, two short ends */
const cinta = (c: string, b: string) => { const g = new THREE.Group(), A = flat(c, 0.9);
  const ring = new THREE.Mesh(new THREE.CylinderGeometry(0.59, 0.6, 0.14, 36, 1, true), A); ring.material.side = THREE.DoubleSide; ring.position.y = 0.3; g.add(ring);
  for (const s of [-1, 1]) { const e = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.34, 0.03), flat(b, 0.9)); e.position.set(s * 0.1, 0.12, -0.6); e.rotation.z = s * 0.3; g.add(e); }
  g.position.y = 0.06; g.rotation.x = -0.1; return g; };
const place = (pose: Pose3, cam: V3) => { const c = new THREE.Vector3(...cam), h0 = solvePose(pose, new THREE.Vector3(0, 0, 1)).head, jt = solvePose(pose, c.clone().sub(h0).normalize()); return { jt, dist: c.distanceTo(jt.head), dir: c.clone().sub(jt.head).normalize() }; };
const protos = new Map<string, THREE.Group>();
const MAKE = { corona, casco, gorro, mono, cinta };
export const headwear = (kind: HatKind, pose: Pose3, cam: V3, o: { color?: string; band?: string; up?: number; tilt?: number } = {}) => {
  const { jt, dist, dir } = place(pose, cam), key = `${kind}|${o.color}|${o.band}`; let hat = protos.get(key);
  if (!hat) { hat = new THREE.Group(); hat.add(MAKE[kind](o.color ?? "#16141a", o.band ?? "#14100e")); hat.traverse((q) => { const m = q as THREE.Mesh; if (m.isMesh) m.castShadow = true; }); protos.set(key, hat); }
  const g = hat.clone(), out = new THREE.Group(); out.add(g); inkOutline(out, { width: 0.016, min: 1.8, max: 6 }); g.position.set(0, o.up ?? 0, 0); g.rotation.z = o.tilt ?? 0;
  out.position.copy(jt.head).addScaledVector(dir, BIAS); out.scale.setScalar(1 - BIAS / dist);
  out.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), jt.headAxis).multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), Math.atan2(dir.x, dir.z)));
  return out; };
/** R13: how many hat vertices sit in front of the face (towards the lens, +z) at face height: a hat must never cover the flat face */
export const faceCover = (kind: HatKind) => { const g = MAKE[kind]("#888888", "#444444"); g.updateMatrixWorld(true); let n = 0; const v = new THREE.Vector3();
  g.traverse((o) => { const m = o as THREE.Mesh; if (!m.isMesh) return; const pos = m.geometry.getAttribute("position");
    for (let i = 0; i < pos.count; i++) { v.fromBufferAttribute(pos, i).applyMatrix4(m.matrixWorld); if (v.z > 0.25 && v.y > -0.55 && v.y < 0.1 && Math.abs(v.x) < 0.4) n++; } });
  return n; };

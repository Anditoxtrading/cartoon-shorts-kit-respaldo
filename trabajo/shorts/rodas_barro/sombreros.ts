// La torre del barro · HEADWEAR (placing as carpintero_florencia/sombreros.ts): Rhodes about 305 BC.
// laurel: a wreath of leaves (magistrate, priests); cone: the foreigner's tall rounded cap; helmet: the enemy's bronze helmet with a
// short brim and a crest; diadem: the king's white band with hanging ends; veil: a woman's mantle drawn over the head; petasos: a
// wide straw sun hat. Units D, origin = centre of the head, +y up the head axis.
import * as THREE from "three";
import { solvePose, type Pose3, type V3 } from "../../kit/character/skeleton";
import { inkOutline } from "../../kit/ink";
const BIAS = 0.42;
const flat = (c: string, r = 0.75, metal = 0) => new THREE.MeshStandardMaterial({ color: c, roughness: r, metalness: metal });
const lathe = (p: [number, number][], m: THREE.Material) => new THREE.Mesh(new THREE.LatheGeometry(p.map(([r, y]) => new THREE.Vector2(r, y)), 40), m);
export type HatKind = "laurel" | "cone" | "helmet" | "diadem" | "veil" | "petasos";
/** a ring of little leaves round the crown */
const laurel = (c: string, b: string) => { const g = new THREE.Group(), A = flat(c, 0.8), B = flat(b, 0.8);
  for (let i = 0; i < 22; i++) { const a = (i / 22) * Math.PI * 2, l = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 6), i % 2 ? A : B); l.scale.set(1.5, 0.55, 0.7);
    l.position.set(Math.sin(a) * 0.56, 0.3 + 0.03 * Math.sin(i * 1.7), Math.cos(a) * 0.56); l.rotation.y = a; l.rotation.z = (i % 2 ? 1 : -1) * 0.5; g.add(l); }
  g.position.y = 0.08; g.rotation.x = -0.1; return g; };
/** tall rounded cap with a turned band (the foreigner from Aradus) */
const cone = (c: string, b: string) => { const g = new THREE.Group();
  g.add(lathe([[0.001, 1.28], [0.12, 1.25], [0.3, 1.05], [0.46, 0.7], [0.56, 0.36], [0.57, 0.22]], flat(c, 0.7)));
  g.add(lathe([[0.56, 0.12], [0.63, 0.14], [0.64, 0.32], [0.57, 0.34]], flat(b, 0.5, 0.4)));
  g.position.y = 0.12; g.rotation.x = -0.12; return g; };
/** bronze helmet: dome, a short brim flaring at the back, a red horsehair crest */
const helmet = (c: string, b: string) => { const g = new THREE.Group(), Br = flat(c, 0.38, 0.65);
  g.add(lathe([[0.001, 0.74], [0.3, 0.71], [0.5, 0.58], [0.6, 0.36], [0.62, 0.18]], Br));
  g.add(lathe([[0.6, 0.18], [0.74, 0.12], [0.76, 0.16], [0.62, 0.26]], Br));
  const cr = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.3, 0.95), flat(b, 0.9)); cr.position.set(0, 0.86, -0.05); g.add(cr);
  const cr2 = new THREE.Mesh(new THREE.CylinderGeometry(0.48, 0.48, 0.16, 20, 1, false, 0, Math.PI), flat(b, 0.9)); cr2.rotation.z = Math.PI / 2; cr2.rotation.y = Math.PI / 2; cr2.position.set(0, 0.78, -0.05); g.add(cr2);
  g.position.y = 0.1; g.rotation.x = -0.08; return g; };
/** the king's diadem: a white band round the head, two ends hanging at the back */
const diadem = (c: string) => { const g = new THREE.Group(), W = flat(c, 0.6);
  const band = new THREE.Mesh(new THREE.CylinderGeometry(0.585, 0.6, 0.16, 32, 1, true), W); band.position.y = 0.28; (band.material as THREE.MeshStandardMaterial).side = THREE.DoubleSide; g.add(band);
  for (const s of [-1, 1]) { const e = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.5, 0.03), W); e.position.set(s * 0.12, 0.05, -0.6); e.rotation.z = s * 0.15; g.add(e); }
  g.position.y = 0.1; g.rotation.x = -0.1; return g; };
/** a mantle drawn up over the head (women) */
// the crown is closed; the drape round the sides and back is OPEN at the front (+z, towards the lens): a full hood would cover the flat face
const part = (p: [number, number][], m: THREE.Material, open = 1.15) => new THREE.Mesh(new THREE.LatheGeometry(p.map(([r, y]) => new THREE.Vector2(r, y)), 40, open, Math.PI * 2 - 2 * open), m);
const veil = (c: string, b: string) => { const g = new THREE.Group(), M = flat(c, 0.95), Bm = flat(b, 0.9); M.side = THREE.DoubleSide; Bm.side = THREE.DoubleSide;
  g.add(lathe([[0.001, 0.76], [0.36, 0.74], [0.6, 0.52], [0.66, 0.36]], M));
  g.add(part([[0.66, 0.36], [0.68, 0.16], [0.7, -0.3], [0.74, -0.62]], M));
  g.add(part([[0.7, -0.62], [0.77, -0.6], [0.77, -0.5], [0.72, -0.5]], Bm));
  g.position.y = 0.06; g.position.z = -0.12; g.rotation.x = -0.2; return g; };
/** a wide straw sun hat */
const petasos = (c: string, b: string) => { const g = new THREE.Group(), M = flat(c, 0.95);
  g.add(lathe([[0.001, 0.62], [0.3, 0.6], [0.48, 0.44], [0.52, 0.26]], M));
  g.add(lathe([[0.52, 0.24], [1.08, 0.12], [1.12, 0.16], [0.52, 0.3]], M));
  g.add(lathe([[0.51, 0.27], [0.53, 0.27], [0.53, 0.36], [0.51, 0.36]], flat(b, 0.8)));
  g.position.y = 0.16; g.rotation.x = -0.1; return g; };
const place = (pose: Pose3, cam: V3) => { const c = new THREE.Vector3(...cam), h0 = solvePose(pose, new THREE.Vector3(0, 0, 1)).head, jt = solvePose(pose, c.clone().sub(h0).normalize()); return { jt, dist: c.distanceTo(jt.head), dir: c.clone().sub(jt.head).normalize() }; };
const protos = new Map<string, THREE.Group>();
const MAKE = { laurel, cone, helmet, diadem, veil, petasos };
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

// Carta canta · HEADWEAR (from rodas_barro/sombreros.ts): the coast of Peru about 1550.
// llauto: a woven band round the head with a little tassel (the clever porter); chullo: a knitted cap with ear flaps and a pompom
// (the fearful porter); sombrero: a Spanish wide-brimmed felt hat (the foreman); gorra: a soft black cap (the patron); veil and
// petasos kept from Rhodes for the Lima women and the field hands. Units D, origin = centre of the head, +y up the head axis.
import * as THREE from "three";
import { solvePose, type Pose3, type V3 } from "../../kit/character/skeleton";
import { inkOutline } from "../../kit/ink";
const BIAS = 0.42;
const flat = (c: string, r = 0.75, metal = 0) => new THREE.MeshStandardMaterial({ color: c, roughness: r, metalness: metal });
const lathe = (p: [number, number][], m: THREE.Material) => new THREE.Mesh(new THREE.LatheGeometry(p.map(([r, y]) => new THREE.Vector2(r, y)), 40), m);
export type HatKind = "laurel" | "cone" | "helmet" | "diadem" | "veil" | "petasos" | "llauto" | "chullo" | "sombrero" | "gorra";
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
/** a woven headband: a red band with a yellow-and-black zig-zag (two thin rings), a little tassel hanging on the left */
const llauto = (c: string, b: string) => { const g = new THREE.Group(), A = flat(c, 0.9), B = flat(b, 0.9);
  const ring = (y: number, h: number, r: number, m: THREE.Material) => { const k = new THREE.Mesh(new THREE.CylinderGeometry(r, r + 0.01, h, 36, 1, true), m); (k.material as THREE.MeshStandardMaterial).side = THREE.DoubleSide; k.position.y = y; g.add(k); };
  ring(0.3, 0.17, 0.585, A); ring(0.3, 0.05, 0.6, B);
  const t = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.09, 0.32, 8), B); t.position.set(-0.6, 0.1, -0.08); t.rotation.z = -0.15; g.add(t);
  g.position.y = 0.06; g.rotation.x = -0.1; return g; };
/** a knitted cap: a dome with coloured rings, ear flaps at the sides (never in front of the face) with ties, a pompom */
const chullo = (c: string, b: string) => { const g = new THREE.Group(), A = flat(c, 0.95), B = flat(b, 0.95);
  g.add(lathe([[0.001, 0.74], [0.3, 0.71], [0.52, 0.55], [0.62, 0.32], [0.63, 0.2]], A));
  g.add(lathe([[0.6, 0.42], [0.62, 0.42], [0.635, 0.3], [0.615, 0.3]], B)); g.add(lathe([[0.585, 0.5], [0.6, 0.5], [0.62, 0.45], [0.6, 0.45]], B));
  for (const s of [-1, 1]) { const f = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.5, 0.36), A); f.position.set(s * 0.6, -0.02, -0.04); f.rotation.z = s * 0.08; g.add(f);
    const tie = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.36, 5), B); tie.position.set(s * 0.6, -0.42, -0.04); g.add(tie); }
  const pom = new THREE.Mesh(new THREE.SphereGeometry(0.13, 10, 8), B); pom.position.y = 0.78; g.add(pom);
  g.position.y = 0.06; g.rotation.x = -0.1; return g; };
/** a Spanish felt hat: a round crown with a dark band, a wide brim turned up a little at the edge */
const sombrero = (c: string, b: string) => { const g = new THREE.Group(), M = flat(c, 0.92); M.side = THREE.DoubleSide;
  g.add(lathe([[0.001, 0.86], [0.34, 0.84], [0.5, 0.7], [0.54, 0.3]], M));
  g.add(lathe([[0.54, 0.28], [1.0, 0.24], [1.18, 0.3], [1.2, 0.34], [1.0, 0.3], [0.54, 0.34]], M));
  g.add(lathe([[0.535, 0.32], [0.555, 0.32], [0.555, 0.44], [0.535, 0.44]], flat(b, 0.7)));
  g.position.y = 0.12; g.rotation.x = -0.12; return g; };
/** a soft black cap, a little flat on top, worn tilted */
const gorra = (c: string, b: string) => { const g = new THREE.Group(), M = flat(c, 0.85);
  g.add(lathe([[0.001, 0.68], [0.5, 0.66], [0.7, 0.54], [0.68, 0.4], [0.58, 0.3]], M));
  g.add(lathe([[0.58, 0.28], [0.6, 0.28], [0.6, 0.36], [0.58, 0.36]], flat(b, 0.6)));
  g.position.y = 0.12; g.rotation.x = -0.1; g.rotation.z = 0.12; return g; };
const place = (pose: Pose3, cam: V3) => { const c = new THREE.Vector3(...cam), h0 = solvePose(pose, new THREE.Vector3(0, 0, 1)).head, jt = solvePose(pose, c.clone().sub(h0).normalize()); return { jt, dist: c.distanceTo(jt.head), dir: c.clone().sub(jt.head).normalize() }; };
const protos = new Map<string, THREE.Group>();
const MAKE = { laurel, cone, helmet, diadem, veil, petasos, llauto, chullo, sombrero, gorra };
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

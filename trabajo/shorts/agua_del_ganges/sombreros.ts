// El agua del Ganges · HEADWEAR (helpers from cometa_de_fuego/sombreros.ts). Jaipur and Bombay, 1902.
// safa:  the king's Rajput turban: a full wrapped crown, wider than the head, slanting folds, a jewelled sarpech with a white plume in
//        front (ABOVE the brow, never over the face), a short tail at the back.
// pagri: the servants' smaller red turban, the same wrapped crown, flatter, no jewel.
// topi:  the water carriers' white skullcap.
// gorra: the sailors' flat white cap with a dark peak.
// copa:  a London top hat.
// Units D, origin = centre of the head, +y up the head axis, +z towards the lens. R13: nothing wraps the face; all open at the bottom.
import * as THREE from "three";
import { solvePose, type Pose3, type V3 } from "../../kit/character/skeleton";
import { inkOutline } from "../../kit/ink";
const BIAS = 0.42;
const flat = (c: string, r = 0.75, metal = 0) => new THREE.MeshStandardMaterial({ color: c, roughness: r, metalness: metal });
const lathe = (p: [number, number][], m: THREE.Material, seg = 40) => new THREE.Mesh(new THREE.LatheGeometry(p.map(([r, y]) => new THREE.Vector2(r, y)), seg), m);
export type HatKind = "safa" | "pagri" | "topi" | "gorra" | "copa" | "chef" | "flores" | "piel";

/** a wrapped turban crown: a squat dome of n slanting folds (each fold a torus slice, tilted), sitting from y0 up */
const wrap = (g: THREE.Group, c: string, b: string, R: number, H: number, n: number, y0: number) => {
  const M = flat(c, 0.85), B = flat(b, 0.8);
  g.add(lathe([[0.58, y0], [R, y0 + H * 0.25], [R * 1.02, y0 + H * 0.55], [R * 0.86, y0 + H * 0.85], [R * 0.45, y0 + H], [0.001, y0 + H * 1.02]], M));
  for (let k = 0; k < n; k++) { const t = (k + 0.5) / n, rr = R * (1.02 - 0.5 * t * t), fold = new THREE.Mesh(new THREE.TorusGeometry(rr, 0.045, 6, 40), k % 2 ? M : B);
    fold.position.y = y0 + H * (0.12 + 0.8 * t); fold.rotation.set(Math.PI / 2 + 0.22 * (k % 2 ? 1 : -1), 0, 0.12); g.add(fold); } };
const safa = (c: string, b: string) => { const g = new THREE.Group(); wrap(g, c, b, 0.78, 0.62, 5, 0.26);
  // the sarpech: a gold and ruby brooch on the front of the turban, with a white egret plume rising and bending back
  const Au = flat("#e8c050", 0.3, 0.85), ruby = flat("#c81a2a", 0.25, 0.2);
  const br = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.04, 16), Au); br.rotation.x = Math.PI / 2; br.position.set(0, 0.62, 0.78); g.add(br);
  const rb = new THREE.Mesh(new THREE.SphereGeometry(0.07, 12, 8), ruby); rb.position.set(0, 0.62, 0.81); g.add(rb);
  for (let k = 0; k < 5; k++) { const p = new THREE.Mesh(new THREE.SphereGeometry(0.035, 8, 6), flat("#f4f0e8", 0.4)); const a = (k / 5) * Math.PI * 2; p.position.set(Math.cos(a) * 0.15, 0.62 + Math.sin(a) * 0.15, 0.79); g.add(p); }
  const plume = new THREE.Group(); plume.position.set(0, 0.72, 0.74); g.add(plume);
  for (let k = 0; k < 9; k++) { const f = new THREE.Mesh(new THREE.ConeGeometry(0.035, 0.5, 5), flat("#fbfaf6", 0.6)); f.position.y = 0.2 + k * 0.05; f.rotation.set(-0.35 - k * 0.1, 0, (k - 4) * 0.05); f.translateY(k * 0.03); plume.add(f); }
  // the tail of cloth at the back
  const tail = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.7, 0.04), flat(c, 0.85)); tail.position.set(0.12, 0.05, -0.72); tail.rotation.set(0.25, 0, -0.15); g.add(tail);
  g.position.y = 0.0; g.rotation.x = -0.06; return g; };
const pagri = (c: string, b: string) => { const g = new THREE.Group(); wrap(g, c, b, 0.68, 0.42, 4, 0.26); g.rotation.x = -0.08; return g; };
const topi = (c: string, b: string) => { const g = new THREE.Group(), M = flat(c, 0.9);
  g.add(lathe([[0.001, 0.72], [0.3, 0.7], [0.5, 0.58], [0.6, 0.4], [0.61, 0.3]], M)); g.add(lathe([[0.6, 0.27], [0.63, 0.27], [0.63, 0.36], [0.6, 0.36]], flat(b, 0.9)));
  g.position.y = 0.05; g.rotation.x = -0.1; return g; };
const gorra = (c: string, b: string) => { const g = new THREE.Group(), M = flat(c, 0.7);
  g.add(lathe([[0.6, 0.3], [0.64, 0.5], [0.7, 0.62], [0.5, 0.68], [0.001, 0.7]], M)); g.add(lathe([[0.59, 0.24], [0.62, 0.24], [0.62, 0.34], [0.59, 0.34]], flat(b, 0.5)));
  const peak = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.03, 24, 1, false, -0.9, 1.8), flat(b, 0.4)); peak.position.set(0, 0.27, 0.48); peak.rotation.x = 0.25; g.add(peak);
  g.position.y = 0.04; g.rotation.x = -0.08; return g; };
const copa = (c: string, b: string) => { const g = new THREE.Group(), M = flat(c, 0.45);
  g.add(lathe([[0.62, 0.28], [0.6, 0.6], [0.6, 1.25], [0.001, 1.27]], M)); g.add(lathe([[0.63, 0.3], [0.66, 0.3], [0.66, 0.44], [0.63, 0.44]], flat(b, 0.6)));
  const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.88, 0.88, 0.035, 36), M); brim.position.y = 0.28; brim.scale.z = 0.92; g.add(brim);
  g.position.y = 0.04; g.rotation.x = -0.06; return g; };
/** the cook's tall white toque: a band and a puffed crown */
const chef = (c: string, b: string) => { const g = new THREE.Group(), M = flat(c, 0.85);
  g.add(lathe([[0.6, 0.3], [0.6, 0.62], [0.001, 0.62]], flat(b, 0.8))); g.add(lathe([[0.001, 0.6], [0.66, 0.62], [0.8, 0.85], [0.84, 1.15], [0.7, 1.35], [0.4, 1.45], [0.001, 1.46]], M));
  g.position.y = 0.04; g.rotation.x = -0.06; return g; };
/** a lady's wide straw hat heaped with flowers */
const flores = (c: string, b: string) => { const g = new THREE.Group(), M = flat(c, 0.85);
  const brim = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.15, 0.04, 36), M); brim.position.y = 0.36; g.add(brim); g.add(lathe([[0.6, 0.36], [0.58, 0.62], [0.001, 0.66]], M));
  for (let k = 0; k < 9; k++) { const a = (k / 9) * Math.PI * 2, fl = new THREE.Mesh(new THREE.SphereGeometry(0.16, 8, 6), flat(["#e83a5a", "#f8f0f0", "#f2a0b8"][k % 3], 0.8)); fl.position.set(Math.sin(a) * 0.62, 0.58 + 0.06 * (k % 2), Math.cos(a) * 0.62); g.add(fl); }
  g.add(lathe([[0.62, 0.38], [0.64, 0.38], [0.62, 0.5], [0.6, 0.5]], flat(b, 0.7))); g.position.y = 0.06; g.rotation.x = -0.14; return g; };
/** a guardsman's tall black bearskin, a gold chin chain (never over the face) */
const piel = (c: string, b: string) => { const g = new THREE.Group(), M = flat(c, 1.0);
  const geo = new THREE.LatheGeometry([[0.6, 0.25], [0.72, 0.6], [0.78, 1.2], [0.66, 1.75], [0.35, 1.98], [0.001, 2.02]].map(([r, y]) => new THREE.Vector2(r, y)), 28), p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) { const k = 1 + 0.05 * Math.sin(p.getY(i) * 23 + Math.atan2(p.getX(i), p.getZ(i)) * 7); p.setX(i, p.getX(i) * k); p.setZ(i, p.getZ(i) * k); } geo.computeVertexNormals(); g.add(new THREE.Mesh(geo, M));
  g.position.y = 0.0; g.rotation.x = -0.05; return g; };
const place = (pose: Pose3, cam: V3) => { const c = new THREE.Vector3(...cam), h0 = solvePose(pose, new THREE.Vector3(0, 0, 1)).head, jt = solvePose(pose, c.clone().sub(h0).normalize()); return { jt, dist: c.distanceTo(jt.head), dir: c.clone().sub(jt.head).normalize() }; };
const protos = new Map<string, THREE.Group>();
const MAKE = { safa, pagri, topi, gorra, copa, chef, flores, piel };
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

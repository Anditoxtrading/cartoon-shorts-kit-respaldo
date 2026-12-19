// Los elefantes de Metelo · HEADWEAR (helpers from agua_del_ganges/sombreros.ts). Sicily, about 250 BC.
// galea:  the legionary's bronze helmet: a round bowl with a top knob, a neck guard at the back, hinged cheek guards at the SIDES
//         (never in front of the face), a brow ridge.
// cresta: the general's galea with a red horsehair crest set crosswise (side to side), so it reads from the front.
// paja:   the old fisherman's straw hat with a short brim (open in front).
// pileo:  a felt cap (merchants, keepers).
// Units D, origin = centre of the head, +y up the head axis, +z towards the lens. R9: nothing wraps the face; all open at the bottom.
import * as THREE from "three";
import { solvePose, type Pose3, type V3 } from "../../kit/character/skeleton";
import { inkOutline } from "../../kit/ink";
const BIAS = 0.42;
const flat = (c: string, r = 0.75, metal = 0) => new THREE.MeshStandardMaterial({ color: c, roughness: r, metalness: metal });
const lathe = (p: [number, number][], m: THREE.Material, seg = 40) => new THREE.Mesh(new THREE.LatheGeometry(p.map(([r, y]) => new THREE.Vector2(r, y)), seg), m);
export type HatKind = "galea" | "cresta" | "paja" | "pileo";

const galea = (c: string, b: string, crest?: string) => { const g = new THREE.Group(), Br = flat(c, 0.38, 0.75), Dk = flat(b, 0.6, 0.3);
  // the bowl, sitting low on the head
  g.add(lathe([[0.64, 0.2], [0.66, 0.42], [0.6, 0.66], [0.42, 0.84], [0.001, 0.9]], Br));
  // the brow ridge across the front, above the eyebrows
  const ridge = new THREE.Mesh(new THREE.TorusGeometry(0.66, 0.035, 6, 30, Math.PI * 0.9), Br); ridge.rotation.set(Math.PI / 2, 0, Math.PI * 0.05); ridge.position.y = 0.3; g.add(ridge);
  // the knob on top
  const kn = new THREE.Mesh(new THREE.SphereGeometry(0.08, 10, 8), Br); kn.position.y = 0.94; g.add(kn);
  // the neck guard, flaring at the back
  const ng = new THREE.Mesh(new THREE.CylinderGeometry(0.66, 0.82, 0.12, 24, 1, true, Math.PI * 0.65, Math.PI * 0.7), Br); ng.position.y = 0.18; (ng.material as THREE.MeshStandardMaterial).side = THREE.DoubleSide; g.add(ng);
  // the cheek guards at the sides (|x| ≥ 0.6: they frame the face, never cover it)
  for (const s of [-1, 1]) { const cg = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.5, 0.34), Br); cg.position.set(s * 0.66, -0.05, 0.08); cg.rotation.set(0.08, 0, -s * 0.06); g.add(cg);
    const rv = new THREE.Mesh(new THREE.SphereGeometry(0.035, 8, 6), Dk); rv.position.set(s * 0.7, 0.08, 0.12); g.add(rv); }
  if (crest) { // a crosswise crest of red horsehair on a bronze holder
    const hold = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.14, 0.1), Br); hold.position.y = 0.95; g.add(hold);
    const sh = new THREE.Shape(); sh.moveTo(-0.85, 0); sh.quadraticCurveTo(-0.9, 0.42, -0.4, 0.55); sh.quadraticCurveTo(0, 0.62, 0.4, 0.55); sh.quadraticCurveTo(0.9, 0.42, 0.85, 0); sh.closePath();
    const cr = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: 0.16, bevelEnabled: true, bevelSize: 0.04, bevelThickness: 0.04, bevelSegments: 2 }), flat(crest, 0.95)); cr.position.set(0, 1.0, -0.08); g.add(cr);
    // a few darker strands drawn as thin ridges
    for (let k = 0; k < 7; k++) { const st = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.4, 0.01), flat("#8a141a", 1)); st.position.set(-0.6 + k * 0.2, 1.22, 0.13); st.rotation.z = (k - 3) * -0.12; g.add(st); } }
  g.rotation.x = -0.04; return g; };
const paja = (c: string, b: string) => { const g = new THREE.Group(), M = flat(c, 0.95);
  const brim = new THREE.Mesh(new THREE.CylinderGeometry(1.0, 1.05, 0.04, 30), M); brim.position.y = 0.34; g.add(brim);
  g.add(lathe([[0.62, 0.34], [0.6, 0.6], [0.42, 0.78], [0.001, 0.82]], M)); g.add(lathe([[0.63, 0.36], [0.65, 0.36], [0.63, 0.46], [0.61, 0.46]], flat(b, 0.8)));
  g.rotation.x = -0.12; return g; };
const pileo = (c: string, b: string) => { const g = new THREE.Group(), M = flat(c, 0.95);
  g.add(lathe([[0.62, 0.3], [0.6, 0.55], [0.45, 0.82], [0.2, 0.98], [0.001, 1.0]], M)); g.add(lathe([[0.63, 0.27], [0.66, 0.27], [0.65, 0.36], [0.62, 0.36]], flat(b, 0.9)));
  g.rotation.x = -0.1; return g; };
const MAKE: Record<HatKind, (c: string, b: string) => THREE.Group> = { galea: (c, b) => galea(c, b), cresta: (c, b) => galea(c, "#6a4a24", b), paja, pileo };
const place = (pose: Pose3, cam: V3) => { const c = new THREE.Vector3(...cam), h0 = solvePose(pose, new THREE.Vector3(0, 0, 1)).head, jt = solvePose(pose, c.clone().sub(h0).normalize()); return { jt, dist: c.distanceTo(jt.head), dir: c.clone().sub(jt.head).normalize() }; };
const protos = new Map<string, THREE.Group>();
export const headwear = (kind: HatKind, pose: Pose3, cam: V3, o: { color?: string; band?: string; up?: number; tilt?: number } = {}) => {
  const { jt, dist, dir } = place(pose, cam), key = `${kind}|${o.color}|${o.band}`; let hat = protos.get(key);
  if (!hat) { hat = new THREE.Group(); hat.add(MAKE[kind](o.color ?? "#16141a", o.band ?? "#14100e")); hat.traverse((q) => { const m = q as THREE.Mesh; if (m.isMesh) m.castShadow = true; }); protos.set(key, hat); }
  const g = hat.clone(), out = new THREE.Group(); out.add(g); inkOutline(out, { width: 0.016, min: 1.8, max: 6 }); g.position.set(0, o.up ?? 0, 0); g.rotation.z = o.tilt ?? 0;
  out.position.copy(jt.head).addScaledVector(dir, BIAS); out.scale.setScalar(1 - BIAS / dist);
  out.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), jt.headAxis).multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), Math.atan2(dir.x, dir.z)));
  return out; };
/** R9: how many hat vertices sit in front of the face (towards the lens, +z) at face height: a hat must never cover the flat face */
export const faceCover = (kind: HatKind) => { const g = MAKE[kind]("#888888", "#444444"); g.updateMatrixWorld(true); let n = 0; const v = new THREE.Vector3();
  g.traverse((o) => { const m = o as THREE.Mesh; if (!m.isMesh) return; const pos = m.geometry.getAttribute("position");
    for (let i = 0; i < pos.count; i++) { v.fromBufferAttribute(pos, i).applyMatrix4(m.matrixWorld); if (v.z > 0.25 && v.y > -0.55 && v.y < 0.1 && Math.abs(v.x) < 0.4) n++; } });
  return n; };

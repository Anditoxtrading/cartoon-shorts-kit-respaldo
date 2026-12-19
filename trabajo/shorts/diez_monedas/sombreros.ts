// Las diez monedas · HEADWEAR (helpers from elefantes_metelo/sombreros.ts). Kamakura, 13th century.
// eboshi: the judge's low black lacquered cap, set back on the head; hachimaki: a tied headband; kasa: a fisherman's straw cone;
// tenugui: a kerchief over the top of the head. Units D, origin = centre of the head. R9: nothing wraps or covers the face.
import * as THREE from "three";
import { solvePose, type Pose3, type V3 } from "../../kit/character/skeleton";
import { inkOutline } from "../../kit/ink";
const BIAS = 0.42;
const flat = (c: string, r = 0.75, metal = 0) => new THREE.MeshStandardMaterial({ color: c, roughness: r, metalness: metal, side: THREE.DoubleSide });
const lathe = (p: [number, number][], m: THREE.Material, seg = 40) => new THREE.Mesh(new THREE.LatheGeometry(p.map(([r, y]) => new THREE.Vector2(r, y)), seg), m);
export type HatKind = "eboshi" | "hachimaki" | "kasa" | "tenugui";

const eboshi = (c: string) => { const g = new THREE.Group(), M = flat(c, 0.4);
  // a tall soft black lacquered cap sitting on the crown, a little back; no brim, no band round the face
  const body = lathe([[0.27, 0], [0.29, 0.2], [0.27, 0.48], [0.19, 0.72], [0.08, 0.84], [0.001, 0.86]], M); body.scale.set(1, 1, 0.66); body.position.set(0, 0.3, -0.1); body.rotation.x = -0.18; g.add(body);
  const fold = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.025, 6, 16, Math.PI), M); fold.position.set(0, 0.82, -0.02); fold.rotation.set(-0.18, 0, 0); fold.scale.set(1, 0.6, 1); g.add(fold);
  return g; };
const hachimaki = (c: string) => { const g = new THREE.Group(), M = flat(c, 0.9);
  const band = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.63, 0.12, 40, 1, true), M); band.position.y = 0.44; g.add(band);
  for (const s of [-1, 1]) { const t = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.09, 0.04), M); t.position.set(0.74, 0.44 + s * 0.09, 0); t.rotation.z = s * 0.5; g.add(t); }
  return g; };
const kasa = (c: string, b: string) => { const g = new THREE.Group();
  g.add(lathe([[0.86, 0.52], [0.5, 0.78], [0.001, 1.06]], flat(c, 0.95), 32));
  g.add(lathe([[0.86, 0.52], [0.89, 0.5], [0.84, 0.49]], flat(b, 0.9), 32));
  g.rotation.x = 0.12; return g; };
const tenugui = (c: string) => { const g = new THREE.Group(), M = flat(c, 0.95);
  g.add(lathe([[0.62, 0.44], [0.58, 0.64], [0.4, 0.8], [0.001, 0.86]], M));
  const knot = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 8), M); knot.position.set(-0.6, 0.58, 0); g.add(knot);
  return g; };
const MAKE: Record<HatKind, (c: string, b: string) => THREE.Group> = { eboshi, hachimaki, kasa, tenugui };
const place = (pose: Pose3, cam: V3) => { const c = new THREE.Vector3(...cam), h0 = solvePose(pose, new THREE.Vector3(0, 0, 1)).head, jt = solvePose(pose, c.clone().sub(h0).normalize()); return { jt, dist: c.distanceTo(jt.head), dir: c.clone().sub(jt.head).normalize() }; };
const protos = new Map<string, THREE.Group>();
export const headwear = (kind: HatKind, pose: Pose3, cam: V3, o: { color?: string; band?: string } = {}) => {
  const { jt, dist, dir } = place(pose, cam);
  // one prototype per hat (geometry, materials and ink built once); each frame gets a clone that shares them: nothing leaks on the GPU
  const key = `${kind}|${o.color}|${o.band}`; let proto = protos.get(key);
  if (!proto) { proto = new THREE.Group(); proto.add(MAKE[kind](o.color ?? "#16141a", o.band ?? "#14100e")); proto.traverse((q) => { const m = q as THREE.Mesh; if (m.isMesh) m.castShadow = true; }); inkOutline(proto, { width: 0.016, min: 1.8, max: 6 }); protos.set(key, proto); }
  const out = proto.clone();
  out.position.copy(jt.head).addScaledVector(dir, BIAS); out.scale.setScalar(1 - BIAS / dist);
  out.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), jt.headAxis).multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), Math.atan2(dir.x, dir.z)));
  return out; };
/** R9: hat vertices in front of the flat face at face height */
export const faceCover = (kind: HatKind) => { const g = MAKE[kind]("#888888", "#444444"); g.updateMatrixWorld(true); let n = 0; const v = new THREE.Vector3();
  g.traverse((o) => { const m = o as THREE.Mesh; if (!m.isMesh) return; const pos = m.geometry.getAttribute("position");
    for (let i = 0; i < pos.count; i++) { v.fromBufferAttribute(pos, i).applyMatrix4(m.matrixWorld); if (v.z > 0.25 && v.y > -0.55 && v.y < 0.1 && Math.abs(v.x) < 0.4) n++; } });
  return n; };

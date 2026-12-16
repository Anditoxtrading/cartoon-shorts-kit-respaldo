// La lluvia que nadie le pagó · HEADWEAR (same placing as tirador_sordo/hats.ts): the rainmaker's bowler and a clerk's visor.
// Units D, origin = centre of the head, +y up the head axis. The kit pushes the head BIAS towards the camera: same here.
import * as THREE from "three";
import { solvePose, type Pose3, type V3 } from "../../kit/character/skeleton";
import { inkOutline } from "../../kit/ink";
const BIAS = 0.42;
const flat = (c: string, r = 0.6) => new THREE.MeshStandardMaterial({ color: c, roughness: r });
const lathe = (p: [number, number][], m: THREE.Material) => new THREE.Mesh(new THREE.LatheGeometry(p.map(([r, y]) => new THREE.Vector2(r, y)), 40), m);
export type HatKind = "bowler" | "visor";
/** bowler: a round crown, a short curled brim, a ribbon */
const bowler = (c: string, b: string) => { const g = new THREE.Group(), F = flat(c, 0.55);
  g.add(lathe([[0.001, 0.7], [0.2, 0.69], [0.36, 0.62], [0.46, 0.48], [0.5, 0.3], [0.5, 0.1]], F));
  const brim = new THREE.LatheGeometry([[0.48, 0.1], [0.58, 0.07], [0.64, 0.1], [0.65, 0.14], [0.6, 0.11], [0.5, 0.12]].map(([r, y]) => new THREE.Vector2(r, y)), 48), p = brim.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), r = Math.hypot(x, z); p.setY(i, p.getY(i) + (r - 0.5) * 0.6 * (x * x) / (r * r + 1e-6)); } brim.computeVertexNormals();
  g.add(new THREE.Mesh(brim, F), lathe([[0.508, 0.1], [0.505, 0.21], [0.49, 0.21]], flat(b, 0.5)));
  g.position.y = 0.2; g.rotation.set(-0.14, 0, 0.06); return g; };
const visor = (c: string, b: string) => { const g = new THREE.Group(), V = new THREE.MeshStandardMaterial({ color: c, roughness: 0.3, transparent: true, opacity: 0.85 });
  const v = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.52, 0.14, 32, 1, true, -0.9, 1.8), V); v.position.y = 0.26; g.add(v);
  const shade = new THREE.Mesh(new THREE.CylinderGeometry(0.52, 0.78, 0.04, 32, 1, false, -0.8, 1.6), V); shade.position.set(0, 0.2, 0.0); g.add(shade);
  const band = new THREE.Mesh(new THREE.TorusGeometry(0.5, 0.025, 6, 32), flat(b, 0.6)); band.rotation.x = Math.PI / 2; band.position.y = 0.32; g.add(band);
  g.position.y = 0.12; g.rotation.x = -0.1; return g; };
const place = (pose: Pose3, cam: V3) => { const c = new THREE.Vector3(...cam), h0 = solvePose(pose, new THREE.Vector3(0, 0, 1)).head, jt = solvePose(pose, c.clone().sub(h0).normalize()); return { jt, dist: c.distanceTo(jt.head), dir: c.clone().sub(jt.head).normalize() }; };
const protos = new Map<string, THREE.Group>();
/** the hat in the character's group (D units); move.up lifts it off the head (tipping it), tilt rolls it */
export const headwear = (kind: HatKind, pose: Pose3, cam: V3, o: { color?: string; band?: string; up?: number; tilt?: number } = {}) => {
  const { jt, dist, dir } = place(pose, cam), key = `${kind}|${o.color}|${o.band}`; let hat = protos.get(key);
  if (!hat) { const c = o.color ?? "#2a1e1a", b = o.band ?? "#14100e"; hat = new THREE.Group(); hat.add(kind === "bowler" ? bowler(c, b) : visor(c, b)); hat.traverse((q) => { const m = q as THREE.Mesh; if (m.isMesh) m.castShadow = true; }); protos.set(key, hat); }
  const g = hat.clone(), out = new THREE.Group(); out.add(g); inkOutline(out, { width: 0.016, min: 1.8, max: 6 }); g.position.set(0, o.up ?? 0, 0); g.rotation.z = o.tilt ?? 0;
  out.position.copy(jt.head).addScaledVector(dir, BIAS); out.scale.setScalar(1 - BIAS / dist);
  out.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), jt.headAxis).multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), Math.atan2(dir.x, dir.z) + 0.25 * Math.atan2(Math.sin(pose.turn - Math.atan2(dir.x, dir.z)), Math.cos(pose.turn - Math.atan2(dir.x, dir.z)))));
  return out; };

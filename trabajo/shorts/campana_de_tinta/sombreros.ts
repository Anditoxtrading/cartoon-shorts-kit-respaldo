// La campana · HEADWEAR (same placing as torre_de_lluvia/sombreros.ts): the judge's black cap with straight wings,
// the guards' red felt cap, the suspects' topknot. Units D, origin = centre of the head, +y up the head axis.
import * as THREE from "three";
import { solvePose, type Pose3, type V3 } from "../../kit/character/skeleton";
import { inkOutline } from "../../kit/ink";
const BIAS = 0.42;
const flat = (c: string, r = 0.6) => new THREE.MeshStandardMaterial({ color: c, roughness: r });
const lathe = (p: [number, number][], m: THREE.Material) => new THREE.Mesh(new THREE.LatheGeometry(p.map(([r, y]) => new THREE.Vector2(r, y)), 40), m);
export type HatKind = "futou" | "felt" | "bun";
/** judge: a rounded black cap, a raised back crown, two long straight stiff wings out to the sides (they stay flat to the camera) */
const futou = (c: string) => { const g = new THREE.Group(), F = flat(c, 0.35);
  g.add(lathe([[0.001, 0.66], [0.26, 0.64], [0.44, 0.55], [0.52, 0.38], [0.53, 0.16], [0.52, 0.12]], F));
  const back = lathe([[0.001, 0.86], [0.18, 0.84], [0.27, 0.72], [0.29, 0.58], [0.28, 0.5]], F); back.position.z = -0.12; g.add(back);
  for (const s of [1, -1]) { const w = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.11, 0.025), F); w.position.set(s * 0.95, 0.5, -0.24); g.add(w);
    const st = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.05, 0.03), F); st.position.set(s * 0.42, 0.5, -0.24); g.add(st); }
  g.position.y = 0.16; g.rotation.x = -0.08; return g; };
/** guard: a soft red felt cap with a turned-up brim and a black knot on top */
const felt = (c: string, b: string) => { const g = new THREE.Group(), F = flat(c, 0.9);
  g.add(lathe([[0.001, 0.62], [0.24, 0.6], [0.42, 0.48], [0.52, 0.3], [0.54, 0.16]], F));
  g.add(lathe([[0.5, 0.12], [0.6, 0.14], [0.63, 0.24], [0.6, 0.26], [0.52, 0.2]], flat(b, 0.8)));
  const k = new THREE.Mesh(new THREE.SphereGeometry(0.07, 10, 8), flat("#1a1414", 0.7)); k.position.y = 0.64; g.add(k);
  g.position.y = 0.16; g.rotation.x = -0.1; return g; };
/** suspect: a small topknot of hair tied with a cloth band */
const bun = (c: string, b: string) => { const g = new THREE.Group();
  const k = new THREE.Mesh(new THREE.SphereGeometry(0.17, 16, 12), flat(c, 0.75)); k.scale.set(1, 0.9, 1); k.position.y = 0.6; g.add(k);
  const t = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.035, 8, 20), flat(b, 0.8)); t.rotation.x = Math.PI / 2; t.position.y = 0.5; g.add(t);
  g.position.y = 0.12; g.rotation.x = -0.12; return g; };
const place = (pose: Pose3, cam: V3) => { const c = new THREE.Vector3(...cam), h0 = solvePose(pose, new THREE.Vector3(0, 0, 1)).head, jt = solvePose(pose, c.clone().sub(h0).normalize()); return { jt, dist: c.distanceTo(jt.head), dir: c.clone().sub(jt.head).normalize() }; };
const protos = new Map<string, THREE.Group>();
export const headwear = (kind: HatKind, pose: Pose3, cam: V3, o: { color?: string; band?: string; up?: number; tilt?: number } = {}) => {
  const { jt, dist, dir } = place(pose, cam), key = `${kind}|${o.color}|${o.band}`; let hat = protos.get(key);
  if (!hat) { const c = o.color ?? "#16141a", b = o.band ?? "#14100e"; hat = new THREE.Group(); hat.add(kind === "futou" ? futou(c) : kind === "felt" ? felt(c, b) : bun(c, b)); hat.traverse((q) => { const m = q as THREE.Mesh; if (m.isMesh) m.castShadow = true; }); protos.set(key, hat); }
  const g = hat.clone(), out = new THREE.Group(); out.add(g); inkOutline(out, { width: 0.016, min: 1.8, max: 6 }); g.position.set(0, o.up ?? 0, 0); g.rotation.z = o.tilt ?? 0;
  out.position.copy(jt.head).addScaledVector(dir, BIAS); out.scale.setScalar(1 - BIAS / dist);
  // the hat faces the lens (the wings of the judge's cap stay crosswise to the camera, like the card)
  out.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), jt.headAxis).multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), Math.atan2(dir.x, dir.z)));
  return out; };

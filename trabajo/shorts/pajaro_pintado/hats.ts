// pajaro_pintado · HEADWEAR the kit does not have: a battered top hat and a frilly mob cap. Units D, origin = centre of the head, +y = up the
// head axis. They are added to the characters' group at the head's place (the kit pushes the head BIAS towards the camera: same here).
import * as THREE from "three";
import { solvePose, type Pose3, type V3 } from "../../kit/character/skeleton";
import { inkOutline } from "../../kit/ink";
import type { HatKind } from "./cast";
const BIAS = 0.42;   /* kit/character/build.ts */
const flat = (c: string, r = 0.6) => new THREE.MeshStandardMaterial({ color: c, roughness: r });
const lathe = (p: [number, number][], m: THREE.Material) => new THREE.Mesh(new THREE.LatheGeometry(p.map(([r, y]) => new THREE.Vector2(r, y)), 40), m);
const topper = () => { const g = new THREE.Group(), F = flat("#6a2f6e", 0.45), bend = new THREE.Group();
  bend.add(lathe([[0.0, 0.0], [0.4, 0.0], [0.385, 0.2], [0.39, 0.42], [0.435, 0.62], [0.43, 0.65], [0.0, 0.66]], F)); bend.add(lathe([[0.408, 0.03], [0.402, 0.16], [0.398, 0.16]], flat("#e8b63a", 0.5)));
  const brim = lathe([[0.0, -0.03], [0.6, -0.005], [0.66, 0.05], [0.64, 0.075], [0.56, 0.035], [0.0, 0.03]], F); brim.scale.z = 0.92; g.add(brim, bend);
  const patch = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.14, 0.03), flat("#2f8fe0")); patch.position.set(0.17, 0.4, 0.36); patch.rotation.set(0, 0.42, 0.2); g.add(patch);
  bend.rotation.z = 0.05; g.position.y = 0.3; g.rotation.set(-0.1, 0, -0.13); return g; };
const mobcap = () => { const g = new THREE.Group(), W = flat("#fffaf2", 0.85); const top = new THREE.Mesh(new THREE.SphereGeometry(0.53, 32, 18, 0, Math.PI * 2, 0, Math.PI * 0.5), W); top.scale.set(1.06, 0.92, 1.02); g.add(top);
  const frill = new THREE.Group(); for (let i = 0; i < 22; i++) { const a = (i / 22) * Math.PI * 2, b = new THREE.Mesh(new THREE.SphereGeometry(0.1, 12, 8), W); b.position.set(Math.cos(a) * 0.575, -0.01, Math.sin(a) * 0.555); b.scale.set(1, 0.75, 1); frill.add(b); } g.add(frill);
  const rib = new THREE.Mesh(new THREE.TorusGeometry(0.548, 0.035, 8, 48), flat("#f06a9a")); rib.rotation.x = Math.PI / 2; rib.position.y = 0.09; g.add(rib); g.position.y = 0.27; g.rotation.x = -0.2; return g; };

const bowler = (c: string, b: string) => { const g = new THREE.Group(), F = flat(c, 0.45); g.add(lathe([[0, 0], [0.44, 0], [0.45, 0.14], [0.4, 0.32], [0.26, 0.44], [0, 0.48]], F), lathe([[0, -0.03], [0.58, 0.0], [0.64, 0.055], [0.6, 0.07], [0.45, 0.03], [0, 0.03]], F), lathe([[0.452, 0.03], [0.462, 0.12], [0.456, 0.12]], flat(b, 0.5))); g.position.y = 0.3; g.rotation.set(-0.12, 0, 0.06); return g; };
const boater = (c: string, b: string) => { const g = new THREE.Group(), F = flat(c, 0.8); g.add(lathe([[0, 0], [0.42, 0], [0.41, 0.24], [0.38, 0.27], [0, 0.28]], F), lathe([[0, -0.025], [0.7, -0.01], [0.71, 0.03], [0, 0.035]], F), lathe([[0.432, 0.035], [0.428, 0.15], [0.42, 0.15]], flat(b, 0.5))); g.position.y = 0.3; g.rotation.set(-0.16, 0, -0.08); return g; };
const cap = (c: string) => { const g = new THREE.Group(), F = flat(c, 0.85), top = new THREE.Mesh(new THREE.SphereGeometry(0.54, 30, 16, 0, Math.PI * 2, 0, Math.PI * 0.5), F); top.scale.set(1.08, 0.5, 1.08); g.add(top); const p = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.4, 0.06, 28), F); p.scale.set(1.1, 1, 0.8); p.position.set(0, 0.02, 0.38); g.add(p); g.add(new THREE.Mesh(new THREE.SphereGeometry(0.05, 12, 8), F).translateY(0.28)); g.position.y = 0.28; g.rotation.set(-0.16, 0, 0.1); return g; };
const bonnet = (c: string, b: string) => { const g = new THREE.Group(), F = flat(c, 0.6), R = flat(b, 0.55), top = new THREE.Mesh(new THREE.SphereGeometry(0.55, 32, 18, 0, Math.PI * 2, 0, Math.PI * 0.56), F); top.scale.set(1.04, 0.95, 1); g.add(top);
  const brim = new THREE.Mesh(new THREE.TorusGeometry(0.585, 0.075, 12, 40, Math.PI * 1.16), F); brim.rotation.set(0.35, 0, -Math.PI * 0.08); brim.position.set(0, -0.06, 0.1); g.add(brim); const rib = new THREE.Mesh(new THREE.TorusGeometry(0.562, 0.035, 8, 44), R); rib.rotation.x = Math.PI / 2; rib.position.y = 0.16; rib.scale.setScalar(0.975); g.add(rib);
  for (let i = 0; i < 6; i++) { const a = i / 5 * Math.PI * 2, m = new THREE.Mesh(new THREE.SphereGeometry(0.07, 12, 8), i === 5 ? flat("#ffd21c") : R); m.position.set(0.34 + (i === 5 ? 0 : Math.cos(a) * 0.085), 0.4 + (i === 5 ? 0 : Math.sin(a) * 0.085), 0.38 + (i === 5 ? 0.05 : 0)); g.add(m); } g.position.y = 0.16; g.rotation.x = -0.16; return g; };

/** what the hat does on its own: up (D, along the head axis), tilt (rad) */
export type HatMove = { up?: number; tilt?: number; side?: number };
const headPlace = (pose: Pose3, cam: V3) => { const c = new THREE.Vector3(...cam), h0 = solvePose(pose, new THREE.Vector3(0, 0, 1)).head, toCam = c.clone().sub(h0).normalize(), jt = solvePose(pose, toCam), dist = c.distanceTo(jt.head), dir = c.clone().sub(jt.head).normalize(); return { jt, dist, dir }; };
const protos = new Map<string, THREE.Group>();
export const headwear = (kind: HatKind, pose: Pose3, cam: V3, o: { color?: string; band?: string; move?: HatMove } = {}) => {
  const { jt, dist, dir } = headPlace(pose, cam), key = `${kind}|${o.color}|${o.band}`; let hat = protos.get(key);
  if (!hat) { const c = o.color ?? "#4a3340", b = o.band ?? "#e8b63a"; hat = new THREE.Group(); hat.add(kind === "topper" ? topper() : kind === "mobcap" ? mobcap() : kind === "bowler" ? bowler(c, b) : kind === "cap" ? cap(c) : kind === "boater" ? boater(c, b) : bonnet(c, b)); hat.traverse((q) => { const m = q as THREE.Mesh; if (m.isMesh) m.castShadow = true; }); protos.set(key, hat); }
  const g = hat.clone(), M = o.move ?? {}, inner = new THREE.Group(); inner.add(g); const out = new THREE.Group(); out.add(inner); inkOutline(out, { width: 0.016, min: 1.8, max: 6 }); g.position.set(M.side ?? 0, M.up ?? 0, 0); g.rotation.z = M.tilt ?? 0;
  out.position.copy(jt.head).addScaledVector(dir, BIAS); out.scale.setScalar(1 - BIAS / dist);
  out.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), jt.headAxis).multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), (pose.head?.turn ?? pose.turn) * 0.6)); return out; };

/** THE MONOCLE: a brass ring with a handle in front of the lady's eye (image right), with her eye enormous behind the glass. look = pupil −1..1 */
export const monocle = (pose: Pose3, cam: V3, look: [number, number], size = 1) => { const { jt, dist, dir } = headPlace(pose, cam), o = new THREE.Group(), gold = flat("#e8b63a", 0.3), B = (g: THREE.BufferGeometry, c: string, z: number, p: [number, number] = [0, 0]) => { const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: c })); m.position.set(p[0], p[1], z); o.add(m); };
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.21, 0.03, 10, 36), gold), h = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.024, 0.34, 10), gold); h.position.set(0.1, -0.35, 0); h.rotation.z = 0.28; o.add(ring, h); inkOutline(o, { width: 0.014, min: 1.6, max: 5 });
  B(new THREE.CircleGeometry(0.205, 32), "#eaf6ff", -0.012); B(new THREE.CircleGeometry(0.1, 28), "#1c1016", -0.006, [look[0] * 0.08, look[1] * 0.08]); B(new THREE.CircleGeometry(0.032, 16), "#ffffff", 0.0, [look[0] * 0.08 + 0.035, look[1] * 0.08 + 0.04]);
  const c = new THREE.Vector3(...cam); o.position.copy(jt.head).addScaledVector(dir, BIAS + 0.56); o.lookAt(c); const k = (1 - (BIAS + 0.56) / dist) * size; o.scale.setScalar(k); o.translateX(0.14 * k); o.translateY(-0.02 * k); return o; };

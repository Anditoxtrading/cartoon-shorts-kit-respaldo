// El carpintero · HEADWEAR (same placing as campana_de_tinta/sombreros.ts): Florentine caps of about 1400.
// berretto: soft round cap (carpenter, sculptor, baker); cappuccio: the red chaperon, a rolled ring with a hanging tail (architect);
// tocco: a stiff flat-topped cap (bailiff, judge); cappello: wide-brimmed hat (twins); cuffia: a linen bonnet (women).
// Units D, origin = centre of the head, +y up the head axis.
import * as THREE from "three";
import { solvePose, type Pose3, type V3 } from "../../kit/character/skeleton";
import { inkOutline } from "../../kit/ink";
const BIAS = 0.42;
const flat = (c: string, r = 0.75) => new THREE.MeshStandardMaterial({ color: c, roughness: r });
const lathe = (p: [number, number][], m: THREE.Material) => new THREE.Mesh(new THREE.LatheGeometry(p.map(([r, y]) => new THREE.Vector2(r, y)), 40), m);
export type HatKind = "berretto" | "cappuccio" | "tocco" | "cappello" | "cuffia" | "berretta";
/** soft round cap that slouches to one side */
const berretto = (c: string, b: string) => { const g = new THREE.Group();
  const top = lathe([[0.001, 0.74], [0.3, 0.72], [0.52, 0.6], [0.6, 0.42], [0.56, 0.26]], flat(c, 0.9)); top.position.x = 0.08; top.rotation.z = -0.18; g.add(top);
  g.add(lathe([[0.52, 0.12], [0.57, 0.14], [0.58, 0.3], [0.53, 0.32]], flat(b, 0.85)));
  g.position.y = 0.16; g.rotation.x = -0.08; return g; };
/** chaperon: a fat rolled ring (mazzocchio), a cloth crown spilling over it and a long tail falling to one shoulder */
const cappuccio = (c: string, b: string) => { const g = new THREE.Group(), M = flat(c, 0.85);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.47, 0.16, 14, 36), flat(b, 0.85)); ring.rotation.x = Math.PI / 2; ring.position.y = 0.32; g.add(ring);
  g.add(lathe([[0.001, 0.78], [0.26, 0.76], [0.44, 0.64], [0.52, 0.46], [0.46, 0.34]], M));
  const fold = lathe([[0.001, 0.12], [0.24, 0.1], [0.3, 0.02], [0.26, -0.04]], M); fold.position.set(0.26, 0.74, 0.0); fold.rotation.z = -0.5; fold.scale.set(1, 0.7, 0.8); g.add(fold); // a soft fold of the crown spilling to one side
  // the tail is a FLAT wide strip of cloth with a square end (a round tube hanging from the head reads as something else; keep-kit-arms rule)
  const ts = new THREE.Shape(); ts.moveTo(-0.2, 0); ts.lineTo(0.2, 0); ts.lineTo(0.15, -0.8); ts.quadraticCurveTo(0, -0.88, -0.15, -0.8); ts.lineTo(-0.2, 0);
  const tail = new THREE.Mesh(new THREE.ExtrudeGeometry(ts, { depth: 0.05, bevelEnabled: true, bevelSize: 0.02, bevelThickness: 0.02, bevelSegments: 2 }), M); tail.position.set(-0.5, 0.3, -0.12); tail.rotation.z = -0.12; g.add(tail); // tapered cloth draped to the shoulder
  g.position.y = 0.14; g.rotation.x = -0.06; return g; };
/** stiff cap with a flat top and a turned-up band */
const tocco = (c: string, b: string) => { const g = new THREE.Group();
  g.add(lathe([[0.001, 0.62], [0.5, 0.62], [0.55, 0.56], [0.54, 0.24]], flat(c, 0.7)));
  g.add(lathe([[0.54, 0.1], [0.62, 0.12], [0.63, 0.3], [0.56, 0.32]], flat(b, 0.7)));
  g.position.y = 0.16; g.rotation.x = -0.08; return g; };
/** wide-brimmed felt hat with a coloured band */
const cappello = (c: string, b: string) => { const g = new THREE.Group(), M = flat(c, 0.85);
  g.add(lathe([[0.001, 0.72], [0.34, 0.7], [0.46, 0.5], [0.5, 0.26]], M));
  g.add(lathe([[0.5, 0.24], [0.95, 0.16], [1.02, 0.2], [0.5, 0.3]], M));
  g.add(lathe([[0.49, 0.28], [0.51, 0.28], [0.5, 0.4], [0.48, 0.4]], flat(b, 0.7)));
  g.position.y = 0.16; g.rotation.x = -0.1; return g; };
/** linen bonnet tied under the hair */
const cuffia = (c: string, b: string) => { const g = new THREE.Group();
  g.add(lathe([[0.001, 0.7], [0.32, 0.68], [0.54, 0.5], [0.6, 0.2], [0.58, 0.02]], flat(c, 0.95)));
  g.add(lathe([[0.57, 0.0], [0.62, 0.02], [0.62, 0.12], [0.58, 0.14]], flat(b, 0.9)));
  g.position.y = 0.12; g.position.z = -0.08; g.rotation.x = -0.25; return g; };
const place = (pose: Pose3, cam: V3) => { const c = new THREE.Vector3(...cam), h0 = solvePose(pose, new THREE.Vector3(0, 0, 1)).head, jt = solvePose(pose, c.clone().sub(h0).normalize()); return { jt, dist: c.distanceTo(jt.head), dir: c.clone().sub(jt.head).normalize() }; };
const protos = new Map<string, THREE.Group>();
/** judge: a black four-cornered biretta with three fins and a pompom */
const berretta = (c: string) => { const g = new THREE.Group(), M = flat(c, 0.6);
  const b = new THREE.Mesh(new THREE.BoxGeometry(1.06, 0.26, 1.06), M); b.position.y = 0.36; g.add(b);
  for (const [x, z, ry] of [[0, 0.32, 0], [0.32, 0, Math.PI / 2], [-0.32, 0, Math.PI / 2]] as [number, number, number][]) { const f = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.3, 0.06), M); f.position.set(x, 0.62, z); f.rotation.y = ry; g.add(f); }
  const p = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 8), M); p.position.y = 0.8; g.add(p);
  g.position.y = 0.12; g.rotation.x = -0.08; return g; };
const MAKE = { berretto, cappuccio, tocco, cappello, cuffia, berretta };
export const headwear = (kind: HatKind, pose: Pose3, cam: V3, o: { color?: string; band?: string; up?: number; tilt?: number } = {}) => {
  const { jt, dist, dir } = place(pose, cam), key = `${kind}|${o.color}|${o.band}`; let hat = protos.get(key);
  if (!hat) { hat = new THREE.Group(); hat.add(MAKE[kind](o.color ?? "#16141a", o.band ?? "#14100e")); hat.traverse((q) => { const m = q as THREE.Mesh; if (m.isMesh) m.castShadow = true; }); protos.set(key, hat); }
  const g = hat.clone(), out = new THREE.Group(); out.add(g); inkOutline(out, { width: 0.016, min: 1.8, max: 6 }); g.position.set(0, o.up ?? 0, 0); g.rotation.z = o.tilt ?? 0;
  out.position.copy(jt.head).addScaledVector(dir, BIAS); out.scale.setScalar(1 - BIAS / dist);
  out.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), jt.headAxis).multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), Math.atan2(dir.x, dir.z)));
  return out; };

// water_on_sand · objects in the hands: the hand ball (sheet §5) rests ON the handle; the 3D object hangs from that point.
// Input in D (characters' group space); output in world metres (the group is scaled by D_SCALE at the origin).
import * as THREE from "three";
import { jug, tub, mt, COL } from "./props";
import { D_SCALE } from "./layout";
import type { Carry } from "./acting";

const HAND_R = 0.08 * D_SCALE;   // hand ball radius in metres
const waterMat = new THREE.MeshStandardMaterial({ color: "#bfe4ff", emissive: new THREE.Color("#6fb6f0"), emissiveIntensity: 0.35, roughness: 0.1, transparent: true, opacity: 0.85 });

const bigStream = (a: THREE.Vector3, m: THREE.Vector3, b: THREE.Vector3, r: number) => {
  const g = new THREE.Group(), blue = new THREE.MeshBasicMaterial({ color: "#4fb4f2" }), light = new THREE.MeshBasicMaterial({ color: "#c9efff" }), ink = new THREE.MeshBasicMaterial({ color: "#1a1016", side: THREE.BackSide });
  const add = (geo: () => THREE.BufferGeometry, p: THREE.Vector3 | null, big: () => THREE.BufferGeometry, sy = 1) => { for (const [q, mat] of [[geo(), blue], [big(), ink]] as const) { const o = new THREE.Mesh(q, mat); if (p) o.position.copy(p); o.scale.y = sy; o.userData.noInk = true; g.add(o); } };
  const curve = new THREE.QuadraticBezierCurve3(a, m, b), tube = (R: number) => () => new THREE.TubeGeometry(curve, 16, R, 12), ball = (R: number) => () => new THREE.SphereGeometry(R, 18, 12);
  add(tube(r), null, tube(r + 0.011));
  const hl = new THREE.Mesh(new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(...([a, m, b].map((v) => v.clone().add(new THREE.Vector3(-r * 0.35, 0, r * 0.85))) as [THREE.Vector3, THREE.Vector3, THREE.Vector3])), 16, r * 0.28, 8), light); hl.userData.noInk = true; g.add(hl);
  add(ball(r * 6), b.clone().setY(0.03), ball(r * 6 + 0.012), 0.12);   /* the puddle */
  for (let i = 0; i < 7; i++) { const t = (i / 7) * Math.PI * 2 + 0.3, R = r * (0.55 + 0.25 * (i % 3)), p = new THREE.Vector3(b.x + r * 4.4 * Math.cos(t), 0.09 + 0.05 * ((i * 5) % 4), b.z + r * 3 * Math.sin(t)); add(ball(R), p, ball(R + 0.009)); }
  return g; };

/** builds the carried object for this frame; returns the object and (for the jug) the spout and where the stream lands */
/** water > 1 (thumbnail only): a thicker, inked, bluer stream with a bigger splash, readable at 120 px */
export const carryObject = (c: Carry, water = 1): { obj: THREE.Object3D; spout?: THREE.Vector3; lands?: THREE.Vector3 } => {
  const h = new THREE.Vector3(...c.hand).multiplyScalar(D_SCALE), g = new THREE.Group();
  if (c.what === "jug") {
    // pivot at the top of the handle (under the hand ball); the jug tilts its mouth towards the character's front
    const pivot = new THREE.Group(), J = jug(0.34); J.position.set(-0.13, -0.22, 0); pivot.add(J);
    pivot.position.set(h.x, h.y - HAND_R, h.z); pivot.rotation.set(0, c.turn, c.tilt ?? 0); g.add(pivot); g.updateMatrixWorld(true);   // tips towards the carrier's right side: seen by the camera, not end-on
    const spout = J.localToWorld(new THREE.Vector3(0, 0.345, 0)), lands = new THREE.Vector3(spout.x - 0.05 * Math.cos(c.turn), 0.04, spout.z + 0.05 * Math.sin(c.turn));
    if (c.pour === false) return { obj: g, spout };
    // the stream: a thin curved tube of water from the mouth to the sand, and a small splash
    const mid = spout.clone().lerp(lands, 0.5); mid.y += 0.03;
    if (water > 1) { g.add(bigStream(spout, mid, lands, 0.014 * water)); return { obj: g, spout, lands }; }
    const tube = new THREE.Mesh(new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(spout, mid, lands), 12, 0.014, 6), waterMat); tube.userData.noInk = true; g.add(tube);
    for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2, d = new THREE.Mesh(new THREE.SphereGeometry(0.018, 8, 6), waterMat);
      d.position.set(lands.x + 0.07 * Math.cos(a), 0.05 + 0.03 * ((i * 7) % 3), lands.z + 0.07 * Math.sin(a)); d.userData.noInk = true; g.add(d); }
    const ring = new THREE.Mesh(new THREE.RingGeometry(0.04, 0.09, 16), waterMat); ring.rotation.x = -Math.PI / 2; ring.position.copy(lands).setY(0.045); ring.userData.noInk = true; g.add(ring);
    return { obj: g, spout, lands };
  }
  if (c.what === "staff") {
    // a tall staff planted on the sand, held at hand height; a gold knob on top
    const top = h.y + 0.45, len = top;
    const s = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.028, len, 10), mt("#7a5432")); s.position.set(h.x, len / 2, h.z); g.add(s);
    const k = new THREE.Mesh(new THREE.SphereGeometry(0.05, 12, 8), mt(COL.gold, 0.6)); k.position.set(h.x, top + 0.03, h.z); g.add(k);
    const band = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.05, 10), mt(COL.turq)); band.position.set(h.x, top - 0.12, h.z); g.add(band);
    g.traverse((o) => { o.castShadow = true; }); return { obj: g };
  }
  if (c.what === "rope") {
    // a rope dragged behind: from the hand down to the sand 0.7 m back, then trailing 3.5 m along the sand with a lazy S
    const back = new THREE.Vector3(-Math.sin(c.turn), 0, -Math.cos(c.turn)), side = new THREE.Vector3(back.z, 0, -back.x), pts = [h.clone()];
    for (let i = 1; i <= 8; i++) { const d = 0.7 + (i - 1) * 0.45, q = h.clone().addScaledVector(back, d).addScaledVector(side, 0.18 * Math.sin(i * 0.9)); q.y = i === 1 ? 0.12 : 0.035; pts.push(q); }
    const r = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 48, 0.055, 8), mt(COL.rope)); r.castShadow = true; g.add(r); return { obj: g };
  }
  // bucket: the handle's top under the hand ball, the bucket hanging below; tipped (tilt > 0) both hands hold it by its middle and turn it over
  const tilt = c.tilt ?? 0, held = Math.min(1, Math.max(0, tilt / 0.5)), s = held * held * (3 - 2 * held);
  const handleTop = h.y - HAND_R, pivot = new THREE.Group(); pivot.position.set(h.x, handleTop - 0.33 * (1 - s), h.z); pivot.rotation.set(0, c.turn, 0); g.add(pivot);
  const inner = new THREE.Group(); inner.rotation.x = tilt; pivot.add(inner);
  const B = tub(0.26, 0.17); B.position.set(0, -0.13 - 0.2 * (1 - s) + 0.2 * (1 - s), 0); B.position.y = -0.13; inner.add(B);
  const arc = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.008, 6, 20, Math.PI), mt("#5a4e46", 0.4)); arc.position.set(0, 0.13, 0); arc.scale.set(1, 1.18, 1); inner.add(arc);
  if ((c.gush ?? 0) > 0.01) {
    // the whole bucket at once: a thick column of water from the rim to the sand, and a wide splash
    g.updateMatrixWorld(true); const rim = inner.localToWorld(new THREE.Vector3(0, 0.15, 0.04)), land = new THREE.Vector3(rim.x + 0.12 * Math.sin(c.turn), 0.04, rim.z + 0.12 * Math.cos(c.turn));
    const mid = rim.clone().lerp(land, 0.5); mid.x += 0.06 * Math.sin(c.turn); mid.z += 0.06 * Math.cos(c.turn);
    const col = new THREE.Mesh(new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(rim, mid, land), 12, 0.06 * (c.gush ?? 0), 10), waterMat); col.userData.noInk = true; g.add(col);
    const ring = new THREE.Mesh(new THREE.RingGeometry(0.08, 0.3 * (c.gush ?? 0) + 0.1, 20), waterMat); ring.rotation.x = -Math.PI / 2; ring.position.copy(land).setY(0.05); ring.userData.noInk = true; g.add(ring);
  }
  return { obj: g };
};

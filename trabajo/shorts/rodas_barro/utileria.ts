// La torre del barro · PROPS: the jet of filth out of the hole, the chain, the foreigner's model (wall, crane, tiny tower), the purse,
// buckets, chamber pots, barrels, drums, the bronze plaque. Things the characters touch carry a thin ink outline (the film adds it).
import * as THREE from "three";
import { M, flatMat } from "./rodas";
import { HOLE } from "./layout";

const mud = () => new THREE.MeshStandardMaterial({ color: "#5a3f22", roughness: 0.3, metalness: 0 });
const mud2 = () => new THREE.MeshStandardMaterial({ color: "#6a4c2a", roughness: 0.5 });

/** the jet: a gush of brown strands out of the hole onto the plain (four boiling variants cycled), lumps riding it, a splash where it
 *  lands. flow 0..1 */
export function jet() {
  const g = new THREE.Group(), M1 = mud(), M2 = mud2(), M3 = new THREE.MeshStandardMaterial({ color: "#8a6a40", roughness: 0.35 });
  const x0 = HOLE.x, y0 = HOLE.y + 0.42, z0 = 0.5, v = 3.6;
  const at = (t: number) => new THREE.Vector3(x0, y0 - 4.9 * t * t, z0 + v * t); // t in s along the arc
  const tLand = Math.sqrt(y0 / 4.9);
  let sd = 7; const r = () => ((sd = (sd * 16807) % 2147483647) / 2147483647);
  const variants = [0, 1, 2, 3].map(() => { const vg = new THREE.Group(); g.add(vg);
    for (let k = 0; k < 6; k++) { const ox = (r() - 0.5) * 0.5, oy = (r() - 0.5) * 0.3, vv = 0.8 + 0.4 * r(), rad = k < 2 ? 0.26 + 0.06 * r() : 0.09 + 0.1 * r();
      const pts = Array.from({ length: 12 }, (_, i) => { const t = (i / 11) * tLand * (1.05 + 0.25 * r()), p = new THREE.Vector3(x0 + ox * (0.4 + i / 11) + (r() - 0.5) * 0.08, y0 + oy * 0.6 - 4.9 * t * t, z0 + v * vv * t); p.y = Math.max(p.y, 0.04); return p; });
      const tb = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 30, rad, 8, false), k === 0 ? M1 : k === 1 ? M2 : k % 2 ? M3 : M1); tb.castShadow = k < 2; vg.add(tb); }
    return vg; });
  const lumps = Array.from({ length: 18 }, (_, i) => { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(0.12 + 0.06 * (i % 3), 0), i % 3 === 0 ? M3 : i % 2 ? M1 : M2); g.add(m); return m; });
  const drops = Array.from({ length: 26 }, (_, i) => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.07 + 0.04 * (i % 3), 6, 5), i % 3 ? M1 : M3); g.add(m); return m; });
  const land = at(tLand);
  const update = (f: number, flow: number) => {
    g.visible = flow > 0.01; const s = Math.max(0.01, flow), vi = Math.floor(f / 2) % 4;
    variants.forEach((vg, i) => { vg.visible = i === vi && flow > 0.15; vg.scale.set(0.4 + 0.6 * s, 1, 0.4 + 0.6 * s); });
    lumps.forEach((m, i) => { const k = ((f * 0.06 + i / lumps.length) % 1), p = at(k * tLand); m.position.copy(p).add(new THREE.Vector3(0.2 * Math.sin(i * 2.3), 0.14 * Math.cos(i * 1.7), 0)); m.position.y = Math.max(0.06, m.position.y); m.scale.setScalar(s); m.rotation.set(f * 0.2 + i, i, 0); });
    drops.forEach((m, i) => { const ph = ((f * 0.045 + i / drops.length) % 1), a = i * 2.39, rr = 0.3 + 1.8 * ph, h = 1.3 * Math.sin(Math.PI * ph) * (0.5 + 0.5 * ((i * 7) % 3) / 2);
      m.position.set(land.x + Math.cos(a) * rr, Math.max(0.05, h), land.z + Math.sin(a) * rr * 0.7 + 0.3); m.scale.setScalar(s * (1 - 0.6 * ph)); m.visible = flow > 0.2; }); };
  return { g, update, land };
}

/** a chain of links along a polyline (InstancedMesh; set the points every frame) */
export function chain(max = 220) {
  const link = new THREE.TorusGeometry(0.045, 0.014, 5, 10), mat = new THREE.MeshStandardMaterial({ color: "#3a3430", roughness: 0.45, metalness: 0.7 });
  const im = new THREE.InstancedMesh(link, mat, max); im.castShadow = true; im.frustumCulled = false; const Q = new THREE.Object3D();
  const set = (pts: THREE.Vector3[], phase = 0) => { let n = 0; const step = 0.075;
    for (let s = 0; s < pts.length - 1; s++) { const a = pts[s], b = pts[s + 1], d = b.clone().sub(a), L = d.length(); d.normalize();
      for (let u = ((phase % step) + step) % step; u < L && n < max; u += step) { Q.position.copy(a).addScaledVector(d, u); Q.lookAt(Q.position.clone().add(d)); Q.rotateY(Math.PI / 2); if (n % 2) Q.rotateX(Math.PI / 2); Q.updateMatrix(); im.setMatrixAt(n++, Q.matrix); } }
    im.count = n; im.instanceMatrix.needsUpdate = true; };
  return { im, set };
}

/** the foreigner's model: a little ashlar wall, a crane on a turntable inside it, a tiny siege tower outside. local +z = outside */
export function maquette() {
  const g = new THREE.Group(), A = M.ashlarS();
  const wall = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.26, 0.16), A); wall.position.set(0, 0.13, 0); wall.castShadow = true; g.add(wall);
  for (let i = -5; i <= 5; i += 2) { const m = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.05, 0.16), A); m.position.set(i * 0.06, 0.285, 0); g.add(m); }
  const crane = new THREE.Group(); crane.position.set(0.12, 0, -0.22); g.add(crane);
  const post = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.52, 0.035), M.darkwood()); post.position.y = 0.26; crane.add(post);
  const boomPivot = new THREE.Group(); boomPivot.position.y = 0.5; crane.add(boomPivot);
  const boom = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.025, 0.62), M.wood()); boom.position.z = 0.24; boomPivot.add(boom);
  const rope = new THREE.Mesh(new THREE.CylinderGeometry(0.003, 0.003, 1, 4), flatMat("#d8c8a0")); boomPivot.add(rope);
  const claw = new THREE.Mesh(new THREE.TorusGeometry(0.03, 0.007, 5, 10, Math.PI), M.bronze()); claw.rotation.z = Math.PI; boomPivot.add(claw);
  const tiny = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.085, 0.3, 4), M.hide()); tiny.rotation.y = Math.PI / 4; g.add(tiny);
  /** k 0..1: the boom swings out, the claw drops on the tiny tower, lifts it over the wall and sets it down inside; droop 0..1: the boom snaps (row 6) */
  const pose = (k: number, droop = 0) => {
    const swing = k < 0.25 ? 0 : k < 0.75 ? (k - 0.25) / 0.5 : 1, lift = k < 0.12 ? 0 : k < 0.25 ? (k - 0.12) / 0.13 : k < 0.62 ? 1 : k < 0.75 ? 1 - (k - 0.62) / 0.13 : 0;
    crane.rotation.y = Math.PI * swing; boomPivot.rotation.x = -0.35 + droop * 1.45;
    const tip = new THREE.Vector3(0, 0, 0.55).applyAxisAngle(new THREE.Vector3(1, 0, 0), boomPivot.rotation.x);
    const hang = 0.32 - 0.2 * lift - (droop ? 0 : 0), clawY = tip.y - hang;
    rope.scale.y = Math.max(0.01, hang); rope.position.set(0, tip.y - hang / 2, tip.z); claw.position.set(0, clawY, tip.z);
    const cw = new THREE.Vector3(); claw.getWorldPosition(cw); g.worldToLocal(cw);
    // the claw pulls the tiny tower up from its rest and sets it down on the far side: blended over the lift ramps, never a jump
    const rest = new THREE.Vector3(0.12, 0.15, 0.33), drop = new THREE.Vector3(0.12, 0.15, -0.77), held = new THREE.Vector3(cw.x, cw.y - 0.17, cw.z), sm = (x: number) => x * x * (3 - 2 * x);
    if (droop || k < 0.12) tiny.position.copy(rest); else if (k < 0.25) tiny.position.lerpVectors(rest, held, sm(lift)); else if (k < 0.62) tiny.position.copy(held);
    else if (k < 0.75) tiny.position.lerpVectors(held, drop, sm(1 - lift)); else tiny.position.copy(drop); };
  g.traverse((o) => { if ((o as THREE.Mesh).isMesh) o.castShadow = true; });
  return { g, pose, crane, boomPivot };
}

/** a leather purse with a drawstring */
export const purse = () => { const g = new THREE.Group(), L = flatMat("#6e4220", 0.75), Au = new THREE.MeshStandardMaterial({ color: "#e8b830", roughness: 0.3, metalness: 0.8 });
  // a sack: round heavy bottom, a neck pinched by the cord, the leather flaring open above it (a bag, never a jug)
  const prof = [[0.001, -0.15], [0.09, -0.145], [0.16, -0.08], [0.17, 0.0], [0.13, 0.07], [0.05, 0.12], [0.045, 0.14], [0.08, 0.19], [0.11, 0.225], [0.1, 0.23]];
  const b = new THREE.Mesh(new THREE.LatheGeometry(prof.map(([r, y]) => new THREE.Vector2(r, y)), 7), L); (b.material as THREE.MeshStandardMaterial).side = THREE.DoubleSide; b.rotation.y = 0.2; g.add(b);
  const t = new THREE.Mesh(new THREE.TorusGeometry(0.052, 0.014, 5, 14), flatMat("#d8b25a", 0.6)); t.rotation.x = Math.PI / 2; t.position.y = 0.13; g.add(t);
  for (const s of [-1, 1]) { const e = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.12, 4), flatMat("#d8b25a", 0.6)); e.position.set(0.05 * s, 0.08, 0.06); e.rotation.z = 0.5 * s; g.add(e); }
  for (const [x, z, r] of [[0.02, 0.0, 0.3], [-0.03, 0.03, -0.4], [0.0, -0.03, 0.8]]) { const c = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.008, 14), Au); c.position.set(x, 0.205, z); c.rotation.set(r, 0, 0.6 * r); g.add(c); }
  return g; };
/** a wooden bucket with a rope handle, brown sludge inside */
export const bucket = () => { const g = new THREE.Group();
  const b = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.13, 0.3, 14, 1, true), M.planks()); (b.material as THREE.MeshStandardMaterial).side = THREE.DoubleSide; g.add(b);
  const bt = new THREE.Mesh(new THREE.CircleGeometry(0.13, 14), M.planks()); bt.rotation.x = -Math.PI / 2; bt.position.y = -0.15; g.add(bt);
  const s = new THREE.Mesh(new THREE.CircleGeometry(0.155, 14), mud()); s.rotation.x = -Math.PI / 2; s.position.y = 0.09; g.add(s);
  for (const y of [-0.1, 0.1]) { const h = new THREE.Mesh(new THREE.TorusGeometry(0.16 + y * 0.12, 0.012, 4, 16), M.bronze()); h.rotation.x = Math.PI / 2; h.position.y = y; g.add(h); } return g; };
/** a clay chamber pot (a wide jug with a handle) */
export const pot = () => { const g = new THREE.Group(), C = flatMat("#c8774a", 0.7);
  const b = new THREE.Mesh(new THREE.LatheGeometry([[0.001, -0.12], [0.13, -0.12], [0.17, -0.02], [0.15, 0.08], [0.12, 0.12], [0.14, 0.14]].map(([r, y]) => new THREE.Vector2(r, y)), 18), C); (b.material as THREE.MeshStandardMaterial).side = THREE.DoubleSide; g.add(b);
  const h = new THREE.Mesh(new THREE.TorusGeometry(0.06, 0.016, 5, 10, Math.PI), C); h.position.set(0.16, 0.02, 0); h.rotation.z = -Math.PI / 2; g.add(h); return g; };
/** a barrel */
export const barrel = () => { const g = new THREE.Group();
  const b = new THREE.Mesh(new THREE.LatheGeometry([[0.001, -0.38], [0.24, -0.38], [0.29, -0.15], [0.3, 0], [0.29, 0.15], [0.24, 0.38], [0.001, 0.38]].map(([r, y]) => new THREE.Vector2(r, y)), 18), M.planks()); g.add(b);
  for (const y of [-0.27, 0.27]) { const h = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.015, 4, 20), flatMat("#3a3430", 0.5)); h.rotation.x = Math.PI / 2; h.position.y = y; g.add(h); } return g; };
/** a drum hung at the hip */
export const drum = () => { const g = new THREE.Group();
  const b = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.26, 0.22, 18), flatMat("#a8322a", 0.7)); b.rotation.x = Math.PI / 2; g.add(b);
  for (const s of [-1, 1]) { const sk = new THREE.Mesh(new THREE.CircleGeometry(0.25, 18), flatMat("#efe2c4", 0.8)); sk.position.z = s * 0.115; sk.rotation.y = s > 0 ? 0 : Math.PI; g.add(sk); } return g; };
/** a torch carried in the hand (the flame glows) */
export const handTorch = () => { const g = new THREE.Group(); const s = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.025, 0.7, 6), M.darkwood()); g.add(s);
  const fl = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.3, 7), new THREE.MeshStandardMaterial({ color: "#ffc070", emissive: "#ff9a30", emissiveIntensity: 2.2 })); fl.position.y = 0.48; fl.name = "flame"; g.add(fl); return g; };
/** a bronze plaque on a marble post (row 13) */
export const plaque = () => { const g = new THREE.Group();
  const p = new THREE.Mesh(new THREE.BoxGeometry(0.5, 1.1, 0.5), M.marble()); p.position.y = 0.55; p.castShadow = true; g.add(p);
  const c = document.createElement("canvas"); c.width = 256; c.height = 160; const x = c.getContext("2d")!; x.fillStyle = "#b8873a"; x.fillRect(0, 0, 256, 160); x.strokeStyle = "#5a3a14"; x.lineWidth = 8; x.strokeRect(8, 8, 240, 144);
  x.fillStyle = "#4a2e10"; x.font = "bold 34px serif"; x.textAlign = "center"; x.fillText("ΔΙΟΓΝΗΤΟΣ", 128, 70); x.font = "26px serif"; x.fillText("ΤΩΙ ΔΑΜΩΙ", 128, 112);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  const pl = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.56), new THREE.MeshStandardMaterial({ map: t, roughness: 0.4, metalness: 0.5 })); pl.position.set(0, 1.35, 0.02); g.add(pl);
  const back = new THREE.Mesh(new THREE.BoxGeometry(0.94, 0.6, 0.04), M.bronze()); back.position.set(0, 1.35, -0.01); g.add(back); return g; };

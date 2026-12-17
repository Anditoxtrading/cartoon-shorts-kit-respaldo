// El agua del Ganges · PROPS: the silver jars (gangajali), the king's silver cup, the water carrier's leather bag (mashak) and its
// pour of water, the crane chain, crates and sacks, the brass bowl of red earth, the portable shrine with the family idols.
// Things the characters touch carry a thin ink outline (the stills add it).
import * as THREE from "three";
import { JAR } from "./layout";
export { smoke } from "./fuego";

const std = (c: string, r = 0.75, m = 0) => new THREE.MeshStandardMaterial({ color: c, roughness: r, metalness: m });
export const SILVER = () => new THREE.MeshStandardMaterial({ color: "#e9eaee", roughness: 0.2, metalness: 1.0, envMapIntensity: 1.25 });
const lathe = (p: [number, number][], m: THREE.Material, seg = 64) => new THREE.Mesh(new THREE.LatheGeometry(p.map(([r, y]) => new THREE.Vector2(r, y)), seg), m);

/** the jar profile (radius at height y), shared by the mesh, the water level and the hand contacts */
export const JAR_PROFILE: [number, number][] = [[0.001, 0], [0.42, 0.0], [0.47, 0.06], [0.44, 0.12], [0.56, 0.3], [0.69, 0.55], [JAR.r, 0.78], [0.69, 0.98], [0.56, 1.16], [0.4, 1.3],
  [JAR.neck, 1.38], [0.31, 1.44], [JAR.lip, 1.5], [0.36, 1.53], [0.3, 1.52]];
export const jarR = (y: number) => { for (let i = 1; i < JAR_PROFILE.length; i++) { const [r0, y0] = JAR_PROFILE[i - 1], [r1, y1] = JAR_PROFILE[i]; if (y >= y0 && y <= y1 && y1 > y0) return r0 + (r1 - r0) * (y - y0) / (y1 - y0); } return 0.3; };

/** a silver jar: a bulb on a foot, raised bands, a ring of lotus petals round the foot and the shoulder, a short neck, a flared lip, a domed
 *  lid with a lotus-bud finial (lid = a child that can lift). water: a dark disc inside the mouth (level 0-1). */
export function gangajali() {
  const g = new THREE.Group(), S = SILVER(), Sd = new THREE.MeshStandardMaterial({ color: "#c8c9ce", roughness: 0.32, metalness: 1.0 });
  const body = lathe(JAR_PROFILE, S); body.castShadow = true; body.receiveShadow = true; g.add(body);
  for (const [y, t] of [[0.78, 0.035], [0.7, 0.014], [0.86, 0.014], [0.45, 0.02], [1.06, 0.02], [1.2, 0.016], [0.12, 0.03], [0.2, 0.014]] as [number, number][]) { const b = new THREE.Mesh(new THREE.TorusGeometry(jarR(y) + 0.004, t, 8, 72), Sd); b.rotation.x = Math.PI / 2; b.position.y = y; g.add(b); }
  // lotus petals: two rings of embossed almond shapes, pointing up at the foot and down at the shoulder
  const petal = new THREE.SphereGeometry(1, 12, 8);
  for (const [y, n, up, h] of [] as [number, number, number, number][]) for (let k = 0; k < n; k++) {
    const a = (k / n) * Math.PI * 2, r = jarR(y), p = new THREE.Mesh(petal, Sd); p.scale.set(0.085, h, 0.03);
    p.scale.z = 0.016; p.position.set(Math.sin(a) * (r + 0.004), y, Math.cos(a) * (r + 0.004)); p.rotation.set(0, a, 0); p.rotateX((y < 0.5 ? -0.5 : 0.45) * up * 0); g.add(p); }
  // a band of little bosses (dots) round the belly
  const dot = new THREE.SphereGeometry(0.022, 6, 5); for (let k = 0; k < 56; k++) { const a = (k / 56) * Math.PI * 2, d = new THREE.Mesh(dot, S); d.position.set(Math.sin(a) * (JAR.r + 0.012), 0.86, Math.cos(a) * (JAR.r + 0.012)); g.add(d); }
  const water = new THREE.Mesh(new THREE.CircleGeometry(JAR.neck - 0.01, 32), new THREE.MeshStandardMaterial({ color: "#1c3a3a", roughness: 0.05, metalness: 0.3 })); water.rotation.x = -Math.PI / 2; water.position.y = 1.36; g.add(water);
  const lid = new THREE.Group(); lid.position.y = JAR.mouthY + 0.02; g.add(lid);
  lid.add(lathe([[0.001, 0.0], [0.4, 0.0], [0.41, 0.03], [0.34, 0.08], [0.22, 0.14], [0.08, 0.17], [0.06, 0.2], [0.1, 0.25], [0.11, 0.3], [0.06, 0.36], [0.001, 0.4]], S));
  for (let k = 0; k < 8; k++) { const a = (k / 8) * Math.PI * 2, p = new THREE.Mesh(petal, Sd); p.scale.set(0.04, 0.07, 0.02); p.position.set(Math.sin(a) * 0.1, 0.27, Math.cos(a) * 0.1); p.rotation.y = a; p.rotateX(0.5); lid.add(p); }
  lid.traverse((o) => { (o as THREE.Mesh).castShadow = true; });
  /** open 0-1 lifts the lid off and to the side; level 0-1 is the water in the neck */
  const set = (open: number, level = 1) => { const a = Math.min(1, open * 2), b = Math.max(0, open * 2 - 1); // up and aside, then down onto the floor beside the jar
    lid.position.set(0.55 * a + 0.75 * b, (JAR.mouthY + 0.02 + 0.35 * Math.sin(a * Math.PI / 2)) * (1 - b), 0.2 * b); lid.rotation.z = -0.5 * a * (1 - b); water.visible = level > 0.02; water.position.y = 1.0 + 0.38 * level; water.scale.setScalar(jarR(water.position.y) / (JAR.neck - 0.01)); };
  g.scale.setScalar(JAR.s); set(0); return { g, lid, water, set };
}

/** the king's cup: a small silver beaker on a foot (0.11 m tall), held in the fist */
export function cup() { const g = new THREE.Group(); g.scale.setScalar(2.2); const c = lathe([[0.001, 0], [0.035, 0], [0.032, 0.01], [0.014, 0.03], [0.014, 0.05], [0.04, 0.07], [0.048, 0.11], [0.044, 0.112], [0.04, 0.075], [0.001, 0.07]], SILVER()); c.castShadow = true; g.add(c); return g; }

/** the water carrier's bag: a whole goat skin, tarred black-brown, fat with water; carried on the back, the neck (spout) forward over the
 *  shoulder. Local: +y up the bag, the spout at +x */
export function mashak() { const g = new THREE.Group(), L = std("#3a281c", 0.55, 0.05), T = std("#c8a870", 0.9);
  // the whole goat skin: a soft lumpy body (a squashed sphere with bulges), four tied-off leg stumps, the neck folded down and tied with cord
  const geo = new THREE.SphereGeometry(0.32, 28, 18), p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = 1 + 0.12 * Math.sin(x * 9 + z * 5) + 0.08 * Math.cos(y * 11 + x * 4) + (y < 0 ? 0.12 : 0) * (-y / 0.32); p.setXYZ(i, x * k, y * k, z * k); }
  geo.computeVertexNormals(); const b = new THREE.Mesh(geo, L); b.scale.set(1.5, 0.95, 0.85); b.castShadow = true; g.add(b);
  for (const [x, z] of [[-0.36, 0.2], [-0.36, -0.2], [0.26, 0.22], [0.26, -0.22]]) { const leg = new THREE.Mesh(new THREE.CapsuleGeometry(0.05, 0.12, 4, 8), L); leg.position.set(x, -0.18, z); leg.rotation.set(z * 1.8, 0, x * 1.2); g.add(leg);
    const tie = new THREE.Mesh(new THREE.TorusGeometry(0.045, 0.012, 5, 10), T); tie.position.copy(leg.position).add(new THREE.Vector3(x * 0.25, -0.08, z * 0.25)); tie.rotation.x = Math.PI / 2; g.add(tie); }
  // the neck: a short soft tube going down-forward, its open end held in the hand
  const neck = new THREE.Mesh(new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(new THREE.Vector3(0.4, 0.06, 0), new THREE.Vector3(0.6, 0.02, 0), new THREE.Vector3(0.62, -0.16, 0)), 10, 0.07, 10), L); g.add(neck);
  const cord = new THREE.Mesh(new THREE.TorusGeometry(0.075, 0.014, 5, 12), T); cord.position.set(0.55, 0.05, 0); cord.rotation.y = Math.PI / 2; g.add(cord);
  const strap = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.022, 5, 24, Math.PI), std("#7a5a32", 0.8)); strap.position.set(0, 0.16, 0); strap.rotation.y = Math.PI / 2; g.add(strap);
  const spout = new THREE.Object3D(); spout.position.set(0.62, -0.2, 0); g.add(spout);
  return { g, spout }; }

/** a pour of clear water from a to the jar mouth: a few glassy strands on the real arc, drops and a white splash ring. flow 0-1 */
export function pour(c1 = "#d8f0f4", c2 = "#f4fbff", o: { ring?: boolean; thin?: number } = {}) {
  const g = new THREE.Group(), W = new THREE.MeshPhysicalMaterial({ color: c1, roughness: 0.05, metalness: 0, transmission: 0.0, transparent: true, opacity: 0.78, clearcoat: 1 }),
    Wf = new THREE.MeshStandardMaterial({ color: c2, roughness: 0.3, transparent: true, opacity: 0.85 });
  const strands: THREE.Mesh[] = []; for (let k = 0; k < 3; k++) { const m = new THREE.Mesh(new THREE.BufferGeometry(), k ? Wf : W); g.add(m); strands.push(m); }
  const drops = Array.from({ length: 20 }, () => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.026, 6, 5), Wf); g.add(m); return m; });
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.028, 6, 20), Wf); ring.rotation.x = Math.PI / 2; g.add(ring);
  /** a: the spout (world), v: the exit velocity (m/s, world), yEnd: the height where it lands */
  const set = (a: THREE.Vector3, v: THREE.Vector3, yEnd: number, f: number, flow: number) => {
    g.visible = flow > 0.02; if (!g.visible) return;
    const tEnd = (v.y + Math.sqrt(Math.max(0, v.y * v.y + 2 * 9.8 * (a.y - yEnd)))) / 9.8, at = (t: number) => a.clone().addScaledVector(v, t).add(new THREE.Vector3(0, -4.9 * t * t, 0));
    strands.forEach((m, k) => { const pts = Array.from({ length: 14 }, (_, i) => { const t = (i / 13) * tEnd, p = at(t); p.x += 0.012 * k * Math.sin(f * 0.9 + i + k); p.z += 0.012 * k * Math.cos(f * 0.7 + i * 1.3); return p; });
      m.geometry.dispose(); m.geometry = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 28, (k ? 0.018 : 0.042) * (o.thin ?? 1) * (0.6 + 0.4 * flow) * (1 - 0.15 * k), 8, false); });
    const land = at(tEnd);
    drops.forEach((m, i) => { const ph = (f * 0.07 + i / drops.length) % 1, ang = i * 2.39, rr = 0.04 + 0.22 * ph; m.position.set(land.x + Math.cos(ang) * rr, land.y + 0.25 * Math.sin(Math.PI * ph), land.z + Math.sin(ang) * rr); m.scale.setScalar(1 - 0.7 * ph); });
    ring.visible = o.ring !== false; ring.position.copy(land).setY(land.y + 0.01); ring.scale.setScalar((0.8 + 0.3 * Math.sin(f * 0.8)) * (o.thin ?? 1)); drops.forEach((m) => m.scale.multiplyScalar(o.thin ?? 1)); return land; };
  return { g, set };
}

/** a chain of links along a polyline (from rodas_barro/utileria.ts) */
export function chain(max = 400) {
  const link = new THREE.TorusGeometry(0.05, 0.016, 5, 10), mat = new THREE.MeshStandardMaterial({ color: "#2e2a28", roughness: 0.45, metalness: 0.7 });
  const im = new THREE.InstancedMesh(link, mat, max); im.castShadow = true; im.frustumCulled = false; const Q = new THREE.Object3D();
  const set = (pts: THREE.Vector3[], phase = 0) => { let n = 0; const step = 0.085;
    for (let s = 0; s < pts.length - 1; s++) { const a = pts[s], b = pts[s + 1], d = b.clone().sub(a), L = d.length(); d.normalize();
      for (let u = ((phase % step) + step) % step; u < L && n < max; u += step) { Q.position.copy(a).addScaledVector(d, u); Q.lookAt(Q.position.clone().add(d)); Q.rotateY(Math.PI / 2); if (n % 2) Q.rotateX(Math.PI / 2); Q.updateMatrix(); im.setMatrixAt(n++, Q.matrix); } }
    im.count = n; im.instanceMatrix.needsUpdate = true; };
  return { im, set };
}

/** a rope sling round a hanging jar: four ropes from the hook down to a ring under the belly */
export function sling() { const g = new THREE.Group(), R = std("#b89a64", 0.9); const ropes: THREE.Mesh[] = [];
  for (let k = 0; k < 4; k++) { const m = new THREE.Mesh(new THREE.BufferGeometry(), R); m.castShadow = true; g.add(m); ropes.push(m); }
  const band = new THREE.Mesh(new THREE.TorusGeometry(JAR.r + 0.02, 0.025, 6, 40), R); band.rotation.x = Math.PI / 2; band.position.y = 0.62; g.add(band);
  /** hook: the hook point in the jar's local space */
  const set = (hook: THREE.Vector3) => ropes.forEach((m, k) => { const a = k * Math.PI / 2 + 0.4, p = new THREE.Vector3(Math.sin(a) * (JAR.r + 0.02), 0.62, Math.cos(a) * (JAR.r + 0.02)), q = new THREE.Vector3(Math.sin(a) * 0.42, 1.2, Math.cos(a) * 0.42);
    m.geometry.dispose(); m.geometry = new THREE.TubeGeometry(new THREE.CatmullRomCurve3([p, q, hook]), 12, 0.02, 5, false); });
  return { g, set }; }

/** a wooden crate (w × h × d) with dark boards; sacks of jute; a brass bowl heaped with red earth */
export function crate(w = 0.9, h = 0.6, d = 0.7, c = "#8a6a44") { const g = new THREE.Group(), M = std(c, 0.85), E = std("#4a3424", 0.9);
  const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), M); b.position.y = h / 2; b.castShadow = b.receiveShadow = true; g.add(b);
  for (const y of [0.06, h - 0.06]) { const s = new THREE.Mesh(new THREE.BoxGeometry(w + 0.02, 0.07, d + 0.02), E); s.position.y = y; g.add(s); } return g; }
export function sack(c = "#b8a070") { const m = new THREE.Mesh(new THREE.SphereGeometry(0.32, 14, 10), std(c, 0.95)); m.scale.set(1.25, 0.62, 0.85); m.position.y = 0.19; m.castShadow = true; return m; }
export function earthBowl() { const g = new THREE.Group(); g.scale.setScalar(2.0);
  g.add(lathe([[0.001, 0], [0.12, 0], [0.2, 0.05], [0.24, 0.12], [0.23, 0.13], [0.18, 0.06], [0.001, 0.04]], std("#d8a440", 0.28, 0.9)));
  const heap = new THREE.Mesh(new THREE.SphereGeometry(0.2, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), std("#d23a1e", 1.0)); heap.scale.y = 0.6; heap.position.y = 0.1; g.add(heap); return g; }

/** the family shrine: a small carved teak pavilion on a stand, gold idols inside, marigold garlands */
export function shrine() { const g = new THREE.Group(), W = std("#5a3220", 0.6), Au = std("#e8b838", 0.3, 0.85), Mg = std("#f28a12", 0.8);
  const stand = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.7, 0.55), W); stand.position.y = 0.35; g.add(stand);
  for (const x of [-0.38, 0.38]) for (const z of [-0.2, 0.2]) { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.7, 8), W); p.position.set(x, 1.05, z); g.add(p); }
  const roof = new THREE.Mesh(new THREE.ConeGeometry(0.62, 0.42, 4), W); roof.rotation.y = Math.PI / 4; roof.position.y = 1.6; roof.scale.z = 0.7; g.add(roof);
  const fin = new THREE.Mesh(new THREE.SphereGeometry(0.06, 10, 8), Au); fin.position.y = 1.85; g.add(fin);
  for (const [x, s] of [[-0.18, 0.8], [0, 1], [0.18, 0.8]] as [number, number][]) { const id = lathe([[0.001, 0], [0.06, 0], [0.05, 0.08], [0.07, 0.16], [0.04, 0.24], [0.05, 0.3], [0.001, 0.36]], Au, 16); id.position.set(x, 0.7, 0.05); id.scale.setScalar(s); g.add(id); }
  for (let k = 0; k < 18; k++) { const m = new THREE.Mesh(new THREE.SphereGeometry(0.035, 6, 5), Mg); const t = k / 17; m.position.set(-0.4 + 0.8 * t, 1.33 - 0.12 * Math.sin(Math.PI * t), 0.28); g.add(m); }
  g.traverse((o) => { (o as THREE.Mesh).castShadow = true; }); return g; }

/** the long-handled brass ladle (a deep bowl on a 1.1 m stick); local: the hand grip at the origin, the stick along +x, the bowl at +x 1.1 */
export function ladle() { const g = new THREE.Group(), Br = std("#d8a848", 0.3, 0.9);
  const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, 1.1, 8), Br); stick.rotation.z = Math.PI / 2; stick.position.x = 0.55; g.add(stick);
  const bowl = lathe([[0.001, -0.08], [0.07, -0.07], [0.1, -0.02], [0.1, 0.03], [0.095, 0.03], [0.001, -0.05]], Br, 20); bowl.scale.setScalar(1.5); bowl.position.x = 1.13; g.add(bowl);
  const tip = new THREE.Object3D(); tip.position.set(1.22, 0.03, 0); g.add(tip); g.traverse((o) => { (o as THREE.Mesh).castShadow = true; }); return { g, tip }; }
/** a brass plate (thali) with rice, a sweet and fruit */
export function thali() { const g = new THREE.Group(); g.add(lathe([[0.001, 0], [0.2, 0], [0.22, 0.03], [0.21, 0.032], [0.001, 0.01]], std("#d8a848", 0.3, 0.9), 24));
  const rice = new THREE.Mesh(new THREE.SphereGeometry(0.07, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2), std("#f8f4e8", 0.9)); rice.position.set(0.05, 0.01, 0); g.add(rice);
  for (const [x, z, c] of [[-0.08, 0.06, "#f0a020"], [-0.06, -0.08, "#d83a2a"], [0.1, -0.1, "#8ac83a"]] as [number, number, string][]) { const b = new THREE.Mesh(new THREE.SphereGeometry(0.035, 8, 6), std(c, 0.7)); b.position.set(x, 0.035, z); g.add(b); }
  g.scale.setScalar(1.6); return g; }
/** the waiter's glass jug of water with a label WATER */
export function jug() { const g = new THREE.Group(); const lab = (() => { const cv = document.createElement("canvas"); cv.width = 1024; cv.height = 96; const c = cv.getContext("2d")!; c.fillStyle = "#f8f2e2"; c.fillRect(0, 0, 1024, 96); c.strokeStyle = "#1e3a6a"; c.lineWidth = 6; c.strokeRect(-10, 6, 1044, 84);
    c.fillStyle = "#1e3a6a"; c.font = "bold 58px Georgia"; c.textAlign = "center"; c.textBaseline = "middle"; [128, 384, 640, 896].forEach((x) => c.fillText("WATER", x, 52)); const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t; })();
  g.add(lathe([[0.001, 0], [0.09, 0], [0.11, 0.08], [0.1, 0.2], [0.07, 0.27], [0.075, 0.3], [0.001, 0.28]], new THREE.MeshPhysicalMaterial({ color: "#e8f4fa", roughness: 0.05, transparent: true, opacity: 0.5, clearcoat: 1 }), 20));
  const wat = lathe([[0.001, 0.01], [0.085, 0.01], [0.1, 0.08], [0.095, 0.18], [0.001, 0.18]], std("#a8d0e0", 0.1), 20); g.add(wat);
  const l = new THREE.Mesh(new THREE.CylinderGeometry(0.107, 0.107, 0.07, 32, 1, true), new THREE.MeshStandardMaterial({ map: lab, roughness: 0.7 })); l.position.y = 0.13; g.add(l);
  const h = new THREE.Mesh(new THREE.TorusGeometry(0.06, 0.012, 6, 12, Math.PI), new THREE.MeshPhysicalMaterial({ color: "#e8f4fa", roughness: 0.05, transparent: true, opacity: 0.6 })); h.position.set(-0.11, 0.16, 0); h.rotation.z = Math.PI / 2; g.add(h);
  const lip = new THREE.Object3D(); lip.position.set(0.09, 0.3, 0); g.add(lip); g.scale.setScalar(1.5); return { g, lip }; }
/** a small hammer (handle along +y from the grip) */
export function hammer() { const g = new THREE.Group(); const h = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.016, 0.3, 6), std("#8a5a32", 0.8)); h.position.y = 0.12; g.add(h);
  const hd = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.04, 0.04), std("#3a3a3e", 0.4, 0.8)); hd.position.y = 0.27; g.add(hd); return g; }
/** the scroll of the five conditions: a cream sheet between two rods; icons pop in one by one (a cow crossed out, the idols, earth, a plate, a drop) */
export function scroll() { const g = new THREE.Group(); const icons = (n: number) => { const cv = document.createElement("canvas"); cv.width = 256; cv.height = 512; const c = cv.getContext("2d")!; c.fillStyle = "#f4e8c8"; c.fillRect(0, 0, 256, 512);
    c.strokeStyle = "#b8302a"; c.lineWidth = 6; c.strokeRect(12, 12, 232, 488); const draw = [
      () => { c.fillStyle = "#6a4a2e"; c.beginPath(); c.ellipse(128, 60, 50, 26, 0, 0, 7); c.fill(); c.beginPath(); c.arc(80, 48, 18, 0, 7); c.fill(); c.strokeStyle = "#c8202a"; c.lineWidth = 12; c.beginPath(); c.moveTo(70, 20); c.lineTo(190, 100); c.moveTo(190, 20); c.lineTo(70, 100); c.stroke(); },
      () => { c.fillStyle = "#e8b838"; for (const x of [92, 128, 164]) { c.beginPath(); c.arc(x, 160, 14, 0, 7); c.fill(); c.fillRect(x - 12, 172, 24, 36); } },
      () => { c.fillStyle = "#c8341c"; c.beginPath(); c.ellipse(128, 268, 70, 22, 0, Math.PI, 0); c.fill(); c.fillRect(58, 266, 140, 8); },
      () => { c.fillStyle = "#d8a848"; c.beginPath(); c.ellipse(128, 360, 64, 18, 0, 0, 7); c.fill(); c.fillStyle = "#f8f4e8"; c.beginPath(); c.arc(128, 352, 18, 0, 7); c.fill(); },
      () => { c.fillStyle = "#2a7ab8"; c.beginPath(); c.moveTo(128, 410); c.quadraticCurveTo(170, 470, 128, 484); c.quadraticCurveTo(86, 470, 128, 410); c.fill(); } ];
    for (let i = 0; i < n; i++) draw[i](); const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t; };
  const maps = [0, 1, 2, 3, 4, 5].map(icons), sheetM = new THREE.MeshStandardMaterial({ map: maps[0], roughness: 0.9, side: THREE.DoubleSide });
  const sheet = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.84), sheetM); g.add(sheet);
  const rods = [1, -1].map((s) => { const r = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.5, 8), std("#8a4a22", 0.6)); r.rotation.z = Math.PI / 2; r.position.y = s * 0.42; g.add(r); return r; });
  /** k 0-1 unrolls (top rod fixed, the sheet grows down); n icons shown */
  const set = (k: number, n: number) => { const kk = Math.max(0.03, k); sheet.scale.y = kk; sheet.position.y = 0.42 - 0.42 * kk; rods[1].position.y = 0.42 - 0.84 * kk; sheetM.map = maps[Math.max(0, Math.min(5, n))];
    const uv = sheet.geometry.attributes.uv as THREE.BufferAttribute; for (let i = 0; i < uv.count; i++) uv.setY(i, i < 2 ? 1 : 1 - kk); uv.needsUpdate = true; };
  return { g, set }; }
/** the letter from London: cream paper; the back with a red wax seal, the front with a gold crown and CORONATION 1902 */
export function letter() { const g = new THREE.Group(); const tex = (front: boolean) => { const cv = document.createElement("canvas"); cv.width = 256; cv.height = 192; const c = cv.getContext("2d")!; c.fillStyle = "#f6ecd4"; c.fillRect(0, 0, 256, 192);
    if (front) { c.fillStyle = "#e8b838"; c.beginPath(); c.moveTo(78, 110); c.lineTo(70, 50); c.lineTo(100, 80); c.lineTo(128, 40); c.lineTo(156, 80); c.lineTo(186, 50); c.lineTo(178, 110); c.closePath(); c.fill(); c.fillStyle = "#c8202a"; for (const x of [100, 128, 156]) { c.beginPath(); c.arc(x, 96, 7, 0, 7); c.fill(); }
      c.fillStyle = "#2a2a3a"; c.font = "bold 22px Georgia"; c.textAlign = "center"; c.fillText("CORONATION", 128, 142); c.fillText("1902", 128, 168); }
    else { c.strokeStyle = "#c8b898"; c.lineWidth = 3; c.beginPath(); c.moveTo(0, 0); c.lineTo(128, 100); c.lineTo(256, 0); c.stroke(); c.fillStyle = "#a81a22"; c.beginPath(); c.arc(128, 100, 26, 0, 7); c.fill(); c.fillStyle = "#c82a30"; c.beginPath(); c.arc(124, 96, 14, 0, 7); c.fill(); }
    const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t; };
  for (const [fr, a] of [[true, 0], [false, Math.PI]] as [boolean, number][]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.315), new THREE.MeshStandardMaterial({ map: tex(fr), roughness: 0.9 })); m.rotation.y = a; g.add(m); } return g; }
/** an oil lamp on a brass stand (deepa), the flame a child */
export function deepa() { const g = new THREE.Group(), Br = std("#d8a848", 0.3, 0.9); g.add(lathe([[0.001, 0], [0.16, 0], [0.04, 0.06], [0.03, 0.9], [0.12, 0.98], [0.14, 1.02], [0.001, 1.0]], Br, 16)); return g; }

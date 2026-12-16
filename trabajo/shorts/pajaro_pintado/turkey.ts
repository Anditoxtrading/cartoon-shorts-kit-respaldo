// pajaro_pintado · THE TURKEY: the fat bird model in brown with a wattle and a snood, and a fan tail of 17 + 13 painted feathers.
// open 0 = folded behind, 1 = the fan that covers the street. `wash` 0..1 = how much of the paint the rain has taken away.
import * as THREE from "three";
import { inkOutline } from "../../kit/ink";
import { birdRig, type BirdState } from "./bird";
const FAN = ["#e5432f", "#ffb21c", "#ffd21c", "#2eb26a", "#1fb5c4", "#2f6fd0", "#7a4bd0", "#e062b0"], BROWN = new THREE.Color("#7a5340"), BROWN2 = new THREE.Color("#5d3c30");
const feather = (L: number, W: number) => { const s = new THREE.Shape(); s.moveTo(-0.02, 0); s.bezierCurveTo(-W * 0.35, L * 0.4, -W * 0.5, L * 0.62, -W * 0.5, L * 0.8); s.bezierCurveTo(-W * 0.5, L * 0.95, -W * 0.25, L, 0, L); s.bezierCurveTo(W * 0.25, L, W * 0.5, L * 0.95, W * 0.5, L * 0.8); s.bezierCurveTo(W * 0.5, L * 0.62, W * 0.35, L * 0.4, 0.02, 0); s.closePath(); return new THREE.ExtrudeGeometry(s, { depth: 0.02, bevelEnabled: false, curveSegments: 10 }); };
export type TurkeyState = BirdState & { open: number; wash?: number };
export const turkeyRig = () => {
  const b = birdRig({ base: "#7a5340", dark: "#5a382c", breast: "#a87d5c", beak: "#e8b04a", seed: 77, paintCol: "#1fb5c4", paintCol2: "#e062b0" });
  const red = new THREE.MeshStandardMaterial({ color: "#d9322b", roughness: 0.5 }), extra = new THREE.Group(), add = (g: THREE.BufferGeometry, p: [number, number, number], s: [number, number, number]) => { const m = new THREE.Mesh(g, red); m.position.set(...p); m.scale.set(...s); m.castShadow = true; extra.add(m); };
  add(new THREE.SphereGeometry(0.07, 16, 12), [0.03, 0.6, 0.4], [0.8, 1.9, 0.8]); add(new THREE.SphereGeometry(0.045, 14, 10), [0.055, 0.74, 0.46], [0.7, 2.1, 0.8]); inkOutline(extra, { width: 0.012, min: 1.6, max: 5 }); b.g.add(extra);
  const fan = new THREE.Group(); fan.position.set(0, 0.3, -0.3); b.g.add(fan); const list: { p: THREE.Group; a: number; m: THREE.MeshStandardMaterial; col: THREE.Color; eye: THREE.MeshStandardMaterial[]; k: number }[] = [];
  const ring = (n: number, L: number, W: number, z: number, off: number, span: number) => { const G = feather(L, W); for (let i = 0; i < n; i++) { const u = n > 1 ? i / (n - 1) : 0.5, col = new THREE.Color(FAN[(i + off) % FAN.length]), m = new THREE.MeshStandardMaterial({ color: col.clone(), roughness: 0.55, emissive: col.clone(), emissiveIntensity: 0.18 }), p = new THREE.Group(), f = new THREE.Mesh(G, m); f.castShadow = true; f.position.z = z + 0.004 * (i % 2); p.add(f);
      const eye: THREE.MeshStandardMaterial[] = []; for (const [r, c, dz] of [[W * 0.3, "#fff1c8", 0.024], [W * 0.2, FAN[(i + off + 4) % FAN.length], 0.032], [W * 0.09, "#2a1a3a", 0.04]] as [number, string, number][]) { const em = new THREE.MeshStandardMaterial({ color: c, roughness: 0.6 }), e = new THREE.Mesh(new THREE.CircleGeometry(r, 20), em); e.userData.noInk = true; e.userData.col = c; e.position.set(0, L * 0.82, z + dz); p.add(e); eye.push(em); (em.userData as { c: THREE.Color }).c = new THREE.Color(c); }
      fan.add(p); list.push({ p, a: -span + 2 * span * u, m, col, eye, k: i }); } };
  ring(17, 2.1, 0.46, -0.1, 0, 1.75); ring(13, 1.35, 0.4, 0.0, 3, 1.6); inkOutline(fan, { width: 0.014, min: 1.6, max: 5 });
  return { g: b.g, set: (s: TurkeyState) => { b.set(s); const o = s.open, w = s.wash ?? 0; list.forEach((f) => { const q = Math.max(0, o); f.p.rotation.z = -f.a * (0.16 + 0.84 * q); f.p.scale.set(0.45 + 0.55 * q, 0.27 + 0.73 * q, 1); f.p.rotation.x = -0.5 * (1 - q);
      f.m.color.copy(f.col).lerp(f.k % 2 ? BROWN : BROWN2, w); f.m.emissive.copy(f.m.color); f.eye.forEach((e) => e.color.copy((e.userData as { c: THREE.Color }).c).lerp(BROWN2, w)); }); } };
};

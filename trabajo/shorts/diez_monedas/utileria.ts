// Las diez monedas · PROPS, with the kit's ink outline. Coins are drawn ×2.5 so they read in a vertical medium shot (MEJORAS 19).
import * as THREE from "three";
import { inkOutline } from "../../kit/ink";
import { fire, type Fire } from "./fuego";
import { M, flatMat } from "./mundo";

export const COIN_R = 0.07; // drawn radius (a real mon is ~1.2 cm: ×2.5 of the "readable" size used in close shots)
const coinGeo = (() => { let g: THREE.BufferGeometry | null = null; return () => {
  if (g) return g; const s = new THREE.Shape(); s.absarc(0, 0, COIN_R, 0, Math.PI * 2, false); const h = new THREE.Path(), q = COIN_R * 0.28; h.moveTo(-q, -q); h.lineTo(q, -q); h.lineTo(q, q); h.lineTo(-q, q); h.lineTo(-q, -q); s.holes.push(h);
  g = new THREE.ExtrudeGeometry(s, { depth: 0.008, bevelEnabled: true, bevelSize: 0.004, bevelThickness: 0.003, bevelSegments: 2, curveSegments: 28 }); g.translate(0, 0, -0.004); g.rotateX(-Math.PI / 2); return g; }; })();
const coinMat = (() => { let m: THREE.MeshStandardMaterial | null = null; return () => (m ??= new THREE.MeshStandardMaterial({ color: "#e0b050", roughness: 0.35, metalness: 0.5, emissive: "#d89a30", emissiveIntensity: 0.9, side: THREE.DoubleSide })); })();
/** one mon: a round bronze coin with a square hole, lying flat (y up) */
export function coin() { const g = new THREE.Group(); const m = new THREE.Mesh(coinGeo(), coinMat()); m.castShadow = true; g.add(m); inkOutline(g, { width: 0.004, min: 1.0, max: 2.5 });
  // drawn in the transparent pass after the water (renderOrder only orders inside one pass): the coin reads through the surface
  g.traverse((o) => { const q = o as THREE.Mesh; if (!q.isMesh) return; q.material = (q.material as THREE.Material).clone(); (q.material as THREE.Material).transparent = true; (q.material as THREE.Material).depthTest = false; q.renderOrder = 56; }); return g; }
/** after the water or not: under water coins draw on top (depthTest off); in the air they are ordinary */
export const overWater = (c: THREE.Object3D, on: boolean) => c.traverse((o) => { const q = o as THREE.Mesh; if (!q.isMesh) return; const m = q.material as THREE.Material; m.depthTest = !on; q.renderOrder = on ? 56 : 8; });
/** a glint sprite for a coin seen under the water */
const glintTex = (() => { let t: THREE.Texture | null = null; return () => { if (t) return t; const cv = document.createElement("canvas"); cv.width = cv.height = 64; const c = cv.getContext("2d")!; const gr = c.createRadialGradient(32, 32, 0, 32, 32, 32);
  gr.addColorStop(0, "rgba(255,236,170,1)"); gr.addColorStop(0.25, "rgba(255,200,90,.5)"); gr.addColorStop(1, "rgba(255,160,60,0)"); c.fillStyle = gr; c.fillRect(0, 0, 64, 64);
  t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t; }; })();
export function glint(s = 0.16) { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: glintTex(), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false })); sp.scale.setScalar(s); sp.renderOrder = 53; return sp; }

const coreTex = (() => { let t: THREE.Texture | null = null; return () => { if (t) return t; const cv = document.createElement("canvas"); cv.width = 64; cv.height = 128; const c = cv.getContext("2d")!;
  const gr = c.createRadialGradient(32, 84, 2, 32, 76, 46); gr.addColorStop(0, "rgba(255,248,210,1)"); gr.addColorStop(0.35, "rgba(255,190,80,.9)"); gr.addColorStop(1, "rgba(255,110,30,0)");
  c.fillStyle = gr; c.beginPath(); c.moveTo(32, 4); c.quadraticCurveTo(62, 70, 32, 124); c.quadraticCurveTo(2, 70, 32, 4); c.fill(); t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t; }; })();
/** a pine torch: a split-pine bundle bound with cord, burning at the top. Origin at the grip; it points up +y. */
export type Torch = { g: THREE.Group; flame: Fire; top: () => THREE.Vector3 };
export function torch(len = 0.95, lit = true): Torch {
  const g = new THREE.Group(), pine = flatMat("#7a5030", 0.9), cord = flatMat("#d8c890", 0.9);
  for (let k = 0; k < 5; k++) { const s = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.024, len, 5), pine); s.position.set(Math.cos(k * 1.3) * 0.022, len * 0.3, Math.sin(k * 1.3) * 0.022); s.rotation.set(Math.sin(k) * 0.04, 0, Math.cos(k) * 0.04); g.add(s); }
  for (const y of [0.05, len * 0.5]) { const t = new THREE.Mesh(new THREE.TorusGeometry(0.045, 0.012, 4, 12), cord); t.rotation.x = Math.PI / 2; t.position.y = y; g.add(t); }
  const char = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 6), flatMat("#2a1a10", 1)); char.scale.y = 1.4; char.position.y = len * 0.8; g.add(char);
  inkOutline(g, { width: 0.006, min: 1.0, max: 3 });
  const flame = fire(0.42, 0.24, { tongues: 3, glow: 0.7 }); flame.g.position.y = len * 0.8; g.add(flame.g); flame.power(lit ? 1 : 0);
  // a flame core that always faces the lens: from above the crossed tongues go thin
  const core = new THREE.Sprite(new THREE.SpriteMaterial({ map: coreTex(), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false })); core.scale.set(0.2, 0.34, 1); core.position.y = len * 0.8 + 0.15; core.renderOrder = 6; flame.g.add(core); core.position.y = 0.15;
  return { g, flame, top: () => g.localToWorld(new THREE.Vector3(0, len * 0.85, 0)) };
}
/** a bundle of unlit torches carried at the side: thin pine sticks fanned a little, dark resin heads at the top */
export function bundle(n = 6) { const g = new THREE.Group(), pine = flatMat("#9a6a3a", 0.9), resin = flatMat("#2a1a10", 0.7), cord = flatMat("#e0d09a", 0.9);
  for (let k = 0; k < n; k++) { const a = (k - (n - 1) / 2) * 0.07, s = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.018, 0.85, 5), pine); s.rotation.z = a; s.position.set(Math.sin(a) * 0.42 + (k % 2) * 0.01, 0, (k % 2) * 0.03); g.add(s);
    const h = new THREE.Mesh(new THREE.SphereGeometry(0.03, 7, 5), resin); h.scale.y = 1.6; h.position.set(Math.sin(a) * 0.85, 0.43, (k % 2) * 0.03); g.add(h); }
  const t = new THREE.Mesh(new THREE.TorusGeometry(0.06, 0.012, 4, 14), cord); t.rotation.x = Math.PI / 2; t.position.y = -0.2; t.scale.set(1.4, 0.6, 1); g.add(t);
  inkOutline(g, { width: 0.005, min: 1.0, max: 3 }); return g; }
/** the cloth purse on a cord */
export function purse(open = false) { const g = new THREE.Group(), m = new THREE.MeshStandardMaterial({ color: "#6a4a7a", roughness: 0.85 });
  const bag = new THREE.Mesh(new THREE.SphereGeometry(0.09, 14, 10), m); bag.scale.set(1, 1.2, 0.8); g.add(bag);
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(open ? 0.06 : 0.025, 0.045, 0.06, 10, 1, open), m); neck.position.y = 0.11; g.add(neck);
  inkOutline(g, { width: 0.006, min: 1.0, max: 3 }); return g; }
/** the judge's supper: a low black table, a tiny dish with a mound of salt, one dried fish on a plate, a cup of hot water */
export function supper() { const g = new THREE.Group(), lac = flatMat("#2a1a18", 0.35);
  const top = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.04, 0.44), lac); top.position.y = 0.3; top.castShadow = top.receiveShadow = true; g.add(top);
  const skirt = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.2, 0.02), lac); skirt.position.set(0, 0.2, 0.21); skirt.castShadow = true; g.add(skirt);
  for (const [a, b] of [[-0.27, -0.18], [0.27, -0.18], [-0.27, 0.18], [0.27, 0.18]]) { const l = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.29, 0.04), lac); l.position.set(a, 0.145, b); g.add(l); }
  const dish = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.045, 0.02, 18), flatMat("#e8e0d0", 0.5)); dish.position.set(-0.15, 0.33, 0.06); g.add(dish);
  const salt = new THREE.Mesh(new THREE.ConeGeometry(0.035, 0.04, 14), flatMat("#fafaf6", 0.9)); salt.position.set(-0.15, 0.36, 0.06); g.add(salt);
  const plate = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.1, 0.015, 22), flatMat("#d8d0c0", 0.5)); plate.scale.set(1.1, 1, 0.7); plate.position.set(0.12, 0.33, 0.02); g.add(plate);
  const fsh = new THREE.Shape(); fsh.moveTo(-0.13, 0); fsh.quadraticCurveTo(-0.05, 0.05, 0.08, 0.02); fsh.lineTo(0.14, 0.045); fsh.lineTo(0.13, -0.04); fsh.lineTo(0.08, -0.015); fsh.quadraticCurveTo(-0.05, -0.04, -0.13, 0);
  const fish = new THREE.Mesh(new THREE.ExtrudeGeometry(fsh, { depth: 0.02, bevelEnabled: true, bevelSize: 0.005, bevelThickness: 0.005, bevelSegments: 1 }), flatMat("#b8945e", 0.55, 0.15)); fish.rotation.set(-0.5, 0, 0.05); fish.position.set(0.12, 0.36, 0.04); fish.scale.setScalar(0.85); fish.name = "fish"; g.add(fish);
  const eye = new THREE.Mesh(new THREE.SphereGeometry(0.008, 6, 5), flatMat("#1a1410", 0.4)); eye.position.set(-0.075, 0.365, 0.06); eye.name = "fish"; g.add(eye);
  const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.03, 0.06, 16), flatMat("#6a4a3a", 0.6)); cup.position.set(0.22, 0.35, -0.12); g.add(cup);
  const chop = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.008, 0.008), flatMat("#c8a070", 0.7)); chop.position.set(-0.05, 0.325, 0.16); chop.rotation.y = 0.1; g.add(chop); const c2 = chop.clone(); c2.position.z = 0.175; g.add(c2);
  inkOutline(g, { width: 0.005, min: 1.0, max: 3 }); return g; }
/** a river stone the size of a fist */
export function stone() { const g = new THREE.Group(); const m = new THREE.Mesh(new THREE.IcosahedronGeometry(0.09, 1), M.rock()); m.scale.set(1.2, 0.8, 1); g.add(m); inkOutline(g, { width: 0.005, min: 1, max: 3 }); return g; }
/** an old straw sandal (zori), dripping */
export function sandal() { const g = new THREE.Group(), st = flatMat("#8a7448", 0.95);
  const sole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.055, 0.025, 16), st); sole.scale.set(1, 1, 2.2); g.add(sole);
  const th = new THREE.Mesh(new THREE.TorusGeometry(0.05, 0.01, 4, 12, Math.PI), flatMat("#5a2a2a", 0.8)); th.position.set(0, 0.012, 0.03); th.rotation.y = Math.PI / 2; g.add(th);
  const wd = new THREE.Mesh(new THREE.ConeGeometry(0.03, 0.12, 5), flatMat("#2e5a3a", 0.8)); wd.position.set(0.02, -0.05, -0.08); wd.rotation.x = Math.PI; g.add(wd);
  inkOutline(g, { width: 0.005, min: 1, max: 3 }); return g; }
/** a broken clay pot with a jagged rim */
export function pot() { const g = new THREE.Group(); const pts: THREE.Vector2[] = [[0.001, 0], [0.07, 0], [0.11, 0.06], [0.12, 0.13], [0.09, 0.19], [0.085, 0.2]].map(([r, y]) => new THREE.Vector2(r, y));
  const geo = new THREE.LatheGeometry(pts, 22, 0, Math.PI * 1.45); const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: "#a8583a", roughness: 0.85, side: THREE.DoubleSide })); g.add(m);
  inkOutline(g, { width: 0.005, min: 1, max: 3 }); return g; }
/** a frog: a squashed green body with two big eyes that face the lens (the kit's O eyes, drawn on) */
export function frog() { const g = new THREE.Group(), gm = flatMat("#5aa040", 0.6), wh = new THREE.MeshBasicMaterial({ color: "#ffffff" }), bk = new THREE.MeshBasicMaterial({ color: "#1a1410" });
  const b = new THREE.Mesh(new THREE.SphereGeometry(0.09, 14, 10), gm); b.scale.set(1.2, 0.7, 1); g.add(b);
  for (const s of [-1, 1]) { const e = new THREE.Mesh(new THREE.SphereGeometry(0.035, 10, 8), gm); e.position.set(s * 0.045, 0.06, 0.04); g.add(e);
    const w = new THREE.Mesh(new THREE.CircleGeometry(0.026, 14), wh); w.position.set(s * 0.045, 0.065, 0.075); g.add(w); const p = new THREE.Mesh(new THREE.CircleGeometry(0.012, 10), bk); p.position.set(s * 0.045, 0.062, 0.077); g.add(p);
    const leg = new THREE.Mesh(new THREE.SphereGeometry(0.04, 8, 6), gm); leg.scale.set(1.4, 0.5, 0.8); leg.position.set(s * 0.09, -0.04, -0.02); g.add(leg); }
  inkOutline(g, { width: 0.005, min: 1, max: 3 }); return g; }
/** a small red crab with its claws open */
export function crab() { const g = new THREE.Group(), r = flatMat("#d8402a", 0.6), bk = new THREE.MeshBasicMaterial({ color: "#1a1410" });
  const b = new THREE.Mesh(new THREE.SphereGeometry(0.05, 12, 8), r); b.scale.set(1.3, 0.6, 1); g.add(b);
  for (const s of [-1, 1]) { const c = new THREE.Mesh(new THREE.SphereGeometry(0.025, 8, 6), r); c.scale.set(1.2, 0.8, 0.6); c.position.set(s * 0.08, 0.03, 0.02); g.add(c);
    for (let k = 0; k < 3; k++) { const l = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.07, 4), r); l.rotation.z = s * (1.0 + k * 0.25); l.position.set(s * 0.06, -0.02, -0.02 + k * 0.02); g.add(l); }
    const e = new THREE.Mesh(new THREE.SphereGeometry(0.01, 6, 5), bk); e.position.set(s * 0.02, 0.04, 0.04); g.add(e); }
  inkOutline(g, { width: 0.004, min: 1, max: 2.5 }); return g; }
/** a heap of coins in a palm */
export function coinPile(n = 9) { const g = new THREE.Group(); for (let i = 0; i < n; i++) { const c = coin(); c.position.set(Math.sin(i * 2.4) * 0.05 * Math.min(1, i / 3), 0.012 * i * 0.6, Math.cos(i * 2.4) * 0.05 * Math.min(1, i / 3)); c.rotation.set(Math.sin(i) * 0.3, i, Math.cos(i) * 0.3); g.add(c); } return g; }
export { M };

/** the dried fish alone, in a hand (held by the tail, head down) */
export function fishProp() { const g = new THREE.Group(); const fsh = new THREE.Shape(); fsh.moveTo(-0.13, 0); fsh.quadraticCurveTo(-0.05, 0.05, 0.08, 0.02); fsh.lineTo(0.14, 0.045); fsh.lineTo(0.13, -0.04); fsh.lineTo(0.08, -0.015); fsh.quadraticCurveTo(-0.05, -0.04, -0.13, 0);
  const m = new THREE.Mesh(new THREE.ExtrudeGeometry(fsh, { depth: 0.02, bevelEnabled: true, bevelSize: 0.005, bevelThickness: 0.005, bevelSegments: 1 }), flatMat("#b8945e", 0.55, 0.15)); m.position.x = -0.13; g.add(m);
  const e = new THREE.Mesh(new THREE.SphereGeometry(0.009, 6, 5), flatMat("#1a1410", 0.4)); e.position.set(-0.22, 0.005, 0.026); g.add(e); g.scale.setScalar(1.25); inkOutline(g, { width: 0.005, min: 1, max: 3 }); return g; }

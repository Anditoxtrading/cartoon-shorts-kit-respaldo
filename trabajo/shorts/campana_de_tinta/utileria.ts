// La campana · PROPS that move: the roll of red silk, the big ink brush, the drums, the carrying pole and its trestles,
// the hand burner with incense, the ink on a fist, the glow of the one clean hand, the temple on the hill with its glint.
import * as THREE from "three";
import { inkOutline } from "../../kit/ink";
import { M, roof } from "./yamen";
import { bronze } from "./salon";

const mesh = (geo: THREE.BufferGeometry, m: THREE.Material, x = 0, y = 0, z = 0) => { const me = new THREE.Mesh(geo, m); me.position.set(x, y, z); me.castShadow = me.receiveShadow = true; return me; };
const outlined = (g: THREE.Object3D) => { inkOutline(g, { width: 0.012, min: 1.4, max: 4 }); return g; };

/** a roll of red silk: the bolt (along x) with a loose end hanging */
export const silkRoll = () => { const g = new THREE.Group(), red = new THREE.MeshStandardMaterial({ color: "#c8302c", roughness: 0.4 });
  g.add(mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.42, 20), red).rotateZ(Math.PI / 2));
  for (const s of [1, -1]) g.add(mesh(new THREE.CylinderGeometry(0.072, 0.072, 0.02, 20), new THREE.MeshStandardMaterial({ color: "#e8b84a", roughness: 0.5 }), s * 0.2, 0, 0).rotateZ(Math.PI / 2));
  const tail = new THREE.Mesh(new THREE.PlaneGeometry(0.34, 0.22), new THREE.MeshStandardMaterial({ color: "#c8302c", roughness: 0.4, side: THREE.DoubleSide })); tail.position.set(0, -0.1, 0.075); tail.rotation.x = 0.25; g.add(tail);
  return outlined(g); };

/** the judge's big brush: a bamboo handle and a fat tuft, its tip black with ink; origin at the grip, +y along the handle */
export const brush = () => { const g = new THREE.Group();
  g.add(mesh(new THREE.CylinderGeometry(0.018, 0.02, 0.62, 10), M.bamboo(), 0, 0.12, 0));
  g.add(mesh(new THREE.CylinderGeometry(0.03, 0.026, 0.05, 12), new THREE.MeshStandardMaterial({ color: "#2a1a10", roughness: 0.5 }), 0, -0.2, 0));
  g.add(mesh(new THREE.LatheGeometry([[0.001, 0], [0.04, -0.02], [0.05, -0.08], [0.035, -0.15], [0.001, -0.2]].map(([r, y]) => new THREE.Vector2(r, y)), 16), new THREE.MeshStandardMaterial({ color: "#0c0a0a", roughness: 0.25 }), 0, -0.22, 0));
  return outlined(g); };

/** a barrel drum on a sling, red with brass nails and two pale heads; origin at its centre, axis along x */
export const drum = () => { const g = new THREE.Group();
  g.add(mesh(new THREE.LatheGeometry([[0.2, -0.22], [0.24, -0.1], [0.25, 0], [0.24, 0.1], [0.2, 0.22]].map(([r, y]) => new THREE.Vector2(r, y)), 24), M.red()).rotateZ(Math.PI / 2));
  for (const s of [1, -1]) g.add(mesh(new THREE.CircleGeometry(0.2, 24), new THREE.MeshStandardMaterial({ color: "#efe2c6", roughness: 0.8, side: THREE.DoubleSide }), s * 0.222, 0, 0).rotateY(Math.PI / 2));
  return outlined(g); };
/** a drumstick: origin at the grip, +y along it */
export const stick = () => outlined((() => { const g = new THREE.Group(); g.add(mesh(new THREE.CylinderGeometry(0.012, 0.014, 0.34, 6), M.wood(), 0, 0.13, 0)); g.add(mesh(new THREE.SphereGeometry(0.026, 8, 6), new THREE.MeshStandardMaterial({ color: "#c8302c" }), 0, 0.3, 0)); return g; })());

/** the carrying pole (along x, length L) with the bell hanging from its middle by a cord */
export const poleBell = (L = 2.2, bellObj: THREE.Object3D) => { const g = new THREE.Group();
  g.add(mesh(new THREE.CylinderGeometry(0.035, 0.035, L, 10), M.bamboo()).rotateZ(Math.PI / 2));
  g.add(mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.2, 5), new THREE.MeshStandardMaterial({ color: "#c83a2a" }), 0, -0.1, 0));
  bellObj.position.set(0, -0.2, 0); g.add(bellObj); return g; };
/** a trestle to set the pole on: two crossed legs */
export const trestle = (h = 1.15) => { const g = new THREE.Group(); for (const s of [1, -1]) g.add(mesh(new THREE.BoxGeometry(0.06, h * 1.1, 0.06), M.wood(), 0, h / 2, 0).rotateX(s * 0.32)); return g; };

/** a hand burner on a short chain: a small bronze bowl with a lid and incense smoke */
export const handBurner = () => { const g = new THREE.Group(), B = bronze();
  g.add(mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.22, 4), new THREE.MeshStandardMaterial({ color: "#3a2e22", metalness: 0.6 }), 0, -0.11, 0));
  g.add(mesh(new THREE.LatheGeometry([[0.001, -0.3], [0.08, -0.29], [0.1, -0.24], [0.09, -0.2], [0.05, -0.17], [0.001, -0.15]].map(([r, y]) => new THREE.Vector2(r, y)), 18), B));
  const sm = new THREE.MeshStandardMaterial({ color: "#e2dee8", roughness: 1, transparent: true, opacity: 0.12, depthWrite: false }), smoke = new THREE.Group(); smoke.name = "smoke"; g.add(smoke);
  for (let k = 0; k < 7; k++) { const b = new THREE.Mesh(new THREE.SphereGeometry(0.03 + 0.012 * k, 10, 8), sm); b.position.set(0.02 * Math.sin(k * 1.3), -0.12 + 0.08 * k, 0); b.scale.set(1, 1.8, 1); smoke.add(b); }
  return g; };

/** ink on a fist: a glossy black blob that hugs the kit's round fist (radius in metres) */
export const inkFist = (r = 0.06) => { const m = new THREE.Mesh(new THREE.SphereGeometry(r, 18, 12), new THREE.MeshStandardMaterial({ color: "#060507", roughness: 0.18, transparent: true, opacity: 1 })); return m; };
/** the glow of the one clean hand: a soft warm halo that always faces the lens (a sprite) */
export const glow = () => { const c = document.createElement("canvas"); c.width = c.height = 128; const x = c.getContext("2d")!, gr = x.createRadialGradient(64, 64, 0, 64, 64, 64);
  gr.addColorStop(0, "rgba(255,246,214,0.95)"); gr.addColorStop(0.35, "rgba(255,226,150,0.55)"); gr.addColorStop(1, "rgba(255,200,120,0)"); x.fillStyle = gr; x.fillRect(0, 0, 128, 128);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); return s; };

/** the temple on the hill behind the east wall: a square base, two tiers of tiled roof, a small bell pavilion on top */
export const temple = (x: number, z: number) => { const g = new THREE.Group(); g.position.set(x, 0, z);
  const base = mesh(new THREE.BoxGeometry(7, 2.4, 7), M.brick(), 0, 1.2, 0); g.add(base);
  const body = mesh(new THREE.BoxGeometry(5.4, 3.2, 5.4), M.plaster(), 0, 4.0, 0); g.add(body);
  for (const s of [1, -1]) for (const k of [-1, 1]) g.add(mesh(new THREE.CylinderGeometry(0.16, 0.18, 3.2, 12), M.red(), s * 2.75, 4.0, k * 2.75));
  g.add(roof(-3.2, 3.2, -3.2, 3.2, 5.6, 1.4, 1.0));
  g.add(mesh(new THREE.BoxGeometry(3.2, 2.2, 3.2), M.plaster(), 0, 7.1, 0));
  g.add(roof(-1.9, 1.9, -1.9, 1.9, 8.2, 1.3, 0.8));
  const glint = glow(); glint.position.set(0, 7.0, 2.1); glint.scale.setScalar(0.01); glint.name = "glint"; g.add(glint);
  return g; };

/** a long bolt of silk hung from the shop's pole to dry, almost to the ground (C: the thief hides behind it) */
export const longSilk = (w = 1.15, len = 2.45, color = "#2f6fa8") => { const geo = new THREE.PlaneGeometry(w, len, 10, 16), p = geo.attributes.position as THREE.BufferAttribute;
  for (let v = 0; v < p.count; v++) p.setZ(v, 0.04 * Math.sin(p.getX(v) * 8.5) * (0.6 + 0.4 * (0.5 - p.getY(v) / len))); geo.computeVertexNormals();
  const me = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color, roughness: 0.45, side: THREE.DoubleSide })); me.castShadow = me.receiveShadow = true; me.position.y = -len / 2; const g = new THREE.Group(); g.add(me); return g; };

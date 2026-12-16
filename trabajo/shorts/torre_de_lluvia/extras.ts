// La lluvia que nadie le pagó · PROPS AND LIFE: the vulture, a tumbleweed, the stranded rowboat, umbrellas, the furniture
// that goes up on the roofs (chair, chest of drawers, dog), the hammer, the first post, coins, the paper nailed to the post,
// and the cloud bank that rolls in from the sea. Things the cast touches or that act like a character carry ink; the land does not.
import * as THREE from "three";
import { real } from "../../kit/real_materials";
import { inkOutline } from "../../kit/ink";
import { mergeVertices } from "three/examples/jsm/utils/BufferGeometryUtils.js";

const flat = (c: string, r = 0.7, o: Partial<THREE.MeshStandardMaterialParameters> = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: r, ...o });
const shadow = (o: THREE.Object3D) => { o.traverse((q) => { const m = q as THREE.Mesh; if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } }); return o; };
const ink = (o: THREE.Object3D, w = 0.012) => { inkOutline(o, { width: w, min: 1.4, max: 4 }); return o; };
const rnd = (() => { let s = 99; return () => ((s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296); })();

/** the vulture: ~0.75 m tall, dark brown, bare pinkish-grey head, hooked pale beak; wings fold (open = 0) or spread (open = 1) */
export const vulture = () => {
  const g = new THREE.Group(), body = new THREE.Group(); g.add(body);
  const brown = flat("#3b2a22", 0.9), dark = flat("#241a15", 0.9), head = flat("#b98b84", 0.6), beak = flat("#e8dcc0", 0.4), legM = flat("#8c8c86", 0.7);
  const b = new THREE.Mesh(new THREE.SphereGeometry(0.2, 18, 14), brown); b.scale.set(1, 1.35, 1.1); b.position.y = 0.36; b.rotation.x = 0.25; body.add(b);
  const ruff = new THREE.Mesh(new THREE.TorusGeometry(0.09, 0.05, 8, 18), flat("#d9cfc0", 1)); ruff.rotation.x = Math.PI / 2 + 0.3; ruff.position.set(0, 0.6, 0.06); body.add(ruff);
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.05, 0.14, 10), head); neck.position.set(0, 0.67, 0.08); neck.rotation.x = 0.4; body.add(neck);
  const hd = new THREE.Mesh(new THREE.SphereGeometry(0.075, 14, 10), head); hd.scale.set(0.9, 0.9, 1.15); hd.position.set(0, 0.75, 0.13); body.add(hd);
  const bk = new THREE.Mesh(new THREE.ConeGeometry(0.03, 0.11, 10), beak); bk.rotation.x = Math.PI / 2 + 0.5; bk.position.set(0, 0.73, 0.22); body.add(bk);
  for (const s of [-1, 1]) { const e = new THREE.Mesh(new THREE.SphereGeometry(0.014, 8, 6), flat("#111", 0.3)); e.position.set(s * 0.045, 0.77, 0.18); body.add(e); }
  const tail = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.03, 0.22), dark); tail.position.set(0, 0.16, -0.2); tail.rotation.x = -0.6; body.add(tail);
  const wings: THREE.Group[] = [];
  for (const s of [-1, 1]) { const piv = new THREE.Group(); piv.position.set(s * 0.17, 0.52, 0.0); body.add(piv);
    const shp = new THREE.Shape(); shp.moveTo(0, 0); shp.lineTo(0.75, 0.08); shp.lineTo(0.9, -0.05); shp.lineTo(0.7, -0.18); shp.lineTo(0.2, -0.28); shp.lineTo(0, -0.22);
    const w = new THREE.Mesh(new THREE.ExtrudeGeometry(shp, { depth: 0.03, bevelEnabled: false }), dark); w.scale.x = s; piv.add(w); wings.push(piv); }
  for (const s of [-1, 1]) { const l = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.16, 6), legM); l.position.set(s * 0.06, 0.08, 0.02); body.add(l); }
  shadow(g); ink(g, 0.01);
  const set = (open: number, flap: number, look: number) => { wings.forEach((w, i) => { const s = i ? 1 : -1; w.rotation.set(0, (1 - open) * s * 1.4, s * (open * (0.2 + 0.5 * Math.sin(flap)) - (1 - open) * 1.2)); w.rotation.order = "YZX"; }); body.rotation.y = look; };
  set(0, 0, 0); return { g, set };
};

/** a tumbleweed: a ball of thin dry stems, ~0.7 m */
export const tumbleweed = () => {
  const g = new THREE.Group(), m = flat("#b9a073", 1);
  for (let i = 0; i < 46; i++) { const pts: THREE.Vector3[] = []; let p = new THREE.Vector3((rnd() - 0.5) * 0.4, (rnd() - 0.5) * 0.4, (rnd() - 0.5) * 0.4);
    for (let k = 0; k < 5; k++) { pts.push(p.clone()); p = p.add(new THREE.Vector3((rnd() - 0.5) * 0.3, (rnd() - 0.5) * 0.3, (rnd() - 0.5) * 0.3)).clampLength(0, 0.36); }
    g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 10, 0.006, 4), m)); }
  return shadow(g);
};

/** the stranded rowboat: planked hull, two thwarts, an oar in the mud */
export const rowboat = () => {
  const g = new THREE.Group(), wood = real("plank", { metres: 1, stain: 0.5, tint: "#d0b08a" }), paint = flat("#3f6f8a", 0.8);
  const prof = (u: number) => 0.62 * Math.pow(1 - Math.pow(Math.abs(u), 2.2), 0.6); // half width along the length
  const L = 3.4, P: number[] = [], I: number[] = [], NU = 24, NV = 8;
  for (let i = 0; i <= NU; i++) { const u = -1 + (2 * i) / NU; for (let j = 0; j <= NV; j++) { const v = j / NV, a = Math.PI * (0.5 + v); const w = prof(u); P.push((u * L) / 2, 0.55 + Math.sin(a) * 0.5 * (0.4 + 0.6 * w / 0.62) + 0.12 * u * u, Math.cos(a) * w); } }
  for (let i = 0; i < NU; i++) for (let j = 0; j < NV; j++) { const a = i * (NV + 1) + j, b = a + NV + 1; I.push(a, b, a + 1, b, b + 1, a + 1); }
  const hg = new THREE.BufferGeometry(); hg.setAttribute("position", new THREE.Float32BufferAttribute(P, 3)); hg.setIndex(I); hg.computeVertexNormals();
  { const uv: number[] = []; for (let i = 0; i < P.length; i += 3) uv.push(P[i], P[i + 1] * 2); hg.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); }
  const hull = new THREE.Mesh(hg, wood); (hull.material as THREE.MeshStandardMaterial).side = THREE.DoubleSide; g.add(hull);
  const stripe = new THREE.Mesh(new THREE.TorusGeometry(1, 0.02, 4, 40), paint); stripe.scale.set(L / 2, 0.62, 1); stripe.rotation.x = Math.PI / 2; stripe.position.y = 0.6; g.add(stripe);
  for (const x of [-0.6, 0.5]) { const t = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.04, prof(x / (L / 2)) * 2), wood); t.position.set(x, 0.5, 0); g.add(t); }
  const oar = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 2.2, 8), wood); oar.position.set(1.4, 0.4, 0.9); oar.rotation.set(0.6, 0, 1.0); g.add(oar);
  return shadow(g);
};

/** a black umbrella, open (1) or closed (0); the handle at the origin, the shaft along +y */
export const umbrella = (color = "#22232a") => {
  const g = new THREE.Group(), m = flat(color, 0.45, { side: THREE.DoubleSide }), metal = flat("#55565e", 0.3, { metalness: 0.6 });
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.95, 8), metal); shaft.position.y = 0.47; g.add(shaft);
  const hook = new THREE.Mesh(new THREE.TorusGeometry(0.05, 0.012, 6, 14, Math.PI), flat("#6a3e22", 0.5)); hook.position.set(0.05, 0, 0); hook.rotation.z = Math.PI; g.add(hook);
  const canopy = new THREE.Mesh(new THREE.ConeGeometry(0.62, 0.3, 8, 1, true), m); canopy.position.y = 0.88; g.add(canopy);
  const tip = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.004, 0.1, 6), metal); tip.position.y = 1.07; g.add(tip);
  shadow(g); ink(g, 0.008);
  const set = (open: number) => { canopy.scale.set(0.12 + 0.88 * open, 1 + 1.4 * (1 - open), 0.12 + 0.88 * open); canopy.position.y = 0.88 - 0.3 * (1 - open); };
  set(1); return { g, set };
};

/** a wooden kitchen chair */
export const chair = () => { const g = new THREE.Group(), w = flat("#b77a42", 0.7);
  const seat = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.05, 0.42), w); seat.position.y = 0.46; g.add(seat);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const l = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.022, 0.46, 8), w); l.position.set(sx * 0.18, 0.23, sz * 0.17); g.add(l); }
  for (const sx of [-1, 1]) { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.5, 8), w); p.position.set(sx * 0.18, 0.72, -0.18); g.add(p); }
  for (const y of [0.78, 0.92]) { const r = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.06, 0.03), w); r.position.set(0, y, -0.18); g.add(r); }
  return ink(shadow(g)); };
/** a chest of drawers with brass knobs */
export const dresser = () => { const g = new THREE.Group(), w = flat("#7c4a2a", 0.6), brass = flat("#d6b04a", 0.3, { metalness: 0.7 });
  const b = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.95, 0.45), w); b.position.y = 0.5; g.add(b);
  for (let k = 0; k < 3; k++) { const d = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.26, 0.02), flat("#8c5832", 0.6)); d.position.set(0, 0.2 + k * 0.3, 0.235); g.add(d);
    for (const s of [-1, 1]) { const kn = new THREE.Mesh(new THREE.SphereGeometry(0.025, 10, 8), brass); kn.position.set(s * 0.22, 0.2 + k * 0.3, 0.255); g.add(kn); } }
  return ink(shadow(g)); };
/** a small sitting dog, cream with a brown ear, ~0.45 m */
export const dog = () => { const g = new THREE.Group(), fur = flat("#efe2c6", 0.9), ear = flat("#8a5a36", 0.9), nose = flat("#1b1412", 0.3);
  const b = new THREE.Mesh(new THREE.SphereGeometry(0.15, 16, 12), fur); b.scale.set(1, 1.3, 1.2); b.position.set(0, 0.2, -0.03); g.add(b);
  const h = new THREE.Mesh(new THREE.SphereGeometry(0.11, 16, 12), fur); h.position.set(0, 0.42, 0.06); g.add(h);
  const sn = new THREE.Mesh(new THREE.SphereGeometry(0.055, 12, 10), fur); sn.scale.set(1, 0.8, 1.2); sn.position.set(0, 0.39, 0.16); g.add(sn);
  const n = new THREE.Mesh(new THREE.SphereGeometry(0.022, 8, 6), nose); n.position.set(0, 0.41, 0.22); g.add(n);
  for (const s of [-1, 1]) { const e = new THREE.Mesh(new THREE.SphereGeometry(0.05, 10, 8), s > 0 ? ear : fur); e.scale.set(0.5, 1.2, 0.7); e.position.set(s * 0.1, 0.46, 0.04); e.rotation.z = s * 0.5; g.add(e);
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.014, 8, 6), nose); eye.position.set(s * 0.045, 0.46, 0.15); g.add(eye);
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.18, 8), fur); leg.position.set(s * 0.06, 0.09, 0.1); g.add(leg); }
  const tail = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.012, 0.18, 6), fur); tail.position.set(0, 0.12, -0.2); tail.rotation.x = -1.1; g.add(tail);
  return ink(shadow(g)); };

/** a claw hammer along +y, the hand at the origin (D units like the kit's props: 1 = one head width) */
export const hammer = () => { const g = new THREE.Group(), w = flat("#b98a52", 0.6), iron = flat("#4b4d55", 0.35, { metalness: 0.7 });
  const h = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.04, 0.8, 8), w); h.position.y = 0.25; g.add(h);
  const head = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.1, 0.1), iron); head.position.set(0.04, 0.66, 0); g.add(head);
  return ink(shadow(g), 0.01); };
/** a post (square timber) of height h; its foot at the origin */
export const post = (h = 1.4) => { const m = real("wood", { metres: 1.2, own: true, stain: 0.3, tint: "#e9dcc8" }), p = new THREE.Mesh(new THREE.BoxGeometry(0.2, h, 0.2), m); p.position.y = h / 2; const g = new THREE.Group(); g.add(p); return shadow(g); };
/** a little stack of gold coins in the hand (D units) */
export const coins = () => { const g = new THREE.Group(), gold = flat("#f2c14a", 0.25, { metalness: 0.8, emissive: "#5a3a00", emissiveIntensity: 0.25 });
  for (let k = 0; k < 4; k++) { const c = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.025, 20), gold); c.position.set(0.01 * k, 0.03 * k, 0.005 * k); c.rotation.z = 0.05 * k; g.add(c); }
  return ink(g, 0.006); };
/** the LAWSUIT nailed to the post: a sheet with a nail head */
export const nailedPaper = (tex: THREE.Texture) => { const g = new THREE.Group();
  const p = new THREE.Mesh(new THREE.PlaneGeometry(0.32, 0.44), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.85, side: THREE.DoubleSide })); g.add(p);
  const n = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.01, 10), flat("#444", 0.3, { metalness: 0.8 })); n.rotation.x = Math.PI / 2; n.position.set(0, 0.17, 0.006); g.add(n);
  return g; };

/** the bank of clouds that rolls in from the sea: big soft lumps, light on top, slate underneath */
export const cloudBank = () => {
  const g = new THREE.Group(); g.name = "clouds";
  const m = new THREE.MeshStandardMaterial({ color: "#8d97a5", roughness: 1, transparent: true, opacity: 0.96, depthWrite: true }); // slate: a storm coming, not snow
  m.onBeforeCompile = (sh) => { sh.vertexShader = sh.vertexShader.replace("#include <common>", "#include <common>\nvarying float vH;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvH = position.y;");
    sh.fragmentShader = sh.fragmentShader.replace("#include <common>", "#include <common>\nvarying float vH;").replace("#include <map_fragment>", "#include <map_fragment>\ndiffuseColor.rgb *= mix(vec3(0.38, 0.42, 0.5), vec3(1.0), smoothstep(-0.6, 0.7, vH));"); };
  const m2 = m.clone(), m3 = m.clone(); m2.color.set("#7b8593"); m3.color.set("#a3acb8");
  const geo = mergeVertices(new THREE.IcosahedronGeometry(1, 5).deleteAttribute("normal").deleteAttribute("uv")); { const p = geo.attributes.position as THREE.BufferAttribute; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = 0.85 + 0.25 * Math.sin(x * 3.1 + y * 2.3) * Math.cos(z * 2.7 - x); p.setXYZ(i, x * k, Math.max(-0.45, y) * k, z * k); } geo.computeVertexNormals(); }
  for (let i = 0; i < 320; i++) { const x = -260 + 520 * rnd(), z = (rnd() - 0.5) * 80, s = 9 + 15 * rnd(), c = new THREE.Mesh(geo, m);
    c.position.set(x, 24 + 8 * rnd() + s * 0.2, z); c.castShadow = c.receiveShadow = true; if (i % 3) c.material = i % 3 === 1 ? m2 : m3; c.scale.set(s * (1.0 + 0.6 * rnd()), s * 0.8, s * (0.9 + 0.5 * rnd())); g.add(c); }
  return { g, m };
};

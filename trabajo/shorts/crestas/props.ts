// Crestas · the story props: the cockscomb, the handcart with the MOUNTAIN of combs, pigeons, and the local headgear (beret) of the cast.
import * as THREE from "three";
import { Builder } from "../../kit/builder";
import { paintedWood, paintedMetal, flatPaint } from "../../kit/painted_wood";
import { paintMat, inkMat, INK } from "../../kit/character/paint";
import { roundedBox } from "../../kit/materials";
import type { V3 } from "../../kit/character/skeleton";
import { signMat } from "./street";
import { CART, MOUND, moundRadius } from "./layout";

const rnd = (s: number) => () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
/** comb outline in a unit box: base along y = 0 (slightly bent), five fat rounded lobes, the middle one tallest */
const combShape = () => { const s = new THREE.Shape(), L: [number, number, number][] = [[-0.39, 0.42, 0.1], [-0.2, 0.66, 0.105], [0.02, 0.8, 0.11], [0.23, 0.64, 0.1], [0.4, 0.4, 0.09]];
  s.moveTo(-0.46, 0.1); L.forEach(([x, h, w], i) => { s.bezierCurveTo(x - w * 1.15, h * 0.62, x - w * 1.25, h, x - 0.02, h); s.bezierCurveTo(x + w * 1.25, h, x + w * 1.05, h * 0.66, i < 4 ? (x + L[i + 1][0]) / 2 : 0.46, i < 4 ? 0.27 + 0.05 * Math.sin(i * 2) : 0.1); });
  s.bezierCurveTo(0.47, 0.0, 0.3, -0.07, 0, -0.06); s.bezierCurveTo(-0.3, -0.07, -0.47, 0.0, -0.46, 0.1); return s; };
let cg: THREE.BufferGeometry | null = null;
/** 1 unit wide, ~0.8 tall, thick and soft (bevelled); +z = the face with the little bumps */
export const combGeo = () => (cg ??= new THREE.ExtrudeGeometry(combShape(), { depth: 0.1, bevelEnabled: true, bevelThickness: 0.05, bevelSize: 0.035, bevelSegments: 2, curveSegments: 5 }).translate(0, 0, -0.05));
const combTex = (bumps: boolean) => { const c = document.createElement("canvas"); c.width = c.height = 512; const g = c.getContext("2d")!, R = rnd(71), gr = g.createLinearGradient(0, 0, 0, 512); gr.addColorStop(0, "#ff5a4c"); gr.addColorStop(0.55, "#e5302f"); gr.addColorStop(1, "#b81d2c"); g.fillStyle = gr; g.fillRect(0, 0, 512, 512);
  if (bumps) for (let i = 0; i < 210; i++) { const x = R() * 512, y = R() * 512, r = 7 + 7 * R(); g.fillStyle = "rgba(120,10,30,0.4)"; g.beginPath(); g.arc(x + 2, y + 3, r, 0, 7); g.fill(); g.fillStyle = "rgba(255,150,130,0.9)"; g.beginPath(); g.arc(x, y, r * 0.8, 0, 7); g.fill(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(1.05, 1.05); t.offset.set(0.5, 0.08); t.anisotropy = 8; return t; };
let cm: THREE.MeshStandardMaterial | null = null;
export const combMat = () => (cm ??= new THREE.MeshStandardMaterial({ map: combTex(true), roughness: 0.42, metalness: 0 }));

/** the mountain: combs standing in rings on the surface of layout.ts `moundRadius`, over a dark red core. `quiver(t)` makes them tremble */
export const combMound = () => {
  const g = new THREE.Group(), R = rnd(1234), T = new THREE.Object3D(), list: { m: THREE.Matrix4; p: THREE.Vector3; q: THREE.Quaternion; s: number; ph: number }[] = [];
  const core: THREE.Vector2[] = []; for (let i = 0; i <= 20; i++) { const y = (i / 20) * MOUND.height; core.push(new THREE.Vector2(Math.max(0.001, moundRadius(y) - 0.05), y)); }
  const cr = new THREE.Mesh(new THREE.LatheGeometry(core, 36), flatPaint("#9c1a28", 0.6)); cr.scale.set(1, 1, MOUND.depth); cr.castShadow = cr.receiveShadow = true; cr.userData.noInk = true; g.add(cr);
  for (let y = 0.0, row = 0; y < MOUND.height - 0.02; y += 0.092, row++) { const r = moundRadius(y), n = Math.max(1, Math.round((2 * Math.PI * r) / 0.155));
    for (let i = 0; i < n; i++) { const a = ((i + (row % 2) * 0.5 + 0.35 * (R() - 0.5)) / n) * Math.PI * 2, s = 0.215 * (0.85 + 0.35 * R()), rr = r * (1 + 0.07 * Math.sin(a * 3 + y * 4) + 0.04 * Math.sin(a * 5 - y * 7)) + 0.05 * (R() - 0.5);
      T.position.set(Math.sin(a) * rr, y + 0.02 * (R() - 0.5), Math.cos(a) * rr * MOUND.depth); T.rotation.set(0, 0, 0); T.rotateY(a + 0.7 * (R() - 0.5)); T.rotateX(0.35 + 0.35 * R()); T.rotateZ(0.7 * (R() - 0.5)); T.scale.setScalar(s); T.updateMatrix();
      list.push({ m: T.matrix.clone(), p: T.position.clone(), q: T.quaternion.clone(), s, ph: R() * 6.28 }); } }
  T.position.set(0, MOUND.height - 0.03, 0.02); T.rotation.set(0.05, 0.15, -0.08); T.scale.setScalar(0.34); T.updateMatrix(); list.push({ m: T.matrix.clone(), p: T.position.clone(), q: T.quaternion.clone(), s: 0.34, ph: 0 });
  const im = new THREE.InstancedMesh(combGeo(), combMat(), list.length); im.castShadow = im.receiveShadow = true; im.frustumCulled = false; const C = new THREE.Color();
  list.forEach((o, i) => { im.setMatrixAt(i, o.m); im.setColorAt(i, C.setHSL(0, 0, 1).multiplyScalar(0.86 + 0.2 * R())); }); g.add(im);
  const dq = new THREE.Quaternion(), ax = new THREE.Vector3(0, 0, 1), m = new THREE.Matrix4(), sc = new THREE.Vector3(), k = { count: list.length };
  return { g, count: k.count, quiver: (t: number, amp = 0.05) => { list.forEach((o, i) => { dq.setFromAxisAngle(ax, amp * Math.sin(t * 9 + o.ph)); sc.setScalar(o.s); m.compose(o.p, o.q.clone().multiply(dq), sc); im.setMatrixAt(i, m); }); im.instanceMatrix.needsUpdate = true; } };
};

/** wicker basket overflowing with combs. Origin = ground */
export const combBasket = (r: number, h: number) => { const g = new THREE.Group(), A = new Builder(), w = paintedWood({ base: "#d9a052", width: 0.05, len: 0, metres: 0.3, grain: 1, nails: false }), n = 6; for (let k = 0; k < n; k++) A.put(new THREE.TorusGeometry(r * (0.82 + (0.18 * k) / (n - 1)), h / n / 1.8, 8, 28).rotateX(Math.PI / 2), w, [0, (h * (k + 0.5)) / n, 0]); A.cyl(r * 0.86, h * 0.9, flatPaint("#9c1a28"), 0, h * 0.5, 0, [0, 0, 0], 20); g.add(A.done());
  const R = rnd(909), im: THREE.Mesh[] = []; for (let i = 0; i < 26; i++) { const a = i * 2.4, q = r * 0.9 * Math.sqrt((i + 0.5) / 26), m = new THREE.Mesh(combGeo(), combMat()); m.position.set(Math.sin(a) * q, h + 0.13 * (1 - q / r), Math.cos(a) * q); m.rotation.set(0.5 * (q / r) * Math.cos(a), a * 0.15 + 0.5 * (R() - 0.5), -0.8 * (q / r) * Math.sin(a)); m.scale.setScalar(0.19 + 0.05 * R()); m.castShadow = true; g.add(m); im.push(m); } return g; };
/** painted cumulus card: white lobes with a flat pale-blue belly */
export const cloudCard = (w: number, seed: number) => { const c = document.createElement("canvas"); c.width = 1024; c.height = 560; const g = c.getContext("2d")!, R = rnd(seed * 131 + 1), L: [number, number, number][] = []; for (let i = 0; i < 9; i++) { const u = (i + 0.5) / 9, b = Math.sin(Math.PI * u); L.push([110 + 804 * u + 20 * (R() - 0.5), 420 - 150 * b * (0.6 + 0.5 * R()), 55 + 105 * b * (0.75 + 0.35 * R())]); }
  const body = () => { g.beginPath(); for (const [x, y, r] of L) { g.moveTo(x + r, y); g.arc(x, y, r, 0, 7); } g.roundRect(70, 385, 884, 90, 45); }; body(); g.fillStyle = "#c3dbf3"; g.fill(); g.save(); body(); g.clip(); g.fillStyle = "#ffffff"; for (const [x, y, r] of L) { g.beginPath(); g.arc(x - r * 0.1, y - r * 0.2, r * 0.95, 0, 7); g.fill(); } g.fillStyle = "#e6f1fb"; for (const [x, y, r] of L) if (r > 90) { g.beginPath(); g.ellipse(x + r * 0.15, y + r * 0.5, r * 0.5, r * 0.13, -0.1, 0, 7); g.fill(); } g.restore();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; const m = new THREE.Mesh(new THREE.PlaneGeometry(w, (w * 560) / 1024), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, fog: false, toneMapped: false })); m.renderOrder = -7; m.userData.noInk = true; return m; };

/** two-wheeled market handcart. Origin = ground under its centre, x = along the street front */
export const handcart = () => {
  const A = new Builder(), g = new THREE.Group(), wood = paintedWood({ base: "#c9823c", width: 0.16, len: 0, metres: 0.64, grain: 1.4, edge: 0.22, nails: false }), dk = paintedWood({ base: "#8f5427", width: 0.12, len: 0, metres: 0.6, grain: 1.2, nails: false }), iron = paintedMetal("#465060", { rough: 0.4, metal: 0.25 });
  const { w, d, bed, wall } = CART;
  A.box(w, 0.07, d, wood, 0, bed - 0.035, 0, 0.015);
  for (const s of [-1, 1]) { A.box(w + 0.06, wall, 0.05, wood, 0, bed + wall / 2, s * (d / 2), 0.015); A.box(0.05, wall, d, wood, s * (w / 2), bed + wall / 2, 0, 0.015); A.box(w + 0.16, 0.06, 0.1, dk, 0, bed + wall + 0.02, s * (d / 2), 0.02); for (const x of [-0.9, -0.3, 0.3, 0.9]) A.box(0.07, wall + 0.1, 0.04, dk, (x * w) / 2.0, bed + wall / 2, s * (d / 2 + 0.04), 0.01);
    A.cyl(0.032, 1.0, dk, w / 2 + 0.45, bed - 0.02, s * d * 0.36, [0, 0, Math.PI / 2 + 0.05], 10); A.box(0.07, bed - 0.04, 0.07, dk, w / 2 - 0.12, (bed - 0.04) / 2, s * d * 0.36, 0.015); }
  A.cyl(0.03, d * 0.72 + 0.12, dk, w / 2 + 0.95, bed + 0.01, 0, [Math.PI / 2, 0, 0], 10); A.cyl(0.04, d + 0.4, iron, -0.45, CART.wheel, 0, [Math.PI / 2, 0, 0], 10);
  for (const s of [-1, 1]) A.at([-0.45, CART.wheel, s * (d / 2 + 0.14)], [0, 0, 0.2], 1, () => { const r = CART.wheel; A.put(new THREE.TorusGeometry(r - 0.045, 0.045, 10, 36), dk, [0, 0, 0]); A.put(new THREE.TorusGeometry(r - 0.008, 0.02, 8, 36), iron, [0, 0, 0]); A.cyl(0.085, 0.16, dk, 0, 0, 0, [Math.PI / 2, 0, 0], 14); A.cyl(0.04, 0.2, iron, 0, 0, 0, [Math.PI / 2, 0, 0], 10); for (let k = 0; k < 8; k++) { const a = (k * Math.PI) / 4; A.put(new THREE.CylinderGeometry(0.02, 0.026, r - 0.09, 8), wood, [(Math.cos(a) * r) / 2, (Math.sin(a) * r) / 2, 0], [0, 0, a - Math.PI / 2]); } });
  g.add(A.done()); const sg = new THREE.Mesh(roundedBox(1.02, 0.36, 0.05, 0.02), signMat("CRESTAS", "#fff3d2", "#b3202c", { w: 1024, h: 360 })); sg.position.set(0.4, bed + wall * 0.5, d / 2 + 0.085); sg.rotation.z = -0.035; sg.castShadow = true; g.add(sg);
  return g;
};

/** pigeon standing (origin = feet). peck 0-1 lowers the head */
export const pigeon = (tone = "#7f92b4", peck = 0) => { const g = new THREE.Group(), b = flatPaint(tone, 0.7), n = flatPaint("#4f9a8a", 0.5), d = flatPaint("#4a5474"), o = flatPaint("#f0863a"), ball = new THREE.SphereGeometry(1, 18, 12), add = (m: THREE.Material, p: V3, s: V3, r: V3 = [0, 0, 0]) => { const q = new THREE.Mesh(ball, m); q.position.set(...p); q.scale.set(...s); q.rotation.set(...r); q.castShadow = q.receiveShadow = true; g.add(q); return q; };
  add(b, [0, 0.15, 0], [0.08, 0.085, 0.14], [0.25, 0, 0]); add(d, [0.066, 0.165, -0.02], [0.025, 0.06, 0.12], [0.2, 0, 0]); add(d, [-0.066, 0.165, -0.02], [0.025, 0.06, 0.12], [0.2, 0, 0]); add(d, [0, 0.13, -0.17], [0.05, 0.018, 0.09], [0.25, 0, 0]);
  const hy = 0.3 - 0.2 * peck, hz = 0.12 + 0.07 * peck; add(n, [0, (0.2 + hy) / 2, (0.08 + hz) / 2 + 0.01], [0.045, 0.075, 0.048]); add(b, [0, hy, hz], [0.05, 0.05, 0.052]); add(o, [0, hy - 0.008 - 0.02 * peck, hz + 0.06], [0.011, 0.011, 0.03], [0.4 * peck, 0, 0]); for (const s of [-1, 1]) { const e = add(flatPaint("#ffffff"), [s * 0.036, hy + 0.012, hz + 0.028], [0.016, 0.016, 0.016]); e.userData.noInk = true; const q = add(flatPaint("#1d1418"), [s * 0.044, hy + 0.012, hz + 0.038], [0.008, 0.008, 0.008]); q.userData.noInk = true; add(o, [s * 0.03, 0.035, 0.01], [0.008, 0.036, 0.008]); add(o, [s * 0.03, 0.007, 0.03], [0.016, 0.006, 0.026]); } return g; };

/** street dog: white with brown patches, long ears, red collar. Origin = ground under the belly, +z = nose */
export const dog = () => {
  const g = new THREE.Group(), w = flatPaint("#fff4e2", 0.75), br = flatPaint("#a8622e", 0.75), dk = flatPaint("#2b1a20", 0.4), rd = flatPaint("#e23b3b", 0.6), gd = flatPaint("#f2b92e", 0.4), pk = flatPaint("#f58aa0", 0.6), ball = new THREE.SphereGeometry(1, 22, 16);
  const add = (par: THREE.Object3D, m: THREE.Material, p: V3, s: V3, r: V3 = [0, 0, 0], ink = true) => { const q = new THREE.Mesh(ball, m); q.position.set(...p); q.scale.set(...s); q.rotation.set(...r); q.castShadow = q.receiveShadow = ink; if (!ink) q.userData.noInk = true; par.add(q); return q; };
  add(g, w, [0, 0.34, 0], [0.135, 0.14, 0.27]); add(g, br, [0.02, 0.385, -0.09], [0.126, 0.11, 0.14], [0, 0, 0], false);
  for (const s of [-1, 1]) for (const z of [-0.19, 0.17]) { add(g, w, [s * 0.075, 0.17, z], [0.042, 0.15, 0.046]); add(g, w, [s * 0.075, 0.03, z + 0.025], [0.05, 0.03, 0.065]); }
  const nk = new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.026, 10, 24), rd); nk.position.set(0, 0.46, 0.2); nk.rotation.x = -0.75; nk.castShadow = true; g.add(nk); add(g, gd, [0, 0.39, 0.285], [0.026, 0.026, 0.026]);
  const h = new THREE.Group(); h.position.set(0, 0.56, 0.25); g.add(h); add(h, w, [0, 0, 0], [0.135, 0.13, 0.135]); add(h, w, [0, -0.045, 0.13], [0.078, 0.066, 0.1]); add(h, dk, [0, -0.008, 0.225], [0.034, 0.026, 0.024]); add(h, br, [0.062, 0.035, 0.05], [0.078, 0.085, 0.085], [0, 0, 0], false);
  for (const s of [-1, 1]) { add(h, br, [s * 0.135, -0.03, -0.02], [0.034, 0.125, 0.07], [0.1, 0, s * 0.35]); add(h, flatPaint("#ffffff", 0.3), [s * 0.056, 0.045, 0.112], [0.036, 0.042, 0.026], [0, 0, 0], false); add(h, dk, [s * 0.05, 0.05, 0.136], [0.016, 0.02, 0.01], [0, 0, 0], false); }
  const tg = add(h, pk, [0, -0.105, 0.17], [0.03, 0.055, 0.016], [0.25, 0, 0]); const tail = new THREE.Group(); tail.position.set(0, 0.42, -0.24); g.add(tail); add(tail, w, [0, 0.1, -0.04], [0.032, 0.13, 0.034], [-0.35, 0, 0]); add(tail, br, [0, 0.2, -0.076], [0.03, 0.05, 0.032], [-0.35, 0, 0], false);
  return { g, head: h, update: (t: number) => { tail.rotation.z = 0.55 * Math.sin(t * 16); h.rotation.set(-0.28 + 0.05 * Math.sin(t * 5), 0, 0.05 * Math.sin(t * 2.3)); tg.scale.y = 0.055 + 0.008 * Math.sin(t * 14); } };
};
/** pigeon in flight; flap(angle) moves the wings */
export const flyingPigeon = (tone: string) => {
  const g = new THREE.Group(), b = flatPaint(tone, 0.7), d = flatPaint("#5a678c"), ball = new THREE.SphereGeometry(1, 16, 10), add = (par: THREE.Object3D, m: THREE.Material, p: V3, s: V3) => { const q = new THREE.Mesh(ball, m); q.position.set(...p); q.scale.set(...s); q.castShadow = true; par.add(q); };
  add(g, b, [0, 0, 0], [0.07, 0.065, 0.15]); add(g, b, [0, 0.04, 0.16], [0.048, 0.048, 0.055]); add(g, flatPaint("#f0863a"), [0, 0.035, 0.22], [0.012, 0.012, 0.03]); add(g, d, [0, 0, -0.18], [0.07, 0.014, 0.08]);
  const ws = [-1, 1].map((s) => { const w = new THREE.Group(); add(w, b, [s * 0.16, 0, 0], [0.16, 0.014, 0.085]); add(w, d, [s * 0.31, 0, -0.02], [0.08, 0.012, 0.055]); g.add(w); return { w, s }; });
  return { g, flap: (x: number) => ws.forEach(({ w, s }) => { w.rotation.z = s * x; }) };
};

// ---------- local headgear: hung on the solved head without touching the kit ----------
/** places `hat` on a built character's head with the same rule the kit uses for its own hats (kit/character/build.ts, "head") */
export const wearOnHead = (built: THREE.Object3D, hat: THREE.Object3D, cam: V3, turn: number, o: { tilt?: number; y?: number } = {}) => {
  const jt = built.userData.joints as { head: THREE.Vector3; headAxis: THREE.Vector3 }, to = new THREE.Vector3(...cam).sub(jt.head), dist = to.length(); to.normalize(); const h = new THREE.Group();
  h.position.copy(jt.head).addScaledVector(to, 0.42); h.scale.setScalar(1 - 0.42 / dist); h.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), jt.headAxis).multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), turn)); hat.position.y += o.y ?? 0; hat.rotation.z += o.tilt ?? 0; h.add(hat); built.add(h); return h; };
const lathe = (p: [number, number][], seg = 48) => new THREE.LatheGeometry(p.map(([r, y]) => new THREE.Vector2(r, y)), seg);
/** beret: a fat floppy disc pulled to one side, with a band and a little stalk */
export const beret = (color: string, light: V3) => { const g = new THREE.Group(), P: [number, number][] = [[0.44, 0.0], [0.5, 0.05], [0.66, 0.11], [0.715, 0.19], [0.64, 0.28], [0.42, 0.345], [0.18, 0.37], [0.001, 0.375]], m = paintMat({ color, shade: [0.6, 0.58, 0.78], bright: 0.06, rim: 0.12, sheen: 0.6, paint: 1, light, side: THREE.DoubleSide }), ink = inkMat(INK, THREE.BackSide);
  const top = new THREE.Group(); top.add(new THREE.Mesh(lathe(P), m), new THREE.Mesh(lathe(P.map(([r, y]) => [r < 0.01 ? r : r + 0.04, y + (y - 0.17) * 0.22] as [number, number])), ink)); top.rotation.z = -0.16; top.position.set(0.06, 0.0, 0); g.add(top);
  const band = new THREE.Mesh(new THREE.CylinderGeometry(0.452, 0.478, 0.1, 48, 1, true), m); band.position.y = 0.0; const bi = new THREE.Mesh(new THREE.TorusGeometry(0.478, 0.018, 8, 60).rotateX(Math.PI / 2), inkMat(INK)); bi.position.y = -0.05; g.add(band, bi);
  const st = new THREE.Mesh(new THREE.CapsuleGeometry(0.028, 0.07, 4, 10), inkMat(INK)); st.position.set(0.12, 0.405, 0); st.rotation.z = -0.3; g.add(st); g.position.y = 0.235; g.rotation.x = -0.1; return g; };
/** cloth cap (neighbour) */
export const flatCap = (color: string, light: V3) => { const g = new THREE.Group(), P: [number, number][] = [[0.47, 0], [0.56, 0.07], [0.55, 0.16], [0.42, 0.24], [0.2, 0.275], [0.001, 0.28]], m = paintMat({ color, shade: [0.64, 0.58, 0.7], bright: 0.05, rim: 0.1, sheen: 0.5, paint: 1, light, side: THREE.DoubleSide }), ink = inkMat(INK, THREE.BackSide);
  g.add(new THREE.Mesh(lathe(P), m), new THREE.Mesh(lathe(P.map(([r, y]) => [r < 0.01 ? r : r + 0.04, y + (y - 0.08) * 0.28] as [number, number])), ink)); const v = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 12), m), vi = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 12), ink); v.scale.set(0.34, 0.035, 0.22); vi.scale.set(0.375, 0.066, 0.255); v.position.set(0, 0.015, 0.5); vi.position.copy(v.position); v.rotation.x = vi.rotation.x = 0.18; g.add(v, vi); g.position.y = 0.24; g.rotation.x = -0.12; return g; };
/** white cap with a ruffle (the woman) */
export const coif = (color: string, light: V3) => { const g = new THREE.Group(), P: [number, number][] = [[0.5, 0], [0.55, 0.1], [0.5, 0.24], [0.3, 0.36], [0.001, 0.4]], m = paintMat({ color, shade: [0.84, 0.8, 0.95], bright: 0.02, rim: 0.05, sheen: 0.3, paint: 1, light, side: THREE.DoubleSide }), ink = inkMat(INK, THREE.BackSide); g.add(new THREE.Mesh(lathe(P), m), new THREE.Mesh(lathe(P.map(([r, y]) => [r < 0.01 ? r : r + 0.04, y + (y - 0.12) * 0.2] as [number, number])), ink));
  for (let i = 0; i < 18; i++) { const a = (i / 18) * Math.PI * 2, b = new THREE.Mesh(new THREE.SphereGeometry(0.105, 14, 10), m), h = new THREE.Mesh(new THREE.SphereGeometry(0.132, 14, 10), ink); b.position.set(0.53 * Math.sin(a), -0.02, 0.53 * Math.cos(a)); h.position.copy(b.position); g.add(b, h); } g.position.y = 0.2; g.rotation.x = -0.14; return g; };

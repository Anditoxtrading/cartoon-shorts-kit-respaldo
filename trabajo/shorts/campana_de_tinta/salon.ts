// La campana que reconocía ladrones · THE REAR HALL INSIDE and its things: the bronze bell on its frame, the black curtain
// box with the slit, red paper lanterns, candle stands, the altar with the incense burner, the judge's table.
import * as THREE from "three";
import { real, projectUV } from "../../kit/real_materials";
import { M, paving } from "./yamen";
import { REAR, BELL, CURTAIN } from "./layout";

const mesh = (geo: THREE.BufferGeometry, m: THREE.Material, x = 0, y = 0, z = 0) => { const me = new THREE.Mesh(geo, m); me.position.set(x, y, z); me.castShadow = me.receiveShadow = true; return me; };
const lathe = (p: [number, number][], seg = 40) => new THREE.LatheGeometry(p.map(([r, y]) => new THREE.Vector2(r, y)), seg);
export const bronze = () => { const m = real("patina", { metres: 0.45, stain: 0.2, rough: 0.42, metal: 0.55, tint: "#d8c8a0" }); return m; };

/** the bell: a temple bell with a domed shoulder, raised bands, rows of knobs and a hanging loop; origin at its top */
export const bell = (ink = 0) => {
  const g = new THREE.Group(), B = bronze(), h = BELL.h, r = BELL.r;
  const body = mesh(lathe([[0.001, 0], [r * 0.55, -0.02], [r * 0.85, -0.07], [r * 0.97, -0.15], [r, -0.3], [r * 1.01, -h * 0.7], [r * 1.08, -h * 0.94], [r * 1.12, -h], [r * 1.02, -h], [r * 0.93, -h * 0.97], [r * 0.9, -h * 0.5], [r * 0.86, -0.18], [r * 0.5, -0.06], [0.001, -0.05]]), B);
  g.add(body);
  for (const y of [-0.16, -h * 0.55, -h * 0.9]) g.add(mesh(new THREE.TorusGeometry(r * (y < -0.5 ? 1.06 : 1.0) + 0.006, 0.013, 6, 48), B, 0, y, 0).rotateX(Math.PI / 2));
  for (let k = 0; k < 4; k++) g.add(mesh(new THREE.BoxGeometry(0.02, h * 0.38, 0.02), B, Math.cos(k * Math.PI / 2 + 0.4) * (r + 0.008), -h * 0.36, Math.sin(k * Math.PI / 2 + 0.4) * (r + 0.008)));
  const knob = new THREE.SphereGeometry(0.022, 10, 6);
  for (let k = 0; k < 16; k++) for (let j = 0; j < 3; j++) { const a = k * Math.PI * 2 / 16 + 0.2, y = -0.22 - j * 0.075; g.add(mesh(knob, B, Math.cos(a) * (r + 0.01), y, Math.sin(a) * (r + 0.01))); }
  g.add(mesh(new THREE.TorusGeometry(0.07, 0.022, 8, 20), B, 0, 0.07, 0));
  // the ink coat (shot O): a glossy black skin over the lower bronze that fades in with `ink`
  const coat = mesh(lathe([[r * 1.024 + 0.006, -h * 0.68], [r * 1.094 + 0.004, -h * 0.94], [r * 1.132 + 0.004, -h + 0.004]]), new THREE.MeshStandardMaterial({ color: "#050506", roughness: 0.12, metalness: 0.0, envMapIntensity: 0.5, transparent: true, opacity: ink, side: THREE.DoubleSide, depthWrite: false })); // the lower bell only: the crown over the curtain stays bronze
  coat.visible = ink > 0; coat.userData.ink = true; g.add(coat);
  return g; };

/** red lacquered frame for the bell: two posts on stone feet, a crossbeam with turned-up ends */
export const bellFrame = () => {
  const g = new THREE.Group(), R = M.red(), top = BELL.top + 0.22;
  for (const s of [1, -1]) { g.add(mesh(new THREE.BoxGeometry(0.11, top, 0.11), R, s * 0.62, top / 2, 0)); g.add(mesh(new THREE.BoxGeometry(0.34, 0.12, 0.5), M.slab(), s * 0.62, 0.06, 0)); g.add(mesh(new THREE.BoxGeometry(0.06, 0.6, 0.06), R, s * 0.62, 0.35, 0.18).rotateX(-0.6)); g.add(mesh(new THREE.BoxGeometry(0.06, 0.6, 0.06), R, s * 0.62, 0.35, -0.18).rotateX(0.6)); }
  g.add(mesh(new THREE.BoxGeometry(1.5, 0.12, 0.13), R, 0, top + 0.02, 0));
  for (const s of [1, -1]) g.add(mesh(new THREE.BoxGeometry(0.2, 0.08, 0.13), R, s * 0.82, top + 0.08, 0).rotateZ(-s * 0.4));
  g.add(mesh(new THREE.CylinderGeometry(0.012, 0.012, top - BELL.top - 0.04, 6), new THREE.MeshStandardMaterial({ color: "#6a5a3a", metalness: 0.7, roughness: 0.4 }), 0, (top + BELL.top) / 2 + 0.05, 0));
  return g; };

/** a hanging cloth panel w × h with vertical folds; slit side keeps a straight edge */
const drape = (w: number, h: number, m: THREE.Material, folds = 7, amp = 0.035) => {
  const geo = new THREE.PlaneGeometry(w, h, Math.max(24, folds * 6), 12), p = geo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), u = (x + w / 2) / w, edge = Math.sin(Math.PI * u); p.setZ(i, amp * Math.sin(u * folds * Math.PI * 2) * (0.6 + 0.4 * (0.5 - y / h)) * (0.4 + 0.6 * edge)); }
  geo.computeVertexNormals(); const me = new THREE.Mesh(geo, m); me.castShadow = me.receiveShadow = true; return me; };

/** the black curtain box round the bell: four sides on a thin red rod frame, the front split in two at the slit */
export const curtainBox = () => {
  const g = new THREE.Group(), C = real("cloth", { metres: 0.7, stain: 0.15, rough: 0.95, tint: "#2a2b31" }), R = M.red(), c = CURTAIN, h = c.h, y = REAR.floor;
  C.side = THREE.DoubleSide; // shots P and Q look at it from inside
  const W = c.x1 - c.x0, D = c.z1 - c.z0, cx = (c.x0 + c.x1) / 2, cz = (c.z0 + c.z1) / 2;
  for (const [px, pz] of [[c.x0, c.z0], [c.x1, c.z0], [c.x0, c.z1], [c.x1, c.z1]]) g.add(mesh(new THREE.CylinderGeometry(0.025, 0.025, h + 0.12, 8), R, px, y + (h + 0.12) / 2, pz));
  for (const z of [c.z0, c.z1]) g.add(mesh(new THREE.CylinderGeometry(0.02, 0.02, W, 6), R, cx, y + h + 0.06, z).rotateZ(Math.PI / 2));
  for (const x of [c.x0, c.x1]) g.add(mesh(new THREE.CylinderGeometry(0.02, 0.02, D, 6), R, x, y + h + 0.06, cz).rotateX(Math.PI / 2));
  const sx = c.x1 - (c.x1 - c.x0) / 2, lw = sx - c.slit / 2 - c.x0, rw = c.x1 - sx - c.slit / 2;
  const L = drape(lw, h, C, 5); L.position.set(c.x0 + lw / 2, y + h / 2 + 0.03, c.z1 + 0.02); L.userData.part = "left"; g.add(L);
  const Rr = drape(rw, h, C, 5); Rr.position.set(c.x1 - rw / 2, y + h / 2 + 0.03, c.z1 + 0.02); Rr.userData.part = "right"; g.add(Rr);
  const B = drape(W, h, C, 8); B.position.set(cx, y + h / 2 + 0.03, c.z0 - 0.02); B.rotation.y = Math.PI; g.add(B);
  for (const s of [1, -1]) { const S = drape(D, h, C, 6); S.position.set(s > 0 ? c.x1 + 0.02 : c.x0 - 0.02, y + h / 2 + 0.03, cz); S.rotation.y = s * Math.PI / 2; S.userData.part = s > 0 ? "sideR" : "sideL"; g.add(S); }
  // warm light leaking through the slit: a thin glowing strip just behind the gap
  const leak = new THREE.Mesh(new THREE.PlaneGeometry(c.slit * 0.9, h * 0.86), new THREE.MeshBasicMaterial({ color: "#ffc47a" })); leak.position.set(sx, y + h * 0.47, c.z1 - 0.03); leak.userData.part = "leak"; g.add(leak);
  // a red valance band on top of the front
  { const v = mesh(new THREE.BoxGeometry(W + 0.04, 0.1, 0.03), real("redwood", { metres: 0.6, rough: 0.7, tint: "#ff9a8a" }), cx, y + h - 0.02, c.z1 + 0.05); v.userData.part = "valance"; g.add(v); }
  return g; };

/** a red paper lantern with dark ribs, black caps and a gold tassel; `glow` lights its paper from inside */
export const lantern = (glow = 1) => {
  const g = new THREE.Group(), r = 0.27, h = 0.42;
  const paper = new THREE.MeshStandardMaterial({ color: "#d8382a", roughness: 0.85, emissive: new THREE.Color("#ff5a2a"), emissiveIntensity: 0.85 * glow, side: THREE.DoubleSide });
  const prof: [number, number][] = []; for (let i = 0; i <= 16; i++) { const a = -Math.PI / 2 + Math.PI * i / 16; prof.push([Math.max(0.09, r * Math.cos(a)), (h / 2) * Math.sin(a)]); }
  g.add(mesh(lathe(prof, 32), paper));
  const rib = new THREE.MeshStandardMaterial({ color: "#5a1a12", roughness: 0.7 });
  for (let k = 0; k < 12; k++) { const a = k * Math.PI / 6, cv = new THREE.EllipseCurve(0, 0, r + 0.004, h / 2 + 0.004, -Math.PI / 2, Math.PI / 2, false, 0).getPoints(16).map((p) => new THREE.Vector3(Math.cos(a) * Math.max(0.09, p.x), p.y, Math.sin(a) * Math.max(0.09, p.x)));
    g.add(mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(cv), 16, 0.004, 4), rib)); }
  const cap = new THREE.MeshStandardMaterial({ color: "#151212", roughness: 0.4 });
  g.add(mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.06, 20), cap, 0, h / 2, 0), mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.06, 20), cap, 0, -h / 2, 0));
  const gold = new THREE.MeshStandardMaterial({ color: "#d9a640", roughness: 0.6 });
  g.add(mesh(new THREE.CylinderGeometry(0.015, 0.04, 0.28, 10), gold, 0, -h / 2 - 0.17, 0), mesh(new THREE.SphereGeometry(0.03, 8, 6), gold, 0, -h / 2 - 0.04, 0));
  g.add(mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.9, 4), cap, 0, h / 2 + 0.45, 0));
  return g; };

/** a candle stand: black lacquer pole on a tripod foot, a drip tray, a red candle with a flame */
export const candleStand = (hgt = 1.15) => {
  const g = new THREE.Group(), B = M.black();
  g.add(mesh(new THREE.CylinderGeometry(0.025, 0.035, hgt, 10), B, 0, hgt / 2, 0));
  for (let k = 0; k < 3; k++) g.add(mesh(new THREE.BoxGeometry(0.04, 0.03, 0.32), B, Math.sin(k * 2.09) * 0.13, 0.02, Math.cos(k * 2.09) * 0.13).rotateY(k * 2.09));
  g.add(mesh(new THREE.CylinderGeometry(0.11, 0.07, 0.03, 18), new THREE.MeshStandardMaterial({ color: "#b88a3e", metalness: 0.7, roughness: 0.35 }), 0, hgt, 0));
  g.add(mesh(new THREE.CylinderGeometry(0.035, 0.038, 0.24, 12), new THREE.MeshStandardMaterial({ color: "#c2261e", roughness: 0.5 }), 0, hgt + 0.13, 0));
  const flame = new THREE.Mesh(new THREE.SphereGeometry(0.03, 10, 8), new THREE.MeshBasicMaterial({ color: "#ffd27a" })); flame.scale.set(0.7, 1.9, 0.7); flame.position.set(0, hgt + 0.3, 0); g.add(flame);
  return g; };

/** the altar: a long black table with a bronze tripod burner, incense sticks and two candles */
export const altar = () => {
  const g = new THREE.Group(), B = M.black();
  g.add(mesh(new THREE.BoxGeometry(1.5, 0.06, 0.5), B, 0, 0.88, 0));
  for (const [x, z] of [[-0.68, -0.2], [0.68, -0.2], [-0.68, 0.2], [0.68, 0.2]]) g.add(mesh(new THREE.BoxGeometry(0.06, 0.86, 0.06), B, x, 0.43, z));
  for (const s of [1, -1]) g.add(mesh(new THREE.BoxGeometry(0.14, 0.06, 0.52), B, s * 0.78, 0.93, 0).rotateZ(-s * 0.35));
  const Bz = bronze(), burner = new THREE.Group(); burner.position.set(0, 0.91, 0); g.add(burner);
  burner.add(mesh(lathe([[0.001, 0.06], [0.16, 0.07], [0.19, 0.14], [0.18, 0.24], [0.2, 0.26], [0.18, 0.27], [0.001, 0.24]]), Bz));
  for (let k = 0; k < 3; k++) burner.add(mesh(new THREE.CylinderGeometry(0.018, 0.012, 0.09, 6), Bz, Math.sin(k * 2.09) * 0.12, 0.04, Math.cos(k * 2.09) * 0.12));
  for (const s of [1, -1]) burner.add(mesh(new THREE.TorusGeometry(0.04, 0.012, 6, 12), Bz, s * 0.2, 0.3, 0).rotateY(Math.PI / 2));
  const stick = new THREE.MeshStandardMaterial({ color: "#7a3b22", roughness: 0.8 }), ember = new THREE.MeshBasicMaterial({ color: "#ff6a2a" });
  for (let k = 0; k < 3; k++) { const x = (k - 1) * 0.05; burner.add(mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.32, 4), stick, x, 0.4, 0).rotateZ((k - 1) * 0.12)); burner.add(mesh(new THREE.SphereGeometry(0.008, 6, 4), ember, x + (k - 1) * 0.02, 0.56, 0)); }
  // smoke: soft ribbons of a few transparent blobs rising and drifting
  const smoke = new THREE.Group(); smoke.position.set(0, 1.5, 0); smoke.userData.smoke = true; g.add(smoke);
  const sm = new THREE.MeshStandardMaterial({ color: "#d9d4e2", roughness: 1, transparent: true, opacity: 0.06, depthWrite: false });
  for (let k = 0; k < 9; k++) { const b = new THREE.Mesh(new THREE.SphereGeometry(0.025 + 0.01 * k, 10, 8), sm); b.position.set(0.03 * Math.sin(k * 1.7) + 0.015 * k, -0.45 + 0.09 * k, 0.02 * Math.cos(k)); b.scale.set(0.8, 2.2, 0.8); smoke.add(b); }
  for (const s of [1, -1]) { const c = candleStand(0.0); c.scale.setScalar(0.8); c.position.set(s * 0.55, 0.91, 0.05); g.add(c); }
  return g; };

/** the judge's table: a lacquered table, a wooden gavel block, a brush stand, an ink stone and a round seal box */
export const judgeTable = () => {
  const g = new THREE.Group(), B = M.black();
  g.add(mesh(new THREE.BoxGeometry(1.7, 0.08, 0.8), B, 0, 0.82, 0));
  g.add(mesh(new THREE.BoxGeometry(1.7, 0.78, 0.04), real("redwood", { metres: 0.8, rough: 0.45 }), 0, 0.4, 0.38));
  for (const s of [1, -1]) g.add(mesh(new THREE.BoxGeometry(0.08, 0.78, 0.76), B, s * 0.8, 0.39, 0));
  g.add(mesh(new THREE.BoxGeometry(0.22, 0.05, 0.08), M.wood(), -0.45, 0.885, 0.1));
  g.add(mesh(new THREE.BoxGeometry(0.26, 0.03, 0.18), new THREE.MeshStandardMaterial({ color: "#222024", roughness: 0.35 }), 0.4, 0.875, 0.05));
  g.add(mesh(new THREE.BoxGeometry(0.14, 0.01, 0.08), new THREE.MeshStandardMaterial({ color: "#050506", roughness: 0.05 }), 0.4, 0.893, 0.05));
  const holder = mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.14, 14), M.bamboo(), 0.02, 0.93, -0.15); g.add(holder);
  for (let k = 0; k < 4; k++) { const b = mesh(new THREE.CylinderGeometry(0.007, 0.007, 0.24, 5), M.bamboo(), 0.02 + 0.015 * (k - 1.5), 1.03, -0.15); b.rotation.z = 0.08 * (k - 1.5); g.add(b); }
  return g; };

/** the rear hall inside: tiled floor, ceiling beams and rafters, the bell on its frame inside the curtain, lanterns, altar, table */
export const hallInside = () => {
  const g = new THREE.Group(), y = REAR.floor;
  g.add(paving(REAR.x0 + 0.25, REAR.x1 - 0.25, REAR.z0 + 0.25, REAR.z1 - 0.3, y + 0.08, M.floorTile(), 0.5, 0.5));
  const top = REAR.eave - 0.1;
  for (let i = 0; i < 6; i++) { const z = REAR.z0 + 1.0 + i * (REAR.z1 - REAR.z0 - 1.6) / 5; g.add(mesh(new THREE.BoxGeometry(REAR.x1 - REAR.x0, 0.36, 0.28), M.wood(), 0, top - 0.18, z)); }
  for (let i = 0; i < 26; i++) { const x = REAR.x0 + 0.25 + i * (REAR.x1 - REAR.x0 - 0.5) / 25; g.add(mesh(new THREE.BoxGeometry(0.09, 0.09, REAR.z1 - REAR.z0), M.wood(), x, top + 0.05, (REAR.z0 + REAR.z1) / 2)); }
  g.add(mesh(new THREE.BoxGeometry(REAR.x1 - REAR.x0, 0.04, REAR.z1 - REAR.z0), M.floor(), 0, top + 0.12, (REAR.z0 + REAR.z1) / 2));
  for (const x of [-4.4, 2.2]) for (const z of [REAR.z0 + 3.2, REAR.z1 - 3.0]) g.add(mesh(new THREE.CylinderGeometry(0.17, 0.18, top - y, 20), M.black(), x, y + (top - y) / 2, z));
  // a scroll of blank silk hung on the back wall, and a low bench along it
  g.add(mesh(new THREE.BoxGeometry(1.1, 2.0, 0.02), new THREE.MeshStandardMaterial({ color: "#efe6d0", roughness: 0.9 }), -3.4, y + 2.0, REAR.z0 + 0.26));
  g.add(mesh(new THREE.BoxGeometry(1.2, 0.06, 0.03), M.black(), -3.4, y + 3.02, REAR.z0 + 0.28));
  g.add(mesh(new THREE.BoxGeometry(3.0, 0.08, 0.45), M.black(), -3.4, y + 0.45, REAR.z0 + 0.6));
  const F = bellFrame(); F.position.set(BELL.x, y, BELL.z); g.add(F);
  const BL = bell(); BL.position.set(BELL.x, y + BELL.top, BELL.z); BL.userData.bell = true; g.add(BL);
  g.add(curtainBox());
  const A = altar(); A.position.set(BELL.x + 2.4, y, CURTAIN.z0 + 0.4); A.rotation.y = -0.4; g.add(A);
  const T = judgeTable(); T.position.set(BELL.x + 2.4, y, BELL.z + 2.6); T.rotation.y = -0.9; g.add(T);
  const lamps: THREE.Vector3[] = [];
  for (const [x, z, hy] of [[BELL.x - 1.5, CURTAIN.z1 + 0.6, 2.75], [BELL.x + 1.5, CURTAIN.z1 + 0.6, 2.75], [-3.6, -18.6, 2.95], [3.9, -18.8, 2.95]]) { const L = lantern(); L.position.set(x, y + hy, z); g.add(L); lamps.push(L.position.clone()); }
  for (const dx of [0.65, 1.4]) { const c = candleStand(); c.position.set(BELL.x + dx, y, CURTAIN.z1 + 0.3); g.add(c); }
  projectUV(g); return { g, lamps }; };

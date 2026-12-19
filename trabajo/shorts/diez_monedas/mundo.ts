// Las diez monedas · THE WORLD: Kamakura, an autumn night in the 13th century. Photo textures in metres, real relief, no ink on
// terrain or buildings. The Nameri river (stone bed, dark water that mirrors the torches, reeds and silver susuki on the banks),
// the arched bridge of dark wood with bronze knobs, plank houses with thatched roofs and lit paper windows, stone lanterns,
// red maples and a willow, the torch seller's stall, black pine hills under a big moon, mist on the water.
// Far away, the judge's bare room: tatami, a paper lamp, a low table with salt and one dried fish.
import * as THREE from "three";
import { real } from "../../kit/real_materials";
import { fire, type Fire } from "./fuego";
import { HALF, BED, BANK, BRIDGE, deckY, groundY, HOUSES, STALL, HOUSE, sat, WATER, RICE, SANDAL, NORIA } from "./layout";

let seed = 1275;
export const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
export const M = {
  ground: () => real("soil", { metres: 2.2, stain: 0.3, rough: 1, vertexColors: true }),
  earth: () => real("earth", { metres: 1.4, stain: 0.3 }),
  rock: () => real("rock", { metres: 1.2, stain: 0.3 }),
  drystone: () => real("drystone", { metres: 1.4, stain: 0.3 }),
  wood: () => real("wood", { metres: 1.2, stain: 0.3, tint: "#a08a78" }),
  planks: () => real("planks", { metres: 1.6, stain: 0.3, tint: "#8a7462" }),
  bark: () => real("bark", { metres: 1.0, stain: 0.2 }),
  thatch: () => real("thatch", { metres: 1.4, stain: 0.3 }),
  plaster: () => real("plaster", { metres: 2.0, stain: 0.2, tint: "#f4efe6" }),
  hemp: () => real("hemp", { metres: 1.0, stain: 0.1 }),
  trodden: () => real("trodden", { metres: 2.6, stain: 0.2, rough: 0.95, tint: "#c8b8a0" }),
};
export const flatMat = (c: string, r = 0.85, metal = 0) => new THREE.MeshStandardMaterial({ color: c, roughness: r, metalness: metal });
const add = (g: THREE.Object3D, geo: THREE.BufferGeometry, m: THREE.Material, x: number, y: number, z: number, ry = 0) => {
  const me = new THREE.Mesh(geo, m); me.position.set(x, y, z); me.rotation.y = ry; me.castShadow = me.receiveShadow = true; g.add(me); return me; };
export const box = (g: THREE.Object3D, w: number, h: number, d: number, m: THREE.Material, x: number, y: number, z: number, ry = 0) => add(g, new THREE.BoxGeometry(w, h, d), m, x, y + h / 2, z, ry);
export const cyl = (g: THREE.Object3D, r0: number, r1: number, h: number, m: THREE.Material, x: number, y: number, z: number, seg = 14) => add(g, new THREE.CylinderGeometry(r0, r1, h, seg), m, x, y + h / 2, z);
export const log = (g: THREE.Object3D, a: THREE.Vector3, b: THREE.Vector3, r: number, m: THREE.Material) => {
  const d = b.clone().sub(a), me = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.9, r, d.length(), 8), m);
  me.position.copy(a).addScaledVector(d, 0.5); me.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); me.castShadow = me.receiveShadow = true; g.add(me); return me; };
const lathe = (p: [number, number][], m: THREE.Material, seg = 20) => new THREE.Mesh(new THREE.LatheGeometry(p.map(([r, y]) => new THREE.Vector2(r, y)), seg), m);

/** a sign painted on a board or cloth (world signs are in English) */
export function sign(text: string, w: number, h: number, o: { bg?: string; fg?: string } = {}) {
  const cv = document.createElement("canvas"); cv.width = 512; cv.height = Math.round((512 * h) / w); const c = cv.getContext("2d")!;
  c.fillStyle = o.bg ?? "#e8d8b8"; c.fillRect(0, 0, cv.width, cv.height);
  c.fillStyle = o.fg ?? "#2a1a10"; let fs = Math.round(cv.height * 0.6); c.font = `bold ${fs}px Georgia, serif`; while (c.measureText(text).width > cv.width * 0.84 && fs > 10) { fs -= 2; c.font = `bold ${fs}px Georgia, serif`; }
  c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(text, cv.width / 2, cv.height * 0.54);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  const me = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: t, roughness: 0.9, side: THREE.DoubleSide, emissive: "#ffffff", emissiveMap: t, emissiveIntensity: 0.12 })); return me;
}

// ======================================================================================================== ROOF (thatch, from cometa_de_fuego)
export function thatchRoof(w: number, d: number, H: number, ridge: number) {
  const g = new THREE.Group(), nx = 40, nz = 24, hw = w / 2, hd = d / 2, rh = Math.min(ridge, hw - 0.01);
  const Y = (x: number, z: number) => { const t = sat(Math.max(Math.abs(z) / hd, (Math.abs(x) - rh) / (hw - rh))); return H * (1 - Math.pow(t, 1.6)); };
  const grid = (dy: number) => { const geo = new THREE.PlaneGeometry(w, d, nx, nz); geo.rotateX(-Math.PI / 2); const p = geo.attributes.position;
    for (let i = 0; i < p.count; i++) p.setY(i, Y(p.getX(i), p.getZ(i)) + dy); geo.computeVertexNormals(); return geo; };
  const top = new THREE.Mesh(grid(0), M.thatch()); top.castShadow = top.receiveShadow = true; g.add(top);
  const und = new THREE.Mesh(grid(-0.32), M.thatch()); (und.material as THREE.MeshStandardMaterial).side = THREE.BackSide; g.add(und);
  // the ridge cap of bark and bamboo, and the cross-sticks that hold it
  box(g, 2 * rh + 0.6, 0.3, 0.6, M.bark(), 0, H - 0.12, 0);
  for (let k = -3; k <= 3; k++) { const s = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.9, 0.06), flatMat("#3a2a1c", 1)); s.position.set(k * (rh / 3), H + 0.1, 0); s.rotation.x = 0.8; g.add(s);
    const s2 = s.clone(); s2.rotation.x = -0.8; g.add(s2); }
  return g;
}

// ======================================================================================================== THE RIVER
export type River = { root: THREE.Group; water: THREE.Mesh; lampMat: THREE.MeshBasicMaterial; lanternMat: THREE.MeshBasicMaterial; fires: Fire[]; lamps: THREE.Vector3[]; windows: THREE.MeshStandardMaterial[]; moon: THREE.Sprite; mist: THREE.Mesh[]; stall: THREE.Group };
export function river(): River {
  const g = new THREE.Group(), fires: Fire[] = [], lamps: THREE.Vector3[] = [], windows: THREE.MeshStandardMaterial[] = [], lampMat = new THREE.MeshBasicMaterial({ color: "#ffc070", toneMapped: false }), lanternMat = new THREE.MeshBasicMaterial({ color: "#ff6a3a", toneMapped: false });
  // the ground: bed of pebbly grey-brown, damp dark band at the water, earth banks with grass, the street on top
  const W = 140, Lz = 220, geo = new THREE.PlaneGeometry(W, Lz, 280, 330); geo.rotateX(-Math.PI / 2);
  const p = geo.attributes.position, col = new Float32Array(p.count * 3);
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i) + 20; p.setZ(i, z); const y = groundY(x, z); p.setY(i, y);
    const a = Math.abs(x), bed = 1 - sat((a - HALF + 0.3) / 1.2), grass = sat((a - HALF - 0.6) / 1.2) * (1 - sat((a - HALF - 3.2) / 0.8)), street = sat((a - HALF - 3.2) / 0.8);
    const n = 0.06 * Math.sin(x * 1.7 + z * 0.9) + 0.05 * Math.sin(x * 5.1 - z * 3.7);
    const c = [0.5 + n, 0.48 + n, 0.44 + n]; // bed: dark grey-brown
    const gc = [0.62 + n, 0.7 + n, 0.46 + n], sc = [0.86 + n, 0.8 + n, 0.7 + n];
    for (let k = 0; k < 3; k++) col[i * 3 + k] = (c[k] * bed + gc[k] * grass + sc[k] * street) / Math.max(1e-3, bed + grass + street) * (1 - 0.25 * sat(1 - Math.abs(a - HALF) / 0.4)); }
  geo.setAttribute("color", new THREE.BufferAttribute(col, 3)); geo.computeVertexNormals();
  const gr = new THREE.Mesh(geo, M.ground()); gr.receiveShadow = true; g.add(gr);
  const o = new THREE.Object3D();
  // round stones on the bed and at the foot of the banks
  const peb = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 1), M.rock(), 2600);
  for (let i = 0; i < 2600; i++) { const x = (rnd() - 0.5) * (HALF * 2 + 1.2), z = -40 + rnd() * 120, r = 0.05 + rnd() * rnd() * 0.22; o.position.set(x, groundY(x, z) + r * 0.25, z); o.scale.set(r, r * 0.6, r * 1.15); o.rotation.set(rnd(), rnd() * 6, rnd()); o.updateMatrix(); peb.setMatrixAt(i, o.matrix); }
  peb.castShadow = peb.receiveShadow = true; g.add(peb);
  // dry-stone revetment at the foot of each bank
  for (const s of [-1, 1]) for (let z = -40; z < 80; z += 1.1) { const b = new THREE.Mesh(new THREE.DodecahedronGeometry(0.34 + rnd() * 0.12, 0), M.drystone()); const x = s * (HALF + 0.25 + rnd() * 0.2); b.position.set(x, groundY(x, z) + 0.1, z); b.scale.set(1, 0.75, 1.3); b.rotation.set(rnd(), rnd() * 6, rnd()); b.castShadow = b.receiveShadow = true; g.add(b); }
  // weed on the bed (dark green ribbons lying with the current)
  const weed = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.12, 0.9).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: "#2e5a3a", roughness: 0.8, side: THREE.DoubleSide }), 500);
  for (let i = 0; i < 500; i++) { const x = (rnd() - 0.5) * HALF * 1.8, z = -40 + rnd() * 120; o.position.set(x, groundY(x, z) + 0.03, z); o.rotation.set(0, (rnd() - 0.5) * 0.5, 0); o.scale.set(1, 1, 0.6 + rnd()); o.updateMatrix(); weed.setMatrixAt(i, o.matrix); }
  g.add(weed);
  // reeds and silver susuki grass along both banks
  const reedG = new THREE.ConeGeometry(0.009, 1, 4).translate(0, 0.5, 0), reed = new THREE.InstancedMesh(reedG, flatMat("#8a8a5a", 0.9), 2600), plume = new THREE.InstancedMesh(new THREE.SphereGeometry(0.06, 6, 5).scale(0.6, 2.4, 0.6), flatMat("#dcd8c8", 0.95), 700);
  let np = 0;
  for (let i = 0; i < 2600; i++) { const s = rnd() < 0.5 ? -1 : 1, z = -40 + rnd() * 120; if (Math.abs(z - BRIDGE.z) < 2.2) continue; const x = s * (HALF + 0.4 + rnd() * 1.0), h = 0.45 + rnd() * 0.6; if (s > 0 && z > -15 && z < 6) continue;
    const lx = (rnd() - 0.5) * 0.4, lz = (rnd() - 0.5) * 0.4; o.position.set(x, groundY(x, z), z); o.rotation.set(lx, 0, lz); o.scale.set(1, h, 1); o.updateMatrix(); reed.setMatrixAt(i, o.matrix);
    if (rnd() < 0.27 && np < 700) { o.position.set(x + Math.sin(lz) * -h, groundY(x, z) + h * 0.98, z + Math.sin(lx) * h); o.rotation.set(lx * 2, rnd() * 6, lz * 2 + 0.3); o.scale.setScalar(1); o.updateMatrix(); plume.setMatrixAt(np++, o.matrix); } }
  plume.count = np; reed.castShadow = true; g.add(reed, plume);
  // the water: dark, a little see-through near (the stones show), mirror-like under the torches; slow ripples in the mesh
  const wg = new THREE.PlaneGeometry(HALF * 2 + 0.7, 200, 40, 400); wg.rotateX(-Math.PI / 2); const wp = wg.attributes.position;
  for (let i = 0; i < wp.count; i++) { const x = wp.getX(i), z = wp.getZ(i) + 20; wp.setZ(i, z); wp.setY(i, WATER + 0.004 * Math.sin(z * 3.1 + x * 1.9) * Math.cos(x * 2.7 - z * 1.3) + 0.003 * Math.sin(z * 7.3 - x * 4.1 + Math.sin(x * 3) * 2)); }
  wg.computeVertexNormals();
  const water = new THREE.Mesh(wg, new THREE.MeshStandardMaterial({ color: "#0c2238", roughness: 0.24, metalness: 0.2, transparent: true, opacity: 0.94, depthWrite: false, envMapIntensity: 0.6 }));
  water.renderOrder = 50; g.add(water); // after the cards: legs under the surface are tinted

  // ---- THE BRIDGE: an arch of dark planks, rails with bronze knobs, piers standing in the water
  const br = new THREE.Group(); br.position.z = BRIDGE.z; g.add(br);
  const plank = M.planks(), dark = M.wood(), bronze = flatMat("#b08a3a", 0.35, 0.8);
  const n = 34, X0 = -BRIDGE.span - 1.6, X1 = BRIDGE.span + 1.6;
  for (let i = 0; i < n; i++) { const x = X0 + ((i + 0.5) / n) * (X1 - X0), y = Math.max(deckY(x), groundY(x, BRIDGE.z) + 0.05), dx = (X1 - X0) / n, sl = Math.atan2(deckY(x + 0.05) - deckY(x - 0.05), 0.1);
    const b = box(br, dx * 1.04, 0.09, BRIDGE.half * 2, plank, x, y - 0.09, 0); b.rotation.z = sl; }
  // beams under the deck and the piers
  for (const s of [-1, 1]) { const pts: THREE.Vector3[] = []; for (let i = 0; i <= 24; i++) { const x = -BRIDGE.span + (i / 24) * 2 * BRIDGE.span; pts.push(new THREE.Vector3(x, deckY(x) - 0.2, s * (BRIDGE.half - 0.1))); }
    const tube = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 40, 0.1, 6), dark); tube.castShadow = true; br.add(tube); }
  for (const px of [-2.4, 0, 2.4]) for (const s of [-1, 1]) { const top = deckY(px) - 0.2, bot = groundY(px, BRIDGE.z) - 0.1; cyl(br, 0.13, 0.15, top - bot, dark, px, bot, s * (BRIDGE.half - 0.15), 10); }
  for (const px of [-2.4, 0, 2.4]) box(br, 0.16, 0.16, BRIDGE.half * 2 + 0.3, dark, px, deckY(px) - 0.42, 0);
  // the rails: posts with onion-shaped bronze knobs (giboshi) and two rails following the arch
  for (const s of [-1, 1]) {
    const posts = [-6.6, -4.4, -2.2, 0, 2.2, 4.4, 6.6];
    posts.forEach((x) => { const y = Math.max(deckY(x), groundY(x, BRIDGE.z) + 0.05); box(br, 0.14, 0.95, 0.14, dark, x, y, s * BRIDGE.half);
      const k = lathe([[0.001, 0], [0.1, 0.02], [0.12, 0.1], [0.08, 0.2], [0.02, 0.3], [0.001, 0.34]], bronze); k.position.set(x, y + 0.95, s * BRIDGE.half); k.castShadow = true; br.add(k); });
    for (const hy of [0.88, 0.45]) { const pts: THREE.Vector3[] = []; for (let i = 0; i <= 30; i++) { const x = -6.6 + (i / 30) * 13.2; pts.push(new THREE.Vector3(x, Math.max(deckY(x), groundY(x, BRIDGE.z) + 0.05) + hy, s * BRIDGE.half)); }
      const r = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 60, hy > 0.6 ? 0.05 : 0.035, 6), dark); r.castShadow = true; br.add(r); } }

  // ---- THE HOUSES: low plank houses with thatched roofs and lit paper windows, fronts to the river, on both banks
  const wall = M.planks(), post = M.wood();
  for (const s of [-1, 1]) for (let z = HOUSES.z0, k = 0; z <= HOUSES.z1; z += HOUSES.step, k++) {
    if (Math.abs(z - BRIDGE.z) < 4.5) continue;
    const w = 5.2 + rnd() * 1.4, d = 4.2 + rnd() * 0.8, h = 2.1 + rnd() * 0.3, x = s * (HOUSES.x + d / 2 + rnd() * 0.8), y = groundY(x, z) - 0.05;
    const hs = new THREE.Group(); hs.position.set(x, y, z); hs.rotation.y = s > 0 ? -Math.PI / 2 : Math.PI / 2; g.add(hs);
    box(hs, w, h, d, wall, 0, 0, 0); box(hs, w + 0.1, 0.25, d + 0.1, M.drystone(), 0, -0.05, 0);
    for (const px of [-w / 2, -w / 6, w / 6, w / 2]) box(hs, 0.16, h, 0.16, post, px, 0, d / 2 + 0.02);
    // two paper windows (shoji) lit warm from inside, and a noren curtain over the door
    const wm = new THREE.MeshStandardMaterial({ color: "#f0e4c8", emissive: "#ffb460", emissiveIntensity: 1.1, roughness: 0.9 }); windows.push(wm);
    for (const wx of [-w / 3, w / 3]) { const win = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 0.8), wm); win.position.set(wx, 1.15, d / 2 + 0.03); hs.add(win);
      for (let q = -1; q <= 1; q++) { box(hs, 0.03, 0.8, 0.03, post, wx + q * 0.37, 0.75, d / 2 + 0.05); } box(hs, 1.12, 0.03, 0.03, post, wx, 1.15, d / 2 + 0.05); }
    const nc = ["#2a3e6a", "#6a2a2a", "#3a4a3a", "#e8dcc0"][k % 4]; for (let q = 0; q < 3; q++) box(hs, 0.34, 0.6, 0.02, flatMat(nc, 0.95), -0.38 + q * 0.38, h - 0.7, d / 2 + 0.06);
    const rf = thatchRoof(w + 1.4, d + 1.6, 1.8, (w - d) / 2 + 0.4); rf.position.y = h; hs.add(rf);
    // a red paper lantern hung under the eave by the door: a live light for the street at night
    const ln = new THREE.Mesh(new THREE.SphereGeometry(0.2, 14, 10), lanternMat); ln.scale.y = 1.35; ln.position.set(w / 2 - 0.7, h - 0.35, d / 2 + 0.45); hs.add(ln);
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.05, 10), flatMat("#1a1410", 0.6)); cap.position.set(w / 2 - 0.7, h - 0.06, d / 2 + 0.45); hs.add(cap);
    hs.updateMatrixWorld(true); lamps.push(ln.getWorldPosition(new THREE.Vector3()));
  }
  // ---- STONE LANTERNS (toro) along the banks, each a small live flame
  const stone = M.drystone();
  const toroAt = (x: number, z: number) => { const t = new THREE.Group(), y = groundY(x, z); t.position.set(x, y, z); g.add(t);
    cyl(t, 0.22, 0.26, 0.12, stone, 0, 0, 0, 6); cyl(t, 0.08, 0.1, 0.55, stone, 0, 0.12, 0, 8); cyl(t, 0.2, 0.18, 0.1, stone, 0, 0.67, 0, 6);
    box(t, 0.3, 0.3, 0.3, stone, 0, 0.77, 0); const rf = new THREE.Mesh(new THREE.ConeGeometry(0.34, 0.24, 6), stone); rf.position.y = 1.19; rf.castShadow = true; t.add(rf);
    const lm = new THREE.Mesh(new THREE.BoxGeometry(0.31, 0.16, 0.31), lampMat); lm.position.y = 0.94; t.add(lm);
    lamps.push(new THREE.Vector3(x, y + 0.95, z)); };
  for (const [x, z] of [[4.9, -17], [-4.9, 0], [4.9, 14.5], [-4.9, 15], [4.9, 26], [-4.9, 32], [4.9, -20], [-4.9, -14]]) toroAt(x, z);
  // ---- TREES: red maples and one willow over the water
  const leafR = [flatMat("#c8382a", 0.9), flatMat("#e0602c", 0.9), flatMat("#a82a2a", 0.9)];
  const maple = (x: number, z: number, s: number) => { const t = new THREE.Group(); t.position.set(x, groundY(x, z), z); g.add(t); const B = M.bark();
    log(t, new THREE.Vector3(0, -0.2, 0), new THREE.Vector3(0.3 * s, 2.2 * s, 0.1), 0.16 * s, B);
    for (let i = 0; i < 4; i++) { const a = i * 1.6 + rnd(); log(t, new THREE.Vector3(0.3 * s, 2.0 * s, 0.1), new THREE.Vector3(Math.cos(a) * 1.4 * s, 3.0 * s, Math.sin(a) * 1.4 * s), 0.07 * s, B); }
    for (let i = 0; i < 14; i++) { const a = rnd() * 6.28, d = rnd() * 1.7 * s, l = new THREE.Mesh(new THREE.IcosahedronGeometry((0.6 + rnd() * 0.4) * s, 1), leafR[i % 3]); l.position.set(Math.cos(a) * d, (2.9 + rnd() * 1.2) * s, Math.sin(a) * d); l.scale.y = 0.7; l.castShadow = true; t.add(l); } };
  for (const [x, z, s] of [[6.4, -25, 1.1], [-6.4, 4, 1.0], [6.6, 20, 1.2], [-6.2, 24, 0.95], [-6.8, -22, 1.1], [6.5, 36, 1.0]]) maple(x, z, s);
  { const t = new THREE.Group(), x = -5.0, z = 12.6; t.position.set(x, groundY(x, z), z); g.add(t); log(t, new THREE.Vector3(0, -0.2, 0), new THREE.Vector3(0.4, 3.6, 0), 0.2, M.bark());
    // the willow: thin drooping strands hanging from the crown, curving down and out (no bamboo poles)
    const wm = flatMat("#5e7a3a", 0.9); for (let i = 0; i < 160; i++) { const a = rnd() * 6.28, d = 0.3 + rnd() * 1.7, len = 1.6 + rnd() * 1.8, pts: THREE.Vector3[] = [];
      for (let k = 0; k <= 5; k++) { const u = k / 5; pts.push(new THREE.Vector3(0.4 + Math.cos(a) * (d + u * 0.35), 3.7 + 0.25 * Math.sin(u * 2) - u * u * len, Math.sin(a) * (d + u * 0.35))); }
      const st = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 8, 0.012 + rnd() * 0.01, 3), wm); st.castShadow = true; t.add(st); } }
  // ---- THE TORCH SELLER'S STALL: a plank counter under a little roof, bundles of pine torches, one burning in a stand, a sign
  const stall = new THREE.Group(); { const x = STALL.x, z = STALL.z, y = groundY(x, z); stall.position.set(x, y, z); stall.rotation.y = -Math.PI / 2; g.add(stall);
    box(stall, 1.8, 0.85, 0.7, M.planks(), 0, 0, 0); for (const px of [-0.85, 0.85]) for (const pz of [-0.3, 0.3]) box(stall, 0.08, 2.1, 0.08, post, px, 0, pz);
    const rf = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.06, 1.2), M.thatch()); rf.position.set(0, 2.15, 0.05); rf.rotation.x = 0.25; rf.castShadow = true; stall.add(rf);
    const pine = flatMat("#8a5a30", 0.9), tie = flatMat("#d8c890", 0.9);
    for (let i = 0; i < 5; i++) { const b = new THREE.Group(); for (let k = 0; k < 6; k++) { const s = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.03, 0.8, 5), pine); s.position.set((k % 3 - 1) * 0.05, 0, Math.floor(k / 3) * 0.05 - 0.025); b.add(s); }
      const t1 = new THREE.Mesh(new THREE.TorusGeometry(0.09, 0.015, 4, 12), tie); t1.rotation.x = Math.PI / 2; b.add(t1); b.position.set(-0.7 + i * 0.32, 1.0, 0.05); b.rotation.set(Math.PI / 2 - 0.3, 0, 0.2 * (i - 2)); stall.add(b); }
    const sg = sign("TORCHES", 1.2, 0.36, { bg: "#e8d4a8", fg: "#8a1a10" }); sg.position.set(0, 1.75, 0.38); stall.add(sg);
    const st = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.04, 1.6, 6), post); st.position.set(1.05, 0.8, 0.45); stall.add(st);
    const fl = fire(0.5, 0.26, { tongues: 3, glow: 0.6 }); fl.g.position.set(1.05, 1.62, 0.45); stall.add(fl.g); fires.push(fl);
    lamps.push(new THREE.Vector3(x - 0.45, y + 1.8, z + 1.05)); }
  // ---- THE HILLS: black pine hills behind the town, a big pale moon, mist lying on the water
  const hg = new THREE.PlaneGeometry(1600, 1600, 160, 160); hg.rotateX(-Math.PI / 2); const hp = hg.attributes.position;
  for (let i = 0; i < hp.count; i++) { const x = hp.getX(i), z = hp.getZ(i), r = Math.hypot(x, z - 20), ring = sat((r - 60) / 60);
    hp.setY(i, BANK - 0.5 + ring * (22 + 16 * Math.sin(x * 0.011 + 1) * Math.cos(z * 0.013) + 9 * Math.sin(x * 0.031 - z * 0.027)) - (1 - ring) * 3); }
  hg.computeVertexNormals(); const hills = new THREE.Mesh(hg, new THREE.MeshStandardMaterial({ color: "#1c2a26", roughness: 1 })); hills.position.y = -0.02; g.add(hills);
  const moonTex = (() => { const cv = document.createElement("canvas"); cv.width = cv.height = 256; const c = cv.getContext("2d")!; const gr = c.createRadialGradient(128, 128, 0, 128, 128, 128);
    gr.addColorStop(0, "rgba(255,252,236,1)"); gr.addColorStop(0.3, "rgba(250,246,224,1)"); gr.addColorStop(0.34, "rgba(210,220,255,0.35)"); gr.addColorStop(1, "rgba(160,180,255,0)"); c.fillStyle = gr; c.fillRect(0, 0, 256, 256);
    c.fillStyle = "rgba(200,196,180,0.35)"; for (const [x, y, r] of [[110, 108, 14], [148, 140, 18], [120, 150, 9], [145, 100, 8]]) { c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); }
    const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t; })();
  const moon = new THREE.Sprite(new THREE.SpriteMaterial({ map: moonTex, transparent: true, depthWrite: false, fog: false, toneMapped: false })); moon.renderOrder = -4; g.add(moon);
  const mistTex = (() => { const cv = document.createElement("canvas"); cv.width = 256; cv.height = 64; const c = cv.getContext("2d")!; for (let i = 0; i < 14; i++) { const x = 20 + rnd() * 216, y = 32 + (rnd() - 0.5) * 16, r = 18 + rnd() * 26; const gr = c.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, "rgba(220,230,255,.42)"); gr.addColorStop(1, "rgba(220,230,255,0)"); c.fillStyle = gr; c.fillRect(0, 0, 256, 64); }
    const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t; })();
  const mist: THREE.Mesh[] = []; for (let i = 0; i < 10; i++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(9, 1.2), new THREE.MeshBasicMaterial({ map: mistTex, transparent: true, depthWrite: false, opacity: 0.5, fog: false })); m.position.set((rnd() - 0.5) * 3, 0.35 + rnd() * 0.3, 16 + i * 6); m.renderOrder = 52; g.add(m); mist.push(m); }
  return { root: g, water, lampMat, lanternMat, fires, lamps, windows, moon, mist, stall };
}

// ======================================================================================================== THE JUDGE'S ROOM
export function room() {
  const g = new THREE.Group(), { x, z, w, d, h } = HOUSE; g.position.set(x, 0, z);
  // tatami floor: straw mats with dark cloth borders
  const tat = (() => { const cv = document.createElement("canvas"); cv.width = 512; cv.height = 512; const c = cv.getContext("2d")!; c.fillStyle = "#c8c08a"; c.fillRect(0, 0, 512, 512);
    for (let y = 0; y < 512; y += 3) { c.fillStyle = `rgba(110,100,50,${0.08 + 0.08 * Math.random()})`; c.fillRect(0, y, 512, 1); }
    c.fillStyle = "#3a3428"; c.fillRect(0, 0, 512, 14); c.fillRect(0, 498, 512, 14); c.fillRect(250, 0, 12, 512);
    const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(w / 1.8, d / 1.8); return t; })();
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(w, d).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ map: tat, roughness: 0.9 })); fl.receiveShadow = true; g.add(fl);
  // plaster back wall and a side wall with dark posts; on the other side sliding paper doors (shoji), blue with the moonlight
  box(g, w, h, 0.12, M.plaster(), 0, 0, -d / 2); box(g, 0.12, h, d, M.plaster(), -w / 2, 0, 0);
  const post = M.wood(); for (const px of [-w / 2, -w / 6, w / 6, w / 2]) box(g, 0.14, h, 0.14, post, px, 0, -d / 2 + 0.07);
  box(g, w, 0.14, 0.16, post, 0, h - 0.14, -d / 2 + 0.08); box(g, w, 0.1, 0.16, post, 0, 1.75, -d / 2 + 0.08);
  const sh = new THREE.MeshStandardMaterial({ color: "#c8d4f0", emissive: "#7088c0", emissiveIntensity: 0.55, roughness: 0.95 });
  const shoji = new THREE.Mesh(new THREE.PlaneGeometry(d, 1.75), sh); shoji.position.set(w / 2, 0.875, 0); shoji.rotation.y = -Math.PI / 2; g.add(shoji);
  for (let k = 0; k <= 6; k++) box(g, 0.04, 1.75, 0.04, post, w / 2 - 0.03, 0, -d / 2 + (k / 6) * d); for (let k = 0; k <= 4; k++) box(g, 0.04, 0.04, d, post, w / 2 - 0.03, (k / 4) * 1.71, 0);
  // the alcove (tokonoma) with a hanging scroll of one brush stroke, a ceiling of planks
  box(g, 1.5, 0.12, 0.6, post, -w / 2 + 1.0, 0, -d / 2 + 0.36);
  const scr = (() => { const cv = document.createElement("canvas"); cv.width = 128; cv.height = 384; const c = cv.getContext("2d")!; c.fillStyle = "#efe6d0"; c.fillRect(0, 0, 128, 384); c.fillStyle = "#6a4a2a"; c.fillRect(0, 0, 128, 20); c.fillRect(0, 364, 128, 20);
    c.strokeStyle = "#1a1410"; c.lineWidth = 12; c.lineCap = "round"; c.beginPath(); c.moveTo(64, 70); c.quadraticCurveTo(40, 170, 70, 230); c.quadraticCurveTo(90, 270, 56, 320); c.stroke(); const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t; })();
  const sc = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 1.5), new THREE.MeshStandardMaterial({ map: scr, roughness: 0.9 })); sc.position.set(-w / 2 + 1.0, 1.15, -d / 2 + 0.08); g.add(sc);
  const ceil = new THREE.Mesh(new THREE.PlaneGeometry(w, d).rotateX(Math.PI / 2), M.planks()); ceil.position.y = h; g.add(ceil);
  // the paper floor lamp (andon) and a law book box
  const an = new THREE.Group(); an.position.set(0.16, 0, -1.3); g.add(an); box(an, 0.34, 0.06, 0.34, post, 0, 0, 0);
  for (const [a, b] of [[-0.15, -0.15], [0.15, -0.15], [-0.15, 0.15], [0.15, 0.15]]) box(an, 0.03, 0.98, 0.03, post, a, 0.06, b);
  const pap = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.42, 0.3), new THREE.MeshBasicMaterial({ color: "#ffd890", toneMapped: false })); pap.position.y = 0.82; an.add(pap);
  { const cv = document.createElement("canvas"); cv.width = cv.height = 64; const c = cv.getContext("2d")!; const gr = c.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, "rgba(255,200,120,.8)"); gr.addColorStop(1, "rgba(255,160,80,0)"); c.fillStyle = gr; c.fillRect(0, 0, 64, 64);
    const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false })); halo.scale.setScalar(1.1); halo.position.y = 0.82; an.add(halo); }
  box(g, 0.5, 0.3, 0.36, M.wood(), -1.6, 0, -1.4); box(g, 0.44, 0.06, 0.3, flatMat("#e8dcc0", 0.9), -1.6, 0.3, -1.4);
  return { g, lamp: new THREE.Vector3(x + 0.16, 0.84, z - 1.3) };
}

// ======================================================================================================== THE DAY MARKET (rows 15-16)
/** a stall like the torch seller's (counter, four posts, a thatch slope, a sign), facing the river (−x) */
function stallAt(x: number, z: number, text: string) { const t = new THREE.Group(), y = groundY(x, z); t.position.set(x, y, z); t.rotation.y = -Math.PI / 2; const post = M.wood();
  box(t, 1.8, 0.85, 0.7, M.planks(), 0, 0, 0); for (const px of [-0.85, 0.85]) for (const pz of [-0.3, 0.3]) box(t, 0.08, 2.1, 0.08, post, px, 0, pz);
  const rf = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.06, 1.2), M.thatch()); rf.position.set(0, 2.15, 0.05); rf.rotation.x = 0.25; rf.castShadow = true; t.add(rf);
  const sg = sign(text, 1.2, 0.36, { bg: "#e8d4a8", fg: "#2a3a6a" }); sg.position.set(0, 1.75, 0.38); t.add(sg); return t; }
export type Market = { g: THREE.Group; wheel: THREE.Group; buckets: THREE.Object3D[] };
export function market(): Market {
  const g = new THREE.Group();
  // rice: straw sacks stacked on and in front of the counter, a wooden measure full of white rice
  const rs = stallAt(RICE.x, RICE.z, "RICE"); g.add(rs); const straw = flatMat("#d8c088", 0.95), rice = flatMat("#f6f4ec", 0.8);
  for (const [a, b, c] of [[-1.15, 0, -0.1], [1.15, 0, -0.1], [-1.15, 0.45, -0.1]]) { const sk = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.24, 0.5, 12), straw); sk.rotation.z = Math.PI / 2; sk.position.set(a, b + 0.22, c); sk.castShadow = true; rs.add(sk); }
  const ms = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.16, 0.3), M.wood()); ms.position.set(0.3, 0.93, 0.25); rs.add(ms); const mr = new THREE.Mesh(new THREE.SphereGeometry(0.15, 12, 6, 0, Math.PI * 2, 0, Math.PI / 2), rice); mr.scale.y = 0.4; mr.position.set(0.3, 1.0, 0.25); rs.add(mr);
  // sandals: pairs of straw sandals hung on a cord and lying on the counter
  const ss = stallAt(SANDAL.x, SANDAL.z, "SANDALS"); g.add(ss); const zm = flatMat("#d8b870", 0.95), cord = flatMat("#8a2a2a", 0.8);
  for (let i = 0; i < 6; i++) { const z = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.02, 14), zm); z.scale.set(1, 1, 2.1); z.rotation.x = Math.PI / 2; z.position.set(-0.7 + i * 0.28, 1.55, 0.36); ss.add(z);
    const z2 = z.clone(); z2.rotation.x = 0; z2.position.set(-0.6 + i * 0.24, 0.87, 0.05 + (i % 2) * 0.12); ss.add(z2); }
  const cl = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 1.8, 4), cord); cl.rotation.z = Math.PI / 2; cl.position.set(0, 1.65, 0.36); ss.add(cl);
  // the waterwheel at the edge of the water: a timber frame, the wheel with paddles and bamboo buckets, a trough
  const wheel = new THREE.Group(), buckets: THREE.Object3D[] = [], y0 = groundY(NORIA.x, NORIA.z), wood = M.wood(), dark = flatMat("#4a3828", 0.9);
  wheel.position.set(NORIA.x, WATER + NORIA.r - 0.35, NORIA.z); g.add(wheel);
  for (const s of [-0.25, 0.25]) { const rim = new THREE.Mesh(new THREE.TorusGeometry(NORIA.r, 0.05, 6, 40), dark); rim.rotation.y = Math.PI / 2; rim.position.x = s; rim.castShadow = true; wheel.add(rim); }
  for (let k = 0; k < 12; k++) { const a = (k / 12) * Math.PI * 2, sp = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.05, 0.05), wood); sp.position.set(0, Math.sin(a) * NORIA.r * 0.5, Math.cos(a) * NORIA.r * 0.5); wheel.add(sp);
    const sk = new THREE.Mesh(new THREE.BoxGeometry(0.05, NORIA.r * 2, 0.05), dark); sk.rotation.x = a; wheel.add(sk);
    const pd = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.3, 0.04), wood); pd.position.set(0, Math.sin(a) * NORIA.r, Math.cos(a) * NORIA.r); pd.rotation.x = -a; pd.castShadow = true; wheel.add(pd);
    const bk = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.06, 0.26, 8), flatMat("#a8b868", 0.7)); bk.position.set(0.34, Math.sin(a) * NORIA.r, Math.cos(a) * NORIA.r); wheel.add(bk); buckets.push(bk); }
  const ax = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 1.1, 10), dark); ax.rotation.z = Math.PI / 2; wheel.add(ax);
  for (const s of [-0.5, 0.5]) { const leg = new THREE.Mesh(new THREE.BoxGeometry(0.14, NORIA.r + 0.6, 0.14), wood); leg.position.set(NORIA.x + s, (wheel.position.y + groundY(NORIA.x, NORIA.z)) / 2 - 0.1, NORIA.z); leg.castShadow = true; g.add(leg); }
  const tr = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.18, 0.3), wood); tr.position.set(NORIA.x + 1.55, wheel.position.y + NORIA.r - 0.2, NORIA.z - 0.55); tr.rotation.z = -0.12; tr.castShadow = true; g.add(tr);
  void y0;
  return { g, wheel, buckets };
}

// water_on_sand · BLOCK 4 SET PIECES: place E (the city gate at golden hour), the mud of row 16 and the overseer's dust in row 19.
// The gate stands on the track at z = GATE_Z (the sledge keeps sliding along +z); everything here lives in the desert set's root.
// Comments inside code lines are /* */ only.
import * as THREE from "three";
import { paintedStone } from "../../kit/painted_wood";
import { inkOutline } from "../../kit/ink";
import { mt, COL, palm, pennant, signPost, type Pennant } from "./props";
import { decal, glyphPanel } from "./desert";
import { GATE_Z, MUD, B4, D_SCALE } from "./layout";

const rnd = (s: number) => () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
const c01 = (t: number) => Math.min(1, Math.max(0, t));

/** a box whose top is narrower than its bottom (an Egyptian pylon tower) */
const pylonGeo = (w: number, d: number, h: number, taper: number) => {
  const g = new THREE.BoxGeometry(w, h, d, 1, 1, 1).translate(0, h / 2, 0), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) if (p.getY(i) > h / 2) { p.setX(i, p.getX(i) * taper); p.setZ(i, p.getZ(i) * (0.5 + 0.5 * taper)); }
  g.computeVertexNormals(); return g; };

/** the winged sun painted over the doorway (invented ornament: a red disc between two gold-and-lapis wings) */
const wingedSun = () => {
  const c = document.createElement("canvas"); c.width = 1024; c.height = 256; const x = c.getContext("2d")!;
  x.clearRect(0, 0, 1024, 256);
  for (let s = -1; s <= 1; s += 2) for (let r = 0; r < 4; r++) { x.fillStyle = r % 2 ? "#2f5fb0" : "#e8b63a"; x.beginPath();
    x.moveTo(512 + s * 90, 100 + r * 22); x.quadraticCurveTo(512 + s * 300, 60 + r * 26, 512 + s * (470 - r * 40), 70 + r * 30); x.lineTo(512 + s * (460 - r * 40), 92 + r * 30); x.quadraticCurveTo(512 + s * 300, 90 + r * 26, 512 + s * 90, 124 + r * 22); x.fill(); }
  x.fillStyle = "#d9392b"; x.beginPath(); x.arc(512, 128, 82, 0, 7); x.fill(); x.lineWidth = 10; x.strokeStyle = "#e8b63a"; x.stroke();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(5.6, 1.4), new THREE.MeshStandardMaterial({ map: t, transparent: true, roughness: 0.8, polygonOffset: true, polygonOffsetFactor: -2 })); m.userData.noInk = true; return m; };

export const buildPlaceE = () => {
  const root = new THREE.Group(); root.name = "placeE"; const pennants: Pennant[] = [];
  const stone = paintedStone({ base: "#e4b67e", metres: 4, cracks: 8, seed: 12 }), wallStone = paintedStone({ base: "#d8a874", metres: 5, cracks: 6, seed: 13 });
  const inked = new THREE.Group(); root.add(inked);
  // ---- the two pylons (12 m) flanking a doorway 6.4 m wide and 9.5 m high (the statue's top is 7.8 m)
  for (const s of [-1, 1]) {
    const p = new THREE.Mesh(pylonGeo(6.0, 3.4, 12, 0.84), stone); p.position.set(s * 6.2, 0, GATE_Z); inked.add(p);
    const cap = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.7, 3.3), mt("#f0d2a2")); cap.position.set(s * 6.2, 12.3, GATE_Z); inked.add(cap);
    for (const [y, c] of [[11.55, COL.lapis], [11.25, COL.gold], [10.95, COL.red]] as [number, string][]) {
      const b = new THREE.Mesh(new THREE.BoxGeometry(5.12, 0.22, 2.98), mt(c)); b.position.set(s * 6.2, y, GATE_Z); inked.add(b); }
    for (const fz of [-1, 1]) {   /* painted relief panels on both faces, and two flag poles in front of each face */
      const g = glyphPanel(3.4, 6.2, 30 + s * 3 + fz); g.position.set(s * 6.2, 4.6, GATE_Z + fz * 1.662); g.rotation.set(-fz * 0.0113, fz > 0 ? 0 : Math.PI, 0); root.add(g);
      for (const dx of [-1.6, 1.6]) { const pn = pennant(14, (dx > 0) === (s > 0) ? COL.red : COL.blue); pn.position.set(s * 6.2 + dx, 0, GATE_Z + fz * 2.2); pn.rotation.y = fz > 0 ? -0.3 : Math.PI + 0.3; root.add(pn); pennants.push(pn); } }
  }
  // the lintel over the doorway with the winged sun on both faces
  const lintel = new THREE.Mesh(new THREE.BoxGeometry(6.6, 1.7, 3.3), stone); lintel.position.set(0, 10.35, GATE_Z); inked.add(lintel);
  const lcap = new THREE.Mesh(new THREE.BoxGeometry(6.9, 0.45, 3.5), mt("#f0d2a2")); lcap.position.set(0, 11.4, GATE_Z); inked.add(lcap);
  for (const fz of [-1, 1]) { const w = wingedSun(); w.position.set(0, 10.35, GATE_Z + fz * 1.66); w.rotation.y = fz > 0 ? 0 : Math.PI; root.add(w); }
  // ---- the city wall either side (7 m) with a painted band on top
  for (const s of [-1, 1]) { const w = new THREE.Mesh(new THREE.BoxGeometry(60, 7, 2.6).translate(0, 3.5, 0), wallStone); w.position.set(s * (9.2 + 30), 0, GATE_Z); inked.add(w);
    const band = new THREE.Mesh(new THREE.BoxGeometry(60, 0.35, 2.7), mt(COL.lapis)); band.position.set(s * 39.2, 6.6, GATE_Z); inked.add(band); }
  // ---- inside: houses (white and ochre boxes with a dark door) and palms along the avenue; outside: the GATE sign
  const R = rnd(77), house = ["#f2ead8", "#e8c79a", "#f4dcc0", "#d9b48a"];
  for (let n = 0; n < 16; n++) { const s = n % 2 ? 1 : -1, w = 3 + R() * 3, h = 3.5 + R() * 4, d = 3 + R() * 2, x = s * (10.5 + w / 2 + R() * 12), z = GATE_Z + 6 + R() * 26;
    const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d).translate(0, h / 2, 0), mt(house[n % 4])); b.position.set(x, 0, z); b.rotation.y = (R() - 0.5) * 0.2; inked.add(b);
    const door = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 1.8), mt("#4a2e22")); door.position.set(x - s * (w / 2 + 0.01), 0.9, z); door.rotation.y = -s * Math.PI / 2; door.userData.noInk = true; root.add(door); }
  for (const [x, z, h] of [[-7.2, 47, 7], [-9, 55, 6.5], [9.5, 57, 7.5], [-6.8, 63, 8], [7, 66, 7]] as [number, number, number][]) { const p = palm(h, Math.round(x * 3 + z)); p.position.set(x, 0, z); root.add(p); }
  const sign = signPost("GATE", 1, 2.0); sign.position.set(-4.4, 0, GATE_Z - 4.5); sign.rotation.y = 0.3; inked.add(sign);
  // the wet strips the man poured ahead of both runners (the statue slides on them)
  for (const x of [-1.2, 1.2]) { const d = decal(1.15, 30, "#a37a62", 0.72, 11 + x); d.position.set(x, 0.041, GATE_Z + 2); (d.material as THREE.MeshStandardMaterial).roughness = 0.3; root.add(d); }
  inked.traverse((o) => { if ((o as THREE.Mesh).isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  inkOutline(inked, { width: 0.02, min: 1.0, max: 2.5 });
  return { root, pennants };
};

/** row 16: the mud patch spreading from where the bucket lands, its wet sheen, and flying mud drops */
export const buildMud = () => {
  const root = new THREE.Group();
  const mud = decal(MUD.w, MUD.l, "#5b3d2b", 0.92, 23); (mud.material as THREE.MeshStandardMaterial).roughness = 0.12; mud.position.set(MUD.x, 0.043, MUD.z); root.add(mud);
  const sheen = decal(MUD.w * 0.6, MUD.l * 0.55, "#8a6a58", 0.55, 29); (sheen.material as THREE.MeshStandardMaterial).roughness = 0.04; sheen.position.set(MUD.x + 0.05, 0.045, MUD.z + 0.1); root.add(sheen);
  const R = rnd(5), drops = Array.from({ length: 18 }, () => ({ t: B4.dump + 4 + R() * 6, vx: (R() - 0.5) * 0.06, vz: (R() - 0.3) * 0.05, vy: 0.03 + R() * 0.04, s: 0.02 + R() * 0.025 }));
  const dm = mt("#6a4632", 0.6), meshes = drops.map((d) => { const m = new THREE.Mesh(new THREE.SphereGeometry(d.s, 8, 6), dm); m.userData.noInk = true; root.add(m); return m; });
  const update = (F: number) => {
    const k = c01((F - (B4.dump + 2)) / 13), e = 1 - (1 - k) ** 3; root.visible = F >= B4.dump && F < B4.E;
    mud.scale.set(Math.max(0.01, e), Math.max(0.01, e), 1); sheen.scale.set(Math.max(0.01, e), Math.max(0.01, e), 1);
    drops.forEach((d, i) => { const t = F - d.t, y = 0.06 + d.vy * t - 0.003 * t * t, m = meshes[i]; m.visible = t > 0 && y > 0.04; m.position.set(MUD.x + d.vx * t, y, MUD.z + 0.25 + d.vz * t); });
  };
  return { root, update };
};

/** row 19: puffs of dust kicked up by the overseer's feet and his dragged rope (soft sprites, one every 3 f, each lives 36 f) */
export const buildDust = () => {
  const c = document.createElement("canvas"); c.width = c.height = 128; const x = c.getContext("2d")!, g = x.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0, "rgba(236,206,160,0.9)"); g.addColorStop(0.5, "rgba(226,190,140,0.45)"); g.addColorStop(1, "rgba(220,180,130,0)"); x.fillStyle = g; x.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
  const root = new THREE.Group(), N = 26, sprites = Array.from({ length: N }, () => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, opacity: 0 })); root.add(s); return s; });
  const R = rnd(9), jit = Array.from({ length: 400 }, () => [R() - 0.5, R(), R() - 0.5]);
  /** hips(F) = the overseer's hips in metres */
  const update = (F: number, hips: (f: number) => number[]) => {
    let n = 0; root.visible = F >= B4.E && F < B4.loop;
    if (root.visible) for (let s = Math.floor(F / 3) * 3; s > F - 36 && n < N; s -= 3) { if (s < B4.E - 30) break;
      for (const back of [0.3, 2.6]) { if (n >= N) break; const a = F - s, h = hips(s), j = jit[(s * 2 + (back > 1 ? 1 : 0)) % 400], sp = sprites[n++];
        sp.position.set(h[0] + j[0] * 0.6 + 0.012 * a, 0.15 + 0.012 * a + j[1] * 0.1, h[2] - back - j[2] * 0.8); sp.scale.setScalar((back > 1 ? 0.7 : 0.45) + 0.05 * a);
        (sp.material as THREE.SpriteMaterial).opacity = (back > 1 ? 0.75 : 0.55) * (1 - a / 36) * c01(a / 3); } }
    for (; n < N; n++) (sprites[n].material as THREE.SpriteMaterial).opacity = 0;
  };
  return { root, update };
};
export const D_TO_M = D_SCALE;

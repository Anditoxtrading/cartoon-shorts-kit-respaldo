// El agua del Ganges · THE OTHER PLACES of the film (rows 6-16), each built once, far from the others (layout.ts):
//   inside():  the steamer's galley (iron range, steaming pots, copper pans, an open porthole, the NO BEEF board), a panelled corridor with
//              brass lamps, the king's cabin (dark teak, brass portholes, a low bed, a red rug, the family shrine, one silver jar in the corner).
//   hold():    the cargo hold: curved ribs, deck beams, a hatch with a shaft of light, the three jars lashed in a row, crates and sacks.
//   london():  a foggy London street before a pale Gothic abbey: two towers, a great pointed window, a portal, flags and bunting,
//              a red carpet with rope barriers, gas lamps.
//   banquet(): a dining room: dark green damask walls, a dark wainscot, portraits, red curtains, a chandelier, a long white table with
//              silver candelabra, plates, crystal glasses and flowers.
//   jaipur():  the piece of Jaipur on the after deck at sea: a pink pavilion with a white dome, a path of red earth, marigold garlands,
//              potted basil, saffron pennants and white doves.
// No ink on architecture (look_and_light §7): photo textures in metres, real relief.
import * as THREE from "three";
import { real } from "../../kit/real_materials";
import { INT, CABIN, HOLD, LON, BANQ, PAVILION, SHIP } from "./layout";
import { crate, sack, smoke, SILVER } from "./utileria";
import { fire } from "./fuego";
import { rope } from "./mundo";

const std = (c: string, r = 0.75, m = 0) => new THREE.MeshStandardMaterial({ color: c, roughness: r, metalness: m });
const box = (w: number, h: number, d: number, m: THREE.Material, x = 0, y = 0, z = 0) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); b.castShadow = b.receiveShadow = true; return b; };
const cyl = (r0: number, r1: number, h: number, m: THREE.Material, seg = 16) => { const c = new THREE.Mesh(new THREE.CylinderGeometry(r0, r1, h, seg), m); c.castShadow = c.receiveShadow = true; return c; };
const lathe = (p: [number, number][], m: THREE.Material, seg = 32) => { const l = new THREE.Mesh(new THREE.LatheGeometry(p.map(([r, y]) => new THREE.Vector2(r, y)), seg), m); l.castShadow = true; return l; };
const canvasTex = (w: number, h: number, draw: (c: CanvasRenderingContext2D) => void) => { const cv = document.createElement("canvas"); cv.width = w; cv.height = h; draw(cv.getContext("2d")!); const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
const sign = (w: number, h: number, txt: string, bg: string, fg: string, font: string) => new THREE.MeshStandardMaterial({ roughness: 0.7, map: canvasTex(512, Math.round((512 * h) / w), (c) => {
  c.fillStyle = bg; c.fillRect(0, 0, 512, 512); c.strokeStyle = fg; c.lineWidth = 10; c.strokeRect(10, 10, 492, (512 * h) / w - 20); c.fillStyle = fg; c.font = font; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(txt, 256, (256 * h) / w + 4); }) });

const W = {
  dark: () => real("darkwood", { metres: 1.4, tint: "#b08058", stain: 0.3, rough: 0.55 }),
  teak: () => real("teak", { metres: 1.4, tint: "#c89868", stain: 0.3, rough: 0.7 }),
  plaster: () => real("plaster", { metres: 2.0, tint: "#f6eedc", stain: 0.2, rough: 0.9 }),
  tile: () => real("slab", { metres: 0.9, tint: "#c8705a", stain: 0.35, rough: 0.8 }),
  stone: () => real("blocks", { metres: 2.4, tint: "#dcd6c8", stain: 0.45, rough: 0.9 }),
  cobble: () => real("cobble", { metres: 2.2, tint: "#a8a49c", stain: 0.4, rough: 0.9 }),
  linen: () => real("linen", { metres: 1.0, tint: "#fbf8f2", stain: 0.06, rough: 0.9 }),
  pink: () => real("marble", { metres: 2.2, tint: "#f6a890", stain: 0.18, rough: 0.85 }),
};
const brass = () => std("#d8a848", 0.3, 0.9), iron = () => std("#1e1e22", 0.5, 0.7);

/** a room as inward-facing walls: floor, ceiling, four walls (boxes), an opening (z0..z1, height dh) in the walls at x = x0 or x1 */
function room(g: THREE.Group, x0: number, x1: number, hz: number, h: number, wall: THREE.Material, floor: THREE.Material, ceil: THREE.Material, doors: { x: number; z0: number; z1: number; dh: number }[]) {
  const L = x1 - x0, cx = (x0 + x1) / 2, t = 0.12;
  g.add(box(L, 0.1, 2 * hz, floor, cx, -0.05, 0)); g.add(box(L, 0.1, 2 * hz, ceil, cx, h + 0.05, 0));
  for (const s of [-1, 1]) g.add(box(L + 2 * t, h, t, wall, cx, h / 2, s * (hz + t / 2)));
  for (const x of [x0, x1]) { const d = doors.find((q) => Math.abs(q.x - x) < 0.01), xx = x + (x === x0 ? -t / 2 : t / 2);
    if (!d) { g.add(box(t, h, 2 * hz, wall, xx, h / 2, 0)); continue; }
    g.add(box(t, h, hz + d.z0, wall, xx, h / 2, (-hz + d.z0) / 2)); g.add(box(t, h, hz - d.z1, wall, xx, h / 2, (hz + d.z1) / 2)); g.add(box(t, h - d.dh, d.z1 - d.z0, wall, xx, (h + d.dh) / 2, (d.z0 + d.z1) / 2)); }
}
/** a brass porthole in a wall (its face along +n), the glass painted with the sea and sky outside (map swappable) */
export const SEA_TEX = { day: canvasTex(256, 256, (c) => { const g = c.createLinearGradient(0, 0, 0, 256); g.addColorStop(0, "#a8d4f0"); g.addColorStop(0.5, "#e8f4fa"); g.addColorStop(0.53, "#2e7a96"); g.addColorStop(1, "#164a66"); c.fillStyle = g; c.fillRect(0, 0, 256, 256);
    c.strokeStyle = "rgba(255,255,255,.45)"; c.lineWidth = 3; for (let k = 0; k < 9; k++) { c.beginPath(); c.moveTo(0, 150 + k * 12); c.lineTo(256, 146 + k * 12); c.stroke(); } }),
  dawn: canvasTex(256, 256, (c) => { const g = c.createLinearGradient(0, 0, 0, 256); g.addColorStop(0, "#f8b8a0"); g.addColorStop(0.5, "#ffe4c0"); g.addColorStop(0.53, "#c87a6a"); g.addColorStop(1, "#5a4a6a"); c.fillStyle = g; c.fillRect(0, 0, 256, 256);
    c.fillStyle = "#fff6d8"; c.beginPath(); c.arc(170, 132, 22, 0, 7); c.fill(); }) };
function porthole(r = 0.3) { const g = new THREE.Group(), b = brass();
  const ring = new THREE.Mesh(new THREE.TorusGeometry(r, 0.06, 10, 32), b); g.add(ring); for (let k = 0; k < 8; k++) { const a = (k / 8) * Math.PI * 2, bt = new THREE.Mesh(new THREE.SphereGeometry(0.025, 6, 5), b); bt.position.set(Math.cos(a) * (r + 0.08), Math.sin(a) * (r + 0.08), 0.02); g.add(bt); }
  const glassM = new THREE.MeshBasicMaterial({ map: SEA_TEX.day, toneMapped: false }), glass = new THREE.Mesh(new THREE.CircleGeometry(r - 0.02, 32), glassM); glass.position.z = -0.03; g.add(glass);
  return { g, glassM }; }
/** a small brass wall lamp with a glowing glass globe */
function wallLamp() { const g = new THREE.Group(); g.add(box(0.08, 0.22, 0.06, brass(), 0, 0, 0)); const arm = cyl(0.015, 0.015, 0.22, brass(), 6); arm.rotation.x = Math.PI / 2; arm.position.set(0, 0.05, 0.11); g.add(arm);
  const glb = new THREE.Mesh(new THREE.SphereGeometry(0.09, 14, 10), new THREE.MeshBasicMaterial({ color: "#ffe2a8", toneMapped: false })); glb.position.set(0, 0.12, 0.22); g.add(glb); return g; }
/** a joint of beef: a fat round haunch (red with a white rim of fat) and a cartoon bone with two knuckles */
export function beef() { const g = new THREE.Group(); const m = new THREE.Mesh(new THREE.SphereGeometry(0.16, 16, 12), std("#b8402e", 0.7)); m.scale.set(1.25, 0.95, 0.95); g.add(m);
  const fat = new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.03, 6, 20), std("#f4e2d0", 0.8)); fat.rotation.y = Math.PI / 2; fat.position.x = 0.07; g.add(fat);
  const bone = cyl(0.035, 0.035, 0.22, std("#f6f0e2", 0.6), 8); bone.rotation.z = Math.PI / 2; bone.position.x = 0.27; g.add(bone);
  for (const z of [-0.035, 0.035]) { const k = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 6), std("#f6f0e2", 0.6)); k.position.set(0.39, 0, z); g.add(k); }
  g.traverse((o) => { (o as THREE.Mesh).castShadow = true; }); return g; }

// ---------- inside the steamer ----------
export function inside() {
  const g = new THREE.Group(); g.position.set(INT.x, 0, INT.z);
  const dark = W.dark(), teak = W.teak(), plaster = W.plaster(), white = std("#f2eee4", 0.8), red = std("#9a1e24", 0.9);
  // the galley: tiled floor, white walls, a blue-and-white tile band behind the range
  const [g0, g1, gz, gh] = INT.galley; room(g, g0, g1, gz, gh, plaster, W.tile(), white, [{ x: g1, z0: -0.7, z1: 0.7, dh: 2.05 }]);
  for (let x = g0 + 0.6; x < g1; x += 1.2) g.add(box(0.14, 0.16, 2 * gz, dark, x, gh - 0.08, 0)); // ceiling beams
  const tiles = new THREE.MeshStandardMaterial({ roughness: 0.35, map: (() => { const t = canvasTex(256, 256, (c) => { c.fillStyle = "#f4f2ec"; c.fillRect(0, 0, 256, 256); c.strokeStyle = "#2a5a9a"; c.lineWidth = 6;
    for (let k = 0; k < 4; k++) for (let j = 0; j < 4; j++) { c.strokeRect(k * 64 + 3, j * 64 + 3, 58, 58); c.beginPath(); c.arc(k * 64 + 32, j * 64 + 32, 14, 0, 7); c.stroke(); } }); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(10, 2); return t; })() });
  g.add(box(4.2, 1.0, 0.02, tiles, 3.1, 1.25, gz - 0.07));
  // the iron range: oven doors, a brass rail, a chimney pipe; three pots steaming, copper pans on a rail
  const rng = new THREE.Group(); rng.position.set(3.1, 0, gz - 0.5); g.add(rng);
  rng.add(box(2.8, 0.85, 0.8, iron(), 0, 0.425, 0)); rng.add(box(2.9, 0.06, 0.86, std("#2a2a2e", 0.4, 0.8), 0, 0.88, 0));
  for (const x of [-0.8, 0, 0.8]) { rng.add(box(0.6, 0.45, 0.02, std("#3a3a3e", 0.4, 0.8), x, 0.42, -0.41)); const h = cyl(0.025, 0.025, 0.3, brass(), 6); h.rotation.z = Math.PI / 2; h.position.set(x, 0.58, -0.44); rng.add(h); }
  const rail = cyl(0.02, 0.02, 2.8, brass(), 6); rail.rotation.z = Math.PI / 2; rail.position.set(0, 0.78, -0.48); rng.add(rail);
  const pipe = cyl(0.12, 0.12, 1.7, iron(), 12); pipe.position.set(1.0, 1.75, 0.15); rng.add(pipe);
  const steams: ReturnType<typeof smoke>[] = [];
  for (const [x, r, h, c] of [[-0.8, 0.22, 0.34, "#5a5a5e"], [0.05, 0.18, 0.28, "#b8643a"], [0.75, 0.25, 0.4, "#4a4a4e"]] as [number, number, number, string][]) { const p = cyl(r, r * 0.92, h, std(c, 0.35, 0.8), 20); p.position.set(x, 0.92 + h / 2, 0); rng.add(p);
    const lid = cyl(r + 0.01, r + 0.01, 0.03, std(c, 0.35, 0.8), 20); lid.position.set(x, 0.93 + h, 0); rng.add(lid); const s = smoke(1.2, 0.18, "#f4f4f6", 5); s.g.position.set(x, 0.96 + h, 0); rng.add(s.g); steams.push(s); }
  const prail = cyl(0.015, 0.015, 2.4, brass(), 6); prail.rotation.z = Math.PI / 2; prail.position.set(3.1, 2.05, gz - 0.25); g.add(prail);
  for (let k = 0; k < 5; k++) { const pan = new THREE.Group(); const b = cyl(0.13 + 0.02 * (k % 3), 0.1, 0.07, std("#c8703a", 0.3, 0.9), 18); b.rotation.x = Math.PI / 2; b.position.y = -0.32; pan.add(b); const hd = box(0.03, 0.26, 0.02, std("#c8703a", 0.3, 0.9), 0, -0.12, 0); pan.add(hd);
    pan.position.set(2.1 + k * 0.5, 2.05, gz - 0.25); g.add(pan); }
  // the work table with a chopping block and the beef; a barrel; the open porthole on the sea side; the NO BEEF board
  g.add(box(1.7, 0.08, 0.9, teak, 3.6, 0.84, -0.6)); for (const x of [2.85, 4.35]) for (const z of [-0.95, -0.25]) g.add(box(0.08, 0.8, 0.08, dark, x, 0.4, z));
  g.add(box(0.5, 0.12, 0.4, std("#c8a070", 0.8), 3.2, 0.94, -0.6));
  const barrel = cyl(0.3, 0.26, 0.8, dark, 16); barrel.position.set(0.6, 0.4, 1.6); g.add(barrel);
  const gp = porthole(0.3); gp.g.position.set(1.4, 1.5, -gz + 0.02); g.add(gp.g);
  const noBeef = new THREE.Mesh(new THREE.PlaneGeometry(0.95, 0.5), sign(0.95, 0.5, "NO BEEF", "#f4ead0", "#b8202a", "bold 92px Georgia")); noBeef.position.set(4.7, 1.75, -gz + 0.03); g.add(noBeef);
  const nails = [-0.42, 0.42].map((x) => { const n = new THREE.Mesh(new THREE.SphereGeometry(0.018, 6, 5), iron()); n.position.set(4.7 + x, 1.95, -gz + 0.05); g.add(n); return n; });
  // the corridor: dark wainscot, cream above, a red runner, brass lamps, closed cabin doors
  const [c0, c1, cz, ch] = INT.corridor; room(g, c0, c1, cz, ch, plaster, teak, white, [{ x: c0, z0: -0.7, z1: 0.7, dh: 2.05 }, { x: c1, z0: -0.7, z1: 0.7, dh: 2.05 }]);
  for (const s of [-1, 1]) { g.add(box(c1 - c0, 1.0, 0.03, dark, (c0 + c1) / 2, 0.5, s * (cz - 0.01))); g.add(box(c1 - c0, 0.05, 0.06, dark, (c0 + c1) / 2, 1.02, s * (cz - 0.02))); }
  g.add(box(c1 - c0, 0.012, 0.8, red, (c0 + c1) / 2, 0.006, 0)); for (let x = c0 + 0.8; x < c1; x += 1.6) g.add(box(0.12, 0.1, 2 * cz, dark, x, ch - 0.05, 0));
  for (const [x, s] of [[9.0, 1], [12.0, -1], [14.6, 1]] as [number, number][]) { g.add(box(0.9, 2.0, 0.04, dark, x, 1.0, s * (cz - 0.03))); const k = new THREE.Mesh(new THREE.SphereGeometry(0.035, 8, 6), brass()); k.position.set(x + 0.32, 1.0, s * (cz - 0.07)); g.add(k); }
  const lampsAt: THREE.Vector3[] = [];
  for (const [x, s] of [[7.6, -1], [10.4, 1], [13.2, -1]] as [number, number][]) { const l = wallLamp(); l.position.set(x, 1.55, s * (cz - 0.02)); l.rotation.y = s > 0 ? Math.PI : 0; g.add(l); lampsAt.push(new THREE.Vector3(INT.x + x, 1.75, INT.z + s * (cz - 0.3))); }
  // the cabin: dark teak panels, cream upper walls with teak frames, a red rug, two portholes on the sea side, the low bed, the shrine, the jar
  const [k0, k1, kz, kh] = INT.cabin; room(g, k0, k1, kz, kh, plaster, teak, std("#efe6d2", 0.85), [{ x: k0, z0: -0.7, z1: 0.7, dh: 2.05 }]);
  for (const s of [-1, 1]) { g.add(box(k1 - k0, 1.15, 0.03, dark, (k0 + k1) / 2, 0.575, s * (kz - 0.01))); for (let x = k0 + 0.9; x < k1; x += 1.5) g.add(box(0.06, kh - 1.2, 0.04, dark, x, 1.15 + (kh - 1.2) / 2, s * (kz - 0.02))); }
  g.add(box(0.03, 1.15, 2 * kz, dark, k1 - 0.01, 0.575, 0)); for (let x = k0 + 0.75; x < k1; x += 1.5) g.add(box(0.14, 0.12, 2 * kz, dark, x, kh - 0.06, 0));
  const rug = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 3.2), new THREE.MeshStandardMaterial({ roughness: 0.95, map: canvasTex(512, 356, (c) => { c.fillStyle = "#8a1a22"; c.fillRect(0, 0, 512, 356); c.strokeStyle = "#e8b838"; c.lineWidth = 16; c.strokeRect(12, 12, 488, 332); c.strokeStyle = "#1e3a6a"; c.lineWidth = 8; c.strokeRect(36, 36, 440, 284);
    c.fillStyle = "#1e3a6a"; c.beginPath(); c.ellipse(256, 178, 120, 80, 0, 0, 7); c.fill(); c.fillStyle = "#e8b838"; c.beginPath(); c.ellipse(256, 178, 60, 40, 0, 0, 7); c.fill(); c.fillStyle = "#f4ead0"; for (let k = 0; k < 10; k++) { c.beginPath(); c.arc(60 + k * 44, 60, 6, 0, 7); c.fill(); c.beginPath(); c.arc(60 + k * 44, 296, 6, 0, 7); c.fill(); } }) }));
  rug.rotation.x = -Math.PI / 2; rug.position.set(20.6, 0.008, 0.3); rug.receiveShadow = true; g.add(rug);
  const ports = CABIN.ports.map((x) => { const p = porthole(0.28); p.g.position.set(x, 1.55, -kz + 0.03); g.add(p.g); return p; });
  // the low bed: a teak frame on short turned legs, a white mattress, a red bolster, a saffron coverlet
  const B = CABIN.bed, bed = new THREE.Group(); bed.position.set(B.x, 0, B.z); g.add(bed);
  bed.add(box(B.w, 0.1, B.d, dark, 0, B.h - 0.12, 0)); for (const x of [-B.w / 2 + 0.06, B.w / 2 - 0.06]) for (const z of [-B.d / 2 + 0.06, B.d / 2 - 0.06]) { const l = cyl(0.05, 0.04, B.h - 0.12, dark, 8); l.position.set(x, (B.h - 0.12) / 2, z); bed.add(l); }
  bed.add(box(B.w - 0.08, 0.14, B.d - 0.08, std("#f8f4ec", 0.9), 0, B.h + 0.0, 0)); bed.add(box(B.w * 0.55, 0.03, B.d - 0.06, std("#f0a020", 0.85), 0.35, B.h + 0.085, 0));
  { const bo = cyl(0.13, 0.13, B.d - 0.2, std("#b8202a", 0.8), 12); bo.rotation.x = Math.PI / 2; bo.position.set(-B.w / 2 + 0.25, B.h + 0.2, 0); bed.add(bo); }
  bed.add(box(0.1, 0.9, B.d, dark, -B.w / 2 - 0.04, 0.45 + 0.2, 0));
  // the red earth of Jaipur under the bed: a low heap that grows; a few grains spilling onto the rug
  const earthM = std("#d8702a", 1.0), earth = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 10, 0, Math.PI * 2, 0, Math.PI / 2), earthM); earth.scale.set(0.6, 0.09, 0.4); earth.position.set(B.x + 0.9, 0.0, B.z - 0.55); earth.receiveShadow = true; g.add(earth);
  // the shrine table, the jar corner (rings in the wall), the low table (chowki) with a brass plate, the hanging lamp
  g.add(box(1.0, 0.75, 0.6, dark, CABIN.shrine.x, 0.375, CABIN.shrine.z + 0.3));
  g.add(box(0.9, 0.36, 0.9, dark, CABIN.table.x, 0.18, CABIN.table.z)); g.add(box(0.96, 0.04, 0.96, dark, CABIN.table.x, 0.38, CABIN.table.z));
  const lampG = new THREE.Group(); { const c = cyl(0.008, 0.008, 0.6, iron(), 4); c.position.y = 0.3; lampG.add(c); lampG.add(lathe([[0.001, -0.08], [0.16, -0.06], [0.2, 0.0], [0.12, 0.06], [0.001, 0.08]], brass(), 20));
    const gl = new THREE.Mesh(new THREE.SphereGeometry(0.1, 14, 10), new THREE.MeshBasicMaterial({ color: "#ffe0a0", toneMapped: false })); gl.position.y = -0.1; lampG.add(gl); }
  lampG.position.set(20.6, kh - 0.62, 0.4); g.add(lampG); lampsAt.push(new THREE.Vector3(INT.x + 20.6, kh - 0.75, INT.z + 0.4));
  for (const dz of [-0.9, 0.9]) { const r = new THREE.Mesh(new THREE.TorusGeometry(0.06, 0.015, 6, 12), brass()); r.position.set(k1 - 0.04, 1.2, CABIN.jar.z + dz); r.rotation.y = Math.PI / 2; g.add(r); }
  return { g, steams, noBeef, nails, galleyPort: gp, ports, earth, lampG, lampsAt, tick: (f: number) => steams.forEach((s) => s.tick(f)) };
}

// ---------- the hold ----------
export function hold() {
  const g = new THREE.Group(); g.position.set(HOLD.x, 0, HOLD.z); const { w, d, h } = HOLD, dark = W.dark(), teak = W.teak();
  g.add(box(w, 0.1, d, teak, 0, -0.05, 0)); g.add(box(w, 0.1, d, dark, 0, h + 0.05, 0));
  // the hull sides: curved ribs (frames) and planking between them, tumbling home towards the top
  const side = (s: number) => { const pts = Array.from({ length: 9 }, (_, i) => { const t = i / 8; return new THREE.Vector3(0, t * h, s * (d / 2 - 0.9 * Math.pow(1 - t, 2.2))); });
    for (let x = -w / 2 + 0.4; x <= w / 2; x += 1.1) { const rib = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => p.clone().setX(x))), 16, 0.09, 4), dark); rib.castShadow = rib.receiveShadow = true; g.add(rib); }
    for (let i = 0; i < 8; i++) { const a = pts[i], b = pts[i + 1], pl = box(w, b.y - a.y + 0.02, 0.06, teak, 0, (a.y + b.y) / 2, (a.z + b.z) / 2 + s * 0.06); pl.rotation.x = -s * Math.atan2(b.z - a.z, b.y - a.y); g.add(pl); } };
  side(-1); side(1);
  for (const x of [-w / 2, w / 2]) g.add(box(0.2, h, d, teak, x, h / 2, 0));
  for (let x = -w / 2 + 0.9; x < w / 2; x += 1.8) g.add(box(0.22, 0.26, d, dark, x, h - 0.13, 0)); // deck beams
  for (const x of [-5.5, 5.5]) for (const z of [-2.4, 2.4]) { const p = cyl(0.14, 0.14, h, dark, 10); p.position.set(x, h / 2, z); g.add(p); } // stanchions
  // the hatch above the middle jar: an opening with a coaming; a shaft of daylight comes down through it
  const hatch = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 3.0), new THREE.MeshBasicMaterial({ color: "#fff4dc", toneMapped: false })); hatch.rotation.x = Math.PI / 2; hatch.position.set(0, h - 0.02, 0); g.add(hatch);
  const shaftT = canvasTex(64, 256, (c) => { const gr = c.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, "rgba(255,240,200,0.5)"); gr.addColorStop(1, "rgba(255,240,200,0.0)"); c.fillStyle = gr; c.fillRect(0, 0, 64, 256); });
  const shafts: THREE.Mesh[] = []; for (const a of [0, Math.PI / 2]) { const s = new THREE.Mesh(new THREE.PlaneGeometry(3.0, h), new THREE.MeshBasicMaterial({ map: shaftT, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false })); s.position.set(0.3, h / 2, 0); s.rotation.set(0, a, 0.12); g.add(s); shafts.push(s); }
  // crates, sacks, a coil of rope; a lantern on a hook
  let sd = 5; const r = () => ((sd = (sd * 16807) % 2147483647) / 2147483647);
  for (const [x, z] of [[-6.5, -3.4], [-6.0, 3.3], [6.2, -3.3], [6.6, 3.0], [-4.6, 3.6]]) for (let k = 0; k < 3; k++) { const c = crate(0.8 + r() * 0.4, 0.6 + r() * 0.3, 0.7, ["#8a6a44", "#9a7a50", "#7a5a3a"][k]); c.position.set(x + (k % 2) * 0.9, k === 2 ? 0.75 : 0, z); c.rotation.y = r() * 0.3; g.add(c); }
  for (const [x, z] of [[4.4, 3.6], [5.0, 3.9], [-4.2, -3.8]]) { const s = sack(); s.position.set(x, 0, z); s.rotation.y = r(); g.add(s); }
  const coil = new THREE.Mesh(new THREE.TorusGeometry(0.35, 0.09, 8, 24), std("#c8aa70", 0.9)); coil.rotation.x = Math.PI / 2; coil.position.set(2.2, 0.09, 3.6); g.add(coil);
  const lantern = new THREE.Group(); { lantern.add(box(0.2, 0.28, 0.2, std("#2a2a2a", 0.5, 0.6), 0, 0, 0)); const gl = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.2, 0.16), new THREE.MeshBasicMaterial({ color: "#ffd890", toneMapped: false })); lantern.add(gl); }
  lantern.position.set(-2.0, h - 0.9, -1.6); g.add(lantern);
  return { g, shafts, lantern: new THREE.Vector3(HOLD.x - 2.0, h - 0.9, HOLD.z - 1.6) };
}

// ---------- London ----------
/** a pointed (Gothic) arch outline w wide, springing at sy, the apex at sy + rise */
const pointed = (w: number, sy: number, rise: number) => { const pts: THREE.Vector2[] = [new THREE.Vector2(-w / 2, 0), new THREE.Vector2(-w / 2, sy)];
  for (let i = 1; i <= 12; i++) { const t = i / 12; pts.push(new THREE.Vector2(-w / 2 + (w / 2) * Math.sin((t * Math.PI) / 2), sy + rise * (1 - Math.pow(1 - t, 1.8)))); }
  for (let i = 11; i >= 0; i--) { const t = i / 12; pts.push(new THREE.Vector2(w / 2 - (w / 2) * Math.sin((t * Math.PI) / 2), sy + rise * (1 - Math.pow(1 - t, 1.8)))); }
  pts.push(new THREE.Vector2(w / 2, 0)); return pts; };
const unionTex = () => canvasTex(256, 128, (c) => { c.fillStyle = "#1e2a6a"; c.fillRect(0, 0, 256, 128); c.strokeStyle = "#ffffff"; c.lineWidth = 26; c.beginPath(); c.moveTo(0, 0); c.lineTo(256, 128); c.moveTo(256, 0); c.lineTo(0, 128); c.stroke();
  c.strokeStyle = "#c8202e"; c.lineWidth = 9; c.beginPath(); c.moveTo(0, 0); c.lineTo(256, 128); c.moveTo(256, 0); c.lineTo(0, 128); c.stroke(); c.fillStyle = "#ffffff"; c.fillRect(106, 0, 44, 128); c.fillRect(0, 42, 256, 44); c.fillStyle = "#c8202e"; c.fillRect(114, 0, 28, 128); c.fillRect(0, 50, 256, 28); });
export function london() {
  const g = new THREE.Group(); g.position.set(LON.x, 0, LON.z); const S = W.stone(), Sd = real("blocks", { metres: 2.4, tint: "#b8b2a4", stain: 0.5, rough: 0.9 }), F = LON.front;
  g.add(box(120, 0.2, 90, W.cobble(), 0, -0.1, 10));
  // the abbey front: two square towers with corner buttresses and pinnacles, the nave front between with a gable, the great window, the portal
  for (const s of [-1, 1]) { const tx = s * 10.5; g.add(box(8, 30, 8, S, tx, 15, F + 4));
    for (const bx of [-1, 1]) g.add(box(1.4, 30.5, 1.4, Sd, tx + bx * 3.6, 15.25, F - 0.2));
    for (const bx of [-1, 1]) for (const bz of [-1, 1]) { const p = new THREE.Mesh(new THREE.ConeGeometry(0.8, 4.5, 6), Sd); p.position.set(tx + bx * 3.6, 32.7, F + 4 + bz * 3.6); g.add(p); }
    for (const y of [8, 16, 23]) g.add(box(8.4, 0.5, 0.5, Sd, tx, y, F - 0.1));
    for (const y of [11.5, 19.5, 26.3]) { const win = new THREE.Mesh(new THREE.ShapeGeometry(new THREE.Shape(pointed(1.8, 2.2, 1.3))), std("#2a2e34", 0.4)); win.position.set(tx, y - 2, F - 0.03); g.add(win); } }
  g.add(box(13, 24, 6, S, 0, 12, F + 3)); { const gab = new THREE.Shape([new THREE.Vector2(-6.5, 0), new THREE.Vector2(6.5, 0), new THREE.Vector2(0, 5)]); const gm = new THREE.Mesh(new THREE.ExtrudeGeometry(gab, { depth: 6, bevelEnabled: false }), S); gm.position.set(0, 24, F); gm.castShadow = true; g.add(gm); }
  const glassT = canvasTex(256, 512, (c) => { c.fillStyle = "#3a4250"; c.fillRect(0, 0, 256, 512); const cols = ["#6a2a3a", "#2a4a7a", "#7a6a2a", "#2a5a4a"]; for (let y = 0; y < 512; y += 32) for (let x = 0; x < 256; x += 32) { c.fillStyle = cols[(x / 32 + y / 32) % 4]; c.globalAlpha = 0.55; c.fillRect(x + 3, y + 3, 26, 26); } c.globalAlpha = 1;
    c.strokeStyle = "#cfc8b8"; c.lineWidth = 10; for (const x of [64, 128, 192]) { c.beginPath(); c.moveTo(x, 512); c.lineTo(x, 150); c.stroke(); } c.beginPath(); c.arc(128, 140, 64, 0, 7); c.stroke(); });
  const gw = new THREE.Mesh(new THREE.ShapeGeometry(new THREE.Shape(pointed(6.0, 6.5, 4.4))), new THREE.MeshStandardMaterial({ map: glassT, roughness: 0.3, emissive: "#1a1410" })); gw.position.set(0, 10, F - 0.03);
  { const uv = gw.geometry.attributes.uv as THREE.BufferAttribute, p = gw.geometry.attributes.position; for (let i = 0; i < uv.count; i++) uv.setXY(i, p.getX(i) / 6 + 0.5, p.getY(i) / 10.9); } g.add(gw);
  g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pointed(6.6, 6.5, 4.8).map((p) => new THREE.Vector3(p.x, p.y + 9.8, F - 0.15))), 60, 0.22, 5), Sd));
  const door = new THREE.Mesh(new THREE.ShapeGeometry(new THREE.Shape(pointed(3.6, 3.2, 2.2))), std("#3a2a1e", 0.7)); door.position.set(0, 0, F - 0.03); g.add(door);
  for (let k = 0; k < 3; k++) g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pointed(4.2 + k * 0.7, 3.2, 2.5 + k * 0.35).map((p) => new THREE.Vector3(p.x, p.y, F - 0.2 - k * 0.15))), 40, 0.16, 5), Sd));
  // the red carpet along x, rope barriers on brass posts both sides, flags on poles and bunting
  g.add(box(40, 0.03, 3.0, std("#a81e26", 0.9), 0, 0.015, LON.carpet));
  for (const s of [-1, 1]) { const z = LON.carpet + s * 2.3; const posts: THREE.Vector3[] = [];
    for (let x = -18; x <= 18; x += 2.4) { const p = cyl(0.05, 0.06, 0.95, brass(), 8); p.position.set(x, 0.475, z); g.add(p); posts.push(new THREE.Vector3(x, 0.92, z)); }
    for (let i = 0; i < posts.length - 1; i++) g.add(rope(posts[i], posts[i + 1], 0.03, std("#a81e26", 0.8), 0.18)); }
  const flagM = new THREE.MeshStandardMaterial({ map: unionTex(), side: THREE.DoubleSide, roughness: 0.8 }), flags: THREE.Mesh[] = [];
  for (const x of [-16, -8, 8, 16]) { const p = cyl(0.06, 0.08, 9, std("#e8e4dc", 0.5), 8); p.position.set(x, 4.5, F - 3); g.add(p); const fl = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 1.2, 8, 2), flagM); fl.position.set(x + 1.25, 8.2, F - 3); g.add(fl); flags.push(fl); }
  const bunt = ["#c8202e", "#f4f2ea", "#1e3a8a"]; for (const [a, b] of [[-16, -8], [8, 16], [-8, 8]]) for (let k = 0; k < 10; k++) { const t = (k + 0.5) / 10, x = a + (b - a) * t, y = 7.4 - 1.2 * Math.sin(Math.PI * t);
    const tri = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.45, 3), std(bunt[k % 3], 0.8)); tri.rotation.x = Math.PI; tri.position.set(x, y - 0.25, F - 3); g.add(tri); }
  // gas lamps along the street with a warm glow
  const lamps: THREE.Vector3[] = [];
  for (const x of [-14, -4, 6, 16]) for (const z of [LON.carpet - 6.5, LON.carpet + 6.5]) { const p = cyl(0.07, 0.11, 3.8, iron(), 10); p.position.set(x, 1.9, z); g.add(p);
    const head = lathe([[0.001, 0], [0.22, 0.02], [0.3, 0.4], [0.18, 0.6], [0.001, 0.62]], new THREE.MeshBasicMaterial({ color: "#ffd890", toneMapped: false }), 6); head.position.set(x, 3.8, z); g.add(head);
    const cap = new THREE.Mesh(new THREE.ConeGeometry(0.36, 0.3, 6), iron()); cap.position.set(x, 4.55, z); g.add(cap); lamps.push(new THREE.Vector3(LON.x + x, 4.1, LON.z + z)); }
  // houses down the side street (dark brick, white sashes), fading in the fog
  for (const s of [-1, 1]) for (let k = 0; k < 4; k++) { const x = s * (22 + k * 9), hb = box(8.6, 14 + (k % 2) * 3, 10, real("brick", { metres: 1.4, tint: "#8a5a4a", stain: 0.5 }), x, 7 + (k % 2) * 1.5, F - 6); g.add(hb);
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) g.add(box(1.1, 1.6, 0.05, std("#f0ece4", 0.6), x - 2.8 + c * 2.8, 3 + r * 3.6, F - 11.03)); }
  return { g, flags, lamps, tick: (f: number) => flags.forEach((fl, i) => { const p = fl.geometry.attributes.position as THREE.BufferAttribute;
    for (let j = 0; j < p.count; j++) { const x = (j % 9) / 8; p.setZ(j, 0.25 * x * Math.sin(f * 0.18 + x * 4 + i)); } p.needsUpdate = true; }) };
}

// ---------- the banquet ----------
export function banquet() {
  const g = new THREE.Group(); g.position.set(BANQ.x, 0, BANQ.z); const { w, d, h, table: T } = BANQ, dark = W.dark();
  const damask = new THREE.MeshStandardMaterial({ roughness: 0.85, map: (() => { const t = canvasTex(256, 256, (c) => { c.fillStyle = "#24463a"; c.fillRect(0, 0, 256, 256); c.fillStyle = "#2e5848"; for (const [x, y] of [[64, 64], [192, 192]]) { c.beginPath(); c.ellipse(x, y, 30, 52, 0, 0, 7); c.fill(); c.beginPath(); c.ellipse(x, y, 52, 18, 0, 0, 7); c.fill(); }
    c.fillStyle = "#c8a850"; c.globalAlpha = 0.35; for (const [x, y] of [[192, 64], [64, 192]]) { c.beginPath(); c.arc(x, y, 8, 0, 7); c.fill(); } }); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(12, 4); return t; })() });
  room(g, -w / 2, w / 2, d / 2, h, damask, real("teak", { metres: 1.2, tint: "#8a5a3a", stain: 0.3, rough: 0.5 }), std("#f2ecde", 0.85), []);
  for (const s of [-1, 1]) { g.add(box(w, 1.1, 0.05, dark, 0, 0.55, s * (d / 2 - 0.02))); g.add(box(w, 0.25, 0.08, std("#f2ecde", 0.7), 0, h - 0.12, s * (d / 2 - 0.04))); }
  for (const x of [-w / 2, w / 2]) g.add(box(0.05, 1.1, d, dark, x + (x < 0 ? 0.02 : -0.02), 0.55, 0));
  // portraits in gilt frames on the back wall (+z), windows with red curtains on the −x wall
  const gold = std("#c8a040", 0.35, 0.85);
  for (const [x, c] of [[-4.2, "#4a3a2a"], [0, "#3a2a24"], [4.2, "#2a3440"]] as [number, string][]) { g.add(box(1.5, 1.9, 0.08, gold, x, 2.6, d / 2 - 0.06)); g.add(box(1.2, 1.6, 0.04, std(c, 0.8), x, 2.6, d / 2 - 0.1));
    const face = new THREE.Mesh(new THREE.CircleGeometry(0.22, 16), std("#d8b8a0", 0.8)); face.position.set(x, 2.9, d / 2 - 0.125); face.rotation.y = Math.PI; g.add(face); }
  for (const z of [-2.2, 2.2]) { const win = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 2.6), new THREE.MeshBasicMaterial({ color: "#c8d0c8", toneMapped: false })); win.position.set(-w / 2 + 0.03, 2.3, z); win.rotation.y = Math.PI / 2; g.add(win);
    for (const s of [-1, 1]) { const cu = box(0.12, 3.4, 0.6, std("#8a1a24", 0.9), -w / 2 + 0.1, 2.0, z + s * 1.05); g.add(cu); } }
  // the long table: white cloth to the floor, silver candelabra with flames, plates with a gold rim, crystal glasses, flowers
  g.add(box(T.L, 0.06, T.W, W.linen(), 0, T.h, 0)); for (const s of [-1, 1]) g.add(box(T.L, T.h - 0.08, 0.02, W.linen(), 0, (T.h - 0.08) / 2 + 0.06, s * (T.W / 2 + 0.01)));
  for (const s of [-1, 1]) g.add(box(0.02, T.h - 0.08, T.W, W.linen(), s * (T.L / 2 + 0.01), (T.h - 0.08) / 2 + 0.06, 0));
  const flames: ReturnType<typeof fire>[] = [], candles: THREE.Vector3[] = [];
  for (const x of [-3.2, -0.4]) { const cb = new THREE.Group(); cb.position.set(x, T.h + 0.03, 0); g.add(cb); cb.add(lathe([[0.001, 0], [0.1, 0], [0.04, 0.05], [0.025, 0.4], [0.05, 0.45], [0.001, 0.46]], SILVER(), 16));
    for (const a of [-1, 0, 1]) { const arm = cyl(0.012, 0.012, 0.32, SILVER(), 6); arm.rotation.z = Math.PI / 2; arm.position.set(a * 0.08, 0.42, 0); if (a) { arm.position.x = a * 0.15; } cb.add(arm);
      const cdl = cyl(0.02, 0.02, 0.2, std("#f8f4e8", 0.6), 8); cdl.position.set(a * 0.3 * (a ? 1 : 0), 0.56 + (a ? 0 : 0.06), 0); cb.add(cdl);
      const fl = fire(0.1, 0.035, { tongues: 2, glow: 0.4 }); fl.g.position.set(cdl.position.x, cdl.position.y + 0.11, 0); cb.add(fl.g); flames.push(fl); candles.push(new THREE.Vector3(BANQ.x + x + cdl.position.x, T.h + 0.75, BANQ.z)); } }
  for (let k = 0; k < 8; k++) for (const s of [-1, 1]) { const x = -3.6 + k * 1.03; const pl = lathe([[0.001, 0], [0.13, 0], [0.15, 0.015], [0.001, 0.012]], std("#fbfaf6", 0.3), 24); pl.position.set(x, T.h + 0.03, s * 0.5); g.add(pl);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.006, 4, 24), gold); rim.rotation.x = Math.PI / 2; rim.position.set(x, T.h + 0.046, s * 0.5); g.add(rim);
    const gl = lathe([[0.001, 0], [0.035, 0], [0.006, 0.01], [0.006, 0.08], [0.04, 0.1], [0.045, 0.18], [0.04, 0.18], [0.001, 0.1]], new THREE.MeshPhysicalMaterial({ color: "#f4f8fc", roughness: 0.05, transparent: true, opacity: 0.45, clearcoat: 1 }), 16); gl.position.set(x + 0.2, T.h + 0.03, s * 0.32); g.add(gl);
    for (const dx of [-0.2, 0.2]) g.add(box(0.02, 0.005, 0.2, SILVER(), x + dx, T.h + 0.035, s * 0.5)); }
  for (const x of [-1.8, 2.2]) { const v = lathe([[0.001, 0], [0.07, 0], [0.1, 0.12], [0.05, 0.2], [0.06, 0.24]], SILVER(), 16); v.position.set(x, T.h + 0.03, 0); g.add(v);
    for (let k = 0; k < 9; k++) { const fl = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 6), std(["#e83a5a", "#f4f0e8", "#f8a0b0"][k % 3], 0.8)); const a = k * 2.4; fl.position.set(x + Math.cos(a) * 0.09 * (k % 3), T.h + 0.32 + (k % 3) * 0.05, Math.sin(a) * 0.09 * (k % 3)); g.add(fl); } }
  // chairs: dark wood with red seats and tall backs, along both sides
  for (let k = 0; k < 8; k++) for (const s of [-1, 1]) { const x = -3.6 + k * 1.03, c = new THREE.Group(); c.add(box(0.48, 0.06, 0.46, std("#8a1a24", 0.85), 0, 0.48, 0)); c.add(box(0.48, 0.62, 0.05, dark, 0, 0.82, s * 0.22));
    for (const lx of [-0.2, 0.2]) for (const lz of [-0.2, 0.2]) c.add(box(0.04, 0.46, 0.04, dark, lx, 0.23, lz)); c.position.set(x, 0, s * 1.15); g.add(c); }
  { const c = new THREE.Group(); c.add(box(0.5, 0.06, 0.5, std("#8a1a24", 0.85), 0, 0.48, 0)); c.add(box(0.06, 0.9, 0.56, dark, -0.24, 0.95, 0)); const cr = new THREE.Mesh(new THREE.SphereGeometry(0.08, 8, 6), gold); cr.position.set(-0.24, 1.44, 0); // the back towards the table: the lens looks at the king from the head of the table c.add(cr);
    for (const lx of [-0.2, 0.2]) for (const lz of [-0.2, 0.2]) c.add(box(0.04, 0.46, 0.04, dark, lx, 0.23, lz)); c.position.set(T.L / 2 + 0.55, 0, 0); g.add(c); }
  // the chandelier: a gilt ring with glowing bulbs
  const ch = new THREE.Group(); ch.position.set(0, h - 1.1, 0); g.add(ch); { const r = new THREE.Mesh(new THREE.TorusGeometry(0.7, 0.04, 6, 32), gold); r.rotation.x = Math.PI / 2; ch.add(r); const st = cyl(0.02, 0.02, 1.1, gold, 6); st.position.y = 0.55; ch.add(st);
    for (let k = 0; k < 10; k++) { const a = (k / 10) * Math.PI * 2, b = new THREE.Mesh(new THREE.SphereGeometry(0.06, 10, 8), new THREE.MeshBasicMaterial({ color: "#ffe8b0", toneMapped: false })); b.position.set(Math.cos(a) * 0.7, 0.1, Math.sin(a) * 0.7); ch.add(b); } }
  return { g, flames, candles, chandelier: new THREE.Vector3(BANQ.x, h - 1.0, BANQ.z), tick: (f: number) => flames.forEach((fl, i) => { fl.tick(f + i * 7); fl.power(1); }) };
}

// ---------- the piece of Jaipur on the after deck (built in the ship's own frame; the film adds it to the ship at sea) ----------
export function jaipur(deckY: number) {
  const g = new THREE.Group(), P = W.pink(), white = std("#fbf6ee", 0.7), gold = std("#e2b040", 0.3, 0.85), s = PAVILION.s;
  const pv = new THREE.Group(); pv.position.set(PAVILION.x, deckY, PAVILION.z); g.add(pv);
  pv.add(box(s + 0.6, 0.35, s + 0.6, P, 0, 0.175, 0)); pv.add(box(s + 0.2, 0.18, s + 0.2, white, 0, 0.44, 0));
  for (const x of [-1, 1]) for (const z of [-1, 1]) { const c = cyl(0.17, 0.2, 2.4, P, 12); c.position.set((x * s) / 2 - x * 0.15, 1.73, (z * s) / 2 - z * 0.15); pv.add(c); const cap = cyl(0.28, 0.18, 0.2, gold, 12); cap.position.set(c.position.x, 2.98, c.position.z); pv.add(cap); }
  // cusped arches between the pillars (a band with scalloped underside), a white cornice, the dome with a lotus band and a gold finial
  for (let k = 0; k < 4; k++) { const a = (k * Math.PI) / 2, band = new THREE.Group(); band.rotation.y = a; pv.add(band);
    const sh = new THREE.Shape([new THREE.Vector2(-s / 2, 0), new THREE.Vector2(s / 2, 0), new THREE.Vector2(s / 2, 0.75), new THREE.Vector2(-s / 2, 0.75)]); const hole: THREE.Vector2[] = [];
    for (let i = 0; i <= 40; i++) { const t = i / 40, x = -s / 2 + 0.25 + (s - 0.5) * t, lobe = Math.abs(Math.sin(t * Math.PI * 5)); hole.push(new THREE.Vector2(x, 0.05 + 0.5 * Math.sin(Math.PI * t) * (0.8 + 0.2 * lobe))); }
    hole.push(new THREE.Vector2(s / 2 - 0.25, 0.0)); hole.push(new THREE.Vector2(-s / 2 + 0.25, 0.0)); sh.holes.push(new THREE.Path(hole.reverse()));
    const m = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: 0.25, bevelEnabled: false }), P); m.position.set(0, 2.3, s / 2 - 0.27); m.castShadow = true; band.add(m); }
  pv.add(box(s + 0.5, 0.28, s + 0.5, white, 0, 3.2, 0));
  const dome = lathe([[0.001, 0], [1.25, 0], [1.38, 0.35], [1.25, 0.9], [0.9, 1.35], [0.45, 1.62], [0.12, 1.75], [0.001, 1.78]], white, 32); dome.position.y = 3.34; pv.add(dome);
  const lotus = new THREE.Mesh(new THREE.TorusGeometry(1.3, 0.07, 6, 40), gold); lotus.rotation.x = Math.PI / 2; lotus.position.y = 3.5; pv.add(lotus);
  const fin = lathe([[0.001, 0], [0.1, 0.05], [0.14, 0.2], [0.06, 0.35], [0.1, 0.45], [0.03, 0.62], [0.001, 0.7]], gold, 16); fin.position.y = 5.1; pv.add(fin);
  for (const x of [-1, 1]) for (const z of [-1, 1]) { const ch = new THREE.Group(); ch.position.set((x * (s + 0.3)) / 2, 3.34, (z * (s + 0.3)) / 2); ch.add(lathe([[0.001, 0], [0.32, 0], [0.3, 0.25], [0.15, 0.45], [0.001, 0.5]], white, 16)); const f2 = cyl(0.02, 0.04, 0.25, gold, 6); f2.position.y = 0.6; ch.add(f2); pv.add(ch); }
  // the path of red earth from the pavilion steps forward to the jars, with a white chalk border
  const earth = std("#c8341c", 1.0); const path = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 1.3), earth); path.rotation.x = -Math.PI / 2; path.position.set(PAVILION.x + s / 2 + 2.3, deckY + 0.02, PAVILION.z); path.receiveShadow = true; g.add(path);
  for (const s2 of [-1, 1]) { const b = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 0.1), std("#f8f4ec", 0.9)); b.rotation.x = -Math.PI / 2; b.position.copy(path.position).add(new THREE.Vector3(0, 0.005, 0.7 * s2)); g.add(b); }
  // potted basil (tulsi) on pink stands, marigold garlands strung from the mast to the pavilion, saffron pennants up the mast
  for (const [x, z] of [[PAVILION.x + 2.6, PAVILION.z - 2.0], [PAVILION.x + 2.6, PAVILION.z + 2.2], [PAVILION.x - 2.4, PAVILION.z + 2.4]]) { const st = box(0.6, 0.8, 0.6, P, x, deckY + 0.4, z); g.add(st);
    const pot = lathe([[0.001, 0], [0.16, 0], [0.22, 0.28], [0.2, 0.3]], std("#b85a2a", 0.8), 14); pot.position.set(x, deckY + 0.8, z); g.add(pot);
    for (let k = 0; k < 7; k++) { const l = new THREE.Mesh(new THREE.SphereGeometry(0.13, 8, 6), std("#3a8a3a", 0.8)); l.position.set(x + Math.cos(k) * 0.12, deckY + 1.2 + (k % 3) * 0.1, z + Math.sin(k) * 0.12); g.add(l); } }
  const mg = std("#f28a12", 0.8), mg2 = std("#f8c020", 0.8);
  for (const [a, b] of [[[-44, 9, 0], [PAVILION.x + 1.7, deckY + 3.3, PAVILION.z + 1.7]], [[-44, 9, 0], [PAVILION.x + 1.7, deckY + 3.3, PAVILION.z - 1.7]], [[-44, 7, 0], [-35.4, deckY + 2.6, 4.9]]] as [number[], number[]][]) {
    const A = new THREE.Vector3(a[0], deckY + a[1], a[2]), Bv = new THREE.Vector3(b[0], b[1], b[2]);
    for (let k = 0; k <= 26; k++) { const t = k / 26, p = A.clone().lerp(Bv, t); p.y -= 1.1 * Math.sin(Math.PI * t); const m = new THREE.Mesh(new THREE.SphereGeometry(0.075, 6, 5), k % 2 ? mg : mg2); m.position.copy(p); g.add(m); } }
  const pennants: THREE.Mesh[] = []; for (let k = 0; k < 4; k++) { const t = new THREE.Mesh(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(0, 0, 0), new THREE.Vector3(0, -0.6, 0), new THREE.Vector3(1.3, -0.3, 0)]), new THREE.MeshStandardMaterial({ color: k % 2 ? "#f29a1c" : "#e8501a", side: THREE.DoubleSide, roughness: 0.8 }));
    t.geometry.computeVertexNormals(); t.position.set(-44, deckY + 8 + k * 2.4, 0); g.add(t); pennants.push(t); }
  return { g, pv, pennants, tick: (f: number) => pennants.forEach((p, i) => { p.rotation.y = 1.2 + 0.25 * Math.sin(f * 0.14 + i); }) };
}

/** a white dove: a body, two wings that flap, a tail; local +x forward */
export function dove() { const g = new THREE.Group(), Wm = std("#fbfaf6", 0.7); const b = new THREE.Mesh(new THREE.SphereGeometry(0.12, 10, 8), Wm); b.scale.set(1.5, 0.85, 0.85); g.add(b);
  const hd = new THREE.Mesh(new THREE.SphereGeometry(0.07, 8, 6), Wm); hd.position.set(0.17, 0.07, 0); g.add(hd); const bk = new THREE.Mesh(new THREE.ConeGeometry(0.02, 0.06, 5), std("#e8903a", 0.6)); bk.rotation.z = -Math.PI / 2; bk.position.set(0.25, 0.06, 0); g.add(bk);
  const wings = [1, -1].map((s) => { const w = new THREE.Mesh(new THREE.PlaneGeometry(0.22, 0.34), Wm); (w.material as THREE.Material).side = THREE.DoubleSide; const p = new THREE.Group(); w.position.z = s * 0.17; w.rotation.x = -Math.PI / 2; p.add(w); g.add(p); return { p, s }; });
  const tail = new THREE.Mesh(new THREE.PlaneGeometry(0.16, 0.12), Wm); tail.rotation.x = -Math.PI / 2; tail.position.x = -0.22; g.add(tail);
  return { g, flap: (ph: number) => wings.forEach(({ p, s }) => (p.rotation.x = s * 0.9 * Math.sin(ph))) }; }
/** a grey dolphin (rows 13): a curved body, a dorsal fin and a tail; jumps along +x */
export function dolphin() { const g = new THREE.Group(), Gm = std("#6a7a88", 0.35, 0.1);
  const pts = Array.from({ length: 10 }, (_, i) => { const t = i / 9; return new THREE.Vector3(-1 + 2 * t, 0.15 * Math.sin(Math.PI * t), 0); });
  const body = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 20, 0.22, 10), Gm); body.scale.set(1, 1, 1); g.add(body);
  { const p = body.geometry.attributes.position as THREE.BufferAttribute; for (let i = 0; i < p.count; i++) { const x = p.getX(i), k = Math.max(0.15, 1 - Math.pow(Math.abs(x + 0.1) / 1.0, 2)); const cy = 0.15 * Math.sin(Math.PI * (x + 1) / 2); p.setY(i, cy + (p.getY(i) - cy) * k); p.setZ(i, p.getZ(i) * k); } body.geometry.computeVertexNormals(); }
  const fin = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.3, 4), Gm); fin.position.set(0.0, 0.42, 0); fin.rotation.z = -0.4; g.add(fin);
  const tail = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.04, 0.6), Gm); tail.position.set(-1.0, 0.0, 0); g.add(tail); return g; }
export { SHIP };

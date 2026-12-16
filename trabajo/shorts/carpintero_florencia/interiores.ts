// El carpintero · THE OTHER PLACES of the film (same materials as firenze.ts): the loggia of the dinners, the room behind the
// carpenter's barred window, the prison's street front, Matteo's room, the carpenter's bedroom, the architect's roof terrace,
// and the props the story passes from hand to hand.
import * as THREE from "three";
import { M, box, dark, glowMat } from "./firenze";
import { LOGGIA, TABLE, DINER, STREET, DOOR, GRILLE, CELL, PRISON, ROOM, BED, BEDROOM, ALTANA } from "./layout";

const shadowAll = (g: THREE.Object3D) => { g.traverse((o) => { const m = o as THREE.Mesh; if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } }); return g; };
const mat = (c: string, r = 0.8, extra: Partial<THREE.MeshStandardMaterialParameters> = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: r, ...extra });
const canvasTex = (w: number, h: number, draw: (x: CanvasRenderingContext2D) => void) => { const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d")!); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; };

/** a jug, cups, bread on a table top at y */
const tableware = (g: THREE.Object3D, x: number, y: number, z: number, n: number, span: number) => {
  for (let i = 0; i < n; i++) { const cx = x + (i + 0.5) * span / n - span / 2;
    const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.035, 0.1, 12), mat("#c8b89a", 0.5)); cup.position.set(cx, y + 0.05, z + 0.12 * ((i % 2) - 0.5)); g.add(cup);
    if (i % 2 === 0) { const jug = new THREE.Mesh(new THREE.LatheGeometry([[0.001, 0], [0.08, 0.01], [0.1, 0.08], [0.07, 0.18], [0.05, 0.24], [0.06, 0.26]].map(([a, b]) => new THREE.Vector2(a, b)), 16), mat("#b8643a", 0.6)); jug.position.set(cx + 0.25, y, z - 0.15); g.add(jug); }
    else { const bread = new THREE.Mesh(new THREE.SphereGeometry(0.1, 12, 8), mat("#c8904a", 0.9)); bread.scale.set(1.3, 0.55, 1); bread.position.set(cx + 0.2, y + 0.04, z - 0.12); g.add(bread); } } };

/** the loggia: grey stone arches on columns, a timber ceiling, the long table with a linen cloth, stools, candles */
export const loggia = () => {
  const g = new THREE.Group(), { x0, x1, z0, z1, h } = LOGGIA, n = 3, bay = (x1 - x0) / n;
  for (let i = 0; i <= n; i++) { const x = x0 + i * bay, col = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.25, h - 1.8, 16), M.pietra()); col.position.set(x, (h - 1.8) / 2 + 0.3, z0); g.add(col);
    box(g, 0.6, 0.3, 0.6, M.pietra(), x, 0, z0); box(g, 0.62, 0.25, 0.62, M.pietra(), x, h - 1.5, z0); }
  for (let i = 0; i < n; i++) { const cx = x0 + (i + 0.5) * bay, a = new THREE.Mesh(new THREE.TorusGeometry(bay / 2 - 0.05, 0.22, 8, 24, Math.PI), M.pietra()); a.position.set(cx, h - 1.25, z0); g.add(a); }
  box(g, x1 - x0 + 0.6, 1.6, 0.5, M.ochre(), (x0 + x1) / 2, h - 1.25 + bay / 2 - 0.35, z0); // the wall over the arches
  box(g, x1 - x0 + 0.5, h, 0.3, M.ochre(), (x0 + x1) / 2, 0, z1); // back wall
  box(g, x1 - x0 + 0.6, 0.25, z1 - z0 + 0.6, M.darkwood(), (x0 + x1) / 2, h, (z0 + z1) / 2);
  for (let x = x0 + 0.5; x < x1; x += 0.9) box(g, 0.16, 0.2, z1 - z0, M.darkwood(), x, h - 0.2, (z0 + z1) / 2);
  for (const x of [x0, x1]) box(g, 0.5, h, z1 - z0, M.ochre(), x, 0, (z0 + z1) / 2);
  box(g, x1 - x0, 0.06, z1 - z0, M.slab(), (x0 + x1) / 2, -0.03, (z0 + z1) / 2);
  // the table: trestles, top, the cloth hanging at the front
  const T = TABLE; box(g, T.x1 - T.x0, 0.05, T.d, M.wood(), (T.x0 + T.x1) / 2, T.h - 0.05, T.z);
  for (const x of [T.x0 + 0.3, (T.x0 + T.x1) / 2, T.x1 - 0.3]) box(g, 0.08, T.h - 0.05, T.d - 0.1, M.darkwood(), x, 0, T.z);
  const cloth = mat("#d6c6a2", 0.95); box(g, T.x1 - T.x0 + 0.1, 0.02, T.d + 0.1, cloth, (T.x0 + T.x1) / 2, T.h, T.z); box(g, T.x1 - T.x0 + 0.1, 0.32, 0.02, cloth, (T.x0 + T.x1) / 2, T.h - 0.3, T.z - T.d / 2 - 0.05);
  tableware(g, (T.x0 + T.x1) / 2, T.h + 0.02, T.z, 9, T.x1 - T.x0 - 0.6);
  // stools behind the table; the empty one stands a little out, towards the lens
  for (const [k, x] of Object.entries(DINER)) { const s = new THREE.Group(); s.position.set(x, 0, k === "stool" ? T.z - 0.95 : T.z + 0.75); if (k === "stool") s.rotation.y = 0.35; g.add(s);
    box(s, 0.42, 0.05, 0.42, M.wood(), 0, 0.46, 0); for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { const l = box(s, 0.05, 0.46, 0.05, M.darkwood(), a * 0.15, 0, b * 0.15); l.rotation.z = a * 0.08; } }
  const candles: THREE.Vector3[] = [];
  for (const x of [T.x0 + 1.2, T.x1 - 1.2]) { const c = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.2, 8), mat("#efe2c0")); c.position.set(x, T.h + 0.12, T.z + 0.05); g.add(c);
    const fl = new THREE.Mesh(new THREE.SphereGeometry(0.022, 8, 6), new THREE.MeshBasicMaterial({ color: "#ffe0a0" })); fl.scale.y = 1.8; fl.position.set(x, T.h + 0.25, T.z + 0.05); g.add(fl); candles.push(fl.position.clone()); }
  return { g: shadowAll(g), candles }; };

/** behind the carpenter's barred window: a warm little room (floor, three walls, a lamp, a stool the architect stands on) */
export const doorRoom = () => {
  const g = new THREE.Group(), x0 = STREET.x1 + 0.4, x1 = x0 + 3.2, z0 = DOOR.z - 4 + 0.3, z1 = DOOR.z + 3.2;
  box(g, x1 - x0, 0.05, z1 - z0, M.planks(), (x0 + x1) / 2, -0.03, (z0 + z1) / 2);
  box(g, 0.2, 4, z1 - z0, M.cream(), x1, 0, (z0 + z1) / 2); for (const z of [z0, z1]) box(g, x1 - x0, 4, 0.2, M.cream(), (x0 + x1) / 2, 0, z);
  box(g, x1 - x0, 0.2, z1 - z0, M.darkwood(), (x0 + x1) / 2, 3.9, (z0 + z1) / 2);
  box(g, 0.5, 0.8, 0.5, M.wood(), x0 + 0.45, 0, GRILLE.z); // the stool under the window
  const lamp = new THREE.Vector3(x0 + 1.3, 2.25, GRILLE.z + 0.6);
  const oil = new THREE.Mesh(new THREE.SphereGeometry(0.06, 10, 8), new THREE.MeshBasicMaterial({ color: "#ffd890" })); oil.position.copy(lamp); g.add(oil);
  return { g: shadowAll(g), lamp }; };

/** the prison's street front: a high wall of rough stone over the cell's iron door, small barred windows, a lantern; paving; a house row opposite */
export const prisonFront = () => {
  const g = new THREE.Group(), z = PRISON.front, dx = PRISON.door[0];
  for (const [a, b] of [[CELL.x0 - 4, dx - 0.5], [dx + 0.5, CELL.x1 + 4]]) box(g, b - a, 8, 0.5, M.stone(), (a + b) / 2, 0, z + 0.25);
  box(g, 1.0, 8 - 2.2, 0.5, M.stone(), dx, 2.2, z + 0.25);
  box(g, 1.3, 0.25, 0.6, M.pietra(), dx, 2.2, z + 0.3); for (const s of [-1, 1]) box(g, 0.18, 2.2, 0.58, M.pietra(), dx + s * 0.59, 0, z + 0.3);
  const door = box(g, 1.0, 2.2, 0.08, M.iron(), dx, 0, z + 0.06); door.name = "prisonDoor";
  for (let k = 0; k < 5; k++) for (let j = 0; j < 6; j++) { const r = new THREE.Mesh(new THREE.SphereGeometry(0.025, 6, 4), M.iron()); r.position.set(dx - 0.4 + k * 0.2, 0.25 + j * 0.35, z + 0.11); g.add(r); }
  for (const x of [dx - 3.2, dx + 3.0]) { box(g, 0.7, 0.55, 0.1, dark, x, 4.2, z + 0.51); for (let k = 0; k < 4; k++) { const b = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.55, 6), M.iron()); b.position.set(x - 0.26 + k * 0.17, 4.475, z + 0.58); g.add(b); } }
  box(g, 20, 0.06, 12, M.slab(), dx, -0.04, z + 6.5);
  return shadowAll(g); };

/** Matteo's room: beams, a fireplace with a fire, the table with bread and wine, benches, a shelf with pots */
export const matteoRoom = () => {
  const g = new THREE.Group(), { x0, x1, z0, z1, h } = ROOM, [tx, tz] = ROOM.table;
  box(g, x1 - x0, 0.05, z1 - z0, M.planks(), (x0 + x1) / 2, -0.03, (z0 + z1) / 2);
  box(g, x1 - x0, h, 0.25, M.siena(), (x0 + x1) / 2, 0, z0); for (const x of [x0, x1]) box(g, 0.25, h, z1 - z0, M.siena(), x, 0, (z0 + z1) / 2);
  box(g, x1 - x0, 0.2, z1 - z0, M.planks(), (x0 + x1) / 2, h, (z0 + z1) / 2); for (let x = x0 + 0.4; x < x1; x += 0.8) box(g, 0.2, 0.24, z1 - z0, M.darkwood(), x, h - 0.24, (z0 + z1) / 2);
  // fireplace on the back wall, right of the table
  const fx = tx + 2.0; box(g, 1.6, 0.25, 0.55, M.pietra(), fx, 1.4, z0 + 0.4); for (const s of [-1, 1]) box(g, 0.22, 1.4, 0.5, M.pietra(), fx + s * 0.7, 0, z0 + 0.38); box(g, 1.2, 1.2, 0.1, dark, fx, 0.05, z0 + 0.14);
  box(g, 1.1, 2.2, 0.4, M.siena(), fx, 1.65, z0 + 0.32);
  const fire = new THREE.Vector3(fx, 0.35, z0 + 0.4); const flames = new THREE.Group(); flames.position.copy(fire); flames.name = "flames"; g.add(flames);
  for (let k = 0; k < 5; k++) { const c = new THREE.Mesh(new THREE.ConeGeometry(0.09 + 0.03 * (k % 2), 0.4, 8), new THREE.MeshBasicMaterial({ color: k % 2 ? "#ffb040" : "#ff7a20" })); c.position.set(-0.3 + k * 0.15, 0.1, 0); flames.add(c); }
  for (let k = 0; k < 3; k++) box(g, 0.7, 0.1, 0.1, M.darkwood(), fx, 0.05, z0 + 0.4 + (k - 1) * 0.08);
  // the table, benches
  box(g, 1.9, 0.06, 0.85, M.wood(), tx, ROOM.tableH - 0.06, tz); for (const sx of [-0.8, 0.8]) box(g, 0.1, ROOM.tableH - 0.06, 0.7, M.darkwood(), tx + sx, 0, tz);
  box(g, 2.0, 0.05, 0.32, M.planks(), tx, 0.44, tz - 0.75); for (const sx of [-0.85, 0.85]) box(g, 0.06, 0.44, 0.28, M.darkwood(), tx + sx, 0, tz - 0.75);
  tableware(g, tx - 0.55, ROOM.tableH, tz + 0.1, 2, 0.6);
  // shelf with pots, a hanging ham, a window with a shutter on the left wall
  box(g, 1.6, 0.05, 0.28, M.wood(), tx - 1.6, 1.75, z0 + 0.28); for (let k = 0; k < 4; k++) { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 0.2, 10), mat(["#b8643a", "#d8c8a0", "#7a8a5a", "#a05030"][k], 0.6)); p.position.set(tx - 2.2 + k * 0.4, 1.88, z0 + 0.28); g.add(p); }
  box(g, 0.1, 0.9, 0.7, new THREE.MeshBasicMaterial({ color: "#f0e2c4" }), x0 + 0.13, 1.3, tz - 1.2);
  return { g: shadowAll(g), fire }; };

/** the bedroom: a wooden bed (pillow at the +x end), a chest, the carpenter's tools on the wall, a window with morning light, a door */
export const bedroom = () => {
  const g = new THREE.Group(), { x0, x1, z0, z1, h } = BEDROOM;
  box(g, x1 - x0, 0.05, z1 - z0, M.planks(), (x0 + x1) / 2, -0.03, (z0 + z1) / 2);
  box(g, x1 - x0, h, 0.25, M.cream(), (x0 + x1) / 2, 0, z0); for (const x of [x0, x1]) box(g, 0.25, h, z1 - z0, M.cream(), x, 0, (z0 + z1) / 2);
  box(g, x1 - x0, 0.2, z1 - z0, M.planks(), (x0 + x1) / 2, h, (z0 + z1) / 2); for (let x = x0 + 0.5; x < x1; x += 0.85) box(g, 0.18, 0.22, z1 - z0, M.darkwood(), x, h - 0.22, (z0 + z1) / 2);
  const B = BED, cx = (B.x0 + B.x1) / 2;
  box(g, B.x1 - B.x0, 0.3, B.w, M.wood(), cx, 0.12, B.z); for (const x of [B.x0, B.x1]) box(g, 0.08, x === B.x1 ? 1.0 : 0.7, B.w + 0.06, M.darkwood(), x, 0, B.z);
  box(g, B.x1 - B.x0 - 0.1, 0.16, B.w - 0.06, M.linen(), cx, 0.4, B.z);
  // a plump pillow (round, light blue-white) so the feet on it read as a joke
  { const pillow = new THREE.Mesh(new THREE.SphereGeometry(0.5, 24, 14), mat("#eef3fb", 0.9)); pillow.scale.set(0.2, 0.1, (B.w - 0.16) / 2); pillow.position.set(B.x1 - 0.24, B.top + 0.06, B.z); pillow.castShadow = pillow.receiveShadow = true; g.add(pillow); }
  const blanket = box(g, (B.x1 - B.x0) * 0.6, 0.05, B.w - 0.02, mat("#7a3a2a", 0.95), B.x0 + (B.x1 - B.x0) * 0.32, B.top - 0.02, B.z); void blanket;
  box(g, 0.8, 0.5, 0.45, M.wood(), x1 - 0.7, 0, z0 + 0.45); // chest
  // tools on the back wall, a little crooked (moved in the night)
  for (let k = 0; k < 5; k++) { const x = x0 + 0.8 + k * 0.5, t = k % 2 ? box(g, 0.4, 0.08, 0.05, M.wood(), x, 1.7 + 0.05 * k, z0 + 0.16) : box(g, 0.06, 0.5, 0.04, mat("#b8bcc0", 0.35, { metalness: 0.8 }), x, 1.5, z0 + 0.16); t.rotation.z = (k % 3 - 1) * 0.5; }
  // window in the back wall with light, the door on the right wall
  box(g, 0.75, 1.0, 0.06, new THREE.MeshBasicMaterial({ color: "#e4f0ff" }), x0 + 3.9, 1.25, z0 + 0.14);
  box(g, 0.06, 2.1, 0.95, M.darkwood(), x1 - 0.14, 0, 1.4);
  return shadowAll(g); };

/** the altana: a wooden roof terrace on posts with a railing, a trestle table with the city plan pinned with red pins */
export const altana = () => {
  const g = new THREE.Group(), { x, z, y, w, d } = ALTANA;
  g.position.set(x, y, z);
  box(g, w, 0.1, d, M.planks(), 0, -0.1, 0);
  for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { box(g, 0.14, 2.4, 0.14, M.darkwood(), a * (w / 2 - 0.1), 0, b * (d / 2 - 0.1)); box(g, 0.14, 2.0, 0.14, M.darkwood(), a * (w / 2 - 0.1), -2.0, b * (d / 2 - 0.1)); }
  box(g, w + 0.3, 0.08, d + 0.3, M.terra(), 0, 2.4, 0);
  for (const s of [-1, 1]) { box(g, w, 0.06, 0.06, M.darkwood(), 0, 0.9, s * (d / 2 - 0.1)); box(g, 0.06, 0.06, d, M.darkwood(), s * (w / 2 - 0.1), 0.9, 0); }
  return shadowAll(g); };

/** the city plan on a board: streets, the octagon, little houses, red pins with names on paper flags */
export const planBoard = () => {
  const t = canvasTex(512, 380, (x) => { x.fillStyle = "#ead8b0"; x.fillRect(0, 0, 512, 380); x.strokeStyle = "#6a4a2a"; x.lineWidth = 8; x.strokeRect(4, 4, 504, 372);
    x.strokeStyle = "#8a6a4a"; x.lineWidth = 14; for (const [a, b, c, d] of [[40, 190, 470, 190], [250, 30, 250, 350], [80, 60, 420, 330]]) { x.beginPath(); x.moveTo(a, b); x.lineTo(c, d); x.stroke(); }
    x.fillStyle = "#2a6a4a"; x.beginPath(); for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4 + Math.PI / 8; x.lineTo(150 + 40 * Math.cos(a), 120 + 40 * Math.sin(a)); } x.fill();
    x.fillStyle = "#b8643a"; for (let k = 0; k < 18; k++) x.fillRect(40 + (k * 97) % 430, 40 + (k * 53) % 300, 26, 18);
    x.fillStyle = "#3a2a1a"; x.font = "bold 28px serif"; x.fillText("M", 330, 250); });
  const g = new THREE.Group();
  const b = new THREE.Mesh(new THREE.BoxGeometry(1.5, 1.1, 0.04), [M.darkwood(), M.darkwood(), M.darkwood(), M.darkwood(), new THREE.MeshStandardMaterial({ map: t, roughness: 0.85 }), M.darkwood()]); g.add(b);
  for (let k = 0; k < 9; k++) { const p = new THREE.Mesh(new THREE.SphereGeometry(0.025, 8, 6), mat("#d0302a", 0.4)); p.position.set(-0.6 + ((k * 0.37) % 1.2), -0.4 + ((k * 0.29) % 0.8), 0.04); g.add(p);
    const fl = new THREE.Mesh(new THREE.PlaneGeometry(0.09, 0.06), mat("#f6f0e0", 0.9)); fl.position.set(p.position.x + 0.05, p.position.y + 0.04, 0.045); g.add(fl); }
  return shadowAll(g); };

// ---------------- props ----------------
export const crate = () => { // the last crate: UNGHERIA painted on its face (+z)
  const t = canvasTex(256, 160, (x) => { x.fillStyle = "#b08850"; x.fillRect(0, 0, 256, 160); x.strokeStyle = "#6a4a2a"; x.lineWidth = 6; for (let k = 0; k < 4; k++) { x.beginPath(); x.moveTo(0, 40 * k + 40); x.lineTo(256, 40 * k + 40); x.stroke(); }
    x.fillStyle = "#7a1e1a"; x.font = "bold 44px serif"; x.textAlign = "center"; x.fillText("UNGHERIA", 128, 96); });
  const side = new THREE.MeshStandardMaterial({ map: canvasTex(64, 64, (x) => { x.fillStyle = "#b08850"; x.fillRect(0, 0, 64, 64); }), roughness: 0.85 });
  return shadowAll(new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.42, 0.5), [side, side, side, side, new THREE.MeshStandardMaterial({ map: t, roughness: 0.85 }), side])); };
export const toolbox = () => { const g = new THREE.Group(); box(g, 0.55, 0.22, 0.3, M.wood(), 0, 0, 0); box(g, 0.04, 0.2, 0.04, M.darkwood(), -0.2, 0.22, 0); box(g, 0.04, 0.2, 0.04, M.darkwood(), 0.2, 0.22, 0); box(g, 0.44, 0.04, 0.04, M.darkwood(), 0, 0.4, 0);
  const saw = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.12, 0.01), mat("#b8bcc0", 0.35, { metalness: 0.8 })); saw.position.set(0.05, 0.25, 0.06); g.add(saw); return shadowAll(g); };
export const handLantern = () => { const g = new THREE.Group(); box(g, 0.16, 0.03, 0.16, M.iron(), 0, -0.14, 0); box(g, 0.18, 0.03, 0.18, M.iron(), 0, 0.12, 0);
  const p = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.24, 8), new THREE.MeshStandardMaterial({ color: "#ffd890", emissive: "#ffb25a", emissiveIntensity: 2 })); g.add(p);
  const r = new THREE.Mesh(new THREE.TorusGeometry(0.06, 0.012, 6, 12), M.iron()); r.position.y = 0.2; g.add(r); return g; };
export const staff = () => { const g = new THREE.Group(); const s = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.025, 1.6, 8), M.darkwood()); s.position.y = 0.8; g.add(s);
  const k = new THREE.Mesh(new THREE.SphereGeometry(0.045, 10, 8), mat("#c49a40", 0.35, { metalness: 0.8 })); k.position.y = 1.62; g.add(k); return shadowAll(g); };
/** the debt scroll: a roll (y axis = its length) and the paper unrolled behind it along −z of its group, `len` metres long */
export const scroll = () => {
  const t = canvasTex(64, 512, (x) => { x.fillStyle = "#efe2c4"; x.fillRect(0, 0, 64, 512); x.fillStyle = "#4a3a2a"; for (let k = 0; k < 60; k++) x.fillRect(6 + (k % 3) * 4, 8 + k * 8.4, 30 + ((k * 13) % 22), 3); });
  t.wrapT = THREE.RepeatWrapping;
  const g = new THREE.Group(); const roll = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.24, 12), mat("#e8dabb", 0.8)); roll.name = "roll"; g.add(roll);
  const paper = new THREE.Mesh(new THREE.PlaneGeometry(0.22, 1), new THREE.MeshStandardMaterial({ map: t, roughness: 0.9, side: THREE.DoubleSide })); paper.name = "paper"; g.add(paper);
  return g; };
export const coins = () => { const g = new THREE.Group(); for (let k = 0; k < 5; k++) { const c = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.006, 12), mat("#e0b84a", 0.3, { metalness: 0.9 })); c.position.set(0.012 * (k % 2), 0.007 * k, 0.01 * ((k * 3) % 2)); g.add(c); } return g; };
export const cup = () => { const g = new THREE.Group(); const c = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.038, 0.11, 14, 1, true), mat("#8a5a30", 0.6, { side: THREE.DoubleSide })); c.position.y = 0.055; g.add(c);
  const wine = new THREE.Mesh(new THREE.CircleGeometry(0.046, 14), mat("#5a1020", 0.2)); wine.rotation.x = -Math.PI / 2; wine.position.y = 0.09; g.add(wine); return g; };
export const plane = () => { const g = new THREE.Group(); box(g, 0.32, 0.08, 0.08, M.wood(), 0, 0, 0); box(g, 0.06, 0.08, 0.05, M.darkwood(), 0.08, 0.08, 0); const k = new THREE.Mesh(new THREE.SphereGeometry(0.03, 8, 6), M.darkwood()); k.position.set(-0.1, 0.11, 0); g.add(k); return shadowAll(g); };
export const loaf = () => { const b = new THREE.Mesh(new THREE.SphereGeometry(0.11, 14, 10), mat("#c8904a", 0.9)); b.scale.set(1.5, 0.7, 0.9); return shadowAll(b); };
export const paperSheet = () => { const p = new THREE.Mesh(new THREE.PlaneGeometry(0.2, 0.26), new THREE.MeshStandardMaterial({ map: canvasTex(64, 84, (x) => { x.fillStyle = "#f4ecd8"; x.fillRect(0, 0, 64, 84); x.fillStyle = "#3a2a1a"; for (let k = 0; k < 8; k++) x.fillRect(8, 10 + k * 8, 38 + (k * 7) % 12, 3); }), side: THREE.DoubleSide, roughness: 0.9 })); return p; };
export const bowl = () => { const b = new THREE.Mesh(new THREE.SphereGeometry(0.1, 14, 8, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), mat("#8a5a30", 0.8, { side: THREE.DoubleSide })); return shadowAll(b); };
/** a fruit stall: a trestle table with baskets of oranges and pears under a striped awning */
export const stall = () => { const g = new THREE.Group(); box(g, 1.4, 0.05, 0.6, M.wood(), 0, 0.8, 0); for (const s of [-0.6, 0.6]) box(g, 0.06, 0.8, 0.5, M.darkwood(), s, 0, 0);
  for (let k = 0; k < 3; k++) { const bx = -0.45 + k * 0.45, bas = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.14, 0.14, 14, 1, true), mat("#a8804a", 0.9, { side: THREE.DoubleSide })); bas.position.set(bx, 0.92, 0); g.add(bas);
    for (let j = 0; j < 7; j++) { const fr = new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 6), mat(k === 1 ? "#a8b840" : "#f08a20", 0.6)); fr.position.set(bx + 0.08 * Math.cos(j), 0.99 + 0.02 * (j % 2), 0.08 * Math.sin(j)); g.add(fr); } }
  for (const s of [-0.65, 0.65]) box(g, 0.04, 2.0, 0.04, M.darkwood(), s, 0, -0.28);
  const aw = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 0.8), new THREE.MeshStandardMaterial({ map: canvasTex(128, 64, (x) => { for (let k = 0; k < 8; k++) { x.fillStyle = k % 2 ? "#f4ecd8" : "#c0402a"; x.fillRect(k * 16, 0, 16, 64); } }), side: THREE.DoubleSide, roughness: 0.9 }));
  aw.position.set(0, 2.0, 0.05); aw.rotation.x = -1.1; g.add(aw); return shadowAll(g); };

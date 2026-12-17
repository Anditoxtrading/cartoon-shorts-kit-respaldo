// Carta canta · PROPS: the melons (netted yellow-green rind, orange flesh), the cane baskets, the letter (folded with a red wax seal;
// open with lines of writing and the ten little circles), the red blindfold, the quill. Painted textures are drawn on canvases.
// Sizes: melons ×1.6 and the letter ×1.4 of real life so they read in a vertical medium shot (MEJORAS 19).
import * as THREE from "three";
import { inkOutline } from "../../kit/ink";

const canvasTex = (w: number, h: number, draw: (c: CanvasRenderingContext2D) => void) => { const cv = document.createElement("canvas"); cv.width = w; cv.height = h; draw(cv.getContext("2d")!); const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
let s0 = 9; const r = () => ((s0 = (s0 * 16807) % 2147483647) / 2147483647);

// ---------------------------------------------------------------------------------------------- melons
export const MELON = { r: 0.15, long: 1.4 }; // radius (m) and the stretch along its axis: 0.42 m long
let rindTex: THREE.Texture | undefined;
const rind = () => rindTex ??= canvasTex(1024, 512, (c) => {
  // a ripe Spanish melon: yellow-green, a fine pale net all over (thin short strokes), a little greener towards the stem
  const g = c.createLinearGradient(0, 0, 0, 512); g.addColorStop(0, "#8ea232"); g.addColorStop(0.12, "#c8be3a"); g.addColorStop(0.5, "#d6c844"); g.addColorStop(0.88, "#c8b83a"); g.addColorStop(1, "#a8a032"); c.fillStyle = g; c.fillRect(0, 0, 1024, 512);
  for (let i = 0; i < 9000; i++) { c.fillStyle = `rgba(110,130,40,${0.04 + r() * 0.06})`; c.fillRect(r() * 1024, r() * 512, 3, 3); }
  c.strokeStyle = "rgba(242,236,196,.7)"; c.lineWidth = 1.6;
  for (let i = 0; i < 1500; i++) { const x = r() * 1024, y = 30 + r() * 452, a = r() * 6.28, l = 8 + r() * 10; c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); c.lineTo(x + Math.cos(a + 1.6) * l * 0.8, y + Math.sin(a + 1.6) * l * 0.8); c.stroke(); } });
let melonGeo: THREE.BufferGeometry | undefined;
/** one whole melon, its long axis along x, sitting on its lowest point at y = 0 */
export function melon(): THREE.Mesh {
  melonGeo ??= (() => { const gg = new THREE.SphereGeometry(MELON.r, 28, 18); gg.rotateZ(Math.PI / 2); gg.scale(MELON.long, 0.9, 0.9); gg.translate(0, MELON.r, 0); return gg; })();
  const m = new THREE.Mesh(melonGeo, new THREE.MeshStandardMaterial({ map: rind(), roughness: 0.42 })); m.castShadow = true; m.receiveShadow = true;
  // the stem: a short dry brown stalk at one end, so it reads as a melon and not a ball or a lemon
  const st = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.018, 0.06, 6), new THREE.MeshStandardMaterial({ color: "#6a4a24", roughness: 0.9 })); st.rotation.z = Math.PI / 2 - 0.3; st.position.set(MELON.r * MELON.long + 0.02, MELON.r + 0.01, 0); m.add(st);
  return m;
}
let cutT: THREE.CanvasTexture | undefined;
/** the cut face of a melon: a green rind ring, a pale green band, salmon-orange flesh, the seed hollow full of pale seeds */
function cutFace() { if (cutT) return cutT; const cv = document.createElement("canvas"); cv.width = cv.height = 256; const c = cv.getContext("2d")!;
  const R = 128; c.fillStyle = "#5f7d2a"; c.beginPath(); c.arc(R, R, R, 0, 7); c.fill();
  c.fillStyle = "#c9d98c"; c.beginPath(); c.arc(R, R, R * 0.9, 0, 7); c.fill();
  const gr = c.createRadialGradient(R, R, R * 0.3, R, R, R * 0.84); gr.addColorStop(0, "#f08a3e"); gr.addColorStop(1, "#f6a65a"); c.fillStyle = gr; c.beginPath(); c.arc(R, R, R * 0.84, 0, 7); c.fill();
  c.fillStyle = "#c8682a"; c.beginPath(); c.ellipse(R, R, R * 0.36, R * 0.3, 0, 0, 7); c.fill();
  const rs = (() => { let x = 77; return () => ((x = (x * 16807) % 2147483647) / 2147483647); })();
  for (let i = 0; i < 26; i++) { const a = rs() * 6.28, d = Math.sqrt(rs()) * R * 0.27; c.save(); c.translate(R + Math.cos(a) * d, R + Math.sin(a) * d * 0.8); c.rotate(a);
    c.fillStyle = "#f7ecc8"; c.beginPath(); c.ellipse(0, 0, 9, 4.5, 0, 0, 7); c.fill(); c.strokeStyle = "#8a5a2a"; c.lineWidth = 1.5; c.stroke(); c.restore(); }
  cutT = new THREE.CanvasTexture(cv); cutT.colorSpace = THREE.SRGBColorSpace; return cutT; }
/** half a melon, cut face up */
export function melonHalf(): THREE.Group {
  const g = new THREE.Group(), sh = new THREE.Mesh(new THREE.SphereGeometry(MELON.r, 24, 12, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), new THREE.MeshStandardMaterial({ map: rind(), roughness: 0.6, side: THREE.DoubleSide }));
  sh.scale.set(MELON.long, 1, 1); sh.position.y = MELON.r; sh.castShadow = true; g.add(sh);
  const face = new THREE.Mesh(new THREE.CircleGeometry(MELON.r * 0.98, 32), new THREE.MeshStandardMaterial({ map: cutFace(), roughness: 0.45 })); face.rotation.x = -Math.PI / 2; face.scale.set(MELON.long, 1, 1); face.position.y = MELON.r + 0.002; g.add(face);
  // (the seeds and the hollow are painted in cutFace)
  return g;
}

// ---------------------------------------------------------------------------------------------- the baskets
/** an open cane basket on the back (or on the ground): a flared cylinder of cane, a rim, the melons heaped so they all show.
 *  Origin at its bottom centre; `set(n)` shows n of its five melons (5, then 4, then 3...). */
export function basket() {
  const g = new THREE.Group(), cane = new THREE.MeshStandardMaterial({ color: "#c8a86a", roughness: 0.85 });
  const canes = canvasTex(256, 128, (c) => { c.fillStyle = "#8a6a3a"; c.fillRect(0, 0, 256, 128);
    for (let y = 0; y < 128; y += 6) for (let x = 0; x < 256; x += 12) { const k = (x / 12 + y / 6) % 2; c.fillStyle = k ? "#b48c52" : "#c8a466"; c.fillRect(x + 0.5, y + 0.5, 11, 5); c.fillStyle = "rgba(255,240,200,.25)"; c.fillRect(x + 1, y + 1, 10, 1.5); }
    for (let x = 0; x < 256; x += 24) { c.fillStyle = "#6a4a26"; c.fillRect(x, 0, 2.5, 128); } });
  canes.wrapS = canes.wrapT = THREE.RepeatWrapping; canes.repeat.set(5, 2); cane.map = canes;
  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.33, 0.24, 0.36, 24, 1, true), cane); body.material.side = THREE.DoubleSide; body.position.y = 0.18; body.castShadow = body.receiveShadow = true; g.add(body);
  const bottom = new THREE.Mesh(new THREE.CircleGeometry(0.24, 20), cane); bottom.rotation.x = -Math.PI / 2; bottom.position.y = 0.01; g.add(bottom);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.325, 0.03, 8, 30), cane); rim.rotation.x = Math.PI / 2; rim.position.y = 0.355; g.add(rim);
  // five melons: three across the top of the basket, two on them, all above the rim
  const spots: [number, number, number, number][] = [[-0.17, 0.2, 0.04, 0.3], [0.17, 0.2, 0.03, -0.2], [0.0, 0.22, -0.14, 1.4], [-0.08, 0.44, 0.02, 0.1], [0.11, 0.46, -0.05, -0.4]];
  const ms = spots.map(([x, y, z, ry]) => { const m = melon(); m.position.set(x, y, z); m.rotation.set(0.15, ry, 0.08); g.add(m); return m; });
  inkOutline(g, { width: 0.008, min: 1.0, max: 3 });
  /** n melons in the basket (the top ones go first) */
  const set = (n: number) => ms.forEach((m, i) => { m.visible = i < n; });
  return { g, melons: ms, set };
}

// ---------------------------------------------------------------------------------------------- the letter
export const LETTER = { w: 0.32, h: 0.22, t: 0.012, open: 0.44 };
let paperTex: THREE.Texture | undefined;
const paper = () => paperTex ??= canvasTex(256, 176, (c) => { c.fillStyle = "#efe4c6"; c.fillRect(0, 0, 256, 176); for (let i = 0; i < 900; i++) { c.fillStyle = `rgba(150,120,70,${0.03 + r() * 0.05})`; c.fillRect(r() * 256, r() * 176, 2, 2); }
  // the folded packet: a flap folded down from the top edge to the middle (a triangle with a shadow line), side folds
  c.fillStyle = "#e4d6b2"; c.beginPath(); c.moveTo(0, 0); c.lineTo(256, 0); c.lineTo(128, 96); c.closePath(); c.fill();
  c.strokeStyle = "rgba(110,84,44,.75)"; c.lineWidth = 3; c.beginPath(); c.moveTo(0, 2); c.lineTo(128, 96); c.lineTo(256, 2); c.stroke();
  c.strokeStyle = "rgba(140,110,60,.45)"; c.lineWidth = 2; c.beginPath(); c.moveTo(22, 0); c.lineTo(22, 176); c.moveTo(234, 0); c.lineTo(234, 176); c.stroke();
  c.fillStyle = "#3a2a1e"; c.font = "italic 15px serif"; c.save(); c.translate(70, 140); c.rotate(-0.03); c.fillText("Al señor", 0, 0); c.restore(); });
/** the open sheet: lines of brown handwriting (never readable words: squiggles), then the ten circles in two rows of five */
const writtenT = new Map<number, THREE.Texture>();
/** the sheet with its first n circles drawn (the same handwriting for every n) */
export const written = (n = 10) => { let t = writtenT.get(n); if (t) return t; let rs = 4242; const r = () => ((rs = (rs * 16807) % 2147483647) / 2147483647); t = canvasTex(512, 704, (c) => {
  c.fillStyle = "#f1e7cb"; c.fillRect(0, 0, 512, 704); for (let i = 0; i < 1600; i++) { c.fillStyle = `rgba(150,120,70,${0.03 + r() * 0.05})`; c.fillRect(r() * 512, r() * 704, 2, 2); }
  c.strokeStyle = "#4a321e"; c.lineWidth = 3; c.lineCap = "round";
  for (let ln = 0; ln < 9; ln++) { let x = 50 + (ln === 0 ? 60 : 0); const y = 70 + ln * 40, end = ln === 8 ? 260 : 450 - r() * 40; c.beginPath(); c.moveTo(x, y);
    while (x < end) { const w = 8 + r() * 10; c.bezierCurveTo(x + w * 0.3, y - 12 - r() * 8, x + w * 0.7, y + 6, x + w, y - 2 + r() * 4); x += w; if (r() < 0.12) { x += 10; c.moveTo(x, y); } } c.stroke(); }
  // the ten circles (the "marks"): two rows of five, each a little melon outline with a stem
  c.lineWidth = 5; for (let i = 0; i < n; i++) { const cx = 96 + (i % 5) * 80, cy = 500 + Math.floor(i / 5) * 92; c.beginPath(); c.ellipse(cx, cy, 30, 24, 0, 0, Math.PI * 2); c.stroke(); c.beginPath(); c.moveTo(cx, cy - 24); c.lineTo(cx + 6, cy - 34); c.stroke(); }
  c.lineWidth = 3; c.beginPath(); c.moveTo(300, 668); c.bezierCurveTo(330, 640, 360, 690, 400, 660); c.bezierCurveTo(420, 650, 440, 676, 460, 662); c.stroke(); }); writtenT.set(n, t); return t; };
/** the folded letter: a thin paper block with the fold line and the address, the red wax seal on top (its "eye") */
export function letter() {
  const g = new THREE.Group(), pm = new THREE.MeshStandardMaterial({ color: "#efe4c6", roughness: 0.9 }), top = new THREE.MeshStandardMaterial({ map: paper(), roughness: 0.9 });
  const b = new THREE.Mesh(new THREE.BoxGeometry(LETTER.w, LETTER.t, LETTER.h), [pm, pm, top, pm, pm, pm]); b.castShadow = true; b.receiveShadow = true; g.add(b);
  // the wax seal: an irregular matte blob of dark red wax with a stamped ring, where the flap's point meets the packet
  const sg = new THREE.SphereGeometry(0.04, 18, 10), sp = sg.attributes.position; for (let i = 0; i < sp.count; i++) { const x = sp.getX(i), z = sp.getZ(i), a = Math.atan2(z, x), k = 1 + 0.16 * Math.sin(a * 5 + 1) + 0.08 * Math.sin(a * 11); sp.setXYZ(i, x * k, Math.max(0, sp.getY(i)) * 0.3, z * k); } sg.computeVertexNormals();
  const wax = new THREE.MeshStandardMaterial({ color: "#9a1a1a", roughness: 0.7 }), seal = new THREE.Mesh(sg, wax); seal.position.set(0, LETTER.t / 2, 0.012); seal.castShadow = true; g.add(seal);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.022, 0.0035, 6, 20), new THREE.MeshStandardMaterial({ color: "#6e1010", roughness: 0.8 })); ring.rotation.x = Math.PI / 2; ring.position.set(0, LETTER.t / 2 + 0.011, 0.012); g.add(ring);
  inkOutline(g, { width: 0.004, min: 1.0, max: 2.5 });
  // the blindfold (row 19): a red cloth band round the letter, over the seal, with two loose ends; hidden by default
  const venda = new THREE.Group(), vm = new THREE.MeshStandardMaterial({ color: "#2e3454", roughness: 0.95 });
  const band = new THREE.Mesh(new THREE.BoxGeometry(LETTER.w + 0.024, LETTER.t + 0.03, 0.09), vm); band.position.set(0, 0.004, 0.014); venda.add(band);
  const knot = new THREE.Mesh(new THREE.SphereGeometry(0.022, 10, 8), vm); knot.scale.set(1, 0.7, 1.2); knot.position.set(LETTER.w / 2 + 0.016, 0.004, 0.012); venda.add(knot);
  for (const s of [-1, 1]) { const e = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.005, 0.026), vm); e.position.set(LETTER.w / 2 + 0.05, 0.004, 0.012 + 0.02 * s); e.rotation.y = 0.35 * s; venda.add(e); }
  inkOutline(venda, { width: 0.004, min: 1.0, max: 2.5 });
  venda.visible = false; g.add(venda);
  return { g, seal, venda };
}
/** the open letter: the written sheet, a little curled */
export function openLetter(n = 10) {
  const geo = new THREE.PlaneGeometry(LETTER.w, LETTER.open, 8, 12), p = geo.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, 0.012 * Math.sin((p.getY(i) / LETTER.open + 0.5) * Math.PI) + 0.006 * Math.cos(p.getX(i) * 12));
  geo.computeVertexNormals(); const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: written(n), roughness: 0.9, side: THREE.DoubleSide })); m.castShadow = true; return m;
}
/** a goose quill: a white feather vane and a thin shaft */
export function quill() {
  const g = new THREE.Group(), w = new THREE.MeshStandardMaterial({ color: "#f4f0e6", roughness: 0.8, side: THREE.DoubleSide });
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.003, 0.004, 0.3, 6), w); shaft.position.y = 0.15; g.add(shaft);
  const vs = new THREE.Shape(); vs.moveTo(0, 0.1); vs.quadraticCurveTo(0.05, 0.16, 0.035, 0.3); vs.quadraticCurveTo(0.0, 0.26, -0.03, 0.31); vs.quadraticCurveTo(-0.045, 0.18, 0, 0.1);
  for (const r of [0, Math.PI / 2]) { const vane = new THREE.Mesh(new THREE.ShapeGeometry(vs, 8), w); vane.rotation.y = r; g.add(vane); }
  const nib = new THREE.Mesh(new THREE.ConeGeometry(0.004, 0.025, 6), new THREE.MeshStandardMaterial({ color: "#2a1e14" })); nib.rotation.x = Math.PI; nib.position.y = 0.012; g.add(nib);
  inkOutline(g, { width: 0.003, min: 1.0, max: 2.0 });
  return g;
}

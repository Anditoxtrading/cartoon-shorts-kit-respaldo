// pajaro_pintado · THE BIRD: one fat little finch in one lathe (body and head in one outline), feathers painted on a canvas.
// `paint` 0..1 = how much of the breast is already covered in fresh paint (drippy edge). Other colours and sizes make pigeons and hens.
// Origin = between its feet; faces +z; height 1 (scale it). Eyes are white discs with a pupil that looks where `look` says.
import * as THREE from "three";
import { inkOutline } from "../../kit/ink";
import { rnd } from "./textures";

export type BirdOpts = { base?: string; dark?: string; breast?: string; beak?: string; paintCol?: string; paint?: number; look?: [number, number]; /** 0..1: both pupils turn in towards the beak */ cross?: number; lid?: number; seed?: number; noInk?: boolean; /** second paint colour on alternate strokes */ paintCol2?: string; /** texture size */ px?: number };
/** what can change every frame */
export type BirdState = { pos: [number, number, number]; h: number; turn?: number; /** rad, + = leans to its left */ roll?: number; /** rad, + = bows forward */ pitch?: number; /** lying on its back, head towards −x, belly up and a little to the camera */ lying?: number; /** height factor; the width compensates */ squash?: number; flap?: number; look?: [number, number]; cross?: number; lid?: number; eye?: number; pupil?: number; paint?: number; paintCol?: string; paintCol2?: string };
export type BirdRig = { g: THREE.Group; set: (s: BirdState) => void };
const PROFILE: [number, number][] = [[0.0, 0.1], [0.14, 0.11], [0.27, 0.17], [0.36, 0.28], [0.39, 0.4], [0.365, 0.52], [0.315, 0.62], [0.29, 0.7], [0.285, 0.78], [0.262, 0.87], [0.2, 0.945], [0.11, 0.988], [0.0, 1.0]];

type Feathers = { base: string; dark: string; breast: string; seed: number; px: number };
/** draws the whole coat on `c` (drawing units 1024) and the wet-paint glow on `e` */
const drawFeathers = (o: Feathers & { paint: number; paintCol: string; paintCol2?: string }, c: HTMLCanvasElement, e: HTMLCanvasElement) => {
  const W = 1024, H = 1024, g = c.getContext("2d")!, R = rnd(o.seed * 97 + 5), cx = W / 2; g.setTransform(c.width / W, 0, 0, c.height / H, 0, 0); g.globalAlpha = 1; g.lineCap = "butt";
  g.fillStyle = o.base; g.fillRect(0, 0, W, H);
  // darker cap and back
  const bk = g.createLinearGradient(0, 0, W, 0); bk.addColorStop(0, o.dark); bk.addColorStop(0.26, "rgba(0,0,0,0)"); bk.addColorStop(0.74, "rgba(0,0,0,0)"); bk.addColorStop(1, o.dark); g.fillStyle = bk; g.fillRect(0, 0, W, H);
  g.fillStyle = o.dark; g.beginPath(); g.moveTo(0, 0); g.lineTo(W, 0); g.lineTo(W, 330); g.quadraticCurveTo(cx + 250, 300, cx + 215, 120); g.quadraticCurveTo(cx, 62, cx - 215, 120); g.quadraticCurveTo(cx - 250, 300, 0, 330); g.fill();
  // pale breast with little V feathers
  g.fillStyle = o.breast; g.beginPath(); g.ellipse(cx, 680, 190, 300, 0, 0, 7); g.fill();
  g.strokeStyle = o.dark; g.lineWidth = 7; g.lineCap = "round"; g.globalAlpha = 0.6;
  for (let j = 0; j < 8; j++) for (let i = -3; i <= 3; i++) { const x = cx + i * 48 + (j % 2) * 24 + (R() - 0.5) * 8, y = 480 + j * 58; if (((x - cx) / 180) ** 2 + ((y - 680) / 270) ** 2 > 1) continue; g.beginPath(); g.moveTo(x - 10, y); g.lineTo(x, y + 13); g.lineTo(x + 10, y); g.stroke(); }
  g.globalAlpha = 1;
  const ge = e.getContext("2d")!; ge.setTransform(e.width / W, 0, 0, e.height / H, 0, 0); ge.fillStyle = "#000"; ge.fillRect(0, 0, W, H);   /* glow map: only the wet paint */
  if (o.paint > 0.01) { // fresh paint: broad brush strokes from the bird's right (image left), rounded ends, drips and wet highlights
    const x0 = cx - 330, x1 = cx - 250 + 520 * Math.min(1, o.paint), P = new THREE.Color(o.paintCol), deep = P.clone().lerp(new THREE.Color("#b86a00"), 0.55);
    const rows: [number, number, number][] = [[500, 8, 104], [588, 46, 112], [680, -6, 116], [772, 30, 110], [852, -44, 92]], drips: [number, number, number][] = [[x1 - 70, 930, 84], [x1 - 178, 920, 44], [x1 + 14, 800, 66]];
    const strokes = (q: CanvasRenderingContext2D, grow: number, col: string) => { q.strokeStyle = q.fillStyle = col; q.lineCap = "round"; q.lineJoin = "round";
      let ri = 0; for (const [y, dx, lw] of rows) { if (grow === 0 && o.paintCol2) q.strokeStyle = ri++ % 2 ? o.paintCol2 : col; q.lineWidth = lw + grow; q.beginPath(); q.moveTo(x0, y + 6); q.quadraticCurveTo((x0 + x1) / 2, y - 20, x1 + dx - lw / 2, y); q.stroke(); }
      for (const [x, y, l] of drips) { q.lineWidth = 30 + grow; q.beginPath(); q.moveTo(x, y - 60); q.lineTo(x, y + l); q.stroke(); q.beginPath(); q.ellipse(x, y + l, 20 + grow / 2, 26 + grow / 2, 0, 0, 7); q.fill(); } };
    strokes(g, 16, `#${deep.getHexString()}`); strokes(g, 0, `#${P.getHexString()}`); strokes(ge, 0, `#${P.getHexString()}`);
    g.strokeStyle = "rgba(230,140,0,0.4)"; g.lineWidth = 7; for (const [y, dx] of [[544, 10], [634, 4], [726, 2], [812, -20]]) { g.beginPath(); g.moveTo(x0 + 110, y + 4); g.quadraticCurveTo((x0 + x1) / 2, y - 14, x1 + dx - 74, y); g.stroke(); }
    g.strokeStyle = "rgba(255,255,244,0.95)"; g.lineWidth = 15; g.beginPath(); g.moveTo(x1 - 150, 476); g.quadraticCurveTo(x1 - 100, 468, x1 - 62, 474); g.stroke(); g.lineWidth = 11; g.beginPath(); g.moveTo(x1 - 120, 566); g.lineTo(x1 - 78, 564); g.stroke(); g.lineWidth = 8; g.beginPath(); g.moveTo(x1 - 76, 930); g.lineTo(x1 - 76, 985); g.stroke(); }
};

let GEO: THREE.BufferGeometry | null = null;
const bodyGeo = () => { if (GEO) return GEO; const curve = new THREE.SplineCurve(PROFILE.map(([r, y]) => new THREE.Vector2(r, y))), pts = curve.getPoints(48).map((p) => new THREE.Vector2(Math.max(0, p.x), p.y));
  const g = new THREE.LatheGeometry(pts, 48), p = g.attributes.position, uv = g.attributes.uv; g.rotateY(Math.PI);
  for (let i = 0; i < p.count; i++) uv.setY(i, (p.getY(i) - 0.1) / 0.9); g.computeVertexNormals(); GEO = g; return g; };
const flat = (color: string, rough = 0.7) => new THREE.MeshStandardMaterial({ color, roughness: rough });

export const birdRig = (o: BirdOpts = {}): BirdRig => {
  const base = o.base ?? "#a08d7c", dark = o.dark ?? "#75635a", g = new THREE.Group(), ink = flat("#321d26");
  const px = o.px ?? 1024, mk = (n: number) => { const c = document.createElement("canvas"); c.width = c.height = n; return c; }, cv = mk(px), ev = mk(px / 2), F: Feathers = { base, dark, breast: o.breast ?? "#ebe3d8", seed: o.seed ?? 1, px };
  const tex = { t: new THREE.CanvasTexture(cv), glow: new THREE.CanvasTexture(ev) }; tex.t.colorSpace = tex.glow.colorSpace = THREE.SRGBColorSpace; tex.t.anisotropy = 8; let key = "";
  const coat = (paint: number, c1: string, c2?: string) => { const p = Math.round(paint * 48) / 48, k = `${p}|${c1}|${c2}`; if (k === key) return; key = k; drawFeathers({ ...F, paint: p, paintCol: c1, paintCol2: c2 }, cv, ev); tex.t.needsUpdate = tex.glow.needsUpdate = true; };
  coat(o.paint ?? 0, o.paintCol ?? "#ffd21c", o.paintCol2);
  const wings: THREE.Group[] = [], eyes: THREE.Group[] = [], pupils: THREE.Mesh[] = [], lids: THREE.Mesh[] = [];
  const body = new THREE.Mesh(bodyGeo(), new THREE.MeshStandardMaterial({ map: tex.t, emissiveMap: tex.glow, emissive: new THREE.Color("#ffffff"), emissiveIntensity: 0.34, roughness: 0.5 })); g.add(body);
  // wings folded along the sides, with two painted bars
  for (const s of [-1, 1]) { const w = new THREE.Group(), a = new THREE.Mesh(new THREE.SphereGeometry(0.2, 20, 14), flat(dark)); a.scale.set(0.42, 1.12, 0.9); w.add(a);
    const b = new THREE.Mesh(new THREE.SphereGeometry(0.2, 20, 14), flat(o.breast ?? "#d8cfc4")); b.scale.set(0.4, 0.16, 0.8); b.position.set(s * 0.012, 0.03, 0.02); w.add(b);
    const pv = new THREE.Group(); pv.position.set(s * 0.33, 0.6, -0.07); w.position.set(s * 0.02, -0.17, 0); w.rotation.set(0.18, s * 0.12, s * 0.14); pv.name = s > 0 ? "wingL" : "wingR"; pv.add(w); pv.userData.s = s; wings.push(pv); g.add(pv); }
  const tail = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.05, 0.42), flat(dark)); tail.position.set(0, 0.2, -0.42); tail.rotation.x = 0.42; g.add(tail);
  // beak: a short fat cone
  const beak = new THREE.Mesh(new THREE.ConeGeometry(0.098, 0.25, 16), flat(o.beak ?? "#f08a34", 0.5)); beak.rotation.x = Math.PI / 2 + 0.12; beak.position.set(0, 0.745, 0.375); g.add(beak);
  // eyes: big white discs, black pupils, a half lid
  const [lx, ly] = o.look ?? [0, 0], white = new THREE.MeshBasicMaterial({ color: "#fffaf2" }), black = new THREE.MeshBasicMaterial({ color: "#1c1016" });
  for (const s of [-1, 1]) { const e = new THREE.Group(), rim = new THREE.Mesh(new THREE.CircleGeometry(0.083, 28), black), w = new THREE.Mesh(new THREE.CircleGeometry(0.068, 28), white), p = new THREE.Mesh(new THREE.CircleGeometry(0.033, 20), black);
    w.position.z = 0.004; p.position.set((lx - s * (o.cross ?? 0)) * 0.031, ly * 0.031, 0.008); p.userData.s = s; pupils.push(p); e.add(rim, w, p); { const l = new THREE.Mesh(new THREE.CircleGeometry(0.073, 28), new THREE.MeshBasicMaterial({ color: dark })); l.position.z = 0.012; e.add(l); lids.push(l); const cr = new THREE.Mesh(new THREE.RingGeometry(0.05, 0.064, 20, 1, Math.PI * 1.12, Math.PI * 0.76), black); cr.position.set(0, 0.03, 0.016); l.userData.crease = cr; e.add(cr); } eyes.push(e);
    e.position.set(s * 0.115, 0.835, 0.272); e.rotation.set(-0.16, s * 0.34, 0); e.traverse((q) => { q.userData.noInk = true; }); g.add(e); }
  for (const s of [-1, 1]) { const l = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.17, 8), ink); l.position.set(s * 0.1, 0.085, 0.03); g.add(l);
    for (const a of [-0.5, 0, 0.5]) { const t = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.11, 6), ink); t.rotation.set(Math.PI / 2, 0, 0); t.position.set(s * 0.1 + Math.sin(a) * 0.05, 0.015, 0.03 + Math.cos(a) * 0.05); t.rotation.z = -a; g.add(t); } }
  g.traverse((q) => { const m = q as THREE.Mesh; if (m.isMesh && !q.userData.noInk) { m.castShadow = true; m.receiveShadow = true; } });
  if (!o.noInk) inkOutline(g, { width: 0.012, min: 1.6, max: 5 });
  const set = (s: BirdState) => { const q = s.squash ?? 1, w = 1 / Math.sqrt(q); g.position.set(...s.pos); g.scale.set(s.h * w, s.h * q, s.h * w);
    if (s.lying) { const k = s.lying, up = new THREE.Vector3(-1, 0.1, 0).normalize(), fr = new THREE.Vector3(0, 0.8, 0.6), x = new THREE.Vector3().crossVectors(up, fr).normalize(); fr.crossVectors(x, up); const lie = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, up, fr));
      g.quaternion.setFromEuler(new THREE.Euler(0, s.turn ?? 0, 0)).slerp(lie, k); g.position.x += 0.45 * s.h * k; g.position.y += 0.36 * s.h * k; }
    else g.rotation.set(s.pitch ?? 0, s.turn ?? 0, -(s.roll ?? 0), "YXZ");
    wings.forEach((p) => { p.rotation.z = p.userData.s * (s.flap ?? 0); });
    const [a, b] = s.look ?? [0, 0]; pupils.forEach((p) => { p.position.set((a - p.userData.s * (s.cross ?? 0)) * 0.031, b * 0.031, 0.008); p.scale.setScalar(s.pupil ?? 1); }); eyes.forEach((e) => e.scale.setScalar(s.eye ?? 1));
    const l = s.lid ?? 0; lids.forEach((m) => { m.visible = l > 0.02; m.scale.y = Math.max(0.02, l); m.position.y = 0.071 * (1 - l); (m.userData.crease as THREE.Mesh).visible = l > 0.9; });
    coat(s.paint ?? o.paint ?? 0, s.paintCol ?? o.paintCol ?? "#ffd21c", s.paintCol2 ?? o.paintCol2); };
  set({ pos: [0, 0, 0], h: 1, look: o.look, cross: o.cross, lid: o.lid });
  return { g, set }; };
/** a still bird (set dressing) */
export const bird = (o: BirdOpts = {}) => birdRig({ px: 512, ...o }).g;

/** radius of the body at height y (bird units): where a brush touches the feathers */
export const bodyRadius = (y: number) => { for (let i = 1; i < PROFILE.length; i++) if (y <= PROFILE[i][1]) { const [r0, y0] = PROFILE[i - 1], [r1, y1] = PROFILE[i]; return r0 + (r1 - r0) * ((y - y0) / (y1 - y0)); } return 0; };

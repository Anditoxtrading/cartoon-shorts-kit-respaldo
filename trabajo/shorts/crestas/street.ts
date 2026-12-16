// Crestas · THE PARIS STREET (c. 1850), built in code. Metres. x = across (− left), y = up, z = towards the camera; the street runs to −z.
// Left façades at x = −SIDE, right façades at x = +SIDE, the twin-tower church closes the far end.
import * as THREE from "three";
import { Builder } from "../../kit/builder";
import { roundedBox } from "../../kit/materials";
import { paintedWood, paintedMetal, flatPaint } from "../../kit/painted_wood";
import { SIDE } from "./layout";

const rnd = (s: number) => () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
const canvas = (w: number, h: number) => { const c = document.createElement("canvas"); c.width = w; c.height = h; return [c, c.getContext("2d")!] as const; };
const tex = (c: HTMLCanvasElement) => { const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; t.colorSpace = THREE.SRGBColorSpace; return t; };
const shade = (c: string, k: number, dh = 0) => { const q = new THREE.Color(c), h = { h: 0, s: 0, l: 0 }; q.getHSL(h); return `#${q.setHSL((h.h + dh + 1) % 1, h.s, Math.min(0.95, h.l * k)).getHexString()}`; };

/** material with a canvas texture projected on the three axes (metres = side of one repeat) */
export const boxMapped = (map: THREE.Texture, metres: number, o: { rough?: number; bump?: THREE.Texture; bumpScale?: number } = {}) => {
  const m = new THREE.MeshStandardMaterial({ map, roughness: o.rough ?? 0.9, ...(o.bump ? { bumpMap: o.bump, bumpScale: o.bumpScale ?? 1 } : {}) }), U = { uScale: { value: 1 / metres } };
  m.onBeforeCompile = (sh) => { Object.assign(sh.uniforms, U);
    sh.vertexShader = "uniform float uScale;\n" + sh.vertexShader.replace("#include <uv_vertex>", `#include <uv_vertex>
      { vec3 an = abs(normal); vec2 q = (an.x > an.y && an.x > an.z ? position.zy : (an.y > an.z ? position.xz : position.xy)) * uScale; vMapUv = q; ${o.bump ? "vBumpMapUv = q;" : ""} }`); };
  m.customProgramCacheKey = () => "crestasbox" + (o.bump ? "b" : "");
  return m;
};

// ---------- painted textures ----------
/** cobbles: rows of rounded stones, each its own tone, a light top-left edge and a dark joint */
const cobbles = () => {
  const W = 1024, [c, g] = canvas(W, W), [b, gb] = canvas(W, W), R = rnd(4211), rows = 14, h = W / rows;
  g.fillStyle = "#5b5a62"; g.fillRect(0, 0, W, W); gb.fillStyle = "#000"; gb.fillRect(0, 0, W, W);
  for (let i = 0; i < rows; i++) { const n = 9, w = W / n, off = (i % 2) * w * 0.5 + (R() - 0.5) * 12;
    for (let j = 0; j < n; j++) { const base = ["#c9bda8", "#aab0b8", "#d6c8ac", "#9fabb8", "#c4b296", "#dccfb4"][Math.floor(R() * 6)], k = 0.92 + 0.14 * R(), x = j * w + off + 5, y = i * h + 5, ww = w - 10 - 5 * R(), hh = h - 10 - 3 * R();
      for (const dx of [-W, 0, W]) { const rr = 20;
        g.fillStyle = shade(base, k); g.beginPath(); g.roundRect(x + dx, y, ww, hh, rr); g.fill(); gb.fillStyle = "#fff"; gb.beginPath(); gb.roundRect(x + dx + 3, y + 3, ww - 6, hh - 6, rr); gb.fill();
        g.save(); g.beginPath(); g.roundRect(x + dx, y, ww, hh, rr); g.clip();
        g.fillStyle = "rgba(255,246,228,0.32)"; g.beginPath(); g.ellipse(x + dx + ww * 0.42, y + hh * 0.2, ww * 0.42, hh * 0.16, 0, 0, 7); g.fill();
        g.fillStyle = "rgba(58,44,78,0.24)"; g.fillRect(x + dx, y + hh * 0.8, ww, hh * 0.2);
        g.restore(); } } }
  const [b2, g2] = canvas(W, W); g2.filter = "blur(4px)"; g2.drawImage(b, 0, 0);
  const bump = new THREE.CanvasTexture(b2); bump.wrapS = bump.wrapT = THREE.RepeatWrapping; return { map: tex(c), bump };
};
/** façade plaster: clean colour, very soft brush patches and the odd patch of bare brick */
const plasterCache = new Map<string, THREE.Material>();
export const plaster = (base: string, seed = 1) => {
  const key = base + seed; const hit = plasterCache.get(key); if (hit) return hit;
  const W = 1024, [c, g] = canvas(W, W), R = rnd(seed * 7717 + 13); g.fillStyle = base; g.fillRect(0, 0, W, W);
  for (let i = 0; i < 26; i++) { const x = R() * W, y = R() * W, r = 60 + 150 * R(); g.fillStyle = R() < 0.5 ? "rgba(255,250,236,0.09)" : "rgba(110,84,120,0.07)"; for (const dx of [0, -W, W]) for (const dy of [0, -W, W]) { g.beginPath(); g.ellipse(x + dx, y + dy, r, r * 0.55, R() * 0.4, 0, 7); g.fill(); } }
  for (let i = 0; i < 4; i++) { const x = 60 + R() * (W - 300), y = 60 + R() * (W - 200), nx = 3 + Math.floor(R() * 2), ny = 3;
    for (let r = 0; r < ny; r++) for (let q = 0; q < nx - (r % 2); q++) { if (R() < 0.15) continue; g.fillStyle = shade("#c9694a", 0.9 + 0.25 * R()); g.beginPath(); g.roundRect(x + q * 54 + (r % 2) * 27, y + r * 26, 48, 21, 4); g.fill(); g.strokeStyle = "rgba(92,44,44,0.55)"; g.lineWidth = 3; g.stroke(); } }
  for (let i = 0; i < 5; i++) { g.strokeStyle = "rgba(96,72,90,0.35)"; g.lineWidth = 3; g.beginPath(); let x = R() * W, y = R() * W; g.moveTo(x, y); for (let k = 0; k < 5; k++) { x += (R() - 0.5) * 50; y += 18 + 26 * R(); g.lineTo(x, y); } g.stroke(); }
  const m = boxMapped(tex(c), 4.2); plasterCache.set(key, m); return m;
};
const dressedStone = () => { const W = 512, [c, g] = canvas(W, W), R = rnd(99), n = 4, h = W / n; g.fillStyle = "#8f8390"; g.fillRect(0, 0, W, W);
  for (let i = 0; i < n; i++) for (let j = -1; j < 3; j++) { const w = W / 2, x = j * w + (i % 2) * w * 0.5; g.fillStyle = shade("#e6dac2", 0.95 + 0.08 * R()); g.beginPath(); g.roundRect(x + 4, i * h + 4, w - 8, h - 8, 8); g.fill(); g.fillStyle = "rgba(255,252,240,0.5)"; g.fillRect(x + 10, i * h + 9, w - 24, 7); g.fillStyle = "rgba(90,72,104,0.16)"; g.fillRect(x + 8, i * h + h - 18, w - 16, 10); }
  return boxMapped(tex(c), 1.5); };

const M = { glassDay: new THREE.MeshStandardMaterial({ color: "#5f93bd", roughness: 0.22, metalness: 0.15 }), white: flatPaint("#f6efe0"), iron: paintedMetal("#2f3542", { rough: 0.5 }), zinc: paintedMetal("#6c86a6", { rough: 0.55 }), zincLight: paintedMetal("#8ba4c0", { rough: 0.5 }),
  pot: flatPaint("#d2683c"), leaf: flatPaint("#4e9a4a"), leaf2: flatPaint("#6db75a"), dark: flatPaint("#3a2a30"), curtain: flatPaint("#fbe9d0"), gold: paintedMetal("#e6b23a", { rough: 0.35, metal: 0.35 }) };
const flower = ["#ee4f5e", "#ffd14a", "#f48fb1", "#ffffff"].map((c) => flatPaint(c));

/** glass pane texture: sky reflection strokes, a curtain at each side */
const paneMat = (() => { let m: THREE.Material | null = null; return () => { if (m) return m; const [c, g] = canvas(256, 384), gr = g.createLinearGradient(0, 0, 0, 384); gr.addColorStop(0, "#86b9de"); gr.addColorStop(1, "#3f6c98"); g.fillStyle = gr; g.fillRect(0, 0, 256, 384);
  g.fillStyle = "#fff0d8"; for (const s of [0, 1]) { g.beginPath(); g.moveTo(s * 256, 0); g.lineTo(s * 256 + (s ? -86 : 86), 0); g.quadraticCurveTo(s * 256 + (s ? -58 : 58), 190, s * 256 + (s ? -22 : 22), 300); g.lineTo(s * 256, 300); g.closePath(); g.fill(); g.strokeStyle = "rgba(150,110,96,0.5)"; g.lineWidth = 4; for (const k of [0.35, 0.7]) { g.beginPath(); g.moveTo(s * 256 + (s ? -86 : 86) * k, 0); g.quadraticCurveTo(s * 256 + (s ? -58 : 58) * k, 150, s * 256 + (s ? -22 : 22) * k, 290); g.stroke(); } }
  g.fillStyle = "rgba(255,255,255,0.5)"; g.save(); g.translate(120, 210); g.rotate(-0.5); g.fillRect(-70, -8, 150, 15); g.fillRect(-50, 16, 100, 8); g.restore();
  m = new THREE.MeshStandardMaterial({ map: tex(c), roughness: 0.35 }); return m; }; })();

type Style = { w: number; floors: number; wall: string; shutter: string; seed: number; balcony?: number; roof?: "mansard" | "gable" };
/** one tall window with its frame, shutters, sill and (sometimes) a flower box. Origin = bottom centre on the wall, facing +z */
const windowAt = (A: Builder, x: number, y: number, w: number, h: number, sh: THREE.Material, o: { box?: boolean; seed: number; balcony?: boolean }) => A.at([x, y, 0], [0, 0, 0], 1, () => {
  const R = rnd(o.seed * 131 + 7);
  A.box(w + 0.2, h + 0.2, 0.1, M.white, 0, h / 2, 0.03, 0.02); A.put(new THREE.PlaneGeometry(w, h), paneMat(), [0, h / 2, 0.084]);
  A.box(0.045, h, 0.04, M.white, 0, h / 2, 0.1, 0); for (const f of [0.33, 0.66]) A.box(w, 0.035, 0.035, M.white, 0, h * f, 0.1, 0);
  A.box(w + 0.42, 0.09, 0.24, M.white, 0, -0.06, 0.1, 0.02); A.box(w + 0.36, 0.1, 0.18, M.white, 0, h + 0.16, 0.08, 0.02);
  for (const s of [-1, 1]) { const ang = s * (0.12 + 0.35 * R()), ww = w * 0.5; A.at([s * (w / 2 + 0.1), 0, 0.1], [0, -ang, 0], 1, () => { A.box(ww, h + 0.06, 0.045, sh, (s * ww) / 2, h / 2, 0, 0.012); for (let k = 0; k < 9; k++) A.box(ww * 0.74, 0.035, 0.03, sh, (s * ww) / 2, h * (0.1 + 0.1 * k), 0.028, 0); }); }
  if (o.balcony) { A.box(w + 0.7, 0.08, 0.5, M.white, 0, -0.12, 0.26, 0.02); for (let k = 0; k <= 10; k++) A.cyl(0.013, 0.72, M.iron, -(w + 0.6) / 2 + ((w + 0.6) * k) / 10, 0.28, 0.48, [0, 0, 0], 6); A.box(w + 0.68, 0.045, 0.05, M.iron, 0, 0.65, 0.48, 0.01); for (let k = 0; k < 5; k++) A.put(new THREE.TorusGeometry(0.085, 0.012, 6, 16), M.iron, [-(w + 0.3) / 2 + ((w + 0.3) * (k + 0.5)) / 5, 0.3, 0.49]); }
  if (o.box) { const z = o.balcony ? 0.6 : 0.24, yy = o.balcony ? 0.5 : 0.06; A.box(w * 0.95, 0.18, 0.2, M.pot, 0, yy, z, 0.02); for (let k = 0; k < 11; k++) { const xx = -w * 0.43 + (w * 0.86 * k) / 10; A.ball(0.09 + 0.04 * R(), R() < 0.5 ? M.leaf : M.leaf2, xx, yy + 0.14 + 0.06 * R(), z + 0.03 * R()); if (k % 2 === 0) A.ball(0.055, flower[Math.floor(R() * 4)], xx + 0.03, yy + 0.23 + 0.06 * R(), z + 0.08); } }
});
/** the upper building: walls, string courses, windows, cornice, roof with dormers and chimneys. Local frame: x along the façade 0..w, +z = out to the street */
const building = (A: Builder, s: Style, shopH: number) => {
  const wall = plaster(s.wall, s.seed), sh = flatPaint(s.shutter), fh = 2.75, H = shopH + s.floors * fh, R = rnd(s.seed * 977), D = 5, st = STONE();
  A.box(s.w - 0.02, H - shopH, D, wall, s.w / 2, shopH + (H - shopH) / 2, -D / 2, 0);
  for (const x of [0.16, s.w - 0.16]) for (let k = 0; k < Math.floor((H - shopH) / 0.5); k++) A.box(k % 2 ? 0.34 : 0.26, 0.44, 0.1, st, x, shopH + 0.28 + k * 0.5, 0.02, 0.02);
  const n = Math.max(2, Math.round(s.w / 1.75)), pitch = (s.w - 0.5) / n;
  for (let f = 0; f < s.floors; f++) { const y0 = shopH + f * fh; A.box(s.w + 0.06, 0.16, 0.24, st, s.w / 2, y0 + 0.02, 0.06, 0.02);
    for (let i = 0; i < n; i++) windowAt(A, 0.25 + pitch * (i + 0.5), y0 + (f === 0 ? 0.42 : 0.7), 0.78, f === 0 ? 1.85 : 1.55, sh, { seed: s.seed * 100 + f * 10 + i, box: R() < 0.55, balcony: f === (s.balcony ?? 0) }); }
  A.box(s.w + 0.22, 0.26, 0.5, st, s.w / 2, H + 0.02, 0.1, 0.03); for (let k = 0; k < s.w * 3; k++) A.box(0.12, 0.14, 0.24, st, 0.15 + k / 3, H - 0.18, 0.14, 0.01);
  { const top = 2.1 * Math.cos(0.32), back = 2.1 * Math.sin(0.32), p = new THREE.Shape(); p.moveTo(0.06, 0); p.lineTo(back + 0.06, top + 0.1); p.lineTo(D - 0.1, top + 0.1); p.lineTo(D - 0.1, 0); p.closePath(); A.put(new THREE.ExtrudeGeometry(p, { depth: s.w - 0.04, bevelEnabled: false }).rotateY(Math.PI / 2), M.zinc, [0.02, H + 0.1, 0]); }
  // mansard roof: a steep zinc slope with ribs, dormers with round heads, chimney stacks with clay pots
  const rh = 2.1, tilt = 0.32; A.at([s.w / 2, H + 0.12, 0.02], [-tilt, 0, 0], 1, () => { A.box(s.w + 0.04, rh, 0.14, M.zinc, 0, rh / 2, -0.05, 0.02); for (let k = 0; k <= Math.round(s.w / 0.62); k++) A.box(0.06, rh, 0.07, M.zincLight, -s.w / 2 + 0.05 + k * ((s.w - 0.1) / Math.round(s.w / 0.62)), rh / 2, 0.05, 0.01); });
  A.box(s.w, 0.16, D - 0.8, M.zinc, s.w / 2, H + rh * Math.cos(tilt) + 0.12, -0.7 - (D - 0.8) / 2, 0.02);
  for (let i = 0; i < n; i++) { if (i % 2 === 1 && n > 2) continue; const x = 0.25 + pitch * (i + 0.5); A.box(1.0, 1.35, 1.1, M.white, x, H + 0.78, -0.42, 0.03); A.put(new THREE.PlaneGeometry(0.62, 0.95), paneMat(), [x, H + 0.76, 0.136]); A.box(0.04, 0.95, 0.03, M.white, x, H + 0.76, 0.145, 0); A.cyl(0.5, 1.1, M.white, x, H + 1.455, -0.42, [Math.PI / 2, 0, 0], 24); A.put(new THREE.CylinderGeometry(0.56, 0.56, 1.1, 20, 1, false, Math.PI / 2, Math.PI).rotateX(Math.PI / 2), M.zincLight, [x, H + 1.455, -0.5]); }
  for (const x of [s.w * 0.2, s.w * 0.78]) { const cw = 0.9; A.box(cw, 1.6, 0.6, plaster("#c9785a", 5), x, H + rh + 0.65, -1.7, 0.02); A.box(cw + 0.12, 0.12, 0.72, st, x, H + rh + 1.45, -1.7, 0.02); for (const k of [-0.27, 0, 0.27]) A.cyl(0.11, 0.42, M.pot, x + k, H + rh + 1.7, -1.7, [0, 0, 0], 10, 0.085); }
};
let _st: THREE.Material | null = null; const STONE = () => (_st ??= dressedStone());

/** sign board with bold lettering (emissive, so the light does not wash it out) */
export const signMat = (text: string, bg: string, fg: string, o: { w?: number; h?: number; deco?: boolean } = {}) => {
  const W = o.w ?? 1024, H = o.h ?? 192, [c, g] = canvas(W, H); g.fillStyle = bg; g.fillRect(0, 0, W, H); g.strokeStyle = fg; g.lineWidth = H * 0.035; if (o.deco !== false) { g.beginPath(); g.roundRect(H * 0.08, H * 0.08, W - H * 0.16, H * 0.84, H * 0.12); g.stroke(); }
  let fs = H * 0.66; g.textAlign = "center"; g.textBaseline = "middle"; do { g.font = `900 ${fs}px Georgia, 'Times New Roman', serif`; fs *= 0.95; } while (g.measureText(text).width > W * 0.88);
  g.fillStyle = "rgba(0,0,0,0.35)"; g.fillText(text, W / 2 + H * 0.025, H * 0.54 + H * 0.025); g.fillStyle = fg; g.fillText(text, W / 2, H * 0.54);
  const t = tex(c); return new THREE.MeshStandardMaterial({ map: t, emissive: new THREE.Color("#ffffff"), emissiveMap: t, emissiveIntensity: 0.28, roughness: 0.7 });
};
/** striped awning with a scalloped valance; origin = top back edge centre, falls towards +z */
const awning = (w: number, a: string, b: string, d = 1.15, drop = 0.5) => {
  const n = Math.round(w / 0.28) | 1, pa: number[] = [], na: number[][] = [[], []], g = new THREE.Group(); void pa;
  for (let i = 0; i < n; i++) { const x0 = -w / 2 + (w * i) / n, x1 = -w / 2 + (w * (i + 1)) / n, k = i % 2, q = na[k], S = 8;
    for (let s = 0; s < S; s++) { const f = (t: number): [number, number] => [-drop * t - 0.07 * Math.sin(Math.PI * t), d * t], [y0, z0] = f(s / S), [y1, z1] = f((s + 1) / S); q.push(x0, y0, z0, x0, y1, z1, x1, y0, z0, x1, y0, z0, x0, y1, z1, x1, y1, z1); }
    const C = 10, yb = -drop, cx = (x0 + x1) / 2, r = (x1 - x0) / 2; q.push(x0, yb, d, x0, yb - 0.12, d, x1, yb, d, x1, yb, d, x0, yb - 0.12, d, x1, yb - 0.12, d);
    for (let s = 0; s < C; s++) { const a0 = Math.PI + (Math.PI * s) / C, a1 = Math.PI + (Math.PI * (s + 1)) / C; q.push(cx, yb - 0.12, d, cx + r * Math.cos(a0), yb - 0.12 + r * 0.8 * Math.sin(a0), d, cx + r * Math.cos(a1), yb - 0.12 + r * 0.8 * Math.sin(a1), d); } }
  [a, b].forEach((c, k) => { const ge = new THREE.BufferGeometry(); ge.setAttribute("position", new THREE.Float32BufferAttribute(na[k], 3)); ge.computeVertexNormals(); const m = new THREE.Mesh(ge, new THREE.MeshStandardMaterial({ color: c, roughness: 0.85, side: THREE.DoubleSide })); m.castShadow = m.receiveShadow = true; g.add(m); });
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, w, 8).rotateZ(Math.PI / 2), M.iron); pole.position.set(0, -drop, d - 0.01); g.add(pole);
  return g;
};
/** a shop front: painted wood piers, a big window with goods behind, a door, a sign and an awning */
type Shop = { w: number; color: string; sign: string; bg: string; fg: string; goods: (A: Builder, x0: number, x1: number, y: number, z: number) => void; awn?: [string, string]; door?: "l" | "r" };
const SHOP_H = 3.3;
const shopFront = (A: Builder, g: THREE.Group, s: Shop) => {
  const wood = paintedWood({ base: s.color, width: 0.3, len: 0, metres: 1.2, grain: 0.5, edge: 0.12, vertical: true, nails: false }), dk = flatPaint(shade(s.color, 0.72)), inside = flatPaint("#f3d9a8");
  const dw = 1.05, dx = s.door === "r" ? s.w - 0.35 - dw / 2 : 0.35 + dw / 2, x0 = s.door === "r" ? 0.3 : 0.5 + dw, x1 = s.door === "r" ? s.w - 0.5 - dw : s.w - 0.3;
  A.box(s.w, SHOP_H, 4, flatPaint(shade(s.color, 0.55)), s.w / 2, SHOP_H / 2, -2.75, 0);                                   // back volume
  A.box(s.w, 0.6, 0.8, wood, s.w / 2, SHOP_H - 0.3, -0.37, 0.02); A.box(s.w + 0.1, 0.12, 0.2, dk, s.w / 2, SHOP_H - 0.02, 0.1, 0.02);
  for (const x of [0.12, s.w - 0.12, s.door === "r" ? x1 + 0.1 : x0 - 0.1]) { A.box(0.24, SHOP_H - 0.6, 0.8, wood, x, (SHOP_H - 0.6) / 2, -0.36, 0.02); A.box(0.13, SHOP_H - 1.3, 0.05, dk, x, SHOP_H / 2 - 0.1, 0.05, 0.02); }
  A.box(x1 - x0, 0.72, 0.6, wood, (x0 + x1) / 2, 0.36, -0.3, 0.02); for (let k = 0; k < 3; k++) A.box((x1 - x0) / 3 - 0.14, 0.44, 0.05, dk, x0 + ((x1 - x0) * (k + 0.5)) / 3, 0.38, 0.015, 0.02);
  A.box(x1 - x0, 2.0, 0.04, inside, (x0 + x1) / 2, 1.7, -0.72, 0); s.goods(A, x0, x1, 0.74, -0.32);
  for (const k of [0, 0.5, 1]) A.box(0.06, 2.0, 0.07, wood, x0 + (x1 - x0) * k, 1.7, -0.02, 0.01); A.box(x1 - x0, 0.06, 0.07, wood, (x0 + x1) / 2, 2.2, -0.02, 0.01);
  A.box(dw, SHOP_H - 0.62, 0.08, wood, dx, (SHOP_H - 0.62) / 2, -0.2, 0.02); A.put(new THREE.PlaneGeometry(dw * 0.62, 1.1), paneMat(), [dx, 1.75, -0.155]); A.box(dw * 0.62, 0.6, 0.04, dk, dx, 0.6, -0.15, 0.02); A.ball(0.045, M.gold, dx + (s.door === "r" ? -1 : 1) * dw * 0.4, 1.1, -0.12);
  A.box(dw + 0.1, 0.12, 0.4, STONE(), dx, 0.06, 0.05, 0.02);
  const sg = new THREE.Mesh(roundedBox(s.w - 0.5, 0.5, 0.08, 0.02), signMat(s.sign, s.bg, s.fg, { w: Math.round(((s.w - 0.5) / 0.5) * 192) })); sg.position.set(s.w / 2, SHOP_H - 0.32, 0.08); sg.castShadow = true; g.add(sg);
  if (s.awn) { const a = awning(x1 - x0 + 0.4, ...s.awn); a.position.set((x0 + x1) / 2, SHOP_H - 0.62, 0.06); g.add(a); }
};
// ---------- goods ----------
const meat = flatPaint("#c8453c"), fat = flatPaint("#f6d9c4"), ham = flatPaint("#d9705a"), cream = flatPaint("#fff3dc"), pink = flatPaint("#f7a6b8"), choc = flatPaint("#7a4630"), bread = flatPaint("#dc9a4a"), plate = flatPaint("#eef2f6");
const butcherGoods: Shop["goods"] = (A, x0, x1, y, z) => { const n = 6; A.cyl(0.02, x1 - x0, M.iron, (x0 + x1) / 2, 2.55, z, [0, 0, Math.PI / 2], 8);
  for (let i = 0; i < n; i++) { const x = x0 + ((x1 - x0) * (i + 0.5)) / n; if (i % 2 === 0) { A.ball(0.17, ham, x, 2.0, z, [1, 1.55, 0.7]); A.cyl(0.05, 0.22, fat, x, 2.34, z, [0, 0, 0], 8); A.ball(0.1, fat, x, 1.84, z + 0.05, [1.1, 0.8, 0.8]); } else for (let k = 0; k < 4; k++) A.ball(0.075, meat, x + 0.05 * Math.sin(k * 2), 2.38 - k * 0.16, z, [1, 1.25, 1]);
    A.box(0.34, 0.03, 0.3, plate, x, y + 0.1, z + 0.08, 0.01); A.ball(0.12, i % 2 ? meat : fat, x, y + 0.19, z + 0.08, [1.2, 0.6, 1]); A.ball(0.07, i % 2 ? fat : meat, x + 0.07, y + 0.24, z + 0.12, [1, 0.6, 1]); } };
const cakeGoods: Shop["goods"] = (A, x0, x1, y, z) => { const n = 5; A.box(x1 - x0, 0.05, 0.34, plate, (x0 + x1) / 2, y + 0.72, z - 0.1, 0.01);
  for (let i = 0; i < n; i++) { const x = x0 + ((x1 - x0) * (i + 0.5)) / n, m = [cream, pink, choc][i % 3], m2 = [pink, cream, cream][i % 3]; A.cyl(0.2, 0.17, m, x, y + 0.1, z + 0.08, [0, 0, 0], 18); A.cyl(0.14, 0.15, m2, x, y + 0.26, z + 0.08, [0, 0, 0], 18); if (i % 2 === 0) A.cyl(0.09, 0.13, m, x, y + 0.4, z + 0.08, [0, 0, 0], 16); A.ball(0.05, meat, x, y + (i % 2 ? 0.37 : 0.5), z + 0.08);
    for (let k = 0; k < 2; k++) { A.ball(0.1, bread, x - 0.11 + k * 0.22, y + 0.82, z - 0.08, [1, 0.75, 1]); A.ball(0.05, cream, x - 0.11 + k * 0.22, y + 0.91, z - 0.08); } } };
const cafeGoods: Shop["goods"] = (A, x0, x1, y, z) => { const cols = ["#3f8f6a", "#c8913a", "#8c2f4a", "#4a6fb0"].map((c) => paintedMetal(c, { rough: 0.25 })); A.box(x1 - x0, 0.05, 0.3, flatPaint("#8a5430"), (x0 + x1) / 2, y + 0.8, z - 0.1, 0.01);
  for (let r = 0; r < 2; r++) for (let i = 0; i < 11; i++) { const x = x0 + ((x1 - x0) * (i + 0.5)) / 11, m = cols[(i * 3 + r) % 4], yy = y + r * 0.83; A.cyl(0.07, 0.32, m, x, yy + 0.18, z - 0.08, [0, 0, 0], 12); A.cyl(0.03, 0.16, m, x, yy + 0.42, z - 0.08, [0, 0, 0], 10); } };

/** gas lamp on a post */
const streetLamp = (A: Builder, x: number, z: number) => A.at([x, 0, z], [0, 0, 0], 1, () => { A.cyl(0.16, 0.3, M.iron, 0, 0.15, 0, [0, 0, 0], 14, 0.11); A.cyl(0.055, 3.0, M.iron, 0, 1.75, 0, [0, 0, 0], 12, 0.045); for (const y of [0.9, 2.9]) A.put(new THREE.TorusGeometry(0.07, 0.025, 8, 18).rotateX(Math.PI / 2), M.iron, [0, y, 0]); A.box(0.7, 0.04, 0.04, M.iron, 0, 2.98, 0, 0.01);
  A.cyl(0.11, 0.06, M.iron, 0, 3.28, 0, [0, 0, 0], 6); A.cyl(0.12, 0.42, flatPaint("#fff0bd"), 0, 3.52, 0, [0, 0, 0], 6, 0.19); for (let k = 0; k < 6; k++) { const a = (k * Math.PI) / 3 + 0.52; A.put(new THREE.CylinderGeometry(0.012, 0.012, 0.44, 5), M.iron, [0.165 * Math.cos(a), 3.52, 0.165 * Math.sin(a)], [0.165 * Math.sin(a), 0, -0.165 * Math.cos(a)]); } A.cyl(0.24, 0.2, M.iron, 0, 3.84, 0, [0, 0, 0], 6, 0.05); A.ball(0.05, M.gold, 0, 3.98, 0); });
/** wooden crate with vegetables */
const crate = (A: Builder, p: [number, number, number], ry: number, kind: 0 | 1 | 2) => A.at(p, [0, ry, 0], 1, () => { const w = paintedWood({ base: "#c98f4e", width: 0.12, len: 0, metres: 0.6, nails: true, grain: 1.2 }), R = rnd(kind * 31 + 5); for (const s of [-1, 1]) { for (const y of [0.08, 0.23, 0.38]) { A.box(0.7, 0.12, 0.03, w, 0, y, s * 0.24, 0.008); A.box(0.03, 0.12, 0.46, w, s * 0.34, y, 0, 0.008); } for (const t of [-1, 1]) A.box(0.06, 0.46, 0.06, w, s * 0.32, 0.23, t * 0.22, 0.008); } A.box(0.64, 0.3, 0.44, M.dark, 0, 0.2, 0, 0);
  const cs = [["#f28c28", "#ee7a1e"], ["#7cc04f", "#5da843"], ["#f2c43a", "#e8a92a"]][kind].map((c) => flatPaint(c)); for (let i = 0; i < 15; i++) A.ball(kind === 1 ? 0.12 : 0.085, cs[i % 2], -0.24 + 0.12 * (i % 5) + 0.02 * R(), 0.43 + 0.05 * R() + (i >= 10 ? 0.08 : 0), -0.15 + 0.14 * Math.floor(i / 5), kind === 1 ? [1, 0.85, 1] : [1, 1, 1]); });

const churchStone = () => { const W = 1024, [c, g] = canvas(W, W), R = rnd(515), n = 10, h = W / n; g.fillStyle = "#cdbb98"; g.fillRect(0, 0, W, W);
  for (let i = 0; i < n; i++) for (let j = 0; j < 5; j++) { const w = W / 5, x = j * w + (i % 2) * w * 0.5, f = shade("#eadcbc", 0.965 + 0.05 * R()); for (const dx of [-W, 0]) { g.fillStyle = f; g.beginPath(); g.roundRect(x + dx + 2, i * h + 2, w - 4, h - 4, 6); g.fill(); g.fillStyle = "rgba(255,252,238,0.45)"; g.fillRect(x + dx + 8, i * h + 6, w - 18, 5); } }
  return boxMapped(tex(c), 7); };
/** the two-towered church at the end of the street */
const church = () => { const A = new Builder(), st = churchStone(), dk = flatPaint("#5c6a92"), tr = flatPaint("#fbf2dc");
  for (const s of [-1, 1]) { A.box(6, 24, 6, st, s * 6.2, 12, 0, 0.05); for (const y of [7.6, 14.5, 23.6]) A.box(6.5, 0.6, 6.5, tr, s * 6.2, y, 0, 0.05); for (const t of [-1, 1]) { A.box(1.5, 6.2, 0.4, dk, s * 6.2 + t * 1.4, 19, 3, 0.1); A.cyl(0.75, 0.4, dk, s * 6.2 + t * 1.4, 22.1, 3, [Math.PI / 2, 0, 0], 18); A.box(0.16, 6.9, 0.2, tr, s * 6.2 + t * 1.4, 19.3, 3.16, 0); for (let q = 0; q < 8; q++) A.box(1.5, 0.16, 0.22, tr, s * 6.2 + t * 1.4, 16.4 + 0.75 * q, 3.16, 0); for (const x of [-3.1, 3.1]) A.box(0.6, 24, 0.6, tr, s * 6.2 + x, 12, 3 * t, 0.05); } for (const x of [-2.8, 0, 2.8]) A.cyl(0.28, 1.6, tr, s * 6.2 + x, 24.6, 2.8, [0, 0, 0], 8, 0.02); A.box(1.9, 4.4, 0.5, dk, s * 6.2, 2.8, 3, 0.1); A.cyl(0.95, 0.5, dk, s * 6.2, 5, 3, [Math.PI / 2, 0, 0], 20); }
  A.box(6.6, 15.5, 5.4, st, 0, 7.7, 0, 0.05); A.box(7, 0.6, 6, tr, 0, 15.6, 0, 0.05); A.box(2.6, 4.6, 0.5, dk, 0, 2.9, 2.75, 0.1); A.cyl(1.3, 0.5, dk, 0, 5.2, 2.75, [Math.PI / 2, 0, 0], 24); A.cyl(2.2, 0.3, tr, 0, 10.8, 2.7, [Math.PI / 2, 0, 0], 32); A.cyl(1.85, 0.34, dk, 0, 10.8, 2.72, [Math.PI / 2, 0, 0], 32); for (let k = 0; k < 6; k++) A.box(0.14, 3.7, 0.1, tr, 0, 10.8, 2.92, 0, [0, 0, (k * Math.PI) / 6]); A.cyl(0.5, 0.2, tr, 0, 10.8, 2.95, [Math.PI / 2, 0, 0], 18);
  return A.done(); };

export const buildStreet = () => {
  const root = new THREE.Group(), ck = cobbles();
  const road = new THREE.Mesh(new THREE.PlaneGeometry(40, 90, 1, 1).rotateX(-Math.PI / 2), boxMapped(ck.map, 2.6, { bump: ck.bump, bumpScale: 2.2, rough: 0.82 })); road.position.set(0, 0, -30); road.receiveShadow = true; road.userData.noInk = true; root.add(road);
  // pavements with a kerb
  const P = new Builder(); for (const s of [-1, 1]) { P.box(1.15, 0.13, 60, STONE(), s * (SIDE - 0.55), 0.045, -24, 0.02); P.box(0.16, 0.16, 60, flatPaint("#efe6d4"), s * (SIDE - 1.16), 0.05, -24, 0.02); } root.add(P.done());
  const side = (s: -1 | 1, z0: number, list: { shop: Shop; up: Omit<Style, "w"> }[]) => { let z = z0; for (const b of list) { const g = new THREE.Group(), A = new Builder(); shopFront(A, g, b.shop); building(A, { ...b.up, w: b.shop.w }, SHOP_H); g.add(A.done());
      // local +z (out of the façade) points to the middle of the street
      if (s < 0) { g.rotation.y = Math.PI / 2; g.position.set(-SIDE, 0, z); } else { g.rotation.y = -Math.PI / 2; g.position.set(SIDE, 0, z - b.shop.w); } root.add(g); z -= b.shop.w + 0.02; } };
  side(-1, 1.6, [
    { shop: { w: 4.6, color: "#a83a3c", sign: "BOUCHERIE", bg: "#7c1f2a", fg: "#ffe9b0", goods: butcherGoods, awn: ["#e2443c", "#fff4e2"], door: "l" }, up: { floors: 2, wall: "#f4d9a0", shutter: "#3f8f88", seed: 3, balcony: 0 } },
    { shop: { w: 4.8, color: "#2f7d6b", sign: "CAFÉ DU COQ", bg: "#1d5347", fg: "#ffe08a", goods: cafeGoods, awn: ["#2f9c80", "#fff4e2"], door: "r" }, up: { floors: 3, wall: "#f1b9a0", shutter: "#4668b0", seed: 8, balcony: 0 } },
    { shop: { w: 4.4, color: "#5a62a8", sign: "CHAPEAUX", bg: "#39407c", fg: "#ffffff", goods: cakeGoods, door: "l" }, up: { floors: 2, wall: "#e9e2cf", shutter: "#c9574a", seed: 12, balcony: 1 } },
    { shop: { w: 5.2, color: "#b5793a", sign: "PAPETERIE", bg: "#7c4d20", fg: "#ffeec8", goods: cafeGoods, awn: ["#eaa83a", "#fff4e2"], door: "r" }, up: { floors: 3, wall: "#cfe0d8", shutter: "#8a5aa0", seed: 17, balcony: 0 } }]);
  side(1, 2.4, [
    { shop: { w: 5.0, color: "#3f86b4", sign: "PÂTISSERIE", bg: "#235a86", fg: "#fff2c4", goods: cakeGoods, awn: ["#3f95cc", "#fff4e2"], door: "r" }, up: { floors: 3, wall: "#f7e6c4", shutter: "#5f9ec8", seed: 5, balcony: 0 } },
    { shop: { w: 4.6, color: "#c8843c", sign: "BOULANGERIE", bg: "#8f4c1c", fg: "#ffefc2", goods: cakeGoods, awn: ["#f0b23c", "#fff4e2"], door: "l" }, up: { floors: 2, wall: "#eec9b8", shutter: "#3f7f5a", seed: 22, balcony: 1 } },
    { shop: { w: 4.6, color: "#7d3f72", sign: "PARFUMS", bg: "#552650", fg: "#ffd9ec", goods: cafeGoods, door: "r" }, up: { floors: 3, wall: "#dfe6ea", shutter: "#d0604a", seed: 26, balcony: 0 } },
    { shop: { w: 5.0, color: "#3f7f5a", sign: "FLEURS", bg: "#245238", fg: "#ffffff", goods: cakeGoods, awn: ["#5cb06a", "#fff4e2"], door: "l" }, up: { floors: 2, wall: "#f3dca8", shutter: "#4a6cb0", seed: 31, balcony: 0 } }]);
  const ch = church(); ch.position.set(0.6, 0, -40); root.add(ch);
  const A = new Builder(); streetLamp(A, SIDE - 1.3, -5.6); streetLamp(A, -SIDE + 1.3, -7.5); streetLamp(A, SIDE - 1.3, -13);
  crate(A, [SIDE - 0.75, 0.11, -0.4], -0.35, 0); crate(A, [SIDE - 0.72, 0.11, -1.25], 0.2, 1); crate(A, [SIDE - 0.78, 0.57, -0.75], 0.05, 2); crate(A, [-SIDE + 0.8, 0.11, -3.9], 0.3, 1); crate(A, [-SIDE + 0.8, 0.11, -4.8], -0.2, 0);
  // foreground of the wide still: a barrel with flowers and a basket of bread (their own group: the film hides it)
  root.add(A.done()); const fore = new THREE.Group(); root.add(fore);
  const oak = paintedWood({ base: "#b9763a", width: 0.14, len: 0, metres: 0.56, vertical: true, grain: 1.2, nails: false }), hoop = paintedMetal("#4a5a70", { rough: 0.45 });
  A.at([1.2, 0, 2.6], [0, 0, 0], 1, () => { const p: [number, number][] = [[0.001, 0], [0.27, 0], [0.33, 0.2], [0.35, 0.4], [0.33, 0.6], [0.28, 0.8], [0.25, 0.8], [0.25, 0.74], [0.001, 0.74]]; A.put(new THREE.LatheGeometry(p.map(([r, y]) => new THREE.Vector2(r, y)), 28), oak); for (const [y, r] of [[0.14, 0.315], [0.62, 0.33]]) A.cyl(r + 0.012, 0.06, hoop, 0, y, 0, [0, 0, 0], 28);
    const R = rnd(77); for (let i = 0; i < 96; i++) { const a = R() * 6.28, r = 0.32 * Math.sqrt(R()), y = 0.86 + 0.28 * (1 - r / 0.34) + 0.06 * R(); A.ball(0.06, i % 2 ? M.leaf : M.leaf2, Math.cos(a) * r, y - 0.06, Math.sin(a) * r, [0.75, 1.25, 0.75]); if (i % 4 === 0) { const fx = Math.cos(a) * r * 1.15, fz = Math.sin(a) * r * 1.15, m = flower[(i / 4) % 4]; A.at([fx, y + 0.06, fz + 0.06], [-0.35 + 0.3 * R(), -0.5 + 0.6 * R(), 0], 1, () => { for (let q = 0; q < 6; q++) { const b = (q * Math.PI) / 3; A.ball(0.034, m, 0.046 * Math.cos(b), 0.046 * Math.sin(b), 0, [1, 1, 0.5]); } A.ball(0.027, m === flower[1] ? M.pot : M.gold, 0, 0, 0.014); }); } } });
  const crumb = flatPaint("#fbdca0"), wick = paintedWood({ base: "#d9a052", width: 0.05, len: 0, metres: 0.3, grain: 1, nails: false });
  A.at([-0.64, 0, 2.6], [0, 0.4, 0], 1, () => { for (let k = 0; k < 7; k++) A.put(new THREE.TorusGeometry(0.27 + 0.014 * k, 0.034, 8, 28).rotateX(Math.PI / 2), wick, [0, 0.04 + 0.058 * k, 0]); A.cyl(0.28, 0.3, M.dark, 0, 0.17, 0, [0, 0, 0], 20); A.put(new THREE.TorusGeometry(0.35, 0.028, 8, 24, Math.PI), wick, [0, 0.4, 0]); for (let k = 0; k < 6; k++) A.put(new THREE.CapsuleGeometry(0.06, 0.5, 6, 14), bread, [-0.18 + 0.075 * k, 0.5 + 0.05 * (k % 2), 0.06 * ((k % 3) - 1)], [0.25 * ((k % 3) - 1), 0, 0.28 - 0.11 * k]); for (let k = 0; k < 6; k++) A.at([-0.18 + 0.075 * k, 0.5 + 0.05 * (k % 2), 0.06 * ((k % 3) - 1)], [0.25 * ((k % 3) - 1), 0, 0.28 - 0.11 * k], 1, () => { for (let q = 0; q < 5; q++) A.ball(0.02, crumb, 0, -0.06 + 0.085 * q, 0.054, [2.1, 0.75, 0.6]); }); });
  fore.add(A.done());
  // smoke from the chimneys: fat painted puffs climbing with the frame
  const smoke = new THREE.Group(), sm = new THREE.MeshBasicMaterial({ color: "#eef4fb", fog: false, toneMapped: false }), sg = new THREE.SphereGeometry(1, 16, 12);
  for (const [x, y, z, n] of [[-6.0, 15.4, -16.2, 6], [6.0, 12.9, -16.2, 6]] as const) for (let i = 0; i < n; i++) { const m = new THREE.Mesh(sg, sm); m.userData = { x, y, z, k: i / n }; smoke.add(m); }
  root.add(smoke);
  // laundry across the street
  const L = new THREE.Group(), rope = (z: number, y: number) => { const pts = [...Array(15)].map((_, i) => { const t = i / 14; return new THREE.Vector3(-SIDE + 0.2 + (2 * SIDE - 0.4) * t, y - 0.55 * Math.sin(Math.PI * t), z); }), cv = new THREE.CatmullRomCurve3(pts); L.add(new THREE.Mesh(new THREE.TubeGeometry(cv, 30, 0.014, 5), M.dark)); return cv; };
  const hang = (cv: THREE.CatmullRomCurve3, t: number, w: number, h: number, c: string, kind: "shirt" | "cloth" | "sock" | "johns") => { const p = cv.getPoint(t), s = new THREE.Shape(); if (kind === "shirt") { s.moveTo(-w * 0.3, 0); s.lineTo(w * 0.3, 0); s.lineTo(w * 0.66, -h * 0.66); s.lineTo(w * 0.5, -h * 0.72); s.lineTo(w * 0.3, -h * 0.34); s.lineTo(w * 0.42, -h); s.lineTo(-w * 0.42, -h); s.lineTo(-w * 0.3, -h * 0.34); s.lineTo(-w * 0.5, -h * 0.72); s.lineTo(-w * 0.66, -h * 0.66); } else if (kind === "johns") { s.moveTo(-w * 0.4, 0); s.lineTo(w * 0.4, 0); s.lineTo(w * 0.5, -h); s.lineTo(w * 0.16, -h); s.lineTo(0, -h * 0.36); s.lineTo(-w * 0.16, -h); s.lineTo(-w * 0.5, -h); } else if (kind === "sock") { s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); s.lineTo(w / 2, -h * 0.65); s.lineTo(w * 1.3, -h * 0.85); s.lineTo(w * 1.1, -h); s.lineTo(-w * 0.2, -h); s.lineTo(-w / 2, -h * 0.75); } else { s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); s.lineTo(w / 2 + 0.02, -h); s.lineTo(-w / 2 - 0.03, -h * 0.97); }
    s.closePath(); const m = new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: 0.025, bevelEnabled: false }), flatPaint(c, 0.9)); m.position.copy(p).add(new THREE.Vector3(0, 0.01, 0)); m.rotation.set(0.08 * Math.sin(t * 40), 0.2 * Math.sin(t * 23), 0.04 * Math.sin(t * 31)); m.castShadow = true; m.userData.laundry = t; L.add(m); };
  const c1 = rope(-6.2, 6.1), c2 = rope(-11.5, 10.6); const items: [number, number, number, string, "shirt" | "cloth" | "sock" | "johns"][] = [[0.2, 0.7, 1.05, "#fff6e6", "shirt"], [0.33, 0.85, 0.95, "#a9cdea", "cloth"], [0.45, 0.16, 0.5, "#e65a4a", "sock"], [0.51, 0.16, 0.5, "#e65a4a", "sock"], [0.63, 0.62, 1.0, "#fff1d6", "johns"], [0.78, 0.7, 1.05, "#f5cf72", "shirt"]];
  items.forEach((q) => hang(c1, ...q)); items.forEach(([t, w, h, c, k], i) => hang(c2, 0.97 - t, w, h, ["#fff6e6", "#fff1d6", "#4a6cc0", "#4a6cc0", "#f2b3bd", "#fff6e6"][i], k)); root.add(L);
  const update = (t: number) => {
    smoke.children.forEach((m) => { const u = m.userData as { x: number; y: number; z: number; k: number }, k = (u.k + t * 0.07) % 1; m.position.set(u.x + 2.2 * k * k + 0.15 * Math.sin(t + u.k * 9), u.y + 3.6 * k, u.z); m.scale.setScalar((0.3 + 0.75 * k) * Math.min(1, (1 - k) * 4)); });
    L.children.forEach((m, i) => { if (m.userData.laundry !== undefined) m.rotation.x = 0.1 * Math.sin(t * 1.7 + i) + 0.06; });
  };
  return { root, fore, laundry: L, update };
};

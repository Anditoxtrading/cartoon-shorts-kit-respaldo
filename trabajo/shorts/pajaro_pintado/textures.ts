// pajaro_pintado · PAINTED TEXTURES drawn by code (deterministic): cobbles, flagstones, brick, plaster, roof tiles, glass.
// Clean colours, simple readable shapes, no photo noise (look_and_light.md §6). Box projection in metres.
import * as THREE from "three";

export const rnd = (s: number) => () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
const hx = (c: THREE.Color) => `#${c.getHexString()}`;
const vary = (c: string, R: () => number, dl = 0.05, dh = 0.012) => { const q = new THREE.Color(c), h = { h: 0, s: 0, l: 0 }; q.getHSL(h); return q.setHSL(h.h + (R() - 0.5) * 2 * dh, h.s, Math.min(0.95, Math.max(0.03, h.l + (R() - 0.5) * 2 * dl))); };

const boxMat = (key: string, metres: number, px: number, rough: number, draw: (g: CanvasRenderingContext2D, b: CanvasRenderingContext2D, W: number) => void, bump = 1.2) => {
  const mk = () => { const c = document.createElement("canvas"); c.width = c.height = px; return c; };
  const c = mk(), b = mk(), g = c.getContext("2d")!, gb = b.getContext("2d")!; draw(g, gb, px);
  const tx = (cv: HTMLCanvasElement, srgb: boolean) => { const t = new THREE.CanvasTexture(cv); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 16; if (srgb) t.colorSpace = THREE.SRGBColorSpace; return t; };
  const m = new THREE.MeshStandardMaterial({ map: tx(c, true), bumpMap: tx(b, false), bumpScale: bump, roughness: rough }), U = { uScale: { value: 1 / metres } };
  m.onBeforeCompile = (sh) => { Object.assign(sh.uniforms, U);
    sh.vertexShader = "uniform float uScale;\n" + sh.vertexShader.replace("#include <uv_vertex>", `#include <uv_vertex>
      { vec3 an = abs(normal); vec2 q = an.x > an.y && an.x > an.z ? position.zy : (an.y > an.z ? position.xz : position.xy); vMapUv = q * uScale; vBumpMapUv = q * uScale; }`); };
  m.customProgramCacheKey = () => "pp_" + key; return m; };

const rr = (g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) => { g.beginPath(); g.roundRect(x, y, w, h, r); };

/** rows of rounded setts, each with a lit top-left and a shaded bottom-right; blue-grey with a few warm stones */
export const cobbles = () => boxMat("cob", 2.4, 1024, 0.78, (g, b, W) => {
  const R = rnd(41), rows = 12, h = W / rows; g.fillStyle = "#76728c"; g.fillRect(0, 0, W, W); b.fillStyle = "#000"; b.fillRect(0, 0, W, W);
  const pal = ["#b6bac8", "#a9afc2", "#c1c2cb", "#adb2bd", "#cbbfb9", "#c0b1a6", "#a2aac0"];
  for (let j = 0; j < rows; j++) { const n = 9, w = W / n, off = (j % 2) * w * 0.5 + R() * 8;
    for (let i = 0; i < n; i++) { const dw = (R() - 0.5) * 10, col = vary(pal[Math.floor(R() * pal.length)], R, 0.035), x0 = i * w + off + 5, y0 = j * h + 5, ww = w - 10 + dw * 0.4, hh = h - 10, rad = 20 + R() * 10;
      for (const dx of [0, -W]) { const x = x0 + dx;
        g.fillStyle = hx(col); rr(g, x, y0, ww, hh, rad); g.fill();
        g.save(); rr(g, x, y0, ww, hh, rad); g.clip();
        const gr = g.createLinearGradient(x, y0, x + ww * 0.35, y0 + hh); gr.addColorStop(0, "rgba(255,250,240,0.34)"); gr.addColorStop(0.45, "rgba(255,250,240,0)"); gr.addColorStop(1, "rgba(52,44,98,0.34)"); g.fillStyle = gr; g.fillRect(x, y0, ww, hh); g.restore();
        b.fillStyle = "#fff"; rr(b, x + 3, y0 + 3, ww - 6, hh - 6, rad); b.fill(); } } }
  b.filter = "blur(5px)"; b.drawImage(b.canvas, 0, 0); b.filter = "none";
}, 2.2);

export const flags = () => boxMat("flg", 2, 1024, 0.85, (g, b, W) => {
  const R = rnd(17); g.fillStyle = "#6d6a80"; g.fillRect(0, 0, W, W); b.fillStyle = "#000"; b.fillRect(0, 0, W, W);
  for (let j = 0; j < 3; j++) { let x = -((j * 137) % 200); while (x < W) { const w = 240 + (j * 61 + Math.round(x)) % 90; for (const dx of [0, W]) { g.fillStyle = hx(vary("#c2bfca", R, 0.03)); rr(g, x + 4 + (dx ? -W : 0), j * W / 3 + 4, w - 8, W / 3 - 8, 10); g.fill(); }
      b.fillStyle = "#fff"; b.fillRect(x + 6, j * W / 3 + 6, w - 12, W / 3 - 12); x += w; } }
  g.strokeStyle = "rgba(70,64,96,0.4)"; g.lineWidth = 3; for (let i = 0; i < 6; i++) { const x = R() * W, y = R() * W; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 40 * R() + 14, y + 50 * R()); g.lineTo(x + 70 * R(), y + 90); g.stroke(); }
}, 1.2);

const brickCache = new Map<string, THREE.Material>();
/** bricks 0.3 × 0.1 m (bigger than real: they must read), pale mortar, some lighter and darker ones */
export const brick = (base: string, mortar = "#e2d2c4") => { const hit = brickCache.get(base); if (hit) return hit;
  const m = boxMat("brk" + base, 1.8, 1024, 0.88, (g, b, W) => { const R = rnd(base.charCodeAt(2) * 31 + base.charCodeAt(4)), n = 6, rows = 18, w = W / n, h = W / rows; g.fillStyle = mortar; g.fillRect(0, 0, W, W); b.fillStyle = "#000"; b.fillRect(0, 0, W, W);
    for (let j = 0; j < rows; j++) for (let i = 0; i < n; i++) { const c = vary(base, R, R() < 0.16 ? 0.1 : 0.03); for (const dx of [0, -W]) { const x = i * w + (j % 2) * w / 2 + dx; g.fillStyle = hx(c); rr(g, x + 3.5, j * h + 3.5, w - 7, h - 7, 6); g.fill();
      g.fillStyle = "rgba(255,240,225,0.2)"; g.fillRect(x + 8, j * h + 6, w - 16, 4); b.fillStyle = "#fff"; b.fillRect(x + 5, j * h + 5, w - 10, h - 10); } } }, 1.0);
  brickCache.set(base, m); return m; };

const plCache = new Map<string, THREE.Material>();
/** lime plaster: flat colour, big soft patches and a few missing flakes that show brick */
export const plaster = (base: string) => { const hit = plCache.get(base); if (hit) return hit;
  const m = boxMat("pls" + base, 3.6, 1024, 0.92, (g, b, W) => { const R = rnd(base.charCodeAt(1) * 17 + base.charCodeAt(5)); g.fillStyle = base; g.fillRect(0, 0, W, W); b.fillStyle = "#fff"; b.fillRect(0, 0, W, W);
    for (let i = 0; i < 16; i++) { const x = W * (0.2 + 0.6 * R()), y = W * (0.2 + 0.6 * R()), r = 60 + 150 * R(), gr = g.createRadialGradient(x, y, 0, x, y, r), c = R() < 0.5 ? "255,250,238" : "110,84,120"; gr.addColorStop(0, `rgba(${c},0.14)`); gr.addColorStop(1, `rgba(${c},0)`); g.fillStyle = gr; g.fillRect(x - r, y - r, 2 * r, 2 * r); }
    for (let i = 0; i < 3; i++) { const x = W * (0.15 + 0.7 * R()), y = W * (0.15 + 0.7 * R()); g.save(); g.beginPath(); for (let a = 0; a < 9; a++) { const t = a / 9 * 6.283, q = 34 + 26 * R(); g.lineTo(x + Math.cos(t) * q * 1.5, y + Math.sin(t) * q); } g.closePath(); g.lineWidth = 7; g.strokeStyle = "rgba(90,66,92,0.45)"; g.stroke(); g.clip();
      g.fillStyle = "#e2d2c4"; g.fillRect(x - 120, y - 80, 240, 160); g.fillStyle = "#bb6448"; for (let j = 0; j < 6; j++) for (let k = 0; k < 4; k++) g.fillRect(x - 120 + k * 64 + (j % 2) * 30, y - 80 + j * 28, 58, 22); g.restore(); }
  }, 0.3); plCache.set(base, m); return m; };

const tileCache = new Map<string, THREE.Material>();
export const roofTiles = (base: string) => { const hit = tileCache.get(base); if (hit) return hit;
  const m = boxMat("til" + base, 1.6, 512, 0.85, (g, b, W) => { const R = rnd(9); g.fillStyle = "#4a3040"; g.fillRect(0, 0, W, W); b.fillStyle = "#000"; b.fillRect(0, 0, W, W); const n = 8, rows = 8, w = W / n, h = W / rows;
    for (let j = 0; j < rows; j++) for (let i = 0; i <= n; i++) { const x = (i - (j % 2) * 0.5) * w; g.fillStyle = hx(vary(base, R, 0.05)); rr(g, x + 2, j * h + 2, w - 4, h - 3, 14); g.fill(); b.fillStyle = "#fff"; b.fillRect(x + 3, j * h + 3, w - 6, h - 6); } }, 1.4);
  tileCache.set(base, m); return m; };

/** window glass: a cool painted reflection (diagonal bands); lit = a warm room behind */
const glassCache = new Map<string, THREE.Material>();
export const glass = (lit = false) => { const k = String(lit), hit = glassCache.get(k); if (hit) return hit;
  const c = document.createElement("canvas"); c.width = c.height = 128; const g = c.getContext("2d")!, gr = g.createLinearGradient(0, 0, 0, 128); gr.addColorStop(0, lit ? "#ffdf8a" : "#8fc0e6"); gr.addColorStop(1, lit ? "#f09a44" : "#4a6fa6"); g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
  g.fillStyle = "rgba(255,255,255,0.42)"; g.beginPath(); g.moveTo(18, 128); g.lineTo(84, 0); g.lineTo(108, 0); g.lineTo(42, 128); g.fill(); g.fillStyle = "rgba(255,255,255,0.22)"; g.beginPath(); g.moveTo(56, 128); g.lineTo(118, 8); g.lineTo(126, 8); g.lineTo(64, 128); g.fill();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const m = new THREE.MeshStandardMaterial({ map: t, emissiveMap: t, emissive: new THREE.Color("#fff"), emissiveIntensity: lit ? 0.55 : 0.18, roughness: 0.25 }); glassCache.set(k, m); return m; };

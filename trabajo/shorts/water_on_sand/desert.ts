// water_on_sand · THE DESERT SET: painted sand, the colossus on its sledge, tow ropes, the wet strip, the work-site dressing,
// palms, the tomb cliff, dunes and two pyramids in the haze. Built once from reusable functions (SET_SPEC.md).
import * as THREE from "three";
import { Builder } from "../../kit/builder";
import { paintedStone, paintedWood } from "../../kit/painted_wood";
import { Ropes, ropeMat } from "../../kit/rope";
import { contactShadow } from "../../kit/light";
import { mt, COL, jar, jug, tub, basket, rollers, boulder, palm, pennant, signPost, type Pennant } from "./props";
import { SLEDGE, STATUE, WET, JUG_AT, TOMB_SIGN_AT, BARRELS_AT, CLIFF_Z, PYRAMIDS, WET_SIGN_AT } from "./layout";

const rnd = (s: number) => () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
const rgba = (c: THREE.Color, a: number) => `rgba(${Math.round(c.r * 255)},${Math.round(c.g * 255)},${Math.round(c.b * 255)},${a})`;
const boxUV = (m: THREE.MeshStandardMaterial, metres: number, key: string) => {
  const U = { uScale: { value: 1 / metres } };
  m.onBeforeCompile = (sh) => { Object.assign(sh.uniforms, U);
    sh.vertexShader = "uniform float uScale;\n" + sh.vertexShader.replace("#include <uv_vertex>", `#include <uv_vertex>
      { vec3 an = abs(normal); vec2 q = an.x > an.y && an.x > an.z ? position.zy : (an.y > an.z ? position.xz : position.xy); vMapUv = q * uScale;
        #ifdef USE_BUMPMAP
          vBumpMapUv = q * uScale;
        #endif
      } `); };
  m.customProgramCacheKey = () => key; return m; };

/** PAINTED SAND: clean base colour, wind ripples (light/shade stroke pairs), pebbles in 4 colours, a few dark specks. 6 m repeat. */
export const paintedSand = (o: { base?: string; metres?: number; seed?: number; ripples?: number; pebbles?: number } = {}) => {
  const W = 1024, R = rnd(o.seed ?? 11), base = new THREE.Color(o.base ?? "#e9c38c"), shade = base.clone().lerp(new THREE.Color("#a77a5a"), 0.5), lite = base.clone().lerp(new THREE.Color("#fff4e0"), 0.55);
  const c = document.createElement("canvas"); c.width = c.height = W; const g = c.getContext("2d")!;
  g.fillStyle = `#${base.getHexString()}`; g.fillRect(0, 0, W, W);
  // soft large patches (tone variation)
  for (let i = 0; i < 14; i++) { const x = R() * W, y = R() * W, r = W * (0.1 + 0.2 * R()); const gr = g.createRadialGradient(x, y, 0, x, y, r); const k = R() < 0.5 ? shade : lite;
    gr.addColorStop(0, rgba(k, 0.13)); gr.addColorStop(1, rgba(k, 0)); for (const dx of [0, -W, W]) for (const dy of [0, -W, W]) { g.save(); g.translate(dx, dy); g.fillStyle = gr; g.fillRect(x - r, y - r, 2 * r, 2 * r); g.restore(); } }
  // wind ripples: long gently waving strokes, a shaded line with a lit lip just above it
  const nr = o.ripples ?? 26;
  for (let i = 0; i < nr; i++) { const y0 = (i / nr) * W + R() * 14, amp = 6 + 10 * R(), ph = R() * 6, x0 = R() * W, L = W * (0.35 + 0.5 * R());
    for (const dx of [0, -W, W]) for (const dy of [0, -W, W]) for (const [col, off, lw] of [[shade, 0, 3.2], [lite, -4, 2.2]] as const) {
      g.strokeStyle = rgba(col, col === shade ? 0.42 : 0.5); g.lineWidth = lw; g.lineCap = "round"; g.beginPath();
      for (let x = 0; x <= L; x += 8) { const X = x0 + x + dx, Y = y0 + off + dy + amp * Math.sin(x / 70 + ph) + 3 * Math.sin(x / 23 + i); if (x === 0) g.moveTo(X, Y); else g.lineTo(X, Y); } g.stroke(); } }
  // pebbles: small rounded dots with a lit top and a shadow below
  const pc = ["#9c7b62", "#b5533a", "#f3e6cc", "#7d8aa6", "#8a6a4e"];
  for (let i = 0; i < (o.pebbles ?? 170); i++) { const x = R() * W, y = R() * W, r = 2 + 5 * R() ** 2, col = new THREE.Color(pc[Math.floor(R() * (R() < 0.12 ? 5 : 3)) % 5]);
    for (const dx of [0, -W, W]) for (const dy of [0, -W, W]) { const X = x + dx, Y = y + dy;
      g.fillStyle = "rgba(90,60,70,0.35)"; g.beginPath(); g.ellipse(X + 1.2, Y + 1.6, r * 1.1, r * 0.8, 0, 0, 7); g.fill();
      g.fillStyle = `#${col.getHexString()}`; g.beginPath(); g.ellipse(X, Y, r, r * 0.78, R(), 0, 7); g.fill();
      g.fillStyle = "rgba(255,248,235,0.45)"; g.beginPath(); g.ellipse(X - r * 0.25, Y - r * 0.3, r * 0.45, r * 0.3, 0, 0, 7); g.fill(); } }
  // dark specks
  g.fillStyle = rgba(shade.clone().multiplyScalar(0.7), 0.5); for (let i = 0; i < 400; i++) { g.fillRect(R() * W, R() * W, 1.6, 1.6); }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 16; t.colorSpace = THREE.SRGBColorSpace;
  return boxUV(new THREE.MeshStandardMaterial({ map: t, roughness: 0.95 }), o.metres ?? 6, "sand" + (o.seed ?? 11)); };

/** soft-edged decal texture (white with an irregular soft alpha edge) for wet patches, ruts and shadows on the sand */
const blobDecal = (seed = 5, streaks = true) => {
  const W = 256, H = 512, R = rnd(seed), c = document.createElement("canvas"); c.width = W; c.height = H; const g = c.getContext("2d")!;
  g.clearRect(0, 0, W, H);
  for (let i = 0; i < 70; i++) { const y = H * (0.06 + 0.88 * R()), x = W * (0.5 + (R() - 0.5) * 0.45), r = W * (0.14 + 0.16 * R());
    const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, "rgba(255,255,255,0.55)"); gr.addColorStop(0.7, "rgba(255,255,255,0.25)"); gr.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = gr; g.fillRect(x - r, y - r, 2 * r, 2 * r); }
  if (streaks) { g.strokeStyle = "rgba(255,255,255,0.35)"; g.lineWidth = 3; for (let i = 0; i < 18; i++) { const x = W * (0.3 + 0.4 * R()), y = H * R(); g.beginPath(); g.moveTo(x, y); g.lineTo(x + (R() - 0.5) * 30, y + 30 + 40 * R()); g.stroke(); } }
  const t = new THREE.CanvasTexture(c); return t; };

/** a flat decal laid on the sand, 4 cm above it (no flicker) */
export const decal = (w: number, l: number, color: string, opacity: number, seed: number) => {
  const tex = blobDecal(seed);
  const m = new THREE.MeshStandardMaterial({ color, alphaMap: tex, transparent: true, opacity, depthWrite: false, roughness: 0.55, polygonOffset: true, polygonOffsetFactor: -3 });
  const me = new THREE.Mesh(new THREE.PlaneGeometry(w, l), m); me.rotation.x = -Math.PI / 2; me.position.y = 0.04; me.receiveShadow = true; me.userData.noInk = true; return me; };

// ---------------------------------------------------------------- THE COLOSSUS
/** painted glyph panel (invented signs: birds, eyes, waves, reeds, suns), blue and red on pale stone. NOT real hieroglyphic text. */
export const glyphPanel = (w: number, h: number, seed = 7) => {
  const c = document.createElement("canvas"); c.width = 512; c.height = Math.round(512 * h / w); const g = c.getContext("2d")!, R = rnd(seed);
  g.fillStyle = "#efd6a8"; g.fillRect(0, 0, c.width, c.height); g.strokeStyle = "#b4502e"; g.lineWidth = 8; g.strokeRect(8, 8, c.width - 16, c.height - 16);
  const cols = 4, rows = Math.round(cols * c.height / c.width), cw = (c.width - 40) / cols, ch = (c.height - 40) / rows; g.lineCap = "round"; g.lineJoin = "round";
  for (let i = 0; i < cols; i++) { g.strokeStyle = "#b4502e"; g.lineWidth = 3; if (i) { g.beginPath(); g.moveTo(20 + i * cw, 20); g.lineTo(20 + i * cw, c.height - 20); g.stroke(); }
    for (let j = 0; j < rows; j++) { const x = 20 + i * cw + cw / 2, y = 20 + j * ch + ch / 2, s = Math.min(cw, ch) * 0.34, k = Math.floor(R() * 5);
      g.strokeStyle = g.fillStyle = R() < 0.6 ? "#2f5fb0" : "#b4502e"; g.lineWidth = 5; g.beginPath();
      if (k === 0) { g.ellipse(x, y, s, s * 0.5, 0, 0, 7); g.stroke(); g.beginPath(); g.arc(x, y, s * 0.28, 0, 7); g.fill(); }          // eye
      else if (k === 1) { for (let q = 0; q < 3; q++) { g.moveTo(x - s, y - s * 0.4 + q * s * 0.4); for (let t = 0; t <= 4; t++) g.lineTo(x - s + t * s / 2, y - s * 0.4 + q * s * 0.4 + (t % 2 ? -s * 0.2 : 0)); } g.stroke(); }   // waves
      else if (k === 2) { g.ellipse(x, y + s * 0.1, s * 0.7, s * 0.45, 0, 0, 7); g.fill(); g.beginPath(); g.arc(x + s * 0.6, y - s * 0.45, s * 0.28, 0, 7); g.fill(); g.fillRect(x - s * 0.3, y + s * 0.5, 4, s * 0.5); g.fillRect(x + s * 0.2, y + s * 0.5, 4, s * 0.5); }   // bird
      else if (k === 3) { for (let q = -1; q <= 1; q++) { g.moveTo(x + q * s * 0.5, y + s); g.lineTo(x + q * s * 0.5, y - s * 0.6); } g.stroke(); g.beginPath(); g.ellipse(x - s * 0.5, y - s * 0.7, 6, 12, 0, 0, 7); g.fill(); }   // reeds
      else { g.arc(x, y, s * 0.5, 0, 7); g.stroke(); g.beginPath(); g.arc(x, y, s * 0.15, 0, 7); g.fill(); } } }   // sun
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  const me = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: t, roughness: 0.85, polygonOffset: true, polygonOffsetFactor: -2 })); me.userData.noInk = true; return me; };

/** SEATED COLOSSUS, facing +z; origin = centre of the base slab's bottom. Sandstone + painted colour (headdress, collar, kilt, eyes). */
export const colossus = () => {
  const stone = paintedStone({ base: "#e2b27a", metres: 3, cracks: 10, seed: 5 }), B = new Builder(), S = STATUE;
  const lapis = mt(COL.lapis), gold = mt(COL.gold, 0.4), turq = mt(COL.turq), linen = mt(COL.linen), eye = mt("#2a2040"), white = mt("#fbf3e4"), lip = mt("#9c4a3a"), skinP = mt("#c98a55");
  // base slab and throne
  B.box(S.baseW, S.baseH, S.baseD, stone, 0, S.baseH / 2, 0, 0.04);
  B.box(2.6, S.seatTop - S.baseH, 1.9, stone, 0, (S.seatTop + S.baseH) / 2, -0.75, 0.05);
  B.box(2.6, 1.05, 0.35, stone, 0, S.seatTop + 0.52, -1.52, 0.05);
  // legs, feet (painted ochre-brown "skin" like painted statues), kilt
  for (const s of [-1, 1]) {
    B.box(0.74, S.seatTop - S.baseH, 0.82, skinP, s * 0.5, (S.seatTop + S.baseH) / 2, 0.62, 0.12);
    B.box(0.76, 0.28, 1.05, skinP, s * 0.5, S.baseH + 0.14, 1.12, 0.1);
    for (let t = 0; t < 4; t++) B.box(0.14, 0.1, 0.16, skinP, s * 0.5 - 0.27 + t * 0.18, S.baseH + 0.07, 1.62, 0.04);
    B.box(0.8, 0.62, 1.95, linen, s * 0.5, S.seatTop + 0.33, 0.02, 0.14); }
  B.box(1.75, 0.22, 1.2, gold, 0, S.seatTop + 0.64, -0.38, 0.05);   // belt
  // pleated front panel of the kilt, hanging between the knees (so the white reads as a garment, not as knee pads)
  B.box(0.46, 1.15, 0.12, linen, 0, S.seatTop - 0.25, 1.0, 0.04);
  for (let i = 0; i < 4; i++) B.box(0.03, 1.1, 0.13, gold, -0.165 + i * 0.11, S.seatTop - 0.25, 1.0, 0.01);
  for (const s of [-1, 1]) B.box(0.82, 0.18, 0.86, linen, s * 0.5, S.seatTop - 0.06, 0.62, 0.06);   // hem over the knees
  // torso and shoulders
  B.box(1.5, 1.6, 0.92, skinP, 0, S.seatTop + 1.55, -0.6, 0.22);
  B.box(2.05, 0.5, 0.95, skinP, 0, S.seatTop + 2.35, -0.6, 0.22);
  // arms resting on the thighs
  for (const s of [-1, 1]) {
    B.box(0.42, 1.45, 0.48, skinP, s * 1.0, S.seatTop + 1.75, -0.55, 0.16, [0.05, 0, 0]);
    B.box(0.4, 0.34, 1.35, skinP, s * 0.82, S.seatTop + 0.9, 0.12, 0.14);
    B.box(0.44, 0.3, 0.48, skinP, s * 0.76, S.seatTop + 0.86, 0.9, 0.12);
    B.box(0.46, 0.1, 0.5, gold, s * 0.82, S.seatTop + 0.9, -0.25, 0.04, [Math.PI / 2, 0, 0]); }   // bracelets
  // collar: turquoise disc with gold rings
  B.cyl(0.92, 0.2, turq, 0, S.seatTop + 2.55, -0.52, [0, 0, 0], 28);
  B.cyl(0.95, 0.07, gold, 0, S.seatTop + 2.48, -0.52, [0, 0, 0], 28);
  B.cyl(0.7, 0.07, gold, 0, S.seatTop + 2.64, -0.52, [0, 0, 0], 28);
  // neck, head and face
  B.cyl(0.36, 0.45, skinP, 0, S.seatTop + 2.85, -0.5, [0, 0, 0], 16);
  const hy = S.seatTop + 3.4;
  B.box(0.95, 1.05, 0.98, skinP, 0, hy, -0.46, 0.24);
  B.box(0.17, 0.32, 0.2, skinP, 0, hy - 0.04, 0.08, 0.06);                         // nose
  for (const s of [-1, 1]) {
    B.ball(0.12, white, s * 0.22, hy + 0.12, 0.02, [1.25, 0.62, 0.35]);
    B.ball(0.07, eye, s * 0.22, hy + 0.12, 0.06, [1, 1, 0.45]);
    B.box(0.32, 0.045, 0.05, eye, s * 0.22, hy + 0.27, 0.035, 0.01, [0, 0, s * -0.12]);   // brows
    B.box(0.2, 0.03, 0.03, eye, s * 0.38, hy + 0.1, 0.02, 0.01, [0, 0, s * 0.18]); }    // painted eye-line tails
  B.box(0.32, 0.06, 0.06, lip, 0, hy - 0.28, 0.03, 0.02);
  // false beard: striped gold / lapis
  for (let i = 0; i < 4; i++) B.box(0.22, 0.12, 0.2, i % 2 ? lapis : gold, 0, hy - 0.5 - i * 0.12, -0.08, 0.03);
  // striped headdress: crown block, side wings and two front lappets
  B.box(1.22, 0.5, 1.15, gold, 0, hy + 0.6, -0.5, 0.2);
  for (let i = 0; i < 5; i++) B.box(1.235, 0.05, 1.165, lapis, 0, hy + 0.42 + i * 0.09, -0.5, 0.02);
  for (const s of [-1, 1]) {
    B.box(0.3, 1.05, 0.95, gold, s * 0.65, hy + 0.05, -0.6, 0.08);
    for (let i = 0; i < 6; i++) B.box(0.31, 0.06, 0.96, lapis, s * 0.65, hy - 0.4 + i * 0.17, -0.6, 0.02);
    B.box(0.34, 1.25, 0.22, gold, s * 0.66, hy - 0.62, -0.18, 0.06);
    for (let i = 0; i < 7; i++) B.box(0.35, 0.065, 0.225, lapis, s * 0.66, hy - 1.18 + i * 0.17, -0.18, 0.02); }
  B.box(0.18, 0.28, 0.12, gold, 0, hy + 0.72, 0.1, 0.04);   // brow ornament
  const g = B.done();
  // glyph panels on both sides of the throne
  for (const s of [-1, 1]) { const p = glyphPanel(1.6, 2.0, 7 + s); p.position.set(s * 1.303, S.baseH + 1.25, -0.75); p.rotation.y = s * Math.PI / 2; g.add(p); }
  return g; };

// ---------------------------------------------------------------- THE SLEDGE
/** the wooden sledge (origin = centre on the sand, runners along z), with the statue lashed on top */
export const sledge = () => {
  const B = new Builder(), Q = SLEDGE;
  const wood = paintedWood({ base: COL.wood, metres: 1.2, width: 0.18, len: 1.8, grain: 1.4, edge: 0.25, nails: true, variation: 0.1 });
  const dark = paintedWood({ base: COL.woodDark, metres: 1.2, width: 0.18, len: 0, grain: 1.2 });
  for (const s of [-1, 1]) { const x = s * Q.gauge / 2;
    B.box(Q.runnerW, Q.runnerH, Q.length, wood, x, Q.runnerH / 2, Q.front - Q.length / 2, 0.06);
    // curled front tip in 3 pieces
    B.box(Q.runnerW, Q.runnerH, 0.6, wood, x, Q.runnerH / 2 + 0.1, Q.front + 0.25, 0.06, [-0.35, 0, 0]);
    B.box(Q.runnerW, Q.runnerH * 0.9, 0.5, wood, x, Q.runnerH / 2 + 0.38, Q.front + 0.6, 0.06, [-0.85, 0, 0]);
    B.box(Q.runnerW, Q.runnerH * 0.8, 0.32, wood, x, Q.runnerH / 2 + 0.68, Q.front + 0.7, 0.06, [-1.45, 0, 0]); }
  for (let i = 0; i < Q.beams; i++) { const z = Q.front - 0.6 - i * ((Q.length - 1.2) / (Q.beams - 1)); B.box(Q.gauge + 0.6, Q.beamH, 0.3, dark, 0, Q.beamY, z, 0.04); }
  B.box(Q.gauge + 1.2, 0.3, 0.3, dark, 0, 0.62, Q.towBeamZ, 0.05);   // tow beam (ends at ±1.8: the tow ropes are drawn every frame, crew.ts)
  const g = B.done();
  const st = colossus(); st.position.set(0, Q.deck, -0.2); g.add(st);
  // lashing: 4 turns around the base slab, and 4 tow ropes forward along the sand
  const R = new Ropes(), y0 = Q.deck + 0.05, hw = STATUE.baseW / 2 + 0.03, hd = STATUE.baseD / 2 + 0.03;
  for (let i = 0; i < 4; i++) { const z = -1.4 + i * 0.95 - 0.2;
    R.line([new THREE.Vector3(-hw - 0.15, Q.beamY, z), new THREE.Vector3(-hw, y0 + 0.3, z), new THREE.Vector3(0, STATUE.baseH + Q.deck + 0.03, z), new THREE.Vector3(hw, y0 + 0.3, z), new THREE.Vector3(hw + 0.15, Q.beamY, z)], 0.035); }
  R.line([new THREE.Vector3(-hw, y0 + 0.2, hd - 0.2), new THREE.Vector3(0, y0 + 0.25, hd + 0.0), new THREE.Vector3(hw, y0 + 0.2, hd - 0.2)], 0.035);
  g.add(R.mesh(ropeMat(COL.rope, { sway: 0 })));
  return g; };

// ---------------------------------------------------------------- THE BACKDROP
/** tomb cliff with a dark doorway, low dunes and two pyramids in the haze */
const backdrop = () => {
  const g = new THREE.Group(), stone = paintedStone({ base: "#dcae82", metres: 34, cracks: 9, seed: 9 }), B = new Builder(), R = rnd(21);
  // cliff: a ragged wall of stacked blocks, higher in the middle
  for (let i = 0; i < 26; i++) { const x = -170 + i * 13 + R() * 4, h = 14 + 14 * Math.sin((i / 25) * Math.PI) + 6 * R(), d = 18 + 10 * R();
    B.box(14 + 6 * R(), h, d, stone, x, h / 2 - 1, CLIFF_Z - d / 2 - R() * 6, 1.2, [0, (R() - 0.5) * 0.2, 0]);
    B.box(10 + 5 * R(), h * 0.35, 8, stone, x + 3, h * 0.17, CLIFF_Z + 6 + R() * 4, 1.0, [0, (R() - 0.5) * 0.4, 0]); }
  // the tomb doorway: dark plum (never black), with jambs and a lintel
  const door = mt("#3b2433"); B.box(11, 15, 1, door, -18, 7.5 + 6, CLIFF_Z + 0.6, 0.1);
  B.box(2.6, 17, 2.4, stone, -25, 8.5 + 6, CLIFF_Z + 1, 0.2); B.box(2.6, 17, 2.4, stone, -11, 8.5 + 6, CLIFF_Z + 1, 0.2); B.box(17, 3, 3, stone, -18, 23 + 1, CLIFF_Z + 1.4, 0.2);
  // ramp up to the doorway
  B.box(9, 1, 40, stone, -18, 4.6, CLIFF_Z + 18, 0.3, [0.24, 0, 0]);
  g.add(B.done(false));
  // dunes: big squashed spheres in lighter sand
  const dune = paintedSand({ base: "#efcd9a", metres: 40, seed: 31, ripples: 18, pebbles: 0 });
  const D: [number, number, number, number][] = [[-80, -70, 50, 6], [70, -60, 60, 7], [150, -150, 80, 12], [-160, -170, 90, 14], [20, -260, 120, 16], [-60, 40, 50, 4], [90, 30, 60, 5]];
  for (const [x, z, r, h] of D) { const m = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), dune); m.scale.set(r, h, r * 0.7); m.position.set(x, -0.3, z); m.receiveShadow = true; m.userData.noInk = true; g.add(m); }
  // pyramids in the haze
  for (const [x, z, h] of PYRAMIDS) { const m = new THREE.Mesh(new THREE.ConeGeometry(h * 0.78, h, 4), mt("#e8c08e")); m.position.set(x, h / 2 - 0.5, z); m.rotation.y = Math.PI / 4 + 0.15; m.userData.noInk = true; g.add(m); }
  return g; };

// ---------------------------------------------------------------- THE WHOLE SET
export type DesertSet = { root: THREE.Group; sledge: THREE.Group; inked: THREE.Group; pennants: Pennant[]; wet: THREE.Mesh; groundJug: THREE.Object3D; walls: THREE.Mesh[] };
export const buildDesert = (): DesertSet => {
  const root = new THREE.Group(), inked = new THREE.Group(); root.add(inked);
  // ground: a big plane of painted sand; far away it rises gently into the dunes
  const G = new THREE.PlaneGeometry(900, 900, 90, 90); G.rotateX(-Math.PI / 2); const p = G.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), d = Math.hypot(x, z - 10); p.setY(i, d < 40 ? 0 : 0.8 * Math.sin(x * 0.03) * Math.cos(z * 0.025) * Math.min(1, (d - 40) / 60)); }
  G.computeVertexNormals();
  const ground = new THREE.Mesh(G, paintedSand()); ground.receiveShadow = true; ground.userData.noInk = true; root.add(ground);
  // the sledge with the colossus
  const sl = sledge(); inked.add(sl);
  // dry sand piled in front of each runner (row 4) and the sledge's ruts behind it
  const sand = paintedSand({ base: "#e4bb82", metres: 2, seed: 13, ripples: 8, pebbles: 40 });
  const walls: THREE.Mesh[] = [];
  /* the pile is a RIDGE of dry sand (unit height, scale.y = wallHeight(F) in crew.ts): steep face against the runner tip, long gentle slope forward, lumpy crest.
     A half sphere read as an egg or a loaf of bread. */
  const ridge = (seed: number) => { const g = new THREE.PlaneGeometry(1.5, 0.95, 48, 30); g.rotateX(-Math.PI / 2); const p = g.attributes.position, R = rnd(seed);
    const ph = [R() * 6, R() * 6, R() * 6];
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i) + 0.12, ax = Math.max(0, 1 - Math.pow(Math.abs(x) / 0.72, 2.6));
      const across = z < 0 ? Math.exp(-((z / 0.1) ** 2)) : Math.exp(-((z / 0.32) ** 2)), lump = 1 + 0.18 * Math.sin(x * 11 + ph[0]) + 0.1 * Math.sin(x * 23 + ph[1]) + 0.08 * Math.sin(z * 19 + ph[2]);
      p.setY(i, Math.max(0, ax * across * lump)); }
    g.computeVertexNormals(); return g; };
  for (const s of [-1, 1]) { const m = new THREE.Mesh(ridge(70 + s), ground.material); m.scale.set(1, 0.42, 1); walls.push(m); m.position.set(s * SLEDGE.gauge / 2, -0.012, SLEDGE.front + 0.78);   /* the ground's own material (world-space box UV) and its flat skirt just under the sand: no seam */ m.receiveShadow = true; m.castShadow = true; m.userData.noInk = true; root.add(m);
    const rut = decal(0.55, 14, "#8f6a52", 0.45, 40 + s); rut.position.set(s * SLEDGE.gauge / 2, 0.04, SLEDGE.front - SLEDGE.length - 7); root.add(rut); }
  // the wet strip in front of the left runner
  const wet = decal(WET.w, WET.z1 - WET.z0, "#b08c7c", 0.75, 3); (wet.material as THREE.MeshStandardMaterial).roughness = 0.3;
  // glints of standing water on the wet strip (emissive specks: they read as WET, not as a shadow)
  { const Rg = rnd(91), gm = new THREE.MeshBasicMaterial({ color: "#eaf4ff", transparent: true, opacity: 0.7, depthWrite: false }), gg = new THREE.Group();
    for (let i = 0; i < 40; i++) { const d = new THREE.Mesh(new THREE.CircleGeometry(0.014 + 0.026 * Rg(), 10), gm); d.rotation.x = -Math.PI / 2; d.scale.set(1, 0.45 + 0.4 * Rg(), 1);
      d.position.set(WET.x + (Rg() - 0.5) * WET.w * 0.7, 0.05, WET.z0 + 0.3 + Rg() * (WET.z1 - WET.z0 - 0.6)); d.userData.noInk = true; gg.add(d); } root.add(gg); } wet.position.set(WET.x, 0.04, (WET.z0 + WET.z1) / 2); root.add(wet);
  const wet2 = decal(0.55, 1.4, "#7c5c54", 0.5, 4); wet2.position.set(WET.x + 0.1, 0.045, WET.z1 - 0.4); root.add(wet2);
  // foreground: the jug lying near the wet strip, a rope coil, a basket
  const j = jug(); j.position.set(JUG_AT[0], 0, JUG_AT[1]); j.rotation.y = 0.6; inked.add(j); contactShadow(root, JUG_AT[0], 0, JUG_AT[1], 0.22, 0.22, 0.5);
  const coil = new Ropes(); coil.coil([-0.15, 0, 8.7], 0.42, 6, 0.035); inked.add(coil.mesh(ropeMat(COL.rope, { sway: 0 })));
  const bk = basket(); bk.position.set(-3.05, 0, 8.3); inked.add(bk);
  // work-site dressing
  const W1 = tub(); W1.position.set(BARRELS_AT[0], 0, BARRELS_AT[1]); inked.add(W1);
  const W2 = tub(0.75, 0.38); W2.position.set(BARRELS_AT[0] + 0.95, 0, BARRELS_AT[1] - 0.35); inked.add(W2);
  const ws = signPost("WATER", undefined, 1.55); ws.position.set(BARRELS_AT[0] + 1.35, 0, BARRELS_AT[1] + 0.5); ws.rotation.y = -0.15; inked.add(ws);
  const R = rnd(77);
  const jars: [number, number, number, string][] = [[-3.5, 6.1, 0.75, COL.clay], [-3.05, 6.75, 0.55, COL.clayDark], [-3.9, 6.9, 0.6, COL.clayLight], [2.55, 2.4, 0.7, COL.clay], [2.2, 3.1, 0.55, COL.clayDark], [-4.4, -1.6, 0.8, COL.clay]];
  jars.forEach(([x, z, h, c], i) => { const q = jar(h, c, i % 2 ? COL.lapis : COL.turq); q.position.set(x, 0, z); q.rotation.y = R() * 6; inked.add(q); });
  const ro = rollers(5, 3.4); ro.position.set(-5.4, 0, 3.4); ro.rotation.y = 0.25; inked.add(ro);
  const ro2 = rollers(3, 3.0, 9); ro2.position.set(7.2, 0, -3.5); ro2.rotation.y = -0.5; inked.add(ro2);
  const wsign = signPost("WET", 1, 1.3); wsign.position.set(WET_SIGN_AT[0], 0, WET_SIGN_AT[1]); wsign.rotation.y = 0.35; inked.add(wsign);   /* row 7: the sign stuck by the strip */
  const tomb = signPost("TOMB", -1); tomb.position.set(TOMB_SIGN_AT[0], 0, TOMB_SIGN_AT[1]); tomb.rotation.y = 0.25; inked.add(tomb);
  const pennants: Pennant[] = [];
  for (const [x, z, c] of [[-3.4, -4.5, COL.red], [4.4, -2.6, COL.blue], [-12, -18, COL.blue], [11, -22, COL.red]] as [number, number, string][]) { const pn = pennant(x < -5 || x > 5 ? 5 : 4.2, c, COL.gold); pn.position.set(x, 0, z); pn.rotation.y = 1.2; inked.add(pn); pennants.push(pn); }
  for (const [x, z, r, s] of [[-7.5, 1.0, 0.7, 3], [8.5, 5.5, 0.55, 4], [-9, -9, 1.2, 5], [12, -12, 0.9, 6], [-2.6, 11.5, 0.35, 8]] as [number, number, number, number][]) { const b = boulder(r, "#c99464", s); b.position.set(x, 0, z); inked.add(b); }
  // palms: two clusters (green against the sand and the sky)
  for (const [x, z, h, s] of [[8.5, -15, 10, 3], [11, -18, 8.5, 4], [7, -20, 11, 5], [-8, -9, 8, 9], [-10.5, -11, 9.5, 10], [-6.5, -13, 7, 11], [-22, -30, 8, 6], [-26, -27, 9, 7], [-19, -34, 6.5, 8]] as [number, number, number, number][]) { const pl = palm(h, s); pl.position.set(x, 0, z); root.add(pl); }
  root.add(backdrop());
  root.traverse((o) => { if ((o as THREE.Mesh).isMesh && !(o as THREE.Mesh).material) return; if ((o as THREE.Mesh).isMesh) (o as THREE.Mesh).receiveShadow = true; });
  return { root, sledge: sl, inked, pennants, wet, groundJug: j, walls };
};

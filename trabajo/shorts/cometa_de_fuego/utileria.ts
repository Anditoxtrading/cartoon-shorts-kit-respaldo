// Cometa de fuego · PROPS: the Korean shield kite (bangpae-yeon) with its round hole, the straw dummy that burns under it, the reel
// and the line, the oil jar, the white horse (a flat 2D card in the kit's style), the night sky's stars, the falling star.
// Sizes: the kite is "the biggest in the kingdom" (2.4 × 3.2 m); the reel ×1.6 so it reads in a medium shot (MEJORAS 19).
import * as THREE from "three";
import { inkOutline } from "../../kit/ink";
import { fire, type Fire } from "./fuego";

const INK = "#321D26";
const canvasTex = (w: number, h: number, draw: (c: CanvasRenderingContext2D) => void) => { const cv = document.createElement("canvas"); cv.width = w; cv.height = h; draw(cv.getContext("2d")!); const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
const flat = (c: string, r = 0.8, metal = 0) => new THREE.MeshStandardMaterial({ color: c, roughness: r, metalness: metal });
const BAMBOO = flat("#b89a5a", 0.6);

// ---------------------------------------------------------------------------------------------- the kite
export const KITE = { w: 2.4, h: 3.2, hole: 0.42 };
/** the paper of the kite (bangpae-yeon): white hanji; at the top a three-colour swirl (red, blue, yellow: never a lone red disc, which
 *  would read as a flag), side bands in blue, a striped saekdong skirt (red, yellow, green, blue, white), the round hole cut out */
const kitePaper = () => canvasTex(512, 683, (c) => {
  const W = 512, H = 683; c.fillStyle = "#f6f0e2"; c.fillRect(0, 0, W, H);
  for (let i = 0; i < 2200; i++) { c.fillStyle = `rgba(200,180,140,${Math.random() * 0.08})`; c.fillRect(Math.random() * W, Math.random() * H, 2 + Math.random() * 6, 1); } // fibres
  // the swirl: three commas round a centre
  const cx = W / 2, cy = H * 0.17, R = W * 0.15, cols = ["#d42a26", "#1f4f9a", "#f2c230"];
  for (let k = 0; k < 3; k++) { const a = (k * 2 * Math.PI) / 3; c.fillStyle = cols[k]; c.beginPath(); c.moveTo(cx, cy); c.arc(cx, cy, R, a, a + (2 * Math.PI) / 3); c.closePath(); c.fill();
    const mx = cx + Math.cos(a + (2 * Math.PI) / 3) * R / 2, my = cy + Math.sin(a + (2 * Math.PI) / 3) * R / 2; c.beginPath(); c.arc(mx, my, R / 2, 0, 7); c.fill(); }
  c.strokeStyle = INK; c.lineWidth = 6; c.beginPath(); c.arc(cx, cy, R, 0, 7); c.stroke();
  // side bands and the striped skirt
  c.fillStyle = "#1f4f9a"; c.fillRect(0, 0, W * 0.06, H * 0.78); c.fillRect(W * 0.94, 0, W * 0.06, H * 0.78);
  ["#d42a26", "#f2c230", "#2a8a4a", "#1f4f9a", "#f6f0e2"].forEach((col, k) => { c.fillStyle = col; c.fillRect(0, H * (0.78 + k * 0.044), W, H * 0.044 + 1); });
  c.strokeStyle = INK; c.lineWidth = 10; c.strokeRect(5, 5, W - 10, H - 10);
  // the hole: transparent, with an ink ring round it
  c.globalCompositeOperation = "destination-out"; c.beginPath(); c.arc(W / 2, H * 0.5, W * KITE.hole / 2, 0, 7); c.fill(); c.globalCompositeOperation = "source-over";
  c.strokeStyle = INK; c.lineWidth = 9; c.beginPath(); c.arc(W / 2, H * 0.5, W * KITE.hole / 2 + 3, 0, 7); c.stroke(); });
export type Kite = { g: THREE.Group; anchor: THREE.Vector3; dummy: THREE.Group; flame: Fire; sparks: THREE.Points; tick: (f: number, burn: number) => void };
/** the kite faces +z (towards the flyer), tilted back 25°; `anchor` (local) = where the bridle meets the line; the dummy hangs below */
export function kite(): Kite {
  const g = new THREE.Group(), face = new THREE.Group(); g.add(face); face.rotation.x = -0.42;
  const paper = new THREE.Mesh(new THREE.PlaneGeometry(KITE.w, KITE.h), new THREE.MeshStandardMaterial({ map: kitePaper(), alphaTest: 0.5, side: THREE.DoubleSide, roughness: 0.85 }));
  paper.castShadow = true; face.add(paper);
  const stick = (ax: number, ay: number, bx: number, by: number, r = 0.022) => { const a = new THREE.Vector3(ax, ay, -0.03), b = new THREE.Vector3(bx, by, -0.03), m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, a.distanceTo(b), 6), BAMBOO);
    m.position.copy(a).lerp(b, 0.5); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.clone().sub(a).normalize()); face.add(m); };
  const w = KITE.w / 2, h = KITE.h / 2; stick(0, -h, 0, h); stick(-w, h, w, h, 0.028); stick(-w, 0, w, 0); stick(-w, h, w, -h); stick(w, h, -w, -h);
  // the bridle: three strings from the frame to a knot in front
  const knot = new THREE.Vector3(0, -0.2, 1.1); const S = flat("#efe6d0", 0.9);
  for (const p of [new THREE.Vector3(-w * 0.9, h * 0.9, 0), new THREE.Vector3(w * 0.9, h * 0.9, 0), new THREE.Vector3(0, -h * 0.55, 0)]) {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, p.distanceTo(knot), 4), S); m.position.copy(p).lerp(knot, 0.5); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), knot.clone().sub(p).normalize()); face.add(m); }
  // the straw dummy on a cord under the kite: a bundle body tied at the waist, a round head, a cross-bar of arms, two bound legs
  const dummy = new THREE.Group(); dummy.position.set(0, -h - 2.6, 0.3); g.add(dummy);
  const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 2.0, 4), flat("#6a5030", 1)); cord.position.set(0, -h - 1.2, 0.15); cord.rotation.x = 0.12; g.add(cord);
  const straw = flat("#d8b868", 0.95), rope = flat("#6a4a28", 1);
  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.3, 0.9, 10), straw); dummy.add(body);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 8), straw); head.position.y = 0.62; dummy.add(head);
  const arms = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 1.2, 6), straw); arms.rotation.z = Math.PI / 2; arms.position.y = 0.25; dummy.add(arms);
  for (const s of [-1, 1]) { const l = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.06, 0.7, 6), straw); l.position.set(s * 0.12, -0.75, 0); dummy.add(l); }
  for (const y of [-0.1, 0.42, 0.25]) { const b = new THREE.Mesh(new THREE.TorusGeometry(y === 0.25 ? 0.09 : 0.25, 0.025, 4, 16), rope); b.rotation.x = Math.PI / 2; b.position.y = y; if (y === 0.25) { b.rotation.set(0, 0, Math.PI / 2); b.position.x = 0.45; } dummy.add(b); }
  inkOutline(g, { width: 0.02, min: 1.4, max: 4 });
  const flame = fire(2.4, 1.5, { tongues: 6, glow: 0.45, smoke: true, smokeH: 10 }); flame.g.position.y = -0.45; dummy.add(flame.g);
  // sparks: little bright points flying up and off from the burning dummy
  const NS = 90, sg = new THREE.BufferGeometry(); sg.setAttribute("position", new THREE.BufferAttribute(new Float32Array(NS * 3), 3));
  const sparks = new THREE.Points(sg, new THREE.PointsMaterial({ color: "#ffc070", size: 0.07, transparent: true, opacity: 0.95, blending: THREE.AdditiveBlending, depthWrite: false })); sparks.frustumCulled = false; dummy.add(sparks);
  const tick = (f: number, burn: number) => { flame.tick(f); flame.power(burn); sparks.visible = burn > 0.05; const p = sg.attributes.position as THREE.BufferAttribute, t = f / 30;
    for (let i = 0; i < NS; i++) { const k = (t * 0.7 + i / NS) % 1, a = i * 2.39; p.setXYZ(i, Math.cos(a) * (0.2 + k * 1.4) + Math.sin(t + i) * 0.2, k * 3.0 - 0.4, Math.sin(a) * (0.2 + k * 1.2)); } p.needsUpdate = true;
    // the kite rocks in the wind, the dummy swings
    face.rotation.z = 0.07 * Math.sin(t * 1.3) + 0.03 * Math.sin(t * 3.1); dummy.rotation.z = 0.12 * Math.sin(t * 1.1 + 0.6); dummy.rotation.x = 0.06 * Math.sin(t * 0.9); };
  tick(0, 1);
  return { g, anchor: knot.clone().applyAxisAngle(new THREE.Vector3(1, 0, 0), -0.42), dummy, flame, sparks, tick };
}

// ---------------------------------------------------------------------------------------------- the reel and the line
/** the Korean reel (eollae): two square ends of four spokes, four bars between them with the line wound round, a long handle through */
export function reel(): THREE.Group {
  const g = new THREE.Group(), W = flat("#8a5a2e", 0.6), L = 0.48, R = 0.2;
  const ax = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, L + 0.36, 8), W); ax.rotation.z = Math.PI / 2; g.add(ax);
  for (const s of [-1, 1]) for (let k = 0; k < 4; k++) { const sp = new THREE.Mesh(new THREE.BoxGeometry(0.04, R * 2, 0.04), W); sp.position.x = (s * L) / 2; sp.rotation.x = (k * Math.PI) / 4; g.add(sp); }
  for (let k = 0; k < 4; k++) { const a = (k * Math.PI) / 2 + Math.PI / 4, b = new THREE.Mesh(new THREE.BoxGeometry(L, 0.035, 0.035), W); b.position.set(0, Math.cos(a) * R * 0.9, Math.sin(a) * R * 0.9); g.add(b); }
  const wound = new THREE.Mesh(new THREE.CylinderGeometry(R * 0.5, R * 0.5, L - 0.08, 4), flat("#cdb88a", 0.9)); wound.rotation.set(Math.PI / 4, 0, Math.PI / 2); g.add(wound);
  for (const s of [-1, 1]) { const k = new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 6), W); k.position.x = (s * (L + 0.36)) / 2; g.add(k); }
  inkOutline(g, { width: 0.012, min: 1.2, max: 3 }); return g;
}
/** the line from a to b, sagging a little (a smooth arc), as a thin pale tube; call set(a, b) every frame */
export function line(): { mesh: THREE.Mesh; set: (a: THREE.Vector3, b: THREE.Vector3, sag?: number) => void } {
  const mat = flat("#f4efe2", 0.7); mat.emissive.set("#3a3428"); const mesh = new THREE.Mesh(new THREE.BufferGeometry(), mat); mesh.frustumCulled = false;
  const set = (a: THREE.Vector3, b: THREE.Vector3, sag = 0.06) => { const mid = a.clone().lerp(b, 0.5); mid.y -= a.distanceTo(b) * sag;
    const c = new THREE.QuadraticBezierCurve3(a, mid, b); mesh.geometry.dispose(); mesh.geometry = new THREE.TubeGeometry(c, 80, 0.012, 5, false); };
  return { mesh, set };
}

// ---------------------------------------------------------------------------------------------- the oil jar
/** a grey Silla stoneware jar with a short neck and two little lugs */
export function jar(): THREE.Group {
  const g = new THREE.Group(); const prof = [[0.001, 0], [0.16, 0.0], [0.26, 0.12], [0.3, 0.3], [0.24, 0.5], [0.12, 0.6], [0.11, 0.7], [0.14, 0.74]].map(([r, y]) => new THREE.Vector2(r * 1.4, y * 1.4));
  const b = new THREE.Mesh(new THREE.LatheGeometry(prof, 24), flat("#6e6a66", 0.5)); b.castShadow = true; g.add(b);
  for (let k = 0; k < 3; k++) { const r = new THREE.Mesh(new THREE.TorusGeometry(0.36 + k * 0.03, 0.008, 4, 24), flat("#4a4644", 0.6)); r.rotation.x = Math.PI / 2; r.position.y = 0.4 + k * 0.1; g.add(r); }
  inkOutline(g, { width: 0.012, min: 1.2, max: 3 }); return g;
}

// ---------------------------------------------------------------------------------------------- the white horse (a 2D card)
/** a white horse in profile, drawn in the kit's style (white shapes, plum ink, a round eye with a highlight), a red ribbon on the neck
 *  and a red bridle. A flat card 2.6 m long that turns round y to face the lens (it keeps its profile); `dir` = +1 head to the right. */
export function horse(): { g: THREE.Group; card: THREE.Mesh; face: (camX: number, camZ: number, dir?: 1 | -1) => void } {
  const tex = canvasTex(1024, 800, (c) => {
    c.lineJoin = "round"; c.lineCap = "round"; const ink = (w: number) => { c.strokeStyle = INK; c.lineWidth = w; c.stroke(); };
    const W = "#fbf8f2", S = "#e4e0ea";
    // legs first (behind the body): four tapered legs with dark hooves; the far pair a little shaded
    const leg = (x: number, bend: number, far: boolean) => { c.beginPath(); c.moveTo(x - 30, 470); c.quadraticCurveTo(x - 26 + bend, 600, x - 18, 712); c.lineTo(x + 20, 712); c.quadraticCurveTo(x + 22 + bend, 600, x + 32, 470); c.closePath(); c.fillStyle = far ? S : W; c.fill(); ink(9);
      c.beginPath(); c.moveTo(x - 22, 712); c.lineTo(x + 24, 712); c.lineTo(x + 26, 742); c.lineTo(x - 24, 742); c.closePath(); c.fillStyle = "#4a3a40"; c.fill(); ink(8); };
    leg(300, -10, true); leg(640, 8, true); leg(250, 6, false); leg(690, -6, false);
    // the tail: a long flowing silver-grey sweep (well away from the legs)
    c.beginPath(); c.moveTo(196, 330); c.bezierCurveTo(120, 320, 70, 420, 96, 560); c.bezierCurveTo(130, 500, 150, 430, 210, 380); c.closePath(); c.fillStyle = "#c8c6d2"; c.fill(); ink(9);
    // the body: one big rounded barrel, the chest forward, the rump round
    c.beginPath(); c.moveTo(200, 330); c.bezierCurveTo(190, 250, 300, 230, 420, 250); c.bezierCurveTo(560, 270, 650, 240, 720, 270); c.bezierCurveTo(770, 300, 770, 420, 720, 480);
    c.bezierCurveTo(600, 520, 360, 520, 250, 490); c.bezierCurveTo(200, 470, 190, 400, 200, 330); c.closePath(); c.fillStyle = W; c.fill(); ink(11);
    // the neck and the head (to the right): a strong arched neck, a long head with a soft muzzle
    c.beginPath(); c.moveTo(660, 280); c.bezierCurveTo(700, 190, 760, 120, 820, 110); c.bezierCurveTo(870, 105, 900, 150, 935, 230); c.bezierCurveTo(950, 265, 935, 290, 900, 285);
    c.bezierCurveTo(860, 280, 840, 250, 815, 245); c.bezierCurveTo(790, 300, 770, 380, 740, 440); c.closePath(); c.fillStyle = W; c.fill(); ink(11);
    // the mane: grey tufts along the top of the neck
    c.beginPath(); c.moveTo(800, 108); for (let i = 0; i < 6; i++) { const t = i / 6, x = 800 - t * 140, y = 108 + t * 170; c.quadraticCurveTo(x - 46, y + 6, x - 22, y + 34); } c.lineTo(670, 300); c.bezierCurveTo(700, 200, 750, 130, 800, 108); c.closePath(); c.fillStyle = "#b8b6c4"; c.fill(); ink(8);
    // the ear, the eye (kit O with a highlight), the nostril, the mouth line
    c.beginPath(); c.moveTo(828, 112); c.lineTo(842, 60); c.lineTo(860, 118); c.closePath(); c.fillStyle = W; c.fill(); ink(8);
    c.beginPath(); c.arc(862, 170, 17, 0, 7); c.fillStyle = INK; c.fill(); c.beginPath(); c.arc(868, 164, 6, 0, 7); c.fillStyle = "#ffffff"; c.fill();
    c.beginPath(); c.ellipse(922, 250, 8, 5, 0.4, 0, 7); c.fillStyle = INK; c.fill();
    c.beginPath(); c.moveTo(895, 278); c.quadraticCurveTo(912, 282, 925, 274); ink(6);
    // the red bridle and the red ribbon round the neck with two hanging ends
    c.strokeStyle = "#c8282a"; c.lineWidth = 12; c.beginPath(); c.moveTo(826, 128); c.quadraticCurveTo(836, 200, 872, 236); c.stroke();
    c.beginPath(); c.moveTo(872, 222); c.quadraticCurveTo(905, 226, 942, 246); c.stroke(); c.beginPath(); c.moveTo(874, 236); c.quadraticCurveTo(882, 268, 896, 282); c.stroke();
    c.beginPath(); c.moveTo(720, 205); c.quadraticCurveTo(760, 250, 790, 262); c.lineWidth = 22; c.stroke();
    c.fillStyle = "#c8282a"; c.beginPath(); c.moveTo(760, 245); c.lineTo(742, 330); c.lineTo(766, 322); c.lineTo(776, 250); c.closePath(); c.fill(); ink(5);
    // a soft shade under the belly
    c.fillStyle = "rgba(170,160,190,.35)"; c.beginPath(); c.ellipse(470, 485, 230, 26, 0, 0, 7); c.fill();
  });
  const card = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 2.03), new THREE.MeshStandardMaterial({ map: tex, alphaTest: 0.5, side: THREE.DoubleSide, roughness: 0.9 }));
  card.position.y = 2.03 / 2 - 0.04; card.castShadow = true; const g = new THREE.Group(); g.add(card);
  // a soft contact shadow under the hooves (a card's own cast shadow is thin when the sun is behind it)
  { const cv = document.createElement("canvas"); cv.width = 256; cv.height = 64; const c = cv.getContext("2d")!; const gg = c.createRadialGradient(128, 32, 4, 128, 32, 128); gg.addColorStop(0, "rgba(40,40,70,.5)"); gg.addColorStop(1, "rgba(40,40,70,0)");
    c.setTransform(1, 0, 0, 0.25, 0, 24); c.fillStyle = gg; c.fillRect(0, -100, 256, 400); const t = new THREE.CanvasTexture(cv);
    const sh = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 0.7), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false })); sh.rotation.x = -Math.PI / 2; sh.position.set(0.05, 0.03, 0.05); g.add(sh); }
  // transparent canvas outside the drawing: clear the background so alphaTest cuts it (the canvas starts transparent)
  const face = (camX: number, camZ: number, dir: 1 | -1 = 1) => { g.rotation.y = Math.atan2(camX - g.position.x, camZ - g.position.z); card.scale.x = dir; };
  return { g, card, face };
}

// ---------------------------------------------------------------------------------------------- the night sky
/** stars on a big sphere: many faint, some bright, a gentle twinkle; `visible` only at night */
export function stars(n = 2600): { pts: THREE.Points; tick: (f: number, cam: THREE.Camera) => void } {
  const pos = new Float32Array(n * 3), sz = new Float32Array(n), ph = new Float32Array(n); let s = 31;
  const r = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < n; i++) { const u = r() * 2 - 1, a = r() * 6.283, y = 0.04 + Math.abs(u) * 0.96, rr = Math.sqrt(1 - y * y); pos.set([Math.cos(a) * rr * 1300, y * 1300, Math.sin(a) * rr * 1300], i * 3);
    sz[i] = r() < 0.04 ? 7 + r() * 5 : 1.6 + r() * 2.6; ph[i] = r() * 6.28; }
  const geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.BufferAttribute(pos, 3)); geo.setAttribute("size", new THREE.BufferAttribute(sz, 1)); geo.setAttribute("ph", new THREE.BufferAttribute(ph, 1));
  const mat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uT: { value: 0 }, uScale: { value: 1 } },
    vertexShader: `attribute float size, ph; uniform float uT, uScale; varying float vA; void main(){ vA = 0.75 + 0.25 * sin(uT * 2.3 + ph * 7.0); vec4 mv = modelViewMatrix * vec4(position, 1.0); gl_PointSize = size * uScale; gl_Position = projectionMatrix * mv; gl_Position.z = gl_Position.w * 0.9999; }`,
    fragmentShader: `varying float vA; void main(){ vec2 q = gl_PointCoord - 0.5; float d = length(q); float a = smoothstep(0.5, 0.0, d); a += 0.35 * smoothstep(0.08, 0.0, abs(q.x)) * smoothstep(0.5, 0.0, abs(q.y)) + 0.35 * smoothstep(0.08, 0.0, abs(q.y)) * smoothstep(0.5, 0.0, abs(q.x)); gl_FragColor = vec4(vec3(0.92, 0.95, 1.0) * a * vA, a * vA); }` });
  const pts = new THREE.Points(geo, mat); pts.frustumCulled = false; pts.renderOrder = -5;
  const tick = (f: number, cam: THREE.Camera) => { mat.uniforms.uT.value = f / 30; pts.position.copy(cam.position); };
  return { pts, tick };
}
export { fire };

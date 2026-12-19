// Los elefantes de Metelo · PROPS: the dolium (lidded clay jar), the jar raft and its corral, the elephant (an articulated 2D card),
// the scutum and pilum, the fig basket, the drum, the sealed scroll.
import * as THREE from "three";
import { INK } from "../../kit/character/paint";
import { inkOutline } from "../../kit/ink";
import { M, flatMat, log, fenceRing, branches, rnd } from "./mundo";
import { JAR, RAFT, RAFT_W, RAFT_L, DECK, ELE } from "./layout";

export const canvasTex = (w: number, h: number, draw: (c: CanvasRenderingContext2D) => void) => { const cv = document.createElement("canvas"); cv.width = w; cv.height = h; draw(cv.getContext("2d")!); const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };

// ================================================================================================ THE DOLIUM
/** the jar body (lathe): a flat foot, a big round belly, a short neck and a thick lip; y = 0 at the foot */
const jarPts = (): THREE.Vector2[] => [[0.001, 0], [0.2, 0], [0.3, 0.08], [0.41, 0.26], [JAR.r, 0.5], [0.44, 0.7], [0.34, 0.86], [0.2, JAR.neck], [0.2, 1.0], [0.235, 1.03], [0.235, JAR.h - 0.02], [0.18, JAR.h]].map(([r, y]) => new THREE.Vector2(r, y));
export const jarGeo = (() => { let g: THREE.BufferGeometry | null = null; return () => (g ??= new THREE.LatheGeometry(jarPts(), 28)); })();
/** the lid: a clay disc with a knob, tied down with a cord cross (Dion: the jars were stopped so they would float) */
export const lidGeo = (() => { let g: THREE.BufferGeometry | null = null; return () => (g ??= new THREE.LatheGeometry([[0.001, 0.075], [0.06, 0.075], [0.07, 0.05], [0.25, 0.03], [0.255, 0], [0.001, 0]].map(([r, y]) => new THREE.Vector2(r, y)), 24)); })();
export const jarMat = (() => { let m: THREE.MeshStandardMaterial | null = null; return () => (m ??= M.terra()); })();
/** one loose jar (market, beach): body + optional lid + cord; ink outline (it is a prop) */
export function dolium(lidded = true) {
  const g = new THREE.Group(), body = new THREE.Mesh(jarGeo(), jarMat()); body.castShadow = body.receiveShadow = true; g.add(body);
  // a pale painted band round the shoulder
  const band = new THREE.Mesh(new THREE.TorusGeometry(0.405, 0.012, 6, 32), flatMat("#f0d8b0", 0.8)); band.rotation.x = Math.PI / 2; band.position.y = 0.74; g.add(band);
  const lid = new THREE.Mesh(lidGeo(), flatMat("#9a6448", 0.85)); lid.position.y = JAR.h; lid.castShadow = true; lid.visible = lidded; g.add(lid);
  const cord = new THREE.Group(); for (const a of [0, Math.PI / 2]) { const c = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.012, 5, 20, Math.PI), flatMat("#c8aa70", 0.9)); c.rotation.set(0, a, 0); c.position.y = JAR.h - 0.12; c.scale.y = 1.2; cord.add(c); } cord.visible = lidded; g.add(cord);
  inkOutline(g, { width: 0.012, min: 1.2, max: 4 });
  return { g, lid, cord, setLid: (on: boolean) => { lid.visible = cord.visible = on; } };
}

// ================================================================================================ THE RAFT
/** the raft of jars (Dion, Zonaras 8.14): huge jars stopped and tied in rows, kept apart by wooden stays so they would not knock
 *  together, beams across, planks on top; then earth and brush and a fence round it, like a farmyard. Origin = centre at the waterline.
 *  corral(k): 0 = bare planks (row 8-10), 1 = the floating corral (earth, branches, fence). wet(): the jars glisten where wet. */
export function raft() {
  const g = new THREE.Group(), n = RAFT.cols * RAFT.rows, y0 = -JAR.h * RAFT.draft;
  const bodies = new THREE.InstancedMesh(jarGeo(), jarMat(), n), lids = new THREE.InstancedMesh(lidGeo(), flatMat("#9a6448", 0.85), n), o = new THREE.Object3D();
  const jarAt: THREE.Vector3[] = [];
  for (let i = 0; i < RAFT.cols; i++) for (let k = 0; k < RAFT.rows; k++) { const x = (i - (RAFT.cols - 1) / 2) * RAFT.pitch, z = (k - (RAFT.rows - 1) / 2) * RAFT.pitch, id = i * RAFT.rows + k;
    o.position.set(x, y0, z); o.rotation.set(0, rnd() * 6, 0); o.scale.setScalar(1); o.updateMatrix(); bodies.setMatrixAt(id, o.matrix); o.position.y = y0 + JAR.h; o.updateMatrix(); lids.setMatrixAt(id, o.matrix); jarAt.push(new THREE.Vector3(x, y0, z)); }
  bodies.castShadow = bodies.receiveShadow = lids.castShadow = true; g.add(bodies, lids);
  // the wooden stays between the jars at belly height (they keep the jars from knocking together) and the beams across the necks
  const W = M.wood(), stayY = y0 + 0.55, beamY = y0 + JAR.h - 0.02, frame = new THREE.Group(); g.add(frame);
  for (let i = 0; i <= RAFT.cols; i++) { const x = (i - RAFT.cols / 2) * RAFT.pitch; log(frame, new THREE.Vector3(x, stayY, -RAFT_L / 2 + 0.1), new THREE.Vector3(x, stayY, RAFT_L / 2 - 0.1), 0.055, W); }
  for (let k = 0; k <= RAFT.rows; k++) { const z = (k - RAFT.rows / 2) * RAFT.pitch; log(frame, new THREE.Vector3(-RAFT_W / 2 + 0.1, stayY + 0.06, z), new THREE.Vector3(RAFT_W / 2 - 0.1, stayY + 0.06, z), 0.05, W); }
  for (let i = 0; i <= RAFT.cols; i++) { const x = (i - RAFT.cols / 2) * RAFT.pitch; log(frame, new THREE.Vector3(x, beamY, -RAFT_L / 2), new THREE.Vector3(x, beamY, RAFT_L / 2), 0.07, W); }
  // rope lashings where the stays cross (little dark rings)
  const rp = new THREE.InstancedMesh(new THREE.TorusGeometry(0.075, 0.018, 5, 12), flatMat("#a88a58", 0.9), (RAFT.cols + 1) * (RAFT.rows + 1));
  { let c = 0; for (let i = 0; i <= RAFT.cols; i++) for (let k = 0; k <= RAFT.rows; k++) { o.position.set((i - RAFT.cols / 2) * RAFT.pitch, stayY + 0.03, (k - RAFT.rows / 2) * RAFT.pitch); o.rotation.set(Math.PI / 2, 0, 0); o.updateMatrix(); rp.setMatrixAt(c++, o.matrix); } }
  frame.add(rp);
  // the planks: across the beams, small gaps, each a little uneven
  const deck = new THREE.Group(); g.add(deck); const P = M.planks();
  const np = Math.round(RAFT_L / 0.27);
  for (let k = 0; k < np; k++) { const z = -RAFT_L / 2 + (k + 0.5) * (RAFT_L / np), me = new THREE.Mesh(new THREE.BoxGeometry(RAFT_W + (rnd() - 0.5) * 0.2, RAFT.plank, RAFT_L / np - 0.025), P);
    me.position.set((rnd() - 0.5) * 0.08, DECK - RAFT.plank / 2 + (rnd() - 0.5) * 0.012, z); me.rotation.set((rnd() - 0.5) * 0.02, (rnd() - 0.5) * 0.03, 0); me.castShadow = me.receiveShadow = true; deck.add(me); }
  // the farmyard on top: earth (soft lumpy layer), branches with leaves, a log fence with a gap (the ramp side, −z) and a trough
  const yard = new THREE.Group(); g.add(yard); let earthM: THREE.Mesh = null!; const brs: THREE.Object3D[] = [];
  { const geo = new THREE.PlaneGeometry(RAFT_W - 0.25, RAFT_L - 0.25, 24, 32).rotateX(-Math.PI / 2), p = geo.attributes.position;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), edge = Math.min(1, Math.min(RAFT_W / 2 - 0.15 - Math.abs(x), RAFT_L / 2 - 0.15 - Math.abs(z)) / 0.35); p.setY(i, RAFT.earth * Math.max(0.15, edge) + 0.035 * Math.sin(x * 5.1 + z * 3.3) * edge); }
    geo.computeVertexNormals(); earthM = new THREE.Mesh(geo, M.soil()); earthM.position.y = DECK; earthM.receiveShadow = true; earthM.castShadow = true; yard.add(earthM); }
  const floor = (x: number, z: number) => DECK + RAFT.earth;
  for (let i = 0; i < 5; i++) { const b = branches(0.75); b.position.set((rnd() - 0.5) * (RAFT_W - 1.4), floor(0, 0) - 0.05, (rnd() - 0.5) * (RAFT_L - 1.6)); b.rotation.y = rnd() * 6; yard.add(b); brs.push(b); }
  // straw scattered on the earth
  const sw = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.006, 0.006, 0.3, 3), flatMat("#d8c078", 1), 260);
  for (let i = 0; i < 260; i++) { o.position.set((rnd() - 0.5) * (RAFT_W - 0.5), floor(0, 0) + 0.01, (rnd() - 0.5) * (RAFT_L - 0.5)); o.rotation.set(Math.PI / 2, rnd() * 6, 0); o.scale.setScalar(0.6 + rnd()); o.updateMatrix(); sw.setMatrixAt(i, o.matrix); }
  yard.add(sw);
  const fence = new THREE.Group(); yard.add(fence); fenceRing(fence, RAFT_W - 0.2, RAFT_L - 0.2, RAFT.fence, () => floor(0, 0), 1.9, 0.065);
  inkOutline(fence, { width: 0.01, min: 1, max: 3 });
  const corral = (k: number) => { yard.visible = k > 0.5; build(k > 0.5 ? 1 : 0, k > 0.5 ? 1 : 0, k > 0.5 ? 1 : 0); };
  /** row 14, the corral built on the planks: earth spread (0-1), branches laid (0-1, one heap at a time), the fence raised (0-1) */
  const build = (earth: number, br: number, fz: number) => { yard.visible = earth > 0.01 || br > 0.01 || fz > 0.01;
    earthM.visible = earth > 0.01; earthM.scale.set(1, Math.max(0.05, earth), 1); earthM.position.y = DECK - RAFT.earth * (1 - earth) * 0.6; sw.visible = earth > 0.8;
    brs.forEach((b, i) => { const k = Math.min(1, Math.max(0, br * brs.length - i)); b.visible = k > 0.02; b.scale.setScalar(0.75 * (0.5 + 0.5 * k)); });
    fence.visible = fz > 0.01; fence.scale.y = Math.max(0.02, fz); };
  /** the floor where a foot stands: the earth when built, the planks when bare */
  const floorAt = () => (yard.visible && earthM.visible ? DECK + RAFT.earth * earthM.scale.y : DECK);
  return { g, jarAt, deck, yard, frame, corral, build, floorY: floor, floorAt, bodies, lids };
}

// ================================================================================================ THE ELEPHANT
/** the elephant: a 2D card in profile, cut into pieces so it can act (body, four legs, head, ear, eye, trunk, tail).
 *  Card space: +x = where it looks (before `dir`), y up, origin on the ground under the middle of the body. Units: metres.
 *  Turned to the lens around the vertical axis only (`face`); dir −1 mirrors it (a turn passes through the edge, ≥ 6 f). */
export type EleEye = "O" | "wide" | "happy" | "shut" | "side";
export type ElePose = { legs?: [number, number, number, number]; head?: number; trunk?: number; trunkUp?: number; ear?: number; eye?: EleEye; bob?: number; tilt?: number; sit?: number; tail?: number; chew?: number };
const GREY = "#72747a", GREY_D = "#5c5e64", SHADE = "rgba(110,96,130,.28)";
export function elephant(scale = 1) {
  const s = scale * ELE.h / 2.5, g = new THREE.Group(), card = new THREE.Group(); g.add(card); card.scale.setScalar(s); card.rotation.order = "YXZ";
  const ink = (c: CanvasRenderingContext2D, w: number) => { c.strokeStyle = INK; c.lineWidth = w; c.lineJoin = "round"; c.lineCap = "round"; c.stroke(); };
  const PX = 300; // canvas pixels per metre
  const plane = (w: number, h: number, px: number, py: number, z: number, tex: THREE.Texture) => {
    const geo = new THREE.PlaneGeometry(w, h); geo.translate(w / 2 - px, h / 2 - py, 0); // pivot at (px, py) from the bottom-left
    // a painted card: lit by the sun, plus a share of its own colour (emissive) so a grazing sun never turns it into a dark slab
    const me = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: tex, alphaTest: 0.5, side: THREE.DoubleSide, roughness: 0.92, emissive: "#ffffff", emissiveMap: tex, emissiveIntensity: 0.2 })); me.position.z = z; me.castShadow = true; return me; };
  // ---- body: a big round barrel with the high domed back of the forest elephant, round rump, belly line ----
  const BW = 3.3, BH = 1.75;
  const bodyT = canvasTex(BW * PX, BH * PX, (c) => { const X = (m: number) => m * PX, Y = (m: number) => (BH - m) * PX;
    // high shoulder in front, the back sloping down to a round rump, a sagging belly (forest elephant)
    const P = new Path2D(); P.moveTo(X(3.02), Y(0.32)); P.bezierCurveTo(X(3.25), Y(0.6), X(3.28), Y(1.25), X(2.95), Y(1.55)); P.bezierCurveTo(X(2.7), Y(1.74), X(2.2), Y(1.72), X(1.75), Y(1.6));
    P.bezierCurveTo(X(1.3), Y(1.5), X(0.75), Y(1.56), X(0.42), Y(1.3)); P.bezierCurveTo(X(0.08), Y(1.02), X(0.1), Y(0.5), X(0.42), Y(0.3)); P.bezierCurveTo(X(1.0), Y(0.02), X(2.3), Y(0.02), X(3.02), Y(0.32)); P.closePath();
    c.fillStyle = GREY; c.fill(P); c.save(); c.clip(P); c.fillStyle = SHADE; c.beginPath(); c.ellipse(X(1.7), Y(0.1), X(1.5), X(0.36), 0, 0, 7); c.fill();
    c.fillStyle = "rgba(255,250,240,.13)"; c.beginPath(); c.ellipse(X(2.0), Y(1.52), X(0.9), X(0.12), -0.12, 0, 7); c.fill(); c.restore();
    c.strokeStyle = INK; c.lineWidth = 11; c.lineJoin = "round"; c.stroke(P);
    // wrinkles: a few soft folds at the shoulder and the flank, the line of the hind leg on the rump
    c.strokeStyle = "rgba(50,29,38,.45)"; c.lineWidth = 4; for (const [x, y, w] of [[2.75, 1.0, 0.16], [2.82, 0.8, 0.14], [2.7, 0.62, 0.13]]) { c.beginPath(); c.arc(X(x), Y(y), X(w), 2.6, 3.7); c.stroke(); }
    c.beginPath(); c.moveTo(X(0.7), Y(0.45)); c.bezierCurveTo(X(0.55), Y(0.8), X(0.62), Y(1.15), X(0.9), Y(1.3)); c.stroke(); });
  const body = plane(BW, BH, 1.65, 0, 0, bodyT); const bodyPiv = new THREE.Group(); bodyPiv.position.set(0, 0.95, 0); card.add(bodyPiv); bodyPiv.add(body);
  // ---- legs: pillars with toenails; pivot at the top; far pair darker and behind ----
  const legT = (far: boolean) => canvasTex(0.62 * PX, 1.35 * PX, (c) => { const X = (m: number) => m * PX, Y = (m: number) => (1.35 - m) * PX;
    const P = new Path2D(); P.moveTo(X(0.05), Y(1.34)); P.bezierCurveTo(X(0.03), Y(0.9), X(0.09), Y(0.4), X(0.06), Y(0.07)); P.quadraticCurveTo(X(0.31), Y(0.0), X(0.56), Y(0.07)); P.bezierCurveTo(X(0.53), Y(0.4), X(0.59), Y(0.9), X(0.57), Y(1.34)); P.closePath();
    c.fillStyle = far ? GREY_D : GREY; c.fill(P); c.strokeStyle = INK; c.lineWidth = 10; c.lineJoin = "round"; c.stroke(P);
    c.strokeStyle = "rgba(50,29,38,.4)"; c.lineWidth = 4; for (const y of [0.55, 0.62]) { c.beginPath(); c.moveTo(X(0.12), Y(y)); c.quadraticCurveTo(X(0.31), Y(y - 0.05), X(0.5), Y(y)); c.stroke(); }
    c.fillStyle = "#e8e0d4"; for (const x of [0.16, 0.31, 0.46]) { c.beginPath(); c.ellipse(X(x), Y(0.08), X(0.055), X(0.04), 0, 0, 7); c.fill(); c.lineWidth = 3; c.strokeStyle = INK; c.stroke(); } });
  const LEGX = [-1.0, 1.0, -1.15, 0.85]; // far hind, far front, near hind, near front (metres along the body)
  const legs = LEGX.map((x, i) => { const far = i < 2, piv = new THREE.Group(); piv.position.set(x + (far ? 0.12 : 0), 1.28, far ? -0.03 : 0.025); piv.add(plane(0.62, 1.35, 0.31, 1.33, 0, legT(far))); card.add(piv); return piv; });
  // ---- tail ----
  const tailT = canvasTex(0.3 * PX, 1.0 * PX, (c) => { const X = (m: number) => m * PX, Y = (m: number) => (1.0 - m) * PX;
    c.beginPath(); c.moveTo(X(0.12), Y(0.98)); c.quadraticCurveTo(X(0.04), Y(0.5), X(0.13), Y(0.18)); c.lineWidth = 22; c.strokeStyle = INK; c.stroke(); c.lineWidth = 12; c.strokeStyle = GREY; c.stroke();
    c.beginPath(); c.moveTo(X(0.13), Y(0.22)); c.lineTo(X(0.04), Y(0.02)); c.lineTo(X(0.22), Y(0.02)); c.closePath(); c.fillStyle = "#3a2c30"; c.fill(); });
  const tail = new THREE.Group(); tail.position.set(-1.55, 1.95, -0.01); tail.add(plane(0.3, 1.0, 0.12, 0.98, 0, tailT)); card.add(tail);
  // ---- head: domed forehead, cheek, the mouth corner, a short tusk; pivot at the neck ----
  const HW = 1.25, HH = 1.3;
  const headT = canvasTex(HW * PX, HH * PX, (c) => { const X = (m: number) => m * PX, Y = (m: number) => (HH - m) * PX;
    // the domed forehead, the bulge over the eye, the cheek running down into the trunk root, the lower lip
    const P = new Path2D(); P.moveTo(X(0.05), Y(0.95)); P.bezierCurveTo(X(0.1), Y(1.25), X(0.55), Y(1.36), X(0.85), Y(1.2)); P.bezierCurveTo(X(1.12), Y(1.05), X(1.15), Y(0.62), X(1.08), Y(0.25));
    P.lineTo(X(0.82), Y(0.18)); P.bezierCurveTo(X(0.7), Y(0.12), X(0.52), Y(0.14), X(0.46), Y(0.28)); P.bezierCurveTo(X(0.25), Y(0.36), X(0.02), Y(0.55), X(0.05), Y(0.95)); P.closePath();
    c.fillStyle = GREY; c.fill(P); c.save(); c.clip(P); c.fillStyle = "rgba(255,250,240,.14)"; c.beginPath(); c.ellipse(X(0.6), Y(1.12), X(0.32), X(0.1), 0, 0, 7); c.fill(); c.restore();
    c.strokeStyle = INK; c.lineWidth = 10; c.lineJoin = "round"; c.lineCap = "round"; c.stroke(P);
    // the mouth line and the short tusk
    c.beginPath(); c.moveTo(X(0.6), Y(0.28)); c.quadraticCurveTo(X(0.7), Y(0.2), X(0.84), Y(0.24)); c.lineWidth = 5; c.stroke();
    const T = new Path2D(); T.moveTo(X(0.8), Y(0.32)); T.bezierCurveTo(X(0.92), Y(0.2), X(1.04), Y(0.12), X(1.15), Y(0.15)); T.bezierCurveTo(X(1.08), Y(0.22), X(0.98), Y(0.3), X(0.9), Y(0.4)); T.closePath();
    c.fillStyle = "#fbf4e4"; c.fill(T); c.lineWidth = 5; c.stroke(T); });
  const headPiv = new THREE.Group(); headPiv.position.set(1.35, 1.75, 0.012); card.add(headPiv); headPiv.add(plane(HW, HH, 0.15, 0.75, 0, headT));
  // ---- the eye (its own plane so the face can change): kit O with a highlight, a brow stroke ----
  const eyeTex: Record<EleEye, THREE.Texture> = {} as Record<EleEye, THREE.Texture>;
  for (const k of ["O", "wide", "happy", "shut", "side"] as EleEye[]) eyeTex[k] = canvasTex(160, 160, (c) => {
    c.lineCap = "round"; c.strokeStyle = INK; c.fillStyle = INK;
    if (k === "O" || k === "side") { c.beginPath(); c.arc(80, 90, 20, 0, 7); c.fill(); c.fillStyle = "#fff"; c.beginPath(); c.arc(k === "side" ? 86 : 74, 83, 7, 0, 7); c.fill(); c.lineWidth = 7; c.beginPath(); c.moveTo(56, 52); c.quadraticCurveTo(80, 42, 104, 52); c.stroke(); }
    if (k === "wide") { c.fillStyle = "#fff"; c.beginPath(); c.arc(80, 92, 30, 0, 7); c.fill(); c.lineWidth = 6; c.stroke(); c.fillStyle = INK; c.beginPath(); c.arc(84, 92, 11, 0, 7); c.fill(); c.lineWidth = 7; c.beginPath(); c.moveTo(50, 40); c.quadraticCurveTo(76, 22, 108, 36); c.stroke(); }
    if (k === "happy") { c.lineWidth = 9; c.beginPath(); c.arc(80, 100, 20, Math.PI * 1.1, Math.PI * 1.9); c.stroke(); c.lineWidth = 7; c.beginPath(); c.moveTo(56, 56); c.quadraticCurveTo(80, 46, 104, 56); c.stroke(); }
    if (k === "shut") { c.lineWidth = 9; c.beginPath(); c.moveTo(60, 92); c.quadraticCurveTo(80, 100, 100, 92); c.stroke(); } });
  const eye = new THREE.Mesh(new THREE.PlaneGeometry(0.34, 0.34), new THREE.MeshBasicMaterial({ map: eyeTex.O, transparent: true, depthWrite: false })); eye.position.set(0.55, 0.15, 0.03); eye.renderOrder = 2; headPiv.add(eye);
  // ---- ear: the big rounded fan of the African elephant, inner face a little pink; pivot at its front edge (on the head) ----
  const earT = canvasTex(1.0 * PX, 1.25 * PX, (c) => { const X = (m: number) => m * PX, Y = (m: number) => (1.25 - m) * PX;
    const P = new Path2D(); P.moveTo(X(0.92), Y(1.18)); P.bezierCurveTo(X(0.4), Y(1.3), X(0.02), Y(1.0), X(0.05), Y(0.62)); P.bezierCurveTo(X(0.08), Y(0.25), X(0.35), Y(0.02), X(0.62), Y(0.06)); P.bezierCurveTo(X(0.78), Y(0.1), X(0.86), Y(0.3), X(0.9), Y(0.5)); P.closePath();
    c.fillStyle = "#7c7c82"; c.fill(P); c.save(); c.clip(P); c.fillStyle = "rgba(200,130,130,.25)"; c.beginPath(); c.ellipse(X(0.48), Y(0.66), X(0.3), X(0.38), 0.2, 0, 7); c.fill(); c.restore();
    c.strokeStyle = INK; c.lineWidth = 10; c.lineJoin = "round"; c.stroke(P);
    c.strokeStyle = "rgba(50,29,38,.35)"; c.lineWidth = 4; for (const a of [0.5, 0.8, 1.1]) { c.beginPath(); c.moveTo(X(0.85), Y(0.8)); c.quadraticCurveTo(X(0.55), Y(0.6 + a * 0.2), X(0.25), Y(0.3 + a * 0.4)); c.stroke(); } });
  const earPiv = new THREE.Group(); earPiv.position.set(0.12, 0.42, 0.02); headPiv.add(earPiv); earPiv.add(plane(1.0, 1.25, 0.92, 0.95, 0, earT));
  // ---- trunk: a tapered ribbon along a curve (rebuilt each frame), wrinkle bands painted on it, ink edge behind ----
  const TS = 16, TL = 1.45;
  const wrT = canvasTex(64, 512, (c) => { c.fillStyle = GREY; c.fillRect(0, 0, 64, 512); c.strokeStyle = "rgba(50,29,38,.42)"; c.lineWidth = 4; for (let y = 24; y < 512; y += 30) { c.beginPath(); c.moveTo(6, y); c.quadraticCurveTo(32, y + 7, 58, y); c.stroke(); } c.fillStyle = GREY_D; c.fillRect(0, 470, 64, 42); });
  const mkStrip = () => { const geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.BufferAttribute(new Float32Array((TS + 1) * 2 * 3), 3)); const uv = new Float32Array((TS + 1) * 4); for (let i = 0; i <= TS; i++) { uv.set([0, 1 - i / TS, 1, 1 - i / TS], i * 4); } geo.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
    const id: number[] = []; for (let i = 0; i < TS; i++) { const a = i * 2; id.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } geo.setIndex(id); return geo; };
  const trFill = new THREE.Mesh(mkStrip(), new THREE.MeshStandardMaterial({ map: wrT, side: THREE.DoubleSide, roughness: 0.92, emissive: "#ffffff", emissiveMap: wrT, emissiveIntensity: 0.2 })), trInk = new THREE.Mesh(mkStrip(), new THREE.MeshBasicMaterial({ color: INK, side: THREE.DoubleSide }));
  trFill.castShadow = true; trFill.frustumCulled = trInk.frustumCulled = false; trInk.position.z = -0.004; const trunkPiv = new THREE.Group(); trunkPiv.position.set(0.95, 0.05, 0.006); headPiv.add(trunkPiv); trunkPiv.add(trInk, trFill);
  const tip = new THREE.Vector3();
  const setTrunk = (curl: number, up: number) => {
    // centreline: starts pointing down-forward, bends by `curl` (positive curls the tip back towards the mouth), `up` lifts the whole trunk
    const pts: THREE.Vector2[] = []; let a = -Math.PI / 2 + 0.25 + up * 2.4, x = 0, y = 0; pts.push(new THREE.Vector2(0, 0));
    for (let i = 1; i <= TS; i++) { const t = i / TS; a += (curl * 2.6 * t * t + 0.06) / TS * 3; x += Math.cos(a) * (TL / TS); y += Math.sin(a) * (TL / TS); pts.push(new THREE.Vector2(x, y)); }
    const fill = trFill.geometry.attributes.position as THREE.BufferAttribute, ik = trInk.geometry.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i <= TS; i++) { const p = pts[i], q = pts[Math.min(TS, i + 1)], r = pts[Math.max(0, i - 1)], d = new THREE.Vector2(q.x - r.x, q.y - r.y).normalize(), nx = -d.y, ny = d.x;
      const w = 0.17 - 0.1 * (i / TS), wi = w + 0.035;
      fill.setXYZ(i * 2, p.x + nx * w, p.y + ny * w, 0); fill.setXYZ(i * 2 + 1, p.x - nx * w, p.y - ny * w, 0);
      ik.setXYZ(i * 2, p.x + nx * wi, p.y + ny * wi, 0); ik.setXYZ(i * 2 + 1, p.x - nx * wi, p.y - ny * wi, 0); }
    // close the tip of the ink a little past the end
    fill.needsUpdate = ik.needsUpdate = true; trFill.geometry.computeVertexNormals(); trFill.geometry.computeBoundingSphere(); trInk.geometry.computeBoundingSphere();
    tip.set(pts[TS].x, pts[TS].y, 0); };
  setTrunk(0, 0);
  // ---- contact shadow under the feet ----
  { const cv = document.createElement("canvas"); cv.width = 256; cv.height = 64; const c = cv.getContext("2d")!; const gg = c.createRadialGradient(128, 32, 4, 128, 32, 128); gg.addColorStop(0, "rgba(40,30,40,.5)"); gg.addColorStop(1, "rgba(40,30,40,0)");
    c.setTransform(1, 0, 0, 0.25, 0, 24); c.fillStyle = gg; c.fillRect(0, -100, 256, 400); const t = new THREE.CanvasTexture(cv);
    const sh = new THREE.Mesh(new THREE.PlaneGeometry(3.8 * s, 1.4 * s), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 })); sh.rotation.x = -Math.PI / 2; sh.position.y = 0.03; sh.userData.blob = true; g.add(sh); }
  card.traverse((o) => { const m = o as THREE.Mesh; if (m.isMesh && m !== eye) m.castShadow = true; });
  let dir: 1 | -1 = 1;
  /** turn the card to the lens (vertical axis only); `d` = which way it looks in the picture (+1 image right) */
  /** `d` in [−1, 1]: a turn passes through 0 (the card seen edge-on); `roll` tilts it in the picture plane (radians, the raft's list) */
  const face = (cam: THREE.Vector3, d: number = dir, roll = 0) => { g.updateMatrixWorld(); const wp = g.getWorldPosition(new THREE.Vector3()); card.rotation.y = Math.atan2(cam.x - wp.x, cam.z - wp.z) - g.rotation.y; card.rotation.z = roll;
    const m = Math.abs(d) < 0.04 ? 0.04 * (d < 0 ? -1 : 1) : d; card.scale.x = s * m; dir = d >= 0 ? 1 : -1; };
  // the war dress of the captured Carthaginian elephants (row 3): a purple caparison with a gold fringe and a wooden tower on the back
  const dressT = canvasTex(2.4 * PX, 2.0 * PX, (c) => { const X = (m: number) => m * PX, Y = (m: number) => (2.0 - m) * PX;
    const C = new Path2D(); C.moveTo(X(0.2), Y(1.15)); C.quadraticCurveTo(X(1.2), Y(1.32), X(2.2), Y(1.15)); C.lineTo(X(2.05), Y(0.15)); C.quadraticCurveTo(X(1.2), Y(0.02), X(0.35), Y(0.15)); C.closePath();
    c.fillStyle = "#6a2470"; c.fill(C); c.fillStyle = "#e8b840"; for (let x = 0.4; x < 2.05; x += 0.12) { c.beginPath(); c.arc(X(x), Y(0.12), 7, 0, 7); c.fill(); }
    c.strokeStyle = "#e8b840"; c.lineWidth = 12; c.beginPath(); c.moveTo(X(0.35), Y(0.3)); c.quadraticCurveTo(X(1.2), Y(0.18), X(2.05), Y(0.3)); c.stroke(); c.strokeStyle = INK; c.lineWidth = 9; c.stroke(C);
    const T = new Path2D(); T.rect(X(0.65), Y(2.0) + 10, X(1.1), X(0.85)); c.fillStyle = "#8a5a32"; c.fill(T); c.strokeStyle = "#5a3a1e"; c.lineWidth = 6; for (let y = 1.3; y < 2.0; y += 0.17) { c.beginPath(); c.moveTo(X(0.65), Y(y)); c.lineTo(X(1.75), Y(y)); c.stroke(); }
    c.fillStyle = "#6a4222"; for (let x = 0.65; x < 1.75; x += 0.22) c.fillRect(X(x), Y(2.0) + 4, X(0.11), 18); c.strokeStyle = INK; c.lineWidth = 9; c.stroke(T); });
  const dressM = plane(2.4, 2.0, 1.25, 0, 0.02, dressT); dressM.position.y = 0.55; dressM.visible = false; bodyPiv.add(dressM);
  const dress = (on: boolean) => { dressM.visible = on; };
  /** the neck (where a rope is tied), in the world */
  const neck = () => { headPiv.updateMatrixWorld(true); return headPiv.localToWorld(new THREE.Vector3(0.1, -0.35, 0)); };
  const pose = (p: ElePose) => {
    const L = p.legs ?? [0, 0, 0, 0]; legs.forEach((l, i) => (l.rotation.z = L[i]));
    const sit = p.sit ?? 0; bodyPiv.rotation.z = (p.tilt ?? 0) + sit * 0.42; bodyPiv.position.y = 0.95 + (p.bob ?? 0) - sit * 0.55; bodyPiv.position.x = -sit * 0.3;
    // sitting: the hind legs fold forward under the rump, the front legs stay as pillars, the head follows the body up
    if (sit > 0) { legs[0].rotation.z = legs[2].rotation.z = sit * 0.55; legs[0].position.y = legs[2].position.y = 1.28 - sit * 0.95; legs[0].position.x = -0.88 + sit * 0.1; legs[2].position.x = -1.03 + sit * 0.1; legs[0].scale.y = legs[2].scale.y = 1 - 0.35 * sit; }
    else { legs[0].scale.y = legs[2].scale.y = 1; legs[0].position.set(LEGX[0] + 0.12, 1.28 + (p.bob ?? 0), -0.03); legs[2].position.set(LEGX[2], 1.28 + (p.bob ?? 0), 0.025); legs[1].position.y = legs[3].position.y = 1.28 + (p.bob ?? 0); }
    headPiv.rotation.z = (p.head ?? 0) + sit * 0.35; headPiv.position.set(1.35 - sit * 0.15, 1.75 + (p.bob ?? 0) + sit * 0.35, 0.012);
    tail.rotation.z = p.tail ?? 0; tail.position.set(-1.55, 1.95 + (p.bob ?? 0) - sit * 0.9, -0.01);
    earPiv.scale.x = 1 + 0.35 * (p.ear ?? 0); earPiv.rotation.z = -0.25 * (p.ear ?? 0);
    setTrunk(p.trunk ?? 0, p.trunkUp ?? 0);
    (eye.material as THREE.MeshBasicMaterial).map = eyeTex[p.eye ?? "O"];
  };
  pose({});
  /** where the trunk tip is in the world (for leaves, bread, figs) */
  const trunkTip = () => { trunkPiv.updateMatrixWorld(true); return trunkPiv.localToWorld(tip.clone()); };
  return { g, card, face, pose, trunkTip, neck, dress, scale: s };
}

// ================================================================================================ ARMS AND SMALL THINGS
/** the scutum: a tall curved rectangle (a cylinder slice), red, a gilded thunderbolt and wings, a bronze boss; origin at its centre */
export function scutum() {
  const t = canvasTex(256, 384, (c) => { c.fillStyle = "#b8242a"; c.fillRect(0, 0, 256, 384); c.strokeStyle = "#f0c048"; c.lineWidth = 10; c.strokeRect(8, 8, 240, 368);
    c.fillStyle = "#f0c048"; for (const s of [-1, 1]) { c.beginPath(); c.moveTo(128, 192); c.lineTo(128 + s * 100, 120); c.lineTo(128 + s * 70, 176); c.lineTo(128 + s * 104, 250); c.closePath(); c.fill(); }
    c.beginPath(); c.moveTo(118, 40); c.lineTo(140, 150); c.lineTo(120, 150); c.lineTo(138, 344); c.lineTo(110, 220); c.lineTo(130, 220); c.closePath(); c.fill(); });
  const g = new THREE.Group(), geo = new THREE.CylinderGeometry(0.9, 0.9, 1.1, 18, 1, true, -0.38, 0.76);
  const me = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: t, side: THREE.DoubleSide, roughness: 0.6 })); me.position.z = -0.9; me.castShadow = true; g.add(me);
  const boss = new THREE.Mesh(new THREE.SphereGeometry(0.1, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2), flatMat("#c89848", 0.35, 0.8)); boss.rotation.x = Math.PI / 2; boss.position.z = 0.0; g.add(boss);
  inkOutline(g, { width: 0.012, min: 1.2, max: 4 }); return g;
}
/** a pilum or a punting pole: a wooden shaft (and an iron shank on the pilum) along +y from its foot */
export function pole(len = 2.0, iron = 0.6) {
  const g = new THREE.Group(); const sh = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.026, len, 7), M.wood()); sh.position.y = len / 2; sh.castShadow = true; g.add(sh);
  if (iron > 0) { const ir = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.012, iron, 5), flatMat("#4a4a50", 0.4, 0.8)); ir.position.y = len + iron / 2; g.add(ir); const tp = new THREE.Mesh(new THREE.ConeGeometry(0.02, 0.08, 4), flatMat("#4a4a50", 0.4, 0.8)); tp.position.y = len + iron + 0.04; g.add(tp); }
  inkOutline(g, { width: 0.01, min: 1, max: 3 }); return g;
}
/** a wicker basket of figs (purple and green) */
export function figBasket() {
  const g = new THREE.Group(); const b = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.2, 0.22, 16, 1, true), new THREE.MeshStandardMaterial({ color: "#c89a58", roughness: 0.9, side: THREE.DoubleSide })); b.position.y = 0.11; g.add(b);
  const bot = new THREE.Mesh(new THREE.CircleGeometry(0.2, 16).rotateX(-Math.PI / 2), flatMat("#b08848")); bot.position.y = 0.01; g.add(bot);
  for (let i = 0; i < 16; i++) { const f = new THREE.Mesh(new THREE.SphereGeometry(0.055, 10, 8), flatMat(i % 3 ? "#5a2a4a" : "#8a9a4a", 0.6)); const a = rnd() * 6.28, d = rnd() * 0.17; f.position.set(Math.cos(a) * d, 0.2 + rnd() * 0.06, Math.sin(a) * d); f.scale.y = 1.25; g.add(f); }
  inkOutline(g, { width: 0.01, min: 1, max: 3 }); return g;
}
/** a soldier's drum (a tympanum on a strap) or the betting drum with BETS chalked on it */
export function drum(bets = false) {
  const g = new THREE.Group(); const sh = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.42, 20, 1, true), new THREE.MeshStandardMaterial({ color: "#a8402a", roughness: 0.8, side: THREE.DoubleSide })); sh.position.y = 0.21; g.add(sh);
  const skin = new THREE.Mesh(new THREE.CircleGeometry(0.32, 20).rotateX(-Math.PI / 2), flatMat("#e8d4b0", 0.9)); skin.position.y = 0.42; g.add(skin);
  if (bets) { const t = canvasTex(256, 96, (c) => { c.fillStyle = "#a8402a"; c.fillRect(0, 0, 256, 96); c.fillStyle = "#fbf4e4"; c.font = "bold 64px Georgia, serif"; c.textAlign = "center"; c.fillText("BETS", 128, 72); });
    const lab = new THREE.Mesh(new THREE.CylinderGeometry(0.325, 0.325, 0.2, 20, 1, true, -0.8, 1.6), new THREE.MeshStandardMaterial({ map: t, transparent: true, roughness: 0.8 })); lab.position.y = 0.21; g.add(lab); }
  inkOutline(g, { width: 0.01, min: 1, max: 3 }); return g;
}
/** a sealed scroll (Rome's letter): parchment rolled, red wax seal */
export function scroll() {
  const g = new THREE.Group(); const r = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.34, 12), flatMat("#f0e2c0", 0.8)); r.rotation.z = Math.PI / 2; g.add(r);
  const seal = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.015, 12), flatMat("#b8202a", 0.5)); seal.position.set(0, 0, 0.04); seal.rotation.x = Math.PI / 2; g.add(seal);
  inkOutline(g, { width: 0.008, min: 1, max: 3 }); return g;
}

/** a round loaf of bread (row 10) */
export function loaf() { const g = new THREE.Group(); const b = new THREE.Mesh(new THREE.SphereGeometry(0.11, 14, 10), flatMat("#c88a44", 0.7)); b.scale.set(1, 0.6, 1); g.add(b);
  for (const a of [-0.5, 0, 0.5]) { const s = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.01, 0.16), flatMat("#e8c890", 0.8)); s.position.set(a * 0.08, 0.06, 0); s.rotation.y = 0.4; g.add(s); }
  inkOutline(g, { width: 0.008, min: 1, max: 3 }); return g; }
/** a beach stone (row 5) */
export function stone() { const g = new THREE.Group(); const m = new THREE.Mesh(new THREE.DodecahedronGeometry(0.07, 1), flatMat("#8a8478", 0.9)); m.scale.set(1.2, 0.8, 1); g.add(m); inkOutline(g, { width: 0.008, min: 1, max: 3 }); return g; }
/** a spade with a blade of earth on it; origin at the grip, the shaft along −y */
export function spade() { const g = new THREE.Group(); const sh = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 1.0, 6), M.wood()); sh.position.y = -0.5; g.add(sh);
  const bl = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.28, 0.03), flatMat("#6a6a70", 0.5, 0.6)); bl.position.y = -1.12; g.add(bl);
  const dirt = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 6), M.soil()); dirt.scale.set(1, 0.45, 0.8); dirt.position.set(0, -1.08, 0.05); g.add(dirt);
  inkOutline(g, { width: 0.009, min: 1, max: 3 }); return { g, dirt }; }
/** a cork fishing float with a little flag (row 16, "como una boya") */
export function buoy() { const g = new THREE.Group(); const b = new THREE.Mesh(new THREE.SphereGeometry(0.28, 16, 12), flatMat("#d86a2a", 0.6)); g.add(b);
  const band = new THREE.Mesh(new THREE.CylinderGeometry(0.285, 0.285, 0.1, 16, 1, true), flatMat("#f4ece0", 0.6)); g.add(band);
  const st = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.7, 5), M.wood()); st.position.y = 0.5; g.add(st);
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(0.22, 0.14), new THREE.MeshStandardMaterial({ color: "#c82a2a", side: THREE.DoubleSide })); fl.position.set(0.11, 0.78, 0); g.add(fl);
  inkOutline(g, { width: 0.01, min: 1, max: 3 }); return g; }
/** a little fish: a flat card, silver-blue, for the section under water */
export function fish(color = "#7aa8c0") { const t = canvasTex(160, 80, (c) => { c.fillStyle = color; c.beginPath(); c.ellipse(70, 40, 52, 22, 0, 0, 7); c.fill(); c.beginPath(); c.moveTo(118, 40); c.lineTo(156, 16); c.lineTo(156, 64); c.closePath(); c.fill();
    c.strokeStyle = INK; c.lineWidth = 5; c.beginPath(); c.ellipse(70, 40, 52, 22, 0, 0, 7); c.stroke(); c.fillStyle = INK; c.beginPath(); c.arc(38, 34, 6, 0, 7); c.fill(); });
  return new THREE.Mesh(new THREE.PlaneGeometry(0.4, 0.2), new THREE.MeshBasicMaterial({ map: t, transparent: true, side: THREE.DoubleSide, depthWrite: false })); }
/** a bronze coin */
export function coin() { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.008, 14), flatMat("#d8a848", 0.35, 0.8)); return m; }
/** a purse of coins */
export function purse() { const g = new THREE.Group(); const bag = new THREE.Mesh(new THREE.SphereGeometry(0.1, 14, 10), new THREE.MeshStandardMaterial({ color: "#7a4a26", roughness: 0.8 })); bag.scale.set(1, 1.15, 0.9); g.add(bag);
  const nk = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.045, 0.07, 10), bag.material); nk.position.y = 0.12; g.add(nk); inkOutline(g, { width: 0.008, min: 1.2, max: 3 }); return g; }

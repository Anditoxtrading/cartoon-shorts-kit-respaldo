// El agua del Ganges · THE WORLD, built once (see layout.ts for the places).
//   quay():    Apollo Bunder: a dark basalt quay with a pale coping, iron bollards, a stone stair to the water, crates and sacks, a gas lamp,
//              the sign APOLLO BUNDER, a steam crane on rails; the harbour beyond (hills, dhows, a far steamer).
//   steamer(): the liner, in its own space (bow +x, waterline y = 0): a black hull with a red boot-top and a white sheer line, brass
//              portholes, a teak deck with a rail, a white two-tier deckhouse with windows, a bridge, two buff funnels with black tops,
//              lifeboats on davits, two masts with rigging, an awning aft, a cargo hatch forward.
//   hall():    the council hall of the Jaipur palace: pink plaster walls with white outlines, an arcade of multifoil arches, marble jali
//              windows that throw patterned sun on the floor, painted pillars, a coffered painted ceiling, a red carpet, the king's gaddi
//              and a ring of white cushions, a mural of the black water (the ocean) on the east wall.
// No ink on architecture (look_and_light §7): photo textures in metres, real relief.
import * as THREE from "three";
import { real, timber } from "../../kit/real_materials";
import { QUAY, SHIP, SEA, HALL, GADDI, SAGES, CRANE } from "./layout";
import { crate, sack, smoke } from "./utileria";

const std = (c: string, r = 0.75, m = 0) => new THREE.MeshStandardMaterial({ color: c, roughness: r, metalness: m });
const box = (w: number, h: number, d: number, m: THREE.Material, x = 0, y = 0, z = 0) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); b.castShadow = b.receiveShadow = true; return b; };
const cyl = (r0: number, r1: number, h: number, m: THREE.Material, seg = 16) => { const c = new THREE.Mesh(new THREE.CylinderGeometry(r0, r1, h, seg), m); c.castShadow = c.receiveShadow = true; return c; };
/** a thin line (rope, rigging) from a to b, sagging */
export const rope = (a: THREE.Vector3, b: THREE.Vector3, r: number, m: THREE.Material, sag = 0) => { const mid = a.clone().lerp(b, 0.5); mid.y -= sag;
  const t = new THREE.Mesh(new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(a, mid, b), 16, r, 5, false), m); t.castShadow = true; return t; };
const canvasTex = (w: number, h: number, draw: (c: CanvasRenderingContext2D) => void) => { const cv = document.createElement("canvas"); cv.width = w; cv.height = h; draw(cv.getContext("2d")!); const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };

export const M = {
  basalt: () => real("blocks", { metres: 2.2, tint: "#6a6a70", stain: 0.7, rough: 0.92 }),
  paving: () => real("cobble", { metres: 2.6, tint: "#d8d2c8", stain: 0.35, rough: 0.95 }),
  coping: () => real("blocks", { metres: 1.6, tint: "#c8c0b0", stain: 0.5 }),
  teak: () => real("teak", { metres: 1.6, tint: "#d8a878", stain: 0.25, rough: 0.7 }),
  brick: () => real("brick", { metres: 1.4, tint: "#d8b0a0", stain: 0.5 }),
  pink: () => real("marble", { metres: 3.0, tint: "#f6a890", stain: 0.18, rough: 0.9 }),
  pinkDeep: () => real("marble", { metres: 3.0, tint: "#e88a74", stain: 0.2, rough: 0.9 }),
  marble: () => real("marble", { metres: 1.2, tint: "#fbf8f2", stain: 0.12, rough: 0.35 }),
  iron: () => std("#1e1e22", 0.5, 0.7),
};

// ---------- the steamer ----------
/** the half-beam at u (−1 stern … +1 bow) */
const halfBeam = (u: number) => { const B = SHIP.B / 2;
  if (u > 0.5) return B * Math.max(0, 1 - Math.pow((u - 0.5) / 0.5, 1.7));
  if (u < -0.72) return B * Math.max(0.12, Math.sqrt(Math.max(0, 1 - Math.pow((u + 0.72) / 0.3, 2))));
  return B; };
/** the section shape: the half-width factor at height y (waterline 0) */
const section = (y: number) => y > -1 ? 1 : 1 - 0.72 * Math.pow(Math.min(1, (-y - 1) / (SHIP.draught - 1)), 2);
export function steamer() {
  const g = new THREE.Group(), L = SHIP.L, top = SHIP.free + 1.1, NU = 96, NV = 22;
  // the hull: one side, then mirrored; vertex colours paint the boot-top, the black topsides and the white sheer line
  const hullGeo = (side: 1 | -1) => { const pos: number[] = [], col: number[] = [], idx: number[] = [], c = new THREE.Color();
    for (let i = 0; i <= NU; i++) { const u = -1 + (2 * i) / NU, x = (u * L) / 2; for (let j = 0; j <= NV; j++) { const y = top - (j / NV) * (top + SHIP.draught), b = halfBeam(u) * section(y) * (1 + 0.04 * Math.max(0, y) / top);
      pos.push(x, y, side * Math.max(0.05, b));
      c.set(y < 0.45 ? "#8e2a1e" : y > top - 0.32 ? "#ece6d8" : y > top - 0.42 ? "#c8a040" : "#16181c"); col.push(c.r, c.g, c.b); } }
    for (let i = 0; i < NU; i++) for (let j = 0; j < NV; j++) { const a = i * (NV + 1) + j, b = a + NV + 1; if (side > 0) idx.push(a, a + 1, b, b, a + 1, b + 1); else idx.push(a, b, a + 1, b, b + 1, a + 1); }
    const geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute("color", new THREE.Float32BufferAttribute(col, 3)); geo.setIndex(idx); geo.computeVertexNormals(); return geo; };
  const hullMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.42, metalness: 0.15, side: THREE.DoubleSide });
  for (const s of [1, -1] as const) { const h = new THREE.Mesh(hullGeo(s), hullMat); h.castShadow = h.receiveShadow = true; g.add(h); }
  // brass portholes on both sides, a row under the sheer
  const ph = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.2, 0.2, 0.06, 16), std("#c8a050", 0.3, 0.9), 120), glass = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.15, 0.15, 0.07, 16), std("#2a3440", 0.1, 0.5), 120);
  const Q = new THREE.Object3D(); let n = 0;
  for (let x = -L / 2 + 10; x < L / 2 - 14; x += 2.4) for (const s of [1, -1]) { const u = (2 * x) / L, y = SHIP.free - 1.4; Q.position.set(x, y, s * (halfBeam(u) + 0.03)); Q.rotation.set(Math.PI / 2, 0, 0); Q.updateMatrix(); ph.setMatrixAt(n, Q.matrix); Q.position.z += s * 0.01; Q.updateMatrix(); glass.setMatrixAt(n, Q.matrix); n++; }
  ph.count = glass.count = n; g.add(ph, glass);
  // the deck (teak) and the rail cap
  const outline: THREE.Vector2[] = []; for (let i = 0; i <= 60; i++) { const u = -1 + (2 * i) / 60; outline.push(new THREE.Vector2((u * L) / 2, halfBeam(u) - 0.08)); }
  for (let i = 60; i >= 0; i--) { const u = -1 + (2 * i) / 60; outline.push(new THREE.Vector2((u * L) / 2, -(halfBeam(u) - 0.08))); }
  const deck = new THREE.Mesh(new THREE.ShapeGeometry(new THREE.Shape(outline)), M.teak()); deck.rotation.x = -Math.PI / 2; deck.position.y = SHIP.free; deck.receiveShadow = true; g.add(deck);
  const capPts = (s: number) => Array.from({ length: 61 }, (_, i) => { const u = -1 + (2 * i) / 60; return new THREE.Vector3((u * L) / 2, top + 0.04, s * (halfBeam(u) - 0.02)); });
  for (const s of [1, -1]) { const c = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(capPts(s)), 200, 0.09, 6), std("#c89a68", 0.55)); c.castShadow = true; g.add(c); }
  // inner face of the bulwark painted white (a strip just inside the hull)
  for (const s of [1, -1]) { const pts = Array.from({ length: 61 }, (_, i) => { const u = -1 + (2 * i) / 60; return [(u * L) / 2, s * (halfBeam(u) - 0.1)]; }), pos: number[] = [], idx: number[] = [];
    pts.forEach(([x, z]) => pos.push(x, SHIP.free, z, x, top, z)); for (let i = 0; i < 60; i++) { const a = i * 2; idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); }
    const ge = new THREE.BufferGeometry(); ge.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); ge.setIndex(idx); ge.computeVertexNormals();
    const w = new THREE.Mesh(ge, std("#eee8dc", 0.8)); (w.material as THREE.Material).side = THREE.DoubleSide; w.receiveShadow = true; g.add(w); }
  // the deckhouse: two white tiers with windows, a bridge forward
  const white = std("#f2eee4", 0.7), dark = std("#24303a", 0.15, 0.4), wood = std("#8a5a32", 0.6);
  const house = (x0: number, x1: number, w: number, h: number, y: number) => { const b = box(x1 - x0, h, w, white, (x0 + x1) / 2, y + h / 2, 0); g.add(b);
    for (let x = x0 + 1.2; x < x1 - 0.8; x += 1.8) for (const s of [1, -1]) g.add(box(0.9, 0.8, 0.05, dark, x, y + h * 0.58, s * (w / 2 + 0.02)));
    const roof = box(x1 - x0 + 0.6, 0.14, w + 0.6, wood, (x0 + x1) / 2, y + h + 0.07, 0); g.add(roof);
    for (let x = x0; x <= x1; x += 2.2) for (const s of [1, -1]) { const p = cyl(0.03, 0.03, 0.9, white, 6); p.position.set(x, y + h + 0.55, s * (w / 2 + 0.25)); g.add(p); }
    for (const s of [1, -1]) g.add(rope(new THREE.Vector3(x0, y + h + 1.0, s * (w / 2 + 0.25)), new THREE.Vector3(x1, y + h + 1.0, s * (w / 2 + 0.25)), 0.03, white)); };
  const y0 = SHIP.free; house(-22, 14, 8.6, 2.6, y0); house(-8, 10, 6.8, 2.3, y0 + 2.74);
  const bridge = box(2.2, 2.0, 9.8, white, 12, y0 + 5.2 + 1.0, 0); g.add(bridge); g.add(box(0.05, 0.8, 8.8, dark, 13.12, y0 + 5.2 + 1.35, 0)); g.add(box(2.6, 0.14, 10.4, wood, 12, y0 + 7.3, 0));
  // funnels: buff with a black top, raked aft
  const buff = std("#d4a464", 0.6), black = std("#141416", 0.55);
  for (const fx of [-1.5, -13]) { const f = new THREE.Group(); f.position.set(fx, y0 + 5.0, 0); f.rotation.z = 0.08; g.add(f);
    const body = cyl(1.45, 1.5, 9.5, buff, 28); body.position.y = 4.75; body.scale.z = 0.82; f.add(body); const tp = cyl(1.47, 1.47, 1.7, black, 28); tp.position.y = 9.5 - 0.85 + 0.02; tp.scale.z = 0.82; f.add(tp);
    const sm = smoke(18, 2.4, "#4a4a50", 10); sm.g.position.y = 9.8; f.add(sm.g); f.userData.smoke = sm; }
  // lifeboats on davits, two a side
  const boatM = std("#f6f4ee", 0.6);
  for (const bx of [-18, -4]) for (const s of [1, -1]) { const b = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 10, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), boatM); b.scale.set(3.4, 0.8, 0.95); b.rotation.x = Math.PI; b.position.set(bx, y0 + 5.9, s * 4.5); b.castShadow = true; g.add(b);
    g.add(box(6.6, 0.12, 1.8, std("#b8885a", 0.7), bx, y0 + 5.92, s * 4.5));
    for (const dx of [-2.6, 2.6]) { const d = new THREE.Mesh(new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(new THREE.Vector3(bx + dx, y0 + 5.1, s * 3.6), new THREE.Vector3(bx + dx, y0 + 7.8, s * 3.6), new THREE.Vector3(bx + dx, y0 + 7.4, s * 4.6)), 10, 0.07, 6), white); g.add(d); } }
  // masts and rigging, a cargo hatch forward, an awning aft
  for (const [mx, h] of [[30, 24], [-44, 19]]) { const m = cyl(0.22, 0.32, h, wood, 10); m.position.set(mx, y0 + h / 2, 0); g.add(m); const yd = cyl(0.1, 0.1, 9, wood, 8); yd.rotation.x = Math.PI / 2; yd.position.set(mx, y0 + h * 0.72, 0); g.add(yd);
    for (const s of [1, -1]) for (const dx of [-3, 0, 3]) g.add(rope(new THREE.Vector3(mx, y0 + h * 0.92, 0), new THREE.Vector3(mx + dx, top, s * (halfBeam((2 * (mx + dx)) / L) - 0.1)), 0.025, std("#3a3028", 0.9)));
    g.add(rope(new THREE.Vector3(mx, y0 + h, 0), new THREE.Vector3(mx > 0 ? L / 2 - 0.5 : -2, y0 + (mx > 0 ? 1.2 : 12), 0), 0.03, std("#3a3028", 0.9), 0.3)); }
  g.add(box(6, 0.9, 4.6, wood, 22, y0 + 0.45, 0)); g.add(box(6.3, 0.08, 4.9, std("#3a4a3a", 0.9), 22, y0 + 0.92, 0));
  const awn = new THREE.Mesh(new THREE.PlaneGeometry(16, 10.4, 8, 4), std("#f4efe2", 0.9)); awn.rotation.x = -Math.PI / 2; awn.position.set(-32, y0 + 3.2, 0); awn.castShadow = true; (awn.material as THREE.Material).side = THREE.DoubleSide; awn.userData.awning = true; g.add(awn);
  for (let x = -40; x <= -24; x += 4) for (const s of [1, -1]) { const p = cyl(0.04, 0.04, 3.2, white, 6); p.position.set(x, y0 + 1.6, s * 5.1); p.userData.awning = true; g.add(p); }
  const smokes = g.children.filter((c) => c.userData.smoke).map((c) => c.userData.smoke as ReturnType<typeof smoke>);
  return { g, smokes, tick: (f: number) => smokes.forEach((s) => s.tick(f)) };
}

// ---------- the quay at Apollo Bunder ----------
export function quay() {
  const g = new THREE.Group(), W = QUAY.x1 - QUAY.x0, cx = (QUAY.x0 + QUAY.x1) / 2;
  const top = new THREE.Mesh(new THREE.BoxGeometry(W, 0.2, QUAY.depth), M.paving()); top.position.set(cx, -0.1, -QUAY.depth / 2); top.receiveShadow = true; g.add(top);
  const wall = new THREE.Mesh(new THREE.BoxGeometry(W, 6, 1.2), M.basalt()); wall.position.set(cx, -3.1, -0.6); wall.receiveShadow = true; g.add(wall);
  const cope = box(W, 0.32, 1.1, M.coping(), cx, 0.06, -0.55); g.add(cope);
  // iron bollards every 8 m along the edge, and a stone stair down to the water at stairX
  const bollards: THREE.Vector3[] = [];
  for (let x = QUAY.x0 + 6; x < QUAY.x1 - 4; x += 8) { const b = new THREE.Group(); const p = cyl(0.2, 0.26, 0.6, M.iron(), 14); p.position.y = 0.52; b.add(p); const c = cyl(0.3, 0.24, 0.12, M.iron(), 14); c.position.y = 0.86; b.add(c);
    b.position.set(x, 0, -0.75); g.add(b); bollards.push(new THREE.Vector3(x, 0.75, -0.75)); }
  for (let k = 0; k < 10; k++) g.add(box(3, 0.3, 0.5, M.coping(), QUAY.stairX, -0.25 - k * 0.3, 0.25 + k * 0.5));
  // crates and sacks in heaps, a gas lamp, the sign
  let sd = 19; const r = () => ((sd = (sd * 16807) % 2147483647) / 2147483647);
  for (const [x, z] of [[-9, -6], [-11.5, -8], [12, -7], [14.5, -9.5], [-16, -12], [18, -4.5]]) for (let k = 0; k < 4; k++) { const c = crate(0.8 + r() * 0.5, 0.55 + r() * 0.3, 0.7 + r() * 0.3, ["#8a6a44", "#9a7a50", "#7a5a3a"][k % 3]); c.position.set(x + (k % 2) * 1.1, k > 1 ? 0.7 : 0, z + (k % 2) * 0.3); c.rotation.y = r() * 0.4; g.add(c); }
  for (const [x, z] of [[-6.5, -9], [9, -10], [10.2, -9.2], [-7.6, -9.6]]) for (let k = 0; k < 3; k++) { const s = sack(); s.position.set(x + k * 0.5, k === 2 ? 0.34 : 0, z + (k % 2) * 0.6); s.rotation.y = r(); g.add(s); }
  const lamp = new THREE.Group(); { const p = cyl(0.07, 0.12, 4.2, M.iron(), 10); p.position.y = 2.1; lamp.add(p); const h = cyl(0.28, 0.18, 0.5, std("#f8f0d0", 0.3), 6); h.position.y = 4.45; lamp.add(h); const cap = new THREE.Mesh(new THREE.ConeGeometry(0.34, 0.3, 6), M.iron()); cap.position.y = 4.85; lamp.add(cap); }
  lamp.position.set(-5.5, 0, -1.8); g.add(lamp);
  const sign = new THREE.Group(); { const t = canvasTex(1024, 256, (c) => { c.fillStyle = "#1c3a5a"; c.fillRect(0, 0, 1024, 256); c.strokeStyle = "#e8d8a8"; c.lineWidth = 12; c.strokeRect(16, 16, 992, 224); c.fillStyle = "#f2e6c4"; c.font = "bold 120px Georgia"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("APOLLO BUNDER", 512, 134); });
    const pl = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 0.9), new THREE.MeshStandardMaterial({ map: t, roughness: 0.7 })); pl.position.y = 3.2; sign.add(pl); for (const x of [-1.5, 1.5]) { const p = cyl(0.06, 0.06, 3.6, M.iron(), 8); p.position.set(x, 1.8, -0.05); sign.add(p); } }
  sign.position.set(-10, 0, -2.2); g.add(sign);
  // the godowns behind: long buildings of pale brick with red tile roofs (seen in the reverse angle)
  for (const [x, w] of [[-40, 30], [-6, 26], [28, 34]]) { const b = box(w, 7, 12, M.brick(), x, 3.5, -QUAY.depth + 6); g.add(b); const roof = new THREE.Mesh(new THREE.CylinderGeometry(7, 7, w + 0.6, 3, 1), std("#a8482e", 0.8)); roof.rotation.set(0, 0, Math.PI / 2); roof.scale.set(1, 1, 0.5); roof.position.set(x, 8.6, -QUAY.depth + 6); g.add(roof); }
  return { g, bollards, lamp, sign };
}

/** the steam crane: a riveted iron base on rails, a cab with a boiler and a little chimney, a lattice jib; tip() is where the chain hangs */
export function crane() {
  const g = new THREE.Group(), I = std("#3a3e44", 0.55, 0.6), red = std("#3e5248", 0.6, 0.3);
  g.add(box(3.4, 0.7, 3.4, I, 0, 0.35, 0)); for (const s of [-1, 1]) g.add(box(10, 0.12, 0.18, M.iron(), 0, 0.06, s * 1.4));
  const turn = new THREE.Group(); turn.position.y = 0.7; turn.rotation.y = CRANE.swing; g.add(turn);
  turn.add(box(2.2, 2.0, 2.0, red, -0.4, 1.0, 0)); turn.add(box(2.5, 0.12, 2.3, I, -0.4, 2.06, 0));
  const ch = cyl(0.16, 0.18, 1.8, M.iron(), 10); ch.position.set(-1.1, 2.9, 0); turn.add(ch);
  const jib = new THREE.Group(); jib.position.set(0.9, 0.9, 0); jib.rotation.z = CRANE.jibAng; turn.add(jib);
  const Lj = CRANE.jibLen; for (const s of [-1, 1]) for (const y of [-0.22, 0.22]) { const c = box(Lj, 0.1, 0.1, I, Lj / 2, y, s * 0.35); jib.add(c); }
  for (let x = 0.4; x < Lj; x += 0.8) { const d = box(0.07, 0.62, 0.07, I, x, 0, 0.35); d.rotation.z = (x / 0.8) % 2 < 1 ? 0.6 : -0.6; jib.add(d); const e = d.clone(); e.position.z = -0.35; jib.add(e); }
  const sm = smoke(6, 0.6, "#8a8a90", 6); sm.g.position.set(-1.1, 3.8, 0); turn.add(sm.g);
  const tipLocal = new THREE.Vector3(Lj, -0.3, 0);
  const tip = () => { g.updateMatrixWorld(true); return jib.localToWorld(tipLocal.clone()); };
  /** turn the crane so its hook hangs over the point (x, z) */
  const aimAt = (x: number, z: number) => { const dx = x - g.position.x, dz = z - g.position.z, reach = Math.hypot(dx, dz) - 0.9; turn.rotation.y = -Math.atan2(dz, dx); jib.rotation.z = Math.acos(Math.min(0.98, reach / Lj)); };
  return { g, tip, aimAt, tick: (f: number) => sm.tick(f) };
}

/** the harbour beyond the quay: far hills of the mainland, dhows with lateen sails, a far steamer, a lighthouse on a reef */
export function harbour() {
  const g = new THREE.Group(); let sd = 77; const r = () => ((sd = (sd * 16807) % 2147483647) / 2147483647);
  const ridge = (z: number, h: number, c: string, x0: number, x1: number) => { const pos: number[] = [], idx: number[] = [], n = 80;
    for (let i = 0; i <= n; i++) { const x = x0 + ((x1 - x0) * i) / n, y = h * (0.45 + 0.35 * Math.sin(i * 0.31 + z) + 0.2 * Math.sin(i * 0.93)); pos.push(x, SEA.y - 2, z, x, SEA.y + y, z); }
    for (let i = 0; i < n; i++) idx.push(i * 2, i * 2 + 2, i * 2 + 1, i * 2 + 1, i * 2 + 2, i * 2 + 3);
    const ge = new THREE.BufferGeometry(); ge.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); ge.setIndex(idx); ge.computeVertexNormals();
    const m = new THREE.Mesh(ge, new THREE.MeshBasicMaterial({ color: c, fog: true, side: THREE.DoubleSide })); g.add(m); };
  ridge(2400, 140, "#8a98a8", -2600, 2600); ridge(1500, 70, "#7a8a90", -900, 1800);
  const dhow = () => { const d = new THREE.Group(), w = std("#6a4a2e", 0.8); const h = new THREE.Mesh(new THREE.SphereGeometry(1, 14, 8, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), w); h.scale.set(6, 1.4, 1.6); h.rotation.x = Math.PI; h.position.y = 0.9; d.add(h);
    const m = cyl(0.1, 0.12, 9, w, 6); m.position.y = 4.8; m.rotation.z = -0.15; d.add(m);
    const s = new THREE.Shape([new THREE.Vector2(-5, 1.5), new THREE.Vector2(4.5, 10), new THREE.Vector2(3, 2)]); const sail = new THREE.Mesh(new THREE.ShapeGeometry(s), std("#efe2c4", 0.9)); (sail.material as THREE.Material).side = THREE.DoubleSide; sail.position.z = 0.3; d.add(sail); return d; };
  const dhows: THREE.Group[] = [];
  for (const [x, z, a] of [[-60, 70, 0.4], [40, 130, -0.3], [-140, 210, 0.9], [120, 320, 2.6], [-20, 420, 1.4]]) { const d = dhow(); d.position.set(x, SEA.y, z); d.rotation.y = a; d.scale.setScalar(0.9 + r() * 0.4); g.add(d); dhows.push(d); }
  // a far steamer and a lighthouse
  const far = new THREE.Group(); far.add(box(60, 6, 9, std("#2a2a2e", 0.6), 0, 2, 0)); far.add(box(30, 4, 7, std("#ece6da", 0.7), -4, 7, 0)); const fu = cyl(1.4, 1.4, 8, std("#c84a2a", 0.6), 12); fu.position.set(-4, 13, 0); far.add(fu);
  far.position.set(260, SEA.y, 600); far.rotation.y = 0.3; g.add(far);
  const lh = new THREE.Group(); const t = cyl(2.6, 3.6, 24, std("#f0ece4", 0.7), 18); t.position.y = 12; lh.add(t); const band = cyl(3.0, 3.1, 4, std("#b8302a", 0.7), 18); band.position.y = 16; lh.add(band); const lt = cyl(2, 2, 3, std("#f8f0c8", 0.3), 12); lt.position.y = 25.5; lh.add(lt); const rf = new THREE.Mesh(new THREE.ConeGeometry(2.6, 2.2, 12), std("#2a2a2e", 0.5)); rf.position.y = 28; lh.add(rf);
  lh.position.set(-380, SEA.y, 900); g.add(lh);
  return { g, dhows };
}

// ---------- the council hall in Jaipur ----------
/** a multifoil arch opening: a rectangle with a cusped head (n lobes), as a hole in a panel w × h, springing at sy */
const cusped = (w: number, sy: number, n = 7) => { const R = w / 2, pts: THREE.Vector2[] = [new THREE.Vector2(-R, 0), new THREE.Vector2(-R, sy)];
  for (let i = 0; i <= n * 8; i++) { const a = Math.PI - (Math.PI * i) / (n * 8), lobe = Math.abs(Math.sin((a * n) / 1)) ; const rr = R * (0.86 + 0.14 * lobe); pts.push(new THREE.Vector2(Math.cos(a) * rr, sy + Math.sin(a) * rr * 1.15)); }
  pts.push(new THREE.Vector2(R, 0)); return pts; };
/** a wall panel w × h with an arch opening (opening width ow, springing at sy), as an extruded shape of depth d */
const archWall = (w: number, h: number, ow: number, sy: number, d: number, m: THREE.Material) => { const s = new THREE.Shape([new THREE.Vector2(-w / 2, 0), new THREE.Vector2(w / 2, 0), new THREE.Vector2(w / 2, h), new THREE.Vector2(-w / 2, h)]);
  s.holes.push(new THREE.Path(cusped(ow, sy).reverse())); const me = new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false, curveSegments: 4 }), m); me.castShadow = me.receiveShadow = true; return me; };
/** a jali (pierced marble screen) texture: a lattice of interlocking hexagons and stars, alpha = holes */
const jaliTex = () => canvasTex(512, 512, (c) => { c.fillStyle = "#000"; c.fillRect(0, 0, 512, 512); c.fillStyle = "#fff"; const s = 64;
  for (let y = 0; y < 512 + s; y += s * 0.866) for (let x = 0; x < 512 + s; x += s) { const ox = (Math.round(y / (s * 0.866)) % 2) * s / 2; c.beginPath(); for (let k = 0; k < 6; k++) { const a = (k / 6) * Math.PI * 2 + Math.PI / 6; c.lineTo(x + ox + Math.cos(a) * s * 0.38, y + Math.sin(a) * s * 0.38); } c.closePath(); c.fill(); } });
/** the mural of the ocean: dark blue waves in rows, a little ship with black smoke, gods' clouds at the top */
const muralTex = () => canvasTex(1024, 640, (c) => { const gr = c.createLinearGradient(0, 0, 0, 640); gr.addColorStop(0, "#f4e2c0"); gr.addColorStop(0.35, "#e8cfa0"); gr.addColorStop(0.36, "#2a4a7a"); gr.addColorStop(1, "#142a4a"); c.fillStyle = gr; c.fillRect(0, 0, 1024, 640);
  c.strokeStyle = "#c8dcf0"; c.lineWidth = 4; for (let row = 0; row < 9; row++) for (let x = -40; x < 1100; x += 64) { c.beginPath(); const y = 260 + row * 42; c.arc(x + (row % 2) * 32, y, 22, Math.PI, 0); c.stroke(); }
  c.fillStyle = "#1a1a1a"; c.beginPath(); c.moveTo(430, 300); c.lineTo(620, 300); c.lineTo(600, 330); c.lineTo(450, 330); c.fill(); c.fillRect(500, 250, 20, 50); c.fillStyle = "#555"; for (let k = 0; k < 6; k++) { c.beginPath(); c.arc(520 - k * 30, 230 - k * 18, 16 + k * 4, 0, 7); c.fill(); }
  c.strokeStyle = "#b8302a"; c.lineWidth = 14; c.strokeRect(10, 10, 1004, 620); c.strokeStyle = "#e8b838"; c.lineWidth = 5; c.strokeRect(28, 28, 968, 584); });
/** the coffered ceiling: red, gold and green squares with a flower */
const ceilTex = () => canvasTex(512, 512, (c) => { c.fillStyle = "#b8302a"; c.fillRect(0, 0, 512, 512); c.fillStyle = "#e8b838"; c.fillRect(20, 20, 472, 472); c.fillStyle = "#2a6a4a"; c.fillRect(44, 44, 424, 424); c.fillStyle = "#f4ead0"; c.beginPath(); c.arc(256, 256, 150, 0, 7); c.fill();
  c.fillStyle = "#d8602a"; for (let k = 0; k < 12; k++) { const a = (k / 12) * Math.PI * 2; c.beginPath(); c.ellipse(256 + Math.cos(a) * 85, 256 + Math.sin(a) * 85, 55, 22, a, 0, 7); c.fill(); } c.fillStyle = "#e8b838"; c.beginPath(); c.arc(256, 256, 40, 0, 7); c.fill(); });
export function hall() {
  const g = new THREE.Group(), { w, d, h } = HALL, P = M.pink(), Pd = M.pinkDeep(), Mb = M.marble(), white = std("#f8f2e8", 0.7);
  g.position.set(HALL.x, 0, HALL.z);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(w + 8, d + 8), Mb); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; g.add(floor);
  // the carpet: deep red with a gold border and a field of small medallions (canvas)
  const carpet = new THREE.Mesh(new THREE.PlaneGeometry(10, 12), new THREE.MeshStandardMaterial({ roughness: 0.95, map: canvasTex(512, 640, (c) => { c.fillStyle = "#9a1e24"; c.fillRect(0, 0, 512, 640); c.strokeStyle = "#e8b838"; c.lineWidth = 22; c.strokeRect(14, 14, 484, 612); c.strokeStyle = "#1e3a6a"; c.lineWidth = 8; c.strokeRect(44, 44, 424, 552);
    c.strokeStyle = "#c86a2a"; c.lineWidth = 3; for (let y = 70; y < 600; y += 48) for (let x = 70; x < 460; x += 48) { c.beginPath(); c.moveTo(x, y - 12); c.lineTo(x + 12, y); c.lineTo(x, y + 12); c.lineTo(x - 12, y); c.closePath(); c.stroke(); } c.strokeStyle = "#e8b838"; c.lineWidth = 10; c.beginPath(); c.ellipse(256, 320, 110, 150, 0, 0, 7); c.stroke(); c.strokeStyle = "#f4ead0"; c.lineWidth = 6; c.beginPath(); c.ellipse(256, 320, 80, 120, 0, 0, 7); c.stroke(); c.strokeStyle = "#1e3a6a"; c.lineWidth = 5; for (let k = 0; k < 8; k++) { const a = k * 0.785; c.beginPath(); c.moveTo(256, 320); c.lineTo(256 + Math.cos(a) * 70, 320 + Math.sin(a) * 105); c.stroke(); } c.fillStyle = "#e8b838"; c.beginPath(); c.arc(256, 320, 18, 0, 7); c.fill(); }) }));
  carpet.rotation.x = -Math.PI / 2; carpet.position.set(0, 0.012, 0.6); carpet.receiveShadow = true; g.add(carpet);
  // walls: north (+z) with the great niche behind the gaddi, east (+x) with the mural, west (−x) an arcade to a bright court, south (−z) the jali windows
  const bays = HALL.bays, bw = w / bays;
  for (let i = 0; i < bays; i++) { const x = -w / 2 + bw * (i + 0.5);
    const nw = archWall(bw, h, bw * 0.62, 2.6, 0.7, P); nw.position.set(x, 0, d / 2); g.add(nw);
    const back = box(bw * 0.7, h * 0.55, 0.1, i === 2 ? std("#a8202a", 0.8) : Pd, x, h * 0.27, d / 2 + 0.6); g.add(back);
    const sw = archWall(bw, h, bw * 0.55, 2.2, 0.8, P); sw.position.set(x, 0, -d / 2 - 0.8); g.add(sw);
    // the jali screen in each south arch: marble with star holes, the sun comes through it
    const jm = new THREE.MeshStandardMaterial({ color: "#f8f4ee", roughness: 0.5, alphaMap: jaliTex(), alphaTest: 0.5, side: THREE.DoubleSide }); jm.alphaMap!.wrapS = jm.alphaMap!.wrapT = THREE.RepeatWrapping; jm.alphaMap!.repeat.set(1.6, 2.6);
    const jl = new THREE.Mesh(new THREE.PlaneGeometry(bw * 0.55, 2.2 + bw * 0.3), jm); jl.position.set(x, (2.2 + bw * 0.3) / 2, -d / 2 - 0.4); jl.castShadow = true;
    jl.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, alphaMap: jm.alphaMap, alphaTest: 0.5 }); g.add(jl);
    // white outline painted round each arch (Jaipur's white line work)
    const ol = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(cusped(bw * 0.62 + 0.24, 2.6).map((p) => new THREE.Vector3(p.x, p.y, 0))), 80, 0.05, 4), white); ol.position.set(x, 0, d / 2 - 0.02); g.add(ol);
    const ol2 = ol.clone(); ol2.scale.x = (bw * 0.55 + 0.24) / (bw * 0.62 + 0.24); ol2.position.set(x, -0.35, -d / 2 + 0.02); g.add(ol2); }
  for (const s of [1, -1]) { const side = box(0.8, h, d + 1.6, P, s * (w / 2 + 0.4), h / 2, 0); g.add(side); }
  const mural = new THREE.Mesh(new THREE.PlaneGeometry(7.6, 4.75), new THREE.MeshStandardMaterial({ map: muralTex(), roughness: 0.85 })); mural.rotation.y = -Math.PI / 2; mural.position.set(w / 2 - 0.02, 3.6, -1.0); g.add(mural);
  const ceil = new THREE.Mesh(new THREE.PlaneGeometry(w + 2, d + 2), new THREE.MeshStandardMaterial({ map: (() => { const t = ceilTex(); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(9, 7); return t; })(), roughness: 0.8 })); ceil.rotation.x = Math.PI / 2; ceil.position.y = h; g.add(ceil); g.add(box(w + 3, 0.4, d + 3, white, 0, h + 0.25, 0));
  // a cornice and the painted pillars of an inner colonnade (two rows), gold capitals and bases
  g.add(box(w + 1.6, 0.4, 0.5, white, 0, h - 0.2, d / 2 - 0.1)); g.add(box(w + 1.6, 0.4, 0.5, white, 0, h - 0.2, -d / 2 + 0.1));
  const gold = std("#e2b040", 0.3, 0.85), pillars: THREE.Vector3[] = [];
  for (const z of [d / 2 - 4.2]) for (const x of [-7.6, -3.4, 3.4, 7.6]) { const p = new THREE.Group();
    const sh = cyl(HALL.col / 2, HALL.col / 2 + 0.04, h - 1.6, Mb, 16); sh.position.y = (h - 1.6) / 2 + 0.6; p.add(sh);
    const base = cyl(0.48, 0.52, 0.6, Mb, 16); base.position.y = 0.3; p.add(base); const cap = cyl(0.55, 0.34, 0.7, gold, 16); cap.position.y = h - 0.65; p.add(cap);
    for (const y of [2.2, 4.4]) { const b = cyl(HALL.col / 2 + 0.03, HALL.col / 2 + 0.03, 0.14, std("#d86a5a", 0.7), 16); b.position.y = y; p.add(b); }
    p.position.set(x, 0, z); g.add(p); pillars.push(p.position.clone().add(new THREE.Vector3(HALL.x, 0, HALL.z))); }
  // the king's gaddi: a low white mattress on a silver platform, a red bolster, a canopy on four silver poles
  const gaddi = new THREE.Group(); gaddi.position.set(GADDI.x - HALL.x, 0, GADDI.z - HALL.z); g.add(gaddi);
  gaddi.add(box(3.2, 0.3, 2.2, std("#cfd0d4", 0.3, 0.9), 0, 0.15, 0)); gaddi.add(box(3.0, 0.22, 2.0, std("#f8f4ec", 0.9), 0, 0.41, 0));
  const bol = cyl(0.26, 0.26, 2.6, std("#b8202a", 0.8), 16); bol.rotation.z = Math.PI / 2; bol.position.set(0, 0.74, 0.8); gaddi.add(bol);
  for (const x of [-1.5, 1.5]) for (const z of [-1, 1]) { const p = cyl(0.05, 0.05, 3.2, std("#d0d2d8", 0.25, 1), 8); p.position.set(x, 1.6, z); gaddi.add(p); }
  const can = new THREE.Mesh(new THREE.BoxGeometry(3.3, 0.3, 2.3), std("#c8282a", 0.85)); can.position.y = 3.3; gaddi.add(can); gaddi.add(box(3.4, 0.08, 2.4, gold, 0, 3.12, 0)); { const dome = new THREE.Mesh(new THREE.SphereGeometry(1.0, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), std("#c8282a", 0.8)); dome.scale.set(1.5, 0.8, 1.05); dome.position.y = 3.45; gaddi.add(dome); const fin = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 8), gold); fin.position.y = 4.32; gaddi.add(fin);
    for (let k = 0; k < 14; k++) { const t = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.22, 6), gold); t.position.set(-1.55 + k * (3.1 / 13), 3.0, -1.17); t.rotation.x = Math.PI; gaddi.add(t); }
    for (const [x, c] of [[-0.9, "#2a5a9a"], [0.9, "#2f8a5a"]] as [number, string][]) { const cs = cyl(0.3, 0.3, 0.5, std(c, 0.8), 16); cs.rotation.x = Math.PI / 2; cs.scale.set(1, 1, 0.5); cs.position.set(x, 0.72, 0.6); gaddi.add(cs); } }
  // the ring of white floor cushions with gold tassels, a brass incense burner in the middle with smoke
  const cushions: THREE.Vector3[] = [];
  // white floor cushions with bolsters along the side walls (where the court sits)
  for (const sx of [-1, 1]) for (let k = 0; k < 5; k++) { const x = sx * (w / 2 - 1.3), z = -4.5 + k * 2.1;
    const c = box(1.5, 0.16, 1.7, std("#f6f0e4", 0.9), x, 0.08, z); g.add(c); const bl = cyl(0.17, 0.17, 1.5, std(k % 2 ? "#c8282a" : "#2a5a9a", 0.8), 12); bl.rotation.x = Math.PI / 2; bl.position.set(x + sx * 0.62, 0.3, z); g.add(bl); cushions.push(new THREE.Vector3(x + HALL.x, 0.16, z + HALL.z)); }
  const burner = new THREE.Group(); { const br = std("#d0a040", 0.3, 0.9), b = new THREE.Mesh(new THREE.SphereGeometry(0.2, 16, 10, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), br); b.position.y = 0.42; burner.add(b); for (let k = 0; k < 3; k++) { const a = k * 2.094, lg = cyl(0.02, 0.025, 0.44, br, 6); lg.position.set(Math.cos(a) * 0.14, 0.2, Math.sin(a) * 0.14); lg.rotation.set(Math.sin(a) * 0.2, 0, -Math.cos(a) * 0.2); burner.add(lg); } }
  burner.position.set(SAGES.x - HALL.x, 0, SAGES.z - HALL.z + 0.6); burner.position.set(-w / 2 + 2.2, 0, d / 2 - 3.2); g.add(burner); const inc = smoke(3.0, 0.12, "#e8e4ec", 6); inc.g.position.set(burner.position.x, 0.6, burner.position.z); g.add(inc.g);
  // sunbeams through the jali: soft additive slabs from the south windows down to the floor (planted where the sun would fall)
  const beamTex = canvasTex(64, 256, (c) => { const gr = c.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, "rgba(255,226,170,0.55)"); gr.addColorStop(1, "rgba(255,226,170,0)"); c.fillStyle = gr; c.fillRect(0, 0, 64, 256); });
  const beams: THREE.Mesh[] = [];
  for (let i = 0; i < bays; i++) { const x = -w / 2 + bw * (i + 0.5); const b = new THREE.Mesh(new THREE.PlaneGeometry(bw * 0.5, 7.5), new THREE.MeshBasicMaterial({ map: beamTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false }));
    b.position.set(x, 2.0, -d / 2 + 2.6); b.rotation.x = -0.95; b.visible = false; g.add(b); beams.push(b); }
  return { g, pillars, cushions, beams, burner, tick: (f: number) => inc.tick(f) };
}

// Cometa de fuego · THE WORLD: Gyeongju in winter, 647, built once. Photo textures laid in metres, real relief, no ink on buildings.
// The snowy plain with its paddy dikes, red pines, the frozen river and the far mountains; Wolseong: the crescent rampart of rammed
// earth with its palisade, the east gate and its tower, the yard, the hall on its granite platform with a curved tiled roof under snow,
// braziers and torches; the granite star tower; the thatched village; the rebel hill of Myeonghwal with its dry-stone wall, felt
// tents, black banners, bonfires and the chief's rock.
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { real } from "../../kit/real_materials";
import { fire, smoke, type Fire } from "./fuego";
import { RAMP, YARD, HALL, STEPS, BRAZIERS, TORCHES, TOWER, CRATER, RIVER, ROAD, roadZ, VILLAGE, HILL, FORT, CHIEF_ROCK, groundY, hillH, PLAT_Y, sat, sm } from "./layout";

let seed = 647;
export const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
export const M = {
  snow: () => real("snow", { metres: 3.2, stain: 0.08, rough: 0.92, vertexColors: true }),
  snowP: () => real("snow", { metres: 2.4, stain: 0.05, rough: 0.9 }),
  /** snow on things that sit low (lumps, caps): no photo weathering, which darkens everything near the foot */
  snowF: () => new THREE.MeshStandardMaterial({ color: "#eef2f8", roughness: 0.9 }),
  trodden: () => real("trodden", { metres: 2.6, stain: 0.2, rough: 0.95 }),
  yard: () => real("trodden", { metres: 2.8, stain: 0.15, rough: 0.95, tint: "#bccde6" }),
  earth: () => real("earth", { metres: 1.28, stain: 0.35 }),
  granite: () => real("granite", { metres: 1.2, stain: 0.35, tint: "#b4aca0" }),
  tile: () => real("tile", { metres: 0.8, stain: 0.2, rough: 0.6 }),
  redwood: () => real("redwood", { metres: 1.2, stain: 0.15, rough: 0.55, tint: "#d8c8c0" }),
  jade: () => real("jade", { metres: 1.0, stain: 0.1, rough: 0.6, tint: "#c8d8c8" }),
  wood: () => real("wood", { metres: 1.4, stain: 0.3 }),
  bark: () => real("bark", { metres: 1.0, stain: 0.2 }),
  thatch: () => real("thatch", { metres: 1.4, stain: 0.3 }),
  felt: () => real("felt", { metres: 1.2, stain: 0.3 }),
  hemp: () => real("hemp", { metres: 1.0, stain: 0.1 }),
  plaster: () => real("plaster", { metres: 2.0, stain: 0.2 }),
  mud: () => real("plaster", { metres: 2.0, stain: 0.4, tint: "#c8b090" }),
  rock: () => real("rock", { metres: 1.6, stain: 0.3 }),
  drystone: () => real("drystone", { metres: 1.6, stain: 0.3 }),
};
export const flatMat = (c: string, r = 0.85, metal = 0) => new THREE.MeshStandardMaterial({ color: c, roughness: r, metalness: metal });
const dark = flatMat("#1a1412", 1);

const add = (g: THREE.Object3D, geo: THREE.BufferGeometry, m: THREE.Material, x: number, y: number, z: number, ry = 0) => {
  const me = new THREE.Mesh(geo, m); me.position.set(x, y, z); me.rotation.y = ry; me.castShadow = me.receiveShadow = true; g.add(me); return me; };
export const box = (g: THREE.Object3D, w: number, h: number, d: number, m: THREE.Material, x: number, y: number, z: number, ry = 0) => add(g, new THREE.BoxGeometry(w, h, d), m, x, y + h / 2, z, ry);
export const cyl = (g: THREE.Object3D, r0: number, r1: number, h: number, m: THREE.Material, x: number, y: number, z: number, seg = 14) => add(g, new THREE.CylinderGeometry(r0, r1, h, seg), m, x, y + h / 2, z);
export const lumpy = (w: number, h: number, d: number, amp: number, segs = 4) => { const geo = new THREE.BoxGeometry(w, h, d, Math.max(1, Math.round(w * segs)), Math.max(1, Math.round(h * segs)), Math.max(1, Math.round(d * segs))), p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), n = Math.sin(x * 3.1 + y * 1.7) * Math.cos(z * 2.3 + y * 2.9) + 0.5 * Math.sin(x * 7.7 - z * 5.3 + y * 4.1);
    p.setXYZ(i, x + amp * n * (Math.abs(x) > w / 2 - 0.01 ? 1 : 0.3), y + (y > h / 2 - 0.01 ? amp * 1.6 * n : 0), z + amp * n * (Math.abs(z) > d / 2 - 0.01 ? 1 : 0.3)); }
  geo.computeVertexNormals(); return geo; };
/** a soft lump of snow (flattened, a little irregular) */
const snowLump = (r: number) => { const g = new THREE.IcosahedronGeometry(r, 2), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = 1 + 0.12 * Math.sin(x * 9 / r + z * 7 / r); p.setXYZ(i, x * k, Math.max(y, -r * 0.1) * 0.38, z * k); }
  g.computeVertexNormals(); return g; };

// ======================================================================================================== ROOFS
/** a curved Korean roof over a footprint w × d (outside the eaves), H high, the ridge along x with half-length `ridge`.
 *  tile: concave slopes (steep at the ridge, flat at the eave) and corners that turn up; thatch: a rounded convex hump.
 *  `snow` 0-1: how much of the upper roof lies under snow (a second mesh, cut by alpha). Origin = centre of the eave line. */
export function roof(o: { w: number; d: number; H: number; ridge: number; kind: "tile" | "thatch"; lift?: number; snow?: number; under?: THREE.Material }) {
  const g = new THREE.Group(), nx = 72, nz = 44, hw = o.w / 2, hd = o.d / 2, rh = Math.min(o.ridge, hw - 0.01), L = o.lift ?? (o.kind === "tile" ? 0.85 : 0);
  const Y = (x: number, z: number) => { const t = sat(Math.max(Math.abs(z) / hd, (Math.abs(x) - rh) / (hw - rh)));
    const base = o.kind === "tile" ? o.H * Math.pow(1 - t, 1.75) : o.H * (1 - Math.pow(t, 1.7));
    const ax = Math.abs(x) / hw, az = Math.abs(z) / hd; return base + L * Math.pow(ax, 6) * Math.pow(t, 3) + L * 0.6 * Math.pow(az, 6) * Math.pow(ax, 4); };
  const grid = (dy: number, alpha?: (x: number, z: number, t: number) => number) => { const geo = new THREE.PlaneGeometry(o.w, o.d, nx, nz); geo.rotateX(-Math.PI / 2); const p = geo.attributes.position;
    const col = alpha ? new Float32Array(p.count * 4) : undefined;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i); p.setY(i, Y(x, z) + dy);
      if (col && alpha) { const t = sat(Math.max(Math.abs(z) / hd, (Math.abs(x) - rh) / (hw - rh))); col.set([1, 1, 1, alpha(x, z, t)], i * 4); } }
    if (col) geo.setAttribute("color", new THREE.BufferAttribute(col, 4)); geo.computeVertexNormals(); return geo; };
  const top = new THREE.Mesh(grid(0), o.kind === "tile" ? M.tile() : M.thatch()); top.castShadow = top.receiveShadow = true; g.add(top);
  const und = new THREE.Mesh(grid(o.kind === "tile" ? -0.22 : -0.35), o.under ?? (o.kind === "tile" ? M.redwood() : M.thatch())); (und.material as THREE.MeshStandardMaterial).side = THREE.BackSide; und.receiveShadow = true; g.add(und);
  // the edge band (fascia): a strip down from the top surface to the underside all round
  const ring: [number, number][] = []; for (let i = 0; i <= nx; i++) ring.push([-hw + (i / nx) * o.w, hd]); for (let i = 0; i <= nz; i++) ring.push([hw, hd - (i / nz) * o.d]);
  for (let i = 0; i <= nx; i++) ring.push([hw - (i / nx) * o.w, -hd]); for (let i = 0; i <= nz; i++) ring.push([-hw, -hd + (i / nz) * o.d]);
  const pos: number[] = [], th = o.kind === "tile" ? 0.22 : 0.35;
  for (let i = 0; i < ring.length - 1; i++) { const [x0, z0] = ring[i], [x1, z1] = ring[i + 1], a = Y(x0, z0), b = Y(x1, z1); pos.push(x0, a, z0, x0, a - th, z0, x1, b, z1, x1, b, z1, x0, a - th, z0, x1, b - th, z1); }
  const eg = new THREE.BufferGeometry(); eg.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); eg.computeVertexNormals();
  const edge = new THREE.Mesh(eg, o.kind === "tile" ? flatMat("#d8d4cc", 0.8) : M.thatch()); (edge.material as THREE.MeshStandardMaterial).side = THREE.DoubleSide; g.add(edge);
  if (o.snow) { const sn = M.snowP(); sn.vertexColors = true; sn.alphaTest = 0.5;
    const s = new THREE.Mesh(grid(0.07, (x, z, t) => { const n = 0.5 + 0.5 * Math.sin(x * 1.3 + z * 0.7) * Math.cos(z * 2.1 - x * 0.4); return t < o.snow! * (0.78 + 0.28 * n) ? 1 : 0; }), sn); s.receiveShadow = true; s.castShadow = false; g.add(s); }
  // tile roofs: the ridge beam with its end tiles and the two fish-tail ornaments (chimi)
  if (o.kind === "tile") {
    const rb = box(g, 2 * rh + 0.9, 0.42, 0.55, M.tile(), 0, Y(0, 0) - 0.1, 0); rb.castShadow = true;
    box(g, 2 * rh + 1.0, 0.1, 0.6, flatMat("#dcdad4", 0.7), 0, Y(0, 0) + 0.32, 0);
    const sh = new THREE.Shape(); sh.moveTo(0, 0); sh.lineTo(0.55, 0); sh.quadraticCurveTo(0.6, 0.7, 0.2, 1.3); sh.quadraticCurveTo(-0.05, 1.05, 0.1, 0.8); sh.quadraticCurveTo(-0.1, 0.5, 0, 0);
    for (const s of [-1, 1]) { const c = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: 0.3, bevelEnabled: false }).translate(0, 0, -0.15), flatMat("#3a3e44", 0.55)); c.scale.set(-s * 1.2, 1.2, 1); c.position.set(s * (rh + 0.25), Y(0, 0) + 0.25, 0); c.castShadow = true; g.add(c); }
  }
  return { g, Y };
}

// ======================================================================================================== THE LAND
export type Land = { root: THREE.Group; ticks: ((f: number) => void)[]; mountains: THREE.MeshBasicMaterial };
export function land(): Land {
  const g = new THREE.Group(), ticks: ((f: number) => void)[] = []; let mountains!: THREE.MeshBasicMaterial;
  // the ground: one big snow field, displaced; trodden bands (road, yard, paths) darker through the vertex colours
  const W = 4400, cx = 420, geo = new THREE.PlaneGeometry(W, W, 440, 440); geo.rotateX(-Math.PI / 2);
  const p = geo.attributes.position, col = new Float32Array(p.count * 3);
  for (let i = 0; i < p.count; i++) { const x = p.getX(i) + cx, z = p.getZ(i); p.setX(i, x); p.setY(i, groundY(x, z));
    const road = x > ROAD.x0 - 6 && x < ROAD.x1 + 40 ? sm(ROAD.w / 2 + 2.2, ROAD.w / 2 - 0.4, Math.abs(z - roadZ(x))) : 0;
    const yard = sm(YARD.r + 1, YARD.r - 3, Math.hypot(x, z)) * (z < YARD.southZ ? 1 : 0);
    const path = sm(2.2, 0.6, Math.abs(z - (-70 + (x + 150) * 0.03))) * (x > -150 && x < -46 ? 1 : 0) + sm(4, 1, Math.hypot(x - CRATER.x, z - CRATER.z) - CRATER.r - 2) * 0.6;
    const k = Math.max(road, yard * 0.85, path * 0.7), w = 0.035 * Math.sin(x * 0.21 + z * 0.13);
    col[i * 3] = 1 - 0.3 * k + w; col[i * 3 + 1] = 1 - 0.33 * k + w; col[i * 3 + 2] = 1 - 0.36 * k + w; }
  geo.setAttribute("color", new THREE.BufferAttribute(col, 3)); geo.computeVertexNormals();
  const gr = new THREE.Mesh(geo, M.snow()); gr.receiveShadow = true; g.add(gr);
  // the frozen river: grey-blue ice with cracks and drifted snow, below the banks
  const iceT = (() => { const cv = document.createElement("canvas"); cv.width = cv.height = 512; const c = cv.getContext("2d")!; c.fillStyle = "#9fb2c0"; c.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 40; i++) { const gg = c.createRadialGradient(rnd() * 512, rnd() * 512, 0, 256, 256, 90 + rnd() * 120); gg.addColorStop(0, "rgba(232,240,248,.55)"); gg.addColorStop(1, "rgba(232,240,248,0)"); c.fillStyle = gg; c.fillRect(0, 0, 512, 512); }
    c.strokeStyle = "rgba(60,80,96,.5)"; c.lineWidth = 1.4; for (let i = 0; i < 26; i++) { let x = rnd() * 512, y = rnd() * 512; c.beginPath(); c.moveTo(x, y); for (let k = 0; k < 6; k++) { x += (rnd() - 0.5) * 80; y += (rnd() - 0.5) * 80; c.lineTo(x, y); } c.stroke(); }
    const t = new THREE.CanvasTexture(cv); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(60, 1.2); t.colorSpace = THREE.SRGBColorSpace; return t; })();
  const ice = new THREE.Mesh(new THREE.PlaneGeometry(W, RIVER.w + 4), new THREE.MeshStandardMaterial({ map: iceT, roughness: 0.28, metalness: 0.05 })); ice.rotation.x = -Math.PI / 2; ice.position.set(cx, -0.72, RIVER.z); ice.receiveShadow = true; g.add(ice);
  // paddy dikes: low snow-covered ridges in a grid on the open plain
  { const dk = new THREE.BoxGeometry(1, 1, 1); const inst = new THREE.InstancedMesh(dk, new THREE.MeshStandardMaterial({ color: "#f2f5fa", roughness: 0.95 }), 3000), o = new THREE.Object3D(); let n = 0;
    const ok = (x: number, z: number) => Math.hypot(x, z) > RAMP.r + 20 && Math.hypot(x - TOWER.x, z - TOWER.z) > 34 && Math.abs(z - roadZ(x)) > 9 && Math.abs(z - RIVER.z) > RIVER.w / 2 + 8 && hillH(x, z) < 0.3 && Math.hypot(x - VILLAGE.x, z - VILLAGE.z) > 60;
    for (let x = -420; x < 840; x += 30) for (let z = -330; z < 330; z += 22) { if (n > 2990) break;
      for (const [dx, dz, along] of [[15, 0, 0], [0, 11, 1]] as const) { const px = x + dx, pz = z + dz; if (!ok(px, pz)) continue;
        o.position.set(px, groundY(px, pz) + 0.05, pz); o.scale.set(along ? 30 : 0.7, 0.32, along ? 0.7 : 22); o.rotation.set(0, 0, 0); o.updateMatrix(); inst.setMatrixAt(n++, o.matrix); } }
    inst.count = n; inst.receiveShadow = true; inst.castShadow = true; g.add(inst); }
  // red pines in groves (instanced): round the tower, outside the rampart, along the road, on the rebel hill, by the river
  const spots: [number, number, number][] = [];
  const grove = (x: number, z: number, r: number, n: number, s = 1) => { for (let i = 0; i < n; i++) { const a = rnd() * 6.28, d = Math.sqrt(rnd()) * r, px = x + Math.cos(a) * d, pz = z + Math.sin(a) * d;
    if (Math.hypot(px, pz) < RAMP.r + 13) continue; if (Math.abs(pz - roadZ(px)) < 6 && px > ROAD.x0 && px < ROAD.x1) continue; if (Math.hypot(px - TOWER.x, pz - TOWER.z) < 12) continue; if (Math.hypot(px - CRATER.x, pz - CRATER.z) < 10) continue;
    if (Math.abs(pz - RIVER.z) < RIVER.w / 2 + 1) continue; if (Math.hypot(px - HILL.x, pz - HILL.z) < FORT.r + 6) continue; spots.push([px, pz, s * (0.8 + 0.5 * rnd())]); } };
  grove(-205, -110, 45, 26); grove(-90, -95, 30, 12); grove(30, -110, 40, 18); grove(-60, 95, 50, 14, 0.9); grove(170, -60, 35, 14); grove(300, 50, 40, 16);
  grove(560, -80, 40, 18); grove(700, 40, 45, 18); grove(HILL.x - 120, HILL.z - 90, 70, 40, 1.1); grove(HILL.x - 110, HILL.z + 100, 70, 36, 1.1); grove(HILL.x + 40, HILL.z - 140, 60, 30);
  grove(-300, 20, 60, 22); grove(120, 120, 60, 16, 0.9); grove(-120, -20, 20, 6);
  pines(g, spots);
  // far mountains: one continuous ring of ridges (a radial height field), blue-grey with snow on the upper slopes; unlit, with the
  // shading baked into the vertex colours (a painted backdrop; the stills/film tint it per time of day)
  { const NA = 900, NR = 22, pos: number[] = [], col: number[] = [], idx: number[] = [];
    const prof = (a: number) => { let v = 0; for (const [k, ph, w] of [[2, 0.3, 1], [3, 1.7, 0.8], [5, 4.1, 0.6], [8, 2.2, 0.45], [13, 5.3, 0.3], [21, 0.9, 0.2], [34, 3.3, 0.12]]) v += w * Math.sin(a * k + ph); return v; };
    for (let j = 0; j <= NR; j++) for (let i = 0; i <= NA; i++) { const a = (i / NA) * Math.PI * 2, r = j / NR, R = 1900 + r * 800, peak = 170 + 95 * prof(a);
      const ridge = Math.pow(Math.sin(Math.PI * Math.min(1, r * 1.15)), 0.9), y = Math.max(0, peak * ridge * (1 + 0.12 * Math.sin(a * 55 + r * 9))) - 25;
      pos.push(cx + Math.cos(a) * R, y, Math.sin(a) * R);
      const hk = (y + 25) / Math.max(60, peak), streak = Math.pow(Math.abs(Math.sin(a * 140 + 3 * Math.sin(a * 23))), 6) * sm(0.3, 0.8, hk), snowK = sm(0.42, 0.62, hk + 0.08 * Math.sin(a * 40 + r * 7)) * (1 - 0.6 * streak), lit = 0.8 + 0.2 * Math.sin(a * 13 + r * 4 + prof(a * 3));
      col.push((0.46 + 0.42 * snowK) * lit, (0.53 + 0.38 * snowK) * lit, (0.66 + 0.28 * snowK) * lit); }
    for (let j = 0; j < NR; j++) for (let i = 0; i < NA; i++) { const p = j * (NA + 1) + i; idx.push(p, p + NA + 1, p + 1, p + 1, p + NA + 1, p + NA + 2); }
    const geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute("color", new THREE.Float32BufferAttribute(col, 3)); geo.setIndex(idx);
    const mm = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ vertexColors: true, fog: false, side: THREE.DoubleSide })); mm.name = "mountains"; mm.frustumCulled = false; g.add(mm); mountains = mm.material as THREE.MeshBasicMaterial; }
  return { root: g, ticks, mountains };
}

/** red pines: a crooked reddish trunk, short branches ending in flat cloud-like pads of needles (several jittered blobs each),
 *  snow lying on top of each pad but smaller than it, so the green edge shows. Four shapes, instanced. */
const blob = (r: number, seedK: number) => { const b = new THREE.IcosahedronGeometry(r, 1), p = b.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), n = 1 + 0.22 * Math.sin(x * 5.1 / r + seedK) * Math.cos(z * 4.3 / r - seedK) + 0.12 * Math.sin(y * 7 / r + seedK * 2); p.setXYZ(i, x * n, y * n, z * n); }
  return b; };
function pines(g: THREE.Group, spots: [number, number, number][]) {
  const protos = [0, 1, 2, 3].map((v) => { const tr: THREE.BufferGeometry[] = [], fo: THREE.BufferGeometry[] = [], sn: THREE.BufferGeometry[] = [];
    let x = 0, z = 0, y = 0; const H = 8.5 + v * 1.5, lean = (v - 1.5) * 0.09;
    const pad = (cx: number, cy: number, cz: number, R: number, k: number) => { const n = 5 + (k % 3);
      for (let j = 0; j < n; j++) { const a = j * 2.4 + k, d = R * (j ? 0.55 + 0.25 * Math.sin(j * 3.3 + k) : 0), r = R * (0.42 + 0.12 * Math.cos(j * 1.7 + k));
        const b = blob(r, k + j); b.scale(1.15, 0.5, 1.15); b.translate(cx + Math.cos(a) * d, cy + Math.sin(j * 1.9) * R * 0.08, cz + Math.sin(a) * d); fo.push(b.toNonIndexed());
        if ((j + k) % 3 !== 0) { const s2 = blob(r * 0.8, k + j + 9); s2.scale(1.1, 0.26, 1.1); s2.translate(cx + Math.cos(a) * d * 0.95, cy + r * 0.3 + Math.sin(j * 1.9) * R * 0.08, cz + Math.sin(a) * d * 0.95); sn.push(s2.toNonIndexed()); } } };
    for (let k = 0; k < 6; k++) { const len = H / 6, dx = Math.sin(k * 1.7 + v) * 0.45 + lean * len, dz = Math.cos(k * 2.3 + v) * 0.3, r0 = 0.3 - k * 0.04, r1 = r0 - 0.04;
      const c = new THREE.CylinderGeometry(r1, r0, len * 1.04, 7); c.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(dx, len, dz).normalize()));
      c.translate(x + dx / 2, y + len / 2, z + dz / 2); tr.push(c.toNonIndexed()); x += dx; y += len; z += dz;
      if (k >= 2) for (let b = 0; b < 2; b++) { const a = k * 2.1 + b * 3.1 + v, bl = 1.2 + (5 - k) * 0.45, ex = x + Math.cos(a) * bl, ez = z + Math.sin(a) * bl, ey = y - 0.3 + b * 0.45;
        const br = new THREE.CylinderGeometry(0.05, 0.11, bl, 5); br.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(Math.cos(a), 0.3, Math.sin(a)).normalize())); br.translate((x + ex) / 2, ey - 0.15, (z + ez) / 2); tr.push(br.toNonIndexed());
        pad(ex, ey, ez, 1.6 + (5 - k) * 0.3, k * 3 + b + v); } }
    pad(x, y + 0.2, z, 2.6, 40 + v);
    return [mergeGeometries(tr), mergeGeometries(fo), mergeGeometries(sn)]; });
  const fol = new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 0.92, flatShading: true });
  const mats = [real("bark", { metres: 1, own: true, stain: 0.2 }), fol, new THREE.MeshStandardMaterial({ color: "#f0f4fa", roughness: 0.9, flatShading: true })];
  const o = new THREE.Object3D(), col = new THREE.Color();
  protos.forEach((pg, v) => { const mine = spots.filter((_, i) => i % 4 === v); pg.forEach((geo, k) => { const im = new THREE.InstancedMesh(geo, mats[k], mine.length);
    mine.forEach(([x, z, s], i) => { o.position.set(x, groundY(x, z) - 0.1, z); o.rotation.set(0, (x * 13.1 + z * 7.7) % 6.28, 0); o.scale.setScalar(s); o.updateMatrix(); im.setMatrixAt(i, o.matrix);
      if (k === 1) im.setColorAt(i, col.setHSL(0.36 + 0.03 * Math.sin(x + z), 0.32, 0.17 + 0.04 * Math.sin(x * 3.1 - z))); });
    im.castShadow = true; im.receiveShadow = true; g.add(im); }); });
}
/** one pine (not instanced) for close shots */
export function pineAt(g: THREE.Group, x: number, z: number, s = 1) { pines(g, [[x, z, s], [x + 1e5, z, s], [x + 2e5, z, s], [x + 3e5, z, s]]); }

// ======================================================================================================== WOLSEONG
export type Wolseong = { root: THREE.Group; fires: Fire[]; lamps: THREE.Vector3[]; doors: THREE.Object3D[]; windows: THREE.MeshStandardMaterial };
const latticeTex = (() => { let t: THREE.Texture | undefined; return () => {
  if (t) return t; const cv = document.createElement("canvas"); cv.width = 256; cv.height = 512; const c = cv.getContext("2d")!;
  c.fillStyle = "#f4ead2"; c.fillRect(0, 0, 256, 512); c.strokeStyle = "#7a3a24"; c.lineWidth = 7;
  c.strokeRect(4, 4, 248, 504); for (let x = 32; x < 256; x += 32) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, 512); c.stroke(); } for (let y = 32; y < 512; y += 32) { c.beginPath(); c.moveTo(0, y); c.lineTo(256, y); c.stroke(); }
  c.fillStyle = "#7a3a24"; c.fillRect(0, 380, 256, 132); t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t; }; })();
export function wolseong(): Wolseong {
  const g = new THREE.Group(), fires: Fire[] = [], lamps: THREE.Vector3[] = [], doors: THREE.Object3D[] = [], E = M.earth(), S = M.snowP();
  // ---- the rampart: a trapezoid section swept along the crescent, broken by the east gate
  const gap = RAMP.gateW / 2 / RAMP.r;
  const piece = (a0: number, a1: number) => { const n = Math.ceil(((a1 - a0) * RAMP.r) / 1.2), side: number[] = [], top: number[] = [], P = (a: number, r: number, y: number) => [Math.cos(a) * r, y, Math.sin(a) * r];
    const hAt = (a: number) => RAMP.h + 0.6 * Math.sin(a * 9.1) + 0.35 * Math.sin(a * 23.7), wob = (a: number) => 0.5 * Math.sin(a * 13.3) + 0.3 * Math.cos(a * 31.1);
    const sec = (a: number) => { const h = hAt(a), w = wob(a), r = RAMP.r; return [P(a, r - RAMP.base / 2 + w, -0.6), P(a, r - RAMP.top / 2 + w * 0.4, h), P(a, r + RAMP.top / 2 + w * 0.4, h), P(a, r + RAMP.base / 2 + w, -0.6)]; };
    for (let i = 0; i < n; i++) { const A = sec(a0 + ((a1 - a0) * i) / n), B = sec(a0 + ((a1 - a0) * (i + 1)) / n);
      const quad = (arr: number[], a: number[], b: number[], c: number[], d: number[]) => arr.push(...a, ...b, ...c, ...c, ...b, ...d);
      quad(side, A[0], B[0], A[1], B[1]); quad(top, A[1], B[1], A[2], B[2]); quad(side, A[2], B[2], A[3], B[3]); }
    // the cut ends (at the gate and the river): flat faces of rammed earth
    for (const a of [a0, a1]) { const s = sec(a); side.push(...s[0], ...s[1], ...s[2], ...s[0], ...s[2], ...s[3]); }
    for (const [arr, m] of [[side, E], [top, S]] as const) { const geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.Float32BufferAttribute(arr, 3)); geo.computeVertexNormals();
      const me = new THREE.Mesh(geo, m); (me.material as THREE.MeshStandardMaterial).side = THREE.DoubleSide; me.castShadow = me.receiveShadow = true; g.add(me); }
    // snow drifts clinging to the slopes and the foot, dry grass on the slopes
    for (let i = 0; i < n * 0.5; i++) { const a = a0 + rnd() * (a1 - a0), out = rnd() > 0.5 ? 1 : -1, k = rnd(), r = RAMP.r + out * (RAMP.top / 2 + k * (RAMP.base - RAMP.top) / 2), y = hAt(a) * (1 - k) - 0.3;
      const l = new THREE.Mesh(snowLump(0.8 + rnd() * 1.6), M.snowF()); l.position.set(Math.cos(a) * r, y, Math.sin(a) * r); l.rotation.set(out * (0.9) * Math.sin(a) , rnd(), -out * 0.9 * Math.cos(a)); l.receiveShadow = true; g.add(l); }
    // the palisade on the outer edge of the top: sharpened grey logs
    const logs = Math.ceil(((a1 - a0) * (RAMP.r + 1.6)) / 0.36), lg = new THREE.CylinderGeometry(0.15, 0.17, 2.6, 7); lg.translate(0, 1.3, 0);
    const tip = new THREE.ConeGeometry(0.15, 0.4, 7); tip.translate(0, 2.8, 0); const lgeo = mergeGeometries([lg.toNonIndexed(), tip.toNonIndexed()]);
    const im = new THREE.InstancedMesh(lgeo, real("wood", { metres: 1, own: true, stain: 0.3, tint: "#b8b0a8" }), logs), o = new THREE.Object3D();
    for (let i = 0; i < logs; i++) { const a = a0 + ((a1 - a0) * (i + 0.5)) / logs, r = RAMP.r + RAMP.top / 2 - 0.45; o.position.set(Math.cos(a) * r, hAt(a) - 0.3, Math.sin(a) * r); o.rotation.set((rnd() - 0.5) * 0.05, rnd() * 6, (rnd() - 0.5) * 0.05); o.scale.set(1, 0.9 + rnd() * 0.25, 1); o.updateMatrix(); im.setMatrixAt(i, o.matrix); }
    im.castShadow = true; im.receiveShadow = true; g.add(im);
    // a rail behind the logs
    for (const y of [0.6, 1.9]) for (let i = 0; i < n; i += 4) { const a = a0 + ((a1 - a0) * (i + 2)) / n, r = RAMP.r + RAMP.top / 2 - 0.75, len = ((a1 - a0) * RAMP.r * 4) / n + 0.3;
      const b = box(g, 0.1, 0.12, len, M.wood(), Math.cos(a) * r, hAt(a) - 0.3 + y, Math.sin(a) * r); b.rotation.y = -a; }
  };
  piece(RAMP.a0, Math.PI * 2 - gap); piece(Math.PI * 2 + gap, RAMP.a1);
  // ---- the east gate: two great posts, the double door, a beam, and a small tiled pavilion over the passage
  const gx = RAMP.r, gw = RAMP.gateW;
  const gate = new THREE.Group(); gate.position.set(gx, 0, 0); g.add(gate);
  for (const s of [-1, 1]) { cyl(gate, 0.42, 0.46, 8.6, M.redwood(), -RAMP.top / 2 + 0.6, 0, s * (gw / 2 - 0.5), 16); cyl(gate, 0.42, 0.46, 8.6, M.redwood(), RAMP.top / 2 - 0.6, 0, s * (gw / 2 - 0.5), 16);
    const dr = new THREE.Group(); dr.position.set(0, 0, s * (gw / 2 - 0.9)); for (let k = 0; k < 7; k++) box(dr, 0.18, 5.6, 0.42, M.wood(), 0, 0, -s * (0.25 + k * 0.42));
    for (const y of [1.0, 2.8, 4.6]) box(dr, 0.1, 0.22, 2.9, flatMat("#2a2a2c", 0.5, 0.6), -0.12, y, -s * 1.45); for (let k = 0; k < 8; k++) cyl(dr, 0.05, 0.05, 0.05, flatMat("#b88a3a", 0.4, 0.8), -0.15, 1.2 + (k % 4) * 1.1, -s * (0.6 + Math.floor(k / 4) * 1.6), 8);
    gate.add(dr); doors.push(dr); }
  box(gate, RAMP.top + 0.6, 0.7, gw + 0.4, M.redwood(), 0, 5.6, 0); box(gate, RAMP.top + 1.2, 0.5, gw + 2, M.redwood(), 0, 8.6, 0);
  { const r = roof({ w: RAMP.top + 4.6, d: gw + 4.4, H: 2.6, ridge: 0.6, kind: "tile", snow: 0.8, lift: 0.7 }); r.g.rotation.y = Math.PI / 2; r.g.position.set(0, 9.1, 0); gate.add(r.g);
    for (const s of [-1, 1]) for (const t of [-1, 1]) cyl(gate, 0.2, 0.22, 1.2, M.redwood(), t * (RAMP.top / 2 - 0.6), 9.0, s * (gw / 2 - 0.5), 10);
    box(gate, RAMP.top + 1.6, 0.3, gw + 2.4, M.jade(), 0, 9.85, 0); }
  for (const s of [-1, 1]) { const f = fire(1.0, 0.6, { smoke: true }); f.g.position.set(gx + RAMP.top / 2 + 1.2, 3.1, s * (gw / 2 + 1.2)); g.add(f.g); fires.push(f); lamps.push(f.g.position.clone().add(new THREE.Vector3(0, 0.4, 0)));
    cyl(g, 0.12, 0.14, 3.0, M.wood(), gx + RAMP.top / 2 + 1.2, 0, s * (gw / 2 + 1.2), 8); cyl(g, 0.34, 0.24, 0.35, flatMat("#24201e", 0.5, 0.6), gx + RAMP.top / 2 + 1.2, 2.82, s * (gw / 2 + 1.2), 10); }
  // ---- the yard: trodden snow ground is the land's; a patch of beaten frozen earth before the hall
  const yp = new THREE.Mesh(new THREE.CircleGeometry(16, 48), M.yard()); yp.rotation.x = -Math.PI / 2; yp.scale.set(1.3, 0.75, 1); yp.position.set(0, 0.02, -2); yp.receiveShadow = true; g.add(yp);
  // ---- THE HALL on its granite platform
  const { x: hx, z: hz, w: pw, d: pd, plat } = HALL, Gr = M.granite();
  box(g, pw, plat, pd, Gr, hx, 0, hz); box(g, pw + 0.3, 0.14, pd + 0.3, Gr, hx, plat - 0.14, hz);
  const fz = hz + pd / 2; for (let i = 0; i < STEPS.n; i++) box(g, STEPS.w, plat - i * (plat / STEPS.n), 0.48, Gr, hx, 0, fz + 0.24 + i * 0.48);
  for (const s of [-1, 1]) box(g, 0.35, plat + 0.3, STEPS.n * 0.48, Gr, hx + s * (STEPS.w / 2 + 0.17), 0, fz + STEPS.n * 0.24);
  const fw = HALL.bays * HALL.bay, fd = HALL.depth, y0 = plat, R = M.redwood(), J = M.jade();
  const colsX = Array.from({ length: HALL.bays + 1 }, (_, i) => hx - fw / 2 + i * HALL.bay), colsZ = [hz - fd / 2, hz + fd / 2];
  for (const cx2 of colsX) for (const cz of colsZ) { cyl(g, 0.4, 0.44, 0.22, Gr, cx2, y0, cz, 12); cyl(g, 0.26, 0.29, HALL.col, R, cx2, y0 + 0.22, cz, 16);
    for (let k = 0; k < 3; k++) box(g, 0.5 + k * 0.32, 0.2, 0.5 + k * 0.32, k % 2 ? R : J, cx2, y0 + HALL.col + 0.12 + k * 0.2, cz); }
  for (const cz of [hz - fd / 2, hz]) cyl(g, 0.26, 0.29, HALL.col, R, hx - fw / 2, y0 + 0.22, cz + fd / 4, 16);
  for (const cz of colsZ) { box(g, fw + 0.6, 0.42, 0.38, R, hx, y0 + HALL.col - 0.2, cz); box(g, fw + 1.0, 0.3, 0.5, J, hx, y0 + HALL.col + 0.7, cz); }
  for (const cx2 of [hx - fw / 2, hx + fw / 2]) { box(g, 0.38, 0.42, fd + 0.6, R, cx2, y0 + HALL.col - 0.2, hz); box(g, 0.5, 0.3, fd + 1.0, J, cx2, y0 + HALL.col + 0.7, hz); }
  // walls: plaster panels on the back and the sides, lattice doors along the front lit from inside (warm at night)
  const winMat = new THREE.MeshStandardMaterial({ map: latticeTex(), emissiveMap: latticeTex(), emissive: "#ffb060", emissiveIntensity: 0, roughness: 0.9 });
  box(g, fw - 0.3, HALL.col - 0.5, 0.2, M.plaster(), hx, y0 + 0.22, hz - fd / 2 + 0.05);
  for (const cx2 of [hx - fw / 2, hx + fw / 2]) box(g, 0.2, HALL.col - 0.5, fd - 0.3, M.plaster(), cx2, y0 + 0.22, hz);
  box(g, fw - 0.4, HALL.col - 0.4, fd - 0.6, dark, hx, y0 + 0.1, hz);
  for (let i = 0; i < HALL.bays; i++) for (let k = 0; k < 2; k++) { const dx = hx - fw / 2 + i * HALL.bay + HALL.bay * (0.27 + k * 0.46);
    const pnl = new THREE.Mesh(new THREE.PlaneGeometry(HALL.bay * 0.44, HALL.col - 0.75), winMat); pnl.position.set(dx, y0 + 0.22 + (HALL.col - 0.75) / 2, hz + fd / 2 - 0.02); g.add(pnl); }
  box(g, fw, 0.18, 0.3, R, hx, y0 + 0.22, hz + fd / 2 - 0.05);
  { const r = roof({ w: fw + 2 * HALL.eave + 1.2, d: fd + 2 * HALL.eave + 1.4, H: 3.7, ridge: (fw + 2 * HALL.eave) / 2 - (fd + 2 * HALL.eave) / 2 + 1.2, kind: "tile", snow: 0.86, under: M.jade() });
    r.g.position.set(hx, y0 + HALL.col + 0.85, hz); g.add(r.g);
    // rafter ends under the front and back eaves
    const rg = new THREE.CylinderGeometry(0.09, 0.09, 0.5, 8); rg.rotateX(Math.PI / 2);
    for (const s of [-1, 1]) for (let i = 0; i < 46; i++) { const x = hx - fw / 2 - HALL.eave + 0.2 + i * ((fw + 2 * HALL.eave - 0.4) / 45), z = hz + s * (fd / 2 + HALL.eave + 0.45);
      const m = new THREE.Mesh(rg, i % 2 ? J : R); m.position.set(x, y0 + HALL.col + 0.85 + r.Y(x - hx, s * (fd / 2 + HALL.eave + 0.45)) - 0.34, z); g.add(m); } }
  // stone lanterns and the queen's banners (red with a gold border) either side of the steps
  for (const s of [-1, 1]) { const lx = hx + s * 4.2, lz = fz + 2.0; cyl(g, 0.45, 0.55, 0.3, Gr, lx, 0, lz, 8); cyl(g, 0.16, 0.2, 1.1, Gr, lx, 0.3, lz, 8); box(g, 0.7, 0.55, 0.7, Gr, lx, 1.4, lz); box(g, 0.95, 0.14, 0.95, Gr, lx, 1.95, lz);
    const lf = fire(0.32, 0.26, { glow: 0.5 }); lf.g.position.set(lx, 1.48, lz); g.add(lf.g); fires.push(lf); lamps.push(lf.g.position.clone().add(new THREE.Vector3(0, 0.2, 0))); }
  // braziers: iron bowls on three legs, a log fire; torches on poles (iron baskets)
  for (const [bx, bz] of BRAZIERS) { for (let k = 0; k < 3; k++) { const a = k * 2.094, leg = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 1.05, 6), flatMat("#2a2624", 0.5, 0.7)); leg.position.set(bx + Math.cos(a) * 0.32, 0.5, bz + Math.sin(a) * 0.32); leg.rotation.set(Math.sin(a) * 0.25, 0, -Math.cos(a) * 0.25); leg.castShadow = true; g.add(leg); }
    const bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.32, 0.32, 16, 1, true), flatMat("#2a2624", 0.45, 0.7)); bowl.material.side = THREE.DoubleSide; bowl.position.set(bx, 1.05, bz); bowl.castShadow = true; g.add(bowl);
    for (let k = 0; k < 4; k++) { const lg = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.07, 0.7, 6), M.bark()); lg.rotation.set(Math.PI / 2, k * 0.8, 0.3); lg.position.set(bx, 1.15, bz); g.add(lg); }
    const f = fire(1.05, 0.85, { tongues: 4, smoke: true, glow: 0.6 }); f.g.position.set(bx, 1.12, bz); g.add(f.g); fires.push(f); lamps.push(new THREE.Vector3(bx, 1.7, bz)); }
  for (const [tx, tz] of TORCHES) { cyl(g, 0.07, 0.09, 2.6, M.wood(), tx, 0, tz, 7); const bk = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.12, 0.3, 8, 1, true), flatMat("#24201e", 0.5, 0.6)); bk.material.side = THREE.DoubleSide; bk.position.set(tx, 2.7, tz); g.add(bk);
    const f = fire(0.75, 0.45, { smoke: true }); f.g.position.set(tx, 2.72, tz); g.add(f.g); fires.push(f); lamps.push(new THREE.Vector3(tx, 3.1, tz)); }
  // racks of spears and shields by the walls, a water jar, firewood stacks
  for (const [x, z, ry] of [[-15, -6, 0.4], [15.5, -6, -0.4]] as const) { const rk = new THREE.Group(); rk.position.set(x, 0, z); rk.rotation.y = ry; g.add(rk);
    box(rk, 2.6, 0.1, 0.12, M.wood(), 0, 1.4, 0); box(rk, 2.6, 0.1, 0.12, M.wood(), 0, 0.3, 0); for (const s of [-1, 1]) box(rk, 0.1, 1.6, 0.12, M.wood(), s * 1.25, 0, 0);
    for (let k = 0; k < 7; k++) { const sp = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 3.0, 5), M.wood()); sp.position.set(-1.1 + k * 0.36, 1.5, 0.08); sp.rotation.z = 0.06; rk.add(sp);
      const hd2 = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.35, 6), flatMat("#9aa0a8", 0.35, 0.8)); hd2.position.set(-1.1 + k * 0.36 + 0.09, 3.15, 0.08); rk.add(hd2); }
    for (let k = 0; k < 3; k++) { const sh = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.08, 18), flatMat(k % 2 ? "#7a2a22" : "#3a3a3e", 0.7)); sh.rotation.x = Math.PI / 2 - 0.25; sh.position.set(-0.8 + k * 0.8, 0.5, 0.35); sh.castShadow = true; rk.add(sh); } }
  for (const [x, z] of [[9, 9], [-12.5, 8]]) for (let k = 0; k < 9; k++) { const lg = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.1, 1.1, 7), M.bark()); lg.rotation.set(0, 0, Math.PI / 2); lg.position.set(x, 0.1 + Math.floor(k / 4) * 0.18, z - 0.4 + (k % 4) * 0.2 + (Math.floor(k / 4) % 2) * 0.1); lg.castShadow = true; g.add(lg); }
  // snow heaped at the edges of the yard (shovelled)
  for (let i = 0; i < 40; i++) { const a = rnd() * 6.28, r = YARD.r - 2 + rnd() * 4, x = Math.cos(a) * r, z = Math.sin(a) * r; if (z > YARD.southZ - 4 || Math.abs(Math.atan2(z, x)) < 0.25) continue;
    const l = new THREE.Mesh(snowLump(1.2 + rnd() * 1.4), M.snowF()); l.position.set(x, 0, z); l.rotation.y = rnd() * 6; l.receiveShadow = true; l.castShadow = true; g.add(l); }
  // two small side pavilions (east and west of the yard)
  for (const s of [-1, 1]) { const px = s * 19, pz = -4; box(g, 7.4, 0.6, 5.6, Gr, px, 0, pz);
    for (const ax of [-1, 1]) for (const az of [-1, 1]) cyl(g, 0.2, 0.22, 3.2, R, px + ax * 3.0, 0.6, pz + az * 2.2, 12);
    box(g, 6.0, 3.0, 0.15, M.plaster(), px, 0.6, pz - 2.2); box(g, 6.4, 0.3, 4.8, R, px, 3.7, pz);
    const r = roof({ w: 10, d: 8.2, H: 2.4, ridge: 1.8, kind: "tile", snow: 0.85, under: M.jade() }); r.g.position.set(px, 4.0, pz); r.g.rotation.y = 0; g.add(r.g); }
  return { root: g, fires, lamps, doors, windows: winMat };
}

// ======================================================================================================== THE STAR TOWER
/** the granite bottle tower: a two-step square base, 27 courses of curved blocks narrowing upwards, the square window facing south
 *  between courses 13 and 15, two crossed square frames of beams on top. A path of trodden snow leads to it. */
export function tower() {
  const g = new THREE.Group(), Gr = M.granite(); g.position.set(TOWER.x, groundY(TOWER.x, TOWER.z), TOWER.z);
  box(g, 5.4, 0.4, 5.4, Gr, 0, 0, 0); box(g, 5.0, 0.4, 5.0, Gr, 0, 0.4, 0);
  const rOf = (t: number) => TOWER.rTop + (TOWER.rBase - TOWER.rTop) * (t < 0.12 ? 1 - 0.25 * (t / 0.12) * (t / 0.12) + 0.06 * Math.sin(Math.PI * t / 0.12) : 0.75 * Math.pow(1 - (t - 0.12) / 0.88, 2.3));
  const prof: THREE.Vector2[] = []; for (let i = 0; i <= 48; i++) { const t = i / 48; prof.push(new THREE.Vector2(rOf(t), 0.8 + t * (TOWER.h - 0.8))); }
  const body = new THREE.Mesh(new THREE.LatheGeometry(prof, 40), Gr); body.castShadow = body.receiveShadow = true; g.add(body);
  // the window: a dark square opening on the south face (+z), with a stone sill
  const wy = 0.8 + (TOWER.h - 0.8) * 0.5, rAt = (y: number) => rOf((y - 0.8) / (TOWER.h - 0.8));
  const win = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.95, 0.9), flatMat("#0e0c0c", 1)); win.position.set(0, wy, rAt(wy) - 0.38); g.add(win);
  box(g, 1.35, 0.16, 0.42, Gr, 0, wy - 0.56, rAt(wy) - 0.05); box(g, 1.35, 0.16, 0.42, Gr, 0, wy + 0.47, rAt(wy) - 0.05);
  for (const s of [-1, 1]) box(g, 0.2, 1.1, 0.42, Gr, s * 0.58, wy - 0.5, rAt(wy) - 0.05);
  // the top frames: two squares of long granite beams, one over the other, crossed
  for (const [y, k] of [[TOWER.h, 0], [TOWER.h + 0.34, 1]] as const) { const s = TOWER.rTop * 2 + 0.3;
    for (const sgn of [-1, 1]) { box(g, s + 0.4, 0.32, 0.34, Gr, 0, y, sgn * (s / 2 - 0.17)); box(g, 0.34, 0.32, s + 0.4, Gr, sgn * (s / 2 - 0.17), y, 0); } void k; }
  // snow on the base steps and on the frames
  box(g, 5.5, 0.08, 5.5, M.snowF(), 0, 0.4, 0); for (const sgn of [-1, 1]) box(g, TOWER.rTop * 2 + 0.6, 0.1, 0.36, M.snowP(), 0, TOWER.h + 0.66, sgn * (TOWER.rTop + 0.15 - 0.17));
  return g;
}

/** the crater where the star fell: a dark ring of scorched earth in the snow, thrown snow round it, a black stone in the middle, smoke */
export function crater() {
  const g = new THREE.Group(), y = groundY(CRATER.x, CRATER.z); g.position.set(CRATER.x, y, CRATER.z);
  const pit = new THREE.Mesh(new THREE.RingGeometry(0.2, CRATER.r * 1.25, 48, 3), flatMat("#2c241e", 1)); pit.rotation.x = -Math.PI / 2; pit.position.y = 0.04; pit.receiveShadow = true; g.add(pit);
  const soft = (() => { const cv = document.createElement("canvas"); cv.width = cv.height = 256; const c = cv.getContext("2d")!; const gg = c.createRadialGradient(128, 128, 30, 128, 128, 128);
    gg.addColorStop(0, "rgba(40,32,28,.85)"); gg.addColorStop(0.55, "rgba(70,58,50,.45)"); gg.addColorStop(1, "rgba(90,80,74,0)"); c.fillStyle = gg; c.fillRect(0, 0, 256, 256); const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t; })();
  const scorch = new THREE.Mesh(new THREE.CircleGeometry(CRATER.r * 2.4, 48), new THREE.MeshStandardMaterial({ map: soft, roughness: 1, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 })); scorch.rotation.x = -Math.PI / 2; scorch.position.y = 0.03; g.add(scorch);
  for (let i = 0; i < 26; i++) { const a = (i / 26) * 6.28 + rnd() * 0.2, r = CRATER.r * (1.18 + rnd() * 0.2), ch = new THREE.Mesh(new THREE.DodecahedronGeometry(0.3 + rnd() * 0.35, 1), i % 3 ? M.rock() : flatMat("#2a2624", 0.95));
    ch.position.set(Math.cos(a) * r, 0.05, Math.sin(a) * r); ch.scale.y = 0.55; ch.rotation.set(rnd() * 3, rnd() * 3, 0); ch.castShadow = ch.receiveShadow = true; g.add(ch); }
  for (let i = 0; i < 16; i++) { const a = rnd() * 6.28, r = CRATER.r * (1.6 + rnd() * 1.4), l = new THREE.Mesh(snowLump(0.4 + rnd() * 0.6), M.snowF()); l.position.set(Math.cos(a) * r, 0, Math.sin(a) * r); g.add(l); }
  // charred clods inside the pit, embers glowing between them
  for (let i = 0; i < 22; i++) { const a = rnd() * 6.28, r = rnd() * CRATER.r * 0.95, cl = new THREE.Mesh(new THREE.DodecahedronGeometry(0.12 + rnd() * 0.2, 0), flatMat("#171414", 1)); cl.position.set(Math.cos(a) * r, 0.02, Math.sin(a) * r); cl.scale.y = 0.5; g.add(cl); }
  const emb = new THREE.MeshBasicMaterial({ color: "#ff8a3a" }); for (let i = 0; i < 30; i++) { const a = rnd() * 6.28, r = rnd() * CRATER.r * 0.8, e = new THREE.Mesh(new THREE.SphereGeometry(0.04 + rnd() * 0.04, 6, 4), emb); e.position.set(Math.cos(a) * r, 0.04, Math.sin(a) * r); g.add(e); }
  // the star stone: a jagged black rock, half sunk, with glowing cracks
  const sg = new THREE.DodecahedronGeometry(0.55, 0); const st = new THREE.Mesh(sg, flatMat("#1c1a1c", 0.5, 0.3)); st.scale.set(1.25, 0.65, 1); st.position.y = 0.05; st.rotation.set(0.3, 0.7, 0.2); st.castShadow = true; g.add(st);
  const cr = new THREE.Mesh(new THREE.DodecahedronGeometry(0.565, 0), new THREE.MeshBasicMaterial({ color: "#ff9a40", wireframe: true })); cr.scale.copy(st.scale); cr.position.copy(st.position); cr.rotation.copy(st.rotation); g.add(cr);
  const glow = new THREE.Mesh(new THREE.CircleGeometry(1.0, 24), new THREE.MeshBasicMaterial({ color: "#ff7a30", transparent: true, opacity: 0.0 })); glow.rotation.x = -Math.PI / 2; glow.position.y = 0.06; g.add(glow);
  const sm2 = smoke(16, 1.5, "#3c3e44", 14); sm2.g.position.y = 0.3; g.add(sm2.g);
  return { g, smoke: sm2, glow, stone: st };
}

// ======================================================================================================== THE VILLAGE
export function village() {
  const g = new THREE.Group(), smokes: ReturnType<typeof smoke>[] = [], windows: THREE.MeshStandardMaterial[] = [];
  for (let i = 0; i < VILLAGE.n; i++) { const side = i % 2 ? 1 : -1, x = VILLAGE.x - 70 + i * 17 + (rnd() - 0.5) * 6, z = roadZ(x) + side * (12 + rnd() * 10), ry = (rnd() - 0.5) * 0.4, w = 7 + rnd() * 2.5, d = 4.6 + rnd();
    const h = new THREE.Group(); h.position.set(x, groundY(x, z), z); h.rotation.y = ry + (side > 0 ? Math.PI : 0); g.add(h);
    add(h, lumpy(w, 2.1, d, 0.03, 2), M.mud(), 0, 1.05, 0);
    box(h, 0.9, 1.75, 0.08, M.wood(), -w * 0.2, 0, -d / 2 - 0.02);
    const wm = new THREE.MeshStandardMaterial({ color: "#e8dcc0", emissive: "#ffb060", emissiveIntensity: 0, roughness: 0.9 }); windows.push(wm);
    const wn = new THREE.Mesh(new THREE.PlaneGeometry(0.6, 0.5), wm); wn.position.set(w * 0.22, 1.3, -d / 2 - 0.02); wn.rotation.y = Math.PI; h.add(wn);
    const r = roof({ w: w + 1.6, d: d + 1.8, H: 1.9, ridge: (w - d) / 2 + 0.6, kind: "thatch", snow: 0.95 }); r.g.position.y = 2.0; h.add(r.g);
    // ropes over the thatch
    for (let k = -2; k <= 2; k++) { const rp = new THREE.Mesh(new THREE.TorusGeometry(1, 0.03, 4, 20, Math.PI), flatMat("#6a5030", 1)); rp.scale.set((d + 1.8) / 2, 1.9 + 0.02, 1); rp.rotation.y = Math.PI / 2; rp.position.set(k * w * 0.18, 2.0, 0); h.add(rp); }
    // a low stone fence round the yard, a straw stack, a chimney with smoke
    for (const [fx, fz, fl, fr] of [[0, -d / 2 - 4, w + 4, 0], [-w / 2 - 2, -d / 2 - 1.5, 5, Math.PI / 2]] as const) { const f = add(h, lumpy(fl, 0.8, 0.6, 0.05, 2), M.drystone(), fx, 0.4, fz); f.rotation.y = fr; box(h, fl, 0.12, 0.7, M.snowF(), fx, 0.82, fz, fr); }
    const stack = new THREE.Mesh(new THREE.SphereGeometry(1.0, 12, 8), M.thatch()); stack.scale.set(1, 1.3, 1); stack.position.set(w / 2 + 1.6, 1.0, 1); h.add(stack);
    cyl(h, 0.22, 0.26, 2.8, M.mud(), w / 2 - 0.4, 0, d / 2 + 0.4, 8);
    const sk = smoke(10, 0.6, "#b4b8c0", 6); sk.g.position.set(w / 2 - 0.4, 2.9, d / 2 + 0.4); h.add(sk.g); smokes.push(sk); }
  return { g, smokes, windows };
}

// ======================================================================================================== MYEONGHWAL
const bannerTex = (() => { let t: THREE.Texture | undefined; return () => {
  if (t) return t; const cv = document.createElement("canvas"); cv.width = 256; cv.height = 512; const c = cv.getContext("2d")!;
  c.fillStyle = "#16141a"; c.fillRect(0, 0, 256, 512); c.fillStyle = "#b8282a"; c.beginPath(); c.arc(128, 200, 70, 0, 7); c.fill();
  c.strokeStyle = "#e8c060"; c.lineWidth = 10; c.strokeRect(10, 10, 236, 492);
  for (let i = 0; i < 6; i++) { c.fillStyle = "#16141a"; c.beginPath(); c.moveTo(i * 43, 512); c.lineTo(i * 43 + 21, 470); c.lineTo(i * 43 + 43, 512); c.fill(); }
  t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t; }; })();
export type Banner = { g: THREE.Group; cloth: THREE.Mesh; tick: (f: number) => void };
/** a black war banner (red disc, gold border) on a pole: the cloth hangs from a cross-bar and ripples in the wind */
export function banner(h = 6, s = 1): Banner {
  const g = new THREE.Group(); cyl(g, 0.06 * s, 0.07 * s, h, M.wood(), 0, 0, 0, 7); box(g, 1.5 * s, 0.07, 0.07, M.wood(), 0.7 * s, h - 0.3, 0);
  const tip = new THREE.Mesh(new THREE.ConeGeometry(0.08 * s, 0.4 * s, 6), flatMat("#c8a040", 0.4, 0.7)); tip.position.y = h + 0.2 * s; g.add(tip);
  const geo = new THREE.PlaneGeometry(1.4 * s, 2.8 * s, 14, 20); geo.translate(0.72 * s, h - 0.32 - 1.4 * s, 0); const base = Float32Array.from(geo.attributes.position.array as Float32Array);
  const cloth = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: bannerTex(), roughness: 0.9, side: THREE.DoubleSide })); cloth.castShadow = true; g.add(cloth);
  const tick = (f: number) => { const p = geo.attributes.position as THREE.BufferAttribute, t = f / 30;
    for (let i = 0; i < p.count; i++) { const x = base[i * 3], y = base[i * 3 + 1], k = Math.max(0, x / (1.4 * s)), w = Math.sin(x * 2.6 / s - t * 4.2 + y * 0.4) * 0.16 * s * k + Math.sin(x * 5 / s - t * 7) * 0.04 * s * k; p.setZ(i, w); }
    p.needsUpdate = true; geo.computeVertexNormals(); };
  tick(0); return { g, cloth, tick };
}
export type Fort = { root: THREE.Group; fires: Fire[]; lamps: THREE.Vector3[]; banners: Banner[]; tents: THREE.Object3D[] };
export function myeonghwal(): Fort {
  const g = new THREE.Group(), fires: Fire[] = [], lamps: THREE.Vector3[] = [], banners: Banner[] = [], tents: THREE.Object3D[] = [], DS = M.drystone(), S = M.snowP();
  const C = (a: number, r: number) => [HILL.x + Math.cos(a) * r, HILL.z + Math.sin(a) * r] as const;
  // the dry-stone wall: segments round the hilltop that follow the ground, with a gap for the west gate
  const n = 120, gap = 5 / FORT.r;
  for (let i = 0; i < n; i++) { const a0 = (i / n) * Math.PI * 2, a1 = ((i + 1) / n) * Math.PI * 2, am = (a0 + a1) / 2; if (Math.abs(Math.atan2(Math.sin(am - FORT.gateA), Math.cos(am - FORT.gateA))) < gap) continue;
    const [x, z] = C(am, FORT.r), len = (a1 - a0) * FORT.r + 0.3, y = groundY(x, z), hh = FORT.wallH + 0.4 * Math.sin(i * 1.7);
    const s = add(g, lumpy(1.7, hh + 0.8, len, 0.06, 2), DS, x, y - 0.4 + (hh + 0.8) / 2, z); s.rotation.y = -am;
    const cap = add(g, lumpy(1.8, 0.16, len, 0.04, 2), M.snowF(), x, y + hh + 0.06, z); cap.rotation.y = -am; }
  // the gate: two posts and a lintel of logs
  for (const s of [-1, 1]) { const [x, z] = C(FORT.gateA + s * gap * 1.1, FORT.r); cyl(g, 0.3, 0.34, 5.2, M.bark(), x, groundY(x, z) - 0.2, z, 9); }
  { const [x, z] = C(FORT.gateA, FORT.r); const l = box(g, 0.5, 0.5, 11.5, M.bark(), x, groundY(x, z) + 4.7, z); l.rotation.y = -FORT.gateA; }
  // tents: A-frames of brown felt with a ridge pole, snow on the ridge, guy ropes; in two rings inside the wall
  for (let i = 0; i < 14; i++) { const a = (i / 14) * Math.PI * 2 + 0.2, r = i % 2 ? 26 : 40, [x, z] = C(a, r); if (Math.abs(Math.atan2(Math.sin(a - FORT.gateA), Math.cos(a - FORT.gateA))) < 0.35) continue;
    const t = new THREE.Group(); t.position.set(x, groundY(x, z), z); t.rotation.y = -a + Math.PI / 2; g.add(t); tents.push(t);
    const L = 4.4, W = 3.4, H = 2.5, F = M.felt();
    for (const s of [-1, 1]) { const p = new THREE.Mesh(new THREE.PlaneGeometry(L, Math.hypot(W / 2, H)), F); p.position.set(0, H / 2, (s * W) / 4); p.rotation.x = s * (Math.PI / 2 - Math.atan2(H, W / 2)); (p.material as THREE.MeshStandardMaterial).side = THREE.DoubleSide; p.castShadow = p.receiveShadow = true; t.add(p); }
    const tri = new THREE.Shape(); tri.moveTo(-W / 2, 0); tri.lineTo(W / 2, 0); tri.lineTo(0, H); tri.lineTo(-W / 2, 0);
    const back = new THREE.Mesh(new THREE.ShapeGeometry(tri), F); back.rotation.y = Math.PI / 2; back.position.x = -L / 2; t.add(back);
    const door = new THREE.Mesh(new THREE.ShapeGeometry(tri), dark); door.rotation.y = Math.PI / 2; door.position.x = L / 2 - 0.02; door.scale.set(0.6, 0.75, 1); t.add(door);
    box(t, L + 0.4, 0.1, 0.1, M.wood(), 0, H, 0); box(t, L - 0.4, 0.1, 0.5, M.snowF(), 0, H + 0.02, 0); }
  // bonfires with log rings and stones, a ring of logs to sit on
  for (const [a, r] of [[0.9, 18], [3.6, 16], [5.4, 22]] as const) { const [x, z] = C(a, r), y = groundY(x, z);
    for (let k = 0; k < 10; k++) { const b = k * 0.628, st = new THREE.Mesh(new THREE.DodecahedronGeometry(0.22, 0), M.rock()); st.position.set(x + Math.cos(b) * 1.1, y + 0.1, z + Math.sin(b) * 1.1); g.add(st); }
    for (let k = 0; k < 6; k++) { const lg = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 1.4, 6), M.bark()); lg.position.set(x, y + 0.45, z); lg.rotation.set(0.9, k * 1.05, 0); g.add(lg); }
    const f = fire(2.0, 1.4, { tongues: 5, smoke: true, glow: 0.7, smokeH: 18 }); f.g.position.set(x, y + 0.1, z); g.add(f.g); fires.push(f); lamps.push(new THREE.Vector3(x, y + 1.4, z));
    for (let k = 0; k < 4; k++) { const b = k * 1.57 + 0.4, lg = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.22, 2.2, 8), M.bark()); lg.rotation.set(0, -b, Math.PI / 2); lg.position.set(x + Math.cos(b) * 3.3, y + 0.2, z + Math.sin(b) * 3.3); lg.castShadow = true; g.add(lg); } }
  // banners round the camp and two big ones at the gate
  for (let i = 0; i < 10; i++) { const a = (i / 10) * Math.PI * 2 + 0.31, [x, z] = C(a, FORT.r - 4); const b = banner(6.5); b.g.position.set(x, groundY(x, z), z); b.g.rotation.y = -0.6 + i * 0.37; g.add(b.g); banners.push(b); }
  for (const s of [-1, 1]) { const [x, z] = C(FORT.gateA + s * gap * 2.2, FORT.r + 2); const b = banner(8.5, 1.35); b.g.position.set(x, groundY(x, z), z); b.g.rotation.y = 1.4; g.add(b.g); banners.push(b); }
  // stacks of spears and shields
  for (let i = 0; i < 6; i++) { const a = i * 1.05 + 0.5, [x, z] = C(a, 31), y = groundY(x, z);
    for (let k = 0; k < 6; k++) { const b = k * 1.05, sp = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 3.0, 5), M.wood()); sp.position.set(x + Math.cos(b) * 0.4, y + 1.4, z + Math.sin(b) * 0.4); sp.rotation.set(-Math.sin(b) * 0.15, 0, Math.cos(b) * 0.15); g.add(sp); } }
  // the chief's rock outside the gate: a big flat-topped boulder, snow on its top and at its foot
  { const y = groundY(CHIEF_ROCK.x, CHIEF_ROCK.z), rk = new THREE.Mesh(new THREE.DodecahedronGeometry(2.0, 2), M.rock()); const p = rk.geometry.attributes.position;
    for (let i = 0; i < p.count; i++) { const yy = p.getY(i); p.setY(i, Math.min(yy, 0.9) * 0.9); p.setX(i, p.getX(i) * (1 + 0.1 * Math.sin(yy * 4))); } rk.geometry.computeVertexNormals();
    rk.scale.setScalar(0.7); rk.position.set(CHIEF_ROCK.x, y + 0.4, CHIEF_ROCK.z); rk.castShadow = rk.receiveShadow = true; g.add(rk);
    const sn = new THREE.Mesh(snowLump(1.0), M.snowF()); sn.position.set(CHIEF_ROCK.x + 0.3, y + 0.94, CHIEF_ROCK.z - 0.2); g.add(sn); }
  return { root: g, fires, lamps, banners, tents };
}

/** the floor of a character standing on the chief's rock */
export const ROCK_TOP = () => groundY(CHIEF_ROCK.x, CHIEF_ROCK.z) + 0.93;
export { PLAT_Y };

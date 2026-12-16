// pajaro_pintado · small props (shared with video 01): flat-colour materials, clay jars and the hero's jug, water barrels,
// baskets, rollers, palms, pennants and the painted signs. Simple shapes, clean colours (references/look_and_light.md §6).
import * as THREE from "three";
import { worldMat } from "../../kit/light";
import { paintedWood } from "../../kit/painted_wood";
import { Builder } from "../../kit/builder";
import { cloth } from "../../kit/cloth";

const MATS = new Map<string, THREE.MeshStandardMaterial>();
/** cached flat world material (double-sided); shine 0 = matte, 1 = polished */
export const mt = (c: string, shine = 0) => { const k = `${c}|${shine}`; let m = MATS.get(k);
  if (!m) { m = worldMat(c, { shine }); m.side = THREE.DoubleSide; MATS.set(k, m); } return m; };
export const COL = { clay: "#c8653a", clayDark: "#9c4a2c", clayLight: "#e08a56", lapis: "#2f5fb0", turq: "#1fa79a", gold: "#e8b63a", linen: "#f2ead8",
  wood: "#a8703e", woodDark: "#7a4c28", rope: "#d2ad72", palmTrunk: "#8d6b4a", frond: "#3f9a4a", frondDark: "#2c7a3c", red: "#d9392b", blue: "#2f6fd0" };

const rnd = (s: number) => () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
const shadowed = <T extends THREE.Object3D>(g: T) => { g.traverse((o) => { if ((o as THREE.Mesh).isMesh) { o.castShadow = true; o.receiveShadow = true; } }); return g; };

/** lathe profile helper: [radius, height] pairs */
const lathe = (pts: [number, number][], mat: THREE.Material, n = 28) => new THREE.Mesh(new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r, y)), n), mat);

/** CLAY JAR (amphora-like, round bottom sitting on the ground) with a painted band; origin = bottom */
export const jar = (h = 0.7, body = COL.clay, band = COL.lapis) => {
  const g = new THREE.Group(), s = h / 0.7;
  const P: [number, number][] = [[0.0, 0], [0.12, 0.01], [0.2, 0.08], [0.24, 0.22], [0.235, 0.38], [0.19, 0.5], [0.11, 0.58], [0.09, 0.64], [0.12, 0.68], [0.12, 0.7]];
  g.add(lathe(P.map(([r, y]) => [r * s, y * s] as [number, number]), mt(body)));
  g.add(lathe([[0.243 * s, 0.3 * s], [0.247 * s, 0.34 * s]], mt(band)));
  g.add(lathe([[0.228 * s, 0.42 * s], [0.222 * s, 0.445 * s]], mt(COL.linen)));
  return shadowed(g); };

/** THE HERO'S JUG: a squat clay jug with one handle and a turquoise rim; origin = bottom */
export const jug = (h = 0.34) => {
  const g = new THREE.Group(), s = h / 0.34;
  g.add(lathe(([[0, 0], [0.09, 0.005], [0.14, 0.06], [0.15, 0.14], [0.12, 0.23], [0.06, 0.29], [0.055, 0.32], [0.07, 0.34]] as [number, number][]).map(([r, y]) => [r * s, y * s] as [number, number]), mt(COL.clayLight)));
  g.add(lathe([[0.072 * s, 0.32 * s], [0.074 * s, 0.345 * s]], mt(COL.turq)));
  g.add(lathe([[0.151 * s, 0.12 * s], [0.152 * s, 0.15 * s]], mt(COL.turq)));
  const hd = new THREE.Mesh(new THREE.TorusGeometry(0.075 * s, 0.017 * s, 8, 16, Math.PI * 1.25), mt(COL.clayLight)); hd.position.set(0.13 * s, 0.2 * s, 0); hd.rotation.set(0, 0, -1.4); g.add(hd);
  return shadowed(g); };

/** WATER BARREL: a wooden tub with two hoops; origin = bottom */
export const tub = (h = 0.85, r = 0.42) => {
  const g = new THREE.Group();
  const w = paintedWood({ base: "#b07a44", metres: 0.8, width: 0.1, len: 0, nails: false, grain: 1.2, edge: 0.2, seamWidth: 0.01, variation: 0.12 });
  g.add(lathe([[r * 0.9, 0], [r, h * 0.5], [r * 0.92, h], [r * 0.86, h]], w));
  const water = new THREE.Mesh(new THREE.CircleGeometry(r * 0.86, 24), new THREE.MeshStandardMaterial({ color: "#3a8fd0", roughness: 0.15, metalness: 0 })); water.rotation.x = -Math.PI / 2; water.position.y = h * 0.9; g.add(water);
  for (const u of [0.18, 0.82]) { const y = u * h, rr = r * (0.9 + 0.1 * Math.sin(Math.PI * u)) + 0.01; g.add(new THREE.Mesh(new THREE.CylinderGeometry(rr, rr, 0.05, 28, 1, true), mt("#5a4e46", 0.4)).translateY(y)); }
  return shadowed(g); };

/** woven BASKET (open, a few bands); origin = bottom */
export const basket = (r = 0.3, h = 0.28) => {
  const g = new THREE.Group();
  g.add(lathe([[r * 0.75, 0], [r, h * 0.6], [r * 1.05, h], [r * 0.98, h]], mt("#d9a85e")));
  for (let i = 1; i < 4; i++) { const y = (i / 4) * h, rr = r * (0.75 + 0.3 * (i / 4)) + 0.004; g.add(new THREE.Mesh(new THREE.CylinderGeometry(rr, rr, 0.018, 24, 1, true), mt(i % 2 ? "#a8743a" : COL.red)).translateY(y)); }
  return shadowed(g); };

/** ROLLERS: a small stack of peeled logs (dressing); origin = centre on the ground */
export const rollers = (n = 5, L = 3.2, seed = 4) => {
  const B = new Builder(), R = rnd(seed), M = mt("#b98a5a"), E = mt("#e2c08e");
  const rows = [Math.ceil(n / 2), Math.floor(n / 2)];
  let k = 0;
  rows.forEach((cnt, row) => { for (let i = 0; i < cnt && k < n; i++, k++) {
    const r = 0.16 + 0.03 * R(), x = (i - (cnt - 1) / 2) * 0.36 + (row ? 0 : 0), y = r + row * 0.3, rot = (R() - 0.5) * 0.08;
    B.cyl(r, L * (0.92 + 0.08 * R()), M, x, y, 0, [Math.PI / 2, rot, 0], 14);
    for (const s of [-1, 1]) B.cyl(r * 0.93, 0.012, E, x, y, s * L * 0.46, [Math.PI / 2, rot, 0], 14); } });
  return B.done(); };

/** BOULDER: a lumpy rock; origin = bottom centre */
export const boulder = (r = 0.6, color = "#c99464", seed = 2) => {
  const geo = new THREE.IcosahedronGeometry(r, 1), p = geo.attributes.position, R = rnd(seed);
  for (let i = 0; i < p.count; i++) { const k = 0.82 + 0.3 * R(); p.setXYZ(i, p.getX(i) * k, p.getY(i) * k * 0.72, p.getZ(i) * k); }
  geo.computeVertexNormals(); const m = new THREE.Mesh(geo, mt(color)); m.position.y = r * 0.45; return shadowed(new THREE.Group().add(m)); };

/** PALM: a slightly bent trunk in rings and 9 drooping fronds; origin = foot */
export const palm = (h = 7, seed = 3) => {
  const B = new Builder(), R = rnd(seed), T = mt(COL.palmTrunk), T2 = mt("#a7845e");
  const lean = (R() - 0.5) * 0.25, seg = 12; let top = new THREE.Vector3();
  for (let i = 0; i < seg; i++) { const u = i / seg, y = u * h, x = Math.sin(u * 1.4) * lean * h * 0.4, r = 0.2 - 0.06 * u;
    B.cyl(r, h / seg * 1.02, i % 2 ? T : T2, x, y + h / seg / 2, 0, [0, 0, -lean * 0.4 * Math.cos(u * 1.4)], 10, r * 0.92); top = new THREE.Vector3(x, y + h / seg, 0); }
  const g = B.done();
  for (let i = 0; i < 9; i++) { const a = (i / 9) * Math.PI * 2 + R() * 0.3, L = 2.4 + 0.8 * R(), droop = 0.35 + 0.35 * R();
    const fr = new THREE.Group(); fr.position.copy(top); fr.rotation.set(0, a, 0);
    for (let s = 0; s < 4; s++) { const u = s / 4, w = 0.55 * Math.sin(Math.PI * (u * 0.8 + 0.15));
      const leaf = new THREE.Mesh(new THREE.BoxGeometry(w, 0.025, L / 4 * 1.05), mt(i % 2 ? COL.frond : COL.frondDark));
      const ang = droop * (0.3 + 1.6 * u);
      leaf.position.set(0, -Math.sin(ang) * L * u * 0.6, Math.cos(ang * 0.6) * L * (u + 0.12)); leaf.rotation.set(ang, 0, 0); fr.add(leaf); }
    g.add(fr); }
  g.add(new THREE.Mesh(new THREE.SphereGeometry(0.28, 10, 8), mt("#6e5236")).translateX(top.x).translateY(top.y - 0.1));
  return shadowed(g); };

/** PENNANT on a pole: the cloth flaps (cloth.update every frame); origin = foot */
export type Pennant = THREE.Group & { flag: ReturnType<typeof cloth> };
export const pennant = (h = 4.2, color = COL.red, stripe = COL.gold) => {
  const g = new THREE.Group() as Pennant;
  g.add(new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.06, h, 10), mt("#7a5432")).translateY(h / 2));
  g.add(new THREE.Mesh(new THREE.SphereGeometry(0.08, 10, 8), mt(COL.gold, 0.6)).translateY(h + 0.05));
  const draw = (c: CanvasRenderingContext2D, W: number, H: number) => { c.fillStyle = color; c.fillRect(0, 0, W, H); c.fillStyle = stripe; c.fillRect(0, H * 0.42, W, H * 0.16); };
  const f = cloth({ corners: [[0, -0.55], [1.5, -0.3], [1.5, -0.1], [0, 0]], drawing: draw, belly: 0.06, wind: 0.6, seg: [12, 4], px: [256, 128], boltRope: 0 });
  f.position.set(0.05, h - 0.1, 0); g.add(f); g.flag = f;
  return shadowed(g); };

/** SIGN: bold painted letters on a board, emissive so the light never washes them out; origin = board centre. */
export const signBoard = (text: string, o: { w?: number; h?: number; bg?: string; fg?: string; arrow?: 1 | -1 } = {}) => {
  const w = o.w ?? 1.3, h = o.h ?? 0.45, c = document.createElement("canvas"); c.width = 512; c.height = Math.round(512 * h / w);
  const g = c.getContext("2d")!; g.fillStyle = o.bg ?? "#f4e6c4"; g.fillRect(0, 0, c.width, c.height);
  g.strokeStyle = "#7a4c28"; g.lineWidth = 10; g.strokeRect(5, 5, c.width - 10, c.height - 10);
  g.fillStyle = o.fg ?? "#2a3f8f"; let fs = Math.round(c.height * 0.62); const ft = (n: number) => `900 ${n}px "Arial Black", Arial, sans-serif`; g.font = ft(fs); while (g.measureText(text).width > c.width * 0.86 && fs > 12) g.font = ft(--fs); g.textAlign = "center"; g.textBaseline = "middle";
  const ax = o.arrow ? 0.38 : 0; g.fillText(text, c.width * (0.5 - (o.arrow ?? 0) * ax * 0.18), c.height * 0.54);
  if (o.arrow) { const s = o.arrow, x0 = c.width * (0.5 + s * 0.33), y = c.height / 2; g.beginPath(); g.moveTo(x0 + s * 40, y); g.lineTo(x0 - s * 10, y - 38); g.lineTo(x0 - s * 10, y + 38); g.closePath(); g.fill(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  const m = new THREE.MeshStandardMaterial({ map: t, emissiveMap: t, emissive: new THREE.Color("#ffffff"), emissiveIntensity: 0.55, roughness: 0.8 });
  const grp = new THREE.Group();
  const face = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m); face.position.z = 0.031; face.userData.noInk = true; grp.add(face);
  const back = paintedWood({ base: "#9a6438", metres: 1, width: 0.12, len: 0, grain: 1 });
  grp.add(new THREE.Mesh(new THREE.BoxGeometry(w + 0.08, h + 0.08, 0.06), back));
  return shadowed(grp); };

/** SIGN POST: a post with a sign on top; origin = foot */
export const signPost = (text: string, arrow?: 1 | -1, h = 2.1) => {
  const g = new THREE.Group();
  g.add(new THREE.Mesh(new THREE.BoxGeometry(0.12, h, 0.12), mt("#7a5432")).translateY(h / 2));
  const s = signBoard(text, { arrow }); s.position.set(0, h - 0.25, 0.08); g.add(s);
  return shadowed(g); };

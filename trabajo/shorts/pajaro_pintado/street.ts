// pajaro_pintado · THE STREET (places A, B, D): a narrow London lane with crooked shops, the bird-seller's stall, the gilded cage,
// laundry and bunting overhead, the market square at the end and a hazy dome behind. Built once from reusable functions.
// Comments inside code lines are /* */ only.
import * as THREE from "three";
import { Builder } from "../../kit/builder";
import { paintedWood } from "../../kit/painted_wood";
import { cloth } from "../../kit/cloth";
import { contactShadow } from "../../kit/light";
import { mt, basket, signBoard, tub } from "./props";
import { bird } from "./bird";
import { cobbles, flags, brick, plaster, roofTiles, glass, rnd } from "./textures";
import { STREET, SQUARE_END, TABLE, PERCH, CAGE } from "./layout";

type T3 = [number, number, number];
export type Flag = ReturnType<typeof cloth>;
const PI = Math.PI;
const beam = () => paintedWood({ base: "#6a4534", metres: 1.6, width: 0.2, len: 0, nails: false, grain: 1.2, edge: 0.2 });
const paintWood = (c: string) => paintedWood({ base: c, metres: 1.2, width: 0.2, len: 0, nails: false, grain: 0.5, edge: 0.16, variation: 0.03, seamWidth: 0.008 });

/** sash window in the plane z = 0 facing +z; origin = centre */
const sash = (B: Builder, w: number, h: number, frame: string, lit: boolean, o: { box?: string; shutter?: string } = {}) => {
  const f = mt(frame), G = glass(lit);
  B.box(w + 0.18, h + 0.18, 0.07, f, 0, 0, 0.02, 0.02);
  for (const i of [0, 1]) for (const j of [0, 1, 2]) B.put(new THREE.PlaneGeometry(w / 2 - 0.05, h / 3 - 0.05), G, [(i - 0.5) * w / 2, (j - 1) * h / 3, 0.062]);
  B.box(w + 0.34, 0.08, 0.22, mt("#efe6da"), 0, -h / 2 - 0.11, 0.09, 0.02);
  if (o.shutter) for (const s of [-1, 1]) { const S = paintWood(o.shutter); B.box(0.34, h + 0.1, 0.05, S, s * (w / 2 + 0.28), 0, 0.05, 0.015); }
  if (o.box) { B.box(w + 0.1, 0.2, 0.2, mt("#a4583a"), 0, -h / 2 - 0.02, 0.2, 0.02); const R = rnd(Math.round(w * 77 + o.box.charCodeAt(2)));
    for (let i = 0; i < 7; i++) { const x = (i / 6 - 0.5) * w; B.ball(0.1, mt("#3f9a4a"), x, -h / 2 + 0.11, 0.2 + 0.04 * R(), [1, 0.85, 1]); B.ball(0.055, mt(i % 3 ? o.box : "#fff0a8"), x + 0.04 * R(), -h / 2 + 0.19 + 0.04 * R(), 0.27); } }
};

type House = { w: number; floors: number; wall: "brick" | "plaster" | "timber"; color: string; trim: string; shop?: { color: string; text: string; fg?: string; awning?: [string, string]; goods?: "pies" | "pots" | "birds" | "tea" }; box?: string; shutter?: string; roof?: string; lit?: number; jetty?: number };
const GF = 2.7, FL = 2.25;
/** one crooked house in its own frame: front wall on z = 0 facing +z, x centred, depth going to −z */
const house = (B: Builder, h: House, seed: number) => {
  const R = rnd(seed * 131 + 7), W = h.wall === "brick" ? brick(h.color) : plaster(h.color), H = h.floors * FL, D = 4, J = h.jetty ?? (h.wall === "timber" ? 0.34 : 0);
  B.box(h.w, GF, D, h.shop ? paintWood(h.shop.color) : W, 0, GF / 2, -D / 2, 0.01);
  B.box(h.w - 0.02, H, D, W, 0, GF + H / 2, -D / 2 + J, 0.01);
  const Bm = beam();
  if (h.wall === "timber") { const z = J + 0.03;
    for (let i = 0; i <= 3; i++) B.box(0.15, H, 0.09, Bm, (i / 3 - 0.5) * (h.w - 0.16), GF + H / 2, z, 0.015);
    for (let j = 0; j <= h.floors; j++) B.box(h.w, 0.16, 0.11, Bm, 0, GF + j * FL, z, 0.015);
    for (let j = 0; j < h.floors; j++) for (const s of [-1, 1]) B.box(0.12, FL * 0.95, 0.07, Bm, s * (h.w / 2 - h.w / 6), GF + (j + 0.5) * FL, z, 0.01, [0, 0, s * (j % 2 ? 0.42 : -0.42)]);
    for (let i = 0; i < 5; i++) B.box(0.12, 0.14, J + 0.12, Bm, (i / 4 - 0.5) * (h.w - 0.3), GF - 0.08, J / 2, 0.01); }
  else { B.box(h.w + 0.06, 0.16, 0.16, mt("#efe6da"), 0, GF + 0.02, J + 0.05, 0.02); B.box(h.w + 0.1, 0.24, 0.24, mt("#efe6da"), 0, GF + H - 0.1, J + 0.07, 0.03); }
  const cols = h.w > 3 ? [-0.27, 0.27] : [0];
  for (let j = 0; j < h.floors; j++) for (const c of cols) { const x = h.wall === "timber" ? c * h.w * 0.02 : c * h.w; if (h.wall === "timber" && c > 0) continue;
    B.at([x, GF + (j + 0.54) * FL, J + 0.06], [0, 0, (R() - 0.5) * 0.02], 1, () => sash(B, 0.86, 1.22, h.trim, R() < (h.lit ?? 0.25), { box: j === 0 ? h.box : undefined, shutter: h.wall === "timber" ? undefined : h.shutter })); }
  // roof: a steep tiled gable with a chimney and pots
  const T = roofTiles(h.roof ?? "#8f5a5a"), rw = h.w + 0.3, rh = 1.7; for (const s of [-1, 1]) B.box(rw, 0.14, 2.9, T, 0, GF + H + rh / 2 - 0.05, -D / 2 + J + s * 1.12, 0.02, [s * 0.66, 0, 0]);
  B.box(0.7, 1.9, 0.6, brick("#a9553f"), h.w * 0.28, GF + H + 1.6, -1.1, 0.02); for (const d of [-0.16, 0.16]) B.cyl(0.1, 0.4, mt("#c8734a"), h.w * 0.28 + d, GF + H + 2.72, -1.1, [0, 0, 0], 12, 0.085);
  if (h.shop) shopFront(B, h); else door(B, 0.2 * h.w, h.trim);
};
const door = (B: Builder, x: number, color: string) => { B.box(1.16, 2.2, 0.1, mt("#efe6da"), x, 1.1, 0.02, 0.02); B.box(0.92, 2.02, 0.1, paintWood(color), x, 1.05, 0.06, 0.02); for (const y of [0.55, 1.45]) for (const d of [-0.2, 0.2]) B.box(0.28, 0.6, 0.03, mt(color), x + d, y, 0.12, 0.015); B.ball(0.045, mt("#e8b63a", 0.8), x + 0.34, 1.02, 0.16); B.box(1.4, 0.16, 0.5, mt("#cfc9d2"), x, 0.08, 0.25, 0.03); };
const shopFront = (B: Builder, h: House) => { const s = h.shop!, P = paintWood(s.color), ww = h.w - 1.5, x0 = -h.w / 2 + 0.2 + ww / 2, cream = mt("#f6ead6");
  B.box(h.w + 0.04, 0.52, 0.2, P, 0, GF - 0.3, 0.08, 0.02); B.box(h.w + 0.14, 0.09, 0.32, cream, 0, GF - 0.02, 0.12, 0.02);
  B.box(ww + 0.16, 1.5, 0.16, cream, x0, 1.48, 0.05, 0.02); B.put(new THREE.PlaneGeometry(ww, 1.34), glass(true), [x0, 1.48, 0.135]);
  const n = Math.max(3, Math.round(ww / 0.5)); for (let i = 1; i < n; i++) B.box(0.035, 1.36, 0.04, cream, x0 + (i / n - 0.5) * ww, 1.48, 0.15, 0); for (const y of [1.26, 1.72]) B.box(ww, 0.035, 0.04, cream, x0, y, 0.15, 0);
  B.box(ww + 0.2, 0.1, 0.36, cream, x0, 0.72, 0.16, 0.02); B.box(ww, 0.5, 0.06, mt(s.color), x0, 0.38, 0.04, 0.02);
  B.box(0.95, 2.05, 0.08, mt("#efe6da"), h.w / 2 - 0.66, 1.03, 0.03, 0.02); B.box(0.8, 1.94, 0.08, P, h.w / 2 - 0.66, 0.98, 0.07, 0.02); B.put(new THREE.PlaneGeometry(0.56, 0.9), glass(true), [h.w / 2 - 0.66, 1.35, 0.118]); B.ball(0.04, mt("#e8b63a", 0.8), h.w / 2 - 0.36, 0.95, 0.14);
  // goods on the window shelf
  const R = rnd(h.w * 100 + s.text.length), c = s.goods === "pots" ? ["#e5432f", "#ffd21c", "#2f6fd0", "#2e9d5b", "#8a4bc0", "#f08a34"] : s.goods === "pies" ? ["#d99a4e", "#c8843a", "#e6b46a"] : ["#2e9d5b", "#d9392b", "#e8b63a", "#2f5fb0"];
  if (s.goods !== "birds") for (let i = 0; i < Math.floor(ww / 0.24); i++) { const x = x0 - ww / 2 + 0.16 + i * 0.24, m = mt(c[Math.floor(R() * c.length)], 0.2); if (s.goods === "pies") B.cyl(0.1, 0.08, m, x, 0.81, 0.24, [0, 0, 0], 14, 0.12); else B.cyl(0.08, 0.17 + 0.07 * R(), m, x, 0.87, 0.24, [0, 0, 0], 14); } };

/** striped awning leaning out over the street: top edge on the wall */
const awning = (w: number, a: string, b: string, out = 1.1) => { const g = new THREE.Group(), n = Math.round(w / 0.3);
  const draw = (c: CanvasRenderingContext2D, W: number, H: number) => { for (let i = 0; i < n; i++) { c.fillStyle = i % 2 ? a : b; c.fillRect((i * W) / n, 0, W / n + 1, H); } const q = c.createLinearGradient(0, 0, 0, H); q.addColorStop(0, "rgba(70,40,90,0.22)"); q.addColorStop(0.3, "rgba(70,40,90,0)"); c.fillStyle = q; c.fillRect(0, 0, W, H); };
  const f = cloth({ corners: [[-w / 2, -Math.hypot(out, 0.5)], [w / 2, -Math.hypot(out, 0.5)], [w / 2, 0], [-w / 2, 0]], drawing: draw, belly: -0.05, wind: 0.25, seg: [16, 6], px: [512, 256] }); f.rotation.x = -Math.atan2(out, 0.5); g.add(f);
  const B = new Builder(); for (let i = 0; i < n; i++) B.put(new THREE.CylinderGeometry(w / n / 2, w / n / 2, 0.03, 14, 1, false, PI / 2, PI), mt(i % 2 ? a : b), [(i + 0.5) * w / n - w / 2, -0.5, out], [PI / 2, 0, 0]); for (const s of [-1, 1]) B.cyl(0.018, Math.hypot(out, 0.1), mt("#3a2c34", 0.3), s * (w / 2 - 0.05), -0.52, out / 2, [PI / 2 - 0.06, 0, 0], 8);
  g.add(B.done()); return { g, f }; };

/** a board hanging from an iron bracket, facing down the street so the camera reads it */
const hanging = (text: string, bg: string, fg: string, side: 1 | -1, w = 1.05) => { const g = new THREE.Group(), B = new Builder(), I = mt("#33262e", 0.4);
  B.box(w + 0.25, 0.05, 0.05, I, side * -(w / 2 + 0.12), 0.34, 0, 0.01); for (const d of [-0.32, 0.32]) B.cyl(0.012, 0.12, I, side * -(w / 2 + 0.16) + d * w, 0.27, 0, [0, 0, 0], 6); B.put(new THREE.TorusGeometry(0.16, 0.018, 6, 18, PI * 1.5), I, [side * -0.2, 0.5, 0]);
  g.add(B.done()); const s = signBoard(text, { w, h: 0.42, bg, fg }); s.position.set(side * -(w / 2 + 0.16), 0, 0); g.add(s); return g; };

/** THE GILDED CAGE (hero object): wooden base, brass bars, onion dome with a ring; origin = centre of the base bottom */
export const cage = (r: number, h: number, gold = "#f0b52c", baseCol = "#b8323a", n = 18, /** no bars in front: the close-up of the sleeping bird */ open = false) => { const B = new Builder(), G = mt(gold, 0.75), body = h * 0.58, bt = 0.1;
  B.cyl(r * 1.16, bt * 0.55, mt(baseCol), 0, bt * 0.28, 0, [0, 0, 0], 32); B.cyl(r * 1.06, bt * 0.5, G, 0, bt * 0.75, 0, [0, 0, 0], 32);
  for (let i = 0; i < n; i++) { const a = (i / n) * PI * 2, x = Math.cos(a), z = Math.sin(a); if (open && z > -0.1) continue; B.cyl(0.0075, body, G, x * r, bt + body / 2, z * r, [0, 0, 0], 6);
    const top = new THREE.CatmullRomCurve3([[1, 0], [1.05, 0.28], [0.86, 0.62], [0.42, 0.86], [0.08, 1.08]].map(([k, u]) => new THREE.Vector3(x * r * k, bt + body + u * (h - body - bt) * 0.82, z * r * k))); B.put(new THREE.TubeGeometry(top, 14, 0.0075, 5), G); }
  for (const [y, k] of [[bt + 0.02, 1], [bt + body * 0.5, 1], [bt + body, 1.01]] as [number, number][]) if (!open || y < bt + 0.03) B.put(new THREE.TorusGeometry(r * k, 0.013, 8, 40), G, [0, y, 0], [PI / 2, 0, 0]);
  const ty = bt + body + (h - body - bt) * 0.9; B.ball(0.045, G, 0, ty, 0); B.put(new THREE.TorusGeometry(0.055, 0.011, 8, 20), G, [0, ty + 0.09, 0]);
  if (!open) B.cyl(0.011, r * 1.9, mt("#8a5a36"), 0, bt + body * 0.34, 0, [0, 0, PI / 2], 8);
  return B.done(); };

/** small wicker cage with a brown finch in it; origin = bottom centre */
const wickerCage = (w = 0.36, h = 0.36, seed = 1) => { const g = new THREE.Group(), B = new Builder(), C = mt("#d9a85e"), C2 = mt("#a8743a"); B.box(w, 0.035, w, C2, 0, 0.018, 0, 0.01); B.box(w, 0.035, w, C2, 0, h, 0, 0.01);
  for (let i = 0; i <= 5; i++) for (const s of [-1, 1]) { const u = (i / 5 - 0.5) * (w - 0.02); B.cyl(0.0065, h, C, u, h / 2, s * (w / 2 - 0.01), [0, 0, 0], 6); B.cyl(0.0065, h, C, s * (w / 2 - 0.01), h / 2, u, [0, 0, 0], 6); } B.put(new THREE.TorusGeometry(0.05, 0.009, 6, 16, PI), C2, [0, h, 0]);
  g.add(B.done()); const b = bird({ seed, look: [seed % 2 ? 0.8 : -0.6, 0.3], lid: seed % 3 === 0 ? 0.5 : 0 }); b.scale.setScalar(h * 0.74); b.position.set(0, 0.036, 0); b.rotation.y = (seed % 2 ? 1 : -1) * 0.25; g.add(b); return g; };

const pot = (B: Builder, x: number, y: number, z: number, c: string, r = 0.062, h = 0.1) => { B.cyl(r, h, mt("#e9ddcf"), x, y + h / 2, z, [0, 0, 0], 18, r * 1.08); B.cyl(r * 1.13, 0.02, mt("#cdbcae"), x, y + h, z, [0, 0, 0], 18); B.cyl(r * 0.98, 0.012, mt(c, 0.5), x, y + h + 0.008, z, [0, 0, 0], 18);
  B.box(0.022, h * 0.55, 0.014, mt(c, 0.4), x - r * 0.35, y + h * 0.74, z + r * 1.02, 0.005); };

/** splashes of paint on the ground or the table (opaque little puddles, 4 mm thick) */
const splats = (B: Builder, list: [number, number, number, number, string][]) => list.forEach(([x, y, z, r, c], i) => { const s = new THREE.Shape(), n = 22, R = rnd(i * 17 + 3); for (let k = 0; k <= n; k++) { const a = (k / n) * PI * 2, q = r * (0.78 + 0.34 * Math.abs(Math.sin(a * 2.5 + i)) + 0.1 * R()); if (k) s.lineTo(Math.cos(a) * q, Math.sin(a) * q * 0.75); else s.moveTo(Math.cos(a) * q, Math.sin(a) * q * 0.75); }
  B.put(new THREE.ExtrudeGeometry(s, { depth: 0.004, bevelEnabled: false }), mt(c, 0.6), [x, y, z], [-PI / 2, 0, i]); for (let k = 0; k < 3; k++) B.cyl(r * 0.14, 0.004, mt(c, 0.6), x + r * (1.1 + 0.3 * k) * Math.cos(i + k * 2), y + 0.002, z + r * 1.1 * Math.sin(i + k * 2), [0, 0, 0], 10); });

const bricks = { red: "#b8583f", plum: "#8d4d58", ochre: "#c98a4a" };
const LEFT: (House & { z: number })[] = [
  { z: 3.4, w: 4.2, floors: 2, wall: "brick", color: bricks.plum, trim: "#f3e8da", shutter: "#2f6f7a" },
  { z: -1.0, w: 4.0, floors: 2, wall: "plaster", color: "#f0d8a8", trim: "#2e7d6a", box: "#e5432f", shutter: "#2e7d6a" },
  { z: -5.0, w: 3.8, floors: 2, wall: "timber", color: "#f6ecdc", trim: "#7a4a34", shop: { color: "#c8382f", text: "PIES", goods: "pies" }, box: "#f7a8c0", lit: 0.5 },
  { z: -9.1, w: 4.2, floors: 3, wall: "brick", color: bricks.red, trim: "#f6ead6", shop: { color: "#2f7d56", text: "TEA", goods: "tea" }, lit: 0.4 },
  { z: -13.4, w: 4.2, floors: 2, wall: "plaster", color: "#a9c8dc", trim: "#f6ead6", shutter: "#35588f", box: "#ffd21c" },
  { z: -17.6, w: 4.2, floors: 3, wall: "timber", color: "#f1d9c6", trim: "#5d3a30", lit: 0.5 } ];
const RIGHT: (House & { z: number })[] = [
  { z: 3.2, w: 4.2, floors: 2, wall: "plaster", color: "#e9b9a0", trim: "#f6ead6", shutter: "#8f3f4a" },
  { z: -1.2, w: 4.4, floors: 2, wall: "brick", color: bricks.red, trim: "#f6ead6", shutter: "#35588f", box: "#ffd21c" },
  { z: -5.9, w: 5.0, floors: 3, wall: "timber", color: "#f8e7b8", trim: "#31507c", shop: { color: "#2b5a9c", text: "EXOTIC BIRDS", goods: "birds" }, box: "#e5432f", lit: 0.5 },
  { z: -10.6, w: 4.2, floors: 2, wall: "plaster", color: "#8fbfa6", trim: "#f6ead6", shop: { color: "#7a3f86", text: "COLOURS", goods: "pots" }, lit: 0.4 },
  { z: -14.9, w: 4.2, floors: 3, wall: "brick", color: bricks.ochre, trim: "#f6ead6", shutter: "#8f3f4a", box: "#f7a8c0" },
  { z: -19.2, w: 4.2, floors: 2, wall: "plaster", color: "#f0d8a8", trim: "#2e7d6a" } ];

export const buildStreet = () => {
  const root = new THREE.Group(); root.name = "street"; const flagsList: Flag[] = [], ground = new THREE.Group(), near = new THREE.Group(), far = new THREE.Group(), still = new THREE.Group(); root.add(ground, near, far, still); const shopD = new THREE.Group(); still.add(shopD);   /* window birds and fascia of the bird shop: shown only in place D (seen through the cage they look caged) */
  // ---- ground: cobbled lane, raised pavements, a gutter line
  const G = new Builder(), L = STREET.front - SQUARE_END, zc = (STREET.front + SQUARE_END) / 2, K = mt("#d9d4dc"), F = flags();
  G.box(60, 0.2, L, cobbles(), 0, -0.1, zc, 0);
  for (const s of [-1, 1]) { const len = STREET.front - STREET.end, cz = (STREET.front + STREET.end) / 2, w = STREET.wall - STREET.kerb + 0.4; G.box(w, STREET.kerbH, len, F, s * (STREET.kerb + w / 2 + 0.12), STREET.kerbH / 2, cz, 0); G.box(0.14, STREET.kerbH + 0.015, len, K, s * (STREET.kerb + 0.07), STREET.kerbH / 2, cz, 0.02); }
  ground.add(G.done());
  // ---- the houses
  const put = (h: House & { z: number }, side: 1 | -1, i: number) => { const B = new Builder(), ry = side < 0 ? PI / 2 : -PI / 2, tgt = h.z > -8 ? near : far;
    B.at([side * STREET.wall, 0, h.z], [0, ry, side * 0.006 * ((i % 3) - 1)], 1, () => house(B, h, i + (side > 0 ? 20 : 0))); tgt.add(B.done());
    if (h.shop) { const fs = signBoard(h.shop.text, { w: h.w - 0.5, h: 0.4, bg: h.shop.color, fg: "#ffe9b0" }); fs.position.set(side * (STREET.wall - 0.2), GF - 0.3, h.z); fs.rotation.y = ry; (h.shop.goods === "birds" ? shopD : still).add(fs); } };
  LEFT.forEach((h, i) => put(h, -1, i)); RIGHT.forEach((h, i) => put(h, 1, i));
  for (const [x, z, w, a, b, ry] of [[-STREET.wall, -5.0, 3.6, "#e5432f", "#fff1dc", PI / 2], [-STREET.wall, -9.1, 4, "#2f7d56", "#fff1dc", PI / 2], [STREET.wall, -10.6, 4, "#7a3f86", "#ffe2a0", -PI / 2]] as [number, number, number, string, string, number][]) { const aw = awning(w, a, b); aw.g.position.set(x, GF - 0.58, z); aw.g.rotation.y = ry; still.add(aw.g); flagsList.push(aw.f); }
  for (const [t, bg, fg, s, y, z, w] of [["PIES", "#fff1dc", "#b8282a", -1, 3.35, -3.0, 0.95], ["TEA", "#ffe9b0", "#1f6b46", -1, 4.15, -6.9, 0.85], ["COLOURS", "#fff1dc", "#6a2f78", 1, 3.4, -8.5, 1.35]] as [string, string, string, 1 | -1, number, number, number][]) { const h = hanging(t, bg, fg, s, w); h.position.set(s * (STREET.wall - 0.3), y, z); still.add(h); }
  // ---- the bird shop: colourful birds and price cards in its window (right, z −5.9)
  const SB = ["#e5432f", "#2f8fe0", "#2eb26a", "#ffb21c", "#e062b0", "#7a5ad8"];
  for (const i of [0, 1, 4]) { const b = bird({ base: SB[i], dark: SB[(i + 2) % 6], breast: SB[(i + 3) % 6], seed: 30 + i, look: [-0.7, -0.2] }); b.scale.setScalar(0.4); b.position.set(STREET.wall - 0.28, 0.77, -8.0 + i * 0.68); b.rotation.y = -PI / 2 + 0.5; shopD.add(b); }
  // ---- laundry and bunting across the lane
  const R = rnd(8), lines = new Builder(), str = mt("#efe2d0");
  const across = (z: number, y0: number, y1: number, sag: number) => { const c = new THREE.CatmullRomCurve3(Array.from({ length: 13 }, (_, i) => { const u = i / 12; return new THREE.Vector3((u - 0.5) * 2 * STREET.wall, y0 + (y1 - y0) * u - 4 * sag * u * (1 - u), z); })); lines.put(new THREE.TubeGeometry(c, 40, 0.012, 5), str); return c; };
  const plain = (col: string, st?: string) => (c: CanvasRenderingContext2D, W: number, H: number) => { c.fillStyle = col; c.fillRect(0, 0, W, H); if (st) { c.fillStyle = st; for (let i = 0; i < 5; i++) c.fillRect(0, (i + 0.2) * H / 5, W, H / 11); } };
  const wash = (z: number, y0: number, y1: number, items: [string, string | undefined, number, number][]) => { const c = across(z, y0, y1, 0.32); let u = 0.12; items.forEach(([col, st, w, h]) => { const p = c.getPoint(u + w / 5.9 / 2); const f = cloth({ corners: [[-w / 2, -h], [w / 2, -h], [w / 2, 0], [-w / 2, 0]], drawing: plain(col, st), belly: 0.07, wind: 0.8, seg: [10, 10], px: [256, 256] }); f.position.copy(p); f.rotation.y = (R() - 0.5) * 0.2; still.add(f); flagsList.push(f); u += (w + 0.14) / 5.9; for (const d of [-1, 1]) lines.box(0.03, 0.09, 0.03, mt("#c98f52"), p.x + d * w * 0.42, p.y + 0.01, p.z, 0); }); };
  wash(-4.1, 5.15, 5.5, [["#fffaf0", undefined, 0.9, 1.05], ["#e5432f", "#fff1dc", 0.6, 0.75], ["#8fb4de", undefined, 0.75, 0.95], ["#ffd25a", undefined, 0.55, 0.6]]);
  wash(-11.5, 6.5, 6.2, [["#f7a8c0", undefined, 0.8, 1], ["#fffaf0", "#2f6fd0", 0.9, 1.1], ["#2e9d5b", undefined, 0.6, 0.8], ["#fffaf0", undefined, 0.8, 1]]);
  for (const [z, y] of [[-6.6, 4.9], [-15.5, 5.6]] as [number, number][]) { const c = across(z, y, y + 0.25, 0.5); for (let i = 1; i < 18; i++) { const p = c.getPoint(i / 18), s = new THREE.Shape(); s.moveTo(-0.13, 0); s.lineTo(0.13, 0); s.lineTo(0, -0.3); s.closePath(); lines.put(new THREE.ExtrudeGeometry(s, { depth: 0.012, bevelEnabled: false }), mt(SB[i % 5]), [p.x, p.y, p.z], [0.12 * Math.sin(i * 2.1), 0, 0]); } }
  still.add(lines.done());
  // ---- lamp posts
  const LP = new Builder(), I = mt("#2f3a48", 0.4); for (const [x, z] of [[-STREET.kerb - 0.22, -3.35], [STREET.kerb + 0.22, -8.6], [-STREET.kerb - 0.22, -14]] as [number, number][]) { LP.cyl(0.1, 0.5, I, x, 0.33, z, [0, 0, 0], 12, 0.06); LP.cyl(0.04, 2.4, I, x, 1.7, z, [0, 0, 0], 10, 0.032); LP.box(0.5, 0.035, 0.035, I, x, 2.6, z, 0); LP.cyl(0.1, 0.36, glass(true), x, 3.07, z, [0, 0, 0], 6, 0.16); LP.cyl(0.19, 0.16, I, x, 3.33, z, [0, 0, 0], 6, 0.03); LP.ball(0.035, I, x, 3.44, z); }
  near.add(LP.done());
  // ---- the market square at the end: stalls with striped tops, a closing terrace, spires and a hazy dome
  const M = new Builder(), tops = [["#e5432f", "#fff1dc"], ["#2f6fd0", "#fff1dc"], ["#2e9d5b", "#ffe9b0"], ["#ffb21c", "#fff1dc"]];
  [[-2.2, -25], [2.4, -26.5], [-4.6, -30], [0.2, -31], [4.8, -31.5]].forEach(([x, z], i) => { const [a, b] = tops[i % 4]; M.box(2, 0.8, 0.9, mt("#a8703e"), x, 0.4, z, 0.02); for (const s of [-1, 1]) M.cyl(0.04, 2.3, mt("#7a4c28"), x + s * 0.95, 1.15, z + 0.4, [0, 0, 0], 8); for (let k = 0; k < 8; k++) M.box(0.28, 0.05, 1.5, mt(k % 2 ? a : b), x + (k - 3.5) * 0.28, 2.3, z + 0.1, 0, [0.28, 0, 0]);
    for (let k = 0; k < 9; k++) M.ball(0.12, mt(SB[(k + i) % 6]), x + (k - 4) * 0.2, 0.9, z + 0.15); });
  for (let i = 0; i < 9; i++) { const B2: House = { w: 4.4, floors: 2 + (i * 7) % 2, wall: (["brick", "plaster", "timber"] as const)[i % 3], color: [bricks.red, "#a9c8dc", "#f6ecdc", bricks.ochre, "#f0d8a8", "#f1d9c6"][i % 6], trim: "#f6ead6", lit: 0.4 }; M.at([(i - 4) * 4.4, 0, SQUARE_END + 2], [0, 0, 0], 1, () => house(M, B2, 50 + i)); }
  far.add(M.done());
  const H = new Builder(), hz = new THREE.MeshStandardMaterial({ color: "#a9bcd8", roughness: 1 }), hz2 = new THREE.MeshStandardMaterial({ color: "#b9c9e0", roughness: 1 });
  H.cyl(6, 9, hz, 1.5, 20, -78, [0, 0, 0], 28); for (let i = 0; i < 16; i++) { const a = i / 16 * PI * 2; H.cyl(0.4, 8, hz2, 1.5 + Math.cos(a) * 6.6, 20, -78 + Math.sin(a) * 6.6, [0, 0, 0], 8); } H.cyl(7.4, 0.9, hz2, 1.5, 24.6, -78, [0, 0, 0], 28); H.put(new THREE.SphereGeometry(5.9, 28, 14, 0, PI * 2, 0, PI / 2), hz, [1.5, 25, -78], [0, 0, 0], [1, 1.25, 1]); H.cyl(1.1, 2.6, hz2, 1.5, 33.4, -78, [0, 0, 0], 12); H.cyl(1.2, 3.4, hz, 1.5, 36.4, -78, [0, 0, 0], 12, 0.02); H.box(34, 17, 8, hz, 1.5, 8, -80, 0);
  for (const [x, z, h] of [[-11, -70, 24], [14, -72, 28], [-19, -84, 30]] as T3[]) { H.box(3, h * 0.65, 3, hz2, x, h * 0.32, z, 0); H.cyl(1.7, h * 0.45, hz, x, h * 0.87, z, [0, 0, 0], 8, 0.02); } const haze = H.done(false); haze.traverse((o) => { o.userData.noInk = true; }); root.add(haze);

  // ---- THE STALL
  const stall = new THREE.Group(); root.add(stall); const S = new Builder(), wood = paintedWood({ base: "#b87a45", metres: 1.1, width: 0.165, len: 0, nails: false, grain: 1.3, edge: 0.24 }), leg = mt("#8a5632"), { x: tx, z: tz, w: tw, d: td, top } = TABLE;
  S.box(tw, 0.06, td, wood, tx, top - 0.03, tz, 0.015); S.box(tw - 0.12, 0.13, 0.04, leg, tx, top - 0.13, tz + td / 2 - 0.06, 0.01); for (const a of [-1, 1]) for (const b of [-1, 1]) S.box(0.075, top - 0.06, 0.075, leg, tx + a * (tw / 2 - 0.08), (top - 0.06) / 2, tz + b * (td / 2 - 0.08), 0.01, [0, 0, a * 0.03]); S.box(tw - 0.2, 0.045, td - 0.16, wood, tx, 0.24, tz, 0.01);
  stall.add(S.done()); const pots = new THREE.Group(), perchG = new THREE.Group(), cageG = new THREE.Group(), foreG = new THREE.Group(), shopSign = new THREE.Group(); stall.add(pots, perchG, cageG, foreG); void shopSign;
  // paint pots, a jar of brushes, rags, splashes
  const z1 = tz + td / 2 - 0.1; pot(S, tx - 0.52, top, z1 - 0.02, "#ffd21c", 0.07, 0.11); pot(S, tx - 0.14, top, z1 + 0.01, "#2f8fe0"); pot(S, tx + 0.03, top, z1 - 0.015, "#e5432f", 0.058, 0.09); pot(S, tx + 0.53, top, z1 + 0.02, "#2eb26a", 0.055, 0.085); pot(S, tx + 0.18, top, z1 + 0.01, "#e062b0", 0.055, 0.085);
  S.cyl(0.05, 0.13, mt("#7fa9c8", 0.4), tx - 0.1, top + 0.065, tz - 0.22, [0, 0, 0], 16, 0.056); [[0.12, "#ffd21c"], [-0.16, "#2f8fe0"], [0.03, "#e5432f"], [-0.04, "#fff1dc"]].forEach(([a, c], i) => { const t = a as number; S.cyl(0.0085, 0.26, mt("#c98f52"), tx - 0.1 + t * 0.15, top + 0.2, tz - 0.22 + (i - 1.5) * 0.015, [0, 0, -t], 8); S.cyl(0.017, 0.06, mt(c as string), tx - 0.1 + t * 0.3, top + 0.35, tz - 0.22 + (i - 1.5) * 0.015, [0, 0, -t], 8, 0.004); });
  splats(S, [[tx - 0.26, top + 0.001, z1 + 0.02, 0.04, "#ffd21c"], [tx - 0.05, top + 0.001, tz + 0.08, 0.04, "#2f8fe0"], [-0.02, 0.004, 0.62, 0.085, "#ffd21c"]]);
  pots.add(S.done());
  // the perch the bird stands on, crates and sacks of hemp seed under and beside the table
  S.cyl(0.11, 0.025, leg, PERCH.x, top + 0.0125, PERCH.z, [0, 0, 0], 20); S.cyl(0.02, PERCH.h, mt("#c98f52"), PERCH.x, top + PERCH.h / 2, PERCH.z, [0, 0, 0], 10); S.cyl(0.085, 0.022, mt("#c98f52"), PERCH.x, top + PERCH.h, PERCH.z, [0, 0, 0], 18); perchG.add(S.done());
  S.box(0.5, 0.34, 0.4, paintedWood({ base: "#c99560", metres: 0.9, width: 0.16, len: 0, grain: 1 }), tx + 0.28, 0.42, tz, 0.012);
  stall.add(S.done());
  const cg = cage(CAGE.r, CAGE.h); cageG.position.set(CAGE.x, top, CAGE.z); cageG.add(cg);
  const price = signBoard("RARE SINGER", { w: 0.5, h: 0.14, bg: "#fff1dc", fg: "#b8282a" }); price.position.set(0, 0.3, CAGE.r + 0.045); price.rotation.z = -0.05; cageG.add(price);
  // the foreground, cut by the frame: caged brown finches on a crate (left), a barrel and a seed sack (right)
  const C = new Builder(), crate = paintedWood({ base: "#a8703e", metres: 0.8, width: 0.15, len: 0, grain: 1 }); C.box(0.6, 0.3, 0.46, crate, -0.72, 0.15, 0.98, 0.015); C.box(0.5, 0.3, 0.44, crate, -1.35, 0.15, 0.1, 0.015); C.put(new THREE.SphereGeometry(0.24, 18, 14), mt("#d8c19a"), [0.95, 0.2, 0.8], [0, 0, 0], [1, 1.0, 0.9]); C.put(new THREE.TorusGeometry(0.13, 0.04, 8, 18), mt("#c6ab80"), [0.95, 0.42, 0.8], [PI / 2, 0, 0]); for (let i = 0; i < 26; i++) { const a = i * 2.4, q = 0.11 * Math.sqrt(i / 26); C.ball(0.018, mt(i % 3 ? "#6f7a3c" : "#97a052"), 0.95 + Math.cos(a) * q, 0.44, 0.8 + Math.sin(a) * q); } foreG.add(C.done());
  ([[-0.86, 0.3, 0.98, 1], [-0.5, 0.3, 0.94, 2], [-1.35, 0.3, 0.1, 4]] as [number, number, number, number][]).forEach(([x, y, z, s]) => { const w = wickerCage(0.34, 0.35, s); w.position.set(x, y, z); w.rotation.y = (s % 2 ? 0.14 : -0.16); foreG.add(w); });
  const br = tub(0.8, 0.34); br.position.set(1.95, 0, -0.95); foreG.add(br); const bk = basket(0.26, 0.26); bk.position.set(2.45, 0.1, -2.6); near.add(bk);
  for (const [x, z, rx, rz] of [[tx, tz, 0.9, 0.5], [-0.72, 0.98, 0.42, 0.34], [0.95, 0.8, 0.32, 0.26], [1.95, -0.95, 0.42, 0.4]] as [number, number, number, number][]) contactShadow(stall, x, 0.006, z, rx, rz, 0.5);
  // pigeons on the cobbles and on the sills
  const pigeons = new THREE.Group(); root.add(pigeons); ([[0.16, 0, 1.06, -0.9], [0.42, 0, 0.92, 0.7], [1.5, 0, -3.1, 0.6]] as [number, number, number, number][]).forEach(([x, y, z, ry], i) => { const p = bird({ base: "#8f9bb8", dark: "#5b6684", breast: i % 2 ? "#b59ac0" : "#a8b4cc", beak: "#e9b7a4", seed: 60 + i, look: [0.4, 0.5] }); p.scale.setScalar(0.2); p.position.set(x, y, z); p.rotation.y = ry; pigeons.add(p); });
  return { root, near, far, still, stall, pots, perchG, cageG, price, foreG, shopD, flags: flagsList, pigeons };
};



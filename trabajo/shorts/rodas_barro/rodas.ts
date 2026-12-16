// La torre del barro · ARCHITECTURE: Rhodes about 305 BC, built once. Photo textures laid in metres, real relief, no ink on buildings.
// The wall: big honey limestone ashlar, square towers, merlons, a flagged wall-walk. Inside: whitewashed houses with flat roofs and
// blue doors, the agora with a white Doric stoa, the architect's courtyard. Outside: a dry sandy plain with olive trees, the mud
// that grows in front of the hole, the enemy camp, the beach and the bay.
import * as THREE from "three";
import { real } from "../../kit/real_materials";
import { WALL, TOWERS, HOLE, HOPPER, PULLEY, HAUL, MUD, CAMP, BAY, AGORA, STOA, COURT, COURT_DOOR, TABLE } from "./layout";

let seed = 305;
const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
export const M = {
  ashlar: () => real("ashlar", { metres: 15, stain: 0.5, moss: 0.05 }),
  ashlarS: () => real("ashlar", { metres: 6, stain: 0.35, moss: 0.03 }),
  lime: () => real("lime", { metres: 2.8, stain: 0.45, moss: 0.03 }),
  limeWarm: () => real("lime", { metres: 2.8, stain: 0.5, moss: 0.03, tint: "#f4e6cc" }),
  wood: () => real("wood", { metres: 1.6, stain: 0.3 }),
  darkwood: () => real("darkwood", { metres: 1.8, stain: 0.25 }),
  planks: () => real("planks", { metres: 1.6, stain: 0.3 }),
  blue: () => real("blue", { metres: 1.2, stain: 0.3 }),
  hide: () => real("hide", { metres: 3.0, stain: 0.6, rough: 0.8 }),
  hide2: () => real("hide", { metres: 3.0, stain: 0.6, rough: 0.8, tint: "#c89a78" }),
  linen: () => real("linen", { metres: 1.4, stain: 0.25, rough: 0.95 }),
  bronze: () => real("bronze", { metres: 0.8, stain: 0.2, rough: 0.45, metal: 0.55 }),
  ground: () => real("ground", { metres: 4.5, stain: 0.45, rough: 1 }),
  dirt: () => real("dirt", { metres: 2.5, stain: 0.4, rough: 1 }),
  grass: () => real("grass", { metres: 3.0, stain: 0.4, rough: 1 }),
  slab: () => real("slab", { metres: 1.2, stain: 0.35, rough: 0.85 }),
  marble: () => real("marble", { metres: 3.0, stain: 0.18, rough: 0.4 }),
  mud: () => real("mud", { metres: 3.2, stain: 0.25, rough: 0.55, bump: 1.6, tint: "#c9a684" }),
};
export const flatMat = (c: string, r = 0.85) => new THREE.MeshStandardMaterial({ color: c, roughness: r });
export const dark = new THREE.MeshStandardMaterial({ color: "#1d1915", roughness: 0.95 });
/** fire and window glow at night (the film toggles emissiveIntensity by this colour) */
export const GLOW = "#ffb25a";
export const glowMat = () => new THREE.MeshStandardMaterial({ color: "#3a2a1c", emissive: GLOW, emissiveIntensity: 0, roughness: 0.9 });

const add = (g: THREE.Object3D, geo: THREE.BufferGeometry, m: THREE.Material, x: number, y: number, z: number, ry = 0) => {
  const me = new THREE.Mesh(geo, m); me.position.set(x, y, z); me.rotation.y = ry; me.castShadow = me.receiveShadow = true; g.add(me); return me; };
export const box = (g: THREE.Object3D, w: number, h: number, d: number, m: THREE.Material, x: number, y: number, z: number, ry = 0) => add(g, new THREE.BoxGeometry(w, h, d), m, x, y + h / 2, z, ry);
const cyl = (g: THREE.Object3D, r0: number, r1: number, h: number, m: THREE.Material, x: number, y: number, z: number, seg = 16) => add(g, new THREE.CylinderGeometry(r0, r1, h, seg), m, x, y + h / 2, z);

/** merlons along x on a parapet top at height y, outer face at z0, thickness t, one crenel centred at gapX */
const merlons = (g: THREE.Object3D, x0: number, x1: number, y: number, z0: number, t: number, gapX: number, m: THREE.Material) => {
  const step = 2.4, w = 1.4; let k = Math.ceil((x0 - gapX - step / 2) / step);
  for (; gapX + step / 2 + k * step + w / 2 <= x1; k++) { const cx = gapX + step / 2 + k * step; if (cx - w / 2 < x0) continue; box(g, w, WALL.MER - WALL.PAR, t, m, cx, y, z0 - t / 2); } };

export type Wall = { root: THREE.Group; lamps: THREE.Vector3[]; gate: THREE.Mesh; hopper: THREE.Vector3; flames: THREE.Mesh[] };
/** the curtain wall, its towers, the hole with its bronze gate, the pulley arm, the hopper and its pipe, the torches */
export function cityWall(): Wall {
  const g = new THREE.Group(), A = M.ashlar(), AS = M.ashlarS(), S = M.slab(), lamps: THREE.Vector3[] = [], flames: THREE.Mesh[] = [];
  const { x0, x1, T, WALK, PAR } = WALL, len = x1 - x0;
  // the curtain: solid below the walk, the parapet on the outer edge; a thin plinth course at the foot (real relief)
  box(g, len, WALK, T, A, (x0 + x1) / 2, 0, -T / 2);
  box(g, len, 0.55, 0.28, AS, (x0 + x1) / 2, 0, 0.1);
  box(g, len, 0.22, 0.18, AS, (x0 + x1) / 2, WALK - 0.32, 0.06); // string course under the parapet
  box(g, len, PAR - WALK, 0.7, A, (x0 + x1) / 2, WALK, -0.35);
  box(g, len, 0.06, T - 0.7, S, (x0 + x1) / 2, WALK - 0.03, -0.7 - (T - 0.7) / 2); // the flagged walk
  merlons(g, x0, x1, PAR, 0, 0.7, HAUL.x - 0.12, A);
  box(g, 1.2, HAUL.step, 1.1, AS, HAUL.x, WALK, HAUL.z - 0.1); // the step behind the crenel
  // the hole: a dark square mouth in the plinth, a stone lintel, and the gate that slides up over it
  box(g, HOLE.w + 0.5, 0.32, 0.4, AS, HOLE.x, HOLE.y + HOLE.h, 0.18);
  const mouth = new THREE.Mesh(new THREE.PlaneGeometry(HOLE.w, HOLE.h), new THREE.MeshStandardMaterial({ color: "#120c08", roughness: 1 })); mouth.position.set(HOLE.x, HOLE.y + HOLE.h / 2, 0.385); g.add(mouth);
  const gate = new THREE.Mesh(new THREE.BoxGeometry(HOLE.w + 0.2, HOLE.h + 0.12, 0.08), M.bronze()); gate.position.set(HOLE.x, HOLE.y + HOLE.h / 2, 0.44); gate.castShadow = true; g.add(gate);
  for (const s of [-1, 1]) box(g, 0.09, HOLE.h + 1.6, 0.1, M.bronze(), HOLE.x + s * (HOLE.w / 2 + 0.14), HOLE.y - 0.05, 0.42); // the guides it slides in
  // the pulley: a timber arm out of the crenel, a bronze wheel at its end
  const arm = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.24, 2.9), M.darkwood()); arm.position.set(PULLEY.x, PULLEY.y + 0.22, -0.55); arm.castShadow = true; g.add(arm);
  for (const s of [-1, 1]) box(g, 0.2, PULLEY.y - WALK + 0.35, 0.2, M.darkwood(), PULLEY.x + s * 0.62, WALK, -1.6);
  box(g, 1.44, 0.18, 0.22, M.darkwood(), PULLEY.x, PULLEY.y + 0.1, -1.6);
  const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.12, 20), M.bronze()); wheel.rotation.z = Math.PI / 2; wheel.position.set(PULLEY.x, PULLEY.y, PULLEY.z); wheel.castShadow = true; g.add(wheel);
  // the hopper: a wooden funnel on four legs over the walk; its pipe drops into the wall (to the hole)
  const hop = new THREE.Group(); hop.position.set(HOPPER.x, WALK, HOPPER.z); g.add(hop);
  const fun = new THREE.Mesh(new THREE.CylinderGeometry(HOPPER.r, 0.22, 0.95, 14, 1, true), M.planks()); fun.material = M.planks(); (fun.material as THREE.MeshStandardMaterial).side = THREE.DoubleSide; fun.position.y = HOPPER.top - WALK - 0.48; fun.castShadow = fun.receiveShadow = true; hop.add(fun);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(HOPPER.r, 0.05, 6, 24), M.darkwood()); rim.rotation.x = Math.PI / 2; rim.position.y = HOPPER.top - WALK; hop.add(rim);
  const sludge = new THREE.Mesh(new THREE.CircleGeometry(HOPPER.r * 0.82, 20), M.mud()); sludge.rotation.x = -Math.PI / 2; sludge.position.y = HOPPER.top - WALK - 0.2; sludge.name = "sludge"; hop.add(sludge);
  for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) box(hop, 0.1, HOPPER.top - WALK - 0.4, 0.1, M.darkwood(), sx * 0.55, 0, sz * 0.55);
  cyl(hop, 0.2, 0.2, 0.42, M.darkwood(), 0, 0, 0);
  // torches: iron baskets on poles along the walk (inner edge) and on the tower tops; flames are cones that the film flickers
  const torch = (x: number, y: number, z: number) => { const t = new THREE.Group(); t.position.set(x, y, z); g.add(t);
    box(t, 0.07, 1.7, 0.07, M.darkwood(), 0, 0, 0); const b = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.09, 0.24, 8, 1, true), M.bronze()); b.position.y = 1.8; t.add(b);
    const fl = new THREE.Mesh(new THREE.ConeGeometry(0.15, 0.48, 8), new THREE.MeshStandardMaterial({ color: "#ffb35a", emissive: "#ff9a30", emissiveIntensity: 0, roughness: 1 })); fl.position.y = 2.1; t.add(fl); flames.push(fl);
    lamps.push(new THREE.Vector3(x, y + 2.1, z)); };
  for (let x = -40; x <= 40; x += 10) torch(x + 2.4, WALK, -T + 0.35);
  // towers: solid ashlar, merlons on all four sides, arrow slits, a door onto the walk
  for (const t of TOWERS) {
    const tz0 = -T - 0.6, tz1 = t.out, d = tz1 - tz0, cz = (tz0 + tz1) / 2;
    box(g, t.w, t.h, d, A, t.x, 0, cz);
    box(g, t.w + 0.3, 0.55, d + 0.3, AS, t.x, 0, cz);
    box(g, t.w + 0.24, 0.22, d + 0.24, AS, t.x, t.h - 0.3, cz);
    for (const s of [-1, 1]) { for (let k = -1; k <= 1; k++) { box(g, 1.2, 0.8, 0.5, A, t.x + k * 2.9, t.h, cz + s * (d / 2 - 0.25)); box(g, 0.5, 0.8, 1.2, A, t.x + s * (t.w / 2 - 0.25), t.h, cz + k * 2.4); } }
    for (const yy of [4.5, 9.5]) for (const k of [-1, 1]) { const sl = new THREE.Mesh(new THREE.PlaneGeometry(0.22, 1.3), dark); sl.position.set(t.x + k * 2.2, yy, tz1 + 0.02); g.add(sl); }
    box(g, 1.2, 2.3, 0.1, M.darkwood(), t.x + t.w / 2 + 0.06, WALK, -T / 2 - 0.3, Math.PI / 2);
    if (Math.abs(t.x) < 80) torch(t.x, t.h, cz);
  }
  return { root: g, lamps, gate, hopper: new THREE.Vector3(HOPPER.x, HOPPER.top, HOPPER.z), flames };
}

/** one whitewashed house in local space: facade at z = 0 facing +z, x 0..w, flat roof with a low parapet, blue door, small windows */
export const house = (w: number, h: number, depth: number, o: { warm?: boolean; door?: number; lit?: boolean; noDoor?: boolean } = {}) => {
  const g = new THREE.Group(), P = o.warm ? M.limeWarm() : M.lime(), B = M.blue();
  box(g, w, h, depth, P, w / 2, 0, -depth / 2);
  box(g, w + 0.12, 0.3, depth + 0.12, P, w / 2, h, -depth / 2); // the roof parapet
  box(g, w + 0.06, 0.45, 0.08, M.ashlarS(), w / 2, 0, 0.02); // a stone plinth
  const glow: THREE.Vector3[] = [];
  if (!o.noDoor) { const dx = o.door ?? w * (0.3 + 0.4 * rnd()); box(g, 1.1, 2.2, 0.08, B, dx, 0, 0.05); box(g, 1.4, 0.16, 0.22, M.ashlarS(), dx, 2.2, 0.08); }
  const rows = h > 5 ? [1.6, 4.6] : [1.7];
  for (const y of rows) for (let x = 1.0; x < w - 0.8; x += 2.3) {
    if (!o.noDoor && y < 3 && Math.abs(x - (o.door ?? -9)) < 1.2) continue;
    if (rnd() < 0.35) continue;
    const win = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.78), o.lit && rnd() < 0.5 ? glowMat() : dark); win.position.set(x, y + 0.5, 0.012); g.add(win);
    box(g, 0.8, 0.08, 0.14, M.ashlarS(), x, y + 0.08, 0.07); // the sill
    if (rnd() < 0.6) for (const s of [-1, 1]) box(g, 0.32, 0.78, 0.04, B, x + s * 0.5, y + 0.11, 0.06, s * 0.3);
    glow.push(new THREE.Vector3(x, y + 0.5, 0.05));
  }
  return { g, glow };
};

/** a bushy olive tree (a twisted trunk and clumps of grey-green leaves) */
export const olive = (s = 1) => { const g = new THREE.Group(), leaf = flatMat("#6f7d4a", 0.95), leaf2 = flatMat("#8a9562", 0.95), bark = M.darkwood();
  const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.16 * s, 0.3 * s, 1.9 * s, 7), bark); tr.position.y = 0.95 * s; tr.rotation.z = 0.12; tr.castShadow = true; g.add(tr);
  for (let i = 0; i < 9; i++) { const a = i * 2.4, r = (0.6 + 0.7 * rnd()) * s, c = new THREE.Mesh(new THREE.IcosahedronGeometry((0.65 + 0.4 * rnd()) * s, 1), i % 3 ? leaf : leaf2);
    c.position.set(Math.cos(a) * r, (2.0 + 0.9 * rnd()) * s, Math.sin(a) * r); c.scale.y = 0.7; c.castShadow = true; g.add(c); }
  return g; };
/** a dark cypress */
export const cypress = (h = 9) => { const g = new THREE.Group(); const c = new THREE.Mesh(new THREE.ConeGeometry(0.9, h, 9), flatMat("#2f4a2a", 0.95)); c.position.y = h / 2 + 0.4; c.scale.set(1, 1, 1); c.castShadow = true; g.add(c);
  const c2 = new THREE.Mesh(new THREE.SphereGeometry(0.95, 9, 7), flatMat("#2f4a2a", 0.95)); c2.position.y = h * 0.22; c2.scale.y = 1.6; g.add(c2); return g; };

export type Land = { root: THREE.Group; mud: THREE.Mesh; fires: THREE.Vector3[]; flames: THREE.Mesh[] };
/** the ground of the whole world, the mud in front of the hole, olive trees, rocks, the enemy camp, the beach */
export function land(): Land {
  const g = new THREE.Group(), flames: THREE.Mesh[] = [], fires: THREE.Vector3[] = [];
  // the plain and the city ground: one big field down to the beach; the sea is the kit's Sea, a little lower
  const gr = new THREE.Mesh(new THREE.PlaneGeometry(BAY.x0 + 700, 1400), M.ground()); gr.rotation.x = -Math.PI / 2; gr.position.set((BAY.x0 - 700) / 2, 0, 0); gr.receiveShadow = true; g.add(gr);
  const beach = new THREE.Mesh(new THREE.PlaneGeometry(26, 1400), real("ground", { metres: 3.5, stain: 0.3, rough: 1, tint: "#efe2c4" })); beach.rotation.x = -Math.PI / 2 - 0.0; beach.rotation.y = 0; beach.position.set(BAY.x0 + 13, -0.4, 0);
  beach.rotation.set(-Math.PI / 2, -0.06, 0); beach.receiveShadow = true; g.add(beach);
  // the mud: an irregular puddle laid just over the ground (it grows during the night; the film scales it)
  const sh = new THREE.Shape(); for (let i = 0; i <= 48; i++) { const a = (i / 48) * Math.PI * 2, r = 1 + 0.12 * Math.sin(a * 3 + 1) + 0.07 * Math.sin(a * 7); const px = Math.cos(a) * MUD.rx * r, pz = Math.sin(a) * MUD.rz * r; if (i) sh.lineTo(px, pz); else sh.moveTo(px, pz); }
  const mud = new THREE.Mesh(new THREE.ShapeGeometry(sh, 48), M.mud()); mud.rotation.x = -Math.PI / 2; mud.position.set(MUD.x, 0.045, MUD.z); mud.receiveShadow = true; mud.name = "mud"; g.add(mud);
  // olive trees and rocks on the plain, away from the mud, the tower's road and the camp
  for (let i = 0; i < 70; i++) { const x = -150 + 300 * rnd(), z = 8 + 260 * rnd(); if (Math.abs(x) < 26 && z < 70) continue; if (Math.abs(x - CAMP.x) < 30 && Math.abs(z - CAMP.z) < 26) continue; if (x > BAY.x0 - 8) continue;
    const o = olive(0.8 + 0.6 * rnd()); o.position.set(x, 0, z); o.rotation.y = rnd() * 6; g.add(o); }
  for (let i = 0; i < 60; i++) { const x = -120 + 260 * rnd(), z = 6 + 200 * rnd(); if (Math.abs(x) < 24 && z < 40) continue; const r = 0.2 + 0.5 * rnd();
    const rk = new THREE.Mesh(new THREE.DodecahedronGeometry(r, 0), real("ashlar", { metres: 2, stain: 0.6, tint: "#c8b89a" })); rk.position.set(x, r * 0.4, z); rk.rotation.set(rnd() * 3, rnd() * 3, 0); rk.scale.y = 0.6; rk.castShadow = rk.receiveShadow = true; g.add(rk); }
  // the camp: linen tents in rings around the king's place, cooking fires between them
  for (let i = 0; i < 26; i++) { const a = i * 0.9, r = 14 + 9 * (i % 3), x = CAMP.x + Math.cos(a) * r * 1.4, z = CAMP.z + 12 + Math.sin(a) * r;
    const t = new THREE.Mesh(new THREE.ConeGeometry(2.0 + rnd(), 2.4 + rnd(), 4), i % 5 === 0 ? flatMat("#7d5a3c", 0.95) : M.linen()); t.position.set(x, 1.2, z); t.rotation.y = Math.PI / 4 + rnd(); t.castShadow = true; g.add(t); }
  for (let i = 0; i < 9; i++) { const a = i * 0.7 + 0.3, x = CAMP.x - 30 + i * 7.5, z = CAMP.z - 14 + 6 * Math.sin(a);
    const logs = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.6, 0.25, 8), M.darkwood()); logs.position.set(x, 0.12, z); g.add(logs);
    const fl = new THREE.Mesh(new THREE.ConeGeometry(0.45, 1.2, 7), new THREE.MeshStandardMaterial({ color: "#ffb35a", emissive: "#ff9a30", emissiveIntensity: 0, roughness: 1 })); fl.position.set(x, 0.85, z); g.add(fl); flames.push(fl); fires.push(new THREE.Vector3(x, 1.1, z)); }
  return { root: g, mud, fires, flames };
}

export type City = { root: THREE.Group; glow: THREE.Vector3[] };
/** whitewashed blocks inside the wall, the agora with its stoa and altar, cypresses, the architect's courtyard */
export function city(): City {
  const g = new THREE.Group(), glow: THREE.Vector3[] = [];
  const free = (x: number, z: number, w: number, d: number) => {
    const hit = (a: { x0: number; x1: number; z0: number; z1: number }, m = 3) => x + w > a.x0 - m && x < a.x1 + m && z > a.z0 - m && z - d < a.z1 + m;
    return !hit(AGORA, 2) && !hit(COURT, 1.5) && z < -WALL.T - 7 && !(Math.abs(x - 60) < 8 && z > -32); };
  // blocks along east-west streets every 15 m, houses 6-11 m wide
  for (let z = -WALL.T - 9; z > -210; z -= 15) for (let x = -150; x < 150;) { const w = 6 + 5 * rnd(), d = 8 + 3 * rnd(), h = 4 + (rnd() < 0.45 ? 3.5 : 0) + rnd();
    if (free(x, z, w, d)) { const hs = house(w, h, d, { warm: rnd() < 0.3, lit: true }); hs.g.position.set(x, 0, z); g.add(hs.g); for (const q of hs.glow) glow.push(q.clone().add(hs.g.position)); }
    x += w + (rnd() < 0.25 ? 3.5 : 0.1); }
  // the agora: pale flags in a grid (real joints), the stoa along the north
  const P = M.slab(), ax = (AGORA.x0 + AGORA.x1) / 2, az = (AGORA.z0 + AGORA.z1) / 2;
  const pav = new THREE.Mesh(new THREE.BoxGeometry(AGORA.x1 - AGORA.x0, 0.06, AGORA.z1 - AGORA.z0), P); pav.position.set(ax, 0.03, az); pav.receiveShadow = true; g.add(pav);
  const jm = flatMat("#9a9284", 0.9); for (let x = AGORA.x0 + 1.5; x < AGORA.x1; x += 1.5) box(g, 0.03, 0.004, AGORA.z1 - AGORA.z0, jm, x, 0.06, az); for (let z = AGORA.z0 + 1.1; z < AGORA.z1; z += 1.1) box(g, AGORA.x1 - AGORA.x0, 0.004, 0.03, jm, ax, 0.06, z);
  const Mb = M.marble(), front = STOA.z + STOA.depth / 2, back = STOA.z - STOA.depth / 2, cx = (STOA.x0 + STOA.x1) / 2, L = STOA.x1 - STOA.x0;
  box(g, L + 2, 0.32, STOA.depth + 1.6, Mb, cx, 0, STOA.z); box(g, L + 2.6, 0.32, STOA.depth + 2.2, Mb, cx, 0, STOA.z - 0.0); // two steps (stylobate)
  box(g, L + 2, 0.3, STOA.depth + 1.6, Mb, cx, 0.32, STOA.z);
  box(g, L, STOA.h, 0.6, M.limeWarm(), cx, 0.62, back + 0.3);
  for (const s of [-1, 1]) box(g, 0.6, STOA.h, STOA.depth, M.limeWarm(), cx + s * (L / 2 - 0.3), 0.62, STOA.z);
  const shaft = new THREE.CylinderGeometry(0.34, 0.42, STOA.h - 0.9, 20), ech = new THREE.CylinderGeometry(0.55, 0.36, 0.3, 20);
  for (let i = 0; i < STOA.cols; i++) { const x = STOA.x0 + 0.9 + i * (L - 1.8) / (STOA.cols - 1);
    add(g, shaft, Mb, x, 0.62 + (STOA.h - 0.9) / 2, front - 0.4); add(g, ech, Mb, x, 0.62 + STOA.h - 0.75, front - 0.4); box(g, 1.15, 0.22, 1.15, Mb, x, 0.62 + STOA.h - 0.6, front - 0.4); }
  const top = 0.62 + STOA.h - 0.38; box(g, L + 0.6, 0.75, 1.3, Mb, cx, top, front - 0.4); // architrave
  box(g, L + 0.6, 0.7, 1.2, Mb, cx, top + 0.75, front - 0.45); // frieze
  for (let x = STOA.x0; x <= STOA.x1; x += 1.25) box(g, 0.42, 0.62, 0.06, flatMat("#4a5a78", 0.8), x, top + 0.79, front + 0.17); // blue-painted triglyphs
  box(g, L + 1.2, 0.26, 1.6, Mb, cx, top + 1.45, front - 0.4); // cornice
  const roof = new THREE.Mesh(new THREE.BoxGeometry(L + 1.2, 0.2, STOA.depth + 1.4), real("slab", { metres: 0.9, stain: 0.3, tint: "#b8b4ac" })); roof.position.set(cx, top + 2.3, STOA.z); roof.rotation.x = -0.16; roof.castShadow = roof.receiveShadow = true; g.add(roof);
  box(g, L, 1.5, STOA.depth - 1.2, M.limeWarm(), cx, top + 0.5, STOA.z - 0.6);
  // the altar and a bronze tripod in front of the stoa; cypresses on the corners
  box(g, 2.6, 1.1, 1.6, Mb, 14, 0.06, -70); box(g, 2.9, 0.18, 1.9, Mb, 14, 1.16, -70);
  for (let i = 0; i < 3; i++) { const a = i * 2.094, leg = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.04, 1.6, 6), M.bronze()); leg.position.set(14 + 0.35 * Math.cos(a), 1.34 + 0.8, -70 + 0.35 * Math.sin(a)); leg.rotation.set(0.18 * Math.sin(a), 0, -0.18 * Math.cos(a)); g.add(leg); }
  const bowl = new THREE.Mesh(new THREE.SphereGeometry(0.5, 16, 8, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), M.bronze()); bowl.position.set(14, 3.1, -70); (bowl.material as THREE.MeshStandardMaterial).side = THREE.DoubleSide; g.add(bowl);
  for (const [x, z] of [[AGORA.x0 + 2, AGORA.z1 - 2], [AGORA.x1 - 2, AGORA.z1 - 2], [AGORA.x0 + 2, -88], [AGORA.x1 - 2, -88], [28, -62]] as [number, number][]) { const c = cypress(8 + 3 * rnd()); c.position.set(x, 0, z); g.add(c); }
  // the demonstration table (row 4): a trestle table with a linen cloth
  box(g, TABLE.w, 0.07, TABLE.d, M.planks(), TABLE.x, TABLE.h - 0.07, TABLE.z); box(g, TABLE.w * 0.7, 0.42, 0.02, M.linen(), TABLE.x, TABLE.h - 0.48, TABLE.z + TABLE.d / 2 + 0.01);
  for (const s of [-1, 1]) box(g, 0.08, TABLE.h - 0.07, TABLE.d * 0.8, M.darkwood(), TABLE.x + s * (TABLE.w / 2 - 0.2), 0, TABLE.z);
  // the courtyard: whitewashed walls, a vine on a pergola, a well, a table with drawings, the blue door to the street
  const W = M.lime(), cw = COURT.x1 - COURT.x0, cd = COURT.z1 - COURT.z0, ccx = (COURT.x0 + COURT.x1) / 2, ccz = (COURT.z0 + COURT.z1) / 2;
  const cf = new THREE.Mesh(new THREE.BoxGeometry(cw, 0.05, cd), real("slab", { metres: 0.8, stain: 0.45, tint: "#e8d8bc" })); cf.position.set(ccx, 0.025, ccz); cf.receiveShadow = true; g.add(cf);
  box(g, cw, 3.4, 0.5, W, ccx, 0, COURT.z0 - 0.25); for (const s of [-1, 1]) box(g, 0.5, 3.4, cd, W, s < 0 ? COURT.x0 - 0.25 : COURT.x1 + 0.25, 0, ccz);
  box(g, COURT_DOOR.x - COURT.x0 - 0.7, 3.4, 0.5, W, (COURT.x0 + COURT_DOOR.x - 0.7) / 2, 0, COURT.z1 + 0.25); box(g, COURT.x1 - COURT_DOOR.x - 0.7, 3.4, 0.5, W, (COURT.x1 + COURT_DOOR.x + 0.7) / 2, 0, COURT.z1 + 0.25);
  box(g, 1.4, 1.0, 0.5, W, COURT_DOOR.x, 2.4, COURT.z1 + 0.25);
  const dleaf = new THREE.Mesh(new THREE.BoxGeometry(1.3, 2.35, 0.08), M.blue()); dleaf.position.set(COURT_DOOR.x - 0.65 + 0.04, 1.18, COURT.z1 + 0.05 + 0.6); dleaf.rotation.y = -1.35; dleaf.geometry.translate(0.6, 0, 0); dleaf.position.x -= 0.6; dleaf.castShadow = true; g.add(dleaf);
  // the house itself on the north side of the court
  const hs = house(cw, 6.2, 9, { warm: true, door: cw / 2, noDoor: false }); hs.g.position.set(COURT.x0, 0, COURT.z0 - 0.5); g.add(hs.g);
  for (let x = COURT.x0 + 1; x <= COURT.x1 - 1; x += 3) box(g, 0.16, 2.9, 0.16, M.darkwood(), x, 0, COURT.z0 + 2.8);
  for (let x = COURT.x0 + 1; x <= COURT.x1 - 1; x += 3) { const b = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.14, 4.6), M.darkwood()); b.position.set(x, 2.95, COURT.z0 + 1.0); b.castShadow = true; g.add(b); }
  box(g, cw - 1.6, 0.12, 0.14, M.darkwood(), ccx, 2.9, COURT.z0 + 2.8);
  const vine = [flatMat("#5e8a36", 0.9), flatMat("#7ea04a", 0.9)];
  for (let i = 0; i < 46; i++) { const c = new THREE.Mesh(new THREE.IcosahedronGeometry(0.35 + 0.3 * rnd(), 0), vine[i % 2]); c.position.set(COURT.x0 + 1 + (cw - 2) * rnd(), 3.1 + 0.2 * rnd(), COURT.z0 + 0.4 + 3.0 * rnd()); c.scale.y = 0.45; c.castShadow = true; g.add(c); }
  cyl(g, 0.75, 0.8, 0.8, M.ashlarS(), COURT.x1 - 2.6, 0.05, ccz + 1.5, 18); const wellIn = new THREE.Mesh(new THREE.CircleGeometry(0.6, 18), dark); wellIn.rotation.x = -Math.PI / 2; wellIn.position.set(COURT.x1 - 2.6, 0.86, ccz + 1.5); g.add(wellIn);
  box(g, 1.6, 0.06, 0.9, M.planks(), COURT.x0 + 2.4, 0.78, COURT.z0 + 2.0); for (const s of [-1, 1]) box(g, 0.07, 0.75, 0.7, M.darkwood(), COURT.x0 + 2.4 + s * 0.65, 0, COURT.z0 + 2.0);
  const sheet = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 0.5), flatMat("#efe2c0", 0.9)); sheet.rotation.x = -Math.PI / 2; sheet.position.set(COURT.x0 + 2.3, 0.815, COURT.z0 + 2.0); g.add(sheet);
  return { root: g, glow };
}

/** the kit's Sea ignores the mesh position (it draws in world space round the camera): lower its surface in the shader instead */
export const lowerSea = (mat: THREE.ShaderMaterial, y: number) => {
  mat.vertexShader = mat.vertexShader.replace("gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0);", `p.y += ${y.toFixed(3)}; gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0);`); mat.needsUpdate = true; };

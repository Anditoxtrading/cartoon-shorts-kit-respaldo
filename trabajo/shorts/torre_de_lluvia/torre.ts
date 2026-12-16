// La lluvia que nadie le pagó · THE TOWER: 6 m of rough timber on the knoll by the dam. Four leaning posts, X braces,
// a ladder on the side that faces the camera of the hook, a plank deck with a rail, eight rusty trays of grey powder on brackets,
// cans of powder, guy ropes to stakes, and the barometer in its wooden case on a post at the foot (the plant).
import * as THREE from "three";
import { real, timber, projectUV } from "../../kit/real_materials";
import { TOWER, towerFoot, groundY } from "./layout";
import { signTex } from "./carteles";

export const DECK = 2.7; // deck side (m)
/** the eight trays round the deck: centre of each tray in tower coordinates (origin = foot centre) */
export const trayAt = (i: number): THREE.Vector3 => { const a = (i / 8) * Math.PI * 2 + Math.PI / 8, r = DECK / 2 + 0.42; return new THREE.Vector3(r * Math.cos(a), TOWER.h + 0.92, r * Math.sin(a)); };

const beam = (m: THREE.Material, a: THREE.Vector3, b: THREE.Vector3, w: number, d = w) => {
  const len = a.distanceTo(b), o = new THREE.Mesh(timber(w, len, d), m); o.position.copy(a).add(b).multiplyScalar(0.5);
  o.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.clone().sub(a).normalize()); o.castShadow = o.receiveShadow = true; return o; };

/** a can of powder with a paper label; the label can peel (label.userData.peel 0-1) */
export const can = (label = "RAIN CO.") => {
  const g = new THREE.Group();
  const tin = new THREE.MeshStandardMaterial({ color: "#9aa3a8", roughness: 0.35, metalness: 0.75 });
  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.3, 24), tin); body.castShadow = true; g.add(body);
  for (const y of [-0.14, 0.14]) { const r = new THREE.Mesh(new THREE.TorusGeometry(0.13, 0.012, 6, 24), tin); r.rotation.x = Math.PI / 2; r.position.y = y; g.add(r); }
  const t = signTex([label], "#efe0b6", "#8f2318", 512, 180, false);
  const lab = new THREE.Mesh(new THREE.CylinderGeometry(0.133, 0.133, 0.17, 24, 1, true, -1.2, 2.4), new THREE.MeshStandardMaterial({ map: t, emissive: "#ffffff", emissiveMap: t, emissiveIntensity: 0.25, roughness: 0.85, side: THREE.DoubleSide }));
  lab.name = "label"; g.add(lab);
  return g;
};

export const tower = () => {
  const root = new THREE.Group(); root.name = "tower"; root.position.set(TOWER.x, towerFoot(), TOWER.z);
  const wood = real("wood", { metres: 1.4, own: true, stain: 0.3, tint: "#e9dcc8" }), plank = real("plank", { metres: 1.2, stain: 0.3, tint: "#f2e6d2" }); // weathered grey-silver wood: the brown suit must not merge with it
  const b = TOWER.base / 2, t = DECK / 2 - 0.12, H = TOWER.h;
  const foot = (sx: number, sz: number) => new THREE.Vector3(sx * b, -0.6, sz * b), head = (sx: number, sz: number) => new THREE.Vector3(sx * t, H + 0.05, sz * t);
  const corners: [number, number][] = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
  for (const [sx, sz] of corners) root.add(beam(wood, foot(sx, sz), head(sx, sz).add(new THREE.Vector3(0, 1.1, 0)), 0.2));
  // three rings of girts and X braces on each side
  const at = (sx: number, sz: number, y: number) => { const k = (y + 0.6) / (H + 0.65); return foot(sx, sz).lerp(head(sx, sz), k).setY(y); };
  for (let s = 0; s < 4; s++) {
    const [ax, az] = corners[s], [bx, bz] = corners[(s + 1) % 4];
    for (const y of [1.4, 3.7, H - 0.1]) root.add(beam(wood, at(ax, az, y), at(bx, bz, y), 0.11, 0.07));
    for (const [y0, y1] of [[0.1, 2.9], [2.9, 5.6]]) { root.add(beam(wood, at(ax, az, y0), at(bx, bz, y1), 0.09, 0.05)); root.add(beam(wood, at(bx, bz, y0), at(ax, az, y1), 0.09, 0.05)); }
  }
  // the deck: planks across, with gaps
  for (let i = 0; i < 12; i++) { const z = -DECK / 2 + (i + 0.5) * (DECK / 12), p = new THREE.Mesh(new THREE.BoxGeometry(DECK + 0.1, 0.06, DECK / 12 - 0.02), plank); p.position.set(0, H + 0.03, z); p.castShadow = p.receiveShadow = true; root.add(p); }
  // rail
  for (let s = 0; s < 4; s++) { const [ax, az] = corners[s], [bx, bz] = corners[(s + 1) % 4], k = DECK / 2 - 0.05;
    root.add(beam(wood, new THREE.Vector3(ax * k, H + 1.0, az * k), new THREE.Vector3(bx * k, H + 1.0, bz * k), 0.08, 0.06));
    root.add(beam(wood, new THREE.Vector3(ax * k, H + 0.5, az * k), new THREE.Vector3(bx * k, H + 0.5, bz * k), 0.06, 0.04)); }
  // ladder on the +x side (the side the hook camera sees), the hatch gap is on that side of the deck
  { const x = TOWER.base / 2 + 0.35;
    for (const s of [-1, 1]) root.add(beam(wood, new THREE.Vector3(x - 0.05, -0.4, s * 0.28), new THREE.Vector3(t + 0.2, H + 1.0, s * 0.28), 0.07, 0.05));
    for (let i = 0; i < 18; i++) { const y = 0.05 + i * 0.36, k = (y + 0.4) / (H + 1.4), xx = x - 0.05 + (t + 0.2 - x + 0.05) * k; const r = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.58, 6), wood); r.rotation.x = Math.PI / 2; r.position.set(xx, y, 0); r.castShadow = true; root.add(r); } }
  // trays on brackets, full of grey powder
  const rust = real("rust", { metres: 0.8, stain: 0.2, rough: 0.6, metal: 0.4 });
  const powder = new THREE.MeshStandardMaterial({ color: "#5a5754", roughness: 1 });
  const trays: THREE.Group[] = [];
  for (let i = 0; i < 8; i++) {
    const p = trayAt(i), a = Math.atan2(p.z, p.x), tr = new THREE.Group(); tr.position.copy(p); tr.rotation.y = -a;
    const pan = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.025, 0.42), rust); pan.position.y = -0.04; pan.castShadow = pan.receiveShadow = true; tr.add(pan);
    for (const [w, d, x, z] of [[0.56, 0.025, 0, 0.2], [0.56, 0.025, 0, -0.2], [0.025, 0.42, 0.27, 0], [0.025, 0.42, -0.27, 0]]) { const r = new THREE.Mesh(new THREE.BoxGeometry(w, 0.1, d), rust); r.position.set(x, 0.0, z); r.castShadow = true; tr.add(r); }
    const fill = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.03, 0.36), powder); fill.position.y = 0.01; fill.name = "powder"; tr.add(fill);
    const arm = beam(wood, new THREE.Vector3(-0.42, -0.06, 0), new THREE.Vector3(0.18, -0.06, 0), 0.06); tr.add(arm);
    const strut = beam(wood, new THREE.Vector3(-0.38, -0.62, 0), new THREE.Vector3(0.1, -0.07, 0), 0.05); tr.add(strut);
    root.add(tr); trays.push(tr);
  }
  // two cans on the deck and a crate
  const cans = [can(), can(), can("SECRET")];
  cans[0].position.set(-0.7, H + 0.21, -0.75); cans[1].position.set(-0.45, H + 0.21, -0.9); cans[1].rotation.y = 1.1; cans[2].position.set(-0.85, H + 0.21, -0.45); cans[2].rotation.y = 2.6;
  cans.forEach((c) => root.add(c));
  const crate = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.36, 0.4), plank); crate.position.set(-0.85, H + 0.24, 0.8); crate.rotation.y = 0.3; crate.castShadow = true; root.add(crate);
  // guy ropes to stakes
  const rope = new THREE.MeshStandardMaterial({ color: "#c9b48a", roughness: 1 });
  for (const [sx, sz] of corners) { if (sx > 0) continue; // only on the back side: the hook camera is on +x
    const top = head(sx, sz).add(new THREE.Vector3(0, 0.6, 0)), gx = sx * 6.5, gz = sz * 6.5, bot = new THREE.Vector3(gx, groundY(TOWER.x + gx, TOWER.z + gz) - root.position.y + 0.25, gz);
    const r = beam(rope, top, bot, 0.025); r.castShadow = false; root.add(r); root.add(beam(wood, bot.clone().add(new THREE.Vector3(0, -0.35, 0)), bot.clone().add(new THREE.Vector3(0, 0.1, 0)), 0.06)); }
  // the barometer: a post at the foot with a round brass dial in a wooden case
  const baro = new THREE.Group(); baro.position.set(TOWER.base / 2 + 0.9, 0, 1.3); baro.rotation.y = 0.35;
  { root.add(baro);
    baro.add(beam(wood, new THREE.Vector3(0, -0.4, 0), new THREE.Vector3(0, 1.75, 0), 0.12));
    const case_ = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.09, 32), real("cherry", { metres: 0.6, stain: 0.1, rough: 0.4 })); case_.rotation.x = Math.PI / 2; case_.position.set(0, 1.45, 0.1); case_.castShadow = true; baro.add(case_);
    const brass = new THREE.MeshStandardMaterial({ color: "#d9a441", roughness: 0.3, metalness: 0.85 });
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.165, 0.018, 8, 32), brass); ring.position.set(0, 1.45, 0.15); baro.add(ring);
    const dt = document.createElement("canvas"); dt.width = dt.height = 256; const d = dt.getContext("2d")!; d.fillStyle = "#f4ecd8"; d.beginPath(); d.arc(128, 128, 128, 0, 7); d.fill();
    d.strokeStyle = "#2a2018"; d.lineWidth = 3; for (let i = 0; i <= 30; i++) { const a = Math.PI * 0.75 + (i / 30) * Math.PI * 1.5, r0 = i % 5 ? 100 : 88; d.beginPath(); d.moveTo(128 + r0 * Math.cos(a), 128 + r0 * Math.sin(a)); d.lineTo(128 + 112 * Math.cos(a), 128 + 112 * Math.sin(a)); d.stroke(); }
    d.fillStyle = "#2a2018"; d.font = "900 26px Arial Black, sans-serif"; d.textAlign = "center"; d.fillText("RAIN", 70, 200); d.fillText("FAIR", 186, 200); d.font = "900 22px Arial Black, sans-serif"; d.fillText("CHANGE", 128, 60);
    const tx = new THREE.CanvasTexture(dt); tx.colorSpace = THREE.SRGBColorSpace;
    const dial = new THREE.Mesh(new THREE.CircleGeometry(0.16, 40), new THREE.MeshStandardMaterial({ map: tx, emissive: "#ffffff", emissiveMap: tx, emissiveIntensity: 0.25, roughness: 0.5 })); dial.position.set(0, 1.45, 0.152); baro.add(dial);
    const needle = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.13, 0.006), new THREE.MeshStandardMaterial({ color: "#1d1712", roughness: 0.4 })); needle.geometry.translate(0, 0.055, 0); needle.position.set(0, 1.45, 0.158); needle.name = "needle"; baro.add(needle);
    const glassM = new THREE.Mesh(new THREE.CircleGeometry(0.165, 40), new THREE.MeshStandardMaterial({ color: "#ffffff", transparent: true, opacity: 0.12, roughness: 0.05, metalness: 0.2 })); glassM.position.set(0, 1.45, 0.168); baro.add(glassM); }
  projectUV(root);
  return { root, trays, cans, baro, needle: baro.getObjectByName("needle") as THREE.Mesh };
};

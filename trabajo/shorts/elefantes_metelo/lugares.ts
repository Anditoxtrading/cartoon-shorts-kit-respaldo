// Los elefantes de Metelo · THE OTHER PLACES of the film (fija.ts holds the beach, the market and the strait):
//   field()   Panormo at noon (row 3): a dry stubble plain with olive trees, a dirt track, low hills, smoke far off.
//   section() the cut under water (row 16): beyond a vertical cut face the sea is a block of blue-green water; the jars of a raft are
//             seen through it, lit from above, with bubbles, sun shafts, fish and a sandy bottom far down. Origin = SECT.
// Photo textures in metres on the ground; no ink on terrain (ink only on props and characters).
import * as THREE from "three";
import { M, flatMat, log, rnd, standard } from "./mundo";
import { FIELD, SECT } from "./layout";
import { canvasTex, fish } from "./utileria";

// ================================================================================================ PANORMO
/** an olive tree: a twisted grey trunk, a broad grey-green crown in puffs */
function olive(s = 1) {
  const g = new THREE.Group(), B = M.bark(), L = flatMat("#7a8a5a", 0.95), L2 = flatMat("#6a7a4e", 0.95);
  const a = new THREE.Vector3(0, -0.2, 0), b = new THREE.Vector3((rnd() - 0.5) * 0.6, 1.4 * s, (rnd() - 0.5) * 0.6), c = b.clone().add(new THREE.Vector3((rnd() - 0.5) * 0.8, 1.0 * s, (rnd() - 0.5) * 0.8));
  log(g, a, b, 0.24 * s, B); log(g, b, c, 0.17 * s, B);
  for (let i = 0; i < 8; i++) { const an = rnd() * 6.28, d = rnd() * 1.6 * s, me = new THREE.Mesh(new THREE.IcosahedronGeometry((0.8 + rnd() * 0.5) * s, 1), i % 2 ? L : L2);
    me.position.copy(c).add(new THREE.Vector3(Math.cos(an) * d, rnd() * 0.8 * s, Math.sin(an) * d)); me.scale.set(1.2, 0.7, 1.2); me.castShadow = true; me.receiveShadow = true; g.add(me); }
  return g;
}
export function field() {
  const g = new THREE.Group(); g.position.set(FIELD.x, 0, FIELD.z);
  // the plain: stubble (the ground photo, warmed), a gentle swell; the dirt track the column walks along (along x, at z = 0)
  const geo = new THREE.PlaneGeometry(700, 700, 140, 140).rotateX(-Math.PI / 2), p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i); p.setY(i, 0.35 * Math.sin(x * 0.05) * Math.cos(z * 0.04) + Math.max(0, -z - 40) * 0.05); }
  geo.computeVertexNormals();
  const gm = M.ground(); gm.color.set("#efe0b0");
  const ground = new THREE.Mesh(geo, gm); ground.receiveShadow = true; g.add(ground);
  const track = new THREE.Mesh(new THREE.PlaneGeometry(700, 3.2).rotateX(-Math.PI / 2), M.street()); track.position.y = 0.03; track.receiveShadow = true; g.add(track);
  // dry tufts of stubble scattered
  const tuftM = flatMat("#c8a858", 1), tuft = new THREE.InstancedMesh(new THREE.ConeGeometry(0.06, 0.32, 4), tuftM, 1400), o = new THREE.Object3D();
  for (let i = 0; i < 1400; i++) { let x = (rnd() - 0.5) * 120, z = (rnd() - 0.5) * 90; if (Math.abs(z) < 2.2) z += 4 * Math.sign(z || 1); o.position.set(x, 0.12, z); o.rotation.set((rnd() - 0.5) * 0.4, rnd() * 6, (rnd() - 0.5) * 0.4); o.scale.setScalar(0.6 + rnd()); o.updateMatrix(); tuft.setMatrixAt(i, o.matrix); }
  tuft.receiveShadow = true; g.add(tuft);
  // olive trees in loose rows behind the track, a few in front
  for (let i = 0; i < 46; i++) { const x = (rnd() - 0.5) * 160, z = -9 - rnd() * 60; const t = olive(0.9 + rnd() * 0.4); t.position.set(x, 0, z); g.add(t); }
  for (let i = 0; i < 8; i++) { const x = (rnd() - 0.5) * 80, z = 12 + rnd() * 20; const t = olive(0.9 + rnd() * 0.3); t.position.set(x, 0, z); g.add(t); }
  // low hills far behind, a town on one of them; smoke rising from the burnt Carthaginian camp
  const hill = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), flatMat("#a8a070", 1));
  for (let i = 0; i < 6; i++) { const h = hill.clone(); h.scale.set(90 + rnd() * 60, 22 + rnd() * 18, 50); h.position.set(-260 + i * 100, 0, -240 - rnd() * 60); g.add(h); }
  const smokeM = new THREE.MeshStandardMaterial({ color: "#9a9a9e", roughness: 1, transparent: true, opacity: 0.55, depthWrite: false });
  const smoke: THREE.Mesh[] = []; for (let i = 0; i < 14; i++) { const m = new THREE.Mesh(new THREE.SphereGeometry(1, 10, 8), smokeM); g.add(m); smoke.push(m); }
  // a standard planted by the track
  const sd = standard(); sd.position.set(6, 0, -3.2); g.add(sd);
  const tick = (f: number) => smoke.forEach((m, i) => { const k = ((f * 0.004 + i / smoke.length) % 1); m.position.set(70 + 6 * Math.sin(i * 2.3) + 30 * k, 4 + 46 * k, -150 - 10 * k); m.scale.setScalar(4 + 14 * k); });
  tick(0);
  return { g, tick };
}

// ================================================================================================ THE SECTION UNDER WATER
/** the water block seen through a vertical cut face. `aim(cam, depth)` sets the cut face `depth` metres in front of the lens and
 *  square to it; the far surface, the deep back wall and the bottom stay put round SECT. */
export function section() {
  const g = new THREE.Group(); g.position.set(SECT.x, 0, SECT.z);
  // the sea surface beyond the cut (seen from above), a calm warm-lit blue
  const surfT = canvasTex(256, 256, (c) => { c.fillStyle = "#2a6a8a"; c.fillRect(0, 0, 256, 256); for (let i = 0; i < 160; i++) { c.strokeStyle = `rgba(255,${200 + (i % 40)},160,${0.06 + (i % 5) * 0.02})`; c.lineWidth = 2; const x = (i * 53) % 256, y = (i * 97) % 256; c.beginPath(); c.moveTo(x, y); c.lineTo(x + 18, y + 2); c.stroke(); } });
  surfT.wrapS = surfT.wrapT = THREE.RepeatWrapping; surfT.repeat.set(40, 40);
  const cut = new THREE.Plane(new THREE.Vector3(0, 0, -1), 0); // only the water beyond the cut face is there
  const surf = new THREE.Mesh(new THREE.PlaneGeometry(600, 600).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ map: surfT, roughness: 0.25, metalness: 0.1, color: "#ffffff", clippingPlanes: [cut] })); surf.position.y = 0.0; g.add(surf);
  // the water body: the cut face (a gradient, see-through), a deep back wall, the sandy bottom with weed
  const faceT = canvasTex(8, 256, (c) => { const gr = c.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, "rgba(120,210,200,0.06)"); gr.addColorStop(0.08, "rgba(60,170,170,0.14)"); gr.addColorStop(0.5, "rgba(24,110,130,0.42)"); gr.addColorStop(1, "rgba(10,50,80,0.8)"); c.fillStyle = gr; c.fillRect(0, 0, 8, 256); });
  const face = new THREE.Mesh(new THREE.PlaneGeometry(60, 9), new THREE.MeshBasicMaterial({ map: faceT, transparent: true, depthWrite: false, side: THREE.DoubleSide, fog: false })); face.renderOrder = 3;
  const lineM = new THREE.MeshBasicMaterial({ color: "#d8fff8", transparent: true, opacity: 0.9, fog: false }); const line = new THREE.Mesh(new THREE.PlaneGeometry(60, 0.05), lineM); line.renderOrder = 4;
  const cutG = new THREE.Group(); cutG.add(face, line); face.position.y = -4.5; line.position.y = -0.02; g.add(cutG);
  const backT = canvasTex(8, 256, (c) => { const gr = c.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, "#3a9aa0"); gr.addColorStop(0.35, "#1e7088"); gr.addColorStop(1, "#0c3450"); c.fillStyle = gr; c.fillRect(0, 0, 8, 256); });
  const back = new THREE.Mesh(new THREE.PlaneGeometry(400, 30), new THREE.MeshBasicMaterial({ map: backT, fog: false })); back.position.set(0, -15, -40); g.add(back);
  const bed = new THREE.Mesh(new THREE.PlaneGeometry(400, 200).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: "#b8a880", roughness: 1 })); bed.position.y = -8.5; g.add(bed);
  for (let i = 0; i < 40; i++) { const w = new THREE.Mesh(new THREE.PlaneGeometry(0.25, 0.9 + rnd()), new THREE.MeshBasicMaterial({ color: i % 2 ? "#3a7a4a" : "#4a8a3a", side: THREE.DoubleSide })); w.position.set((rnd() - 0.5) * 40, -8.5 + 0.5, -6 - rnd() * 20); w.rotation.y = rnd() * 3; g.add(w); }
  // sun shafts slanting down from the surface (additive), bubbles, fish
  const shaftT = canvasTex(64, 256, (c) => { const gr = c.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, "rgba(255,240,200,0.55)"); gr.addColorStop(1, "rgba(255,240,200,0)"); c.fillStyle = gr; c.fillRect(0, 0, 64, 256); const h = c.createLinearGradient(0, 0, 64, 0); h.addColorStop(0, "rgba(0,0,0,1)"); h.addColorStop(0.5, "rgba(0,0,0,0)"); h.addColorStop(1, "rgba(0,0,0,1)"); c.globalCompositeOperation = "destination-out"; c.fillStyle = h; c.fillRect(0, 0, 64, 256); });
  const shafts: THREE.Mesh[] = []; for (let i = 0; i < 7; i++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(1.2 + rnd(), 9), new THREE.MeshBasicMaterial({ map: shaftT, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false, side: THREE.DoubleSide })); m.renderOrder = 2; g.add(m); shafts.push(m); }
  const bubM = new THREE.MeshBasicMaterial({ color: "#e8fcff", transparent: true, opacity: 0.8, fog: false });
  const bubbles: THREE.Mesh[] = []; for (let i = 0; i < 60; i++) { const m = new THREE.Mesh(new THREE.SphereGeometry(0.03 + rnd() * 0.04, 8, 6), bubM); m.renderOrder = 4; g.add(m); bubbles.push(m); }
  const fishes = [fish("#8ab0c8"), fish("#c8b070"), fish("#8ab0c8"), fish("#a8c0d0")]; fishes.forEach((m) => { m.renderOrder = 4; g.add(m); });
  const seeds = bubbles.map(() => [(rnd() - 0.5) * 5, (rnd() - 0.5) * 7, rnd()]);
  /** per frame: the cut face set `depth` m in front of the lens (square to it), shafts, bubbles rising from the jars, fish crossing */
  const tick = (f: number, cam: THREE.Camera, depth: number, raftPos: THREE.Vector3, rise: number) => {
    const d = new THREE.Vector3(); cam.getWorldDirection(d); d.y = 0; d.normalize();
    const p = cam.position.clone().addScaledVector(d, depth).sub(g.position); cutG.position.set(p.x, 0, p.z); cutG.rotation.y = Math.atan2(d.x, d.z) + Math.PI;
    const pw = cam.position.clone().addScaledVector(d, depth); cut.setFromNormalAndCoplanarPoint(d, pw);
    const right = new THREE.Vector3(-d.z, 0, d.x), rp = raftPos.clone().sub(g.position);
    shafts.forEach((m, i) => { const s = (i - 3) * 1.7; m.position.copy(rp).addScaledVector(right, s + 0.5 * Math.sin(f * 0.02 + i)).add(new THREE.Vector3(0, -4.5, 0)).addScaledVector(d, 1.2); m.rotation.set(0, Math.atan2(d.x, d.z), 0.28); (m.material as THREE.MeshBasicMaterial).opacity = 0.6 + 0.3 * Math.sin(f * 0.05 + i * 1.3); });
    bubbles.forEach((m, i) => { const [sx, sz, ph] = seeds[i], k = ((f * (0.012 + rise * 0.02) + ph) % 1); m.position.copy(rp).addScaledVector(right, sx * 0.6).addScaledVector(d, sz * 0.3).add(new THREE.Vector3(0.05 * Math.sin(f * 0.2 + i), -0.6 - 5.5 * (1 - k), 0)); m.visible = m.position.y < -0.08; });
    fishes.forEach((m, i) => { const t = ((f * (0.004 + i * 0.001) + i * 0.27) % 1), s = (t - 0.5) * 16 * (i % 2 ? 1 : -1); m.position.copy(rp).addScaledVector(right, s).addScaledVector(d, -1.5 - i * 1.2).add(new THREE.Vector3(0, -2.2 - i * 0.9 + 0.2 * Math.sin(f * 0.1 + i), 0)); m.rotation.y = Math.atan2(d.x, d.z) + Math.PI; m.scale.x = i % 2 ? -1 : 1; });
  };
  return { g, tick };
}

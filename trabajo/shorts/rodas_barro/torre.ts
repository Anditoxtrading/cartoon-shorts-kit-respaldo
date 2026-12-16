// La torre del barro · THE SIEGE TOWER (helepolis) and THE SHIPS. Local space: origin on the ground under the middle of the base,
// the front (towards the wall) is −z. Nine storeys that taper from 18 m to 9 m, a timber frame clad in sewn rawhide, gun ports with
// shutters, eight solid wheels of 3.2 m. Trireme: black hull, bronze ram, painted eye, red square sail, two banks of oars.
import * as THREE from "three";
import { M, flatMat, dark } from "./rodas";
import { TOWER } from "./layout";

export type Tower = { g: THREE.Group; wheels: THREE.Mesh[]; front: number; rims: THREE.Mesh[] };
const beam = (g: THREE.Object3D, a: THREE.Vector3, b: THREE.Vector3, w: number, m: THREE.Material) => {
  const d = b.clone().sub(a), me = new THREE.Mesh(new THREE.BoxGeometry(w, w, d.length()), m); me.position.copy(a).add(b).multiplyScalar(0.5); me.lookAt(b); me.castShadow = me.receiveShadow = true; g.add(me); return me; };

export function helepolis(): Tower {
  const g = new THREE.Group(), wood = M.darkwood(), hide = M.hide(), hide2 = M.hide2(), planks = M.planks(), wheels: THREE.Mesh[] = [];
  const R = TOWER.wheelR, base0 = 2 * R - 0.25, base1 = base0 + 0.7, hF = (TOWER.h - base1) / TOWER.floors, side = (i: number) => TOWER.base + (TOWER.top - TOWER.base) * (i / TOWER.floors);
  // the chassis: a deck of heavy beams over the axles
  const deck = new THREE.Mesh(new THREE.BoxGeometry(TOWER.base + 0.6, base1 - base0, TOWER.base + 0.6), wood); deck.position.y = (base0 + base1) / 2; deck.castShadow = deck.receiveShadow = true; g.add(deck);
  for (const z of [-5.6, 5.6]) { const ax = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, TOWER.base + 1.2, 10), wood); ax.rotation.z = Math.PI / 2; ax.position.set(0, R, z); g.add(ax);
    for (const x of [-8.6, -3.2, 3.2, 8.6]) { const wg = new THREE.Mesh(new THREE.CylinderGeometry(R, R, TOWER.wheelW, 28), planks); wg.rotation.z = Math.PI / 2; wg.position.set(x, R, z); wg.castShadow = wg.receiveShadow = true; g.add(wg); wheels.push(wg);
      const rim = new THREE.Mesh(new THREE.TorusGeometry(R - 0.05, 0.09, 6, 32), M.bronze()); rim.rotation.y = Math.PI / 2; rim.position.set(x + Math.sign(x) * (TOWER.wheelW / 2 + 0.02), R, z); g.add(rim);
      const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.38, TOWER.wheelW + 0.2, 12), wood); hub.rotation.z = Math.PI / 2; hub.position.set(x, R, z); g.add(hub);
      for (let k = 0; k < 4; k++) { const sp = new THREE.Mesh(new THREE.BoxGeometry(0.08, R * 1.8, 0.16), wood); sp.rotation.x = (k * Math.PI) / 4; sp.position.set(x + Math.sign(x) * (TOWER.wheelW / 2 + 0.05), R, z); g.add(sp); } } }
  // the storeys: a hide-clad square frustum each, a beam ring at every floor, corner posts, ports with open shutters
  for (let i = 0; i < TOWER.floors; i++) {
    const s0 = side(i), s1 = side(i + 1), y0 = base1 + i * hF;
    const fr = new THREE.Mesh(new THREE.CylinderGeometry(s1 / Math.SQRT2, s0 / Math.SQRT2, hF, 4, 1, true), i % 2 ? hide : hide2); fr.rotation.y = Math.PI / 4; fr.position.y = y0 + hF / 2; fr.castShadow = fr.receiveShadow = true; g.add(fr);
    const ring = new THREE.Mesh(new THREE.BoxGeometry(s0 + 0.5, 0.42, s0 + 0.5), wood); ring.position.y = y0 + 0.21; ring.castShadow = true; g.add(ring);
    for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) beam(g, new THREE.Vector3(sx * s0 / 2, y0, sz * s0 / 2), new THREE.Vector3(sx * s1 / 2, y0 + hF, sz * s1 / 2), 0.45, wood);
    // a cross brace on each side face (the frame of a siege engine), the front kept clear for the ports
    for (const nx of [-1, 1]) { const o = 1.012; beam(g, new THREE.Vector3(nx * s0 / 2 * o, y0 + 0.3, -s0 / 2 + 0.6), new THREE.Vector3(nx * s1 / 2 * o, y0 + hF - 0.2, s1 / 2 - 0.6), 0.2, wood);
      beam(g, new THREE.Vector3(nx * s0 / 2 * o, y0 + 0.3, s0 / 2 - 0.6), new THREE.Vector3(nx * s1 / 2 * o, y0 + hF - 0.2, -s1 / 2 + 0.6), 0.2, wood); }
    // middle studs on each face (the frame shows through the hide)
    for (const k of [-1, 1]) for (const [nx, nz] of [[0, -1], [0, 1], [-1, 0], [1, 0]]) { const t0 = (k * s0) / 6, t1 = (k * s1) / 6;
      const a = new THREE.Vector3(nx ? nx * s0 / 2 * 1.01 : t0, y0, nz ? nz * s0 / 2 * 1.01 : t0), b = new THREE.Vector3(nx ? nx * s1 / 2 * 1.01 : t1, y0 + hF, nz ? nz * s1 / 2 * 1.01 : t1); beam(g, a, b, 0.22, wood); }
    if (i >= 1) for (const [nx, nz] of [[0, -1], [-1, 0], [1, 0]]) { const n = nz ? 2 : 1, sm = (s0 + s1) / 2;
      for (let p = 0; p < n; p++) { const off = n === 2 ? (p ? 1 : -1) * sm * 0.2 : 0, hw = Math.max(0.9, 1.6 - i * 0.08), y = y0 + hF * 0.52, out = (sm / 2) + 0.06;
        const pos = new THREE.Vector3(nx ? nx * out : off, y, nz ? nz * out : off), rot = nx ? -nx * Math.PI / 2 : nz > 0 ? 0 : Math.PI;
        const port = new THREE.Mesh(new THREE.PlaneGeometry(hw, hw * 0.85), dark); port.position.copy(pos); port.rotation.y = rot + (nz < 0 ? 0 : 0); port.rotateY(Math.PI); g.add(port);
        const sh = new THREE.Mesh(new THREE.BoxGeometry(hw + 0.1, 0.08, hw * 0.85), planks); sh.castShadow = true; // hinged at the top, propped open outward
        sh.position.copy(pos).add(new THREE.Vector3(nx * 0.32, hw * 0.42 + 0.2, nz * 0.32)); sh.rotation.y = nx ? Math.PI / 2 : 0; sh.rotateX(nz ? -nz * 0.55 : 0); if (nx) sh.rotateX(0); if (nx) sh.rotation.z = nx * 0.55; g.add(sh); } }
  }
  // the top: a fighting platform with a parapet of planks
  const sT = TOWER.top, yT = base1 + TOWER.floors * hF;
  const lid = new THREE.Mesh(new THREE.BoxGeometry(sT + 0.5, 0.4, sT + 0.5), wood); lid.position.y = yT + 0.2; lid.castShadow = true; g.add(lid);
  for (const [nx, nz] of [[0, -1], [0, 1], [-1, 0], [1, 0]]) for (let k = -2; k <= 2; k++) { if (k % 2) continue; const b = new THREE.Mesh(new THREE.BoxGeometry(nz ? 1.6 : 0.2, 1.2, nz ? 0.2 : 1.6), planks);
    b.position.set(nx ? nx * sT / 2 : k * sT / 5, yT + 1.0, nz ? nz * sT / 2 : k * sT / 5); b.castShadow = true; g.add(b); }
  const flag = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 1.3), new THREE.MeshStandardMaterial({ color: "#b8322a", roughness: 0.9, side: THREE.DoubleSide })); flag.position.set(1.15, yT + 5.2, 0); flag.name = "flag"; g.add(flag);
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 5.4, 6), wood); pole.position.set(0, yT + 3.1, 0); g.add(pole);
  // mud rims: a fat brown ring that sits round each wheel where it meets the ground (shown when the tower is stuck)
  const rims: THREE.Mesh[] = [], rimMat = new THREE.MeshStandardMaterial({ color: "#4a3320", roughness: 0.45 });
  for (const wg of wheels) { const r = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), rimMat); r.scale.set(TOWER.wheelW * 1.5, 0.45, R * 1.1); r.position.set(wg.position.x, 0, wg.position.z); r.visible = false; r.castShadow = true; rims.push(r); }
  return { g, wheels, front: -TOWER.base / 2, rims };
}

/** a trireme: black hull, bronze ram, eye on the bow, red square sail, oars; local +x = bow */
export function trireme(sail = true) {
  const g = new THREE.Group(), L = 34, B = 5, black = flatMat("#211d1c", 0.7); black.side = THREE.DoubleSide;
  const hull = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 12, 0, Math.PI * 2, Math.PI / 2 - 0.05, Math.PI / 2 + 0.05), black); hull.scale.set(L / 2, 2.4, B / 2); (hull.material as THREE.MeshStandardMaterial).side = THREE.DoubleSide; hull.position.y = 1.4; // a bowl (the lower half), seen from inside too hull.castShadow = true; g.add(hull);
  const deck = new THREE.Mesh(new THREE.BoxGeometry(L * 0.86, 0.35, B * 0.82), M.planks()); deck.position.y = 1.5; deck.castShadow = deck.receiveShadow = true; g.add(deck);
  const rail = new THREE.Mesh(new THREE.BoxGeometry(L * 0.8, 0.55, 0.16), flatMat("#c8a24a", 0.6)); for (const s of [-1, 1]) { const r = rail.clone(); r.position.set(0, 1.9, s * B * 0.41); g.add(r); }
  const ram = new THREE.Mesh(new THREE.ConeGeometry(0.45, 3.2, 8), M.bronze()); ram.rotation.z = -Math.PI / 2; ram.position.set(L / 2 + 0.9, 0.35, 0); g.add(ram);
  const stern = new THREE.Mesh(new THREE.TorusGeometry(1.8, 0.26, 8, 16, Math.PI * 0.9), black); stern.position.set(-L / 2 + 0.6, 2.6, 0); stern.rotation.z = Math.PI * 0.55; g.add(stern);
  for (const s of [-1, 1]) { const eye = new THREE.Mesh(new THREE.CircleGeometry(0.42, 18), flatMat("#f2eee4", 0.6)); eye.position.set(L / 2 - 2.6, 1.15, s * (B * 0.47)); eye.rotation.y = s > 0 ? 0 : Math.PI; g.add(eye);
    const pu = new THREE.Mesh(new THREE.CircleGeometry(0.2, 14), flatMat("#2a6a9a", 0.6)); pu.position.copy(eye.position).add(new THREE.Vector3(0.05, 0, s * 0.01)); pu.rotation.copy(eye.rotation); g.add(pu); }
  const oars = new THREE.Group(); oars.name = "oars"; g.add(oars);
  for (const s of [-1, 1]) for (let k = 0; k < 16; k++) { const o = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.1, 5.2), M.wood()); o.position.set(-L * 0.36 + k * L * 0.045, 1.2, s * (B * 0.5 + 2.0)); o.rotation.x = s * 0.42; o.userData.s = s; o.userData.k = k; oars.add(o); }
  if (sail) { const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.2, 13, 8), M.darkwood()); mast.position.set(2, 8, 0); mast.castShadow = true; g.add(mast);
    const yard = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 10, 6), M.darkwood()); yard.rotation.x = Math.PI / 2; yard.position.set(2, 13.6, 0); g.add(yard);
    const sg = new THREE.PlaneGeometry(9.4, 6.8, 8, 6), p = sg.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, 0.6 * Math.cos((p.getX(i) / 9.4) * Math.PI)); sg.computeVertexNormals();
    const sl = new THREE.Mesh(sg, new THREE.MeshStandardMaterial({ color: "#b8382c", roughness: 0.9, side: THREE.DoubleSide })); sl.rotation.y = Math.PI / 2; sl.position.set(2.5, 10.1, 0); sl.castShadow = true; g.add(sl);
    const stripe = new THREE.Mesh(new THREE.PlaneGeometry(9.5, 0.7), new THREE.MeshStandardMaterial({ color: "#f0e6cc", roughness: 0.9, side: THREE.DoubleSide })); stripe.rotation.y = Math.PI / 2; stripe.position.set(2.53 + 0.02, 10.1, 0); g.add(stripe); }
  return g;
}

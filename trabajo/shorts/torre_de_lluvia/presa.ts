// La lluvia que nadie le pagó · THE DAM: a curved concrete gravity wall across the gorge, with pilasters, a crest walk,
// parapet, iron lamp posts, a small gate house and the NO SWIMMING sign. Real relief, photo concrete, no ink.
import * as THREE from "three";
import { real, projectUV } from "../../kit/real_materials";
import { DAM } from "./layout";
import { sign } from "./carteles";

const R = 120; // radius of the arc in plan, bulging upstream
/** a point of the dam: along = metres along the crest from the axis (−half..half), s = metres downstream from the upstream face */
export const damPt = (along: number, s: number, y: number) => { const a = along / R, r = R - s; return new THREE.Vector3(r * Math.sin(a), y, DAM.z + R - r * Math.cos(a)); };
/** the profile of the wall: from the upstream foot, up, along the crest and down the downstream face */
const PROFILE: [number, number][] = [[0, 2], [0, DAM.crest], [DAM.top, DAM.crest], [DAM.top + 0.4, DAM.crest - 1.2], [DAM.base, 4.5], [DAM.base, 1]];

export const dam = () => {
  const root = new THREE.Group(); root.name = "dam";
  const n = 72, pos: number[] = [];
  for (let i = 0; i < n; i++) {
    const a0 = -DAM.half + (2 * DAM.half * i) / n, a1 = -DAM.half + (2 * DAM.half * (i + 1)) / n;
    for (let j = 0; j < PROFILE.length - 1; j++) {
      const [s0, y0] = PROFILE[j], [s1, y1] = PROFILE[j + 1];
      const A = damPt(a0, s0, y0), B = damPt(a1, s0, y0), C = damPt(a1, s1, y1), D = damPt(a0, s1, y1);
      pos.push(...A.toArray(), ...B.toArray(), ...C.toArray(), ...A.toArray(), ...C.toArray(), ...D.toArray());
    }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.computeVertexNormals();
  const concrete = real("concrete", { metres: 2.4, stain: 0.8, moss: 0.2, tint: "#d6d2ca" });
  const wall = new THREE.Mesh(g, concrete); wall.castShadow = wall.receiveShadow = true; root.add(wall);
  // the parapet
  const pil = real("concrete", { metres: 2.4, stain: 0.6 });
  // (no pilasters: from the air they made the wall read as a bridge)
  for (const side of [0, 1]) for (let a = -DAM.half + 1; a < DAM.half - 1; a += 3) {
    const s = side ? DAM.top - 0.15 : 0.15, p = damPt(a + 1.25, s, DAM.crest + 0.45);
    const b = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.9, 0.28), pil); b.position.copy(p); b.rotation.y = -(a + 1.25) / R; b.castShadow = b.receiveShadow = true; root.add(b);
    const cap = new THREE.Mesh(new THREE.BoxGeometry(2.5, 0.12, 0.4), pil); cap.position.copy(p).add(new THREE.Vector3(0, 0.5, 0)); cap.rotation.y = b.rotation.y; root.add(cap);
  }
  // iron lamp posts on the crest
  const iron = new THREE.MeshStandardMaterial({ color: "#23272c", roughness: 0.5, metalness: 0.6 });
  const glass = new THREE.MeshStandardMaterial({ color: "#fff2c8", emissive: "#ffcf73", emissiveIntensity: 0.0, roughness: 0.2 });
  const lamps: THREE.Mesh[] = [];
  for (const a of [-24, -8, 8, 24]) {
    const p = damPt(a, DAM.top - 0.15, DAM.crest);
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.09, 3.2, 8), iron); post.position.copy(p).add(new THREE.Vector3(0, 1.6 + 0.9, 0)); root.add(post);
    const l = new THREE.Mesh(new THREE.SphereGeometry(0.2, 12, 8), glass.clone()); l.position.copy(p).add(new THREE.Vector3(0, 4.25, 0)); root.add(l); lamps.push(l);
    const hat = new THREE.Mesh(new THREE.ConeGeometry(0.26, 0.2, 8), iron); hat.position.copy(l.position).add(new THREE.Vector3(0, 0.22, 0)); root.add(hat);
  }
  // gate house on the crest (upstream side), with a tiled roof
  { const p = damPt(-4, -1.6, DAM.crest); const h = new THREE.Group(); h.position.copy(p); h.rotation.y = 4 / R;
    const w = new THREE.Mesh(new THREE.BoxGeometry(3.2, 2.8, 2.6), real("plaster", { metres: 2, stain: 0.5, tint: "#f3eadb" })); w.position.y = 1.4; w.castShadow = w.receiveShadow = true; h.add(w);
    const base = new THREE.Mesh(new THREE.BoxGeometry(3.6, DAM.crest - 9, 3.0), concrete); base.position.y = -(DAM.crest - 9) / 2; h.add(base);
    const roof = new THREE.Mesh(new THREE.ConeGeometry(2.75, 1.1, 4), real("tile", { metres: 1.6, stain: 0.3 })); roof.position.y = 3.35; roof.rotation.y = Math.PI / 4; roof.scale.set(1.08, 1, 0.92); roof.castShadow = true; h.add(roof);
    const door = new THREE.Mesh(new THREE.BoxGeometry(0.9, 1.8, 0.1), real("plank", { metres: 1.2, tint: "#4f6f7e" })); door.position.set(0.6, 0.9, 1.31); h.add(door);
    const win = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.6, 0.1), new THREE.MeshStandardMaterial({ color: "#26394a", roughness: 0.15, metalness: 0.2 })); win.position.set(-0.8, 1.7, 1.31); h.add(win);
    root.add(h); }
  // the sign on the parapet, facing the reservoir: RESERVOIR · NO SWIMMING
  { const s = sign(["RESERVOIR", "NO SWIMMING"], 2.6, 1.1, "#f2e6c8", "#7c1f18"); const p = damPt(9, -0.05, DAM.crest + 1.5); s.position.copy(p); s.rotation.y = Math.PI - 9 / R; root.add(s); }
  projectUV(root);
  return { root, lamps };
};

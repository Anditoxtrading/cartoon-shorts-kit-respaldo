// La lluvia que nadie le pagó · THE LAND: one terrain for reservoir, gorge, valley, town and coast; golden dry hills,
// cracked reservoir bed, gravel river channel, chaparral, oaks, boulders and the sea. Photo textures laid in metres in the shader.
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { real } from "../../kit/real_materials";
import { groundY, riverX, fbm, SEA_Z, DAM, TOWER } from "./layout";

const loadTex = (name: string) => (real(name, { metres: 1 }).map as THREE.Texture);

export const terrain = () => {
  const X0 = -260, X1 = 260, Z0 = -230, Z1 = 430, nx = 300, nz = 380;
  const g = new THREE.PlaneGeometry(X1 - X0, Z1 - Z0, nx, nz); g.rotateX(-Math.PI / 2); g.translate((X0 + X1) / 2, 0, (Z0 + Z1) / 2);
  const p = g.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) p.setY(i, groundY(p.getX(i), p.getZ(i)));
  g.computeVertexNormals();
  const m = new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 0.97, metalness: 0 });
  const U = { tHill: { value: loadTex("mud") }, tBed: { value: loadTex("ground") }, tRiver: { value: loadTex("gravel") }, tGrass: { value: loadTex("grass") }, tRock: { value: loadTex("rock") }, uWet: { value: 0 } };
  m.userData.U = U;
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, U);
    sh.vertexShader = sh.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vWp; varying vec3 vWn;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvWp = (modelMatrix*vec4(position,1.0)).xyz; vWn = normalize(mat3(modelMatrix)*normal);");
    sh.fragmentShader = sh.fragmentShader.replace("#include <common>", `#include <common>
      varying vec3 vWp; varying vec3 vWn; uniform sampler2D tHill, tBed, tRiver, tGrass, tRock; uniform float uWet;
      float h2(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      vec2 h22(vec2 p){ return fract(sin(vec2(dot(p, vec2(127.1, 311.7)), dot(p, vec2(269.5, 183.3)))) * 43758.5453); }
      // distance to the nearest crack of a voronoi mud pattern (cells of 1 unit)
      float cracks(vec2 p){ vec2 i = floor(p), f = fract(p); float d1 = 8.0, d2 = 8.0; for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) { vec2 g = vec2(x, y), o = h22(i + g), r = g + o - f; float d = dot(r, r); if (d < d1) { d2 = d1; d1 = d; } else if (d < d2) d2 = d; } return sqrt(d2) - sqrt(d1); }
      float n2(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f); return mix(mix(h2(i), h2(i+vec2(1,0)), f.x), mix(h2(i+vec2(0,1)), h2(i+vec2(1,1)), f.x), f.y); }
      float riverX(float z){ return z < -20.0 ? 0.0 : 5.0*sin((z+20.0)*0.028) + 3.0*sin((z+20.0)*0.071); }`)
      .replace("#include <map_fragment>", `
      { vec2 q = vWp.xz;
        vec3 hill = texture2D(tHill, q / 3.2).rgb, bed = texture2D(tBed, q / 8.0).rgb, riv = texture2D(tRiver, q / 2.6).rgb, gr = texture2D(tGrass, q / 2.2).rgb, rk = texture2D(tRock, q / 3.0).rgb;
        vec3 hillF = texture2D(tHill, q / 23.0).rgb, grF = texture2D(tGrass, q / 17.0).rgb; // the same photos far bigger: detail that survives distance
        hill = mix(hill, hill * hillF * 2.2, 0.5); gr = mix(gr, gr * grF * 2.4, 0.5);
        float big = n2(q * 0.018) * 0.6 + n2(q * 0.06) * 0.4;
        // golden winter grass on the hills, olive where it is damper, bare dirt on paths
        vec3 straw = gr * vec3(1.08, 1.0, 0.74) + vec3(0.04, 0.03, 0.01);
        vec3 c = mix(hill * vec3(1.0, 0.92, 0.82), straw, smoothstep(0.3, 0.6, big) * 0.8);
        c = mix(c, gr * vec3(0.62, 0.74, 0.44), smoothstep(0.6, 0.8, n2(q * 0.045 + 9.0)) * 0.75);
        c *= 0.78 + 0.34 * smoothstep(0.2, 0.8, n2(q * 0.09 + 3.0));
        float steep = 1.0 - smoothstep(0.66, 0.86, vWn.y);
        // chaparral: dense grey-olive scrub on the shady north faces and in the gullies, speckled shrub by shrub
        float cover = smoothstep(-0.2, 0.9, -vWn.z * 1.6 + (n2(q * 0.022) - 0.5) * 1.3 + (1.0 - vWn.y) * 0.5) * smoothstep(0.92, 0.99 - 0.0, 1.0 - (1.0 - vWn.y) * 0.0);
        vec3 chap = vec3(0.37, 0.35, 0.19) * (0.55 + 0.9 * n2(q * 1.15)) * (0.8 + 0.4 * n2(q * 0.21 + 4.0));
        c = mix(c, chap, cover * 0.85);
        c = mix(c, rk * vec3(0.98, 0.94, 0.88), steep * 0.85);
        // the reservoir bed (below the high-water line, upstream of the dam): cracked clay with a pale ring at the old shore
        float res = (1.0 - smoothstep(${(DAM.z - 3).toFixed(1)}, ${(DAM.z + 0.5).toFixed(1)}, vWp.z)) * (1.0 - smoothstep(21.2, 22.6, vWp.y));
        float ring = smoothstep(17.5, 19.5, vWp.y) * (1.0 - smoothstep(20.5, 22.2, vWp.y));
        vec3 clay = mix(bed * vec3(0.84, 0.8, 0.76), bed * vec3(1.2, 1.18, 1.14) + 0.1, ring);
        clay = mix(clay, clay * vec3(0.72, 0.7, 0.7), smoothstep(0.55, 0.8, n2(q * 0.07)) * (1.0 - ring));
        // big mud polygons (2-3 m) that read from the air, and finer ones inside
        float ck = (1.0 - smoothstep(0.02, 0.09, cracks(q / 2.6))) * 0.75 + (1.0 - smoothstep(0.02, 0.07, cracks(q / 0.8 + 3.0))) * 0.35;
        clay *= 1.0 - ck * (1.0 - ring * 0.6) * 0.6;
        res *= smoothstep(8.0, 12.0, length(vWp.xz - vec2(${TOWER.x.toFixed(1)}, ${TOWER.z.toFixed(1)}))); // the tower's pad is beaten earth, never the cracked bed
        c = mix(c, clay, res);
        // the river channel below the dam: grey-brown gravel
        float rv = step(-18.0, vWp.z) * (1.0 - smoothstep(4.2, 7.4, abs(vWp.x - riverX(vWp.z))));
        c = mix(c, riv * vec3(0.95, 0.93, 0.92), rv);
        // beach and wet sand towards the sea
        c = mix(c, vec3(0.78, 0.66, 0.48) * (0.85 + 0.3 * n2(q * 0.4)), smoothstep(${(SEA_Z - 32).toFixed(1)}, ${(SEA_Z - 14).toFixed(1)}, vWp.z) * (1.0 - smoothstep(3.0, 7.0, vWp.y))); // beach only at the waterline, never up the hills
        // path up to the tower
        float path = 1.0 - smoothstep(0.4, 1.0, abs(vWp.x - ${(TOWER.x - 6).toFixed(1)} - 0.12 * (vWp.z - ${TOWER.z.toFixed(1)}) - 3.0 * sin(vWp.z * 0.11)));
        path *= step(${(TOWER.z + 2).toFixed(1)}, vWp.z) * (1.0 - step(${(TOWER.z + 60).toFixed(1)}, vWp.z));
        c = mix(c, hill * vec3(1.15, 1.02, 0.88), path * 0.8);
        c *= 0.88 + 0.24 * n2(q * 0.035);
        c = mix(c, c * vec3(0.62, 0.62, 0.66), uWet);
        diffuseColor.rgb *= c; }`)
      .replace("#include <roughnessmap_fragment>", "#include <roughnessmap_fragment>\nroughnessFactor = mix(roughnessFactor, 0.82, uWet);");
  };
  m.customProgramCacheKey = () => "terrain-lluvia";
  const mesh = new THREE.Mesh(g, m); mesh.receiveShadow = true; mesh.castShadow = true; mesh.name = "terrain";
  mesh.userData.U = U; return mesh;
};

const rand = (() => { let s = 1916; return () => ((s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296); })();
const okLand = (x: number, z: number, y: number) => {
  if (z < DAM.z - 1 && y < 23.5) return false;                   // not in the reservoir
  if (z > -18 && Math.abs(x - riverX(z)) < 9) return false;      // not in the river
  if (z > 66 && z < 146 && Math.abs(x) < 52) return false;       // not in the town
  if (Math.hypot(x - TOWER.x, z - TOWER.z) < 9) return false;      // not on the tower's knoll
  if (z > DAM.z - 4 && z < DAM.z + 14 && Math.abs(x) < 40) return false; // not on the dam
  if (z > SEA_Z - 30) return false;
  return true;
};

/** chaparral: rounded olive bushes in clumps; oaks; boulders. All instanced. */
export const vegetation = () => {
  const root = new THREE.Group(); root.name = "vegetation";
  const bushGeo = (() => { const parts: THREE.BufferGeometry[] = []; // a chaparral clump: five lumpy blobs of different size, flat underneath
    for (const [ox, oy, oz, r] of [[0, 0.1, 0, 0.8], [0.6, -0.05, 0.25, 0.55], [-0.55, -0.02, -0.2, 0.6], [0.15, 0.0, -0.6, 0.5], [-0.2, 0.25, 0.45, 0.5]]) {
      const b = new THREE.IcosahedronGeometry(r, 2), p = b.attributes.position as THREE.BufferAttribute;
      for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = 0.78 + 0.42 * fbm(x * 5 + ox * 9 + 7, z * 5 + y * 4); p.setXYZ(i, ox + x * k, Math.max(-0.2, oy + y * k * 0.8), oz + z * k); }
      parts.push(b); }
    const g = mergeGeometries(parts)!; g.computeVertexNormals(); return g; })();
  const leafTex = (() => { const c = document.createElement("canvas"); c.width = c.height = 256; const x = c.getContext("2d")!; x.fillStyle = "#c8c8c8"; x.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 2600; i++) { const v = 120 + Math.floor(135 * rand()); x.fillStyle = `rgb(${v},${v},${v})`; x.beginPath(); x.ellipse(rand() * 256, rand() * 256, 2 + 3 * rand(), 1 + 2 * rand(), rand() * 3, 0, 7); x.fill(); }
    const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(3, 3); t.colorSpace = THREE.SRGBColorSpace; return t; })();
  const leaf = new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 0.92, map: leafTex });
  const bushes: THREE.Matrix4[] = [], cols: THREE.Color[] = [];
  const olive = [new THREE.Color("#5f6a38"), new THREE.Color("#6d6e3e"), new THREE.Color("#4f5e34"), new THREE.Color("#7f7444")];
  for (let i = 0; i < 9000; i++) {
    const x = -230 + 460 * rand(), z = -200 + 450 * rand(), y = groundY(x, z);
    if (!okLand(x, z, y)) continue; if (fbm(x * 0.03 + 3, z * 0.03) < 0.4) continue;
    const n = 1 + Math.floor(rand() * 3);
    for (let k = 0; k < n; k++) { const xx = x + (rand() - 0.5) * 3, zz = z + (rand() - 0.5) * 3, s = 0.35 + rand() * 0.7; const m = new THREE.Matrix4().compose(new THREE.Vector3(xx, groundY(xx, zz) + 0.1 * s, zz), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, rand() * 6.3, 0)), new THREE.Vector3(s * (0.9 + 0.3 * rand()), s, s)); bushes.push(m); cols.push(olive[Math.floor(rand() * 4)].clone().multiplyScalar(0.9 + 0.25 * rand())); }
  }
  const B = new THREE.InstancedMesh(bushGeo, leaf, bushes.length); bushes.forEach((m, i) => { B.setMatrixAt(i, m); B.setColorAt(i, cols[i]); }); B.castShadow = B.receiveShadow = true; root.add(B);
  // oaks: a dark trunk and a wide crown of a few lumps
  const trunkGeo = new THREE.CylinderGeometry(0.22, 0.38, 1, 7), crownGeo = bushGeo;
  const bark = new THREE.MeshStandardMaterial({ color: "#4a3a2e", roughness: 1, map: real("wood", { metres: 1 }).map });
  const tr: THREE.Matrix4[] = [], cr: THREE.Matrix4[] = [], cc: THREE.Color[] = [];
  for (let i = 0; i < 520; i++) {
    const x = -230 + 460 * rand(), z = -200 + 450 * rand(), y = groundY(x, z);
    if (!okLand(x, z, y)) continue; if (fbm(x * 0.02 + 11, z * 0.02) < 0.5) continue;
    const s = 0.9 + 0.6 * rand(), h = 2.6 * s;
    tr.push(new THREE.Matrix4().compose(new THREE.Vector3(x, y + h / 2 - 0.2, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0.08 * (rand() - 0.5), 0, 0.08 * (rand() - 0.5))), new THREE.Vector3(s, h, s)));
    for (let k = 0; k < 4; k++) { const a = rand() * 6.3, r = k ? 1.6 * s : 0; cr.push(new THREE.Matrix4().compose(new THREE.Vector3(x + r * Math.cos(a), y + h + (k ? 0.1 : 0.7) * s, z + r * Math.sin(a)), new THREE.Quaternion(), new THREE.Vector3(2.3 * s, 1.5 * s, 2.3 * s))); cc.push(new THREE.Color("#5c6b30").multiplyScalar(0.85 + 0.3 * rand())); }
  }
  const TR = new THREE.InstancedMesh(trunkGeo, bark, tr.length); tr.forEach((m, i) => TR.setMatrixAt(i, m)); TR.castShadow = true; root.add(TR);
  const CR = new THREE.InstancedMesh(crownGeo, leaf, cr.length); cr.forEach((m, i) => { CR.setMatrixAt(i, m); CR.setColorAt(i, cc[i]); }); CR.castShadow = CR.receiveShadow = true; root.add(CR);
  // boulders, pale granite
  const rockGeo = new THREE.IcosahedronGeometry(1, 1); { const p = rockGeo.attributes.position as THREE.BufferAttribute; for (let i = 0; i < p.count; i++) { const k = 0.75 + 0.4 * fbm(p.getX(i) * 2 + 4, p.getZ(i) * 2 + p.getY(i)); p.setXYZ(i, p.getX(i) * k, p.getY(i) * k * 0.7, p.getZ(i) * k); } }
  const rockG = rockGeo.toNonIndexed(); rockG.computeVertexNormals();
  const stone = new THREE.MeshStandardMaterial({ color: "#e2d8c6", roughness: 0.95, map: real("rock", { metres: 2.5 }).map, normalMap: real("rock", { metres: 2.5 }).normalMap });
  const rk: THREE.Matrix4[] = [];
  for (let i = 0; i < 700; i++) {
    const x = -230 + 460 * rand(), z = -200 + 450 * rand(), y = groundY(x, z);
    if (!okLand(x, z, y) && !(z < DAM.z - 1 && y > 19 && y < 23.5)) continue; if (rand() < 0.4) continue;
    const s = 0.4 + 1.4 * rand() ** 2; rk.push(new THREE.Matrix4().compose(new THREE.Vector3(x, y + 0.15 * s, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rand(), rand() * 6, rand())), new THREE.Vector3(s * 1.3, s, s)));
  }
  const RK = new THREE.InstancedMesh(rockG, stone, rk.length); rk.forEach((m, i) => RK.setMatrixAt(i, m)); RK.castShadow = RK.receiveShadow = true; root.add(RK);
  return root;
};

/** the sea: a deep blue plane with a soft sheen and a band of surf at the shore */
export const sea = () => {
  const g = new THREE.PlaneGeometry(1600, 900, 1, 1); g.rotateX(-Math.PI / 2); g.translate(0, 0, SEA_Z + 430);
  const m = new THREE.MeshStandardMaterial({ color: "#245a6c", roughness: 0.62, metalness: 0.0, envMapIntensity: 0.55 });
  const s = new THREE.Mesh(g, m); s.position.y = -0.1; s.name = "sea"; return s;
};

// La lluvia que nadie le pagó · WATER: the reservoir that fills, the sheet that pours over the whole crest, the river that
// fills "de golpe" and the big wave that carries the bridge off, the rain, the fat drops on the mud and the lightning.
// Every level is a pure function of the frame (pistas.ts), so any frame renders on its own.
import * as THREE from "three";
import { DAM, riverX, floorY, groundY, SEA_Z } from "./layout";
import { damPt } from "./presa";

const rnd = (() => { let s = 7; return () => ((s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296); })();

/** a ripple normal map drawn once (rings + small waves), tiled in metres by the shader */
const rippleTex = (() => { let t: THREE.CanvasTexture | null = null; return () => { if (t) return t;
  const N = 256, c = document.createElement("canvas"); c.width = c.height = N; const x = c.getContext("2d")!, im = x.createImageData(N, N);
  const h = (i: number, j: number) => { let v = 0; for (let k = 1; k <= 4; k++) v += Math.sin((i * (k * 1.3) + j * (k * 0.7)) * (2 * Math.PI / N) * k + k * 1.7) / k + Math.sin((j * k - i * 0.4 * k) * (2 * Math.PI / N) * (k + 1)) / (k + 1); return v; };
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const dx = h(i + 1, j) - h(i - 1, j), dy = h(i, j + 1) - h(i, j - 1), o = 4 * (j * N + i); im.data[o] = 128 + 40 * dx; im.data[o + 1] = 128 + 40 * dy; im.data[o + 2] = 255; im.data[o + 3] = 255; }
  x.putImageData(im, 0, 0); t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; }; })();

/** muddy storm water: brown, glossy, with ripples that drift with the flow (uFlow, metres per frame along +z) */
const waterMat = (color: string, metres: number, rough = 0.16, env = 1.2, churn = 0) => {
  const m = new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: 0.0, normalMap: rippleTex(), normalScale: new THREE.Vector2(0.55, 0.55), envMapIntensity: env });
  const U = { uT: { value: 0 }, uFlow: { value: 0 }, uFoamZ: { value: -1e4 }, uM: { value: metres } };
  m.onBeforeCompile = (sh) => { Object.assign(sh.uniforms, U);
    sh.vertexShader = sh.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vWq;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvWq = (modelMatrix*vec4(position,1.0)).xyz;");
    sh.fragmentShader = sh.fragmentShader.replace("#include <common>", "#include <common>\nvarying vec3 vWq; uniform float uT, uFlow, uFoamZ, uM;")
      .replace("#include <normal_fragment_maps>", `
        vec2 q1 = vWq.xz / uM + vec2(0.0, -uT * uFlow / uM) + vec2(uT * 0.004, 0.0), q2 = vWq.xz / (uM * 0.43) + vec2(-uT * 0.006, -uT * uFlow * 1.3 / uM);
        vec3 mapN = normalize((texture2D(normalMap, q1).xyz * 2.0 - 1.0) + (texture2D(normalMap, q2).xyz * 2.0 - 1.0));
        mapN.xy *= normalScale; normal = normalize(tbn * mapN);`)
      .replace("#include <map_fragment>", `#include <map_fragment>
        { float foam = smoothstep(9.0, 0.0, abs(vWq.z - uFoamZ)) * step(vWq.z, uFoamZ + 2.0);
          float streak = 0.5 + 0.5 * sin(vWq.x * 1.7 + vWq.z * 0.3 + uT * 0.4) * sin(vWq.z * 0.9 - uT * uFlow * 2.0);
          diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.66, 0.58, 0.47), foam * (0.35 + 0.4 * streak)); // the front: churned brown, not white
          diffuseColor.rgb *= 1.0 - ${churn.toFixed(2)} * 0.35 * (0.5 + 0.5 * sin(vWq.x * 0.9 + sin(vWq.z * 0.21 - uT * uFlow * 0.8) * 3.0)); // muddy churn: darker and lighter swirls
          }`);
  };
  m.customProgramCacheKey = () => "water-" + color + metres + churn;
  return { m, U };
};

export const water = () => {
  const root = new THREE.Group(); root.name = "water";
  // ---- the reservoir: a plane that rises; the dam's upstream face (r = 120 from its centre) clips it ----
  const res = waterMat("#5b5544", 3.5, 0.3, 0.8, 0.5);
  res.m.onBeforeCompile = ((prev) => (sh: Parameters<typeof prev>[0], r: Parameters<typeof prev>[1]) => { prev(sh, r);
    sh.fragmentShader = sh.fragmentShader.replace("void main() {", "void main() {\n  if (length(vWq.xz - vec2(0.0, " + (DAM.z + 120).toFixed(1) + ")) < 119.6) discard;"); })(res.m.onBeforeCompile);
  const lake = new THREE.Mesh(new THREE.PlaneGeometry(200, 230, 1, 1).rotateX(-Math.PI / 2).translate(0, 0, -122), res.m); lake.receiveShadow = true; lake.name = "lake"; root.add(lake);

  // ---- the sheet over the crest: swept along the whole crest, following the downstream face, offset 0.2 m out ----
  const sheetTex = (() => { const c = document.createElement("canvas"); c.width = 128; c.height = 512; const x = c.getContext("2d")!;
    x.fillStyle = "rgba(214,216,212,0.82)"; x.fillRect(0, 0, 128, 512); // white water: broken streaks of every width and length, light and dark, never a regular pattern
    for (let i = 0; i < 420; i++) { const dark = rnd() < 0.55, w = 0.6 + 5 * rnd() * rnd(), h = 30 + 260 * rnd(), y0 = rnd() * 512, cx = rnd() * 128, a = dark ? 0.12 + 0.3 * rnd() : 0.3 + 0.5 * rnd();
      const g = x.createLinearGradient(0, y0, 0, y0 + h); const col = dark ? "120,118,108" : "255,255,252"; g.addColorStop(0, `rgba(${col},0)`); g.addColorStop(0.3, `rgba(${col},${a})`); g.addColorStop(1, `rgba(${col},0)`); x.fillStyle = g; x.fillRect(cx, y0, w, h); if (y0 + h > 512) x.fillRect(cx, y0 - 512, w, h); }
    const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; return t; })();
  const prof: [number, number][] = [[-0.6, DAM.crest + 0.8], [DAM.top, DAM.crest + 0.7], [DAM.top + 0.9, DAM.crest - 1.0], [DAM.base + 0.4, 4.6], [DAM.base + 0.9, 3.4], [DAM.base + 4, 3.0], [DAM.base + 10, 2.9]]; // a lip over the walk; a foam apron at the foot
  const n = 90, P: number[] = [], UV: number[] = [], I: number[] = [];
  let acc = [0]; for (let j = 1; j < prof.length; j++) acc.push(acc[j - 1] + Math.hypot(prof[j][0] - prof[j - 1][0], prof[j][1] - prof[j - 1][1]));
  for (let i = 0; i <= n; i++) { const a = -DAM.half - 2 + ((2 * DAM.half + 4) * i) / n;
    for (let j = 0; j < prof.length; j++) { const [s, y] = prof[j], p = damPt(a, s, y); P.push(p.x, p.y, p.z); UV.push(a / 5, acc[j] / 7); } }
  const W = prof.length; for (let i = 0; i < n; i++) for (let j = 0; j < W - 1; j++) { const a = i * W + j, b = a + W; I.push(a, b, a + 1, b, b + 1, a + 1); }
  const sg = new THREE.BufferGeometry(); sg.setAttribute("position", new THREE.Float32BufferAttribute(P, 3)); sg.setAttribute("uv", new THREE.Float32BufferAttribute(UV, 2)); sg.setIndex(I); sg.computeVertexNormals();
  const sheetM = new THREE.MeshStandardMaterial({ map: sheetTex, color: "#e4e8ea", roughness: 0.45, transparent: true, opacity: 0.95, side: THREE.DoubleSide, depthWrite: false });
  const sheet = new THREE.Mesh(sg, sheetM); sheet.name = "cascade"; sheet.renderOrder = 2; root.add(sheet);
  // spray at the foot of the dam: soft white puffs that rise and fade
  const puffG = new THREE.IcosahedronGeometry(1, 1), puffM = new THREE.MeshStandardMaterial({ color: "#e9e6df", roughness: 1, transparent: true, opacity: 0.55, depthWrite: false });
  const spray = new THREE.InstancedMesh(puffG, puffM, 160); spray.name = "spray"; root.add(spray);
  const sprayAt = Array.from({ length: 160 }, () => ({ a: -DAM.half + 2 * DAM.half * rnd(), ph: rnd(), r: 1 + 2 * rnd() }));

  // ---- the river below the dam: a wide ribbon over the channel whose surface rises with the flood ----
  const riv = waterMat("#5c4a33", 4, 0.55, 0.45, 1);
  const zs: number[] = []; for (let z = -12; z <= SEA_Z + 8; z += 2) zs.push(z);
  const across = 24, wide = 46, RP: number[] = [], RI: number[] = [];
  zs.forEach((z) => { for (let k = 0; k <= across; k++) { const u = -1 + (2 * k) / across; RP.push(riverX(z) + u * wide, 0, z); } });
  for (let i = 0; i < zs.length - 1; i++) for (let k = 0; k < across; k++) { const a = i * (across + 1) + k, b = a + across + 1; RI.push(a, b, a + 1, b, b + 1, a + 1); }
  const rg = new THREE.BufferGeometry(); rg.setAttribute("position", new THREE.Float32BufferAttribute(RP, 3)); rg.setIndex(RI);
  { const uv: number[] = []; for (let i = 0; i < RP.length; i += 3) uv.push(RP[i] / 4, -RP[i + 2] / 4); rg.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); } // the normal map's tangent frame needs uv
  const river = new THREE.Mesh(rg, riv.m); river.name = "river"; river.receiveShadow = false; river.frustumCulled = false; root.add(river);
  const bedY = (z: number) => floorY(z) - 1.6;

  /** level = reservoir surface (m); flood = { depth (m) behind the front, front z, wave height } */
  const set = (f: number, level: number, flood: { base: number; depth: number; front: number; crest: number }, over: number) => {
    lake.visible = level > DAM.bed - 1.6 + 0.05; lake.position.y = level; res.U.uT.value = f; res.U.uFlow.value = 0.004;
    // the sheet: only when the lake is over the crest
    sheet.visible = over > 0.01; sheetM.opacity = Math.min(0.95, over * 3); if (sheetTex) sheetTex.offset.y = -f * 0.09;
    spray.visible = false; if (spray.visible) { const m = new THREE.Matrix4(), q = new THREE.Quaternion();
      sprayAt.forEach((s, i) => { const k = ((f * 0.03 + s.ph) % 1), p = damPt(s.a, DAM.base + 2 + 4 * k, 2 + 6 * k), sc = s.r * (0.12 + 0.3 * k) * Math.min(1, over * 2); m.compose(p, q, new THREE.Vector3(sc, sc * 0.6, sc)); spray.setMatrixAt(i, m); });
      spray.instanceMatrix.needsUpdate = true; puffM.opacity = 0.22 * Math.min(1, over * 2); }
    // the river: surface = bed + depth behind the front, a raised lip at the front, nothing ahead of it
    river.visible = Math.max(flood.base, flood.depth) > 0.02; if (river.visible) { const p = rg.attributes.position as THREE.BufferAttribute;
      zs.forEach((z, i) => { const behind = 1 - sat01((z - flood.front) / 10), lip = flood.crest * Math.exp(-Math.pow((z - flood.front + 5) / 10, 2)), dep = flood.base + (flood.depth - flood.base) * behind + lip * behind;
        const y = dep > 0.03 ? bedY(z) + dep : bedY(z) - 3;
        for (let k = 0; k <= across; k++) p.setY(i * (across + 1) + k, y); });
      p.needsUpdate = true; rg.computeVertexNormals(); riv.U.uT.value = f; riv.U.uFlow.value = 0.45; riv.U.uFoamZ.value = flood.front; }
  };
  return { root, set, bedY };
};
const sat01 = (v: number) => Math.max(0, Math.min(1, v));

/** rain: thin streaks in a box that follows the camera, slanted by the wind; amount 0..1 */
export const rain = () => {
  const COUNT = 9000, g = new THREE.PlaneGeometry(0.012, 0.75).translate(0, -0.375, 0);
  const m = new THREE.MeshBasicMaterial({ color: "#dfe6ee", transparent: true, opacity: 0.32, depthWrite: false, fog: true });
  const mesh = new THREE.InstancedMesh(g, m, COUNT); mesh.frustumCulled = false; mesh.name = "rain";
  const seeds = Array.from({ length: COUNT }, () => [rnd(), rnd(), rnd(), 0.8 + 0.4 * rnd()]);
  const BOX = [34, 22, 34];
  const set = (f: number, amount: number, cam: THREE.Camera, wind = 0.25, size = 1) => {
    mesh.visible = amount > 0.01; if (!mesh.visible) return;
    const n = Math.floor(COUNT * Math.min(1, amount)); mesh.count = n; m.opacity = 0.18 + 0.2 * amount;
    const c = cam.position, M = new THREE.Matrix4(), yaw = Math.atan2(c.x, c.z), Q = new THREE.Quaternion();
    for (let i = 0; i < n; i++) { const [a, b, d, v] = seeds[i];
      const fall = 0.9 * v; // metres per frame
      let y = b * BOX[1] - ((f * fall) % BOX[1]); y = ((y % BOX[1]) + BOX[1]) % BOX[1];
      const x = c.x + (((a * BOX[0] + f * wind * 0.4 - c.x) % BOX[0]) + BOX[0]) % BOX[0] - BOX[0] / 2, z = c.z + (((d * BOX[2] - c.z) % BOX[2]) + BOX[2]) % BOX[2] - BOX[2] / 2;
      const dx = x - c.x, dz = z - c.z, near = Math.hypot(dx, dz) < 3.0 ? 0 : 1; // streaks next to the lens read as white bars
      Q.setFromEuler(new THREE.Euler(0, Math.atan2(dx, dz) + Math.PI, -wind * 0.6));
      M.compose(new THREE.Vector3(x, c.y - BOX[1] * 0.45 + y, z), Q, new THREE.Vector3(size * near, size * v * near, size * near)); mesh.setMatrixAt(i, M); }
    mesh.instanceMatrix.needsUpdate = true; void yaw;
  };
  return { mesh, set };
};

/** fat drops landing on a patch of mud: dark wet spots that grow and stay, small crowns of splash. centre (x, z), radius r */
export const drops = (cx: number, cz: number, r: number) => {
  const g = new THREE.Group(); g.name = "drops";
  const N = 140, spotM = new THREE.MeshStandardMaterial({ color: "#3a3128", roughness: 0.6, transparent: true, opacity: 0.6, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 });
  const spots = new THREE.InstancedMesh(new THREE.CircleGeometry(1, 18).rotateX(-Math.PI / 2), spotM, N);
  const fallM = new THREE.MeshStandardMaterial({ color: "#cfd8e0", roughness: 0.3, transparent: true, opacity: 0.6 });
  const falling = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 10, 8), fallM, N);
  const crownM = new THREE.MeshStandardMaterial({ color: "#cfd6dc", roughness: 0.4, transparent: true, opacity: 0.55 });
  const crowns = new THREE.InstancedMesh(new THREE.CylinderGeometry(1, 0.6, 1, 14, 1, true), crownM, N);
  g.add(spots, falling, crowns);
  const D = Array.from({ length: N }, (_, i) => ({ x: cx + (rnd() - 0.5) * 2 * r, z: cz + (rnd() - 0.5) * 2 * r, t: i * 0.23 + rnd() * 3, s: 0.05 + 0.05 * rnd() }));
  const set = (f: number, f0: number, rate: number) => {
    g.visible = f >= f0 - 12; if (!g.visible) return;
    const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), V = new THREE.Vector3();
    D.forEach((d, i) => { const land = f0 + d.t / rate, y0 = groundY(d.x, d.z) + 0.03, dt = f - land;
      if (dt < -10 || dt > 1e9) { M.makeScale(0, 0, 0); falling.setMatrixAt(i, M); } else if (dt < 0) { M.compose(V.set(d.x, y0 + -dt * 0.9, d.z), Q, new THREE.Vector3(d.s * 0.6, d.s * 1.4, d.s * 0.6)); falling.setMatrixAt(i, M); } else { M.makeScale(0, 0, 0); falling.setMatrixAt(i, M); }
      const sp = dt < 0 ? 0 : d.s * 1.5 * Math.min(1, 0.4 + dt / 5); M.compose(V.set(d.x, y0, d.z), Q, new THREE.Vector3(sp, 1, sp)); spots.setMatrixAt(i, M);
      const k = dt >= 0 && dt < 6 ? dt / 6 : -1; if (k >= 0) M.compose(V.set(d.x, y0 + 0.02 * (1 - k), d.z), Q, new THREE.Vector3(d.s * (0.6 + 1.2 * k), d.s * 0.8 * (1 - k), d.s * (0.6 + 1.2 * k))); else M.makeScale(0, 0, 0); crowns.setMatrixAt(i, M); });
    spots.instanceMatrix.needsUpdate = falling.instanceMatrix.needsUpdate = crowns.instanceMatrix.needsUpdate = true;
  };
  return { g, set };
};

/** a lightning bolt far over the hills: a jagged bright tube, shown for 3 frames */
export const bolt = (from: THREE.Vector3, to: THREE.Vector3) => {
  const pts: THREE.Vector3[] = []; for (let i = 0; i <= 14; i++) { const k = i / 14, p = from.clone().lerp(to, k); if (i && i < 14) p.add(new THREE.Vector3((rnd() - 0.5) * 18, (rnd() - 0.5) * 6, (rnd() - 0.5) * 18)); pts.push(p); }
  const g = new THREE.Group();
  const m = new THREE.MeshBasicMaterial({ color: "#f4f7ff", toneMapped: false, fog: false });
  g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, false, "chordal"), 60, 0.9, 5), m));
  const glowM = new THREE.MeshBasicMaterial({ color: "#9fb6ff", transparent: true, opacity: 0.25, toneMapped: false, fog: false, depthWrite: false });
  g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, false, "chordal"), 60, 3.2, 6), glowM));
  g.visible = false; return g;
};

// KIT · REAL MATERIALS: photo textures with relief + weathering in the shader (big stains, damp at the foot, moss on ledges), for "a bit more realistic" sets.
//   setTextureFolder("my_short/tex");                          // inside public/, made by scripts/bake_textures.py: <name>_col.jpg and <name>_nor.jpg
//   const wall = real("ashlar", { metres: 2.4, stain: 0.6, moss: 0.4 });   ... build the set ...   projectUV(root);   await texturesReady();
// `projectUV(root)` lays every texture in METRES on the world, along the slope of each face, so blocks and tiles have one real size everywhere.
// No ink on architecture: only characters and the things they touch carry an outline. The characters stay flat 2D cards.
import * as THREE from "three";
import { staticFile } from "remotion";
let folder = "tex";
/** folder inside public/ that holds the baked textures; call it before the first real() */
export const setTextureFolder = (path: string) => { folder = path; };
const pending: Promise<unknown>[] = [];
export const texturesReady = () => Promise.all(pending);
const tex = (file: string, srgb: boolean) => {
  const t = new THREE.Texture(); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  pending.push(new Promise<void>((ok, no) => {
    const im = new Image();
    im.onload = () => { const c = document.createElement("canvas"); c.width = im.width; c.height = im.height; c.getContext("2d")!.drawImage(im, 0, 0); t.image = c; t.needsUpdate = true; ok(); };
    im.onerror = () => no(new Error("missing texture " + file)); im.src = staticFile(`${folder}/${file}.jpg`); }));
  return t; };
const sets = new Map<string, { col: THREE.Texture; nor: THREE.Texture }>();
const set = (n: string) => { let s = sets.get(n); if (!s) { s = { col: tex(n + "_col", true), nor: tex(n + "_nor", false) }; sets.set(n, s); } return s; };
const NOISE = `float h3(vec3 p){ p = fract(p*0.3183099+vec3(.1,.17,.13)); p *= 17.0; return fract(p.x*p.y*p.z*(p.x+p.y+p.z)); }
float n3(vec3 x){ vec3 i=floor(x), f=fract(x); f=f*f*(3.0-2.0*f); return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z); }`;
export type Opt = { metres: number; tint?: string; rough?: number; metal?: number; bump?: number; /** 0-1 stains */ stain?: number; /** 0-1 moss on ledges and at the foot */ moss?: number; vertexColors?: boolean; /** keeps the uv of the geometry (timber) */ own?: boolean; /** 0-1: pulls the colour to pale pink sandstone, softening the joints */ pale?: number };
const cache = new Map<string, THREE.MeshStandardMaterial>();
export const real = (name: string, o: Opt): THREE.MeshStandardMaterial => {
  const key = name + JSON.stringify(o), had = cache.get(key); if (had) return had;
  const s = set(name), st = o.stain ?? 0.5, mo = o.moss ?? 0, pa = o.pale ?? 0;
  const m = new THREE.MeshStandardMaterial({ map: s.col, normalMap: s.nor, color: o.tint ?? "#ffffff", roughness: o.rough ?? 0.9, metalness: o.metal ?? 0, vertexColors: o.vertexColors ?? false });
  m.normalScale.setScalar(o.bump ?? 1); if (!o.own) m.userData.metres = o.metres;
  m.onBeforeCompile = (sh) => {
    sh.vertexShader = sh.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vWp; varying vec3 vWn;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvWp = (modelMatrix*vec4(position,1.0)).xyz; vWn = normalize(mat3(modelMatrix)*normal);");
    sh.fragmentShader = sh.fragmentShader.replace("#include <common>", `#include <common>\nvarying vec3 vWp; varying vec3 vWn;\n${NOISE}`).replace("#include <map_fragment>", `#include <map_fragment>
      { float a = n3(vWp*0.45), b = n3(vec3(vWp.x*1.9, vWp.y*0.28, vWp.z*1.9)+7.0), c = n3(vWp*2.3+3.0), vert = 1.0-abs(vWn.y);
        float lu = dot(diffuseColor.rgb, vec3(0.3,0.59,0.11)); diffuseColor.rgb = mix(diffuseColor.rgb, (0.07+lu*1.22)*vec3(1.34,0.98,0.82), ${pa.toFixed(2)});
        diffuseColor.rgb *= mix(1.0, 0.74 + 0.5*a, ${st.toFixed(2)}); diffuseColor.rgb *= 1.0 - ${(0.45 * st).toFixed(3)}*smoothstep(0.5, 0.85, b)*vert; diffuseColor.rgb *= mix(vec3(1.0), vec3(0.8,0.76,0.74), ${(0.5 * st).toFixed(2)}*smoothstep(0.52, 0.74, n3(vec3(vWp.x*0.9, vWp.y*0.5, vWp.z*0.9)+21.0)));
        float foot = (1.0 - smoothstep(0.0, 1.1 + a, vWp.y))*vert; diffuseColor.rgb *= 1.0 - ${(0.4 * st).toFixed(3)}*foot;
        float ms = ${mo.toFixed(2)}*clamp(smoothstep(0.45,0.75,c*0.6+a*0.5)*(smoothstep(0.5,0.9,vWn.y)+0.8*foot), 0.0, 1.0); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.16,0.21,0.06)*(0.7+0.6*c), ms); }`); };
  m.customProgramCacheKey = () => `real${st}|${mo}|${pa}`; cache.set(key, m); return m; };
/** a vertical piece of timber (length along Y) whose grain runs along its length; turn it with the rotation */
export const timber = (w: number, len: number, d: number) => {
  const g = new THREE.BoxGeometry(w, len, d), p = g.attributes.position, n = g.attributes.normal, u = g.attributes.uv as THREE.BufferAttribute, s = 1.1 + w, off = (w * 7.3 + len * 3.1) % 1;
  for (let i = 0; i < p.count; i++) { const a = Math.abs(n.getX(i)) > 0.5 ? p.getZ(i) : p.getX(i); u.setXY(i, a / s + off, (Math.abs(n.getY(i)) > 0.5 ? p.getZ(i) : p.getY(i)) / s); } return g; };
/** flat facets */
export const flat = (g: THREE.BufferGeometry) => { const q = g.index ? g.toNonIndexed() : g; q.computeVertexNormals(); return q; };
/** texture coordinates in metres: u = horizontal along the face, v = up its slope */
export const projectUV = (root: THREE.Object3D) => {
  const N = new THREE.Vector3(), T = new THREE.Vector3(), B = new THREE.Vector3(), P = [0, 1, 2].map(() => new THREE.Vector3()), up = new THREE.Vector3(0, 1, 0);
  root.updateMatrixWorld(true);
  root.traverse((o) => {
    const me = o as THREE.Mesh; if (!me.isMesh || (me as unknown as THREE.InstancedMesh).isInstancedMesh) return; const k = (me.material as THREE.Material).userData?.metres as number | undefined; if (!k || me.geometry.userData.done) return;
    if (me.geometry.index) me.geometry = me.geometry.toNonIndexed(); const g = me.geometry, p = g.attributes.position, uv = new Float32Array(p.count * 2);
    for (let i = 0; i < p.count; i += 3) {
      for (let j = 0; j < 3; j++) P[j].fromBufferAttribute(p, i + j).applyMatrix4(me.matrixWorld);
      N.copy(P[1]).sub(P[0]).cross(T.copy(P[2]).sub(P[0])).normalize();
      if (Math.abs(N.y) > 0.96) { T.set(1, 0, 0); B.set(0, 0, 1); } else { T.crossVectors(up, N).normalize(); B.crossVectors(N, T); }
      for (let j = 0; j < 3; j++) { uv[(i + j) * 2] = P[j].dot(T) / k; uv[(i + j) * 2 + 1] = P[j].dot(B) / k; } }
    g.setAttribute("uv", new THREE.BufferAttribute(uv, 2)); g.userData.done = true; }); };

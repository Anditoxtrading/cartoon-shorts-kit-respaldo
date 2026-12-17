// Cometa de fuego · FIRE AND SMOKE: flames are crossed quads with a flowing-noise shader (additive, never black), a soft glow
// sprite round them, and smoke puffs that rise and fade. Everything is a pure function of the frame: call tick(f) once per frame.
import * as THREE from "three";

const flameV = `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`;
const flameF = `uniform float uT, uSeed, uPower; varying vec2 vUv;
  float h2(vec2 p){ p = 50.0 * fract(p * 0.3183099 + vec2(0.71, 0.113)); return fract(p.x * p.y * (p.x + p.y)); }
  float n2(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f); return mix(mix(h2(i), h2(i+vec2(1,0)), f.x), mix(h2(i+vec2(0,1)), h2(i+vec2(1,1)), f.x), f.y); }
  float fbm(vec2 p){ float a = 0.0, w = 0.5; for (int i = 0; i < 4; i++){ a += w * n2(p); p *= 2.07; w *= 0.5; } return a; }
  void main(){
    vec2 q = vUv; float y = q.y;
    float n = fbm(vec2(q.x * 3.2 + uSeed, y * 2.4 - uT * 2.6)) ;
    float w = (1.0 - y) * 0.42 + 0.06;                              // the tongue narrows upwards
    float dx = abs(q.x - 0.5 + (n - 0.5) * 0.34 * y);
    float body = (1.0 - smoothstep(w * 0.35, w, dx)) * (1.0 - smoothstep(0.2, 1.0, y + (n - 0.5) * 0.5)) * smoothstep(0.0, 0.08, y);   // smoothstep needs edge0 < edge1 (ANGLE returns 0 otherwise)
    if (body < 0.02) discard;
    vec3 c = mix(vec3(1.0, 0.36, 0.06), vec3(1.0, 0.82, 0.38), smoothstep(0.25, 0.9, body));
    c = mix(c, vec3(1.0, 0.97, 0.85), smoothstep(0.85, 1.0, body) * (1.0 - y));
    gl_FragColor = vec4(c * uPower * body * 1.6, body);
  }`;
const glowTex = (() => { let t: THREE.Texture | undefined; return () => {
  if (t) return t; const cv = document.createElement("canvas"); cv.width = cv.height = 128; const c = cv.getContext("2d")!;
  const g = c.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, "rgba(255,190,110,1)"); g.addColorStop(0.3, "rgba(255,140,60,.45)"); g.addColorStop(1, "rgba(255,110,40,0)");
  c.fillStyle = g; c.fillRect(0, 0, 128, 128); t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t; }; })();
const smokeTex = (() => { let t: THREE.Texture | undefined; return () => {
  if (t) return t; const cv = document.createElement("canvas"); cv.width = cv.height = 128; const c = cv.getContext("2d")!;
  for (let i = 0; i < 9; i++) { const x = 40 + Math.sin(i * 2.1) * 22 + 24, y = 40 + Math.cos(i * 1.7) * 22 + 24, r = 26 + (i % 3) * 8;
    const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, "rgba(255,255,255,.62)"); g.addColorStop(1, "rgba(255,255,255,0)"); c.fillStyle = g; c.fillRect(0, 0, 128, 128); }
  t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t; }; })();

export type Fire = { g: THREE.Group; tick: (f: number) => void; power: (p: number) => void; mats: THREE.ShaderMaterial[] };
let fid = 0;
/** a fire `h` metres tall, `w` wide, at the group's origin (flames grow up +y). `tongues` crossed quads round the centre. */
export function fire(h: number, w: number, o: { tongues?: number; glow?: number; smoke?: boolean; smokeH?: number } = {}): Fire {
  const g = new THREE.Group(), mats: THREE.ShaderMaterial[] = [], n = o.tongues ?? 3, id = fid++;
  for (let i = 0; i < n; i++) {
    const m = new THREE.ShaderMaterial({ vertexShader: flameV, fragmentShader: flameF, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
      uniforms: { uT: { value: 0 }, uSeed: { value: id * 3.7 + i * 1.3 }, uPower: { value: 1 } } });
    const s = i === 0 ? 1 : 0.62 + 0.12 * (i % 3), q = new THREE.Mesh(new THREE.PlaneGeometry(w * s, h * s).translate(0, (h * s) / 2, 0), m);
    q.rotation.y = (i / n) * Math.PI; q.position.set(Math.sin(i * 2.4) * w * 0.18 * (i ? 1 : 0), 0, Math.cos(i * 2.4) * w * 0.18 * (i ? 1 : 0)); q.renderOrder = 5; q.frustumCulled = false; g.add(q); mats.push(m);
  }
  const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex(), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: o.glow ?? 0.55 }));
  glow.scale.setScalar(Math.max(h, w) * 3.2); glow.position.y = h * 0.4; glow.renderOrder = 4; g.add(glow);
  const puffs: THREE.Sprite[] = [];
  if (o.smoke) for (let i = 0; i < 7; i++) { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: smokeTex(), transparent: true, depthWrite: false, color: "#8a8c94", opacity: 0.3 })); sp.renderOrder = 3; g.add(sp); puffs.push(sp); }
  const tick = (f: number) => {
    const t = f / 30; for (const m of mats) m.uniforms.uT.value = t;
    glow.material.opacity = (o.glow ?? 0.55) * (0.85 + 0.15 * Math.sin(t * 13 + id) * Math.sin(t * 7.1 + id * 2));
    const H = o.smokeH ?? h * 6;
    puffs.forEach((p, i) => { const k = ((t * 0.22 + i / puffs.length) % 1), dr = Math.sin(i * 2.3 + t * 0.4) * 0.3 * H * k;
      p.position.set(dr * 0.4, h * 0.8 + k * H, dr * 0.2); p.scale.setScalar(w * (1.2 + 3.5 * k)); p.material.opacity = 0.32 * Math.sin(Math.PI * k) * (1 - k * 0.4); });
  };
  const power = (p: number) => { for (const m of mats) m.uniforms.uPower.value = p; glow.visible = p > 0.01; g.visible = p > 0.01; };
  tick(0); return { g, tick, power, mats };
}

/** a column of smoke rising from a point (the crater, chimneys): soft puffs, no fire */
export function smoke(h: number, w: number, color = "#9a9ca6", n = 8) {
  const g = new THREE.Group(), puffs: THREE.Sprite[] = [];
  for (let i = 0; i < n; i++) { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: smokeTex(), transparent: true, depthWrite: false, color, opacity: 0.3 })); sp.renderOrder = 3; g.add(sp); puffs.push(sp); }
  const tick = (f: number) => { const t = f / 30;
    puffs.forEach((p, i) => { const k = ((t * 0.12 + i / n) % 1); p.position.set(Math.sin(i * 1.9 + t * 0.3) * w * k * 0.8 + k * k * h * 0.15, k * h, Math.cos(i * 2.7) * w * k * 0.6);
      p.scale.setScalar(w * (1 + 3 * k)); p.material.opacity = 0.62 * Math.min(1, k / 0.08) * (1 - k * 0.75); }); };
  tick(0); return { g, tick };
}

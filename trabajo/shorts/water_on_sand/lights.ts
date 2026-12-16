// water_on_sand · THE THREE LIGHTS of the desert: dawn (place A), noon (place B), golden afternoon (place E).
// Adapted from the pirate ship example's lights (same painted sky and per-hour environment light), without the sea.
//   const L = mountLights(scene, gl);  await L.load(urls)  (inside delayRender);  every frame:  const e = L.blend("dawn", "noon", k)
import * as THREE from "three";
import { palette, mountLight, skyBlend, paintedSky, type Light, type SkyBlend, type Preset } from "../../kit/light";

export type Hour = "dawn" | "noon" | "golden";
export type DesertPreset = Preset & { skyTint: string; skyCol: string; groundCol: string; expo: number; ink: string;
  painted: { top: string; hor: string; paint: number; halo: number };
  character: { shadow: string; strength: number; length: number; color: string; ambient: string } };

/** HDRI files (Poly Haven, CC0) in public/sky/ (scripts/fetch_assets.mjs). Fog is COOL on purpose: a warm fog turns a desert sepia. */
export const PRESETS: Record<Hour, DesertPreset> = {
  /** DAWN: low cream-pink sun from the left, long violet-blue shadows, pale blue sky with a peach horizon */
  dawn: { hdr: "sky/spruit_sunrise_2k.hdr", light: { sun: [-0.74, 0.3, 0.6], strength: 4.3, fill: 1.2, warm: "#ffd8c2", soft: 1.8 },
    env: 0.2, bg: 1.0, blur: 0, fog: [60, 900], fogColor: "#dfe3f0", shadow: "#4a3f86", satur: 0.25, skyTint: "#ffffff", skyCol: "#a9b8f4", groundCol: "#f0d2ae", expo: 1.0, ink: "#3a1e18",
    character: { shadow: "#3a2f6a", strength: 0.38, length: 2.0, color: "#fff0e4", ambient: "#b2bce2" }, painted: { top: "#86b2e6", hor: "#ffc9ae", paint: 1, halo: 0.8 } },
  /** NOON: high white sun, short crisp shadows, deep clean blue sky */
  noon: { hdr: "sky/kloppenheim_06_puresky_2k.hdr", light: { sun: [-0.36, 0.86, 0.36], strength: 3.6, fill: 1.5, warm: "#fff4e4", soft: 1.4 },
    env: 0.3, bg: 1.0, blur: 0, fog: [80, 1100], fogColor: "#d3e3f4", shadow: "#3e4a96", satur: 0.15, skyTint: "#ffffff", skyCol: "#d2e2fa", groundCol: "#f2d8b2", expo: 1.0, ink: "#2e1a12",
    character: { shadow: "#2e3a78", strength: 0.5, length: 1.0, color: "#fff4e8", ambient: "#b4c2e2" }, painted: { top: "#2f84e6", hor: "#e2eefa", paint: 1, halo: 0.4 } },
  /** GOLDEN: low gold sun from the left, long shadows, blue fill keeps it from going orange */
  golden: { hdr: "sky/kloppenheim_06_puresky_2k.hdr", light: { sun: [-0.82, 0.2, 0.54], strength: 3.3, fill: 1.25, warm: "#ffcf98", soft: 1.8 },
    env: 0.26, bg: 0.95, blur: 0, fog: [60, 900], fogColor: "#e2dbe8", shadow: "#46387e", satur: 0.25, skyTint: "#fff1e2", skyCol: "#c4d2f2", groundCol: "#f0cca0", expo: 1.0, ink: "#3a1c14",
    character: { shadow: "#3a2c66", strength: 0.55, length: 2.4, color: "#ffe8d0", ambient: "#aab4dc" }, painted: { top: "#3d7ed8", hor: "#ffcf9e", paint: 1, halo: 0.9 } },
};

export type CharacterLight = { key: { dir: [number, number, number]; color: string; strength: number }; shadow: string; shadowStrength: number; shadowLength: number; color: string; ambient: string };

/** soft radial gradient for the sun halo */
export const haloTex = (() => { let t: THREE.CanvasTexture | null = null; return () => { if (t) return t; const c = document.createElement("canvas"); c.width = c.height = 256; const g = c.getContext("2d")!;
  const gr = g.createRadialGradient(128, 128, 0, 128, 128, 128); gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(0.1, "rgba(255,255,255,0.62)"); gr.addColorStop(0.3, "rgba(255,255,255,0.26)"); gr.addColorStop(0.6, "rgba(255,255,255,0.08)"); gr.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 256, 256); t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }; })();
const mixC = (a: string, b: string, k: number) => `#${new THREE.Color(a).lerp(new THREE.Color(b), k).getHexString()}`;
const mixN = (a: number, b: number, k: number) => a + (b - a) * k;
const HOURS: Hour[] = ["dawn", "noon", "golden"];

export type Lights = { light: Light; sky: SkyBlend | null; halo: THREE.Sprite; load: (url: (h: Hour) => string) => Promise<void>;
  blend: (a: Hour, b: Hour, k: number) => { sun: THREE.Vector3; sunCol: THREE.Color; character: CharacterLight; expo: number; ink: string } };

export const mountLights = (scene: THREE.Scene, gl: THREE.WebGLRenderer): Lights => {
  const A0 = PRESETS.dawn, P = palette("#efe2c4", "#2f5fb0", "#e8b63a");
  const light = mountLight(scene, gl, P, { ...A0.light, map: 4096, skyCol: A0.skyCol, groundCol: A0.groundCol });
  scene.fog = new THREE.Fog(new THREE.Color(A0.fogColor), A0.fog[0], A0.fog[1]);
  let urlOf: (h: Hour) => string = () => "";
  const PP = palette("#efe2c4", "#2f5fb0", "#e8b63a"); PP.skyTop = new THREE.Color(A0.painted.top); PP.horizon = new THREE.Color(A0.painted.hor);
  const paint = paintedSky(scene, PP, light.sunDir, { halo: A0.painted.halo }); paint.renderOrder = -9;
  const pm = paint.material as THREE.ShaderMaterial; pm.transparent = true;
  pm.fragmentShader = pm.fragmentShader
    // sin()-free hash: the sin hash came out in hard-edged BLOCKS on the GPU through ANGLE (first set still, 2026-12-12)
    .replace("float hs(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }", "float hs(vec2 p){ vec3 p3 = fract(vec3(p.xyx) * 0.1031); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y) * p3.z); }")
    .replace("gl_FragColor = vec4(c, 1.0); }", "gl_FragColor = vec4(c, uPaint); }")
    // three-step gradient (horizon → cream → light blue → top blue), as in the example
    .replace("vec3 c = mix(uH, uA, pow(h, 0.45));", "vec3 cr = vec3(1.0, 0.95, 0.86), az = vec3(0.60, 0.80, 0.97); vec3 c = h < 0.03 ? mix(uH, cr, h / 0.03) : (h < 0.13 ? mix(cr, az, smoothstep(0.03, 0.13, h)) : mix(az, uA, pow((h - 0.13) / 0.87, 0.75)));")
    .replace("vec3(0.62, 0.68, 0.82)", "vec3(0.98, 0.84, 0.76)").replace("vec3(1.05, 1.02, 0.98)", "vec3(1.0, 0.99, 0.96)").replace("uniform float uK;", "uniform float uK; uniform float uPaint;")
    .replace("vec3(1.0, 0.85, 0.6) * (0.45 * pow(s, 6.0) + 0.9 * pow(s, 48.0))", "vec3(1.0, 0.72, 0.42) * (0.2 * pow(s, 12.0) + 0.55 * pow(s, 120.0))");
  pm.uniforms.uPaint = { value: 1 }; pm.needsUpdate = true;
  const envs: Partial<Record<Hour, { env: THREE.Texture; az: number }>> = {};
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: haloTex(), color: "#ffb060", blending: THREE.AdditiveBlending, depthWrite: false, fog: false, toneMapped: false, transparent: true }));
  halo.renderOrder = -8; halo.frustumCulled = false; scene.add(halo);
  const L: Lights = { light, sky: null, halo,
    load: async (url) => { urlOf = url;
      L.sky = await skyBlend(scene, gl, HOURS.map(url), { envCap: 3 });
      const { RGBELoader } = await import("three/examples/jsm/loaders/RGBELoader.js");
      const done = new Map<string, { env: THREE.Texture; az: number }>();
      for (const h of HOURS) { const u = url(h); const have = done.get(u); if (have) { envs[h] = have; continue; }
        const t = await new RGBELoader().setDataType(THREE.FloatType).loadAsync(u); const img = t.image as unknown as { data: Float32Array; width: number; height: number };
        let best = -1, bi = 0; for (let i = 0; i < img.width * img.height; i++) { const l = img.data[i * 4] + img.data[i * 4 + 1] + img.data[i * 4 + 2]; if (l > best) { best = l; bi = i; } }
        const d2 = new Float32Array(img.data.length); for (let i = 0; i < d2.length; i++) d2[i] = Math.min(img.data[i], 3);
        const noSun = new THREE.DataTexture(d2, img.width, img.height, THREE.RGBAFormat, THREE.FloatType); noSun.mapping = THREE.EquirectangularReflectionMapping; noSun.flipY = t.flipY; noSun.minFilter = noSun.magFilter = THREE.LinearFilter; noSun.needsUpdate = true;
        const g = new THREE.PMREMGenerator(gl); const E = { env: g.fromEquirectangular(noSun).texture, az: (((bi % img.width) + 0.5) / img.width - 0.5) * 2 * Math.PI }; g.dispose(); noSun.dispose(); t.dispose();
        envs[h] = E; done.set(u, E); } },
    blend: (a, b, k) => {
      const A = PRESETS[a], B = PRESETS[b];
      const sun = new THREE.Vector3(...A.light.sun).normalize().lerp(new THREE.Vector3(...B.light.sun).normalize(), k).normalize();
      light.move(sun); light.sun.color.set(mixC(A.light.warm, B.light.warm, k)); light.sun.intensity = mixN(A.light.strength, B.light.strength, k);
      light.sky.color.set(mixC(A.skyCol, B.skyCol, k)); light.sky.groundColor.set(mixC(A.groundCol, B.groundCol, k)); light.sky.intensity = mixN(A.light.fill, B.light.fill, k);
      scene.environmentIntensity = mixN(A.env, B.env, k);
      const f = scene.fog as THREE.Fog; f.color.set(mixC(A.fogColor, B.fogColor, k)); f.near = mixN(A.fog[0], B.fog[0], k); f.far = mixN(A.fog[1], B.fog[1], k);
      if (L.sky) L.sky.set({ url: urlOf(a), sunDir: new THREE.Vector3(...A.light.sun), bg: A.bg, tint: new THREE.Color(A.skyTint) },
        { url: urlOf(b), sunDir: new THREE.Vector3(...B.light.sun), bg: B.bg, tint: new THREE.Color(B.skyTint) }, k);
      { const h = k < 0.5 ? a : b, E = envs[h]; if (E) { scene.environment = E.env; const Ps = PRESETS[h].light.sun; scene.environmentRotation.set(0, E.az - Math.atan2(Ps[2], Ps[0]), 0); } }
      { const cam = scene.userData.camera as THREE.Camera | undefined, hk = mixN(A.painted.halo, B.painted.halo, k), lo = 1 - Math.min(1, Math.max(0, (sun.y - 0.12) / 0.4));
        halo.visible = !!cam && hk > 0.05; if (cam) { halo.position.copy(cam.position).addScaledVector(sun, 700); halo.scale.setScalar(700 * 0.22); }
        (halo.material as THREE.SpriteMaterial).opacity = Math.min(1, 0.3 * hk * (0.5 + 0.5 * lo)); (halo.material as THREE.SpriteMaterial).color.set(mixC(A.light.warm, B.light.warm, k)); }
      PP.skyTop.set(mixC(A.painted.top, B.painted.top, k)); PP.horizon.set(mixC(A.painted.hor, B.painted.hor, k)); pm.uniforms.uK.value = mixN(A.painted.halo, B.painted.halo, k);
      pm.uniforms.uPaint.value = mixN(A.painted.paint, B.painted.paint, k); paint.visible = pm.uniforms.uPaint.value > 0.01;
      const sunCol = light.sun.color.clone();
      const character: CharacterLight = { key: { dir: [sun.x, sun.y, sun.z], color: `#${sunCol.getHexString()}`, strength: light.sun.intensity },
        shadow: mixC(A.character.shadow, B.character.shadow, k), shadowStrength: mixN(A.character.strength, B.character.strength, k), shadowLength: mixN(A.character.length, B.character.length, k), color: mixC(A.character.color, B.character.color, k), ambient: mixC(A.character.ambient, B.character.ambient, k) };
      return { sun, sunCol, character, expo: mixN(A.expo, B.expo, k), ink: mixC(A.ink, B.ink, k) };
    } };
  return L;
};
export const skyUrls = (sf: (p: string) => string) => (h: Hour) => sf(PRESETS[h].hdr);

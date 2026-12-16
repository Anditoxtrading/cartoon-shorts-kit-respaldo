// pajaro_pintado · THE THREE LIGHTS of the street: day, golden afternoon, rain.
// Adapted from the pirate ship example's lights (same painted sky and per-hour environment light), without the sea.
//   const L = mountLights(scene, gl);  await L.load(urls)  (inside delayRender);  every frame:  const e = L.blend("day", "rain", k)
import * as THREE from "three";
import { palette, mountLight, skyBlend, paintedSky, type Light, type SkyBlend, type Preset } from "../../kit/light";

export type Hour = "day" | "gold" | "rain";
export type StreetPreset = Preset & { skyTint: string; skyCol: string; groundCol: string; expo: number; ink: string;
  painted: { top: string; hor: string; paint: number; halo: number };
  character: { shadow: string; strength: number; length: number; color: string; ambient: string } };

/** HDRI files (Poly Haven, CC0) in public/sky/. The painted sky covers them; they only light the set. */
export const PRESETS: Record<Hour, StreetPreset> = {
  /** DAY: clean morning sun coming over the roofs from the front left, blue haze down the street */
  day: { hdr: "sky/kloppenheim_06_puresky_2k.hdr", light: { sun: [-0.17, 0.7, 0.7], strength: 3.5, fill: 2.1, warm: "#fff0d8", soft: 1.5 },
    env: 0.32, bg: 1.0, blur: 0, fog: [9, 95], fogColor: "#c3d8f0", shadow: "#3e4a96", satur: 0.15, skyTint: "#ffffff", skyCol: "#dde8fb", groundCol: "#dccbc8", expo: 1.0, ink: "#2e1a22",
    character: { shadow: "#2e3a78", strength: 0.5, length: 1.1, color: "#fff4e8", ambient: "#b4c2e2" }, painted: { top: "#86bdee", hor: "#fbeedb", paint: 1, halo: 0.4 } },
  /** GOLD: late afternoon, when the whole city queues up */
  gold: { hdr: "sky/kloppenheim_06_puresky_2k.hdr", light: { sun: [-0.2, 0.5, 0.84], strength: 3.6, fill: 2.0, warm: "#ffd9a6", soft: 1.7 },
    env: 0.28, bg: 0.95, blur: 0, fog: [9, 90], fogColor: "#e6d8e0", shadow: "#46387e", satur: 0.25, skyTint: "#fff1e2", skyCol: "#dcdff6", groundCol: "#e6cbb6", expo: 1.0, ink: "#33191c",
    character: { shadow: "#3a2c66", strength: 0.55, length: 1.8, color: "#ffe8d0", ambient: "#aab4dc" }, painted: { top: "#79aeea", hor: "#ffd9ae", paint: 1, halo: 0.9 } },
  /** RAIN: slate-blue storm light, soft shadows, the warm windows are the second source */
  rain: { hdr: "sky/kloppenheim_06_puresky_2k.hdr", light: { sun: [-0.2, 0.75, 0.62], strength: 2.1, fill: 2.7, warm: "#dbe5ff", soft: 3.2 },
    env: 0.22, bg: 0.6, blur: 0, fog: [5, 55], fogColor: "#7f93b4", shadow: "#2c3566", satur: 0.1, skyTint: "#a9b8d4", skyCol: "#bccbec", groundCol: "#a9b0c6", expo: 1.0, ink: "#1e1a2c",
    character: { shadow: "#28305e", strength: 0.35, length: 0.8, color: "#e8eeff", ambient: "#9fb0d8" }, painted: { top: "#46597c", hor: "#93a4bf", paint: 1, halo: 0.0 } },
};

export type CharacterLight = { key: { dir: [number, number, number]; color: string; strength: number }; shadow: string; shadowStrength: number; shadowLength: number; color: string; ambient: string };

/** soft radial gradient for the sun halo */
export const haloTex = (() => { let t: THREE.CanvasTexture | null = null; return () => { if (t) return t; const c = document.createElement("canvas"); c.width = c.height = 256; const g = c.getContext("2d")!;
  const gr = g.createRadialGradient(128, 128, 0, 128, 128, 128); gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(0.1, "rgba(255,255,255,0.62)"); gr.addColorStop(0.3, "rgba(255,255,255,0.26)"); gr.addColorStop(0.6, "rgba(255,255,255,0.08)"); gr.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 256, 256); t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }; })();
const mixC = (a: string, b: string, k: number) => `#${new THREE.Color(a).lerp(new THREE.Color(b), k).getHexString()}`;
const mixN = (a: number, b: number, k: number) => a + (b - a) * k;
const HOURS: Hour[] = ["day", "gold", "rain"];

export type Lights = { light: Light; sky: SkyBlend | null; halo: THREE.Sprite; load: (url: (h: Hour) => string) => Promise<void>;
  blend: (a: Hour, b: Hour, k: number) => { sun: THREE.Vector3; sunCol: THREE.Color; character: CharacterLight; expo: number; ink: string } };

export const mountLights = (scene: THREE.Scene, gl: THREE.WebGLRenderer): Lights => {
  const A0 = PRESETS.day, P = palette("#efe2c4", "#2f5fb0", "#e8b63a");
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

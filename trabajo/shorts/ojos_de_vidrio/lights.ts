// Ojos de vidrio · THE LIGHTS (mechanism from examples/pirate_ship/lights.ts): one preset per place, and what the characters read.
// One set, three lights; a light change in the script is a blend between two of them.
//   const L = mountLights(scene, gl);  await L.load(urls)  (inside delayRender);  every frame:  const e = L.blend("afternoon", "night", k)
//   e.character = { key: { dir, color, strength }, lamps, ... } → what the character system reads (applySiteLight)
// SCALE: characters are measured in D (head width). 1 D = D_SCALE m (layout.ts).
import * as THREE from "three";
import { palette, mountLight, skyBlend, paintedSky, type Light, type SkyBlend, type Preset } from "../../kit/light";
import type { SeaColors } from "../../kit/sea";

export type Hour = "hall" | "club" | "dock" | "door" | "beach" | "bed";
export type ShipPreset = Preset & { skyTint: string; skyCol: string; groundCol: string; sea: SeaColors; expo: number;
  /** PAINTED sky (kit/light paintedSky: gradient + sun halo + golden clouds) over the HDRI background; the HDRI still gives the environment light. paint 0-1 = how much */
  painted: { top: string; hor: string; paint: number; halo: number };
  /** what the character reads: contact shadow colour, strength and length; colour of the lit side and of the shaded side (applySiteLight) */
  character: { shadow: string; strength: number; length: number; color: string; ambient: string } };

/** HDRI files (Poly Haven, CC0) expected in public/sky/ — scripts/fetch_assets.mjs downloads them */
export const PRESETS: Record<Hour, ShipPreset> = {
  hall: { hdr: "sky/kloppenheim_06_puresky_2k.hdr", light: { sun: [-0.36, 0.62, 0.7], strength: 2.7, fill: 1.5, warm: "#fff0d0", soft: 2.2 }, env: 0.26, bg: 1, blur: 0, fog: [18, 95], fogColor: "#d6ece6", shadow: "#23406a", satur: 0.14, skyTint: "#ffffff", skyCol: "#ecf4fa", groundCol: "#f2dcb8", expo: 1.0,
    sea: { near: "#0a93ac", far: "#22bcc6", crest: "#5fe6e0", sky: "#3aa4e4", horizon: "#a6e6ea", foam: "#ffffff", stroke: 1, sunGlint: 0.7, fog: "#c4e6ee", fogD: [320, 2200], warm: 0.12 },
    character: { shadow: "#2a2c5c", strength: 0.5, length: 1.2, color: "#fffdf6", ambient: "#d2d6ec" }, painted: { top: "#86c0f2", hor: "#e4f1fb", paint: 1, halo: 0 } },
  club: { hdr: "sky/kloppenheim_06_puresky_2k.hdr", light: { sun: [0.34, 0.68, 0.65], strength: 2.65, fill: 1.35, warm: "#ffdfae", soft: 2.2 }, env: 0.22, bg: 1, blur: 0, fog: [16, 95], fogColor: "#e8c8c0", shadow: "#4a2450", satur: 0.14, skyTint: "#ffffff", skyCol: "#f8e2e6", groundCol: "#f2c09a", expo: 1.0,
    sea: { near: "#0a93ac", far: "#22bcc6", crest: "#5fe6e0", sky: "#3aa4e4", horizon: "#a6e6ea", foam: "#ffffff", stroke: 1, sunGlint: 0.7, fog: "#c4e6ee", fogD: [320, 2200], warm: 0.12 },
    character: { shadow: "#3a1a4a", strength: 0.5, length: 1.2, color: "#fff8ec", ambient: "#d8c4dc" }, painted: { top: "#86c0f2", hor: "#e4f1fb", paint: 1, halo: 0 } },
  dock: { hdr: "sky/spruit_sunrise_2k.hdr", light: { sun: [-0.55, 0.5, 0.67], strength: 2.9, fill: 1.5, warm: "#ffe4d0", soft: 2.0 }, env: 0.3, bg: 1, blur: 0, fog: [9, 60], fogColor: "#f3e4ea", shadow: "#4a5a9c", satur: 0.12, skyTint: "#ffffff", skyCol: "#e6ecfa", groundCol: "#f4dccc", expo: 1.0,
    sea: { near: "#0a93ac", far: "#22bcc6", crest: "#5fe6e0", sky: "#3aa4e4", horizon: "#a6e6ea", foam: "#ffffff", stroke: 1, sunGlint: 0.7, fog: "#c4e6ee", fogD: [320, 2200], warm: 0.12 },
    character: { shadow: "#3a4680", strength: 0.45, length: 1.6, color: "#fffaf4", ambient: "#ccd6f0" }, painted: { top: "#9cc4ee", hor: "#ffe2d4", paint: 1, halo: 0.4 } },
  door: { hdr: "sky/rogland_moonlit_night_2k.hdr", light: { sun: [-0.5, 0.62, 0.6], strength: 1.75, fill: 1.35, warm: "#b4c6ff", soft: 2.2 }, env: 0.25, bg: 1, blur: 0, fog: [14, 70], fogColor: "#3c56ac", shadow: "#1c2a64", satur: 0.1, skyTint: "#ffffff", skyCol: "#8fa8f4", groundCol: "#b8c6f4", expo: 1.0,
    sea: { near: "#0a93ac", far: "#22bcc6", crest: "#5fe6e0", sky: "#3aa4e4", horizon: "#a6e6ea", foam: "#ffffff", stroke: 1, sunGlint: 0.7, fog: "#c4e6ee", fogD: [320, 2200], warm: 0.12 },
    character: { shadow: "#142050", strength: 0.5, length: 1.0, color: "#e6ecff", ambient: "#a4b2e6" }, painted: { top: "#1c2f86", hor: "#4a70d0", paint: 1, halo: 0 } },
  beach: { hdr: "sky/kloppenheim_06_puresky_2k.hdr", light: { sun: [-0.45, 0.78, 0.44], strength: 3.4, fill: 1.45, warm: "#fff2d4", soft: 1.6 }, env: 0.3, bg: 1, blur: 0, fog: [40, 190], fogColor: "#b8ecf2", shadow: "#2f5a9a", satur: 0.16, skyTint: "#ffffff", skyCol: "#dff0ff", groundCol: "#ffe6b8", expo: 1.0,
    sea: { near: "#0a93ac", far: "#22bcc6", crest: "#5fe6e0", sky: "#3aa4e4", horizon: "#a6e6ea", foam: "#ffffff", stroke: 1, sunGlint: 0.7, fog: "#c4e6ee", fogD: [320, 2200], warm: 0.12 },
    character: { shadow: "#8a6a3a", strength: 0.4, length: 1.1, color: "#ffffff", ambient: "#dce0ee" }, painted: { top: "#4fb4f4", hor: "#d4f4fb", paint: 1, halo: 0.3 } },
  bed: { hdr: "sky/rogland_moonlit_night_2k.hdr", light: { sun: [-0.6, 0.62, 0.5], strength: 1.7, fill: 1.4, warm: "#b8ccff", soft: 2.2 }, env: 0.25, bg: 1, blur: 0, fog: [16, 90], fogColor: "#6a86d8", shadow: "#1c2a6a", satur: 0.1, skyTint: "#ffffff", skyCol: "#9cb4fa", groundCol: "#a8b8f0", expo: 1.0,
    sea: { near: "#0a93ac", far: "#22bcc6", crest: "#5fe6e0", sky: "#3aa4e4", horizon: "#a6e6ea", foam: "#ffffff", stroke: 1, sunGlint: 0.7, fog: "#c4e6ee", fogD: [320, 2200], warm: 0.12 },
    character: { shadow: "#1a2660", strength: 0.5, length: 1.0, color: "#e8eeff", ambient: "#aab8ea" }, painted: { top: "#1c2f86", hor: "#4a70d0", paint: 1, halo: 0 } },
};

export type PointLamp = { pos: [number, number, number]; color: string; strength: number; reach: number };
/** what the set exposes to the characters every frame */
export type CharacterLight = { key: { dir: [number, number, number]; color: string; strength: number }; lamps: PointLamp[]; shadow: string; shadowStrength: number; shadowLength: number;
  /** for applySiteLight: colour of the lit side and of the shaded side */ color: string; ambient: string };

/** soft radial gradient for halos (sun, lanterns): white in the centre, long tail */
export const haloTex = (() => { let t: THREE.CanvasTexture | null = null; return () => { if (t) return t; const c = document.createElement("canvas"); c.width = c.height = 256; const g = c.getContext("2d")!;
  const gr = g.createRadialGradient(128, 128, 0, 128, 128, 128); gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(0.1, "rgba(255,255,255,0.62)"); gr.addColorStop(0.3, "rgba(255,255,255,0.26)"); gr.addColorStop(0.6, "rgba(255,255,255,0.08)"); gr.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 256, 256); t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }; })();
const mixC = (a: string, b: string, k: number) => `#${new THREE.Color(a).lerp(new THREE.Color(b), k).getHexString()}`;
const mixN = (a: number, b: number, k: number) => a + (b - a) * k;

export type Lights = { light: Light; sky: SkyBlend | null; /** sun halo (follows scene.userData.camera) */ halo: THREE.Sprite; load: (url: (h: Hour) => string) => Promise<void>;
  blend: (a: Hour, b: Hour, k: number) => { sea: SeaColors; sun: THREE.Vector3; sunCol: THREE.Color; character: CharacterLight; expo: number } };

export const mountLights = (scene: THREE.Scene, gl: THREE.WebGLRenderer): Lights => {
  const P = palette("#efe2c4", "#1fb3bd", "#ffb050"), A0 = PRESETS.hall;
  const light = mountLight(scene, gl, P, { ...A0.light, map: 4096, skyCol: A0.skyCol, groundCol: A0.groundCol });
  scene.fog = new THREE.Fog(new THREE.Color(A0.fogColor), A0.fog[0], A0.fog[1]);
  let urlOf: (h: Hour) => string = () => "";
  const PP = palette("#efe2c4", "#1fb3bd", "#ffb050"); PP.skyTop = new THREE.Color(A0.painted.top); PP.horizon = new THREE.Color(A0.painted.hor);
  const paint = paintedSky(scene, PP, light.sunDir, { halo: A0.painted.halo }); paint.renderOrder = -9;
  const pm = paint.material as THREE.ShaderMaterial; pm.transparent = true;
  pm.fragmentShader = pm.fragmentShader.replace("gl_FragColor = vec4(c, 1.0); }", "gl_FragColor = vec4(c, uPaint); }")
    // three-step gradient (horizon → golden cream → light blue → top blue): a direct orange-blue mix came out pinkish grey
    .replace("vec3 c = mix(uH, uA, pow(h, 0.45));", "vec3 cr = mix(vec3(1.0, 0.95, 0.84), uH * 1.1, uNight), az = mix(vec3(0.50, 0.77, 0.99), mix(uH, uA, 0.5), uNight); vec3 c = h < 0.03 ? mix(uH, cr, h / 0.03) : (h < 0.13 ? mix(cr, az, smoothstep(0.03, 0.13, h)) : mix(az, uA, pow((h - 0.13) / 0.87, 0.75)));")
    // clean pink-gold clouds (not bluish grey)
    .replace("vec3(0.62, 0.68, 0.82)", "vec3(0.80, 0.87, 0.97)").replace("vec3(1.05, 1.02, 0.98)", "vec3(1.0, 1.0, 1.0)").replace("uniform float uK;", "uniform float uK; uniform float uPaint; uniform float uNight;")
    // at night: thin dark blue clouds (no pink-gold)
    .replace("c = mix(c, cloud, m * 0.9);", "c = mix(c, mix(cloud, uA * 2.2 + 0.02, uNight), m * 0.5 * uNight);")
    // a tighter, more orange sun halo (the wide one whitened half the sky against the light)
    .replace("vec3(1.0, 0.85, 0.6) * (0.45 * pow(s, 6.0) + 0.9 * pow(s, 48.0))", "vec3(1.0, 0.72, 0.42) * (0.2 * pow(s, 12.0) + 0.55 * pow(s, 120.0))"); pm.uniforms.uPaint = { value: 1 }; pm.uniforms.uNight = { value: 0 }; pm.needsUpdate = true;
  const envs: Partial<Record<Hour, { env: THREE.Texture; az: number }>> = {};
  // sun halo: an additive sprite with no tone mapping or fog
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: haloTex(), color: "#ffb060", blending: THREE.AdditiveBlending, depthWrite: false, fog: false, toneMapped: false, transparent: true }));
  halo.renderOrder = -8; halo.frustumCulled = false; scene.add(halo);
  const L: Lights = { light, sky: null, halo,
    load: async (url) => { urlOf = url; const hs = ["hall", "club", "dock", "door", "beach", "bed"] as Hour[], done = new Map<string, { env: THREE.Texture; az: number }>();
      L.sky = await skyBlend(scene, gl, [...new Set(hs.map(url))], { envCap: 3 });
      // each hour has its OWN environment light: one PMREM per sky, without the sun disc
      const { RGBELoader } = await import("three/examples/jsm/loaders/RGBELoader.js");
      for (const h of hs) { const had = done.get(url(h)); if (had) { envs[h] = had; continue; } const t = await new RGBELoader().setDataType(THREE.FloatType).loadAsync(url(h)); const img = t.image as unknown as { data: Float32Array; width: number; height: number };
        let best = -1, bi = 0; for (let i = 0; i < img.width * img.height; i++) { const l = img.data[i * 4] + img.data[i * 4 + 1] + img.data[i * 4 + 2]; if (l > best) { best = l; bi = i; } }
        const d2 = new Float32Array(img.data.length); for (let i = 0; i < d2.length; i++) d2[i] = Math.min(img.data[i], 3);
        const noSun = new THREE.DataTexture(d2, img.width, img.height, THREE.RGBAFormat, THREE.FloatType); noSun.mapping = THREE.EquirectangularReflectionMapping; noSun.flipY = t.flipY; noSun.minFilter = noSun.magFilter = THREE.LinearFilter; noSun.needsUpdate = true;
        const pm = new THREE.PMREMGenerator(gl); envs[h] = { env: pm.fromEquirectangular(noSun).texture, az: (((bi % img.width) + 0.5) / img.width - 0.5) * 2 * Math.PI }; done.set(url(h), envs[h]!); pm.dispose(); noSun.dispose(); t.dispose(); } },
    blend: (a, b, k) => {
      const A = PRESETS[a], B = PRESETS[b];
      const sun = new THREE.Vector3(...A.light.sun).normalize().lerp(new THREE.Vector3(...B.light.sun).normalize(), k).normalize();
      light.move(sun); light.sun.color.set(mixC(A.light.warm, B.light.warm, k)); light.sun.intensity = mixN(A.light.strength, B.light.strength, k);
      light.sky.color.set(mixC(A.skyCol, B.skyCol, k)); light.sky.groundColor.set(mixC(A.groundCol, B.groundCol, k)); light.sky.intensity = mixN(A.light.fill, B.light.fill, k);
      scene.environmentIntensity = mixN(A.env, B.env, k);
      const f = scene.fog as THREE.Fog; f.color.set(mixC(A.fogColor, B.fogColor, k)); f.near = mixN(A.fog[0], B.fog[0], k); f.far = mixN(A.fog[1], B.fog[1], k);
      if (L.sky) {
        L.sky.set({ url: urlOf(a), sunDir: new THREE.Vector3(...A.light.sun), bg: A.bg, tint: new THREE.Color(A.skyTint) },
          { url: urlOf(b), sunDir: new THREE.Vector3(...B.light.sun), bg: B.bg, tint: new THREE.Color(B.skyTint) }, k); }
      { const h = k < 0.5 ? a : b, E = envs[h]; if (E) { scene.environment = E.env; const Ps = PRESETS[h].light.sun; scene.environmentRotation.set(0, E.az - Math.atan2(Ps[2], Ps[0]), 0); } }
      { const cam = scene.userData.camera as THREE.Camera | undefined, hk = mixN(A.painted.halo, B.painted.halo, k), lo = 1 - Math.min(1, Math.max(0, (sun.y - 0.12) / 0.4));
        halo.visible = !!cam && hk > 0.05; if (cam) { halo.position.copy(cam.position).addScaledVector(sun, 700); halo.scale.setScalar(700 * 0.22); }
        (halo.material as THREE.SpriteMaterial).opacity = Math.min(1, 0.3 * hk * (0.5 + 0.5 * lo)); (halo.material as THREE.SpriteMaterial).color.set(mixC(A.light.warm, B.light.warm, k)); }
      PP.skyTop.set(mixC(A.painted.top, B.painted.top, k)); PP.horizon.set(mixC(A.painted.hor, B.painted.hor, k)); pm.uniforms.uK.value = mixN(A.painted.halo, B.painted.halo, k);
      pm.uniforms.uPaint.value = mixN(A.painted.paint, B.painted.paint, k); pm.uniforms.uNight.value = mixN(a === "door" || a === "bed" ? 1 : 0, b === "door" || b === "bed" ? 1 : 0, k); paint.visible = pm.uniforms.uPaint.value > 0.01;
      const ma = A.sea, mb = B.sea;
      const sea: SeaColors = { near: mixC(ma.near, mb.near, k), far: mixC(ma.far, mb.far, k), crest: mixC(ma.crest, mb.crest, k), sky: mixC(ma.sky, mb.sky, k), horizon: mixC(ma.horizon, mb.horizon, k),
        foam: mixC(ma.foam, mb.foam, k), stroke: mixN(ma.stroke, mb.stroke, k), sunGlint: mixN(ma.sunGlint, mb.sunGlint, k), fog: mixC(ma.fog, mb.fog, k), fogD: [mixN(ma.fogD[0], mb.fogD[0], k), mixN(ma.fogD[1], mb.fogD[1], k)], warm: mixN(ma.warm ?? 0, mb.warm ?? 0, k) };
      const sunCol = light.sun.color.clone();
      const character: CharacterLight = { key: { dir: [sun.x, sun.y, sun.z], color: `#${sunCol.getHexString()}`, strength: light.sun.intensity }, lamps: [],
        shadow: mixC(A.character.shadow, B.character.shadow, k), shadowStrength: mixN(A.character.strength, B.character.strength, k), shadowLength: mixN(A.character.length, B.character.length, k), color: mixC(A.character.color, B.character.color, k), ambient: mixC(A.character.ambient, B.character.ambient, k) };
      return { sea, sun, sunCol, character, expo: mixN(A.expo, B.expo, k) };
    } };
  return L;
};
/** the urls of the three skies (staticFile) for L.load, so the dome knows which is which */
export const skyUrls = (sf: (p: string) => string) => (h: Hour) => sf(PRESETS[h].hdr);

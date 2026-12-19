// La torre del barro · SKY AND LIGHT (from carpintero_florencia/cielo.ts; mountSky also returns its environment so day and night skies can be swapped) (from torre_de_lluvia/cielo.ts): a photographed partly cloudy sky (Poly Haven CC0 HDRI) on a dome that can
// close into a slate storm, the sun with crisp shadows, a sky fill, haze. One state per stretch of the story, blended.
import * as THREE from "three";

export type Weather = { storm: number; night: number; wet: number; flash: number; clear: number };

export const mountSky = async (scene: THREE.Scene, gl: THREE.WebGLRenderer, url: string) => {
  const { RGBELoader } = await import("three/examples/jsm/loaders/RGBELoader.js");
  const tex = await new RGBELoader().setDataType(THREE.FloatType).loadAsync(url);
  const img = tex.image as unknown as { data: Float32Array; width: number; height: number };
  // environment light without the sun disc (it would light everything without shadow)
  const d2 = new Float32Array(img.data.length); for (let i = 0; i < d2.length; i++) d2[i] = Math.min(img.data[i], 2.5);
  const noSun = new THREE.DataTexture(d2, img.width, img.height, THREE.RGBAFormat, THREE.FloatType); noSun.mapping = THREE.EquirectangularReflectionMapping; noSun.colorSpace = THREE.LinearSRGBColorSpace; noSun.flipY = tex.flipY; noSun.minFilter = noSun.magFilter = THREE.LinearFilter; noSun.needsUpdate = true;
  const pm = new THREE.PMREMGenerator(gl); const env = pm.fromEquirectangular(noSun).texture; scene.environment = env; pm.dispose(); noSun.dispose();
  tex.wrapS = THREE.RepeatWrapping; tex.minFilter = tex.magFilter = THREE.LinearFilter; tex.generateMipmaps = false; tex.needsUpdate = true;
  const U = { tSky: { value: tex }, uRot: { value: 2.2 }, uStorm: { value: 0 }, uNight: { value: 0 }, uFlash: { value: 0 }, uTime: { value: 0 }, uSun: { value: new THREE.Vector3(0, 1, 0) }, uExpo: { value: 0.62 }, uTint: { value: new THREE.Color("#e4ecff") }, uTintTop: { value: new THREE.Color("#e4ecff") }, uGrad: { value: 0 } };
  const m = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: U,
    vertexShader: "varying vec3 vD; void main(){ vD = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); gl_Position.z = gl_Position.w; }",
    fragmentShader: `uniform sampler2D tSky; uniform float uRot, uStorm, uNight, uFlash, uTime, uExpo; uniform vec3 uSun, uTint, uTintTop; uniform float uGrad; varying vec3 vD;
      float h2(vec2 p){ p = 50.0 * fract(p * 0.3183099 + vec2(0.71, 0.113)); return fract(p.x * p.y * (p.x + p.y)); } // no sin(): it went blocky in low precision
      float n2(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f); return mix(mix(h2(i), h2(i+vec2(1,0)), f.x), mix(h2(i+vec2(0,1)), h2(i+vec2(1,1)), f.x), f.y); }
      float fbm(vec2 p){ float a = 0.0, w = 0.5; for (int i = 0; i < 5; i++){ a += w * n2(p); p *= 2.03; w *= 0.5; } return a; }
      void main(){
        vec3 d = normalize(vD);
        vec2 uv = vec2((atan(d.z, d.x) + uRot) * 0.15915494 + 0.5, asin(clamp(d.y, -1.0, 1.0)) * 0.31830989 + 0.5);
        vec3 c = texture2D(tSky, uv).rgb * uExpo;
        c = c / (1.0 + c * 0.35);
        c *= mix(uTint, uTintTop, uGrad * smoothstep(0.03, 0.5, d.y)); // a sunset: warm low down, blue towards the zenith
        float h = max(d.y, 0.0);
        // the storm: low slate clouds rolling, darker underneath, bright edges near the horizon
        vec2 q = d.xz / (h + 0.18) * 1.4 + vec2(uTime * 0.05, uTime * 0.02);
        float cl = fbm(q), cl2 = fbm(q * 2.3 + 4.0);
        vec3 slate = mix(vec3(0.20, 0.25, 0.33), vec3(0.44, 0.50, 0.58), smoothstep(0.35, 0.8, cl2)) * (0.8 + 0.4 * cl);
        slate = mix(slate, vec3(0.58, 0.62, 0.66), (1.0 - smoothstep(0.0, 0.22, h)) * 0.6);
        c = mix(c, slate, uStorm * smoothstep(-0.05, 0.08, d.y + 0.05));
        c = mix(c, c * vec3(0.32, 0.4, 0.62), uNight);
        c += vec3(0.75, 0.82, 1.0) * uFlash * (0.4 + 0.6 * cl);
        gl_FragColor = vec4(c, 1.0);
        #include <colorspace_fragment>
      }` });
  const dome = new THREE.Mesh(new THREE.SphereGeometry(1500, 48, 24), m); dome.renderOrder = -10; dome.frustumCulled = false; scene.add(dome);
  return { dome, U, env };
};

export const mountLights = (scene: THREE.Scene) => {
  const sun = new THREE.DirectionalLight("#ffe3b8", 3.4);
  sun.castShadow = true; sun.shadow.mapSize.set(4096, 4096); sun.shadow.bias = -0.0003; sun.shadow.normalBias = 0.03;
  const fill = new THREE.HemisphereLight("#bcd6ff", "#b08c62", 1.25);
  scene.add(sun, sun.target, fill);
  const fog = new THREE.FogExp2("#c9d3dc", 0.0019); scene.fog = fog;
  const sunDir = new THREE.Vector3(0.36, 0.46, 0.81).normalize(); // towards the sun: low winter sun from the south, a little east (side light on the hook and the wide views)
  /** fit the shadow box round what the camera sees */
  const fit = (focus: THREE.Vector3, r: number) => {
    sun.target.position.copy(focus); sun.position.copy(focus).addScaledVector(sunDir, 200);
    const c = sun.shadow.camera; c.left = -r; c.right = r; c.top = r; c.bottom = -r; c.near = 20; c.far = 420; c.updateProjectionMatrix(); sun.target.updateMatrixWorld(); };
  const set = (w: Weather) => {
    const s = w.storm, n = w.night;
    sun.intensity = (3.4 * (1 - 0.66 * s) * (1 - 0.7 * n)) + 1.6 * w.clear;
    sun.color.set("#ffe3b8").lerp(new THREE.Color("#b8c8e0"), s).lerp(new THREE.Color("#ffd29a"), w.clear);
    fill.intensity = 1.25 + 1.2 * s + 2.2 * w.flash;
    fill.color.set("#bcd6ff").lerp(new THREE.Color("#9fb3cf"), s);
    fill.groundColor.set("#a3815a").lerp(new THREE.Color("#4c5260"), s);
    fog.color.set("#d6dbe0").lerp(new THREE.Color("#7d8a99"), s).lerp(new THREE.Color("#3c4a60"), n);
    fog.density = 0.0019 + 0.008 * s;
    scene.environmentIntensity = 0.8 * (1 + 0.15 * s);
  };
  /** the sun's heading (rad, 0 = towards +z) at the same height: the time-lapse sweeps it across the sky */
  const EL = Math.asin(0.46 / Math.hypot(0.36, 0.46, 0.81));
  const aim = (az: number, el = EL) => sunDir.set(Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el));
  return { sun, fill, fog, sunDir, fit, set, aim };
};

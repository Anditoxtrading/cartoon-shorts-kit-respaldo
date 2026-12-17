// Cometa de fuego · THE FILM: the approved world of fija.ts built once; each frame: camera, light, actors (standing on their real floor,
// with their shadows — RULES R1), props (kite, reel, line, poles, jar and oil, straw, horse, censer, banner wrap) and effects
// (the falling star and its impact, the far glow, the star the kite becomes, the snow off the pines, the falling tent).
import * as THREE from "three";
import { setTextureFolder, texturesReady, projectUV } from "../../kit/real_materials";
import { buildCharacter, disposeCharacter } from "../../kit/character/build";
import { type V3 } from "../../kit/character/skeleton";
import { mountSky, mountLights } from "./cielo";
import { land, wolseong, tower, crater, village, myeonghwal, M, flatMat } from "./mundo";
import { kite, reel, line, horse, stars, jar } from "./utileria";
import { fire, smoke } from "./fuego";
import { headwear } from "./sombreros";
import { cast, tentAt, CENSER, type Pole } from "./actuacion";
import { view } from "./camara";
import { mode, filmF, shotAt, type Mode } from "./pistas";
import { grounded, SHADOW } from "./sombra";
import { GENERAL_SPOT, CRATER, THUMB, floorY, groundY } from "./layout";

setTextureFolder("cometa_de_fuego/tex");

/** the reach of the sun's shadow box per shot */
const REACH: Record<string, number> = { A: 16, B: 10, C: 24, D: 16, E: 14, F: 26, G: 8, H: 6, I: 12, J: 12, K: 12, L: 14, M: 16, N: 18, O: 16, P: 18, Q: 22, R: 12, S: 14, T: 16 };
const SITE: Record<Mode, { color: string; ambient: string }> = { night: { color: "#ffc890", ambient: "#a8b8e8" }, afternoon: { color: "#ffd8b0", ambient: "#d0d8f0" }, dawn: { color: "#ffd8c0", ambient: "#d8dcf4" } };
const canvasTex = (w: number, h: number, draw: (c: CanvasRenderingContext2D) => void) => { const cv = document.createElement("canvas"); cv.width = w; cv.height = h; draw(cv.getContext("2d")!);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t; };
const glowT = canvasTex(256, 256, (c) => { const g = c.createRadialGradient(128, 128, 4, 128, 128, 128); g.addColorStop(0, "rgba(255,250,230,1)"); g.addColorStop(0.25, "rgba(255,210,140,.7)"); g.addColorStop(1, "rgba(255,150,60,0)"); c.fillStyle = g; c.fillRect(0, 0, 256, 256); });
const starT = canvasTex(256, 256, (c) => { const g = c.createRadialGradient(128, 128, 6, 128, 128, 128); g.addColorStop(0, "rgba(255,250,220,.9)"); g.addColorStop(0.4, "rgba(255,220,150,.35)"); g.addColorStop(1, "rgba(255,200,120,0)");
  c.fillStyle = g; c.fillRect(0, 0, 256, 256); c.beginPath(); for (let i = 0; i < 10; i++) { const r = i % 2 ? 26 : 70, a = -Math.PI / 2 + (i * Math.PI) / 5; c.lineTo(128 + r * Math.cos(a), 128 + r * Math.sin(a)); } c.closePath();
  c.fillStyle = "#fff6d0"; c.shadowColor = "#ffc860"; c.shadowBlur = 24; c.fill(); });
/** the far star over the fortress: drawn opaque (normal blending), a gold five-point star with a thin rim and a faint halo, so it never reads as the moon */
const farT = canvasTex(256, 256, (c) => { const g = c.createRadialGradient(128, 128, 20, 128, 128, 128); g.addColorStop(0, "rgba(255,236,170,.35)"); g.addColorStop(1, "rgba(255,220,150,0)");
  c.fillStyle = g; c.fillRect(0, 0, 256, 256); c.beginPath(); for (let i = 0; i < 10; i++) { const r = i % 2 ? 30 : 78, a = -Math.PI / 2 + (i * Math.PI) / 5; c.lineTo(128 + r * Math.cos(a), 128 + r * Math.sin(a)); } c.closePath();
  c.fillStyle = "#ffe27a"; c.fill(); c.lineWidth = 5; c.strokeStyle = "#d08a1c"; c.stroke(); });
const flagT = canvasTex(256, 192, (c) => { c.fillStyle = "#c8282a"; c.fillRect(0, 0, 256, 192); c.strokeStyle = "#f2c230"; c.lineWidth = 14; c.strokeRect(7, 7, 242, 178); c.fillStyle = "#f2c230"; c.beginPath(); c.arc(128, 96, 34, 0, 7); c.fill(); });
const rebelT = canvasTex(128, 256, (c) => { c.fillStyle = "#16141a"; c.fillRect(0, 0, 128, 256); c.fillStyle = "#b8282a"; c.beginPath(); c.arc(64, 100, 36, 0, 7); c.fill(); c.strokeStyle = "#e8c060"; c.lineWidth = 6; c.strokeRect(4, 4, 120, 248); });
const sprite = (map: THREE.Texture, color = "#ffffff", fog = false) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map, color, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog, toneMapped: false })); s.visible = false; return s; };

export async function film(scene: THREE.Scene, gl: THREE.WebGLRenderer, cam: THREE.PerspectiveCamera) {
  gl.toneMapping = THREE.NeutralToneMapping; gl.shadowMap.type = THREE.PCFSoftShadowMap;
  const skyN = await mountSky(scene, gl, "/sky/rogland_moonlit_night_2k.hdr");
  const skyA = await mountSky(scene, gl, "/sky/kloofendal_48d_partly_cloudy_puresky_2k.hdr");
  const skyD = await mountSky(scene, gl, "/sky/spruit_sunrise_2k.hdr");
  const L = mountLights(scene);
  const ground = land(), wol = wolseong(), fort = myeonghwal(), vil = village(), cr = crater();
  scene.add(ground.root, wol.root, tower(), fort.root, vil.g, cr.g);
  const sky = stars(); scene.add(sky.pts); (sky.pts.material as THREE.ShaderMaterial).uniforms.uScale.value = gl.domElement.width / 1080;
  const K = kite(); scene.add(K.g); const R = reel(); R.scale.setScalar(0.8); scene.add(R); const ln = line(); scene.add(ln.mesh);
  const H = horse(); scene.add(H.g); const hMats: THREE.Material[] = []; H.g.traverse((o) => { const m = (o as THREE.Mesh).material as THREE.Material | undefined; if (m) { m.transparent = true; hMats.push(m); } });
  const rein = line(); (rein.mesh.material as THREE.MeshStandardMaterial).color.set("#8a2a24"); (rein.mesh.material as THREE.MeshStandardMaterial).emissive.set("#000000"); scene.add(rein.mesh);
  const kiteLight = new THREE.PointLight("#ff9a48", 0, 26, 1.4); scene.add(kiteLight);
  const lamps = Array.from({ length: 5 }, () => { const l = new THREE.PointLight("#ffa154", 0, 16, 1.5); l.castShadow = true; l.shadow.mapSize.set(512, 512); l.shadow.bias = -0.003; scene.add(l); return l; });
  // the bronze brazier in the foreground of the yard (as in the hook still)
  const braz = new THREE.Group(); { const bz = new THREE.MeshStandardMaterial({ color: "#6a4a2a", roughness: 0.45, metalness: 0.7 });
    const bowl = new THREE.Mesh(new THREE.SphereGeometry(0.42, 18, 10, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), bz); bowl.position.y = 1.02; braz.add(bowl);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.04, 6, 24), bz); rim.rotation.x = Math.PI / 2; rim.position.y = 1.02; braz.add(rim);
    for (let k = 0; k < 3; k++) { const a = k * 2.094, lg = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.04, 1.05, 6), bz); lg.position.set(Math.cos(a) * 0.3, 0.5, Math.sin(a) * 0.3); lg.rotation.set(Math.sin(a) * 0.25, 0, -Math.cos(a) * 0.25); braz.add(lg); }
    const coals = new THREE.Mesh(new THREE.CircleGeometry(0.38, 16), new THREE.MeshBasicMaterial({ color: "#ff7a30" })); coals.rotation.x = -Math.PI / 2; coals.position.y = 1.0; braz.add(coals); }
  const brazFire = fire(1.3, 0.8, { tongues: 5, glow: 0.8, smoke: true, smokeH: 6 }); brazFire.g.position.y = 1.0; braz.add(brazFire.g); scene.add(braz);
  const brazAt = (() => { const cx = 0.9 - GENERAL_SPOT.x, cz = -0.6 - GENERAL_SPOT.z, l = Math.hypot(cx, cz), x = cx / l, z = cz / l;
    return [GENERAL_SPOT.x + z * -1.75 + x * 1.1, GENERAL_SPOT.z - x * -1.75 + z * 1.1]; })();
  braz.position.set(brazAt[0], floorY(brazAt[0], brazAt[1]), brazAt[1]);
  const brazLight = new THREE.PointLight("#ff9a50", 0, 8, 1.8); brazLight.position.set(brazAt[0], 1.8, brazAt[1]); scene.add(brazLight);

  // ---- row D: the falling star, its trail, the flash and the snow thrown up ----
  const meteor = new THREE.Mesh(new THREE.SphereGeometry(1.6, 16, 12), new THREE.MeshBasicMaterial({ color: "#fff4d0", fog: false, toneMapped: false })); meteor.visible = false; scene.add(meteor);
  const mGlow = sprite(glowT); scene.add(mGlow);
  const trail = Array.from({ length: 14 }, () => { const s = sprite(glowT, "#ffb060"); scene.add(s); return s; });
  const mLight = new THREE.PointLight("#ffd890", 0, 260, 1.0); scene.add(mLight);
  const flash = sprite(glowT, "#fff0d0"); scene.add(flash);
  const burstG = new THREE.BufferGeometry(); burstG.setAttribute("position", new THREE.BufferAttribute(new Float32Array(180 * 3), 3));
  const burst = new THREE.Points(burstG, new THREE.PointsMaterial({ color: "#f4f6ff", size: 0.22, transparent: true, depthWrite: false })); burst.frustumCulled = false; burst.visible = false; scene.add(burst);
  const crLight = new THREE.PointLight("#ff8a3a", 0, 18, 1.4); crLight.position.set(CRATER.x, groundY(CRATER.x, CRATER.z) + 1.2, CRATER.z); scene.add(crLight);
  // ---- the far glow of the fallen star (rows E, F, R) and the star the kite becomes (rows L, R) ----
  const farGlow = sprite(glowT, "#ff9a50"); scene.add(farGlow);
  const kStar = sprite(starT); scene.add(kStar); const farStar = new THREE.Sprite(new THREE.SpriteMaterial({ map: farT, transparent: true, depthWrite: false, fog: false, toneMapped: false })); farStar.visible = false; scene.add(farStar);
  // ---- row F: snow shaken off the pines, and the tent by the gate ----
  const snowG = new THREE.BufferGeometry(); snowG.setAttribute("position", new THREE.BufferAttribute(new Float32Array(400 * 3), 3));
  const snowP = new THREE.Points(snowG, new THREE.PointsMaterial({ color: "#f4f6ff", size: 0.05, transparent: true, depthWrite: false })); snowP.frustumCulled = false; snowP.visible = false; scene.add(snowP);
  const tent = new THREE.Group(); { const tp = tentAt(); tent.position.set(...tp); const a = Math.atan2(tp[0] - 905, tp[2] - 10); tent.rotation.y = a; tent.position.y -= 0.7; const Lt = 4.0, W = 3.2, Ht = 2.4, F = M.felt();
    for (const s of [-1, 1]) { const p = new THREE.Mesh(new THREE.PlaneGeometry(Lt, Math.hypot(W / 2, Ht)), F); p.position.set(0, Ht / 2, (s * W) / 4); p.rotation.x = s * (Math.PI / 2 - Math.atan2(Ht, W / 2)); (p.material as THREE.MeshStandardMaterial).side = THREE.DoubleSide; p.castShadow = p.receiveShadow = true; tent.add(p); }
    const tri = new THREE.Shape(); tri.moveTo(-W / 2, 0); tri.lineTo(W / 2, 0); tri.lineTo(0, Ht); tri.lineTo(-W / 2, 0);
    const back = new THREE.Mesh(new THREE.ShapeGeometry(tri), F); back.rotation.y = Math.PI / 2; back.position.x = -Lt / 2; tent.add(back);
    const ridge = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, Lt + 0.4, 6), M.wood()); ridge.rotation.z = Math.PI / 2; ridge.position.y = Ht; tent.add(ridge);
    const cap = new THREE.Mesh(new THREE.BoxGeometry(Lt - 0.4, 0.1, 0.5), M.snowF()); cap.position.y = Ht + 0.04; tent.add(cap); }
  scene.add(tent);
  // ---- row K: the straw dummy lying in the yard, the bundle of straw, the oil jar and its stream ----
  const strawM = new THREE.MeshStandardMaterial({ color: "#d8b86a", roughness: 1 }), ropeM = flatMat("#7a5a30", 1);
  const lying = new THREE.Group(); { const b = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.3, 0.9, 10), strawM); b.rotation.z = Math.PI / 2; b.position.y = 0.26; lying.add(b);
    const hd = new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 8), strawM); hd.position.set(-0.65, 0.24, 0); lying.add(hd);
    const ar = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 1.2, 6), strawM); ar.rotation.x = Math.PI / 2; ar.position.set(-0.25, 0.14, 0); lying.add(ar);
    for (const s of [-1, 1]) { const lg = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.06, 0.7, 6), strawM); lg.rotation.z = Math.PI / 2; lg.position.set(0.78, 0.1, s * 0.12); lying.add(lg); }
    for (const x of [-0.1, 0.3]) { const r = new THREE.Mesh(new THREE.TorusGeometry(0.27, 0.025, 4, 16), ropeM); r.rotation.y = Math.PI / 2; r.position.set(x, 0.26, 0); lying.add(r); }
    lying.position.set(2.4, floorY(2.4, -9.2), -9.2); lying.rotation.y = 0.25; lying.traverse((o) => { o.castShadow = true; }); }
  scene.add(lying);
  const bundle = new THREE.Group(); { const b = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.2, 0.85, 10), strawM); bundle.add(b);
    for (const y of [-0.2, 0.2]) { const r = new THREE.Mesh(new THREE.TorusGeometry(0.19, 0.02, 4, 16), ropeM); r.rotation.x = Math.PI / 2; r.position.y = y; bundle.add(r); } bundle.traverse((o) => { o.castShadow = true; }); }
  scene.add(bundle);
  const J = jar(); J.scale.setScalar(0.5); const Jg = new THREE.Group(); Jg.add(J); scene.add(Jg);
  const oilM = new THREE.MeshStandardMaterial({ color: "#c89a3a", roughness: 0.15, metalness: 0.1, transparent: true, opacity: 0.85, emissive: "#3a2408" }), oil = new THREE.Mesh(new THREE.BufferGeometry(), oilM); oil.frustumCulled = false; scene.add(oil);
  // ---- row O: the censer by the horse and its incense ----
  const censer = new THREE.Group(); { const bz = flatMat("#7a5a2a", 0.45, 0.7); const b = new THREE.Mesh(new THREE.SphereGeometry(0.22, 14, 8, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), bz); b.position.y = 0.55; censer.add(b);
    for (let k = 0; k < 3; k++) { const a = k * 2.094, lg = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.025, 0.58, 6), bz); lg.position.set(Math.cos(a) * 0.14, 0.27, Math.sin(a) * 0.14); censer.add(lg); }
    const ember = new THREE.Mesh(new THREE.CircleGeometry(0.19, 12), new THREE.MeshBasicMaterial({ color: "#ff8a40" })); ember.rotation.x = -Math.PI / 2; ember.position.y = 0.54; censer.add(ember);
    censer.position.set(CENSER[0], floorY(CENSER[0], CENSER[1]), CENSER[1]); censer.traverse((o) => { o.castShadow = true; }); }
  scene.add(censer);
  const incense = smoke(5, 1.4, "#e4e0ea", 14); incense.g.position.set(CENSER[0], floorY(CENSER[0], CENSER[1]) + 0.6, CENSER[1]); scene.add(incense.g);
  const veilT = canvasTex(256, 256, (c) => { const g = c.createRadialGradient(128, 128, 10, 128, 128, 128); g.addColorStop(0, "rgba(255,255,255,.95)"); g.addColorStop(0.6, "rgba(255,255,255,.6)"); g.addColorStop(1, "rgba(255,255,255,0)"); c.fillStyle = g; c.fillRect(0, 0, 256, 256); });
  const veil = Array.from({ length: 7 }, () => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: veilT, color: "#ece6ee", transparent: true, depthWrite: false })); s.renderOrder = 6; s.visible = false; scene.add(s); return s; });
  // ---- row Q: the chief's own banner wrapped round him ----
  const wrapT = rebelT.clone(); wrapT.wrapS = THREE.RepeatWrapping; wrapT.repeat.set(2, 1); wrapT.needsUpdate = true;
  const wrapC = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 1, 24, 1, true), new THREE.MeshStandardMaterial({ map: wrapT, side: THREE.DoubleSide, roughness: 0.9 })); wrapC.castShadow = true; wrapC.visible = false; scene.add(wrapC);

  // ---- poles: spears, torches, flags, banners, pennants, the sword; made once per key ----
  const woodM = flatMat("#6a4a2e", 0.8), steelM = flatMat("#c8ccd4", 0.3, 0.8), bronzeM = flatMat("#c8963a", 0.35, 0.85);
  const flagM = new THREE.MeshStandardMaterial({ map: flagT, side: THREE.DoubleSide, roughness: 0.85 }), rebM = new THREE.MeshStandardMaterial({ map: rebelT, side: THREE.DoubleSide, roughness: 0.85 });
  const penM = flatMat("#d02a24", 0.85); penM.side = THREE.DoubleSide;
  const unitShaft = new THREE.CylinderGeometry(1, 1, 1, 7).translate(0, 0.5, 0), unitBlade = new THREE.BoxGeometry(1, 1, 1).translate(0, 0.5, 0);
  type PoleObj = { g: THREE.Group; shaft: THREE.Mesh; head?: THREE.Object3D; cloth?: THREE.Mesh; fx?: ReturnType<typeof fire> };
  const poles = new Map<string, PoleObj>();
  const makePole = (p: Pole): PoleObj => { const old = poles.get(p.key); if (old) return old;
    const g = new THREE.Group(), sword = p.kind === "sword", shaft = new THREE.Mesh(sword ? unitBlade : unitShaft, sword ? bronzeM : woodM); shaft.castShadow = true; g.add(shaft);
    const o: PoleObj = { g, shaft };
    if (p.kind === "spear") { const h = new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.3, 6), steelM); h.castShadow = true; g.add(h); o.head = h; }
    if (p.kind === "sword") { const h = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.035, 0.05), bronzeM); g.add(h); o.head = h; }
    if (p.kind === "torch") { const fx = fire(0.5, 0.26, { tongues: 3, glow: 0.6 }); g.add(fx.g); o.fx = fx; const tw = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.04, 0.16, 8), flatMat("#2a2018", 1)); g.add(tw); o.head = tw; }
    if (p.kind === "flag" || p.kind === "rebel" || p.kind === "pennant") {
      const geo = p.kind === "pennant" ? new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(0, 0, 0), new THREE.Vector3(0, -0.36, 0), new THREE.Vector3(0.7, -0.18, 0)])
        : new THREE.PlaneGeometry(p.kind === "flag" ? 1.1 : 0.85, p.kind === "flag" ? 0.8 : 1.5).translate(p.kind === "flag" ? 0.55 : 0.43, p.kind === "flag" ? -0.4 : -0.75, 0);
      if (p.kind === "pennant") geo.computeVertexNormals();
      const c = new THREE.Mesh(geo, p.kind === "flag" ? flagM : p.kind === "rebel" ? rebM : penM); c.castShadow = true; g.add(c); o.cloth = c; }
    scene.add(g); poles.set(p.key, o); return o; };
  const up = new THREE.Vector3(0, 1, 0);
  const placePole = (p: Pole, f: number) => { const o = makePole(p), a = new THREE.Vector3(...p.a), b = new THREE.Vector3(...p.b), d = b.clone().sub(a), l = d.length(); d.normalize();
    o.g.visible = true; const q = new THREE.Quaternion().setFromUnitVectors(up, d), sword = p.kind === "sword";
    const r = sword ? 0.07 : p.kind === "torch" ? 0.035 : 0.028;
    o.shaft.position.copy(a); o.shaft.quaternion.copy(q); o.shaft.scale.set(r, l, sword ? 0.012 : r);
    if (o.head) { o.head.quaternion.copy(q); o.head.position.copy(sword ? a.clone().addScaledVector(d, 0.14) : b); }
    if (o.fx) { o.fx.g.position.copy(b).add(new THREE.Vector3(0, 0.02, 0)); o.fx.tick(f + p.key.length * 7); o.fx.power(1); }
    if (o.cloth) { const flat = Math.abs(d.y) < 0.3, toCam = new THREE.Vector3(cam.position.x - b.x, 0, cam.position.z - b.z).normalize();
      if (flat) { o.cloth.position.copy(a.clone().lerp(b, 0.5)).setY(Math.min(a.y, b.y) + 0.03); o.cloth.rotation.set(-Math.PI / 2, 0, Math.atan2(d.z, d.x)); }
      else { o.cloth.position.copy(b); o.cloth.rotation.set(0, Math.atan2(toCam.x, toCam.z) + 0.25 * Math.sin(f * 0.15 + p.key.length), 0.06 * Math.sin(f * 0.3 + p.key.length)); } } };

  projectUV(scene);
  await texturesReady();

  const mood = (m: Mode, f: number, flashK: number) => {
    const night = m === "night";
    L.set({ storm: 0, night: night ? 1 : 0, wet: 0, flash: 0, clear: m === "afternoon" ? 0.45 : 0.2 });
    if (night) { gl.toneMappingExposure = 1.7; L.aim(-2.4, 0.7); L.sun.color.set("#a8c0ff"); L.sun.intensity = 1.5; L.fill.color.set("#7c98e0"); L.fill.groundColor.set("#5a6a90"); L.fill.intensity = 2.0; scene.environmentIntensity = 0.3; L.fog.color.set("#1e2a48"); L.fog.density = 0.0024; }
    else if (m === "afternoon") { gl.toneMappingExposure = 1.15; L.aim(-0.7, 0.24); L.sun.color.set("#ffc890"); L.sun.intensity = 4.0; L.fill.color.set("#b4c8f0"); L.fill.groundColor.set("#c8c4c8"); L.fill.intensity = 1.4; scene.environmentIntensity = 0.7; L.fog.color.set("#e8d8c8"); L.fog.density = 0.0011; }
    else { gl.toneMappingExposure = 1.25; L.aim(1.75, 0.13); L.sun.color.set("#ffb07a"); L.sun.intensity = 3.6; L.fill.color.set("#b8c8f0"); L.fill.groundColor.set("#c0c0d0"); L.fill.intensity = 1.5; scene.environmentIntensity = 0.65; L.fog.color.set("#f0d0c4"); L.fog.density = 0.0016; }
    L.fill.intensity += 5 * flashK;
    skyN.dome.visible = night; skyA.dome.visible = m === "afternoon"; skyD.dome.visible = m === "dawn";
    scene.environment = night ? skyN.env : m === "afternoon" ? skyA.env : skyD.env;
    skyN.U.uExpo.value = 1.1; skyN.U.uRot.value = 4.3; skyN.U.uTint.value.set("#c8d4ff"); skyA.U.uTint.value.set("#ffe8d0"); skyD.U.uTint.value.set("#ffd6c4"); skyD.U.uRot.value = 2.2; for (const s of [skyN, skyA, skyD]) s.U.uNight.value = 0;
    sky.pts.visible = night; ground.mountains.color.set(night ? "#5a6a98" : m === "afternoon" ? "#ffeedd" : "#fde6dc");
    for (const x of [...wol.fires, ...fort.fires]) { x.power(night ? 1 : m === "afternoon" ? 0.55 : 0.35); x.tick(f); }
    wol.windows.emissiveIntensity = night ? 1.1 : 0; for (const w of vil.windows) w.emissiveIntensity = night ? 1.2 : 0;
    for (const b of fort.banners) b.tick(f); for (const s of vil.smokes) s.tick(f + 40); cr.smoke.tick(f + 40);
  };

  let actors: THREE.Object3D[] = [];
  return (fIn: number) => {
    const thumb = fIn === THUMB, f = thumb ? 60 : filmF(fIn), v = view(fIn), shot = thumb ? "A" : shotAt(f), m = mode(f);
    cam.position.set(v[0], v[1], v[2]); cam.fov = v[6]; cam.near = 0.05; cam.far = 3000; cam.updateProjectionMatrix(); cam.lookAt(v[3], v[4], v[5]);
    if (v[7]) cam.rotateZ((v[7] * Math.PI) / 180); cam.updateMatrixWorld();
    for (const s of [skyN, skyA, skyD]) s.dome.position.copy(cam.position); sky.tick(fIn, cam);
    const C = cast(fIn), st = C.st, night = m === "night";
    const flashK = st.impact >= 0 ? Math.max(0, 1 - st.impact / 14) : 0;
    mood(m, f, flashK);
    const fwd = new THREE.Vector3(); cam.getWorldDirection(fwd); const r = REACH[shot] ?? 12;
    const focus = cam.position.clone().addScaledVector(new THREE.Vector3(fwd.x, 0, fwd.z).normalize(), Math.min(r * 0.6, 24)); focus.y = groundY(focus.x, focus.z);
    L.fit(focus, r);

    // ---- the kite, its line and the reel ----
    const ks = st.kite; K.g.visible = ks.show; kiteLight.intensity = 0; kStar.visible = false;
    if (ks.show) { K.g.position.set(...ks.pos); K.g.rotation.set(ks.upright ? 0.42 : 0, ks.yaw, 0, "YXZ"); K.dummy.visible = ks.dummy && ks.star < 0.55; K.tick(fIn, ks.dummy ? ks.burn : 0); K.g.updateMatrixWorld(true);
      const dp = K.dummy.getWorldPosition(new THREE.Vector3());
      if (ks.dummy && ks.burn > 0) { kiteLight.position.copy(dp); kiteLight.intensity = ks.burn * (dp.y > 8 ? 240 : 30 + 210 * Math.max(0, (dp.y - 2) / 6)); }
      if (ks.star > 0.001) { kStar.visible = true; kStar.position.copy(dp); kStar.scale.setScalar(dp.distanceTo(cam.position) * (0.05 + 0.11 * ks.star + 0.05 * ks.wink)); kStar.material.opacity = Math.min(1, ks.star * 1.2); kStar.material.rotation = 0.3 * ks.wink; } }
    R.visible = st.reel.show; ln.mesh.visible = st.line && ks.show;
    if (st.reel.show) { R.position.set(...st.reel.pos); R.quaternion.setFromUnitVectors(new THREE.Vector3(1, 0, 0), new THREE.Vector3(...st.reel.axis)); R.rotateX(st.reel.spin); R.updateMatrixWorld(true);
      if (ln.mesh.visible) ln.set(new THREE.Vector3(...st.reel.pos), K.g.localToWorld(K.anchor.clone()), 0.04); }
    // ---- the yard brazier ----
    const yard = Math.hypot(cam.position.x, cam.position.z) < 40 && night;
    braz.visible = yard; brazLight.intensity = yard ? 5 : 0; if (yard) { brazFire.tick(fIn); brazFire.power(1); }
    // ---- the falling star and its impact ----
    meteor.visible = mGlow.visible = st.meteor.show; trail.forEach((t) => (t.visible = false)); mLight.intensity = 0;
    if (st.meteor.show) { const p = new THREE.Vector3(...st.meteor.pos), q = new THREE.Vector3(...st.meteor.prev), dist = p.distanceTo(cam.position);
      meteor.position.copy(p); meteor.scale.setScalar(Math.max(1, dist / 90)); mGlow.position.copy(p); mGlow.scale.setScalar(Math.max(14, dist / 6)); mGlow.material.opacity = 1;
      trail.forEach((t, i) => { const k = (i + 1) / trail.length; t.visible = true; t.position.copy(p).lerp(q, k * 2.2 - 0.1); t.scale.setScalar(Math.max(10, dist / 8) * (1 - k * 0.8)); t.material.opacity = 0.8 * (1 - k); });
      mLight.position.copy(p); mLight.intensity = 30 + 400 * Math.max(0, 1 - dist / 120); }
    flash.visible = st.impact >= 0 && st.impact < 18; burst.visible = st.impact >= 0 && st.impact < 46;
    const cY = groundY(CRATER.x, CRATER.z);
    if (flash.visible) { const k = st.impact / 18; flash.position.set(CRATER.x, cY + 2, CRATER.z); flash.scale.setScalar(12 + 70 * k); flash.material.opacity = 1 - k; }
    if (burst.visible) { const t = st.impact / 30, pa = burstG.attributes.position as THREE.BufferAttribute;
      for (let i = 0; i < pa.count; i++) { const a = i * 2.39996, e = 0.35 + (0.6 * ((i * 37) % 100)) / 100, sp = 4 + (7 * ((i * 53) % 100)) / 100;
        const y = cY + 0.3 + sp * Math.sin(e) * t - 4.9 * t * t; pa.setXYZ(i, CRATER.x + Math.cos(a) * sp * Math.cos(e) * t, Math.max(cY + 0.05, y), CRATER.z + Math.sin(a) * sp * Math.cos(e) * t); }
      pa.needsUpdate = true; (burst.material as THREE.PointsMaterial).opacity = 1 - st.impact / 46; }
    cr.g.visible = st.crater; cr.glow.material.opacity = 0.8 * st.craterGlow; crLight.intensity = st.crater ? 30 * st.craterGlow + 60 * flashK : 0;
    // ---- far glows ----
    farGlow.visible = st.glowFar > 0; farStar.visible = st.starFar > 0;
    if (farGlow.visible) { const d = new THREE.Vector3(CRATER.x - cam.position.x, 0, CRATER.z - cam.position.z).normalize(); d.y = 0.02; farGlow.position.copy(cam.position).addScaledVector(d.normalize(), 700); farGlow.scale.setScalar(140); farGlow.material.opacity = 0.55 * st.glowFar * (0.9 + 0.1 * Math.sin(f * 0.2)); }
    if (farStar.visible) { const d = new THREE.Vector3(-cam.position.x, 0, -cam.position.z).normalize(); d.y = 0.16; farStar.position.copy(cam.position).addScaledVector(d.normalize(), 600); farStar.scale.setScalar(95 + 8 * Math.sin(f * 0.3)); farStar.material.opacity = 1; }
    // ---- the snow off the pines and the tent by the gate ----
    snowP.visible = st.snowfall >= 0 && st.snowfall < 70;
    if (snowP.visible) { const pa = snowG.attributes.position as THREE.BufferAttribute, rt = new THREE.Vector3().crossVectors(fwd, up).normalize();
      for (let i = 0; i < pa.count; i++) { const s1 = ((i * 73) % 100) / 100, s2 = ((i * 31) % 100) / 100, s3 = ((i * 57) % 100) / 100, fall = (st.snowfall * (0.06 + 0.04 * s3) + s1 * 4) % 4;
        const p = cam.position.clone().addScaledVector(fwd, 1.5 + s2 * 9).addScaledVector(rt, (s3 - 0.5) * 8).add(new THREE.Vector3(0.1 * Math.sin(f * 0.05 + i), 3 - fall * 1.6, 0)); pa.setXYZ(i, p.x, p.y, p.z); }
      pa.needsUpdate = true; (snowP.material as THREE.PointsMaterial).opacity = Math.min(1, st.snowfall / 6) * (1 - Math.max(0, st.snowfall - 50) / 20); }
    tent.visible = shot === "E" || shot === "F" || shot === "R"; tent.scale.set(1, 1 - 0.82 * st.tent, 1); tent.rotation.z = 0.2 * st.tent;
    // ---- the gate doors ----
    if (wol.doors.length === 2) { wol.doors[0].rotation.y = 1.4 * st.doors; wol.doors[1].rotation.y = -1.4 * st.doors; }
    // ---- straw, dummy, jar and oil ----
    lying.visible = st.lying; strawM.color.set(f >= 1004 && f < 1069 ? "#b89448" : "#d8b86a");
    bundle.visible = st.straw.show; if (bundle.visible) { bundle.position.set(...st.straw.pos); bundle.rotation.set(0, 0.5, Math.PI / 2 - st.straw.rot); }
    Jg.visible = st.jar.show; oil.visible = false;
    if (Jg.visible) { Jg.position.set(...st.jar.pos); Jg.rotation.set(0, st.jar.yaw, 0, "YXZ"); Jg.rotateX(st.jar.tilt); Jg.updateMatrixWorld(true);
      if (st.oil > 0.01) { lying.updateMatrixWorld(true); const a = Jg.localToWorld(new THREE.Vector3(0, 0.5, 0.11)), b = lying.localToWorld(new THREE.Vector3(-0.2, 0.5, 0)), mid = a.clone().lerp(b, 0.5); mid.y = Math.max(a.y, b.y) + 0.05;
        oil.geometry.dispose(); oil.geometry = new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(a, mid, b), 20, 0.016 * st.oil, 6, false); oil.visible = true; } }
    // ---- the horse, the rein, the censer and the smoke that hides it ----
    H.g.visible = st.horse.show; rein.mesh.visible = false;
    if (H.g.visible) { H.g.position.set(st.horse.pos[0], st.horse.pos[1] + st.horse.bob, st.horse.pos[2]); H.face(cam.position.x, cam.position.z, st.horse.dir); for (const mt of hMats) mt.opacity = st.horse.fade; H.g.updateMatrixWorld(true);
      if (st.rein) { rein.mesh.visible = true; rein.set(H.g.localToWorld(new THREE.Vector3(-0.985, 1.24, 0.02)), new THREE.Vector3(...st.rein), 0.12); } }
    censer.visible = incense.g.visible = st.censer; veil.forEach((s) => (s.visible = false));
    if (st.censer) { incense.tick(fIn); incense.g.traverse((o) => { const s = o as THREE.Sprite; if (s.isSprite) s.material.opacity *= 0.25 + 0.75 * st.incense; });
      if (st.incense > 0.01) { const hp = new THREE.Vector3(...st.horse.pos); veil.forEach((s, i) => { s.visible = true; const a = i * 0.9 + f * 0.01;
        s.position.set(hp.x + Math.cos(a) * 0.7, hp.y + 0.6 + i * 0.28, hp.z + Math.sin(a) * 0.7); s.scale.setScalar(2.4 + 0.3 * i); s.material.opacity = 0.88 * st.incense; }); } }
    // ---- the banner round the chief ----
    wrapC.visible = !!st.wrap; if (st.wrap) { const w = st.wrap; wrapC.position.set(w.at[0], w.at[1] + 0.42 * w.S, w.at[2]); wrapC.scale.set(0.46 * w.S, 0.84 * w.S * Math.max(0.05, w.k), 0.46 * w.S); wrapC.rotation.y = f * 0.05; }
    // ---- poles ----
    for (const [, o] of poles) o.g.visible = false;
    for (const p of st.poles) placePole(p, fIn);

    // ---- the nearest fires light the scene at night ----
    const lampsAt = [...wol.lamps, ...fort.lamps, ...st.poles.filter((p) => p.kind === "torch").map((p) => new THREE.Vector3(...p.b))];
    const near = lampsAt.map((q) => ({ q, d: q.distanceTo(focus) })).sort((a, b) => a.d - b.d);
    lamps.forEach((l, i) => { l.intensity = night ? 7 : m === "afternoon" ? 1.5 : 1.0; if (near[i]) l.position.copy(near[i].q); else l.intensity = 0; });

    // ---- acting ----
    for (const a of actors) { scene.remove(a); disposeCharacter(a.children[0] ?? a); } actors = [];
    const SH = SHADOW[night ? "night" : m === "dawn" ? "dawn" : "day"], lightDir = (night ? [0.25, 0.6, -0.75] : L.sunDir.toArray()) as V3;
    for (const a of C.actors) {
      const camL: V3 = [(cam.position.x - a.at[0]) / a.S, (cam.position.y - a.at[1]) / a.S, (cam.position.z - a.at[2]) / a.S];
      const style = a.style ? { ...a.who.style, ...a.style } : a.who.style;
      const ch = buildCharacter(a.pose, style, { cam: camL, light: lightDir, shadow: SH.color, shadowStrength: SH.strength, shadowLength: night ? 1.0 : 1.6, site: SITE[m] });
      if (a.who.hat) ch.add(headwear(a.who.hat.kind, a.pose, camL, { color: a.who.hat.color, band: a.who.hat.band }));
      const outer = new THREE.Group(); outer.add(ch); outer.position.set(...a.at); outer.scale.setScalar(a.S);
      grounded(ch, a.S, a.floor - a.at[1] + 0.03);
      scene.add(outer); actors.push(outer);
    }
  };
}

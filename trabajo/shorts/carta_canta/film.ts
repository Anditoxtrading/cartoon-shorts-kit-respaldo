// Carta canta · THE FILM: the approved world of fija.ts built once; each frame: camera, light, actors (standing on their real floor,
// with their shadows — RULES R1), props, and the effects (melon juice and seeds, the giant letter, the halo, the sand).
import * as THREE from "three";
import { setTextureFolder, texturesReady, projectUV, real } from "../../kit/real_materials";
import { buildCharacter, disposeCharacter } from "../../kit/character/build";
import { inkOutline } from "../../kit/ink";
import { type V3 } from "../../kit/character/skeleton";
import { Sea } from "../../kit/sea";
import { mountSky, mountLights } from "./cielo";
import { land, paredon, hacienda, temple, lima, lumpy } from "./mundo";
import { basket, letter, openLetter, melon, melonHalf, quill, written, LETTER } from "./utileria";
import { headwear } from "./sombreros";
import { cast, type Prop } from "./actuacion";
import { view } from "./camara";
import { mode, noonBlend, filmF, shotAt, type Mode } from "./pistas";
import { grounded, SHADOW } from "./sombra";
import { SEA, SEAT, DESK, THUMB } from "./layout";

setTextureFolder("carta_canta/tex");

type Look = { expo: number; az: number; el: number; sun: string; sunI: number; fill: string; fillG: string; fillI: number; env: number; fog: string; fogD: number; clear: number };
const LOOK: Record<Mode, Look> = {
  morning: { expo: 1.3, az: 2.75, el: 0.55, sun: "#ffd6a8", sunI: 3.8, fill: "#c4d4f0", fillG: "#a89070", fillI: 1.5, env: 0.75, fog: "#ece4d6", fogD: 0.0026, clear: 0.25 },
  noon: { expo: 1.08, az: 1.1, el: 0.78, sun: "#fff2dc", sunI: 4.2, fill: "#cfe0ff", fillG: "#c8b088", fillI: 1.35, env: 0.85, fog: "#e4e2da", fogD: 0.0017, clear: 0.5 },
  afternoon: { expo: 1.24, az: 1.0, el: 0.78, sun: "#ffc27e", sunI: 4.4, fill: "#c0cff0", fillG: "#9a6a4a", fillI: 1.55, env: 0.8, fog: "#e8d8c4", fogD: 0.0022, clear: 0.25 } };
const SITE: Record<Mode, { color: string; ambient: string }> = { morning: { color: "#ffe4c8", ambient: "#d0d8f4" }, noon: { color: "#fff8ec", ambient: "#e4ecff" }, afternoon: { color: "#ffe0bc", ambient: "#d4d8f0" } };
/** the reach of the sun's shadow box per shot */
const REACH: Record<string, number> = { A: 8, B: 8, C: 10, D: 10, E: 40, F: 30, G: 10, H: 6, I: 8, J: 8, K: 8, L: 30, M: 12, N: 12, O: 10, P: 6, Q: 8, R: 4, S: 4, T: 10, U: 12, V: 8 };

export async function film(scene: THREE.Scene, gl: THREE.WebGLRenderer, cam: THREE.PerspectiveCamera) {
  gl.toneMapping = THREE.NeutralToneMapping; gl.shadowMap.type = THREE.PCFSoftShadowMap;
  const skyM = await mountSky(scene, gl, "/sky/kloofendal_48d_partly_cloudy_puresky_2k.hdr");
  const skyN = await mountSky(scene, gl, "/sky/kloppenheim_06_puresky_2k.hdr");
  const L = mountLights(scene);
  const ground = land(), wall = paredon(), haci = hacienda(), city = lima(); scene.add(ground.root, wall.root, haci.root, temple(), city.root);
  const sea = new Sea(scene, undefined, { rings: 160, sides: 200, radius: 1600 });
  sea.mat.vertexShader = sea.mat.vertexShader.replace("gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0);", `p.y += ${SEA.y.toFixed(3)}; gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0);`); sea.mat.needsUpdate = true;
  // the low adobe block in the shade on the far side of the wall, where they sit to eat (row 6)
  { const seat = new THREE.Mesh(lumpy(0.5, 0.4, 1.9, 0.03, 8), real("adobe", { metres: 1.2, stain: 0.4, tint: "#d8c8b0" })); seat.position.set(SEAT.x, 0.19, SEAT.z + 0.4); seat.castShadow = seat.receiveShadow = true; scene.add(seat); }

  // ---- props, made once and reused by key ----
  type Made = { o: THREE.Object3D; set?: (n: number) => void; venda?: THREE.Object3D; seal?: THREE.Mesh; sheet?: THREE.Mesh };
  const made = new Map<string, Made>();
  const make = (p: Prop): Made => { const old = made.get(p.key); if (old) return old; let e: Made;
    if (p.kind === "letter") { const l = letter(); e = { o: l.g, venda: l.venda, seal: l.seal }; }
    else if (p.kind === "basket") { const b = basket(); e = { o: b.g, set: b.set }; }
    else if (p.kind === "open") { const m = openLetter(10); m.material = (m.material as THREE.MeshStandardMaterial).clone(); inkOutline(m, { width: 0.004, min: 1.0, max: 2 }); e = { o: m, sheet: m }; }
    else if (p.kind === "half") { const h = melonHalf(); inkOutline(h, { width: 0.006, min: 1.0, max: 2.5 }); e = { o: h }; }
    else if (p.kind === "quill") { e = { o: quill() }; }
    else { const m = melon(); inkOutline(m, { width: 0.006, min: 1.0, max: 2.5 }); e = { o: m }; }
    e.o.traverse((q) => { if ((q as THREE.Mesh).isMesh) q.castShadow = true; }); scene.add(e.o); made.set(p.key, e); return e; };

  // ---- effects ----
  const juiceM = new THREE.MeshStandardMaterial({ color: "#ffa24a", roughness: 0.2, transparent: true, opacity: 0.92 }), seedM = new THREE.MeshStandardMaterial({ color: "#f8ecc4", roughness: 0.5 });
  const drops = Array.from({ length: 34 }, (_, i) => { const m = new THREE.Mesh(i < 22 ? new THREE.SphereGeometry(1, 8, 6) : new THREE.SphereGeometry(1, 6, 4), i < 22 ? juiceM : seedM); m.visible = false; scene.add(m); return m; });
  // the giant letter (row 12): the sheet 14× up, the seal an eye, two paper arms that point
  const giant = new THREE.Group(); scene.add(giant);
  const gSheet = openLetter(10); giant.add(gSheet); gSheet.position.y = LETTER.open / 2;
  const eye = new THREE.Group(); eye.position.set(0, LETTER.open * 0.86, 0.012); giant.add(eye);
  const pupil = new THREE.Mesh(new THREE.CircleGeometry(0.018, 18), new THREE.MeshBasicMaterial({ color: "#14100e" }));
  { const wax = new THREE.Mesh(new THREE.CircleGeometry(0.06, 24), new THREE.MeshStandardMaterial({ color: "#a81c1c", roughness: 0.6 })); eye.add(wax);
    const white = new THREE.Mesh(new THREE.CircleGeometry(0.038, 24), new THREE.MeshBasicMaterial({ color: "#fbf6ea" })); white.position.z = 0.002; eye.add(white);
    pupil.position.set(0.006, -0.008, 0.004); eye.add(pupil);
    const lid = new THREE.Mesh(new THREE.PlaneGeometry(0.1, 0.012), new THREE.MeshBasicMaterial({ color: "#5a0e0e" })); lid.position.set(0, 0.03, 0.005); lid.rotation.z = -0.35; eye.add(lid); }
  const armM = new THREE.MeshStandardMaterial({ color: "#efe4c6", roughness: 0.9, side: THREE.DoubleSide });
  const arms = [-1, 1].map((s) => { const g = new THREE.Group(); g.position.set(s * LETTER.w * 0.48, LETTER.open * 0.5, 0); giant.add(g);
    const strip = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.03, 0.004), armM); strip.position.x = s * 0.08; g.add(strip);
    const tip = new THREE.Mesh(new THREE.ConeGeometry(0.022, 0.05, 4), armM); tip.rotation.z = -s * Math.PI / 2; tip.position.x = s * 0.18; g.add(tip); return g; });
  inkOutline(giant, { width: 0.0025, min: 1.2, max: 3 });
  giant.traverse((q) => { if ((q as THREE.Mesh).isMesh) q.castShadow = true; }); giant.visible = false;
  // the halo: a warm glow behind the patron's head, from the zaguan's sun
  const haloTex = (() => { const c = document.createElement("canvas"); c.width = c.height = 256; const d = c.getContext("2d")!, g = d.createRadialGradient(128, 128, 20, 128, 128, 128);
    g.addColorStop(0, "rgba(255,246,214,1)"); g.addColorStop(0.35, "rgba(255,220,150,.75)"); g.addColorStop(1, "rgba(255,200,120,0)"); d.fillStyle = g; d.fillRect(0, 0, 256, 256);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: haloTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false })); halo.visible = false; scene.add(halo);
  // the sand heaped over the buried letter (row 17): a lumpy mound that the wind thins away
  const moundG = new THREE.SphereGeometry(1, 40, 12, 0, Math.PI * 2, 0, Math.PI / 2); { const q = moundG.attributes.position; for (let i = 0; i < q.count; i++) { const x = q.getX(i), z = q.getZ(i), y = q.getY(i); q.setY(i, y * (1 + 0.18 * Math.sin(x * 9 + z * 5) * (1 - y))); } moundG.computeVertexNormals(); }
  const mound = new THREE.Mesh(moundG, real("sand", { metres: 1.4, stain: 0.2 })); mound.scale.set(0.3, 0.07, 0.34); mound.castShadow = mound.receiveShadow = true; mound.visible = false; scene.add(mound);
  const grainM = new THREE.MeshStandardMaterial({ color: "#d8c49a", roughness: 1 });
  const grains = Array.from({ length: 40 }, () => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.006, 4, 3), grainM); m.visible = false; scene.add(m); return m; });
  // the seal's crumbs (row 12)
  const crumbM = new THREE.MeshStandardMaterial({ color: "#9a1a1a", roughness: 0.7 });
  const crumbs = Array.from({ length: 8 }, () => { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(0.012, 0), crumbM); m.visible = false; scene.add(m); return m; });
  projectUV(scene);
  await texturesReady();

  const mood = (f: number) => {
    const m = mode(f), b = noonBlend(f), A = b >= 0 ? LOOK.morning : LOOK[m], Bk = b >= 0 ? LOOK.noon : LOOK[m], k = b >= 0 ? b : 0;
    const mixN = (a: number, c: number) => a + (c - a) * k, mixC = (a: string, c: string) => new THREE.Color(a).lerp(new THREE.Color(c), k);
    L.set({ storm: 0, night: 0, wet: 0, flash: 0, clear: mixN(A.clear, Bk.clear) });
    gl.toneMappingExposure = mixN(A.expo, Bk.expo); L.aim(mixN(A.az, Bk.az), mixN(A.el, Bk.el)); L.sun.color.copy(mixC(A.sun, Bk.sun)); L.sun.intensity = mixN(A.sunI, Bk.sunI);
    L.fill.color.copy(mixC(A.fill, Bk.fill)); L.fill.groundColor.copy(mixC(A.fillG, Bk.fillG)); L.fill.intensity = mixN(A.fillI, Bk.fillI); scene.environmentIntensity = mixN(A.env, Bk.env);
    L.fog.color.copy(mixC(A.fog, Bk.fog)); L.fog.density = mixN(A.fogD, Bk.fogD);
    const clear = m !== "afternoon"; skyN.dome.visible = clear; skyM.dome.visible = !clear; scene.environment = clear ? skyN.env : skyM.env;
    for (const s of [skyM, skyN]) { s.U.uNight.value = 0; s.U.uTint.value.set(m === "morning" ? "#fff0e0" : m === "noon" ? "#f4f8ff" : "#ffe8d0"); }
    sea.update(f, cam, { sun: L.sunDir, sunCol: L.sun.color, near: "#2e6a78", far: "#3a6a8a", sky: "#9ec0e0", horizon: m === "afternoon" ? "#f0dcc0" : "#dce8f0", crest: "#5aa8b4", foam: "#f4fbff", stroke: 0.22, sunGlint: 0.8, fog: "#e4e2da", fogD: [300, 1400], warm: m === "afternoon" ? 0.3 : 0 });
    return m;
  };

  let actors: THREE.Object3D[] = [];
  return (fIn: number) => {
    const thumb = fIn === THUMB, f = thumb ? 1192 : filmF(fIn), v = view(fIn), shot = shotAt(f);
    cam.position.set(v[0], v[1], v[2]); cam.fov = v[6]; cam.near = 0.04; cam.far = 1800; cam.updateProjectionMatrix(); cam.lookAt(v[3], v[4], v[5]);
    if (v[7]) cam.rotateZ((v[7] * Math.PI) / 180); cam.updateMatrixWorld();
    skyM.dome.position.copy(cam.position); skyN.dome.position.copy(cam.position); skyM.U.uTime.value = fIn; skyN.U.uTime.value = fIn;
    const fwd = new THREE.Vector3(); cam.getWorldDirection(fwd); const r = REACH[shot] ?? 10;
    const focus = cam.position.clone().addScaledVector(new THREE.Vector3(fwd.x, 0, fwd.z).normalize(), Math.min(r * 0.6, 24)); focus.y = Math.max(0, cam.position.y - 1.5);
    const m = mood(f); L.fit(focus, r);
    const C = cast(fIn);

    // ---- props ----
    for (const [, e] of made) e.o.visible = false;
    for (const p of C.props) { const e = make(p); e.o.visible = true; e.o.position.set(...p.pos); e.o.quaternion.set(...p.quat); e.o.scale.setScalar(p.scale ?? 1);
      if (e.set) e.set(p.n ?? 5);
      if (e.venda) e.venda.visible = !!p.venda;
      if (e.seal) { const mt = e.seal.material as THREE.MeshStandardMaterial; mt.emissive.set("#ff3020"); mt.emissiveIntensity = 1.6 * (p.glint ?? 0); }
      if (e.sheet) { const mt = e.sheet.material as THREE.MeshStandardMaterial, t = written(p.n ?? 10); if (mt.map !== t) { mt.map = t; mt.needsUpdate = true; } } }
    // ---- melon bursts: juice and seeds fly out of the crack and fall ----
    drops.forEach((d) => (d.visible = false));
    C.fx.bursts.forEach((bu) => { if (bu.age < 0 || bu.age > 22) return; const t = bu.age / 30;
      drops.forEach((d, i) => { const a = i * 2.39, sp = 0.6 + 0.9 * ((i * 37) % 10) / 10, up = 1.2 + 1.4 * ((i * 53) % 10) / 10;
        const y = bu.at[1] + up * t - 4.9 * t * t; if (y < 0.01) return; d.visible = true;
        d.position.set(bu.at[0] + Math.cos(a) * sp * t, y, bu.at[2] + Math.sin(a) * sp * t); const s = i < 22 ? 0.012 * (1 - 0.4 * t) : 0.007; d.scale.set(s, s * (i < 22 ? 1.4 : 0.5), s); }); });
    // ---- the giant letter ----
    giant.visible = C.fx.giant > 0.001;
    if (giant.visible) { const k = C.fx.giant, s = 0.05 + 13.95 * Math.pow(k, 0.8), base = new THREE.Vector3(DESK.x - 0.25, DESK.h - 0.1, DESK.z - 0.45);
      giant.position.copy(base); giant.scale.setScalar(s); giant.rotation.set(0, Math.atan2(cam.position.x - base.x, cam.position.z - base.z), 0, "YXZ"); giant.rotateX(0.32 * C.fx.giantLean + 0.04 * Math.sin(f * 0.25));
      arms.forEach((g, i) => { g.rotation.z = (i ? -1 : 1) * (0.9 - 1.3 * C.fx.giantLean) + 0.08 * Math.sin(f * 0.5 + i); });
      pupil.position.set(0.006 * Math.sin(f * 0.2), -0.012, 0.004); }
    // ---- the sand ----
    mound.visible = shot === "S" && C.fx.sand > 0.01; grains.forEach((g) => (g.visible = false));
    if (shot === "S") { mound.position.set(0.02, -0.06 + 0.06 * C.fx.sand, 60.03); mound.scale.set(0.3, 0.075 * Math.max(0.01, C.fx.sand), 0.34); mound.rotation.y = 0.64;
      grains.forEach((g, i) => { const t = ((f * 0.9 + i * 7.3) % 20) / 20, a = i * 1.7; g.visible = C.fx.sand < 0.98; g.position.set(0.05 + Math.cos(a) * 0.12 - 0.4 * t, 0.02 + 0.04 * Math.sin(Math.PI * t), 60 + Math.sin(a) * 0.12 + 0.1 * t); }); }
    crumbs.forEach((c) => (c.visible = false));

    // ---- acting ----
    for (const a of actors) { scene.remove(a); disposeCharacter(a.children[0] ?? a); } actors = [];
    const SH = SHADOW[m === "morning" ? "dawn" : "day"], lightDir = L.sunDir.toArray() as V3;
    let patronHead: THREE.Vector3 | undefined;
    for (const a of C.actors) {
      const camL: V3 = [(cam.position.x - a.at[0]) / a.S, (cam.position.y - a.at[1]) / a.S, (cam.position.z - a.at[2]) / a.S];
      const style = a.style ? { ...a.who.style, ...a.style } : a.who.style;
      const ch = buildCharacter(a.pose, style, { cam: camL, light: lightDir, shadow: SH.color, shadowStrength: SH.strength, shadowLength: m === "morning" ? 1.4 : 1.0, site: SITE[m] });
      if (a.who.hat) ch.add(headwear(a.who.hat.kind, a.pose, camL, { color: a.who.hat.color, band: a.who.hat.band }));
      const outer = new THREE.Group(); outer.add(ch); outer.position.set(...a.at); outer.scale.setScalar(a.S);
      grounded(ch, a.S, a.floor - a.at[1] + 0.03);
      scene.add(outer); actors.push(outer);
      if (a.key === "patron") patronHead = new THREE.Vector3(a.at[0] + a.pose.hips[0] * a.S, a.at[1] + 2.75 * a.S, a.at[2] + a.pose.hips[2] * a.S);
    }
    // the seal breaks: red crumbs jump off the letter
    if (C.fx.crumbs >= 0) { const sh = C.props.find((p) => p.key === "L1" || p.key === "sheet"); if (sh) { const t = C.fx.crumbs / 30;
      crumbs.forEach((c, i) => { const ang = i * 0.785, y = sh.pos[1] + 0.12 + 1.2 * t - 4.9 * t * t; if (y < 0.06) return; c.visible = true; c.position.set(sh.pos[0] + Math.cos(ang) * 0.5 * t, y, sh.pos[2] + Math.sin(ang) * 0.5 * t); }); } }
    // the halo behind the patron's head
    halo.visible = C.fx.halo > 0.01 && !!patronHead;
    if (halo.visible && patronHead) { const away = patronHead.clone().sub(cam.position).normalize(); halo.position.copy(patronHead).addScaledVector(away, 0.35); halo.scale.setScalar(2.2 + 0.12 * Math.sin(f * 0.2)); (halo.material as THREE.SpriteMaterial).opacity = 0.85 * C.fx.halo; }
  };
}

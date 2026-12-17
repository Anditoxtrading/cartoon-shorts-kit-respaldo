// El agua del Ganges · THE FILM: the approved world of fija.ts plus the other places (lugares.ts), built once; each frame: camera, light,
// the place on show (the others hidden), actors (standing on their real floor, with their shadows — RULES R1), props and effects.
import * as THREE from "three";
import { setTextureFolder, texturesReady, projectUV } from "../../kit/real_materials";
import { buildCharacter, disposeCharacter } from "../../kit/character/build";
import { type V3 } from "../../kit/character/skeleton";
import { Sea } from "../../kit/sea";
import { mountSky, mountLights } from "./cielo";
import { quay, steamer, crane, harbour, hall, rope } from "./mundo";
import { inside, hold, london, banquet, jaipur, dove, dolphin, beef as beefM, SEA_TEX } from "./lugares";
import { gangajali, cup, mashak, pour, chain, sling, earthBowl, shrine, crate, ladle, thali, jug, hammer, scroll, letter, deepa, JAR_PROFILE } from "./utileria";
import { fire } from "./fuego";
import { headwear } from "./sombreros";
import { cast, CRANE_AT, BHM, LID1, HANG, SEA_JARS, CRATE_H } from "./actuacion";
import { view, DECK_Y } from "./camara";
import { mode, filmF, type Mode } from "./pistas";
import { grounded, SHADOW } from "./sombra";
import { SEA, SHIP, SHIP_SEA, JAR, HALL, INT, CABIN, HOLD, GANGWAY, THUMB } from "./layout";

setTextureFolder("agua_del_ganges/tex");

const canvasTex = (w: number, h: number, draw: (c: CanvasRenderingContext2D) => void) => { const cv = document.createElement("canvas"); cv.width = w; cv.height = h; draw(cv.getContext("2d")!); const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t; };
const std = (c: string, r = 0.75, m = 0) => new THREE.MeshStandardMaterial({ color: c, roughness: r, metalness: m });
/** the site light the cards are painted with, per light */
const SITE: Record<Mode, { color: string; ambient: string }> = {
  morning: { color: "#ffe4c0", ambient: "#d0dcf0" }, noon: { color: "#ffe0c8", ambient: "#f0c8b8" }, days: { color: "#ffe0c8", ambient: "#f0c8b8" }, inside: { color: "#ffd8a8", ambient: "#e8d4c0" },
  hold: { color: "#ffdcb0", ambient: "#c8c0b4" }, dawn: { color: "#ffc8b0", ambient: "#e8c8c8" }, sea: { color: "#fff0d8", ambient: "#d0e0f0" }, london: { color: "#f0e8d8", ambient: "#c8d0c8" },
  banquet: { color: "#ffd8a0", ambient: "#e0d0b8" }, sunset: { color: "#ffcc98", ambient: "#f0d4b4" } };
const REACH: Partial<Record<Mode, number>> = { morning: 22, noon: 15, days: 15, sea: 30, london: 30, sunset: 22 };

export async function film(scene: THREE.Scene, gl: THREE.WebGLRenderer, cam: THREE.PerspectiveCamera) {
  gl.toneMapping = THREE.NeutralToneMapping; gl.shadowMap.type = THREE.PCFSoftShadowMap; gl.localClippingEnabled = true;
  const skyM = await mountSky(scene, gl, "/sky/kloofendal_48d_partly_cloudy_puresky_2k.hdr");
  const skyN = await mountSky(scene, gl, "/sky/kloppenheim_06_puresky_2k.hdr");
  const L = mountLights(scene);
  const sea = new Sea(scene, undefined, { rings: 170, sides: 220, radius: 2000 });
  sea.mat.vertexShader = sea.mat.vertexShader.replace("gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0);", `p.y += ${SEA.y.toFixed(3)}; gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0);`); sea.mat.needsUpdate = true;
  // ---- the places ----
  const Qy = quay(), Hb = harbour(), Cr = crane(), ship = steamer(), ship2 = steamer(), hl = hall(), ins = inside(), hd = hold(), ld = london(), bq = banquet(), jp = jaipur(SHIP.free);
  Cr.g.position.set(CRANE_AT[0], 0, CRANE_AT[1]);
  ship.g.position.set(SHIP.quayX, SEA.y, SHIP.quayZ); ship2.g.position.set(SHIP_SEA.x, SEA.y, SHIP_SEA.z); ship2.g.add(jp.g);
  for (const s of [ship, ship2]) s.g.traverse((o) => { if (o.userData.awning) o.visible = false; });
  scene.add(Qy.g, Hb.g, Cr.g, ship.g, ship2.g, hl.g, ins.g, hd.g, ld.g, bq.g);
  // the gangway from the moored steamer down to the quay (rows 17-18)
  const gw = new THREE.Group(); { const len = Math.hypot(GANGWAY.zTop - GANGWAY.zFoot, DECK_Y), a = Math.atan2(DECK_Y, GANGWAY.zTop - GANGWAY.zFoot), inner = new THREE.Group(); gw.add(inner);
    const plank = new THREE.Mesh(new THREE.BoxGeometry(GANGWAY.w, 0.08, len), std("#9a7048", 0.8)); plank.castShadow = plank.receiveShadow = true; inner.add(plank);
    for (let k = -6; k <= 6; k++) { const c = new THREE.Mesh(new THREE.BoxGeometry(GANGWAY.w, 0.04, 0.05), std("#6a4a2e", 0.8)); c.position.set(0, 0.05, (k * len) / 14); inner.add(c); }
    for (const s of [-1, 1]) { const r = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, len, 6), std("#e8e4dc", 0.5)); r.rotation.x = Math.PI / 2; r.position.set((s * GANGWAY.w) / 2, 0.9, 0); inner.add(r);
      for (let k = -3; k <= 3; k++) { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.9, 6), std("#e8e4dc", 0.5)); p.position.set((s * GANGWAY.w) / 2, 0.45, (k * len) / 7); inner.add(p); } }
    gw.position.set(GANGWAY.x, DECK_Y / 2, (GANGWAY.zTop + GANGWAY.zFoot) / 2); inner.rotation.x = -a; }
  scene.add(gw);
  // ---- the jars: three on the quay (q1 filled, q2 on the crane, q3 waiting), three at sea, one in the cabin, three in the hold ----
  const jars: Record<string, ReturnType<typeof gangajali>> = {};
  for (const k of ["q1", "q2", "q3", "s0", "s1", "s2", "cab", "h0", "h1", "h2"]) { jars[k] = gangajali(); scene.add(jars[k].g); }
  const lid1 = jars.q1.lid; jars.q1.g.remove(lid1); scene.add(lid1); lid1.scale.setScalar(JAR.s); lid1.position.set(LID1[0], 0, LID1[1]);
  const sl = sling(); jars.q2.g.add(sl.g); sl.set(new THREE.Vector3(0, JAR.h + 0.9, 0)); const ch = chain(); scene.add(ch.im);
  // the section of the middle jar in the hold: every material of it is clipped by a moving plane; the water inside rises
  const cutPlane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 1e5), levelPlane = new THREE.Plane(new THREE.Vector3(0, -1, 0), 0);
  jars.h1.g.traverse((o) => { const m = (o as THREE.Mesh).material as THREE.MeshStandardMaterial | undefined; if (m) { const c = m.clone(); c.clippingPlanes = [cutPlane]; c.side = THREE.DoubleSide; c.clipShadows = true; (o as THREE.Mesh).material = c; } });
  const waterM = new THREE.MeshStandardMaterial({ color: "#3a8aa8", roughness: 0.1, metalness: 0.1, emissive: "#0e3a4a", clippingPlanes: [cutPlane, levelPlane], side: THREE.DoubleSide });
  const P = JAR_PROFILE.slice(0, 11);
  const inner = new THREE.Mesh(new THREE.LatheGeometry(P.map(([r, y]) => new THREE.Vector2(r * 0.95, y + 0.02)), 48), waterM);
  const capShape = new THREE.Shape(); capShape.moveTo(0, 0.03); P.forEach(([r, y]) => capShape.lineTo(r * 0.95, y + 0.02)); [...P].reverse().forEach(([r, y]) => capShape.lineTo(-r * 0.95, y + 0.02));
  // the cut face of the water: darker deep down, a bright band at the surface, and the silver wall cut through around it
  const deep = canvasTex(4, 256, (c) => { const g = c.createLinearGradient(0, 0, 0, 256); g.addColorStop(0, "#7ad0e2"); g.addColorStop(0.5, "#3a9ab8"); g.addColorStop(1, "#14587a"); c.fillStyle = g; c.fillRect(0, 0, 4, 256); });
  deep.wrapS = deep.wrapT = THREE.ClampToEdgeWrapping; deep.repeat.set(1, 1 / 1.36);
  const capM = new THREE.MeshStandardMaterial({ color: "#ffffff", map: deep, roughness: 0.2, emissive: "#0e3a4a", clippingPlanes: [levelPlane], side: THREE.DoubleSide });
  const capGeo = new THREE.ShapeGeometry(capShape), cap = new THREE.Mesh(capGeo, capM);
  const bandPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
  const band = new THREE.Mesh(capGeo, new THREE.MeshBasicMaterial({ color: "#eaffff", clippingPlanes: [levelPlane, bandPlane], side: THREE.DoubleSide, toneMapped: false })); band.position.z = 0.004;
  const rimShape = new THREE.Shape(); rimShape.moveTo(0, -0.005); P.forEach(([r, y]) => rimShape.lineTo(r * 1.005, y)); [...P].reverse().forEach(([r, y]) => rimShape.lineTo(-r * 1.005, y)); rimShape.holes.push(capShape);
  const rim = new THREE.Mesh(new THREE.ShapeGeometry(rimShape), new THREE.MeshStandardMaterial({ color: "#e8eef4", metalness: 0.6, roughness: 0.25, emissive: "#5a626c", side: THREE.DoubleSide })); rim.position.z = 0.003;
  const capG = new THREE.Group(); capG.add(cap, band, rim);
  const sect = new THREE.Group(); sect.add(inner, capG); sect.scale.setScalar(JAR.s); scene.add(sect);
  // ---- small props ----
  const bags = [0, 1, 2].map(() => { const b = mashak(); scene.add(b.g); return b; });
  const pours = { bag: pour(), w: [pour(), pour()], e: [pour("#c8601e", "#ec8a3c", { ring: false, thin: 1.0 }), pour("#c8601e", "#ec8a3c", { ring: false, thin: 1.0 })] };
  scene.add(pours.bag.g, ...pours.w.map((p) => p.g), ...pours.e.map((p) => p.g));
  const shimmer = canvasTex(128, 128, (c) => { const g = c.createRadialGradient(64, 64, 4, 64, 64, 64); g.addColorStop(0, "#e8fcff"); g.addColorStop(0.5, "#6ab8d0"); g.addColorStop(1, "#2a6a88"); c.fillStyle = g; c.fillRect(0, 0, 128, 128);
    c.strokeStyle = "rgba(255,255,255,.55)"; c.lineWidth = 3; for (let k = 1; k < 5; k++) { c.beginPath(); c.arc(64, 64, k * 13, 0, 7); c.stroke(); } });
  const kCup = cup(); scene.add(kCup); const cupW = new THREE.Mesh(new THREE.CircleGeometry(0.043, 24), new THREE.MeshStandardMaterial({ map: shimmer, roughness: 0.02, metalness: 0.2, emissive: "#1a4a5a" })); cupW.rotation.x = -Math.PI / 2; kCup.add(cupW);
  const lt = letter(); scene.add(lt); const sc = scroll(); sc.g.scale.setScalar(1.4); scene.add(sc.g);
  const dp = deepa(); scene.add(dp); const dpFlame = fire(0.16, 0.06, { tongues: 2, glow: 0.5 }); dp.add(dpFlame.g); dpFlame.g.position.y = 1.02;
  const puffs = Array.from({ length: 6 }, () => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 6), new THREE.MeshBasicMaterial({ color: "#e8e6ea", transparent: true, opacity: 0.5, depthWrite: false })); dp.add(m); return m; });
  const bf = beefM(); scene.add(bf); const hm = hammer(); scene.add(hm);
  const shr = shrine(); scene.add(shr); const shrSea = shrine(); scene.add(shrSea);
  const bowl = earthBowl(); scene.add(bowl); const plate = thali(); scene.add(plate);
  const ld0 = ladle(); scene.add(ld0.g); const jg = jug(); scene.add(jg.g); const stool = crate(0.5, 0.4, 0.45, "#6a4a2e"); scene.add(stool);
  const crateQ = crate(0.9, CRATE_H, 0.8, "#7a5a3a"); crateQ.position.set(BHM[0], 0, BHM[1]); scene.add(crateQ);
  const splash = Array.from({ length: 14 }, () => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.018, 6, 5), new THREE.MeshStandardMaterial({ color: "#e8f8ff", roughness: 0.1, transparent: true, opacity: 0.85 })); scene.add(m); return m; });
  // the jars at sea: lashing ropes and chocks (as in fija.ts)
  const lash = new THREE.Group(); ship2.g.add(lash);
  SEA_JARS.forEach(([jx, z]) => { const top = new THREE.Vector3(jx, SHIP.free + JAR.s * (JAR.mouthY + 0.32), z), rm = std("#c8aa70", 0.9);
    for (const [dx, dz] of [[1.15, 0.6], [-1.15, -0.6], [0.6, -1.15], [-0.6, 1.15]]) lash.add(rope(top, new THREE.Vector3(jx + dx, SHIP.free + 0.04, z + dz), 0.022, rm, -0.15));
    for (const a of [0, 2.1, 4.2]) { const ck = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.16, 0.18), std("#7a5434", 0.8)); ck.position.set(jx + Math.cos(a) * 0.6 * JAR.s, SHIP.free + 0.08, z + Math.sin(a) * 0.6 * JAR.s); ck.rotation.y = -a; lash.add(ck); } });
  // the jars in the hold: ropes to ring bolts in the floor
  const holdLash = new THREE.Group(); hd.g.add(holdLash);
  HOLD.jars.forEach((x) => { for (const [dx, dz] of [[1.2, 0.8], [-1.2, -0.8], [0.8, -1.2], [-0.8, 1.2]]) holdLash.add(rope(new THREE.Vector3(HOLD.x + x, JAR.s * (JAR.mouthY + 0.3), HOLD.z), new THREE.Vector3(HOLD.x + x + dx, 0.04, HOLD.z + dz), 0.022, std("#c8aa70", 0.9), -0.12)); });
  // birds: gulls on the quay (they take off at "subió"), doves on the pavilion (they rise at "dioses"), dolphins at sea
  const gulls = Array.from({ length: 5 }, (_, i) => { const d = dove(); d.g.scale.setScalar(1.25); scene.add(d.g); return { ...d, home: new THREE.Vector3(2.4 + i * 0.85, 0.3, -0.6 - (i % 2) * 0.2), ph: i * 1.7 }; });
  const doves = Array.from({ length: 9 }, (_, i) => { const d = dove(); ship2.g.add(d.g); const a = (i / 9) * Math.PI * 2; return { ...d, home: new THREE.Vector3(-41.2 + Math.cos(a) * 1.6, SHIP.free + 3.55, -2.6 + Math.sin(a) * 1.6), a, ph: i * 2.1 }; });
  const dolphins = [0, 1, 2].map(() => { const d = dolphin(); ship2.g.add(d); return d; });
  // the sun disc (sunset)
  const sunTex = canvasTex(256, 256, (c) => { const gr = c.createRadialGradient(128, 128, 0, 128, 128, 128); gr.addColorStop(0, "rgba(255,250,225,1)"); gr.addColorStop(0.22, "rgba(255,236,180,1)"); gr.addColorStop(0.27, "rgba(255,190,110,0.55)"); gr.addColorStop(1, "rgba(255,150,80,0)"); c.fillStyle = gr; c.fillRect(0, 0, 256, 256); });
  const sunDisc = new THREE.Sprite(new THREE.SpriteMaterial({ map: sunTex, transparent: true, depthWrite: false, fog: false })); sunDisc.renderOrder = -5; scene.add(sunDisc);
  // ---- lights for rooms: three lamps that move to the nearest visible light sources, a spot for a porthole or the hatch ----
  const lamps = [0, 1, 2].map((i) => { const l = new THREE.PointLight("#ffc88a", 0, 9, 1.6); l.castShadow = i < 2; l.shadow.mapSize.set(512, 512); l.shadow.bias = -0.004; scene.add(l); return l; });
  const spot = new THREE.SpotLight("#e8f0ff", 0, 14, 0.42, 0.6, 1.2); spot.castShadow = true; spot.shadow.mapSize.set(1024, 1024); spot.shadow.bias = -0.0005; scene.add(spot, spot.target);
  const hallLamps = [[-2.4, 3.0], [2.4, 3.0], [-2.6, -0.8], [2.6, -0.8]].map(([x, z]) => new THREE.Vector3(HALL.x + x, 1.1, HALL.z + z));
  const hallDeepas = hallLamps.map((p) => { const d = deepa(); d.position.set(p.x, 0, p.z); scene.add(d); const fl = fire(0.16, 0.06, { tongues: 2, glow: 0.5 }); fl.g.position.y = 1.02; d.add(fl.g); return { d, fl }; });

  projectUV(scene);
  await texturesReady();

  const show = (place: string) => { Qy.g.visible = Hb.g.visible = Cr.g.visible = ship.g.visible = gw.visible = crateQ.visible = lid1.visible = place === "quay"; hl.g.visible = place === "hall"; ins.g.visible = place === "inside"; hd.g.visible = place === "hold";
    ship2.g.visible = place === "sea"; ld.g.visible = place === "london"; bq.g.visible = place === "banquet"; hallDeepas.forEach((h) => (h.d.visible = place === "hall")); };
  const mood = (m: Mode, f: number, sunAz: number, night: number) => {
    L.set({ storm: 0, night: 0, wet: 0, flash: 0, clear: 0.4 });
    const day = (az: number, el: number, I: number, sun: string, fill: string, ground: string, fi: number, env: number, fog: string, fd: number, expo: number) => {
      gl.toneMappingExposure = expo; L.aim(az, el); L.sun.color.set(sun); L.sun.intensity = I; L.fill.color.set(fill); L.fill.groundColor.set(ground); L.fill.intensity = fi; scene.environmentIntensity = env; L.fog.color.set(fog); L.fog.density = fd; };
    if (m === "morning") day(-2.6, 0.5, 4.2, "#ffe2b8", "#b8d0f0", "#b0a090", 1.3, 0.75, "#dfe4e8", 0.0009, 1.08);
    else if (m === "noon" || m === "days") { day(sunAz || Math.PI - 0.32, 0.23, 11 * (1 - night), "#fff0d8", "#f4c8b0", "#e0a088", 1.5 * (1 - night) + 0.7 * night, 0.5 * (1 - 0.6 * night), "#f0d8c8", 0.0004, 1.2);
      if (night > 0) { L.fill.color.lerp(new THREE.Color("#7080c0"), night); L.fill.groundColor.lerp(new THREE.Color("#6a5a6a"), night); } }
    else if (m === "inside" || m === "dawn" || m === "hold" || m === "banquet") day(-2.6, 0.5, 0, "#ffe2b8", m === "dawn" ? "#f0c8c0" : m === "hold" ? "#c8b8a0" : "#f0d8b8", m === "hold" ? "#6a5a48" : "#a88a68", m === "hold" ? 1.0 : m === "banquet" ? 0.9 : 0.85, m === "hold" ? 0.8 : m === "banquet" ? 0.3 : 0.55, "#000000", 0, m === "hold" ? 1.42 : 1.12);
    else if (m === "sea") day(sunAz, 0.55, 4.4, "#fff0d8", "#b8d0f0", "#90a0b0", 1.3, 0.8, "#e0e6ea", 0.0006, 1.05);
    else if (m === "london") day(-2.2, 0.75, 1.3, "#e8e8e0", "#c8d4c8", "#8a8a80", 1.9, 0.55, "#b4bcb0", 0.02, 1.2);
    else day(-1.58, 0.08, 4.0, "#ffa060", "#e0c8b4", "#c09080", 1.35, 0.7, "#f0b890", 0.0006, 1.1);
    const noonSky = m === "noon" || m === "days" || m === "london";
    skyM.dome.visible = !noonSky; skyN.dome.visible = noonSky; scene.environment = noonSky ? skyN.env : skyM.env;
    skyM.U.uTint.value.set(m === "sunset" ? "#ffd8a8" : "#eef4ff"); skyM.U.uRot.value = m === "sunset" ? 4.1 : 1.2; skyM.U.uExpo.value = m === "sunset" ? 0.72 : 0.62;
    skyN.U.uTint.value.set(m === "london" ? "#b8c0b4" : "#fff4e8"); skyN.U.uNight.value = night; skyN.U.uExpo.value = m === "london" ? 0.5 : 0.62;
    const seaOn = m === "morning" || m === "sea" || m === "sunset"; sea.mesh.visible = seaOn;
    if (seaOn) sea.update(f / 30, cam, { sun: L.sunDir, sunCol: L.sun.color, near: m === "sunset" ? "#123448" : m === "sea" ? "#14466a" : "#1e5a62", far: m === "sunset" ? "#2a4a68" : m === "sea" ? "#1e5a88" : "#2e6a80", sky: m === "sunset" ? "#c89078" : "#8ab0d0",
      horizon: m === "sunset" ? "#f8c8a0" : "#dce8f0", crest: m === "sunset" ? "#4a7a98" : "#5ab0b0", foam: "#f4fbff", stroke: 0.2, sunGlint: m === "sunset" ? 1.2 : 0.7, fog: m === "sunset" ? "#f0c0a0" : "#e0e6ea", fogD: [400, 1800], warm: m === "sunset" ? 0.5 : 0 });
  };

  let actors: THREE.Object3D[] = [];
  return (fIn: number) => {
    const f = fIn === THUMB ? 40 : filmF(fIn), v = view(fIn), m: Mode = fIn === THUMB ? "morning" : mode(f);
    cam.position.set(v[0], v[1], v[2]); cam.fov = v[6]; cam.near = m === "inside" || m === "dawn" ? 0.03 : 0.05; cam.far = 4000; cam.updateProjectionMatrix(); cam.lookAt(v[3], v[4], v[5]);
    if (v[7]) cam.rotateZ((v[7] * Math.PI) / 180); cam.updateMatrixWorld();
    for (const s of [skyM, skyN]) s.dome.position.copy(cam.position);
    const C = cast(fIn), st = C.st;
    show(st.place); mood(m, f, st.sunAz, st.night);
    const fwd = new THREE.Vector3(); cam.getWorldDirection(fwd); const r = REACH[m] ?? 12;
    const focus = cam.position.clone().addScaledVector(new THREE.Vector3(fwd.x, 0, fwd.z).normalize(), Math.min(r * 0.6, 20)); focus.y = st.place === "sea" ? DECK_Y : 0; L.fit(focus, r);
    sunDisc.visible = m === "sunset"; if (sunDisc.visible) { const D = 1200; sunDisc.position.copy(cam.position).addScaledVector(L.sunDir, D); sunDisc.scale.setScalar(2 * D * Math.tan((cam.fov * Math.PI) / 360) * 0.2); }
    ship.tick(f); ship2.tick(f); Cr.tick(f); hl.tick(f); ins.tick(f); bq.tick(f); ld.tick(f); jp.tick(f);

    // ---- the jars ----
    for (const k in jars) jars[k].g.visible = false; ch.im.visible = false; sect.visible = false;
    for (const [k, j] of Object.entries(st.jars)) { const J = jars[k]; J.g.visible = true; J.g.position.set(...j.pos); J.g.rotation.set(0, j.spin ?? 0, j.tilt ?? 0); J.set(j.open, j.level); }
    if (st.hook) { Cr.aimAt(...st.hook.aim); const tip = Cr.tip(), hp = new THREE.Vector3(tip.x, Math.min(st.hook.y, tip.y - 0.4), tip.z);
      const J = jars.q2; J.g.visible = true; J.g.position.set(hp.x, hp.y - HANG, hp.z); J.g.rotation.set(0, 0, st.jars.q2?.tilt ?? 0.05); J.set(0, 0); ch.im.visible = true; ch.set([tip, hp]); }
    if (st.section) { const J = jars.h1.g.position, d = new THREE.Vector3(J.x - cam.position.x, 0, J.z - cam.position.z).normalize(), off = 1.3 * (1 - st.section.clip);
      // keep what lies beyond the plane (away from the lens): the near half is cut away as the plane slides in
      cutPlane.setFromNormalAndCoplanarPoint(d, J.clone().addScaledVector(d, -off));
      sect.visible = st.section.clip > 0.5; sect.position.copy(J); capG.rotation.y = Math.atan2(d.x, d.z) + Math.PI;
      const top = J.y + 0.05 + (JAR.s * 1.17 - 0.05) * st.section.level; levelPlane.set(new THREE.Vector3(0, -1, 0), top); bandPlane.set(new THREE.Vector3(0, 1, 0), -(top - 0.05)); }
    else cutPlane.set(new THREE.Vector3(0, 0, 1), 1e5);
    // ---- the carriers' bags and the pours ----
    bags.forEach((b, i) => { const s = st.bags[i]; b.g.visible = !!s; if (s) { b.g.position.set(...s.pos); b.g.rotation.set(...s.rot); } });
    pours.bag.g.visible = false;
    if (st.bagPour && st.bagPour.flow > 0.02) { pours.bag.g.visible = true; const b = bags[st.bagPour.bag]; b.g.updateMatrixWorld(true); const s = b.spout.getWorldPosition(new THREE.Vector3()), to = new THREE.Vector3(...st.bagPour.to);
      const t = 0.28, vel = new THREE.Vector3(to.x - s.x, 0, to.z - s.z).divideScalar(t).setY((to.y - s.y + 4.9 * t * t) / t); pours.bag.set(s, vel, to.y, f, st.bagPour.flow); }
    let wi = 0, ei = 0; for (const p of [...pours.w, ...pours.e]) p.g.visible = false;
    for (const p of st.pours) { const Pp = p.kind === "water" ? pours.w[wi++] : pours.e[ei++]; if (!Pp) continue; Pp.g.visible = true; const a = new THREE.Vector3(...p.a), b = new THREE.Vector3(...p.b);
      const vel = new THREE.Vector3((b.x - a.x) / p.t, (b.y - a.y + 4.9 * p.t * p.t) / p.t, (b.z - a.z) / p.t); Pp.set(a, vel, b.y, f, p.flow); if (st.place === "banquet") Pp.g.children.forEach((c, i) => { if (i >= 3) c.visible = false; }); }
    // ---- the cup ----
    kCup.visible = !!st.cup; if (st.cup) { kCup.position.set(...st.cup.pos); cupW.visible = st.cup.water > 0.02; cupW.position.y = 0.06 + 0.045 * st.cup.water; shimmer.center.set(0.5, 0.5); shimmer.rotation = f * 0.05; }
    // ---- the hall: letter, scroll, lamp; the night lamps ----
    lt.visible = !!st.letter; if (st.letter) { lt.position.set(...st.letter.pos); lt.rotation.set(0, Math.atan2(cam.position.x - st.letter.pos[0], cam.position.z - st.letter.pos[2]) + Math.PI * (1 - st.letter.flip), 0); lt.rotateX(-0.15); }
    sc.g.visible = !!st.scroll; if (st.scroll) { sc.g.position.set(...st.scroll.pos); sc.g.rotation.set(0, Math.atan2(cam.position.x - st.scroll.pos[0], cam.position.z - st.scroll.pos[2]), 0); sc.set(st.scroll.k, st.scroll.icons); }
    dp.visible = !!st.deepa; if (st.deepa) { dp.position.set(...st.deepa.pos); dpFlame.g.visible = st.deepa.flame > 0.05; dpFlame.tick(f); dpFlame.power(st.deepa.flame);
      const t = st.deepa.puff; puffs.forEach((p, i) => { const k = t < 0 ? -1 : (t - i * 3) / 40; p.visible = k > 0 && k < 1; if (p.visible) { p.position.set(0.05 * Math.sin(i * 2 + k * 5), 1.06 + 0.9 * k, 0.04 * Math.cos(i * 3)); p.scale.setScalar(0.6 + 3 * k); (p.material as THREE.MeshBasicMaterial).opacity = 0.55 * (1 - k); } }); }
    hallDeepas.forEach((h) => { h.fl.g.visible = st.night > 0.05 || m === "days"; h.fl.tick(f); h.fl.power(0.4 + 0.6 * st.night); });
    // ---- the galley: the beef, the hammer; the cabin: the shrine, the earth, the plate, the ladle, the stool, the bowl ----
    bf.visible = !!st.beef; if (st.beef) { bf.position.set(...st.beef); bf.rotation.set(0, 0.5, f > 624 ? f * 0.3 : 0); }
    hm.visible = !!st.hammer; if (st.hammer) { hm.position.set(...st.hammer.grip); hm.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(...st.hammer.dir).normalize()); }
    shr.visible = !!st.shrine; if (st.shrine) { shr.position.set(...st.shrine.pos); shr.rotation.y = st.shrine.yaw; }
    ins.earth.scale.set(0.6, 0.001 + 0.1 * st.earth, 0.4); ins.earth.visible = st.earth > 0.01;
    for (const p of ins.ports) p.glassM.map = m === "dawn" ? SEA_TEX.dawn : SEA_TEX.day;
    plate.visible = !!st.plate; if (st.plate) plate.position.set(...st.plate);
    bowl.visible = !!st.bowl; if (st.bowl) { bowl.scale.setScalar(st.place === "sea" ? 2.0 : 1.3); bowl.position.set(...st.bowl.pos); bowl.rotation.set(0, Math.atan2(cam.position.x - st.bowl.pos[0], cam.position.z - st.bowl.pos[2]) + Math.PI, 0); bowl.rotateX(st.bowl.tilt); }
    stool.visible = !!st.stool; if (st.stool) stool.position.set(...st.stool);
    ld0.g.visible = !!st.ladle; if (st.ladle) { const a = new THREE.Vector3(...st.ladle.grip), b = new THREE.Vector3(...st.ladle.bowl), d = b.clone().sub(a).normalize();
      ld0.g.position.copy(a); ld0.g.quaternion.setFromUnitVectors(new THREE.Vector3(1, 0, 0), d); ld0.g.rotateX(st.ladle.roll); ld0.g.scale.setScalar(Math.max(0.5, a.distanceTo(b) / 1.13)); }
    // ---- the banquet: the jug and the splash on the king's hand ----
    jg.g.visible = !!st.jug; if (st.jug) { jg.g.position.set(...st.jug.pos); jg.g.rotation.set(0, st.jug.yaw - Math.PI / 2, 0); jg.g.rotateZ(-st.jug.tilt); }
    splash.forEach((s, i) => { s.visible = st.splash > 0.3 && !!st.cup; if (!s.visible) return; const ph = (f * 0.09 + i / splash.length) % 1, a = i * 2.39, c = st.cup!.pos;
      s.position.set(c[0] + 0.05 + Math.abs(Math.cos(a)) * (0.04 + 0.16 * ph), c[1] + 0.3 + 0.02 * Math.sin(Math.PI * ph) - 0.35 * ph * ph, c[2] + Math.sin(a) * (0.04 + 0.2 * ph)); s.scale.setScalar(1.0 - 0.7 * ph); });
    // ---- birds and dolphins ----
    gulls.forEach((g) => { g.g.visible = st.place === "quay"; const k = Math.max(0, st.gulls - g.ph * 0.02); g.g.position.copy(g.home).add(new THREE.Vector3(1.5 * k * Math.sin(g.ph), 7 * Math.pow(k, 1.4), 9 * k));
      g.g.rotation.set(0, -Math.PI / 2 + 0.4 * Math.sin(g.ph), 0); g.flap(k > 0.01 ? f * 0.9 + g.ph : 0.2); });
    doves.forEach((d) => { const k = Math.max(0, st.doves * 1.3 - d.ph * 0.03); d.g.position.copy(d.home).add(new THREE.Vector3(Math.cos(d.a) * 6 * k + 9 * k, 5 * Math.pow(k, 1.2) + 0.3 * Math.sin(f * 0.2 + d.ph) * Math.min(1, k * 4), Math.sin(d.a) * 6 * k + 4 * k));
      d.g.rotation.set(0, -d.a + Math.PI / 2, 0); d.flap(k > 0.01 ? f * 0.8 + d.ph : 0); });
    dolphins.forEach((d, i) => { const t = st.dolphins + i * 13, ph = (((t % 34) + 34) % 34) / 34, x = 20 - t * 0.32 + i * 6, z = -11 - i * 2.2;
      d.position.set(x, -0.3 + 2.0 * Math.sin(Math.PI * ph), z); d.rotation.set(0, Math.PI, -0.9 * Math.cos(Math.PI * ph)); d.visible = st.place === "sea" && f < 1343 && Math.sin(Math.PI * ph) > 0.05; });
    // ---- the shrine at sea beside the jars ----
    shrSea.visible = st.place === "sea"; if (shrSea.visible) { shrSea.position.set(SHIP_SEA.x - 35.07, DECK_Y, SHIP_SEA.z - 2.13); shrSea.rotation.y = 1.2; }
    // ---- lights for the rooms ----
    lamps.forEach((l) => (l.intensity = 0)); spot.intensity = 0;
    const near = (pts: THREE.Vector3[]) => pts.map((q) => ({ q, d: q.distanceTo(cam.position) })).sort((a, b) => a.d - b.d).map((o) => o.q);
    if (m === "inside" || m === "dawn") { const ls = near(ins.lampsAt); lamps.forEach((l, i) => { if (ls[i]) { l.position.copy(ls[i]); l.intensity = m === "dawn" ? 3 : 6; l.color.set("#ffc88a"); l.distance = 8; } });
      const galley = cam.position.x < INT.x + 6.5, portW = galley ? new THREE.Vector3(INT.x + 1.4, 1.5, INT.z - 2.3) : new THREE.Vector3(INT.x + CABIN.ports[f < 1133 ? 0 : 1], 1.55, INT.z - 3.4);
      spot.position.copy(portW).add(new THREE.Vector3(0.2, 0.3, -0.25)); spot.target.position.copy(portW).add(galley ? new THREE.Vector3(0.6, -1.5, 2.2) : new THREE.Vector3(0.8, -1.55, 2.4)); spot.target.updateMatrixWorld();
      spot.color.set(m === "dawn" ? "#ffb090" : "#f0f4ff"); spot.intensity = m === "dawn" ? 60 : 45; spot.angle = 0.5; spot.distance = 14; }
    else if (m === "hold") { lamps[0].position.copy(hd.lantern); lamps[0].intensity = 9; lamps[0].distance = 10;
      spot.position.set(HOLD.x + 0.6, HOLD.h + 2.5, HOLD.z - 0.4); spot.target.position.set(HOLD.x + 0.2, 0, HOLD.z + 0.2); spot.target.updateMatrixWorld(); spot.color.set("#fff4dc"); spot.intensity = 140; spot.angle = 0.42; spot.distance = 16; }
    else if (m === "banquet") { const ls = near([bq.chandelier, ...bq.candles]); lamps.forEach((l, i) => { if (ls[i]) { l.position.copy(ls[i]); l.intensity = i ? 3 : 8; l.color.set("#ffc880"); l.distance = 12; } }); }
    else if (m === "london") { const ls = near(ld.lamps); lamps.forEach((l, i) => { if (ls[i]) { l.position.copy(ls[i]); l.intensity = 6; l.color.set("#ffc070"); l.distance = 10; } }); }
    else if (m === "days" && st.night > 0) { const ls = near(hallLamps); lamps.forEach((l, i) => { if (ls[i]) { l.position.copy(ls[i]).add(new THREE.Vector3(0, 0.2, 0)); l.intensity = 9 * st.night; l.color.set("#ffb060"); l.distance = 10; } }); }

    // ---- acting ----
    for (const a of actors) { scene.remove(a); disposeCharacter(a); } actors = [];
    const SH = SHADOW[m === "sunset" || m === "dawn" ? "dawn" : "day"];
    const indoor = m === "inside" || m === "dawn" || m === "hold" || m === "banquet";
    for (const a of C.actors) {
      const camL: V3 = [(cam.position.x - a.at[0]) / a.S, (cam.position.y - a.at[1]) / a.S, (cam.position.z - a.at[2]) / a.S];
      const toCam = cam.position.clone().sub(new THREE.Vector3(...a.at)).setY(0).normalize();
      const lightDir = (indoor && lamps[0].intensity > 0 ? lamps[0].position.clone().sub(new THREE.Vector3(...a.at)).normalize().addScaledVector(toCam, 1.1).add(new THREE.Vector3(0, 0.4, 0)).normalize().toArray() : indoor ? [0.3, 0.8, -0.5] : L.sunDir.toArray()) as V3;
      const style = a.style ? { ...a.who.style, ...a.style } : a.who.style;
      const chr = buildCharacter(a.pose, style, { cam: camL, light: lightDir, shadow: SH.color, shadowStrength: SH.strength, shadowLength: m === "noon" ? 0.8 : m === "sunset" ? 1.8 : 1.2, site: SITE[m] });
      if (a.who.hat && a.hat !== false && !(st.place === "banquet" && a.who.hat.kind === "copa")) chr.add(headwear(a.who.hat.kind, a.pose, camL, { color: a.who.hat.color, band: a.who.hat.band }));
      chr.position.set(...a.at); chr.scale.setScalar(a.S); grounded(chr, a.S, a.floor - a.at[1] + 0.03);
      scene.add(chr); actors.push(chr);
    }
  };
}

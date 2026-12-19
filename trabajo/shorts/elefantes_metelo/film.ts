// Los elefantes de Metelo · THE FILM: the approved world of fija.ts plus Panormo and the section (lugares.ts), built once; each frame: camera,
// light, the place on show (the others hidden), rafts, elephants, actors (on their real floor, with their shadows — RULES R1), props, effects.
import * as THREE from "three";
import { setTextureFolder, texturesReady, projectUV } from "../../kit/real_materials";
import { buildCharacter, disposeCharacter } from "../../kit/character/build";
import { type V3 } from "../../kit/character/skeleton";
import { Sea } from "../../kit/sea";
import { mountSky, mountLights } from "./cielo";
import { beach, corral, camp, market, boat, netPoles, sign, M, flatMat } from "./mundo";
import { field, section } from "./lugares";
import { raft, elephant, dolium, scutum, pole, jarGeo, jarMat, lidGeo, loaf, stone, spade, buoy, coin, purse, figBasket, drum, scroll } from "./utileria";
import { headwear } from "./sombreros";
import { cast, type Actor, type Anchor } from "./actuacion";
import { dl } from "./cuerpo";
import { view } from "./camara";
import { mode, filmF, type Mode } from "./pistas";
import { grounded, SHADOW } from "./sombra";
import { SEA, THUMB, MARKET, JAR, RAFT, N as THUMB_N } from "./layout";

setTextureFolder("elefantes_metelo/tex");

/** the site light the cards are painted with, per light */
const SITE: Record<Mode, { color: string; ambient: string }> = {
  morning: { color: "#ffe6c4", ambient: "#d4e0f0" }, noon: { color: "#fff0dc", ambient: "#e0e4ec" }, afternoon: { color: "#ffe0b8", ambient: "#dcdce8" },
  section: { color: "#ffd8b0", ambient: "#d8dce4" }, sunset: { color: "#ffd0a8", ambient: "#e4d8d4" } };

export async function film(scene: THREE.Scene, gl: THREE.WebGLRenderer, cam: THREE.PerspectiveCamera) {
  gl.toneMapping = THREE.NeutralToneMapping; gl.shadowMap.type = THREE.PCFSoftShadowMap; gl.localClippingEnabled = true;
  const skyM = await mountSky(scene, gl, "/sky/kloofendal_48d_partly_cloudy_puresky_2k.hdr");
  const L = mountLights(scene);
  const sea = new Sea(scene, undefined, { rings: 170, sides: 220, radius: 2600 });
  sea.mat.vertexShader = sea.mat.vertexShader.replace("gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0);", `p.y += ${SEA.y.toFixed(3)}; gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0);`); sea.mat.needsUpdate = true;
  // ---- the places ----
  const Bc = beach(), C = corral(), K = camp(), MK = market(), FD = field(), SC = section();
  scene.add(Bc.root, C, K, MK.root, FD.g, SC.g);
  // the market: the last jars on the second stall's shelf; every sign SOLD OUT but the second (LAST JARS, it turns to SOLD OUT on "sola")
  const shelfJars = new THREE.InstancedMesh(jarGeo(), jarMat(), 4); shelfJars.castShadow = shelfJars.receiveShadow = true; MK.root.add(shelfJars);
  let flipG: THREE.Group = new THREE.Group();
  MK.signs.forEach((sg, i) => { if (i === 1) { flipG = new THREE.Group(); flipG.position.copy(sg.position); const a = sign("LAST JARS", 1.4, 0.5, { bg: "#f4e4bc", fg: "#3a1c10" }), b = sign("SOLD OUT", 1.4, 0.5, { bg: "#f0e0b8", fg: "#a01818" });
      a.rotation.y = Math.PI; a.position.z = -0.025; b.position.z = 0.025; flipG.add(a, b); MK.root.add(flipG); }
    else { const so = sign("SOLD OUT", 1.4, 0.5, { bg: "#f0e0b8", fg: "#a01818" }); so.position.copy(sg.position); so.rotation.copy(sg.rotation); MK.root.add(so); }
    sg.visible = false; });
  // ---- pools: rafts and elephants by key, everything else by kind ----
  const raftKeys = ["r0", "f0", "f1", "f2", "rb", "rs", "l0", "l1", "sx", ...Array.from({ length: 8 }, (_, i) => `c${i}`)];
  const rafts = new Map(raftKeys.map((k) => { const r = raft(); r.corral(1); scene.add(r.g); return [k, r] as const; }));
  const eleKeys = ["hero", "fe0", "fe1", "fe2", "k0", "k1", "k2", "k3", "w0", "w1", "sx", "le0", "le1", ...Array.from({ length: 8 }, (_, i) => `ce${i}`)];
  const eles = new Map(eleKeys.map((k) => { const e = elephant(); scene.add(e.g); return [k, e] as const; }));
  const jars = Array.from({ length: 14 }, () => { const d = dolium(true); scene.add(d.g);
    const ck = new THREE.Mesh(new THREE.PlaneGeometry(0.34, 0.5), new THREE.MeshBasicMaterial({ map: crackTex(), transparent: true, depthWrite: false, side: THREE.DoubleSide })); ck.position.set(0, 0.55, JAR.r + 0.01); d.g.add(ck); return { ...d, ck }; });
  const poles = [0, 1].map(() => { const p = pole(2.6, 0); scene.add(p); return p; });
  const shields = [0, 1, 2].map(() => { const s = scutum(); scene.add(s); return s; });
  const boats = [boat(4.2, 1.4, 0.62, "#3a6a8a"), boat(3.6, 1.3, 0.55, "#8a4a3a"), boat(4.6, 1.5, 0.66, "#4a7a5a"), boat(4.4, 1.5, 0.64, "#6a4a3a")]; boats.forEach((b) => scene.add(b));
  const tugs = Array.from({ length: 8 }, (_, i) => { const b = boat(6.4, 1.9, 0.75, ["#3a6a8a", "#8a4a3a", "#4a7a5a", "#7a6a3a"][i % 4]); scene.add(b); return b; });
  const towM = new THREE.MeshStandardMaterial({ color: "#b89a64", roughness: 0.9 });
  const tows = tugs.map(() => { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 1, 6), towM); scene.add(m); return m; });
  const ramps = [0, 1, 2].map(() => { const g = new THREE.Group(), P = M.planks(); for (let k = 0; k < 7; k++) { const b = new THREE.Mesh(new THREE.BoxGeometry(1, 0.06, 1 / 7 - 0.01), P); b.position.z = -0.5 + (k + 0.5) / 7; b.castShadow = b.receiveShadow = true; g.add(b); }
    const rail = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 1), M.wood()); for (const s of [-0.5, 0.5]) { const r = rail.clone(); r.position.set(s, -0.04, 0); g.add(r); } scene.add(g); return g; });
  const ropeM = new THREE.MeshStandardMaterial({ color: "#c8aa70", roughness: 0.9 });
  const ropeSeg = Array.from({ length: 60 }, () => { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 1, 5), ropeM); m.castShadow = true; scene.add(m); return m; });
  const props = {
    loaf: loaf(), stone: stone(), basket: figBasket(), scroll: scroll(), purse: purse(), drum: drum(false), bets: drum(true), buoy: buoy(), net: netPoles(),
    lid: new THREE.Mesh(lidGeo(), flatMat("#9a6448", 0.85)),
    spade: [0, 1, 2].map(() => spade().g), coin: Array.from({ length: 24 }, () => coin()) };
  for (const v of Object.values(props)) for (const o of Array.isArray(v) ? v : [v]) scene.add(o);
  const soilM = M.soil(), clods = Array.from({ length: 60 }, () => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.06, 6, 5), soilM); m.castShadow = true; scene.add(m); return m; });
  const dropW = new THREE.MeshStandardMaterial({ color: "#e8f6ff", roughness: 0.1, transparent: true, opacity: 0.85 }), dropS = new THREE.MeshStandardMaterial({ color: "#d8c090", roughness: 1 });
  const drops = Array.from({ length: 80 }, () => { const m = new THREE.Mesh(new THREE.SphereGeometry(1, 6, 5), dropW); scene.add(m); return m; });
  const ringT = (() => { const cv = document.createElement("canvas"); cv.width = cv.height = 128; const c = cv.getContext("2d")!; c.strokeStyle = "rgba(255,255,255,1)"; c.lineWidth = 6; c.beginPath(); c.arc(64, 64, 56, 0, 7); c.stroke(); const t = new THREE.CanvasTexture(cv); return t; })();
  const rings = Array.from({ length: 4 }, () => { const m = new THREE.Mesh(new THREE.PlaneGeometry(2, 2).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: ringT, transparent: true, depthWrite: false })); m.renderOrder = 3; scene.add(m); return m; });
  // the sun disc (sunset)
  const sunTex = (() => { const cv = document.createElement("canvas"); cv.width = cv.height = 256; const c = cv.getContext("2d")!; const gr = c.createRadialGradient(128, 128, 0, 128, 128, 128);
    gr.addColorStop(0, "rgba(255,250,225,1)"); gr.addColorStop(0.22, "rgba(255,236,180,1)"); gr.addColorStop(0.27, "rgba(255,190,110,0.55)"); gr.addColorStop(1, "rgba(255,150,80,0)"); c.fillStyle = gr; c.fillRect(0, 0, 256, 256); const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t; })();
  const sunDisc = new THREE.Sprite(new THREE.SpriteMaterial({ map: sunTex, transparent: true, depthWrite: false, fog: false })); sunDisc.renderOrder = -5; scene.add(sunDisc);

  projectUV(scene);
  await texturesReady();

  const mood = (m: Mode, f: number) => {
    L.set({ storm: 0, night: 0, wet: 0, flash: 0, clear: 0.4 });
    const day = (az: number, el: number, I: number, sun: string, fill: string, ground: string, fi: number, env: number, fog: string, fd: number, expo: number) => {
      gl.toneMappingExposure = expo; L.aim(az, el); L.sun.color.set(sun); L.sun.intensity = I; L.fill.color.set(fill); L.fill.groundColor.set(ground); L.fill.intensity = fi; scene.environmentIntensity = env; L.fog.color.set(fog); L.fog.density = fd; };
    const warm = m === "sunset" || m === "section";
    if (m === "morning") day(-2.0, 0.5, 4.4, "#ffe4bc", "#b8d4f4", "#c8a880", 1.3, 0.75, "#a8bed6", 0.00024, 1.06);
    else if (m === "noon") day(Math.PI + 0.35, 1.22, 5.0, "#fff2dc", "#c8dcf4", "#d8b088", 1.35, 0.7, "#e8eef2", 0.0008, 1.08);
    else if (m === "afternoon") day(-2.5, 0.36, 4.4, "#ffd8a4", "#b8ccec", "#c8a078", 1.3, 0.72, "#d8c8b8", 0.0004, 1.08);
    else day(-0.85, 0.14, 4.6, "#ffb060", "#c0c4cc", "#c89a70", 1.2, 0.6, "#f0b47c", m === "section" ? 0.0002 : 0.00032, 1.12);
    scene.environment = skyM.env;
    skyM.U.uTint.value.set(warm ? "#ffb070" : m === "afternoon" ? "#fff0dc" : "#eef6ff"); skyM.U.uTintTop.value.set("#a4c0ec"); skyM.U.uGrad.value = warm ? 1 : 0;
    skyM.U.uRot.value = warm ? 4.4 : 1.6; skyM.U.uExpo.value = m === "noon" ? 0.7 : warm ? 0.92 : 0.66;
    const seaOn = m !== "noon" && m !== "section"; sea.mesh.visible = seaOn;
    // the waves' clock runs into 0 at the end of the last shot (1724 is a cut): the loop seam shows the same sea
    if (seaOn) sea.update((f >= 1724 ? f - (THUMB_N) : f) / 30, cam, { sun: L.sunDir, sunCol: L.sun.color, near: warm ? "#1a5a7a" : "#178890", far: warm ? "#2a6a96" : "#2a7aa0", sky: warm ? "#e8a464" : "#8ab8e0", horizon: warm ? "#ffcc90" : "#dcecf4",
      crest: warm ? "#4a7a96" : "#5ac8c0", foam: "#f4fbff", stroke: warm ? 0.08 : 0.2, sunGlint: 0.7, fog: warm ? "#f0b47c" : "#dde6ee", fogD: [500, 2600], warm: warm ? 0.45 : 0 });
  };

  let actors: THREE.Object3D[] = [];
  return (fIn: number) => {
    const f = fIn === THUMB ? 20 : filmF(fIn), v = view(fIn), m: Mode = fIn === THUMB ? "morning" : mode(f);
    cam.position.set(v[0], v[1], v[2]); cam.fov = v[6]; cam.near = 0.05; cam.far = 6000; cam.updateProjectionMatrix(); cam.lookAt(v[3], v[4], v[5]);
    if (v[7]) cam.rotateZ((v[7] * Math.PI) / 180); cam.updateMatrixWorld();
    skyM.dome.position.copy(cam.position);
    const C0 = cast(fIn), st = C0.st;
    mood(m, f);
    const fwd = new THREE.Vector3(); cam.getWorldDirection(fwd); const r = st.place === "strait" ? 60 : st.place === "section" ? 14 : 18;
    const focus = cam.position.clone().addScaledVector(new THREE.Vector3(fwd.x, 0, fwd.z).normalize(), Math.min(r * 0.6, st.place === "strait" ? 40 : 10)); focus.y = 0; L.fit(focus, r);
    sunDisc.visible = m === "sunset" || m === "section"; if (sunDisc.visible) { const D = 1200; sunDisc.position.copy(cam.position).addScaledVector(L.sunDir, D); sunDisc.scale.setScalar(2 * D * Math.tan((cam.fov * Math.PI) / 360) * 0.16); }
    // ---- places ----
    const pl = st.place; Bc.root.visible = pl === "beach" || pl === "strait" || pl === "section"; C.visible = K.visible = pl === "beach"; MK.root.visible = pl === "market"; FD.g.visible = pl === "field"; SC.g.visible = pl === "section";
    if (pl === "field") FD.tick(f);
    Bc.birds.forEach((b, i) => b.children.forEach((w) => (w.rotation.z = (w.position.x > 0 ? 1 : -1) * (0.35 + 0.3 * Math.sin(f * 0.4 + i * 1.7)))));
    if (st.market) { const o = new THREE.Object3D(), s0 = MK.shelves[3]; for (let k = 0; k < st.market.lastJars; k++) { o.position.set(s0.x, s0.y, s0.z - 0.6 + k * 0.9); o.scale.setScalar(0.5); o.rotation.set(0, k, 0); o.updateMatrix(); shelfJars.setMatrixAt(k, o.matrix); }
      shelfJars.count = st.market.lastJars; shelfJars.instanceMatrix.needsUpdate = true; flipG.rotation.y = st.market.flip * Math.PI; }
    // ---- rafts ----
    for (const R of rafts.values()) R.g.visible = false;
    for (const rs of st.rafts) { const R = rafts.get(rs.key); if (!R) continue; R.g.visible = true; R.g.position.set(...rs.pos); R.g.rotation.order = "YXZ"; R.g.rotation.set(0, rs.yaw, rs.roll ?? 0);
      R.build(rs.earth, rs.br, rs.fence); R.deck.visible = rs.deck !== false; const fr = rs.frame ?? 1; R.frame.visible = fr > 0.01; R.frame.position.y = (1 - fr) * 0.9; }
    const jm = jarMat(); jm.emissive.set("#ffe0b0"); jm.emissiveIntensity = st.section ? 0.6 * st.section.glow : 0;
    if (st.section) { const sx = rafts.get("sx")!; SC.tick(f, cam, st.section.depth, sx.g.position, st.section.rise > 0.05 ? 1 : 0); }
    // ---- elephants ----
    for (const E of eles.values()) E.g.visible = false;
    for (const es of st.eles) { const E = eles.get(es.key); if (!E) continue; E.g.visible = true; E.g.position.set(...es.pos); E.g.rotation.set(0, 0, 0); E.pose(es.pose); E.dress(!!es.dress); E.face(cam.position, es.d, es.roll ?? 0); E.g.updateMatrixWorld(true); }
    const eleP = (key: string, part: "neck" | "trunk" | "flank") => { const E = eles.get(key)!; if (part === "neck") return E.neck(); if (part === "trunk") return E.trunkTip();
      E.card.updateMatrixWorld(true); return E.card.localToWorld(new THREE.Vector3(0.2, 1.55, 0.05)); };
    // ---- loose jars ----
    jars.forEach((j, i) => { const s = st.jars[i]; j.g.visible = !!s; if (!s) return; j.g.position.set(...s.pos); j.g.rotation.set(0, Math.atan2(cam.position.x - s.pos[0], cam.position.z - s.pos[2]) + (s.spin ?? 0), s.tilt ?? 0);
      j.setLid(s.lid); j.ck.visible = (s.crack ?? 0) > 0.01; (j.ck.material as THREE.MeshBasicMaterial).opacity = s.crack ?? 0; });
    // ---- poles, shields, boats, tugs, ramps ----
    poles.forEach((p, i) => { const s = st.poles[i]; p.visible = !!s; if (!s) return; const a = new THREE.Vector3(...s.a), b = new THREE.Vector3(...s.b), d = b.clone().sub(a); p.position.copy(a); p.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize()); p.scale.set(1, d.length() / 2.6, 1); });
    shields.forEach((s, i) => { const q = st.shields[i]; s.visible = !!q; if (!q) return; s.position.set(...q.pos); s.rotation.set(-0.15, q.yaw + Math.atan2(cam.position.x - q.pos[0], cam.position.z - q.pos[2]), 0); });
    boats.forEach((b, i) => { const q = st.boats[i]; b.visible = !!q; if (!q) return; b.position.set(...q.pos); b.rotation.order = "YXZ"; b.rotation.set(q.pitch ?? 0, q.yaw, q.roll ?? 0); });
    tugs.forEach((b, i) => { const q = st.tugs[i]; b.visible = !!q; tows[i].visible = !!q?.tow; if (!q) return; b.position.set(...q.pos); b.rotation.set(0, q.yaw, 0);
      if (q.tow) { const a = new THREE.Vector3(...q.tow[0]), c = new THREE.Vector3(...q.tow[1]), d = c.clone().sub(a); tows[i].position.copy(a).addScaledVector(d, 0.5); tows[i].scale.y = d.length(); tows[i].quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); } });
    ramps.forEach((g, i) => { const q = st.ramps[i]; g.visible = !!q; if (!q) return; const a = new THREE.Vector3(...q.a), b = new THREE.Vector3(...q.b), d = b.clone().sub(a); g.position.copy(a).addScaledVector(d, 0.5);
      g.rotation.set(0, 0, 0); g.lookAt(b); g.scale.set(q.w, 1, d.length()); });
    // ---- props ----
    const used: Record<string, number> = {};
    for (const o of [props.loaf, props.stone, props.basket, props.scroll, props.purse, props.drum, props.bets, props.buoy, props.net, props.lid, ...props.spade, ...props.coin]) o.visible = false;
    for (const p of st.props) { const k = p.kind, n = used[k] ?? 0; used[k] = n + 1; const o = (k === "spade" ? props.spade[n] : k === "coin" ? props.coin[n] : n === 0 ? props[k] : undefined) as THREE.Object3D | undefined; if (!o) continue;
      o.visible = true; o.position.set(...p.pos); o.rotation.order = "YXZ"; if (p.rot) o.rotation.set(p.rot[0], p.rot[1], p.rot[2]); else o.rotation.set(0, Math.atan2(cam.position.x - p.pos[0], cam.position.z - p.pos[2]), 0); o.scale.setScalar(p.s ?? 1);
      if (k === "spade" && p.rot) o.rotation.set(p.rot[0], p.rot[1], 0); }
    // ---- pours of earth, drops, rings ----
    let ci = 0; for (const c of clods) c.visible = false;
    for (const p of st.pours) { const a = new THREE.Vector3(...p.a), b = new THREE.Vector3(...p.b), T = p.t, vy = (b.y - a.y + 4.9 * T * T) / T;
      for (let i = 0; i < 12 && ci < clods.length; i++, ci++) { const t = ((f * 0.1 + i / 12) % 1) * T, c = clods[ci]; c.visible = true; c.position.set(a.x + (b.x - a.x) * (t / T), a.y + vy * t - 4.9 * t * t, a.z + (b.z - a.z) * (t / T)); c.scale.setScalar(0.7 + 0.5 * ((i * 7) % 3) / 2); } }
    const sandy = f >= 562 && f < 1328;
    drops.forEach((d, i) => { const q = st.drops[i]; d.visible = !!q; if (!q) return; d.position.set(...q.pos); d.scale.setScalar(q.s); d.material = sandy ? dropS : dropW; });
    rings.forEach((g, i) => { const q = st.rings[i]; g.visible = !!q && q.a > 0.01; if (!q) return; g.position.set(...q.pos); g.scale.setScalar(q.r); (g.material as THREE.MeshBasicMaterial).opacity = 0.7 * q.a; });

    // ---- acting ----
    for (const a of actors) { scene.remove(a); disposeCharacter(a); } actors = [];
    const SH = SHADOW[m === "sunset" || m === "section" ? "dawn" : "day"], byKey = new Map<string, Actor>();
    for (const a of C0.actors) {
      // a hand laid on an elephant: the point on the card, pulled back to the arm's reach
      if (a.touch) { const t = a.touch, w = eleP(t.ele, t.part).add(new THREE.Vector3(...(t.off ?? [0, 0, 0]))), side = t.side === "R" ? 1 : -1;
        const sh = new THREE.Vector3(...a.pose.hips).add(new THREE.Vector3(...dl(a.pose.turn, side * 0.235, 0.97, 0))).multiplyScalar(a.S).add(new THREE.Vector3(...a.at));
        const d = w.clone().sub(sh), mx = 1.08 * a.S; if (d.length() > mx) w.copy(sh).addScaledVector(d.normalize(), mx);
        const loc: V3 = [(w.x - a.at[0]) / a.S, (w.y - a.at[1]) / a.S, (w.z - a.at[2]) / a.S], cur = t.side === "R" ? a.pose.handR : a.pose.handL;
        const nh: V3 = [cur[0] + (loc[0] - cur[0]) * t.k, cur[1] + (loc[1] - cur[1]) * t.k, cur[2] + (loc[2] - cur[2]) * t.k]; if (t.side === "R") a.pose.handR = nh; else a.pose.handL = nh; }
      byKey.set(a.key, a);
      const camL: V3 = [(cam.position.x - a.at[0]) / a.S, (cam.position.y - a.at[1]) / a.S, (cam.position.z - a.at[2]) / a.S];
      const style = a.style ? { ...a.who.style, ...a.style } : a.who.style;
      const chr = buildCharacter(a.pose, style, { cam: camL, light: L.sunDir.toArray() as V3, shadow: SH.color, shadowStrength: SH.strength, shadowLength: m === "noon" ? 0.7 : m === "sunset" ? 1.8 : 1.2, site: SITE[m] });
      if (a.who.hat && a.hat !== false) chr.add(headwear(a.who.hat.kind, a.pose, camL, { color: a.who.hat.color, band: a.who.hat.band }));
      chr.position.set(...a.at); chr.scale.setScalar(a.S); grounded(chr, a.S, a.floor - a.at[1] + 0.03);
      scene.add(chr); actors.push(chr);
    }
    // ---- ropes: through their anchors, a little sag between each pair ----
    let ri = 0; for (const s of ropeSeg) s.visible = false;
    const anc = (q: Anchor): THREE.Vector3 | null => { if (Array.isArray(q)) return new THREE.Vector3(...q); if ("ele" in q) return eleP(q.ele, q.part);
      const a = byKey.get(q.actor); if (!a) return null; const h = q.side === "R" ? a.pose.handR : a.pose.handL; return new THREE.Vector3(a.at[0] + h[0] * a.S, a.at[1] + h[1] * a.S, a.at[2] + h[2] * a.S); };
    for (const rope of st.ropes) { const pts = rope.map(anc).filter((p): p is THREE.Vector3 => !!p);
      for (let i = 0; i < pts.length - 1; i++) { const a = pts[i], b = pts[i + 1], mid = a.clone().lerp(b, 0.5); mid.y -= Math.min(0.25, a.distanceTo(b) * 0.06);
        for (const [p, q] of [[a, mid], [mid, b]]) { const s = ropeSeg[ri++]; if (!s) break; const d = q.clone().sub(p); s.visible = true; s.position.copy(p).addScaledVector(d, 0.5); s.scale.set(1, d.length(), 1); s.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); } } }
    void MARKET; void RAFT;
  };
}

/** a crack in the clay: a dark zigzag (row 7, the jars that knocked together) */
function crackTex() { const cv = document.createElement("canvas"); cv.width = 128; cv.height = 192; const c = cv.getContext("2d")!; c.strokeStyle = "#2a1610"; c.lineWidth = 5; c.lineJoin = "round";
  c.beginPath(); c.moveTo(64, 0); c.lineTo(52, 40); c.lineTo(74, 70); c.lineTo(58, 110); c.lineTo(80, 150); c.lineTo(66, 192); c.stroke(); c.lineWidth = 3; c.beginPath(); c.moveTo(74, 70); c.lineTo(100, 84); c.stroke();
  const t = new THREE.CanvasTexture(cv); return t; }

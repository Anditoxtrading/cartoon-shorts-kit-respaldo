// Los elefantes de Metelo · THE SET STILLS (stop 3): the whole world built once, lit three ways.
// 9100 the hook (morning, the Sicilian beach): an elephant eats branches inside the floating corral (earth, brush and a log fence on
//      planks over rows of clay jars); the general on the raft pats its flank; legionaries on the shore push off with long poles;
//      other rafts already out on the turquoise strait, the blue mountains of Italy beyond.
// 9101 noon, the hill-town market: the general pays a fat merchant at a jar stall; legionaries carry jars away down the lane;
//      shelves of jars; JARS signs, and up the lane a stall already SOLD OUT.
// 9102 sunset on the strait: from beside a raft, the elephant eating in its corral; the rowing boat that tows it, the general standing
//      in it; a line of rafts behind, each with its elephant; the sun low and warm.
import * as THREE from "three";
import { inkOutline } from "../../kit/ink";
import { setTextureFolder, texturesReady, projectUV } from "../../kit/real_materials";
import { buildCharacter } from "../../kit/character/build";
import { type V3, type Face } from "../../kit/character/skeleton";
import { Sea } from "../../kit/sea";
import { mountSky, mountLights } from "./cielo";
import { beach, corral, camp, market, boat, netPoles, sign, branches } from "./mundo";
import { raft, elephant, dolium, scutum, pole, jarGeo, jarMat, type ElePose } from "./utileria";
import { headwear } from "./sombreros";
import { GENERAL, LEGION, MERCADERES, CUIDADORES, type Who } from "./reparto";
import { stance, seated } from "./cuerpo";
import { D_SCALE, SEA, HOOK_RAFT, CROSS, MARKET, marketY, groundY, RAFT_L, RAFT_W, BOAT, JAR } from "./layout";
import { grounded, SHADOW } from "./sombra";

setTextureFolder("elefantes_metelo/tex");

type Mode = "morning" | "noon" | "sunset";
type View = { pos: V3; at: V3; fov: number; focus: V3; r: number; mode: Mode };
type Pose = "stand" | "sit";
type Put = { who: Who; at: [number, number]; y?: number; pose?: Pose; seat?: number; face?: Partial<Face>; off?: number; head?: number; lean?: [number, number];
  hand?: (loc: (p: THREE.Vector3) => V3) => Record<string, unknown> };

export async function film(scene: THREE.Scene, gl: THREE.WebGLRenderer, cam: THREE.PerspectiveCamera) {
  gl.toneMapping = THREE.NeutralToneMapping; gl.shadowMap.type = THREE.PCFSoftShadowMap;
  const skyM = await mountSky(scene, gl, "/sky/kloofendal_48d_partly_cloudy_puresky_2k.hdr");
  const skyS = await mountSky(scene, gl, "/sky/spruit_sunrise_2k.hdr");
  const L = mountLights(scene);
  const sea = new Sea(scene, undefined, { rings: 170, sides: 220, radius: 2600 });
  sea.mat.vertexShader = sea.mat.vertexShader.replace("gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0);", `p.y += ${SEA.y.toFixed(3)}; gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0);`); sea.mat.needsUpdate = true;
  // the places
  const B = beach(), C = corral(), K = camp(), MK = market();
  scene.add(B.root, C, K, MK.root);
  // a few fishing boats drawn up on the sand and nets drying; the little boat of rows 4-5 at the water
  const boats = [boat(4.2, 1.4, 0.62, "#3a6a8a"), boat(3.6, 1.3, 0.55, "#8a4a3a"), boat(4.6, 1.5, 0.66, "#4a7a5a")];
  [[BOAT.x, BOAT.z, 0.3], [-9, -2.5, 1.2], [16, -4.2, 2.0]].forEach(([x, z, r], i) => { boats[i].position.set(x, groundY(x, z) - 0.12, z); boats[i].rotation.set(0.06 * (i - 1), r, 0.12 * (i ? 1 : 0)); scene.add(boats[i]); });
  { const n = netPoles(); n.position.set(-13, groundY(-13, -6), -6); n.rotation.y = 0.4; scene.add(n); }
  // the hook raft and its elephant; the rafts out on the water
  const R0 = raft(); R0.corral(1); scene.add(R0.g);
  const E0 = elephant(); scene.add(E0.g); const twig = branches(0.42); scene.add(twig);
  const rafts = Array.from({ length: CROSS.n }, () => { const r = raft(); r.corral(1); scene.add(r.g); return r; });
  const eles = rafts.map(() => { const e = elephant(); scene.add(e.g); return e; });
  const tugs = rafts.map((_, i) => { const b = boat(6.4, 1.9, 0.75, ["#3a6a8a", "#8a4a3a", "#4a7a5a", "#7a6a3a"][i % 4]); scene.add(b); return b; });
  const towM = new THREE.MeshStandardMaterial({ color: "#b89a64", roughness: 0.9 });
  const tows = rafts.map(() => { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 1, 6), towM); scene.add(m); return m; });
  // the offshore rafts in the hook (three, smaller, further out)
  const far = [0, 1, 2].map(() => { const r = raft(); r.corral(1); scene.add(r.g); const e = elephant(); scene.add(e.g); const b = boat(5.2, 1.6, 0.7, "#5a6a7a"); scene.add(b); return { r, e, b }; });
  // the punting poles of the hook, the shields; the market's jars (shelves: instanced) and the carried jars
  const poles = [0, 1, 2, 3].map(() => { const p = pole(2.6, 0); scene.add(p); return p; });
  const shields = [0, 1, 2].map(() => { const s = scutum(); scene.add(s); return s; });
  const shelfJars = new THREE.InstancedMesh(jarGeo(), jarMat(), MK.shelves.length * 5); { const o = new THREE.Object3D(); let c = 0;
    MK.shelves.forEach((s, i) => { const house = Math.floor(i / 3); const n = house === 1 ? (i % 3 === 0 ? 3 : i % 3 === 1 ? 2 : 0) : 0; for (let k = 0; k < n; k++) { o.position.set(s.x, s.y, s.z - s.w / 2 + (k + 0.5) * (s.w / n)); o.scale.setScalar(0.5); o.rotation.set(0, k, 0); o.updateMatrix(); shelfJars.setMatrixAt(c++, o.matrix); } });
    shelfJars.count = c; shelfJars.castShadow = shelfJars.receiveShadow = true; scene.add(shelfJars); }
  const groundJars = Array.from({ length: 10 }, () => { const d = dolium(true); scene.add(d.g); return d; });
  const carried = [0, 1].map(() => { const d = dolium(true); d.g.scale.setScalar(0.6); scene.add(d.g); return d; });
  // SOLD OUT on the stalls up the lane (row 6 gag)
  MK.signs.forEach((sg, i) => { { const so = i === 1 ? sign("LAST JARS", 1.4, 0.5, { bg: "#f4e4bc", fg: "#3a1c10" }) : sign("SOLD OUT", 1.4, 0.5, { bg: "#f0e0b8", fg: "#a01818" }); so.position.copy(sg.position); so.rotation.copy(sg.rotation); so.position.y -= 0.02; MK.root.add(so); sg.visible = false; } });
  const purse = new THREE.Group(); { const bag = new THREE.Mesh(new THREE.SphereGeometry(0.085, 14, 10), new THREE.MeshStandardMaterial({ color: "#7a4a26", roughness: 0.8 })); bag.scale.set(1, 1.15, 0.9); purse.add(bag);
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.04, 0.06, 10), bag.material); neck.position.y = 0.1; purse.add(neck); inkOutline(purse, { width: 0.008, min: 1.2, max: 3 }); scene.add(purse); }
  projectUV(scene);
  await texturesReady();

  const X = MARKET.x, Z = MARKET.z, R0P = new THREE.Vector3(HOOK_RAFT.x, 0, HOOK_RAFT.z + 2.4);
  const RX = CROSS.x, RZ = CROSS.z;
  const views: Record<number, View> = {
    9100: { pos: [-4.9, groundY(-4.9, -5.4) + 2.3, -5.4], at: [0.6, 1.15, 4.0], fov: 56, focus: [0, 0.5, 3], r: 18, mode: "morning" },
    9101: { pos: [X - 0.2, marketY(Z + 5.4 - 8) + 1.3, Z + 5.4 - 8], at: [X - 1.8, marketY(Z + 5.4 + 1) + 0.9, Z + 5.4 + 1], fov: 60, focus: [X, 1, Z + 8], r: 16, mode: "noon" },
    9102: { pos: [RX - 63, 10, RZ - CROSS.dz * 7 - 19], at: [RX - 55, 0, RZ - CROSS.dz * 6.3], fov: 60, focus: [RX - CROSS.dx * 5, 0.5, RZ - CROSS.dz * 5.5], r: 75, mode: "sunset" },
  };
  const mood = (m: Mode) => {
    L.set({ storm: 0, night: 0, wet: 0, flash: 0, clear: 0.4 });
    if (m === "morning") { gl.toneMappingExposure = 1.06; L.aim(-2.0, 0.5); L.sun.color.set("#ffe4bc"); L.sun.intensity = 4.4; L.fill.color.set("#b8d4f4"); L.fill.groundColor.set("#c8a880"); L.fill.intensity = 1.3; scene.environmentIntensity = 0.75; L.fog.color.set("#a8bed6"); L.fog.density = 0.00024; }
    else if (m === "noon") { gl.toneMappingExposure = 1.08; L.aim(Math.PI + 0.35, 1.22); L.sun.color.set("#fff2dc"); L.sun.intensity = 5.0; L.fill.color.set("#c8dcf4"); L.fill.groundColor.set("#d8b088"); L.fill.intensity = 1.35; scene.environmentIntensity = 0.7; L.fog.color.set("#e8eef2"); L.fog.density = 0.0008; }
    else { gl.toneMappingExposure = 1.12; L.aim(-0.85, 0.14); L.sun.color.set("#ffb060"); L.sun.intensity = 4.6; L.fill.color.set("#c0c4cc"); L.fill.groundColor.set("#c89a70"); L.fill.intensity = 1.2; scene.environmentIntensity = 0.6; L.fog.color.set("#f0b47c"); L.fog.density = 0.00032; }
    skyM.dome.visible = true; skyS.dome.visible = false; scene.environment = skyM.env;
    skyM.U.uTint.value.set(m === "sunset" ? "#ffb070" : "#eef6ff"); skyM.U.uTintTop.value.set("#a4c0ec"); skyM.U.uGrad.value = m === "sunset" ? 1 : 0; skyM.U.uRot.value = m === "sunset" ? 4.4 : 1.6; skyM.U.uExpo.value = m === "noon" ? 0.7 : m === "sunset" ? 0.92 : 0.64; skyS.U.uTint.value.set("#ffe8d0"); skyS.U.uRot.value = 3.3; skyS.U.uExpo.value = 0.7;
    sea.mesh.visible = m !== "noon";
    sea.update(1.3, cam, { sun: L.sunDir, sunCol: L.sun.color, near: m === "sunset" ? "#1a5a7a" : "#178890", far: m === "sunset" ? "#2a6a96" : "#2a7aa0", sky: m === "sunset" ? "#e8a464" : "#8ab8e0", horizon: m === "sunset" ? "#ffcc90" : "#dcecf4", crest: m === "sunset" ? "#4a7a96" : "#5ac8c0", foam: "#f4fbff", stroke: m === "sunset" ? 0.08 : 0.2, sunGlint: m === "sunset" ? 0.7 : 0.7, fog: m === "sunset" ? "#f0b47c" : "#dde6ee", fogD: [500, 2600], warm: m === "sunset" ? 0.45 : 0 });
    B.root.visible = C.visible = K.visible = m !== "noon"; MK.root.visible = shelfJars.visible = m === "noon";
  };
  const sunTex = (() => { const cv = document.createElement("canvas"); cv.width = cv.height = 256; const c = cv.getContext("2d")!; const gr = c.createRadialGradient(128, 128, 0, 128, 128, 128);
    gr.addColorStop(0, "rgba(255,250,225,1)"); gr.addColorStop(0.22, "rgba(255,236,180,1)"); gr.addColorStop(0.27, "rgba(255,190,110,0.55)"); gr.addColorStop(1, "rgba(255,150,80,0)"); c.fillStyle = gr; c.fillRect(0, 0, 256, 256); const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t; })();
  const sunDisc = new THREE.Sprite(new THREE.SpriteMaterial({ map: sunTex, transparent: true, depthWrite: false, fog: false })); sunDisc.renderOrder = -5; scene.add(sunDisc);

  /** place a raft on the water at (x, z) with heading ry, an elephant on it (local mark ex, ez), posed */
  const EAT: ElePose = { legs: [0.04, -0.03, -0.05, 0.03], head: 0.12, trunk: 1.05, trunkUp: 0.18, ear: 0.25, eye: "happy", tail: 0.15 };
  const putRaft = (r: ReturnType<typeof raft>, e: ReturnType<typeof elephant>, x: number, z: number, ry: number, d: 1 | -1, pose: ElePose = EAT, ex = 0.2, ez = 0) => {
    r.g.position.set(x, SEA.y + 0.02, z); r.g.rotation.set(0, ry, 0); r.g.updateMatrixWorld(true);
    const p = r.g.localToWorld(new THREE.Vector3(ex, r.floorY(0, 0), ez)); e.g.position.copy(p); e.pose(pose); e.face(cam.position, d); };
  /** a tug boat ahead of a raft along its heading, with the tow line */
  const putTug = (b: THREE.Object3D, tow: THREE.Mesh | null, r: ReturnType<typeof raft>, ahead: number) => {
    const fw = new THREE.Vector3(0, 0, 1).applyQuaternion(r.g.quaternion), bp = r.g.position.clone().addScaledVector(fw, RAFT_L / 2 + ahead);
    b.position.set(bp.x, SEA.y - 0.3, bp.z); b.rotation.set(0, r.g.rotation.y, 0);
    if (tow) { const a = r.g.position.clone().addScaledVector(fw, RAFT_L / 2 - 0.1).setY(0.45), c = bp.clone().addScaledVector(fw, -2.0).setY(0.35), dd = c.clone().sub(a); tow.position.copy(a).addScaledVector(dd, 0.5); tow.scale.y = dd.length(); tow.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dd.normalize()); } };

  // ---------- 9100 marks ----------
  // the four legionaries in the two bottom corners of the hook, so the raft and its jars stay clear in the middle
  const SOL: [number, number][] = (() => { const v = views[9100], f = new THREE.Vector3(v.at[0] - v.pos[0], 0, v.at[2] - v.pos[2]).normalize(), r = new THREE.Vector3(-f.z, 0, f.x);
    return ([[5.4, -1.3], [6.6, -0.95], [5.6, 1.3], [6.9, 1.0]] as const).map(([d, o]) => [v.pos[0] + f.x * d + r.x * o, v.pos[2] + f.z * d + r.z * o] as [number, number]); })();
  // ---------- 9101 marks ----------
  const stallZ = Z - 4 + 6.6 * 1 + 2.9; // the second stall on the left, its middle
  const GEN_M: [number, number] = [X - MARKET.w / 2 + 2.25, stallZ - 1.1], MERCH: [number, number] = [X - MARKET.w / 2 + 0.85, stallZ - 0.4];
  const PURSE = new THREE.Vector3((GEN_M[0] + MERCH[0]) / 2 + 0.05, marketY(stallZ) + 0.62, (GEN_M[1] + MERCH[1]) / 2 - 0.15);
  // ---------- 9102 marks: the general standing in the tug of raft 0, rowers seated ----------
  const puts: Record<number, Put[]> = {
    9100: [
      { who: LEGION[0], at: SOL[0], off: 0.5, face: { eyes: "O", mouth: "o", brows: { ang: 0.25, height: 0.06 } }, hand: () => ({ handR: [0.95, 1.55, 0.35], handL: [-0.7, 0.35, 0.25] }) },
      { who: LEGION[1], at: SOL[1], off: -0.6, lean: [-0.06, 0], face: { eyes: "arc", mouth: "laugh", mouthOpen: 0.7 }, hand: () => ({ handR: [0.55, 0.75, 0.6], handL: [-0.55, 0.75, 0.6] }) },
      { who: LEGION[2], at: SOL[2], off: -0.8, face: { eyes: "O", mouth: "smile", brows: { ang: 0.1, height: 0.05 } }, hand: () => ({ handR: [0.7, 0.3, 0.25], handL: [-0.9, 1.2, 0.3] }) },
      { who: LEGION[3], at: SOL[3], off: 0.4, face: { eyes: "arc", mouth: "laugh", mouthOpen: 0.6 }, hand: () => ({ handR: [0.5, 1.7, 0.3], handL: [-0.7, 0.4, 0.25] }) },
    ],
    9101: [
      { who: GENERAL, at: GEN_M, off: -0.5, lean: [0, 0.04], face: { eyes: "moon", lid: 0.4, mouth: "smirk", brows: { ang: -0.08, height: 0.04 } }, hand: (loc) => ({ handRAt: loc(PURSE), handL: [-0.7, 0.4, 0.2] }) },
      { who: MERCADERES[0], at: MERCH, off: 0.6, face: { eyes: "arc", mouth: "laugh", mouthOpen: 0.5, brows: { ang: 0.18, height: 0.06 } }, hand: (loc) => ({ handRAt: loc(PURSE.clone().add(new THREE.Vector3(-0.02, 0.1, 0))), handL: [0.7, 1.4, 0.2] }) },
      { who: LEGION[4], at: [X - 0.15, Z + 2.4], off: 0.3, face: { eyes: "O", mouth: "line", brows: { ang: 0.1, height: 0.04 } }, hand: () => ({ handR: [0.4, 2.75, 0.2], handL: [-0.4, 2.75, 0.2] }) },
      { who: LEGION[5], at: [X + 1.3, Z + 6.2], off: -0.3, face: { eyes: "O", mouth: "wavy" }, hand: () => ({ handR: [0.4, 2.75, 0.2], handL: [-0.4, 2.75, 0.2] }) },
      { who: MERCADERES[1], at: [X + MARKET.w / 2 - 0.85, Z + 13.8], off: -0.4, face: { eyes: "O", mouth: "smile" }, hand: () => ({ handR: [0.7, 0.6, 0.3], handL: [-0.7, 0.6, 0.3] }) },
      { who: MERCADERES[2], at: [X - MARKET.w / 2 + 0.85, Z + 20.0], off: 0.4, face: { eyes: "O", mouth: "o", brows: { ang: 0.25, height: 0.07 } }, hand: () => ({ handR: [0.65, 1.6, 0.2], handL: [-0.65, 1.6, 0.2] }) },
    ],
    9102: [],
  };
  let actors: THREE.Object3D[] = [];
  return (f: number) => {
    const v = views[f] ?? views[9100];
    cam.position.set(...v.pos); cam.fov = v.fov; cam.near = 0.05; cam.far = 6000; cam.updateProjectionMatrix(); cam.lookAt(...v.at); cam.updateMatrixWorld();
    for (const s of [skyM, skyS]) s.dome.position.copy(cam.position);
    mood(v.mode); L.fit(new THREE.Vector3(...v.focus), v.r);
    sunDisc.visible = v.mode === "sunset"; if (sunDisc.visible) { const D = 1200; sunDisc.position.copy(cam.position).addScaledVector(L.sunDir, D); sunDisc.scale.setScalar(2 * D * Math.tan((cam.fov * Math.PI) / 360) * 0.16); }
    B.birds.forEach((b, i) => b.children.forEach((w) => (w.rotation.z = (w.position.x > 0 ? 1 : -1) * (0.35 + 0.3 * Math.sin(i * 1.7)))));
    const beachOn = v.mode === "morning", seaOn = v.mode === "sunset", mkOn = v.mode === "noon";
    R0.g.visible = E0.g.visible = twig.visible = beachOn; poles.forEach((p) => (p.visible = false)); shields.forEach((s) => (s.visible = beachOn));
    far.forEach((q) => (q.r.g.visible = q.e.g.visible = q.b.visible = beachOn));
    rafts.forEach((r, i) => { r.g.visible = eles[i].g.visible = tugs[i].visible = tows[i].visible = seaOn; });
    groundJars.forEach((d, i) => (d.g.visible = mkOn && i < 6)); purse.scale.setScalar(1.7); carried.forEach((d) => (d.g.visible = mkOn)); purse.visible = mkOn; purse.position.copy(PURSE);
    boats.forEach((b) => (b.visible = beachOn));
    if (beachOn) {
      { const YAW = HOOK_RAFT.yaw + Math.PI; R0.g.position.set(R0P.x, 0.02, R0P.z); R0.g.rotation.set(0, YAW, 0); R0.g.updateMatrixWorld(true); const c = R0.g.position.clone(), rt = new THREE.Vector3().subVectors(c, cam.position).setY(0).normalize(); const rv = new THREE.Vector3(-rt.z, 0, rt.x);
        const lp = R0.g.worldToLocal(c.clone().addScaledVector(rv, 0.8).addScaledVector(rt, 1.6)); putRaft(R0, E0, R0P.x, R0P.z, YAW, -1, { ...EAT, trunk: 0.35, trunkUp: 0.05, head: 0.05 }, lp.x, lp.z); }
      const tip = E0.trunkTip(); twig.position.copy(tip).add(new THREE.Vector3(0, -0.25, 0)); twig.rotation.set(0.3, 0.6, 0.4);
      far.forEach((q, i) => { putRaft(q.r, q.e, -26 + i * 21, 70 + i * 48, 0.1 - i * 0.08, i % 2 ? 1 : -1); putTug(q.b, null, q.r, 7); });
      // the poles: from each pushing soldier's hands to the raft's near edge
      const edge = (k: number) => R0.g.localToWorld(new THREE.Vector3(-1.6 + k * 1.05, 0.3, -RAFT_L / 2 + 0.05));
      SOL.forEach(([x, z], k) => { const from = new THREE.Vector3(x, groundY(x, z) + 1.0, z), to = edge(k), d = to.clone().sub(from); const p = poles[k]; p.position.copy(from).addScaledVector(d, -0.08); p.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); });
      // two shields stuck in the sand, one leaning on a boat
      [[-6.4, -1.9, 0.1], [4.6, -1.2, -0.2], [9.6, 0.4, 0.5]].forEach(([x, z, r], i) => { shields[i].position.set(x, groundY(x, z) + 0.5, z); shields[i].rotation.set(-0.15, r + Math.atan2(cam.position.x - x, cam.position.z - z), 0); });
    }
    if (seaOn) {
      rafts.forEach((r, i) => { const x = RX - i * CROSS.dx + (i % 2) * 3, z = RZ - i * CROSS.dz; putRaft(r, eles[i], x, z, 0.08, i % 2 ? -1 : 1, { ...EAT, eye: i % 3 ? "happy" : "O", trunk: i % 2 ? 1.05 : 0.6 }); putTug(tugs[i], tows[i], r, 17); });
    }
    if (mkOn) {
      // jars on the ground in front of the stalls, and the two carried on shoulders
      groundJars.forEach((d, i) => { const fg = i >= 3, z = fg ? stallZ - 5.3 + (i - 3) * 0.45 : stallZ + 0.6 + i * 0.85, x = fg ? X - 2.75 - (i - 3) * 0.55 : X - MARKET.w / 2 + 1.25 + (i % 2) * 0.12; d.g.position.set(x, marketY(z), z); d.g.rotation.y = i; d.g.scale.setScalar(i >= 3 ? 0.6 : i % 3 ? 0.8 : 1); d.setLid(i % 2 === 0); });
    }
    for (const a of actors) scene.remove(a); actors = [];
    // the general on the hook raft, beside the elephant, his palm on its flank; and in the tug at sunset
    const extra: Put[] = [];
    if (beachOn) { R0.g.updateMatrixWorld(true); const e = E0.g.position.clone(), rt = new THREE.Vector3().subVectors(e, cam.position).setY(0).normalize(), rv = new THREE.Vector3(-rt.z, 0, rt.x); const gate = R0.g.localToWorld(new THREE.Vector3(0, R0.floorY(0, 0), RAFT_L / 2 - 0.35)); const gp = gate.clone().addScaledVector(rv, -0.95); const tip = E0.trunkTip(); const pat = tip.clone().lerp(gp.clone().setY(tip.y), 0.0).add(new THREE.Vector3(0, 0.12, 0));
      extra.push({ who: GENERAL, at: [gp.x, gp.z], y: gp.y, off: -0.45, lean: [-0.03, 0.02], face: { eyes: "moon", lid: 0.4, mouth: "smirk", brows: { ang: -0.08, height: 0.05 } }, hand: (loc) => ({ handRAt: loc(pat), handL: [-0.75, 1.7, 0.3] }) }); }
    if (seaOn) { const NT = CROSS.n - 1, t = tugs[NT].position, fw = new THREE.Vector3(Math.sin(rafts[NT].g.rotation.y), 0, Math.cos(rafts[NT].g.rotation.y));
      const gp = t.clone().addScaledVector(fw, -1.4); extra.push({ who: GENERAL, at: [gp.x, gp.z], y: 0.25, off: 0.6, face: { eyes: "moon", lid: 0.4, mouth: "smile", brows: { ang: -0.05, height: 0.05 } }, hand: () => ({ handR: [0.75, 1.75, 0.25], handL: [-0.6, 0.45, 0.25] }) });
      [0.4, 1.4].forEach((k, i) => { const rp = t.clone().addScaledVector(fw, k); extra.push({ who: LEGION[6 + i], at: [rp.x, rp.z], y: 0.0, pose: "sit", seat: 1.0, off: i ? -0.9 : 0.9, face: { eyes: "O", mouth: "line" }, hand: () => ({ handR: [0.5, 0.95, 0.7], handL: [-0.5, 0.95, 0.7] }) }); }); }
    if (mkOn) { // the carried jars sit on the shoulders of the two legionaries
      const L4 = puts[9101][2], L5 = puts[9101][3]; for (const [d, P] of [[carried[0], L4], [carried[1], L5]] as const) { const S = D_SCALE * (P.who.style.size ?? 1), tc = cam.position.clone().sub(new THREE.Vector3(P.at[0], 0, P.at[1])).setY(0).normalize(); d.g.position.set(P.at[0] + tc.x * 0.1, marketY(P.at[1]) + 2.7 * S, P.at[1] + tc.z * 0.1); d.g.rotation.set(0, 0, 0.12); } }
    for (const p of [...(puts[f] ?? []), ...extra]) {
      const gy = p.y ?? (v.mode === "noon" ? marketY(p.at[1]) : groundY(p.at[0], p.at[1]));
      const at0 = new THREE.Vector3(p.at[0], gy, p.at[1]), S = D_SCALE * (p.who.style.size ?? 1);
      const loc = (q: THREE.Vector3): V3 => [(q.x - at0.x) / S, (q.y - at0.y) / S, (q.z - at0.z) / S];
      const camL = loc(cam.position), camAz = Math.atan2(cam.position.x - at0.x, cam.position.z - at0.z), turn = camAz + (p.off ?? 0);
      const face = { ...p.who.face, ...(p.face ?? {}) } as Face;
      const extraH = p.hand ? p.hand(loc) : {};
      const common = { turn, lean: p.lean, head: { turn: camAz + 0.05, tilt: 0.03 + (p.head ?? 0) }, handR: [0.72, 0.3, 0.25] as V3, handL: [-0.72, 0.3, 0.25] as V3, face, ...extraH };
      // pushers: both hands on their pole
      const pi = -1;
      if (pi >= 0) { const pp = poles[pi]; pp.updateMatrixWorld(true); const a = pp.localToWorld(new THREE.Vector3(0, 0.55, 0)), b = pp.localToWorld(new THREE.Vector3(0, 1.15, 0)); Object.assign(common, { handRAt: loc(a), handLAt: loc(b) }); }
      const pose = p.pose === "sit" ? seated({ ...common, seat: p.seat ?? 1.0 } as Parameters<typeof seated>[0]) : stance({ at: [0, 0], weight: 1, open: 0.05, ...common } as Parameters<typeof stance>[0]);
      const SH = SHADOW[v.mode === "sunset" ? "dawn" : "day"];
      const ch2 = buildCharacter(pose, p.who.style, { cam: camL, light: L.sunDir.toArray() as V3, shadow: SH.color, shadowStrength: SH.strength, shadowLength: v.mode === "noon" ? 0.7 : v.mode === "sunset" ? 1.8 : 1.2,
        site: v.mode === "morning" ? { color: "#ffe6c4", ambient: "#d4e0f0" } : v.mode === "noon" ? { color: "#fff0dc", ambient: "#e0e4ec" } : { color: "#ffd0a8", ambient: "#ead2c8" } });
      if (p.who.hat) ch2.add(headwear(p.who.hat.kind, pose, camL, { color: p.who.hat.color, band: p.who.hat.band }));
      ch2.position.copy(at0); ch2.scale.setScalar(S); grounded(ch2, S); scene.add(ch2); actors.push(ch2);
    }
  };
}

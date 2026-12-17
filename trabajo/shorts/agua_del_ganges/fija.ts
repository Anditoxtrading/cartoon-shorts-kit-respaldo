// El agua del Ganges · THE SET STILLS (stop 3): the whole world built once, lit three ways.
// 9100 the hook (morning, Apollo Bunder): a water carrier on a crate pours his leather bag into the first silver jar (taller than a man);
//      the king beside it with his silver cup; the steam crane lifts the second jar in a sling over the deck of the black steamer;
//      the third jar waits; water carriers queue; sailors look down from the rail; dhows and hills across the harbour.
// 9101 noon, the council hall in Jaipur: pink arches, jali sun patterns on the marble, the king on his gaddi, three sages on cushions;
//      the old one raises his palm: "no".
// 9102 sunset at sea: on the after deck, the king at the rail with his cup; the three jars lashed under the awning; a sailor with a pipe
//      stares; a servant sprinkles red earth; the sun low over the open sea.
import * as THREE from "three";
import { setTextureFolder, texturesReady, projectUV } from "../../kit/real_materials";
import { buildCharacter } from "../../kit/character/build";
import { type V3, type Face } from "../../kit/character/skeleton";
import { Sea } from "../../kit/sea";
import { mountSky, mountLights } from "./cielo";
import { quay, steamer, crane, harbour, hall, rope } from "./mundo";
import { gangajali, cup, mashak, pour, chain, sling, earthBowl, shrine, crate } from "./utileria";
import { headwear } from "./sombreros";
import { REY, SABIOS, SIRVIENTES, AGUADORES, MARINEROS, type Who } from "./reparto";
import { stance, seated, kneel } from "./cuerpo";
import { D_SCALE, SEA, SHIP, SHIP_SEA, JAR, JAR1, KING_Q, BHISHTI_Q, CRANE, HALL, GADDI, SAGES } from "./layout";
import { grounded, SHADOW } from "./sombra";

setTextureFolder("agua_del_ganges/tex");

type Mode = "morning" | "noon" | "sunset";
type View = { pos: V3; at: V3; fov: number; focus: V3; r: number; mode: Mode };
type Pose = "stand" | "sit" | "kneel";
type Put = { who: Who; at: [number, number]; y?: number; pose?: Pose; face?: Partial<Face>; off?: number; head?: number; lean?: [number, number];
  hand?: (loc: (p: THREE.Vector3) => V3) => Record<string, unknown> };

export async function film(scene: THREE.Scene, gl: THREE.WebGLRenderer, cam: THREE.PerspectiveCamera) {
  gl.toneMapping = THREE.NeutralToneMapping; gl.shadowMap.type = THREE.PCFSoftShadowMap;
  const skyM = await mountSky(scene, gl, "/sky/kloofendal_48d_partly_cloudy_puresky_2k.hdr");
  const skyN = await mountSky(scene, gl, "/sky/kloppenheim_06_puresky_2k.hdr");
  const skyS = await mountSky(scene, gl, "/sky/spruit_sunrise_2k.hdr");
  const L = mountLights(scene);
  const sea = new Sea(scene, undefined, { rings: 170, sides: 220, radius: 2000 });
  sea.mat.vertexShader = sea.mat.vertexShader.replace("gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0);", `p.y += ${SEA.y.toFixed(3)}; gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0);`); sea.mat.needsUpdate = true;
  // the places
  const Q = quay(), H = harbour(), C = crane(), ship = steamer(), ship2 = steamer(), hl = hall();
  C.g.position.set(CRANE.x, 0, CRANE.z); // re-placed by the hook still below
  ship.g.position.set(SHIP.quayX, SEA.y, SHIP.quayZ); ship2.g.position.set(SHIP_SEA.x, SEA.y, SHIP_SEA.z);
  scene.add(Q.g, H.g, C.g, ship.g, ship2.g, hl.g);
  // the jars: 1 on the quay being filled (lid on the ground), 2 in the crane's sling, 3 waiting; and three more on the ship at sea
  const J = [0, 1, 2, 3, 4, 5].map(() => gangajali()); J.forEach((j) => scene.add(j.g));
  const lid1 = J[0].lid; J[0].g.remove(lid1); scene.add(lid1); lid1.scale.setScalar(JAR.s); J[0].set(0, 0.55);
  const sl = sling(); J[1].g.add(sl.g); const ch = chain(); scene.add(ch.im);
  const W = pour(); scene.add(W.g); const bag = mashak(); scene.add(bag.g);
  const bags = [1, 2].map(() => mashak()); bags.forEach((b) => scene.add(b.g));
  const kCup = cup(); scene.add(kCup); const bowl = earthBowl(); scene.add(bowl); const shr = shrine(); scene.add(shr);
  const stand = crate(0.9, BHISHTI_Q.crate, 0.8, "#7a5a3a"); stand.position.set(BHISHTI_Q.x, 0, BHISHTI_Q.z); scene.add(stand);
  // lashing ropes for the jars at sea
  const lash = new THREE.Group(); scene.add(lash);
  projectUV(scene);
  await texturesReady();

  const deckY = SEA.y + SHIP.free;
  const SX = SHIP_SEA.x, SZ = SHIP_SEA.z;
  const views: Record<number, View> = {
    9100: { pos: [-1.3, 1.45, -9.6], at: [4.7, 3.15, 0.8], fov: 68, focus: [0, 1, -3], r: 24, mode: "morning" },
    9101: { pos: [HALL.x + 0.4, 1.5, HALL.z - 2.4], at: [HALL.x - 0.1, 1.75, HALL.z + 6], fov: 70, focus: [HALL.x, 0, HALL.z - 1], r: 15, mode: "noon" },
    9103: { pos: [HALL.x + 0.5, 3.0, HALL.z + 4], at: [HALL.x, 1.0, HALL.z - 8], fov: 80, focus: [HALL.x, 0, HALL.z - 1], r: 15, mode: "noon" },
    9102: { pos: [SX - 22.5, deckY + 1.75, SZ - 1.0], at: [SX - 40, deckY + 1.55, SZ + 3.0], fov: 68, focus: [SX - 32, deckY, SZ + 1], r: 16, mode: "sunset" },
  };
  /** a mark on the floor seen from a still's camera: `depth` metres along the view, `side` metres to the image right */
  const mk = (f: number, depth: number, side: number): [number, number] => { const v = views[f], d = new THREE.Vector2(v.at[0] - v.pos[0], v.at[2] - v.pos[2]).normalize();
    return [v.pos[0] + d.x * depth - d.y * side, v.pos[2] + d.y * depth + d.x * side]; };
  const v3 = (m: [number, number], y: number) => new THREE.Vector3(m[0], y, m[1]);
  const mood = (m: Mode) => {
    L.set({ storm: 0, night: 0, wet: 0, flash: 0, clear: 0.4 });
    if (m === "morning") { gl.toneMappingExposure = 1.08; L.aim(-2.6, 0.5); L.sun.color.set("#ffe2b8"); L.sun.intensity = 4.2; L.fill.color.set("#b8d0f0"); L.fill.groundColor.set("#b0a090"); L.fill.intensity = 1.3; scene.environmentIntensity = 0.75; L.fog.color.set("#dfe4e8"); L.fog.density = 0.0009; }
    else if (m === "noon") { gl.toneMappingExposure = 1.2; L.aim(Math.PI - 0.32, 0.23); L.sun.color.set("#fff0d8"); L.sun.intensity = 11; L.fill.color.set("#f4c8b0"); L.fill.groundColor.set("#e0a088"); L.fill.intensity = 1.5; scene.environmentIntensity = 0.5; L.fog.color.set("#f0d8c8"); L.fog.density = 0.0004; }
    else { gl.toneMappingExposure = 1.1; L.aim(-1.58, 0.08); L.sun.color.set("#ffa060"); L.sun.intensity = 4.0; L.fill.color.set("#e0c8b4"); L.fill.groundColor.set("#c09080"); L.fill.intensity = 1.35; scene.environmentIntensity = 0.7; L.fog.color.set("#f0b890"); L.fog.density = 0.0006; }
    skyM.dome.visible = m !== "noon"; skyN.dome.visible = m === "noon"; skyS.dome.visible = false;
    scene.environment = m === "noon" ? skyN.env : skyM.env;
    skyM.U.uTint.value.set(m === "sunset" ? "#ffd8a8" : "#eef4ff"); skyM.U.uRot.value = m === "sunset" ? 4.1 : 1.2; skyM.U.uExpo.value = m === "sunset" ? 0.72 : 0.62; skyN.U.uTint.value.set("#fff4e8");
    sea.mesh.visible = m !== "noon";
    sea.update(1.3, cam, { sun: L.sunDir, sunCol: L.sun.color, near: m === "sunset" ? "#123448" : "#1e5a62", far: m === "sunset" ? "#2a4a68" : "#2e6a80", sky: m === "sunset" ? "#c89078" : "#8ab0d0", horizon: m === "sunset" ? "#f8c8a0" : "#dce8f0", crest: m === "sunset" ? "#4a7a98" : "#5ab0b0", foam: "#f4fbff", stroke: 0.2, sunGlint: m === "sunset" ? 1.2 : 0.7, fog: m === "sunset" ? "#f0c0a0" : "#e0e6ea", fogD: [400, 1800], warm: m === "sunset" ? 0.5 : 0 });
    ship.tick(30); ship2.tick(30); C.tick(30); hl.tick(30);
    Q.g.visible = H.g.visible = C.g.visible = ship.g.visible = m === "morning"; hl.g.visible = m === "noon"; ship2.g.visible = m === "sunset";
  };
  ship2.g.traverse((o) => { if (o.userData.awning) o.visible = false; });
  const sunTex = (() => { const cv = document.createElement("canvas"); cv.width = cv.height = 256; const c = cv.getContext("2d")!; const gr = c.createRadialGradient(128, 128, 0, 128, 128, 128);
    gr.addColorStop(0, "rgba(255,250,225,1)"); gr.addColorStop(0.22, "rgba(255,236,180,1)"); gr.addColorStop(0.27, "rgba(255,190,110,0.55)"); gr.addColorStop(1, "rgba(255,150,80,0)"); c.fillStyle = gr; c.fillRect(0, 0, 256, 256); const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t; })();
  const sunDisc = new THREE.Sprite(new THREE.SpriteMaterial({ map: sunTex, transparent: true, depthWrite: false, fog: false })); sunDisc.renderOrder = -5; scene.add(sunDisc);

  // ---------- 9100: the hook on the quay ----------
  const JR = mk(9100, 5.6, -0.3), KG = mk(9100, 5.3, 1.15), BHM = mk(9100, 5.9, -1.6), SV = mk(9100, 6.6, 2.1), JR3 = mk(9100, 8.6, 3.2), QU: [number, number][] = [mk(9100, 8.6, -2.5), mk(9100, 10.8, -2.2)];
  const CRATE_H = 0.55, BH = { x: BHM[0], z: BHM[1], y: CRATE_H };
  stand.position.set(BH.x, 0, BH.z);
  { const cp = mk(9100, 9.2, 3.9); C.g.position.set(cp[0], 0, Math.min(-2.2, cp[1])); }
  const mouth = new THREE.Vector3(JR[0], JAR.s * JAR.mouthY - 0.02, JR[1]);
  // the bag on his shoulder towards the jar, the spout over the mouth
  const toJar = Math.atan2(-(mouth.z - BH.z), mouth.x - BH.x);
  bag.g.position.set(BH.x + (mouth.x - BH.x) * 0.22, BH.y + 1.42, BH.z + (mouth.z - BH.z) * 0.22 + 0.25); bag.g.rotation.set(0, toJar, 0.42);
  const spout = () => { bag.g.updateMatrixWorld(true); return bag.spout.getWorldPosition(new THREE.Vector3()); };
  const crTip = () => C.tip();
  C.aimAt(...mk(9100, 13.5, -0.6)); const hang = () => { const t = crTip(); return new THREE.Vector3(t.x, deckY + 5.6, t.z); };
  const cupAt9100 = () => v3(mk(9100, 5.1, 1.15 + 0.6), 1.45);
  // ---------- 9101: the council ----------
  // ---------- 9102: sunset at sea ----------
  const KS = mk(9102, 5.6, -1.35), JS: [number, number][] = [mk(9102, 13.5, -1.9), mk(9102, 13.2, 0.0), mk(9102, 12.9, 1.9)];
  const cupAt9102 = () => v3(mk(9102, 5.4, -1.35 + 0.6), deckY + 1.4);

  const puts: Record<number, Put[]> = {
    9100: [
      { who: REY, at: KG, off: 0.1, lean: [-0.04, 0.02], face: { eyes: "moon", lid: 0.42, mouth: "smile", brows: { ang: -0.05, height: 0.05 } },
        hand: (loc) => ({ handRAt: loc(cupAt9100()), handL: [-0.7, 0.55, 0.25] }) },
      { who: AGUADORES[0], at: [BH.x, BH.z], y: BH.y, off: -0.3, lean: [0.1, 0.06], face: { eyes: "O", mouth: "smile", brows: { ang: 0.05, height: 0.05 } },
        hand: (loc) => { const s = spout(); return { handRAt: loc(s.clone().add(new THREE.Vector3(0, -0.06, 0))), handL: [-0.62, 1.25, 0.1] }; } },
      { who: SIRVIENTES[0], at: SV, off: 0.2, face: { eyes: "O", mouth: "o", brows: { ang: 0.25, height: 0.07 } }, hand: () => ({ handR: [0.66, 1.7, 0.2], handL: [-0.7, 0.3, 0.25] }) },
      { who: SIRVIENTES[1], at: mk(9100, 8.9, 2.2), off: 0.3, face: { eyes: "O", mouth: "line" }, hand: () => ({ handR: [0.7, 0.9, 0.3], handL: [-0.7, 0.3, 0.25] }) },
      { who: AGUADORES[1], at: QU[0], off: -0.3, face: { eyes: "O", mouth: "smile" }, hand: () => ({ handR: [0.5, 1.35, -0.1], handL: [-0.7, 0.3, 0.25] }) },
      { who: AGUADORES[2], at: QU[1], off: -0.3, face: { eyes: "arc", mouth: "smile" }, hand: () => ({ handR: [0.5, 1.35, -0.1], handL: [-0.7, 0.4, 0.25] }) },
      { who: MARINEROS[0], at: [4.2, 3.0], y: deckY, off: 0.1, face: { eyes: "O", mouth: "o", brows: { ang: 0.2, height: 0.06 } }, hand: () => ({ handR: [0.6, 0.85, 0.55], handL: [-0.6, 0.85, 0.55] }) },
      { who: MARINEROS[1], at: [6.8, 3.0], y: deckY, off: -0.1, face: { eyes: "O", mouth: "wavy" }, hand: () => ({ handR: [0.7, 1.6, 0.2], handL: [-0.6, 0.85, 0.55] }) },
    ],
    9101: [
      { who: REY, at: [GADDI.x, GADDI.z - 0.95], pose: "sit", face: { eyes: "moon", lid: 0.35, mouth: "line", mouthTilt: -0.2, brows: { ang: 0.22, height: 0.06 } }, hand: () => ({ handR: [0.62, 0.45, 0.45], handL: [-0.62, 0.45, 0.45] }) },
      { who: SABIOS[0], at: mk(9101, 2.9, -0.55), off: 0.25, lean: [0.05, 0], face: { eyes: "moon", lid: 0.5, mouth: "line", mouthTilt: -0.3, brows: { ang: -0.22, height: 0.02 } }, hand: () => ({ handL: [-0.95, 2.05, 0.45], handR: [0.6, 0.35, 0.35] }) },
      { who: SABIOS[1], at: mk(9101, 3.9, 1.2), off: -0.2, face: { eyes: "moon", lid: 0.45, mouth: "line", brows: { ang: -0.12, height: 0.03 } }, hand: () => ({ handR: [0.35, 0.85, 0.5], handL: [-0.35, 0.85, 0.5] }) },
      { who: SABIOS[2], at: mk(9101, 5.2, -1.95), off: 0.2, face: { eyes: "O", mouth: "line", brows: { ang: 0.1, height: 0.05 } }, hand: () => ({ handR: [0.3, 0.75, 0.55], handL: [-0.3, 0.75, 0.55] }) },
      { who: SIRVIENTES[2], at: [GADDI.x - 2.4, GADDI.z - 0.6], off: -0.1, face: { eyes: "O", mouth: "line" }, hand: () => ({ handR: [0.65, 0.35, 0.3], handL: [-0.65, 0.35, 0.3] }) },
    ],
    9102: [
      { who: REY, at: KS, y: deckY, off: -0.3, lean: [0.02, -0.03], face: { eyes: "moon", lid: 0.52, mouth: "smile", mouthTilt: 0.1, brows: { ang: 0.12, height: 0.05 } },
        hand: (loc) => ({ handRAt: loc(cupAt9102()), handL: [-0.6, 0.85, 0.5] }) },
      { who: MARINEROS[2], at: mk(9102, 6.8, 1.6), y: deckY, off: 0.2, face: { eyes: "O", mouth: "line", brows: { ang: 0.28, height: 0.08 } }, hand: () => ({ handR: [0.45, 1.6, 0.45], handL: [-0.7, 0.35, 0.25] }) },
      { who: SIRVIENTES[3], at: mk(9102, 9.0, 0.35), y: deckY, off: 0.1, lean: [0.05, 0], face: { eyes: "moon", lid: 0.5, mouth: "smile" }, hand: (loc) => ({ handRAt: loc(bowl.position.clone().add(new THREE.Vector3(0, 0.12, 0))), handLAt: loc(bowl.position.clone().add(new THREE.Vector3(0, 0.5, 0))) }) },
    ],
  };
  let actors: THREE.Object3D[] = [];
  return (f: number) => {
    const v = views[f] ?? views[9100];
    cam.position.set(...v.pos); cam.fov = v.fov; cam.near = 0.05; cam.far = 4000; cam.updateProjectionMatrix(); cam.lookAt(...v.at); cam.updateMatrixWorld();
    for (const s of [skyM, skyN, skyS]) s.dome.position.copy(cam.position);
    mood(v.mode); L.fit(new THREE.Vector3(...v.focus), v.r);
    sunDisc.visible = v.mode === "sunset"; if (sunDisc.visible) { const D = 1200; sunDisc.position.copy(cam.position).addScaledVector(L.sunDir, D); sunDisc.scale.setScalar(2 * D * Math.tan((cam.fov * Math.PI) / 360) * 0.2); }
    const quayOn = v.mode === "morning", seaOn = v.mode === "sunset";
    // the jars
    J[0].g.visible = J[1].g.visible = J[2].g.visible = lid1.visible = ch.im.visible = W.g.visible = bag.g.visible = stand.visible = quayOn;
    bags.forEach((b) => (b.g.visible = quayOn)); J[3].g.visible = J[4].g.visible = J[5].g.visible = seaOn; bowl.visible = shr.visible = lash.visible = seaOn; kCup.visible = v.mode !== "noon";
    if (quayOn) {
      J[0].g.position.set(JR[0], 0, JR[1]); { const lp = mk(9100, 6.4, -1.0); lid1.position.set(lp[0], 0.0, lp[1]); lid1.rotation.set(0, 0, 0); }
      const hp = hang(); J[1].g.position.set(hp.x, hp.y - (JAR.h + 0.9) * JAR.s, hp.z); J[1].g.rotation.z = 0.05; sl.set(new THREE.Vector3(0, JAR.h + 0.9, 0)); J[1].set(0);
      ch.set([crTip(), hp]);
      J[2].g.position.set(JR3[0], 0, JR3[1]); J[2].set(0);
      const s = spout(), dir = new THREE.Vector3(mouth.x - s.x, 0, mouth.z - s.z), t = 0.28, vel = dir.divideScalar(t).setY((mouth.y - s.y + 4.9 * t * t) / t); W.set(s, vel, mouth.y, 17, 1);
      QU.forEach(([x, z], i) => { const b = bags[i]; b.g.position.set(x + 0.15, 1.3, z - 0.35); b.g.rotation.set(0.05, -0.4, 0.15); });
      kCup.position.copy(cupAt9100()).add(new THREE.Vector3(0, 0.02, 0));
    }
    if (seaOn) {
      // the jars lashed in a row under the awning on the after deck; the shrine beside them
      JS.forEach(([x, z], i) => { J[3 + i].g.position.set(x, deckY, z); J[3 + i].set(0); });
      lash.clear(); for (let i = 0; i < 3; i++) { const [jx, z] = JS[i]; const top = new THREE.Vector3(jx, deckY + JAR.s * (JAR.mouthY + 0.32), z), rm = new THREE.MeshStandardMaterial({ color: "#c8aa70", roughness: 0.9 });
        for (const [dx, dz] of [[1.15, 0.6], [-1.15, -0.6], [0.6, -1.15], [-0.6, 1.15]]) lash.add(rope(top, new THREE.Vector3(jx + dx, deckY + 0.04, z + dz), 0.022, rm, -0.15));
        for (const a of [0, 2.1, 4.2]) { const ck = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.16, 0.18), new THREE.MeshStandardMaterial({ color: "#7a5434", roughness: 0.8 })); ck.position.set(jx + Math.cos(a) * 0.6 * JAR.s, deckY + 0.08, z + Math.sin(a) * 0.6 * JAR.s); ck.rotation.y = -a; lash.add(ck); } lash.add(rope(new THREE.Vector3(jx - JAR.r * JAR.s, deckY + 0.87, z), new THREE.Vector3(jx - 1.9, deckY + 0.05, z), 0.02, new THREE.MeshStandardMaterial({ color: "#b89a64", roughness: 0.9 }))); }
      { const p = mk(9102, 12.0, 3.9); shr.position.set(p[0], deckY, p[1]); shr.rotation.y = 1.2; }
      { const p = mk(9102, 8.8, 0.35 - 0.5); bowl.position.set(p[0], deckY + 1.0, p[1]); } kCup.position.copy(cupAt9102());
    }
    for (const a of actors) scene.remove(a); actors = [];
    for (const p of puts[f] ?? []) {
      const at0 = new THREE.Vector3(p.at[0], p.y ?? 0, p.at[1]), S = D_SCALE * (p.who.style.size ?? 1);
      const loc = (q: THREE.Vector3): V3 => [(q.x - at0.x) / S, (q.y - at0.y) / S, (q.z - at0.z) / S];
      const camL = loc(cam.position), camAz = Math.atan2(cam.position.x - at0.x, cam.position.z - at0.z), turn = camAz + (p.off ?? 0);
      const face = { ...p.who.face, ...(p.face ?? {}) } as Face;
      const extra = p.hand ? p.hand(loc) : {};
      const common = { turn, lean: p.lean, head: { turn: camAz + 0.05, tilt: 0.03 + (p.head ?? 0) }, handR: [0.72, 0.3, 0.25] as V3, handL: [-0.72, 0.3, 0.25] as V3, face, ...extra };
      const pose = p.pose === "sit" ? seated({ ...common, seat: 1.04 } as Parameters<typeof seated>[0]) : p.pose === "kneel" ? kneel(common as Parameters<typeof kneel>[0]) : stance({ at: [0, 0], weight: 1, open: 0.05, ...common } as Parameters<typeof stance>[0]);
      const SH = SHADOW[v.mode === "sunset" ? "dawn" : "day"];
      const ch2 = buildCharacter(pose, p.who.style, { cam: camL, light: L.sunDir.toArray() as V3, shadow: SH.color, shadowStrength: SH.strength, shadowLength: v.mode === "noon" ? 0.8 : v.mode === "sunset" ? 1.8 : 1.2,
        site: v.mode === "morning" ? { color: "#ffe4c0", ambient: "#d0dcf0" } : v.mode === "noon" ? { color: "#ffe0c8", ambient: "#f0c8b8" } : { color: "#ffd0a8", ambient: "#ead2c4" } });
      if (p.who.hat) ch2.add(headwear(p.who.hat.kind, pose, camL, { color: p.who.hat.color, band: p.who.hat.band }));
      ch2.position.copy(at0); ch2.scale.setScalar(S); grounded(ch2, S); scene.add(ch2); actors.push(ch2);
    }
  };
}

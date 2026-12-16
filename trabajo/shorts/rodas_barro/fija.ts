// La torre del barro · THE SET STILLS (stop 3): the whole world built once, lit three ways.
// 9100 the hook (night, outside the wall): the architect hauls the chain at the crenel, the bronze gate is up, the jet of filth
//      pours out of the hole onto the plain. 9101 dawn on the plain: the siege tower sunk and leaning in the mud, soldiers pushing,
//      the wall behind. 9102 noon in the agora: the foreigner's model crane on the table, the magistrate with the purse, the architect.
import * as THREE from "three";
import { setTextureFolder, texturesReady, projectUV } from "../../kit/real_materials";
import { buildCharacter } from "../../kit/character/build";
import { type V3, type Face } from "../../kit/character/skeleton";
import { inkOutline } from "../../kit/ink";
import { Sea } from "../../kit/sea";
import { mountSky, mountLights } from "./cielo";
import { cityWall, land, city, GLOW, lowerSea } from "./rodas";
import { helepolis, trireme } from "./torre";
import { jet, chain, maquette, purse } from "./utileria";
import { headwear } from "./sombreros";
import { ARCH, FOREIGN, MAGIS, SOLDIERS, NEIGH, type Who } from "./reparto";
import { stance, dl } from "./cuerpo";
import { D_SCALE, HAUL, PULLEY, HOLE, STUCK, TABLE, CAMP, SHIP, BAY, floorY } from "./layout";
import { grounded, SHADOW } from "./sombra";

setTextureFolder("rodas_barro/tex");

type Mode = "night" | "dawn" | "noon";
type View = { pos: V3; at: V3; fov: number; focus: V3; r: number; mode: Mode };
type Put = { who: Who; at: [number, number]; y?: number; face?: Partial<Face>; off?: number; head?: number; lean?: [number, number]; hand?: (loc: (p: THREE.Vector3) => V3, turn: number) => Partial<Parameters<typeof stance>[0]> };

export async function film(scene: THREE.Scene, gl: THREE.WebGLRenderer, cam: THREE.PerspectiveCamera) {
  gl.toneMapping = THREE.NeutralToneMapping; gl.shadowMap.type = THREE.PCFSoftShadowMap;
  const skyN = await mountSky(scene, gl, "/sky/rogland_moonlit_night_2k.hdr");
  const sky = await mountSky(scene, gl, "/sky/kloofendal_48d_partly_cloudy_puresky_2k.hdr");
  const L = mountLights(scene);
  const wall = cityWall(), ground = land(), town = city(); scene.add(wall.root, ground.root, town.root);
  const sea = new Sea(scene, undefined, { rings: 160, sides: 200, radius: 1600 }); lowerSea(sea.mat, -0.8);
  const tw = helepolis(); scene.add(tw.g); for (const r of tw.rims) scene.add(r);
  const fleet = [0, 1, 2, 3, 4, 5, 6].map((i) => { const s = trireme(); s.position.set(BAY.x0 + 40 + 26 * (i % 4) + 8 * i, -0.8, 40 + 38 * i - (i % 2) * 14); s.rotation.y = -2.0 - 0.15 * i; scene.add(s); return s; });
  const kingShip = trireme(); kingShip.position.set(SHIP.x, -0.8, SHIP.z); kingShip.rotation.y = SHIP.ry; scene.add(kingShip);
  const J = jet(); scene.add(J.g);
  const C = chain(); scene.add(C.im);
  const model = maquette(); model.g.position.set(TABLE.x + 0.45, TABLE.h, TABLE.z + 0.1); model.g.rotation.y = 0.5; model.g.scale.setScalar(1.25); inkOutline(model.g, { width: 0.008, min: 1.0, max: 3 }); scene.add(model.g); model.pose(0.45);
  const bag = purse(); inkOutline(bag, { width: 0.01, min: 1.0, max: 3 }); scene.add(bag);
  projectUV(scene);
  await texturesReady();

  // night: a warm point light per torch near the focus, the moon; dawn and noon: the sun
  const torchLights = Array.from({ length: 5 }, () => { const l = new THREE.PointLight("#ffa154", 0, 14, 1.5); l.castShadow = true; l.shadow.mapSize.set(512, 512); l.shadow.bias = -0.003; scene.add(l); return l; });
  const views: Record<number, View> = {
    9104: { pos: [-1.2, 9.0, 10.5], at: [0.3, 5.6, 0], fov: 66, focus: [0, 4, 2], r: 16, mode: "night" },
    9100: { pos: [-2.4, 14.2, 5.6], at: [0.1, 8.0, -0.5], fov: 68, focus: [0, 4, 2], r: 16, mode: "night" },
    9101: { pos: [-17, 1.9, 45], at: [-3, 7.5, 24], fov: 64, focus: [0, 4, 22], r: 34, mode: "dawn" },
    9103: { pos: [0.55, 12.5, -7], at: [0.55, 10, -1.5], fov: 60, focus: [0, 9, -1], r: 10, mode: "night" },
    9102: { pos: [-4.0, 1.8, -78.2], at: [-4.5, 1.3, -86.8], fov: 60, focus: [-4.5, 1, -87], r: 14, mode: "noon" },
  };
  const mood = (m: Mode, focus: THREE.Vector3) => {
    L.set({ storm: 0, night: m === "night" ? 1 : 0, wet: 0, flash: 0, clear: m === "noon" ? 0.4 : 0.2 });
    if (m === "night") { gl.toneMappingExposure = 1.75; L.sun.color.set("#9db8ff"); L.sun.intensity = 1.6; L.fill.color.set("#7c98e0"); L.fill.groundColor.set("#2c3040"); L.fill.intensity = 1.9; scene.environmentIntensity = 0.22; L.fog.color.set("#1c2440"); L.fog.density = 0.006; L.aim(2.6, 0.75); }
    else if (m === "dawn") { gl.toneMappingExposure = 1.4; L.aim(1.75, 0.16); L.sun.color.set("#ffb080"); L.sun.intensity = 3.6; L.fill.color.set("#a8b8ff"); L.fill.intensity = 1.5; scene.environmentIntensity = 0.6; L.fog.color.set("#e8b8a0"); L.fog.density = 0.0028; }
    else { gl.toneMappingExposure = 1.3; L.aim(0.4, 1.05); L.sun.color.set("#fff4e0"); L.sun.intensity = 4.4; scene.environmentIntensity = 0.9; L.fog.color.set("#d8e4f0"); L.fog.density = 0.0016; }
    skyN.dome.visible = m === "night"; sky.dome.visible = !skyN.dome.visible; scene.environment = m === "night" ? skyN.env : sky.env; skyN.U.uExpo.value = 1.1;
    sky.U.uNight.value = 0; sky.U.uTint.value.set(m === "night" ? "#c8d4ff" : m === "dawn" ? "#ffd0b4" : "#f4f8ff");
    const near = wall.lamps.map((q) => ({ q, d: q.distanceTo(focus) })).sort((a, b) => a.d - b.d);
    torchLights.forEach((l, i) => { l.intensity = m === "night" ? 6 : 0; if (near[i]) l.position.copy(near[i].q).add(new THREE.Vector3(0, 0.15, 0)); });
    for (const fl of [...wall.flames, ...ground.flames]) (fl.material as THREE.MeshStandardMaterial).emissiveIntensity = m === "night" ? 2.4 : 0;
    scene.traverse((o) => { const me = o as THREE.Mesh, mt = me.material as THREE.MeshStandardMaterial; if (me.isMesh && mt?.emissive && mt.emissive.getHexString() === GLOW.slice(1)) mt.emissiveIntensity = m === "night" ? 1.4 : 0; });
    const night = m === "night";
    sea.update(0, cam, { sun: L.sunDir, sunCol: night ? "#9db8ff" : m === "dawn" ? "#ffb080" : "#fff4e0", near: night ? "#0c2038" : "#0a5a7a", far: night ? "#0a1a30" : "#164a70", sky: night ? "#2a3a60" : "#6a9ad8", horizon: night ? "#2a3450" : m === "dawn" ? "#f0b8a0" : "#c8dcf0", crest: night ? "#2a5a7a" : "#4ab2c3", foam: "#eef8ff", stroke: 0.22, sunGlint: night ? 0.3 : 1.0, fog: night ? "#1c2440" : "#d8e4f0", fogD: [200, 1400], warm: m === "dawn" ? 0.4 : 0 });
  };

  /** screen frame for a mark seen from a camera: c towards the lens, s to the image right (both flat) */
  const frame = (p: [number, number], camAt: V3) => { const c = new THREE.Vector3(camAt[0] - p[0], 0, camAt[2] - p[1]).normalize(); return { c, s: new THREE.Vector3(c.z, 0, -c.x), at: (h: number, side: number, front: number) => new THREE.Vector3(p[0], h, p[1]).addScaledVector(new THREE.Vector3(c.z, 0, -c.x), side).addScaledVector(c, front) }; };
  const WALK = 9.0 + HAUL.step;
  // hook: both fists on the chain in front of his chest; the chain runs from them up over the pulley and down to the gate
  const H1 = new THREE.Vector3(HAUL.x - 0.3, WALK + 0.92, HAUL.z + 0.45), H2 = new THREE.Vector3(HAUL.x - 0.24, WALK + 1.1, HAUL.z + 0.55);
  const S0 = (x: number, z: number): [number, number] => [x, z];
  const puts: Record<number, Put[]> = {
    9103: [] as Put[],
    9100: [
      { who: ARCH, at: [HAUL.x, HAUL.z], y: WALK, off: 0.0, lean: [0, -0.2], face: { eyes: "moon", lid: 0.55, mouth: "teeth", brows: { ang: -0.22, height: 0 } },
        hand: () => ({ handRAt: [(H1.x - HAUL.x) / (D_SCALE * 0.97), (H1.y - WALK) / (D_SCALE * 0.97), (H1.z - HAUL.z) / (D_SCALE * 0.97)], handLAt: [(H2.x - HAUL.x) / (D_SCALE * 0.97), (H2.y - WALK) / (D_SCALE * 0.97), (H2.z - HAUL.z) / (D_SCALE * 0.97)] }) },
    ],
    9101: [0, 1, 2, 3].map((i): Put => ({ who: SOLDIERS[i], at: S0(-8.2 + 2.6 * i, STUCK.z + 9.7 + (i % 2) * 0.3), off: 0.2, lean: [0, -0.35], face: { eyes: "O", mouth: "teeth", brows: { ang: 0.25, height: 0.05 } },
      hand: (loc) => ({ handRAt: loc(new THREE.Vector3(-8.55 + 2.6 * i, 1.35, STUCK.z + 9.25)), handLAt: loc(new THREE.Vector3(-7.85 + 2.6 * i, 1.55, STUCK.z + 9.25)) }) })),
    9102: [
      { who: FOREIGN, at: [TABLE.x - 0.35, TABLE.z - 1.05], off: 0.2, face: { eyes: "arc", mouth: "laugh", mouthOpen: 0.5 },
        hand: (loc) => ({ handRAt: loc(new THREE.Vector3(TABLE.x - 0.9, TABLE.h + 0.55, TABLE.z - 0.4)), handL: [-0.45, 0.4, 0.3] }) },
      { who: MAGIS, at: [TABLE.x - 2.2, TABLE.z - 0.25], off: 0.35, face: { eyes: "moon", lid: 0.45, mouth: "smile" },
        hand: (loc, t) => ({ handRAt: loc(new THREE.Vector3(TABLE.x - 1.62, 1.25, TABLE.z + 0.15)), elbowR: dl(t, 1, -0.5, 0) }) },
      { who: ARCH, at: [TABLE.x + 1.45, TABLE.z + 1.0], off: -0.3, face: { eyes: "moon", lid: 0.5, mouth: "wavy", brows: { ang: -0.25, height: 0 } },
        hand: (loc, t) => ({ handR: [0.32, 1.0, 0.42], handL: [-0.32, 1.0, 0.42], elbowR: dl(t, 1, -0.4, 0), elbowL: dl(t, -1, -0.4, 0) }) },
      { who: NEIGH[0], at: [TABLE.x - 3.6, TABLE.z - 3.2], off: 0.1, face: { eyes: "O", mouth: "o" } },
      { who: NEIGH[1], at: [TABLE.x + 2.8, TABLE.z - 3.6], off: -0.1, face: { eyes: "O", mouth: "o" } },
      { who: NEIGH[3], at: [TABLE.x + 0.9, TABLE.z - 3.9], off: 0, face: { eyes: "arc", mouth: "laugh" } },
    ],
  };

  let actors: THREE.Object3D[] = [];
  return (f: number) => {
    const v = views[f] ?? views[9100]; if (f === 9103 || f === 9104) puts[f] = puts[9100];
    cam.position.set(...v.pos); cam.fov = v.fov; cam.near = 0.1; cam.far = 1500; cam.updateProjectionMatrix(); cam.lookAt(...v.at); cam.updateMatrixWorld();
    sky.dome.position.copy(cam.position); skyN.dome.position.copy(cam.position); sky.U.uTime.value = f;
    const focus = new THREE.Vector3(...v.focus); mood(v.mode, focus); L.fit(focus, v.r);
    // the world for this still
    const night = v.mode === "night";
    wall.gate.position.y = HOLE.y + HOLE.h / 2 + (f === 9100 || f === 9103 || f === 9104 ? 1.05 : 0);
    J.update(40, f >= 9100 && f !== 9101 && f !== 9102 ? 1 : 0); J.g.visible = f === 9100 || f === 9103 || f === 9104;
    const hook = f === 9100 || f === 9103 || f === 9104; ground.mud.scale.setScalar(hook ? 0.09 : 1); ground.mud.position.z = hook ? 2.6 : 21;
    if (f === 9100 || f === 9103 || f === 9104) { const top = new THREE.Vector3(PULLEY.x, PULLEY.y + 0.27, PULLEY.z - 0.05), down = new THREE.Vector3(PULLEY.x, PULLEY.y - 0.02, PULLEY.z - 0.28), gate = new THREE.Vector3(HOLE.x, HOLE.y + HOLE.h + 1.13, 0.47);
      C.set([H1, H2.clone().lerp(top, 0.5).add(new THREE.Vector3(0, 0.05, 0)), top, new THREE.Vector3(PULLEY.x, PULLEY.y, PULLEY.z - 0.28), gate]); C.im.visible = true; } else C.im.visible = false;
    if (f === 9100) { tw.g.position.set(CAMP.x - 8, 0, CAMP.z - 20); tw.g.rotation.set(0, 0.3, 0); }
    else if (f === 9101) { tw.g.position.set(STUCK.x, -1.55, STUCK.z); tw.g.rotation.set(-0.06, 0.04, -0.035); }
    else { tw.g.position.set(CAMP.x, 0, CAMP.z); tw.g.rotation.set(0, 0, 0); }
    tw.g.updateMatrixWorld(true); for (let i = 0; i < tw.rims.length; i++) { const r = tw.rims[i], w = new THREE.Vector3(); tw.wheels[i].getWorldPosition(w); r.visible = f === 9101; r.position.set(w.x, 0.02, w.z); r.rotation.y = tw.g.rotation.y; }
    bag.visible = f === 9102; bag.position.set(TABLE.x - 1.6, 1.12, TABLE.z + 0.18);
    for (const a of actors) scene.remove(a); actors = [];
    for (const p of puts[f] ?? []) {
      const at0 = new THREE.Vector3(p.at[0], p.y ?? floorY(p.at[0], p.at[1], f === 9101 ? 1 : 0), p.at[1]), S = D_SCALE * (p.who.style.size ?? 1);
      const loc = (q: THREE.Vector3): V3 => [(q.x - at0.x) / S, (q.y - at0.y) / S, (q.z - at0.z) / S];
      const camL = loc(cam.position), camAz = Math.atan2(cam.position.x - at0.x, cam.position.z - at0.z), turn = camAz + (p.off ?? 0);
      const face = { ...p.who.face, ...(p.face ?? {}) } as Face;
      const extra = p.hand ? p.hand(loc, turn) : {};
      const pose = stance({ at: [0, 0], turn, weight: 1, open: 0.05, lean: p.lean, head: { turn: camAz + 0.1, tilt: 0.03 + (p.head ?? 0) }, handR: [0.5, 0.35, 0.15], handL: [-0.5, 0.35, 0.15], face, ...extra });
      const lampsNear = night ? wall.lamps.map((q) => ({ q, d: q.distanceTo(at0) })).sort((a, b) => a.d - b.d).slice(0, 2).map(({ q }) => ({ pos: q.toArray() as V3, color: "#ffa060", strength: 1.3, reach: 7 })) : [];
      const SH = SHADOW[night ? "night" : v.mode === "dawn" ? "dawn" : "day"];
      const lightDir = night ? [0.2, 0.55, -0.8] as V3 : L.sunDir.toArray() as V3;
      const ch = buildCharacter(pose, p.who.style, { cam: camL, light: lightDir, shadow: SH.color, shadowStrength: SH.strength, shadowLength: SH.length, site: night ? { color: "#ffd8b0", ambient: "#8090c8", lamps: lampsNear } : v.mode === "dawn" ? { color: "#ffd0b0", ambient: "#c8ccff" } : { color: "#fff4e4", ambient: "#e4ecff" } });
      if (p.who.hat) ch.add(headwear(p.who.hat.kind, pose, camL, { color: p.who.hat.color, band: p.who.hat.band }));
      ch.position.copy(at0); ch.scale.setScalar(S); grounded(ch, S); scene.add(ch); actors.push(ch);
    }
  };
}

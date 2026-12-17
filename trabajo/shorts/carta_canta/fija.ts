// Carta canta · THE SET STILLS (stop 3): the whole world built once, lit three ways.
// 9100 the hook (noon, the paredon): the clever porter on his knees pushes the folded letter into the hole at the foot of the old
//      adobe wall; his basket of five melons beside him; the fearful one behind laughs and points. 9101 morning at the hacienda:
//      the foreman under the ramada holds the letter to his ear and wags a finger; the porters with their baskets; the melon field,
//      the ditch and the temple of Pachacamac behind. 9102 afternoon in Lima: the patron at his desk reads the open letter and looks
//      over it at the two porters (four melons each); the indigo patio, the cedar balcony, the fig tree, the well.
import * as THREE from "three";
import { setTextureFolder, texturesReady, projectUV } from "../../kit/real_materials";
import { buildCharacter } from "../../kit/character/build";
import { type V3, type Face } from "../../kit/character/skeleton";
import { Sea } from "../../kit/sea";
import { mountSky, mountLights } from "./cielo";
import { land, paredon, hacienda, temple, lima } from "./mundo";
import { basket, letter, openLetter, melon, LETTER } from "./utileria";
import { headwear } from "./sombreros";
import { LISTO, MIEDOSO, CAPATAZ, PATRON, CRIADO, PEONES, type Who } from "./reparto";
import { stance, kneel, dl } from "./cuerpo";
import { D_SCALE, WALL, HOLE, TABLE, DESK, SEA, FIELD, floorY } from "./layout";
import { grounded, SHADOW } from "./sombra";

setTextureFolder("carta_canta/tex");

type Mode = "morning" | "noon" | "afternoon";
type View = { pos: V3; at: V3; fov: number; focus: V3; r: number; mode: Mode };
type Put = { who: Who; at: [number, number]; y?: number; face?: Partial<Face>; off?: number; head?: number; lean?: [number, number]; knee?: boolean;
  hand?: (loc: (p: THREE.Vector3) => V3, turn: number) => Record<string, unknown> };

export async function film(scene: THREE.Scene, gl: THREE.WebGLRenderer, cam: THREE.PerspectiveCamera) {
  gl.toneMapping = THREE.NeutralToneMapping; gl.shadowMap.type = THREE.PCFSoftShadowMap;
  const skyM = await mountSky(scene, gl, "/sky/kloofendal_48d_partly_cloudy_puresky_2k.hdr");
  const skyN = await mountSky(scene, gl, "/sky/kloppenheim_06_puresky_2k.hdr");
  const L = mountLights(scene);
  const ground = land(), wall = paredon(), haci = hacienda(), city = lima(); scene.add(ground.root, wall.root, haci.root, temple(), city.root);
  const sea = new Sea(scene, undefined, { rings: 160, sides: 200, radius: 1600 });
  sea.mat.vertexShader = sea.mat.vertexShader.replace("gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0);", `p.y += ${SEA.y.toFixed(3)}; gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0);`); sea.mat.needsUpdate = true;

  // props for the stills
  const L1 = letter(); scene.add(L1.g);
  const B1 = basket(), B2 = basket(), B3 = basket(), B4 = basket(); scene.add(B1.g, B2.g, B3.g, B4.g);
  const open = openLetter(); scene.add(open);
  const loose = [0, 1, 2, 3, 4, 5].map(() => { const m = melon(); scene.add(m); return m; });
  projectUV(scene);
  await texturesReady();

  const views: Record<number, View> = {
    9100: { pos: [-1.45, 1.55, 2.45], at: [-2.8, 1.05, 0.45], fov: 62, focus: [-2.5, 0.5, 0.3], r: 8, mode: "noon" },
    9101: { pos: [-7.5, 1.72, 301.2], at: [-9.3, 0.85, 307.0], fov: 60, focus: [-9.0, 1, 306.4], r: 14, mode: "morning" },
    9102: { pos: [-10.6, 1.6, -426.6], at: [-15.2, 1.0, -429.3], fov: 60, focus: [-15.2, 1, -429.2], r: 10, mode: "afternoon" },
  };
  /** a mark on the floor seen from a still's camera: `side` metres to the image right of the focus, `front` metres towards the lens */
  const rel = (f: number, side: number, front: number): [number, number] => { const v = views[f], c = new THREE.Vector2(v.pos[0] - v.focus[0], v.pos[2] - v.focus[2]).normalize();
    return [v.focus[0] + c.y * side + c.x * front, v.focus[2] - c.x * side + c.y * front]; };
  const mood = (m: Mode) => {
    L.set({ storm: 0, night: 0, wet: 0, flash: 0, clear: m === "noon" ? 0.5 : 0.25 });
    if (m === "morning") { gl.toneMappingExposure = 1.3; L.aim(2.75, 0.55); L.sun.color.set("#ffd6a8"); L.sun.intensity = 3.8; L.fill.color.set("#c4d4f0"); L.fill.groundColor.set("#a89070"); L.fill.intensity = 1.5; scene.environmentIntensity = 0.75; L.fog.color.set("#ece4d6"); L.fog.density = 0.0026; }
    else if (m === "noon") { gl.toneMappingExposure = 1.08; L.aim(1.1, 0.78); L.sun.color.set("#fff2dc"); L.sun.intensity = 4.2; L.fill.color.set("#cfe0ff"); L.fill.groundColor.set("#c8b088"); L.fill.intensity = 1.35; scene.environmentIntensity = 0.85; L.fog.color.set("#e4e2da"); L.fog.density = 0.0017; }
    else { gl.toneMappingExposure = 1.24; L.aim(1.0, 0.78); L.sun.color.set("#ffc27e"); L.sun.intensity = 4.4; L.fill.color.set("#c0cff0"); L.fill.groundColor.set("#9a6a4a"); L.fill.intensity = 1.55; scene.environmentIntensity = 0.8; L.fog.color.set("#e8d8c4"); L.fog.density = 0.0022; }
    const clear = m !== "afternoon"; skyN.dome.visible = clear; skyM.dome.visible = !clear; scene.environment = clear ? skyN.env : skyM.env;
    for (const s of [skyM, skyN]) { s.U.uNight.value = 0; s.U.uTint.value.set(m === "morning" ? "#fff0e0" : m === "noon" ? "#f4f8ff" : "#ffe8d0"); }
    sea.update(0, cam, { sun: L.sunDir, sunCol: L.sun.color, near: "#2e6a78", far: "#3a6a8a", sky: "#9ec0e0", horizon: m === "afternoon" ? "#f0dcc0" : "#dce8f0", crest: "#5aa8b4", foam: "#f4fbff", stroke: 0.22, sunGlint: 0.8, fog: "#e4e2da", fogD: [300, 1400], warm: m === "afternoon" ? 0.3 : 0 });
  };

  const LSIZE = 1.0;
  const puts: Record<number, Put[]> = {
    9100: [
      { who: LISTO, at: [-2.62, 0.38], off: -0.2, lean: [0.1, 0.12], face: { eyes: "moon", lid: 0.42, mouth: "smirk", mouthTilt: 0.25, brows: { ang: 0.06, height: 0.06 } },
        hand: (loc) => ({ handRAt: loc(new THREE.Vector3(WALL.x + 0.2, HOLE.y + HOLE.h / 2 + 0.01, HOLE.z + 0.01)), handLAt: loc(new THREE.Vector3(-2.15, 0.78, 0.62)) }) },
      { who: MIEDOSO, at: rel(9100, 0.62, -2.3), off: 0.15, face: { eyes: "arc", mouth: "laugh", mouthOpen: 0.9, brows: { ang: 0.2, height: 0.06 } },
        hand: (loc) => { const [x, z] = rel(9100, 0.25, -1.9); return { handRAt: loc(new THREE.Vector3(x, 1.12, z)), handL: [-0.35, 0.75, 0.3] }; } },
    ],
    9101: [
      { who: CAPATAZ, at: rel(9101, 0.4, -0.75), off: 0.05, face: { eyes: "moon", lid: 0.55, mouth: "line", mouthTilt: -0.1, brows: { ang: -0.32, height: -0.02 } },
        hand: (loc) => { const [x, z] = rel(9101, -0.05, -0.2), [x2, z2] = rel(9101, 0.75, -0.3); return { handRAt: loc(new THREE.Vector3(x, 1.38, z)), handLAt: loc(new THREE.Vector3(x2, 1.4, z2)) }; } },
      { who: LISTO, at: rel(9101, -0.95, 1.05), off: -0.2, face: { eyes: "O", mouth: "o", brows: { ang: 0.15, height: 0.06 } }, hand: () => ({ handR: [0.4, 0.4, 0.3], handL: [-0.4, 0.4, 0.3] }) },
      { who: MIEDOSO, at: rel(9101, 1.0, 0.95), off: 0.2, face: { eyes: "O", mouth: "wavy", brows: { ang: 0.3, height: 0.06 } }, hand: () => ({ handR: [0.3, 0.9, 0.4], handL: [-0.3, 0.9, 0.4] }) },
      { who: PEONES[0], at: [FIELD.x0 + 4.2, 309], off: 0, face: { eyes: "O", mouth: "smile" }, hand: () => ({ handR: [0.45, 0.2, 0.4], handL: [-0.45, 0.2, 0.4] }) },
      { who: PEONES[1], at: [FIELD.x0 + 7.9, 303], off: 0, face: { eyes: "arc", mouth: "smile" } },
    ],
    9102: [
      { who: PATRON, at: rel(9102, 0.05, -0.62), off: 0.0, face: { eyes: "moon", lid: 0.55, mouth: "line", brows: { ang: 0.28, height: 0.06 } },
        hand: (loc) => { const [x, z] = rel(9102, 0.17, -0.3), [x2, z2] = rel(9102, -0.17, -0.3); return { handRAt: loc(new THREE.Vector3(x2, 1.12, z2)), handLAt: loc(new THREE.Vector3(x, 1.12, z)) }; } },
      { who: LISTO, at: rel(9102, -0.72, 1.4), off: -0.15, face: { eyes: "O", mouth: "smile", brows: { ang: 0.1, height: 0.04 } }, hand: () => ({ handR: [0.35, 0.55, 0.35], handL: [-0.35, 0.55, 0.35] }) },
      { who: MIEDOSO, at: rel(9102, 0.92, 1.2), off: 0.15, face: { eyes: "arc", mouth: "laugh", mouthOpen: 0.5 }, hand: () => ({ handR: [0.45, 0.2, 0.3], handL: [-0.45, 0.2, 0.3] }) },
      { who: CRIADO, at: rel(9102, 1.5, -2.6), off: 0, face: { eyes: "O", mouth: "line" } },
    ],
  };
  let actors: THREE.Object3D[] = [];
  return (f: number) => {
    const v = views[f] ?? views[9100];
    cam.position.set(...v.pos); cam.fov = v.fov; cam.near = 0.05; cam.far = 1500; cam.updateProjectionMatrix(); cam.lookAt(...v.at); cam.updateMatrixWorld();
    skyM.dome.position.copy(cam.position); skyN.dome.position.copy(cam.position);
    mood(v.mode); L.fit(new THREE.Vector3(...v.focus), v.r);
    // props per still
    for (const b of [B1, B2, B3, B4]) b.g.visible = false; open.visible = false; L1.g.visible = false; for (const m of loose) m.visible = false;
    const at = (f: number, side: number, front: number) => rel(f, side, front);
    if (f === 9100) {
      L1.g.visible = true; L1.g.position.set(WALL.x + 0.02, HOLE.y + HOLE.h / 2, HOLE.z + 0.02); L1.g.rotation.set(Math.PI / 2, 0, 0, "XYZ"); L1.g.rotateOnWorldAxis(new THREE.Vector3(0, 1, 0), -0.12);
      const [b1x, b1z] = at(9100, 0.5, -0.45); B1.g.visible = true; B1.set(5); B1.g.position.set(b1x, 0, b1z); B1.g.rotation.y = 0.6;
      const [b2x, b2z] = at(9100, 1.15, -2.9); B2.g.visible = true; B2.set(5); B2.g.position.set(b2x, 0, b2z); B2.g.rotation.y = -0.3;
    } else if (f === 9101) {
      const [lx, lz] = at(9101, -0.12, -0.17); L1.g.visible = true; L1.g.position.set(lx, 1.44, lz); L1.g.rotation.set(Math.PI / 2 - 0.15, Math.atan2(cam.position.x - lx, cam.position.z - lz), 0, "YXZ");
      const [b1x, b1z] = at(9101, -0.5, 0.75), [b2x, b2z] = at(9101, 0.55, 0.7); B1.g.visible = true; B1.set(5); B1.g.position.set(b1x, 0, b1z); B2.g.visible = true; B2.set(3); B2.g.position.set(b2x, 0, b2z);
      loose.slice(0, 4).forEach((m, i) => { const [x, z] = at(9101, -0.55 + i * 0.36, -0.05 + (i % 2) * 0.12); m.visible = true; m.position.set(x, TABLE.h, z); m.rotation.y = i * 0.7; });
      loose.slice(4).forEach((m, i) => { m.visible = true; m.position.set(FIELD.x0 + 3 + i * 2.1, 0.0, 305 + i); });
    } else {
      const [ox, oz] = at(9102, 0.0, -0.36); open.visible = true; open.position.set(ox, 1.12, oz); open.rotation.set(0, Math.atan2(cam.position.x - ox, cam.position.z - oz), 0, "YXZ"); open.rotateX(-0.12);
      const [b3x, b3z] = at(9102, -0.42, 1.75), [b4x, b4z] = at(9102, 0.42, 1.6); B3.g.visible = true; B3.set(4); B3.g.position.set(b3x, 0.05, b3z); B3.g.rotation.y = 1.3; B4.g.visible = true; B4.set(4); B4.g.position.set(b4x, 0.05, b4z); B4.g.rotation.y = 1.0;
    }
    for (const a of actors) scene.remove(a); actors = [];
    for (const p of puts[f] ?? []) {
      const at0 = new THREE.Vector3(p.at[0], p.y ?? floorY(p.at[0], p.at[1]), p.at[1]), S = D_SCALE * (p.who.style.size ?? 1);
      const loc = (q: THREE.Vector3): V3 => [(q.x - at0.x) / S, (q.y - at0.y) / S, (q.z - at0.z) / S];
      const camL = loc(cam.position), camAz = Math.atan2(cam.position.x - at0.x, cam.position.z - at0.z), turn = camAz + (p.off ?? 0);
      const face = { ...p.who.face, ...(p.face ?? {}) } as Face;
      const extra = p.hand ? p.hand(loc, turn) : {};
      const pose = p.knee
        ? kneel({ turn, lean: p.lean, head: { turn: camAz + 0.05, tilt: 0.05 }, handR: [0.5, 0.35, 0.3], handL: [-0.5, 0.35, 0.3], face, ...extra } as Parameters<typeof kneel>[0])
        : stance({ at: [0, 0], turn, weight: 1, open: 0.05, lean: p.lean, head: { turn: camAz + 0.1, tilt: 0.03 + (p.head ?? 0) }, handR: [0.5, 0.35, 0.15], handL: [-0.5, 0.35, 0.15], face, ...extra } as Parameters<typeof stance>[0]);
      const SH = SHADOW[v.mode === "morning" ? "dawn" : "day"];
      const ch = buildCharacter(pose, p.who.style, { cam: camL, light: L.sunDir.toArray() as V3, shadow: SH.color, shadowStrength: SH.strength, shadowLength: v.mode === "morning" ? 1.4 : 1.0,
        site: v.mode === "morning" ? { color: "#ffe4c8", ambient: "#d0d8f4" } : v.mode === "noon" ? { color: "#fff8ec", ambient: "#e4ecff" } : { color: "#ffe0bc", ambient: "#d4d8f0" } });
      if (p.who.hat) ch.add(headwear(p.who.hat.kind, pose, camL, { color: p.who.hat.color, band: p.who.hat.band }));
      ch.position.copy(at0); ch.scale.setScalar(S); grounded(ch, S); scene.add(ch); actors.push(ch);
    }
    void LSIZE; void dl; void LETTER;
  };
}

// La lluvia que nadie le pagó · THE SET STILL (stop 3): the whole world built once, the rainmaker on the deck pouring powder
// into a tray (the hook), and a wide drone view of reservoir, dam, valley, town and sea. Frames: 9100 hook, 9101 wide, 9102 town.
import * as THREE from "three";
import { setTextureFolder, texturesReady } from "../../kit/real_materials";
import { buildCharacter } from "../../kit/character/build";
import { solvePose, type V3 } from "../../kit/character/skeleton";
import { mountSky, mountLights } from "./cielo";
import { terrain, vegetation, sea } from "./terreno";
import { dam } from "./presa";
import { tower, trayAt, can } from "./torre";
import { town, bridge } from "./valle";
import { headwear } from "./sombreros";
import { RAINMAKER } from "./reparto";
import { stance, dl } from "./cuerpo";
import { TOWER, towerFoot, deckY, D_SCALE, BRIDGE, riverX, groundY } from "./layout";

setTextureFolder("torre_de_lluvia/tex");

export async function film(scene: THREE.Scene, gl: THREE.WebGLRenderer, cam: THREE.PerspectiveCamera) {
  gl.toneMapping = THREE.NeutralToneMapping; gl.toneMappingExposure = 1.3; gl.shadowMap.type = THREE.PCFSoftShadowMap;
  const sky = await mountSky(scene, gl, "/sky/kloofendal_48d_partly_cloudy_puresky_2k.hdr");
  const L = mountLights(scene);
  L.set({ storm: 0, night: 0, wet: 0, flash: 0, clear: 0 });
  const land = terrain(); scene.add(land, vegetation(), sea());
  const D = dam(); scene.add(D.root);
  const T = tower(); scene.add(T.root);
  const V = town(); scene.add(V.root);
  const B = bridge(); scene.add(B.g);
  await texturesReady();

  // the rainmaker on the deck, by the tray on the ladder side, facing the camera of the hook
  const foot = new THREE.Vector3(TOWER.x - 1.0, deckY() + 0.06, TOWER.z + 0.05);
  const tray = trayAt(3).add(T.root.position);
  const hold = new THREE.Vector3(tray.x + 0.26, tray.y + 0.3, tray.z - 0.1);
  const S = D_SCALE * (RAINMAKER.style.size ?? 1);
    const pour = can(); pour.scale.setScalar(0.72); scene.add(pour);
  const stream = new THREE.Group(); scene.add(stream);
  { const m = new THREE.MeshStandardMaterial({ color: "#c9c5bd", roughness: 1 }); for (let i = 0; i < 40; i++) { const b = new THREE.Mesh(new THREE.SphereGeometry(0.012 + 0.012 * Math.random(), 6, 4), m); b.position.set((Math.random() - 0.5) * 0.05, -0.05 - 0.32 * (i / 40), (Math.random() - 0.5) * 0.05); stream.add(b); }
    const puff = new THREE.MeshStandardMaterial({ color: "#d8d4cc", roughness: 1, transparent: true, opacity: 0.55 }); for (let i = 0; i < 7; i++) { const b = new THREE.Mesh(new THREE.SphereGeometry(0.05 + 0.04 * Math.random(), 8, 6), puff); b.position.set((Math.random() - 0.5) * 0.2, -0.36 + 0.06 * Math.random(), (Math.random() - 0.5) * 0.16); stream.add(b); } }

  let actors: THREE.Object3D[] = [];
  /** the hook: the camera dist m in front of the hero on the line hero → dam, at height up, swung by yaw (rad); the dam stays behind him */
  const toDam = new THREE.Vector3(1, 0, -0.35).normalize(); // camera → hero: the camera floats outside the deck on the reservoir side
  const hookView = (dist: number, up: number, yaw: number) => { const b = toDam.clone().applyAxisAngle(new THREE.Vector3(0, 1, 0), yaw);
    const pos = foot.clone().addScaledVector(b, -dist).add(new THREE.Vector3(0, up, 0)), at = foot.clone().addScaledVector(b, 12).add(new THREE.Vector3(0, 0.62 - (12 / dist) * (up - 0.62), 0));
    return { pos: pos.toArray() as V3, at: at.toArray() as V3, fov: 78, focus: [TOWER.x - 18, 20, TOWER.z + 6] as V3, r: 40 }; };
  const views: Record<number, { pos: V3; at: V3; fov: number; focus: V3; r: number; ladder?: boolean }> = {
    9110: hookView(3.3, 2.1, 0.25), 9111: hookView(3.0, 1.9, 0.1), 9112: hookView(3.6, 2.4, 0.35), 9113: hookView(3.1, 1.7, 0.2),
    9100: { pos: [foot.x + 1.55, foot.y + 1.05, foot.z + 0.35], at: [foot.x - 6, foot.y - 1.0, foot.z - 1.2], fov: 80, focus: [TOWER.x - 14, 22, TOWER.z], r: 36 },
    9101: { pos: [58, 40, 18], at: [4, 12, -50], fov: 74, focus: [16, 15, -34], r: 90 },
    9102: { pos: [riverX(66) + 9, 8.5, 64], at: [riverX(100), 3.6, 104], fov: 78, focus: [riverX(95), 4, 92], r: 50 },
  };
  // f0 of the hook (production sheet row 1): he steps onto the top rung of the ladder with a can under his arm, chest-high close-up
  const RUNG = 16, rungY = 0.05 + RUNG * 0.36; // torre.ts ladder: rung i at 0.05 + 0.36 i, leaning in towards the deck
  const rungX = (() => { const x = TOWER.base / 2 + 0.35, t = TOWER.top / 2, k = (rungY + 0.4) / (TOWER.h + 1.4); return x - 0.05 + (t + 0.2 - x + 0.05) * k; })();
  const step = new THREE.Vector3(TOWER.x + rungX + 0.1, towerFoot() + rungY + 0.03, TOWER.z);
  const railR = new THREE.Vector3(TOWER.x + rungX - 0.08, towerFoot() + rungY + 0.78, TOWER.z + 0.28);
  const ladderView = (dist: number, up: number, yaw: number, drop: number) => { const b = new THREE.Vector3(-1, 0, 0.12).normalize().applyAxisAngle(new THREE.Vector3(0, 1, 0), yaw); // camera → hero
    const pos = step.clone().addScaledVector(b, -dist).add(new THREE.Vector3(0, up, 0)), at = step.clone().addScaledVector(b, 14).add(new THREE.Vector3(0, up - drop, 0));
    return { pos: pos.toArray() as V3, at: at.toArray() as V3, fov: 74, focus: [TOWER.x - 16, 20, TOWER.z + 8] as V3, r: 40, ladder: true }; };
  Object.assign(views, { 9120: ladderView(1.7, 1.45, 0.15, 3.6), 9121: ladderView(1.8, 1.35, 0.3, 2.8), 9122: ladderView(1.5, 1.2, 0.0, 2.0), 9123: ladderView(1.9, 1.45, 0.42, 3.2) });

  const CAN_YAW = 1.4; // turns the RAIN CO. label to the lens
  return (f: number) => {
    const v = views[f] ?? views[9100], onLadder = !!(v as { ladder?: boolean }).ladder, at0 = onLadder ? step : foot;
    cam.position.set(...v.pos); cam.fov = v.fov; cam.near = 0.05; cam.far = 4000; cam.updateProjectionMatrix(); cam.lookAt(...v.at); cam.updateMatrixWorld();
    sky.dome.position.copy(cam.position); sky.U.uTime.value = f;
    L.fit(new THREE.Vector3(...v.focus), v.r);
    for (const a of actors) scene.remove(a); actors = [];
    const loc = (p: THREE.Vector3): V3 => [(p.x - at0.x) / S, (p.y - at0.y) / S, (p.z - at0.z) / S];
    const camL = loc(cam.position);
    const camAz = Math.atan2(cam.position.x - at0.x, cam.position.z - at0.z), turn = camAz + (onLadder ? -0.25 : 0.35);
    // head.turn is an absolute heading in the kit (not relative to the body): the head looks just past the lens
    const headAz = camAz + 0.12;
    const face = { ...RAINMAKER.face, eyes: "moon" as const, lid: 0.22, mouth: "smirk" as const, mouthTilt: 0.16, brows: { ang: -0.12, height: 0.03 } };
    const pose = onLadder
      ? stance({ at: [0, 0], turn, weight: -1, open: 0.0, lean: [-0.06, 0], head: { turn: headAz, tilt: -0.04 }, handR: [0.5, 0.5, 0], handL: [-0.62, 0.42, 0.12], handRAt: loc(railR), elbowL: dl(turn, -1.2, -0.2, 0.1), face })
      : stance({ at: [0, 0], turn, weight: 1, open: 0.05, lean: [0.0, 0.05], head: { turn: headAz, tilt: 0.05 }, handR: [0.5, 0.3, 0.2], handL: [-0.55, 0.4, 0.3], handLAt: loc(hold), elbowL: dl(turn, -1, -0.3, -0.2), face });
    if (!onLadder) pose.handR = dl(turn, 0.5, 0.36, 0.1).map((x, i) => x + pose.hips[i]) as V3; // right hand on the hip
    const hero = buildCharacter(pose, RAINMAKER.style, { cam: camL, light: [0.36, 0.46, 0.81], shadowStrength: 0.5, shadowLength: 1.2 });
    hero.add(headwear("bowler", pose, camL, { color: RAINMAKER.hat!.color, band: RAINMAKER.hat!.band }));
    hero.position.copy(at0); hero.scale.setScalar(S); scene.add(hero); actors.push(hero);
    const j = solvePose(pose, new THREE.Vector3(...camL).sub(new THREE.Vector3(...pose.hips)).normalize());
    const hw = j.handL.clone().multiplyScalar(S).add(at0);
    if (onLadder) { // the can tucked under the left arm, lying on its side, label to camera
      const side = new THREE.Vector3(Math.cos(turn), 0, -Math.sin(turn)); // his left, in world
      const away = cam.position.clone().sub(hw).setY(0).normalize(); // the hand in front of the can's lower half: the can sits a little behind the fist
      pour.position.copy(hw).addScaledVector(away, -0.05).add(new THREE.Vector3(0, 0.07, 0)); pour.rotation.set(0, turn - Math.PI / 2 + CAN_YAW, 0.3); stream.visible = false;
    } else {
      pour.position.copy(hw).add(new THREE.Vector3(0.04, -0.03, 0.0)); pour.rotation.set(0.0, 0.4, 1.9);
      stream.position.copy(hw).add(new THREE.Vector3(0.16, -0.06, 0.0)); stream.visible = f === 9100 || (f >= 9110 && f < 9120);
    }
    void groundY; void BRIDGE;
  };
}

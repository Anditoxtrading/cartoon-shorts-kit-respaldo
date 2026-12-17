// Cometa de fuego · THE SET STILLS (stop 3): the whole world built once, lit three ways.
// 9100 the hook (night 2, the palace yard): the general, low angle, lets out line from his reel; the kite with the burning straw dummy
//      flies high over the snowy tiled roof of the hall; the queen at the top of the steps; guards by the braziers; stars.
// 9101 afternoon at Myeonghwal: seen through the camp gate, the rebel chief on his rock points back over his shoulder at the far
//      fortress with a sneer; rebel soldiers laugh; black banners; the snowy plain below in long blue shadows.
// 9102 dawn at the star tower: the smoking crater where the star fell, the general with the white horse by its bridle, the queen with
//      joined hands, a guard; the granite tower behind, red pines under snow.
import * as THREE from "three";
import { setTextureFolder, texturesReady, projectUV } from "../../kit/real_materials";
import { buildCharacter } from "../../kit/character/build";
import { type V3, type Face } from "../../kit/character/skeleton";
import { mountSky, mountLights } from "./cielo";
import { land, wolseong, tower, crater, village, myeonghwal, ROCK_TOP } from "./mundo";
import { kite, reel, line, horse, stars } from "./utileria";
import { fire } from "./fuego";
import { headwear } from "./sombreros";
import { GENERAL, REINA, JEFE, GUARDIAS, REBELDES, DAMA, type Who } from "./reparto";
import { stance } from "./cuerpo";
import { D_SCALE, GENERAL_SPOT, KITE_AT, QUEEN_SPOT, CHIEF_ROCK, CRATER, floorY, groundY } from "./layout";
import { grounded, SHADOW } from "./sombra";

setTextureFolder("cometa_de_fuego/tex");

type Mode = "night" | "afternoon" | "dawn";
type View = { pos: V3; at: V3; fov: number; focus: V3; r: number; mode: Mode };
type Put = { who: Who; at: [number, number]; y?: number; face?: Partial<Face>; off?: number; head?: number; lean?: [number, number];
  hand?: (loc: (p: THREE.Vector3) => V3, turn: number) => Record<string, unknown> };

export async function film(scene: THREE.Scene, gl: THREE.WebGLRenderer, cam: THREE.PerspectiveCamera) {
  gl.toneMapping = THREE.NeutralToneMapping; gl.shadowMap.type = THREE.PCFSoftShadowMap;
  const skyN = await mountSky(scene, gl, "/sky/rogland_moonlit_night_2k.hdr");
  const skyA = await mountSky(scene, gl, "/sky/kloofendal_48d_partly_cloudy_puresky_2k.hdr");
  const skyD = await mountSky(scene, gl, "/sky/spruit_sunrise_2k.hdr");
  const L = mountLights(scene);
  const ground = land(), wol = wolseong(), fort = myeonghwal(), vil = village(), cr = crater();
  scene.add(ground.root, wol.root, tower(), fort.root, vil.g, cr.g);
  const sky = stars(); scene.add(sky.pts); (sky.pts.material as THREE.ShaderMaterial).uniforms.uScale.value = gl.domElement.width / 1080;
  // the kite, its line and the reel; the horse
  const K = kite(); scene.add(K.g); const R = reel(); scene.add(R); const ln = line(); scene.add(ln.mesh);
  const H = horse(); scene.add(H.g);
  const kiteLight = new THREE.PointLight("#ff9a48", 0, 26, 1.4); scene.add(kiteLight);
  const lamps = Array.from({ length: 5 }, () => { const l = new THREE.PointLight("#ffa154", 0, 16, 1.5); l.castShadow = true; l.shadow.mapSize.set(512, 512); l.shadow.bias = -0.003; scene.add(l); return l; });
  projectUV(scene);
  await texturesReady();

  const gy = (x: number, z: number) => groundY(x, z);
  const views: Record<number, View> = {
    9100: { pos: [0.9, 0.42, -0.6], at: [0.0, 7.4, -21], fov: 70, focus: [0, 2, -10], r: 22, mode: "night" },
    9101: { pos: [CHIEF_ROCK.x - 5.6, gy(CHIEF_ROCK.x, CHIEF_ROCK.z) + 1.6, CHIEF_ROCK.z + 6.2], at: [CHIEF_ROCK.x + 1.2, gy(CHIEF_ROCK.x, CHIEF_ROCK.z) + 1.9, CHIEF_ROCK.z - 1.5], fov: 60, focus: [CHIEF_ROCK.x, gy(CHIEF_ROCK.x, CHIEF_ROCK.z), CHIEF_ROCK.z + 0.5], r: 20, mode: "afternoon" },
    9102: { pos: [-130.5, gy(-130.5, -54.95) + 2.6, -54.95], at: [-141.4, gy(-138, -63) + 1.9, -66.6], fov: 55, focus: [-138, gy(-138, -63), -63], r: 16, mode: "dawn" },
  };
  /** a mark on the floor seen from a still's camera: `side` metres to the image right of the focus, `front` metres towards the lens */
  const rel = (f: number, side: number, front: number, fx?: number, fz?: number): [number, number] => { const v = views[f], ox = fx ?? v.focus[0], oz = fz ?? v.focus[2], c = new THREE.Vector2(v.pos[0] - ox, v.pos[2] - oz).normalize();
    return [ox + c.y * side + c.x * front, oz - c.x * side + c.y * front]; };
  const mood = (m: Mode) => {
    const night = m === "night";
    L.set({ storm: 0, night: night ? 1 : 0, wet: 0, flash: 0, clear: m === "afternoon" ? 0.45 : 0.2 });
    if (night) { gl.toneMappingExposure = 1.7; L.aim(-2.4, 0.7); L.sun.color.set("#a8c0ff"); L.sun.intensity = 1.5; L.fill.color.set("#7c98e0"); L.fill.groundColor.set("#5a6a90"); L.fill.intensity = 2.0; scene.environmentIntensity = 0.3; L.fog.color.set("#1e2a48"); L.fog.density = 0.0024; }
    else if (m === "afternoon") { gl.toneMappingExposure = 1.15; L.aim(-0.7, 0.24); L.sun.color.set("#ffc890"); L.sun.intensity = 4.0; L.fill.color.set("#b4c8f0"); L.fill.groundColor.set("#c8c4c8"); L.fill.intensity = 1.4; scene.environmentIntensity = 0.7; L.fog.color.set("#e8d8c8"); L.fog.density = 0.0011; }
    else { gl.toneMappingExposure = 1.25; L.aim(1.75, 0.13); L.sun.color.set("#ffb07a"); L.sun.intensity = 3.6; L.fill.color.set("#b8c8f0"); L.fill.groundColor.set("#c0c0d0"); L.fill.intensity = 1.5; scene.environmentIntensity = 0.65; L.fog.color.set("#f0d0c4"); L.fog.density = 0.0016; }
    skyN.dome.visible = night; skyA.dome.visible = m === "afternoon"; skyD.dome.visible = m === "dawn";
    scene.environment = night ? skyN.env : m === "afternoon" ? skyA.env : skyD.env;
    skyN.U.uExpo.value = 1.1; skyN.U.uRot.value = 4.3; skyN.U.uTint.value.set("#c8d4ff"); skyA.U.uTint.value.set("#ffe8d0"); skyD.U.uTint.value.set("#ffd6c4"); skyD.U.uRot.value = 2.2; for (const s of [skyN, skyA, skyD]) s.U.uNight.value = 0;
    sky.pts.visible = night; ground.mountains.color.set(night ? "#5a6a98" : m === "afternoon" ? "#ffeedd" : "#fde6dc");
    const fires = [...wol.fires, ...fort.fires]; for (const f of fires) { f.power(night ? 1 : m === "afternoon" ? 0.55 : 0.35); f.tick(17); }
    wol.windows.emissiveIntensity = night ? 1.1 : 0; for (const w of vil.windows) w.emissiveIntensity = night ? 1.2 : 0;
    for (const b of fort.banners) b.tick(23); for (const s of vil.smokes) s.tick(40); cr.smoke.tick(40);
  };

  const puts: Record<number, Put[]> = {
    9100: [
      { who: GENERAL, at: [GENERAL_SPOT.x, GENERAL_SPOT.z], off: 0.15, lean: [-0.06, 0.04], head: 0.05, face: { eyes: "moon", lid: 0.36, mouth: "smirk", mouthTilt: 0.22, brows: { ang: -0.06, height: 0.05 } },
        hand: (loc) => ({ handRAt: loc(reelEnd(1)), handL: [-0.62, 0.62, 0.28] }) },
      { who: REINA, at: [0.3, QUEEN_SPOT.z], y: 1.2, off: 0, face: { eyes: "moon", lid: 0.5, mouth: "line", mouthTilt: -0.15, brows: { ang: 0.28, height: 0.07 } }, hand: () => ({ handR: [0.62, 0.75, 0.45], handL: [-0.62, 0.75, 0.45] }) },
      { who: DAMA, at: [-1.5, QUEEN_SPOT.z - 0.4], y: 1.2, off: 0, face: { eyes: "O", mouth: "o" }, hand: () => ({ handR: [0.7, 1.3, 0.3], handL: [-0.72, 0.3, 0.3] }) },
      { who: GUARDIAS[0], at: [-4.6, -9.6], off: 0.2, face: { eyes: "O", mouth: "o", brows: { ang: 0.25, height: 0.06 } }, hand: () => ({ handR: [0.75, 1.1, 0.3], handL: [-0.75, 0.25, 0.25] }) },
      { who: GUARDIAS[1], at: [5.4, -11.0], off: -0.2, face: { eyes: "O", mouth: "wavy", brows: { ang: 0.3, height: 0.06 } }, hand: () => ({ handR: [0.75, 0.25, 0.25], handL: [-0.75, 1.15, 0.3] }) },
    ],
    9101: [
      { who: JEFE, at: [CHIEF_ROCK.x + 0.3, CHIEF_ROCK.z - 0.2], y: ROCK_TOP(), off: 0.25, lean: [0.1, 0.04], face: { eyes: "moon", lid: 0.45, mouth: "smirk", mouthTilt: -0.3, brows: { ang: -0.32, height: 0.02 } },
        hand: (loc) => { const [px, pz] = rel(9101, -0.62, 0.15, CHIEF_ROCK.x + 0.3, CHIEF_ROCK.z - 0.2); return { handRAt: loc(new THREE.Vector3(px, ROCK_TOP() + 1.38, pz)), handL: [-0.55, 0.62, 0.3] }; } },
      { who: REBELDES[0], at: rel(9101, -1.2, 1.3), off: 0.25, face: { eyes: "arc", mouth: "laugh", mouthOpen: 0.9 }, hand: () => ({ handR: [0.72, 0.2, 0.3], handL: [-0.7, 1.2, 0.3] }) },
      { who: REBELDES[1], at: rel(9101, 0.95, 2.3), off: -0.25, face: { eyes: "arc", mouth: "laugh", mouthOpen: 0.7 }, hand: () => ({ handR: [0.75, 1.25, 0.3], handL: [-0.72, 0.2, 0.25] }) },
      { who: REBELDES[2], at: rel(9101, -2.6, -1.0), off: 0.3, face: { eyes: "O", mouth: "smile" }, hand: () => ({ handR: [0.72, 0.3, 0.25], handL: [-0.72, 0.3, 0.25] }) },
      { who: REBELDES[3], at: rel(9101, 1.9, -1.9), off: -0.2, face: { eyes: "arc", mouth: "laugh", mouthOpen: 0.5 }, hand: () => ({ handR: [0.7, 1.2, 0.3], handL: [-0.72, 0.3, 0.3] }) },
    ],
    9102: [
      { who: GENERAL, at: rel(9102, -1.25, -4.3), off: 0.05, face: { eyes: "moon", lid: 0.45, mouth: "line", brows: { ang: -0.08, height: 0.04 } },
        hand: (loc) => ({ handLAt: loc(reinHand()), handR: [0.72, 0.3, 0.25] }) },
      { who: REINA, at: rel(9102, -1.2, 4.0), off: -0.05, face: { eyes: "moon", lid: 0.55, mouth: "line", brows: { ang: 0.12, height: 0.05 } }, hand: () => ({ handR: [0.05, 0.95, 0.62], handL: [-0.05, 0.95, 0.62] }) },
      { who: GUARDIAS[2], at: rel(9102, 1.3, 3.7), off: -0.1, face: { eyes: "O", mouth: "line" }, hand: () => ({ handR: [0.75, 1.15, 0.3], handL: [-0.75, 0.3, 0.25] }) },
    ],
  };
  // where things are, per still
  // the reel, held at the general's right side (image left), tilted, so both ink arms show and the line leaves clear of his face
  R.scale.setScalar(0.8);
  const gc = (() => { const c = new THREE.Vector2(views[9100].pos[0] - GENERAL_SPOT.x, views[9100].pos[2] - GENERAL_SPOT.z).normalize(); return { toCam: new THREE.Vector3(c.x, 0, c.y), right: new THREE.Vector3(c.y, 0, -c.x) }; })();
  const reelAt = new THREE.Vector3(GENERAL_SPOT.x, 0.78, GENERAL_SPOT.z).addScaledVector(gc.right, -0.62).addScaledVector(gc.toCam, 0.05);
  const reelAxis = gc.toCam.clone().multiplyScalar(0.9).addScaledVector(gc.right, -0.3).normalize();
  function reelEnd(s: 1 | -1) { return reelAt.clone().addScaledVector(reelAxis, s * 0.34); }
  function horseAt() { return rel(9102, 0.7, -4.6); }
  const chin = () => { H.g.updateMatrixWorld(true); return H.g.localToWorld(new THREE.Vector3(-0.985, 1.24, 0.02)); };
  function reinHand() { const [gx, gz] = rel(9102, -1.25, -4.3), c = chin(); return new THREE.Vector3(gx, c.y - 0.25, gz).lerp(c, 0.45).setY(c.y - 0.32); }
  const rein = line(); (rein.mesh.material as THREE.MeshStandardMaterial).color.set("#8a2a24"); (rein.mesh.material as THREE.MeshStandardMaterial).emissive.set("#000000"); scene.add(rein.mesh);
  // a bronze brazier in the foreground of the hook
  const braz = new THREE.Group(); { const bz = new THREE.MeshStandardMaterial({ color: "#6a4a2a", roughness: 0.45, metalness: 0.7 });
    const bowl = new THREE.Mesh(new THREE.SphereGeometry(0.42, 18, 10, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), bz); bowl.position.y = 1.02; braz.add(bowl);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.04, 6, 24), bz); rim.rotation.x = Math.PI / 2; rim.position.y = 1.02; braz.add(rim);
    for (let k = 0; k < 3; k++) { const a = k * 2.094, lg = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.04, 1.05, 6), bz); lg.position.set(Math.cos(a) * 0.3, 0.5, Math.sin(a) * 0.3); lg.rotation.set(Math.sin(a) * 0.25, 0, -Math.cos(a) * 0.25); braz.add(lg); }
    const coals = new THREE.Mesh(new THREE.CircleGeometry(0.38, 16), new THREE.MeshBasicMaterial({ color: "#ff7a30" })); coals.rotation.x = -Math.PI / 2; coals.position.y = 1.0; braz.add(coals); }
  const brazFire = fire(1.3, 0.8, { tongues: 5, glow: 0.8, smoke: true, smokeH: 6 }); brazFire.g.position.y = 1.0; braz.add(brazFire.g); scene.add(braz);
  const brazLight = new THREE.PointLight("#ff9a50", 0, 8, 1.8); scene.add(brazLight);

  let actors: THREE.Object3D[] = [];
  return (f: number) => {
    const v = views[f] ?? views[9100], night = v.mode === "night";
    cam.position.set(...v.pos); cam.fov = v.fov; cam.near = 0.05; cam.far = 3000; cam.updateProjectionMatrix(); cam.lookAt(...v.at); cam.updateMatrixWorld();
    for (const s of [skyN, skyA, skyD]) s.dome.position.copy(cam.position); sky.tick(f, cam);
    mood(v.mode); L.fit(new THREE.Vector3(...v.focus), v.r);
    // the kite and its line (only on the night of the launch)
    K.g.visible = R.visible = ln.mesh.visible = f === 9100; kiteLight.intensity = 0;
    if (f === 9100) { K.g.position.set(KITE_AT.x, KITE_AT.y, KITE_AT.z); K.g.rotation.y = Math.atan2(GENERAL_SPOT.x - KITE_AT.x, GENERAL_SPOT.z - KITE_AT.z); K.tick(31, 1); K.g.updateMatrixWorld(true);
      R.position.copy(reelAt); R.quaternion.setFromUnitVectors(new THREE.Vector3(1, 0, 0), reelAxis); R.updateMatrixWorld(true);
      ln.set(reelAt.clone(), K.g.localToWorld(K.anchor.clone()), 0.04);
      kiteLight.position.copy(K.dummy.getWorldPosition(new THREE.Vector3())); kiteLight.intensity = 240; }
    H.g.visible = rein.mesh.visible = f === 9102; if (f === 9102) { const [hx, hz] = horseAt(); H.g.position.set(hx, floorY(hx, hz), hz); H.face(cam.position.x, cam.position.z, -1); rein.set(chin(), reinHand(), 0.12); }
    braz.visible = f === 9100; brazLight.intensity = 0;
    if (f === 9100) { const [bx, bz] = rel(9100, -1.75, 1.1, GENERAL_SPOT.x, GENERAL_SPOT.z); braz.position.set(bx, floorY(bx, bz), bz); brazFire.tick(f); brazFire.power(1); brazLight.position.set(bx, 1.8, bz); brazLight.intensity = 5; }
    cr.g.visible = true; cr.glow.material.opacity = 0;
    // the nearest fires light the scene at night
    const near = [...wol.lamps, ...fort.lamps].map((q) => ({ q, d: q.distanceTo(new THREE.Vector3(...v.focus)) })).sort((a, b) => a.d - b.d);
    lamps.forEach((l, i) => { l.intensity = night ? 7 : v.mode === "afternoon" ? 1.5 : 1.0; if (near[i]) l.position.copy(near[i].q); });
    for (const a of actors) scene.remove(a); actors = [];
    for (const p of puts[f] ?? []) {
      const at0 = new THREE.Vector3(p.at[0], p.y ?? floorY(p.at[0], p.at[1]), p.at[1]), S = D_SCALE * (p.who.style.size ?? 1);
      const loc = (q: THREE.Vector3): V3 => [(q.x - at0.x) / S, (q.y - at0.y) / S, (q.z - at0.z) / S];
      const camL = loc(cam.position), camAz = Math.atan2(cam.position.x - at0.x, cam.position.z - at0.z), turn = camAz + (p.off ?? 0);
      const face = { ...p.who.face, ...(p.face ?? {}) } as Face;
      const extra = p.hand ? p.hand(loc, turn) : {};
      const pose = stance({ at: [0, 0], turn, weight: 1, open: 0.05, lean: p.lean, head: { turn: camAz + 0.08, tilt: 0.03 + (p.head ?? 0) }, handR: [0.72, 0.3, 0.25], handL: [-0.72, 0.3, 0.25], face, ...extra } as Parameters<typeof stance>[0]);
      const SH = SHADOW[night ? "night" : v.mode === "dawn" ? "dawn" : "day"];
      const lampsNear = night ? near.slice(0, 2).map(({ q }) => ({ pos: loc(q), color: "#ffa060", strength: 1.2, reach: 9 / S })) : [];
      void lampsNear;
      const ch = buildCharacter(pose, p.who.style, { cam: camL, light: night ? [0.25, 0.6, -0.75] : L.sunDir.toArray() as V3, shadow: SH.color, shadowStrength: SH.strength, shadowLength: v.mode === "night" ? 1.0 : 1.6,
        site: night ? { color: "#ffc890", ambient: "#a8b8e8" } : v.mode === "afternoon" ? { color: "#ffd8b0", ambient: "#d0d8f0" } : { color: "#ffd8c0", ambient: "#d8dcf4" } });
      if (p.who.hat) ch.add(headwear(p.who.hat.kind, pose, camL, { color: p.who.hat.color, band: p.who.hat.band }));
      ch.position.copy(at0); ch.scale.setScalar(S); grounded(ch, S); scene.add(ch); actors.push(ch);
    }
    void CRATER;
  };
}

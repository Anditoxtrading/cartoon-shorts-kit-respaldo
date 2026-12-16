// El carpintero · THE SET STILLS (stop 3): the whole world built once, lit three ways.
// 9100 the hook (morning, the square): the architect whispers in the fat carpenter's ear, the carpenter stares at his palms,
//      the cart in front of his shop, the baptistery behind. 9101 night, the narrow street: he knocks on his own door, the barred
//      window glows. 9102 the cell at night: four prisoners raise their bowls, the jailed judge with a hand on his shoulder.
import * as THREE from "three";
import { setTextureFolder, texturesReady, projectUV } from "../../kit/real_materials";
import { buildCharacter } from "../../kit/character/build";
import { type V3, type Face } from "../../kit/character/skeleton";
import { inkOutline } from "../../kit/ink";
import { mountSky, mountLights } from "./cielo";
import { florence, shopInside, cart, cell, GLOW } from "./firenze";
import { headwear } from "./sombreros";
import { CARP, ARCH, PRISONERS, JUDGE, type Who } from "./reparto";
import { stance, dl } from "./cuerpo";
import { D_SCALE, CART, HOOK, DOOR, STREET, CELL } from "./layout";

setTextureFolder("carpintero_florencia/tex");

type Mode = "morning" | "night" | "cell";
type View = { pos: V3; at: V3; fov: number; focus: V3; r: number; mode: Mode };
type Put = { who: Who; at: [number, number]; y?: number; face?: Partial<Face>; off?: number; head?: number; lean?: [number, number]; bowl?: THREE.Vector3; hand?: (loc: (p: THREE.Vector3) => V3, turn: number) => Partial<Parameters<typeof stance>[0]> };

export async function film(scene: THREE.Scene, gl: THREE.WebGLRenderer, cam: THREE.PerspectiveCamera) {
  gl.toneMapping = THREE.NeutralToneMapping; gl.shadowMap.type = THREE.PCFSoftShadowMap;
  const sky = await mountSky(scene, gl, "/sky/spruit_sunrise_2k.hdr");
  const L = mountLights(scene);
  const town = florence(); scene.add(town.root);
  scene.add(shopInside());
  const ct = cart(); ct.position.set(CART.x, 0, CART.z); ct.rotation.y = CART.ry; inkOutline(ct, { width: 0.012, min: 1.2, max: 4 }); scene.add(ct);
  const jail = cell(); scene.add(jail.g);
  projectUV(scene);
  await texturesReady();

  // night: a warm point light per wall lantern near the focus (the nearest six), the barred window's glow; cell: moon shaft and a candle
  const lampLights = Array.from({ length: 6 }, () => { const l = new THREE.PointLight("#ffa154", 0, 11, 1.6); l.castShadow = true; l.shadow.mapSize.set(512, 512); l.shadow.bias = -0.003; scene.add(l); return l; });
  const grille = new THREE.PointLight("#ffb466", 0, 5, 1.6); grille.position.set(STREET.x1 - 0.5, 1.9, 25.3); scene.add(grille);
  const moon = new THREE.SpotLight("#9fb6ff", 0, 14, 0.32, 0.5, 1.0); moon.position.set(CELL.win.x - 1.6, CELL.win.y + 3.0, CELL.z0 - 2.4); moon.target.position.set(61.0, 0.8, -0.3); moon.castShadow = true; moon.shadow.mapSize.set(1024, 1024); scene.add(moon, moon.target);
  const candle = new THREE.PointLight("#ffb35c", 0, 6, 1.5); candle.position.copy(jail.candle); candle.castShadow = true; candle.shadow.mapSize.set(512, 512); scene.add(candle);
  const cellFill = new THREE.PointLight("#9aa6c8", 0, 9, 1.2); cellFill.position.set(CELL.x0 + 2.2, CELL.h - 0.8, CELL.z0 + 3.2); scene.add(cellFill);

  const doorLight = new THREE.PointLight("#ffc890", 0, 4, 1.5); doorLight.position.set(DOOR.x - 1.0, 2.4, DOOR.z + 0.2); scene.add(doorLight);
  const views: Record<number, View> = {
    9100: { pos: [13.75, 1.05, -0.8], at: [10.9, 1.7, -4.1], fov: 62, focus: [6, 2, -8], r: 22, mode: "morning" },
    9101: { pos: [14.75, 1.35, 24.05], at: [16.6, 1.6, 27.45], fov: 58, focus: [15, 2, 28], r: 14, mode: "night" },
    9102: { pos: [62.0, 1.95, 2.75], at: [60.44, 1.1, -0.93], fov: 66, focus: [59, 1, -1], r: 6, mode: "cell" },
  };
  const mood = (m: Mode, focus: THREE.Vector3) => {
    const night = m !== "morning";
    gl.toneMappingExposure = m === "morning" ? 1.4 : m === "night" ? 1.75 : 2.0;
    L.set({ storm: 0, night: night ? 1 : 0, wet: 0, flash: 0, clear: 0.3 });
    if (night) { L.sun.color.set("#9db8ff"); L.sun.intensity = m === "cell" ? 0 : 1.5; L.fill.color.set("#7c98e0"); L.fill.groundColor.set("#2c3040"); L.fill.intensity = m === "cell" ? 0.9 : 1.9; scene.environmentIntensity = m === "cell" ? 0.05 : 0.2; L.fog.color.set("#1c2440"); L.fog.density = 0.008; L.aim(-1.2, 0.7); }
    else { L.aim(-1.3, 0.38); scene.environmentIntensity = 0.85; L.sun.color.set("#ffd9a0"); L.sun.intensity = 4.2; }
    sky.U.uNight.value = night ? 0.85 : 0; sky.U.uTint.value.set(night ? "#c8d4ff" : "#ffeedd");
    const near = town.lamps.map((q) => ({ q, d: q.distanceTo(focus) })).sort((a, b) => a.d - b.d);
    lampLights.forEach((l, i) => { l.intensity = m === "night" ? 3.0 : 0; l.color.set("#ffcc96"); if (near[i]) l.position.copy(near[i].q).add(new THREE.Vector3(0, -0.1, 0)); });
    grille.intensity = m === "night" ? 4 : 0; doorLight.intensity = m === "night" ? 3 : 0;
    moon.intensity = m === "cell" ? 70 : 0; candle.intensity = m === "cell" ? 7 : 0; cellFill.intensity = m === "cell" ? 5 : 0;
    scene.traverse((o) => { const me = o as THREE.Mesh, mt = me.material as THREE.MeshStandardMaterial; if (me.isMesh && mt?.emissive && mt.emissive.getHexString() === GLOW.slice(1)) mt.emissiveIntensity = m === "night" ? 1.6 : 0; });
  };

  /** screen frame for a mark seen from a camera: c towards the lens, s to the image right (both flat) */
  const frame = (p: [number, number], camAt: V3) => { const c = new THREE.Vector3(camAt[0] - p[0], 0, camAt[2] - p[1]).normalize(); return { c, s: new THREE.Vector3(c.z, 0, -c.x), at: (h: number, side: number, front: number) => new THREE.Vector3(p[0], h, p[1]).addScaledVector(new THREE.Vector3(c.z, 0, -c.x), side).addScaledVector(c, front) }; };
  const H0 = frame(HOOK.carp, views[9100].pos), HA = frame(HOOK.arch, views[9100].pos);
  const toCarp = new THREE.Vector3(HOOK.carp[0] - HOOK.arch[0], 0, HOOK.carp[1] - HOOK.arch[1]).normalize();
  const ring = (az: number, d: number): [number, number] => [62 + d * Math.sin(az * Math.PI / 180), 2.75 + d * Math.cos(az * Math.PI / 180)]; // marks by bearing from the 9102 lens
  // two prisoners in front, two behind them in the gaps; each bowl goes to the side where nobody stands
  const PRIS = [ring(213, 5.0), ring(221, 5.0), ring(208, 6.6), ring(217, 6.6)], BOWL = [-0.46, 0.46, 0.46, 0], JM = ring(187.5, 3.3), CM = ring(198, 3.1);
  const C9 = frame(CM, views[9102].pos);
  const puts: Record<number, Put[]> = {
    9100: [
      // the carpenter stares down at his palms, held in front of his chest (hand balls over the tunic, clear of the face)
      { who: CARP, at: HOOK.carp, off: -0.25, head: -0.3, face: { eyes: "O", eyesY: -0.09, mouth: "wavy", brows: { ang: 0.26, height: 0.08 } },
        hand: (loc, t) => ({ handRAt: loc(H0.at(1.02, -0.16, 0.36)), handLAt: loc(H0.at(1.02, 0.16, 0.36)), elbowR: dl(t, 1, -0.6, 0), elbowL: dl(t, -1, -0.6, 0) }) },
      // the architect leans in to his ear, his right hand (image left) cupped at his mouth on the carpenter's side
      { who: ARCH, at: HOOK.arch, off: 0.35, lean: [toCarp.x * 0.1, toCarp.z * 0.1], face: { eyes: "moon", lid: 0.4, mouth: "smirk", mouthTilt: 0.16, brows: { ang: -0.14, height: 0.03 } },
        hand: (loc, t) => ({ handRAt: loc(HA.at(1.02, -0.44, 0.12)), elbowR: dl(t, 0.9, -0.6, 0.3), handL: [-0.5, 0.3, 0.2] }) },
    ],
    9101: [
      // the carpenter, just past the door, knocks on the lit planks with his near fist (in front of him: nothing hides it)
      { who: CARP, at: [DOOR.x - 0.28, DOOR.z + 0.62], off: 0.5, face: { eyes: "O", mouth: "o", brows: { ang: 0.12, height: 0.05 } },
        hand: (loc) => ({ handRAt: loc(new THREE.Vector3(DOOR.x + 0.05, 1.5, DOOR.z + 0.2)), elbowR: [0.8, -0.8, 0.2], handL: [-0.55, 0.35, 0.2] }) },
    ],
    9102: [
      // four prisoners raise their bowls (bowl in the right hand, image left, above the head line)
      ...PRISONERS.map((p, i): Put => { const F = frame(PRIS[i], views[9102].pos), side = BOWL[i], bowl = side ? F.at(1.36 * (p.style.size ?? 1), side, 0.14) : undefined;
        return { who: p, at: PRIS[i], off: 0.1 * (i - 1.5), bowl, face: { eyes: i % 2 ? "arc" : "O", mouth: "laugh", mouthOpen: 0.6 } as Partial<Face>,
          hand: (loc) => !bowl ? { handR: [0.5, 0.35, 0.2], handL: [-0.5, 0.35, 0.2] } : side < 0 ? { handRAt: loc(bowl.clone().add(new THREE.Vector3(0, -0.05, 0))), handL: [-0.45, 0.35, 0.2] } : { handLAt: loc(bowl.clone().add(new THREE.Vector3(0, -0.05, 0))), handR: [0.45, 0.35, 0.2] } }; }),
      // the judge, beside him: right hand up in an oath, left hand on the carpenter's near shoulder
      { who: JUDGE, at: JM, off: -0.2, face: { eyes: "moon", lid: 0.4, mouth: "line", brows: { ang: 0.12, height: 0.03 } },
        hand: (loc, t) => ({ handL: [-1.0, 1.95, 0.3], elbowL: dl(t, -1, -0.5, 0), handRAt: loc(C9.at(1.22, 0.26, 0.06)), elbowR: dl(t, 1, -0.3, 0.3) }) },
      { who: CARP, at: CM, off: 0.3, face: { eyes: "O", eyesY: -0.07, mouth: "wavy", brows: { ang: 0.34, height: 0 } } },
    ],
  };
  const bowlGeo = new THREE.SphereGeometry(0.1, 14, 8, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), bowlMat = new THREE.MeshStandardMaterial({ color: "#8a5a30", roughness: 0.8, side: THREE.DoubleSide });

  let actors: THREE.Object3D[] = [];
  return (f: number) => {
    const v = views[f] ?? views[9100];
    cam.position.set(...v.pos); cam.fov = v.fov; cam.near = 0.1; cam.far = 900; cam.updateProjectionMatrix(); cam.lookAt(...v.at); cam.updateMatrixWorld();
    sky.dome.position.copy(cam.position); sky.U.uTime.value = f;
    const focus = new THREE.Vector3(...v.focus); mood(v.mode, focus); L.fit(focus, v.r);
    for (const a of actors) scene.remove(a); actors = [];
    const night = v.mode !== "morning";
    for (const p of puts[f] ?? []) {
      const at0 = new THREE.Vector3(p.at[0], p.y ?? 0, p.at[1]), S = D_SCALE * (p.who.style.size ?? 1);
      const loc = (q: THREE.Vector3): V3 => [(q.x - at0.x) / S, (q.y - at0.y) / S, (q.z - at0.z) / S];
      const camL = loc(cam.position), camAz = Math.atan2(cam.position.x - at0.x, cam.position.z - at0.z), turn = camAz + (p.off ?? 0);
      const face = { ...p.who.face, ...(p.face ?? {}) } as Face;
      const extra = p.hand ? p.hand(loc, turn) : {};
      const pose = stance({ at: [0, 0], turn, weight: 1, open: 0.05, lean: p.lean, head: { turn: camAz + 0.1, tilt: 0.03 + (p.head ?? 0) }, handR: [0.5, 0.35, 0.15], handL: [-0.5, 0.35, 0.15], face, ...extra });
      const lampsNear = v.mode === "night" ? town.lamps.map((q) => ({ q, d: q.distanceTo(at0) })).sort((a, b) => a.d - b.d).slice(0, 2).map(({ q }) => ({ pos: q.toArray() as [number, number, number], color: "#ffa060", strength: 1.3, reach: 6 }))
        : v.mode === "cell" ? [{ pos: jail.candle.toArray() as [number, number, number], color: "#ffa860", strength: 1.1, reach: 4 }] : [];
      const lightDir = v.mode === "cell" ? [-0.35, 0.6, -0.7] as V3 : night ? [0.2, 0.55, 0.8] as V3 : L.sunDir.toArray() as V3;
      const ch = buildCharacter(pose, p.who.style, { cam: camL, light: lightDir, shadowStrength: night ? 0.55 : 0.5, shadowLength: 1.1, site: night ? { color: "#ffd8b0", ambient: v.mode === "cell" ? "#8a92aa" : "#8090c8", lamps: lampsNear } : { color: "#fff0dc", ambient: "#dfe6ff" } });
      if (p.who.hat) ch.add(headwear(p.who.hat.kind, pose, camL, { color: p.who.hat.color, band: p.who.hat.band }));
      ch.position.copy(at0); ch.scale.setScalar(S); scene.add(ch); actors.push(ch);
      if (p.bowl) { const b = new THREE.Mesh(bowlGeo, bowlMat); b.position.copy(p.bowl).add(new THREE.Vector3(0, 0.06, 0)); inkOutline(b, { width: 0.012, min: 1.2, max: 4 }); scene.add(b); actors.push(b); }
    }
  };
}

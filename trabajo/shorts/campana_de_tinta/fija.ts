// La campana · THE SET STILLS (stop 3): the whole world built once, lit three ways.
// 9100 the hook (night, rear hall): the first suspect puts his hand through the slit of the black curtain, the bell's crown over it,
//      the other six queue towards the door. 9101 the courtyard in the afternoon from above the gate. 9102 the silk street.
import * as THREE from "three";
import { setTextureFolder, texturesReady } from "../../kit/real_materials";
import { buildCharacter } from "../../kit/character/build";
import { solvePose, type V3, type Face } from "../../kit/character/skeleton";
import { mountSky, mountLights } from "./cielo";
import { court, street, wall } from "./yamen";
import { hallInside, judgeTable } from "./salon";
import { headwear } from "./sombreros";
import { JUDGE, GUARDS, SUSPECTS, CLERK, type Who } from "./reparto";
import { stance, dl } from "./cuerpo";
import { D_SCALE, REAR, DESK, HALL, STREET, GATE, slitAt, queue, CURTAIN } from "./layout";

setTextureFolder("campana_de_tinta/tex");

type View = { pos: V3; at: V3; fov: number; focus: V3; r: number; mode: "night" | "day" | "dusk" };
type Put = { who: Who; at: [number, number]; y: number; face?: Partial<Face>; off?: number; hand?: (loc: (p: THREE.Vector3) => V3, turn: number) => Partial<Parameters<typeof stance>[0]> };

export async function film(scene: THREE.Scene, gl: THREE.WebGLRenderer, cam: THREE.PerspectiveCamera) {
  gl.toneMapping = THREE.NeutralToneMapping; gl.shadowMap.type = THREE.PCFSoftShadowMap;
  const sky = await mountSky(scene, gl, "/sky/kloofendal_48d_partly_cloudy_puresky_2k.hdr");
  const L = mountLights(scene);
  scene.add(court(), street());
  { const g = new THREE.Group(); for (const [a, b] of [[STREET.x0, -8.2], [8.2, STREET.x1]]) wall(g, a, GATE.z, b, GATE.z, 3.6); scene.add(g); } // neighbours' walls along the street
  const hall = hallInside(); scene.add(hall.g);
  const desk = judgeTable(); desk.position.set(DESK.x, HALL.floor, DESK.z); scene.add(desk);
  await texturesReady();

  // lantern and candle light (night only): two shadow casters at the curtain, the rest soft
  const warm = hall.lamps.map((p, i) => { const l = new THREE.PointLight("#ff9b52", 0, 9, 1.6); l.position.copy(p).add(new THREE.Vector3(0, -0.05, 0)); if (i < 2) { l.castShadow = true; l.shadow.mapSize.set(1024, 1024); l.shadow.bias = -0.002; } scene.add(l); return l; });
  const moon = new THREE.DirectionalLight("#7f9cff", 0); moon.position.set(-4, 6, -12); moon.target.position.set(0, 0, -22); scene.add(moon, moon.target); // moonlight through the lattice doors (no shadow)
  // a warm key on the bell from the front lantern side and a cool rim from behind (night only)
  const bellKey = new THREE.SpotLight("#ffc48a", 0, 7, 0.45, 0.6, 1.4); bellKey.position.set(slitAt()[0] - 1.2, REAR.floor + 3.3, CURTAIN.z1 + 1.6); bellKey.target.position.set(slitAt()[0], REAR.floor + 2.0, CURTAIN.z0 + 0.75); scene.add(bellKey, bellKey.target);
  const bellRim = new THREE.PointLight("#9fb8ff", 0, 3.5, 1.5); bellRim.position.set(slitAt()[0] + 0.6, REAR.floor + 2.9, CURTAIN.z0 - 0.5); scene.add(bellRim);
  const candles = [0.65, 1.4].map((dx) => { const l = new THREE.PointLight("#ffc070", 0, 4, 2); l.position.set(slitAt()[0] + dx, REAR.floor + 1.45, CURTAIN.z1 + 0.3); scene.add(l); return l; });

  const views: Record<number, View> = {
    9100: { pos: [2.85, REAR.floor + 1.55, CURTAIN.z1 + 2.5], at: [0.75, REAR.floor + 1.45, CURTAIN.z1 - 0.1], fov: 64, focus: [0.5, 1, -21], r: 9, mode: "night" },
    9101: { pos: [1.2, 3.4, 3.2], at: [0, 1.35, -7.6], fov: 62, focus: [0, 1, -2], r: 16, mode: "day" },
    9102: { pos: [10, 2.6, 11.2], at: [-3, 1.7, 11.0], fov: 70, focus: [2, 1, 11], r: 16, mode: "day" },
  };
  const mood = (m: View["mode"]) => {
    const night = m === "night";
    gl.toneMappingExposure = night ? 1.55 : 1.25;
    L.set({ storm: 0, night: night ? 1 : 0, wet: 0, flash: 0, clear: m === "dusk" ? 0.4 : 0.2 });
    if (night) { L.sun.color.set("#9db8ff"); L.sun.intensity = 1.1; L.fill.color.set("#7c98e0"); L.fill.groundColor.set("#2a3040"); L.fill.intensity = 1.6; scene.environmentIntensity = 0.18; L.fog.color.set("#1c2440"); L.fog.density = 0.006; L.aim(0.15, 0.55); }
    else { L.aim(-0.75, 0.42); scene.environmentIntensity = 0.75; }
    sky.U.uNight.value = night ? 0.88 : 0; sky.U.uTint.value.set(night ? "#c8d4ff" : "#ffe9d0");
    for (const l of warm) l.intensity = night ? 4.5 : 0; moon.intensity = night ? 1.9 : 0; bellKey.intensity = night ? 16 : 0; bellRim.intensity = night ? 5 : 0; for (const l of candles) l.intensity = night ? 2.2 : 0;
    scene.traverse((o) => { const me = o as THREE.Mesh, mt = me.material as THREE.MeshStandardMaterial; if (me.isMesh && mt?.emissive && mt.emissiveIntensity !== undefined && mt.color?.getHexString() === "d8382a") mt.emissiveIntensity = night ? 0.9 : 0.12; });
  };

  const puts: Record<number, Put[]> = {
    9100: [
      { who: SUSPECTS[0], at: [slitAt()[0] - 0.5, CURTAIN.z1 + 0.32], y: REAR.floor + 0.08, off: -0.35, face: { eyes: "O", mouth: "wavy", brows: { ang: 0.22, height: 0.06 } },
        hand: (loc, turn) => ({ handLAt: loc(new THREE.Vector3(slitAt()[0] - 0.02, REAR.floor + 1.05, CURTAIN.z1 + 0.05)), handR: [0.42, 0.6, 0.3], elbowL: dl(turn, -1.2, -0.3, 0.2), lean: [0, 0] }) },
      ...[1, 2, 3, 4, 5, 6].map((i): Put => ({ who: SUSPECTS[i], at: queue(i), y: REAR.floor + 0.08, off: 0.2 - 0.1 * i,
        face: i === 6 ? { eyes: "moon", lid: 0.45, mouth: "line", brows: { ang: -0.12, height: 0 } } : i % 2 ? { eyes: "O", mouth: "line", brows: { ang: 0.14, height: 0.04 } } : { eyes: "moon", lid: 0.3, mouth: "wavy", brows: { ang: 0.1, height: 0.03 } } })),
      { who: GUARDS[0], at: [-3.0, CURTAIN.z1 + 1.6], y: REAR.floor + 0.08, off: 0.4, face: { eyes: "arc", mouth: "smile", brows: { ang: 0.12, height: 0.04 } } },
    ],
    9101: [
      { who: JUDGE, at: [DESK.x, DESK.z - 0.75], y: HALL.floor, off: 0, face: { eyes: "moon", lid: 0.45, mouth: "line", brows: { ang: -0.16, height: 0 } }, hand: () => ({ handR: [0.45, 0.85, 0.6], handL: [-0.5, 0.82, 0.6] }) },
      { who: CLERK, at: [DESK.x + 1.9, DESK.z - 0.3], y: HALL.floor, off: -0.3 },
      ...SUSPECTS.map((s, i): Put => ({ who: s, at: [-3.0 + i, -3.6 + 0.12 * Math.abs(i - 3)], y: 0, off: 0.1 * (i - 3), face: { eyes: "O", mouth: i % 2 ? "line" : "wavy", brows: { ang: 0.15, height: 0.04 } }, hand: (_l, t) => ({ handR: dl(t, 0.25, 0.75, 0.35), handL: [-0.45, 0.45, 0.2] }) })),
      { who: GUARDS[0], at: [-4.6, -4.4], y: 0, off: 0.3 }, { who: GUARDS[1], at: [4.6, -4.4], y: 0, off: -0.3 },
    ],
    9102: [
      { who: SUSPECTS[6], at: [1.6, 10.6], y: 0, off: -0.4, face: { eyes: "moon", lid: 0.4, mouth: "smirk", brows: { ang: -0.1, height: 0.02 } } },
      { who: SUSPECTS[1], at: [0.5, 10.4], y: 0, off: 0.3 }, { who: SUSPECTS[3], at: [-2.5, 12.6], y: 0, off: -0.2 },
    ],
  };

  let actors: THREE.Object3D[] = [];
  return (f: number) => {
    const v = views[f] ?? views[9100];
    cam.position.set(...v.pos); cam.fov = v.fov; cam.near = 0.1; cam.far = 600; /* depth precision: the face features sit a hair over the head */ cam.updateProjectionMatrix(); cam.lookAt(...v.at); cam.updateMatrixWorld();
    sky.dome.position.copy(cam.position); sky.U.uTime.value = f;
    mood(v.mode); L.fit(new THREE.Vector3(...v.focus), v.r);
    for (const a of actors) scene.remove(a); actors = [];
    const night = v.mode === "night";
    for (const p of puts[f] ?? []) {
      const at0 = new THREE.Vector3(p.at[0], p.y, p.at[1]), S = D_SCALE * (p.who.style.size ?? 1);
      const loc = (q: THREE.Vector3): V3 => [(q.x - at0.x) / S, (q.y - at0.y) / S, (q.z - at0.z) / S];
      const camL = loc(cam.position), camAz = Math.atan2(cam.position.x - at0.x, cam.position.z - at0.z), turn = camAz + (p.off ?? 0);
      const face = { ...p.who.face, ...(p.face ?? {}) } as Face;
      const extra = p.hand ? p.hand(loc, turn) : {};
      const pose = stance({ at: [0, 0], turn, weight: 1, open: 0.05, head: { turn: camAz + 0.1, tilt: 0.03 }, handR: [0.5, 0.35, 0.15], handL: [-0.5, 0.35, 0.15], face, ...extra });
      const lamps = night ? hall.lamps.map((q) => ({ q, d: q.distanceTo(at0) })).sort((a, b) => a.d - b.d).slice(0, 2).map(({ q }) => ({ pos: q.toArray() as [number, number, number], color: "#ffa060", strength: 1.3, reach: 4.5 })) : [];
      const lightDir = night ? [0.2, 0.55, 0.8] as V3 : L.sunDir.toArray() as V3;
      const ch = buildCharacter(pose, p.who.style, { cam: camL, light: lightDir, shadowStrength: night ? 0.55 : 0.5, shadowLength: 1.1, site: night ? { color: "#ffd2a8", ambient: "#8090c8", lamps } : { color: "#fff0dc", ambient: "#dfe6ff" } });
      if (p.who.hat) ch.add(headwear(p.who.hat.kind, pose, camL, { color: p.who.hat.color, band: p.who.hat.band }));
      ch.position.copy(at0); ch.scale.setScalar(S); scene.add(ch); actors.push(ch);
      void solvePose;
    }
  };
}

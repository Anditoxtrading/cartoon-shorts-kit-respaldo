// Las diez monedas · THE SET STILLS (stop 3): the whole world built once, three looks.
// 9100 the hook (night, the river): the judge shin-deep in the dark water, stooped, a torch in his hand, the coins glinting on the
//      bed at his feet; his servant at the water's edge with a bundle of torches; the fat merchant on the arched bridge behind,
//      doubled up laughing; the moon over the bridge, lit houses and red maples on the banks.
// 9101 the judge's room (night, warm): he kneels at a low table: a dish of salt and one dried fish; patched hemp kimono, paper lamp.
// 9102 the big exaggeration (night, high): the whole town in the river with torches, rows that run away downstream past the bridge.
import * as THREE from "three";
import { setTextureFolder, texturesReady, projectUV } from "../../kit/real_materials";
import { buildCharacter } from "../../kit/character/build";
import { type V3, type Face, type Pose3, solvePose } from "../../kit/character/skeleton";
import { mountSky, mountLights } from "./cielo";
import { river, room } from "./mundo";
import { coin, glint, torch, bundle, supper, type Torch } from "./utileria";
import { headwear } from "./sombreros";
import { JUEZ, CRIADO, COMERCIANTE, PUEBLO, type Who } from "./reparto";
import { stance, kneel } from "./cuerpo";
import { D_SCALE, BRIDGE, deckY, groundY, HOUSE, HALF } from "./layout";
import { grounded, SHADOW } from "./sombra";

setTextureFolder("diez_monedas/tex");
type Mode = "night" | "room";
type View = { pos: V3; at: V3; fov: number; focus: V3; r: number; mode: Mode };
type Hands = { handR?: V3; handL?: V3; handRAt?: V3; handLAt?: V3 };
type Put = { who: Who; at: [number, number]; y?: number; kneel?: boolean; drop?: number; face?: Partial<Face>; off?: number; head?: number; lean?: [number, number]; bend?: [number, number];
  hand?: (loc: (p: THREE.Vector3) => V3, at0: THREE.Vector3, S: number) => Hands; torch?: "R" | "L"; bundle?: boolean };

export async function film(scene: THREE.Scene, gl: THREE.WebGLRenderer, cam: THREE.PerspectiveCamera) {
  gl.toneMapping = THREE.NeutralToneMapping; gl.shadowMap.type = THREE.PCFSoftShadowMap;
  const sky = await mountSky(scene, gl, "/sky/rogland_moonlit_night_2k.hdr");
  const L = mountLights(scene);
  const R = river(), RM = room();
  scene.add(R.root, RM.g);
  projectUV(scene);
  await texturesReady();
  // warm point lights: they follow the nearest torches of each view; one in the room's lamp
  const lights = Array.from({ length: 6 }, (_, i) => { const l = new THREE.PointLight("#ffa050", 0, 9, 1.6); l.castShadow = i < 2; l.shadow.mapSize.set(512, 512); l.shadow.bias = -0.004; scene.add(l); return l; });
  const lampL = new THREE.PointLight("#ffb868", 0, 7, 1.4); lampL.castShadow = true; lampL.shadow.mapSize.set(1024, 1024); lampL.shadow.bias = -0.003; scene.add(lampL);
  // the ten coins on the bed and their glints; the table
  const coins = Array.from({ length: 10 }, () => { const c = coin(); scene.add(c); return c; });
  const glints = coins.map(() => { const s = glint(0.1); scene.add(s); return s; });
  const table = supper(); scene.add(table);
  const torches: Torch[] = Array.from({ length: 44 }, () => { const t = torch(); scene.add(t.g); return t; });
  const bun = bundle(); scene.add(bun);
  // where a body enters the water: a pale ring and a fainter wider ripple
  const ringM = new THREE.MeshBasicMaterial({ color: "#d4e4f6", transparent: true, opacity: 0.6, depthWrite: false, toneMapped: false }), ripM = ringM.clone(); ripM.opacity = 0.22;
  const rings = Array.from({ length: 50 }, () => { const g = new THREE.Group(); const a = new THREE.Mesh(new THREE.RingGeometry(0.15, 0.21, 36).rotateX(-Math.PI / 2), ringM); a.scale.set(1.5, 1, 1); a.renderOrder = 57; const b = new THREE.Mesh(new THREE.RingGeometry(0.34, 0.37, 40).rotateX(-Math.PI / 2), ripM); b.scale.set(1.5, 1, 1); b.renderOrder = 57; g.add(a, b); scene.add(g); return g; });
  // the flames mirrored on the water: a long broken streak lying on the surface, pointing at the lens
  const streakTex = (() => { const cv = document.createElement("canvas"); cv.width = 64; cv.height = 256; const c = cv.getContext("2d")!;
    for (let y = 0; y < 256; y += 6) { const k = 1 - y / 256, w = 10 + 18 * k * (0.6 + 0.4 * Math.sin(y * 0.7)), a = 0.9 * k * (0.5 + 0.5 * Math.sin(y * 1.9 + 1));
      const gr = c.createLinearGradient(32 - w, 0, 32 + w, 0); gr.addColorStop(0, "rgba(255,150,60,0)"); gr.addColorStop(0.5, `rgba(255,190,110,${a})`); gr.addColorStop(1, "rgba(255,150,60,0)"); c.fillStyle = gr; c.fillRect(0, y, 64, 4); }
    const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t; })();
  const streaks = Array.from({ length: 60 }, () => { const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2).translate(0, 0, 0.5), new THREE.MeshBasicMaterial({ map: streakTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, fog: false })); m.renderOrder = 51; scene.add(m); return m; });

  const views: Record<number, View> = {
    9100: { pos: [2.35, 0.95, -3.2], at: [1.0, 1.55, 6.0], fov: 52, focus: [1, 0.5, 4], r: 14, mode: "night" },
    9101: { pos: [HOUSE.x + 0.4, 0.6, HOUSE.z + 1.55], at: [HOUSE.x - 0.2, 0.62, HOUSE.z - 0.7], fov: 52, focus: [HOUSE.x, 0.4, HOUSE.z], r: 5, mode: "room" },
    9102: { pos: [0.5, 4.4, BRIDGE.z + 1.2], at: [0, 0.6, BRIDGE.z + 25], fov: 62, focus: [0, 0, BRIDGE.z + 18], r: 30, mode: "night" },
  };
  /** a mark seen from a view: `depth` metres in front of the lens, `side` metres to the right (R13: |side| ≤ 0.3 × depth) */
  const mk = (f: number, depth: number, side: number): [number, number] => { const v = views[f], fx = v.at[0] - v.pos[0], fz = v.at[2] - v.pos[2], l = Math.hypot(fx, fz); return [v.pos[0] + (fx / l) * depth - (fz / l) * side, v.pos[2] + (fz / l) * depth + (fx / l) * side]; };

  const mood = (m: Mode) => {
    L.set({ storm: 0, night: m === "night" ? 1 : 0.6, wet: 0, flash: 0, clear: 0 });
    if (m === "night") { gl.toneMappingExposure = 1.65; L.aim(0.15, 0.62); L.sun.color.set("#a8c0ff"); L.sun.intensity = 1.6; L.fill.color.set("#7c98e0"); L.fill.groundColor.set("#4a5a80"); L.fill.intensity = 1.9; scene.environmentIntensity = 0.35; L.fog.color.set("#24304e"); L.fog.density = 0.006; }
    else { gl.toneMappingExposure = 1.45; L.aim(1.6, 0.4); L.sun.color.set("#90a8e8"); L.sun.intensity = 0.6; L.fill.color.set("#a8a0a0"); L.fill.groundColor.set("#5a4a40"); L.fill.intensity = 1.1; scene.environmentIntensity = 0.15; L.fog.density = 0; }
    sky.dome.visible = m === "night"; sky.U.uTint.value.set("#9cc0ea"); sky.U.uExpo.value = 0.85; sky.U.uRot.value = 1.2;
    R.root.visible = m === "night"; RM.g.visible = m === "room"; table.visible = m === "room";
    for (const f of R.fires) { f.power(1); f.tick(17); }
  };

  // ---------- marks ----------
  const J0 = mk(9100, 4.3, -0.1), SERV = mk(9100, 6.8, 1.25), MER: [number, number] = [-0.9, BRIDGE.z - 0.3];
  // the coins scattered on the bed in front of the judge, a little to his left (the lens side)
  const COINS = Array.from({ length: 10 }, (_, i) => i < 4 ? mk(9100, 3.55 + (i % 2) * 0.25, -0.42 + i * 0.27) : [J0[0] - 0.6 + (i % 3) * 0.3, J0[1] + 0.2 + Math.floor(i / 3) * 0.2] as [number, number]);
  // the crowd in the river (9102): ten rows downstream, three or four abreast
  const CROWD: [number, number][] = []; for (let r = 0; r < 11; r++) for (let c = 0; c < 4; c++) { if (r < 1 && c > 1) continue; const z = BRIDGE.z + 8.5 + r * 2.6 + (c % 2) * 0.9, x = -HALF + 0.9 + c * 1.75 + Math.sin(r * 2.3 + c) * 0.35; CROWD.push([x, z]); }
  const stoop = (k: number): Partial<Put> => ({ drop: 0.12 + 0.1 * k, bend: [0, 0] });
  const puts: Record<number, Put[]> = {
    9100: [
      { who: JUEZ, at: J0, off: -0.35, drop: 0.62, lean: [-0.32, 0.12], bend: [-0.45, 0.1], head: -0.1, face: { eyes: "moon", lid: 0.35, mouth: "line", brows: { ang: -0.12, height: 0.03 }, look: [-0.5, -0.6] } as Partial<Face>, torch: "R",
        hand: (loc) => ({ handRAt: loc(new THREE.Vector3(J0[0] + 0.55, 0.62, J0[1] - 0.1)), handLAt: loc(new THREE.Vector3(J0[0] - 0.5, 0.12, J0[1] - 0.25)) }) },
      { who: CRIADO, at: SERV, off: 0.35, face: { eyes: "O", mouth: "o", brows: { ang: 0.28, height: 0.07 } }, bundle: true,
        hand: () => ({ handR: [0.62, 0.35, 0.35], handL: [-0.55, 0.6, 0.45] }) },
      { who: COMERCIANTE, at: MER, y: deckY(MER[0]), off: 0.2, lean: [-0.08, 0], face: { eyes: "arc", mouth: "laugh", mouthOpen: 0.85, brows: { ang: 0.2, height: 0.07 } },
        hand: () => ({ handR: [0.62, 0.2, 0.5], handL: [-0.85, 1.65, 0.3] }) },
    ],
    9101: [
      { who: JUEZ, at: [HOUSE.x - 0.25, HOUSE.z - 0.95], kneel: true, off: 0.15, face: { eyes: "moon", lid: 0.5, mouth: "line", brows: { ang: -0.04, height: 0.04 }, look: [0.2, -0.5] } as Partial<Face>,
        hand: (loc) => ({ handRAt: loc(new THREE.Vector3(HOUSE.x + 0.06, 0.42, HOUSE.z - 0.34)), handL: [-0.45, 0.35, 0.45] }) },
    ],
    9102: CROWD.map(([x, z], i) => ({ who: PUEBLO[i % PUEBLO.length], at: [x, z] as [number, number], off: (i % 3 - 1) * 0.5, ...stoop(i % 3), lean: [Math.sin(i * 1.3) * 0.14, 0.06] as [number, number],
      face: { eyes: i % 4 === 0 ? "O" : "moon", lid: 0.4, mouth: i % 5 === 0 ? "o" : "line", look: [Math.sin(i) * 0.5, -0.6] } as Partial<Face>, torch: i % 2 ? "R" : "L" as "R" | "L",
      hand: () => (i % 2 ? { handR: [0.7, 1.05, 0.3], handL: [-0.35, -0.15, 0.55] } : { handL: [-0.7, 1.05, 0.3], handR: [0.35, -0.15, 0.55] }) })),
  };

  let actors: THREE.Object3D[] = [];
  return (f: number) => {
    const v = views[f] ?? views[9100];
    cam.position.set(...v.pos); cam.fov = v.fov; cam.near = 0.05; cam.far = 3000; cam.updateProjectionMatrix(); cam.lookAt(...v.at); cam.updateMatrixWorld();
    sky.dome.position.copy(cam.position);
    mood(v.mode); L.fit(new THREE.Vector3(...v.focus), v.r);
    // the moon over the bridge, in frame in the hook
    { const D = 900, dir = new THREE.Vector3(-0.08, 0.36, 0.93).normalize(); R.moon.position.copy(cam.position).addScaledVector(dir, D); R.moon.scale.setScalar(D * 0.11); }
    for (const a of actors) scene.remove(a); actors = [];
    torches.forEach((t) => (t.g.visible = false)); bun.visible = false;
    const showCoins = f === 9100;
    coins.forEach((c, i) => { c.visible = glints[i].visible = showCoins && i < 4; if (!c.visible) return; const [x, z] = COINS[i], y = groundY(x, z); c.position.set(x, y + 0.09, z); c.scale.setScalar(1.3);
      c.rotation.set(0, Math.atan2(cam.position.x - x, cam.position.z - z), 0); c.rotateX(1.05 + 0.1 * Math.sin(i * 2)); glints[i].position.set(x + 0.04, y + 0.16, z); glints[i].material.opacity = 0.5 + 0.2 * (i % 2); });
    table.scale.setScalar(1.12); if (v.mode === "room") { table.position.set(HOUSE.x - 0.12, 0, HOUSE.z - 0.3); table.rotation.y = 0.12; }
    let ti = 0, ri = 0; const flames: THREE.Vector3[] = []; rings.forEach((r) => (r.visible = false));
    const proj = (q: THREE.Vector3) => { const n = q.clone().project(cam); return { x: (n.x + 1) / 2, y: (1 - n.y) / 2, front: n.z < 1 }; };
    const report: string[] = [];
    for (const p of puts[f] ?? []) {
      { const gy0 = p.y ?? (v.mode === "room" ? 0 : groundY(p.at[0], p.at[1])), hp = proj(new THREE.Vector3(p.at[0], gy0 + 2.6 * D_SCALE * (p.who.style.size ?? 1), p.at[1])); if (f === 9102 && (hp.x < 0.09 || hp.x > 0.91 || !hp.front)) continue; }
      const gy = p.y ?? (v.mode === "room" ? 0 : groundY(p.at[0], p.at[1]));
      const at0 = new THREE.Vector3(p.at[0], gy, p.at[1]), S = D_SCALE * (p.who.style.size ?? 1);
      const loc = (q: THREE.Vector3): V3 => [(q.x - at0.x) / S, (q.y - at0.y) / S, (q.z - at0.z) / S];
      const camL = loc(cam.position), camAz = Math.atan2(cam.position.x - at0.x, cam.position.z - at0.z), turn = camAz + (p.off ?? 0);
      const face = { ...p.who.face, ...(p.face ?? {}) } as Face;
      const hands = p.hand ? p.hand(loc, at0, S) : {};
      const common = { turn, lean: p.lean, bend: p.bend, head: { turn: camAz + 0.05, tilt: 0.03 + (p.head ?? 0) }, handR: [0.6, 0.3, 0.25] as V3, handL: [-0.6, 0.3, 0.25] as V3, face, ...hands };
      const pose: Pose3 = p.kneel ? kneel(common as Parameters<typeof kneel>[0]) : stance({ at: [0, 0], weight: 1, open: 0.08, drop: p.drop, ...common } as Parameters<typeof stance>[0]);
      // the torch in the hand: the grip at the solved hand, leaning a little outward
      if (p.torch) { const t = torches[ti++]; const hL = (p.torch === "R" ? (pose.handR as V3) : (pose.handL as V3)); t.g.visible = true; t.g.position.set(at0.x + hL[0] * S, at0.y + hL[1] * S, at0.z + hL[2] * S); t.g.rotation.set(0.12, 0, (p.torch === "R" ? -1 : 1) * (p.who === JUEZ ? 0.25 : 0.18)); t.flame.power(1); t.flame.tick(17 + ti * 5); t.g.updateMatrixWorld(true); flames.push(t.top()); }
      if (p.bundle) { const h = pose.handR as V3; bun.visible = true; bun.position.set(at0.x + h[0] * S, at0.y + (h[1] + 0.3) * S, at0.z + h[2] * S); bun.rotation.set(0.1, camAz, -0.5); }
      const SH = SHADOW.night;
      const near = [...flames, ...R.lamps].map((q) => ({ q, d: q.distanceTo(at0) })).sort((a, b) => a.d - b.d).slice(0, 2).map(({ q }) => ({ pos: q.toArray() as [number, number, number], color: "#ffa060", strength: 1.3, reach: 5 }));
      const toCam = cam.position.clone().sub(at0).setY(0).normalize(), lightDir = (v.mode === "room" ? new THREE.Vector3(0.6, 0.55, -0.4) : toCam.clone().multiplyScalar(0.7).add(new THREE.Vector3(0.3, 0.6, 0))).normalize();
      const ch = buildCharacter(pose, p.who.style, { cam: camL, light: lightDir.toArray() as V3, shadow: SH.color, shadowStrength: SH.strength, shadowLength: 1.0,
        site: v.mode === "room" ? { color: "#ffcc90", ambient: "#b8a48c", lamps: [{ pos: RM.lamp.toArray() as [number, number, number], color: "#ffb060", strength: 1.2, reach: 3 }] } : { color: "#ffcf98", ambient: "#8c9cd0", lamps: near } });
      if (p.who.hat) ch.add(headwear(p.who.hat.kind, pose, camL, { color: p.who.hat.color, band: p.who.hat.band }));
      ch.position.copy(at0); ch.scale.setScalar(S); grounded(ch, S); scene.add(ch); actors.push(ch);
      if (v.mode === "night" && gy < -0.05) { const r = rings[ri++]; if (r) { r.visible = true; r.position.set(at0.x, 0.012, at0.z); r.rotation.y = camAz; } }
      // measure: where the face lands in the frame (subtitle band 67-75 %, edges)
      const hd = solvePose(pose, new THREE.Vector3(...camL).normalize()).head, hw = new THREE.Vector3(at0.x + hd.x * S, at0.y + hd.y * S, at0.z + hd.z * S), q = proj(hw);
      report.push(`${p.who.id}:${(q.x * 100).toFixed(0)},${(q.y * 100).toFixed(0)}${q.y > 0.64 && q.y < 0.78 ? " BAND" : ""}${q.x < 0.06 || q.x > 0.94 ? " EDGE" : ""}`);
    }
    if (v.mode === "room") { const t = proj(table.localToWorld(new THREE.Vector3(0, 0.36, 0))); report.push(`table:${(t.x * 100).toFixed(0)},${(t.y * 100).toFixed(0)}`); }
    coins.forEach((c, i) => { if (c.visible) { const q = proj(c.position); report.push(`coin${i}:${(q.x * 100).toFixed(0)},${(q.y * 100).toFixed(0)}`); } });
    const band = report.filter((r) => r.includes("BAND")).length, edge = report.filter((r) => r.includes("EDGE")).length, people = report.filter((r) => !r.startsWith("coin") && !r.startsWith("table")).length;
    (window as any).report = `${f}: people ${people}, faces in band ${band}, at edge ${edge} | ` + report.filter((r) => f !== 9102 || r.includes("BAND") || r.includes("EDGE")).join(" ");
    // the flames and lanterns over the water mirrored on it
    streaks.forEach((m) => (m.visible = false));
    if (v.mode === "night") [...flames, ...R.lamps].filter((q) => Math.abs(q.x) < HALF + 0.2).slice(0, streaks.length).forEach((q, i) => { const m = streaks[i], h = q.y - 0, to = cam.position.clone().sub(q).setY(0); const len = Math.min(3.2, h * 2.2 + 0.6);
      m.visible = true; m.position.set(q.x, 0.015, q.z); m.rotation.set(0, Math.atan2(to.x, to.z), 0); m.scale.set(0.42, 1, len); });
    // warm lights at the nearest flames and lanterns
    const lit = [...flames, ...R.fires.map(() => R.lamps[R.lamps.length - 1]), ...R.lamps].map((q) => ({ q, d: q.distanceTo(new THREE.Vector3(...v.focus)) })).sort((a, b) => a.d - b.d);
    lights.forEach((l, i) => { const k = lit[i]; l.intensity = v.mode === "night" && k ? (i < 2 ? 9 : 5) : 0; if (k) l.position.copy(k.q).add(new THREE.Vector3(0, 0.1, 0)); });
    lampL.intensity = v.mode === "room" ? 6 : 0; lampL.position.copy(RM.lamp);
  };
}

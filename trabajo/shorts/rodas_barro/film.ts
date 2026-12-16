// La torre del barro · THE FILM: the approved world of fija.ts built once, then each frame: camera, light, tower, mud, jet,
// actors (standing on their real floor, with their shadows — RULES R1) and props.
import * as THREE from "three";
import { setTextureFolder, texturesReady, projectUV } from "../../kit/real_materials";
import { buildCharacter, disposeCharacter } from "../../kit/character/build";
import { inkOutline } from "../../kit/ink";
import { Sea } from "../../kit/sea";
import { mountSky, mountLights } from "./cielo";
import { cityWall, land, city, GLOW, lowerSea, M } from "./rodas";
import { helepolis, trireme } from "./torre";
import { jet, chain, maquette, purse, bucket, pot, barrel, drum, handTorch, plaque } from "./utileria";
import { headwear } from "./sombreros";
import { cast, PULLH, type Prop } from "./actuacion";
import { view } from "./camara";
import { mode, filmF, towerAt, mudAt, pouring, shotAt, shipBack, type Mode } from "./pistas";
import { grounded, SHADOW } from "./sombra";
import { HOLE, PULLEY, TABLE, BAY, SHIP, TROPHY, PAVE_Y, MUD_Y, STUCK, CAMP, TOWER, THUMB, HOPPER, WALK_Y } from "./layout";

setTextureFolder("rodas_barro/tex");
type V3 = [number, number, number];

export async function film(scene: THREE.Scene, gl: THREE.WebGLRenderer, cam: THREE.PerspectiveCamera) {
  gl.toneMapping = THREE.NeutralToneMapping; gl.shadowMap.type = THREE.PCFSoftShadowMap;
  const skyN = await mountSky(scene, gl, "/sky/rogland_moonlit_night_2k.hdr");
  const sky = await mountSky(scene, gl, "/sky/kloofendal_48d_partly_cloudy_puresky_2k.hdr");
  const L = mountLights(scene);
  const wall = cityWall(), ground = land(), town = city(); scene.add(wall.root, ground.root, town.root);
  const sea = new Sea(scene, undefined, { rings: 160, sides: 200, radius: 1600 }); lowerSea(sea.mat, -0.8);
  const tw = helepolis(); scene.add(tw.g); for (const r of tw.rims) scene.add(r);
  // the spokes turn with the wheels (they are the only boxes 0.08 × 2.88 m in the tower)
  const spokes = tw.g.children.filter((o) => { const p = ((o as THREE.Mesh).geometry as THREE.BoxGeometry)?.parameters as { width?: number; height?: number } | undefined; return p?.width === 0.08 && Math.abs((p.height ?? 0) - TOWER.wheelR * 1.8) < 1e-3; });
  const spoke0 = spokes.map((o) => o.rotation.x);
  const fleet = [0, 1, 2, 3, 4, 5, 6].map((i) => { const s = trireme(); s.position.set(BAY.x0 + 40 + 26 * (i % 4) + 8 * i, -0.8, 40 + 38 * i - (i % 2) * 14); s.rotation.y = -2.0 - 0.15 * i; scene.add(s); return s; });
  const kingShip = trireme(); kingShip.position.set(SHIP.x, -0.8, SHIP.z); kingShip.rotation.y = SHIP.ry; scene.add(kingShip);
  const J = jet(); scene.add(J.g);
  const C = chain(); scene.add(C.im);
  const model = maquette(); model.g.position.set(TABLE.x + 0.45, TABLE.h, TABLE.z + 0.1); model.g.rotation.y = 0.5; model.g.scale.setScalar(1.25); inkOutline(model.g, { width: 0.008, min: 1.0, max: 3 }); scene.add(model.g); model.pose(0.45);
  const plq = plaque(); plq.position.set(TROPHY.x + 3.6, PAVE_Y, TROPHY.z + 10.8); plq.rotation.y = 0.15; scene.add(plq);
  // ruts: the wheels barely mark the dry ground behind the tower (row 10, «en tierra seca el suelo aguanta»)
  const rutMat = new THREE.MeshStandardMaterial({ color: "#7a5630", roughness: 1, transparent: true, opacity: 0.85, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
  const ruts = [-8.6, -3.2, 3.2, 8.6].map((x) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.78, CAMP.z - STUCK.z - 22), rutMat); m.rotation.x = -Math.PI / 2; m.position.set(STUCK.x + x, 0.012, (CAMP.z + STUCK.z + 22) / 2); m.receiveShadow = true; scene.add(m); return m; });
  // the wave of mud on the sink: a fat ring that leaps out of the puddle round the base, and clods flying
  const mudMat = new THREE.MeshStandardMaterial({ color: "#3b2915", roughness: 1, flatShading: true });
  // a crown of broken, matte splash sheets round the base: each leaps up, leans out and falls back within ~26 f
  const sheets = Array.from({ length: 52 }, () => { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(1, 1), mudMat); m.castShadow = true; m.rotation.order = "YXZ"; scene.add(m); return m; });
  const clods = Array.from({ length: 70 }, (_, i) => { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(0.16 + 0.1 * (i % 3), 0), mudMat); m.castShadow = true; scene.add(m); return m; });
  // R14 · the pours: a fat glossy stream from each lip (rebuilt each frame on its real fall), lumps riding it, a splash where it lands
  const streamM = new THREE.MeshStandardMaterial({ color: "#3a2714", roughness: 0.32 }), streamM2 = new THREE.MeshStandardMaterial({ color: "#56391c", roughness: 0.4 }), lumpM = new THREE.MeshStandardMaterial({ color: "#2a1c0e", roughness: 0.6 });
  const streams = [0, 1, 2].map(() => { const g = new THREE.Group(); scene.add(g);
    const tubes = [0, 1, 2].map((k) => { const m = new THREE.Mesh(new THREE.BufferGeometry(), k === 1 ? streamM2 : streamM); m.castShadow = k === 0; g.add(m); return m; });
    const lumps = Array.from({ length: 7 }, (_, i) => { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(1, 1), i % 2 ? lumpM : streamM); g.add(m); return m; });
    const drops = Array.from({ length: 12 }, (_, i) => { const m = new THREE.Mesh(new THREE.SphereGeometry(1, 6, 5), i % 3 ? streamM : streamM2); g.add(m); return m; });
    return { g, tubes, lumps, drops }; });
  const sludge = wall.root.getObjectByName("sludge") as THREE.Mesh | undefined, sludgeY0 = sludge?.position.y ?? 0;
  const swirl = Array.from({ length: 6 }, (_, i) => { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(0.03 + 0.012 * (i % 3), 1), i % 2 ? lumpM : streamM); m.scale.y = 0.5; scene.add(m); return m; });
  // the foreigner's great crane on the walk (rows 6-7): a mast, a boom that swings out at the tower and snaps in two
  const crane = new THREE.Group(); crane.position.set(11.4, WALK_Y, -2.7); scene.add(crane);
  { const dw = M.darkwood(), pl = M.planks(); const base = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.35, 2.2), pl); base.position.y = 0.17; crane.add(base);
    for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { const st = new THREE.Mesh(new THREE.BoxGeometry(0.14, 3.4, 0.14), dw); st.position.set(sx * 0.7, 1.75, sz * 0.7); st.rotation.set(-sz * 0.2, 0, sx * 0.2); crane.add(st); }
    const mast = new THREE.Mesh(new THREE.BoxGeometry(0.42, 6.2, 0.42), dw); mast.position.y = 3.1; crane.add(mast);
    const stone = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.7, 0.9), M.ashlarS()); stone.position.set(0, 0.7, -0.9); crane.add(stone); }
  const craneYaw = new THREE.Group(); craneYaw.position.y = 6.2; crane.add(craneYaw);
  const boom = new THREE.Group(); boom.rotation.x = -0.42; craneYaw.add(boom);
  { const b1 = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.34, 7.4), M.darkwood()); b1.position.z = 2.2; boom.add(b1);
    const cw = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.8, 0.8), M.ashlarS()); cw.position.z = -1.6; boom.add(cw); }
  const tip = new THREE.Group(); tip.position.z = 5.9; boom.add(tip);
  { const b2 = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.3, 5.2), M.darkwood()); b2.position.z = 2.6; tip.add(b2);
    for (let i = 0; i < 4; i++) { const sp = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.06, 0.5 + 0.2 * i), M.planks()); sp.position.set(0.12 * Math.sin(i * 2), 0.1 * Math.cos(i * 3), -0.1); sp.rotation.set(0.5 * i, i, 0.3); tip.add(sp); } }
  const ropeM = new THREE.MeshStandardMaterial({ color: "#9a8058", roughness: 0.9 });
  const rope = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 1, 5), ropeM); scene.add(rope);
  const stay = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 1, 5), ropeM); scene.add(stay);
  const claw = new THREE.Group(); scene.add(claw);
  { const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.3, 10), M.bronze()); claw.add(hub);
    for (let k = 0; k < 3; k++) { const a = (k * Math.PI * 2) / 3, h = new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.07, 6, 12, Math.PI * 0.9), M.bronze()); h.position.set(0.32 * Math.cos(a), -0.45, 0.32 * Math.sin(a)); h.rotation.set(0, -a, Math.PI * 0.55); claw.add(h); } }
  for (const o of [crane, rope, claw]) inkOutline(o, { width: 0.02, min: 1.0, max: 3 });
  crane.traverse((q) => { if ((q as THREE.Mesh).isMesh) q.castShadow = true; }); claw.traverse((q) => { if ((q as THREE.Mesh).isMesh) q.castShadow = true; });
  // R17 · the tower gone glassy (row 10): its own materials fade, the wheels stay solid and glow, the spots where they press glow
  const wheelSet = new Set<THREE.Object3D>([...tw.wheels, ...spokes]);
  // the cache of real materials is shared with the wall and the town: the tower gets its own copies (with their shader tweaks)
  const copyOf = (map: Map<THREE.Material, THREE.MeshStandardMaterial>) => (m: THREE.Material) => { let c = map.get(m); if (!c) { const o = m as THREE.MeshStandardMaterial; c = o.clone(); c.onBeforeCompile = o.onBeforeCompile; c.customProgramCacheKey = o.customProgramCacheKey; map.set(m, c); } return c; };
  const wheelCopy = copyOf(new Map()), bodyCopy = copyOf(new Map()), bodyMats = new Set<THREE.MeshStandardMaterial>();
  tw.g.traverse((o) => { const me = o as THREE.Mesh; if (!me.isMesh) return; const cp = wheelSet.has(me) ? wheelCopy : bodyCopy;
    me.material = Array.isArray(me.material) ? me.material.map(cp) : cp(me.material); if (!wheelSet.has(me)) for (const mt of ([] as THREE.Material[]).concat(me.material)) bodyMats.add(mt as THREE.MeshStandardMaterial); });
  const glowSpot = new THREE.MeshBasicMaterial({ color: "#ffd23a", transparent: true, opacity: 0, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 });
  const spots = tw.wheels.map(() => { const m = new THREE.Mesh(new THREE.CircleGeometry(1, 24), glowSpot); m.rotation.x = -Math.PI / 2; scene.add(m); return m; });
  const arrowM = new THREE.MeshBasicMaterial({ color: "#ffb02a", transparent: true, opacity: 0, depthWrite: false });
  const arrows = tw.wheels.map(() => { const g = new THREE.Group(); const sh = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 2.2, 8), arrowM); sh.position.y = 1.9; g.add(sh); const hd = new THREE.Mesh(new THREE.ConeGeometry(0.42, 0.8, 10), arrowM); hd.rotation.x = Math.PI; hd.position.y = 0.4; g.add(hd); scene.add(g); return g; });
  // mud on the lens (row 9, the sink): blobs stuck in front of the camera, sliding down
  const splatM = new THREE.MeshBasicMaterial({ color: "#24160a", transparent: true, opacity: 0.94, depthTest: false, toneMapped: false });
  const blob = (n: number, seed: number) => { const sh = new THREE.Shape(); for (let i = 0; i <= 18; i++) { const a = (i / 18) * Math.PI * 2, r = 1 + 0.25 * Math.sin(a * 3 + seed) + 0.15 * Math.sin(a * 5 + 2 * seed); i ? sh.lineTo(r * Math.cos(a), r * Math.sin(a)) : sh.moveTo(r, 0); } return new THREE.ShapeGeometry(sh, n); };
  const splats = [[-0.78, 0.7, 0.13, 0], [0.82, -0.62, 0.09, 2], [0.74, 0.82, 0.05, 5]].map(([x, y, r, d], i) => { const m = new THREE.Mesh(blob(1, i * 1.7), splatM); m.renderOrder = 999; m.userData = { x, y, r, d }; m.frustumCulled = false; scene.add(m); return m; });
  // the dive into the funnel ends in black, and the next shot opens out of it (dark to dark)
  const blackM = new THREE.MeshBasicMaterial({ color: "#000000", transparent: true, opacity: 0, depthTest: false, depthWrite: false, toneMapped: false });
  const blackCard = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), blackM); blackCard.renderOrder = 1000; blackCard.frustumCulled = false; scene.add(blackCard);
  const fleet0 = fleet.map((s) => s.position.clone());
  projectUV(scene);
  await texturesReady();

  // ---- lights ----
  const torchLights = Array.from({ length: 5 }, () => { const l = new THREE.PointLight("#ffa154", 0, 14, 1.5); l.castShadow = true; l.shadow.mapSize.set(512, 512); l.shadow.bias = -0.003; scene.add(l); return l; });
  const glowMats: THREE.MeshStandardMaterial[] = []; scene.traverse((o) => { const me = o as THREE.Mesh, mt = me.material as THREE.MeshStandardMaterial; if (me.isMesh && mt?.emissive && mt.emissive.getHexString() === GLOW.slice(1)) glowMats.push(mt); });
  const mood = (m: Mode, focus: THREE.Vector3, f: number) => {
    const night = m === "night";
    L.set({ storm: 0, night: night ? 1 : 0, wet: 0, flash: 0, clear: m === "noon" ? 0.4 : 0.2 });
    if (night) { gl.toneMappingExposure = 1.75; L.sun.color.set("#9db8ff"); L.sun.intensity = 1.6; L.fill.color.set("#7c98e0"); L.fill.groundColor.set("#2c3040"); L.fill.intensity = 1.9; scene.environmentIntensity = 0.22; L.fog.color.set("#1c2440"); L.fog.density = 0.006; L.aim(2.6, 0.75); }
    else if (m === "dawn") { gl.toneMappingExposure = 1.4; L.aim(1.75, 0.16 + 0.1 * Math.min(1, Math.max(0, (f - 975) / 700))); L.sun.color.set("#ffb080"); L.sun.intensity = 3.6; L.fill.color.set("#a8b8ff"); L.fill.intensity = 1.5; scene.environmentIntensity = 0.6; L.fog.color.set("#e8b8a0"); L.fog.density = 0.0028; }
    else if (m === "eve") { gl.toneMappingExposure = 1.4; L.aim(-1.35, 0.3); L.sun.color.set("#ffc88a"); L.sun.intensity = 3.9; L.fill.color.set("#b0bcff"); L.fill.intensity = 1.35; scene.environmentIntensity = 0.65; L.fog.color.set("#f0c8a0"); L.fog.density = 0.0024; }
    else { gl.toneMappingExposure = 1.3; L.aim(0.4, 1.05); L.sun.color.set("#fff4e0"); L.sun.intensity = 4.4; scene.environmentIntensity = 0.9; L.fog.color.set("#d8e4f0"); L.fog.density = 0.0016; }
    skyN.dome.visible = night; sky.dome.visible = !night; scene.environment = night ? skyN.env : sky.env; skyN.U.uExpo.value = 1.1;
    sky.U.uNight.value = 0; sky.U.uTint.value.set(m === "dawn" ? "#ffd0b4" : m === "eve" ? "#ffdcb8" : "#f4f8ff");
    const near = wall.lamps.map((q) => ({ q, d: q.distanceTo(focus) })).sort((a, b) => a.d - b.d);
    torchLights.forEach((l, i) => { l.intensity = night ? 6 : 0; if (near[i]) l.position.copy(near[i].q).add(new THREE.Vector3(0, 0.15, 0)); });
    for (const fl of [...wall.flames, ...ground.flames]) (fl.material as THREE.MeshStandardMaterial).emissiveIntensity = night ? 2.4 : 0;
    for (const mt of glowMats) mt.emissiveIntensity = night ? 1.4 : 0;
    sea.update(f, cam, { sun: L.sunDir, sunCol: night ? "#9db8ff" : m === "dawn" ? "#ffb080" : m === "eve" ? "#ffc88a" : "#fff4e0", near: night ? "#0c2038" : "#0a5a7a", far: night ? "#0a1a30" : "#164a70", sky: night ? "#2a3a60" : "#6a9ad8", horizon: night ? "#2a3450" : m === "noon" ? "#c8dcf0" : "#f0b8a0", crest: night ? "#2a5a7a" : "#4ab2c3", foam: "#eef8ff", stroke: 0.22, sunGlint: night ? 0.3 : 1.0, fog: night ? "#1c2440" : "#d8e4f0", fogD: [200, 1400], warm: m === "noon" ? 0 : 0.4 });
  };
  const site = (m: Mode, at0: THREE.Vector3) => {
    if (m === "night") { const lamps = wall.lamps.map((q) => ({ q, d: q.distanceTo(at0) })).sort((a, b) => a.d - b.d).slice(0, 2).map(({ q }) => ({ pos: q.toArray() as V3, color: "#ffa060", strength: 1.3, reach: 7 }));
      return { color: "#ffd8b0", ambient: "#8090c8", lamps }; }
    if (m === "dawn") return { color: "#ffd0b0", ambient: "#c8ccff" };
    if (m === "eve") return { color: "#ffd8a8", ambient: "#c4c8f4" };
    return { color: "#fff4e4", ambient: "#e4ecff" };
  };
  /** the reach of the sun's shadow box per shot (the tower needs a big one) */
  const reach: Record<string, number> = { A: 16, B: 10, C: 8, D: 8, E: 48, F: 22, G: 16, H: 10, I: 40, J: 34, K: 34, Q: 16, L: 40, M: 40, N: 34, O: 16 };

  // ---- props, made once and reused by key ----
  const made = new Map<string, { o: THREE.Object3D; m?: ReturnType<typeof maquette> }>();
  const makeProp = (p: Prop) => { let e = made.get(p.key); if (e) return e;
    if (p.kind === "model") { const m = maquette(); inkOutline(m.g, { width: 0.008, min: 1.0, max: 3 }); scene.add(m.g); e = { o: m.g, m }; made.set(p.key, e); return e; }
    const o = p.kind === "torch" ? handTorch() : p.kind === "bucket" ? bucket() : p.kind === "pot" ? pot() : p.kind === "barrel" ? barrel() : p.kind === "purse" ? purse() : p.kind === "drum" ? drum()
      : p.kind === "stool" ? (() => { const g = new THREE.Group(); const top = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.06, 14), M.wood()); top.position.y = 0.45; g.add(top);
        for (let k = 0; k < 3; k++) { const a = (k * Math.PI * 2) / 3, l = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.03, 0.45, 6), M.darkwood()); l.position.set(0.15 * Math.cos(a), 0.225, 0.15 * Math.sin(a)); g.add(l); } return g; })()
      : (() => { const g = new THREE.Group(); const b = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.05, 0.03), M.wood()); g.add(b); return g; })();
    if (p.kind !== "torch") inkOutline(o, { width: 0.01, min: 1.0, max: 3 });
    o.traverse((q) => { if ((q as THREE.Mesh).isMesh) q.castShadow = true; }); scene.add(o); e = { o }; made.set(p.key, e); return e; };

  // the hands: the kit's round fist in the character's skin (dark fists vanish on night walls)
  const handMats = new Map<string, THREE.MeshStandardMaterial>();
  const paintHands = (ch: THREE.Object3D, skin: string) => { let m = handMats.get(skin); if (!m) { m = new THREE.MeshStandardMaterial({ color: skin, roughness: 0.75 }); m.userData.keep = true; handMats.set(skin, m); }
    ch.traverse((o) => { const me = o as THREE.Mesh, mt = me.material as THREE.MeshBasicMaterial; if (me.isMesh && mt?.color && mt.color.getHexString() === "2e1415" && me.scale.x <= 0.2) me.material = m!; }); };
  let actors: THREE.Object3D[] = [];

  return (fIn: number) => {
    const thumb = fIn === THUMB, f = filmF(fIn), m: Mode = thumb ? "dawn" : mode(f), v = view(fIn), shot = thumb ? "J" : shotAt(f), fW = thumb ? 1600 : fIn;
    cam.position.set(v[0], v[1], v[2]); cam.fov = v[6]; cam.near = 0.06; cam.far = 1800; cam.updateProjectionMatrix(); cam.lookAt(v[3], v[4], v[5]);
    if (v[7]) cam.rotateZ((v[7] * Math.PI) / 180); cam.updateMatrixWorld();
    sky.dome.position.copy(cam.position); skyN.dome.position.copy(cam.position); sky.U.uTime.value = fIn;
    const fwd = new THREE.Vector3(); cam.getWorldDirection(fwd); const r = reach[shot] ?? 16;
    const focus = cam.position.clone().addScaledVector(new THREE.Vector3(fwd.x, 0, fwd.z).normalize(), Math.min(r * 0.8, 24)); focus.y = Math.max(0, cam.position.y - 1.5);
    mood(m, focus, thumb ? 1600 : f); L.fit(focus, r);

    // ---- the tower ----
    const T = towerAt(fW), md0 = mudAt(fW);
    tw.g.position.set(T.x, T.y, T.z); tw.g.rotation.set(T.rx, T.ry, T.rz); tw.g.updateMatrixWorld(true);
    spokes.forEach((o, i) => { o.rotation.x = spoke0[i] + T.roll; });
    for (let i = 0; i < tw.rims.length; i++) { const rr = tw.rims[i], w = new THREE.Vector3(); tw.wheels[i].getWorldPosition(w); const d = MUD_Y - (w.y - TOWER.wheelR), inMud = md0.show && md0.k > 0.9 && d > 0.01; rr.visible = inMud; if (inMud) { const ch = Math.sqrt(Math.max(0, TOWER.wheelR ** 2 - (TOWER.wheelR - Math.min(d, TOWER.wheelR)) ** 2));
      rr.position.set(w.x, MUD_Y - 0.02, w.z); rr.rotation.y = T.ry; rr.scale.set(0.62, 0.1 + 0.08 * Math.min(1, d), ch + 0.3); } }
    for (const rt of ruts) rt.visible = m === "dawn";
    // ---- the puddle, the gate, the jet, the chain ----
    const md = mudAt(fW); ground.mud.visible = md.show; ground.mud.scale.setScalar(md.k); ground.mud.position.z = md.z;
    const pour = pouring(fW);
    wall.gate.position.y = HOLE.y + HOLE.h / 2 + 1.05 * pour; J.update(fIn, pour);
    const Cst = cast(fIn);
    if (pour && (shot === "A" || shot === "B" || shot === "O" || shot === "H")) {
      const [h1, h2] = PULLH(f), H1 = new THREE.Vector3(...h1), H2 = new THREE.Vector3(...h2);
      const top = new THREE.Vector3(PULLEY.x, PULLEY.y + 0.27, PULLEY.z - 0.05), gate = new THREE.Vector3(HOLE.x, HOLE.y + HOLE.h + 1.13, 0.47);
      if (shot === "H") C.set([top.clone().add(new THREE.Vector3(0.9, -1.4, -1.6)), top, new THREE.Vector3(PULLEY.x, PULLEY.y, PULLEY.z - 0.28), gate]);
      else C.set([H1, H2.clone().lerp(top, 0.5).add(new THREE.Vector3(0, 0.05, 0)), top, new THREE.Vector3(PULLEY.x, PULLEY.y, PULLEY.z - 0.28), gate], Cst.fx.pull * 0.05);
      C.im.visible = true; } else C.im.visible = false;
    // ---- the table model (row 4) ----
    model.pose(shot === "D" ? Cst.fx.model : shot === "C" ? 0 : 1);
    // ---- ships: oars, and the king's ship backs off at the end of row 12 ----
    const back = shipBack(fW);
    kingShip.position.set(SHIP.x - Math.cos(SHIP.ry) * back, -0.8, SHIP.z + Math.sin(SHIP.ry) * back);
    fleet.forEach((sh, i) => { const b = back * (0.7 + 0.1 * (i % 3)); sh.position.set(fleet0[i].x - Math.cos(sh.rotation.y) * b, -0.8, fleet0[i].z + Math.sin(sh.rotation.y) * b); });
    for (const s of [...fleet, kingShip]) { const oars = s.getObjectByName("oars"); oars?.children.forEach((o) => { o.rotation.y = (f >= 1676 && f < 1710 ? 0.35 : 0.08) * Math.sin(f * 0.25 + o.userData.k * 0.1) * (o.userData.s ?? 1); }); }
    // ---- the wave of mud ----
    const wf = Cst.fx.wave, wv = wf >= 0 && wf < 34; sheets.forEach((m) => (m.visible = wv)); clods.forEach((c) => (c.visible = wv));
    if (wv) { const k = wf / 26, ac = Math.atan2(cam.position.z - T.z, cam.position.x - T.x), clear = (a: number) => Math.abs(Math.atan2(Math.sin(a - ac), Math.cos(a - ac))) < 0.15; // nothing flies between the lens and the soldiers
      sheets.forEach((m, i) => { const rnd = ((i * 53) % 17) / 17, a = (i / sheets.length) * Math.PI * 2 + 0.25 * Math.sin(i * 5.3), R = 8.6 + 3.2 * Math.sqrt(Math.min(1, k)) + 1.2 * rnd;
        const h = Math.max(0, (0.6 + 0.8 * rnd) * Math.sin(Math.PI * Math.min(1, k * (0.9 + 0.3 * rnd)))); m.visible = h > 0.02;
        m.position.set(T.x + Math.cos(a) * R, MUD_Y + 0.45 * h - 0.1, T.z + Math.sin(a) * R * 1.05); m.rotation.set(0, -a, -(0.25 + 0.5 * Math.min(1, k))); m.scale.set(0.16 + 0.08 * rnd, h, 0.32 + 0.3 * rnd); if (clear(a)) m.visible = false; });
      clods.forEach((c, i) => { const a = (i / clods.length) * Math.PI * 2 + 0.3 * Math.sin(i * 7), sp = 5 + (5 * ((i * 37) % 10)) / 10, t = wf / 30, rr = 8.4 + sp * t;
        c.position.set(T.x + Math.cos(a) * rr, Math.max(MUD_Y, 5.5 * t * (1 + (i % 3) * 0.4) - 9 * t * t), T.z + Math.sin(a) * rr * 1.05); c.rotation.set(t * 6 + i, i, t * 3); c.visible = !clear(a); }); }

    // ---- R14 the pours, the sludge in the hopper ----
    const g9 = 9.8, landY = HOPPER.top - 0.42 + 0.3 * Cst.fx.sludge;
    streams.forEach((st, i) => { const p = Cst.fx.pours[i]; st.g.visible = !!p; if (!p) return;
      const [px, py, pz] = p.p, [vx, vy, vz] = p.v, tEnd = Math.max(0.05, (vy + Math.sqrt(vy * vy + 2 * g9 * Math.max(0.02, py - landY))) / g9) * Math.min(1, 0.25 + p.k);
      const at = (t: number, wob: number) => new THREE.Vector3(px + vx * t + wob * Math.sin(f * 0.9 + t * 30), py + vy * t - 0.5 * g9 * t * t, pz + vz * t + wob * Math.cos(f * 0.7 + t * 25));
      st.tubes.forEach((m, k) => { m.geometry.dispose(); const pts = Array.from({ length: 10 }, (_, j) => at((j / 9) * tEnd * (k ? 0.92 : 1), k ? 0.25 * p.r * (k === 1 ? 1 : -1) : 0.08 * p.r));
        m.geometry = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 18, p.r * (0.35 + 0.65 * p.k) * (k ? 0.5 : 0.8), 8, false); });
      const end = at(tEnd, 0);
      st.lumps.forEach((m, j) => { const ph = (f * 0.11 + j / st.lumps.length) % 1, q = at(ph * tEnd, 0.3 * p.r); m.position.copy(q).add(new THREE.Vector3(0.5 * p.r * Math.sin(j * 2.1), 0, 0.5 * p.r * Math.cos(j * 1.3))); m.scale.setScalar(p.r * (0.3 + 0.15 * (j % 3)) * p.k); m.rotation.set(f * 0.3 + j, j, 0); });
      st.drops.forEach((m, j) => { const ph = (f * 0.09 + j / st.drops.length) % 1, a = j * 2.39, rr = p.r * (1.5 + 6 * ph), h = 0.35 * Math.sin(Math.PI * ph) * (0.6 + 0.4 * (j % 3) / 2);
        m.position.set(end.x + Math.cos(a) * rr, end.y + h, end.z + Math.sin(a) * rr); m.scale.setScalar(p.r * 0.45 * (1 - 0.6 * ph) * p.k); }); });
    if (sludge) { const inH = shot === "H", dy = inH ? -0.42 + 0.3 * Cst.fx.sludge + 0.2 : 0, depth = -(sludgeY0 + dy - (HOPPER.top - WALK_Y)), rad = (HOPPER.r - (HOPPER.r - 0.22) * (depth / 0.95)) * 0.97;
      sludge.position.y = sludgeY0 + dy; sludge.scale.setScalar(Math.min(1, rad / (HOPPER.r * 0.82))); sludge.rotation.z = inH ? f * 0.03 : 0; }
    swirl.forEach((m, i) => { m.visible = shot === "H" && Cst.fx.sludge > 0.02; if (!m.visible) return; const a = f * 0.05 + i * 1.05, rr = 0.15 + 0.06 * i; m.position.set(HOPPER.x + rr * Math.cos(a), HOPPER.top - 0.42 + 0.3 * Cst.fx.sludge + 0.02, HOPPER.z + rr * Math.sin(a)); });
    // ---- the crane: swings out at the tower, snaps (rows 6-7 only) ----
    { const [yaw, snap] = Cst.fx.crane, show = f >= 559 && f < 850; crane.visible = rope.visible = claw.visible = stay.visible = show;
      if (show) { craneYaw.rotation.y = yaw + (snap > 0 && snap < 1 ? 0.03 * Math.sin(f * 2.2) : 0); tip.rotation.x = 1.55 * snap * snap + (snap >= 1 ? 0.04 * Math.sin(f * 0.35) * Math.exp(-(f - 686) / 20) : 0); crane.updateMatrixWorld(true);
        const end = tip.localToWorld(new THREE.Vector3(0, 0, 5.1)), drop = 3.2 + 6 * snap; rope.position.set(end.x, end.y - drop / 2, end.z); rope.scale.set(1, drop, 1);
        claw.position.set(end.x, end.y - drop - 0.2, end.z); claw.rotation.y = f * 0.02;
        const mt = craneYaw.localToWorld(new THREE.Vector3(0, 1.6, 0)), bm = boom.localToWorld(new THREE.Vector3(0, 0, 5.6)), mid = mt.clone().add(bm).multiplyScalar(0.5);
        stay.position.copy(mid); stay.scale.set(1, mt.distanceTo(bm), 1); stay.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), bm.clone().sub(mt).normalize()); } }
    // ---- the glassy tower, its few wheels and the spots they press on ----
    { const xr = Cst.fx.xray, ct = Cst.fx.contact;
      for (const mt of bodyMats) { mt.transparent = xr > 0.01; mt.opacity = 1 - 0.78 * xr; mt.depthWrite = xr < 0.5; }
      for (const w of wheelSet) { const mt = (w as THREE.Mesh).material as THREE.MeshStandardMaterial; mt.emissive.set("#ff9a20"); mt.emissiveIntensity = 0.9 * xr; }
      tw.wheels.forEach((w, i) => { const p = new THREE.Vector3(); w.getWorldPosition(p); spots[i].visible = arrows[i].visible = ct > 0.01;
        spots[i].position.set(p.x, MUD_Y + 0.06, p.z); spots[i].scale.set(0.5 + 0.2 * ct, 0.75 + 0.3 * ct, 1); arrows[i].position.set(p.x, p.y + TOWER.wheelR + 0.4 + 0.3 * Math.sin(f * 0.4 + i) * (1 - ct), p.z); });
      glowSpot.opacity = 0.9 * ct; arrowM.opacity = 0.95 * ct; }
    // ---- the dip to black ----
    blackCard.visible = Cst.fx.black > 0.001; if (blackCard.visible) { const fw = new THREE.Vector3(0, 0, -1).applyQuaternion(cam.quaternion); blackCard.position.copy(cam.position).addScaledVector(fw, 0.15); blackCard.quaternion.copy(cam.quaternion); blackCard.scale.set(2, 2, 1); blackM.opacity = Cst.fx.black; }
    // ---- mud on the lens ----
    { const sf = Cst.fx.splat, up = new THREE.Vector3(0, 1, 0).applyQuaternion(cam.quaternion), rt = new THREE.Vector3(1, 0, 0).applyQuaternion(cam.quaternion), d = 0.2, hH = d * Math.tan((cam.fov * Math.PI) / 360), hW = hH * cam.aspect;
      splats.forEach((m) => { const u = m.userData as { x: number; y: number; r: number; d: number }, age = sf - u.d; m.visible = sf >= 0 && age >= 0; if (!m.visible) return;
        const pop = Math.min(1, age / 2), slide = 0.004 * Math.max(0, age - 3);
        m.position.copy(cam.position).addScaledVector(fwd, d).addScaledVector(rt, u.x * hW).addScaledVector(up, u.y * hH - slide); m.quaternion.copy(cam.quaternion); m.scale.set(u.r * hH * pop, u.r * hH * pop * (1 + 0.25 * Math.min(1, age / 20)), 1); }); }

    // ---- acting ----
    for (const a of actors) { scene.remove(a); disposeCharacter(a.children[0] ?? a); } actors = [];
    const SH = SHADOW[m === "night" ? "night" : m === "noon" ? "day" : "dawn"];
    const lightDir: V3 = m === "night" ? [0.2, 0.55, -0.8] : (L.sunDir.toArray() as V3);
    for (const a of Cst.actors) {
      const camL: V3 = [(a.cam[0] - a.at[0]) / a.S, (a.cam[1] - a.at[1]) / a.S, (a.cam[2] - a.at[2]) / a.S], at0 = new THREE.Vector3(...a.at);
      const style = a.style ? { ...a.who.style, ...a.style } : a.who.style;
      const ch = buildCharacter(a.pose, style, { cam: camL, light: lightDir, shadow: SH.color, shadowStrength: SH.strength, shadowLength: m === "eve" ? 1.5 : SH.length, site: site(m, at0) });
      paintHands(ch, style.skin);
      if (a.who.hat) ch.add(headwear(a.who.hat.kind, a.pose, camL, { color: a.who.hat.color, band: a.who.hat.band }));
      const outer = new THREE.Group(); outer.add(ch); outer.position.copy(at0); outer.scale.setScalar(a.S);
      grounded(ch, a.S, a.floor - a.at[1] + 0.03);
      scene.add(outer); actors.push(outer);
    }
    // ---- props ----
    for (const [, e] of made) e.o.visible = false;
    for (const p of Cst.props) { const e = makeProp(p); e.o.visible = true; e.o.position.set(...p.pos); e.o.quaternion.set(...p.quat); e.o.scale.setScalar(p.scale ?? 1); if (e.m) e.m.pose(p.k ?? 0.45, p.droop ?? 0);
      const fl = e.o.getObjectByName("flame"); if (fl) ((fl as THREE.Mesh).material as THREE.MeshStandardMaterial).emissiveIntensity = m === "night" ? 2.4 : 0.6; }
  };
}

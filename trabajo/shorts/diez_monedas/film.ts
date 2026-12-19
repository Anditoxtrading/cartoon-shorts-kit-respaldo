// Las diez monedas · THE FILM: the approved world of fija.ts plus the day market, built once; each frame: camera, light of the stretch,
// actors (on their real floor, with shadows — R1), what their hands hold, the coins, ripples, the flames mirrored on the water.
import * as THREE from "three";
import { setTextureFolder, texturesReady, projectUV } from "../../kit/real_materials";
import { buildCharacter, disposeCharacter } from "../../kit/character/build";
import { type V3, solvePose } from "../../kit/character/skeleton";
import { mountSky, mountLights } from "./cielo";
import { river, room, market } from "./mundo";
import { coin, overWater, glint, torch, bundle, supper, stone, sandal, pot, frog, crab, coinPile, fishProp, purse, type Torch } from "./utileria";
import { headwear } from "./sombreros";
import { cast, type Actor, type Hold } from "./actuacion";
import { view } from "./camara";
import { mode, filmF, type Mode } from "./pistas";
import { grounded, SHADOW } from "./sombra";
import { HOUSE, HALF, THUMB, WATER, NORIA } from "./layout";

setTextureFolder("diez_monedas/tex");

export async function film(scene: THREE.Scene, gl: THREE.WebGLRenderer, cam: THREE.PerspectiveCamera) {
  gl.toneMapping = THREE.NeutralToneMapping; gl.shadowMap.type = THREE.PCFSoftShadowMap;
  const skyN = await mountSky(scene, gl, "/sky/rogland_moonlit_night_2k.hdr");
  const skyD = await mountSky(scene, gl, "/sky/kloofendal_48d_partly_cloudy_puresky_2k.hdr");
  const L = mountLights(scene);
  const R = river(), RM = room(), MK = market();
  scene.add(R.root, RM.g, MK.g);
  projectUV(scene);
  await texturesReady();
  const lights = Array.from({ length: 6 }, (_, i) => { const l = new THREE.PointLight("#ffa050", 0, 9, 1.6); l.castShadow = i < 2; l.shadow.mapSize.set(512, 512); l.shadow.bias = -0.004; scene.add(l); return l; });
  const lampL = new THREE.PointLight("#ffb868", 0, 7, 1.4); lampL.castShadow = true; lampL.shadow.mapSize.set(1024, 1024); lampL.shadow.bias = -0.003; scene.add(lampL);
  const table = supper(); scene.add(table); table.scale.setScalar(1.12); table.position.set(HOUSE.x - 0.12, 0, HOUSE.z - 0.3); table.rotation.y = 0.12;
  const tableFish = table.children.filter((o) => o.name === "fish");
  // pools
  const coins = Array.from({ length: 14 }, () => { const c = coin(); c.scale.setScalar(1.3); scene.add(c); return c; });
  const glints = coins.map(() => { const g = glint(0.1); scene.add(g); return g; });
  const torches: Torch[] = Array.from({ length: 56 }, () => { const t = torch(); scene.add(t.g); return t; });
  const pools: Record<string, THREE.Object3D[]> = { bundle: [bundle(), bundle()], stone: [stone()], sandal: [sandal()], pot: [pot()], fish: [fishProp()], pile: [coinPile(9)], coins: [(() => { const c = coinPile(10); c.scale.setScalar(1.9); return c; })()], coin: [coin()], crabs: [(() => { const g = new THREE.Group(); [0, 1, 2].forEach((i) => { const c = crab(); c.position.set((i - 1) * 0.12, -0.06 - 0.07 * (i % 2), 0.03); c.rotation.z = (i - 1) * 0.5; c.scale.setScalar(1.4); g.add(c); }); return g; })()] };
  pools.coin[0].scale.setScalar(1.6); const held = coin(); held.scale.setScalar(2.6); scene.add(held); const heldG = glint(0.22); scene.add(heldG); Object.values(pools).flat().forEach((o) => scene.add(o));
  const fr = frog(); scene.add(fr); const pu = purse(true), puC = purse(false); scene.add(pu, puC);
  const ringM = new THREE.MeshBasicMaterial({ color: "#d4e4f6", transparent: true, opacity: 0.6, depthWrite: false, toneMapped: false }), ripM = ringM.clone(); ripM.opacity = 0.22;
  const wl = Array.from({ length: 60 }, () => { const g = new THREE.Group(); const a = new THREE.Mesh(new THREE.RingGeometry(0.15, 0.21, 36).rotateX(-Math.PI / 2), ringM); a.scale.set(1.5, 1, 1); a.renderOrder = 57; const b = new THREE.Mesh(new THREE.RingGeometry(0.34, 0.37, 40).rotateX(-Math.PI / 2), ripM); b.scale.set(1.5, 1, 1); b.renderOrder = 57; g.add(a, b); scene.add(g); return g; });
  const ripples = Array.from({ length: 16 }, () => { const m = new THREE.Mesh(new THREE.RingGeometry(0.9, 1.0, 48).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: "#d8e6f8", transparent: true, opacity: 0.5, depthWrite: false, toneMapped: false })); m.renderOrder = 57; scene.add(m); return m; });
  const streakTex = (() => { const cv = document.createElement("canvas"); cv.width = 64; cv.height = 256; const c = cv.getContext("2d")!;
    for (let y = 0; y < 256; y += 6) { const k = 1 - y / 256, w = 10 + 18 * k * (0.6 + 0.4 * Math.sin(y * 0.7)), a = 0.9 * k * (0.5 + 0.5 * Math.sin(y * 1.9 + 1));
      const gr = c.createLinearGradient(32 - w, 0, 32 + w, 0); gr.addColorStop(0, "rgba(255,150,60,0)"); gr.addColorStop(0.5, `rgba(255,190,110,${a})`); gr.addColorStop(1, "rgba(255,150,60,0)"); c.fillStyle = gr; c.fillRect(0, y, 64, 4); }
    const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t; })();
  const streaks = Array.from({ length: 70 }, () => { const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2).translate(0, 0, 0.5), new THREE.MeshBasicMaterial({ map: streakTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, fog: false })); m.renderOrder = 51; scene.add(m); return m; });
  // the silt that buries the lost coins (row 14): soft brown flakes drawn over the water like the coins
  const siltTex = (() => { const cv = document.createElement("canvas"); cv.width = cv.height = 64; const c = cv.getContext("2d")!; const gr = c.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, "rgba(70,60,40,.95)"); gr.addColorStop(1, "rgba(70,60,40,0)"); c.fillStyle = gr; c.fillRect(0, 0, 64, 64); const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t; })();
  const silt = Array.from({ length: 70 }, (_, i) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.24, 0.24).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: siltTex, transparent: true, depthWrite: false, depthTest: false })); m.renderOrder = 58; m.rotation.y = i; scene.add(m); return m; });

  const mood = (m: Mode) => {
    const night = m === "night" || m === "under";
    L.set({ storm: 0, night: night ? 1 : m === "room" ? 0.6 : 0, wet: 0, flash: 0, clear: m === "day" ? 0.4 : 0 });
    if (night) { gl.toneMappingExposure = 1.65; L.aim(0.15, 0.62); L.sun.color.set("#a8c0ff"); L.sun.intensity = 1.6; L.fill.color.set("#7c98e0"); L.fill.groundColor.set("#4a5a80"); L.fill.intensity = 1.9; scene.environmentIntensity = 0.35; L.fog.color.set("#24304e"); L.fog.density = 0.006; }
    else if (m === "room") { gl.toneMappingExposure = 1.45; L.aim(1.6, 0.4); L.sun.color.set("#90a8e8"); L.sun.intensity = 0.6; L.fill.color.set("#a8a0a0"); L.fill.groundColor.set("#5a4a40"); L.fill.intensity = 1.1; scene.environmentIntensity = 0.15; L.fog.density = 0; }
    else { gl.toneMappingExposure = 1.08; L.aim(2.3, 0.75); L.sun.color.set("#fff0d8"); L.sun.intensity = 4.2; L.fill.color.set("#c0d8f4"); L.fill.groundColor.set("#b8a080"); L.fill.intensity = 1.3; scene.environmentIntensity = 0.75; L.fog.color.set("#d8e4ee"); L.fog.density = 0.004; }
    skyN.dome.visible = night; skyD.dome.visible = m === "day"; scene.environment = m === "day" ? skyD.env : skyN.env;
    skyN.U.uTint.value.set("#9cc0ea"); skyN.U.uExpo.value = 0.85; skyN.U.uRot.value = 1.2; skyD.U.uTint.value.set("#eef6ff"); skyD.U.uExpo.value = 0.66; skyD.U.uRot.value = 2.6;
    R.root.visible = MK.g.visible = m !== "room"; RM.g.visible = table.visible = m === "room";
    R.moon.visible = night; R.mist.forEach((q) => (q.visible = night));
    R.windows.forEach((w) => (w.emissiveIntensity = night ? 1.1 : 0)); R.lanternMat.color.set(night ? "#ff6a3a" : "#b8402a"); R.lampMat.color.set(night ? "#ffc070" : "#6a6a62");
    for (const fl of R.fires) fl.power(night ? 1 : 0);
  };

  let actors: THREE.Object3D[] = [];
  const tmp = new THREE.Vector3();
  return (fIn: number) => {
    const f = fIn === THUMB ? THUMB : filmF(fIn), m: Mode = fIn === THUMB ? "night" : mode(f), v = view(fIn);
    cam.position.set(v[0], v[1], v[2]); cam.fov = v[6]; cam.near = 0.05; cam.far = 3000; cam.up.set(0, 1, 0); cam.updateProjectionMatrix(); cam.lookAt(v[3], v[4], v[5]); cam.rotateZ(v[7] ?? 0); cam.updateMatrixWorld();
    skyN.dome.position.copy(cam.position); skyD.dome.position.copy(cam.position);
    mood(m); L.fit(new THREE.Vector3(v[3], Math.min(v[4], 1), v[5]), m === "day" ? 26 : 16);
    { const D = 900, dir = new THREE.Vector3(-0.08, 0.36, 0.93).normalize(); R.moon.position.copy(cam.position).addScaledVector(dir, D); R.moon.scale.setScalar(D * 0.11); }
    for (const fl of R.fires) fl.tick(f);
    const { actors: cs, st } = cast(fIn);
    for (const a of actors) { scene.remove(a); disposeCharacter(a); } actors = [];
    torches.forEach((t) => (t.g.visible = false)); held.visible = heldG.visible = false; Object.values(pools).flat().forEach((o) => (o.visible = false)); wl.forEach((r) => (r.visible = false));
    let ti = 0, wi = 0; const flames: THREE.Vector3[] = [];
    const camV = cam.position.clone();
    for (const a of cs) {
      const at0 = new THREE.Vector3(...a.at), S = a.S, loc = (q: THREE.Vector3): V3 => [(q.x - at0.x) / S, (q.y - at0.y) / S, (q.z - at0.z) / S];
      const camL = loc(camV), camAz = Math.atan2(camV.x - at0.x, camV.z - at0.z);
      // what the hands hold, at the solved hands (pose hand targets are already within reach)
      for (const side of ["R", "L"] as const) { const h = a.hold[side]; if (!h) continue; const hl = side === "R" ? a.pose.handR : a.pose.handL, hw = new THREE.Vector3(at0.x + hl[0] * S, at0.y + hl[1] * S, at0.z + hl[2] * S);
        place(h, side, hw, a, camAz); }
      const toCam = camV.clone().sub(at0).setY(0).normalize(), lightDir = (m === "room" ? new THREE.Vector3(0.6, 0.55, -0.4) : m === "day" ? L.sunDir.clone().multiplyScalar(0.6).add(toCam.clone().multiplyScalar(0.4)) : toCam.clone().multiplyScalar(0.7).add(new THREE.Vector3(0.3, 0.6, 0))).normalize();
      const near = [...flames, ...R.lamps].map((q) => ({ q, d: q.distanceTo(at0) })).sort((p, q) => p.d - q.d).slice(0, 2).map(({ q }) => ({ pos: q.toArray() as [number, number, number], color: "#ffa060", strength: 1.3, reach: 5 }));
      const SH = m === "day" ? SHADOW.day : SHADOW.night;
      const ch = buildCharacter(a.pose, a.who.style, { cam: camL, light: lightDir.toArray() as V3, shadow: SH.color, shadowStrength: SH.strength, shadowLength: m === "day" ? 1.2 : 1.0,
        site: m === "room" ? { color: "#ffcc90", ambient: "#b8a48c", lamps: [{ pos: RM.lamp.toArray() as [number, number, number], color: "#ffb060", strength: 1.2, reach: 3 }] } : m === "day" ? { color: "#fff0dc", ambient: "#dfe6ff" } : { color: "#ffcf98", ambient: "#8c9cd0", lamps: near } });
      if (a.who.hat) ch.add(headwear(a.who.hat.kind, a.pose, camL, { color: a.who.hat.color, band: a.who.hat.band }));
      ch.position.copy(at0); ch.scale.setScalar(S); grounded(ch, S); scene.add(ch); actors.push(ch);
      if (m !== "room" && Math.abs(a.at[0]) < HALF + 0.3 && a.floor < WATER - 0.04) { const r = wl[wi++]; if (r) { r.visible = true; r.position.set(at0.x, 0.012, at0.z); r.rotation.y = camAz; } }
    }
    function place(h: Hold, side: "R" | "L", hw: THREE.Vector3, a: Actor, camAz: number) {
      const out = side === "R" ? -1 : 1;
      if (h === "torch") { const t = torches[ti++]; if (!t) return; t.g.visible = true; t.g.position.copy(hw); t.g.rotation.set(0.12, 0, out * (a.key === "juez" || a.key === "comerciante" ? 0.25 : 0.18)); t.flame.power(m === "day" ? 0 : 1); t.flame.tick(f + ti * 5); t.g.updateMatrixWorld(true); if (m !== "day") flames.push(t.top()); return; }
      const o = pools[h]?.find((q) => !q.visible); if (!o) return; o.visible = true; o.position.copy(hw); o.rotation.set(0, camAz, 0);
      if (h === "bundle") { o.position.y += 0.15; o.rotation.set(0.1, camAz, -0.5 * out); }
      if (h === "coin") { o.visible = false; held.visible = heldG.visible = true; held.position.copy(hw).add(new THREE.Vector3(0, 0.09, 0)); held.rotation.set(0, Math.atan2(camV.x - hw.x, camV.z - hw.z), 0); held.rotateX(Math.PI / 2); overWater(held, false); heldG.position.copy(held.position).add(new THREE.Vector3(0.05, 0.06, 0)); heldG.material.opacity = 0.8 + 0.2 * Math.sin(f * 0.7); }
      if (h === "pile" || h === "coins") { o.position.y += 0.02; o.traverse((q) => overWater(q, false)); }
      if (h === "fish") { o.rotation.set(0, camAz, Math.PI / 2 - 0.2); o.position.y -= 0.04; }
      if (h === "sandal") { o.rotation.set(0, camAz, 0); o.rotateX(1.3); }
      if (h === "pot") { o.position.y -= 0.08; }
      if (h === "stone") { o.position.y += 0.02; }
    }
    // the dropped and lying coins
    coins.forEach((c, i) => { const s = st.coins[i]; c.visible = glints[i].visible = !!s; if (!s) return; c.position.set(...s.pos); overWater(c, s.over);
      const fc = s.face ? new THREE.Vector3(...s.face) : camV; c.rotation.set(0, Math.atan2(fc.x - s.pos[0], fc.z - s.pos[2]), 0); c.rotateX(s.face && s.face[1] > 3 ? 0.2 : 1.05 + 0.1 * Math.sin(i * 2));
      c.traverse((q) => { const mm = (q as THREE.Mesh).material as THREE.MeshStandardMaterial | undefined; if (mm?.emissive) { mm.emissiveIntensity = 0.9 * (1 - (s.dim ?? 0)); mm.color.set("#e0b050").lerp(new THREE.Color("#2a2620"), s.dim ?? 0); } });
      glints[i].position.set(s.pos[0] + 0.04, s.pos[1] + 0.07, s.pos[2]); glints[i].material.opacity = s.glint ?? 0; });
    // a coin in the air (day market), and the one riding the waterwheel
    { const o = pools.coin[0]; o.visible = !!st.flyCoin || st.bucketCoin >= 0; if (st.flyCoin) { o.scale.setScalar(2.4); o.position.set(...st.flyCoin); o.rotation.set(f * 0.7, f * 0.3, 0); overWater(o, false); } }
    MK.wheel.rotation.x = -st.noria; if (st.bucketCoin >= 0) { MK.wheel.updateMatrixWorld(true); const b = MK.buckets[st.bucketCoin]; b.getWorldPosition(tmp); pools.coin[0].position.copy(tmp).add(new THREE.Vector3(0.05, 0.16, 0)); pools.coin[0].scale.setScalar(3.2); heldG.visible = true; heldG.position.copy(pools.coin[0].position).add(new THREE.Vector3(0, 0.08, 0)); heldG.material.opacity = 0.9; pools.coin[0].rotation.set(0, Math.atan2(camV.x - tmp.x, camV.z - tmp.z), 0); }
    // purse, frog, ripples, silt, the table's fish
    pu.visible = puC.visible = false; if (st.purse) { const p = st.purse.open > 0.5 ? pu : puC; p.visible = true; p.position.set(...st.purse.pos); p.rotation.set(0.3 * st.purse.open, 0, 0); }
    fr.visible = !!st.frog; if (st.frog) { fr.position.set(...st.frog.pos); fr.scale.setScalar(st.frog.s); fr.rotation.set(0, Math.atan2(camV.x - st.frog.pos[0], camV.z - st.frog.pos[2]), 0); }
    ripples.forEach((r, i) => { const q = st.ripples[i]; r.visible = !!q; if (!q) return; const s = 0.15 + 0.6 * q.t; r.position.set(q.x, 0.014, q.z); r.scale.set(s * 1.3, 1, s); (r.material as THREE.MeshBasicMaterial).opacity = 0.55 * (1 - q.t); });
    silt.forEach((p, i) => { const k = st.silt * 72 - i; p.visible = m === "under" && k > 0; if (!p.visible) return; const a = i * 2.39, r = 0.02 + 0.3 * ((i * 37) % 10) / 10; p.position.set(-1.2 + Math.cos(a) * r, -0.25, -22 + Math.sin(a) * r * 0.8); (p.material as THREE.MeshBasicMaterial).opacity = Math.min(1, k) * 0.95; });
    tableFish.forEach((o) => (o.visible = st.tableFish));
    // the flames and lanterns over the water mirrored on it
    streaks.forEach((q) => (q.visible = false));
    if (m === "night") [...flames, ...R.lamps].filter((q) => Math.abs(q.x) < HALF + 0.2).slice(0, streaks.length).forEach((q, i) => { const s = streaks[i], to = camV.clone().sub(q).setY(0); s.visible = true; s.position.set(q.x, 0.015, q.z); s.rotation.set(0, Math.atan2(to.x, to.z), 0); s.scale.set(0.42, 1, Math.min(3.2, q.y * 2.2 + 0.6)); });
    // warm lights at the flames nearest to what the camera looks at
    const focus = new THREE.Vector3(v[3], v[4], v[5]).lerp(camV, 0.5);
    const lit = [...flames, ...R.lamps].map((q) => ({ q, d: q.distanceTo(focus) })).sort((p, q) => p.d - q.d);
    lights.forEach((l, i) => { const k = lit[i]; l.intensity = m === "night" && k ? (i < 2 ? 9 : 5) : 0; if (k) l.position.copy(k.q).add(new THREE.Vector3(0, 0.1, 0)); });
    if (m === "under") { lights[0].intensity = 7; lights[0].position.set(-1.0, 1.6, -22.3); }
    lampL.intensity = m === "room" ? 6 : 0; lampL.position.copy(RM.lamp);
    void solvePose; void NORIA;
  };
}

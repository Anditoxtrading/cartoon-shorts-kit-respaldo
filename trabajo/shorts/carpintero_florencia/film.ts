// El carpintero · THE FILM: the world built once (the approved set of fija.ts plus the other rooms), then each frame: camera, light, actors, props.
import * as THREE from "three";
import { setTextureFolder, texturesReady, projectUV } from "../../kit/real_materials";
import { buildCharacter, disposeCharacter } from "../../kit/character/build";
import { lyingLens, layDown } from "../../kit/character/lying";
import { inkOutline } from "../../kit/ink";
import { mountSky, mountLights } from "./cielo";
import { florence, shopInside, cart, cell, GLOW, WINDOWS, M } from "./firenze";
import { loggia, doorRoom, prisonFront, matteoRoom, bedroom, altana, planBoard, crate, toolbox, handLantern, staff, coins, cup, plane, loaf, paperSheet, bowl, stall } from "./interiores";
import { headwear } from "./sombreros";
import { cast, atWindow, type Prop, type Actor } from "./actuacion";
import { view } from "./camara";
import { mode, filmF, indoor, type Mode } from "./pistas";
import { CART, DOOR, STREET, CELL, ALTANA, ROOM, BEDROOM, LOGGIA, PLAN, STAND } from "./layout";

setTextureFolder("carpintero_florencia/tex");
type V3 = [number, number, number];

export async function film(scene: THREE.Scene, gl: THREE.WebGLRenderer, cam: THREE.PerspectiveCamera) {
  gl.toneMapping = THREE.NeutralToneMapping; gl.shadowMap.type = THREE.PCFSoftShadowMap;
  const sky = await mountSky(scene, gl, "/sky/spruit_sunrise_2k.hdr");
  const L = mountLights(scene);
  const town = florence(); scene.add(town.root);
  scene.add(shopInside());
  const ct = cart(); ct.position.set(CART.x, 0, CART.z); ct.rotation.y = CART.ry; inkOutline(ct, { width: 0.012, min: 1.2, max: 4 }); scene.add(ct);
  const jail = cell(); scene.add(jail.g);
  const lg = loggia(); scene.add(lg.g);
  const dr = doorRoom(); scene.add(dr.g);
  scene.add(prisonFront());
  const mr = matteoRoom(); scene.add(mr.g); const flames = mr.g.getObjectByName("flames")!;
  scene.add(bedroom());
  scene.add(altana());
  const board = planBoard(); board.position.set(PLAN.x, PLAN.y, PLAN.z); board.rotation.set(-0.55, PLAN.yaw, 0, "YXZ"); scene.add(board);
  for (const s of [-1, 1]) { const leg = new THREE.Mesh(new THREE.BoxGeometry(0.05, 1.0, 0.05), new THREE.MeshStandardMaterial({ color: "#5a3a22", roughness: 0.9 })); leg.position.set(PLAN.x + s * 0.55 * Math.cos(PLAN.yaw), ALTANA.y + 0.5, PLAN.z - s * 0.55 * Math.sin(PLAN.yaw)); scene.add(leg); }
  { const sb = new THREE.Mesh(new THREE.BoxGeometry(0.55, STAND.h, 0.45), M.wood()); sb.position.set(STAND.x, STAND.h / 2, STAND.z); sb.rotation.y = CART.ry + 0.4; sb.castShadow = sb.receiveShadow = true; inkOutline(sb, { width: 0.01, min: 1.0, max: 3 }); scene.add(sb); }
  const st = stall(); st.position.set(16.55, 0, 47.95); st.rotation.y = -Math.PI / 2; scene.add(st);
  projectUV(scene);
  await texturesReady();

  // ---- lights (the stills' rig, plus one rig per room) ----
  const P = (c: string, i: number, r: number, d = 1.6, shadow = 0) => { const l = new THREE.PointLight(c, 0, r, d); if (shadow) { l.castShadow = true; l.shadow.mapSize.set(shadow, shadow); l.shadow.bias = -0.003; } scene.add(l); l.userData.on = i; return l; };
  const lampLights = Array.from({ length: 6 }, () => P("#ffcc96", 3.0, 11, 1.6, 512));
  const roomLamp = P("#ffb466", 4, 6, 1.6); roomLamp.position.copy(dr.lamp);
  const doorLight = P("#ffc890", 3, 4, 1.5); doorLight.position.set(DOOR.x - 1.0, 2.4, DOOR.z + 0.2);
  const moon = new THREE.SpotLight("#9fb6ff", 0, 14, 0.32, 0.5, 1.0); moon.position.set(CELL.win.x - 1.6, CELL.win.y + 3.0, CELL.z0 - 2.4); moon.target.position.set(61.0, 0.8, -0.3); moon.castShadow = true; moon.shadow.mapSize.set(1024, 1024); scene.add(moon, moon.target);
  const candle = P("#ffb35c", 7, 6, 1.5, 512); candle.position.copy(jail.candle);
  const cellFill = P("#9aa6c8", 5, 9, 1.2); cellFill.position.set(CELL.x0 + 2.2, CELL.h - 0.8, CELL.z0 + 3.2);
  const shopLight = P("#ffd2a0", 4, 8, 1.4); shopLight.position.set(19.6, 2.9, -5.6);
  const lgCandles = lg.candles.map((p) => { const l = P("#ffb060", 2.2, 5, 1.5); l.position.copy(p).add(new THREE.Vector3(0, 0.05, -0.15)); return l; });
  const lgFill = P("#ffb88a", 5, 12, 1.2); lgFill.position.set((LOGGIA.x0 + LOGGIA.x1) / 2, LOGGIA.h - 1.0, LOGGIA.z0 + 1.2);
  const fire = P("#ff9a4a", 7, 8, 1.4, 512); fire.position.copy(mr.fire).add(new THREE.Vector3(0, 0.35, 0.35));
  const roomKey = P("#ffc890", 4, 8, 1.4); roomKey.position.set(ROOM.table[0] - 0.6, 2.7, 1.6);
  const bedWin = P("#fff0d8", 6, 8, 1.3, 512); bedWin.position.set(BEDROOM.x0 + 3.9, 1.9, BEDROOM.z0 + 0.7);
  const bedFill = P("#c8d8ff", 3.5, 9, 1.2); bedFill.position.set(102, 2.8, 2.2);
  const ALL = [...lampLights, roomLamp, doorLight, candle, cellFill, shopLight, ...lgCandles, lgFill, fire, roomKey, bedWin, bedFill];
  const glowMats: THREE.MeshStandardMaterial[] = []; scene.traverse((o) => { const me = o as THREE.Mesh, mt = me.material as THREE.MeshStandardMaterial; if (me.isMesh && mt?.emissive && mt.emissive.getHexString() === GLOW.slice(1)) glowMats.push(mt); });

  const mood = (m: Mode, f: number, focus: THREE.Vector3) => {
    const night = m === "night" || m === "cell";
    for (const l of ALL) l.intensity = 0; moon.intensity = 0;
    const on = (...ls: THREE.PointLight[]) => { for (const l of ls) l.intensity = l.userData.on; };
    L.set({ storm: 0, night: night ? 1 : 0, wet: 0, flash: 0, clear: 0.3 });
    sky.U.uNight.value = night ? 0.85 : m === "dusk" ? 0.3 : 0; sky.U.uTint.value.set(night ? "#c8d4ff" : m === "dusk" ? "#ffc09a" : m === "cold" ? "#e8f0ff" : "#ffeedd");
    if (night) { L.sun.color.set("#9db8ff"); L.sun.intensity = m === "cell" ? 0 : 1.5; L.fill.color.set("#7c98e0"); L.fill.groundColor.set("#2c3040"); L.fill.intensity = m === "cell" ? 0.9 : 1.9; scene.environmentIntensity = m === "cell" ? 0.05 : 0.2; L.fog.color.set("#1c2440"); L.fog.density = 0.008; L.aim(-1.2, 0.7); }
    else if (m === "morning") { L.aim(-1.3, 0.38); scene.environmentIntensity = 0.85; L.sun.color.set("#ffd9a0"); L.sun.intensity = 4.2; if (f >= 85 && f < 164) on(shopLight); }
    else if (m === "dusk") { L.aim(-2.35, 0.14); L.sun.color.set("#ff9c62"); L.sun.intensity = 3.0; L.fill.color.set("#a8b0ff"); L.fill.intensity = 1.3; scene.environmentIntensity = 0.5; L.fog.color.set("#d8a088"); L.fog.density = 0.004; on(...lgCandles, lgFill); }
    else if (m === "cold") { L.aim(0.5, 0.35); L.sun.color.set("#eef0ff"); L.sun.intensity = 3.4; L.fill.color.set("#b8ccff"); L.fill.intensity = 1.5; scene.environmentIntensity = 0.75; L.fog.color.set("#c8d4e4"); L.fog.density = 0.004; }
    else if (m === "warm") { L.aim(0.4, 0.4); L.sun.intensity = 0.6; L.fill.intensity = 0.7; L.fill.color.set("#ffd8b0"); scene.environmentIntensity = 0.25; on(fire, roomKey); fire.intensity = 7 * (0.85 + 0.15 * Math.sin(f * 0.7) * Math.sin(f * 0.23)); }
    else if (m === "bedroom") { L.aim(0.4, 0.5); L.sun.intensity = 1.2; L.sun.color.set("#fff0d8"); scene.environmentIntensity = 0.45; on(bedWin, bedFill); }
    else { L.aim(0.12, 1.0); L.sun.color.set("#fff1d8"); L.sun.intensity = 4.0; scene.environmentIntensity = 0.9; }
    gl.toneMappingExposure = m === "morning" ? 1.4 : m === "night" ? 1.75 : m === "cell" ? 2.0 : m === "dusk" ? 1.45 : m === "cold" ? 1.35 : m === "warm" ? 1.5 : m === "bedroom" ? 1.4 : 1.3;
    if (m === "night") { const near = town.lamps.map((q) => ({ q, d: q.distanceTo(focus) })).sort((a, b) => a.d - b.d);
      lampLights.forEach((l, i) => { l.intensity = 3.0; if (near[i]) l.position.copy(near[i].q).add(new THREE.Vector3(0, -0.1, 0)); }); on(roomLamp, doorLight); }
    if (m === "cell") { moon.intensity = 70; on(candle, cellFill); }
    for (const mt of glowMats) mt.emissiveIntensity = m === "night" ? 1.6 : 0;
  };

  // ---- props, made once and reused by key ----
  const made = new Map<string, THREE.Object3D>();
  const makeProp = (p: Prop) => { let o = made.get(p.key); if (o) return o;
    o = p.kind === "cup" ? cup() : p.kind === "lantern" ? handLantern() : p.kind === "coins" ? coins() : p.kind === "loaf" ? loaf() : p.kind === "plane" ? plane() : p.kind === "paper" ? paperSheet()
      : p.kind === "toolbox" ? toolbox() : p.kind === "crate" ? crate() : p.kind === "staff" ? staff() : p.kind === "bowl" ? bowl()
      : new THREE.Mesh(new THREE.SphereGeometry(0.05, 12, 8), new THREE.MeshStandardMaterial({ color: "#f08a20", roughness: 0.6 }));
    if (p.kind !== "lantern" && p.kind !== "paper") inkOutline(o, { width: 0.01, min: 1.0, max: 3 });
    o.traverse((q) => { if ((q as THREE.Mesh).isMesh) q.castShadow = true; }); scene.add(o); made.set(p.key, o); return o; };
  // shavings that jump off the bench (B)
  const chips = Array.from({ length: 14 }, (_, i) => { const m = new THREE.Mesh(new THREE.BoxGeometry(0.05 + 0.02 * (i % 3), 0.004, 0.018), new THREE.MeshStandardMaterial({ color: "#ecd09a", roughness: 0.9 })); scene.add(m); return m; });
  // the scroll of debts (E): down from the hands, then along the ground, and the roll that runs on
  const paperTex = (() => { const c = document.createElement("canvas"); c.width = 64; c.height = 256; const x = c.getContext("2d")!; x.fillStyle = "#efe2c4"; x.fillRect(0, 0, 64, 256); x.fillStyle = "#4a3a2a"; for (let k = 0; k < 64; k++) for (let j = 0; j < 4; j++) x.fillRect(6 + j * 13 + (k % 2) * 3, 4 + k * 4, 6 + ((k * 7 + j * 5) % 6), 1.5); x.fillStyle = "#b0302a"; x.fillRect(44, 120, 12, 12); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapT = THREE.RepeatWrapping; return t; })();
  const pm = () => { const t = paperTex.clone(); t.needsUpdate = true; return new THREE.MeshStandardMaterial({ map: t, roughness: 0.9, side: THREE.DoubleSide }); };
  const debtV = new THREE.Mesh(new THREE.PlaneGeometry(0.22, 1), pm()), debtH = new THREE.Mesh(new THREE.PlaneGeometry(0.22, 1), pm());
  const rollGeo = new THREE.CylinderGeometry(0.04, 0.04, 0.24, 14), rollMat = new THREE.MeshStandardMaterial({ color: "#e8dabb", roughness: 0.8 });
  const rollTop = new THREE.Mesh(rollGeo, rollMat), rollEnd = new THREE.Mesh(rollGeo, rollMat); debtH.receiveShadow = true;
  for (const o of [debtV, debtH, rollTop, rollEnd]) { o.castShadow = true; scene.add(o); }
  // the powder (I)
  const powder = Array.from({ length: 14 }, () => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.006, 6, 4), new THREE.MeshBasicMaterial({ color: "#fbf6ea" })); scene.add(m); return m; });

  const site = (m: Mode, at0: THREE.Vector3) => {
    if (m === "night") { const lamps = town.lamps.map((q) => ({ q, d: q.distanceTo(at0) })).sort((a, b) => a.d - b.d).slice(0, 2).map(({ q }) => ({ pos: q.toArray() as V3, color: "#ffa060", strength: 1.3, reach: 6 }));
      if (at0.distanceTo(dr.lamp) < 4) lamps.push({ pos: dr.lamp.toArray() as V3, color: "#ffb060", strength: 1.4, reach: 4 });
      return { color: "#ffd8b0", ambient: "#8090c8", lamps }; }
    if (m === "cell") return { color: "#ffd8b0", ambient: "#8a92aa", lamps: [{ pos: jail.candle.toArray() as V3, color: "#ffa860", strength: 1.1, reach: 4 }] };
    if (m === "dusk") return { color: "#ffc89a", ambient: "#a9b4e6", lamps: lg.candles.map((q) => ({ pos: q.toArray() as V3, color: "#ffb060", strength: 0.8, reach: 3 })) };
    if (m === "warm") return { color: "#ffcf9a", ambient: "#b8a090", lamps: [{ pos: mr.fire.toArray() as V3, color: "#ff9a4a", strength: 1.2, reach: 5 }] };
    if (m === "cold") return { color: "#f4f4ff", ambient: "#d8e4ff" };
    if (m === "bedroom") return { color: "#fff2e0", ambient: "#c8d4f0" };
    return { color: "#fff0dc", ambient: "#dfe6ff" };
  };

  // the hands: the kit's round fist in the character's skin (dark fists vanish on aprons and night walls)
  const handMats = new Map<string, THREE.MeshStandardMaterial>();
  const paintHands = (ch: THREE.Object3D, skin: string) => { let m = handMats.get(skin); if (!m) { m = new THREE.MeshStandardMaterial({ color: skin, roughness: 0.75 }); m.userData.keep = true; handMats.set(skin, m); }
    ch.traverse((o) => { const me = o as THREE.Mesh, mt = me.material as THREE.MeshBasicMaterial; if (me.isMesh && mt?.color && mt.color.getHexString() === "2e1415" && me.scale.x <= 0.2) me.material = m!; }); };
  let actors: THREE.Object3D[] = [];
  return (fIn: number) => {
    const f = filmF(fIn), m = mode(f), v = view(fIn);
    cam.position.set(v[0], v[1], v[2]); cam.fov = v[6]; cam.near = 0.06; cam.far = 900; cam.updateProjectionMatrix(); cam.lookAt(v[3], v[4], v[5]);
    if (v[7]) cam.rotateZ((v[7] * Math.PI) / 180); cam.updateMatrixWorld();
    sky.dome.position.copy(cam.position); sky.U.uTime.value = fIn;
    const fwd = new THREE.Vector3(); cam.getWorldDirection(fwd); const focus = cam.position.clone().addScaledVector(new THREE.Vector3(fwd.x, 0, fwd.z).normalize(), indoor(f) ? 2.5 : 5); focus.y = 0.5;
    mood(m, f, focus); L.fit(focus, indoor(f) ? 7 : m === "night" ? 10 : 15);
    flames.children.forEach((c, i) => { c.scale.set(1, 0.8 + 0.35 * Math.abs(Math.sin(f * 0.5 + i * 1.7)), 1); });

    const C = cast(fIn);
    // ---- acting ----
    for (const a of actors) { scene.remove(a); disposeCharacter(a.children[0] ?? a); } actors = [];
    const lightDir: V3 = m === "cell" ? [-0.35, 0.6, -0.7] : m === "night" ? [0.2, 0.55, 0.8] : m === "warm" ? [0.5, 0.4, -0.6] : (L.sunDir.toArray() as V3);
    const shade = m === "night" || m === "cell" ? 0.55 : m === "warm" ? 0.45 : 0.5;
    const camV: V3 = [cam.position.x, cam.position.y, cam.position.z];
    const all: Actor[] = [...C.actors], papers = new Set<string>();
    for (const w of C.windows) { let best: (typeof WINDOWS)[number] | undefined, bd = 1e9;
      for (const q of WINDOWS) { if (q.floor !== w.floor || Math.sign(q.n.x) !== w.side || Math.abs(q.n.z) > 0.1 || q.p.z < STREET.z0 || Math.abs(q.p.x - (w.side > 0 ? STREET.x0 : STREET.x1)) > 1.2) continue; const d = Math.abs(q.p.z - w.z); if (d < bd) { bd = d; best = q; } }
      if (best) { const a = atWindow(w, best.p.toArray() as V3, best.n.toArray() as V3, f, camV); all.push(a);
        if (w.paper) { const S = a.S, h = a.pose.handL, p: V3 = [a.at[0] + h[0] * S, a.at[1] + h[1] * S + 0.08, a.at[2] + h[2] * S]; const o = makeProp({ kind: "paper", key: "paper" + w.key, pos: p, quat: [0, 0, 0, 1] }); o.position.set(...p); o.lookAt(cam.position); papers.add("paper" + w.key); } } }
    for (const a of all) {
      const camL: V3 = [(a.cam[0] - a.at[0]) / a.S, (a.cam[1] - a.at[1]) / a.S, (a.cam[2] - a.at[2]) / a.S], at0 = new THREE.Vector3(...a.at);
      const eye = a.lie ? lyingLens(camL, [0, 0, 0], a.lie.tip, a.lie.slide) : camL;
      const style = a.style ? { ...a.who.style, ...a.style } : a.who.style;
      const ch = buildCharacter(a.pose, style, { cam: eye, light: lightDir, shadowStrength: shade, shadowLength: 1.1, site: site(m, at0) });
      paintHands(ch, style.skin);
      if (a.who.hat) ch.add(headwear(a.who.hat.kind, a.pose, eye, { color: a.who.hat.color, band: a.who.hat.band, up: a.hat?.up, tilt: a.hat?.tilt }));
      const outer = new THREE.Group(); outer.add(ch); outer.position.copy(at0); outer.scale.setScalar(a.S);
      if (a.lie) layDown(ch, [0, 0, 0], a.lie.tip, a.lie.slide);
      scene.add(outer); actors.push(outer);
    }
    // ---- props ----
    for (const [k, o] of made) o.visible = papers.has(k);
    for (const p of C.props) { const o = makeProp(p); o.visible = true; o.position.set(...p.pos); o.quaternion.set(...p.quat); o.scale.setScalar(p.scale ?? 1); }
    // shavings
    chips.forEach((c, i) => { const t = C.fx.chips; c.visible = t >= 0; if (t < 0) return;
      const r = (k: number) => ((Math.sin(i * 12.9898 + k * 78.233) * 43758.5453) % 1 + 1) % 1, vx = (r(1) - 0.5) * 0.05, vz = (r(2) - 0.5) * 0.06, vy = 0.05 + 0.04 * r(3);
      const y = Math.max(0.885, 0.9 + vy * t - 0.0045 * t * t); c.position.set(19.9 + vx * Math.min(t, 18), y, -6.7 + vz * Math.min(t, 18)); c.rotation.set(t * 0.4 * r(4), t * 0.3, r(5) * 3); });
    // the scroll
    { const d = C.fx.debt; for (const o of [debtV, debtH, rollTop, rollEnd]) o.visible = !!d;
      if (d) { const [tx, ty, tz] = d.top, h = Math.min(d.len, ty), l2 = Math.max(0, d.len - ty), yaw = Math.atan2(d.dir[0], d.dir[1]);
        rollTop.position.set(tx, ty, tz); rollTop.rotation.set(0, yaw, Math.PI / 2, "YXZ");
        debtV.scale.y = Math.max(0.01, h); debtV.position.set(tx, ty - h / 2, tz); debtV.rotation.set(0, yaw, 0); (debtV.material as THREE.MeshStandardMaterial).map!.repeat.set(1, h * 2);
        debtH.visible = l2 > 0.01; debtH.scale.y = Math.max(0.01, l2); debtH.position.set(tx + d.dir[0] * l2 / 2, 0.012, tz + d.dir[1] * l2 / 2); debtH.rotation.set(-Math.PI / 2, 0, 0); debtH.rotateOnWorldAxis(new THREE.Vector3(0, 1, 0), yaw + Math.PI);
        (debtH.material as THREE.MeshStandardMaterial).map!.repeat.set(1, l2 * 2);
        rollEnd.visible = l2 > 0.05; rollEnd.position.set(tx + d.dir[0] * l2, 0.045, tz + d.dir[1] * l2); rollEnd.rotation.set(-l2 / 0.04, yaw, Math.PI / 2, "YXZ"); } }
    // the powder
    powder.forEach((p, i) => { const t = C.fx.powder; p.visible = t > 0; if (!(t > 0)) return; const k = ((i / powder.length) + f * 0.09) % 1;
      p.position.set(83.78 + 0.012 * Math.sin(i * 2.1), 0.76 + 0.34 * (1 - k), -0.12 + 0.012 * Math.cos(i * 1.7)); });
  };
}

// La campana · THE FILM: the world built once (the approved set of fija.ts), then each frame: camera, light, curtain, bell, actors, props.
import * as THREE from "three";
import { setTextureFolder, texturesReady, real } from "../../kit/real_materials";
import { buildCharacter, disposeCharacter } from "../../kit/character/build";
import { mountSky, mountLights } from "./cielo";
import { court, street, wall } from "./yamen";
import { hallInside, judgeTable, bell } from "./salon";
import { headwear } from "./sombreros";
import { silkRoll, brush, drum, stick, handBurner, poleBell, trestle, glow as glowSprite, temple, longSilk } from "./utileria";
import { cast, type Prop, type Look, type Actor } from "./actuacion";
import { view } from "./camara";
import { mode, filmF } from "./pistas";
import { REAR, DESK, HALL, STREET, GATE, CURTAIN, BELL, slitAt } from "./layout";
import { LONG_SILK, POLE_Z, ROLL_HANG, GATE_STOP } from "./marcas";

setTextureFolder("campana_de_tinta/tex");
type V3 = [number, number, number];

export async function film(scene: THREE.Scene, gl: THREE.WebGLRenderer, cam: THREE.PerspectiveCamera) {
  gl.toneMapping = THREE.NeutralToneMapping; gl.shadowMap.type = THREE.PCFSoftShadowMap;
  const sky = await mountSky(scene, gl, "/sky/kloofendal_48d_partly_cloudy_puresky_2k.hdr");
  const L = mountLights(scene);
  const ST = street(); scene.add(court(), ST);
  ST.traverse((o) => { if (o.userData.silk === 2 && Math.abs(o.position.x - LONG_SILK.x + 0.075) < 0.02) o.visible = false; }); // the long blue bolt hangs there instead
  { const g = new THREE.Group(); for (const [a, b] of [[STREET.x0, -8.2], [8.2, STREET.x1]]) wall(g, a, GATE.z, b, GATE.z, 3.6); scene.add(g); }
  const hall = hallInside(); scene.add(hall.g);
  const desk = judgeTable(); desk.position.set(DESK.x, HALL.floor, DESK.z); scene.add(desk);
  // the temple on its hill, over the east wall (E)
  const hill = new THREE.Mesh(new THREE.CylinderGeometry(7, 16, 2.6, 48), real("ground", { metres: 3, stain: 0.5 })); hill.position.set(17, 1.2, -16); hill.receiveShadow = true; scene.add(hill);
  const TEM = temple(17, -16); TEM.position.y = 2.5; scene.add(TEM); const glint = TEM.getObjectByName("glint")!;
  // the long bolt on the pole, the red roll's cord, the trestles by the gate
  const LS = longSilk(LONG_SILK.w, LONG_SILK.len); LS.position.set(LONG_SILK.x, LONG_SILK.top, POLE_Z); scene.add(LS);
  const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 2.62 - ROLL_HANG[1] - 0.07, 5), new THREE.MeshStandardMaterial({ color: "#b0302a" }));
  cord.position.set(ROLL_HANG[0], (2.62 + ROLL_HANG[1] + 0.07) / 2, ROLL_HANG[2]); scene.add(cord);
  const TR = [-0.75, 0.75].map((dx) => { const t = trestle(1.02); t.position.set(GATE_STOP[0] + dx, 0, GATE_STOP[2]); t.rotation.y = Math.PI / 2; scene.add(t); return t; });
  await texturesReady();

  // the curtain's moving parts and the bell's ink coat
  const part = (n: string) => { let o: THREE.Object3D | undefined; hall.g.traverse((q) => { if (q.userData.part === n) o = q; }); return o!; };
  const PL = part("left"), PR = part("right"), LEAK = part("leak"), VAL = part("valance"), SIDE = part("sideR"), sideX = SIDE.position.x;
  const lw = BELL.x - CURTAIN.slit / 2 - CURTAIN.x0, rw = CURTAIN.x1 - BELL.x - CURTAIN.slit / 2;
  const coats: THREE.Mesh[] = []; hall.g.traverse((q) => { if (q.userData.ink) coats.push(q as THREE.Mesh); });

  // lights (as fija.ts)
  const warm = hall.lamps.map((p, i) => { const l = new THREE.PointLight("#ff9b52", 0, 9, 1.6); l.position.copy(p).add(new THREE.Vector3(0, -0.05, 0)); if (i < 2) { l.castShadow = true; l.shadow.mapSize.set(1024, 1024); l.shadow.bias = -0.002; } scene.add(l); return l; });
  const moon = new THREE.DirectionalLight("#7f9cff", 0); moon.position.set(-4, 6, -12); moon.target.position.set(0, 0, -22); scene.add(moon, moon.target);
  const bellKey = new THREE.SpotLight("#ffc48a", 0, 7, 0.45, 0.6, 1.4); bellKey.position.set(slitAt()[0] - 1.2, REAR.floor + 3.3, CURTAIN.z1 + 1.6); bellKey.target.position.set(slitAt()[0], REAR.floor + 2.0, CURTAIN.z0 + 0.75); scene.add(bellKey, bellKey.target);
  const bellRim = new THREE.PointLight("#9fb8ff", 0, 3.5, 1.5); bellRim.position.set(slitAt()[0] + 0.6, REAR.floor + 2.9, CURTAIN.z0 - 0.5); scene.add(bellRim);
  const candles = [0.65, 1.4].map((dx) => { const l = new THREE.PointLight("#ffc070", 0, 4, 2); l.position.set(slitAt()[0] + dx, REAR.floor + 1.45, CURTAIN.z1 + 0.3); scene.add(l); return l; });
  const inside = new THREE.PointLight("#ffc890", 0, 2.2, 1.4); inside.position.set(BELL.x + 0.45, 2.05, CURTAIN.z1 - 0.12); scene.add(inside); // the slit's light inside the box (P, Q)
  const handLight = new THREE.PointLight("#ffe3a0", 0, 2.6, 1.6); scene.add(handLight); // the shining clean hand

  const mood = (m: "night" | "day" | "dusk", f: number) => {
    const night = m === "night", dusk = m === "dusk";
    gl.toneMappingExposure = night ? 1.55 : dusk ? 1.45 : 1.25;
    L.set({ storm: 0, night: night ? 1 : dusk ? 0.3 : 0, wet: 0, flash: 0, clear: dusk ? 0.7 : 0.2 });
    if (night) { L.sun.color.set("#9db8ff"); L.sun.intensity = 1.1; L.fill.color.set("#7c98e0"); L.fill.groundColor.set("#2a3040"); L.fill.intensity = 1.6; scene.environmentIntensity = 0.18; L.fog.color.set("#1c2440"); L.fog.density = 0.006; L.aim(0.15, 0.55); }
    else if (dusk) { const k = Math.min(1, Math.max(0, (f - 635) / 155)); L.aim(1.75, 0.16 - 0.06 * k); L.sun.color.set("#ffb070").lerp(new THREE.Color("#c89ab0"), 0.5 * k); L.sun.intensity = 3.8 - 1.2 * k;
      L.fill.color.set("#a8b8ff"); L.fill.intensity = 1.35; scene.environmentIntensity = 0.55; L.fog.color.set("#d8a888").lerp(new THREE.Color("#5a6a98"), k); L.fog.density = 0.004; }
    else { L.aim(-0.75, 0.42); scene.environmentIntensity = 0.75; }
    sky.U.uNight.value = night ? 0.88 : dusk ? 0.25 + 0.3 * Math.min(1, Math.max(0, (f - 635) / 155)) : 0; sky.U.uTint.value.set(night ? "#c8d4ff" : dusk ? "#ffc49a" : "#ffe9d0");
    for (const l of warm) l.intensity = night ? 4.5 : 0; moon.intensity = night ? 1.9 : 0; bellKey.intensity = night ? 16 : 0; bellRim.intensity = night ? 5 : 0; for (const l of candles) l.intensity = night ? 2.2 : 0;
    scene.traverse((o) => { const me = o as THREE.Mesh, mt = me.material as THREE.MeshStandardMaterial; if (me.isMesh && mt?.emissive && mt.emissiveIntensity !== undefined && mt.color?.getHexString() === "d8382a") mt.emissiveIntensity = night ? 0.9 : 0.12; });
  };

  // props, made once and reused by key
  const made = new Map<string, THREE.Object3D>();
  const makeProp = (p: Prop) => { let o = made.get(p.key); if (o) return o;
    o = p.kind === "roll" ? silkRoll() : p.kind === "brush" ? brush() : p.kind === "drum" ? drum() : p.kind === "stick" ? stick() : p.kind === "burner" ? handBurner() : poleBell(2.2, bell(0));
    o.traverse((q) => { if ((q as THREE.Mesh).isMesh) q.castShadow = true; }); scene.add(o); made.set(p.key, o); return o; };

  // the hands: the kit's round fist in skin, glossy ink as it gets dirty, or the clean one shining like a lantern
  const mats = new Map<string, THREE.MeshStandardMaterial>();
  const handMat = (skin: string, lk: Look) => { const ink = Math.round((lk.ink ?? 0) * 8) / 8, gl8 = Math.round((lk.glow ?? 0) * 8) / 8, key = skin + ink + "/" + gl8; let m = mats.get(key);
    if (!m) { m = new THREE.MeshStandardMaterial({ color: new THREE.Color(skin).lerp(new THREE.Color("#060508"), ink), roughness: 0.75 - 0.6 * ink, metalness: 0.05 * ink, emissive: new THREE.Color("#ffd27a"), emissiveIntensity: 1.8 * gl8 }); m.userData.keep = true; mats.set(key, m); }
    return m; };
  const sprites: THREE.Sprite[] = [];

  let actors: THREE.Object3D[] = [];
  return (fIn: number) => {
    const f = filmF(fIn), m = mode(f), v = view(fIn);
    cam.position.set(v[0], v[1], v[2]); cam.fov = v[6]; cam.near = 0.1; cam.far = 600; cam.updateProjectionMatrix(); cam.lookAt(v[3], v[4], v[5]);
    if (v[7]) cam.rotateZ((v[7] * Math.PI) / 180); cam.updateMatrixWorld();
    sky.dome.position.copy(cam.position); sky.U.uTime.value = fIn;
    mood(m, f);
    const fwd = new THREE.Vector3(); cam.getWorldDirection(fwd); const focus = cam.position.clone().addScaledVector(new THREE.Vector3(fwd.x, 0, fwd.z).normalize(), 5); focus.y = 0.5;
    L.fit(focus, m === "night" ? 9 : 14);

    const C = cast(fIn), fx = C.fx, night = m === "night";
    // curtain: the front panels gather at the posts when open; the slit glows when shut; the side panel shivers when the elbow hits it
    const k = 0.243 + (1 - 0.243) * fx.shut; PL.scale.x = k; PL.position.x = CURTAIN.x0 + (lw * k) / 2; PR.scale.x = k; PR.position.x = CURTAIN.x1 - (rw * k) / 2;
    LEAK.visible = night && fx.leak && fx.shut > 0.97; VAL.visible = fx.valance;
    const t = fx.bump; SIDE.position.x = sideX - (t >= 0 ? 0.05 * Math.exp(-t / 10) * Math.sin(t * 0.7) : 0);
    for (const c of coats) { (c.material as THREE.MeshStandardMaterial).opacity = fx.coat; c.visible = fx.coat > 0.01; }
    inside.intensity = fx.inside ? 3.0 : 0;
    (glint as THREE.Sprite).scale.setScalar(0.01 + 4.5 * fx.glint);
    cord.visible = fx.cord; for (const tr of TR) tr.visible = fx.trestles;

    // ---- acting ----
    for (const a of actors) { scene.remove(a); disposeCharacter(a.children[0] ?? a); } actors = [];
    for (const s of sprites) s.visible = false;
    let si = 0, shine = 0; const shineAt = new THREE.Vector3();
    const lightDir: V3 = night ? [0.2, 0.55, 0.8] : (L.sunDir.toArray() as V3);
    for (const a of C.actors) {
      const camL: V3 = [(a.cam[0] - a.at[0]) / a.S, (a.cam[1] - a.at[1]) / a.S, (a.cam[2] - a.at[2]) / a.S], at0 = new THREE.Vector3(...a.at);
      const lamps = night ? hall.lamps.map((q) => ({ q, d: q.distanceTo(at0) })).sort((x, y) => x.d - y.d).slice(0, 2).map(({ q }) => ({ pos: q.toArray() as V3, color: "#ffa060", strength: 1.3, reach: 4.5 })) : [];
      const site = night ? { color: "#ffd2a8", ambient: "#8090c8", lamps } : m === "dusk" ? { color: "#ffc89a", ambient: "#a9b4e6" } : { color: "#fff0dc", ambient: "#dfe6ff" };
      const ch = buildCharacter(a.pose, a.who.style, { cam: camL, light: lightDir, shadowStrength: night ? 0.55 : 0.5, shadowLength: 1.1, site });
      if (a.who.hat) ch.add(headwear(a.who.hat.kind, a.pose, camL, { color: a.who.hat.color, band: a.who.hat.band }));
      paintHands(ch, a);
      const outer = new THREE.Group(); outer.add(ch); outer.position.copy(at0); outer.scale.setScalar(a.S); scene.add(outer); actors.push(outer);
    }
    function paintHands(ch: THREE.Group, a: Actor) {
      const R = new THREE.Vector3(...(a.pose.rubber?.R?.at(-1) ?? a.pose.handR)), Lh = new THREE.Vector3(...(a.pose.rubber?.L?.at(-1) ?? a.pose.handL));
      ch.traverse((o) => { const me = o as THREE.Mesh, mt = me.material as THREE.MeshBasicMaterial; if (!me.isMesh || !mt?.color || mt.color.getHexString() !== "2e1415" || me.scale.x > 0.2) return;
        const side = me.position.distanceTo(R) <= me.position.distanceTo(Lh) ? "R" : "L", lk = a.hands?.[side] ?? {};
        me.material = handMat(a.who.style.skin, lk); if ((lk.ink ?? 0) > 0.5 || (lk.glow ?? 0) > 0.02) me.scale.multiplyScalar(1.35); // the hands the story is about read a little bigger
        if ((lk.glow ?? 0) > 0.02) { let s = sprites[si]; if (!s) { s = glowSprite(); sprites.push(s); } si++; s.visible = true; s.scale.setScalar(1.0 * (lk.glow ?? 0)); s.position.copy(me.position); ch.add(s);
          const w = me.position.clone().multiplyScalar(a.S).add(new THREE.Vector3(...a.at)); if ((lk.glow ?? 0) > shine) { shine = lk.glow ?? 0; shineAt.copy(w); } } });
    }
    handLight.intensity = 1.1 * shine; handLight.position.copy(shineAt).add(cam.position.clone().sub(shineAt).normalize().multiplyScalar(0.25));

    for (const o of made.values()) o.visible = false;
    for (const p of C.props) { const o = makeProp(p); o.visible = true; o.position.set(...p.pos); o.quaternion.set(...p.quat); o.scale.setScalar(p.scale ?? 1);
      if (p.kind === "burner") { const sm = o.getObjectByName("smoke"); sm?.children.forEach((b, i) => { b.position.set(0.03 * Math.sin(fIn * 0.07 + i * 1.3) + 0.012 * i, -0.12 + ((0.08 * i + fIn * 0.006) % 0.56), 0.02 * Math.cos(fIn * 0.05 + i)); }); } }
    void REAR;
  };
}

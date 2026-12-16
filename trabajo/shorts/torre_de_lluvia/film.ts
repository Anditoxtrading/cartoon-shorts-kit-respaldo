// La lluvia que nadie le pagó · THE FILM: the whole world built once, then every frame is set from the tracks (pistas.ts),
// the camera (camara.ts) and the acting (actuacion.ts). Same frame in, same picture out.
import * as THREE from "three";
import { setTextureFolder, texturesReady } from "../../kit/real_materials";
import { buildCharacter, disposeCharacter } from "../../kit/character/build";
import { lyingLens, layDown } from "../../kit/character/lying";
import { spyglass, spoon } from "../../kit/character/props3";
import { mountSky, mountLights } from "./cielo";
import { terrain, vegetation, sea } from "./terreno";
import { dam } from "./presa";
import { tower, can } from "./torre";
import { town, bridge } from "./valle";
import { headwear } from "./sombreros";
import { room } from "./sala";
import { water, rain, drops, bolt } from "./agua";
import { vulture, tumbleweed, rowboat, umbrella, chair, dresser, dog, hammer, post, coins, nailedPaper, cloudBank } from "./extras";
import { view, COUNCIL } from "./camara";
import { cast, setRoofs, type Prop } from "./actuacion";
import { TOWER, DAM, BRIDGE, riverX, groundY, ROOM, floorY } from "./layout";
import { filmF, inRoom, storm, clear, wet, rainAmt, flash, FLASHES, sunAz, level, over, flood, bridgeDrift, towerGrow, cloudZ, sat, on } from "./pistas";

setTextureFolder("torre_de_lluvia/tex");

export async function film(scene: THREE.Scene, gl: THREE.WebGLRenderer, cam: THREE.PerspectiveCamera) {
  gl.toneMapping = THREE.NeutralToneMapping; gl.toneMappingExposure = 1.3; gl.shadowMap.type = THREE.PCFSoftShadowMap;
  const sky = await mountSky(scene, gl, "/sky/kloofendal_48d_partly_cloudy_puresky_2k.hdr");
  const L = mountLights(scene);
  const land = terrain(), landU = land.userData.U as { uWet: { value: number } };
  scene.add(land, vegetation(), sea());
  const D = dam(); scene.add(D.root);
  const T = tower(); scene.add(T.root);
  const V = town(); scene.add(V.root);
  const B = bridge(); scene.add(B.g); const bridge0 = B.g.position.clone(), bridgeQ0 = B.g.quaternion.clone();
  const RM = room(); scene.add(RM.root);
  const W = water(); scene.add(W.root);
  const RAIN = rain(); scene.add(RAIN.mesh);
  const DROPS = drops(COUNCIL[0] - 0.05, COUNCIL[2] - 0.95, 0.9); scene.add(DROPS.g);
  const BOLT = bolt(new THREE.Vector3(0, 150, 0), new THREE.Vector3(8, 0, 4)); scene.add(BOLT);
  const CLOUDS = cloudBank(); scene.add(CLOUDS.g);
  const VUL = vulture(); scene.add(VUL.g);
  const TUMBLE = tumbleweed(); scene.add(TUMBLE);
  const BOAT = rowboat(); scene.add(BOAT);
  const POST = post(1.6); scene.add(POST);
  const lawTex = (RM.lawsuit.material as THREE.MeshStandardMaterial).map!;
  const PAPER = nailedPaper(lawTex); scene.add(PAPER);
  // the powder pouring from the can: a column of grains and a puff where it lands
  const stream = new THREE.Group(); scene.add(stream);
  { const m = new THREE.MeshStandardMaterial({ color: "#8e8b85", roughness: 1 }); for (let i = 0; i < 40; i++) { const b = new THREE.Mesh(new THREE.SphereGeometry(0.005 + 0.004 * ((i * 37) % 10) / 10, 5, 3), m); /* fine grey grains, not little balls */ b.position.set(((i * 13) % 7 - 3) * 0.008, -i / 40, ((i * 29) % 7 - 3) * 0.008); b.name = "g"; stream.add(b); }
    const puff = new THREE.Mesh(new THREE.SphereGeometry(0.1, 12, 8), new THREE.MeshStandardMaterial({ color: "#9a968e", roughness: 1, transparent: true, opacity: 0.4, depthWrite: false })); puff.scale.set(1.3, 0.28, 1.3); puff.name = "puff"; stream.add(puff); }
  await texturesReady();

  // roofs for the neighbours in the flood: flat roofs near the camera's path through town, the river side edge
  // three tiled houses on the east bank that the camera sees in G: the neighbours stand just inside the river-side eave
  const probe = new THREE.PerspectiveCamera(74, 9 / 16, 0.1, 500); { const v = view(975); probe.position.set(v[0], v[1], v[2]); probe.lookAt(v[3], v[4], v[5]); probe.updateMatrixWorld(); }
  const roofs = V.houses.filter((h) => !h.flat && h.x > riverX(h.z) + 8 && h.z > 84 && h.z < 140).map((h) => {
      const face = new THREE.Vector3(riverX(h.z) - h.x, 0, 0).normalize(), r = { x: h.x + face.x * (h.d / 2 + 0.3), z: h.z, y: h.g.position.y + h.eave + 0.3, face: [face.x, 0, face.z] as [number, number, number] };
      const p = new THREE.Vector3(r.x, r.y + 0.8, r.z).project(probe); return { r, ok: p.z < 1 && Math.abs(p.x) < 0.8 && Math.abs(p.y) < 0.7 }; })
    .filter((q) => q.ok).map((q) => q.r).sort((a, b) => a.z - b.z);
  { const c = new THREE.Vector3(); probe.getWorldDirection(c); roofs.sort((a, b) => Math.abs(new THREE.Vector3(a.x, a.y, a.z).project(probe).x) - Math.abs(new THREE.Vector3(b.x, b.y, b.z).project(probe).x)); roofs.length = Math.min(1, roofs.length); }
  setRoofs(roofs);

  // the tower, piece by piece: children sorted by height (the barometer stays: it was there first)
  const pieces = T.root.children.filter((o) => o !== T.baro).map((o) => ({ o, y: (() => { const b = new THREE.Box3().setFromObject(o); return (b.min.y + b.max.y) / 2 - T.root.position.y; })() }));
  const secretOnDeck = T.cans[2];

  // props: one object per key, made the first time it is needed
  const made = new Map<string, { o: THREE.Object3D; set?: (v: number) => void }>();
  const light = (): [number, number, number] => [L.sunDir.x, L.sunDir.y, L.sunDir.z];
  const makeProp = (p: Prop) => {
    let e = made.get(p.key); if (e) return e;
    let o: THREE.Object3D, set: ((v: number) => void) | undefined;
    switch (p.kind) {
      case "can": o = can(); break;
      case "secret": o = can("SECRET"); break;
      case "spoon": o = spoon(light()); break;
      case "spyglass": o = spyglass(light()); break;
      case "hammer": o = hammer(); break;
      case "umbrella": { const u = umbrella(); o = u.g; set = u.set; break; }
      case "coins": o = coins(); break;
      case "chair": o = chair(); break;
      case "dresser": o = dresser(); break;
      case "dog": o = dog(); break;
      case "pen": o = RM.pen; break;
      case "stamp": o = RM.stamp; break;
    }
    if (o.parent !== RM.root && o !== RM.pen && o !== RM.stamp) scene.add(o);
    e = { o, set }; made.set(p.key, e); return e;
  };

  let actors: THREE.Object3D[] = [];
  const toV = (a: number[]) => new THREE.Vector3(a[0], a[1], a[2]);
  return (fIn: number) => {
    const f = filmF(fIn), v = view(fIn), indoor = inRoom(fIn);
    // ---- camera ----
    cam.position.set(v[0], v[1], v[2]); cam.fov = v[6]; cam.near = indoor ? 0.03 : 0.05; cam.far = 4000; cam.updateProjectionMatrix();
    cam.up.set(0, 1, 0); cam.lookAt(v[3], v[4], v[5]); if (v[7]) cam.rotateZ((v[7] * Math.PI) / 180); cam.updateMatrixWorld();
    // ---- weather and light ----
    const s = storm(fIn), fl = flash(fIn), wt = wet(fIn);
    L.aim(sunAz(fIn)); L.set({ storm: s, night: 0, wet: wt, flash: fl, clear: clear(fIn) });
    sky.dome.position.copy(cam.position); sky.U.uTime.value = f; sky.U.uStorm.value = s; sky.U.uFlash.value = fl;
    landU.uWet.value = wt;
    const fwd = new THREE.Vector3(v[3] - v[0], v[4] - v[1], v[5] - v[2]), dist = fwd.length(); fwd.normalize();
    const focus = cam.position.clone().addScaledVector(fwd, Math.min(dist, indoor ? 2 : 40));
    L.fit(focus, indoor ? 6 : Math.max(10, Math.min(80, cam.position.y - groundY(cam.position.x, cam.position.z) + Math.min(dist, 40) * 0.8)));
    // ---- the room ----
    RM.root.visible = indoor; RM.winU.uStorm.value = fIn >= 1669 ? 1 : 0; RM.winU.uT.value = f; RM.winU.uRain.value = fIn >= 1669 ? 1 : 0; RM.winU.uFlash.value = fl;
    RM.fan.rotation.y = f * 0.12;
    RM.contract.visible = fIn < 1669; RM.contract.position.set(0, 0.79 + 0.008, -1.45); RM.contract.rotation.set(0, 0.06, 0);
    RM.lawsuit.visible = fIn >= 1669; RM.lawsuit.position.set(0, 0.79 + 0.008, -1.45); RM.lawsuit.rotation.set(0, -0.05, 0);
    { const mk = RM.lawsuit.getObjectByName("mark"); if (mk) mk.visible = fIn >= 1712; }
    // ---- the tower: grows plank by plank, the barometer needle ----
    const grow = towerGrow(fIn), top = grow * 8.4 - 0.7;
    for (const p of pieces) p.o.visible = grow >= 0.999 || p.y < top;
    secretOnDeck.visible &&= !(f >= 1222 && f < 1281);
    const needle = f >= 1281 && f < 1372 ? 0.75 - 1.65 * on(f, 1342, 1360) : f >= 380 && f < 816 ? 0.8 : s > 0.5 ? -0.9 : 0.25;
    T.needle.rotation.z = -needle;
    // ---- water ----
    W.set(f, level(fIn), flood(fIn), over(fIn));
    RAIN.set(f, indoor ? 0 : rainAmt(fIn), cam, 0.25, 1);
    DROPS.set(f, 818, 1.6); DROPS.g.visible = f >= 806 && f < 900;
    { const b = bridgeDrift(fIn); B.g.position.copy(bridge0).add(new THREE.Vector3(b.dx, b.up, b.dz)); B.g.quaternion.copy(bridgeQ0).multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(0, b.yaw, b.roll))); }
    // the boat on the dry bed, then afloat
    { const bx = 8, bz = -62, bed = floorY(bz) + 0.05, lv = level(fIn); BOAT.position.set(bx, Math.max(bed, lv - 0.25), bz); BOAT.rotation.set(0.04 * Math.sin(f * 0.05) * (lv > bed ? 1 : 0), 0.7, lv > bed ? 0.03 * Math.sin(f * 0.07) : 0.12); }
    // the tumbleweed rolls past the council on the dry bed
    { const t = sat((f - 590) / 140); TUMBLE.visible = f >= 590 && f < 760; TUMBLE.position.set(COUNCIL[0] - 14 + 26 * t, groundY(COUNCIL[0] - 14 + 26 * t, COUNCIL[2] - 4) + 0.35 + 0.15 * Math.abs(Math.sin(f * 0.25)), COUNCIL[2] - 4 + 2 * t); TUMBLE.rotation.set(0, 0, -f * 0.12); }
    // lightning: a bolt far ahead of the lens on the flash frames
    { let show = false; for (const c of FLASHES) if (fIn - c >= 0 && fIn - c < 3) show = true; BOLT.visible = show && !indoor;
      if (show) { const p = cam.position.clone().addScaledVector(new THREE.Vector3(fwd.x, 0, fwd.z).normalize(), 320); p.y = 0; BOLT.position.copy(p).add(new THREE.Vector3(((fIn * 37) % 120) - 60, 30, 0)); } }
    // the cloud bank rolling in from the sea (K)
    CLOUDS.g.visible = fIn >= 1372 && fIn < 1556; CLOUDS.g.position.set(0, fIn >= 1477 ? 16 : 0, cloudZ(fIn)); // over the tower they ride high enough to clear the far hill
    // ---- acting ----
    for (const a of actors) { scene.remove(a); disposeCharacter(a.children[0] ?? a); disposeCharacter(a); } actors = [];
    for (const m of made.values()) m.o.visible = false;
    const C = cast(fIn), lightV = light(), shade = indoor ? 0.35 : 0.5 * (1 - 0.7 * s);
    for (const a of C.actors) {
      const camL: [number, number, number] = [(a.cam[0] - a.at[0]) / a.S, (a.cam[1] - a.at[1]) / a.S, (a.cam[2] - a.at[2]) / a.S];
      const eye = a.lie ? lyingLens(camL, [0, 0, 0], a.lie.tip, a.lie.slide) : camL;
      const ch = buildCharacter(a.pose, a.who.style, { cam: eye, light: indoor ? [0.3, 0.8, 0.5] : lightV, shadowStrength: shade, shadowLength: 1.2 });
      if (a.who.hat) ch.add(headwear(a.who.hat.kind, a.pose, eye, { color: a.who.hat.color, band: a.who.hat.band, up: a.hat?.up, tilt: a.hat?.tilt }));
      const outer = new THREE.Group(); outer.add(ch); outer.position.set(...a.at); outer.scale.setScalar(a.S);
      if (a.lie) layDown(ch, [0, 0, 0], a.lie.tip, a.lie.slide);
      scene.add(outer); actors.push(outer);
    }
    for (const p of C.props) { const e = makeProp(p), o = e.o; o.visible = true;
      const pos = new THREE.Vector3(...p.pos); if (o === RM.pen || o === RM.stamp) pos.sub(RM.root.position);
      o.position.copy(pos); o.quaternion.set(...p.quat); o.scale.setScalar(p.scale);
      if (e.set && p.open !== undefined) e.set(p.open);
      if (p.kind === "secret") { const lab = o.getObjectByName("label")!, k = p.peel ?? 0; lab.visible = k < 0.98; lab.position.set(0.45 * k, -0.12 * k * k, 0.12 * k); lab.rotation.set(0.5 * k, 0.9 * k, 1.1 * k); /* it flies off to the side */ }
    }
    RM.pen.visible = indoor; RM.stamp.visible = indoor;
    stream.visible = C.streams.length > 0;
    if (stream.visible) { const st = C.streams[0], a = toV(st.from), b = toV(st.to), len = Math.max(0.05, a.y - b.y); stream.position.copy(a);
      stream.children.forEach((c, i) => { if (c.name === "g") c.position.y = -len * ((((i * 0.6180339) % 1) + f * 0.09) % 1); else c.position.set(0, -len, 0); }); }
    // the vulture, the post, the nailed lawsuit
    VUL.g.visible = !!C.vulture; if (C.vulture) { VUL.g.position.set(...C.vulture.pos); VUL.g.rotation.y = C.vulture.yaw; VUL.set(C.vulture.open, C.vulture.flap, C.vulture.look); }
    POST.visible = !!C.post; if (C.post) { const p = C.post; const lying = Math.sin(p.tip); POST.position.set(p.pos[0], p.pos[1] - (1.6 - p.h) * (1 - lying) + 0.1 * lying, p.pos[2]); POST.rotation.set(0, 0, p.tip); }
    PAPER.visible = !!C.paper; if (C.paper) { PAPER.position.set(...C.paper.pos); PAPER.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), toV(C.paper.normal)); }
    for (const n of ((window as any).cfg?.hide ?? []) as string[]) scene.traverse((o) => { if (o.name === n) o.visible = false; }); // debugging: HIDE=name,name
    void DAM; void BRIDGE; void TOWER; void ROOM;
  };
}

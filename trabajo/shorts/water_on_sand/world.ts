// water_on_sand · THE WORLD: desert set + three lights + ink. Metres.
//   const W = mountWorld(scene, gl);  await W.load();   (inside delayRender: skies and textures)
//   every frame: …place the camera…;  const e = W.update(F, cam, { a: "dawn" });  W.siteLight(W.chars, e);
import * as THREE from "three";
import { staticFile } from "remotion";
import { inkOutline, INK } from "../../kit/ink";
import { texBase, texturesReady } from "../../kit/materials";
import { ropeTime, Ropes, ropeMat } from "../../kit/rope";
import { wallHeight, ROPE_R } from "./crew";
import { ropePoints, streamLand, ACTORS } from "./acting";
import { buildPlaceE, buildMud, buildDust } from "./place_e";
import { sledgeZ, sledgeSink, WET } from "./layout";
import { decal } from "./desert";
import { COL } from "./props";
import { applySiteLight } from "../../kit/character/paint";
import { mountLights, skyUrls, type Hour, type Lights } from "./lights";
import { buildDesert } from "./desert";
import { D_SCALE } from "./layout";
import { buildCutaway } from "./cutaway";

export type HourMix = { a: Hour; b?: Hour; k?: number; /** "D" = the cutaway of the sand (the desert is hidden) */ place?: "D" };
export type World = ReturnType<typeof mountWorld>;

export const mountWorld = (scene: THREE.Scene, gl: THREE.WebGLRenderer) => {
  texBase(staticFile("tex/"));
  gl.toneMapping = THREE.NeutralToneMapping; gl.toneMappingExposure = 1.0; gl.localClippingEnabled = true;
  const L: Lights = mountLights(scene, gl), S = buildDesert();
  // a thin world line only on the props, statue and sledge (the ground, dunes and cliff stay lineless)
  inkOutline(S.inked, { width: 0.02, min: 1.0, max: 2.5 });
  scene.add(S.root);
  const chars = new THREE.Group(); chars.scale.setScalar(D_SCALE); S.root.add(chars);
  // the four tow ropes: rebuilt every frame from crew.ts (the pullers' hands are the rope's points), with their own ink line
  const towMat = ropeMat(COL.rope, { sway: 0 }), tow = new THREE.Group(); S.root.add(tow);
  // the fresh wet strip ahead of the old one: it grows to wherever the stream lands (row 7, he walks forward pouring)
  const fresh = decal(WET.w * 0.9, 1, "#9c7868", 0.78, 7); (fresh.material as THREE.MeshStandardMaterial).roughness = 0.3; S.root.add(fresh);
  const setWet = (F: number) => { const z0 = WET.z1 - 0.5, z1 = streamLand(F)[2] + 0.18, l = z1 - z0; fresh.visible = l > 0.05;
    fresh.scale.y = Math.max(0.05, l); fresh.position.set(WET.x + 0.08, 0.042, (z0 + z1) / 2); };
  // place D: the cutaway of the sand, at the origin; shown only while the desert is hidden
  const cut = buildCutaway(); cut.root.visible = false; scene.add(cut.root);
  // block 4: the city gate (place E), the mud of row 16, the overseer's dust in row 19
  const E = buildPlaceE(), mud = buildMud(), dust = buildDust(); S.root.add(E.root, mud.root, dust.root); S.pennants.push(...E.pennants);
  const overseer = ACTORS.find((a) => a.id === "overseer")!, ovHips = (f: number) => overseer.pose(f).hips.map((v) => v * D_SCALE);
  const setRopes = (F: number) => {
    tow.children.slice().forEach((m) => { tow.remove(m); m.traverse((o) => { const me = o as THREE.Mesh; if (me.isMesh) me.geometry.dispose(); }); });
    const R = new Ropes(); for (let k = 0; k < 4; k++) if (k !== S.root.userData.skipRope) R.line(ropePoints(k, F).map((p) => new THREE.Vector3(...p)), ROPE_R);
    const m = R.mesh(towMat); m.castShadow = true; m.receiveShadow = true; tow.add(m); inkOutline(tow, { width: 0.02, min: 1.0, max: 2.5 });
  };
  return { L, S, chars,
    load: async () => { await L.load(skyUrls(staticFile)); await texturesReady(); },
    update: (F: number, cam: THREE.PerspectiveCamera, h: HourMix) => {
      const t = 3 + F / 30, e = L.blend(h.a, h.b ?? h.a, h.k ?? 0);
      const inD = h.place === "D"; S.root.visible = !inD; cut.root.visible = inD;
      if (inD) cut.update(F);
      else { const sk = sledgeSink(F); S.sledge.position.set(S.sledge.position.x, sk, sledgeZ(F)); S.sledge.rotation.x = -sk * 0.12; S.sledge.updateMatrixWorld(true); mud.update(F); dust.update(F, ovHips);
        setRopes(F); setWet(F); S.walls.forEach((w) => { w.scale.y = wallHeight(F); w.visible = w.scale.y > 0.005; }); }
      scene.userData.camera = cam; L.light.fit(cam, inD ? 4 : cam.position.y < 0.9 && cam.fov >= 95 ? 14 : 60, inD ? 2.5 : 16);   /* macro shots: a short shadow box, or the shadow edges turn into big pixels */ ropeTime.value = t;
      S.pennants.forEach((p) => p.flag.update(t + p.position.x, e.sun, e.sunCol, cam, 0.5));
      INK.color.set(e.ink);
      return e;
    },
    siteLight: (group: THREE.Object3D, e: { character: { color: string; ambient: string } }) => applySiteLight(group, { color: e.character.color, ambient: e.character.ambient, lamps: [] }),
  };
};

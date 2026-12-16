// Tirador sordo · THE WORLD: the town, its light and every thing people hold. `update(F)` puts each thing where the story needs it. Metres.
import * as THREE from "three";
import { staticFile } from "remotion";
import { INK } from "../../kit/ink";
import { applySiteLight } from "../../kit/character/paint";
import { ramp } from "../../kit/character/motion";
import { mountLights, skyUrls } from "./lights";
import { buildLichfield } from "./town";
import { texturesReady } from "./mats";
import * as T from "./things";
import * as A from "./acting";
import { CUT, D_SCALE, GUN, loopF } from "./layout";
import { mountBlock2 } from "./world2";
import { mountBlock3 } from "./world3";
import { mountBlock4 } from "./world4";
import { DROP, LAND } from "./acting3";
import { poles2 } from "./acting2";
/** the small levels of every texture, made here (some graphics cards leave black the ones they make themselves) */
const ownMips = (root: THREE.Object3D) => { const seen = new Set<THREE.Texture>(); root.traverse((o) => { const m = (o as THREE.Mesh).material; (Array.isArray(m) ? m : m ? [m] : []).forEach((q) => { const s = q as THREE.MeshStandardMaterial; [s.map, s.normalMap].forEach((t) => t && seen.add(t)); }); });
  seen.forEach((t) => { const c = t.image as HTMLCanvasElement; if (!(c instanceof HTMLCanvasElement) || t.mipmaps!.length || c.width < 256 || !t.generateMipmaps || Math.log2(c.width) % 1 || Math.log2(c.height) % 1) return;
    const l: HTMLCanvasElement[] = [c]; let a = c; while (a.width > 1 || a.height > 1) { const b = document.createElement("canvas"); b.width = Math.max(1, a.width >> 1); b.height = Math.max(1, a.height >> 1); const g = b.getContext("2d")!; g.imageSmoothingQuality = "high"; g.drawImage(a, 0, 0, b.width, b.height); l.push(b); a = b; }
    t.mipmaps = l as unknown as typeof t.mipmaps; t.generateMipmaps = false; t.needsUpdate = true; }); };
const Z = new THREE.Vector3(0, 0, 1);
export const mountWorld = (scene: THREE.Scene, gl: THREE.WebGLRenderer) => {
  gl.toneMapping = THREE.NeutralToneMapping; gl.toneMappingExposure = 1;
  const L = mountLights(scene, gl), town = buildLichfield(), root = town.root; scene.add(root);
  /* sunlight bounced by the street and the roofs: the faces that look at the cathedral are never dark */
  const fill = new THREE.DirectionalLight("#ffe2c4", 1.25); fill.position.set(12, 10, -30); scene.add(fill, fill.target);
  const gun = T.longGun(), piece = T.roofPiece(), ball = T.leadBall(), baton = T.baton(), lin = T.pole("linstock"), pike = T.pole("pike"), horns = [T.powderHorn(), T.powderHorn()]; root.add(gun, piece, ball, baton, lin, pike, ...horns);
  lin.position.set(...A.poleAt("gunner")); pike.position.set(...A.poleAt("pike")); lin.rotation.z = 0.05; pike.rotation.z = -0.04;
  { const a = A.gunAt(150), z = -33.92, u = (z - a.b[2]) / a.d.z, f = T.fork(a.b[1] + a.d.y * u - 24.475 - 0.015); f.position.set(a.b[0] + a.d.x * u, 24.475, z); root.add(f); }
  const two = mountBlock2(root, town, gun), three = mountBlock3(root, gun, two), four = mountBlock4(root, town.bird);
  const chars = new THREE.Group(); chars.scale.setScalar(D_SCALE); scene.add(chars);
  return { L, root, chars, two, load: async () => { await Promise.all([L.load(skyUrls(staticFile)), texturesReady()]); ownMips(root); },
    update: (F: number, cam: THREE.PerspectiveCamera) => { scene.userData.camera = cam; const e = L.blend("noon", "noon", 0); town.set(F / 30);
      const g = A.gunAt(F); gun.position.set(...g.b); gun.quaternion.setFromUnitVectors(Z, g.d);
      const b = A.bellAt(F); town.bell.rotation.x = b.a; town.clapper.rotation.x = b.c;
      const H = loopF(F), c = A.chunkAt(H), on = A.actorsAt(F), h = A.handW(on[0], "R"), m = A.muzzleAt(F);
      /* sheet in the fist, then the ball: in the fist, on the muzzle, inside the barrel (the lead narrows as it goes in) */
      piece.visible = c.on && c.ball < 0.95; piece.position.set(h[0] - 0.02 * (1 - c.fold), h[1] + 0.13 * (1 - c.fold), h[2] + 0.075); piece.rotation.set(0.5 * c.fold, 0.25 * Math.sin(H * 0.2), 0.2 + 0.9 * c.fold); piece.scale.set(1.15 * (1 - 0.68 * c.fold), 1.15 * (1 - 0.55 * c.fold), 1.15 * (1 + 1.4 * c.fold));
      ball.visible = c.on && c.ball > 0.02; { const k = c.onGun, inn = Math.max(0, Math.min(1, (0.055 - c.up) / 0.12)), w = 0.072 * c.ball * (1 - 0.56 * inn), q = 0.072 * c.ball * (1 + 0.25 * inn); ball.position.set(h[0] + 0.0, h[1] + 0.03, h[2] + 0.085).multiplyScalar(1 - k).add(new THREE.Vector3(m[0] + g.d.x * c.up, m[1] + g.d.y * c.up, m[2] + g.d.z * c.up).multiplyScalar(k)); ball.quaternion.setFromUnitVectors(Z, g.d); ball.scale.set(w, w, q); }
      { const p = A.handW(on[2], "L"); baton.position.set(p[0], p[1], p[2] + 0.04); baton.quaternion.setFromUnitVectors(Z, A.batonDir(F)); baton.visible = F < CUT.street || F >= LAND + 5; if (F >= LAND + 5) { const up = new THREE.Vector3(-0.22, 1, -0.15).normalize(); baton.quaternion.setFromUnitVectors(Z, up); if (F >= DROP) { const h0 = A.handW(A.actorsAt(DROP)[2], "L"), u = Math.min(1, (F - DROP) / 11); baton.position.set(h0[0] - 0.12 * u, h0[1] + (0.08 - h0[1]) * u * u + 0.25 * u * (1 - u), h0[2] - 0.35 * u); baton.quaternion.setFromUnitVectors(Z, up.lerp(new THREE.Vector3(-0.96, 0.02, -0.28), u).normalize()); } } }
      if (F >= CUT.fire) { const p = poles2(F), Y = new THREE.Vector3(0, 1, 0); for (const [o, q] of [[lin, p.gunner], [pike, p.pike]] as const) { o.position.set(...q.o); o.quaternion.setFromUnitVectors(Y, q.d); } } else { lin.position.set(...A.poleAt("gunner")); pike.position.set(...A.poleAt("pike")); lin.rotation.set(0, 0, 0.05); pike.rotation.set(0, 0, -0.04); }
      two.update(F); three.update(F, cam); four.update(F); town.birds.forEach((o) => (o.visible = F < 1440 || F > 1548));
      const hn = A.hornsAt(H); horns.forEach((o, i) => { o.visible = H < CUT.roof; const p = A.handW(on[1], i ? "L" : "R"), b0 = A.beltAt(H, i ? -1 : 1), s = 0.62 + 0.38 * hn, sg = i ? -1 : 1; o.position.set(b0[0] + (p[0] - b0[0]) * hn, b0[1] + (p[1] - b0[1]) * hn, b0[2] + (p[2] + 0.05 - b0[2]) * hn); o.scale.set(sg * s, s, s); o.rotation.z = sg * 2.2 * (1 - hn); });
      L.light.fit(cam, 75, 40); INK.color.set("#2a1620"); return e; },
    siteLight: (g: THREE.Object3D, e: { character: { color: string; ambient: string } }) => applySiteLight(g, { color: e.character.color, ambient: e.character.ambient }) }; };
export { GUN };

// La piel azotada · THE WORLD: the court, its light and every thing people touch. `stage(F)` puts each thing where the story needs it. Metres.
import * as THREE from "three";
import { staticFile } from "remotion";
import { INK } from "../../kit/ink";
import { applySiteLight } from "../../kit/character/paint";
import { mountLights, skyUrls } from "./lights";
import { buildCourt, buildRoad, buildWool, saltLayer } from "./set";
import * as T from "./things";
import { CUT, END, SKIN, X, type P3 } from "./layout";
import { placeAt } from "./shots";
import { mix, ramp } from "../../kit/character/motion";
import * as P from "./play";
/** the small levels of every painted texture, made here (rule 16: some graphics cards leave black the ones they make themselves) */
const ownMips = (root: THREE.Object3D) => { const seen = new Set<THREE.Texture>(); root.traverse((o) => { const m = (o as THREE.Mesh).material; (Array.isArray(m) ? m : m ? [m] : []).forEach((q) => { const s = q as THREE.MeshStandardMaterial; [s.map, s.bumpMap].forEach((t) => t && seen.add(t)); }); });
  seen.forEach((t) => { const c = t.image as HTMLCanvasElement; if (!(c instanceof HTMLCanvasElement) || t.mipmaps!.length || c.width < 256 || !t.generateMipmaps || Math.log2(c.width) % 1 || Math.log2(c.height) % 1) return;
    const l: HTMLCanvasElement[] = [c]; let a = c; while (a.width > 1 || a.height > 1) { const b = document.createElement("canvas"); b.width = Math.max(1, a.width >> 1); b.height = Math.max(1, a.height >> 1); const g = b.getContext("2d")!; g.imageSmoothingQuality = "high"; g.drawImage(a, 0, 0, b.width, b.height); l.push(b); a = b; }
    t.mipmaps = l as unknown as typeof t.mipmaps; t.generateMipmaps = false; t.needsUpdate = true; }); };
const PI = Math.PI, H = (n: number) => { const s = Math.sin(n * 127.1 + 11.7) * 43758.5453; return s - Math.floor(s); };
const hump = (F: number, f: number, d: number, a = 1) => (F <= f || F >= f + d ? 0 : a * Math.sin((PI * (F - f)) / d));
export const mountWorld = (scene: THREE.Scene, gl: THREE.WebGLRenderer) => {
  gl.toneMapping = THREE.NeutralToneMapping; gl.toneMappingExposure = 1;
  const L = mountLights(scene, gl), root = new THREE.Group(); scene.add(root);
  const court = buildCourt(), road = buildRoad(), wool = buildWool(), layer = saltLayer(); root.add(court.root, road, wool, layer); road.position.x = X.road; wool.position.x = X.wool;
  const put = <G extends THREE.Object3D>(g: G): G => { root.add(g); return g; };
  const skin = put(T.sheepskin()), staff = put(T.staff()), pole = put(T.staff(2.1, 1.1)), sack = put(T.saltSack()), bundle = put(T.woodBundle()), ass = T.donkey(), pen = put(T.brush()), paper = put(T.scroll()); put(ass.g);
  const grains = T.pool(1200, T.salt), big = T.pool(16, T.grain), puffs = T.pool(64, T.puff), drops = T.pool(8, T.drop), chips = T.pool(14, T.splinter), crystals = T.pool(26, T.grain); root.add(grains.g, big.g, puffs.g, drops.g, chips.g, crystals.g);
  const whack = put(T.staff(1.6, 0.16)), huge = put(T.staff(3.7, 1.85)); huge.scale.set(1.9, 1, 1.9);
  const chars = new THREE.Group(); chars.scale.setScalar(0.5); scene.add(chars);
  const aim = (g: THREE.Object3D, p: ArrayLike<number>, d: P3, cam: THREE.Vector3) => { const y = new THREE.Vector3(...d).normalize(), z = cam.clone().sub(new THREE.Vector3(p[0], p[1], p[2])); z.addScaledVector(y, -z.dot(y)).normalize(); g.position.set(p[0], p[1], p[2]); g.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(new THREE.Vector3().crossVectors(y, z), y, z)); };
  const stage = (F0: number, cam: THREE.PerspectiveCamera) => {
    const F = F0 >= END && F0 < 9000 ? 0 : F0, t = F / 30, p = placeAt(F), C = p === "court"; [grains, big, puffs, drops, chips, crystals].forEach((q) => q.reset());
    court.root.visible = C; road.visible = p === "road"; wool.visible = p === "wool"; court.set(t);
    const sk = P.SKINS(F); skin.visible = C || p === "road"; skin.position.set(...sk.p); skin.rotation.set(sk.rx, 0.03, sk.rz); skin.scale.set(sk.s * sk.sx, sk.s, sk.s);
    const s = P.STAFF(F); const carried = s.long && F < CUT.hits; staff.visible = C && !s.long; pole.visible = C && s.long && !carried; huge.visible = C && carried; aim(carried ? huge : s.long ? pole : staff, s.p, s.d, cam.position);
    const sa = P.SACK(F), bu = P.BUNDLE(F); sack.visible = C || p === "road"; sack.position.set(...sa.p); sack.rotation.set(0, sa.ry, p === "road" ? 0.45 : 0); sack.scale.setScalar(sa.s); bundle.visible = C; bundle.position.set(...bu.p); bundle.rotation.y = bu.ry; bundle.scale.setScalar(bu.s);
    if (p === "road") { skin.position.set(sa.p[0] + 0.02, sa.p[1] + 0.2, sa.p[2] - 0.34); skin.rotation.set(1.5, 0, 0.35); skin.scale.setScalar(1.12); }
    const sy = P.SALT_Y(F); layer.visible = C && sy > -0.05; layer.position.y = sy - 0.03;
    const G = (x: number, y: number, z: number, s2: number, i: number, q = grains) => q.put([x, y, z], s2, [i * 1.7 + F * 0.13, i * 0.9 + F * 0.09, i]);
    /* the blows: a ring of puffs */
    if (C) for (const f of P.HITS) { const g = F - f; if (g >= 0 && g < 9) for (let i = 0; i < 14; i++) { const a = (i / 14) * 6.28; puffs.put([SKIN.x + Math.cos(a) * (0.36 + 0.025 * g), 0.93 + Math.sin(a) * 0.04 + 0.008 * g, SKIN.z + 0.12 + Math.sin(a) * 0.14], (0.016 + 0.01 * H(i + f)) * (1 - g / 9) + 0.003); } }
    /* sweat of the judge */
    if (F >= 700 && F < CUT.reach) for (let i = 0; i < 4; i++) { const g = (F - 700 - i * 7) % 28; if (g >= 0 && g < 14) drops.put([(i % 2 ? 0.34 : -0.32) + (i % 2 ? 1 : -1) * 0.006 * g, 1.82 - 0.012 * g - 0.0012 * g * g, -0.45], [0.028, 0.045, 0.028]); }
    /* the first grain, the second, then the jets */
    if (F >= 887 && F < CUT.road) { const fall = (f0: number, x: number, z: number) => { if (F < f0) return; const g = F - f0, y = g < 9 ? 1.12 + 0.028 * g - 0.0045 * g * g : Math.max(0.835, 1.0 - 0.02 * (g - 9)); G(x, y, z, 0.062, x * 40, big); };
      fall(887, 0.07, 0.04); fall(925, -0.13, 0.06);
      if (F >= 948) for (let i = 0; i < 560; i++) { const f = 946 + i * 0.13, g = F - f; if (g < 0) continue; const a = (i * 2.39996) % 6.28, v = 0.008 + 0.014 * H(i), vy = 0.035 + 0.06 * H(i + 7), x = SKIN.x + Math.cos(a) * (0.1 + v * g), z = SKIN.z + 0.06 + Math.sin(a) * v * g * 0.55, y = 0.98 + vy * g - 0.0032 * g * g; if (y > 0.86) G(x, y, z, 0.032 + 0.03 * H(i + 3), i); else if (Math.abs(x) < 0.45 && Math.abs(z - SKIN.z) < 0.27) G(x, 0.845 + 0.03 * H(i + 9), z, 0.045, i); }
      for (let i = 0; i < 90; i++) { const x = (H(i + 40) - 0.5) * 0.86, z = SKIN.z + (H(i + 41) - 0.5) * 0.5, k = ramp(F, 965 + 30 * H(i), 1040); if (k > 0) G(x, 0.84 + 0.1 * (1 - Math.abs(x) * 2) * k * H(i + 42), z, 0.055 * k, i); } }
    /* salt snow */
    if (C && F >= CUT.snow - 6 && F < CUT.road) for (let i = 0; i < 620; i++) { const v = 0.03 + 0.02 * H(i), y = 4.2 - ((v * (F - 900) + 4.2 * H(i + 400)) % 4.2), z = 1.4 - 5.5 * H(i + 31), x = (H(i + 9) - 0.5) * 6 + 0.1 * Math.sin(F * 0.07 + i); if (y < sy || Math.hypot(x - cam.position.x, y - cam.position.y, z - cam.position.z) < 0.7) continue; G(x, y, z, 0.022 + 0.022 * H(i + 3), i); }
    /* the donkey */
    const dk = F >= 1084 && F < CUT.road; ass.g.visible = dk; if (dk) { const w = ramp(F, 1086, 1114), lick = ramp(F, 1115, 1125); ass.g.position.set(mix(2.6, 0.95, w), 0.04 * Math.abs(Math.sin(F * 0.5)) * (w < 1 ? 1 : 0), 0.02); ass.legs.forEach((l, i) => { l.rotation.z = w < 1 ? 0.4 * Math.sin(F * 0.55 + (i % 3 ? PI : 0)) : 0; }); ass.head.rotation.z = lick * (1.25 + 0.12 * Math.sin((F - 1125) * 0.8)); ass.g.position.y -= 0.06 * lick; ass.tongue.visible = F >= 1121; ass.tongue.scale.y = 1 + 0.5 * Math.max(0, Math.sin((F - 1140) * 0.8)); ass.tail.rotation.z = 0.5 * Math.sin(F * 0.4); }
    /* the scribe's brush flies with the laugh; his scroll at the end */
    pen.visible = F >= CUT.ask && F < CUT.mat; if (pen.visible) { const g = Math.max(0, F - 410); pen.position.set(-0.48 - 0.008 * g, 1.1 + 0.05 * g - 0.0014 * g * g, -0.2); pen.rotation.set(0, 0, g ? g * 0.4 : -0.5); }
    paper.visible = F >= 1712 && F < END; if (paper.visible) { const g = F - 1712; paper.position.set(-0.98 - 0.004 * g, 1.82 + 0.006 * g + 0.009 * Math.max(0, g - 14) ** 2, -1.25); paper.rotation.set(0, 0, -g * 0.25); }
    /* sack leaks a crumb on the way (planted early) */
    if (C && F >= 218 && F < 262) { const g = F - 218; G(sa.p[0] + 0.14, sa.p[1] + 0.1 - 0.0016 * g * g, sa.p[2] + 0.2, 0.028, 3, big); }
    /* inside the wool: crystals sink between the curls; wood only leaves splinters; a blow shakes the salt out */
    whack.visible = p === "wool" && F >= 1446 && F < 1500; if (p === "wool") { const W = X.wool, jolt = hump(F, 1458, 16, 1);
      for (let i = 0; i < 22; i++) { const f = 1306 + i * 1.4, g = F - f, x = W - 0.85 + 1.1 * H(i + 3), z = -0.15 + 0.5 * H(i + 8), rest = 0.48 + 0.05 * H(i), y = Math.max(rest, 1.5 - 0.004 * g * g - 0.01 * g), out = Math.max(0, F - 1458 - (i % 5) * 2); if (g < 0) continue; const a = H(i + 12) * 2 - 1; crystals.put([x + a * 0.022 * out, y + (out ? 0.06 * out - 0.0032 * out * out : 0) - 0.05 * ramp(F, 1322 + i, 1345 + i) * (out ? 0 : 1), z + 0.006 * out], 0.085 + 0.04 * H(i + 1), [i + (g < 14 ? g * 0.3 : 4) + out * 0.2, i * 2 + out * 0.3, i]); }
      for (let i = 0; i < 10; i++) { const g = F - (1376 + i * 2.2); if (g < 0) continue; const x = W + 0.35 + 0.55 * H(i + 30), out = Math.max(0, F - 1458); chips.put([x + 0.004 * out, Math.max(0.55, 1.6 - 0.006 * g * g) + 0.1 * jolt, 0.15 + 0.3 * H(i + 2)], 1.1, [0.2, i, g < 12 ? g * 0.35 + i : 1.3 + 0.5 * H(i)]); }
      for (let i = 0; i < 30; i++) { const g = F - 1459 - (i % 8); if (g >= 0 && g < 40) puffs.put([W - 0.6 + 1.2 * H(i + 60) + (H(i + 61) - 0.5) * 0.02 * g, 0.55 + 0.02 * g * (0.5 + H(i + 62)), 0.3 + 0.3 * H(i)], (0.035 + 0.05 * H(i + 5)) * Math.sin((PI * g) / 40)); }
      if (whack.visible) { const k = F < 1458 ? ramp(F, 1446, 1458) : 1 - ramp(F, 1464, 1496), hx = W + 0.85, hy = 1.55; aim(whack, [hx, hy, 0.35], [-0.55 - 0.1 * k, mix(0.6, -0.85, k), 0], cam.position); } } };
  return { L, root, chars, load: async () => { await L.load(skyUrls(staticFile)); ownMips(root); },
    update: (F: number, cam: THREE.PerspectiveCamera) => { scene.userData.camera = cam; const e = L.blend("noon", "noon", 0); stage(F, cam); L.light.fit(cam, 20, 9); INK.color.set("#2a1620"); return e; },
    siteLight: (g: THREE.Object3D, e: { character: { color: string; ambient: string } }) => applySiteLight(g, { color: e.character.color, ambient: e.character.ambient }) }; };

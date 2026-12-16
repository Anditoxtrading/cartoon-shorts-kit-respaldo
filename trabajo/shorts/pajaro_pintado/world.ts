// pajaro_pintado · THE WORLD: street, parlour, lights, ink, birds and weather. `stage(F)` puts every thing where row F needs it. Metres.
// Comments inside code lines are /* */ only.
import * as THREE from "three";
import { staticFile } from "remotion";
import { inkOutline, INK } from "../../kit/ink";
import { texBase, texturesReady } from "../../kit/materials";
import { ropeTime } from "../../kit/rope";
import { applySiteLight } from "../../kit/character/paint";
import { clamp, ramp } from "../../kit/character/motion";
import { mountLights, skyUrls } from "./lights";
import { buildStreet } from "./street";
import { buildParlour } from "./parlour";
import { birdRig, type BirdRig, type BirdState } from "./bird";
import { turkeyRig } from "./turkey";
import { makeRain, makeStorm, makeRivers } from "./fx";
import { D_SCALE, STALL_B, CAGE, CAGE_B, TABLE, PARLOUR } from "./layout";
import { hourAt, rainAt, cloudsAt, flashAt } from "./shots";
import { birdsAt, inShop } from "./extras";
import { mt, signBoard } from "./props";

/** the fine brush in the hero's hand: from the hand ball to the tip on the feathers */
export const brushObject = (hand: THREE.Vector3, tip: THREE.Vector3, color = "#ffd21c", clean = false) => { const g = new THREE.Group(), q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), tip.clone().sub(hand).normalize()), L = hand.distanceTo(tip);
  const add = (r0: number, r1: number, a: number, b: number, c: string) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(r1, r0, b - a, 12), mt(c, 0.3)); m.position.copy(hand).addScaledVector(new THREE.Vector3(0, 1, 0).applyQuaternion(q), (a + b) / 2); m.quaternion.copy(q); m.castShadow = true; g.add(m); };
  add(0.008, 0.013, -0.045, L - 0.13, "#b5482e"); add(0.018, 0.022, L - 0.13, L - 0.092, "#e8edf4"); add(0.032, 0.008, L - 0.094, L, clean ? "#f3dcae" : color); inkOutline(g, { width: 0.005, min: 1.4, max: 4 }); return g; };

/** the small levels of every painted texture, made here: this graphics card sometimes leaves the ones it makes itself black (the parlour floor, f616-860) */
const ownMips = (root: THREE.Object3D, gl: THREE.WebGLRenderer) => { const seen = new Set<THREE.Texture>(); root.traverse((o) => { const m = (o as THREE.Mesh).material; (Array.isArray(m) ? m : m ? [m] : []).forEach((q) => { const s = q as THREE.MeshStandardMaterial; [s.map, s.bumpMap].forEach((t) => t && seen.add(t)); }); });
  seen.forEach((t) => { const c = t.image as HTMLCanvasElement; if (!(c instanceof HTMLCanvasElement) || t.mipmaps!.length || c.width < 256 || !t.generateMipmaps || Math.log2(c.width) % 1 || Math.log2(c.height) % 1) return;
    const l: HTMLCanvasElement[] = [c]; let a = c; while (a.width > 1 || a.height > 1) { const b = document.createElement("canvas"); b.width = Math.max(1, a.width >> 1); b.height = Math.max(1, a.height >> 1); const g = b.getContext("2d")!; g.imageSmoothingQuality = "high"; g.drawImage(a, 0, 0, b.width, b.height); l.push(b); a = b; }
    t.mipmaps = l as unknown as THREE.Texture["mipmaps"]; t.generateMipmaps = false; t.dispose(); t.needsUpdate = true; gl.initTexture(t); }); };

const CROWD_N = 15;
export const mountWorld = (scene: THREE.Scene, gl: THREE.WebGLRenderer) => {
  texBase(staticFile("tex/")); gl.toneMapping = THREE.NeutralToneMapping; gl.toneMappingExposure = 1.0;
  const L = mountLights(scene, gl), S = buildStreet(), C = buildParlour();
  inkOutline(S.stall, { width: 0.008, min: 1.3, max: 3.2 }); inkOutline(S.near, { width: 0.014, min: 1.0, max: 2.4 }); inkOutline(S.still, { width: 0.012, min: 1.0, max: 2.2 }); inkOutline(S.far, { width: 0.014, min: 0.7, max: 1.4 });
  const all = new THREE.Group(); scene.add(all); all.add(S.root, C.root); C.root.position.set(PARLOUR.x, 0, 0);
  /* the price of the star bird, under the shop window */
  const tag = signBoard("\u00a350", { w: 0.56, h: 0.32, bg: "#fff1dc", fg: "#b8282a" }); tag.position.set(2.48, 0.98, -5.82); tag.rotation.y = -Math.PI / 2; inkOutline(tag, { width: 0.008, min: 1.2, max: 3 }); S.shopD.add(tag);
  /* every bird of the film, built once */
  const B: Record<string, BirdRig> = {}, mk = (id: string, r: BirdRig) => { B[id] = r; r.g.visible = false; all.add(r.g); return r; };
  mk("hero", birdRig({ seed: 5 })); mk("pigeon", birdRig({ base: "#8f9bb8", dark: "#5b6684", breast: "#b9c2d6", beak: "#e9b7a4", seed: 61 }));
  const red = new THREE.MeshStandardMaterial({ color: "#d9322b", roughness: 0.5 }), deco = (r: BirdRig, parts: [number, number, number, number, number, THREE.Material][]) => { const g = new THREE.Group(); parts.forEach(([x, y, z, rr, sy, m]) => { const q = new THREE.Mesh(new THREE.SphereGeometry(rr, 14, 10), m); q.position.set(x, y, z); q.scale.set(0.6, sy, 1); q.castShadow = true; g.add(q); }); inkOutline(g, { width: 0.012, min: 1.6, max: 5 }); r.g.add(g); };
  deco(mk("hen", birdRig({ base: "#d08a4a", dark: "#a05c30", breast: "#f2dcc0", beak: "#f0b040", seed: 62 })), [[0, 1.02, 0.12, 0.075, 1.2, red], [0, 1.04, 0.0, 0.085, 1.3, red], [0, 1.0, -0.12, 0.07, 1.2, red], [0, 0.63, 0.36, 0.05, 1.5, red]]);
  const M = (c: string) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.5, emissive: new THREE.Color(c), emissiveIntensity: 0.15 });
  deco(mk("star", birdRig({ base: "#e5432f", dark: "#2f6fd0", breast: "#ffd21c", beak: "#f7b23a", seed: 63 })), [[-0.09, 1.06, 0, 0.06, 2.4, M("#2eb26a")], [0, 1.12, 0, 0.065, 2.8, M("#ffd21c")], [0.09, 1.06, 0, 0.06, 2.4, M("#e062b0")]]);
  for (let i = 0; i < 4; i++) mk(`row${i}`, birdRig({ seed: 70 + i, px: 512 }));
  for (let i = 0; i < CROWD_N; i++) mk(`crowd${i}`, birdRig({ base: "#a07a56", dark: "#68492f", breast: "#e0cba9", seed: 80 + i, px: 256 }));
  const T = turkeyRig(); T.g.visible = false; all.add(T.g);
  const rain = makeRain(), storm = makeStorm(), rivers = makeRivers(); scene.add(rain.root, storm.root); S.root.add(rivers.root);
  const chars = new THREE.Group(); chars.scale.setScalar(D_SCALE); scene.add(chars);
  const show = (id: string, s?: BirdState) => { const r = B[id]; r.g.visible = !!s; if (s) r.set(s); };
  const stage = (F: number) => { /* who owns the table in this row */
    const par = F >= 607 && F < 860, b = F >= 425 && F < 607, jump = F >= 1327 && F < 1448, seed = F >= 1223 && F < 1327, turkey = F >= 954 && F < 1108;
    C.root.visible = par; S.root.visible = !par; S.shopD.visible = inShop(F);
    S.stall.position.z = b ? STALL_B : 0; S.foreG.visible = !b; S.perchG.visible = !b && !jump && !turkey; S.pots.visible = !jump && !turkey && !seed && !b;
    S.cageG.visible = !(F >= 860 && F < 1108) && !jump && !seed && !(F >= 1448 && F < 1654); S.price.visible = !b; S.cageG.position.set(b ? CAGE_B[0] : CAGE.x, TABLE.top, b ? CAGE_B[1] : CAGE.z);
    S.pigeons.visible = F < 425 || (F >= 1654) || F >= 1223 && F < 1448; S.pigeons.position.set(0, 0, 0); if (F >= 100 && F < 191) { const k = clamp((F - 102) / 22); S.pigeons.position.set(-0.6 * k, 4.2 * k * k, -1.5 * k); }
    const B0 = birdsAt(F); show("hero", B0.hero); show("pigeon", B0.pigeon); show("hen", B0.hen); show("star", B0.star); for (let i = 0; i < 4; i++) show(`row${i}`, B0.row?.[i]); T.g.visible = !!B0.turkey; if (B0.turkey) T.set(B0.turkey);
    if (par) { const u = clamp((F - 607) / 97), days = u * 2, ph = days % 1, d = F >= 704 ? 1 : clamp(0.5 - 0.5 * Math.cos(ph * Math.PI * 2 + Math.PI * 0.9)) ** 0.6, sn = F >= 750 ? 0.05 * Math.sin((F - 750) * 0.9) * Math.exp(-(F - 750) / 26) : 0; C.set({ day: d, sweep: ((ph + 0.45) % 1) * 2 - 1, hours: F >= 704 ? 0.35 : days * 2 + 0.1, wax: 0.26 - 0.19 * u, shake: sn, near: F >= 711 && F < 753 }); const dim = 0.42 + 0.58 * d; L.light.sun.intensity *= dim; L.light.sky.intensity *= 0.62 + 0.38 * d; } };
  return { L, S, all, chars, load: async () => { await L.load(skyUrls(staticFile)); await texturesReady(); ownMips(S.root, gl); ownMips(C.root, gl); },
    crowdBird: (i: number, s?: BirdState) => show(`crowd${i}`, s), crowdN: CROWD_N,
    update: (F: number, cam: THREE.PerspectiveCamera) => { const t = 3 + F / 30, h = hourAt(F), e = L.blend(h.a, h.b, h.k); scene.userData.camera = cam; stage(F); const wide = (F >= 985 && F < 1048) || (F >= 1480 && F < 1654); L.light.fit(cam, F >= 607 && F < 860 ? 6 : wide ? 22 : 13, 8); ropeTime.value = t;
      const gust = F >= 985 && F < 1010 ? Math.sin(Math.PI * clamp((F - 985) / 25)) : 0; if (S.root.visible) S.flags.forEach((f) => f.update(t * 1 + f.position.x + gust * 0.6, e.sun, e.sunCol, cam, 0.4 + 0.9 * gust)); INK.color.set(e.ink);
      rain.set(F, rainAt(F), cam.position); storm.set(cloudsAt(F), flashAt(F) > 0, F); rivers.set(F, F >= 1654 ? 1 : ramp(F, 1512, 1562), F >= 1654 ? 1 - clamp((F - 1704) / 28) : F >= 1448 ? 1 : 0); return e; },
    siteLight: (g: THREE.Object3D, e: { character: { color: string; ambient: string } }) => applySiteLight(g, { color: e.character.color, ambient: e.character.ambient, lamps: [] }) }; };

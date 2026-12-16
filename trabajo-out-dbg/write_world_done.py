import os
D = "shorts/pajaro_pintado/"
open(D + "world.ts", "w", encoding="utf-8").write('''// pajaro_pintado · THE WORLD: street, parlour, lights, ink, birds and weather. `stage(F)` puts every thing where row F needs it. Metres.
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

const CROWD_N = 15;
export const mountWorld = (scene: THREE.Scene, gl: THREE.WebGLRenderer) => {
  texBase(staticFile("tex/")); gl.toneMapping = THREE.NeutralToneMapping; gl.toneMappingExposure = 1.0;
  const L = mountLights(scene, gl), S = buildStreet(), C = buildParlour();
  inkOutline(S.stall, { width: 0.008, min: 1.3, max: 3.2 }); inkOutline(S.near, { width: 0.014, min: 1.0, max: 2.4 }); inkOutline(S.still, { width: 0.012, min: 1.0, max: 2.2 }); inkOutline(S.far, { width: 0.014, min: 0.7, max: 1.4 });
  const all = new THREE.Group(); scene.add(all); all.add(S.root, C.root); C.root.position.set(PARLOUR.x, 0, 0);
  /* the price of the star bird, under the shop window */
  const tag = signBoard("\\u00a350", { w: 0.62, h: 0.34, bg: "#fff1dc", fg: "#b8282a" }); tag.position.set(2.5, 0.5, -6.42); tag.rotation.y = -Math.PI / 2; inkOutline(tag, { width: 0.008, min: 1.2, max: 3 }); S.shopD.add(tag);
  /* every bird of the film, built once */
  const B: Record<string, BirdRig> = {}, mk = (id: string, r: BirdRig) => { B[id] = r; r.g.visible = false; all.add(r.g); return r; };
  mk("hero", birdRig({ seed: 5 })); mk("pigeon", birdRig({ base: "#8f9bb8", dark: "#5b6684", breast: "#b9c2d6", beak: "#e9b7a4", seed: 61 }));
  const red = new THREE.MeshStandardMaterial({ color: "#d9322b", roughness: 0.5 }), deco = (r: BirdRig, parts: [number, number, number, number, number, THREE.Material][]) => { const g = new THREE.Group(); parts.forEach(([x, y, z, rr, sy, m]) => { const q = new THREE.Mesh(new THREE.SphereGeometry(rr, 14, 10), m); q.position.set(x, y, z); q.scale.set(0.6, sy, 1); q.castShadow = true; g.add(q); }); inkOutline(g, { width: 0.012, min: 1.6, max: 5 }); r.g.add(g); };
  deco(mk("hen", birdRig({ base: "#d08a4a", dark: "#a05c30", breast: "#f2dcc0", beak: "#f0b040", seed: 62 })), [[0, 1.02, 0.12, 0.075, 1.2, red], [0, 1.04, 0.0, 0.085, 1.3, red], [0, 1.0, -0.12, 0.07, 1.2, red], [0, 0.63, 0.36, 0.05, 1.5, red]]);
  const M = (c: string) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.5, emissive: new THREE.Color(c), emissiveIntensity: 0.15 });
  deco(mk("star", birdRig({ base: "#e5432f", dark: "#2f6fd0", breast: "#ffd21c", beak: "#f7b23a", seed: 63 })), [[-0.09, 1.06, 0, 0.06, 2.4, M("#2eb26a")], [0, 1.12, 0, 0.065, 2.8, M("#ffd21c")], [0.09, 1.06, 0, 0.06, 2.4, M("#e062b0")]]);
  for (let i = 0; i < 4; i++) mk(`row${i}`, birdRig({ seed: 70 + i, px: 512 }));
  for (let i = 0; i < CROWD_N; i++) mk(`crowd${i}`, birdRig({ seed: 80 + i, px: 256 }));
  const T = turkeyRig(); T.g.visible = false; all.add(T.g);
  const rain = makeRain(), storm = makeStorm(), rivers = makeRivers(); scene.add(rain.root, storm.root); S.root.add(rivers.root);
  const chars = new THREE.Group(); chars.scale.setScalar(D_SCALE); scene.add(chars);
  const show = (id: string, s?: BirdState) => { const r = B[id]; r.g.visible = !!s; if (s) r.set(s); };
  const stage = (F: number) => { /* who owns the table in this row */
    const par = F >= 607 && F < 860, b = F >= 425 && F < 607, jump = F >= 1327 && F < 1448, seed = F >= 1223 && F < 1327, turkey = F >= 954 && F < 1108;
    C.root.visible = par; S.root.visible = !par; S.shopD.visible = inShop(F);
    S.stall.position.z = b ? STALL_B : 0; S.foreG.visible = !b; S.perchG.visible = !b && !jump && !turkey; S.pots.visible = !jump && !turkey && !seed && !b;
    S.cageG.visible = !(F >= 860 && F < 1108) && !jump && !seed; S.price.visible = !b; S.cageG.position.set(b ? CAGE_B[0] : CAGE.x, TABLE.top, b ? CAGE_B[1] : CAGE.z);
    S.pigeons.visible = F < 425 || (F >= 1654) || F >= 1223 && F < 1448; S.pigeons.position.set(0, 0, 0); if (F >= 100 && F < 191) { const k = clamp((F - 102) / 22); S.pigeons.position.set(-0.6 * k, 4.2 * k * k, -1.5 * k); }
    const B0 = birdsAt(F); show("hero", B0.hero); show("pigeon", B0.pigeon); show("hen", B0.hen); show("star", B0.star); for (let i = 0; i < 4; i++) show(`row${i}`, B0.row?.[i]); T.g.visible = !!B0.turkey; if (B0.turkey) T.set(B0.turkey);
    if (par) { const u = clamp((F - 607) / 97), days = u * 2, ph = days % 1, d = F >= 704 ? 1 : clamp(0.5 - 0.5 * Math.cos(ph * Math.PI * 2 + Math.PI * 0.9)) ** 0.6, sn = F >= 750 ? 0.05 * Math.sin((F - 750) * 0.9) * Math.exp(-(F - 750) / 26) : 0; C.set({ day: d, sweep: F >= 704 ? 0.1 : ph * 2 - 1, hours: F >= 704 ? 0.35 : days * 2 + 0.1, wax: 0.26 - 0.19 * u, shake: sn }); const dim = 0.42 + 0.58 * d; L.light.sun.intensity *= dim; L.light.sky.intensity *= 0.62 + 0.38 * d; } };
  return { L, S, all, chars, load: async () => { await L.load(skyUrls(staticFile)); await texturesReady(); },
    crowdBird: (i: number, s?: BirdState) => show(`crowd${i}`, s), crowdN: CROWD_N,
    update: (F: number, cam: THREE.PerspectiveCamera) => { const t = 3 + F / 30, h = hourAt(F), e = L.blend(h.a, h.b, h.k); scene.userData.camera = cam; stage(F); const wide = (F >= 985 && F < 1048) || (F >= 1480 && F < 1654); L.light.fit(cam, F >= 607 && F < 860 ? 6 : wide ? 22 : 13, 8); ropeTime.value = t;
      const gust = F >= 985 && F < 1010 ? Math.sin(Math.PI * clamp((F - 985) / 25)) : 0; if (S.root.visible) S.flags.forEach((f) => f.update(t * 1 + f.position.x + gust * 0.6, e.sun, e.sunCol, cam, 0.4 + 0.9 * gust)); INK.color.set(e.ink);
      rain.set(F, rainAt(F), cam.position); storm.set(cloudsAt(F), flashAt(F) > 0, F); rivers.set(F, F >= 1654 ? 1 : ramp(F, 1512, 1562), F >= 1654 ? 1 - clamp((F - 1704) / 28) : F >= 1448 ? 1 : 0); return e; },
    siteLight: (g: THREE.Object3D, e: { character: { color: string; ambient: string } }) => applySiteLight(g, { color: e.character.color, ambient: e.character.ambient, lamps: [] }) }; };
''')
open(D + "PajaroPintado.tsx", "w", encoding="utf-8").write('''// pajaro_pintado · THE COMPOSITIONS: the FILM (camera = shots.ts, acting = acting.ts + extras.ts) and key sheets.
// Order inside every frame: camera → light, stage, birds, weather with that camera → the characters and what they hold.
import React, { useEffect, useLayoutEffect, useMemo, useState } from "react";
import { AbsoluteFill, Audio, continueRender, delayRender, staticFile, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { mountWorld, brushObject } from "./world";
import { WIDTH, HEIGHT, D_SCALE, BRUSH_LEN, NEIGHBOUR_AT, PERCH, type Shot } from "./layout";
import { filmCam, xfadeAt, flashAt, SPLASHES } from "./shots";
import { buildCharacter, disposeCharacter, type Env } from "../../kit/character/build";
import type { Pose3 } from "../../kit/character/skeleton";
import { clamp, ramp } from "../../kit/character/motion";
import { handWorld, heroPose, ladyPose, neighbourPose, broomAng, scan, station, PERCH_BIRD, feather } from "./acting";
import { actorsAt, coinRain, heroOn } from "./extras";
import { headwear, monocle } from "./hats";
import { coin, umbrella, seeds, cup, broom, drops, bubble } from "./fx";
import { CAPTIONS } from "./captions_es";

export const GRADE = "contrast(1.2) saturate(0.78) brightness(1.0)";
const placeCam = (cam: THREE.PerspectiveCamera, s: Shot) => { cam.position.set(...s.pos); cam.up.set(0, 1, 0); cam.lookAt(new THREE.Vector3(...s.target)); cam.fov = s.fov; cam.near = 0.05; cam.far = 2500; cam.updateProjectionMatrix(); cam.updateMatrixWorld(); };
const useWorld = () => { const { scene, gl, advance } = useThree(), W = useMemo(() => mountWorld(scene, gl), [scene, gl]), [handle] = useState(() => delayRender("skies and textures"));
  useEffect(() => { (async () => { try { await W.load(); } catch (e) { console.error(e); } advance(performance.now()); requestAnimationFrame(() => { advance(performance.now()); continueRender(handle); }); })(); }, [W, handle, advance]); return W; };

/** what is in people's hands at frame F (world metres) */
const held = (F: number): THREE.Object3D[] => {
  const o: THREE.Object3D[] = [], V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
  if (heroOn(F)) { const p: Pose3 = heroPose(F), L = handWorld(p, "L"), R = handWorld(p, "R");
    const brushOn = F < 191 || (F >= 313 && F < 425) || (F >= 860 && F < 1007) || F >= 1654;
    if (brushOn) { /* the brush points where the acting put its tip: hand + direction × length */
      const want = V(p.handL[0], p.handL[1], p.handL[2]).multiplyScalar(D_SCALE), tip = brushTip(F, want, L), col = station(F) === "pigeon" ? (Math.floor(F / 9) % 2 ? "#e062b0" : "#2f8fe0") : station(F) === "hen" ? (Math.floor(F / 7) % 2 ? "#ffb21c" : "#2eb26a") : station(F) === "turkey" ? ["#1fb5c4", "#e062b0", "#ffd21c"][Math.floor(F / 6) % 3] : "#ffd21c"; o.push(brushObject(L, tip, col, F >= 313 && F < 358));
      if (F >= 860 && F < 1007) o.push(brushObject(R, R.clone().add(V(-0.1, 0.26, 0.08)), "#e5432f")); }
    if (F >= 29 && F < 56) o.push(coin(V(R.x, R.y + 0.082, R.z + 0.01), [Math.PI / 2, 0, 0.5 * Math.sin(F / 5)], true, 1.25));
    if (F >= 829 && F < 860) { const t = clamp((F - 840) / 14), up = F >= 840 && F < 854 ? 1.5 * t * (1 - t) : 0; o.push(coin(V(L.x, L.y + 0.085 + up, L.z + 0.01), [Math.PI / 2 + (F >= 840 && F < 854 ? t * Math.PI * 4 : 0), 0, 0], false, 1.3)); }
    if (F >= 580 && F < 607) o.push(coin(V(L.x, L.y + 0.048, L.z), [0.25, 0, 0.05], false, 1.25));
    if (F >= 1428 && F < 1448) o.push(coin(V(L.x, L.y + 0.048, L.z), [0.25, 0, 0.05], false, 1.2));
    if (F >= 1006 && F < 1108) coinRain(F, R, L).forEach((c) => o.push(coin(c.p, c.r)));
    if (F >= 1223 && F < 1327) o.push(seeds(L, 1 - 0.75 * ramp(F, 1246, 1274), F, F >= 1246 && F < 1276 ? 1 : 0));
    if (F >= 1654 && F < 1734) { const d = ramp(F, 1712, 1730); o.push(umbrella(R, [-0.1 + 1.0 * d, 0.06], 1 - 0.55 * d, 2.6 * clamp((F - 1721) / 12) ** 2)); } }
  if (F >= 425 && F < 594) { const p = ladyPose(F), R = handWorld(p, "R"); if (F >= 561 && F < 580) { const L = handWorld(heroPose(F), "L"), q = clamp((F - 574) / 6) ** 1.5; o.push(coin(V(R.x + (L.x - R.x) * q, R.y - 0.05 + (L.y + 0.05 - R.y + 0.05) * q, R.z + (L.z - R.z) * q), [0.2 + q * 3, 0, 0], false, 1.25)); } }
  if (F >= 1404 && F < 1428) { const pay = actorsAt(F).extra[0].pose, R = handWorld(pay, "R"), L = handWorld(heroPose(F), "L"), q = clamp((F - 1422) / 6) ** 1.5; o.push(coin(V(R.x + (L.x - R.x) * q, R.y - 0.05 + (L.y + 0.1 - R.y) * q, R.z + (L.z - R.z) * q), [0.2 + q * 3, 0, 0], false, 1.2)); }
  const ba = broomAng(F); if (ba !== null) { const h = handWorld(neighbourPose(0), "L"); o.push(broom([h.x, ba < -1 ? 0.05 : 0.0, h.z], ba)); } void NEIGHBOUR_AT;
  if (F >= 369 && F < 424) { const l = []; for (let i = 0; i < 7; i++) { const b = 371 + i * 5, t = (F - b) / 14; if (t < 0 || t > 1) continue; const s = feather(PERCH_BIRD, -0.7 + i * 0.2, 0.36); l.push({ p: [s[0] + (i % 2 ? 0.25 : -0.22) * t, s[1] + 0.5 * t - 1.25 * t * t, s[2] + 0.22 * t] as [number, number, number], r: 0.016 + 0.004 * (i % 3), c: "#ffd21c" }); } if (l.length) o.push(drops(l)); }
  if (F >= 712 && F < 778) { const q = (F - 712) % 34 / 34, r = 0.028 + 0.075 * Math.sin(Math.PI * Math.min(1, q * 1.08)) ** 0.8; o.push(bubble(V(200 + 0.42 - 0.03, 0.78 + 0.12 + 0.235 + r * 0.8, -0.35 + 0.17 + r * 0.6), r)); }
  if (F >= 1296 && F < 1327) [1298, 1304, 1312].forEach((f, i) => { if (F < f - 4) return; const t = clamp((F - f + 4) / 4), sq = F < f ? 1 : F < f + 4 ? 0.8 + 0.2 * ((F - f) / 4) : 1; o.push(cup([PERCH.x + 0.33 + i * 0.25, 0.765 + 0.9 * (1 - t * t), 0.16 - (i % 2) * 0.04], sq, F)); });
  if (F >= 1456 && F < 1470) { const h = heroPose(F), t = clamp((F - 1451) / 9); if (F < 1461) o.push(drops([{ p: [h.hips[0] * D_SCALE + 0.0, 2.6 - 1.2 * t, 0.42], r: 0.032, c: "#6fb4f2" }])); else { const u = (F - 1461) / 8; o.push(drops([-1, 0, 1].map((s) => ({ p: [h.hips[0] * D_SCALE + s * 0.16 * u, 1.4 + 0.22 * u - 0.5 * u * u + (s ? 0 : 0.05), 0.46] as [number, number, number], r: 0.016, c: "#6fb4f2" })))); } }
  return o; };
/** the tip of the brush: the same length along the line the acting asked for */
const brushTip = (F: number, want: THREE.Vector3, hand: THREE.Vector3) => { const t = brushTarget(F, want); return hand.clone().add(t.sub(want).normalize().multiplyScalar(BRUSH_LEN)); };
import { brushTipAt } from "./acting";
const brushTarget = (F: number, want: THREE.Vector3) => { const t = brushTipAt(F); return t ? new THREE.Vector3(...t) : want.clone().add(new THREE.Vector3(0, 0.3, 0)); };

const FilmInner: React.FC<{ map?: number[]; index?: number; hold?: number }> = ({ map, index, hold }) => {
  const f = useCurrentFrame(), F = map ? map[Math.min(f, map.length - 1)] : f, C = hold ?? F, { camera, invalidate } = useThree(), cam = camera as THREE.PerspectiveCamera, W = useWorld();
  placeCam(cam, filmCam(F, index)); const e = W.update(C, cam);
  useLayoutEffect(() => {
    const c = W.chars.worldToLocal(cam.position.clone()), env: Env = { cam: [c.x, c.y, c.z], light: e.character.key.dir, shadow: e.character.shadow, shadowStrength: e.character.shadowStrength, shadowLength: e.character.shadowLength };
    const { on, extra } = actorsAt(C), gs = on.map((a) => buildCharacter(a.pose, a.who.style, env)); gs.forEach((g) => W.chars.add(g)); W.siteLight(W.chars, e);
    const tops = on.filter((a) => a.who.hat).map((a) => headwear(a.who.hat!, a.pose, env.cam, { color: a.who.hatColor, band: a.who.hatBand, move: a.hat })); if (C >= 425 && C < 518) tops.push(monocle(ladyPose(C), env.cam, [0.1, C >= 470 ? 0.9 * scan(C) : -0.5]) as THREE.Group); tops.forEach((h) => W.chars.add(h));
    for (let i = 0; i < W.crowdN; i++) W.crowdBird(i, extra[i]?.bird); const hs = held(C); hs.forEach((h) => W.all.add(h)); invalidate();
    return () => { gs.forEach((g) => { W.chars.remove(g); disposeCharacter(g); }); tops.forEach((h) => W.chars.remove(h)); hs.forEach((h) => W.all.remove(h)); }; });
  return null; };

/** word-by-word captions (the style approved in video 01): the chunk being said, the current word in yellow, at 67-75 % of the height */
const Captions: React.FC<{ map?: number[] }> = ({ map }) => {
  const f = useCurrentFrame(), F = map ? map[Math.min(f, map.length - 1)] : f, i = CAPTIONS.findIndex((c, k) => F >= c[0].f0 - 2 && F < (CAPTIONS[k + 1] ? Math.min(CAPTIONS[k + 1][0].f0 - 2, c[c.length - 1].f1 + 12) : Math.min(1748, c[c.length - 1].f1 + 12)));
  if (i < 0) return null; const line = CAPTIONS[i];
  return (
    <AbsoluteFill style={{ justifyContent: "flex-start", alignItems: "center", paddingTop: 1300, pointerEvents: "none" }}>
      <div style={{ maxWidth: 960, textAlign: "center", fontFamily: "Arial Black, Arial, sans-serif", fontSize: 84, lineHeight: 1.12, fontWeight: 900, textTransform: "uppercase" }}>
        {line.map((w, k) => { const on = F >= w.f0 && F < Math.max(w.f1, w.f0 + 4), shown = F >= w.f0 - 1; return <span key={k} style={{ color: on ? "#ffd23a" : "#ffffff", opacity: shown ? 1 : 0, WebkitTextStroke: "11px #2a1420", paintOrder: "stroke", margin: "0 17px", display: "inline-block", transform: `scale(${on ? 1.08 : 1})` }}>{w.t}</span>; })}
      </div>
    </AbsoluteFill>); };

/** a splash of paint over the lens: grows in 3 f, covers 2 f, runs down in 7 f */
const Splash: React.FC<{ F: number }> = ({ F }) => { const s = SPLASHES.find(([a]) => F >= a && F < a + 12); if (!s) return null; const t = F - s[0], r = t < 3 ? 1500 * ((t + 1) / 3) ** 1.5 : 1600, dy = t < 5 ? 0 : 2300 * ((t - 4) / 7) ** 1.6, n = 26;
  const d = Array.from({ length: n + 1 }, (_, i) => { const a = (i / n) * Math.PI * 2, q = r * (i % 2 ? 1.0 : 0.74); return `${i ? "L" : "M"}${540 + Math.cos(a) * q * 0.8},${1000 + Math.sin(a) * q}`; }).join(" ") + "Z";
  return <AbsoluteFill style={{ pointerEvents: "none" }}><svg width={1080} height={1920} viewBox="0 0 1080 1920"><g transform={`translate(0 ${dy})`}><path d={d} fill={s[1]} stroke="#2a1420" strokeWidth={26} strokeLinejoin="round" /><path d={`M200,${700 - r * 0.1} q160,-140 360,-90`} stroke="rgba(255,255,255,0.75)" strokeWidth={34} strokeLinecap="round" fill="none" /></g></svg></AbsoluteFill>; };

const Frame: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <AbsoluteFill style={{ backgroundColor: "#c3d8f0" }}>
    <AbsoluteFill style={{ filter: GRADE }}>
      <ThreeCanvas width={WIDTH} height={HEIGHT} shadows gl={{ antialias: true, stencil: false, powerPreference: "high-performance" }} camera={{ fov: 87.7, near: 0.05, far: 2500 }}>{children}</ThreeCanvas>
    </AbsoluteFill>
    <AbsoluteFill style={{ background: "radial-gradient(ellipse 80% 70% at 50% 48%, rgba(0,0,0,0) 62%, rgba(40,20,50,0.2) 100%)", pointerEvents: "none" }} />
  </AbsoluteFill>);

export type FilmProps = { captions?: boolean; audio?: boolean; /** key sheet: output frame i shows film frame map[i] */ map?: number[] };
export const Film: React.FC<FilmProps> = ({ captions = true, audio = true, map }) => {
  const f = useCurrentFrame(), F = map ? map[Math.min(f, map.length - 1)] : f, xf = xfadeAt(F), fl = flashAt(F);
  return (
    <AbsoluteFill>
      <Frame><FilmInner map={map} /></Frame>
      {xf && <AbsoluteFill style={{ opacity: xf.k }}><Frame><FilmInner map={map} index={xf.prev} hold={xf.hold} /></Frame></AbsoluteFill>}
      <Splash F={F} />
      {fl > 0 && <AbsoluteFill style={{ background: "#f4f6ff", opacity: 0.45 }} />}
      {captions && <Captions map={map} />}
      {audio && !map && <Audio src={staticFile("pajaro_pintado/voice_es.wav")} />}
    </AbsoluteFill>); };
''')
open(D + "Root.tsx", "w", encoding="utf-8").write('''// pajaro_pintado · the compositions Remotion can see.
import React from "react";
import { Composition } from "remotion";
import { Film, type FilmProps } from "./PajaroPintado";
import { FPS, FRAMES, WIDTH, HEIGHT } from "./layout";
export const Root: React.FC = () => (<>
  <Composition id="Film" component={Film} durationInFrames={FRAMES} fps={FPS} width={WIDTH} height={HEIGHT} defaultProps={{ captions: true, audio: true } as FilmProps} />
  <Composition id="Keys" component={Film} durationInFrames={60} fps={FPS} width={WIDTH} height={HEIGHT} defaultProps={{ captions: true, audio: false, map: [0] } as FilmProps} calculateMetadata={({ props }) => ({ durationInFrames: Math.max(1, props.map?.length ?? 1) })} />
</>);
''')
# the brush tip as a function (the poses place the hand from it)
f = D + "acting.ts"; s = open(f, encoding="utf-8").read()
def sub(a, b, n=1):
    global s
    assert s.count(a) == n, (s.count(a), a[:80]); s = s.replace(a, b)
sub('export const heroPose = (F: number): Pose3 => {\n', 'let TIP: P3 | null = null;\n/** where the tip of the brush is (metres); null = no brush */\nexport const brushTipAt = (F: number): P3 | null => { TIP = null; heroPose(F); return TIP; };\nexport const heroPose = (F: number): Pose3 => {\n')
sub('return setHand(p, "L", tip.map((x, i) => x + d[i] * BRUSH_LEN)); }', 'TIP = tip as P3; return setHand(p, "L", tip.map((x, i) => x + d[i] * BRUSH_LEN)); }', 2)
sub('return setHand(p, "L", mixA(tip.map((x, i) => x + d[i] * BRUSH_LEN), palm, cup)); }', 'TIP = tip as P3; return setHand(p, "L", mixA(tip.map((x, i) => x + d[i] * BRUSH_LEN), palm, cup)); }')
open(f, "w", encoding="utf-8").write(s)
# captions
import json
w = json.load(open(D + "audio/words_es.json", encoding="utf-8")); weak = set("el la los las un una de del en y a al con su se por que qué le les lo es como cómo hasta ni no solo ha han ya está ¿pero pero así".split())
out, cur = [], []
def flush():
    global cur
    if cur: out.append(cur); cur = []
for i, x in enumerate(w):
    t = x["w"]; cur.append(x); clean = t.lower().strip(".,:;¿?¡!«»"); end = t[-1] in ".,:;?!»"
    nxt_end = i + 1 < len(w) and w[i + 1]["w"][-1] in ".,:;?!»"
    if end or (len(cur) >= 3) or (len(cur) == 2 and clean not in weak and not nxt_end) or sum(len(q["w"]) for q in cur) >= 15:
        carry = []
        while not end and len(cur) > 1 and cur[-1]["w"].lower().strip("¿¡«") in weak: carry.insert(0, cur.pop())
        flush(); cur = carry
flush()
F = lambda s: round(s * 30)
L = ["// pajaro_pintado · CAPTIONS (generated by out/dbg/write_world.py from audio/words_es.json). Frames at 30 fps.", "export type CWord = { t: string; f0: number; f1: number };", "export const CAPTIONS: CWord[][] = ["]
for c in out: L.append("  [" + ", ".join("{ t: %s, f0: %d, f1: %d }" % (json.dumps(q["w"], ensure_ascii=False), F(q["a"]), F(q["b"])) for q in c) + "],")
open(D + "captions_es.ts", "w", encoding="utf-8").write("\n".join(L + ["];", ""]))
print(" | ".join(" ".join(q["w"] for q in c) for c in out))

// pajaro_pintado · THE COMPOSITIONS: the FILM (camera = shots.ts, acting = acting.ts + extras.ts) and key sheets.
// Order inside every frame: camera → light, stage, birds, weather with that camera → the characters and what they hold.
import React, { useEffect, useLayoutEffect, useMemo, useState } from "react";
import { AbsoluteFill, Audio, Img, OffthreadVideo, continueRender, delayRender, staticFile, useCurrentFrame } from "remotion";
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
    if (F >= 829 && F < 860) { const t = clamp((F - 840) / 14), up = F >= 840 && F < 854 ? 1.1 * t * (1 - t) : 0; o.push(coin(V(R.x, R.y + 0.13 + up, R.z + 0.03), [Math.PI / 2 + (F >= 840 && F < 854 ? t * Math.PI * 4 : 0), 0, 0], false, 2)); }
    if (F >= 580 && F < 607) o.push(coin(V(L.x, L.y + 0.048, L.z), [0.25, 0, 0.05], false, 1.25));
    if (F >= 1428 && F < 1448) o.push(coin(V(L.x, L.y + 0.13, L.z + 0.02), [1.35, 0, 0.15], false, 2.2));
    if (F >= 1006 && F < 1108) coinRain(F, R, L).forEach((c) => o.push(coin(c.p, c.r)));
    if (F >= 1223 && F < 1327) o.push(seeds(L, 1 - 0.75 * ramp(F, 1246, 1274), F, F >= 1246 && F < 1276 ? 1 : 0));
    if (F >= 1654 && F < 1734) { const d = ramp(F, 1713, 1720); o.push(umbrella(R.clone().add(V(0, 0.06, 0.02)), [-0.2 + 0.35 * d, 0.04], 1 - 0.86 * d, 2.8 * clamp((F - 1725) / 9) ** 2)); } }
  if (F >= 425 && F < 594) { const p = ladyPose(F), R = handWorld(p, "R"); if (F >= 561 && F < 580) { const L = handWorld(heroPose(F), "L"), q = clamp((F - 574) / 6) ** 1.5; o.push(coin(V(R.x + (L.x - R.x) * q, R.y - 0.05 + (L.y + 0.05 - R.y + 0.05) * q, R.z + (L.z - R.z) * q), [0.2 + q * 3, 0, 0], false, 1.25)); } }
  if (F >= 1404 && F < 1428) { const pay = actorsAt(F).extra[0].pose, R = handWorld(pay, "R"), L = handWorld(heroPose(F), "L"), q = clamp((F - 1422) / 6) ** 1.5; o.push(coin(V(R.x + (L.x - R.x) * q, R.y - 0.07 + (L.y + 0.2 - R.y) * q, R.z + 0.03 + (L.z - R.z) * q), [1.35 + q * Math.PI * 2, 0, 0.15], false, 2.2)); }
  const ba = broomAng(F); if (ba !== null) { const h = handWorld(neighbourPose(0), "L"); o.push(broom([h.x, ba < -1 ? 0.05 : 0.0, h.z], ba)); } void NEIGHBOUR_AT;
  if (F >= 369 && F < 424) { const l = []; for (let i = 0; i < 7; i++) { const b = 371 + i * 5, t = (F - b) / 14; if (t < 0 || t > 1) continue; const s = feather(PERCH_BIRD, -0.7 + i * 0.2, 0.36); l.push({ p: [s[0] + (i % 2 ? 0.25 : -0.22) * t, s[1] + 0.5 * t - 1.25 * t * t, s[2] + 0.22 * t] as [number, number, number], r: 0.016 + 0.004 * (i % 3), c: "#ffd21c" }); } if (l.length) o.push(drops(l)); }
  if (F >= 712 && F < 778) { const q = (F - 712) % 34 / 34, r = 0.02 + 0.042 * Math.sin(Math.PI * Math.min(1, q * 1.08)) ** 0.8; o.push(bubble(V(200 + 0.42 - 0.2 - r * 0.5, 0.78 + 0.12 + 0.25 + r * 0.7, -0.35 + 0.1), r)); }
  if (F >= 1296 && F < 1327) [1298, 1304, 1312].forEach((f, i) => { if (F < f - 4) return; const t = clamp((F - f + 4) / 4), sq = F < f ? 1 : F < f + 4 ? 0.8 + 0.2 * ((F - f) / 4) : 1; o.push(cup([PERCH.x + 0.27 + i * 0.215, 0.765 + 0.9 * (1 - t * t), 0.16 - (i % 2) * 0.04], sq, F)); });
  if (F >= 1456 && F < 1470) { const h = heroPose(F), t = clamp((F - 1451) / 9); if (F < 1461) o.push(drops([{ p: [h.hips[0] * D_SCALE + 0.0, 2.6 - 1.2 * t, 0.42], r: 0.032, c: "#6fb4f2" }])); else { const u = (F - 1461) / 8; o.push(drops([-1, 0, 1].map((s) => ({ p: [h.hips[0] * D_SCALE + s * 0.16 * u, 1.4 + 0.22 * u - 0.5 * u * u + (s ? 0 : 0.05), 0.46] as [number, number, number], r: 0.016, c: "#6fb4f2" })))); } }
  return o; };
/** the tip of the brush: the same length along the line the acting asked for */
const brushTip = (F: number, want: THREE.Vector3, hand: THREE.Vector3) => { const t = brushTarget(F, want); return hand.clone().add(t.sub(want).normalize().multiplyScalar(BRUSH_LEN)); };
import { brushTipAt } from "./acting";
const brushTarget = (F: number, want: THREE.Vector3) => { const t = brushTipAt(F); return t ? new THREE.Vector3(...t) : want.clone().add(new THREE.Vector3(0, 0.3, 0)); };

const FilmInner: React.FC<{ map?: number[]; index?: number; hold?: number; cams?: Shot[] }> = ({ map, index, hold, cams }) => {
  const f = useCurrentFrame(), F = map ? map[Math.min(f, map.length - 1)] : f, C = hold ?? F, { camera, invalidate } = useThree(), cam = camera as THREE.PerspectiveCamera, W = useWorld();
  placeCam(cam, cams?.[f] ?? filmCam(F, index)); const e = W.update(C, cam);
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
const Splash: React.FC<{ F: number }> = ({ F }) => { const s = SPLASHES.find(([a]) => F >= a && F < a + 10); if (!s) return null; const t = F - s[0], r = t < 3 ? 1500 * ((t + 1) / 3) ** 1.5 : 1600, dy = t < 4 ? 0 : 2400 * ((t - 3) / 6) ** 1.4, n = 22;
  const pt = (i: number, far: boolean) => { const a = (i / n) * Math.PI * 2, q = r * (far ? 1.0 + 0.22 * Math.sin(i * 2.6) : 0.78); return `${540 + Math.cos(a) * q * 0.8},${1000 + Math.sin(a) * q}`; }; let d = `M${pt(0, false)}`; for (let i = 0; i < n; i++) d += ` C${pt(i + 0.05, true)} ${pt(i + 0.95, true)} ${pt(i + 1, false)}`; d += "Z";
  return <AbsoluteFill style={{ pointerEvents: "none" }}><svg width={1080} height={1920} viewBox="0 0 1080 1920"><g transform={`translate(0 ${dy})`}><path d={d} fill={s[1]} stroke="#2a1420" strokeWidth={26} strokeLinejoin="round" /><path d={`M200,${700 - r * 0.1} q160,-140 360,-90`} stroke="rgba(255,255,255,0.75)" strokeWidth={34} strokeLinecap="round" fill="none" /></g></svg></AbsoluteFill>; };

const Frame: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <AbsoluteFill style={{ backgroundColor: "#c3d8f0" }}>
    <AbsoluteFill style={{ filter: GRADE }}>
      <ThreeCanvas width={WIDTH} height={HEIGHT} shadows gl={{ antialias: true, stencil: false, powerPreference: "high-performance" }} camera={{ fov: 87.7, near: 0.05, far: 2500 }}>{children}</ThreeCanvas>
    </AbsoluteFill>
    <AbsoluteFill style={{ background: "radial-gradient(ellipse 80% 70% at 50% 48%, rgba(0,0,0,0) 62%, rgba(40,20,50,0.2) 100%)", pointerEvents: "none" }} />
  </AbsoluteFill>);

/** the finished film: the caption-free master (out/pajaro_pintado_master.mp4, copied to public) + the captions of one language */
export const Final: React.FC = () => <AbsoluteFill><OffthreadVideo src={staticFile("pajaro_pintado/master.mp4")} muted /><Captions /></AbsoluteFill>;

export type FilmProps = { captions?: boolean; audio?: boolean; /** key sheet: output frame i shows film frame map[i] */ map?: number[]; noFade?: boolean; /** thumbnails: own camera for output frame i */ cams?: Shot[] };
export const Film: React.FC<FilmProps> = ({ captions = true, audio = true, map, noFade = false, cams }) => {
  const f = useCurrentFrame(), F = map ? map[Math.min(f, map.length - 1)] : f, xf = xfadeAt(F), fl = flashAt(F);
  return (
    <AbsoluteFill>
      <Frame><FilmInner map={map} cams={cams} /></Frame>
      {/* the outgoing shot is a still of its last frame (out/dbg/pp_xf.sh makes them): a second live canvas frees the shared wood textures and turns floors black */ xf && !noFade && <AbsoluteFill style={{ opacity: xf.k }}><Img src={staticFile(`pajaro_pintado/xf_${xf.hold}.png`)} style={{ width: WIDTH, height: HEIGHT }} /></AbsoluteFill>}
      <Splash F={F} />
      {fl > 0 && <AbsoluteFill style={{ background: "#f4f6ff", opacity: 0.45 }} />}
      {captions && <Captions map={map} />}
      {audio && !map && <Audio src={staticFile("pajaro_pintado/voice_es.wav")} />}
    </AbsoluteFill>); };

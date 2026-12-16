// Crestas · THE COMPOSITIONS: the film (camera = shots.ts, acting = play.ts, things = world.ts), key sheets and the captioned final.
// Order inside every frame: camera → light and stage with that camera → characters and their hats.
import React, { useEffect, useLayoutEffect, useMemo, useState } from "react";
import { AbsoluteFill, Audio, Img, OffthreadVideo, continueRender, delayRender, staticFile, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { buildCharacter, disposeCharacter, type Env } from "../../kit/character/build";
import type { V3 } from "../../kit/character/skeleton";
import { mountWorld } from "./world";
import { headwear } from "./hats";
import { beret, coif, flatCap, wearOnHead } from "./props";
import { CUT, HEIGHT, WIDTH, END, type Shot } from "./layout";
import { filmCam, xfadeAt } from "./shots";
import { actorsAt, type On } from "./play";
import { CAPTIONS } from "./captions_es";

const placeCam = (cam: THREE.PerspectiveCamera, s: Shot) => { cam.position.set(...s.pos); cam.up.set(0, 1, 0); cam.lookAt(...s.target); cam.fov = s.fov; cam.near = 0.05; cam.far = 2500; cam.updateProjectionMatrix(); cam.updateMatrixWorld(); };
/** beret, cap and coif are built once per colour and light, then cloned */
const protos = new Map<string, THREE.Group>();
const hatOn = (g: THREE.Object3D, a: On, light: V3, cam: V3) => { const m = a.who; if (!m.head) return; const k = `${m.head}|${m.headColor}|${light.map((x) => x.toFixed(2))}`; let p = protos.get(k); if (!p) { p = (m.head === "beret" ? beret : m.head === "cap" ? flatCap : coif)(m.headColor!, light); protos.set(k, p); } const c = p.clone(); if (a.hat?.up) c.position.y += a.hat.up; wearOnHead(g, c, cam, a.pose.head?.turn ?? a.pose.turn); };
/** height of the floor under each one, in D (for the contact shadow) */
const floorOf = (a: On, F: number) => (a.id === "statue" ? 1.07 : a.id === "he" && F >= CUT.proud && F < CUT.sad ? 0.84 : 0);

const FilmInner: React.FC<{ map?: number[]; cams?: Shot[] }> = ({ map, cams }) => {
  const f = useCurrentFrame(), F = map ? map[Math.min(f, map.length - 1)] : f, { camera, scene, gl, advance, invalidate } = useThree(), cam = camera as THREE.PerspectiveCamera, W = useMemo(() => mountWorld(scene, gl), [scene, gl]);
  const [handle] = useState(() => delayRender("skies", { timeoutInMilliseconds: 170000 }));
  useEffect(() => { (async () => { try { await W.load(); } catch (e) { console.error(e); } advance(performance.now()); requestAnimationFrame(() => { advance(performance.now()); continueRender(handle); }); })(); }, [W, handle, advance]);
  placeCam(cam, cams?.[f] ?? filmCam(F)); const e = W.update(F, cam);
  useLayoutEffect(() => {
    const c = W.chars.worldToLocal(cam.position.clone()), env: Env = { cam: [c.x, c.y, c.z], light: e.character.key.dir, shadow: e.character.shadow, shadowStrength: e.character.shadowStrength, shadowLength: e.character.shadowLength };
    const on = actorsAt(F), gs = on.map((a) => { const g = buildCharacter(a.pose, a.who.style, { ...env, ground: floorOf(a, F) }); hatOn(g, a, env.light, env.cam); return g; }); gs.forEach((g) => W.chars.add(g));
    const tops = on.filter((a) => a.who.hat).map((a) => headwear(a.who.hat!.kind, a.pose, env.cam, { color: a.who.hat!.color, band: a.who.hat!.band, move: a.hat })); tops.forEach((h) => W.chars.add(h)); W.siteLight(W.chars, e); invalidate();
    return () => { gs.forEach((g) => { W.chars.remove(g); disposeCharacter(g); }); tops.forEach((h) => W.chars.remove(h)); }; });
  return null; };

/** word-by-word captions (the style approved in video 01): the chunk being said, the current word in yellow, at 67-75 % of the height */
const Captions: React.FC<{ map?: number[] }> = ({ map }) => {
  const f = useCurrentFrame(), F = map ? map[Math.min(f, map.length - 1)] : f, i = CAPTIONS.findIndex((c, k) => F >= c[0].f0 - 2 && F < (CAPTIONS[k + 1] ? Math.min(CAPTIONS[k + 1][0].f0 - 2, c[c.length - 1].f1 + 12) : Math.min(END, c[c.length - 1].f1 + 10)));
  if (i < 0) return null; const line = CAPTIONS[i];
  return (
    <AbsoluteFill style={{ justifyContent: "flex-start", alignItems: "center", paddingTop: 1300, pointerEvents: "none" }}>
      <div style={{ maxWidth: 1000, textAlign: "center", fontFamily: "Arial Black, Arial, sans-serif", fontSize: 84, lineHeight: 1.12, fontWeight: 900, textTransform: "uppercase" }}>
        {line.map((w, k) => { const on = F >= w.f0 && F < Math.max(w.f1, w.f0 + 4), shown = F >= w.f0 - 1; return <span key={k} style={{ color: on ? "#ffd23a" : "#ffffff", opacity: shown ? 1 : 0, WebkitTextStroke: "11px #2a1420", paintOrder: "stroke", margin: "0 17px", display: "inline-block", transform: `scale(${on ? 1.08 : 1})` }}>{w.t}</span>; })}
      </div>
    </AbsoluteFill>); };

/** the finished film: the caption-free master (copied to public/crestas) + the captions of one language */
export const Final: React.FC = () => <AbsoluteFill><OffthreadVideo src={staticFile("crestas/master.mp4")} muted /><Captions /></AbsoluteFill>;

export type FilmProps = { captions?: boolean; audio?: boolean; /** key sheet: output frame i shows film frame map[i] */ map?: number[]; noFade?: boolean; /** thumbnails: own camera for output frame i */ cams?: Shot[] };
export const Film: React.FC<FilmProps> = ({ captions = true, audio = true, map, noFade = false, cams }) => {
  const f = useCurrentFrame(), F = map ? map[Math.min(f, map.length - 1)] : f, xf = xfadeAt(F);
  return (
    <AbsoluteFill style={{ backgroundColor: "#cfe3f2" }}>
      <ThreeCanvas width={WIDTH} height={HEIGHT} shadows gl={{ antialias: true, stencil: false, powerPreference: "high-performance" }} camera={{ fov: 80, near: 0.05, far: 2500 }}><FilmInner map={map} cams={cams} /></ThreeCanvas>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 85% 75% at 50% 48%, rgba(0,0,0,0) 66%, rgba(40,20,30,0.2) 100%)", pointerEvents: "none" }} />
      {xf && !noFade && <AbsoluteFill style={{ opacity: xf.k }}><Img src={staticFile(`crestas/xf_${xf.hold}.png`)} style={{ width: WIDTH, height: HEIGHT }} /></AbsoluteFill>}
      {captions && <Captions map={map} />}
      {audio && !map && <Audio src={staticFile("crestas/voice_es.wav")} />}
    </AbsoluteFill>); };

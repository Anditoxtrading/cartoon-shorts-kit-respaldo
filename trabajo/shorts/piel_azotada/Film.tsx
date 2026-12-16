// La piel azotada · THE COMPOSITIONS: the film (camera = shots.ts, acting = play.ts, things = world.ts), key sheets and the captioned final.
// Order inside every frame: camera → light and stage with that camera → characters and their hats.
import React, { useEffect, useLayoutEffect, useMemo, useState } from "react";
import { AbsoluteFill, Audio, Img, OffthreadVideo, Sequence, continueRender, delayRender, staticFile, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { buildCharacter, disposeCharacter, type Env } from "../../kit/character/build";
import type { V3 } from "../../kit/character/skeleton";
import { mountWorld } from "./world";
import { headwear } from "./hats";
import { HEIGHT, WIDTH, END, type Shot } from "./layout";
import { filmCam } from "./shots";
import { actorsAt } from "./play";
import { CAPTIONS } from "./captions_es";

const placeCam = (cam: THREE.PerspectiveCamera, s: Shot) => { cam.position.set(...s.pos); cam.up.set(0, 1, 0); cam.lookAt(...s.target); cam.fov = s.fov; cam.near = 0.05; cam.far = 2500; cam.updateProjectionMatrix(); cam.updateMatrixWorld(); };
const FilmInner: React.FC<{ map?: number[]; cams?: Shot[] }> = ({ map, cams }) => {
  const f = useCurrentFrame(), F = map ? map[Math.min(f, map.length - 1)] : f, { camera, scene, gl, advance, invalidate } = useThree(), cam = camera as THREE.PerspectiveCamera, W = useMemo(() => mountWorld(scene, gl), [scene, gl]);
  const [handle] = useState(() => delayRender("skies", { timeoutInMilliseconds: 170000 }));
  useEffect(() => { (async () => { try { await W.load(); } catch (e) { console.error(e); } advance(performance.now()); requestAnimationFrame(() => { advance(performance.now()); continueRender(handle); }); })(); }, [W, handle, advance]);
  placeCam(cam, cams?.[f] ?? filmCam(F)); const e = W.update(F, cam);
  useLayoutEffect(() => {
    const c = W.chars.worldToLocal(cam.position.clone()), env: Env = { cam: [c.x, c.y, c.z], light: e.character.key.dir, shadow: e.character.shadow, shadowStrength: e.character.shadowStrength, shadowLength: e.character.shadowLength };
    /* every one lives in a group that grows from the feet (piv); the camera is given in the units of that group */
    const all = actorsAt(F).map((a) => { const G = new THREE.Group(), r = a.roll ?? 0, piv = new THREE.Vector3(...a.piv), Z = new THREE.Vector3(0, 0, 1), qv = new THREE.Vector3(...env.cam).sub(piv).applyAxisAngle(Z, -r).divideScalar(a.k).add(piv), q: V3 = [qv.x, qv.y, qv.z]; G.scale.setScalar(a.k); G.rotation.z = r; G.position.copy(piv).sub(piv.clone().applyAxisAngle(Z, r).multiplyScalar(a.k));
      const g = buildCharacter(a.pose, a.who.style, { ...env, cam: q, ground: a.piv[1] }); G.add(g); if (a.who.hat) G.add(headwear(a.who.hat.kind, a.pose, q, { color: a.who.hat.color, band: a.who.hat.band })); W.chars.add(G); return { G, g }; }); W.siteLight(W.chars, e); invalidate();
    return () => all.forEach(({ G, g }) => { W.chars.remove(G); disposeCharacter(g); }); });
  return null; };

/** captions: ONE word on screen at a time (note of the author on this video), yellow with a dark edge, at 67-75 % of the height */
const WORDS = CAPTIONS.flat();
const Captions: React.FC<{ map?: number[] }> = ({ map }) => {
  const f = useCurrentFrame(), F = map ? map[Math.min(f, map.length - 1)] : f;
  let i = -1; for (let k = 0; k < WORDS.length; k++) if (F >= WORDS[k].f0 - 1) i = k;
  if (i < 0) return null; const w = WORDS[i], next = WORDS[i + 1]; if (F >= (next && next.f0 - w.f1 < 14 ? next.f0 - 1 : w.f1 + 8)) return null;
  const pop = 1 + 0.12 * Math.max(0, 1 - (F - w.f0 + 1) / 4), size = Math.min(128, Math.floor(1250 / Math.max(1, w.t.length)));
  return (
    <AbsoluteFill style={{ justifyContent: "flex-start", alignItems: "center", paddingTop: 1300, pointerEvents: "none" }}>
      <div style={{ fontFamily: "Arial Black, Arial, sans-serif", fontSize: size, lineHeight: 1.1, fontWeight: 900, textTransform: "uppercase", color: "#ffd23a", WebkitTextStroke: "13px #2a1420", paintOrder: "stroke", transform: `scale(${pop})`, whiteSpace: "nowrap" }}>{w.t}</div>
    </AbsoluteFill>); };
/** the finished film: the caption-free master (copied to public/piel_azotada) + the captions of one language */
export const Final: React.FC = () => <AbsoluteFill><OffthreadVideo src={staticFile("piel_azotada/master.mp4")} muted /><Captions /></AbsoluteFill>;

export type FilmProps = { captions?: boolean; audio?: boolean; /** key sheet: output frame i shows film frame map[i] */ map?: number[]; noFade?: boolean; /** thumbnails: own camera for output frame i */ cams?: Shot[] };
export const Film: React.FC<FilmProps> = ({ captions = true, audio = true, map, cams }) => {
  const f = useCurrentFrame(), F = map ? map[Math.min(f, map.length - 1)] : f;
  return (
    <AbsoluteFill style={{ backgroundColor: "#cfe3f2" }}>
      <ThreeCanvas width={WIDTH} height={HEIGHT} shadows gl={{ antialias: true, stencil: false, powerPreference: "high-performance" }} camera={{ fov: 80, near: 0.05, far: 2500 }}><FilmInner map={map} cams={cams} /></ThreeCanvas>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 85% 75% at 50% 48%, rgba(0,0,0,0) 66%, rgba(40,20,30,0.2) 100%)", pointerEvents: "none" }} />
      {captions && <Captions map={map} />}
      {audio && !map && <Audio src={staticFile("piel_azotada/voice_es.wav")} />}
    </AbsoluteFill>); };

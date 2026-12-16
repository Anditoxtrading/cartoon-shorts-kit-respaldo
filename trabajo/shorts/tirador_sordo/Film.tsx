// Tirador sordo · THE COMPOSITIONS: the film (camera = shots.ts, acting = acting.ts, things = world.ts), key sheets and the set stills.
// Order inside every frame: camera → light and things → characters and their hats.
import React, { useEffect, useLayoutEffect, useMemo, useState } from "react";
import { AbsoluteFill, Audio, continueRender, delayRender, staticFile, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { buildCharacter, disposeCharacter, type Env } from "../../kit/character/build";
import type { V3 } from "../../kit/character/skeleton";
import { mountWorld } from "./world";
import { headwear } from "./hats";
import { actorsAt, handW } from "./acting";
import { filmCam } from "./shots";
import type { On } from "./act";
import { CUT, D_SCALE, HEIGHT, WIDTH, type Shot } from "./layout";
import { CAPTIONS } from "./captions_es";
export const STILLS: Shot[] = [
  { pos: [5, 27, 16], target: [-0.5, 19, -32], fov: 66, roll: 0 },
  { pos: [2.1, 25.7, -31.2], target: [-0.3, 24.8, -34.6], fov: 62, roll: 0 },
  { pos: [-0.9, 1.9, 27.0], target: [1.3, 2.4, 34], fov: 70, roll: 0 },
  { pos: [1.0, 9.5, 31], target: [0, 9, -20], fov: 70, roll: 0 },
];
const placeCam = (cam: THREE.PerspectiveCamera, s: Shot) => { cam.position.set(...s.pos); cam.up.set(0, 1, 0); cam.lookAt(...s.target); cam.rotateZ((s.roll * Math.PI) / 180); cam.fov = s.fov; cam.near = 0.05; cam.far = 2500; cam.updateProjectionMatrix(); cam.updateMatrixWorld(); };
const FilmInner: React.FC<{ map?: number[]; cams?: Shot[] }> = ({ map, cams }) => {
  const f = useCurrentFrame(), F = map ? map[Math.min(f, map.length - 1)] : f, { camera, scene, gl, advance, invalidate } = useThree(), cam = camera as THREE.PerspectiveCamera, W = useMemo(() => mountWorld(scene, gl), [scene, gl]);
  const [handle] = useState(() => delayRender("skies", { timeoutInMilliseconds: 170000 }));
  useEffect(() => { (async () => { try { await W.load(); } catch (e) { console.error(e); } advance(performance.now()); requestAnimationFrame(() => { advance(performance.now()); continueRender(handle); }); })(); }, [W, handle, advance]);
  placeCam(cam, cams?.[f] ?? filmCam(F)); const e = W.update(F, cam);
  useLayoutEffect(() => {
    const c = W.chars.worldToLocal(cam.position.clone()), q: V3 = [c.x, c.y, c.z], env: Env = { cam: q, light: e.character.key.dir, shadow: e.character.shadow, shadowStrength: e.character.shadowStrength, shadowLength: e.character.shadowLength };
    const far = (a: On) => Math.hypot(a.piv[0] * D_SCALE - cam.position.x, a.piv[1] * D_SCALE - cam.position.y, a.piv[2] * D_SCALE - cam.position.z) > 75, all = actorsAt(F).filter((a) => F < CUT.chase || a.id === "low" || !far(a)).map((a) => { /* a fallen body still shows its face: the lens is turned back with him */ let eye = q; if (a.tip) { const v = new THREE.Vector3(...a.piv), s = a.slide ?? [0, 0, 0], c1 = new THREE.Vector3(q[0] - s[0] / D_SCALE, q[1] - s[1] / D_SCALE, q[2] - s[2] / D_SCALE).sub(v).applyAxisAngle(new THREE.Vector3(0, 0, 1), -a.tip).add(v); eye = [c1.x, c1.y, c1.z]; } const g = buildCharacter(a.pose, a.who.style, { ...env, cam: eye, ground: a.noGround ? -100 : a.piv[1] }), h = headwear(a.who.hat.kind, a.pose, eye, { color: a.who.hat.color, band: a.who.hat.band, move: { up: a.hatUp, tilt: a.hatTilt } }), G = new THREE.Group(); G.add(g, h);
      if (a.hatOut || a.hatGrow) { const q0 = h.children[0]; q0.position.z = a.hatOut ?? 0; q0.scale.setScalar(a.hatGrow ?? 1); }
      if (a.hold) { const hd = handW(a, "R"), D1 = (v: number) => v / D_SCALE, q1 = new THREE.Vector3(...(a.hold.grasp.map((v, i) => D1(hd[i] - v)) as V3)).add(h.position), q2 = new THREE.Vector3(D1(hd[0] + a.hold.off[0]), D1(hd[1] + a.hold.off[1]), D1(hd[2] + a.hold.off[2])); h.position.lerpVectors(q1, q2, a.hold.k); h.rotateZ(-0.35 * a.hold.k); }
      if (a.fly) { const q1 = new THREE.Vector3(...(a.fly.from.map((v) => v / D_SCALE) as V3)), u = a.fly.k; h.position.lerpVectors(q1, h.position.clone(), u); h.position.y += (4 * a.fly.up * u * (1 - u)) / D_SCALE; h.rotateZ(-0.35 * (1 - u) + a.fly.spin * u); }
      if (a.nest) { W.two.hat.position.y = a.hatUp; h.add(W.two.hat); } if (a.puff) { W.two.cheeks.scale.setScalar(0.4 + 0.6 * a.puff); h.add(W.two.cheeks); } if (a.tip) { const v = new THREE.Vector3(...a.piv), q2 = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), a.tip); G.quaternion.copy(q2); G.position.copy(v).sub(v.clone().applyQuaternion(q2)); if (a.slide) G.position.add(new THREE.Vector3(...a.slide).divideScalar(D_SCALE)); } W.chars.add(G); return { G, g }; }); W.siteLight(W.chars, e); invalidate();
    return () => all.forEach(({ G, g }) => { W.chars.remove(G); disposeCharacter(g); }); });
  return null; };
/** captions: ONE word on screen at a time, yellow with a dark edge, at 67-75 % of the height */
const Captions: React.FC<{ map?: number[] }> = ({ map }) => {
  const f = useCurrentFrame(), F = map ? map[Math.min(f, map.length - 1)] : f; let i = -1; for (let k = 0; k < CAPTIONS.length; k++) if (F >= CAPTIONS[k].f0 - 1) i = k;
  if (i < 0) return null; const w = CAPTIONS[i], next = CAPTIONS[i + 1]; if (F >= (next && next.f0 - w.f1 < 14 ? next.f0 - 1 : w.f1 + 8)) return null;
  const pop = 1 + 0.12 * Math.max(0, 1 - (F - w.f0 + 1) / 4), size = Math.min(128, Math.floor(1250 / Math.max(1, w.t.length)));
  return <AbsoluteFill style={{ justifyContent: "flex-start", alignItems: "center", paddingTop: 1300, pointerEvents: "none" }}><div style={{ fontFamily: "Arial Black, Arial, sans-serif", fontSize: size, lineHeight: 1.1, fontWeight: 900, textTransform: "uppercase", color: "#ffd23a", WebkitTextStroke: "13px #2a1420", paintOrder: "stroke", transform: `scale(${pop})`, whiteSpace: "nowrap" }}>{w.t}</div></AbsoluteFill>; };
export type FilmProps = { captions?: boolean; audio?: boolean; /** key sheet: output frame i shows film frame map[i] */ map?: number[]; /** own camera for output frame i */ cams?: Shot[] };
export const Film: React.FC<FilmProps> = ({ captions = true, audio = true, map, cams }) => (
  <AbsoluteFill style={{ backgroundColor: "#cfe3f2" }}>
    <ThreeCanvas width={WIDTH} height={HEIGHT} shadows gl={{ antialias: true, stencil: false, powerPreference: "high-performance" }} camera={{ fov: 80, near: 0.05, far: 2500 }}><FilmInner map={map} cams={cams} /></ThreeCanvas>
    <AbsoluteFill style={{ background: "radial-gradient(ellipse 85% 75% at 50% 48%, rgba(0,0,0,0) 66%, rgba(40,20,30,0.2) 100%)", pointerEvents: "none" }} />
    {captions && <Captions map={map} />}
    {audio && !map && <Audio src={staticFile("tirador_sordo/voice_es.wav")} />}
  </AbsoluteFill>);

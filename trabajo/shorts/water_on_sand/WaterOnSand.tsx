// water_on_sand · THE COMPOSITIONS: the set still (stop 3) and the FILM (camera = shots.ts, acting = acting.ts, ropes = crew.ts).
//   npx remotion still shorts/water_on_sand/index.ts SetDawn out/set_dawn.png --frame=30 --scale=0.5 --gl=angle
//   npx remotion render shorts/water_on_sand/index.ts Film out/film.mp4 --frames=0-594 --scale=0.5 --gl=angle
// Order inside every frame: camera → light, ropes, wall, flags with that camera → the characters and what they carry.
import React, { useEffect, useLayoutEffect, useState, useMemo } from "react";
import { AbsoluteFill, Audio, continueRender, delayRender, staticFile, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { mountWorld } from "./world";
import { setCam, WIDTH, HEIGHT, type Shot } from "./layout";
import { filmCam, hourAt, placeAt, xfadeAt, contentFrame } from "./shots";
import { buildCharacter, disposeCharacter, type Env } from "../../kit/character/build";
import { actorsAt } from "./acting";
import { carryObject } from "./carry";
import { CAPTIONS } from "./captions_es";
import type { Hour } from "./lights";

/** a gentle S-curve (references/look_and_light.md §4): contrast up, saturation a touch down. Measured on the set still: contrast 14 → 19.3 */
export const GRADE = "contrast(1.5) saturate(0.74) brightness(1.01)";

const placeCam = (cam: THREE.PerspectiveCamera, s: Shot) => {
  cam.position.set(...s.pos); cam.up.set(0, 1, 0); cam.lookAt(new THREE.Vector3(...s.target)); cam.fov = s.fov; cam.near = 0.05; cam.far = 2500; cam.updateProjectionMatrix(); cam.updateMatrixWorld(); };

const useWorld = () => {
  const { scene, gl, advance } = useThree();
  const W = useMemo(() => mountWorld(scene, gl), [scene, gl]);
  const [handle] = useState(() => delayRender("skies and textures"));
  useEffect(() => { (async () => { try { await W.load(); } catch (e) { console.error(e); }
    advance(performance.now()); requestAnimationFrame(() => { advance(performance.now()); continueRender(handle); }); })(); }, [W, handle, advance]);
  return W;
};

// ---------------------------------------------------------------- the set alone (stop 3)
const SetInner: React.FC<{ hour: Hour }> = ({ hour }) => {
  const F = useCurrentFrame(), { camera } = useThree(), cam = camera as THREE.PerspectiveCamera, W = useWorld();
  placeCam(cam, setCam(F)); W.update(F, cam, { a: hour });
  return null;
};

// ---------------------------------------------------------------- the film
/** thumbnail only: thicker water, one tow rope left out of the way */
type Thumb = { water?: number; skipRope?: number };
/** index = force one shot (the outgoing shot of a cross-fade, drawn on a second canvas on top) */
const FilmInner: React.FC<{ map?: number[]; index?: number; cams?: Shot[]; thumb?: Thumb }> = ({ map, index, cams, thumb }) => {
  const f = useCurrentFrame(), F = map ? map[Math.min(f, map.length - 1)] : f;
  const { camera, invalidate } = useThree(), cam = camera as THREE.PerspectiveCamera, W = useWorld();
  placeCam(cam, cams?.[f] ?? filmCam(F, index));
  W.S.root.userData.skipRope = thumb?.skipRope;
  const place = placeAt(F, index), C = contentFrame(F), e = W.update(C, cam, { a: hourAt(F, index), place });
  W.S.groundJug.visible = false;   // the jug is in the man's hand
  useLayoutEffect(() => {
    // characters: one build per frame (pure function of the frame); camera and key light in the group's space (D)
    const camD = W.chars.worldToLocal(cam.position.clone());
    const env: Env = { cam: [camD.x, camD.y, camD.z], light: [e.character.key.dir[0], e.character.key.dir[1], e.character.key.dir[2]], shadow: e.character.shadow, shadowStrength: e.character.shadowStrength, shadowLength: e.character.shadowLength };
    const on = place === "D" ? [] : actorsAt(C), gs = on.map((a) => buildCharacter(a.pose(C), a.style, env)); gs.forEach((g) => W.chars.add(g));
    const held = on.flatMap((a) => a.carry(C)).map((c) => carryObject(c, thumb?.water).obj); held.forEach((o) => W.S.root.add(o));
    W.siteLight(W.chars, e); invalidate();
    return () => { gs.forEach((g) => { W.chars.remove(g); disposeCharacter(g); }); held.forEach((o) => { W.S.root.remove(o); o.traverse((q) => { const m = q as THREE.Mesh; if (m.isMesh) m.geometry.dispose(); }); }); };
  });
  return null;
};

/** word-by-word captions: the chunk being said, the current word in yellow; in the band at 67-75 % of the height */
const Captions: React.FC<{ map?: number[] }> = ({ map }) => {
  const f = useCurrentFrame(), F = map ? map[Math.min(f, map.length - 1)] : f;
  const i = CAPTIONS.findIndex((c, k) => F >= c[0].f0 - 2 && F < (CAPTIONS[k + 1] ? Math.min(CAPTIONS[k + 1][0].f0 - 2, c[c.length - 1].f1 + 12) : c[c.length - 1].f1 + 12));
  if (i < 0) return null; const line = CAPTIONS[i];
  return (
    <AbsoluteFill style={{ justifyContent: "flex-start", alignItems: "center", paddingTop: 1300, pointerEvents: "none" }}>
      <div style={{ maxWidth: 940, textAlign: "center", fontFamily: "Arial Black, Arial, sans-serif", fontSize: 84, lineHeight: 1.12, fontWeight: 900, textTransform: "uppercase" }}>
        {line.map((w, k) => { const on = F >= w.f0 && F < Math.max(w.f1, w.f0 + 4), shown = F >= w.f0 - 1;
          return <span key={k} style={{ color: on ? "#ffd23a" : "#ffffff", opacity: shown ? 1 : 0, WebkitTextStroke: "11px #2a1420", paintOrder: "stroke", margin: "0 17px",
            display: "inline-block", transform: `scale(${on ? 1.08 : 1})` }}>{w.t}</span>; })}
      </div>
    </AbsoluteFill>
  );
};

const Frame: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <AbsoluteFill style={{ backgroundColor: "#dfe3f0" }}>
    <AbsoluteFill style={{ filter: GRADE }}>
      <ThreeCanvas width={WIDTH} height={HEIGHT} shadows gl={{ antialias: true, stencil: false, powerPreference: "high-performance" }} camera={{ fov: 87.7, near: 0.05, far: 2500 }}>
        {children}
      </ThreeCanvas>
    </AbsoluteFill>
    {/* a soft dark vignette pulls the eye to the centre */}
    <AbsoluteFill style={{ background: "radial-gradient(ellipse 80% 70% at 50% 48%, rgba(0,0,0,0) 62%, rgba(40,20,30,0.22) 100%)", pointerEvents: "none" }} />
  </AbsoluteFill>
);

export const SetStill: React.FC<{ hour?: Hour }> = ({ hour = "dawn" }) => <Frame><SetInner hour={hour} /></Frame>;

export type FilmProps = { /** false = no captions (flaw_scan) */ captions?: boolean; /** false = silent */ audio?: boolean; /** contact sheet: output frame i shows film frame map[i] */ map?: number[]; /** thumbnails: own camera for output frame i */ cams?: Shot[]; thumb?: Thumb };
export const Film: React.FC<FilmProps> = ({ captions = true, audio = true, map, cams, thumb }) => <FilmBody captions={captions} audio={audio} map={map} cams={cams} thumb={thumb} />;
const FilmBody: React.FC<FilmProps> = ({ captions, audio, map, cams, thumb }) => {
  const f = useCurrentFrame(), F = map ? map[Math.min(f, map.length - 1)] : f, xf = xfadeAt(F);
  return (
  <AbsoluteFill>
    <Frame><FilmInner map={map} cams={cams} thumb={thumb} /></Frame>
    {/* cross-fade: the outgoing shot (its own light) on a second canvas, fading out over the incoming one */}
    {xf && <AbsoluteFill style={{ opacity: xf.k }}><Frame><FilmInner map={map} index={xf.prev} /></Frame></AbsoluteFill>}
    {captions && <Captions map={map} />}
    {audio && !map && <Audio src={staticFile("water_on_sand/voice_es.wav")} />}
  </AbsoluteFill>
  );
};

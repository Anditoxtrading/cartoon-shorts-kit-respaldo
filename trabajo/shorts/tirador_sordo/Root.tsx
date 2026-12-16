import React from "react";
import { Composition } from "remotion";
import { Film, STILLS, type FilmProps } from "./Film";
import { BLOCK1 } from "./shots";
import { DONE, FPS, WIDTH, HEIGHT } from "./layout";
const C = { component: Film, fps: FPS, width: WIDTH, height: HEIGHT };
const KEYS = [0, 20, 40, 52, 64, 74, 84, 96, 120, 146, 160, 172, 184, 196, 206, 220, 240, 262, 281, 300, 330, 350, 364, 380, 388, 404, 415, 424, 436, 450];
export const Root: React.FC = () => <>
  <Composition id="Stills" {...C} durationInFrames={STILLS.length} defaultProps={{ cams: STILLS, map: [0, 20, 100, 140], captions: false, audio: false }} />
  <Composition id="Keys" {...C} durationInFrames={KEYS.length} defaultProps={{ map: KEYS, captions: false, audio: false }} calculateMetadata={({ props }) => ({ durationInFrames: ((props as FilmProps).map ?? KEYS).length })} />
  <Composition id="Block1" {...C} durationInFrames={BLOCK1} defaultProps={{ captions: true, audio: true }} />
  <Composition id="Blocks" {...C} durationInFrames={DONE} defaultProps={{ captions: true, audio: true }} />
  <Composition id="Block1NoCaptions" {...C} durationInFrames={BLOCK1} defaultProps={{ captions: false, audio: false }} />
</>;

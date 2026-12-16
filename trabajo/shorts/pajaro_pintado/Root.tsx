// pajaro_pintado · the compositions Remotion can see.
import React from "react";
import { Composition } from "remotion";
import { Film, Final, type FilmProps } from "./PajaroPintado";
import { FPS, FRAMES, WIDTH, HEIGHT } from "./layout";
export const Root: React.FC = () => (<>
  <Composition id="Film" component={Film} durationInFrames={FRAMES} fps={FPS} width={WIDTH} height={HEIGHT} defaultProps={{ captions: true, audio: true } as FilmProps} />
  <Composition id="Keys" component={Film} durationInFrames={60} fps={FPS} width={WIDTH} height={HEIGHT} defaultProps={{ captions: true, audio: false, map: [0] } as FilmProps} calculateMetadata={({ props }) => ({ durationInFrames: Math.max(1, (props as FilmProps).map?.length ?? 1) })} />
  <Composition id="Final" component={Final} durationInFrames={FRAMES} fps={FPS} width={WIDTH} height={HEIGHT} />
</>);

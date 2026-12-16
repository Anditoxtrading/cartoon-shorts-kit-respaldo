// water_on_sand · the compositions Remotion can see.
import React from "react";
import { Composition } from "remotion";
import { SetStill, Film } from "./WaterOnSand";
import { FPS, WIDTH, HEIGHT, FRAMES } from "./layout";

/** contact sheet of block 1: one frame per key moment of every shot (render as an image sequence) */
export const KEYS_B1 = [0, 20, 30, 44, 60, 84, 90, 110, 140, 150, 175, 196, 200, 236, 270, 330, 400, 410, 470, 495, 530, 590];

/** block 2 contact sheet */
export const KEYS_B2 = [600, 609, 640, 680, 700, 715, 750, 780, 800, 820, 852, 870, 900, 930, 950, 1000, 1004, 1015, 1030, 1066, 1100, 1130];

/** block 3 contact sheet */
export const KEYS_B3 = [1135, 1146, 1153, 1162, 1192, 1208, 1216, 1226, 1250, 1265, 1292, 1305, 1321, 1332, 1350, 1376, 1396, 1404, 1430, 1446, 1458, 1486];

/** block 4 contact sheet */
export const KEYS_B4 = [1580, 1592, 1597, 1603, 1610, 1618, 1624, 1636, 1700, 1712, 1722, 1774, 1790, 1805, 1817, 1821];

export const Root: React.FC = () => (
  <>
    <Composition id="Film" component={Film} durationInFrames={FRAMES} fps={FPS} width={WIDTH} height={HEIGHT} defaultProps={{}} />
    <Composition id="FilmClean" component={Film} durationInFrames={FRAMES} fps={FPS} width={WIDTH} height={HEIGHT} defaultProps={{ captions: false }} />
    <Composition id="KeysB1" component={Film} durationInFrames={KEYS_B1.length} fps={FPS} width={WIDTH} height={HEIGHT} defaultProps={{ map: KEYS_B1 }} />
    <Composition id="KeysB2" component={Film} durationInFrames={KEYS_B2.length} fps={FPS} width={WIDTH} height={HEIGHT} defaultProps={{ map: KEYS_B2 }} />
    <Composition id="KeysB3" component={Film} durationInFrames={KEYS_B3.length} fps={FPS} width={WIDTH} height={HEIGHT} defaultProps={{ map: KEYS_B3 }} />
    <Composition id="KeysB4" component={Film} durationInFrames={KEYS_B4.length} fps={FPS} width={WIDTH} height={HEIGHT} defaultProps={{ map: KEYS_B4 }} />
    <Composition id="SetDawn" component={SetStill} durationInFrames={60} fps={FPS} width={WIDTH} height={HEIGHT} defaultProps={{ hour: "dawn" as const }} />
    <Composition id="SetNoon" component={SetStill} durationInFrames={60} fps={FPS} width={WIDTH} height={HEIGHT} defaultProps={{ hour: "noon" as const }} />
    <Composition id="SetGolden" component={SetStill} durationInFrames={60} fps={FPS} width={WIDTH} height={HEIGHT} defaultProps={{ hour: "golden" as const }} />
  </>
);

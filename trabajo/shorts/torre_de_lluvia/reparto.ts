// La lluvia que nadie le pagó · THE CAST: data only, from the kit's original sheet (CAPTAIN and DECKHAND of examples/pirate_ship).
// 2-4 big shapes each, at most one mark on the face, arms and legs the kit's ink strokes.
import type { Style3 } from "../../kit/character/build";
import type { Face } from "../../kit/character/skeleton";
import { CAPTAIN, DECKHAND } from "./cast";
import type { HatKind } from "./sombreros";

const SKIN = "#FFF3E3";
const base = { ...DECKHAND.style, skin: SKIN, skinShade: [0.9, 0.85, 0.83] as [number, number, number], hat: null as null }; // warm shade: the kit's bluish shade read lilac in the desert light
export type Who = { id: string; style: Style3; hat?: { kind: HatKind; color: string; band: string }; face: Face };

/** the rainmaker: thin, tobacco-brown suit open over a white shirt, mustard tie, bowler, mustache */
export const RAINMAKER: Who = { id: "rainmaker",
  style: { ...base, width: 0.94, size: 1.04, mark: { t: "mustache" }, hair: undefined, // the bowler covers the head; side hair would cover half the face when seen from the side
    clothes: [{ t: "plain", color: "#7a4a2c" }, { t: "open", s0: 0.5, s1: 1.28, a0: 0.05, a1: 0.24, inner: "#f6f1e6" }, { t: "panel", s0: 0.62, s1: 1.2, a: 0.07, color: "#e5a72a" },
      { t: "buttons", ang: 0.32, s0: 0.62, s1: 0.86, n: 2, r: 0.035, color: "#3a2416" }, { t: "band", s0: 0.0, s1: 0.2, color: "#4a3326" }] },
  hat: { kind: "bowler", color: "#3a2a22", band: "#1a120e" },
  face: { eyes: "moon", lid: 0.3, mouth: "smirk", mouthTilt: 0.12, brows: { ang: -0.08, height: 0.03 }, eyesY: -0.1 } }; // eyesY < 0 lifts the eyes clear of the mustache

/** the council chairman (the mocker): round, pearl-grey suit, red bow tie, bald with a few hairs */
export const CHAIRMAN: Who = { id: "chairman",
  style: { ...base, width: 1.2, hairs: 3, hair: undefined,
    clothes: [{ t: "plain", color: "#a8aeb6" }, { t: "open", s0: 0.55, s1: 1.25, a0: 0.12, a1: 0.2, inner: "#f7f3ea" }, { t: "band", s0: 1.12, s1: 1.2, color: "#d23a2c" },
      { t: "buttons", ang: 0.35, s0: 0.6, s1: 0.95, n: 3, r: 0.04, color: "#4c5058" }, { t: "buttons", ang: -0.35, s0: 0.6, s1: 0.95, n: 3, r: 0.04, color: "#4c5058" }] },
  face: { eyes: "O", mouth: "smile", brows: { ang: 0.05, height: 0.02 }, eyesY: 0.02 } };

/** a tall councillor in navy with a grey mustache */
export const NAVY: Who = { id: "navy",
  style: { ...base, width: 0.98, size: 1.08, mark: { t: "mustache" }, hair: { color: "#c9c6bd", theta: 0.8, vol: 0.12 },
    clothes: [{ t: "plain", color: "#26365e" }, { t: "open", s0: 0.55, s1: 1.28, a0: 0.06, a1: 0.22, inner: "#f2eee4" }, { t: "panel", s0: 0.66, s1: 1.2, a: 0.06, color: "#7d2a3a" }] },
  face: { eyes: "moon", lid: 0.4, mouth: "line", brows: { ang: -0.12, height: 0 }, eyesY: 0.03 } };

/** a short clerk in a green waistcoat with a visor */
export const CLERK: Who = { id: "clerk",
  style: { ...base, width: 1.06, size: 0.92, hair: { color: "#c45727", theta: 0.9, tufts: 4, vol: 0.12 },
    clothes: [{ t: "plain", color: "#f4efe2" }, { t: "band", s0: 0.3, s1: 1.05, color: "#3e7a4a" }, { t: "buttons", ang: 0, s0: 0.45, s1: 0.95, n: 4, r: 0.035, color: "#e8c25a" }] },
  hat: { kind: "visor", color: "#3d8f6a", band: "#2a2a2a" },
  face: { eyes: "O", mouth: "smile", eyesY: 0.02 } };

/** neighbours for the flood and the crowd under the tower */
export const NEIGHBOURS: Who[] = ["#e6b72c", "#c8402f", "#3f86b5", "#8a5bb0", "#3f9a6a"].map((color, j) => ({ id: "n" + j,
  style: { ...base, width: [1, 1.1, 0.95, 1.05, 1][j], hair: { color: ["#3a2418", "#7a4a26", "#2a1c18", "#6a3a22", "#1c1414"][j], theta: [1.05, 0.9, 0.95, 1.0, 0.88][j], tufts: [0, 2, 3, 0, 4][j], /* n1 was yellow with 5 tufts: it read as a crown */ vol: 0.12 },
    clothes: [{ t: "plain", color }, { t: "band", s0: 0.0, s1: 0.28, color: ["#4a3a6a", "#3a3a48", "#5a4030", "#2f2f3a", "#5a3a2a"][j] }, { t: "band", s0: 1.08, s1: 1.2, color: "#f6efe0" }] },
  face: { eyes: "O", mouth: "smile", eyesY: 0.02 } }));

export { CAPTAIN };

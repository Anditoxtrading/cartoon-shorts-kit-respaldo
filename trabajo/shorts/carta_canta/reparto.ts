// Carta canta · THE CAST: data only, from the kit's original sheet (DECKHAND base). 2-4 big shapes each, at most one mark on the
// face, arms and legs the kit's ink strokes with a round fist. Andean dress: the unku (a straight tunic) with a band of tocapu
// (woven squares, shown as two thin coloured bands). Spanish dress: doublet, shirt, felt hat or soft cap.
import type { Style3 } from "../../kit/character/build";
import type { Face } from "../../kit/character/skeleton";
import { DECKHAND } from "../torre_de_lluvia/cast";
import type { HatKind } from "./sombreros";

const SKIN = "#FFEEDC", BRONZE = "#F0CDA8";
const base = { ...DECKHAND.style, skin: SKIN, skinShade: [0.9, 0.86, 0.86] as [number, number, number], hat: null as null };
export type Who = { id: string; style: Style3; hat?: { kind: HatKind; color: string; band: string }; face: Face };
const hair = (color: string, theta = 0.72, tufts = 0) => ({ color, theta, tufts, vol: 0.1 });

/** the clever porter (he hides the letter): tall and thin, a red unku with a yellow-and-black tocapu band, a woven headband */
export const LISTO: Who = { id: "listo",
  style: { ...base, skin: BRONZE, width: 0.92, size: 1.02, hair: hair("#16110e", 0.5, 0),
    clothes: [{ t: "plain", color: "#c8342a" }, { t: "band", s0: 0.5, s1: 0.6, color: "#f2c230" }, { t: "band", s0: 0.53, s1: 0.57, color: "#1e1612" }, { t: "band", s0: 0.03, s1: 0.09, color: "#f2c230" }] },
  hat: { kind: "llauto", color: "#e8b02a", band: "#1e1612" },
  face: { eyes: "moon", lid: 0.35, mouth: "smirk", mouthTilt: 0.18, brows: { ang: 0.08, height: 0.06 }, eyesY: 0.0 } };

/** the fearful porter (he laughs first, then doubts): short and round, a teal unku with a white band, a knitted cap with ear flaps */
export const MIEDOSO: Who = { id: "miedoso",
  style: { ...base, skin: BRONZE, width: 1.24, size: 0.9, hair: hair("#16110e", 0.7),
    clothes: [{ t: "plain", color: "#1f8a86" }, { t: "band", s0: 0.36, s1: 0.44, color: "#f4efe2" }, { t: "band", s0: 0.03, s1: 0.09, color: "#f4efe2" }] },
  hat: { kind: "chullo", color: "#e2572e", band: "#f2d040" },
  face: { eyes: "O", mouth: "smile", eyesY: 0.02 } };

/** the foreman of the hacienda: Spanish, short black beard (the mark), wide brown felt hat, leather doublet over a white shirt */
export const CAPATAZ: Who = { id: "capataz",
  style: { ...base, width: 1.1, size: 1.04, mark: { t: "mustache" }, hair: hair("#1a1210", 0.7, 2),
    clothes: [{ t: "plain", color: "#7a4a26" }, { t: "open", s0: 0.4, s1: 1.28, a0: 0.08, a1: 0.24, inner: "#f4efe4" }, { t: "band", s0: 0.36, s1: 0.42, color: "#2a1a10" }, { t: "buttons", ang: 0.0, s0: 0.5, s1: 0.9, n: 3, r: 0.035, color: "#d8b25a" }] },
  hat: { kind: "sombrero", color: "#5a3e26", band: "#1e1612" },
  face: { eyes: "moon", lid: 0.42, mouth: "line", brows: { ang: -0.18, height: 0.0 }, eyesY: 0.0 } };

/** the patron: an old Spanish conquistador, white pointed moustache (the mark), black doublet with a white collar, a soft black cap */
export const PATRON: Who = { id: "patron",
  style: { ...base, width: 1.26, size: 1.06, mark: { t: "mustache" }, hair: hair("#e4ded4", 0.5, 2),
    clothes: [{ t: "plain", color: "#1e1c26" }, { t: "band", s0: 1.12, s1: 1.28, color: "#f6f2ea" }, { t: "buttons", ang: 0.0, s0: 0.45, s1: 1.0, n: 5, r: 0.03, color: "#d8b25a" }, { t: "band", s0: 0.03, s1: 0.09, color: "#6a1e24" }] },
  hat: { kind: "gorra", color: "#16141a", band: "#6a1e24" },
  face: { eyes: "moon", lid: 0.4, mouth: "line", brows: { ang: -0.1, height: 0.02 }, eyesY: 0.0 } };

/** the patron's servant (patio), two field hands (hacienda), Lima street people */
export const CRIADO: Who = { id: "criado",
  style: { ...base, skin: BRONZE, width: 1.0, size: 0.96, hair: hair("#16110e", 0.66),
    clothes: [{ t: "plain", color: "#ece2cc" }, { t: "band", s0: 0.38, s1: 0.44, color: "#4a6ab8" }] },
  face: { eyes: "O", mouth: "line", eyesY: 0.02 } };
export const PEONES: Who[] = [
  { id: "peon0", style: { ...base, skin: BRONZE, width: 1.06, size: 0.98, hair: hair("#16110e", 0.7), clothes: [{ t: "plain", color: "#d89a2a" }, { t: "band", s0: 0.5, s1: 0.57, color: "#7a2a1e" }] }, hat: { kind: "petasos", color: "#e0c888", band: "#7a2a1e" }, face: { eyes: "O", mouth: "smile", eyesY: 0.02 } },
  { id: "peon1", style: { ...base, skin: BRONZE, width: 0.96, size: 1.0, mark: { t: "mustache" }, hair: hair("#16110e", 0.7, 2), clothes: [{ t: "plain", color: "#6a4a9a" }, { t: "band", s0: 0.5, s1: 0.57, color: "#f2c230" }] }, face: { eyes: "arc", mouth: "smile", eyesY: 0.02 } },
];
export const VECINOS: Who[] = [
  { id: "v0", style: { ...base, skin: BRONZE, width: 1.1, size: 0.95, hair: hair("#16110e", 0.66), clothes: [{ t: "plain", color: "#2a6aa8" }, { t: "band", s0: 0.04, s1: 0.11, color: "#f2ead8" }] }, hat: { kind: "veil", color: "#f2ead8", band: "#c8342a" }, face: { eyes: "O", mouth: "o", eyesY: 0.02 } },
  { id: "v1", style: { ...base, width: 1.0, size: 1.0, hair: hair("#3a2418", 0.7, 1), clothes: [{ t: "plain", color: "#3a6a3a" }, { t: "open", s0: 0.4, s1: 1.28, a0: 0.08, a1: 0.24, inner: "#f4efe4" }] }, hat: { kind: "sombrero", color: "#2a2420", band: "#8a2a2a" }, face: { eyes: "moon", lid: 0.3, mouth: "smile", eyesY: 0.0 } },
  { id: "v2", style: { ...base, skin: BRONZE, width: 1.16, size: 0.92, hair: hair("#16110e", 0.7), clothes: [{ t: "plain", color: "#b8443a" }, { t: "band", s0: 0.36, s1: 0.42, color: "#f2c230" }] }, face: { eyes: "arc", mouth: "smile", eyesY: 0.02 } },
];

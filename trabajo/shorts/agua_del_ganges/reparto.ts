// El agua del Ganges · THE CAST: data only, from the kit's original sheet (DECKHAND base). 2-4 big shapes each, at most one mark on the
// face, arms and legs the kit's ink strokes with a round fist. Rajasthan 1902: a long white angarkha (a coat tied at the side) with a
// red sash, saffron shawls, red turbans; Bombay water carriers with a leather bag; English sailors in navy jerseys.
import type { Style3 } from "../../kit/character/build";
import type { Face } from "../../kit/character/skeleton";
import { DECKHAND } from "../torre_de_lluvia/cast";
import type { HatKind } from "./sombreros";

const SKIN = "#F2D2B4", SKIN_EN = "#FFEDE2";
const base = { ...DECKHAND.style, skin: SKIN, skinShade: [0.88, 0.82, 0.84] as [number, number, number], hat: null as null };
export type Who = { id: string; style: Style3; hat?: { kind: HatKind; color: string; band: string }; face: Face };
const hair = (color: string, theta = 0.72, tufts = 0) => ({ color, theta, tufts, vol: 0.1 });

/** THE KING: big and round, a white angarkha down to the shins with a red sash and gold trim, a pearl necklace (a band of white dots
 *  painted as a pale band), a saffron safa with a ruby brooch and a white plume, a big upturned moustache (the mark). Calm and dignified. */
export const REY: Who = { id: "rey",
  style: { ...base, width: 1.34, size: 1.0, mark: { t: "mustache" }, hair: hair("#16100c", 0.62),
    clothes: [{ t: "plain", color: "#f6f1e6" }, { t: "band", s0: 0.46, s1: 0.6, color: "#c8202e" }, { t: "band", s0: 0.03, s1: 0.09, color: "#d8a838" }, { t: "band", s0: 1.0, s1: 1.07, color: "#f8f4f0" }, { t: "band", s0: 1.12, s1: 1.18, color: "#d8a838" }],
    coatTail: { color: "#f3ede0", lining: "#d8a838", length: 1.35 } },
  hat: { kind: "safa", color: "#f29a1c", band: "#e8601a" },
  face: { eyes: "moon", lid: 0.4, mouth: "smile", brows: { ang: -0.04, height: 0.04 }, eyesY: 0.0 } };

/** the three sages: shaved heads (bald with a few hairs: the tuft), saffron and white shawls; the old one with a white beard look (white hair) */
const sage = (id: string, width: number, shawl: string, under: string, hairs: number, size = 1.0): Who => ({ id,
  style: { ...base, width, size, hairs: 0, hair: hairs > 2 ? hair("#e8e4dc", 0.5) : undefined, clothes: [{ t: "plain", color: under }, { t: "open", s0: 0.5, s1: 1.28, a0: 0.3, a1: 0.05, inner: shawl }, { t: "band", s0: 0.03, s1: 0.1, color: shawl }] },
  face: { eyes: "moon", lid: 0.45, mouth: "line", brows: { ang: 0.1, height: 0.04 }, eyesY: 0.0 } });
export const SABIOS: Who[] = [sage("viejo", 1.0, "#e87a18", "#f4efe4", 3, 0.96), sage("s1", 1.18, "#d8501a", "#f0e2c8", 2), sage("s2", 0.94, "#f0b030", "#f6f2ea", 4, 0.98)];

/** the servants: white kurta, small red turbans */
const servant = (id: string, width: number, coat: string, sash: string, turban: string, size = 0.96): Who => ({ id,
  style: { ...base, width, size, hair: hair("#16100c", 0.7), clothes: [{ t: "plain", color: coat }, { t: "band", s0: 0.46, s1: 0.55, color: sash }] },
  hat: { kind: "pagri", color: turban, band: "#f2c230" }, face: { eyes: "O", mouth: "line", eyesY: 0.02 } });
export const SIRVIENTES: Who[] = [servant("sv0", 1.04, "#f4efe4", "#c8202e", "#d8282a"), servant("sv1", 1.14, "#efe6d4", "#2a6aa8", "#e2402a", 0.94),
  servant("sv2", 0.98, "#f6f2ea", "#2f8a5a", "#c8202e"), servant("sv3", 1.1, "#ece2cc", "#c8202e", "#f29a1c", 0.95), servant("sv4", 1.0, "#f4efe4", "#7a3a8a", "#d8282a"), servant("sv5", 1.08, "#efe6d4", "#c8202e", "#e2402a", 0.97)];

/** the water carriers (bhishti): bare-armed brown vest over a white dhoti, a white cap; the leather bag is a prop */
const bhishti = (id: string, width: number, vest: string, size = 0.94): Who => ({ id,
  style: { ...base, width, size, skinShade: [0.84, 0.78, 0.8], hair: hair("#16100c", 0.7, 1), clothes: [{ t: "plain", color: "#efe8da" }, { t: "open", s0: 0.55, s1: 1.28, a0: 0.18, a1: 0.12, inner: "#efe8da" }, { t: "band", s0: 0.55, s1: 1.28, color: vest }, { t: "band", s0: 0.46, s1: 0.53, color: "#8a5a32" }] },
  hat: { kind: "topi", color: "#f6f2ea", band: "#d8d0c0" }, face: { eyes: "O", mouth: "smile", eyesY: 0.02 } });
export const AGUADORES: Who[] = [bhishti("bh0", 1.05, "#6a4a2e"), bhishti("bh1", 1.15, "#5a3e28", 0.92), bhishti("bh2", 0.98, "#7a5434"), bhishti("bh3", 1.1, "#4e3622", 0.95)];

/** English sailors: navy jerseys, white caps, a pale English skin */
const sailor = (id: string, width: number, size = 1.0): Who => ({ id,
  style: { ...base, width, size, skin: SKIN_EN, skinShade: [0.9, 0.86, 0.88], hair: hair("#7a4a26", 0.72, 1), clothes: [{ t: "plain", color: "#22325a" }, { t: "band", s0: 1.02, s1: 1.14, color: "#f4f4f4" }, { t: "band", s0: 0.46, s1: 0.53, color: "#14100e" }] },
  hat: { kind: "gorra", color: "#f6f6f2", band: "#16182a" }, face: { eyes: "O", mouth: "line", eyesY: 0.02 } });
export const MARINEROS: Who[] = [sailor("m0", 1.1), sailor("m1", 1.22, 1.04), sailor("m2", 0.98, 0.97)];

/** the ship's cook: white jacket and apron, a tall toque, red cheeks of indignation come from the face */
export const COCINERO: Who = { id: "cook", style: { ...base, width: 1.28, size: 1.0, skin: SKIN_EN, skinShade: [0.9, 0.86, 0.88], hair: hair("#a8582a", 0.72, 1),
  clothes: [{ t: "plain", color: "#f8f6f0" }, { t: "band", s0: 0.03, s1: 0.62, color: "#e8e4da" }, { t: "band", s0: 0.62, s1: 0.68, color: "#2a3a6a" }] },
  hat: { kind: "chef", color: "#fbfaf6", band: "#ece8de" }, face: { eyes: "O", mouth: "line", eyesY: 0.02 } };
/** London: gentlemen in dark frock coats and top hats, ladies in pale dresses with flowered hats, guardsmen in scarlet with bearskins, a waiter */
const gent = (id: string, coat: string, vest: string, width: number, size = 1.0, hairC = "#6a4a2a"): Who => ({ id,
  style: { ...base, width, size, skin: SKIN_EN, skinShade: [0.9, 0.86, 0.88], hair: hair(hairC, 0.7), clothes: [{ t: "plain", color: coat }, { t: "open", s0: 0.55, s1: 1.28, a0: 0.25, a1: 0.1, inner: vest }, { t: "band", s0: 1.12, s1: 1.2, color: "#f6f6f2" }] },
  hat: { kind: "copa", color: "#18181c", band: "#2a2a30" }, face: { eyes: "O", mouth: "line", eyesY: 0.02 } });
export const INGLESES: Who[] = [gent("g0", "#22222a", "#8a7a6a", 1.1), gent("g1", "#2a3040", "#c8b898", 1.22, 1.04, "#3a2a1a"), gent("g2", "#3a2a24", "#e8e0d0", 1.0, 0.97, "#b8803a"), gent("g3", "#1e2a24", "#a83a2a", 1.16, 1.0, "#8a8a8a")];
const lady = (id: string, dress: string, hatC: string, width: number, size = 0.96): Who => ({ id,
  style: { ...base, width, size, skin: SKIN_EN, skinShade: [0.9, 0.86, 0.88], hair: hair("#8a5a2a", 0.62), clothes: [{ t: "plain", color: dress }, { t: "band", s0: 0.5, s1: 0.56, color: "#f8f4f0" }], coatTail: { color: dress, length: 1.4 } },
  hat: { kind: "flores", color: hatC, band: "#c8202e" }, face: { eyes: "moon", lid: 0.4, mouth: "smile", eyesY: 0.02 } });
export const DAMAS: Who[] = [lady("l0", "#e8d0e0", "#f2e2b8", 1.06), lady("l1", "#c8d8ec", "#f6f0e2", 1.12), lady("l2", "#f0e4c8", "#e8c890", 1.0)];
export const GUARDIAS: Who[] = [0, 1].map((i) => ({ id: `gd${i}`, style: { ...base, width: 1.04 + 0.06 * i, size: 1.02, skin: SKIN_EN, skinShade: [0.9, 0.86, 0.88] as [number, number, number],
  clothes: [{ t: "plain", color: "#c8202a" }, { t: "band", s0: 0.46, s1: 0.53, color: "#f4f2ec" }, { t: "band", s0: 0.03, s1: 0.4, color: "#16182a" }] },
  hat: { kind: "piel" as HatKind, color: "#121214", band: "#c8a040" }, face: { eyes: "moon", lid: 0.5, mouth: "line", eyesY: 0.0 } }));
export const CAMARERO: Who = { id: "waiter", style: { ...base, width: 1.0, size: 1.0, skin: SKIN_EN, skinShade: [0.9, 0.86, 0.88], hair: hair("#2a1a12", 0.58),
  clothes: [{ t: "plain", color: "#16161a" }, { t: "open", s0: 0.55, s1: 1.28, a0: 0.3, a1: 0.12, inner: "#f8f8f4" }, { t: "band", s0: 1.1, s1: 1.16, color: "#16161a" }], coatTail: { color: "#16161a", length: 0.9 } },
  face: { eyes: "moon", lid: 0.45, mouth: "line", brows: { ang: -0.1, height: 0.03 }, eyesY: 0.0 } };

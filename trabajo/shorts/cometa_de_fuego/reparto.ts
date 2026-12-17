// Cometa de fuego · THE CAST: data only, from the kit's original sheet (DECKHAND base). 2-4 big shapes each, at most one mark on the
// face, arms and legs the kit's ink strokes with a round fist. Silla dress: wrap-front robes (jeogori-like) with a band at the collar
// and the hem, lamellar armour shown as rows of thin dark bands, a cape as the coat tail.
import type { Style3 } from "../../kit/character/build";
import type { Face } from "../../kit/character/skeleton";
import { DECKHAND } from "../torre_de_lluvia/cast";
import type { HatKind } from "./sombreros";

const SKIN = "#FFF0E2";
const base = { ...DECKHAND.style, skin: SKIN, skinShade: [0.9, 0.86, 0.88] as [number, number, number], hat: null as null };
export type Who = { id: string; style: Style3; hat?: { kind: HatKind; color: string; band: string }; face: Face };
const hair = (color: string, theta = 0.72, tufts = 0) => ({ color, theta, tufts, vol: 0.1 });
/** rows of lamellae: thin dark bands every 0.16 D between s0 and s1 */
const lamellae = (s0: number, s1: number, color: string) => Array.from({ length: Math.floor((s1 - s0) / 0.16) }, (_, i) => ({ t: "band" as const, s0: s0 + i * 0.16, s1: s0 + i * 0.16 + 0.035, color }));

/** THE GENERAL: tall and lean, grey-blue lamellar armour with red cords and a gold belt, a maroon cape, an iron helmet with a red
 *  plume (open in front), a thin moustache (the mark). Calm half smile. */
export const GENERAL: Who = { id: "general",
  style: { ...base, width: 0.94, size: 1.07, mark: { t: "mustache" }, hair: hair("#14100e", 0.6),
    clothes: [{ t: "plain", color: "#5c6a7c" }, ...lamellae(0.18, 1.1, "#38424f"), { t: "band", s0: 0.5, s1: 0.6, color: "#d8a838" }, { t: "band", s0: 0.03, s1: 0.11, color: "#b8282a" }, { t: "band", s0: 1.12, s1: 1.26, color: "#b8282a" }],
    coatTail: { color: "#7a1e2a", lining: "#b8282a", length: 1.25 } },
  hat: { kind: "casco", color: "#4a5464", band: "#c8282a" },
  face: { eyes: "moon", lid: 0.38, mouth: "smirk", mouthTilt: 0.15, brows: { ang: -0.05, height: 0.03 }, eyesY: 0.0 } };

/** THE QUEEN: a jade-green wrap robe over a white under-robe, gold bands at the collar and the hem, a long jade train, the Silla gold
 *  crown. Serious; pale in rows 7-9. */
export const REINA: Who = { id: "reina",
  style: { ...base, width: 1.0, size: 1.0, hair: hair("#14100e", 0.55),
    clothes: [{ t: "plain", color: "#2a8466" }, { t: "open", s0: 0.55, s1: 1.28, a0: 0.04, a1: 0.2, inner: "#f6f2ea" }, { t: "band", s0: 0.03, s1: 0.12, color: "#e8b838" }, { t: "band", s0: 0.5, s1: 0.56, color: "#c8282a" }],
    coatTail: { color: "#24735a", lining: "#e8b838", length: 1.45 } },
  hat: { kind: "corona", color: "#e8b838", band: "#2f9a6a" },
  face: { eyes: "moon", lid: 0.35, mouth: "line", brows: { ang: 0.04, height: 0.04 }, eyesY: 0.0 } };

/** THE REBEL CHIEF: broad, brown leather armour, a grey wolf-fur band at the shoulders (painted: a 3D collar hid his face from above), a topknot with a red band, a thick black moustache (the mark). */
export const JEFE: Who = { id: "jefe",
  style: { ...base, width: 1.3, size: 1.06, mark: { t: "mustache" }, hair: hair("#14100e", 0.65, 2),
    clothes: [{ t: "plain", color: "#6a4428" }, ...lamellae(0.2, 0.9, "#3e2616"), { t: "band", s0: 0.48, s1: 0.58, color: "#2a1a10" }, { t: "band", s0: 0.03, s1: 0.1, color: "#16141a" }, { t: "band", s0: 1.02, s1: 1.3, color: "#9a8e7c" }] },
  hat: { kind: "mono", color: "#14100e", band: "#b8282a" },
  face: { eyes: "moon", lid: 0.3, mouth: "teeth", brows: { ang: -0.25, height: 0.0 }, eyesY: 0.0 } };

/** the queen's guards: grey-blue armour like the general's but plainer, leather caps */
const guard = (id: string, width: number, coat: string, band: string): Who => ({ id,
  style: { ...base, width, size: 1.0, hair: hair("#14100e", 0.7), clothes: [{ t: "plain", color: coat }, ...lamellae(0.2, 1.0, "#3a4454"), { t: "band", s0: 0.5, s1: 0.58, color: band }] },
  hat: { kind: "gorro", color: "#4a3424", band: "#b8282a" }, face: { eyes: "O", mouth: "line", eyesY: 0.02 } });
export const GUARDIAS: Who[] = [guard("g0", 1.06, "#607084", "#b8282a"), guard("g1", 1.16, "#56667a", "#d8a838"), guard("g2", 0.98, "#667688", "#b8282a")];

/** the rebel soldiers: ochre and brown padded coats, headbands or caps */
const rebel = (id: string, width: number, coat: string, band: string, hat: HatKind, hatC: string): Who => ({ id,
  style: { ...base, width, size: 1.0, hair: hair("#14100e", 0.7, 1), clothes: [{ t: "plain", color: coat }, { t: "band", s0: 0.46, s1: 0.56, color: band }, { t: "band", s0: 0.03, s1: 0.09, color: band }] },
  hat: { kind: hat, color: hatC, band: "#2a1a10" }, face: { eyes: "O", mouth: "laugh", mouthOpen: 0.6, eyesY: 0.02 } });
export const REBELDES: Who[] = [rebel("r0", 1.1, "#a8763a", "#3a2414", "cinta", "#16141a"), rebel("r1", 1.2, "#7a5a32", "#16141a", "gorro", "#5a3a22"), rebel("r2", 0.98, "#8e4a2a", "#e8c060", "cinta", "#e8c060"), rebel("r3", 1.04, "#9a8858", "#3a2414", "cinta", "#b8282a")];

/** the servants (white hemp), the court lady (pale yellow), the messengers (red), the villagers */
export const CRIADOS: Who[] = [
  { id: "c0", style: { ...base, width: 1.04, size: 0.98, hair: hair("#14100e", 0.7), clothes: [{ t: "plain", color: "#ece6d8" }, { t: "band", s0: 0.48, s1: 0.55, color: "#6a6a72" }] }, hat: { kind: "cinta", color: "#f4f0e6", band: "#c8c0b0" }, face: { eyes: "O", mouth: "line", eyesY: 0.02 } },
  { id: "c1", style: { ...base, width: 1.14, size: 0.94, hair: hair("#14100e", 0.7, 1), clothes: [{ t: "plain", color: "#e4dccb" }, { t: "band", s0: 0.48, s1: 0.55, color: "#8a5a3a" }] }, face: { eyes: "arc", mouth: "smile", eyesY: 0.02 } },
];
export const DAMA: Who = { id: "dama", style: { ...base, width: 0.96, size: 0.95, hair: hair("#14100e", 0.6),
  clothes: [{ t: "plain", color: "#f0cf6a" }, { t: "open", s0: 0.55, s1: 1.28, a0: 0.04, a1: 0.2, inner: "#f6f2ea" }, { t: "band", s0: 0.03, s1: 0.12, color: "#c8342a" }] },
  hat: { kind: "mono", color: "#14100e", band: "#c8342a" }, face: { eyes: "O", mouth: "o", eyesY: 0.02 } };
export const MENSAJEROS: Who[] = [
  { id: "m0", style: { ...base, width: 0.95, size: 0.98, hair: hair("#14100e", 0.7), clothes: [{ t: "plain", color: "#c8342a" }, { t: "band", s0: 0.46, s1: 0.54, color: "#f2c230" }] }, hat: { kind: "cinta", color: "#f2c230", band: "#c8342a" }, face: { eyes: "O", mouth: "laugh", mouthOpen: 0.8, eyesY: 0.02 } },
  { id: "m1", style: { ...base, width: 1.05, size: 0.96, hair: hair("#14100e", 0.7, 1), clothes: [{ t: "plain", color: "#2a64a8" }, { t: "band", s0: 0.46, s1: 0.54, color: "#f2c230" }] }, hat: { kind: "cinta", color: "#f2c230", band: "#2a64a8" }, face: { eyes: "O", mouth: "laugh", mouthOpen: 0.8, eyesY: 0.02 } },
];
export const ALDEANOS: Who[] = [
  { id: "abuela", style: { ...base, width: 1.1, size: 0.88, hair: hair("#d8d4d0", 0.6), clothes: [{ t: "plain", color: "#7a5a46" }, { t: "band", s0: 0.03, s1: 0.1, color: "#ece6d8" }] }, hat: { kind: "cinta", color: "#ece6d8", band: "#ece6d8" }, face: { eyes: "arc", mouth: "o", eyesY: 0.02 } },
  { id: "nino", style: { ...base, width: 1.0, size: 0.68, hair: hair("#14100e", 0.75, 1), clothes: [{ t: "plain", color: "#3a7ab8" }, { t: "band", s0: 0.4, s1: 0.48, color: "#f2c230" }] }, face: { eyes: "O", mouth: "o", eyesY: 0.02 } },
];

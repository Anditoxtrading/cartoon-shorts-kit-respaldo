// Los elefantes de Metelo · THE CAST: data only, from the kit's original sheet (DECKHAND base). 2-4 big shapes each, at most one mark
// on the face, arms and legs the kit's ink strokes with a round fist. Rome about 250 BC: red tunics, bronze, the general's red cloak;
// Sicilian Greeks in undyed and green tunics; Carthaginian elephant keepers in purple.
import type { Style3 } from "../../kit/character/build";
import type { Face } from "../../kit/character/skeleton";
import { DECKHAND } from "../torre_de_lluvia/cast";
import type { HatKind } from "./sombreros";

const SKIN = "#F6DCC4", SKIN_D = "#E8C0A0";
const base = { ...DECKHAND.style, skin: SKIN, skinShade: [0.88, 0.82, 0.84] as [number, number, number], hat: null as null };
export type Who = { id: string; style: Style3; hat?: { kind: HatKind; color: string; band: string }; face: Face };
const hair = (color: string, theta = 0.72, tufts = 0) => ({ color, theta, tufts, vol: 0.1 });
const BRONZE = "#c89848";

/** THE GENERAL (the consul): square and sure of himself; a bronze cuirass over a red tunic, a long red cloak, a bronze helmet with a
 *  red transverse crest (it reads from the front). Clean-shaven: no mark. */
export const GENERAL: Who = { id: "general",
  style: { ...base, width: 1.22, size: 1.04, hair: hair("#3a2416", 0.6),
    clothes: [{ t: "plain", color: "#c8282e" }, { t: "band", s0: 0.5, s1: 1.18, color: BRONZE }, { t: "ribs", s0: 0.62, s1: 1.05, n: 3, color: "#8a6428" }, { t: "band", s0: 0.44, s1: 0.52, color: "#6a3a1e" }, { t: "band", s0: 0.03, s1: 0.2, color: "#b8202a" }],
    coatTail: { color: "#b81e26", lining: "#8a141a", length: 1.4 } },
  hat: { kind: "cresta", color: BRONZE, band: "#d8282e" },
  face: { eyes: "moon", lid: 0.42, mouth: "smirk", brows: { ang: -0.06, height: 0.04 }, eyesY: 0.0 } };

/** the legionaries: red tunic, a bronze breastplate band, a leather belt, a bronze helmet with cheek guards (open in front) */
const legion = (id: string, width: number, size = 1.0, tunic = "#c03028", hairC = "#2a1a10"): Who => ({ id,
  style: { ...base, width, size, skin: id.charCodeAt(id.length - 1) % 3 === 0 ? SKIN_D : SKIN, hair: hair(hairC, 0.7),
    clothes: [{ t: "plain", color: tunic }, { t: "band", s0: 0.62, s1: 1.12, color: "#b88a48" }, { t: "band", s0: 0.44, s1: 0.53, color: "#5a3a20" }, { t: "panel", s0: 0.12, s1: 0.44, a: 0.25, color: "#6a4228" }] },
  hat: { kind: "galea", color: BRONZE, band: "#6a4a24" }, face: { eyes: "O", mouth: "line", eyesY: 0.02 } });
export const LEGION: Who[] = Array.from({ length: 40 }, (_, i) => legion(`lg${i}`, 0.98 + ((i * 37) % 7) * 0.05, 0.95 + ((i * 53) % 5) * 0.025, ["#c03028", "#b82a24", "#c8382c", "#a8282a"][i % 4], ["#2a1a10", "#5a3a1e", "#1a120c", "#7a4a26"][i % 4]));

/** the old fisherman: grey beard look (white hair), faded blue tunic, a straw hat open in front */
export const MARINERO: Who = { id: "marinero",
  style: { ...base, width: 1.08, size: 0.94, skin: SKIN_D, skinShade: [0.84, 0.78, 0.8], hair: hair("#e8e4dc", 0.55, 2), mark: { t: "mustache" },
    clothes: [{ t: "plain", color: "#5a7a98" }, { t: "band", s0: 0.44, s1: 0.5, color: "#8a6a3a" }, { t: "panel", s0: 0.1, s1: 0.44, a: 0.3, color: "#4a6a88" }] },
  hat: { kind: "paja", color: "#e0c070", band: "#8a5a2a" },
  face: { eyes: "moon", lid: 0.55, mouth: "smirk", brows: { ang: 0.12, height: 0.05 }, eyesY: 0.0 } };

/** merchants: undyed or green tunics, an apron, a felt cap */
const merchant = (id: string, width: number, tunic: string, apron: string, cap: string, size = 0.96): Who => ({ id,
  style: { ...base, width, size, hair: hair("#2a1a10", 0.7, 1), clothes: [{ t: "plain", color: tunic }, { t: "panel", s0: 0.08, s1: 0.75, a: 0.4, color: apron }, { t: "band", s0: 0.44, s1: 0.5, color: "#6a4a2a" }] },
  hat: { kind: "pileo", color: cap, band: "#5a3a20" }, face: { eyes: "O", mouth: "smile", eyesY: 0.02 } });
export const MERCADERES: Who[] = [merchant("mc0", 1.4, "#e8dcc0", "#c8b088", "#8a5a3a", 0.98), merchant("mc1", 1.08, "#6a8a4a", "#e8dcc0", "#c86a2a"), merchant("mc2", 1.0, "#d8c8a0", "#8a6a4a", "#4a6a8a", 0.94)];

/** the elephant keepers (Carthaginian prisoners): purple tunic, a low cloth cap */
const keeper = (id: string, width: number, size = 0.95): Who => ({ id,
  style: { ...base, width, size, skin: "#D8A888", skinShade: [0.82, 0.76, 0.8], hair: hair("#16100c", 0.7, 1), clothes: [{ t: "plain", color: "#6a2a6a" }, { t: "band", s0: 0.44, s1: 0.52, color: "#e8c050" }] },
  hat: { kind: "pileo", color: "#e8dcc8", band: "#6a2a6a" }, face: { eyes: "O", mouth: "line", eyesY: 0.02 } });
export const CUIDADORES: Who[] = [keeper("cu0", 1.02), keeper("cu1", 1.12, 0.93)];

/** the Italian peasants on the shore (row 20): brown and ochre tunics, one child */
const peasant = (id: string, width: number, tunic: string, size = 0.94, hairC = "#3a2414"): Who => ({ id,
  style: { ...base, width, size, skin: id.endsWith("1") || id.endsWith("4") ? SKIN_D : SKIN, hair: hair(hairC, 0.68, 1), clothes: [{ t: "plain", color: tunic }, { t: "band", s0: 0.44, s1: 0.5, color: "#5a3a20" }] },
  face: { eyes: "O", mouth: "o", eyesY: 0.02 } });
export const CAMPESINOS: Who[] = [peasant("cp0", 1.1, "#8a6a42"), peasant("cp1", 1.0, "#b8904a", 0.92, "#1a120c"), peasant("cp2", 1.2, "#6a5a3a", 0.97), peasant("cp3", 0.95, "#a87a4a", 0.7, "#5a3a1e"), peasant("cp4", 1.05, "#7a6a4a"), peasant("cp5", 1.0, "#c0a070", 0.95, "#e8e4dc")];

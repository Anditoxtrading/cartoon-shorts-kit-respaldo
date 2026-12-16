// La torre del barro · THE CAST: data only, from the kit's original sheet (DECKHAND base). 2-4 big shapes each, at most one mark on
// the face, arms and legs the kit's ink strokes. Greek dress: a chiton (plain) with a coloured hem, a mantle shown as an open garment.
import type { Style3 } from "../../kit/character/build";
import type { Face } from "../../kit/character/skeleton";
import { DECKHAND } from "../torre_de_lluvia/cast";
import type { HatKind } from "./sombreros";

const SKIN = "#FFEEDC", TAN = "#F6DCC0";
const base = { ...DECKHAND.style, skin: SKIN, skinShade: [0.9, 0.86, 0.86] as [number, number, number], hat: null as null };
export type Who = { id: string; style: Style3; hat?: { kind: HatKind; color: string; band: string }; face: Face };
const hair = (color: string, theta = 0.72, tufts = 0) => ({ color, theta, tufts, vol: 0.1 });

/** the architect: old and thin, short grey beard (the mark), white chiton under an Aegean-blue mantle */
export const ARCH: Who = { id: "arch",
  style: { ...base, width: 0.9, size: 0.97, mark: { t: "mustache" }, hair: hair("#b8b2a8", 0.56, 2),
    clothes: [{ t: "plain", color: "#2c5f9e" }, { t: "open", s0: 0.0, s1: 1.28, a0: 0.12, a1: 0.2, inner: "#f3eee2" }, { t: "band", s0: 0.04, s1: 0.11, color: "#1c3f72" }] },
  face: { eyes: "moon", lid: 0.35, mouth: "smirk", mouthTilt: 0.1, brows: { ang: -0.1, height: 0.03 }, eyesY: -0.02 } };

/** the foreigner from Aradus: rich and loud, purple robe with gold bands, black beard, tall rounded cap */
export const FOREIGN: Who = { id: "foreign",
  style: { ...base, width: 1.08, size: 1.0, mark: { t: "mustache" }, hair: hair("#1a1210", 0.76, 3),
    clothes: [{ t: "plain", color: "#6c2a80" }, { t: "band", s0: 0.4, s1: 0.48, color: "#e0b038" }, { t: "band", s0: 0.03, s1: 0.1, color: "#e0b038" }] },
  hat: { kind: "cone", color: "#4c1a5e", band: "#e0b038" },
  face: { eyes: "arc", mouth: "smile", eyesY: 0.02 } };

/** the magistrate: stout, white mantle with a red border, laurel wreath; he carries the purse of the yearly pay */
export const MAGIS: Who = { id: "magis",
  style: { ...base, width: 1.32, size: 1.0, hair: hair("#3a2a20", 0.5),
    clothes: [{ t: "plain", color: "#f4efe4" }, { t: "band", s0: 0.92, s1: 1.04, color: "#b8342a" }, { t: "band", s0: 0.04, s1: 0.12, color: "#b8342a" }] },
  hat: { kind: "laurel", color: "#5e8a36", band: "#86a84a" },
  face: { eyes: "moon", lid: 0.42, mouth: "line", brows: { ang: -0.08, height: 0.02 }, eyesY: 0.0 } };

/** the king: red cloak open over a bronze cuirass, white diadem */
export const KING: Who = { id: "king",
  style: { ...base, width: 1.12, size: 1.06, hair: hair("#7a4a24", 0.78, 3),
    clothes: [{ t: "plain", color: "#a8262a" }, { t: "open", s0: 0.25, s1: 1.28, a0: 0.2, a1: 0.3, inner: "#c8953e" }, { t: "band", s0: 0.36, s1: 0.42, color: "#5a3a1a" }] },
  hat: { kind: "diadem", color: "#f6f2e8", band: "#f6f2e8" },
  face: { eyes: "moon", lid: 0.4, mouth: "line", brows: { ang: -0.2, height: 0.0 }, eyesY: 0.0 } };

/** six enemy soldiers: red tunics, a dark belt, bronze helmets with crests */
export const SOLDIERS: Who[] = [0, 1, 2, 3, 4, 5].map((j) => ({ id: "sold" + j,
  style: { ...base, skin: TAN, width: [1.06, 0.98, 1.14, 1.0, 1.1, 0.94][j], size: [1.0, 1.04, 0.96, 1.02, 0.98, 1.05][j], mark: j === 3 ? { t: "scar", side: 1 } as const : j === 1 ? { t: "mustache" } as const : undefined,
    hair: hair(["#2a1a10", "#4a2a18", "#1e1612", "#6a4a2a", "#2a1a10", "#3a2418"][j], 0.7),
    clothes: [{ t: "plain", color: ["#b03a2a", "#a8322a", "#b8442e", "#9e3026", "#b03a2a", "#a83a30"][j] }, { t: "band", s0: 0.38, s1: 0.46, color: "#3a2416" }, { t: "band", s0: 0.03, s1: 0.09, color: "#d8b25a" }] },
  hat: { kind: "helmet", color: "#c09040", band: j % 2 ? "#c0302a" : "#1e1a1a" },
  face: { eyes: "O", mouth: "line", eyesY: 0.02 } }));

/** two drummers: ochre tunics, straw hats */
export const DRUMMERS: Who[] = [0, 1].map((j) => ({ id: "drum" + j,
  style: { ...base, skin: TAN, width: 1.0, size: 0.98, hair: hair("#2a1a10", 0.7),
    clothes: [{ t: "plain", color: j ? "#7a5a30" : "#8a6a34" }, { t: "band", s0: 0.38, s1: 0.45, color: "#3a2416" }] },
  hat: { kind: "petasos", color: "#d8bc78", band: "#8a3a2a" },
  face: { eyes: "O", mouth: "o", eyesY: 0.02 } }));

/** the neighbours of Rhodes (rows 2, 6, 8, 9, 13): bright chitons, two women with mantles over the head, a boy */
export const NEIGH: Who[] = [
  { id: "n0", style: { ...base, width: 1.16, size: 1.0, hair: hair("#3a2418", 0.66), clothes: [{ t: "plain", color: "#2a8a8a" }, { t: "band", s0: 0.04, s1: 0.11, color: "#f2ead8" }] }, face: { eyes: "O", mouth: "smile", eyesY: 0.02 } },
  { id: "n1", style: { ...base, width: 1.02, size: 0.95, hair: hair("#6a3a1e", 0.64), clothes: [{ t: "plain", color: "#c45a6e" }, { t: "band", s0: 0.04, s1: 0.11, color: "#7a2a3a" }] }, hat: { kind: "veil", color: "#e8d2a6", band: "#b8862a" }, face: { eyes: "arc", mouth: "smile", eyesY: 0.02 } },
  { id: "n2", style: { ...base, width: 0.92, size: 1.04, mark: { t: "mustache" }, hair: hair("#1e1612", 0.74, 2), clothes: [{ t: "plain", color: "#d0902e" }, { t: "band", s0: 0.4, s1: 0.46, color: "#5a3a1a" }] }, face: { eyes: "O", mouth: "smile", eyesY: 0.02 } },
  { id: "n3", style: { ...base, width: 1.1, size: 0.96, hair: hair("#8a5a2a", 0.6), clothes: [{ t: "plain", color: "#4a72c4" }, { t: "band", s0: 0.04, s1: 0.11, color: "#f2ead8" }] }, hat: { kind: "veil", color: "#f2ead8", band: "#4a72c4" }, face: { eyes: "O", mouth: "smile", eyesY: 0.02 } },
  { id: "n4", style: { ...base, width: 1.2, size: 1.0, hair: hair("#5a4a3a", 0.44), clothes: [{ t: "plain", color: "#7a8a3a" }, { t: "band", s0: 0.38, s1: 0.44, color: "#3a2a18" }] }, face: { eyes: "moon", lid: 0.3, mouth: "smile", eyesY: 0.02 } },
  { id: "n5", style: { ...base, width: 0.9, size: 0.62, hair: hair("#2a1a10", 0.8, 3), clothes: [{ t: "plain", color: "#e86a3a" }] }, face: { eyes: "O", mouth: "laugh", eyesY: 0.02 } },
  { id: "n6", style: { ...base, width: 1.0, size: 1.02, hair: hair("#2a1a10", 0.72, 1), clothes: [{ t: "plain", color: "#e8dcc4" }, { t: "band", s0: 0.04, s1: 0.11, color: "#2c5f9e" }] }, hat: { kind: "petasos", color: "#d8bc78", band: "#2c5f9e" }, face: { eyes: "O", mouth: "smile", eyesY: 0.02 } },
  { id: "n7", style: { ...base, width: 1.06, size: 0.98, hair: hair("#4a2a18", 0.7, 2), clothes: [{ t: "plain", color: "#9a3a6a" }, { t: "band", s0: 0.38, s1: 0.45, color: "#e0b038" }] }, face: { eyes: "arc", mouth: "smile", eyesY: 0.02 } },
];
/** two priests: white mantles, laurel */
export const PRIESTS: Who[] = [0, 1].map((j) => ({ id: "priest" + j,
  style: { ...base, width: [1.1, 0.96][j], size: [0.98, 1.04][j], mark: j ? { t: "mustache" } as const : undefined, hair: hair("#cfc8bc", 0.5),
    clothes: [{ t: "plain", color: "#f6f2ea" }, { t: "band", s0: 0.3, s1: 0.36, color: "#d8b25a" }] },
  hat: { kind: "laurel", color: "#5e8a36", band: "#86a84a" },
  face: { eyes: "moon", lid: 0.3, mouth: "o", brows: { ang: 0.2, height: 0.06 }, eyesY: 0.0 } }));
/** the crowd of Rhodes (rows 7 and 13: «la ciudad entera»): fourteen more citizens, each its own colours, hair, hat and face */
const CC = ["#3a7a9a", "#c8604a", "#d8a03a", "#5a6ab8", "#6a8a3a", "#e07a4a", "#ece2cc", "#8a3a6a", "#2c6a8e", "#b89a4a", "#4a8a6a", "#c8c0b0", "#9a5a3a", "#3a5aa8"];
const CH = ["#2a1a10", "#5a3a20", "#1e1612", "#8a5a2a", "#cfc8bc", "#3a2418", "#6a3a1e", "#2a1a10", "#4a2a18", "#d8d0c4", "#1e1612", "#7a4a28", "#2a1a10", "#5a4a3a"];
const CHAT: (Who["hat"] | undefined)[] = [undefined, { kind: "veil", color: "#f2ead8", band: "#c8604a" }, { kind: "petasos", color: "#d8bc78", band: "#5a6ab8" }, undefined, { kind: "laurel", color: "#5e8a36", band: "#86a84a" },
  undefined, { kind: "veil", color: "#e8d2a6", band: "#3a7a9a" }, undefined, { kind: "petasos", color: "#c8a868", band: "#8a3a2a" }, { kind: "laurel", color: "#5e8a36", band: "#86a84a" }, undefined, { kind: "veil", color: "#f2ead8", band: "#9a5a3a" }, undefined, undefined];
const CF: Face[] = [{ eyes: "O", mouth: "o", eyesY: 0.02 }, { eyes: "arc", mouth: "smile", eyesY: 0.02 }, { eyes: "moon", lid: 0.3, mouth: "line", eyesY: 0.0 }];
export const CROWD: Who[] = CC.map((color, j) => ({ id: "c" + j,
  style: { ...base, width: 0.94 + ((j * 37) % 25) / 100, size: 0.9 + ((j * 53) % 17) / 100, hair: hair(CH[j], 0.5 + ((j * 29) % 30) / 100, j % 3), mark: j % 5 === 2 ? { t: "mustache" } as const : undefined,
    clothes: [{ t: "plain", color }, { t: "band", s0: 0.04, s1: 0.1, color: CC[(j + 5) % CC.length] }] },
  hat: CHAT[j], face: CF[j % 3] }));

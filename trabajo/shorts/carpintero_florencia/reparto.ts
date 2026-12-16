// El carpintero · THE CAST: data only, from the kit's original sheet (DECKHAND base of examples/pirate_ship).
// 2-4 big shapes each, at most one mark on the face, arms and legs the kit's ink strokes.
import type { Style3 } from "../../kit/character/build";
import type { Face } from "../../kit/character/skeleton";
import { DECKHAND } from "../torre_de_lluvia/cast";
import type { HatKind } from "./sombreros";

const SKIN = "#FFEEDC";
const base = { ...DECKHAND.style, skin: SKIN, skinShade: [0.9, 0.86, 0.86] as [number, number, number], hat: null as null };
export type Who = { id: string; style: Style3; hat?: { kind: HatKind; color: string; band: string }; face: Face };
const hair = (color: string, theta = 0.72, tufts = 0) => ({ color, theta, tufts, vol: 0.1 });

/** the carpenter: very fat, moss-green tunic, brown leather apron, a soft brick-red cap, short beard (the mark) */
export const CARP: Who = { id: "carp",
  style: { ...base, width: 1.42, size: 1.02, mark: { t: "mustache" }, hair: hair("#5a3420", 0.78),
    clothes: [{ t: "plain", color: "#5f7d3a" }, { t: "panel", s0: 0.05, s1: 1.05, a: 0.5, color: "#7a4a26" }, { t: "band", s0: 0.5, s1: 0.58, color: "#3a2414" }] },
  hat: { kind: "berretto", color: "#b8462c", band: "#8e3220" },
  face: { eyes: "O", mouth: "smile", eyesY: 0.02 } };

/** the architect: small and thin, long crimson gown, red Florentine chaperon with its hanging tail */
export const ARCH: Who = { id: "arch",
  style: { ...base, width: 0.86, size: 0.82, hair: hair("#2a1a12", 0.8),
    clothes: [{ t: "plain", color: "#a31f2a" }, { t: "open", s0: 0.85, s1: 1.28, a0: 0.02, a1: 0.1, inner: "#f2e6d0" }, { t: "band", s0: 0.4, s1: 0.47, color: "#3a1418" }] },
  hat: { kind: "cappuccio", color: "#c22a30", band: "#8a1820" },
  face: { eyes: "moon", lid: 0.35, mouth: "smirk", mouthTilt: 0.12, brows: { ang: -0.12, height: 0.03 }, eyesY: -0.04 } };

/** the sculptor friend: sturdy, blue tunic, leather apron, a grey felt cap */
export const SCULPT: Who = { id: "sculpt",
  style: { ...base, width: 1.12, size: 0.98, hair: hair("#3a2418", 0.74, 2),
    clothes: [{ t: "plain", color: "#2f5e9c" }, { t: "panel", s0: 0.1, s1: 1.0, a: 0.42, color: "#8a5a32" }] },
  hat: { kind: "berretto", color: "#6a6660", band: "#4a4640" },
  face: { eyes: "O", mouth: "smile", eyesY: 0.02 } };

/** the bailiff: black coat with a red lily on the chest, black cap */
export const BAILIFF: Who = { id: "bailiff",
  style: { ...base, width: 1.0, size: 1.06, hair: hair("#1e1612", 0.74),
    clothes: [{ t: "plain", color: "#22222a" }, { t: "band", s0: 0.78, s1: 0.92, color: "#c8302a" }, { t: "band", s0: 0.36, s1: 0.44, color: "#d6a63a" }] },
  hat: { kind: "tocco", color: "#18181c", band: "#0e0e10" },
  face: { eyes: "moon", lid: 0.45, mouth: "line", brows: { ang: -0.16, height: 0 }, eyesY: 0.0 } };

/** the jailed judge: a worn red gown, square cap */
export const JUDGE: Who = { id: "judge",
  style: { ...base, width: 1.04, size: 1.0, mark: { t: "mustache" }, hair: hair("#cfc8bc", 0.7),
    clothes: [{ t: "plain", color: "#c8342c" }, { t: "open", s0: 0.8, s1: 1.28, a0: 0.03, a1: 0.12, inner: "#efe4cc" }] },
  hat: { kind: "berretta", color: "#1c1a1e", band: "#1c1a1e" },
  face: { eyes: "moon", lid: 0.4, mouth: "line", brows: { ang: 0.1, height: 0.03 }, eyesY: -0.02 } };

/** four prisoners: patched dull tunics, no hats */
const PRIS = ["#8a7a5a", "#5a6a7a", "#7a5a4a", "#6a7a5a"];
export const PRISONERS: Who[] = PRIS.map((color, j) => ({ id: "p" + j,
  style: { ...base, width: [1.0, 0.92, 1.14, 0.96][j], size: [1.0, 1.04, 0.95, 0.98][j], mark: j === 2 ? { t: "scar", side: 1 } as const : undefined,
    hair: hair(["#3a2a1c", "#1e1612", "#6a5a4a", "#2a1a10"][j], [0.7, 0.78, 0.62, 0.74][j], [3, 0, 0, 2][j]),
    clothes: [{ t: "plain", color }, { t: "band", s0: 0.38, s1: 0.45, color: "#3a3028" }] },
  face: { eyes: "O", mouth: "smile", eyesY: 0.02 } }));

/** the two "brothers": twins in mustard tunics with striped fronts and the same wide hat */
export const TWINS: Who[] = [0, 1].map((j) => ({ id: "twin" + j,
  style: { ...base, width: 1.0, size: 1.0, hair: hair("#2a1a10", 0.74),
    clothes: [{ t: "stripes", a: "#d9a02c", b: "#7a3a1e" }, { t: "panel", s0: 0.25, s1: 1.25, a: 0.55, color: "#d9a02c" }, { t: "band", s0: 0.36, s1: 0.44, color: "#3a2010" }] },
  hat: { kind: "cappello", color: "#4a2a18", band: "#d9a02c" },
  face: { eyes: "arc", mouth: "smile", eyesY: 0.02 } }));

/** the real Matteo: thin, mustard tunic like his brothers, bare head */
export const MATTEO: Who = { id: "matteo",
  style: { ...base, width: 0.84, size: 1.04, hair: hair("#2a1a10", 0.8, 3),
    clothes: [{ t: "plain", color: "#d9a02c" }, { t: "band", s0: 0.36, s1: 0.44, color: "#7a3a1e" }] },
  face: { eyes: "O", mouth: "smile", eyesY: 0.02 } };

/** the priest: round, black cassock with white collar, tonsure */
export const PRIEST: Who = { id: "priest",
  style: { ...base, width: 1.22, size: 0.94, hair: hair("#8a7a6a", 0.4),
    clothes: [{ t: "plain", color: "#1c1c22" }, { t: "band", s0: 1.18, s1: 1.26, color: "#f4f0e6" }] },
  face: { eyes: "moon", lid: 0.3, mouth: "o", brows: { ang: 0.2, height: 0.06 }, eyesY: 0.0 } };

/** neighbours for the big gag and the street */
export const NEIGH: Who[] = [
  { id: "washer", style: { ...base, width: 1.1, size: 0.95, hair: hair("#6a3a1e", 0.6), clothes: [{ t: "plain", color: "#c46a8a" }, { t: "panel", s0: 0.1, s1: 1.0, a: 0.5, color: "#f2ece0" }] }, hat: { kind: "cuffia", color: "#f4efe4", band: "#d8d0c0" }, face: { eyes: "arc", mouth: "smile", eyesY: 0.02 } },
  { id: "baker", style: { ...base, width: 1.18, size: 1.0, hair: hair("#3a2418", 0.7), clothes: [{ t: "plain", color: "#f0e8d8" }, { t: "band", s0: 0.36, s1: 0.44, color: "#b8862a" }] }, hat: { kind: "berretto", color: "#f4efe4", band: "#d8d0c0" }, face: { eyes: "O", mouth: "smile", eyesY: 0.02 } },
  { id: "friar", style: { ...base, width: 1.04, size: 1.02, hair: hair("#5a4a3a", 0.42), clothes: [{ t: "plain", color: "#7a5a3a" }, { t: "band", s0: 0.38, s1: 0.44, color: "#efe6d2" }] }, face: { eyes: "moon", lid: 0.3, mouth: "smile", eyesY: 0.02 } },
  { id: "fruit", style: { ...base, width: 1.02, size: 0.96, hair: hair("#1e1210", 0.62), clothes: [{ t: "plain", color: "#3a8a7a" }, { t: "panel", s0: 0.1, s1: 1.0, a: 0.5, color: "#e8c050" }] }, hat: { kind: "cuffia", color: "#e8c050", band: "#c09a30" }, face: { eyes: "arc", mouth: "smile", eyesY: 0.02 } },
  { id: "kid0", style: { ...base, width: 0.9, size: 0.62, hair: hair("#8a5a2a", 0.8, 3), clothes: [{ t: "plain", color: "#4a7ac8" }] }, face: { eyes: "O", mouth: "laugh", eyesY: 0.02 } },
  { id: "kid1", style: { ...base, width: 0.9, size: 0.58, hair: hair("#2a1a10", 0.7, 2), clothes: [{ t: "plain", color: "#e06a3a" }] }, face: { eyes: "arc", mouth: "smile", eyesY: 0.02 } },
];

/** two friends at the dinner: a goldsmith in teal, a painter in orange */
export const FRIENDS: Who[] = [
  { id: "gold", style: { ...base, width: 1.06, size: 0.98, hair: hair("#4a2a18", 0.72, 1), clothes: [{ t: "plain", color: "#2a8a8a" }, { t: "band", s0: 0.36, s1: 0.44, color: "#d6a63a" }] }, hat: { kind: "berretto", color: "#1e4a6a", band: "#163650" }, face: { eyes: "arc", mouth: "laugh", mouthOpen: 0.5, eyesY: 0.02 } },
  { id: "paint", style: { ...base, width: 0.98, size: 1.0, hair: hair("#8a4a20", 0.76, 2), clothes: [{ t: "plain", color: "#e07a2a" }, { t: "panel", s0: 0.1, s1: 1.0, a: 0.45, color: "#f2e6cc" }] }, face: { eyes: "O", mouth: "smile", eyesY: 0.02 } },
];
/** the jailer: leather jerkin, a ring of keys on the belt, grey cap */
export const JAILER: Who = { id: "jailer",
  style: { ...base, width: 1.16, size: 1.04, mark: { t: "scar", side: -1 }, hair: hair("#2a2420", 0.7),
    clothes: [{ t: "plain", color: "#6a4a2e" }, { t: "band", s0: 0.36, s1: 0.46, color: "#2a2018" }] },
  hat: { kind: "berretto", color: "#5a5a5e", band: "#3a3a3e" },
  face: { eyes: "moon", lid: 0.35, mouth: "line", brows: { ang: -0.1, height: 0 }, eyesY: 0.0 } };

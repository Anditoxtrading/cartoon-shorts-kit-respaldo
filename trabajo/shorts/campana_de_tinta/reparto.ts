// La campana · THE CAST: data only, from the kit's original sheet (DECKHAND base of examples/pirate_ship).
// 2-4 big shapes each, at most one mark on the face, arms and legs the kit's ink strokes.
import type { Style3 } from "../../kit/character/build";
import type { Face } from "../../kit/character/skeleton";
import { DECKHAND } from "../torre_de_lluvia/cast";
import type { HatKind } from "./sombreros";

const SKIN = "#FFF1DE";
const base = { ...DECKHAND.style, skin: SKIN, skinShade: [0.9, 0.86, 0.86] as [number, number, number], hat: null as null };
export type Who = { id: string; style: Style3; hat?: { kind: HatKind; color: string; band: string }; face: Face };

/** the judge: deep indigo robe with a white collar and a gold belt, black winged cap, thin mustache */
export const JUDGE: Who = { id: "judge",
  style: { ...base, width: 1.08, size: 1.04, mark: { t: "mustache" }, hair: undefined,
    clothes: [{ t: "plain", color: "#23336e" }, { t: "open", s0: 0.85, s1: 1.28, a0: 0.04, a1: 0.16, inner: "#f4efe4" }, { t: "band", s0: 0.36, s1: 0.48, color: "#d6a63a" }] },
  hat: { kind: "futou", color: "#141218", band: "#141218" },
  face: { eyes: "moon", lid: 0.32, mouth: "smirk", mouthTilt: 0.1, brows: { ang: -0.1, height: 0.03 }, eyesY: -0.06 } };

/** two guards: vermilion vest over white, red felt cap with a black brim */
export const GUARDS: Who[] = [0, 1].map((j) => ({ id: "guard" + j,
  style: { ...base, width: [1.12, 0.98][j], size: [1.0, 1.06][j], hair: { color: "#2a1c16", theta: 0.7, vol: 0.1 },
    clothes: [{ t: "plain", color: "#f3ede2" }, { t: "panel", s0: 0.2, s1: 1.2, a: 0.42, color: "#d2402c" }, { t: "band", s0: 0.3, s1: 0.4, color: "#2a2422" }] },
  hat: { kind: "felt", color: "#c83a2a", band: "#231c1a" },
  face: { eyes: "O", mouth: "smile", eyesY: 0.02 } }));

/** the clerk: grey-green robe, black cap-less topknot, round */
export const CLERK: Who = { id: "clerk",
  style: { ...base, width: 1.18, size: 0.94, hair: { color: "#1e1612", theta: 0.75, vol: 0.1 },
    clothes: [{ t: "plain", color: "#7f9a86" }, { t: "open", s0: 0.8, s1: 1.28, a0: 0.04, a1: 0.14, inner: "#f2ece0" }, { t: "band", s0: 0.36, s1: 0.46, color: "#3a3630" }] },
  hat: { kind: "bun", color: "#1e1612", band: "#0e0a08" },
  face: { eyes: "O", mouth: "smile", eyesY: 0.02 } };

/** seven suspects: seven cotton robes, a sash each, a topknot; the thief is n6 (ochre, the last of the line) */
const ROBES = ["#2f5fa6", "#3f8a5c", "#b8432e", "#7b4f9c", "#4aa0b0", "#8a6a3a", "#d79b2a"];
const SASH = ["#e8d9b8", "#2a2a2a", "#f0e2c0", "#e9d7a0", "#2c3a5a", "#efe0c2", "#5a2a1e"];
export const SUSPECTS: Who[] = ROBES.map((color, j) => ({ id: "s" + j,
  style: { ...base, width: [1.0, 1.12, 0.94, 1.06, 0.98, 1.16, 0.96][j], size: [1.0, 0.96, 1.05, 0.98, 1.03, 0.94, 1.0][j], mark: j === 2 ? { t: "mustache" } as const : undefined,
    hair: { color: ["#1d1410", "#2a1a12", "#14100e", "#3a2418", "#1a1412", "#5a5450", "#20160f"][j], theta: [0.72, 0.8, 0.7, 0.78, 0.74, 0.7, 0.76][j], tufts: [0, 2, 0, 3, 0, 0, 2][j], vol: 0.1 },
    clothes: [{ t: "plain", color }, { t: "open", s0: 0.85, s1: 1.28, a0: 0.02, a1: 0.12, inner: "#f3ecdf" }, { t: "band", s0: 0.34, s1: 0.44, color: SASH[j] }] },
  hat: { kind: "bun", color: ["#1d1410", "#2a1a12", "#14100e", "#3a2418", "#1a1412", "#5a5450", "#20160f"][j], band: "#0e0a08" },
  face: { eyes: "O", mouth: "smile", eyesY: 0.02 } }));
export const THIEF = 6;

/** two drummers for the procession: slate-blue and pine jackets over white, dark felt caps */
export const DRUMMERS: Who[] = [0, 1].map((j) => ({ id: "drum" + j,
  style: { ...base, width: [1.04, 1.1][j], size: [0.98, 1.02][j], hair: { color: "#2a1c16", theta: 0.72, vol: 0.1 },
    clothes: [{ t: "plain", color: "#f1ebe0" }, { t: "panel", s0: 0.2, s1: 1.2, a: 0.42, color: ["#46607e", "#3c6e4e"][j] }, { t: "band", s0: 0.3, s1: 0.4, color: "#d6a63a" }] },
  hat: { kind: "felt", color: ["#2c3a52", "#2a4a36"][j], band: "#141210" },
  face: { eyes: "moon", lid: 0.3, mouth: "line", eyesY: 0.02 } }));

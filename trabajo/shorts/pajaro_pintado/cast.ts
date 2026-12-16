// pajaro_pintado · THE CAST: data only (styles and resting faces). Invented designs: 2-4 big saturated shapes each, at most one mark.
import type { Style3 } from "../../kit/character/build";
import type { Face } from "../../kit/character/skeleton";

const SKIN = "#F7EFE8", SHADE: [number, number, number] = [0.8, 0.76, 0.93];
export type HatKind = "topper" | "mobcap" | "bonnet" | "bowler" | "cap" | "boater";
export interface CastMember { id: string; style: Style3; face: Face; /** 3D headwear built in hats.ts */ hat?: HatKind; hatColor?: string; hatBand?: string }

/** THE BIRD-SELLER (hero): battered plum top hat, blue tailcoat open over a cream shirt, red neckerchief. Sly. */
export const HERO: CastMember = { id: "hero", hat: "topper",
  style: { stripeA: "#1f5fc0", stripeB: "#1f5fc0", bandana: "#1f5fc0", dots: "#1f5fc0", skin: SKIN, skinShade: SHADE, width: 1.0, seed: 4, hat: null, hair: { color: "#7a3a22", theta: 0.95, amp: 0.07, spikes: 13 },
    clothes: [{ t: "plain", color: "#2160c4" }, { t: "open", s0: 0.1, s1: 0.95, a0: 0.5, a1: 0.34, inner: "#FFF1DC" }, { t: "buttons", ang: 0, s0: 0.3, s1: 0.72, n: 3, r: 0.035, color: "#e8b63a" }, { t: "band", s0: 0.84, s1: 1.04, color: "#e0392c" }],
    coatTail: { color: "#2160c4", lining: "#e8b63a", length: 0.55 } },
  face: { eyes: "moon", lid: 0.7, mouth: "smile", mouthTilt: 0.14, mouthScale: 1.35, brows: { ang: -0.14, height: 0.06 }, eyesY: 0.0 } };

/** THE NEIGHBOUR (the mocker): round, green dress, white apron, white mob cap with a pink ribbon, ginger hair */
export const NEIGHBOUR: CastMember = { id: "neighbour", hat: "mobcap",
  style: { stripeA: "#1f9a6a", stripeB: "#1f9a6a", bandana: "#1f9a6a", dots: "#1f9a6a", skin: SKIN, skinShade: SHADE, width: 1.22, seed: 12, hat: null, hair: { color: "#d9702c", theta: 1.0, amp: 0.03, spikes: 9 },
    clothes: [{ t: "plain", color: "#1f9a6a" }, { t: "panel", s0: 0, s1: 0.62, a: 0.85, color: "#FFF6EA" }, { t: "band", s0: 0.6, s1: 0.68, color: "#FFF6EA" }, { t: "band", s0: 0.92, s1: 1.04, color: "#f7a8c0" }] },
  /* row 1: holding it in; the open laugh comes in row 2 (f98) */ face: { eyes: "arc", mouth: "smile", mouthScale: 1.5, brows: { ang: 0.14, height: 0.08 }, eyesY: 0.02 } };

const plainStyle = (c: string, o: Partial<Style3>): Style3 => ({ stripeA: c, stripeB: c, bandana: c, dots: c, skin: SKIN, skinShade: SHADE, hat: null, ...o });
/** THE LADY (the suspicious customer): violet bonnet with a rose, magenta dress with a lace collar, grey hair */
export const LADY: CastMember = { id: "lady", hat: "bonnet", hatColor: "#7a3fb0", hatBand: "#f7a8c0",
  style: plainStyle("#b53a86", { width: 1.12, seed: 9, hair: { color: "#c9c2cf", theta: 0.98, amp: 0.02, spikes: 7 }, clothes: [{ t: "plain", color: "#b53a86" }, { t: "buttons", ang: 0, s0: 0.2, s1: 0.78, n: 4, r: 0.03, color: "#f5d66a" }, { t: "band", s0: 0.0, s1: 0.1, color: "#7a3fb0" }, { t: "band", s0: 0.86, s1: 1.04, color: "#fff6ea" }] }),
  face: { eyes: "moon", lid: 0.5, mouth: "line", brows: { ang: -0.2, height: 0.03 }, eyesY: 0.02 } };
/** CUSTOMERS: eight people from a small wardrobe (coat, waistcoat, hat, hair); 0 = the gent with the moustache (he has lines of his own) */
const W: [string, string, HatKind, string, string, string, number, boolean][] = [
  ["#d9792c", "#fff1dc", "bowler", "#4a3340", "#e8b63a", "#4a2c22", 1.08, true], ["#1f9aa6", "#ffe2a0", "boater", "#f3d58a", "#e5432f", "#8a4a2a", 1.0, false], ["#c8383a", "#fff1dc", "cap", "#7a5a3c", "#7a5a3c", "#2e2026", 0.95, false], ["#6a4bc0", "#f7c9d8", "bonnet", "#e5705a", "#fff1dc", "#d9a24a", 1.1, false],
  ["#3f9a4a", "#fff1dc", "bowler", "#2f3a48", "#c8383a", "#b5622c", 1.0, false], ["#e8b63a", "#7a3f86", "cap", "#35588f", "#35588f", "#5a3426", 1.05, true], ["#e062a0", "#fff1dc", "boater", "#fff1dc", "#2f6fd0", "#3a2620", 0.98, false], ["#35588f", "#ffd9a0", "bonnet", "#2eb26a", "#ffe2a0", "#a8562c", 1.12, false]];
export const CUSTOMERS: CastMember[] = W.map(([c, inner, hat, hc, hb, hair, width, mous], i) => ({ id: `customer${i}`, hat, hatColor: hc, hatBand: hb,
  style: plainStyle(c, { width, seed: 21 + i * 3, hair: { color: hair, theta: 0.95, amp: 0.04, spikes: 9 + i }, ...(mous ? { mark: { t: "mustache" as const } } : {}), clothes: i % 2 ? [{ t: "plain", color: c }, { t: "panel", s0: 0.0, s1: 0.95, a: 0.55, color: inner }, { t: "band", s0: 0.42, s1: 0.5, color: hb }] : [{ t: "plain", color: c }, { t: "open", s0: 0.1, s1: 0.95, a0: 0.42, a1: 0.3, inner }, { t: "band", s0: 0.9, s1: 1.04, color: hb }] }),
  face: { eyes: "moon", lid: 0.8, mouth: "smile", brows: { ang: 0.05, height: 0.04 }, eyesY: 0.02 } }));

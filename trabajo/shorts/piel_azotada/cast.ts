// La piel azotada · THE CAST: data only. Invented designs, 2-4 big saturated shapes each.
import type { Style3 } from "../../kit/character/build";
import type { Layer } from "../../kit/character/paint";
import type { Face } from "../../kit/character/skeleton";
import type { HatKind } from "./hats";
const BASE = { stripeA: "#E54826", stripeB: "#F9F0E7", bandana: "#E13525", dots: "#FBEDE6", skin: "#FFFDFA", skinShade: [0.9, 0.88, 0.97] as [number, number, number], hat: null };
export interface Member { id: string; style: Style3; face: Face; hat?: { kind: HatKind; color?: string; band?: string }; wings?: string; k?: number }
const REST: Face = { eyes: "moon", lid: 0.7, mouth: "line", brows: { ang: 0.0, height: 0.03 }, eyesY: 0.02 };
const P = (color: string): Layer => ({ t: "plain", color }), B = (s0: number, s1: number, color: string): Layer => ({ t: "band", s0, s1, color }), O = (inner: string, a0 = 0.1, a1 = 0.42, s0 = 0.5): Layer => ({ t: "open", s0, s1: 1.28, a0, a1, inner });
const M = (id: string, width: number, clothes: Layer[], hair: Style3["hair"], o: Partial<Style3> = {}, hat?: Member["hat"], k?: number): Member => ({ id, face: REST, hat, k, style: { ...BASE, width, clothes, hair, ...o } });
const INKY = "#221a2c";
/** the judge: big, cobalt robe with a gold and crimson sash, tall black cap, thin beard */
export const JUDGE = M("judge", 1.24, [P("#1d4fb8"), O("#fff6e0", 0.08, 0.34), B(0.28, 0.44, "#f2bb3a"), B(0.33, 0.39, "#d8283c"), B(0, 0.1, "#f2bb3a")], { color: INKY, theta: 0.86 }, { mark: { t: "mustache" } }, { kind: "guan", color: "#1c1626", band: "#f2bb3a" }, 1.08);
/** the salt carrier: orange tunic, white head cloth */
export const SALT = M("salt", 1.06, [P("#f2782a"), O("#fff2d8", 0.1, 0.38), B(0.3, 0.42, "#7a3f24")], { color: INKY, theta: 0.82 }, {}, { kind: "wrap", color: "#fbfaf4", band: "#2f8fd0" }, 0.98);
/** the firewood carrier: green tunic, brown head cloth, sly */
export const WOOD = M("wood", 1.0, [P("#3d9a4a"), O("#e8d8b0", 0.1, 0.38), B(0.3, 0.42, "#4a2a1c")], { color: INKY, theta: 0.8, spikes: 7, amp: 0.05 }, {}, { kind: "wrap", color: "#8a5a34", band: "#e0b450" }, 1.0);
/** the scribe: thin, yellow robe, small square cap */
export const SCRIBE = M("scribe", 0.86, [P("#f7c32e"), O("#fff9ea", 0.08, 0.34), B(0.3, 0.42, "#1f8f86")], { color: INKY, theta: 0.8 }, {}, { kind: "cap", color: "#1c1626", band: "#1c1626" }, 0.96);
export const GUARD = M("guard", 1.14, [P("#c8323c"), O("#2a2438", 0.06, 0.3), B(0.3, 0.46, "#2a2438"), B(0.35, 0.4, "#f2bb3a")], { color: INKY, theta: 0.8 }, { mark: { t: "mustache" } }, { kind: "cap", color: "#2a2438", band: "#c8323c" }, 1.04);

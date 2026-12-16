// Aceite de sapo · THE CAST: data only. Invented designs, 2-4 big saturated shapes each.
import type { Style3 } from "../../kit/character/build";
import type { Layer } from "../../kit/character/paint";
import type { Face } from "../../kit/character/skeleton";
import type { HatKind } from "./hats";
const BASE = { stripeA: "#E54826", stripeB: "#F9F0E7", bandana: "#E13525", dots: "#FBEDE6", skin: "#FFFDFA", skinShade: [0.9, 0.88, 0.97] as [number, number, number], hat: null };
export interface Member { id: string; style: Style3; face: Face; hat?: { kind: HatKind; color?: string; band?: string }; /** stiff shoulder wings */ wings?: string; /** scale from the feet */ k?: number }
const REST: Face = { eyes: "moon", lid: 0.7, mouth: "line", brows: { ang: 0.0, height: 0.03 }, eyesY: 0.02 };
const P = (color: string): Layer => ({ t: "plain", color }), B = (s0: number, s1: number, color: string): Layer => ({ t: "band", s0, s1, color }), O = (inner: string, a0 = 0.1, a1 = 0.42, s0 = 0.5): Layer => ({ t: "open", s0, s1: 1.28, a0, a1, inner });
const M = (id: string, width: number, clothes: Layer[], hair: Style3["hair"], o: Partial<Style3> = {}, hat?: Member["hat"], k?: number, wings?: string): Member => ({ id, face: REST, hat, k, wings, style: { ...BASE, width, clothes, hair, ...o } });
const INKY = "#221a2c";
/** HIM: violet hermit's robe, white under it, wide yellow sash, wild black mane and the tiny cap */
export const SELLER = M("seller", 1.0, [P("#6a3fc4"), O("#fffaf0"), B(0.3, 0.5, "#ffcf2e"), { t: "tail", ang: 0.5, s0: 0.0, s1: 0.32, width: 0.14, color: "#ffcf2e" }], { color: INKY, theta: 0.82, spikes: 9, amp: 0.07, vol: 0.12 }, { mark: { t: "mustache" } }, { kind: "tokin", color: INKY, band: "#ff8a1f" });
/** the mocker: big, crimson robe, ink-blue stiff wings, a proud topknot */
export const SAMURAI = M("samurai", 1.26, [P("#d8283c"), O("#fffaf0", 0.08, 0.34), B(0.28, 0.44, "#1f3f8f"), B(0, 0.28, "#1f3f8f")], { color: INKY, theta: 0.9 }, {}, { kind: "topknot", color: INKY }, 1.06, "#1f3f8f");
export const LADY = M("lady", 0.98, [P("#19a7a0"), O("#ffe9f0", 0.08, 0.36), B(0.34, 0.62, "#ff7a3a"), B(0.45, 0.51, "#ffe27a")], { color: INKY, theta: 0.86 }, {}, { kind: "nihongami", color: INKY, band: "#e0283c" });
export const KID = M("kid", 0.96, [P("#ffb31f"), O("#ffffff", 0.08, 0.34), B(0.3, 0.42, "#e0433a")], { color: INKY, theta: 0.7 }, {}, { kind: "pom", color: INKY }, 0.7);
export const FARMER = M("farmer", 1.12, [P("#2f7fc4"), O("#fff2d8", 0.1, 0.36), B(0.3, 0.4, "#f4e0b0")], { color: "#5a3a2a", theta: 0.8 }, {}, { kind: "kasa", color: "#f0c25a" });
export const MONK = M("monk", 1.28, [P("#ff9a2e"), O("#ffd98a", 0.05, 0.5, 0.3), { t: "tail", ang: -0.6, s0: 0, s1: 1.2, width: 0.3, color: "#a8482c" }], undefined, {}, undefined);
export const GRANNY = M("granny", 1.06, [P("#3fa05a"), O("#fff6e6", 0.08, 0.34), B(0.32, 0.5, "#f7c8da")], { color: "#e8e4f0", theta: 0.84 }, {}, { kind: "scarf", color: "#f25a86", band: "#ffffff" }, 0.9);
export const COOK = M("cook", 1.34, [P("#ffffff"), O("#2f5fc4", 0.1, 0.4), B(0.26, 0.42, "#2f5fc4")], { color: INKY, theta: 0.76 }, {}, { kind: "band", color: "#e0433a" });
export const FOXY = M("foxy", 0.88, [P("#e8e0f4"), O("#fff", 0.08, 0.34), B(0.3, 0.44, "#e0283c")], { color: "#7a3f24", theta: 0.78, tufts: 4, vol: 0.12 }, {}, { kind: "mask", color: "#e0283c" });
export const CLERK = M("clerk", 0.9, [P("#1f8f86"), O("#fff6e6", 0.08, 0.36), B(0.3, 0.42, "#ffcf2e")], { color: INKY, theta: 0.8 }, { mark: { t: "mustache" } }, { kind: "eboshi", color: "#2a2438", band: "#e8b63a" });

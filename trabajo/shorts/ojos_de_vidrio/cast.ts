// Ojos de vidrio · THE CAST: data only. Invented designs, 2-4 big saturated shapes each.
import type { Style3 } from "../../kit/character/build";
import type { Layer } from "../../kit/character/paint";
import type { Face } from "../../kit/character/skeleton";
import type { HatKind } from "./hats";
const BASE = { stripeA: "#E54826", stripeB: "#F9F0E7", bandana: "#E13525", dots: "#FBEDE6", skin: "#FFFDFA", skinShade: [0.9, 0.88, 0.97] as [number, number, number], hat: null };
export interface Member { id: string; style: Style3; face: Face; hat?: { kind: HatKind; color?: string; band?: string }; /** scale from the feet */ k?: number }
const REST: Face = { eyes: "moon", lid: 0.7, mouth: "line", brows: { ang: 0.0, height: 0.03 }, eyesY: 0.02 };
const P = (color: string): Layer => ({ t: "plain", color }), B = (s0: number, s1: number, color: string): Layer => ({ t: "band", s0, s1, color }), O = (inner: string, a0 = 0.16, a1 = 0.4, s0 = 0.2): Layer => ({ t: "open", s0, s1: 1.28, a0, a1, inner }), N = (a: number, color: string, s1 = 0.9, s0 = 0): Layer => ({ t: "panel", s0, s1, a, color }), U = (color: string, n = 3, ang = 0, s0 = 0.2, s1 = 0.8, r = 0.036): Layer => ({ t: "buttons", ang, s0, s1, n, r, color });
const M = (id: string, width: number, clothes: Layer[], hair: Style3["hair"], o: Partial<Style3> = {}, hat?: Member["hat"], k?: number): Member => ({ id, face: REST, hat, k, style: { ...BASE, width, clothes, hair, ...o } });
/** HIM: canary coat, white shirt, red cravat, ginger hair with a lock; one blue eye and one empty socket (image left) */
const GINGER = { color: "#f07a2a", theta: 0.7, spikes: 9, amp: 0.07, vol: 0.08 };
export const HE = M("he", 0.98, [P("#f7c32e"), O("#fffaf0", 0.2, 0.46, 0.12), B(0.98, 1.12, "#e0433a")], GINGER, { mark: { t: "noEye", side: -1 } }, { kind: "quiff", color: "#f07a2a" });
export const MAKER = M("maker", 1.14, [P("#b58be0"), N(1.2, "#23407a", 0.82), B(0.4, 0.5, "#eeb53c")], { color: "#e8e2ee", theta: 0.95 }, { mark: { t: "mustache" } }, { kind: "pillbox", color: "#f0705c", band: "#eeb53c" });
export const BOY = M("boy", 0.98, [P("#ee5a2e"), N(0.8, "#fff2d8", 0.8), B(0.9, 1.0, "#fff2d8")], { color: "#5a2f22", theta: 0.72, tufts: 3, vol: 0.12 }, {}, { kind: "cap", color: "#2f9bea" }, 0.72);
export const FRIENDS = [
  M("fr_green", 1.26, [P("#2f9c68"), O("#fff6e6", 0.2, 0.5), U("#f2b92e", 4)], { color: "#7a3f24", theta: 0.78 }, {}, { kind: "bowler", color: "#23553f", band: "#f2c14a" }),
  M("fr_pink", 1.04, [P("#f06a9a"), O("#fff6e6", 0.16, 0.4), B(0.96, 1.08, "#23407a")], { color: "#c9c4d8", theta: 0.75 }, { mark: { t: "mustache" } }),
  M("fr_purple", 0.84, [P("#7a4bb0"), O("#ffe27a", 0.14, 0.36), B(0.98, 1.1, "#fff6e6")], { color: "#f2c14a", theta: 0.72, tufts: 5, vol: 0.12 })];
export const SELLER = M("seller", 0.88, [P("#e0433a"), O("#ffffff", 0.16, 0.42), B(0.5, 0.62, "#2f5fc4")], { color: "#2a1d2e", theta: 0.75 }, { mark: { t: "mustache" } }, { kind: "tophat", color: "#2f5fc4", band: "#ffffff" });
export const LAPIDARY = M("lapidary", 1.2, [P("#3fb0a0"), N(1.1, "#c8602a", 0.95)], { color: "#4a3a34", theta: 0.82 }, {}, { kind: "cap", color: "#8d6fd1" });
export const MAID = M("maid", 1.0, [P("#2a3560"), N(0.9, "#fffaf2", 0.95), B(0.96, 1.08, "#fffaf2")], { color: "#d9742c", theta: 0.85 }, { mark: { t: "noEye", side: -1 } }, { kind: "mobcap" });
export const LADY = M("lady", 1.22, [P("#d63384"), B(0.42, 0.54, "#ffe27a"), B(0.92, 1.08, "#ffe9f4")], { color: "#f0e6f6", theta: 0.85 }, {}, { kind: "updo", color: "#f0e6f6", band: "#ffe27a" });
/** they limp back: each one with an eye worse than the last (image left) */
const bad = { mark: { t: "noEye" as const, side: -1 as const } };
export const CLIENTS = [
  M("cl_blue", 1.2, [P("#3f8fe0"), O("#fff6e6"), U("#ffd14a")], { color: "#3b2a26", theta: 0.75 }, bad, { kind: "bowler", color: "#7a2438", band: "#f2c14a" }),
  M("cl_lady", 1.06, [P("#3fa872"), B(0.46, 0.58, "#ffd14a"), B(0.95, 1.08, "#fff4e2")], { color: "#c8502c", theta: 0.85 }, bad, { kind: "bonnet", color: "#f48fb1", band: "#ffffff" }),
  M("cl_old", 0.86, [P("#e5772c"), O("#fff6e6", 0.14, 0.36)], { color: "#eeeaf4", theta: 0.9, tufts: 4, vol: 0.12 }, bad),
  M("cl_fat", 1.36, [P("#8d5fc8"), O("#fff6e6", 0.2, 0.5), U("#f2b92e", 4)], { color: "#f2c14a", theta: 0.7 }, bad, { kind: "boater", color: "#f7e0a0", band: "#e0433a" })];
/** nine doctors: ink-blue coats, white cravats, each with a head of his own */
const hairs = ["#e8e2ee", "#7a3f24", "#f2c14a", "#2a1d2e", "#c8642c", "#c9c4d8", "#5a2f22", "#e0a03c", "#eeeaf4"], coats = ["#27408f", "#1f6f8a", "#3a2f7a"], wid = [1.2, 0.84, 1.08, 1.32, 0.92, 1.14, 0.8, 1.24, 1.0];
export const DOCTORS = hairs.map((h, i) => M(`doc${i}`, wid[i], [P(coats[i % 3]), O("#ffffff", 0.16, 0.44), B(0.98, 1.12, ["#ffffff", "#ffe27a", "#f48fb1"][i % 3])], { color: h, theta: 0.7 + 0.08 * (i % 3), ...(i % 2 ? { tufts: 4, vol: 0.12 } : {}) }, i % 3 === 1 ? { mark: { t: "mustache" } } : {}, i % 3 === 0 ? { kind: "mirror" } : undefined));
export const WIFE = M("wife", 1.04, [P("#ffd9e8"), B(0.98, 1.12, "#f06a9a"), U("#f06a9a", 3)], { color: "#6b2f22", theta: 0.85 }, {}, { kind: "mobcap" });
export const HE_BED = M("he", 0.98, [P("#dff0ff"), B(0.98, 1.1, "#f7c32e"), U("#f7c32e", 3)], GINGER, { mark: { t: "noEye", side: -1 } }, { kind: "nightcap", color: "#f7c32e", band: "#ffffff" });
export const GIRL = M("girl", 0.96, [P("#ff5a7a"), B(0.2, 0.3, "#ffe27a"), B(0.5, 0.6, "#ffe27a"), B(0.95, 1.08, "#ffffff")], { color: "#2a1a22", theta: 0.8, tufts: 5, vol: 0.12 }, { skin: "#f7cfa6", skinShade: [0.9, 0.82, 0.88] }, undefined, 0.76);

// Tirador sordo · THE CAST: data only. Invented designs, 2-4 big saturated shapes each.
import type { Style3 } from "../../kit/character/build";
import type { Layer } from "../../kit/character/paint";
import type { HatKind } from "./hats";
const BASE = { stripeA: "#E54826", stripeB: "#F9F0E7", bandana: "#E13525", dots: "#FBEDE6", skin: "#FFFDFA", skinShade: [0.9, 0.88, 0.97] as [number, number, number], hat: null };
export type Who = { id: string; style: Style3; hat: { kind: HatKind; color: string; band: string } };
const P = (color: string): Layer => ({ t: "plain", color }), B = (s0: number, s1: number, color: string): Layer => ({ t: "band", s0, s1, color }), O = (inner: string, a0 = 0.1, a1 = 0.42, s0 = 0.5): Layer => ({ t: "open", s0, s1: 1.28, a0, a1, inner });
const M = (id: string, width: number, clothes: Layer[], hair: Style3["hair"], hat: Who["hat"], o: Partial<Style3> = {}): Who => ({ id, hat, style: { ...BASE, width, clothes, hair, ...o } });
/** the marksman: mustard coat, teal scarf, russet hair, wide green hat */
export const SNIPER = M("sniper", 1.0, [P("#e0a02c"), O("#fff2d8", 0.08, 0.3), B(0.3, 0.42, "#5a3424"), B(0.92, 1.14, "#1f8f86")], { color: "#7a3420", theta: 0.84, spikes: 6, amp: 0.05 }, { kind: "felt", color: "#3f6a3a", band: "#f2bb3a" });
/** his companion: crimson coat, white crossed belts, blue cap */
export const MATE = M("mate", 1.08, [P("#c23a3a"), B(0.3, 0.42, "#f6ead2"), B(0.9, 1.06, "#f6ead2")], { color: "#2c2028", theta: 0.8 }, { kind: "montero", color: "#2f5f9a", band: "#f2e4c4" });
/** the general: purple tunic, white collar, gold sash, moustache, steel helmet with a red plume */
export const GENERAL = M("general", 1.18, [P("#6a2ea8"), O("#fff9ee", 0.06, 0.26, 0.85), B(0.28, 0.44, "#f2bb3a"), B(0, 0.1, "#3e1a68")], { color: "#3a2018", theta: 0.82 }, { kind: "helmet", color: "#b8c4d8", band: "#f2bb3a" }, { mark: { t: "mustache" } });
const SOLDIER = [P("#e8dcc0"), O("#7a4a2c", 0.0, 0.5, 0.2), B(0.3, 0.42, "#4a2c1c")];
export const GUNNER = M("gunner", 1.04, SOLDIER, { color: "#c0823a", theta: 0.8 }, { kind: "pot", color: "#8d96a6", band: "#5c6474" });
export const PIKE = M("pike", 0.94, SOLDIER, { color: "#4a2c20", theta: 0.8 }, { kind: "pot", color: "#8d96a6", band: "#5c6474" });

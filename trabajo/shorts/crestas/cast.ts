// Crestas · THE CAST: data only. Invented designs, 2-4 big saturated shapes each.
import type { Style3 } from "../../kit/character/build";
import type { Face } from "../../kit/character/skeleton";
import type { HatKind } from "./hats";
const SKIN = "#FFFDFA", BASE = { stripeA: "#E54826", stripeB: "#F9F0E7", bandana: "#E13525", dots: "#FBEDE6", skin: SKIN, skinShade: [0.9, 0.88, 0.97] as [number, number, number] };
export type Head = "beret" | "cap" | "coif" | null;
export interface Member { id: string; style: Style3; face: Face; head: Head; headColor?: string; /** hat from hats.ts */ hat?: { kind: HatKind; color?: string; band?: string } }
/** HIM: turquoise shirt, cream apron with a mustard belt, navy beret, waxed moustache */
export const HE: Member = { id: "he", head: "beret", headColor: "#2c3a86",
  style: { ...BASE, width: 0.96, hat: null, hair: { color: "#2d2030", theta: 0.72 }, mark: { t: "mustache" },
    clothes: [{ t: "plain", color: "#0f98a6" }, { t: "panel", s0: 0.0, s1: 0.92, a: 1.15, color: "#fbeed2" }, { t: "band", s0: 0.4, s1: 0.52, color: "#f0ae2c" }] },
  face: { eyes: "moon", lid: 0.5, mouth: "teeth", mouthTilt: -0.1, mouthScale: 1.1, brows: { ang: -0.2, height: 0.01 }, eyesY: 0.03 } };
const LAUGH: Face = { eyes: "arc", mouth: "laugh", mouthOpen: 1, brows: { ang: 0.2, height: 0.04 }, eyesY: 0.02 };
export const CAP: Member = { id: "cap", head: "cap", headColor: "#7a4a2c", face: LAUGH, style: { ...BASE, width: 1.12, hat: null, hair: { color: "#b8642c", theta: 0.8 }, clothes: [{ t: "plain", color: "#d8483c" }, { t: "open", s0: 0.3, s1: 1.28, a0: 0.16, a1: 0.34, inner: "#fff2d8" }, { t: "buttons", ang: 0.62, s0: 0.5, s1: 0.95, n: 3, r: 0.04, color: "#f2b92e" }] } };
export const COIF: Member = { id: "coif", head: "coif", headColor: "#fffaf0", face: LAUGH, style: { ...BASE, width: 1.06, hat: null, hair: { color: "#7a3f24", theta: 0.95 }, clothes: [{ t: "plain", color: "#6a4fb0" }, { t: "panel", s0: 0.0, s1: 0.66, a: 0.8, color: "#fff6e4" }, { t: "band", s0: 0.6, s1: 0.7, color: "#f48fb1" }] } };
export const STRAW: Member = { id: "straw", head: null, face: LAUGH, style: { ...BASE, width: 0.9, stripeA: "#2f62c9", stripeB: "#f7f0e8", hat: { t: "straw", color: "#f3d27a", band: "#d8483c" }, hair: { color: "#3b2a26", theta: 0.85 } } };

// ---------- the people of the film ----------
const REST: Face = { eyes: "moon", lid: 0.7, mouth: "line", brows: { ang: 0.0, height: 0.03 }, eyesY: 0.02 };
export const BUTCHER: Member = { id: "butcher", head: null, hat: { kind: "pillbox", color: "#fff6ea", band: "#d8483c" }, face: REST, style: { ...BASE, width: 1.32, stripeA: "#e0483e", stripeB: "#fff4e8", hat: null, hair: { color: "#5a2f22", theta: 0.62 }, mark: { t: "mustache" }, clothes: [{ t: "stripes", a: "#e0483e", b: "#fff4e8" }, { t: "panel", s0: 0.0, s1: 0.86, a: 1.2, color: "#fffaf0" }, { t: "band", s0: 0.38, s1: 0.46, color: "#c9a27a" }] } };
const cook = (id: string, width: number, band: string, hair: string, o: Partial<Style3> = {}): Member => ({ id, head: null, hat: { kind: "toque", color: "#ffffff", band }, face: REST, style: { ...BASE, width, hat: null, hair: { color: hair, theta: 0.7 }, clothes: [{ t: "plain", color: "#f4efe9" }, { t: "band", s0: 0.0, s1: 0.4, color: band }, { t: "band", s0: 0.94, s1: 1.08, color: band }, { t: "buttons", ang: 0.3, s0: 0.5, s1: 0.86, n: 3, r: 0.036, color: "#2a1620" }, { t: "buttons", ang: -0.3, s0: 0.5, s1: 0.86, n: 3, r: 0.036, color: "#2a1620" }], ...o } });
/** five cooks: fat, round, medium, wide, and the skinny one who trusts nobody */
export const COOKS: Member[] = [cook("cookFat", 1.36, "#e5483c", "#7a3f24", { mark: { t: "mustache" } }), cook("cookRound", 1.14, "#2f8fe0", "#2d2030"), cook("cookRed", 0.98, "#f0a52c", "#c8642c"), cook("cookWide", 1.22, "#3fa060", "#4a3a34", { mark: { t: "mustache" } }), cook("skinny", 0.68, "#7a4bb0", "#1f1a2a")];
export const PASTRY: Member = { id: "pastry", head: null, hat: { kind: "toque", color: "#fff6fa", band: "#f06a9a" }, face: REST, style: { ...BASE, width: 1.24, hat: null, hair: { color: "#e0a03c", theta: 0.7 }, clothes: [{ t: "plain", color: "#f7a6c0" }, { t: "panel", s0: 0.0, s1: 0.9, a: 1.1, color: "#fffaf4" }, { t: "band", s0: 0.42, s1: 0.52, color: "#8a4a2c" }] } };
export const LADY: Member = { id: "lady", head: null, hat: { kind: "bonnet", color: "#3fa872", band: "#ffd14a" }, face: REST, style: { ...BASE, width: 1.08, hat: null, hair: { color: "#8a3f1c", theta: 0.8 }, clothes: [{ t: "plain", color: "#2f9c68" }, { t: "band", s0: 0.46, s1: 0.58, color: "#ffd14a" }, { t: "panel", s0: 0.62, s1: 1.2, a: 0.5, color: "#fff4e2" }] } };
/** the rich at the table */
export const DINERS: Member[] = [
  { id: "duke", head: null, hat: { kind: "topper" }, face: REST, style: { ...BASE, width: 1.38, hat: null, hair: { color: "#e8e2ee", theta: 0.75 }, mark: { t: "mustache" }, clothes: [{ t: "plain", color: "#5b2f78" }, { t: "open", s0: 0.1, s1: 1.28, a0: 0.2, a1: 0.5, inner: "#fff6e6" }, { t: "buttons", ang: 0, s0: 0.2, s1: 0.8, n: 4, r: 0.034, color: "#f2b92e" }] } },
  { id: "dandy", head: null, hat: { kind: "bowler", color: "#c8383a", band: "#ffd14a" }, face: REST, style: { ...BASE, width: 0.86, hat: null, hair: { color: "#d9742c", theta: 0.78 }, clothes: [{ t: "plain", color: "#e5772c" }, { t: "open", s0: 0.0, s1: 1.28, a0: 0.14, a1: 0.36, inner: "#fff6e6" }] } },
  { id: "banker", head: null, hat: { kind: "cap", color: "#2f8f6a" }, face: REST, style: { ...BASE, width: 1.16, hat: null, hair: { color: "#3b2a26", theta: 0.75 }, clothes: [{ t: "plain", color: "#2a9c7c" }, { t: "band", s0: 0.9, s1: 1.08, color: "#fff6e6" }, { t: "buttons", ang: 0, s0: 0.2, s1: 0.8, n: 4, r: 0.04, color: "#ffd14a" }] } },
  { id: "countess", head: null, face: REST, style: { ...BASE, width: 1.1, hat: null, hair: { color: "#f0b83c", theta: 0.8, tufts: 5, vol: 0.12 }, clothes: [{ t: "plain", color: "#e0528c" }, { t: "band", s0: 0.46, s1: 0.56, color: "#fff0f6" }, { t: "band", s0: 1.0, s1: 1.1, color: "#ffe27a" }] } }];
/** the statue: himself in ox palate */
const PINK = "#f7a3ac";
export const STATUE: Member = { id: "statue", head: "beret", headColor: "#e98a98", face: HE.face, style: { ...HE.style, skin: "#fbb9bd", skinShade: [0.9, 0.74, 0.82], hair: { color: "#e07f8c", theta: 0.72 }, clothes: [{ t: "plain", color: PINK }, ...[0.1, 0.24, 0.38, 0.52, 0.66, 0.8, 0.94].map((s) => ({ t: "band" as const, s0: s, s1: s + 0.055, color: "#ffd0d2" }))] } };

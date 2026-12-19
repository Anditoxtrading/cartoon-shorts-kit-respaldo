// Las diez monedas · THE CAST: data only, from the kit's original sheet (DECKHAND base). Kamakura townsfolk.
import type { Style3 } from "../../kit/character/build";
import type { Face } from "../../kit/character/skeleton";
import { DECKHAND } from "../torre_de_lluvia/cast";
import type { HatKind } from "./sombreros";

const SKIN = "#F6DCC4", SKIN_D = "#E8C0A0";
const base = { ...DECKHAND.style, skin: SKIN, skinShade: [0.88, 0.82, 0.84] as [number, number, number], hat: null as null };
export type Who = { id: string; style: Style3; hat?: { kind: HatKind; color: string; band?: string }; face: Face };
const hair = (color: string, theta = 0.72, tufts = 0) => ({ color, theta, tufts, vol: 0.1 });

/** THE JUDGE: patched hemp kimono, dark sash, low black cap, thin moustache */
export const JUEZ: Who = { id: "juez",
  style: { ...base, width: 1.12, size: 1.04, hair: undefined, mark: { t: "mustache" },
    clothes: [{ t: "plain", color: "#9a8a6c" }, { t: "open", s0: 0.72, s1: 1.2, a0: 0.02, a1: 0.55, inner: "#e8dcc0" }, { t: "band", s0: 0.4, s1: 0.56, color: "#3a2e2a" }, { t: "panel", s0: 0.06, s1: 0.4, a: 0.55, color: "#5c5244" }, { t: "panel", s0: 0.14, s1: 0.28, a: 0.18, color: "#8a6a4a" }, { t: "ribs", s0: 0.62, s1: 0.95, n: 2, color: "#6a5a44" }, { t: "panel", s0: 0.6, s1: 0.7, a: 0.12, color: "#7a6a50" }] },
  hat: { kind: "eboshi", color: "#17151c" }, face: { eyes: "moon", lid: 0.4, mouth: "line", brows: { ang: -0.05, height: 0.04 }, eyesY: 0.0 } };
export const CRIADO: Who = { id: "criado",
  style: { ...base, width: 0.98, size: 0.9, hair: hair("#20140c", 0.7, 2), clothes: [{ t: "plain", color: "#3f6a94" }, { t: "open", s0: 0.75, s1: 1.2, a0: 0.02, a1: 0.45, inner: "#e8e0d0" }, { t: "band", s0: 0.42, s1: 0.52, color: "#c8a048" }] },
  hat: { kind: "hachimaki", color: "#f0e8d8" }, face: { eyes: "O", mouth: "o", brows: { ang: 0.2, height: 0.06 }, eyesY: 0.02 } };
export const COMERCIANTE: Who = { id: "comerciante",
  style: { ...base, width: 1.5, size: 1.02, hair: hair("#241610", 0.55), clothes: [{ t: "plain", color: "#2f8a6a" }, { t: "open", s0: 0.75, s1: 1.2, a0: 0.02, a1: 0.5, inner: "#f4e8c8" }, { t: "band", s0: 0.38, s1: 0.58, color: "#e0a828" }, { t: "ribs", s0: 0.68, s1: 1.0, n: 3, color: "#1e6248" }] },
  face: { eyes: "arc", mouth: "laugh", mouthOpen: 0.75, brows: { ang: 0.15, height: 0.06 }, eyesY: 0.0 } };

const town = (id: string, width: number, tunic: string, hairC: string, hat?: Who["hat"], size = 0.94): Who => ({ id,
  style: { ...base, width, size, skin: id.charCodeAt(id.length - 1) % 3 === 0 ? SKIN_D : SKIN, hair: hair(hairC, 0.68, 1),
    clothes: [{ t: "plain", color: tunic }, { t: "open", s0: 0.78, s1: 1.2, a0: 0.02, a1: 0.4, inner: "#e8dcc0" }, { t: "band", s0: 0.42, s1: 0.52, color: "#3a2c24" }] },
  hat, face: { eyes: "O", mouth: "line", eyesY: 0.02 } });
const TUNICS = ["#a8563a", "#4a6a8a", "#7a8a4a", "#c08a3a", "#8a4a5a", "#50788a", "#9a8a6a", "#b0442e"];
const HAIRS = ["#1c120c", "#2a1a10", "#e8e4dc", "#3a2414", "#141010"];
export const PUEBLO: Who[] = Array.from({ length: 48 }, (_, i) => town(`pb${i}`, 0.94 + ((i * 37) % 7) * 0.05, TUNICS[i % TUNICS.length], HAIRS[(i * 3) % 5],
  i % 4 === 0 ? { kind: "kasa", color: "#d8b868", band: "#8a6a30" } : i % 4 === 1 ? { kind: "tenugui", color: ["#f0e8d8", "#c8503a", "#4a6a9a"][i % 3] } : i % 4 === 2 ? { kind: "hachimaki", color: "#f0e8d8" } : undefined,
  i % 9 === 5 ? 0.7 : 0.88 + ((i * 53) % 5) * 0.03));

/** the torch seller, the rice seller, the sandal maker, the baker, two grandmothers, four fishermen */
export const VENDEDOR: Who = town("vendedor", 1.1, "#7a4a2a", "#1c120c", { kind: "tenugui", color: "#c8503a" }, 0.95);
VENDEDOR.style = { ...VENDEDOR.style, clothes: [...(VENDEDOR.style.clothes ?? []), { t: "panel", s0: 0.1, s1: 0.7, a: 0.45, color: "#3a3028" }] };
VENDEDOR.face = { eyes: "O", mouth: "smile", eyesY: 0.02 };
export const ARROCERO: Who = town("arrocero", 1.25, "#d8c8a0", "#2a1a10", { kind: "hachimaki", color: "#4a6a9a" }, 0.96);
export const SANDALERO: Who = town("sandalero", 0.98, "#6a7a4a", "#e8e4dc", undefined, 0.9);
export const PANADERO: Who = town("panadero", 1.3, "#f0ece0", "#2a1a10", { kind: "tenugui", color: "#f8f6f0" }, 0.97);
PANADERO.face = { eyes: "O", mouth: "smile", eyesY: 0.02 };
export const ABUELAS: Who[] = [town("abuela0", 1.0, "#6a4a6a", "#f0ece4", undefined, 0.82), town("abuela1", 1.05, "#4a5a7a", "#e8e4dc", undefined, 0.8)];
export const PESCADORES: Who[] = [0, 1, 2, 3].map((i) => town(`pesc${i}`, 1.0 + i * 0.05, ["#4a6a8a", "#50788a", "#3a5a6a", "#6a7a8a"][i], "#1c120c", { kind: "kasa", color: "#d8b868", band: "#8a6a30" }, 0.92));

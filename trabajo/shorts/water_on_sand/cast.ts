// water_on_sand · THE CAST: data only (styles and resting faces). Invented designs (sheet §7: 2-4 big saturated shapes, at most one mark).
// Ancient-Egypt work site read through the kit's shapes: head cloths (the kit's bandana), a black bob wig (hair), linen kilts and broad collars as bands.
import type { Style3 } from "../../kit/character/build";
import type { Face } from "../../kit/character/skeleton";

const SKIN = "#F7EFE8", SHADE: [number, number, number] = [0.8, 0.76, 0.93];   // the grade lifts it: measured face L* 99.9 with #FFF4E8 (target 96-99)   // white skin, lilac shade (sheet §8); the site light tints it
const LINEN = "#EFE0C2", GOLD = "#F2B92E", TURQ = "#0A97A3", RED = "#D9392B", LAPIS = "#2F5FB0";

export interface CastMember { id: string; style: Style3; face: Face }

/** THE MAN WITH THE JUG (hero): turquoise head cloth with cream dots, bare chest, gold-and-turquoise collar, linen kilt with a red belt. Calm, knowing. */
export const HERO: CastMember = {
  id: "hero",
  style: { stripeA: LINEN, stripeB: LINEN, bandana: TURQ, dots: "#FFF1C4", skin: SKIN, skinShade: SHADE, width: 0.98, seed: 3,
    clothes: [{ t: "plain", color: "#FCF2E6" }, { t: "band", s0: 0, s1: 0.4, color: LINEN }, { t: "band", s0: 0.36, s1: 0.45, color: RED },
      { t: "band", s0: 0.86, s1: 0.95, color: TURQ }, { t: "band", s0: 0.95, s1: 1.04, color: GOLD }] },
  face: { eyes: "moon", lid: 0.5, mouth: "smirk", mouthTilt: 0.1, brows: { ang: -0.06, height: 0 }, eyesY: 0.02 },
};

/** THE OVERSEER (the mocker): bigger, red tunic with a gold belt, black bob wig and a big moustache. Carries a staff. */
export const OVERSEER: CastMember = {
  id: "overseer",
  style: { stripeA: RED, stripeB: RED, bandana: RED, dots: RED, skin: SKIN, skinShade: SHADE, width: 1.2, size: 1.07, seed: 11,
    clothes: [{ t: "plain", color: "#C8322A" }, { t: "band", s0: 0.3, s1: 0.42, color: GOLD }, { t: "panel", s0: 0, s1: 0.3, a: 0.32, color: LINEN }],
    hat: null, hair: { color: "#2A1B24", theta: 0.98, amp: 0.04, spikes: 14 }, mark: { t: "mustache" } },
  face: { eyes: "moon", lid: 0.35, mouth: "smirk", mouthTilt: -0.15, brows: { ang: 0.12, height: 0.02 }, eyesY: 0.04 },
};
/** the overseer laughing his head off (row 2) */
export const OVERSEER_LAUGH: Face = { eyes: "arc", mouth: "laugh", mouthOpen: 0.6, mouthScale: 0.9, brows: { ang: 0.2, height: 0.06 }, eyesY: 0.02 };   // half-open: a full laugh hides the moustache

/** THE EAGER HELPER (empties the bucket, row 16): small, blue-and-cream striped shirt, yellow head cloth with red dots, round eyes. */
export const HELPER: CastMember = {
  id: "helper",
  style: { stripeA: LAPIS, stripeB: "#F5ECE2", bandana: GOLD, dots: RED, skin: SKIN, skinShade: SHADE, size: 0.92, width: 0.95, seed: 7 },
  face: { eyes: "O", mouth: "smile", brows: { ang: 0.1, height: 0.04 }, eyesY: 0.0 },
};

/** WORKERS on the ropes (re-used with variations): ochre kilt + white cloth; green kilt + brown hair; lapis kilt + red cloth */
export const WORKERS: CastMember[] = [
  { id: "workerA", style: { stripeA: LINEN, stripeB: LINEN, bandana: "#F7F2EA", dots: LAPIS, skin: SKIN, skinShade: SHADE, seed: 21,
      clothes: [{ t: "plain", color: "#FCF2E6" }, { t: "band", s0: 0, s1: 0.42, color: "#E08A2B" }] }, face: { eyes: "moon", lid: 0.55, mouth: "line" } },
  { id: "workerB", style: { stripeA: LINEN, stripeB: LINEN, bandana: "#2E9D5B", dots: "#2E9D5B", skin: SKIN, skinShade: SHADE, seed: 22, hat: null, hair: { color: "#5A3626", theta: 0.85 },
      clothes: [{ t: "plain", color: "#FCF2E6" }, { t: "band", s0: 0, s1: 0.42, color: "#2E9D5B" }, { t: "band", s0: 0.4, s1: 0.47, color: GOLD }] }, face: { eyes: "line", mouth: "wavy" } },
  { id: "workerC", style: { stripeA: LINEN, stripeB: LINEN, bandana: RED, dots: "#FFF1C4", skin: SKIN, skinShade: SHADE, seed: 23, width: 1.08,
      clothes: [{ t: "plain", color: "#FCF2E6" }, { t: "band", s0: 0, s1: 0.42, color: LAPIS }] }, face: { eyes: "O", mouth: "o" } },
];

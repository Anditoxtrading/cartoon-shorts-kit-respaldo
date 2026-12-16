# Changelog

## 1.2 (2026-12-14)
What was learned making "La bala hecha de catedral" (a bullet chased from a cathedral tower, 818 frames without a cut).

- **New: long takes, drones and chases.** `kit/flight.ts` (camera keys that never overshoot, keys measured from a moving object, drone take-off with a half turn, knocks), `references/long_takes_and_drones.md`, and `examples/long_take/` (`npm run check:flight`).
- **New checker for long takes:** `checkers/film_check.ts` shoots rays at the real set: turn, jerk, air to walls, hidden faces, objects out of frame or under the captions, hands that jump, the loop. `checkers/fake_dom.ts` builds painted sets in node.
- **New: more realistic sets.** `kit/real_materials.ts` (photo textures in metres with weathering) and `scripts/bake_textures.py`.
- **New: a fallen character keeps its face.** `kit/character/lying.ts`.
- **New: sound without recordings.** `audio/synth.py` (50 effects, ambience, a band for an original bed, cue list) and `audio/word_check.py` (are all the words understood in the mix?).
- Nine new rows in `references/known_errors.md`; additions to acting, look, camera and sound. Nothing that existed in `kit/`, `checkers/` or `audio/` was changed.

## 1.1 (2026-12-13)
Fixes reported by a viewer of the demo video. Thank you.

- **Contact checker no longer passes when nothing is checked.** An empty spec, or a check whose frame span is empty, now FAILS.
- **A floating foot now FAILS.** A foot declared planted must be on the ground for the whole span (or at least `minOnGround` of it, for walks). Before, a foot that never touched the ground passed, because only the frames on the ground were measured. The report now also prints the highest lift.
- **The head is checked too.** The example measures each character as two capsules, torso and head; the head is wider than the torso (head radius + ink ring), so a head that pokes into something is caught. New helper `airTo(surface, center, r)` for a head near a seat back, a beam or a door frame.
- **The stricter checker found a real flaw in the example:** the captain's relaxed foot hovered up to 2.9 cm above the deck. The free foot now rests exactly on its toe, and the check measures the toe tip.
- **Docs now say what the shadows really are:** soft blob contact shadows, not silhouette shadows.
- **README "Honest limits"** now lists what is not in the kit: no production layer (shot list, transitions, beats, captions), no interiors, city or crowd sets.

## 1.0 (2026-12-12)
First release.

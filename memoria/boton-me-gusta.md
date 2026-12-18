---
name: boton-me-gusta
description: Every short carries the mid-video "me gusta" column with the tiny ZUNARA mascot hopping on the buttons, no pause
metadata:
  type: feedback
---

On 2026-12-17 the user asked for a like prompt in every short: no pause, a subtle animation mid-video. They first rejected a brand card with the mascot as too elaborate. They wanted something simpler, "like the button frame YouTube has", with the buttons being pressed. Then they asked for the ZUNARA mascot, very small, hopping on each button. Built as `marca/me_gusta.py` in the working copy: a column of round dark buttons (Me gusta, Comentar, Guardar, Compartir) with drawn icons (no platform logos, no fake counts). The mini mascot drops on the heart (it turns red), hops down and presses share, then leaves. After seeing it the user asked for it lower and slower ("casi ni me di cuenta"), and for the subtitles to stay exactly as they are: now 104 frames (3.5 s) at y 820. Then they asked for it on the LEFT of the video instead of the right: x 14, SIDE = -1.

**Why:** the shorts had no prompt to like them; the user wants it without stopping the story.
**How to apply:** in every new short, lay it over the frames at encode time in `entrega.py` (x 14, y 820, on the left, from `ME_GUSTA_F`; never move the subtitles for it), with soft taps in `mezcla.py` at the same frames. Choose a calm beat at 35-70 % of the video with a free left side, and never cover the payoff line. Rule written in the skill (SKILL.md step 8). First used in agua_del_ganges at f1254 (over the open sea). Related: [[zunara-marca]], [[subtitulos-una-palabra]].

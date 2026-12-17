---
name: ejercito-multitud
description: "When the script says army/troops/soldiers, show dozens on screen, never a handful"
metadata:
  node_type: memory
  type: feedback
  originSessionId: 3d811b44-3578-4639-aa84-e1e66c9891a4
  modified: 2026-12-17T11:39:27.997Z
---

On 2026-12-17 the user rejected Cometa de fuego v1: «Habla de ejército pero no colocaste un ejército, solo algunos soldados.»

**Why:** a viewer hears "army" and sees six people; the image contradicts the narration and the scale of the story is lost.
**How to apply:** whenever the narration mentions an army, troops, soldiers, a crowd or a town rising, fill the frame with ≥ 30 figures in ranks that recede into the background (each with a weapon, torch or flag, each moving), with the two sides in clearly different colours and helmets. Add it to the short's RULES.md and as a check that counts heads inside the frame (see R14 in shorts/cometa_de_fuego/checks.ts and the grid()/ranks() helpers in its actuacion.ts). Part of [[calidad-animacion]].

# Long takes, drone flights and chasing an object

Purpose: how to make the camera fly for 10-30 s without a cut, and how to chase something fast (a bullet, a bird, a cart). Read it in steps 2, 3 and 6 when the short has a drone shot, a flythrough or a chase. Measured on "La bala hecha de catedral": 61.6 s, 5 cuts, one take of 818 f and one of 386 f, every check in PASS.

Code: `kit/flight.ts` (camera), `checkers/film_check.ts` (checks), `examples/long_take/checks.ts` (a small take to copy; `npm run check:flight`).

## 1. Plan it before building
- **One continuous world.** A camera can only fly between two places that exist in the same space at their real distance. Build the places of the take in ONE set (this is the exception to "each place at its own world offset").
- Leave real distance: 110-140 m between the one who shoots and the target reads as "far". A street that opens like a funnel towards the landmark shows the whole landmark from the far end.
- With long takes 5-8 cuts per short are enough; the 10-18 transitions per minute of `camera_and_cuts.md` are for shorts made of cuts. The change of scale every 2-4 s stays: the take itself goes from face to wide view to macro.
- Production sheet: one row per stretch of the take, with its frames, what is seen and which word it lands on. Write down where the camera is looking at every joint.
- Detail goes where the lens passes. Roofs, chimneys, back walls and the far side are seen from a drone: look along the whole path.

## 2. The camera
| Rule | Number |
|---|---|
| Turn | ≤ 6°/f |
| Jerk (change of the turn) | ≤ 1.2°/f² |
| Vertical field | 74-98°; 92-98 only while it flies fast |
| Roll | ≤ 18°, leaning into the curve, back to 0 before a face |
| Air to walls | ≥ 0.35 m; to a head ≥ 0.6 m |
| Outside the declared flights | ≤ 5 cm/f |
| Still frames | ≤ 5 % (the drone hover, 2 cm, already solves it) |

- Keys are `[frame, position, look-at point, fov, roll]`, in a monotone curve: it never overshoots a key. Two keys close in time and far in space are the usual cause of a jerk: move the key, do not add more.
- The look-at point never passes near the camera: the picture whips round. Keep it ≥ 4 m away in a flight.
- **Half turn of a drone** (`spiralUp`): climb over the subject until you look almost straight down (−74°), turn there at constant speed (about 4.5°/f, ramps of a quarter of the move) and lift the look to the horizon. 180° needs ≥ 55 f. The same turn with a level look goes at 14°/f and looks like a mistake. Turn towards the side that has no houses.
- A knock shakes the camera only on a physical hit (`knocks`), 14 f.

## 3. Chasing an object
1. The object is a pure function: `z(F)` (how far it is at each frame) and `y(z)` (its height over each place). The camera, the cloths it tears, the heads that turn, the sound cues and the checks all read it.
2. The camera keys of the chase are metres **from the object** (`rel: true`). Change the path or the speed and the camera still works.
3. Vary the place round the object every 1.5-3 s: behind, beside, ahead looking back, underneath. Always the object in the central third and above the captions (y ≤ 0.66).
4. Fly **just over the roofs** (1-2 m), not at the height of the horizon: speed is seen against things that pass close.
5. Give it things to go through: hanging sheets (the hole is centred on the ball, the ball is seen through it and the cloth opens afterwards, over the lens), a gap between soldiers who duck, a weather vane that spins.
6. `crossings(z, level)` says on which frame it passes each thing, also on the way back if time is rewound.
7. **Near the end, slow it down**: the object almost still, the camera round it, for the explanation. Then full speed again.
8. The real size is not visible: draw it bigger (the 2 cm ball was drawn with 22 cm) and let it grow out of the barrel in the first half metre.
9. To compare two flights (short gun / long gun): side view, fat dots, the same start, a mark where the short one falls, and no birds in the picture.

## 4. The loop
- Whatever is in frame on f0 must be back in its place at the end: hands, face, gun, bell, swinging things. Use one function, `loopF = (F) => (F >= HOME ? F - END : F)`, from a frame HOME where the actor is out of sight: from there he lives in the frames before f0.
- **Everything that swings or turns with the frame uses `loopF`**, not `F`, or it jumps at the joint.
- Check: camera ≤ 2 cm, hands and props ≤ 3 cm, same eyes. Then look at the strip (last 12 f + first 6).

## 5. Checks (before any render)
`FilmCheck`: `camera()`, `walls(grid)`, `focus(grid, faces)`, `inFrame("the ball", …)`, `handJumps(…)`, `loop(points)`. Add one line per note from the user. The grid shoots thousands of rays at the real triangles (650 000 triangles in well under a minute). Instanced meshes are not measured: keep them away from the path or look.

Measured with numbers, then **looked at**: what no check sees is the silhouette. Any upright or horizontal thing (rest of a gun, barrel, horn, pole) is checked by eye against every body along the WHOLE take: it can read as a third leg or as something obscene. The cure is to orbit past on the other side, or to film the gun always from the side.

## 6. Render and review in blocks
- 3-4 blocks of 450-700 f. Each one: checks in PASS → contact sheet → 540p render → independent review → user. Keep a copy of the source of every approved block and compare frames afterwards: an approved block does not change.
- Scan the render for pops: the mean difference between neighbouring frames, against the median of its surroundings. Real cuts, the smoke and things that cross the lens are the only peaks allowed.
- Cost on a small card (2 GB, one tab): about 10 min for 1848 f at 540p, 17 min at 1080p.

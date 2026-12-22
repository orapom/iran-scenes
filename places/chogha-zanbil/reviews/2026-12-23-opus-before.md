# Chogha Zanbil: independent review before pass 1 (23 Dec 2026)

Reviewer: `claude-opus-5-6`; did not build the scene and read no earlier review, score or changelog. Version: 28de07a (live).
Looked at: 7 day frames and 2 night frames at 1280×800, 1 phone frame (day), beside the photos in `refs/` and the aerial site plan.
Judged from still frames; the layout of the far parts was also checked in the scene code. Not walked.

## Scores (era today)

| Part | Realism | Accuracy | Built % | Worst fault |
|---|---|---|---|---|
| whole | 4.5 | 4.5 | 35 | orange box walls; most of the site missing |
| ziggurat | 5 | 5 | 75 | flat orange walls without worn brick relief |
| gates and stairs | 4 | 4 | 35 | flat brick plane and thin floating arch, no deep passage |
| ring wall and courts | 4.5 | 4 | 35 | square kerbed platform, wall only a stub |
| temples | 3.5 | 3 | 10 | scattered blocks, not room plans |
| temenos wall | 3.5 | 3 | 25 | regular square, not the real irregular line |
| outer wall and royal quarter | 0 | 0 | 0 | does not exist |
| ground and plants | 4.5 | 4 | 40 | smooth flat dunes, faceted trees |
| night light | 5.5 | 5 | 60 | separate scallops; dark gate; black ground |

Era complete: whole 0 / 0, built 0 % (no reconstruction yet).
Built % is an estimate from the frames, the plan and the code.

## Findings, worst first

1. **The brick is a flat printed pattern** (`day-wall`, `day-gate`; photos r04, r38, r42). In r04 the bricks are pinkish buff,
   chipped and rounded, with deep, uneven, half-empty joints and lines of cuneiform on some. The scene has clean, equal orange
   rectangles, about 4:1 against about 2:1 in r04, with soft drawn joints, straight wall edges and dark patches that follow
   whole bricks in steps. No inscribed brick can be seen in `day-wall`. Fix: real relief and broken edges near the visitor, size
   from a measured brick, a paler and less saturated colour, stains that run down (r20), inscribed courses from a sourced text.
2. **Most of the place is missing or generic** (`day-air`, `day-temple`; site plan `plan1`, photo r39). The plan shows temples
   touching the north-west side, a row of temples in the east corner of the temenos, and the palaces, tombs and another temple
   beyond. The scene has a few empty rectangles and loose brick blocks. The outermost wall in the code is a regular square 190 m
   from the centre, while the plan shows an irregular line with the ziggurat well off its middle. Fix: lay all of it out from the plan.
3. **The gate is not the real gate** (`day-gate`, `day-stair`; photos r19, r30, r48). The photos show a broad flight between
   brick cheeks, deep stepped jambs, a tall narrow slot and an arch far inside. The scene shows a shallow opening closed by a
   brick plane, with a thin zigzag arch of separate blocks and gaps between them. The stairs seen in `day-air` are plain thin
   flights. `day-stair` stands so close to the steps that only blurred brick texture fills the frame.
4. **Ring wall and court have the wrong shape** (`day-air`, `day-open`; plan, photos r51, r01, r31). In r51 a long, smooth,
   mud-plastered wall with buttresses closes the whole foot and swings well away from the building; the plan shows it rounded
   and many-sided. The scene has a low broken brick stub parallel to the ziggurat on a clean square slab with a kerb. The worn,
   patchy paving, information stands, rope posts and stone vessel of r01 and r39 are not visible.
5. **The upper stages are too regular and the mud core looks like cloth** (`day-open`, `day-top`; photos r51, r42, r19).
   The photos have long continuous facings, thick bands of rough broken brick, small stairs and rounded mud between them. The
   scene has rows of separate boxes with toothed tops. Close up the core shows contour rings and stretched streaks like wood
   grain, sharp little peaks, and grey faceted stones scattered evenly.
6. **Daylight contradicts itself** (`day-open`, `day-temple`, `phone-open`; photos r51, r20). A huge white sun stands behind the
   ziggurat, yet both faces towards the viewer are evenly lit. It fills much of the phone sky. It also sits at almost the same
   place on screen in `day-open` and `day-temple`; check whether it follows the camera (shared sky: tell the coordinator).
   Fix: sun behind or beside the viewer, smaller glare, stronger contact shadows under walls and ledges.
7. **The ground is a smooth plain with toy plants** (`day-temple`, `day-open`; photo r51, web/w36, plan). The real ground is
   stony, crusted and cut by runnels, with rounded green bushes, and falls into deep gullies towards the river. The scene has
   soft dunes with a repeated ripple, flat bright green patches, spiky tufts and faceted grey trees. The horizon is a ruled line.
8. **Night light is made of separate orange pools** (`night-open`, `night-gate`; photo r18). In r18 broad light covers whole
   terraces almost evenly and leaves the ring wall and mound dark. The scene repeats the same scallop on every bay, the gate
   is nearly black and the foreground disappears.
   r18 is a dusk photo, so the ground may be somewhat darker than there.

## What to keep
- The corner view, the broad stepped mass, the tall corner on the left and the pale mound beside it: the place is recognised at once.
- Buttressed bays on the first stage, the plinth under them, the small drain holes and the round altar before the gate.
- Small groups of people, which give the scale; the path leading in; pale mud against darker brick.
- The night idea: warm lit terraces, dark mound, dark blue sky.

## Camera spots (use the same ones after the pass)
Position → target, in metres. The log times are from this run and are not a frame-budget test at 2560×1600.

| Frame | Spot | Log |
|---|---|---|
| day-open, night-open, phone-open | default opening view | 8.9 / 4.3 ms / not logged here |
| day-gate, night-gate | 0,1.7,64 → 0,5,49 | 7.0 ms (day) |
| day-wall | 30,1.7,60 → 34,3,48 | 7.0 ms |
| day-stair | 0,3,50 → 0,7,40 | 9.6 ms |
| day-temple | 120,1.7,190 → 134,0.5,160 | 8.1 ms |
| day-top | 0,24,46 → 0,18,0 | 6.6 ms |
| day-air | 180,110,190 → 0,0,0 | 11.7 ms |

Add next time: a gate view from the court about 15 m out, the altar and court, and a night view at the wall.

Photos used: r51 (classic view), r01, r04, r18, r19, r20, r22, r30, r31, r38, r39, r42, r48, web/w36, and the site plan `plan1`.

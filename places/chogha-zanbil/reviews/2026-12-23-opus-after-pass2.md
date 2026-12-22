# Independent review after pass 2, 23 Dec 2026

Reviewer: claude-opus-5-6, which did not build the scene. Version: PASS2. Seen: still frames only (day, night, phone), not the
running scene. Earlier reviews and scores were not read. Scale: docs/GUIDE.md, "Scoring, the same for every scene".
`built_pct` is an estimate from the frames. Photos are in `refs/`; "plan" is the labelled satellite plan (`plan1.jpg`).

## Scores: today

| Part | Realism | Accuracy | Built % | Worst fault |
|---|---|---|---|---|
| whole | 5.5 | 6.5 | 80 | clean stepped blocks instead of a weathered ruin |
| ziggurat | 5.5 | 6.5 | 85 | mud top like dunes and south-east scarp missing |
| gates and stairs | 6 | 6.5 | 75 | no arch over the south-west flight; steps unworn |
| ring wall and courts | 5 | 6 | 75 | ring wall reads as a low grey kerb with gaps |
| temples | 4.5 | 5 | 60 | pillow-like mounds with cut vertical sides |
| temenos wall | 4.5 | 5 | 60 | flat ribbon with one repeated brick patch |
| outer wall and royal quarter | 4.5 | 5 | 50 | palace a raised slab with no tomb pits to see |
| ground and plants | 5 | 5 | 60 | smeared dark texture and no gullies |
| night light | 6 | 6.5 | 80 | upper walls as bright as lower and no falloff |

## Scores: complete, about 1250 BC
Scored against the plan, NOTES.md and the published reconstruction (web/w19), not against photos of the ruin. Where README.md
says "inferred", accuracy means "plausible and declared", so it is held down.

| Part | Realism | Accuracy | Built % | Worst fault |
|---|---|---|---|---|
| whole | 5 | 6 | 70 | flat even brick and an empty plain |
| ziggurat | 5 | 6 | 75 | stages bare; south-east buttresses vanish in shade |
| gates and stairs | 6 | 5.5 | 80 | glazed frames and guardians at every gate inferred |
| ring wall and courts | 4.5 | 5.5 | 65 | close wall is blurred noise; court frame unusable |
| temples | 4 | 5 | 55 | bare plaster boxes with nothing for worship |
| temenos wall | 5 | 5 | 65 | blank plaster faces and visible seams |
| outer wall and royal quarter | 4 | 5 | 50 | palace a blank box; outer wall only seen far off |
| ground and plants | 4.5 | 5 | 50 | same ground as the ruin with no wear of a used city |
| night light | 5 | 5 | 65 | walls floodlit with no visible source |
| interiors | 3.5 | 4.5 | 30 | empty flat-lit corridor with blank walls |
| tombs | 5 | 5.5 | 55 | even brown light and nothing but a plain slab |
| guardians | 4.5 | 5 | 60 | doll-like bull with tube legs |
| people and camp | 4.5 | 4 | 45 | modern-looking robes and skullcaps; clone huts |

## Findings, worst first

1. **The top of the ruin is the wrong shape** (`today-day-open`, `today-day-scarp`, `today-day-top` against r51). In r51 one broad,
   finely gullied mound runs nearly level from the stump to the right, then ends in a dark broken scarp of brick and mud above the
   upper south-east wall. Here it is a set of small soft dunes that falls away early, and the scarp is absent. The stump is a smooth
   rounded block with stretched vertical streaks. *Fix:* rebuild the crest line from r51, cut the scarp, add erosion gullies (w36).
2. **Broken masonry is drawn as clean blocks** (`today-day-open`, `today-day-wall`, `today-day-gate` against r51, r37, r35). Wall tops
   step in neat rectangles; the torn band on the south-west is loose bricks dotted over sand, where r51 shows a solid ragged face of
   core brick. The real walls have lost bricks, eroded feet and changes between old and restored courses. *Fix:* ragged top courses,
   a real rubble face, hollows at the wall foot.
3. **Interiors and temple courts of the complete era are empty shells** (`complete-day-hall`, `complete-day-court`,
   `complete-day-kiririsha`, `complete-day-palace-tombs`). The hall is a blank corridor in flat brown light with no visible source;
   the courts are bare plaster with one round brick drum. The rooms of the first stage are not cut out (NOTES.md#ziggurat). *Fix:* light
   from doors, door leaves, benches, jars and offering tables of the kinds NOTES.md records, then the first-stage rooms.
4. **Plaster and ground fail at the visitor's distance** (`complete-day-ring-court`, `complete-day-temple`, `today-day-temenos`, both
   phone frames, against r39 and the foreground of r51). Close plaster turns into blurred, deep noise; the ground is one smeared dark
   pattern without real clods, brick chips, cracks or gullies, and it fills half the phone frame. *Fix:* a finer second scale, weaker
   normals close up, scattered real geometry near the camera, and gullies.
5. **Low ruins look like padded cushions** (`today-day-kiririsha`, `today-day-palace-tombs`, `today-day-palace-court`,
   `today-day-temenos` against r39, w36, w37 and plan nos. 3 and 12). Walls are swollen tops over knife-cut sides, with the same brick
   patch repeated. The palace sits on the plain like a raised slab, and the deep brick stair pits of the tombs (w37) cannot be made out.
   *Fix:* lower worn walls with sloping feet, spoil and exposed courses; open the tomb stairs.
6. **The sun stands in the picture but does not light it** (`today-day-open`, `complete-day-open`, both phone frames, against r51).
   A large white sun hangs behind the ziggurat, yet the faces towards the camera are sunlit. README.md says the sun is turned into the
   frame on purpose; it still contradicts every shadow, burns out the sky and draws the eye from the monument. A thin dark arc also
   shows in the glare. *Fix:* keep it out of the opening frame in this scene; r51 has a plain blue-grey sky.
7. **The whole ziggurat is too bare and even** (`complete-day-open`, `complete-day-wall` against w19 and NOTES.md#ziggurat). The
   south-east buttresses almost vanish in shade, so that side reads as flat sheets, while w19 shows a strong rhythm on every stage. The
   recorded band at every eleventh course is not readable. Pale blue hairlines under the crenels in `complete-day-wall` look like sky
   through a gap. *Fix:* more sky light and contact shade at the buttresses, a readable band, close the gap.
8. **People, camp and bull look like dolls** (`complete-day-gate`, `complete-day-bull`, `complete-day-open`, `complete-night-gate`,
   against NOTES.md#guardians and #camp). Long shirts and skullcaps read as modern, there are no women, and huts and tents are a few
   repeated shapes. The bull has tube legs and block hooves. At night the walls glow evenly to the top, although only small fire bowls
   are shown. *Fix:* sourced Elamite dress, varied camp, a remodelled bull, light that falls off from each fire.

## What to keep
- The classic view: the two-sided composition and the stepped outline are recognisable at once beside r51.
- Brick size, bond and colour at the south-west gate, and the stair between its flank blocks (`today-day-gate` against f77, w39).
- The wall on its brick plinth with drain holes (`today-day-wall` against r37, r35).
- Today's night: amber terraces under a dark mound and a dark ring wall, as in r18.
- The layout from the air: skewed enclosure, half-round ring wall, temple groups and square temples agree in kind with the plan.
- The glazed temple brick close up (`complete-day-top`), and README.md's open list of what is inferred.

## Smaller notes
- w39 and w32 show a round arch over the flight deep in a gate; `today-day-stair` shows a flat brick beam there. Check which gate each is.
- In `today-day-open` the ring wall is a low grey kerb with gaps; in r51 it is a taller, warm, nearly continuous wall.

## What the frames do not show well enough
- `complete-day-ring-court`: the camera is almost inside a wall. The complete court was scored from `-gate`, `-wall` and `-air` only.
- `today-day-temple` and `complete-day-temple` show the temenos wall, not a temple; temples rest on `-kiririsha` and `-air`.
- The outer wall appears only far off, in `-air` and distant views; its score is weak. No outer gate, reservoir or Nusku temple is seen close.
- `complete` tombs: one chamber, no entrance stair. The top temple's interior and the griffins are not seen.
- Night: no temple, tomb or temenos frame; no phone night frame.

## Camera spots
From `.work/rev2.json`: eye x,y,z then target x,y,z (then field of view if given). Day is 16:20 on 2027-04-08; night is `theme=night`.
`@` names a spot of the scene itself.

| Spot | Camera | Eras |
|---|---|---|
| open | the scene's opening view; also phone 375×812 | both, day and night (phone: day) |
| gate | 0,1.7,64 → 0,5,49 | both, day and night |
| wall | 30,1.7,60 → 34,3,48 | both |
| stair | 0,3.3,47 → 0,7,40 | both |
| temple | 120,3.4,190 → 134,2,160 | both |
| air | 180,110,190 → 0,0,0 | both |
| kiririsha | @kiririsha | both |
| palace-tombs | 470,14,-190 → 480,2,-250 | both |
| palace-court / court | @palace1-0 | today / complete (day and night) |
| top | 0,24,46 → 0,18,0 | today |
| top | -13,44.3,3 → -5,46,-2 | complete |
| temenos | 120,3.6,190 → 140,2,166 | today |
| temenos | 240,3.4,-125 → 219,5,-121 | complete |
| scarp | 75,9,40 → 20,17,0 | today |
| hall | @palace1-3 | complete |
| tomb | @tomb-0 | complete |
| ring-court | 62,1.7,58 → 20,8,45 (move it: inside a wall) | complete |
| bull | 0.3,3.2,58.6 → 3.35,2.95,54.2, 35° | complete |

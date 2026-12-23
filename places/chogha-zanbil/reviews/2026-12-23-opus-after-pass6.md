# Review after pass 6 (23 Dec 2026)

Reviewer: claude-opus-5-6, did not build the scene. Version: 6c8a033. Judged from still frames only (desktop day and night, one phone frame per era);
nothing was walked, no console or frame time was looked at. Earlier reviews and scores were not opened; while checking the CSV's last bytes the reviewer saw a few words of one
old `worst` note (about beards), and gave it no weight. r51 is not in `refs/` any more: the classic view was compared with r25, r26, r29 and r27 instead.

## 1. In the real place, not in the scene
Missing and on neither list (README "Known gaps", greyed areas of `sitemap.js`):
1. **A small structure outside the ring wall, north of the Royal Gate**: three dark blocks in a row at about x 91 to 99, z -9 to 11 (`overlay.jpg`).
2. **Two parallel walls** at about x 108 and 120, z 151 to 158, and **short parallel lines** at x 84 to 90, z 137 to 143 (`overlay.jpg`). Faint; may be trenches.
3. **An outer line south of the south-west temenos wall**, about 10 m outside it between x 90 and 180 (`overlay.jpg`): wall, bank or contour, not clear. The README's "second wall line" does not say which side it means.
4. **In the royal quarter** (`overlay-palaces.png`): a block at about 487, -456; a short wall at 533, -365; a line at 606 to 628, -335. Use unknown.
5. **Today, the visitor's things round the south-west altar**: information board and rope on posts (w32); rope also along the ziggurat's foot (f80) and the path (r15). Posts and
   boards exist in `camp.js`, but none stands in the `altar`, `wall` or `gate` frames.
6. **Today, the torn, half-buried paving**: broken slabs, bare earth and rubble (w32, r31). The court is one even tiled sheet.

Largest listed gaps, still open: the long structure of the north-west court (it fills most of that court on the plan) and the slanting line across the south-east court.

## 2. Scene over plan
Read by eye off the 10 m grid, ±0.5 m; the plan's own fit is only good to 1-2 m here, so the angles say more than the offsets.

| Thing | Difference |
|---|---|
| Ziggurat, north-east side | the plan's edge runs about 1.8° off the scene's: scene 4 m too far out at the north corner, 1 m at the east corner |
| Ziggurat, south-west side | about 1.5° off: scene 2 m short at the west corner, 1 m too far at the south corner |
| Ziggurat, north-west side | scene about 3 m too far out, parallel |
| Ziggurat, south-east side | scene about 1 m out, parallel |
| Small temple before the Royal Gate | 16 m built, 20.5 m on the map (listed as open) |
| Ring wall by the Royal Gate | up to about 1.5 m off the middle of the plan's wall |
| Temenos, south-west wall x 100 to 150 | up to about 2 m off the middle of the plan's wall |
| Temenos, west side z 110 to 150 | about 1.5 m |
| Temples and Palaces I-III | within the reading error where the plan is drawn; the completed south range of Palace III cannot be checked |

Some of the ziggurat's 1-3 m is the plinth (105.2 m) being compared with a plan block that may show the stage. The slope of two sides is not explained by that.

## 3. Scores
R realism, A accuracy, B built %.

| Part | today R | A | B | complete R | A | B |
|---|---|---|---|---|---|---|
| whole | 6 | 6.5 | 85 | 5.5 | 6 | 80 |
| ziggurat | 6.5 | 6.5 | 95 | 5.5 | 6 | 90 |
| gates and stairs | 6 | 6.5 | 90 | 6 | 6 | 90 |
| ring wall and courts | 5 | 5.5 | 75 | 5.5 | 6 | 75 |
| temples | 5 | 6 | 85 | 5.5 | 6 | 85 |
| temenos wall | 5 | 6 | 85 | 5.5 | 6 | 85 |
| outer wall and royal quarter | 5 | 6 | 80 | 5 | 6 | 80 |
| ground and plants | 5 | 5.5 | 85 | 5 | 5 | 80 |
| night light | 6 | 6 | 90 | 5.5 | 5 | 85 |
| interiors | | | | 5.5 | 5.5 | 80 |
| tombs | | | | 6 | 6 | 80 |
| guardians | | | | 5 | 5 | 60 |
| people and camp | | | | 5.5 | 5 | 75 |

Not shown well enough: the outer wall today has no close frame; the complete gateway is hidden by palms; only one tomb, one palace hall and the bull are seen (no griffin); the camp
only from afar; temples, palaces and tombs at night hardly at all. `built_pct` is an estimate from the frames and the plan.

## 4. Findings, worst first
1. **Today's round altar has zigzag brick courses** (surface). `today-day-altar` against w32. The courses of drum and steps go up and down like waves; in the photo they are level and only
   the bricks are worn. The same altar in `complete-day-altar` is right, so the fault comes with the aged finish. *Mend:* find what bends the courses at age 1 on curved walls
   (cause not traced) and switch it off there; wear the edges and drop single bricks instead.
2. **The court floor today is a clean tiled sheet** (surface, some shape). `today-day-wall`, `today-day-ringwall`, `today-day-swwall` against r31 and w32. Real: broken slabs in patches, earth
   between, rubble, puddle hollows. *Mend:* a mask from paving to bare earth, with 2-4 cm raised slab edges and loose pieces within 15 m of the paths.
3. **The ziggurat is a true square; plan and map say it is not** (shape). `overlay.jpg`, `today-day-above`; NOTES.md#angles gives corners up to 1.3° off. *Mend:* compare plan and map outline
   side by side, then move the four corners in `ziggurat-measures.js` and let every stage follow.
4. **Brick faces are too even** (surface). `today-day-gate`, `today-day-wall`, `today-day-stair` against w39, r31, r38. Real bricks differ from buff-yellow to red, with deep open joints, missing
   bricks and an eaten foot; steps are rounded. Here one orange pattern repeats and the steps are sharp-edged. *Mend:* colour by brick and by zone (yellower plinth), eroded lowest courses, worn
   step noses as geometry on the south-west gate first.
5. **Ruins outside the ring look like poured sand** (shape and surface). `today-day-p2`, `today-day-p3`, `today-day-kiririsha`, `today-day-temenos` against the wall remains in the middle distance of w36 (no close photo of them was looked at).
   Flat-topped slabs with one height, straight cut sides and rippled tops. *Mend:* vary the height along each wall, slump the sides into the floor, take out the ripples, add mud-brick courses
   on broken faces.
6. **The ground is a blotchy carpet of yellow and green** (surface). `today-day-open`, `today-day-air`, `complete-day-gateway` against r25, r27, r15, w36. The same patches at every scale, few real tufts
   near the eye, hardly any stones. *Mend:* clay as the base colour, green only in hollows and along paths' edges, dry grass as blades in drifts within 40 m.
7. **The complete city is bare and smooth** (surface and shape). `complete-day-temenos`, `complete-day-passage`, `complete-day-royal`, `complete-day-p2`. Same plaster everywhere, long blank walls, same crenels,
   empty ground between palaces; no wear at the foot, no drains, no trodden way to the doors. Not a photo matter: the excavated plan implies use. *Mend:* plaster tones by
   building, damp and mended foot zones, roof spouts, paths to each door, all marked inferred.
8. **The bull is a toy** (shape). `complete-day-bull` against the museum photographs named in NOTES.md#guardians (not among the frames' references looked at here, so its likeness is judged only as an animal).
   Post-like legs without joints, block hooves, a hump like a ball. *Mend:* remodel legs, neck and hump from the restored statue, and glaze it unevenly.

### The new spots
- **altar**: size, niche and two steps agree with w32 at a glance; today's surface fails (finding 1), complete is one of the better close views.
- **camp**: the group and the view up to the ziggurat work; the camp itself is behind the camera, so its tents and huts cannot be judged. Move the spot.
- **passage**: gate depth and narrow opening follow the plan; surface is one brown plaster, and the paving ends in a blurred edge against the earth.
- **susa**: the two walls running out before the gate are there as on the plan; they are blank, and no way leads to the gate in this frame.
- **river-view** against w36: hills, ring wall, temple remains and river lie in the right order. The mound in front is rounded dunes; in the photo it is cracked, with fallen clods and steep little scarps.
- **stair** against w39: vault and flight are there. The bricks on steps and side walls look too large and too sharp, and the steps are not worn.

Also seen: in `today-day-swwall` a visitor's scarf ends in a torn, jagged edge at the shoulders (people library: tell the coordinator). In `complete-night-open` the upper stages are lit
evenly from fires that are not visible from there, so it looks like floodlight; vary the bowls and let the top fall darker.

## 5. Keep
- The outline of the ruin from the classic spot, the torn brick band and its mud slopes (`open`, `torn`).
- Palace and temple plans traced from the excavation plan; the bent temenos and ring wall.
- The vaulted tomb, Temple B with its glazed bench, the lamplit hall.
- The glazed top temple close up; the inferred things being named as inferred.
- Today's amber night on the terraces with a dark mound, as in r18.

## 6. Camera spots
From `.work/rev6.json`: x, y, z of the eye, then of the point looked at (then the field of view). `@` is a site map jump. Day: 16:20 on 8 April.
- **Both eras:** open (default); gate 0,1.7,64 > 0,5,49; wall 30,1.7,60 > 34,3,48; stair 0,3.3,47 > 0,7,40; air 180,110,190 > 0,0,0; above 0,560,1 > 0,0,0 (50); kiririsha @kiririsha;
  palace-tombs 470,14,-190 > 480,2,-250; royal 520,70,-160 > 500,0,-330 (55); p2 480,24,-350 > 430,2,-390; p3 680,22,-380 > 630,3,-440; ringwall -10,5,-62 > -2,2,-84;
  swwall 4,1.7,58 > 2,2.2,76; altar -15.5,1.7,69 > -15.5,1.2,62.5.
- **Today:** torn 22,8.5,58 > 20,8.5,40; top 0,24,46 > 0,18,0; palace-court @palace1-0; temenos 120,3.6,190 > 140,2,166; scarp 75,9,40 > 20,17,0; river-view 2,29,2 > -14,20,-40 (55);
  mound 26,24,27 > 8,20,0. Night: open, gate.
- **Complete:** top -13,44.3,3 > -5,46,-2; court @palace1-0; hall @palace1-3; tomb @tomb-0; temenos 240,3.4,-125 > 219,5,-121; bull 0.3,3.2,58.6 > 3.35,2.95,54.2 (35); court-altars @nusku;
  storeroom @room-sw-1; store @room-sw-2; temple-a @room-se-2; temple-b @room-se-8; bench 7.6,1.7,72 > 8,1,77; gateway 690,4,-300 > 728,4,-332; camp 64,4,116 > 60,3.2,108;
  passage 236,3,-116 > 217.8,3,-121.4; susa -3,3,214 > 9,4,190. Night: open, gate, court, hall, susa, terrace 30,9.7,45 > -10,12,36.
- **Wanted next time:** the camp from inside, the outer wall today from 5 m, the gateway from beside the palms, a griffin, a temple and a tomb by night.

`refs/web/w18.jpg` is a sports newspaper page, not this place: drop it and its row in SOURCES.md.

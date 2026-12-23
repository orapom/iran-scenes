# Review after pass 12 — Chogha Zanbil, 23 Dec 2026

Reviewer: `claude-opus-5-6`, did not build it. Version 665011c, looked at through still frames only (no browser, no walking, nothing in
motion). Earlier reviews and scores not read. The panorama r51 is not among the local reference images, so the classic view was judged against
r27, taken from almost the same corner. Offsets are read off the overlays by eye, about ±1 m.

Not opened, so not judged: `today` p2; `complete` wall, bench, palace-tombs, p2, p3, phone, and night hall, kiririsha and tomb.

## First: what is in the real place and not in the scene?
Missing from the scene **and** from both lists (README "Known gaps", greyed areas of the site map):

1. **Broken line of short wall pieces east of Palace I**, about x 524-535, z -265 to -250 (`overlay-palaces.png`).
2. **Two small blocks west of Palace I**, about x 416-421, z -269 to -262 (`overlay-palaces.png`).
3. **Three or four short parallel strokes** at about x 541-556, z -356 to -342 (`overlay-palaces.png`), near the listed faint line at 533, -365. Walls,
   trenches or gully edges: the plan does not say.
4. **The torn dark brick band along the right half of the mound's brow** (r27) is there only in part: see finding 1.
5. **The broken, half-buried state of the court floor** (r01, w32, w37): see finding 2.

Large known gaps are all listed (north-west long structure, rooms outside the south-west ring wall, double-lined way, car park and offices). One listed
gap looks out of date: README still names the second wall line of the temenos as not built, but `today-day-above` and `complete-day-above` show a line
inside the south-east side. Check it and correct the list.

### Scene over plan
| Thing | Offset | Listed? |
|---|---|---|
| Temenos, south-east side, z -110 to -60 | the scene's line runs about 1-2.5 m inside the middle of the drawn wall | no |
| Temenos, north-east side, x -200 to -60 | up to about 2 m | yes |
| Small temple before the Royal Gate | 16 m, should be 20.5 m | yes, still open |
| Ring wall | no offset over 0.5 m that the overlay lets me prove | - |
| Palaces I-III, thick-walled building | main walls lie on the plan; no turn over 1° seen | - |
| Ziggurat | the overlay draws the plinth as a true square while the plan's faces lean 1-2°. NOTES says the lean has been built since; `*-day-above` is too coarse to confirm 1.4° | cannot tell |

The outer wall is not on either overlay, so its line is not checked.

## Scores: today
| Part | Realism | Accuracy | Built % | Worst fault |
|---|---|---|---|---|
| whole | 6 | 6.5 | 85 | mound's outline and flat, even surfaces |
| ziggurat | 6 | 6.5 | 90 | no dip and second crest on the mound |
| gates and stairs | 6 | 6 | 85 | sky seen through the upper stair slot |
| ring wall and courts | 5.5 | 6 | 80 | court floor a neat tile grid with cut-out holes |
| temples | 5.5 | 6 | 80 | walls melt into smooth dunes |
| temenos wall | 6 | 6.5 | 85 | gap and path do not line up as in r28 |
| outer wall and royal quarter | 5.5 | 6.5 | 75 | wall stumps like poured clay |
| ground and plants | 5 | 5.5 | 75 | one blotch pattern everywhere; hills like domes |
| night light | 6.5 | 6.5 | 90 | lit faces flat, little fall-off with height |

## Scores: complete
Scored against the plan and the evidence, not against the ruin.

| Part | Realism | Accuracy | Built % | Worst fault |
|---|---|---|---|---|
| whole | 5.5 | 6 | 80 | everything new, clean and one colour |
| ziggurat | 6 | 6.5 | 90 | upper stages bare and without wear |
| gates and stairs | 6 | 6 | 90 | glazed frame looks laid on |
| ring wall and courts | 5.5 | 6 | 80 | blank plaster with round-topped crenels everywhere |
| temples | 5.5 | 6 | 80 | bare court walls |
| temenos wall | 5.5 | 6 | 85 | large blank planes; gate towers without detail |
| outer wall and royal quarter | 5 | 6 | 70 | palaces are plain blocks in empty land |
| ground and plants | 5 | 5 | 65 | same dry steppe as today inside a living city |
| night light | 6 | 5.5 | 85 | light pools on walls without a visible source |
| interiors | 5 | 5.5 | 65 | stretched plaster texture; nearly empty rooms |
| tombs | 6 | 6 | 75 | even light; bare platform |
| guardians | 6 | 6 | 85 | griffin's plank-like wings and smooth body |
| people and camp | 5 | 5 | 60 | stiff standing figures; camp almost empty |

Interiors rest on store, storeroom, Temple A, Temple B and the palace hall; tombs on one day frame.

## Findings, worst first

1. **The mound's outline is still wrong from the main view** (`today-day-open` against r27). *Shape.* In r27 the stump on the left is followed by a clear dip,
   then a second, broad crest about as high as the stump, and a dark torn brick band runs under the right half of the brow. In the scene the line falls almost
   steadily from the stump to the right, and the torn band is a short piece near the east end. w35 and f70 also show a deep saddle between two tops.
   **Mend:** lower the saddle, bring the second crest up until it stands against the sky from the opening camera, and carry the torn band along the right half; check by laying r27's outline over the frame.

2. **The court floor is a tile grid with holes cut out of it** (`today-day-pave`, `today-day-ringwall`, `today-day-ne-gate` against r01, w32, w37). *Surface.* The photos show worn, broken
   slabs of uneven size and height, sunk in earth, with loose pieces and soft edges. The scene has equal squares, straight dark joints that look like cast shadows, stepped
   edges along the grid, and one crack drawing repeated on many tiles.
   **Mend:** give each slab its own size, tilt, height and broken corner, and let earth cover them by a height mask instead of by whole tiles.

3. **The upper stair opens to the sky** (`today-day-stair` against w39; also `today-day-altar` against w32). *Shape.* In w39 the slot above the arch is closed at the back by brick, with a smooth plastered
   band on top. In the scene a cross wall hangs in the slot with sky above and below it, and in the altar view the slot shows a beam and mud ramps.
   **Mend:** close the back of the slot with a full-height brick wall and the plastered band, and remove the opening under the cross wall.

4. **Jagged brown spikes in front of the altar, in both eras** (`today-day-altar`, `complete-day-altar`, lower right). *Shape or drawing fault; stills cannot tell which.* A row of
   sharp triangles stands beside a dark slab at about (0.5 to 2, 0 to 1, 70 to 72), a place where visitors walk.
   **Mend:** look at the ring wall's steps at that spot from two sides; if it is the side of the flight, give it a closed cheek wall, and if faces overlap, separate them.

5. **The land has one blotchy skin and dome-shaped hills** (`today-day-river-view` against w36; `*-day-air`, `*-day-royal`). *Shape and surface.* w36 has sharp-ridged, gullied clay hills, strong
   straw-yellow and green drifts, worn paths and a closed belt of woods along the river. The scene has smooth domes, the same patches from court to horizon, and single
   round bushes along the water. The mud in front is pitted evenly like a sponge, and its fallen blocks are pale flat plates.
   **Mend:** cut the hills with water-worn gullies, drive grass colour by slope and dampness, close the river wood, and replace the pits by long run-off ridges with thick, cracked mud blocks.

6. **The approach does not match its photo** (`today-day-r28` against r28). *Shape, and light on the monument.* In r28 the path fills the foreground and leads straight to the gap, with the ziggurat behind it to the left and the gate a dark
   slit in its middle. In the scene the gravel spreads across the front of the wall, the gap is off to the left and narrower than the path, and the south-east gate can hardly be told
   from the face beside it. The thicket is also a brighter, more even green than the dark grey-green one in the photo.
   **Mend:** solve the camera of r28, move the gap and path onto that line, deepen the shade inside the gate, and darken and break up the thicket.

7. **Shadows are missing over much of the complete city** (`complete-day-above`). *Light.* Long shadows fall from the Susa gate and from one stretch by the north-east gate, but not from the rest of
   the same walls; of the double temple in the north only the right half casts a dark shadow. From the shaded side (`complete-day-se`) the ziggurat is one flat brown, with thin bright slivers on the crenels.
   **Mend:** check the shadow map's reach and which wall pieces cast into it, then add sky light and darker recesses on the shaded faces.

8. **The complete city is empty and unmarked by use** (`complete-day-camp`, `complete-day-camp-in`, `complete-day-camp-huts`, `complete-day-gateway`, `complete-day-royal`, `complete-day-p3-room`). *Mostly missing content and surface.* The camp spots show one hut or tent,
   a few jars and people standing upright; `camp-in` shows mainly bare ground. The palaces stand in untouched grass, and no trodden way is visible in front of the gateway. Grass and stones lie on the paving at the Royal
   Passage (`complete-day-passage`). No plan can prove the camp, but its own inferred picture is not carried through.
   **Mend:** group the shelters closely with trodden ground, animals, bundles and seated or working people, wear the ways down to earth at gates and palaces, and keep plants off the paving.

## The spots asked about
- **altar:** steps, half drum and stepped recess are right in kind. *Shape:* the niche is a wide plain hole; w32 shows a narrower, shallower one in a raised frame. *Surface:* bricks too large and even, top edge too clean.
- **altar-stair:** the slanting wall and stepped recess match w37 well; the floor does not (finding 2). In `complete` this spot looks at the inside of the vault and does not show the altar: choose a lower one.
- **strip:** the stair is there and is the right idea (f70). *Surface:* too clean and new, with sharp steps; in f70 it is worn and half lost in rubble. The frame looks from another side, so its place is not proven.
- **w27:** the drain is there. *Shape:* in w27 it is a rough slit one brick wide; here the edges are straight and a long sunken channel lies behind it that w27 does not show.
- **pave:** finding 2. **r28:** finding 6. **camp, camp-in, camp-huts:** finding 8. The reed huts themselves are convincing.
- **outerair:** a believable low bank. *Surface:* a smooth ridge of even section; it needs breaks, gullies and brick scatter. Its height is inferred and said to be so.
- **passage:** the plan's narrow opening between deep blocks reads well. *Surface:* blank plaster, no joints, wear or door.
- **susa:** the two projecting walls follow the plan. The place is deserted, with bushes in the gateway and no trodden way.
- **se:** the jar, the platforms and the glazed gate are good; the light is flat (finding 7).
- **p3-room:** shows a court, not a room: correct in size against the plan, but bare.
- **river-view:** finding 5. The path, the eastern temples and the river lie in the right order.

## Keep
- The south-west gate seen close, its towers and steps, and the torn brick band (`today-day-gate`, `today-day-torn`).
- The brickwork at 3-10 m: warm, varied, no longer noisy.
- The ground plans of the royal quarter and the ring wall.
- The humped bull, and the glazed plaques with their boss.
- The amber floodlight of today's night: terraces bright, mound and ring wall dark, as in r18.
- The reed huts, and the honest list of what is inferred.

## Camera spots
From `.work/rev12.json`, as eye > target (x, y, z), third number after the target the field of view. Day is 16:20 on 8 April. Use the same next time.

| Part | Spots |
|---|---|
| whole | `open` (the scene's own view); `air` 180,110,190 > 0,0,0; `above` 0,560,1 > 0,0,0, 50° |
| ziggurat | `wall` 30,1.7,60 > 34,3,48; `mound` 26,24,27 > 8,20,0; `top` 0,24,46 > 0,18,0 (complete -13,44.3,3 > -5,46,-2); `torn` 22,8.5,58 > 20,8.5,40; `scarp` 75,9,40 > 20,17,0; `strip` -60,9,24 > -44,7,16; `se` 78,2,0 > 55,5,0 |
| gates and stairs | `gate` 6,1.7,63 > 0,5,49; `stair` 0,3.3,47 > 0,7,40; `ne-gate` 14,1.7,-74 > 0,5,-49 |
| ring wall and courts | `ringwall` -10,5,-62 > -2,2,-84; `swwall` 4,1.7,58 > 2,2.2,76; `altar` -0.6,1.7,72 > 0.9,2.2,60; `altar-stair` 0,6,46 > 0.9,1,62; `pave` -30,1.7,66 > -36,0,60; `w27` -58,1.7,21 > -52,0.8,23 |
| temples | `kiririsha`; `kir-court` -60,1.7,4 > -75,1.2,-4; `court-altars` (Nusku) |
| temenos wall | `temenos` 120,3.6,190 > 140,2,166 (complete 240,3.4,-125 > 219,5,-121); `r28` 236,5.2,-62 > 0,5,-14, 40°; `scarp-near` 236,3.4,-100 > 212,2.4,-121; `passage` 236,3,-116 > 217.8,3,-121.4; `susa` -3,3,214 > 9,4,190 |
| outer wall and royal quarter | `royal` 520,70,-160 > 500,0,-330, 55°; `p3` 680,22,-380 > 630,3,-440; `palace-tombs` 470,14,-190 > 480,2,-250; `outer` 20,0.4,404 > -20,-2.4,446; `outerair` -60,22,400 > -140,-2,440; `gateway` 690,4,-300 > 728,4,-332 |
| ground and plants | `river-view` 2,29,2 > -14,20,-40, 55°; `path` 159,3.2,19 > 120,3.4,48; `paths` 430,150,-120 > 520,0,-330, 60° |
| interiors, tombs | `hall`, `store`, `storeroom`, `temple-a`, `temple-b`, `tomb` (named rooms) |
| guardians | `bull` 0.3,3.2,58.6 > 3.35,2.95,54.2, 35°; `griffin` -57.5,3.2,-5 > -54.4,3,-3.35, 42° |
| people and camp | `camp` 64,4,116 > 60,3.2,108; `camp-in` 70,2.2,104 > 60,1.6,100; `camp-huts` 78,2.6,120 > 55,2,104 |
| night light | `open`, `gate`, and in complete `terrace` 30,9.7,45 > -10,12,36, `susa`, `court` |

# Notes: Shapur cave

Grades: A published measurement; B scaled map, satellite image or elevation data; C from photos; D estimate, to check.

## frame
Metres, y 0 = the first terrace, 1320 m above sea level (B: elevation data beside the mouth gives 1317-1330 m). Since 23 Dec 2026 the axes are the statue's own:
+x to his left, +z the way he looks (bearing about 200), origin 32 m before him; see PLAN.md and `plan.js` for the turn to true north.
The coordinates that circulate are wrong by up to ~480 m (29.80333/51.61139) or point at Bishapur; the mouth is visible
on the satellite image as a dark slit ~37 m long, facing south, ~20 m north of the map node 4100344940.

## statue
| Fact | Value | Grade | Source |
|---|---|---|---|
| Height as it stands | about 6.7 m (Texier 6.07 m as cited by Rawlinson p. 605; Flandin guessed 7-8 m; Curzon "over twenty feet") | A | Persian Wikipedia after Garosi; Rawlinson |
| Face from crown edge to chin | 3 ft 0 in = 0.91 m (Flandin: head 1 m) | A | Johnson p. 43; Flandin p. 277 |
| Crown height | 1 ft = 0.30 m measured lying, partly buried; photos show about 0.45-0.5 m to the broken front merlon | A/C | Johnson p. 43; statue-with-man |
| Face breadth, over the curve | 2 ft 8 in = 0.81 m | A | Johnson, second scan |
| Chin to navel on the belt | 5 ft 6 in = 1.68 m in one scan (the other scan reads 5 ft 0 in); photo gives 1.67 m | A/C | Johnson p. 43; statue-with-man |
| Pit of the stomach to outer shoulder | 3 ft 4 in = 1.02 m | A | Johnson, second scan |
| Shoulders across | more than 2 m (Flandin); 8 ft 2 in = 2.49 m (Curzon quoting Flandin); photo 2.39 m over the broken arms | A/C | Flandin p. 277 |
| Crown edge to end of the broken leg | about 16 ft = 4.9 m | A | Johnson p. 43 |
| Feet, still on the pedestal | length 1.10 m (Johnson), 0.99 m (Curzon), 1 m (Flandin); breadth 0.36 m; height 0.25 m | A | as named |
| Between the feet | toes 3 ft 11 in = 1.2 m apart, heels about 0.46 m (doubtful scan) | A? | Johnson p. 43 |
| Armpit to thumb of the right hand | 3 ft = 0.91 m | A | Johnson, second scan |
| Depth at the fork of the legs | 4 ft 3 in = 1.3 m | A | Johnson p. 43 |
| Pedestal (the cave's own rock) | 1.2-1.5 m high, 3 m wide, 5-6 m long | A | Johnson p. 43, Curzon |
| Korymbos, lost, of metal | 1.5 m high, 1 m wide; a borehole in a squared flat on the crown | A | Wikipedia after Garosi |
| Colour | traces of a soft red paint reported | - | Persian Wikipedia after Garosi |

Form (C, photos st-2016, st-hk1..9, statue-back, statue-with-man, pano-360): mural crown flaring outward, four stepped
merlons, the front one broken, a broad smooth diadem band; big open eyes, joined thin arched brows, nose broken, thin twisted
moustache, beard mostly battered; on each side of the head four thick wavy tresses ending in balls (its left intact, its right
with broken tips); at the back two broad ribbons down to the waist with ~20 horizontal ridges; bead necklace; thin tight coat with
flame-like folds; belt at the waist, second loose slanting belt, ribbed ribbon ends in front, sword hilt remains on its left;
right hand on the hip with the forearm stump, both upper arms broken; two faceted grey concrete legs (1958) patched with white
plaster; the original feet stand beside and in front of them. Broken limbs with deep pleats lie around on low plinths,
inside a ring of pale blue-grey posts with chains.

## the statue measured
24 Dec 2026 (scripts and method: `src/scenes/shapur-cave/blender/survey/`). Grade C, but by thousands of points instead of some fifty marks.
- **Cameras:** 23 photos solved together, 24 300 shared points kept (an earlier solve with two cropped photos more had a median error of 0.33 px and was still wrong at breast and hips). Size from the published height (6.7 m).
- **Surface:** 14 of them compared through the moving surface (the head in an earlier sweep with 16); where two agree the depth is kept: most of the front and both sides. Against the solved points the shipped shape is off by 2.4 mm on the head and 4.9 mm on the body in the middle, 84 % within 8 and 14 mm (points also served to start the sweep, so this is no wholly independent test).
- **The older model** (23 Dec) was off by 46 mm in the middle against the same points, nearly half of them by more than 5 cm, at most 19 cm. What was off by more than 5 cm is corrected.

| Measured on the field | Value | Published |
|---|---|---|
| Breadth over the broken arms (y 4.8) | 2.42 m | more than 2 m (Flandin), 2.49 m (Curzon quoting him) |
| Hair, side to side (y 5.7) | 1.82 m | - |
| Breadth of the hips (y 3.0) | 1.57 m | - |
| Crown, broken points, side to side (y 6.6) | 1.25 m | - |
| Highest point, broken front merlon | 6.8 m | about 6.7 m |

- **Not measured, modelled after photos:** the back (night-startrail for the ribbons, belt and hem; st-hk4 for the hair): one board of two pleated ribbons, the dividing line at a third from his left, 19 pleats a side; hair in rows of close curl ends. Its camera fits the outline against the sky only to 2-3 cm. The concrete legs are smooth casts placed on the points.
- **Uncertain:** hollows seen from one side only (under the arms, behind the hair, the notches of the crown); the ragged left hip and the ends of the arms are calmed and broken afresh by rule.
- **Fine relief** (25 Dec 2026, `blender/survey/9-relief.py`; it replaces the 3 293 traced lines of the 24th, which looked like gashes): read out of the tones of six full-size photos (st-hk7, st-hk6, st-2016, st-2015, st-hk3, st-hk1; 1 to 1.5 mm a pixel), on the measured surface: what is dark lies deep, height by the width of the mark, 1.5 to 40 mm wide. **Place: the photo's, to some millimetres. Depth: our choice**, set by eye beside the photos (1.2 times on the head, 1.45 on the body); a dark stain can pass for a hollow. It covers 48 % of the surface; the rest (back, tops, what no near photo sees) is by rule. A little firmer than the tones give them: rims of the lids, belt, ribs of the four ribbon ends.
- **Loose folds of the breast and sleeves** (25 Dec): 24 drop- and flame-shaped folds and three lines of the crossing straps drawn one by one over st-hk7 (`sculpt.py`, `FLAMES`, `STRAPS`), since the tones gave them too faintly. Place: the photo's, to about 1 cm. Height some 7 mm today and 11 mm in 270: **our choice**.
- **Concrete legs:** smooth casts; stains on their sides, seen aslant, had been read as lumps, so the relief counts for a quarter there.
- **Tried and left:** heights solved point by point from light and shade (five settings, two mesh sizes): pits instead of folds.
- **Right forearm, hip, left thigh block** (25 Dec): the sweep had lost them; set again on their outlines in st-hk3, st-2015, st-hk6 and st-hk1, now within about 1 to 2 cm there. The concrete right leg still stands about 4 cm too far forward against st-hk3 and st-2015.
- **Colours:** ratios from five photos, blue to red: shoulders .90, cheek .93, breast .96, belly 1.0, left thigh block 1.05, concrete 1.03-1.08, hair .83; laid on by rule.

### What is whole in 270, and on what grounds
| Part | Ground |
|---|---|
| Face, eyes, neck, breast, belts, four ribbon ends, his left hair | **measured**; fine folds there as on the ruin, its joints and breaks smoothed |
| Folds elsewhere on the clothes | **measured** in place; pits and scars taken out by a mean along the fall of the cloth, a little deeper than on the worn stone |
| Folds under both arms, where the ruin has gaps; the scabbard's rims and strap | **guessed** after the folds beside them and his reliefs |
| His right hair | **compared**: the left one mirrored |
| Beads, crossing straps on the breast, right hand | **compared**: excavator's plates XXIX-XXXI, where beads of about 7 cm, both straps and four long fingers are still there |
| Beard in small curls | **compared**: they survive along his left jaw (st-hk7); its end drawn through a ring: other pictures of him, and the scar down the neck |
| Crown's stepped merlons | **compared**: plate XXIX, coins and reliefs |
| Shoes, cloth and ribbons on the ground | **compared**: plate XXXII; place from the feet |
| Trousers' folds | **compared** with the great piece of a limb beside the statue and the engraving of 1876; which fold lies where is **guessed** |
| Nose, moustache's left half, sword, left arm and hand, coat's hem | **guessed** after his reliefs |
| Crown globe | size published, form **guessed**; bronze or stone is open |
| Colour | bare stone; the reported traces of red paint are not shown |

## the ground round the feet
Read off plan pictures made from st-hadi6, st-hk1, st-hk3 and cave-pan-gh with the solved cameras (C, some 5 cm on the flat floor, 10-15 cm for what stands up).
- **No block pedestal.** The feet stand on the floor of a rectangle about 2.1 m broad (x -1.25 to 0.85) and at least 3.5 m long, sunk into a low outcrop. That is Garosi's basin, seen by him 0.30 m deep. On his left a bank about 0.2 m higher, 1.2-2.1 m broad; before him, 2.7-3.8 m off, a broken lip 0.25-0.5 m high.
- **Johnson's and Curzon's pedestal** of 4 to 5 feet: *our reading* is that they saw the outcrop from the front, where it breaks off to the floor below. In 270 the ground there lies lower, elsewhere nearly level with the rock; not recorded.
- **First stance:** left shoe 1.03 m long, turned out 9 degrees, right one 31 degrees; heels 0.46 m, toes 1.20 m apart, as Johnson measured. So the whole statue stood 0.27 m to his right of today's legs, and so it stands in 270.
- **Perhaps taller:** UNESCO's text says the concrete legs may be half a head too short. Not followed: no measure is given.

## fall and re-erection
- Fall: date unknown. *Our inference from the sources*: standing in the 14th century by a report the encyclopaedia cites, lying by 1811.
  Causes named: earthquake (most modern writers, and local tradition in Curzon), deliberate destruction (Flandin, Curzon),
  water (Flandin asks). The often repeated "1400 years on the ground" has no evidence behind it.
- Seen lying: 1811 (an officer, Morier 1818 p. 68), 1817 (Johnson), c. 1840 (Flandin, de Bode), 1880s (Curzon).
- Re-erected by the army, six months' work, upright at 17:00 on 26 Bahman 1336 = 15 February 1958 (the cave's own panel).
  The usual "1957" is the solar year 1336 converted carelessly. The panel also names 230 cut steps, the iron rail and the terraces.
- Did it touch the roof? Flandin (p. 277) and de Bode (p. 214) saw a chiselled stump on the vault over the pedestal and took the statue
  for part of a full column; Garosi, as cited, has a borehole for a metal korymbos on the crown. Both may be true of different
  stages. Open question: `complete` shows the metal korymbos and keeps the stump on the vault.

## cave
| Fact | Value | Grade | Source |
|---|---|---|---|
| Mouth width | 51 paces = 139 ft = 42 m (Johnson); 140 ft (Curzon); ~37 m (satellite); 30 m (Persian pages) → 38 m | A/B | as named |
| Mouth height (see also "survey") | 50 ft = 15 m | A | Johnson p. 43, Curzon |
| Facing | south; the cave runs north | B | satellite, Johnson's compass |
| Terraces of 1958 | from the mouth down: 10, 8 and 7 steps to the statue's terrace (the fourth), then 12 steps down to the floor | A | Hamshahri |
| Drop from mouth to the statue's terrace | 3.4 m (25 steps of 13.6 cm: agrees) | A | Kojaro |
| Mouth to statue | 29.84 m (Hamshahri), about 35 m (Wikipedia) → 32 m | A | as named |
| Great dome hall | begins ~46 m in, ~36 m across, ~30 m high, floor black mud, ~12 m below | A | Johnson pp. 43-44; Curzon |
| Two cisterns, joined by a channel, larger with two steps, smaller with one | 81.4 m from the mouth; 4.05 x 2 m and 2.68 x 1.5 m (restorers' page of 2014; others 4 x 3 and 2 x 1.5), ~1 m deep, about 0.5 m apart, no raised rims; daylight ends here | A/D | Hamshahri, Kojaro |
| Dry stone tank at the north passage | 20 x 10 ft, 6 ft deep = 6.1 x 3 x 1.8 m, 15 ft up from the hall's north-east side | A | Johnson p. 44 |
| Horseshoe pool further in | more than 20 m round | A | Hamshahri |
| Pit beyond the cisterns | ~100 m across, ~30 m deep, a flat, partly made place at its far left end, roof ~40 m. **Likely the dome hall told a second time, see "Claims"** | A? | Kojaro |
| Stalactite hall | ~30 m east of the north passage; columns 0.15 to 9 m thick | A | Johnson p. 44 |
| Length | ~450 m to the end; 736 m of passages on a plan | A? | Kojaro; Hamshahri |

Two survey **plans** are known since 28 Dec 2026: that of 1997 with a scale bar (Raeisi and Kowsar, fig. 3, SOURCES.md) and that of 2020, seen on a film's screen only. A measured **section** is under "The measured section". The scene is not built after them yet: its plan shapes inside are still graded D, drawn from Johnson's bearings and paces.

## survey
How the front hall was measured (23 Dec 2026). Twelve photos (mouth-looking-in, statue-pan40, statue-2005, st-hadi2, st-hadi6, st-hadi7, st-hk1, st-hk8, st-hk9,
mouth-2016-a, cave-pan-gh, old-vault-1970s) were matched with each other and their cameras solved together, the size taken from the statue's own marks
(`blender/photo-cams.json`): some 6 800 points of vault and walls, median error 0.24 px. 6 564 are kept as positions in `gen/survey.csv`; no picture is. They cover x -14..13,
z -57..-19 (graded C, about 0.1-0.2 m). The mouth and the vault outside that come from pano-360 and night-startrail, which agree with each other
only to some metres: grade D, to check.

**Measured anew, by surface instead of points (28 Dec 2026, `gen/survey/`; it replaces the points of the 23rd in the front hall).** Twenty photos with solved cameras (the 23 of the statue's solve, and mouth-2016-a, old-vault-1970s and
statue-2006 posed anew at a median error of 0.9 to 1.5 pixels) were compared through the shell itself. Result: `gen/shell-measured.npz`, positions some 8 cm apart, no picture.
- **Measured** (C, about 0.1 m where photos agree): the vault over and before the statue with its crease, the overhanging beds on his right, the alcove in the west wall, the upper edges of the smoothed fields, the mouth of the passage, the hanging
  edge behind him, the east side down to some 3 m above the floor. The old shell stood on average half a metre off where it has moved; the west wall is where it was.
- **Read from light and dark**: ledges, pits and beds between some 3 and 50 cm. Their place is the photos', their depth is our choice (high is light, deep is dark, in the cave's soft light).
- **After the pattern of the measured rock beside it** (not measured): the east side near the mouth, the foot of the walls, the passage deeper than some 20 m behind him, and a patch behind and over the crown that the statue hides in every photo.
- **Colour, by rule:** warm brown-ochre above, grey-white with dark runs below some 2 to 3 m, white and black runs of water traced as 33 lines, pale places as five fields; tints (red to green, blue to green, brightness) read at 71 points. No photo is in the scene.
- **Vault over the crown:** the rock beside it carries on to 7.3 m over his feet, the crown ends at 6.8 m. St-hk8 and st-hk9 show a pale mass there, wide above and narrow below, that comes down to the crown: `pedestal.js`. The travellers' "stump" is
  taken for it (our reading).

| Fact | Value | Grade | Source |
|---|---|---|---|
| Which way the statue looks | bearing about 200 (star trails in night-startrail are level some 15-30 degrees to his left; the mouth's line on the satellite picture runs E-W) | C, +-10 deg | measured from photo night-startrail; satellite |
| West wall | nearly straight and upright, 13.7 m to his right, seen unbroken to 25 m behind him | C | survey |
| Vault over him | 7.5-8 m over his feet, rising to 11 m ten metres before him; a hanging edge 4.4-5.5 m high 8 m behind him | C | survey |
| East side | no wall but the vault coming down: 4.5 m high at x 7.5, foot at x 13-14 | C | survey |
| Mouth | x -10.6..27.6 = 38 m, top about 11.5 m over the terrace (published 15 m may count from the slope) | C/D | pano-360, night-startrail |

## terraces
| Fact | Value | Grade | Source |
|---|---|---|---|
| Rims before the statue's feet | 9.8 m (third terrace), 20.1 m (second), about 29 m (first): straight and parallel | C | mouth-looking-in, statue-pan40, statue-2005 agree to 0.1 m |
| Heights over the statue's feet | gravel -0.35, third +1.25, second +2.65, first +3.9 | C | the same and pano-360 |
| Drop from the first terrace to the fourth | 4.25 m. Published: 3.4 m, 25 steps. 25 steps of 17 cm agree with the photos, 13.6 cm do not | C against A | open; the photos are followed |
| Flights | T1-T2 before x 1.3..5.1 under a raised landing; T2-T3 x -1.4..2; T3-T4 one at each end, by the walls | C | pano-360, statue-2018, mouth-2016-a |
| Which flight has 10, 8, 7 steps | as published, from the mouth down; the panorama shows 7-9 in the lowest flight | C | pano-360 |
| Flag mast (lattice, small flag), keeper's cabin | in the mouth's east half; in the west corner | C | pano-360, statue-2018 |
| Floodlights | one on the rock before the statue, one behind it, yellow-green | C | pano-360, night-startrail |

## ring
25 posts about 1.15 m high in concrete blocks, a chain between them: x -5.8..5, 4.6 m before to 5.4 m behind the statue. Those before and beside him are read from
cave-pan-gh (C), the back row is evened out.

## climb
The path (way 408009928) is 2.4 km from the village at ~903 m; the stair (way 408009929) rises from ~1287 m: 230 steps
of about 14-15 cm = 33 m, which agrees with the mouth at ~1320 m. The "800 m above the ground" of Persian pages is wrong: 417 m.

## outside
- The ground from the stair's head (OSM's line ends there) to the terrace is drawn in no source: a low flight of 17 steps, ours. The stair's foot is at y -34.5 here, OSM's line and 230 steps of 14 cm.
- Cliff: the 30 m elevation data flattens it. Over the mouth it is modelled from mountain-from-below and the satellite picture (some 60 m, steep, bedded). The band goes on W and E for
  about a kilometre each way (satellite) and is still flat in the scene.
- Fields and villages stand where OSM and view-out-plain show them; the single plots and houses are laid out by rule.

## inner halls
Known in words only: sizes, distances and bearings under "cave". The dome hall's form, the place of the flowstone (its photos do not say where they were taken) and the bays of the cisterns and
the way north are ours. The floor before 1958 is recorded in one plate of the excavator (XXVIII,1) and by Johnson (it falls 2 1/2 feet in 10, some 14 degrees): uneven rock and rubble. `complete` still shows an even slope: wrong.

## cisterns built
The water places as they stand in the scene since 29 Dec 2026 (`cisterns.js`, `horseshoe.js`, `pool-ground.js`, `dripstone.js`, `cave-water.js`). Read again on the stills for it, picture by picture.
- **Cisterns:** 4.05 x 2 and 2.68 x 1.5 m, 1.02 m deep, 0.5 m of rough rock between, long sides beside each other, the smaller one's far end 0.65 m further back (survey film 1:12). No rim. Pale plaster, green algae in the upper 0.4 m. An upright dark groove
  0.34 m wide right of the middle of the larger one's end wall (same still; Dadgar 5:52). The smaller one's end wall is lower in its middle: on `chenar-basin-cut` and in Dadgar's film the "steps" at its foot are the mirror image of the wall's
  own top in still water (our reading; the hunt of 28 Dec had taken them for a stepped notch).
- **Ours there:** where the steps are (put at the near end), the channel's place and size (0.25 m wide through the strip), the bearing (47 degrees left of the cave's axis, towards the wall), the bank's height (some 1.2 m) and the columns' sizes.
- **Horseshoe basin:** plan 5.4 x 6.4 m in the wall's middle, 21.6 m round outside (published: over 20), wall 0.33 m, 1.19 m deep, some 0.45 m high outside to the north and 1.4 m to the south. The straight side with the gap (0.22 m) looks into the mountain, the round one to the mouth (`chenar-basin-round`, horseshoe film).
- **Ours there:** its place in our hall, whose form is ours too (Johnson: 15 feet above the floor at the north way); the ledge; the fluted rock at its west side stands where the films show a rock wall, but as a shoulder of our own; the stones' pattern.
- **Water:** today 0.36 m under the edge in the cisterns and a shallow rest in the horseshoe basin, one of several states on the films; in 270 nearly full (guess).
- **Flowstone:** banks in steps and stumps in place of cones (Raeisi and Kowsar fig. 6 draws flowstone and hanging stalactites in the dome, columns further on); the "altar" of Garosi's section, 4 m high, stands at z -76, some 71 m in from the mouth's line. The place of the bank is a guess.
- Left out: names and words sprayed in red on the basin's outside (Dadgar 7:41): damage of today, not drawn.
- **Searched again 29 Dec 2026** (Persian and English, one web search each, results' summaries only): no measured drawing, no dated dig, no nearer photo of the basins; only the pages known already.

## inscriptions
Panels on the west wall: a crown in relief, the army's account of 1336, a Persian account of Shapur I.
Both texts are drawn whole after the photos since 24 Dec 2026, officers' names included; reading, method and doubts: `places/bishapur/NOTES.md`, "Inscriptions".
Blind reading of our drawings on 24 Dec 2026, by a reader who did not know the texts: some 40 % of the first panel and 70 % of the second (recorded there, "Blind readings").
Places: the framed panel with the crown stands 6 m before the statue on the west wall, 1.3 x 2.1 m (mouth-2016-a, camera solved, C). Where the second is is not
known to us; it is set further in (D).

## living-things
Wild pigeons (de Bode p. 216), scattered shrubs and pistachio-like trees on the slope (satellite; species to be confirmed), a fig-like green
tuft on the smoothed panel (mouth-2016-a).

## one world with Bishapur
Since 23 Dec 2026 the cave stands in Bishapur's world; its place there, the seam of the two lands and the way up the valley are in `places/bishapur/NOTES.md`, "One world with Shapur Cave". The cave keeps its own frame.

## What the official sources add
Read 24 Dec 2026; addresses in SOURCES.md, "Official sources". The scene was not changed.
- **Mouth:** 16 m high (A: base, nomination). Width 30 m in one, 46 m in the other: they do not agree; our 38 m from the satellite picture lies between.
- **Walls cut flat:** the excavator saw large, even rectangles on the walls, made ready for reliefs (1936) or paintings (1971) that were never done. **Not in the scene, in either state.** Where and how large they were is not said.
- **Crown globe:** he takes it for part of the roof's own rock, as the feet are part of the floor's (1936, 1971). That fits the chiselled stump seen by Flandin and de Bode. Garosi, as cited, has a metal globe on a rod. In 270 we show the metal one: open, and to be said on the visitor page.
- **A kind of empty tomb** (cenotaph) stood at the back of the cave until about 1930, he writes; he believed the king was buried here. Not in the scene.
- **At the mouth:** remains of a wall of uncut stone and mortar and once stepped terraces up to it (base, nomination).
- **The statue as it lay:** plates XXVIII to XXXII are the first photos of all its sides before 1958, among them both feet with their ribbons.

### The measured section
`cave-section.jpg`, by Garosi, 1:500, front part exact (A), back hall estimated by him (C). Read off the picture by us at 4.46 pixels a metre, good to about 0.5 m; lengths from the outer edge of terrace I.
| Fact | Value |
|---|---|
| Statue | 36 m in, on terrace IV; its top reaches close to the roof there |
| Terraces | I to about 10 m, II to 19, III to 28, IV to 48, V to about 65 |
| **Smoothed walls** | begin at about 24 m, 3 m high over the floor there, end at about 60 m |
| Two water basins | about 63 and 65 m in; a third at about 145 m, far back in the hall |
| Stalagmite like an altar | about 69 m in, 4 m high; **not in the scene** |
| Back hall | from about 73 to 165 m; floor falls some 20 m below the statue's, roof some 30 m over its lowest point |

- **What the statue stands on is disputed.** Garosi: no pedestal; the feet are in a flat rectangular basin 0.30 m deep cut into the floor, perhaps for water. Johnson (1817) and Curzon give a pedestal 1.2-1.5 m high, which the scene followed until 24 Dec. The excavator's plate `g1-pl32` shows the feet on even rock. **Settled 24 Dec 2026 from the photos: Garosi is right, see "the ground round the feet".**
- **Crown globe:** Garosi finds the hole for it and argues for bronze: Muqaddasi in the 10th c. saw green at the crown. Against the excavator's stone globe.
- The mouth of the two cisterns in our scene, 81 m in, and the dome hall, 46 m in, do not fit this section (63-65 m and 73 m).


## Claims
One line for each thing the scene claims, part by part, for the page about the place. Begun 28 Dec 2026 with the front hall's rock, the same day with cisterns, inner halls, floor and statue; way up, outside and panels follow as they are worked on.
Grades: **documented**; **measured** (by us, from photos); **inferred** (by comparison); **guess**.

### The front hall's rock (`shell`), today
| Claim | Grade | Source opened | What speaks against it |
|---|---|---|---|
| The vault over and before the statue, its slanting crease, the overhanging beds on his right and the alcove in the west wall have their true form, to about 0.1 m | measured | `st-hk1` to `st-hk9`, `st-hadi2`, `-6`, `-7`, `statue-pan40`, `cave-pan-gh`, `mouth-looking-in`, `mouth-2016-a`, `old-vault-1970s`, `statue-2006` (rows in SOURCES.md) | the size of all rests on the statue's own marks; no measured section of this hall has been laid beside it yet |
| Ledges, pits and beds of 3 to 50 cm stand where they are | measured (place), guess (depth) | the same photos | depth is read from light and dark; a dark stain can be taken for a hollow |
| The feet of the walls, the east side near the mouth, the passage deeper than some 20 m behind the statue, the patch behind the crown | guess, after the pattern of the rock beside | none shows them | - |
| Brown-ochre above, grey-white with dark runs below 2 to 3 m | inferred | tints read at 71 points on the same photos; 33 runs of water traced | photos differ in white balance; the lower wall may be warmer than ours (`mouth-2016-a`) |
| Three fields of the west wall are cut smooth, with stepped upper edges | documented, edges measured | `mouth-2016-a`, `st-hk8`; excavator's report of 1971 ("Official sources") | the section gives them as 24 to 60 m in and 3 m high at their beginning |
| A pale mass of rock comes down from the vault to right over the crown | inferred | `st-hk8`, `st-hk9`; Flandin p. 277 and de Bode p. 214 speak of a chiselled stump | that this mass is their stump is our reading |
| The hall is as long and wide as shown | inferred | photos; Garosi's section | the survey of 1997 (Raeisi and Kowsar, pp. 29-30, fig. 3) has 100 m of length, 20 to 50 m of width and a roof of 6 to 30 m; not yet laid over the scene |

### The front hall's rock, AD 270
| Claim | Grade | Source opened | What speaks against it |
|---|---|---|---|
| The rock was as it is today | guess | no source on change in 1750 years | runs of water and soot are younger in part |
| The wall was already cut smooth, without writing | documented (cut), inferred (date) | report of 1971; the panels are of 1958 | the date of the cutting is written nowhere |
| Rock where the two panels of 1958 hang today | guess, after the rock round them | none: every photo shows the panels | - |

### Cisterns and the third basin, today
| Claim | Grade | Source opened | What speaks against it |
|---|---|---|---|
| Two cisterns cut into the floor, 4.05 x 2 m and 2.68 x 1.5 m, two steps and one | documented | restorers' page of 2014 (SOURCES.md) | other pages: 4 x 3 and 2 x 1.5 m |
| They lie about 0.5 m apart | documented | popular text of 2015 («0.5 m»); film of 2019 with a man on the strip between | Kojaro prints five metres for the same distance (opened 28 Dec) |
| No raised rims; pale plaster, algae, a groove in the larger one's end wall | from photos | films of 2016, 2019 and 2020; `chenar-basin-cut` | - |
| 81 to 86 m in from the mouth | documented | restorers' page: 81.4 m | Garosi's section has basins at 63 and 65 m; not reconciled |
| Water changes with the season; the scene shows it low today | from photos | full in one film, low and brown in two | - |
| Steps at the near end; the channel's place | guess | the page names both without a place | - |
| The third basin is a horseshoe of stones in thick mortar, 21.6 m round in the scene, 1.19 m deep, with one gap | documented (form, over 20 m, 1 to 1.4 m deep), inferred (plan) | films of 2018 (dry) and 2023 (full); `chenar-basin-round`; restorers' page | no plan of it is known |
| It is Johnson's "dry tank" at the north way | inferred | Johnson 1818, p. 44; the films' line of sight to the mouth | Johnson gives 6.1 x 3 x 1.8 m, which does not fit 20 m round |

### Cisterns and the third basin, AD 270
| Claim | Grade | Source opened | What speaks against it |
|---|---|---|---|
| They were cut or built then | inferred from Sasanian sherds | restorers' page | no dig, no date |
| Clean plaster, water nearly to the edge, the gap closed by a sill | guess | none; standing water behind the statue about 985 (al-Muqaddasi) | - |

### The halls behind, today
| Claim | Grade | Source opened | What speaks against it |
|---|---|---|---|
| No survey plan exists | **WRONG** | plan of 1997 with a scale bar (Raeisi and Kowsar, fig. 3); plan of 2020 on the film's screen | the second cannot be read in its small print |
| The dome hall is about 36 m across, its floor some 12 m below the first terrace | documented by a traveller of 1817, too small | Johnson 1818, pp. 43-44 | 1997: 40 m across; 2020: 52 m, 39 m from roof to bottom, a slope of 45 degrees. The two differ by 12 m |
| Beyond the cisterns lies a pit about 100 m across | **WRONG** | travel page only | likely the same dome hall told twice: no plan has a second one |
| Beyond it a gallery of dripstone about 80 m long, passages, a pool passage of 65 m with up to 0.70 m of water in season, a chamber of bats | documented | Raeisi and Kowsar | not built, grey on the map |
| A second mouth higher in the mountain | documented | the same: 40 m higher; film of 2020: 64 m higher, 159 m away | the two heights differ; not in the scene |
| Whole length | disputed | 1997: 736 m in plan, 1229 m in all; 2017: 1856 m; 2020 and 2024: 1815 m | - |
| Behind the front hall there are no lamps | documented | the films: visitors carry their own light | - |

### The front hall's floor and the statue, before 1958 and today
| Claim | Grade | Source opened | What speaks against it |
|---|---|---|---|
| Nothing is known of the floor before 1958 | **WRONG** | excavator's plate XXVIII,1 (row `g1-pl28` at Bishapur); Johnson 1818, p. 43: falls 2 1/2 feet in 10 | uneven rock and rubble, the statue's block standing free: not the even slope of our `complete` state |
| Behind the statue stood water, about 985 | documented by a writer of that time | al-Muqaddasi, p. 444 of the edition | which water is not said |
| The statue lying: chest, belt, right hand | documented | `basham-statue-lying`, `statue-lying-1907` | the older one is small and grainy |
| A scaffold and a clear screen stand round the statue | not known | announced 26 Sept 2026 | no picture seen; the scene shows the statue without them |

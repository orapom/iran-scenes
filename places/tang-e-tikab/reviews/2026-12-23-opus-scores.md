# Scores part by part, 2026-12-23

Reviewer: claude-opus-5-6, independent, did not build the scene and read no earlier review or score. Finished 02:18. Version: the working tree of the branch.
Scale: docs/GUIDE.md chapter 12, halves allowed, the lower line when in doubt. Spots: `places/tang-e-tikab/score-spots.csv` (yaw and pitch in radians, yaw = minus the compass bearing; opened with `?cv=x,y,z,bearing,pitch,fov&date=2026-03-22&theme=day|night`, both angles there in degrees).
Frames: `.work/tang-e-tikab/shots/score-2026-12-23/<part>--<spot>.jpg`, not committed. Taken at 1280x800 DPR 2, one phone frame at 375x812. No console errors in the full run of all 62 frames (not read again for the eight frames retaken at moved spots). Frame time was not judged: the machine's load was 28-150.

**Weakest part: slot** (4 / 4), then stairs and big-cave-inside (4.5 / 4.5). Strongest: light-tunnel and opening-rock (6 / 6).
Accuracy is judged by eye against the photos; nothing was measured in pixels in this review. `built %` is an estimate.

| Part | Realism | Accuracy | Built % | Worst fault |
|---|---|---|---|---|
| opening-rock | 6 | 6 | 95 | jamb inside is melted round lumps |
| slot | 4 | 4 | 60 | floor mesh torn at the wall foot |
| big-cave-outside | 5.5 | 5.5 | 90 | hood and mouth shape wrong: saddle above and a false second hole |
| big-cave-inside | 4.5 | 4.5 | 70 | walls are smooth lumps and flat facets almost black by day |
| twin-cave | 5.5 | 6 | 85 | pillar and jambs break into sharp facets at 5 m |
| waterfall | 5 | 5 | 85 | water is flat white ribbons on a sharp-edged black patch |
| pool-basin | 5 | 5.5 | 80 | geese pool rock has no curtains streaks or hollow |
| walk-and-bridge | 5 | 6 | 85 | walls and slabs clean and new without wear weeds or railings |
| plaza-terrace | 5 | 5.5 | 80 | paving flat and spotless with a hard-edged sand-coloured sheet |
| stairs | 4.5 | 4.5 | 75 | terrace wall and lawn strip cross right over the wide steps |
| coffee-house | 5 | 5 | 70 | wide empty box of a hall instead of the narrow folded cave |
| gate | 5.5 | 6 | 90 | rough mottled brick instead of thin smooth courses |
| light-tunnel | 6 | 6 | 90 | bulbs do not glow and the paving is flat and too even |
| trees-and-grove | 5 | 5 | 75 | leaves are visible flat cards and trunks bare poles |
| people-and-birds | 5 | 4.5 | 60 | people at 3 m are smooth dolls without folds or faces |
| town-and-far-land | 5.5 | 6 | 75 | ridge is soft regular folds and houses equal boxes |
| night-sky-and-lamps | 5 | 5 | 80 | even flat floodlight instead of strong pools of colour |
| whole | 5.5 | 5.5 | 80 | rock slope is one repeated slab pattern |

## opening-rock: realism 6, accuracy 6, built 95 %
Photos: tange-tikab-of-kazerun-1.jpg

Differences, worst first:
1. The jamb seen from 4 m (jamb-4m) is a pile of soft round lumps; the photo shows a hard, dark, vertically streaked face with sharp breaks.
2. The slab is pinker and smoother than the photo's grey-cream; its cracks are one drawn black line type, evenly spread, without pits or lichen.
3. From the photo's own camera (photo-14mm) the metal stair stands in the middle left with a dark green deck; in the photo no stair shows there.
4. The two landmark blocks are long bricks; in the photo they are rounder, and sit nearer the jamb.

Frames (x, y, z, yaw):
- `opening-rock--photo-14mm.jpg` (32.6, 48.6, -52.8, -3.1556), day
- `opening-rock--floor-2m.jpg` (30, 48.10, -49.5, -3.5779), day
- `opening-rock--jamb-4m.jpg` (26, 48.25, -47.5, -4.5728), day

## slot: realism 4, accuracy 4, built 60 %
Photos: none on the ground (satellite only); rock against nc-pool-rock-close.webp

Differences, worst first:
1. The floor ends in torn triangles with gaps at the wall foot (wall-3m), visible at walking distance.
2. The floor is a bare smooth sheet with green stains: no gravel, boulders, washed stones or plants.
3. Near walls are large flat facets with stretched texture; far walls are an even brick-like bedding.
4. The end is a closed wall although the real gorge goes on. The accuracy cannot be checked on the ground: no photo was found, so it is scored low.

Frames (x, y, z, yaw):
- `slot--entry.jpg` (86, 38.36, -25.5, -0.8727), day
- `slot--middle.jpg` (121, 44.05, -54.5, -1.0472), day
- `slot--wall-3m.jpg` (121, 44.05, -54.5, -2.6180), day

## big-cave-outside: realism 5.5, accuracy 5.5, built 90 %
Photos: tikab-cave-of-kazerun-2.jpg; tikab-cave-of-kazerun-1.jpg; nc-big-cave-people-stair.jpg

Differences, worst first:
1. The photo's hood is one long arch rising to the right in one sweep; ours has a dip in the skyline above the mouth and a second dark hollow to the right that the photo lacks.
2. The drip stone is a row of big hanging fingers; in the photo it is a low broad curtain close to the roof.
3. The rock right of the mouth is thin regular slabs; the photo has massive pitted rock with ochre and grey streaks.
4. The slope below is smooth with single upright grass tufts, all alike; the photo is broken, pitted rock with grey cushion shrubs.
5. The two halls with the rib between them do not read; at night the cave is nearly black.

Frames (x, y, z, yaw):
- `big-cave-outside--photo-plaza.jpg` (31.4, 40.5, 5.1, -6.1104), day
- `big-cave-outside--from-below.jpg` (50, 34.78, -19.5, -5.4978), day
- `big-cave-outside--mouth-5m.jpg` (37.2, 47.65, -44.6, -4.8869), day
- `big-cave-outside--photo-plaza-night.jpg` (31.4, 40.5, 5.1, -6.1104), night

## big-cave-inside: realism 4.5, accuracy 4.5, built 70 %
Photos: nc-big-cave-inside-wide.webp; cave-from-inside.jpg; cave.jpg

Differences, worst first:
1. At 3 m (wall-3m) the wall is a dark brown blur with flat facets; cave.jpg shows light, rough, flaked rock with scoops.
2. Looking out, the opening is wide and flat-topped with a row of hanging teeth; the photo shows a smooth eye shape with slanting, scalloped sides catching the light.
3. No light bounces in: the photo's jambs glow, ours stay dark.
4. The floor is flat and bare; the photo's is rough, with a dark ridge.
5. The west jamb (west-hall) breaks into sharp polygons. The window of cave.jpg was not seen from these spots. Past 25 m the cave is inference.

Frames (x, y, z, yaw):
- `big-cave-inside--looking-out.jpg` (7.5, 49.62, -57.5, -2.3736), day
- `big-cave-inside--west-hall.jpg` (7.2, 49.52, -42.1, -2.3632), day
- `big-cave-inside--wall-3m.jpg` (9, 49.82, -55, -3.9444), day
- `big-cave-inside--looking-out-night.jpg` (7.5, 49.62, -57.5, -2.3736), night

## twin-cave: realism 5.5, accuracy 6, built 85 %
Photos: mount-tange-tikab-of-kazerun-6.jpg; mount-tange-tikab-of-kazerun.jpg; nc-view-out-teahouse-cave.webp

Differences, worst first:
1. At 5 m the pillar and jambs show knife-edged facets and stretched texture.
2. The slits are clean, smooth-sided spear shapes; in the photo they are ragged, wider at the foot, with folded flowstone and a bulging pillar.
3. The cliff lacks the photo's pale cream curtains, black streaks and small plants.
4. At night even pink and brown light covers the whole face; the photo has deep black shade and small strong coloured spots, with a yellow-lit pillar.
5. The two cabins are close to the photo in place; the green one shows two windows on its front and turns its side away, the photo shows its gable too.

Frames (x, y, z, yaw):
- `twin-cave--photo-77mm.jpg` (33.6, 51.2, -53, -2.9007), day
- `twin-cave--front-5m.jpg` (49, 37.75, 14, -2.8798), day
- `twin-cave--front-5m-night.jpg` (49, 37.75, 14, -2.8798), night
- `twin-cave--looking-out.jpg` (58, 39.18, 23.5, -5.9341), day

## waterfall: realism 5, accuracy 5, built 85 %
Photos: tangetikabkazerun1.jpg; tangetikabkazerun14.jpg; taleghani-park-of-kazerun-8.jpg

Differences, worst first:
1. The water is a few solid white ribbons; the photo shows thin broken threads, spray and drops.
2. The wet rock is a dark patch with a straight, hard border, like paint; in the photo black tufa runs down in tongues and mixes with ochre.
3. The rock behind is dry slabs; the photo has hanging tufa curtains, moss and dry grass on every ledge.
4. The lower fall's overhang, with its bright ochre back wall, is a dark box here. The animals are plain orange-brown shapes without the rams' curled horns being readable.
5. At night the wash is dull orange behind black trees; the photo is bright yellow with red at the left and blue at the right.

Frames (x, y, z, yaw):
- `waterfall--court.jpg` (-42, 25.86, 10.6, -5.9341), day
- `waterfall--ledge.jpg` (-46.5, 25.83, 7.4, -6.2308), day
- `waterfall--court-night.jpg` (-38, 24.35, 26, -5.9341), night

## pool-basin: realism 5, accuracy 5.5, built 80 %
Photos: tangetikabkazerun12.jpg; mount-tange-tikab-1.jpg; nc-pool-rock-curtain.webp; tange-tikab-park-of-kazerun.jpg

Differences, worst first:
1. Geese pool: bare facets of brown rock; the photos show black and white streaks, hanging curtains, a low hollow at the water line and white geese. At night it is pink and violet; the photo is dim yellow on dark water.
2. The geese pool's wall ends in an open corner with the stone texture torn.
3. Round pool: the water is one even dark teal sheet without reflections; in the photo it is shallow, green-brown, reflecting, with a low step line across.
4. The rocks under the statues are low-polygon lumps; the photo has heaped rough stones.
5. The ring edge is visibly many-sided. The dark tree standing at the channel mouth is missing; wall stones are even bricks with wide joints.

Frames (x, y, z, yaw):
- `pool-basin--photo-pool.jpg` (-40, 25.74, 15, -3.5779), day
- `pool-basin--ring-3m.jpg` (-41.2, 24.35, 38, -5.0615), day
- `pool-basin--pool-night.jpg` (-55, 24.35, 50, -0.1396), night
- `pool-basin--geese-pool.jpg` (65, 36.35, 2.6, -1.7453), day
- `pool-basin--geese-pool-night.jpg` (65, 36.35, 2.6, -1.7453), night

## walk-and-bridge: realism 5, accuracy 6, built 85 %
Photos: tange-tikab-of-kazerun.jpg; mount-tange-tikab-of-kazerun-2.jpg

Differences, worst first:
1. Slabs and walls look freshly cast: no weeds in the joints, broken edges, stains, gravel at the head.
2. The railings and lamp posts beside the walk, plain in the photo, are missing.
3. Side walls are tall, even brickwork; in the photo they are low, irregular stone, partly hidden by plants.
4. The channel is a shallow dry strip with a painted dark line.
5. Bridge, mast and the line of the walk agree well with the photo; the bridge sits lower in the frame than in the photo.

Frames (x, y, z, yaw):
- `walk-and-bridge--photo-48mm.jpg` (52, 43.0, -33, -3.9095), day
- `walk-and-bridge--walk-near.jpg` (5, 28.92, 12.5, -3.8746), day
- `walk-and-bridge--bridge-4m.jpg` (-4.5, 27.70, 20, -3.8746), day

## plaza-terrace: realism 5, accuracy 5.5, built 80 %
Photos: nc-terrace-cabins-clouds.webp; mount-tange-tikab-of-kazerun-3.jpg; mount-tange-tikab-of-kazerun-6.jpg; nc-night-2018-parking-cliff.jpg

Differences, worst first:
1. The concrete half of the plaza is one sand-coloured sheet meeting the slabs at a razor edge; in the photo it is broken grey concrete with rubble and stains.
2. Slabs are nearly white and flat; the cobble bands are a printed pattern without relief.
3. The tall curved retaining wall of ochre stone, main feature of nc-terrace-cabins-clouds.webp, does not show from the matching spot; only a low parapet.
4. The terrace walls are higher than in the photo and carry a band of grey pebble over brick that the photo does not show; the lawn is a thin strip instead of a full green.
5. At night no cars, few people, and wall joints turn into deep black holes.

Frames (x, y, z, yaw):
- `plaza-terrace--photo-clouds.jpg` (58, 40.53, -30, -3.9270), day
- `plaza-terrace--paving-3m.jpg` (46, 34.48, -9, -3.5779), day
- `plaza-terrace--lawn.jpg` (45, 34.95, 2, -2.0944), day
- `plaza-terrace--plaza-night.jpg` (60, 34.63, -12, -3.7525), night

## stairs: realism 4.5, accuracy 4.5, built 75 %
Photos: cave-entrance.jpg; tikab-cave-of-kazerun-2.jpg; tangetikabkazerun4.jpg; tangetikabkazerun17.jpg

Differences, worst first:
1. Wide steps: the terrace wall runs across the steps like a bridge and a strip of lawn floats over them; a green blade-shaped triangle sticks out at the upper right.
2. Planters are few and grey, with grass; the photo has round pebble planters full of flowers and shrubs on the side and middle, lit red.
3. The rows of lantern posts close on both sides are thin, so the night view lacks the photo's rhythm of red and yellow lights.
4. Metal stair: a boulder sits on the flight and blocks it; the first tread hangs above a smooth green ground.
5. Its treads are saturated dark green, which the photos do not show.

Frames (x, y, z, yaw):
- `stairs--metal-stair.jpg` (61.6, 34.42, -17.4, -6.0214), day
- `stairs--wide-steps.jpg` (35.2, 34.47, 4, -2.3562), day
- `stairs--wide-steps-night.jpg` (35.2, 34.47, 4, -2.3562), night

## coffee-house: realism 5, accuracy 5, built 70 %
Photos: tangetikabkazerun2.jpg; tangetikabkazerun3.jpg; mount-tange-tikab-of-kazerun-6.jpg

Differences, worst first:
1. The hall is one wide open room; the photos show a narrow winding way between bulging walls, with the yellow niche deep behind.
2. Furniture is sparse and thin: plain chairs, small tables, one repeated carpet pattern; the photo has carved chairs, framed pictures, a stone trough with plants.
3. By day the walls are almost black with torn facets above the benches, while the floor is bright.
4. The night colours are the right kind (yellow, red, blue, violet) but evenly smeared; the photo has separate pools of light and black between.
5. The red cabin is good in shape, with plastic logs and an overbright white terrace.

Frames (x, y, z, yaw):
- `coffee-house--hall.jpg` (52, 39.18, 27, -3.4907), day
- `coffee-house--hall-night.jpg` (52, 39.18, 27, -3.4907), night
- `coffee-house--hall-in-night.jpg` (50.5, 39.18, 25, -2.1817), night
- `coffee-house--red-cabin.jpg` (43, 37.24, 11, -3.7525), day

## gate: realism 5.5, accuracy 6, built 90 %
Photos: tange-tikab-of-kazerun-3.jpg; theentranceoftaleghanipark3.jpg

Differences, worst first:
1. The brick is rough and blotchy; the photo has long thin smooth yellow bricks with fine dark joints, a moulded edge along the curve and brick rings round the piers and finial.
2. The middle pier is a flat slab; the photo has a round column on a stone foot. The diamond patterns beside the plaque are missing.
3. The plaque has the right words but printed type, no carved ground or flower border, and its small lines collide with the big one.
4. The arches are narrower against the wall than in the photo, where they nearly fill the width.
5. The forecourt has grass tufts growing out of clean asphalt; hedges and the thick trees close behind are missing. At night the gate is almost unlit.

Frames (x, y, z, yaw):
- `gate--forecourt.jpg` (-168, 15.58, 95, -1.1170), day
- `gate--plaque-5m.jpg` (-158, 15.57, 89.4, -1.1170), day
- `gate--forecourt-night.jpg` (-168, 15.58, 95, -1.1170), night

## light-tunnel: realism 6, accuracy 6, built 90 %
Photos: entrance-of-taleghani-park-2.jpg

Differences, worst first:
1. At night the bulbs are white dots without glow; the photo's bulbs are the brightest thing in the picture, with halos and shine on the paving.
2. The hexagon stones are flat with uniform green edges; the photo has worn, stained stones, dark earth joints, fallen leaves, wet reflections.
3. The arches' tube looks a little thin and too regular; joints, cables and the stone feet are missing.
4. The trees stand back; in the photo they press in on both sides.
5. Rhythm, arch shape and hexagon size agree well with the photo.

Frames (x, y, z, yaw):
- `light-tunnel--inside.jpg` (-144, 16.12, 82.6, -1.1170), day
- `light-tunnel--inside-night.jpg` (-144, 16.12, 82.6, -1.1170), night

## trees-and-grove: realism 5, accuracy 5, built 75 %
Photos: tangetikabkazerun12.jpg; taleghani-park-of-kazerun.jpg; taleghani-park-of-kazerun-1.jpg

Differences, worst first:
1. Close up the leaves are big flat cards in a herringbone; trunks are smooth cones, and the pale ones look like poles with a wig on top.
2. The ground is a painted green sheet with equal tufts evenly spread; the photo has a thick lawn with leaves and shade.
3. The grove is thin, one can see through it; the photos show a dense, dark, tall wall of trees.
4. All greens are one dull olive; the photos have fresh yellow-green weeping trees beside dark round ones.
5. At night the grove is black; the photo is lit bright green and yellow by lamps.

Frames (x, y, z, yaw):
- `trees-and-grove--grove.jpg` (-95, 20.23, 28, -1.2217), day
- `trees-and-grove--tree-3m.jpg` (-60, 26.16, 10, -5.2360), day
- `trees-and-grove--grove-night.jpg` (-95, 20.23, 28, -1.2217), night

## people-and-birds: realism 5, accuracy 4.5, built 60 %
Photos: nc-big-cave-people-stair.jpg; nc-night-2018-parking-cliff.jpg; nc-pool-ducks.webp

Differences, worst first:
1. At 3 m people are smooth dolls: moulded hair and scarves, clothes without folds, stiff arms.
2. Few people, mostly standing in pairs; the photos show families sitting on the grass and a group on the blocks at the cave mouth.
3. Geese are all grey-brown with stiff, glossy bodies; the photos show mostly white ones, at the edge of the rock.
4. The statues of pelicans and flamingos are clean, bright toys.
5. No parked cars or motorbikes, which stand on the plaza in the night photo.

Frames (x, y, z, yaw):
- `people-and-birds--pair-3m.jpg` (56.6, 34.89, -4.6, -3.5779), day
- `people-and-birds--court-pair.jpg` (-36.4, 24.35, 29.6, -0.7854), day
- `people-and-birds--plaza-night.jpg` (51, 34.77, -5, -1.3090), night
- `people-and-birds--geese.jpg` (65, 36.35, 2.6, -1.6930), day

## town-and-far-land: realism 5.5, accuracy 6, built 75 %
Photos: mount-tange-tikab-of-kazerun-5.jpg; tange-tikab-park-of-kazerun-2.jpg; tange-tikab-of-kazerun.jpg

Differences, worst first:
1. The ridge's outline is close, but its face is soft, regular folds of grey; the photo has sharp gullies, rock bands and a bluer, hazier tone.
2. Houses are equal beige boxes with a grid of dark windows, stepped like blocks; the photo is a pale, mixed town with trees between.
3. The green hill in front of the town is nearly missing from the stair's spot.
4. From the cave lip (photo-24mm) the jamb hides the view that the photo shows, so the camera or the jamb is off.
5. At night the windows are single dots, without street lamps or glow over the town.

Frames (x, y, z, yaw):
- `town-and-far-land--photo-24mm.jpg` (22.9, 47.9, -48, -3.5901), day
- `town-and-far-land--tele.jpg` (52, 43, -33, -3.9444), day
- `town-and-far-land--tele-night.jpg` (52, 43, -33, -3.9444), night

## night-sky-and-lamps: realism 5, accuracy 5, built 80 %
Photos: tangetikabkazerun17.jpg; taleghani-park-of-kazerun-8.jpg; mount-tange-tikab-1.jpg

Differences, worst first:
1. By the cabins the light is an even brown wash without shadows; the photo has strong orange, blue and green pools beside black.
2. Lit wall joints look like deep black holes, light and shade reversed on the stones.
3. The big blue-white beam over the waterfall court is a small faint patch.
4. The mast head is a small star without glare, although it is the brightest lamp of the park.
5. The sky is plausible: stars, a little haze, dark ridge; no photo to check it against.

Frames (x, y, z, yaw):
- `night-sky-and-lamps--sky.jpg` (31, 48.6, -51.5, -3.5779), night
- `night-sky-and-lamps--cabin-lanterns.jpg` (42.5, 36.35, 7, -2.3562), night
- `night-sky-and-lamps--mast.jpg` (-31, 25.60, 51, -0.8203), night

## whole: realism 5.5, accuracy 5.5, built 80 %
Photos: tange-tikab-of-kazerun-1.jpg; mount-tange-tikab-of-kazerun-3.jpg; nc-night-2018-parking-cliff.jpg; nc-terrace-cabins-clouds.webp

Differences, worst first:
1. The south wall is one repeated pattern of small slanting slabs; the photo has a clear order of cliff foot, grassy ledges and smooth upper cliff, with few large holes.
2. The colours are apart: warm pinkish rock in front, bright white paving, brick-red cabins; the photo is one soft grey-green scale.
3. The dark band of shade and overhangs along the foot of the wall is mostly missing, so the wall looks flat.
4. Plants are single tufts and equal bushes, where the photo has grass spread along every ledge.
5. At night the front third is a black, empty shape.
6. Good at a glance: the composition, the slope line, mast, ridge, cabins and yellow tree stand where the photo has them.

Frames (x, y, z, yaw):
- `whole--opening-day.jpg` (31, 48.6, -51.5, -3.2987), day
- `whole--opening-night.jpg` (31, 48.6, -51.5, -3.2987), night
- `whole--opening-phone-day.jpg` (31, 48.6, -51.5, -3.0020), day
- `whole--above.jpg` (40, 75, -20, -3.7525), day

## Limits of this review
- The slot, the sky and the gate at night have no photo from the ground or by night; those judgements rest on the general look of the place.
- `whole--opening-phone-day` is set beside an upright photo taken from another point of the cave mouth.
- `twin-cave--front-5m*` stand at the terrace step, so the step's edge shows below; `night-sky-and-lamps--mast` has a shrub in front.
- While choosing the spots a few were moved because a rail, tree or rock stood in front of the camera; the file holds the final ones.

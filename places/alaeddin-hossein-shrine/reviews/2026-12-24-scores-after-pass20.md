# Scores after pass 20, version f66480b8, 2026-12-24T20:38
By an Opus 5.6 worker that saw only the frames, the photos and the scale. Spots and photos: `score-spots.json`.

Claude Code doesn't recognize the model "claude-opus-5-6", so it assumes a context window of 1m tokens. Update Claude Code, or see https://code.claude.com/docs/en/model-config#correct-the-window-for-a-gateway-or-custom-model-id to set the window.
[claude-code:unrecognized_model] {"model":"claude-opus-5-6","query_source":"sdk"}
I opened all 46 frame sheets and every photo named in PARTS.txt. Four frame or photo mismatches affect the scores:
- **museum:** the camera stands outside the room, so its low score is for the frame, not the model. `museum-from-pass-20` shows the room itself.
- **south-hall:** the frames show the pier halls. Of its two photos, only ls28 fits them; int2015-2 shows the vaulted great hall.
- **north-hall:** no photo is listed, but the frame closely resembles int2015-2.
- **streets:** the frame shows a different stretch of street from the two dashcam photos.

## 1. Part by part

- **whole:** The layout, tower, dome, minarets, red neon and green bays match bl07 and c2018. In whole-1-day the light is flat, the paving is clean and pink, and the pots and palms look plastic. bl07 has worn, stained stone.
- **front:** The bay rhythm, friezes and pier texts match c2017-1. In front-2-day the floral tile is coarser and flatter than in mh-04. The plinth looks like wood grain, and the brick edging looks like planks.
- **great-iwan:** The portal, blue tympanum, lattice window, chandelier and white gate match bl09 and bl11. In great-iwan-2-day the marble surround lacks the twisted colonnettes and red veining of bl11. The curtains are small and plain, and the muqarnas is a repeated scale pattern.
- **porch-galleries:** The arch sequence and brick-and-tile edging are right. In porch-galleries-1-day and -2-day the star tiles are oversized and repeat visibly. The painted ceiling and medallion wall of bl14 do not appear, and the upper door is a plain slab.
- **minarets:** The shaft pattern, text band, lantern and red night glow match c2015-minaret and c2018. In minarets-2-day the muqarnas is stacked boxes, not hollow cells. The lantern is matt orange, not gilded metal.
- **dome:** This is the best part. The profile, diamond pattern, lower band, crown and finial match c2015-dome. In dome-2-day the glaze is too even, and the octagon tiles are large flat flowers.
- **east-face:** The bays, sun panels, green iwan and blue boards match bl18. In east-face-1-day the side-wing cartouches are blank ovals. The white notice boards are empty, though bl18 shows them full of text.
- **west-face:** The mirrored layout is plausible against ts01. In west-face-1-day the text frieze is a star pattern, the arch band and cartouches are blank navy, and one board is empty. bl20 shows only the front, so it says little about this side.
- **court:** The tower, mosque, light strings and front are placed as in mh-16. In court-1-day the slabs are pink, patchy and too contrasty. mh-01 and mh-16 have even beige stone, tall trees and buildings behind the tower.
- **square:** The gate, cabins, sign, barriers and pots match bl08. In square-1-day the paving is a clean repeated pattern. The planters look moulded, and the plastic sheeting in square-2-day looks like broken glass.
- **clock-tower:** The proportions, windows, clock, cap and red dashes match bl07 and ap-tower. In clock-tower-1-day the tile surrounds are paler and coarser than in c2017-3. One banner side is blank in clock-tower-2-day.
- **tomb-chamber:** The plan, cornice line, great chandelier, green lamp and wooden screen match int2015-1. In tomb-chamber-1-day the mirror work is grey noise without real reflections. The light is flat, the cornice is blocky, and day and night are almost the same.
- **zarih:** The grille, gold doors, frieze, tilted board and vases match bl17. In zarih-1-day most crest medallions and some door medallions hold scrolls instead of names. The gold is plastic, and the base lacks the carved marble of bl17.
- **south-hall:** The piers, onyx and mirror panels suit ls28. A blue curtain covers about 60% of south-hall-1-day. Nothing resembles the vaults and hanging capitals of int2015-2.
- **side-porticos:** The arch sequence, gold door, turquoise rope moulding and red carpets match ls27 and bl14. In side-porticos-1-day the scrollwork is too large and sparse. The shoes are broken dark shapes.
- **mosque-outside:** The three arches, blue and turquoise spandrels, lattice, steps and rail match ap-mosque-1 and -2. In mosque-outside-1-day the wood is dark and flat where the photo has warm open lattice. The side windows in mosque-outside-2-day are narrower than in ap-mosque-2.
- **mosque-inside:** No photos exist. The columns, brick vaults and carpets are coherent. The columns look like smooth plastic, the brick joints are drawn lines, and there is little contact shadow.
- **north-hall:** No photos are listed. The vaults, hanging capitals, fans, screens and coloured fanlights are convincing in kind. The mirror surface is dark speckle, and the screens and figures look cloned.
- **seminary:** The square-kufic panel, turquoise spandrels, arbour and pool match ap-seminary-1 and -2. In seminary-1-day the pool is a clean slab. In seminary-2-day the hedge is a perfect ball and the doorway a black void.
- **library:** The shelves, labelled books, diamond floor and coloured fanlight match ap-library. In library-1-day a large screen blocks the right side. Only one shelf row shows, the light is flat, and the manuscript room of ap-manuscripts is not shown.
- **museum:** museum-1-day shows a green panel, a parapet and the outside wall. Nothing from ap-museum is visible.
- **observatory-roofs:** The white dome, blue ring, brick drum and dark-slotted wall match ap-observatory. In observatory-roofs-1-day the drum bricks are too large, the dome has no rust streaks, and the roof is empty.
- **precinct-air:** The plan, roof equipment, twelve-domed mosque, seminary court and car park match v-jKi5c-282. In precinct-air-1-day the city is uniform boxes, the horizon lacks the mountain of v-vwb408k-108.8, and the square is blotchy pink.
- **east-court:** The long wall, chimney, planters and orange night light suit v-kwn93s7-107. In east-court-1-day the friezes are blank blue. The ground is clean and empty, and the court looks sparse.
- **streets:** The trees, kerbs, asphalt and cars are among the more natural surfaces. streets-1-day shows none of the columned gate, shops, signs or traffic of v-209IE-102 and -112.5.
- **car-park:** The position, rows, trees and road match v-vwb408k-108.8. In car-park-1-day the cars are clean repeats of a few models, and the ground lacks oil, dust and litter.
- **texts:** The lettering is real and well drawn on the front frieze, both minaret bands, the east frieze and the zarih. Against bl17, texts-7-day has scrolls in place of names in three of five medallions. The kufic in texts-5-day is simplified, and the tile around it is crude.
- **pier-halls:** The high nave, coloured ceiling, triple windows, onyx piers, curtain and pulpit match dh-hall-two and dh-pierhall-6. In pier-halls-1-day the mirrors are grey speckle. The chandeliers are too pink and unlit, and the green chairs are flat cut-outs.
- **long-walls:** The bays, diamond strips, chequer panels and porches match irantarh-2 closely. In long-walls-1-day the long inscription is a blank blue band, the porch muqarnas is a few hanging lumps, and the brick is pale and smooth.
- **great-hall:** The vault grid, hanging capitals, fans, screens and turquoise band match int2015-2. In great-hall-1-day the mirrors do not reflect. The vault ribs are thin white lines, and in great-hall-2-night the piers burn out to white.
- **north-hall-from-pass-17:** No photos exist. It is a bare beige hall with a flat beamed ceiling. It contradicts the mirrored hall in north-hall-1-day, and the walls are almost empty.
- **museum-from-pass-20:** The cabinet, three vases, jar, scales, stools and marble floor match ap-museum item by item. The glass is opaque teal, the picture is brown blobs, and the light is flat.

## 2. The ten worst differences

1. **Museum not visible.** Frame museum-1-day; photo ap-museum. Fix: move the camera into the room, using the museum-from-pass-20 position, and check that the room loads there.
2. **Curtain hides the hall.** Frames south-hall-1-day and -night; photos ls28 and int2015-2. Fix: move the camera clear of the curtain, and pair int2015-2 with great-hall instead.
3. **Mirror work is grey noise.** Frames tomb-chamber-1-day, great-hall-1-day and pier-halls-1-day; photos int2015-1, int2015-2 and dh-hall-two. Fix: use faceted normals with a local reflection map, larger readable patterns, and clustered bright glints.
4. **North hall contradicts itself.** Frame north-hall-from-pass-17-1-day against north-hall-1-day; no photo is listed, but int2015-2 is the nearest. Fix: establish which hall stands there, then retire the other version.
5. **Long-wall inscriptions blank.** Frames long-walls-1-day and east-court-1-day; photo irantarh-2. Fix: set the confirmed text in white on blue. Where it cannot be read, find a sharper photo first.
6. **West-face texts missing.** Frame west-face-1-day; photo ts01. Fix: replace the star-pattern frieze with the inscription band, and fill the arch band, cartouches and board once the texts are sourced.
7. **Street view shows none of the photographed landmarks.** Frame streets-1-day; photos v-209IE-102 and -112.5. Fix: add a frame at the square's corner, and build the columned gate, shopfronts, signs and parked traffic.
8. **Porch tile too large and generic.** Frames porch-galleries-1-day and -2-day; photos bl14 and mh-04. Fix: reduce the pattern scale, vary the tiles, and show the painted ceiling and medallion walls.
9. **Paving too pink, patchy and clean.** Frames court-1-day and square-1-day; photos mh-16 and bl08. Fix: use even beige stone, lower the contrast between slabs, and add stains, wear and dirt in the joints.
10. **Zarih medallions hold scrolls instead of names.** Frames texts-7-day and zarih-1-day; photo bl17. Fix: set the names that can be read in bl17, and give the gold finer relief and softer highlights.

## 3. Scores

```csv
part,realism,accuracy,built_pct,worst
whole,6,7,92,flat light and clean pink paving
front,6,7,93,coarse flat tile and wood-like plinth
great-iwan,6,7,90,marble portal lacks carved colonnettes
porch-galleries,5.5,6,80,oversized repeating star tiles
minarets,6.5,7,95,boxy muqarnas and matt orange lantern
dome,7,7.5,95,octagon tiles large and flat
east-face,6,6.5,85,blank cartouches and notice boards
west-face,5.5,5.5,75,inscription frieze replaced by star pattern
court,6,6.5,85,pink patchy paving
square,6,7,88,paving too clean and repeated
clock-tower,6.5,7,90,tile surrounds pale and one banner blank
tomb-chamber,6,7,90,mirror work reads as grey noise
zarih,6.5,7,90,medallions hold scrolls instead of names
south-hall,5,5,65,curtain fills most of the first view
side-porticos,6,7,85,scroll tile too large and sparse
mosque-outside,6,7,90,dark flat wooden doors
mosque-inside,5,5,75,plastic columns and drawn brick joints
north-hall,6,6,80,mirrors are dark speckle
seminary,6,6.5,85,slab pool and ball-shaped hedge
library,5.5,6,70,screen blocks the view
museum,2,1,5,camera outside and museum not visible
observatory-roofs,6,6.5,80,bricks too large and dome unweathered
precinct-air,6,7,88,uniform box city and blotchy square
east-court,6,6.5,80,blank friezes and empty clean ground
streets,6.5,5.5,65,gate and shops of the photos not shown
car-park,6.5,6.5,85,clean repeated cars
texts,6.5,7,80,zarih names replaced by scrolls
pier-halls,6,7,88,grey speckled mirrors and unlit chandeliers
long-walls,6.5,7,85,long inscription band blank
great-hall,6,7,88,mirrors do not reflect
north-hall-from-pass-17,5,4,50,bare hall contradicts the newer one
museum-from-pass-20,5.5,7,85,opaque teal glass and flat light
```

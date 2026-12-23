# Scores after pass 12, version d3664961, 2026-12-23T23:21
By an Opus 5.6 worker that saw only the frames, the photos and the scale. Spots and photos: `score-spots.json`.

Claude Code doesn't recognize the model "claude-opus-5-6", so it assumes a context window of 1m tokens. Update Claude Code, or see https://code.claude.com/docs/en/model-config#correct-the-window-for-a-gateway-or-custom-model-id to set the window.
[claude-code:unrecognized_model] {"model":"claude-opus-5-6","query_source":"sdk"}
I opened every frame and photo. `mosque-inside` and `north-hall` have no photos, so their accuracy scores are provisional. On a second look I corrected two of my working notes:
- **Minaret medallions:** their stretched shape and count are right (ap-tower.jpg).
- **Spandrels over the inner upper arches:** they do exist, but they are too pale.

## 1. Part by part

- **whole**: The proportions of dome, minarets, front and tower match bl07. In whole-1-day the paving is too clean and pink, the palms are fuzzy and the tile contrast is harsh. whole-1-night has the right colours (c2018).
- **front**: Bays, bands, signs and gates are in the right places. In front-2-day the pilasters have thick scrolls and dark lozenges, but mh-04 shows white lettering on fine arabesque. The spandrels over the inner upper arches are tan, not yellow-gold.
- **great-iwan**: The chandelier, marble portal and curtains are right (bl09). In great-iwan-1-day the vault is a jumble of green and gold boxes. In great-iwan-2-day the door lacks bl11's gilt frame and carved marble, and the gate scrolls are polygonal with no gold collars.
- **porch-galleries**: The arcade, dado and brick arches are right. In porch-galleries-2-day the tiles are huge, flat repeats. The floor in porch-galleries-1-day is mostly bare stone with single rugs, but bl14 shows continuous carpets and richer ceilings.
- **minarets**: The cap, collar, medallions and proportions are right (c2015-minaret). In minarets-2-day the upper band looks sparse and half empty, the metal is matt ochre and the outlines are too heavy.
- **dome**: The profile, zigzag zones, corbel ring and drum are right. In dome-2-day the lozenges have smooth outlines instead of the stepped brick edges of c2015-dome. The drum tiles look printed.
- **east-face**: Bay order, doors, coolers and brick diamonds match c2017-4. In east-face-1-day the long band is loose text with gaps, and the iwan back wall is scattered stars rather than arabesque.
- **west-face**: The structure is right, but it is a mirror of the east face. In west-face-1-day the long band and cartouches have no letters, though ts01 shows lettering on this side.
- **court**: The tower, bulb strings, west wall and mosque are placed as in mh-16. In court-1-day the brick block and tall trees behind the tower are missing, and the paving joints are too dark.
- **square**: Booths, signs, barriers and pots match bl08. In square-2-day the posters and badge are blank bars. The paving lacks bl08's diagonal panels and wear.
- **clock-tower**: Storeys, window pairs, clocks and red dentils match c2017-3. In clock-tower-1-day the tile fields are pale and blurred. In clock-tower-2-day the billboard shows meaningless scrolls and the plaster is blotchy.
- **tomb-chamber**: The plan, cornice line, chandeliers and carpets are right. In tomb-chamber-1 and tomb-chamber-2 the mirror work is random grey-green noise, but int2015-1 and bl12 show ordered facets, glints and hanging pendants. Night is almost the same as day.
- **zarih**: The arrangement, doors and verses follow bl17. In zarih-1-day the gold is flat, the grille is oversized beads, the tablet is a black screen and the plinth is uncarved.
- **south-hall**: The hanging capitals, net vaults, screens and fanlights match int2015-2. In south-hall-1-day the mirrors are brown noise. south-hall-2-day has a flat orange panel, and ls28's tiered chandeliers are not visible.
- **side-porticos**: The passage, turquoise arches, gold portal and carpets are right (ls27). In side-porticos-1-day the rope moulding has no twist, the flowers are sparse and pale blobs break the panels.
- **mosque-outside**: The three bays, spandrels, lattice, steps and side windows match ap-mosque-1 and ap-mosque-2. In mosque-outside-1-day the doors look painted on, the cartouches have no text, and the wall lamp and wear are missing.
- **mosque-inside**: No photos exist. mosque-inside-1-day is a believable columned hall, but the columns look like clay, the light is flat and the room is nearly empty.
- **north-hall**: No photos exist. north-hall-1-day is a plain white box with bare walls, repeated columns and little sign of use.
- **seminary**: The pool, vine frame, iwans and corner portal match ap-seminary-1 and ap-seminary-2. In seminary-2-day the centre of the kufic panel is an empty lilac grid. In seminary-1-day the leaves are large shards.
- **library**: Shelves, labelled books, fanlight and dotted floor match ap-library. library-1-day is spotless, and its amber door is a flat yellow slab. ap-manuscripts' grille and reading table are not visible.
- **museum**: The cabinet, three vases, boarded walls and stone floor match ap-museum. In museum-1-day the exhibits are simple turned shapes, the vases look like plastic and the picture is blank.
- **observatory-roofs**: The dome, blue ring, brick drum and slotted wall match ap-observatory. In observatory-roofs-1-day the bricks have no relief and the roof is almost empty. In observatory-roofs-2-day the drum tiles are oversized flowers.
- **precinct-air**: The shrine footprint, domed mosque, seminary court, road and blue roofs match v-jKi5c-282. In both frames the city is pale, separate boxes on bare grey ground, but v-vwb408k-105.2 shows a dense brown old town.
- **east-court**: The long brick wall, round planter and orange night light are plausible (v-kwn93s7-107). In east-court-2-day the gate leaves are plain blue slabs and the long tile band has no text. The ground is too clean and empty.
- **streets**: The trees, asphalt and fence in streets-1-day are among the best materials. The frame shows none of the columned square gate, shops, signs or traffic of v-209IE-102 and v-209IE-112.5.
- **car-park**: The position, rows, trees and road match v-vwb408k-108.8. car-park-1-day has an untextured strip of ground, simple cars and blank buildings. The photos are only distant aerials.
- **texts**: The front band (texts-1-day) and upper minaret band (texts-3-day) are dense and convincing. The minaret foot (texts-4-day), east band (texts-6-day) and zarih band (texts-7-day) are plain type with gaps. The red roof letters (texts-5-day) have ragged edges.

## 2. The 10 worst differences

1. **Mirror work is noise.** Frames: tomb-chamber-1-day, tomb-chamber-2-day, south-hall-1-day. Photos: int2015-1, bl12, int2015-2. Fix: model ordered star, kite and diamond facets with varied normals, sharp reflections and glints.
2. **West face has no inscriptions.** Frame: west-face-1-day. Photo: ts01. Fix: add the long band and cartouche texts that can be read, and find a closer photo for the rest.
3. **East band and minaret foot are loose type.** Frames: texts-6-day, texts-4-day. Photos: c2017-4, bl18. Fix: redraw them as dense, stacked thuluth like the band in texts-1-day.
4. **Front tilework is coarse.** Frame: front-2-day. Photos: c2017-1, mh-04. Fix: use fine multi-scale arabesque, set white letters straight on it without dark lozenges, and make the inner upper spandrels yellow-gold.
5. **Porch and gallery tiles are flat, oversized repeats.** Frame: porch-galleries-2-day. Photos: mh-04, bl14. Fix: reduce the pattern scale, add joints and glaze variation, and lay continuous carpets.
6. **Great iwan vault and door are wrong in detail.** Frames: great-iwan-1-day, great-iwan-2-day. Photos: bl09, bl11. Fix: build regular tiers of muqarnas, a gilt enamel door frame, carved marble colonnettes and round gate scrolls with gold collars.
7. **The city is boxes on bare ground.** Frames: precinct-air-1-day, precinct-air-2-day. Photos: v-vwb408k-105.2, v-jKi5c-12. Fix: close the gaps with joined courtyard houses, lanes, brown brick and roof clutter.
8. **Zarih metal looks like plastic.** Frames: zarih-1-day, texts-7-day. Photos: bl17, bl00. Fix: add embossed relief and real metal reflections, a finer turned grille, names in every medallion, a tablet text and a carved plinth.
9. **The street lacks this place's landmarks.** Frame: streets-1-day. Photos: v-209IE-102, v-209IE-112.5. Fix: build the columned gate, shopfronts, signs, bollards and traffic, and add a frame that shows them.
10. **Court background and paving are off.** Frame: court-1-day. Photos: mh-16, mh-01. Fix: add the brick block and tall trees behind the tower, and use worn beige slabs with faint joints.

## 3. Scores

```csv
part,realism,accuracy,built_pct,worst
whole,6.5,7,90,clean pink paving and harsh tile contrast
front,6,7,90,coarse pilaster florals with dark lozenges
great-iwan,5.5,6.5,85,vault is a jumble of boxes
porch-galleries,5,5.5,80,flat oversized tile repeats
minarets,6.5,7,95,sparse upper band and matt metal
dome,6.5,7,95,smooth lozenge outlines instead of stepped brick
east-face,5.5,6.5,85,loose band text and scattered iwan stars
west-face,5,5,70,inscriptions missing and mirrored from east
court,6,6.5,80,brick block and trees behind tower missing
square,6,6.5,80,blank posters and wrong paving pattern
clock-tower,6,6.5,85,pale blurred tile fields
tomb-chamber,5.5,6,85,mirror work is random noise
zarih,6,7,85,flat gold and blank tablet
south-hall,5.5,6,80,mirrors are brown noise without glitter
side-porticos,5.5,6.5,80,untwisted rope moulding and sparse flowers
mosque-outside,6,7,85,doors look painted on
mosque-inside,5,4.5,70,no photos; clay-like columns and flat light
north-hall,4.5,4,60,no photos; bare white box
seminary,5.5,6.5,80,kufic panel centre is blank
library,5,5.5,65,flat yellow door and spotless room
museum,4.5,6,65,plain exhibits and plastic vases
observatory-roofs,5.5,6.5,70,empty roof and oversized drum tiles
precinct-air,5,6.5,75,city is pale boxes on bare ground
east-court,6,5.5,70,plain slab gates and band without text
streets,6.5,5,55,columned gate shops and signs not shown
car-park,6,6,75,untextured ground strip and simple cars
texts,5.5,6,70,east band and minaret foot are loose type
```

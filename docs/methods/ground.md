# Ground: paving, earth, gravel, fields, water

Library: [src/lib/ground/README.md](../../src/lib/ground/README.md). Scores realism/accuracy. How this book works: [METHODS.md](../METHODS.md).

## The best way we know now

**1. A plan, not a repeated picture** (`src/lib/ground.js`). Paving laid slab by slab into a small table the shader reads: each slab its own piece of skin, joints sharp; earth and lime as real heights
with grit, the sun casting small shadows in them; a map of paths, wall feet and drains, which is what looks used. Blind, four
rounds of two judges: 7/7.25, 6.75/7 and 6.75/6.75 against 4.75/5.25, 4.25/4.25 and 3.75/4.25 live; +0.6 to 0.66 ms, stones and tufts 0.5 to 0.6 more; about 80 minutes (25 Dec; court in Shiraz, mosaic
court and hall of Bishapur, in copies of the scenes: **no scene uses it yet**).
- What moved it, in order: skin per slab, joints from a plan, grit with real small shadows (+2.5 in the first hour); joints that change along their length, drifts, ragged wear (+0.5); taking away lines that looked drawn (+0.75 to 1 in one round).
- From the air: grit and crust run together, slower and broader differences, or it reads as camouflage.

**1b. The shared earth in a scene that has its own ground shader** (Persepolis, 25 Dec; 4.3/4.8 to 5.7/6.2, three blind judges): `groundMaterial(ctx, 'earth', { material: yourLitPlainMaterial, field })` for a court; for all other floors render the baked skin (`ground/bake.js`, `skin(R, 'earth')`) once into the
format your shader already reads (there: lean, tone, kind) and change nothing else (`src/scenes/persepolis-site/ground-grain.js`, `packEarth`). Then halve the mid-size clouds: with better grain they are what one sees.

**2. Take away what looks drawn:** hair cracks as loops, nets of dry cracks, curved straws, lines round patches. Judges name one such line before anything else.

**3. One gravel and one earth for all open floors of a site** instead of five: the largest gain of a pass at Persepolis (land 5/6 to 6/6.5, courts 5.5/6.5 to 6.5/6.5; about 80 minutes; `src/scenes/persepolis-site/ground-grain.js`, `loose-ground.js`).

**4. Detail by the NARROW side of the pixel's footprint:** at eye height the camera meets the ground at 6 to 10 degrees; the usual test switched stones off beyond 2 m, the narrow side keeps them to about 30 m.

**5. Broken earth wants real clods:** angular, 2 to 10 cm, half sunk, packed with crumbs in the gaps, matt, in the soil's own colour with paler tops (`src/scenes/saffron-fields/tilth.js`). Strewn
brick and gravel: thousands of small worn pieces in three sizes, most under 10 cm. Small things cast nothing in a coarse shadow map; one
soft contact picture round the visitor instead (`contact.js` there; shared `src/lib/contact.js`).

**6. Edges.** Kerbs in lengths with chipped arrises, open joints with earth and weeds, blocks up to 1 cm out of line (Nazar Garden 6/6.5 to 7/6.5, blind; `src/scenes/bagh-e-nazar/kerbstone.js`). Old
paths: outline uneven, half sunk, weeds along a third of the edge, tracks painted into the ground.

**7. A dead straight line on the ground** is the edge of somebody's sheet or a jump in a height rule: look straight down once per pass. Patterned paving: lay its own frame over the straight-down picture and note rows and columns in metres.

**8. Fields:** one small table read by the shader, the plants and the people (`src/scenes/shahr-e-sukhteh/whole/fields.js`); two maps, where leaves stand and how many flower; far gaps vary by
DIRECTION, not by depth, or they stack into a white band (narcissus plain 5/6 to 6/5).

**9. Polished floors:** a small plan map of columns and lamps read by the material lets marble reflect them without a second drawing (`src/scenes/masjid-al-haram/halls/plan-map.js`); people and furniture are not in it.

**10. Sea:** ripples in three scales turned apart, calmer and rougher patches, whitecaps in groups tied to them, the sun's path as a spread of slopes, the horizon the sky's own colour
(`src/scenes/carrier-wreck/water.js`). Cut the ground out under pools and rivers.

**11. Bare clay mounds:** 26,000 drops of rain run down a height grid once at the start (0.1 s) give ribs and gullies that join; cut ledges AFTER the rain (`src/scenes/chogha-zanbil/erosion.js`).

**12. Spots that repeat in a good earth or lime skin:** divide the picture by its own blurred copy (a high texture level, power 0.65), then lay your own map of use over it. Shared lime on a kept floor: dirt, bare patches and clouds down to a third, or it looks a mossy ruin. Persepolis as built 4.7/5.5 to 6.0/6.0.

## What did not work, and why
- **Tuning colour and joints of a repeated paving:** seven passes, court and square stayed at 6/6.5 ("too clean", "uniform", "pink"). Beaten by point 1.
- **A step that never ran:** the wear of that paving was dead code; see the traps in [speed.md](speed.md). Mended in 10 minutes: court 6/6.5 to 6.5/6.5.
- **Better noise for soil** ("poured", "leathery", "grey stones" through all of its reviews); **gullies by noise**; **loose slabs on a crust** (floating wafers).
- **Texture projected only from above** on slopes and steep faces: streaks. Leave stretched noise out at eye level altogether.
- **Weed beds that follow the visitor as a disc, evenly scattered tufts:** see [plants.md](plants.md).

## Open: not good enough yet
- The library lacks brick floors, a lifted slab or hole, worn patches with depth, loose stones beyond 13 m, kerbs and steps.
- The skin of clay from near: a hard cracked crust with ledges ("reads as sand dunes" at Chogha Zanbil, unmoved by the rain).
- People and furniture in polished floors.

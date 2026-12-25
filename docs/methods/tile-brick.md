# Tile, brick, muqarnas, gold

Scores realism/accuracy. How this book works: [METHODS.md](../METHODS.md). Brick walls laid one by one: [rock-walls.md](rock-walls.md).

## The best way we know now

**1. Scale first, then drawing.** Measure one repeat on the largest photo, enlarged until ONE brick or tile can be measured, against a brick, a 20 cm tile or a door. A dome's bricks counted on a small
photo were 1152 round instead of 672, its white clusters a third too small and the dome dark (now
7/7.5 to 7/8, the best part of its scene). Sheets of two shrines were wrong by scale before anything else. A lattice too small to count: autocorrelation of the straightened field gives its steps to a
centimetre or two (long walls 6/6.5 to 6.5/7 in 7 minutes). Count courses: Radkan's brick had been a quarter too big.

**2. Choose the tool by the photo.**

| You have | Use | Result |
|---|---|---|
| a sharp flat photo of the field | drawn after it as a text, `src/lib/relief/tile.js` (`loadTile`): body of each motif as one outline, inner pieces over it, each piece its own shade and tilt; draw BOTH halves, they differ | mosaic 5.5/6.5 to 7/7.5, painted net 6/7; 17 and 3 KB, laid in the browser a few ms a frame (24 Dec, two fields) |
| no sharp photo of a cuerda or painted panel | by rule, `src/lib/shrine/haft-rang.js`: touching circles that turn by turns, then the largest gap filled first with a twig and a flower | 3.5/3 to 6.5/6 in about 25 minutes |
| star mosaics | rosettes from their own geometry, size from the brick courses beside them; draw them alone on a bare page first | porch 5/6 to 5.5/6, 16 minutes |
| writing on tile | [texts.md](texts.md) | |
| a pattern in whole bricks | as a rule in steps from the middle | the dome above, 10 minutes |

Straight cuts, thinner plaster between, colours by mean and spread against the photo. One flat tone without joints was held at 4.5 to 5.

**3. A drawing of its own for each surface.** "One stamped tile" is named pass after pass: a spandrel carries one scroll mirrored about the arch and different from iwan to iwan; bays take their ground
colour in turn from one sheet that holds three (`src/lib/shrine/ornament.js` `spandrels()`; Najaf, Imam Reza).

**4. Look at a sheet alone on a bare page** before building the scene: seconds instead of a build.

**5. Near and far.** A brick bond in the shader near by, plus one small tone texture with ONE TEXEL A BRICK, joints filtered analytically: brick reads from both sides
(`src/scenes/si-o-se-pol/masonry.js`; start 390 to 140 ms). Look at 5, 30, 100 and 200 m in one go after every change: the courses of Chogha Zanbil turned into
level streaks five times. A small pattern on a dome averages to grey: pull its parts asunder again in the far levels.

**6. Brick that does not look stamped:** joints narrower, paler, filled to differing depth; stains metres wide, not from brick to brick; courses that wander a little, a few uneven bands, patches of
repair; corners darkened by a shade that does not depend on the sun. (Ziggurat 5/5 to 6/7 in the first pass; 33 more passes gave no lasting gain.)

**7. Plaster:** one plaster everywhere gives a town away. Sample the wear sheet with a jump from patch to patch (`vary()` in `src/scenes/kazerun-bazaar/mats.js`), damage tied to causes (foot of the
wall, corners, under coolers). Read noise in the plane of its own wall, or it smears. Read the report's words on colour.

**8. Muqarnas:** plan of the tiers first, then ONE closed surface whose neighbours share their edges, no free blocks, open edges counted in node: `src/lib/shrine/muqarnas-vault.js` (hoods 3/2.5 to
5/4.5). Small hoods: one flaring dish whose hollows and painted sheet come from the same outlines (about 8 minutes,
`src/scenes/alaeddin-hossein-shrine/muqarnas.js`). Three mosques came to the closed surface by themselves (`src/scenes/nasir-al-mulk/muqarnas-plan.js`). First mark on the enlarged photo which edge
hides which: Najaf's gold cells were read inside out and built three times.

**9. Gold:** each sheet by itself in the shader with own tilt, swell and tone, hair-thin joints, small tilt on flat fronts, larger on domes. Depth comes from what it mirrors: a dark rim of courtyard
walls, hollows red-brown, middle amber, glints pale (`src/lib/shrine/gold.js`; `burnish()` in `src/scenes/imam-ali-shrine/context.js`).

**10. Mosaic floors:** draw each panel as a vector drawing on a canvas, then turn it into cut stones of 8 mm to 1 cm (`src/scenes/bishapur/palace/mosaic/stones.js`; 5/4 to 6/6.5).

**11. Coloured glass:** project the real pane drawing into the hall through one shader function, coarser with distance (`src/scenes/nasir-al-mulk/light.js`). **Columns, capitals, cornices:** Sculta,
right and watertight at the first build, about 20 minutes an order; flutes extruded straight and twisted afterwards.

## What did not work, and why
- **Finer and finer tile on a wrong vault** ([place.md](place.md)); **one repeated unit or rosettes on a grid:** wallpaper.
- **Muqarnas from free-standing niches, slabs with cut cells, hanging clusters, tiers of loose blocks:** "loose boxes", failed in five scenes. **Sculta for sloping cells:** refuses cutters that share faces (4 of 5 hoods).
- **Ray-marched sun beams through windows:** 6 ms; 7 to 12 thin sheets along the sun do it.
- **Colour drawn separately for red, green, blue:** one row yellower than its neighbours. One random number a wall for all channels.
- **A floor's sheet on a wall, a wall's on a terrace, texture stretched on sides of ribs and curbs:** named in four scenes. Map each side by its own length in metres.
- **"Flat yellow stripes" for brick:** the sheet was fine, its u was stretched, so that a 13 cm brick had 8 points across. Count points per brick on the wall before drawing a new sheet (Shiraz, Sayyid Ala al-Din, pass 28).
- **A pass over every finished sheet with `getImageData`** (own tone for each mosaic piece): looks right, but fetches the sheet back from the graphics card: 0.6 s at the start of a slowed phone. Desktop only, or build the tone in while drawing.
- **A photo in low gold sun as the colour's source:** a peach chequerboard on the tomb of Ferdowsi.

## Open: not good enough yet
- Muqarnas at 5/4.5 (hood) and 6/5.5 (vault): one niche repeated, no star recesses of a true plan. On minarets still "boxy" after four builds.
- Mosaic stones lie on a grid, not along cheeks and curls. Turned lattices worked out per pixel brought no score.
- `haft-rang.js` is used by one scene (Prophet's Mosque), `muqarnas-vault.js` and `relief/tile.js` by none yet: their gains were measured on the bench.

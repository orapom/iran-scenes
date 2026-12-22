# Step 13: today's display, awnings, tiled spandrels, night lighting (#44, #29, #30, #46, #63)

## Files
- New `parts/court-tableau.js`: the wax-figure audience in the first room south of the west talar: seated and standing figures from the
  shared people library in robes and wound turbans, a visitor bowing over a table of fruit, crimson velvet swags and embroidered
  hangings, carved benches, a rope. Drawn only from within 16 m. It portrays nobody.
- New `parts/rolled-awning.js`: canvas shades twisted aside at both ends of every wide window, with the rod.
- New `parts/spandrel-tiles.js`: floral tile panels over the two door bays beside the west talar.
- New `parts/court-lamps.js`: fixtures only. `materials/night-glow.js` (`courtLamps()`) and `surfaces.js`: yellow pools at the pier feet,
  light behind the string course in the talars' side niches, lamps on the rooms' shelf at every rib (faint by day), darker rooms at
  night. No real lights were added.
- `surfaces.js`, water: the channel's pale rim no longer runs on as two stripes across the west basin (a bug from before this build).

## Evidence
r0228 (display), r0110, r0103, r0142 (awnings), r0102, r0395, r0103 (tiles), r0168 (court at dusk), r0261, r0255 (room lamps). The plaque
over the inner gate came with step 10, its field plain.

## Colours
Tiles: pale ground, blue scrolls, pink, violet and olive flowers as in r0102 (mean 124/135/138, half in shade). Velvet 122/20/44 as in
r0228. Night: brick beside a lamp 189/138/60; r0168 shows the same yellow, stronger at the foot and dying out about three metres up.

## Checks
Console clean. GPU minimum / median: street 4.1/4.2, garden 4.6/4.7, rooms 4.6/4.7, aerial 4.8/4.9, display 3.5/3.5 ms (`gpu.json`).
The display room is reached on foot; the rope stops one before the figures and leaves the doors free.

## Still missing
- Which room holds the display is inferred from its painted niches. The north wing's shades are lowered in r0168 and r0479; here all are
  drawn aside. The people library has no long beards or period coats. Busts and handicraft displays are not modelled.

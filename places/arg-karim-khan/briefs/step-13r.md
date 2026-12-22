# Step 13r: the display figures, redone (REDO.md of step 13)

## Files
- New `parts/wax-figures.js`: the six figures. Heads, hands and shoes come from the shared people library (unchanged), in poses defined here;
  everything worn is new.
- New `parts/wax-tailor.js`: garments as open or closed shells over the library's skeleton, with folds, braid and dark creases; full beards with
  a moustache, long hair, wound caps.
- New `materials/wax-cloth.js`: weave, damask, stripes, boteh, print, braid and hair, all drawn in code.
- `parts/court-tableau.js`: uses them; a low writing desk, paper, inkwell and pen case for the scribe. Curtains, benches, fruit and rope as accepted.

## The five findings
1. Caps: a scarf wound in overlapping turns round a tall felt cap, seated above the brow. No fringe is left.
2. Every arm has a hand: on the thighs, round a cane, under a scabbard, writing, at the sash, held out from a lace cuff.
3. Robes: an ankle-length robe with buttons and sash under an open braided coat with short sleeves (striped, blue boteh, grey damask), or burgundy with a black
   collar on the attendant.
4. Beards: ear to ear, 10 to 15 cm below the chin; dark on two men, grey on the third, short on the scribe.
5. The visitor: one coat from collar to knee, with a back seam and vent, two buttons and three pleats beside each, cuffs with lace, wig tied with a ribbon.

## Evidence
r0228 only. Fronts of the visitor and the lower half of the scribe are not seen in it and are inferred.

## Colours (mean sRGB, day)
The room's light is dimmer and warmer than the photo's spotlights. One photo only: r0228 is the sole picture of the display.
| | photo r0228 | after |
|---|---|---|
| visitor's coat, back | 182/167/140 lit, 151/130/95 shaded | 154/133/98, 155/131/94 |
| navy coat with boteh | 44/48/62 | 37/41/53 |
| green robe | 37/45/49 | 23/37/24 |
| brown robe | 108/91/88 | 106/78/64 |
| sage skirt | 68/78/72 (in shade) | 102/101/83 |

## Checks
Console clean. GPU at the display 4.4 ms minimum, 4.5-5.4 median (other work was running on the machine); other views as in step 13.
Drawn only within 16 m, as before.

## Still missing
- Faces are the library's one man, told apart by hair, beard and skin. Bolsters and the seat cloths of r0228 are not modelled.

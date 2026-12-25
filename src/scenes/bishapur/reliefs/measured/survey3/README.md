# How relief III was measured
The scripts behind `../relief-3-form.js`, `../relief-3-today-*.js`, `../relief-3-surround.js` and `../relief-3-rock-*.js`. They ran in the night to 25 December 2026 in a work folder with the full-size photos in
`big/` (`d2` to `d62`; `places/bishapur/SOURCES.md`, rows `rel3-d...`, gives page, address, author and licence of each; `w..` and `b..` are the older rows). Python 3 with numpy, scipy, OpenCV, PyTorch (a GPU
helps) and pycolmap; about an hour and a half in all. Kept as they ran: a record and a start for the next hollow or broken face. No photo and no texture from one is in the output.

Panel frame: x along the chord from the left edge as one looks at it, u the same along the hollow, v up from the lower edge, z out of the chord's upright plane; metres.

1. `feat.py`, `solve.py`: 66 photos joined by pycolmap, 0.96 pixels off; the 57 best of them served from step 4 on, 45 by one visitor, from two days: one in even light, one with the sun on the right part.
2. `frame.py`, `export.py`: into the panel's frame. Size: first to third ledge 3.158 m, which makes the chord the published 9.20 m; upright from the ledges.
3. `base.py`: the calm curve across the hollow and its lean (1.9 degrees back).
4. `face.py` (with `mvs.py`): on that curve, unrolled, every photo is laid at every depth and compared, coarse to fine, down to 3.5 mm. `rock.py`: the same for the rock round it, but as distance from one eye
   before the panel, so that the side walls and the brow's underside, which a height over the wall cannot give, come out whole.
5. `dense.py`: points followed through all photos on that surface, all cameras solved once more with a richer lens: 0.92 to 0.38 pixels. Steps 4 and 5 twice (`chain.sh`). `cams.json`: the last state.
6. `fine.py` (`tiles.sh`: three overlapping tiles, `SM=1.0 HD=.25 IT=60 CAP=22`), `join.py`: folds, manes and heads read out of light and shade, 22 photos in different light in one solution with one stone colour.
7. `pack3.py`: the input of `../build3.py`. That one and `../rock3.py` calm the plain fields, lay on the colours by hand and pack.

8. `rfine.py` (`CAMF=cams3.json CELL=.01 CROP=-4.2,13.6 IT=60 CAP=20 SM=.8 HD=.2 OUT=rf`, 5 minutes): the rock's cracks and beds out of light and shade, for `../rock3.py`. `rockcol.py` prints the rock's tones for the
   patches laid on by hand (its table is not kept: a grid of readings would be a small copy of the photo). `ledges.py`: the under edges of the ledges, for `../../sculpt/seat3.py`.

**What went wrong first**
- The measured face was right in plain clay and unreadable in the scene: three judges saw flakes. Thin creases were sharp, bodies flat, folds painted dark and the light hard. Bodies up, creases down, folds half as dark,
  more light in the shade: the same data read as men and horses.
- The rock's measured heights looked like wet clay until each patch of 19 and 7.5 cm was made flat.
- The simplest lens model (one number) left 0.9 pixels and doubled every fold: solving again with four numbers on followed points was the step that brought the horses out.
- The first light-and-shade run was too sharp: streaks on plain stone, noise in the dark upper left. Smoother (`SM` 0.6 to 1.0) lost no figure.
- A second solve has another size and turn: everything downstream must take its scale from something in the picture, here the ledges.
- The rock drawn as a coarse mesh with a general rock skin looked melted. As a relief of its own, with its slopes in a picture like the face, it looks broken.
- The panel had hung 1.1 m too low: the visitors' eyes, solved with the cameras, lie 1.7 to 2.0 m under the panel's foot where they stand on the road.

**Not measured:** the lower half metre of row 4 and its ledge are gone (water channel); under v -1.5 and more than two metres off the panel no photo looks: there the form is ours.

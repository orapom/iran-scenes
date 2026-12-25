# How relief II was measured
The scripts behind `../relief-2-today-near.js`, `../relief-2-today-far.js` and `../relief-2-surround.js`. They ran once, in the night of 24 to 25 December 2026, in a work folder with the full-size
photos in `big/` (named `c...`; `places/bishapur/SOURCES.md`, rows `rel2-...`, gives name, page and address of each) and `b083`, `b091`, `f159`, `f163` in `refs/raw/`. Python 3 with numpy, scipy, OpenCV
and PyTorch (a GPU helps), about two hours in all. They are kept as they ran: a record and a start for the next relief, not a tool with options. No photo and no texture from one is in the output.

Panel frame: u from the left edge as one looks at it, v up from the lower edge, heights towards the visitor; metres.

1. `1-match.py`: points that several photos share (SIFT at 3000 px).
2. `2-solve.py`: all cameras and points together, started from the panel taken as flat (the last pass's flattening of f163).
3. `3-align.py`: into the panel's frame, size from the published breadth.
4. `sweep.py`: at every depth all photos are laid on the panel and compared, coarse to fine (`h0` to `h3.npz`). `ortho.py` lays one photo on the surface found.
5. `5-dense.py`: points followed through all photos laid on that surface, then every camera solved once more on them. Run 4 again with the new cameras (`CAMF=...`).
6. `6-addcam.py`: a wide upright photo joined to the others.
7. `7-addsun.py`, `8-sunfit.py`: two photos in slanting sun (`b083`, `b091`), matched against the measured face lit from many sides. They had no part in the measurement until here, so they check it: median 3.5 mm
   across, light and shade agree 0.64 and 0.65.
8. `refine.py`: folds and faces read out of light and shade, twelve photos in one solution, one stone colour. Nine tiles, `CELL=.0035 LAM=4 LG=4,8 SM=.6 AL=2.2 BL=.7 LR=2 IT=80 CROP=u0,u1,v0,v1`; `join.py` lays them
   together. The king's group once more with the sun photos (`EXTRA="b091 b083" SW=4`), laid in by `10-blend.py`.
9. `9-surround.py`: the rock round the panel, about 1.3 m outwards, from ten wide photos as seen from one spot; `../rock.py` packs it.
10. `11-flat.py`: to 4 mm a point and 12.46 x 4.52 m (one factor, 0.981), the input of `../build.py`.

`cams.json`: the solved cameras (the last state). `shade0.py`: heights shaded, to look at them.

**What went wrong first**
- Shape from one light alone leaves streaks along the sun's direction. One solution over photos in different light has none.
- Tiles 2.5 m wide were too narrow: light and shape could not be told apart, and the kneeling emperor was washed out. 4 m, overlapping, was enough.
- Creases were explained by stain instead of shape until stain cost more than shape.
- Streaks, lichen and plain ground were read as pits: `../build.py` calms the plain fields to 40 %.
- Under the blank slab over the king no photo sees the stone: a false bulge there was cut away by hand.

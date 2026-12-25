# How relief I was measured
The scripts behind `../relief-1-today-*.js`, `../relief-1-surround.js` and `../relief-1-rock-*.js`, run on the night to 25 December 2026. The method is that of `../survey3/README.md`, step by step; only what
was changed for this relief is kept here: `frame1.py`, `add1.py`, `face.py`, `rock.py`, `fine.py`, `rfine.py`, `chain.sh`. The rest (`feat.py`, `solve.py`, `mvs.py`, `dense.py`, `join.py`, `tiles.sh`) is the same
file as in `../survey3/`. Photos: 17, rows `rel1-...` of `places/bishapur/SOURCES.md` (page, address, author, licence of each). No photo and no texture from one is in the output.

Panel frame of the survey: u from the left cut side, v up from the foot, z out; metres. To the scene's: u' = (u - .13) x .986, v' = (v + .10) x .986, d' = (z - .154) x .986 (`../build1.py`).

1. Photos of this relief are few and years apart (1976 to 2024), so they do not join by themselves: `solve.py` took the ones that did, `add1.py` set the others in one by one on the points already found.
2. Size: the published 9.20 m between the cut sides. The height followed from it: 5.25 m at the right, 5.5 m at the left, where the brow is broken away. The panel leans back 3.0 degrees.
3. A check nobody fitted: the lying men stand out .55 to .62 m; the excavators' report gives the highest relief as 62 cm.
4. After `dense.py`, twice, the cameras agree to 0.36 pixels (`cams.json`).
5. `../build1.py` and `../rock1.py` calm the plain fields, flatten broken stone to planes, lay on the colours by hand and pack.

**What went wrong first**
- The top of the shelf, which every photo sees nearly edge on, came out as fur. It is a sheet of its own now (`../../../gorge/relief-1-rock.js`) at the measured heights.
- Capping bright colours channel by channel turned white stone blue: cap the brightness, keep the hue.
- Stains painted from readings on a grid look like a blurred photo (and are a small copy of one). Each stain is laid by hand at its place, with one tone.

**Not measured:** the small hole high in the left edge (ours, about 20 cm), the shelf's underside, and all rock more than about 1.5 m off the panel.

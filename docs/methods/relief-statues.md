# Reliefs and statues

Relief library: [src/lib/relief/README.md](../../src/lib/relief/README.md). Scores realism/accuracy. How this book works: [METHODS.md](../METHODS.md).

## The best way we know now

**1. Choose by the carving's depth and the eye's distance.**

| Case | Way | Result |
|---|---|---|
| flat relief on a level wall (to about 13 cm), seen from 3 m or more | photos laid flat, bodies and folds as named lines with heights, colours measured one a line (`src/lib/relief/bake/relief.py`) | trial 4.5/4 to 6.25/6.75; relief I of Bishapur 3/2 to 5.5/6 in the first round, no higher in three more; relief II, sculpted in metres by its own script, 3/2.5 to 5.5/6 |
| deep (20 to 30 cm), seen from many sides | match with a wide tolerance, lens from the photo's data, bend each photo onto one by a cubic: 12 to 20 mm apart instead of up to 900 | relief IV 3/2.5 to 6/6.5 |
| worn relief with a dozen or more large photos | measure it: cameras solved together, depth by comparing photos, folds by light and shade in one solution (`src/scenes/bishapur/reliefs/measured/survey/README.md`) | relief II of Bishapur: scores 6/6.5 to 5.5/6.5, no rise, but a blind judge with old and new side by side took the new one, by far in accuracy; four hours |
| hollow or curved wall | join the photos into a 3D model, unroll it, sculpt; better with some 50 photos: measure the face on the unrolled curve, as above (`src/scenes/bishapur/reliefs/measured/survey3/README.md`) | relief III 3.5/3 to 5.5/6 sculpted; measured: 5.5/6.2 from 5.7/6, no rise, but blind judges took it 15 of 15 in both |
| rows of figures by the hundred (Persepolis) | a second sculptor of height fields: mass over mass, each with its own cut, folds as steps, relief 2.4 to 3.5 cm, meshes of 3 to 3.6 mm near (`src/scenes/persepolis-site/relief-carve.js`, `relief-people.js`) | 4.5/6 to 6.5/7 (5.5/6.5 from a stricter judge on the same frames), about 55 minutes for the stairs |
| statue, colossus, capital, head or hanging cloth nearer than 3 m | a real mesh, below | |

Nine photos of one plane give lenses, plane and height together when two uprights and one level line are known. Two frontal photos can each hide an end: compare BOTH ends before setting the scale.

**2. Bodies, then heads, then folds.**
- Bodies over about 20 cm: the library's level face with round shoulders looks like a biscuit. Blow each body up inside its outline, thin things lying on it
  (`src/scenes/bishapur/reliefs/drawn/mass.py`): relief VI 3.5/3 to 5.5/6. No cure for everything: relief V ended at 5/5.5, "inflated cushions".
- A head from parts (cap, face, nose, moustache, beard, hair, neck), each a little different, after close photos. One outline with lines across reads as a bandaged mask.
- Hair and beard: a smooth block with two or three folds. Combed lines read as ropes.
- Straight from point to point with rounded corners (`crisp`): splines between far points swell like gingerbread.
- Upright sides fray on a height sheet: ease them to a bevel (slope 3.4, lip 36 mm), slopes per vertex, a calm mean of the pictures there.

**3. Look at it alone, under raking light, and beside a side-lit photo.** It showed holes on chests, floating bowls, a tall hat taken for bare rock, within a minute. `relief.py fit` nudges heights
until light and shade agree with several photos; it cannot tell stain from shade, so depths may grow only a little.

**3b. A measured relief** (relief II of Bishapur, 25 Dec 2026): keep two photos in slanting sun out of the solve, they check it (3.5 mm there), then put them in. One light alone leaves streaks along the sun's
direction; tiles under 4 m wide confuse light and shape. Calm the plain fields, or stains become pits. The worn face with its losses filled does not look freshly cut (4/5.5): carve the intact state on its own.
Scores of separate reviews swing by up to one point on the same carving: when old and new lie close, have a fresh judge compare them blind.
**A measured face can be right and still unreadable** (relief III, same day): three judges saw "flakes" where plain grey clay showed riders, straps and a chariot. So render the bare heights in clay first; if the figures are there,
the fault is scale balance and light, not shape. Comparing photos flattens what swells and light and shade sharpens what is thin: raise what is 2 to 12 cm across by 1.4 to 1.95, lower the thinnest creases to 0.75, paint folds half as dark,
give shaded sides half the light instead of a quarter. Say in NOTES.md that this part is a choice, not a measurement. And look whether the rock's softened rim covers the panel's ends: ours hid the last horse of every row.
Measured rows also check the intact state: two rows of our carving stood 0.15 to 0.2 m too high and the ledges sagged the other way.

**4. "Computer-made" is usually not the carving.** Enlarge 50 cm of photo and render side by side: is the grain in the light or in the colour? It was in ours; colour speckle down to a third: two
judges went from 6 and 6.5 to 6.5 and 6.5 and stopped naming it first. Black cut-outs at Persepolis were a polish that mixed 72 % toward black, burnt white was a floodlight 9 m
off. Flat in the scene and round on the part viewer: the light. In shade, a term from the relief's own heights brings folds back.

**5. A statue: solve the cameras, get the base forms right, then detail.**
- 5 photos and 20 landmarks (tomb of Ferdowsi, median 5 mm), or 23 visitors' photos matched and the surface swept until they agree (statue of Shapur Cave, 2 to 5 mm; the model by eye was 46 mm off):
  `src/scenes/shapur-cave/blender/survey/README.md`. Compare depths from narrow and wide pairs: one cropped photo bent the whole solve by 15 mm.
- Read proportions as numbers first. The faults were always proportion (shoulders 0.53 m for 0.42), never detail.
- Blender by script: distance volumes for the body, cloth sheets, strokes traced in the photo's pixels; 25 to 50 s a look, the full build once at the end; shade baked into the high mesh's vertices
  with the light meshes hidden; unwrap on a smoothed twin; 38,000 and 7,500 triangles. Example `src/scenes/tomb-of-ferdowsi/blender/`; steps in
  GUIDE 6.3. About 40 minutes for the good model.
- Middle distance without Blender: a distance field in node, about 20 s a statue (`src/lib/animals/sculpt/field.mjs`).
- Colossi: sections on the report's 1:100 elevation and two solved photos, loft through them (`src/scenes/persepolis-site/gate-bull-body.js`).
- An animal: one skin over legs, body, neck (stations with half width and height, smooth union): `src/scenes/chogha-zanbil/skin.js`. Bronze boots: laid surfaces with creases by hand after the photo (13 minutes).

**6. Broken stone:** a block cut by a few flat planes at measured angles, worn edges whose radius varies in bites, tops torn in small pieces (`src/scenes/persepolis-site/broken-stone.js`). Wear only
takes AWAY; wear carving and ground down together. **Paint:** two pigments and their shares in a cell, the shader draws the line between (stairs 5/6 to 6/7).

**7. Detail finer than the mesh** (locks 7 cm on a 5 cm mesh) belongs in the shader on a lattice carried by the mesh. Weathering noise over fine carving down to a quarter.

**8. Ask of every limb and panel: which photo shows it?** A third foreleg, two "blank panels" and a lion-and-sun badge that was a winged figure went out that way. Beasts of two palaces stood 90 degrees off their beams.

**9. Painted walls:** full-size photo, single stones and figures counted and traced, a figure in three to five tones (Nazar Garden 4/3 to 7/7.5 over seven rounds).

**10. A lost relief carved anew** (Bishapur relief I, 270; 4.8/5.5 to 5.3/6): measure the ruin first and carve on its places; take the lost part from a sister relief whose frame falls on it by one
scaling. Give blind judges the ruin's NEAR photos, not only the whole: only then did they name the wrong knee, the hidden hoof, the missing hand. Fresh-cut stone is not smooth: a darker tone, grain of 1 to
2 mm and small pits took blind realism from 2 of 6 to 6 of 6 where better anatomy had not. Limbs from tapering tubes show rings unless the centre line has some 50 points a span (`src/scenes/bishapur/reliefs/sculpt/relief1.py`).

**11. Fine folds of a measured statue out of the photos' tones** (Shapur Cave, 25 Dec 2026; blind, old against new: new more real in 57 of 60 verdicts, near today 4.4/4.8 to 5.4/5.9). With cameras and surface solved
(5.), throw each full-size photo (1 to 1.5 mm a pixel) onto the surface, take the squarest photo for each point, split its tones into bands 1.5 to 40 mm wide, dark = deep, height by the width of the band
(`src/scenes/shapur-cave/blender/survey/9-relief.py`, 80 s). It beat 3,293 traced lines, which looked like gashes in wax. Mind: stains read as hollows (a quarter of it on plain concrete), loose folds in soft light come
too faint (24 drawn by hand over the photo), and for the intact state the worn pits have to go: a mean along the fall of the cloth. **Solving heights from light and shade point by point** gave pits instead of folds (five settings).
In a distance volume a blend wider than the volume's band leaves a slit or a step at the edge of the part's box (`sdfkit.py`, `put`).

## What did not work, and why
- **Statue carved in browser code:** five rounds, "harsher and blockier than the marble", start-up 6.7 s against 2.9 with the mesh.
- **Detail on wrong base forms:** three rounds thrown away.
- **Deeper relief for more life:** 7.5 to 12 cm gave "boards"; the real depth is 2 cm.
- **Solids by marching cubes near the eye:** stiff dolls.
- **More wear** (`worn` 0.4 to 0.6): real stone, lost drawing (accuracy 6.75 to 6). 0.15 to 0.3.
- **Breaking by soft noise** ("melted"), **axis-parallel cuts** ("stacked boxes"), **a smooth round lump** (egg, thumb, mushroom).
- **Colours as a grid of measured squares:** hue agreement 0.92, but it is a small copy of the photo. We ship none.
- **Overlapping lofts of equal height** shred each other: one loft whose section follows the carving's edges.
- **A mane as round worms:** the solid mane first, then shallow S-shaped grooves (not yet done at Saadabad).

## Open: not good enough yet
- Figures from height sheets stop at 5.5 to 6.25 ("swollen", "padded"): no undercuts, no chipped edges at 2.5 mm a pixel. Nobody has tried a real mesh on a relief. True stereo from five photos in a
  row by one visitor was under trial at Bishapur on 25 Dec.
- Beasts at Persepolis ("cut-out toys"), heads and muzzles at Chogha Zanbil.
- Exact shape alone moves judges little: they name the rock round it first ([rock-walls.md](rock-walls.md)).

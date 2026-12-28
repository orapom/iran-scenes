# Rock from near, old walls

Libraries: [rock](../../src/lib/rock/README.md), [walls](../../src/lib/walls/README.md). Whole cliffs, gorges, mountains: [land.md](land.md). Scores realism/accuracy. How this book works: [METHODS.md](../METHODS.md).

## The best way we know now

**Which way?** Within some 5 m of the visitor, and a sharp photo from the front (3000 px or more for ten metres, sun from the side): trace the piece (1). No such photo, or rock beyond some 5 m: the
shapes of [land.md](land.md), with the library's own fine relief on them (`rockSkin`). A wall beside a path: 2. Walls in the middle distance: 3.

**1. Rock one can stand before: trace it.** Beds, joints, blocks and drip rims in metres on ONE photo from the front, the texture sheet laid out by the rock's true surface, so that steep sides get as
many pixels as faces, then weathered by rule along the rock's own normal, each rule inside a traced zone: `rockPiece()`. Cliff of Tang-e Chogan 7/6.5 against 2 to 2.5/1 to 2 live;
dripstone wall 6 to 7 against 3/2.5; 0.2 to 0.3 MB far, 2 MB near, 1 to 2 ms (24 Dec, two pieces, blind). Steps, and the Python packages
it needs, in the rock README, "A new piece".
- Order: bare relief beside the photo with all weathering off, from the photo's own camera; go on only when shapes agree; then weather from large to small. Colour out of the form: pale where rain washes, dark in hollows.
- Bring it into the scene's own light before judging: in the gorge of Bishapur the cliff piece leaned 4 m into the hill and came out nearly black.

**2. Walls one stands beside: laid stone by stone or brick by brick** (`src/lib/walls.js`): `wall(ctx, 'rubble', { line, height, thick, ground })`, options for ruins (broken tops, bare core, heaps) in
the README. Know its limits first: openings are not cut out by it, tops are not walked on, `userData.update` must run every frame. Sizes, joints and colours read off a photo laid flat. Rubble, fired
brick, mud brick under straw plaster: 5.5 to 6/6.5 to 7.5 against 3 to 3.5/1.5 to 2.5 live; by rule, in the real engine, 5 to 6/6.5 to 7.5 against 3 to 4/3 to 4 (brick and mud only 1 above live in
realism). 60 KB for all kinds, 500 m in 33 to 63 MB, +1 to 3 ms near
(24 Dec, five blind rounds). What moved it: the layout after the photo (accuracy 2.5 to 7 in the first hour), a skin of its own for each material.
- A new kind of wall: into the library's `kinds.js` when other places have it too; one place's own stone from the scene, `Object.assign(KINDS, ...)` (`src/scenes/bishapur/arch/wall-kind.js`; arch
  5/4.5 to 5.5/6.5). That scene also had to add light thrown
  back by the ground (`arch/ruin.js`), show plain stone colour until the wall is ready, and load the nearest wall first.
- The photo laid flat without a known point: three course lines marked at five points each, one upright, the lens from the photo's data; solve for the camera in which each course is level (a tower:
  the same on a cylinder). Three photos in ten minutes, courses level to 1 to 3 cm; the scale needs one known size.
- Stones look bedded only when mortar comes 3 to 5 cm forward between them; soft pale mortar, stones close to it in tone (black hard joints made Alamut's walls noise). Before the library, ruins in
  Bishapur went 3/1.5 to 6/6.5 with a mortar core and stones laid apart (`src/scenes/bishapur/neighbours/stonework.js`).
- Al-Baqi's enclosure rebuilt as real stones 5.5/6 to 6.5/7, while soil and plaster refined in the shader in the same pass fell from 6.5 to 6: geometry near, a plain mass beyond about 95 m.

**3. Many metres in the middle distance:** two drawn masonry textures, one of the laid face and one of the bare core, blended by a value stored on each corner of the mesh, their pattern running along
the wall's own length (`src/scenes/bishapur/rooms/rubble-tex.js`; 5/5.5 to 5.5/6 in one round).

**4. Each block its own stone.** Tone by its number, noise shifted by it so that patterns end at the joint, runs that start at a block's own top edge, thin dark joints, holes
(`src/scenes/persepolis-site/tachara-stone.js`; Hundred Columns 6/6.5 to 6.5/7). Two parallel walls: a pattern by world position joins them, every plane needs its own.

**5. Colour by numbers.** Blue to green, red to green, dark to bright, one patch in several sunlit photos and in OUR frame after the tone curve (ratios need a few lines of your own;
`tools/work/compare-colour.py` prints mean L, a, b, contrast and chroma; gain at Persepolis' tombs: 6/6.5 to 7/7 with other work). Spread of brightness too: ours 16, photo 42 said more than "too
flat".
- Dark surfaces turn orange: the tone curve takes up to 0.04 from every channel. About 0.036 grey added in the shader (the wall library does it already: `uSheen`; do not add it twice) brought blue/green from 0.71 and 0.80 to 0.84 (photos 0.87, 0.88).
- The shade side wants light thrown back by bright ground (ours 75, photo 107 to 177): a uniform in the scene's stone; the shared libraries have none yet.

**6. Ruined mud brick:** one continuous torn face with ledges, hollows and mud over part of it, level tops, squarer ends (`src/scenes/chogha-zanbil/torn.js`); rounded stumps and trenches as a height
field with noise read in the wall's own plane (`src/scenes/shahr-e-sukhteh/today/`).

**7. "Clean" and "blotchy" at once: measure contrast by size.** Real stone is strongest at 1 to 4 cm and weaker above; noise clouds are the other way round. At Persepolis' terrace wall small crisp tiles coloured only by pits and edges (height minus its own
surroundings), roughness in every step from block to block, and stains and cracks that go OVER the joints gave 5.7/6.5 against 4.2/4.2 live (three blind judges, 25 Dec; `src/scenes/persepolis-site/stone-skin.js`).

**7b. Cut rock (tombs).** The crisp skin alone lost (4.7/5.3 against 5.0/6.0): cracks drawn as contours of a noise close into loops and read as pen scribbles. Cracks as the borders of long warped cells, soot in veils from 1.5 m up, level beds, no orange clouds: 5.5/6.0 against 4.3/4.8 (three blind judges,
25 Dec; `src/scenes/persepolis-site/tomb-stone.js`, `tomb-rock.js`). A newly cut wall without clouds is blank: it needs beds and tool marks in their place.

**8. Mud and clay coats.** Colour of top against side first: old caps bleach to pale straw, upright faces stay redder and darker (measured; 4.5/4.5 to 5.5/6.5). Clay plaster laid by hand: cells of about 1.1 x 0.7 m, each a little tilted and stroked in its own direction, grit and straw uneven, wash worn through in
patches; no lap lines, no brick courses showing through, no hatching (4.0/4.5 to 5.8/6.3, three blind judges each, 25 Dec; `src/scenes/persepolis-site/plaster-skin.js`).

**A cave hall from visitors' photos** (Shapur Cave, 28 Dec 2026, about 3 hours): cameras of 26 photos solved, then all compared through a first smooth shell, moved out and in along its normal; ledges under some 15 cm from light and dark
(in a cave's soft light high is light and deep is dark: the place is the photos', the depth a choice). One relief and one colour picture laid along the skin by true length, colour by rule from traced runs and tints read at points;
what no photo sees gets pieces of the measured relief. Six pairs, two blind judges: 4.9/4.8 live to 5.4/5.9, better in all 12; fewer triangles than before (155 000 for 219 000). It gives accuracy first; from 2 to 5 m it is still "waxy".
Steps and traps: `src/scenes/shapur-cave/gen/survey/README.md`. Mask whatever hangs on or stands before the wall (panels, statue), or its print stays in every other state.

## What did not work, and why
- **Measured rock left smooth:** "wet clay", from three judges, though its heights came from photos. In cells of about 19 and then 7.5 cm the plane that fits the measured heights best (least squares, cell borders bent by noise) made
  it broken limestone (`facets()` in `src/scenes/bishapur/reliefs/measured/rock3.py`; relief III, 25 Dec 2026). Join such a piece to the cliff by the cliff's own depth along the same lines of sight, and look at the join from afar too.
- **One clean tone a block** in place of clouds (Persepolis, Tachara, 25 Dec): more real, less accurate (5.7/5.5 against 5.0/5.8). With weather in ragged-edged patches that cross the joints (grey skin, iron, whitish film, runs): 5.8/6.5 against 4.3/4.5. Three blind judges each.
- **Patterns repeat sooner than you think:** a noise tile read at 9 a metre comes back every 11 cm and reads as wallpaper on a pale coat.
- **Two kinds of block, smooth and rough, side by side:** true to the photo in the count, yet "patchwork", "cement tiles": 4.2/5.3 against 5.2/5.2 live. Every step between them, and weather across the joints, mended it.
- **Finer noise on a cliff or height field:** "melted", "draped", "wax", "sponge" in scene after scene. Traced shapes and zones did it.
- **Pictures of stone round steep or folded sheets:** "fur", streaks. Choose the side of the three-sided picture by the true face normal (cross of dFdx and dFdy of the place), or read the relief in space.
- **Nets of fine cracks, thin beds drawn right round, veins from noise contours:** wrinkled paper, contour lines, map rings. A few long cracks, short broken ledges.
- **Pale healed cracks as wandering single lines:** "scribbles". Better: the borders of long level cells, warped at three sizes, thick here and a hair there, gone elsewhere (`src/scenes/persepolis-site/gate-stone.js`: accuracy 5.3 to 5.75, realism the same). Skin alone ends at 5.5 to 6: edges and breaks must be shape.
- **Cloudy noise over walls:** "camouflage", "marble". Beaten by point 4.
- **Rounded icosahedra as stones, dark edges on every block:** eggs, pillows. Faces split in one to three planes, 4 to 7 corners, small ones wedged between; arrises broken only in places.
- **200 mortar crumbs a square metre, plants, more noise on walls:** no gain. **Single stones on a plaster-like face** (bath 4/5 to 3.5/4.5): taken out.
- **Relaying a cave's texture along its skin:** 5/5.5 to 4.5/5.5. It could be withdrawn because each change of the round was separable: keep it so.
- **Stalactites, stalagmites and columns by rule alone:** 4.5 to 5.5 (against 2 to 3.5), a second round of rules gave nothing. Middle distance only; near by trace the body like the wall.

## Open: not good enough yet
- Rock from 2 to 5 m is still the worst thing named in the gorge, the cave and round every relief, and holds those wholes at 5 to 6.
- Walls stop at 6 in realism: stones look laid ON the mortar. Next: mortar and stone edges as one relief sheet over the nearest 3 m.
- One traced cliff piece is ten metres; no way yet to clothe a gorge without repeats, nor rock near by without a frontal photo.

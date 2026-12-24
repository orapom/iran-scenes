# Land: cliffs, mountains, gullies, woods, streets

Rock from near and walls: [rock-walls.md](rock-walls.md). Earth and paving: [ground.md](ground.md). Scores realism/accuracy. How this book works: [METHODS.md](../METHODS.md).

## The best way we know now
**1. Whole cliffs and gorges.** Built along the real plan with angular blocks and pillars, sharp arrises, on a ramp of rubble; or beds as one relief (s along the foot, y up) drawn once by the graphics
card and read back, clefts and caves placed from photos (`src/scenes/bishapur/gorge/face-map.js`). Steep faces get a mesh of their own with points along the slope,
the land sunk under it. Rock with hollows and overhangs: ONE fused distance field meshed offline (`src/scenes/kandovan/karan.js`; before it, needles turned into fused blunt thumbs had brought 4/4 to 5/5; the field itself is not scored).
- Rock at the visitor's feet without a bigger download: divide and break up the baked mesh in the page round the visitor (`src/scenes/tang-e-tikab/rock-near.js`, slot 4/4 to 5/4).
- Boulders: a lump cut by 4 to 11 planes, sunk 25 to 55 % on the LOWEST ground under it, dark at the foot.
- A tower on a crag: a skirt in the rock's own material, foundations 5 to 8 m below, stepped lengths with rock between.

**2. Mountains:** real elevation data at 30 m already holds the ravines; add beds once on the graphics card, shrubs on ledges (`src/scenes/bishapur/mountains/relief.js`; 4/5 to 5.5/6 over four
rounds). Coarse rings of land under finer ones: sink them well below, compute normals before sinking, plain bilinear between samples.

**3. Read off the satellite picture and elevation data.**
- Horizon: elevation data on a polar grid, each far point pulled toward the camera along its own line of sight and shrunk to match, so that it looks the same but lies within the drawing range
  (`src/scenes/alaeddin-hossein-shrine/make-mountains.mjs`, 49 KB, 10 minutes; from the air 5/6.5 to 5.5/7).
- Elevation data beside a palace or wood holds roof and tree tops: 9 m of slope where photos show 3.6 m. Count stair risers there, ease into the data over some 24 m, cut it out inside walls.
- Land use, lanes, roofs, trees: read off the satellite picture by script inside outlines drawn by hand, kept as a small plan, never as pixels (valley of Bishapur 3.5/4 to 5/5, 45 minutes). Woods as cover in 5 m cells, not outlines
  (`src/scenes/persepolis-site/woods-map.js`). A street nobody sees: turn the picture into the town's grid and cut a long narrow strip.
- Heights from shadows: sun's bearing read off the picture, the ratio fixed on one known height (112 rock castles of the Lut in about 20 minutes, 82 of them by script; columns and pits at Persepolis and Susa). The backs stay a guess.
- Repeated things (umbrellas, domes, lamps): match one pattern over the whole picture, then correct each for the lean of the picture ([place.md](place.md); 244 umbrellas; the hand-placed set had 86,
  40 of them over open ground). Single trees the same way: dark crowns (3,078 at Pishkuh).
- Where do visitors stand? Collect the places of the photos on Commons: for the Lut they lay near one road, 50 km from the map's pin.
- Gullies: the picture's pale lines STEER a flow model (`src/scenes/shahr-e-sukhteh/gen/today-land.py`).
- Seat stones, bushes and bases on the drawn triangles, not on the land's formula, after the LAST change of terrain and for both states (`src/scenes/persepolis-site/rock-seat.js`: 676 of 3,402 stones hung in the air).

## What did not work, and why
- **Cliffs as a height field with finer noise:** wax and draped cloth in every scene that tried.
- **Noise knolls, terraces and ribs on 60 m data for mountains:** "loaf", "melted", five passes.
- **Continuous thin beds; beds by `fract()` of the height on slopes that are only partly rock:** contour lines, rows of dashes. Short ledges with gaps along the strike.
- **Raw elevation data as a coarse ring under finer land:** it stood up through a finer wall and hid it for two passes.

## Open: not good enough yet
- Mountains of Persepolis ("smooth terraced dunes"); Naqsh-e Rostam and Radkan are blamed too. Broken ledges, rock projected from the side.
- Undercut banks and cliffs cannot be made with a height field; moving the mesh's corners onto brink and foot helps in part (`src/scenes/shahr-e-sukhteh/land/`).
- Far roofs of a city from the air that do not look assembled (Imam Reza 4.5/6 after 14 passes).

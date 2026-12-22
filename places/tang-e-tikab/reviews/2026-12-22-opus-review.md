# Independent review: Tang-e Tikab, first version (22 Dec 2026)

Reviewer: Claude (Opus), did not build the scene; no code changed. Own build of this worktree, served on port 8402. Date in the scene
22 March 2026. Frames were set beside the photos in `refs/`; "photo camera" means the camera solved in NOTES.md. Positions are scene metres (x, z).

## Marks
| View | Photo | Mark | In one line |
|---|---|---|---|
| Opening, day, desktop | tange-tikab-of-kazerun-1 | 5.5 | right layout and sizes; rock looks like kneaded clay, ridge has a green top |
| Opening, day, phone | the same | 5 | twin cave and plaza stay in; the lower quarter is the weakest rock |
| Opening, night, desktop / phone | no photo from this spot | 6.5 / 6 | good mood, stars kept; people are black cut-outs |
| Terrace (cabins) | mount-…-6 | 5.5 | everything is there; trees, roofs and cave edges too simple |
| Terrace from the cave | mount-…-3 | 3 | from the photo camera our own cave roof and wall cover more than half the frame |
| Walk | tange-tikab-of-kazerun | 5 | walk, bridge, mast and ridge read well; grove too thin; the photo camera does not fit our slope |
| Cave from below | tikab-cave-of-kazerun-2 | 4 | an oval hole in a smooth cream wall; no brow, apron nearly bare |
| From inside the cave | cave-from-inside | 5.5 | good composition and shadow line; faceted jamb, sawn-off drip stones |
| Waterfall, day | tangetikabkazerun1, -5, -14 | 3 | white ribbons on a brown patch, no plants on the rock |
| Pool | tangetikabkazerun12 | 5.5 | paving and pelicans good; grove behind too thin, statues missing |
| Gate | tange-tikab-of-kazerun-4 | 6.5 | right shape and text; brick too coarse, no bushes |
| Night: waterfall court | mount-tange-tikab-kazerun-1, taleghani-park-…-7 | 4.5 | warm wash is right; paving and walls grey and dead, no blue beam |
| Night: coffee house | tangetikabkazerun3 | 6.5 | from the mouth close to the photo; from inside one flat blue |
| Night: tunnel of lights | entrance-of-taleghani-park-2, -3 | 8 | the best view of the scene |

## BLOCKERS
1. **Open sky in the ground, north-west of the grove.** Between x −184 and −130, z −28 and −18 there is no surface at all (a ray test every 2 m
   found 143 empty points, all in this strip). From the air it is a big white hole; on foot from (−150, 20) looking north it is white
   bands between the trees. Cause: `land.js` drops the floor sheet where the ground counts as rock, the outer sheet leaves out x −190..−120,
   z −30..140, and the baked rock starts only at x −128. Fix in `land.js`: keep the floor sheet west of the bake, or let the outer sheet reach in to it.
2. **The slot ends at a flat card with sky on both sides.** Seen from (186, −77) and from (212, −76) looking east: a smooth, steep green-grey sheet, blue
   sky through ragged gaps left and right of it. Fix: carry rock past the end and make the closing sheet meet both walls (`land.js`, `slot` sheet;
   `field.js`), or bend the slot and stop `BOUNDS` before it shows.
3. **Hole in the floor of the big cave.** From (20, −48) looking to (0, −65) a white patch shines in the dark floor, at about (12, −65). At
   (11.6..12.8, −67) there is neither floor nor roof, only the mountain top. It is on the way every visitor takes into the cave. Fix: close the mesh
   there and bake again (`field.js`, `bake/bake-rock.mjs`); then test each cave cell for a floor and a roof.
4. **Water stands through the basin's wall.** The basin's water disc has the wall's own middle radius (`BASIN.r`), so a dark blue band runs round the
   outside of the wall below the coping; the round pool shows a thin blue line for the same reason. Green ground also cuts in wedges over the basin's far
   edge. All in plain sight in the waterfall and pool views. Fix in `pool.js`: disc radius = inner face minus a few cm; lower the ground inside the ring.

## Findings, worst first
1. **Opening: rock surface.** Photo 1 has hard, broken beds with sharp shadow lines, pits and grey lichen. Ours is soft, smeared lumps with a wood-grain texture
   on the south wall, and in front a net of drawn cracks with evenly spread dimples. Fix: sharper steps and joints in `field.js`, drop the crack net, vary pit size and
   density, more grey on top faces (`rock-texture.js`, `rock-material.js`).
2. **Opening: the west jamb.** Photo: dark, craggy, overhanging, with a deep crack. Ours: a smooth orange slab. It fills the right edge of the first
   picture. Fix: real relief and a darker, less orange tone (`field.js`, `rock-material.js`).
3. **Cave hood and west side do not fit photo -3.** Its solved camera (7.2, −42.1) is about 12 m behind our mouth line, under the roof; the photo shows no roof,
   only a low shoulder of rock on the right. Either the camera or the mouth is wrong. NOTES.md calls both good. Solve again and move the hood (`site.js` MOUTH, SIDE; `field.js`).
4. **North slope does not fit photo tange-tikab-of-kazerun.** From its solved camera (53.6, −46.7), y 41.9, we look from inside the rock, with the metal stair across the
   picture. NOTES.md says the camera is "on or by the stair"; our stair is about 14 m south of it. Fix the slope or the stair, or correct the note (`site.js` N_LINES, STAIR).
5. **Waterfall.** Photos: black, wet, broken tufa, a deep hollow with falling drops, thin sheets of water, bushes and grass on every ledge. Ours: a brown rectangle with soft edges, two
   crossing white ribbons, a flat shelf, no hollow. Fix: ragged stain following the relief, near-black wet rock, thin broken water with spray, plants (`fall-water.js`, `rock-material.js`, `field.js`, `grove.js`).
6. **Cave from below.** The photo has a thick overhanging brow, an uneven mouth and an apron of grey rock full of shrubs. Ours is a clean oval; the apron is cream and
   almost bare. Fix: brow in `field.js`, grey tone in `rock-material.js`, five to ten times the shrubs and tufts (`herbs.js`, `grove.js`).
7. **Trees.** One mop-like shape repeats; hanging strips have hard ends; the leaves are too dark and yellow-green against the light grey-green of photo -6. The grove by the walk and behind the pool is
   far too open. Fix: finer sprays, two or three more shapes for each kind, more trees (`tree-pepper.js`, `tree-kit.js`, `grove.js`).
8. **Far ridge.** Its top is green with a soft, cloudy face; the photos show bare blue-grey rock with sharp gullies. The orchestrator asked for this at 22:25. Fix the field/rock mask by slope and height (`far.js`).
9. **Coffee-house floor.** Straight-edged dark pieces break the cement floor beside the tables, seen from (50, 27) by day and night: the floor polygons do not cover the hall. Fix: one floor following the real outline (`twin-cave.js`).
10. **Glitter on dark rock.** White specks and scratch lines on shaded walls in both caves and in the twin cave as seen from the terrace. Fix: no direct specular where the baked light is low (`rock-material.js`).
11. **Drip stones.** Cut off flat at the bottom like sawn beams, one shaped like an hourglass; in front of the bright mouth they are the first thing seen. Taper and round them; join them in curtains (`field.js`).
12. **Night budget.** Tunnel of lights 8.0 ms least, 10.6 ms median at 2560×1600: over the 6 ms goal, and the median over the 10 ms limit. Opening night 7.1 ms. Use only the nearest lamps for each chunk; fewer sides on the bulbs (`light.js`, `night.js`, `light-tunnel.js`).
13. **Night figures and court.** People on the lit plaza are black shapes; the court's paving is grey where the photos show it warm yellow. Give people the lamps' light, and the court a warm lamp (`life.js`, `night.js`).
14. **Pool statues.** tangetikabkazerun12 shows two flamingos, a dark animal by the channel's mouth and a tall grey bird at the back; we have only pelicans. The comment in `statues.js` also names a goose that is not built. Add them; correct the comment.
15. **Cabins and town.** Green roof: striped fresh planks instead of pale, mossy boards; the red roof is a gable, while NOTES.md and photo -6 give one slope. Town houses are brown boxes, the photo's are pale (`cabin.js`, `cabin-red.js`, `town.js`).

## Questions asked
- **Can a visitor get into the twin cave? Yes, in this build.** A search on the walking grid from the plaza (36, 4) reaches (52, 24), and with the W key I walked from the terrace (46.4, 14.4) through
  the mouth to (57.8, 29.7). The whole hall is open except round tables and benches, back to about z 29.5. The "no way" in `../shots/fin.txt` was written at 23:30; `parts.js` and `twin-cave.js` changed at 23:31. That line is out of date.
- **Mast: 27 m holds, about ±2 m.** In tange-tikab-of-kazerun.jpg the whole mast is visible: 418 px from foot to head, 118 m away, focal length 1775 px = 27.7 m. In tange-tikab-of-kazerun-1.jpg the rock's edge hides the foot; the part above the edge
  measures about 19.7 m, which explains the old 19-20 m; the head comes out at y 55, the same as from the other photo. Both checks use the solved cameras, so they share those cameras' errors.
- **Download.** The scene page loads 71 different files: 4.74 MB, **2.61 MB gzipped**. The rock chunk is 2.77 MB, 1.96 MB gzipped: three quarters of it. Base64 hardly shrinks, so a binary file would save little on the wire, but it would spare
  the browser parsing 2.7 MB of script. To save more: coarser positions, fewer triangles in the back of the caves and on far slopes, or load chunks as they are approached. On the local server, which forbids caching, each script was fetched twice; check that the live site does not do so.

## Checks
- **Walking (real keys).** Pool ring, metal stair to the big cave (59 m) and lip into the cave: reached. Gate to pool in one run: stopped at (−111.2, 69.7), the same place as in the builder's log, so it is not only the machine's load. The tool's way
  grazes the tunnel's side, where the paving stands about 0.85 m over the grove. Down the middle of the tunnel the walk is free. Give that edge a ramp or a proper low wall. The rest of the route was walked in parts.
- **Flying.** Twelve views over the bounds: the holes above, no trees without trunks. Loose spikes stand on the north skyline over the waterfall. Herb discs at the lip float over the edge of the big block.
- **Site map.** Data check clean; 31 areas, 28 built. All 28 jumps land within a metre. "Ruined enclosure" and "Upstream valley" do nothing when clicked, as they should; Salman Park was not clicked. The grey of unbuilt areas was not judged: the 3D map showed only their labels.
  For the coordinator (shared code): a click on the label "Upper plaza" did nothing, because labels stand off their area and are not clickable.
- **Console:** no errors or warnings in any view. **Start-up:** 0.9-1.0 s when the machine was calmer, up to 8 s at worst under load.
- **GPU, least / median ms at 2560×1600** (load 16-44, so not a quiet machine): opening 5.7 / 5.9, opening night 7.1 / 7.4, waterfall 4.4 / 4.6 and night 5.6 / 6.4, walk 5.1 / 5.5, twin cave 3.3 / 3.6 and night 4.2 / 5.8, gate 6.2 / 6.8, tunnel night 8.0 / 10.6.
- **Parts:** no warning for this scene with PARTS_WARN=1. `grove.js`, `life.js` and `night.js` have a builder but no `meta`: say in the README that they only assemble other parts, or add it. **check-places:** 0 failures, 0 warnings.
- **Text and claims.** The plaque carries only the words NOTES.md calls certain. Register number, dates, "by local accounts" and "probably Qal'eh Dokhtar" agree with research.md. No machine paths, no names of living people in scene code or prose (SOURCES.md
  carries uploaders' account names as licence credit). `refs/` is git-ignored.

## Keep
The plan and the sizes; the opening camera; the twin cave's place and leaning slits; the mast; the tunnel of lights; the coffee house's colours from the mouth; the fish-scale and hexagon paving; the walk with its channel and bridge; the gate's outline and
plaque; the starry night; the site map; the honest "Known gaps" in the README.

VERDICT: fix blockers first

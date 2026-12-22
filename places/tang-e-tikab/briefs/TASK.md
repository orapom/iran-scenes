# Brief: first version of Tang-e Tikab (builder)
Read: CLAUDE.md, docs/GUIDE.md, tools/work/brief-common.md, src/scenes/README.md, src/lib/sitemap/README.md, then
places/tang-e-tikab/NOTES.md, research.md, SOURCES.md and EVERY photo in places/tang-e-tikab/refs/ (contact sheets:
../look/sheet0-4.jpg; plans with a metre grid: ../look/plan-west.jpg, plan-east.jpg; ../look/near-s.jpg, wide-s.jpg; ../osm.json; DEM
tiles ../look/d13.png = lat 29.60..29.67, lon 51.63..51.73, d14.png = lat 29.630..29.642, lon 51.670..51.686, height = R*256+G+B/256−32768).
You work in this worktree only. Build: OUT=dist-tang-e-tikab node tools/build.mjs tang-e-tikab ; serve on port 8402 ; scratch in
../shots. The machine is short of memory: one browser at a time, closed after each batch. No commit, no push. The loader and the
place entry are already in. Shared code is read-only: report bugs in PROGRESS.md.

**The season**: 22 March, after rain: green herbs in every ledge, water running, a grey-white broken sky in the photos (our sky does
its own weather). **The opening view**: tange-tikab-of-kazerun-1.jpg, from the mouth of the big cave at eye height: rock floor and two
fallen blocks in front, the cave's dark western jamb on the right, the plaza with its parapet, the two log cabins, the twin-mouthed
cave under the long slanting south wall, trees, the mast, the town and the blue ridge beyond the plain. The photo is 102 degrees wide;
choose a narrower frame (vertical fov about 50-58) that keeps the twin cave, the cabins, the mast, the ridge and the jamb; on a phone the
twin cave and the plaza stay in. Refine the camera with the photos and log the pixel errors.

## Build order (each thing its own file with meta + build, src/scenes/tang-e-tikab/)
1. `site.js` (frame, plan numbers from NOTES), `dem.js` (compact heights: near 14 grid, far mountains and the plain to about 12 km from
   d13 or tiles fetched the same way), `land.js`: the ground as one height function: DEM far off, near the gorge the real cross
   sections from the plan (foot and rim lines) and from the photos. Walls steep, slope of the south wall as in the photos (about 35-40
   degrees above, 12-15 m vertical cliff at its foot by the caves). `terrain.height` serves explore.
2. Rock: the subject. `rock-material.js` + `strata.js` + `cliff-south.js`, `cliff-north.js`, `slot.js`: pale grey-cream limestone, thick beds
   dipping toward the plain as in the photos (measure dip), broken ledges with herbs on them, pits, small dark holes, drip stains
   (black and ochre), tufa curtains and flutes at the foot by the caves, fallen blocks. Real displaced geometry near, normal detail
   from the same field; no smooth blobs, no tiling, no noise-lump look. Place the individual holes seen in mount-tange-tikab-of-kazerun-3.jpg.
3. `big-cave.js` (true interior: walls, roof with flutes and drip stones, earth floor, the window hole of cave.jpg, blocks at the lip; walk in),
   `twin-cave.js` (two tall slits with the pillar between, inside the joined hall used as a café: tables, carpeted benches, pool with ducks if
   the photos prove it is here, coloured lamps at night: photos tangetikabkazerun2, 3, 18, mount-tange-tikab-of-kazerun, tange-tikab-park-of-kazerun).
4. `plaza.js`, `walls.js` (squared-stone parapets), `walk.js` (stepped walk, channel, posts), `bridge.js`, `stair.js` (metal stair), `cabin-green.js`,
   `cabin-red.js`, `oven.js`, `mast.js`, `lamps.js`, `discs.js`, `pool.js`, `waterfall.js` + `fall-water.js`, `basin.js`, `statues.js` (ibex, wild sheep, deer,
   pelicans: careful real shapes; the birds on the pool rim are statues), `gate.js` (yellow brick; the plaque's sure text only), `light-tunnel.js`, `kiosk.js`.
5. Plants by species from research.md: `tree-*.js` per kind (weeping feathery trees, eucalyptus, bitter orange, cypress, fig on the rock,
   almond or hawthorn shrub), `grass.js`, `herbs.js`, `shrubs.js`. Real branching and foliage cards or meshes, wind, no lollipops. Positions from the plan.
6. `town.js` (low-cost town and plain beyond the grove, OSM streets; no detail), `far.js` (the ridge across the plain: true DEM skyline).
7. People (shared library, city/village wardrobe, 8-15), birds (presets for the species in research.md), sounds none.
8. Night: dark starry sky, true lamps: warm wash on the cliff by the waterfall, white mast light, lamps on the walk, coloured cave, light tunnel
   (one calm colour that changes slowly). The light must not kill the stars.
9. `sitemap.js`: every area above, plus unbuilt ones (upstream valley, walled ruin, salman park) with built:false. `check()` clean.
10. `explore`: bounds from the gate to the slot's inner end, both caves, the slopes that can be walked; `terrain` or `ground` as fits the caves;
    walk with tools/walk-explore.mjs: gate → pool → walk → plaza → metal stair → big cave; plaza → twin cave.

## Quality
Four passes from the common brief. After each, put your frame beside the photo of the same view (opening view, D = mount-…-3, B = tange-tikab-of-kazerun,
the cave from below = tikab-cave-of-kazerun-2, waterfall, pool, gate, night photos) and list the ten worst differences with fixes in PROGRESS.md.
Budget: 6 ms GPU at 2560x1600, start-up under 1.5 s; LOD for foliage and rock. Files under about 400 lines.
Fill README.md, CHANGELOG.md; correct NOTES.md where you measured better. `node tools/check-places.mjs tang-e-tikab` clean.
Get to a working whole early (all parts rough, walkable) within the first 40 minutes, then refine; keep the scene always buildable.
PROGRESS.md: one line per step with `date +%H:%M`; last line DONE. Things only seen, inferred or guessed are named as such in README "Known gaps".

## Decisions after the research (research.md wins over older guesses above)
- Scene date: 22 March 2024 or later, so the animal statues stand. Waterfall runs (pumped); the walk's channel has a thin trickle; dripping
  seepage streaks on the foot of the walls, no invented river.
- Big cave: mouth 25 m wide, 9 m high, 96 m deep; interior beyond the photos is an inference: say so. The hole of cave.jpg is probably the "halal-o haram" hole.
- Weeping feathery tree: pepper tree (Schinus molle), marked "probable" in its meta; eucalyptus certain; bitter orange, cypress as read. No oaks,
  no wild fig claims without a photo, no rock paintings, no explanation of cave names. Herbs: Onosma dasytricha, Alcea, grasses, medicks.
- Ruined enclosure on the hill: low wall lines only, map name «محوطهٔ ویران (احتمالاً قلعه دختر)», built:false is fine this round.
- Beds: dip about 20 degrees toward the south-west unless the photos show otherwise.
- Birds: rock dove, rock nuthatch or wheatear on the walls, laughing dove, sparrows, swallow; domestic geese on the cave pool; bats only if cheap.

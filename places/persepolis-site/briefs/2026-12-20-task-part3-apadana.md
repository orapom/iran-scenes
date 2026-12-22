<!-- Brief from the work folder (persepolis-site/TASK-part3-apadana.md), file date 2026-12-20; as it was, machine paths shortened to work/ -->

# Persepolis part 3: the Apadana (owner's order, 20 Dec 2026)

Repo <repo>. Read brief-common.md, TASK.md (the whole-site rules: true size and place, every
side modelled and textured, LOD, `?fly=1` and the explore mode), its MORE REFERENCES section, src/scenes/persepolis-
site/PLAN.md and the part 1 and part 2 logs (PROGRESS.log, PROGRESS-gate.log) for how the frame, stone shaders, DEM,
masonry and the gate were done. Reuse their helpers (frame.js, stone.js, gate-stone.js, gate-column.js, gate-sculpt.js)
by import; do not change their exports. Your files: src/scenes/persepolis-site/apadana.js and apadana-*.js, plus ONE
import line and ONE scene.add line in src/scenes/persepolis-site.js next to the gate's (nothing else there). The
explore mode reads solids from the scene graph: flag your solids the same way the gate does.
Log: PROGRESS-apadana.log, real `date +%H:%M` on every line AS YOU GO, last line DONE. Port 8298,
OUT=dist-apadana BUILD_EXTRA=persepolis-site. Shots: shots/apa-*.jpg. Do NOT commit; stop your server.

## Step 0: facts first (append a "Part 3" section to PLAN.md, each number with its source and grade A/B/C)
The platform's outline and height (≈ 2.6 m above the terrace, ≈ 112 m square incl. porticoes), its place on the
terrace frame (satellite + the report's site plan), the hall (≈ 60.5 m square inside, 6 × 6 columns), the north,
east and west porticoes (2 × 6 columns each), the corner towers, the column spacing, the columns' heights (≈ 19-20 m)
and their parts (bell base, fluted shaft, the double-bull / lion / griffin capitals as found), the thirteen... count
how many stand today and which (from photos and plans: give each by its grid position), the north and east stairways
(double ramps, parapets, the relief bands: tribute bearers, guards, the lion-bull combat, the central panel with its
replaced or missing parts), the pavement level, the drains, the modern roof over the east stairway.

## Build, in this order, each viewable before the next (shots after each)
1. The platform: its retaining walls in the same masonry as the terrace, its levels, the ruined edges as today.
2. The east stairway with its reliefs and the modern shelter roof over it; then the north stairway.
   Reliefs: real carved relief (displaced geometry or sculpted meshes), the processions in rows of figures at their
   true height and spacing, worn as in the photos; no photo textures.
3. The column field: every base in place (bell bases, square plinths where they are), the standing columns complete
   to what survives today (some with capitals or impost blocks), the fallen ones as drums and fragments where photos
   show them, the stumps.
4. Ground, gravel, paths, boardwalks, rails, signs, lamps, floodlights (night as in night photos).
5. LOD: the far view (from the plaza and from the gate) cheap; full detail near.

## Check
Compare with photos from at least: the gate looking south, the east stairway head-on, the reliefs close, the column
field from the south-west, the overview from the mountain (the tomb of Artaxerxes II view), and at night. Save
apa-cmp-*.jpg beside the photos. Desktop and phone, day and night, the default view and explore mode (walk up the
east stairway). Cost: measure when `uptime` load is under 6; the whole site's default view stays near 6 ms. Log the
three biggest remaining differences. Last line DONE.

## The parts contract (added 20 Dec 2026, after the brief above)
The site is now built from a registry: read "Parts" in src/scenes/README.md, src/parts.js and
src/scenes/persepolis-site/parts.js. Build the Apadana as parts in that registry (e.g. apadana-platform,
apadana-east-stair, apadana-north-stair, apadana-columns, apadana-ground), each a module with its own meta (fa and en
names, place as measured, needs, sources, cost as measured alone) and a build(env). Add them to parts.js (append
entries; do not change the existing ones) so they are built in the whole scene and viewable with ?part=<id>. Do not
edit src/scenes/persepolis-site.js, src/parts.js or the gate files (another worker is on them). Show progress with
?part=apadana-... shots after each step, then the whole scene.
Account: the owner said yes in chat on 20 Dec 2026 to running this Persepolis work on the main account while
the second account is full; proceed without asking.

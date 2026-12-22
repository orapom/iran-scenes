# Progress, 22 Dec 2026 (Tehran time)
- 13:41 flower, soil, rows; 13:44 land and hills from dem.js, plan, pickers, bucket, scene file, sitemap hook; first build
- 13:46 orchestrator, after frame 2 (much better): still to fix, worst first: (1) petals make straight cones: refs 14 and 04 show round cups, broad tepals that bulge low and open wide, some stars, some leaning over, clumps denser; (2) soil too dark and olive: warmer, paler tan (ref 04) or red-brown (14), crumblier, fewer big cracks; (3) flat violet band beyond 42 m: broken rows, softer edge; (4) stigmas thinner, drooping between the petals. Then night and phone. README is already updated by the orchestrator: only CHANGELOG is left for you.
- 13:47 first day and night shots; petals bluer, stalks shorter, stigmas longer, night colours muted, pickers only by day
- 13:47 orchestrator, night frame: flowers glow electric blue: by moonlight they are nearly grey-violet (cut saturation by more than half, a little paler rims); the far violet band must darken like the rest; pickers stand in the dark: hide them at night (nobody picks by night), leave the land a touch lighter.
- 13:49 rough clods, middle ring cut to 5.5 m; day shot clean; sitemap check: no problems
- 13:50 explore mode entered and `goto` used with the full map open: no console errors

## Done
Steps 1-6 of the brief, in a working build without console errors. Day seen on desktop and phone, night on desktop.
Shots in `.shots/` (day, night, day--mobile, explore). The loader line is in `src/view.js`. night.jpg and day--mobile.jpg were
taken before the last change (clods, middle ring, one picker moved nearer).

## Not checked
- Frame time: load average was 75-183, so 14-37 ms on desktop says little; 3.9 M triangles is heavy for 6 ms.
- Night on the phone; explore mode at night, flying, and by touch; other hours than ?theme=day / night.
- `/parts/` for these files. No Codex review was run.

## Missing, and where to go on
1. `rows.js`: measure, then thin the far ring (`FAR`, `thin`); exploring drew 64,005 far flowers. A refill while walking or
   turning may stutter: time `fill()`, and refill the far ring less often.
2. `rows.js` / `hills.js`: the edge at 42 m where drawn flowers give way to painted violet still shows a little.
3. `pickers.js`: the library has no squat (the photos show squatting or kneeling); ask for the pose. Clothes are plain:
   no checked shirts, no patterned scarves. No white sacks.
4. `flower.js`: more difference between flowers, wider open ones, fuller clumps as in refs 04 and 09; dew.
5. `soil.js`: redder crumbly soil and larger clods in places (refs 14, 16, 19); the clay tile is 1.15 m and repeats.
6. `sitemap.js`: neighbouring plots, tracks, orchard, pond and railway are not built. `plan.js` straightens the field's
   outline, so its edges differ from the map's by some metres.
7. `built: true` in `src/places.js` is not set: that is for whoever publishes.

## Open fault: look at this FIRST, before publishing
`.shots/explore.jpg` (after `goto([-12, null, -30], 0.6, -0.25)`): bare smooth ground, no cracked soil, and only the simplest
flowers close to the eye, so the soil and the near flowers were not where the visitor was. Two possible reasons, neither confirmed:
(a) only the test: `goto` is a short flight, headless frames advance only when stepped, and the shot came after 5 frames;
(b) a real fault: `src/explore.js:37` calls the scene's `update` before it moves the camera, so soil and rows lag a frame.
A second test with 150 frames did not load at all (scene not ready in 40 s, two 404s, not looked into; the build was unchanged
since 13:49, when it loaded cleanly). Try it by hand: walk, stop, look down.
- 13:53 stopped; server and browser closed

## Orchestrator, 14:10: after the extra time
- Explore fault found and fixed: a scene's `update()` gets the camera at the set view, and explore mode moves it afterwards; the soil,
  flowers, shadows and pickers now follow the eye in `scene.onBeforeRender`. The coarse land is not drawn under the fine soil.
- Triangles 3.9 M to 2.3 M (a fourth, 12-triangle flower beyond 11 m).
- The Codex review is in `reviews/2026-12-22-codex.md`: its findings 1 to 6 lead the next pass (softer varied petals with pale
  tubes, granular soil, denser irregular clumps, squatting pickers, earth banks and tracks further off).
- Then: frame time on a quiet machine; soil without visible repeat; softer edge at 42 m; squatting pose from the shared library and local clothes; white sacks; fuller clumps
  and wider open flowers (refs 04, 09); neighbouring plots, tracks and pond.

DONE

- 15:39 orchestrator, pass 2 frames: petals, soil and night much better, keep them. Before stopping: (1) clods read as grey stones: same colour as the
  soil, crumblier, fewer big ones near the eye; (2) GPU is above the live version (8.2-10.3 against 7.3-8.8 in your runs): bring it to the same.

## Pass 2, 15:30 to 15:46
Done: items 1 to 5 of `2026-12-22-pass-2.md` (flower, soil, planting, night, middle distance). Clods now take the soil's colour, fewer big ones.
Seen: day and night on desktop and phone, walking and flying, no console errors. The last trims (fewer crumbs, nearer switch to
simple flowers, smaller clods) were seen by day on desktop at most.
Not done: item 6. `makePeople` takes only the name of a pose, not a pose from the scene; waiting for the shared squat.
Next:
1. GPU: 7.0-7.4 ms least against 6.7-6.8 for the version before in the same run (medians equal); aim for 6 on a quiet machine.
2. Refilling the flowers while walking took 5-45 ms a time under heavy load (once 238); not compared with the version before. Refill the far ring less often.
3. Close to the eye the soil still shows some ripples at low angles; the clods could be crumblier.
4. Pickers squatting, patterned clothes, white sacks; neighbouring plots, pond, the other tracks; the track from the map's lines.
5. A new outside review of this version.

## Orchestrator, 15:51: pass 2 is live (70d8d8c); stopped until the owner says go on
Checked on the live site: day, night, walking; no console errors. Next pass, from `reviews/2026-12-22-codex-2.md`:
1. Pickers: `squatPick` and `kneelPick`, checked shirts and patterned scarves are promised for the people library; then one picker nearer, turned
   three-quarters to the camera, visible on the phone too.
2. Planting: dense runs, picked-over stretches with leaves only, gaps (refs 01, 09); more leaf tufts, uneven (ref 13).
3. Soil: no ripples or sheen, half-buried clods (refs 14, 19), first on the phone. The big clods on the earth bank are pale flat chips when walking.
4. Petals: broader, rounder, more translucent. Night: a little more separation on the phone.
5. Frame time on a quiet machine, aim 6 ms; lighter refilling while walking.
The shared explore camera fix is live too; `scene.onBeforeRender` still works with it and can go in a later pass.

DONE

## Pass 3, part A, 16:07 to 16:25
Done: items 1 to 3 of `2026-12-22-pass-3.md` (half-picked planting, soil, work back in `update()`). Not committed, not published.
Seen: set view, walking at (-20,-90), (3,-3) and (5.2,-12), flying, back to the set view, day and night; phone. No console errors.
Numbers: GPU equal to the live version (6.8-7.0 against 6.7-7.0 ms least). Refilling the plants: about the same as live (10-15 ms least, 18-23 median, busy machine),
measured before the last trims; still a hitch while walking, for part B item 7.
Known: the far flowers and far leaves cost about 1 ms GPU each, the first place to save (leaves were trimmed after that measurement). Pickers still sit or bend: the people library in this tree has no squat.
Which plots are picked is imagined (`PICKED`, `DONE` in `plan.js`).

DONE-A

## Pass 3, part B, 16:28 to 16:51
Done: items 4, 5 and the lighter refilling of 7; soil lifted, clods varied. Not committed, not published.
Partly: item 6: land colour and banks at the mapped places; no area set `built`, since on foot the far track and plots are bare soil without ruts or stubble.
The far track (`NE` in `plan.js`) is moved up to 6 m from the map's line, where the two traced outlines cross.
Not reached: 6 ms GPU (equal to live). Biggest costs: far flowers, then near soil and land.
Seen after the last change: set view by day measured; walking, flying and night run without errors. The last change itself (rounder middle-distance petals, greyer petals at night) was not looked at closely.
Next: ruts and stubble on foot, the jacket, a Codex review.

DONE-B

## Orchestrator, 16:55: part B checked and published; stopped until the owner says go on
Checked on desktop: day, night, walking; phone by day; no console errors. GPU least 7.4 and 8.4 ms against 8.0 and 7.1 for the version before
(machine busy: equal within the noise; 6 ms not reached).
The jacket on the ground reads as a black patch from the opening view: lighter cloth or nearer.
Live site checked at 16:58, day and night: no console errors.
Review of this version: `reviews/2026-12-22-codex-3.md` (realism 5, accuracy 6). Next pass, in this order:
1. Pickers in real picking poses (`squatPick`, `kneelPick` when the people library has them); one group nearer, visible on the phone.
2. Soil: fewer round stones; crumbly half-buried earth, crust with cracks in places (refs 04, 14, 19).
3. Clumps of 5 to 15 flowers from one base, interlocking, no repeated fans (refs 04, 09); petals less alike, paler edges against the light.
4. Contact shadows under flowers, people and buckets; a softer step from the field to the picked strip and the far plots.
5. Night: rows readable in the middle distance. Then ruts and stubble on foot, and 6 ms GPU.

## Pass 4, 17:01 to 17:12
Done: the three items of `2026-12-22-pass-4.md`: soil and clods, contact shade (`contact.js`, read by `soil.js`), the jacket. Not committed, not published.
Seen in the final build: set view by day and night, phone by day, walking by the sack and at (-20,-90). No console errors.
Numbers: GPU 7.42 and 7.45 ms least against 7.43 for the live version, one live run lost to the load (machine load 350-430). An earlier build of this pass gave 7.38 and
9.18 against 7.44 and 7.39. Laying out the plants was not timed again; the shade adds to the far refills.
Not done: phone at night and flying not looked at; the tree is behind origin/main (shared code), not pulled.
Go on with: the ground is still rather smooth between the crumbs at low angles (refs 14, 19); a paler sack weave; then findings 1, 3, 4, 6, 7, 8 of
`reviews/2026-12-22-codex-3.md`, the poses first if the people library now has a squat.

DONE

## Orchestrator, 17:14: pass 4 checked and published; stopped until the owner says go on
Day, night, walking, phone by day: no console errors; GPU least 7.3-7.4 ms, the version before 7.4. Codex has not seen this version.

## Pass 5, part A, 18:59 to 19:45
Done: items 1 to 4 of `2026-12-22-pass-5.md`. Not committed, not published. New files: `pick-poses.js`, `headscarf.js`, `tunic-tail.js`; changed: `pickers.js`, `plan.js`,
`rows.js`, `flower.js`, `sack.js`, `bucket.js`, `contact.js`.
Seen: every pose alone from five or six sides, near level, and squat and bend also at the far levels; in the scene each near picker, the sack and the jacket on foot by day; set view by day and
night, phone by day and night; flying. No console errors. Not looked at: walking by night; on foot since the last change (the squatters' feet moved some centimetres ahead). GPU was measured just before it.
Numbers: GPU 7.23 ms least and 8.05 median against 7.35 and 8.26 live (400 frames each, two pages open, bursts of 8 in turn: far steadier than single runs on this machine, load
330). `check.sh` in the same hour, load 350: 9.5 and 7.86 new, 10.75 and 7.96 live. Laying out the plants while walking: median 5.7-7.7 ms against 5.3 live, a little slower.
How it is tied together: `pickers.js` puts each person so that the picking hand is at a clump, and tells `plan.js` (`LAID`, `WORK`, `HANDS`) where nothing may
stand, which clumps must be there and where nothing is picked yet. Move a picker by `P` alone, and `DONE` in `plan.js` with them.

What the people library lacks (nothing there was changed; the scene adds four poses and three outfits to `POSES` and `OUTFITS` at run time under `saffron...` names):
1. `scarf` falls straight down from the head: on a body bent forward it opens at the nape and hangs over the face. It should be cut on the head's, neck's and chest's own frames, as `headscarf.js` does.
2. `skirt` for a seated figure is two sleeves for the thighs: it leaves a slit behind (here covered by `tunic-tail.js`), and one that ends just past a sharply bent knee tears there.
3. A knee closed further than these squats bunches its rings into a jagged edge (seen, then avoided by setting the feet a little ahead). The tube needs a wider bend there.
4. No checks, stripes or prints on clothes (refs 01, 09), and no pinching hand.
5. `writeShadow` knows a seated person by the pose's name (`sit`, `sujud`); it should ask the pose's `seated`.
Go on with: part B when told; a Codex review of this version.

DONE-A

## Pass 5, part B1-B5, 19:54 to 20:36
Done: B1 to B5. Not committed, not published. New: `tilth.js` (clods), `clothes.js` (cloth of the near pickers). Changed: `soil.js`, `rows.js`, `leaves.js`, `flower.js`, `litter.js`, `sack.js`,
`pickers.js`, `pick-poses.js`, `tunic-tail.js`, and `src/scenes/saffron-fields.js` (the clods, and the order of drawing).
Seen: set view and phone by day; set view by night; walking by day and night, flying, back to the set view; each near picker, the sack, the clods and the clothes from close.
No console errors. The last change (petals a little lighter by night) was seen only in the small night picture of `check.sh`; the phone by night was not looked at.
Numbers: GPU least 7.25 and 7.31 ms against 7.33 and 7.50 live, median 11.15 and 12.15 against 10.82 and 11.89 (400 frames each, bursts in turn, load 60-100): equal by the least value, 0.3 higher at the
median. `check.sh`, load 50-65: 8.84 and 10.69 new, 8.71 and 10.07 live. Laying out the plants: median 4.5-5.8 ms against 6.6-11.5 live; the full refill every 2.4 m still takes 23-50 ms.
How: the clods are patches one furrow wide, laid out by matrix only, so they cost the processor little. Soil, clods and land are drawn after the flowers (`renderOrder` in
`saffron-fields.js`); keep that order, it pays for the clods. They cast no shadow: the shadow map is too coarse and speckles them.
Weak spots: smooth patches of ground remain in places within a metre of the eye; the clods are still a little like stones in full sun; a flower print stretches over a bent knee;
bare hands stay open. The field is murkier by night than it should be, and the leaf strip a dark band: B7.
For the people library, besides the list under part A:
1. `foldH` runs round the upright axis of someone standing; on a bent back its folds meet in a star. It should run round each limb and the trunk, as `clothes.js` does it by giving every
   cloth vertex its place round and along its limb (in `aFeat`, unused outside the head).
2. Patterns (checks, stripes, prints, quilting) and earth on cloth could move there from `clothes.js`; it changes the library's shader text, so a change of `diffuseColor.rgb = alb * ...` there turns the patterns off.
3. `makePeople` should take `folds` and a material per person; now the scene swaps the material on the near mesh after it appears.
4. Shoes have a hard shine in low sun (roughness 0.42).
Go on with: B6 to B8 when told.

DONE-B5

## Pass 5, part B6-B8 with C1-C4, 20:36 to 21:00
Done: C1 to C4, B6, B7, B8. Not committed, not published. New: `scrub.js`. Changed: `soil.js`, `tilth.js`, `clothes.js`, `flower.js`, `leaves.js`, `rows.js`, `heap.js`, `bucket.js`, `litter.js`, `plan.js`, `banks.js`,
`around.js`, `hills.js`, `pickers.js`, `sitemap.js`, `src/scenes/saffron-fields.js`.
Of the older item 6, done: tracks with ruts, stubble, the stubble field walkable. Not done: the pond (200 m and more outside the walk), the green plot (thin on foot), trees in the orchard.
Seen: set view and phone by day and night; walking on the track, in the stubble, by the banks and the pickers, by day, and on the track and in the stubble by night; flying; back to the set view.
No console errors. After the last trim (leaves, two coarser grids) only the set view by day was looked at.
Numbers: GPU least 6.02, 5.99, 5.95 ms against 7.14, 7.18, 7.21 live; at the 10th percentile 6.1-6.3 against 7.4-7.8 (400 frames each, bursts in turn, load 43). `check.sh`, before the last trim, single runs, load 35-50: 9.11 and
9.31 new, 9.15 and 7.48 live: too noisy to judge by. The sky and engine alone take 1.4-1.5 ms of the frame. Laying out the plants: median 4.1-4.4 ms against 4.3-5.3 live; a full refill still 20-46 ms.
What made the speed: `MeshLambertMaterial` for soil, clods, land, scrub, far flowers and far leaves (about 1 ms); the rest from triangles.
What was wrong in C2: the library's cloth sheen, and fine folds where a surface turns away or its coordinates jump at an elbow. `clothes.js` now has no sheen and fades the folds there.
For shared code: 1. `foldH` in the people library needs the same two guards. 2. A scene of matt ground gains about 1 ms from the plain matt model: worth telling the other field and desert scenes.
Go on with: an outside review; then trees in the orchard, the green plot, the pond.

DONE

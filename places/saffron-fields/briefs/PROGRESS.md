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

# Halls refinement (halls2): progress log
- 08:44 started; read the briefs, review, guide, notes and all of halls/
- 08:45 baseline shot (9 inside views); Bing image pages answer scripts with unrelated decoys, so photos come from Commons and Openverse
- 08:54 32 more interior photos (halls-51..82, Flickr search), 11 of them of the third expansion; rows added to SOURCES.md
- 08:57 studied the photos: three different modules (King Fahd: scalloped square capital, zigzag brackets, 2x2 coffers with shell rosettes; older halls: black plinths, green marble piers, lit trays; third expansion: slender columns on black bases, gilt lamp blocks, flat lintels, star ceilings). Plan: a plan map per floor (lamp light, columns) that lights and mirrors everything in the shader, carved relief textures from drawn heights, near geometry
- 11:03 (resumed after a break) written so far: relief.js, carving.js, arcade.js, arcade-north.js, coffer.js; next: the plan map, the shaders, interior.js, lamps, fixtures
- 11:07 first builds of the new inside look right (columns, capitals, coffers, reflections, third expansion's own order); now fixing black faces, noise, carpets, brass, lamp bloom
- 11:20 view culling and far lamps: about the old triangle count again (530-700k of the halls in a view); light with soft limit, lamp streaks drawn between cuts; comparing with the photos
- 11:21 comparison with halls-61, -23, -64, -03 beside our views: vaults, carving shade and streaks now hold; checking phone, night, set view, walking, first-opening time
- 11:29 walked with the keys held (naves, across the arcades, King Fahd axis, stopped by columns), console clean, phone and night fine, notes/halls2.md written; last measuring
- 11:48 measured old build against new, taking turns in one browser at 2560x1600, machine loaded by other work (load 12-50, so noisy); least frame of 75 in the calmest runs: King Fahd hall 7.0 old / 6.8 new, its axis 6.9 / 7.6, third expansion 15.6 / 17.9 (that view's numbers were high for both). Triangles of the halls in a view 550-700k, as before; the set view draws the same 52k and 84 meshes of the halls as before. The old build itself read 7.0 here against the 5.0 of the brief, so "at most 6 ms" is NOT proven: measure again on a quiet machine

## Known gaps
- Going straight inside (site map, or explore opened indoors) shows the bare shell with floor and roof until the shaders are ready, seen for over 1 s here; from the mataf they are made beforehand, in the background. It used to freeze instead
- The third expansion's column spacing (5.1 m) and its double-height courts are not measured; its great domes and the blocks round its skylights are as before
- The ring's ceiling (mataf expansion) is drawn, without hanging depth; the black and white arches on the King Fahd well's first floor (halls-19) are not made
- People, carpets and furniture are not mirrored in the floor; people sit much thinner than in the photos
- Quran bands left plain (no verified text)
- halls/ uses more shader work on the floor and shafts; on a weak phone GPU this was not tested (only phone size on this machine)

## For the scene's session
- README.md (halls row, known gaps, frame time) and CHANGELOG.md are not mine: please add this pass from notes/halls2.md
- expansion/ named in the task does not exist; the third expansion is in halls/
- NEEDS: gates' dark granite shows inside through the King Fahd and north gates at the end of the aisles, where photos show pale marble (gates/)

## Summary
New: halls/plan-map.js, indoor-glsl.js, relief.js, carving.js, arcade-north.js, coffer.js, fixtures.js. Rewritten: indoor.js, arcade.js, lamps.js. Changed: interior.js, field.js (arcades and lintels in the third expansion), furniture.js, ornament.js, index.js. 32 photos added to SOURCES.md; notes/halls2.md.
Codex point 6 answered: polished shafts and floors mirror the real lamps and columns, real relief in capitals, arches and ceilings, pools of lamplight with falloff, three halls with their own stone; clocks, fans, wall lanterns, Quran cases, plain signs.
DONE

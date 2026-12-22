08:43 read briefs, review, notes; reading the crowd code
08:46 before shots in .work/crowd2/before. Plan: person places computed once per person on the GPU instead of per vertex; Hijr sparse; in the library a planted gait, true feet, a 'mid' level, head turns, folds, head cloths; rail people leaning; cheaper far cuts
NOTE from the session (09:00): the once-per-person place map on the GPU was built and measured this morning: 6.7 against 6.8 ms at 320x200, no gain, dropped (README 'Frame time'). Fewer triangles and calls are what helps. Daylight is new too (281a09a): judge the figures in the new sun.
08:54 library: gait.js (planted feet, IK legs), true foot lengths, sandals, sloping shoulders, 'mid' level, folds, turban and kameez written; now the crowd's material
08:58 Hijr sparse; places on the GPU; near people in three levels seen in the scene; tuning
11:01 resumed: near and middle figures good by day and night; now the far cuts and the rail people
11:24 1 near figures: planted steps that follow the pace (0.33 m a step at 0.42 m/s, 0.52 m at 0.92), true feet in sandals or bare, sloping shoulders, folds, overlapping ihram cloths, caps and head cloths, gestures and turning heads; a middle level (to 7.5 m) so nobody within 7.5 m is angular
11:24 2 Hijr: about twenty people at prayer or sitting, marble bare between; walkers outside its wall
11:24 3 rail people: lean on the rail with forearms on it, others behind; 382 people (was 258), never the crudest cut
11:24 4 cost. Set view, all crowd parts: 763k -> 738k triangles (main crowd with shade 745k -> 690k; the rail people grew 13k -> 43k), 75 -> 66 calls. Time (crowd shown minus hidden, best frames, three interleaved runs against the 06:09 build that has the previous crowd, load ~120): 4.5-5.4 ms -> 1.6-2.0 ms in the set view; walking 1.5-1.8 -> 0.7-1.2 ms. Relative only: measure again on a quiet machine. Close in the crowd the near set is now 0.5-1.2 M triangles
11:24 checked: set view day/night and phone day/night at 2x, walking at six places day or night, Hijr day/night, rails by day; page errors none; nobody nearer the eye than 0.92 m; 1612 library geometries (every outfit, body, pose, level) sound; library bench before/after (outfits, poses, city, shrine by night)
NOT checked: 1280x800 and 2560x1600 at pixel ratio 1; real phones; the other scenes that use the people library (only its bench)
Library files changed (own commit, after a look at the scenes that use people): src/lib/people/{gait.js new, extremities.js new, figure.js, material.js, mesh.js, body.js, crowd.js, outfits.js, README.md}. src/lib/people.js, palettes.js, pose.js not changed by me
NEEDS: halls/people.js (not mine): a walker of the ring's first floor walks outside the glass rail, on the ledge (seen from mahcam=-74,16.5,18,-84,14,22)
NEEDS: while I worked, one build failed at runtime in halls/arcade.js ("reading 'rise'") when the eye came near the halls; later builds did not
NEEDS: README.md / NOTES.md / CHANGELOG.md of the place: the Hijr, the walk, levels and cost of the pilgrims (notes/crowd2.md has them); notes/crowd.md is partly out of date
Left: faces and hair at arm's length look modelled, not photographed; no bags, shawls on the head, wheelchairs or children; people who step aside or turn round slip a little
Files: pilgrims.js, tawaf-near.js, rail-people.js, crowd/{standing.js new, material, tiers, figures, places, wardrobe, poses}.js, notes/crowd2.md. Before/after: .work/crowd2/before, .work/crowd2/f, d, e
DONE

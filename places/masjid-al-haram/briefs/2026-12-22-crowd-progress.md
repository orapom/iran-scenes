05:35 read briefs, review, scene, pilgrims.js, tawaf-near.js
05:42 before shots in .work/crowd/before (set view 8-10 ms, walking 20 ms on the loaded machine); plan: one crowd of ids in a data texture, moved by one path function in the shader; library people within 22 m, own low figures (3 levels) from the library's skeletons beyond; near and far are the same persons, so no hand-over
05:49 far crowd, near crowd, press, Hijr, court built and seen by day; set view crowd 0.80 M, walking 1.53 M; tuning
06:09 checked: set view day/night, phone day/night, walking at six spots by day, Hijr, Stone corner by night, west plaza, part viewer; no page errors
06:09 triangles, crowd only: set view 1.20 M -> 0.75 M, walking among them (30,1.7,20) 3.66 M -> 1.26 M; phone 0.53 M; busiest view tried 1.48 M (Hijr from 13 m up)
06:09 time, whole frame, interleaved shown/hidden, lower quartile-ish, machine load ~85 (rough): the crowd's share in the set view ~3.6 -> ~0.2 ms, walking ~1.9 -> ~1.1 ms. Whole frames were 10-17 ms before and after on this loaded machine: measure again when it is quiet. Draw calls for the crowd rose 12 -> 82 (set), 27 -> ~115 (walking)
06:09 walking check, 2.5 s at each of six spots: nobody nearer the eye than 0.63 m; of ~400 people near, 3-7 pairs stood closer than 0.3 m at worst
NEEDS: src/lib/people/pose.js: poses 'haramReach' and 'haramDua' (now added at run time by crowd/poses.js); the library's coarse cap ('far', 'tiny') sinks into the head (worked round in crowd/material.js)
NEEDS: README.md / NOTES.md / CHANGELOG.md of the place: the far/near pilgrims rows, "20,000 in lanes", "520 people" and the crowd's known gap are out of date (not my files)
Left: head cloths, bags, umbrellas, wheelchairs, children; the library's faces and hair at arm's length still look modelled, not photographed
Files: pilgrims.js, tawaf-near.js, crowd/{paths,places,wardrobe,poses,figures,material,tiers}.js, notes/crowd.md. Before/after pictures: .work/crowd/before, .work/crowd/a
DONE

# Build log: PROGRESS-before-refine.log (last written 2026-12-15)

Copied as it was from the work folder; each line starts with the clock time the worker logged.

```text
17:22 start: read briefs, engine, damavand; gathering refs
17:30 refs: 27 photos from the Commons category (day, night, dusk, aerial, deck, materials); classic view = r07/r03 (from the water at the upstream face, bridge receding left, round tower near)
17:45 first build: bridge (33 vaults extruded through 13.75 m, footings, gabled buttresses, string course, 2 niches per bay in frames, back doors, side passage, coping, 2 round stone towers), triplanar brick/stone shader with AO + night floodlight glow, Reflector water, banks, plane trees, city, lamps, people. day 6.05 ms (shot.mjs)
17:55 pass 2: camera back 14 m, paler buff brick + stone, finer ripples, lower city, light from the west (left) so the face is lit; 6.9 ms day / 7.9 night
18:05 pass 3: phone framing (pan 13 deg) ok; reflection target 0.4x MSAA2; stars skipped in the mirror pass: median frame (20 frames, 2560x1600, preview machine) day 5.3 ms, night 6.3 ms; build 390 ms
18:15 pass 4: barred windows in wide piers, brick weathering (grey patches, newer brick patches, rain streaks), murkier olive river, warmer tower at night. Console clean (favicon 404 only).
Report: built src/scenes/si-o-se-pol.js + si-o-se-pol/{tex,bridge,water,trees,city,people}.js. Frame: day 5.3 ms, night 6.3 ms (median, preview machine); start-up ~0.8-1.3 s page, 0.39 s scene build. Matched: r07 (classic view, olive water, tower, niches with people), r03 (raking sun, reflection), r10/r11/r12 (night: orange vaults and niches, dark brick). Still differs: no lower passage openings through the piers or downstream weir cascade, vault interiors uniformly dark by day (no light seen through to the far side), far bank a single flat promenade line, mountains barely visible, upper niches all identical, no end pavilion detail (off-frame).
DONE
```

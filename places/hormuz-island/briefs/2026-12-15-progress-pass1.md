# Build log: PROGRESS-pass1.log (last written 2026-12-15)

Copied as it was from the work folder; each line starts with the clock time the worker logged.

```text
17:46 start: read brief
17:54 refs: ~60 Commons photos studied (red beach under pale cliffs r45, cliff view r16/r54/r59, rainbow hills r20/r29/r33, salt r37); plan: view along the red beach, sea left, cliffs right, headland in haze
19:22 resume: modules coast/land/sea/textures/noise exist, main scene file still placeholder; prior worker died on network error
19:25 refs2: 102 non-Commons photos via web search pages (image-search endpoints blocked): blog 7, news 5, travel 60, travel-fa 30, plus ~60 Commons. Look: saturated red sand strand, black iron-sand bands at the waterline, pink-red surf, dark red/maroon cliffs with grey-white salt patches, teal sea
19:33 main scene written (hormuz-island.js: camera on the red beach looking north, sea left, cliffs right, sun ndc [-0.62,0.72] over the sea; rocks.js new: fallen boulders); fixed coast.js bugs (unclamped cliff cubic sent land to -19 km; beach was a flat 1.6 m terrace)
19:33 pass 2: red-maroon cliff palette with grey/buff/salt patches, sloping gullied faces, saturated red sand, wider red surf, turquoise shelf, fewer red boulders; phone pans 13 deg left
19:33 night: camera far 1200 -> 25000 so the mainland lamp string (11-17 km) and 5 boats show; dim night foam; seabed pushed below the water plane (z-fight streaks)
19:33 perf: land grid 540 az, PCF shadows: day 8.0 ms, night 8.9 ms, phone ~3.8 ms (damavand 8.2 ms on this machine); start-up 0.9-1.3 s; console: only the favicon 404
19:33 matched refs: travel-page beach shots (sea left, red strand, cliffs right, headland in haze), red surf close-ups, Commons r45/r54. Still differs: cliff faces too smooth/draped (real ones are rougher, more broken rock and sharper gullies); no black iron-sand bands visible from this distance; wet sand reads browner than the photos; boulders are simple lumps
DONE
```

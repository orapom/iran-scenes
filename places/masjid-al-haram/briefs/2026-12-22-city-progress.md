05:35 start: read briefs, review, code, notes
05:41 baseline: set view 5.8 ms day (2.03 M tris, 255 calls, 1280x800 dpr1); 30 refs saved, OSM wide (2,135 buildings, the clock tower's 150 mapped parts), SRTM tile fetched
05:44 data: city/make-data.mjs → dem.js (SRTM), roads.js, blocks.js (1,603 mapped houses, the rest lots along mapped streets), complex-plan.js (162 mapped parts of the clock-tower complex)
05:53 first full build of the new city (land, houses, clock tower, near hotels) stands in a scratch tree; day shots looked at
05:57 haze, rock and night light corrected after looking; plaza view of the base now holds beside city-06/07
06:02 culling blocks: city 313k triangles, 26 calls in the set view
06:04 the server on 8313 had been stopped (not by this worker); started again
06:18 checked, in a scratch tree with the NEEDS below applied: set view day and night at 1280x800 and 2560x1600, phone day and night, flying views at 120-150 m to the south, west, north-west, north and north-east, the clock's hands following the time bar; no page errors
06:18 NEEDS 1 (must go in together with this work): gates/index.js must stop drawing edge-buildings.js, which stands in the same place as near-hotels.js and clock-tower.js; until then both are drawn and flicker. Exact lines: notes/city.md "Integration", 1-3
06:18 NEEDS 2: masjid-al-haram.js applyColors, one line so the clock follows the time bar: notes/city.md "Integration", 4. Without it the clock keeps the time the page opened with
06:18 NEEDS 3: README (parts table, "the city is boxy" in Known gaps), NOTES.md City row and CHANGELOG are the session's to update; sitemap.js not touched
06:18 cost: 314k triangles and 26 draw calls in the set view (limits 350k, 40); 335k and 29 looking south. One texture array 512x512x18 (a little over one 2048x2048), a 2048 street map (1024 on phones), one 256 rock sheet. Data modules 357 KB of source
06:18 frame time, NOT settled: the machine's load was 74-131. Before any change the set view took 5.8 ms (1280x800, DPR 1, load about 20). At 2560x1600 under load, the scene with the city hidden 12.5 ms, shown 15.4 by day; at night 9.8 and 16.0. Old city against new, same other parts: 40.7 and 43.1 ms (lower quarter). So about 2.5-6 ms more under load; measure again on a quiet machine
06:18 start-up: the city takes about 370 ms to build under load (textures about 165 ms, houses about 95)
06:18 left: no cast shadows on the city beyond the scene's shadow box; the ground close to the streets is soft (visitors cannot walk there); about 7,700 of the houses are invented; band and panels of the clock plain; the west group's fronts are a choice, not each checked
DONE: city.js now assembles city/: land.js (SRTM hills, mapped streets), houses.js (1,600 mapped and about 7,700 invented houses, the west towers, the joined pair), clock-tower.js (the complex from its 162 mapped parts, dials, hands), near-hotels.js, towers.js; with kit.js, material.js, textures.js, make-data.mjs and its four data modules. Notes: notes/city.md; 30 reference photos and 2 data sources in SOURCES.md. Not committed.

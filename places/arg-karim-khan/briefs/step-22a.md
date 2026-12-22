# Step 22a: the town around, plain blocks
**Changed:** new `town-layout.js`, `parts/town-buildings.js`, `parts/town-streets.js`, `parts/town-trees.js`, `materials/town-facade.js`; in
`arg-karim-khan.js` the three parts are added and the 1400 m bare plane is cut to the 200 x 232 m under the square (same tile phase).
- Buildings: every OpenStreetMap outline in `sitemap-around.js` (over about 110 m2, within about 180 m), window rows, shop openings, roof edges, one material.
  Beyond and between them invented plain filler blocks on a jittered grid to 500 m, fading in the haze. The fillers are NOT mapped buildings.
- Streets: the mapped main lines with kerbs, pavements, dashes. 256 street and park trees.
**Evidence:** `inventory/refs/osm/arg.osm` has no `building:levels`, so all heights are JUDGED (1-4 storeys of 3.5 m, photo 020). Street half widths
(3.5-5.5 m) are judged too. No sign, writing or name on anything.
**Cost:** 3 draw calls, 63,566 triangles (counted: buildings 12,540, streets 7,506, trees 43,520), no shadow casting or receiving.
**GPU:** aerial day 6.10 ms min, 6.53 median (one run, machine load 177); the brief gives 6.6 min before. Still just over the 6 ms budget. I did not
re-measure the "before" on the same load, so the saving is not proven. STREET NOT MEASURED: the time limit came first; nor night, gate, footing, garden.
**Pixels (before = step 21's "after" shots, scene files unchanged since; over 2 % difference):** gate day 0; street day 0.08 %; street night 0.05 %.
Aerial not diffed; footing and garden have no before shot here.
**Colour (mean sRGB of fixed crops):** photo 020 brown block 106,85,74 and 120,96,80; ours seen from the same side 164,145,118, shaded bank facade
103,97,87, aerial 130,114,94. Paler and less brown than the photo, on purpose (the brief: quieter and paler than the citadel). Only ONE photo was sampled,
not two, and the crops were not checked by eye: they may take in some sky or trees.
**Checked:** street, gate, footing, aerial, garden, phone street by day; street and aerial by night. No console errors in the shots.
**Not done / missing:**
- Shots of gate, footing, garden and phone by night.
- The old street stubs in `sculta/square.mjs` stop dead at the square's edge (x -100, z -116) and do not join the mapped roundabout and Hejrat Street cleanly (seen in the aerial).
- The mapped small lanes and the outlines under 110 m2; the Nazar garden and the park are bare ground with trees, no grass.
- 22b not started: photo detail of the nearest buildings, cars, lamps, lit windows (the town is dark at night), `built` flags and the site map.
- `places/arg-karim-khan/CHANGELOG.md` has no entry yet: add it when publishing.

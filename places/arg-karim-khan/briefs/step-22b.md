# Step 22b (cut to what fits): the old streets joined to the town, and the town at night
**Changed:** `sculta/square.mjs` (model rebuilt: `citadel.sculta`, `model.js`), `town-layout.js`, `parts/town-streets.js`, `parts/town-buildings.js`,
`materials/town-facade.js`, new `parts/town-lamps.js`, one line in `arg-karim-khan.js`.
1. **Streets joined.** The square's west street now ends in the roundabout (x -82), its north street at the crossing (z 109); the two dead stubs beyond the
   bend are gone. New asphalt and kerbs carry the bend from the west street's kerb out to the two mapped carriageways. Wedges of bare ground where mapped lines meet are filled.
   The town's asphalt was darker than the square's and showed a seam, so ALL town roads are lighter now (0x62656a -> 0x75787c). This changes 22a's day picture.
2. **Night.** About 13 % of windows and 7 % of shop fronts are lit, varied, in the facade shader (0 by day). Street lamps are glow points every 24 m or so,
   one draw call, hidden by day. No real lights, and no lamp posts are modelled.
3. **Cars: not done** (no time).

**Evidence:** street lines from OpenStreetMap (`sitemap-around.js`). The bend's kerb curve, street widths, lamp places and heights, and the share of lit
windows are JUDGED. No night photo of the town was looked at in this step.
**Pixels against 22a (change over 12/255):** street day 0; street night 0.012 % (a building at the far left); aerial day 5.5 % (road colour and joints);
aerial night 0.8 %. Fixed crops of court, square and front tower in the aerial: see `pixels.txt`.
**Colour (mean sRGB, aerial day):** the square's street 114,117,124; town ring was 95,100,105, and 117,118,122 at a trial value of 0x78797a. The final 0x75787c was judged by eye only.
In the close check views a faint hue difference between the two asphalts can still be seen. No reference photo was sampled for the asphalt.
**GPU, one run each, very busy machine:** street day 5.46 ms min, 5.80 median (load 303). Aerial day 13.67 min, 18.71 median (load 413): OVER the 6 ms budget as
measured; 22a gave 6.10 at load 177. By day this step adds no draw call and few triangles, so load is the likely cause, but that is NOT shown: no 22a build was
measured beside it. Measure the aerial again on a quiet machine. Night was not measured.
**Checked:** aerial and street, day and night, plus three close views of the joints by day (`x-west`, `x-bend`, `x-cross`); no console errors. The street shots predate
the last small change of road colour (0x78797a -> 0x75787c); the aerials and close views have it.
**Not done / missing:** phone, gate, footing and garden views; a walk or flight in explore mode; cars; photo detail of the nearest buildings; `built` flags and site map;
lamp posts; a small kerb notch on the roundabout's north-west side (x-west); centre dashes through the bend. CHANGELOG and README have no entry yet.
`compare.jpg`: left 22a, right 22b; aerial day, aerial night, street night. It has no photo column.
**Aerial night crops explained** (checked on the difference image): the changed pixels on the citadel and square are the passing birds, people who moved between the
two shots, and scattered single pixels along edges and round lamps. No wall, tower or paving area changed.

# Step 24: the nearest town
**Changed:** new `parts/town-near.js` (one mesh, one draw call) from `town-north-row.js`, `town-municipality.js`, `town-justice.js`, `town-roundabout.js`; `parts/facade-kit.js`,
`materials/town-wall.js`; `town-layout.js`, `parts/town-trees.js`, `town-cars.js`, `town-lamps.js`, `town-buildings.js`; `arg-karim-khan.js`; eight photo rows in `SOURCES.md`.
1. **A mistake put right.** OpenStreetMap tags the boulevard past the south side `tunnel=yes, layer=-1` from the roundabout to z 388: it runs under the square. Steps 22a-22c had
   drawn it on the ground, with cars. It is paving now, with two rows of trees; its mouth is a dark opening with a low wall north-west of the roundabout.
2. **North row** (photo 020, its camera solved: x 4, z 78, f 1453 px at 1800 px): brick shops 5.8 m with shutters under a corrugated awning (4-5.5 m), a brown brick block 14.9 m, a pale yellow one.
3. **Municipality** (its photo, OSM outline): pink stone, dark plinth, two storeys, bowed glass entrance in the corner. **Justice building**: three white storeys, four-column porch, forward end wings.
4. **Roundabout:** hedge edge, cobbled ring, four lawns with low palms, two-level basin, two-tiered stone fountain with jets; yellow light by night as in the photo.
5. **Cars:** 24 at the north street's far kerb and six more, at the places a straight-down drone photo shows (10.4 px to the metre). Rounder wheels. 110 cars in all.
6. **Trees:** leafy ones within 40 m of where a visitor walks; ten on the north street's far pavement, places from the drone photo. **Lamp posts** under every glow point, and new ones on the north and west streets.
**Colour, mean sRGB, one small crop each, photo / scene:** brown block 145,113,90 / 158,125,95; yellow block 177,152,121 / 200,174,131; awning 160,149,136 / 208,206,194;
municipality stone, sunlit 191,175,174 (a bluish photo) / 193,174,157; justice building, shaded wall 63-162 grey, very uneven crops / 116,111,105. So the scene is a little lighter and warmer,
the awning clearly lighter than the photo's dusty one. The municipality's glass is quieter than its photo's bright turquoise, on purpose. One photo per building only: no second one was found.
**GPU (least of 30 frames, before and after in turn, load 30-73):** street 3.2 / 3.2 ms, gate 3.4 / 3.4, aerial 4.8 / 4.9 day and 5.1 / 5.1 night. Aerial: +17 calls, +35,000 triangles.
**Pixels** (`pixels.txt`): gate and footing 0; street 0.065 % (trees at the far left); the rest is the town.
**Checked:** day and night, phone street view, console clean, explore mode: cars, posts and trees in reach are blocked (5259 to 5951 of 97,227 sampled cells).
**Judged, not measured:** the shops west of z 64, the two long blocks of the west street, the far trees of that street, heights of the municipality (9.6 m) and justice building (11.6 m), the fountain's
height (4.9 m), the tunnel mouth's shape, what stands on the paving over the tunnel. The night photo shows many buses at the roundabout: left out.
**Left out on purpose:** all signs, writing, portraits, flags, phone boxes.
**Missing:** the drone photo also shows ten beds with a diamond pattern along the north wall and larger round flower beds on the front lawns; both differ from what stands there (review, step 27).

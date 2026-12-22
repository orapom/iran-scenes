# Step 19: the square's paving, the approach to the gate, the full pit of the leaning tower

## Files
- New `parts/plaza-paving.js`, `materials/plaza-slab.js`, `materials/pebbles.js`: slabs, bands and the diagonal field worked out per pixel (nothing repeats), pebble
  fields, stone borders. The slab length of pass 2's fix 1 is kept (1.2 m, halves of 0.6 m); its repeating 9.6 m tile is not used.
- New `parts/footing-pit.js`; `footing-layout.js` traced again. `sculta/footing.mjs` and its parts in the model are gone, with the four steps at one end, which no photo shows.
- `assembly.js`, `surfaces.js` (`kerb`: plain cut stone), `materials/worn-flag.js` (options), `sculta/build.mjs`, `citadel.sculta`, `model.js`, `arg-karim-khan.js`, `sitemap.js`
  (the approach added; the pit's new outline), README and NOTES.

## Evidence
Commons photos of pass 2, looked at in full size: 016, 049, 017, 020 (slabs, narrow bands along the wall, dark and light slabs, diagonal field), 001 (approach),
012, 004, 071, 016 (pit: two rounded ends, narrow round the outer corner, pebble wall, gravel, stone lamp boxes), 012, 017 (pebble strip at the wall's foot).

## Colours (sRGB, sunlit)
| | before | after | photos |
|---|---|---|---|
| slabs | 224/204/181 | 165/152/134 to 171/157/138 | 049 150/149/143, 003 144/138/129, 071 152/150/137, 017 178/154/116, 012 218/198/174 |
| pebble field | - | 160/141/117 | 001 159/144/121 to 179/161/139 |
Walls and towers: untouched (geometry and materials the same).

## Checks
Console clean, day and night, desktop and phone. Walk test: gate, approach, both sides of the pit, east and west sides reached. The pit itself is 0.8 m deep
without steps, as in the photos: one looks into it, or flies in. GPU minima 5.2-6.9 ms with the machine under heavy load (25-32); no more triangles
than step 18 (+3,000) and 6 more draw calls. To be measured again on a quiet machine.

## Still missing
- The pit's exact plan: no overhead photo shows it sharply; its width comes from the view from the outer corner, within about half a metre.
- Whether the pebble strip also runs under the north and west walls: no photo found, so left out.

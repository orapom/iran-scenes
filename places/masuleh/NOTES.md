# Notes: measured facts and proportions

Each fact with its source. Inscriptions: none recorded for this scene (no inscription is modelled).
"Chosen" means a value set in the code to match the photos, not a measurement of the real place.

| Fact | Value | Source |
|---|---|---|
| Elevation of the town | about 1,050 m above sea level | [Wikipedia](https://en.wikipedia.org/wiki/Masuleh); [ویکی‌پدیا](https://fa.wikipedia.org/wiki/ماسوله) |
| Height difference across the village | about 100 m | [Wikipedia](https://en.wikipedia.org/wiki/Masuleh) |
| Old Masuleh | about 6 km north-west of the present town; dated to about 1006 | `src/places.js` (age note); [Wikipedia](https://en.wikipedia.org/wiki/Masuleh) |
| Roofs | the roof of the lower house is the yard of the house above | [Wikipedia](https://en.wikipedia.org/wiki/Masuleh); [ویکی‌پدیا](https://fa.wikipedia.org/wiki/ماسوله) |
| National heritage listing | 1354 SH (1975), no. 1090 | [ویکی‌پدیا](https://fa.wikipedia.org/wiki/ماسوله) |
| Coordinates used on the map | 37.1551 N, 48.99 E | `src/places.js` |
| Village in the frame (view across the valley) | middle ~60% of frame width, ~38% of height; ~18–20 tiers; rounded outline, narrower at top and bottom; slope above fills to the top, sky only top-right; bottom ~28% foliage | Build log 2026-12-15 (pass 3, `briefs/2026-12-15-progress-pass3.md`): measured from `refs3/page192.jpg` |
| Rows (tiers) in the scene | 17 (`ROWS`) | Chosen from the pass 3 count above |
| Row spacing back / rise | 9 m / 6 m (`DZ`, `DY`) | Chosen to fit the photos (estimate) |
| Storey height, plinth, slab | 2.8 m, 0.5 m, 0.22 m | Estimate from photos (`docs/scenes/masuleh.md`) |
| House widths | 4.5–6 m (15%), 6.5–10 m (50%), 10–14 m (35%) | Chosen (estimate) |
| Storeys | 1 (15%), 2 (~60%), 3 (rest) | Chosen (estimate) |
| Village half-width | 50–112 m, widest in the middle rows, drifting right as it climbs | Chosen to match the pass 3 measurement |
| Houses in the scene | 312 | Counted at build, pass 5 log (`briefs/2026-12-15-progress-before-refine.md`) |
| Shrine hall | 9.2 × 9.5 m, 4.6 m high | Shaped after `refs3/flickr068.jpg`; sizes estimated |
| Shrine drum and dome | drum 16 sides, radius 3.25 m, 1.7 m high; dome radius ~3.35 m, 4.2 m high, 16 ribs, finial to ~5.6 m | `refs3/flickr068.jpg`; estimated |
| Minarets | two, 15.2 m, radius 0.78–0.9 m, brick bands, 1 m tile crown, cornice, green cap | `refs3/flickr068.jpg`; estimated |
| Shrine place | row 5, 44 m left of the row's middle ("left-centre, a third up") | Build log 2026-12-15 (pass 3): from `refs3/page192.jpg` |
| Bazaar | rows 6–7 near the middle, spilling to rows 5 and 8; tarpaulins 2–4.5 m wide, 1.8–3.2 m deep | `refs3/page188.jpg`; estimate |
| Stream | 4.8 m wide, ~16.5 m in front of row 0, 160 boulders | Commons photo "Masuleh river" (`r` set); estimate |
| Road cut | ~62 m up the slope above the top row, a level bench | `refs3/flickr063.jpg`, `refs3/page192.jpg`; estimate |
| Day colours sampled | sunlit wall A6906F–B39C76, shaded wall 6A5944, roofs 9C8F74, forest 404232 / lit 55623D, dry slope 6B593B | Build log 2026-12-15 (pass 3): pixel samples from `refs3/page192.jpg`, `flickr062.jpg` |
| Dusk colours sampled | wall 855D4E, lamp-lit wall B37545, bazaar B4987A, forest 0E261C, slope 182327 | Build log 2026-12-15 (pass 3): from `refs3/flickr042.jpg`, `bingn052.jpg` |
| Wall tone | photo median RGB 165,135,99 (b/r 0.60) against the scene's 148,114,73 (b/r 0.49) before the fix | Build log, pass 5 (`briefs/2026-12-15-progress-before-refine.md`): measured from `refs3/flickr062.jpg` |
| Shrine colours | dome greens #33604f / #4f806a, brick #a6835a / #8f7050, pale hall #dcd4c0 | `refs3/flickr068.jpg`; by eye |
| Lamp colours | orange (1.0, 0.4, 0.1), white (1.0, 0.93, 0.8), green (0.25, 1.0, 0.45); reach 12 m | `refs3/flickr040.jpg`; by eye |

## Site plan
From 22 Dec 2026 the scene is built on the true plan. Rows above that say "chosen" for rows, spacing, village width, the
stream and the road describe the earlier version.

| Fact | Value | Source |
|---|---|---|
| Frame | origin 37.1551 N, 48.99 E; +x east, -z north; y = altitude - 950 m; true metres, no turn | our choice |
| Houses | 263 traced one by one (front line and depth) under a 10 m grid; grade B | satellite view (SOURCES.md), checked against 130 open footprints and the paths |
| Buildings in the town | 564, of them 119 surveyed historic houses | doi 10.22034/44.191.3 |
| Town extent | about 400 × 340 m, 925-1,055 m high; slope about 22° | traced plan, SRTM |
| Lanes, stairs, roads, river, bazaar outline, hotel | OpenStreetMap ways (ids in `sitemap.js`) | OpenStreetMap, ODbL |
| Quarters | Kesheh Sar, Khaneh Bar, Asad Mahalleh, Masjed Bar (the survey also names Reyhaneh Bar) | OpenStreetMap; doi 10.22034/44.191.3 |
| Relief | SRTM 1 arc-second, eased cubic; hummocks under 2 m added by noise; river bed, road benches and house pads cut in | `ground.js`, `place.js` |
| Forest, scrub and open ground | traced by eye as polygons | satellite view |

## The set view
| Solved from | East, north (m) | Altitude | Bearing | Horizontal lens | Error |
|---|---|---|---|---|---|
| `flickr042` (1023 × 682), landmarks: dome, lone house, east hall, top cluster, north-west houses | -65, -416 | 1,024 m | 13° | 57° | about 10 px |
| `page192` (790 × 590), landmarks: dome, lone house, right road, top-left row, top cluster | -59, -353 | 1,006 m | 16° | 45° | about 15 px |

The scene uses the first, with a slightly higher look for the sky.

## Shrine
| Fact | Value | Source |
|---|---|---|
| Name | «امامزاده عون بن علی»; node at 976.8 m | OpenStreetMap node 564914296 |
| Building | about 33 × 14 m; three storeys downhill, two uphill; tall timber windows downhill; balcony on posts over an arched door uphill | satellite view; `page283`, `flickr029`, `r15` |
| Dome | centre 34 m west, 56 m south of the origin; about 7.5 m across (7.6 m from `page192`, 8.4 m from `flickr042`); pale green | satellite view and photos |
| Minarets | two, side by side north of the dome, plain olive-yellow plaster, eight-sided lanterns of red, white, green and cyan glass, flat grey caps; about 2.3 m thick, 9 m to the lantern (estimate) | `r15`, `flickr029`, `flickr045`, `flickr068` |
| Yard | paved with grave slabs; their texts are not legible to us, so the slabs are blank | `flickr029` |

## Houses inside
From the survey of 119 houses (doi 10.22034/44.191.3).

| Fact | Value |
|---|---|
| Types | houses with windows (more than 70 %), houses with a talar (15-20 %) |
| Talar | 5 × 4 or 4 × 3 m; its open front 1-1.5 m deep with geranium pots |
| Someh (winter-nest) | about 4 × 3 or 2.5 × 2.5 m, with small niches, a hearth and small lights |
| Ground floor | about half the upper floor's area because of the hill: entrance, passage (dalan), store, stair, winter room |
| Upper floor | landing (chogham), someh, kitchen, talar, rooms |
| Ceiling and roof | planks on round poles on beams; fern, soft clay and straw-clay above, thicker at the eave (figs. 18, 19) |
| Walls | white plaster with niches; an arched hearth in a stepped plaster frame (fig. 23) |

## Teahouse
Timber shed, tables with bright cloths, slatted benches, geranium boxes and hanging pots: `flickr026`, `flickr021`. Its place on
the large concrete roof is our reading of the satellite view and `page188`.

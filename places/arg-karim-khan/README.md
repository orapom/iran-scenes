# «ارگ کریم‌خان» — Arg of Karim Khan

- **Persian / English:** «ارگ کریم‌خان» / Arg of Karim Khan (as in `src/places.js`)
- **Province / country:** Fars (فارس), Shiraz, Iran
- **Scene:** `src/scenes/arg-karim-khan.js`, parts in `src/scenes/arg-karim-khan/`
- **Live:** https://orapom.github.io/iran-scenes/arg-karim-khan/
- **State:** built

## What it is
The Arg of Karim Khan is the brick citadel that Karim Khan Zand built in 1766–1767 in Shiraz, the Zand capital, as his
fortified residence and the seat of his rule. Four high walls joined by four round corner towers enclose a courtyard
garden with a long water channel, citrus plots, columned iwans and a private bathhouse. The southeast tower leans, and
that tower is the best-known image of the fort. It is now a museum and one of the landmarks of Shiraz.

ارگ کریم‌خان دژ آجری‌ای است که کریم‌خان زند در سال‌های ۱۷۶۶ تا ۱۷۶۷ میلادی در شیراز، پایتخت زندیان، به‌عنوان
اقامتگاه و مقر فرمانروایی خود ساخت. چهار دیوار بلند با چهار برج گرد در گوشه‌ها حیاطی را در بر می‌گیرند که باغی با
جوی آب بلند، باغچه‌های نارنج، ایوان‌های ستون‌دار و حمامی خصوصی دارد. برج جنوب‌شرقی کج شده و شناخته‌شده‌ترین نمای ارگ
است. ارگ امروز موزه است و از نمادهای شهر شیراز به شمار می‌آید.

## The viewpoint and why
The default view (`street`) stands on the plaza southeast of the fort and looks at the leaning southeast tower and the
walls on either side of it. This is the view most photos of the fort show, and the lean is what the place is known for.
The camera eye is 3.15 m high. The pass-1 brief and the review (`reviews/2026-12-21-astra-review.md`) asked for about
1.7 m so the lean reads better. That change was made in pass 1, but pass 1 was not kept. On a narrow (phone) screen
the camera turns to look at the tower.

Pictures of the place are only looked at; the town's outlines and streets are map data © OpenStreetMap contributors (ODbL 1.0).

Other views, set with `?view=`: `gate` (the entrance façade and the tile panel), `garden` (the courtyard along the
channel), `footing` (the exposed foundation pit at the foot of the leaning tower), `aerial`, and the interiors `rooms`
(a west residential suite), `bath` (the octagonal changing room) and `warm` (the four-column hot room). The scene also
supports walking and flying (`explore`): every room, hall and court, by six stairs beside the talars the roofs and the wall-walk, and three of the four towers up to their lookouts. The photo sources behind these views are listed in
`src/scenes/arg-karim-khan/README.md` (Commons Category:Karim_Khan_Citadel, a street photo of the settled tower,
drone and aerial views, plans).

## How it is built
Axes: metres, +x north along the entrance face, +z east (scene file); Sculta uses +x north, +y west, Z up.

| Part | File(s) | How |
|---|---|---|
| scene, views, lights, night | `src/scenes/arg-karim-khan.js` | Camera views; one 4096² shadow map rendered once; day/night colours and light levels. |
| walls, towers, iwans, roofs, rooms, hammam | `src/scenes/arg-karim-khan/sculta/build.mjs`, `interiors.mjs`, `hammam.mjs`, `roofs.mjs`, `square.mjs`, `water.mjs`, `pack.mjs` → `citadel.sculta`, `model.js` | Geometry written as Sculta source from the published dimensions, then packed into `model.js` for the browser. The southeast tower is tilted 5.1°. Rebuild with `node src/scenes/arg-karim-khan/sculta/build.mjs`. |
| assembly | `src/scenes/arg-karim-khan/assembly.js` | Unpacks `model.js` and batches the parts by finish; tower brick courses follow the tilt. |
| brick, stone, plaster, water | `src/scenes/arg-karim-khan/surfaces.js` | Procedural canvas textures and shader changes: brick and ashlar masonry, weathering, limewash, painted bath ceiling, lattice; night floodlights worked out per fragment; water with sky reflection (Fresnel), scrolling ripple normals and the stone bottom near the rims. |
| courtyard garden | `src/scenes/arg-karim-khan/garden.js`, `courtyard-layout.js` | Channel (3.90 m), basin, side pools, citrus plots and pots, laid out from the courtyard survey; collision discs for walking. |
| orange trees | `parts/orange-tree.js` | 242 trees in rows: slanting stems from a low fork, crowns 3-3.8 m across that start above a walker's head. |
| court paving | `parts/court-flags.js`, `materials/worn-flag.js` | Every flag is its own worn stone of 0.6-1.6 m, in courses along each wing and walk, with earth and grass in the joints. |
| tower footing pit | `footing-layout.js`, `parts/footing-pit.js` | One trench round the leaning tower: narrow at the outer corner, a rounded pit 3.5 m across on either side; wall of set pebbles, gravel floor, square stone lamp boxes. Traced from photos. |
| the square | `parts/plaza-paving.js`, `materials/plaza-slab.js`, `materials/pebbles.js` | Slabs of 1.2 and 0.6 m between narrow bands, laid out per pixel so that nothing repeats; smaller diagonal slabs off the leaning tower; the approach to the gate with a slab walk between pebble fields; a pebble strip under the east and south walls. |
| furniture of the square | `square-layout.js`, `parts/lantern-post.js`, `parts/square-furniture.js` | 36 twin lanterns at the lawn edges (glowing at night, no real lights), 16 pairs of stone seats, bins, low lamp posts with wires along the approach. |
| planting of the square | `parts/square-planting.js`, `bed-plants.js`, `materials/planting-atlas.js` | Lawns with pansies, marigolds and tall loose flowers, red-leaved shrubs, hedges and small conifers by the approach, clipped balls, orange trees, broad street trees, roses on ten lanterns. |
| people | `parts/square-people.js` | 24 passers-by and six people sitting on the seats, from `src/lib/people.js`; none in the line from the street view to the tower. |
| tile panel over the gate | `src/scenes/arg-karim-khan/mural.js` | Procedural canvas drawing of the panel (Rostam and the White Div). |
| the plan of the wings | `wing-layout.js` | Bays, rooms, corner halls and the east range, read from the conservation study's Figure 4; the generator, the runtime parts and the site map all use it. |
| towers inside | `tower-layout.js`, `parts/tower-inside.js` | A round room of 5 m on each of three storeys, a winding stair, the short ways in from the corner halls (north-west, south-west, south-east); six levels of explore mode. |
| roof stairs | `sculta/interiors.mjs` (`roofStairs`, `wallStair`) | One on each side of every shahneshin: in the thickness behind the west talar, inside the outer wall behind the north and south ones. |
| outer parapet and towers | `sculta/build.mjs` | Stepped merlons, a pointed opening every 4 m with a brick support under it and three square holes to the next, two spouts on each tower. |
| eaves, parapet | `parts/eaves.js`, `parts/brick-parapet.js` | Carved wooden eaves and the lozenge brick parapet, level round all four ranges. |
| talars | `parts/talar-column.js`, `muqarnas-capital.js`, `talar-walls.js`, `muqarnas-cornice.js`, `shahneshin.js` | Stone columns (N, S), spiral wooden columns (W), plasterwork, plank ceilings, tiered half domes; each talar in its own state. |
| windows, doors, dado | `parts/wide-window.js`, `door-bay.js`, `orosi-inside.js`, `carved-dado.js`, `step-rail.js`, `rolled-awning.js`, `spandrel-tiles.js` | Lattice and clear windows, entrance bays with steps, coloured glass seen from inside, carved slabs, awnings, tiled spandrels. |
| rooms | `parts/room-vault.js`, `room-walls.js`, `room-door.js`, `passage-ceiling.js`, `court-tableau.js` | Ribbed muqarnas vaults, niches, pine doors, pecked ceilings with medallions, today's wax-figure display. |
| gate range | `parts/gate-door.js`, `hashti-dome.js`, `gate-plaque.js` | Studded leaves, the rib net under the closed dome, the star-shaped plaque (text not confirmed: plain field). |
| bath | `parts/bath-column.js`, `bath-relief.js`, `bath-bands.js`, `materials/bath-ceiling.js`, `bath-paint.js`, `bath-marble.js` | Twisted columns with muqarnas capitals, the deer and tree reliefs in the bench niches, the net of diamond bands with flower lozenges, palmettes and ewers in the warm room, arabesque domes, veined marble. |
| lamps | `parts/court-lamps.js`, `materials/night-glow.js` | Floodlights at the pier feet and lamps in the rooms, worked out per pixel. |
| the town's layout | `town-layout.js`, `sitemap-around.js` | Streets, storeys, the round island, cars and trees of the north street; outlines from OpenStreetMap. The boulevard on the south side runs in a tunnel under the square and is not drawn on the ground. |
| the nearest buildings | `parts/town-near.js` (all in one mesh), `town-north-row.js`, `town-municipality.js`, `town-justice.js`, `facade-kit.js`, `materials/town-wall.js` | North row from photo 020, the municipality and the justice building from a photo each. No signs or writing. |
| the roundabout | `parts/town-roundabout.js` | Hedge edge, cobbled ring, four lawns with low palms, a two-level basin and a two-tiered fountain, lit yellow by night; the paving over the tunnel and its mouth. |
| the rest of the town | `parts/town-buildings.js`, `materials/town-facade.js`, `parts/town-streets.js` | Plain blocks out to the haze; streets with kerbs, pavements and lane marks; a few lit windows at night. |
| town trees, lamps, cars | `parts/town-trees.js`, `parts/town-lamps.js`, `parts/town-cars.js` | Leafy trees within 40 m of the walk, simple ones beyond; lamp posts, glowing points by night; 110 parked saloons without marks. |
| what is drawn | `view-cull.js` | Big meshes sorted into 15 m cells; only the cells in the frame are drawn, less what the 12 m walls hide and what is deep inside the rooms. |
| site map | `sitemap.js`, `sitemap-around.js` | Every tower, room, hall, court, pool and roof, on five floors, with heights; the town as the scene has it. |
| interior ornament | `src/scenes/arg-karim-khan/ornament.js` | Canvas textures: orosi sashes, painted plaster, cartouches, flower bouquets, ceilings, rugs, garlands. |
| scene notes | `src/scenes/arg-karim-khan/README.md` | Dimensions, sources, view and explore parameters. |

## Day and night
At night the key light turns cold and dim, the sky and hemisphere light drop, the orosi glass glows warm, the water's
sky reflection darkens, and the walls are lit by floodlights from the ground worked out in the shader (fixed 7.4 m
spacing, sodium-orange colour). The review found these pools too even and too orange compared with night photos. Pass 1
reworked them (warm white, varied fixtures, own lights on the gate and tile panel), but that work was not kept.

## Eras
`today` only (the restored fort as it stands now, with the modern courtyard garden).

## Known gaps
From the review (`reviews/2026-12-21-astra-review.md`), the 22 Dec changelog entry and the pass-1 report:
- Tile panel over the gate still looks cartoon-like.
- The southeast tower's lean is hard to read from the default camera (eye 3.15 m, not ~1.7 m).
- The town: storeys and fronts are judged except for the buildings named above; beyond them plain blocks. The two gardens south-west are trees on bare
  ground (grey on the site map). The mountains north of the city are not built.
- The drone photo (`refs/drone-soraya.jpg`) shows other beds along the north wall and on the front lawns than those built.
- Night lighting of the outer walls is even and one orange colour (the court's follows a dusk photo).
- Brickwork and stone of the outer walls are too regular; the tower ornament bands read as dark printed bricks rather than relief.
- The north-east tower (neither plan draws a way in), the bath's furnace, the small upper rooms over the entrances with their own small
  stairs, and the stair in the north-east corner of the gate range are not built (grey on the site map). The other towers' finish, windows
  and use inside are undocumented: plain plaster. Their three storeys rest on one uncited sentence of an encyclopaedia. The corner halls and east rooms have the plan's shape but plain plaster: no photo of them was found.
- The plaque over the inner gate has no text until a legible photo is found.
- `/favicon.ico` 404 on every scene (the site template declares no icon; fix belongs in `tools/build.mjs`).

## Frame time
GPU time at 2560×1600, least of 30 frames, 22 Dec 2026 (build steps 23 and 24; the machine was busy, load 30-100, so the medians mean little): street 3.2-3.4 ms,
gate 3.4-4.1, footing 3.5, garden 5.0-5.2, rooms 4.5-4.9, aerial 4.9-5.7, bath 2.7, warm room 3.4. Day and night within 0.4 ms. The whole scene has about
1.5 million triangles; 0.1 to 1.2 million are drawn, by view.

## History of the place
Karim Khan Zand made Shiraz his capital. He had the Arg built in 1766–1767 as his residence and the
military centre of the dynasty, beside a large square laid out after the example of Isfahan's Naqsh-e Jahan Square
([Wikipedia](https://en.wikipedia.org/wiki/Arg_of_Karim_Khan)). The fort combines military and residential
architecture: high brick walls and four round corner towers outside, and inside a garden courtyard, columned halls,
painted rooms and a private bathhouse for the royal household
([Encyclopaedia Iranica](https://www.iranicaonline.org/articles/arg-e-karim-khan/);
[Persian Wikipedia](https://fa.wikipedia.org/wiki/ارگ_کریم‌خان)). After Agha Mohammad Khan Qajar took Shiraz he had many
Zand buildings pulled down, but the Arg was spared and became the seat of the governors of Fars
([Wikipedia](https://en.wikipedia.org/wiki/Arg_of_Karim_Khan)). The tile panel over the entrance, showing Rostam
fighting the White Div, dates from the Qajar period
([Persian Wikipedia](https://fa.wikipedia.org/wiki/ارگ_کریم‌خان)). From 1310 SH (about 1931) the Arg was used as a
police prison. In 1350 SH (about 1971) it was handed to the culture and arts department of Fars. It was registered as a
national monument in 1351 SH (1972), number 918 ([Persian Wikipedia](https://fa.wikipedia.org/wiki/ارگ_کریم‌خان)).
One of the towers leans, an effect put down to the ground settling
([Persian Wikipedia](https://fa.wikipedia.org/wiki/ارگ_کریم‌خان)). The fort has since been restored and is run as a
museum by Iran's cultural heritage organisation
([Wikipedia](https://en.wikipedia.org/wiki/Arg_of_Karim_Khan);
[Commons category](https://commons.wikimedia.org/wiki/Category:Karim_Khan_Citadel)).

## Files here
- `SOURCES.md`: every reference image. `refs/`: the local copies (git-ignored; `node tools/fetch-refs.mjs arg-karim-khan`).
- `NOTES.md`: measured facts and proportions with their sources.
- `CHANGELOG.md`: one entry per round of work. `reviews/`, `briefs/`: dated reviews, briefs and build logs.

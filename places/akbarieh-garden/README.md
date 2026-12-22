# «باغ اکبریه» — Akbarieh Garden

- **Persian / English:** «باغ اکبریه» / Akbarieh Garden (as in `src/places.js`); city «بیرجند» / Birjand
- **Province / country:** «خراسان جنوبی» / South Khorasan, Iran
- **Scene:** `src/scenes/akbarieh-garden.js`, parts in `src/scenes/akbarieh-garden/`
- **Live:** https://orapom.github.io/iran-scenes/akbarieh-garden/
- **State:** built; walkable from the north gate up the avenue to the court, the stairs and the upper floor (22 Dec 2026)

## What it is
Akbarieh Garden is a walled Persian garden on a slope at Birjand, with a long axis shaded by tall pines and, at its
south end, a two-storey Qajar brick mansion with an arcaded centre, patterned-brick wings and a small lobed blue basin in
the cobbled forecourt. It is one of the gardens of the UNESCO World Heritage property "The Persian Garden" (2011) and now
holds museums.

باغ اکبریه باغی ایرانی با دیوار گلی بر زمینی شیب‌دار در بیرجند است. محور بلند آن زیر سایهٔ کاج‌های بلند است و در
انتهای جنوبی آن عمارت آجری دوطبقهٔ قاجاری با ایوان‌های طاق‌دار در میانه، دو بال با آجرکاری نقش‌دار و حوضی کوچک و
آبی با لبه‌های گرد در حیاط سنگ‌فرش جلوی آن ایستاده است. این باغ یکی از باغ‌های پروندهٔ جهانی «باغ ایرانی» در یونسکو
(۲۰۱۱) است و امروز موزه‌هایی را در خود دارد.

## The viewpoint and why
The camera stands on the garden's long axis about 25.8 m north of the mansion's garden front, looking south: position
(0, 3.42, 2.8), target (0, 3.45, −23), vertical field of view 47° (`src/scenes/akbarieh-garden.js`; the front is at
z = −23, `FRONT` in `mansion.js`). The eye is 3.42 m above the forecourt. In frame: the paved approach between pine
trunks and clipped hedges, three low brick risers, the forecourt with its beds and the lobed basin, and the whole
front with its turning bays, both wings and the edges of the end blocks; pines of the back court and a hazy
ridge show over the roof.

This is the classic photo stop, between the elevated axial view `tripyar-11.jpg` (pines, roof lantern, ridge) and the
lower `other-01.jpg` (proportions and colours). Pass 3 moved the camera 1.4 m closer and widened the lens (51° → 59°) so
both niche pairs of each wing show while the edge trunks stay just outside. On a phone (portrait) the camera steps back
up to 11.5 m along its view direction so trunks and hedges frame the front, after `img-05.jpg`. The night photos
(`ifilm-05.jpg`, `img-04.jpg`) were taken lower and farther into the court; the scene keeps one camera for day and night.

## How it is built
| Part | File(s) | How |
|---|---|---|
| camera, light, night | `src/scenes/akbarieh-garden.js` | Camera and portrait step-back; one shadow-casting sun (2048² PCF map, rendered once, refreshed only when the sun returns after night); 4 night point lamps (gallery chandelier, lower central reveal, two forecourt globes); day/night colours, fog, emissive levels; blue-hour sky tint; needle tufts on the line to the sun/moon removed at build time. |
| geometry helpers | `src/scenes/akbarieh-garden/geometry.js` | `Masonry`: boxes, faces with holes and quads per material with metre-scaled UVs and vertex tints, merged into one mesh per material; `rectangle`, `arch` (round or pointed), `tubeBetween`. |
| mansion | `src/scenes/akbarieh-garden/mansion.js` | At true size since 22 Dec 2026 (`plan.js`, 1 unit = 0.777 m): centre block 12.9 × 8.3 m: 5 upper and 3 lower arched openings, brick voussoirs, one continuous 2.65 m-deep upper gallery on round brick columns with a plaster frieze and pointed inner surrounds, mullioned sash windows with coloured glass, pierced blue-grey balcony ironwork, chandeliers; deep turning bays; rounded brick corners; two 8.7 m wings coming forward at 40° with two pointed upper niches and two round-headed lower recesses each; square end blocks; octagonal roof lantern. |
| front's details, wings | `akbarieh-garden/facade-kit.js`, `wings.js` | Arches, sashes, doors, railings, cornice; the turning bay, the wing and the end block. |
| low east range | `akbarieh-garden/east-range.js` | Clay-plastered blind arches, a door with steps, a pierced lozenge parapet; it stops a visitor. |
| court and ridge | `src/scenes/akbarieh-garden/court.js` | Ground, 4.1 m paved approach with brick edges, three brick risers and a ramp, six elliptical beds with on-edge brick curbs, the lobed basin outline with coping and liner, nozzle, 8 black pots, 6 caged globe lamps, 2 benches; a vertex-coloured distant ridge strip 455–629 m away. |
| materials | `src/scenes/akbarieh-garden/materials.js` | Procedural textures made in the browser (colour, normal, roughness from one height field): stretcher brick in 10 kiln colours with recessed pale mortar, herringbone panels, river cobbles in bowed rows, pine bark, soil, plaster; shader patches `wallWeather` (damp base, soot, drips, night up-wash) and `groundWash` (night light on the cobbles). |
| planting | `src/scenes/akbarieh-garden/planting.js` | Pines with tapered trunks, tube branches and instanced needle cards (true 3-D needle shoots on the two framing pines); the two framing pines; mixed flower beds, geraniums in the pots, fallen needles; wind sway in the vertex shader. All plants on layer 1 so the basin mirror skips them. |
| inside: plan, light, colliders | `akbarieh-garden/plan.js`, `kit.js`, `colliders.js` | The rooms' measures; room light worked out in the shader; what explore mode walks on (floors `g`, `upper`). |
| entrance stairs and vestibules | `akbarieh-garden/stairs.js` | Brick arches, two flights a side, white vaults, muqarnas domes. |
| Mirror Hall | `akbarieh-garden/mirror-hall.js` | Mirror panels and pyramid strips, muqarnas band, engravings (drawn in code, invented sitters), mirror ceiling, chandelier. |
| domed room | `akbarieh-garden/dome-room.js` | Niches, muqarnas rings, net dome, lantern, museum cases. |
| basin room | `akbarieh-garden/basin-room.js` | Star basin sunk in a brick floor, gypsum cartouches, the window-door with coloured lozenges, the white room behind; entered from the rear court. |
| joinery, muqarnas | `akbarieh-garden/doors.js`, `muqarnas.js` | Fan-light and panelled doors; niche rings, cornice strips, net dome. |
| site plan and map | `akbarieh-garden/layout.js`, `sitemap.js` | The whole place's measures from the plans; the site map's 56 areas on two floors, unbuilt ones hatched. |
| the garden beyond the court | `akbarieh-garden/garden.js` | Sets out the avenue, plots, lamps and middle basin; swaps near and far trees. |
| its ground and walls | `akbarieh-garden/garden-ground.js` | Sloping soil, paving, steps, square, channels, mud-brick walls, corner tower, colliders. |
| trees | `akbarieh-garden/trees.js` | Pines and five kinds of fruit tree, a near and a far mesh each, instanced. |
| hedges, north gate | `akbarieh-garden/hedge.js`, `north-gate.js` | Clipped hedges; the white portal with lattice leaves. |
| west range | `akbarieh-garden/west-range.js` | Terrace on an arcade, turning stair, two set-back blocks, the long museum range (outside). |
| entrance court | `akbarieh-garden/entrance-court.js` | Gateway piers, flagged walk, wallflower beds, mud walls, rooms, west gate. |
| rear court | `akbarieh-garden/rear-court.js` | Horseshoe pool, mulberry island, pine beds, walls, south range front, low blocks behind the mansion. |
| garden pools' water | `akbarieh-garden/pond.js` | A mirror drawn only when a visitor is near. |
| gate portal | `akbarieh-garden/portal.js` | Brick piers, plaster net half vault, white lattice leaves; both gates. |
| basin water | `src/scenes/akbarieh-garden/water.js` | A three.js `Reflector` (640 × 400) with a custom shader: ripples and a ring from the nozzle, Fresnel, refraction of a canvas depth map with the circle in the basin floor, caustics; reflection 0.30 by day, 0.86 at night; the mirror re-renders only on camera, theme or aspect change, or every 2.4 s. |

No image files: every texture is procedural. No terrain heightmap (sloping planes, strip ridge), no sculpted meshes; the garden's trees have two levels of detail.

## Day and night
Uses the shared day/night blend; sun and moon sit at the same screen point and are kept clear of foliage. At night the
lighting follows `ifilm-05.jpg`: warm light in the central arcade vaults, cool white in the wing niches, chandeliers,
globe lamps and coloured glass lit, a warm wash rising up the brick from the foot of the front and spilling onto the
cobbles (a shader term, not real lights), the basin turned into a dark mirror, and the sky tinted towards blue hour
(55 % at full night). The vaults and the glazing are lit separately, after `img-04.jpg`. At full night the sun casts no
shadow.

## Eras
`today` only. The pass-1 brief: "One era only: it stands complete." Explore mode: the garden from the north gate, the entrance court from the west gate, the terrace, the court, the stairs and the upper floor.

## Known gaps
From the end of pass 3 (build log `briefs/2026-12-15-progress-before-refine.md`):
- The photos are wide panoramas; the end bays sit just beyond the desktop frame.
- From the 3.4 m eye height the basin reflects only the lower storey; the night photos, taken lower, show the whole lit
  front in the water.
- Near hedge and bed foliage are leaf cards, soft up close at the bottom edge.
- Brick and cobble detail is procedural and tiles at about 2–3 m.
- The gallery interior gets more sun than in the photos.

Second outside review (`reviews/2026-12-16-codex-codex.md`, realism 5/10, accuracy 7/10), not yet worked on; the
orchestrator's check (`briefs/2026-12-16-later.md`) confirmed points 1, 2 and 4:
1. Centre front too shallow: needs a deep entrance vault, larger paired windows on the landing, pointed inner vaults
   upstairs (`img-09.jpg`). Confirmed.
2. Phone view loses the pine avenue: needs staggered rows of tall trunks over continuous clipped hedges (`img-05.jpg`).
   Confirmed.
3. Wing upper niches and their doors (`itto-04.jpg`). Not checked.
4. Night: one amber hotspot in the middle arch; the photo shows cool-white vaults and amber only behind the central
   glazing (`img-04.jpg`). Confirmed.
5. Planting looks stamped (`itto-04.jpg`, `lastsecond-07.jpg`). Not checked.
6. Brick and cobbles share a hard, repetitive relief (`img-09.jpg`, `lastsecond-15.jpg`). Not checked.
7. Pool cobalt by day and blurry at night; photos show turquoise-green water (`lastsecond-07.jpg`, `lastsecond-02.jpg`).
   Not checked.

Also: a few flowers float above the beds. Frame time is above the ~6 ms budget (below).

## Frame time
Last measured in pass 3 (16 Dec 2026, build log `briefs/2026-12-15-progress-before-refine.md`), on the build session's
preview machine, which the log calls noisy; whether it was an M3 Pro is not recorded:
- Desktop 2560 × 1600: day 6.2–8.1 ms, night 7.3–9.6 ms (single 13–15 ms spikes are the 2.4 s mirror refresh).
- Phone: 4.1–4.3 ms.
- 517k triangles, 53–54 draw calls.
- Start-up 0.95–1.8 s warm, 2.4–4.0 s cold.

An earlier reading in the same pass (after moving plants to layer 1, before the last additions): day 5.5–6.1 ms, night
5.8–6.2 ms, 473k triangles, 53 calls. This is above the ~6 ms budget in `src/scenes/README.md`; the refine brief caps
the scene at 10 ms at 2560 × 1600.

## History of the place
Akbarieh Garden lies in Birjand, South Khorasan, on a slope of about 33,000 m², enclosed by mud walls and watered by the
Akbarieh qanat ([Wikipedia](https://en.wikipedia.org/wiki/Akbarieh_Garden)). It was built in several stages from the
early Qajar period into the Pahlavi era ([ویکی‌پدیای فارسی](https://fa.wikipedia.org/wiki/%D8%A8%D8%A7%D8%BA_%D8%A7%DA%A9%D8%A8%D8%B1%DB%8C%D9%87)).
The oldest building is attributed to Heshmat al-Molk, a governor of Qohestan and Sistan, and the main later works that
gave the complex its present form were made under his son Ebrahim Khan Showkat al-Molk (same sources). The sources
disagree on the date: English Wikipedia gives 1880 for the garden, while other sources date the oldest mansion to the
late Zand or early Qajar years, so the site shows a range of about 1780–1880 (`src/places.js`). The garden served as
the seat of the rulers of Qohestan, for receptions and feasts, and for meetings with foreign diplomatic missions
([Wikipedia](https://en.wikipedia.org/wiki/Akbarieh_Garden)). Its last private owner left it by will to the Astan Quds
Razavi endowment (same source). It was registered as a national monument of Iran on 2 Khordad 1378 (May 1999), no. 2326
([ویکی‌پدیای فارسی](https://fa.wikipedia.org/wiki/%D8%A8%D8%A7%D8%BA_%D8%A7%DA%A9%D8%A8%D8%B1%DB%8C%D9%87)), and in 2011
was inscribed on the World Heritage List as part of "The Persian Garden" (ref. 1372-009;
[UNESCO](https://whc.unesco.org/en/list/1372/)). The layout is a chahar-bagh, with tall pines on the north and the
mansion and stables on the south ([Wikipedia](https://en.wikipedia.org/wiki/Akbarieh_Garden)). Today the central
mansion houses an archaeology and anthropology museum, with a carpet museum and a museum of notable people of South
Khorasan in other parts of the complex
([ویکی‌پدیای فارسی](https://fa.wikipedia.org/wiki/%D8%A8%D8%A7%D8%BA_%D8%A7%DA%A9%D8%A8%D8%B1%DB%8C%D9%87)). Photos:
[Commons category](https://commons.wikimedia.org/wiki/Category:Akbarieh_Garden).

## Files here
- `SOURCES.md`: every reference image. `refs/`: the local copies (git-ignored; `node tools/fetch-refs.mjs akbarieh-garden`).
  The page URLs of the photos were not recorded when they were saved; the file prefix marks the site each came from.
- `NOTES.md`: measured facts and proportions with their sources.
- `CHANGELOG.md`: one entry per round of work. `reviews/`, `briefs/`: dated reviews, briefs and build logs.

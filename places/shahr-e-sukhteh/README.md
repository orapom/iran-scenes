# «شهر سوخته» — Shahr-e Sukhteh, the Burnt City

- **Persian / English:** «شهر سوخته» / Shahr-e Sukhteh (as in `src/places.js`)
- **Province / country:** Sistan and Baluchestan, Iran
- **Scene:** `src/scenes/shahr-e-sukhteh.js`, parts in `src/scenes/shahr-e-sukhteh/`, plan in `PLAN.md` there
- **Live:** https://orapom.github.io/iran-scenes/shahr-e-sukhteh/ (once published)
- **State:** `today` stands, outside and in the open digs; `complete` is being built and is not offered yet

## What it is
The mound of a Bronze Age city of about 3550-2300 BC (last traces to 2000), on the old delta of the Helmand in Sistan: 2.2 km long, some 151 ha of remains, of which about 80 were lived
in at its height; houses, a monumental quarter, workshops and a cemetery of tens of thousands of graves. World Heritage since 2014.

شهر سوخته بازماندهٔ شهری از عصر مفرغ در سیستان است، بر دلتای کهن هیرمند: تپه‌ای به درازای ۲٫۲ کیلومتر با خانه‌ها، بخش یادمانی، کارگاه‌ها و گورستانی با ده‌ها هزار گور.

## The viewpoint and why
Photo c2016-11: from the south edge of Building 1, at eye level, over its low plastered walls to the great stair. The camera was solved from 15 points on the traced plan (PLAN.md, "Viewpoint").
It is frontal, and the same spot looks up the stair of the city's largest building in `complete`.

## How it is built
| Part | File(s) in `src/scenes/shahr-e-sukhteh/` | How |
|---|---|---|
| Plans of eighteen digs | `plan/*.js`, made by `gen/trace.py`, `gen/traces.py` | outlines of standing wall in true place, traced from published plans and aerials, laid on the satellite image |
| Heights and south rows of Building 1 | `plan/building-1-near.js`, made by `gen/near.py` | photo c2016-11 with its camera solved |
| Spoil heaps, pink flat, yards | `plan/spoil.js` | satellite image |
| Roads, tracks, museum, pylons | `plan/ways.js`, made by `gen/ways.py` | OpenStreetMap |
| The mound and the plain | `relief.js` (`gen/make-dem.py`, `gen/make-land.py`), `land/height.js`, `land/ground.js` | elevation data corrected with the contour map, cut by a flow model |
| The dug areas | `dig/field.js` | each area one height field: distance to the wall's edge, floor and top, so sides stay upright and tops level at any distance |
| Ground drawn | `land/terrain.js`, `land/material.js`, `land/textures.js`, `land/light.js` | tiles from 98 km to 6 m; soil, salt, plaster, cracked mud in one material |
| Great stair and lesser flights | `dig/stairs.js` | worn steps |
| Hearths, opened graves | `dig/hearth.js`, `dig/graves.js` | from the plans; the graves' places are ours |
| Grave lids, fence, rope rods, timber stubs, walkway, shelter, boards, power line | `today/*.js` | photos, satellite, OpenStreetMap |
| Visitor building, building in a walled plot, museum complex | `today/visitor-building.js`, `today/walled-house.js`, `today/museum.js`, with `today/kit.js` | outlines from the satellite image; heights, windows and doors ours; outside only |
| Plants, sherds | `land/plants.js`, `land/sherds.js` | sherds are strewn round the visitor's feet, always the same ones in the same place |
| Site map | `sitemap.js` | the same plans, room by room |

## Day and night
No lamps stand on the mound in our sources: by night only the moon, the stars and the lit windows of the museum.

The page opens on 10 June at 09:00, when the sun, high in the east and outside the frame, models the walls as in the photo; the time bar gives every other hour and date.

## Eras
Only `today` is offered: the stumps under their mud-and-straw coat, as photographed in 2016 and 2019. The code for `complete` (about 2500 BC, Period IIIA) stays in place for the next task: so far only the same outlines raised 2.45 m.
What the reports say of that city, among it a lake in the hollow west of the Central Quarters (its outline inferred; one report calls it the water supply, another "presumably salt"), is in NOTES.md and PARTS.md.

## Known gaps
- No independent review yet: SCORES.csv has no rows.
- Not built, and marked so on the site map: Central Quarters (placed from the squares map, good to some 20-30 m; nothing of it shows on the ground), Workshop 29, the inside of the museum, the small house south of the visitor building, the ground behind the museum. Place not known: Workshops 4, 5, 10, 18, 19, 35, rooms 27, 28, 88, 88a, test trenches 22-25, 27, 36, the other shelters. These last are drawn as a column off the west edge of the site, named as unplaced.
- Heights, windows and doors of all modern buildings are ours: no photo of their outsides was found.
- North rooms of the residential area: no plan found, laid out by us on the satellite image (grade D). Which ruin is the House of the Pit, the Stairs, XH-XC is judged by shape; the shelter's place is judged too.
- Building 1 north of the platform and all other digs: wall heights by eye from photos, not solved.
- The Burnt Building is cleaner in ours than in c2016-01: its stumps there are torn, half buried and black in places. That c2016-01 shows it, and c2016-37 the residential area, is our judgement: the captions do not say.
- The gullies are of the right kind, not surveyed; the highest point is 16.4 m, not 17.4 m.
- Against c2016-11: our sky is bluer than its grey one; the photo's torn earth is more ragged; its foreground has more clods and footprints; crumbled holes in the court's walls are only colour in ours.
- Not modelled: lamp masts (c2019-05, -12), torn plaster (c2016-18), heaps of sorted sherds (c2016-26, c2019-13), the deep cracks in the crust (c2016-20).
- Night has not been compared with a night photo: none found yet.

## Frame time
23 Dec 2026, 2560x1600, on a busy machine (load 9-27; least of 24-40 frames, then the median of the same run): set view by day GPU 4.9-6.3 ms least, 4.9-10.4 median; by night 5.6-6.2 least, 8.7-12.9 median. The least values lie about at
the budget of 6 ms; whether the median does too must be measured on a quiet machine. From the air 4.1-5.8 ms least (first pass: 6-11). On foot among the ruins 4.6-6.6 ms least. 0.7-1.25 million triangles.
Start-up in the scene 1.5-2.4 s with that load; 1.5 s in the best run, right at the limit. The fourteen dug areas take two thirds of it.

## History of the place
Founded about 3550 BC; largest about 2600-2450; shrunk to a few hectares after 2400; left by about 2000. Named for the layers of ash in it. Noted by travellers in the 19th century,
dug by an Italian mission in 1967-1978 and by Iranian teams since 1997 (NOTES.md, "Periods", with sources).

## Files here
- `SOURCES.md`, `NOTES.md`, `CHANGELOG.md`, `SCORES.csv`; `refs/` (git-ignored; `node tools/fetch-refs.mjs shahr-e-sukhteh`); `reviews/`, `briefs/`.

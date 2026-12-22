# «باغ دولت‌آباد» — Dowlatabad Garden

- **Persian / English:** «باغ دولت‌آباد» / Dowlatabad Garden (as in `src/places.js`); city and county «یزد» / Yazd
- **Province / country:** «یزد» / Yazd, Iran
- **Scene:** `src/scenes/dowlatabad-garden.js`, parts in `src/scenes/dowlatabad-garden/`
- **Live:** https://orapom.github.io/iran-scenes/dowlatabad-garden/
- **State:** built; the pavilion, windcatcher, pool and inner garden rebuilt on the true plan and walkable, 22 Dec 2026

## What it is
A Persian garden in Yazd, laid out in the mid-18th century by the city's governor. Its summer pavilion with
cut corners (the hashti) carries a mud-brick windcatcher 33.8 m high, given as the tallest in the world, and looks down a long
narrow pool lined with pines and cypresses. It is one of the gardens in UNESCO's World Heritage property "The Persian
Garden". The scene shows the classic view along the pool to the pavilion and its tower, by day and by night.

باغ دولت‌آباد باغی ایرانی در شهر یزد است که در میانهٔ سدهٔ هجدهم میلادی به دست حاکم یزد ساخته شد. عمارت هشت‌ضلعی
تابستانی آن (هشتی) بادگیری خشتی به بلندی ۳۳٫۸ متر دارد که بلندترین بادگیر جهان شمرده می‌شود و رو به حوضی بلند و باریک
میان کاج‌ها و سروها است. این باغ یکی از باغ‌های پروندهٔ جهانی «باغ ایرانی» در یونسکو است. صحنه نمای آشنای باغ را از کنار
حوض به سوی عمارت و بادگیر، در روز و شب، نشان می‌دهد.

## The viewpoint and why
The camera stands at eye height (1.65 m) on the pool's axis, about 46 m from the pavilion's front, looking along the
water to the hashti and the windcatcher rising behind its roof (vertical fov 43°). A phone's tall screen steps back up to 18 m along the pool so that the pines still frame the view. The view looks along bearing 131.5°
(to the south-east), the bearing of the pool in OpenStreetMap; the sun and moon follow it. Most photos of the garden are
taken from here: by day w01, c36, c37, c21, w02; by night w47, w46.

## How it is built
Everything is procedural: geometry in code and canvas/data textures; no image files are loaded. All measures are in
`layout.js`. Paths below are inside `src/scenes/dowlatabad-garden/`.

| Part | File(s) | How |
|---|---|---|
| camera, lights, sky, mirror, explore levels | `../dowlatabad-garden.js` | puts the parts together; one shadow map, moved to the explorer when far from the pavilion |
| measures, geometry helpers, shared state | `layout.js`, `geom.js`, `context.js` | the plan in metres; walls with openings, arches, edge lines; the uniforms and the eye |
| pavilion outside | `pavilion.js` | front, two chamfers and sides with two storeys of bays, lime edge lines, steps, balustrades, alabaster dado, roof |
| roof lantern | `lantern.js` | the lattice dome over the hall |
| windcatcher | `windcatcher.js` | octagonal shaft, ring, vents with crosspieces, crown band, cornice, projecting timbers |
| orsi windows | `orsi.js` | pointed timber frame, three lights, wheel-and-star lattice, coloured glass lit from inside by night |
| mud-straw plaster | `kahgel.js` | stains, straw, cracks; floodlight fans by night |
| hall, shahneshins, corridors, corner rooms and stairs, chamber under the windcatcher | `inside/` (`interior.js` gathers them) | plastered rooms with karbandi dome, basins, herringbone brick floors, stone dado; two floors |
| ground, long pool and basin, benches, lamps | `garden/ground.js`, `garden/basin.js`, `garden/furniture.js`, `garden/lamps.js`, `water.js` | stone walks and court, coping and fountains, planar mirror |
| pines, cypresses, broadleaf trees, hedges | `garden/pine.js`, `garden/cypress.js`, `garden/broadleaf.js`, `garden/hedge.js`, `garden/planting.js`, `trees.js` | leaf-card crowns, instanced in 40 m chunks |
| Sardar (gate pavilion), outside only | `garden/sardar.js` | glazed arch, doors, end recesses, terrace with pierced balustrade, open upper storey |
| date palm | `garden/palm.js` | feathered leaves, ringed trunk |
| arcaded wings, garden walls, round watchtower | `garden/wings.js`, `garden/walls.js` | at their OpenStreetMap places |
| site map | `sitemap.js` | the whole place, built and unbuilt, with a place to stand in every built area |

## Day and night
Day: a clear Yazd morning; the sun high on the right in open sky between the tower and the right-hand pines. Night (from w46/w47): the pavilion floodlit warm gold from
the foot of its piers, the orsi glowing red, blue, amber and green, the tower washed blue-violet (pinker at its foot),
lanterns and ground lights along the walks, all of it doubled in the still pool. Shrubs, broadleaf trees, sprites and
drops are left out of the mirror for cost.

## Eras
`today` only. The garden stands complete today; no reconstruction era.

## Known gaps
- The Sardar's outer front is taken to match its garden front, its upper storey's depth is a guess, and its inside is
  closed: no photo of it has been found.
- Not built: the back rooms of the pavilion, the outer garden and its pool, the entrance court and buildings, the side
  rooms, the vines. They are hatched on the site map (`built: false`).
- The rooms behind the arcaded wings are closed doors. The pavilion's plan is read from one small published drawing, so
  the corner rooms' inner walls and the stairs are within about 0.5 m only; the pool's near end is 12.5 m before the
  front, between the photos (11 to 17 m) and OpenStreetMap (10.6 m).
- The chamber under the windcatcher lacks its lit niche panels (w20); the inside of the shaft above the timbers is plain.
- Tree crowns are leaf cards and look so within a few metres. No sign boards.
- `SOURCES.md` has no page or image URL for the 81 older photos (never recorded).

## Frame time
See the newest CHANGELOG entry.

## History of the place
The garden was laid out by Mohammad Taqi Khan Bafqi, who governed Yazd after the death of Nader Shah; the English
Wikipedia gives 1747, and `src/places.js` about 1160 AH ([Wikipedia](https://en.wikipedia.org/wiki/Dowlatabad_Garden)).
The Persian Wikipedia gives 1125 AH instead, so the founding year is not settled
([ویکی‌پدیا](https://fa.wikipedia.org/wiki/%D8%A8%D8%A7%D8%BA_%D8%AF%D9%88%D9%84%D8%AA%E2%80%8C%D8%A2%D8%A8%D8%A7%D8%AF)).
Water came by a qanat about 65 km long from Mehriz. The garden had an inner part (the hashti or summer building, the
harem and other private buildings) and an outer part for government business (forecourt and gateway, the Mirror Hall,
bazaars, a public cistern); the Persian Wikipedia gives its area as about 70,000 m². It fell into ruin after its founder's
death in 1793; it was repaired in 1811 by the Qajar prince-governor of Yazd, Mohammad Vali Mirza, and again later; the
last major repair, between 1975 and 1983, restored the half-collapsed windcatcher. Of the six towers of its walls only
one remains, and the qanat no longer feeds it: a well now waters the garden. It was put on Iran's national heritage list
as no. 774 in 1968 (23 Esfand 1346), inscribed by UNESCO in 2011 as part of "The Persian Garden" (ref. 1372-007), and
lies within the Historic City of Yazd, inscribed in 2017 ([Wikipedia](https://en.wikipedia.org/wiki/Dowlatabad_Garden);
[UNESCO](https://whc.unesco.org/en/list/1372/)). Commons category:
[Dowlatabad Garden](https://commons.wikimedia.org/wiki/Category:Dowlatabad_Garden).

## Files here
- `SOURCES.md`: every reference image. `refs/`: the local copies (git-ignored; `node tools/fetch-refs.mjs dowlatabad-garden`).
- `NOTES.md`: measured facts and proportions with their sources.
- `CHANGELOG.md`: one entry per round of work. `reviews/`, `briefs/`: dated reviews, briefs and build logs.

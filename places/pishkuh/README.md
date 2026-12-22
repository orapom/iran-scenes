# «پیشکوه» — Pishkuh

- **Persian / English:** «پیشکوه» / Pishkuh (as in `src/places.js`); city «تربت حیدریه» / Torbat-e Heydarieh
- **Province / country:** Razavi Khorasan («خراسان رضوی»), Iran; county Torbat-e Heydarieh
- **Scene:** `src/scenes/pishkuh.js`, parts in `src/scenes/pishkuh/`
- **Live:** https://orapom.github.io/iran-scenes/pishkuh/ (once published)
- **State:** built; second pass 22 Dec 2026 (walkable, site map)

## What it is
Pishkuh is the planted forest park on the slopes of Se-Qolleh mountain at the western edge of Torbat-e Heydarieh:
about 800 ha of Eldar pines, cypresses and young broadleaves, with roads, a water stair, lawns, a hiker-statue square
at its foot and, on a walled knoll, the gold-domed memorial kiosk. From its upper roads the whole city lies spread on
its plain to the east, with the mountains beyond.

«پیشکوه» پارک جنگلی کاشته‌شده بر دامنه کوه سه‌قله در لبه غربی تربت حیدریه است: نزدیک ۸۰۰ هکتار کاج الدار، سرو و
درختان جوان، با جاده‌ها، آبنمای پلکانی، چمن‌ها، میدان مجسمه کوهنورد در پایین و یادمان گنبد طلایی بر تپه‌ای دیواردار.
از جاده‌های بالای پارک همه شهر در دشت شرقی پیداست و کوه‌ها پشت آن.

## The viewpoint and why
The owner's view: from high on the slope, over the park to the city. The camera stands on the top wall of the upper water garden,
**35.2693 N, 59.1860 E, ~1475 m**, where the classic photographs are taken: their skyline and three landmarks give the spot
(NOTES.md, "Viewpoint"). It looks 47.5° (north-east), 2° down, 25° high: the water garden on the left, the road, the climber's square, the
promenade, the memorial on its hill 320 m away, then the city from 0.8 to 10 km and the ranges 20–50 km off.

The pin in `src/places.js` (35.235, 59.26) is about 8 km off; the park is at about **35.270 N, 59.187 E**.

## How it is built
| Part | File(s) in `src/scenes/pishkuh/` | How |
|---|---|---|
| plan | `site.js` | every outline, traced from imagery, in metres |
| data | `data.js`, `grid.js`, `gen/` | SRTM heights, tree positions, ground classes, the city's cells |
| levelled ground | `relief.js` | a 1.2 m raster all parts stand on |
| land | `land.js` | the park, hills, plain and ranges |
| memorial kiosk | `kiosk.js` | four arches, corner panels, netted shell, dome |
| memorial terrace | `memorial.js` | paving, walls, railing, hedges, board, flags, lamps |
| pavilion | `pavilion.js` | outside and its one room |
| climber's square | `square.js`, `statue.js` | asphalt, island, rock garden, statue, poles, cars |
| promenade | `promenade.js` | paving, runnel, fountains, benches, lamps |
| water garden | `watergarden.js`, `water.js` | stone tiers, plaza, pool, basins, booths, canopy |
| upper garden | `uppergarden.js` | the lookout, terraces, the blue pool |
| roads | `roads.js` | nine roads and paths, kerbs, lamps |
| lower buildings | `halls.js` | outside only |
| props | `props.js`, `nightlights.js` | lamps, benches, booths, cars; the lamps' light |
| plants | `planting.js`, `trees.js` | ~3,400 trees, scrub |
| city | `city.js`, `landmarks.js` | houses, gardens, lights; tanks, slabs, towers, halls |
| people | `visitors.js` | the shared people library |
| shared | `shared.js`, `tex.js`, `kit.js` | materials, textures, the solid builder |
| map | `sitemap.js` | the site map |

Explore mode covers the upper park (about 380 × 380 m): the gardens, the stairs, the square, the promenade, the memorial (inside too).

## Day and night
By day the plain's dry haze pales the city with distance. By night the memorial's terrace is lit orange, its arches violet-white and its dome
gold, as in `night-memorial-lit.jpg`; road lamps throw warm pools, the promenade's lamps white ones; the city shows orange main streets,
whiter lanes and scattered windows. Stars and moon from the shared sky.

## Eras
`today` only.

## Known gaps
- The city is generated from a 16 m cell map: right extent, grain and landmarks, not each real house. The towers' distance is estimated.
- The lower halls, the restaurant and the prayer house are outsides only and seen from afar; the west pool garden, the long pool
  and the eastern orchards are on the map but not built.
- The boards on the memorial and the terrace are plain (their text cannot be read in the photos found).
- The number and size of the upper garden's terraces and the pavilion's inside are estimates.
- Ground far from the paths has scrub but no small plants; the Se-Qolleh rocks are terrain only.
- Only two night photos were found.

## Frame time
Measured on 22 Dec 2026 at 2560×1600 while the machine was shared with other work (load 15-120), so only the fastest of 120 frames mean
anything: **12-13 ms by day and 11-14 by night**, against 9.3-9.9 ms for Damavand in the same minutes (Damavand is ~8 ms on a quiet preview
machine), so about 10 ms here: at the 10 ms limit and over the ~6 ms aim. ~2.7 million triangles in ~440 draws; the trees, the city and the
land cost about 3 ms each. To do: measure on a quiet machine, then lighten the trees and the city further. Scene build ~1.1 s.

## History of the place
The park was planted on the bare slopes of Se-Qolleh mountain west of the city as a forest park; today it covers
about 800 ha, of which about 60 ha are laid out for visitors (kojaro park page, SOURCES.md). The city below takes its
name from the tomb of the Sufi Qutb al-Din Haydar, who died there in 618 AH (1221): *Torbat* means "burial place"
([Wikipedia: Torbat-e Heydarieh](https://en.wikipedia.org/wiki/Torbat-e_Heydarieh);
[Persian Wikipedia: قطب‌الدین حیدر](https://fa.wikipedia.org/wiki/%D9%82%D8%B7%D8%A8%E2%80%8C%D8%A7%D9%84%D8%AF%DB%8C%D9%86_%D8%AD%DB%8C%D8%AF%D8%B1)).
In early times the town was called Zaveh; it became a city after the Safavid period, and before the Second World War
foreign consulates stood in its Bagh-e Soltani quarter (Wikipedia, same page). It lies about 175 km from Mashhad.

## Files here
- `SOURCES.md`: every reference image, and the data used (SRTM, imagery looked at, OSM looked at).
  `refs/`: the local copies (git-ignored; `node tools/fetch-refs.mjs pishkuh`).
- `NOTES.md`: measured facts and proportions with their sources.
- `CHANGELOG.md`: one entry per round of work. `briefs/`: the task brief and build log. `reviews/`: none yet.

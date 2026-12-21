# «پیشکوه» — Pishkuh

- **Persian / English:** «پیشکوه» / Pishkuh (as in `src/places.js`); city «تربت حیدریه» / Torbat-e Heydarieh
- **Province / country:** Razavi Khorasan («خراسان رضوی»), Iran; county Torbat-e Heydarieh
- **Scene:** `src/scenes/pishkuh.js`, parts in `src/scenes/pishkuh/`
- **Live:** https://orapom.github.io/iran-scenes/pishkuh/ (once published)
- **State:** built (first round, 22 Dec 2026), waiting for review

## What it is
Pishkuh is the planted forest park on the slopes of Se-Qolleh mountain at the western edge of Torbat-e Heydarieh:
about 800 ha of Eldar pines, cypresses and young broadleaves, with roads, a water stair, lawns, a hiker-statue square
at its foot and, on a walled knoll, the gold-domed memorial kiosk. From its upper roads the whole city lies spread on
its plain to the east, with the mountains beyond.

«پیشکوه» پارک جنگلی کاشته‌شده بر دامنه کوه سه‌قله در لبه غربی تربت حیدریه است: نزدیک ۸۰۰ هکتار کاج الدار، سرو و
درختان جوان، با جاده‌ها، آبنمای پلکانی، چمن‌ها، میدان مجسمه کوهنورد در پایین و یادمان گنبد طلایی بر تپه‌ای دیواردار.
از جاده‌های بالای پارک همه شهر در دشت شرقی پیداست و کوه‌ها پشت آن.

## The viewpoint and why
The owner's view: from high on the slope, over the park to the city. The camera stands where the classic photographs
of the park are taken (`day-classic-wide-isna.jpg`, `day-classic-memorial-tele.jpg`): the lookout on the upper park
road at **35.26983 N, 59.18516 E, ground 1482.5 m** (eye 1.7 m above), found by lining up the memorial, the octagonal
pavilion and the road bend of those photos on satellite imagery, and checked on OpenStreetMap. It looks ENE (heading
63.3°), 2° down, vertical field of view 19°: the young trees and the water stair below the lookout, the roads with
their lamps, the dense pine stand, the memorial on its knoll 360 m away and ~52 m lower, the city from 0.5 to 10 km,
the plain and the ridges 20–30 km off. The lens is a little wider than the telephoto photos so that the sun by day and
the moon by night stand fully in the frame (the engine keeps them at least 6° up).

The pin in `src/places.js` (35.235, 59.26) is about 5 km off; the park is at about **35.270 N, 59.186 E** (NOTES.md).

## How it is built
| Part | File(s) | How |
|---|---|---|
| terrain | `src/scenes/pishkuh/data.js`, `grid.js` | SRTM heights (public Terrarium tiles) at three spacings: 8 m around the park, 60 m under the city, 600 m out to 60 km; earth's curve with refraction |
| near ground | `land.js`, `tex.js` | a polar mesh around the eye (1.5 m to 1.35 km), soil, rock, litter and lawn painted by slope and planting; the memorial knoll shaped (two walled steps) since SRTM misses it |
| city ground | `land.js` | the 60 m grid painted from the city's 16 m cell map (streets, yards, gardens) |
| city | `city.js`, cell map in `data.js` | ~45,500 instanced buildings, one per built 16 m cell of the own classification of satellite imagery, turned to the local street grid; 1–3 storeys mostly, 4–6 storey blocks among them, towers in the north-west; facades with windows drawn in the shader; garden and boulevard trees; ~16,000 night lights |
| memorial and park | `park.js`, `site.js` | the kiosk (8 piers, ogee-arched white shells with grey ribs, gold onion dome), the oval terrace and walls, hedges, the octagonal pavilion, asphalt roads with kerbs, the roundabout, lamps, the water stair, rocks; all placed from satellite measurements (`site.js`) |
| trees | `trees.js` (from the Alamut scene's tree maker, with pine, cypress and juniper crowns) | ~1,100 planted trees and 300 shrubs by stand: Eldar pines, Arizona cypresses, junipers, ash and bushes |
| scene | `src/scenes/pishkuh.js` | camera, materials, sun light with shadows near the eye, fog, day/night colours |

## Day and night
By day the hazy grey-beige light of the plain. By night the moonlight is dim, the city shows sodium-orange main
streets, whiter lanes and warm windows; the park's lamps light pools on the roads; the memorial is floodlit warm white
and its dome glows, as in `night-memorial-lit.jpg`. Stars and the moon from the shared sky.

## Eras
`today` only.

## Known gaps
- The city is boxes from a cell map: right extent and grain, but not the real individual buildings, landmarks (the
  white industrial halls, the blue roofs) or the tree-lined street corridors as seen in the photos.
- The open slope between the knoll and the first houses is bare where the photos show more trees and scattered houses.
- The far mountains come from the 600 m grid and are smoother than the rugged ridges in the photos.
- The memorial's boards, flags and the banner are left out (no confirmed text).
- Only two night photos were found; the night city pattern follows the street cells, not night photos.

## Frame time
Measured headless at 2560×1600 on a shared, busy machine: 11–17 ms day and night, about 1.1–1.3× Damavand measured
side by side (Damavand ~8 ms on the preview machine, so ~9–10 ms here); phone 375×812: ~10 ms. Start-up 1.5–2.3 s
on the busy machine (the scene's own build ~1.15 s).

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

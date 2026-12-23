# «مسجدالنبی (ص)» — The Prophet's Mosque

- **Persian / English:** «مسجدالنبی (ص)» / The Prophet's Mosque (as in `src/places.js`); city «مدینه» / Medina
- **Province / country:** outside Iran; Saudi Arabia (`SA` in `src/places.js`)
- **Scene:** `src/scenes/prophets-mosque.js` and its parts in `src/scenes/prophets-mosque/`
- **Live:** https://orapom.github.io/iran-scenes/prophets-mosque/
- **State:** live; the exterior rebuilt from measured photos on 22 Dec 2026.

## What it is
The Prophet's Mosque in Medina was founded by the Prophet in 622, after the Hijra, and is the second holiest mosque of Islam after the Masjid al-Haram. The Green Dome in its south-east corner stands over the chamber where the Prophet is buried. Most of the mosque today comes from the Saudi enlargements; its courtyards are shaded by 250 great umbrellas that open and close.

مسجدالنبی در مدینه را پیامبر اسلام در سال ۶۲۲ میلادی، پس از هجرت، بنا نهاد و پس از مسجدالحرام دومین مسجد مقدس اسلام است. گنبد سبز در گوشه جنوب خاوری آن بر حجره‌ای است که پیامبر در آن به خاک سپرده شده است. بیشتر مسجد امروز از گسترش‌های سعودی است و ۲۵۰ چتر بزرگ تاشو بر صحن‌های آن سایه می‌اندازند.

## The viewpoint and why
The southern courtyard, ~97 m in front of the Ottoman qibla wall, eye height 1.6 m, looking north (heading 0) a little
up: the view of most photos of the mosque (`day02`, `day09`, `day10`, `night04`, `night06` in SOURCES.md). The
portico is square on, the White Dome, the Green Dome and the main minaret stand on the right half, the Bab as-Salam
minaret on the left, the Saudi minarets beyond, the lamp columns and barriers in front and the umbrellas to either side.
Camera (19, 1.6, 82) → (14, 17.5, −30), fov 46° (23 Dec 2026: moved 13 m east, onto the line `day02` was taken from, when the lamps got their true places). On a portrait phone the view moves 5 m east and 18 m back with a 54°
lens, aimed between the White Dome and the main minaret, as the upright photos (`tasnim15`, `tasnim17`) frame it.

## How it is built
The mosque and Al-Baqi are one world, put together in `src/scenes/medina/`: see "One scene with the mosque" in
`places/baqi/README.md`, which leads its records. The mosque's own parts, in `src/scenes/prophets-mosque/`:

The whole precinct at true scale on the OSM plan (NOTES.md#plan), one thing per file, each with `meta` and a `build`
for the part viewer:

| Part | File | How |
|---|---|---|
| plans | `plan.js`, `plan-halls.js` | OSM positions of outline, domes and minarets; measured heights; every column of the old hall; the 6 m grid, sliding domes, courts and gates of the Saudi halls |
| materials | `surface.js` (outside), `surface-in.js` (inside), `noise.js` | one shader each, a kind per vertex; outside with floodlight by tier at night, inside lamp-lit day and night |
| shared shapes | `kit.js` | corbels, parapets, rails, merlons, finials |
| south front, east wall | `facade.js` | portico of 21 arches, two-plane upper wall, the slanting east wall with its gates |
| west side | `west-side.js`, `bab-salam.js` | high wall with great arches, doors 2 and 3, the gate house of Bab as-Salam |
| inner court | `court-front.js`, `court-mast.js`, `carpets.js` | the red arcade front, the slim white umbrella columns, the carpets in and outside the courts |
| roofs | `roof.js`, `saudi-roof.js` | small domes over the old hall's bays; prayer deck, 27 sliding domes, court parapets |
| domes | `green-dome.js`, `white-dome.js` | traced profiles, seamed lead, windows, gilded finials |
| minarets | `minaret-raisiyya.js`, `minaret-salam.js`, `minaret-saudi.js`, `minarets.js` | three drawings, placed ten times |
| Saudi walls and gates | `saudi-walls.js` | bays with ablaq lattice windows in pale and rose panels |
| Saudi gates | `saudi-gate.js` | 19 porches of arches on columns under green hoods |
| single doors, moving stairs | `saudi-door.js`, `escalator.js` | 16 doorways of one arch; six runs from the halls up to the deck |
| courts' houses | `stair-pavilion.js` | 36 open marble pavilions; the stairs go down 5.1 m to closed doors |
| red-roofed buildings | `red-buildings.js` | six, with bridges and glass houses, outside only |
| small mosques, plaza | `../medina/nearby/*.js` | Ghamamah, Abu Bakr, Ali, Dhu al-Nurayn, outside only |
| streets, trees | `../medina/streets.js`, `roads-data.js`, `trees.js` | real street lines from OSM; the patterned way in the south |
| old hall inside | `old-hall.js`, `qibla-wall.js`, `mihrab.js`, `minbar.js`, `chamber.js`, `muezzin-platform.js` | the hall put together; qibla wall, mihrabs, minbar, platforms; the chamber's screen from outside only |
| its repeated pieces | `old/layout.js`, `old/column.js`, `old/capital.js`, `old/vault.js`, `old/tie-beam.js`, `old/chandelier.js`, `old/lantern.js`, `old/fan.js`, `old/bookshelf.js`, `old/rawdah-gate.js`, `old/pieces.js`, `old/lod.js` | where each stands; full near by, light afar, only those in view |
| its materials | `old/surface.js`, `old/light-map.js`, `old/sheets.js`, `old/canvas.js`, `old/paint-*.js`, `old/rows.js`, `old/cuts.js` | one shader; tiles, domes, carpets, marble, brass painted in code and loaded only within about 28 m of the hall |
| its worshippers | `old/worshippers.js` | 78 people sitting, praying or walking on ways tried out beforehand |
| Saudi halls inside | `hall-bay.js`, `halls.js`, `inside.js` | ~2300 columns, ablaq arches, coffers, dome wells, chandeliers; near bays fine, far ones simple, only those in view |
| court | `floor.js`, `lamps.js`, `lamp-glow.js`, `umbrellas.js`, `umbrella-shape.js`, `barriers.js` | reflecting marble in panels, lamps, all 244 umbrellas (full near, light far) that fold at dusk, barriers |
| fence and gates | `fence.js` | the metal fence round the courts, 50 gate points, gate houses |
| round about | `../medina/open-land.js`, `../medina/east-site.js`, `../medina/west-masts.js` | the open ground and the western court's paving; the eastern enlargement's unfinished frame (Sept 2025) |
| city | `city.js`, `osm.js`, `../medina/city-plan.js` | the shop, the ground, a ring of made-up blocks for the skyline, none on a real street |
| hotels | `../medina/hotels.js` | five types from photos at the OSM footprints: arcades, bays, recesses, portals, set-back floors, roof plant |
| visitors and pigeons | `life.js`, `../medina/strollers.js` | shared libraries; small, far, no faces; walks that touch nothing |

Walkable: the whole precinct, on through the gate into Al-Baqi, through every gate into both halls, the courts and the old hall; the roof is a floor of
its own. Walls, columns, screens and furniture stop you; the chamber cannot be entered.

## Day and night
The real sky over Medina (src/lib/sky.js); the sun light comes from the sun's true direction (turned a little west near noon), so the south front is
lit as in the photos. Night: warm floodlight on the walls, the minarets lit bright to the top with green light rings,
the Bab as-Salam spire green, the domes lit from the roof, lanterns burning, pools of light on the marble, and the
polished paving mirroring all of it (night01, night04, night06). The umbrellas open once the sun is 8° up and fold in
the evening.

## Eras
`today` only.

## Known gaps
- Visitors who walk cast no real shadow, only a soft patch at their feet; those who stand do. The CHANGELOG lists the Codex findings still open.
- No inscriptions: in the old hall every band and board that carries one is a plain ground of its true size (NOTES.md#old-hall-texts); outside they are plain scrolls.
- The first (1951-55) enlargement is drawn with the second one's columns and arches; its own differ.
- The doors' places are read from the visitors' map (+/-3 m), not surveyed; all 16 single doorways share one guessed look. Hall grid and heights inside are read from photos.
- The upper rooms, stairs, minaret interiors, basement and service rooms are not built.
- In the old hall the side walls' lining, the columns north of the chamber and the exact place of each lamp are guesses; the vault under the White Dome is flattened; one drawing serves all three mihrabs; the green medallions on the chamber's screen are left out (NOTES.md#old-hall-inside).
- Below the pavilions' stairs nothing is built (washrooms, car park); the stairs' and escalators' own looks are guesses. The red-roofed buildings and the small mosques are outsides only; the Umar mosque is missing; the shop is a plain box.
- All 19 big Saudi gates share one drawing, its three arches a guess. The sliding domes and outer walls may stand up to 1.7 m too far east (NOTES.md#old-block).
- The eastern enlargement's heights are estimates, its state after 26 Sept 2025 is not known.
- Beyond about 500 m the city is plain blocks; nearer, the hotels follow types seen in photos, not each its own front.
- The people come close when you walk; the opening view keeps them small and far off.

## Frame time
Opening view, GPU's own least time at 2560x1600, in one run with version 2422f13: day 5.87 ms (5.80), night 5.71 (5.75), from the air 6.6-7.3 ms
(6.8-7.5) (23 Dec 2026, stage M3b). Al-Baqi's graves are made after the first frame in slices of at most 20 ms.
Inside the halls 0.6-1.0 M triangles (measured before the merge).
Inside the old hall (23 Dec 2026, busy machine, by turns with the version before): 7.0-8.4 ms (7.0-8.3); under 6 ms is not shown yet. Its painted sheets take about 70 MB, loaded within 28 m of the hall.

## History of the place
The Prophet built the mosque in 622 after his arrival in Medina ([Wikipedia: Prophet's Mosque](https://en.wikipedia.org/wiki/Prophet%27s_Mosque)). The Umayyad caliph al-Walid I rebuilt and enlarged it in 706–707, taking in the Prophet's house, and four corner towers, the first minarets, were added then (same source). In 1279 the Mamluk sultan Qalawun put a wooden dome over the Prophet's tomb ([Wikipedia: Green Dome](https://en.wikipedia.org/wiki/Green_Dome)); Sultan Qaitbay renovated the mosque from 1474, replaced the wooden dome with a stone one in 1476 and, after a fire in 1481, rebuilt it again with the south-eastern main minaret (same sources). The present dome was built in 1818 under the Ottoman sultan Mahmud II and first painted green in 1837 (Wikipedia: Green Dome). Sultan Abdulmejid I rebuilt the mosque over thirteen years from 1849 (Wikipedia: Prophet's Mosque). The Saudi enlargements began in 1951; the largest, from 1985 to 1994, added six minarets about 104 m tall, bringing the total to ten, and in 2010 250 retractable umbrellas were set up over about 143,000 m² of the outer courtyards (same source).

## Files here
- `SOURCES.md`: every reference image (140), the OSM data and the sources used for the history. `refs/`: the local copies
  (git-ignored; `node tools/fetch-refs.mjs prophets-mosque`).
- `NOTES.md`: measured facts and proportions with their sources.
- `CHANGELOG.md`: one entry per round of work. `briefs/`: the task brief of 2026-12-15. `reviews/`: the Codex reviews.

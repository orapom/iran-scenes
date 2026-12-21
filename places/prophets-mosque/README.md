# «مسجدالنبی (ص)» — The Prophet's Mosque

- **Persian / English:** «مسجدالنبی (ص)» / The Prophet's Mosque (as in `src/places.js`); city «مدینه» / Medina
- **Province / country:** outside Iran; Saudi Arabia (`SA` in `src/places.js`)
- **Scene:** `src/scenes/prophets-mosque.js` and its parts in `src/scenes/prophets-mosque/`
- **Live:** not yet (will be https://orapom.github.io/iran-scenes/prophets-mosque/ once `built` is set)
- **State:** first full build (22 Dec 2026), not yet reviewed; `built` is not set in `src/places.js`.

## What it is
The Prophet's Mosque in Medina was founded by the Prophet in 622, after the Hijra, and is the second holiest mosque of Islam after the Masjid al-Haram. The Green Dome in its south-east corner stands over the chamber where the Prophet is buried. Most of the mosque today comes from the Saudi enlargements; its courtyards are shaded by 250 great umbrellas that open and close.

مسجدالنبی در مدینه را پیامبر اسلام در سال ۶۲۲ میلادی، پس از هجرت، بنا نهاد و پس از مسجدالحرام دومین مسجد مقدس اسلام است. گنبد سبز در گوشه جنوب خاوری آن بر حجره‌ای است که پیامبر در آن به خاک سپرده شده است. بیشتر مسجد امروز از گسترش‌های سعودی است و ۲۵۰ چتر بزرگ تاشو بر صحن‌های آن سایه می‌اندازند.

## The viewpoint and why
The southern courtyard, ~97 m in front of the Ottoman qibla wall, eye height 1.6 m, looking north (heading 0) a little
up: the view of most photos of the mosque (`day02`, `day09`, `day10`, `night04`, `night06` in SOURCES.md). The
portico is square on, the White Dome, the Green Dome and the main minaret stand on the right half, the Bab as-Salam
minaret on the left, the Saudi minarets beyond, the lamp columns and barriers in front and the umbrellas to either side.
Camera (6, 1.6, 82) → (6, 17.5, −30), fov 46°. On a portrait phone the view moves 16 m east and 18 m back with a 54°
lens, aimed between the White Dome and the main minaret, as the upright photos (`tasnim15`, `tasnim17`) frame it.

## How it is built
The whole precinct at true scale on the OSM plan (NOTES.md#plan), one thing per file, each with `meta` and a `build`
for the part viewer:

| Part | File | How |
|---|---|---|
| plan | `plan.js` | OSM positions of the outline, domes and ten minarets; the measured heights; camera; lamp and umbrella grids |
| materials | `surface.js`, `noise.js` | one procedural PBR material, a kind per vertex: cream and tan ashlar with courses and per-block tone, chevron and zigzag inlay, painted lead (seams, plates), ribbed silver sheathing, gold, lattice, granite, lantern glass, umbrella fabric, hotel fronts; each with its night floodlight |
| south front | `facade.js` | 25-bay portico (arches, columns, lattice tympana, panels, cornice, leaf merlons), tan upper wall with vents, raised bay with two windows, east and west porticoes, roof, the service box |
| Green Dome | `green-dome.js` | white octagonal base with wedge buttresses, green ledge, octagonal tier with blind arches, drum with 2 × 28 windows, pointed dome of seamed lead, gilded finial and crescent |
| White Dome | `white-dome.js` | drum with windows, ribbed silver dome, finial; the small white dome south of the Green Dome |
| minarets | `minarets.js` | three drawings from stacked sections (square shafts, corbelled balconies, octagonal and round stages, openings, bulbs, spire, finials); the Saudi one scaled for the 70 m pair |
| Saudi enlargements | `wings.js` | the OSM outline extruded to 13.6 m, two storeys of arched windows, merlons on every edge, ten gates |
| city and pavilions | `city.js` | OSM hotel footprints (heights from levels) and a ring of blocks to ~900 m; the courtyard washroom and escalator pavilions |
| paving | `floor.js` | planar reflection blended into polished white marble with joints, grey bands and maroon stars; lamp pools at night |
| lamp columns | `lamps.js` | 19 granite columns with brass lanterns (instanced) |
| umbrellas | `umbrellas.js` | 72 masts with lanterns and canopies that open by day and fold at dusk (vertex shader; shadow pass too) |
| barriers | `barriers.js` | folding green barrier panels before the portico |
| visitors and pigeons | `life.js` | `src/lib/people.js` (white thobes, black abayas; nobody within ~35 m) and `src/lib/birds.js` shrine preset |

Walkable: `explore` with the courtyard as bounds and every building, column and mast as solids.

## Day and night
The real sky over Medina (src/lib/sky.js); the sun light comes from the sun's true direction, so the south front is
lit as in the photos. Night: warm floodlight on the walls, the minarets lit bright to the top with green light rings,
the Bab as-Salam spire green, the domes lit from the roof, lanterns burning, pools of light on the marble, and the
polished paving mirroring all of it (night01, night04, night06). The umbrellas open once the sun is 8° up and fold in
the evening.

## Eras
`today` only.

## Known gaps
- No interiors yet (the prayer halls, the Rawdah, the chamber are not built; the doors are closed); the roofs are flat
  (no sliding domes on the Saudi roof).
- The two old minarets' heights (~54 m) are measured from photos, not from a survey.
- The Saudi fronts are one extruded outline with painted-in windows, not modelled bays; gates are simple.
- No inscriptions anywhere (none verified); the lattice bands carry no text.
- No searchlight beams from the minarets (night04/night06 show them).
- The far city is boxes with window patterns.

## Frame time
2560×1600 on the (shared) M3 Pro: day 7.9 ms, night 7.7 ms (minimum of three runs; single runs 8-17 ms while other
work ran); ~290k triangles, ~40 draw calls; build ~250 ms, start-up 1.0-2.0 s.

## History of the place
The Prophet built the mosque in 622 after his arrival in Medina ([Wikipedia: Prophet's Mosque](https://en.wikipedia.org/wiki/Prophet%27s_Mosque)). The Umayyad caliph al-Walid I rebuilt and enlarged it in 706–707, taking in the Prophet's house, and four corner towers, the first minarets, were added then (same source). In 1279 the Mamluk sultan Qalawun put a wooden dome over the Prophet's tomb ([Wikipedia: Green Dome](https://en.wikipedia.org/wiki/Green_Dome)); Sultan Qaitbay renovated the mosque from 1474, replaced the wooden dome with a stone one in 1476 and, after a fire in 1481, rebuilt it again with the south-eastern main minaret (same sources). The present dome was built in 1818 under the Ottoman sultan Mahmud II and first painted green in 1837 (Wikipedia: Green Dome). Sultan Abdulmejid I rebuilt the mosque over thirteen years from 1849 (Wikipedia: Prophet's Mosque). The Saudi enlargements began in 1951; the largest, from 1985 to 1994, added six minarets about 104 m tall, bringing the total to ten, and in 2010 250 retractable umbrellas were set up over about 143,000 m² of the outer courtyards (same source).

## Files here
- `SOURCES.md`: every reference image (70), the OSM data and the sources used for the history. `refs/`: the local copies
  (git-ignored; `node tools/fetch-refs.mjs prophets-mosque`).
- `NOTES.md`: measured facts and proportions with their sources.
- `CHANGELOG.md`: one entry per round of work. `briefs/`: the task brief of 2026-12-15. `reviews/`: none yet.

# «مسجدالحرام و کعبه» — Masjid al-Haram and the Kaaba

- **Persian / English:** «مسجدالحرام و کعبه» / Masjid al-Haram and the Kaaba (as in `src/places.js`); city «مکه» / Mecca
- **Province / country:** outside Iran; Saudi Arabia (`SA` in `src/places.js`)
- **Scene:** `src/scenes/masjid-al-haram.js`, parts in `src/scenes/masjid-al-haram/`
- **Live:** https://orapom.github.io/iran-scenes/masjid-al-haram/ (from 22 Dec 2026)
- **State:** the whole mosque, inside and out, walkable: the mataf and its ring, the older halls, the King Fahd and third
  expansions, the Mas'a from Safa to Marwa on three floors, the five great gates, the west and north plazas, the roof
  terrace and the Kaaba's interior.

## What it is
The Masjid al-Haram in Mecca is the holiest mosque of Islam and, today, the largest mosque in the world. At its centre stands the Kaaba, the cube-shaped stone building that sets the qibla, the direction of prayer, for Muslims everywhere; pilgrims walk around it, anticlockwise, on the open marble floor of the mataf. The oldest standing parts of the mosque are the Ottoman arcades begun in the 1570s; most of what stands today comes from the Saudi enlargements since 1955.

مسجدالحرام در مکه مقدس‌ترین مسجد جهان اسلام و امروز بزرگ‌ترین مسجد جهان است. در میانه آن کعبه، بنای سنگی مکعب‌شکل، قرار دارد که قبله مسلمانان جهان است و زائران بر کف مرمرین مطاف، خلاف جهت عقربه‌های ساعت، گرد آن طواف می‌کنند. کهن‌ترین بخش‌های برپای مسجد رواق‌های عثمانی است که از دهه ۱۵۷۰ ساخته شد و بیشتر مسجد امروز از گسترش‌های سعودی از ۱۹۵۵ به بعد است.

## The viewpoint and why
The classic view most photos take: from the roof terrace of the mataf expansion on the north-east side, across the
mataf to the Kaaba's door face, with the Maqam Ibrahim in front of it and the Hijr curving off to the right, the
Ottoman arcade and the expansion's tiers behind, the minarets at the gates and the clock tower to the south
(f02-597289, f01-327266, r17). Camera (local frame, plan.js): (81, 25.4, 7.5) looking at (0, 15.5, −3), fov 50. On a
phone (portrait) the eye rises 11 m and steps back 4 m, aimed lower, so the mataf fills the tall frame and the sun or
moon stays in it.

## How it is built
All plain three.js code; one local frame (`plan.js`) turned 34° into the world (its +x to a bearing of 56°).

| Part | File | How |
|---|---|---|
| plan | `plan.js`, `path.js` | measured sizes; the court outline grown outward for each ring, frames along it |
| materials | `mats.js`, `tex.js` | marble, kiswa weave, gold, brass, glass; procedural textures; night lamp uniform |
| Kaaba | `kaaba.js` | kiswa with belt, panels, roundels, door curtain, with their real words set in stacked thuluth ([words](notes/kiswa.md), [hand](notes/kiswa2.md)), Black Stone frame, shadharwan, roof, mizab |
| Hijr Ismail | `hijr.js`, `hijr-lantern.js` | the low marble wall with its panels and coping, three brass lanterns |
| Maqam Ibrahim | `maqam.js` | gilt case on its marble pedestal |
| mataf | `mataf.js` | white slabs laid in rings round the Kaaba, pools of light at night |
| Ottoman arcade | `ottoman.js`, `ottoman-parts.js` | warm brick and stone, marble columns, pointed arches, roundels, merlons, pointed white domes |
| mataf expansion | `ring.js`, `gallery.js`, `floodlights.js`, `rail-people.js`, `mezz-people.js`, `expansion-parts.js`, `expansion-edge.js`, shared `arcade-*.js` | about 40 broad arches with two galleries behind each, carved walls, glazed rails, roof edge with its lamps ([notes](notes/arcades.md), [fronts](notes/fronts.md)) |
| the halls | `halls/` | older halls, King Fahd and third expansions on the surveyed outlines: columns, arches, ceilings, domes, carpets, lamps, escalators, first floor and roof ([notes](notes/halls.md), [materials, relief, light](notes/halls2.md)) |
| gates and plazas | `gates/` | outer walls, five monumental gates, stair towers, bridges, west and north plazas, near buildings ([notes](notes/gates.md)) |
| the Mas'a | `masa/` | Safa, Marwa and the halls between them on three floors, the green stretch, escalators, roof and domes ([notes](notes/masa.md)) |
| Kaaba, close and inside | `kaaba-inside/` | granite, Black Stone frame, kiswa, door curtain, gold door, roof; the room with its three columns, lamps, stair ([notes](notes/kaaba-inside.md)) |
| site map | `sitemap.js` | the whole mosque floor by floor, drawn from the same surveyed outlines as the scene; 112 places to jump to |
| roundels | `sacred-name.js` | «الله» on both arcades, a fixed outline |
| section contract | `sections.js` | what each section returns; its floors joined into explore mode's `levels` |
| minarets | `minarets.js` | the gate minarets with balconies lit green at night |
| city | `city.js`, `city/` | the clock-tower complex from 162 mapped parts with working clocks, near hotels, 1,600 mapped houses (some 7,700 more invented along mapped streets), hills from SRTM elevation data ([notes](notes/city.md)) |
| pilgrims | `pilgrims.js`, `tawaf-near.js`, `crowd/` | one crowd at every distance, moved by one path in the shader: people of `src/lib/people.js` near the eye, lighter figures of the same persons beyond, so nobody changes at the hand-over ([notes](notes/crowd.md), [second pass](notes/crowd2.md)) |

Explore (`explore` in the scene): the whole site on foot (about 37 ha on the ground floor, all of it connected: mataf, halls,
Mas'a, all five gates and both plazas), the lower balcony round the mataf (6.5 m, from the map), the first floor (13.2 m), the Mas'a's floors and the roof (23.4 m) by the
escalators; flying up to 140 m. The insides are made as a visitor comes near.

## Day and night
By day the shared sky with a hard sun and shadows over the mosque. At night the mataf floor glows white under the
masts, the arcades warm, the minarets' balconies green, the city's windows lit, the gold of the kiswa catching light.

## Eras
`today` only (one state; no `eras` export).

## Known gaps
- One floor level: in reality the halls' ground floor and the plazas lie 6-7 m above the mataf; here all are at 0.
- The roundels carry the name of God (read on a photo); the kiswa carries its real words, each with a source and a photo ([notes/kiswa.md](notes/kiswa.md); Quran text: Tanzil Project, https://tanzil.net, CC BY 3.0; letter shapes drawn from the font Layla Thuluth 2.0, OFL 1.1). Still ornament: its dedication fields (they name a ruler), one line of the curtain, the gold door; the Quran bands and gate plaques of the building. The hand is a plain bold naskh, not the cloth's stacked thuluth.
- The pilgrims' faces and hair look modelled at arm's length; no umbrellas, bags, wheelchairs or children.
- The lower balcony (6.5 m) is reached from the map or by flying: its real stairs are not known; the roof edge (3.5 m) is an estimate; the real Mas'a side
  has no Ottoman arcade.
- The third expansion's mezzanines, and the footbridges from the Marwa side over the east plaza (mapped, but no photo of them
  found), are not built; its upper hall is built in the style of the
  floors below (no photo known to show it: notes/halls.md, "Upper block").
- Each section's own gaps are listed in `notes/`.
- Frame time over budget (see below).

## Frame time
22 Dec 2026, 2560x1600, `__view.frame()`, on a machine shared with other work (load 6-12): the least of 400-1000 frames each,
the best run of the day: set view 7.8 ms, King Fahd hall 5.0, Mas'a 7.3, mataf among the pilgrims 9.7, west plaza facing the gates
11.2 (7.3 looking out). Busier moments gave up to twice as much. Budget 6 ms: only the hall is inside it. The set view draws
1.91 M triangles in 292 calls; 5.6 ms of it stays even at 320x200, so it goes to triangles, not pixels, the pilgrims first (about
3 ms). 
After the fourth pass (13:07, load about 26, 24 frames a view, so rough): set view 8.7 day, 9.8 night at 1280x800; the set view then
draws fewer triangles (gallery fronts 1.88 M to 1.65 M in a like-for-like build). No proven gain in time; to be measured on a quiet machine.

## History of the place
The first enlargements of the open space around the Kaaba were made under the caliph Umar in 637 and the caliph Uthman, who added the first covered porticoes; larger ones followed under Abd Allah ibn al-Zubayr (682), the Umayyads after 692 and the Abbasid caliphs al-Mansur (754–757) and al-Mahdi (from 779) ([Wikipedia: Masjid al-Haram](https://en.wikipedia.org/wiki/Masjid_al-Haram)). In 1570 Sultan Selim II had the mosque renovated by the architect Sinan: domes replaced the flat roof, and the columns of that work are the oldest features of the present mosque (same source; `src/places.js` gives 1571–1577). Floods in 1621 and 1629 badly damaged the Kaaba and the mosque, and both were rebuilt under Murad IV, the Kaaba with granite from Mecca (same source; [Wikipedia: Kaaba](https://en.wikipedia.org/wiki/Kaaba), which gives the rebuilding as 1627 after a flood in 1626). That Ottoman mosque stood largely unchanged for nearly three centuries. The first Saudi enlargement (1955–1976) removed many Ottoman features; a second under King Fahd, and a third announced in 2008, enlarged it greatly (Wikipedia: Masjid al-Haram). The mataf has been enlarged in several levels for the growing numbers of pilgrims (same source).

## Files here
- `SOURCES.md`: every reference image (none yet), and the sources used for the history. `refs/`: the local copies
  (git-ignored; `node tools/fetch-refs.mjs masjid-al-haram`).
- `NOTES.md`: measured facts and proportions with their sources.
- `CHANGELOG.md`: one entry per round of work. `briefs/`: the task briefs (2026-12-15, the first builder's of 2026-12-22)
  and its progress log. `reviews/`: Codex reviews.

# «مسجدالحرام و کعبه» — Masjid al-Haram and the Kaaba

- **Persian / English:** «مسجدالحرام و کعبه» / Masjid al-Haram and the Kaaba (as in `src/places.js`); city «مکه» / Mecca
- **Province / country:** outside Iran; Saudi Arabia (`SA` in `src/places.js`)
- **Scene:** `src/scenes/masjid-al-haram.js`, parts in `src/scenes/masjid-al-haram/`
- **Live:** https://orapom.github.io/iran-scenes/masjid-al-haram/ (from 22 Dec 2026)
- **State:** first pass: the mataf and its ring (Kaaba, Hijr, Maqam, mataf floor, Ottoman arcade, the mataf expansion,
  minarets, the city and mountains) in one view, walkable on the mataf floor, with pilgrims. Not yet the whole mosque.

## What it is
The Masjid al-Haram in Mecca is the holiest mosque of Islam and, today, the largest mosque in the world. At its centre stands the Kaaba, the cube-shaped stone building that sets the qibla, the direction of prayer, for Muslims everywhere; pilgrims walk around it, anticlockwise, on the open marble floor of the mataf. The oldest standing parts of the mosque are the Ottoman arcades begun in the 1570s; most of what stands today comes from the Saudi enlargements since 1955.

مسجدالحرام در مکه مقدس‌ترین مسجد جهان اسلام و امروز بزرگ‌ترین مسجد جهان است. در میانه آن کعبه، بنای سنگی مکعب‌شکل، قرار دارد که قبله مسلمانان جهان است و زائران بر کف مرمرین مطاف، خلاف جهت عقربه‌های ساعت، گرد آن طواف می‌کنند. کهن‌ترین بخش‌های برپای مسجد رواق‌های عثمانی است که از دهه ۱۵۷۰ ساخته شد و بیشتر مسجد امروز از گسترش‌های سعودی از ۱۹۵۵ به بعد است.

## The viewpoint and why
The classic view most photos take: from the roof terrace of the mataf expansion on the north-east side, across the
mataf to the Kaaba's door face, with the Maqam Ibrahim in front of it and the Hijr curving off to the right, the
Ottoman arcade and the expansion's tiers behind, the minarets at the gates and the clock tower to the south
(f02-597289, f01-327266, r17). Camera (local frame, plan.js): (67, 25.4, 7.5) looking at (0, 15.5, −3), fov 50. On a
phone (portrait) the eye rises 11 m and steps back 4 m, aimed lower, so the mataf fills the tall frame and the sun or
moon stays in it.

## How it is built
All plain three.js code; one local frame (`plan.js`) turned 40° into the world.

| Part | File | How |
|---|---|---|
| plan | `plan.js`, `path.js` | measured sizes; the court outline grown outward for each ring, frames along it |
| materials | `mats.js`, `tex.js` | marble, kiswa weave, gold, brass, glass; procedural textures; night lamp uniform |
| Kaaba | `kaaba.js` | kiswa with belt, panels, roundels, door curtain (ornament only, no text), Black Stone frame, shadharwan, roof, mizab |
| Hijr Ismail | `hijr.js` | the low marble wall, its curve from plan.js |
| Maqam Ibrahim | `maqam.js` | gilt case on its marble pedestal |
| mataf | `mataf.js` | polished marble floor shader, floodlit at night; brass lamp posts |
| Ottoman arcade | `ottoman.js` | instanced arches, columns and small domes along the court |
| mataf expansion | `ring.js` | storeys of arches, balustrades, roof terrace, light masts, the halls beyond |
| minarets | `minarets.js` | the gate minarets with balconies lit green at night |
| city | `city.js` | the clock-tower complex, hotel towers, blocks, mountains; windows lit at night |
| far pilgrims | `pilgrims.js` | 20,000 cheap instanced figures circling in lanes (shader), people standing in the Hijr and on the floors |
| near pilgrims | `tawaf-near.js` | while a visitor walks on the mataf: 520 people from `src/lib/people.js` (`haram` palette: ihram, abayas) round them, circling anticlockwise; the far figures are hidden inside that bubble |

Explore (`explore` in the scene): walk on the mataf floor inside the expansion's court face; the Kaaba, Hijr, Maqam and
arcade are solid; flying up to 140 m.

## Day and night
By day the shared sky with a hard sun and shadows over the mosque. At night the mataf floor glows white under the
masts, the arcades warm, the minarets' balconies green, the city's windows lit, the gold of the kiswa catching light.

## Eras
`today` only (one state; no `eras` export).

## Known gaps
- Only the mataf and its ring: the King Fahd and the third expansions' halls, their interiors (prayer halls with
  lanterns and chandeliers, g01-094830, h02-362518), the Mas'a (Safa and Marwa), the gates and plazas are not built,
  and none of the expansion's floors or roof can be walked on yet; no site map in the scene yet.
- Kaaba: no interior; the kiswa's embroidered bands carry ornament, not the real text (needs verified text); the roof
  reads dark at night.
- Minarets: count, places and heights not yet checked one by one against a plan.
- People: the cheap far figures are crude up close (the near bubble hides them only within 13 m of a walking visitor);
  the people standing in the Hijr are cheap figures; the library's ihram covers both shoulders.
- City: boxy blocks; the clock tower simplified; the mountains faceted.
- Frame time over budget (see below).

## Frame time
Not reliable this pass: the machine was running at a load average of about 77. Measured with `__view.frame()`
(1024×768): set view about 8 ms; walking on the mataf among the near pilgrims 9–13 ms; `shot.mjs` at 2560×1600 about
9 ms. Over the 6 ms budget: the 20,000 far figures, the 4096 shadow map and the near bubble's detailed people are the
first things to cut.

## History of the place
The first enlargements of the open space around the Kaaba were made under the caliph Umar in 637 and the caliph Uthman, who added the first covered porticoes; larger ones followed under Abd Allah ibn al-Zubayr (682), the Umayyads after 692 and the Abbasid caliphs al-Mansur (754–757) and al-Mahdi (from 779) ([Wikipedia: Masjid al-Haram](https://en.wikipedia.org/wiki/Masjid_al-Haram)). In 1570 Sultan Selim II had the mosque renovated by the architect Sinan: domes replaced the flat roof, and the columns of that work are the oldest features of the present mosque (same source; `src/places.js` gives 1571–1577). Floods in 1621 and 1629 badly damaged the Kaaba and the mosque, and both were rebuilt under Murad IV, the Kaaba with granite from Mecca (same source; [Wikipedia: Kaaba](https://en.wikipedia.org/wiki/Kaaba), which gives the rebuilding as 1627 after a flood in 1626). That Ottoman mosque stood largely unchanged for nearly three centuries. The first Saudi enlargement (1955–1976) removed many Ottoman features; a second under King Fahd, and a third announced in 2008, enlarged it greatly (Wikipedia: Masjid al-Haram). The mataf has been enlarged in several levels for the growing numbers of pilgrims (same source).

## Files here
- `SOURCES.md`: every reference image (none yet), and the sources used for the history. `refs/`: the local copies
  (git-ignored; `node tools/fetch-refs.mjs masjid-al-haram`).
- `NOTES.md`: measured facts and proportions with their sources.
- `CHANGELOG.md`: one entry per round of work. `briefs/`: the task briefs (2026-12-15, the first builder's of 2026-12-22)
  and its progress log. `reviews/`: Codex reviews.

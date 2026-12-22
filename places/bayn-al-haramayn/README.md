# «بین‌الحرمین» — Bayn al-Haramayn

- **Persian / English:** «بین‌الحرمین» / Bayn al-Haramayn
- **Province / country:** outside Iran: Karbala, Iraq
- **Scene:** `src/scenes/bayn-al-haramayn.js`, parts in `src/scenes/bayn-al-haramayn/`
- **Live:** /bayn-al-haramayn/ (first version, 22 Dec 2026)
- **State:** the plaza, the outside of both shrines, the town; inside the Husayn shrine three gate passages, the roofed court, the tarma, the gold iwan, the four riwaqs and the tomb chamber with the zarih

## What it is
The plaza between the shrines of Imam Husayn and al-Abbas in Karbala, about 378 m from dome to dome, with both shrines and the streets around them: one walkable place.

میدان میان حرم امام حسین (ع) و حرم حضرت عباس (ع) در کربلا، همراه با هر دو حرم و خیابان‌های اطراف، به‌صورت یک مکان یکپارچه و قابل گشت.

## The viewpoint and why
Chosen by the owner, 22 Dec 2026: eye level on the plaza, looking to the Imam Husayn shrine (reference photo `p02`; its camera is only roughly solved, to be redone from a better photo). The high view to al-Abbas (`p45`) is the alternative, reachable in explore mode.

## How it is built
| Part | File(s) | How |
|---|---|---|
| outlines, levels | `make-plan.mjs`, `plan-data.js`, `plan.js`, `plaza-plan.js` | from OpenStreetMap and the satellite picture; assumed values are marked |
| both shrines, outside | `facade.js`, `shrine-shell.js`, `shrine-wall.js`, `front-*.js`, `abbas-tiles.js`, `gate-sign.js`, `dome.js`, `minaret.js`, `roof.js` | bays and gates from photos on the plaza side, a simpler repeated bay elsewhere; tiles drawn in code |
| Husayn front, second pass | `shuhada.js`, `niche.js`, `husayn-tiles.js`, `flag.js`, `mast-sign.js` | the face of Bab al-Shuhada, a bay's recess, their tiles, the red flag, the masts' number plates |
| plaza | `ground.js`, `palm.js`, `rib.js`, `lamp.js`, `canopy.js`, `rows.js` and others | seven lozenges, four palm rows, ribs, masts, stalls, two long halls |
| inside the Husayn shrine | `husayn-inside/` (`index.js` puts it together; `plan.js`, `light.js`, `sheets.js`, `mats.js` shared; one file per part) | from photos ho01-ho15, ho78-ho101 and the map; own light, built after the first frame, drawn only where seen |
| people, birds | `people.js`, `birds.js` | from the shared libraries |
| town | `massing.js` and the city files | blocks between the real streets; every single house is assumed |
| site map | `sitemap.js` | OpenStreetMap contributors, ODbL 1.0 |

## Day and night
The sun stands at its true position (owner, 22 Dec 2026), an exception to the rule that sun and moon stay in the frame: the scene opens at 08:30 with the front sunlit, as in photo `p02`.

At night: green ribs, cold white masts, gold lit from below, green windows, al-Abbas washed green, from the night photos.

## Eras
`today` only.

## Known gaps
In the Husayn shrine: its seven other gates (closed), al-Madhbah's room, true forms of the north and east sides (plain, assumed); the whole inside of the al-Abbas shrine; the Qur'an bands (a plain flower vine stands in until each text is read and sourced); three gate signs; the sides away from the plaza, Tall al-Zaynabiyya and the Camp are simplified or assumed; long shadows and reflections of people. See CHANGELOG.md.

## Frame time
GPU at 2560x1600, last build, least of the frames: 5.3 ms by day, 5.4-5.5 ms at night; medians 7.1 ms and more under heavy load, so the 6 ms limit is not proven by the median (22 Dec 2026; to be measured on an idle machine).

## History of the place
Dated and sourced in NOTES.md, under the plaza.

## Files here
`SOURCES.md`, `NOTES.md`, `CHANGELOG.md`, `briefs/` (research and base briefs), `refs/` (local images).

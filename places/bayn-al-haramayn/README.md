# «بین‌الحرمین» — Bayn al-Haramayn

- **Persian / English:** «بین‌الحرمین» / Bayn al-Haramayn
- **Province / country:** outside Iran: Karbala, Iraq
- **Scene:** `src/scenes/bayn-al-haramayn.js`, parts in `src/scenes/bayn-al-haramayn/`
- **Live:** /bayn-al-haramayn/ (first version, 22 Dec 2026)
- **State:** first version: the plaza, the outside of both shrines and the town; no insides yet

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
| plaza | `ground.js`, `palm.js`, `rib.js`, `lamp.js`, `canopy.js`, `rows.js` and others | seven lozenges, four palm rows, ribs, masts, stalls, two long halls |
| people, birds | `people.js`, `birds.js` | from the shared libraries |
| town | `massing.js` and the city files | blocks between the real streets; every single house is assumed |
| site map | `sitemap.js` | OpenStreetMap contributors, ODbL 1.0 |

## Day and night
The sun stands at its true position (owner, 22 Dec 2026), an exception to the rule that sun and moon stay in the frame: the scene opens at 08:30 with the front sunlit, as in photo `p02`.

At night: green ribs, cold white masts, gold lit from below, green windows, al-Abbas washed green, from the night photos.

## Eras
`today` only.

## Known gaps
Both insides (courts, halls, tomb chambers); the Qur'an bands (a plain flower vine stands in until each text is read and sourced); three gate signs; the sides away from the plaza, Tall al-Zaynabiyya and the Camp are simplified or assumed; long shadows and reflections of people. See CHANGELOG.md.

## Frame time
GPU, median, at 2560x1600: 5.2 ms by day, 5.7-7.8 ms at night (22 Dec 2026, on a very busy machine; to be measured again).

## History of the place
Dated and sourced in NOTES.md, under the plaza.

## Files here
`SOURCES.md`, `NOTES.md`, `CHANGELOG.md`, `briefs/` (research and base briefs), `refs/` (local images).

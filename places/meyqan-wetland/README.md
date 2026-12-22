# «تالاب میقان» — Meyqan Wetland

- **Persian / English:** «تالاب میقان» / Meyqan Wetland (as in `src/places.js`); city «اراک» / Arak
- **Province / country:** Markazi («مرکزی»), Iran; county Arak
- **Scene:** `src/scenes/meyqan-wetland.js` (placeholder); no parts folder `src/scenes/meyqan-wetland/` yet
- **Live:** not yet (will be https://orapom.github.io/iran-scenes/meyqan-wetland/ once built)
- **State:** not started. Only the shared placeholder scene file exists, untracked in git; `built` is not set in
  `src/places.js`.

## What it is
Meyqan is a seasonal salt lake in a closed basin about 15 km north-east of Arak, at about 1,700 m. In wet years it holds shallow salty water, up to about 1.4 m deep, with three islands; in dry years much of it turns to salt flat. It is known for the thousands of common cranes that winter there, for its salt-loving plants and brine shrimp, and for a large sodium-sulphate deposit.

تالاب میقان دریاچه‌ای فصلی و شور در حوضه‌ای بسته، حدود ۱۵ کیلومتری شمال خاوری اراک و در ارتفاع حدود ۱۷۰۰ متری است. در سال‌های پرباران آب کم‌ژرفا و شور (تا حدود ۱٫۴ متر) با سه جزیره دارد و در سال‌های خشک بیشترش به کویر نمکی بدل می‌شود. میقان به خاطر هزاران درنای معمولی که زمستان را در آن می‌گذرانند، گیاهان شورپسند و آرتمیا شناخته می‌شود.

## The viewpoint and why
Not chosen yet. The brief (`briefs/2026-12-15-task.md`) asks for the classic viewpoint most photos use: shallow salty water, white salt islands, reeds, thousands of common cranes in winter and snowy mountains behind. "Cranes are the soul of the scene": true anatomy, standing, feeding, some flying in lines. No reference photos have been collected yet.

The placeholder camera (generic, not of the place): position (0, 2, 10), looking at (0, 4, −40), fov 42°.

## How it is built
Nothing of the place is built. What exists:

| Part | File(s) | How |
|---|---|---|
| placeholder | `src/scenes/meyqan-wetland.js` | one flat 400 × 400 m `PlaneGeometry`, `MeshStandardMaterial` `#8a7f6a`, roughness 1, under the shared sky; camera (0, 2, 10) looking at (0, 4, −40), fov 42°; empty `label`, `flock`, `update` and `applyColors`; no `eras` export |
| loader | `src/view.js` (`LOADERS`) | `'meyqan-wetland'` entry, in the working tree only, not committed |

Rules for the build (repo standards for nature): terrain from elevation data, the dataset named in SOURCES.md; plants, birds and fish named and sourced; the sky from `src/lib/sky.js`. Cranes from `src/lib/birds.js` (a crane preset is to be added to the library if missing). The brief's method: at least 40 photos (most not from Commons, day and night, wide and close), measure proportions and colours from the best day and night photo before modelling, build, log and fix the 10 biggest differences, compare again; the sun and moon fully in frame on desktop and phone.

## Day and night
Only the shared sky over the flat placeholder. Planned: moonlight on water and salt, the city's glow towards Arak if photos show it (to be checked).

## Eras
`today` only (one state; no `eras` export).

## Known gaps
Everything: viewpoint, basin terrain, water and salt, reeds, cranes, mountains, night, the Persian `label`. No reference photos yet; `ref` in `src/places.js` is the Commons category `Meyqan_Lake` (not yet looked through).

## Frame time
Not measured yet.

## History of the place
Meyqan lies in a closed, fault-bounded basin; Persian Wikipedia dates the basin's formation by plate movements to the Paleocene ([Persian Wikipedia: تالاب میقان](https://fa.wikipedia.org/wiki/%D8%AA%D8%A7%D9%84%D8%A7%D8%A8_%D9%85%DB%8C%D9%82%D8%A7%D9%86)), while cores show over 100 m of Quaternary fill whose upper part is Late Pleistocene to Holocene ([a study of the basin sediments](https://link.springer.com/article/10.1007/s13146-012-0119-0)); the map gives "Quaternary" with low confidence (`src/places.js`). The lake is fed by rain and three rivers, the Qareh Kahriz, the Farahan and the Shahrab, and by Arak's treated wastewater (Persian Wikipedia). It covers about 25,000 ha with its salt flat and the plains around (same source). Salt layers and buried salt domes underlie the basin, and it holds the country's largest sodium-sulphate deposit, which is mined (same source). Large numbers of migrating birds winter there, the common crane above all, which makes the wetland important for the species in Iran; its plants are mostly halophytes, and brine shrimp and salt-water algae live in it (same source). Photos are gathered in the Commons category [Meyqan Lake](https://commons.wikimedia.org/wiki/Category:Meyqan_Lake).

## Files here
- `SOURCES.md`: every reference image (none yet), and the sources used for the history. `refs/`: the local copies
  (git-ignored; `node tools/fetch-refs.mjs meyqan-wetland`).
- `NOTES.md`: measured facts and proportions with their sources.
- `CHANGELOG.md`: one entry per round of work. `briefs/`: the task brief of 2026-12-15. `reviews/`: none yet.

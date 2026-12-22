# «کوه‌های مریخی» — Martian Mountains

- **Persian / English:** «کوه‌های مریخی» / Martian Mountains (as in `src/places.js`); city «چابهار» / Chabahar
- **Province / country:** Sistan and Baluchestan («سیستان و بلوچستان»), Iran; county Chabahar
- **Scene:** `src/scenes/martian-mountains.js` (placeholder); no parts folder `src/scenes/martian-mountains/` yet
- **Live:** not yet (will be https://orapom.github.io/iran-scenes/martian-mountains/ once built)
- **State:** not started. Only the shared placeholder scene file exists, untracked in git; `built` is not set in
  `src/places.js`.

## What it is
The Martian (or miniature) Mountains are not one peak but a belt of low, deeply gullied badland hills on the Makran coast, starting about 35 km east of Chabahar and running for tens of kilometres east along the left (north) side of the road to Gwatr. They are cut by erosion from soft marine sediments, limy remains of sea creatures with sand and clay, into sharp crests and fluted slopes that recall photographs of Mars. The scene means one typical view of this belt, the kind most photos show: grey-white ridges in rows with the flat plain or the coast road in front; the map pin is a point in the belt about 37 km east of the city, not a named summit.

کوه‌های مریخی (یا مینیاتوری) چابهار یک قله نیستند، بلکه نواری از تپه‌های فرسایشی (بدبوم) در کرانه مکران‌اند که از حدود ۳۵ کیلومتری خاور چابهار آغاز می‌شوند و ده‌ها کیلومتر در سمت چپ جاده گواتر به سوی خاور کشیده می‌شوند. فرسایش، رسوبات نرم دریایی (بقایای آهکی جانداران دریایی همراه با ماسه و رس) را به تیغه‌های تیز و دامنه‌های شیاردار درآورده که به عکس‌های سطح مریخ می‌مانند. منظور صحنه یک نمای نمونه از این نوار است، همان که بیشتر عکس‌ها نشان می‌دهند.

## The viewpoint and why
Not chosen yet. The brief (`briefs/2026-12-15-task.md`) asks for the classic viewpoint most photos use: grey-white, deeply gullied marl ridges with sharp crests standing in rows, with the flat plain or the coastal road in front. The spot is to be found from photos and logged. No reference photos have been collected yet.

The placeholder camera (generic, not of the place): position (0, 2, 10), looking at (0, 4, −40), fov 42°.

## How it is built
Nothing of the place is built. What exists:

| Part | File(s) | How |
|---|---|---|
| placeholder | `src/scenes/martian-mountains.js` | one flat 400 × 400 m `PlaneGeometry`, `MeshStandardMaterial` `#8a7f6a`, roughness 1, under the shared sky; camera (0, 2, 10) looking at (0, 4, −40), fov 42°; empty `label`, `flock`, `update` and `applyColors`; no `eras` export |
| loader | `src/view.js` (`LOADERS`) | `'martian-mountains'` entry, in the working tree only, not committed |

Rules for the build (repo standards for nature): terrain from elevation data, the dataset named in SOURCES.md; plants, birds and fish named and sourced; the sky from `src/lib/sky.js`. The brief adds: the erosion must be true (real gully and crest forms), not noise. The brief's method: at least 40 photos (most not from Commons, day and night, wide and close), measure proportions and colours from the best day and night photo before modelling, build, log and fix the 10 biggest differences, compare again; the sun and moon fully in frame on desktop and phone.

## Day and night
Only the shared sky over the flat placeholder. Planned: moonlight on the pale ridges and the desert stars; no lighting is known in the area beyond passing traffic on the road (to be checked against night photos).

## Eras
`today` only (one state; no `eras` export).

## Known gaps
Everything: viewpoint, terrain, erosion forms, colours, the plain or road, night, the Persian `label`. No reference photos yet; `ref` in `src/places.js` is the Commons category `Martian_mountains` (not yet looked through).

## Frame time
Not measured yet.

## History of the place
The hills have no recorded human history of their own; their story is geological. Persian Wikipedia describes them as badlands (بدبوم) shaped by erosion of a particular sediment, mainly limy remains of marine animals (shellfish and fish) with sand and clay, lying 40–50 km beyond Chabahar on the road to Gwatr and starting about 35 km east of the city ([Persian Wikipedia: کوه‌های مریخی چابهار](https://fa.wikipedia.org/wiki/%DA%A9%D9%88%D9%87%E2%80%8C%D9%87%D8%A7%DB%8C_%D9%85%D8%B1%DB%8C%D8%AE%DB%8C_%DA%86%D8%A7%D8%A8%D9%87%D8%A7%D8%B1)). No reliable geological date was found, so the map gives none (`src/places.js`, `age: natural`). The name "Martian" is modern and comes from the likeness of the bare gullied forms to photographs of Mars (same source). Photos of the hills are gathered in the Commons category [Martian mountains](https://commons.wikimedia.org/wiki/Category:Martian_mountains).

## Files here
- `SOURCES.md`: every reference image (none yet), and the sources used for the history. `refs/`: the local copies
  (git-ignored; `node tools/fetch-refs.mjs martian-mountains`).
- `NOTES.md`: measured facts and proportions with their sources.
- `CHANGELOG.md`: one entry per round of work. `briefs/`: the task brief of 2026-12-15. `reviews/`: none yet.

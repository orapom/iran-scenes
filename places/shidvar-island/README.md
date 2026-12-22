# «جزیره شیدور» — Shidvar Island

- **Persian / English:** «جزیره شیدور» / Shidvar Island (as in `src/places.js`); city «بندر لنگه» / Bandar Lengeh
- **Province / country:** Hormozgan («هرمزگان»), Iran; county Bandar Lengeh
- **Scene:** `src/scenes/shidvar-island.js` (placeholder); no parts folder `src/scenes/shidvar-island/` yet
- **Live:** not yet (will be https://orapom.github.io/iran-scenes/shidvar-island/ once built)
- **State:** not started. Only the shared placeholder scene file exists, untracked in git; `built` is not set in
  `src/places.js`.

## What it is
Shidvar is a small uninhabited island about 1.5 km east of Lavan, some 1.8 km long and under 1 km wide (about 98 ha). It is a wildlife refuge and a Ramsar wetland, known as a "birds' paradise": in spring and summer thousands of terns nest there, with Socotra cormorants, and green and hawksbill turtles lay their eggs on its beaches. It has no fresh water.

شیدور جزیره‌ای کوچک و خالی از سکنه در حدود ۱٫۵ کیلومتری خاور لاوان است، با حدود ۱٫۸ کیلومتر درازا و کمتر از ۱ کیلومتر پهنا (حدود ۹۸ هکتار). این جزیره پناهگاه حیات وحش و تالاب بین‌المللی رامسر است و به «بهشت پرندگان» شهرت دارد: در بهار و تابستان هزاران پرستوی دریایی و باکلان سقطری در آن لانه می‌کنند و لاک‌پشت‌های سبز و پوزه‌عقابی بر کرانه‌هایش تخم می‌گذارند.

## The viewpoint and why
Not chosen yet. The brief (`briefs/2026-12-15-task.md`) asks for the view most photos use or, where photos are few, the best view that satellite images, charts and travel reports support, logged with its exact coordinates; its subject: an uninhabited bird island with thousands of nesting terns and turtles on the beach. No reference photos have been collected yet.

The placeholder camera (generic, not of the place): position (0, 2, 10), looking at (0, 4, −40), fov 42°.

## How it is built
Nothing of the place is built. What exists:

| Part | File(s) | How |
|---|---|---|
| placeholder | `src/scenes/shidvar-island.js` | one flat 400 × 400 m `PlaneGeometry`, `MeshStandardMaterial` `#8a7f6a`, roughness 1, under the shared sky; camera (0, 2, 10) looking at (0, 4, −40), fov 42°; empty `label`, `flock`, `update` and `applyColors`; no `eras` export |
| loader | `src/view.js` (`LOADERS`) | `'shidvar-island'` entry, in the working tree only, not committed |

Rules for the build (brief and repo standards for sea and islands): the real shoreline, rock or coral terraces, beach and water colour, plants, wildlife and buildings; water and shore colours from photos at the same time of day; fish from `src/lib/fish.js`, birds from `src/lib/birds.js`; it must look clearly different from the other island scenes; no military installation or equipment; the exact viewpoint coordinates logged. Terns, cormorants and turtles named by species from sources. The brief's method: at least 40 photos (most not from Commons, day and night, wide and close), measure proportions and colours from the best day and night photo before modelling, build, log and fix the 10 biggest differences, compare again; the sun and moon fully in frame on desktop and phone.

## Day and night
Only the shared sky over the flat placeholder. Planned: moonlight only (the island is uninhabited), with Lavan's lights across the water if photos show them (to be checked).

## Eras
`today` only (one state; no `eras` export).

## Known gaps
Everything: viewpoint, island shape, beach, birds, turtles, water, night, the Persian `label`. No reference photos yet; `ref` in `src/places.js` is empty.

## Frame time
Not measured yet.

## History of the place
Shidvar has no settled history: it is uninhabited, though ruins of a stone building near its south-east corner suggest people may once have lived there ([Wikipedia: Shidvar Island](https://en.wikipedia.org/wiki/Shidvar_Island)). It is also called Shetvar, Shetor, Maroon and Maru; the local name Maru refers to its many saw-scaled vipers ([Persian Wikipedia: شیدور](https://fa.wikipedia.org/wiki/%D8%B4%DB%8C%D8%AF%D9%88%D8%B1)). The whole island, 98 ha, was declared a wildlife refuge on 21 Mordad 1354 SH (August 1975), and on 29 December 1999 its shore and the waters around, 870 ha, were listed as a wetland of international importance under the Ramsar Convention (Persian Wikipedia; English Wikipedia gives 1999). It has been managed by Iran's Department of Environment since 1366 SH (1987) (Persian Wikipedia). BirdLife International lists it as an Important Bird Area for breeding Socotra cormorants and colonies of bridled and white-cheeked terns; green and hawksbill turtles breed there (English Wikipedia). In 1395 SH (2016) it joined the network of important sea-turtle sites of the Indian Ocean and South-East Asia (Persian Wikipedia).

## Files here
- `SOURCES.md`: every reference image (none yet), and the sources used for the history. `refs/`: the local copies
  (git-ignored; `node tools/fetch-refs.mjs shidvar-island`).
- `NOTES.md`: measured facts and proportions with their sources.
- `CHANGELOG.md`: one entry per round of work. `briefs/`: the task brief of 2026-12-15. `reviews/`: none yet.

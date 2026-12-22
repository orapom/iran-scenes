# «جزیره بنی‌فارور» — Bani Farur Island

- **Persian / English:** «جزیره بنی‌فارور» / Bani Farur Island (as in `src/places.js`); city «بوموسا» / Bu Musa
- **Province / country:** Hormozgan, Iran (Bu Musa county in `src/places.js`; sources differ, see NOTES.md)
- **Scene:** `src/scenes/bani-farur-island.js` (placeholder); no parts folder `src/scenes/bani-farur-island/` yet
- **Live:** not yet (will be https://orapom.github.io/iran-scenes/bani-farur-island/ once built)
- **State:** not started. Only the shared placeholder scene file exists, untracked in git; `built` is not set in
  `src/places.js`.

## What it is
Bani Farur, also called Lesser Farur, is a tiny, rocky, uninhabited island about 15 km south-south-west of Farur, with a small navigation light. The planned scene shows it from the sea. Not built yet.

بنی‌فارور که فارور کوچک یا فارورگان هم خوانده می‌شود، جزیره‌ای کوچک، صخره‌ای و خالی از سکنه در حدود ۱۵ کیلومتری جنوب‌جنوب‌غربی فارور است، با یک فانوس دریایی کوچک. صحنهٔ برنامه‌ریزی‌شده آن را از دریا نشان می‌دهد. این صحنه هنوز ساخته نشده است.

## The viewpoint and why
Not chosen yet. Planned (brief, `briefs/2026-12-15-task.md`): a tiny rocky uninhabited island seen from the sea, from the viewpoint most photos use (or, where photos are few, the best view that satellite images, charts and travel reports support). Search terms in the brief: «جزیره بنی فارور فارورگان». No reference photos have been collected yet.

The placeholder camera (generic, not of the place): position (0, 2, 10), looking at (0, 4, −40), fov 42°.

## How it is built
Nothing of the place is built. What exists:

| Part | File(s) | How |
|---|---|---|
| placeholder | `src/scenes/bani-farur-island.js` | one flat 400 × 400 m `PlaneGeometry`, `MeshStandardMaterial` `#8a7f6a`, roughness 1, under the shared sky; empty `label`, `flock`, `update` and `applyColors` |
| loader | `src/view.js` (`LOADERS`) | `'bani-farur-island'` entry, in the working tree only, not committed |
| map entry | `src/places.js`, `src/map/islands.json` | pin, names, county, age; not `built` |

Rules for the build (brief): match the real shoreline, rock or coral terraces, beach and water colour, plants, wildlife and buildings; look clearly different from the other Gulf islands; show no military installation or equipment; log the exact viewpoint coordinates. Fish from `src/lib/fish.js`, birds from `src/lib/birds.js`, sky from `src/lib/sky.js` (repo standard for sea and island scenes).

## Day and night
Only the shared sky, sun, moon and stars over the flat placeholder; the scene has no lights of its own. Planned: day and night, with water and shore colours taken from photos at the same time of day and night lighting (if any) from night photos.

## Eras
`today` only (a natural place).

## Known gaps
Everything: the scene is a placeholder. No island, rock, shore or sea yet; no reference photos; `ref` in `src/places.js` is empty. Its area is uncertain (see NOTES.md). The Persian `label` in the scene file is still empty.

## Frame time
Not measured yet (nothing to measure).

## History of the place
Bani Farur, also called Lesser Farur or Farvargan, is a small uninhabited island about 15.8 km south-south-west of Greater Farur ([English Wikipedia: Faror Island](https://en.wikipedia.org/wiki/Faror_Island); [a travel guide page](https://www.kojaro.com/attraction/29177-small-furor-island/)). It lies on a seabird migration route; its plants are mostly salt- and drought-tolerant, and it has sandy and coral beaches ([a travel guide page](https://www.kojaro.com/attraction/29177-small-furor-island/)). A small lighthouse, a metal skeletal tower on a concrete base, marks it for shipping ([English Wikipedia: Faror Island](https://en.wikipedia.org/wiki/Faror_Island)). In early 2011 (Bahman 1389 SH) a law added it, with Greater Farur and Hendorabi, to the Kish free zone ([Persian Wikipedia: جزیره هندورابی](https://fa.wikipedia.org/wiki/جزیره_هندورابی)). No record of settlement or older history was found; the sources are few.

## Files here
- `SOURCES.md`: every reference image (none yet), and the sources cited above under "Other sources". `refs/`: the local copies (git-ignored; `node tools/fetch-refs.mjs bani-farur-island`).
- `NOTES.md`: measured facts and proportions with their sources.
- `CHANGELOG.md`: one entry per round of work. `briefs/`: the task brief of 2026-12-15. `reviews/`: none yet.

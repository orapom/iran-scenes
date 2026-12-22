# «جزیره بوموسا» — Bu Musa Island

- **Persian / English:** «جزیره بوموسا» / Bu Musa Island (as in `src/places.js`); city «بوموسا» / Bu Musa
- **Province / country:** Hormozgan, Iran (Bu Musa county)
- **Scene:** `src/scenes/bu-musa-island.js` (placeholder); no parts folder `src/scenes/bu-musa-island/` yet
- **Live:** not yet (will be https://orapom.github.io/iran-scenes/bu-musa-island/ once built)
- **State:** not started. Only the shared placeholder scene file exists, untracked in git; `built` is not set in
  `src/places.js`.

## What it is
Bu Musa is a small island of about 12.8 km² in the eastern Persian Gulf, the southernmost Iranian island, with Mount Halva (110 m) at its centre and a village by the shore. The planned scene shows the Halva hill, red earth, palms, village and beach. Not built yet.

بوموسا جزیره‌ای کوچک با مساحتی نزدیک به ۱۲٫۸ کیلومتر مربع در شرق خلیج فارس و جنوبی‌ترین جزیرهٔ ایران است؛ کوه حلوا (۱۱۰ متر) در میانهٔ آن است و روستایی در کنار ساحل دارد. صحنهٔ برنامه‌ریزی‌شده کوه حلوا، خاک سرخ، نخل‌ها، روستا و ساحل را نشان می‌دهد. این صحنه هنوز ساخته نشده است.

## The viewpoint and why
Not chosen yet. Planned (brief, `briefs/2026-12-15-task.md`): the Halva hill, red earth, palms, the village and the beach, from the viewpoint most photos use (or, where photos are few, the best view that satellite images, charts and travel reports support). Search terms in the brief: «جزیره بوموسا کوه حلوا». No reference photos have been collected yet.

The placeholder camera (generic, not of the place): position (0, 2, 10), looking at (0, 4, −40), fov 42°.

## How it is built
Nothing of the place is built. What exists:

| Part | File(s) | How |
|---|---|---|
| placeholder | `src/scenes/bu-musa-island.js` | one flat 400 × 400 m `PlaneGeometry`, `MeshStandardMaterial` `#8a7f6a`, roughness 1, under the shared sky; empty `label`, `flock`, `update` and `applyColors` |
| loader | `src/view.js` (`LOADERS`) | `'bu-musa-island'` entry, in the working tree only, not committed |
| map entry | `src/places.js`, `src/map/islands.json` | pin, names, county, age; not `built` |

Rules for the build (brief): match the real shoreline, rock or coral terraces, beach and water colour, plants, wildlife and buildings; look clearly different from the other Gulf islands; show no military installation or equipment; log the exact viewpoint coordinates. Fish from `src/lib/fish.js`, birds from `src/lib/birds.js`, sky from `src/lib/sky.js` (repo standard for sea and island scenes).

## Day and night
Only the shared sky, sun, moon and stars over the flat placeholder; the scene has no lights of its own. Planned: day and night, with water and shore colours taken from photos at the same time of day and night lighting (if any) from night photos.

## Eras
`today` only (a natural place).

## Known gaps
Everything: the scene is a placeholder. No hill, village, palms, shore or sea yet; no reference photos; `ref` in `src/places.js` is empty. The red earth named in the brief is not yet confirmed by a source (only the old iron-oxide workings are). The Persian `label` in the scene file is still empty.

## Frame time
Not measured yet (nothing to measure).

## History of the place
Bu Musa is a small island of about 12.8 km²; its highest point is Mount Halva, 110 m ([English Wikipedia](https://en.wikipedia.org/wiki/Abu_Musa); [Persian Wikipedia](https://fa.wikipedia.org/wiki/جزیره_بوموسی)). The island passed from the Umayyad and Abbasid caliphates to the Buyids in 935; the Portuguese took it in the 16th century, and Iran took it back in 1622 ([English Wikipedia](https://en.wikipedia.org/wiki/Abu_Musa)). In the 19th and early 20th centuries it was held by the Qasimi ruler of Sharjah under British protection; a concession to mine its iron oxide in 1906 caused an international incident (same source). On 30 November 1971, days before the United Arab Emirates was formed, Iran and Sharjah signed a memorandum of understanding, and Iranian forces landed the same day (same source). Iran administers the island as part of Bu Musa county in Hormozgan province; the UAE claims it as part of Sharjah (same source). An airport opened in 1994, and surveys in 2012 recorded seven historic sites on the island ([Persian Wikipedia](https://fa.wikipedia.org/wiki/جزیره_بوموسی)).

## Files here
- `SOURCES.md`: every reference image (none yet), and the sources cited above under "Other sources". `refs/`: the local copies (git-ignored; `node tools/fetch-refs.mjs bu-musa-island`).
- `NOTES.md`: measured facts and proportions with their sources.
- `CHANGELOG.md`: one entry per round of work. `briefs/`: the task brief of 2026-12-15. `reviews/`: none yet.

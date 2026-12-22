# «جزیره فارور» — Farur Island

- **Persian / English:** «جزیره فارور» / Farur Island (as in `src/places.js`); city «بوموسا» / Bu Musa
- **Province / country:** Hormozgan, Iran (Bu Musa county in `src/places.js`; sources differ, see NOTES.md)
- **Scene:** `src/scenes/farur-island.js` (placeholder); no parts folder `src/scenes/farur-island/` yet
- **Live:** not yet (will be https://orapom.github.io/iran-scenes/farur-island/ once built)
- **State:** not started. Only the shared placeholder scene file exists, untracked in git; `built` is not set in
  `src/places.js`.

## What it is
Farur (Greater Farur) is a salt-dome island of about 26 km², covered by dark, volcanic-looking hills. Once a pearling island, it is now uninhabited apart from a few officials and is a protected area and an Important Bird Area for terns. The planned scene shows the dark steep hills, acacia and clear deep water. Not built yet.

فارور (فارور بزرگ) جزیره‌ای از نوع گنبد نمکی با مساحتی نزدیک به ۲۶ کیلومتر مربع است که تپه‌های تیره و آتشفشانی‌نما آن را پوشانده‌اند. روزگاری جزیرهٔ صید مروارید بود و امروز جز چند کارمند دولتی ساکنی ندارد؛ منطقه‌ای حفاظت‌شده و زیستگاه مهم پرستوهای دریایی است. صحنهٔ برنامه‌ریزی‌شده تپه‌های تیره و پرشیب، درختان آکاسیا و آب زلال و ژرف را نشان می‌دهد. این صحنه هنوز ساخته نشده است.

## The viewpoint and why
Not chosen yet. Planned (brief, `briefs/2026-12-15-task.md`): dark volcanic-looking steep hills, acacia and clear deep water, from the viewpoint most photos use (or, where photos are few, the best view that satellite images, charts and travel reports support). Search terms in the brief: «جزیره فارور». No reference photos have been collected yet.

The placeholder camera (generic, not of the place): position (0, 2, 10), looking at (0, 4, −40), fov 42°.

## How it is built
Nothing of the place is built. What exists:

| Part | File(s) | How |
|---|---|---|
| placeholder | `src/scenes/farur-island.js` | one flat 400 × 400 m `PlaneGeometry`, `MeshStandardMaterial` `#8a7f6a`, roughness 1, under the shared sky; empty `label`, `flock`, `update` and `applyColors` |
| loader | `src/view.js` (`LOADERS`) | `'farur-island'` entry, in the working tree only, not committed |
| map entry | `src/places.js`, `src/map/islands.json` | pin, names, county, age; not `built` |

Rules for the build (brief): match the real shoreline, rock or coral terraces, beach and water colour, plants, wildlife and buildings; look clearly different from the other Gulf islands; show no military installation or equipment; log the exact viewpoint coordinates. Fish from `src/lib/fish.js`, birds from `src/lib/birds.js`, sky from `src/lib/sky.js` (repo standard for sea and island scenes).

## Day and night
Only the shared sky, sun, moon and stars over the flat placeholder; the scene has no lights of its own. Planned: day and night, with water and shore colours taken from photos at the same time of day and night lighting (if any) from night photos.

## Eras
`today` only (a natural place).

## Known gaps
Everything: the scene is a placeholder. No hills, trees, shore or sea yet; no reference photos; `ref` in `src/places.js` is empty. The Persian `label` in the scene file is still empty.

## Frame time
Not measured yet (nothing to measure).

## History of the place
Farur is an island of about 26 km² (about 14.5 × 7.5 km) covered by dark volcanic-looking hills, with a flatter plain on its south side ([English Wikipedia](https://en.wikipedia.org/wiki/Faror_Island); [Persian Wikipedia](https://fa.wikipedia.org/wiki/جزیره_فارور)). Its name is traced to the Middle Persian *Farvar*, "glorious"; in Sasanian times it belonged to the district of Ardashir-Khwarrah in Pars, and after Islam to Fars ([Persian Wikipedia](https://fa.wikipedia.org/wiki/جزیره_فارور)). Its former people lived by pearling and fishing from a settlement called Najwa until about the Second World War; their brackish wells can still be seen in the Nakhoda valley on the east side (same source). Ruined buildings remain, but today the island is uninhabited apart from a few officials ([English Wikipedia](https://en.wikipedia.org/wiki/Faror_Island)). It is a protected area and an Important Bird Area for its colonies of Saunders's and white-cheeked terns, and Arabian gazelles have been introduced there (same source). A jetty opened in 2012 (1391 SH), and in 2011 the island was added to the Kish free zone ([Persian Wikipedia](https://fa.wikipedia.org/wiki/جزیره_فارور)).

## Files here
- `SOURCES.md`: every reference image (none yet), and the sources cited above under "Other sources". `refs/`: the local copies (git-ignored; `node tools/fetch-refs.mjs farur-island`).
- `NOTES.md`: measured facts and proportions with their sources.
- `CHANGELOG.md`: one entry per round of work. `briefs/`: the task brief of 2026-12-15. `reviews/`: none yet.

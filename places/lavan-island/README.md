# «جزیره لاوان» — Lavan Island

- **Persian / English:** «جزیره لاوان» / Lavan Island (as in `src/places.js`); city «بندر لنگه» / Bandar Lengeh
- **Province / country:** Hormozgan, Iran (Bandar-Lengeh county)
- **Scene:** `src/scenes/lavan-island.js` (placeholder); no parts folder `src/scenes/lavan-island/` yet
- **Live:** not yet (will be https://orapom.github.io/iran-scenes/lavan-island/ once built)
- **State:** not started. Only the shared placeholder scene file exists, untracked in git; `built` is not set in
  `src/places.js`.

## What it is
Lavan is a long, low island in the Persian Gulf, about 23.5 × 4.8 km, once a pearling and fishing island and today one of Iran's crude-oil export terminals. The planned scene shows its low coral cliffs, a beach and the harbour of wooden lenj boats. Not built yet.

لاوان جزیره‌ای دراز و کم‌ارتفاع در خلیج فارس است، نزدیک به ۲۳٫۵ در ۴٫۸ کیلومتر، که روزگاری جزیرهٔ صید مروارید و ماهی بود و امروز یکی از پایانه‌های صادرات نفت خام ایران است. صحنهٔ برنامه‌ریزی‌شده صخره‌های مرجانی کوتاه، ساحل و بندرگاه لنج‌ها را نشان می‌دهد. این صحنه هنوز ساخته نشده است.

## The viewpoint and why
Not chosen yet. Planned (brief, `briefs/2026-12-15-task.md`): low coral cliffs, a beach and the lenj harbour, from the viewpoint most photos use (or, where photos are few, the best view that satellite images, charts and travel reports support). Search terms in the brief: «جزیره لاوان». No reference photos have been collected yet.

The placeholder camera (generic, not of the place): position (0, 2, 10), looking at (0, 4, −40), fov 42°.

## How it is built
Nothing of the place is built. What exists:

| Part | File(s) | How |
|---|---|---|
| placeholder | `src/scenes/lavan-island.js` | one flat 400 × 400 m `PlaneGeometry`, `MeshStandardMaterial` `#8a7f6a`, roughness 1, under the shared sky; empty `label`, `flock`, `update` and `applyColors` |
| loader | `src/view.js` (`LOADERS`) | `'lavan-island'` entry, in the working tree only, not committed |
| map entry | `src/places.js`, `src/map/islands.json` | pin, names, county, age; not `built` |

Rules for the build (brief): match the real shoreline, rock or coral terraces, beach and water colour, plants, wildlife and buildings; look clearly different from the other Gulf islands; show no military installation or equipment; log the exact viewpoint coordinates. Fish from `src/lib/fish.js`, birds from `src/lib/birds.js`, sky from `src/lib/sky.js` (repo standard for sea and island scenes).

## Day and night
Only the shared sky, sun, moon and stars over the flat placeholder; the scene has no lights of its own. Planned: day and night, with water and shore colours taken from photos at the same time of day and night lighting (if any) from night photos.

## Eras
`today` only (a natural place).

## Known gaps
Everything: the scene is a placeholder. No cliffs, beach, harbour or sea yet; no reference photos; `ref` in `src/places.js` is empty. The Persian `label` in the scene file is still empty.

## Frame time
Not measured yet (nothing to measure).

## History of the place
Lavan is a long, low island, about 23.5 by 4.8 km; its area is given as 78 or 81 km² and its highest point as 56 m ([English Wikipedia](https://en.wikipedia.org/wiki/Lavan_Island); [Persian Wikipedia](https://fa.wikipedia.org/wiki/جزیره_لاوان)). Some scholars think it may be the unnamed pearl-diving island west of Qeshm in Arrian's account of the voyage of Nearchus ([English Wikipedia](https://en.wikipedia.org/wiki/Lavan_Island)). The 9th-century geographer Ibn Khordadbeh placed it seven farsakh from Hendorabi, and in the 13th century Yaqut described its pearl fishery (same source). Portuguese records call it "Lara", "Laz" or "Lazao", and in Arabic it was called Sheikh Shuaib Island ([English Wikipedia](https://en.wikipedia.org/wiki/Lavan_Island); [Persian Wikipedia](https://fa.wikipedia.org/wiki/جزیره_لاوان)). Fishing was the traditional living, with pearl diving in summer, now rare ([Persian Wikipedia](https://fa.wikipedia.org/wiki/جزیره_لاوان)). Today Lavan is one of Iran's main crude-oil export terminals, over the Lavan gas field, and many islanders work in the oil industry; the 2016 census counted 1,214 people ([English Wikipedia](https://en.wikipedia.org/wiki/Lavan_Island); [Persian Wikipedia](https://fa.wikipedia.org/wiki/جزیره_لاوان)).

## Files here
- `SOURCES.md`: every reference image (none yet), and the sources cited above under "Other sources". `refs/`: the local copies (git-ignored; `node tools/fetch-refs.mjs lavan-island`).
- `NOTES.md`: measured facts and proportions with their sources.
- `CHANGELOG.md`: one entry per round of work. `briefs/`: the task brief of 2026-12-15. `reviews/`: none yet.

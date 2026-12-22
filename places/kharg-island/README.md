# «جزیره خارگ» — Kharg Island

- **Persian / English:** «جزیره خارگ» / Kharg Island (as in `src/places.js`); city «بوشهر» / Bushehr
- **Province / country:** Bushehr, Iran (Bushehr county)
- **Scene:** `src/scenes/kharg-island.js` (placeholder); no parts folder `src/scenes/kharg-island/` yet
- **Live:** not yet (will be https://orapom.github.io/iran-scenes/kharg-island/ once built)
- **State:** not started. Only the shared placeholder scene file exists, untracked in git; `built` is not set in
  `src/places.js`.

## What it is
Kharg is a coral island of about 21 km² off Bushehr with a long history: rock-cut tombs, a small fire temple, a Christian monastery, a Dutch fort, and since 1960 Iran's main oil export terminal. The planned scene shows the coral-stone terraces, rock tombs, gazelles and old trees, with the oil terminal only as distant jetties and tankers. Not built yet.

خارگ جزیره‌ای مرجانی با مساحتی نزدیک به ۲۱ کیلومتر مربع در برابر بوشهر است، با تاریخی دراز: گوردخمه‌های صخره‌ای، آتشکده‌ای کوچک، دیری مسیحی، قلعه‌ای هلندی و، از ۱۹۶۰ میلادی، پایانهٔ اصلی صادرات نفت ایران. صحنهٔ برنامه‌ریزی‌شده پله‌های سنگ مرجانی، گوردخمه‌ها، آهوها و درختان کهن را نشان می‌دهد و پایانهٔ نفتی را تنها به صورت اسکله‌ها و نفتکش‌های دوردست. این صحنه هنوز ساخته نشده است.

## The viewpoint and why
Not chosen yet. Planned (brief, `briefs/2026-12-15-task.md`): coral-stone terraces, the rock-cut tombs, gazelles and old trees; the oil terminal only as distant jetties and tankers; from the viewpoint most photos use. Search terms in the brief: «جزیره خارگ آهو، خارک گوردخمه». No reference photos have been collected yet.

The placeholder camera (generic, not of the place): position (0, 2, 10), looking at (0, 4, −40), fov 42°.

## How it is built
Nothing of the place is built. What exists:

| Part | File(s) | How |
|---|---|---|
| placeholder | `src/scenes/kharg-island.js` | one flat 400 × 400 m `PlaneGeometry`, `MeshStandardMaterial` `#8a7f6a`, roughness 1, under the shared sky; empty `label`, `flock`, `update` and `applyColors` |
| loader | `src/view.js` (`LOADERS`) | `'kharg-island'` entry, in the working tree only, not committed |
| map entry | `src/places.js`, `src/map/islands.json` | pin, names, county, age; not `built` |

Rules for the build (brief): match the real shoreline, rock or coral terraces, beach and water colour, plants, wildlife and buildings; look clearly different from the other Gulf islands; show no military installation or equipment; log the exact viewpoint coordinates. Fish from `src/lib/fish.js`, birds from `src/lib/birds.js`, sky from `src/lib/sky.js` (repo standard for sea and island scenes).

## Day and night
Only the shared sky, sun, moon and stars over the flat placeholder; the scene has no lights of its own. Planned: day and night, with water and shore colours taken from photos at the same time of day and night lighting (if any) from night photos.

## Eras
`today` only (a natural place).

## Known gaps
Everything: the scene is a placeholder. No terraces, tombs, trees, shore or sea yet; no reference photos; `ref` in `src/places.js` is empty. The Persian `label` in the scene file is still empty.

## Frame time
Not measured yet (nothing to measure).

## History of the place
Kharg is a coral island about 8 km long and 4–5 km wide off the coast of Bushehr ([English Wikipedia](https://en.wikipedia.org/wiki/Kharg_Island)). It holds rock-cut tombs and an Old Persian cuneiform inscription of the Achaemenid period, found in 2007 and badly damaged in 2008 (same source). Excavations recorded 83 rock-cut and 62 megalithic tombs, a small stone temple about 7.5 m square with a plastered fire altar, and a Christian monastery of about 96 × 85 m, probably of the 8th–9th centuries (same source). In the Islamic period the island was known for its pearls; Yaqut visited in 1218, and the shrine of Mir Mohammad was built in the late 13th century (same source). The Portuguese held Kharg from 1507 to 1622; in 1753 the Dutch made it a free port and built Fort Mosselstein, and in 1766 Mir Muhanna of Bandar Rig took the fort and expelled them ([English Wikipedia](https://en.wikipedia.org/wiki/Kharg_Island); [Persian Wikipedia](https://fa.wikipedia.org/wiki/جزیره_خارگ)). British forces occupied the island in 1837 and again in 1856 ([English Wikipedia](https://en.wikipedia.org/wiki/Kharg_Island)). Work on the oil terminal began in 1956, a pipeline from Gachsaran was finished in 1959, and the terminal opened on 8 November 1960 (same source).

## Files here
- `SOURCES.md`: every reference image (none yet), and the sources cited above under "Other sources". `refs/`: the local copies (git-ignored; `node tools/fetch-refs.mjs kharg-island`).
- `NOTES.md`: measured facts and proportions with their sources.
- `CHANGELOG.md`: one entry per round of work. `briefs/`: the task brief of 2026-12-15. `reviews/`: none yet.

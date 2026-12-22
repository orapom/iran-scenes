# «جزیره فارسی» — Farsi Island

- **Persian / English:** «جزیره فارسی» / Farsi Island (as in `src/places.js`); city «بوشهر» / Bushehr
- **Province / country:** Bushehr, Iran (Bushehr county)
- **Scene:** `src/scenes/farsi-island.js` (placeholder); no parts folder `src/scenes/farsi-island/` yet
- **Live:** not yet (will be https://orapom.github.io/iran-scenes/farsi-island/ once built)
- **State:** not started. Only the shared placeholder scene file exists, untracked in git; `built` is not set in
  `src/places.js`.

## What it is
Farsi is a tiny, low, sandy island of about 0.25 km² in the middle of the Persian Gulf, the Iranian island farthest from the mainland, rising no more than about 4 m above the sea. The planned scene shows it from the water: beach, sea birds and turtles. Not built yet.

فارسی جزیره‌ای بسیار کوچک، کم‌ارتفاع و شنی با مساحتی نزدیک به ۰٫۲۵ کیلومتر مربع در میانهٔ خلیج فارس و دورترین جزیرهٔ ایران از خشکی است که بیش از حدود ۴ متر از دریا بالاتر نیست. صحنهٔ برنامه‌ریزی‌شده آن را از روی آب نشان می‌دهد: ساحل، پرندگان دریایی و لاک‌پشت‌ها. این صحنه هنوز ساخته نشده است.

## The viewpoint and why
Not chosen yet. Planned (brief, `briefs/2026-12-15-task.md`): the tiny low sandy island in the open Gulf, shown from the water: sea birds, turtles, beach. Viewpoint: the one most photos use or, where few photos exist, the best view satellite images, charts and travel reports support. Search terms in the brief: «جزیره فارسی خلیج فارس». No reference photos have been collected yet.

The placeholder camera (generic, not of the place): position (0, 2, 10), looking at (0, 4, −40), fov 42°.

## How it is built
Nothing of the place is built. What exists:

| Part | File(s) | How |
|---|---|---|
| placeholder | `src/scenes/farsi-island.js` | one flat 400 × 400 m `PlaneGeometry`, `MeshStandardMaterial` `#8a7f6a`, roughness 1, under the shared sky; empty `label`, `flock`, `update` and `applyColors` |
| loader | `src/view.js` (`LOADERS`) | `'farsi-island'` entry, in the working tree only, not committed |
| map entry | `src/places.js`, `src/map/islands.json` | pin, names, county, age; not `built` |

Rules for the build (brief): match the real shoreline, rock or coral terraces, beach and water colour, plants, wildlife and buildings; look clearly different from the other Gulf islands; show no military installation or equipment; log the exact viewpoint coordinates. Fish from `src/lib/fish.js`, birds from `src/lib/birds.js`, sky from `src/lib/sky.js` (repo standard for sea and island scenes).

## Day and night
Only the shared sky, sun, moon and stars over the flat placeholder; the scene has no lights of its own. Planned: day and night, with water and shore colours taken from photos at the same time of day and night lighting (if any) from night photos.

## Eras
`today` only (a natural place).

## Known gaps
Everything: the scene is a placeholder. No island, beach, birds, turtles or sea yet; no reference photos; `ref` in `src/places.js` is empty. The Persian `label` in the scene file is still empty.

## Frame time
Not measured yet (nothing to measure).

## History of the place
Farsi Island is a tiny, barren island in the middle of the Persian Gulf, part of Bushehr province; it is about 0.25 km², rises no more than 4 m above the sea, and its name means "Persian" ([English Wikipedia](https://en.wikipedia.org/wiki/Farsi_Island)). Iran and Saudi Arabia both once claimed Farsi and nearby Al-Arabiya; an agreement signed in Tehran on 24 October 1968, in force from 29 January 1969, gave Farsi to Iran and Al-Arabiya to Saudi Arabia and drew an equidistant sea border between them (same source). A lighthouse stands on the island, a skeletal tower of about 23 m, dated to around 1947, and the public may not visit ([English Wikipedia](https://en.wikipedia.org/wiki/Farsi_Island); [Lighthouses of Southwestern Iran](https://www.ibiblio.org/lighthouse/irnsw.htm)). No older history of the island was found.

## Files here
- `SOURCES.md`: every reference image (none yet), and the sources cited above under "Other sources". `refs/`: the local copies (git-ignored; `node tools/fetch-refs.mjs farsi-island`).
- `NOTES.md`: measured facts and proportions with their sources.
- `CHANGELOG.md`: one entry per round of work. `briefs/`: the task brief of 2026-12-15. `reviews/`: none yet.

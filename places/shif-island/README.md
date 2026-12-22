# «جزیره شیف» — Shif Island

- **Persian / English:** «جزیره شیف» / Shif Island (as in `src/places.js`); city «بوشهر» / Bushehr
- **Province / country:** Bushehr («بوشهر»), Iran; county Bushehr
- **Scene:** `src/scenes/shif-island.js` (placeholder); no parts folder `src/scenes/shif-island/` yet
- **Live:** not yet (will be https://orapom.github.io/iran-scenes/shif-island/ once built)
- **State:** not started. Only the shared placeholder scene file exists, untracked in git; `built` is not set in
  `src/places.js`.

## What it is
Shif is a low, sandy island at the far end of the Helleh lagoon, about 6 km north of the port of Bushehr, almost entirely covered by its fishing village of about 4,000 people. Much of the ground floods with the tide. A road has joined it to the mainland since 2009.

شیف جزیره‌ای کم‌ارتفاع و ماسه‌ای در انتهای تالاب حله، حدود ۶ کیلومتری شمال بندر بوشهر است که روستای صیادی آن با حدود ۴۰۰۰ نفر جمعیت تقریباً همه آن را پوشانده است. بیشتر زمین آن معمولاً آب‌گرفته است. از سال ۱۳۸۸ جاده‌ای آن را به خشکی پیوند داده است.

## The viewpoint and why
Not chosen yet. The brief (`briefs/2026-12-15-task.md`) asks for the view most photos use or, where photos are few, the best view that satellite images, charts and travel reports support, logged with its exact coordinates; its subject: a fishing village on a tidal flat, lenjes (wooden boats), mangrove or salt marsh, and Bushehr far off. No reference photos have been collected yet.

The placeholder camera (generic, not of the place): position (0, 2, 10), looking at (0, 4, −40), fov 42°.

## How it is built
Nothing of the place is built. What exists:

| Part | File(s) | How |
|---|---|---|
| placeholder | `src/scenes/shif-island.js` | one flat 400 × 400 m `PlaneGeometry`, `MeshStandardMaterial` `#8a7f6a`, roughness 1, under the shared sky; camera (0, 2, 10) looking at (0, 4, −40), fov 42°; empty `label`, `flock`, `update` and `applyColors`; no `eras` export |
| loader | `src/view.js` (`LOADERS`) | `'shif-island'` entry, in the working tree only, not committed |

Rules for the build (brief and repo standards for sea and islands): the real shoreline, rock or coral terraces, beach and water colour, plants, wildlife and buildings; water and shore colours from photos at the same time of day; fish from `src/lib/fish.js`, birds from `src/lib/birds.js`; it must look clearly different from the other island scenes; no military installation or equipment; the exact viewpoint coordinates logged. Village people from `src/lib/people.js` with the right local wardrobe; night lighting from night photos. The brief's method: at least 40 photos (most not from Commons, day and night, wide and close), measure proportions and colours from the best day and night photo before modelling, build, log and fix the 10 biggest differences, compare again; the sun and moon fully in frame on desktop and phone.

## Day and night
Only the shared sky over the flat placeholder. Planned: the village's lights and Bushehr's glow, from night photos.

## Eras
`today` only (one state; no `eras` export).

## Known gaps
Everything: viewpoint, village, tidal flat, boats, marsh, Bushehr on the horizon, night, the Persian `label`. No reference photos yet; `ref` in `src/places.js` is empty.

## Frame time
Not measured yet.

## History of the place
Shif is a sandy island at the end of the Helleh lagoon, formed where the Shapur and Dalaki rivers meet, about 12 km north-west of Bushehr county's centre and 6 km north of the port ([Persian Wikipedia: جزیره شیف](https://fa.wikipedia.org/wiki/%D8%AC%D8%B2%DB%8C%D8%B1%D9%87_%D8%B4%DB%8C%D9%81)). It was formerly called Sheikh Saad, after the shrine of a Sheikh Saad on the island (same source). Until 1327 SH (1948) it was ruled by a local khan of Angali, under whom the name was changed to Shif; that year the islanders rose against him and lived for two years in Bushehr before returning (same source). The island was once a port for goods shipped out of the region (same source). The village has two quarters, east and west, divided by a small channel; most people fish, and most speak their own Arabic dialect (same source). A road from Sadra island has joined it to the mainland since 1388 SH (2009) (same source). Its population was 3,969 in the 2016 census ([Wikipedia: Jazireh-ye Shif](https://en.wikipedia.org/wiki/Jazireh-ye_Shif)).

## Files here
- `SOURCES.md`: every reference image (none yet), and the sources used for the history. `refs/`: the local copies
  (git-ignored; `node tools/fetch-refs.mjs shif-island`).
- `NOTES.md`: measured facts and proportions with their sources.
- `CHANGELOG.md`: one entry per round of work. `briefs/`: the task brief of 2026-12-15. `reviews/`: none yet.

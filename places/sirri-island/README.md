# «جزیره سیری» — Sirri Island

- **Persian / English:** «جزیره سیری» / Sirri Island (as in `src/places.js`); city «بوموسا» / Bu Musa
- **Province / country:** Hormozgan («هرمزگان»), Iran; county Bu Musa (`Bumusa` in `src/places.js`)
- **Scene:** `src/scenes/sirri-island.js` (placeholder); no parts folder `src/scenes/sirri-island/` yet
- **Live:** not yet (will be https://orapom.github.io/iran-scenes/sirri-island/ once built)
- **State:** not started. Only the shared placeholder scene file exists, untracked in git; `built` is not set in
  `src/places.js`.

## What it is
Sirri is a low, flat island in the Persian Gulf, about 5.6 km long and 3 km wide (17 km²), about 76 km from Bandar Lengeh and 50 km west of Bu Musa. Its highest point is only 24–33 m above the sea. It is an oil island: oil fields lie in the waters around it, and it has an oil terminal and an airport.

سیری جزیره‌ای پست و هموار در خلیج فارس است، با حدود ۵٫۶ کیلومتر درازا و ۳ کیلومتر پهنا (۱۷ کیلومتر مربع)، در حدود ۷۶ کیلومتری بندر لنگه و ۵۰ کیلومتری باختر بوموسا. بلندترین نقطه آن تنها ۲۴ تا ۳۳ متر از دریا بالاتر است. سیری جزیره‌ای نفتی است: میدان‌های نفتی در آب‌های پیرامونش قرار دارند و پایانه نفتی و فرودگاه دارد.

## The viewpoint and why
Not chosen yet. The brief (`briefs/2026-12-15-task.md`) asks for the view most photos use or, where photos are few, the best view that satellite images, charts and travel reports support, logged with its exact coordinates; its subject: a low island with palms and beach, with offshore oil platforms only far on the horizon. No reference photos have been collected yet.

The placeholder camera (generic, not of the place): position (0, 2, 10), looking at (0, 4, −40), fov 42°.

## How it is built
Nothing of the place is built. What exists:

| Part | File(s) | How |
|---|---|---|
| placeholder | `src/scenes/sirri-island.js` | one flat 400 × 400 m `PlaneGeometry`, `MeshStandardMaterial` `#8a7f6a`, roughness 1, under the shared sky; camera (0, 2, 10) looking at (0, 4, −40), fov 42°; empty `label`, `flock`, `update` and `applyColors`; no `eras` export |
| loader | `src/view.js` (`LOADERS`) | `'sirri-island'` entry, in the working tree only, not committed |

Rules for the build (brief and repo standards for sea and islands): the real shoreline, rock or coral terraces, beach and water colour, plants, wildlife and buildings; water and shore colours from photos at the same time of day; fish from `src/lib/fish.js`, birds from `src/lib/birds.js`; it must look clearly different from the other island scenes; no military installation or equipment; the exact viewpoint coordinates logged. The brief's method: at least 40 photos (most not from Commons, day and night, wide and close), measure proportions and colours from the best day and night photo before modelling, build, log and fix the 10 biggest differences, compare again; the sun and moon fully in frame on desktop and phone.

## Day and night
Only the shared sky over the flat placeholder. Planned: from night photos; the far platforms' lights on the horizon if photos show them.

## Eras
`today` only (one state; no `eras` export).

## Known gaps
Everything: viewpoint, shore, palms, beach, water, the far platforms, night, the Persian `label`. No reference photos yet; `ref` in `src/places.js` is empty.

## Frame time
Not measured yet.

## History of the place
Sirri is one of six islands in the Bu Musa group of Hormozgan ([Wikipedia: Sirri Island](https://en.wikipedia.org/wiki/Sirri_Island)). In the 19th century a maritime truce line drawn by the British in the Gulf ran between Bu Musa and Sirri ([Wikipedia: Greater and Lesser Tunbs](https://en.wikipedia.org/wiki/Greater_and_Lesser_Tunbs)). Persian Wikipedia gives «سری» as another form of its name ([Persian Wikipedia: جزیره سیری](https://fa.wikipedia.org/wiki/%D8%AC%D8%B2%DB%8C%D8%B1%D9%87_%D8%B3%DB%8C%D8%B1%DB%8C)). Oil fields in the waters around the island, among them Sivand and Dena, were found in 1356 SH (1977) (same source; Wikipedia: Sirri Island). An oil platform at Sirri was destroyed on 18 April 1988, near the end of the Iran–Iraq war, and rebuilt after the war (Wikipedia: Sirri Island). The island has a single-runway airport and oil export and storage facilities (same source). It has a hot desert climate, and its summer dew points, above 28 °C in July and August, are among the highest in the world (same source).

## Files here
- `SOURCES.md`: every reference image (none yet), and the sources used for the history. `refs/`: the local copies
  (git-ignored; `node tools/fetch-refs.mjs sirri-island`).
- `NOTES.md`: measured facts and proportions with their sources.
- `CHANGELOG.md`: one entry per round of work. `briefs/`: the task brief of 2026-12-15. `reviews/`: none yet.

# «جزیره هندورابی» — Hendorabi Island

- **Persian / English:** «جزیره هندورابی» / Hendorabi Island (as in `src/places.js`); city «کیش» / Kish
- **Province / country:** Hormozgan, Iran (Bandar-Lengeh county)
- **Scene:** `src/scenes/hendorabi-island.js` (placeholder); no parts folder `src/scenes/hendorabi-island/` yet
- **Live:** not yet (will be https://orapom.github.io/iran-scenes/hendorabi-island/ once built)
- **State:** not started. Only the shared placeholder scene file exists, untracked in git; `built` is not set in
  `src/places.js`.

## What it is
Hendorabi is a flat island of about 23 km² between Kish and Lavan, about 9 km off the mainland, with one small fishing village and the ruins of older settlements. The planned scene shows the very clear shallow water over coral, the white beach and the old village. Not built yet.

هندورابی جزیره‌ای هموار با مساحتی نزدیک به ۲۳ کیلومتر مربع میان کیش و لاوان، در حدود ۹ کیلومتری خشکی است، با یک روستای کوچک ماهیگیری و ویرانه‌های سکونتگاه‌های کهن‌تر. صحنهٔ برنامه‌ریزی‌شده آب بسیار زلال و کم‌عمق بر مرجان‌ها، ساحل سفید و روستای قدیمی را نشان می‌دهد. این صحنه هنوز ساخته نشده است.

## The viewpoint and why
Not chosen yet. Planned (brief, `briefs/2026-12-15-task.md`): very clear shallow water over coral, the white beach and the old village, from the viewpoint most photos use. Search terms in the brief: «جزیره هندورابی». No reference photos have been collected yet.

The placeholder camera (generic, not of the place): position (0, 2, 10), looking at (0, 4, −40), fov 42°.

## How it is built
Nothing of the place is built. What exists:

| Part | File(s) | How |
|---|---|---|
| placeholder | `src/scenes/hendorabi-island.js` | one flat 400 × 400 m `PlaneGeometry`, `MeshStandardMaterial` `#8a7f6a`, roughness 1, under the shared sky; empty `label`, `flock`, `update` and `applyColors` |
| loader | `src/view.js` (`LOADERS`) | `'hendorabi-island'` entry, in the working tree only, not committed |
| map entry | `src/places.js`, `src/map/islands.json` | pin, names, county, age; not `built` |

Rules for the build (brief): match the real shoreline, rock or coral terraces, beach and water colour, plants, wildlife and buildings; look clearly different from the other Gulf islands; show no military installation or equipment; log the exact viewpoint coordinates. Fish from `src/lib/fish.js`, birds from `src/lib/birds.js`, sky from `src/lib/sky.js` (repo standard for sea and island scenes).

## Day and night
Only the shared sky, sun, moon and stars over the flat placeholder; the scene has no lights of its own. Planned: day and night, with water and shore colours taken from photos at the same time of day and night lighting (if any) from night photos.

## Eras
`today` only (a natural place).

## Known gaps
Everything: the scene is a placeholder. No beach, village, coral or sea yet; no reference photos; `ref` in `src/places.js` is empty. The Persian `label` in the scene file is still empty.

## Frame time
Not measured yet (nothing to measure).

## History of the place
Hendorabi (also Hendurabi) is a flat island of about 22.8 km² between Kish and Lavan, about 9 km off the mainland at Chiruyeh ([Persian Wikipedia](https://fa.wikipedia.org/wiki/جزیره_هندورابی)). Its name is explained as coming from the Persian *andar-abi*, "inside the waters" ([English Wikipedia](https://en.wikipedia.org/wiki/Hendurabi)). In the 9th century Ibn Khordadbeh placed it seven farsakh from Lavan ([English Wikipedia: Lavan Island](https://en.wikipedia.org/wiki/Lavan_Island)). Near the village lie the ruins of two old settlements, al-Dorat and, about 1 km south-west, al-Sarat, where old artifacts have been found ([Persian Wikipedia](https://fa.wikipedia.org/wiki/جزیره_هندورابی)). The village is small, speaking Arabic and Persian; it counted 79 people in 2006 and 191 in 2016 ([English Wikipedia](https://en.wikipedia.org/wiki/Hendurabi); [Persian Wikipedia](https://fa.wikipedia.org/wiki/جزیره_هندورابی)). Islanders live mostly by fishing and diving; drinking water comes from a desalination plant, an airstrip and a jetty opened in 2017 (1396 SH), and in early 2011 a law added Hendorabi, with Greater and Lesser Farur, to the Kish free zone ([Persian Wikipedia](https://fa.wikipedia.org/wiki/جزیره_هندورابی)).

## Files here
- `SOURCES.md`: every reference image (none yet), and the sources cited above under "Other sources". `refs/`: the local copies (git-ignored; `node tools/fetch-refs.mjs hendorabi-island`).
- `NOTES.md`: measured facts and proportions with their sources.
- `CHANGELOG.md`: one entry per round of work. `briefs/`: the task brief of 2026-12-15. `reviews/`: none yet.

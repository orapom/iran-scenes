# «جزیره کیش» — Kish Island

- **Persian / English:** «جزیره کیش» / Kish Island (as in `src/places.js`); city «کیش» / Kish
- **Province / country:** Hormozgan, Iran (Bandar-Lengeh county)
- **Scene:** `src/scenes/kish-island.js` (placeholder); no parts folder `src/scenes/kish-island/` yet
- **Live:** not yet (will be https://orapom.github.io/iran-scenes/kish-island/ once built)
- **State:** not started. Only the shared placeholder scene file exists, untracked in git; `built` is not set in
  `src/places.js`.

## What it is
Kish is a low, flat island of raised coral reef in the northern Persian Gulf, about 91 km² in area. In the Middle Ages, as Qays, it was one of the great trading ports of the Gulf; since the 1970s it has been built up as a resort and, since the early 1990s, a free trade zone. The planned scene is the cargo ship aground on the south-west shore since 1966, at sunset, with the coral shallows around it. Not built yet.

کیش جزیره‌ای پست و هموار از صخره‌های مرجانیِ بالاآمده در شمال خلیج فارس است، با مساحتی نزدیک به ۹۱ کیلومتر مربع. در سده‌های میانه با نام «قیس» از بزرگ‌ترین بندرهای بازرگانی خلیج فارس بود و از دهه ۱۹۷۰ میلادی به مرکز گردشگری و سپس منطقه آزاد تجاری تبدیل شد. صحنهٔ برنامه‌ریزی‌شده کشتی باریِ به گل‌نشسته در ساحل جنوب‌غربی (از ۱۹۶۶) را در نور غروب، با آب‌های کم‌عمق مرجانی، نشان می‌دهد. این صحنه هنوز ساخته نشده است.

## The viewpoint and why
Not chosen yet. Planned (brief, `briefs/2026-12-15-task.md`): the stranded cargo ship on the south-west shore (aground since 1966) in sunset light, with the coral shallows, from the viewpoint most photos use; the ship's name must not be shown. Search terms in the brief: «جزیره کیش کشتی یونانی، ساحل مرجانی کیش». No reference photos have been collected yet.

The placeholder camera (generic, not of the place): position (0, 2, 10), looking at (0, 4, −40), fov 42°.

## How it is built
Nothing of the place is built. What exists:

| Part | File(s) | How |
|---|---|---|
| placeholder | `src/scenes/kish-island.js` | one flat 400 × 400 m `PlaneGeometry`, `MeshStandardMaterial` `#8a7f6a`, roughness 1, under the shared sky; empty `label`, `flock`, `update` and `applyColors` |
| loader | `src/view.js` (`LOADERS`) | `'kish-island'` entry, in the working tree only, not committed |
| map entry | `src/places.js`, `src/map/islands.json` | pin, names, county, age; not `built` |

Rules for the build (brief): match the real shoreline, rock or coral terraces, beach and water colour, plants, wildlife and buildings; look clearly different from the other Gulf islands; show no military installation or equipment; log the exact viewpoint coordinates. Fish from `src/lib/fish.js`, birds from `src/lib/birds.js`, sky from `src/lib/sky.js` (repo standard for sea and island scenes).

## Day and night
Only the shared sky, sun, moon and stars over the flat placeholder; the scene has no lights of its own. Planned: day and night, with water and shore colours taken from photos at the same time of day and night lighting (if any) from night photos.

## Eras
`today` only (a natural place).

## Known gaps
Everything: the scene is a placeholder. No ship, shore, coral, sea or sunset yet; no reference photos; `ref` in `src/places.js` is empty. The Persian `label` in the scene file is still empty.

## Frame time
Not measured yet (nothing to measure).

## History of the place
Kish appears in the account of the voyage of Nearchus, Alexander's admiral, in 325 BC, under the name Arakata; it has also been called Kamtina, Arakia and, in the Middle Ages, Qays ([English Wikipedia](https://en.wikipedia.org/wiki/Kish_Island); [Persian Wikipedia](https://fa.wikipedia.org/wiki/کیش)). The ruined city of Harireh, on the middle of the north coast, covers about 3 km² and is associated with the 8th century ([English Wikipedia](https://en.wikipedia.org/wiki/Kish_Island)). Under the Seljuks Kish became the largest trading centre of the Gulf, and a local dynasty, the Banu Qaisar, ruled from it until its last ruler was killed by the ruler of Hormuz in 626 AH (about 1229) ([Persian Wikipedia](https://fa.wikipedia.org/wiki/کیش)). Qays is named with Hormuz among the Gulf's great entrepôts of the period, and Ibn Khordadbeh, Yaqut and Ibn Battuta wrote about it ([English Wikipedia: Kingdom of Ormus](https://en.wikipedia.org/wiki/Kingdom_of_Ormus); [Persian Wikipedia](https://fa.wikipedia.org/wiki/کیش)). The Portuguese held it from 912 AH until 1031 AH (about 1622), when Safavid forces took back the Gulf islands ([Persian Wikipedia](https://fa.wikipedia.org/wiki/کیش)). From 1972 the island was developed for tourism and trade; a special trade zone was approved in 1989 and the free zone organisation set up in 1992 (Persian Wikipedia gives 1372 SH, 1993/94, for the free zone) ([English Wikipedia](https://en.wikipedia.org/wiki/Kish_Island); [Persian Wikipedia](https://fa.wikipedia.org/wiki/کیش)). On the south-west coast lies a cargo ship that ran aground in 1966 and was never salvaged ([English Wikipedia](https://en.wikipedia.org/wiki/Kish_Island)).

## Files here
- `SOURCES.md`: every reference image (none yet), and the sources cited above under "Other sources". `refs/`: the local copies (git-ignored; `node tools/fetch-refs.mjs kish-island`).
- `NOTES.md`: measured facts and proportions with their sources.
- `CHANGELOG.md`: one entry per round of work. `briefs/`: the task brief of 2026-12-15. `reviews/`: none yet.

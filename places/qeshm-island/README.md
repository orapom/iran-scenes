# «جزیره قشم» — Qeshm Island

- **Persian / English:** «جزیره قشم» / Qeshm Island (as in `src/places.js`); city «قشم» / Qeshm
- **Province / country:** Hormozgan («هرمزگان»), Iran; county Qeshm
- **Scene:** `src/scenes/qeshm-island.js` (placeholder); no parts folder `src/scenes/qeshm-island/` yet
- **Live:** not yet (will be https://orapom.github.io/iran-scenes/qeshm-island/ once built)
- **State:** not started. Only the shared placeholder scene file exists, untracked in git; `built` is not set in
  `src/places.js`.

## What it is
Qeshm is the largest island in the Persian Gulf, about 1,490 km² and 135 km long, lying in the Strait of Hormuz just off Bandar Abbas. Its Miocene–Pliocene rocks have been carved into canyons and pillars such as the Stars Valley and the Chahkuh gorge; it has the long Namakdan salt cave and, on its north coast, the Hara mangrove forests. The island is a UNESCO Global Geopark.

قشم بزرگ‌ترین جزیره خلیج فارس است، با حدود ۱۴۹۰ کیلومتر مربع وسعت و ۱۳۵ کیلومتر درازا، در تنگه هرمز و نزدیک بندرعباس. سنگ‌های میوسن و پلیوسن آن به دره‌ها و ستون‌هایی چون دره ستارگان و تنگه چاهکوه تراشیده شده‌اند؛ غار نمکدان و در کرانه شمالی، جنگل‌های حرا نیز در آن است. این جزیره ژئوپارک جهانی یونسکو است.

## The viewpoint and why
Not chosen yet. The brief (`briefs/2026-12-15-task.md`) asks for the single most recognisable view, one of Stars Valley (دره ستارگان), the Chahkuh gorge (تنگه چاهکوه) or the Hara mangroves (جنگل حرا), with the choice and reason logged, from the viewpoint most photos use, and the exact viewpoint coordinates. No reference photos have been collected yet.

The placeholder camera (generic, not of the place): position (0, 2, 10), looking at (0, 4, −40), fov 42°.

## How it is built
Nothing of the place is built. What exists:

| Part | File(s) | How |
|---|---|---|
| placeholder | `src/scenes/qeshm-island.js` | one flat 400 × 400 m `PlaneGeometry`, `MeshStandardMaterial` `#8a7f6a`, roughness 1, under the shared sky; camera (0, 2, 10) looking at (0, 4, −40), fov 42°; empty `label`, `flock`, `update` and `applyColors`; no `eras` export |
| loader | `src/view.js` (`LOADERS`) | `'qeshm-island'` entry, in the working tree only, not committed |

Rules for the build (brief and repo standards for sea and islands): the real shoreline, rock or coral terraces, beach and water colour, plants, wildlife and buildings; water and shore colours from photos at the same time of day; fish from `src/lib/fish.js`, birds from `src/lib/birds.js`; it must look clearly different from the other island scenes; no military installation or equipment; the exact viewpoint coordinates logged. The brief's method: at least 40 photos (most not from Commons, day and night, wide and close), measure proportions and colours from the best day and night photo before modelling, build, log and fix the 10 biggest differences, compare again; the sun and moon fully in frame on desktop and phone.

## Day and night
Only the shared sky over the flat placeholder. Planned: from night photos of the chosen spot (Stars Valley is visited at night for its sky; to be checked against photos).

## Eras
`today` only (one state; no `eras` export).

## Known gaps
Everything, starting with the choice of view. No reference photos yet; `ref` in `src/places.js` is empty.

## Frame time
Not measured yet.

## History of the place
Qeshm's rocks are Miocene–Pliocene (the Mishan and Aghajari formations) and its marine terraces were raised in the Quaternary (`src/places.js`). Because of its place near the mouth of the Gulf it was attacked over the centuries by many powers, among them the Portuguese, the English and the Dutch ([Wikipedia: Qeshm Island](https://en.wikipedia.org/wiki/Qeshm_Island)). In 1622 an Anglo-Persian force took Qeshm from the Portuguese, in the same campaign that ended Portuguese rule at Hormuz (same source); a Portuguese fort of that time still stands on the island (same source). The Hara mangroves (Avicennia marina, locally *harra*) on Qeshm and the facing mainland cover about 20 × 20 km of tidal channels; the Hara Protected Area was set up in 1972 ([Wikipedia: Mangrove forests of Qeshm](https://en.wikipedia.org/wiki/Mangrove_forests_of_Qeshm)). The Namakdan salt cave, about 6.6 km long, is the key site of the Qeshm Island UNESCO Global Geopark (Wikipedia: Qeshm Island).

## Files here
- `SOURCES.md`: every reference image (none yet), and the sources used for the history. `refs/`: the local copies
  (git-ignored; `node tools/fetch-refs.mjs qeshm-island`).
- `NOTES.md`: measured facts and proportions with their sources.
- `CHANGELOG.md`: one entry per round of work. `briefs/`: the task brief of 2026-12-15. `reviews/`: none yet.

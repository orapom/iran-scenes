# «جزیره لارک» — Larak Island

- **Persian / English:** «جزیره لارک» / Larak Island (as in `src/places.js`); city «قشم» / Qeshm
- **Province / country:** Hormozgan, Iran (Qeshm county)
- **Scene:** `src/scenes/larak-island.js` (placeholder); no parts folder `src/scenes/larak-island/` yet
- **Live:** not yet (will be https://orapom.github.io/iran-scenes/larak-island/ once built)
- **State:** not started. Only the shared placeholder scene file exists, untracked in git; `built` is not set in
  `src/places.js`.

## What it is
Larak is a rugged salt-dome island east of Qeshm in the Strait of Hormuz, of sandstone, rock salt and iron oxide, with one living village and the ruin of a fort from the Portuguese period on its north side. The planned scene shows the salt-dome hills, the old fort by the shore and the coral water. Not built yet.

لارک جزیره‌ای ناهموار از نوع گنبد نمکی در شرق قشم، در تنگه هرمز، است؛ از ماسه‌سنگ، نمک و اکسید آهن، با یک روستای مسکونی و ویرانهٔ قلعه‌ای از دوره پرتغالی‌ها در شمال جزیره. صحنهٔ برنامه‌ریزی‌شده تپه‌های گنبد نمکی، قلعهٔ کهنه در کنار ساحل و آب مرجانی را نشان می‌دهد. این صحنه هنوز ساخته نشده است.

## The viewpoint and why
Not chosen yet. Planned (brief, `briefs/2026-12-15-task.md`): the rugged salt-dome hills, the old fort by the shore and the coral water, from the viewpoint most photos use. Search terms in the brief: «جزیره لارک قلعه پرتغالی ها». No reference photos have been collected yet.

The placeholder camera (generic, not of the place): position (0, 2, 10), looking at (0, 4, −40), fov 42°.

## How it is built
Nothing of the place is built. What exists:

| Part | File(s) | How |
|---|---|---|
| placeholder | `src/scenes/larak-island.js` | one flat 400 × 400 m `PlaneGeometry`, `MeshStandardMaterial` `#8a7f6a`, roughness 1, under the shared sky; empty `label`, `flock`, `update` and `applyColors` |
| loader | `src/view.js` (`LOADERS`) | `'larak-island'` entry, in the working tree only, not committed |
| map entry | `src/places.js`, `src/map/islands.json` | pin, names, county, age; not `built` |

Rules for the build (brief): match the real shoreline, rock or coral terraces, beach and water colour, plants, wildlife and buildings; look clearly different from the other Gulf islands; show no military installation or equipment; log the exact viewpoint coordinates. Fish from `src/lib/fish.js`, birds from `src/lib/birds.js`, sky from `src/lib/sky.js` (repo standard for sea and island scenes).

## Day and night
Only the shared sky, sun, moon and stars over the flat placeholder; the scene has no lights of its own. Planned: day and night, with water and shore colours taken from photos at the same time of day and night lighting (if any) from night photos.

## Eras
`today` only (a natural place).

## Known gaps
Everything: the scene is a placeholder. No hills, fort, shore or sea yet; no reference photos; `ref` in `src/places.js` is empty. The Persian `label` in the scene file is still empty.

## Frame time
Not measured yet (nothing to measure).

## History of the place
Larak is a salt dome east of Qeshm; its surface is sandstone, rock salt and iron oxide, and its hills rise to about 138 m ([English Wikipedia](https://en.wikipedia.org/wiki/Larak_Island)). During the Portuguese–Safavid wars of the 16th century the Portuguese built fortresses on Larak, Qeshm and Hormuz (same source). Larak Fort, in the north of the island, dates from that period; after Hormuz was taken in 1622 and Portuguese power in the Gulf ended, the island's rulers used it as a prison, and it also sheltered villagers when heavy rains destroyed their houses ([Persian Wikipedia](https://fa.wikipedia.org/wiki/جزیره_لارک)). The island was caught up in the Iran–Iraq war ([English Wikipedia](https://en.wikipedia.org/wiki/Larak_Island)). Its one living settlement is Larak Shahri on the north-east coast; Larak Kuhi in the inland hills was abandoned in the mid-1970s (same source). The soil is too poor to farm, and people live by fishing, diving and, more recently, tourism ([Persian Wikipedia](https://fa.wikipedia.org/wiki/جزیره_لارک)).

## Files here
- `SOURCES.md`: every reference image (none yet), and the sources cited above under "Other sources". `refs/`: the local copies (git-ignored; `node tools/fetch-refs.mjs larak-island`).
- `NOTES.md`: measured facts and proportions with their sources.
- `CHANGELOG.md`: one entry per round of work. `briefs/`: the task brief of 2026-12-15. `reviews/`: none yet.

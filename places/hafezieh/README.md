# «حافظیه» — Hafezieh

- **Persian / English:** «حافظیه» / Hafezieh (as in `src/places.js`); city «شیراز» / Shiraz
- **Province / country:** Fars, Iran (Shiraz county)
- **Scene:** `src/scenes/hafezieh.js` (placeholder); no parts folder `src/scenes/hafezieh/` yet
- **Live:** not yet (will be https://orapom.github.io/iran-scenes/hafezieh/ once built)
- **State:** not started. Only the shared placeholder scene file exists, untracked in git; `built` is not set in
  `src/places.js`.

## What it is
The Hafezieh is the tomb and garden of Hafez, the great 14th-century Persian lyric poet, in Shiraz. Over the marble tombstone stands an open pavilion of eight columns on a stepped platform, under a copper dome shaped like a dervish hat and a ceiling of coloured tilework; behind it runs the long stone hall of columns that goes back to the Zand period. The present pavilion and garden date from the late 1930s. Not built yet.

حافظیه آرامگاه و باغ حافظ، غزل‌سرای بزرگ پارسی‌گوی سدهٔ ۱۴ میلادی، در شیراز است. بر سنگ مرمرین مزار، کوشکی باز با هشت ستون بر سکویی پله‌دار ایستاده، با گنبدی مسی به شکل کلاه درویشان و سقفی از کاشی‌کاری رنگین؛ پشت آن تالار دراز ستون‌دار سنگی است که به دوره زندیه بازمی‌گردد. کوشک و باغ کنونی از اواخر دهه ۱۹۳۰ میلادی است. این صحنه هنوز ساخته نشده است.

## The viewpoint and why
Not chosen yet. Planned (brief, `briefs/2026-12-15-task.md`): the classic view that shows the pavilion, its steps and some of the tiled ceiling from below, with the hall of columns behind, pools, orange trees, tall cypresses and pines, flower beds and a few visitors. To be chosen from photos (search terms in the brief: «حافظیه شیراز», «حافظیه شب», "Tomb of Hafez night"). No reference photos have been collected yet.

The placeholder camera (generic, not of the place): position (0, 2, 10), looking at (0, 4, −40), fov 42°.

## How it is built
Nothing of the place is built. What exists:

| Part | File(s) | How |
|---|---|---|
| placeholder | `src/scenes/hafezieh.js` | one flat 400 × 400 m `PlaneGeometry`, `MeshStandardMaterial` `#8a7f6a`, roughness 1, under the shared sky; empty `label`, `flock`, `update` and `applyColors` |
| loader | `src/view.js` (`LOADERS`) | `'hafezieh'` entry, in the working tree only, not committed |
| map entry | `src/places.js` | pin, names, county, age; not `built` |

Rules for the build (brief and repo standard for historic buildings): calligraphy only as plausible abstract bands unless the correct verse can be rendered exactly with a freely licensed font, never wrong text; measured plan and elevation in NOTES.md; a few visitors from `src/lib/people.js`; birds from `src/lib/birds.js`.

## Day and night
Only the shared sky, sun, moon and stars over the flat placeholder. Planned (brief): night is the place's most famous state, with warm light on the columns, the glowing tiled ceiling and reflections in the pools; to be taken from night photos.

## Eras
`today` only. The brief says the building is complete today, so there is no `today` / `complete` switch.

## Known gaps
Everything: the scene is a placeholder. No pavilion, hall, garden, pools or trees yet; no reference photos; no plan collected. No inscription text confirmed. The Persian `label` in the scene file is still empty.

## Frame time
Not measured yet (nothing to measure).

## History of the place
Hafez died in Shiraz in 1389 or 1390 (the sources give both) and was buried in the Mosalla area north of the city ([English Wikipedia: Hafez](https://en.wikipedia.org/wiki/Hafez); [Persian Wikipedia](https://fa.wikipedia.org/wiki/آرامگاه_حافظ)). In 1452 the Timurid governor Abul-Qasim Babur had a small domed memorial built over the grave, with a pool in front ([English Wikipedia: Tomb of Hafez](https://en.wikipedia.org/wiki/Tomb_of_Hafez)); Shah Abbas I and later Nader Shah had it repaired ([Persian Wikipedia](https://fa.wikipedia.org/wiki/آرامگاه_حافظ)). In 1773 Karim Khan Zand enlarged and walled the site and built a hall with four large stone columns, which split it into a front court and a cemetery behind; he also laid the marble slab over the grave, carved in nastaliq with two ghazals ([English Wikipedia: Tomb of Hafez](https://en.wikipedia.org/wiki/Tomb_of_Hafez); [Persian Wikipedia](https://fa.wikipedia.org/wiki/آرامگاه_حافظ)). Qajar-era work followed: a restoration in 1857, an enclosure in 1878, and the iron screen around 1901 ([English Wikipedia: Tomb of Hafez](https://en.wikipedia.org/wiki/Tomb_of_Hafez)). In 1935 the Ministry of Education commissioned the present building, designed by a French archaeologist and built in the late 1930s (the dates given range from 1938 to 1940): the grave was raised on five steps under a copper dome on eight columns about 10 m tall, and sixteen columns were added to Karim Khan's four to make a 56 × 7 m hall (same source; [Persian Wikipedia](https://fa.wikipedia.org/wiki/آرامگاه_حافظ)). The Commons category is [Tomb of Hafez](https://commons.wikimedia.org/wiki/Category:Tomb_of_Hafez).

## Files here
- `SOURCES.md`: every reference image (none yet), and the sources cited above under "Other sources". `refs/`: the local copies (git-ignored; `node tools/fetch-refs.mjs hafezieh`).
- `NOTES.md`: measured facts and proportions with their sources.
- `CHANGELOG.md`: one entry per round of work. `briefs/`: the task brief of 2026-12-15. `reviews/`: none yet.

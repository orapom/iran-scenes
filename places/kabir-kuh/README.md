# «کبیرکوه» — Kabir Kuh

- **Persian / English:** «کبیرکوه» / Kabir Kuh (as in `src/places.js`); city «ایلام» / Ilam
- **Province / country:** Ilam, Iran (Badre county; Ilam county before 2019)
- **Scene:** `src/scenes/kabir-kuh.js` (placeholder); no parts folder `src/scenes/kabir-kuh/` yet
- **Live:** not yet (will be https://orapom.github.io/iran-scenes/kabir-kuh/ once built)
- **State:** not started. Only the shared placeholder scene file exists, untracked in git; `built` is not set in
  `src/places.js`.

## What it is
Kabir Kuh is one of the long ranges of the Zagros, a single folded anticline of Cretaceous limestone running north-west to south-east through Ilam province, with oak woodland on its slopes. The planned scene shows the long folded ridge with its flatirons and gorges, oak woods and a green valley in spring. Not built yet.

کبیرکوه یکی از رشته‌کوه‌های دراز زاگرس است: تاقدیسی یکپارچه از سنگ‌آهک کرتاسه که از شمال‌غرب به جنوب‌شرق در استان ایلام کشیده شده و دامنه‌هایش را جنگل بلوط پوشانده است. صحنهٔ برنامه‌ریزی‌شده یال دراز چین‌خورده با لایه‌های سنگی‌اش و دره‌های تنگ، جنگل بلوط و دره‌ای سبز در بهار را نشان می‌دهد. این صحنه هنوز ساخته نشده است.

## The viewpoint and why
Not chosen yet. Planned (brief, `briefs/2026-12-15-task.md`): the long folded limestone ridge with flatirons and gorges, oak woodland on the slopes and a green valley in spring, from the classic viewpoint most photos use (search terms in the brief: «کبیرکوه ایلام», "Kabir Kuh Ilam"). No reference photos have been collected yet.

The placeholder camera (generic, not of the place): position (0, 2, 10), looking at (0, 4, −40), fov 42°.

## How it is built
Nothing of the place is built. What exists:

| Part | File(s) | How |
|---|---|---|
| placeholder | `src/scenes/kabir-kuh.js` | one flat 400 × 400 m `PlaneGeometry`, `MeshStandardMaterial` `#8a7f6a`, roughness 1, under the shared sky; empty `label`, `flock`, `update` and `applyColors` |
| loader | `src/view.js` (`LOADERS`) | `'kabir-kuh'` entry, in the working tree only, not committed |
| map entry | `src/places.js` | pin, names, county, age; not `built` |

Rules for the build (repo standard for nature scenes): terrain from elevation data (dataset named in SOURCES.md); plant and bird species named and sourced; sky from `src/lib/sky.js`.

## Day and night
Only the shared sky, sun, moon and stars over the flat placeholder; no night lighting of its own. Planned: day and night.

## Eras
`today` only (a natural place).

## Known gaps
Everything: the scene is a placeholder. No terrain, ridge, oaks or valley yet; no elevation data or reference photos; viewpoint not chosen. The Persian `label` in the scene file is still empty.

## Frame time
Not measured yet (nothing to measure).

## History of the place
Kabir Kuh runs north-west to south-east through Ilam province near the Lorestan border, beginning about 20 km south of Ilam and reaching towards Andimeshk in Khuzestan ([English Wikipedia](https://en.wikipedia.org/wiki/Kabir_Kuh)). Its length is given as 175 km (about 160 km in Persian Wikipedia) and its width as 48–80 km, and it is built mainly of Cretaceous sedimentary rock (same source; [Persian Wikipedia](https://fa.wikipedia.org/wiki/منطقه_حفاظت‌شده_کبیرکوه)). The range divides the region into Pishkuh to the east, with steep, well-watered and wooded valleys, and the dry Poshtkuh to the west ([English Wikipedia](https://en.wikipedia.org/wiki/Kabir_Kuh)). Part of its north-eastern flank collapsed in the prehistoric Seymareh landslide, one of the largest known (same source). The Kabir Kuh Protected Area, 17,923 ha, was designated in October 2001; Iranian oak dominates its upper slopes, and it is home to brown bear, leopard, wild goat, wolf and striped hyena, 46 recorded bird species and a rare stand of about 100 Caucasian wingnut trees ([Persian Wikipedia](https://fa.wikipedia.org/wiki/منطقه_حفاظت‌شده_کبیرکوه)). Its highest peak is given as Kan Seifi, 2,790 m, in English Wikipedia and as Varzarin, 3,062 m, in Persian Wikipedia (both sources). The Commons category is [Kabir Kuh](https://commons.wikimedia.org/wiki/Category:Kabir_Kuh).

## Files here
- `SOURCES.md`: every reference image (none yet), and the sources cited above under "Other sources". `refs/`: the local copies (git-ignored; `node tools/fetch-refs.mjs kabir-kuh`).
- `NOTES.md`: measured facts and proportions with their sources.
- `CHANGELOG.md`: one entry per round of work. `briefs/`: the task brief of 2026-12-15. `reviews/`: none yet.

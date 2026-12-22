# «جزیره تنب بزرگ» — Greater Tunb Island

- **Persian / English:** «جزیره تنب بزرگ» / Greater Tunb Island (as in `src/places.js`); city «بوموسا» / Bu Musa
- **Province / country:** Hormozgan, Iran (Bu Musa county)
- **Scene:** `src/scenes/greater-tunb-island.js` (placeholder); no parts folder `src/scenes/greater-tunb-island/` yet
- **Live:** not yet (will be https://orapom.github.io/iran-scenes/greater-tunb-island/ once built)
- **State:** not started. Only the shared placeholder scene file exists, untracked in git; `built` is not set in
  `src/places.js`.

## What it is
Greater Tunb is a low, round, dry island of about 10.5 km² in the eastern Persian Gulf, with a white lighthouse on its highest point near the north-west corner. The planned scene shows the low round island, the lighthouse and the beach, with gazelles if they are documented. Not built yet.

تنب بزرگ جزیره‌ای کم‌ارتفاع، گرد و خشک با مساحتی نزدیک به ۱۰٫۵ کیلومتر مربع در شرق خلیج فارس است، با فانوس دریایی سفیدی بر بلندترین نقطه‌اش نزدیک گوشهٔ شمال‌غربی. صحنهٔ برنامه‌ریزی‌شده جزیرهٔ گرد و کم‌ارتفاع، فانوس دریایی و ساحل را نشان می‌دهد، و آهوها را اگر مستند باشند. این صحنه هنوز ساخته نشده است.

## The viewpoint and why
Not chosen yet. Planned (brief, `briefs/2026-12-15-task.md`): the low round dry island, the lighthouse and the beach, with gazelles if documented, from the viewpoint most photos use (or, where photos are few, the best view that satellite images, charts and travel reports support). Search terms in the brief: «جزیره تنب بزرگ». No reference photos have been collected yet.

The placeholder camera (generic, not of the place): position (0, 2, 10), looking at (0, 4, −40), fov 42°.

## How it is built
Nothing of the place is built. What exists:

| Part | File(s) | How |
|---|---|---|
| placeholder | `src/scenes/greater-tunb-island.js` | one flat 400 × 400 m `PlaneGeometry`, `MeshStandardMaterial` `#8a7f6a`, roughness 1, under the shared sky; empty `label`, `flock`, `update` and `applyColors` |
| loader | `src/view.js` (`LOADERS`) | `'greater-tunb-island'` entry, in the working tree only, not committed |
| map entry | `src/places.js`, `src/map/islands.json` | pin, names, county, age; not `built` |

Rules for the build (brief): match the real shoreline, rock or coral terraces, beach and water colour, plants, wildlife and buildings; look clearly different from the other Gulf islands; show no military installation or equipment; log the exact viewpoint coordinates. Fish from `src/lib/fish.js`, birds from `src/lib/birds.js`, sky from `src/lib/sky.js` (repo standard for sea and island scenes).

## Day and night
Only the shared sky, sun, moon and stars over the flat placeholder; the scene has no lights of its own. Planned: day and night, with water and shore colours taken from photos at the same time of day and night lighting (if any) from night photos.

## Eras
`today` only (a natural place).

## Known gaps
Everything: the scene is a placeholder. No island, lighthouse, beach or sea yet; no reference photos; `ref` in `src/places.js` is empty. The Persian `label` in the scene file is still empty.

## Frame time
Not measured yet (nothing to measure).

## History of the place
Greater Tunb (Persian *Tonb-e Bozorg*) is an island of about 10.3 km²; its highest point, in the northern hills, is 53 m above the sea ([English Wikipedia](https://en.wikipedia.org/wiki/Greater_Tunb); [Persian Wikipedia](https://fa.wikipedia.org/wiki/تنب_بزرگ)). From about 1330 until 1507 the Tunbs belonged to the Kings of Hormuz; after the Portuguese were expelled in 1622 they were tied to Fars, and later the Qasimi family, rulers of Ras al-Khaimah, controlled them for about a century ([English Wikipedia](https://en.wikipedia.org/wiki/Greater_Tunb)). The lighthouse, a white tower of about 24–25 m on the highest point near the north-west corner, was built under British administration and passed to Iran in 1974; sources give 1912, 1914 or "unknown" for its date ([The National](https://www.thenationalnews.com/uae/a-beacon-of-a-faded-era-on-greater-tunb-1.481628); [Lighthouses of Southwestern Iran](https://www.ibiblio.org/lighthouse/irnsw.htm)). On 30 November 1971, as British protection ended, Iran took the island ([English Wikipedia](https://en.wikipedia.org/wiki/Greater_Tunb); [Persian Wikipedia](https://fa.wikipedia.org/wiki/تنب_بزرگ)). Iran administers it in Bu Musa county, Hormozgan, and in 2024 Tonb-e Bozorg was made a city ([Persian Wikipedia](https://fa.wikipedia.org/wiki/تنب_بزرگ)); the UAE claims the island as part of Ras al-Khaimah ([English Wikipedia](https://en.wikipedia.org/wiki/Greater_Tunb)).

## Files here
- `SOURCES.md`: every reference image (none yet), and the sources cited above under "Other sources". `refs/`: the local copies (git-ignored; `node tools/fetch-refs.mjs greater-tunb-island`).
- `NOTES.md`: measured facts and proportions with their sources.
- `CHANGELOG.md`: one entry per round of work. `briefs/`: the task brief of 2026-12-15. `reviews/`: none yet.

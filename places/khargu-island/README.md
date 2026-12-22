# «جزیره خارگو» — Khargu Island

- **Persian / English:** «جزیره خارگو» / Khargu Island (as in `src/places.js`); city «بوشهر» / Bushehr
- **Province / country:** Bushehr, Iran (Bushehr county)
- **Scene:** `src/scenes/khargu-island.js` (placeholder); no parts folder `src/scenes/khargu-island/` yet
- **Live:** not yet (will be https://orapom.github.io/iran-scenes/khargu-island/ once built)
- **State:** not started. Only the shared placeholder scene file exists, untracked in git; `built` is not set in
  `src/places.js`.

## What it is
Khargu is a long, narrow, low island of sand and coral just north of Kharg, a national natural monument and a breeding place for birds. The planned scene shows the long low island, birds, turtles and very clear shallows. Not built yet.

خارگو جزیره‌ای دراز، باریک و کم‌ارتفاع از شن و مرجان، درست در شمال خارگ است؛ اثر طبیعی ملی و زادگاه پرندگان. صحنهٔ برنامه‌ریزی‌شده جزیرهٔ دراز و پست، پرندگان، لاک‌پشت‌ها و آب‌های کم‌عمق بسیار زلال را نشان می‌دهد. این صحنه هنوز ساخته نشده است.

## The viewpoint and why
Not chosen yet. Planned (brief, `briefs/2026-12-15-task.md`): a long low sand and coral island, birds, turtles, very clear shallows, from the viewpoint most photos use (or, where photos are few, the best view that satellite images, charts and travel reports support). Search terms in the brief: «جزیره خارگو». No reference photos have been collected yet.

The placeholder camera (generic, not of the place): position (0, 2, 10), looking at (0, 4, −40), fov 42°.

## How it is built
Nothing of the place is built. What exists:

| Part | File(s) | How |
|---|---|---|
| placeholder | `src/scenes/khargu-island.js` | one flat 400 × 400 m `PlaneGeometry`, `MeshStandardMaterial` `#8a7f6a`, roughness 1, under the shared sky; empty `label`, `flock`, `update` and `applyColors` |
| loader | `src/view.js` (`LOADERS`) | `'khargu-island'` entry, in the working tree only, not committed |
| map entry | `src/places.js`, `src/map/islands.json` | pin, names, county, age; not `built` |

Rules for the build (brief): match the real shoreline, rock or coral terraces, beach and water colour, plants, wildlife and buildings; look clearly different from the other Gulf islands; show no military installation or equipment; log the exact viewpoint coordinates. Fish from `src/lib/fish.js`, birds from `src/lib/birds.js`, sky from `src/lib/sky.js` (repo standard for sea and island scenes).

## Day and night
Only the shared sky, sun, moon and stars over the flat placeholder; the scene has no lights of its own. Planned: day and night, with water and shore colours taken from photos at the same time of day and night lighting (if any) from night photos.

## Eras
`today` only (a natural place).

## Known gaps
Everything: the scene is a placeholder. No island, beach, birds, turtles or sea yet; no reference photos; `ref` in `src/places.js` is empty. Bird species not yet named by a source. The Persian `label` in the scene file is still empty.

## Frame time
Not measured yet (nothing to measure).

## History of the place
Khargu is a long, narrow island just north of Kharg; Persian Wikipedia gives it as about 5 km long and 600 m wide, though its own figures differ ([Persian Wikipedia](https://fa.wikipedia.org/wiki/جزیره_خارگو)). Its history is tied to Kharg's: Mir Muhanna of Bandar Rig sent forces from it against the Dutch on Kharg, and British forces later used it as a base for taking Kharg (same source). Kharg, Khargu and Rig were once holdings of the Hayat Davoudi ([Persian Wikipedia: جزیره خارگ](https://fa.wikipedia.org/wiki/جزیره_خارگ)). A jetty and storage buildings left from the Iran–Iraq war still stand ([Persian Wikipedia](https://fa.wikipedia.org/wiki/جزیره_خارگو)). Iran's Department of Environment registered it as a national natural monument on 12 Bahman 1386 (1 February 2008), and it is a breeding place for birds (same source). A 16 m lattice tower at its northern end carries a navigation light ([Lighthouses of Southwestern Iran](https://www.ibiblio.org/lighthouse/irnsw.htm)).

## Files here
- `SOURCES.md`: every reference image (none yet), and the sources cited above under "Other sources". `refs/`: the local copies (git-ignored; `node tools/fetch-refs.mjs khargu-island`).
- `NOTES.md`: measured facts and proportions with their sources.
- `CHANGELOG.md`: one entry per round of work. `briefs/`: the task brief of 2026-12-15. `reviews/`: none yet.

# «جزیره هنگام» — Hengam Island

- **Persian / English:** «جزیره هنگام» / Hengam Island (as in `src/places.js`); city «قشم» / Qeshm
- **Province / country:** Hormozgan, Iran (Qeshm county)
- **Scene:** `src/scenes/hengam-island.js` (placeholder); no parts folder `src/scenes/hengam-island/` yet
- **Live:** not yet (will be https://orapom.github.io/iran-scenes/hengam-island/ once built)
- **State:** not started. Only the shared placeholder scene file exists, untracked in git; `built` is not set in
  `src/places.js`.

## What it is
Hengam is a small salt-dome island about 2 km south of Qeshm, with three fishing villages. It is known for its dark, glittering "silver" beach, the dolphins offshore, and its turtles and gazelles. The planned scene shows the silver beach, with dolphins and gazelles if photos show them. Not built yet.

هنگام جزیره‌ای کوچک از نوع گنبد نمکی در حدود ۲ کیلومتری جنوب قشم است، با سه روستای ماهیگیری. ساحل تیره و درخشانش که «ساحل نقره‌ای» نام گرفته، دلفین‌های آب‌های پیرامون، لاک‌پشت‌ها و آهوهایش آن را شناخته کرده‌اند. صحنهٔ برنامه‌ریزی‌شده ساحل نقره‌ای را نشان می‌دهد، با دلفین‌ها و، اگر عکس‌ها نشان دهند، آهوها. این صحنه هنوز ساخته نشده است.

## The viewpoint and why
Not chosen yet. Planned (brief, `briefs/2026-12-15-task.md`): the glittering dark-silver beach, dolphins, and gazelles if photos show them, from the viewpoint most photos use (or, where photos are few, the best view that satellite images, charts and travel reports support). Search terms in the brief: «جزیره هنگام دلفین، ساحل نقره ای هنگام». No reference photos have been collected yet.

The placeholder camera (generic, not of the place): position (0, 2, 10), looking at (0, 4, −40), fov 42°.

## How it is built
Nothing of the place is built. What exists:

| Part | File(s) | How |
|---|---|---|
| placeholder | `src/scenes/hengam-island.js` | one flat 400 × 400 m `PlaneGeometry`, `MeshStandardMaterial` `#8a7f6a`, roughness 1, under the shared sky; empty `label`, `flock`, `update` and `applyColors` |
| loader | `src/view.js` (`LOADERS`) | `'hengam-island'` entry, in the working tree only, not committed |
| map entry | `src/places.js`, `src/map/islands.json` | pin, names, county, age; not `built` |

Rules for the build (brief): match the real shoreline, rock or coral terraces, beach and water colour, plants, wildlife and buildings; look clearly different from the other Gulf islands; show no military installation or equipment; log the exact viewpoint coordinates. Fish from `src/lib/fish.js`, birds from `src/lib/birds.js`, sky from `src/lib/sky.js` (repo standard for sea and island scenes).

## Day and night
Only the shared sky, sun, moon and stars over the flat placeholder; the scene has no lights of its own. Planned: day and night, with water and shore colours taken from photos at the same time of day and night lighting (if any) from night photos.

## Eras
`today` only (a natural place).

## Known gaps
Everything: the scene is a placeholder. No beach, sea, dolphins or hills yet; no reference photos; `ref` in `src/places.js` is empty. The Persian `label` in the scene file is still empty.

## Frame time
Not measured yet (nothing to measure).

## History of the place
Hengam is a low island about 2 km south of Qeshm; its highest point is a hill of about 106 m ([English Wikipedia](https://en.wikipedia.org/wiki/Hengam_Island)). Portuguese forces held it in the Safavid era, and in the Qajar era British forces were stationed there; Britain recognised Iran's sovereignty on paper but in practice kept Iran from exercising it ([Persian Wikipedia](https://fa.wikipedia.org/wiki/جزیره_هنگام)). In 1928 (1307 SH) Iranian ships went to the island to assert Iranian control, and in late 1932 (Aban 1311 SH) the British forces left and Iran took full control (same source). The 2016 census counted 521 people in three villages, Hengam-e Jadid, Hengam-e Qadim and Gheil (same source). Fishing has long been the main living; today it goes with selling shells and handicrafts, eco-lodges and fish farming, and visitors come for the dolphins, hawksbill turtles, gazelles, the silvery beach and the glowing water at night ([Persian Wikipedia](https://fa.wikipedia.org/wiki/جزیره_هنگام); [English Wikipedia](https://en.wikipedia.org/wiki/Hengam_Island)).

## Files here
- `SOURCES.md`: every reference image (none yet), and the sources cited above under "Other sources". `refs/`: the local copies (git-ignored; `node tools/fetch-refs.mjs hengam-island`).
- `NOTES.md`: measured facts and proportions with their sources.
- `CHANGELOG.md`: one entry per round of work. `briefs/`: the task brief of 2026-12-15. `reviews/`: none yet.

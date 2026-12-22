# «جنگل ابر» — Abr Forest

- **Persian / English:** «جنگل ابر» / Abr Forest (as in `src/places.js`); city and county «شاهرود» / Shahrud
- **Province / country:** «سمنان» / Semnan, Iran
- **Scene:** `src/scenes/abr-forest.js` (placeholder); no parts folder `src/scenes/abr-forest/` yet
- **Live:** not yet (will be https://orapom.github.io/iran-scenes/abr-forest/ once built)
- **State:** not started. Only the shared placeholder scene file exists, untracked in git; `built` is not set in
  `src/places.js`.

## What it is
The Abr ("Cloud") Forest is a high Hyrcanian broadleaf forest in Bastam district of Shahrud County, on the ridges
between the Semnan side and the Golestan side of the eastern Alborz. It is known for the sea of cloud that rises from
the Caspian lowlands and flows between and below its ridges. It is part of the Hyrcanian Forests, a UNESCO World
Heritage site since 2019, and a relic of the broadleaf forests that covered much of the northern temperate zone
25–50 million years ago.

جنگل ابر جنگلی پهن‌برگ و کوهستانی از جنگل‌های هیرکانی در بخش بسطام شهرستان شاهرود است، بر ستیغ‌هایی در مرز
استان‌های سمنان و گلستان. نام آن از دریای ابری است که از دشت‌های کرانهٔ دریای کاسپین بالا می‌آید و میان و زیر ستیغ‌ها
روان می‌شود. این جنگل بخشی از جنگل‌های هیرکانی است که از سال ۲۰۱۹ در فهرست میراث جهانی یونسکو جای دارد، و بازماندهٔ
جنگل‌های پهن‌برگی است که ۲۵ تا ۵۰ میلیون سال پیش بخش بزرگی از نیمکرهٔ شمالی را پوشانده بود.

## The viewpoint and why
Not chosen yet. The brief (`briefs/2026-12-15-task.md`) asks for the classic view most photos use: from a high
clearing looking over the cloud sea, forest ridges rising out of it, near trees framing the picture. The clouds are the
main subject: soft volume with lit tops and blue shaded hollows, flowing slowly over the saddles and through the trees.
No reference photos have been collected yet, so no photo has been matched to a camera.

The placeholder camera (generic, not of the place): position (0, 2, 10), looking at (0, 4, −40), fov 42°.

## How it is built
Nothing of the place is built. What exists:

| Part | File(s) | How |
|---|---|---|
| placeholder | `src/scenes/abr-forest.js` | one flat 400 × 400 m `PlaneGeometry`, `MeshStandardMaterial` `#8a7f6a`, roughness 1, under the shared sky; empty `label`, `flock`, `update` and `applyColors` |
| loader | `src/view.js` (`LOADERS`) | `'abr-forest'` entry, in the working tree only, not committed |

Planned (from the brief): terrain of rolling ridges, Hyrcanian trees (beech, hornbeam, oak, maple, some juniper at the
dry edge) with real branching and mossy trunks near the camera, and the cloud sea as volume. Patterns to copy: forest
and mist from `src/scenes/masuleh/`, terrain from `src/scenes/damavand/`.

## Day and night
Only the shared sky over the flat placeholder. Planned (brief): at night a moonlit, silver cloud sea and stars; a camp
fire or tent glow only if night photos show one.

## Eras
`today` only (a natural place).

## Known gaps
Everything: viewpoint, terrain (from elevation data, still to be chosen and named in SOURCES.md), trees, the cloud sea,
night, the Persian `label`. No reference photos yet. `ref` in `src/places.js` is empty (no Commons category).

## Frame time
Not measured yet.

## History of the place
The Hyrcanian forests along the southern Caspian coast are relics of broadleaf forests that covered much of the
northern temperate zone 25–50 million years ago; their dominant tree is the Oriental beech, with hornbeam, chestnut-
leaved oak and Persian ironwood ([Wikipedia: Caspian Hyrcanian mixed forests](https://en.wikipedia.org/wiki/Caspian_Hyrcanian_mixed_forests);
[UNESCO: Hyrcanian Forests](https://whc.unesco.org/en/list/1584)). The Abr Forest lies in Bastam district of Shahrud
County, roughly on the border of Semnan and Golestan provinces ([Persian Wikipedia: جنگل ابر](https://fa.wikipedia.org/wiki/%D8%AC%D9%86%DA%AF%D9%84_%D8%A7%D8%A8%D8%B1)).
Trees named there include oak, maple, alder, elm, hornbeam, beech, wild cherry, yew and Persian ironwood. It was added
to Iran's list of natural heritage in February 2011 and declared a protected area of 10,496 ha in February 2015 (same
source). The Hyrcanian Forests, of which it is part, were inscribed as a UNESCO World Heritage site on 5 July 2019
(same sources). The 25–50 million year figure is the age of the forest type, not of a landform, which is why
`src/places.js` keeps it as a note without a date (site work log, which took it from the UNESCO page and the
[IUCN World Heritage Outlook](https://worldheritageoutlook.iucn.org/node/1805)).

## Files here
- `SOURCES.md`: every reference image (none yet). `refs/`: the local copies (git-ignored; `node tools/fetch-refs.mjs abr-forest`).
- `NOTES.md`: measured facts and proportions with their sources.
- `CHANGELOG.md`: one entry per round of work. `briefs/`: the task brief of 2026-12-15. `reviews/`: none yet.

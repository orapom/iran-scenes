# «کوهرنگ و زردکوه» — Kuhrang and Zard-Kuh

- **Persian / English:** «کوهرنگ و زردکوه» / Kuhrang and Zard-Kuh (as in `src/places.js`); city «کوهرنگ» / Kuhrang
- **Province / country:** Chaharmahal and Bakhtiari, Iran (Kuhrang county)
- **Scene:** `src/scenes/kuhrang.js` (placeholder); no parts folder `src/scenes/kuhrang/` yet
- **Live:** not yet (will be https://orapom.github.io/iran-scenes/kuhrang/ once built)
- **State:** not started. Only the shared placeholder scene file exists, untracked in git; `built` is not set in
  `src/places.js`.

## What it is
Kuhrang lies high in the central Zagros under Zard Kuh, a limestone range of over 4,000 m where the Karun and the Zayandeh Rud begin. It is known for the Kuhrang tunnel, which sends water east to the Zayandeh Rud, and for its spring plains of crown imperials ("inverted tulips"). The planned scene is either the tunnel waterfall or the tulip plain with snowy Zard Kuh behind, to be decided from photos. Not built yet.

کوهرنگ در بلندی‌های زاگرس مرکزی، زیر زردکوه، رشته‌ای آهکی با بلندی بیش از ۴۰۰۰ متر، جای دارد که کارون و زاینده‌رود از آن سرچشمه می‌گیرند. تونل کوهرنگ که آب را به سوی زاینده‌رود می‌برد و دشت‌های لالهٔ واژگون در بهار آن را شناخته کرده‌اند. صحنهٔ برنامه‌ریزی‌شده یا آبشار تونل است یا دشت لاله‌های واژگون با زردکوه برف‌پوش در پشت آن، که از روی عکس‌ها انتخاب خواهد شد. این صحنه هنوز ساخته نشده است.

## The viewpoint and why
Not chosen yet. The brief leaves it to the photos: the Kuhrang tunnel waterfall, or the plain of inverted tulips (the brief names *Fritillaria imperialis*) with snowy Zard Kuh behind; if tulips, they are to be modelled exactly, nodding red bells under a leaf tuft (search terms in the brief: «چشمه کوهرنگ», «تونل کوهرنگ آبشار», «دشت لاله واژگون کوهرنگ»). No reference photos have been collected yet.

The placeholder camera (generic, not of the place): position (0, 2, 10), looking at (0, 4, −40), fov 42°.

## How it is built
Nothing of the place is built. What exists:

| Part | File(s) | How |
|---|---|---|
| placeholder | `src/scenes/kuhrang.js` | one flat 400 × 400 m `PlaneGeometry`, `MeshStandardMaterial` `#8a7f6a`, roughness 1, under the shared sky; empty `label`, `flock`, `update` and `applyColors` |
| loader | `src/view.js` (`LOADERS`) | `'kuhrang'` entry, in the working tree only, not committed |
| map entry | `src/places.js` | pin, names, county, age; not `built` |

Rules for the build (repo standard for nature scenes): terrain from elevation data (dataset named in SOURCES.md); plant and bird species named and sourced; sky from `src/lib/sky.js`.

## Day and night
Only the shared sky, sun, moon and stars over the flat placeholder; no night lighting of its own. Planned: day and night.

## Eras
`today` only (a natural place).

## Known gaps
Everything: the scene is a placeholder. Everything: the subject (waterfall or tulip plain) is not chosen; no terrain, water or plants; no elevation data or reference photos. The Persian `label` in the scene file is still empty.

## Frame time
Not measured yet (nothing to measure).

## History of the place
Kuhrang county lies high in the central Zagros, with an average elevation of about 2,350 m; it is one of the coldest and snowiest parts of Iran, with about 1,350 mm of precipitation a year ([Persian Wikipedia](https://fa.wikipedia.org/wiki/کوهرنگ)). It became a county in 2001, and its people are Bakhtiari ([English Wikipedia: Kuhrang County](https://en.wikipedia.org/wiki/Kuhrang_County)). Above it rises Zard Kuh, a limestone range whose highest peak, Kolonchin, is given as 4,221 m (sources differ), with small glaciers ([English Wikipedia: Zard-Kuh](https://en.wikipedia.org/wiki/Zard-Kuh)). The Karun and the Zayandeh Rud both begin near Zard Kuh ([English Wikipedia: Karun](https://en.wikipedia.org/wiki/Karun); [English Wikipedia: Zayanderud](https://en.wikipedia.org/wiki/Zayanderud)). Sending Kuhrang water east to the Zayandeh Rud had been attempted since the time of Shah Abbas I, but was only done with the Kuhrang 1 dam and tunnel, built in 1948–1954 about 4 km south-west of Chelgerd: a 10 m masonry dam and a 2.8 km tunnel ([English Wikipedia: Kuhrang Dam and Tunnel 1](https://en.wikipedia.org/wiki/Kuhrang_Dam_and_Tunnel_1)); Kuhrang 2 and 3 followed ([English Wikipedia: Kuhrang County](https://en.wikipedia.org/wiki/Kuhrang_County)). On the slopes of Mount Mili, reached through Bonvastaki village, lies the plain of inverted tulips, 3,600 ha at 2,500–2,800 m, of which 379 ha is a protected natural monument; the flowers open in early April and last into May ([Persian Wikipedia: دشت لاله‌های واژگون کوهرنگ](https://fa.wikipedia.org/wiki/دشت_لاله‌های_واژگون_کوهرنگ)). The Commons category is [Kuhrang](https://commons.wikimedia.org/wiki/Category:Kuhrang).

## Files here
- `SOURCES.md`: every reference image (none yet), and the sources cited above under "Other sources". `refs/`: the local copies (git-ignored; `node tools/fetch-refs.mjs kuhrang`).
- `NOTES.md`: measured facts and proportions with their sources.
- `CHANGELOG.md`: one entry per round of work. `briefs/`: the task brief of 2026-12-15. `reviews/`: none yet.

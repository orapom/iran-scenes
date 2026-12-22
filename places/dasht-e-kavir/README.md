# «دشت کویر» — Dasht-e Kavir

- **Persian / English:** «دشت کویر» / Dasht-e Kavir (as in `src/places.js`); city «سمنان» / Semnan
- **Province / country:** Semnan, Iran (Shahrud county)
- **Scene:** `src/scenes/dasht-e-kavir.js` (placeholder); no parts folder `src/scenes/dasht-e-kavir/` yet
- **Live:** not yet (will be https://orapom.github.io/iran-scenes/dasht-e-kavir/ once built)
- **State:** not started. Only the shared placeholder scene file exists, untracked in git; `built` is not set in
  `src/places.js`.

## What it is
The Dasht-e Kavir, the Great Salt Desert, fills the middle of the Iranian plateau between the Alborz and the Lut, about 77,600 km² of salt-crusted mud flats, salt marshes and dunes. The pin is on its Semnan side. The planned scene must look clearly different from the Lut kaluts and from Namak Lake. Not built yet.

دشت کویر، کویر نمک بزرگ، میانهٔ فلات ایران را میان البرز و لوت پر کرده است: نزدیک به ۷۷٬۶۰۰ کیلومتر مربع پهنه‌های گلی با پوستهٔ نمک، باتلاق‌های نمکی و تپه‌های شنی. نشانگر نقشه در بخش سمنانی آن است. صحنهٔ برنامه‌ریزی‌شده باید آشکارا با کلوت‌های لوت و دریاچه نمک فرق داشته باشد. این صحنه هنوز ساخته نشده است.

## The viewpoint and why
Not chosen yet. Planned (brief, `briefs/2026-12-15-task.md`): the classic viewpoint most photos use, chosen from photos, for example salt-crusted mud with dunes and dark hills beyond (search terms in the brief: «دشت کویر سمنان», «کویر ریگ جن», "Dasht-e Kavir salt"). No reference photos have been collected yet.

The placeholder camera (generic, not of the place): position (0, 2, 10), looking at (0, 4, −40), fov 42°.

## How it is built
Nothing of the place is built. What exists:

| Part | File(s) | How |
|---|---|---|
| placeholder | `src/scenes/dasht-e-kavir.js` | one flat 400 × 400 m `PlaneGeometry`, `MeshStandardMaterial` `#8a7f6a`, roughness 1, under the shared sky; empty `label`, `flock`, `update` and `applyColors` |
| loader | `src/view.js` (`LOADERS`) | `'dasht-e-kavir'` entry, in the working tree only, not committed |
| map entry | `src/places.js` | pin, names, county, age; not `built` |

Rules for the build (repo standard for nature scenes): terrain from elevation data (dataset named in SOURCES.md); plant and bird species named and sourced; sky from `src/lib/sky.js`.

## Day and night
Only the shared sky, sun, moon and stars over the flat placeholder. Planned (brief): at night, the desert sky at its richest. A desert scene may keep its own sky look (OWN_SKY in `src/pages/scene.js`).

## Eras
`today` only (a natural place).

## Known gaps
Everything: the scene is a placeholder. No terrain, salt crust, dunes or hills yet; no elevation data or reference photos; the exact viewpoint is not chosen. The Persian `label` in the scene file is still empty.

## Frame time
Not measured yet (nothing to measure).

## History of the place
The Dasht-e Kavir lies in the middle of the Iranian plateau, stretching from the Alborz in the north-west to the Lut desert in the south-east, across parts of Khorasan, Semnan, Tehran, Isfahan and Yazd provinces ([English Wikipedia](https://en.wikipedia.org/wiki/Dasht-e_Kavir)). It covers about 77,600 km² and is about 800 km long; its width is given as 320, 500 or about 600 km (same source; [Persian Wikipedia](https://fa.wikipedia.org/wiki/دشت_کویر)). Winter rain and runoff from the mountains fill seasonal lakes and marshes, and strong evaporation leaves thick salt crusts on the mud; the central salt marsh is about 320 × 160 km ([English Wikipedia](https://en.wikipedia.org/wiki/Dasht-e_Kavir)). The salt marshes make travel in the eastern basin very dangerous ([Persian Wikipedia](https://fa.wikipedia.org/wiki/دشت_کویر)). Over a year temperatures can vary by as much as 70 °C ([English Wikipedia](https://en.wikipedia.org/wiki/Dasht-e_Kavir)). On the western edge lies Kavir National Park, home to wild goats and sheep, gazelles, striped hyenas, wolves and Persian leopards ([English Wikipedia: Kavir National Park](https://en.wikipedia.org/wiki/Kavir_National_Park)); old travel routes cross it, among them the cobbled Siahkuh road of the Shah Abbas era and caravanserais such as Sefidab and Marnjab ([Persian Wikipedia: پارک ملی کویر](https://fa.wikipedia.org/wiki/پارک_ملی_کویر)). The Commons category is [Dasht-e Kavir](https://commons.wikimedia.org/wiki/Category:Dasht-e_Kavir).

## Files here
- `SOURCES.md`: every reference image (none yet), and the sources cited above under "Other sources". `refs/`: the local copies (git-ignored; `node tools/fetch-refs.mjs dasht-e-kavir`).
- `NOTES.md`: measured facts and proportions with their sources.
- `CHANGELOG.md`: one entry per round of work. `briefs/`: the task brief of 2026-12-15. `reviews/`: none yet.

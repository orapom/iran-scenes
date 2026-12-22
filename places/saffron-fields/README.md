# «مزرعه زعفران» — Saffron Fields

- **Persian / English:** «مزرعه زعفران» / Saffron Fields (as in `src/places.js`); city «تربت حیدریه» / Torbat-e Heydarieh
- **Province / country:** Razavi Khorasan («خراسان رضوی»), Iran; county Torbat-e Heydarieh
- **Scene:** `src/scenes/saffron-fields.js` (placeholder); no parts folder `src/scenes/saffron-fields/` yet
- **Live:** not yet (will be https://orapom.github.io/iran-scenes/saffron-fields/ once built)
- **State:** not started. Only the shared placeholder scene file exists, untracked in git; `built` is not set in
  `src/places.js`.

## What it is
Saffron is the dried red stigma of the saffron crocus (*Crocus sativus*), which flowers in autumn; Iran is its main grower and Torbat-e Heydarieh, in Khorasan, is one of its best-known centres. This place is not one named field but a typical saffron field near the city at harvest, soon after dawn in mid-autumn, when the purple flowers are picked by hand. The real field area is still to be chosen and its coordinates logged.

زعفران کلاله سرخ و خشک‌شده گل زعفران (*Crocus sativus*) است که در پاییز گل می‌دهد. ایران بزرگ‌ترین تولیدکننده آن است و تربت حیدریه در خراسان از شناخته‌شده‌ترین کانون‌های آن. این صحنه یک مزرعه نام‌دار نیست، بلکه مزرعه زعفرانی نمونه در نزدیکی شهر هنگام برداشت است، اندکی پس از سپیده‌دم در میانه پاییز، که گل‌های بنفش با دست چیده می‌شوند.

## The viewpoint and why
Not chosen yet. The brief (`briefs/2026-12-15-task.md`) asks for a low camera among the flowers, rows leading to low bare hills, a few pickers bent over with baskets in the middle distance; a mud wall, trees or a village only if photos show them. A real field area near the city is to be chosen and its coordinates logged. No reference photos have been collected yet (news photo sets are named as the best source).

The placeholder camera (generic, not of the place): position (0, 2, 10), looking at (0, 4, −40), fov 42°.

## How it is built
Nothing of the place is built. What exists:

| Part | File(s) | How |
|---|---|---|
| placeholder | `src/scenes/saffron-fields.js` | one flat 400 × 400 m `PlaneGeometry`, `MeshStandardMaterial` `#8a7f6a`, roughness 1, under the shared sky; camera (0, 2, 10) looking at (0, 4, −40), fov 42°; empty `label`, `flock`, `update` and `applyColors`; no `eras` export |
| loader | `src/view.js` (`LOADERS`) | `'saffron-fields'` entry, in the working tree only, not committed |

Rules for the build (repo standards for nature): terrain from elevation data, the dataset named in SOURCES.md; plants, birds and fish named and sourced; the sky from `src/lib/sky.js`. Pickers from `src/lib/people.js` with the right local wardrobe. The brief: the flowers are the soul of the scene, at true size, near ones as real geometry (petal curl, translucency, veins, dew), mid field instanced, no repeated stamps visible. The brief's method: at least 40 photos (most not from Commons, day and night, wide and close), measure proportions and colours from the best day and night photo before modelling, build, log and fix the 10 biggest differences, compare again; the sun and moon fully in frame on desktop and phone.

## Day and night
Only the shared sky over the flat placeholder. Planned (brief): moonlight on the petals, very rich stars, a few village lights.

## Eras
`today` only (one state; no `eras` export).

## Known gaps
Everything: field, flowers, soil and rows, hills, pickers, night, the Persian `label`. No reference photos yet; `ref` in `src/places.js` is empty; no `age` entry.

## Frame time
Not measured yet.

## History of the place
Saffron's origin is debated; Iran, Mesopotamia, India and Greece have all been suggested ([Wikipedia: Saffron](https://en.wikipedia.org/wiki/Saffron)). The English word comes through Old French and Medieval Latin from the Persian *zafarān* (same source). The crocus is sterile and grown from corms planted mostly in June, 7–15 cm deep; its flowers open only in October, after most other plants have set seed (same source). About 150,000 flowers, or 440,000 hand-picked stigmas, make one kilogram, which is why saffron is so costly (same source). Iranian saffron is graded as sargol (red tips only), pushal, bunch and konge (same source). In Persian it is called «زعفران» and counted the most precious Iranian spice ([Persian Wikipedia: زعفران](https://fa.wikipedia.org/wiki/%D8%B2%D8%B9%D9%81%D8%B1%D8%A7%D9%86)). Torbat-e Heydarieh, the city near the field, takes its name from the tomb of the Sufi Qutb al-Din Haydar ([Wikipedia: Torbat-e Heydarieh](https://en.wikipedia.org/wiki/Torbat-e_Heydarieh)).

## Files here
- `SOURCES.md`: every reference image (none yet), and the sources used for the history. `refs/`: the local copies
  (git-ignored; `node tools/fetch-refs.mjs saffron-fields`).
- `NOTES.md`: measured facts and proportions with their sources.
- `CHANGELOG.md`: one entry per round of work. `briefs/`: the task brief of 2026-12-15. `reviews/`: none yet.

# «جزیره تنب کوچک» — Lesser Tunb Island

- **Persian / English:** «جزیره تنب کوچک» / Lesser Tunb Island (as in `src/places.js`); city «بوموسا» / Bu Musa
- **Province / country:** Hormozgan («هرمزگان»), Iran; county Bu Musa (`Bumusa` in `src/places.js`)
- **Scene:** `src/scenes/lesser-tunb-island.js` (placeholder); no parts folder `src/scenes/lesser-tunb-island/` yet
- **Live:** not yet (will be https://orapom.github.io/iran-scenes/lesser-tunb-island/ once built)
- **State:** not started. Only the shared placeholder scene file exists, untracked in git; `built` is not set in
  `src/places.js`.

## What it is
Lesser Tunb is a small, triangular, rocky island in the eastern Persian Gulf, about 13 km west of Greater Tunb and some 50 km south of Bandar Lengeh, in Bu Musa county of Hormozgan. It covers about 2 km² and rises to about 35 m; it has no civilian population. Like the other salt-dome islands of the Gulf it is made of rock pushed up from the Hormuz Series (`src/places.js`).

جزیره تنب کوچک جزیره‌ای کوچک، سنگی و سه‌گوش در خاور خلیج فارس است، حدود ۱۳ کیلومتر در باختر تنب بزرگ و حدود ۵۰ کیلومتر در جنوب بندر لنگه، از شهرستان بوموسا در استان هرمزگان. مساحت آن حدود ۲ کیلومتر مربع و بلندترین نقطه‌اش حدود ۳۵ متر است و ساکن غیرنظامی ندارد. این جزیره نیز مانند دیگر جزیره‌های گنبد نمکی خلیج فارس از سنگ‌های سری هرمز بیرون زده است.

## The viewpoint and why
Not chosen yet. The brief (`briefs/2026-12-15-task.md`) asks for the view most photos use or, since photos of this island are scarce, the view that satellite images, charts and travel reports best support, and to log which and the exact viewpoint coordinates. Its subject: a small triangular rocky island with dark low hills and sea birds. No reference photos have been collected yet.

The placeholder camera (generic, not of the place): position (0, 2, 10), looking at (0, 4, −40), fov 42°.

## How it is built
Nothing of the place is built. What exists:

| Part | File(s) | How |
|---|---|---|
| placeholder | `src/scenes/lesser-tunb-island.js` | one flat 400 × 400 m `PlaneGeometry`, `MeshStandardMaterial` `#8a7f6a`, roughness 1, under the shared sky; camera (0, 2, 10) looking at (0, 4, −40), fov 42°; empty `label`, `flock`, `update` and `applyColors`; no `eras` export |
| loader | `src/view.js` (`LOADERS`) | `'lesser-tunb-island'` entry, in the working tree only, not committed |

Rules for the build (brief and repo standards for sea and islands): the real shoreline, rock or coral terraces, beach and water colour, plants, wildlife and buildings; water and shore colours from photos at the same time of day; fish from `src/lib/fish.js`, birds from `src/lib/birds.js`; it must look clearly different from the other island scenes; no military installation or equipment; the exact viewpoint coordinates logged. The brief's method: at least 40 photos (most not from Commons, day and night, wide and close), measure proportions and colours from the best day and night photo before modelling, build, log and fix the 10 biggest differences, compare again; the sun and moon fully in frame on desktop and phone.

## Day and night
Only the shared sky over the flat placeholder. Planned: night from night photos, if any exist; otherwise moonlight only, logged as such.

## Eras
`today` only (one state; no `eras` export).

## Known gaps
Everything: viewpoint, island shape and hills, shore, water, birds, night, the Persian `label`. No reference photos yet; `ref` in `src/places.js` is empty.

## Frame time
Not measured yet.

## History of the place
The name comes from a southern Persian word *tonb* or *tomb*, "hill" or "low rise"; Lesser Tunb was also called Nabiu Tonb ([Wikipedia: Greater and Lesser Tunbs](https://en.wikipedia.org/wiki/Greater_and_Lesser_Tunbs); [Persian Wikipedia: تنب کوچک](https://fa.wikipedia.org/wiki/%D8%AA%D9%86%D8%A8_%DA%A9%D9%88%DA%86%DA%A9)). Medieval Persian geographies of the 12th and 14th centuries already mention Greater Tunb (same English source). From about 1330 the Tunbs belonged to the kingdom of Hormuz, which fell to the Portuguese in 1507; they stayed in the Hormuz-Portuguese domain until the Portuguese were driven from the Persian coast in 1622 (same source). In the 18th and 19th centuries the islands were tied to Bandar Lengeh and the province of Fars, while the rulers of the southern shore also claimed them; the British authorities in the Gulf dealt with the question several times (same source). Iran administers the island today as part of Hormozgan; the United Arab Emirates disputes its sovereignty (same source). It is about 2 km², triangular, with sandy and rocky ground and a highest point of about 35 m (Persian Wikipedia).

## Files here
- `SOURCES.md`: every reference image (none yet), and the sources used for the history. `refs/`: the local copies
  (git-ignored; `node tools/fetch-refs.mjs lesser-tunb-island`).
- `NOTES.md`: measured facts and proportions with their sources.
- `CHANGELOG.md`: one entry per round of work. `briefs/`: the task brief of 2026-12-15. `reviews/`: none yet.

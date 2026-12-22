# «دریای کاسپین (مازندران)» — Caspian Sea

- **Persian / English:** «دریای کاسپین (مازندران)» / Caspian Sea (as in `src/places.js`); in Persian the sea is
  «دریای کاسپین» or «دریای مازندران» only
- **Province / country:** «مازندران» / Mazandaran, Iran; county «چالوس» / Chalus (the map pin is at sea)
- **Scene:** `src/scenes/caspian-sea.js` (placeholder); no parts folder `src/scenes/caspian-sea/` yet
- **Live:** not yet (will be https://orapom.github.io/iran-scenes/caspian-sea/ once built)
- **State:** not started. Only the shared placeholder scene file exists, untracked in git; `built` is not set in
  `src/places.js`.

## What it is
The Caspian Sea is the largest inland body of water in the world, shared by Iran, Azerbaijan, Russia, Kazakhstan and
Turkmenistan; its surface lies about 27 m below sea level and its water is about a third as salty as the ocean. Iran
holds its southern shore, where the green wall of the Alborz rises close behind a narrow coastal plain of rice fields,
towns and dark sand beaches. The scene is meant to show that shore in Mazandaran or Gilan (the exact spot not chosen
yet), clearly different from the Persian Gulf.

دریای کاسپین (دریای مازندران) بزرگ‌ترین پهنهٔ آبی درون‌خشکی جهان است و ایران، جمهوری آذربایجان، روسیه، قزاقستان و
ترکمنستان در کرانه‌های آن‌اند. سطح آن حدود ۲۷ متر پایین‌تر از سطح دریاهای آزاد است و شوری آبش حدود یک‌سوم شوری
اقیانوس است. کرانهٔ جنوبی آن از آن ایران است، جایی که دیوارهٔ سبز البرز در پسِ دشت ساحلی باریکی از شالیزارها، شهرها و
ساحل‌های ماسهٔ تیره سر برمی‌آورد. این صحنه قرار است همین کرانه را در مازندران یا گیلان نشان دهد (جای دقیق هنوز برگزیده
نشده) و آشکارا با خلیج فارس متفاوت باشد.

## The viewpoint and why
Not chosen yet; the brief (`briefs/2026-12-15-task.md`) leaves the exact spot on the Mazandaran or Gilan coast to the
builder, to be logged. It asks for the classic beach view: grey-green water, long low breakers with foam on dark sand,
driftwood and shells, reeds or alder forest, the green Alborz in cloud behind if the view allows, wooden fishing boats
and nets, gulls, perhaps a seal far out. No reference photos have been collected yet.

The placeholder camera (generic, not of the place): position (0, 2, 10), looking at (0, 4, −40), fov 42°.

## How it is built
Nothing of the place is built. What exists:

| Part | File(s) | How |
|---|---|---|
| placeholder | `src/scenes/caspian-sea.js` | one flat 400 × 400 m `PlaneGeometry`, `MeshStandardMaterial` `#8a7f6a`, roughness 1, under the shared sky; empty `label`, `flock`, `update` and `applyColors` |
| loader | `src/view.js` (`LOADERS`) | `'caspian-sea'` entry, in the working tree only, not committed |

Planned: water and shore colours from photos at the same time of day, fish (if any) from `src/lib/fish.js`, gulls from
`src/lib/birds.js`, the sky from `src/lib/sky.js` (repo standards for sea scenes).

## Day and night
Only the shared sky over the flat placeholder. Planned (brief): the moon's path on the water, the lights of a coastal
town, fishing lamps.

## Eras
`today` only (a natural place).

## Known gaps
Everything: the spot, water, waves, beach, forest and mountains behind, boats, birds, night, the Persian `label`. No
reference photos yet; `ref` in `src/places.js` is empty (no Commons category).

## Frame time
Not measured yet.

## History of the place
The Caspian covers about 371,000 km², stretches about 1,200 km from north to south and reaches 1,023 m deep in its
southern basin; its surface is about 27 m below sea level and its salinity about 1.2 %
([Wikipedia: Caspian Sea](https://en.wikipedia.org/wiki/Caspian_Sea)). The South Caspian Basin is a remnant of the
ancient Paratethys Sea (same source); `src/places.js` dates its separation from the ocean to the late Miocene, about
5.5 million years ago, and calls it an enclosed lake through the Pliocene. Its only native marine mammal is the Caspian
seal, and six sturgeon species are native to it (same source). The Iranian shore belongs to Gilan, Mazandaran and
Golestan provinces; the map pin lies off the Chalus coast of Mazandaran (`src/places.js`).

## Files here
- `SOURCES.md`: every reference image (none yet). `refs/`: the local copies (git-ignored; `node tools/fetch-refs.mjs caspian-sea`).
- `NOTES.md`: measured facts and proportions with their sources.
- `CHANGELOG.md`: one entry per round of work. `briefs/`: the task brief of 2026-12-15. `reviews/`: none yet.

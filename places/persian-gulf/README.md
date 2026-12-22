# «خلیج فارس» — Persian Gulf

- **Persian / English:** «خلیج فارس» / Persian Gulf (as in `src/places.js`); city «بوشهر» / Bushehr
- **Province / country:** Bushehr («بوشهر»), Iran; county Bushehr (the pin is at sea, `atSea: true`)
- **Scene:** `src/scenes/persian-gulf.js` (placeholder); no parts folder `src/scenes/persian-gulf/` yet
- **Live:** not yet (will be https://orapom.github.io/iran-scenes/persian-gulf/ once built)
- **State:** not started. Only the shared placeholder scene file exists, untracked in git; `built` is not set in
  `src/places.js`.

## What it is
The Persian Gulf is the shallow inland sea between Iran and the Arabian Peninsula, about 251,000 km², joined to the Gulf of Oman by the Strait of Hormuz. This place is the sea itself, not one spot on it: the map pin is a point off Bushehr, and the brief asks for a typical view of the Gulf as a living sea, the surface with a wooden lenj and dolphins and, below the waterline in the same frame, the reef with its fish and a turtle.

خلیج فارس دریای کم‌ژرفای میان ایران و شبه‌جزیره عربستان است، با حدود ۲۵۱ هزار کیلومتر مربع وسعت، که از راه تنگه هرمز به دریای عمان می‌پیوندد. این صحنه خود دریاست، نه نقطه‌ای خاص از آن: نشان نقشه نقطه‌ای در دریا روبه‌روی بوشهر است و طرح کار نمایی نمونه از خلیج فارس به‌عنوان دریایی زنده می‌خواهد، رویه آب با لنج چوبی و دلفین‌ها و، زیر خط آب در همان قاب، آب‌سنگ با ماهی‌ها و یک لاک‌پشت.

## The viewpoint and why
Not chosen yet; there is no fixed spot to match. The brief (`briefs/2026-12-15-task.md`) asks for a split view with the waterline across the frame: above, the real sky, sun or moon and a turquoise-to-deep-blue sea with true waves, foam and sun glitter, a traditional wooden lenj under way with correct hull and rigging, dolphins now and then and a low coast or island on the horizon; below, coral, reef fish and a turtle of kinds photos show in Iranian waters, sun shafts, caustics, blue-green falloff and drifting particles. On the phone the waterline sits higher. It must look different from hormuz-island. No reference photos have been collected yet.

The placeholder camera (generic, not of the place): position (0, 2, 10), looking at (0, 4, −40), fov 42°.

## How it is built
Nothing of the place is built. What exists:

| Part | File(s) | How |
|---|---|---|
| placeholder | `src/scenes/persian-gulf.js` | one flat 400 × 400 m `PlaneGeometry`, `MeshStandardMaterial` `#8a7f6a`, roughness 1, under the shared sky; camera (0, 2, 10) looking at (0, 4, −40), fov 42°; empty `label`, `flock`, `update` and `applyColors`; no `eras` export |
| loader | `src/view.js` (`LOADERS`) | `'persian-gulf'` entry, in the working tree only, not committed |

Rules for the build (repo standards for sea scenes): water colours from photos at the same time of day; fish from `src/lib/fish.js`; species of coral, fish and turtle named and sourced; the lenj's hull and rigging from photos. The brief's method: at least 40 photos (most not from Commons, day and night, wide and close), measure proportions and colours from the best day and night photo before modelling, build, log and fix the 10 biggest differences, compare again; the sun and moon fully in frame on desktop and phone.

## Day and night
Only the shared sky over the flat placeholder. Planned (brief): the moon's path on the sea, lamps on the lenj, a faint glow in the waves.

## Eras
`today` only (one state; no `eras` export).

## Known gaps
Everything: sea surface, underwater, lenj, dolphins, reef life, the split view, night, the Persian `label`. No reference photos yet; `ref` in `src/places.js` is empty.

## Frame time
Not measured yet.

## History of the place
The Gulf floor was dry land at the last glacial maximum; the sea began to flood the basin as the ice melted, reached the central basin about 12,500 years ago and today's shoreline 7,000–6,000 years ago (`src/places.js` age note; [Wikipedia: Persian Gulf](https://en.wikipedia.org/wiki/Persian_Gulf) puts the start of the flooding at about 15,000 years ago). Late in the fourth millennium BC the Dilmun civilisation held its southern part (same source). From the Achaemenid period (550–330 BC) the name "Persian Sea" appears often in written texts, and the Achaemenids kept naval bases along its shores (same source). Under the Sasanians (224–651) it was, with the Silk Road, a main trade route; the port of Siraf on its northern shore traded as far as China (same source). In 1507 the Portuguese took Hormuz and held sway for over a century, until Shah Abbas, with English naval support, took Hormuz from them in 1622 (same source). The Gulf has many fishing grounds, rocky and coral reefs and pearl oysters, and its ecology has been harmed by industry and oil spills (same source).

## Files here
- `SOURCES.md`: every reference image (none yet), and the sources used for the history. `refs/`: the local copies
  (git-ignored; `node tools/fetch-refs.mjs persian-gulf`).
- `NOTES.md`: measured facts and proportions with their sources.
- `CHANGELOG.md`: one entry per round of work. `briefs/`: the task brief of 2026-12-15. `reviews/`: none yet.

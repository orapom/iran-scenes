# «جاده چالوس» — Chalus Road

- **Persian / English:** «جاده چالوس» / Chalus Road (as in `src/places.js`); city and county «کرج» / Karaj
- **Province / country:** «البرز» / Alborz, Iran
- **Scene:** `src/scenes/chalus-road.js` (placeholder); no parts folder `src/scenes/chalus-road/` yet
- **Live:** not yet (will be https://orapom.github.io/iran-scenes/chalus-road/ once built)
- **State:** not started. Only the shared placeholder scene file exists, untracked in git; `built` is not set in
  `src/places.js`.

## What it is
Chalus Road (Road 59) is the 160 km mountain road from Karaj over the Alborz to Chalus on the Caspian coast, built in
1931–33 and known for its tight bends, rock walls and gorges, and the green (or autumn) valleys it climbs through. Its
Kandovan Tunnel at the pass, opened in 1938, was one of the first road tunnels in Iran. The scene is planned on the
Karaj side, in Alborz province.

جاده چالوس (جادهٔ ۵۹) راهی کوهستانی به درازای ۱۶۰ کیلومتر است که از کرج از رشته‌کوه البرز می‌گذرد و به چالوس در
کرانهٔ دریای کاسپین می‌رسد. ساخت آن در ۱۳۱۰ آغاز شد و در ۱۳۱۲ گشوده شد، و پیچ‌های تند، دیواره‌های سنگی، تنگه‌ها و
دره‌های سبز یا پاییزی‌اش آن را نامدار کرده است. تونل کندوان در گردنه، که در ۱۳۱۷ گشوده شد، از نخستین تونل‌های جاده‌ای
ایران بود. صحنه در بخش کرج، در استان البرز، در نظر گرفته شده است.

## The viewpoint and why
Not chosen yet. The brief (`briefs/2026-12-15-task.md`) asks for the most recognisable viewpoint on the Karaj side:
the reservoir or the bends, with the winding two-lane road through a deep green or autumn valley, rock walls, the
river, retaining walls and a tunnel or gallery. No reference photos have been collected yet.

The placeholder camera (generic, not of the place): position (0, 2, 10), looking at (0, 4, −40), fov 42°.

## How it is built
Nothing of the place is built. What exists:

| Part | File(s) | How |
|---|---|---|
| placeholder | `src/scenes/chalus-road.js` | one flat 400 × 400 m `PlaneGeometry`, `MeshStandardMaterial` `#8a7f6a`, roughness 1, under the shared sky; empty `label`, `flock`, `update` and `applyColors` |
| loader | `src/view.js` (`LOADERS`) | `'chalus-road'` entry, in the working tree only, not committed |

## Day and night
Only the shared sky over the flat placeholder. Planned (brief): a few moving cars; at night their head and tail lights.

## Eras
`today` only.

## Known gaps
Everything: viewpoint, terrain (from elevation data, to be named in SOURCES.md), the road, river, walls, tunnel, trees,
cars, night, the Persian `label`. No reference photos yet; the Commons category `Chalus_Road` in `src/places.js` is one
place to start.

## Frame time
Not measured yet.

## History of the place
The road was begun in 1931 and opened in 1933, under Reza Shah (`src/places.js`, age entry). It runs about 160 km from
Karaj in Alborz province to Chalus in Mazandaran, crossing the Alborz
([Wikipedia: Chalus Road](https://en.wikipedia.org/wiki/Chalus_Road)). Its main tunnel, the Kandovan Tunnel, was begun
in 1935 and officially opened on 17 May 1938; it is 1,883 m long and reaches about 2,700 m, below the Kandovan Pass at
about 3,030 m ([Wikipedia: Kandovan Tunnel](https://en.wikipedia.org/wiki/Kandovan_Tunnel)). It was part of the
Tehran–Caspian highway (same source). Photos of the road are gathered in the Commons category
[Chalus Road](https://commons.wikimedia.org/wiki/Category:Chalus_Road).

## Files here
- `SOURCES.md`: every reference image (none yet). `refs/`: the local copies (git-ignored; `node tools/fetch-refs.mjs chalus-road`).
- `NOTES.md`: measured facts and proportions with their sources.
- `CHANGELOG.md`: one entry per round of work. `briefs/`: the task brief of 2026-12-15. `reviews/`: none yet.

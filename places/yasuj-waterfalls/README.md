# «آبشارهای یاسوج» — Yasuj Waterfalls

- **Persian / English:** «آبشارهای یاسوج» / Yasuj Waterfalls (as in `src/places.js`); city «یاسوج» / Yasuj
- **Province / country:** Kohgiluyeh and Boyer-Ahmad («کهگیلویه و بویراحمد»), Iran; county Boyer-Ahmad («بویراحمد»)
- **Scene:** `src/scenes/yasuj-waterfalls.js` (placeholder); no parts folder `src/scenes/yasuj-waterfalls/` yet
- **Live:** not yet (will be https://orapom.github.io/iran-scenes/yasuj-waterfalls/ once built)
- **State:** not started. Only the shared placeholder scene file exists, untracked in git; `built` is not set in
  `src/places.js`.

## What it is
The Yasuj waterfall is in a park on the north-east edge of Yasuj, about 2 km from the centre, in the Zagros mountains. Water from springs in the mountainside drops about 10 m over a rock step into a pool and runs off in streams among tall oak, walnut and plane trees; part of the city's drinking water comes from the same springs.

آبشار یاسوج در پارکی در لبه شمال خاوری شهر یاسوج، حدود ۲ کیلومتری مرکز شهر، در دل زاگرس است. آب چشمه‌های دامنه کوه از پله‌ای سنگی با حدود ۱۰ متر بلندی به آبگیری می‌ریزد و در جوی‌هایی میان درختان بلند بلوط، گردو و چنار روان می‌شود؛ بخشی از آب آشامیدنی شهر از همین چشمه‌ها می‌آید.

## The viewpoint and why
Not chosen yet. The brief (`briefs/2026-12-15-task.md`) asks for the classic viewpoint most photos use: the fall on its rock step, the pool, the stream, plane and oak trees and the path. "Water is the soul of the scene: falling strands, spray, wet rock, foam." No reference photos have been collected yet.

The placeholder camera (generic, not of the place): position (0, 2, 10), looking at (0, 4, −40), fov 42°.

## How it is built
Nothing of the place is built. What exists:

| Part | File(s) | How |
|---|---|---|
| placeholder | `src/scenes/yasuj-waterfalls.js` | one flat 400 × 400 m `PlaneGeometry`, `MeshStandardMaterial` `#8a7f6a`, roughness 1, under the shared sky; camera (0, 2, 10) looking at (0, 4, −40), fov 42°; empty `label`, `flock`, `update` and `applyColors`; no `eras` export |
| loader | `src/view.js` (`LOADERS`) | `'yasuj-waterfalls'` entry, in the working tree only, not committed |

Rules for the build (repo standards for nature): terrain from elevation data, the dataset named in SOURCES.md; plants, birds and fish named and sourced; the sky from `src/lib/sky.js`. The brief's method: at least 40 photos (most not from Commons, day and night, wide and close), measure proportions and colours from the best day and night photo before modelling, build, log and fix the 10 biggest differences, compare again; the sun and moon fully in frame on desktop and phone.

## Day and night
Only the shared sky over the flat placeholder. Planned: the park's lamps from night photos.

## Eras
`today` only (one state; no `eras` export).

## Known gaps
Everything: viewpoint, rock step, water, pool, trees, path, night, the Persian `label`. No reference photos yet; `ref` in `src/places.js` is the Commons category `Waterfalls_in_Kohgiluyeh_and_Boyer-Ahmad_Province` (not yet looked through).

## Frame time
Not measured yet.

## History of the place
The fall is fed by springs rising from the Zagros slopes about 2 km north of the city; it is about 10 m high, and part of the provincial capital's drinking water comes from the same source ([Persian Wikipedia: آبشار یاسوج](https://fa.wikipedia.org/wiki/%D8%A2%D8%A8%D8%B4%D8%A7%D8%B1_%DB%8C%D8%A7%D8%B3%D9%88%D8%AC)). Tall oak, walnut and plane trees surround it, and a recreation area has been built beside it; it draws visitors from across the country in spring, summer and autumn (same source). No reliable source dates the falls themselves (site work's log). The area of Yasuj was settled as early as the Bronze Age (third millennium BC) ([Wikipedia: Yasuj](https://en.wikipedia.org/wiki/Yasuj)). Near Yasuj, in 331 BC, Alexander's army forced the Persian Gates into the Persian heartland (same source). Yasuj is the wettest Iranian city south of the Alborz, with rain from the winds off the Persian Gulf (same source). Photos are gathered in the Commons category [Waterfalls in Kohgiluyeh and Boyer-Ahmad Province](https://commons.wikimedia.org/wiki/Category:Waterfalls_in_Kohgiluyeh_and_Boyer-Ahmad_Province).

## Files here
- `SOURCES.md`: every reference image (none yet), and the sources used for the history. `refs/`: the local copies
  (git-ignored; `node tools/fetch-refs.mjs yasuj-waterfalls`).
- `NOTES.md`: measured facts and proportions with their sources.
- `CHANGELOG.md`: one entry per round of work. `briefs/`: the task brief of 2026-12-15. `reviews/`: none yet.

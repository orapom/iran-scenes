# A whole place, played by Rust: a trial (30 Dec 2026)

The owner asked for a big scene in Rust after the hall (`../README.md`). This is not that scene written again by hand but a **player**: a tool runs the live scene once on the author's computer and writes down everything it makes; the player unpacks, paints, walks and draws it. First place: the shrine of Imam Reza (`/rust/imam-reza/`), all of it: nine courts, the Goharshad Mosque, the halls round the tomb, people, pigeons, sky, day and night. The live scene is untouched.

## From a live scene to the player
| Step | What it does |
|---|---|
| `node tools/carry/carry.mjs <id> .work/carry/raw --own` | opens the scene in Chrome behind two recorders: `orders.js` (every order to every 2D canvas) and `gate.js` (every call to WebGL2), and writes down shapes, instances, surfaces, shaders and their settings by day (12:00) and by night (22:00), the small mirrored surroundings, people, and what the scene's own `update()` shows from each of some 100,000 places. About a minute |
| `node tools/carry/match.mjs .work/carry/raw` | which sheets of numbers (marble, gilded plates, noise) the player can work out itself; compares them point by point |
| `node tools/cook/floors.mjs <id> <dist> <folder>`, `node tools/carry/floor.mjs <file> .work/carry/raw` | what one may walk on: explore mode's own grid |
| `python3 tools/carry/pack.py .work/carry/raw .work/carry/out` | packs: a table, one file a part of the place, one a pack of sheets, one a figure near by |
| `node tools/carry/prove.mjs .work/carry/raw .work/carry/out` | every painted sheet against the browser's own |
| `zsh tools/carry/push.sh <id> .work/carry/out` | onto the branch `cooked`, under `rust/`; the folder's name goes into `site/rust/places.json` |

What must be told of a scene stands in `tools/carry/scenes/<id>.js` (where its eye is kept, over which ground to ask, which sheets are numbers) and in `src/rules.rs` (the few rules of its `update()` that belong to no single surface: fog, the light's box, when the floor mirrors). For the shrine: 25 and 15 lines.
After a change of the live scene, run the steps again, or the two sides are no longer the same place.

## The files here
| Where | What |
|---|---|
| `src/lzma.rs`, `read.rs`, `table.rs` | unpacking; the table and the shapes, made ready for the card |
| `src/orders.rs`, `../src/paint.rs` | the drawing sheets, painted from their orders by the hall's painter (patterns, two-circle gradients, odd-even clips, whole pictures laid on were added for this) |
| `src/stuff.rs`, `../src/noise.rs` | marble, paving, gilded plates, worn gold, noise: `src/lib/shrine/` and the scene's `tex.js`, line by line. A library for all shrines |
| `src/crowd.rs` | people: `src/lib/people/crowd.js`, its levels by distance. A library for all scenes |
| `src/play.rs`, `gl.rs` | what is in sight, shadows, the mirror in the wet floor, three.js's order of drawing; what is asked for and let go |
| `src/walk.rs`, `rules.rs` | walking on the grid, flying; the scene's own rules |
| `../../src/rust/place-side.js`, `place-glue.js` | the page's side: up to four workers with a module each, WebGL2 passed on |
| `../../src/rust/place-twin.js`, `place-walk.js` | the JavaScript side: the live scene by the site's own engine, without clock, map and explore mode |
| `../../src/rust/place-run.js`, `place-figures.js` | the measured way and the figures |

No outside crates. Build: `node tools/rust/build.mjs place` (see `../README.md`).

## Proofs (30 Dec 2026)
- Shapes: at most 0.25 mm off (whole steps, so that they pack small), normals 0.007 degrees, those of people near by 0.06.
- Sheets of numbers: 12 of 12 equal to the last bit. Drawn sheets: 220, mean difference 0.4 (median), 2.2 (most) of 255, at smoothed edges.
- Pictures: eight spots by day and by night, 1280 x 800: mean difference 0.04 to 0.7 of 255.

## What is not there, on either side
People and birds stand still; no clock of the day (one hour by day, one by night), no weather, no site map, no explore mode beyond walking and flying.

## What is not the same
- The Rust side is given what was worked out at home; the JavaScript side works it out on the visitor's device. A JavaScript player of the same files could be written too: that part of the gain is not the language's.
- Pigeons keep the level of detail they have from the opening view. In a tall window the sun stands where a wide one shows it.
- After the first picture the Rust side brings the rest in by and by: a sheet not painted yet shows its mean colour for a moment; the JavaScript side has painted all before its first picture.

## What a further scene would cost (estimate, 30 Dec 2026)
This one, with the tool, the player and the libraries still to be written, took about three hours and a half. A further scene of the same kind needs its small file in `tools/carry/scenes/`, its rules, the proofs and a look: an hour or so if it uses nothing new. Not carried yet, each a job of its own: scenes that build parts while one walks, moving water, trees and cloth, two states of a place, people and birds in motion, the clock of the day.

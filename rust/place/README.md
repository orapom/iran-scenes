# Whole places, played by Rust: a trial (31 Dec 2026)

The owner asked for the two scenes of the comparison wholly in Rust, with everything the live ones let a visitor do. A **player**: a tool runs the live scene once on the author's computer and writes down what it makes; the player unpacks, paints, lights, moves and draws it. Places: the Nasir al-Mulk Mosque (`/rust/nasir-al-mulk/scene/`) and the shrine of Imam Reza (`/rust/imam-reza/scene/`). The live scenes are untouched and are the other side of the comparison themselves (`/rust/<place>/`, `src/numbers/both.js`).

## From a live scene to the player
| Step | What it does |
|---|---|
| `node tools/carry/carry.mjs <id> .work/carry/raw --own` | opens the scene in Chrome behind two recorders: `orders.js` (every order to every 2D canvas) and `gate.js` (every call to WebGL2), and writes down shapes, instances, surfaces, shaders and their settings at 37 heights of the sun, dry and in the weather's shaders, the small mirrored surroundings, people, and what the scene's own `update()` shows from each of up to 100,000 places. One to four minutes |
| `node tools/carry/match.mjs .work/carry/raw` | which sheets of numbers (marble, gilded plates, noise) the player can work out itself; compares them point by point |
| `node tools/carry/floor.mjs <file> .work/carry/raw` | what one may walk on, every floor: explore mode's own grids (the ready ones lie on the branch `cooked` under floors/) |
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
| `src/sky/` | sun, moon, planets, stars, air, clouds for any date and hour (`src/lib/sky*`), the light with its shadows (`sun-light.js`), weather (`src/lib/weather*`): numbers told to the shaders by name. A library for all scenes |
| `src/crowd.rs`, `birds.rs` | people who stand and walk, families, going round what is in the way (`src/lib/people/crowd.js`, `avoid.js`); pigeons (`src/lib/birds/flock.js`). Libraries for all scenes |
| `src/walk.rs` | explore mode: walking over several floors, flying, jumps in an arc, back to the view |
| `src/play.rs`, `gl.rs` | what is in sight, shadows, mirrors, the map of roofs for rain and snow, three.js's order of drawing; what is asked for and let go |
| `src/rules.rs` | the few rules of one scene that belong to no surface: its light by the hour, its set view, columns by distance, coloured glass on the floor, the flag |
| `../../src/pages/rust-scene.js`, `../../src/rust/place-*.js` | the page: the site's own bar, buttons, map; WebGL2 passed on; up to four workers; mouse, fingers, keys as numbers |

No outside crates. Build: `node tools/rust/build.mjs place` (see `../README.md`).

## Proofs (31 Dec 2026)
- Pictures beside the live scene, 1280 x 800 (`tools/rust/pair.mjs`, spots in `tools/rust/spots/`): the mosque, 12 spots from 08:20 to 22:00: mean difference 0.2 to 1.3 of 255; the shrine, 13 spots by day, dusk, night, in rain, snow and fog: 0.1 to 0.4. A fresh reader of 14 shuffled pairs, before the last mending: the shrine alike in six of seven, the mosque better in the live scene in four of seven (pool, a wall, small windows: since mended).
- The sky's and the weather's numbers (`tools/rust/sky/run.sh`): 633 settings at 10 moments; what differs is unused layers and the test's own start.
- Drawing sheets (`tools/carry/prove.mjs`): median 2 of 255, at smoothed edges; the inscription bands come out of the same strokes.

## What differs from the live scene
Flying pace goes by height; no "C: down from a roof"; the live library's middle level of people is not there (the near one is drawn); three runs of the spiral stair of Nasir al-Mulk have no ready floor; formations, thermals, water birds, two states of a place, trees in the wind and parts built while one walks are not carried yet. Real devices: still to come.

## What is not the same
The Rust side is given what was worked out at home; a JavaScript player of the same files could be written too: that part of the gain is not the language's. A sheet not painted yet shows its mean colour for a moment.

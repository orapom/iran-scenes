# The prayer hall in Rust: a trial (30 Dec 2026)

The owner asked for one scene in Rust, to compare on phone, laptop and tablet. This crate makes and draws the west prayer hall of the Nasir al-Mulk Mosque: every shape, every drawn sheet, the light, walking and flying.
The live scene (`src/scenes/nasir-al-mulk*`) is untouched. The page is `/rust/`, the two sides at `/rust/view/?by=rust` and `?by=js`.

| Where | What |
|---|---|
| `src/math.rs`, `src/geo.rs` | vectors, matrices, colours, the seeded chance; the shapes three.js makes, step for step |
| `src/layout.rs` | the plan's numbers and the pointed arch |
| `src/parts/*` | one file a part, ported from the JavaScript file of the same name, which holds the sources and the reasons |
| `src/paint.rs`, `src/sheets/*` | a drawing sheet like the browser's 2D canvas; the 26 drawn sheets, one file a family |
| `src/draw.rs`, `src/gl.rs` | the shadow picture and every picture through WebGL2; what is asked of the page |
| `src/walk.rs` | walking and flying |
| `shaders/`, `data/` | the shader texts three.js hands the card (`tools/rust/lab.mjs shaders`); the carved shapes' packed numbers (`tools/rust/pack.mjs`), the table of highlights |
| `../src/rust/side.js`, `glue.js` | the page's side: WebGL2 passed on, the painters (workers) |
| `../src/rust/twin.js`, `walk.js` | the JavaScript side: the live scene's own modules and three.js, cut to the same hall |
| `../src/rust/spots.js`, `figures.js` | the spots and the figures both share |
| `../site/rust/hall.wasm` | the built file, committed: the site's own build needs no Rust |

No outside crates, no binding generator.

## Building
`node tools/rust/build.mjs` writes `site/rust/hall.wasm`. It needs rustc with its library sources (the standard library is built from them) and a linker for wasm: `cargo install wild-linker --version 0.11.0`, or `rust-lld`; `WASM_LD` names it.

## Proving both sides alike
| | |
|---|---|
| Shapes | `node tools/rust/lab.mjs meshes js .work/dump/meshes`, then `node tools/rust/prove.mjs .work/dump/meshes`: 64 meshes, 525,926 corners; positions, normals, coordinates, shades and indices equal to the last bit |
| Sheets | `node tools/rust/lab.mjs dump js .work/dump/js`, then `node tools/rust/prove-sheets.mjs .work/dump/js`: mean difference 0.0 to 3.6 of 255; what differs are smoothed edges |
| Pictures | `node tools/rust/lab.mjs shots js .work/shots/js open,window,capital,vault,qibla,rugs,lamp,phone`, the same with `rust`, then `python3 tools/rust/same.py .work/shots/js .work/shots/rust`: mean 0.1 to 0.8 of 255, by day and by night |

After a change of the live hall, dump again and port the change, or the two sides are no longer the same place.

## What is not the same, and what is not there
- The sheets are painted by our own painter here, by the browser's there.
- three.js sends every surface's numbers to the card anew at each change of surface; the Rust side sends only what changed. JavaScript without three.js could do that too.
- The carved shapes travel as bytes here, as base64 text there. JavaScript could take bytes too.
- In neither: court, iwans, street, sky, people, the day's clock, the site map.
- WebGPU was not tried: WebGL2 on both sides, so that only the language differs.
- Shared memory between threads would need headers this site cannot send; each painter has a module of its own.

## Measuring
On any device: the button on `/rust/` (Rust, JavaScript, JavaScript, Rust). By script here: `tools/rust/measure.mjs`; a phone on the cable: `node tools/phone-run.mjs rust`.

## A whole place
`place/`: a player for whole scenes, fed by a tool that writes a live scene down (`place/README.md`). It shares `src/math.rs`, `src/paint.rs` and `src/noise.rs` with the hall.
